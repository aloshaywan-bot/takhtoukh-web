/* T-187: Takhtoukh 2 layout pages (simulation, read-only). Rules page is verbatim Code Build 1.
 * Link status comes only from GET api/a62-spec; otherwise every line is «جاري التحقق». No invented statuses. */
import { CODE_BUILD_1 } from './t2-code-build-1.js';
export { CODE_BUILD_1 };
/* Same-origin API paths, matching main's GET /api/data pattern. No token, no key, no cloud base. */
function engineUrl(sitePath) {
  return String(sitePath || '').replace(/^\/+/, '');
}
export const URLS = Object.freeze({
  view: engineUrl('api/a62'),
  boards: engineUrl('api/a62-boards'),
  spec: engineUrl('api/a62-spec'),
});
export const ENGINE_DOWN_AR = 'الاتصال بالمحرك متعطل';
export const BANNER_AR = 'محاكاة فقط · التداول الحقيقي مقفول · بدون أوامر';
export const SPEC_PENDING_AR = 'جاري التحقق';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const n = (v, d = 2) => (v === null || v === undefined || !Number.isFinite(Number(v))) ? '\u2014' : `<bdi class="n">${Number(v).toFixed(d)}</bdi>`;
const i0 = v => `<bdi class="n">${esc(v ?? 0)}</bdi>`;
const ROLE = { chatgpt: 'ChatGPT \u00b7 \u0627\u0644\u0634\u0645\u0648\u0639', claude: 'Claude \u00b7 \u0627\u0644\u062a\u062f\u0641\u0642\u0627\u062a', gemini: 'Gemini \u00b7 \u0627\u0644\u062f\u0641\u062a\u0631', g: 'G \u00b7 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a' };
const CLS = { closed: 'grn', confirmed: 'grn', candidate_for_test: 'amb', testing: 'amb', carried: 'grn', incomplete: 'amb', rejected: 'red', excluded: 'red', close_pending: 'amb', scoring: 'amb' };

export function parseView(b) { return isObj(b) && b.source === 'MMB' && b.places_orders === false && b.available === true ? b : null; }
export function parseBoards(b) { return isObj(b) && b.source === 'MMB' && b.places_orders === false && b.available === true ? b : null; }

/* Fail-closed: never invent implemented true/false. Only explicit booleans from a read-only payload. */
export function parseSpec(b) {
  if (!isObj(b) || b.places_orders === true) return null;
  if (b.available === false) return null;
  const rows = Array.isArray(b.lines) ? b.lines : (Array.isArray(b.spec) ? b.spec : null);
  if (!rows) return null;
  const out = new Map();
  for (const row of rows) {
    if (!isObj(row) || typeof row.implemented !== 'boolean') continue;
    const ln = Number(row.line ?? row.n ?? row.index);
    if (!Number.isInteger(ln) || ln < 1) continue;
    let where = '';
    if (typeof row.where === 'string' && row.where) where = row.where;
    else if (typeof row.location === 'string' && row.location) where = row.location;
    else if (typeof row.file === 'string' && row.file) {
      const fl = row.file_line ?? row.lineno ?? row.at ?? row.src_line;
      where = Number.isInteger(Number(fl)) ? `${row.file}:${Number(fl)}` : row.file;
    }
    out.set(ln, { implemented: row.implemented, where });
  }
  return out;
}

export function summaryHTML(s) {
  if (!isObj(s)) return '<span class="nd">\u2014</span>';
  return `<div class="kv" data-a62-summary><div><span>عدد العملات</span><b>${i0(s.count)}</b></div><div><span>ناجحة</span><b>${i0(s.won)}</b></div><div><span>خاسرة</span><b>${i0(s.lost)}</b></div><div><span>تعادل</span><b>${i0(s.tie)}</b></div><div><span>إجمالي الربح (USDT)</span><b>${n(s.total_profit_usdt, 4)}</b></div><div><span>إجمالي الخسارة (USDT)</span><b>${n(s.total_loss_usdt, 4)}</b></div><div><span>الصافي (USDT)</span><b>${n(s.net_usdt, 4)}</b></div></div>`;
}
const tw = (head, rows, empty) => `<div class="tw"><table class="t"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${head.length}"><span class="nd">${empty}</span></td></tr>`}</tbody></table></div>`;

function stallHTML(r) {
  return (r && r.stall) ? `<div class="sticky-note" data-a62-stall>سبب التوقف: <b>${esc(r.stall_ar || r.stall)}</b></div>` : '';
}
function roundKV(r, attr = 'data-a62-round') {
  if (!isObj(r)) return `<div class="nd">\u2014</div>`;
  return `<div class="kv" ${attr}><div><span>الجولة</span><b><bdi class="n">${esc(r.start || '\u2014')}</bdi> (الرياض)</b></div><div><span>الجدول</span><b data-a62-seated>${i0(r.seated)}/${i0(r.table_size ?? 6)}</b></div><div><span>الدفعات</span><b>${i0(r.batches)}/${i0(r.max_batches)}</b></div><div><span>الحالة</span><b>${esc(r.status || '\u2014')}</b></div></div>${stallHTML(r)}`;
}
function lastDskHTML(d) {
  if (!isObj(d)) return '';
  const picks = Array.isArray(d.picks) ? d.picks : [];
  const rejs = Array.isArray(d.rejections) ? d.rejections : [];
  const pickRows = picks.map(p => {
    const sym = isObj(p) ? (p.symbol || '') : p;
    const note = isObj(p) ? (p.note || p.reason || '') : '';
    return `<tr data-a62-dsk-pick="${esc(sym)}"><td><bdi class="n">${esc(sym)}</bdi></td><td class="sm">${esc(note)}</td></tr>`;
  });
  const rejRows = rejs.map(p => {
    const sym = isObj(p) ? (p.symbol || '') : p;
    const reasons = isObj(p) && Array.isArray(p.reasons) ? p.reasons.join(', ') : (isObj(p) ? (p.reason || '') : '');
    const note = isObj(p) ? (p.note || '') : '';
    return `<tr data-a62-dsk-rej="${esc(sym)}"><td><bdi class="n">${esc(sym)}</bdi></td><td class="sm"><bdi class="n">${esc(reasons)}</bdi></td><td class="sm">${esc(note)}</td></tr>`;
  });
  const err = d.error ? `<div><span>خطأ</span><b><bdi class="n">${esc(d.error)}</bdi></b></div>` : '';
  return `<div class="t2-dsk" data-a62-lastdsk><div class="kv"><div><span>المصدر</span><b>${esc(d.source || '\u2014')}</b></div><div><span>المطلوب</span><b>${i0(d.need)}</b></div>${err}</div><h4>اختيارات DeepSeek</h4>${tw(['العملة', 'ملاحظة'], pickRows, 'لا اختيارات في هذه الدفعة')}<h4>الرفض</h4>${tw(['العملة', 'السبب', 'ملاحظة'], rejRows, 'لا رفض مسجّل')}</div>`;
}
const T2_LINKS = [
  ['t2-rules', 'قواعد اختيار العملات'],
  ['t2-mmb', 'الماذربورد'],
  ['t2-deepseek', 'مرحلة DeepSeek'],
  ['t2-scorers', 'المقيّمون الأربعة'],
  ['pipeline', 'مسار الجولة'],
  ['today-coins', 'عملات اليوم'],
  ['week-board', 'اللوحة الأسبوعية'],
  ['month-board', 'اللوحة الشهرية'],
  ['year-board', 'خسائر ونجاح عملات الجدول'],
  ['t2-status', 'حالة المحاكاة'],
];
function t2Links() {
  return `<div class="tiles t2-links">${T2_LINKS.map(([k, ar]) => `<a class="tile" href="#${k}"><b>${esc(ar)}</b><small>#${k}</small></a>`).join('')}</div>`;
}

export function renderRules(text = CODE_BUILD_1, spec = null) {
  const raw = String(text ?? '');
  const lines = raw.split('\n');
  const map = spec instanceof Map ? spec : parseSpec(spec);
  const rows = lines.map((line, i) => {
    const ln = i + 1;
    const st = map && map.get(ln);
    let status;
    if (st && typeof st.implemented === 'boolean') {
      const where = st.where ? ` \u00b7 <bdi class="n">${esc(st.where)}</bdi>` : '';
      status = st.implemented
        ? `<span class="chip grn" data-t2-spec="${ln}" data-implemented="true">مرتبط${where}</span>`
        : `<span class="chip red" data-t2-spec="${ln}" data-implemented="false">غير مرتبط${where}</span>`;
    } else {
      status = `<span class="chip amb" data-t2-spec="${ln}" data-implemented="pending">${SPEC_PENDING_AR}</span>`;
    }
    return `<tr data-t2-line="${ln}"><td class="t2-spec-n"><bdi class="n">${ln}</bdi></td><td class="t2-spec-line"><pre dir="ltr"><bdi class="n">${esc(line)}</bdi></pre></td><td class="t2-spec-st">${status}</td></tr>`;
  }).join('');
  return `<div class="ribbon-warn">${BANNER_AR}</div><div class="sm t2-spec-src">المصدر: Takhtoukh 2 Code Build 1 — النص الأصلي حرفًا بحرف، بلا اختصار. حالة الربط من <bdi class="n">GET api/a62-spec</bdi> للقراءة فقط؛ إن لم يتوفر الرد تظهر «${SPEC_PENDING_AR}».</div><div class="tw t2-spec-wrap"><table class="t t2-spec" data-t2-spec-table><thead><tr><th>#</th><th>النص</th><th>الربط</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

export function renderMmb(v) {
  if (!v) return `<div class="eng-fail" role="status" data-engine-down>${ENGINE_DOWN_AR}</div>`;
  const locked = v.places_orders === false;
  const seq = v.sequence ? `<div><span>التسلسل</span><b><bdi class="n">${esc(v.sequence)}</bdi></b></div>` : '';
  const kv = `<div class="kv" data-a62-mmb><div><span>المصدر</span><b>${esc(v.source || '\u2014')}</b></div><div><span>الوضع</span><b><bdi class="n">${esc(v.mode || '\u2014')}</bdi></b></div><div><span>الأوامر</span><b>${locked ? 'مقفول — لا يضع أوامر' : esc(String(v.places_orders))}</b></div><div><span>للقراءة فقط</span><b>${v.read_only === true ? 'نعم' : (v.read_only === false ? 'لا' : '\u2014')}</b></div><div><span>الشبكة</span><b><bdi class="n">${esc(v.grid || '\u2014')}</bdi></b></div><div><span>الآن (الرياض)</span><b><bdi class="n">${esc(v.now || '\u2014')}</bdi></b></div><div><span>الحد</span><b>${n(v.threshold, 0)}</b></div><div><span>حد A16</span><b>${n(v.a16_threshold, 0)}</b></div>${seq}</div>`;
  const run = isObj(v.runner) ? `<div class="kv" data-a62-runner><div><span>ticks</span><b>${i0(v.runner.ticks)}</b></div><div><span>آخر خطأ</span><b>${v.runner.last_error == null || v.runner.last_error === '' ? '\u2014' : `<bdi class="n">${esc(v.runner.last_error)}</bdi>`}</b></div></div>` : '';
  return `<div class="ribbon-warn">${BANNER_AR}</div><p class="sm">القيم أدناه من <bdi class="n">GET api/a62</bdi> كما سجّلها الماذربورد. النص الأصلي لقواعد التوجيه في <a href="#t2-rules">قواعد اختيار العملات</a>.</p>${kv}<h3 class="t2-h">الجولة الحالية</h3>${roundKV(v.current)}${isObj(v.previous) ? `<h3 class="t2-h">الجولة السابقة</h3>${roundKV(v.previous, 'data-a62-previous')}` : ''}${run}`;
}

export function renderDeepSeek(v) {
  if (!v) return `<div class="eng-fail" role="status" data-engine-down>${ENGINE_DOWN_AR}</div>`;
  const r = v.current || {};
  const rows = (r.candidates || []).map(c => `<tr data-a62-coin="${esc(c.symbol)}"><td><bdi class="n">${esc(c.symbol)}</bdi><div class="sm">دفعة ${i0(c.batch)}</div></td><td><span class="chip ${CLS[c.state] || 'amb'}">${esc(c.state_ar || c.state)}</span></td><td class="sm"><bdi class="n">${esc(c.dsk || '\u2014')}</bdi></td></tr>`);
  const prev = isObj(v.previous) && isObj(v.previous.last_dsk) ? `<h3 class="t2-h">آخر اختيار في الجولة السابقة</h3>${lastDskHTML(v.previous.last_dsk)}` : '';
  return `<div class="ribbon-warn">${BANNER_AR}</div><p class="sm">ترشيح DeepSeek وأسباب الرفض كما وردت من الماذربورد. القواعد حرفًا بحرف في <a href="#t2-rules">قواعد اختيار العملات</a>.</p><h3 class="t2-h">آخر اختيار في الجولة الحالية</h3>${lastDskHTML(r.last_dsk) || '<div class="nd">لا بيانات اختيار بعد</div>'}<h3 class="t2-h">العملات في الجولة (سبب الترشيح)</h3>${tw(['العملة', 'الحالة', 'سبب ترشيح DeepSeek'], rows, 'لا مرشحين بعد')}${prev}`;
}

export function renderScorers(v) {
  if (!v) return `<div class="eng-fail" role="status" data-engine-down>${ENGINE_DOWN_AR}</div>`;
  const r = v.current || {};
  const names = Array.isArray(v.scorers) && v.scorers.length ? v.scorers : Object.keys(ROLE);
  const roles = names.map(k => ROLE[k] || k);
  const cards = names.map(k => `<div class="t2-role"><b>${esc(ROLE[k] || k)}</b><div class="sm"><bdi class="n">${esc(k)}</bdi> \u00b7 25\u066a</div></div>`).join('');
  const rows = (r.candidates || []).map(c => `<tr data-a62-coin="${esc(c.symbol)}"><td><bdi class="n">${esc(c.symbol)}</bdi></td>${names.map(k => `<td>${c.scores && c.scores[k] != null ? n(c.scores[k], 1) : `<span class="nd">${esc((c.statuses || {})[k] || '\u2014')}</span>`}</td>`).join('')}<td><b>${c.score != null ? n(c.score, 1) : '\u2014'}</b></td><td>${c.a16 != null ? n(c.a16, 1) : '\u2014'}</td><td><span class="chip ${CLS[c.state] || 'amb'}">${esc(c.state_ar || c.state)}</span></td></tr>`);
  return `<div class="ribbon-warn">${BANNER_AR}</div><p class="sm">المقيّمون الأربعة فقط (ChatGPT للشموع، Claude للتدفقات، Gemini لدفتر الأوامر، G للرياضيات). الحد ${n(v.threshold, 0)} \u00b7 حد A16 ${n(v.a16_threshold, 0)}.</p><div class="t2-roles">${cards}</div>${tw(['العملة', ...roles, 'المجموع', 'A16', 'الحالة'], rows, 'لا مرشحين بعد')}`;
}

export function renderStatus(v, b) {
  if (!v && !b) return `<div class="eng-fail" role="status" data-engine-down>${ENGINE_DOWN_AR}</div>`;
  const locked = v && v.places_orders === false;
  const mode = (v && v.mode) ? esc(v.mode) : '\u2014';
  const kv = v ? `<div class="kv" data-a62-status><div><span>الوضع</span><b><bdi class="n">${mode}</bdi></b></div><div><span>التداول الحقيقي</span><b>${locked ? 'مقفول' : esc(String(v.places_orders))}</b></div><div><span>الأوامر</span><b>${locked ? 'بدون أوامر' : esc(String(v.places_orders))}</b></div><div><span>للقراءة فقط</span><b>${v.read_only === true ? 'نعم' : (v.read_only === false ? 'لا' : '\u2014')}</b></div><div><span>الآن (الرياض)</span><b><bdi class="n">${esc(v.now || '\u2014')}</bdi></b></div><div><span>الشبكة</span><b><bdi class="n">${esc(v.grid || '\u2014')}</bdi></b></div></div>` : '';
  const run = v && isObj(v.runner) ? `<div class="kv"><div><span>ticks</span><b>${i0(v.runner.ticks)}</b></div><div><span>آخر خطأ</span><b>${v.runner.last_error == null || v.runner.last_error === '' ? '\u2014' : `<bdi class="n">${esc(v.runner.last_error)}</bdi>`}</b></div></div>` : '';
  const today = b ? `<h3 class="t2-h">ملخص اليوم</h3><div class="sm">اليوم (الرياض): <bdi class="n">${esc((b.today || {}).day || '\u2014')}</bdi></div>${summaryHTML((b.today || {}).summary)}` : '';
  return `<div class="ribbon-warn">${BANNER_AR}</div>${kv}${v ? `<h3 class="t2-h">الجولة الحالية</h3>${roundKV(v.current)}` : ''}${today}${run}`;
}

export function renderHome(v, b) {
  if (!v && !b) return `<div class="eng-fail" role="status" data-engine-down>${ENGINE_DOWN_AR}</div>`;
  const r = (v && v.current) || {};
  const locked = v && v.places_orders === false;
  const mode = (v && v.mode) ? `<bdi class="n">${esc(v.mode)}</bdi>` : '\u2014';
  const today = b && b.today;
  const stall = r.stall ? `<div><span>التوقف</span><b>${esc(r.stall_ar || r.stall)}</b></div>` : '';
  const todayBlock = today ? `<div class="sm" style="margin:8px 0 4px">ملخص اليوم <bdi class="n">${esc(today.day || '\u2014')}</bdi></div>${summaryHTML(today.summary)}` : '<div class="nd">لا ملخص لليوم بعد</div>';
  return `<div class="ribbon-warn">${BANNER_AR}</div><div class="kv t2-home-kv" data-a62-home><div><span>الجولة</span><b><bdi class="n">${esc(r.start || '\u2014')}</bdi></b></div><div><span>الجدول</span><b class="t2-seated" data-a62-seated>${i0(r.seated)}/${i0(r.table_size ?? 6)}</b></div><div><span>الحالة</span><b>${esc(r.status || '\u2014')}</b></div><div><span>الوضع</span><b>${mode}</b></div><div><span>التداول الحقيقي</span><b>${locked ? 'مقفول' : (v ? esc(String(v.places_orders)) : '\u2014')}</b></div>${stall}</div>${todayBlock}${t2Links()}`;
}

const RENDER = {
  rules: (_v, _b, spec) => renderRules(CODE_BUILD_1, spec),
  mmb: (v) => renderMmb(v),
  deepseek: (v) => renderDeepSeek(v),
  scorers: (v) => renderScorers(v),
  status: (v, b) => renderStatus(v, b),
  home: (v, b) => renderHome(v, b),
};

export function paintT2(doc, state) {
  doc.querySelectorAll('[data-a62-mount]').forEach(el => {
    const f = RENDER[el.dataset.a62Mount];
    if (f) el.innerHTML = f(state.view, state.boards, state.spec);
  });
}

if (typeof document !== 'undefined' && typeof window !== 'undefined' && !globalThis.__T2_NO_AUTOSTART__) {
  const state = { view: null, boards: null, spec: null };
  const get = async u => { try { const r = await fetch(u, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; } };
  const load = async () => {
    if (!document.querySelector('[data-a62-mount]')) return;
    state.view = parseView(await get(URLS.view));
    state.boards = parseBoards(await get(URLS.boards));
    state.spec = parseSpec(await get(URLS.spec));
    paintT2(document, state);
  };
  const soon = () => setTimeout(() => { paintT2(document, state); load(); }, 0);
  addEventListener('hashchange', soon);
  const main = document.getElementById('main');
  if (main && typeof MutationObserver === 'function') new MutationObserver(() => { if (document.querySelector('[data-a62-mount]:empty')) soon(); }).observe(main, { childList: true });
  setInterval(load, 15000);
  load();
}
