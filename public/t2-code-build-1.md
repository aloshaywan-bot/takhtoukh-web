# بناء طريقة اختيار العملات
# تختوخ 2 كود بناء 1 — Takhtoukh 2 Code Build 1
# Saved 2026-12-07 15:33 Asia/Riyadh — pipeline pseudocode, rules 1–14 as agreed on the 7 Dec call.

```python
# TAKHTOUKH ROUND PIPELINE — PSEUDOCODE (rules 1–14)
# MODE = SIMULATION ONLY | LIVE_TRADING = LOCKED | RENDER = NO CHANGES
# Orchestrator = MOTHERBOARD (MMB). MMB routes, records, notifies. It never places orders.

CONFIG:
    TABLE_SLOTS        = 6
    SCAN_MAX_PAIRS     = 30
    MIN_VOLUME_24H     = 20_000_000      # USDT
    MAX_SPREAD_PCT     = 0.10
    MAX_RISE_24H_PCT   = 30
    MAX_DROP_24H_PCT   = 15
    MIN_TRADES_24H     = 10_000
    SCORERS            = [ChatGPT:candles, Claude:flows, Gemini:order_book, G:math]
    WEIGHT_EACH        = 0.25
    THRESHOLD          = 60              # adjustable, compared BEFORE rounding
    A16_THRESHOLD      = 60
    ROUND_MINUTES      = 20              # starts at :00 / :20 / :40
    TEST_TIMES         = [+2, +7, +12]   # minutes after round start
    TESTS_NEEDED       = 2               # out of 3
    LADDER_STEP        = config          # reported after build
    LADDER_FIRST_EXIT  = config          # reported after build
    TZ                 = "Asia/Riyadh"
    WEEK_START         = SUNDAY          # adjustable

# ---------- STEP 1 ----------
def run_cycle(needed = TABLE_SLOTS):
    pairs = RNM.scan()                                   # MMB -> RNM

# ---------- STEP 2 ----------
def RNM.scan():
    universe = binance_spot_pairs(quote="USDT")
    universe = exclude(universe, stablecoins, leveraged_tokens)
    market_ref = "BTCUSDT"                              # market state reference
    ranked = threecommas_pairs_first(universe) + rest_with_volume(>= MIN_VOLUME_24H)
    return sort_by_volume_24h(ranked)[:SCAN_MAX_PAIRS]  # RNM -> MMB

# ---------- STEP 3 ----------
    nominees, rejected = DeepSeek.select(pairs, count=needed)   # MMB -> DeepSeek

# ---------- STEP 4 ----------
def DeepSeek.select(pairs, count):
    for p in pairs:
        if no_data(p):                         reject(p, "no data")
        elif p.volume_24h < MIN_VOLUME_24H:    reject(p, "volume < 20M")
        elif p.spread_pct > MAX_SPREAD_PCT:    reject(p, "spread > 0.10%")
        elif p.change_24h > +MAX_RISE_24H_PCT: reject(p, "rise > 30%")
        elif p.change_24h < -MAX_DROP_24H_PCT: reject(p, "drop > 15%")
        elif p.trades_24h < MIN_TRADES_24H:    reject(p, "trades < 10k")
    ok = sort(passed, key = net_expected_value_after(fees, spread, slippage),
              tiebreak = highest_volume)
    picks = ok[:count]                          # 6 first batch, else empty slots only
    attach_reasons(picks)
    code_recheck_rules(picks)                   # code re-checks DeepSeek itself

# ---------- STEP 5 ----------
    return picks, rejected_with_reasons         # DeepSeek -> MMB

# ---------- STEP 6 ----------
    snapshot_time = now()
    reports = parallel([ S.score(coin, snapshot_time) for S in SCORERS ])  # MMB -> 4

# ---------- STEP 7 ----------
def Scorer.score(coin, snapshot_time):
    return { score: 0..100, measurements, reason, source, data_time, status }

# ---------- STEP 8 ----------
def aggregate(reports):
    if any_missing(reports): return status("فحص غير مكتمل")
    s = 0.25*Gemini + 0.25*Claude + 0.25*ChatGPT + 0.25*G
    if s >= THRESHOLD (unrounded) and A16(chart, flows, G) >= A16_THRESHOLD:
        return QUALIFIED
    return NOT_QUALIFIED

# ---------- STEP 9 ----------
    RoundEngine.receive(qualified)              # MMB -> round engine
    empty = TABLE_SLOTS - RoundEngine.filled_slots()
    if empty > 0:
        log("بانتظار مرشحين" if nothing_left else "refill")
        run_cycle(needed = empty)               # restart from STEP 1

# ---------- STEP 10 ----------
def RoundEngine.run_tests(coin):
    passes = 0
    for t in TEST_TIMES:                        # +2, +7, +12
        c1 = close_5m > EMA21_5m
        c2 = EMA20_1h not falling vs 3 candles earlier
        c3 = price <= EMA20_1h * 1.06
        c4 = price >= support_24h
        c5 = upper_wick < 0.60 * candle_range
        if all(c1..c5): passes += 1
    if passes >= TESTS_NEEDED: confirm(coin)
    else: MMB.log_reason(coin)

# ---------- STEP 11 ----------
def RoundEngine.close_round():                  # at minute 20
    for coin in table:
        if still_rising(coin):                  # still in profit, price rising
            remove_from_table_count(coin)       # stays open on ladder
            continue
        result = close(coin)
        MMB.record(result)
    run_cycle(needed = empty_slots)             # replacements from STEP 1
    # next round preparation starts ONLY after this round fully ends

# ---------- STEP 12 ----------
def at_midnight_riyadh():
    day = close_day()
    add_to(week, day); add_to(month, day)
    if week_completed: add_to(yearly, week)

# ---------- STEP 13 — LADDER FOR EVERY TABLE COIN ----------
def on_entry(coin):
    coin.exit = entry_price - LADDER_FIRST_EXIT
def on_price(coin, price):
    while price >= coin.next_step:
        coin.exit += LADDER_STEP                # raises only, never lowers
    if price <= coin.exit: exit_now(coin)

# ---------- STEP 14 — P&L BOARDS ----------
def record_result(coin):
    net = sim_exit - sim_entry - execution_costs
    label = "ناجحة" if net > 0 else "خاسرة" if net < 0 else "تعادل"
    LEDGER.save_once(key=(round_id, symbol),
        fields=[symbol, round_id, entry_time, exit_time, net_usdt, net_pct, label])
    # boards show confirmed closes only; late closes = pending

BOARDS (all computed from ONE ledger, each result counted once):
    "عملات اليوم": rows appended per round all day; a repeated coin gets a row per round
                   shows count, wins, losses, ties, total profit, total loss, net
    midnight:      day -> current week + current month; daily resets to 0; day archived
                   23:40 round counts to its start day; late result updates original day
    weekly:        starts Sunday 00:00 Riyadh (adjustable); complete -> save,
                   roll into yearly, open new week at 0
    monthly:       calendar month; new period on the 1st; ended month saved
    yearly "خسائر ونجاح عملات الجدول": adds each completed week;
                   cross-year week split by each round's start date
```
