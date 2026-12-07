/* Shell, router, themes (A1), tint (A2), explainers (A4), drawers, demo simulations. */
import { S, t, esc, n, chip, tag, TIPS, tipHTML, DRAWERS, resetRegistries, NODATA, demoChip } from './ui.js';
import { createAdapter, SOURCES, GATES } from './adapter.js';
import { CRYPTO_PAGES } from './pages-crypto.js';
import { STOCK_PAGES, sessionRibbon, mountGraph } from './pages-stocks.js';
import { startLive, fillLive } from './live.js';
import { askRaqeeb, agentCardHTML, mountNewsFeed, unmountNewsFeed } from './shared.js';

const adapter = createAdapter({ mode: 'demo' });
window.__tk = { adapter, S }; // test hook (read-only data; no secrets)
const $ = s => document.querySelector(s);
const qs = new URLSearchParams(location.search);
if (qs.get('theme')) S.theme = qs.get('theme') === 'navy' ? 'navy' : 'light';
if (qs.get('lang')) S.lang = qs.get('lang') === 'en' ? 'en' : 'ar';
if (qs.get('venue')) S.venue = qs.get('venue') === 'TASI' ? 'TASI' : 'US';
const save = () => { localStorage.setItem('tk.lang', S.lang); localStorage.setItem('tk.theme', S.theme); localStorage.setItem('tk.mode', S.mode); localStorage.setItem('tk.venue', S.venue); };
const pages = () => (S.mode === 'stocks' ? STOCK_PAGES : CRYPTO_PAGES);
let route = 'home';

/* ---------------- A2 tint (same ramp as the approved scene) ---------------- */
const RAMP = { light: [[0, 244, 245, 248], [.25, 238, 206, 194], [.45, 204, 104, 74], [.6, 160, 46, 30], [.8, 90, 12, 16], [1, 42, 0, 6]], navy: [[0, 5, 10, 30], [.4, 34, 8, 28], [.7, 60, 5, 16], [1, 44, 0, 6]] };
const lerp = (a, b, u) => a + (b - a) * u, sat = x => Math.max(0, Math.min(1, x));
function ramp(R, p) { let i = 0; while (i < R.length - 2 && p > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], u = sat((p - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u), lerp(a[3], b[3], u)]; }
function applyTint() {
  const r = document.documentElement.style; const p = S.sim.prox;
  ['--bg', '--bga', '--ink', '--dim', '--line', '--halo', '--card'].forEach(k => r.removeProperty(k));
  if (p == null) return;
  const bg = ramp(RAMP[S.theme], p); const flip = S.theme === 'navy' || p >= 0.48;
  r.setProperty('--bg', `rgb(${bg.map(x => x | 0)})`); r.setProperty('--bga', `rgba(${bg.map(x => x | 0)},.86)`);
  if (flip) { r.setProperty('--ink', '#fff7f2'); r.setProperty('--dim', 'rgba(255,247,242,.74)'); r.setProperty('--line', 'rgba(255,247,242,.24)'); r.setProperty('--halo', 'rgba(22,0,4,.92)'); r.setProperty('--card', 'rgba(0,0,0,.18)'); }
}

/* ---------------- Shell ---------------- */
const LOCK = `<svg class="lk" viewBox="0 0 10 10"><rect x="1.5" y="4.5" width="7" height="5"/><path d="M3 4.5V3a2 2 0 0 1 4 0v1.5"/></svg>`;
function tipA(wa, we, da, de, oa, oe) { const id = 'sh' + Math.random().toString(36).slice(2, 8); TIPS.set(id, { wa, we, da, de, oa, oe }); return ` data-tip="${id}"`; }
function shell() {
  const st = S.mode === 'stocks';
  const srcs = SOURCES[S.mode];
  const dots = Object.entries(srcs).map(([k, v]) => { const bad = S.sim.outage && k === 'relay'; return `<span${tipA(v.ar, v.en, 'عمر المصدر (الحد ' + v.maxAgeMs / 1000 + 'ث)', 'source age (max ' + v.maxAgeMs / 1000 + 's)', '—', '—')}><i class="dot ${bad ? 'warn' : ''}"></i>${esc(t(v.ar, v.en))} · ≤${v.maxAgeMs >= 60000 ? v.maxAgeMs / 60000 + 'm' : v.maxAgeMs / 1000 + 's'}${v.laptopOnly && !['127.0.0.1', 'localhost'].includes(location.hostname) ? ' · ' + t('اللابتوب فقط', 'laptop only') : ''}</span>`; }).join('');
  const broken = S.sim.outage;
  const metro = `<span class="metro"${tipA('خط المترو', 'Metro line', 'ينكسر بعد محطة التغذية إذا سقط مصدر', 'breaks after the feed station when a source drops', '—', '—')}><span class="st"><i></i>${t('التغذية', 'feed')}</span><span class="ln ${broken ? 'br' : ''}"></span><span class="st ${broken ? 'un' : ''}"><i></i>${t('الشارت', 'chart')}</span><span class="ln ${broken ? 'br' : ''}"></span><span class="st ${broken ? 'un' : ''}"><i></i>${t('الوكلاء', 'agents')}</span><span class="ln ${broken ? 'br' : ''}"></span><span class="st ${broken ? 'un' : ''}"><i></i>${t('الصفقات', 'trades')}</span></span>`;
  const lock = broken ? `<span class="lock unk">${LOCK}${t('حالة الإيقاف غير معروفة', 'pause state unknown')}</span>` : `<span class="lock">${LOCK}${t('الدخول الحقيقي متوقف', 'Live entries paused')}</span>`;
  $('#top').innerHTML = `<div class="bar1">
   <a class="brand" href="#home"><span>تختوخ</span><em>/</em><span class="n">TAKHTOUKH</span></a>
   <span class="seg"${tipA('كريبتو | أسهم', 'Crypto | Stocks', 'يبدّل بين جانب الكريبتو وجانب الأسهم', 'Switches between the crypto and stocks sides', 'الرئيسية للجانب المختار', 'home of the chosen side')}><button data-mode="crypto" class="${!st ? 'on' : ''}">${t('كريبتو', 'Crypto')}</button><button data-mode="stocks" class="${st ? 'on' : ''}">${t('أسهم', 'Stocks')}</button></span>
   ${st ? `<span class="seg"${tipA('أمريكا | تاسي', 'US | TASI', 'سوق واحد يملك الجولة الحالية', 'one venue owns the current round', '—', '—')}><button data-venue="US" class="${S.venue === 'US' ? 'on' : ''}">${t('أمريكا', 'US')}</button><button data-venue="TASI" class="${S.venue === 'TASI' ? 'on' : ''}">${t('تاسي', 'TASI')}</button></span>` : ''}
   <a class="lamp" href="#master"${tipA('تشغيل/إيقاف الموقع والوكلاء', 'Start/stop site & agents', 'مصباح حالة للقراءة فقط حتى تُبنى قناة تحكم موثّقة (D2)', 'read-only status lamp until an authenticated control channel exists (D2)', 'زر التشغيل الرئيسي', 'Master switch')}><i></i>${t('تشغيل/إيقاف', 'start/stop')}</a>
   <span data-live="hdr-lock"${tipA('حالة الدخول الحقيقي', 'Live entry state', 'تُقرأ من الخادم للقراءة فقط كل 20 ثانية', 'read from the server, read-only, every 20 s', 'مفاتيح الإيقاف', 'Kill switches')}></span>
   <a class="sw" href="#master" data-live="hdr-switch"${tipA('التداول الحقيقي', 'Live trading', 'مصباح حالة للقراءة فقط؛ لا يمكن تغييره من الموقع', 'read-only status lamp; cannot be changed from the site', 'زر التشغيل والبوابات', 'Master switch & gates')}></a>
   <span data-live="hdr-mode"></span>
   <span class="sp"></span>
   <span class="tbtns">
    <button data-act="ask"${tipA('اسأل الرقيب', 'Ask Raqeeb', 'يجيب من السجلات فقط مع رقم النتيجة ووقتها؛ للقراءة فقط', 'answers from logs only, quoting finding id and time; read-only', 'محادثة الرقيب', 'Raqeeb chat')}>${t('اسأل الرقيب', 'Ask Raqeeb')}</button>
    <button data-go="#partners-chat"${tipA('محادثة الشركاء', 'Partners chat', 'دردشة رباعية: عبدالله، G، Claude، ChatGPT', '4-way chat: Abdullah, G, Claude, ChatGPT', 'محادثة الشركاء', 'Partners chat')}>${t('محادثة الشركاء', 'Partners chat')}</button>
    <button data-go="#library"${tipA('مكتبة المستودع', 'Repo library', 'فهرس مجلدات knowledge/ و takhtoukh/ في المستودع', 'index of the repo knowledge/ and takhtoukh/ folders', 'مكتبة المستودع', 'Repo library')}>${t('المكتبة', 'Library')}</button>
    <button data-act="theme"${tipA('الخلفية', 'Background', 'أبيض أو كحلي (A1)', 'white or navy (A1)', '—', '—')}>${S.theme === 'light' ? t('كحلي', 'Navy') : t('أبيض', 'White')}</button>
    <button data-act="lang"${tipA('اللغة', 'Language', 'عربي / English', 'Arabic / English', '—', '—')}>${S.lang === 'ar' ? 'EN' : 'ع'}</button>
    <button id="mnav" data-act="nav" aria-label="menu">☰ ${t('الصفحات', 'Pages')}</button>
   </span></div>
   <div class="bar2"><span class="src">${dots}</span>${metro}<span class="ctr" data-live="hdr-today"></span></div>
   ${st ? sessionRibbon() : ''}`;
}
const GROUPS = { 0: ['تختوخ 2', 'TAKHTOUKH 2'], 1: ['السوق', 'MARKET'], 2: ['الانفجارات والميم', 'EXPLOSIONS & MEMES'], 3: ['الغرف', 'ROOMS'], 4: ['الأكاديمية والوكلاء', 'ACADEMY & AGENTS'], 5: ['النظام', 'SYSTEM'], 6: ['خاص بالأسهم', 'STOCKS-ONLY'] };
const GROUPS_S = { ...GROUPS, 2: ['الفجوات', 'GAPS'] };
function nav() {
  const P = pages(); const G = S.mode === 'stocks' ? GROUPS_S : GROUPS;
  const by = {}; Object.entries(P).forEach(([k, p]) => { if (p.hidden) return; (by[p.group] = by[p.group] || []).push([k, p]); });
  const x = S.mode === 'stocks'
    ? { href: '#crypto', ar: 'العملات', en: 'Crypto', hash: '#crypto', da: 'العودة إلى العملات', de: 'Back to the crypto home' }
    : { href: '#stocks', ar: 'الأسهم', en: 'Stocks', hash: '#stocks', da: 'يفتح الرئيسية للأسهم', de: 'Opens the stocks home' };
  const cross = `<a href="${x.href}"${tipA(x.ar, x.en, x.da, x.de, x.hash, x.hash)}><span>${esc(t(x.ar, x.en))}</span><small>${x.hash}</small></a>`;
  const venues = S.mode === 'stocks' ? '' : [['us', 'الأسهم الأمريكية', 'US stocks'], ['tasi', 'الأسهم السعودية', 'Saudi stocks']].map(([k, ar, en]) => `<a href="#${k}"${tipA(ar, en, 'تجربة (ظل) — بانتظار ربط سهم', 'Trial (shadow) — waiting for Sahm', '#' + k, '#' + k)}><span>${esc(t(ar, en))}</span><small>#${k}</small></a>`).join('');
  const item = ([k, p]) => `<a href="#${k}" class="${k === route ? 'on' : ''}"${tipA(p.ar, p.en, 'صفحة ' + p.ar, 'page ' + p.en, '#' + k, '#' + k)}><span>${esc(t(p.ar, p.en))}</span><small>#${k}</small></a>`;
  $('#nav').innerHTML = Object.keys(G).filter(g => by[g]).map(g => {
    const links = by[g].map(item);
    if (String(g) === '1') { const i = by[g].findIndex(([k]) => k === 'home'); links.splice(i < 0 ? 0 : i + 1, 0, cross + venues); }
    return `<h6>${esc(t(...G[g]))}</h6>` + links.join('');
  }).join('');
}

/* ---------------- Router ---------------- */
function parse() {
  let h = decodeURIComponent(location.hash.replace(/^#\/?/, '')) || 'home';
  if (h === 'stocks' || h === 'crypto') { S.mode = h; save(); return 'home'; }
  const m = h.match(/^(stocks|crypto)\/(.+)$/); if (m) { S.mode = m[1]; save(); h = m[2]; }
  if (h === 'execution') { history.replaceState(null, '', '#events'); return 'events'; } /* old #execution links → decisions log */
  if (h === 'us' || h === 'tasi') { S.mode = 'stocks'; S.venue = h === 'us' ? 'US' : 'TASI'; save(); }
  return h;
}
function render() {
  resetRegistries();
  route = parse();
  S.waitRoute = S.mode === 'crypto' && ['memes', 'explosions', 'chart'].includes(route);
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.dataset.theme = S.theme; document.documentElement.dataset.mkt = S.mode;
  document.documentElement.classList.toggle('outage', S.sim.outage);
  document.title = (S.mode === 'stocks' ? t('الأسهم', 'Stocks') + ' · ' : '') + 'تختوخ / TAKHTOUKH — ' + t('مباشر', 'live');
  applyTint(); shell(); nav();
  const P = pages(); const pg = P[route];
  let html;
  if (pg) html = pg.render();
  else { const other = S.mode === 'stocks' ? CRYPTO_PAGES : STOCK_PAGES;
    html = other[route] ? `<div class="p"><h3>${t('هذه الصفحة غير موجودة في هذا الجانب', 'This page is not on this side')}</h3><p>${S.mode === 'stocks' ? t('صفحات الكريبتو فقط (مثل الميم والانفجارات) مخفية من الأسهم.', 'Crypto-only pages (e.g. memes, explosions) are hidden on stocks.') : t('صفحات الأسهم فقط مخفية من الكريبتو.', 'Stocks-only pages are hidden on crypto.')}</p><a class="tile" href="#${S.mode === 'stocks' ? 'crypto' : 'stocks'}/${esc(route)}"><b>${t('افتحها في الجانب الآخر', 'Open on the other side')}</b><small>#${esc(route)}</small></a></div>`
      : `<div class="p"><h3>${t('صفحة غير معروفة', 'Unknown page')}</h3><a href="#home">#home</a></div>`; }
  $('#main').innerHTML = (S.mode === 'stocks' ? `<div class="ribbon-warn">${t('جانب الأسهم: تجربة (ظل) — بانتظار ربط سهم (الوسيط ومصدر البيانات الأساسي). غير مربوط ببيانات حية.', 'Stocks side: trial (shadow) — waiting for Sahm (primary broker and data source). Not wired to live data.')}</div>` : '') + (S.sim.outage ? `<div class="ribbon-warn" style="border-color:var(--amber);color:var(--amber)">${t('غير موثوق · آخر تحديث قبل 1 د — الريلاي منقطع (محاكاة). آخر نسخة محفوظة معروضة باهتة.', 'Unreliable · last update 1 min ago — relay dropped (simulation). Last saved snapshot shown greyed.')}</div>` : '') + html;
  document.querySelector('#hdrvar')?.remove();
  requestAnimationFrame(() => { document.documentElement.style.setProperty('--hdr', $('#top').offsetHeight + 'px'); });
  $('#nav').classList.remove('open'); $('#scrim').classList.remove('on');
  unmountNewsFeed();
  if (route === 'home' && S.mode === 'crypto') {
    wireScene();
    /* intel news feed: not wired on the live site (demo items removed) */
  }
  if (['home', 'us', 'tasi'].includes(route) && S.mode === 'stocks') mountGraph($('#sgraph'));
  fillLive();
  window.scrollTo(0, 0);
  document.dispatchEvent(new CustomEvent('tk:rendered', { detail: { route, mode: S.mode } }));
}

/* ---------------- Approved scene embed (home) ---------------- */
const PANEL_ROUTES = { P01: 'rounds', P02: 'rounds', P03: 'council', P04: 'explosions', P05: 'events', P06: 'master', P07: 'events', P08: 'partners', P09: 'memes', P10: 'intel', P11: 'stocks', P12: 'raqeeb' };
function wireScene() {
  const f = $('#scene'); if (!f) return;
  const mobile = matchMedia('(max-width:820px)').matches;
  const sync = () => { try { const w = f.contentWindow; const H = w.__takhtoukh; if (!H) return false;
      H.setTheme(S.theme === 'navy' ? 'dark' : 'light'); H.setLang(S.lang); return true; } catch { return false; } };
  f.addEventListener('load', () => {
    try {
      const d = f.contentDocument; const st = d.createElement('style');
      st.textContent = `header{display:none!important}#top{background:none!important;border:0!important;pointer-events:none}#app{grid-template-rows:1fr!important}#hud{display:none!important}`;
      d.head.append(st);
      Object.entries(PANEL_ROUTES).forEach(([id, r]) => { const el = d.getElementById(id); if (el) el.addEventListener('click', () => { location.hash = '#' + r; }); });
      const p11 = d.getElementById('P11'); if (p11) { const w = d.createTreeWalker(p11, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) { if (x.nodeValue.includes('غير متاح') || /not available/i.test(x.nodeValue)) x.nodeValue = t('افتح صفحة الأسهم ←', 'Open stocks page →'); } }
      let tries = 0; const iv = setInterval(() => { if (sync() || ++tries > 40) clearInterval(iv); }, 150);
    } catch (e) { /* same-origin only */ }
  });
}

/* ---------------- Tips (A4) ---------------- */
const tipEl = () => $('#tip');
function showTip(id, x, y) { const el = tipEl(); const h = tipHTML(id); if (!h) return; el.innerHTML = h; el.style.display = 'block';
  const r = el.getBoundingClientRect(); el.style.left = Math.min(innerWidth - r.width - 8, Math.max(8, x + 12)) + 'px'; el.style.top = Math.min(innerHeight - r.height - 8, Math.max(8, y + 14)) + 'px'; }
const hideTip = () => { tipEl().style.display = 'none'; };
document.addEventListener('mouseover', e => { if (matchMedia('(hover:none)').matches) return; const el = e.target.closest('[data-tip]'); if (!el) return hideTip(); const inner = e.target.closest('[data-tip]'); showTip(inner.dataset.tip, e.clientX, e.clientY); });
document.addEventListener('mousemove', e => { if (tipEl().style.display === 'block' && !matchMedia('(hover:none)').matches) { const el = e.target.closest('[data-tip]'); if (el) showTip(el.dataset.tip, e.clientX, e.clientY); } });
let lp; document.addEventListener('touchstart', e => { const el = e.target.closest('[data-tip]'); if (!el) return; const tch = e.touches[0]; lp = setTimeout(() => showTip(el.dataset.tip, tch.clientX, tch.clientY), 550); }, { passive: true });
document.addEventListener('touchend', () => { clearTimeout(lp); setTimeout(hideTip, 2200); });

/* ---------------- Drawer / toast ---------------- */
function openDrawer(title, html) { $('#drawer header h4').textContent = title; $('#drawer .body').innerHTML = html; $('#drawer').classList.add('open'); $('#scrim').classList.add('on'); }
function closeDrawer() { $('#drawer').classList.remove('open'); $('#scrim').classList.remove('on'); $('#nav').classList.remove('open'); }
let tt; function toast(msg) { const el = $('#toast'); el.textContent = msg; el.style.display = 'block'; clearTimeout(tt); tt = setTimeout(() => (el.style.display = 'none'), 3200); }
const nowR = () => new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Riyadh', hour12: false });

/* ---------------- Actions (all demo-only; none writes anywhere) ---------------- */
const ACTIONS = {
  theme() { S.theme = S.theme === 'light' ? 'navy' : 'light'; save(); render(); },
  lang() { S.lang = S.lang === 'ar' ? 'en' : 'ar'; save(); render(); },
  nav() { $('#nav').classList.toggle('open'); $('#scrim').classList.toggle('on'); },
  ask() { openDrawer(t('اسأل الرقيب', 'Ask Raqeeb'), `<p class="sm">${t('يجيب من /supervisor/status وصفوف الباص والسجلات فقط، مع رقم النتيجة ووقتها. لا يغيّر الأعلام ولا يعيد تشغيل الوظائف ولا يمسح الحوادث، ولا يطبع قيم البيئة.', 'Answers only from /supervisor/status, bus rows and logs, quoting the finding id and time. Cannot change flags, restart jobs or clear incidents, and never prints env values.')}</p>
    <div class="composer"><textarea id="askq" placeholder="${esc(t('مثال: لماذا انقطع الريلاي؟', 'e.g. why did the relay drop?'))}"></textarea><button class="pri" data-act="askgo">${t('اسأل', 'Ask')}</button></div><div id="askout" class="quote" style="margin-top:10px">—</div>`); },
  askgo() { const q = $('#askq').value; $('#askout').innerHTML = askRaqeeb(q); },
  async selftest() { const res = await adapter.selfTest(S.mode); res.forEach(r => { const el = document.getElementById('st-' + r.key); if (el) el.innerHTML = r.state === 'not_wired' ? `<span class="warn">${t('غير موصول — وضع العرض', 'not wired — demo mode')}</span>` : esc(r.state); });
    $('#selftest-out').innerHTML = `${t('اختبار الربط', 'Wiring test')}: <b class="n">${res.length}</b> ${t('مسارًا · كلها غير موصولة في هذه المرحلة (المصدر الحي غير مفعّل)', 'endpoints · all not wired at this stage (live source disabled)')} · ${n(nowR())}`; },
  'demo-mode'() { toast(t('وضع العرض هو الوضع الوحيد في هذه المرحلة.', 'Demo mode is the only mode at this stage.')); },
  'sim-outage'() {
    S.sim.outage = true; const id = 'raqeeb-DEMO-0001';
    S.repairs.push({ time: nowR(), id, part: 'relay', n: 1, ok: false }); render();
    toast(t('الرقيب: الريلاي انقطع · تنبيه إلى G وClaude وChatGPT · محاولة إصلاح 1', 'Raqeeb: relay dropped · alert to G, Claude, ChatGPT · repair attempt 1'));
    setTimeout(() => { S.repairs.push({ time: nowR(), id, part: 'relay', n: 2, ok: true }); S.sim.outage = false; render(); toast(t('عاد المصدر', 'Source restored')); }, 3500);
  },
  'sim-oob'() { S.sim.oob = !S.sim.oob; render(); toast(S.sim.oob ? t('مقعد DeepSeek: نفد الرصيد · المجلس «4 من 5 أجابوا» ويقرر', 'DeepSeek seat: out of budget · council «4 of 5 answered» and still decides') : t('أُلغيت المحاكاة', 'Simulation cleared')); },
  'sim-prose'() { S.sim.prose = true; S.deadLetters.push({ time: nowR(), from: 'claude', reason: 'non_json' }); render(); toast(t('رسالة نثرية ← «رسائل مرفوضة (non_json)» على #raqeeb، لا تدخل الغرفة', 'Prose → «rejected messages (non_json)» on #raqeeb, never in the room')); },
  'sim-breaker'() { S.sim.breaker = !S.sim.breaker; S.sim.prox = S.sim.breaker ? 0.42 : null; render(); toast(S.sim.breaker ? t('تحذير المستوى 1 (محاكاة): الدخول الجديد مغلق أثناء القاطع', 'Level-1 warning (sim): new entries fail-closed while the breaker is active') : t('أُلغيت المحاكاة', 'Simulation cleared')); },
  'sim-reset'() { S.sim = { outage: false, oob: false, prose: false, breaker: false, prox: null }; S.repairs = []; S.deadLetters = []; render(); toast(t('أُعيد الضبط', 'Reset')); },
  'demo-explosion'() { S.sim.prox = 0.55; render(); toast(t('وضع العرض: DEMOUSDT — تجهيز 55% · نبضة الاستخبارات ← الوكلاء', 'Demo: DEMOUSDT — prepare 55% · intel pulse → agents')); },
  'pulse-intel'() { toast(t('وضع العرض: نبضة الاستخبارات ← الوكلاء (لا أوامر)', 'Demo: intel pulse → agents (no orders)')); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('button,a,[data-agent],[data-go],tr[data-act]'); if (!b) return;
  if (b.dataset.mode) { S.mode = b.dataset.mode; save(); location.hash = '#home'; render(); return; }
  if (b.dataset.venue) { S.venue = b.dataset.venue; save(); render(); return; }
  if (b.dataset.act && ACTIONS[b.dataset.act]) { e.preventDefault(); ACTIONS[b.dataset.act](); return; }
  if (b.dataset.drawer) { const d = DRAWERS.get(b.dataset.drawer); if (d) openDrawer(d.title, d.html); return; }
  if (b.dataset.tipbtn) { e.stopPropagation(); const r = b.getBoundingClientRect(); showTip(b.dataset.tipbtn, r.left, r.bottom); setTimeout(hideTip, 3500); return; }
  if (b.dataset.agent) { openDrawer(t('بطاقة الوكيل', 'Agent card'), agentCardHTML(b.dataset.agent, S.mode)); return; }
  if (b.dataset.go && !b.dataset.act) { location.hash = b.dataset.go.startsWith('#') ? b.dataset.go : '#' + b.dataset.go; return; }
  if (b.dataset.seg) { b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); return; }
  if (b.dataset.tab) { b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); const k = b.dataset.tab, idx = parseInt(k.replace(/\D+/g, ''), 10) || 0; const grid = b.parentElement.nextElementSibling; const ps = grid ? [...grid.querySelectorAll(':scope > .p')] : [];
    let tg = ps[k.startsWith('ac') ? (idx === 5 ? 3 : 0) : idx];
    if (k.startsWith('ac') && ps[0]) { const lab = b.textContent.trim(); ps[0].querySelectorAll('tbody tr').forEach(tr => { const c = tr.lastElementChild; tr.style.display = idx === 0 || idx === 5 || (c && c.textContent.includes(lab)) ? '' : 'none'; }); } if (tg) tg.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (tg) { tg.classList.add('hot'); setTimeout(() => tg.classList.remove('hot'), 1500); } return; }
});
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.filter) { const q = e.target.value.trim().toLowerCase(); document.querySelectorAll(`#main [data-filterable="${e.target.dataset.filter}"] tbody tr`).forEach(tr => { tr.style.display = !q || tr.textContent.toLowerCase().includes(q) ? '' : 'none'; }); return; } if (e.target.id === 'evf') { const q = e.target.value.trim().toLowerCase(); e.target.closest('.p').querySelectorAll('tbody tr').forEach(tr => { tr.style.display = !q || tr.textContent.toLowerCase().includes(q) ? '' : 'none'; }); } });
$('#scrim').addEventListener('click', closeDrawer); $('#drawer .x').addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); hideTip(); } });
addEventListener('hashchange', render);
addEventListener('resize', () => document.documentElement.style.setProperty('--hdr', $('#top').offsetHeight + 'px'));
render();
startLive();
