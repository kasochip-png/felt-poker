/* =====================================================================================================
   FELT Speedway (go-karts): an outdoor kart circuit next to the casino, in its own 3D scene.
   Walk through the SPEEDWAY doors on the casino floor and the camera crosses over to the track: a 612 m
   circuit with a grandstand, a timing tower, a lap-record board, pit garages and tyre walls, in late-afternoon sun.
   You drive your own kart (your character sits in it). Bots follow the ideal line on a drive the server already
   timed (src/karts.js simDrive), so every screen shows the same race; other players' karts arrive as positions.
   The menus and the network live in src/kart-ui.js (window.KTUI); this file is the world, the kart and the camera.
   ===================================================================================================== */
const KTR = window.FELT_KARTS;
let KT3 = null, KT_GHOST = null;   // { scene, on, ... } once the speedway has been built
function ktCanvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return { cv, c: cv.getContext('2d'), tex }; }
const ktFmt = ms => KTR.fmtTime(ms);

/* ---------------- the kart ---------------- */
const KT_GEO = {};
function ktGeo() {
  if (KT_GEO.tray) return KT_GEO;
  KT_GEO.tray = new RoundedBoxGeometry(1.25, 0.09, 2.0, 2, 0.04);
  KT_GEO.pod = new RoundedBoxGeometry(0.26, 0.22, 0.95, 3, 0.08);
  KT_GEO.nose = new RoundedBoxGeometry(1.0, 0.24, 0.42, 3, 0.1);
  KT_GEO.fairing = new RoundedBoxGeometry(0.62, 0.3, 0.5, 3, 0.12);
  KT_GEO.bumper = new THREE.CylinderGeometry(0.035, 0.035, 1.25, 8);
  KT_GEO.seat = new RoundedBoxGeometry(0.5, 0.48, 0.5, 3, 0.12);
  if (lite) { KT_GEO.tyreF = new THREE.CylinderGeometry(0.21, 0.21, 0.2, 20); KT_GEO.tyreF.rotateZ(Math.PI / 2); } else { KT_GEO.tyreF = ktTyreGeo(0.21, 0.2); KT_GEO.rimF = ktRimGeo(0.13, 0.2); }
  if (lite) { KT_GEO.tyreR = new THREE.CylinderGeometry(0.25, 0.25, 0.3, 20); KT_GEO.tyreR.rotateZ(Math.PI / 2); } else { KT_GEO.tyreR = ktTyreGeo(0.25, 0.3); KT_GEO.rimR = ktRimGeo(0.155, 0.3); }
  KT_GEO.rim = new THREE.CylinderGeometry(0.13, 0.13, 0.205, 12); KT_GEO.rim.rotateZ(Math.PI / 2);
  KT_GEO.wheel = new THREE.TorusGeometry(0.15, 0.025, 8, 20);
  KT_GEO.col = new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6);
  KT_GEO.engine = new RoundedBoxGeometry(0.34, 0.3, 0.3, 2, 0.05);
  KT_GEO.pipe = new THREE.CylinderGeometry(0.045, 0.06, 0.5, 10);
  KT_GEO.plate = new THREE.PlaneGeometry(0.42, 0.3);
  KT_GEO.helmet = new THREE.SphereGeometry(0.2, 20, 14);
  KT_GEO.shadow = new THREE.PlaneGeometry(1.6, 2.4);
  return KT_GEO;
}
const KT_MAT = {};
function ktMat(k, make) { return KT_MAT[k] || (KT_MAT[k] = make()); }
function ktNumberTex(n, col) { const t = canvasTex(128, 96, (g, w, h) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 10); g.fillStyle = '#111'; g.font = '900 66px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, h / 2 + 6); }); return t; }
// a kart in `col` with an optional driver (a casino avatar) and race number
function ktKart(col, look, num, seed) {
  const G = ktGeo(), root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const paint = ktMat('paint' + col, () => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.28, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.15 }));
  const chrome = ktMat('chrome', () => new THREE.MeshStandardMaterial({ color: 0xc9ced6, roughness: 0.22, metalness: 1 }));
  const dark = ktMat('dark', () => new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.6, metalness: 0.3 }));
  const rubber = ktMat('rubber', () => new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.92 }));
  const rimM = ktMat('rim', () => new THREE.MeshStandardMaterial({ color: 0xd8dbe0, roughness: 0.3, metalness: 0.85 }));
  const m = (geo, mat, x, y, z, rx, ry, rz) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); body.add(o); return o; };
  m(G.tray, dark, 0, 0.16, 0);
  for (const sx of [-1, 1]) m(G.pod, paint, sx * 0.64, 0.26, -0.05);
  m(G.nose, paint, 0, 0.27, 1.08, 0.12);
  m(G.fairing, paint, 0, 0.36, 0.62, -0.35);
  m(G.bumper, chrome, 0, 0.2, -1.12, 0, 0, Math.PI / 2);
  m(KT_GEO.rear || (KT_GEO.rear = new RoundedBoxGeometry(1.3, 0.2, 0.22, 3, 0.08)), paint, 0, 0.28, -1.2);
  m(G.seat, dark, 0, 0.42, -0.36, -0.15);
  m(G.engine, ktMat('eng', () => new THREE.MeshStandardMaterial({ color: 0x8a8f98, roughness: 0.45, metalness: 0.8 })), 0.42, 0.36, -0.78);
  m(G.pipe, chrome, 0.62, 0.34, -1.02, Math.PI / 2 - 0.2);
  // steering column and wheel
  m(G.col, dark, 0, 0.46, 0.38, -0.9);
  const wheel = new THREE.Mesh(G.wheel, dark); wheel.position.set(0, 0.62, 0.22); wheel.rotation.x = -0.95; body.add(wheel);
  // race number on the nose
  if (num != null) { const pl = new THREE.Mesh(G.plate, new THREE.MeshBasicMaterial({ map: ktNumberTex(num, col) })); pl.position.set(0, 0.42, 1.25); pl.rotation.x = -0.55; body.add(pl); }
  // wheels: front ones steer
  const wheels = [];
  for (const [x, z, front] of [[-0.66, 0.78, 1], [0.66, 0.78, 1], [-0.7, -0.72, 0], [0.7, -0.72, 0]]) {
    const hub = new THREE.Group(); hub.position.set(x, front ? 0.21 : 0.25, z); root.add(hub);
    const spin = new THREE.Group(); hub.add(spin);
    spin.add(new THREE.Mesh(front ? G.tyreF : G.tyreR, rubber)); const rim = new THREE.Mesh((front ? G.rimF : G.rimR) || G.rim, rimM); spin.add(rim);
    wheels.push({ hub, spin, front, r: front ? 0.21 : 0.25 });
  }
  // a soft contact shadow (cheap; real shadows come from the sun on good machines)
  const sh = new THREE.Mesh(G.shadow, ktMat('ksh', () => new THREE.MeshBasicMaterial({ map: canvasTex(64, 96, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, h / 2); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false })));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; root.add(sh);
  // the driver: your casino character, sitting low with hands on the wheel
  let drv = null;
  if (typeof avatar === 'function') {
    try {
      drv = avatar(look || null, { seed: seed || col }); drv.scale.setScalar(0.62); drv.position.set(0, 0.05, -0.32); body.add(drv);
      if (typeof rigState === 'function') rigState(drv, 'sit');
    } catch (e) { drv = null; }
  }
  root.traverse(o => { if (o.isMesh && o !== sh) { o.castShadow = !lite; } });
  root.userData.kart = { body, wheels, wheel, drv, col, roll: 0, spinA: 0 };
  return root;
}
// pose the kart each frame: steering, wheel spin, body roll and pitch, a little engine shake
function ktPose(k, steer, v, dt, lean, pitch) {
  const u = k.userData.kart; if (!u) return;
  u.spinA += v * dt; for (const w of u.wheels) { w.spin.rotation.x = u.spinA / w.r; if (w.front) w.hub.rotation.y = steer * 0.42; }
  u.wheel.rotation.z = -steer * 1.4;
  u.body.rotation.z += ((lean || 0) - u.body.rotation.z) * Math.min(1, dt * 8);
  u.body.rotation.x += ((pitch || 0) - u.body.rotation.x) * Math.min(1, dt * 6);
  u.body.position.y = Math.abs(v) > 0.3 ? Math.sin(performance.now() * 0.09) * 0.006 : Math.sin(performance.now() * 0.05) * 0.003;
  if (u.drv && u.drv.userData.rig) { const r = u.drv.userData.rig; if (r.arms) { const a = steer * 0.35; r.arms[0].sh.rotation.z = -0.15 - a; r.arms[1].sh.rotation.z = 0.15 - a; } }
}

/* ---------------- the venue ---------------- */
function ktBuild() {
  const S = new THREE.Scene(), TR = KTR.TR, W = KTR.W, N = TR.N;
  S.background = new THREE.Color(0x9fc6ea); S.fog = new THREE.Fog(0xc8dcef, 180, 520);
  const K = { scene: S, on: false, karts: new Map(), bots: [], dyn: [], lights: null };
  // light: warm low sun + sky fill
  const hemi = lite ? new THREE.HemisphereLight(0xdcecff, 0x5b6b3a, 1.15) : new THREE.HemisphereLight(0xcfe0ff, 0x8a7a4a, 0.35); S.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.6); sun.position.set(-80, 120, 60); if (!lite) { sun.color.set(0xffd9a3); sun.intensity = 4.2; K.sunDisk = ktSky6(S); } S.add(sun, sun.target);
  if (!lite) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = c.bottom = -45; c.right = c.top = 45; c.near = 20; c.far = 320; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; }
  K.sun = sun;
  // sky dome with a soft gradient and a sun glow
  if (lite) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: canvasTex(64, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f6fbf'); gr.addColorStop(0.35, '#6aa6e0'); gr.addColorStop(0.5, '#cfe2f2'); gr.addColorStop(0.52, '#e9e1cf'); gr.addColorStop(1, '#a9b48a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
  S.add(sky);
  // far desert mountains and the city skyline on a ring
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(480, 480, 120, 64, 1, true), new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, fog: false, depthWrite: false, map: canvasTex(4096, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // mountains
    for (const [col, amp, base, f] of [['#b7a7b8', 70, 150, 0.0021], ['#9c8a92', 55, 175, 0.0037], ['#7d7067', 34, 205, 0.006]]) {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, base - Math.abs(Math.sin(x * f) * amp + Math.sin(x * f * 2.7 + 1) * amp * 0.35)); g.lineTo(w, h); g.fill(); }
    // a city: towers on one side (the Strip)
    for (let i = 0; i < 70; i++) { const x = 2500 + i * 14 + Math.random() * 6, bw = 8 + Math.random() * 14, bh = 30 + Math.random() * 90 * (1 - Math.abs(i - 35) / 45); g.fillStyle = i % 3 ? '#8a90a6' : '#9aa2b8'; g.fillRect(x, 215 - bh, bw, bh); }
    g.fillStyle = '#6f7a4d'; g.fillRect(0, 214, w, h - 214);
  }) }));
  ring.position.y = 40; S.add(ring);
  }
  // ground: mown grass stripes
  const grassT = lite && canvasTex(512, 512, (g, w, h) => { for (let y = 0; y < h; y += 64) { g.fillStyle = (y / 64) % 2 ? '#5c8c39' : '#67983f'; g.fillRect(0, y, w, 64); } for (let i = 0; i < 6000; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '30,50,10' : '170,200,110') + ',' + Math.random() * 0.18 + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 3); } }, [60, 60]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200, 40, 40), lite ? new THREE.MeshStandardMaterial({ map: grassT, roughness: 0.95 }) : ktGrass6()); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.material.polygonOffset = true; ground.material.polygonOffsetFactor = 1; ground.material.polygonOffsetUnits = 8; ground.receiveShadow = !lite; S.add(ground);   // a little under the road, so the two never fight for the same dots
  // the tarmac: a ribbon with the length along v
  const asphaltT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3b3e44'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const c = Math.random() < 0.5 ? 20 : 120; g.fillStyle = 'rgba(' + c + ',' + c + ',' + c + ',' + Math.random() * 0.25 + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(6, 0, 7, h); g.fillRect(w - 13, 0, 7, h);   // white edge lines
    g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(w * 0.3, 0, w * 0.4, h); });   // the darker racing line
  asphaltT.wrapS = asphaltT.wrapT = THREE.RepeatWrapping;
  const strip = (off0, off1, y, mat, vScale) => {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const k = i % N, lx = TR.TZ[k], lz = -TR.TX[k]; for (const [o, u] of [[off0, 0], [off1, 1]]) { pos.push(TR.X[k] + lx * o, y, TR.Z[k] + lz * o); uv.push(u, i * TR.ds * vScale); } if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    mat.side = THREE.DoubleSide; const o = new THREE.Mesh(geo, mat); o.receiveShadow = !lite; S.add(o); return o;
  };
  // (the left edge is +offset: ribbons run from left (+) to right (-) so their faces point up)
  strip(W / 2, -W / 2, 0.02, lite ? new THREE.MeshStandardMaterial({ map: asphaltT, roughness: 0.88 }) : ktTarmac6(), lite ? 1 / 14 : 1 / 22);
  // kerbs: red / white on both edges
  const kerbT = canvasTex(32, 128, (g, w, h) => { g.fillStyle = '#d6262b'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#f5f5f5'; g.fillRect(0, h / 2, w, h / 2); }); kerbT.wrapS = kerbT.wrapT = THREE.RepeatWrapping;
  const kerbM = new THREE.MeshStandardMaterial({ map: kerbT, roughness: 0.6 });
  strip(W / 2 + 1.1, W / 2, 0.04, kerbM, 1 / 3); strip(-W / 2, -W / 2 - 1.1, 0.04, kerbM, 1 / 3);
  // a gravel band just outside the kerbs
  const gravT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c9b48b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '90,70,40' : '255,245,220') + ',' + Math.random() * 0.35 + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }); gravT.wrapS = gravT.wrapT = THREE.RepeatWrapping;
  const gravM = new THREE.MeshStandardMaterial({ map: gravT, roughness: 1 });
  for (let i = 0; i < N; i += 1) {} // (kept simple: gravel only where the corners are tight, below)
  // tyre wall / concrete barrier along the outside of the run-off on both sides, with sponsor boards
  const WB = W / 2 + KTR.RUNOFF;
  const wallT = canvasTex(2048, 96, (g, w, h) => { const words = ['FELT SPEEDWAY', 'BLAST OFF', 'GRAND WHEEL', 'FELT BANK', 'CHESS LOUNGE', 'HIGH LIMIT'], q = w / 6; for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#0c2340' : '#a8121a'; g.fillRect(i * q, 0, q, h); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(i * q, 0, q, 5); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(i * q, h - 9, q, 9); g.fillStyle = '#e2b552'; g.fillRect(i * q, 0, 5, h); g.fillStyle = '#fff'; g.font = '900 46px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(words[i], i * q + q / 2 + 2, h / 2 + 1, q - 56); } });
  wallT.generateMipmaps = true; wallT.minFilter = THREE.LinearMipmapLinearFilter; wallT.anisotropy = 16;
  wallT.wrapS = THREE.RepeatWrapping;
  const wall = (side) => {
    const pos = [], uv = [], idx = [], o = side * WB, H = 0.95;
    for (let i = 0; i <= N; i++) { const k = i % N, lx = TR.TZ[k], lz = -TR.TX[k], x = TR.X[k] + lx * o, z = TR.Z[k] + lz * o; pos.push(x, 0, z, x, H, z); const wu = side * i * TR.ds / 60; uv.push(wu, 0, wu, 1); if (i < N) { const a = i * 2; if (side > 0) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.55, side: THREE.BackSide })); mesh.castShadow = !lite; mesh.receiveShadow = !lite; S.add(mesh); S.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.8 })));   // the back of the boards is plain, so no name reads backwards
    // a white cap on top
    const cpos = []; const cidx = [];
    for (let i = 0; i <= N; i++) { const k = i % N, lx = TR.TZ[k], lz = -TR.TX[k]; for (const d of [-0.2, 0.2]) cpos.push(TR.X[k] + lx * (o + d), H, TR.Z[k] + lz * (o + d)); if (i < N) { const a = i * 2; cidx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cpos, 3)); cg.setIndex(cidx); cg.computeVertexNormals();
    S.add(new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5, side: THREE.DoubleSide })));
  };
  wall(1); wall(-1);
  // tyre stacks and gravel traps on the outside of the tight corners
  const tyreG = new THREE.TorusGeometry(0.36, 0.17, lite ? 8 : 12, lite ? 14 : 24); tyreG.rotateX(Math.PI / 2);
  const tyrePts = [];
  for (let i = 0; i < N; i += 2) { const k = TR.K[i]; if (Math.abs(k) < 0.03) continue; const side = k > 0 ? -1 : 1, lx = TR.TZ[i], lz = -TR.TX[i], o = side * (WB - 0.6); tyrePts.push([TR.X[i] + lx * o, TR.Z[i] + lz * o]); }
  const tyres = new THREE.InstancedMesh(tyreG, new THREE.MeshStandardMaterial({ color: lite ? 0x18191c : 0xffffff, roughness: lite ? 0.9 : 0.6 }), tyrePts.length * 3);
  const mt = new THREE.Matrix4(); let ti = 0; for (const [x, z] of tyrePts) for (let h = 0; h < 3; h++) { mt.makeTranslation(x, 0.17 + h * 0.32, z); if (!lite) tyres.setColorAt(ti, new THREE.Color(h === 1 ? 0xe9e6de : (ti / 3 | 0) % 6 < 3 ? 0xb3161c : 0x1c1d20)); tyres.setMatrixAt(ti++, mt); }
  tyres.castShadow = !lite; S.add(tyres);
  // gravel traps: the outside of every tight corner
  for (const side of [1, -1]) {
    const pos = [], idx = []; let n = 0;
    for (let i = 0; i <= N; i++) { const k = i % N, c = TR.K[k], use = Math.abs(c) > 0.025 && (c > 0 ? -1 : 1) === side, lx = TR.TZ[k], lz = -TR.TX[k];
      const o0 = side * (W / 2 + 1.1), o1 = side * (use ? WB - 1.2 : W / 2 + 1.1); pos.push(TR.X[k] + lx * o0, 0.025, TR.Z[k] + lz * o0, TR.X[k] + lx * o1, 0.025, TR.Z[k] + lz * o1); if (i < N) { const a = i * 2; if (side > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } n++; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const uv = []; for (let i = 0; i < pos.length / 3; i++) uv.push(pos[i * 3] / 6, pos[i * 3 + 2] / 6); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const g = new THREE.Mesh(geo, gravM); g.receiveShadow = !lite; S.add(g);
  }
  // start / finish: checkered line, painted grid boxes, the gantry with the start lights
  const at0 = KTR.at(0, 0), h0 = at0.h;
  const chk = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.6), new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasTex(256, 32, (g, w, h) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#f4f4f4'; g.fillRect(x * 16, y * 16, 16, 16); } }) }));
  chk.rotation.set(-Math.PI / 2, 0, h0 + Math.PI / 2); chk.position.set(at0.x, 0.035, at0.z); S.add(chk);
  const boxM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  for (let k = 0; k < KTR.RACE.MAX_KARTS; k++) { const g = KTR.gridSlot(k), p = KTR.at(g.s, g.off), b = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.18), boxM); b.rotation.set(-Math.PI / 2, 0, p.h + Math.PI / 2); const f = KTR.at(g.s + 1.4, g.off); b.position.set(f.x, 0.04, f.z); S.add(b);
    for (const sx of [-1, 1]) { const s2 = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 1.0), boxM); const q = KTR.at(g.s + 0.9, g.off + sx); s2.rotation.set(-Math.PI / 2, 0, p.h); s2.position.set(q.x, 0.04, q.z); S.add(s2); } }
  const gantry = new THREE.Group(); gantry.position.set(at0.x, 0, at0.z); gantry.rotation.y = h0; S.add(gantry);
  const steel = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.4, metalness: 0.7 });
  if (lite) { for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.4, 0.5), steel); p.position.set(sx * (W / 2 + 1.6), 3.2, 0); gantry.add(p); } }
  else { const al = ktMat('truss', () => new THREE.MeshStandardMaterial({ color: 0xd5d9de, roughness: 0.32, metalness: 1 })), pg = ktTruss(6.9, 0.6, 9), foot = new RoundedBoxGeometry(1.1, 0.5, 1.1, 2, 0.08), conc6 = new THREE.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 0.85 }), bg = ktTruss(W + 3.8, 0.6, 18); bg.rotateZ(Math.PI / 2); bg.translate((W + 3.8) / 2, 6.6, 0.12);
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(pg, al), f = new THREE.Mesh(foot, conc6); p.position.set(sx * (W / 2 + 1.6), 0, 0.12); f.position.set(sx * (W / 2 + 1.6), 0.25, 0.12); p.castShadow = f.castShadow = f.receiveShadow = true; gantry.add(p, f); } const q = new THREE.Mesh(bg, al); q.castShadow = true; gantry.add(q); }
  const beam = new THREE.Mesh(lite ? new THREE.BoxGeometry(W + 3.7, 1.2, 0.6) : new RoundedBoxGeometry(W + 3.7, 1.2, 0.3, 2, 0.06), steel); beam.position.set(0, 6.2, lite ? 0 : -0.15); gantry.add(beam);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(W + 3.5, 1.0), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 72, (g, w, h) => { g.fillStyle = '#0d1320'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd24a'; g.font = '900 46px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FELT SPEEDWAY  ·  START / FINISH', w / 2, h / 2 + 2); }) }));
  banner.position.set(0, 6.2, -0.31); banner.rotation.y = Math.PI; gantry.add(banner);
  // five pairs of start lights facing the grid
  const lampOff = new THREE.MeshStandardMaterial({ color: 0x2a0606, roughness: 0.3 }), lampRed = new THREE.MeshBasicMaterial({ color: 0xff2a1a, toneMapped: false }), lampGreen = new THREE.MeshBasicMaterial({ color: 0x2bff6a, toneMapped: false });
  K.lamps = [];
  for (let i = 0; i < 5; i++) { const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.1, 0.3), steel); box.position.set((i - 2) * 0.85, 4.95, -0.2); gantry.add(box); const pair = []; for (const y of [5.18, 4.72]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.17, 18), lampOff); l.position.set((i - 2) * 0.85, y, -0.36); l.rotation.y = Math.PI; gantry.add(l); pair.push(l); } K.lamps.push(pair); }
  K.lampMats = { off: lampOff, red: lampRed, green: lampGreen };
  // grandstand on the outside of the front straight
  const gs = new THREE.Group(); S.add(gs);
  const standAt = KTR.at(SR6.on ? 53 : 20, -(WB + 2)), sh = standAt.h; gs.position.set(standAt.x, 0, standAt.z); gs.rotation.y = sh - Math.PI / 2;   // local +z points away from the track
  const conc = new THREE.MeshStandardMaterial({ color: 0xbfc3c9, roughness: 0.8 }), seatCols = [0xb3121a, 0x0c2340, 0xe9bd55];
  for (let r = 0; r < 9; r++) { const st = new THREE.Mesh(new THREE.BoxGeometry(70, 0.6, 1.3), conc); st.position.set(0, 0.3 + r * 0.6, 1.2 + r * 1.3); st.receiveShadow = !lite; st.castShadow = !lite; gs.add(st); }
  if (!lite) {   // a moulded seat at every place, in blocks of colour
    const sg = ktMerge([(() => { const q = new RoundedBoxGeometry(0.46, 0.07, 0.42, 2, 0.03); q.translate(0, 0.32, 0); return q; })(), (() => { const q = new RoundedBoxGeometry(0.46, 0.42, 0.06, 2, 0.03); q.rotateX(0.18); q.translate(0, 0.55, 0.24); return q; })()]), per = 112, seats = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({ roughness: 0.42 }), 9 * per), m = new THREE.Matrix4(), c = new THREE.Color(); let n = 0;
    for (let r = 0; r < 9; r++) for (let i = 0; i < per; i++) { const x = -34 + i * (68 / (per - 1)); if (Math.abs(((x + 34) % 17) - 0.3) < 0.75) continue; m.makeTranslation(x, 0.6 + r * 0.6, 1.25 + r * 1.3); seats.setMatrixAt(n, m); seats.setColorAt(n++, c.set(seatCols[(Math.floor((x + 34) / 17) + (r > 4 ? 1 : 0)) % 3])); } seats.count = n; seats.receiveShadow = true; gs.add(seats);
    const rail = new THREE.Mesh(ktMerge([0.55, 1.0].map(y => { const q = new THREE.CylinderGeometry(0.03, 0.03, 70, 8); q.rotateZ(Math.PI / 2); q.translate(0, y, 0.45); return q; }).concat([...Array(29)].map((_, i) => { const q = new THREE.CylinderGeometry(0.03, 0.03, 1, 8); q.translate(-35 + i * 2.5, 0.5, 0.45); return q; }))), ktMat('truss', () => new THREE.MeshStandardMaterial({ color: 0xd5d9de, roughness: 0.32, metalness: 1 }))); rail.castShadow = true; gs.add(rail);
  }
  const back = new THREE.Mesh(new THREE.BoxGeometry(70, 7, 0.4), conc); back.position.set(0, 3.5, 13.4); gs.add(back);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(72, 0.3, 14), new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.4, metalness: 0.2 })); roof.position.set(0, 9.2, 7.2); roof.rotation.x = -0.06; roof.castShadow = !lite; gs.add(roof);
  for (let i = -3; i <= 3; i++) { const c = new THREE.Mesh(lite ? new THREE.CylinderGeometry(0.18, 0.18, 9.2, 8) : new THREE.CylinderGeometry(0.16, 0.2, 9.2, 20), steel); c.position.set(i * 11, 4.6, 13.2); gs.add(c); if (!lite) { const b = new THREE.Mesh(ktTruss(12.6, 0.42, 9), steel); b.position.set(i * 11, 8.95, 13.4); b.rotation.x = -Math.PI / 2 - 0.06; b.castShadow = true; gs.add(b); } }
  const fascia = new THREE.Mesh(new THREE.PlaneGeometry(72, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(2048, 36, (g, w, h) => { g.fillStyle = '#0c2340'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd24a'; g.font = '800 26px Inter, Arial'; g.textBaseline = 'middle'; for (let x = 10; x < w; x += 340) g.fillText('FELT SPEEDWAY  ★', x, h / 2 + 1); }) }));
  fascia.position.set(0, 9.0, 0.2); fascia.rotation.y = Math.PI; gs.add(fascia);
  // the crowd: little instanced fans in the stands who bob about
  const fanG = new THREE.CapsuleGeometry(0.22, 0.35, 3, 8), fanN = lite ? 260 : 520;
  const fans = new THREE.InstancedMesh(fanG, new THREE.MeshStandardMaterial({ roughness: 0.7 }), fanN); const fc = new THREE.Color(); const fanBase = [];
  for (let i = 0; i < fanN; i++) { const r = i % 9, x = -33 + Math.random() * 66; fanBase.push([x, 0.9 + r * 0.6 + 0.35, 1.2 + r * 1.3, Math.random() * 6]); fc.setHSL(Math.random(), 0.6, 0.35 + Math.random() * 0.3); fans.setColorAt(i, fc); }
  if (!lite) {   // people, not pills: shoulders, a head and hair
    fans.geometry = ktMerge([(() => { const q = new THREE.CapsuleGeometry(0.17, 0.26, 5, 12); q.scale(1.18, 1, 0.8); return ktTint(q, 0xffffff); })(), ...[-1, 1].map(s => { const q = new THREE.CapsuleGeometry(0.055, 0.3, 4, 8); q.rotateZ(s * 0.35); q.translate(s * 0.25, 0, -0.06); return ktTint(q, 0xffffff); })]); fans.material.vertexColors = true;
    const hg = ktMerge([(() => { const q = new THREE.SphereGeometry(0.125, 16, 12); q.scale(0.92, 1.08, 1); q.translate(0, 0.45, 0); return ktTint(q, 0xffffff); })(), (() => { const q = new THREE.SphereGeometry(0.135, 16, 8, 0, Math.PI * 2, 0, 1.7); q.rotateX(0.5); q.translate(0, 0.47, 0.012); return ktTint(q, 0x3a2a20); })()]), heads = new THREE.InstancedMesh(hg, new THREE.MeshStandardMaterial({ roughness: 0.6, vertexColors: true }), fanN), sk = [0xf0c8a4, 0xd9a273, 0xa86e45, 0x74482c, 0xf6d7bd]; for (let i = 0; i < fanN; i++) heads.setColorAt(i, fc.set(sk[(i * 7) % 5])); heads.instanceMatrix = fans.instanceMatrix; gs.add(heads);
  }
  gs.add(fans); K.fans = { m: fans, base: fanBase, mt: new THREE.Matrix4() };
  // the pit building on the inside of the straight, with garages and the timing tower
  const pitAt = KTR.at(-28, WB + 10), pb = new THREE.Group(); pb.position.set(pitAt.x, 0, pitAt.z); pb.rotation.y = pitAt.h + Math.PI / 2; S.add(pb);
  const wallW = new THREE.MeshStandardMaterial({ color: 0xeef0f3, roughness: 0.6 }), glass = new THREE.MeshPhysicalMaterial({ color: 0x1d2a3a, roughness: 0.08, metalness: 0.2, clearcoat: 1 });
  const bld = new THREE.Mesh(new THREE.BoxGeometry(46, 5.5, 10), wallW); bld.position.set(0, 2.75, 5); bld.castShadow = bld.receiveShadow = !lite; if (lite) pb.add(bld); else ktGarages6(pb, wallW);
  const top2 = new THREE.Mesh(new THREE.BoxGeometry(46, 3, 8), glass); top2.position.set(0, 7, 5.5); pb.add(top2);
  for (let i = 0; i < 6; i++) { if (lite) { const door = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.5 })); door.position.set(-18.5 + i * 7.4, 2.1, -0.02); door.rotation.y = Math.PI; pb.add(door); }
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.7), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 128, (g, w, h) => { g.scale(2, 2); w /= 2; h /= 2; g.fillStyle = KTR.RACE.COLORS[i]; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 34px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GARAGE ' + (i + 1), w / 2, h / 2 + 2); }) })); nm.position.set(-18.5 + i * 7.4, 4.6, -0.03); nm.rotation.y = Math.PI; pb.add(nm); }
  K.pit = pb;
  // timing tower: live order during a race (a canvas the race paints)
  K.tower = ktCanvas(256, 640);
  const tw = new THREE.Group(), twAt = KTR.at(6, WB + 3); tw.position.set(twAt.x, 0, twAt.z); tw.rotation.y = twAt.h + Math.PI / 2; S.add(tw);
  const tpost = new THREE.Mesh(new THREE.BoxGeometry(2.6, 13, 1.2), steel); tpost.position.y = 6.5; tw.add(tpost);
  const tface = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 6), new THREE.MeshBasicMaterial({ map: K.tower.tex, toneMapped: false })); tface.position.set(0, 9.4, -0.62); tface.rotation.y = Math.PI; tw.add(tface);
  // lap record board by the garages
  K.board = ktCanvas(1024, 512);
  const bdAt = KTR.at(-62, WB + 4), bdG = new THREE.Group(); bdG.position.set(bdAt.x, 0, bdAt.z); bdG.rotation.y = bdAt.h + Math.PI / 2; S.add(bdG);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7, 0.4), steel); p.position.set(sx * 5.6, 3.5, 0); bdG.add(p); }
  const bface = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), new THREE.MeshBasicMaterial({ map: K.board.tex, toneMapped: false })); bface.position.set(0, 5.2, -0.25); bface.rotation.y = Math.PI; bdG.add(bface);
  // trees and light towers around the site
  const trunkG = new THREE.CylinderGeometry(0.22, 0.3, 2.4, 6), crownG = new THREE.ConeGeometry(2.2, 6, 8);
  const trees = []; for (let i = 0; i < 260; i++) { const a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 190, x = Math.cos(a) * r, z = Math.sin(a) * r; const n = KTR.nearest(x, z); if (n.d < WB + 8) continue; if (Math.abs(x - pitAt.x) < 32 && Math.abs(z - pitAt.z) < 22) continue; trees.push([x, z, 0.7 + Math.random() * 0.8]); }
  // a few inside the infield too
  for (const [x, z] of [[-40, 5], [-55, -5], [20, 10], [35, 15], [60, 20], [70, 0], [-75, 0], [-30, -10], [5, -40], [20, -50]]) { if (KTR.nearest(x, z).d > WB + 4) trees.push([x, z, 0.9]); }
  if (SR6.on) for (let i = trees.length; i--;) { const X = KTW.x - trees[i][1], Z = KTW.z + trees[i][0]; if (X < SR6.x1 + 9 && X > 30 && Z > -45 && Z < 165) trees.splice(i, 1); }   // nor through the casino
  { const c = Math.cos(gs.rotation.y), q = Math.sin(gs.rotation.y); for (let i = trees.length; i--;) { const dx = trees[i][0] - gs.position.x, dz = trees[i][1] - gs.position.z, lx = dx * c - dz * q, lz = dx * q + dz * c; if (Math.abs(lx) < 40 && lz > -5 && lz < 18) trees.splice(i, 1); } }   // no trees growing through the seats
  if (!lite) ktTrees6(S, trees); else {
  const trunks = new THREE.InstancedMesh(trunkG, new THREE.MeshStandardMaterial({ color: 0x5a3d22, roughness: 0.9 }), trees.length), crowns = new THREE.InstancedMesh(crownG, new THREE.MeshStandardMaterial({ color: 0x2f5a2a, roughness: 0.85 }), trees.length);
  trees.forEach(([x, z, s], i) => { mt.compose(new THREE.Vector3(x, 1.2 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); trunks.setMatrixAt(i, mt); mt.compose(new THREE.Vector3(x, 5 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); crowns.setMatrixAt(i, mt); fc.setHSL(0.27 + Math.random() * 0.08, 0.45, 0.22 + Math.random() * 0.1); crowns.setColorAt(i, fc); });
  S.add(trunks, crowns); }
  // the doors back to the casino: a glass pavilion behind the garages
  const back2 = KTR.at(-28, WB + 26); K.exitAt = back2;
  // corner name boards
  for (const [s, name] of [[SR6.on ? 98 : 70, 'TURN 1 · THE SWEEPER'], [235, 'THE CHICANE'], [330, 'THE HAIRPIN'], [430, 'THE ESSES'], [540, 'THE LONG LEFT']]) {
    const p = KTR.at(s, -(WB + 1.5)); const sg = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(512, 88, (g, w, h) => { g.fillStyle = '#0d1320'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd24a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#fff'; g.font = '900 38px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, h / 2 + 2); }), side: THREE.DoubleSide }));
    sg.position.set(p.x, 2.2, p.z); sg.rotation.y = p.h + Math.PI / 2; S.add(sg);
  }
  K.parked = [];
  return K;
}

/* ---------------- tyre smoke and dust ---------------- */
function ktPuffs() {
  if (KT3.puffs) return KT3.puffs;
  const tex = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const list = []; for (let i = 0; i < (lite ? 24 : 48); i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; KT3.scene.add(sp); list.push({ sp, life: 0 }); }
  return (KT3.puffs = { list, i: 0 });
}
function ktPuff(x, z, col, size) { const P = ktPuffs(), p = P.list[P.i++ % P.list.length]; p.sp.position.set(x, 0.3, z); p.sp.material.color.set(col); p.sp.visible = true; p.life = 1; p.size = size || 1; p.vy = 0.6 + Math.random() * 0.5; }
function ktPuffStep(dt) { if (!KT3.puffs) return; for (const p of KT3.puffs.list) { if (p.life <= 0) continue; p.life -= dt * 0.9; p.sp.position.y += p.vy * dt; const s = p.size * (0.6 + (1 - p.life) * 2.2); p.sp.scale.set(s, s, s); p.sp.material.opacity = Math.max(0, p.life) * 0.5; if (p.life <= 0) p.sp.visible = false; } }

/* ---------------- painting the boards ---------------- */
function ktPaintBoard(top, me) {
  if (!KT3) return; const { c, cv, tex } = KT3.board, W = cv.width, H = cv.height;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#101a2e'); g.addColorStop(1, '#05080f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#ffd24a'; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12);
  c.fillStyle = '#ffd24a'; c.font = '900 50px Inter, Arial'; c.textAlign = 'center'; c.fillText('LAP RECORDS', W / 2, 64);
  c.font = '700 22px Inter, Arial'; c.fillStyle = '#9fb3d1'; c.fillText('FELT SPEEDWAY · 612 m · fastest lap per driver', W / 2, 96);
  c.textAlign = 'left'; c.font = '800 32px Inter, Arial';
  (top || []).slice(0, 8).forEach((r, i) => { const y = 148 + i * 44; c.fillStyle = i === 0 ? '#ffd24a' : '#fff'; c.fillText((i + 1) + '.', 60, y); c.fillText(String(r.name).slice(0, 18), 120, y); c.textAlign = 'right'; c.fillText(ktFmt(r.ms), W - 60, y); c.textAlign = 'left'; });
  if (!top || !top.length) { c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('No laps yet. Set the first record!', W / 2, 260); }
  tex.needsUpdate = true;
}
function ktPaintTower(rows) {
  if (!KT3) return; const { c, cv, tex } = KT3.tower, W = cv.width, H = cv.height;
  c.fillStyle = '#05080f'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd24a'; c.font = '900 30px Inter, Arial'; c.textAlign = 'center'; c.fillText('FELT', W / 2, 40);
  c.font = '800 26px Inter, Arial'; c.textAlign = 'left';
  (rows || []).slice(0, 8).forEach((r, i) => { const y = 92 + i * 66; c.fillStyle = '#1a2233'; c.fillRect(10, y - 34, W - 20, 54); c.fillStyle = r.color || '#888'; c.fillRect(10, y - 34, 10, 54); c.fillStyle = '#fff'; c.fillText(String(i + 1), 30, y + 2); c.fillText(String(r.name).split(' ')[0].slice(0, 10).toUpperCase(), 70, y + 2); });
  tex.needsUpdate = true;
}

/* ---------------- sound: a small synth engine ---------------- */
const KTA = { ctx: null, eng: null, sq: null };
function ktSoundOn() {
  try { if (typeof PREF !== 'undefined' && PREF && PREF.mute) return false; } catch (e) {}
  if (KTA.ctx) return true;
  try {
    const a = KTA.ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o1 = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(a.destination); o1.start(); o2.start(); KTA.eng = { o1, o2, f, g };
    // tyre squeal: filtered noise
    const n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; n.loop = true;
    const bp = a.createBiquadFilter(), sg = a.createGain(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 6; sg.gain.value = 0; n.connect(bp); bp.connect(sg); sg.connect(a.destination); n.start(); KTA.sq = sg;
    return true;
  } catch (e) { return false; }
}
function ktSound(v, thr, slide) {
  if (!KTA.ctx || !KTA.eng) return; const a = KTA.ctx, t = a.currentTime, e = KTA.eng;
  const rpm = 0.25 + Math.min(1, Math.abs(v) / KTR.KART.VTOP) * 0.75, f = 55 + rpm * 120;
  e.o1.frequency.setTargetAtTime(f, t, 0.05); e.o2.frequency.setTargetAtTime(f * 0.5, t, 0.05); e.f.frequency.setTargetAtTime(500 + rpm * 1500 + thr * 400, t, 0.08);
  e.g.gain.setTargetAtTime(KT3 && KT3.on ? 0.035 + thr * 0.03 : 0, t, 0.1);
  KTA.sq.gain.setTargetAtTime(KT3 && KT3.on ? Math.min(0.05, slide * 0.012) : 0, t, 0.06);
}
function ktBeep(f, d) { if (!KTA.ctx) return; const a = KTA.ctx, t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02); }
function ktThud() { if (!KTA.ctx) return; const a = KTA.ctx, t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.2); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 0.3); }

/* ---------------- driving ---------------- */
const KTK = {};   // pressed keys while at the speedway
function ktInput() {
  const t = KTK, s = KT3.touch || {};
  if (KT3.auto && KT3.drive) {   // tests: a driver that follows the ideal line at a share of its speed
    const c = KT3.drive.car, f = KT3.auto, look = 6 + Math.abs(c.v) * 0.35, p = KTR.at(c.sTot + look, KTR.botLine(c.sTot + look, 0));
    let dh = Math.atan2(p.x - c.x, p.z - c.z) - c.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    const caps = KTR.capsFor(Math.min(1, f)), i1 = Math.floor((((c.sTot + c.v * 0.6) % KTR.TR.L) + KTR.TR.L) % KTR.TR.L / KTR.TR.ds) % KTR.TR.N, want = Math.min(caps[c.i], caps[i1]);
    return { thr: c.v < want ? 1 : 0, brk: c.v > want + 1.5 ? 1 : 0, st: Math.max(-1, Math.min(1, dh * 2.6)), drift: false };
  }
  const thr = (t.w || t.arrowup || s.gas) ? 1 : 0, brk = (t.s || t.arrowdown || s.brake) ? 1 : 0;
  const st = ((t.a || t.arrowleft || s.left) ? 1 : 0) - ((t.d || t.arrowright || s.right) ? 1 : 0);
  return { thr, brk, st, drift: !!(t[' '] || t.shift || s.drift) };
}
function ktNewCar(slot) {
  const g = KTR.gridSlot(slot || 0), p = KTR.at(g.s, g.off);
  return { x: p.x, z: p.z, h: p.h, vx: 0, vz: 0, v: 0, steer: 0, i: p.i, sTot: g.s, n: 0, lapBase: 0, slide: 0, grass: false, wrong: 0, slip: 0, hit: 0, lean: 0, pitch: 0 };
}
// one physics step for my kart
function ktStep(c, inp, dt, others, frozen) {
  const KA = KTR.KART, fx = Math.sin(c.h), fz = Math.cos(c.h);
  let vf = c.vx * fx + c.vz * fz, vl = c.vx * fz - c.vz * fx;   // forward and sideways (right) speed
  const n = KTR.nearest(c.x, c.z, c.i, 24); c.i = n.i;
  const onTrack = Math.abs(n.lat) <= KTR.W / 2 + 1.1; c.grass = !onTrack;
  // slipstream: tucked in behind a kart ahead
  let slip = 0; for (const o of others) { const dx = o.x - c.x, dz = o.z - c.z, ahead = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (ahead > 2 && ahead < 16 && side < 1.8) slip = Math.max(slip, 1 - ahead / 16); }
  c.slip += (slip - c.slip) * Math.min(1, dt * 3);
  const top = onTrack ? KA.VTOP * (1 + KA.SLIP_BONUS * c.slip) : KA.GRASS_TOP;
  if (frozen) { inp = { thr: 0, brk: 1, st: inp.st, drift: false }; }
  // longitudinal
  if (inp.thr && vf >= -0.5) vf += (vf > top ? -(vf - top) * KA.GRASS_DRAG : KTR.accelAt(Math.max(0, vf), top)) * dt;
  else if (inp.brk) { if (vf > 0.4) vf -= KA.BRAKE * dt; else vf = Math.max(-KA.REV_TOP, vf - 6 * dt); }
  else { vf -= Math.sign(vf) * Math.min(Math.abs(vf), (KA.DRAG + 0.004 * vf * vf) * dt * 2); }
  if (!onTrack && Math.abs(vf) > top) vf -= Math.sign(vf) * (Math.abs(vf) - top) * KA.GRASS_DRAG * dt;
  if (frozen) vf = 0;
  // steering eases toward the stick; faster karts can't turn as sharp (tyre grip)
  c.steer += (inp.st - c.steer) * Math.min(1, dt * (inp.st ? 7 : 10));
  const drifting = inp.drift && Math.abs(vf) > 8 && Math.abs(inp.st) > 0.1;
  const lim = drifting ? KA.ALAT_DRIFT * 1.75 : (onTrack ? KA.ALAT : KA.ALAT * 0.6);
  const yawMax = Math.min(KA.YAW_MAX, lim / Math.max(2, Math.abs(vf)));
  const lowSpeed = Math.min(1, Math.abs(vf) / 3);
  c.h += c.steer * yawMax * lowSpeed * Math.sign(vf || 1) * dt;
  // sideways grip: the tyres pull the velocity back in line (much less while drifting)
  const grip = drifting ? 2.4 : onTrack ? 14 : 6;
  vl *= Math.exp(-grip * dt);
  if (drifting) vf -= vf * 0.12 * dt;   // scrubbing speed in a slide
  c.slide = Math.abs(vl) + (drifting ? 1.5 : 0);
  // back to world velocity with the new heading
  const nfx = Math.sin(c.h), nfz = Math.cos(c.h);
  c.vx = nfx * vf + nfz * vl; c.vz = nfz * vf - nfx * vl;
  c.x += c.vx * dt; c.z += c.vz * dt; c.v = vf;
  // the tyre walls
  const n2 = KTR.nearest(c.x, c.z, c.i, 12), WB = KTR.W / 2 + KTR.RUNOFF - 0.95;
  if (Math.abs(n2.lat) > WB) {
    const i = n2.i, lx = KTR.TR.TZ[i], lz = -KTR.TR.TX[i], side = Math.sign(n2.lat), over = Math.abs(n2.lat) - WB;
    c.x -= lx * side * over; c.z -= lz * side * over;
    const into = (c.vx * lx + c.vz * lz) * side;
    if (into > 0) { c.vx -= lx * side * into * 1.5; c.vz -= lz * side * into * 1.5; c.vx *= 0.82; c.vz *= 0.82; if (into > 3) { c.hit = 1; ktThud(); } }
  }
  // other karts: push me out of them
  for (const o of others) { const dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz), m = KA.R * 2; if (d < m && d > 1e-3) { const k = (m - d); c.x += dx / d * k; c.z += dz / d * k; const vin = (c.vx * dx + c.vz * dz) / d; if (vin < 0) { c.vx -= dx / d * vin * 1.3; c.vz -= dz / d * vin * 1.3; if (vin < -3) { c.hit = 0.6; ktThud(); } } } }
  // progress along the track
  const n3 = KTR.nearest(c.x, c.z, c.i, 12); let di = n3.i - c.i; if (di > KTR.TR.N / 2) di -= KTR.TR.N; if (di < -KTR.TR.N / 2) di += KTR.TR.N; c.sTot += di * KTR.TR.ds; c.i = n3.i; c.lat = n3.lat;
  // going the wrong way?
  const tdir = KTR.TR.TX[c.i] * Math.sin(c.h) + KTR.TR.TZ[c.i] * Math.cos(c.h);
  c.wrong = tdir < -0.3 && vf > 2 ? c.wrong + dt : Math.max(0, c.wrong - dt * 2);
  // body roll into corners and pitch under braking / throttle
  c.lean = -c.steer * Math.min(1, Math.abs(vf) / 20) * 0.07 + (drifting ? -Math.sign(c.steer) * 0.03 : 0);
  c.pitch = inp.brk && vf > 2 ? 0.035 : inp.thr ? -0.02 : 0;
}
// the checkpoint the car must reach next (distance from the start of lap 0)
function ktCpTarget(n) { const L = KTR.TR.L, k = n % KTR.CP_N; return Math.floor(n / KTR.CP_N) * L + KTR.TR.cps[k] * KTR.TR.ds; }

/* ---------------- entering / leaving ---------------- */
const KT_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift', 'r', 'c', 'escape'];
function ktKey(e) {
  if (!KT3 || !KT3.on) return;
  const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable)) return;
  const k = (e.key || '').toLowerCase(); if (!KT_KEYS.includes(k)) return;
  const down = e.type === 'keydown'; KTK[k] = down;
  if (down && !e.repeat && KT3.drive) {
    if (k === 'c') { KT3.camMode = (KT3.camMode + 1) % 3; }
    if (k === 'r') ktReset();
  }
  if (down && k === 'escape' && window.KTUI && window.KTUI.esc) window.KTUI.esc();
  e.preventDefault(); e.stopImmediatePropagation();
}
function ktBlockPointer(e) { if (KT3 && KT3.on && R && e.target === R.domElement) { e.stopImmediatePropagation(); if (KT3.drive && !KT3.orbit) return; } }
addEventListener('keydown', ktKey, true); addEventListener('keyup', ktKey, true);
addEventListener('pointerdown', ktBlockPointer, true);
addEventListener('blur', () => { for (const k in KTK) KTK[k] = false; });
// drag on the screen to look around the venue when not driving
let ktDrag = null;
addEventListener('pointerdown', e => { if (KT3 && KT3.on && R && e.target === R.domElement && !KT3.drive) ktDrag = { x: e.clientX, y: e.clientY, a: KT3.orbitA }; }, true);
addEventListener('pointermove', e => { if (ktDrag && KT3) { KT3.orbitA = ktDrag.a - (e.clientX - ktDrag.x) * 0.006; } });
addEventListener('pointerup', () => { ktDrag = null; });

function ktEnter() {
  if (!KTR || !R) return false; if (SR6.on) return srEnter6();
  if (!KT3) { KT3 = ktBuild(); KT3.camMode = 0; KT3.orbitA = 0; KT3.ghostRec = KT_GHOST; }
  KT3.on = true; KT3.drive = null; KT3.t0 = performance.now(); KT3.freeze = false;
  try { if (typeof unlockMouse === 'function') unlockMouse(); } catch (e) {}
  if (roam) endRoam(); camAnim = null; camHeld = true;
  cam.fov = 55; cam.near = 0.2; cam.far = 1300; cam.updateProjectionMatrix();
  ktSoundOn();
  ktParkHome();
  return true;
}
function ktExit() {
  if (!KT3) return; if (SR6.on) return srExit6(); KT3.on = false; KT3.drive = null; KT3.watch = null; KT3.race = null; for (const k in KTK) KTK[k] = false;
  ktClearKarts(); ktSound(0, 0, 0);
  cam.near = 0.25; cam.far = 260; cam.updateProjectionMatrix();
  camHeld = false;
  // back through the doors onto the casino floor
  const d = KT_DOOR, sd = Math.sign(Math.sin(d.ry)) || 1; if (me) { mePos.set(d.x + 2.2 * sd, 0, d.z); me.position.set(mePos.x, 0, mePos.z); meY = 0; roamYaw = -sd * Math.PI / 2; }
  if (typeof startRoam === 'function') { roam = null; startRoam(); }
}
// karts parked in front of the garages while you browse the menus
function ktParkHome() {
  ktClearKarts();
  if (SR6.on) return srBack6();
  const look = me && me.userData.look ? me.userData.look : null;
  KT3.mine = ktKart(KTR.RACE.COLORS[0], look, 7, 'me'); const p = KTR.at(-34, KTR.W / 2 + KTR.RUNOFF + 4.5); KT3.mine.position.set(p.x, 0, p.z); KT3.mine.rotation.y = p.h + 0.5; KT3.scene.add(KT3.mine);
  KT3.parked = []; for (let i = 1; i < 5; i++) { const q = KTR.at(-34 + i * 5.5, KTR.W / 2 + KTR.RUNOFF + 4.5), k = ktKart(KTR.RACE.COLORS[i], null, 10 + i, 'park' + i); k.position.set(q.x, 0, q.z); k.rotation.y = q.h + 0.5; KT3.scene.add(k); KT3.parked.push(k); if (k.userData.kart.drv) k.userData.kart.drv.visible = false; }
  KT3.homeAt = p;
}
function ktClearKarts() {
  if (!KT3) return;
  KT3.exh = null; const rm = o => { if (o && o.parent) o.parent.remove(o); };
  rm(KT3.mine); KT3.mine = null; if (KT3.puffs) for (const p of KT3.puffs.list) { p.life = 0; p.sp.visible = false; } (KT3.parked || []).forEach(rm); KT3.parked = [];
  for (const [, e] of KT3.karts) rm(e.obj); KT3.karts.clear();
  for (const b of KT3.bots) rm(b.obj); KT3.bots = [];
  if (KT3.ghost) KT3.ghost.visible = false;
}
// the race: grid up my kart, the bots and the other players
function ktRace(st, myPid, look) {
  if (!KT3) return;
  const fresh = !KT3.race || KT3.race.id !== st.id; if (SR6.on && (fresh || !KT3.drive)) { srSeat6(false); if (me) for (const o of [me, meTag, meBlob]) if (o) o.visible = false; camAnim = null; srFly6(1700, 1.6); }
  KT3.race = st;
  KT3.watch = null;
  if (fresh || !KT3.drive) {
    ktClearKarts();
    const meM = st.members.find(m => m.pid === myPid), slot = meM ? meM.slot : 0;
    KT3.mine = ktKart(meM ? meM.color : KTR.RACE.COLORS[0], look || (me && me.userData.look) || null, slot + 1, 'me'); KT3.scene.add(KT3.mine);
    KT3.drive = { car: ktNewCar(slot), slot, start: st.t0, done: null, sent: 0, laps: st.laps, lapT0: 0, cur: 0, best: 0, lastLap: 0, tt: st.mode === 'tt', msg: null, msgT: 0 };
    KT3.camMode = KT3.camMode || 0; KT3.cam = null;
    for (const b of st.botList || []) {
      const obj = ktKart(b.color, null, b.slot + 1, b.name); KT3.scene.add(obj);
      const g = KTR.gridSlot(b.slot); const sim = KTR.simDrive(b.fac, st.laps, g.s, b.react);
      KT3.bots.push({ b, obj, D: sim.D, fin: sim.t, lane0: g.off, s: g.s, lastS: g.s });
    }
  }
  // the other real players
  for (const m of st.members) {
    if (m.pid === myPid) continue;
    let e = KT3.karts.get(m.pid);
    if (!e) { const obj = ktKart(m.color, m.look, m.slot + 1, m.pid); const g = KTR.gridSlot(m.slot), p = KTR.at(g.s, g.off); obj.position.set(p.x, 0, p.z); obj.rotation.y = p.h; KT3.scene.add(obj); e = { obj, buf: [], name: m.name, x: p.x, z: p.z, h: p.h, v: 0, st: 0 }; KT3.karts.set(m.pid, e); }
    e.m = m;
  }
  for (const [pid, e] of KT3.karts) if (!st.members.some(m => m.pid === pid)) { if (e.obj.parent) e.obj.parent.remove(e.obj); KT3.karts.delete(pid); }
}
function ktPos(d) { if (!KT3) return; const e = KT3.karts.get(d.pid); if (!e) return; e.buf.push({ t: performance.now(), x: d.x, z: d.z, h: d.h, v: d.v, st: d.st, dr: d.dr }); if (e.buf.length > 30) e.buf.shift(); }
/* ---------------- watching a race from the stands ---------------- */
// TV cameras on poles around the circuit, just outside the walls
let KT_TV = null;
function ktTvCams() {
  if (KT_TV) return KT_TV; const out = [], WB = KTR.W / 2 + KTR.RUNOFF + 3;
  for (let k = 0; k < 14; k++) { const s = (k + 0.5) * KTR.TR.L / 14, i = Math.floor(s / KTR.TR.ds) % KTR.TR.N, side = KTR.TR.K[i] > 0 ? 1 : -1, p = KTR.at(s, side * WB); out.push({ x: p.x, z: p.z, y: 4.2 + (k % 3) * 1.4 }); }
  return (KT_TV = out);
}
function ktWatch(st) {
  if (!KT3) return; const fresh = !KT3.race || KT3.race.id !== st.id || !KT3.watch;
  KT3.race = st; KT3.drive = null;
  if (fresh) {
    if (SR6.on) camAnim = null; ktClearKarts(); KT3.watch = { focus: KT3.watch && KT3.watch.focus || 0, mode: KT3.watch && KT3.watch.mode || 'tv', tv: -1, held: 0 }; KT3.cam = null;
    for (const b of st.botList || []) { const obj = ktKart(b.color, null, b.slot + 1, b.name); KT3.scene.add(obj); const g = KTR.gridSlot(b.slot), sim = KTR.simDrive(b.fac, st.laps, g.s, b.react); KT3.bots.push({ b, obj, D: sim.D, fin: sim.t, lane0: g.off, s: g.s, lastS: g.s }); }
  }
  for (const m of st.members) {
    let e = KT3.karts.get(m.pid);
    if (!e) { const obj = ktKart(m.color, m.look, m.slot + 1, m.pid); const g = KTR.gridSlot(m.slot), p = KTR.at(g.s, g.off); obj.position.set(p.x, 0, p.z); obj.rotation.y = p.h; KT3.scene.add(obj); e = { obj, buf: [], name: m.name, x: p.x, z: p.z, h: p.h, v: 0, st: 0 }; KT3.karts.set(m.pid, e); }
    e.m = m;
  }
  KT3.order = ktOrder();
}
function ktUnwatch() { if (!KT3) return; KT3.watch = null; KT3.race = null; ktParkHome(); }
function ktWatchFocus() { const o = KT3.order || [], W = KT3.watch; if (!o.length) return null; W.focus = ((W.focus % o.length) + o.length) % o.length; if (W.key) { const i = o.findIndex(r => r.key === W.key); if (i >= 0) W.focus = i; } const r = o[W.focus]; W.key = r.key; return r; }
function ktWatchCam(dt) {
  const W = KT3.watch, r = ktWatchFocus(); if (!r || r.x == null) { const P = KTR.at(0, 0); cam.position.set(P.x + 18, 9, P.z + 18); cam.lookAt(P.x, 0, P.z); return; }
  if (W.mode === 'chase') { ktCamera({ x: r.x, z: r.z, h: r.h || 0, v: r.v || 0, slip: 0, grass: false, hit: 0 }, dt); return; }
  // the TV director: the nearest camera with a clear shot, holding each shot at least 2 s
  const tv = ktTvCams(); W.held += dt; let best = W.tv, bd = W.tv >= 0 ? Math.hypot(tv[W.tv].x - r.x, tv[W.tv].z - r.z) : 1e9;
  if (W.held > 2 || W.tv < 0) for (let i = 0; i < tv.length; i++) { const d = Math.hypot(tv[i].x - r.x, tv[i].z - r.z); if (d < bd * 0.7) { bd = d; best = i; } }
  if (best !== W.tv) { W.tv = best; W.held = 0; W.lx = r.x; W.lz = r.z; }
  const c = tv[W.tv], k = Math.min(1, dt * 6); W.lx += (r.x - W.lx) * k; W.lz += (r.z - W.lz) * k;
  cam.position.set(c.x, c.y, c.z); cam.lookAt(W.lx, 0.7, W.lz);
  const fov = Math.max(14, Math.min(58, 2 * Math.atan(7 / Math.max(1, bd)) * 180 / Math.PI)); cam.fov += (fov - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix();
}

/* ---------------- the ghost lap ---------------- */
function ktSavePB(tr) { try { if (!tr || !tr.pts || tr.pts.length < 30) return; const old = JSON.parse(localStorage.getItem('felt.kartPB') || 'null'); if (!old || tr.ms < old.ms) localStorage.setItem('felt.kartPB', JSON.stringify({ ms: tr.ms, pts: tr.pts, name: 'Your best' })); } catch (e) {} }
function ktGhostSrc() {
  let a = null, b = null; try { a = JSON.parse(localStorage.getItem('felt.kartPB') || 'null'); } catch (e) {}
  b = KT3.ghostRec || null; if (a && b) return a.ms <= b.ms ? a : b; return a || b;
}
function ktGhostStep(D, dt) {
  if (!D.tt || !D.lapT0 || D.done) { if (KT3.ghost) KT3.ghost.visible = false; return; }
  const G = ktGhostSrc(); if (!G || !G.pts || G.pts.length < 6) { if (KT3.ghost) KT3.ghost.visible = false; return; }
  if (!KT3.ghost) {
    const k = ktKart('#7fe8ff', null, 0, 'ghost'); k.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.32; o.material.depthWrite = false; if (o.material.emissive) { o.material.emissive.set(0x2fb8ff); o.material.emissiveIntensity = 0.6; } o.castShadow = false; } });
    if (k.userData.kart.drv) k.userData.kart.drv.visible = false; KT3.scene.add(k); KT3.ghost = k;
  }
  const f = D.cur / 100, i = Math.floor(f), n = G.pts.length / 3;
  if (i + 1 >= n || D.cur > G.ms) { KT3.ghost.visible = false; return; }
  const u = f - i, P = G.pts, a = i * 3, b = a + 3; let dh = P[b + 2] - P[a + 2]; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
  const x = P[a] + (P[b] - P[a]) * u, z = P[a + 1] + (P[b + 1] - P[a + 1]) * u; const v = Math.hypot(P[b] - P[a], P[b + 1] - P[a + 1]) * 10;
  KT3.ghost.visible = true; KT3.ghost.position.set(x, 0, z); KT3.ghost.rotation.y = P[a + 2] + dh * u; ktPose(KT3.ghost, 0, v, dt, 0, 0);
  D.ghostGap = null;
}
function ktBotsStep(now, st, dt) {
  for (const B of KT3.bots) {
    const ms = st ? now - st.t0 : 0; let s;
    if (ms <= 0) s = B.D[0]; else { const f = ms / KTR.SIM_DT, i = Math.floor(f); if (i + 1 < B.D.length) s = B.D[i] + (B.D[i + 1] - B.D[i]) * (f - i); else s = B.D[B.D.length - 1] + (ms - B.fin) / 1000 * 11; }
    const off = ms <= 0 ? B.lane0 : (B.lane0 + (KTR.botLine(s, B.b.lane) - B.lane0) * Math.min(1, ms / 4000)), p = KTR.at(s, off), p2 = KTR.at(s + 2, KTR.botLine(s + 2, B.b.lane));
    const v = (s - B.lastS) / Math.max(1e-3, dt); B.lastS = s; B.s = s; B.v = v;
    B.obj.position.set(p.x, 0, p.z); B.obj.rotation.y = Math.atan2(p2.x - p.x, p2.z - p.z);
    const k = KTR.TR.K[p.i]; ktPose(B.obj, Math.max(-1, Math.min(1, k * 12)), v, dt, -k * Math.min(1, v / 20) * 1.5, 0);
    B.x = p.x; B.z = p.z;
  }
}
function ktReset() {
  const D = KT3 && KT3.drive; if (!D || D.done) return; const c = D.car;
  const p = KTR.at(c.i * KTR.TR.ds, 0); c.x = p.x; c.z = p.z; c.h = p.h; c.vx = c.vz = c.v = 0; c.steer = 0;
  D.msg = 'Back on track'; D.msgT = performance.now();
}
// the server time offset (ms): server now - local now
let ktOff = 0;

/* ---------------- each frame ---------------- */
let ktLast = 0, ktPosSent = 0, ktTowerT = 0;
function ktFrame(t) { ktFrame0(t); if (SR6.on && KT3 && KT3.on && !KT3.freeze) srCam6(t); }
function ktLamps(st, now) {
  if (!st || !st.t0) return KT3.lamps.forEach(p => p.forEach(l => { l.material = KT3.lampMats.off; }));
  const left = st.t0 - now, lit = left > 0 ? Math.max(0, Math.min(5, Math.ceil(5 - left / (KTR.RACE.COUNT_MS / 5.25)))) : 0, go = left <= 0 && left > -3000;
  KT3.lamps.forEach((p, i) => p.forEach(l => { l.material = go ? KT3.lampMats.green : (left > 0 && i < lit) ? KT3.lampMats.red : KT3.lampMats.off; })); return { left, lit, go };
}
function ktFrame0(t) {
  if (!KT3 || !KT3.on) return;
  const dt = Math.min(0.1, ktLast ? (t - ktLast) / 1000 : 0.016); ktLast = t;   // slow devices still run in real time (the physics steps at 120 Hz)
  const now = Date.now() + ktOff, D = KT3.drive, st = KT3.race;
  // the start lights
  { const q = ktLamps(st, now);
    if (q && D && q.left > 0 && q.lit !== D.lit) { D.lit = q.lit; if (q.lit) ktBeep(440, 0.15); } if (q && D && q.go && !D.goBeep) { D.goBeep = true; ktBeep(880, 0.4); } }
  // the crowd bobs
  if (KT3.fans && (++KT3.fanN || (KT3.fanN = 1)) % 3 === 0) { const F = KT3.fans, ex = D && st && st.state === 'run' ? 1 : 0.3; for (let i = 0; i < F.base.length; i++) { const b = F.base[i]; F.mt.makeTranslation(b[0], b[1] + Math.max(0, Math.sin(t * 0.006 * (1 + ex) + b[3])) * 0.12 * ex, b[2]); F.m.setMatrixAt(i, F.mt); } F.m.instanceMatrix.needsUpdate = true; }
  ktBotsStep(now, st, dt);
  // other players: play back their positions ~120 ms late, smoothly
  const rt = performance.now() - 120;
  for (const [, e] of KT3.karts) {
    const b = e.buf; let a = null, c = null; for (let i = 0; i < b.length; i++) { if (b[i].t <= rt) a = b[i]; else { c = b[i]; break; } }
    if (a && c) { const u = (rt - a.t) / Math.max(1, c.t - a.t); e.x = a.x + (c.x - a.x) * u; e.z = a.z + (c.z - a.z) * u; let dh = c.h - a.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); e.h = a.h + dh * u; e.v = a.v; e.st = a.st; }
    else if (a) { e.x = a.x; e.z = a.z; e.h = a.h; e.v = a.v; e.st = a.st; }
    e.obj.position.set(e.x, 0, e.z); e.obj.rotation.y = e.h; ktPose(e.obj, e.st || 0, e.v || 0, dt, -(e.st || 0) * 0.05, 0);
  }
  // my kart
  if (D) {
    const c = D.car, others = KT3.bots.map(B => ({ x: B.x, z: B.z })).concat([...KT3.karts.values()].map(e => ({ x: e.x, z: e.z })));
    const frozen = !st || now < st.t0 || D.done;
    const inp = ktInput();
    // physics in small steps so it feels the same at any frame rate
    const steps = Math.ceil(dt / (1 / 120)), h = dt / steps; for (let i = 0; i < steps; i++) ktStep(c, D.done ? { thr: 0, brk: 1, st: 0 } : inp, h, others, frozen && !D.done);
    if (D.done) { c.vx *= 0.985; c.vz *= 0.985; }
    KT3.mine.position.set(c.x, 0, c.z); KT3.mine.rotation.y = c.h; ktPose(KT3.mine, c.steer, c.v, dt, c.lean, c.pitch);
    // checkpoints
    if (!frozen && !D.done && c.sTot >= ktCpTarget(c.n)) { const n = c.n++; if (n % KTR.CP_N === 0) { if (n === 0) D.lapT0 = now; else { D.lastLap = now - D.lapT0; D.lapT0 = now; if (!D.best || D.lastLap < D.best) D.best = D.lastLap; D.lastTrace = { ms: D.lastLap, pts: D.trace }; ktSavePB(D.lastTrace); } D.trace = [+c.x.toFixed(2), +c.z.toFixed(2), +c.h.toFixed(3)]; } if (window.KTUI && window.KTUI.cp) window.KTUI.cp(n % KTR.CP_N, n); }
    D.cur = D.lapT0 ? now - D.lapT0 : 0;
    // the lap as driven, every 100 ms (the record holder's lap becomes everyone's ghost)
    if (D.lapT0 && D.trace && D.trace.length < 6000 && D.cur >= (D.trace.length / 3) * 100) D.trace.push(+c.x.toFixed(2), +c.z.toFixed(2), +c.h.toFixed(3));
    ktGhostStep(D, dt);
    // tell the others where I am
    if (!frozen && t - ktPosSent > 60 && window.KTUI && window.KTUI.pos) { ktPosSent = t; window.KTUI.pos({ x: +c.x.toFixed(2), z: +c.z.toFixed(2), h: +c.h.toFixed(3), v: +c.v.toFixed(1), st: +c.steer.toFixed(2), dr: c.slide > 3 ? 1 : 0, sl: 0 }); }
    ktSound(c.v, inp.thr, frozen ? 0 : c.slide);
    // smoke from the rear tyres in a slide, dust off the track
    if (!frozen && (KT3.puffT = (KT3.puffT || 0) + dt) > 0.05) { KT3.puffT = 0; const fx = Math.sin(c.h), fz = Math.cos(c.h);
      if (c.slide > 3.2 && Math.abs(c.v) > 6) for (const sx of [-0.7, 0.7]) ktPuff(c.x - fx * 0.8 + fz * sx, c.z - fz * 0.8 - fx * sx, '#e8e8e8', 0.9);
      else if (c.grass && Math.abs(c.v) > 4) ktPuff(c.x - fx * 0.9, c.z - fz * 0.9, '#b59a6a', 1.1); }
    if (!KT3.freeze) ktCamera(c, dt);
    // timing tower: order by distance (bots and players)
    if (t - ktTowerT > 500) { ktTowerT = t; KT3.order = ktOrder(); ktPaintTower(KT3.order); }
  } else {
    if (KT3.watch) { if (!KT3.freeze) ktWatchCam(dt); if (t - ktTowerT > 500) { ktTowerT = t; KT3.order = ktOrder(); ktPaintTower(KT3.order); } ktSound(0, 0, 0); ktPuffStep(dt); if (KT3.sun) { if (lite) KT3.sun.position.set(cam.position.x - 80, 120, cam.position.z + 60); else { KT3.sun.position.set(cam.position.x, 0, cam.position.z).addScaledVector(KT_SUN, 150); KT3.sunDisk.position.copy(cam.position).addScaledVector(KT_SUN, 900); } KT3.sun.target.position.set(cam.position.x, 0, cam.position.z); KT3.sun.target.updateMatrixWorld(); } return; }
    // browsing: a slow orbit around the paddock, your kart in front
    const P = KT3.homeAt || KTR.at(-34, 12); KT3.orbitA += dt * 0.04; if (KT3.freeze) return;
    const a = KT3.orbitA, cx = P.x + Math.sin(a) * 11, cz = P.z + Math.cos(a) * 11;
    cam.position.set(cx, 3.6, cz); cam.lookAt(P.x, 0.8, P.z); if (Math.abs(cam.fov - 55) > 0.1) { cam.fov = 55; cam.updateProjectionMatrix(); }
    ktSound(0, 0, 0);
    if (KT3.mine) ktPose(KT3.mine, Math.sin(t * 0.001) * 0.3, 0, dt, 0, 0);
  }
  ktPuffStep(dt);
  // the sun's shadow box follows the camera
  if (KT3.sun) { KT3.sun.position.set(cam.position.x - 80, 120, cam.position.z + 60); KT3.sun.target.position.set(cam.position.x, 0, cam.position.z); KT3.sun.target.updateMatrixWorld(); }
}
// race order: every kart's distance covered
function ktOrder() {
  const st = KT3.race, D = KT3.drive, rows = [];
  if (!st) return rows;
  const now = Date.now() + ktOff;
  if (D) { const meM = (st.members || []).find(m => m.slot === D.slot); rows.push({ name: meM ? meM.name : 'You', color: meM ? meM.color : '#fff', d: D.done ? 1e9 - D.done : D.car.sTot, me: true, key: 'me', x: D.car.x, z: D.car.z, h: D.car.h, v: D.car.v }); }
  for (const B of KT3.bots) rows.push({ name: B.b.name, color: B.b.color, d: st.t0 && now - st.t0 >= B.fin ? 1e9 - B.fin : B.s || 0, key: 'b' + B.b.slot, x: B.x, z: B.z, h: B.obj.rotation.y, v: B.v || 0, bot: true });
  for (const [, e] of KT3.karts) { const m = e.m || {}; const n = KTR.nearest(e.x, e.z, e.i, 30); let di = e.i == null ? 0 : n.i - e.i; if (di > KTR.TR.N / 2) di -= KTR.TR.N; if (di < -KTR.TR.N / 2) di += KTR.TR.N; e.sTot = (e.sTot == null ? KTR.gridSlot(m.slot || 0).s : e.sTot + di * KTR.TR.ds); e.i = n.i; rows.push({ name: m.name || '?', color: m.color, d: m.fin != null ? 1e9 - m.fin : e.sTot, key: 'p' + m.pid, x: e.x, z: e.z, h: e.h, v: e.v || 0 }); }
  rows.sort((a, b) => b.d - a.d); return rows;
}
// chase camera (C cycles chase / far / bumper)
function ktCamera(c, dt) {
  const mode = KT3.camMode || 0, sp = Math.min(1, Math.abs(c.v) / KTR.KART.VTOP);
  const back = [5.4, 8.5, -0.2][mode], up = [2.15, 3.4, 0.95][mode], ahead = [5, 6, 12][mode];
  const fx = Math.sin(c.h), fz = Math.cos(c.h);
  if (!KT3.cam) KT3.cam = { yaw: c.h, x: c.x - fx * back, z: c.z - fz * back };
  let dy = c.h - KT3.cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); KT3.cam.yaw += dy * Math.min(1, dt * (mode === 2 ? 30 : 5.5));
  const yx = Math.sin(KT3.cam.yaw), yz = Math.cos(KT3.cam.yaw);
  const wx = c.x - yx * back, wz = c.z - yz * back, k = mode === 2 ? 1 : Math.min(1, dt * 12);
  KT3.cam.x += (wx - KT3.cam.x) * k; KT3.cam.z += (wz - KT3.cam.z) * k;
  const shake = (c.hit || 0) * 0.15 + (c.grass ? sp * 0.04 : 0); if (c.hit) c.hit = Math.max(0, c.hit - dt * 3);
  cam.position.set(KT3.cam.x + (Math.random() - 0.5) * shake, up + (Math.random() - 0.5) * shake, KT3.cam.z + (Math.random() - 0.5) * shake);
  cam.lookAt(c.x + yx * ahead, mode === 2 ? 0.8 : 0.9, c.z + yz * ahead);
  const fov = 60 + sp * 14 + (c.slip > 0.3 ? 3 : 0); if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); }
}
function ktRender() {
  if (R.shadowMap.enabled && !SR6.live && !(SR6.on && !KT3.drive && !KT3.watch)) R.shadowMap.needsUpdate = true;
  const pk = POOL6.k.value; POOL6.k.value = 0;   // the casino's lamps stay in the casino
  if (composer) { const was = composer.scene, lk = composer.look; composer.scene = KT3.root || KT3.scene; composer.look = KT_LOOK; try { composer.render(); } finally { composer.scene = was; composer.look = lk; } } else R.render(KT3.root || KT3.scene, cam);
  POOL6.k.value = pk;
}
const KT_LOOK = { glow: 0.1, wide: 0.9, knee: 1.25, ao: 0.8 };   // outdoors: only the sun, lamps and bright paint glow

/* ---------------- the doors on the casino floor ---------------- */
// Lobby thread: move this one line when the new floor plan decides where the Speedway entrance goes.
const KT_DOOR = { x: 46.4, z: 117, ry: -Math.PI / 2 };   // on the right wall of the Grand Promenade, front corner by the doors, facing into the casino
function speedwayDoor5() {
  const D = KT_DOOR, sd = Math.sign(Math.sin(D.ry)) || 1, fx = Math.sin(D.ry), fz = Math.cos(D.ry);
  const g = doorway(scene, D.x, D.z, { kind: 'kart', label: 'FELT Speedway', stand: [3.2 * fx, 3.2 * fz] }, 'SPEEDWAY', 'Go-karts · race friends · lap records', '#ff4a3d', 'kart');
  g.rotation.y = D.ry;
  // world position of a point given in the gate's own frame (x along the wall, z out into the room)
  const W = (lx, lz) => ({ x: D.x + lx * Math.cos(D.ry) + lz * fx, z: D.z - lx * Math.sin(D.ry) + lz * fz });
  const dark = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.35, metalness: 0.75 });
  const red = new THREE.MeshBasicMaterial({ color: 0xff2a1f, toneMapped: false });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const checker = (w, h, n) => canvasTex(w, h, (x, W2, H) => { const c = H / n; for (let i = 0; i * c < W2; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(i * c, j * c, c, c); } });
  // two tall racing pylons with red light strips, joined by a lit gantry
  const PX = 4.6, PH = 8.6;
  for (const s of [-1, 1]) {
    add(new RoundedBoxGeometry(0.95, PH, 0.95, 2, 0.08), dark, s * PX, PH / 2, 0.6);
    add(new THREE.PlaneGeometry(0.14, PH - 1.2), red, s * PX - s * 0.2, PH / 2, 1.08);
    add(new THREE.PlaneGeometry(0.14, PH - 1.2), red, s * PX + s * 0.2, PH / 2, 1.08);
    const cap = add(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 24), red, s * PX, PH + 0.06, 0.6);
    // tyre stacks at the foot of each pylon
    for (let k = 0; k < 3; k++) { const t = add(new THREE.TorusGeometry(0.34, 0.15, 8, 18), new THREE.MeshStandardMaterial({ color: k === 1 ? 0xd6d6d6 : 0x1a1a1a, roughness: 0.9 }), s * (PX - 1.0), 0.16 + k * 0.3, 1.5); t.rotation.x = Math.PI / 2; }
    const w = W(s * PX, 0.6); solids.push({ x: w.x, z: w.z, r: 0.75 });
    const w2 = W(s * (PX - 1.0), 1.5); solids.push({ x: w2.x, z: w2.z, r: 0.55 });
  }
  add(new RoundedBoxGeometry(PX * 2 + 1.2, 0.7, 0.8, 2, 0.06), dark, 0, PH - 0.2, 0.6);
  // chaser lights along the gantry (a scrolling strip, one draw call)
  const chase = canvasTex(512, 16, (x, w, h) => { x.fillStyle = '#200402'; x.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) { x.fillStyle = i % 4 === 0 ? '#ffe6a0' : '#ff3a22'; x.beginPath(); x.arc(i * 16 + 8, 8, 5, 0, 7); x.fill(); } });
  chase.wrapS = THREE.RepeatWrapping; chase.repeat.set(2, 1);
  add(new THREE.PlaneGeometry(PX * 2 + 1.0, 0.22), new THREE.MeshBasicMaterial({ map: chase, toneMapped: false }), 0, PH - 0.42, 1.02);
  // the big lit name board under the gantry
  const sign = canvasTex(1024, 216, (x, w, h) => {
    x.fillStyle = '#0b0d12'; x.fillRect(0, 0, w, h);
    const c = 18; for (let i = 0; i * c < w; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#eee'; x.fillRect(i * c, j * c, c, c); x.fillRect(i * c, h - (2 - j) * c, c, c); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 italic 108px Arial Black, Arial, sans-serif';
    x.shadowColor = '#ff2a1f'; x.shadowBlur = 26; x.fillStyle = '#fff'; x.fillText('FELT SPEEDWAY', w / 2, h / 2 + 4);
    x.shadowBlur = 0; x.fillStyle = '#ff3a22'; x.fillRect(w * 0.08, h / 2 + 58, w * 0.84, 5);
  });
  add(new THREE.PlaneGeometry(9, 1.9), new THREE.MeshBasicMaterial({ map: sign, toneMapped: false }), 0, PH - 1.75, 1.03);
  add(new THREE.BoxGeometry(9.3, 2.1, 0.2), dark, 0, PH - 1.75, 0.9);
  // a checkered arch over the doors and a checkered runner out onto the floor
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.16, 10, 40, Math.PI), new THREE.MeshStandardMaterial({ roughness: 0.4, map: canvasTex(256, 16, (x, w, h) => { for (let i = 0; i < 32; i++) { x.fillStyle = i % 2 ? '#111' : '#f4f4f4'; x.fillRect(i * 8, 0, 8, h); } }) }));
  arch.position.set(0, 4.4, 0.25); g.add(arch);
  const rugT = checker(64, 256, 4); rugT.repeat.set(1, 1);
  const rug = add(new THREE.PlaneGeometry(2.6, 7), new THREE.MeshStandardMaterial({ map: rugT, roughness: 0.85 }), 0, 0.025, 4.0); rug.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const st = add(new THREE.PlaneGeometry(0.12, 7), red, s * 1.42, 0.027, 4.0); st.rotation.x = -Math.PI / 2; }
  const flags = [];
  // the live screen: who is racing right now, or the lap record board
  const scv = document.createElement('canvas'); scv.width = 512; scv.height = 292; const scx = scv.getContext('2d'), scT = new THREE.CanvasTexture(scv); scT.colorSpace = THREE.SRGBColorSpace;
  const SX = -2.95, SZ = 2.4;
  add(new THREE.BoxGeometry(0.16, 2.6, 0.16), dark, SX, 1.3, SZ - 0.1);
  add(new RoundedBoxGeometry(3.6, 2.15, 0.18, 2, 0.05), dark, SX, 3.6, SZ - 0.12);
  add(new THREE.PlaneGeometry(3.4, 1.94), new THREE.MeshBasicMaterial({ map: scT, toneMapped: false }), SX, 3.6, SZ - 0.02);
  { const w = W(SX, SZ - 0.1); solids.push({ x: w.x, z: w.z, r: 0.45 }); }
  let scLast = '';
  const paint = () => {
    const S = window.KTS || {}, live = (S.live || []).filter(r => r), top = (S.top || []).slice(0, 3);
    const key = JSON.stringify([live.map(r => [r.id, r.n, r.bots, r.laps]), top.map(r => [r.name, r.ms]), Math.floor(Date.now() / 4000) % 2]); if (key === scLast) return; scLast = key;
    const x = scx, w = 512, h = 292; const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16070a'); gr.addColorStop(1, '#05070c'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ff2a1f'; x.fillRect(0, 0, w, 44); x.fillStyle = '#fff'; x.font = '900 italic 28px Arial, sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle';
    const showLive = live.length && Math.floor(Date.now() / 4000) % 2 === 0;
    x.fillText(showLive ? 'LIVE ON TRACK' : 'LAP RECORDS', 16, 23);
    if (showLive) { x.fillStyle = '#fff'; x.beginPath(); x.arc(w - 28, 22, 9, 0, 7); x.fill(); }
    x.font = '600 26px Arial, sans-serif';
    if (showLive) live.slice(0, 4).forEach((r, i) => { const y = 82 + i * 52; x.fillStyle = '#fff'; x.fillText((r.hostName || 'Race') + "'s race", 18, y); x.fillStyle = '#ffb3a8'; x.textAlign = 'right'; x.fillText(r.n + (r.n === 1 ? ' driver' : ' drivers') + (r.bots ? ' + ' + r.bots + ' bots' : '') + ' · ' + r.laps + (r.laps === 1 ? ' lap' : ' laps'), w - 18, y); x.textAlign = 'left'; });
    else if (top.length) top.forEach((r, i) => { const y = 88 + i * 62; x.fillStyle = ['#ffd34a', '#d9dde6', '#d79a5a'][i]; x.font = '900 34px Arial, sans-serif'; x.fillText(String(i + 1), 22, y); x.font = '600 28px Arial, sans-serif'; x.fillStyle = '#fff'; x.fillText(String(r.name).slice(0, 16), 66, y); x.textAlign = 'right'; x.fillStyle = '#9fe3ff'; x.fillText(KTR.fmtTime(r.ms), w - 20, y); x.textAlign = 'left'; });
    else { x.fillStyle = '#fff'; x.font = '700 30px Arial, sans-serif'; x.textAlign = 'center'; x.fillText('No lap record yet', w / 2, 130); x.fillStyle = '#ffb3a8'; x.font = '500 24px Arial, sans-serif'; x.fillText('Be the first: set the time', w / 2, 178); x.textAlign = 'left'; }
    x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '500 18px Arial, sans-serif'; x.fillText('Walk in to race · bots, friends, time trial', 18, h - 18);
    scT.needsUpdate = true;
  };
  // the hero kart on a turntable
  const HX = 3.3, HZ = 2.7;
  const plinth = add(new THREE.CylinderGeometry(1.9, 2.0, 0.32, 40), new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.3, metalness: 0.7 }), HX, 0.16, HZ);
  const ringL = add(new THREE.TorusGeometry(1.95, 0.04, 6, 60), red, HX, 0.33, HZ); ringL.rotation.x = Math.PI / 2;
  { const w = W(HX, HZ); solids.push({ x: w.x, z: w.z, r: 2.0 }); }
  let hero = null;
  try { hero = ktKart('#e23b3b', null, 1, 'door'); hero.scale.setScalar(1.9); hero.position.set(HX, 0.32 + 0.35 * 1.9 - 0.35, HZ); if (hero.userData.kart.drv) hero.userData.kart.drv.visible = false; g.add(hero); } catch (e) {}
  let nextPaint = 0;
  anim.push(t => {
    if (KT3 && KT3.on) return;
    if (hero) hero.rotation.y = t * 0.0004;
    chase.offset.x = (t * 0.00025) % 1;
    for (const [f, s] of flags) f.rotation.y = Math.sin(t * 0.003 + s) * 0.35 + s * 0.15;
    if (t > nextPaint && mePos && Math.hypot(mePos.x - D.x, mePos.z - D.z) < 45) { nextPaint = t + 1000; try { if (window.ktPeek) window.ktPeek(); paint(); } catch (e) {} }
  });
  try { paint(); } catch (e) {}
  g.userData._fp = null;
  return g;
}
window.FELT_KART = {
  get ready() { return !!R && !!KTR; }, get room() { return SR6.on; }, get near() { return srNear6(); }, get open() { return SR6.open; }, get _sr() { return SR6; }, get _kt() { return KT3; }, get on() { return !!(KT3 && KT3.on); }, get driving() { return !!(KT3 && KT3.drive); },
  enter: ktEnter, exit: ktExit, race: ktRace, pos: ktPos, watch: ktWatch, unwatch: ktUnwatch,
  get watching() { return !!(KT3 && KT3.watch); },
  watchNext(d) { if (KT3 && KT3.watch) { const o = KT3.order || []; KT3.watch.key = null; KT3.watch.focus = (KT3.watch.focus + (d || 1) + o.length) % Math.max(1, o.length); KT3.watch.tv = -1; } },
  watchMode() { if (KT3 && KT3.watch) { KT3.watch.mode = KT3.watch.mode === 'tv' ? 'chase' : 'tv'; KT3.cam = null; KT3.watch.tv = -1; } },
  get watchInfo() { if (!KT3 || !KT3.watch) return null; const o = KT3.order || [], r = o[KT3.watch.focus]; return { name: r ? r.name : '', color: r ? r.color : '#fff', pos: KT3.watch.focus + 1, of: o.length, mode: KT3.watch.mode, order: o.slice(0, 8).map(x => ({ name: x.name, color: x.color, bot: !!x.bot })) }; },
  set ghost(g) { if (KT3) KT3.ghostRec = g && g.pts ? g : null; KT_GHOST = g && g.pts ? g : null; },
  get lastTrace() { return KT3 && KT3.drive ? KT3.drive.lastTrace || null : null; },
  get ghostOn() { return !!(KT3 && KT3.ghost && KT3.ghost.visible); }, park: ktParkHome, board: ktPaintBoard,
  set off(v) { ktOff = +v || 0; },
  finish(ms) { if (KT3 && KT3.drive) KT3.drive.done = ms || 1; },
  stopDriving() { if (KT3) { KT3.drive = null; KT3.race = null; ktParkHome(); } },
  touch(k, on) { if (KT3) { KT3.touch = KT3.touch || {}; KT3.touch[k] = !!on; } },
  camMode() { if (KT3) KT3.camMode = ((KT3.camMode || 0) + 1) % 3; },
  reset: ktReset,
  dots() { const out = []; if (!KT3) return out; for (const B of KT3.bots) if (B.x != null) out.push({ x: B.x, z: B.z, c: B.b.color }); for (const [, e] of KT3.karts) out.push({ x: e.x, z: e.z, c: (e.m && e.m.color) || '#fff' }); const D = KT3.drive; if (D) out.push({ x: D.car.x, z: D.car.z, c: (KT3.mine && KT3.mine.userData.kart.col) || '#fff', me: true }); return out; },
  get hud() { const D = KT3 && KT3.drive; if (!D) return null; const c = D.car, o = KT3.order || []; return { v: c.v, lap: Math.max(1, Math.min(D.laps, Math.floor(Math.max(0, c.n - 1) / KTR.CP_N) + 1)), laps: D.laps, n: c.n, cur: D.cur, best: D.best, last: D.lastLap, pos: Math.max(1, o.findIndex(r => r.me) + 1), of: o.length, wrong: c.wrong > 1.2, grass: c.grass, slip: c.slip > 0.35, tt: D.tt, done: D.done, order: o.slice(0, 8), x: c.x, z: c.z, h: c.h, sTot: c.sTot, lat: c.lat || 0 }; },
  // tests: a simple autopilot that drives the ideal line
  set auto(v) { if (KT3) KT3.auto = +v || 0; },
  get bots() { return KT3 ? KT3.bots.map(B => ({ name: B.b.name, s: +(B.s || 0).toFixed(1), fin: B.fin })) : []; },
  get stats() { if (!KT3 || !R) return null; R.info.autoReset = false; R.info.reset(); R.render(KT3.root || KT3.scene, cam); R.info.autoReset = true; return { calls: R.info.render.calls, tris: R.info.render.triangles }; },
  debugCam(p, l, f) { cam.position.set(p[0], p[1], p[2]); cam.lookAt(l[0], l[1], l[2]); cam.fov = f || 55; cam.updateProjectionMatrix(); if (KT3) KT3.freeze = true; }
};

// ---------- the Speedway model: the real track at 1:18 on the casino floor, with karts lapping it all day ----------
const KTM5 = { x: 41.4, z: 118.8, k: 1 / 18, w: 13, d: 8.2, y: 0.72 };   // turned a quarter, where the old Speedway doors were
function speedwayModel5() {
  try {
    const S = KTM5, TR = KTR.TR, k = S.k, g = tableGroup(S.x, S.z, { kind: 'kart', label: 'FELT SPEEDWAY', stand: [-S.d / 2 - 1.3, 0] }); g.rotation.y = -Math.PI / 2;
    let ax = 0, az = 0; { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < TR.N; i++) { x0 = Math.min(x0, TR.X[i]); x1 = Math.max(x1, TR.X[i]); z0 = Math.min(z0, TR.Z[i]); z1 = Math.max(z1, TR.Z[i]); } ax = (x0 + x1) / 2; az = (z0 + z1) / 2; }
    const P = (i, off) => { const j = ((i % TR.N) + TR.N) % TR.N; return [(TR.X[j] + TR.TZ[j] * off - ax) * k, (TR.Z[j] - TR.TX[j] * off - az) * k]; };
    const dark = new THREE.MeshStandardMaterial({ color: 0x14171d, roughness: 0.3, metalness: 0.7 }), red = new THREE.MeshBasicMaterial({ color: 0xff2a1f, toneMapped: false });
    const part = (geo, mat, x, y, z, ry) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (ry) m.rotation.y = ry; g.add(m); return m; };
    shadowy(part(new RoundedBoxGeometry(S.w, S.y, S.d, 3, 0.12), dark, 0, S.y / 2, 0));
    for (const y of [0.12, S.y - 0.1]) part(new THREE.BoxGeometry(S.w + 0.03, 0.045, S.d + 0.03), red, 0, y, 0);
    // grass, the tarmac ribbon, kerbs and the painted line
    const grass = new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(1024, 640, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#2f7a37' : '#37893f'; c.fillRect(i * w / 16, 0, w / 16 + 1, h); } noise(c, w, h, 14000, 0.07); }) });
    const gr = part(new THREE.PlaneGeometry(S.w - 0.3, S.d - 0.3), grass, 0, S.y + 0.004, 0); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = !lite;
    const ribbon = (o0, o1, y, mat, step, dash) => { const v = [], ix = []; for (let i = 0; i <= TR.N; i += step) { const a = P(i, o0), b = P(i, o1); v.push(a[0], y, a[1], b[0], y, b[1]); } const n = v.length / 6; for (let i = 0; i < n - 1; i++) if (!dash || i % (dash * 2) < dash) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 4), 2)); geo.setIndex(ix); geo.computeVertexNormals(); const m = mat.clone(); m.side = THREE.DoubleSide; const o = new THREE.Mesh(geo, m); o.receiveShadow = !lite; g.add(o); };
    const W2 = KTR.W / 2, M1 = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
    ribbon(-W2 - 1.6, W2 + 1.6, S.y + 0.010, M1(0xf2f2f2), 2); ribbon(-W2 - 1.6, -W2, S.y + 0.014, M1(0xd6202a), 2, 2); ribbon(W2, W2 + 1.6, S.y + 0.014, M1(0xd6202a), 2, 2);
    ribbon(-W2, W2, S.y + 0.019, M1(0x34373d), 2); ribbon(-0.35, 0.35, S.y + 0.024, new THREE.MeshBasicMaterial({ color: 0xf6f0dc }), 1, 4);
    // the start line and its gantry
    { const a = P(0, 0), h = TR.H[0], sl = new THREE.Group(); sl.position.set(a[0], S.y + 0.03, a[1]); sl.rotation.y = h; g.add(sl); const w = KTR.W * k;
      const ln = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.16), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (c, W, H) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(i * 16, j * 16, 16, 16); } }) })); ln.rotation.x = -Math.PI / 2; sl.add(ln);
      for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.75, 10), dark); p.position.set(s * (w / 2 + 0.12), 0.37, 0); sl.add(p); }
      const bn = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.22, 0.05), new THREE.MeshBasicMaterial({ color: 0xff2a1f, toneMapped: false })); bn.position.y = 0.78; sl.add(bn); }
    // trees, stands with a crowd, tyre walls
    const rnd = rng5(41), clear = (x, z) => { for (let i = 0; i < TR.N; i += 6) { const p = P(i, 0); if (Math.hypot(p[0] - x, p[1] - z) < 0.72) return false; } return true; };
    const tg = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), 90), tk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.03, 0.16, 6), M1(0x6a4526), 90); let n = 0; const m4 = new THREE.Matrix4(), col = new THREE.Color();
    for (let q = 0; q < 900 && n < 90; q++) { const x = (rnd() - 0.5) * (S.w - 0.8), z = (rnd() - 0.5) * (S.d - 0.8); if (!clear(x, z)) continue; const s = 0.7 + rnd() * 0.8; m4.makeScale(s, s * 1.25, s).setPosition(x, S.y + 0.14 + 0.19 * s, z); tg.setMatrixAt(n, m4); tg.setColorAt(n, col.setHSL(0.3 + rnd() * 0.06, 0.5, 0.22 + rnd() * 0.14)); m4.makeTranslation(x, S.y + 0.08, z); tk.setMatrixAt(n, m4); n++; }
    tg.count = tk.count = n; tg.castShadow = !lite; g.add(tg, tk);
    // a pond, two grandstands full of fans and a pit building
    const spot = (r0) => { for (let q = 0; q < 400; q++) { const x = (rnd() - 0.5) * (S.w - 2.4), z = (rnd() - 0.5) * (S.d - 1.8); let dm = 9; for (let i = 0; i < TR.N; i += 5) { const p = P(i, 0); dm = Math.min(dm, Math.hypot(p[0] - x, p[1] - z)); } if (dm > r0) return [x, z]; } return null; };
    const pond = spot(1.1); if (pond) { const o = part(new THREE.CircleGeometry(0.62, 40), new THREE.MeshStandardMaterial({ color: 0x2f7fb0, roughness: 0.06, metalness: 0.2 }), pond[0], S.y + 0.016, pond[1]); o.rotation.x = -Math.PI / 2; o.scale.set(1.35, 0.85, 1); const e = part(new THREE.RingGeometry(0.6, 0.72, 40), M1(0xd8c9a0), pond[0], S.y + 0.013, pond[1]); e.rotation.x = -Math.PI / 2; e.scale.set(1.35, 0.85, 1); }
    const fans = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), 240); let nf = 0;
    for (const i0 of [Math.round(TR.N * 0.06), Math.round(TR.N * 0.94)]) for (const s of [1, -1]) { const p = P(i0, s * (W2 + 9)); if (Math.abs(p[0]) > S.w / 2 - 0.5 || Math.abs(p[1]) > S.d / 2 - 0.45) continue; const st = new THREE.Group(), a = P(i0, 0); st.position.set(p[0], S.y, p[1]); st.rotation.y = Math.atan2(a[0] - p[0], a[1] - p[1]); g.add(st);
      for (let r = 0; r < 4; r++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1 * (r + 1), 0.14), M1(0xb9bec8)); b.position.set(0, 0.05 * (r + 1), 0.21 - r * 0.14); st.add(b); for (let k = 0; k < 15 && nf < 240; k++) if (rnd() < 0.8) { const lx = -0.77 + k * 0.11, lz = 0.21 - r * 0.14, c = Math.cos(st.rotation.y), sn = Math.sin(st.rotation.y); m4.makeTranslation(p[0] + lx * c + lz * sn, S.y + 0.1 * (r + 1) + 0.035, p[1] - lx * sn + lz * c); fans.setMatrixAt(nf, m4); fans.setColorAt(nf++, col.setHSL(rnd(), 0.75, 0.6)); } }
      const rf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.03, 0.62), red); rf.position.set(0, 0.78, 0); rf.rotation.x = 0.12; st.add(rf); for (const q of [-1, 1]) { const po = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.78, 6), dark); po.position.set(q * 0.86, 0.39, -0.24); st.add(po); } }
    fans.count = nf; g.add(fans);
    // the name, standing on the front edge
    const nm = canvasTex(1400, 170, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#0b0d12'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 italic 108px Arial Black, Arial, sans-serif'; c.fillStyle = '#fff'; c.fillText('FELT SPEEDWAY', w / 2, h / 2 + 6); c.fillStyle = '#ff3a22'; c.fillRect(0, 0, w, 7); c.fillRect(0, h - 7, w, 7); });
    for (const s of [1, -1]) { const b = part(new THREE.PlaneGeometry(4.6, 0.52), new THREE.MeshBasicMaterial({ map: nm, toneMapped: false }), 0, S.y / 2, s * (S.d / 2 + 0.02)); if (s < 0) b.rotation.y = Math.PI; }
    solids.push({ x: S.x, z: S.z, rx: S.d / 2 + 0.2, rz: S.w / 2 + 0.2 });
    // five karts racing on it
    const cars = []; for (let i = 0; i < (lite ? 3 : 6); i++) { const o = ktKart(KTR.RACE.COLORS[i % KTR.RACE.COLORS.length], null, i + 1, 'm' + i); o.scale.setScalar(0.19); o.userData.dyn = true; g.add(o); cars.push({ o, s: i * 26, v: 1.75 + (i * 0.37 % 0.3), off: (i % 3 - 1) * 2.8 }); }
    let last = 0; anim.push(t => { const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; const near = cam.position.distanceTo(g.position) < 60; if (!near) return;
      for (const c of cars) { const i0 = Math.floor(c.s / TR.ds), kv = Math.abs(TR.K[((i0 % TR.N) + TR.N) % TR.N]); c.s = (c.s + dt * c.v * (1 - Math.min(0.45, kv * 9)) / k) % TR.L; const f = c.s / TR.ds, i = Math.floor(f), u = f - i, a = P(i, c.off), b = P(i + 1, c.off); c.o.position.set(a[0] + (b[0] - a[0]) * u, S.y + 0.03, a[1] + (b[1] - a[1]) * u); c.o.rotation.y = TR.H[((i % TR.N) + TR.N) % TR.N]; } needs = true; });
  } catch (e) { console.warn('speedwayModel5', e); }
}
