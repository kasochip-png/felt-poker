# FELT update log

The same notes appear in the game under **Menu → Update log**.

## v6.0 · The biggest update yet (January 2027, ships when Kason says go)
- New floor: round hall, glass dome, four levels, water, statues (levels6.js, rotunda6.js, pieces6.js). Every game is a real 3D piece with real chips; nothing plays in a menu. New horses, darts, axe, archery, pull tabs, bank vault, exchange, sportsbook stadiums, craps extra bets.
- Map: overhead pictures rendered from the real floor (map6.js).
- Chip sinks: Make It Rain (rain6.js, comp.rain), The Card Room (card6.js, comp.card: 75K / 2.5M / 100M), Auction House (server/auction.js, auction6.js, comp.auc: eight treasures, bids held and refunded, survives restarts, opening price +20% per copy sold up to 10x).
- New games, all real pieces: Coin Falls coin pusher (pusher6.js, g.pusher, 93.2%), The Claw (claw6.js, g.claw, 93%), Bingo Hall (bingo6.js, g.bingo.*, 92.2%, one shared draw, pays by how early the line comes).
- Fixed: 14 places in the map's All places list did nothing (goTo falls back to the piece's own name; test e2e/goto.js), and going to levels 3 and 4 checked for obstacles on level 2.
- The old Christmas welcome card is now a weekly Blast Off reminder that never covers a game.
- Fixed: going straight from Blast Off to another game kept the Blast Off camera.
- Live boards are redrawn only when in view, one per frame, and less often far away (redraw6 in batch6.js).
- Fixed: Hoops let you keep shooting after time ran out while a ball was in the air.
- Stop the Light (light6.js): full-size arcade ring of 40 racing bulbs with a red button, free skill game, best score lightBest.
- Smoother: the quality ladder tries every step (glow, resolution, small far things, shadows) and helps very slow machines; walking maps are built behind the loading screen.
- Fixed: your character (and other players) could vanish for up to three seconds after starting to walk (batch6 specks used a remembered position).
- The Pet Shop (pets6.js, comp.pet): Mittens 75K, Biscuit 600K, Tux 3M, Ember 40M. Yours for good, follows you, everyone sees it.
- The Sky Studio (studio6.js, comp.screen): 50K, 250K or 1M puts your character on every big screen for 20, 40 or 60 seconds. One at a time, two-minute break after each so the regular screens and ads stay on.
- The Showroom (cars6.js, comp.car): Comet 750K, Midnight 7.5M, Aurora 75M. Owned for good, driven on the floor (X), hidden while seated and on the Sky Run. Free one-minute test drives.
- Air Hockey (airhockey6.js): one minute against a robot that gets sharper as you score. Free, best score saved (airBest).
- Hoops and Mole Mania (arcade6.js): full-size free skill games, best score saved (hoopBest, moleBest), Pass XP through comp.darts.
- The Sign Shop (server/tablenames.js, sign6.js, comp.sign): your name on any of the 22 numbered tables, 50K on the floor, 100K on the balconies, 500K in High Limit. Same take-over rule as the Hall of Gold.
- The Penthouse (server/penthouse.js, pent6.js, comp.pent): a private suite for 10M with six furnishings (500K to 15M) and 5-minute parties (1M). Friends can come up while the owner is in; a party lets everyone in. Free model suite. For show only, nothing touches the odds.
- The Big Spin (show6.js, g.show, SHOW in games.js): drum-wheel game show against two house contestants. Win pays 2.6x, exactly 100 adds 1x. 95.2% with best play (1M-round simulation). The round is saved on the player, so a restart never costs the stake.
- Slot tournaments (tour6.js, g.tour, TOUR in games.js): heats of six, 15 spins, pays 3x / 1.7x / 1x (95% for every seat). Unused spins are played at the end, entries are refunded if the server stops mid-heat.
- Ring Roll (roll6): the arcade ramp as a full-size machine by the entrance walk. Nine balls, real rolling, a hop, rings and cups; free, earns Pass XP.
- The film look (film6.js, casino.js): soft edges on every box, rim and cut-out, smoother round shapes, uneven shine, real glass, glow with antialiasing, contact shadows, focus blur behind the game you sit at, dust in the light. New padded chairs, slot cabinets, Grand Wheel, counters, solid gold letters, silk panelled rooms, leaves, rocket, vault, fountains, statues. Light mode keeps the simple versions.
- Smoother: far things are drawn with fewer corners, small parts across the hall are left out, and rows of the same thing only send the ones in view (batch6.js LOD6, thinLook, fineLook). The new look draws fewer triangles than the old one.
- Ad setup (src/ads.js, off by default): one door for any ad company, full-screen breaks only with nothing at stake, chips for watching checked by the server (AD_REWARD, AD_DAILY), wall-screen ads with from/to dates.
- Darts Duel (duel6): five darts each against Pip, Ozzy or Nova at one big board by the entrance. You aim with the mouse, the server adds the scatter; a perfect aim returns about 95% against each. One broken animation no longer stops the picture.
- Smoother: the opening view takes about 30% fewer draws (floor shadows merged, arms and legs of moving people drawn together in Herd6, bigger merge areas).
- Fixed: the side panel faded in from nothing on every update, so it blinked each time a chip went down.
- Hall of Gold (server/statues.js, statue6.js, comp.statue): three plinths, 100K / 1M / 250K, a gold copy of your character. Taking one costs +25%, the price falls back over a week. Chips are gone for good.
- Fixed: the river's gold edge changed the shared gold material, so gold trim everywhere drew through things in front of it on low-resolution screens.
- Player positions no longer clamp at the old floor size, so others see you in the right place on every level.
- Santa flights stop Dec 26. The Dec 19 "chips halved" notice is gone.
- Tests: npm test, node e2e/demo-play.js URL OUT list, node e2e/sinks.js, node e2e/blackcard.js, node e2e/fleet/fleet.js, node e2e/fleet/restart.js.

## v5.47 · Change your name or PIN (Dec 20, 2026)
- Kason: players can switch their names and PINs. Menu → Change name or PIN (casino). Server `comp.account` {act:'name'|'pin', cur, name|pin}; both need the current code; 5 wrong tries per account locks changes for 15 minutes.
- Names: same rules as sign-up, plus names that pass for the owner or staff are refused (names.js reservedName: kason, admin, moderator, owner, staff, official, system, mod). Once a day (stats.renamedAt), old names kept in stats.oldNames, modlog 'rename'. The account id never changes, so chips, bans, leaderboards, gifts and records stay with the account. Invite code is the player name, so it changes too.
- PIN: 4 to 6 digits; the owner account (isAdmin) changes its 8 to 32 character password instead and keeps the name Kason. A new code drops every saved sign-in for the account, signs out its other open devices (comp.banned) and gives this device a fresh token. ADMIN_PIN on Render is applied once per value, so an in-game password survives restarts; saving a different ADMIN_PIN later replaces it.
- Tests: node e2e/account.js (server, 34 checks).

## v5.46 · Blast Off: watch the whole flight (Dec 20, 2026)
- Kason chose "keep the rocket in view". blastoff3d.js: boAlt climbs slower (0.045u²+0.32u), the rocket hovers with a slight sway near BO_CAP, a floating multiplier sprite (countdown / live x / BOOM) sits beside it, and the seated camera rises and widens its FOV to keep the rocket framed.
- Server odds and payouts unchanged. Test: node e2e/blastoff.js URL?v5=1 OUT.

## v5.45 · A brighter Blast Off launch pad (Dec 19, 2026)
- Kason: the pad looked bad and black. Removed the near-black Blast Off rug from ZONES5 (casino5.js); the launch zone in blastoff3d.js is now light polished concrete with a dark lettering band, two glowing floor rings and four spotlight beams on the rocket.
- Gantry tower removed (it stood between the seats and the rocket).
- Test: node e2e/blastoff.js URL?v5=1 OUT.

## v5.44 · Economy reset (Dec 19, 2026)
- Boot, once (kv econ_div10_done, backup in kv econ_backup_1219, per-account stats.econ10): every account's bank, Chip Bank vault, stock shares and cost, and craps line bets divided by 10, rounded down; a leftover part-share is paid at the saved stock price. Prices, bets, rewards and limits unchanged.
- Second step (kv econ_x5_done, backup econ_backup_1219b, per-account stats.econ5): every account that isn't banned gets its current chips x5, so balances end at half of the pre-reset amount; take-backs made in between stay.
- Dec 19 to Jan 4 (Central): "FELT is being heavily developed" notice, shown once per visit (sessionStorage), then the regular notice returns.
- Security follow-ups: charlie 1 unbanned then banned at Kason's request; gifts from the hijacked account to charlie 2, Ben Ahrendt and justin icker taken back as far as their banks allowed.

 · Account security (Dec 18, 2026)
- Boot: every saved sign-in dropped once (SIGNOUT_ALL id, default dec18-security; kv signout_done).
- ADMIN_PIN env (set on Render by Kason, never in the repo, 8+ chars): new sign-in code for the moderator account, applied once per value; signs it out everywhere.
- Sign-in field accepts longer codes (sign-up still 4 to 6 digits).
- The moderator account can't sign in until ADMIN_PIN has been applied (kv admin_pin_v).
- One-time reversal (kv fix_dec19_charlie): takes back up to 1,006,000 given to "charlie 2" from the hijacked moderator account on Dec 19.
- Moderator actions saved in felt_kv 'modlog' (mod act 'modlog' reads the last 200). Moderator gifts capped at 1,000,000.

## v5.42 · Cards fix (Dec 18, 2026)
- ui.js pk3dCards: html.cards3d (which hides the flat board and seat cards) is set only when casino.js pkCards really drew the 3D cards (now returns true/false). Before, a seated view without a matching 3D table (bd.table missing) hid the flat cards and drew nothing.

## v5.41 · A bigger casino with a grand entrance (Dec 18, 2026)
- setBounds5 FRONT_Z 35.4 -> 47.4 (walls, ceiling, foyer marble, conservatory, front-wall board follow it); spawn at FRONT_Z - 4.4; medallion, inlays and door planters relative to FRONT_Z; map Z span 87.4.
- gardens5: two raised walnut garden beds (x 7.2..21 each side, z FRONT_Z-11..-2.2) with flower texture, lit cone Christmas trees; solids around each bed.
## v5.40 · Gifts for everyone (Dec 18, 2026)
- Moderator panel "Give everyone online" (mod act giveall, 1..100,000 per player, confirm dialog, 10 s cooldown): server adds the amount to every online player except the sender and notifies each. Test: node e2e/deploy.js.

## v5.39 · Every area has its place (Dec 18, 2026)
- zones5 (casino5.js, ZONES5): bordered rugs at y 0.016 + brass corner posts (visual only, no solids) under the Chess Lounge, Money Row, Race Book and Blast Off/Megapot corner.
## v5.38 · Portal to Rarefy, and safer updates (Dec 18, 2026)
- Rarefy portal (thread bvawae): purple doorway beside the Classic FELT door (kind 'classic', ud.portal 'rarefy'), czPortal -> https://rarefy.onrender.com/?from=felt; ?from=rarefy shows a welcome-back toast.
- Shutdown (server/index.js): SIGTERM/SIGINT runs global.feltStop hooks (games.js: refund crash bets not cashed out and unpaid race tickets, save megapot; markets.js: refund open sportsbook slips), disconnects every socket so house games settle, waits, then exits. Lounge escrow and table escrow already refund on boot.
- Owner Moderator panel: "Blast Off: 11x" (mod act crash11 -> GAMES.crashForce(11): the current round if still betting, else the next). Test: node e2e/deploy.js.

## v5.37 · Easier gifts from the owner (Dec 18, 2026)
- Meet bar for the owner (CP.me.admin) shows +500/+1,000/+2,500/+5,000 one-tap gifts (button.meetgift) plus Other… and Say…. Server lobby.act give: owner may gift from 16 m (others 6 m) and to accounts on the same network (school wifi); others unchanged. Test: e2e/xmas.js owner gift check.

## v5.36 · A brand-new rocket (Dec 18, 2026)
- Watch horse races (R) button never shows (raceCamStep5 show = RC5.on).
- blastoff3d.js boRocket: new body/ogive nose lathes (same 2.96 height so BO_CAP holds), gold/dark bands, tip, three portholes, two strap-on boosters with flame clones in the fire group.

## v5.35 · A calmer, merrier casino (Dec 18, 2026)
- Calm pass (casino5.js): coffer underside darker (color 0x8c7658, emissive 0.1), downlights on a checkerboard (half), dome blossom glass removed (plain warm glow), jumbo5 no longer built, tagFade5 range 16 -> 11 m.
- Carpets: base forest green #0e2318, center crimson #2a0c10.
- xmasDecor5: garland swags + two twinkling bulb InstancedMeshes along the balcony edges, the bridge, the front doors and every ARCH5 curve; wreaths on wall/racetrack columns.
- Wheel back at (0, 11); BO5 back at (-15.2, 29.8) with its board on the front wall; boAlt eases out under BO_CAP (HATCH - 1.4 - REST - rocket height) so the rocket never clips into the ceiling hatch.
- xmas-ui.js welcome card is now the 5.35 update card (key felt.crashnote535): what changed, Blast Off button, and a Get 25,000 chips button (mailOpen) when mailWants().

## v5.34 · Sky Run start moved (Dec 18, 2026)
- parkour5.js PK_A0 = 2.5: START behind the launch pad on the right (about 6, 3), clear of Money Row (markets3d.js, x 13.4) and the walk in from the doors.

## v5.33 · Money Row (Dec 18, 2026)
- Sportsbook, FELT Exchange (8 made-up stocks, fair random walk + news), Chip Bank (tiered daily interest on the day's lowest balance, max 7,500/day). Files: src/markets.js, server/markets.js, src/markets-ui.js, src/markets3d.js; details in HANDOFF-markets.md. stats.held (vault + share cost) counts toward the leaderboard and broke checks; open slips are refunded on SIGTERM. Tests: node src/markets-test.js; server FAIRPLAY_TEST=1 MARKETS_FAST=1: e2e/markets.js, e2e/markets-ui.js.

## v5.32 · A cleaner front door (Dec 18, 2026)
- river5 (ember ribbon on the ceiling + floor inlay) no longer built.
- Foyer planters: the pair at z 27 removed, the door pair moved to (+-5.2, 33.6).
- parkour5.js PK_A0 = 1.45: the whole Sky Run course rotated so START sits right of the launch pad (about 10, 12) instead of in the front-left walkway.

## v5.31 · Merry Christmas from FELT (Dec 18, 2026)
- Christmas: src/xmas5.js (inlined after casino5.js): camera-following indoor snow (Points, 500/1400 flakes, 3 m clear column around the lens), Santa's sleigh (santa5) flying the floor at y 11.6 for 20 s and dropping presents at TREASURE5 spots (+0.9, +0.6); walk into one -> opts.onPresent -> xmas.grab. server/xmas.js: a flight every ~9-11 min (SANTA_EVERY_MS, SANTA_FIRST_MS, SANTA_DROPS 6, SANTA_PAY 100, SANTA_DAY_CAP 15, SANTA_UNTIL Jan 2), one present per player per flight, moderators xmas.call (Moderator panel: Send Santa now). Client src/xmas-ui.js (+ test hook window.__xmas).
- Crash reminder: xmas-ui crashNote, once a day on the floor ("Take me there" -> czGoTo('blastoff')); tests skip it unless ?crashnote=1.
- Email reward: flat 25,000 (mail.js BONUS_MIN = MAX = 25000); also refused when another account on the same browser (stats.devs) already got it.
- Community goal stages (live.js): when a goal is hit the next stage starts at once (target + GOAL_TARGET x stage, who resets); a goal already done this week rolls to stage 2 on boot. goalPub n/target are per stage, plus stage.
- Moderators: meet bar owner amounts 500/1,000/2,500/5,000 (+ any amount), owner can type a message (lobby.act say + text, server checks isAdmin), the bar holds on the person you walked up to (12 m for the owner, 6-8 m for others). Moderator panel: quick amounts, "Message to everyone online" (mod act announce -> felt.announce banner #feltAnn).
- Test: node e2e/xmas.js URL OUT (server SANTA_FIRST_MS=600000 ADMIN_BEFORE_MS=9000000000000).

## v5.30 · Blast Off takes center stage (Dec 18, 2026)
- blastoff3d.js BO5 moved to (0, 11), the old Grand Wheel stage under the dome; betting stands at 30/150/210/270/330 deg so the ring opens toward the doors; gantry at -60 deg; the big board hangs behind the pad (BZ = Z - 5.7) facing the entrance; rocket scale BO_RKS 1.4.
- grandWheel(x, z, ry) takes a turn; casino5 places it at (-13.8, 29.4, 1.8) and the wheel camera follows its facing. Sky Run (PK5 center 0, 11) now circles the launch pad.
- Floor inlays, map zones (BLAST OFF center, WHEEL front left) and CZ_GO order (Blast Off, Horse racing first); one-sided HORSE RACES sign (NG5_SIGNS) at (12, 24.2).

## v5.29 · The Chess Lounge (Dec 17, 2026)
- Chess Lounge (Kason's Dec 17 spec): src/chess.js (FIDE rules, SAN, PGN, Elo, pari-mutuel math, bots; perft-verified), src/lounge-config.js (all tunables, CHESS_BOARDS_COUNT 4), server/lounge.js (server-authoritative boards, escrow journal in felt_kv with refunds on restart, clocks with lag allowance, 20 s first-move abort, untimed abandonment claims, spectator pool locked after move 5 / 60 s untimed, pair daily cap, same-device block, idempotent actions), src/chess3d.js (lounge at x -19..-9, z 7..21: Staunton pieces as instanced meshes, clocks, status wall, VIP dais), src/chess-ui.js + src/chess.css (dock, plates, flat 2D board, phone layout).
- Give Me Money Please board (beg.* events, same server file): 80-char pleas with tags and goal, 24 h, 2 h cooldown, tips 10..5,000, 10k/day received, 50k/day given, no self or same-device tips, laugh/heart, report/mute, funded stamp, Big Hearts plaque, say thanks.
- Follow-up fixes (Dec 18, from review): the daily loss limit now covers chess side bets and locking in a wagered board; tips from several donors at once can't overfill a goal or pass the author's daily cap; the same pair's daily cap and one-board-per-account are reserved before any await; settle journals the payouts it owes before paying (a restart mid-payout pays what's owed, never stakes on top); UI: late board replies and opponent pings no longer switch boards, plates fit beside the dock, 11th+ captures get a second tray row.
- Go to / map stops 'chess' and 'beg'. The lounge swallows letter keys while a board is open (V used to fire the celebration emote).
- Tests: node scripts/chess_beg_sim.js (rules + 500-match server stress + money conservation), node e2e/chess-ui.js URL?v5=1 OUT (server NEW_BANK=50000 TIP_MIN_HANDS=0 TIP_MIN_AGE_MS=0). Docs: docs/CHESS_AND_BOARD.md.

## v5.28 · Find your friends (Dec 17, 2026)
- casino.js friendNames (FELT_CASINO.setFriends / .friends): peers who are friends get a teal ring (scale 1.25) and a FRIEND tag sub; casino-ui refreshes comp.friends every 60 s on the floor and passes names in; the map uses them too.
- pitBoss5 (casino5.js): a tux NPC strolling the Table Games aisle (x -35.7) with stops facing each table.

## v5.27 · See the whole floor (Dec 17, 2026)
- casino.js occupancy5(list): per live render, one InstancedMesh of additive floor pools (warm under tables with people, near-black otherwise) and one of seat pips behind each chair (amber taken / emerald open), for every LAYOUT object with userData.seats.
- Map: czGoMenu now opens with a floor-plan canvas (#czMapCv, CZ_ZONES) drawing you (gold), friends (teal + name, from CZ.friends) and other peers; click a zone to czGoTo its key. M also opens it. Go-to buttons stay below.
- Room sound: AMB ambient bed in casino-ui.js (looped brown-noise murmur through a bandpass, slot chime pings, chip clicks), mixed per ambZone(pos) every 300 ms; -6 dB + 1.2 kHz low-pass while a sheet/modal is open; off with PREF.sound, when seated or hidden.
- PREF.dnd (menu: Do not disturb) suppresses the #czMeet bar.

## v5.26 · A calmer casino floor (Dec 17, 2026)
- Kason's Dec 17 lobby spec, first pass. czTop: identity (chips + Pass level) top left; right side = Comeback/Earn, Friends (online count badge #czOnline), Map (#czMap, opens czGoMenu, now top right), Shop icon, Menu (dot for updates/friend requests). Invite pill removed (menu). lux.css hides #czGo, #czRace, "Get props" (.czprop.get) and .lvgoal; menu gained Shop, Props and Community goal rows.
- Quick Sit card: czNear for poker/blackjack/In-Between tables shows table, stakes, open seats and a Sit down button (.qscard). czHover hides while a near card shows (one prompt at a time). Generic walk hint hides after 20 s.
- Rail race button during betting only near the window (x > 28) or the Race Book. Table pills and seated names in liveGroup only draw within 16 m of the camera (tagFade5). Brass floor inlays around the entrance medallion point to the wings.
- Tests updated: lobby.js (#czMap), earn.js (race via menu, #czMap), walk.js (props via menu). e2e/props.js is stale (no Sign in button on the new gate).

## v5.25 · Real cards on the felt (Dec 17, 2026)
- casino.js pkCards(list)/pkcTick: Hold'em cards as meshes on the seated table (shared card body + atlas face), dealt from the dealer spot, flip on up/down change, muck on removal; ui.js pk3dCards builds the list (board, each seat's two cards by seat angle; yours face up unless PREF.hidecards). html.cards3d hides the flat board and seat cards. Poker chip stacks moved out a little to clear your cards. Test: node e2e/pkcards3d.js.
- Phase 0 fixes: craps.js roll() rejects anything but two whole dice 1..6 and cleans one-roll stakes (NaN/negative = 0); comp-ui slotPull no longer writes fun-chip results into CP.me.player.bank and shows an error instead of silently ignoring Space when the bet is over the bank.

## v5.24 · Easier to get around (Dec 17, 2026)
- High Limit express lift (parkour5.js liftHL5): glass elevator at (-35.5, 0.45) in the Table Games room up to the left wing walkway. Mover type 'lift' (rides when someone stands on it, called from upstairs, returns after 6 s empty); PK5.all includes it so it works with the Sky Run hidden. FELT_CASINO.lift debug getter. Test: node e2e/lift.js.
- Go to 'track' (Race track window, 44.5, 15 facing the glass). Rail race camera button also shows during the betting phase ("Watch the horses at the gate").
- Kason (Dec 16): horse racing and High Limit felt out of the way.
## v5.23 · Blast Off and themed slot machines (Dec 17, 2026)
- Blast Off (src/blastoff3d.js, inlined after games3d.js): the shared crash round (server g.crash.*, unchanged math 0.99/(1-u)) drives a 3D rocket on a pad at BO5 (-15.2, 29.8): five stands (picks kind 'ng', game 'crash', ud.boA) in a ring, gantry, smoke, fireball and debris, a sky window in the ceiling (rocket clipped there; hatch shows the flight past it), a board on the front wall and a hanging sign. Sitting at a stand calls FELT_BO.focus: camera behind your seat follows the rocket; the sheet docks right (.bodock).
- games-ui: Crash renamed Blast Off; the round is watched all the time (window.FELT_CRASH) so the floor rocket always flies the live round; the sheet draws a 2D rocket view when not docked. Arcade Crash cabinet removed; Go to has 'blastoff'. pub() passes boA/term.
- Themed slots (src/slotskins.js, from Duet's commit b12c7ee): six themes over the same six server symbols, so odds are unchanged.
- MEGAPOT bank (VS5) turned to face the pad along the left wall (ngGroup takes L.ry; standing spot turns with it). Planter moved to (-20.6, 24.6).
- Tests: node e2e/blastoff.js URL?v5=1 OUT and node e2e/slotthemes.js URL?v5=1 OUT (server NEW_BANK=10000).

## v5.22 · Free chips for your email, and a tag for the owner (Dec 17, 2026)
- Email list pushed again: the card and button now offer a one-time 10,000 to 25,000 chips (steps of 500) for adding an email while signed in. Paid by the server once per account and once per email (`mail_bonus_keys` in felt_kv); players who joined earlier get it on their next sign-in (`mail.status`). Reminder runs to Dec 21, 11 PM Central; pop-up counters start over.
- Owner gifting: moderators (Kason) can give any amount with no daily cap, no 100,000 per-gift cap and no 10,000 bank floor; the walk-up Give chips row has an any-amount box for them. Everyone else keeps the old limits (server-checked).
- MOD / OWNER: rainbow badge over a moderator's name tag on the casino floor, at live tables, over your own tag, and at the 2D tables. The server marks only a socket that really signed in to a moderator account.

## v5.21 · More craps bets, roulette helpers and a daily limit (Dec 16, 2026)
- Ported from felt-live-features: Craps Buy and Lay #102 (018bc33), Press and Same Bets #120 (4139e58), Daily loss limit #208 (3b30bf8), Look codes #236 (8bdc125), Roulette favorite layouts #98 (077c1b2), Roulette hot and cold #119 (396af93), Grand Wheel Super Spin #213 (143d87e).
- Craps buy/lay and Press/Same also show in the 3D table sheet (More bets). The 3D felt itself has no Buy/Lay spots yet, so those chips show in the sheet only.
- Daily loss limit: server socket.use middleware blocks new stakes once a player's own limit is used up; WAGER covers comp.* and g.* games, including the 5.20 games, horse racing and crash.
- Left out: roulette wheel choice (b1595af, main's 3D wheel is single zero with its own Lightning), the odds sheet (176f5b0, its numbers were measured on the branch's games, and each table already shows its odds), the Boutique wish list (d74a296, main already has one).
- Tests: NEW_BANK=100000 node e2e/live-server.js; node src/odds-audit.js (new buy/lay edge check); node e2e/port-batch3.js URL OUT.

## v5.20 · Seven new casino games (Dec 16, 2026)
- Ported from felt-live-features: Casino War #85 (7ebdb6d), Red Dog #86 (eaa128a), Three Card Poker #8 (f3ebd19), Let It Ride #79 (d534cf8), Ultimate Texas Hold'em #9 (71351b4), Pai Gow Poker #78 (ecab986), Pull Tabs (07b009f). Rules in src/war.js, reddog.js, tcp.js, letitride.js, uth.js, paigow.js, pulltab.js; server handlers comp.war/reddog/tcp/lir/uth/paigow/pulltab use wrapP (one move at a time per player).
- One Menu row, More casino games (data-c="cardgames", casino-ui CG_LIST + cardGamesHTML), opens a list of the seven. The branch's per-game menu tiles and its own Hi-Lo and scratch-offs were left out (the live game already has both).
- build.sh loads the new rule files after engine.js (uth.js and friends read FE when they load).
- odds-audit: UTH ante-edge check now uses 150,000 hands (30,000 was too noisy and failed by chance).
- Tests: node src/odds-audit.js; NEW_BANK=100000 node e2e/live-server.js (45 checks; with the default bank the test account runs out of chips); node e2e/port-games.js URL OUT (plays each game in the browser, checks the bank and page errors).

## v5.19 · New table rules and a Practice room (Dec 16, 2026)
Ported from the older felt-live-features branch (ideas #5, #11, #13, #16, #17, #54, #56, #57, #58, #59, #67, #70, #72, #73, #76, #80, #81, #83, #90, #91, #92, #181, #187, #188, #196, #197, #233, #234, #237, #239, #249, #280, #334), one commit per idea, keeping the live version wherever both built the same thing.
- Left out because the live game already has its own: streamer mode (#192, live has lvStream), the duplicate quick games (Hi-Lo, Scratch, Plinko, Video Poker, Baccarat, Sic Bo, Keno, Crash), saved outfits, the lucky box pity timer, 2x XP weekends.
- In-Between mercy rule: the create-table toggle was already live but the engine ignored it; engine.ibOdds and ibAct now honour settings.mercy (test-fixes mercy check passes).
- Practice lives in the casino Menu (data-c="train", comp-ui modal 'train').
- Test: node e2e/port-tables.js URL OUT (classic table options, mute, X hides cards, Practice).

## v5.18 · If FELT moves, we'll email you (Dec 16, 2026)
- Optional "If FELT moves" email list (server/mail.js, src/mail-ui.js). Players who choose to leave an email get the new link if the game is blocked or moves. Never needed to play.
- Reminder: a card pops up (signed-in players on the casino floor, or anyone on the classic FELT front page) at most twice a day, 4 h apart; Not now hides it for that visit; a "Get the new link" button sits next to Feedback. Runs until MAIL_PUSH_UNTIL (default Dec 18, 11 PM Central; 'off' stops it). Anyone on the list is never asked again (localStorage felt.mail.on, account stats.mailOn).
- Saved in Postgres table felt_mail (email_key, email, name, at), or the bank file without DATABASE_URL. Only email, display name and signup time. Remove my email in the card and Menu → If FELT moves, email me.
- Export: Moderator panel → Email list (download) saves felt-emails-DATE.csv. With ADMIN_KEY set: /signups.csv?key=ADMIN_KEY. Test: node e2e/mail.js URL OUT (server with ADMIN_BEFORE_MS in the future so a new Kason account is a moderator).

## v5.17 · Free chips and horse racing, one tap away (Dec 16, 2026)
- casino-ui czEarn/czEarnHTML: new 'earn' sheet listing challenges, Grand Wheel, comeback quest, golden chips, Pass rewards, invites, arcade and horse racing, each row opens its place. Top bar 'Earn chips' button (.czbtn.earn), menu rows 'Earn free chips' and 'Bet on horse racing'.
- #czRace HUD button above Go to opens the race screen (ngOpen('race')) from anywhere. goTo keys race/arcade added; Go-to list gains Horse racing, Arcade games, Axe throwing, Archery.
- czErrHTML: any 'Not enough chips' error (sheet, modal, new games) gets an 'Earn free chips' link.
- Fix: tapping the bank pill (or the Grand Wheel row) opened the wheel sheet and closed it at once, because goHome restarts roaming; the sheet now opens after goHome.
- Phone top bar (<=430px): bank, Earn, level, shop and menu no longer squash each other; the invite button hides there (Invite friends stays in Earn chips and the menu). Test: node e2e/earn.js URL OUT [W H].

## v5.16 · See the whole roulette wheel (Dec 16, 2026)
- casino.js focusView(camP, targets)/fvBlocks/fvInset: while roulette, craps or slots focus is on, your character and name tag are hidden, peers and crowd guests standing between the camera and the game are hidden (casino5 scales them to 0), and the picture is centred left of the docked panel (setViewOffset, desktop only). Restored on leave.
- Roulette camera rlWorld(-0.7, 4.75, 3.3) looking at (-0.5, 0.9, 0.15), fov 46: whole wheel + layout + chips in view; three chairs in front reserved; roulette chip stacks capped at 9 chips.

## v5.15 · Slots at the real machine (Dec 16, 2026)
- casino.js slotFocus(ud)/slotSpin3D: camera at the nearest machine of the picked bank, attract mode held; slotBank exposes userData.slot3d {hold, spin(i, ks, cb), pull, lever}; symbols map S/H/D/C/B/7 to strip slots (k centred at (k + .5) * step). Lever is a dyn pivot group (red knob), click it to spin (felt:lever event). comp-ui SL.d3 slim bet card. focusTags hides table name tags during roulette/craps/slots focus. Test: node e2e/slots3d.js.

## v5.14 · More natural walking (Dec 16, 2026)
- people.js stepPeople: side-to-side weight shift over the planted foot (body roll + pelvis counter-roll) and a lean into turns from the yaw rate, both faded by the walk blend; RIG legR 0.095, armR 0.076.
- html.chips3d hides the poker/IB slider while 3D chips are on; quick-bet buttons place the chips on the felt (ui.js chips3dShow).

## v5.13 · A casino that makes sense (Dec 16, 2026)
- Map redo modeled on a real resort casino layout: LAYOUT5 re-zoned (poker 1-4 around the center bar; BJ/IB/craps/roulette in the left Table Games room; slot pods right; baccarat and sic bo in the Luck Room; arcade row by the Race Book). Wooden section archways (arch5), ember river wayfinding ribbon (river5), lake-blue carpets.
- Race track: closer to the window (TRACK5.cx 94), new horse model with two-frame gallop and jockeys, stepped grandstand with crowd, infield FELT DOWNS garden, hedge, furlong poles, starting gate, winner's circle, full sky. Watch-from-the-rail race camera (#raceCamBtn, R key).
- Sky Run (parkour5.js) rebuilt: chip towers, sliding cards, spinning roulette discs, bobbing dice (PK5.movers carry you), next-piece marker, landing puff, coyote time + jump buffer, summit fireworks, trophy fixed. FELT_CASINO.pkForce(v) test hook. e2e/parkour.js reads live platform positions.
- e2e/walk.js skips disabled Play now buttons (accounts start at 0).

## v5.12 · Every table game with real chips (Dec 16, 2026)
- Craps: casino.js crFocus/crChips3D (camera over the near half of the layout; cells mapped from the 2048x920 layout canvas; stacks on the padded rail via home.y), casino-ui cr3dBet/cr3dSync/cr3dHTML slim panel, per-bet sweep/pay from FELT_CRAPS.roll lines (tbResolve(pay, ms, only) leaves riding bets). Hardway pay labels on the printed layout fixed (6/8 pay 9 to 1, 4/10 pay 7 to 1). Test: node e2e/crchips3d.js.
- In-Between: casino.js ibChips3D + ui.js I3/ib3dBet/ib3dSync (pushed chips set IBB.amt; win pays beside the bet, loss/post sweeps). Seated camera now turns to face the table (bd.y0 yaw) so off-center seats (In-Between) no longer look past the table. Test: node e2e/ibchips3d.js.
- casino.js pokerChips3D + ui.js P3/pk3dBet/pk3dSync: your poker stack as 3D chips along the rail; on your turn chips pushed onto the betting line set L.raise (slider and Raise button follow); after the action they sweep into the pot (or come back). Test: node e2e/pkchips3d.js (NEW_BANK=10000).
- casino.js bjChips3D: TB chips on the blackjack table (bet circle cell at your seat angle, home stacks flanking it, chip height 1.052 on the rail-level felt). ui.js BJ3 state: drag sets your bet through bjSetBet during betting; HTML bet spot hidden for you. chips3d.js document capture-phase pointer handling so stage overlays don't block drags; look-around drag still works. Test: node e2e/bjchips3d.js (server NEW_BANK=10000).

## v5.11 · Roulette with real chips (Dec 16, 2026)
- src/chips3d.js (inlined into casino.js by build.sh): TB table-chip module. Your bank as 3D stacks by value in front of your seat (table-local, follows userData.P), drag or tap-to-place onto layout cells (canvas boxes mapped to table space), pick chips back up, glow under the target, sweep/pay/slide-home animation (tbResolve). FELT_CASINO.chips API (open/close/stacks/bets/resolve/place/screenOf/stackScreen).
- Roulette panel slims to a right-side card (rl3dHTML) when docked; full board behind "More bets". Camera at the rail sees wheel, layout and your chips. Decorative chip stacks moved off the layout. Test: node e2e/chips3d.js (server NEW_BANK=10000).

## v5.10 · Make your character (Dec 16, 2026)
- Free character creator: look.cc (shop.js CC lists, cleanCC validated in cleanLook): skin color (plain bodies only), shape (scales the bean + shoulders), hair 8 styles + 10 colors (hidden under hats/suits), eyes, brows, tops (sleeves on the arms), pants, shoes (people.js rigBuild). UI: Boutique "Create" tab, Menu → Your character, Random.
- Walking backwards/sideways: own character turns to face its movement (roam.face) instead of backpedaling.

## v5.9 · Earn your stack (Dec 16, 2026)
- New accounts start at 0 (store NEW_BANK, env NEW_BANK overrides; START_BANK still used for season resets). Kason: the point is something to grind for, so alts are worthless.
- After sign-up the Daily challenges sheet opens with a "start at 0" guide (comeback quest 2,500, golden chips, free wheel). Sign-up/hint texts updated. Notice n20261216v59.

## v5.8 · A real roulette wheel (Dec 16, 2026)
- Lobby thread batch (claude/lobby-redesign 9410f1c): real 3D roulette wheel (camera to the wheel, docked bet panel, ball lands on the server number, idle spins with seated guests); odds/payout bars for roulette, craps, baccarat, sic bo; stadium jumbotron with LIVE TABLES panel; Sky Run hidden until you approach START; Chip Stacker and Chip Shuffle arcade games (comp.darts game stacker/toss, stackBest/tossBest); bottom-left button stack fixed. Tests: walk, lobby, parkour, roulette3d, skill.
- Notice n20261216v58 covers 5.7 and 5.8.

## v5.7 · Daily challenges (Dec 16, 2026)
- Daily challenges (SHOP.CHALLENGES, challengesFor(day)): 3 a day, same for everyone (one skill, one table, one big), 6k/7.5k/10k chips + 5k sweep. Server comp.js challengeTick from poker results, BJ/IB rounds, comp.darts (score checked against min), comp.parkour (server-timed, max ms), comp.treasure. meOf.challenges; client Menu → Daily challenges, Pass screen, comp.challenge toast + coin shower.
- Rank name tags: server RANK map (leaderboard top 25, refreshed every 60s); lobby peers carry rk (1-10); casino.js rankTag (gold #1 RICHEST, silver, bronze, violet top 10) and matching floor ring. Leaderboard modal shows rank colors and how far you are from the next spot. meOf.rank.
- Screen pranks: k_slime, k_ink, k_dizzy, k_party (shop.js screen/secs); fun-ui funScreenFx overlay on the target's screen (click to wipe); 3D projectiles and hit effects in casino-fun.js.
- New accounts always start with START_BANK (linked accounts are only recorded). Item gifts to friends now refuse same device/fingerprint/network, like chip gifts.
- Seated view: own avatar hidden, camera aim keeps cards above the controls, compact BJ result box; driver.js safety net plays a stuck bot turn after think+6s (poker), 7s (BJ), 9s (IB).
- In-game notice n20261216v57 explains the new design.

## v5.6 · Real high stakes (Dec 15, 2026)
- POKER_STAKES + [2500,5000], [5000,10000]; BJ_STAKES + 5000, 10000; stakes index 7+ = High Limit salon only (HI_STAKES/HIK 7).
- High Limit luck corner (money wheel, crash, plinko, keno, scratch cabinets at y 6) replaces table 12.
- Calmer floor: crowd cap 60 (was 110), roaming table labels within ~19m.

## v5.5.1 · Alt accounts can't feed a main (Dec 15, 2026)
- Invite bonus (both sides) is skipped when the invited account shares a device or a browser fingerprint on the same network with the inviter.
- Two accounts from the same device or fingerprint+network can't sit at the same competitive table (no chip dumping).
- Gifts already require: sender account 24h old with 25 hands, only chips above 10,000, not same device or network, 250k/day out and in.

## v5.5 · Fits every screen (Dec 15, 2026)
- cFitModal (comp-ui.js): the game modal zooms to fit the window height (min 0.55) instead of scrolling; phones under 560px keep scrolling. Checked all 9 new games at 1366x640.
- Fair play: weak device link (fingerprint + IP) now blocks a fresh stack when the linked account is under half the starting stack (was: under BROKE). e2e/fairplay.js covers incognito vs. another device.

## v5.4 · Tell us anything (Dec 15, 2026)
- Feedback panel (src/feedback-ui.js): bottom-left button everywhere, bug or suggestion, auto game screenshot (renderer capture), own picture or paste, up to 2 JPEGs per report. comp.bug kind/imgs; socket buffer 640 KB.
- Moderators: Reports & ideas list in the Moderator panel with Approve / Reject / Done and screenshot viewer (felt_kv report_status). /bugs?key= lists them (image counts), /bugs/img?key=&id=&n= serves a screenshot.
- Hands-on chips: drag chips to bet at blackjack, push a chip stack to raise at Hold'em and bet at In-Between.

## v5.3 · The Turf Club (Dec 15, 2026)
- Lobby rebuild batch 1: Turf Club window wall with a floodlit race track running the server's shared race (g.race), VIP Overlook mezzanine, four-sided jumbotron, eight themed slot banks, Big Wins marquee (felt.wins).
- Games: 5-reel video slots (4 themes), casino-wide MEGAPOT (felt_kv), horse racing at the Race Book.
- Boutique batch 3: expressions, suits, celebrations (V).
- Seated view behind your own chair with your character drawn in it; natural walk cycle; menu fixes from the idea list.
- Moderator tools for the owner account (give/take chips, ban, remove, online list, fly; server-checked, e2e/mod.js). Explicit usernames removed at boot (kept in felt_kv removed_accounts) and refused at sign-up.
- Fixes: slots threw after taking the bet (Lucky 10 time), In-Between odds with hidden decks.

## v5.2 · A real casino floor (Dec 15, 2026)
- Lobby: poker pit moved to the center; blackjack/In-Between in a Table Games room; High Limit salon and Chill Rooms 1-3 in the upstairs wings; T = Go to (FELT_CASINO.goTo); golden chips (comp.treasure, 3 a day).
- New games: baccarat, sic bo, video poker, keno, hi-lo, plinko, crash, scratch-offs, money wheel, spin packs (src/games.js, server/games.js).
- Odds batch 2: Lightning roulette, craps props, no max bets.
- FELT Pass v2: 50 tiers, missions, double XP weekends. Fair play: gift and referral limits across devices, per-player locks, server-run competitive tables.
- Boutique: weekly shelf with a limited drop, titles, saved outfits, gifting, prank packs (G).
- Jackpots: io-wide broadcast with a coin shower over the winner. Lucky 10 slots tuned to about 99% so the window stays house-favored.
- Smoother controls (eased walking and turning), table polish (chip toss, shoe and discard tray), premium menus, profiles, notice board.

## v5.1 · Jump, climb and play together (Dec 14, 2026)
- Space jumps; Sky Run parkour course around the Grand Wheel with checkpoints (C), timer and a server top-10 (comp.parkour).
- Stairs: landings at the top of both staircases; you stay between the rails; bots path via the landing.
- People: arms and legs for every character (src/people.js); guests sit and play at every table type; poker room stays busy; a guest takes the chair when a bot joins your table; bot tells at casual tables; build-your-own bot.
- Perf: lighter Chromebook mode (fewer polygons, Lambert shading), pixel-ratio bug fixed, decorative cards in an atlas, shader precompile; smoother remote players; reconnect/rejoin, slow-connection note, battery saver.
- Graphics: procedural surface library for carpet, marble, walls; new chairs; environment reflections.
- Games audit: In-Between min-to-50x bets with posted odds and jackpot, blackjack seat/chip fixes, slot payout wording; multiplayer sync fixes.
- Seated Look around: scroll pulls the camera back over the floor.

### Lucky 10, jackpots, bug reports
- Lucky 10: the first 10 minutes of every hour, 7s land more often on the slots (reel weights SLOT_W_LUCKY, about 99% back instead of 93%, so it stays house-favored). Server sends felt.lucky on connect and when it starts/stops; slots sheet shows the strip and a countdown; LUCKY_EVERY_MIN / LUCKY_MIN env for tests.
- Jackpot broadcasts: Triple BAR or better on slots, or a roulette profit of 10,000+, is announced to everyone else online (felt.jackpot toast, at most one per 4 s).
- Report a bug: Menu → Report a bug (signed in or guest, 5 per hour). Saved to felt_bugs (Postgres) or the bank file, logged as BUG REPORT, readable at /bugs?key=ADMIN_KEY when ADMIN_KEY is set.
- e2e/live-server.js checks all of this with no browser.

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
