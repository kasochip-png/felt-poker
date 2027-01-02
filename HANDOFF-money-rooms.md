# Money rooms: FELT Exchange v2, real-games Sportsbook, Chip Bank plans, room interiors

Branch `claude/project-thread-26vyp4` (from main 5.42). Part of the big update; ships only when Kason says go.

## Exchange v2 (src/markets.js, server/markets.js)
- 16 made-up stocks in 7 sectors (the old 8 keep their symbols, so holdings carry over). Old saved prices load from felt_kv 'stocks'; new state saves to 'stocks2' every 2 min.
- Each tick: beta x market + sector + own move, GARCH-style volatility clustering per market/sector/stock, U-shaped hourly sessions, earnings every 6-12 h per stock (announced; jumpy 30 min before), company/sector news every 20-50 min, market news every 1-2.5 h. All jumps mean-neutral (martingale, test checks it).
- Candles 1m (4 h) and 15m (2 days): `st.chart {sym, tf}`. FELT 500 index in `st.tick`.
- Limit buy / limit sell / stop-loss: `st.order`, `st.cancel`, fills push `st.filled`. Buy escrow is out of the bank; stats.ordEsc counts in held. Orders saved in felt_kv 'storders'.

## Real sportsbook (server/sports-real.js)
- ESPN public scoreboard feed (site.api.espn.com, no key): NFL, NBA, NHL, college football/hoops, Premier League, Champions League, MLB. Polled every 2 min (45 s while live). SPORTS_REAL=0 turns fetching off.
- Moneyline (vig removed, our 6% edge), spread and total at 1.88. Lines lock at bet time, betting closes 60 s before start. Pushes/postponed refund. Slips saved in felt_kv 'sbreal'; stats.sbOpen counts in held.
- Socket: `sbr.watch`, `sbr.peek`, `sbr.bet {ev, pick, amt, odds, line}`; pushes `sbr.board`, `sbr.paid`.
- The quick FELT League (3-min simulated games) stays as a second tab.

## Chip Bank plans
src/markets.js PLANS, server env BANK_PLAN: `day10` (DEFAULT, Kason's pick Dec 19: 10%/day compounded, no cap, up to 30 missed days paid), `week10` (10%/week compounded daily), `day10cap` (10%/day, 25K/day cap), `tiered` (the old Money Row rule).

## Rooms (src/markets-rooms3d.js, appended to casino.js by build.sh)
`exchangeRoom5(o)`, `sportsRoom5(o)`, `bankHall5(o)` with o = { x, z, ry, w, d, h, shell }. Entrance on the room's +z wall, big screens on -z. ry in multiples of PI/2 keeps collisions exact. Stations are normal ng picks (Go to works by game name). Preview: `?mkrooms=1` builds all three far east (x 160/200/240) with simple shells.
Defaults: Exchange 28 x 24 x 9, Sportsbook 30 x 26 x 11, Bank 26 x 20 x 10.

## Tests
node src/markets-test.js · node e2e/sports-real-test.js · server FAIRPLAY_TEST=1 MARKETS_FAST=1 SPORTS_REAL=0 then e2e/markets.js, e2e/markets2.js, e2e/markets-ui.js, e2e/markets2-ui.js, e2e/rooms-shots.js URL OUT.
