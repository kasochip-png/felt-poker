/* ---------------- The wishing well (Jan 1): throw a real chip in the pool of the Lady of Luck ----------------
   Press E at the brass plaque: a 100 chip flies from your hand, splashes, sinks and stays on the bottom with everyone else's.
   Now and then a wish comes true and the water throws gold back at you. The server decides and pays (comp.wish). */
const WS6 = { fly: [], n: 0, rings: [], busy: 0 };
function wish6() {
  const S = WS6, x = -7.1, z = C6.rz - 9.4, { gold, ivory } = mats6(), g = S.g = tableGroup(x, z, { kind: 'wish', label: 'WISHING WELL', stand: [0, 1.0] }); g.rotation.y = Math.PI / 2; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone(); S.x = x; S.z = z;
  P6(g, new THREE.CylinderGeometry(0.2, 0.26, 0.1, 28), nero6(), 0, 0.05, 0); P6(g, new THREE.CylinderGeometry(0.045, 0.06, 0.85, 16), gold, 0, 0.5, 0);
  const t = canvasTex(640, 400, (c, W, H) => { c.fillStyle = '#0d1524'; c.fillRect(0, 0, W, H); c.strokeStyle = '#f0c04e'; c.lineWidth = 12; c.strokeRect(16, 16, W - 32, H - 32); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f0c04e'; c.font = '700 92px "Cormorant Garamond", Georgia, serif'; c.fillText('Make a wish', W / 2, 140); c.fillStyle = '#fff'; c.font = '700 46px Inter, Arial'; c.fillText('Throw in a 100 chip', W / 2, 246); c.fillStyle = '#9fd8ff'; c.font = '600 36px Inter, Arial'; c.fillText('1 in 12 comes true', W / 2, 314); });
  const b = new THREE.Group(); b.position.set(0, 0.98, 0); b.rotation.x = -0.75; g.add(b); P6(b, rbox6(0.92, 0.6, 0.05, 0.02), gold, 0, 0, -0.03); P6(b, new THREE.PlaneGeometry(0.84, 0.525), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 0, 0.002);
  solids.push({ x, z, r: 0.3, lvl: 0 }); hoverRing(g, 0.7, 0.6);
  // the chips on the bottom, and the one in the air
  const geo = new THREE.CylinderGeometry(0.13, 0.13, 0.035, 22), cols = ['#f0c04e', '#d8374f', '#2f6df6', '#1f9d55', '#f4f0e6'], C = new THREE.Color(), O = new THREE.Object3D(); S.max = 90;
  const im = S.im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, emissive: 0x222222 }), S.max); im.userData.dyn = true; im.frustumCulled = false; add(im);
  S.lay = (i, px, pz) => { O.position.set(px, 0.475 + (i % 4) * 0.006, pz); O.rotation.set((i * 37 % 10 - 5) * 0.012, i, 0); O.scale.setScalar(1); O.updateMatrix(); im.setMatrixAt(i, O.matrix); im.setColorAt(i, C.set(cols[i % 5])); im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = true; };
  for (let i = 0; i < 34; i++) { const r = ((i * 73) % 97) / 97, q = ((i * 41) % 89) / 89; S.lay(i, x - 1.45 - r * 2.0, z - 3 + q * 6); } S.n = 34; im.count = S.n;
  S.one = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf0c04e, roughness: 0.3, emissive: 0x5a3c00 })); S.one.userData.dyn = true; S.one.visible = false; add(S.one);
  const rg = new THREE.RingGeometry(0.86, 1, 40); rg.rotateX(-Math.PI / 2); S.rg = [0, 1, 2].map(() => { const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.userData.dyn = true; m.visible = false; m.position.y = 0.49; add(m); return m; });
  anim.push(wishStep6);
}
function wishThrow6(cb) {   // cb runs when it hits the water
  const S = WS6, now = performance.now(); if (S.f || !S.g) return false; const a = new THREE.Vector3(mePos.x, meY + 1.3, mePos.z), b = new THREE.Vector3(S.x - 1.5 - Math.random() * 1.8, 0.48, S.z + (Math.random() - 0.5) * 3.4);
  if (me) { rigState(me, 'dartGo'); setTimeout(() => me && me.userData.rig && me.userData.rig.state === 'dartGo' && rigState(me, 'stand'), 700); } S.f = { a, b, t: now + 120, cb }; S.one.visible = true; S.one.position.copy(a); needs = true; return true;
}
function wishStep6() {
  const S = WS6, f = S.f, now = performance.now(); if (f) {
    const k = Math.max(0, Math.min(1, (now - f.t) / 850)); S.one.position.lerpVectors(f.a, f.b, k); S.one.position.y += Math.sin(k * Math.PI) * 1.7; S.one.rotation.set(now / 55, now / 90, 0); needs = true;
    if (k >= 1) { S.one.visible = false; S.f = null; S.r = { t: now, x: f.b.x, z: f.b.z }; S.lay(S.n % S.max, f.b.x, f.b.z); S.n++; S.im.count = Math.min(S.max, S.n); burst(new THREE.Vector3(f.b.x, 0.55, f.b.z), lite ? 10 : 22, ['#dff6ff', '#a9e2ff', '#ffffff'], 2.2, 700, 7, 0.06); if (f.cb) f.cb(); } }
  if (S.r) { const k = (now - S.r.t) / 1300; S.rg.forEach((m, i) => { const q = k * 1.5 - i * 0.25; m.visible = q > 0 && q < 1; if (m.visible) { m.position.x = S.r.x; m.position.z = S.r.z; m.scale.setScalar(0.1 + q * 1.1); m.material.opacity = (1 - q) * 0.75; } }); if (k > 1) { S.r = null; S.rg.forEach(m => { m.visible = false; }); } needs = true; }
}
function wishWon6() { const S = WS6, p = new THREE.Vector3(S.x - 2, 0.6, S.z); for (let i = 0; i < 4; i++) setTimeout(() => { burst(p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.5, 0, (Math.random() - 0.5) * 2)), lite ? 24 : 60, ['#ffd34a', '#f5c542', '#ffe9a0'], 6, 2000, 7, 0.11); needs = true; }, i * 180); }
