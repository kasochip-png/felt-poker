/* ---------------- Darts, axes and arrows: thrown at the real boards ----------------
   The panel's game (src/casino-ui.js, czDarts) keeps the aim, the wind and the points. This file is what you see: you stand
   at the line, a sight drifts over the board on the floor, and a real dart, axe or arrow leaves your hand and sticks.
   Every model points along +z with its tip at the origin, so lookAt() aims it. */
let TH6 = null;   // { mode, B (the board in the world), cb, hand, sight, stuck, fly, flag }
const TH6_M = {};
function th6Mat(k, c, o) { return TH6_M[k] || (TH6_M[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45 }, o))); }
function th6Item(mode, n) {
  const g = new THREE.Group(), put = (geo, m, x, y, z, rx, ry, rz) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx || 0, ry || 0, rz || 0); q.castShadow = !lite; g.add(q); return q; };
  const steel = th6Mat('steel', 0xd5dae2, { metalness: 0.95, roughness: 0.22 }), cols = [0xd8342c, 0x2f74c8, 0xf6c63a], col = th6Mat('c' + n % 3, cols[n % 3], { side: THREE.DoubleSide, roughness: 0.6 }), H = Math.PI / 2;
  if (mode === 'darts') {
    put(new THREE.CylinderGeometry(0.0095, 0.001, 0.09, 8), steel, 0, 0, -0.045, H + Math.PI);
    put(new THREE.CylinderGeometry(0.016, 0.012, 0.11, 14), th6Mat('brass', 0xd9a441, { metalness: 0.9, roughness: 0.28 }), 0, 0, -0.145, H);
    for (let i = 0; i < 5; i++) put(new THREE.TorusGeometry(0.0165, 0.0022, 6, 16), th6Mat('dark', 0x22242a, { metalness: 0.4 }), 0, 0, -0.11 - i * 0.016);
    put(new THREE.CylinderGeometry(0.007, 0.009, 0.1, 8), th6Mat('dark', 0x22242a), 0, 0, -0.25, H);
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.045, 0.03); s.lineTo(0.05, 0.09); s.lineTo(0, 0.11); for (let i = 0; i < 4; i++) { const f = put(new THREE.ShapeGeometry(s), col, 0, 0, -0.27); f.rotation.set(-H, 0, i * H, 'ZXY'); }
  } else if (mode === 'axe') {
    const s = new THREE.Shape(); s.moveTo(0, 0.15); s.quadraticCurveTo(0.045, 0, 0, -0.17); s.quadraticCurveTo(-0.1, -0.07, -0.2, -0.055); s.lineTo(-0.3, -0.05); s.lineTo(-0.3, 0.05); s.lineTo(-0.2, 0.05); s.quadraticCurveTo(-0.1, 0.06, 0, 0.15);
    const hd = put(new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 10 }), steel, 0.011, 0, -0.02); hd.rotation.y = -H;
    put(new THREE.BoxGeometry(0.05, 0.12, 0.09), th6Mat('dark', 0x22242a, { metalness: 0.6 }), 0, 0, -0.25);
    put(new THREE.CylinderGeometry(0.02, 0.026, 0.72, 12), th6Mat('ash', 0xa8713a, { roughness: 0.7 }), 0, -0.29, -0.25); for (let i = 0; i < 3; i++) put(new THREE.CylinderGeometry(0.0275, 0.0275, 0.03, 12), col, 0, -0.5 - i * 0.045, -0.25);
  } else {
    put(new THREE.ConeGeometry(0.016, 0.06, 10), steel, 0, 0, -0.03, H);
    put(new THREE.CylinderGeometry(0.0085, 0.0085, 0.74, 10), th6Mat('shaft', 0x2a2520, { roughness: 0.5 }), 0, 0, -0.42, H);
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.045, 0.04); s.lineTo(0.045, 0.12); s.lineTo(0, 0.14); for (let i = 0; i < 3; i++) { const f = put(new THREE.ShapeGeometry(s), col, 0, 0, -0.64); f.rotation.set(-H, 0, i * Math.PI * 2 / 3, 'ZXY'); }
  }
  g.userData.dyn = true; return g;
}
function th6Bow() {
  const g = new THREE.Group(), wood = th6Mat('bow', 0x7a4a22, { roughness: 0.4 }), pts = []; for (let i = 0; i <= 24; i++) { const a = (i / 24 - 0.5) * 2; pts.push(new THREE.Vector3(0, a * 0.62, -Math.pow(Math.abs(a), 2.2) * 0.26)); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.014, 8), wood)); const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.14, 12), th6Mat('dark', 0x22242a)); g.add(gr);
  const str = new THREE.BufferGeometry(); str.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); const l = new THREE.Line(str, new THREE.LineBasicMaterial({ color: 0xf1ead8 })); l.frustumCulled = false; g.add(l);
  g.userData.pull = d => { const a = str.attributes.position; a.setXYZ(0, 0, 0.62, -0.26); a.setXYZ(1, 0, 0, -0.26 - d); a.setXYZ(2, 0, -0.62, -0.26); a.needsUpdate = true; }; g.userData.pull(0.36); return g;
}
function th6Board(mode) {   // the nearest board of that kind on your level
  let best = null; for (const o of picks) { const u = o.userData; if (u.kind !== mode || !u.boards) continue; o.updateWorldMatrix(true, false);
    for (const b of u.boards) { const p = new THREE.Vector3(b.x, b.y, b.z).applyMatrix4(o.matrixWorld), d = Math.hypot(p.x - mePos.x, p.z - mePos.z) + Math.abs((u.lvl || 0) * UP5 - meY) * 20; if (!best || d < best.d) best = { d, p, R: b.R, n: new THREE.Vector3(b.nx || 0, 0, b.nz || 0).transformDirection(o.matrixWorld) }; } }
  if (best) best.r = new THREE.Vector3(0, 1, 0).cross(best.n).normalize(); return best;   // r: to the right as you face the board
}
const th6Pt = (B, x, y, off) => B.p.clone().addScaledVector(B.r, x * B.R).add(new THREE.Vector3(0, -y * B.R, 0)).addScaledVector(B.n, off || 0);
function throw6(mode, cb) {   // cb: { aim(t) -> {x, y} in board units (y down), wind, throwNow() -> {x, y, s} | null, landed(hit) }
  if (!mode) { if (!TH6) return true; const q = TH6; TH6 = null; for (const g of [q.hand, q.sight, q.flag, q.bow]) if (g) scene.remove(g); TH6L = q.stuck; focusTags(false); focusView(null); needs = true; return true; }
  if (!cam || !G5ON) return false; const same = TH6 && TH6.mode === mode, B = same ? TH6.B : th6Board(mode); if (!B) return false; if (TH6 && !same) throw6(null);
  for (const g of TH6 ? TH6.stuck : TH6L || []) scene.remove(g); TH6L = null;
  if (same) { TH6.cb = cb; TH6.stuck = []; TH6.n = 0; TH6.fly = null; th6Hand(); th6Flag(); return true; }
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.lineWidth = 9; g.strokeStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(64, 64, 40, 0, 7); g.stroke(); g.lineWidth = 5; g.strokeStyle = '#7fffea'; g.beginPath(); g.arc(64, 64, 40, 0, 7); for (const [a, b2, x, y] of [[64, 4, 64, 34], [64, 94, 64, 124], [4, 64, 34, 64], [94, 64, 124, 64]]) { g.moveTo(a, b2); g.lineTo(x, y); } g.stroke(); g.fillStyle = '#7fffea'; g.beginPath(); g.arc(64, 64, 5, 0, 7); g.fill();
  const sight = new THREE.Mesh(new THREE.PlaneGeometry(B.R * 0.36, B.R * 0.36), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); sight.userData.dyn = true; sight.renderOrder = 6; scene.add(sight);
  TH6 = { mode, B, cb, sight, stuck: [], n: 0, fly: null, pops: [] }; th6Hand(); th6Flag();
  if (roam) endRoam(); treeFocus(false); camHeld = true; focusTags(true); th6Cam(true); setTimeout(() => { if (TH6) th6Cam(true); }, 120); return true;
}
let TH6L = null;   // what you threw stays in the board until the next game
function th6Cam(go) {
  const B = TH6.B, w = R.domElement.clientWidth || innerWidth, h = R.domElement.clientHeight || innerHeight, up = w < 700 && h > w, tan = Math.tan(25 * Math.PI / 180); focusView(B.p.clone().addScaledVector(B.n, 3), [B.p]);
  const inset = FV ? FV.inset || 0 : 0, asp = Math.max(0.4, (w - inset) / h), D = Math.max(B.R * (up ? 2.9 : TH6.mode === 'archery' ? 2.0 : 1.62) / tan, B.R * 1.18 / (tan * asp)), l = B.p.clone(); TH6.up6 = up ? 0.2 : 0; if (up) l.y -= D * tan * 0.38; else l.y += B.R * (document.documentElement.classList.contains('fnbare') ? -0.25 : TH6.mode === 'archery' ? 0.24 : 0.1);   // in the opening the words stand below the board
  const p = B.p.clone().addScaledVector(B.n, D * 0.95).addScaledVector(B.r, up ? 0 : D * 0.26); p.y = Math.max(p.y + D * 0.13, l.y);   // a step to the side, so you see them standing out of the board FV.p = p.clone();
  camAnim = { t0: performance.now(), dur: go ? 900 : 1, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: 50, done: null };
}
function th6Hand() {
  const T = TH6; if (T.hand) scene.remove(T.hand); T.hand = null; if (T.n >= 3) { if (T.bow) T.bow.visible = false; return; }
  T.hand = th6Item(T.mode, T.n); T.hand.scale.setScalar(T.mode === 'darts' ? 1.15 : 1); T.up = performance.now(); scene.add(T.hand); if (T.mode === 'archery') { if (!T.bow) { T.bow = th6Bow(); T.bow.userData.dyn = true; scene.add(T.bow); } T.bow.visible = true; T.bow.userData.pull(0.36); }
}
function th6Flag() {
  const T = TH6; if (T.flag) scene.remove(T.flag); T.flag = null; if (T.mode !== 'archery') return; const w = T.cb.wind || 0, B = T.B, g = new THREE.Group(); g.userData.dyn = true;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.5, 8), th6Mat('pole', 0xe8e2d2)); pole.position.y = 0.1; g.add(pole); const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1, 0.09); s.lineTo(0, 0.18);
  const fl = new THREE.Mesh(new THREE.ShapeGeometry(s, 8), th6Mat('flag', 0xe0382c, { side: THREE.DoubleSide, roughness: 0.8 })); fl.position.y = 0.17; fl.scale.x = 0.04 + Math.abs(w) * 0.42; if (w < 0) fl.scale.x *= -1; g.add(fl); T.cloth = fl;
  g.position.copy(th6Pt(B, 0, -1.28, -0.1)); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.r, new THREE.Vector3(0, 1, 0), B.n)); scene.add(g); T.flag = g;
}
function th6Throw() {
  const T = TH6; if (!T || T.fly || !T.hand || camAnim || performance.now() - T.up < 220) return false; const hit = T.cb.throwNow(); if (!hit) return false;
  T.fly = { g: T.hand, hit, t0: performance.now(), dur: T.mode === 'axe' ? 620 : T.mode === 'darts' ? 330 : 240, from: T.hand.position.clone(), to: th6Pt(T.B, hit.x, hit.y, T.mode === 'axe' ? -0.05 : -0.035) }; T.hand = null; T.n++; if (T.bow) T.bow.userData.pull(0); return true;
}
function th6Pop(hit) {   // the points float up off the board
  const c = document.createElement('canvas'); c.width = 192; c.height = 96; const g = c.getContext('2d'); g.font = '900 64px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.strokeStyle = '#120c06'; g.strokeText(hit.s ? '+' + hit.s : 'miss', 96, 48); g.fillStyle = hit.s ? '#ffd86b' : '#cfc8b8'; g.fillText(hit.s ? '+' + hit.s : 'miss', 96, 48);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, toneMapped: false })); s.scale.set(TH6.B.R * 0.72, TH6.B.R * 0.36, 1); s.renderOrder = 20; s.userData.dyn = true; s.position.copy(th6Pt(TH6.B, hit.x, hit.y - 0.2, 0.3)); scene.add(s); TH6.pops.push({ s, t0: performance.now(), y: s.position.y });
}
function th6Step() {
  const T = TH6, t = performance.now(), B = T.B; if (!T) return; if (roam) { throw6(null); return; } needs = true;
  const f = new THREE.Vector3(), rt = new THREE.Vector3(), up = new THREE.Vector3(); cam.matrixWorld.extractBasis(rt, up, f); f.negate();
  const A = T.hand ? T.cb.aim(t) : null; T.sight.visible = !!A;
  if (A) {
    const p = th6Pt(B, A.x, A.y, 0.06); T.sight.position.copy(p); T.sight.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(B.r, new THREE.Vector3(0, 1, 0), B.n));
    // what you're holding, low in the picture, swaying with your aim
    const k = Math.min(1, (t - T.up) / 260), rise = (1 - k) * (1 - k) * 0.35, m = T.mode, h = T.hand, at = cam.position.clone().addScaledVector(f, m === 'axe' ? 1.55 : 0.95).addScaledVector(up, (m === 'axe' ? -0.3 : m === 'darts' ? -0.27 : -0.33) - rise - A.y * 0.05 + (T.up6 || 0)).addScaledVector(rt, (T.up6 ? 0.1 : m === 'axe' ? 0.42 : m === 'archery' ? 0.4 : 0.16) + A.x * 0.07);
    h.position.copy(at); h.up.copy(up); h.lookAt(p); if (m === 'axe') { h.rotateX(0.62); h.rotateZ(0.2); }
    if (T.bow) { T.bow.position.copy(at).addScaledVector(f, -0.12); T.bow.up.copy(up); T.bow.lookAt(p); T.bow.rotateZ(-0.62); }
  }
  if (T.fly) {
    const F = T.fly, k = Math.min(1, (t - F.t0) / F.dur), g = F.g, arc = T.mode === 'axe' ? 0.32 : T.mode === 'darts' ? 0.1 : 0.03; g.position.lerpVectors(F.from, F.to, k); g.position.y += Math.sin(k * Math.PI) * arc;
    const ahead = new THREE.Vector3().lerpVectors(F.from, F.to, Math.min(1.05, k + 0.05)); ahead.y += Math.sin(Math.min(1, k + 0.05) * Math.PI) * arc; g.up.set(0, 1, 0); g.lookAt(k < 0.95 && T.mode !== 'axe' ? ahead : g.position.clone().sub(B.n).add(new THREE.Vector3(0, T.mode === 'axe' ? 0 : -0.14, 0))); if (T.mode === 'axe') g.rotateX((1 - k) * -Math.PI * 4 - 0.12 * k);
    if (k >= 1) { T.fly = null; g.userData.q = g.quaternion.clone(); T.stuck.push(g); g.userData.hit = t; th6Pop(F.hit); T.cb.landed(F.hit); if (TH6 === T) th6Hand(); }
  }
  for (const g of T.stuck) { const a = (t - g.userData.hit) / 1000; if (a < 0.6) { g.quaternion.copy(g.userData.q); g.rotateX(Math.sin(a * 60) * 0.06 * Math.exp(-a * 7)); } }   // it quivers
  for (const p of T.pops) { const a = (t - p.t0) / 1100; p.s.position.y = p.y + a * 0.28; p.s.material.opacity = a < 0.6 ? 1 : Math.max(0, 1 - (a - 0.6) / 0.4); if (a >= 1) { scene.remove(p.s); p.s.material.map.dispose(); p.s.material.dispose(); p.dead = true; } } T.pops = T.pops.filter(p => !p.dead);
  if (T.cloth) { T.cloth.rotation.y = Math.sin(t / 170) * 0.22; T.cloth.rotation.z = Math.sin(t / 230) * 0.05 - (0.5 - Math.min(0.5, Math.abs(T.cb.wind || 0))) * (T.cb.wind < 0 ? -0.9 : 0.9); }
}
addEventListener('pointerdown', e => { if (!TH6 || !R || e.button > 0 || (typeof locked === 'function' && locked()) || tbOverControl(e)) return; e.__tb = true; e.preventDefault(); e.stopPropagation(); th6Throw(); }, true);
addEventListener('keydown', e => { if (!TH6 || e.code !== 'Space' || e.repeat || /INPUT|TEXTAREA|BUTTON/.test((e.target && e.target.tagName) || '')) return; e.preventDefault(); e.stopPropagation(); th6Throw(); }, true);
