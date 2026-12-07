/* T-186 / A62 (owner 7 Dec 2026 14:52-15:10): READ-ONLY pages for the full round pipeline in the MMB (simulation).
 *  - #pipeline: per-coin state from DeepSeek pick -> four scorers (Gemini, Claude, ChatGPT, G; 25% each; >= 60)
 *    -> «مرشحة للاختبار» -> tests +2/+7/+12 -> confirmed / excluded with reasons; the stall reason of the round.
 *  - #today-coins, #week-board, #month-board, #year-board: boards derived from ONE close ledger.
 * Arabic labels, English digits. GET only; no token, no key. Fail-closed: «الاتصال بالمحرك متعطل». */
/* Same-origin API paths, matching main's GET /api/data pattern. No token, no key, no cloud base. */
function engineUrl(sitePath) {
  return String(sitePath || '').replace(/^\/+/, '');
}

export const URLS = Object.freeze({ view: engineUrl('api/a62'), boards: engineUrl('api/a62-boards') });
export const POLL_MS = 15000;
export const ENGINE_DOWN_AR = 'الاتصال بالمحرك متعطل';
export const BANNER_AR = 'محاكاة فقط · التداول الحقيقي مقفول · بدون أوامر';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const n = (v, d = 2) => (v === null || v === undefined || !Number.isFinite(Number(v))) ? '—' : `<bdi class="n">${Number(v).toFixed(d)}</bdi>`;
const i0 = v => `<bdi class="n">${esc(v ?? 0)}</bdi>`;
const ROLE = { chatgpt: 'ChatGPT · الشموع', claude: 'Claude · التدفقات', gemini: 'Gemini · الدفتر', g: 'G · الرياضيات' };
const CLS = { closed: 'grn', confirmed: 'grn', candidate_for_test: 'amb', testing: 'amb', carried: 'grn', incomplete: 'amb', rejected: 'red', excluded: 'red', close_pending: 'amb', scoring: 'amb' };
const RES = { win: ['ناجحة', 'grn'], loss: ['خاسرة', 'red'], tie: ['تعادل', 'amb'] };

export function parseView(b) { return isObj(b) && b.source === 'MMB' && b.places_orders === false && b.available === true ? b : null; }
export function parseBoards(b) { return isObj(b) && b.source === 'MMB' && b.places_orders === false && b.available === true ? b : null; }

export function summaryHTML(s) {
  if (!isObj(s)) return '<span class="nd">—</span>';
  return `<div class="kv" data-a62-summary><div><span>عدد العملات</span><b>${i0(s.count)}</b></div><div><span>ناجحة</span><b>${i0(s.won)}</b></div><div><span>خاسرة</span><b>${i0(s.lost)}</b></div><div><span>تعادل</span><b>${i0(s.tie)}</b></div><div><span>إجمالي الربح (USDT)</span><b>${n(s.total_profit_usdt, 4)}</b></div><div><span>إجمالي الخسارة (USDT)</span><b>${n(s.total_loss_usdt, 4)}</b></div><div><span>الصافي (USDT)</span><b>${n(s.net_usdt, 4)}</b></div></div>`;
}
const tw = (head, rows, empty) => `<div class="tw"><table class="t"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${head.length}"><span class="nd">${empty}</span></td></tr>`}</tbody></table></div>`;

export function renderPipeline(v) {
  if (!v) return `<div class="eng-fail" role="status" data-engine-down>${ENGINE_DOWN_AR}</div>`;
  const r = v.current || {};
  const tests = c => (c.tests || []).map(x => `<span class="chip ${x.pass ? 'grn' : 'red'}" data-a62-test="${esc(x.t)}"><bdi class="n">${esc(x.t)}</bdi> ${x.pass ? '✓' : '✗ ' + (x.fails || []).map(esc).join(',')}</span>`).join(' ') || '<span class="nd">—</span>';
  const ORDER = { confirmed: 0, carried: 1, testing: 2, candidate_for_test: 2, close_pending: 3, closed: 4, scoring: 5, incomplete: 6, rejected: 7, excluded: 8 };
  const lad = c => c.ladder && Number.isFinite(Number(c.ladder.exit_px)) ? `<div class="sm" data-a62-ladder>نظام الدرج · خروج ${n(c.ladder.exit_px, 6)} · درجات ${i0(c.ladder.steps)}</div>` : '';
  const rows = [...(r.candidates || [])].sort((a, b) => (ORDER[a.state] ?? 9) - (ORDER[b.state] ?? 9)).map(c => `<tr data-a62-coin="${esc(c.symbol)}"><td><bdi class="n">${esc(c.symbol)}</bdi><div class="sm">دفعة ${i0(c.batch)}</div></td><td><span class="chip ${CLS[c.state] || 'amb'}" data-state="${esc(c.state)}">${esc(c.state_ar || c.state)}</span><div class="sm"><bdi class="n">${esc(c.reason || '')}</bdi></div>${lad(c)}</td>${Object.keys(ROLE).map(k => `<td>${c.scores && c.scores[k] != null ? n(c.scores[k], 1) : `<span class="nd">${esc((c.statuses || {})[k] || '—')}</span>`}</td>`).join('')}<td><b>${c.score != null ? n(c.score, 1) : '—'}</b></td><td>${tests(c)}</td><td class="sm">${esc(c.dsk || '')}</td></tr>`);
  const stall = r.stall ? `<div class="sticky-note" data-a62-stall>سبب التوقف: <b>${esc(r.stall_ar || r.stall)}</b></div>` : '';
  return `<div class="ribbon-warn" data-a62-banner>${BANNER_AR}</div>
  <div class="sm" style="margin:6px 0">المسار: الماسح (حتى 30) → DeepSeek (الحجم والعمق + خمس حالات رفض، ثم أعلى قيمة صافية بعد التكاليف) → MMB → ChatGPT وClaude وGemini وG بالتوازي (25٪ لكل واحد) → متوسط ≥ ${n(v.threshold, 0)} وA16 ≥ ${n(v.a16_threshold, 0)} → محرك الجولة (6 خانات) → اختبارات +2/+7/+12 → إغلاق الدقيقة 20 أو نظام الدرج → «عملات اليوم».</div>
  <div class="kv" data-a62-round><div><span>الجولة</span><b><bdi class="n">${esc(r.start || '—')}</bdi> (الرياض)</b></div><div><span>الجدول</span><b data-a62-seated>${i0(r.seated)}/${i0(r.table_size ?? 6)}</b></div><div><span>الدفعات</span><b>${i0(r.batches)}/${i0(r.max_batches)}</b></div><div><span>الحالة</span><b>${esc(r.status || '—')}</b></div></div>${stall}
  ${tw(['العملة', 'الحالة والسبب', ...Object.values(ROLE), 'الدرجة', 'الاختبارات', 'سبب ترشيح DeepSeek'], rows, 'لا مرشحين بعد')}`;
}

export function renderToday(b) {
  if (!b) return `<div class="eng-fail" role="status" data-engine-down>${ENGINE_DOWN_AR}</div>`;
  const t = b.today || {};
  const rounds = (t.rounds || []).map(r => `<h4 style="margin:10px 0 4px">جولة <bdi class="n">${esc(r.start)}</bdi></h4>` + tw(['العملة', 'الدخول', 'الإغلاق', 'الصافي USDT', '٪', 'النتيجة'], (r.rows || []).map(x => `<tr data-a62-close="${esc(x.symbol)}"><td><bdi class="n">${esc(x.symbol)}</bdi></td><td><bdi class="n">${esc(x.entry)}</bdi></td><td><bdi class="n">${esc(x.exit)}</bdi></td><td>${n(x.net_usdt, 4)}</td><td>${n(x.net_pct, 2)}</td><td><span class="chip ${(RES[x.result] || ['', 'amb'])[1]}">${esc((RES[x.result] || [x.result])[0])}</span></td></tr>`), '—')).join('');
  const pend = (t.pending || []).map(p => `<span class="chip amb" data-a62-pending="${esc(p.symbol)}"><bdi class="n">${esc(p.symbol)}</bdi> · ${esc(p.state_ar || p.state)}</span>`).join(' ');
  return `<div class="ribbon-warn">${BANNER_AR}</div><div class="sm">اليوم (الرياض): <bdi class="n">${esc(t.day || '—')}</bdi></div>${summaryHTML(t.summary)}${pend ? `<div class="sm" style="margin:6px 0">نتائج معلّقة: ${pend}</div>` : ''}${rounds || '<div class="nd" style="margin:8px 0">لا نتائج إغلاق مؤكدة اليوم بعد</div>'}`;
}

export function renderWeek(b) {
  if (!b) return `<div class="eng-fail" role="status" data-engine-down>${ENGINE_DOWN_AR}</div>`;
  const w = b.week || {};
  const days = (w.days || []).map(d => `<tr><td><bdi class="n">${esc(d.day)}</bdi></td><td>${i0(d.summary.count)}</td><td>${i0(d.summary.won)}</td><td>${i0(d.summary.lost)}</td><td>${n(d.summary.net_usdt, 4)}</td><td>${d.lock && d.lock.late_update ? '<span class="chip amb">تحديث متأخر</span>' : ''}</td></tr>`);
  return `<div class="sm">الأسبوع يبدأ <bdi class="n">${esc(w.week || '—')}</bdi> (الأحد 00:00 الرياض)</div>${summaryHTML(w.summary)}${tw(['اليوم', 'العدد', 'ناجحة', 'خاسرة', 'الصافي', ''], days, 'لا أيام مقفلة في هذا الأسبوع بعد')}`;
}

export function renderMonth(b) {
  if (!b) return `<div class="eng-fail" role="status" data-engine-down>${ENGINE_DOWN_AR}</div>`;
  const m = b.month || {};
  const past = ((b.archive || {}).months || []).map(x => `<tr><td><bdi class="n">${esc(x.month)}</bdi></td><td>${i0(x.summary.count)}</td><td>${n(x.summary.net_usdt, 4)}</td></tr>`);
  return `<div class="sm">الشهر <bdi class="n">${esc(m.month || '—')}</bdi> · أيام مقفلة ${i0(m.days)}</div>${summaryHTML(m.summary)}<h4>الأشهر المحفوظة</h4>${tw(['الشهر', 'العدد', 'الصافي'], past, 'لا أشهر منتهية بعد')}`;
}

export function renderYear(b) {
  if (!b) return `<div class="eng-fail" role="status" data-engine-down>${ENGINE_DOWN_AR}</div>`;
  const years = Object.entries(b.year || {});
  if (!years.length) return '<div class="nd" data-a62-year="empty">لا أسابيع مكتملة بعد — تُرحّل النتائج عند اكتمال كل أسبوع</div>';
  return years.map(([y, v]) => `<section data-a62-year="${esc(y)}"><h4>سنة <bdi class="n">${esc(y)}</bdi></h4>${summaryHTML(v.summary)}${tw(['الأسبوع', 'العدد', 'ناجحة', 'خاسرة', 'تعادل', 'الصافي'], (v.weeks || []).map(w => `<tr><td><bdi class="n">${esc(w.week)}</bdi></td><td>${i0(w.summary.count)}</td><td>${i0(w.summary.won)}</td><td>${i0(w.summary.lost)}</td><td>${i0(w.summary.tie)}</td><td>${n(w.summary.net_usdt, 4)}</td></tr>`), '—')}</section>`).join('');
}

const RENDER = { pipeline: (v, _b) => renderPipeline(v), today: (_v, b) => renderToday(b), week: (_v, b) => renderWeek(b), month: (_v, b) => renderMonth(b), year: (_v, b) => renderYear(b) };

export function paintAll(doc, state) {
  doc.querySelectorAll('[data-a62-mount]').forEach(el => { const f = RENDER[el.dataset.a62Mount]; if (f) el.innerHTML = f(state.view, state.boards); });
}

if (typeof document !== 'undefined' && typeof window !== 'undefined' && !globalThis.__A62_NO_AUTOSTART__) {
  const state = { view: null, boards: null };
  const get = async u => { try { const r = await fetch(u, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } };
  const load = async () => {
    if (!document.querySelector('[data-a62-mount]')) return;
    state.view = parseView(await get(URLS.view));
    state.boards = parseBoards(await get(URLS.boards));
    paintAll(document, state);
  };
  const soon = () => setTimeout(() => { paintAll(document, state); load(); }, 0);
  addEventListener('hashchange', soon);
  const main = document.getElementById('main');
  if (main && typeof MutationObserver === 'function') new MutationObserver(() => { if (document.querySelector('[data-a62-mount]:empty')) soon(); }).observe(main, { childList: true });
  setInterval(load, POLL_MS);
  load();
}
