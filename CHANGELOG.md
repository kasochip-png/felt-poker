# FELT update log

The same notes appear in the game under **Menu → Update log**.

## v5.1 · Jump, climb and play together (Dec 14, 2026)
- Space jumps; Sky Run parkour course around the Grand Wheel with checkpoints (C), timer and a server top-10 (comp.parkour).
- Stairs: landings at the top of both staircases; you stay between the rails; bots path via the landing.
- People: arms and legs for every character (src/people.js); guests sit and play at every table type; poker room stays busy; a guest takes the chair when a bot joins your table; bot tells at casual tables; build-your-own bot.
- Perf: lighter Chromebook mode (fewer polygons, Lambert shading), pixel-ratio bug fixed, decorative cards in an atlas, shader precompile; smoother remote players; reconnect/rejoin, slow-connection note, battery saver.
- Graphics: procedural surface library for carpet, marble, walls; new chairs; environment reflections.
- Games audit: In-Between min-to-50x bets with posted odds and jackpot, blackjack seat/chip fixes, slot payout wording; multiplayer sync fixes.
- Seated Look around: scroll pulls the camera back over the floor.

### Lucky 10, jackpots, bug reports
- Lucky 10: the first 10 minutes of every hour, 7s land more often on the slots (reel weights SLOT_W_LUCKY, about 101% back instead of 93%). Server sends felt.lucky on connect and when it starts/stops; slots sheet shows the strip and a countdown; LUCKY_EVERY_MIN / LUCKY_MIN env for tests.
- Jackpot broadcasts: Triple BAR or better on slots, or a roulette profit of 10,000+, is announced to everyone else online (felt.jackpot toast, at most one per 4 s).
- Report a bug: Menu → Report a bug (signed in or guest, 5 per hour). Saved to felt_bugs (Postgres) or the bank file, logged as BUG REPORT, readable at /bugs?key=ADMIN_KEY when ADMIN_KEY is set.
- e2e/live-server.js checks all of this with no browser.
- New games: Casino War, Hi-Lo, Red Dog, Baccarat, Sic Bo, Keno, Three Card Poker, Let It Ride, Ultimate Texas Hold'em, Crash, Video Poker (Jacks or Better), Plinko and Scratch-offs (Menu → More games, real bank).
- Head-to-head records: the Players tab shows your all-time chips won or lost against each friend.
- In-Between survival mode: everyone starts on 500, no re-buys, and the last one standing takes the jackpot.
- Casual tables: start a vote on a house rule.
- Casual tables: the host can name co-hosts.
- Blackjack: optional play up to 3 boxes at once (host rule).
- Hold'em: optional all-in or fold tables (host rule).
- Blackjack: optional table progressive jackpot for A♠ J♠ (host rule).
- Blackjack: optional resplit aces (host rule).
- Hold'em: optional cap-limit tables (host rule).
- Hold'em: optional bomb pots and an ante-only mode (host rules).
- In-Between: optional rising ante that doubles every 10 rounds (host rule).
- In-Between: optional double or nothing on a red/black flip after a win (host rule).
- Poker tables show your stack-to-pot ratio (SPR) after the flop when win odds are on.
- FELT Pass: double XP every weekend, and a bonus lucky box for every 1,000 XP after the last tier. Your account anniversary now brings a gift.
- Boutique: save up to 5 outfits and switch between them.
- Lucky boxes: every fifth box without a new item now guarantees one.
- Roulette: pick a European, French, American or Lightning wheel.
- Game odds: a new menu page shows how much each game pays back over time.
- Blackjack: a Bust bonus side bet the host can turn on. The more cards the dealer busts with, the bigger the pay, up to 250 to 1.
- Pull Tabs: tear open five windows on a cardstock ticket. Three of a kind wins up to 500 times the ticket.
- Pai Gow Poker: split seven cards into a High and a Low hand, with a one-tap House way.
- Set a daily loss limit in the menu. Lowering it works right away; raising it takes a day.
- Settings: choose how fast cards are dealt, press X at a table to hide your cards, and a pure black room for OLED phones.
- Poker hosts can turn on the 7-2 game: win with 7-2 offsuit and everyone else pays you a big blind.
- The More games menu shows the games you played last at the top.
- Settings has a Size choice to make everything bigger or smaller.
- Blackjack: three wins in a row lights up your seat with a 🔥 streak count.
- Boutique: a wish list that tells you when you can afford an item.
- Settings: choose a sound pack (Classic, Arcade, Minimal or Wood and clay).
- Practice: an Opening chart of hands to raise from each seat.
- Grand Wheel: every 5th spin is a Super Spin worth 2x to 5x.
- Make it yours: share your table look as a short code, or paste a friend's.
- Craps: Buy 4 and 10 at true odds less 5%, and Lay 4 and 10.
- Roulette: Show hot and cold colors the board from your last 100 spins.
- Settings: Streamer mode (blurs the room code, names and your cards until you hover) and an Easy-read font.
- Craps adds Hard 4/6/8/10, Horn, and Press / Same bets buttons. Roulette can save up to 4 favorite layouts.
- Left-handed option in table Settings flips the action buttons.
- Practice (Menu): card-counting trainer and a "who wins?" showdown quiz, free.
- Blackjack: bets can't be NaN or negative, changed bets need Ready again, un-readied bets are still dealt, no duplicate cards when the shoe runs out, Max bet button; host options for dealer hits soft 17 and 6-Card Charlie.
- In-Between: sliders reach the top bet, ante refunds when players drop, optional mercy rule (a post costs 1x).
- Hold'em: position tags (UTG … BTN), SPR after the flop, outs to a straight or flush with the odds of hitting, a "why it won" line at showdown, Copy hand as text, expert bots never bet when raising is closed.
- Tables: hotkeys don't fire behind menus or on Ctrl/Cmd combos, no false "You win the table!" when alone, host welcome note, Mute a player, private player notes (Calling station, Maniac, Nit, Shark, Fish).
- Casino: Online now list (hover the online count, or Friends), leaderboard shows 5,000+ chips only, 1,000-chip slot bet, Boutique "Surprise me".

## v5.0.1 · Roulette, made clearer (Dec 14, 2026)
- Roulette wheel stops with the winning number under the marker and the ball in that pocket (the marker used to point at a random pocket).
- Result shows Red/Black and Odd/Even.
- Odds checked over 1,000,000 spins: red 48.65%, black 48.62%, zero 2.73%; every bet returns about 97.3%.
- Fewer floor guests when many players are online (110 alone, 65 at 10 online, 15 at 20, 10 beyond).

## v5.0 · The Grand Update (Dec 14, 2026)
- Accounts rebuilt: full-screen sign-in (CZ.gate → .czsheet.gate), Postgres bank, signed device snapshot restore. Grand splash leads with it; old "What's new" modal only shows to signed-in players.
- New menu: profile card (name, chips, Pass level) + tile grid.
- FELT 5 floor (src/casino5.js, v5Wanted(): after RESET_AT or ?v5=1): Bellagio-style racetrack, poker room, slot pods, bar (stools, drinks), conservatory tree (click presents), Lounge (live leaderboard screen), darts, nav grid + A*.
- Second story at UP5 = 6 m (ceilH 15): MEZZ5 galleries + overlook bridge, STAIRS5 (surf5 height rule, lvl-aware resolve/obstacles, navPath2 across floors), axe throwing + archery (range5, comp.darts {game}), overlook tables, art, benches; crowd uses both floors.
- FELT Pass (SHOP.PASS, comp.pass/addXP), free spins (big pot = free spin), lucky boxes. Walk-in table bots (driver.walkIns, WALK_SCALE for tests); tables start with 1 bot (blackjack 0).
- Season reset at RESET_AT (chips mode). Tests: e2e/v5flows.js, e2e/walkins.js, e2e/walk.js URL?v5=1.

## v4.11 · Invite friends, way bigger (Dec 13, 2026)
- REF_HANDS 5, REF_BONUS 2500, REF_WELCOME 1500, REF_MAX 50; SHOP.REF_MILES (3/5/10 friends: chips + b_ruby/b_plat/b_diamond, gift-only).
- New invite modal (reward track, stats, link + share); 3D inviteKiosk (pick kind 'invite') by the doors. e2e/comp.js checks the bonus from refer.bonus.

## v4.10 · A living casino (Dec 12, 2026)
- Crowd: setCrowd(n) client guests (avatar + faint tag) wander crowdSpots via pathTo; czCrowdFor(online) = clamp(13-2n, 2, 12).
- Seated Look around: header button (in3d), pointer-lock mouse look in bd, Esc/click returns (opts.onLookEnd).
- engine spreadEmpty(); comp tables seat starting bots spread (round(k*n/(nb+1))); bot fills and joins use spreadEmpty.

## v4.9 · The casino floor, rebuilt (Dec 12, 2026)
- T.grand (lux): ceiling 11 (ceilH), grandFloor (ornate carpet + marble walkways), grandCeiling (coffers, downlights, dome, chandeliers; hidden when camera is above), pokerRoomWalls (+ doorway pathing in pathTo), pitPodium, tableSign per numbered table, wayfinding signs, slot rows 5-8, craps #9 roulette #10, slot stand points follow rotation.

## v4.8 · Bigger present openings (Dec 12, 2026)
- Full-screen #gfx sequence (drop, shake, hard shake with rarity glow, flash + sparks + beam + lid fly, prize card with count-up). Click skips. Rarity per prize (GIFT_RAR).
- Locked state: live countdown #gCount (gDur), lock badges. Near prompt prefers what you face. e2e/gifts.js (locked|open, GIFT_START_MS for open).

## v4.7 · Walk and look like a real game (Dec 12, 2026)
- Mouse look with pointer lock (click the floor while walking; click/E plays the nearby game; Esc frees the mouse). A/D strafe, arrows turn.
- Collision rewrite: tight boxes per object (round wheel), resolve() pushes out even from inside a box; unstick() on roam start fixes the frozen-after-slots bug.
- Shop button + Get props chip; 3D sign SHOP. e2e/walk.js enters and leaves every game and checks you can still walk, plus floor reachability.

## v4.6 · Cleaner table screen on computers (Dec 12, 2026)
- Desktop in3d: #stage absolute over .main, dock pinned to the bottom as one band (cards+odds | actions), tray hidden, seat plates scale .88.
- Seated camera starts closer and backs off until seats sit above a 250px control band (lim from innerHeight).

## v4.5 · Props you can use (Dec 12, 2026)
- New shop slot `hand` (Props): p_coin, p_dice, p_balloon, p_popper, p_fan, p_sparkler, p_trophy (with `verb`).
- casino.js: propModel in a floating hand, useProp() animations + instanced confetti/spark bursts (stepProps), F key, API useProp/prop.
- casino-ui: #czProp button, Boutique Mine tab; ui.js: table prop button → fx kind 'prop' bubble (propResult). e2e/props.js.

## v4.4 · Know when friends sit down (Dec 12, 2026)
- Server emits `comp.friendsat` to online friends after a competitive buy-in (not solo; once per player+table per 10 min).
- Casino shows a top card (name, Table N, game, stakes, Join → sit sheet for that table); friends list shows Table N. e2e/friends.js checks the alert.

## v4.3 · New slot machines (Dec 12, 2026)
- 3D slot banks rebuilt: graphite cabinets, brass frame, instanced spinning reels (attract mode), marquee per machine.
- Slots modal: SVG symbols, curved-glass reels, blur while spinning, BANK/BET/WIN meters with count-up, Space to spin; cinematic only for 50x+.
- Classic FELT is casual only when the 3D casino is available (no competitive tile, no bank pill, no comp tables in its lobby).

## v4.2 · Craps is open (Dec 12, 2026)
- 3D craps table (layout texture, tub walls, padded rail, tumbling dice) at (16,-10.4); roulette moved to x 25.4.
- Shared rules in src/craps.js (pass, don't pass, place 6/8, field, any 7, any craps); server `comp.craps` rolls with crypto and keeps line bets in stats.craps.
- Craps modal with CSS 3D dice; fun-chip craps in Classic FELT.

## v4.1 · Better tables, better views (Dec 12, 2026)
- Blackjack cloth layout (betting circles, payout arcs); richer felt for poker/In-Between (fitUV so the cloth isn't tiled).
- Gold inlay, cup holders, under-rail light strip, In-Between dealer rack.
- Night-city panorama with per-window slices and a glass sheen.

## v4.0 · A real casino floor (Dec 12, 2026)
- Room 68 wide: Poker Room (tables 1–4), Table Games pit (blackjack 5–6, In-Between 7–8), roulette, 5 slot banks.
- Table numbers on pills, felts and the in-game header; you sit at the table whose code you joined.
- Water wall + basin, lounge/bar, cashier cage, carpeted promenade with planters and lamp posts, entrance doors.
- Zone carpets, more windows/columns, overhead key light (no floor glare).

## v3.9 · Accounts that just work (Dec 12, 2026)
- Device remembers you; a name is required before playing (no closing the sheet without one).
- Find-your-name search on the sign-in sheet (comp.names).
- Server signs an account backup (HMAC) that the device keeps; comp.auth restores a wiped account from it (bank includes chips that were on tables).
- e2e/accounts.js covers all of it.

## v3.8 · Smoother walking (Dec 12, 2026)
- Your character uses a soft blob shadow, so walking no longer re-renders the shadow map every frame.
- Static room parts merged into fewer draw calls.
- Pixel ratio capped at 1.5x on high-DPI screens.

## v3.7 · Play on the real table (Dec 12, 2026)
- Sitting down looks down at the real 3D table you walked to; cards, chips and name plates are pinned onto it at each chair.
- Drag to look around from your seat; it settles back on the table.
- Camera fits the table above the controls and centers it beside the side panel.

## v3.6 · Turn, look and zoom (Dec 12, 2026)
- A/D and left/right turn; W/S walk. Drag to orbit and tilt the camera, scroll to zoom.
- Smoother, frame-rate independent follow camera; static parts merged to cut draw calls.

## v3.5 · A real tree and nine real presents (Dec 11, 2026)
- New detailed Christmas tree (branches, garland, baubles, lights, star, brass planter).
- Nine different 3D-rendered presents in the gift picker; opening animation with the lid flying off.
- Competitive tables dealt by the server (no stalls); leaving mid-hand always returns your chips.

## v3.4 · First person at the table (Dec 12, 2026)
- Seated view from your own seat at the real 3D table, with players and bots sitting across from you.
- Look around button: hide the table and drag to look around; snaps back on your turn.
- Each bot has a fixed outfit. Chairs now face the tables.

## v3.3 · Modern luxury and holiday gifts (Dec 12, 2026)
- New Modern Luxury map (dark marble, walnut, warm light, snowy skyline) replaces the Vegas map.
- Spawn in third person behind your character.
- Christmas tree with nine gifts; from Mon Dec 14 open one a day (same nine for everyone, you pick). Gift-only holiday cosmetics.

## v3.2.1 · Sharper and fresher (Dec 11, 2026)
- Fixed blurry graphics on frame-rate-capped browsers; quality only drops when it really helps.
- Updates always load the newest files.

## v3.2 · Open world, part 1 (Dec 11, 2026)
- Walk anywhere with W A S D / arrow keys (joystick on phones); press E at a table to play. Drag to turn, Esc for the overview.
- Every table sits inside the live 3D casino while you play.
- Your cards lie face down on the felt, with a Hide/Show cards button.

## v3.1 · Smoother and easier (Dec 11, 2026)
- Graphics tune themselves to your device to stay smooth; phones are no longer capped at 30fps.
- Shadows are drawn only when something moves.
- Phones start in smooth mode at the tables.
- Sign-in remembers your player name, with a clear New player / I have a player switch.
- Invite friends from the gold button at the top (+1,000 for you, +500 for them after 10 hands).

## v3.0 · The Casino (Dec 11, 2026)
- A full 3D casino is now the main game. Tap a table and your character walks over and sits down.
- Everyone gets a 10,000-chip stimulus check, and new players start with 10,000.
- The Grand Wheel sits in the middle of the floor: free spins every 4 hours plus a daily login bonus.
- The Boutique: spend chips on hats, ears, glasses, capes and pets for your character.
- Roulette joins Hold'em, Blackjack, In-Between and Slots.
- Live player counter and friends: send requests, see where friends are playing, and join their table in one tap.
- Vegas is the first casino look. Modern Lounge, High-Roller Room, Neon Night and Sunset Rooftop are coming next.
- The original FELT is still here behind the Classic door, with free chips and room codes.
- Chips are play money only. Nothing can be bought, sold or cashed out.

## v2.9 · Fairer competitive tables (Dec 11, 2026)
- Play now matchmaking, fewer starting bots, a raise cap per street, full re-buys, calmer chip animations.

## v2.8 · Big moments (Dec 11, 2026)
- Big-hand cinematics, all-in spotlight, time bank, last-hand recap, daily streaks, slots.

## v2.7 · In-Between (Dec 10, 2026)
- A third game: In-Between (Acey Deucey), casual and competitive.

## v2.6 · Competitive mode (Dec 10, 2026)
- Saved chip banks, lucky wheel, buy-in/cash-out tables, solo vs bots, leaderboard, refer-a-friend, parody pro bots.

## v2.5 · Smoother play (Dec 10, 2026)
- Lag fixes, new character bots, clearer bot picker, while-you-wait toys, new rooms and felts.

## v2.3 · Public lobby (Dec 7, 2026)
- Open tables, reactions and throwables, instant blackjack betting.

## v2.0 · FELT launches (Dec 6, 2026)
- Multiplayer Hold'em and Blackjack with room codes, expert bots and a 3D table.
