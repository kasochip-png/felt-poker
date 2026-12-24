/* ---------------- Darts, axe throwing and archery, dressed up (Dec 24) ----------------
   Only looks: the targets keep their places and sizes, which the throwing (src/throw6.js) goes by. Everything here is still, so the
   merging in src/batch6.js folds it into what is already drawn. */
const RG6 = {};
const rgM6 = (k, f) => RG6[k] && RG6[k].T === T ? RG6[k].m : (RG6[k] = { T, m: f() }).m;
const steel6 = () => rgM6('steel', () => new THREE.MeshStandardMaterial({ color: 0xc3c8d0, metalness: 1, roughness: 0.26 }));
const iron6 = () => rgM6('iron', () => new THREE.MeshStandardMaterial({ color: 0x1c1e22, metalness: 0.75, roughness: 0.42 }));
const oak6 = () => rgM6('oak', () => new THREE.MeshStandardMaterial({ color: 0x8a5a30, roughness: 0.62 }));
const hide6 = () => rgM6('hide', () => new THREE.MeshStandardMaterial({ color: 0x1b1512, roughness: 0.55 }));
function straw6() {   // packed straw: short strands lying mostly one way, with their own height
  return rgM6('straw', () => {
    const W = 256, ht = new Float32Array(W * W).fill(0.4), rn = rng5(91), t = canvasTex(W, W, g => { g.fillStyle = '#a67f3c'; g.fillRect(0, 0, W, W); g.lineCap = 'round'; for (let i = 0; i < 1500; i++) { const x = rn() * W, y = rn() * W, a = (rn() - 0.5) * 0.7, l = 12 + rn() * 34, v = rn(), c = Math.cos(a), s = Math.sin(a); g.strokeStyle = v > 0.7 ? '#edd28a' : v > 0.35 ? '#cda654' : '#7c5a26'; g.lineWidth = 1 + rn() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + c * l, y + s * l); g.stroke(); for (let k = 0; k < l; k++) ht[((y + s * k | 0) + W) % W * W + ((x + c * k | 0) % W)] = 0.3 + v * 0.7; } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: 0.95 }, lite ? {} : { normalMap: normalTex5(ht, W, W, 2.4) }));
  });
}
function net6() {   // chain link: real wires with air between them
  return rgM6('net', () => { const t = canvasTex(128, 128, g => { g.clearRect(0, 0, 128, 128); g.lineCap = 'round'; for (const [w, c] of [[11, '#0d0e10'], [7, '#8b929c'], [2.5, '#eef2f7']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-8, -8); g.lineTo(136, 136); g.moveTo(136, -8); g.lineTo(-8, 136); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 18); t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.35, metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide }); });
}
// a hanging lamp: rod, spun shade, warm glass, and the soft cone of light under it
function rgLamp6(g, x, y, z, top, len) {
  const { gold } = mats6(); P6(g, new THREE.CylinderGeometry(0.014, 0.014, top, 8), iron6(), x, y + top / 2 + 0.2, z);
  const s = turned6([[0.05, 0.24], [0.07, 0.17], [0.2, 0.1], [0.3, 0]], iron6(), 1, 36); s.material = rgM6('shade', () => new THREE.MeshStandardMaterial({ color: 0x14261f, metalness: 0.3, roughness: 0.3, side: THREE.DoubleSide })); s.position.set(x, y, z); g.add(s);
  P6(g, new THREE.TorusGeometry(0.3, 0.012, 8, 40), gold, x, y, z, { rx: Math.PI / 2 }); P6(g, new THREE.SphereGeometry(0.085, 20, 14), rgM6('bulb', () => new THREE.MeshBasicMaterial({ color: hot6(0xffdf9e, 1.8), toneMapped: false })), x, y + 0.02, z);
  if (lite) return; const c = P6(g, new THREE.ConeGeometry(1.15, len, 32, 1, true), rgM6('beam', () => new THREE.MeshBasicMaterial({ color: 0xffe2a8, map: beamTex6(), transparent: true, opacity: 0.075, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending })), x, y - len / 2, z); c.renderOrder = 3; c.castShadow = false; c.userData.noShadow = true;
}
// ---- one dartboard, facing +z: a leather surround, the wires you can catch a dart on, a ring of light, and an open cabinet
function dartWall6(g, R) {
  const { gold, light } = mats6(), st = steel6(), F = 0.03, ring = (r, t, m, z) => P6(g, new THREE.TorusGeometry(r, t, 8, 64), m, 0, 0, z);
  const pad = turned6([[0.87, 0], [0.87, 0.07], [0.93, 0.13], [1.06, 0.13], [1.12, 0.06], [1.12, 0]], hide6(), 1, 64); pad.rotation.x = Math.PI / 2; pad.position.z = -0.02; g.add(pad); ring(0.862, 0.014, st, F + 0.03); ring(1.125, 0.022, gold, 0.03); ring(1.19, 0.013, light, 0.0);
  for (const r of [0.98, 0.92, 0.66, 0.6, 0.1, 0.045]) ring(R * r, 0.0032, st, F);
  for (let k = 0; k < 20; k++) { const a = (k + 0.5) / 20 * Math.PI * 2, r0 = R * 0.1, r1 = R * 0.98, w = P6(g, new THREE.BoxGeometry(r1 - r0, 0.0045, 0.006), st, Math.cos(a) * (r0 + r1) / 2, Math.sin(a) * (r0 + r1) / 2, F, { rz: a }); w.castShadow = false; }
  const slate = rgM6('slate', () => { const t = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#1d2a26'; c.fillRect(0, 0, w, h); const rn = rng5(12); for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,' + rn() * 0.03 + ')'; c.fillRect(rn() * w, rn() * h, 30 + rn() * 90, 4 + rn() * 10); } c.fillStyle = c.strokeStyle = '#e9efe9'; c.textAlign = 'center'; c.font = '700 34px Cinzel, Georgia'; c.fillText('HOME', 68, 52); c.fillText('AWAY', 188, 52); c.lineWidth = 3; c.beginPath(); c.moveTo(20, 68); c.lineTo(236, 70); c.moveTo(128, 20); c.lineTo(127, 480); c.stroke(); c.font = '600 32px Inter, Arial'; ['501', '441', '381', '321', '221', '161', '80'].forEach((s, i) => { c.fillText(s, 68 + (i % 2) * 3, 112 + i * 52); if (i < 6) c.fillText(String(+s - (i ? 25 + i * 9 : 0)), 188 - (i % 2) * 3, 112 + i * 52); }); }); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); });
  for (const s of [-1, 1]) { const d = new THREE.Group(); d.position.set(s * 1.3, 0, 0.02); d.rotation.y = -s * 0.42; g.add(d); P6(d, rbox6(1.0, 2.3, 0.07, 0.02), M.wood, s * 0.52, 0, 0); P6(d, new THREE.PlaneGeometry(0.8, 1.6), slate, s * 0.52, 0.16, 0.04); for (const y of [-0.66, 0.98]) P6(d, new THREE.BoxGeometry(0.86, 0.025, 0.03), gold, s * 0.52, y, 0.045); for (const x of [0.1, 0.94]) P6(d, new THREE.BoxGeometry(0.025, 1.66, 0.03), gold, s * x, 0.16, 0.045); for (const y of [-0.8, 0.8]) P6(d, new THREE.CylinderGeometry(0.025, 0.025, 0.2, 12), gold, 0, y, 0.02);
    const tray = P6(d, rbox6(0.8, 0.05, 0.13, 0.015), M.wood, s * 0.52, -0.78, 0.1); tray.castShadow = false; for (let k = 0; k < 3; k++) { const c = [0xc8202f, 0x1f6fc8, 0xe9bd55][k]; P6(d, new THREE.CylinderGeometry(0.011, 0.006, 0.2, 10), gold, s * (0.32 + k * 0.2), -0.68, 0.1); for (const r of [0, Math.PI / 2]) P6(d, new THREE.PlaneGeometry(0.07, 0.09), rgM6('fl' + c, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, side: THREE.DoubleSide })), s * (0.32 + k * 0.2), -0.56, 0.1, { ry: r }); } }
}
function dartsLook6(g, zs) {
  if (lite) return; const { gold, light } = mats6();
  const wall = P6(g, panelBox6(0.12, 4.0, 10.4, 2.6), panel6(0x15392f), 0.16, 2.05, 0); wall.castShadow = false; for (const [y, h] of [[0.12, 0.2], [4.08, 0.1]]) P6(g, new THREE.BoxGeometry(0.22, h, 10.5), M.wood, 0.12, y, 0); P6(g, new THREE.BoxGeometry(0.05, 0.03, 10.5), gold, 0.02, 4.02, 0); P6(g, new THREE.BoxGeometry(0.04, 0.03, 10.3), light, 0.03, 4.16, 0);
  for (const z of zs) { const b = new THREE.Group(); b.position.set(-0.05, 2.0, z); b.rotation.y = -Math.PI / 2; g.add(b); dartWall6(b, 0.782); rgLamp6(g, -1.5, 3.55, z, 1.4, 2.6);
    P6(g, rbox6(0.16, 0.07, 1.7, 0.03), M.wood, -7.0, 0.055, z); P6(g, new THREE.BoxGeometry(0.02, 0.02, 1.6), light, -7.09, 0.06, z); for (const s of [-1, 1]) P6(g, new THREE.BoxGeometry(6.6, 0.012, 0.035), gold, -3.6, 0.045, z + s * 1.05); }
  for (const s of [-1, 1]) P6(g, new THREE.BoxGeometry(7.4, 0.016, 0.05), gold, -3.6, 0.042, s * 4.5);
  // a high table to leave your drink on
  for (const s of [-1, 1]) { const t = turned6([[0.3, 0], [0.3, 0.04], [0.06, 0.1], [0.045, 0.55], [0.07, 0.95], [0.1, 1.02]], iron6(), 0, 32); t.position.set(-6.4, 0.04, s * 4.9); g.add(t); P6(g, new THREE.CylinderGeometry(0.36, 0.36, 0.045, 40), M.wood, -6.4, 1.08, s * 4.9); P6(g, new THREE.TorusGeometry(0.36, 0.018, 8, 48), gold, -6.4, 1.08, s * 4.9, { rx: Math.PI / 2 }); }
}
// ---- axes: a forged head with a curved edge on a hickory handle, blade along -z, handle along +z
function axe6() {
  const a = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-0.035, -0.045); s.lineTo(0.035, -0.045); s.quadraticCurveTo(0.09, -0.06, 0.15, -0.11); s.quadraticCurveTo(0.205, 0, 0.15, 0.1); s.quadraticCurveTo(0.08, 0.05, 0.035, 0.045); s.lineTo(-0.06, 0.045); s.lineTo(-0.06, -0.045);
  const h = P6(a, new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2, curveSegments: 10 }), steel6(), 0, 0, 0); h.position.z = -0.011;
  const w = turned6([[0.022, 0], [0.02, 0.1], [0.018, 0.36], [0.022, 0.58], [0.031, 0.68], [0.022, 0.7]], oak6(), 0, 14); w.rotation.x = Math.PI; w.position.y = 0.06; a.add(w); P6(a, new THREE.CylinderGeometry(0.0235, 0.0235, 0.14, 14), hide6(), 0, -0.52, 0); return a;
}
function axeLane6(g, lx, first) {
  if (lite) return; const { light } = mats6(), bark = rgM6('bark', () => new THREE.MeshStandardMaterial({ color: 0x3b2817, roughness: 0.95 })), cut = rgM6('cut', () => new THREE.MeshBasicMaterial({ map: targetTex5('axe'), toneMapped: false }));
  // the target is a slice of a great log: bark, an iron band and four bolts
  const b = turned6([[0.9, 0], [0.95, 0.03], [0.93, 0.08], [0.96, 0.13], [0.94, 0.17], [0.885, 0.172]], bark, 0, 56); b.rotation.x = Math.PI / 2; b.position.set(lx, 1.75, 0.215); g.add(b); P6(g, new THREE.TorusGeometry(0.965, 0.022, 8, 64), iron6(), lx, 1.75, 0.3); for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; P6(g, new THREE.SphereGeometry(0.03, 12, 8), steel6(), lx + Math.cos(a) * 0.985, 1.75 + Math.sin(a) * 0.985, 0.3); }
  // cut logs stacked to the roof either side of it
  const rn = rng5(40 + (first ? 1 : 0)), log = new THREE.CylinderGeometry(1, 1, 0.34, 18, 1, true), end = new THREE.CircleGeometry(1, 18), face = rgM6('logend', () => { const t = canvasTex(128, 128, (c, w) => { const q = c.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); q.addColorStop(0, '#c99a5e'); q.addColorStop(1, '#8f6233'); c.fillStyle = q; c.fillRect(0, 0, w, w); for (let k = 1; k < 9; k++) { c.strokeStyle = 'rgba(70,40,14,' + (0.25 + (k % 3) * 0.12) + ')'; c.lineWidth = 1.5 + k % 2; c.beginPath(); c.ellipse(w / 2 + k % 3, w / 2 - k % 2, w * k / 18, w * k / 18.6, 0.4, 0, 7); c.stroke(); } }); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); });
  const logs = [], ends = []; for (const s of [-1, 1]) for (let row = 0; row < 14; row++) for (let k = 0; k < 2; k++) { const r = 0.112 + rn() * 0.012, x = lx + s * (1.2 + k * 0.245 + (row % 2) * 0.12), y = 0.16 + row * 0.215, z = 0.3 + rn() * 0.07; logs.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, rn() * 6, 0)), new THREE.Vector3(r, 1, r))); ends.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z + 0.171), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), rn() * 6), new THREE.Vector3(r, r, 1))); }
  for (const [geo, mat, L] of [[log, bark, logs], [end, face, ends]]) { const I = new THREE.InstancedMesh(geo, mat, L.length); L.forEach((m, i) => I.setMatrixAt(i, m)); g.add(I); }
  P6(g, rbox6(3.7, 0.24, 0.5, 0.04), oak6(), lx, 3.62, 0.26); P6(g, new THREE.BoxGeometry(3.3, 0.03, 0.03), light, lx, 3.47, 0.42); rgLamp6(g, lx, 3.3, 2.6, 1.2, 2.7);
  // a chopping block with the next axe in it, and spares on a rack
  const st = turned6([[0.34, 0], [0.31, 0.1], [0.29, 0.4], [0.31, 0.55]], bark, 0, 32); st.position.set(lx + 1.35, 0.02, 3.6); g.add(st); const tp = P6(g, new THREE.CircleGeometry(0.31, 32), face, lx + 1.35, 0.575, 3.6, { rx: -Math.PI / 2 }); tp.castShadow = false; const a = axe6(); a.position.set(lx + 1.28, 0.66, 3.6); a.rotation.set(0, 0.4, -2.2); g.add(a);
}
function axeStuck6(g, x, y, rz) { const a = axe6(); a.position.set(x, y, 0.5); a.rotation.set(-0.9, -Math.PI / 2, 0); const h = new THREE.Group(); h.add(a); a.position.set(0, 0, 0); h.position.set(x, y, 0.52); h.rotation.z = rz; g.add(h); }
// ---- archery: straw rolled tight behind the target, tied bales, a silk backdrop, and bows on a rack
function bow6(col) {
  const b = new THREE.Group(), pts = [[0.02, 0.78], [-0.05, 0.7], [-0.02, 0.5], [0.09, 0.2], [0.1, 0], [0.09, -0.2], [-0.02, -0.5], [-0.05, -0.7], [0.02, -0.78]].map(([x, y]) => new THREE.Vector3(x, y, 0));
  const l = P6(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.016, 8), rgM6('bow' + col, () => new THREE.MeshStandardMaterial({ color: col, roughness: 0.25 })), 0, 0, 0); l.scale.z = 1.5; P6(b, turned6([[0.018, -0.13], [0.026, -0.08], [0.021, 0], [0.026, 0.08], [0.018, 0.13]], hide6(), 0, 14).geometry, hide6(), 0.1, 0, 0); P6(b, new THREE.CylinderGeometry(0.0025, 0.0025, 1.42, 5), steel6(), -0.045, 0, 0); return b;
}
function archLane6(g, lx) {
  if (lite) return; const { gold, light } = mats6(), str = straw6(), bind = rgM6('bind', () => new THREE.MeshStandardMaterial({ color: 0x9c3324, roughness: 0.8 }));
  for (let k = 0; k < 4; k++) P6(g, new THREE.TorusGeometry(0.8 + (k % 2) * 0.03, 0.075, 10, 56), str, lx, 1.55, 0.86 + k * 0.105); for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; P6(g, rbox6(0.05, 0.2, 0.46, 0.02), bind, lx + Math.cos(a) * 0.83, 1.55 + Math.sin(a) * 0.83, 1.02, { rz: a + Math.PI / 2 }); }
  P6(g, new THREE.TorusGeometry(0.752, 0.01, 8, 64), gold, lx, 1.55, 1.245);
  const silk = P6(g, new THREE.PlaneGeometry(3.7, 3.7, 72, 1), silk6(0x173f35, 3, 3), lx, 1.95, 0.08), p = silk.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 13) * 0.05 + Math.sin(p.getX(i) * 5.1) * 0.03); silk.geometry.computeVertexNormals(); silk.castShadow = false;
  P6(g, new THREE.CylinderGeometry(0.035, 0.035, 3.9, 16), gold, lx, 3.82, 0.1, { rz: Math.PI / 2 }); for (const s of [-1, 1]) P6(g, new THREE.SphereGeometry(0.075, 20, 14), gold, lx + s * 1.97, 3.82, 0.1); P6(g, new THREE.BoxGeometry(3.6, 0.03, 0.03), light, lx, 0.05, 0.22);
  for (const s of [-1, 1]) { for (const [dx, y, z, r, w] of [[1.6, 0.86, 0.8, 0.12, 1.2]]) P6(g, rbox6(0.8, 0.52, w, 0.07), str, lx + s * dx, y, z, { ry: r * s }); for (const z of [0.55, 1.25]) for (const y of [0.28]) P6(g, rbox6(0.925, 0.575, 0.03, 0.08), bind, lx + s * 1.6, y, z); }
  rgLamp6(g, lx, 3.4, 2.4, 1.2, 2.9);
}
function bowRack6(g, x, z) {
  if (lite) return; const { gold } = mats6(), r = new THREE.Group(); r.position.set(x, 0, z); g.add(r); P6(r, rbox6(1.9, 0.12, 0.5, 0.03), M.wood, 0, 0.08, 0); for (const s of [-1, 1]) P6(r, rbox6(0.09, 1.9, 0.12, 0.03), M.wood, s * 0.88, 1.0, -0.1); for (const y of [0.75, 1.75]) { P6(r, rbox6(1.75, 0.07, 0.07, 0.02), M.wood, 0, y, -0.1); P6(r, new THREE.BoxGeometry(1.7, 0.012, 0.075), gold, 0, y + 0.04, -0.1); }
  [0x7a1f22, 0x5a3417, 0x153f63].forEach((c, i) => { const b = bow6(c); b.position.set((i - 1) * 0.52, 1.15, 0.02); r.add(b); });
  const q = turned6([[0.1, 0], [0.105, 0.05], [0.12, 0.55], [0.13, 0.62]], hide6(), 0, 24); q.material = rgM6('quiver', () => new THREE.MeshStandardMaterial({ color: 0x5b3119, roughness: 0.55, side: THREE.DoubleSide })); q.position.set(1.2, 0.02, 0); r.add(q); P6(r, new THREE.TorusGeometry(0.128, 0.012, 8, 32), gold, 1.2, 0.63, 0, { rx: Math.PI / 2 });
  for (let k = 0; k < 6; k++) { const a = k * 1.05, X = 1.2 + Math.cos(a) * 0.06, Z = Math.sin(a) * 0.06; P6(r, new THREE.CylinderGeometry(0.006, 0.006, 0.85, 8), oak6(), X, 0.5, Z); for (const y of [0, Math.PI / 2]) P6(r, new THREE.PlaneGeometry(0.055, 0.14), rgM6('fl' + k % 2, () => new THREE.MeshStandardMaterial({ color: k % 2 ? 0xe9bd55 : 0xd8342c, roughness: 0.6, side: THREE.DoubleSide })), X, 0.86, Z, { ry: y + a }); }
}
// ---- the Sky Run terrace at night: the city beyond the wall, a star of dark stone and gold in the floor, light under the rail, palms in the corners
function skyLook6(S, w, d, cx, cz) {
  if (lite) return; const { gold, light, ivory } = mats6(), dark = nero6(), g = new THREE.Group(); add(g); const flat = (geo, m, x, z, y, rz) => { const q = P6(g, geo, m, x, y, z, { rx: -Math.PI / 2, rz: rz || 0 }); q.receiveShadow = true; q.castShadow = false; return q; };
  flat(new THREE.CircleGeometry(4.6, 64), dark, S.cx, S.cz, 0.008); for (const [r, t] of [[4.6, 0.07], [5.1, 0.03], [13.1, 0.09], [13.45, 0.03]]) flat(new THREE.RingGeometry(r, r + t, 96), gold, S.cx, S.cz, 0.014);
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, long = k % 2 === 0, s = new THREE.Shape(); s.moveTo(-0.42, 0); s.lineTo(0, long ? 7.6 : 4.4); s.lineTo(0.42, 0); flat(new THREE.ShapeGeometry(s), long ? gold : ivory, S.cx + Math.cos(a) * 5.2, S.cz - Math.sin(a) * 5.2, 0.012, a - Math.PI / 2); }
  for (const [x, z, lx, lz] of [[cx, S.z0 + 0.27, w - 0.6, 0.03], [cx, S.z1 - 0.27, w - 0.6, 0.03], [S.x0 + 0.27, cz, 0.03, d - 0.6]]) { P6(g, new THREE.BoxGeometry(lx, 0.04, lz), light, x, 0.98, z); P6(g, new THREE.BoxGeometry(lx, 0.14, lz + 0.05), ivory, x, 0.07, z); }
  for (const [x, z, ht] of [[S.x0 + 2, S.z0 + 2, 5.4], [S.x0 + 2, S.z1 - 2, 6.2], [S.x1 - 2.2, S.z0 + 2, 4.8], [S.x1 - 2.2, S.z1 - 2, 5.6]]) {
    const p = turned6([[0.7, 0], [0.76, 0.06], [0.72, 0.14], [0.95, 0.55], [1.06, 0.8], [1.12, 0.86], [1.04, 0.9], [0.96, 0.84]], ivory, 0, 48); p.position.set(x, 0, z); g.add(p); for (const [r, y] of [[0.79, 0.07], [1.09, 0.87]]) P6(g, new THREE.TorusGeometry(r, 0.025, 8, 56), gold, x, y, z, { rx: Math.PI / 2 });
    P6(g, new THREE.CircleGeometry(1.0, 40), rgM6('soil', () => new THREE.MeshStandardMaterial({ color: 0x2b2015, roughness: 1 })), x, 0.82, z, { rx: -Math.PI / 2 }); const rn = rng5(Math.round(x * 7 + z)); for (let k = 0; k < 26; k++) { const a = k * 2.4, r = 0.35 + 0.55 * Math.sqrt(k / 26), s = 0.8 + rn() * 0.5; inst('skyLf', () => new THREE.IcosahedronGeometry(0.16, 1).scale(1, 0.75, 1), new THREE.MeshStandardMaterial({ color: 0x2f6b34, roughness: 0.85 }), M4(x + Math.cos(a) * r, 0.9, z + Math.sin(a) * r, 0, a, 0, s, s, s), { noShadow: true }); if (k % 2) inst('skyFw' + k % 4, () => new THREE.IcosahedronGeometry(0.1, 1).scale(1, 0.7, 1), new THREE.MeshStandardMaterial({ color: k % 4 === 1 ? 0xf4efe6 : 0xe0457b, roughness: 0.6 }), M4(x + Math.cos(a + 0.5) * r, 1.03, z + Math.sin(a + 0.5) * r, 0, a, 0, s, s, s), { noShadow: true }); }
    palm5(x, 0.75, z, ht, x + z); solids.push({ x, z, r: 1.2 });
  }
  shadowy(g);
  // the city is only there while you are near enough to see out
  const c = new THREE.Group(); c.position.set(S.cx, 0, S.cz); c.userData.dyn = true; phCity6(c, true); c.traverse(o => { o.userData.dyn = true; o.raycast = () => {}; o.castShadow = false; }); add(c); anim.push(() => { const v = cam.position.x < -30; if (c.visible !== v) c.visible = v; });
}
