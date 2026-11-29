import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

const OK = new Set(['visit', 'view']);

export async function POST(request: NextRequest) {
  try {
    const { e, d } = await request.json();
    if (!OK.has(String(e))) return NextResponse.json({ ok: false });
    const ua = request.headers.get('user-agent') || '';
    if (/bot|crawl|spider|preview|headless/i.test(ua)) return NextResponse.json({ ok: true });
    await supabaseAdmin.from('debug_logs').insert({ step: 'x_' + e, detail: String(d || '').slice(0, 200) });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
