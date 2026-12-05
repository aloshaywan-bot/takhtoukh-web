/* Takhtoukh data adapter — READ-ONLY interface layer.
 * ---------------------------------------------------------------------------
 * Stage: site build (demo). Every read returns DEMO data or an empty state.
 * Later wiring target: the relay (council-status web service) that the
 * market-workeR worker pushes to. Per the map (rule 2, sec 13.1, sec 15) the
 * browser NEVER talks to the relay with a token: it reads through the local
 * feed (feed.py, 127.0.0.1:8792) which adds the server-side credential.
 *
 * HARD RULES baked into this module:
 *  - No token, key, secret or balance is stored or sent from here.
 *  - There is NO write method. Nothing here can change a gate/env flag or
 *    place, change or cancel an order (map rule 3; sec 10; A5).
 *  - Missing value -> «لا توجد بيانات»; old value -> «غير موثوق · آخر تحديث قبل X د» (rule 5).
 * ---------------------------------------------------------------------------
 */
import { DEMO } from './demo-data.js';
import { REPO_INDEX_DEMO } from './repo-index.demo.js';

/* Max ages, from docs/takhtukh/wiring-manifest.js as quoted in the map sec 4
 * [CLAUDE-FIX]: "binance 15000, council 120000, broker 120000, intel 1200000 ms". */
export const SOURCES = Object.freeze({
  crypto: {
    binance: { maxAgeMs: 15000,   ar: 'Binance', en: 'Binance', host: 'data-api.binance.vision' },
    relay:   { maxAgeMs: 120000,  ar: 'الريلاي', en: 'relay' },
    broker:  { maxAgeMs: 120000,  ar: 'الوسيط · 3Commas Spot', en: 'broker · 3Commas Spot', laptopOnly: true },
    intel:   { maxAgeMs: 1200000, ar: 'الاستخبارات', en: 'intel' },
  },
  /* STOCKS_MAP_G.md sec 4 "Proposed max ages": market data 15s regular / 60s pre-after,
   * relay 120s, broker 120s, intel 20 min. */
  stocks: {
    market: { maxAgeMs: 15000,   ar: 'بيانات السوق', en: 'market data' },
    relay:  { maxAgeMs: 120000,  ar: 'الريلاي', en: 'relay' },
    broker: { maxAgeMs: 120000,  ar: 'الوسيط · سهم', en: 'broker · Sahm' },
    intel:  { maxAgeMs: 1200000, ar: 'الاستخبارات', en: 'intel' },
  },
});

/* Endpoint catalogue — every relay path each page will read later
 * (map rule 10: "plus a list of every relay endpoint each page will read later").
 * refresh = seconds, from map sec 5 / stocks map sec 5. */
export const ENDPOINTS = Object.freeze({
  crypto: {
    klines:        { path: 'https://data-api.binance.vision/api/v3/klines', src: 'binance', refresh: 15, status: 'draft' },
    ticker24h:     { path: 'https://data-api.binance.vision/api/v3/ticker/24hr', src: 'binance', refresh: 15, status: 'draft' },
    trades:        { path: 'http://127.0.0.1:8792/real_data.json', src: 'broker', refresh: 120, status: 'draft', laptopOnly: true },
    status:        { path: '/council/status', src: 'relay', refresh: 120, status: 'run' },
    socialSignals: { path: '/council/social-signals', src: 'intel', refresh: 900, status: 'part' },
    intelLaptop:   { path: 'http://127.0.0.1:8792/intel', src: 'intel', refresh: 900, status: 'part', laptopOnly: true },
    explosion:     { path: '/council/explosion', src: 'relay', refresh: 300, status: 'sh' },
    rounds:        { path: '/council/rounds', src: 'relay', refresh: 1200, status: 'shoff' },
    roundsPanel:   { path: '/council/rounds/panel', src: 'relay', refresh: 1200, status: 'shoff' },
    academy:       { path: '/council/academy', src: 'relay', refresh: 3600, status: 'draft' },
    expertise:     { path: '/council/expertise', src: 'relay', refresh: 3600, status: 'run' },
    supervisor:    { path: '/supervisor/status', src: 'relay', refresh: 60, status: 'run' },
    keys:          { path: '/council/status#keys_registry', src: 'relay', refresh: 120, status: 'draft' },
    emergency:     { path: '/council/emergency', src: 'relay', refresh: 60, status: 'draft' },
    memeShadow:    { path: '/council/meme-shadow', src: 'relay', refresh: 300, status: 'draft' },
    riskGuard:     { path: '/council/risk-guard', src: 'relay', refresh: 120, status: 'sh' },
    trendShadow:   { path: '/council/trend-shadow', src: 'relay', refresh: 120, status: 'sh' },
    dailyTarget:   { path: '/council/status#daily_target', src: 'relay', refresh: 120, status: 'sh' },
  },
  stocks: {
    quotes:     { path: '/stocks/quotes', src: 'market', refresh: 15, status: 'plan' },
    bars:       { path: '/stocks/bars', src: 'market', refresh: 15, status: 'plan' },
    trades:     { path: '/stocks/trades', src: 'broker', refresh: 120, status: 'plan' },
    status:     { path: '/council/status?market=stocks', src: 'relay', refresh: 120, status: 'plan' },
    intel:      { path: '/council/stocks-intel', src: 'intel', refresh: 900, status: 'plan' },
    filings:    { path: '/stocks/filings', src: 'intel', refresh: 900, status: 'plan' },
    earnings:   { path: '/stocks/earnings', src: 'relay', refresh: 3600, status: 'plan' },
    sharia:     { path: '/stocks/sharia', src: 'relay', refresh: 86400, status: 'plan' },
    gaps:       { path: '/stocks/gaps', src: 'market', refresh: 30, status: 'plan' },
    halts:      { path: '/stocks/halts', src: 'market', refresh: 15, status: 'plan' },
    breadth:    { path: '/stocks/breadth', src: 'market', refresh: 60, status: 'plan' },
    settlement: { path: '/stocks/settlement', src: 'broker', refresh: 120, status: 'plan' },
    dividends:  { path: '/stocks/dividends', src: 'relay', refresh: 3600, status: 'plan' },
    fx:         { path: '/stocks/fx', src: 'relay', refresh: 3600, status: 'plan' },
    macro:      { path: '/stocks/macro', src: 'relay', refresh: 3600, status: 'plan' },
    rounds:     { path: '/council/stocks-rounds', src: 'relay', refresh: 1200, status: 'plan' },
    supervisor: { path: '/supervisor/status?market=stocks', src: 'relay', refresh: 60, status: 'plan' },
  },
});

/* Which endpoints each page reads (crypto map sec 1 + sec 5; stocks map sec 1 + sec 5). */
export const PAGE_ENDPOINTS = Object.freeze({
  crypto: {
    home: ['status', 'trades', 'rounds', 'dailyTarget', 'socialSignals'], chart: ['klines', 'ticker24h', 'status'],
    events: ['status'], hawk: ['ticker24h', 'klines'], memes: ['memeShadow', 'status'],
    'memes/shadow': ['memeShadow'], explosions: ['explosion', 'emergency'], 'explosions/emergency': ['emergency'],
    intel: ['socialSignals', 'intelLaptop'], council: ['status'], partners: ['status', 'rounds'],
    'partners-chat': ['status'], suggestions: ['status'], rounds: ['rounds', 'roundsPanel'],
    academy: ['academy', 'expertise'], 'academy/teacher': ['academy'], 'academy/governance': ['academy'],
    raqeeb: ['supervisor', 'status'], registry: ['keys'], wiring: ['status', 'supervisor'],
    agents: ['dailyTarget', 'status'], master: ['status'],
  },
  stocks: {
    home: ['status', 'trades', 'rounds', 'breadth'], chart: ['bars', 'quotes'], events: ['status'],
    hawk: ['quotes', 'gaps'], gaps: ['gaps'], 'gaps/emergency': ['status'], intel: ['intel', 'filings'],
    council: ['status'], partners: ['status', 'rounds'], 'partners-chat': ['status'], suggestions: ['status'],
    rounds: ['rounds'], academy: ['status'], 'academy/teacher': ['status'], 'academy/governance': ['status'],
    raqeeb: ['supervisor'], registry: ['status'], wiring: ['status', 'supervisor'], agents: ['status'],
    session: ['status'], halal: ['sharia'], earnings: ['earnings'], filings: ['filings'], sectors: ['breadth'],
    halts: ['halts'], settlement: ['settlement', 'fx'], dividends: ['dividends'], options: [], macro: ['macro'],
    master: ['status'],
  },
});

/* Live gates — READ-ONLY display values. Crypto: map rule 3 + [CLAUDE-ADD] 5th gate.
 * THREECOMMAS_SPOT_LIVE_ENABLED has no value in the map → shown as name + «لا توجد بيانات». */
export const GATES = Object.freeze({
  crypto: [
    { name: 'FORCED_ENTRY_KILL', value: '1', blocking: true },
    { name: 'PLANNER_KILL', value: '1', blocking: true },
    { name: 'EXPLOSION_KILL', value: '1', blocking: true },
    { name: 'COUNCIL_LIVE', value: '0', blocking: true },
    { name: 'THREECOMMAS_SPOT_LIVE_ENABLED', value: null, blocking: null },
  ],
  stocks: [
    { name: 'FORCED_ENTRY_KILL', value: '1', blocking: true },
    { name: 'PLANNER_KILL', value: '1', blocking: true },
    { name: 'COUNCIL_LIVE', value: '0', blocking: true },
    { name: 'SAHM_CASH_LIVE_ENABLED', value: null, blocking: null },
    { name: 'US_CASH_LIVE_ENABLED', value: null, blocking: null },
  ],
});
/* Engine modes — read-only chips (map sec 10 CLAUDE-FIX; stocks map sec 10). */
export const ENGINE_MODES = Object.freeze({
  crypto: ['ROUNDS_MODE', 'EMERGENCY_MODE', 'ACADEMY_MODE', 'BLOCK_MANAGER_ENABLED', 'COUNCIL_QWEN_ENABLED', 'ROUNDS_LLM'],
  stocks: ['ROUNDS_MODE', 'ACADEMY_MODE', 'ROUNDS_LLM', 'STOCKS_GAPS_MODE', 'COUNCIL_QWEN_ENABLED'],
});


/* ---------------- Repo library («مكتبة المستودع», owner addition 5 Dec 03:56) ----------------
 * Read-only index of aloshaywan-bot/market-workeR folders knowledge/ and takhtoukh/.
 * Demo: generated from the box knowledge-pack staging manifest (repo-index.demo.js).
 * Later: one repo index JSON read through the local feed / a public raw URL — path NOT decided yet.
 * Agent repo access: no source exists yet → every agent reads «لا توجد بيانات». No token here. */
export const REPO = Object.freeze({
  slug: 'aloshaywan-bot/market-workeR',
  web: 'https://github.com/aloshaywan-bot/market-workeR',
  ref: 'HEAD', // default branch; the knowledge pack may 404 until it is merged there
  roots: ['knowledge/', 'takhtoukh/'],
  indexPath: null,  // repo index JSON — to be decided at wiring
  accessPath: null, // which agents can read the repo — to be decided at wiring
});
export const repoLink = (path, dir = false) => `${REPO.web}/${dir ? 'tree' : 'blob'}/${REPO.ref}/${path}`;

/* ---------------- Envelope ---------------- */
function envelope(key, market, over) {
  const ep = (ENDPOINTS[market] || {})[key] || {};
  return Object.freeze({
    key, market, path: ep.path || null, src: ep.src || null, statusTag: ep.status || 'plan',
    ok: false, demo: false, data: null, receivedAt: null, ageS: null, stale: false,
    state: 'not_wired', // ok | waiting | stale | waking | error | not_wired | laptop_only
    ...over,
  });
}

/* ---------------- Demo source ---------------- */
const DEMO_MAP = {
  crypto: {
    status: () => ({ decision: DEMO.crypto.decision, bus: DEMO.crypto.bus }),
    trades: () => DEMO.crypto.trades,
    emergency: () => DEMO.crypto.emergency,
    memeShadow: () => DEMO.crypto.meme_shadow,
    rounds: () => ({ decision: DEMO.crypto.decision }),
    mathVote: () => DEMO.crypto.math_vote_example,
    socialSignals: () => DEMO.crypto.intel_feed,
  },
  stocks: {
    status: () => ({ decision: DEMO.stocks.decision, bus: DEMO.stocks.bus, gaps_emergency: DEMO.stocks.gaps_emergency }),
    trades: () => DEMO.stocks.trades,
    rounds: () => ({ decision: DEMO.stocks.decision }),
  },
};
class DemoSource {
  constructor() { this.kind = 'demo'; }
  async read(key, market) {
    const f = (DEMO_MAP[market] || {})[key];
    if (!f) return envelope(key, market, { state: 'waiting', demo: true }); // «لا توجد بيانات»
    return envelope(key, market, { ok: true, demo: true, data: f(), state: 'ok' });
  }
}

/* ---------------- Relay source (STUB — not enabled in this stage) ----------------
 * Implements the map's network rules so wiring only has to flip `enabled`:
 *  - 10 s fetch timeout; first failure = «الخادم يستيقظ…» (amber), red after 3 in a row (sec 13.6)
 *  - backoff 15 → 30 → 60 → 120 s max, with jitter, reset on success (sec 13.6)
 *  - last good snapshot kept in localStorage with its age (sec 13.6)
 *  - laptop-only rows → «اللابتوب فقط» when not served from the laptop (sec 5 / 13.6)
 * The feed base is the local feed (feed.py). NO token is ever added here. */
const BACKOFF_S = [15, 30, 60, 120];
class RelaySource {
  constructor({ feedBase = 'http://127.0.0.1:8792', enabled = false } = {}) {
    this.kind = 'relay'; this.feedBase = feedBase; this.enabled = enabled; this.fails = {}; this.nextAt = {};
  }
  lastGood(cacheKey) { try { return JSON.parse(localStorage.getItem('tk.lg.' + cacheKey) || 'null'); } catch { return null; } }
  saveGood(cacheKey, data) { try { localStorage.setItem('tk.lg.' + cacheKey, JSON.stringify({ t: Date.now(), data })); } catch { /* quota */ } }
  backoffMs(n) { const b = BACKOFF_S[Math.min(n, BACKOFF_S.length - 1)] * 1000; return b + Math.round(Math.random() * b * 0.2); }
  async read(key, market) {
    const ep = (ENDPOINTS[market] || {})[key];
    if (!ep) return envelope(key, market, { state: 'not_wired' });
    if (!this.enabled) return envelope(key, market, { state: 'not_wired' });
    const onLaptop = ['127.0.0.1', 'localhost'].includes(location.hostname);
    if (ep.laptopOnly && !onLaptop) return envelope(key, market, { state: 'laptop_only' });
    const ck = market + '.' + key, now = Date.now();
    if (this.nextAt[ck] && now < this.nextAt[ck]) return this.fromCache(key, market, ck, 'waking');
    const url = ep.path.startsWith('http') ? ep.path : this.feedBase + ep.path;
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 10000);
    try {
      const r = await fetch(url, { signal: ctl.signal, credentials: 'omit', cache: 'no-store' });
      if (!r.ok) throw new Error('http_' + r.status);
      const data = await r.json(); this.fails[ck] = 0; this.nextAt[ck] = 0; this.saveGood(ck, data);
      const maxAge = ((SOURCES[market] || {})[ep.src] || {}).maxAgeMs || 120000;
      const recv = data && data.relay && data.relay.received_at_ms ? data.relay.received_at_ms : Date.now();
      const ageS = Math.max(0, Math.round((Date.now() - recv) / 1000));
      return envelope(key, market, { ok: true, data, receivedAt: recv, ageS, stale: ageS * 1000 > maxAge, state: ageS * 1000 > maxAge ? 'stale' : 'ok' });
    } catch (e) {
      const n = (this.fails[ck] = (this.fails[ck] || 0) + 1); this.nextAt[ck] = Date.now() + this.backoffMs(n - 1);
      return this.fromCache(key, market, ck, n >= 3 ? 'error' : 'waking');
    } finally { clearTimeout(to); }
  }
  fromCache(key, market, ck, state) {
    const lg = this.lastGood(ck);
    return envelope(key, market, lg ? { ok: true, data: lg.data, receivedAt: lg.t, ageS: Math.round((Date.now() - lg.t) / 1000), stale: true, state } : { state });
  }
}


/* ---------------- Intel news feed (owner, 6 Dec 06:21) ----------------
 * Later wiring:
 *   1. RelaySource.read('socialSignals') → GET /council/social-signals (via feed.py, no token in the browser)
 *   2. normalizeIntelNews() maps the live document to {id,source,source_name,ts,symbols,url,title_orig,orig_lang,title_ar,importance}
 *   3. TRANSLATE_INTEL.path is the future translation step that fills title_ar when the source is not Arabic.
 *      Path not decided yet; demo items already carry title_ar.
 *   4. INTEL_IMPORTANCE: later G + Grok/xAI set item.importance to 'critical' | 'high' | 'normal'.
 *      Path not decided yet. Missing/invalid values fall back to 'normal'. Demo values are labelled demo. */
export const TRANSLATE_INTEL = Object.freeze({ path: null, status: 'not_wired' });
export const INTEL_IMPORTANCE = Object.freeze({
  levels: ['critical', 'high', 'normal'],
  by: ['g', 'grok'],
  path: null,
  status: 'not_wired',
});
export function normalizeImportance(v) {
  const x = String(v || '').toLowerCase();
  return INTEL_IMPORTANCE.levels.includes(x) ? x : 'normal';
}
export function normalizeIntelNews(doc) {
  if (!doc) return [];
  const items = doc.items || doc.feed || doc.posts || [];
  return items.map(it => Object.freeze({
    id: String(it.id || it.msg_id || ''),
    source: it.source || it.platform || '',
    source_name: it.source_name || it.caller || it.author || '',
    ts: it.ts || it.created_at || it.time || null,
    symbols: Array.isArray(it.symbols) ? it.symbols : (it.symbol ? [it.symbol] : (it.coin ? [it.coin] : [])),
    url: it.url || it.link || null,
    title_ar: it.title_ar || it.headline_ar || it.text_ar || null,
    title_orig: it.title_orig || it.title || it.text || it.headline || '',
    orig_lang: it.orig_lang || it.lang || 'en',
    observe_only: doc.observe_only !== false,
    importance: normalizeImportance(it.importance),
    importance_demo: it.importance_demo === true || !it.importance_by,
    importance_by: it.importance_by || null,
  }));
}

/* ---------------- Public adapter ---------------- */
export function createAdapter({ mode = 'demo', feedBase } = {}) {
  const src = mode === 'relay' ? new RelaySource({ feedBase, enabled: false }) : new DemoSource();
  const api = {
    mode: src.kind,
    /** read(key, market) -> Promise<Envelope>. READ ONLY. */
    read: (key, market = 'crypto') => src.read(key, market),
    /** Gates are display-only; there is deliberately no setter. */
    /** Repo library index. Demo → staging snapshot; relay mode → not wired until REPO.indexPath exists. */
    repoIndex: () => (src.kind === 'demo' ? Object.freeze({ key: 'repoIndex', ok: true, demo: true, state: 'ok', data: REPO_INDEX_DEMO }) : Object.freeze({ key: 'repoIndex', ok: false, demo: false, state: 'not_wired', data: null })),
    /** Which agents are connected to the repo. No source yet → null per agent («لا توجد بيانات»). */
    repoAccess: (ids = []) => Object.freeze({ key: 'repoAccess', ok: false, state: 'not_wired', data: Object.fromEntries(ids.map(i => [i, null])) }),
    /** Intel / social-signals news, already normalized. Demo → intel_feed; live → not wired until the feed is on. Translation hook: TRANSLATE_INTEL.path (null). */
    async intelNews(market = 'crypto') {
      const key = market === 'stocks' ? 'intel' : 'socialSignals';
      const env = await src.read(key, market);
      const items = normalizeIntelNews(env.data);
      return Object.freeze({ ...env, data: items, translate: TRANSLATE_INTEL, importance: INTEL_IMPORTANCE });
    },
    gates: (market = 'crypto') => GATES[market],
    engineModes: (market = 'crypto') => ENGINE_MODES[market],
    endpointsFor: (market, route) => ((PAGE_ENDPOINTS[market] || {})[route] || []).map(k => ({ key: k, ...ENDPOINTS[market][k] })),
    /** «اختبار الربط»: checks each endpoint through the active source. Demo → not wired. */
    async selfTest(market = 'crypto') {
      const keys = Object.keys(ENDPOINTS[market]); const relay = new RelaySource({ enabled: false });
      const out = [];
      for (const k of keys) { const e = await relay.read(k, market); out.push({ key: k, path: ENDPOINTS[market][k].path, state: e.state }); }
      return out;
    },
  };
  return Object.freeze(api);
}
