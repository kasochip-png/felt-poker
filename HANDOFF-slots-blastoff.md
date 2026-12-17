# Handoff: themed slots + Blast Off (started Dec 16, 2026 from Claude Duet)

Kason asked for this on Dec 16 (voice call). If this branch stops before it's done, the Poker project can finish it from here.

## What Kason asked for
1. **Themed slot machines.** He doesn't like the current slot machines. Each bank should have a real theme, for example:
   - **Galaxy** (planets, rockets, stars, moons)
   - **Rainbow money** (rainbows, pots of gold, gold coins, cash, clovers)
   - **Lucky Sevens** (classic red/blue/gold 7s)
   - **Realistic casino slot** (Vegas classic: cherries, bells, single/double/triple BAR, 7s, chrome cabinet), "because that's how it actually is at a casino"
   - Payouts stay exactly as they are (server `comp.slot`, SLOT_W, slotPay). Only the art, names and feel change.
2. **Blast Off** (a crash game he used to play online). A 3D rocket on a launch pad in the middle of a big circle, with 4 or 5 screens/stations around it where players sit. Everyone bets before launch. As the rocket climbs, the multiplier rises. Cash out any time. At a random point the rocket explodes (sometimes right on the pad) and anyone still in loses their bet. Everyone sees the same round.
   - FELT already has a shared-round **Crash** game (server/games.js `g.crash.*`, src/games.js CRASH, src/games-ui.js crHTML2, arcade cabinet in src/games3d.js). Upgrade it into Blast Off instead of building a second game. Same fair math (0.99 / (1 - u), about 1% of rounds explode on the pad).
   - Kason said he'd send a reference picture; build without waiting.
3. Ship each piece live once tested (he wants it polished). Stay within included usage; never turn on paid usage.

## Status
- [ ] Slot themes (art on 3D reels, marquees, cabinets, sheet, win names, sounds/lights)
- [ ] Blast Off 3D stage (pad, rocket, explosion, ring of terminals) driven by the shared crash round
- [ ] Blast Off sheet (rename Crash, rocket view, cash out)
- [ ] Tests + browser check + ship
