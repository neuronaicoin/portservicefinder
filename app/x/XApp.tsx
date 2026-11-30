'use client';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogoMark } from '@/components/Logo';
import { haptic } from '@/lib/haptic';
import { ALL_PORTS, FLAG, MARINE_SERVICES, PORT_DATA, portBySlug, type PortRef } from '@/lib/ports';
import { submitRfq } from '@/lib/rfq';
import { supabaseBrowser } from '@/lib/supabase-browser';
import { LANGS, applyLang, getLang, setLang, translateUrl } from '@/lib/gt';

export type FeedItem = { id: string; kind: 'member' | 'guide' | 'data' | 'post'; at: string; author: string; handle: string; badge?: boolean; text: string; sub?: string; href: string; pid?: string; img?: string; likes?: number; replies?: number; reposts?: number; op?: boolean; opKind?: string; req?: { port: string; country: string; service: string; vessel: string; eta: string; urgent: boolean }; uid?: string | null; edited?: boolean; raw?: string };
export type XProvider = { id: string; s: string; n: string; t: string; tl: string; c: string; f: string; p: string[]; sv: string[]; b: string; wa: string; ph: string; em: string; w: string; cl: boolean; j: string };
type View = { v: 'home' | 'search' | 'find' | 'profile' | 'port' | 'post' | 'notifs' | 'chat' | 'saved' | 'request' | 'tools' | 'login' | 'compose' | 'me' | 'settings' | 'edit' | 'u' | 'requests'; a?: string; q?: string };

/* ---------- icons (outline, X-like weight) ---------- */
const P = {
  home: 'M3 10.2 12 3l9 7.2V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z',
  search: 'M10.8 4a6.8 6.8 0 1 0 0 13.6 6.8 6.8 0 0 0 0-13.6zM20.5 20.5l-4.9-4.9',
  anchor: 'M12 7.6a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6zM12 7.6V21M8.2 11h7.6M4 13.4a8 8 0 0 0 16 0M4 13.4l-1.6 1.7M4 13.4l1.6 1.7M20 13.4l-1.6 1.7M20 13.4l1.6 1.7',
  bell: 'M6 16.5V10a6 6 0 1 1 12 0v6.5l1.8 2H4.2zM9.8 20.5a2.3 2.3 0 0 0 4.4 0',
  chat: 'M12 3.5c4.8 0 8.5 3.4 8.5 7.7s-3.7 7.7-8.5 7.7c-1 0-2-.1-2.9-.4L4.5 20.5l1.2-3.7C4.3 15.4 3.5 13.4 3.5 11.2 3.5 6.9 7.2 3.5 12 3.5z',
  user: 'M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21a7.5 7.5 0 0 1 15 0',
  reply: 'M12 4c4.7 0 8.5 3.2 8.5 7.3 0 4-3.8 7.2-8.5 7.2h-.6L7 21v-3.6C5 16.1 3.5 13.9 3.5 11.3 3.5 7.2 7.3 4 12 4z',
  repost: 'M17 3.5l3 3-3 3M4.5 11.5V10a3.5 3.5 0 0 1 3.5-3.5h12M7 20.5l-3-3 3-3M19.5 12.5V14a3.5 3.5 0 0 1-3.5 3.5H4',
  heart: 'M12 20.3s-7.6-4.6-9.2-9.3C1.7 7.6 3.9 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.9 1.4-1.8 2.9-2.9 4.9-2.9 3.2 0 5.4 3.1 4.3 6.5-1.6 4.7-9.2 9.3-9.2 9.3z',
  bookmark: 'M6.5 3.5h11a1 1 0 0 1 1 1v16l-6.5-4.4-6.5 4.4v-16a1 1 0 0 1 1-1z',
  share: 'M12 3.5v12M7.5 8 12 3.5 16.5 8M4.5 14v5.5a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V14',
  plus: 'M12 5v14M5 12h14',
  back: 'M20 12H4.5M10.5 18l-6-6 6-6',
  close: 'M6 6l12 12M18 6 6 18',
  bulb: 'M9.5 18h5M10.3 21h3.4M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.2 1.1 2V16h5v-.2c0-.8.4-1.5 1.1-2A6 6 0 0 0 12 3z',
  pin: 'M12 21s-6.8-6-6.8-11.3a6.8 6.8 0 0 1 13.6 0C18.8 15 12 21 12 21zM12 12a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8z',
  cal: 'M4.5 6h15v14.5h-15zM4.5 10h15M8.5 3.5v4M15.5 3.5v4',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  book: 'M4.5 5.5a2 2 0 0 1 2-2h13v15h-13a2 2 0 0 0-2 2zM4.5 20.5v-15',
  shield: 'M12 3l8 3v5.8c0 4.4-3.4 8.2-8 9.2-4.6-1-8-4.8-8-9.2V6z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.8 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.2 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1A2 2 0 1 1 7 4.2l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 20.9 10H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.2 9.2a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.6-2.8 2.6M12 16.8h.01',
  biz: 'M3.5 7.5h17v12h-17zM9 7.5V4.5h6v3M3.5 12.5h17',
  mail: 'M3.5 5.5h17v13h-17zM3.5 6.5l8.5 6.5 8.5-6.5',
  phone: 'M5.5 3.5h3.5l1.8 4.6-2.3 1.4a11 11 0 0 0 6 6l1.4-2.3 4.6 1.8v3.5a2 2 0 0 1-2 2A16.5 16.5 0 0 1 3.5 5.5a2 2 0 0 1 2-2z',
  trend: 'M3.5 16.5l6-6 4 4 7-7M15 7.5h5.5V13',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  tool: 'M14.5 6.5a4 4 0 0 0-5.3 5.3L3.5 17.5l3 3 5.7-5.7a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.3-.7-.7-2.3z',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z',
  chev: 'M9 6l6 6-6 6',
};
const Ico = ({ d, s = 24, w = 1.8, fill }: { d: string; s?: number; w?: number; fill?: boolean }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"><path d={P[d as keyof typeof P] || d} /></svg>
);
const Badge = () => (
  <svg className="x-badge" width="20" height="20" viewBox="0 0 24 24" aria-label="Verified member"><path fill="#d6a838" d="M12 1.8l2.4 1.8 3-.2.9 2.8 2.5 1.7-.9 2.9.9 2.9-2.5 1.7-.9 2.8-3-.2L12 22.2l-2.4-1.8-3 .2-.9-2.8-2.5-1.7.9-2.9-.9-2.9 2.5-1.7.9-2.8 3 .2z" /><path d="M8 12.3l2.7 2.7L16.3 9.4" fill="none" stroke="#0d1b4a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/* ---------- helpers ---------- */
const HUES = ['#1f6feb', '#0f766e', '#7c3aed', '#b45309', '#be123c', '#0369a1', '#15803d', '#4338ca', '#9d174d', '#0e7490'];
const hue = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return HUES[Math.abs(h) % HUES.length]; };
function Flag({ e, s = 16 }: { e?: string; s?: number }) {
  if (!e) return null;
  const code = [...e].map((ch) => String.fromCharCode((ch.codePointAt(0) || 0) - 127397)).join('').toLowerCase();
  if (!/^[a-z]{2}$/.test(code)) return <span>{e}</span>;
  return <img className="x-flag" src={`https://flagcdn.com/w80/${code}.png`} alt="" width={Math.round(s * 1.4)} height={s} loading="lazy" style={{ width: Math.round(s * 1.4), height: s }} />;
}
const inApp = () => { if (typeof navigator === 'undefined') return ''; const u = navigator.userAgent; return /Instagram/i.test(u) ? 'Instagram' : /FBAN|FBAV|FB_IAB/.test(u) ? 'Facebook' : /LinkedInApp/i.test(u) ? 'LinkedIn' : /musical_ly|TikTok|BytedanceWebview/i.test(u) ? 'TikTok' : /Twitter/i.test(u) ? 'X' : /Snapchat/i.test(u) ? 'Snapchat' : /Line\//.test(u) ? 'LINE' : /WhatsApp/i.test(u) ? 'WhatsApp' : /Telegram/i.test(u) ? 'Telegram' : ''; };
const XNAV = { d: 0 };
const ini = (n: string) => n.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'PS';
const OFFICIAL = new Set(['portservicefinder', 'psfdata', 'requests']);
const PICS = new Map<string, { a?: string; b?: string }>();
const banStyle = (key: string, fallback: string): React.CSSProperties => {
  const b = PICS.get(key)?.b;
  return b ? { backgroundImage: `url(${b})`, backgroundSize: 'cover', backgroundPosition: 'center' } : { background: `linear-gradient(135deg, ${hue(fallback)}, #0d1b4a)` };
};
function Av({ name, handle, size = 40, one }: { name: string; handle: string; size?: number; one?: boolean }) {
  const pic = PICS.get(handle)?.a;
  if (pic) return <img className="x-av" src={pic} alt="" width={size} height={size} style={{ width: size, height: size, objectFit: 'cover' }} loading="lazy" />;
  if (OFFICIAL.has(handle)) return <span className="x-av" style={{ width: size, height: size, background: '#08100a' }}><LogoMark size={size} /></span>;
  return <span className="x-av" style={{ width: size, height: size, background: hue(handle), fontSize: size * (one ? 0.46 : 0.36) }}>{one ? ini(name).slice(0, 1) : ini(name)}</span>;
}
function ago(iso: string) {
  const d = Math.max(0, Date.now() - Date.parse(iso)); const h = 3600_000;
  if (d < h) return Math.max(1, Math.floor(d / 60000)) + 'm';
  if (d < 24 * h) return Math.floor(d / h) + 'h';
  if (d < 7 * 24 * h) return Math.floor(d / (24 * h)) + 'd';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const SERVICES: { key: string; label: string; emoji: string; words: string[] }[] = [
  { key: 'agent', label: 'Ship agent', emoji: '🧭', words: ['agent', 'agency', 'agents', 'husbandry'] },
  { key: 'chandler', label: 'Ship chandler', emoji: '📦', words: ['chandler', 'chandlers', 'shipchandler', 'provisions', 'provision', 'stores', 'chandlery'] },
  ...MARINE_SERVICES.map((m) => ({
    key: m.key, label: m.label, emoji: '🔧',
    words: [m.key, ...m.label.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3 && !['service', 'supply', 'survey', 'inspection', 'disposal', 'cleaning', 'system', 'systems', 'update'].includes(w))],
  })),
];
const EMO: Record<string, string> = { agent: '🧭', chandler: '📦', bunker: '⛽', crew: '👥', engine: '⚙️', diving: '🤿', survey: '📋', freshwater: '💧', liferaft: '🛟', electrical: '⚡', hull: '🚢', garbage: '♻️', lubricant: '🛢️', refrigeration: '❄️', navigation: '📡', crane: '🏗️', welding: '🔥', mooring: '🪢', ndt: '🔬', firefighting: '🧯', ballast: '🌊', hydraulics: '🔩', boiler: '♨️', painting: '🎨', sewage: '🚽', tank: '🛁', slop: '🪣', holdcleaning: '🧹', lashing: '⛓️', anchor: '⚓', pilotladder: '🪜', gasfree: '🧪', gmdss: '📻', ecdis: '🗺️', imo: '📑', pestcontrol: '🐀', spares: '🧰', launch: '🚤', towage: '⛴️', cargosurvey: '📐', vsat: '🛰️', medical: '🩺', maintenance: '🛠️' };
const QUICK = ['agent', 'chandler', 'bunker', 'crew', 'engine', 'diving', 'survey', 'freshwater', 'liferaft', 'electrical'];
const svcLabel = (k: string) => (k === 'other' ? 'Other service' : SERVICES.find((s) => s.key === k)?.label || k);
const offers = (p: XProvider, k: string) => (k === 'agent' || k === 'chandler' ? p.t === k : p.sv.includes(k) || (p.t === 'service' && !p.sv.length && false));

function parseQuery(q: string) {
  const ql = ' ' + q.toLowerCase().replace(/[#,]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  const nq = norm(q);
  const ports = ALL_PORTS.filter((p) => { const n = p.name.toLowerCase(); return (n.length >= 3 && ql.includes(' ' + n + ' ')) || (nq.length >= 4 && norm(p.name) === nq); });
  const tokens = ql.trim().split(' ').filter(Boolean);
  const svc = SERVICES.find((s) => tokens.some((t) => t.length >= 4 && s.words.some((w) => w.startsWith(t) || t.startsWith(w))));
  return { ports, svc: svc?.key };
}

/* ---------- install + push ---------- */
const VAPID_PUBLIC = 'BDVjhJK27SOVdJlaRZd0xvt_R088K2rn9GGqVPs6NIDHW6UXZzbhX18zJWdeXhPW0CxgzTia_VVPDOsDgjM1BA0';
const b64u = (s: string) => { const p = '='.repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, (c) => c.charCodeAt(0)); };
type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/* ---------- interests (on this device only) ---------- */
function track(e: string, d = '') {
  try {
    const k = 'psft_' + e + ':' + d; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1');
    const b = JSON.stringify({ e, d: d.slice(0, 180) });
    if (navigator.sendBeacon) navigator.sendBeacon('/api/track', new Blob([b], { type: 'application/json' }));
    else fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: b, keepalive: true }).catch(() => {});
  } catch {}
}
function bumpInterest(slug?: string) {
  if (!slug) return;
  try { const m = JSON.parse(localStorage.getItem('psfx_int') || '{}'); m[slug] = (m[slug] || 0) + 1; localStorage.setItem('psfx_int', JSON.stringify(m)); } catch {}
}
function topInterest(): string | null {
  try { const m = JSON.parse(localStorage.getItem('psfx_int') || '{}') as Record<string, number>; const best = Object.entries(m).sort((a, b) => b[1] - a[1])[0]; return best && best[1] >= 2 ? best[0] : null; } catch { return null; }
}

/* ---------- app ---------- */
type Me = { user_id: string; kind: 'operator' | 'provider'; name: string; provider_id: string | null; gold: boolean; handle: string | null; handle_changed_at: string | null; bio: string | null; country: string | null; created_at: string; avatar_url?: string | null; banner_url?: string | null };
type DbPost = { id: string; auto_key?: string | null; edited_at?: string | null; body: string; image_url: string | null; likes: number; replies: number; reposts: number; created_at: string; user_id: string | null; kind?: string; req_port?: string | null; req_country?: string | null; req_service?: string | null; req_vessel?: string | null; req_eta?: string | null; req_urgent?: boolean; x_profiles: { name: string; kind: string; provider_id: string | null; gold: boolean; handle?: string | null; avatar_url?: string | null } | null };
const POST_COLS = 'id,auto_key,edited_at,body,image_url,likes,replies,reposts,created_at,user_id,kind,req_port,req_country,req_service,req_vessel,req_eta,req_urgent,x_profiles!x_posts_user_id_fkey(name,kind,provider_id,gold,handle,avatar_url)';
const LINK_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|uk|tr|gr|sg|nl|de|info|biz|me|app|xyz)\b)/i;
const plain = (e: unknown) => (e && typeof e === 'object' && 'message' in e ? String((e as { message: string }).message) : 'Something went wrong').replace(/^.*?:\s*/, '');

export function XApp({ items, providers, trending, listed, joined, seo }: { items: FeedItem[]; providers: XProvider[]; trending: [string, number][]; listed: number; joined: number; seo?: React.ReactNode }) {
  const [view, setView] = useState<View>({ v: 'home' });
  useEffect(() => { let r = ''; try { r = document.referrer ? new URL(document.referrer).hostname : 'direct'; } catch {} track('visit', `${location.pathname}${location.search} | ${r} | ${navigator.language} | ${/Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop'}`); }, []);
  const [tab, setTab] = useState<'for' | 'find'>('for');
  const [drawer, setDrawer] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [hide, setHide] = useState(false);
  const [toast, setToast] = useState('');
  const [loc, setLoc] = useState<{ l: Record<string, 1>; r: Record<string, 1>; b: Record<string, 1> }>({ l: {}, r: {}, b: {} });
  const [me, setMe] = useState<Me | null>(null);
  const [db, setDb] = useState<DbPost[]>([]);
  const [myL, setMyL] = useState<Record<string, 1>>({});
  const [myR, setMyR] = useState<Record<string, 1>>({});
  const [fol, setFol] = useState<Record<string, 1>>({});
  const [unread, setUnread] = useState(0);
  const [seenAt, setSeenAt] = useState('');
  const [, setPicsVer] = useState(0);
  const homeY = useRef(0);
  const rightRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = rightRef.current; if (!el) return;
    const f = () => el.style.setProperty('--rt', Math.min(0, window.innerHeight - el.offsetHeight - 8) + 'px');
    f(); const ro = new ResizeObserver(f); ro.observe(el); window.addEventListener('resize', f);
    return () => { ro.disconnect(); window.removeEventListener('resize', f); };
  }, []);
  const bip = useRef<BIP | null>(null);
  const [sheet, setSheet] = useState<'' | 'ios' | 'other' | 'iospush'>('');
  const [pushOn, setPushOn] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const router = useRouter();
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const bySlug = useMemo(() => new Map(providers.map((p) => [p.s, p])), [providers]);
  const byId = useMemo(() => new Map(providers.map((p) => [p.id, p])), [providers]);

  const say = (t: string) => { setToast(t); setTimeout(() => setToast(''), 2400); };
  const [pm, setPm] = useState<{ pid: string; text: string; req: boolean; step: 'menu' | 'edit' | 'del' } | null>(null);
  const [pmBusy, setPmBusy] = useState(false);
  const delPost = async (pid: string) => {
    setPmBusy(true);
    const { error } = await supabaseBrowser.from('x_posts').delete().eq('id', pid);
    setPmBusy(false);
    if (error) return say('Could not delete. Try again.');
    setDb((xs) => xs.filter((x) => x.id !== pid)); setPm(null); say('Post deleted');
    if (view.v === 'post') { if (XNAV.d > 0) history.back(); else go({ v: 'home' }); }
  };
  const saveEdit = async (pid: string, body: string) => {
    const t = body.trim(); if (!t) return;
    setPmBusy(true);
    const { error } = await supabaseBrowser.rpc('x_edit_post', { p_id: pid, p_body: t });
    setPmBusy(false);
    if (error) return say(error.message.includes('long') ? 'Too long' : 'Could not save. Try again.');
    setDb((xs) => xs.map((x) => (x.id === pid ? { ...x, body: t, edited_at: new Date().toISOString() } : x))); setPm(null); say('✓ Post updated');
  };

  const loadFeed = useCallback(async () => {
    const [r1, r2] = await Promise.all([
      supabaseBrowser.from('x_posts').select(POST_COLS).or('auto_key.is.null,auto_key.not.like.s:*').order('created_at', { ascending: false }).limit(40),
      supabaseBrowser.from('x_posts').select(POST_COLS).like('auto_key', 's:%').order('created_at', { ascending: false }).limit(200),
    ]);
    const data = r1.data ? [...r1.data, ...(r2.data || [])] : null;
    if (data) {
      setDb(data as unknown as DbPost[]);
      try {
        const seen: string[] = JSON.parse(sessionStorage.getItem('psfx_seen') || '[]');
        const fresh = (data as { id: string }[]).map((d) => d.id).filter((id) => !seen.includes(id)).slice(0, 40);
        if (fresh.length) { sessionStorage.setItem('psfx_seen', JSON.stringify([...seen, ...fresh].slice(-300))); supabaseBrowser.rpc('x_view', { p_ids: fresh }).then(() => {}); }
      } catch {}
    }
  }, []);
  const loadMine = useCallback(async (uid: string) => {
    const [l, r, f, n] = await Promise.all([
      supabaseBrowser.from('x_likes').select('post_id').eq('user_id', uid).limit(500),
      supabaseBrowser.from('x_reposts').select('post_id').eq('user_id', uid).limit(500),
      supabaseBrowser.from('x_follows').select('provider_id').eq('user_id', uid).limit(1000),
      supabaseBrowser.from('x_notifications').select('id', { count: 'exact', head: true }).eq('user_id', uid).eq('read', false),
    ]);
    setMyL(Object.fromEntries((l.data || []).map((x) => [x.post_id, 1 as const])));
    setMyR(Object.fromEntries((r.data || []).map((x) => [x.post_id, 1 as const])));
    setFol(Object.fromEntries((f.data || []).map((x) => [x.provider_id, 1 as const])));
    setUnread(n.count || 0);
  }, []);
  const ensure = useCallback(async (name?: string) => {
    const { data, error } = await supabaseBrowser.rpc('x_ensure_profile', { p_name: name || null });
    if (error || !data) return null;
    const p = data as Me; setMe(p); loadMine(p.user_id); return p;
  }, [loadMine]);

  useEffect(() => {
    setTheme((document.documentElement.dataset.psfx as 'dark' | 'light') || 'dark');
    try { localStorage.setItem('psfx_on', '1'); } catch {}
    applyLang();
    try { setLoc({ l: {}, r: {}, b: {}, ...JSON.parse(localStorage.getItem('psfx_state') || '{}') }); } catch {}
    const fromUrl = (): View => {
      const u = new URLSearchParams(location.search);
      if (u.get('c')) return { v: 'profile', a: u.get('c')! };
      if (u.get('port')) return { v: 'port', a: u.get('port')! };
      if (u.get('post')) return { v: 'post', a: u.get('post')! };
      if (u.get('u')) return { v: 'u', a: u.get('u')! };
      const v = u.get('v') as View['v'] | null;
      return v ? { v, q: u.get('q') || '' } : { v: 'home' };
    };
    setView(fromUrl());
    const pop = () => { XNAV.d = Math.max(0, XNAV.d - 1); setView(fromUrl()); };
    window.addEventListener('popstate', pop);
    let last = 0;
    const sc = () => { const y = window.scrollY; setHide(y > 80 && y > last); last = y; };
    window.addEventListener('scroll', sc, { passive: true });
    loadFeed();
    supabaseBrowser.auth.getSession().then(({ data }) => { if (data.session) ensure(); });
    const { data: sub } = supabaseBrowser.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') { setMe(null); setMyL({}); setMyR({}); setFol({}); setUnread(0); } });
    return () => { window.removeEventListener('popstate', pop); window.removeEventListener('scroll', sc); sub.subscription.unsubscribe(); };
  }, [loadFeed, ensure]);

  // light haptic tick on taps (Android; iPhone browsers do not allow web vibration)
  useEffect(() => {
    const f = (e: Event) => { const t = e.target as HTMLElement; if (t.closest('.xapp button, .xapp a, .xapp label, .xapp [role=button], .x-cell, .x-ask')) haptic(); };
    document.addEventListener('click', f, true);
    return () => document.removeEventListener('click', f, true);
  }, []);
  // pull down to refresh (data only, layout stays)
  useEffect(() => {
    if (view.v !== 'home' && view.v !== 'notifs' && view.v !== 'requests') return;
    let y0 = -1; let d = 0; let busy = false;
    const s = (e: TouchEvent) => { y0 = !busy && window.scrollY <= 0 ? e.touches[0].clientY : -1; d = 0; };
    const go = async () => {
      busy = true; y0 = -1; setRefreshing(true); setPull(44); haptic(10);
      const stop = setTimeout(() => { setRefreshing(false); setPull(0); busy = false; }, 6000);
      try { await Promise.all([loadFeed(), me ? loadMine(me.user_id) : Promise.resolve()]); router.refresh(); } catch {}
      clearTimeout(stop); setTimeout(() => { setRefreshing(false); setPull(0); busy = false; }, 300);
    };
    const m = (e: TouchEvent) => {
      if (y0 < 0 || busy) return;
      d = Math.max(0, e.touches[0].clientY - y0);
      if (window.scrollY > 0) { y0 = -1; setPull(0); return; }
      if (d > 0) setPull(Math.min(44, d * 0.9));
      if (d >= 10) go();
    };
    const en = () => { if (!busy) setPull(0); y0 = -1; d = 0; };
    window.addEventListener('touchstart', s, { passive: true });
    window.addEventListener('touchmove', m, { passive: true });
    window.addEventListener('touchend', en);
    window.addEventListener('touchcancel', en);
    return () => { window.removeEventListener('touchstart', s); window.removeEventListener('touchmove', m); window.removeEventListener('touchend', en); window.removeEventListener('touchcancel', en); setPull(0); setRefreshing(false); };
  }, [view.v, me, loadFeed, loadMine, router]);

  // coming back to the app (reopened from home screen / tab switched back): always show fresh content.
  // After a longer break the page is reloaded completely, so a new deploy or a frozen tab can never leave
  // old code running (that is what made menus stop working until the app was closed).
  useEffect(() => {
    let hiddenAt = 0;
    const hard = () => { try { sessionStorage.setItem('psf_rl', String(Date.now())); } catch {} location.replace(location.pathname === '/' ? '/' : location.pathname); };
    const vis = () => {
      if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
      const gone = hiddenAt ? Date.now() - hiddenAt : 0; hiddenAt = 0;
      if (gone > 3 * 60000) { hard(); return; }
      if (gone > 15000) { loadFeed(); router.refresh(); }
    };
    const show = (e: PageTransitionEvent) => { if (e.persisted) hard(); };
    // old code after a deploy: a script that no longer exists fails to load -> reload once
    const bad = (m: string) => /ChunkLoadError|Loading chunk|dynamically imported module|Importing a module script failed|_next\/static/i.test(m);
    const fix = (m: string) => { if (!bad(m)) return; let last = 0; try { last = Number(sessionStorage.getItem('psf_rl') || 0); } catch {} if (Date.now() - last > 30000) hard(); };
    const onErr = (e: ErrorEvent) => fix(String(e.message || '') + ' ' + String((e.target as HTMLScriptElement)?.src || ''));
    const onRej = (e: PromiseRejectionEvent) => fix(String((e.reason && (e.reason.name + ' ' + e.reason.message)) || e.reason || ''));
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pageshow', show);
    window.addEventListener('error', onErr, true);
    window.addEventListener('unhandledrejection', onRej);
    return () => { document.removeEventListener('visibilitychange', vis); window.removeEventListener('pageshow', show); window.removeEventListener('error', onErr, true); window.removeEventListener('unhandledrejection', onRej); };
  }, [loadFeed, router]);

  // swipe left/right on the home screen switches For you / Find a service
  useEffect(() => {
    if (view.v !== 'home') return;
    let x0 = 0, y0 = 0, on = false;
    const s = (e: TouchEvent) => { const t = e.target as HTMLElement; if (t.closest('input,textarea,select,.x-chips,.x-list')) { on = false; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; on = true; };
    const en = (e: TouchEvent) => {
      if (!on) return; on = false;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 50) { setTab(dx < 0 ? 'find' : 'for'); window.scrollTo(0, 0); }
    };
    window.addEventListener('touchstart', s, { passive: true });
    window.addEventListener('touchend', en);
    return () => { window.removeEventListener('touchstart', s); window.removeEventListener('touchend', en); };
  }, [view.v]);

  useEffect(() => {
    const sa = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setStandalone(!!sa);
    if (!sa && /[?&]install=1/.test(location.search)) { const ios = /iphone|ipad|ipod/i.test(navigator.userAgent); setTimeout(() => setSheet(ios ? 'ios' : 'other'), 700); }
    const h = (e: Event) => { e.preventDefault(); bip.current = e as BIP; };
    window.addEventListener('beforeinstallprompt', h);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(async (r) => { try { setPushOn(!!(await r.pushManager.getSubscription())); } catch {} }).catch(() => {});
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const install = async () => {
    setDrawer(false);
    if (standalone) return say('The app is already installed on this device');
    if (bip.current) { await bip.current.prompt(); const c = await bip.current.userChoice; bip.current = null; if (c.outcome === 'accepted') say('PortServiceFinder is on your home screen'); return; }
    setSheet(isIOS() ? 'ios' : 'other');
  };
  const enablePush = async () => {
    setDrawer(false);
    if (!me) return needLogin();
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) { if (isIOS() && !standalone) return setSheet('iospush'); return say('This browser does not support notifications'); }
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return say('Notifications are blocked in your browser settings');
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUBLIC) }));
      const j = sub.toJSON();
      const { error } = await supabaseBrowser.from('x_push_subs').upsert({ endpoint: j.endpoint, user_id: me.user_id, p256dh: j.keys?.p256dh || '', auth: j.keys?.auth || '' }, { onConflict: 'endpoint' });
      if (error) throw error;
      setPushOn(true); say('Notifications are on 🔔');
    } catch (e) { say(plain(e)); }
  };

  useEffect(() => { try { setSeenAt(localStorage.getItem('psfx_seen_at') || ''); } catch {} }, []);
  const loadPics = useCallback(async () => {
    const { data } = await supabaseBrowser.from('x_profiles').select('provider_id,handle,avatar_url,banner_url').or('avatar_url.not.is.null,banner_url.not.is.null').limit(3000);
    for (const r of (data || []) as { provider_id: string | null; handle: string | null; avatar_url: string | null; banner_url: string | null }[]) {
      const v = { a: r.avatar_url || undefined, b: r.banner_url || undefined };
      if (r.handle) PICS.set(r.handle, v);
      const slug = r.provider_id ? byId.get(r.provider_id)?.s : undefined;
      if (slug) PICS.set(slug, v);
    }
    setPicsVer((x) => x + 1);
  }, [byId]);
  useEffect(() => { loadPics(); }, [loadPics]);
  const newestAt = db[0]?.created_at || '';
  useEffect(() => {
    if (view.v === 'home' && newestAt && newestAt > seenAt) { setSeenAt(newestAt); try { localStorage.setItem('psfx_seen_at', newestAt); } catch {} }
  }, [view.v, newestAt, seenAt]);
  const homeDot = view.v !== 'home' && !!newestAt && !!seenAt && newestAt > seenAt;
  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState === 'visible') { loadFeed(); if (me) loadMine(me.user_id); } }, 120000);
    return () => clearInterval(t);
  }, [loadFeed, loadMine, me]);

  const go = useCallback((n: View) => {
    if (n.v === 'port') bumpInterest(n.a);
    if (n.v !== 'home') track('view', n.v + (n.a ? ':' + n.a : ''));
    if (n.v === 'profile') bumpInterest(bySlug.get(n.a || '')?.p[0]);
    if (view.v === 'home') homeY.current = window.scrollY;
    const u = n.v === 'profile' ? `?c=${n.a}` : n.v === 'port' ? `?port=${n.a}` : n.v === 'post' ? `?post=${n.a}` : n.v === 'u' ? `?u=${n.a}` : n.v === 'home' ? '' : `?v=${n.v}${n.q ? '&q=' + encodeURIComponent(n.q) : ''}`;
    const base = location.pathname === '/' ? '/' : '/x';
    history.pushState({ psfx: (XNAV.d += 1) }, '', u ? base + u : base);
    setView(n); setDrawer(false);
    requestAnimationFrame(() => window.scrollTo(0, n.v === 'home' ? homeY.current : 0));
  }, [view.v, bySlug]);
  const back = () => (XNAV.d > 0 ? history.back() : go({ v: 'home' }));
  const needLogin = (what = 'like, repost or comment') => { say(`You’re not a member yet. Join free to ${what}.`); go({ v: 'login' }); };
  const flipLoc = (k: 'l' | 'r' | 'b', id: string) => {
    setLoc((o) => { const m = { ...o[k] }; if (m[id]) delete m[id]; else m[id] = 1; const n = { ...o, [k]: m }; try { localStorage.setItem('psfx_state', JSON.stringify(n)); } catch {} return n; });
  };
  const toggleTheme = () => { const t = theme === 'dark' ? 'light' : 'dark'; setTheme(t); document.documentElement.dataset.psfx = t; try { localStorage.setItem('psfx_theme', t); localStorage.setItem('psf-theme', t); } catch {} };

  const bump = (pid: string, k: 'likes' | 'reposts' | 'replies', d: number) => setDb((xs) => xs.map((x) => (x.id === pid ? { ...x, [k]: Math.max(0, x[k] + d) } : x)));
  const like = async (pid: string) => {
    if (!me) return needLogin('like posts');
    const on = !!myL[pid];
    setMyL((m) => { const n = { ...m }; if (on) delete n[pid]; else n[pid] = 1; return n; }); bump(pid, 'likes', on ? -1 : 1);
    const r = on ? await supabaseBrowser.from('x_likes').delete().eq('post_id', pid).eq('user_id', me.user_id) : await supabaseBrowser.from('x_likes').insert({ post_id: pid, user_id: me.user_id });
    if (r.error) { bump(pid, 'likes', on ? 1 : -1); setMyL((m) => { const n = { ...m }; if (on) n[pid] = 1; else delete n[pid]; return n; }); }
  };
  const repost = async (pid: string) => {
    if (!me) return needLogin('repost');
    const on = !!myR[pid];
    setMyR((m) => { const n = { ...m }; if (on) delete n[pid]; else n[pid] = 1; return n; }); bump(pid, 'reposts', on ? -1 : 1);
    const r = on ? await supabaseBrowser.from('x_reposts').delete().eq('post_id', pid).eq('user_id', me.user_id) : await supabaseBrowser.from('x_reposts').insert({ post_id: pid, user_id: me.user_id });
    if (r.error) { bump(pid, 'reposts', on ? 1 : -1); setMyR((m) => { const n = { ...m }; if (on) n[pid] = 1; else delete n[pid]; return n; }); }
  };
  const follow = async (p: XProvider) => {
    if (!me) return needLogin('follow companies');
    if (me.provider_id === p.id) return say('This is your company');
    const on = !!fol[p.id];
    setFol((m) => { const n = { ...m }; if (on) delete n[p.id]; else n[p.id] = 1; return n; });
    const r = on ? await supabaseBrowser.from('x_follows').delete().eq('provider_id', p.id).eq('user_id', me.user_id) : await supabaseBrowser.from('x_follows').insert({ provider_id: p.id, user_id: me.user_id });
    if (r.error) setFol((m) => { const n = { ...m }; if (on) n[p.id] = 1; else delete n[p.id]; return n; });
  };

  const takeReq = async (pid: string) => {
    if (!me) return needLogin('send quotes');
    const { error } = await supabaseBrowser.rpc('x_take_request', { p_post: pid });
    if (error) return say(plain(error));
    say('Added to your requests. Opening your dashboard…');
    setTimeout(() => { location.href = '/for-providers/dashboard'; }, 900);
  };
  const itemById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const toItem = useCallback((d: DbPost): FeedItem => {
    if (d.auto_key && d.auto_key.startsWith('s:')) { const st = itemById.get(d.auto_key.slice(2)); if (st) return { ...st, pid: d.id, likes: d.likes, replies: d.replies, reposts: d.reposts }; }
    if (d.kind === 'official') return { id: 'p-' + d.id, pid: d.id, kind: 'post', at: d.created_at, author: 'PortServiceFinder', handle: 'portservicefinder', badge: true, text: d.body, likes: d.likes, replies: d.replies, reposts: d.reposts, href: '' };
    if (d.kind === 'request') {
      const ref = ALL_PORTS.find((x) => x.name === d.req_port && x.country === d.req_country);
      const svcL = d.req_service ? svcLabel(d.req_service) : 'Any service';
      return { id: 'p-' + d.id, pid: d.id, kind: 'post', at: d.created_at, author: 'Quote request', handle: 'requests', text: `${d.req_urgent ? '⚡ Urgent · ' : ''}${svcL} needed in #${(d.req_port || '').replace(/[^A-Za-z0-9]/g, '')} ${ref?.flag || FLAG[d.req_country || ''] || ''}\n\n${d.body}`, likes: d.likes, replies: d.replies, reposts: d.reposts, href: ref ? '/ports/' + ref.slug : '', req: { port: d.req_port || '', country: d.req_country || '', service: d.req_service || '', vessel: d.req_vessel || '', eta: d.req_eta || '', urgent: !!d.req_urgent }, uid: d.user_id, edited: !!d.edited_at, raw: d.body };
    }
    const pr = d.x_profiles; const comp = pr?.provider_id ? byId.get(pr.provider_id) : undefined;
    return { id: 'p-' + d.id, pid: d.id, kind: 'post', at: d.created_at, author: pr?.name || 'Member', handle: comp?.s || pr?.handle || (pr?.kind === 'operator' ? 'operator' : 'member'), badge: !!pr?.gold, text: d.body, img: d.image_url || undefined, likes: d.likes, replies: d.replies, reposts: d.reposts, href: comp ? comp.s : '', op: !comp, opKind: pr?.kind, uid: d.user_id, edited: !!d.edited_at, raw: d.body };
  }, [byId, itemById]);
  const [sugg, setSugg] = useState<{ port: PortRef; list: XProvider[] } | null>(null);
  useEffect(() => {
    if (view.v !== 'home') return;
    const slug = topInterest(); const port = slug ? portBySlug(slug) : null;
    if (!port) { setSugg(null); return; }
    const list = providers.filter((p) => p.p.includes(port.slug) && !fol[p.id]).sort((a, b) => Number(b.cl) - Number(a.cl)).slice(0, 3);
    setSugg(list.length ? { port, list } : null);
  }, [view.v, providers, fol]);
  const feed = useMemo(() => { const has = new Set(db.filter((d) => d.auto_key?.startsWith('s:')).map((d) => d.auto_key!.slice(2))); return [...db.map(toItem), ...items.filter((i) => !has.has(i.id))].sort((a, b) => b.at.localeCompare(a.at)); }, [db, items, toItem]);

  /* ---------- pieces ---------- */
  const Rich = ({ text }: { text: string }) => (
    <>{text.split(/([#@][A-Za-z0-9_]+)/g).map((part, i) => part.startsWith('#')
      ? <button key={i} className="x-ht" onClick={(e) => { e.stopPropagation(); go({ v: 'search', q: part.slice(1) }); }}>{part}</button>
      : part.startsWith('@') && part.length > 3
      ? <button key={i} className="x-ht" onClick={(e) => { e.stopPropagation(); const sl = part.slice(1); if (bySlug.has(sl)) go({ v: 'profile', a: sl }); else go({ v: 'u', a: sl }); }}>{part}</button>
      : <Fragment key={i}>{part}</Fragment>)}</>
  );
  const replyTo = async (i: FeedItem) => {
    if (i.pid) return go({ v: 'post', a: i.pid });
    if (!me) return needLogin('comment');
    const { data, error } = await supabaseBrowser.rpc('x_static_post', { p_key: i.id, p_body: i.text, p_at: i.at });
    if (error || !data) return say(error ? plain(error) : 'Could not open comments');
    go({ v: 'post', a: String(data) }); loadFeed();
  };
  const openItem = (i: FeedItem) => { if (i.pid) go({ v: 'post', a: i.pid }); else if (i.href.startsWith('/')) location.href = i.href; else if (i.href) go({ v: 'profile', a: i.href }); };
  const Post = ({ i, big }: { i: FeedItem; big?: boolean }) => {
    const db1 = !!i.pid;
    const lk = db1 ? !!myL[i.pid!] : !!loc.l[i.id]; const rp = db1 ? !!myR[i.pid!] : !!loc.r[i.id];
    const nL = db1 ? i.likes || 0 : lk ? 1 : 0; const nR = db1 ? i.reposts || 0 : rp ? 1 : 0; const nC = db1 ? i.replies || 0 : 0;
    return (
      <article className={'x-post' + (big ? ' big' : '')} onClick={() => !big && openItem(i)}>
        <div className="x-pl" onClick={(e) => { e.stopPropagation(); if (bySlug.has(i.handle)) go({ v: 'profile', a: i.handle }); }}><Av name={i.author} handle={i.handle} /></div>
        <div className="x-pr">
          <div className="x-hd"><b>{i.author}</b>{i.badge && <Badge />}<span>{i.op ? (i.opKind === 'operator' ? 'Operator' : 'Company') : '@' + i.handle.slice(0, 20)}</span><span>·</span><span>{ago(i.at)}</span>{i.edited && <span className="x-ed">· Edited</span>}{!!me && !!i.pid && i.uid === me.user_id && <button className="x-more" aria-label="More" onClick={(e) => { e.stopPropagation(); setPm({ pid: i.pid!, text: i.raw ?? i.text, req: !!i.req, step: 'menu' }); }}>⋯</button>}</div>
          <div className="x-tx"><Rich text={i.text} /></div>
          {(i.kind === 'post' && i.handle !== 'portservicefinder') && <a className="x-trl" href={translateUrl(i.text)} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()}>Translate post</a>}
          {i.img && <img className="x-img" src={i.img} alt="" loading="lazy" />}
          {i.req && (
            <div className="x-rq" onClick={(e) => e.stopPropagation()}>
              <div className="x-rqm">{i.req.vessel && <span>🚢 {i.req.vessel}</span>}{i.req.eta && <span>📅 ETA {new Date(i.req.eta).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>}<span>📍 {i.req.port}, {i.req.country}</span></div>
              {me?.kind === 'provider'
                ? <button className="x-btn ac sm" onClick={() => takeReq(i.pid!)}>Send a quote</button>
                : <button className="x-btn ol sm" onClick={() => go({ v: 'request', q: `${i.req!.service}||${i.req!.country}` })}>Need this too? Get quotes</button>}
            </div>
          )}
          {i.sub && <div className={'x-cd' + (i.kind === 'guide' ? ' g' : '')}>{i.kind === 'guide' && <small>portservicefinder.com</small>}<span>{i.sub}</span></div>}
          <div className="x-ac" onClick={(e) => e.stopPropagation()}>
            <button aria-label="Reply" onClick={() => replyTo(i)}><Ico d="reply" s={18.5} /><em>{nC || ''}</em></button>
            <button aria-label="Repost" className={rp ? 'rp' : ''} onClick={() => (db1 ? repost(i.pid!) : me ? flipLoc('r', i.id) : needLogin('repost'))}><Ico d="repost" s={18.5} /><em>{nR || ''}</em></button>
            <button aria-label="Like" className={lk ? 'lk' : ''} onClick={() => (db1 ? like(i.pid!) : me ? flipLoc('l', i.id) : needLogin('like posts'))}><Ico d="heart" s={18.5} fill={lk} /><em>{nL || ''}</em></button>
            <span className="x-ac2">
              
              <button aria-label="Bookmark" className={loc.b[i.id] ? 'bm' : ''} onClick={() => { if (!me) return needLogin('save posts'); flipLoc('b', i.id); if (!loc.b[i.id]) say('Saved to your Bookmarks'); }}><Ico d="bookmark" s={18.5} fill={!!loc.b[i.id]} /></button>
              <button aria-label="Share" onClick={() => { const u = location.origin + (i.pid ? '/x?post=' + i.pid : i.href.startsWith('/') ? i.href : '/providers/' + i.href); try { if (navigator.share) navigator.share({ url: u }); else { navigator.clipboard.writeText(u); say('Copied to clipboard'); } } catch {} }}><Ico d="share" s={18.5} /></button>
            </span>
          </div>
        </div>
      </article>
    );
  };
  const Cell = ({ p }: { p: XProvider }) => (
    <div className="x-cell" onClick={() => go({ v: 'profile', a: p.s })}>
      <Av name={p.n} handle={p.s} />
      <div className="x-cm">
        <div className="x-hd"><b>{p.n}</b></div>
        <div className="x-mu">{p.tl} · <Flag e={p.f} s={12} /> {p.p.slice(0, 2).map((s) => portBySlug(s)?.name).filter(Boolean).join(', ') || p.c}</div>
        {p.b && <div className="x-cb">{p.b.slice(0, 120)}</div>}
      </div>
      <button className={'x-btn sm' + (fol[p.id] ? ' ol' : '')} onClick={(e) => { e.stopPropagation(); follow(p); }}>{fol[p.id] ? 'Following' : 'Follow'}</button>
    </div>
  );
  const Head = ({ title, sub, tabs }: { title?: string; sub?: string; tabs?: React.ReactNode }) => (
    <header className={'x-top' + (hide ? ' hid' : '')}>
      {title ? (
        <div className="x-bar"><button className="x-ib" onClick={back} aria-label="Back"><Ico d="back" s={20} w={2} /></button><div className="x-tt"><b>{title}</b>{sub && <small>{sub}</small>}</div></div>
      ) : (
        <div className="x-bar m">
          <button className="x-me" onClick={() => setDrawer(true)} aria-label="Open menu">{unread > 0 && <i className="x-bdot av" />}{me ? <Av one name={me.name} handle={(me.provider_id && byId.get(me.provider_id)?.s) || me.handle || me.name} size={34} /> : <Ico d="user" s={23} />}</button>
          <span className="x-mid"><LogoMark size={27} /></span>
          <button className="x-ib r big" onClick={() => go({ v: 'search' })} aria-label="Search"><Ico d="search" s={25} w={2.1} /></button>
        </div>
      )}
      {tabs}
    </header>
  );
  const Tabs = <T extends string>({ list, on, set, cls }: { list: [T, string][]; on: T; set: (t: T) => void; cls?: string }) => (
    <nav className={'x-tabs' + (cls ? ' ' + cls : '')}>{list.map(([k, l]) => <button key={k} className={on === k ? 'on' : ''} onClick={() => set(k)}><span>{l}</span></button>)}</nav>
  );
  const Empty = ({ t, s, cta }: { t: string; s: string; cta?: React.ReactNode }) => <div className="x-empty"><h2>{t}</h2><p>{s}</p>{cta}</div>;

  const isCo = me?.kind === 'provider';
  const primary = () => go({ v: isCo ? 'compose' : 'request' });
  const signOut = async () => { await supabaseBrowser.auth.signOut(); setMe(null); setDrawer(false); say('Logged out'); go({ v: 'home' }); };

  /* ---------- views ---------- */
  let body: React.ReactNode = null;
  if (view.v === 'home') {
    body = (<>
      <Head tabs={<Tabs cls="home" list={[['for', 'For you'], ['find', 'Find a service']]} on={tab} set={(t) => { setTab(t); window.scrollTo(0, 0); }} />} />
      {tab === 'find' ? <FindView providers={providers} trending={trending} go={go} Cell={Cell} /> : (<>
        <div className="x-stats"><span><b>{listed.toLocaleString('en-US')}</b> companies</span><span><b className="g">+{joined}</b> joined in 30 days</span></div>
        <div className="x-ask" onClick={() => go({ v: 'find' })}>
          <span className="x-askic"><Ico d="search" s={24} w={2.4} /></span>
          <div><b>Find an agent, chandler or service</b><small>Pick a country, a port and what you need</small></div>
          <span className="x-askb">Search</span>
        </div>
        <div className="x-ask x-ask2" onClick={() => go({ v: 'request' })}>
          <span className="x-askic"><Ico d="mail" s={22} w={2.2} /></span>
          <div><b>Need a provider at a port?</b><small>Post a free quote request. It goes live here and providers reply.</small></div>
          <span className="x-askb">Get quotes</span>
        </div>
        <Compose inline me={me} onNeedLogin={() => { say('You are not a member. Join free to post.'); go({ v: 'login' }); }} onPosted={(d) => { setDb((xs) => [d, ...xs]); say('Your post was sent'); }} />
        {feed.map((i, n) => (<Fragment key={i.id}>
          <Post i={i} />
          {n === 2 && sugg && (
            <section className="x-sugg">
              <h3>Suggested for you</h3><p className="x-mu">Because you looked at <button className="x-ht" onClick={() => go({ v: 'port', a: sugg.port.slug })}>#{sugg.port.name.replace(/[^A-Za-z0-9]/g, '')}</button></p>
              {sugg.list.map((p) => <Cell key={p.s} p={p} />)}
              <button className="x-hint x-showall" onClick={() => go({ v: 'port', a: sugg.port.slug })}>Show all in {sugg.port.name} →</button>
            </section>
          )}
        </Fragment>))}
        {seo}
        <div className="x-endpad" />
      </>)}
    </>);
  } else if (view.v === 'find') {
    body = <><Head title="Find a service" sub="Country, port, service" /><FindView providers={providers} trending={trending} go={go} Cell={Cell} /></>;
  } else if (view.v === 'search') {
    body = <SearchView q={view.q || ''} providers={providers} trending={trending} hide={hide} onBack={back} go={go} Cell={Cell} onDrawer={() => setDrawer(true)} />;
  } else if (view.v === 'profile') {
    const p = bySlug.get(view.a || '');
    body = p ? <Profile key={p.s} p={p} statics={items.filter((i) => i.handle === p.s)} toItem={toItem} Post={Post} Head={Head} following={!!fol[p.id]} onFollow={() => follow(p)} go={go} /> : <><Head title="Profile" /><Empty t="This account doesn’t exist" s="Try searching for another." /></>;
  } else if (view.v === 'port') {
    body = <PortView slug={view.a || ''} providers={providers} Head={Head} Cell={Cell} go={go} />;
  } else if (view.v === 'post') {
    body = <Thread key={view.a} pid={view.a || ''} me={me} toItem={toItem} Post={Post} Head={Head} needLogin={needLogin} onReply={(pid) => bump(pid, 'replies', 1)} />;
  } else if (view.v === 'notifs') {
    body = <Notifs me={me} Head={Head} go={go} onRead={() => setUnread(0)} />;
  } else if (view.v === 'chat') {
    body = (<>
      <Head title="Chat" />
      <Empty t="Messages are coming soon" s="Soon you can message ship agents, chandlers and service companies directly here. For now, open a company and use WhatsApp, email or call." cta={<button className="x-btn ac" onClick={() => go({ v: 'find' })}>Find a company</button>} />
    </>);
  } else if (view.v === 'saved') {
    const saved = feed.filter((i) => loc.b[i.id]);
    body = (<><Head title="Bookmarks" />{saved.length ? saved.map((i) => <Post key={i.id} i={i} />) : <Empty t="Save posts for later" s="Bookmark posts to easily find them again in the future." />}</>);
  } else if (view.v === 'requests') {
    const reqs = feed.filter((i) => i.req);
    body = (<><Head title="Port requests" sub="What operators need right now" />
      <div className="x-reqbar"><span>{isCo ? 'Tap “Send a quote” to add a request to your dashboard.' : 'Need something in port? Post a free request.'}</span>{!isCo && <button className="x-btn sm" onClick={() => go({ v: 'request' })}>Get quotes</button>}</div>
      {reqs.length ? reqs.map((i) => <Post key={i.id} i={i} />) : <Empty t="No requests yet" s="Quote requests from operators will show up here." />}
      <div className="x-endpad" /></>);
  } else if (view.v === 'tools') {
    const side = TSIDES.find((x) => x[0] === view.a);
    const row = ([href, e, t, d]: [string, string, string, string]) => <a key={href} className="x-prow" href={href.startsWith('/') ? href : `/voyage/${href}`}><span className="x-pin">{e}</span><span><b>{t}</b><small>{d}</small></span></a>;
    body = side ? (<><Head title={side[2]} sub={side[3]} />
      {TOOLS.filter(([g]) => side[5].includes(g)).map(([g, rows]) => (<section key={g}><h2 className="x-h2">{g}</h2>{rows.map(row)}</section>))}
      <div className="x-endpad" /></>) : (<><Head title="Voyage tools" sub="Free calculators and checklists" />
      <div className="x-tside">{TSIDES.map(([k, e, t, d, n]) => <button key={k} onClick={() => go({ v: 'tools', a: k })}><span className="x-tse">{e}</span><b>{t}</b><small>{d}</small><em>{n} tools →</em></button>)}</div>
      <div className="x-endpad" /></>);
  } else if (view.v === 'request') {
    body = <RequestView initial={view.q || ''} onClose={back} onPublished={loadFeed} />;
  } else if (view.v === 'login') {
    body = <Login onDone={async (name) => { await ensure(name); back(); say('Welcome to PortServiceFinder'); }} onClose={back} />;
  } else if (view.v === 'compose') {
    body = me ? <Compose me={me} onClose={back} onPosted={(d) => { setDb((xs) => [d, ...xs]); go({ v: 'home' }); say('Your post was sent'); }} /> : <Login onDone={async (name) => { await ensure(name); }} onClose={back} note="Log in or join to post updates." />;
  } else if (view.v === 'settings') {
    body = me ? <Settings me={me} theme={theme} toggleTheme={toggleTheme} Head={Head} go={go} signOut={signOut} /> : <Login onDone={async (name) => { await ensure(name); }} onClose={back} />;
  } else if (view.v === 'edit') {
    body = me ? <EditProfile me={me} onClose={back} onSaved={(p) => { setMe(p); const v = { a: p.avatar_url || undefined, b: p.banner_url || undefined }; if (p.handle) PICS.set(p.handle, v); const sl = p.provider_id ? byId.get(p.provider_id)?.s : undefined; if (sl) PICS.set(sl, v); setPicsVer((x) => x + 1); back(); say('✓ Profile saved'); }} /> : <Login onDone={async (name) => { await ensure(name); }} onClose={back} />;
  } else if (view.v === 'u') {
    body = <UserView handle={view.a || ''} me={me} Head={Head} go={go} byId={byId} />;
  } else if (view.v === 'me') {
    body = me && me.provider_id && byId.get(me.provider_id)
      ? <Profile p={byId.get(me.provider_id)!} statics={[]} toItem={toItem} Post={Post} Head={Head} following={false} onFollow={() => {}} go={go} mine />
      : me ? <UserView handle={me.handle || ''} me={me} Head={Head} go={go} byId={byId} /> : <Login onDone={async (name) => { await ensure(name); }} onClose={back} />;
  }

  const NAV: [View['v'], string, string][] = [['home', 'home', 'Home'], ['search', 'search', 'Explore'], ['find', 'anchor', 'Find a service'], ['notifs', 'bell', 'Notifications'], ['chat', 'chat', 'Chat'], ['requests', 'mail', 'Requests'], ['tools', 'tool', 'Voyage tools'], ['me', 'user', 'Profile']];
  const meHandle = me ? (me.provider_id ? byId.get(me.provider_id)?.s : '') || me.handle || me.name : '';
  return (
    <div className="xapp">
      <aside className="x-left">
        <button className="x-logo" onClick={() => { setTab('for'); go({ v: 'home' }); }} aria-label="Home"><LogoMark size={32} /></button>
        {NAV.map(([v, d, l]) => <button key={v} className={'x-nav' + (view.v === v ? ' on' : '')} onClick={() => { if (v === 'home') setTab('for'); go({ v }); }}><span className="x-ni"><Ico d={d} s={26} w={view.v === v ? 2.4 : 1.8} />{v === 'notifs' && unread > 0 && <i className="x-dot">{unread > 9 ? '9+' : unread}</i>}{v === 'home' && homeDot && <i className="x-bdot" />}</span><span>{l}</span></button>)}
        <button className="x-nav" onClick={toggleTheme}><Ico d="bulb" s={26} /><span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span></button>
        <button className="x-big" onClick={primary}><span>{isCo ? 'Post' : 'Get quotes'}</span><Ico d="plus" s={24} w={2.4} /></button>
        {me ? (
          <button className="x-acct" onClick={signOut} title="Log out"><Av name={me.name} handle={meHandle} /><span><b>{me.name}</b><small>{me.kind === 'provider' ? 'Company' : 'Operator'} · Log out</small></span></button>
        ) : (
          <button className="x-acct" onClick={() => go({ v: 'login' })}><span className="x-av" style={{ width: 40, height: 40, background: '#536471' }}><Ico d="user" s={20} /></span><span><b>Log in or join</b><small>Free for everyone</small></span></button>
        )}
      </aside>

      <main className="x-main">{pull > 0 && <div className={'x-ptr' + (refreshing ? ' go' : '')} style={{ height: pull }}><i style={{ transform: refreshing ? undefined : `rotate(${pull * 4}deg)` }} /></div>}{body}</main>

      <aside className="x-right" ref={rightRef}>
        <div className="x-sbox" onClick={() => go({ v: 'search' })}><Ico d="search" s={18} /><span>Search ports, companies, services</span></div>
        <section className="x-panel">
          <h3>Need something in port?</h3>
          <p className="x-mu" style={{ padding: '0 16px 12px' }}>Send one request. Matching agents, chandlers and service companies reply with quotes.</p>
          <div style={{ padding: '0 16px 4px' }}><button className="x-btn" onClick={() => go({ v: 'request' })}>Get quotes</button></div>
        </section>
        <section className="x-panel">
          <h3>Trending ports</h3>
          {trending.map(([s, c], n) => { const p = portBySlug(s); return p && <button key={s} className="x-trd" onClick={() => go({ v: 'port', a: s })}><small>{n + 1} · Trending in {p.country}</small><b>{p.name} <Flag e={p.flag} s={13} /></b><small>{c} searches</small></button>; })}
        </section>
        <section className="x-panel">
          <h3>Who to follow</h3>
          {providers.filter((p) => p.cl).sort((a, b) => b.j.localeCompare(a.j)).slice(0, 3).map((p) => <Cell key={p.s} p={p} />)}
        </section>
        <p className="x-foot"><a href="/about">About</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><span>{listed.toLocaleString('en-US')} companies · +{joined} this month</span></p>
      </aside>

      {(view.v === 'home' || view.v === 'search' || view.v === 'find' || view.v === 'profile' || view.v === 'port') && (
        <button className={'x-fab' + (hide ? ' dim' : '')} onClick={primary} aria-label={isCo ? 'Post' : 'Get quotes'}><Ico d="plus" s={26} w={2.2} /></button>
      )}
      {!['request', 'compose', 'login'].includes(view.v) && (
        <nav className={'x-bot' + (hide ? ' hid' : '')} aria-label="Main">
          {([['home', 'home', 'Home'], ['search', 'search', 'Search'], ['find', 'anchor', 'Find a service'], ['notifs', 'bell', 'Notifications'], ['chat', 'chat', 'Chat']] as [View['v'], string, string][]).map(([v, d, l]) => (
            <button key={v} className={view.v === v ? 'on' : ''} onClick={() => { if (v === 'home') setTab('for'); if (v === 'home' && view.v === 'home') window.scrollTo({ top: 0, behavior: 'smooth' }); else go({ v }); }} aria-label={l}>
              <span className="x-ni"><Ico d={d} s={26} w={view.v === v ? 2.5 : 2} fill={view.v === v && (v === 'home' || v === 'notifs' || v === 'chat')} />{v === 'notifs' && unread > 0 && <i className="x-dot">{unread > 9 ? '9+' : unread}</i>}{v === 'home' && homeDot && <i className="x-bdot" />}</span>
            </button>
          ))}
        </nav>
      )}

      {drawer && (
        <div className="x-dw" onClick={() => setDrawer(false)}>
          <div className="x-dwp" onClick={(e) => e.stopPropagation()}>
            {me ? <Av name={me.name} handle={meHandle} /> : <span className="x-av" style={{ width: 40, height: 40, background: '#536471' }}><Ico d="user" s={20} /></span>}
            <b className="x-dwn">{me ? me.name : 'Guest'}</b><span className="x-mu">{me ? '@' + (me.handle || '') : 'Not logged in'}</span>
            <div className="x-dwc"><b>{Object.keys(fol).length}</b> Following</div>
            {!me && <button className="x-btn full" style={{ marginTop: 0, marginBottom: 6 }} onClick={() => go({ v: 'login' })}>Log in or join</button>}
            <button className="x-dwi" onClick={() => go({ v: 'me' })}><Ico d="user" />Profile</button>
            <button className="x-dwi" onClick={() => go({ v: 'find' })}><Ico d="anchor" />Find a service</button>
            <button className="x-dwi" onClick={() => go({ v: 'request' })}><Ico d="mail" />Get quotes</button>
            <button className="x-dwi" onClick={() => go({ v: 'requests' })}><Ico d="mail" />Port requests</button>
            <button className="x-dwi" onClick={() => go({ v: 'saved' })}><Ico d="bookmark" />Bookmarks</button>
            <button className="x-dwi" onClick={() => go({ v: 'tools' })}><Ico d="tool" />Voyage tools</button>
            <a className="x-dwi" href="/blog"><Ico d="book" />Guides</a>
            {!standalone && <button className="x-dwi" onClick={install}><Ico d="phone" />Install the app</button>}
            {me && !pushOn && <button className="x-dwi" onClick={enablePush}><Ico d="bell" />Turn on notifications</button>}
            {(!me || me.kind === 'operator') && <a className="x-dwi" href="/for-providers/signup"><Ico d="biz" />List your company</a>}
            <hr />
            <button className="x-dwi sm" onClick={() => go({ v: me ? 'settings' : 'login' })}><Ico d="gear" s={20} />Settings and privacy</button>
            <a className="x-dwi sm" href="/contact"><Ico d="help" s={20} />Help Center</a>
            {me && <button className="x-dwi sm" onClick={signOut}><Ico d="back" s={20} />Log out</button>}
            <button className="x-bulb" onClick={toggleTheme} aria-label="Switch theme"><Ico d="bulb" s={24} /></button>
          </div>
        </div>
      )}
      {sheet && (
        <div className="x-sheet" onClick={() => setSheet('')}>
          <div onClick={(e) => e.stopPropagation()}>
            {sheet === 'ios' || sheet === 'iospush' ? (inApp() ? (<>
              <b>Add PortServiceFinder to your Home Screen</b>
              <p className="x-mu" style={{ marginBottom: 10 }}>Tap the button. Safari opens, then tap Share and Add to Home Screen.</p>
              <a className="x-btn full x-inst" href="x-safari-https://www.portservicefinder.com/x?install=1"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.5v12M7.5 8 12 3.5 16.5 8M4.5 14v5.5a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V14" /></svg>&nbsp; Open in Safari</a>
            </>) : (<>
              <b>{sheet === 'ios' ? 'Add PortServiceFinder to your Home Screen' : 'First add the app to your Home Screen'}</b>
              <p className="x-mu" style={{ marginBottom: 10 }}>Tap the button, then choose <b>Add to Home Screen</b>.</p>
              <button className="x-btn full x-inst" onClick={async () => { try { await navigator.share({ title: 'PortServiceFinder', url: 'https://www.portservicefinder.com/x' }); } catch {} }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.5v12M7.5 8 12 3.5 16.5 8M4.5 14v5.5a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V14" /></svg>&nbsp; Share · Add to Home Screen</button>
              <p className="x-mu sm" style={{ marginTop: 4 }}>Don’t see it in the list? Use Safari’s own Share button at the bottom of the screen.</p>
              {sheet === 'iospush' && <p className="x-mu sm">Then open PortServiceFinder from your Home Screen and tap <b>Turn on notifications</b>.</p>}
            </>)) : (<>
              <b>Install PortServiceFinder</b>
              {inApp() && <a className="x-btn full x-inst" style={{ marginBottom: 8 }} href="intent://www.portservicefinder.com/x?install=1#Intent;scheme=https;package=com.android.chrome;end">Open in Chrome</a>}
              <p className="x-mu">{inApp() ? <>Chrome opens. Then choose <b>Install app</b> from Chrome’s menu (⋮).</> : <>Open your browser menu (⋮) and choose <b>Install app</b> or <b>Add to Home screen</b>.</>}</p>
            </>)}
            <button className="x-btn ol full" onClick={() => setSheet('')}>Got it</button>
          </div>
        </div>
      )}
      {pm && (
        <div className="x-sheet" onClick={() => !pmBusy && setPm(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            {pm.step === 'menu' && (<>
              <button className="x-pmi" onClick={() => setPm({ ...pm, step: 'edit' })}>✏️&nbsp; Edit post</button>
              <button className="x-pmi red" onClick={() => setPm({ ...pm, step: 'del' })}>🗑️&nbsp; Delete post</button>
              <button className="x-btn ol full" onClick={() => setPm(null)}>Cancel</button>
            </>)}
            {pm.step === 'edit' && (<>
              <b>Edit post</b>
              <textarea className="x-pmt" value={pm.text} maxLength={pm.req ? 600 : 160} autoFocus onChange={(e) => setPm({ ...pm, text: e.target.value })} />
              <span className="x-mu sm" style={{ textAlign: 'right' }}>{pm.text.length}/{pm.req ? 600 : 160}</span>
              <button className="x-btn full" disabled={pmBusy || !pm.text.trim()} onClick={() => saveEdit(pm.pid, pm.text)}>{pmBusy ? 'Saving…' : 'Save'}</button>
              <button className="x-btn ol full" onClick={() => setPm(null)}>Cancel</button>
            </>)}
            {pm.step === 'del' && (<>
              <b>Delete post?</b>
              <p className="x-mu" style={{ marginBottom: 10 }}>It will be removed from your profile and the feed. This can’t be undone.</p>
              <button className="x-btn full x-del" disabled={pmBusy} onClick={() => delPost(pm.pid)}>{pmBusy ? 'Deleting…' : 'Delete'}</button>
              <button className="x-btn ol full" onClick={() => setPm(null)}>Cancel</button>
            </>)}
          </div>
        </div>
      )}
      {toast && <div className="x-toast">{toast}</div>}
      <style>{CSS}</style>
    </div>
  );
}

/* ---------- auth ---------- */
function Login({ onDone, onClose, note }: { onDone: (name?: string) => Promise<void>; onClose: () => void; note?: string }) {
  const [mode, setMode] = useState<'login' | 'join'>('join');
  const [role, setRole] = useState<'' | 'operator'>('');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const submit = async () => {
    setErr('');
    if (!/\S+@\S+\.\S+/.test(email)) return setErr('Enter a valid email.');
    if (pw.length < 8) return setErr('Password must be at least 8 characters.');
    if (mode === 'join' && name.trim().length < 2) return setErr('Enter your name or company.');
    setBusy(true);
    try {
      if (mode === 'login') {
        const { error } = await supabaseBrowser.auth.signInWithPassword({ email: email.trim(), password: pw });
        if (error) throw error;
        await onDone();
      } else {
        const { data, error } = await supabaseBrowser.auth.signUp({ email: email.trim(), password: pw });
        if (error) throw error;
        if (!data.session) { setErr('Check your email to confirm your account, then log in.'); setBusy(false); return; }
        await onDone(name.trim());
      }
    } catch (e) { setErr(plain(e)); }
    setBusy(false);
  };
  return (
    <div className="x-cmp">
      <div className="x-bar sp"><button className="x-ib" onClick={onClose} aria-label="Close"><Ico d="close" s={20} w={2} /></button><LogoMark size={28} /><span style={{ width: 28 }} /></div>
      <div className="x-auth">
        <h1>{mode === 'login' ? 'Log in to PortServiceFinder' : 'Join PortServiceFinder'}</h1>
        {note && <p className="x-mu">{note}</p>}
        {mode === 'join' && !role ? (<>
          <p className="x-mu">Free for everyone. Choose your account type:</p>
          <button className="x-role" onClick={() => setRole('operator')}><span>🚢</span><span><b>Ship owner, operator or crew</b><small>Create a free account here with your email. Post, request quotes, follow providers, like and comment.</small><em>Create account →</em></span></button>
          <a className="x-role" href="/for-providers/signup"><span>⚓</span><span><b>Provider</b><small>Ship agents, ship chandlers, marine services and others. List your company free and receive quote requests.</small><em>List your company →</em></span></a>
          <p className="x-mu sm">Just need a quote? <a className="x-lnk" href="/x?v=request">Request quotes without an account</a></p>
        </>) : (<>
          {mode === 'join' && role === 'operator' && <p className="x-mu">Ship owner, operator or crew account. Free. <button className="x-lnk" onClick={() => setRole('')}>Change</button></p>}
          {mode === 'join' && <input className="x-in" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name or company" autoComplete="name" />}
          <input className="x-in" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" autoComplete="email" />
          <input className="x-in" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password (8+ characters)" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} onKeyDown={(e) => e.key === 'Enter' && submit()} />
          {err && <p className="x-err">{err}</p>}
          <button className="x-btn full" disabled={busy} onClick={submit}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
          {mode === 'login' && <a className="x-hint" href="/for-providers/login">Forgot password?</a>}
        </>)}
        <p className="x-swap">{mode === 'login' ? <>Don’t have an account? <button onClick={() => { setMode('join'); setRole(''); setErr(''); }}>Join</button></> : <>Already have an account? <button onClick={() => { setMode('login'); setErr(''); }}>Log in</button></>}</p>
      </div>
    </div>
  );
}

/* ---------- compose ---------- */
async function shrink(file: File, max = 1080): Promise<Blob> {
  const img = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  for (const q of [0.75, 0.6, 0.45]) {
    const b = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/webp', q));
    if (b && b.size < 380000) return b.type === 'image/webp' ? b : new Blob([b], { type: 'image/jpeg' });
  }
  const j = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.5));
  if (!j) throw new Error('Could not read this image');
  return j;
}
const EMOJIS = ['⚓','🚢','🛳️','⛴️','🚤','🌊','🧭','🗺️','📦','🛢️','⛽','🔧','🛠️','⚙️','🧰','📍','🌍','✅','📢','🔥','💪','👏','🙏','🤝','👍','😊','😎','🎉','⭐','💡','📸','⏱️'];
function Compose({ me, onClose, onPosted, inline, onNeedLogin }: { me: Me | null; onClose?: () => void; onPosted: (d: DbPost) => void; inline?: boolean; onNeedLogin?: () => void }) {
  const max = me?.gold ? 600 : 160;
  const [text, setText] = useState('');
  const [img, setImg] = useState<{ blob: Blob; url: string } | null>(null);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const [emo, setEmo] = useState(false); const [focus, setFocus] = useState(!inline);
  const ta = useRef<HTMLTextAreaElement>(null);
  const left = max - text.length;
  const hasLink = !me?.gold && LINK_RE.test(text);
  const ok = (text.trim().length > 0 || !!img) && left >= 0 && !hasLink && !busy;
  const gate = () => { if (!me) { setErr(''); onNeedLogin?.(); return false; } return true; };
  const pick = async (f?: File) => { if (!f || !gate()) return; setErr(''); try { const b = await shrink(f); setImg({ blob: b, url: URL.createObjectURL(b) }); } catch (e) { setErr(plain(e)); } };
  const ins = (t: string) => { const el = ta.current; const a = el ? el.selectionStart : text.length, b = el ? el.selectionEnd : text.length; const v = (text.slice(0, a) + t + text.slice(b)).slice(0, max + 20); setText(v); setFocus(true); requestAnimationFrame(() => { if (el) { el.focus(); el.selectionStart = el.selectionEnd = a + t.length; } }); };
  const send = async () => {
    if (!gate() || !ok || !me) return; setBusy(true); setErr('');
    try {
      let image_url: string | null = null;
      if (img) {
        const path = `${me.user_id}/${Date.now()}.${img.blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
        const up = await supabaseBrowser.storage.from('x-media').upload(path, img.blob, { contentType: img.blob.type, upsert: false });
        if (up.error) throw up.error;
        image_url = supabaseBrowser.storage.from('x-media').getPublicUrl(path).data.publicUrl;
      }
      const { data, error } = await supabaseBrowser.from('x_posts').insert({ user_id: me.user_id, body: text.trim(), image_url }).select(POST_COLS).single();
      if (error) throw error;
      setText(''); setImg(null); setEmo(false); if (inline) setFocus(false);
      onPosted(data as unknown as DbPost);
    } catch (e) { setErr(plain(e)); }
    setBusy(false);
  };
  const pct = Math.min(1, text.length / max);
  const ph = me?.kind === 'provider' ? 'Share news from your port ⚓' : 'What’s happening in port?';
  const postBtn = <button className="x-btn ac sm" disabled={me ? !ok : false} onClick={send}>{busy ? 'Posting…' : 'Post'}</button>;
  const box = (
    <div className={'x-cbody' + (inline ? ' in' : '')}>
      {me ? <Av name={me.name} handle={me.handle || me.name} /> : <span className="x-av off" style={{ width: 40, height: 40 }}><Ico d="user" s={20} /></span>}
      <div className="x-cf">
        <textarea ref={ta} autoFocus={!inline} value={text} onFocus={() => setFocus(true)} onChange={(e) => setText(e.target.value.slice(0, max + 20))} placeholder={ph} rows={inline && !focus && !text ? 1 : inline ? 3 : 5} />
        {img && <div className="x-prev"><img src={img.url} alt="" /><button onClick={() => setImg(null)} aria-label="Remove image"><Ico d="close" s={16} w={2.6} /></button></div>}
        {hasLink && <p className="x-err">Links are not allowed in posts. Your profile already shows your contact details.</p>}
        {err && <p className="x-err">{err}</p>}
        {emo && <div className="x-emo">{EMOJIS.map((e) => <button key={e} onClick={() => ins(e)}>{e}</button>)}</div>}
        <div className="x-ctool">
          <div className="x-ctl">
            {me ? <label className="x-ib" aria-label="Add a photo" title="Photo (1)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><circle cx="9" cy="10" r="1.8" /><path d="M20.5 16l-5-5-8.5 8.5" /></svg><input type="file" accept="image/*" hidden disabled={!!img} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} /></label>
              : <button className="x-ib" aria-label="Add a photo" onClick={gate}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5" /><circle cx="9" cy="10" r="1.8" /><path d="M20.5 16l-5-5-8.5 8.5" /></svg></button>}
            <button className="x-ib" aria-label="Emoji" title="Emoji" onClick={() => setEmo(!emo)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="8.5" /><path d="M8.5 14.5c.9 1.2 2.1 1.8 3.5 1.8s2.6-.6 3.5-1.8" /><circle cx="9.2" cy="10" r=".6" fill="currentColor" /><circle cx="14.8" cy="10" r=".6" fill="currentColor" /></svg></button>
            <button className="x-ib x-hash" aria-label="Hashtag" title="Hashtag" onClick={() => ins((text && !/\s$/.test(text) ? ' ' : '') + '#')}>#</button>
          </div>
          <div className="x-ctr">
            {(text.length > 0) && <span className={'x-cnt' + (left < 0 ? ' over' : left <= 20 ? ' warn' : '')}>
              <svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="10" fill="none" stroke="var(--ln)" strokeWidth="2.5" /><circle cx="13" cy="13" r="10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray={`${pct * 62.8} 62.8`} transform="rotate(-90 13 13)" /></svg>
              {left <= 20 && <em>{left}</em>}
            </span>}
            {inline && postBtn}
          </div>
        </div>
        {(!inline || focus) && <p className="x-mu sm">{me ? (me.gold ? 'Up to 600 characters and links.' : `Up to ${max} characters, one photo, emoji and #hashtags. No links.`) : 'Join free to post. Up to 160 characters and one photo.'}</p>}
      </div>
    </div>
  );
  if (inline) return <div className="x-icmp">{box}</div>;
  return (
    <div className="x-cmp">
      <div className="x-bar sp"><button className="x-tl" onClick={onClose}>Cancel</button>{postBtn}</div>
      {box}
    </div>
  );
}

/* ---------- thread ---------- */
type DbComment = { id: string; body: string; created_at: string; user_id: string; x_profiles: { name: string; kind: string; provider_id: string | null } | null };
function Thread({ pid, me, toItem, Post, Head, needLogin, onReply }: { pid: string; me: Me | null; toItem: (d: DbPost) => FeedItem; Post: (x: { i: FeedItem; big?: boolean }) => React.ReactNode; Head: (x: { title?: string; sub?: string; tabs?: React.ReactNode }) => React.ReactNode; needLogin: (w?: string) => void; onReply: (pid: string) => void }) {
  const [post, setPost] = useState<DbPost | null | undefined>(undefined);
  const [cs, setCs] = useState<DbComment[]>([]);
  const [text, setText] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  useEffect(() => {
    supabaseBrowser.from('x_posts').select(POST_COLS).eq('id', pid).maybeSingle().then(({ data }) => setPost((data as unknown as DbPost) || null));
    supabaseBrowser.from('x_comments').select('id,body,created_at,user_id,x_profiles!x_comments_user_id_fkey(name,kind,provider_id)').eq('post_id', pid).order('created_at').limit(200).then(({ data }) => setCs((data as unknown as DbComment[]) || []));
  }, [pid]);
  const send = async () => {
    if (!me) return needLogin();
    const t = text.trim(); if (!t || t.length > 100 || busy) return;
    setBusy(true); setErr('');
    const { data, error } = await supabaseBrowser.from('x_comments').insert({ post_id: pid, user_id: me.user_id, body: t }).select('id,body,created_at,user_id,x_profiles!x_comments_user_id_fkey(name,kind,provider_id)').single();
    if (error) setErr(plain(error)); else { setCs((x) => [...x, data as unknown as DbComment]); setText(''); onReply(pid); setPost((p) => (p ? { ...p, replies: p.replies + 1 } : p)); }
    setBusy(false);
  };
  if (post === undefined) return <><Head title="Post" /><div className="x-load" /></>;
  if (!post) return <><Head title="Post" /><div className="x-empty"><h2>This post was deleted</h2></div></>;
  return (<>
    <Head title="Post" />
    <Post i={toItem(post)} big />
    <div className="x-reply">
      {me ? <Av name={me.name} handle={me.name} size={36} /> : <span className="x-av" style={{ width: 36, height: 36, background: '#536471' }}><Ico d="user" s={18} /></span>}
      <input value={text} maxLength={100} onFocus={() => !me && needLogin('comment')} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="Post your reply" />
      <span className="x-mu sm">{100 - text.length}</span>
      <button className="x-btn ac sm" disabled={!text.trim() || busy} onClick={send}>Reply</button>
    </div>
    {err && <p className="x-err" style={{ padding: '0 16px' }}>{err}</p>}
    {cs.map((c) => (
      <div key={c.id} className="x-post">
        <div className="x-pl"><Av name={c.x_profiles?.name || 'Member'} handle={c.x_profiles?.name || 'm'} /></div>
        <div className="x-pr"><div className="x-hd"><b>{c.x_profiles?.name || 'Member'}</b><span>{c.x_profiles?.kind === 'provider' ? 'Company' : 'Operator'}</span><span>·</span><span>{ago(c.created_at)}</span></div><div className="x-tx">{c.body}</div></div>
      </div>
    ))}
    <div className="x-endpad" />
  </>);
}

/* ---------- notifications ---------- */
type DbNotif = { id: string; kind: string; actor: string; post_id: string | null; read: boolean; created_at: string };
function Notifs({ me, Head, go, onRead }: { me: Me | null; Head: (x: { title?: string; sub?: string; tabs?: React.ReactNode }) => React.ReactNode; go: (v: View) => void; onRead: () => void }) {
  const [list, setList] = useState<DbNotif[] | null>(null);
  useEffect(() => {
    if (!me) return;
    supabaseBrowser.from('x_notifications').select('id,kind,actor,post_id,read,created_at').eq('user_id', me.user_id).order('created_at', { ascending: false }).limit(60).then(({ data }) => {
      setList((data as DbNotif[]) || []);
      if ((data || []).some((n: DbNotif) => !n.read)) supabaseBrowser.from('x_notifications').update({ read: true }).eq('user_id', me.user_id).eq('read', false).then(() => onRead());
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.user_id]);
  const TXT: Record<string, [string, string, string]> = { like: ['heart', '#f91880', 'liked your post'], repost: ['repost', '#00ba7c', 'reposted your post'], reply: ['reply', '#1d9bf0', 'replied to your post'], follow: ['user', '#d6a838', 'followed your company'], mention: ['chat', '#1d9bf0', 'mentioned you'], request: ['mail', '#d6a838', 'A new quote request came in for your company. Tap to open your dashboard.'] };
  return (<>
    <Head title="Notifications" />
    {!me ? <div className="x-empty"><h2>Nothing to see here — yet</h2><p>Log in to see likes, replies and new followers.</p><button className="x-btn" onClick={() => go({ v: 'login' })}>Log in or join</button></div>
      : list === null ? <div className="x-load" />
      : !list.length ? <div className="x-empty"><h2>Nothing to see here — yet</h2><p>Likes, replies and new followers will show up here.</p></div>
      : list.map((n) => { const t = TXT[n.kind] || ['bell', '#71767b', n.kind]; return (
        <div key={n.id} className={'x-ntf' + (n.read ? '' : ' new')} onClick={() => (n.kind === 'request' ? (location.href = '/for-providers/dashboard') : n.post_id && go({ v: 'post', a: n.post_id }))}>
          <span style={{ color: t[1] }}><Ico d={t[0]} s={26} fill={n.kind === 'like'} /></span>
          <div><Av name={n.actor} handle={n.actor} size={32} /><p><b>{n.actor}</b> {t[2]}</p><small className="x-mu">{ago(n.created_at)}</small></div>
        </div>); })}
    <div className="x-endpad" />
  </>);
}

/* ---------- voyage tools ---------- */
const TSIDES: [string, string, string, string, number, string[]][] = [
  ['shore', '🏢', 'Shore office', 'Operators, owners and charterers: voyage, charter and port call costs', 17, ['Voyage & commercial', 'Port call']],
  ['ship', '⚓', 'Ship side', 'Masters, officers and crew: on board, safety and compliance', 9, ['On board']],
];
const TOOLS: [string, [string, string, string, string][]][] = [
  ['Voyage & commercial', [
    ['distance', '🧭', 'Sea distance', 'Port to port distance and days at sea'],
    ['laytime', '⏱️', 'Laytime calculator', 'Demurrage and despatch'],
    ['tce', '💵', 'TCE calculator', 'Time charter equivalent per day'],
    ['hire', '📄', 'Hire calculator', 'Charter hire and off-hire'],
    ['bunker-prices', '⛽', 'Bunker prices', 'VLSFO, MGO and HSFO by port'],
    ['bunker', '🛢️', 'Bunker calculator', 'Consumption and cost'],
    ['bunker-plan', '🗺️', 'Bunker planning', 'Where and how much to stem'],
    ['cii', '🌱', 'CII calculator', 'Carbon intensity rating'],
    ['indices', '📈', 'Freight indices', 'Market overview'],
  ]],
  ['Port call', [
    ['disbursement', '🧾', 'Port disbursement (DA)', 'Estimate port costs'],
    ['congestion', '🚢', 'Port congestion', 'Waiting times'],
    ['holidays', '📅', 'Port holidays', 'Public holidays by country'],
    ['visa', '🛂', 'Crew visa', 'Visa rules for crew'],
    ['psc', '🛡️', 'PSC checklist', 'Prepare for port state control'],
    ['/psc-detentions', '📊', 'PSC detentions by port', 'U.S. data and PSC regimes worldwide'],
    ['weather', '🌦️', 'Marine weather', 'Wind and sea forecast'],
    ['tide', '🌊', 'Tide times', 'High and low water'],
  ]],
  ['On board', [
    ['noon', '📝', 'Noon report', 'Daily position report'],
    ['draft', '📏', 'Draft survey', 'Cargo quantity by draft'],
    ['stability', '⚖️', 'Stability', 'GM and stability checks'],
    ['lashing', '🔗', 'Lashing', 'Cargo securing'],
    ['maintenance', '🔧', 'Maintenance', 'Planned maintenance'],
    ['drills', '🚨', 'Drills', 'Drill schedule'],
    ['marpol', '♻️', 'MARPOL', 'Discharge rules'],
    ['mlc', '👷', 'MLC', 'Rest hours and crew rules'],
    ['wages', '💰', 'Crew wages', 'Wage calculator'],
  ]],
];

/* ---------- find (country → port → category → search) ---------- */
const COUNTRIES = Object.keys(PORT_DATA).sort((a, b) => a.localeCompare(b));
const CATS: [string, string, string, string][] = [['agent', '🧭', 'Ship agent', 'Port agency, husbandry, clearance'], ['chandler', '📦', 'Ship chandler', 'Provisions, stores, spares'], ['marine', '🔧', 'Marine services', 'Repairs, bunker, diving, surveys and more']];
function FindView({ providers, go, Cell }: { providers: XProvider[]; trending?: [string, number][]; go: (v: View) => void; Cell: (x: { p: XProvider }) => React.ReactNode }) {
  const [country, setCountry] = useState('');
  const [port, setPort] = useState('');
  const [cat, setCat] = useState('');
  const [svc, setSvc] = useState('');
  const [open, setOpen] = useState<'' | 'country' | 'port' | 'cat'>('country');
  const [q, setQ] = useState('');
  const [done, setDone] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { try { const s = JSON.parse(sessionStorage.getItem('psfx_find2') || '{}'); if (s.country) { setCountry(s.country); setPort(s.port || ''); setCat(s.cat || ''); setSvc(s.svc || ''); setDone(!!s.done); setOpen(s.done ? '' : s.port ? 'cat' : 'port'); } } catch {} }, []);
  useEffect(() => { try { sessionStorage.setItem('psfx_find2', JSON.stringify({ country, port, cat, svc, done })); } catch {} }, [country, port, cat, svc, done]);
  const count = useMemo(() => { const m = new Map<string, number>(); for (const p of providers) for (const s of p.p) m.set(s, (m.get(s) || 0) + 1); return m; }, [providers]);
  const cCount = useMemo(() => { const m = new Map<string, number>(); for (const p of providers) m.set(p.c, (m.get(p.c) || 0) + 1); return m; }, [providers]);
  const nq = norm(q);
  const countries = COUNTRIES.filter((c) => !nq || norm(c).includes(nq));
  const ports = ALL_PORTS.filter((p) => p.country === country && (!nq || norm(p.name).includes(nq))).sort((a, b) => a.name.localeCompare(b.name));
  const portRef = port ? portBySlug(port) : null;
  const key = cat === 'marine' ? svc : cat;
  const results = useMemo(() => {
    if (!done || !country) return [];
    return providers.filter((p) => (port ? p.p.includes(port) : p.c === country) && (!key ? (cat === 'marine' ? p.t === 'service' : true) : offers(p, key))).sort((a, b) => Number(b.cl) - Number(a.cl) || a.n.localeCompare(b.n));
  }, [providers, country, port, cat, key, done]);
  const toTop = () => requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
  const pick = (k: typeof open) => { setOpen(open === k ? '' : k); setQ(''); setDone(false); };
  const catLabel = cat === 'marine' ? (svc ? svcLabel(svc) : 'Marine services') : cat ? svcLabel(cat) : '';
  const ready = !!country && !!cat && (cat !== 'marine' || !!svc);
  const Step = ({ k, n, icon, label, value, disabled }: { k: typeof open; n: number; icon: string; label: string; value: React.ReactNode; disabled?: boolean }) => (
    <button className={'x-step' + (open === k ? ' on' : '') + (value ? ' set' : '')} disabled={disabled} onClick={() => pick(k)}>
      <span className="x-sn">{value ? '✓' : n}</span><span className="x-se">{icon}</span>
      <span className="x-sl"><small>{label}</small><b>{value || 'Choose'}</b></span><Ico d="chev" s={18} />
    </button>
  );
  return (<div className="x-find" ref={top}>
    <div className="x-fhd"><h2>Find a service in any port</h2><p>Choose a country, a port and what you need. Then search.</p></div>
    <Step k="country" n={1} icon="🌍" label="Country" value={country ? <><Flag e={FLAG[country]} /> {country}</> : ''} />
    {open === 'country' && (<div className="x-pick">
      <label className="x-sin"><Ico d="search" s={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${COUNTRIES.length} countries`} /></label>
      <div className="x-list">{countries.map((c) => <button key={c} onClick={() => { setCountry(c); setPort(''); setDone(false); setOpen('port'); setQ(''); toTop(); }}><span className="x-fl">{FLAG[c] ? <Flag e={FLAG[c]} /> : '🏳️'} {c}</span><small>{cCount.get(c) || ''}</small></button>)}
        {!countries.length && <p className="x-hint">No country matches “{q}”.</p>}</div>
    </div>)}
    <Step k="port" n={2} icon="📍" label="Port" value={portRef ? portRef.name : country && open !== 'port' && open !== 'country' ? `All ports in ${country}` : ''} disabled={!country} />
    {open === 'port' && country && (<div className="x-pick">
      {ports.length > 8 && <label className="x-sin"><Ico d="search" s={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ports in ${country}`} /></label>}
      <div className="x-list"><button onClick={() => { setPort(''); setOpen('cat'); setQ(''); toTop(); }}><span>All ports in {country}</span><small>{cCount.get(country) || ''}</small></button>
        {ports.map((p) => <button key={p.slug} onClick={() => { setPort(p.slug); setOpen('cat'); setQ(''); toTop(); }}><span>{p.name}</span><small>{count.get(p.slug) || ''}</small></button>)}</div>
    </div>)}
    <Step k="cat" n={3} icon="🧰" label="What do you need?" value={catLabel} disabled={!country} />
    {open === 'cat' && country && (<div className="x-pick">
      <div className="x-cats">{CATS.map(([k, e, l, d]) => <button key={k} className={cat === k ? 'on' : ''} onClick={() => { setCat(k); if (k !== 'marine') { setSvc(''); setOpen(''); } }}><span>{e}</span><b>{l}</b><small>{d}</small></button>)}</div>
      {cat === 'marine' && (<>
        <div className="x-lbl" style={{ padding: '8px 12px 6px' }}>Choose a marine service</div>
        <div className="x-list">{MARINE_SERVICES.map((m) => <button key={m.key} className={svc === m.key ? 'on' : ''} onClick={() => { setSvc(m.key); setOpen(''); }}><span>{EMO[m.key] || '🔧'} {m.label}</span>{svc === m.key && <small>✓</small>}</button>)}</div>
      </>)}
    </div>)}
    <div style={{ padding: '14px 16px 4px' }}><button className="x-btn ac full" style={{ marginTop: 0 }} disabled={!ready} onClick={() => { setDone(true); setOpen(''); bumpInterest(port || undefined); try { fetch('/api/track-search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ country, port: portRef ? portRef.name : 'All ports', service_type: svc || cat }) }).catch(() => {}); } catch {} }}><Ico d="search" s={18} w={2.4} />&nbsp; Search</button></div>
    {done && ready && (<>
      <div className="x-reqbar"><span>{results.length} {results.length === 1 ? 'company' : 'companies'} · {catLabel} · {portRef ? portRef.name : country}</span>
        {results.length > 0 && <button className="x-btn sm" onClick={() => go({ v: 'request', q: `${key || ''}|${port}|${country}` })}>Get quotes</button>}</div>
      {results.slice(0, 80).map((p) => <Cell key={p.s} p={p} />)}
      {!results.length && (
        <div className="x-empty">
          <h2>No company listed yet</h2>
          <p>Send a free quote request. It goes to the companies we know {portRef ? `in ${portRef.name}` : `in ${country}`} and is posted on the feed so more companies can reply.</p>
          <button className="x-btn ac" onClick={() => go({ v: 'request', q: `${key || ''}|${port}|${country}` })}>Get quotes</button>
        </div>
      )}
      <button className="x-hint" onClick={() => { setCountry(''); setPort(''); setCat(''); setSvc(''); setDone(false); setOpen('country'); toTop(); }}>↺ New search</button>
    </>)}
    <div className="x-endpad" />
  </div>);
}

/* ---------- search ---------- */
function SearchView({ q: q0, providers, trending, hide, onBack, go, Cell, onDrawer }: { q: string; providers: XProvider[]; trending: [string, number][]; hide: boolean; onBack: () => void; go: (v: View) => void; Cell: (x: { p: XProvider }) => React.ReactNode; onDrawer: () => void }) {
  const [q, setQ] = useState(q0);
  const [tab, setTab] = useState<'top' | 'companies' | 'ports'>('top');
  useEffect(() => setQ(q0), [q0]);
  const r = useMemo(() => {
    const t = q.trim();
    if (!t) return null;
    const { ports, svc } = parseQuery(t);
    const nq = norm(t);
    let cos: XProvider[];
    if (ports.length || svc) {
      const ps = new Set(ports.map((p) => p.slug));
      cos = providers.filter((p) => (!ps.size || p.p.some((s) => ps.has(s))) && (!svc || offers(p, svc)));
    } else {
      cos = providers.filter((p) => norm(p.n).includes(nq) || norm(p.c) === nq || p.p.some((s) => norm(s).startsWith(nq)));
    }
    cos.sort((a, b) => Number(b.cl) - Number(a.cl) || a.n.localeCompare(b.n));
    const pl = nq.length >= 2 ? ALL_PORTS.filter((p) => norm(p.name).startsWith(nq) || norm(p.country) === nq || ports.includes(p)).slice(0, 30) : [];
    return { cos, pl, svc, ports };
  }, [q, providers]);
  const PortRow = ({ p }: { p: PortRef }) => (
    <button className="x-prow" onClick={() => go({ v: 'port', a: p.slug })}><span className="x-pin"><Ico d="pin" s={20} /></span><span><b>{p.name} <Flag e={p.flag} s={13} /></b><small>{p.country} · {providers.filter((x) => x.p.includes(p.slug)).length} companies</small></span></button>
  );
  return (<>
    <header className={'x-top' + (hide ? ' hid' : '')}>
      <div className="x-bar">
        <button className="x-me sm-only" onClick={onDrawer} aria-label="Open menu"><Ico d="user" s={23} /></button>
        {q && <button className="x-ib" onClick={() => (q0 ? onBack() : setQ(''))} aria-label="Back"><Ico d="back" s={20} w={2} /></button>}
        <label className="x-sin"><Ico d="search" s={17} /><input autoFocus={!q0} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search port, company or service" enterKeyHint="search" />{q && <button onClick={() => setQ('')} aria-label="Clear"><Ico d="close" s={14} w={2.6} /></button>}</label>
      </div>
      {r && <nav className="x-tabs">{([['top', 'Top'], ['companies', 'Companies'], ['ports', 'Ports']] as const).map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}><span>{l}</span></button>)}</nav>}
    </header>
    {!r ? (<>
      <h2 className="x-h2">What do you need?</h2>
      <div className="x-grid">{QUICK.map((k) => <button key={k} onClick={() => setQ(svcLabel(k) + ' ')}><span>{EMO[k] || '🔧'}</span>{svcLabel(k)}</button>)}</div>
      <p className="x-hint">Tip: type a service and a port together, like <button onClick={() => setQ('ship chandler Istanbul')}>ship chandler Istanbul</button> or <button onClick={() => setQ('bunker Singapore')}>bunker Singapore</button></p>
      <h2 className="x-h2">Trending ports</h2>
      {trending.map(([s, c], n) => { const p = portBySlug(s); return p && <button key={s} className="x-trd" onClick={() => go({ v: 'port', a: s })}><small>{n + 1} · Trending in {p.country}</small><b>#{p.name.replace(/\s+/g, '')}</b><small>{c} searches in 90 days</small></button>; })}
      <div className="x-endpad" />
    </>) : (<>
      {(r.svc || r.ports.length > 0) && (
        <div className="x-intent">
          {r.svc && <span>{EMO[r.svc] || '🔧'} {svcLabel(r.svc)}</span>}{r.ports.slice(0, 2).map((p) => <span key={p.slug}>📍 {p.name}</span>)}
          <b>{r.cos.length} {r.cos.length === 1 ? 'company' : 'companies'}</b>
        </div>
      )}
      {(r.svc || r.ports.length > 0) && <div className="x-reqbar"><span>Get quotes from all of them with one request</span><button className="x-btn sm" onClick={() => go({ v: 'request', q: [r.svc || '', r.ports[0]?.slug || ''].join('|') })}>Get quotes</button></div>}
      {tab !== 'companies' && r.pl.length > 0 && (<>{tab === 'top' && <h2 className="x-h2">Ports</h2>}{r.pl.slice(0, tab === 'top' ? 3 : 30).map((p) => <PortRow key={p.slug} p={p} />)}</>)}
      {tab !== 'ports' && (<>{tab === 'top' && r.cos.length > 0 && <h2 className="x-h2">Companies</h2>}{r.cos.slice(0, tab === 'top' ? 25 : 80).map((p) => <Cell key={p.s} p={p} />)}</>)}
      {!r.cos.length && !r.pl.length && <div className="x-empty"><h2>No results for “{q}”</h2><p>Try a port name like Rotterdam, or a service like bunker.</p></div>}
      <div className="x-endpad" />
    </>)}
  </>);
}

/* ---------- port ---------- */
function PortView({ slug, providers, Head, Cell, go }: { slug: string; providers: XProvider[]; Head: (x: { title?: string; sub?: string; tabs?: React.ReactNode }) => React.ReactNode; Cell: (x: { p: XProvider }) => React.ReactNode; go: (v: View) => void }) {
  const port = portBySlug(slug);
  const [t, setT] = useState<'all' | 'agent' | 'chandler' | 'service'>('all');
  const list = useMemo(() => providers.filter((p) => p.p.includes(slug)).sort((a, b) => Number(b.cl) - Number(a.cl) || a.n.localeCompare(b.n)), [providers, slug]);
  if (!port) return <><Head title="Port" /><div className="x-empty"><h2>Port not found</h2></div></>;
  const shown = t === 'all' ? list : list.filter((p) => p.t === t);
  return (<>
    <Head title={port.name} sub={`${list.length} companies`} />
    <div className="x-phero">
      <div className="x-pbig">{port.flag ? <Flag e={port.flag} s={40} /> : '⚓'}</div>
      <h1>{port.name}</h1><div className="x-mu">{port.country} · Port</div>
      <div className="x-row"><button className="x-btn" onClick={() => go({ v: 'request', q: '|' + slug })}>Get quotes in {port.name}</button><a className="x-btn ol" href={`/ports/${slug}`}>Port guide</a></div>
    </div>
    <nav className="x-tabs">{([['all', 'All'], ['agent', 'Agents'], ['chandler', 'Chandlers'], ['service', 'Services']] as const).map(([k, l]) => <button key={k} className={t === k ? 'on' : ''} onClick={() => setT(k)}><span>{l}</span></button>)}</nav>
    {shown.length ? (t === 'all' ? ([['agent', 'Ship agents'], ['chandler', 'Ship chandlers'], ['service', 'Marine services']] as const).map(([k, l]) => { const g = list.filter((p) => p.t === k); return g.length ? <Fragment key={k}><h3 className="x-gh">{l} <span>{g.length}</span></h3>{g.map((p) => <Cell key={p.s} p={p} />)}</Fragment> : null; }) : shown.map((p) => <Cell key={p.s} p={p} />)) : <div className="x-empty"><h2>No companies listed yet</h2><p>Send a request and we will find one for you in {port.name}.</p></div>}
    <div className="x-endpad" />
  </>);
}

/* ---------- profile (company) ---------- */
function useScrolled(px: number) {
  const [s, setS] = useState(false);
  useEffect(() => { const f = () => setS(window.scrollY > px); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, [px]);
  return s;
}
function ProfileTop({ title, sub, onBack }: { title: string; sub: string; onBack: () => void }) {
  const solid = useScrolled(110);
  return (
    <div className={'x-phd' + (solid ? ' on' : '')}>
      <button className="x-circ" onClick={onBack} aria-label="Back"><Ico d="back" s={19} w={2.2} /></button>
      <div className="x-phd-t"><b>{title}</b><small>{sub}</small></div>
    </div>
  );
}
function Profile({ p, statics, toItem, Post, following, onFollow, go, mine }: { p: XProvider; statics: FeedItem[]; toItem: (d: DbPost) => FeedItem; Post: (x: { i: FeedItem }) => React.ReactNode; Head?: unknown; following: boolean; onFollow: () => void; go: (v: View) => void; mine?: boolean }) {
  const [t, setT] = useState<'posts' | 'about'>('posts');
  const [dbp, setDbp] = useState<DbPost[]>([]);
  const [followers, setFollowers] = useState<number | null>(null);
  const [contact, setContact] = useState(false);
  useEffect(() => {
    supabaseBrowser.from('x_posts').select('id,body,image_url,likes,replies,reposts,created_at,user_id,x_profiles!x_posts_user_id_fkey!inner(name,kind,provider_id,gold)').eq('x_profiles.provider_id', p.id).order('created_at', { ascending: false }).limit(50).then(({ data }) => setDbp((data as unknown as DbPost[]) || []));
    supabaseBrowser.from('x_follows').select('user_id', { count: 'exact', head: true }).eq('provider_id', p.id).then(({ count }) => setFollowers(count || 0));
  }, [p.id]);
  const posts = [...dbp.map(toItem), ...statics].sort((a, b) => b.at.localeCompare(a.at));
  const ports = p.p.map((s) => portBySlug(s)).filter(Boolean) as PortRef[];
  const wa = p.wa.replace(/[^0-9]/g, '');
  const web = p.w ? (p.w.startsWith('http') ? p.w : 'https://' + p.w) : '';
  const back = () => (XNAV.d > 0 ? history.back() : go({ v: 'home' }));
  const share = () => { const u = location.origin + '/providers/' + p.s; try { if (navigator.share) navigator.share({ url: u, title: p.n }); else navigator.clipboard.writeText(u); } catch {} };
  return (<>
    <ProfileTop title={p.n} sub={`${posts.length} posts`} onBack={back} />
    <div className="x-ban" style={banStyle(p.s, p.s)} />
    <div className="x-pf">
      <div className="x-pfr">
        <span className="x-pfav"><Av name={p.n} handle={p.s} size={80} /></span>
        <div className="x-row r">
          {mine ? (<>
            <button className="x-btn ol" onClick={share}>Share profile</button>
            <button className="x-btn ol" onClick={() => go({ v: 'edit' })}>Edit profile</button>
          </>) : (<>
            {(wa || p.em || p.ph) && <button className="x-btn ol" onClick={() => setContact(true)}>Message</button>}
            <button className={'x-btn' + (following ? ' ol' : '')} onClick={onFollow}>{following ? 'Following' : 'Follow'}</button>
          </>)}
        </div>
      </div>
      <h1 className="x-pfn">{p.n}</h1>
      <div className="x-mu">@{p.s}</div>
      {p.b && <p className="x-pfb">{p.b}</p>}
      <div className="x-pfm">
        <span><Ico d="biz" s={17} />{p.tl}</span>
        <span><Ico d="pin" s={17} />Based in {p.c} <Flag e={p.f} s={13} /></span>
        {web && <a href={web} target="_blank" rel="noopener nofollow"><Ico d="link" s={17} />{p.w.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '').slice(0, 28)}</a>}
        {p.cl && <span><Ico d="cal" s={17} />Joined {new Date(p.j).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>}
      </div>
      <div className="x-ff"><span><b>{ports.length}</b> Ports</span><span><b>{followers === null ? '–' : followers}</b> Followers</span></div>
      {!mine && <button className="x-btn ac full" onClick={() => go({ v: 'request', q: `${p.t === 'service' ? p.sv[0] || '' : p.t}|${p.p[0] || ''}` })}>Request a quote</button>}
      {!p.cl && <p className="x-claim">Listed from public information. <a href={`/claim/${p.s}`}>Is this your company? Claim it free</a></p>}
    </div>
    <nav className="x-tabs"><button className={t === 'posts' ? 'on' : ''} onClick={() => setT('posts')}><span>Posts</span></button><button className={t === 'about' ? 'on' : ''} onClick={() => setT('about')}><span>About</span></button></nav>
    {t === 'posts' ? (posts.length ? posts.map((i) => <Post key={i.id} i={i} />) : <div className="x-empty"><h2>No posts yet</h2><p>When they post, it will show up here.</p></div>) : (
      <div className="x-about">
        <h3>Ports</h3><div className="x-tags">{ports.map((x) => <button key={x.slug} onClick={() => go({ v: 'port', a: x.slug })}>📍 {x.name}</button>)}</div>
        {p.sv.length > 0 && (<><h3>Services</h3><div className="x-tags">{p.sv.map((k) => <span key={k}>{EMO[k] || '🔧'} {svcLabel(k)}</span>)}</div></>)}
        <h3>Based in</h3><p><Flag e={p.f} s={14} /> {p.c}</p>
        <a className="x-hint" href={`/providers/${p.s}`}>Full company page →</a>
      </div>
    )}
    {contact && (
      <div className="x-sheet" onClick={() => setContact(false)}>
        <div onClick={(e) => e.stopPropagation()}>
          <b>Contact {p.n}</b><small className="x-mu" style={{ marginTop: -6, marginBottom: 6 }}>Your message will say you found them on PortServiceFinder.</small>
          {wa && <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello, I found ${p.n} on PortServiceFinder and would like a quote.`)}`} target="_blank" rel="noopener"><Ico d="chat" s={22} />WhatsApp</a>}
          {p.em && <a href={`mailto:${p.em}?subject=${encodeURIComponent('Inquiry via PortServiceFinder')}&body=${encodeURIComponent(`Hello ${p.n},\n\nI found your company on PortServiceFinder and would like a quote for:\n\nVessel:\nPort and ETA:\nService needed:\n\nThank you.`)}`}><Ico d="mail" s={22} />Email</a>}
          {p.ph && <a href={`tel:${p.ph.replace(/\s/g, '')}`}><Ico d="phone" s={22} />Call</a>}
          <button className="x-btn ol full" onClick={() => setContact(false)}>Cancel</button>
        </div>
      </div>
    )}
    <div className="x-endpad" />
  </>);
}

/* ---------- user profile (any account, by @username) ---------- */
type PubProfile = { user_id: string; kind: string; name: string; provider_id: string | null; handle: string | null; bio: string | null; country: string | null; created_at: string };
type MyReply = { id: string; body: string; created_at: string; post_id: string };
function UserView({ handle, me, go, byId }: { handle: string; me: Me | null; Head?: unknown; go: (v: View) => void; byId: Map<string, XProvider> }) {
  const [u, setU] = useState<PubProfile | null | undefined>(undefined);
  const [replies, setReplies] = useState<MyReply[]>([]);
  const [following, setFollowing] = useState(0);
  useEffect(() => {
    if (!handle) { setU(null); return; }
    supabaseBrowser.from('x_profiles').select('user_id,kind,name,provider_id,handle,bio,country,created_at,avatar_url,banner_url').ilike('handle', handle).maybeSingle().then(({ data }) => {
      const pr = data as PubProfile | null; setU(pr);
      if (!pr) return;
      const comp = pr.provider_id ? byId.get(pr.provider_id) : undefined;
      if (comp) { go({ v: 'profile', a: comp.s }); return; }
      supabaseBrowser.from('x_comments').select('id,body,created_at,post_id').eq('user_id', pr.user_id).order('created_at', { ascending: false }).limit(50).then(({ data: d }) => setReplies((d as MyReply[]) || []));
      supabaseBrowser.from('x_follows').select('provider_id', { count: 'exact', head: true }).eq('user_id', pr.user_id).then(({ count }) => setFollowing(count || 0));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle]);
  const back = () => (XNAV.d > 0 ? history.back() : go({ v: 'home' }));
  if (u === undefined) return <><ProfileTop title="Profile" sub="" onBack={back} /><div style={{ height: 60 }} /><div className="x-load" /></>;
  if (!u) return <><ProfileTop title="Profile" sub="" onBack={back} /><div style={{ height: 60 }} /><div className="x-empty"><h2>This account doesn’t exist</h2><p>Try searching for another.</p></div></>;
  const mine = me?.user_id === u.user_id;
  const flag = u.country ? FLAG[u.country] || '' : '';
  return (<>
    <ProfileTop title={u.name} sub={`${replies.length} replies`} onBack={back} />
    <div className="x-ban" style={banStyle(u.handle || '', u.handle || u.name)} />
    <div className="x-pf">
      <div className="x-pfr">
        <span className="x-pfav"><Av name={u.name} handle={u.handle || u.name} size={80} /></span>
        {mine && <div className="x-row r"><button className="x-btn ol" onClick={() => go({ v: 'settings' })}>Settings</button><button className="x-btn ol" onClick={() => go({ v: 'edit' })}>Edit profile</button></div>}
      </div>
      <h1 className="x-pfn">{u.name}</h1>
      <div className="x-mu">@{u.handle}</div>
      {u.bio && <p className="x-pfb">{u.bio}</p>}
      <div className="x-pfm">
        <span><Ico d="user" s={17} />{u.kind === 'provider' ? 'Company' : 'Operator'}</span>
        {u.country && <span><Ico d="pin" s={17} />Based in {u.country} <Flag e={flag} s={13} /></span>}
        <span><Ico d="cal" s={17} />Joined {new Date(u.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
      </div>
      <div className="x-ff"><span><b>{following}</b> Following</span></div>
    </div>
    <nav className="x-tabs"><button className="on"><span>Replies</span></button></nav>
    {replies.length ? replies.map((r) => (
      <div key={r.id} className="x-post" onClick={() => go({ v: 'post', a: r.post_id })}>
        <div className="x-pl"><Av name={u.name} handle={u.handle || u.name} /></div>
        <div className="x-pr"><div className="x-hd"><b>{u.name}</b><span>@{u.handle}</span><span>·</span><span>{ago(r.created_at)}</span></div><div className="x-tx">{r.body}</div></div>
      </div>
    )) : <div className="x-empty"><h2>No replies yet</h2><p>{mine ? 'Reply to company posts and it will show up here.' : 'Replies will show up here.'}</p></div>}
    <div className="x-endpad" />
  </>);
}

/* ---------- edit profile ---------- */
function EditProfile({ me, onClose, onSaved }: { me: Me; onClose: () => void; onSaved: (p: Me) => void }) {
  const [name, setName] = useState(me.name);
  const [bio, setBio] = useState(me.bio || '');
  const [country, setCountry] = useState(me.country || '');
  const [handle, setHandle] = useState(me.handle || '');
  const [av, setAv] = useState<{ blob: Blob; url: string } | null>(null);
  const [ban, setBan] = useState<{ blob: Blob; url: string } | null>(null);
  const pickImg = async (f: File | undefined, k: 'a' | 'b') => { if (!f) return; try { const b = await shrink(f, k === 'a' ? 400 : 1500); const v = { blob: b, url: URL.createObjectURL(b) }; if (k === 'a') setAv(v); else setBan(v); } catch (e) { setErr(plain(e)); } };
  const upImg = async (v: { blob: Blob }, kind: string) => {
    const path = `${me.user_id}/${kind}-${Date.now()}.${v.blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
    const up = await supabaseBrowser.storage.from('x-media').upload(path, v.blob, { contentType: v.blob.type, upsert: false });
    if (up.error) throw up.error;
    return supabaseBrowser.storage.from('x-media').getPublicUrl(path).data.publicUrl;
  };
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const next = me.handle_changed_at ? new Date(Date.parse(me.handle_changed_at) + 30 * 864e5) : null;
  const locked = !!next && next.getTime() > Date.now();
  const save = async () => {
    setBusy(true); setErr('');
    try {
      const a = await supabaseBrowser.rpc('x_update_profile', { p_name: name, p_bio: bio, p_country: country });
      if (a.error) throw a.error;
      let p = a.data as Me;
      if (av || ban) {
        const aUrl = av ? await upImg(av, 'avatar') : null;
        const bUrl = ban ? await upImg(ban, 'banner') : null;
        const c = await supabaseBrowser.rpc('x_set_images', { p_avatar: aUrl, p_banner: bUrl });
        if (c.error) throw c.error;
        p = c.data as Me;
      }
      if (handle.trim().toLowerCase() !== (me.handle || '').toLowerCase()) {
        const b = await supabaseBrowser.rpc('x_set_handle', { p_handle: handle });
        if (b.error) throw b.error;
        p = b.data as Me;
      }
      onSaved(p);
    } catch (e) { setErr(plain(e)); }
    setBusy(false);
  };
  return (
    <div className="x-cmp">
      <div className="x-bar sp"><button className="x-tl" onClick={onClose}>Cancel</button><b style={{ fontSize: 17 }}>Edit profile</b><button className="x-tl b" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save'}</button></div>
      {err && <p className="x-err" style={{ padding: '8px 16px', margin: 0 }}>{err}</p>}
      <label className="x-ban sm x-pick-img" style={ban ? { backgroundImage: `url(${ban.url})`, backgroundSize: 'cover', backgroundPosition: 'center' } : me.banner_url ? { backgroundImage: `url(${me.banner_url})`, backgroundSize: 'cover', backgroundPosition: 'center' } : { background: `linear-gradient(135deg, ${hue(me.handle || me.name)}, #0d1b4a)` }}>
        <span className="x-cam"><Ico d="M4 8h3l2-2.5h6L17 8h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" s={22} /></span>
        <input type="file" accept="image/*" hidden onChange={(e) => pickImg(e.target.files?.[0], 'b')} />
      </label>
      <div className="x-pf"><label className="x-pfav x-pick-img" style={{ position: 'relative', cursor: 'pointer' }}>
        {av ? <img className="x-av" src={av.url} alt="" style={{ width: 72, height: 72, objectFit: 'cover' }} /> : me.avatar_url ? <img className="x-av" src={me.avatar_url} alt="" style={{ width: 72, height: 72, objectFit: 'cover' }} /> : <Av name={name || me.name} handle={me.handle || me.name} size={72} />}
        <span className="x-cam sm"><Ico d="M4 8h3l2-2.5h6L17 8h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" s={18} /></span>
        <input type="file" accept="image/*" hidden onChange={(e) => pickImg(e.target.files?.[0], 'a')} />
      </label><small className="x-mu" style={{ display: 'block', marginTop: 6 }}>Tap the cover or the photo to change them.</small></div>
      <div className="x-form">
        <label><span>Name</span><input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} /></label>
        <label><span>Username</span><div className="x-at"><em>@</em><input value={handle} maxLength={15} disabled={locked} onChange={(e) => setHandle(e.target.value.replace(/[^A-Za-z0-9_]/g, ''))} /></div>
          <small>{locked ? `You can change your username again on ${next!.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}.` : 'You can change your username once every 30 days. Your name can be changed any time.'}</small></label>
        <label><span>Bio</span><textarea value={bio} maxLength={160} rows={3} onChange={(e) => setBio(e.target.value)} /><small>{160 - bio.length} characters left</small></label>
        {me.kind === 'operator' ? (
          <label><span>Location</span><select value={country} onChange={(e) => setCountry(e.target.value)}><option value="">Add your country</option>{COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
        ) : (
          <a className="x-frow" href="/for-providers/dashboard"><span><b>Company details</b><small>Ports, services, phone, WhatsApp, website</small></span><Ico d="chev" s={18} /></a>
        )}
      </div>
    </div>
  );
}

/* ---------- settings ---------- */
function Settings({ me, theme, toggleTheme, Head, go, signOut }: { me: Me; theme: string; toggleTheme: () => void; Head: (x: { title?: string; sub?: string; tabs?: React.ReactNode }) => React.ReactNode; go: (v: View) => void; signOut: () => void }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState(''); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { supabaseBrowser.auth.getUser().then(({ data }) => setEmail(data.user?.email || '')); }, []);
  const changePw = async () => {
    if (pw.length < 8) return setMsg('Password must be at least 8 characters.');
    setBusy(true); const { error } = await supabaseBrowser.auth.updateUser({ password: pw }); setBusy(false);
    setMsg(error ? plain(error) : 'Password updated.'); if (!error) setPw('');
  };
  const classic = () => { try { localStorage.setItem('psfx_on', '0'); } catch {} location.href = '/'; };
  return (<>
    <Head title="Settings and privacy" sub={'@' + (me.handle || '')} />
    <h2 className="x-h2">Your account</h2>
    <div className="x-set"><span><b>Email</b><small>{email || '…'} · never shown publicly</small></span></div>
    <button className="x-set" onClick={() => go({ v: 'edit' })}><span><b>Username</b><small>@{me.handle} · change once every 30 days</small></span><Ico d="chev" s={18} /></button>
    <button className="x-set" onClick={() => go({ v: 'edit' })}><span><b>Name and bio</b><small>{me.name}</small></span><Ico d="chev" s={18} /></button>
    {me.kind === 'provider' && <a className="x-set" href="/for-providers/dashboard"><span><b>Company details</b><small>Ports, services and contacts on your listing</small></span><Ico d="chev" s={18} /></a>}
    <div className="x-set col">
      <b>Change password</b>
      <div className="x-row" style={{ justifyContent: 'flex-start', width: '100%' }}><input className="x-in" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="New password (8+ characters)" style={{ flex: 1, minWidth: 0 }} /><button className="x-btn" disabled={busy} onClick={changePw}>Save</button></div>
      {msg && <small>{msg}</small>}
    </div>
    <div className="x-set"><span><b>Stay logged in</b><small>You stay logged in on this device until you log out. Your browser can also save your email and password.</small></span></div>
    <h2 className="x-h2">Language</h2>
    <label className="x-set"><span><b>App language</b><small>PortServiceFinder opens in English. Pick your language to translate the whole app.</small></span>
      <select className="x-in sel" value={getLang()} onChange={(e) => setLang(e.target.value)}>{LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select></label>
    <h2 className="x-h2">App</h2>
    <a className="x-set" href="/x?v=home" onClick={(e) => { e.preventDefault(); document.querySelector<HTMLButtonElement>('.x-me')?.click(); }}><span><b>Install the app and turn on notifications</b><small>Open the menu and tap “Install the app” or “Turn on notifications”.</small></span><Ico d="chev" s={18} /></a>
    <h2 className="x-h2">Display</h2>
    <button className="x-set" onClick={toggleTheme}><span><b>Dark mode</b><small>{theme === 'dark' ? 'On' : 'Off'}</small></span><span className={'x-sw' + (theme === 'dark' ? ' on' : '')}><i /></span></button>
    <h2 className="x-h2">More</h2>
    <a className="x-set" href="/contact"><span><b>Help Center</b><small>Contact the PortServiceFinder team</small></span><Ico d="chev" s={18} /></a>
    <a className="x-set" href="/privacy"><span><b>Privacy policy</b></span><Ico d="chev" s={18} /></a>
    <button className="x-set" onClick={classic}><span><b>Use the classic website</b><small>Switch back to the old design on this device</small></span><Ico d="chev" s={18} /></button>
    <button className="x-set red" onClick={signOut}><span><b>Log out</b></span></button>
    <div className="x-endpad" />
  </>);
}

/* ---------- request (compose) ---------- */
function RequestView({ initial, onClose, onPublished }: { initial: string; onClose: () => void; onPublished?: () => void }) {
  const [svc0, port0, country0, portName0] = initial.split('|');
  const [pub, setPub] = useState(true);
  const initCat = svc0 === 'agent' || svc0 === 'chandler' ? svc0 : svc0 === 'other' ? 'other' : svc0 ? 'marine' : '';
  const [cat, setCat] = useState(initCat);
  const [svc, setSvc] = useState(initCat === 'marine' ? svc0 : '');
  const [other, setOther] = useState('');
  const [port, setPort] = useState<PortRef | null>(port0 ? portBySlug(port0) : portName0 ? ALL_PORTS.find((p) => p.name.toLowerCase() === portName0.toLowerCase() && (!country0 || p.country === country0)) || null : null);
  const [pq, setPq] = useState('');
  const [text, setText] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [phone, setPhone] = useState(''); const [vessel, setVessel] = useState('');
  const [busy, setBusy] = useState(false); const [done, setDone] = useState<number | null>(null); const [err, setErr] = useState('');
  const inCountry = useMemo(() => (country0 ? ALL_PORTS.filter((p) => p.country === country0) : []), [country0]);
  const hits = useMemo(() => { const n = norm(pq); if (inCountry.length && n.length < 2) return inCountry.slice(0, 40); return n.length < 2 ? [] : (inCountry.length ? inCountry : ALL_PORTS).filter((p) => norm(p.name).includes(n)).slice(0, 12); }, [pq, inCountry]);
  const serviceType = cat === 'marine' ? svc : cat;
  const ok = !!(cat && (cat !== 'marine' || svc) && (cat !== 'other' || other.trim().length >= 3) && port && text.trim().length >= 5 && name.trim() && /\S+@\S+\.\S+/.test(email));
  const send = async () => {
    if (!ok || !port || busy) return;
    setBusy(true); setErr('');
    try {
      const r = await submitRfq({ country: port.country, port: port.name, serviceType, vesselType: vessel, eta: '', requirementDetails: cat === 'other' ? `Service needed: ${other.trim()}\n\n${text.trim()}` : text.trim(), urgency: urgent ? 'urgent' : 'standard', operatorName: name.trim(), operatorEmail: email.trim(), operatorPhone: phone.trim() });
      if (r.ok) {
        if (pub && r.rfqId) { const p = await supabaseBrowser.rpc('x_publish_request', { p_rfq: r.rfqId }); if (!p.error) onPublished?.(); }
        setDone(r.distributedCount);
      } else setErr('Could not send. Please try again.');
    } catch { setErr('Could not send. Please try again.'); }
    setBusy(false);
  };
  if (done !== null) return (
    <div className="x-cmp">
      <div className="x-bar"><button className="x-ib" onClick={onClose} aria-label="Close"><Ico d="close" s={20} w={2} /></button></div>
      <div className="x-empty"><h2>Request sent ✅</h2><p>{done > 0 ? `${done} ${done === 1 ? 'company' : 'companies'} in ${port?.name} got your request. Quotes come to ${email}.` : `We received it and will pass it to companies in ${port?.name}. Quotes come to ${email}.`}{pub ? ' It is also on the feed, so more companies can see it and reply.' : ''}</p><button className="x-btn" onClick={onClose}>Done</button></div>
    </div>
  );
  return (
    <div className="x-cmp">
      <div className="x-bar sp"><button className="x-tl" onClick={onClose}>Cancel</button><button className="x-btn ac sm" disabled={!ok || busy} onClick={send}>{busy ? 'Sending…' : 'Send'}</button></div>
      <div className="x-cbody">
        <span className="x-av off" style={{ width: 40, height: 40 }}><Ico d="anchor" s={20} /></span>
        <div className="x-cf">
          <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="What do you need? e.g. Fresh provisions for 22 crew, ETA Friday 🥩🥖" rows={4} maxLength={2000} />
          <div className="x-lbl">📍 Port</div>
          {port ? <button className="x-pill on" onClick={() => setPort(null)}><Flag e={port.flag} s={13} /> {port.name}, {port.country} ✕</button> : (
            <div><input className="x-in" value={pq} onChange={(e) => setPq(e.target.value)} placeholder={country0 ? `Type a port in ${country0}` : 'Type a port name'} />{hits.map((p) => <button key={p.slug} className="x-opt" onClick={() => { setPort(p); setPq(''); }}>{p.flag} {p.name} <small>{p.country}</small></button>)}</div>
          )}
          <div className="x-lbl">🧰 Service</div>
          <div className="x-cats rq">{([['agent', '🧭', 'Ship agent'], ['chandler', '📦', 'Ship chandler'], ['marine', '🔧', 'Marine services'], ['other', '✏️', 'Others']] as const).map(([k, e, l]) => (
            <button key={k} className={cat === k ? 'on' : ''} onClick={() => setCat(k)}><span>{e}</span><b>{l}</b></button>
          ))}</div>
          {cat === 'marine' && (
            <div className="x-list box">{MARINE_SERVICES.map((m) => <button key={m.key} className={svc === m.key ? 'on' : ''} onClick={() => setSvc(m.key)}><span>{EMO[m.key] || '🔧'} {m.label}</span>{svc === m.key && <small>✓</small>}</button>)}
              <button onClick={() => { setCat('other'); setSvc(''); }}><span>✏️ Not in the list? Choose Others</span></button></div>
          )}
          {cat === 'other' && (
            <label className="x-fld"><span>What service do you need?</span><textarea value={other} maxLength={250} rows={3} onChange={(e) => setOther(e.target.value)} placeholder="e.g. Hull inspection with ROV, radar spare part delivery" /><small>{250 - other.length} characters left</small></label>
          )}
          <label className="x-urg"><input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} /> ⚡ Urgent (within 24 hours)</label>
          <div className="x-lbl">Your details</div>
          <label className="x-fld"><span>Name or company</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Blue Sea Shipping" autoComplete="name" /></label>
          <label className="x-fld"><span>Email (quotes come here)</span><input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" type="email" autoComplete="email" /></label>
          <label className="x-fld"><span>Phone / WhatsApp (optional)</span><input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+44 20 0000 0000" type="tel" autoComplete="tel" /></label>
          <label className="x-fld"><span>Vessel type (optional)</span><input value={vessel} onChange={(e) => setVessel(e.target.value)} placeholder="e.g. Bulk carrier, 58,000 DWT" /></label>
          {err && <p className="x-err">{err}</p>}
          <label className="x-urg"><input type="checkbox" checked={pub} onChange={(e) => setPub(e.target.checked)} /> 📣 Also post it on the feed so more companies can reply</label>
          <p className="x-mu sm">Your request goes to matching companies in that port and they reply to your email. On the feed we show only the port, service, vessel type and your text: your name, email and phone stay private.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- styles ---------- */
const CSS = `
html:has(.xapp){background:var(--xbg,#000)}
html[data-psfx=light]:has(.xapp){--xbg:#fff}
html[data-psfx=dark]:has(.xapp){--xbg:#000}
body:has(.xapp){margin:0;background:var(--xbg);overflow-x:clip;overflow-y:visible}
body:has(.xapp) .bn,body:has(.xapp) .bn-space,body:has(.xapp) .mf-bar,body:has(.xapp) .mf-wrap{display:none!important}
.xapp{--bx:rgba(176,132,30,.38);--hb:rgba(214,168,56,.10);--bg:#fff;--fg:#0f1419;--mu:#536471;--ln:#eff3f4;--hv:rgba(15,20,25,.03);--sf:#f7f9f9;--ch:#eff3f4;--ac:#946800;--acb:#d6a838;--hd:rgba(255,255,255,.85);--ov:rgba(0,0,0,.4);--sh:0 0 15px rgba(101,119,134,.2),0 0 3px rgba(101,119,134,.15)}
html[data-psfx=dark] .xapp{--bx:rgba(226,181,77,.38);--hb:rgba(226,181,77,.10);--bg:#000;--fg:#e7e9ea;--mu:#71767b;--ln:#2f3336;--hv:rgba(231,233,234,.03);--sf:#16181c;--ch:#202327;--ac:#e2b54d;--acb:#d6a838;--hd:rgba(0,0,0,.65);--ov:rgba(91,112,131,.4);--sh:0 0 15px rgba(255,255,255,.2),0 0 3px rgba(255,255,255,.15)}
.xapp{display:flex;justify-content:center;min-height:100vh;background:var(--bg);color:var(--fg);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;font-size:15px;line-height:20px;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;overflow-x:clip}
.xapp *{box-sizing:border-box}
.xapp a{color:inherit;text-decoration:none}
.xapp button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-align:left}
.xapp h1,.xapp h2,.xapp h3,.xapp p{margin:0}
.x-mu{color:var(--mu)}.x-mu.sm{font-size:13px;margin-top:6px}
.x-left{position:sticky;top:0;height:100vh;width:275px;padding:2px 8px;display:flex;flex-direction:column;align-items:flex-start}
.x-logo{width:52px;height:52px;display:grid!important;place-items:center;border-radius:99px;margin:2px 0}
.x-logo:hover,.x-nav:hover{background:var(--ch)}
.x-nav{display:flex!important;align-items:center;gap:20px;padding:12px!important;border-radius:99px;font-size:20px;line-height:24px}
.x-nav.on{font-weight:700}
.x-big{display:flex!important;align-items:center;justify-content:center;width:234px;height:52px;margin-top:16px;border-radius:99px;background:var(--fg)!important;color:var(--bg)!important;font-weight:700!important;font-size:17px}
.x-big svg{display:none}
.x-acct{display:flex;align-items:center;gap:12px;margin-top:auto;margin-bottom:12px;padding:12px;border-radius:99px;width:100%}.x-acct:hover{background:var(--ch)}
.x-acct b,.x-acct small{display:block}.x-acct small{color:var(--mu);font-size:15px}
.x-main{width:600px;max-width:100%;min-height:100vh;border-left:1px solid var(--ln);border-right:1px solid var(--ln)}
.x-top{position:sticky;top:0;z-index:30;background:var(--hd);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--ln);transition:transform .2s}
.x-bar{display:flex;align-items:center;gap:20px;min-height:53px;padding:0 16px}
.x-bar.m{display:none;justify-content:space-between}
.x-bar.sp{justify-content:space-between}
.x-mid{position:absolute;left:50%;transform:translateX(-50%);display:flex}
.x-ib{width:36px;height:36px;display:grid!important;place-items:center;border-radius:99px;margin-left:-8px}.x-ib:hover{background:var(--ch)}
.x-tt b{display:block;font-size:20px;line-height:24px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:70vw}.x-tt small{color:var(--mu);font-size:13px}
.x-me{width:38px;height:38px;border-radius:50%;display:grid!important;place-items:center;background:var(--ch);color:var(--mu)!important;flex:none}
.sm-only{display:none!important}
.x-tabs{display:flex}
.x-tabs button{flex:1;display:flex!important;justify-content:center;color:var(--mu)!important;font-weight:500;height:53px;align-items:center}
.x-tabs button:hover{background:var(--hv)}
.x-tabs button span{position:relative;display:flex;align-items:center;height:100%}
.x-tabs button.on{color:var(--fg)!important;font-weight:700}
.x-tabs button.on span::after{content:'';position:absolute;left:0;right:0;bottom:0;height:4px;border-radius:99px;background:var(--acb)}
.x-ask{display:flex;gap:14px;align-items:center;margin:12px 16px;padding:16px;border:2px solid var(--acb);border-radius:18px;background:var(--hb);cursor:pointer;transition:transform .15s,box-shadow .15s}
.x-ask:hover{box-shadow:0 4px 18px rgba(214,168,56,.28);transform:translateY(-1px)}
.x-ask>div{flex:1;min-width:0}
.x-ask b{display:block;font-size:19px;line-height:24px;font-weight:800}.x-ask small{display:block;color:var(--mu);font-size:14px;margin-top:2px}
.x-askic{width:50px;height:50px;flex:none;border-radius:50%;background:#0d1b4a;color:#e2b54d;display:grid;place-items:center}
.x-ask2{border-style:dashed!important;margin-top:0!important}
.x-ask2 .x-askic{background:transparent;border:2px solid #c9a227}
.x-askb{flex:none;background:var(--fg);color:var(--bg);font-weight:700;font-size:15px;border-radius:99px;padding:9px 18px}
@media (max-width:600px){.x-ask{margin:8px 12px;padding:9px 10px;gap:10px;border-width:1.5px;border-radius:14px}.x-ask b{font-size:15px;line-height:19px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.x-ask small{font-size:13px;line-height:17px;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.x-askic{width:36px;height:36px}.x-askic svg{width:18px;height:18px}.x-askb{padding:6px 12px;font-size:13px}}
.x-chips{display:flex;gap:8px;padding:12px 16px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--ln)}.x-chips::-webkit-scrollbar{display:none}
.x-chips button{flex:none;border:1px solid var(--ln)!important;border-radius:99px;padding:6px 14px!important;font-weight:600;font-size:14px;white-space:nowrap}.x-chips button:hover{background:var(--hv)}
.x-av{display:grid;place-items:center;border-radius:50%;object-fit:cover;color:#fff;font-weight:700;flex:none;overflow:hidden}
.x-av.off{background:#0d1b4a;color:#d6a838}
.x-post{display:flex;gap:8px;padding:12px 16px 4px;border-bottom:1px solid var(--ln);cursor:pointer}.x-post:hover{background:var(--hv)}
.x-pl{flex:none;padding-right:4px}.x-pr{min-width:0;flex:1}
.x-hd{display:flex;align-items:center;gap:4px;min-width:0;white-space:nowrap}
.x-hd b{font-weight:700;overflow:hidden;text-overflow:ellipsis}.x-hd span{color:var(--mu)}.x-hd span:nth-of-type(1){overflow:hidden;text-overflow:ellipsis;min-width:0}
.x-badge{flex:none}
.x-tx{white-space:pre-wrap;overflow-wrap:anywhere;margin-top:2px}
.x-ht{color:var(--ac)!important}.x-ht:hover{text-decoration:underline}
.x-cd{margin-top:12px;border:1px solid var(--ln);border-radius:16px;padding:12px;color:var(--mu);font-size:15px;line-height:20px;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.x-cd.g{color:var(--fg)}.x-cd small{display:block;color:var(--mu);font-size:13px;margin-bottom:2px}
.x-ac{display:flex;justify-content:space-between;align-items:center;margin:4px 0 0 -8px;max-width:440px;color:var(--mu)}
.x-ac button{display:flex!important;align-items:center;gap:2px;height:34px;padding:0 8px!important;border-radius:99px;transition:color .15s}
.x-ac em{font-style:normal;font-size:13px;min-width:8px}
.x-ac button[aria-label=Reply]:hover,.x-ac button[aria-label=Share]:hover{color:#1d9bf0}
.x-ac button[aria-label=Repost]:hover,.x-ac .rp{color:#00ba7c!important}
.x-ac button[aria-label=Like]:hover,.x-ac .lk{color:#f91880!important}
.x-ac button[aria-label=Bookmark]:hover,.x-ac .bm{color:var(--ac)!important}
.x-ac2{display:flex}
.x-btn{display:inline-flex!important;align-items:center;justify-content:center;height:36px;padding:0 16px!important;border-radius:99px;background:var(--fg)!important;color:var(--bg)!important;font-weight:700;font-size:15px;white-space:nowrap}
.x-btn:disabled{opacity:.5;cursor:default}
.x-btn.sm{height:32px;font-size:14px}
.x-btn.ol{background:transparent!important;color:var(--fg)!important;border:1px solid var(--ln)!important}
.x-btn.ac{background:var(--acb)!important;color:#0d1b4a!important}
.x-btn.full{width:100%;height:44px;margin-top:14px;font-size:16px}
.x-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.x-row.r{justify-content:flex-end;align-items:center}
.x-cell{display:flex;gap:12px;padding:12px 16px;cursor:pointer;align-items:flex-start}.x-cell:hover{background:var(--hv)}
.x-cm{min-width:0;flex:1}.x-cm .x-mu{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.x-cb{margin-top:4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.x-empty{padding:40px 32px;max-width:400px;margin:0 auto;display:flex;flex-direction:column;gap:10px;align-items:flex-start}
.x-empty h2{font-size:31px;line-height:36px;font-weight:800}.x-empty p{color:var(--mu)}.x-empty .x-btn{height:52px;padding:0 32px!important;font-size:17px;margin-top:16px}
.x-endpad{height:120px}
.x-go{margin-left:auto;color:var(--mu)}
.x-tabs.home{justify-content:space-evenly}.x-tabs.home button{flex:0 0 auto;font-size:17px;padding:0 6px!important}
.x-ib.big{width:42px;height:42px}
.x-sugg{border-bottom:1px solid var(--ln);padding:12px 0 4px}.x-sugg h3{font-size:20px;font-weight:800;padding:0 16px}.x-sugg>p{padding:2px 16px 4px}
.x-stats{display:flex;justify-content:space-evenly;text-align:center;gap:4px;padding:10px 8px;font-size:15.5px!important;border-bottom:1px solid var(--ln);color:var(--mu);font-size:14px}.x-stats b{color:var(--fg)}.x-stats b.g{color:#00ba7c}
.x-find{padding-bottom:8px}
.x-fhd{padding:16px 16px 8px}.x-fhd h2{font-size:23px;line-height:28px;font-weight:800}.x-fhd p{color:var(--mu);margin-top:4px}
.x-step{display:flex!important;align-items:center;gap:12px;width:calc(100% - 32px);margin:8px 16px 0;padding:12px 14px!important;border:1px solid var(--ln)!important;border-radius:16px;color:var(--fg)}
.x-step:disabled{opacity:.45;cursor:default}.x-step.on{border-color:var(--acb)!important;box-shadow:0 0 0 1px var(--acb)}
.x-step svg{color:var(--mu);transition:transform .2s}.x-step.on svg{transform:rotate(90deg)}
.x-sn{width:24px;height:24px;border-radius:50%;background:var(--ch);display:grid;place-items:center;font-size:13px;font-weight:700;flex:none}.x-step.set .x-sn{background:#00ba7c;color:#fff}
.x-se{font-size:22px}.x-sl{flex:1;min-width:0}.x-sl small{display:block;color:var(--mu);font-size:13px;line-height:16px}.x-sl b{display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.x-pick{margin:0 16px;border:1px solid var(--ln);border-top:0;border-radius:0 0 16px 16px;padding:12px 0 4px}
.x-pick>.x-sin{margin:0 12px 8px}
.x-pick .x-grid{padding:0 12px 8px}
.x-grid button.on{background:var(--fg)!important;color:var(--bg)!important}
.x-tags.pad{padding:0 12px 8px}
.x-list{}
.x-list button.on{font-weight:700}
.x-cats{display:flex;flex-direction:column;gap:8px;padding:0 12px 8px}
.x-cats button{display:grid!important;grid-template-columns:36px 1fr;column-gap:10px;align-items:center;border:1px solid var(--ln)!important;border-radius:14px;padding:12px!important}
.x-cats button span{grid-row:span 2;font-size:26px}.x-cats button small{color:var(--mu);font-size:13px}.x-cats button.on{border-color:var(--acb)!important;box-shadow:0 0 0 1px var(--acb)}
.x-rq{margin-top:10px;border:1px solid var(--ln);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px;align-items:flex-start}
.x-rqm{display:flex;flex-wrap:wrap;gap:6px 12px;color:var(--mu);font-size:14px}
.x-list button{display:flex!important;justify-content:space-between;width:100%;padding:12px 16px!important;font-size:16px}.x-list button:hover{background:var(--hv)}.x-list small{color:var(--mu)}

.x-h2{font-size:20px;line-height:24px;font-weight:800;padding:12px 16px}
.x-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 16px 8px}
.x-grid button{display:flex!important;align-items:center;gap:10px;border:1px solid var(--ln)!important;border-radius:14px;padding:12px!important;font-weight:600;font-size:14px;line-height:18px}.x-grid button:hover{background:var(--hv)}.x-grid span{font-size:20px}
.x-showall{width:fit-content;margin:8px auto 6px!important;padding:8px 18px!important;color:var(--ac)!important;font-weight:700;border:1px solid var(--ln,#e5e7eb);border-radius:999px;text-align:center}.x-hint{display:block;color:var(--mu);font-size:14px;padding:8px 16px 4px}.x-hint button{color:var(--ac)!important}
.x-trd{display:flex!important;flex-direction:column;width:100%;padding:12px 16px!important}.x-trd:hover{background:var(--hv)}.x-trd small{color:var(--mu);font-size:13px;line-height:16px}.x-trd b{font-weight:700;margin:2px 0}
.x-sin{flex:1;display:flex;align-items:center;gap:10px;height:42px;border-radius:99px;background:var(--ch);padding:0 14px;color:var(--mu);border:1px solid transparent}
.x-sin:focus-within{border-color:var(--acb);background:var(--bg);color:var(--acb)}
.x-sin input{flex:1;min-width:0;background:none;border:0;outline:0;color:var(--fg);font-size:16px}
.x-sin button{width:22px;height:22px;border-radius:50%;background:var(--acb)!important;color:#0d1b4a!important;display:grid!important;place-items:center}
.x-intent{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 16px 4px}.x-intent span{background:var(--ch);border-radius:99px;padding:4px 12px;font-weight:600;font-size:14px}.x-intent b{margin-left:auto;color:var(--mu);font-weight:500;font-size:14px}
.x-reqbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:8px 16px;padding:12px;border-radius:16px;background:var(--sf);font-weight:600;font-size:14px}
.x-tside{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:16px}.x-tside button{display:flex!important;flex-direction:column;gap:6px;border:1px solid var(--ln)!important;border-radius:16px;padding:18px 16px!important;text-align:left}.x-tside button:hover{background:var(--hv)!important}.x-tse{font-size:28px;line-height:32px}.x-tside b{font-size:19px;line-height:24px;font-weight:800}.x-tside small{color:var(--mu);font-size:14px;line-height:19px}.x-tside em{font-style:normal;color:var(--ac);font-weight:700;font-size:14px;margin-top:auto;padding-top:6px}@media (max-width:420px){.x-tside{grid-template-columns:1fr}}
.x-role em{display:block;font-style:normal;color:var(--ac);font-weight:700;font-size:14px;margin-top:6px}.x-lnk{color:var(--ac)!important;font-weight:600}.x-lnk:hover{text-decoration:underline}
.x-prow{display:flex!important;gap:12px;align-items:center;width:100%;padding:10px 16px!important}.x-prow:hover{background:var(--hv)}.x-prow b,.x-prow small{display:block}.x-prow small{color:var(--mu)}
.x-pin{width:40px;height:40px;border-radius:50%;background:var(--ch);display:grid;place-items:center;flex:none}
.x-phero{padding:24px 16px;text-align:center;border-bottom:1px solid var(--ln);display:flex;flex-direction:column;align-items:center;gap:6px}
.x-pbig{font-size:52px;line-height:60px}.x-phero h1{font-size:24px;line-height:28px;font-weight:800}.x-phero .x-row{margin-top:12px}
.x-ban{height:150px}
.x-pf{padding:12px 16px 16px}
.x-pfr{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.x-pfav{margin-top:-52px;border:4px solid var(--bg);border-radius:50%;display:inline-flex}
.x-cir{width:36px;height:36px;border-radius:50%;border:1px solid var(--ln);display:grid;place-items:center}.x-cir:hover{background:var(--hv)}
.x-pfn{display:flex;align-items:center;gap:4px;font-size:20px;line-height:24px;font-weight:800;margin-top:8px}
.x-pfb{margin-top:12px;white-space:pre-wrap}
.x-pfm{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:12px;color:var(--mu)}.x-pfm>*{display:inline-flex;align-items:center;gap:4px}.x-pfm a{color:var(--ac)}
.x-claim{margin-top:12px;color:var(--mu);font-size:14px}.x-claim a{color:var(--ac)}
.x-about{padding:8px 16px}.x-about h3{font-size:17px;font-weight:800;margin:16px 0 8px}
.x-tags{display:flex;flex-wrap:wrap;gap:8px}
.x-tags>*{border:1px solid var(--ln)!important;border-radius:99px;padding:6px 12px!important;font-size:14px;font-weight:600}
.x-tags button.on{background:var(--fg)!important;color:var(--bg)!important;border-color:var(--fg)!important}
.x-sbox{display:flex;align-items:center;gap:12px;height:44px;border-radius:99px;background:var(--ch);padding:0 16px;color:var(--mu);cursor:text;margin:4px 0 4px}
.x-right{position:sticky;top:var(--rt,0px);align-self:flex-start;width:350px;padding:4px 0 0 30px;display:flex;flex-direction:column;gap:16px}.x-right>*{flex:none}.x-right>.x-sbox{margin:0}
.x-panel{border:1px solid var(--ln);border-radius:16px;padding:12px 0;overflow:hidden}.x-panel h3{font-size:20px;line-height:24px;font-weight:800;padding:0 16px 12px}
.x-foot{display:flex;flex-wrap:wrap;gap:4px 12px;color:var(--mu);font-size:13px;padding:0 16px 20px}.x-foot a:hover{text-decoration:underline}
.x-fab,.x-bot{display:none!important}
.x-dw{position:fixed;inset:0;background:var(--ov);z-index:80;animation:xf .2s}
.x-dwp{position:absolute;left:0;top:0;bottom:0;width:min(280px,80vw);background:var(--bg);padding:16px 16px 70px;overflow-y:auto;display:flex;flex-direction:column;align-items:flex-start;animation:xs .22s ease-out}
.x-dwn{margin-top:8px;font-size:17px;font-weight:700}
.x-dwc{color:var(--mu);font-size:14px;margin:12px 0 8px}.x-dwc b{color:var(--fg)}
.x-dwi{display:flex!important;align-items:center;gap:22px;width:100%;font-size:20px;font-weight:700;padding:14px 0!important}
.x-dwi.sm{font-size:16px;font-weight:600;gap:14px;padding:12px 0!important}
.x-dwp hr{border:0;border-top:1px solid var(--ln);width:100%;margin:6px 0}
.x-bulb{position:absolute;left:16px;bottom:16px;width:40px;height:40px;display:grid!important;place-items:center;border-radius:50%}
@keyframes xs{from{transform:translateX(-100%)}}@keyframes xf{from{opacity:0}}
.x-toast{position:fixed;left:50%;bottom:80px;transform:translateX(-50%);background:#1d9bf0;color:#fff;font-weight:500;padding:12px 18px;border-radius:6px;z-index:90;white-space:nowrap}
.x-cmp{min-height:100vh}
.x-tl{font-size:16px}
.x-cbody{display:flex;gap:12px;padding:8px 16px}.x-cf{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
.x-cf textarea{width:100%;background:none;border:0;outline:0;resize:none;color:var(--fg);font:inherit;font-size:20px;line-height:26px;padding:8px 0;border-bottom:1px solid var(--ln)}
.x-lbl{font-weight:700;margin-top:8px}
.x-in{width:100%;height:44px;border-radius:8px;border:1px solid var(--ln);background:var(--bg);color:var(--fg);padding:0 12px;font:inherit;font-size:16px;outline:0}.x-in:focus{border-color:var(--acb)}
.x-in.sel{width:auto;height:32px;border-radius:99px;font-size:14px;padding:0 10px}
.x-opt{display:block!important;width:100%;padding:10px 4px!important;border-bottom:1px solid var(--ln)!important}.x-opt small{color:var(--mu)}
.x-pill{align-self:flex-start;border:1px solid var(--ln)!important;border-radius:99px;padding:6px 12px!important;font-weight:600}.x-pill.on{background:var(--ch)}
.x-urg{display:flex;gap:8px;align-items:center;margin-top:6px;font-weight:600}
.x-err{color:#f4212e;font-size:14px}
.x-pick-img{position:relative;display:block;cursor:pointer}
.x-cam{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:42px;height:42px;border-radius:50%;background:rgba(15,20,25,.6);color:#fff;display:grid;place-items:center}
.x-cam.sm{width:34px;height:34px}
.x-bdot{position:absolute;top:-2px;right:-4px;width:10px;height:10px;border-radius:50%;background:#1d9bf0;border:2px solid var(--bg)}
.x-me{position:relative;overflow:visible!important}.x-bdot.av{top:-1px;right:-1px;z-index:2}
.x-trl{display:inline-block;color:#1d9bf0!important;font-size:14px;margin-top:4px}
.x-step2{display:flex;align-items:flex-start;gap:12px;padding:9px 0;font-size:16px;line-height:22px}.x-step2 p{margin:0;flex:1;min-width:0}.x-step2 p b{font-weight:800}.x-step2>span{width:26px;height:26px;border-radius:50%;background:var(--acb);color:#0d1b4a;display:grid;place-items:center;font-weight:800;flex:none}
.x-fld{display:flex;flex-direction:column;gap:2px;border:1px solid var(--ln);border-radius:8px;padding:8px 12px}
.x-fld:focus-within{border-color:var(--acb);box-shadow:0 0 0 1px var(--acb)}
.x-fld>span{font-size:13px;color:var(--mu)}.x-fld:focus-within>span{color:var(--acb)}
.x-fld input,.x-fld textarea{background:none;border:0;outline:0;color:var(--fg);font:inherit;font-size:17px;padding:2px 0;resize:none;width:100%}
.x-fld small{color:var(--mu);font-size:12px;text-align:right}
.x-cats.rq{padding:0;display:grid;grid-template-columns:1fr 1fr}.x-cats.rq button{grid-template-columns:28px 1fr}.x-cats.rq button span{grid-row:auto;font-size:20px}
.x-list.box{border:1px solid var(--ln);border-radius:12px;max-height:320px;overflow-y:auto}
.x-ptr{display:flex;justify-content:center;align-items:flex-end;overflow:hidden;color:var(--mu);font-size:13px;transition:height .15s}
.x-ptr i{width:22px;height:22px;border-radius:50%;border:2.5px solid var(--ln);border-top-color:var(--acb);margin-bottom:8px}
.x-ptr.go i{animation:xr .7s linear infinite}@keyframes xr{to{transform:rotate(360deg)}}
body:has(.xapp){overscroll-behavior-y:contain}
.x-phd{position:sticky;top:0;z-index:30;height:53px;margin-bottom:-53px;display:flex;align-items:center;gap:20px;padding:0 12px;transition:background .2s}
.x-phd.on{background:var(--hd);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--ln)}
.x-phd-t{min-width:0;opacity:0;transition:opacity .2s}.x-phd.on .x-phd-t{opacity:1}.x-phd-t b{display:block;font-size:17px;line-height:20px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.x-phd-t small{color:var(--mu);font-size:13px}
.x-circ{width:34px;height:34px;flex:none;border-radius:50%;background:rgba(15,20,25,.6)!important;color:#fff!important;display:grid!important;place-items:center}
.x-phd.on .x-circ{background:transparent!important;color:var(--fg)!important}
.x-ban.sm{height:110px}
.x-ff{display:flex;gap:18px}
.x-more{margin-left:auto;background:none;border:0;color:var(--mu);font-size:20px;line-height:1;padding:0 4px;cursor:pointer;border-radius:99px}.x-more:hover{background:var(--hv)}
.x-ed{color:var(--mu)}
.x-pmi{display:flex;align-items:center;width:100%;background:none;border:0;padding:14px 4px;font-size:17px;font-weight:600;color:var(--fg);text-align:left;cursor:pointer;border-bottom:1px solid var(--ln)}.x-pmi.red{color:#f4212e}
.x-pmt{width:100%;min-height:110px;border:1.5px solid var(--bx);border-radius:12px;padding:12px;font:inherit;font-size:16px;background:var(--bg);color:var(--fg);resize:vertical}
.x-del{background:#f4212e!important;color:#fff!important}
.x-sheet{position:fixed;inset:0;background:var(--ov);z-index:85;display:flex;align-items:flex-end;justify-content:center;animation:xf .2s}
.x-sheet>div{width:100%;max-width:600px;background:var(--bg);border-radius:16px 16px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:4px}
.x-sheet>div>b{font-size:19px;margin-bottom:8px}.x-step2 svg{display:inline-block!important;vertical-align:-3px;margin:0 2px}
.x-inst{display:flex!important;align-items:center;justify-content:center;gap:4px;height:52px;font-size:17px!important}.x-inst svg{display:inline-block!important}
.x-ios-arrow{display:flex;flex-direction:column;align-items:center;gap:2px;margin-top:6px;color:var(--acb);font-weight:700;font-size:14px}.x-ios-arrow svg{display:block;animation:xbounce 1s ease-in-out infinite}
@keyframes xbounce{0%,100%{transform:translateY(0)}50%{transform:translateY(8px)}}.x-sheet a{display:flex;align-items:center;gap:16px;padding:14px 4px;font-size:17px;font-weight:600}
.x-form{padding:4px 16px 24px;display:flex;flex-direction:column;gap:18px}
.x-form label{display:flex;flex-direction:column;gap:6px;border-bottom:1px solid var(--ln);padding-bottom:10px}
.x-form label>span{font-weight:700;font-size:15px}
.x-form input,.x-form textarea,.x-form select{background:none;border:0;outline:0;color:var(--fg);font:inherit;font-size:17px;padding:2px 0;resize:none;width:100%}
.x-form select{appearance:none}.x-form select option{color:#0f1419}
.x-form small{color:var(--mu);font-size:13px}
.x-form input:disabled{opacity:.55}
.x-at{display:flex;align-items:center;gap:2px}.x-at em{font-style:normal;color:var(--mu);font-size:17px}
.x-frow{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--ln);padding-bottom:10px}.x-frow b,.x-frow small{display:block}.x-frow small{color:var(--mu);font-size:13px}
.x-tl.b{font-weight:700}.x-tl:disabled{opacity:.5}
.x-set{display:flex!important;justify-content:space-between;align-items:center;gap:12px;width:100%;padding:14px 16px!important;border-bottom:1px solid var(--ln)!important}
.x-set:hover{background:var(--hv)}.x-set b,.x-set small{display:block}.x-set small{color:var(--mu);font-size:13px;line-height:17px;margin-top:2px}
.x-set.col{flex-direction:column;align-items:flex-start}.x-set.red b{color:#f4212e}
.x-sw{width:44px;height:26px;border-radius:99px;background:var(--ch);position:relative;flex:none;transition:background .2s}.x-sw i{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:left .2s}
.x-sw.on{background:var(--acb)}.x-sw.on i{left:21px}

.x-ni{position:relative;display:inline-flex}
.x-dot{position:absolute;top:-5px;right:-8px;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:var(--acb);color:#0d1b4a;font-size:11px;font-style:normal;font-weight:700;line-height:18px;text-align:center;border:2px solid var(--bg)}
.x-ib.r{margin-left:0;margin-right:-8px}
.x-me .x-av{font-size:16px!important}
.x-img{display:block;width:100%;max-height:510px;object-fit:cover;border-radius:16px;border:1px solid var(--ln);margin-top:12px}
.x-post.big{cursor:default}.x-post.big .x-tx{font-size:17px;line-height:24px}
.x-ff{margin-top:12px;color:var(--mu)}.x-ff b{color:var(--fg)}
.x-prev{position:relative;margin-top:8px}.x-prev img{width:100%;border-radius:16px;display:block}.x-prev button{position:absolute;top:8px;left:8px;width:30px;height:30px;border-radius:50%;background:rgba(15,20,25,.75)!important;color:#fff!important;display:grid!important;place-items:center}
.x-ctool{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--ln);padding-top:8px;color:var(--acb)}
.x-ctool .x-ib{margin-left:-8px;cursor:pointer}
.x-cnt{position:relative;display:grid;place-items:center;color:var(--acb)}.x-cnt.warn{color:#ffd400}.x-cnt.over{color:#f4212e}.x-cnt em{position:absolute;font-style:normal;font-size:11px;color:var(--mu)}
.x-reply{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--ln)}
.x-reply input{flex:1;min-width:0;background:none;border:0;outline:0;color:var(--fg);font-size:17px}
.x-ntf{display:flex;gap:12px;padding:12px 16px;border-bottom:1px solid var(--ln);cursor:pointer}.x-ntf.new{background:var(--hv)}.x-ntf>span{width:40px;display:flex;justify-content:flex-end;flex:none}.x-ntf p{margin-top:8px}
.x-load{height:3px;margin:20px 16px;border-radius:3px;background:linear-gradient(90deg,var(--ln),var(--acb),var(--ln));background-size:200% 100%;animation:xl 1s linear infinite}@keyframes xl{to{background-position:-200% 0}}
.x-auth{max-width:420px;margin:0 auto;padding:16px 24px;display:flex;flex-direction:column;gap:12px}
.x-auth h1{font-size:28px;line-height:34px;font-weight:800;margin:8px 0 4px}
.x-role{display:flex!important;gap:14px;align-items:center;border:1px solid var(--ln)!important;border-radius:16px;padding:16px!important}.x-role:hover{background:var(--hv)}.x-role>span:first-child{font-size:28px}.x-role b,.x-role small{display:block}.x-role small{color:var(--mu);font-size:14px;margin-top:2px}
.x-swap{color:var(--mu);margin-top:12px}.x-swap button{color:var(--ac)!important;font-weight:600}
.x-pfr{flex-wrap:wrap}
@media (max-width:360px){.x-cir{width:32px;height:32px}.x-row.r{gap:6px}.x-btn{padding:0 12px!important}.x-grid button{font-size:13px;padding:10px!important}}

.x-panel,.x-role,.x-tside button,.x-step,.x-cats button,.x-cd,.x-rqc,.x-empty-box{border:1.5px solid var(--bx)!important}
.x-cell:hover,.x-role:hover,.x-tside button:hover,.x-step:hover,.x-cats button:hover,.x-list button:hover,.x-prow:hover,.x-trd:hover,.x-set:hover{background:var(--hb)!important}
.x-cell,.x-role,.x-tside button,.x-step,.x-cats button,.x-list button,.x-prow{transition:background .15s}
.x-gh{font-size:19px;line-height:24px;font-weight:800;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:2px;text-decoration-color:var(--acb);padding:18px 16px 6px}.x-gh span{font-size:14px;font-weight:600;color:var(--mu);text-decoration:none;display:inline-block;margin-left:4px}
.x-icmp{border-bottom:1px solid var(--ln);padding:4px 0 8px}.x-cbody.in textarea{font-size:19px;line-height:25px;border-bottom:0;min-height:44px}
.x-ctl{display:flex;align-items:center;gap:2px;margin-left:-8px}.x-ctl .x-ib{margin-left:0!important;color:var(--acb)}.x-ctr{display:flex;align-items:center;gap:12px}
.x-hash{font-weight:800;font-size:19px;width:36px;height:36px;display:grid!important;place-items:center}
.x-emo{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;border:1.5px solid var(--bx);border-radius:14px;padding:6px}.x-emo button{font-size:21px;height:36px;display:grid!important;place-items:center;border-radius:8px}.x-emo button:hover{background:var(--hb)!important}
.x-flag{display:inline-block;vertical-align:-2px;border-radius:2px;object-fit:cover;box-shadow:0 0 0 1px rgba(0,0,0,.08)}.x-fl{display:inline-flex;align-items:center;gap:8px}
.x-seo{padding:24px 16px 8px;border-top:1px solid var(--ln);color:var(--fg);font-size:15px;line-height:22px}
.x-seo h1{font-size:22px;line-height:28px;font-weight:800;margin:0 0 8px}.x-seo h2{font-size:17px;font-weight:800;margin:20px 0 8px}
.x-seo p{margin:0 0 8px;color:var(--mu)}.x-seo a{color:var(--fg)!important;text-decoration:underline!important;text-decoration-color:var(--bx)!important;text-underline-offset:3px}
.x-seo ul,.x-seo ol{margin:0;padding-left:20px;display:grid;gap:6px}.x-seo li span{color:var(--mu)}.x-seo-st b{color:var(--fg)}
.x-seo-tags{display:flex;flex-wrap:wrap;gap:8px}.x-seo-tags a{border:1.5px solid var(--bx);border-radius:99px;padding:5px 12px;text-decoration:none!important;font-size:14px;font-weight:600}
.x-seo-faq details{border-bottom:1px solid var(--ln);padding:10px 0}.x-seo-faq summary{cursor:pointer;font-weight:700}.x-seo-faq p{margin-top:6px}
.x-seo-links{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:22px;font-size:13px}.x-seo-links a{color:var(--mu)!important;text-decoration:none!important}.x-seo-copy{font-size:13px;margin-top:10px}
.x-pfav.x-pick-img{display:inline-flex;width:max-content}
@media (min-width:1400px){.x-left{width:300px}.x-main{width:680px}.x-right{width:400px}.x-big{width:250px}}
@media (min-width:1700px){.x-main{width:740px}.x-right{width:420px}.x-left{width:320px}}
@media (max-width:1265px){.x-left{width:88px;align-items:center}.x-nav>span:not(.x-ni),.x-acct span:nth-child(2){display:none}.x-big{width:52px;height:52px}.x-big span{display:none}.x-big svg{display:block}.x-acct{width:auto}}
@media (max-width:1000px){.x-right{display:none}}
@media (max-width:600px){
  .x-left{display:none}.x-main{border:0}
  .x-bar.m{display:flex}.sm-only{display:grid!important}
  .x-top.hid{transform:translateY(-54px)}
  .x-fab{display:grid!important;place-items:center;position:fixed;right:16px;bottom:calc(70px + env(safe-area-inset-bottom));width:56px;height:56px;border-radius:50%;background:var(--acb)!important;color:#0d1b4a!important;box-shadow:var(--sh);z-index:40;transition:opacity .2s}
  .x-fab.dim{opacity:.6}
  .x-bot.hid{transform:translateY(100%)}
  @media (display-mode: standalone){.x-bot{height:calc(64px + max(env(safe-area-inset-bottom),22px))!important;padding-bottom:max(env(safe-area-inset-bottom),22px)!important}.x-fab{bottom:calc(84px + max(env(safe-area-inset-bottom),22px))!important}.x-endpad{height:150px}}
  .x-bot{display:flex!important;justify-content:space-around;position:fixed;left:0;right:0;bottom:0;height:calc(53px + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom);background:var(--bg);border-top:1px solid var(--ln);z-index:40;transition:transform .2s ease}
  .x-bot button{flex:1;display:grid!important;place-items:center;color:var(--fg)!important}
  .x-empty h2{font-size:26px;line-height:32px}
  .x-pfr .x-btn{padding:0 14px!important}
}
`;
