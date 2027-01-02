/* Eight-ball: the table, the balls and the rules, with nothing on screen. The 3D table (src/pool6.js) draws it, the robot plays its shots in it before it
   picks one, and src/pool-test.js checks it. Metres: x along the table, z across it, the middle is 0,0. Ball 0 is the cue ball, 1-7 solids, 8, 9-15 stripes.
   A ball has a speed (vx, vz) and a roll (rx, rz: how fast its underside turns). Cloth drags the two together, which is what makes draw and follow work. */
(function (root) {
  const HX = 1.5, HZ = 0.75, R = 0.052, DT = 1 / 360, G = 9.8, SLIDE = 0.24, ROLL = 0.045, MAXV = 6.6, CG = 0.125, MG = 0.115, JAW = 0.022;
  const POCK = [[-HX - 0.025, -HZ - 0.025, 0.098], [0, -HZ - 0.06, 0.092], [HX + 0.025, -HZ - 0.025, 0.098], [-HX - 0.025, HZ + 0.025, 0.098], [0, HZ + 0.06, 0.092], [HX + 0.025, HZ + 0.025, 0.098]];
  const JAWS = []; for (const s of [-1, 1]) for (const q of [-1, 1]) { JAWS.push([s * (HX - CG), q * (HZ + JAW)], [s * (HX + JAW), q * (HZ - CG)], [s * MG, q * (HZ + JAW)]); }
  const ball = (n, x, z) => ({ n, x, z, vx: 0, vz: 0, rx: 0, rz: 0, on: true });
  function rack(rnd) {
    rnd = rnd || Math.random; const b = [ball(0, -HX / 2, 0)], a = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    // the 8 goes in the middle, and the two back corners are one of each
    const lo = a.splice(a.findIndex(n => n < 8), 1)[0], hi = a.splice(a.findIndex(n => n > 8), 1)[0], c = rnd() < 0.5 ? [lo, hi] : [hi, lo]; let k = 0;
    for (let r = 0; r < 5; r++) for (let i = 0; i <= r; i++) { const n = r === 2 && i === 1 ? 8 : r === 4 && i === 0 ? c[0] : r === 4 && i === 4 ? c[1] : a[k++]; b[n] = ball(n, HX / 2 - 0.05 + r * (R * 1.745 + 0.0006) + (rnd() - 0.5) * 0.0008, (i - r / 2) * (R * 2 + 0.0008) + (rnd() - 0.5) * 0.0008); }
    return b;
  }
  const still = b => !b.some(o => o.on && (o.vx || o.vz || o.rx || o.rz));
  // hit the cue ball: angle, power 0..1, spin -1 (draw) .. 1 (follow)
  function hit(b, ang, pw, spin) { const v = 0.35 + (MAXV - 0.35) * Math.pow(Math.max(0, Math.min(1, pw)), 1.35), c = b[0], s = Math.max(-1, Math.min(1, spin || 0)); c.vx = Math.cos(ang) * v; c.vz = Math.sin(ang) * v; c.rx = c.vx * s * 0.95; c.rz = c.vz * s * 0.95; }
  // one small step. ev(kind, ball, other or pocket, speed)
  function step(b, ev) {
    const mv = [];
    for (const o of b) { if (!o || !o.on) continue; if (!(o.vx || o.vz || o.rx || o.rz)) continue; mv.push(o);
      const sx = o.vx - o.rx, sz = o.vz - o.rz, sl = Math.hypot(sx, sz), dv = SLIDE * G * DT;
      if (sl > dv * 3.5) { o.vx -= sx / sl * dv; o.vz -= sz / sl * dv; o.rx += sx / sl * dv * 2.5; o.rz += sz / sl * dv * 2.5; }
      else { const mx = (o.vx * 5 + o.rx * 2) / 7, mz = (o.vz * 5 + o.rz * 2) / 7, v = Math.hypot(mx, mz), q = ROLL * G * DT + v * 0.09 * DT; if (v <= q * 1.5) { o.vx = o.vz = o.rx = o.rz = 0; } else { const f = (v - q) / v; o.vx = o.rx = mx * f; o.vz = o.rz = mz * f; } }
      o.x += o.vx * DT; o.z += o.vz * DT; }
    for (const o of mv) {
      for (const p of b) { if (!p || !p.on || p === o) continue; const dx = p.x - o.x; if (dx > R * 2 || dx < -R * 2) continue; const dz = p.z - o.z, d2 = dx * dx + dz * dz; if (d2 >= R * R * 4) continue; const d = Math.sqrt(d2) || 1e-6, nx = dx / d, nz = dz / d, pen = (R * 2 - d) / 2; o.x -= nx * pen; o.z -= nz * pen; p.x += nx * pen; p.z += nz * pen;
        const vn = (o.vx - p.vx) * nx + (o.vz - p.vz) * nz; if (vn <= 0) continue; const j = vn * 0.975; o.vx -= nx * j; o.vz -= nz * j; p.vx += nx * j; p.vz += nz * j; if (!mv.includes(p)) mv.push(p); if (ev) ev('ball', o, p, vn); }
      for (let k = 0; k < 6; k++) { const q = POCK[k], dx = o.x - q[0], dz = o.z - q[1]; if (dx * dx + dz * dz < q[2] * q[2] || (k === 5 && (Math.abs(o.x) > HX + 0.12 || Math.abs(o.z) > HZ + 0.14))) { let w = k; if (dx * dx + dz * dz >= q[2] * q[2]) { let bd = 1e9; POCK.forEach((c, i) => { const d = Math.hypot(o.x - c[0], o.z - c[1]); if (d < bd) { bd = d; w = i; } }); } const v = Math.hypot(o.vx, o.vz); o.on = false; o.pv = [o.vx, o.vz]; o.vx = o.vz = o.rx = o.rz = 0; if (ev) ev('pot', o, w, v); break; } }
      if (!o.on) continue;
      const ax = Math.abs(o.x), az = Math.abs(o.z);
      if (ax > HX - R && az < HZ - CG && ax < HX + R) { const s = Math.sign(o.x); o.x = s * (HX - R); if (o.vx * s > 0) { if (ev) ev('rail', o, 0, Math.abs(o.vx)); o.vx *= -0.76; o.rx *= -0.3; o.vz *= 0.95; } }
      if (az > HZ - R && ax < HX - CG && ax > MG && az < HZ + R) { const s = Math.sign(o.z); o.z = s * (HZ - R); if (o.vz * s > 0) { if (ev) ev('rail', o, 0, Math.abs(o.vz)); o.vz *= -0.76; o.rz *= -0.3; o.vx *= 0.95; } }
      for (const q of JAWS) { const dx = o.x - q[0], dz = o.z - q[1], d = Math.hypot(dx, dz) || 1e-6, m = R + JAW; if (d >= m) continue; const nx = dx / d, nz = dz / d, vn = o.vx * nx + o.vz * nz; o.x = q[0] + nx * m; o.z = q[1] + nz * m; if (vn < 0) { if (ev) ev('rail', o, 0, -vn); o.vx -= nx * vn * 1.6; o.vz -= nz * vn * 1.6; o.rx *= 0.6; o.rz *= 0.6; } }
    }
  }
  const copy = b => b.map(o => Object.assign({}, o));
  // play a shot out to the end: { first, pots, rails }
  function play(b, ang, pw, spin, max) { const S = { first: 0, pots: [], rails: 0 }; hit(b, ang, pw, spin); for (let i = 0; i < (max || 14) / DT && !still(b); i++) step(b, note(S)); return S; }
  const note = S => (k, o, p) => { if (k === 'ball' && !S.first && (o.n === 0 || p.n === 0)) S.first = o.n || p.n; else if (k === 'pot') S.pots.push(o.n); else if (k === 'rail') S.rails++; };
  const kind = n => n === 0 ? '' : n < 8 ? 'solid' : n > 8 ? 'stripe' : 'eight', other = k => k === 'solid' ? 'stripe' : 'solid';
  const left = (b, k) => b.filter(o => o.on && kind(o.n) === k).length;
  // a game: who 0 = you, 1 = the robot; mine[who] = 'solid' | 'stripe' | null
  const newGame = (rnd, who) => ({ b: rack(rnd), who: who || 0, mine: [null, null], brk: true, hand: true, over: null, shots: 0 });
  const target = (g, who) => { const k = g.mine[who]; return k ? (left(g.b, k) ? k : 'eight') : null; };
  const legal = (g, who, n) => { const t = target(g, who); return t ? kind(n) === t : n !== 8; };
  const free = (b, x, z, brk) => Math.abs(z) <= HZ - R && x >= -HX + R && x <= (brk ? -HX / 2 : HX - R) && !b.some(o => o.on && o.n && Math.hypot(o.x - x, o.z - z) < R * 2 + 0.002) && !POCK.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2] + 0.02);
  // what the shot S means. t = what the shooter was aiming for before it
  function judge(g, S, t) {
    const w = g.who, r = { foul: '', pots: S.pots.filter(n => n), again: false, msg: '' }, brk = g.brk; g.shots++; g.brk = false; g.hand = false;
    if (S.pots.includes(0)) r.foul = 'scratch'; else if (!S.first) r.foul = 'nothing'; else if (!brk && (t ? kind(S.first) !== t : S.first === 8)) r.foul = 'wrong';
    if (r.pots.includes(8)) {
      if (brk) { spot(g.b, 8); r.pots = r.pots.filter(n => n !== 8); r.spot8 = true; }
      else { g.over = { win: t === 'eight' && !r.foul ? w : 1 - w, why: r.foul ? 'foul8' : t === 'eight' ? 'eight' : 'early8' }; return r; }
    }
    if (!g.mine[w] && !brk && !r.foul) { const k = r.pots.map(kind).find(k => k !== 'eight'); if (k) { g.mine[w] = k; g.mine[1 - w] = other(k); r.took = k; } }
    if (!r.foul) { const k = g.mine[w]; r.good = r.pots.filter(n => !k || kind(n) === k); r.again = r.good.length > 0; } else r.good = [];
    if (!r.again) g.who = 1 - w; if (r.foul) { g.hand = true; const c = g.b[0]; if (!c.on) { c.on = true; spot(g.b, 0); } } return r;
  }
  function spot(b, n) { const o = b[n]; o.on = false; let x = n ? HX / 2 : -HX / 2, z = 0; for (let k = 0; k < 400 && !free(b, x, z); k++) { z = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.03 % (HZ - R); if (k > 40) x = (n ? HX / 2 : -HX / 2) + (k % 7 - 3) * 0.12; } Object.assign(o, { on: true, x, z, vx: 0, vz: 0, rx: 0, rz: 0 }); }
  // where the cue ball goes along a line: the ball it meets first and the spot it meets it, or the cushion
  function look(b, ang) { const c = b[0], dx = Math.cos(ang), dz = Math.sin(ang); let bt = 1e9, hitb = null; for (const o of b) { if (!o.on || !o.n) continue; const fx = o.x - c.x, fz = o.z - c.z, al = fx * dx + fz * dz; if (al <= 0) continue; const h2 = fx * fx + fz * fz - al * al, m = R * R * 4 - h2; if (m <= 0) continue; const t = al - Math.sqrt(m); if (t < bt && t > -R) { bt = Math.max(0, t); hitb = o; } }
    const tx = dx > 0 ? (HX - R - c.x) / dx : dx < 0 ? (-HX + R - c.x) / dx : 1e9, tz = dz > 0 ? (HZ - R - c.z) / dz : dz < 0 ? (-HZ + R - c.z) / dz : 1e9, w = Math.max(0, Math.min(tx, tz)); if (bt > w) { bt = w; hitb = null; } return { t: bt, x: c.x + dx * bt, z: c.z + dz * bt, ball: hitb }; }
  // every straight pot there is for whoever is up, easiest first
  function pots(g, who) { const L = [], c = g.b[0]; for (const o of g.b) { if (!o.on || !o.n || !legal(g, who, o.n)) continue; for (let k = 0; k < 6; k++) { const q = POCK[k], ax = k === 1 || k === 4 ? 0 : -Math.sign(q[0]) * 0.03, az = k === 1 || k === 4 ? 0 : -Math.sign(q[1]) * 0.03, px = q[0] + ax - o.x, pz = q[1] + az - o.z, pl = Math.hypot(px, pz), gx = o.x - px / pl * R * 2, gz = o.z - pz / pl * R * 2, cx = gx - c.x, cz = gz - c.z, cl = Math.hypot(cx, cz) || 1e-6, cut = (cx * px + cz * pz) / cl / pl; if (cut < 0.2) continue; if ((k === 1 || k === 4) && Math.abs(pz / pl) < 0.45) continue;
      const clear = (x0, z0, x1, z1, sk) => { const X = x1 - x0, Z = z1 - z0, l = Math.hypot(X, Z) || 1e-6; return !g.b.some(p => { if (!p.on || !p.n || sk.includes(p.n)) return false; const t = Math.max(0, Math.min(1, ((p.x - x0) * X + (p.z - z0) * Z) / l / l)); return Math.hypot(x0 + X * t - p.x, z0 + Z * t - p.z) < R * 1.98; }); };
      if (!clear(c.x, c.z, gx, gz, [o.n]) || !clear(o.x, o.z, q[0], q[1], [o.n])) continue; L.push({ n: o.n, k, ang: Math.atan2(cz, cx), cut, d: cl + pl, need: Math.min(1, 0.22 + (cl * 0.5 + pl) * 0.16 / cut), ease: cut * cut / (0.5 + cl * 0.6 + pl) }); } } return L.sort((a, b) => b.ease - a.ease); }
  const api = { HX, HZ, R, DT, POCK, JAWS, CG, MG, JAW, MAXV, rack, still, hit, step, play, note, copy, kind, left, newGame, target, legal, free, judge, look, pots };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; root.FELT_POOL = api;
})(typeof window !== 'undefined' ? window : globalThis);
