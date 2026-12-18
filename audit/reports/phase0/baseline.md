# Phase 0 baseline: which legacy findings still reproduce (local copy, Dec 18 2026, `aaacccd`)

Repro commands: `node audit/repro/phase0_engine.js` and
`FELT_AUDIT_TARGET=http://127.0.0.1:3100 node audit/phase0_browser.mjs audit/reports/phase0`.

## Still reproduces
| # | Sev | Finding | Where now | Evidence |
|---|---|---|---|---|
| R1 | P0 | `pokerStart` crashes on a seat without `.stats` | `src/engine.js:502` `s.stats.hands++` | `TypeError: Cannot read properties of undefined (reading 'hands')` |
| R2 | P1 | In-Between starts a turn with one player after the ante sits the short stack out (49 vs 50 ante) | `src/engine.js:1484` `ibStart` checks players before `ibAnte`, not after | `{phase:"turn", active:1}`; the repo's own `npm test` fails on this (`src/test-fixes.js:48`) |
| R3 | P1 | `eval7` scores fewer than 5 cards and duplicate cards | `src/engine.js:97` | 2 cards → `752625`; five identical A♠ → "Flush, Ace-high" |
| R4 | P1 | Mobile joystick blocked: the **Snowballs · 5** button (`#czPrank`) covers 3 of 9 hit points | `.czprop`/`#czPrank` vs `.czstick` (`src/style.css:874`, `src/lux.css:359-362`) | 6/9 at 390x844, 360x740, 768x1024 |
| R5 | P2 | Header overload: 8 controls in `#czTop` once signed in; on 390 px the menu button is clipped at the right edge | `src/casino-ui.js` `#czTop` | screenshot `screens/390x844.png` |
| R6 | P2 | Fake NPC crowd: `czCrowdFor(n)=max(10,min(60,64-3n))` → 60 NPCs on desktop, 35 lite, with 1 real player | `src/casino-ui.js:448` | measured 35 NPCs headless (lite) with 1 online |
| R7 | P2 | Friends poll keeps running in hidden tabs (every 60 s, checked every 5 s) | `src/casino-ui.js:2155` (and `:1577` every 10 s while the sheet is open) | no `document.hidden` guard |
| R8 | P2 | Fresh load is blocked by a full-screen sign-in gate, then a challenges sheet after signup (2 blocking layers before you can move) | `czMount` `src/casino-ui.js:138-150` | `screens/*-gate.png`, `*-after-signup.png` |
| R9 | P2 | Gate overlaps header: logo cut off at 1280x720; header buttons show through the logo on phones | gate sheet CSS | `screens/1280x720-gate.png`, `390x844-gate.png` (matches `felt-survey/screens/03`) |
| R10 | P2 | Darts/Axe/Archery score is client-reported (server clamps to 0..180 but trusts it); feeds XP, best, leaderboards, challenges | `server/comp.js:1442` | code read; Phase 1 will spoof `{score:180}` |
| R11 | P3 | Escape closes a modal while roulette is spinning (guards slots and wheel, not `RLT.spinning`) | `src/ui.js:2478` | code read |
| R12 | P3 | `100vh` still used (7 places), no `100dvh` | `src/style.css`, `games.css`, `lux.css` | grep |

## Fixed already (do not re-fix)
- Craps `[0,7]` dice and negative wagers: `src/craps.js:26` now refuses bad dice and zeroes bad stakes; server rolls with `crypto.randomInt`.
- Blackjack 1-deck mid-round duplicates: 0 in 200 rounds.
- In-Between boundary duplicates: 0 in 500 boundary turns.
- NaN bets: Blackjack and Hold'em refuse NaN, no `null` in JSON.
- Darts outer double ring dead zone: ring drawn 0.92-0.98 and scored 0.92-0.98; matches (only the code comment is stale).
- Duplicate DOM IDs: 0 on the lobby at all 7 viewports (per-route check in Phase 1).
- `$` in the DOM: 0 on the lobby at all 7 viewports.
- No page errors at any viewport.

## Dormant or needs Phase 1 to confirm
- `#gCount` 1 s poll at zero: code still calls `czMe(true)` every second at `left<=0` (`src/casino-ui.js:1406`), but the
  countdown only renders before Dec 14, so it can't trigger this season.
- `hud3dLocal` In-Between bounds (`src/casino-ui.js:71`): In-Between now uses the poker scale with its own box; needs an in-table screenshot.
- `czLobbyInit` 150 ms `JSON.stringify` loop, `czReveal` `FELT_SHOP.BY` guard, shared `CP.busy`, gift-tree sheet, `czMeetTick`, `[data-meet]` race: code moved; to be checked with the browser swarm.
- `slotPull` concurrency: server serializes each player's money calls (`withP`), Phase 1 S06 will race it.
- Expert bot 3.2 ms/decision: Phase 1 timing.
