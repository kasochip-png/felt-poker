// FELT Speedway: shared, pure rules for the go-kart track. Used by the server (server/karts.js: race clock, lap checks,
// bot finish times, records, chips) and the browser (src/kart3d.js: the track, driving, bots; src/kart-ui.js: menus).
// Everything here is deterministic: the same inputs give the same track and the same bot drive on every machine.
(function (root) {
  /* ===================== THE TRACK =====================
     A closed circuit built from control points (metres, x right, z toward the camera) with a centripetal Catmull-Rom
     curve, then resampled every STEP metres. Long front straight past the grandstand, a fast right-hand sweeper,
     the "Chicane", a tight hairpin at the far end, the back esses and a long left-hander onto the straight. */
  var STEP = 1;            // metres between samples
  var W = 13;              // tarmac width
  var RUNOFF = 5.5;        // grass between the kerb and the tyre wall
  var CP_N = 16;           // checkpoints per lap (cp 0 is the start / finish line)
  var PTS = [
    [-70, 44], [-20, 46], [30, 45], [70, 41],        // front straight (heading +x), grandstand on the outside
    [96, 28], [104, 4], [94, -18],                    // turn 1: the long right-hand sweeper
    [72, -22], [58, -10], [42, -16], [36, -36],       // the chicane
    [46, -60], [36, -80], [10, -84], [-4, -68],       // far end and the hairpin
    [-14, -44], [-36, -34], [-62, -46], [-88, -40],   // back esses
    [-104, -16], [-100, 16], [-88, 36]                // the long left-hander onto the straight
  ];

  function catmull(P, segs) {
    // centripetal Catmull-Rom through closed points P, `segs` samples per span
    var n = P.length, out = [];
    function d(a, b) { return Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5) || 1e-4; }
    for (var i = 0; i < n; i++) {
      var p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      var t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
      for (var k = 0; k < segs; k++) {
        var t = t1 + (t2 - t1) * k / segs, q = [];
        for (var c = 0; c < 2; c++) {
          var a1 = (t1 - t) / (t1 - t0) * p0[c] + (t - t0) / (t1 - t0) * p1[c];
          var a2 = (t2 - t) / (t2 - t1) * p1[c] + (t - t1) / (t2 - t1) * p2[c];
          var a3 = (t3 - t) / (t3 - t2) * p2[c] + (t - t2) / (t3 - t2) * p3[c];
          var b1 = (t2 - t) / (t2 - t0) * a1 + (t - t0) / (t2 - t0) * a2;
          var b2 = (t3 - t) / (t3 - t1) * a2 + (t - t1) / (t3 - t1) * a3;
          q[c] = (t2 - t) / (t2 - t1) * b1 + (t - t1) / (t2 - t1) * b2;
        }
        out.push(q);
      }
    }
    return out;
  }
  function buildTrack() {
    var raw = catmull(PTS, 60), n = raw.length, cum = [0];
    for (var i = 1; i <= n; i++) cum.push(cum[i - 1] + Math.hypot(raw[i % n][0] - raw[i - 1][0], raw[i % n][1] - raw[i - 1][1]));
    var L = cum[n], N = Math.round(L / STEP), X = new Float64Array(N), Z = new Float64Array(N), j = 0;
    for (var k = 0; k < N; k++) {
      var s = k * L / N; while (cum[j + 1] < s) j++;
      var u = (s - cum[j]) / ((cum[j + 1] - cum[j]) || 1), a = raw[j], b = raw[(j + 1) % n];
      X[k] = a[0] + (b[0] - a[0]) * u; Z[k] = a[1] + (b[1] - a[1]) * u;
    }
    var ds = L / N, TX = new Float64Array(N), TZ = new Float64Array(N), H = new Float64Array(N), K = new Float64Array(N);
    for (k = 0; k < N; k++) { var p = (k - 1 + N) % N, q2 = (k + 1) % N, dx = X[q2] - X[p], dz = Z[q2] - Z[p], l = Math.hypot(dx, dz) || 1; TX[k] = dx / l; TZ[k] = dz / l; H[k] = Math.atan2(TX[k], TZ[k]); }
    // signed curvature (1/m), smoothed over ~10 m: + = turning left (toward -x when heading +z... i.e. counter-clockwise seen from above)
    var raw2 = new Float64Array(N);
    for (k = 0; k < N; k++) { var a0 = H[(k - 3 + N) % N], a3 = H[(k + 3) % N], dh = a3 - a0; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; raw2[k] = dh / (6 * ds); }
    for (k = 0; k < N; k++) { var sum = 0; for (var m = -5; m <= 5; m++) sum += raw2[(k + m + N) % N]; K[k] = sum / 11; }
    var cps = []; for (k = 0; k < CP_N; k++) cps.push(Math.round(k * N / CP_N) % N);
    return { N: N, L: L, ds: ds, X: X, Z: Z, TX: TX, TZ: TZ, H: H, K: K, cps: cps };
  }
  var TR = buildTrack();

  /* ===================== THE KART =====================
     Arcade-real: a 125cc-style kart, about 105 km/h flat out, grippy but it slides if you yank the handbrake. */
  var KART = {
    VTOP: 29,          // m/s on tarmac (about 65 mph)
    ACC: 15,           // launch acceleration, fades toward VTOP
    BRAKE: 26, DRAG: 0.6,
    ALAT: 22,          // tyre grip (m/s^2 of cornering)
    ALAT_DRIFT: 15,    // the rear lets go while drifting
    YAW_MAX: 2.4,      // fastest turn at walking pace (rad/s)
    GRASS_TOP: 11, GRASS_DRAG: 2.2,
    SLIP_BONUS: 0.07,  // slipstream: up to +7% top speed tucked in behind another kart
    REV_TOP: 6,
    R: 1.15            // collision radius
  };
  // forward acceleration at speed v with full throttle
  function accelAt(v, top) { top = top || KART.VTOP; return v >= top ? 0 : KART.ACC * (1 - v / top) + 1.2; }

  /* ===================== THE IDEAL LINE (bots and the time checks) =====================
     Speed limit at every sample from the corner radius, then a backward braking pass. */
  function speedCaps(fac) {
    fac = fac || 1; var N = TR.N, cap = new Float64Array(N), lim = KART.ALAT * fac * fac, top = KART.VTOP * fac;
    for (var k = 0; k < N; k++) { var c = Math.abs(TR.K[k]); cap[k] = Math.min(top, c > 1e-5 ? Math.sqrt(lim / c) : top); }
    // brake in time: walk backwards twice around the loop
    var br = KART.BRAKE * 0.8 * fac;
    for (var pass = 0; pass < 2; pass++) for (var i = N - 1; i >= 0; i--) { var nx = cap[(i + 1) % N], v2 = Math.sqrt(nx * nx + 2 * br * TR.ds); if (v2 < cap[i]) cap[i] = v2; }
    return cap;
  }
  var CAP1 = speedCaps(1);
  // simulate a kart driving the ideal line from distance s0 (negative = on the grid behind the line) for `laps` laps.
  // fac scales grip and top speed (bots: 0.86 easy .. 1.0 flawless). Returns { t: finish ms, D: distances every DT ms }
  var SIM_DT = 50;
  var capCache = {};
  function capsFor(fac) { var k = fac.toFixed(3); if (!capCache[k]) { capCache[k] = speedCaps(fac); var ks = Object.keys(capCache); if (ks.length > 40) delete capCache[ks[0]]; } return capCache[k]; }
  function simDrive(fac, laps, s0, react) {
    var cap = capsFor(fac), N = TR.N, L = TR.L, top = KART.VTOP * fac, s = s0, v = 0, t = 0, dt = SIM_DT / 1000, D = [s], end = laps * L;
    var wait = (react || 0) / 1000;
    while (s < end && t < 900) {
      if (wait > 0) { wait -= dt; t += dt; D.push(s); continue; }
      var i = Math.floor((((s % L) + L) % L) / TR.ds) % N, c = cap[i];
      // the cap ahead (look ~0.5s ahead so it brakes smoothly)
      var j = Math.floor((((s + v * 0.25) % L) + L) % L / TR.ds) % N; c = Math.min(c, cap[j]);
      if (v < c) v = Math.min(c, v + accelAt(v, top) * dt); else v = Math.max(c, v - KART.BRAKE * dt);
      s += v * dt; t += dt; D.push(s);
    }
    // exact crossing time of the finish
    var n = D.length, a = D[n - 2], b = D[n - 1], u = b > a ? (end - a) / (b - a) : 1;
    return { t: Math.round(((n - 2) + Math.max(0, Math.min(1, u))) * SIM_DT), D: D };
  }
  // the reference flying lap (a flawless driver on the ideal line)
  var LAP_REF = (function () { var r1 = simDrive(1, 1, 0, 0).t, r2 = simDrive(1, 2, 0, 0).t; return r2 - r1; })();
  // nothing on four wheels laps faster than this; the server refuses laps below it
  var LAP_MIN = Math.round(LAP_REF * 0.8);

  /* ===================== RACE RULES ===================== */
  var RACE = {
    MAX_KARTS: 8, LAPS: [1, 2, 3, 5], LAPS_DEF: 3, TT_LAPS: 50,
    GRID_GAP: 7, GRID_LANE: 3.2, COUNT_MS: 4200,   // the lights: 4 reds then green
    AFTER_FIRST_MS: 30000,                          // after the winner crosses, the rest get 30 s to finish
    LOBBY_MS: 10 * 60000,
    MIN_WAGER: 10,
    LEVELS: {
      easy: { name: 'Rookie', lo: 0.78, hi: 0.84, prize: [120, 50, 20] },
      normal: { name: 'Club', lo: 0.86, hi: 0.91, prize: [300, 120, 50] },
      hard: { name: 'Pro', lo: 0.93, hi: 0.975, prize: [700, 250, 100] }
    },
    PRIZE_RACES_DAY: 8,        // bot-race prizes are paid on your first 8 bot races a day
    PRIZE_MIN_BOTS: 3,         // and only with at least 3 bots in the field
    RECORD_BONUS: 2500,        // breaking the all-time lap record (once a day)
    PB_XP: 30,
    BOT_NAMES: ['Turbo Tina', 'Sideways Sam', 'Lefty Lou', 'Max Apex', 'Brake-Late Blake', 'Kerb Kate', 'Drift Daddy', 'Pole Paula', 'Grid Greg', 'Chicane Charlie', 'Tyre Tyler', 'Slipstream Sue'],
    COLORS: ['#e23b3b', '#2f7bff', '#ffcf2e', '#2bd17e', '#ff7a1a', '#b05cff', '#20d4d4', '#ff5fb0', '#e8e8e8', '#222831']
  };
  // where grid slot k sits (distance along the track; negative = behind the line, lateral offset in metres)
  function gridSlot(k) { var row = Math.floor(k / 2); return { s: -(8 + row * RACE.GRID_GAP + (k % 2) * 3.5), off: (k % 2 ? 1 : -1) * RACE.GRID_LANE }; }
  // shortest time a kart could cover the stretch from checkpoint a to checkpoint b (server sanity check):
  // 78% of the flawless reference drive over that stretch, so the floors add up to about LAP_MIN
  var CP_T = (function () {
    var r = simDrive(1, 2, 0, 0).D, L = TR.L, out = [], k, j = 0, dt = SIM_DT;
    for (k = 0; k <= CP_N; k++) { var target = L + TR.cps[k % CP_N] * TR.ds + (k === CP_N ? L : 0); while (j < r.length - 1 && r[j + 1] < target) j++; out.push(j * dt); }
    return out;   // time on a flying lap from the line to checkpoint k (k = CP_N is the full lap)
  })();
  function minSegMs(a, b) {
    a %= CP_N; b %= CP_N; var ta = CP_T[a] - CP_T[0], tb = (b === 0 ? CP_T[CP_N] : CP_T[b]) - CP_T[0], d = tb - ta; if (d <= 0) d += CP_T[CP_N] - CP_T[0];
    return d * 0.78;
  }

  /* ===================== WHERE AM I ON THE TRACK ===================== */
  // nearest sample to (x, z), searching around a hint index (or the whole loop without one)
  function nearest(x, z, hint, span) {
    var N = TR.N, best = -1, bd = 1e18, X = TR.X, Z = TR.Z;
    if (hint == null || hint < 0) { for (var i = 0; i < N; i += 4) { var d = (X[i] - x) * (X[i] - x) + (Z[i] - z) * (Z[i] - z); if (d < bd) { bd = d; best = i; } } hint = best; span = 8; }
    span = span || 40;
    for (var k = -span; k <= span; k++) { var j = (hint + k + N) % N, e = (X[j] - x) * (X[j] - x) + (Z[j] - z) * (Z[j] - z); if (e < bd) { bd = e; best = j; } }
    // signed lateral offset: + = left of the direction of travel
    var lat = (x - X[best]) * TR.TZ[best] - (z - Z[best]) * TR.TX[best];
    return { i: best, lat: lat, d: Math.sqrt(bd) };
  }
  // a point at distance s along the track, shifted `off` metres to the left
  function at(s, off) {
    var L = TR.L, N = TR.N, f = ((((s % L) + L) % L) / TR.ds), i = Math.floor(f) % N, j = (i + 1) % N, u = f - Math.floor(f);
    var x = TR.X[i] + (TR.X[j] - TR.X[i]) * u, z = TR.Z[i] + (TR.Z[j] - TR.Z[i]) * u, tx = TR.TX[i] + (TR.TX[j] - TR.TX[i]) * u, tz = TR.TZ[i] + (TR.TZ[j] - TR.TZ[i]) * u, l = Math.hypot(tx, tz) || 1;
    tx /= l; tz /= l; off = off || 0;
    return { x: x + tz * off, z: z - tx * off, h: Math.atan2(tx, tz), i: i };   // left of travel = (tz, -tx)
  }

  // the line a bot takes: hugs the inside of corners, wanders a little, keeps to its lane on the straights
  function botLine(s, lane) {
    var L = TR.L, N = TR.N, i = Math.floor(((((s + 12) % L) + L) % L) / TR.ds) % N, k = TR.K[i];
    var inside = Math.max(-1, Math.min(1, k * 40)) * (W / 2 - 1.6);   // + curvature turns left: the inside is to the left
    var w = Math.min(1, Math.abs(k) * 60);
    return inside * w + lane * (1 - w);
  }

  var api = { TR: TR, W: W, RUNOFF: RUNOFF, CP_N: CP_N, PTS: PTS, KART: KART, RACE: RACE, accelAt: accelAt, speedCaps: speedCaps, capsFor: capsFor, simDrive: simDrive, SIM_DT: SIM_DT,
    LAP_REF: LAP_REF, LAP_MIN: LAP_MIN, gridSlot: gridSlot, minSegMs: minSegMs, nearest: nearest, at: at, botLine: botLine,
    fmtTime: function (ms) { if (!(ms > 0)) return '--:--.---'; var m = Math.floor(ms / 60000), s = (ms % 60000) / 1000; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(3); } };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_KARTS = api;
})(this);
