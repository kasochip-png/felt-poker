// =====================================================================================================
// CHRISTMAS (5.30): soft snow drifting down inside the casino, and Santa's sleigh flying over the floor every so often,
// dropping presents. Walk into a present to open it (the server pays a few chips to whoever gets there first).
// Presents land at the golden-chip hiding spots (TREASURE5), nudged aside so they don't overlap a golden chip.
// =====================================================================================================
let XM5 = null;
// keep flakes out of a 3 m column around the camera: a flake right in front of the lens draws as a big grey blob
const xmas5Out = x => Math.abs(x) < 3 ? x + Math.sign(x || 1) * 3 : x;
function xmas5Ensure() {
  if (!G5ON || !scene || !XMAS5_ON) return null;   // no snow or sleigh once the decor is down
  if (XM5 && XM5.scene === scene) return XM5;
  XM5 = { scene, g: new THREE.Group(), gifts: [], sleigh: null, fly: null, snow: null, last: 0 };
  add(XM5.g);
  // snow: a box of flakes that follows you around, so it always looks like it is snowing wherever you stand
  const N = lite ? 500 : 1400, pos = new Float32Array(N * 3), sp = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = xmas5Out((Math.random() - 0.5) * 44); pos[i * 3 + 1] = Math.random() * 13; pos[i * 3 + 2] = (Math.random() - 0.5) * 44; sp[i] = 0.5 + Math.random() * 0.7; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const g2 = c.getContext('2d'), gr = g2.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  const snow = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, color: 0xffffff, size: 0.11, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true }));
  snow.frustumCulled = false; snow.userData.dyn = true; snow.renderOrder = 3; XM5.g.add(snow); XM5.snow = { o: snow, sp, N };
  anim.push(xmas5Step);
  return XM5;
}
function xmas5Sleigh() {
  const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: 0xb3121f, roughness: 0.35, metalness: 0.2 }), gold = new THREE.MeshStandardMaterial({ color: 0xd9b35a, metalness: 1, roughness: 0.25 });
  const brown = new THREE.MeshStandardMaterial({ color: 0x6b4428, roughness: 0.7 }), white = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.8 }), skin = new THREE.MeshStandardMaterial({ color: 0xf0c8a0, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 0.9), red); body.position.y = 0.45; g.add(body);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.7, 0.9), red); back.position.set(-0.75, 0.85, 0); g.add(back);
  for (const sz of [-0.42, 0.42]) { const run = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.04, 6, 24, Math.PI * 0.55), gold); run.rotation.z = Math.PI * 1.22; run.position.set(0.15, 0.95, sz); g.add(run); }
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), brown); sack.position.set(-0.3, 0.95, 0); sack.scale.set(1, 1.1, 1); g.add(sack);
  // Santa: red coat, white beard, red hat with a white pompom
  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.6, 14), red); coat.position.set(0.35, 1.0, 0); g.add(coat);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), skin); head.position.set(0.35, 1.45, 0); g.add(head);
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), white); beard.position.set(0.45, 1.42, 0); beard.rotation.z = -0.5; g.add(beard);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.4, 14), red); hat.position.set(0.32, 1.7, 0); hat.rotation.z = 0.35; g.add(hat);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), white); pom.position.set(0.22, 1.88, 0); g.add(pom);
  // reindeer team in front: two pairs with little antlers, joined by a gold rein
  for (let r = 0; r < 2; r++) for (const sz of [-0.3, 0.3]) {
    const d = new THREE.Group(); d.position.set(1.9 + r * 1.3, 0.55, sz);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.55, 4, 10), brown); b.rotation.z = Math.PI / 2; d.add(b);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), brown); hd.position.set(0.48, 0.25, 0); d.add(hd);
    if (r === 1 && sz < 0) { const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a2a, toneMapped: false })); nose.position.set(0.62, 0.24, 0); d.add(nose); }
    for (const az of [-0.07, 0.07]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.25, 5), gold); a.position.set(0.44, 0.45, az); a.rotation.x = az * 4; d.add(a); }
    for (const lx of [-0.22, 0.22]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 5), brown); leg.position.set(lx, -0.3, 0); leg.userData.leg = lx; d.add(leg); }
    d.userData.deer = r * 2 + (sz > 0 ? 1 : 0); g.add(d);
  }
  const rein = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 0.02), gold); rein.position.set(1.9, 0.75, 0); g.add(rein);
  const glow = new THREE.PointLight(0xffd9a0, 2.2, 9, 2); glow.position.set(0.3, 1.2, 0); g.add(glow);
  g.traverse(o => { o.userData.dyn = true; });
  return g;
}
const XM5_COLS = [[0xb3121f, 0xd9b35a], [0x0d5f5b, 0xe9cf8f], [0x1d3f8a, 0xf3efe6], [0xf3efe6, 0xb3121f], [0x2e7d32, 0xd9b35a], [0x6a1b9a, 0xf3efe6]];
function xmas5Gift(k, i) {
  const [a, b] = XM5_COLS[i % XM5_COLS.length], g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.5), new THREE.MeshStandardMaterial({ color: a, roughness: 0.45 })); g.add(box);
  const rm = new THREE.MeshStandardMaterial({ color: b, roughness: 0.3, metalness: 0.4 });
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.09), rm); g.add(r1); const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, 0.52), rm); g.add(r2);
  for (const s of [-1, 1]) { const bow = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 6, 12), rm); bow.position.set(s * 0.07, 0.26, 0); bow.rotation.y = Math.PI / 2; bow.rotation.x = s * 0.6; g.add(bow); }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.pool.map, color: 0xfff0c0, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); halo.scale.set(1.4, 1.4, 1); g.add(halo);
  g.traverse(o => { o.userData.dyn = true; });
  return g;
}
// d = { id, drops: [{ k, i }], taken: { k: name } }   (i = golden-chip spot index)
function santa5(d) {
  const X = xmas5Ensure(); if (!X) return false;
  for (const e of X.gifts) X.g.remove(e.o); X.gifts = [];
  if (!d || !d.drops || !d.drops.length) return true;
  const fresh = d.fresh && (!X.flyId || X.flyId !== d.id);
  const spots = d.drops.filter(x => TREASURE5[x.i] && !(d.taken || {})[x.k]).map(x => { const [sx, sz, sy] = TREASURE5[x.i]; return { k: x.k, i: x.i, x: sx + 0.9, z: sz + 0.6, y: sy }; });
  if (fresh) {
    // fly across the room, high under the ceiling, dropping each present as the sleigh passes over its spot
    X.flyId = d.id; if (X.sleigh) X.g.remove(X.sleigh); X.sleigh = xmas5Sleigh(); X.sleigh.scale.setScalar(1.7); X.g.add(X.sleigh);
    const t0 = performance.now(), dur = 20000, x0 = -58, x1 = 58, h = 11.6;
    X.fly = { t0, dur, x0, x1, h, drops: spots.map(s => ({ s, dropped: false })) };
  } else for (const s of spots) xmas5Land(s, 0);
  needs = true; return true;
}
function xmas5Land(s, fromY) {
  const X = XM5; if (!X) return;
  const o = xmas5Gift(s.k, s.i | 0); const e = { k: s.k, o, x: s.x, z: s.z, y: s.y, busy: false, fall: fromY ? { y: fromY, v: 0 } : null };
  o.position.set(s.x, fromY || s.y + 0.32, s.z); X.g.add(o); X.gifts.push(e);
}
function xmas5Step(t) {
  const X = XM5; if (!X || X.scene !== scene) return;
  const dt = Math.min(0.05, (t - (X.last || t)) / 1000); X.last = t;
  // snow follows the camera
  if (X.snow) {
    const S = X.snow, p = S.o.geometry.attributes.position.array, cx = cam.position.x, cz = cam.position.z, base = meY || 0;
    S.o.position.set(cx, base, cz);
    for (let i = 0; i < S.N; i++) { p[i * 3 + 1] -= S.sp[i] * dt; p[i * 3] += Math.sin(t * 0.0006 + i) * 0.12 * dt; if (p[i * 3 + 1] < 0) { p[i * 3 + 1] = 12 + Math.random(); p[i * 3] = xmas5Out((Math.random() - 0.5) * 44); p[i * 3 + 2] = (Math.random() - 0.5) * 44; } }
    S.o.geometry.attributes.position.needsUpdate = true;
  }
  if (X.fly && X.sleigh) {
    const F = X.fly, k = (t - F.t0) / F.dur;
    if (k >= 1) { X.g.remove(X.sleigh); X.sleigh = null; for (const d of F.drops) if (!d.dropped) { d.dropped = true; xmas5Land(d.s, d.s.y + 6); } X.fly = null; }
    else {
      const x = F.x0 + (F.x1 - F.x0) * k, z = Math.sin(k * Math.PI * 2) * 14 - 4, y = F.h + Math.sin(t * 0.004) * 0.25;
      X.sleigh.position.set(x, y, z); X.sleigh.rotation.y = -Math.atan2(Math.cos(k * Math.PI * 2) * 14 * 2 * Math.PI, F.x1 - F.x0) * 0.6;
      X.sleigh.children.forEach(c => { if (c.userData.deer != null) c.children.forEach(l => { if (l.userData.leg != null) l.rotation.z = Math.sin(t * 0.012 + c.userData.deer) * 0.6; }); });
      for (const d of F.drops) if (!d.dropped && Math.abs(d.s.x - x) < 2.5) { d.dropped = true; xmas5Land(d.s, Math.min(y - 0.3, d.s.y + 9)); }
    }
  }
  for (const e of X.gifts) {
    if (e.fall) { e.fall.v += 9.8 * dt * 0.55; e.fall.y -= e.fall.v * dt; if (e.fall.y <= e.y + 0.32) { e.fall = null; e.o.position.y = e.y + 0.32; } else { e.o.position.y = e.fall.y; e.o.rotation.y += dt * 3; continue; } }
    e.o.rotation.y = t * 0.0012 + e.x; e.o.position.y = e.y + 0.32 + Math.abs(Math.sin(t * 0.003 + e.z)) * 0.08;
    if (!e.busy && me && !bd && Math.abs(meY - e.y) < 1 && Math.hypot(mePos.x - e.x, mePos.z - e.z) < 1.1 && opts.onPresent) { e.busy = true; opts.onPresent(e.k); }
  }
  needs = true;
}
// the server answered: ok = you got it, gone = someone else did (or it expired)
function presentTaken5(k, how) {
  const X = XM5; if (!X) return; const e = X.gifts.find(g => g.k === k); if (!e) return;
  if (how === 'retry') { e.busy = false; return; }
  X.gifts.splice(X.gifts.indexOf(e), 1); const o = e.o, t0 = performance.now(), y0 = o.position.y;
  anim.push(function pop(t) { const q = (t - t0) / 700; if (q >= 1 || !o.parent) { X.g.remove(o); anim.splice(anim.indexOf(pop), 1); return; } o.position.y = y0 + q * 1.6; o.scale.setScalar(1 + q * 0.8); o.rotation.y += 0.3; needs = true; });
}
