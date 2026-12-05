/* UI helpers: state, i18n (AR default / EN), escaping, panels, tags, coin chips (A3), explainers (A4). */
export const S = {
  lang: localStorage.getItem('tk.lang') || 'ar',
  theme: localStorage.getItem('tk.theme') || 'light',
  mode: localStorage.getItem('tk.mode') || 'crypto',
  venue: localStorage.getItem('tk.venue') || 'US',
  sim: { outage: false, oob: false, prose: false, breaker: false, prox: null },
  repairs: [], deadLetters: [],
};
export const t = (ar, en) => (S.lang === 'en' ? en : ar);
export const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const n = v => `<bdi class="n">${esc(v)}</bdi>`;
export const NODATA = () => t('لا توجد بيانات', 'No data');
export const nodata = (extra = '') => `<div class="nodata">${NODATA()}${extra ? ' · ' + extra : ''}</div>`;

/* Status tags — exactly the map's set (rule 7) + the two composite ones used in sec 1. */
const TAGS = {
  run: ['يعمل', 'running'], sh: ['ظل', 'shadow'], shoff: ['ظل-غير مفعّل', 'shadow-off'], draft: ['مسودة', 'draft'],
  plan: ['مخطط', 'planned'], stop: ['متوقف', 'stopped'], part: ['يعمل جزئيًا', 'partly running'], noent: ['يعمل-بلا دخول', 'running, no entries'],
};
export const tag = k => { const v = TAGS[k] || [k, k]; return `<span class="tag ${k}" title="${esc(v[1])}">[${esc(t(v[0], v[1]))}]</span>`; };
export const tags = (...ks) => ks.map(tag).join('');
export const need = () => `<span class="chip need">${t('يحتاج تأكيد', 'needs confirmation')}</span>`;
export const own = (id, extra) => `<span class="chip own" title="OWNER_DECISIONS_2026-12-05.md ${esc(id)}">${t('قرار المالك', 'owner decision')} ${esc(id)}${extra ? ' · ' + extra : ''}</span>`;
/* A13 decision that STOCKS_MAP_G.md still marks «يحتاج تأكيد»: shown as a proposal with the confirmation chip, never as a settled rule. */
export const prop = (id, extra) => `${need()}<span class="chip dash" title="STOCKS_MAP_G.md · OWNER_DECISIONS_2026-12-05.md ${esc(id)}">${t('اقتراح', 'proposal')} ${esc(id)}${extra ? ' · ' + extra : ''}</span>`;
export const chip = (txt, cls = '') => `<span class="chip ${cls}">${txt}</span>`;
export const proxy = () => chip(t('وكيل بالكود', 'code proxy'), 'dash');
export const shadowTag = () => chip(t('ظل', 'shadow'), 'acc');
export const LIVE_SITE = true;
export const demoChip = () => (LIVE_SITE ? chip(t('غير مربوط بعد', 'not wired yet'), 'dash nw') : chip(t('بيانات عرض', 'demo data'), 'acc dash'));
export const src = (s) => `<span class="chip dash">${esc(s)}</span>`;
export const quote = (srcRef, text) => `<div class="quote"><div class="sm n">${esc(srcRef)}</div><div>${text}</div></div>`;

/* ---------- Explainers (A4): hover / long-press / (i) ---------- */
export const TIPS = new Map();
let tipSeq = 0;
/** tip(whatAr, whatEn, doesAr, doesEn, opensAr, opensEn) -> attribute string */
export function tip(wa, we, da, de, oa, oe) {
  const id = 'tp' + (++tipSeq); TIPS.set(id, { wa, we, da, de, oa: oa || '—', oe: oe || '—' }); return ` data-tip="${id}"`;
}
export function tipHTML(id) {
  const x = TIPS.get(id); if (!x) return '';
  return `<h6>${esc(t(x.wa, x.we))}</h6><p><span>${t('ماذا يفعل:', 'What it does:')}</span> ${esc(t(x.da, x.de))}</p><p><span>${t('يفتح:', 'Opens:')}</span> ${esc(t(x.oa, x.oe))}</p>`;
}

/* ---------- Panel ---------- */
let pseq = 0;
/** panel({num, ar, en, tag:[...], src, age, demo, body, cls, tipDo:[ar,en], opens:[ar,en], id}) */
/* Panels the owner asked to wire (profit $, 5% mission, candles, council votes, memes, explosions) whose fields /api/data does not send yet.
   Adding them needs a relay change in market-workeR; a push to its main redeploys the live worker, so it waits for the owner's OK. */
export const waitEngine = (extra = '') => `<div class="notwired wait-engine"><b>${t('بانتظار بيانات المحرك', 'Waiting for engine data')}</b><span>${t('الخادم العام (/api/data) لا يرسل هذا الحقل بعد، لذلك لا نعرض أي أرقام. ربطه يحتاج إضافة الحقل في المحرك بموافقة عبدالله.', 'The public server (/api/data) does not send this field yet, so no numbers are shown. Wiring it needs the field added in the engine, with Abdullah\'s OK.')}</span>${extra}</div>`;
export const notWired = (extra = '') => `<div class="notwired"><b>${t('غير مربوط بعد · قريبًا', 'Not wired yet · coming soon')}</b><span>${t('لا يوجد مصدر بيانات حي لهذا القسم حتى الآن، لذلك لا نعرض أي أرقام.', 'There is no live data source for this section yet, so no numbers are shown.')}</span>${extra}</div>`;
export function panel(o) {
  const id = o.id || 'pn' + (++pseq);
  const tp = tip(o.ar, o.en, (o.tipDo || [o.ar, o.en])[0], (o.tipDo || [o.ar, o.en])[1], (o.opens || ['—', '—'])[0], (o.opens || ['—', '—'])[1]);
  const tg = (o.tag || []).map(x => (x.startsWith('<') ? x : tag(x))).join('');
  const isLive = o.live === true;
  const isDemo = !isLive && o.demo !== false;
  /* LIVE site: a panel without a live source never shows demo numbers. Keep only the map's rule notes. */
  let body = o.body || '';
  const waiting = LIVE_SITE && (o.wait || (isDemo && S.waitRoute));
  if (LIVE_SITE && (isDemo || o.wait)) { const notes = (body.match(/<div class="sticky-note">[\s\S]*?<\/div>/g) || []).join(''); body = (waiting ? waitEngine() : notWired()) + notes; }
  const age = o.age != null ? o.age : (isLive ? t('مباشر · يتحدث كل 20 ث', 'live · every 20 s') : (isDemo ? t('غير مربوط', 'not wired') : t('محتوى الخريطة', 'map content')));
  const badge = waiting ? `<span class="chip dash nw">${t('بانتظار بيانات المحرك', 'waiting for engine data')}</span>` : isLive ? `<span class="chip live">${t('مباشر', 'LIVE')}</span>` : (isDemo ? `<span class="chip dash nw">${t('غير مربوط بعد', 'not wired yet')}</span>` : '');
  return `<section class="p ${o.cls || ''} ${isLive ? 'is-live' : ''} ${isDemo ? 'is-nw' : ''}" id="${id}"${tp}>
  <div class="phd">${o.num ? `<span class="num">${esc(o.num)}</span>` : ''}<h3>${esc(t(o.ar, o.en))}</h3><span class="en">${esc(S.lang === 'en' ? o.ar : o.en)}</span>
  <span class="tags">${tg}<button class="ibtn" data-tipbtn="${tp.match(/"(.+)"/)[1]}" aria-label="info">i</button></span></div>
  <div class="pb">${body}</div>
  <div class="pft"><span>${t('المصدر', 'source')}: ${o.src ? `<bdi class="n">${esc(o.src)}</bdi>` : t('لا يوجد', 'none')}</span><span>${age}</span>${badge}</div></section>`;
}

export const kv = rows => `<div class="kv">${rows.map(r => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>`;
export const table = (head, rows, opts = {}) => `<div class="tw"><table class="t"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.length ? rows.map((r, i) => { const cls = [opts.click ? 'click' : '', typeof opts.rowClass === 'function' ? (opts.rowClass(i, r) || '') : (opts.rowClass || '')].filter(Boolean).join(' '); return `<tr${cls ? ` class="${esc(cls)}"` : ''}${opts.click ? ` data-act="${esc(opts.click(i))}"` : ''}>${r.map(c => `<td>${c}</td>`).join('')}</tr>`; }).join('') : `<tr><td colspan="${head.length}">${nodata()}</td></tr>`}</tbody></table></div>`;
export const pageHead = (ar, en, route, extra = '') => `<div class="ph1"><h1>${esc(t(ar, en))}</h1><span class="en">${esc(S.lang === 'en' ? ar : en)}</span><span class="route n">#${esc(route)}</span>${extra}</div>`;

/* ---------- Coin / stock logos (A3) — same monogram method as the approved scene ---------- */
const REAL = { BTC: 'btc.svg', DOGE: 'doge.svg', SHIB: 'shib.svg', PEOPLE: 'people.svg', PNUT: 'pnut.png', DOGS: 'dogs.png', ETH: 'eth.svg', BNB: 'bnb.svg', SOL: 'sol.svg' };
const HUE = c => { let h = 0; for (const ch of c) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % 360; };
const svg = s => 'data:image/svg+xml,' + encodeURIComponent(s);
const mono = c => { const tx = c.replace(/^1000|^1M/, '').slice(0, c.length > 4 ? 2 : 3), hu = HUE(c);
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="15" fill="hsl(${hu},70%,42%)" stroke="hsl(${hu},80%,75%)" stroke-width="1.5"/><text x="16" y="20.5" font-family="monospace" font-size="${tx.length > 2 ? 10 : 12}" font-weight="700" fill="#fff" text-anchor="middle">${tx}</text></svg>`); };
const DEMO_LOGO = (sub = 'DEMO') => svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><polygon points="16,1 29,8.5 29,23.5 16,31 3,23.5 3,8.5" fill="#0a1a5c" stroke="#5f8cff" stroke-width="1.6" stroke-dasharray="3 1.6"/><text x="16" y="17" font-family="monospace" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">D</text><text x="16" y="25" font-family="monospace" font-size="5.4" font-weight="700" fill="#ff8a5c" text-anchor="middle">${sub}</text></svg>`);
export function logo(sym) {
  const base = String(sym).replace(/USDT$/, '');
  if (/^DEMO/.test(sym)) return DEMO_LOGO(sym === 'DEMO-US' ? 'US' : sym === 'DEMO-TASI' ? 'TASI' : 'DEMO');
  if (!REAL[base]) return mono(base); return /\.png$/.test(REAL[base]) ? 'https://cdn.jsdelivr.net/gh/ErikThiart/cryptocurrency-icons@master/32/' + REAL[base] : 'vendor/logos/' + REAL[base];
}
const NAMES = { DEMOUSDT: ['عملة عرض', 'demo coin'], DEMO: ['عملة عرض', 'demo coin'], 'DEMO-US': ['سهم عرض · أمريكا', 'demo stock · US'], 'DEMO-TASI': ['سهم عرض · تاسي', 'demo stock · TASI'], SPY: ['مؤشر السوق', 'market index'], TASI: ['مؤشر تاسي', 'TASI index'] };
export function coin(sym, opts = {}) {
  if (!sym) return `<span class="coin empty">— <small>${t('فارغ', 'empty')}</small></span>`;
  const nm = NAMES[sym];
  return `<span class="coin" data-coin="${esc(sym)}"${opts.go ? ` data-go="${esc(opts.go)}"` : ''}><img alt="" src="${logo(sym)}" loading="lazy">${esc(sym)}${nm ? ` <small>${esc(t(nm[0], nm[1]))}</small>` : ''}${opts.badge || ''}</span>`;
}

/* ---------- JSON / evidence drawer registry ---------- */
export const DRAWERS = new Map(); let dseq = 0;
export function drawerBtn(label, title, html) { const id = 'dw' + (++dseq); DRAWERS.set(id, { title, html }); return `<button data-drawer="${id}">${label}</button>`; }
export const jsonPre = obj => `<pre>${esc(JSON.stringify(obj, null, 1))}</pre>`;
export function resetRegistries() { TIPS.clear(); DRAWERS.clear(); tipSeq = 0; dseq = 0; pseq = 0; }
