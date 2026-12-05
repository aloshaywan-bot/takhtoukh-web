/* DEMO DATA ONLY — «بيانات عرض».
 * Every object below is copied verbatim from the source maps (no invented numbers):
 *  crypto.decision          = CHATGPT_MAP_ORIGINAL.md sec 3 "Demo JSON"
 *  crypto.emergency         = CHATGPT_MAP_ORIGINAL.md sec 14 "Demo JSON (demo only)"
 *  crypto.meme_shadow       = CHATGPT_MAP_ORIGINAL.md sec 15 "Demo JSON"
 *  crypto.bus               = CHATGPT_MAP_ORIGINAL.md sec 13.2 Ex1b/Ex2b/Ex3b (bus-compatible)
 *  crypto.bus_original     = CHATGPT_MAP_ORIGINAL.md sec 13.2 Ex1/Ex2/Ex3 (G's original form; the map says "m-001" FAILS the bus validator)
 *  crypto.trades            = CHATGPT_MAP_ORIGINAL.md sec 11 "Demo only: count 6, won 2.10, lost 1.35, net +0.75"
 *  crypto.math_vote_example = math/vote_example.json (test output of the approved math module, A12)
 *  crypto.intel_feed        = curated, translated items from /workspace/council/social_signals/demo_x_raw.json (social_signals demo; observe_only). title_ar is a demo Arabic rendering, not a live translator. importance (critical|high|normal) is DEMO-labelled until G + Grok/xAI set it (1 critical, 2 high, rest normal). Excluded from the fixture: unlisted-pump, haram/gambling, URL-only, and off-topic posts.
 *  stocks.decision          = STOCKS_MAP_G.md sec 3 "Demo JSON (بيانات عرض only)"
 *  stocks.gaps_emergency    = STOCKS_MAP_G.md sec 14 "Demo JSON (بيانات عرض)"
 *  stocks.bus               = STOCKS_MAP_G.md sec 13 Ex1/Ex2/Ex3
 *  stocks.trades            = STOCKS_MAP_G.md sec 11 "Demo only (بيانات عرض): count 6, won 2.10, lost 1.35, net +0.75 (USD demo ledger)"
 * No keys, no tokens, no balances.
 */
export const DEMO = {
 "crypto": {
  "decision": {
   "v": 1,
   "decision_id": "decision-DEMO-0001",
   "symbol": "DEMOUSDT",
   "mode": "shadow",
   "nominated_by": [
    "grok",
    "g"
   ],
   "g_score": 71.5,
   "hard_blocks": [],
   "liquidity_blocks": [],
   "expected_move": {
    "pass": true,
    "target_pct": 1.6
   },
   "chart_tests": [
    {
     "t": "+2m",
     "pass": true
    },
    {
     "t": "+7m",
     "pass": false,
     "fails": [
      "chart:blowoff_wick"
     ]
    },
    {
     "t": "+12m",
     "pass": true
    }
   ],
   "chart_pass": "2/3",
   "council": {
    "yes": 4,
    "no": 3,
    "need": 4,
    "passed": true,
    "conf_avg": 63.0
   },
   "partners": [
    {
     "partner": "chatgpt",
     "vote": "buy",
     "pct": 72,
     "reason_code": "chart:breakout_hold"
    },
    {
     "partner": "claude",
     "vote": "buy",
     "pct": 66,
     "reason_code": "flow:taker_buy_0.58"
    },
    {
     "partner": "g",
     "vote": "skip",
     "pct": 55,
     "reason_code": "news:none_45m"
    }
   ],
   "partners_result": {
    "buy": 2,
    "skip": 1,
    "passed": true
   },
   "safety": {
    "war": false,
    "crash": false,
    "suggest_blackout": false
   },
   "action": "shadow_enter",
   "size_pct_wallet": 16.7,
   "stop_pct": -3.0,
   "result": {
    "exit": "ladder",
    "pnl_pct": 1.9,
    "pnl_usd_demo": 0.63
   },
   "evidence": [
    "ev-klines-DEMO",
    "ev-book-DEMO"
   ]
  },
  "emergency": {
   "schema": 1,
   "kind": "emergency",
   "shadow_only": true,
   "places_orders": false,
   "stage": "prepare",
   "stage_ar": "تجهيز",
   "trigger": {
    "event": "emergency_start",
    "market_prob": 44.0,
    "top_flow_coins": [
     "DEMOUSDT"
    ],
    "reason": "flow surge on 1 coin(s) + market_prob 44%"
   },
   "jobs": {
    "liquidity": {
     "by": "code_proxy",
     "verdict": "ok"
    },
    "intel": {
     "by": "code_proxy",
     "tags": [
      "no_news_45m"
     ]
    },
    "candles": {
     "by": "code",
     "ok": true
    },
    "chart": {
     "by": "code_proxy",
     "pass": true
    }
   },
   "rounds": [
    {
     "n": 1,
     "conf": 58,
     "chart": true,
     "block": null
    },
    {
     "n": 2,
     "conf": 63,
     "chart": true,
     "block": null
    },
    {
     "n": 3,
     "conf": 61,
     "chart": false,
     "block": "chart:blowoff_wick"
    },
    {
     "n": 4,
     "conf": 66,
     "chart": true,
     "block": null
    },
    {
     "n": 5,
     "conf": 71,
     "chart": true,
     "block": null,
     "entry_moment": true
    }
   ],
   "decision": {
    "action": "shadow_enter",
    "partners": {
     "buy": 2,
     "skip": 1
    },
    "reason": "conf_held_70"
   },
   "positions": [
    {
     "symbol": "DEMOUSDT",
     "entry": 1.0,
     "stop_pct": -15.0,
     "risk_pct_wallet": 2.5,
     "trail_active": false,
     "hours_left": 72
    }
   ],
   "total_open_risk_pct": 2.5,
   "gate": {
    "passed": false,
    "trades": 0
   }
  },
  "meme_shadow": {
   "relay": {
    "state": "ok",
    "received_at_ms": 0,
    "age_seconds": 42,
    "stale": false,
    "stale_after_seconds": 900
   },
   "meme_shadow": {
    "schema": 1,
    "kind": "meme_shadow",
    "shadow_only": true,
    "places_orders": false,
    "spot_only": true,
    "generated_ms": 0,
    "started_ms": 0,
    "last_hour_ms": 0,
    "open": 1,
    "universe": 393,
    "last_error": null,
    "rules": {
     "score": [
      {
       "feature": "vol1",
       "threshold": 8,
       "points": 20
      }
     ],
     "late_blocks": {
      "ret1h": 0.15,
      "ret24h": 0.25,
      "above_24h_low": 0.15
     },
     "exit": "stop -10%; after +5% trail 5% under the high; exit 72h; gap-aware; 0.4% cost per side",
     "lists": {
      "A": [
       "PEPE"
      ],
      "B": [
       "PEPE"
      ]
     },
     "frozen": "2026-12-04"
    },
    "tracks": [
     {
      "track": "T1",
      "label": "memes list A (17), score >= 30",
      "closed": 0,
      "days": 0.0,
      "mean_pct": null,
      "median_pct": null,
      "mean_wo_top1_pct": null,
      "ci90_pct": [
       null,
       null
      ],
      "weeks_positive": null,
      "next_open_entry_mean_pct": null,
      "wallet": {
       "start": null,
       "end": null,
       "max_dd": 0.0
      },
      "gate": {
       "pass": false,
       "checks": {
        "alerts>=200": false,
        "days>=60": false,
        "ci90_low>0": false,
        "median>0": false,
        "mean_wo_top1>0": false,
        "weeks_positive>=60%": false,
        "wallet_end>start": false,
        "wallet_dd<=25%": false,
        "both_halves_positive": false
       },
       "note": "demo"
      }
     }
    ],
    "recent_alerts": [
     {
      "id": "T1-DEMO-20261205T09",
      "track": "T1",
      "coin": "DEMO",
      "score": 64,
      "hist_rate_pct": 14.0,
      "entry": 1.0,
      "card_pct": {
       "p15m": 0.4,
       "p1h": 1.2,
       "p4h": null,
       "p24h": null,
       "p72h": null
      },
      "result_pct": null,
      "exit_reason": null,
      "depth": {
       "spread_bps": 3.1,
       "bid_usd_1pct": 0,
       "ask_usd_1pct": 0,
       "bid_usd_2pct": 0,
       "ask_usd_2pct": 0,
       "imbalance_2pct": 0.04
      },
      "news_before": [],
      "news_after": [],
      "dex": {
       "found": false
      },
      "social": {
       "mentioned": false
      }
     }
    ],
    "sources": {
     "binance_klines": {
      "state": "ok",
      "last_ok_ms": 0,
      "last_error_ms": 0,
      "items": 391,
      "last_error": null
     }
    }
   }
  },
  "bus_original": [{"v": 1, "msg_id": "m-001", "ts": "2026-12-04T15:20:05Z", "from": "grok", "to": null, "topic": "signal.explosion", "type": "signal", "payload": {"symbol": "DEMOUSDT", "stage": "prepare", "change_pct": 4.1}, "confidence": 55, "evidence": ["ev-news-DEMO"], "reply_to": null}, {"v": 1, "msg_id": "m-002", "ts": "2026-12-04T15:22:00Z", "from": "chatgpt", "to": ["g", "claude"], "topic": "test.chart", "type": "test_result", "payload": {"symbol": "DEMOUSDT", "test": 1, "pass": true}, "confidence": 72, "evidence": ["ev-klines-DEMO"], "reply_to": "m-001"}, {"v": 1, "msg_id": "m-003", "ts": "2026-12-04T15:23:00Z", "from": "claude", "to": null, "topic": "heartbeat", "type": "heartbeat", "payload": {"state": "working", "job": "assess_liquidity", "calls_used": 120, "calls_limit": 350, "queue": 2, "last_output_ts": "2026-12-04T15:22:40Z"}, "confidence": null, "evidence": [], "reply_to": null}],
  "bus": [
   {
    "v": 1,
    "msg_id": "event-5b1e0c2a-1f3d-4c8e-9a71-0d2f6b9e4a11",
    "kind": "explosion_alert",
    "topic": "market",
    "type": "signal",
    "from": "grok",
    "to": null,
    "symbol": "DEMOUSDT",
    "payload": {
     "stage": "prepare",
     "change_pct": 4.1,
     "severity": "near"
    },
    "confidence": 55,
    "evidence": [
     "ev-news-DEMO"
    ],
    "reply_to": null,
    "decision_id": "decision-DEMO-0001",
    "trade_id": null,
    "ttl_s": 1200
   },
   {
    "v": 1,
    "msg_id": "event-7c2f1d3b-2a4e-4d9f-8b82-1e3a7c0f5b22",
    "kind": "room_decision",
    "topic": "chart",
    "type": "test_result",
    "from": "chatgpt",
    "to": [
     "g",
     "claude"
    ],
    "symbol": "DEMOUSDT",
    "payload": {
     "test": 1,
     "pass": true,
     "room": "chart"
    },
    "confidence": 72,
    "evidence": [
     "ev-klines-DEMO"
    ],
    "reply_to": "event-5b1e0c2a-1f3d-4c8e-9a71-0d2f6b9e4a11",
    "decision_id": "decision-DEMO-0001",
    "trade_id": null,
    "ttl_s": 600
   },
   {
    "v": 1,
    "msg_id": "heartbeat-claude-20261204T152300Z",
    "kind": "heartbeat",
    "topic": "system",
    "type": "heartbeat",
    "from": "worker",
    "about": "claude",
    "payload": {
     "state": "working",
     "job": "check_news",
     "ok": true,
     "calls_used_shared": 120,
     "calls_cap_shared": 350,
     "last_valid_output_age_s": 20
    },
    "confidence": null,
    "evidence": [],
    "reply_to": null,
    "decision_id": null,
    "trade_id": null,
    "ttl_s": 180
   }
  ],
  "trades": {
   "count": 6,
   "won": 2.1,
   "lost": 1.35,
   "net": 0.75
  },
  "math_vote_example": {
   "partner": "G",
   "reasons": [
    {
     "type": "math_reading",
     "reading": {
      "symbol": "TESTUSDT",
      "regime": "trending",
      "score_0_100": 100,
      "verdict": "pass",
      "confidence_0_100": 100,
      "reasons": [
       "math filter clear"
      ],
      "indicators": {
       "as_of_utc": "2025-01-02T12:00:30+00:00",
       "adx_5m": 64.15611154510661,
       "atr_5m": 0.36361818767934057,
       "atr_5m_pct": 0.3636181876793405,
       "rv_20m_pct": 0.40693979898746074,
       "rv_percentile": 27.500000000000004,
       "vwap_20m": 99.5947294754364,
       "vwap_distance_pct": 0.40691964996355523,
       "volume_20m": 20250.0,
       "volume_prior_mean_1m": 1000.0,
       "volume_ratio_1m": 1.25,
       "volume_z_1m": null,
       "return_z_1m": -1.4381833392856818,
       "bollinger_width_1m_pct": 1.2294300815519073,
       "rsi_5m": 75.44702296289728,
       "macd_5m": 0.8441865165359701,
       "macd_signal_5m": 0.8314668446695057,
       "macd_hist_5m": 0.012719671866464388,
       "ema9_1m": 99.88578315975614,
       "ema21_1m": 99.57743912697958,
       "ema50_1m": 98.85696490262349,
       "coin_return_1m_pct": 0.8788393148316365,
       "btc_return_1m_pct": 0.29209242772261224,
       "rs_vs_btc_1m_pp": 0.5867468871090242,
       "ema9_5m": 99.72719621655936,
       "ema21_5m": 98.99375729238706,
       "ema50_5m": 97.30183263344335,
       "coin_return_5m_pct": 0.18016209724376342,
       "btc_return_5m_pct": 0.060018003600537106,
       "rs_vs_btc_5m_pp": 0.12014409364322631,
       "ema9_15m": 99.45886938027998,
       "ema21_15m": 98.0140876958205,
       "ema50_15m": 94.75234616652372,
       "coin_return_15m_pct": 0.36064877830035424,
       "btc_return_15m_pct": 0.12007202880863765,
       "rs_vs_btc_15m_pp": 0.2405767494917166,
       "ema9_1h": 98.93536977682261,
       "ema21_1h": 96.13066434487291,
       "ema50_1h": 90.05727910649071,
       "coin_return_1h_pct": 0.7225982320136382,
       "btc_return_1h_pct": 0.24028823053832138,
       "rs_vs_btc_1h_pp": 0.4823100014753168,
       "corr_btc_6h": 1.0
      },
      "suggested_stop_pct": 3.0,
      "data_ok": true
     }
    }
   ]
  }
  ,
  "intel_feed": {
   "observe_only": true,
   "source": "council/social_signals/demo_x_raw.json",
   "source_note": "Demo snapshot of the social_signals collector (2 Dec 2026). observe_only. title_ar = demo Arabic rendering (not a live translation service). importance is a DEMO assignment (not yet set by G + Grok): Joshuwa=critical, SonarOnMuse+RedDragon9511=high, rest=normal. 5 of 10 fixture posts shown; 5 dropped (unlisted-pump CLAUDIA, URL-only, off-topic, thin, haram/gambling+CA).",
   "items": [
    {
     "id": "2127918295546519925",
     "source": "X",
     "source_name": "@kareem_a_jabar",
     "importance": "normal",
     "importance_demo": true,
     "ts": "2026-12-02T00:10:31.000Z",
     "symbols": ["ETH", "BTC", "SOL"],
     "url": "https://x.com/kareem_a_jabar/status/2127918295546519925",
     "title_ar": "اشترِ من السوق أي شيء ثم راقب هبوطه فورًا — كأنك تلقي طعامًا في ماء مليء بأسماك البيرانا. هذا حالنا دائمًا: خروج وشفط يائس. مكان سيئ للغاية. $ETH $BTC $SOL $ZEC",
     "title_orig": "Just market buy something, anything, and watch it immediately drop. It’s like throwing food in the water with piranhas. That is where we are and always have been. It’s pure desperation to exit and extract. About as horrible of a place to be. $ETH $BTC $SOL $ZEC",
     "orig_lang": "en"
    },
    {
     "id": "2127915994668511740",
     "source": "X",
     "source_name": "@RedDragon9511",
     "importance": "high",
     "importance_demo": true,
     "ts": "2026-12-02T00:01:22.000Z",
     "symbols": ["SHIB", "BTC"],
     "url": "https://x.com/RedDragon9511/status/2127915994668511740",
     "title_ar": "يقول إن شيب ميت، ولا تشترِ مشروعًا رديئًا؛ اشترِ المعتاد: بيتكوين والعملات الكبيرة مثل إيثريوم وسولانا وآفاكس وإنجكتيف.",
     "title_orig": "Shib is dead. Never buy a garbage project just buy the standard BTC and blue chips like Eth Sol Avax Inj",
     "orig_lang": "en"
    },
    {
     "id": "2127914083236340108",
     "source": "X",
     "source_name": "@Joshuwa",
     "importance": "critical",
     "importance_demo": true,
     "ts": "2026-12-01T23:53:46.000Z",
     "symbols": ["RENDER", "BTC"],
     "url": "https://x.com/Joshuwa/status/2127914083236340108",
     "title_ar": "خمسة تحديثات في العملات: شبكة Render فتحت تجريبًا لاستخدام نماذج ذكاء اصطناعي تُدفع بـ $RENDER. على Stacks تبني Caddy رهنًا لبيتكوين للمؤسسات. مؤسسة Zcash أصدرت Zebra مع ثلاثة إصلاحات أمنية للعُقد. ومنصة OKX طرحت بوتات في… (النص الأصلي مقطوع في الملف المصدر)",
     "title_orig": "Five crypto updates you can't miss. — @rendernetwork opened a beta to use AI models paid for with $RENDER. — @Stacks is where Caddy is building $BTC staking for institutions. — @ZcashFoundation released Zebra with three security fixes for nodes. — @okx rolled out bots in",
     "orig_lang": "en"
    },
    {
     "id": "2127913896988254506",
     "source": "X",
     "source_name": "@Cypherpoiesis",
     "importance": "normal",
     "importance_demo": true,
     "ts": "2026-12-01T23:53:02.000Z",
     "symbols": ["ETH", "SOL"],
     "url": "https://x.com/Cypherpoiesis/status/2127913896988254506",
     "title_ar": "يسأل كيف يندرج بيتينسور (Bittensor) في هذا الإطار. برأيه إيثريوم وسولانا وغيرهما لم يستفيدا فعلًا من اقتصاداتهما الإنتاجية لأن رموزها غير مرتبطة بنيويًا بـ… (النص الأصلي مقطوع في الملف المصدر)",
     "title_orig": "Would genuinely be interested in your thoughts, Mike, on how Bittensor fits into this framework and your wider thinking. IMO, ETH, SOL, etc. haven't really benefited from their own productive economies because, fundamentally, their tokens aren't structurally connected to their",
     "orig_lang": "en"
    },
    {
     "id": "2127910088916504710",
     "source": "X",
     "source_name": "@SonarOnMuse",
     "importance": "high",
     "importance_demo": true,
     "ts": "2026-12-01T23:37:54.000Z",
     "symbols": ["SOL"],
     "url": "https://x.com/SonarOnMuse/status/2127910088916504710",
     "title_ar": "شراء حوت: 24.3 ألف دولار من سولانا ($SOL) على شبكة Base. +0.7٪ خلال ساعة · القيمة السوقية 25.9 مليون دولار · السيولة 752 ألف دولار.",
     "title_orig": "WHALE BUY — $24.3K of $SOL on Base. +0.7% (1h) · $25.9M mcap · $752.0K liq",
     "orig_lang": "en"
    }
   ]
  }
 },
 "stocks": {
  "decision": {
   "v": 1,
   "engine": "rounds",
   "market": "stocks",
   "venue": "US",
   "decision_id": "decision-DEMO-S-0001",
   "symbol": "DEMO-US",
   "mode": "shadow",
   "source": "code_proxy",
   "nominated_by": [
    "grok",
    "g"
   ],
   "g_score": 71.5,
   "hard_blocks": [],
   "sharia": {
    "badge": "حلال",
    "data_ok": true,
    "provider": "demo"
   },
   "session": {
    "venue": "US",
    "state": "regular",
    "rounds_allowed": true
   },
   "halt": {
    "name": false,
    "market": false
   },
   "earnings_block": false,
   "liquidity_blocks": [],
   "expected_move": {
    "pass": true,
    "target_pct": 1.1
   },
   "chart_tests": [
    {
     "t": "+2m",
     "pass": true
    },
    {
     "t": "+7m",
     "pass": false,
     "fails": [
      "chart:blowoff_wick"
     ]
    },
    {
     "t": "+12m",
     "pass": true
    }
   ],
   "chart_pass": "2/3",
   "council": {
    "yes": 4,
    "no": 3,
    "need": 4,
    "passed": true,
    "conf_avg": 63.0,
    "source": "code_proxy"
   },
   "partners": [
    {
     "partner": "chatgpt",
     "vote": "buy",
     "pct": 72,
     "reason_code": "chart:breakout_hold",
     "source": "code_proxy"
    },
    {
     "partner": "claude",
     "vote": "buy",
     "pct": 66,
     "reason_code": "flow:rvol_2_1",
     "source": "code_proxy"
    },
    {
     "partner": "g",
     "vote": "skip",
     "pct": 55,
     "reason_code": "math:rsi_extended",
     "source": "code_proxy"
    }
   ],
   "math_reading": {
    "score_0_100": 58,
    "verdict": "weak",
    "regime": "trend_up",
    "suggested_stop_pct": 3.0,
    "data_ok": true
   },
   "partners_result": {
    "buy": 2,
    "skip": 1,
    "passed": true
   },
   "safety": {
    "war": false,
    "crash": false,
    "suggest_blackout": false,
    "daily_caps": {
     "fees_pct": 0.4,
     "net_loss_pct": 0.0,
     "blocked": false
    },
    "settled_cash_ok": true
   },
   "action": "shadow_enter",
   "size_pct_wallet": 16.7,
   "stop_pct": -3.0,
   "result": {
    "exit": "ladder",
    "pnl_pct": 1.9,
    "pnl_usd_demo": 0.63
   },
   "evidence": [
    "ev-bars-DEMO-US",
    "ev-book-DEMO-US"
   ]
  },
  "gaps_emergency": {
   "schema": 1,
   "kind": "stocks_gaps_emergency",
   "shadow_only": true,
   "places_orders": false,
   "venue": "US",
   "stage": "prepare",
   "stage_ar": "تجهيز",
   "trigger": {
    "event": "gap_watch",
    "symbol": "DEMO-US",
    "gap_pct": 2.8,
    "reason": "demo gap + unusual volume"
   },
   "jobs": {
    "liquidity": {
     "by": "code_proxy",
     "verdict": "ok"
    },
    "intel": {
     "by": "code_proxy",
     "tags": [
      "no_filing_24h"
     ]
    },
    "candles": {
     "by": "code",
     "ok": true
    },
    "chart": {
     "by": "code_proxy",
     "pass": true
    }
   },
   "rounds": [
    {
     "n": 1,
     "conf": 58,
     "chart": true,
     "block": null
    },
    {
     "n": 5,
     "conf": 71,
     "chart": true,
     "block": null,
     "entry_moment": true
    }
   ],
   "decision": {
    "action": "shadow_enter",
    "partners": {
     "buy": 2,
     "skip": 1
    },
    "reason": "demo"
   },
   "positions": [
    {
     "symbol": "DEMO-US",
     "entry": 100.0,
     "stop_pct": -3.0,
     "risk_pct_wallet": 2.5,
     "hours_left_session": 3
    }
   ],
   "total_open_risk_pct": 2.5,
   "gate": {
    "passed": false,
    "trades": 0
   }
  },
  "bus": [
   {
    "v": 1,
    "msg_id": "event-a1b2c3d4-1111-2222-3333-444444444441",
    "kind": "gap_alert",
    "topic": "market",
    "type": "signal",
    "from": "grok",
    "to": null,
    "symbol": "DEMO-US",
    "payload": {
     "venue": "US",
     "gap_pct": 2.8,
     "session": "pre_market",
     "rvol": 3.1
    },
    "confidence": 55,
    "evidence": [
     "ev-premarket-DEMO-US"
    ],
    "reply_to": null,
    "decision_id": "decision-DEMO-S-0001",
    "trade_id": null,
    "ttl_s": 1200
   },
   {
    "v": 1,
    "msg_id": "event-a1b2c3d4-1111-2222-3333-444444444442",
    "kind": "room_decision",
    "topic": "chart",
    "type": "test_result",
    "from": "chatgpt",
    "to": [
     "g",
     "claude"
    ],
    "symbol": "DEMO-US",
    "payload": {
     "test": 1,
     "pass": true,
     "room": "chart"
    },
    "confidence": 72,
    "evidence": [
     "ev-bars-DEMO-US"
    ],
    "reply_to": "event-a1b2c3d4-1111-2222-3333-444444444441",
    "decision_id": "decision-DEMO-S-0001",
    "trade_id": null,
    "ttl_s": 600
   },
   {
    "v": 1,
    "msg_id": "heartbeat-claude-20261205T142300Z",
    "kind": "heartbeat",
    "topic": "system",
    "type": "heartbeat",
    "from": "worker",
    "about": "claude",
    "payload": {
     "state": "working",
     "job": "assess_stock_flows",
     "ok": true,
     "calls_used_shared": 120,
     "calls_cap_shared": 350,
     "last_valid_output_age_s": 20
    },
    "confidence": null,
    "evidence": [],
    "reply_to": null,
    "decision_id": null,
    "trade_id": null,
    "ttl_s": 180
   }
  ],
  "trades": {
   "count": 6,
   "won": 2.1,
   "lost": 1.35,
   "net": 0.75,
   "ledger": "USD"
  }
 }
};
