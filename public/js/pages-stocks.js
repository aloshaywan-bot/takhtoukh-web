/* Stocks side — STOCKS_MAP_G.md (full mirror, A11) + A13 decisions (D10, D-S1..D-S12, items 14–16). */
import { S, t, esc, n, nodata, NODATA, tag, need, own, prop, chip, proxy, shadowTag, demoChip, quote, panel, kv, table, pageHead, coin, drawerBtn, jsonPre } from './ui.js';
import { DEMO } from './demo-data.js';
import * as SH from './shared.js';

const M = 'stocks';
const dec = () => DEMO.stocks.decision;
const ribbonShadow = () => `<div class="ribbon-warn">${t('ظل فقط — لا أوامر حقيقية. الدخول الحقيقي متوقف حتى يقول عبدالله «شغّل».', 'Shadow only — no real orders. Live entries stay paused until Abdullah says «شغّل».')}</div>`;
const halal = (b = 'حلال') => chip(esc(b === 'حلال' ? t('حلال', 'halal') : b), b === 'حلال' ? 'grn' : 'red');

/* ---------- Demo session clock (stocks map §9.1: fixed demo values labelled «بيانات عرض», never the machine clock) ----------
 * Demo instant: Monday 2026-12-07 15:40 UTC = 10:40 America/New_York (UTC−5 in December) = 18:40 Riyadh. */
export const DEMO_CLOCK = { utc: '2026-12-07T15:40:00Z', et: '10:40', riyadh: '18:40', dayAr: 'الاثنين', dayEn: 'Monday' };
const US = { open: 9 * 60 + 30, close: 16 * 60, pre: 4 * 60, after: 20 * 60, rounds: 19 }; // 09:30–16:00 ET; ≤19 full rounds
const TASI = { preopen: 9 * 60 + 30, open: 10 * 60, close: 15 * 60, auctionEnd: 15 * 60 + 10, talEnd: 15 * 60 + 20, rounds: 15 };
export function sessionState(venue) {
  if (venue === 'US') { const m = 10 * 60 + 40; const idx = Math.floor((m - US.open) / 20); const left = 20 - ((m - US.open) % 20);
    return { venue: 'US', stateAr: 'الجلسة العادية', stateEn: 'regular', rounds: true, local: DEMO_CLOCK.et + ' ET', cur: idx, left, total: US.rounds, toClose: US.close - m }; }
  return { venue: 'TASI', stateAr: 'مغلق', stateEn: 'closed', rounds: false, local: DEMO_CLOCK.riyadh + ' ' + t('الرياض', 'Riyadh'), cur: -1, left: null, total: TASI.rounds, toOpen: (24 * 60 - (18 * 60 + 40)) + TASI.open };
}
const hm = m => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
export function sessionRibbon() {
  const s = sessionState(S.venue);
  return `<div class="ribbon" id="ribbon"><b>${s.venue === 'US' ? t('أمريكا', 'US') : t('تاسي', 'TASI')}</b>${chip(esc(t(s.stateAr, s.stateEn)), s.rounds ? 'acc' : 'dash')}
   <span>${t('توقيت السوق', 'venue time')}: <bdi class="n">${esc(s.local)}</bdi></span><span>${t('الرياض', 'Riyadh')} (UTC+3): <bdi class="n">${DEMO_CLOCK.riyadh}</bdi></span>
   <span>${s.rounds ? t('حتى الإغلاق العادي', 'to regular close') + ': <bdi class="n">' + hm(s.toClose) + '</bdi>' : t('حتى الافتتاح التالي', 'to next open') + ': <bdi class="n">' + hm(s.toOpen) + '</bdi>'}</span>
   <span class="lamp"><i style="${S.sim.breaker ? 'background:var(--amber)' : ''}"></i>${S.sim.breaker ? t('تحذير قاطع المستوى 1 (محاكاة)', 'Level-1 breaker warning (sim)') : t('الإيقاف/القاطع: لا توجد بيانات', 'halt/breaker: no data')}</span>
   <span>${t('نقد غير مسوّى', 'unsettled cash')}: ${NODATA()}</span>${demoChip()}</div>`;
}

/* ---------- Stocks network graph (§GLOBAL SHELL: same coin-node form; 6 round nodes + index node; ghost next round) ---------- */
export function mountGraph(root) {
  const cv = root.querySelector('canvas'); const lb = root.querySelector('.lbls'); if (!cv) return;
  const ctx = cv.getContext('2d'); const s = sessionState(S.venue);
  const seats = s.rounds && S.venue === 'US' ? [dec().symbol, null, null, null, null, 'intel'] : [null, null, null, null, null, 'intel'];
  const idx = S.venue === 'US' ? 'SPY' : 'TASI';
  lb.innerHTML = `<span data-k="c">${coin(idx)}</span>` + seats.map((x, i) => `<span data-k="${i}">${x && x !== 'intel' ? coin(x, { badge: ' ' + halal() }) : x === 'intel' ? `<span class="coin empty">${t('مقعد الاستخبارات', 'intel seat')}</span>` : `<span class="coin empty">—</span>`}</span>`).join('') + `<span data-k="g" class="sm">${t('الجولة التالية (مسار شبح)', 'next round (ghost path)')}</span>`;
  let raf; const t0 = performance.now();
  const draw = now => {
    if (!cv.isConnected) { cancelAnimationFrame(raf); return; }
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const cs = getComputedStyle(document.documentElement); const acc = cs.getPropertyValue('--acc').trim(), ink = cs.getPropertyValue('--ink').trim(), line = cs.getPropertyValue('--line').trim();
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.32, Rg = Math.min(w, h) * 0.46, T = (now - t0) / 1000;
    const pos = seats.map((_, i) => [cx + R * Math.cos(-Math.PI / 2 + i * Math.PI / 3), cy + R * Math.sin(-Math.PI / 2 + i * Math.PI / 3)]);
    const gpos = seats.map((_, i) => [cx + Rg * Math.cos(-Math.PI / 2 + Math.PI / 6 + i * Math.PI / 3), cy + Rg * Math.sin(-Math.PI / 2 + Math.PI / 6 + i * Math.PI / 3)]);
    // background dust (deterministic)
    ctx.fillStyle = acc; for (let i = 0; i < 160; i++) { const a = (i * 137.5) % 360, r = ((i * 53) % 100) / 100 * Math.max(w, h) * 0.6; ctx.globalAlpha = 0.12; ctx.beginPath(); ctx.arc(cx + r * Math.cos(a), cy + r * Math.sin(a) * 0.7, 1.2, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // ghost path
    ctx.setLineDash([4, 5]); ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.beginPath(); gpos.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
    gpos.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.strokeStyle = line; ctx.stroke(); });
    // spokes
    pos.forEach((p, i) => { const on = seats[i] && seats[i] !== 'intel'; ctx.strokeStyle = acc; ctx.globalAlpha = on ? 0.9 : 0.25; ctx.lineWidth = on ? 1.6 : 1; ctx.shadowColor = acc; ctx.shadowBlur = on ? 12 : 0; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(...p); ctx.stroke();
      if (on) { const k = (T * 0.35) % 1; ctx.beginPath(); ctx.arc(cx + (p[0] - cx) * k, cy + (p[1] - cy) * k, 2.5, 0, 7); ctx.fillStyle = acc; ctx.fill(); } });
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    pos.forEach((p, i) => { const on = seats[i] && seats[i] !== 'intel'; ctx.beginPath(); ctx.arc(p[0], p[1], on ? 11 : 8, 0, 7); ctx.fillStyle = on ? acc : 'transparent'; ctx.fill(); ctx.strokeStyle = on ? acc : ink; ctx.globalAlpha = on ? 1 : 0.4; if (seats[i] === 'intel') ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; });
    ctx.beginPath(); ctx.arc(cx, cy, 16 + Math.sin(T * 2) * 1.5, 0, 7); ctx.strokeStyle = acc; ctx.lineWidth = 2; ctx.shadowColor = acc; ctx.shadowBlur = 18; ctx.stroke(); ctx.shadowBlur = 0;
    // labels
    lb.querySelectorAll('span[data-k]').forEach(el => { const k = el.dataset.k; let p = k === 'c' ? [cx, cy + 34] : k === 'g' ? [cx, cy + Rg + 16 > h - 10 ? h - 12 : cy + Rg + 16] : [pos[+k][0], pos[+k][1] + 24]; el.style.left = p[0] + 'px'; el.style.top = p[1] + 'px'; });
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);
}

/* ---------- Stocks round panel (§8) ---------- */
function stocksRound(big) {
  const s = sessionState(S.venue); const d = dec();
  const cells = Array.from({ length: s.total }, (_, i) => `<i class="${i === s.cur ? 'cur' : i < s.cur ? 'past' : ''}">${i + 1}</i>`).join('');
  const inUS = s.rounds && S.venue === 'US';
  const seat = i => i === 0 && inUS ? `<div class="seat in">${coin(d.symbol)}${halal(d.sharia.badge)}<span class="lbl">P/L ${NODATA()} · ${shadowTag()}</span><span class="lbl n">${t('وقف', 'stop')} ${d.stop_pct}%</span></div>`
    : i === 5 ? `<div class="seat intel"><span class="coin empty">— </span><span class="lbl">${t('مقعد الاستخبارات', 'intel seat')}</span><span class="lbl">${t('فارغ في الظل', 'empty in shadow')}</span></div>` : `<div class="seat">${coin(null)}</div>`;
  const status = s.rounds ? t('مفتوحة', 'open') : t('مغلقة', 'idle');
  const body = `<div class="row sb"><span class="big">${t('الجولة 3×20د', 'Round 3×20m')}</span>${chip(esc(t(s.stateAr, s.stateEn)), s.rounds ? 'acc' : 'dash')}${chip(status, s.rounds ? 'acc' : '')}${demoChip()}</div>
   <div class="sm" style="margin:4px 0">${t('شريط الجلسة العادية (محاذاة لافتتاح الجلسة)', 'regular-session bar (session-aligned)')} ${prop('A13', 'D-S6')}</div>
   <div class="cells" style="grid-template-columns:repeat(${s.total},1fr)">${cells}</div>
   <div class="sm" style="margin-top:4px">${s.rounds ? `${t('الجولة الحالية', 'current round')} <b class="n">#${s.cur + 1}</b> · <b class="n">${s.left}m</b> ${t('متبقية', 'left')} · ${t('الحد', 'max')} <bdi class="n">${s.total}</bdi>` : t('المحرك خامل — عدّ تنازلي للافتتاح التالي، لا جولة تعمل', 'engine idle — countdown to next open, no ticking round')}</div>
   <div class="seats6" style="margin-top:6px">${[0, 1, 2, 3, 4, 5].map(seat).join('')}</div>
   <div class="sm" style="margin-top:6px">${t('التالية (مسار شبح)', 'next (ghost path)')}</div><div class="seats6">${Array.from({ length: 6 }, () => '<div class="seat ghost"></div>').join('')}</div>
   ${big ? '' : `<div class="row" style="margin-top:6px"><a href="#rounds">${t('صفحة الجولة ←', 'Round page →')}</a></div>`}`;
  return panel({ num: '01', ar: 'الجولة', en: 'Round', tag: ['plan', own('A8')], src: '/council/stocks-rounds', body, cls: big ? 'span2' : '',
    tipDo: ['20 دقيقة في الجلسة العادية، حتى 6 أسهم معًا', '20 minutes in the regular session, up to 6 stocks together'], opens: ['صفحة الجولة', 'Round page'] });
}

function breadthTile() {
  return panel({ ar: 'اتساع السوق', en: 'Market breadth', tag: ['plan'], src: '/stocks/breadth', body: kv([[t('صاعدة / هابطة', 'advances / declines'), NODATA()], [t('قمم / قيعان جديدة', 'new highs / lows'), NODATA()], [t('٪ فوق متوسط 50 يومًا', '% above 50-day'), NODATA()]]) + `<div class="sticky-note">${t('سياق لـ Claude/Mistral، لا يفرض دخولًا.', 'Context for Claude/Mistral, never a forced entry.')}</div>`, tipDo: ['اتساع السوق', 'Market breadth'], opens: ['القطاعات', 'Sectors'] });
}
function crashGate() {
  return panel({ ar: 'بوابة الانهيار', en: 'Crash gate', tag: ['plan', prop('A13', 'D-S3')], src: '/stocks/breadth · /stocks/halts', body: kv([['SPY / TASI ' + t('من إغلاق أمس', 'vs prior close'), NODATA()], [t('هبوط 15 د', '15-min drop'), NODATA()], [t('قاطع رسمي', 'official breaker'), S.sim.breaker ? `<b class="warn">L1 ${t('(محاكاة)', '(sim)')}</b>` : NODATA()]]) + `<div class="quote"><div class="sm n">${prop('A13', 'D-S3')}</div>${t('الانهيار = SPY/TASI −2٪ من إغلاق أمس، أو −1.5٪ في 15 د، أو قاطع دائرة رسمي. الانهيار المؤكد يبيع كل شيء في ذلك السوق، بما فيه أسهم السلّم.', 'Crash = SPY/TASI −2% from yesterday close, OR −1.5% in 15 min, OR an official circuit breaker. A confirmed crash sells everything in that venue, ladder included.')}</div>`, tipDo: ['بوابة انهيار السوق', 'Market crash gate'], opens: ['الإيقافات', 'Halts'] });
}


/* ---------- Full venue pages: complete copy of the crypto page structure (A11 + owner 5 Dec), one per venue ---------- */
const TRIAL = () => t('تجربة (ظل) — بانتظار ربط سهم', 'Trial (shadow) — waiting for Sahm');
const missing = (ar, en) => `<div class="sticky-note">${t('ينقصه: ', 'Missing: ')}${t(ar, en)}</div>`;
const VENUE = {
  us: { code: 'US', idx: 'SPY', name: ['الأسهم الأمريكية', 'US stocks'], cur: 'USD', settle: 'T+1', tz: 'America/New_York', hours: '04:00–09:30 · 09:30–16:00 · 16:00–20:00 ET', regular: '09:30–16:00 ET', open: '09:30 ET', days: [1, 2, 3, 4, 5], rounds: US.rounds, liq: [[t('ADV (20 جلسة)', 'ADV (20 sessions)'), '≥ $20M'], [t('السبريد', 'spread'), '≤ 0.15%'], ['ATR×2', '≥ 0.8%']], macro: ['US CPI', 'FOMC', 'NFP'], filings: ['8-K', '10-Q', '10-K', 'Form 4'], breaker: true },
  tasi: { code: 'TASI', idx: 'TASI', name: ['الأسهم السعودية', 'Saudi stocks (Tadawul)'], cur: 'SAR', settle: 'T+2', tz: 'Asia/Riyadh', hours: '09:30–10:00 · 10:00–15:00 · 15:00–15:10 · 15:10–15:20', regular: '10:00–15:00', open: '10:00', days: [0, 1, 2, 3, 4], rounds: TASI.rounds, liq: [[t('ADV', 'ADV'), '≥ SAR 5M'], ['ATR×2', '≥ 0.8%']], macro: [t('التضخم السعودي', 'Saudi CPI')], filings: [t('إفصاحات تداول', 'Tadawul disclosures')], breaker: false },
};
function venueRound(V) {
  const cells = Array.from({ length: V.rounds }, (_, i) => `<i>${i + 1}</i>`).join('');
  const seats = [0, 1, 2, 3, 4, 5].map(i => i === 5 ? `<div class="seat intel"><span class="coin empty">—</span><span class="lbl">${t('مقعد الاستخبارات', 'intel seat')}</span></div>` : `<div class="seat">${coin(null)}<span class="lbl">${t('خانة', 'square')} ${i + 1}</span></div>`).join('');
  const body = `<div class="row sb"><span class="big">${t('الجولة 3×20د', 'Round 3×20m')}</span>${chip(TRIAL(), 'acc dash')}${chip(`<bdi class="n">${V.code}</bdi>`, '')}</div>
   <div class="sm" style="margin:4px 0">${t('شريط الجلسة العادية', 'regular-session bar')} <bdi class="n">${V.regular}</bdi> · ${t('حتى', 'up to')} <bdi class="n">${V.rounds}</bdi> ${t('جولة', 'rounds')} ${prop('A13', 'D-S6/D-S7')}</div>
   <div class="cells" style="grid-template-columns:repeat(${V.rounds},1fr)">${cells}</div>
   <div class="sm" style="margin-top:6px">${t('الجولة الحالية — 6 خانات', 'current round — 6 squares')}</div><div class="seats6">${seats}</div>
   <div class="sm" style="margin-top:6px">${t('التالية (مسار شبح)', 'next (ghost path)')}</div><div class="seats6">${Array.from({ length: 6 }, () => '<div class="seat ghost"></div>').join('')}</div>
   ${missing('الجولة الحالية ومرشحوها من محرك جولات الأسهم (/council/stocks-rounds) — غير موجودة في /api/data.', 'the current round and its candidates from the stocks round engine (/council/stocks-rounds) — not in /api/data.')}`;
  return panel({ num: '01', ar: 'نافذة الجولة / البلوك — ' + t(...V.name), en: 'Round / block window — ' + V.name[1], tag: ['sh', own('A8')], src: '/council/stocks-rounds (' + V.code + ')', demo: false, body, cls: 'span2',
    tipDo: ['20 دقيقة في الجلسة العادية لهذا السوق، حتى 6 أسهم معًا', '20 minutes in this venue\'s regular session, up to 6 stocks together'], opens: ['#rounds', '#rounds'] });
}
function venuePage(k) {
  const V = VENUE[k]; const d = dec();
  const P = (ar, en, src, body, extra = {}) => panel({ ar, en, tag: extra.tag || ['sh'], src, body, cls: extra.cls || '', demo: extra.demo, tipDo: extra.tipDo || [ar, en], opens: extra.opens || ['—', '—'] });
  const tiles = [['chart', 'الشارت والشموع', 'Chart'], ['rounds', 'الجولة', 'Round'], ['council', 'المجلس', 'Council'], ['partners', 'غرفة الشركاء', 'Partners room'], ['partners-chat', 'محادثة الشركاء', 'Partners chat'], ['suggestions', 'غرفة الاقتراحات', 'Suggestions'], ['events', 'سجل القرارات', 'Decision log'], ['hawk', 'عين الصقر', 'Hawk eye'], ['gaps', 'ماسح الفجوات', 'Gap scanner'], ['intel', 'الاستخبارات', 'Intel'], ['academy', 'الأكاديمية', 'Academy'], ['agents', 'الوكلاء ومهمة 5٪', 'Agents & 5%'], ['session', 'ساعة الجلسات', 'Session clock'], ['halal', 'الفحص الشرعي', 'Halal screen'], ['earnings', 'تقويم النتائج', 'Earnings'], ['filings', 'الإفصاحات', 'Filings'], ['sectors', 'القطاعات والمؤشرات', 'Sectors'], ['halts', 'الإيقافات', 'Halts'], ['settlement', 'التسوية والنقد', 'Settlement'], ['dividends', 'التوزيعات', 'Dividends'], ['macro', 'التقويم الاقتصادي', 'Macro'], ['options', 'الخيارات — عرض فقط', 'Options (read-only)'], ['raqeeb', 'الرقيب', 'Raqeeb'], ['registry', 'المفاتيح', 'Keys'], ['wiring', 'الأسلاك', 'Wiring'], ['master', 'زر التشغيل والبوابات', 'Master & gates']]
    .map(([r, ar, en]) => `<a class="tile" href="#${r}"><b>${esc(t(ar, en))}</b><small>#${r} · ${V.code}</small></a>`).join('');
  const week = `<div class="week">${['أحد|Sun', 'اثنين|Mon', 'ثلاثاء|Tue', 'أربعاء|Wed', 'خميس|Thu', 'جمعة|Fri', 'سبت|Sat'].map((x, i) => `<i class="${V.days.includes(i) ? 'on' : ''}">${esc(t(...x.split('|')))}</i>`).join('')}</div>`;
  return pageHead(V.name[0], V.name[1], k, chip(TRIAL(), 'acc dash')) +
   `<div class="ribbon-warn">${TRIAL()} · ${t('نسخة كاملة من هيكل صفحة الكريبتو لسوق', 'Full copy of the crypto page structure for')} <bdi class="n">${V.code}</bdi>. ${t('لا توجد بيانات أسهم حية ولا أوامر حقيقية — الموقع للقراءة فقط.', 'No live stock data and no real orders — the site is read-only.')}</div>
   <div class="hero" id="sgraph"><div class="hcap">${chip(t('الغراف — الجولة الحالية', 'graph — current round'), 'acc')}${chip(TRIAL(), 'dash')}</div><canvas></canvas><div class="lbls"></div></div>
   <h3 style="margin:14px 0 8px">${t('الأساسيات', 'Basics')}</h3>
   <div class="grid g2">${venueRound(V)}
    ${P('الجلسة — ' + V.code, 'Session — ' + V.code, t('ساعات منشورة', 'published hours'), kv([[t('المنطقة الزمنية', 'time zone'), `<bdi class="n">${V.tz}</bdi>`], [t('الساعات', 'hours'), `<bdi class="n">${V.hours}</bdi>`], [t('أول جولة', 'first round'), `<bdi class="n">${V.open}</bdi>`]]) + week + `<div class="sm">${t('الجولات في الجلسة العادية فقط؛ ما قبل/بعد الجلسة والمزادات مراقبة فقط (A13 D-S11).', 'Rounds in the regular session only; pre/after and auctions are watch-only (A13 D-S11).')}</div>`, { demo: false, tag: ['sh', prop('A13', 'D-S11')] })}
    ${P('الخانات الست', 'The six squares', '/council/stocks-rounds', missing('رموز الخانات الست وحالتها لسوق ' + V.code + '.', 'the six square symbols and status for ' + V.code + '.'), { cls: 'span2' })}
    ${P('درجات ثقة الشركاء مقابل 65', 'Partner confidence vs 65', 'partners_room (stocks)', `<div class="sticky-note">${t('الشارت (ChatGPT) والتدفقات (Claude) والرياضيات (G)، أوزان متساوية، المتوسط ≥65 = دخول (A16).', 'Chart (ChatGPT), flows (Claude), math (G), equal weights, average ≥65 = enter (A16).')}</div>`)}
    ${P('فحوص الشارت +2/+7/+12', 'Chart checks +2/+7/+12', 'regular-session bars', `<div class="sticky-note">${t('2 من 3 على أشرطة الجلسة العادية فقط؛ ما قبل الافتتاح «خارج الجلسة».', '2 of 3 on regular-session bars only; pre-market is «off-session».')}</div>`)}
    ${P('الصفقات والربح/الخسارة — ' + V.cur, 'Trades & P/L — ' + V.cur, '/stocks/trades', `<div class="sticky-note">${t('دفتر', 'Ledger')} <bdi class="n">${V.cur}</bdi> ${t('منفصل؛ لا يُخلط مع الكريبتو ولا مع السوق الآخر.', 'is separate; never mixed with crypto or the other venue.')}</div>`)}
    ${P('بوابة الانهيار — ' + V.idx, 'Crash gate — ' + V.idx, '/stocks/breadth', `<div class="sticky-note">${t('الانهيار = ', 'Crash = ')}<bdi class="n">${V.idx}</bdi> ${t('−2٪ من إغلاق أمس، أو −1.5٪ في 15 د، أو قاطع رسمي (A13 D-S3).', '−2% from prior close, or −1.5% in 15 min, or an official breaker (A13 D-S3).')}</div>`, { tag: ['sh', prop('A13', 'D-S3')] })}
    ${SH.missionRing(M)}
    ${SH.gatesPanel(M)}
    ${SH.oldPlannerTile()}
   </div>
   <h3 style="margin:18px 0 8px">${t('الشارت', 'Chart')}</h3>
   <div class="grid g2">
    ${P('الشارت والشموع — ' + V.code, 'Chart & candles — ' + V.code, '/stocks/bars', `<div class="sticky-note">${t('شموع 1m/5m/15m/1h/يومي، نافذة دراسة 10/20/30 جلسة، علامات دخول/وقف −3٪/هدف/سلّم. بوابة السوق: ', 'Candles 1m/5m/15m/1h/daily, study window 10/20/30 sessions, entry / −3% stop / target / ladder marks. Market gate: ')}<bdi class="n">${V.idx}</bdi></div>`, { cls: 'span2' })}
    ${P('القراءة الرياضية', 'Math reading', 'math_reading (A9/A12)', `<div class="sticky-note">${t('فلتر فقط: قد تحجب اسمًا ضعيفًا، لا تفرض دخولًا ولا ترخّي وقف −3٪.', 'Filter only: may block a weak name, never forces entry or loosens the −3% stop.')}</div>`, { tag: ['sh', own('A9')] })}
    ${P('عتبات السيولة — ' + V.code, 'Liquidity thresholds — ' + V.code, 'OWNER_DECISIONS A13 D-S9', kv(V.liq.map(x => [x[0], n(x[1])])), { demo: false, tag: [prop('A13', 'D-S9')] })}
   </div>
   <h3 style="margin:18px 0 8px">${t('الغرف', 'Rooms')}</h3>
   <div class="grid g2">${SH.councilPanel(M)}${SH.partnersPanel(M)}
    ${P('غرفة الاقتراحات', 'Suggestions room', '/council/status', `<div class="sticky-note">${t('نوافذ 6 س من 00:00 الرياض؛ آخر 10 د لا دخول ولا جولة جديدة داخل الجلسة.', '6h windows from 00:00 Riyadh; last 10 min no entries and no new round inside the session.')}</div>`)}
    ${P('محادثة الشركاء', 'Partners chat', '#partners-chat', `<a class="tile" href="#partners-chat"><b>${t('افتح محادثة الشركاء', 'Open partners chat')}</b><small>#partners-chat</small></a>`, { demo: false, tag: ['plan'] })}
   </div>
   <h3 style="margin:18px 0 8px">${t('الأكاديمية والوكلاء', 'Academy & agents')}</h3>
   <div class="grid g2">
    ${P('الأكاديمية — منهج الأسهم', 'Academy — stocks curriculum', '/council/academy', `<ul class="l"><li>${t('منهج الأسهم', 'stocks curriculum')}</li><li>${t('دروس الفحص الشرعي', 'Sharia screen lessons')}</li><li>${t('دروس الجلسات والتسوية', 'sessions & settlement lessons')} (<bdi class="n">${V.settle}</bdi>)</li></ul><div class="sticky-note">${t('درجات تنبؤ الكريبتو لا تُنسخ للأسهم.', 'Crypto prediction grades are not copied to stocks.')}</div><a href="#academy">${t('الأكاديمية ←', 'Academy →')}</a>`, { demo: false, tag: ['plan'] })}
    ${P('الوكلاء ومهمة 5٪', 'Agents & 5% mission', 'stocks day-book', `<div class="sticky-note">${t('درجات الأسهم منفصلة عن الكريبتو. هدف الأسهم غير محدد بعد (A15).', 'Stocks scores are separate from crypto. Stocks profit target not set yet (A15).')}</div>`)}
   </div>
   <h3 style="margin:18px 0 8px">${t('خاص بالأسهم', 'Stocks-only')}</h3>
   <div class="grid g2">
    ${P('الفحص الشرعي', 'Halal screen', '/stocks/sharia', `<div class="sticky-note">${t('نسب أيوفي: دين بفائدة <30٪، نقد بفائدة <30٪، دخل غير حلال <5٪. نقص البيانات = لا ترشيح (A13 D-S1).', 'AAOIFI ratios: interest debt <30%, interest cash <30%, non-halal income <5%. Missing data = cannot be nominated (A13 D-S1).')}</div>`, { tag: ['sh', prop('A13', 'D-S1')] })}
    ${P('تقويم النتائج', 'Earnings', '/stocks/earnings', `<div class="sticky-note">${t('لا دخول قبل النتائج بـ 24 ساعة.', 'No entry 24h before earnings.')}</div>`)}
    ${P('الإفصاحات', 'Filings', k === 'us' ? 'SEC EDGAR' : 'Tadawul', `<div class="row">${V.filings.map(x => chip(esc(x), 'dash')).join('')}</div>`)}
    ${P('القطاعات والاتساع — ' + V.idx, 'Sectors & breadth — ' + V.idx, '/stocks/breadth', `<div class="sticky-note">${t('العقود الآجلة للمؤشرات لا تُعرض (A13 D-S10).', 'Index futures are not shown (A13 D-S10).')}</div>`)}
    ${P(V.breaker ? 'الإيقافات و LULD والقواطع' : 'الإيقافات وحدود التذبذب', V.breaker ? 'Halts, LULD & breakers' : 'Halts & fluctuation limits', '/stocks/halts', `<div class="sticky-note">${V.breaker ? t('القاطع الرسمي يمنع الدخول الجديد.', 'An official breaker blocks new entries.') : t('حدود تداول الرسمية كما ينشرها السوق.', 'Official Tadawul limits as published.')}</div>`)}
    ${P('التسوية والنقد — ' + V.cur, 'Settlement & cash — ' + V.cur, '/stocks/settlement', kv([[t('دورة التسوية', 'settlement cycle'), n(V.settle)]]) + `<div class="sticky-note">${t('حساب نقدي فقط؛ لا هامش ولا اقتراض ولا فائدة. لا تُعرض أرصدة.', 'Cash account only; no margin, borrowing or interest. No balances shown.')}</div>`, { tag: ['sh', prop('A13', 'D-S4')] })}
    ${P('التوزيعات', 'Dividends', '/stocks/dividends', `<div class="sticky-note">${t('يوم الاستحقاق = تحذير فقط (A13 بند 16).', 'Ex-dividend day = warning only (A13 item 16).')}</div>`)}
    ${P('التقويم الاقتصادي', 'Macro calendar', '/stocks/macro', `<div class="row">${V.macro.map(x => chip(esc(x), 'dash')).join('')}</div><div class="sticky-note">${t('خمول 15 د قبل و10 د بعد (A13 D-S5).', 'Idle 15 min before, 10 after (A13 D-S5).')}</div>`, { tag: ['sh', prop('A13', 'D-S5')] })}
   </div>
   <h3 style="margin:18px 0 8px">${t('كل صفحات', 'All pages for')} <bdi class="n">${V.code}</bdi></h3><div class="tiles">${tiles}<a class="tile stk" href="#${k === 'us' ? 'tasi' : 'us'}"><b>${esc(t(...VENUE[k === 'us' ? 'tasi' : 'us'].name))}</b><small>#${k === 'us' ? 'tasi' : 'us'}</small></a><a class="tile stk" href="#crypto"><b>${t('كريبتو', 'Crypto')}</b><small>#crypto</small></a></div>`;
}

export const STOCK_PAGES = {
  us: { ar: 'الأسهم الأمريكية', en: 'US stocks', group: 1, tag: 'sh', render: () => venuePage('us') },
  tasi: { ar: 'الأسهم السعودية', en: 'Saudi stocks (Tadawul)', group: 1, tag: 'sh', render: () => venuePage('tasi') },
  home: {
    ar: 'الرئيسية / السوق', en: 'Home / market', group: 1,
    render() {
      const tiles = Object.entries(STOCK_PAGES).filter(([k]) => k !== 'home').map(([k, p]) => `<a class="tile" href="#${k}"><b>${esc(t(p.ar, p.en))}</b><small>#${k}</small>${tag(p.tag || 'plan')}</a>`).join('');
      const sahm = panel({ ar: 'وسيط سهم', en: 'Sahm status', tag: ['plan', own('A13', 'D-S2')], src: '#registry', demo: false, body: kv([[t('سهم', 'Sahm'), t('غير موصول', 'not connected')], [t('وسيط أمريكا', 'US broker'), t('سهم (A13) · غير موصول', 'Sahm (A13) · not connected')]]) + `<div class="sticky-note">${t('سهم هو الوسيط ومصدر البيانات الأساسي لأمريكا وتداول؛ يُربط عند بدء الأسهم بعد استقرار الكريبتو. الأسماء فقط، لا مفاتيح ولا أرصدة.', 'Sahm is the primary broker and data source for US and Tadawul; connected when stocks start, after crypto is stable. Names only, no keys or balances.')}</div>`, tipDo: ['حالة اتصال الوسيط', 'Broker connection state'], opens: ['المفاتيح', 'Keys'] });
      return `<div class="hero" id="sgraph"><div class="hcap">${chip(t('الغراف — الجولة الحالية', 'graph — current round'), 'acc')}${demoChip()}</div><canvas></canvas><div class="lbls"></div></div>
       ${pageHead('الرئيسية / السوق — الأسهم', 'Home / market — stocks', 'home', tag('plan'))}
       <div class="grid">${SH.tradesCard(M)}${stocksRound(false)}${breadthTile()}${crashGate()}${SH.missionRing(M)}${SH.oldPlannerTile()}${sahm}${SH.gatesPanel(M)}</div>
       <h3 style="margin:18px 0 8px">${t('كل صفحات الأسهم', 'All stocks pages')}</h3><div class="tiles"><a class="tile stk" href="#crypto"><b>${t('كريبتو ←', '← Crypto')}</b><small>#home</small></a>${tiles}</div>`;
    },
  },
  chart: {
    ar: 'الشارت والشموع', en: 'Chart & candles', group: 1,
    render() {
      const d = dec(); const mr = d.math_reading;
      return pageHead('الشارت والشموع', 'Chart & candles', 'chart', tag('plan')) + `<div class="grid g2">
       ${panel({ ar: 'الشارت', en: 'Chart', tag: ['plan'], src: '/stocks/bars (Sahm, A13)', cls: 'span2', body: `<div class="row sb">${coin(d.symbol, { badge: ' ' + halal(d.sharia.badge) })}<div class="seg">${['1m', '5m', '15m', '1h', t('يومي', 'daily')].map((x, i) => `<button class="${i === 1 ? 'on' : ''}" data-seg="tf">${x}</button>`).join('')}</div><div class="seg">${[10, 20, 30].map((x, i) => `<button class="${i === 0 ? 'on' : ''}" data-seg="range">${x} ${t('جلسة', 'sess.')}</button>`).join('')}</div></div>
         <div class="nodata" style="height:250px;display:flex;align-items:center;justify-content:center;margin:8px 0;flex-direction:column;gap:6px">${NODATA()}<span class="sm">${t('شموع الجلسة العادية؛ ما قبل/بعد الجلسة مظلّل ومعلّم «خارج الجلسة»', 'regular-session candles; pre/after shaded and tagged «off-session»')}</span></div>
         <div class="row">${chip(t('دخول', 'entry'), 'acc')}${chip(t('وقف −3٪', 'stop −3%'), 'red')}${chip(t('هدف', 'target') + ` <bdi class="n">+${d.expected_move.target_pct}%</bdi>`, 'grn')}${chip(t('سلّم', 'ladder'), 'dash')}${chip(t('دعم/مقاومة', 'support/resistance'), 'dash')}</div>`, tipDo: ['شموع السهم المختار', 'Candles of the selected stock'], opens: ['—', '—'] })}
       ${panel({ ar: 'اختبارات الشارت', en: 'Chart tests', tag: ['plan'], src: 'regular-session bars', body: `<div class="dots3">${d.chart_tests.map(c => `<span><i class="${c.pass ? 'ok' : 'no'}"></i>${c.t}</span>`).join('')}<b class="mid">${d.chart_pass} ✓</b></div><div class="sticky-note">${t('أشرطة ما قبل الافتتاح «خارج الجلسة» ولا تُحسب اختبارًا ناجحًا. ChatGPT يستلم أرقامًا فقط (M2).', 'Pre-market prints are «off-session» and do not count as a passed test. ChatGPT gets numbers only (M2).')}</div>`, tipDo: ['3 اختبارات بالكود', '3 code tests'], opens: ['—', '—'] })}
       ${panel({ ar: 'شريط القراءة الرياضية', en: 'Math-reading strip', tag: ['plan', own('A9'), own('A12')], src: 'math_reading (stock bars + SPY/TASI)', body: SH.mathReadingBlock(M) + `<div class="sticky-note">${t('الوقف المقترح لا يكون أوسع من 3٪. على الأسهم المدخلات أشرطة السهم والمؤشر النقدي (SPY أو TASI) بدل BTC، أشرطة الجلسة العادية فقط.', 'Suggested stop never wider than 3%. On stocks the inputs are stock bars and the cash index (SPY or TASI) instead of BTC, regular-session bars only.')}</div>`, tipDo: ['قراءة G الرياضية (فلتر فقط)', "G's math reading (filter only)"], opens: ['—', '—'] })}
       ${panel({ ar: 'بوابة السوق', en: 'Market gate', tag: ['plan'], src: 'SPY / TASI', body: kv([['SPY', NODATA()], ['TASI', NODATA()]]), tipDo: ['المؤشر النقدي كبوابة', 'Cash index as gate'], opens: ['—', '—'] })}
      </div>`;
    },
  },
  events: { ar: 'سجل القرارات', en: 'Decision log', group: 1, render: () => SH.eventsPage(M) },
  hawk: {
    ar: 'عين الصقر', en: 'Hawk eye', group: 1,
    render: () => pageHead('عين الصقر', 'Hawk eye', 'hawk', tag('plan')) + `<div class="grid g2">${panel({ ar: 'أعلى 20 متحركًا', en: 'Top 20 movers', tag: ['plan'], src: '/stocks/quotes', cls: 'span2', body: table(['#', t('السهم', 'stock'), t('الجلسة/يوم %', 'session/1d %'), 'RVOL', t('فجوة %', 'gap %'), t('القطاع', 'sector'), t('حلال', 'halal'), t('إيقاف؟', 'halt?'), t('نتائج', 'earnings'), t('بيع على المكشوف', 'short interest'), t('المحللون', 'analysts')], []) + `<div class="row" style="margin-top:6px"><button class="locked" disabled>${t('أرسل للمرشحين', 'Send to candidates')}</button><span class="sm">${t('في الجلسة العادية فقط · صف ← #chart', 'regular hours only · row → #chart')}</span></div><div class="sticky-note">${t('البيع على المكشوف وإجماع المحللين: «معلومات فقط — ليست توصية ولا أمر بيع على المكشوف». لا زر بيع على المكشوف.', 'Short interest & analyst consensus: «information only — not a recommendation and not a short order». No short button.')}</div>`, tipDo: ['مسح سريع لمتحركي السوق النشط', 'Quick scan of active-venue movers'], opens: ['الشارت', 'Chart'] })}
      ${panel({ ar: 'عتبات السيولة', en: 'Liquidity thresholds', tag: [prop('A13', 'D-S9')], src: 'OWNER_DECISIONS A13', demo: false, body: kv([[t('أمريكا ADV', 'US ADV'), n('≥ $20M')], [t('السبريد', 'spread'), n('≤ 0.15%')], [t('تاسي ADV', 'TASI ADV'), n('≥ SAR 5M')], ['ATR×2', n('≥ 0.8%')]]), tipDo: ['عتبات السيولة المقترحة (تنتظر تأكيد المالك)', 'Proposed liquidity thresholds (waiting for owner confirmation)'], opens: ['—', '—'] })}</div>`,
  },
  gaps: {
    ar: 'ماسح الفجوات', en: 'Gap scanner', group: 2,
    render() {
      const ex = DEMO.stocks.bus[0]; const s = sessionState(S.venue); const regular = s.rounds;
      const row = [coin(ex.symbol), halal(), n('+' + ex.payload.gap_pct + '%'), n(ex.payload.session), n(ex.payload.rvol), NODATA(), '—', '—', '—'];
      return pageHead('ماسح الفجوات', 'Gap scanner & pre-market movers', 'gaps', tag('plan')) + `<div class="grid g2">
       ${panel({ ar: 'أكبر الفجوات + أعلى الحجم قبل الافتتاح', en: 'Largest gaps + top pre-market volume', tag: ['plan'], src: '/stocks/gaps', cls: 'span2', body: table([t('السهم', 'stock'), t('حلال', 'halal'), t('فجوة %', 'gap %'), t('الجلسة', 'session'), 'RVOL', t('القطاع', 'sector'), t('إيقاف', 'halt'), t('نتائج', 'earnings'), t('سبب الحجب', 'block reason')], [row]) +
         `<div class="row" style="margin-top:8px">${regular ? `<button class="pri" data-act="pulse-intel">${t('أرسل للمرشحين', 'Send to candidates')}</button>` : `<button class="locked" disabled>${t('مراقبة فقط — الدخول بعد الافتتاح', 'watch only — entries after the open')}</button>`}<span class="sm">${t('تنبيه ← #chart', 'alert → #chart')}</span></div>
         <div class="sticky-note">${t('الصف من مثال الخريطة (Ex1 gap signal، بيانات عرض). القاطع الرسمي يمسح دخولات الفجوات؛ إيقاف السهم يزيله من المرشحين ويظهر في #halts.', 'Row from the map example (Ex1 gap signal, demo). An official breaker clears new gap entries; a name halt removes the row and lists it under #halts.')}</div>`, tipDo: ['مكافئ دفتر الانفجار على الأسهم', 'The stocks equivalent of the explosion book'], opens: ['الشارت · صيد الفجوات', 'Chart · gaps emergency'] })}
       ${panel({ ar: 'عدّاد صفقات الصفحة', en: 'Page trade counter', tag: ['sh'], src: 'Row 2', body: `<div class="sm">${t('لا صفقات', 'no trades')}</div>${shadowTag()}`, tipDo: ['صفقات الفجوات (ظل)', 'Gap trades (shadow)'], opens: ['—', '—'] })}
       ${panel({ ar: 'صيد الفجوات — تجربة ظل', en: 'Gaps emergency', tag: ['plan'], src: '#gaps/emergency', demo: false, body: `<a class="tile" href="#gaps/emergency"><b>${t('افتح صيد الفجوات', 'Open gaps emergency')}</b><small>#gaps/emergency</small></a>`, tipDo: ['مسار الظل للفجوات', 'Shadow path for gaps'], opens: ['صيد الفجوات', 'Gaps emergency'] })}</div>`;
    },
  },
  'gaps/emergency': {
    ar: 'صيد الفجوات — تجربة ظل', en: 'Gaps emergency (shadow)', group: 2,
    render() {
      const E = DEMO.stocks.gaps_emergency; const pos = E.positions[0];
      const strip = `<div class="cells" style="grid-template-columns:repeat(10,1fr)">${Array.from({ length: 10 }, (_, i) => { const r = E.rounds.find(x => x.n === i + 1); return `<i class="${r ? (r.chart ? 'ok' : 'no') : (i >= 4 ? 'em' : '')}">${r ? r.conf : (i >= 4 ? '·' : '')}</i>`; }).join('')}</div>`;
      const proposed = [t('حلقة القياس: فجوة مفتوحة أو إفصاح رسمي جديد + حجم غير عادي، فحص كل دقيقة حتى 10 د، الدخول بثقة ≥70 ثابتة أو صاعدة + آخر فحص شارت ناجح + 2 من 3 شركاء + لا حجب', 'loop: open gap or fresh official filing + unusual volume, one check per minute up to 10 min, entry at confidence ≥70 held or rising + latest chart check passes + 2 of 3 partners + no block'), t('وقف −3٪ (لا أوسع — A13 بند 14)', '−3% stop (no wider — A13 item 14)'), t('الجلسة العادية فقط', 'regular hours only'), t('لا مبيت — كل شيء يُغلق قبل نهاية الجلسة، السلّم ضمنًا (A13 بند 15)', 'no overnight — everything closes before session end, ladder included (A13 item 15)'), t('حجب عند نقص بيانات الشريعة/الإيقاف/النتائج (fail-closed)', 'fail-closed on missing sharia/halt/earnings data'), t('حدود الحجم IDEA-11 كقالب عرض للظل', 'IDEA-11 size caps as a display template for this shadow book')];
      return pageHead('صيد الفجوات — تجربة ظل', 'Gaps emergency (shadow)', 'gaps/emergency', tag('plan')) + ribbonShadow() + `<div class="grid g2">
       ${panel({ num: 'B', ar: 'المرحلة', en: 'Stage', tag: ['plan'], src: 'STOCKS_GAPS_MODE=shadow', body: `<div class="row sb"><span class="big">${esc(E.stage_ar)}</span>${chip(esc(E.stage), 'acc')}</div><div class="row" style="margin:6px 0">${['هدوء|calm', 'مراقبة|watch', 'تجهيز|prepare', 'دخول|enter'].map(x => chip(esc(t(...x.split('|'))), x.startsWith(E.stage_ar) ? 'solid' : '')).join('')}</div>${kv([[t('الزناد', 'trigger'), `<bdi class="n">${esc(E.trigger.event)} · ${esc(E.trigger.reason)}</bdi>`], [t('السهم', 'stock'), coin(E.trigger.symbol)], [t('الفجوة', 'gap'), n('+' + E.trigger.gap_pct + '%')]])}`, tipDo: ['مرحلة صيد الفجوات', 'Gaps emergency stage'], opens: ['—', '—'] })}
       ${panel({ num: 'C', ar: 'توزيع المهام', en: 'Jobs split', tag: ['plan'], src: 'jobs', body: kv([[t('السيولة (Claude)', 'liquidity (Claude)'), proxy() + ' ' + esc(E.jobs.liquidity.verdict)], [t('الاستخبارات (G/Grok)', 'intel (G/Grok)'), proxy() + ' <bdi class="n">' + esc(E.jobs.intel.tags.join(',')) + '</bdi>'], [t('الشموع', 'candles'), 'code · ok'], [t('الشارت (ChatGPT)', 'chart (ChatGPT)'), proxy() + ' pass']]), tipDo: ['أربع مهام', 'Four jobs'], opens: ['—', '—'] })}
       ${panel({ num: 'D', ar: 'جولات القياس', en: 'Measuring rounds', tag: ['plan'], src: 'rounds[]', body: strip, tipDo: ['شريط 10 خلايا', '10-cell strip'], opens: ['—', '—'] })}
       ${panel({ num: 'E', ar: 'القرار', en: 'Decision', tag: ['plan'], src: 'decision', body: kv([[t('الإجراء', 'action'), `<bdi class="n">${esc(E.decision.action)}</bdi>`], [t('الشركاء', 'partners'), n(`buy ${E.decision.partners.buy} / skip ${E.decision.partners.skip}`)]]), tipDo: ['قرار الحالة', 'Case decision'], opens: ['—', '—'] })}
       ${panel({ num: 'F', ar: 'المراكز الورقية', en: 'Paper positions', tag: ['plan'], src: 'positions[]', body: table([t('السهم', 'stock'), t('الدخول', 'entry'), t('الوقف', 'stop'), t('ساعات متبقية في الجلسة', 'hours left in session'), t('مخاطرة %', 'risk %')], [[coin(pos.symbol), n(pos.entry), n(pos.stop_pct + '%'), n(pos.hours_left_session), n(pos.risk_pct_wallet)]]) + `<div class="sm">${t('إجمالي المخاطر', 'total open risk')} <b class="n">${E.total_open_risk_pct}%</b> · ${chip(t('من IDEA-11 — للظل فقط', 'from IDEA-11 — shadow only'), 'dash')}</div>`, tipDo: ['حتى 3 مراكز ورقية', 'Up to 3 paper positions'], opens: ['—', '—'] })}
       ${panel({ num: 'G', ar: 'شرط الترقية', en: 'Promotion gate', tag: ['plan'], src: 'gate', body: `<div class="row">${['≥200 shadow trades', '≥60 days', 'quality chips'].map(g => chip('✕ <bdi class="n">' + g + '</bdi>', 'red dash')).join('')}</div><div class="sticky-note">${t('عند اجتياز الكل: «نجح الشرط — يحتاج «شغّل» من عبدالله». لا زر تشغيل حي أبدًا.', 'When all pass: «passed — needs «شغّل» from Abdullah». Never a go-live button.')}</div>`, tipDo: ['شروط الترقية', 'Promotion checks'], opens: ['—', '—'] })}
       ${panel({ num: 'H', ar: 'قواعد الأسهم الافتراضية', en: 'Default stocks rules', tag: [need()], src: 'A13', demo: false, body: `<ul class="l"><li>${t('وقف −3٪، لا أوسع', '−3% stop, no wider')} ${prop('A13', '14')}</li><li>${t('لا مبيت، السلّم ضمنًا', 'no overnight, ladder included')} ${prop('A13', '15')}</li></ul><div class="sticky-note">${t('القائمة تبدأ شبه فارغة — لا قاعدة طوارئ أسهم معتمدة غير ما سبق.', 'Starts almost empty — no stocks emergency rule approved beyond the above.')}</div>`, tipDo: ['القواعد الافتراضية التي تنتظر تأكيد المالك', 'Default rules waiting for the owner to confirm'], opens: ['—', '—'] })}
       ${panel({ num: 'H', ar: 'القواعد المقترحة', en: 'Proposed rules', tag: [`<span class="chip amb">${t('مقترح — قيد القياس', 'proposed — being measured')}</span>`], src: 'STOCKS_MAP_G.md §14', demo: false, body: `<ol class="l">${proposed.map(x => `<li>${x}</li>`).join('')}</ol>`, tipDo: ['قواعد في الظل للقياس', 'Shadow rules being measured'], opens: ['—', '—'] })}
       ${panel({ num: 'I', ar: 'المراجعات', en: 'Reviews', tag: ['plan'], src: 'reviews', body: drawerBtn('JSON', 'stocks gaps emergency (demo)', jsonPre(E)), tipDo: ['آخر 20 مراجعة', 'Last 20 reviews'], opens: ['JSON', 'JSON'] })}
      </div>`;
    },
  },
  intel: {
    ar: 'الاستخبارات', en: 'Intel', group: 1,
    render: () => pageHead('الاستخبارات', 'Intel', 'intel', tag('plan')) + `<div class="grid g2">${panel({ ar: 'الأخبار والإفصاحات والنتائج', en: 'News, filings, earnings', tag: ['plan'], src: '/council/stocks-intel', cls: 'span2', body: table([t('الوقت', 'time'), t('المصدر', 'source'), t('العنوان', 'title'), t('الرمز', 'ticker'), t('صحة المصدر', 'source health'), t('العمر', 'age'), t('الرابط الرسمي', 'official link')], []) + `<div class="row" style="margin-top:6px">${['SEC', 'Form 4', t('إعلانات تداول', 'Tadawul announcements'), t('عناوين النتائج', 'earnings headlines'), t('الاقتصاد الكلي', 'macro'), t('أخبار السوق العامة', 'public market news')].map(x => chip(esc(x), 'dash')).join('')}</div>`, tipDo: ['قائمة الاستخبارات للأسهم', 'Stocks intel list'], opens: ['الرمز', 'Ticker'] })}
      ${panel({ ar: 'مقعد الاستخبارات', en: 'Intel seat', tag: ['plan', own('A7'), prop('A13', 'D-S8')], src: 'A7 · A13', demo: false, body: `<ul class="l"><li>${t('1 محجوز، 1→2 بعد 4 انتصارات استخبارات متتالية بلا حد أدنى لعدد الصفقات؛ يعود إلى 1 بعد خسارتين.', '1 reserved, 1→2 after 4 intel wins in a row, no trade-count minimum; back to 1 after 2 intel losses.')}</li><li>${t('الحداثة: 45 د للخبر العاجل؛ 24 س للإفصاحات مع حركة ≤5٪.', 'Freshness: 45 min for urgent news; 24h for filings with move ≤5%.')}</li><li>${t('مع ROUNDS_LLM=0 المقعد فارغ في الظل.', 'With ROUNDS_LLM=0 the seat stays empty in shadow.')}</li></ul>`, tipDo: ['قاعدة مقعد الاستخبارات', 'Intel seat rule'], opens: ['—', '—'] })}
      ${panel({ ar: 'صحة المصادر', en: 'Source health', tag: ['plan'], src: 'SEC EDGAR (key-less) · Tadawul/Sahm', body: kv([['SEC EDGAR', NODATA()], [t('إعلانات تداول', 'Tadawul announcements'), NODATA()], [t('النتائج', 'earnings'), NODATA()]]) + `<div class="sticky-note">${t('أرقام 4/13 للكريبتو لا تُعاد هنا.', 'The crypto 4/13 figure is not reused here.')}</div>`, tipDo: ['صحة مصادر الاستخبارات', 'Intel source health'], opens: ['—', '—'] })}</div>`,
  },
  council: { ar: 'المجلس', en: 'Council', group: 3, render: () => pageHead('المجلس', 'Council', 'council', tag('plan')) + `<div class="grid g2">${SH.councilPanel(M, true)}${panel({ ar: 'الميزانية المشتركة', en: 'Shared budget', tag: ['plan'], src: 'COUNCIL_DAILY_CAP=350', body: kv([[t('المتبقي من 350', 'left of 350'), NODATA()], [t('تقسيم كريبتو / أسهم', 'crypto / stocks split'), NODATA()]]) + `<div class="sticky-note">${t('دفتر واحد ليوم الرياض مع تقسيم حسب السوق حتى لا يأكل جانب حصة الآخر بصمت.', 'One Riyadh-day ledger split by market so one side cannot silently eat the other side’s 350.')}</div>`, tipDo: ['حصة الاستدعاءات', 'Call cap'], opens: ['الرقيب', 'Raqeeb'] })}</div>` },
  partners: { ar: 'غرفة الشركاء', en: 'Partners room', group: 3, render: () => pageHead('غرفة الشركاء', 'Partners room', 'partners', tag('plan') + own('A10')) + `<div class="grid g2">${SH.partnersPanel(M)}${panel({ ar: 'القراءة الرياضية', en: 'Math reading', tag: ['plan', own('A9')], src: 'math_reading', body: SH.mathReadingBlock(M) + `<div class="sticky-note">${t('1-1 ← الدرجة الرياضية كفاصل. قد تحجب اسمًا ضعيفًا أو تخفض الثقة؛ لا تفرض دخولًا ولا ترخّي وقف −3٪.', '1-1 → math score as tie-break. May block a weak name or lower confidence; never forces entry or loosens the −3% stop.')}</div>`, tipDo: ['سبب رياضي', 'Math reason'], opens: ['—', '—'] })}${panel({ ar: 'محادثة الشركاء', en: 'Partners chat', tag: ['plan'], src: '#partners-chat', demo: false, body: `<a class="tile" href="#partners-chat"><b>${t('افتح محادثة الشركاء', 'Open partners chat')}</b><small>#partners-chat</small></a>`, tipDo: ['الدردشة الرباعية', '4-way chat'], opens: ['محادثة الشركاء', 'Partners chat'] })}</div>` },
  'partners-chat': { ar: 'محادثة الشركاء', en: 'Partners chat', group: 3, render: () => SH.chatPage(M) },
  suggestions: { ar: 'غرفة الاقتراحات', en: 'Suggestions room', group: 3, render: () => SH.suggestionsPage(M) },
  rounds: {
    ar: 'الجولة', en: 'Round', group: 1,
    render() {
      const rules = [
        t('الجولة = 20 دقيقة تداول في الجلسة العادية للسوق المختار؛ حتى 6 أسهم تدخل مرة واحدة؛ التالية تُختار أثناء الحالية.', 'Round = 20 minutes in the regular session of the selected venue; up to 6 stocks enter at once; next picked during the current one.'),
        t('سهم واحد على الأقل من استخبارات Grok، يرتفع إلى 2 بعد 4 انتصارات متتالية (A7).', 'At least 1 from Grok intel, rising to 2 after 4 wins in a row (A7).'),
        t('وقف −3٪ على كل سهم ويخرج فورًا؛ لا وقف أوسع (A13 بند 14).', '−3% stop on each stock, exits at once; no wider stop (A13 item 14).') + ' ' + prop('A13', '14'),
        t('نهاية الجولة: يُباع كل شيء إلا أسهم السلّم (A8).', 'Round end: all sell except ladder names (A8).'),
        t('لا مبيت: كل شيء يُغلق قبل نهاية الجلسة، السلّم ضمنًا (A13 بند 15).', 'No overnight: everything closes before the session ends, ladder included (A13 item 15).') + ' ' + prop('A13', '15'),
        t('الجولة الأولى عند افتتاح الجلسة العادية (09:30 ET / 10:00 الرياض) ثم كل 20 د (A13 D-S6).', 'First round at the regular open (09:30 ET / 10:00 Riyadh), then every 20 min (A13 D-S6).') + ' ' + prop('A13', 'D-S6'),
        t('لا جولة جديدة إذا بقي أقل من 20 د على الإغلاق (A13 D-S7) — أمريكا ≤19 جولة، تاسي ≤15.', 'No new round with <20 min to close (A13 D-S7) — US ≤19 rounds, TASI ≤15.') + ' ' + prop('A13', 'D-S7'),
        t('ما قبل الافتتاح وما بعد الإغلاق والمزادات: مراقبة فقط بلا دخول (A13 D-S11).', 'Pre-market, after-hours, auctions: watch only, no entries (A13 D-S11).') + ' ' + prop('A13', 'D-S11'),
        t('سوق واحد يملك الجولة؛ لا خلط سهم أمريكي مع سهم تداول في نفس الجولة.', 'One venue owns the round; never mix a US and a Tadawul name in one round.'),
        t('التنويع: تحذير عند ارتباط عالٍ بين الستة (نفس القطاع أو بيتا عالٍ لـ SPY/TASI) — تحذير لا استبدال صامت.', 'Diversity: warn when the 6 are highly correlated (same sector or all high-beta) — a warning, not a silent replace.'),
        t('نافذة الدراسة: آخر 10 جلسات عادية (10/20/30).', 'Study window: last 10 regular sessions (10/20/30).'),
      ];
      return pageHead('الجولة', 'Round', 'rounds', tag('plan') + own('A8')) + `<div class="grid g2">${stocksRound(true)}
       ${panel({ ar: 'قواعد الجولة — أسهم', en: 'Round rules — stocks', tag: ['plan', own('A13')], src: 'STOCKS_MAP_G.md §4/§8 + A7/A8/A13', demo: false, body: `<ul class="l">${rules.map(r => `<li>${r}</li>`).join('')}</ul>`, tipDo: ['قواعد جولة الأسهم', 'Stocks round rules'], opens: ['—', '—'] })}
       ${panel({ ar: 'شريط الخمول', en: 'Idle stripe', tag: ['plan', prop('A13', 'D-S5')], src: 'suggestions blackout + macro', body: kv([[t('حظر الاقتراحات', 'suggestions blackout'), t('آخر 10 د من كل نافذة 6 س', 'last 10 min of each 6h window')], [t('الاقتصاد الكلي', 'macro'), t('15 د قبل و10 د بعد FOMC/CPI/NFP/التضخم السعودي', '15 min before and 10 after FOMC/CPI/NFP/Saudi CPI')], [t('الأحداث اليوم', 'events today'), NODATA()]]), tipDo: ['فترات منع الدخول', 'No-entry windows'], opens: ['التقويم الاقتصادي', 'Macro calendar'] })}
       ${panel({ ar: 'السلامة', en: 'Safety', tag: ['plan'], src: '§3 step 8', demo: false, body: `<ul class="l"><li>${t('حرب: الخسارة الثانية في آخر 5 صفقات أسهم مغلقة ← 10 د بلا دخول.', 'WAR: 2nd loss in last 5 closed stocks trades → 10 min no entries.')}</li><li>${t('الحدود اليومية لكل دفتر: رسوم ≥2٪ أو صافي خسارة ≥4٪ ← لا دخول حتى منتصف ليل الرياض.', 'Daily caps per ledger: fees ≥2% or net loss ≥4% → no entries until Riyadh midnight.')}</li><li>${t('حجب: إيقاف سهم/سوق، فشل الفحص الشرعي أو نقص بياناته، صناديق رافعة/عكسية، نتائج خلال 24 س، انهيار، نقد مسوّى غير كافٍ، طرح أحدث من 30 يوم تداول (A13 D-S12).', 'Blocks: name/market halt, sharia fail or missing data, leveraged/inverse ETFs, earnings within 24h, crash, insufficient settled cash, IPO younger than 30 trading days (A13 D-S12).')}</li><li>${t('يوم الاستحقاق: تحذير فقط (A13 بند 16).', 'Ex-dividend day: warning only (A13 item 16).')}</li></ul>`, tipDo: ['قواعد الحجب', 'Block rules'], opens: ['—', '—'] })}
       ${panel({ ar: 'بطاقة المراجعة', en: 'Review card', tag: ['plan'], src: 'round end', body: nodata(), tipDo: ['مراجعة نهاية الجولة بالعربية', 'End-of-round review in Arabic'], opens: ['—', '—'] })}
       ${SH.oldPlannerTile()}</div>`;
    },
  },
  academy: { ar: 'الأكاديمية', en: 'Academy', group: 4, render: () => SH.academyPages(M) },
  'academy/teacher': { ar: 'مراقبة المعلم', en: 'Teacher watch', group: 4, render: () => SH.academyPages(M, 'teacher') },
  'academy/governance': { ar: 'الحوكمة', en: 'Governance', group: 4, render: () => SH.academyPages(M, 'governance') },
  agents: { ar: 'الوكلاء ومهمة 5٪', en: 'Agents & 5% mission', group: 4, render: () => SH.agentsPage(M) },
  library: { ar: 'مكتبة المستودع', en: 'Repo library', group: 4, tag: 'draft', render: () => SH.repoLibraryPage(M) },
  session: {
    ar: 'ساعة الجلسات', en: 'Session clock', group: 6,
    render() {
      const us = sessionState('US'), ta = sessionState('TASI');
      const states = [['US', 'قبل الافتتاح', 'pre-market', t('لا دخول (مسح فقط)', 'no entries (scan only)')], ['US', 'الجلسة العادية', 'regular', t('نعم', 'yes')], ['US', 'بعد الإغلاق', 'after-hours', t('لا دخول (مسح فقط)', 'no entries (scan only)')], ['US', 'مغلق', 'closed', t('المحرك خامل', 'engine idle')], ['US', 'عطلة', 'holiday', t('المحرك خامل', 'engine idle')], ['TASI', 'مزاد الافتتاح', 'pre-open auction', t('لا دخول', 'no entries')], ['TASI', 'الجلسة العادية', 'regular / continuous', t('نعم', 'yes')], ['TASI', 'مزاد الإغلاق', 'closing auction', t('لا دخول جديد', 'no new entries')], ['TASI', 'تداول عند الإغلاق', 'trade-at-last', t('لا دخول جديد', 'no new entries')], ['TASI', 'مغلق', 'closed', t('المحرك خامل', 'engine idle')], ['TASI', 'عطلة', 'holiday', t('المحرك خامل', 'engine idle')]];
      const week = (on) => `<div class="week">${['أحد|Sun', 'اثنين|Mon', 'ثلاثاء|Tue', 'أربعاء|Wed', 'خميس|Thu', 'جمعة|Fri', 'سبت|Sat'].map((d, i) => `<i class="${on.includes(i) ? 'on' : ''}">${esc(t(...d.split('|')))}</i>`).join('')}</div>`;
      return pageHead('ساعة الجلسات', 'Session clock', 'session', tag('plan')) + `<div class="grid g2">
       ${panel({ ar: 'أمريكا', en: 'US (America/New_York)', tag: ['plan'], src: t('ساعة عرض ثابتة', 'fixed demo clock'), body: `<div class="clock">${DEMO_CLOCK.et}</div>${chip(esc(t(us.stateAr, us.stateEn)), 'acc')} ${demoChip()}${kv([[t('اليوم', 'day'), esc(t(DEMO_CLOCK.dayAr, DEMO_CLOCK.dayEn))], [t('الانتقال التالي', 'next transition'), t('الإغلاق العادي 16:00', 'regular close 16:00') + ` (<bdi class="n">${hm(us.toClose)}</bdi>)`], [t('عطلة', 'holiday'), NODATA()], [t('ساعات منشورة', 'published hours'), n('04:00–09:30 · 09:30–16:00 · 16:00–20:00')]])}${week([1, 2, 3, 4, 5])}`, tipDo: ['ساعة سوق أمريكا', 'US market clock'], opens: ['—', '—'] })}
       ${panel({ ar: 'تاسي', en: 'TASI (Asia/Riyadh)', tag: ['plan'], src: t('ساعة عرض ثابتة', 'fixed demo clock'), body: `<div class="clock">${DEMO_CLOCK.riyadh}</div>${chip(esc(t(ta.stateAr, ta.stateEn)), 'dash')} ${demoChip()}${kv([[t('الانتقال التالي', 'next transition'), t('مزاد الافتتاح 09:30', 'pre-open 09:30') + ` · ${t('العادية 10:00', 'continuous 10:00')} (<bdi class="n">${hm(ta.toOpen)}</bdi>)`], [t('عطلة', 'holiday'), NODATA()], [t('ساعات منشورة', 'published hours'), n('09:30–10:00 · 10:00–15:00 · 15:00–15:10 · 15:10–15:20')]])}${week([0, 1, 2, 3, 4])}`, tipDo: ['ساعة تداول', 'Tadawul clock'], opens: ['—', '—'] })}
       ${panel({ ar: 'توقيت عبدالله', en: "Abdullah's time", tag: ['plan'], src: 'Asia/Riyadh', body: `<div class="mid">${t('توقيت عبدالله: الرياض UTC+3', "Abdullah's time: Riyadh UTC+3")} · <bdi class="n">${DEMO_CLOCK.riyadh}</bdi></div><p>${t('الجولات تعمل فقط في الجلسة العادية للسوق المختار', 'Rounds run only in the regular session of the selected venue')}</p><p class="sm">${t('تقويم العطل الرسمي: لا توجد بيانات. لا جولات في يوم مغلق.', 'Official holiday calendar: no data. No rounds on a closed day.')}</p>`, tipDo: ['توقيت الرياض', 'Riyadh time'], opens: ['—', '—'] })}
       ${panel({ ar: 'حالات الجلسة', en: 'Session states', tag: ['plan'], src: 'STOCKS_MAP_G.md', demo: false, body: table([t('السوق', 'venue'), t('الحالة', 'state'), 'EN', t('جولات؟', 'rounds?')], states.map(s => [n(s[0]), esc(s[1]), `<bdi class="n">${s[2]}</bdi>`, esc(s[3])])), tipDo: ['جدول الحالات', 'States table'], opens: ['—', '—'] })}</div>`;
    },
  },
  halal: {
    ar: 'الفحص الشرعي', en: 'Halal screen', group: 6,
    render() {
      const d = dec();
      return pageHead('الفحص الشرعي', 'Halal / Sharia screen', 'halal', tag('plan') + prop('A13', 'D-S1')) + `<div class="grid g2">
       ${panel({ ar: 'الشارات', en: 'Badges', tag: ['plan'], src: '/stocks/sharia', demo: false, body: `<div class="row">${chip(t('حلال', 'halal'), 'grn')}${chip(t('غير متوافق — لا يُرشّح', 'not compliant — cannot be nominated'), 'red')}${chip(t('تحت المراجعة — لا يُرشّح', 'under review — cannot be nominated'), 'amb')}${chip(t('لا توجد بيانات — لا يُرشّح', 'no data — cannot be nominated'), 'dash')}</div><div class="sticky-note">${t('فحص على نمط أيوفي / AAOIFI-style — ليس فتوى شخصية. G ليس عالمًا شرعيًا. المصدر يظهر على الشارة.', 'AAOIFI-style screen — not a personal fatwa. G is not a Sharia scholar. The source is shown on the badge.')}</div>`, tipDo: ['شارة على كل رمز', 'A badge on every ticker'], opens: ['تفصيل الفحص', 'Screen breakdown'] })}
       ${panel({ ar: 'النسب المالية (A13)', en: 'Financial ratios (A13)', tag: [prop('A13', 'D-S1')], src: 'OWNER_DECISIONS A13 · AAOIFI', demo: false, body: table([t('النسبة', 'ratio'), t('الحد', 'cap')], [[t('الدين بفائدة ÷ القيمة السوقية', 'interest-bearing debt ÷ market cap'), n('< 30%')], [t('النقد/الودائع بفائدة ÷ القيمة السوقية', 'interest-bearing cash/deposits ÷ market cap'), n('< 30%')], [t('الدخل غير الحلال ÷ الإيرادات', 'non-halal income ÷ revenue'), n('< 5%')]]) + `<div class="sticky-note">${t('أي مدخل ناقص ← «لا توجد بيانات» وحجب (fail-closed).', 'Any missing input → «no data», fail-closed.')}</div>`, tipDo: ['حدود النسب', 'Ratio caps'], opens: ['—', '—'] })}
       ${panel({ ar: 'الفحص النوعي للنشاط', en: 'Business screen', tag: ['plan'], src: 'STOCKS_MAP_G.md §9.2', demo: false, body: `<p>${t('يفشل إن كان النشاط الأساسي: بنوك أو تأمين تقليدي بفائدة، كحول، خنزير، تبغ، قمار، ترفيه للبالغين، أو أنشطة أخرى مستبعدة عادة.', 'Fails if the primary business is: conventional interest-based banking or insurance, alcohol, pork, tobacco, gambling, adult entertainment, or other commonly excluded activities.')}</p><p>${chip(t('صناديق الرافعة والعكسية محجوبة دائمًا', 'leveraged & inverse ETFs always blocked'), 'red')}</p>`, tipDo: ['استبعاد الأنشطة', 'Business exclusions'], opens: ['—', '—'] })}
       ${panel({ ar: 'التطهير', en: 'Purification', tag: ['plan'], src: '§9.2', demo: false, body: `<div class="quote"><bdi class="n">(impermissible income ÷ total income) × dividend received</bdi></div><p class="sm">${t('تقدير بعملة التوزيع للمالك ليتصدّق به؛ اللوحة لا تحرّك مالًا أبدًا. يظهر تاريخ القوائم المالية.', "An estimate in the dividend's currency for the owner to give away; the dashboard never moves money. Shows the financials date.")}</p>`, tipDo: ['معادلة التطهير', 'Purification formula'], opens: ['التوزيعات', 'Dividends'] })}
       ${panel({ ar: 'المرشحون والمراكز', en: 'Candidates & open names', tag: ['plan'], src: '/stocks/sharia', cls: 'span2', body: `<div class="row" style="margin-bottom:6px"><div class="seg"><button class="on">${t('الكل', 'all')}</button><button>${t('حلال', 'halal')}</button><button>${t('غير متوافق', 'not compliant')}</button><button>${t('لا بيانات', 'no data')}</button></div></div>` + table([t('الرمز', 'ticker'), t('الشارة', 'badge'), t('اختبارات فاشلة', 'failed tests'), t('النسب مقابل الحدود', 'ratios vs caps'), t('تاريخ القوائم', 'financials date'), t('المزوّد', 'provider')], [[coin(d.symbol), halal(d.sharia.badge), '—', NODATA(), NODATA(), `<bdi class="n">${esc(d.sharia.provider)}</bdi> ${demoChip()}`]]) + `<div class="sticky-note">${t('العرض لا يعلّم أي شركة مدرجة حقيقية.', 'The demo never marks a real listed company.')}</div>`, tipDo: ['جدول الفحص', 'Screen table'], opens: ['التفصيل الكامل', 'Full breakdown'] })}</div>`;
    },
  },
  earnings: {
    ar: 'تقويم النتائج', en: 'Earnings', group: 6,
    render: () => pageHead('تقويم النتائج', 'Earnings calendar', 'earnings', tag('plan')) + `<div class="grid g2">${panel({ ar: 'الأيام السبعة القادمة', en: 'Next 7 days', tag: ['plan'], src: '/stocks/earnings', cls: 'span2', body: `<div class="week" style="margin-bottom:8px">${Array.from({ length: 7 }, () => `<i>—</i>`).join('')}</div>` + table([t('الرمز', 'ticker'), t('السوق', 'venue'), t('التاريخ', 'date'), t('أيام للحدث', 'days to event'), t('آخر حركة بعد النتائج', 'last post-print move')], []) + `<div class="quote"><div class="sm n">CHATGPT_MAP_ORIGINAL.md sec 12</div>${t('لا دخول قبل النتائج بـ 24 ساعة. إن كانت النتائج خلال جلسة اليوم، تُحجب الجلسة كاملة لذلك الرمز.', 'No entry 24h before earnings. If the issuer reports during today’s session, the whole session is blocked for that name.')}</div><div class="sticky-note">${t('هذا حجب لا فكرة تداول. لا زر «العب على النتائج».', 'This is a block, not a trade idea. No “play the earnings” button.')}</div>`, tipDo: ['النتائج القادمة وحظر 24 س', 'Upcoming earnings and the 24h block'], opens: ['الشارت', 'Chart'] })}</div>`,
  },
  filings: {
    ar: 'الإفصاحات', en: 'Filings', group: 6,
    render: () => pageHead('الإفصاحات', 'Filings & announcements', 'filings', tag('plan')) + `<div class="grid g2">${panel({ ar: 'آخر الإفصاحات', en: 'Latest filings', tag: ['plan'], src: 'SEC EDGAR · Tadawul', cls: 'span2', body: table([t('الوقت (الرياض + المحلي)', 'time (Riyadh + local)'), t('السوق', 'venue'), t('الرمز', 'ticker'), t('النموذج', 'form'), t('العنوان', 'title'), t('الرابط الرسمي', 'official link'), t('التغير منذ الوقت الرسمي', 'change since official time')], []) + `<div class="row" style="margin-top:6px">${['8-K', '10-Q', '10-K', 'Form 4', t('إفصاحات تداول', 'Tadawul disclosures')].map(x => chip(esc(x), 'dash')).join('')}</div><div class="sticky-note">${t('صفوف المطلعين: «معلومات فقط — ليست توصية». الإفصاح قد يوقظ الاستخبارات ويشغل مقعدها إن كان حديثًا (A13 D-S8).', 'Insider rows: «information only — not a recommendation». A filing can wake intel and take its seat if fresh (A13 D-S8).')}</div>`, tipDo: ['إفصاحات SEC وتداول', 'SEC and Tadawul filings'], opens: ['الرمز', 'Ticker'] })}</div>`,
  },
  sectors: {
    ar: 'القطاعات والمؤشرات', en: 'Sectors & indices', group: 6,
    render: () => pageHead('القطاعات والمؤشرات', 'Sectors, indices, breadth', 'sectors', tag('plan')) + `<div class="grid g2">
     ${panel({ ar: 'المؤشرات النقدية', en: 'Cash indices', tag: ['plan'], src: '/stocks/breadth', body: kv([['S&P 500 / SPY', NODATA()], ['Nasdaq-100 / QQQ', NODATA()], ['TASI', NODATA()]]) + `<div class="sticky-note">${t('العقود الآجلة للمؤشرات لا تُعرض (A13 D-S10).', 'Index futures are NOT shown (A13 D-S10).')}</div>`, tipDo: ['طقس السوق والاتساع', 'Market weather and breadth'], opens: ['—', '—'] })}
     ${breadthTile()}
     ${panel({ ar: 'خريطة القطاعات الحرارية', en: 'Sector heatmap', tag: ['plan'], src: 'GICS-style (US) · Tadawul official sectors', cls: 'span2', body: `<div class="heat">${Array.from({ length: 11 }, () => `<i>—</i>`).join('')}</div><div class="sticky-note">${t('قطاع ← الرموز مع الشعار وشارة الحلال وتغير الجلسة. أسماء القطاعات تُعرض عند ربط المصدر.', 'Sector → names with logo, halal badge and session change. Sector names appear when the feed is wired.')}</div>`, tipDo: ['أداء القطاعات', 'Sector performance'], opens: ['قائمة الرموز', 'Names list'] })}</div>`,
  },
  halts: {
    ar: 'الإيقافات', en: 'Halts', group: 6,
    render: () => pageHead('الإيقافات', 'Halts & circuit breakers', 'halts', tag('plan')) + `<div class="grid g2">
     ${panel({ ar: 'قواطع السوق الأمريكية', en: 'US market-wide breakers', tag: ['plan'], src: 'SEC / exchange rules (published)', cls: S.sim.breaker ? 'hot' : '', body: table([t('المستوى', 'level'), 'S&P 500', t('الأثر', 'effect'), t('الحالة', 'state')], [['1', n('−7%'), t('إيقاف 15 د إن كان قبل 15:25 ET؛ بعدها لا إيقاف', '15-min halt if before 15:25 ET; none after'), S.sim.breaker ? `<b class="warn">${t('تحذير (محاكاة)', 'warning (sim)')}</b>` : NODATA()], ['2', n('−13%'), t('إيقاف 15 د إن كان قبل 15:25 ET', '15-min halt if before 15:25 ET'), NODATA()], ['3', n('−20%'), t('إيقاف لبقية الجلسة', 'halt for the rest of the session'), NODATA()]]) + `<div class="sticky-note warn">${t('أثناء الإيقاف الشامل: لا دخول جديد. الخروج قد يكون معلّقًا أثناء الإيقاف.', 'During a market-wide halt: no new entries. Exits may themselves be paused during a halt.')}</div>`, tipDo: ['مستويات قاطع الدائرة', 'Circuit-breaker levels'], opens: ['—', '—'] })}
     ${panel({ ar: 'LULD والإيقافات الفردية', en: 'LULD / name halts', tag: ['plan'], src: '/stocks/halts', body: table([t('الرمز', 'ticker'), t('الجانب', 'band side'), t('الوقت', 'time'), t('السبب', 'reason')], []), tipDo: ['الأسهم الموقوفة', 'Paused names'], opens: ['الشارت', 'Chart'] })}
     ${panel({ ar: 'تداول', en: 'Tadawul', tag: ['plan'], src: 'Sahm / exchange', body: `<p>${t('حدود التذبذب الرسمية لتداول — تُعرض كما ينشرها السوق، بلا أرقام مخمّنة', 'Official Tadawul fluctuation limits — shown as the exchange publishes them, no guessed percentages')}</p>${nodata()}`, tipDo: ['انقطاعات تداول', 'Tadawul interruptions'], opens: ['—', '—'] })}</div>`,
  },
  settlement: {
    ar: 'التسوية والنقد', en: 'Settlement & cash', group: 6,
    render: () => pageHead('التسوية والنقد', 'Settlement & cash', 'settlement', tag('plan')) + `<div class="grid g2">
     ${panel({ ar: 'محفظة أمريكا (USD)', en: 'US wallet (USD)', tag: ['plan', prop('A13', 'D-S4')], src: '/stocks/settlement', body: kv([[t('نقد مسوّى', 'settled cash'), NODATA()], [t('نقد غير مسوّى', 'unsettled cash'), NODATA()], [t('القوة الشرائية', 'buying power'), NODATA()], [t('دورة التسوية', 'settlement cycle'), n('T+1')]]) + `<div class="sticky-note">${t('بعد البيع تظهر الحصيلة «نقد غير مسوّى» حتى تاريخ التسوية ولا تزيد القوة الشرائية في حساب نقدي.', 'After a sale, proceeds show as «unsettled cash» until settlement and do not raise buying power on a cash account.')}</div>`, tipDo: ['نقد الحساب الأمريكي', 'US cash'], opens: ['—', '—'] })}
     ${panel({ ar: 'محفظة تاسي (SAR)', en: 'TASI wallet (SAR)', tag: ['plan', prop('A13', 'D-S4')], src: '/stocks/settlement', body: kv([[t('نقد مسوّى', 'settled cash'), NODATA()], [t('نقد غير مسوّى', 'unsettled cash'), NODATA()], [t('القوة الشرائية', 'buying power'), NODATA()], [t('دورة التسوية', 'settlement cycle'), n('T+2')]]), tipDo: ['نقد حساب تداول', 'Tadawul cash'], opens: ['—', '—'] })}
     ${panel({ ar: 'ملاحظة الدولار/الريال', en: 'USD / SAR note', tag: ['plan'], src: '/stocks/fx', body: kv([[t('سعر التحويل لغرض العرض فقط', 'FX rate for display only'), NODATA()], [t('تاريخ السعر', 'rate date'), NODATA()]]) + `<div class="sticky-note">${t('حساب نقدي فقط: لا هامش، لا اقتراض، لا فائدة. لا «إجمالي محفظة» مدمج بلا المبلغين وتاريخ السعر. المراكز المفتوحة منفصلة ولا تُضاف للصافي.', 'Cash account only: no margin, borrowing or interest. No combined “total wallet” without both amounts and the rate date. Open positions are separate and never added to the daily net.')}</div>`, tipDo: ['دفتران لا يُخلطان', 'Two ledgers, never mixed'], opens: ['—', '—'] })}</div>`,
  },
  dividends: {
    ar: 'التوزيعات', en: 'Dividends', group: 6,
    render: () => pageHead('التوزيعات', 'Dividends', 'dividends', tag('plan')) + `<div class="grid g2">${panel({ ar: 'التوزيعات القادمة', en: 'Upcoming dividends', tag: ['plan', prop('A13', '16')], src: '/stocks/dividends', cls: 'span2', body: table([t('الرمز', 'ticker'), t('تاريخ الاستحقاق', 'ex-date'), t('تاريخ الدفع', 'pay date'), t('المبلغ', 'amount'), t('العملة', 'currency'), t('السوق', 'venue'), t('تقدير التطهير', 'purification est.')], []) + `<div class="sticky-note">${t('يوم الاستحقاق في الجولة الحالية أو التالية = تحذير على المقعد فقط (فجوة محتملة)، ليس حجبًا (A13 بند 16). اللوحة لا تدفع التطهير؛ تعرض المبلغ والمعادلة.', 'Ex-dividend in the current or next round = warning on the seat only (possible gap), not a block (A13 item 16). The dashboard does not pay purification; it shows the amount and the formula.')}</div>`, tipDo: ['التوزيعات والتطهير', 'Dividends and purification'], opens: ['الفحص الشرعي', 'Halal screen'] })}</div>`,
  },
  options: {
    ar: 'الخيارات — عرض فقط', en: 'Options (read-only)', group: 6,
    render: () => pageHead('الخيارات — عرض فقط', 'Options, read-only', 'options', tag('plan') + prop('A13', 'D10')) + `<div class="ribbon-warn">${t('عرض فقط — لا تداول خيارات.', 'Read-only — no options trading.')} ${prop('A13', 'D10')}</div><div class="grid g2">${panel({ ar: 'معلومات فقط', en: 'Information only', tag: ['plan'], src: t('غير موصول', 'not wired'), cls: 'span2', body: kv([[t('التذبذب الضمني (سياق)', 'implied volatility (context)'), NODATA()], [t('حجم البيع/الشراء (سياق)', 'put/call volume (context)'), NODATA()], [t('نشاط غير عادي (علم إخباري)', 'unusual activity (news-style flag)'), NODATA()]]) + `<div class="sticky-note">${t('لا زر شراء/بيع/انتهاء/ممارسة، ولا حتى معطّل. لا تذكرة أوامر، لا Greeks كأداة تداول، لا استراتيجيات دخل.', 'No buy/sell/expire/exercise button, not even disabled. No order ticket, no Greeks as a trading tool, no income strategies.')}</div>`, tipDo: ['لوحة معلومات الخيارات', 'Options info panel'], opens: ['—', '—'] })}</div>`,
  },
  macro: {
    ar: 'التقويم الاقتصادي', en: 'Macro calendar', group: 6,
    render: () => pageHead('التقويم الاقتصادي', 'Macro calendar', 'macro', tag('plan')) + `<div class="grid g2">${panel({ ar: 'الأحداث القادمة', en: 'Upcoming events', tag: ['plan', prop('A13', 'D-S5')], src: '/stocks/macro', cls: 'span2', body: table([t('الحدث', 'event'), t('الوقت (الرياض)', 'time (Riyadh)'), t('نافذة الخمول', 'idle window')], [['US CPI', NODATA(), n('−15m / +10m')], ['FOMC', NODATA(), n('−15m / +10m')], ['NFP', NODATA(), n('−15m / +10m')], [t('التضخم السعودي', 'Saudi CPI'), NODATA(), n('−15m / +10m')]]) + `<div class="quote"><div class="sm n">${prop('A13', 'D-S5')}</div>${t('خمول 15 د قبل و10 د بعد FOMC/CPI/NFP/التضخم السعودي.', 'Idle 15 min before and 10 min after FOMC/CPI/NFP/Saudi CPI.')}</div><div class="sticky-note">${t('أحداث أخرى تُضاف عند ربط التقويم، لا تُخترع.', 'Other events are added when a calendar is wired, never invented.')}</div>`, tipDo: ['أحداث الاقتصاد ونوافذ الخمول', 'Macro events and idle windows'], opens: ['الجولة', 'Round'] })}</div>`,
  },
  raqeeb: { ar: 'الرقيب', en: 'Raqeeb', group: 5, render: () => SH.raqeebPage(M) },
  registry: { ar: 'المفاتيح', en: 'Keys registry', group: 5, render: () => SH.registryPage(M) },
  wiring: { ar: 'الأسلاك', en: 'Wiring', group: 5, render: () => SH.wiringPage(M) },
  master: { ar: 'زر التشغيل والبوابات', en: 'Master switch & gates', group: 5, render: () => SH.masterPage(M) },
};
