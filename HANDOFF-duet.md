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

## 3. Fixes from Kason's idea list (felt/kason-ideas-2026-12-14.md) → `claude/felt-live-features`
Kason's top complaints were done first. "#N" below is the bug number in the games audit (jmfw3l) list.
- "black jack is broken" (commit df04d96): non-number or negative bets refused (#17); changing your bet clears Ready (#18); the deal now includes anyone with a valid bet even if they never pressed Ready (#21); the shoe no longer deals a card already on the table when it runs out and reshuffles (#16), and reshuffles early when it can't cover the round; chip buttons are blocked outside betting or when you're under the minimum (#22); Rebet guard (#23); new **Max** button in the betting row ("noi max bets").
- "in between you can only bet 5": max bet is the pot by rule, so early pots are small, but the slider step also made the top value unreachable. Sliders now use step 1 so Max/Pot is reachable (#80). Also: ante refunded if players drop out before the deal (#28, #29), odds clamp (#30), NaN guards on bets.
- Poker: NaN or decimal raises rounded and checked (#1). Engine randInt guard (#2).
- "make sure you can se who is onlone" plus Peter's request to show who's on when hovering the online count (this commit): hovering the "N online" pill shows up to 12 names and where they are ("At a Blackjack table", "In the casino"); the Friends sheet now has an "Online now" section with Add / Accept / Asked per player. Uses the existing server `comp.online` (sign-in needed; added a `wants` flag for players who asked you).
- Tests: new `src/test-fixes.js` (in `npm test`) covers the engine fixes; `e2e/live-server.js` covers the online list. Latest `npm test`: 192,016 + 5,266 fix checks + 1,001,278 sim checks all passed; syntax check of every built script clean.
- Seated menus (partial, next commit): table hotkeys (F/C/R, H/S/D/P, P/B) no longer fire while a casino menu like slots or the shop is open on top of the table, and never on Ctrl/Cmd/Alt combos, so Ctrl+C no longer Calls (#82). "You win the table!" now needs at least two seated players, so sitting alone no longer shows it (#81). I couldn't open a browser here, so other seated-menu problems Kason meant are still unchecked; #85 not done.
- Peter's requests: leaderboard hides players under 5,000 chips (server `comp.leaders`, env LEAD_MIN, hint text in the Leaderboard window); slots now take a 1,000-chip bet (server SLOT_BETS and the bet buttons). "Themed slots" not done.
- List #75 (dealer hits soft 17) and #74 (6-Card Charlie): host toggles for Blackjack under "Chips, blinds and re-buys" on the Host a table screen; settings `h17` and `charlie`, off by default, rules window says which is on. Charlie loses to a dealer blackjack, beats everything else.
- List #93 (In-Between mercy rule): host toggle, setting `mercy`; hitting a post costs the bet once instead of double; bots' odds use it; rules window says so.
- List #60 (positional labels): seat tags show UTG, UTG+1, MP, HJ, CO, BTN during a Hold'em hand (SB/BB were already there).
- Found by the sim: an expert bot could try to bet when raising was closed (everyone else all-in), which threw "You can only call or fold here" about 1 run in 5. Fixed in botDecide.
- Tests for all of the above are in `src/test-fixes.js` (H17 on/off, Charlie, mercy on/off).
- List #152 (outfit randomizer): "Surprise me" button in the Boutique mixes owned and free items into a preview; "Wear this look" saves it (server `comp.equip` cleans it as usual).
- List #58 (SPR): after the flop the pot label shows "· SPR 2.5" for you while you're in the hand and not all-in.
- List #101 (craps Hardways and Horn): src/craps.js (shared by server and fun chips) adds Hard 4/6/8/10 (stay up, always working; 7 to 1 / 9 to 1; lose on 7 or the easy way) and Horn (one roll, split four ways; net 27 to 4 on 2/12, 3 to 1 on 3/11). Server `comp.craps`, the craps board (new HORN spot and a Hard row) and `src/odds-audit.js` (house edges 11.1% / 9.1% / 12.5% confirmed by simulation). C&E not added.
- Host rules can also be changed mid-game in the table's Settings window (Soft 17, 6-Card Charlie, Hitting a post), from the next hand.
- List #59 (why a hand won): `FE.whyWins` adds `result.why` ("King-high Flush beats Queen-high Flush", "Same pair: Queen kicker beats Jack", "Kings full beats Nines full") under the winner banner when one player wins a shown-down pot.
- List #197 (table welcome note): host sets an optional note (120 chars) on Host a table or in table Settings (`settings.welcome`); everyone else sees "Host name: note" for 6 seconds when they open the table, once per visit.
- Note: `npm test`'s sim step ("experts beat beginners" at 1,500 hands) failed once in about ten runs; it's a small-sample check, not a code fault. Raise the hand count if it keeps flaking.
- List #187 (ignore list, local version): Mute / Unmute button per human player in the table's Players tab. Muted players' chat, speech bubbles, reactions and throws are hidden for you only (saved in this browser's prefs as `PREF.muted`). No server-side block or friend-request block yet.
- List #67 (hand export, simple): "Copy hand as text" under the last-hand recap in the History tab copies hand number, blinds, pot, board, shown hands and winners. Only the last hand (that's all `room.lastHand` keeps); no street-by-street actions.
- List #85 (Casino War): new real-bank game. Rules in `src/war.js` (shared), server `comp.war` with acts deal / war / surrender (bets 10 to 1,000; a tie holds the hand until War or Surrender; disconnecting on a tie surrenders), window opened from Menu → Casino War (signed-in players). Odds audit: house edge about 2.6 to 2.9% always going to war, tie rate 7.4%. No 3D casino hotspot or fun-chip version yet.
- List #114 (Hi-Lo streak): new real-bank game. Rules in `src/hilo.js` (endless deck, each right guess multiplies by 0.97 / chance, same rank loses, auto cash-out at 10 right or 100x), server `comp.hilo` with acts start / hi / lo / cash, window from Menu → Hi-Lo. Leaving the casino mid-streak cashes out what you hold (or refunds the bet before the first guess). Big cash-outs use the jackpot broadcast. Odds audit confirms 3% edge per guess.
- List #113 (scratch-offs): new real-bank game. Rules in `src/scratch.js` (tickets 100 / 500 / 1,000; nine panels; three of a kind wins 1x to 500x; prize table pays back 93%), server `comp.scratch` draws and pays at purchase, window from Menu → Scratch-offs with tap-to-scratch panels and Scratch all. Odds audit checks the prize table and that every ticket shows exactly the win it pays.
- List #239 (left-handed dock): new checkbox in table Settings, "Left-handed (flip the action buttons)". Saved per device as `PREF.lefty`; adds `html.lefty`, which mirrors the action rows and the raise slider.
- List #86 (Red Dog): new real-bank game. Rules in `src/reddog.js` (fresh 6-deck shoe; next-door cards push; a pair deals a third card, trips pay 11:1; otherwise raise or stand, then spread 1/2/3/4+ pays 5/4/2/1 to 1), server `comp.reddog` with acts deal / raise / stand, window from Menu → Red Dog. Leaving mid-hand stands for you. Odds audit confirms about 2.8% edge per first bet.
- Still to do from the list: the rest, and a real browser pass on everything above.

## What's left for the Poker threads
1. Run the browser e2e suite on `claude/felt-live-features` (or the integration branch), fix anything, then ship to main.
2. Decide whether to keep Lucky 10's numbers and jackpot thresholds.
3. Everything else on the threads' own plans: I could not read the Poker chats from here, so I only did the integrator items listed above.
