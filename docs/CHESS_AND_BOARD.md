# Chess Lounge and the Give Me Money Please board

## Where things are
| What | File |
|---|---|
| All tunable numbers (boards, time limits, wagers, caps, tags) | `src/lounge-config.js` (shared by server and browser) |
| Chess rules, SAN, FEN, draws, Elo, side-bet pool math, practice bot | `src/chess.js` |
| Server: boards, escrow, clocks, side bets, tip board | `server/lounge.js` (wired in `server/comp.js`) |
| 3D lounge, pieces, clocks, chip trays, status board, tip board | `src/chess3d.js` (built into `casino.js`) |
| Screens (setup card, 2D board, side bets, post-game, tip board) | `src/chess-ui.js`, `src/chess.css` |
| Tests | `scripts/chess_beg_sim.js` (rules + server stress), `e2e/chess-ui.js` (real browser) |

The lounge stands on the open floor left of the Grand Wheel, between the bar and the front walkway
(boards at x -16.4 / -12.0, z 9.4 / 15.4). The tip board faces the front walkway at (-14.2, 19.4), next to The FELT Bar.

## Chess rules of the house
- Both players pick a time limit (1+0, 3+0, 3+2, 5+0, 10+0, 15+10 or No Time Limit) and a wager (Free, presets or custom up to 50,000; 250,000 on the VIP board 5).
- Any change to the stakes clears both Lock & Start taps; the Lock tap carries the setup revision, so an old tap can't lock a new amount.
- Both stakes are checked, then taken together. If the second take fails the first is put back.
- Winner takes the whole pot, zero house cut. Any draw returns each stake.
- Clocks run on the server and start after both players' first move. A timed game nobody starts is cancelled after 20 s with a full refund. Resigning before both have moved also cancels and refunds.
- 250 ms lag allowance per move. Flag with the opponent unable to mate (lone king, or king + one knight or bishop) = draw.
- Untimed: after 15 minutes without a move the opponent may Claim Abandonment; the absent player gets a 60 s warning and a move cancels the claim.
- Spectator side bets (White, Black, Draw) are a pari-mutuel pool: everyone on the result shares the whole pool, odd chips to the earliest winning tickets. Nobody on the result, or a cancelled match = everyone refunded. Bets close after White's 5th move (or 60 s into an untimed game). Players can't bet on their own match; a bettor can't take a seat in that match.
- Fair play: wagered games need two different devices (same browser cookie or local id is refused), and two accounts can wager at most 50,000 against each other per day. Bots are free play, unrated, no side bets.
- Elo starts at 1200, K = 32 for the first 20 rated games, then 16. Rated games give +15 Pass XP.
- Every escrowed chip is journaled in `felt_kv` key `lounge.escrow`. On boot the server refunds everything in it (a redeploy mid-match loses nobody a chip) and logs `[lounge] restart recovery`.

## Give Me Money Please
- One live plea per player (a new one replaces it), 80 characters, a tag and an optional goal of 100 to 5,000. A new plea every 2 hours. Pleas stay up 24 hours or until funded; funded cards move to the Funded tab after 15 minutes.
- Text is stripped of HTML and refused if it has links, emails, phone numbers, @handles, payment apps, currency or swearing.
- Tips: 10 to 5,000, never to yourself, from accounts at least a day old with 25 hands played (same rule as Give chips), not to an account on the same device. Daily caps: 10,000 received from the board, 50,000 given. A tip that would pass the goal is trimmed to the goal. A repeated actionId gets the first answer back, never a second payment.
- Reactions: one laugh and one heart per card per player (works with 0 chips). Three reports hide a card; a reporter stops seeing it at once. Hide-a-player is per device.

## Running the tests
```
node scripts/chess_beg_sim.js                     # rules only (perft, edge cases, pool math)
PORT=3392 BANK_FILE=/tmp/chess-bank.json NEW_BANK=100000 TIP_MIN_HANDS=0 TIP_MIN_AGE_MS=0 CHESS_ABORT_MS=1500 \
  CHESS_ABANDON_MS=1200 CHESS_GRACE_MS=1200 CHESS_BOT_MS=30 CHESS_TC_SCALE=0.02 QUIET_LOUNGE=1 node server/index.js
node scripts/chess_beg_sim.js http://localhost:3392 500   # needs socket.io-client
node e2e/chess-ui.js http://localhost:3391/?v5=1 /tmp/felt-chess   # server with NEW_BANK=50000 TIP_MIN_HANDS=0 TIP_MIN_AGE_MS=0
```
The env overrides (`CHESS_*_MS`, `CHESS_TC_SCALE`, `TIP_MIN_*`, `CHESS_BOARDS`) are for tests; production uses the config file.
