# FELT — Poker Night

Multiplayer **Texas Hold'em** and **Blackjack** in the browser. Open the link, type a name, share the 4-letter room code. Play solo against bots (Beginner / Regular / Expert) or with friends; friends can take over a bot's seat, and a bot covers anyone who leaves. Chips only, no real money.

## Run locally
```
npm install
npm start          # http://localhost:3000
```

## Deploy (Render)
`render.yaml` is included: New → Blueprint → pick this repo, or New → Web Service with build `npm install`, start `npm start`. Rooms live in server memory (they reset when the free instance restarts).

## Layout
- `src/engine.js` – pure game engine (rules, side pots, evaluator, bots, blackjack). Runs in the browser.
- `src/ui.js`, `src/style.css` – the table, animations, 3D chips, personal table themes.
- `src/net.js` – realtime document store client (Socket.IO).
- `server/index.js` – Express + Socket.IO server: serves `public/`, holds room docs, pushes updates, write locks.
- `build.sh` – bundles `src/` into `public/index.html` (run after editing `src/`).
- `src/test.js`, `src/sim.js` – rules tests and 150-game soak test (`npm test`). `e2e/play.js` – multi-browser test against any URL.
- `docs/BUILD-SPEC.md` – full rebuild spec.
