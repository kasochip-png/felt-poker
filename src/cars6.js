/* ---------------- The Showroom (Dec 23): supercars you drive around the casino ----------------
   Three open-top cars on turntables by the doors. Drop chips on a car's plate until its price is covered and press BUY; then you drive it on
   the floor, faster than walking, and everyone sees you in it. Anyone can take a free one-minute test drive. For show only: a car never
   changes the odds. X gets you in and out. Server: comp.car. */
const CARS6 = [['comet', 'COMET', 750000], ['midnight', 'MIDNIGHT', 7500000], ['aurora', 'AURORA', 75000000]];
const CARS = { on: false, tray: null, sig: '', show: [], rides: new Set(), buy: null, pos: null };
// metal flakes under the clear coat: up close every grain of the paint tips its own way and glints as you walk past; the lacquer on top stays smooth
function flake6(m) {
  if (lite) return m; m.customProgramCacheKey = () => 'flake6';
  m.onBeforeCompile = s => { s.uniforms.uPool = POOL6.map; s.uniforms.uPoolK = POOL6.k; night6(s); mirror6(s);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 c = floor(vFilm * 420.0); float n = clamp(1.4 - length(fwidth(vFilm)) * 420.0 * 0.8, 0.0, 1.0); if (n > 0.0) { vec3 h = fract(sin(vec3(dot(c, vec3(12.99, 78.23, 37.72)), dot(c, vec3(39.35, 11.14, 83.16)), dot(c, vec3(73.16, 52.24, 9.15)))) * 43758.55) - 0.5; normal = normalize(normal + h * 0.2 * n); } }`); };
  return m;
}
const carM6 = k => (carM6[k] || (carM6[k] = { T: 1,
  body: flake6(k === 0 ? new THREE.MeshPhysicalMaterial({ color: 0xd8101f, roughness: 0.3, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.04 }) : k === 1 ? new THREE.MeshPhysicalMaterial({ color: 0x10131d, roughness: 0.32, metalness: 0.8, clearcoat: 1, clearcoatRoughness: 0.03 }) : new THREE.MeshPhysicalMaterial({ color: 0x8f7bff, roughness: 0.12, metalness: 0.75, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.9, emissive: 0x2a1470, emissiveIntensity: 0.6 })),
  trim: k === 0 ? new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 0.3 }) : k === 1 ? mats6().gold : new THREE.MeshBasicMaterial({ color: 0x7dfcff, toneMapped: false }),
  tyre: new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.85 }), dark: new THREE.MeshStandardMaterial({ color: 0x17181d, roughness: 0.5 }), seat: new THREE.MeshStandardMaterial({ color: [0x2a1a14, 0x6b1420, 0xf0ecff][k], roughness: 0.6 }),
  rim: new THREE.MeshStandardMaterial({ color: [0xdfe4ea, 0xe2b752, 0xcfeaff][k], metalness: 1, roughness: 0.2 }), head: new THREE.MeshBasicMaterial({ color: 0xf4fbff, toneMapped: false }), tail: new THREE.MeshBasicMaterial({ color: 0xff2438, toneMapped: false }),
  glow: new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, c => { const g = c.createRadialGradient(64, 64, 8, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), color: [0xff3344, 0xffb43a, 0x8a5bff][k], transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }) }));
// a car: the modeled one from public/models/cars.glb (tools/blender/cars.py), painted here part by part; carCode6 stands in if that can't be fetched
const CARG6 = { parts: null, code: false, wait: [] };
function car6(k) { const g = new THREE.Group(); g.userData.wheels = []; if (CARG6.parts) carFill6(g, k); else if (CARG6.code) carCode6(g, k); else CARG6.wait.push([g, k]); return g; }
function carLoad6() {   // called once, by the Showroom
  const all = new THREE.Group(), go = () => { for (const [g, k] of CARG6.wait.splice(0)) (CARG6.parts ? carFill6 : carCode6)(g, k); };
  model6('cars', all, () => { CARG6.code = true; }, () => { if (!CARG6.code) { CARG6.parts = {}; for (const o of all.children[0].children) CARG6.parts[o.name] = o; } go(); });
}
function carFill6(g, k) {
  const m = carM6(k), P = CARG6.parts, X = carFill6.m || (carFill6.m = { glass: new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.26, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), disc: new THREE.MeshStandardMaterial({ color: 0x7d8289, metalness: 1, roughness: 0.35 }) });
  const M = { Body: m.body, Shell: m.body, Trim: m.trim, Dark: m.dark, Seat: m.seat, Rim: m.rim, Head: m.head, Tail: m.tail, Glass: X.glass, Tyre: m.tyre, Disc: X.disc, Cal: k ? m.trim : m.tail };
  const put = (o, to) => { const q = o.clone(); q.material = M[o.name.split('_')[1]] || m.dark; if (q.material === X.glass) q.renderOrder = 3; to.add(q); };
  for (const n in P) if (n.startsWith(CARS6[k][0] + '_')) put(P[n], g);
  for (const s of [-1, 1]) for (const z of [0.87, -0.86]) { const w = new THREE.Group(), side = new THREE.Group(); w.position.set(s * 0.575, 0.27, z); if (s < 0) side.rotation.y = Math.PI; w.add(side); for (const n in P) if (n.startsWith('wheel' + k + '_')) put(P[n], side); w.userData.dyn = true; g.add(w); g.userData.wheels.push(w); }
  carGlow6(g, m); g.traverse(q => { q.castShadow = false; }); needs = true;
}
function carGlow6(g, m) { const gl = P6(g, new THREE.PlaneGeometry(2.3, 3.7), m.glow, 0, 0.03, 0, { rx: -Math.PI / 2 }); gl.renderOrder = 2; g.userData.glow = gl; }
// an open two-seater about 2.7 m long, nose toward +z, wheels on y = 0
function carCode6(g, k) {
  const m = carM6(k), ad = (geo, mat, x, y, z, o) => P6(g, geo, mat, x, y, z, o), W = 1.12;
  const S = new THREE.Shape(); S.moveTo(-1.3, 0.2); S.lineTo(1.28, 0.16); S.quadraticCurveTo(1.44, 0.24, 1.34, 0.34); S.quadraticCurveTo(0.95, 0.56, 0.42, 0.62); S.lineTo(0.36, 0.34); S.lineTo(-0.56, 0.34); S.lineTo(-0.62, 0.7); S.quadraticCurveTo(-1.0, 0.76, -1.34, 0.66); S.quadraticCurveTo(-1.42, 0.4, -1.3, 0.2);
  const bg = new THREE.ExtrudeGeometry(S, { depth: W, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 14 }); bg.translate(0, 0, -W / 2); bg.rotateY(-Math.PI / 2); g.add(new THREE.Mesh(bg, m.body));
  for (const s of [-1, 1]) {
    const D = new THREE.Shape(); D.moveTo(-0.62, 0.18); D.lineTo(0.5, 0.18); D.lineTo(0.5, 0.6); D.quadraticCurveTo(0, 0.5, -0.62, 0.68); const dg = new THREE.ExtrudeGeometry(D, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 3 }); dg.rotateY(-Math.PI / 2); const d = new THREE.Mesh(dg, m.body); d.position.x = s * 0.58 + 0.04; g.add(d);
    ad(rbox6(0.05, 0.05, 1.5, 0.02), m.trim, s * 0.665, 0.2, 0); const a = ad(rbox6(0.12, 0.09, 0.3, 0.03), m.body, s * 0.72, 0.66, 0.3); a.rotation.y = s * 0.2;   // sill and mirror
    for (const z of [0.86, -0.86]) { const f = ad(new THREE.TorusGeometry(0.31, 0.055, 10, 28, Math.PI), m.body, s * 0.58, 0.29, z, { ry: Math.PI / 2 }); f.scale.set(1, 1, 2.2); }
    ad(rbox6(0.3, 0.05, 0.06, 0.02), m.head, s * 0.4, 0.42, 1.24, { rx: -0.5 }); ad(rbox6(0.42, 0.05, 0.04, 0.015), m.tail, s * 0.32, 0.56, -1.41); ad(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 14), m.rim, s * 0.24, 0.28, -1.4, { rx: Math.PI / 2 });
    ad(rbox6(0.05, 0.2, 0.18, 0.02), m.dark, s * 0.42, 0.79, -1.2);
  }
  ad(rbox6(1.36, 0.045, 0.26, 0.02), k === 1 ? m.trim : m.body, 0, 0.9, -1.24, { rx: 0.12 });   // wing
  if (!k) for (const s of [-1, 1]) { ad(rbox6(0.12, 0.012, 0.86, 0.005), m.trim, s * 0.13, 0.525, 0.87, { rx: 0.35 }); } else ad(rbox6(0.06, 0.014, 0.86, 0.005), m.trim, 0, 0.525, 0.87, { rx: 0.35 });
  const ws = ad(new THREE.PlaneGeometry(1.1, 0.34), new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.28, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), 0, 0.75, 0.36, { rx: -0.6 }); ws.renderOrder = 3; ad(rbox6(1.14, 0.03, 0.03, 0.01), m.trim, 0, 0.895, 0.265);
  ad(rbox6(0.9, 0.5, 0.14, 0.06), m.seat, 0, 0.62, -0.5, { rx: -0.15 }); const sw = ad(new THREE.TorusGeometry(0.15, 0.022, 10, 26), m.dark, 0, 0.68, 0.24, { rx: -0.5 }); sw.name = 'sw';
  const wh = g.userData.wheels; for (const s of [-1, 1]) for (const z of [0.86, -0.86]) { const w = new THREE.Group(); w.position.set(s * 0.6, 0.27, z); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.22, 28), m.tyre); t.rotation.z = Math.PI / 2; w.add(t); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.235, 24), m.dark); r.rotation.z = Math.PI / 2; w.add(r); for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(rbox6(0.245, 0.33, 0.045, 0.01), m.rim); sp.rotation.x = i * Math.PI / 5; w.add(sp); } w.userData.dyn = true; g.add(w); wh.push(w); }
  carGlow6(g, m); needs = true;
}
// put a player's character behind the wheel (k: 1 to 3, or 0 to get out)
function carRide6(av, k) {
  if (!av) return; const o = av.userData.car6; if (o) { av.remove(o.g); CARS.rides.delete(av); av.userData.car6 = null; if (av.userData.rig) rigSet(av, 'stand'); } if (!(k >= 1 && k <= 3)) return;
  const g = car6(k - 1); g.scale.setScalar(0.86); g.traverse(m => { m.castShadow = false; }); g.userData.dyn = true; av.add(g); av.userData.car6 = { g, k, x: av.position.x, z: av.position.z, sp: 0 }; if (av.userData.rig) rigSet(av, 'drive'); CARS.rides.add(av); needs = true;
}
function carParked6() { return !!(seated || bd || pkStand || (PK5.run && PK5.run.done == null)); }   // no cars at a table or on the Sky Run (that has to be run on foot)
function carRiding6() { return !!(me && me.userData.car6 && !carParked6()); }
function carsStep6(dt) {
  for (const av of CARS.rides) { if (!av.parent) { CARS.rides.delete(av); continue; } const c = av.userData.car6, mine = av === me, out = mine && carParked6(); if (out !== !!c.out) { c.out = out; c.g.visible = !out; if (av.userData.rig && av.userData.rig.state === (out ? 'drive' : 'stand')) rigSet(av, out ? 'stand' : 'drive'); }
    const p = av.position, dx = p.x - c.x, dz = p.z - c.z, f = dx * Math.sin(av.rotation.y) + dz * Math.cos(av.rotation.y); c.x = p.x; c.z = p.z; if (Math.abs(f) < 3) { for (const w of c.g.userData.wheels) w.rotation.x += f / (0.27 * 0.86 * (av.scale.x || 1)); if (Math.abs(f) > 0.001) needs = true; } }
}
function showroom6(L) {
  const g = ngGroup(L), { gold, light, ivory } = mats6(), dark = nero6(), S = CARS;
  P6(g, rbox6(9.8, 0.16, 5.0, 0.06), dark, 0, 0.08, -1.4); P6(g, new THREE.BoxGeometry(9.84, 0.03, 5.04), gold, 0, 0.05, -1.4);
  // a wall of light bars behind, a slim canopy, and the name
  P6(g, rbox6(9.4, 4.2, 0.14, 0.04), new THREE.MeshStandardMaterial({ color: 0x10131c, roughness: 0.5, metalness: 0.3 }), 0, 2.25, -3.75); for (let i = 0; i < 12; i++) P6(g, new THREE.BoxGeometry(0.05, 3.7, 0.04), light, (i - 5.5) * 0.79, 2.2, -3.66); P6(g, rbox6(9.8, 0.2, 2.4, 0.06), ivory, 0, 4.45, -2.7); P6(g, new THREE.BoxGeometry(9.82, 0.04, 2.44), gold, 0, 4.36, -2.7); title6(g, 'THE SHOWROOM', 5, 0, 5.15, -1.7);
  for (const s of [-1, 1]) { P6(g, new THREE.CylinderGeometry(0.09, 0.09, 4.3, 18), gold, s * 4.75, 2.2, -1.65); }
  carLoad6(); S.show = [0, 1, 2].map(i => { const x = (i - 1) * 3.08, z = -1.95; P6(g, new THREE.CylinderGeometry(1.46, 1.52, 0.62, 56), round6(), x, 0.46, z); P6(g, new THREE.TorusGeometry(1.47, 0.025, 8, 64), light, x, 0.76, z, { rx: Math.PI / 2 }); P6(g, new THREE.CylinderGeometry(1.41, 1.41, 0.02, 56), dark, x, 0.78, z);
    const c = car6(i), t = new THREE.Group(); t.position.set(x, 0.79, z); t.userData.dyn = true; t.add(c); g.add(t); for (const d of [-0.5, 0.5]) P6(g, new THREE.CylinderGeometry(0.14, 0.2, 0.12, 18), light, x + d, 4.3, z - 0.3); return { t, c, i, a: i * 2.1 }; });
  Object.assign(S, { g, pos: null }); g.userData.seats = []; for (const i of [-1, 0, 1]) { const w = new THREE.Vector3(i * 3.08, 0, -1.95).applyMatrix4(g.userData.P); solids.push({ x: w.x, z: w.z, r: 1.65, lvl: 0 }); }
  let last = 0; anim.push(t => { const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; carsStep6(dt); if (cam.position.distanceTo(S.pos || (S.pos = g.getWorldPosition(new THREE.Vector3()))) > 45) return; for (const q of S.show) { const b = S.buy && S.buy.k === q.i ? (now - S.buy.t0) / 1000 : 9; q.a += dt * (b < 2.5 ? 6 * (1 - b / 2.5) + 0.35 : 0.35); q.t.rotation.y = q.a; } needs = true; if (S.on) carSync6(); });
  return g;
}
function carDef6() { return { cells: [0, 1, 2].map(k => { const cx = (k - 1) * 1.0; return { key: CARS6[k][0], x0: cx - 0.44, x1: cx + 0.44, z0: 0.42, z1: 0.94, cx, cz: 0.81 }; }), y: 1.302, cap: 5, dealer: [0, 1.36, -0.5], cam: [[0, 4.6, 7.0], [0, 1.65, -1.2]], acts: cpLedge(1.36, 1.3), home: { y: 1.302, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.17 }) } }; }
function carOpen6(P, tb) { CARS.tray = desk6(P, tb, 3.2); CARS.on = true; CARS.sig = ''; }
function carClose6() { CARS.on = false; CARS.tray = null; }
function carBuy6(i) { CARS.buy = { k: i, t0: performance.now() }; const q = CARS.show[i]; if (q) { const p = new THREE.Vector3(); q.t.getWorldPosition(p); p.y += 1; burst(p, 90, ['#ffd257', '#fff3c4', '#ff4a5a', '#7dfcff'], 5, 2200, 3, 0.07); } needs = true; }
function carSync6() {
  const N = window.NG_CARS && window.NG_CARS(), T = CARS.tray; if (!N || !T) return; const sig = JSON.stringify(N); if (sig === CARS.sig) return; CARS.sig = sig;
  const c = T.c.getContext('2d'), W = T.c.width, H = T.c.height, u = 420; c.fillStyle = '#141a2e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let k = 0; k < 3; k++) { const x = W / 2 + (k - 1) * u, own = N.own[k], sel = N.sel === k; c.fillStyle = sel ? 'rgba(255,215,110,.22)' : 'rgba(0,0,0,.3)'; c.fillRect(x - 184, 50, 368, 220); c.lineWidth = sel ? 8 : 4; c.strokeStyle = ['#ff4a5a', '#e9bd55', '#8f7bff'][k]; c.strokeRect(x - 184, 50, 368, 220); c.fillStyle = '#ffe7b0'; c.font = '700 36px Cinzel, Georgia'; c.fillText(CARS6[k][1], x, 80); c.fillStyle = own ? '#5ff0a6' : '#fff'; c.font = '900 38px Inter, Arial'; c.fillText(own ? 'YOURS' : CARS6[k][2].toLocaleString('en-US'), x, 126, 350); }
  T.tex.needsUpdate = true; needs = true;
}
