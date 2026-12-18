# Money Row: Sportsbook, FELT Exchange (stocks), Chip Bank

Branch `claude/project-thread-1847no`, based on main f862384 (5.32). Ship as one release.

## What players get
- **Money Row** on the floor between Blast Off and the east walkway (x 13-16, z 4-19), facing the walkway. Menu → Go to → Sportsbook / Stock market / Chip Bank; also on the map.
- **Sportsbook**: a football, a basketball and a soccer game between made-up teams every ~2.7 min (90 s betting, 60 s live, 12 s final). Bet either team (soccer also draw) or over/under total points. Odds come from 8,000 simulated games with a 6% edge (tested RTP ~0.93-0.95). Live scores and clocks on the big board and in the screen.
- **FELT Exchange**: 8 made-up stocks, prices tick every 5 s as a fair random walk (martingale, no drift), surprise news every 2.5-6.5 min jumps one stock 4-16% up or down (mean-neutral). Trades never move the price. 0.5% fee each way. Price history (2 h) is saved in felt_kv 'stocks'.
- **Chip Bank**: deposit / withdraw any time, no fee. Interest every 24 h on the LOWEST balance that day (new money waits for the next payout), tiered: 10% on first 10K, 5% on next 40K, 1% on next 450K, nothing above 500K => max 7,500 chips/day. Paid when you open the bank or sign in, up to 3 missed days kept.

## Economy guards
- stats.held = vault + cost of shares. Counted in: leaderboard total, Grand Wheel broke-spin check (store.spin SQL), comeback quest, meOf broke, daily loss limit. So parking chips can't fake "broke" for free chips.
- Season reset clears vault/stocks/held (added to GAME_STATS).
- 'sb.bet' and 'st.trade' buy count as wagers for the loss limit.
- Every bank/stock change runs in withP(pid) (double-withdraw test passes).
- Sports slips are in memory; on SIGTERM (deploy) the server refunds open slips, then exits.

## Files
src/markets.js (rules, UMD FELT_MARKETS), server/markets.js (wired in comp.js), src/markets-ui.js (screens, in the shared 'ng' modal), src/markets3d.js (3D row, called from ngFloor5), CSS at end of src/games.css, build.sh adds both.

## Tests
- node src/markets-test.js (interest math, fair prices, sportsbook RTP)
- server with FAIRPLAY_TEST=1 MARKETS_FAST=1 (test day = 4 s, slates ~22 s): node e2e/markets.js URL; node e2e/markets-ui.js URL OUTDIR
- Draw calls +~100 at spawn (1392 -> 1493).
- Pre-existing failures on main too: npm test In-Between ante assertion, e2e/games-api.js and e2e/fairplay.js (new accounts start at 0).

## Patch notes (suggested)
MONEY ROW is open, right next to Blast Off:
- Sportsbook: bet on live football, basketball and soccer games every few minutes, watch the scores on the big board.
- FELT Exchange: buy and sell shares in 8 made-up companies whose prices move live. Watch for breaking news!
- Chip Bank: park chips in the vault and earn interest every day: 10% on your first 10,000 (up to 7,500 a day).
