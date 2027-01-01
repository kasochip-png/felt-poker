# FELT — Complete Build Specification

*A rebuild prompt for an AI developer. It describes what FELT is, how every part works, and exactly how to rebuild it from nothing so the result plays the same.*

---

## 0. How to use this document

You are an AI developer. Your job is to build **FELT**, a multiplayer card room that runs as a single HTML page hosted as a Claude artifact (a claude.ai link). It has two games, **Texas Hold'em** and **Blackjack**, both joined with a 4-letter room code. Friends can drop in at any time. Bots fill empty seats so one person can play alone, a friend can take over a bot's seat, and a bot covers for anyone who leaves or goes quiet. Everything is play chips; there is no real money anywhere, ever.

Read the whole document before writing code. Build in the order given in section 14. Keep the engine pure (no DOM) so it can be unit-tested in Node, then build the UI on top. Every rule in sections 5 to 8 has been verified by tests in the original build; your build must pass the same tests (section 13).

The original was written in plain ES5-style JavaScript with no framework and no build step beyond concatenating three files (`style.css`, `engine.js`, `ui.js`) into one `index.html`. Keep it that way. Libraries are not needed; the only external resource is a Google Fonts stylesheet (Cinzel for the logo, Inter for everything else).

---

## 1. Product summary

### 1.1 What a player experiences

1. They open the link. A landing page shows a large gold **FELT** wordmark, a short line ("Hold'em and Blackjack with your friends…"), and a showpiece: a tilted 3D felt table with five cards fanning in and stacks of 3D clay chips dropping onto it.
2. On the right is a panel with two paths:
   - **Join a table**: a big 4-character code box and a Join button.
   - **Start your own**: a segmented switch (Texas Hold'em / Blackjack), starting chips, blinds (or min/max bet for Blackjack), a "Start with bots" picker (0 to 7 for poker, 0 to 4 for Blackjack, default 3), and an "Open a table" button.
3. Opening a table creates the room, adds the chosen number of bots, puts the creator in seat 1 as host, and changes the URL hash to `#room-ABCD`. The table appears immediately in a lobby state with a panel: the code, "Copy invite link", "Fill with bots", and "Deal the first hand" (poker) or "Start dealing" (Blackjack).
4. A friend opens the link with the hash (or types the code). They land straight at the table and are **auto-seated**: into the first empty seat, or, if no seat is empty, they **claim a bot's seat** (immediately if the bot isn't mid-hand, otherwise at the end of the hand). If no seats or bots are available they watch as a spectator.
5. Everybody sees everyone else: avatars and names on the seats, a row of faces in the header for everyone who has the page open right now, and a Players tab listing seated players (with online dots, stack, hands won, and net +/−) plus spectators.
6. Hands deal themselves after a short pause (auto-deal), bots act within about a second, and the table keeps moving as long as at least one real person is seated and present.

### 1.2 Feature list (all must exist)

**Shared**
- Room codes (4 chars from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`, no confusing 0/O/1/I), deep links `#room-CODE`, Copy invite link button, code shown in the header (click to copy).
- Auto-seat on join; Sit here on any empty seat; Take this seat on any bot (spectators only); + Bot on empty seats (seated players); Fill with bots; host can Remove bots.
- Bot takeover in both directions: friends replace bots; bots replace leavers and disconnected/idle players ("Bot covering" tag), and the player gets an "I'm back" button.
- Leave dialog: "Leave · a bot takes my seat" (keeps the chips at the table) or "Leave and free the seat".
- Sit out / Sit back in; Re-buy when below the big blind (poker) or min bet (Blackjack).
- Presence: faces in the header, online dots, a Watching list.
- Side drawer with tabs: Players, History (the game log), Chat (quick reactions plus free text up to 80 chars). A message also pops as a gold speech bubble above the sender's seat.
- Action bubbles: every action ("Call 20", "Raise to 60", "Check", "Fold", "Hit", "Stand 18", "Double → 19", "Split", "SB 5") pops as a white bubble above that seat for about 2.5 seconds.
- Turn timer: a thin gradient bar under the active player's pod that drains over the turn length (default 30s). Timeout = check/fold (poker) or stand (Blackjack). Two timeouts in a row hand the seat to a bot ("away").
- Settings modal: personal prefs saved in this browser only (sound, show win odds, strategy hints, card counter) and host-only table settings (starting chips, blinds or bet limits, turn timer, bot skill, auto-deal).
- Synthesized sound effects (Web Audio, no files): card snap, flip, chip clack, chip cascade, turn ping, win arpeggio, lose tones. Toggle in header.
- Confetti on your own big wins and Blackjacks.
- Keyboard shortcuts: Hold'em F fold, C check/call, R raise; Blackjack H hit, S stand, D double, P split.
- Fully responsive: wide layout with the drawer on the right; under 1000px the drawer drops below; under 640px the table becomes a tall portrait oval.
- `prefers-reduced-motion` disables animation.

**Hold'em**
- 8 seats. Correct blinds (including heads-up), button movement, action order, min-raise rules, incomplete all-in raises that don't reopen betting, side pots with correct eligibility, uncalled bets returned, split pots with the odd chip to the first winner left of the button, burn cards.
- All-in runout: when nobody can bet any more, everyone's cards flip face up and the board is dealt one street at a time (about 1.9s apart), with each player's **exact equity %** shown on their seat and updated each street.
- Your hand panel: your two big cards, the current hand name (preflop it says e.g. "AK suited" or "Pocket Queens"), a **win-odds meter** (Monte Carlo vs the number of live opponents), and pot odds when facing a bet.
- Pre-actions while waiting: Check/Fold, Check, Call (or Call any).
- Raise slider with Min, ½ Pot, ¾ Pot, Pot, All-in buttons.
- Showdown: winners glow green and pulse, the winning five cards rise with a gold outline while everything else dims, a banner reads "Name wins 1,240 · Flush, Ace-high", the pot's chips fly to the winner, a results box lists every pot (Main pot, Side pot 1…), each revealed hand and its name.
- **Show my cards** button after a hand (e.g. after winning uncontested).
- Hand rankings modal with real card examples.
- Bots with four personalities (Tight, Sharp, Wild, Sticky) and three skill levels.

**Blackjack**
- 5 seats on an arc, dealer at the top, a 6-deck shoe (with a visible card count) reshuffled at 75% penetration.
- Betting round with 3D chip buttons (5, 25, 100, 500), Clear, Rebet, "Deal me in"; a 20s betting clock; deals as soon as everyone is ready.
- Dealer peeks with an Ace or ten up; Blackjack pays 3:2; dealer stands on all 17s; double on any two cards, including after splits; split up to 4 hands; split Aces get one card each; 21 after a split is not a Blackjack.
- Dealer draws one card at a time with a pause, hole card flips over.
- Hand totals with soft notation ("7/17"), result badges (Win, Push, Lose, Bust, Blackjack · 3:2, ×2 for doubled hands).
- Optional basic-strategy hint ("Basic strategy says: Stand") and an optional Hi-Lo card counter (running count and true count).
- Bots play perfect basic strategy and bet 1x to 5x the minimum.

---

## 2. Platform: Claude artifact runtime

FELT runs inside a sandboxed iframe on claude.ai. It has no server of its own. Two platform capabilities provide everything multiplayer:

### 2.1 Declared capabilities

Declare exactly:

```json
{ "db": {}, "user": { "scopes": ["profile"] } }
```

Default db rules are right for this game: everyone who can open the page reads shared documents; people shared as **Contributor** (interact) or **Editor** write them. A Viewer can watch but not play; the page must detect that and say so (section 9.9).

Order of operations when publishing: a new page is published first, then capabilities declared. An existing page that already has these declarations keeps them across republishes.

### 2.2 Getting the capabilities in code

```js
const USER = await claude.use('user');   // null if unavailable
const DB   = await claude.use('db');     // null if signed out / not granted
const MY_ID = await USER.id();           // opaque id, comparable within the org
const canWrite = await USER.can('data.write'); // true / false / null (null = unknown, try and see)
```

Never read `window.claude.db` directly; only `claude.use()`. Both promises can resolve `null`; render a friendly message ("Sign in to Claude, and make sure this page has been shared with you, to play").

### 2.3 Identity and names

- **Store only ids**, never names. Names are resolved at render time with `USER.profiles(ids)` which returns `{[id]: {name, avatarUrl, color, ...}}`. `name` can be `""`; render `p.name || 'Player'`.
- Profiles are cached by the platform; call `profiles()` whenever new ids appear (on every room snapshot, collect seated human ids, claimers and present ids). Keep your own `PROF` map and re-render when a name arrives.
- Log lines must mention people, so store a **token** in the text: `⁣` + id + `⁣` (U+2063 is an invisible separator). At render, replace `/⁣([^⁣]+)⁣/g` with the resolved name. Bots have plain names (Ace, Belle, Chip, Deuce, Echo, Flo, Grit, Hex, Ivy, Jett, Kit, Lux) stored directly because they aren't people.
- Avatars: if the profile has an `avatarUrl` starting with `data:`, `https:` or `/`, show it in a round `<img>`; otherwise draw the initial on a gradient whose hue is a hash of the id (or bot name). Bots get a small "BOT" badge under the avatar.
- Everything from shared data or profiles is untrusted text: escape `& < > " '` before it joins HTML.

### 2.4 The db API used

- `DB.doc('rooms/CODE')` → `get()`, `set(obj)` (full replace), `delete()`, `onSnapshot(next, error)`, `acquire({holder, ttlMs})`.
- `DB.collection('rooms/CODE/presence')` → `onSnapshot`.
- Path rule: even segment count = document, odd = collection.
- Documents ≤ 256 KiB, ≤ 25,000 docs per artifact. A room document is about 10–25 KB (Blackjack's 312-card shoe is the biggest part).
- Writes are last-writer-wins. **There are no transactions.** `acquire` is a cooperative lease: set-if-not-busy, ttl clamped to 1–600 s, renewable by the same holder, no release verb. FELT uses it as a write lock (section 9.2).
- Snapshots are frozen objects: deep-clone before mutating.
- Subscribe once per document when entering a room, never inside render. Start a 10-second "still connecting" timer when subscribing, cleared by the first snapshot.

### 2.5 Sandbox limits that shape the design

- No `alert/confirm/prompt`: build modals in the page.
- Clipboard writes only from a click handler; wrap in try/catch and fall back to showing the code in a toast.
- Audio can only start after a user gesture: create the `AudioContext` on the first `pointerdown`.
- Only a plain `#name` hash survives in the URL: use `#room-ABCD` (letters, digits, hyphen).
- `localStorage` may throw: wrap reads/writes; use it only for personal prefs.
- Remote images are blocked: everything is CSS, inline SVG, or data URIs (the felt's noise texture is an inline SVG `feTurbulence` data URI).

---

## 3. Architecture

```
index.html
 ├─ <style>  style.css   (all visuals, 3D table, chips, cards, animations)
 ├─ <script> engine.js   (FE: pure game logic, no DOM; also exported for Node tests)
 └─ <script> ui.js       (platform wiring, locking, presence, driver, rendering, events)
```

- **Engine (`FE`)** is an IIFE returning functions. Every game function takes the room state object, mutates it, and returns either `{state}` / the state, or `{error: 'message'}`. It never touches the DOM, clocks other than a passed-in `now`, or the network. At the end: `if (typeof module !== 'undefined') module.exports = FE;` so `node test.js` can `require` it.
- **UI** is an IIFE with one global `L` object for local view state, `PREF` for personal prefs, and a handful of module variables (`DB`, `USER`, `MY_ID`, `HOLDER`, `CAN_WRITE`, `PROF`).
- **State lives in one document per room**: `rooms/CODE`. Every change is read → modify with an engine function → write the whole document, under a lease (section 9.2).
- **Presence lives in a subcollection**: `rooms/CODE/presence/UID` = `{at: Date.now(), id}` written every 20 s and deleted on leave/unload.
- **One client is the "driver"** (section 9.4): it runs bots, the dealer, timeouts, runouts and auto-deal. Every client renders.

---

## 4. Data model

### 4.1 Room (common fields)

```js
{
  v: 2, game: 'poker' | 'blackjack', code: 'ABCD',
  createdAt, updatedAt, rev,           // rev increments on every write
  hostId,                              // user id of the host (first human; passes on when they leave)
  phase,                               // poker: lobby|hand|between ; blackjack: lobby|betting|playing|dealer|settled
  settings: {...},                     // see 4.4
  seats: [Seat|null, ...],             // 8 for poker, 5 for blackjack
  handNumber: 0, log: [string], actionSeq: 0,
  chat: [{id, text, at}]               // last 40
}
```

### 4.2 Seat

```js
{
  id,                 // user id, or 'bot_xxxxxxx' for bots
  name: null,         // never store human names
  bot: bool, botName, style,           // style: rock|shark|maniac|station
  stack, buyIn,                        // buyIn accumulates re-buys, net = stack - buyIn
  sittingOut, away, timeouts,
  claimBy,                             // user id waiting to take this bot seat after the hand
  leaveAfter: null | 'remove' | 'bot', // applied between hands
  joinedAt, stats: {hands, won, best},
  lastAction: {text, at, n},           // drives action bubbles; n = room.actionSeq
  say: {text, at, n},                  // chat bubble
  // poker
  inHand, folded, allIn, bet, contributed, acted, raiseLocked, cards: [c,c] | null, shown,
  // blackjack
  bjBet, lastBet, ready, hands: [Hand]
}
```

A card is `{r: 2..14, s: 's'|'h'|'d'|'c'}` (14 = Ace).

### 4.3 Game-specific room fields

**Poker:** `dealerSeat, sbSeat, bbSeat, turnSeat, turnId, turnStartedAt, bettingRound ('preflop'|'flop'|'turn'|'river'|'showdown'|'done'), currentBet, minRaise, pot, community[], deck[], result, runout (bool), runoutAt, runoutEq {seat: pct}, collect {id, from: {seat: amount}}, resultAt`.

`turnId` increments every time the turn changes. All "is this still the same turn?" checks use it.

**Blackjack:** `shoe[], cutAt, rc (running Hi-Lo count), shuffledRound, dealer {cards[], hole: bool}, turn {seat, hand}, turnId, turnStartedAt, round, bettingStartedAt, dealtAt, dealerStepAt, result {id, dealer, dealerBJ, summary: [{seat, net}]}`.

Blackjack Hand: `{cards[], bet, done, doubled, split, splitAces, bj, result: null|'win'|'lose'|'push'|'bj'|'bust', payout}`.

### 4.4 Settings

Poker: `{startingStack:1000, smallBlind:5, bigBlind:10, turnSeconds:30, autoDeal:true, botLevel:'normal'|'easy'|'hard', botRebuy:true}`
Blackjack: `{startingStack:1000, minBet:10, maxBet:500, decks:6, turnSeconds:30, autoDeal:true, botRebuy:true}`

Clamp every number from forms (`clamp(parseInt(x)||default, min, max)`); big blind ≥ small blind; max bet ≥ min bet.

---

## 5. Hand evaluation (Hold'em)

### 5.1 Score encoding

A hand's strength is one integer so comparisons are `>`:

```
score = cat*15^5 + k1*15^4 + k2*15^3 + k3*15^2 + k4*15 + k5
cat: 0 High card, 1 Pair, 2 Two pair, 3 Trips, 4 Straight, 5 Flush, 6 Full house, 7 Quads, 8 Straight flush
```

Ranks are 2..14, so base 15 never carries.

### 5.2 Fast 7-card evaluator `eval7(cards)` (works for 5, 6 or 7 cards)

1. Count ranks into `cnt[2..14]`. Build a rank bitmask `all` (bit r set). Build per-suit bitmasks `sm[s]` and per-suit counts `sc[s]`.
2. Flush suit = any suit with ≥5 cards.
3. `straightHigh(mask)`: if bit 14 (Ace) set, also set bit 1 (Ace low). For h from 14 down to 5, if the 5 bits `31 << (h-4)` are all set, return h. Else 0.
4. If a flush suit exists and `straightHigh(sm[fs])` → straight flush with that high card (Royal Flush is a straight flush with high 14; it gets its own name only for display).
5. Build lists from 14 down: quads, trips, pairs, singles.
6. Quads → `[7, q, highest other rank]` (the kicker comes from all remaining ranks, including those in pairs or trips).
7. Full house if there are trips and (a second trips or any pair): `[6, topTrips, max(secondTrips, topPair)]`.
8. Flush → `[5, top five ranks of the flush suit]`.
9. Straight → `[4, high]` (wheel A-2-3-4-5 has high 5).
10. Trips → `[3, t, top two other ranks]`.
11. Two pair → `[2, highPair, secondPair, best remaining rank]` (a third pair's rank can be the kicker).
12. Pair → `[1, p, top three others]`.
13. High card → `[0, top five]`.

### 5.3 Names

`handName(score)`: Royal Flush; "Straight Flush, Nine-high"; "Four of a Kind, Queens"; "Full House, Kings full of Twos"; "Flush, Ace-high"; "Straight, Five-high"; "Three of a Kind, Sevens"; "Two Pair, Jacks and Fours"; "Pair of Eights"; "Ace-high". Use word tables for singular (Ace, King…) and plural (Aces, Kings…, "Sixes").

### 5.4 Best five (for highlighting)

`best5(cards)`: brute force the C(7,5)=21 combinations and return the first whose `eval7` equals the 7-card score. **Pass the board first, then the hole cards**, so when two combinations tie (e.g., a board card and a hole card of the same rank) the board card is the one highlighted.

### 5.5 Equity

- `equityVsRandom(hole, board, nOpp, iters)`: Monte Carlo. Each iteration does a partial Fisher-Yates over the unknown cards to draw the rest of the board plus 2 cards per opponent; you win 1 if no opponent beats you, `1/(ties+1)` if you tie the best. 1500 iterations for the player's meter (cache by hand number + board length + live count + cards), 350–700 for bots.
- `equityKnown(hands, board)` for all-in runouts: exact enumeration when 1 or 2 board cards remain (≤ 990 boards), exact evaluation when the board is complete, Monte Carlo 2500 runouts preflop. Store as percentages with one decimal in `room.runoutEq`.

Sanity numbers your tests must hit: AA vs one random hand ≈ 85.2%; 72o ≈ 34.6%; AA vs KK ≈ 82%.

---

## 6. Hold'em engine (exact rules)

Helpers: `after(st, from, pred)` returns seat indexes clockwise starting one after `from`, wrapping, filtered by `pred`. `canAct(i)` = in hand, not folded, not all-in. `live(i)` = in hand, not folded.

### 6.1 Starting a hand — `pokerStart(st, now)`

1. Refuse if a hand is running.
2. `applySeatChanges` (section 8.1): claims, leavers, bot re-buys, host handoff.
3. Playable seats = occupied, not sitting out, stack > 0, not leaving. Need ≥ 2, else error "Need at least 2 players with chips. Add a bot!".
4. Reset per-hand fields on every seat; mark `inHand` for playable seats; `stats.hands++`.
5. Move the button to the next in-hand seat after the previous button (first hand: the first in-hand seat after index −1).
6. Shuffle a fresh 52-card deck; deal one card to each in-hand seat starting left of the button, then a second round (`deck.pop()`).
7. Blinds: with exactly 2 players the **button posts the small blind** and the other player the big blind; otherwise SB = first after button, BB = second. A blind larger than the stack posts what's left and goes all-in. `currentBet = bigBlind` (even if the BB was short), `minRaise = bigBlind`.
8. First to act preflop: first `canAct` seat after the BB (heads-up that's the button/SB).
9. If nobody (or only one player who already matches the bet) can act, go straight to `progress` (this handles blinds that put everyone all-in).
10. Log "— Hand #N — <button> has the button."

### 6.2 Legal actions — `legal(st, i)`

Returns null unless it's this seat's turn in a running hand. Otherwise:

```
toCall   = min(currentBet - seat.bet, stack)
canCheck = currentBet - seat.bet == 0
maxTo    = seat.bet + stack                      // all-in target
canRaise = !raiseLocked && maxTo > currentBet && (some other player can still act)
minTo    = min(maxTo, currentBet + minRaise)
isBet    = currentBet == 0                       // label "Bet" instead of "Raise to"
```

If everyone else is all-in, raising is pointless, so only call/fold is offered.

### 6.3 Acting — `pokerAct(st, i, type, amount, now)`

- **fold**: folded, acted.
- **check**: only if `canCheck`.
- **call**: if nothing to call it's a check; otherwise move `toCall` from stack to bet/contributed/pot; all-in if stack hits 0.
- **bet / raise / allin**: `target` = amount (or `maxTo` for allin), capped at `maxTo`. Must exceed `currentBet`. Must be ≥ `currentBet + minRaise` unless it's an all-in. Then:
  - `size = target − currentBet`; **full raise** if `size ≥ minRaise`.
  - Full raise: `minRaise = size`; every other player who can act gets `acted=false` and `raiseLocked=false`.
  - **Incomplete all-in raise**: only players who had already acted get `acted=false` and `raiseLocked=true` (they may call or fold, not re-raise); players who hadn't acted yet keep their full options.
  - `currentBet = target`.
- Every action records `lastAction` text (Fold, Check, Call 20, All-in 340, Bet 40, Raise to 120) and a log line; resets the actor's timeout counter.
- After the action:
  1. If only one live player remains → `winByFold`.
  2. If every player who can act has acted and matches `currentBet` → `progress`.
  3. Else the turn passes to the next seat after the actor that can act and still needs to (not already acted-and-matched). `turnId++`, `turnStartedAt = now`.

### 6.4 Streets — `progress` and `dealStreet`

`progress`: if one live player → win by fold. Else **collect bets** (sum each seat's `bet` into `collect.from[seat]`, bump `collect.id`, zero the bets; the UI animates these chips sliding into the pot). If the river was just completed → showdown. If at most one player can still act → **runout mode**: `runout=true`, `turnSeat=-1`, `turnId++`, set `shown=true` on every live seat, compute `runoutEq`. Otherwise deal the next street and give the turn to the first `canAct` seat after the button.

`dealStreet`: burn one card, then flop 3 / turn 1 / river 1. Reset `currentBet=0`, `minRaise=bigBlind`; live seats get `acted = allIn` and `raiseLocked=false`. Log "Flop: 7♥ 6♦ 8♦".

`runoutStep` (called by the driver about every 1.9 s): if on the river → showdown; else deal the next street and recompute equities.

### 6.5 Pots and showdown

`buildPots`: take every seat with `contributed > 0` (folded seats included: their money is in the pot). Repeatedly take the smallest positive remaining contribution `lvl`; that layer's amount = `lvl × number of contributors still positive`; eligible = those contributors who are live (not folded, still in hand); subtract `lvl` from each. Merge a layer into the previous pot if the eligible set is identical. Keep `contributors` for each pot.

`showdown`: complete the board if needed (burn and deal), score every live hand, then for each pot find the best score among eligible seats (fallback to all live seats if a layer somehow has none), split `floor(amount / winners)` each, and give the remainder chips one at a time to winners in clockwise order starting left of the button. A pot whose only contributor is one player is labelled **"Returned"** (an uncalled bet) and not counted as a win. Other pots are "Main pot", "Side pot 1", "Side pot 2"…

`result = {id, winners: [{seat, amount, handName}], revealed: [{seat, cards, handName, best, score}], pots: [{amount, winners, label, handName}], potTotal}`. Winners' `stats.won++` and `stats.best` update (only for real pots). Phase → `between`, `turnSeat=-1`, `pot=0`, `resultAt=now`.

`winByFold`: collect bets, whole pot to the last player, `result.uncontested = true`, banner "Name wins 145", no cards revealed.

### 6.6 Timeouts

`pokerTimeout`: the turn player checks if possible, otherwise folds. Increment their `timeouts`; at 2 a human is marked `away` and a log line says a bot is playing for them.

### 6.7 Bot brain — `botDecide(st, i)`

Inputs: the bot's own two cards and the board only (bots never peek). Steps:

1. `style` from the seat (`rock` loose −0.06 aggr 0.35 bluff 0.03; `shark` 0 / 0.65 / 0.08; `maniac` +0.08 / 0.85 / 0.18; `station` +0.10 / 0.20 / 0.02). Skill: easy (noise 0.12, 350 iters, calls light), normal (0.06, 350), hard (0.02, 700).
2. `eq = equityVsRandom(cards, board, min(liveOpponents,5))` plus uniform noise ± noise, plus `loose` (full preflop, half postflop), clamped 0..1.
3. `fair = 1/(opponents+1)`; `potOdds = toCall / (pot + toCall)`; `strong = eq > max(1.75·fair, 0.62)`; `good = eq > 1.25·fair`.
4. Bet sizing `sizeTo(frac)` = `currentBet + max(minRaise, round((pot+toCall)·frac))`; preflop opens are at least 2.5–3.5 BB; rounded to multiples of 5 when BB ≥ 10; clamped to `[minTo, maxTo]`.
5. If it can check: bet/raise with strong hands (probability aggr+0.15, size 55–95% pot), sometimes with good hands (aggr·0.45, 40–70%), bluff at `bluff` rate (50%), else check.
6. Facing a bet: fold if `eq < potOdds + margin` (margin +0.03, easy −0.04), except it defends cheap preflop spots with decent equity; occasionally bluff-raises instead (bluff·0.5, not on the river). All-in calls need `eq > potOdds + 0.04`. Strong hands raise with probability aggr (sometimes shove when eq > 0.8). Otherwise call.
7. If the engine rejects the chosen action for any reason, fall back to check or fold.

---

## 7. Blackjack engine (exact rules)

- `bjValue(cards)`: Aces count 11, then subtract 10 per Ace while over 21; `soft` = an Ace still counted as 11. `isBJ` = two cards totaling 21. `cardVal` = 11 for Ace, 10 for 10/J/Q/K, else rank. Hi-Lo tag: 2–6 = +1, 7–9 = 0, tens and Aces = −1.
- **Shoe**: `decks` × 52 cards shuffled; `cutAt = 25%` of the shoe; reshuffle at the start of a betting round when `shoe.length ≤ cutAt`; running count resets on shuffle. `bjDraw(st, faceUp)` pops a card and adds its Hi-Lo tag to `rc` when face up (the dealer's hole card is added when revealed).
- **`bjStartBetting`**: apply seat changes; reshuffle if needed; `phase='betting'`, `round++`, `turnId++`, clear dealer and hands; every bot (not sitting out) bets `minBet × one of [1,1,2,2,3,4,5]`, capped by max bet and stack, and is marked ready.
- **`bjBet(st,i,amt)`**: 0 clears; else must be between min and max and ≤ stack. **`bjReady`** requires a bet ≥ min. **`bjAllReady`**: at least one bet exists and every non-sitting-out, non-away seat with enough chips is ready.
- **`bjDeal`**: players = ready seats with a valid bet. Deduct bets, `lastBet = bet`, create one hand each. Deal round-robin: each player one card, dealer one face up; again, dealer's second face down. Mark two-card 21s `done, bj`. If the dealer's up card is an Ace or ten-value and the dealer has Blackjack, reveal and settle immediately (peek). Otherwise `phase='playing'` and `bjNextTurn`.
- **`bjNextTurn(st, fromSeat)`**: scanning seats from `fromSeat` (inclusive) upward, give the turn to the first hand not done; else `phase='dealer'`, reveal the hole card, add it to the count.
- **`bjLegal`**: double = exactly 2 cards, stack ≥ hand bet, not split Aces. Split = 2 cards of equal value (ten-values may be split together), fewer than 4 hands, stack ≥ bet, not split Aces.
- **`bjAct`**: hit (bust > 21 ends the hand; 21 ends it), stand, double (bet doubles, exactly one card, hand ends), split (second card moves to a new hand inserted right after; each hand gets a new card; split Aces are both done immediately; any split hand reaching 21 is done but is **not** a Blackjack). Then `bjNextTurn(st, currentSeat)` so a player finishes all their hands before the next seat.
- **`bjDealerStep`** (driver, ~0.95 s apart): if any player hand is still live (not busted, not a natural Blackjack) and the dealer total < 17, draw one card. Otherwise settle. Dealer **stands on soft 17**.
- **`bjSettle`**: per hand: bust → 0; natural BJ (not from a split) vs no dealer BJ → bet + floor(1.5·bet); BJ vs dealer BJ → push; dealer BJ → lose; dealer bust or higher total → 2·bet; equal → push (bet back); else lose. Track net per seat; `stats.won` when net > 0. `phase='settled'`, `result = {dealer, dealerBJ, summary}`.
- **`bjTimeout`**: stand; two in a row → away.
- **Basic strategy `bjBasic(cards, upcard, canDouble, canSplit)`** (multi-deck, S17, DAS), returning 'hit' | 'stand' | 'double' | 'split':
  - Pairs: always split A,A and 8,8; 9,9 split vs 2–6, 8, 9 (stand vs 7, 10, A); 7,7, 3,3, 2,2 split vs 2–7; 6,6 vs 2–6; 4,4 vs 5–6; 5,5 and tens never split.
  - Soft: 20+ stand; 19 double vs 6 else stand; 18 double vs 2–6, stand vs 7–8, hit vs 9–A; 17 double vs 3–6 else hit; 15–16 double vs 4–6; 13–14 double vs 5–6; otherwise hit. ("Double" falls back to stand for soft 18/19, hit otherwise, when doubling isn't allowed.)
  - Hard: 17+ stand; 13–16 stand vs 2–6; 12 stand vs 4–6; 11 double vs 2–10 (hit vs A); 10 double vs 2–9; 9 double vs 3–6; else hit.

Simulating 4,000 rounds × 3 basic-strategy players must give a house edge near 0.5% (the test accepts −3% to +4% because of variance).

---

## 8. Seats, bots and takeovers

### 8.1 `applySeatChanges(st, now)` — run at the start of every poker hand and every Blackjack betting round

For each seat:
1. `leaveAfter === 'remove'` → seat becomes null ("left the table").
2. `leaveAfter === 'bot'` → convert to a fresh bot (new bot id, name and style) keeping the stack ("Bot Flo took over for Kason").
3. `claimBy` set → `toHuman(seat, claimBy)`: id becomes the claimer, bot flag off, keeps the bot's stack, resets stats, `buyIn = stack` so net starts at 0 ("Maya took over Flo's seat").
4. Bot re-buy (if `botRebuy`): a busted bot (poker stack 0, Blackjack stack < min bet) gets another starting stack.

Then if the host isn't among the seated humans, the first seated human becomes host.

### 8.2 `seatBusy(st, i)`

Poker: phase is `hand` and the seat is in the hand and not folded. Blackjack: phase is playing/dealer and the seat has hands. Swaps on a busy seat are deferred (claimBy / leaveAfter); otherwise immediate.

### 8.3 Joining (UI, inside a locked mutation)

- **Auto-seat** (first snapshot after entering, if the viewer can write and has no seat and no pending claim): first empty seat → `newSeat(MY_ID)` with the starting stack; else the first bot that isn't busy → immediate takeover; else any bot → `claimBy`. Toast "You're seated. Welcome to the table!" or "You'll take over a bot's seat after this hand."
- A seat added mid-hand simply isn't `inHand`, so the player joins from the next hand (tag "Next hand").
- **Leave**: mode 'bot' converts the seat to a bot immediately even mid-hand (the bot plays out the hand with the player's cards and chips). Mode 'free' on a busy seat sets `leaveAfter='remove'` and `away=true` (a bot finishes the hand, then the seat empties); on an idle seat it empties at once. Also clears any pending claim, hands host to another human, deletes the presence doc, returns to the landing page.
- **Away / disconnect**: if it's a human's turn and their presence is older than 65 s (and 8 s of the turn have passed), the driver sets `away=true` ("disconnected — a bot is covering their seat"). Two timeouts also set it. While away, the driver plays for them as a bot would. When the player's own client sees `away` on their seat it clears it ("is back"), and an "I'm back" button does the same.

---

## 9. Multiplayer mechanics in the UI

### 9.1 Entering a room

`enterRoom(code)`: unsubscribe anything old; set `L.code`, screen 'room'; `history.replaceState(null,'','#room-'+code)`; build the room shell; subscribe to `rooms/CODE` (missing doc on a non-cache snapshot → back to landing with "No table with code ABCD"); subscribe to the presence collection; write presence now and every 20 s; start the 10 s connecting timer. On `hashchange` to another code, enter that room.

### 9.2 Locked mutations — the core of correctness

```js
async function acquire(code){            // cooperative write lock
  for (let i=0;i<14;i++){
    const r = await DB.doc('locks/'+code).acquire({holder:HOLDER, ttlMs:1000});
    if (r && r.acquired) return;
    const w = r && r.expiresAt ? Date.parse(r.expiresAt)-Date.now()+40 : 250;
    await sleep(clamp(w, 60, 1000) + Math.random()*60);
  }
}
```

`HOLDER = MY_ID + ':' + random` (per tab). If `acquire` throws `capability_removed` / `capability_disabled` / `invalid_argument`, disable locking and continue (last-writer-wins).

`mutate(fn)` serializes all of this client's writes through a promise queue, and `doMutate`:
1. acquire the lock,
2. `get()` the room, deep-clone it,
3. `res = fn(cur, Date.now())` — the function calls engine code and returns state, `{state}`, `{error}`, or null (no-op),
4. stamp `updatedAt`, `rev+1`, `set()` it,
5. set `L.room = next` and render immediately (the snapshot will echo it),
6. on `invalid_argument` mark `CAN_WRITE=false` and explain that the viewer needs Contributor/Editor access; on `quota_exceeded` explain storage is full; otherwise "Connection hiccup — try again."

Every UI action re-checks its precondition **inside** the mutator against the fresh state (e.g., `if (cur.turnId !== tidWhenClicked) return null;`) so a stale click can never apply to a different turn.

### 9.3 Presence

`presentIds()` = presence docs with `now - at < 65 s`, plus yourself. Used for header faces, online dots, the Watching list, away detection, driver election, and `humansAround`.

### 9.4 The driver

Exactly one client should run the automation. `driverId()`: the host if present; else the lowest id among present seated humans; else the lowest present id. Viewers who can't write are skipped. A `setInterval(tick, 300)` on every client:
- runs the viewer's own pre-action if it's now their turn,
- updates countdown numbers,
- if this client is the driver and not already mid-write (`busy` flag), runs `pokerDriver` or `bjDriver`.

All driver timing uses a **local "first seen" clock** (`since(key)`, section 10.1), never another client's `Date.now()`, so clock skew between devices can't cause early timeouts. Keys include `room.code` and `turnId`/`round`/`handNumber` so each moment is timed once.

**pokerDriver**
- Runout: 1.9 s after first seeing the current street → `runoutStep` (guarded by same hand and street).
- Bot or away turn: after a think time of `650 + (turnId·7919 mod 800)` ms → `botDecide` + `pokerAct` (guarded by `turnId`).
- Human turn: if they're not present after 8 s → mark away; after `turnSeconds` → `pokerTimeout`.
- Between hands with auto-deal on and a real, present, non-away, non-sitting-out human seated: 6.5 s after the result first appears → `pokerStart` (guarded by same hand number).

**bjDriver**
- Betting: when everyone is ready (after 0.9 s) or when anyone is ready and 20 s passed → `bjDeal`.
- Playing: wait 1.6 s after the deal for the animation; bot/away turn after ~0.8–1.3 s → basic strategy; human away/timeout like poker.
- Dealer: one step every 0.95 s.
- Settled with auto-deal and a human around: 5.5 s → `bjStartBetting`.

`humansAround` stops bots playing forever in an empty room (and burning the database budget).

### 9.5 Pre-actions

While waiting in a hand, checkboxes Check/Fold, Check, Call N (or Call any). Stored in `L.pre`; when the viewer's turn arrives (detected in `tick`, once per `turnId`), the chosen action fires and the box clears.

### 9.6 Chat

`say(text)` appends `{id, text, at}` to `room.chat` (keep 40) and sets `seat.say` for a bubble. Quick reactions: "Nice hand!", "GG", "Wow", "Bluff?", "Ship it", 😂, 🔥.

### 9.7 Settings

Host-only fields are saved into `room.settings` via a mutation (they take effect from the next hand because engine functions read settings at the start of each hand/round). Personal prefs (`sound, odds, hints, count, game`) are saved to `localStorage['felt-prefs']`.

### 9.8 Copy link

`location.href.split('#')[0] + '#room-' + code` → clipboard, toast "Invite link copied. Code: ABCD"; on failure, toast the code.

### 9.9 Permissions

If `USER.can('data.write') === false` or a write rejects with `invalid_argument`, set `CAN_WRITE=false`: hide Sit/Take buttons and don't auto-seat; they can still watch. The landing page notes that friends need the page shared as Contributor or Editor.

---

## 10. Rendering and animation system

### 10.1 Rules that make animations seamless

1. **Region diffing**: the room has fixed containers `#hdr`, `#stage`, `#dock`, `#side`, `#modal`, `#toast`, `#fx`. `setHTML(id, html)` only touches `innerHTML` when the string changed. This keeps the raise slider and chat box alive while the table updates.
2. **First-seen clock**: `since(key)` records `performance.now()` the first time a key is asked for and returns elapsed ms after that. Each animated thing has a unique key (e.g. `deal-ROOM-hand-seat-cardIndex`).
3. **Negative animation delays**: `anim(key, cls, delay, dur)` returns the class plus `animation-delay: (delay − elapsed)ms` while `elapsed < delay + dur + 80`, else nothing. Because the delay is computed from the first-seen time, the stage can be rebuilt at any moment (a new snapshot mid-deal) and every animation continues from exactly where it was. When the animation is over, the class simply stops being emitted.
4. An `animLive` flag records whether the last stage render contained live animation; if so, a 1.2 s interval re-renders the stage so finished pieces disappear.
5. Sounds are attached to keys: the first time a key is seen, `since` schedules its sound at the animation's delay. So sounds play once per event per client, in sync with what's on screen.
6. Bubbles also use keys (`act-ROOM-n`) plus a guard that the event is under 30 s old, so a late joiner doesn't see old bubbles.

### 10.2 The 3D table

```
.stage (perspective:1400px; perspective-origin: 50% 0; aspect 16:10, or 4:5 under 640px)
 ├─ .plane  (absolute, inset 6% 7% 9%; transform: rotateX(24deg); transform-style: preserve-3d)
 │    ├─ .rail   walnut oval: linear gradient #6a4026 → #3a2416 → #24160d, a top highlight, deep drop shadows
 │    ├─ .felt   inset 4.2%: radial emerald gradient (#169062 → #0f6a48 → #0a4d35 → #063523),
 │    │          inset shadows, a noise texture overlay (SVG feTurbulence, 18% overlay), a thin gold
 │    │          ring 7% in, and a faint FELT wordmark (or the Blackjack payout line)
 │    ├─ .pot    collected chips + "Pot 1,240" label
 │    ├─ .board  five card slots (dashed ghosts until dealt)
 │    ├─ .street / .banner
 │    ├─ .betspot per seat (3D chip stacks + amount pill), the dealer button
 │    └─ flying chip layers (.fly, .flyw)
 └─ .overlay (flat, unrotated): seats, hole cards, bubbles, tags, the Blackjack dealer and shoe
```

Under 640px the plane insets become 7% 5% 9% and the tilt 16°.

The ResizeObserver on `.stage` sets CSS variables `--tw/--th` (stage px) and `--pw/--ph` (plane px) used by the flight animations, toggles `.tall`, and re-renders the stage when the layout mode flips.

The stage width is `min(100%, 960px, (100vh − 300px)·1.6)` so the table and the action dock fit on one screen on laptops.

### 10.3 Seat geometry

Poker: 8 seats around an ellipse in **view order**, rotated so the viewer is always at the bottom (spectators see seat 1 at the bottom). View position v: angle `π/2 + v·2π/8`; `x = 50 + rx·cos`, `y = 53 + ry·sin` (% of stage), rx 45 / ry 38 wide, rx 40 / ry 39 tall.

Blackjack: fixed positions on an arc (wide: (13,54) (31,73) (50,80) (69,73) (87,54); tall: (17,45) (27,68) (50,88) (73,68) (83,45)). Dealer at (50%, 13%), shoe at the top right.

Converting a stage point to plane coordinates: `x' = (x − insetX)/planeW·100`, `y' = (y − insetY)/planeH·100`. A seat's bet spot is 42% of the way from the seat toward (50,45) in plane space; the dealer button is 24% of the way, nudged right.

### 10.4 Cards

Cards are two-faced 3D objects: `.card` (transform-style preserve-3d, size from `--w`, height 1.4×) holding `.f` (front: ivory gradient, rank top-left, small suit, a large suit bottom-right, red for hearts/diamonds) and `.b` (back: maroon diagonal stripes, a gold center dot, a cream border, `rotateY(180deg)`), both `backface-visibility:hidden`. `.down` rotates the whole card 180° to show the back. Sizes: sm 34px, default 46, md 52, lg 74.

Hole cards on seats tilt ±6°. The viewer's own cards appear face up on their seat and large in the dock.

### 10.5 3D chips

A chip is an ellipse (`width: --cw; height: --cw·0.62; border-radius:50%`) painted with three stacked backgrounds: a pale inlay circle, the chip colour, and a `repeating-conic-gradient` of colour and white wedges for the edge spots. Its thickness is faked with stacked box-shadows: an inset top highlight, a 2px edge-colour band, a darker 3px line, a 5px edge-colour band and a soft drop shadow, plus a radial sheen pseudo-element. Chips stack with `bottom: i × --ct` (5px; 7px on the landing). Colours: white (1, blue spots), red 5, blue 10, green 25, black 100, purple 500, orange 1000. `chipsHTML(amount, size, maxStacks)` breaks an amount into denominations greedily, shows up to 3–4 columns of up to 7 chips.

Blackjack bet buttons are big round 3D chips with a dashed inner ring; they hop and rotate on hover.

### 10.6 Every animation (keyframes and triggers)

| Moment | What moves | Keyframes / timing |
|---|---|---|
| Hand dealt | Each hole card flies from the table's center to its seat, spinning 200° and flipping, in real dealing order (one card each, then the second), 120 ms apart | `deal` / `dealdown` 550 ms, `cubic-bezier(.2,.8,.2,1)`; offset `translate(--fx·--tw, --fy·--th)` from the deck point |
| Your cards in the dock | Flip face up after the deal | `flip` 600 ms, delays 500 / 660 ms |
| Flop/turn/river | Cards slide in from the left face down, lift, then flip | `board` 700 ms; flop cards 140 ms apart |
| A bet | Chips slide from the seat to its bet spot | `chipin` 450 ms spring |
| Street ends | Every bet stack flies into the pot | `fly` 700 ms, plus a chip-cascade sound |
| Showdown | Revealed cards flip; winning five rise with a gold glow, others dim; winner pods glow green and pulse | `flip`, `.hl`, `.dim`, `winpulse` 1.4 s loop |
| Pot awarded | Chips fly from the pot to each winner after 650 ms, then fade | `flyw` 1.7 s |
| Result | Gold banner pops on the felt | `banner` spring |
| Turn | Pod lifts and scales 1.04 with a gold halo; the timer bar drains | transition + `tbar` linear for the turn length (negative delay = elapsed) |
| Any action | White bubble above the seat | `bubble` 2.6 s |
| Panels | Action bar, result box and modals rise in | `rise` spring |
| Blackjack | Cards dealt round-robin 170 ms apart; hole card flips on reveal; payouts fly back from the dealer | same families |
| Wins | Confetti: 70 coloured pieces falling with random drift and spin | `conf` 1.8–3.2 s |
| Landing | Cards fan in one by one and float; chip stacks drop in with a spring | `fanIn`, `float`, `dropIn` |

All durations collapse under `prefers-reduced-motion`.

### 10.7 Sound design (Web Audio)

- card: 70 ms noise burst through a 2.4 kHz band-pass with a cubic decay;
- flip: 50 ms at 3.2 kHz;
- chip: two short high band-passed clicks plus a faint 2.6 kHz triangle ping;
- chips (cascade): five clicks 45 ms apart rising in pitch;
- knock: two low sine thumps; turn: two-note sine ping (880 then 1320 Hz);
- win: C-E-G-C triangle arpeggio; lose: two falling triangle tones.

### 10.8 Visual language

Dark room background (radial navy to near-black), emerald felt, walnut rail, brass-gold accents (`#e9bd55`, highlight `#ffdf8a`), ivory cards, green `#66f0a8` for wins, coral `#ff7a6b` for losses. Pods are dark pill shapes with a soft border; buttons are gold (primary), ghost (secondary), and coloured action buttons (fold maroon, check slate, call green, raise gold). Inter for UI text, Cinzel for the FELT wordmark and felt lettering. Header: logo, code chip, game and stakes, presence faces, Hands/Rules, Sound, ⚙, Leave.

---

## 11. Screens and components in detail

### 11.1 Landing

Two columns (one under 820px). Left: the wordmark (clamp 46–92px, gold gradient text), a one-sentence pitch, the showpiece (tilted mini table, fanned A-K-Q-J-10, five chip stacks, a soft light cone). Right: the panel (error box, Join form, divider, game switch, three numeric fields, bots select, Open button, fine print about sharing and the honor system). The code input uppercases and strips anything but letters and digits as you type; Enter submits.

### 11.2 Room layout

Header (sticky), then a grid: main column (stage + dock) and a 300px drawer. The drawer is sticky on wide screens.

### 11.3 Dock states (Hold'em)

- Lobby: the "Table #ABCD is open" box (code, Copy invite link, Fill with bots, Deal the first hand — disabled with a hint if fewer than 2 players).
- Spectator: explanation plus "Join the game" (auto-seat) when anything is available; or the pending-claim message.
- Away: "A bot is playing your seat" + I'm back.
- In a hand: your cards, hand name, odds meter, pot odds; then either the action bar (Fold · Check/Call · Raise with slider and quick sizes; keyboard hints), or "Waiting on Name…" with pre-action boxes, or the runout message, or "You're in from the next hand."
- Between hands: the results box (pots with winners and hand names; each revealed hand with mini cards), "Show my cards" when allowed, and "Deal next hand · 6s" with a live countdown when auto-deal will fire.
- Always for seated players: Re-buy (when short) and Sit out / Sit back in.

### 11.4 Dock states (Blackjack)

Lobby box; spectator; away; optional count line; betting panel (bet total, countdown, chip buttons disabled when they'd exceed the max or your stack, Clear, Rebet, Deal me in, "Minimum bet N"); after ready: "Bet locked in…" + Change bet; your turn: "Playing hand 2 of 3" when split, Hit / Stand / Double / Split (disabled when illegal), optional strategy hint; waiting; "Dealer plays…"; round results with each player's net and "Next round · 5s".

### 11.5 Seat pod contents

Bubble(s); hole cards or Blackjack hands with totals; the pod (avatar, "You" or the name, stack in gold tabular numbers, timer bar); a small tag at the top right: Swapping in, Leaving, Bot covering, Sitting out, Next hand/Next round, All-in, Folded, Busted, SB, BB, Ready, Host; the equity badge during runouts; "Take this seat" for spectators on bots; "Remove" for the host on bots between hands. Empty seats show "Sit here" (spectators), "+ Bot" (seated players), or "Open".

### 11.6 Modals

Hand rankings (10 rows with real mini cards and a note on ties, kickers and side pots), Blackjack rules, Leave (two choices + Stay), Settings. Clicking the dark backdrop closes; clicks inside the box don't.

---

## 12. Edge cases you must handle

- Two people clicking at once: the lease plus in-mutator rechecks make one win; the other gets a no-op or an error toast ("That seat was just taken.").
- A player joins mid-hand: seated but not in the hand; tag "Next hand".
- A bot seat claimed mid-hand: swap happens at the next `applySeatChanges`; the claimer sees "You'll take over Flo's seat when this hand ends."
- Host leaves: host passes to another seated human; with no humans left, `humansAround` is false and the table pauses.
- Everybody all-in preflop from the blinds: `pokerStart` goes straight into runout.
- Short big blind all-in: `currentBet` stays the full big blind.
- A busted human: shows "Busted" and the Re-buy button; not dealt in until they re-buy.
- Busted bots: auto re-buy when enabled, so solo play never stalls.
- Blackjack with nobody ready: the round waits; bots are always ready.
- Shoe empties mid-round: `bjDraw` reshuffles automatically.
- Old rooms from version 1 (no `game` field): treat as abandoned; new rooms always have `v: 2`.
- Snapshot arrives while dragging the raise slider: the dock is only re-rendered when its HTML changes, and the slider value is restored after a dock render.
- Viewer without write permission: can watch; buttons hidden; clear message on any refused write.
- Page hidden: the stage's animation re-render interval skips work when `document.visibilityState !== 'visible'`.
- Leaving the tab: `beforeunload` deletes the presence doc.

---

## 13. Tests (Node, `node test.js`)

Write an independent brute-force reference evaluator (sort ranks, detect flush/straight/groups for 5 cards, try all 21 combinations for 7) and assert:

1. Fixed hands produce the exact names in section 5.3 (royal, steel wheel, quads, boats including "trips + trips" and "trips + two pairs", flush, wheel, broadway, trips, two pair with a third pair, pair, high card). Kicker comparisons and equal flushes tying.
2. **60,000 random pairs of 7-card hands**: `sign(eval7(a) − eval7(b))` equals the reference comparison, and categories match.
3. 2,000 random `best5` checks (five cards, same score as the seven).
4. Equity: AA ≈ 85.2% ±1.5, 72o ≈ 34.6% ±1.5, AA vs KK ≈ 82% ±2.5, a combo draw on the flop in a sensible range, a chopped hand ≈ 50% with both equities summing to 1.
5. Heads-up: button posts SB and acts first preflop; BB gets the option; BB acts first postflop.
6. Three-handed: blinds positions, UTG first, SB first postflop, button moves after a hand.
7. Min-raise: a raise below the minimum is rejected, re-raises must be at least the last raise size, `minRaise` tracks the largest raise.
8. Incomplete all-in raise: a player who already acted can only call or fold.
9. Side pots: stacks 100/300/600/1000 all-in → Main 400, Side 1 600, Side 2 600, Returned 400 to the big stack; chips conserved.
10. Rigged board A-K-Q-J-10 with three live players: a three-way chop of 10 each.
11. **3,000 random hands** (2–8 players, random stacks, random legal actions including raises and shoves): no stalls, chips conserved, pots sum to the pot total.
12. 300 all-bot hands: every bot decision is legal and every hand completes with chips conserved.
13. Takeover: a claimed bot seat becomes the friend's with the bot's chips; `leaveAfter='bot'` produces a bot; a timeout acts.
14. Blackjack: soft/hard totals, natural detection, basic-strategy spot checks (16 v T hit, 16 v 6 stand, 11 v T double, 8-8 v A split, T-T v 6 stand, A7 v 9 hit, A7 v 4 double, A7 v 4 without double → stand, 12 v 3 hit), 4,000 simulated rounds with three basic-strategy players: everything settles, the dealer draws to 17, 3:2 pays 25 on 10, wins pay 1:1, pushes return the bet, and the measured house edge is within −3%…+4%.

The original build passes about 194,000 assertions in under 5 seconds.

**Browser harness**: run the built page in headless Chromium with a fake `window.claude` injected before the page script. `use('db')` returns an object whose `get/set/delete/onSnapshot/acquire/collection` call into a Node-side store via `page.exposeFunction`; every write pushes a refresh to all pages so snapshots fire. `use('user')` returns a fixed id and names. Open two pages (a desktop host and a 420px-wide friend joining via `#room-CODE`), create a table with bots, deal, click check/call whenever a button appears, and assert chips are conserved and hands advance. Take screenshots of the landing page, lobby, the deal, mid-hand, showdowns and the mobile view. Do the same for Blackjack.

---

## 14. Build order

1. **Engine skeleton**: constants, deck, shuffle, `logMsg`, `seatName` (with id tokens), `newSeat`, `makeBot`, `freshRoom`.
2. **Evaluator** and `handName`, `best5`; write tests 1–3 and make them pass.
3. **Equity** functions; tests 4.
4. **Poker flow**: `pokerStart`, `legal`, `pokerAct`, `progress`, `dealStreet`, `collectBets`, runout, `buildPots`, `showdown`, `winByFold`, `pokerTimeout`; tests 5–11.
5. **Bot brain**; test 12.
6. **Seat changes and takeovers**; test 13.
7. **Blackjack engine** and basic strategy; test 14.
8. **CSS**: variables, buttons, landing, header, layout, stage/plane/rail/felt, cards (two faces), chips, bet spots, pot, board, seats, pods, tags, bubbles, Blackjack pieces, dock, drawer, modals, toast, confetti, all keyframes, responsive rules, reduced motion.
9. **UI plumbing**: helpers, prefs, platform boot, profiles and tokens, avatar, db helpers, lease, `mutate`.
10. **Animation clock** (`since`, `anim`), sound engine, toast, confetti, `card()`, `chipsHTML()`, geometry.
11. **Presence**, enter/leave, auto-seat, claim.
12. **Landing** render and create/join.
13. **Room shell**, header, `pokerStage`, `bjStage`.
14. **Docks**, side drawer, modals.
15. **Events** (one delegated click handler per region, slider input, keyboard).
16. **Driver** and pre-actions.
17. `build.sh` concatenation → `index.html`; syntax-check both scripts with `new Function(src)`.
18. Browser harness runs for poker and Blackjack; fix anything visual.
19. Publish to the existing artifact (same slug, so the link doesn't change), keep the declaration `{db:{}, user:{scopes:['profile']}}`, and test live with a real second account.

---

## 15. Key code shapes (reference snippets)

### 15.1 Score helpers

```js
var P15 = [759375, 50625, 3375, 225, 15, 1];
function enc(cat, ks){ var v = cat*P15[0]; for (var i=0;i<5;i++) v += (ks[i]||0)*P15[i+1]; return v; }
function straightHigh(mask){
  if (mask & (1<<14)) mask |= 2;
  for (var h=14; h>=5; h--){ var need = 31 << (h-4); if ((mask & need) === need) return h; }
  return 0;
}
```

### 15.2 Raise handling

```js
var delta = target - s.bet, size = target - st.currentBet, full = size >= st.minRaise;
s.stack -= delta; s.bet = target; s.contributed += delta; st.pot += delta;
if (s.stack === 0) s.allIn = true;
if (full){
  st.minRaise = size;
  others.forEach(j => { if (canAct(j)) { seats[j].acted = false; seats[j].raiseLocked = false; } });
} else {
  others.forEach(j => { if (canAct(j) && seats[j].acted) { seats[j].acted = false; seats[j].raiseLocked = true; } });
}
st.currentBet = target; s.acted = true;
```

### 15.3 Side pots

```js
var layers = contributors.map(i => ({i, amt: seats[i].contributed, folded: seats[i].folded || !seats[i].inHand}));
while (layers.some(p => p.amt > 0)){
  var pos = layers.filter(p => p.amt > 0);
  var lvl = Math.min(...pos.map(p => p.amt));
  var elig = pos.filter(p => !p.folded).map(p => p.i);
  pots.push({amount: lvl*pos.length, eligible: elig, contributors: pos.map(p => p.i)}); // merge if same eligible set
  pos.forEach(p => p.amt -= lvl);
}
```

### 15.4 Animation clock

```js
var SEEN = {};
function since(key, sfx, delay){
  var t = SEEN[key];
  if (t === undefined){ t = SEEN[key] = performance.now(); if (sfx) sound(sfx, delay||0); }
  return performance.now() - t;
}
function anim(key, cls, delay, dur, sfx){
  var el = since(key, sfx, delay);
  if (el > delay + dur + 80) return {c:'', s:''};
  animLive = true;
  return {c:' '+cls, s:'animation-delay:'+Math.round(delay - el)+'ms;'};
}
```

### 15.5 Deal keyframes

```css
.a-deal{animation:deal .55s cubic-bezier(.2,.8,.2,1) both}
@keyframes deal{
  from{transform:translate(calc(var(--fx)*var(--tw)),calc(var(--fy)*var(--th))) rotate(-200deg) rotateY(180deg) scale(.55);opacity:0}
  60%{opacity:1}
}
.a-dealdown{animation:dealdown .55s cubic-bezier(.2,.8,.2,1) both}
@keyframes dealdown{
  from{transform:translate(calc(var(--fx)*var(--tw)),calc(var(--fy)*var(--th))) rotate(-200deg) rotateY(180deg) scale(.55);opacity:0}
  60%{opacity:1} to{transform:rotateY(180deg)}
}
```

### 15.6 3D chip

```css
.chip{position:absolute;left:0;width:var(--cw,30px);height:calc(var(--cw,30px)*.62);border-radius:50%;
  bottom:calc(var(--i)*var(--ct,5px));
  background:
   radial-gradient(ellipse at 50% 46%,#ffffffd9 0 28%,transparent 29%),
   radial-gradient(ellipse at 50% 46%,var(--c) 0 42%,transparent 43%),
   repeating-conic-gradient(from 0deg at 50% 46%,var(--c) 0 22deg,#fff 22deg 34deg);
  box-shadow:0 1px 0 #ffffff70 inset,0 2px 0 var(--edge),0 3px 0 #0000004d,0 5px 0 var(--edge),0 7px 5px #0007}
.chip::after{content:'';position:absolute;inset:0;border-radius:50%;background:radial-gradient(ellipse at 35% 20%,#ffffff55,transparent 45%)}
```

### 15.7 Mutation pattern from a button

```js
function pokerDo(type, amount){
  var room = L.room, i = mySeat(room); if (i < 0) return;
  var tid = room.turnId;
  act(function(cur, t){
    if (cur.turnId !== tid) return null;          // the turn moved on: ignore the stale click
    return FE.pokerAct(cur, i, type, amount, t);
  });
}
```

---

## 16. Honest limits (tell users plainly)

- Hole cards live in shared game data, so anyone with developer tools could peek. It's an honor-system home game, not a casino, and it must never be used for real money.
- Friends need the page shared with them as **Contributor or Editor** to sit down; Viewers can only watch.
- If every human closes the page, the table pauses; it resumes when someone returns.
- The driver runs in a browser tab; if the host's tab is asleep, the next present player takes over automatically within about a minute.

---

## 17. Acceptance checklist

- [ ] Create a Hold'em table with 3 bots and play 10 hands alone; hands auto-deal; bots act within ~1.5 s.
- [ ] A second account opens the link mid-hand and is seated or takes a bot seat at the end of the hand.
- [ ] Leaving with "a bot takes my seat" mid-hand: the bot finishes the hand with your cards and chips.
- [ ] Closing the tab during your turn: within ~10 s a bot covers; reopening clears "away".
- [ ] All-in preflop: cards flip, equity badges appear and update on flop and turn, board deals street by street.
- [ ] A side-pot hand shows Main pot and Side pot lines with correct winners and amounts.
- [ ] Showdown highlights the winning five cards and dims the rest; the banner names the hand.
- [ ] "Show my cards" after winning uncontested reveals them to everyone.
- [ ] Blackjack: bet with chips, deal, split a pair, double, see the dealer flip and draw, results and payouts are right, a Blackjack pays 3:2 with confetti.
- [ ] Strategy hints and the card counter toggle in settings.
- [ ] Phone width: portrait table, nothing overflows, all buttons reachable.
- [ ] Reduced motion: everything still works without animation.
- [ ] `node test.js` passes.

---

## Addendum (v2.2): bot skill levels, buy-in control, crypto shuffle, parallax

**Per-bot skill.** Every bot seat carries `skill: 'beginner'|'regular'|'expert'` (independent of its personality `style`). The table default is `settings.botLevel` in `beginner|regular|expert|mixed` (legacy `easy|normal|hard` map to the first three). `pickSkill(st)` gives new bots the default, or a random level when `mixed`. `skillOf(st, seat)` reads the seat's own skill and falls back to the table default; it is also used for humans who went quiet and are being covered. Host controls: on the landing page a "Bot skill" select; in Settings, "New bots' skill" plus four buttons to set every bot at once; and each bot's colored badge under its pod (green Beginner, blue Regular, red Expert), which the host can tap to cycle that bot. All changes go through the normal lock+mutate path and are logged.

**Skill parameters** (`SKILL_P`). `noise` is equity misread; `iters` is Monte Carlo depth; `margin` is extra equity demanded over pot odds; `multi` is how much the extra opponents count (beginners treat every pot as heads-up); `read` discounts equity when facing a bet in proportion to bet/pot; `aggrX` scales the style's aggression; `sizing` is wild (min-raise, random, or panic shove) / std / value; `pos` is the equity bonus in late position; `oops` is the chance of a plain mistake; `vpipAdd`/`posVpip` widen or tighten the preflop range; `defend` is how much of the range continues vs a raise; `shoveCall` is the fraction of range that calls an all-in; `noLimp` means experts raise or fold instead of limping.

**Preflop model.** The Chen formula scores all 1326 combos; `PRE_PCT` maps a score to a percentile (0 = AA, 1 = 72o). A bot plays if its percentile (with noise) is inside `vpip = STYLE_VPIP[style] + vpipAdd + (late ? posVpip : 0)`, widened ×1.2 at 4–5 players and ×1.6 at 2–3. Facing a raise the continue range shrinks by `defend / sqrt(raiseSize/3bb)`. Opening-raise range ≈ `vpip·0.55·(0.6+aggr·0.8)`. Postflop is the equity/pot-odds logic described earlier, with the skill modifiers.

**Measured results** (engine sim, 6-max cash game with rebuys). Showdown rate is about 25–35% with Regular/Expert bots and about 50–60% with beginners at the table. Expert vs Regular gives +3 to +20 bb/100 to the expert in 3 of 3 runs of 6,000 hands; beginners lose 100–360 bb/100. At blackjack, Expert bots play perfect basic strategy (about −0.5% return), Regular bots slip 6% of the time on 12–16, and Beginner bots play "never bust" (about −4%).

**RNG.** `shuffle()` uses `crypto.getRandomValues` with rejection sampling (`randInt`) so there is no modulo bias; it falls back to Math.random only where Web Crypto is missing. Bot names, ids and blackjack bot bets use the same RNG. Chi-square for the ace-of-spades position over 104k shuffles is about 50 (df 51).

**Parallax.** On fine-pointer devices with motion allowed, moving the pointer over the stage sets `--tx/--ty` (±1.2°/±1.6° added to the plane's rotateX/rotateY, eased over .9s) and `--lx/--ly` for a `.plane::after` specular light that follows the cursor. It resets on pointerleave.

**sim.js** is the soak test. It plays 150 winner-take-all games (2 humans: one plays via botDecide, the other is a chaos player that makes random and illegal moves and times out; plus 5 bots of mixed skill), with mid-game leave→bot, bot-seat takeover and blind raises. It checks chip conservation after every action, a full 52-card deck with no duplicates, the turn seat can act, pots sum to the total, all chips are awarded, and every pot winner is verified with an independent brute-force evaluator. It also runs the skill ladder, 100 blackjack sessions × 150 rounds (2 humans + 3 bots), and the shuffle chi-square.
