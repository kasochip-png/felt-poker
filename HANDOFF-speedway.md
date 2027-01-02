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

## Round 2 (Dec 19-20)
- **Spectating**: server `kart.list`/`kart.hello` carry `live` (public races in count/run); `kart.spec {id}` joins the race room, `kart.unspec` leaves it. Client: "Live now" list with Watch buttons, a `watch` view (prev/next driver, TV cameras or chase cam, stop). kart3d `ktWatch(st)` builds bots plus every member as remote karts; `ktWatchCam` is a TV director over 14 trackside cameras (`ktTvCams`), zooming by distance.
- **Ghost lap**: each lap is traced every 100 ms (x, z, h). When a lap sets the all-time record, the driver's browser sends `kart.ghost {ms, pts}`; the server accepts it only from top[0] with a matching time, a plausible point count and points on the track, stores kv `kart.ghost`, and broadcasts it. Time trials show a translucent cyan kart driving the faster of the record ghost and your own best (localStorage `felt.kartPB`).
- **Giant gate** (`speedwayDoor5`, built around KT_DOOR in the gate's own frame): 8.6 m pylons with red light strips, a gantry with chaser lights, a 9 m lit FELT SPEEDWAY board, a live screen (live races / lap records; it calls `window.ktPeek` every 20 s while you're within 45 m), a 1.9x hero kart on a turntable, a checkered runner. Solids are pushed for the pylons, tyres, screen post and turntable.
- **QA fleet fixes**: sector floors (`minSegMs`) now come from the reference drive (78% per sector, about LAP_MIN per lap) and a race lap under LAP_MIN is a DNF; cleanup and drop() only clear `inRace` when it still points at that race (leaving a race no longer ends your next one).
- **Tests**: e2e/kart-watch.js (two browsers: watch from the stands, ghost lap; needs a fresh BANK_FILE), e2e/kart-soak.js (24 socket players x 6 rounds, every mode, quitters and cheaters; checks nobody gets stuck and chips add up; server KART_TIME_SCALE=0.05).
