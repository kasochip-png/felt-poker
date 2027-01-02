# 00 — FELT repo map (Phase 0)

Snapshot of `main` at `aaacccd` (5.42), Dec 18 2026. The prompt's legacy line numbers refer to an old single-file
`felt_poker.html`; this repo is modular, so every reference below is to the current `src/` and `server/` files.

## Runtime
- Node 22 (render.yaml pins `NODE_VERSION=22.12.0`), Express 4 + Socket.IO 4, `compression`, `pg`.
- One process: `npm start` → `server/index.js`. Render free plan, health check `/healthz`.
- Storage (`server/store.js`): Postgres when `DATABASE_URL` is set (tables `felt_players`, `felt_tokens`, `felt_kv`,
  `felt_escrow`, `felt_bugs`, `felt_mail`); otherwise a JSON file at `BANK_FILE` (default `data/bank.json`).
  No Redis. Room documents, presence, leases, lobby poses and all house-game rounds live in process memory.

## Build
`build.sh` concatenates `src/*.css` + `src/*.js` into **`public/index.html`** (~1.2 MB, committed) and splices the 3D
modules into **`public/casino.js`** (~0.8 MB, committed, content-hashed URL). Edit `src/`, then `npm run build`.

## Server (`server/`)
| File | Role |
|---|---|
| `index.js` | Express static + routes (`/healthz`, `/api/tables`, `/stats`, admin `/bugs`, `/signups.csv`), Socket.IO doc store (`get/set/cas/del/sub/acquire`), housekeeping, SIGTERM refund shutdown |
| `comp.js` (1.5k lines) | Accounts (`comp.signup/login/auth`), bank, competitive tables (`comp.move`, server-run), house games (`comp.slot/roulette/craps/war/reddog/tcp/lir/uth/paigow/pulltab/darts`), shop/gifts/pass, friends, lobby poses (`lobby.pos/act/watch`), fair-play device keys, test-only `test.grant` (env `FAIRPLAY_TEST=1`) |
| `games.js` | Baccarat, sic bo, video poker, keno, hi-lo, plinko, scratch, slots (`g.vslot`), horse race, **Blast Off crash** (`g.crash.*`) |
| `markets.js` | Chip Bank vault, stock market, sportsbook |
| `lounge.js` | 3D Chess Salon (boards, clocks, escrow, spectators) and the Give Me Money Please board (`beg.*` tips) |
| `live.js`, `xmas.js`, `mail.js`, `driver.js`, `names.js` | live goals/social, Santa drops, email list, casual-table bot driver, name filter |

Every money handler runs inside `withP(pid, …)` (per-player serial queue) and debits with `store.add(pid, -amt)` which
returns `null` when the bank is short.

## Client (`src/`)
- Engine (pure, shared with tests): `engine.js` (Hold'em, Blackjack, In-Between, evaluator, bots), `craps.js`, `games.js`,
  `markets.js`, `chess.js`, `shop.js`, `paigow.js`, `tcp.js`, `uth.js`, `letitride.js`, `pulltab.js`, `reddog.js`, `war.js`.
- 2D UI: `ui.js` (shell; `/*@COMP@*/` splices `comp-ui`, `casino-ui`, `games-ui`, `skill-ui`, `markets-ui`, `live-ui`,
  `fun-ui`, `mod-ui`, `xmas-ui`, `feedback-ui`, `mail-ui`, `chess-ui`), `net.js` (Socket.IO client).
- 3D lobby (Three.js r1xx in `public/vendor`): `casino.js` + `people.js`, `casino5.js` (v5 floor, NPC crowd `C5`),
  `xmas5.js`, `parkour5.js`, `games3d.js`, `blastoff3d.js`, `markets3d.js`, `live5.js`, `casino-fun.js`, `chips3d.js`, `chess3d.js`.
- CSS: `style.css`, `games.css`, `lux.css`, `chess.css`.

## Tests already in the repo
- `npm test` = `src/test.js` (191,778 assertions, pass) → `src/test-fixes.js` (**fails today**, see IB-1) → `src/sim.js`.
- `e2e/*.js` (59 Playwright/socket scripts, take a URL argument). `scripts/` sims.

## Audit tooling added in Phase 0 (`audit/`, never bundled — `build.sh` only reads `src/`)
- `audit/repro/phase0_engine.js` — legacy engine findings, pure Node.
- `audit/phase0_browser.mjs` — 7-viewport lobby probe (gate, popups, dup IDs, `$` scan, HUD boxes, 9-point joystick test).
- `audit/lobby_bots_clip.mjs` — N socket bots walk/wave/play roulette in the local lobby while a Playwright camera records.
- All three hard-abort unless the target is `http://127.0.0.1:*` / `http://localhost:*`.

## Local isolated environment
```
PORT=3100 BANK_FILE=/tmp/felt_audit_test/bank.json FAIRPLAY_TEST=1 NODE_ENV=test QUIET_LOUNGE=1 node server/index.js
```
No `DATABASE_URL` → fresh JSON bank, nothing touches Neon/Render. `test.grant` (chip faucet for bots) exists only
with `FAIRPLAY_TEST=1`. A proper `ENABLE_AUDIT_ROUTES=1 && NODE_ENV!=='production'` gate is a Phase 3 item.
