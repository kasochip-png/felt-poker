/* ---------------- Make It Rain (Dec 23): the gold money cannon ----------------
   A real cannon on the floor: drop any chips into the hopper on its counter, press FIRE, and they rain over the whole casino for
   everyone, with your name in lights. The chips are gone for good (a chip sink), and a bigger shot rains harder and longer.
   Server: comp.rain in server/comp.js. Panel: rn* in src/games-ui.js. */
const RAIN6 = { on: false, g: null, gun: null, mouth: null, fire: 0, until: 0, dens: 1, im: null, top: null, topC: null, look: 0 };
function cannon6(L) {
  const g = ngGroup(L), { gold, light } = mats6(), dark = nero6(), red = new THREE.MeshPhysicalMaterial({ color: 0x7a121b, roughness: 0.3, clearcoat: 0.8 }); RAIN6.g = g;
  P6(g, new THREE.CylinderGeometry(2.3, 2.4, 0.16, 48), dark, 0, 0.08, -1.2); P6(g, new THREE.TorusGeometry(2.32, 0.035, 8, 60), gold, 0, 0.16, -1.2, { rx: Math.PI / 2 }); P6(g, new THREE.TorusGeometry(2.12, 0.025, 8, 60), light, 0, 0.17, -1.2, { rx: Math.PI / 2 });
  // carriage and wheels
  for (const s of [-1, 1]) { P6(g, rbox6(0.16, 0.5, 2.0, 0.06), red, s * 0.52, 0.95, -1.25, { rx: 0.12 }); P6(g, new THREE.TorusGeometry(0.72, 0.07, 10, 40), red, s * 0.78, 0.9, -1.1, { ry: Math.PI / 2 }); P6(g, new THREE.TorusGeometry(0.79, 0.025, 8, 40), gold, s * 0.78, 0.9, -1.1, { ry: Math.PI / 2 }); P6(g, new THREE.CylinderGeometry(0.13, 0.13, 0.2, 18), gold, s * 0.78, 0.9, -1.1, { rz: Math.PI / 2 }); for (let k = 0; k < 6; k++) P6(g, new THREE.CylinderGeometry(0.03, 0.04, 1.36, 8), gold, s * 0.78, 0.9, -1.1, { rx: k * Math.PI / 6 }); }
  P6(g, new THREE.CylinderGeometry(0.07, 0.07, 1.6, 14), gold, 0, 0.9, -1.1, { rz: Math.PI / 2 });
  // the barrel, pointing up over the hall: it kicks back when it fires
  const gun = new THREE.Group(); gun.position.set(0, 1.35, -1.1); gun.rotation.x = -0.62; gun.userData.dyn = true; g.add(gun); RAIN6.gun = gun;
  const prof = [[0, -0.62], [0.12, -0.6], [0.14, -0.5], [0.3, -0.42], [0.47, -0.3], [0.5, 0], [0.5, 0.1], [0.45, 0.14], [0.42, 0.7], [0.46, 0.74], [0.46, 0.82], [0.4, 0.86], [0.35, 1.55], [0.4, 1.62], [0.5, 1.8], [0.52, 1.9], [0.46, 1.92], [0.32, 1.75], [0.3, 0.9], [0, 0.85]].map(p => new THREE.Vector2(p[0], p[1]));
  gun.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 44), gold)); for (const y of [0.12, 0.78]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.035, 8, 44), red); r.rotation.x = Math.PI / 2; r.position.y = y; gun.add(r); }
  const em = title6(gun, '$', 0.9, 0, 0.42, 0.44); em.scale.set(1.6, 1.6, 1); const mouth = new THREE.Object3D(); mouth.position.y = 1.9; gun.add(mouth); RAIN6.mouth = mouth;
  // the counter with its hopper, a glass pipe to the breech, and the sign
  counter6(g, 2.3, 0.35); P6(g, new THREE.TorusGeometry(0.34, 0.035, 10, 40), gold, 0, 1.27, 0.72, { rx: Math.PI / 2 }); P6(g, new THREE.CylinderGeometry(0.33, 0.33, 0.015, 40), new THREE.MeshStandardMaterial({ color: 0x0f5a35, roughness: 0.8 }), 0, 1.255, 0.72);
  const pipe = new THREE.CatmullRomCurve3([[0, 1.1, 0.42], [0, 1.05, 0.1], [0, 1.15, -0.35], [0, 1.2, -0.62]].map(p => new THREE.Vector3(...p))); P6(g, new THREE.TubeGeometry(pipe, 20, 0.13, 14), new THREE.MeshPhysicalMaterial({ color: 0xffe7a8, transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.2 }), 0, 0, 0);
  title6(g, 'MAKE IT RAIN', 2.2, 0, 0.72, 1.47); const c = document.createElement('canvas'); c.width = 512; c.height = 320; RAIN6.topC = c; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; RAIN6.top = t;
  P6(g, rbox6(1.5, 0.98, 0.08, 0.03), dark, 1.95, 1.75, -0.2, { ry: -0.45 }); const sc = P6(g, new THREE.PlaneGeometry(1.4, 0.875), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), 1.93, 1.75, -0.155, { ry: -0.45, dyn: true }); sc.userData.dyn = true; P6(g, new THREE.CylinderGeometry(0.04, 0.06, 1.3, 12), gold, 1.95, 0.65, -0.24); rainTop6([]);
  anim.push(rainStep6); return g;
}
function rainTop6(list) {
  const c = RAIN6.topC && RAIN6.topC.getContext('2d'); if (!c) return; c.fillStyle = '#0b1018'; c.fillRect(0, 0, 512, 320); c.fillStyle = '#ffd86b'; c.font = '700 38px Cinzel, Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TOP RAINMAKERS', 256, 36); c.fillStyle = '#e9bd55'; c.fillRect(30, 64, 452, 3);
  if (!list.length) { c.fillStyle = '#cdbf9f'; c.font = '700 30px Inter, Arial'; c.fillText('Be the first', 256, 180); } list.slice(0, 5).forEach((r, i) => { const y = 94 + i * 48; c.font = '800 28px Inter, Arial'; c.textAlign = 'left'; c.fillStyle = i ? '#fff' : '#ffd86b'; c.fillText((i + 1) + '  ' + r.name, 34, y, 290); c.textAlign = 'right'; c.fillStyle = '#5ff0a6'; c.fillText(Number(r.amt).toLocaleString('en-US'), 480, y, 170); }); RAIN6.top.needsUpdate = true; needs = true;
}
function rainDef6() { return { cells: [{ key: 'hop', x0: -0.36, x1: 0.36, z0: 0.4, z1: 1.04, cx: 0, cz: 0.72 }], y: 1.275, cap: 5, dealer: [0, 1.36, -0.6], cam: [[0, 3.35, 4.7], [0, 1.75, -1.0]], acts: cpLedge(1.7, 0.62), home: { y: 1.25, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.3 }) } }; }
// the server says someone fired: the cannon kicks, then it rains wherever you are
function rainGo6(d) {
  const now = performance.now(); RAIN6.fire = now; RAIN6.until = now + 900 + d.ms; RAIN6.dens = Math.min(1, d.k || 0.4); RAIN6.look = RAIN6.on ? now : 0; needs = true;
  if (RAIN6.mouth) { const p = new THREE.Vector3(); RAIN6.mouth.getWorldPosition(p); if (cam.position.distanceTo(p) < 45) for (const [n, c, s] of [[60, ['#3ddc84', '#7af0b0', '#e9f7d8'], 0.2], [50, ['#ffd257', '#ffe9a0', '#e0a83a'], 0.09]]) burst(p, n, c, 8, 2600, 5, s); }
  if (!RAIN6.im) {
    const n = lite ? 300 : 1000, bill = canvasTex(128, 64, (c, W, H) => { c.fillStyle = '#2f9a5c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d8f5e0'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = '#d8f5e0'; c.beginPath(); c.arc(64, 32, 18, 0, 7); c.fill(); c.fillStyle = '#1d6b3d'; c.font = '900 26px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('F', 64, 34); });
    const mk = (geo, mat, n) => { const q = new THREE.InstancedMesh(geo, mat, n); q.frustumCulled = false; q.userData.dyn = true; q.visible = false; scene.add(q); return q; };
    const bills = mk(new THREE.PlaneGeometry(0.42, 0.2), new THREE.MeshBasicMaterial({ map: bill, side: THREE.DoubleSide, toneMapped: false }), Math.round(n * 0.65)), chips = mk(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.25, emissive: 0x222222 }), Math.round(n * 0.35)); for (let i = 0; i < chips.count; i++) chips.setColorAt(i, new THREE.Color(['#ffd257', '#d63a3a', '#2f6fe0', '#8a3fd0', '#111418'][i % 5]));
    RAIN6.im = [bills, chips].map((m, k) => ({ m, k, p: Array.from({ length: m.count }, () => ({ x: 0, y: -99, z: 0, r: Math.random() * 6, s: 0.7 + Math.random() * 0.6, w: 1 + Math.random() * 3, on: false })) }));
  }
}
function rainStep6(t) {
  const R6 = RAIN6, dt = Math.min(0.25, (t - (R6.last || t)) / 1000); R6.last = t; const now = performance.now();
  if (R6.gun && R6.fire) { const k = (now - R6.fire) / 1000, b = k < 0.08 ? k / 0.08 : Math.exp(-(k - 0.08) * 4); R6.gun.position.z = -1.1 + 0.35 * b; R6.gun.position.y = 1.35 - 0.12 * b; needs = true; if (k > 2.5) { R6.fire = 0; } }
  if (R6.look && R6.on) { const k = now - R6.look, D = rainDef6(), o = cpTable('rain'); if (k > 500 && !R6.up) { R6.up = true; camAnim = { t0: now, dur: 900, fromP: cam.position.clone(), toP: cpWorld(o, 0, 3.2, 5.2), fromL: lookNow.clone(), toL: cpWorld(o, 0, 5.6, -12), fromF: cam.fov, toF: 62, done: null }; } if (k > 7500) { R6.look = 0; R6.up = false; camAnim = { t0: now, dur: 1100, fromP: cam.position.clone(), toP: cpWorld(o, ...D.cam[0]), fromL: lookNow.clone(), toL: cpWorld(o, ...D.cam[1]), fromF: cam.fov, toF: 50, done: null }; } }
  if (!R6.im) return; const raining = now < R6.until && now > R6.fire + 700, c = cam.position, fl = (typeof lvlOf5 === 'function' ? lvlOf5(meY) : 0) * UP5, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); let any = false;
  for (const G of R6.im) { const N = Math.round(G.p.length * (0.35 + 0.65 * R6.dens)); G.p.forEach((p, i) => {
      if (!p.on) { if (raining && i < N && Math.random() < dt * 2.5) { const a = Math.random() * 6.283, d = 1.2 + Math.pow(Math.random(), 0.75) * 12; p.on = true; p.x = c.x + Math.cos(a) * d; p.z = c.z + Math.sin(a) * d; p.y = c.y + 3 + Math.random() * 5; p.v = G.k ? 4.5 : 1.7; p.rest = 0; } else { m.makeScale(0, 0, 0); G.m.setMatrixAt(i, m); return; } }
      any = true; if (p.y > fl + 0.03) { p.y -= p.v * p.s * dt; p.r += p.w * dt; if (!G.k) { p.x += Math.sin(t / 400 + i) * 0.5 * dt; p.z += Math.cos(t / 500 + i * 2) * 0.5 * dt; } if (p.y <= fl + 0.03) { p.y = fl + 0.03 + (i % 7) * 0.002; } } else { p.rest += dt; if (p.rest > 2.6) p.on = false; }
      const land = p.y <= fl + 0.05; G.m.setMatrixAt(i, m.compose(v.set(p.x, p.y, p.z), q.setFromEuler(G.k ? e.set(land ? 0 : p.r * 2, p.r, 0) : e.set(land ? -Math.PI / 2 : p.r, land ? 0 : p.r * 0.7, land ? p.r : 0)), one)); });
    G.m.visible = any; G.m.instanceMatrix.needsUpdate = true; }
  if (any || raining) needs = true;
}
