# FELT Speedway (go-kart track) — handoff

Branch `claude/project-thread-3xud3k` (off main 5.42). Not deployed: ships with the one big release when Kason says go.

## What it is
- **SPEEDWAY doors** on the casino floor (left wall near the front doors) with a checkered arch and a kart on a plinth. Walk in (or Go to → Go-kart Speedway) and the camera crosses to an outdoor circuit in its own 3D scene.
- **612 m circuit**: front straight with grandstand + crowd, start gantry with real start lights, timing tower, lap-record board, pit garages, the Sweeper, the Chicane, the Hairpin, the Esses, the Long Left; kerbs, gravel traps, tyre walls, sponsor boards, desert mountains and the Strip on the horizon.
- **Driving**: 120 Hz kart physics (grip-limited steering, handbrake drift with tyre smoke, grass slows you, tyre walls bounce you, slipstream), your own character in the kart, chase / far / bumper cameras (C), R resets onto the track, touch pedals on phones.
- **Modes**: Race the bots (Rookie / Club / Pro, 1-7 bots, 1/2/3/5 laps, small podium prizes on the first 8 bot races a day), Race your friends (lobby, invite online friends, optional wager: the first real player home takes the pot, bots never take chips), Time trial (lap records; breaking the all-time record pays 2,500 once a day and is announced to everyone).

## Files
- `src/karts.js` shared rules (track, kart constants, bot drive sim `simDrive`, levels, prizes). Bot finish times are decided by the server before the lights go out; every screen replays the same drive.
- `server/karts.js` races, checkpoint/lap checks (order + physically possible sector times), escrow journal `kart.escrow` (refunded on boot and on SIGTERM via `global.feltStop`), records `kart.top`, stats `stats.kart`. Wired in `server/comp.js` (KARTS, loss-limit WAGER entries `kart.join` / `kart.start`).
- `src/kart3d.js` (inlined into casino.js by build.sh) the venue, karts, physics, camera, sound. `KT_DOOR` = where the doors stand on the casino floor: **the lobby rebuild only needs to move that one constant**.
- `src/kart-ui.js` (inlined into ui.js) menus, HUD, minimap, invites, network.
- casino.js: `frame()` renders the Speedway scene instead of the casino while you're there; `travel()`/`obstacles()` know kind `kart`. casino-ui.js: `czPick` kind `kart`, Go to stop `speedway`.

## Tests
- `node e2e/karts-api.js http://localhost:PORT` with server `FAIRPLAY_TEST=1 KART_TIME_SCALE=0.05` (wagers, pot, cheating refused, prizes, time trial). Needs socket.io-client on NODE_PATH.
- `node e2e/kart-ui.js URL?v5=1 OUT` (doors, paddock, bot race driven by the test autopilot `FELT_KART.auto = 0.97`, results, time trial, back to the casino).
- `node e2e/kart-friends.js URL?v5=1 OUT` (two players + 2 bots race; both see each other).
- Autopilot at the ideal line laps ~25.5 s (`LAP_REF` 25.45 s). Bots: Rookie 0.78-0.84, Club 0.86-0.91, Pro 0.93-0.975 of ideal pace.
