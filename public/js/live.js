/* Takhtoukh LIVE read-only layer.
 * Reads ONE public read-only JSON (the round page data) through the same-origin path api/data
 * (a Render rewrite to the relay's public /v/<slug>/data route). No token, no key, no balance:
 * the JSON itself carries percentages only. Nothing here can place, change or cancel an order.
 * Refresh: every 20 s. Missing value -> «لا توجد بيانات». Old data -> «غير موثوق · آخر تحديث قبل X د». */
import { S, t, esc, coin, NODATA, chip, panel, notWired } from './ui.js';

export const LIVE = { data: null, ok: false, fails: 0, fetchedAt: 0, err: null };
const URL_DATA = 'api/data';
const REFRESH_MS = 20000;
const STALE_MS = 3 * 60 * 1000;
const nd = () => `<span class="nd">${NODATA()}</span>`;
const pct = v => (v == null || isNaN(v) ? nd() : `<bdi class="n ${v > 0 ? 'pos' : v < 0 ? 'neg' : ''}">${v > 0 ? '+' : ''}${Number(v).toFixed(2)}%</bdi>`);
const num = (v, d = 1) => (v == null || isNaN(v) ? nd() : `<bdi class="n">${Number(v).toFixed(d)}</bdi>`);
const sym = s => (s ? coin(String(s)) : `<span class="coin empty">— <small>${t('فارغ', 'empty')}</small></span>`);
const ks = id => ((LIVE.data && LIVE.data.kill_switches) || []).find(k => k.id === id);
const isOn = id => { const k = ks(id); return k ? k.state === 'on' : null; };

const ST = { nominated: ['مرشّحة', 'nominated'], open: ['مفتوحة', 'open'], closed: ['مغلقة', 'closed'], empty: ['فارغة', 'empty'] };
const stLabel = s => (s == null ? nd() : esc(ST[s] ? t(...ST[s]) : s));
const unlockLabel = u => (u === 'open' ? `<b class="good">${t('مفتوحة', 'open')}</b>` : u === 'closed' ? `<b class="bad">${t('مغلقة (فك/إسقاط خلال 48 س)', 'closed (unlock/airdrop <48h)')}</b>` : nd());
const vsLabel = v => (v === 'above' ? `<span class="sm pos">${t('فوق 65', 'above 65')}</span>` : v === 'equal' ? `<span class="sm">${t('= 65', '= 65')}</span>` : v === 'below' ? `<span class="sm neg">${t('تحت 65', 'below 65')}</span>` : '');
const filled = () => ((LIVE.data && LIVE.data.squares) || []).map((s, i) => ({ ...s, i })).filter(s => s.symbol);
const emptyRound = () => `<div class="nodata">${t('لا يوجد مرشح في هذه الجولة حتى الآن — الخانات الست فارغة.', 'No candidate in this round yet — all six squares are empty.')}</div>`;
const sumPct = rows => rows.reduce((a, x) => a + (+x.pnl_pct || 0), 0);

/* "YYYY-MM-DD HH:MM" from the relay is Riyadh time already (the round page shows it that way). */
const hm = s => (s ? esc(String(s).slice(11, 16)) : '—');
/* Same instant in UTC (Riyadh = UTC+3, no DST). The map aligns rounds to :00/:20/:40 UTC; Riyadh time is the secondary label. */
const utcHm = s => { const m = String(s || '').match(/(\d{2}):(\d{2})/); if (!m) return '—'; const h = (+m[1] + 21) % 24; return String(h).padStart(2, '0') + ':' + m[2]; };
function minsLeft(end) {
  if (!end) return null;
  const m = String(end).match(/(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/); if (!m) return null;
  const endUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4] - 3, +m[5]); // Asia/Riyadh = UTC+3, no DST
  return Math.round((endUtc - Date.now()) / 60000);
}

export async function fetchLive() {
  const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 10000);
  try {
    const r = await fetch(URL_DATA, { cache: 'no-store', credentials: 'omit', signal: ctl.signal });
    if (!r.ok) throw new Error('http ' + r.status);
    const d = await r.json();
    if (!d || d.read_only !== true) throw new Error('bad payload');
    LIVE.data = d; LIVE.ok = true; LIVE.fails = 0; LIVE.fetchedAt = Date.now(); LIVE.err = null;
    try { localStorage.setItem('tk.live.lg', JSON.stringify({ t: Date.now(), d })); } catch { /* quota */ }
  } catch (e) {
    LIVE.fails++; LIVE.err = String(e && e.message || e); LIVE.ok = false;
    if (!LIVE.data) { try { const lg = JSON.parse(localStorage.getItem('tk.live.lg') || 'null'); if (lg) { LIVE.data = lg.d; LIVE.fetchedAt = lg.t; } } catch { /* ignore */ } }
  } finally { clearTimeout(to); }
  fillLive();
  document.dispatchEvent(new CustomEvent('tk:live'));
}
export function startLive() { fetchLive(); setInterval(fetchLive, REFRESH_MS); setInterval(fillLive, 15000); }

/* ---------- freshness line ---------- */
function freshness() {
  if (!LIVE.data) return LIVE.fails ? `<span class="warn">${LIVE.fails >= 3 ? t('تعذّر الوصول للبيانات الحية', 'Live data unreachable') : t('الخادم يستيقظ…', 'Server waking…')}</span>` : `<span class="sm">${t('جارٍ تحميل البيانات الحية…', 'Loading live data…')}</span>`;
  const age = Math.round((Date.now() - LIVE.fetchedAt) / 1000);
  const stale = !LIVE.ok || age * 1000 > STALE_MS;
  const upd = LIVE.data.updated ? ` · ${t('آخر تحديث من الخادم', 'server updated')} <bdi class="n">${esc(LIVE.data.updated.slice(11, 16))}</bdi> ${t('الرياض', 'Riyadh')}` : '';
  return stale ? `<span class="warn">${t('غير موثوق · آخر تحديث قبل', 'Unreliable · last update')} <bdi class="n">${Math.max(1, Math.round(age / 60))}</bdi> ${t('د', 'min ago')}</span>${upd}`
    : `<span class="good">● ${t('مباشر', 'LIVE')}</span> · ${t('قبل', '')} <bdi class="n">${age}</bdi> ${t('ث', 's ago')}${upd}`;
}

/* ---------- section renderers (return inner HTML) ---------- */
const R = {
  fresh: () => freshness(),
  'hdr-mode': () => { const d = LIVE.data; if (!d) return `<span class="demo-badge">${t('جارٍ التحميل', 'loading')}</span>`; return d.mode === 'LIVE' ? `<span class="live-badge">● ${t('مباشر', 'LIVE')}</span>` : `<span class="demo-badge">${esc(d.mode || NODATA())}</span>`; },
  'hdr-lock': () => {
    if (S.mode === 'stocks') return `<span class="lock">${t('الأسهم: ظل فقط — لا دخول حقيقي', 'Stocks: shadow only — no live entries')}</span>`;
    if (!LIVE.data) return `<span class="lock unk">${t('حالة الدخول غير معروفة', 'entry state unknown')}</span>`;
    const live = isOn('TAKHTOUKH_LIVE'), forced = isOn('FORCED_ENTRY_KILL');
    return live && forced === false ? `<span class="lock open">${t('الدخول الحقيقي مفعّل · بشروط الجولة', 'Live entries on · round rules')}</span>` : `<span class="lock">${t('الدخول الحقيقي متوقف', 'Live entries paused')}</span>`;
  },
  'hdr-switch': () => { if (S.mode === 'stocks') return `${t('تداول الأسهم الحقيقي', 'live stocks trading')} <b class="bad">OFF</b>`; const on = isOn('TAKHTOUKH_LIVE'); return `${t('التداول الحقيقي', 'live trading')} <b class="${on ? 'good' : 'bad'}">${on == null ? '—' : on ? 'ON' : 'OFF'}</b> <span class="sm">${t('قراءة فقط', 'read-only')}</span>`; },
  'hdr-today': () => { if (S.mode === 'stocks') return `<span class="sm">${t('الأسهم: غير مربوط بعد', 'stocks: not wired yet')}</span>`; const c = (LIVE.data && LIVE.data.closed_today) || null; if (!c) return nd(); const w = c.filter(x => x.pnl_pct > 0).length; return `${t('صفقات اليوم', 'today')} <b class="n">${c.length}</b> · ${t('رابحة', 'won')} <b class="n pos">${w}</b> · ${t('خاسرة', 'lost')} <b class="n neg">${c.length - w}</b>`; },
  status: () => {
    const d = LIVE.data; if (!d) return freshness();
    return `<div class="kv">
      <div><span>${t('الوضع', 'mode')}</span><b>${d.mode === 'LIVE' ? `<span class="good">● ${t('مباشر', 'LIVE')}</span>` : esc(d.mode || NODATA())}</b></div>
      <div><span>${t('الوسيط', 'transport')}</span><b><bdi class="n">${esc(d.transport || '—')}</bdi> ${d.transport === 'threecommas' ? `<span class="sm">3Commas Spot</span>` : ''}</b></div>
      <div><span>${t('سبوت فقط · شراء فقط', 'spot only · long only')}</span><b>✓</b></div>
      <div><span>${t('الحالة', 'freshness')}</span><b>${freshness()}</b></div></div>`;
  },
  round: () => {
    const d = LIVE.data; if (!d) return freshness(); const r = d.round; if (!r) return nd();
    const left = minsLeft(r.end);
    return `<div class="lv-round"><div class="big n">${utcHm(r.start)}<em>→</em>${utcHm(r.end)} <span class="sm">UTC</span></div>
      <div class="sm">${t('بتوقيت الرياض (ثانوي)', 'Riyadh time (secondary)')}: <bdi class="n">${hm(r.start)} → ${hm(r.end)}</bdi></div>
      <div class="kv"><div><span>${t('رقم الجولة', 'round #')}</span><b><bdi class="n">${esc(r.index ?? '—')}</bdi></b></div>
      <div><span>${t('الحالة', 'status')}</span><b>${r.status === 'open' ? `<span class="good">${t('مفتوحة', 'open')}</span>` : esc(r.status || NODATA())}</b></div>
      <div><span>${t('المتبقي', 'left')}</span><b>${left == null ? nd() : left >= 0 ? `<bdi class="n">${left}</bdi> ${t('د', 'min')}` : t('انتهت — بانتظار الجولة التالية', 'ended — waiting for next')}</b></div>
      <div><span>${t('سبب منع الدخول', 'entries blocked by')}</span><b>${r.block == null ? `<span class="good">${t('لا يوجد', 'none')}</span>` : `<span class="bad">${esc(r.block)}</span>`}</b></div></div>
      <div class="sm">${t('الجولات كل 20 دقيقة عند :00 و :20 و :40 UTC (الدقائق نفسها بتوقيت الرياض، فالفرق +3 ساعات).', 'Rounds every 20 min at :00, :20, :40 UTC (same minutes in Riyadh time, which is UTC+3).')} <span class="sm">round_rules.py:7</span></div></div>`;
  },
  squares: () => {
    const d = LIVE.data; if (!d) return freshness(); const sq = d.squares || [];
    if (!sq.length) return nd();
    const cp = c => ['+2', '+7', '+12'].map(k => { const v = c ? c[k] : null; return `<span class="cp ${v === true || v === 'pass' ? 'ok' : v === false || v === 'fail' ? 'no' : ''}" title="${k}">${k}</span>`; }).join('');
    const allEmpty = sq.every(s => !s.symbol);
    return `${allEmpty ? `<div class="sm" style="margin-bottom:6px">${t('لا يوجد مرشح في هذه الجولة حتى الآن — الخانات الست فارغة.', 'No candidate in this round yet — all six squares are empty.')}</div>` : ''}<div class="lv-sq">${sq.map((s, i) => !s.symbol ? `<div class="sq empty"><div class="sqh"><span class="sm">${t('خانة', 'square')} <bdi class="n">${i + 1}</bdi></span><span class="st">${t('فارغة', 'empty')}</span></div>${sym(null)}</div>` : `<div class="sq ${s.status || ''}">
      <div class="sqh"><span class="sm">${t('خانة', 'square')} <bdi class="n">${i + 1}</bdi></span><span class="st">${stLabel(s.status)}</span></div>
      <div>${sym(s.symbol)}</div>
      <div class="kv sm"><div><span>${t('الشارت', 'chart')}</span><b>${num(s.chart, 0)}</b></div><div><span>${t('التدفقات', 'flows')}</span><b>${num(s.flows, 0)}</b></div><div><span>${t('الرياضيات', 'math')}</span><b>${num(s.math, 0)}</b></div>
      <div><span>${t('المتوسط / 65', 'avg / 65')}</span><b>${s.average == null ? nd() : `<bdi class="n ${s.average >= 65 ? 'pos' : 'neg'}">${Number(s.average).toFixed(1)}</bdi> ${vsLabel(s.average_vs_65)}`}</b></div></div>
      <div class="cps">${cp(s.checkpoints)}</div>
      <div class="sm">${t('بوابة الفتح', 'unlock gate')}: ${unlockLabel(s.unlock)}</div></div>`).join('')}</div>
      <div class="sm">${t('الدخول: متوسط الشارت والتدفقات والرياضيات ≥65 + فلاتر السيولة، ثم فحوص الشارت عند +2/+7/+12 د (2 من 3)، ثم بوابة Grok، ثم أمر 3Commas.', 'Entry: equal-weight avg of chart/flows/math ≥65 + liquidity filters, then chart checks at +2/+7/+12 min (2 of 3), then the Grok gate, then the 3Commas order.')}</div>`;
  },
  open: () => {
    const d = LIVE.data; if (!d) return freshness(); const o = d.open_positions;
    if (o == null) return nd(); if (!o.length) return `<div class="nodata">${t('لا توجد صفقات مفتوحة الآن', 'No open positions now')}</div>`;
    return `<div class="tw"><table class="t"><thead><tr><th>${t('العملة', 'coin')}</th><th>${t('سعر الدخول', 'entry')}</th><th>${t('الربح/الخسارة %', 'P/L %')}</th><th>${t('الوقف %', 'stop %')}</th></tr></thead><tbody>${o.map(p => `<tr><td>${sym(p.symbol)}</td><td>${p.entry == null ? nd() : `<bdi class="n">${esc(p.entry)}</bdi>`}</td><td>${pct(p.pnl_pct)}</td><td>${pct(p.stop_pct)}</td></tr>`).join('')}</tbody></table></div>
      <div class="sm">${t('غير محققة — لا تُضاف لصافي اليوم.', 'Unrealized — never added to the daily net.')}</div>`;
  },
  closed: () => {
    const d = LIVE.data; if (!d) return freshness(); const c = d.closed_today;
    if (c == null) return nd(); if (!c.length) return `<div class="nodata">${t('لا توجد صفقات مغلقة اليوم', 'No closed trades today')}</div>`;
    const w = c.filter(x => x.pnl_pct > 0).length; const avg = c.reduce((a, x) => a + (+x.pnl_pct || 0), 0) / c.length;
    return `<div class="row"><span class="chip">${t('العدد', 'count')} <b class="n">${c.length}</b></span><span class="chip grn">${t('رابحة', 'won')} <b class="n">${w}</b></span><span class="chip red">${t('خاسرة', 'lost')} <b class="n">${c.length - w}</b></span><span class="chip">${t('متوسط الصفقة', 'avg trade')} ${pct(avg)}</span></div>
      <div class="tw"><table class="t"><thead><tr><th>#</th><th>${t('العملة', 'coin')}</th><th>${t('النتيجة %', 'result %')}</th></tr></thead><tbody>${c.map((x, i) => `<tr><td class="n">${i + 1}</td><td>${sym(x.symbol)}</td><td>${pct(x.pnl_pct)}</td></tr>`).join('')}</tbody></table></div>
      <div class="sm">${t('نسب مئوية فقط — لا تُعرض مبالغ بالدولار.', 'Percentages only — no dollar amounts are shown.')}</div>`;
  },
  safety: () => {
    const d = LIVE.data; if (!d) return freshness(); const c = d.crash || {};
    const crash = c.known === false ? nd() : c.active ? `<b class="bad">${t('انهيار نشط — لا دخول', 'crash active — no entries')}</b>` : `<b class="good">${t('لا يوجد انهيار', 'no crash')}</b>`;
    const war = d.war == null ? nd() : d.war === 'clear' ? `<b class="good">${t('صافية', 'clear')}</b>` : `<b class="bad">${esc(d.war)}</b>`;
    return `<div class="kv"><div><span>${t('الانهيار', 'crash')}</span><b>${crash}</b></div><div><span>${t('حالة الحرب', 'war state')}</span><b>${war}</b></div></div>`;
  },
  gates: () => {
    const d = LIVE.data; if (!d) return freshness(); const k = d.kill_switches || [];
    if (!k.length) return nd();
    return `<div class="kv">${k.map(x => `<div><span><bdi class="n">${esc(x.id)}</bdi> <small>${esc(S.lang === 'en' ? '' : x.label || '')}</small></span><b class="n ${x.state === 'on' ? 'on' : 'off'}">${x.state === 'on' ? 'ON' : x.state === 'off' ? 'OFF' : esc(x.state || '—')}</b></div>`).join('')}</div>
      <div class="sm">${t('للقراءة فقط. لا يوجد في الموقع أي زر يغيّر هذه المفاتيح أو يرسل أمرًا.', 'Read-only. Nothing on this site can change these switches or send an order.')}</div>`;
  },
  partners: () => {
    const d = LIVE.data; if (!d) return freshness(); const sq = filled();
    if (!sq.length) return emptyRound();
    const bar = (v, cls) => `<span class="lvbar ${cls}" title="${v == null ? '' : Number(v).toFixed(0)}"><u style="width:${v == null ? 0 : Math.max(0, Math.min(100, v))}%"></u><s></s></span>`;
    const chart = `<div class="lvbars">${sq.map(s => `<div class="lvb"><div>${sym(s.symbol)}</div>
      <div class="lvbr"><span class="sm">${t('الشارت', 'chart')}</span>${bar(s.chart, 'c')}${num(s.chart, 0)}</div>
      <div class="lvbr"><span class="sm">${t('التدفقات', 'flows')}</span>${bar(s.flows, 'f')}${num(s.flows, 0)}</div>
      <div class="lvbr"><span class="sm">${t('الرياضيات', 'math')}</span>${bar(s.math, 'm')}${num(s.math, 0)}</div>
      <div class="lvbr"><span class="sm"><b>${t('المتوسط', 'avg')}</b></span>${bar(s.average, s.average >= 65 ? 'ok' : 'no')}${s.average == null ? nd() : `<bdi class="n ${s.average >= 65 ? 'pos' : 'neg'}">${Number(s.average).toFixed(1)}</bdi>`} ${vsLabel(s.average_vs_65)}</div></div>`).join('')}</div>`;
    return chart + `<div class="sm">${t('ChatGPT = الشارت، Claude = التدفقات، G = الرياضيات. أوزان متساوية؛ المتوسط ≥65 = دخول (A16). الخط العمودي = 65.', 'ChatGPT = chart, Claude = flows, G = math. Equal weights; average ≥65 = enter (A16). Vertical tick = 65.')}</div>`;
  },
  checks: () => {
    const d = LIVE.data; if (!d) return freshness(); const sq = filled();
    if (!sq.length) return emptyRound();
    const cell = v => (v === true ? `<b class="good">✓</b>` : v === false ? `<b class="bad">✕</b>` : `<span class="sm">${t('بانتظار', 'pending')}</span>`);
    return `<div class="tw"><table class="t"><thead><tr><th>${t('الخانة', 'square')}</th><th>${t('العملة', 'coin')}</th><th>+2</th><th>+7</th><th>+12</th><th>${t('النتيجة', 'result')}</th></tr></thead><tbody>${sq.map(s => { const c = s.checkpoints || {}; const vals = ['+2', '+7', '+12'].map(k => c[k]); const ok = vals.filter(v => v === true).length, no = vals.filter(v => v === false).length;
      return `<tr><td class="n">${s.i + 1}</td><td>${sym(s.symbol)}</td>${vals.map(v => `<td>${cell(v)}</td>`).join('')}<td>${ok >= 2 ? `<b class="good">${ok}/3 ✓</b>` : no >= 2 ? `<b class="bad">${t('فشل', 'failed')} ${no}/3</b>` : `<bdi class="n">${ok}/3</bdi>`}</td></tr>`; }).join('')}</tbody></table></div>
      <div class="sm">${t('فحوص بالكود عند +2/+7/+12 د من الجولة، النجاح 2 من 3.', 'Code checks at +2/+7/+12 min into the round, pass = 2 of 3.')}</div>`;
  },
  pnl: () => {
    const d = LIVE.data; if (!d) return freshness(); const c = d.closed_today, o = d.open_positions;
    if (c == null && o == null) return nd();
    const cl = c || [], op = o || [];
    const w = cl.filter(x => x.pnl_pct > 0), l = cl.filter(x => x.pnl_pct <= 0);
    const best = cl.length ? Math.max(...cl.map(x => +x.pnl_pct || 0)) : null, worst = cl.length ? Math.min(...cl.map(x => +x.pnl_pct || 0)) : null;
    return `<div class="kv">
      <div><span>${t('الربح بالدولار', 'profit in $')}</span><b class="nd">${t('بانتظار بيانات المحرك', 'waiting for engine data')}</b></div>
      <div><span>${t('صفقات مغلقة اليوم', 'closed today')}</span><b>${c == null ? nd() : `<bdi class="n">${cl.length}</bdi>`}</b></div>
      <div><span>${t('رابحة / خاسرة', 'won / lost')}</span><b>${c == null ? nd() : `<bdi class="n pos">${w.length}</bdi> / <bdi class="n neg">${l.length}</bdi>`}</b></div>
      <div><span>${t('مجموع نسب الصفقات', 'sum of trade %')}</span><b>${cl.length ? pct(sumPct(cl)) : nd()}</b></div>
      <div><span>${t('متوسط الصفقة', 'avg trade')}</span><b>${cl.length ? pct(sumPct(cl) / cl.length) : nd()}</b></div>
      <div><span>${t('أفضل / أسوأ', 'best / worst')}</span><b>${cl.length ? `${pct(best)} / ${pct(worst)}` : nd()}</b></div>
      <div><span>${t('مفتوحة الآن (غير محققة)', 'open now (unrealized)')}</span><b>${o == null ? nd() : `<bdi class="n">${op.length}</bdi>${op.length ? ' · ' + pct(sumPct(op) / op.length) + ' ' + t('متوسط', 'avg') : ''}`}</b></div></div>
      <div class="sm">${t('نسب لكل صفقة فقط — الخادم لا يرسل مبالغ ولا رأس مال، لذلك لا يُحسب الصافي بالدولار ولا «صافي % من المحفظة».', 'Per-trade percentages only — the server sends no amounts or equity, so no dollar net and no «net % of wallet» is computed.')}</div>`;
  },
  war: () => {
    const d = LIVE.data; if (!d) return freshness(); const r = d.round || {}; const c = d.crash;
    const rows = [
      [t('حالة الحرب', 'war state'), d.war == null ? nd() : d.war === 'active' ? `<b class="bad">${t('حرب نشطة — 10 د بلا دخول', 'WAR active — 10 min no entries')}</b>` : `<b class="good">${t('صافية', 'clear')}</b>`],
      [t('الانهيار', 'crash'), !c || c.known == null ? nd() : c.known === false ? `<b class="warn">${t('غير معروف — لا دخول', 'unknown — no entries')}</b>` : c.active ? `<b class="bad">${t('انهيار نشط — لا دخول', 'crash active — no entries')}</b>` : `<b class="good">${t('لا يوجد انهيار', 'no crash')}</b>`],
      [t('سبب منع الدخول الآن', 'entries blocked by now'), r.block == null ? `<span class="good">${t('لا يوجد', 'none')}</span>` : `<b class="bad">${esc(r.block)}</b>`],
      [t('الخسائر في صفقات اليوم المغلقة', 'losses among today\'s closed trades'), d.closed_today == null ? nd() : `<bdi class="n">${d.closed_today.filter(x => x.pnl_pct <= 0).length}</bdi> / <bdi class="n">${d.closed_today.length}</bdi>`],
      [t('آخر تحديث', 'updated'), d.updated ? `<bdi class="n">${esc(d.updated)}</bdi>` : nd()],
    ];
    return `<div class="kv">${rows.map(x => `<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>
      <div class="sm">${t('الحرب = الخسارة الثانية في آخر 5 صفقات مغلقة ← 10 د بلا دخول. الخادم يعرض الحالة الحالية فقط، لا سجلًا تاريخيًا.', 'WAR = 2nd loss in the last 5 closed trades → 10 min no entries. The server exposes the current state only, not a history.')}</div>`;
  },
  council: () => {
    const d = LIVE.data; if (!d) return freshness(); const k = ks('COUNCIL_LIVE'); const sq = filled();
    return `<div class="kv">
      <div><span><bdi class="n">COUNCIL_LIVE</bdi></span><b class="n ${k && k.state === 'on' ? 'on' : 'off'}">${k ? (k.state === 'on' ? 'ON' : k.state === 'off' ? 'OFF' : esc(k.state || '—')) : nd()}</b></div>
      <div><span>${t('مرشحو الجولة', 'round candidates')}</span><b><bdi class="n">${sq.length}</bdi> / 6</b></div></div>
      <div class="sm">${(k && k.state === 'off' ? t('المجلس السباعي لا يصوّت حيًا الآن (COUNCIL_LIVE=OFF). قاعدته: 4 من 7 (المصوّتون الفعليون الآن: 6). متوسط الشركاء ≥65 يخص لوحة الشركاء (A16).', 'The 7-seat council is not voting live now (COUNCIL_LIVE=OFF). Its rule: 4 of 7 (actual voters now: 6). The partners\' average ≥65 belongs to the partners panel (A16).') + ' ' : '') + t('أصوات المقاعد السبعة والميزانية لا يرسلها الخادم العام بعد.', 'The public server does not send the 7 seat votes or the budget yet.')}</div>`;
  },
  market: () => {
    const d = LIVE.data; if (!d) return freshness(); const c = d.crash || {};
    const crash = c.known == null ? nd() : c.known === false ? `<b class="warn">${t('غير معروف', 'unknown')}</b>` : c.active ? `<b class="bad">ON</b>` : `<b class="good">${t('لا', 'no')}</b>`;
    const war = d.war == null ? nd() : d.war === 'active' ? `<b class="bad">ON</b>` : `<b class="good">${t('لا', 'no')}</b>`;
    const b = d.round && d.round.block;
    return `<div class="kv"><div><span>${t('الانهيار', 'crash')}</span><b>${crash}</b></div><div><span>${t('الحرب', 'war')}</span><b>${war}</b></div>
      <div><span>${t('منع الدخول (حرب/انهيار/حدود يومية/حظر الاقتراحات)', 'entry block (war/crash/daily caps/blackout)')}</span><b>${b == null ? `<span class="good">${t('لا يوجد', 'none')}</span>` : `<span class="bad">${esc(b)}</span>`}</b></div></div>`;
  },
  livesw: () => {
    const d = LIVE.data; if (!d) return freshness(); const live = ks('TAKHTOUKH_LIVE'), br = ks('THREECOMMAS_SPOT_LIVE_ENABLED'), fk = ks('FORCED_ENTRY_KILL');
    const w = x => (x == null ? nd() : `<b class="n ${x.state === 'on' ? 'on' : 'off'}">${x.state === 'on' ? 'ON' : x.state === 'off' ? 'OFF' : esc(x.state || '—')}</b>`);
    return `<div class="kv"><div><span>${t('التداول الحقيقي', 'live trading')} <bdi class="n">TAKHTOUKH_LIVE</bdi></span>${w(live)}</div><div><span>${t('الوسيط', 'broker')} <bdi class="n">THREECOMMAS_SPOT_LIVE_ENABLED</bdi></span>${w(br)}</div><div><span>${t('إيقاف الدخول', 'entry kill')} <bdi class="n">FORCED_ENTRY_KILL</bdi></span>${w(fk)}</div><div><span>${t('الوضع', 'mode')}</span><b>${esc(d.mode || NODATA())}</b></div></div>`;
  },
  relay: () => (LIVE.data ? (LIVE.ok ? `<span class="good">● ${t('متصل', 'connected')}</span>` : `<span class="warn">${t('غير موثوق', 'unreliable')}</span>`) : LIVE.fails ? `<span class="warn">${t('الخادم يستيقظ…', 'server waking…')}</span>` : nd()),
  gshadow: () => {
    const d = LIVE.data; const g = d && (d.g_shadow || d.score_gap || null);
    const fields = `<div class="kv sm"><div><span><bdi class="n">G_shadow</bdi></span><b>${t('درجة G الظل لكل مرشح', 'G shadow score per candidate')}</b></div><div><span><bdi class="n">shadow_would_cross_65</bdi></span><b>${t('هل كانت ستتجاوز 65؟ (سجل فقط)', 'would it cross 65? (log only)')}</b></div></div>`;
    if (!g) return notWired(`<div class="sm">${t('هذه الحقول تُكتب في سجل takhtoukh_score_gap فقط (PR #110 مدموج) ولا تؤثر على قرارات التداول الحي. صفحة البيانات العامة لا تعرضها بعد.', 'These fields are written to the takhtoukh_score_gap log only (PR #110 merged) and do not affect live decisions. The public data page does not expose them yet.')}</div>`) + fields;
    const rows = Array.isArray(g) ? g : [g];
    return `<div class="tw"><table class="t"><thead><tr><th>${t('العملة', 'coin')}</th><th>G_shadow</th><th>${t('تتجاوز 65؟', 'cross 65?')}</th></tr></thead><tbody>${rows.map(r => `<tr><td>${sym(r.symbol)}</td><td>${num(r.G_shadow, 1)}</td><td>${r.shadow_would_cross_65 == null ? nd() : r.shadow_would_cross_65 ? '✓' : '✗'}</td></tr>`).join('')}</tbody></table></div>` + fields;
  },
};

export function fillLive(root = document) {
  root.querySelectorAll('[data-live]').forEach(el => { const f = R[el.dataset.live]; if (f) { try { el.innerHTML = f(); } catch (e) { el.innerHTML = nd(); } } });
}

/* ---------- live panels for pages ---------- */
const LP = (key, ar, en, extra = {}) => panel({ ar, en, live: true, tag: ['run'], src: extra.src || 'GET /v/…/data (public, read-only)', body: `<div data-live="${key}"></div>`, cls: 'lv ' + (extra.cls || ''), tipDo: extra.tipDo, opens: extra.opens });
export const livePanels = {
  status: () => LP('status', 'الحالة الحية', 'Live status', { tipDo: ['وضع التشغيل والوسيط وعمر البيانات', 'Run mode, transport and data age'] }),
  round: () => LP('round', 'الجولة الحالية (20 د)', 'Current round (20 min)', { tipDo: ['الجولة الجارية ووقت نهايتها بتوقيت UTC (والرياض ثانوي)', 'The running round and its end in UTC (Riyadh secondary)'], opens: ['#rounds', '#rounds'] }),
  squares: () => LP('squares', 'الخانات الست', 'The six squares', { cls: 'wide', tipDo: ['المرشحون في الجولة ودرجاتهم مقابل 65 وفحوص الشارت', 'Round candidates, scores vs 65 and chart checks'] }),
  open: () => LP('open', 'الصفقات المفتوحة', 'Open positions', { tipDo: ['المراكز المفتوحة الآن بالنسبة المئوية', 'Positions open now, in percent'] }),
  closed: () => LP('closed', 'صفقات اليوم المغلقة', 'Closed today', { tipDo: ['نتائج صفقات اليوم بالنسبة المئوية فقط', "Today's results in percent only"] }),
  safety: () => LP('safety', 'الانهيار والحرب', 'Crash & war', { tipDo: ['أي منهما نشط يمنع الدخول', 'Either one active blocks entries'] }),
  gates: () => LP('gates', 'مفاتيح الإيقاف (قراءة فقط)', 'Kill switches (read-only)', { tipDo: ['حالة المفاتيح على الخادم كما هي', 'Switch states on the server, as-is'], opens: ['#master', '#master'] }),
  partners: () => LP('partners', 'درجات ثقة الشركاء', 'Partner confidence scores', { cls: 'wide', tipDo: ['الشارت والتدفقات والرياضيات ومتوسطها مقابل 65 لكل مرشح', 'Chart, flows and math per candidate and their average vs 65'], opens: ['#partners', '#partners'] }),
  checks: () => LP('checks', 'فحوص الشارت +2/+7/+12', 'Chart checks +2/+7/+12', { tipDo: ['نتيجة كل فحص لكل مرشح في الجولة', 'Each check result per round candidate'], opens: ['#chart', '#chart'] }),
  pnl: () => LP('pnl', 'الربح والخسارة اليوم (٪)', "Today's P/L (%)", { tipDo: ['ملخص نسب الصفقات المغلقة والمفتوحة', 'Summary of closed and open trade percentages'] }),
  war: () => LP('war', 'سجل الحرب والانهيار', 'War & crash log', { tipDo: ['الحرب والانهيار وسبب منع الدخول الآن', 'War, crash and the current entry block'] }),
  council: () => LP('council', 'المجلس — الحالة الحية', 'Council — live state', { tipDo: ['مفتاح COUNCIL_LIVE وعدد مرشحي الجولة', 'COUNCIL_LIVE switch and the round candidate count'], opens: ['#council', '#council'] }),
  market: () => LP('market', 'حالة السوق', 'Market state', { tipDo: ['الانهيار والحرب وسبب منع الدخول', 'Crash, war and the entry block'] }),
  livesw: () => LP('livesw', 'التداول الحقيقي — الحالة على الخادم', 'Live trading — server state', { tipDo: ['حالة مفاتيح التداول الحقيقي كما هي على الخادم', 'Live-trading switches as they are on the server'], opens: ['#master', '#master'] }),
  gshadow: () => panel({ ar: 'إضافات G (ظل)', en: "G's additions (shadow)", live: true, tag: ['sh'], src: 'takhtoukh_score_gap · PR #110', body: `<div data-live="gshadow"></div>`, cls: 'lv', tipDo: ['حقول G الحسابية الظلية — سجل فقط ولا تؤثر على الحي', "G's shadow math fields — log only, never affect live"], opens: ['#g-shadow', '#g-shadow'] }),
};
export const liveStrip = () => `<div class="lv-strip"><span data-live="fresh"></span></div>`;
