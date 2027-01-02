/* ---------------- The Seven Chests (Dec 24): the reward calendar, as seven real treasure chests by the entrance ----------------
   One chest opens each day and always holds what its plate says. Missing a day changes nothing: the next chest waits (server: comp.days).
   Click them and today's chest opens in front of you; there is no window for it anywhere. State comes in through FELT_CASINO.setDays. */
const DAYS6 = { x: 15.2, z: 113.4, ry: -0.36, pay: [250, 600, 900, 1200, 1500, 1000, 3000], c: [], st: null, g: null, open: null, scr: null };
function days6() {
  const S = DAYS6, { gold, light, ivory } = mats6(), sn = Math.sin(S.ry), cs = Math.cos(S.ry); S.c = []; S.open = null;
  const g = S.g = tableGroup(S.x, S.z, { kind: 'days', label: 'DAILY CHESTS', stand: [sn * 4.1, cs * 4.1] }); g.rotation.y = S.ry; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone();
  const wood = new THREE.MeshStandardMaterial({ map: canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#5a2f1a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { x.fillStyle = ['#64361f', '#54290f', '#6b3b22', '#5b3018'][i]; x.fillRect(0, i * 64, w, 62); x.fillStyle = 'rgba(20,8,2,.7)'; x.fillRect(0, i * 64 + 61, w, 3); } noise(x, w, h, 9000, 0.09); x.strokeStyle = 'rgba(30,12,4,.28)'; for (let i = 0; i < 60; i++) { const y = (i * 37) % h; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + 5, w * 0.6, y - 5, w, y + 2); x.stroke(); } }), roughness: 0.55 });
  const velvet = new THREE.MeshStandardMaterial({ color: 0x6d1024, roughness: 0.95 }), glow = new THREE.MeshBasicMaterial({ color: 0xffdc8a, toneMapped: false });
  // three curved steps, the last one marble, with brass edges and a lit line
  const arc = (r0, r1, a, h) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, Math.PI / 2 - a, Math.PI / 2 + a, false); s.absarc(0, 0, r0, Math.PI / 2 + a, Math.PI / 2 - a, true); const q = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 40 }); q.rotateX(Math.PI / 2); q.translate(0, h, 0); const p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * 0.3, p.getZ(i) * 0.3 + p.getY(i) * 0.3); return q; };
  const R = 9, A = 0.42, zc = -R + 0.6;   // the middle of the circle is behind the piece
  P6(g, arc(R - 1.1, R + 1.25, A + 0.05, 0.16), nero6(), 0, 0, zc); P6(g, arc(R - 1.0, R + 0.72, A + 0.025, 0.36), ivory, 0, 0, zc); P6(g, arc(R - 0.9, R + 0.2, A, 0.6), ivory, 0, 0, zc);
  const ring = (r, y, a, t, m) => { const q = new THREE.TorusGeometry(r, t, 8, 60, a * 2); q.rotateZ(Math.PI / 2 - a); q.rotateX(Math.PI / 2); P6(g, q, m, 0, y, zc); };
  for (const [r, y, a] of [[R + 1.27, 0.15, A + 0.05], [R + 0.74, 0.35, A + 0.025], [R + 0.22, 0.59, A]]) ring(r, y, a, 0.018, gold); ring(R + 1.28, 0.05, A + 0.05, 0.012, light);
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) / 3 * (A - 0.075), big = i === 6 ? 1.18 : 1, c = new THREE.Group(); c.position.set(Math.sin(a) * (R - 0.35), 0.62, zc + Math.cos(a) * (R - 0.35)); c.rotation.y = a; c.scale.setScalar(big); g.add(c);
    const W = 0.8, D = 0.52, H = 0.36, bx = (w, h, d, x, y, z, m) => P6(c, rbox6(w, h, d, 0.02), m, x, y, z);
    // the box: open at the top, velvet inside, brass bands, corners and feet
    bx(W, H, 0.05, 0, H / 2 + 0.04, D / 2 - 0.025, wood); bx(W, H, 0.05, 0, H / 2 + 0.04, -D / 2 + 0.025, wood); for (const s of [-1, 1]) bx(0.05, H, D - 0.06, s * (W / 2 - 0.025), H / 2 + 0.04, 0, wood); bx(W - 0.08, 0.04, D - 0.08, 0, 0.08, 0, velvet); bx(W - 0.09, H - 0.06, 0.012, 0, H / 2 + 0.05, -D / 2 + 0.058, velvet);
    for (const s of [-1, 1]) { bx(0.07, H + 0.02, 0.03, s * 0.24, H / 2 + 0.04, D / 2 + 0.008, gold); for (const t of [-1, 1]) { bx(0.07, H + 0.02, 0.07, s * (W / 2 - 0.02), H / 2 + 0.04, t * (D / 2 - 0.02), gold); P6(c, new THREE.SphereGeometry(0.05, 14, 10), gold, s * (W / 2 - 0.06), 0.02, t * (D / 2 - 0.06)); } }
    bx(W + 0.02, 0.035, 0.03, 0, H + 0.03, D / 2 + 0.006, gold);
    // the lid: a half barrel on a hinge at the back
    const L = new THREE.Group(); L.position.set(0, H + 0.05, -D / 2 + 0.01); L.userData.dyn = true; c.add(L); const hb = (r, w, x, m) => { const q = new THREE.CylinderGeometry(r, r, w, 28, 1, false, 0, Math.PI); q.rotateZ(Math.PI / 2); const o = new THREE.Mesh(q, m); o.position.set(x, 0, D / 2 - 0.01); L.add(o); return o; };
    hb(D / 2, W, 0, wood); for (const s of [-1, 1]) hb(D / 2 + 0.014, 0.07, s * 0.24, gold);
    const pl = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, 0.02, D - 0.04), velvet); pl.position.set(0, 0.0, D / 2 - 0.01); L.add(pl); const lock = new THREE.Mesh(rbox6(0.13, 0.17, 0.05, 0.02), gold); lock.position.set(0, -0.03, D + 0.012); L.add(lock); const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), i === 6 ? gem6('#e0243a') : gem6('#2f7fe0')); gem.position.set(0, -0.02, D + 0.045); L.add(gem);
    // the chips inside: a heap that grows with the day
    const n = 16 + i * 6, heap = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.075, 0.075, 0.018, 18), new THREE.MeshStandardMaterial({ metalness: 0.8, roughness: 0.28 }), n), r = rng5(70 + i), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3(), col = new THREE.Color();
    for (let k = 0; k < n; k++) { const f = k / n, sp = 1 - f * 0.6; P.set((r() - 0.5) * (W - 0.26) * sp, 0.13 + f * (0.16 + i * 0.014), (r() - 0.5) * (D - 0.24) * sp); Q.setFromEuler(E.set((r() - 0.5) * 0.9, r() * 6, (r() - 0.5) * 0.9)); heap.setMatrixAt(k, T.compose(P, Q, one)); heap.setColorAt(k, col.set(r() < 0.16 ? '#d8263a' : '#f2bf4a')); } heap.userData.dyn = true; heap.visible = false; c.add(heap);
    // the plate in front: the day and what is inside, and a lit edge under today's chest
    const pt = arcTex6(256, 150); const plate = P6(c, new THREE.PlaneGeometry(0.62, 0.36), new THREE.MeshBasicMaterial({ map: pt.tex, toneMapped: false }), 0, -0.05, D / 2 + 0.6, { rx: -0.35, dyn: true }); P6(c, rbox6(0.68, 0.42, 0.04, 0.02), gold, 0, -0.055, D / 2 + 0.575, { rx: -0.35 });
    const halo = P6(c, new THREE.TorusGeometry(0.52, 0.016, 8, 56), glow, 0, 0.012, 0, { rx: Math.PI / 2, dyn: true }); halo.scale.y = 0.72; halo.visible = false; const beam = P6(c, new THREE.CylinderGeometry(0.34, 0.46, 2.1, 28, 1, true), new THREE.MeshBasicMaterial({ map: beamTex6(), color: 0xffd98a, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }), 0, 1.1, 0, { dyn: true }); beam.scale.z = 0.7; beam.visible = false;
    S.c.push({ c, L, heap, pt, halo, beam, k: 0, to: 0 });
  }
  // the sign on two brass posts behind them, with the visits counted under it
  for (const s of [-1, 1]) { g.add(Object.assign(turned6([[0.13, 0], [0.13, 0.1], [0.05, 0.2], [0.045, 3.6], [0.08, 3.7], [0, 3.78]], gold, false, 20), {})); g.children[g.children.length - 1].position.set(s * 2.45, 0, -1.15); }
  P6(g, rbox6(5.1, 0.07, 0.07, 0.03), gold, 0, 2.62, -1.15); P6(g, rbox6(5.1, 0.07, 0.07, 0.03), gold, 0, 1.72, -1.15); P6(g, rbox6(4.85, 0.98, 0.07, 0.03), new THREE.MeshStandardMaterial({ color: 0x5a0f20, roughness: 0.6 }), 0, 3.13, -1.17); P6(g, rbox6(5.1, 0.07, 0.07, 0.03), gold, 0, 3.64, -1.15); title6(g, 'DAILY CHESTS', 4.5, 0, 3.12, -1.12);
  const sc = S.scr = arcTex6(1024, 180); P6(g, rbox6(4.85, 0.86, 0.06, 0.03), nero6(), 0, 2.17, -1.16); P6(g, new THREE.PlaneGeometry(4.6, 0.8), new THREE.MeshBasicMaterial({ map: sc.tex, toneMapped: false }), 0, 2.17, -1.125, { dyn: true });
  // you walk round it, not through it
  for (const [x, z, r] of [[-2.9, 0.15, 1.15], [-1.5, 0.4, 1.2], [0, 0.5, 1.2], [1.5, 0.4, 1.2], [2.9, 0.15, 1.15]]) solids.push({ x: S.x + x * cs + z * sn, z: S.z - x * sn + z * cs, r });
  daysSet6(S.st); anim.push((t, dt) => daysStep6(t, dt || 16));
}
function daysSet6(st) {   // st: { n: chests opened so far, ready, pay, miles: [[visits, chips]..] }
  const S = DAYS6; S.st = st; if (!S.g || S.g.parent == null && !S.scr) return; const sig = st ? st.n + ':' + st.ready : '-'; if (S.sig === sig && S.sigG === S.g) return; S.sig = sig; S.sigG = S.g; if (S.busy) return;
  const n = st ? st.n : 0, ready = !st || st.ready, base = Math.floor((n - (ready ? 0 : 1)) / 7) * 7, pay = (st && st.pay) || S.pay, f = v => Number(v).toLocaleString('en-US');
  S.c.forEach((e, i) => { const day = Math.max(0, base) + i + 1, got = day <= n, today = !!ready && day === n + 1; e.to = got ? 1 : 0; e.k = e.to; e.heap.visible = false; e.halo.visible = e.beam.visible = today; e.today = today; e.L.rotation.x = -1.75 * e.k; daysPlate6(e, i, got, today, f(pay[i])); });
  const x = S.scr.c.getContext('2d'), next = st && st.miles && st.miles.find(m => m[0] > n); x.fillStyle = '#0c0f17'; x.fillRect(0, 0, 1024, 180); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd98a'; x.font = '800 62px Inter, Arial'; x.fillText(ready ? 'Today’s chest is ready' : 'Next chest at midnight Central', 512, 60, 980); x.fillStyle = '#dfe5ee'; x.font = '600 40px Inter, Arial'; x.fillText(next ? f(next[1]) + ' extra at chest ' + next[0] + ' · you have opened ' + n : 'Miss a day and your chest waits for you', 512, 130, 980); S.scr.tex.needsUpdate = true; needs = true;
}
function daysPlate6(e, i, got, today, pay) {
  const x = e.pt.c.getContext('2d'); x.fillStyle = today ? '#7a1024' : '#10131b'; x.fillRect(0, 0, 256, 150); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = got ? '#7df0b0' : '#ffd98a'; x.font = '800 38px Inter, Arial'; x.fillText(got ? 'OPENED' : today ? 'TODAY' : 'DAY ' + (i + 1), 128, 42); x.fillStyle = got ? '#8b93a1' : '#fff'; x.font = '900 60px Inter, Arial'; x.fillText(pay, 128, 102, 236); e.pt.tex.needsUpdate = true;
}
// today's chest opens: the lid swings up, light comes out and the chips fly
function daysOpen6(i, done) { const S = DAYS6, e = S.c[i]; if (!e) return done && done(); S.busy = true; S.open = { e, i, t0: 0, done }; e.heap.visible = true; needs = true; }
function daysStep6(t) {
  const S = DAYS6, o = S.open; if (o) {
    if (!o.t0) o.t0 = t; const q = (t - o.t0) / 1000, e = o.e, k = q < 0.5 ? 0 : Math.min(1, (q - 0.5) / 0.55), b = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); e.c.rotation.z = q < 0.5 ? Math.sin(q * 60) * 0.025 * q * 2 : 0; e.L.rotation.x = -1.75 * (k ? b : 0); e.beam.visible = true; e.beam.material.opacity = 0.32 + 0.5 * k * Math.max(0, 1 - (q - 1) / 2);
    if (q > 0.62 && !o.a) { o.a = 1; const v = new THREE.Vector3(0, 0.4, 0); e.c.localToWorld(v); burst(v, lite ? 40 : 90, ['#ffd257', '#fff3c4', '#f2bf4a', '#e0243a'], 3.4, 2200, 5, 0.09, false, 0); } if (o.a) { const m = Math.max(0, 1 - Math.max(0, q - 1) / 1.6); e.heap.count = Math.max(0, Math.round(e.heap.instanceMatrix.count * m)); }
    if (q > 2.8) { e.heap.visible = false; e.heap.count = e.heap.instanceMatrix.count; e.beam.material.opacity = 0.32; e.k = 1; S.open = null; S.busy = false; S.sig = ''; daysSet6(S.st); o.done && o.done(); } needs = true; return; }
  const e = S.c.find(v => v.today); if (e && Math.abs(cam.position.x - S.x) + Math.abs(cam.position.z - S.z) < 45) { const p = (t % 3600) / 1000; e.L.rotation.x = p < 0.5 ? -0.07 * Math.abs(Math.sin(p * 19)) : 0; e.beam.material.opacity = 0.26 + 0.1 * Math.sin(t * 0.002); }
}
