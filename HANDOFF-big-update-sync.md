# Big update: caught up with live, ready to keep building (Dec 21)

Branch `claude/big-update-sync` = `claude/lobby-redesign` (256656c) plus everything below. Built in Kason's main Claude channel while the Poker threads were paused. Nothing here is on main or live.

## How to pick it up
- Lobby/floor thread: `git merge origin/claude/big-update-sync` into `claude/lobby-redesign` (it fast-forwards if lobby-redesign hasn't moved since 256656c). If lobby-redesign moved, merge normally; the only hand-resolved spots are listed below.
- Every other thread branched from lobby-redesign can keep working; merge lobby-redesign afterwards as usual.
- `public/index.html` and `public/casino.js` are build output: on conflict run `sh build.sh` and take the rebuilt files.

## What's on the branch
1. **Main merged in (5.43-5.47):** security pass (sign everyone out, ADMIN_PIN lock, moderator gift cap 1,000,000), chips divided by 10 with backup, dev notice through Jan 4, name/PIN change (Menu > Change name or PIN), Blast Off camera fixes. Hand-resolved:
   - `src/casino5.js` ZONES5: kept only the Race Book rug (lobby dropped the Money Row rug, main dropped the Blast Off rug because Blast Off has its own lit launch floor).
2. **FELT Pass Season 2 (felt-next dc9fb12) merged in.** Hand-resolved `server/markets.js` header: kept lobby's `heldOf(st)` (counts order escrow and open real-sports slips) and `BANK_PLAN` default, and took Season 2's `addXP(pid, n, true, 'market')` mission kind. Season 2 switches on at 2027-01-01 06:00Z, so this release has to be live before then.
3. **QA fleet commit (qk6whs 538c68c) merged in:** kart pace, kart ghost kick and order restart repros.
4. **Bug: Blast Off was missing from the big update's floor.** In 0d42538 a `//` comment on the same line swallowed `blastOff5()` and the money5 guard in `src/games3d.js` `vsBank5(); slotHall5(); ...`. Moved the comment to the end of the line. e2e/blastoff.js now passes (it failed on lobby-redesign itself).
5. **Bug: In-Between could start with only one player able to cover the ante** (audit #28/#29 guard lost in a port). `ibStart` now needs two players who can pay the ante. The refill-ante test now plays from the last seat so it really exercises the refill path. `npm test` passes.

6. **New (Dec 21): real chips at the Card Pit dealer tables.** Kason asked (Dec 19, 10:05 PM CT) for every game to work like roulette, moving real chips instead of menus. Clicking War, Red Dog, Three Card, Let It Ride, Ultimate or Pai Gow now sits the camera at the table's centre seat, puts your chips on the rail and docks the panel on the right (bottom on phones). Drag chips onto the printed spots, or tap a spot to add the picked chip; drag a chip off to lower the bet. The panel's bet buttons move the chips too. When a hand ends the chips are paid or swept, and the same bet is set up again. Pull Tabs (a machine) is unchanged.
   - Code: `src/casino5.js` after `cardPit5()` (`CP_SPOTS`, `cpFocus`, `cpChips3D`; spots are the cloth's canvas spots for the centre seat), `src/casino-ui.js` after Pai Gow (`CPG` adapters per game, `cp3dOpen/Close/Bet/Sync`, `cpDock`), `src/comp-ui.js` wraps the six panels in `cpDock(...)`, `src/chips3d.js` takes a `cap` for stack height, `src/casino.js` exports `cpFocus`/`cpChips` and docks `.modal:has(.cpdock)`, CSS in `src/style.css`.
   - Server: the six card games take any whole bet between the table's smallest and largest bet (`betIn` in server/comp.js), since chips can make totals like 35. Max stays the same.
   - Cards still show in the panel; dealing them onto the felt (like Hold'em's `pkCards`) is the next step, then mid-hand actions (Play, Raise, War) as chips.
   - Test: `node e2e/cardpit-chips.js URL?v5=1 OUT` (server FAIRPLAY_TEST=1). Passes, along with cardpit.js, chips3d.js, bjchips3d.js and npm test.

7. **New (Dec 22): real chips at the baccarat and sic bo tables.** Clicking the 3D table (pick kind 'ng') sits you at it the same way. Baccarat: PLAYER, BANKER and TIE bands (pairs stay in the panel; Player and Banker can't both have chips). Sic Bo: Small, Any Triple, Big, totals 4-17, doubles and single numbers (odd/even, triples and combos stay in the panel). Each spot is paid from the same rules the server uses (`GM.bacSettle` / `GM.sbSettle`), and bets stay up for the next round. Opening these games from a menu keeps the plain panel.
   - Code: `cpDef(game)` in `src/casino5.js` now holds every table's cells, camera, rail and dealer spot (Card Pit, `bacCell`, `sbCell`); `NG3` / `ng3Open/Close/Bet/Sync` at the end of `src/games-ui.js`; `ngOpen` opens it, `ngClosed` closes it, `ngHTML` adds the dock marker.
   - **Bug fixed (also on the live game):** the 3D baccarat table's top and body were built facing the dealer's side, so the green cloth sat behind the dealer and the players' half was empty floor inside the rail. `ngBaccarat` in `src/games3d.js` now draws its arc through -y, so the cloth faces the players like the rail.
   - **Bug fixed:** the docked panel's backdrop caught clicks, so a refused chip drop could close the game. `.modal:has(.cpdock)` now lets clicks through to the table (like roulette's 3D panel).
   - Test: `node e2e/ngtables-chips.js URL?v5=1 OUT` (server FAIRPLAY_TEST=1). Passes, with cardpit-chips.js, chips3d.js and lobby.js. games-ui.js passed its baccarat and sic bo steps, then ran out of time at the Blast Off step on this slow software renderer.

## Tests run on this branch (local server, file bank, swiftshader browser)
- Pass: npm test (unit + sims), e2e/pass2.js (Season 2, all 18), markets.js, markets2.js, karts-api.js, kart-ui.js (no KART_TIME_SCALE), account.js (name/PIN), orderrestart.js, lobby.js, cardpit.js, blastoff.js.
- Same failures on live main, so not from this merge: games-api.js (baccarat/sic bo/video poker: new players start small after the /10), fairplay.js (test player can't be funded without ADMIN_PIN), gifts.js (tree gifts after Christmas window), owner-perks.js (5.43 moderator gift cap 1,000,000). These tests need updating, not the game.
- Not run to the end here: boutique.js (two 3D pages at once never finished loading on the software renderer; needs a real GPU).
- markets.js failed once on the sportsbook bets when the betting window closed mid-test; passed on rerun.

## Still open before ship (Kason's Dec 19 night asks and release items)
- **Chip Bank rate: decided Dec 22.** Kason: "10 percent a day but they can only earn 1.5-2.5 million a month". Built as plan `day10month` (now the default): 10% a day, compounding, at most 2,000,000 earned per calendar month (Central time), resets on the 1st; up to 30 missed days still paid. 2,000,000 is the middle of his range; change it with env `BANK_MONTH_CAP` or `MONTH_CAP` in src/markets.js PLANS. Vault tracks `mo`/`moPaid`; `bank.peek` returns `monthCap`/`monthLeft`; the bank screen shows "max a month" and "Can still earn X this month". Tests in src/markets-test.js.
- Floor rebuilt from real Vegas casinos with reference pictures; giant bank landmark; Speedway visible from the floor; Blast Off out in the open (it's back, but still in its old corner by the Megapot bank).
- "Make every game like roulette where you move real chips" (Dec 19, 10:05 PM CT, Poker main chat): Card Pit done (item 6), baccarat and sic bo done (item 7). Still to do: the Money Wheel, video poker and the other arcade cabinets, the bets that stay panel-only (pairs, odd/even, triples), cards and dice on the felt, and mid-hand actions as chips.
- Christmas: decor already comes down by itself after Dec 26 (`?xmas=0/1` to preview); snowball HUD too.
- Download size: index.html 1.23 MB -> 1.32 MB (365 KB -> 392 KB gzipped), casino.js 790 KB -> 972 KB (235 KB -> 288 KB gzipped). Render's free bandwidth is nearly used for December, so keep an eye on it.
- Version number and CHANGELOG/update note for the release are not written yet.
- Deploy: one push to main after Kason's go. Render free instance hours are tight in December, so no preview services.

## Dec 22 evening: work now lives on `claude/project-thread-po69zs` (this file's latest copy is there)
**Job order (Kason):** new floor, pitch pictures retaken on it, real chips at the remaining games, full play-through of every game plus an economy check (chips never appear or vanish, payouts match the rules, Chip Bank cap holds, no farming loopholes; `e2e/fleet/`), single-player demo, chip sinks (Make it rain, Black Card, auction house), version number and CHANGELOG. Nothing goes live without Kason's yes.

**Floor job:** model the layout on the best real casinos, using reference pictures, with proper detailed 3D models. Blast Off gets its own prominent open spot, not the old corner by the Megapot bank.
- Kason rejected the old map, ceiling and carpet. The new one follows Fontainebleau Las Vegas; the rough version was shown Dec 22 (`/mnt/project-files/felt-new-floor/`) and is waiting on Kason's yes.
- `src/rotunda6.js`: round hall `R6` (0,56) r 24, dome, ring balcony, chandelier, ceiling, marble and sapphire floor, bar lounge. `FRONT_Z` 112, ceiling 20. Grand Wheel (0,28.5), bank (0,6), bar (0,-13), Exchange (-36,87), Sportsbook (35.5,87.5), fountain (-37,62), Speedway model (38.5,61), podium (15.6,90).
- In-game map redrawn (`CZ_ZONES`, `CZ_HALL`, `czMapHit` in casino-ui.js).
- Passing on the new floor: walk.js, lobby.js, blastoff.js (server needs NEW_BANK=10000).
- Still to do: rearrange the back rooms and slots (same places as the old map), lite mode and frame-rate check, parkour.js, retake pictures.

**Chips job, started, not tested:** choices on the table as engraved plates (`TB.acts`, `chips.acts` in chips3d.js), cards and dice on the felt (`cpCards`, `sbDice`), new spots (raise/play, baccarat pairs, sic bo odd/even/triples/combos). Left: wire them up in games-ui.js (`NG3_ON`) and casino-ui.js (`CPG`), then slots.

**Demo:** `demo/shims.js`, `demo/boot.js`, `demo/build.js`; `sh build.sh && node demo/build.js` writes `demo/dist` (whole game with the server running in the page, no multiplayer, any static host).
