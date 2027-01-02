/* ---------------- Horse racing out on the real track (Dec 23) ----------------
   The casino's shared race, played where it happens: the field walks up to the line in front of a betting counter, you drop chips
   on a horse, and when the race goes the camera leaves the counter and follows the leaders round to the finish.
   src/casino5.js builds the track (track5) and says where every horse is (raceView5); this file draws the horses, the counter,
   the boards over the horses and the cameras. The panel's state is G6S.race = NG.rc (src/games-ui.js). */
const RACE6 = { on: false, o: null, tray: null, phase: '', boards: [], bs: '', ts: '', p: new THREE.Vector3(), l: new THREE.Vector3(), at: 0, last: 0, cut: false };
const RC6_W = 2.94, RC6_PITCH = 0.475;
// the counter stands on the dirt just past the line, facing the field; horse 1 is on your left
function raceTable6() {
  if (!RACE6.o) { const g = new THREE.Group(); g.position.set(TRACK5.cx - TRACK5.R - 5.2, -0.35, TRACK5.cz - 2.6); g.rotation.y = Math.PI; g.updateMatrixWorld(); g.userData = { kind: 'ng', game: 'race', P: g.matrixWorld.clone(), seats: [] }; RACE6.o = g; }
  return RACE6.o;
}
function raceDef6() {
  return { cells: Array.from({ length: 6 }, (_, i) => { const cx = (i - 2.5) * RC6_PITCH; return { key: 'h' + i, x0: cx - 0.225, x1: cx + 0.225, z0: 0.5, z1: 0.98, cx, cz: 0.8 }; }),
    y: 1.302, cap: 3, dealer: [0, 1.36, -0.6], cam: [[0, 3.75, 4.15], [0, 1.2, -2.0]], acts: cpLedge(1.36, 1.3), home: { y: 1.302, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.17 }) } };
}
// a point on the oval measured along the middle lane, so every lane reaches the turns and the finish line together
function trackAt6(d, lane) {
  const { cx, cz, R, L } = TRACK5, r = R + lane, r0 = R + 4.5, A = Math.PI * r0, P = 4 * L + 2 * A; d = ((d % P) + P) % P;
  if (d < L) return { x: cx - r, z: cz - d, h: Math.PI }; d -= L;
  if (d < A) { const a = Math.PI + d / r0; return { x: cx + Math.cos(a) * r, z: cz - L + Math.sin(a) * r, h: a }; } d -= A;
  if (d < 2 * L) return { x: cx + r, z: cz - L + d, h: 0 }; d -= 2 * L;
  if (d < A) { const a = d / r0; return { x: cx + Math.cos(a) * r, z: cz + L + Math.sin(a) * r, h: a }; } d -= A;
  return { x: cx - r, z: cz + L - d, h: Math.PI };
}
// ---- the horses: one smooth body, legs that bend at the knee, a mane, a tail, and a jockey in the horse's colours
function loft6(rings, seg) {   // rings: [z, y, rx, ry, tone]; a tube along the path, each ring square to it
  const n = seg || 14, pos = [], col = [], idx = [];
  rings.forEach((r, i) => { const a = rings[Math.max(0, i - 1)], b = rings[Math.min(rings.length - 1, i + 1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tz = (b[0] - a[0]) / len, ty = (b[1] - a[1]) / len;
    for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2, u = Math.sin(t) * r[3]; pos.push(Math.cos(t) * r[2] + (r[5] || 0), r[1] + u * tz, r[0] - u * ty); const c = r[4] == null ? 1 : r[4]; col.push(c, c, c); } });
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n, c = a + n, d = b + n; idx.push(a, b, c, b, d, c); }
  for (const [s, flip] of [[0, 0], [rings.length - 1, 1]]) { const r = rings[s], o = pos.length / 3; pos.push(r[5] || 0, r[1], r[0]); const c = r[4] == null ? 1 : r[4]; col.push(c, c, c); for (let k = 0; k < n; k++) { const a = s * n + k, b = s * n + (k + 1) % n; flip ? idx.push(a, b, o) : idx.push(b, a, o); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function join6(list) {   // [geometry, matrix, [r, g, b]]: one mesh with its colours painted on
  const pos = [], nor = [], col = [];
  for (const [g0, m, c] of list) { const g = g0.index ? g0.toNonIndexed() : g0.clone(); if (m) g.applyMatrix4(m); const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color; for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); col.push(C ? C.array[i] * (c ? c[i % 3] : 1) : c ? c[i % 3] : 1); } }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return o;
}
function horseGeo6() {
  const D = 0.16, ball = new THREE.SphereGeometry(1, 12, 8), B = (x, y, z, rx, ry, rz, a, c) => [ball, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(a || 0, 0, 0)), new THREE.Vector3(rx, ry, rz)), c];
  const tube = (x, pts, c) => [loft6(pts, 10), new THREE.Matrix4().makeTranslation(x, 0, 0), c];
  const body = loft6([[-1.0, 1.44, 0.05, 0.08], [-0.94, 1.45, 0.2, 0.24], [-0.74, 1.47, 0.29, 0.34], [-0.45, 1.45, 0.27, 0.32], [-0.1, 1.41, 0.285, 0.335], [0.25, 1.42, 0.28, 0.35], [0.52, 1.47, 0.25, 0.355], [0.74, 1.58, 0.2, 0.31], [0.92, 1.75, 0.15, 0.245], [1.06, 1.94, 0.115, 0.195], [1.18, 2.1, 0.1, 0.165], [1.28, 2.18, 0.108, 0.155], [1.4, 2.13, 0.105, 0.145], [1.53, 2.02, 0.082, 0.112], [1.66, 1.9, 0.068, 0.088, 0.7], [1.74, 1.83, 0.066, 0.08, 0.45], [1.79, 1.79, 0.04, 0.05, 0.4]], 16);
  const mane = loft6([[0.5, 1.82, 0.03, 0.05], [0.66, 1.95, 0.035, 0.1], [0.82, 2.1, 0.035, 0.12], [0.98, 2.25, 0.035, 0.12], [1.1, 2.35, 0.035, 0.1], [1.24, 2.38, 0.03, 0.06], [1.36, 2.31, 0.02, 0.03]], 8);
  const tail = loft6([[-0.96, 1.62, 0.03, 0.04], [-1.08, 1.6, 0.05, 0.06], [-1.2, 1.44, 0.07, 0.08], [-1.29, 1.18, 0.08, 0.09], [-1.34, 0.9, 0.06, 0.07], [-1.36, 0.68, 0.015, 0.02]], 8);
  const cone = new THREE.ConeGeometry(0.035, 0.15, 7), hd = [D, D, D];
  const horse = join6([[body], [mane, null, hd], [tail, null, hd], [cone, M4(-0.06, 2.38, 1.24, 0.2, 0, 0.12)], [cone, M4(0.06, 2.38, 1.24, 0.2, 0, -0.12)],
    B(-0.098, 2.16, 1.39, 0.014, 0.024, 0.028, 0, [0.05, 0.05, 0.05]), B(0.098, 2.16, 1.39, 0.014, 0.024, 0.028, 0, [0.05, 0.05, 0.05]), B(0, 2.18, 1.47, 0.03, 0.03, 0.15, 0.72, [3, 3, 3])]);
  // a leg: from the hip down to the knee, then knee to hoof. Each part hangs from the origin.
  const up = loft6([[0, 0.16, 0.1, 0.13], [0, 0, 0.115, 0.15], [0, -0.2, 0.085, 0.105], [0, -0.42, 0.055, 0.062], [0, -0.52, 0.058, 0.065]].map(r => [r[0], r[1], r[2], r[3]]), 10);
  const low = join6([[loft6([[0, 0.03, 0.056, 0.062], [0, -0.1, 0.042, 0.046], [0, -0.34, 0.036, 0.042], [0.02, -0.42, 0.045, 0.05]], 10)], [new THREE.CylinderGeometry(0.05, 0.068, 0.09, 10), M4(0, -0.475, 0.035), [0.2, 0.2, 0.2]]]);
  const silk = join6([B(0, 2.03, 0.08, 0.17, 0.2, 0.3, 0.75), B(-0.17, 1.98, 0.32, 0.055, 0.055, 0.2, 0.75), B(0.17, 1.98, 0.32, 0.055, 0.055, 0.2, 0.75), [new THREE.BoxGeometry(0.03, 0.4, 0.5), M4(-0.292, 1.52, -0.06)], [new THREE.BoxGeometry(0.03, 0.4, 0.5), M4(0.292, 1.52, -0.06)], [new THREE.BoxGeometry(0.4, 0.03, 0.5), M4(0, 1.775, -0.06)]]);
  const W = [0.93, 0.92, 0.88], K = [0.08, 0.08, 0.09], S = [0.78, 0.55, 0.42];
  const kit = join6([tube(-0.24, [[-0.12, 1.98, 0.075, 0.09], [0.1, 1.84, 0.07, 0.08], [0.2, 1.72, 0.06, 0.065]], W), tube(0.24, [[-0.12, 1.98, 0.075, 0.09], [0.1, 1.84, 0.07, 0.08], [0.2, 1.72, 0.06, 0.065]], W), tube(-0.29, [[0.2, 1.74, 0.055, 0.06], [0.02, 1.55, 0.05, 0.055], [-0.06, 1.42, 0.045, 0.05]], K), tube(0.29, [[0.2, 1.74, 0.055, 0.06], [0.02, 1.55, 0.05, 0.055], [-0.06, 1.42, 0.045, 0.05]], K),
    B(-0.29, 1.4, 0.0, 0.045, 0.04, 0.1, 0, K), B(0.29, 1.4, 0.0, 0.045, 0.04, 0.1, 0, K), B(0, 2.27, 0.38, 0.105, 0.125, 0.115, 0, S), B(-0.13, 1.9, 0.52, 0.045, 0.045, 0.05, 0, S), B(0.13, 1.9, 0.52, 0.045, 0.045, 0.05, 0, S),
    [new THREE.CylinderGeometry(0.008, 0.008, 0.95, 5), M4(-0.115, 1.88, 0.98, Math.PI / 2 - 0.06, 0, 0), K], [new THREE.CylinderGeometry(0.008, 0.008, 0.95, 5), M4(0.115, 1.88, 0.98, Math.PI / 2 - 0.06, 0, 0), K], [new THREE.BoxGeometry(0.2, 0.05, 0.05), M4(0, 2.31, 0.485), [0.1, 0.1, 0.12]]]);
  const cap = join6([B(0, 2.34, 0.37, 0.128, 0.1, 0.14, 0), [new THREE.BoxGeometry(0.16, 0.015, 0.1), M4(0, 2.335, 0.52, 0.15)]]);
  return { horse, up, low, silk, kit, cap };
}
function raceHorses6(out) {
  const N = RACE5.N, G = horseGeo6(), im = (geo, n, em, o) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial(Object.assign({ color: 0xffffff, vertexColors: true, roughness: 0.55, emissive: em, emissiveIntensity: 1, fog: false }, o || {})), n); m.frustumCulled = false; m.userData.dyn = true; out.add(m); return m; };
  const hm = im(G.horse, N, 0x1c0f08), uL = im(G.up, N * 4, 0x1c0f08), lL = im(G.low, N * 4, 0x160c07), jm = im(G.silk, N, 0x1c1c1c, { roughness: 0.38 }), km = im(G.kit, N, 0x181614), cm = im(G.cap, N, 0x222222, { roughness: 0.3 });
  const shT = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const shm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, fog: false }), N); shm.frustumCulled = false; shm.userData.dyn = true; out.add(shm);
  const coats = [0x7a4424, 0x3b2417, 0x9a6234, 0x2a1c15, 0x8d8a88, 0x5b301b, 0x201713, 0x74421f];
  for (let i = 0; i < N; i++) { const c = new THREE.Color(coats[i]); hm.setColorAt(i, c); for (let k = 0; k < 4; k++) { uL.setColorAt(i * 4 + k, c); lL.setColorAt(i * 4 + k, c.clone().multiplyScalar(i % 3 === 1 ? 1.9 : 0.55)); } jm.setColorAt(i, new THREE.Color(SILKS5[i])); cm.setColorAt(i, new THREE.Color(SILKS5[i])); }
  RACE5.hm = hm; RACE5.jm = jm; RACE6.out = out;
  const LEG = [[-0.15, 1.3, 0.56, 0, 1], [0.15, 1.3, 0.56, 0.7, 1], [-0.16, 1.32, -0.66, 3.0, 0], [0.16, 1.32, -0.66, 3.7, 0]], WALK = [0, 3.14, 4.71, 1.57];
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(1.45, 1.45, 1.45), one = new THREE.Vector3(1, 1, 1), a = new THREE.Matrix4(), b = new THREE.Matrix4(), zero = new THREE.Matrix4().makeScale(0, 0, 0), sh = new THREE.Vector3(1.7, 1, 4), P0 = 4 * TRACK5.L + 2 * Math.PI * (TRACK5.R + 4.5), st = Array.from({ length: N }, () => ({ ph: Math.random() * 6, d: 0, run: 0 }));
  let key = '', last = 0;
  RACE6.at6 = (V, i) => { const lane = 1.4 + i * (8 / Math.max(1, V.N - 1)) * 0.95; let d; if (V.phase === 'post') d = -11.5 + Math.min(1, V.prog * 1.25) * 6.7 - (i % 2) * 0.5; else { d = V.fr[i] * P0; if (V.phase === 'done') { const k = Math.min(V.over, 6); d = P0 + k * 5 * (1 - k / 12) + (1 - V.fr[i]) * -4 - V.order.indexOf(i) * 2.7 * Math.min(1, V.over / 1.4); } else d -= 4.8 * Math.max(0, 1 - V.fr[i] * 16); } return { d, lane }; };
  anim.push(tt => {
    const near = RACE6.on || (typeof RC5 !== 'undefined' && RC5.on) || cam.position.x > 14; if (!near && tt - last < 1000) return;   // nobody can see the track from the far side of the hall
    const real = Math.min(0.5, (tt - last) / 1000), dt = Math.min(0.1, real); last = tt; const V = raceView5();
    if (V.silks.join() !== key) { key = V.silks.join(); V.silks.forEach((c, i) => { if (i < N) { jm.setColorAt(i, new THREE.Color(c)); cm.setColorAt(i, new THREE.Color(c)); } }); jm.instanceColor.needsUpdate = cm.instanceColor.needsUpdate = true; }
    for (let i = 0; i < N; i++) {
      if (i >= V.N) { for (const m of [hm, jm, km, cm, shm]) m.setMatrixAt(i, zero); for (let k = 0; k < 4; k++) { uL.setMatrixAt(i * 4 + k, zero); lL.setMatrixAt(i * 4 + k, zero); } continue; }
      const S = st[i], L = RACE6.at6(V, i), sp = dt > 0 ? Math.min(25, Math.abs(L.d - S.d) / dt) : 0; S.d = L.d; S.run += ((V.phase === 'race' ? 1 : V.phase === 'done' ? Math.max(0, 1 - V.over / 4) : 0) - S.run) * Math.min(1, dt * 4);
      const still = V.phase === 'post' && sp < 0.05, run = S.run; S.ph += dt * (run > 0.05 ? 7 + run * 7.5 : still ? 0 : 3.2); const ph = S.ph, amp = still ? 0 : 0.26 + 0.5 * run;
      const p = trackAt6(L.d, L.lane), bob = run * 0.12 * (0.5 + 0.5 * Math.sin(ph * 1 + 1)) + (still ? 0.008 * Math.sin(tt / 700 + i * 2) : 0);
      e.set(run * 0.07 * Math.sin(ph) + (still ? 0.012 * Math.sin(tt / 1500 + i * 3) : 0), p.h, 0, 'YXZ'); q.setFromEuler(e); mm.compose(v.set(p.x, -0.77 + bob, p.z), q, s);
      hm.setMatrixAt(i, mm); jm.setMatrixAt(i, mm); km.setMatrixAt(i, mm); cm.setMatrixAt(i, mm);
      for (let k = 0; k < 4; k++) { const [lx, ly, lz, gp, front] = LEG[k], f = ph + (run > 0.4 ? gp : WALK[k]), hip = amp * Math.sin(f) + (front ? 0.06 : -0.04) * run, bend = still ? (front ? 0 : 0.1) : Math.max(0, Math.cos(f)) * (0.5 + 0.95 * run) + 0.06;
        a.makeRotationX(-hip).setPosition(lx, ly, lz).premultiply(mm); uL.setMatrixAt(i * 4 + k, a); b.makeRotationX(bend).setPosition(0, -0.52, 0).premultiply(a); lL.setMatrixAt(i * 4 + k, b); }
      a.compose(v.set(p.x, -0.29, p.z), q.setFromEuler(e.set(0, p.h, 0, 'YXZ')), sh); shm.setMatrixAt(i, a);
    }
    for (const m of [hm, uL, lL, jm, km, cm, shm]) m.instanceMatrix.needsUpdate = true;
    if (near && RACE5.tote && tt - RACE6.at > (V.phase === 'race' ? 400 : 1000)) { RACE6.at = tt; raceTote6(V); }
    if (RACE6.on) raceStep6(tt, real, V);
  });
}
// the infield screen: names, silks and odds before the race, the running order during it
function raceTote6(V) {
  if (!RACE6.tc) { const c = document.createElement('canvas'); c.width = 1024; c.height = 448; RACE6.tc = c; RACE6.tt = new THREE.CanvasTexture(c); RACE6.tt.colorSpace = THREE.SRGBColorSpace; RACE5.tote.material.map = RACE6.tt; RACE5.tote.material.needsUpdate = true; }
  const c = RACE6.tc.getContext('2d'), ord = V.phase === 'post' ? V.names.map((_, i) => i) : V.phase === 'done' ? V.order : V.names.map((_, i) => i).sort((a, b) => V.fr[b] - V.fr[a]);
  c.fillStyle = '#0a0d14'; c.fillRect(0, 0, 1024, 448); c.fillStyle = '#e9bd55'; c.fillRect(0, 0, 1024, 70); c.fillStyle = '#1a1206'; c.font = '700 40px Cinzel, Georgia'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('FELT DOWNS', 28, 38); c.textAlign = 'right'; c.font = '800 34px Inter, Arial';
  c.fillText(V.phase === 'post' ? (V.left ? 'BETS CLOSE IN ' + V.left : 'THEY\u2019RE OFF') : V.phase === 'race' ? 'RUNNING' : 'OFFICIAL RESULT', 996, 38);
  ord.slice(0, 6).forEach((h, k) => { const y = 104 + k * 60; if (V.phase === 'done' && k === 0) { c.fillStyle = 'rgba(233,189,85,.22)'; c.fillRect(0, y - 29, 1024, 58); } c.fillStyle = V.silks[h]; c.beginPath(); c.arc(56, y, 23, 0, 7); c.fill(); c.fillStyle = '#fff'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 5; c.font = '900 30px Inter, Arial'; c.textAlign = 'center'; c.strokeText(h + 1, 56, y + 2); c.fillText(h + 1, 56, y + 2); c.textAlign = 'left'; c.font = '700 36px Inter, Arial'; c.fillText(V.names[h], 104, y + 2, 620); c.textAlign = 'right'; c.fillStyle = '#ffd86b'; c.fillText(V.phase === 'post' ? (V.odds ? V.odds[h].toFixed(1) + '\u00d7' : '') : ['1st', '2nd', '3rd', '4th', '5th', '6th'][k], 990, y + 2); });
  RACE6.tt.needsUpdate = true; needs = true;
}
// ---- playing it: the counter, the boards over the horses, the cameras
function raceOpen6(P, tb) {   // called by cpChips3D once the chips are out; tb: the table's own group
  const D = raceDef6(), g = new THREE.Group(), z0 = 0.28, z1 = 1.33, d = z1 - z0, zc = (z0 + z1) / 2;
  const add6 = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); g.add(q); return q; };
  add6(new RoundedBoxGeometry(RC6_W + 0.1, 0.1, d + 0.1, 3, 0.03), M.wood, 0, 1.245, zc); add6(new RoundedBoxGeometry(RC6_W - 0.2, 1.2, 0.5, 3, 0.04), M.wood, 0, 0.62, zc - 0.05); for (const y of [0.12, 1.12]) add6(new THREE.BoxGeometry(RC6_W - 0.14, 0.05, 0.56), mats6().gold, 0, y, zc - 0.05);
  const c = document.createElement('canvas'); c.width = Math.round(RC6_W * 420); c.height = Math.round(d * 420); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const top = new THREE.Mesh(new THREE.PlaneGeometry(RC6_W, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); top.rotation.x = -Math.PI / 2; top.position.set(0, 1.3, zc); g.add(top);
  g.position.setFromMatrixPosition(P); g.quaternion.setFromRotationMatrix(P); tb.add(g);
  RACE6.on = true; RACE6.tray = { c, tex, z0, D, tb }; RACE6.phase = 'post'; RACE6.ts = RACE6.bs = ''; RACE6.cut = false;
  for (let i = 0; i < 6; i++) { const cv = document.createElement('canvas'); cv.width = 320; cv.height = 128; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); s.userData.dyn = true; s.renderOrder = 4; s.scale.set(1.5, 0.6, 1); RACE6.out.add(s); RACE6.boards.push({ s, cv, t }); }
}
function raceClose6() { if (!RACE6.on) return; RACE6.on = false; RACE6.tray = null; for (const b of RACE6.boards) { RACE6.out.remove(b.s); b.t.dispose(); b.s.material.dispose(); } RACE6.boards = []; needs = true; }
function raceTray6(V) {
  const T = RACE6.tray, S = G6S.race || {}, mine = S.mine || {}, sig = [V.no, V.left, V.names.join()].join('|'); if (sig === RACE6.ts) return; RACE6.ts = sig; void mine;
  const c = T.c.getContext('2d'), W = T.c.width, H = T.c.height; c.fillStyle = '#0f4a3a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.textAlign = 'center'; c.textBaseline = 'middle';
  T.D.cells.forEach((q, i) => { if (i >= V.N) return; const x = (q.x0 + RC6_W / 2) * 420, y = (q.z0 - T.z0) * 420, w = (q.x1 - q.x0) * 420, h = (q.z1 - q.z0) * 420, m = x + w / 2; c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, y, w, h); c.strokeStyle = '#e9bd55'; c.lineWidth = 3; c.strokeRect(x, y, w, h); c.fillStyle = V.silks[i]; c.fillRect(x + 2, y + 2, w - 4, 58);
    c.strokeStyle = 'rgba(0,0,0,.65)'; c.lineWidth = 6; c.fillStyle = '#fff'; c.font = '900 46px Inter, Arial'; c.strokeText(i + 1, x + 32, y + 33); c.fillText(i + 1, x + 32, y + 33); c.font = '900 40px Inter, Arial'; const o = V.odds ? V.odds[i].toFixed(1) + '\u00d7' : ''; c.strokeText(o, x + w * 0.64, y + 33); c.fillText(o, x + w * 0.64, y + 33); });
  c.fillStyle = V.left <= 5 ? '#ffb07a' : '#ffe7b0'; c.font = '800 34px Inter, Arial'; c.fillText(V.left > 0 ? 'Betting closes in ' + V.left : 'No more bets', W / 2, 46); T.tex.needsUpdate = true;
}
function raceBoards6(V) {
  const S = G6S.race || {}, mine = S.mine || {}, big = V.phase === 'post', sig = [V.no, V.phase, V.names.join(), JSON.stringify(mine), V.phase === 'done' ? V.order[0] : ''].join('|');
  if (sig !== RACE6.bs) { RACE6.bs = sig; RACE6.boards.forEach((b, i) => { b.s.visible = i < V.N; if (i >= V.N) return; const c = b.cv.getContext('2d'), me6 = mine[i] > 0, won = V.phase === 'done' && V.order[0] === i; c.clearRect(0, 0, 320, 128); c.fillStyle = won ? '#e9bd55' : 'rgba(12,10,14,.86)'; c.beginPath(); c.roundRect(4, 14, 312, 88, 20); c.fill(); if (me6) { c.strokeStyle = '#ffd86b'; c.lineWidth = 7; c.stroke(); }
      c.fillStyle = V.silks[i]; c.beginPath(); c.arc(52, 58, 31, 0, 7); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 6; c.fillStyle = '#fff'; c.font = '900 42px Inter, Arial'; c.strokeText(i + 1, 52, 61); c.fillText(i + 1, 52, 61); c.textAlign = 'left'; c.fillStyle = won ? '#1a1206' : '#fff'; c.font = '700 32px Inter, Arial'; c.fillText(V.names[i], 94, me6 || won ? 44 : 60, 210); if (won || me6) { c.fillStyle = won ? '#1a1206' : '#ffd86b'; c.font = '800 26px Inter, Arial'; c.fillText(won ? 'WINNER' : 'Your bet ' + (mine[i] >= 1e6 ? +(mine[i] / 1e6).toFixed(1) + 'M' : mine[i] >= 1e4 ? +(mine[i] / 1e3).toFixed(1) + 'K' : mine[i]), 94, 78, 212); } b.t.needsUpdate = true; }); }
  RACE6.boards.forEach((b, i) => { if (i >= V.N) return; const L = RACE6.at6(V, i), p = trackAt6(L.d + (big ? 3.3 : 0.4), L.lane); b.s.position.set(p.x, big ? 0.12 : 3.7 + (i % 3) * 0.55, p.z); const k = big ? 1 : 1.35; b.s.scale.set(1.5 * k, 0.6 * k, 1); });
}
function raceStep6(tt, dt, V) {
  const T = RACE6.tray; if (!T) return; const was = RACE6.phase, P0 = 4 * TRACK5.L + 2 * Math.PI * (TRACK5.R + 4.5); RACE6.phase = V.phase; needs = true; raceBoards6(V); T.tb.visible = V.phase === 'post';
  if (V.phase === 'post') { raceTray6(V); if (was !== 'post') { const D = T.D, o = raceTable6(); camAnim = { t0: performance.now(), dur: 1100, fromP: cam.position.clone(), toP: cpWorld(o, ...D.cam[0]), fromL: lookNow.clone(), toL: cpWorld(o, ...D.cam[1]), fromF: cam.fov, toF: 50, done: null }; } return; }
  if (camAnim) { if (was === 'post' || V.phase === 'race') camAnim = null; }
  const ord = V.phase === 'done' ? V.order : V.names.map((_, i) => i).sort((a, b) => V.fr[b] - V.fr[a]), pt = (d, lane, y) => { const p = trackAt6(d, lane); return new THREE.Vector3(p.x, y, p.z); }; let p, l, k;
  if (was === 'post') { RACE6.p.copy(cam.position); RACE6.l.copy(lookNow); RACE6.cut = false; }
  if (V.phase === 'race') { const f = V.fr[ord[0]], L = RACE6.at6(V, ord[0]), mid = (V.fr[ord[0]] * 2 + V.fr[ord[Math.min(3, V.N - 1)]]) / 3 * P0;
    if (f > 0.9) { p = pt(8.5, 12.4, 2.6); l = pt(P0 + Math.min(-1, mid - P0 + 3), 5, 1.5); k = 5; if (!RACE6.cut) { RACE6.cut = true; RACE6.p.copy(p); RACE6.l.copy(l); } }   // the finish, from past the post
    else { p = pt(L.d + 6.5, 15.2, 3.5); l = pt(mid - 0.5, 5.2, 1.3); k = f < 0.03 ? 2.2 : 5; } }
  else { const w = V.order[0], L = RACE6.at6(V, w); p = pt(L.d + 7.2, L.lane + 2.4, 2.7); l = pt(L.d + 0.4, L.lane + 0.2, 2.1); k = 2.6; if (was !== 'done') { RACE6.p.copy(p); RACE6.l.copy(l); } }
  const e = 1 - Math.exp(-dt * k); RACE6.p.lerp(p, e); RACE6.l.lerp(l, 1 - Math.exp(-dt * k * 1.5)); cam.position.copy(RACE6.p); lookNow.copy(RACE6.l); cam.lookAt(lookNow); if (cam.fov !== 50) { cam.fov = 50; cam.updateProjectionMatrix(); }
}
// the race desk on the floor: a marble counter by the window with the six colours laid out on it
function raceDesk6(L) {
  const g = ngGroup(L), { gold, light } = mats6(); counter6(g, 3.0, 0.35); P6(g, rbox6(2.9, 0.86, 0.06, 0.03), nero6(), 0, 2.72, 0.34); title6(g, 'HORSE RACING', 2.8, 0, 2.74, 0.4, 'LIVE FROM FELT DOWNS'); for (const sx of [-1.35, 1.35]) P6(g, new THREE.CylinderGeometry(0.035, 0.035, 2.0, 12), gold, sx, 2.1, 0.45); P6(g, new THREE.BoxGeometry(2.8, 0.04, 0.05), light, 0, 3.12, 0.45);
  ['#d63a3a', '#2f6fe0', '#f2c230', '#2fae5a', '#c03fd0', '#ff8a1c'].forEach((c, i) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 }), x = (i - 2.5) * 0.44; P6(g, new THREE.SphereGeometry(0.13, 18, 10, 0, 7, 0, Math.PI / 2), m, x, 1.3, 0.85); P6(g, new THREE.CylinderGeometry(0.132, 0.14, 0.06, 18), m, x, 1.28, 0.85); P6(g, new THREE.BoxGeometry(0.17, 0.02, 0.1), m, x, 1.27, 1.0); P6(g, new THREE.SphereGeometry(0.025, 8, 6), gold, x, 1.44, 0.85); });   // six jockeys' caps
  g.userData.P = null; g.userData.seats = []; return g;
}
