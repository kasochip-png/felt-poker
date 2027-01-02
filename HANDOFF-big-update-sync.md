- Dec 24, 9:58 AM: joined with the Gamealia branch and tested (blackjack, poker, roulette, crash, slots, kart, claw, card on the Gamealia build; 59 stops; walking). In single-player builds the goal tower is a WEEKLY GOAL of 40 of your own table hands (GOAL_TARGET in demo/shims.js). docs/ (the public ad demo) still has the older build. Don't merge the Gamealia first-minute guide until that chat says it passed.

## Jan 1, 9:45 PM ET: speed check passed, graphics card resets (tested, pushed, NOT live)
- Windows PC: first visit 13 to 14 s (old 16), 50 to 70 fps at best quality in 13 places.
- src/lost6.js: when the browser throws the graphics card's memory away, everything is put back (merged floor from Blobs kept by freed6, sign sheets drawn again by page.redo, reflections, shadows, programs) behind a short note. Anything new that is freed from memory or made on the card must be added there. Test: e2e/lost.js, SIT=1 for at a table.
- tune() ignores exactly one picture a second: that is a covered window, not a slow machine.

## Jan 1, 2:45 PM ET: doors, big wins, the opening
- e2e/open-all.js URL?open=0 1/2 and 2/2 presses the real button at 62 places (ONLY=a,b for a few). All pass on this branch. The shop now puts you back on your feet when it closes.
- Chess was broken in the live demo ("Loading..." forever, pub() dropped `board`). Fixed live in docs/ with one word, and in the three zips in felt-next-version. The live demo's Stock Exchange still gives no button; this branch fixes it.
- Big wins (net 5,000+) go through winCine() in games-ui.js: the net chips big and gold, the game's name small. Poker's big hands still call cinema() with the hand's name.
- In the opening (html.fnbare) th6Cam lifts the dartboard clear of the words, and #fnBar.big sits above the win effect.
- Bar and Grand Wheel cards lost their kickers and extra Close buttons.
- FIXED before release: `body:has(#fnBar) .cznear` hid every Play button while the goal bar was up. Only #fnBar.big hides it now. first-night.js, near.js and open-all.js check that the button can be SEEN; ?open=0 has no goal bar, so first-night.js is the one that covers it.
- Bosses: score stays on screen in first-to-N matches (fnPaint `bs`), machines show the boss's score (rdTops/rdSet), the win message has Go: it closes the game, ends the cheering (roadNext6) and stands you by the next boss. Karts: "Back to the casino" on the results card.
- Out of chips: fnBroke() in first-ui.js waits until nothing is in play, then the bar says "You get a free spin" with a button to the Grand Wheel. Roulette drops a repeat bet you can't pay. Test: e2e/broke.js URL (without ?open=0).
- Speedway: goTo before the room is built sets SR6.want and steps you in when the shutter opens. near.js checks it.
- Scratch-Offs: SHOWN[id] in pieces6.js is the unbought ticket on the counter; rub() draws a stripe from the last point. Trophy Case: lensFit6 fits all eight columns beside the panel. Sportsbook: TB.g hides with the counter while games play; FV.fov keeps the fitted lens for the way back; HOW.sports.wait in coach-ui.js.
- Coming back: fnDay() in first-ui.js greets a returning player ("Day 2 in a row! Your chest has 250 chips") and opens the chest; travel() in casino.js puts the camera in front of today's chest. Test: e2e/day2.js URL.
- Early-player thank-you: comp.early in server/comp.js, 10,000 chips once plus the title `early`, for accounts WITHOUT stats.v6 (new accounts get v6 in comp.signup and demo/boot.js; any new way to make accounts must set it too). Test: e2e/early.js OLDROOT NEWROOT.
- Game of the Week (FELT_GAMES.WEEKGAME, weekTick in server/comp.js, sign in golden6.js, e2e/week.js): double XP Monday to Sunday Central, 25 rounds pay 10,000 once. XP tests see double at that week's game.
- Daily challenges were the same three every day (the picker's maths lost its last digits); challengesFor in shop.js now steps by the day, checked in test-fixes.js. After the chest the goal bar names today's first unfinished challenge with Go (fnChal in first-ui.js, e2e/day2.js).
- three.js and the Map pictures carry a version in their address (build.sh, map6.js), because Render's browsers keep files 30 days. The goal bar hides while the Map is open.
- Doorways to Rarefy and Sunlap: on the Map list and in the menu, only without FELT_SOLO or with FELT_LINKS. Test: e2e/doors.js URL W H OUT rarefy|sunlap (own-link build).
- felt.firstHide: 1 = skipped the opening (goal bar stays), 2 = closed the goal bar.

## Jan 1, 1:00 PM ET: loading screen, stray clicks, slow computers (tested, pushed, NOT live)
- `public/img/load.webp` behind the loading bar (CSS in lux.css/style.css, preload in build.sh).
- `atGame6`/`sameGame6` in `src/casino.js`: while you sit at a game, clicks and hover on other machines do nothing, unless it's the same kind of machine.
- `compAuth` in `src/comp-ui.js` keeps asking every 5 s while a saved player isn't in; `call` in `src/net.js` waits in two halves so a long freeze isn't taken for "no answer". Measured: 8x slower processor signs in before the casino shows (was never).
- Arriving somewhere from the Map: the button always belongs to the thing you came for (`came` in casino.js); sofas rank below games. `pickBox6` puts an unseen click box around a model (Sportsbook stadiums, Exchange towers), which had no button at all.
- Sit-down card tables: `travel` moves the view so the card on the right doesn't cover the table, closer upstairs so the railing is behind you. Craps layout redrawn (real dice on the hardways) and framed in the middle.
- Small card at the Sportsbook and Exchange leaves the lists out (last lines of lux.css).
- Chess: `pub()` in casino.js now passes `board` (without it the board loaded forever); the camera fits the whole board beside the card; in the solo copy picking a robot starts the game.
- After something that opens nothing (wish, jukebox) call `czFree(ms)`, or the walking keys stay off. `goTo` also gets you back on your feet.
- Solo copy: Give Me Money has house pleas and house tips (`houseCards`, `houseTips`, `giveTip` in server/lounge.js, only with FELT_DEMO=1).
- Test for all Map places: `e2e/near.js URL?open=0`.
- `tbClose` in `src/chips3d.js` frees a closed table's shapes. "Solo vs bots" is hidden in the solo copy.

## Jan 1, 12:00 noon ET: pace, game-site windows, horse race (tested, pushed, NOT live)
- Pace: payouts shorter (win about 1.8 s, loss 0.75 s); a tap on the table skips them (`TB.rush` in chips3d.js, reset by `tbClose`). Dragon Tiger, baccarat and card games wait less.
- Windows 701 to 900 wide (most game sites): the side panel is a small card (src/lux.css). Bank, chess and Speedway menus use the same brown-black and gold as the rest.
- Horse race: two floodlight poles stood in the camera's path, moved out. The sky covered only half the circle, so the far side was a black hole: a second half shows only while the camera is on the track (track5 in casino5.js). The "drop a chip" tip waits until betting is open.
- Roulette, craps and slots use the same small card as the other tables (`.rl3d+.cpdock.slim` in lux.css); "Show buttons" brings the old one back. Tests that click the old buttons set localStorage felt.cpbtns=1 or press the plate.
- Tips (coach-ui.js) move on by themselves after about ten seconds.
- Photo mode and the shop: `clearView6()` in casino.js hides anyone standing between the camera and you.

## Jan 1, 11:40 AM ET: Blast Off's desk, cleaner panels (tested, not live)
- Blast Off plays on a control desk that travels with the camera (boDesk, deskRide6 in casino5.js; TB.ride in chips3d.js). Anything that rides the camera must be in BT6.dyn, or specks() in batch6.js measures it where the camera USED to be and hides it (layer 6).
- Table panels (`.cpdock.slim`) only show what the table can't. cpRules() tags long small print `.rules`; "How to play" toggles html.cprules, which shows rules and odds and replays the lesson.
- Chip stacks' finger boxes no longer swallow a press on a plate behind them (tbHitStack): DEAL at Mississippi Stud did nothing before.
- first-night.js now presses Blast Off's real plates.


## Jan 1, 8:15 AM ET: wins, results, phones (tested, pushed, NOT live)
- Later the same morning: sound (soundOut in ui.js: shared bus, room echo, footsteps, 'bigwin'), gold statues, chess arrival. In-Between now plays on the cloth: ibCards3D in casino.js, ib3dActs/ib3dCards/ibBar in ui.js; "Show buttons" brings the old panel back. Hold'em, Omaha and tournaments play on the cloth too: pkCloth/feltMarks in casino.js, pkSlim/pk3dActs/pkBar/pkClothOf in ui.js. pkWon() leaves out an uncalled bet coming back (it used to say "Split pot" to the loser). The plates on the cloth can be turned (`ry` in tbActs).
- Every result line uses `netTag(net)` (games-ui.js): gold +N, quiet −N, "Even". `ngWinLine` and all card games go through it.
- `winPop('+N', wait)` = the big number. With chips on a table it is 3D gold letters (`chips.say` in chips3d.js); elsewhere it is on the screen. `tbWin`'s own small number stays quiet for 2.5 s after it. Cash-out games pop the new multiplier after every good pick.
- Upright phones: `FV.fit` / `TABLE6` (casino5.js cpFocus, casino.js applyInset) bring the 12 card tables as close as chips and spots allow (they were zoomed out twice).
- Phone panels: results above the pay table, no kicker line, no BANK box (the top bar shows it). Archery, darts and axe share one panel look. `late6()` (lean6.js) prepares 5 rare shaders while loading.
- "Show buttons" mode: panel strip and cards fit (end of lux.css); blackjack's Hide buttons sits in the button row.
- e2e/plates.js takes VW/VH (touch phone). demo-play mines waits for the server before cashing out.

## Jan 1, 5:00 AM ET: first minute, round two (on the branch, NOT published)
- Every table opens its lens until the whole layout fits beside the panel (lensFit6 in src/casino.js, used by cpFocus and crFocus; roulette has its own). Skill games without bet spots keep their lens, because drags are measured on it.
- While a game is taught (class coteach, src/coach-ui.js) the long text in its panel is hidden. Skill panels use their full width (end of src/lux.css).
- Passed: first night, toss, roulette, craps to slots, liar, plinko, dice, chess, scratch, darts, axe, archery, 4-lap long visit. Fleet: one false alarm, test fixed.
- Next idea: same look for the Archery, Darts and Axe panels (they sit lower and wider than the others).

## Jan 1, 4:10 AM ET: graphics (on the branch, NOT published)
- Fountain water (waterFx6 in src/mirror6.js, program 'water6', no extra program): turquoise at the edge, deep in the middle, light threads (caus6), foam rings where jets land. Best quality only.
- Soft shadow under everyone in one draw (Herd6.under in src/batch6.js). Contact shadows under tables and machines were 1 to 2 cm BELOW the carpets and never showed: now at 0.033 m (decal and ground6 in src/casino.js).
- Shadows from upstairs no longer fall on the floor below (end of src/lean6.js: the hall's shadow camera, far 130, skips everything above 5.7 m). If that camera's near or far changes, change the 129 there too.
- Heat haze from the rocket bends only what is behind it (uHd in src/film6.js). Chip Bank steps and rooftop pool recoloured.
- Checked: 76 places, first night, roof, 6,621 fix checks. Shader programs still 85. Still to time on the Mac in best quality.

## Jan 1, 3:15 AM ET: Y8 polish and two freezes, saved but NOT in docs/ yet
- Y8 refused FELT for UI/UX, visual consistency and polish. All blue-grey panels are now the same brown-black (src/*.css); one window at a time; all game side panels share the last block of src/lux.css. Look again with `e2e/menus.js` and `e2e/panels.js` (VW=390 VH=760 for a phone).
- Typed forms work where a site blocks form submits (`formGo` in ui.js, test `e2e/noforms.js`).
- Phones held upright: `cpFocus` (casino5.js) opens the lens until chips, spots and the button plate all fit.
- Speedway: paints are compiled one at a time, then each drawn once out of sight (`srOnce6`), then the room opens. RULE: never draw a scene into a different kind of picture than the one it is normally drawn to (other samples, other depth, texture instead of screen): every paint is prepared again. Light mode copies the screen instead (`srStill6`).
- `e2e/sng.js`, `sinks.js` (except Lucky 10), test-fixes, odds-audit, first-night (wide and phone), roof, goto all pass.

## Dec 31, evening ET: new games and reasons to play, saved but NOT in docs/ yet (waits for the cold-load timing on the Mac, Monday Jan 4)
- Blackjack side bets, insurance, surrender (engine.js, chips on the cloth). Roulette `src/rl.js` (every bet). Craps Come, odds, place 5 and 9.
- Pool: `src/pool.js` (physics and rules, test `src/pool-test.js`), `src/pool6.js` (the table and the robot).
- Omaha and tournaments: engine.js (`omahaOn`, `SNG`, `handVal`), comp.js (`SNG_FEES`, `sngPay`, `pv: 'omaha'|'sng'` on comp.create / comp.quick), driver.js fills and runs them. Floor tables 3, 14 (Omaha) and 4, 15 (tournament): `pv` in LAYOUT5. Real-server test `e2e/sng.js`; demo: `demo-play.js ... omaha,sng`.
- Poker ranks: `RANKS`, `rankMove` in engine.js; stats prk, prkTop; paid once per rank.
- Golden game of the hour: `GOLD` in games.js, `goldTick` in comp.js, `src/golden6.js` (coin and light over the real piece). Five rounds = one Lucky Box, six a day at most.
- Dance floor and jukebox: `src/dance6.js`, `src/juke-ui.js` (music made in the browser). Score goes through comp.darts as `dance`.
- meOf now sends `stats` (the ...Best numbers): best scores of the arcade games used to come back as 0 after a reload.
- Light mode: marble on floors, columns and balconies (rotunda6.js, levels6.js). The grand aisle has black marble bands in every mode.
- Map pictures need `tools/bake-map.js` again before publishing (pool, dance floor and the aisle are new).
- Lucky 10 runs in the first ten minutes of every hour: e2e/sinks.js then reports the duel's pay as wrong (237 instead of 210). Not a bug.

## Dec 25, 6 PM ET: graphics round 3, saved but NOT in docs/ yet (paused for ad work)
- Portals to Rarefy and Sunlap are in the source (PORTALS in src/casino-ui.js). `LINKS=1 PLAYER=1 node demo/build.js` makes the playfelt.onrender.com copy with both doors; game-site copies get none. The links thread publishes that copy.
- Done Dec 26, 1 AM ET, NOT published: both portals are on the map and in "All places". The map freeze was the photo of the floor being drawn straight to the screen, which made every shader compile again; the map now shows ready-made pictures (public/img/map1-4.jpg). Rerun `node tools/bake-map.js URL` after moving pieces, then build.
- Shader programs on a first visit: 120 down to 85, same look. Two flags in public/vendor/three.module.min.js no longer make separate copies (`opaque`, and front-sided against double-sided). Redo this if three.js is ever replaced.
- `ground6()` (src/casino.js): soft shadow under every solid thing that had none, one draw.
- Passed: first-night (no kart race), goto (66 places), demo-play crash and wheel, test-fixes.
- NEXT: Kason's Chrome was offline. Time a cold first visit there with the tab kept active, old against new (the links thread saw 40 to 75 s, cause not confirmed), press Map, then publish, new zips, tell the pitch and own-links threads.
- Blast Off: `smokeMat6` (one draw, src/film6.js) and heat haze `HAZE6` in the film's last step; glossier rocket paint; metal-flake car paint `flake6` (src/cars6.js, one new shader program).
- Seen in pictures only. Still to do: soft shadows (stools and machines look fine under tables already), tests (first-night, goto, demo-play crash and cars), timing on the Mac, publish, new zips, tell the pitch and own-links threads.

## Dec 25, 1:45 PM ET: graphics pass 1 (live, f3ce1aa)
- `src/mirror6.js`: the ground floor marble shows a real mirror picture of the hall (640x400, every second frame, about 70 draws). `Q.mir` in casino.js turns it off when a machine is slow (its own step in tune(), and part of all6()); remembered in feltQ6. Off in light mode, the penthouse and karts. `?mirror` forces it, `?nomirror` stops it. Materials with their own onBeforeCompile must call `mirror6(s)` as well as `night6(s)`.
- Same file, `rays6()`: seven shafts of light from the dome, one draw. `softBeam6(material)` in film6.js makes any light cone fade at its edges: use it for every new cone.
- casino.js: light has shape (bright in the lamp pools, cooler and darker between), and a richer tone curve (`TONE6.plain` is the untouched original, which film6.js uses).
- Pass 2: `waterFx6(material, x, z, rx, rz)` in mirror6.js (rippling pools), glow kept on slow computers (film6.js starts from a quarter-size picture when Q.bloom is off), brighter film look.
- Timed on Kason's Mac Dec 25, 1:45 PM ET, cold first visit: new graphics 15.6 s to get in, the build before them 17.8 s, then 60 fps. An earlier "60 second freeze" was FALSE: Chrome pauses a tab nobody is using, so the clock ran while nothing was drawn. ALWAYS keep the tab active while timing (browser_batch with 5 s waits and tiny screenshots). The shared shader works out the spot in the hall (`gW6`) and the lamp light (`gP6`) once; keep it short.
- The stutter 15 to 19 s after getting in was the Speedway room being built. It now starts when the player is within 36 m of it, or after 45 s standing still (90 s if busy).
- After settling smooth with everything off, tune() tries the mirror again once (Q.climb), also when only the mirror was dropped.

## Dec 25, 1 PM ET: the opening, rebuilt from scratch
- A new player now starts in a quiet room with one lit dartboard (three throws, paid once), then the balcony over a DARK hall with one Hi-Lo game that teaches chips in / make a call / cash out in time, then a pick of three lit games (Blast Off, roulette, go-karts). Each one played turns more lights on; the last one lights everything.
- Files: `src/first-ui.js` (stages, lines), `src/open6.js` (`open6(stage, go)`, `NIGHT6`, which only dims this player's screen), the dimming itself is in the shared shaders (`uNight`, `uStar` in casino.js, bound by `night6(s)`). Any new material with its own `onBeforeCompile` must call `night6(s)` or it stays bright.
- Server: `firstTick` steps are now skill, hilo, rocket, table, kart (wheel and pet still pay once as a surprise). No refund for lost first rides any more: losing counts, odds are the same as everyone's. Someone with more than 20 hands never gets the opening.
- Rules it follows: /mnt/project-files/all-games/opening-rules.md. Menu has "Replay the opening". The "Turn your phone sideways" cover is gone (roulette and craps fit upright now).
- `?open=0` on the address skips the opening: USE IT for every other browser test against a demo build. Test: `node e2e/first-night.js URL OUT [W H]` (KART=0 skips the race).

## Dec 25, noon: the first load (was 50 s on a MacBook, only on a first visit)
- NEVER poll `program.isReady()` every frame or in a tight loop: it starved the graphics chip (43 s instead of 5). warmStep6 and srReady6 ask 5 times a second.
- Reflections come from a saved picture, src/env6.js, made by `node tools/bake-env.js URL` (rerun after the hall changes a lot, then build). The live photo stays as a fallback; it needed 75 extra graphics programs.
- A second visit hides all this because browsers keep prepared programs. To time a first visit again, change every shader a little before the page starts (hook shaderSource and add a tiny random constant).


## Dec 25, 5 AM: card tables on phones, and slow sign-ins
- Upright: end of src/lux.css sizes the table so cards and every button fit one screen. Sideways (max-height 520, landscape): `.dock` and `.toys` stand on the right (316 px) and `hud3d()` in casino-ui.js passes 316 to `setInset`, so change both numbers together.
- `compAuth` (comp-ui.js) retries a timed-out sign-in up to 6 times. `demoWait()` keeps the sign-in form out of the demo. Proof: `node e2e/slow-start.js URL`.
- Long visits: chip stacks used to leave about 440 shapes a minute in graphics memory. `tbShapes()` in src/chips3d.js shares them now; never build a geometry inside a redraw. Tests: `node e2e/long-visit.js URL 4` (everywhere, several laps) and `MEM=1 node e2e/demo-play.js URL OUT roulette,craps,roulette,craps` (numbers must level off).
- First paint: build.sh puts a plain HTML loading screen inside #app, the font stylesheet comes after it, and the .glb preloads have fetchpriority=low. Keep that order, or the page is blank for seconds.
- Craps on an upright phone aims at the betting half (crFocus, fvUp in casino.js). Phones are still asked to turn first; "Keep it upright" now works well.



## Dec 25, 5 AM ET: Trophy Case, slot reels, wheel camera
- Trophy Case: 24 one-time feats. List, needs and rewards: `TROPHIES` in src/games.js. Server: `comp.trophy` in server/comp.js (pays once, saved in stats.trophies). 3D: src/trophy6.js (one mesh, dark until earned). Panel and "Trophy earned" note: end of src/run-ui.js. Test: `node e2e/trophy.js URL OUT`.
- Themed slots have real 3D reels (src/vslot6.js); the camera goes to the Grand Wheel when you spin (`wheelFocus` in src/casino.js).
- After moving or adding a floor piece: `node tools/bake-stands.js URL`, build again.
- Light mode removes every box-shadow and text-shadow: mark a "selected" thing with a color, border or outline, never only a shadow.
- Phones: upright framing for a piece goes in `PHONE6` (src/casino5.js); the panel's button strip and Blast Off sheet are at the end of src/lux.css.
- Card pit games are covered by e2e/demo-play.js (war reddog tcp lir uth paigow).

## Dec 25, overnight: tutorials, winnings in gold, small side panel, horse racing fix
- src/coach-ui.js: table HOW holds the short lesson of every game (gold arrow on the real piece, one line at the top, "How to play" button brings it back; felt.how.<game> in localStorage). A new game needs a HOW entry. Test: e2e/coach.js.
- src/chips3d.js: tbCoach (arrow), tbWin (winnings rise in gold), engraved SPIN/CLEAR/ROLL plates built from the panel buttons.
- src/lux.css, last block: on a wide window a game that is played on the real table keeps only a 320 px card.
- Horse racing showed the Speedway since the Speedway room was added: srIn() took every camera to the right of the wall for a visitor of the pit hall. The horse track lies on the same side (TRACK5, x 94, z 19). LOOK at pictures after moving scenes: bets and payouts passed all along.
- The first-minute guide is on in the public demo (demo/shims.js). Render not touched.

## Dec 24, 11 PM ET: 3D models and five new games
- Models in public/models, loaded by model6() in src/model6.js: vault, statues-marble, statues-gold, cars, chandelier, reef, rocket. 2.09 MB in all (limit 3). Recipes: tools/blender/*.py with *-pack.sh. Every one has a coded fallback if the file does not load.
- Version 2 for Gamealia (xl5dlx up to d3cb15c) is merged, with src/unseen6.js.
- New games: pieces in src/mines6.js, panels in src/run-ui.js (NG_HTML2, NG_CLICK2, NG_PEEK2, NG_LIVE2, NG_BETS2, NG_CARDS2 are the hooks a new game fills in), rules in src/games.js, server in server/games.js (g.mines, g.tower, g.dice, g.dragontiger, g.mstud).
- Where: Mines (-40.4, 135.6) by the river; Tower Climb (39.8, 137.2) facing the doors; Dice on level 3 (ring 255); Dragon Tiger and Mississippi Stud on level 4 (ring 255 and 285).
- Light mode builds round shapes with fewer segments: read geometry.parameters, never the number you asked for. Never put a // comment in the middle of a line.
- Passed: src/games-test.js, server/games-batch4-test.js, e2e/demo-play.js mines,tower,dice,dragontiger,mstud, goto (65 stops), walkseen 42/42. Draws at the entrance 356, bank 204.
- Kason, Dec 24 10:45 PM ET: ship to our platforms overnight (public demo and game sites, not Render), add tutorials and better gameplay. Hold new Gamealia uploads until their review of version 2 is back.
- Next: a short how-to-play for every game, then e2e/full-house.js and first-night.js on the final build, karts page test, bot chat's reports, Mac speed reading.

## Dec 24, 10:40 PM ET: version 2 joined (224acd0), Daily Chests built (branch only)
- src/days6.js: seven chests by the entrance at (15.2, 113.4), pick kind 'days', go-to 'days'. Server comp.days in server/comp.js: DAYS7 amounts, extras at chest 10/30/100, stats.chestN + chestDay; a missed day keeps the place. The old small sign-in bonus is unchanged. Test: node e2e/days.js (restarts the server on later days with e2e/shift-clock.js).
- Moved a piece? Run tools/bake-stands.js, then build.

## Dec 24, 5:50 PM ET: the Speedway is a room of the casino (branch only, NOT in the public demo)
- src/speedroom6.js. Right wall opening z 54..67 at the end of the aisle from Blast Off; pit hall x 48.6..66, z 46..76; the real track stands outside it. Track to world: x = 124 - z, z = 130.5 + x (KTM). The hall and the track are their own scene (KT3.root, KT3.scene is the group with the track in it); the opening is a stencil window that draws the other scene, live within 15 m, a still picture further away. A roller door covers it until the track is ready.
- SR6.on is false on the kart-only page (karts/build.js), which keeps the old way in. The miniature track moved to (41.4, 118.8), where the old gate was.
- Never set `obst = null` after the floor is merged: the merged pieces no longer hold their shapes, so the obstacles come out as NaN. Push into obst instead.
- Tests with few processor cores run the light picture mode; add ?full to test what the Mac draws.
- Draws per frame, full mode, before / after: entrance 442 / 492, aisle 236 / 170, in front of the opening 123 / 247, in the hall 201. Not timed on the Mac yet.
- Passed: 59 map stops, 42 looks, karts/test.js, e2e/kart-friends.js (mended), a bot race from the pits and back.
- Next: merge claude/project-thread-xl5dlx at 224acd0 (its chat says it is safe), then rerun these.

**Kart-only Speedway page (Dec 24, 4:20 PM ET):** public at https://kasochip-png.github.io/felt-poker/speedway/ (link in the social bios, so never break or delete it). Built by `sh build.sh && NODE_PATH=/tmp/mini/node_modules node karts/build.js`, then copied to `docs/speedway/`. When publishing the demo, do NOT replace the whole `docs/` folder: keep `docs/speedway/`. Test: `node karts/test.js`.

## PAUSED Dec 24, 9:22 AM ET (Kason: hold other work until the Gamealia setup is done)
- Finished and tested on this branch but NOT yet in the public demo: community goal tower (src/goal6.js, server GOAL_REL), new top bar and menu (from claude/project-thread-3sb7ab), Blender reef (public/models/reef.glb), preview bar and hint placement. 59 map stops, crash, blackjack, walking and live-unit passed. The reef and the last CSS came after the crash, blackjack and walking runs.
- To publish: `sh build.sh; node demo/build.js docs`, replay crash + blackjack, commit docs/, push, compare md5.
- In the demo already: Blender rocket (src/model6.js loads public/models/*.glb, packed with meshopt; `model6(name, group, spare, then)`, the loading screen waits up to 9 s, `spare` builds the coded one). Limits per model: 15,000 triangles, one 1024 picture set, 0.4 MB, 3 MB in all.
- `R.debug.checkShaderErrors` is off for players (halves the hitch when the Speedway or penthouse opens), on in tests.
- Next: the vault door from the graphics chat, then the other models; fix bugs from the bot chat; Mac speed reading.

## Dec 24, 8 AM ET: latest
- Loading: `drawAll6` draws everything once behind the loading screen, `calm6` lifts the screen only after 6 calm frames (5 s cap). Both in src/lean6.js. No shader is built after loading.
- Arrival spots are baked: src/arrive6.js. AFTER MOVING ANY PIECE: rerun `node tools/bake-stands.js URL`, then rebuild.
- `setLive` in src/casino.js does nothing when the tables did not change (it used to rebuild signs, guests and shadows every 7 s).
- NEVER fade or recolour a shared material (`mat5().brass`, `M.*`): clone it. Sky Run did this and hid 1,181 brass parts.
- Mac, plugged in, tab in front, nobody playing: 35-58 fps, was 26; worst pause in play 184 ms.
- Loading (9:50 AM): 31 s to 15 s in the test bench. `czGiftArt` no longer runs on every visit; `marbleField5` samples the marble noise on a coarse grid; `twin6` (src/batch6.js) shares far versions between equal shapes; `rbox6` copies one ready shape per size. Measure with a CPU profile until `#czLoad.gone`.
- `SPEED=1 node e2e/demo-play.js URL OUT game` plays a game with painting switched off and prints frame times. All games checked Dec 24: none stutters.
- Tower chips (`chipG6`, `bigChip6`) are one draw each, not three.
- Looks helpers: `panels6` (framed walnut on a plain front), `rope6`, `post6` in src/pieces6.js; `maple6`, `turf6`, `fur6`, `pebble6` in src/film6.js.

## Dec 24, 6:35 AM ET: latest (all in the public demo, md5 checked)
- Walls, ceilings and columns have real depth: `wallRelief6`, `cofferMat6`, `fluteMat6`, `turnedCap6` in src/rotunda6.js; used on every level and the side wings.
- Merged pages with nothing in view are skipped before setup (`Frustum.intersectsObject` patch in src/batch6.js); still things over 45 m away and under 8 px are not drawn (`DOT6` in src/lean6.js). 0 differing pixels in 27 views, 13-55 fewer draws.
- `flatFix6` (src/lean6.js): a flat floor piece laid over marble needs the marble's polygonOffset, or it shows a sliding line.
- Sky Studio is at 210 degrees, a sofa circle moved to 238. Bar bottles and tumblers `bottle6` in src/casino5.js, knights in src/chess3d.js.
- Real server checks on this build: full-house (9 players, restart) and chess-ui (3 players, wager, side bet, reload, tips) pass. `sh tools/release.sh` passes. Santa on the server stops by itself on Dec 26.
- Still missing: a MacBook reading while it is in use.

## Dec 24, about 3:20 AM ET: where the lag work stands
- Mac, public demo, measured twice (2:46 and 3:03 AM): 26 fps, middle frame 33 ms, slowest 5% 67 ms; per frame 8.4 ms script + 22.4 ms drawing calls (`FELT_CASINO.perf`). Its plain script speed is twice the container's, so the cost is waiting on the graphics side. /tmp/exp.js idea: in the page, switch off one kind of call for 3 s each (canvas uploads, bufferSubData, draws) and compare.
- Done since: walking map 4x cheaper to build (src/casino5.js navBuild), sign sheets packed tighter (atlas6), far screens repaint less (redraw6 in src/batch6.js, src/adtv5.js, vsMegaBoard), light mode joins signs/floors/plain surfaces like full mode (769 to 322 draws) and paints metal instead of showing it black (src/lean6.js).
- Looks: src/range6.js holds Darts, Axe, Archery, Sky Run terrace and the Chill Rooms. tune() has a last step 'all'. e2e/traffic.js: 30 players use 3.6 MB per player-hour.

## WORK IS ON (Kason, Dec 23, 10:02 PM ET): all night, stop only at 95% of the week. Nothing goes live on Render without Kason's yes.
Added about 4:10 AM ET (all in the public demo):
- The crowd is sent in 2 uploads a frame (`pack6open`/`pack6send`), not about 40.
- Quick travel: `goStand` tests only nearby triangles (`trisNear6`); 26 s to 2.4 s over all stops.
- No `backdrop-filter` anywhere (end of src/lux.css): it made the browser blur the moving scene again every frame. Never add one back over the 3D view.
- `tune` in src/casino.js: a slow machine tries the combined step (`all6`) first and settles in about 3 s, was about 15 s. On 25-35 fps machines sharpness never goes below 1x.
- Mac, 4:55 AM ET, unattended (power-saving): 30-41 fps, was 26. An on/off test there showed the cost is script time (container ms x 2.5), not the graphics chip: hiding the scene or shrinking the picture changed nothing. A test while the Mac is really in use is still missing.
- `resolve` uses a grid of nearby obstacles (`obNear6`), 17x faster, identical on 120,000 points.
- `goStand` scores each arrival spot for a clear view (`mess`), 110 ms at most. Stock market and Sportsbook have set spots.
- Season 2 skins had ids shared with older skins; now b_reef, b_neon2, b_galaxy2, b_frost2. src/shop.js throws if two items ever share an id.
- LIVE RELEASE: `sh tools/release.sh` builds, shrinks and checks `public/`; it never publishes. Merge to main only on Kason's go.
- Share picture for links: public/img/share.jpg (tags in build.sh, demo address swapped in demo/build.js).
- `FELT_CASINO.speed` holds the last two minutes in 5 s pieces: [fps, script ms, drawing ms, slowest frame ms, quality step, sharpness]. Use it on Kason's Mac: one short look is enough.

Done Dec 24 (after midnight), all on this branch and in the public demo unless noted:
- Fewer script steps per frame (about 20 -> 14 ms in the test bench): `slim6`/`walk6`/`ball6` in `src/lean6.js` (things out of view are left out before three.js walks them; groups at rest are checked every 4th frame), `stepPeople` far people less often, `redraw6` shares a budget for big canvases.
- Triangles per frame 2.3 M -> 0.9 M (`src/batch6.js`): areas 60 -> 30 m, `cuts6` (a rail that runs round the hall is cut into squares), `lodIx6` ignores picture positions on plain pieces, `heaps` (moving instanced things drawn simply from afar). Side by side pictures from 6 spots match.
- Speedway look (`src/kart3d.js`, `src/kartlook6.js`), Penthouse look (`src/pent6.js`).
- Real server checks passed: `e2e/penthouse.js`, `e2e/full-house.js`, new `e2e/give.js` (giving chips: limits, exact amounts, both ways at once, restart).
- The MacBook could not be reached after 1 AM, so these builds are NOT measured there. Last real measure before them: 23-32 fps on the public page when the Mac had slowed itself down, limited by the processor (half resolution changed nothing).
- Next: measure on the Mac (one tab, close it after), fewer kinds of material at the entrance (about 240 draws now), hosting plan (needs Kason's yes).

## LATEST (Dec 23, 10 PM ET): the lag work
What a frame cost on Kason's MacBook (the test window, 681x760): 36 ms of drawing and 10 ms of scripts. Now about 8 ms and 3 ms; the hall runs at 49-54 frames a second instead of 8.
- `src/batch6.js`: plain surfaces share one material (`plainOf`/`plainMat`, roughness, metal, glow and lacquer travel with the corners); small pictures live on shared sheets (`atlas6`, table felts too, with their weave on `uv1`/`nrm6`); every big mesh that looks the same lives in ONE buffer (`pages6`/`page6`) and only the parts in view are sent, in a single multi-draw call. `zap6` cuts a piece out. Four levels of detail (`LOD6`).
- A frame costs one step per LOOK. New pieces are free if they use plain colours or small canvas pictures. What costs: a new kind of material (own `onBeforeCompile`, transmission), a picture over 1.1 M dots, a picture that repeats AND has a colour of its own, an InstancedMesh a script rewrites every frame.
- `src/lean6.js`: `slim6` (three.js walks only what is drawn), `shadeNow6` (shadows in their own pass, at most every 1.8 s), `order6` (draw order by program), and five looks instead of sixteen for most soft-shadow dots.
- Never put a texture or an id into `Batch6.sig` that differs between copies: every difference is one more step per frame. `iridescenceThicknessRange` once did that to every lacquered floor.
- The quality ladder (`tune`) waits until the room is on the graphics card, then drops far detail first, the film extras after.
- Measuring: `FELT_CASINO._dbg.R.info.render.calls` (aim under 400 at the entrance), `FELT_CASINO.perf` (script and draw ms per frame).
- `e2e/full-house.js`: the real server with a 3D browser and eight players, a shared table and a restart.

## Earlier (Dec 23, 5:15 PM ET)
- Film look on everything: `src/film6.js` (picture finish, `silk6`, `panel6`, `beamTex6`), `padded6`/`cushion6`/`leaf6` in casino5.js, `counter6`/`title6` in pieces6.js. It is about better materials, light and shapes, never more objects.
- Speed: `src/batch6.js` draws far things simply (LOD6) and hides tiny detail by its size on screen. Measure with `e2e/perf.js`.
- Ads: `src/ads.js` is the one door for any ad company, off by default (`FELT_ADS_JSON` at build time). Tests: `e2e/ads-unit.js`, `e2e/ads-reward.js`.
- Data sent (the free host allows 5 GB a month): floor updates are `lobby.peers` once, `lobby.who` for changes and `lobby.mv` rows for people who moved; socket messages over 600 bytes are packed. Measure with `e2e/bandwidth.js`, check smoothness with `e2e/peers-smooth.js`. `io.emit` anything big or often and it shows up there.
- `node demo/build.js docs` also shrinks the files if esbuild is at /tmp/mini/node_modules/esbuild. For the live release, shrink `public/` last: `sh build.sh && node tools/shrink.js public`.

## Earlier (Dec 23, 2:10 AM ET)
- 3D now: darts/axe/archery (src/throw6.js), pull tabs (src/ticket6.js, a ticket you peel), horse racing (src/race6.js: trackside counter, new horses, race cameras, race desk by the lounge window). Server rules and odds unchanged.
- Upright phones: `fvUp`/`applyInset` in casino.js fit the whole table above the panel. Only roulette and craps still ask to turn the phone.
- Test any game on the demo or local copy: `node e2e/demo-play.js URL OUT race,pulltab,darts,...`. Run at most 2 browsers at once.
- Also 3D now (Dec 23, 1:35 AM): Chip Bank (src/bank6.js, the vault opens), FELT Exchange (src/exchange6.js: price towers, 3D candles, chips on the plate buy, chips off sell), Sportsbook (src/sports6.js: three model stadiums play the server's games; one counter for League and real games; real-game chips wait for PLACE BET), craps Yo/Horn/C&E/Buy/Lay printed on the felt. All played on the live demo. High Limit poker and blackjack played on the local copy.
- A brand new market starts with four hours of prices (exWarm in server/markets.js) so charts are never empty; saved markets are untouched.
- New map (src/map6.js + czGoMenu): each level is photographed from above by the game itself, names come from the real tables, tap a name or any floor spot to go there.
- Chip sinks, all real pieces: Make It Rain (src/rain6.js, `comp.rain`), Card Room (src/card6.js, `comp.card`), Auction House (server/auction.js + src/auction6.js, `comp.auc`). Chips are gone for good, nothing touches the odds. Test: `node e2e/sinks.js` (needs socket.io-client on NODE_PATH) and `demo-play.js URL OUT rain`, `card`, `auction` one at a time (each spends the demo's 100K).
- New games Dec 23, 3 AM: Coin Falls, The Claw, Bingo Hall (see CHANGELOG). Never set polygonOffset on a shared `mats6()` material: clone it first. `slab`/`ribbon6` set it on whatever they are given.
- Ring Roll: src/roll6.js (physics `rrStep`, fixed 5 ms steps, no chance in it), arc6('roller'), score through comp.darts as `rollBest`. Replay: demo-play.js `roller`. That finishes Kason's idea list.
- Darts Duel: rules `DUEL` in src/games.js, `g.duel` in server/games.js (match kept on the player record), stage src/duel6.js, panel du* in games-ui.js, `NG.duel`. Replay: demo-play.js `duel`; abuse checks in e2e/sinks.js.
- Draw cost (batch6.js): merge areas are 60 m, `userData.flat` lets see-through floor decals merge, and Herd6 draws the limbs of everyone who moves from shared shapes (their own limb meshes sit on layer 5). Measure with e2e/perf.js.
- Slot tournaments (tour6.js; heats HEAT in server/games.js; panel tr* in games-ui.js). Real players join the heat that is filling, house regulars take the empty seats. Stands at -25.5, 142.
- The Big Spin (show6.js; rounds in server/games.js `g.show`; panel sh* in games-ui.js). The server decides all spins, `shPlay` plays them back in order, `swSpin6(v, ms, done)` turns the drum. Stands at 24.5, 118.8 on the entrance plaza.
- Dec 23, afternoon: The Penthouse (pent6.js, server/penthouse.js, comp.pent). The suite is a THREE.Scene of its own: `phSwap6` swaps scene/picks/solids, so anything that changes the casino floor while someone may be upstairs must run in `hall6(fn)` (casino.js). Players carry `room` in lobby.pos and only see people in the same room. Test: `node e2e/penthouse.js PORT OUT server|browser`. Companies may be opening the demo now: publish docs/ only after a local replay, and roll back at once if it breaks.
- Dec 23, 10:30 AM: The Sign Shop / Name a Table (sign6.js, server/tablenames.js, comp.sign; `SG6.at` holds where each table's plate hangs, a new numbered table needs a price in tablenames.js). Live boards redraw through `redraw6` (batch6.js): only in view, one per frame. The map list goes everywhere, tested by `e2e/goto.js URL`; `e2e/blackcard.js` buys the Black Card on a real server. Arrival cards never cover a game (xmas-ui.js now holds only the weekly Blast Off note).
- Dec 23, 5:15 AM: Stop the Light (light6.js, spot x 22.8 z 71 beside the right escalator; arcade games share AR/arcStart6). Quality ladder `tune()` in casino.js, tested in test-fixes.js. Pitch pictures: e2e/pitch.js. Played through and fine: Sky Run (e2e/parkour.js), High Limit poker and blackjack (demo-play hipoker,hibj).
- Dec 23, 4:45 AM: Pet Shop (pets6.js, comp.pet; pets walk the scene on their own, petsStep6). Each game panel needs its OWN `NG.<key>` (the Showroom once took `NG.cr` and broke Blast Off; test-fixes.js checks this). After any change to the floor or batch6.js run `node e2e/walkseen.js URL`: your character must stay visible while walking. Before publishing, replay the games with e2e/demo-play.js.
- Dec 23, 4:15 AM: Sky Studio on level 4 (studio6.js, comp.screen; ADTV.take overrides the ad list for 20 to 60 s, then a 2 minute gap, SCREEN_GAP_MS) and Air Hockey (airhockey6.js, best score airBest). A piece can take `hover(ray)` as well as press/rub/drop.
- Dec 23, 4 AM: Hall of Gold (statue6.js, server/statues.js), Hoops + Mole Mania (arcade6.js), The Showroom (cars6.js, comp.car; rig pose 'drive' in people.js; cars hide while seated or on the Sky Run). To add a piece: file in src/ + build.sh line, G6_AT/PIECE6 in pieces6.js, cpDef/open/close hooks in casino5.js, NG_TITLE in games3d.js, NG_NAMES/NG_BLURB/html map/ng3Open/ng3Sync/click chain in games-ui.js, CZ_GO in casino-ui.js, handler in comp.js, a check in e2e/demo-play.js (money pieces also in e2e/sinks.js).
- Economy: 26 bots, 55K calls, no chips made or lost; restart.js: nobody lost chips. The fleet's "wager race never finished {quit: host}" is test noise (the quitter leaves the room it listens to).
- 6.0 update note, splash (GRAND) and quiet notice are written; the date says January 2027. The demo shows only the newest note.
- To add a piece like these: a file in src/, a line in build.sh, `G6_AT` + `PIECE6` (pieces6.js), `cpDef`/open/close hooks (casino5.js ~2498-2581), `NG_TITLE`, and the `ngOpen`/`ng3Sync`/html map in games-ui.js, `CZ_NAMES`-style go-to list in casino-ui.js.
- Left: Kason's loved list (penthouse, bingo hall, coin pusher, supercars, gold statue, screen takeover, party, big spin show, slot tournaments, darts duels, full-size arcade classics); harmless pocket upstairs near (-46.5, -23).

# LATEST (Dec 22, 11:25 PM ET). Work branch: `claude/project-thread-po69zs`

**Done:** 4-level floor filled, lifts, Sky Lounge, Keno/Plinko/Hi-Lo/Video Poker/scratch as real pieces (`src/pieces6.js`), lag fix, demo online, ad screens, 13+ line and `public/privacy.html`, 8 pitch pictures.
- **Demo:** https://kasochip-png.github.io/felt-poker/ is `docs/` on this branch (GitHub Pages). Publish with `sh build.sh && node demo/build.js docs`, commit, push. `window.FELT_DEMO` marks it: no pop-ups, no sign-in, no private tables.
- **`src/batch6.js`:** folds still meshes into big ones per look and 30 m cell; originals sit on layer 5 (raycasters see 5 and 6). A script that moves, hides or recolours a mesh gets it cut back out by itself. `?nobatch=1` turns it off; `e2e/perf.js` counts draws (entrance 4,308 before, about 1,170 now).
- **Ads:** `src/adtv5.js` posters, `FELT_CASINO.adTour(i)`, `adPlaces`, `adNow()`; demo playlist is written by `demo/build.js`.
- **Panels:** `czPick` puts the open game away before opening the next one.
- **Tests and pop-ups:** the game hides pop-ups when `navigator.webdriver` is set, so hide that flag to test as a person.

**Next, in order:** main game with its real server after the lag fix (npm test, levels, walk, lobby, blastoff, parkour, chips3d, games-ui, live-server); flat games to 3D (darts/axe/archery, pull tabs, horse racing, then sportsbook/exchange/bank panels, craps extra bets); map redraw per level; slots into the old arcade space; full play-through and economy check; chip sinks; version, CHANGELOG, update note.

---

# Earlier plan (Dec 22, 7:52 PM ET). Work branch: `claude/project-thread-po69zs`

**Standing rule for every game (Kason, Dec 22):** never build a game that plays in a menu or on a flat 2D display, and convert every existing one that does. The play happens in the 3D world with things that move (cards dealt, balls, wheels, reels, chips). Small on-screen help (chip count, odds, rules button) is fine. Server rules and odds stay as they are.

**Kason approved the round-hall floor** ("loving it") with changes: bigger map, water, statues, games spread out, no arcade booths, all real 3D; no blue floor; 3-4 levels looking down on the centre; more tables and seats.

**Floor: done and pushed**
- `src/levels6.js`: 4 levels (`LV6`), `UP5 * level` high; ring decks r 24.2-33.6 round `R6` (0,56); `LEVEL6` arcs, `ESC6` spiral escalators, bridges to the old upstairs. `floors5/surf5/lvl5/lvlOf5/navPath2/flights5` in casino5.js handle any level; `solids.lvl` = level number or 'all'; a pick's `userData.lvl` = its level, `y` = UP5 * lvl.
- `src/court6.js`: water court (`C6`), statues (`statue6`, `STATUES6`), koi river, waterfalls, The Reef, `AREAS6` floors and `CARPET6` colourways. `FRONT_Z` 158, ceiling 24. Exchange z 96.5, Sportsbook z 97, Boutique z 116.5, Speedway doors z 117.

**Kason's goal for the night (7:51 PM ET): pitch pictures ready by morning, about 6 AM ET.** So first finish and fill what the camera sees on every level (step 1, the lifts, the 3D game pieces), then retake the full set (4-6 best views plus the TV ad shots) into `/mnt/project-files/felt-pitch/` in place of the old ones, checking each closely for empty areas, clipping and odd light. Then the rest. `node e2e/levels.js` checks that every table on every level can be reached.

**Floor: next steps, in order**
1. Fill the levels. Usable angles between columns (columns at 15, 45, 75... degrees; escalators 20-46 and 134-160): 0, 180, 210, 240, 300, 330. Level 1: 2 more Hold'em (0, 180), 2 more blackjack (210, 330), In-Between. LAYOUT entries need new `slot` numbers and an index for `byGame` in `setLive` (casino.js) because slot 4 is the high-limit table.
2. Glass lifts at 240 and 300 degrees, r 22.6 (in the atrium, facing the hall), a level picker and a ride. Add levels to `CZ_GO` and `goTo`.
3. Arcade booths out (`NG5` / `ngCabinet` / `ngVideoPoker` in games3d.js), each game a real moving piece: giant Plinko board (left wing of the court, about (-32,133)), Keno ball machine, Hi-Lo table, Video Poker as a card table, scratch counter, chip toss lane, chip tower (level 2). `cpDef`/`CP_MACH`/`CP_SCREEN` place the chips.
4. Leave room: level 2 for the arcade-style games, level 3 (Sky Lounge) for penthouse doors, supercar display and player statues.
5. Redraw the in-game map (`CZ_ZONES`, `CZ_MZ`, one plan per level). Slots on the right into the old arcade space (z 12-30).
6. Test: walk.js, lobby.js, blastoff.js, parkour.js, plates.js, lite mode and draw calls. None of these has been run on the 4-level floor yet.
7. Retake the ad pictures in `/mnt/project-files/felt-pitch/`.

**Then:** list every game that still plays in a panel or on a flat screen and convert them, most played first (Keno, Hi-Lo, Video Poker, Plinko, scratch-offs, stacker, chip toss, pull tabs, slots reels check, chess, sportsbook is fine as a board); full play-through and economy check; single-player demo; ad emails; chip sinks (Make it rain, Black Card, auction house); version, CHANGELOG, update note.

**After the demo (Kason loved all of these; free chips only):** penthouse, bingo hall, coin pusher, supercars (display + race), then own gold statue for a week, take over the big screens, throw a party, big spin show, slot tournaments, darts duels. Arcade classics as full-size 3D pieces with our own names: claw machine, alley roller, basketball hoops, air hockey, whack-a-mole, stop-the-light.

---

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

## Gamealia release (single-player, game site), Dec 24
- `sh build.sh && GAMEALIA=1 node demo/build.js` makes gamealia/dist from the same code as the demo. gamealia/glue.js is the only file that talks to their SDK; gamealia/patch.js changes the page; `window.FELT_SOLO` marks this build in src.
- Pictures: `node gamealia/cover.js URL OUTDIR`. Upload file, pictures and page text: /mnt/project-files/felt-gamealia/. Nothing is submitted without Kason's go.
- Rewarded ads are off (REWARDS in glue.js) until Gamealia's ads are live. Multiplayer comes as an update: needs chat reports and Gamealia logins.

### First-minute guide for new players (Dec 24, branch claude/project-thread-xl5dlx): PASSED
On only when FIRST_NIGHT=1 (the Gamealia build sets it through FELT_SOLO in demo/shims.js). `src/first-ui.js` = the line under the top bar, `src/guide6.js` = the light over the next game and runway lights to the rocket, `firstTick` in server/comp.js = five goals paid once each, plus up to 3 lost first rides given back (1,000 at most each). Test: `node e2e/first-night.js URL OUT` on the Gamealia build (all five goals, chips match the server, skip); `BUST=1` for the refund. Kason, Dec 24: "not overwhelming", so keep it to one short line at a time. Main game accounts start at 0 chips, so the first bet and the pet goal need a plan before turning it on there.
- Loading on Kason's Mac (Dec 24, public demo, real graphics chip): 12.4 s to open. Files 1.3 s, building the floor 3.4 s, merging it (batch6.js) 3.5 s, first drawing about 1.8 s, waits between the stages about 2 s. So our own script is the biggest part there, not the graphics chip. Measure with e2e/load-time.js and e2e/load-profile.js.

## Dec 24, 5:15 PM ET: Gamealia version 2 and the player copy
- Loading on the MacBook: 12.4 s -> 8.1 s (merging in batch6.js, indexed shapes). Quality (near, fx, bloom, sharpness) is picked in calm6 (lean6.js) behind the loading screen and remembered in localStorage `feltQ6` for a week. The MacBook ran 38-58 fps before that last change; the change itself is NOT timed there.
- `e2e/frame-profile.js URL stop` shows script time per frame; `gamealia/release/timing/` is a readable copy for timing on the MacBook: delete it once timed.
- `gamealia/release/felt.zip` is version 2: not uploaded yet, the MacBook's Chrome was out of reach from 4:35 PM.
- Always run `sh build.sh` before `demo/build.js` (it reads public/), then `git checkout public`.
- `PLAYER=1 node demo/build.js` -> gamealia/player: same game, no company's code, no advertiser labels, opens even where a site's frame blocks storage. Zip: /mnt/project-files/felt-player-copy/felt-player.zip

## Dec 24, 11 PM ET: version 2 is final
- New: src/unseen6.js (tiny far things are not drawn), checked with e2e/unseen.js. MacBook, back to back: drawing takes 21-33% less than the old demo; 60 fps against 53-60 when the Mac runs at full speed. The Mac's own speed swings 4x between runs: always run a fixed loop in the same frame and compare the ratio.
- The timing copy is removed from the branch; it stays at commit ca5b74c97821e70c93794c8e94dbcae0d6009ffc.
