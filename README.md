# takhtoukh-site

Public read-only Takhtoukh («تختوخ») website. Visual base: the approved Claude scene (`public/scene.html`).
Content: CHATGPT_MAP_ORIGINAL.md + OWNER_DECISIONS_2026-12-05.md (+ STOCKS_MAP_G.md, shadow only).

- Static files in `public/`, hosted as a free Render static site (`render.yaml`).
- Live data: the browser reads `/api/data` every 20 s. Render rewrites that path to the relay's public
  read-only round JSON (percentages only; no token, no balances). No other relay route is used.
- Sections without a live source show «غير مربوط بعد · قريبًا» and never show numbers.
- Nothing on this site can change a switch or send an order.
