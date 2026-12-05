/* Shared page blocks used by both the crypto side (CHATGPT_MAP_ORIGINAL.md) and the stocks
 * mirror (STOCKS_MAP_G.md, A11). Each block quotes its source; numbers come from the maps only. */
import { S, t, esc, n, nodata, NODATA, tag, need, own, prop, chip, proxy, shadowTag, demoChip, quote, panel, kv, table, pageHead, coin, drawerBtn, jsonPre, tip } from './ui.js';
import { DEMO } from './demo-data.js';
import { livePanels as LV, liveStrip } from './live.js';
import { GATES, ENGINE_MODES, ENDPOINTS, PAGE_ENDPOINTS, SOURCES, REPO, repoLink, createAdapter, TRANSLATE_INTEL, INTEL_IMPORTANCE, normalizeImportance } from './adapter.js';

export const isS = m => m === 'stocks';
export const D = m => (isS(m) ? DEMO.stocks.decision : DEMO.crypto.decision);
export const SYM = m => D(m).symbol;

/* ---------------- Seats (map sec 16.1; stocks sec 16) ---------------- */
export const SEATS = [
  { id: 'chatgpt-chart', name: 'ChatGPT', k: 'GPT', col: '#10a37f', key: 'OPENAI_API_KEY', base: 'OPENAI_API_BASE', model: 'gpt-5-mini', counts: 'yes',
    role: ['بروفيسور الشارت + البوابة الأخيرة', 'chart professor + last gate'] },
  { id: 'grok-sentiment-risk', name: 'Grok', k: 'GRK', col: '#111', key: 'XAI_API_KEY', base: 'XAI_API_BASE', model: 'grok-4.3', counts: 'yes',
    role: ['مشاعر X + مخاطر + استخبارات', 'X sentiment + risk + intel'], roleS: ['مشاعر + مخاطر + استخبارات SEC/تداول/نتائج', 'sentiment, filings, earnings risk'] },
  { id: 'claude-news', name: 'Claude', k: 'CLD', col: '#c96442', key: 'CLAUDE_API_KEY (alias ANTHROPIC_API_KEY)', base: 'CLAUDE_API_BASE (alias ANTHROPIC_API_BASE)', model: 'claude-haiku-5-5', counts: 'yes',
    role: ['قرار عبدالله: التدفقات/السيولة؛ الكود حاليًا: أخبار', "Abdullah's decision: flows/liquidity; code today: news"], roleS: ['التدفقات/السيولة النقدية', 'cash flows / liquidity'] },
  { id: 'deepseek-numbers', name: 'DeepSeek', k: 'DSK', col: '#4d6bfe', key: 'DEEPSEEK_API_KEY', base: 'DEEPSEEK_API_BASE', model: 'deepseek-flash', counts: 'yes',
    role: ['أرقام/مؤشرات', 'numbers / indicators'] },
  { id: 'mistral-risk', name: 'Mistral', k: 'MST', col: '#fa520f', key: 'MISTRAL_API_KEY', base: 'MISTRAL_API_BASE', model: 'mistral-large-latest', counts: 'yes',
    role: ['مخاطر', 'risk'], roleS: ['مخاطر: فجوة، إيقاف، نتائج، اتساع السوق', 'risk: gap, halt, earnings, breadth'] },
  { id: 'gemini-liquidity', name: 'Gemini', k: 'GEM', col: '#4285f4', key: 'GEMINI_API_KEY', base: 'GEMINI_OPENAI_BASE', model: 'gemini-3.5-flash', counts: 'adv',
    role: ['سيولة (استشاري — لا يُحتسب صوته؛ voting=False)', 'liquidity (advisory — voting=False)'] },
  { id: 'qwen-meme', sid: 'qwen-asia', name: 'Qwen', k: 'QWN', col: '#615ced', key: 'DASHSCOPE_API_KEY / QWEN_API_KEY', base: 'DASHSCOPE_API_BASE', model: 'qwen-flash', counts: 'off',
    role: ['ميم + أخبار آسيا (مطفأ ما لم COUNCIL_QWEN_ENABLED=1)', 'memes + Asia news (off unless COUNCIL_QWEN_ENABLED=1)'], roleS: ['أخبار آسيا وتداول — لم يعد ماسح ميم', 'Asia / Tadawul news — no longer a meme screener'] },
  { id: 'g', name: 'G', k: 'G', col: '#0033cc', key: null, base: '—', model: '—', counts: 'yes7',
    role: ['منسق + المصوّت السابع (g_score) + الحسابات الرياضية (A9) + أخبار عبر Grok', 'coordinator + 7th voter (g_score) + math (A9) + news via Grok'] },
];
export const avatar = (name, col) => `<span class="avatar" style="background:${col}">${esc(name.slice(0, 2))}</span>`;

/* ---------------- Trades counters (sec 11 / stocks sec 11) ---------------- */
export function tradesCard(m, compact = false) {
  const tr = isS(m) ? DEMO.stocks.trades : DEMO.crypto.trades;
  const cur = isS(m) ? ' USD' : '';
  const row2 = isS(m) ? ['الفجوات وما قبل الافتتاح', 'gaps + pre-market'] : ['الميم + الانفجارات', 'memes + explosions'];
  const body = `
  <div class="row sb"><b>${t(isS(m) ? 'صفقات اليوم — الأسهم' : 'صفقات اليوم', isS(m) ? "Today's stocks trades" : "Today's trades")}</b>${shadowTag()}${demoChip()}</div>
  ${kv([[t('العدد', 'count'), n(tr.count)], [t('ربح $', 'won $'), n(tr.won.toFixed(2) + cur)], [t('خسارة $', 'lost $'), n(tr.lost.toFixed(2) + cur)], [t('صافي $', 'net $'), n('+' + tr.net.toFixed(2) + cur)], [t('صافي %', 'net %'), NODATA()]])}
  <div class="row" style="margin-top:6px"><b>${t('حقيقي', 'real')}</b>${chip(t('حقيقي', 'real'), 'red')}<span class="sm">${NODATA()}</span></div>
  <div class="row" style="margin-top:6px"><b>${t(row2[0], row2[1])}</b>${shadowTag()}<span class="sm">${t('لا صفقات', 'no trades')}</span></div>
  <div class="row" style="margin-top:4px"><span class="sm">${t('مراكز مفتوحة: «غير محققة» — لا تُضاف للصافي', 'Open positions: «unrealized» — never added to net')}</span></div>
  ${compact ? '' : `<div class="sticky-note">${t('لا يُخلط الحقيقي مع الظل في مجموع واحد. حد اليوم = منتصف الليل بتوقيت الرياض. الصافي % = صفقات الجولات المغلقة فقط بعد الرسوم والانزلاق ÷ رأس المال عند 00:00 الرياض.', 'Real and shadow are never summed together. Day boundary = Riyadh midnight. Net % = closed round trades only, after fees and slippage ÷ equity at 00:00 Riyadh.')}${isS(m) ? ' ' + t('لا يُجمع الدولار مع الريال بلا سطر تحويل. جلسة أمريكا العادية في الشتاء تنتهي 00:00 الرياض؛ الصفقة المغلقة بعد منتصف الليل تتبع اليوم التالي.', 'USD and SAR are never summed without a conversion line. US regular session in winter ends 00:00 Riyadh; a trade closing after midnight belongs to the next Riyadh day.') : ''}</div>`}`;
  return panel({ ar: isS(m) ? 'الصفقات — الأسهم' : 'الصفقات', en: 'Trades counters', tag: ['sh'], src: isS(m) ? '/stocks/trades' : '127.0.0.1:8792 /real_data.json · shadow logs', body,
    tipDo: ['عدّاد صفقات اليوم: حقيقي وظل منفصلان', "Today's trade counters: real and shadow kept apart"], opens: ['سجل القرارات', 'Decision log'] });
}

/* ---------------- Mission ring (A6) ---------------- */
export function missionRing(m) {
  const ring = `<svg class="ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="60" cy="60" r="50" fill="none" stroke="var(--acc)" stroke-width="10" stroke-dasharray="2 6" opacity=".5"/><text x="60" y="56" text-anchor="middle" font-family="JetBrains Mono" font-size="15" font-weight="700" fill="var(--ink)">— %</text><text x="60" y="76" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="var(--dim)">/ 5%</text></svg>`;
  const body = `<div class="row" style="gap:14px;flex-wrap:nowrap">${ring}<div>
   <div><b>${t('مهمة اليوم: X٪ من 5٪', "Today's mission: X% of 5%")}</b></div>
   ${kv([[t('ظل', 'shadow'), NODATA()], [t('حقيقي', 'real'), NODATA()]])}
   <div class="sm">${t('هدف فقط — لا يفرض دخولًا، ولا يرخّي وقفًا أو بوابة، ولا يرفع الحجم، وليس وعدًا.', 'A target only — never forces an entry, loosens a stop or gate, raises size, and is never a promise.')}</div></div></div>`;
  return panel({ ar: 'مهمة الـ5٪', en: '5% mission', tag: ['sh', own('A6')], src: isS(m) ? 'daily_target (stocks book)' : 'daily_target.summary()', body, wait: !isS(m),
    tipDo: ['هدف الفريق اليومي +5٪ صافي على الصفقات المغلقة (يوم الرياض)', 'Daily team target +5% net on closed trades (Riyadh day)'], opens: ['الوكلاء ومهمة 5٪', 'Agents & 5% mission'] });
}

/* ---------------- Old planner tile (A8) ---------------- */
export function oldPlannerTile() {
  return panel({ ar: 'المخطط القديم (ساعتين) — متوقف', en: 'Old planner (2h) — stopped', tag: ['stop', own('A8')], src: 'planner.py', cls: 'oldp', demo: false,
    body: `<div class="row sb"><span class="sm">${t('للقراءة فقط · ليس الجولة', 'read-only · not the round')}</span><b class="n bad">PLANNER_KILL=1</b></div>
    <div class="sm">${t('ساعتان = 12 خانة × 10 د (block_min 120, slot_min 10). لا تفاعل مع الخانات.', '2h = 12 slots × 10 min (block_min 120, slot_min 10). No slot interaction.')}</div>`,
    tipDo: ['محرك الساعتين القديم، موقوف', 'The old 2-hour engine, stopped'], opens: ['—', '—'] });
}

/* ---------------- Live gates (rule 3 / sec 10) ---------------- */
export function gatesPanel(m) {
  if (!isS(m)) return LV.gates();
  const rows = GATES[m].map(g => [`<bdi class="n">${g.name}</bdi>`, g.value == null ? `<span class="sm">${NODATA()}</span>` : `<b class="n ${g.blocking ? 'bad' : ''}">= ${g.value}</b>`]);
  return panel({ ar: isS(m) ? 'بوابات الأسهم (قراءة فقط)' : 'البوابات الخمس (قراءة فقط)', en: 'Live gates (read-only)', tag: ['run'], src: '/council/status', demo: false,
    body: kv(rows) + `<div class="sticky-note">${t('الإيقاف يمنع الدخول الجديد فقط — الخروج من المراكز المفتوحة يعمل دائمًا', 'The pause blocks new entries only — exits of open positions always run')}</div>
    <div class="row" style="margin-top:6px">${ENGINE_MODES[m].map(x => `<span class="chip dash"><bdi class="n">${x}</bdi> · ${NODATA()}</span>`).join('')}</div>
    <div class="sticky-note">${t('لا يوجد مسار كتابة. البوابات متغيرات بيئة على Render تُغيَّر يدويًا على الخادم.', 'No write path exists. Gates are Render env vars changed by hand on the server.')}</div>`,
    tipDo: ['يعرض بوابات الدخول الحقيقي للقراءة فقط', 'Shows the live-entry gates, read-only'], opens: ['زر التشغيل الرئيسي', 'Master switch'] });
}

/* ---------------- Decision "why?" drawer (sec 3) ---------------- */
export function whyHTML(m) {
  const d = D(m);
  const pf = ok => (ok ? `<b class="good">✓ pass</b>` : `<b class="bad">✕ fail</b>`);
  const rows = [
    ['engine', `<bdi class="n">${esc(d.engine || '—')}</bdi>`],
    ['nominated_by', `<bdi class="n">${esc((d.nominated_by || []).join(', '))}</bdi>`],
    ['g_score', n(d.g_score)],
    ['hard_blocks', d.hard_blocks.length ? esc(d.hard_blocks.join(',')) : pf(true)],
    ...(isS(m) ? [['sharia', `${esc(d.sharia.badge)} · data_ok ${d.sharia.data_ok}`], ['session', `<bdi class="n">${esc(d.session.venue + ' · ' + d.session.state)}</bdi> ${pf(d.session.rounds_allowed)}`], ['halt', pf(!d.halt.name && !d.halt.market)], ['earnings_block', pf(!d.earnings_block)]] : []),
    ['liquidity_blocks', d.liquidity_blocks.length ? esc(d.liquidity_blocks.join(',')) : pf(true)],
    ['expected_move', `${pf(d.expected_move.pass)} <bdi class="n">target ${d.expected_move.target_pct}%</bdi>`],
    ['chart_tests', d.chart_tests.map(c => `<bdi class="n">${c.t}</bdi> ${c.pass ? '✓' : '✕ ' + esc((c.fails || []).join(','))}`).join(' · ') + ` → <b class="n">${d.chart_pass}</b>`],
    ['council', `<bdi class="n">yes ${d.council.yes} / no ${d.council.no} / need ${d.council.need} · conf ${d.council.conf_avg}</bdi> ${pf(d.council.passed)}`],
    ['partners', d.partners.map(p => `<bdi class="n">${p.partner} ${p.vote} ${p.pct} · ${esc(p.reason_code)}</bdi>`).join('<br>')],
    ...(d.math_reading ? [['math_reading', `<bdi class="n">${d.math_reading.score_0_100} · ${d.math_reading.verdict} · ${d.math_reading.regime}</bdi>`]] : []),
    ['partners_result', `<bdi class="n">buy ${d.partners_result.buy} / skip ${d.partners_result.skip}</bdi> ${pf(d.partners_result.passed)}`],
    ['safety', `<bdi class="n">war ${d.safety.war} · crash ${d.safety.crash} · blackout ${d.safety.suggest_blackout}${d.safety.daily_caps ? ` · fees ${d.safety.daily_caps.fees_pct}% · loss ${d.safety.daily_caps.net_loss_pct}%` : ''}</bdi>`],
    ['action', `<bdi class="n">${esc(d.action)} · size ${d.size_pct_wallet}% · stop ${d.stop_pct}%</bdi>`],
    ['result', `<bdi class="n">${esc(d.result.exit)} · ${d.result.pnl_pct}% · $${d.result.pnl_usd_demo} (demo)</bdi>`],
    ['evidence', (d.evidence || []).map(e => `<span class="chip dash">${esc(e)}</span> <span class="sm">${t('دليل غير متوفر', 'evidence not available')}</span>`).join('<br>')],
  ];
  return `<p>${chip(isS(m) ? t('مسار الجولات — أسهم', 'rounds path — stocks') : t('مسار الجولات', 'rounds path'), 'acc')} ${shadowTag()} ${demoChip()}</p>
   <div class="tw"><table class="t"><tbody>${rows.map(r => `<tr><td><bdi class="n">${r[0]}</bdi></td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>
   ${!isS(m) ? `<p class="sm">${t('ملاحظة الخريطة: الحقلان "engine" و"source" أُضيفا للبناء من اليوم الأول [CLAUDE-ADD].', 'Map note: "engine" and "source" fields are built in from day one [CLAUDE-ADD].')}</p>` : ''}
   <h5>JSON</h5>${jsonPre(d)}`;
}

/* ---------------- Council rule + seats + shared budget (map sec 1 row 8; COUNCIL_DAILY_CAP; A16 stays in the partners panel) ---------------- */
export function councilRulePanel() {
  const nw = `<span class="nd">${t('بانتظار بيانات المحرك', 'waiting for engine data')}</span>`;
  const rows = SEATS.map(s => {
    const role = s.counts === 'adv' ? t('استشاري — لا يُحتسب صوته (voting=False)', 'advisory — vote not counted (voting=False)') : s.counts === 'off' ? t('مطفأ ما لم COUNCIL_QWEN_ENABLED=1', 'off unless COUNCIL_QWEN_ENABLED=1') : s.counts === 'yes7' ? t('المصوّت السابع — بالكود (g_score)', '7th voter — by code (g_score)') : t('مصوّت', 'voter');
    return `<div class="seatrow"><div>${avatar(s.name, s.col)} <b>${esc(s.name)}</b> <span class="sm">· ${role}</span></div>${kv([[t('الصوت (نعم/لا)', 'vote (yes/no)'), nw], [t('السبب', 'reason'), nw]])}</div>`;
  }).join('');
  const body = `<div class="quote"><div class="sm n">${t('الخريطة · الصفحات · #council', 'Map · pages · #council')}</div>${t('«4/7 لكل عملة، الثقة %، المتبقي من 350»', '«4/7 per coin, confidence %, left of 350»')}</div>
   <div class="row sb"><span class="big n">4 / 7</span><span class="sm">${t('«4 من 7 (المصوّتون الفعليون الآن: 6)»', '«4 of 7 (actual voters now: 6)»')}</span></div>
   <div class="seatrows">${rows}</div>
   <div class="sticky-note">${t('لكل مقعد خانة للصوت (نعم/لا) وخانة للسبب. تبقى «بانتظار بيانات المحرك» حتى يرسل /api/data أصوات المقاعد وأسبابها.', 'Each seat has a vote (yes/no) slot and a reason slot. They stay «waiting for engine data» until /api/data sends the seat votes and reasons.')}</div>
   <div class="sticky-note">${t('هذه قاعدة المجلس السباعي. متوسط الشركاء الثلاثة ≥65 قاعدة لوحة الشركاء (A16) وليس قاعدة المجلس.', 'This is the 7-seat council rule. The three partners\' average ≥65 is the partners-panel rule (A16), not the council rule.')}</div>`;
  return panel({ ar: 'المجلس السباعي — القاعدة والمقاعد', en: '7-seat council — rule and seats', tag: ['noent', chip(t('بانتظار بيانات المحرك', 'waiting for engine data'), 'dash nw')], src: '/council/status · council_live.py:71-91', demo: false, body,
    tipDo: ['قاعدة 4 من 7 وصوت كل مقعد وسببه', 'The 4-of-7 rule and each seat\'s vote and reason'], opens: ['بطاقة الوكيل', 'Agent card'], cls: 'span2' });
}
export function councilBudgetPanel() {
  const body = `<div class="quote"><div class="sm n">COUNCIL_DAILY_CAP=350</div>${t('حصة مشتركة: 350 استدعاءً في اليوم (يوم الرياض) للمجلس الحي والظل معًا.', 'Shared quota: 350 calls per day (Riyadh day) for the live and shadow council together.')}</div>
   ${kv([[t('الحصة اليومية المشتركة', 'shared daily quota'), n('350')], [t('يوم الحساب', 'accounting day'), t('يوم الرياض (يبدأ منتصف الليل)', 'Riyadh day (resets at midnight)')], [t('المتبقي من 350', 'left of 350'), `<span class="nd">${t('غير مربوط بعد', 'not wired yet')}</span>`], [t('مشترك بين المجلس الحي والظل', 'shared by live + shadow council'), '✓']])}
   <div class="sticky-note">${t('تبقى «غير مربوط بعد» حتى يرسل /api/data الميزانية. امتحان الأكاديمية له ميزانية مستقلة (60) ولا ينقص من 350.', 'Stays «not wired yet» until /api/data sends the budget. The academy exam has its own budget (60) and never reduces the 350.')}</div>
   <div class="sticky-note">${t('Gemini استشاري (voting=False)؛ Qwen مطفأ ما لم COUNCIL_QWEN_ENABLED=1. المقاعد الصامتة/الفاشلة تُتخطى ولا تحجب.', 'Gemini advisory (voting=False); Qwen off unless COUNCIL_QWEN_ENABLED=1. Silent/failed seats are skipped and never block.')}</div>`;
  return panel({ ar: 'الميزانية اليومية المشتركة', en: 'Shared daily budget', tag: ['run', chip(t('غير مربوط بعد', 'not wired yet'), 'dash nw')], src: 'COUNCIL_DAILY_CAP=350 · agent_council.py:104', demo: false, body,
    tipDo: ['حصة الاستدعاءات اليومية المشتركة (350)', 'Shared daily call cap (350)'], opens: ['الرقيب', 'Raqeeb'] });
}

/* ---------------- Council (sec 1 row 8 + fixes) ---------------- */
export function councilPanel(m, big = false) {
  const d = D(m).council; const oob = S.sim.oob;
  const seats = SEATS.map(s => {
    const cls = s.counts === 'adv' ? 'adv' : s.counts === 'off' ? 'off' : (oob && s.id === 'deepseek-numbers') ? 'oob' : '';
    const sub = s.counts === 'adv' ? t('استشاري', 'advisory') : s.counts === 'off' ? t('مطفأ', 'off') : (oob && s.id === 'deepseek-numbers') ? t('نفد الرصيد', 'out of budget') : s.counts === 'yes7' ? t('السابع · بالكود', '7th · code') : t('صوت', 'vote');
    return `<div class="cseat ${cls}" data-agent="${s.id}"${tip(s.name, s.name, s.role[0], s.role[1], 'بطاقة الوكيل', 'Agent card')}><b>${s.k}</b><span>${esc(s.name)}</span><div class="sm">${sub}</div></div>`;
  }).join('');
  const body = `<div class="row sb"><span class="big">${oob ? '4/5' : `${d.yes}/7`}</span>${d.passed ? chip('✓ ' + t('مرّ', 'passed'), 'acc') : ''}${proxy()}${demoChip()}</div>
   <div class="council7" style="margin:8px 0">${seats}</div>
   ${kv([[t('القاعدة', 'rule'), oob ? t('«4 من 5 أجابوا» — المقعد الصامت لا يحجب', '«4 of 5 answered» — a silent seat never blocks') : t('«4 من 7 (المصوّتون الفعليون الآن: 6)»', '«4 of 7 (actual voters now: 6)»')],
     [t('نعم / لا / المطلوب', 'yes / no / need'), n(`${d.yes} / ${d.no} / ${d.need}`)], [t('الثقة', 'confidence'), n(d.conf_avg + '%')],
     [t('المتبقي من 350', 'left of 350'), NODATA()], [t('مصدر الأصوات', 'vote source'), t('وكيل بالكود (ROUNDS_LLM=0 → المجلس = درجة G بالكود ≥60 فقط)', 'code proxy (ROUNDS_LLM=0 → council = G code score ≥60 only)')]])}
   <div class="row" style="margin-top:6px">${drawerBtn(t('الأسباب', 'Reasons'), t('لماذا؟', 'Why?'), whyHTML(m))}</div>`;
  return panel({ num: '', ar: 'المجلس', en: 'Council', tag: [isS(m) ? 'plan' : 'noent'], src: '/council/status · council_live.py:71-91', body, cls: big ? 'span2' : '',
    tipDo: ['تصويت المقاعد: 4 نعم من المقاعد التي أجابت', 'Seat voting: 4 yes from the seats that answered'], opens: ['بطاقة الوكيل · الأسباب', 'Agent card · reasons'] });
}
export function agentCardHTML(id, m) {
  const s = SEATS.find(x => x.id === id); if (!s) return '';
  return `${kv([[t('معرّف المقعد', 'seat id'), `<bdi class="n">${esc(isS(m) && s.sid ? s.sid + ' (' + s.id + ')' : s.id)}</bdi>`], [t('الوكيل', 'agent'), esc(s.name)], [t('الدور', 'role'), esc(t(...((isS(m) && s.roleS) || s.role)))],
   [t('اسم المفتاح مضبوط؟', 'key NAME set?'), s.key ? `<bdi class="n">${esc(s.key)}</bdi> · ${NODATA()}` : t('لا يوجد (لا استدعاء مدفوع)', 'none (no paid call)')],
   [t('يقرؤه الكود المنشور؟', 'read by deployed code?'), s.id === 'claude-news' ? t('CLAUDE_API_KEY · الاسم موجود · غير مقروء في الكود المنشور', 'CLAUDE_API_KEY · name exists · not read by deployed code') : NODATA()],
   [t('يُحتسب في المجلس؟', 'counts in council?'), { yes: t('نعم', 'yes'), yes7: t('نعم (المصوّت السابع)', 'yes (7th voter)'), adv: t('لا (استشاري، voting=False)', 'no (advisory, voting=False)'), off: t('نعم، لكنه مطفأ ما لم COUNCIL_QWEN_ENABLED=1', 'yes, but OFF unless COUNCIL_QWEN_ENABLED=1') }[s.counts]],
   [t('عمر آخر رد صالح', 'last valid reply age'), NODATA()], [t('الحالة', 'state'), NODATA()], [t('الاستدعاءات من الحصة المشتركة 350', 'calls used of shared 350'), NODATA()],
   [t('مصدر آخر صوت', 'source of last vote'), t('وكيل بالكود', 'code proxy')], [t('شارة الرتبة اليومية (A6)', 'daily tier (A6)'), NODATA()]])}
   <p class="sm">${t('لا تُعرض قيم المفاتيح أبدًا.', 'Key values are never shown.')}</p>`;
}

/* ---------------- Partners room (sec 1 row 9, sec 3 step 7, A9/A10) ---------------- */
function triangle(ps) {
  const P = { chatgpt: [160, 22], claude: [290, 200], g: [30, 200] };
  const lab = { chatgpt: 'ChatGPT', claude: 'Claude', g: 'G' };
  const lines = [['chatgpt', 'claude'], ['claude', 'g'], ['g', 'chatgpt']].map(([a, b]) => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="var(--acc)" stroke-width="1.5" stroke-dasharray="5 4"/>`).join('');
  const nodes = ps.map(p => { const [x, y] = P[p.partner]; const buy = p.vote === 'buy';
    return `<circle cx="${x}" cy="${y}" r="15" fill="${buy ? 'var(--acc)' : 'var(--bg)'}" stroke="var(--acc)" stroke-width="2"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-family="JetBrains Mono" font-size="10" font-weight="700" fill="${buy ? 'var(--bg)' : 'var(--ink)'}">${p.pct}</text>
    <text x="${x}" y="${y + (y < 100 ? -22 : 32)}" text-anchor="middle" font-family="JetBrains Mono" font-size="11" font-weight="700" fill="var(--ink)">${lab[p.partner]} · ${p.vote}</text>`; }).join('');
  return `<svg class="tri" viewBox="0 0 320 240">${lines}${nodes}</svg>`;
}
export function mathReadingBlock(m) {
  if (isS(m)) {
    const r = D(m).math_reading;
    return `<div class="row">${chip(t('القراءة الرياضية (A9)', 'Math reading (A9)'), 'own')}${demoChip()}</div>${kv([['score_0_100', n(r.score_0_100)], ['verdict', `<bdi class="n">${r.verdict}</bdi> (${t('ضعيف', 'weak')})`], ['regime', `<bdi class="n">${r.regime}</bdi>`], ['suggested_stop_pct', n(r.suggested_stop_pct + '%')], ['data_ok', n(String(r.data_ok))]])}`;
  }
  const r = DEMO.crypto.math_vote_example.reasons[0].reading;
  return `<div class="row">${chip(t('القراءة الرياضية (A9)', 'Math reading (A9)'), 'own')}${chip(t('بيانات اختبار — math/vote_example.json', 'test data — math/vote_example.json'), 'acc dash')}</div>
   ${kv([['symbol', `<bdi class="n">${r.symbol}</bdi>`], ['regime', `<bdi class="n">${r.regime}</bdi>`], ['score_0_100', n(r.score_0_100)], ['verdict', `<bdi class="n">${r.verdict}</bdi>`], ['confidence_0_100', n(r.confidence_0_100)], ['suggested_stop_pct', n(r.suggested_stop_pct + '%')], ['reasons', esc(r.reasons.join(', '))]])}
   <div class="row" style="margin-top:6px">${drawerBtn(t('كل المؤشرات', 'All indicators'), 'math_reading — vote_example.json', jsonPre(DEMO.crypto.math_vote_example))}</div>`;
}
export function partnersPanel(m, wide = false) {
  const d = D(m);
  const body = `<div class="row sb"><span class="big">${d.partners_result.buy}/3</span>${d.partners_result.passed ? chip('✓ 2/3', 'acc') : ''}${chip(t('وكلاء بالكود (بلا استدعاء)', 'code proxies (no API call)'), 'dash')}${demoChip()}</div>
   <div class="row" style="margin:4px 0">${coin(d.symbol)}</div>
   ${triangle(d.partners)}
   ${table([t('الشريك', 'partner'), t('الدور (A10)', 'role (A10)'), t('الصوت', 'vote'), '%', 'reason_code', t('المصدر', 'source')], d.partners.map(p => [
     `<b>${p.partner === 'g' ? 'G' : p.partner === 'claude' ? 'Claude' : 'ChatGPT'}</b>`,
     p.partner === 'chatgpt' ? t('الشارت والشموع (دعم/مقاومة)', 'chart & candles (S/R)') : p.partner === 'claude' ? t('تدفقات المال', 'money flows') : t('مؤشرات رياضية + أخبار Grok', 'math indicators + Grok news'),
     `<bdi class="n">${p.vote}</bdi>`, n(p.pct), `<bdi class="n">${esc(p.reason_code)}</bdi>`, proxy()]))}
   <div class="sticky-note">${t('2 من 3؛ الشريك الذي لم يرد على الاثنين الآخرين يُلغى؛ 1-1 ← الدرجة الرياضية؛ أقل من 2 صالحين ← محجوب. الرياضيات فلتر فقط: تحجب عملة ضعيفة، لا تفرض دخولًا، ولا ترخّي وقفًا أو بوابة.', '2 of 3; a partner who did not reply to both others is cancelled; 1-1 → math score; <2 valid → blocked. Math is a filter only: may block a weak coin, never forces an entry, never loosens stops or gates.')}</div>`;
  return panel({ ar: 'غرفة الشركاء', en: 'Partners room', tag: [isS(m) ? 'plan' : 'sh', own('A10')], src: 'partners_room.py', body, cls: wide ? 'span2' : '',
    tipDo: ['G + Claude + ChatGPT على عملة مختارة، تصويت 2/3', 'G + Claude + ChatGPT on a chosen coin, 2/3 vote'], opens: ['محادثة الشركاء', 'Partners chat'] });
}

/* ---------------- Bus validator (sec 13.2 CLAUDE-FIX; routing.js rules in 13.1) ---------------- */
const ID_RE = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]+|\d+|(coin|event|trade|decision|room|vote|alert|council-vote|heartbeat|job)-[A-Za-z0-9._:-]+)$/i;
const TOPICS = ['chart', 'decision', 'liquidity', 'loss', 'market', 'news', 'risk', 'system'];
const KINDS_C = ['new_coin', 'explosion_alert', 'loss', 'war_state', 'crash', 'room_open', 'owner_chat', 'room_decision', 'council_vote', 'heartbeat', 'feed_status', 'source_unavailable', 'price_tick', 'chart_candles', 'market_gate', 'planner_decision', 'risk_check', 'order_fill', 'trade_open', 'trade_close', 'intel_list', 'social_signal', 'keys_registry', 'agent_bus'];
const KINDS_S = ['new_name', 'gap_alert', 'filing', 'earnings', 'halt', 'session_open', 'session_close', 'war_state', 'crash', 'room_open', 'owner_chat', 'room_decision', 'council_vote', 'heartbeat'];
const REQ = { council_vote: ['decision_id', 'agent'], planner_decision: ['decision_id'], risk_check: ['trade_id'], order_fill: ['trade_id'], trade_open: ['trade_id'], trade_close: ['trade_id'], price_tick: ['symbol'], chart_candles: ['symbol'] };
export function validateMsg(msg, m) {
  if (typeof msg !== 'object' || msg === null) return { ok: false, reason: 'non_json' };
  if (msg.v == null || msg.v > 1) return { ok: false, reason: 'schema_invalid', detail: 'v' };
  if (!ID_RE.test(String(msg.msg_id || ''))) return { ok: false, reason: 'schema_invalid', detail: 'msg_id "' + msg.msg_id + '"' };
  if (!TOPICS.includes(msg.topic)) return { ok: false, reason: 'schema_invalid', detail: 'topic "' + msg.topic + '"' };
  if (!msg.kind) return { ok: false, reason: 'unknown_kind', detail: 'kind missing' };
  if (!(isS(m) ? KINDS_S : KINDS_C).includes(msg.kind)) return { ok: false, reason: 'unknown_kind', detail: msg.kind };
  for (const f of REQ[msg.kind] || []) if (msg[f] == null) return { ok: false, reason: 'missing_required(' + f + ')', unrouted: true };
  return { ok: true };
}
export const DL_REASONS = ['non_json', 'schema_invalid', 'unknown_kind', 'missing_required(decision_id|trade_id|symbol)', 'expired_ttl', 'secret_shape', 'late_after_deadline'];

/* ---------------- Partners chat (sec 1 row 10, sec 4) ---------------- */
export function chatPage(m) {
  const d = D(m); const bus = isS(m) ? DEMO.stocks.bus : DEMO.crypto.bus;
  const who = { g: ['G', '#0033cc'], claude: ['Claude', '#c96442'], chatgpt: ['ChatGPT', '#10a37f'], grok: ['Grok', '#111'], worker: ['worker', '#666'], abdullah: ['عبدالله', '#0a1230'] };
  const msgs = [];
  // Agent JSON messages = the demo bus messages + the partner votes from the demo decision (code proxies).
  bus.filter(b => b.kind !== 'heartbeat').forEach(b => msgs.push({ from: b.from, json: b }));
  d.partners.forEach(p => msgs.push({ from: p.partner, json: { v: 1, kind: 'room_decision', from: p.partner, symbol: d.symbol, decision_id: d.decision_id, payload: { vote: p.vote, pct: p.pct, reason_code: p.reason_code }, source: 'code_proxy' } }));
  if (isS(m)) msgs.push({ from: 'g', json: { v: 1, kind: 'room_decision', from: 'g', symbol: d.symbol, reasons: [{ type: 'math_reading', reading: d.math_reading }], source: 'code_proxy' } });
  else msgs.push({ from: 'g', json: DEMO.crypto.math_vote_example });
  const bubble = x => { const w = who[x.from] || [x.from, '#555'];
    return `<div class="msg agent"><div class="who">${avatarSmall(w)}${esc(w[0])} ${proxy()} ${demoChip()}</div><pre>${esc(JSON.stringify(x.json, null, 1))}</pre></div>`; };
  const rej = S.sim.prose ? `<div class="msg agent rej"><div class="who">${avatarSmall(who.claude)}Claude ${chip('non_json', 'red')}</div><div class="sm">${t('رسالة نثرية مرفوضة — لا تدخل الغرفة؛ تظهر في «رسائل مرفوضة» على #raqeeb', 'Prose message rejected — not shown in the room; listed under «rejected messages» on #raqeeb')}</div></div>` : '';
  const body = `<div class="row" style="margin-bottom:6px">${coin(d.symbol)}<span class="chip dash"><bdi class="n">${esc(d.decision_id)}</bdi></span>${chip(t('عبدالله: قراءة فقط اليوم', 'Abdullah: read-only today'), 'amb')}${chip(t('JSON فقط للوكلاء', 'JSON only for agents'), 'dash')}</div>
   <div class="row" style="margin-bottom:8px">${['abdullah', 'g', 'claude', 'chatgpt'].map(k => `<span class="chip">${avatarSmall(who[k])}${esc(k === 'abdullah' ? t('عبدالله', 'Abdullah') : who[k][0])}</span>`).join('')}</div>
   <div class="chat" id="chatlog">${msgs.map(bubble).join('')}${rej}</div>
   <div class="composer"><textarea disabled placeholder="${esc(t('الانضمام للقراءة فقط اليوم — الإرسال يحتاج قناة تحكم موثّقة (D2 مخطط)', 'Read-only today — sending needs an authenticated control channel (D2, planned)'))}"></textarea><button class="locked" disabled>${t('إرسال', 'Send')}</button></div>
   <div class="sticky-note">${t('تُفتح المحادثة عند اختيار عملة؛ كل شريك يجب أن يرد على الاثنين الآخرين؛ الناتج room_decision JSON. أي نص نثري يُرفض (non_json).', 'Opens when a coin is chosen; each partner must reply to the other two; output = room_decision JSON. Prose is rejected (non_json).')}</div>`;
  return pageHead('محادثة الشركاء', 'Partners chat', 'partners-chat', tag('plan')) + `<div class="grid g2">${panel({ ar: 'دردشة رباعية: عبدالله، G، Claude، ChatGPT', en: '4-way chat: Abdullah, G, Claude, ChatGPT', tag: ['plan'], src: 'partners_room.py · /council/status', body, cls: 'span2',
    tipDo: ['الخيط الحالي للعملة المختارة', 'Current thread for the chosen coin'], opens: ['غرفة الشركاء', 'Partners room'] })}${partnersPanel(m)}</div>`;
}
const avatarSmall = w => `<span class="avatar" style="background:${w[1]}">${esc(String(w[0]).slice(0, 2))}</span>`;

/* ---------------- Suggestions room (sec 1 row 11, sec 4) ---------------- */
export function suggestionsPage(m) {
  // 6h windows from 00:00 Riyadh; last 10 min = no new entries. Computed from the real clock (time math, not data).
  const now = new Date(); const riy = new Date(now.getTime() + (now.getTimezoneOffset() + 180) * 60000);
  const minOfDay = riy.getHours() * 60 + riy.getMinutes(); const winStart = Math.floor(minOfDay / 360) * 360; const left = winStart + 360 - minOfDay;
  const blackout = left <= 10;
  const hhmm = x => String(Math.floor(x / 60) % 24).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');
  const body = `<div class="row sb"><span class="big" id="sg-left">${Math.floor(left / 60)}h ${String(left % 60).padStart(2, '0')}m</span>${blackout ? chip(t('آخر 10 دقائق — لا دخول جديد', 'last 10 min — no new entries'), 'red') : chip(t('النافذة مفتوحة', 'window open'), 'acc')}</div>
   ${kv([[t('النافذة الحالية (الرياض)', 'current window (Riyadh)'), n(hhmm(winStart) + '–' + hhmm(winStart + 360))], [t('حظر الدخول', 'entry blackout'), n(hhmm(winStart + 350) + '–' + hhmm(winStart + 360))], [t('النوافذ', 'windows'), n('00:00 · 06:00 · 12:00 · 18:00')]])}
   <div class="sticky-note">${t('العدّاد محسوب من ساعة الرياض. الحظر مطبّق في الجولات فقط؛ المخطط لا يقرأ الغرفة بعد (M7).', 'Countdown computed from the Riyadh clock. The blackout is applied in rounds only; the planner does not read the room yet (M7).')}${isS(m) ? ' ' + t('على الأسهم: الحظر لا يبدأ جولة جديدة إن وقع داخل جلسة عادية.', 'On stocks: the blackout also does not start a new round inside a regular session.') : ''}</div>`;
  const list = `${table(['msg_id', t('من', 'from'), t('الاقتراح (JSON)', 'suggestion (JSON)'), t('التصويت 2/3', 'vote 2/3')], [])}<div class="sticky-note">${t('اقتراح ← تصويت 2/3. لا توجد اقتراحات في بيانات العرض.', 'Suggestion → 2/3 vote. No suggestions in the demo data.')}</div>`;
  return pageHead('غرفة الاقتراحات', 'Suggestions room', 'suggestions', tag(isS(m) ? 'plan' : 'draft')) + `<div class="grid g2">
   ${panel({ ar: 'العدّاد', en: 'Window countdown', tag: [isS(m) ? 'plan' : 'draft'], src: 'dashboard_bus.py suggestion_window()', body, demo: false, tipDo: ['اجتماع كل الوكلاء كل 6 ساعات', 'All-agents meeting every 6 hours'], opens: ['—', '—'] })}
   ${panel({ ar: 'الاقتراحات JSON', en: 'Suggestions (JSON)', tag: [isS(m) ? 'plan' : 'draft'], src: '/council/status', body: list, tipDo: ['قائمة الاقتراحات وتصويتها', 'Suggestions and their votes'], opens: ['—', '—'] })}</div>`;
}

/* ---------------- Events / decision log (sec 1 row 3) ---------------- */
export function eventsPage(m) {
  const d = D(m); const bus = isS(m) ? DEMO.stocks.bus : DEMO.crypto.bus;
  const rows = [[`<bdi class="n">${esc(d.decision_id)}</bdi>`, `<bdi class="n">decision</bdi>`, coin(d.symbol), `<bdi class="n">${esc(d.action)}</bdi>`, shadowTag(), drawerBtn(t('لماذا؟', 'Why?'), t('لماذا؟', 'Why?'), whyHTML(m))]];
  bus.forEach(b => rows.push([`<bdi class="n">${esc(b.msg_id)}</bdi>`, `<bdi class="n">${esc(b.kind)}</bdi>`, b.symbol ? coin(b.symbol) : '—', `<bdi class="n">${esc(b.from)}${b.about ? '→' + esc(b.about) : ''}</bdi>`, demoChip(), drawerBtn('JSON', b.msg_id, jsonPre(b))]));
  const body = `<div class="row" style="margin-bottom:8px"><input id="evf" placeholder="decision_id / trade_id" style="font:12px var(--mono);padding:5px 8px;border:1px solid var(--line);background:transparent;color:var(--ink);min-width:220px"><span class="sm">${t('فلتر ← رحلة الإشارة', 'filter → signal journey')}</span></div>
   ${table([t('المعرّف', 'id'), t('النوع', 'kind'), t('الرمز', 'symbol'), t('الإجراء/من', 'action/from'), t('الوسم', 'tag'), ''], rows)}
   <div class="sticky-note">${t('آخر 50 حدثًا (بيانات العرض: 4). يحتاج trade_id + decision_id موحّد. الترتيب حسب seq في الباص لا حسب ts. التحميل المتتابع بـ after (حد 200).', 'Last 50 events (demo: 4). Needs a unified trade_id + decision_id. Ordered by bus seq, not ts. Page with `after` (cap 200).')}</div>`;
  return pageHead('سجل القرارات', 'Decision log', 'events', tag(isS(m) ? 'plan' : 'draft')) + `<div class="grid g2">${panel({ ar: 'آخر الأحداث', en: 'Latest events', tag: [isS(m) ? 'plan' : 'draft'], src: '/council/status · status.agent_bus', body, cls: 'span2',
    tipDo: ['كل قرار بأسبابه المرمّزة', 'Every decision with its coded reasons'], opens: ['درج «لماذا؟»', '«Why?» drawer'] })}</div>`;
}

/* ---------------- Academy (sec 7) ---------------- */
export function academyPages(m, sub) {
  if (sub === 'teacher') return pageHead('مراقبة المعلم', 'Teacher watch', 'academy/teacher', tag(isS(m) ? 'plan' : 'draft')) + `<div class="grid">${panel({ ar: 'أعلام النزاهة', en: 'Integrity flags', tag: [isS(m) ? 'plan' : 'draft'], src: 'feat/academy-education', body: `${table([t('العلم', 'flag'), t('الوكيل', 'agent'), t('الحفظ مقابل التعلم', 'memorising vs learning'), t('الدليل', 'evidence')], [])}<div class="sticky-note">${t('علم ← الدليل. ACADEMY_MODE=shadow فقط (الافتراضي مطفأ).', 'Flag → evidence. ACADEMY_MODE=shadow only (default off).')}</div>`, tipDo: ['أعلام النزاهة لكل وكيل', 'Integrity flags per agent'], opens: ['الدليل', 'Evidence'] })}</div>`;
  if (sub === 'governance') return pageHead('الحوكمة', 'Governance', 'academy/governance', tag(isS(m) ? 'plan' : 'draft')) + `<div class="grid">${panel({ ar: 'قواعد الرتب والأوزان', en: 'Rank & weight rules', tag: [isS(m) ? 'plan' : 'draft'], src: 'docs/education/governance.json (feat/academy-education)', body: `${table([t('الرتبة', 'rank'), t('الوزن', 'weight'), t('شرط التصويت', 'vote condition')], [])}
    ${quote('M8 / D7', t('الأكاديمية: «بكالوريوس يصوّت» في الكود؛ عبدالله قال الحد الأدنى ماجستير. D7 مفتوح.', 'Academy: "Bachelor votes" in code; Abdullah said Master minimum. D7 open.'))}
    <div class="sticky-note">${t('الرتب اليومية (A6) لا تغيّر وزن التصويت الحي إلا بموافقة المالك؛ رتب الأكاديمية هي مصدر الوزن الوحيد.', 'A6 daily tiers do not change live vote weight unless the owner approves; academy ranks stay the only weight source.')}</div>`, tipDo: ['جدول الرتب', 'Ranks table'], opens: ['—', '—'] })}</div>`;
  const libs = [['572 lessons', t('وثيقة الحوكمة §4؛ الموقع غير موثّق', 'governance doc §4; location not verified'), t('المكتبة', 'Library')], ['800-item library (ChatGPT index)', t('الملف غير موجود في المستودع', 'file not found in repo'), t('المكتبة', 'Library')],
    ['Seat vaults (3 Dec)', 'council_manager.py (/data on worker)', t('خزائن الوكلاء', 'Agent vaults')], ['Curricula', 'docs/professor_curriculum.md, professor_course_v2.md', t('المناهج', 'Curricula')],
    ['Exams + answers', '/workspace/academy/exams, /results', t('الامتحانات', 'Exams')], ['Archive', 'explosion prompt archive (origin/docs/explosion-prompt-v1), /workspace/reports, meme_research', t('الأرشيف', 'Archive')],
    ['Governance', 'docs/education/governance.json (feat/academy-education)', 'governance']];
  if (isS(m)) libs.push([t('منهج الأسهم', 'stocks curriculum'), t('يُضاف لاحقًا تحت وثائق الأكاديمية', 'to be added under academy docs'), t('المناهج › أسهم', 'Curricula › stocks')], [t('دروس الفحص الشرعي', 'Sharia screen lessons'), '—', t('المناهج › أسهم', 'Curricula › stocks')], [t('دروس جلسات السوق والتسوية', 'sessions, T+1, cash account'), '—', t('المناهج › أسهم', 'Curricula › stocks')], [t('أرشيف الإفصاحات المستخدمة في الجولات', 'filings used in rounds'), '—', t('الأرشيف › إفصاحات', 'Archive › filings')]);
  const grades = [['ChatGPT', 'Professor (98.3 / 100)', '46–54% (chance)'], ['Grok', 'Professor (92.9 / 87.0)', '61–62%'], ['Mistral large', 'Professor (98.3 / 98.3)', '50%'], ['Mistral small', 'Master/Bachelor', 'null'], ['Gemini', 'not tested (quota)', 'null'], ['Claude, DeepSeek, Qwen', 'null', 'null']];
  const tabs = ['المكتبة|Library', 'خزائن الوكلاء|Agent vaults', 'المناهج|Curricula', 'الامتحانات|Exams', 'الأرشيف|Archive', 'الرتب|Ranks'].map((x, i) => `<button class="${i === 0 ? 'on' : ''}" data-tab="ac${i}">${esc(t(...x.split('|')))}</button>`).join('');
  return pageHead('الأكاديمية', 'Academy', 'academy', tag(isS(m) ? 'plan' : 'draft')) + `<div class="tabs">${tabs}</div><div class="grid g2">
   ${panel({ ar: 'المكتبات والأرشيف', en: 'Libraries & archive', tag: [isS(m) ? 'plan' : 'draft'], src: 'sec 7', demo: false, body: table([t('المكتبة', 'library'), t('المكان', 'where'), t('التبويب', 'tab')], libs.map(r => r.map(c => esc(c)))) + `<div class="sticky-note">${t('المسارات غير الموثّقة تبقى «لا توجد بيانات» حتى يُعطى المسار.', 'Unverified paths stay «no data» until a path is given.')}</div>`, tipDo: ['مصادر الدروس والامتحانات', 'Where lessons and exams live'], opens: ['—', '—'] })}
   ${panel({ ar: 'الدرجات (3 ديسمبر)', en: 'Grades (3 Dec)', tag: ['draft'], src: t('تقرير G — غير مخزّن في المستودع', "G's report — not stored in repo"), demo: false, body: table([t('الوكيل', 'agent'), t('تطبيق القواعد', 'rule-application'), t('التنبؤ الحقيقي', 'real prediction')], (isS(m) ? grades.map(g => [g[0], g[1] + ' <span class="chip dash">crypto</span>', NODATA()]) : grades.map(g => [g[0], g[1], `${esc(g[2])} <span class="sm">· 3 Dec · n ${t('غير متوفر', 'n/a')}</span>`]))) + `<div class="sticky-note">${isS(m) ? t('لا تُنسخ نسب التنبؤ للكريبتو على الأسهم. التنبؤ الخاص بالأسهم «لا توجد بيانات» حتى توجد عينة.', 'Crypto prediction % is not copied to stocks. Stocks prediction = «no data» until a sample exists.') : t('تطبيق القواعد ≠ التنبؤ الحقيقي. بلا n لا يمكن تمييز «61–62%» عن الحظ.', 'Rule-application ≠ real prediction. Without n, «61–62%» cannot be told apart from luck.')}</div>`, tipDo: ['درجات الوكلاء', 'Agent grades'], opens: ['—', '—'] })}
   ${panel({ ar: 'الأدوات', en: 'Tools', tag: ['draft'], src: 'sec 7', demo: false, body: kv([['academy.py', tag('draft') + ' ' + t('امتحان مغلق يومي، استدعاء مجمّع واحد لكل وكيل', 'daily closed-book exam, 1 batched call per agent')], ['edu_* (feat/academy-education)', tag('draft')], ['expertise.py', tag('run')], ['council_exam_job.py', tag('run') + ' <bdi class="n">COUNCIL_EXAM_DAILY_CALLS=60</bdi>'], ['seat_lessons.py, council_manager.py', tag('run')], ['chart_knowledge.py', tag('run')], [t('30 درسًا + 5 امتحانات قبل التصويت', '30 lessons + 5 exams before voting'), tag('plan')]]), tipDo: ['أدوات الأكاديمية وحالتها', 'Academy tools and status'], opens: ['—', '—'] })}
   ${panel({ ar: 'رتبة كل وكيل + آخر امتحان', en: 'Rank & last exam per agent', tag: ['draft'], src: '/council/academy', body: table([t('الوكيل', 'agent'), t('الرتبة', 'rank'), t('آخر امتحان', 'last exam')], SEATS.map(s => [esc(s.name), NODATA(), NODATA()])), tipDo: ['رتب الوكلاء', 'Agent ranks'], opens: ['مراقبة المعلم · الحوكمة', 'Teacher · governance'] })}
   </div><div class="tiles" style="margin-top:12px"><a class="tile" href="#academy/teacher"><b>${t('مراقبة المعلم', 'Teacher watch')}</b><small>#academy/teacher</small></a><a class="tile" href="#academy/governance"><b>${t('الحوكمة', 'Governance')}</b><small>#academy/governance</small></a></div>`;
}

/* ---------------- Raqeeb (sec 13, A5) ---------------- */
export function raqeebPage(m) {
  const hb = (isS(m) ? DEMO.stocks.bus : DEMO.crypto.bus).find(b => b.kind === 'heartbeat');
  const agents = SEATS.map(s => {
    const isHb = hb && hb.about === (s.id === 'claude-news' ? 'claude' : '#');
    const oob = S.sim.oob && s.id === 'deepseek-numbers';
    return [esc(s.name), NODATA(), isHb ? n(hb.payload.last_valid_output_age_s + 's') + ' ' + demoChip() : NODATA(), NODATA(), NODATA(), isHb ? n(`${hb.payload.calls_used_shared}/${hb.payload.calls_cap_shared}`) + ` <span class="sm">${t('من الحصة المشتركة', 'of shared cap')}</span>` : NODATA(), NODATA(),
      oob ? chip(t('نفد الرصيد', 'out of budget'), 'amb') : isHb ? chip('working', 'acc') : NODATA()];
  });
  const tiles = isS(m) ? ['worker', 'relay', t('مورّد بيانات السوق (سهم)', 'market-data vendor (Sahm)'), t('الاستخبارات (SEC / تداول)', 'intel (SEC / Tadawul)'), t('سهم', 'Sahm'), t('وسيط أمريكا (سهم)', 'US broker (Sahm)'), t('حداثة اللوحة', 'dashboard staleness'), 'FX', 'release check']
    : ['worker', 'relay', t('تغذية اللابتوب', 'laptop feed'), t('حداثة اللوحة', 'dashboard staleness'), t('قراءة Binance', 'Binance read'), t('مصادر الاستخبارات', 'intel sources'), t('قراءة الوسيط', 'broker read'), 'release check'];
  const tileVal = x => x === 'release check' ? `<span class="warn">${t('مصدر غير معروف', 'unknown origin')}</span>` : (x === t('تغذية اللابتوب', 'laptop feed') ? chip(t('اللابتوب فقط', 'laptop only'), 'amb') : (S.sim.outage && x === 'relay' ? `<span class="warn">${t('الخادم يستيقظ…', 'server waking…')}</span>` : !isS(m) && x === 'relay' ? '<span data-live="relay"></span>' : !isS(m) && x === t('حداثة اللوحة', 'dashboard staleness') ? '<span data-live="fresh"></span>' : NODATA()));
  const dl = S.deadLetters;
  const orig = isS(m) ? [] : DEMO.crypto.bus_original.map(x => ({ msg: x, r: validateMsg(x, m) }));
  const counts = {}; [...orig.filter(o => !o.r.ok).map(o => o.r.reason), ...dl.map(x => x.reason)].forEach(r => { counts[r] = (counts[r] || 0) + 1; });
  const repairs = S.repairs;
  const consumers = [['planner', NODATA()], ['rounds (ROUNDS_LLM=1)', NODATA()], ['partners', NODATA()], ['emergency', NODATA()], ['exams', '60 ' + t('(ميزانية مستقلة)', '(own budget)')], ['academy', t('استدعاء مجمّع/وكيل/يوم', '1 batched call/agent/day')], ['health pings', 'HEALTH_PING_DAILY_CALLS=20']];
  const used = hb ? hb.payload.calls_used_shared : null;
  return pageHead('الرقيب', 'Raqeeb', 'raqeeb', tag(isS(m) ? 'plan' : 'part') + own('A5')) + `<div class="grid g2">
  ${panel({ ar: 'لوحة صحة الشبكة', en: 'Network health board', tag: [isS(m) ? 'plan' : 'part'], src: '/supervisor/status · chief_supervisor.py', cls: 'span2', body: table([t('الوكيل', 'agent'), t('الوظيفة حيّة', 'job alive'), t('آخر رد صالح للوكيل', 'last valid reply'), 'p50/p95', t('نسبة الخطأ', 'error rate'), t('الميزانية', 'budget'), t('الطابور', 'queue'), t('الحالة', 'state')], agents) + `<div class="sticky-note">${t('المقاعد لا ترسل نبضًا كل 60ث؛ النبض من وظائف العامل، و«حيّ» للمقعد = عمر آخر رد صالح. 3 نبضات فائتة أو مخرجات قديمة ← تنبيه لـ G وClaude وChatGPT.', 'Seats cannot heartbeat every 60s; heartbeats come from worker jobs, and seat "alive" = age of last valid reply. 3 missed heartbeats or stale output → alert to G, Claude, ChatGPT.')}</div>`, tipDo: ['صحة كل وكيل ووظيفة', 'Health of each agent and job'], opens: ['سجل الوكيل', 'Agent log'] })}
  ${panel({ ar: 'خريطة الحالات (واحدة)', en: 'State mapping (one)', tag: ['draft'], src: 'chief_supervisor ↔ dashboard_bus', demo: false, body: table(['chief_supervisor', 'bus / UI'], [['ok', 'working | idle'], ['slow', `working <span class="warn">(${t('كهرماني', 'amber')})</span>`], ['offline:quota', 'out_of_budget'], ['offline:auth', `offline <span class="bad">«${t('مفتاح غير صالح', 'invalid key')}»</span>`]].map(r => r.map(c => c.startsWith('<') || c.includes('<') ? c : `<bdi class="n">${c}</bdi>`))), tipDo: ['توحيد مفردات الحالة', 'One state vocabulary'], opens: ['—', '—'] })}
  ${panel({ ar: 'الإصلاح التلقائي', en: 'Auto-repair (A5)', tag: ['run', own('A5')], src: 'supervisor.py · health_monitor.make_restart()', body: (repairs.length ? table([t('الوقت (الرياض)', 'time (Riyadh)'), 'finding', t('الجزء', 'part'), t('المحاولة', 'attempt'), t('النتيجة', 'result')], repairs.map(r => [n(r.time), `<bdi class="n">${esc(r.id)}</bdi>`, esc(r.part), n(r.n), r.ok ? `<b class="good">${t('عاد المصدر', 'source restored')}</b>` : `<b class="bad">${t('فشل', 'failed')}</b>`])) : nodata(t('شغّل «محاكاة الانقطاع» من #wiring', 'run «simulate outage» from #wiring'))) + `<div class="sticky-note">${t('يعيد التشغيل/الاتصال بتراجع، ويسجّل رقم النتيجة والوقت، وينبّه G/Claude/ChatGPT. لا يفعّل التداول الحقيقي أبدًا، ولا يغيّر أي بوابة، ولا يمسح مفتاح الإيقاف، ولا يضع/يغيّر/يلغي أوامر، ولا يطبع قيم البيئة. 3 محاولات فاشلة ← تنبيه أحمر لـ G وعبدالله.', 'Restarts/reconnects with backoff, logs finding id + time, alerts G/Claude/ChatGPT. Never enables real trading, changes a gate, clears the kill switch, places/changes/cancels orders, or prints env values. 3 failed attempts → red alert to G and Abdullah.')}</div>`, tipDo: ['سجل محاولات الإصلاح ونتائجها', 'Repair attempts and results'], opens: ['—', '—'] })}
  ${panel({ ar: 'بلاطات صحة الموقع', en: 'Site health tiles', tag: ['part'], src: isS(m) ? 'sec 13.6' : 'sec 13.6 · relay & freshness: GET /v/…/data', live: !isS(m), body: kv(tiles.map(x => [esc(x), tileVal(x)])) + `<div class="sticky-note">${t('آخر نسخة محفوظة تُعرض باهتة «آخر نسخة محفوظة قبل X د». مهلة الجلب 10ث؛ أول فشل «الخادم يستيقظ…» (كهرماني)، أحمر بعد 3 فشل متتالية؛ تراجع 15→30→60→120ث.', 'Last good snapshot shown greyed «last saved X min ago». 10s fetch timeout; first failure «server waking…» (amber), red after 3 in a row; backoff 15→30→60→120s.')}</div>`, tipDo: ['صحة مكونات الموقع', 'Health of site components'], opens: ['—', '—'] })}
  ${panel({ ar: 'دفتر الميزانية', en: 'Budget ledger', tag: ['draft'], src: 'COUNCIL_DAILY_CAP=350', body: `<div class="row sb"><b>${t('الحصة المشتركة (يوم الرياض)', 'shared cap (Riyadh day)')}</b><span class="mid">${used != null ? `${used}/350` : '—/350'}</span>${demoChip()}</div><div class="bar" style="margin:6px 0"><u style="width:${used != null ? (used / 350 * 100).toFixed(1) : 0}%"></u><s style="inset-inline-start:80%"></s></div>
    ${isS(m) ? `<div class="sm">${t('تقسيم الاستدعاءات المستخدمة: كريبتو / أسهم — ', 'used calls split: crypto / stocks — ')}${NODATA()}</div>` : ''}
    ${table([t('المستهلك', 'consumer'), t('المخطط / المستخدم', 'planned / used')], consumers.map(c => [`<bdi class="n">${c[0]}</bdi>`, c[1]]))}
    <div class="sticky-note">${t('الأولوية عند نقص الحصة: الانفجار/الطوارئ > الجولات/المخطط > الشركاء > الدراسة. عند 80٪ كهرماني؛ عند 100٪ «نفدت الحصة — المجلس على حكم G بالكود».', 'Priority when low: explosion/emergency > rounds/planner > partners > study. 80% → amber; 100% → «cap exhausted — council on G code verdict».')}</div>`, tipDo: ['استهلاك الاستدعاءات اليومي', 'Daily call usage'], opens: ['—', '—'] })}
  ${panel({ ar: 'رسائل مرفوضة', en: 'Rejected messages (dead-letter)', tag: ['plan'], src: 'dashboard_bus.py', body: table([t('السبب', 'reason'), t('العدد', 'count')], DL_REASONS.map(r => [`<bdi class="n">${r}</bdi>`, counts[r] || counts[r.split('(')[0]] ? n(counts[r] || counts[r.split('(')[0]]) : n(0)])) +
    (orig.length ? `<h5 style="margin:8px 0 4px">${t('أمثلة G الأصلية (sec 13.2) — مرفوضة كما قالت الخريطة', "G's original examples (sec 13.2) — rejected as the map says")}</h5>` + table(['msg_id', t('السبب', 'reason'), t('التفاصيل', 'detail')], orig.map(o => [`<bdi class="n">${esc(o.msg.msg_id)}</bdi>`, `<bdi class="n">${o.r.reason}</bdi>`, `<bdi class="n">${esc(o.r.detail || '')}</bdi>`])) : '') +
    (dl.length ? table([t('الوقت', 'time'), t('من', 'from'), t('السبب', 'reason')], dl.map(x => [n(x.time), esc(x.from), `<bdi class="n">${x.reason}</bdi>`])) : '') +
    `<div class="sticky-note">${t('القيمة المرفوضة بسبب شكل سرّ لا تُعرض أبدًا («redacted:secret_shape»).', 'A value rejected as secret-shaped is never echoed («redacted:secret_shape»).')}</div>`, tipDo: ['الرسائل التي رفضها المدقق', 'Messages the validator rejected'], opens: ['—', '—'] })}
  ${panel({ ar: 'صندوق غير موجَّه', en: 'Unrouted box', tag: ['plan'], src: 'routing.js', body: nodata() + `<div class="sticky-note">${t('رسالة تنقصها حقول إلزامية (decision_id / trade_id / symbol) تذهب هنا ولا تُخمَّن.', 'A message missing a required field (decision_id / trade_id / symbol) lands here, never guessed.')}</div>`, tipDo: ['رسائل بلا مالك', 'Messages with no owner section'], opens: ['—', '—'] })}
  ${panel({ ar: 'زمن الوصول', en: 'End-to-end probe', tag: ['plan'], src: 'worker → bus → relay → browser', body: kv([[t('زمن الوصول', 'latency'), NODATA()], [t('الدورة', 'period'), n('5 min')]]) + `<div class="sticky-note">${t('إذا كان المسبار أقدم من ضعف دورته، ينكسر خط المترو عند المحطة التي توقف عندها.', 'If the probe is older than 2× its period, the metro line breaks at the hop where it stopped.')}</div>`, tipDo: ['قياس التأخير من العامل للمتصفح', 'Worker→browser delay'], opens: ['—', '—'] })}
  ${panel({ ar: 'المعرفة والمستودع', en: 'Knowledge & repo', tag: ['draft'], src: 'sec 7 / 13.7', body: kv([[t('المكتبة', 'library'), NODATA()], [t('مكتبة التعليم', 'education library'), NODATA()], [t('الأرشيف', 'archive'), NODATA()], [t('حزمة المعرفة (طريقة عبدالله)', "knowledge pack (Abdullah's method)"), NODATA()], [t('درجات الوكلاء', 'agent grades'), t('3 ديسمبر (تقرير G)', '3 Dec (G report)')], [t('المستودع', 'repo'), `main <bdi class="n">c489b25</bdi> <span class="sm">(${t('حقيقة 4 ديسمبر', 'ground truth 4 Dec')})</span>`]]), tipDo: ['آخر تحديث لمصادر المعرفة', 'Last update of knowledge sources'], opens: ['الأكاديمية', 'Academy'] })}
  ${panel({ ar: 'قاطع الدائرة لكل مزوّد', en: 'Per-provider circuit breaker', tag: ['plan'], src: 'sec 13.5', demo: false, body: `<ul class="l"><li>${t('مغلق ← مفتوح بعد 3 فشل متتالية ← لا استدعاء 5 د ← نصف مفتوح: استدعاء واحد يقرر.', 'closed → open after 3 consecutive failures → no calls 5 min → half-open: one call decides.')}</li><li>${t('429 ← مفتوح حتى منتصف ليل الرياض؛ 401 ← مفتوح حتى يتغير اسم المفتاح.', '429 → open until Riyadh midnight; 401 → open until the key name changes.')}</li><li>${t('لا «تحويل» لنموذج مزوّد آخر داخل نفس المقعد.', 'No failover to another provider inside the same seat.')}</li><li>${t('مهلة: 20ث للأصوات، 45ث للجولة الثانية للشركاء.', 'Timeouts: 20s votes, 45s partner round 2.')}</li></ul>`, tipDo: ['قواعد الانقطاع لكل مزوّد', 'Outage rules per provider'], opens: ['—', '—'] })}
  </div>`;
}

/* ---------------- Ask Raqeeb (13.8) ---------------- */
export function askRaqeeb(q) {
  const ql = String(q || '').toLowerCase();
  const hit = S.repairs.find(r => ql.includes(r.id.toLowerCase()) || ql.includes('relay') || ql.includes('انقط'));
  if (hit) return `${t('من السجل', 'From the log')}: <bdi class="n">${esc(hit.id)}</bdi> · ${n(hit.time)} · ${esc(hit.part)} · ${hit.ok ? t('عاد المصدر', 'source restored') : t('فشل', 'failed')}`;
  return t('لا يوجد في السجلات', 'Not in the logs');
}

/* ---------------- Registry (sec 1 row 18, 16) ---------------- */
export function registryPage(m) {
  const rows = SEATS.filter(s => s.key).map(s => [`<bdi class="n">${esc(s.key)}</bdi>`, esc(s.name), `<bdi class="n">${esc(isS(m) && s.sid ? s.sid : s.id)}</bdi>`,
    s.id === 'claude-news' ? `<span class="warn">${t('CLAUDE_API_KEY · الاسم موجود · غير مقروء في الكود المنشور', 'CLAUDE_API_KEY · name exists · not read by deployed code')}</span>` : NODATA()]);
  const extra = isS(m) ? [[`<bdi class="n">SAHM_OPEN_API</bdi>`, t('سهم (الوسيط الأساسي، A13)', 'Sahm (primary broker, A13)'), '—', `${t('غير موصول', 'not connected')} · ${t('يُربط عند بدء الأسهم (A13/D10)', 'connected when stocks start (A13/D10)')}`],
    [t('واجهة وسيط أمريكا النقدي', 'US cash-broker API'), t('سهم (A13 D-S2)', 'Sahm (A13 D-S2)'), '—', t('غير موصول', 'not connected')],
    [t('مورّد بيانات السوق', 'market-data vendor'), t('سهم (A13 D-S2)', 'Sahm (A13 D-S2)'), '—', t('غير موصول', 'not connected')],
    [t('مزوّد الفحص الشرعي', 'Sharia-screen provider'), t('نسب أيوفي (A13 D-S1)', 'AAOIFI ratios (A13 D-S1)'), '—', t('غير محدد', 'not named')]] : [];
  return pageHead('المفاتيح', 'Keys registry', 'registry', tag(isS(m) ? 'plan' : 'draft')) + `<div class="grid g2">${panel({ ar: 'أسماء المفاتيح وحالة التوصيل فقط', en: 'Key names and wiring state only', tag: [isS(m) ? 'plan' : 'draft'], src: 'keys_registry.json via relay', cls: 'span2',
    body: table([t('اسم المفتاح', 'key name'), t('المزوّد', 'provider'), t('المقعد', 'seat'), t('موصول/غير موصول', 'wired / not wired')], [...rows, ...extra]) + `<div class="sticky-note">${t('لا قيم أبدًا. لا صلاحية سحب، ولا علم هامش، ولا نطاق تداول خيارات.', 'Never a value. Never a withdrawal permission, margin flag, or options-trading scope.')}</div>`,
    tipDo: ['يعرض أسماء المفاتيح فقط', 'Shows key names only'], opens: ['—', '—'] })}</div>`;
}

/* ---------------- Wiring (sec 1 row 19) ---------------- */
export function wiringPage(m) {
  const eps = Object.entries(ENDPOINTS[m]).map(([k, e]) => [`<bdi class="n">${k}</bdi>`, `<bdi class="n">${esc(e.path)}</bdi>`, `<bdi class="n">${e.refresh}s</bdi>`, tag(e.status), `<span id="st-${k}" class="sm">—</span>`]);
  const per = Object.entries(PAGE_ENDPOINTS[m]).map(([r, ks]) => [`<a href="#${r}"><bdi class="n">#${r}</bdi></a>`, ks.length ? ks.map(k => `<bdi class="n">${esc(ENDPOINTS[m][k].path)}</bdi>`).join('<br>') : '—']);
  const routing = [['feed_status / heartbeat / source_unavailable', 'feed'], ['price_tick / chart_candles / market_gate', 'chart'], ['council_vote / planner_decision / risk_check / agent_bus', 'agents'], ['order_fill / trade_open / trade_close', 'trades'], ['intel_list / social_signal / explosion_alert', 'intel'], ['keys_registry', 'registry'], ['(unknown)', '«صندوق غير موجَّه»']];
  const sims = `<div class="row"><button class="pri" data-act="selftest">${t('اختبار الربط', 'Wiring test')}</button><button data-act="demo-mode" class="locked">${t('وضع العرض: مفعّل', 'Demo mode: on')}</button>
    <button data-act="sim-outage">${t('محاكاة الانقطاع', 'Simulate outage')}</button><button data-act="sim-oob">${t('محاكاة نفاد الرصيد', 'Simulate out-of-budget')}</button><button data-act="sim-prose">${t('محاكاة رسالة نثرية', 'Simulate prose message')}</button>
    ${isS(m) ? `<button data-act="sim-breaker">${t('محاكاة تحذير المستوى 1', 'Simulate Level-1 warning')}</button>` : ''}<button data-act="sim-reset">${t('إعادة الضبط', 'Reset')}</button></div>`;
  const schema = isS(m) ? DEMO.stocks.bus : DEMO.crypto.bus;
  return pageHead('الأسلاك', 'Wiring', 'wiring', tag(isS(m) ? 'plan' : 'draft')) + `<div class="grid g2">
   ${panel({ ar: 'اختبار الربط والمحاكاة', en: 'Wiring test & simulations', tag: [isS(m) ? 'plan' : 'draft'], src: 'js/adapter.js', cls: 'span2', body: sims + `<div id="selftest-out" class="sm" style="margin-top:8px">${t('النتائج تظهر في جدول المسارات أدناه.', 'Results appear in the endpoints table below.')}</div>`, tipDo: ['يختبر الربط ويحاكي الأعطال (عرض فقط)', 'Tests wiring and simulates faults (demo only)'], opens: ['الرقيب', 'Raqeeb'] })}
   ${panel({ ar: 'مسارات الريلاي', en: 'Relay endpoints', tag: ['plan'], src: 'adapter.ENDPOINTS', demo: false, cls: 'span2', body: table(['key', 'path', t('التحديث', 'refresh'), t('الحالة', 'status'), t('الاختبار', 'test')], eps) + `<div class="sticky-note">${t('الصفحة تقرأ عبر التغذية المحلية feed.py على 127.0.0.1:8792 التي تضيف الرمز في الخادم. لا رمز في الصفحة أبدًا.', 'The page reads through the local feed feed.py on 127.0.0.1:8792, which adds the token server-side. Never a token in the page.')}</div>`, tipDo: ['قائمة كل المسارات', 'Every endpoint'], opens: ['—', '—'] })}
   ${panel({ ar: 'المسارات لكل صفحة', en: 'Endpoints per page', tag: ['plan'], src: 'adapter.PAGE_ENDPOINTS', demo: false, body: table([t('الصفحة', 'page'), t('يقرأ', 'reads')], per), tipDo: ['ما تقرأه كل صفحة', 'What each page reads'], opens: ['—', '—'] })}
   ${panel({ ar: 'توجيه الأنواع', en: 'Kind → section routing', tag: ['draft'], src: 'docs/takhtukh/routing.js', demo: false, body: table(['kind', t('القسم', 'section')], routing.map(r => [`<bdi class="n">${r[0]}</bdi>`, esc(r[1])])) + (isS(m) ? `<div class="sticky-note">${t('أنواع الأسهم: new_name، gap_alert، filing، earnings، halt، session_open، session_close.', 'Stocks kinds: new_name, gap_alert, filing, earnings, halt, session_open, session_close.')}</div>` : ''), tipDo: ['أين تذهب كل رسالة', 'Where each message goes'], opens: ['—', '—'] })}
   ${panel({ ar: 'مخطط الرسالة الموحّد (متوافق مع الباص)', en: 'Message schema (bus-compatible)', tag: ['plan'], src: 'sec 13.2', cls: 'span2', body: `<pre class="mono" style="white-space:pre-wrap;font-size:11px;direction:ltr;text-align:left">{"v":1,"msg_id":"uuid | event-&lt;uuid&gt;","kind":"&lt;routing key&gt;","topic":"chart|decision|liquidity|loss|market|news|risk|system","type":"signal|vote|reason|test_result|alert|heartbeat|decision|fix_request","from":"agent_id","to":["agent_id"]|null,"payload":{},"confidence":0-100|null,"evidence":["ev-id"],"reply_to":"msg_id|null","ttl_s":int,"decision_id":"…|null","trade_id":"…|null","reason_code":"…"}</pre>` + schema.map(b => `<details><summary><bdi class="n">${esc(b.msg_id)}</bdi> · ${validateMsg(b, m).ok ? `<b class="good">${t('مقبولة', 'accepted')}</b>` : `<b class="bad">${t('مرفوضة', 'rejected')}</b>`}</summary>${jsonPre(b)}</details>`).join(''), tipDo: ['شكل الرسالة الوحيد لكل الوكلاء', 'The one message shape for all agents'], opens: ['—', '—'] })}
  </div>`;
}

/* ---------------- Agents & 5% mission (A6) ---------------- */
export function agentsPage(m) {
  const tiers = [['بلاتيني', 'Platinum'], ['ذهبي', 'Gold'], ['فضي', 'Silver'], ['برونزي', 'Bronze'], ['كسول', 'Lazy'], ['عديم الفايدة', 'Useless']];
  const board = table(['#', t('الوكيل', 'agent'), t('الدرجة 0–100', 'score 0–100'), t('الرتبة', 'tier'), t('السلسلة', 'streak'), t('آخر 7 أيام', 'last 7 days'), t('ملاحظة الصباح', 'morning note')],
    SEATS.map((s, i) => [n(i + 1), `${avatar(s.name, s.col)} ${esc(s.name)}`, NODATA(), NODATA(), NODATA(), `<span class="week" style="min-width:120px">${Array.from({ length: 7 }, () => '<i>—</i>').join('')}</span>`, NODATA()]));
  return pageHead('الوكلاء ومهمة 5٪', 'Agents & 5% mission', 'agents', tag(isS(m) ? 'plan' : 'sh') + own('A6')) + `<div class="grid g2">
   ${missionRing(m)}
   ${panel({ ar: 'الرتب اليومية', en: 'Daily tiers', tag: ['sh', own('A6')], src: 'decision log', demo: false, body: `<div class="row">${tiers.map(x => chip(esc(t(...x)), x[1] === 'Platinum' ? 'acc' : x[1] === 'Useless' ? 'red' : x[1] === 'Lazy' ? 'amb' : '')).join('')}</div>
     <ul class="l" style="margin-top:6px"><li>${t('3 أيام بلاتيني ← شارة «نجم الأسبوع».', '3 days Platinum → «star of the week» badge.')}</li><li>${t('3 أيام كسول/عديم الفايدة ← الأكاديمية لدروس موجّهة + علم «تحت المراقبة» يراه الجميع.', '3 days Lazy/Useless → Academy for targeted lessons + «under watch» flag shown to all.')}</li><li>${t('«لم يشارك» = لا رد صالح، الدرجة 0.', '«did not take part» = no valid reply, score 0.')}</li><li>${t('الجودة لا الكثرة: لا نقاط على كثرة التصويت.', 'Quality over volume: no points for voting a lot.')}</li><li>${t('الرتب لا تغيّر وزن التصويت الحي إلا بموافقة المالك.', 'Tiers do not change live vote weight unless the owner approves.')}</li></ul>`, tipDo: ['شرح الرتب', 'Tier rules'], opens: ['—', '—'] })}
   ${panel({ ar: 'لوحة الشرف', en: 'Leaderboard', tag: ['sh', own('A6')], src: isS(m) ? 'stocks day-book' : 'daily_target.py', cls: 'span2', body: board + `<div class="sticky-note">${t('الظل والحقيقي يُحسبان منفصلين ولا يُخلطان.', 'Shadow and real are counted separately, never mixed.')}${isS(m) ? ' ' + t('درجات الأسهم منفصلة عن الكريبتو (لوحتان أو مفتاح)، لا ربح/خسارة مختلط.', 'Stocks scores are separate from crypto (two boards or a toggle), never one mixed PnL.') : ''}</div>`, tipDo: ['ترتيب الوكلاء اليومي', 'Daily agent ranking'], opens: ['بطاقة الوكيل', 'Agent card'] })}
  </div>`;
}

/* ---------------- Master on/off (sec 10) + decisions ---------------- */
export function masterPage(m) {
  const decisions = isS(m) ? [
    ['D10', t('الخيارات للعرض فقط؟ وتوقيت ربط سهم؟', 'Options read-only only? Sahm timing?'), prop('A13', 'D10') + ' ' + t('لوحة قراءة فقط؛ سهم يُربط عند بدء الأسهم', 'read-only panel; Sahm when stocks start')],
    ...[['D-S1', 'AAOIFI ratios'], ['D-S2', t('سهم الوسيط والمصدر الأساسي', 'Sahm primary broker & data')], ['D-S3', 'SPY/TASI −2% · −1.5%/15m · breaker'], ['D-S4', 'Tadawul T+2 · US T+1'], ['D-S5', t('15 د قبل و10 د بعد', '15 min before, 10 after')], ['D-S6', t('الجولة من افتتاح الجلسة', 'session-aligned')], ['D-S7', t('لا جولة جديدة قبل الإغلاق بأقل من 20 د', 'no new round <20 min to close')], ['D-S8', t('45 د للعاجل؛ 24 س للإفصاح بحركة ≤5٪', '45 min urgent; 24h filings, move ≤5%')], ['D-S9', 'ADV ≥ $20M · spread ≤ 0.15% · TASI ≥ SAR 5M · ATR×2 ≥ 0.8%'], ['D-S10', t('العقود الآجلة لا تُعرض', 'index futures NOT shown')], ['D-S11', t('مراقبة فقط', 'watch only')], ['D-S12', t('≥ 30 يوم تداول', '≥ 30 trading days')]].map(x => [x[0], '—', (x[0] === 'D-S2' ? own('A13') : prop('A13', x[0])) + ' ' + esc(x[1])]),
  ] : [
    ['D1', t('نقل مقعد Claude للتدفقات/السيولة في الكود؟', 'Move Claude seat to flows in code?'), own('A10') + ' ' + t('Claude = تدفقات المال؛ تعديل الكود معلّق', 'Claude = money flows; code change pending')],
    ['D2', t('قناة تحكم موثّقة للزر الرئيسي / محادثة المالك؟', 'Authenticated control channel?'), t('مفتوح', 'open')],
    ['D3', t('إزالة explosion_book d4؟', 'Remove explosion_book d4?'), t('تقرر — بانتظار النشر (IDEA-12)', 'decided — awaiting deploy (IDEA-12)')],
    ['D4', t('أي محرك يملك الدخول: البلوك أم الجولات؟', 'Which engine owns entries?'), own('A8') + ' ' + t('الجولة هي وحدة التداول؛ المخطط القديم متوقف', 'the round is the trading unit; old planner stopped')],
    ['D5', t('قاعدة الخسارة ومدة الحرب؟', 'Loss rule & WAR length?'), t('مفتوح', 'open')], ['D6', t('تعريف التعافي من الانهيار؟', 'Crash recovery?'), t('مفتوح', 'open')],
    ['D7', t('أدنى رتبة للتصويت الحي؟', 'Minimum rank for live vote?'), t('مفتوح', 'open')],
    ['D8', t('إبقاء هدف +5٪ اليومي؟', 'Keep daily +5% target?'), own('A6') + ' ' + t('مهمة الـ5٪ هدف فقط', '5% mission, target only')],
    ['D9', t('رفع حد 350 أو تقليل استدعاءات المخطط؟', 'Raise 350 cap or cut planner calls?'), t('مفتوح', 'open')],
    ['D10', t('الأسهم: الخيارات للعرض فقط؟ توقيت سهم؟', 'Stocks: options read-only? Sahm timing?'), prop('A13', 'D10')],
    ['D11', t('ترتيب دمج المسودات؟', 'Merge order for drafts?'), t('مفتوح', 'open')], ['D12', t('تشغيل ROUNDS_MODE=shadow الآن؟', 'Turn on ROUNDS_MODE=shadow now?'), t('مفتوح', 'open')],
    ['D13', t('مصدر حزمة المعرفة والمكتبات؟', 'Source of truth for knowledge pack?'), t('مفتوح', 'open')],
    ['D14', t('حصة الاستخبارات 1→2', 'Intel quota 1→2'), own('A7') + ' ' + t('بعد 4 انتصارات متتالية، بلا شرط عدد صفقات', 'after 4 wins in a row, no trade-count condition')],
  ];
  return pageHead('زر التشغيل الرئيسي', 'Master on/off', 'master', liveStrip()) + `<div class="grid g2">${isS(m) ? '' : LV.status() + LV.gates()}
   ${panel({ ar: 'تشغيل/إيقاف الموقع والوكلاء', en: 'Start/stop site & agents', tag: ['plan'], src: 'D2 (control endpoint planned)', demo: false, body: `<div class="row"><span class="lamp"><i></i>${t('مصباح حالة للقراءة فقط', 'read-only status lamp')}</span></div><p>${t('يشغّل/يوقف الوكلاء ومحركات الظل فقط. لا يفعّل التداول الحقيقي أبدًا. حتى تُبنى نقطة تحكم موثّقة ومدقّقة (D2)، الزر مصباح حالة للقراءة فقط.', 'Starts/stops agents + shadow engines only. Never enables real trading. Until an authenticated, audited endpoint exists (D2), it is a read-only status lamp.')}</p><p class="sm">${t('إن بُنيت: تبدّل محركات الظل وإيقاظ الوكلاء فقط، لا البوابات الحية أبدًا؛ كل استدعاء في سجل تدقيق على /data.', 'If built: toggles shadow engines and wake-ups only, never the live gates; every call appended to an audit log on /data.')}</p>`, tipDo: ['مصباح حالة الموقع والوكلاء', 'Site & agents status lamp'], opens: ['—', '—'] })}
   ${panel({ ar: isS(m) ? 'التداول الحقيقي — مقفل' : 'التداول الحقيقي — للقراءة فقط', en: isS(m) ? 'Live trading — locked' : 'Live trading — read-only', tag: [isS(m) ? 'stop' : 'run'], src: isS(m) ? 'Render env (by hand)' : 'GET /v/…/data · kill_switches', demo: false, live: !isS(m), cls: 'hot', body: `${isS(m) ? `<div class="row"><span class="sw"><span class="tg"><u></u></span><b>OFF</b></span><span class="lock"><svg class="lk" viewBox="0 0 10 10"><rect x="1.5" y="4.5" width="7" height="5"/><path d="M3 4.5V3a2 2 0 0 1 4 0v1.5"/></svg>${t('الدخول الحقيقي متوقف', 'Live entries paused')}</span></div>` : `<div data-live="livesw"></div><div data-live="hdr-lock" style="margin-top:6px"></div>`}
     <ol class="l" style="margin-top:8px"><li>${t('عبدالله يكتب «شغّل» بنفسه.', 'Abdullah types «شغّل» himself.')}</li><li>${t('التغيير يتم على الخادم يدويًا — ليس من اللوحة.', 'The change is made on the server by hand — not from the dashboard.')}</li></ol>
     <p class="sm">${t('لا زر ولا رابط ولا سكربت في اللوحة يشغّل التداول الحقيقي أو يغيّر متغير بيئة أو يضع/يغيّر/يلغي أمرًا. ROUNDS_MODE وEMERGENCY_MODE وACADEMY_MODE ترفض "live" في الكود.', 'No button, link or script in the dashboard can turn real trading on, change an env flag, or place/change/cancel an order. ROUNDS_MODE, EMERGENCY_MODE and ACADEMY_MODE refuse "live" in code.')}</p>`, tipDo: ['المفتاح المقفل للتداول الحقيقي', 'The locked live-trading switch'], opens: ['—', '—'] })}
   ${isS(m) ? gatesPanel(m) : ''}
   ${panel({ ar: 'قرارات عبدالله', en: "Abdullah's decisions", tag: ['plan'], src: isS(m) ? 'STOCKS_MAP_G.md §0.4 + A13' : 'sec 10 + OWNER_DECISIONS', demo: false, body: table(['#', t('السؤال', 'question'), t('الحالة', 'status')], decisions.map(d => [`<b class="n">${d[0]}</b>`, d[1], d[2]])), tipDo: ['الأسئلة المفتوحة والمحسومة', 'Open and decided questions'], opens: ['—', '—'] })}
  </div>`;
}

/* ---------------- «مكتبة المستودع» — repo library (owner addition, 5 Dec 2026 03:56 Asia/Riyadh) ---------------- */
const kb = b => (b >= 1048576 ? (b / 1048576).toFixed(2) + ' MB' : (b / 1024).toFixed(1) + ' KB');
const extA = (href, label) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
export function repoLibraryPage(m) {
  const A = createAdapter({ mode: 'demo' });
  const ix = A.repoIndex(); const I = ix.data;
  const ids = ['abdullah', ...SEATS.map(x => x.id)];
  const acc = A.repoAccess(ids).data;
  const owner = t('إضافة المالك · 5 ديسمبر 03:56', 'Owner addition · 5 Dec 03:56');
  const key = [
    ['knowledge/INDEX.md', t('فهرس حزمة المعرفة', 'Knowledge pack index'), false],
    ['knowledge/council-academy/professor/daily_lessons.json', t('بنك الدروس اليومية (572 درسًا)', 'Daily lesson bank (572 lessons)'), false],
    ['knowledge/council-academy/library_v2/catalog.json', t('كتالوج المكتبة (800 عنصر)', 'Library catalog (800 items)'), false],
    ['knowledge/council-academy/library_v2', t('مكتبة v2: دروس الوكلاء وبنوك الامتحانات', 'Library v2: agent lessons & exam banks'), true],
    ['knowledge/academy-2026-12-03/exams', t('الامتحانات (أكاديمية 3 ديسمبر)', 'Exams (3 Dec academy)'), true],
    ['knowledge/academy-2026-12-03/vault', t('خزائن الوكلاء', 'Agent vaults'), true],
    ['takhtoukh/CHATGPT_MAP_ORIGINAL.md', t('خريطة تختوخ (الأصل)', 'Takhtoukh map (original)'), false],
    ['takhtoukh/OWNER_DECISIONS_2026-12-05.md', t('قرارات المالك A1–A14', 'Owner decisions A1–A14'), false],
    ['takhtoukh/STOCKS_MAP_G.md', t('خريطة الأسهم (G)', 'Stocks map (G)'), false],
    ['takhtoukh/math', t('وحدة القراءة الرياضية', 'Math reading module'), true],
    ['takhtoukh/chart', t('وحدة قراءة الشارت', 'Chart reading module'), true],
    ['takhtoukh/stocks', t('وحدات الأسهم: الجلسات، الماسحات، الفحص الشرعي', 'Stocks modules: sessions, scanners, Sharia screen'), true],
  ];
  const keyRows = key.map(([p, label, dir]) => [`<b>${esc(label)}</b>`, `<bdi class="n sm">${extA(repoLink(p, dir), esc(p) + (dir ? '/' : ''))}</bdi>`, `<a href="#partners-chat" class="sm" title="${esc(t('اسأل عنه في محادثة الشركاء', 'Ask in partners chat'))}" style="white-space:nowrap">${t('اسأل ←', 'Ask →')}</a>`]);
  const folderRows = I.folders.map(f => [`<bdi class="n">${extA(repoLink(f.folder, true), esc(f.folder) + '/')}</bdi>`, n(f.files), n(kb(f.bytes)), `<span class="sm">${esc(f.desc_en || '—')}</span>`]);
  const fileRows = I.files.map(f => [`<bdi class="n sm">${extA(repoLink(f.path), esc(f.path))}</bdi>`, n(kb(f.size))]);
  const agentRows = ids.map(i => { const seat = SEATS.find(x => x.id === i); const name = i === 'abdullah' ? t('عبدالله (المالك)', 'Abdullah (owner)') : seat.name;
    return [`<b>${esc(name)}</b>`, acc[i] == null ? NODATA() : esc(acc[i]), `<span class="sm">${t('غير موصول — مصدر الوصول لم يُحدَّد', 'not wired — access source not decided')}</span>`]; });
  return pageHead('مكتبة المستودع', 'Repo library', 'library', tag('draft') + ' ' + chip(esc(owner), 'own')) +
   `<div class="ribbon-warn">${t('للقراءة فقط. الروابط تفتح GitHub على الفرع الافتراضي، وقد لا تعمل حتى تُدمج حزمة المعرفة فيه. الفهرس هنا لقطة عرض من نسخة الصندوق، لا من GitHub.', 'Read-only. Links open GitHub on the default branch and may 404 until the knowledge pack is merged there. This index is a demo snapshot from the box copy, not read from GitHub.')}</div>
   <div class="grid g2">
   ${panel({ ar: 'أهم المراجع', en: 'Key references', tag: ['draft'], src: REPO.slug, cls: 'span2', demo: false, body: table([t('المرجع', 'reference'), t('المسار', 'path'), ''], keyRows) + quote(t('رسالة المالك عبر الوكيل الأب، 5 ديسمبر 03:56', 'Owner message via parent agent, 5 Dec 03:56'), esc('knowledge/ (572 lessons, 800-item library, exams) and takhtoukh/ (map, owner decisions, stocks map, math/chart/stocks modules)')), tipDo: ['يجد أي وكيل أو المالك ما يحتاجه في المستودع', 'Lets any agent or the owner find what they need in the repo'], opens: ['GitHub · محادثة الشركاء', 'GitHub · partners chat'] })}
   ${panel({ ar: 'الوكلاء المتصلون بالمستودع', en: 'Agents connected to the repo', tag: ['plan'], src: 'adapter.repoAccess() — ' + t('غير موصول', 'not wired'), demo: false, body: table([t('الوكيل', 'agent'), t('متصل؟', 'connected?'), t('المصدر', 'source')], agentRows) + `<div class="sticky-note">${t('لا يوجد بعد مصدر يقول من يملك وصولًا للمستودع، لذلك كل صف «لا توجد بيانات». لا يُفترض الاتصال.', 'No source yet says who can access the repo, so every row reads «no data». Access is never assumed.')}</div>`, tipDo: ['من يقرأ المستودع من الوكلاء', 'Which agents can read the repo'], opens: ['بطاقة الوكيل', 'Agent card'] })}
   ${panel({ ar: 'الربط لاحقًا', en: 'Wiring later', tag: ['plan'], src: 'js/adapter.js REPO', demo: false, body: kv([[t('المستودع', 'repo'), `<bdi class="n">${esc(REPO.slug)}</bdi>`], [t('الجذور', 'roots'), `<bdi class="n">${REPO.roots.join(' · ')}</bdi>`], [t('ملف الفهرس (JSON)', 'index JSON'), REPO.indexPath ? esc(REPO.indexPath) : t('يُحدَّد لاحقًا', 'to be decided')], [t('مصدر الوصول', 'access source'), REPO.accessPath ? esc(REPO.accessPath) : t('يُحدَّد لاحقًا', 'to be decided')], [t('اللقطة الحالية', 'current snapshot'), `<span class="sm">${esc(I.snapshot)}</span>`], [t('الملفات', 'files'), `${n(I.count)} · ${n(kb(I.bytes))}`]]) + `<div class="sticky-note">${t('لا رمز ولا مفتاح في الصفحة. القراءة تمر عبر المحوّل فقط.', 'No token or key in the page. Reads go through the adapter only.')}</div>`, tipDo: ['كيف سيُقرأ الفهرس الحقيقي', 'How the real index will be read'], opens: ['الأسلاك', 'Wiring'] })}
   ${panel({ ar: 'المجلدات', en: 'Folders', tag: ['draft'], src: 'knowledge-pack manifest', cls: 'span2', demo: true, body: `<div class="row" style="margin-bottom:8px"><input id="repof" data-filter="repo" placeholder="${esc(t('ابحث في المستودع: درس، امتحان، sharia، math…', 'Search the repo: lesson, exam, sharia, math…'))}"></div><div data-filterable="repo">${table([t('المجلد', 'folder'), t('ملفات', 'files'), t('الحجم', 'size'), t('الوصف (من INDEX.md)', 'description (from INDEX.md)')], folderRows)}</div>`, tipDo: ['تصفح المجلدات', 'Browse folders'], opens: ['GitHub', 'GitHub'] })}
   ${panel({ ar: 'كل الملفات', en: 'All files', tag: ['draft'], src: 'knowledge-pack manifest', cls: 'span2', demo: true, body: `<div data-filterable="repo">${table([t('المسار', 'path'), t('الحجم', 'size')], fileRows)}</div>`, tipDo: ['كل ملف في الحزمة', 'Every file in the pack'], opens: ['GitHub', 'GitHub'] })}
   </div>`;
}


/* ---------------- Intel news feed (owner, 6 Dec 06:21 Asia/Riyadh) ---------------- */
const riyadhTime = iso => {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    const t = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
    const day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', day: 'numeric', month: 'short' }).format(d);
    return t + ' · ' + day;
  } catch { return String(iso); }
};
export function importanceBadge(level, isDemo = true) {
  const lv = normalizeImportance(level);
  if (lv === 'normal') return '';
  const label = lv === 'critical' ? t('مهم جدًا', 'Critical') : t('مهم', 'High');
  return `<span class="news-badge ${lv}">${esc(label)}${isDemo ? `<abbr title="${esc(t('بيانات عرض', 'demo data'))}">· ${t('عرض', 'demo')}</abbr>` : ''}</span>`;
}
export function newsLegend() {
  return `<div class="news-legend" aria-label="${esc(t('دليل الأهمية', 'Importance legend'))}">
    <span class="news-leg critical"><i></i>${t('مهم جدًا', 'Critical')}</span>
    <span class="news-leg high"><i></i>${t('مهم', 'High')}</span>
    <span class="news-leg normal"><i></i>${t('عادي', 'Normal')}</span>
    <span class="sm">${t('الأهمية يحددها لاحقًا G وGrok — القيم هنا بيانات عرض', 'Importance will be set later by G and Grok — values here are demo data')}</span>
  </div>`;
}
export function newsItemHTML(it) {
  const lv = normalizeImportance(it.importance);
  const srcLabel = [it.source, it.source_name].filter(Boolean).join(' · ');
  const src = it.url
    ? `<a class="news-src" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${esc(srcLabel)}</a>`
    : `<span class="news-src">${esc(srcLabel)}</span>`;
  const ar = it.title_ar || NODATA();
  const orig = it.title_orig && it.title_orig !== it.title_ar ? `<p class="news-orig" lang="${esc(it.orig_lang || 'en')}" dir="ltr">${esc(it.title_orig)}</p>` : '';
  const coins = (it.symbols || []).slice(0, 3).map(sy => coin(sy)).join('');
  const demoImp = it.importance_demo !== false;
  return `<article class="news-item imp-${lv}" data-id="${esc(it.id)}" data-importance="${lv}">
    <div class="news-meta">${importanceBadge(lv, demoImp)}${src}${it.ts ? `<time class="n" datetime="${esc(it.ts)}">${esc(riyadhTime(it.ts))} <span class="sm">${t('الرياض', 'Riyadh')}</span></time>` : ''}${coins}${demoChip()}</div>
    <p class="news-ar">${esc(ar)}</p>${orig}
  </article>`;
}
export function newsTableRows(items) {
  return (items || []).map(it => {
    const lv = normalizeImportance(it.importance);
    return [
      it.ts ? `<bdi class="n">${esc(riyadhTime(it.ts))}</bdi>` : NODATA(),
      it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">${esc([it.source, it.source_name].filter(Boolean).join(' · '))}</a>` : esc([it.source, it.source_name].filter(Boolean).join(' · ')),
      `${importanceBadge(lv, it.importance_demo !== false)}<span>${esc(it.title_ar || NODATA())}</span>${it.title_orig ? `<div class="sm" dir="ltr" lang="${esc(it.orig_lang || 'en')}">${esc(it.title_orig)}</div>` : ''}`,
      (it.symbols || []).map(sy => coin(sy)).join(' ') || '—',
      demoChip(),
    ];
  });
}
export function newsTable(items) {
  const list = items || [];
  return newsLegend() + table(
    [t('الوقت', 'time'), t('المصدر', 'source'), t('العنوان', 'title'), t('العملة', 'coin'), t('الوسم', 'tag')],
    newsTableRows(list),
    { rowClass: i => 'imp-' + normalizeImportance(list[i] && list[i].importance) }
  );
}
let _newsStop = null;
export function unmountNewsFeed() { if (_newsStop) { _newsStop(); _newsStop = null; } }
export function mountNewsFeed(root, items) {
  unmountNewsFeed();
  if (!root) return;
  const list = Array.isArray(items) ? items.slice() : [];
  if (!list.length) { root.innerHTML = nodata(t('لا أخبار في وضع العرض', 'no news in demo mode')); return; }
  list.sort((a, b) => new Date(a.ts || 0) - new Date(b.ts || 0)); // oldest → newest
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX = 5;
  const track = document.createElement('div');
  track.className = 'news-track';
  root.replaceChildren(track);
  const paint = it => { const w = document.createElement('div'); w.innerHTML = newsItemHTML(it); return w.firstElementChild; };
  // Seed the 3 oldest (newest of those at top), then drip the newer ones from the top.
  let next = Math.max(0, list.length - 2);
  const seed = list.slice(0, Math.max(1, next)).reverse();
  seed.forEach(it => track.append(paint(it)));
  const arriving = () => root.matches(':hover') || root.classList.contains('paused') || root.dataset.pause === '1';
  const tick = () => {
    if (arriving()) return;
    if (next < list.length) {
      const el = paint(list[next++]);
      if (!reduce) el.classList.add('enter');
      track.prepend(el);
      el.addEventListener('animationend', () => el.classList.remove('enter'), { once: true });
    } else if (track.childElementCount > 1) {
      const last = track.lastElementChild;
      if (!reduce) last.classList.add('enter');
      track.prepend(last);
      last.addEventListener('animationend', () => last.classList.remove('enter'), { once: true });
    }
    while (track.childElementCount > MAX) track.lastElementChild.remove();
  };
  const t0 = setTimeout(tick, reduce ? 0 : 1200);
  const iv = setInterval(tick, reduce ? 10000 : 3800);
  const pause = () => { root.dataset.pause = '1'; };
  const resume = () => { root.dataset.pause = ''; };
  root.addEventListener('mouseenter', pause);
  root.addEventListener('mouseleave', resume);
  root.addEventListener('touchstart', pause, { passive: true });
  root.addEventListener('touchend', () => setTimeout(resume, 1800), { passive: true });
  _newsStop = () => {
    clearTimeout(t0); clearInterval(iv);
    root.removeEventListener('mouseenter', pause);
    root.removeEventListener('mouseleave', resume);
    root.removeEventListener('touchstart', pause);
    root.removeEventListener('touchend', resume);
  };
}

export function intelNewsPanel() {
  return panel({
    ar: 'أخبار الاستخبارات',
    en: 'Intel news',
    tag: ['part'],
    src: 'GET /council/social-signals · council/social_signals/demo_x_raw.json',
    cls: 'span2',
    demo: true,
    body: `${newsLegend()}<div class="row sb" style="margin-bottom:8px">${chip(t('مراقبة فقط', 'observe only'), 'dash')}${chip(t('إعادة عرض بيانات العرض', 'demo replay'), 'acc')}${TRANSLATE_INTEL.path ? '' : `<span class="sm">${t('الترجمة العربية تجريبية — خدمة الترجمة الحية غير موصولة', 'Arabic is a demo rendering — live translation is not wired')}</span>`}${INTEL_IMPORTANCE.path ? '' : `<span class="sm">${t('ألوان الأهمية بيانات عرض', 'importance colours are demo data')}</span>`}<a href="#intel">${t('كل الأخبار ←', 'All news →')}</a></div>
      <div class="newsfeed" id="home-news" aria-live="polite"></div>
      <div class="sticky-note">${t('الخبر الجديد يظهر من الأعلى ويدفع الأقدم إلى الأسفل. المصدر والوقت يظهران مع كل خبر. المرور أو اللمس يوقف الحركة. ليست إشارات تداول.', 'Each new item appears at the top and pushes older ones down. Source and time are shown on every item. Hover or touch pauses the motion. These are not trade signals.')}</div>`,
    tipDo: ['شريط أخبار الاستخبارات', 'Intel news feed'],
    opens: ['#intel', '#intel'],
  });
}

/* ---------- Execution journey (map sec 3 lines 112–126). Lives inside #events (decisions log); the separate #execution page was removed. ---------- */
export function executionJourneyPanel(m) {
  const steps = [
    ['الكشف', 'Detection', 'تنبيه انفجار أو عملة جديدة أو حدث استخبارات ← الناقل يوقظ الوكلاء.', 'explosion_alert / new_coin / intel event → the bus wakes the agents.', 'nw'],
    ['الترشيح', 'Nomination', 'الوكلاء يرشحون وG يرتب بـ g_score. مقعد استخبارات واحد محجوز (يصير 2 بعد 4 انتصارات استخبارات متتالية، A7).', 'Agents nominate; G ranks by g_score. 1 reserved intel seat (2 after 4 intel wins in a row, A7).', 'live'],
    ['الحظر الصارم', 'Hard blocks', '+15٪ في ساعة، +25٪ في 24 ساعة، إدراج أقل من 24 ساعة، تاريخ أقل من 10 أيام، فك/إسقاط خلال 48 ساعة، انهيار السوق.', '+15% 1h, +25% 24h, listed <24h, history <10d, unlock/airdrop <48h, market crash.', 'live'],
    ['السيولة', 'Liquidity', 'حجم 24 ساعة ≥ 20M، فارق ≤ 0.10٪، الحركة المتوقعة ≥ 1.2٪.', '24h volume ≥20M, spread ≤0.10%, expected move ≥1.2%.', 'live'],
    ['فحوص الشارت', 'Chart checks', 'ثلاث فحوص عند +2 و+7 و+12 دقيقة، النجاح 2 من 3 (فحوص بالكود).', 'Three checks at +2/+7/+12 min, pass 2 of 3 (code tests).', 'live'],
    ['المجلس', 'Council', '4 من 7 نعم (G السابع). المخطط يحتاج ثقة > 60.', '4 of 7 yes (G is 7th). Planner also needs confidence >60.', 'nw'],
    ['غرفة الشركاء', 'Partners room', 'شارت ChatGPT، تدفقات Claude، رياضيات G؛ أوزان متساوية والمتوسط ≥65 = دخول (A16).', 'ChatGPT chart, Claude flows, G math; equal weights, average ≥65 = enter (A16).', 'live'],
    ['السلامة', 'Safety', 'حالة الحرب، الانهيار، الحدود اليومية، حظر الاقتراحات ← حجب.', 'War state, crash, daily caps, suggestions blackout → block.', 'live'],
    ['الدخول', 'Entry', 'وقف −3٪؛ عند +1.5٪ ينتقل الوقف إلى الدخول +0.4٪؛ سلّم؛ قواعد نهاية الجولة.', '−3% stop; at +1.5% stop → entry +0.4%; ladder; round-end keep rules.', 'live'],
    ['النتيجة', 'Result', 'درس بعد الصفقة (الأكاديمية) + درجة الوكيل.', 'Post-trade lesson (academy) + agent score.', 'nw'],
  ];
  const st = k => k === 'live' ? `<span class="chip live">${t('يظهر مباشرة', 'shown live')}</span>` : `<span class="chip dash nw">${t('غير مربوط بعد', 'not wired yet')}</span>`;
  const body = `<ol class="journey">${steps.map((x, i) => `<li><span class="jn n">${i + 1}</span><div><b>${esc(t(x[0], x[1]))}</b> ${st(x[4])}<div class="sm">${esc(t(x[2], x[3]))}</div></div></li>`).join('')}</ol>`;
  return panel({ ar: 'من الكشف إلى النتيجة', en: 'From detection to result', tag: ['run'], src: 'CHATGPT_MAP_ORIGINAL.md §3 · takhtoukh-a-to-z', demo: false, body, tipDo: ['خطوات الصفقة كما في الخريطة', 'Trade steps as in the map'] });
}
