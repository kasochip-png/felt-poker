# FELT handoff from Claude Duet (Dec 14, 2026, written while the Poker threads were paused)

Main is untouched (still 1cbaf28). Nothing was put on the live site. Two branches are pushed:

## 1. Integration of the six finished branches → `claude/felt-integrate-dec14` (head 6a1e1bb)
Planned by the "Finish FELT poker game" integrator: merge perf, bots, games audit, stairs, parkour and seated-look into main.
Done, in this order (all six were based on main 1cbaf28):
- `claude/project-thread-tpxjl1` (perf 1+2 + reconnect, aca3935): clean.
- `claude/project-thread-3q5usn` (bots 1+2, c944c55) → 9c6ce5c. Conflict in src/casino5.js crowd: kept perf's cached name tags (tag5Tex) and bots' C5_S scale, bots' limb/cards/chips instance counts, tag height 2.25.
- `claude/project-thread-jmfw3l` (games audit, 7b145b2) → 1e202d4. Conflict in src/casino.js `card()`: perf folded prop cards into the table merge (8-face atlas), audit wanted a per-table shuffled deck and `userData.prop` so the table you sit at hides them. Resolution: atlas now holds all 52 faces, faces are dealt from `propCard()`, and each table's prop cards sit in their own group (`prop`+`dyn`+`propCards`) that the table merge skips and that is merged on its own right after (see the `pgs` block after the table mergeStatic loop). PLEASE CHECK IN A BROWSER: sit at a table and confirm the fake cards vanish, and that face-up prop cards show real faces.
- `claude/project-thread-kkfeqi` (stairs, 2bf4e07) → c1ac2c4: clean.
- `claude/project-thread-uewxef` (jumping + Sky Run, e63d600) → 7cd4c9f. build.sh now inlines people.js, casino5.js and parkour5.js; frame loop calls both stepPeople and stepPk; FELT_CASINO keeps perf/_dbg/triDebug and adds pk API; CSS keeps rejoin bar + pkhud.
- `claude/parkour-map` (seated look zoom + stairs landing, 65da0e4) → 6a1e1bb. Stairs conflict: kept kkfeqi's newer landing work (17:43) over parkour-map's (17:25). Seated scroll-zoom look-around came in clean.
Tests run on the merged branch: `npm test` (test.js 191,951 assertions + sim) passed; `node src/soak.js 60 80` ALL OK; every inline script and public/casino.js pass `node --check`; server boots, /healthz, index, casino.js and socket.io.js return 200.
NOT run: every Playwright e2e (play, walk, perf, parkour, stairs, reconnect, games-audit, v5flows…). This computer could not download a browser. Run them before shipping.

## 2. Integrator items → `claude/felt-live-features` (on top of the integration, head e5f60f9)
- Live-updates banner: NOT built. It already exists (src/net.js 'ver' → "FELT just updated" + reload; server/index.js emits BUILD). If the integrator meant something else (e.g. a warning before a deploy), it is still open.
- Report a bug: DONE. Menu → Report a bug (guests too, 5/hour per player or IP), server `comp.bug`, stored in `felt_bugs` (Postgres) or the bank file, logged as `BUG REPORT {...}` in Render logs, readable at `/bugs?key=ADMIN_KEY` (404 unless ADMIN_KEY env is set on Render; Kason would need to add it).
- Jackpot broadcasts: DONE. Slots Triple BAR (50x) or Triple 7s, or roulette profit ≥ 10,000 → `felt.jackpot` to everyone else online, toast "NAME just hit X for N chips!", at most one per 4 s.
- Hourly slot luck-boost: DONE as "Lucky 10": minutes 0–9 of every hour, reel weights [16,16,16,16,8,5] (7s more common), ~101% return vs 93.4% normally (exact calc). `felt.lucky` on connect and at start/stop, toast at start, strip + countdown in the slots sheet, `lucky` in the comp.slot reply. Env LUCKY_EVERY_MIN / LUCKY_MIN for tests. Fun-chip slots unaffected.
- Not done: in-game update log entry (CZ_UPDATES) and version bump; CHANGELOG has an "Unreleased" section.
Tests: `node e2e/live-server.js` (new, no browser: Lucky state, bug report accept/refuse/rate limit, /bugs auth, slot reply) ALL PASSED; `node src/test.js` 192,178 assertions passed.

## What's left for the Poker threads
1. Run the browser e2e suite on `claude/felt-live-features` (or the integration branch), fix anything, then ship to main.
2. Decide whether to keep Lucky 10's numbers and jackpot thresholds.
3. Everything else on the threads' own plans: I could not read the Poker chats from here, so I only did the integrator items listed above.
