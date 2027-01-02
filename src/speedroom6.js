
/* =====================================================================================================
   The Speedway as a room of the casino (Dec 24): the aisle from Blast Off ends at a wide opening in the right wall. Behind it is the pit hall,
   open on the far side to the real track. You walk in, get into a kart, and drive out: nobody is ever moved somewhere else.

   The pit hall and the circuit stand in the casino's own coordinates but are a scene of their own (KT3.root, own sun and sky). The opening is a
   window between the two scenes: whichever you stand in is drawn as usual, and the other one is drawn only inside the opening, only while the
   opening is on screen and close. From further away a still picture of it hangs there, which costs one draw. A roller door covers the opening
   until the track has been made ready.
   ===================================================================================================== */
const SR6 = { on: false, ready: false, zc: 60.5, w: 13, h: 6.2, x0: 48.6, x1: 66, z0: 46, z1: 76, H: 8.8, step: 0, open: 0, live: false, f: 0, bays: [50.5, 55.5, 60.5, 65.5, 70.5] };
const KTW = { x: 124, z: 130.5, ry: -Math.PI / 2 }, KTM = new THREE.Matrix4().makeRotationY(KTW.ry).setPosition(KTW.x, 0, KTW.z), KTQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), KTW.ry);
const srYou = () => new THREE.Vector3(60, 0, SR6.zc);   // your kart
// the pit hall and the kart track only: the horse track and the penthouse also lie to the right of the wall, and belong to other scenes
const srIn = () => { if (!SR6.on || !SR6.ready) return false; const c = cam.position; if (c.x <= SR6.x0 - 0.3) return false; if (KT3 && (KT3.on || KT3.fly)) return true;
  return c.x < SR6.x1 + 1 && c.z > SR6.z0 - 1 && c.z < SR6.z1 + 1 && c.y < SR6.H + 1 && !RACE6.on && !PH6.in; };

/* ---------------- the casino side: the hole in the wall, the gate round it, the roller door ---------------- */
// what is left of the right wall from z = a to b, around the opening. mat(len, off, v0, v1) gives the wall's own surface for a stretch of it
function srWall6(a, b, box, mat, CH) {
  const S = SR6, l = S.zc - S.w / 2, r = S.zc + S.w / 2, x = WALL_X + 0.3;
  box(x, CH / 2, (a + l) / 2, 0.6, CH, l - a, mat(l - a, 0, 0, 1)); box(x, CH / 2, (r + b) / 2, 0.6, CH, b - r, mat(b - r, r - a, 0, 1));
  box(x, (CH + S.h) / 2, S.zc, 0.6, CH - S.h, S.w, mat(S.w, l - a, S.h / CH, 1));
}
function speedRoom6() {
  const S = SR6; S.on = G5ON && FRONT_Z > 80; if (!S.on) return; S.live = false; S.door = null;
  const l = S.zc - S.w / 2, r = S.zc + S.w / 2, W = WALL_X, g = new THREE.Group(); scene.add(g);
  const dark = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.35, metalness: 0.75 }), red = new THREE.MeshBasicMaterial({ color: 0xff2a1f, toneMapped: false });
  const add = (geo, m, x, y, z, ry) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; g.add(o); return o; }, IN = -Math.PI / 2;
  // two pylons with light strips, a lit beam and the name over it, big enough to read from Blast Off
  for (const [z, s] of [[l - 0.35, -1], [r + 0.35, 1]]) {
    add(new RoundedBoxGeometry(1.2, S.h + 3.4, 0.9, 2, 0.08), dark, W - 0.3, (S.h + 3.4) / 2, z); for (const k of [-0.2, 0.2]) add(new THREE.PlaneGeometry(0.13, S.h + 2.4), red, W - 0.91, (S.h + 3) / 2, z + k, IN);
    add(new THREE.PlaneGeometry(0.16, S.h), red, W + 0.1, S.h / 2, z - s * 0.46, s > 0 ? Math.PI : 0);
    solids.push({ x: W - 0.3, z, rx: 0.6, rz: 0.45 });
  }
  add(new RoundedBoxGeometry(1.1, 0.5, S.w + 0.6, 2, 0.06), dark, W - 0.3, S.h + 0.2, S.zc); add(new RoundedBoxGeometry(1.1, 0.5, S.w + 0.6, 2, 0.06), dark, W - 0.3, S.h + 3.2, S.zc);
  const sign = canvasTex(2048, 432, (x, w, h) => {
    x.fillStyle = '#0b0d12'; x.fillRect(0, 0, w, h); const c = 36; for (let i = 0; i * c < w; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#eee'; x.fillRect(i * c, j * c, c, c); x.fillRect(i * c, h - (2 - j) * c, c, c); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 italic 212px Arial Black, Arial, sans-serif'; x.shadowColor = '#ff2a1f'; x.shadowBlur = 46; x.fillStyle = '#fff'; x.fillText('FELT SPEEDWAY', w / 2, h / 2 + 6, w - 120); });
  add(new THREE.PlaneGeometry(S.w, 2.5), new THREE.MeshBasicMaterial({ map: sign, toneMapped: false }), W - 0.62, S.h + 1.7, S.zc, IN); add(new THREE.BoxGeometry(0.3, 2.6, S.w + 0.2), dark, W - 0.45, S.h + 1.7, S.zc);
  const chase = canvasTex(512, 16, (x, w, h) => { x.fillStyle = '#200402'; x.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) { x.fillStyle = i % 4 === 0 ? '#ffe6a0' : '#ff3a22'; x.beginPath(); x.arc(i * 16 + 8, 8, 5, 0, 7); x.fill(); } }); chase.wrapS = THREE.RepeatWrapping; chase.repeat.set(3, 1);
  for (const y of [S.h + 0.2, S.h + 3.2]) add(new THREE.PlaneGeometry(S.w + 0.4, 0.24), new THREE.MeshBasicMaterial({ map: chase, toneMapped: false }), W - 0.87, y, S.zc, IN);
  // a chequered runner from the aisle to the pits
  const rt = canvasTex(256, 512, (x, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#15161a' : '#efece4'; x.fillRect(i * 64, j * 64, 64, 64); } }); rt.wrapT = THREE.RepeatWrapping; rt.repeat.set(1, 2);
  const run = add(new THREE.PlaneGeometry(3.4, 13.6), new THREE.MeshStandardMaterial({ map: rt, roughness: 0.8 }), W + 0.6 - 6.8, 0.024, S.zc); run.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  for (const s of [-1, 1]) { const q = add(new THREE.PlaneGeometry(13.6, 0.14), red, W + 0.6 - 6.8, 0.027, S.zc + s * 1.78); q.rotation.x = -Math.PI / 2; }
  // the roller door
  const dt = canvasTex(1024, 512, (x, w, h) => { for (let y = 0; y < h; y += 32) { const q = x.createLinearGradient(0, y, 0, y + 32); q.addColorStop(0, '#5b626c'); q.addColorStop(0.5, '#8d95a0'); q.addColorStop(1, '#3f454d'); x.fillStyle = q; x.fillRect(0, y, w, 32); } x.fillStyle = '#fff'; x.font = '900 italic 120px Arial Black, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PIT HALL', w / 2, h / 2); });
  const door = S.door = add(new THREE.PlaneGeometry(S.w, S.h), new THREE.MeshStandardMaterial({ map: dt, roughness: 0.5, metalness: 0.4 }), W + 0.3, S.h / 2, S.zc, IN); door.userData.dyn = true; S.open = 0; S.bar = { sr6bar: true, x: W + 0.3, z: S.zc, rx: 0.3, rz: S.w / 2 }; solids.push(S.bar); S.moved = 0;
  ANNEX.push({ x0: W - 1.5, x1: S.x0 + 1.5, z0: l + 0.5, z1: r - 0.5 }); ANNEX.push({ x0: S.x0 + 0.7, x1: S.x1 - 0.8, z0: S.z0 + 0.8, z1: S.z1 - 0.8, cam: { x0: W - 6, x1: S.x1 - 0.4, z0: S.z0 + 0.4, z1: S.z1 - 0.4, ceil: S.H - 0.7 } });
  S.gate = srGate6(scene, 'kt'); if (KT3) srFinish6();
  let chaseT = 0; anim.push(t => { if (t - chaseT > 60) { chaseT = t; chase.offset.x = (t * 0.00025) % 1; } });
}
// the window between the two scenes, in three draws: mark where it shows, push that spot back to infinity, draw the other scene there
function srGate6(sc, to) {
  const S = SR6, geo = new THREE.PlaneGeometry(S.w, S.h), pos = o => { o.position.set(S.x0 - (to === 'kt' ? 0 : 0.6), S.h / 2 + 0.014, S.zc); o.rotation.y = Math.PI / 2; o.frustumCulled = false; o.userData.dyn = true; o.visible = false; o.raycast = () => {}; sc.add(o); return o; };
  const base = { side: THREE.DoubleSide, transparent: true, colorWrite: false, stencilWrite: true, stencilRef: 1 };
  const mark = pos(new THREE.Mesh(geo, new THREE.MeshBasicMaterial(Object.assign({ depthWrite: false, stencilZPass: THREE.ReplaceStencilOp }, base)))); mark.renderOrder = -1000;
  const punch = pos(new THREE.Mesh(geo, new THREE.ShaderMaterial(Object.assign({ depthFunc: THREE.AlwaysDepth, depthWrite: true, stencilFunc: THREE.EqualStencilFunc, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.0); gl_FragDepth = 1.0; }' }, base)))); punch.renderOrder = -999;
  punch.onAfterRender = () => { if (SR6.live && !SR6.nest) srNest6(to); };
  const rt = new THREE.WebGLRenderTarget(lite ? 512 : 1024, lite ? 244 : 488, Object.assign({ type: THREE.HalfFloatType, generateMipmaps: false }, lite ? {} : { samples: 4, stencilBuffer: true }));   // the same kind of picture as the main one: for any other kind the graphics chip prepares every paint in the casino again (3 seconds on a MacBook)
  const still = pos(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: rt.texture, side: THREE.DoubleSide, transparent: true, fog: false, toneMapped: !!lite }))); still.renderOrder = -998;
  if (lite) { still.material.toneMapped = false; still.material.onBeforeCompile = h => { h.fragmentShader = h.fragmentShader.replace('#include <colorspace_fragment>', ''); }; still.material.customProgramCacheKey = () => 'still6'; }   // light mode: a copy of what the screen showed, already finished
  for (const o of [mark, punch, still]) if (typeof LEAN !== 'undefined') LEAN.done.add(o.material);
  if (to !== 'kt') { const u = geo.attributes.uv; still.geometry = geo.clone(); void u; } return { mark, punch, still, rt, to, k: 1, shot: false };
}
function srNest6(to) {
  const sb = R.state.buffers.stencil, K = THREE.KeepStencilOp, was = { ac: R.autoClear, nu: R.shadowMap.needsUpdate, pk: POOL6.k.value, set: sb.setTest, bg: scene.background }; SR6.nest = true; R.autoClear = false;
  sb.setTest(true); sb.setMask(0); sb.setFunc(THREE.EqualStencilFunc, 1, 255); sb.setOp(K, K, K); sb.setTest = () => {};
  try { if (to === 'kt') { const bg = KT3.root.background; if (bg && bg.isColor) KT3.root.background = null; SR6.cas.visible = false; POOL6.k.value = 0; R.shadowMap.needsUpdate = R.shadowMap.enabled && SR6.f % 6 === 0; R.render(KT3.root, cam); KT3.root.background = bg; SR6.cas.visible = true; }
    else { scene.background = null; POOL6.k.value = PH6.in ? 0 : 1; R.shadowMap.needsUpdate = false; slim6(() => R.render(scene, cam)); } }
  finally { sb.setTest = was.set; sb.setTest(false); scene.background = was.bg; R.autoClear = was.ac; R.shadowMap.needsUpdate = was.nu; POOL6.k.value = was.pk; SR6.nest = false; }
}
// the still picture: what you see through the opening from the middle of the aisle, framed exactly by it
function srStill6(G) {
  const S = SR6, kt = G.to === 'kt', x = kt ? S.x0 : S.x0 - 0.6, d = kt ? 16 : 13, n = 0.3, c = new THREE.PerspectiveCamera(50, S.w / S.h, n, 1300), ey = 2.6, k = n / d;
  c.position.set(kt ? x - d : x + d, ey, S.zc); c.lookAt(x, ey, S.zc); c.updateMatrixWorld(); c.layers.enable(6); c.updateProjectionMatrix = () => {}; c.projectionMatrix.makePerspective(-S.w / 2 * k, S.w / 2 * k, (S.h - ey) * k, -ey * k, d, 1300); c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  { const kk = 1; c.projectionMatrix.makePerspective(-S.w / 2 * kk, S.w / 2 * kk, S.h - ey, -ey, d, 1300); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }
  const was = R.getRenderTarget(), pk = POOL6.k.value, hid = [G.mark, G.punch, G.still, S.door].filter(o => o && o.visible), tm = R.toneMapping, me0 = me && me.visible; for (const o of hid) o.visible = false; if (me) me.visible = false; if (S.cas) S.cas.visible = false;
  const draw = () => { if (kt) { POOL6.k.value = 0; R.shadowMap.needsUpdate = R.shadowMap.enabled; R.render(KT3.root, c); } else R.render(scene, c); G.shot = true; };
  if (!composer) {   // light mode draws straight to the screen: take the picture there too and copy it, just before the real one is drawn. Into a texture, every paint in the casino would be prepared again (3 seconds on a MacBook)
    const v = R.getViewport(new THREE.Vector4()), pr = R.getPixelRatio(), w = Math.min(512, R.domElement.width), h = Math.min(244, R.domElement.height);
    try { if (!G.shotT) { G.shotT = new THREE.FramebufferTexture(w, h); G.shotT.minFilter = G.shotT.magFilter = THREE.LinearFilter; G.still.material.map = G.shotT; G.rt.dispose(); } R.setRenderTarget(null); R.setViewport(0, 0, G.shotT.image.width / pr, G.shotT.image.height / pr); draw(); R.copyFramebufferToTexture(G.shotT); needs = true; }
    finally { R.setViewport(v); R.setRenderTarget(was); POOL6.k.value = pk; for (const o of hid) o.visible = true; if (me) me.visible = me0; if (S.cas) S.cas.visible = true; }
  } else try { R.setRenderTarget(G.rt); R.toneMapping = THREE.NoToneMapping; draw(); }
  finally { R.setRenderTarget(was); R.toneMapping = tm; POOL6.k.value = pk; for (const o of hid) o.visible = true; if (me) me.visible = me0; if (S.cas) S.cas.visible = true; }
  // seen from the other scene's side of the wall the picture is looked at the right way round
  const m = G.still.material.map, flip = kt; m.wrapS = THREE.RepeatWrapping; m.repeat.x = flip ? -1 : 1; m.offset.x = flip ? 1 : 0; m.needsUpdate = false;
}

/* ---------------- the pit hall ---------------- */
function srHall6(root) {
  const S = SR6, G = new THREE.Group(); root.add(G); S.clut = []; const B = new Map(), put = (m, geo, x, y, z, ry, rx) => { const q = geo.index ? geo.toNonIndexed() : geo.clone(); if (rx) q.rotateX(rx); if (ry) q.rotateY(ry); q.translate(x, y, z); if (!B.has(m)) B.set(m, []); B.get(m).push(q); };
  const box = (m, x, y, z, w, h, d) => put(m, new THREE.BoxGeometry(w, h, d), x, y, z), rb = (m, x, y, z, w, h, d, r) => put(m, new RoundedBoxGeometry(w, h, d, 2, r || 0.05), x, y, z), M = (c, r, mt, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: mt || 0 }, o)), L = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const wall = M(0xe9e6df, 0.8, 0, { emissive: 0xfff2dc, emissiveIntensity: 0.28 }), navy = M(0x13233f, 0.6, 0, { emissive: 0x13233f, emissiveIntensity: 0.25 }), dark = M(0x1a1d24, 0.4, 0.6), steel = M(0xc4c9d0, 0.35, 0.9), roof = M(0x3a3f49, 0.8, 0, { emissive: 0x8892a4, emissiveIntensity: 0.08 }), red = L(0xff2a1f), lit = L(lite ? 0xfff4e0 : 0xfff0d8), cab = M(0xc21d22, 0.35, 0.3), rub = M(0x17181b, 0.9), gold = M(0xc9a14a, 0.3, 0.8);
  const { x0, x1, z0, z1, H, zc } = S, cx = (x0 + x1) / 2, l = zc - S.w / 2, r = zc + S.w / 2, D = x1 - x0;
  // walls with a navy band and a red line, the back one round the opening; the front is open to the track
  for (const [a, b] of [[z0, l], [r, z1]]) { box(wall, x0 + 0.05, H / 2, (a + b) / 2, 0.1, H, b - a); box(navy, x0 + 0.12, 0.7, (a + b) / 2, 0.08, 1.4, b - a); box(red, x0 + 0.15, 1.45, (a + b) / 2, 0.06, 0.07, b - a); } box(wall, x0 + 0.05, (H + S.h) / 2, zc, 0.1, H - S.h, S.w);
  for (const z of [l - 0.15, r + 0.15]) box(dark, x0 - 0.25, S.h / 2, z, 0.9, S.h + 0.3, 0.3); box(dark, x0 - 0.25, S.h + 0.15, zc, 0.9, 0.3, S.w + 0.6);   // the frame of the opening
  for (const [z, s] of [[z0, 1], [z1, -1]]) { box(wall, cx, H / 2, z - s * 0.2, D, H, 0.4); box(navy, cx, 0.7, z + s * 0.04, D, 1.4, 0.08); box(red, cx, 1.45, z + s * 0.06, D, 0.07, 0.06); }
  box(roof, cx + 0.6, H + 0.15, (z0 + z1) / 2, D + 2, 0.3, z1 - z0 + 0.8);
  for (let z = z0 + 3; z < z1; z += 6) { const t = ktTruss(D, 0.5, 14); t.rotateZ(-Math.PI / 2); t.translate(x0, H - 0.5, z); if (!B.has(steel)) B.set(steel, []); B.get(steel).push(t); }
  for (let z = z0 + 6; z < z1; z += 6) for (const x of [x0 + 4.4, x0 + 12.6]) { box(dark, x, H - 0.22, z, 4.8, 0.14, 0.5); box(lit, x, H - 0.31, z, 4.6, 0.05, 0.34); }
  for (const z of [z0 + 0.2, z0 + 7.5, z1 - 7.5, z1 - 0.2]) { rb(dark, x1, H / 2, z, 0.5, H, 0.5); box(red, x1 - 0.27, H / 2, z, 0.03, H - 1, 0.1); } rb(dark, x1, H - 0.55, (z0 + z1) / 2, 0.6, 1.1, z1 - z0);
  // pit wall: low, padded, with a rail
  rb(wall, x1 - 0.1, 0.4, (z0 + z1) / 2, 0.35, 0.8, z1 - z0, 0.08); box(steel, x1 - 0.1, 0.98, (z0 + z1) / 2, 0.07, 0.07, z1 - z0); for (let z = z0 + 1; z < z1; z += 2) box(steel, x1 - 0.1, 0.88, z, 0.05, 0.2, 0.05);
  // tool chests, tyres and a workbench along the side walls
  for (const [z, s] of [[z0 + 0.75, 1], [z1 - 0.75, -1]]) for (let i = 0; i < 4; i++) { const x = x0 + 3.2 + i * 3.7; if (i % 2) { for (let k = 0; k < 4; k++) for (const o of [-0.5, 0.5]) { const t = new THREE.TorusGeometry(0.34, 0.16, 8, 20); put(k === 2 ? cab : rub, t, x + o, 0.17 + k * 0.31, z, 0, Math.PI / 2); } } else { rb(cab, x, 0.62, z, 1.8, 1.05, 0.75); rb(dark, x, 1.18, z, 1.9, 0.08, 0.82, 0.03); for (let k = 0; k < 4; k++) box(steel, x, 0.32 + k * 0.23, z + s * 0.39, 1.5, 0.03, 0.03); } S.clut.push({ x, z, rx: 1, rz: 0.55 }); }
  // the outside: the hall's front, and the casino it belongs to, seen from the track
  rb(gold, x1 + 0.5, H + 0.5, (z0 + z1) / 2, 0.5, 0.5, z1 - z0 + 1); box(wall, x1 + 0.35, H + 1.8, (z0 + z1) / 2, 0.3, 2.3, z1 - z0 + 0.8);
  const fac = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#d9cdb6'; g.fillRect(0, 0, w, h); for (let x = 16; x < w; x += 42) for (let y = 30; y < h - 40; y += 64) { g.fillStyle = '#ffd99a'; g.fillRect(x, y, 22, 40); } g.fillStyle = '#b8954a'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 22, w, 22); }); fac.wrapS = THREE.RepeatWrapping; fac.repeat.set(7, 1);
  const cas = new THREE.Mesh(new THREE.BoxGeometry(6, 26, 200), M(0xffffff, 0.8, 0, { map: fac })); cas.position.set(44.5, 13, 59); G.add(cas); S.cas = cas; { const c = new THREE.Mesh(new THREE.BoxGeometry(7, 1.2, 201), gold); c.position.y = 13.5; cas.add(c); }
  for (const [m, q] of B) { const o = new THREE.Mesh(ktMerge(q), m); o.castShadow = !lite && !m.isMeshBasicMaterial; o.receiveShadow = !lite; G.add(o); }
  // the floor: sealed concrete with painted bays, and the runner carried on to your kart
  const ft = canvasTex(1024, 1766, (g, w, h) => { const k = w / D, Z = z => (z - z0) * k; g.fillStyle = '#70757d'; g.fillRect(0, 0, w, h); noise(g, w, h, 16000, 0.05); g.strokeStyle = 'rgba(30,32,36,.35)'; g.lineWidth = 2; for (let y = 0; y < h; y += 5 * k) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    const c = 1.7 * k / 2; for (let x = 0; x < 9 * k; x += c) for (let j = 0; j < 4; j++) { g.fillStyle = (Math.round(x / c) + j) % 2 ? '#15161a' : '#efece4'; g.fillRect(x, Z(zc) + (j - 2) * c, c + 1, c + 1); }
    S.bays.forEach((z, i) => { g.strokeStyle = '#ffd24a'; g.lineWidth = 0.12 * k; g.strokeRect(9.3 * k, Z(z - 1.9), 5.2 * k, 3.8 * k); g.save(); g.translate(15.6 * k, Z(z)); g.rotate(Math.PI / 2); g.fillStyle = '#fff'; g.font = '900 ' + 1.1 * k + 'px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i === 2 ? 'YOU' : String(i + 1), 0, 0); g.restore(); }); });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(D + 0.6, z1 - z0), new THREE.MeshStandardMaterial({ map: ft, color: 0xffd8a6, roughness: 0.42, metalness: 0.05, envMapIntensity: 0.4, emissive: 0xffe2bc, emissiveMap: ft, emissiveIntensity: lite ? 0 : 0.42 })); fl.rotation.x = -Math.PI / 2; fl.position.set(cx - 0.3, 0.012, (z0 + z1) / 2); fl.receiveShadow = !lite; G.add(fl);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(16, z1 - z0 + 4), M(0x5b5f66, 0.9)); pad.rotation.x = -Math.PI / 2; pad.position.set(x1 + 1.2, 0.004, (z0 + z1) / 2); void pad;
  // signs: the lap records and the live order, the name on the front
  const screen = (tex, w, h, x, y, z, ry) => { const f = new THREE.Mesh(new RoundedBoxGeometry(w + 0.25, h + 0.25, 0.16, 2, 0.05), dark), p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.position.z = 0.09; g.add(f, p); G.add(g); return g; };
  screen(KT3.board.tex, 7, 3.5, cx + 1, 4.6, z0 + 0.2, 0); screen(KT3.tower.tex, 2.3, 5.6, cx - 3, 4.8, z1 - 0.2, Math.PI);
  const nm = canvasTex(2048, 170, (g, w, h) => { g.fillStyle = '#0d1320'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd24a'; g.font = '900 italic 120px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FELT SPEEDWAY  \u00b7  PIT HALL', w / 2, h / 2 + 5, w - 80); });
  const n1 = new THREE.Mesh(new THREE.PlaneGeometry(24, 2), new THREE.MeshBasicMaterial({ map: nm })); n1.position.set(x1 + 0.52, H + 1.85, (z0 + z1) / 2); n1.rotation.y = Math.PI / 2; G.add(n1);
  // the karts: yours in the middle, two on either side, and the old show car on its turntable
  S.karts = S.bays.map((z, i) => { const c = KTR.RACE.COLORS[i === 2 ? 0 : i + 1], k = ktKart(c, null, i === 2 ? 7 : i + 1, 'pit' + i); if (k.userData.kart.drv) k.userData.kart.drv.visible = false; const o = ktBake6(k); if (i === 2) { S.mine = k; k.position.set(60, 0.012, z); k.rotation.y = Math.PI / 2; k.visible = false; G.add(k); } o.position.set(60, 0.012, z); o.rotation.y = Math.PI / 2; o.userData.kind = 'kart'; o.userData.label = 'Get in and race'; o.userData.stand = [-2.6, 0]; G.add(o); return o; });
  { const h = ktBake6(ktKart('#e23b3b', null, 1, 'door')); h.scale.setScalar(1.7); h.position.set(x0 + 3.6, 0.34, z1 - 4.2); S.hero = h; G.add(h); const p = new THREE.Mesh(new THREE.CylinderGeometry(2, 2.1, 0.32, 40), dark); p.position.set(x0 + 3.6, 0.16, z1 - 4.2); G.add(p); const q = new THREE.Mesh(new THREE.TorusGeometry(2.03, 0.04, 6, 60), red); q.rotation.x = Math.PI / 2; q.position.set(x0 + 3.6, 0.33, z1 - 4.2); G.add(q); }
  return G;
}
// a kart as one shape in its own colours: for the ones nobody is driving
function ktBake6(k) {
  k.updateMatrixWorld(true); const L = [], SH = [], by = new Map(), hid = new Set(), c = new THREE.Color(); k.traverse(o => { if (!o.visible || hid.has(o.parent)) hid.add(o); }); const inv = k.matrixWorld.clone().invert(), g = new THREE.Group();
  k.traverse(o => { if (!o.isMesh || hid.has(o)) return; const m = [].concat(o.material)[0], M = inv.clone().multiply(o.matrixWorld); if (m.map || m.transparent || o.isInstancedMesh) { const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(M); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); SH.push(q); if (!by.has(m)) by.set(m, []); by.get(m).push(q); return; }
    const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), out = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) out.setAttribute(n, q.attributes[n] || new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); if (out.attributes.position.isInterleavedBufferAttribute) return; out.applyMatrix4(M); c.copy(m.color || new THREE.Color(1, 1, 1)); if (m.metalness > 0.7) c.multiplyScalar(0.75); const a = new Float32Array(out.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; } out.setAttribute('color', new THREE.BufferAttribute(a, 3)); L.push(out); });
  for (const [m, q] of by) g.add(new THREE.Mesh(ktMerge(q), m));
  if (!lite) { const s = new THREE.Mesh(ktMerge(SH.concat(L).map(q => { const p = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) p.setAttribute(n, q.attributes[n]); return p; })), ktMat('bakedShade', () => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }))); s.castShadow = true; g.add(s); }   // one piece throws the whole shadow
  if (L.length) g.add(new THREE.Mesh(ktMerge(L), ktMat('baked', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.15 })))); return g;
}

/* ---------------- getting it ready, one piece at a time, once you are in the casino ---------------- */
function srReady6(t) {
  const S = SR6; if (S.ready || !KTR || LEAN.warm || !calmed6()) return; if (!S.at) { S.at = t + (navigator.webdriver ? 300 : 2500); return; }
  if (t < S.at) return; const near = Math.hypot(mePos.x - S.x0, mePos.z - S.zc) < 36, busy = roam && Math.hypot(MV.vx, MV.vz) > 0.5 || walk || camAnim; if (!near && (t < S.at + 45000 || busy && t < S.at + 90000)) return;   // when you head there; otherwise not in the first minute (it was the stutter 15 seconds after getting in), and then while you stand still
  try {
    if (!KT3) { ktEnsure6(); return; }
    // one kind of paint at a time, each ready before the next one starts: all 50 together froze a MacBook for over three seconds
    if (!S.comp) { S.comp = 1; S.todo = []; const seen = new Set(); KT3.root.traverse(o => { if (o.material) for (const m of [].concat(o.material)) { const k = m.uuid + (o.isInstancedMesh ? 1 : 0) + (o.receiveShadow ? 1 : 0); if (!seen.has(k)) { seen.add(k); S.todo.push(o); } } }); S.all = S.todo.slice(); S.tex = new Set(); S.at2 = t; return; }
    if (S.comp === 1) {
      if (t - (S.ask || 0) < (near ? 60 : 130)) return; S.ask = t; if (t - S.at2 < 20000 && R.info.programs.slice(S.had || 0).some(p => !p.isReady())) return; S.had = R.info.programs.length;
      while (S.todo.length && R.info.programs.length === S.had) { const o = S.todo.pop(), was = R.getRenderTarget(); if (composer) R.setRenderTarget(composer.main); R.compile(o, cam, KT3.root); R.setRenderTarget(was); let big = 0; for (const m of [].concat(o.material)) for (const k of ['map', 'normalMap', 'roughnessMap', 'emissiveMap', 'alphaMap']) { const x = m[k]; if (x && x.image && !x.isRenderTargetTexture && !S.tex.has(x)) { S.tex.add(x); R.initTexture(x); big = 1; } } if (big) return; }
      if (S.todo.length || R.info.programs.length !== S.had) return; S.comp = 2; return;
    }
    // then each one is drawn once where nobody sees it: the graphics chip finishes its work on a paint only at the first drawing
    if (S.comp === 2) { if (t - (S.ask || 0) < (near ? 50 : 110)) return; S.ask = t; if (S.all.length) { srOnce6(S.all.pop()); return; } S.comp = 3; return; }
    if (S.comp === 3) { S.comp = 4; srStill6(S.gate); return; }
    srFinish6();
  } catch (e) { console.warn('speedway room', e); S.ready = false; S.at = Infinity; }
}
function srOnce6(o) {
  if (!SR6.eye) { const c = SR6.eye = new THREE.PerspectiveCamera(1, 1, 0.01, 0.02); c.position.set(0, 900, 0); c.lookAt(0, 1000, 1); c.updateMatrixWorld(); c.layers.set(31); KT3.root.traverse(l => { if (l.isLight) l.layers.enable(31); }); }
  const was = R.getRenderTarget(), sh = R.shadowMap.needsUpdate, fc = o.frustumCulled, bg = KT3.root.background, tm = R.toneMapping; o.layers.enable(31); o.frustumCulled = false; R.shadowMap.needsUpdate = false; KT3.root.background = null;
  try { R.setRenderTarget(composer ? composer.main : null); R.render(KT3.root, SR6.eye); }
  finally { o.layers.disable(31); o.frustumCulled = fc; KT3.root.background = bg; R.toneMapping = tm; R.setRenderTarget(was); R.shadowMap.needsUpdate = sh; needs = true; }
}
function ktEnsure6() {
  if (KT3) return; KT3 = ktBuild(); KT3.camMode = 0; KT3.orbitA = 0; KT3.ghostRec = KT_GHOST;
  if (!SR6.on) return;
  // everything of the track goes into one group that stands where the track really is
  const root = KT3.root = KT3.scene, site = KT3.scene = new THREE.Group(); for (const c of root.children.slice()) site.add(c); KTM.decompose(site.position, site.quaternion, site.scale); root.add(site); srPack6(site); root.backgroundRotation.y = root.environmentRotation.y = KTW.ry; KT3.people = new THREE.Group(); root.add(KT3.people);
  KT3.homeAt = { x: SR6.zc - KTW.z, z: KTW.x - 60, h: 0 }; srHall6(root); KT3.gate = srGate6(root, 'floor'); ktPaintBoard((window.KTS || {}).top || []);
}
// the pieces of the track that never move and share a material are drawn as one
function srPack6(site) {
  site.updateMatrixWorld(true); const inv = site.matrixWorld.clone().invert(), no = new Set([KT3.sunDisk]), by = new Map(); for (const p of KT3.lamps) for (const l of p) no.add(l); if (KT3.fans) no.add(KT3.fans.m);
  const walk = o => { if (!o.visible || no.has(o) || o === KT3.ghost || o.isInstancedMesh) return; if (o.isMesh && !Array.isArray(o.material) && !o.material.transparent && !o.renderOrder && !o.children.length && !o.material.vertexColors && !o.userData.dyn) { const g = o.geometry.attributes; if (g.position && g.normal && !g.color) { const k = o.material.uuid + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0); if (!by.has(k)) by.set(k, []); by.get(k).push(o); } } for (const c of o.children) walk(c); }; for (const c of site.children) walk(c);
  let n = 0; for (const L of by.values()) { if (L.length < 2) continue; const G = L.map(o => { const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.applyMatrix4(inv.clone().multiply(o.matrixWorld)); return q; }), m = new THREE.Mesh(ktMerge(G), L[0].material); m.castShadow = L[0].castShadow; m.receiveShadow = L[0].receiveShadow; site.add(m); for (const o of L) o.removeFromParent(); n += L.length - 1; }
  SR6.packed = n;
}
function srFinish6() {   // the casino can also be built again while the track stays
  const S = SR6; if (!KT3.root) return; for (const o of S.karts) if (!picks.includes(o)) picks.push(o); const add = S.karts.map(o => ({ x: o.position.x, z: o.position.z, rx: 1.35, rz: 0.75 })).concat(S.clut, { x: S.x0 + 3.6, z: S.z1 - 4.2, r: 2.1 }); solids.push(...add);
  if (obst) for (const o of add) obst.push(o.r ? Object.assign({}, o) : Object.assign({ box: true }, o));   // never rebuild that list: the merged floor pieces no longer hold their shapes here
  ktExhibit6(Date.now() + ktOff); ktStep6(performance.now(), 0.016); if (S.comp !== 4) srStill6(S.gate); srStill6(KT3.gate); S.ready = true;
}

/* ---------------- every frame ---------------- */
const SRF = new THREE.Frustum(), SRM = new THREE.Matrix4(), SRB = new THREE.Box3();
function srStep6(t, dt) {
  const S = SR6; if (!S.on) return; if (!S.ready) return srReady6(t);
  if (S.open < 1) { S.open = Math.min(1, S.open + dt / 1600); const k = S.open * S.open * (3 - 2 * S.open); S.door.scale.y = Math.max(0.001, 1 - k); S.door.position.y = S.h - S.h * (1 - k) / 2; if (S.open >= 1) { S.door.visible = false; if (S.want) { S.want = false; if (roam && !meY && Math.hypot(mePos.x - 42, mePos.z - S.zc) < 2) FELT_CASINO.goTo('speedway'); }   /* you came before it was built: in you go */ for (const L of [solids, obst || []]) { const i = L.findIndex(o => o.sr6bar); if (i >= 0) L.splice(i, 1); } } }
  // people past the opening are lit and drawn with the pit hall
  const mv = (o, x) => { if (!o) return; const inn = x > S.x0, P = KT3.people; if (inn === (o.parent === P)) return; if (inn) { o.userData.sr6 = o.parent; if (HD6 && o.userData.rig) HD6.drop(o); P.add(o); } else (o.userData.sr6 || scene).add(o); if (typeof SLIM6 === 'object') SLIM6.dirty = true; };
  if (me) for (const o of [me, meTag, meBlob]) mv(o, me.position.x); for (const e of peers.values()) for (const o of [e.av, e.tag, e.ring]) mv(o, e.av.position.x);
  const inn = srIn(), G = inn ? KT3.gate : S.gate, O = inn ? S.gate : KT3.gate, gx = G.mark.position.x; O.mark.visible = O.punch.visible = O.still.visible = false;
  cam.updateMatrixWorld(); SRF.setFromProjectionMatrix(SRM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); SRB.min.set(gx - 0.05, 0, S.zc - S.w / 2); SRB.max.set(gx + 0.05, S.h, S.zc + S.w / 2);
  const seen = SRF.intersectsBox(SRB), d = Math.hypot(Math.max(0, Math.abs(cam.position.z - S.zc) - S.w / 2), cam.position.x - gx), near = seen && d < (S.live ? 17 : 15) && !PH6.in && !(KT3.on && (KT3.drive || KT3.watch));
  S.live = near; S.f++; G.mark.visible = G.punch.visible = near; G.k = near ? Math.max(0, G.k - dt / 350) : 1; G.still.visible = seen && G.k > 0.01; G.still.material.opacity = G.k;
  if ((inn || near) && !(KT3.on && (KT3.drive || KT3.watch))) { ktStep6(t, dt / 1000); if (S.hero) S.hero.rotation.y = t * 0.0004; }
}
// the picture for this frame; false: the casino draws itself as usual
function srDraw6() {
  if (!srIn()) return false; if (R.shadowMap.enabled) R.shadowMap.needsUpdate = SR6.f % 2 === 0; ktRender(); return true;
}
// a race that never stops, so there is always something to watch from the pit wall
function ktExhibit6(now) {
  const X = KT3.exh; if (X && KT3.race === X && now < X.t0 + X.end + 6000) return; ktClearKarts(); const C = KTR.RACE.COLORS, N = KTR.RACE.BOT_NAMES, o = Math.floor(Math.random() * N.length), st = { id: -1, mode: 'race', laps: 5, t0: now + 4200, members: [], botList: [] }; let end = 0; KT3.baked = KT3.baked || [];
  for (let k = 0; k < 6; k++) { const b = { name: N[(k + o) % N.length], color: C[(k + 1) % C.length], slot: k, fac: 0.86 + Math.random() * 0.1, react: Math.random() * 400, lane: +((Math.random() - 0.5) * 5).toFixed(2) }, obj = KT3.baked[k] || (KT3.baked[k] = ktBake6(ktKart(b.color, null, k + 1, 'exh' + k))), g = KTR.gridSlot(k), sim = KTR.simDrive(b.fac, st.laps, g.s, b.react); st.botList.push(b); KT3.scene.add(obj); end = Math.max(end, sim.t); KT3.bots.push({ b, obj, D: sim.D, fin: sim.t, lane0: g.off, s: g.s, lastS: g.s }); }
  st.end = end; KT3.exh = KT3.race = st;
}
function ktStep6(t, dt) {
  dt = Math.min(0.1, dt); const now = Date.now() + ktOff; ktExhibit6(now); const st = KT3.race; ktLamps(st, now); ktBotsStep(now, st, dt); ktPuffStep(dt); if (t - ktTowerT > 700) { ktTowerT = t; KT3.order = ktOrder(); ktPaintTower(KT3.order); }
  // the sun's shadow box stays over the pits and the start line
  if (KT3.sun) { const c = new THREE.Vector3(Math.max(62, cam.position.x), 0, Math.max(SR6.z0, Math.min(SR6.z1, cam.position.z))).applyMatrix4(KTMI); srSun6(c); }
}
const KTMI = KTM.clone().invert();
function srSun6(c) { if (lite) KT3.sun.position.set(c.x - 80, 120, c.z + 60); else { KT3.sun.position.copy(c).addScaledVector(KT_SUN, 150); if (KT3.sunDisk) KT3.sunDisk.position.copy(cam.position).applyMatrix4(KTMI).addScaledVector(KT_SUN, 900); } KT3.sun.target.position.copy(c); KT3.sun.target.updateMatrixWorld(); }
// the race camera works in track places; this puts it where the track stands, and glides there from wherever the camera was
function srCam6(t) {
  cam.position.applyMatrix4(KTM); cam.quaternion.premultiply(KTQ); const F = KT3.fly; if (!F) return; if (!F.t0) F.t0 = t; const k = Math.min(1, (t - F.t0) / F.dur), e = ease(k);
  cam.position.lerpVectors(F.p, cam.position, e); cam.position.y += Math.sin(e * Math.PI) * F.up; cam.quaternion.slerpQuaternions(F.q, cam.quaternion, e); if (k >= 1) KT3.fly = null;
}
const srFly6 = (dur, up) => { KT3.fly = { p: cam.position.clone(), q: cam.quaternion.clone(), t0: 0, dur, up }; };

/* ---------------- getting in and out ---------------- */
const srNear6 = () => SR6.on && SR6.ready && mePos.x > SR6.x0 - 4 && Math.abs(mePos.z - SR6.zc) < 17 && !meY;
function srSeat6(on) {   // you sit in your kart, and your standing self steps out of the picture
  const S = SR6, k = S.mine; k.visible = on; S.karts[2].visible = !on; if (S.driver) { S.driver.parent && S.driver.parent.remove(S.driver); S.driver = null; } if (me) for (const o of [me, meTag, meBlob]) if (o) o.visible = !on;
  if (on && typeof avatar === 'function') { const d = S.driver = avatar(me && me.userData.look || null, { seed: 'me' }); d.scale.setScalar(0.62); d.position.set(0, 0.05, -0.32); k.userData.kart.body.add(d); rigState(d, 'sit'); }
}
function srMenuCam6(dur, done) {   // the camera beside the pit wall, looking back at your kart
  const y = srYou(), a = new THREE.Vector3(y.x + 4.6, 2.1, y.z - 4.4), b = new THREE.Vector3(y.x - 0.6, 0.9, y.z + 0.6), look = new THREE.Vector3(); cam.getWorldDirection(look); look.multiplyScalar(5).add(cam.position); lookNow.copy(look);
  camAnim = { fromP: cam.position.clone(), toP: a, fromL: look, toL: b, fromF: cam.fov, toF: 50, t0: performance.now(), dur, done };
}
function srEnter6() {
  if (!SR6.ready) { ktEnsure6(); srFinish6(); SR6.open = 0.999; }
  KT3.on = true; KT3.drive = null; KT3.freeze = false; try { unlockMouse(); } catch (e) {} if (roam) endRoam(); if (seated) standUp(); walk = null; camHeld = true;
  if (!srNear6()) { meY = 0; mePos.set(57.4, 0, SR6.zc); cam.position.set(53, 2.6, SR6.zc); cam.lookAt(60, 1, SR6.zc); }   // a friend's invitation from the other end of the casino
  mePos.set(57.2, 0, SR6.zc + 1.2); if (me) { me.position.set(mePos.x, 0, mePos.z); me.rotation.y = Math.PI / 2; } srSeat6(true); srMenuCam6(1100); ktSoundOn(); return true;
}
function srExit6() {
  KT3.on = false; KT3.drive = KT3.watch = null; if (KT3.race && KT3.race !== KT3.exh) { KT3.race = null; ktClearKarts(); } KT3.fly = null; for (const k in KTK) KTK[k] = false; ktSound(0, 0, 0); srSeat6(false); mePos.set(57.2, 0, SR6.zc + 1.2); meY = 0; me.position.set(mePos.x, 0, mePos.z); roamYaw = Math.PI / 2;
  const e = 0.36 + roamPitch, ds = 4.4 * roamZoom, look = new THREE.Vector3(); cam.getWorldDirection(look); look.multiplyScalar(5).add(cam.position);
  camAnim = { fromP: cam.position.clone(), toP: new THREE.Vector3(mePos.x + Math.cos(e) * ds, 1.4 + Math.sin(e) * ds, mePos.z), fromL: look, toL: new THREE.Vector3(mePos.x - 4, 1.6, mePos.z), fromF: cam.fov, toF: 58, t0: performance.now(), dur: 900, done: () => { camHeld = false; roam = null; startRoam(); } };
}
function srBack6() { if (KT3.race !== KT3.exh) { ktClearKarts(); KT3.race = null; } srSeat6(true); camHeld = true; srMenuCam6(1500); }   // the race is over: back to the pits
// the way in on foot: through the opening, never through the wall
function srPath6(dst) {
  const S = SR6; if (!S.on || (mePos.x < 47 && dst.x < 47)) return null; const V = x => new THREE.Vector3(x, 0, S.zc), at = new THREE.Vector3(mePos.x, meY, mePos.z), a = mePos.x > 48, b = dst.x > 48; if (a && b) return [at, dst.clone()];
  if (b) return (navPath2(at, V(46)) || [at, V(46)]).concat([V(51), dst.clone()]); return [at, V(51)].concat(navPath2(V(46), dst) || [V(46), dst.clone()]);
}
