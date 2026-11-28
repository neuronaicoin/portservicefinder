'use client';
// Whole-site translation for visitors who pick a language in Settings (default: English).
// Uses Google's free website translator, loaded only for those visitors.
export const LANGS: [string, string][] = [
  ['en', 'English'], ['tr', 'Türkçe'], ['ar', 'العربية'], ['zh-CN', '中文'], ['ru', 'Русский'], ['es', 'Español'], ['pt', 'Português'],
  ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['el', 'Ελληνικά'], ['ko', '한국어'], ['ja', '日本語'], ['hi', 'हिन्दी'],
  ['id', 'Bahasa Indonesia'], ['ms', 'Bahasa Melayu'], ['vi', 'Tiếng Việt'], ['th', 'ไทย'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['uk', 'Українська'],
];

export function getLang(): string {
  try { return localStorage.getItem('psfx_lang') || 'en'; } catch { return 'en'; }
}

function setCookie(v: string | null) {
  const host = location.hostname.replace(/^www\./, '');
  const exp = v ? '' : ';expires=Thu, 01 Jan 1970 00:00:00 GMT';
  for (const d of ['', `;domain=${host}`, `;domain=.${host}`]) document.cookie = `googtrans=${v || ''};path=/${d}${exp}`;
}

export function setLang(code: string) {
  try { localStorage.setItem('psfx_lang', code); } catch {}
  setCookie(code === 'en' ? null : `/en/${code}`);
  location.reload();
}

let started = false;
export function applyLang() {
  if (started) return;
  const l = getLang();
  if (l === 'en') return;
  started = true;
  setCookie(`/en/${l}`);
  // keep React working while the translator rewrites text nodes
  const np = Node.prototype as Node & { __psfx?: boolean };
  if (!np.__psfx) {
    np.__psfx = true;
    const rc = np.removeChild; const ib = np.insertBefore;
    np.removeChild = function <T extends Node>(this: Node, c: T): T { if (c.parentNode !== this) return c; return rc.call(this, c) as T; };
    np.insertBefore = function <T extends Node>(this: Node, n: T, r: Node | null): T { if (r && r.parentNode !== this) return n; return ib.call(this, n, r) as T; };
  }
  const st = document.createElement('style');
  st.textContent = '.goog-te-banner-frame,.skiptranslate>iframe,#goog-gt-tt,.goog-te-balloon-frame{display:none!important}body{top:0!important}#psfx_gt{display:none}';
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'psfx_gt'; document.body.appendChild(el);
  (window as unknown as { psfxGt: () => void }).psfxGt = () => {
    const g = (window as unknown as { google?: { translate?: { TranslateElement: new (o: object, id: string) => unknown } } }).google;
    if (g?.translate) new g.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'psfx_gt');
  };
  const s = document.createElement('script');
  s.src = 'https://translate.google.com/translate_a/element.js?cb=psfxGt';
  s.async = true;
  document.body.appendChild(s);
}

export function translateUrl(text: string) {
  const tl = getLang() === 'en' ? 'en' : getLang();
  return `https://translate.google.com/?sl=auto&tl=${encodeURIComponent(tl)}&text=${encodeURIComponent(text)}&op=translate`;
}
