import { NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { supabaseAdmin } from '@/lib/supabase';

// Web push for the PortServiceFinder app. Pushes are sent without a payload; the service worker
// then asks GET /api/x-push?ep=… for the newest unread notification of that device's account.
export const dynamic = 'force-dynamic';

const VAPID_PUBLIC = 'BDVjhJK27SOVdJlaRZd0xvt_R088K2rn9GGqVPs6NIDHW6UXZzbhX18zJWdeXhPW0CxgzTia_VVPDOsDgjM1BA0';

async function secret(key: string) {
  const { data } = await supabaseAdmin.from('app_secrets').select('value').eq('key', key).single();
  return (data?.value as string) || '';
}

function vapidJwt(aud: string, jwk: crypto.JsonWebKey) {
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const data = `${b64({ typ: 'JWT', alg: 'ES256' })}.${b64({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:portservicefinder@gmail.com' })}`;
  const key = crypto.createPrivateKey({ key: jwk, format: 'jwk' });
  const sig = crypto.sign('sha256', Buffer.from(data), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return `${data}.${sig}`;
}

export async function POST(req: Request) {
  const s = await secret('x_push_secret');
  if (!s || req.headers.get('x-push-secret') !== s) return NextResponse.json({ ok: false }, { status: 401 });
  const { user_id } = (await req.json().catch(() => ({}))) as { user_id?: string };
  if (!user_id) return NextResponse.json({ ok: false }, { status: 400 });
  const { data: subs } = await supabaseAdmin.from('x_push_subs').select('endpoint').eq('user_id', user_id).limit(10);
  if (!subs?.length) return NextResponse.json({ ok: true, sent: 0 });
  const jwk = JSON.parse(await secret('vapid_private_jwk')) as crypto.JsonWebKey;
  let sent = 0;
  for (const { endpoint } of subs) {
    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { TTL: '86400', Urgency: 'normal', Authorization: `vapid t=${vapidJwt(new URL(endpoint).origin, jwk)}, k=${VAPID_PUBLIC}`, 'Content-Length': '0' },
      });
      if (r.status === 404 || r.status === 410) await supabaseAdmin.from('x_push_subs').delete().eq('endpoint', endpoint);
      else if (r.ok) sent++;
    } catch {}
  }
  return NextResponse.json({ ok: true, sent });
}

const TEXT: Record<string, string> = {
  like: 'liked your post', repost: 'reposted your post', reply: 'replied to your post',
  follow: 'followed your company', mention: 'mentioned you', request: 'A new quote request came in for your company',
};

export async function GET(req: Request) {
  const ep = new URL(req.url).searchParams.get('ep') || '';
  const { data: sub } = await supabaseAdmin.from('x_push_subs').select('user_id').eq('endpoint', ep).maybeSingle();
  if (!sub) return NextResponse.json({});
  const { data: n } = await supabaseAdmin.from('x_notifications').select('kind,actor,post_id').eq('user_id', sub.user_id).order('created_at', { ascending: false }).limit(1).maybeSingle();
  if (!n) return NextResponse.json({});
  const body = n.kind === 'request' ? TEXT.request : `${n.actor} ${TEXT[n.kind] || 'sent you a notification'}`;
  const url = n.kind === 'request' ? '/for-providers/dashboard' : n.post_id ? `/x?post=${n.post_id}` : '/x?v=notifs';
  return NextResponse.json({ title: 'PortServiceFinder', body, url });
}
