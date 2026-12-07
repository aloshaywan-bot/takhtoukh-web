// T-187: Takhtoukh 2 nav order + verbatim Code Build 1 rules page (simulation, read-only).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
globalThis.__T2_NO_AUTOSTART__ = true;
globalThis.__A62_NO_AUTOSTART__ = true;
const M = await import('../public/js/t2-pages.js');
const ROOT = dirname(fileURLToPath(import.meta.url));
const ORIGINAL = '/workspace/تختوخ 2/قواعد اختيار العملات/Takhtoukh 2 Code Build 1.md';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

test('nav group 0 is Takhtoukh 2 and pages follow the agreed order', () => {
  const app = readFileSync(join(ROOT, '../public/js/app.js'), 'utf8');
  assert.match(app, /0:\s*\['تختوخ 2',\s*'TAKHTOUKH 2'\]/);
  const pc = readFileSync(join(ROOT, '../public/js/pages-crypto.js'), 'utf8');
  const order = [];
  for (const m of pc.matchAll(/(?:^|\n)\s*(?:'([^']+)'|([A-Za-z0-9_-]+)):\s*\{[^\n]*group:\s*0/g)) {
    order.push(m[1] || m[2]);
  }
  assert.deepEqual(order, [
    't2-rules', 't2-mmb', 't2-deepseek', 't2-scorers', 'pipeline',
    'today-coins', 'week-board', 'month-board', 'year-board', 't2-status',
  ]);
  // Home overview is a separate t2 section (renderHome in t2-pages.js), not injected into main's existing home.
  assert.doesNotMatch(pc, /data-a62-mount="home"/);
  assert.match(pc, /id="hero"/);
  assert.match(pc, /id="scene"/);
  const t2src = readFileSync(join(ROOT, '../public/js/t2-pages.js'), 'utf8');
  assert.match(t2src, /export function renderHome/);
  const idx = readFileSync(join(ROOT, '../public/index.html'), 'utf8');
  assert.match(idx, /js\/t2-pages\.js/);
  assert.match(idx, /css\/t2-layout\.css/);
  assert.doesNotMatch(idx, /DASHBOARD_TOKEN/);
});

test('rules page contains every non-empty line of Code Build 1 verbatim', () => {
  const original = readFileSync(ORIGINAL, 'utf8');
  assert.equal(M.CODE_BUILD_1, original);
  const copy = readFileSync(join(ROOT, '../public/t2-code-build-1.md'));
  assert.deepEqual(copy, readFileSync(ORIGINAL));
  const html = M.renderRules(original, null);
  const nonempty = original.split('\n').filter(line => line.trim() !== '');
  for (const line of nonempty) {
    assert.ok(html.includes(esc(line)), line);
  }
  assert.ok(html.includes('CONFIG'));
  assert.ok(html.includes('STEP 14'));
  assert.ok(original.includes('BOARDS'));
  assert.ok(html.includes('BOARDS'));
});

test('rules link status is pending until api/a62-spec answers; no invented statuses', () => {
  const original = readFileSync(ORIGINAL, 'utf8');
  const nlines = original.split('\n').length;
  const html = M.renderRules(original, null);
  assert.equal([...html.matchAll(/data-implemented="pending"/g)].length, nlines);
  assert.ok(html.includes(M.SPEC_PENDING_AR));
  assert.equal([...html.matchAll(/data-implemented="true"/g)].length, 0);
  assert.equal([...html.matchAll(/data-implemented="false"/g)].length, 0);
  assert.equal(M.parseSpec(null), null);
  assert.equal(M.parseSpec({ places_orders: true, lines: [{ line: 1, implemented: true, where: 'x.py:1' }] }), null);
  const hLocked = M.renderRules(original, { places_orders: true, lines: [{ line: 1, implemented: true, where: 'x.py:1' }] });
  assert.equal([...hLocked.matchAll(/data-implemented="true"/g)].length, 0);
  const spec = { available: true, places_orders: false, lines: [{ line: 5, implemented: true, where: 'a62_mmb.py:12' }, { line: 8, implemented: false, file: 'a62_mmb.py', file_line: 40 }] };
  const h2 = M.renderRules(original, spec);
  assert.match(h2, /data-t2-spec="5"[^>]*data-implemented="true"/);
  assert.ok(h2.includes('a62_mmb.py:12'));
  assert.match(h2, /data-t2-spec="8"[^>]*data-implemented="false"/);
  assert.ok(h2.includes('a62_mmb.py:40'));
  assert.match(h2, /data-t2-spec="6"[^>]*data-implemented="pending"/);
  assert.match(M.URLS.spec, /api\/a62-spec$/);
  const src = readFileSync(join(ROOT, '../public/js/t2-pages.js'), 'utf8');
  assert.ok(!/method:\s*['"]POST/i.test(src) && !/Authorization|api_key|headers:/i.test(src));
  assert.doesNotMatch(src, /DASHBOARD_TOKEN/);
  assert.doesNotMatch(src, /config\.js/);
  // local_proxy.py lives with the local engine checkout, not this static site repo
  const proxyPath = join(ROOT, '../tools/local_proxy.py');
  if (existsSync(proxyPath)) {
    const proxy = readFileSync(proxyPath, 'utf8');
    assert.match(proxy, /GET_MAP\["a62-spec"\]\s*=\s*"\/takhtoukh\/mmb\/a62-spec"/);
  }
});

test('home / status / motherboard render API values or empty, never invent data; no Grok scorer', () => {
  assert.match(M.renderHome(null, null), /الاتصال بالمحرك متعطل/);
  const v = { available: true, source: 'MMB', places_orders: false, mode: 'simulation', read_only: true, grid: ':00/:20/:40', now: '18:20', threshold: 60, a16_threshold: 60, scorers: ['chatgpt', 'claude', 'gemini', 'g'], current: { start: '18:20', seated: 1, table_size: 6, status: 'table_short', stall: 'MAX_BATCHES_4', stall_ar: 'MAX_BATCHES_4', batches: 4, max_batches: 4, candidates: [] } };
  const b = { available: true, source: 'MMB', places_orders: false, today: { day: '2026-12-07', summary: { count: 1, won: 0, lost: 1, tie: 0, total_profit_usdt: 0, total_loss_usdt: -0.213044, net_usdt: -0.213044 } } };
  const home = M.renderHome(v, b);
  assert.match(home, /18:20/);
  assert.match(home, /data-a62-seated/);
  assert.match(home, /simulation/);
  assert.match(home, /مقفول/);
  assert.match(home, /2026-12-07/);
  assert.match(home, /#t2-rules/);
  assert.ok(!/grok/i.test(home));
  const st = M.renderStatus(v, b);
  assert.match(st, /simulation/);
  assert.match(st, /مقفول/);
  const mmb = M.renderMmb(v);
  assert.match(mmb, /MMB/);
  assert.ok(!/grok/i.test(M.renderScorers(v)));
});
