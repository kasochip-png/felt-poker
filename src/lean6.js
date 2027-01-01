
/* ================= light on the graphics chip =================
   A real graphics chip has to prepare a program for every KIND of material before it can draw it, and the big one (the one that
   works out light) takes a fifth of a second on a Mac. The floor once had 365 kinds, each lit by 23 lamps: the page froze for minutes.
   So: (1) the lamps over the pits are painted into one small map of the floor, and every surface reads its lamp light from there;
   (2) materials are brought down to a few kinds by giving them plain white stand-ins for the pictures they don't have;
   (3) everything is prepared behind the loading screen, in the background, before the first picture is drawn;
   (4) nothing that happens later (lower quality, another room) may change what a program depends on. Check with FELT_CASINO._dbg.lean(). */
const LEAN = { white: null, flat: null, done: new WeakSet(), warm: null };
function leanTex() {
  if (LEAN.white) return; const c = document.createElement('canvas'); c.width = c.height = 2; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 2, 2);
  LEAN.white = new THREE.CanvasTexture(c); LEAN.white.colorSpace = THREE.SRGBColorSpace; LEAN.white.generateMipmaps = false; LEAN.white.minFilter = THREE.LinearFilter;
  LEAN.flat = new THREE.DataTexture(new Float32Array([0.5, 0.5, 1, 1]), 1, 1, THREE.RGBAFormat, THREE.FloatType); LEAN.flat.minFilter = LEAN.flat.magFilter = THREE.NearestFilter; LEAN.flat.needsUpdate = true;
}
// one material, brought to the nearest common kind. It looks the same: white times a colour is that colour, a flat bump is no bump.
function leanMat(m) {
  if (!m || LEAN.done.has(m)) return; LEAN.done.add(m);
  if (lite) { if (m.isMeshStandardMaterial && m.metalness > 0.2 && !m.envMap) { m.metalness = 0; m.roughness = Math.max(0.45, m.roughness); } return; }   // light mode has no room to mirror: metal there was black, so it is painted gold instead
  leanTex(); const W = LEAN.white;
  if (m.isMeshStandardMaterial) {
    if (m.isMeshPhysicalMaterial) { m.sheen = 0; m.iridescence = 0; if (!m.clearcoat) m.clearcoat = 0.001; }
    if (m.map || m.normalMap || m.roughnessMap || m.emissiveMap || m.metalnessMap || m.transparent || m.side !== THREE.FrontSide || m.vertexColors || m.isMeshPhysicalMaterial || m.alphaTest || m.flatShading) {
      if (!m.map) m.map = W; if (!m.normalMap && !m.bumpMap) m.normalMap = LEAN.flat; if (!m.roughnessMap) m.roughnessMap = W; if (!m.emissiveMap) m.emissiveMap = W; if (!m.metalnessMap) m.metalnessMap = W;
    }
    m.fog = true; if (m.transparent) m.forceSinglePass = true;
  } else if (m.isMeshBasicMaterial) { if (!m.map && !m.alphaMap) m.map = W; }
}
// flat things lying on the ground floor (mats, inlays, rugs) get the same head start towards the camera as the marble slabs (slab() in casino5.js).
// Without it a slab lower down can win from a distance: the thing shows up close and is swallowed further off, with a hard line in between.
function flatFix6(root) {
  root.updateMatrixWorld(true); const flat = [], slabs = [], done = new Map(), users = new Map();
  root.traverse(o => { if (o.material) for (const m of [].concat(o.material)) users.set(m, (users.get(m) || 0) + 1); if (!o.isMesh || o.isInstancedMesh || !o.geometry || Array.isArray(o.material)) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox.clone().applyMatrix4(o.matrixWorld); if (!(b.max.y - b.min.y < 0.003) || b.max.y < 0.003 || b.max.y > 0.045) return; (o.material.polygonOffset ? slabs : flat).push([o, b]); });
  for (const [o, b] of flat) {
    if (!slabs.some(([, s]) => s.max.y < b.max.y && s.max.x > b.min.x + 0.05 && s.min.x < b.max.x - 0.05 && s.max.z > b.min.z + 0.05 && s.min.z < b.max.z - 0.05)) continue;
    const y = Math.round(b.max.y * 1000) / 1000, k = o.material.uuid + y; let m = done.get(k);
    if (!m) { m = o.material; if (users.get(m) > 1) { m = m.clone(); if (Object.prototype.hasOwnProperty.call(o.material, 'onBeforeCompile')) m.onBeforeCompile = o.material.onBeforeCompile; m.userData = o.material.userData; } m.polygonOffset = true; m.polygonOffsetFactor = -y * 100; m.polygonOffsetUnits = -y * 400; done.set(k, m); }
    o.material = m;
  }
  LEAN.flat6 = done.size;
}
function leanAll(root) {
  if (lite) { root.traverse(o => { if (o.material) for (const m of [].concat(o.material)) leanMat(m); }); return; } const w = new THREE.Color(1, 1, 1);
  root.traverse(o => { if (!o.material) return; for (const m of [].concat(o.material)) leanMat(m); if (o.isInstancedMesh && !o.instanceColor && o.count) { const n = o.count; o.count = o.instanceMatrix.count; for (let i = 0; i < o.count; i++) o.setColorAt(i, w); o.count = n; } });
}
// ---- the lamps, painted into a map: colour of the light coming down at every spot of the floor, and how high up it still reaches
const POOL6 = { map: { value: null }, k: { value: 0 }, box: [-56, -52, 112, 176], lamps: [] };
const lamp6 = o => { POOL6.lamps.push(o); };
function poolMap6(sc) {
  if (lite) return; const L = []; sc.traverse(o => { if ((o.isSpotLight || o.isPointLight) && !L.includes(o)) L.push(o); }); const p = new THREE.Vector3(), t = new THREE.Vector3(), W = 224, H = 352, D = new Float32Array(W * H * 4), [x0, z0, w, h] = POOL6.box;
  const S = L.map(o => { o.updateWorldMatrix(true, false); p.setFromMatrixPosition(o.matrixWorld); const s = { x: p.x, y: p.y, z: p.z, c: o.color.clone().multiplyScalar(o.intensity), cut: o.distance, dec: o.decay }; if (o.isSpotLight) { o.target.updateWorldMatrix(true, false); t.setFromMatrixPosition(o.target.matrixWorld).sub(p).normalize(); s.d = t.clone(); s.co = Math.cos(o.angle); s.ci = Math.cos(o.angle * (1 - o.penumbra)); } if (o.parent) o.parent.remove(o); if (o.target && o.target.parent) o.target.parent.remove(o.target); return s; }).filter(s => s.y < 9 && s.y > 5 || s.y > 15);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = x0 + (i + 0.5) / W * w, z = z0 + (j + 0.5) / H * h, k = (j * W + i) * 4;
    for (const s of S) { const dx = x - s.x, dy = 1 - s.y, dz = z - s.z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2); if (s.cut && d > s.cut) continue; let a = 1 / Math.max(Math.pow(d, s.dec), 0.01); if (s.cut) { const q = Math.max(0, 1 - Math.pow(d / s.cut, 4)); a *= q * q; } if (s.d) { const c = (dx * s.d.x + dy * s.d.y + dz * s.d.z) / d; if (c <= s.co) continue; const q = Math.min(1, (c - s.co) / (s.ci - s.co)); a *= q * q * (3 - 2 * q); } a *= -dy / d; D[k] += s.c.r * a; D[k + 1] += s.c.g * a; D[k + 2] += s.c.b * a; }
  }
  const half = new Uint16Array(D.length); for (let i = 0; i < D.length; i++) half[i] = THREE.DataUtils.toHalfFloat(Math.min(D[i], 60)); if (POOL6.map.value) POOL6.map.value.dispose();
  const T2 = new THREE.DataTexture(half, W, H, THREE.RGBAFormat, THREE.HalfFloatType); T2.minFilter = T2.magFilter = THREE.LinearFilter; T2.needsUpdate = true; POOL6.map.value = T2; POOL6.k.value = 1;
}
// ---- getting everything ready behind the loading screen: returns true once the floor may be drawn
const mark6 = n => { try { performance.mark('felt: ' + n); } catch (e) {} };   // read by e2e/load-time.js
function warmStart6() { mark6('floor built'); LEAN.warm = { at: 0, t0: performance.now() }; envLoad5(); hurry6(); }
// Behind the loading screen the next step doesn't wait for the screen to be ready for a picture: while the graphics chip is busy with the floor's
// pictures that alone was up to a second of doing nothing.
function hurry6() { if (LEAN.tick) return; LEAN.tick = setTimeout(() => { LEAN.tick = 0; if (!mounted || !LEAN.warm || document.hidden) return; cancelAnimationFrame(raf); frame(performance.now()); }, LEAN.warm && LEAN.warm.at === 1 ? 100 : 0); }
function warmStep6() {
  const w = LEAN.warm; if (!w) return true; if (BT6 && !BT6.ready) return false; if (WAIT6 > 0 && !w.at) return false; if (!w.at && envWait5()) return false;
  if (!w.at) { mark6('floor merged');
    if (BT6) { BT6.fineLook(true); } const L = []; scene.traverse(o => { if (o.material && o.layers.mask & 1) L.push(o); }); L.push(...late6()); for (const o of L) for (const m of [].concat(o.material)) leanMat(m); if (G5ON) envBaked5();
    const was = R.getRenderTarget(); if (composer) { composer.setSize(mounted.clientWidth || innerWidth, mounted.clientHeight || innerHeight); R.setRenderTarget(composer.main); }
    try { R.compile({ traverse: f => L.forEach(f), traverseVisible() {} }, cam, scene); } catch (e) { console.warn('prepare', e); } R.setRenderTarget(was); w.at = 1; w.n = 0; mark6('shaders asked for'); return false;
  }
  // Ask only a few times a second. Asking the graphics chip "done yet?" on every turn of the loop kept it so busy that a MacBook needed 43 seconds instead of 5.
  if (w.at === 1) { const now = performance.now(); if (now - (w.ask || 0) < 200) return false; w.ask = now; if (now - w.t0 < 90000 && R.info.programs.some(p => !p.isReady())) return false; w.at = 2; w.ms = performance.now() - w.t0 | 0; mark6('shaders ready'); return false; }
  if (w.at === 2) { if (G5ON && !ENVB.on) envCapture5(); if (BT6) try { drawAll6(); } catch (e) { console.warn('draw all', e); } shadowDirty = Math.max(shadowDirty, 2); LEAN.ms = w.ms; LEAN.n = R.info.programs.length; Q.warm = 0; LEAN.warm = null; mark6('all drawn once'); LOD_SAME.clear(); needs = true; }
  return true;
}
// A few games bring out things of a kind that is nowhere on the floor before you sit down (the trophy, the race, the shooting gallery, the video slots).
// Their programs are made here with all the others; before, each one was a small pause the first time you opened that game.
function late6() {
  const g = new THREE.PlaneGeometry(1, 1), t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(12).fill(1), 3)); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  const M = [new THREE0.MeshStandardMaterial({ vertexColors: true, ...(lite ? {} : { map: t, normalMap: t, emissiveMap: t, roughnessMap: t, metalnessMap: t }) }), new THREE.MeshBasicMaterial({ map: t, vertexColors: true, toneMapped: false }), new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false, side: THREE.DoubleSide })].map(m => new THREE.Mesh(g, m));
  for (const o of [{ fog: false, toneMapped: false }, {}]) M.push(new THREE.Sprite(new THREE.SpriteMaterial(Object.assign({ map: t, transparent: true }, o)))); LEAN.done.add(M[0].material); M[0].receiveShadow = true; return M;
}
// Everything in the casino is drawn once while the loading screen is up, by a camera that looks away from it: a graphics chip gets a material, a shape
// or a picture ready the first time it is really used, and that was a hiccup of a quarter to half a second at every place you visited for the first time.
function drawAll6() {
  const c = new THREE.PerspectiveCamera(1, 1, 0.01, 0.02), was = R.getRenderTarget(), sh = R.shadowMap.needsUpdate; c.position.set(0, 900, 0); c.lookAt(0, 1000, 1); c.updateMatrixWorld(); c.layers.enable(6);
  PAGE6.all = true; R.shadowMap.needsUpdate = false; const t = performance.now(); if (composer) R.setRenderTarget(composer.main);
  try { R.render(scene, c); } finally { PAGE6.all = false; R.setRenderTarget(was); R.shadowMap.needsUpdate = sh; LEAN.all = [performance.now() - t | 0, R.info.render.calls, R.info.render.triangles]; }
}
// the graphics chip is still busy with all that when the last of it is handed over, and the first real picture waits for it (over 2 seconds on a
// MacBook). The loading screen stays up until a few pictures in a row came quickly, or as quickly as this machine manages.
const CALM6 = { n: 0, at: 0, d: [] };
function calm6(dt) { if (LEAN.warm || BT6 && !BT6.ready) { CALM6.n = CALM6.at = CALM6.d.length = 0; return; } if (CALM6.n > 5) return; if (!CALM6.at) CALM6.at = performance.now(); needs = true; CALM6.n = dt < 90 ? CALM6.n + 1 : 0;
  // a slow machine never gets under 90 ms: four pictures in a row that took about the same time are as calm as it gets
  const D = CALM6.d; D.push(dt); if (D.length > 4) D.shift(); if (D.length === 4 && Math.max(...D) < 1.5 * Math.min(...D)) CALM6.n = 9;
  // still over 24 ms a picture: turn the extras down now, while nobody sees it, not in the middle of the first walk. tune() puts them back if it did not help
  if (CALM6.n > 5 && !CALM6.set) { CALM6.set = true; const ms = D.reduce((a, b) => a + b, 0) / D.length; if (ms > 24 && composer && !Q.hq && !Q.all && Q.near < 1.6) { Q.prev = ms; Q.step++; all6(); CALM6.n = D.length = 0; } } }
// what this machine settled on last time, so a second visit starts smooth (kept for a week: a faster browser or a charger can change it)
function keepQ6() { try { localStorage.setItem('feltQ6', JSON.stringify({ t: Date.now(), near: Q.near, fx: Q.fx, bloom: Q.bloom, mir: Q.mir, dpr: Q.dpr, all: !!Q.all })); } catch (e) {} }
function lastQ6() { try { const s = JSON.parse(localStorage.getItem('feltQ6') || 'null'); if (!s || !(Date.now() - s.t < 6048e5) || !(s.dpr >= 0.75)) return; Q.near = s.near === 1.6 ? 1.6 : 1; Q.fx = s.fx !== false; Q.bloom = s.bloom !== false; Q.mir = s.mir !== undefined ? !!s.mir : !s.all; Q.all = !!s.all; Q.dpr = Math.min(Q.dpr, s.dpr); } catch (e) {} }
function calmed6() { return CALM6.n > 5 || (CALM6.at > 0 && performance.now() - CALM6.at > 5000); }

// ---- a shorter list for drawing. Two thirds of the things on the floor are drawn as part of a big mesh (see batch6.js), but three.js still
// walks past every one of them several times a frame. While a frame is drawn, each group only lists the children that have something to draw.
// Scripts never see the short lists: they are put back before the frame ends. Everything still gets its place worked out now and then, for clicks.
const SLIM6 = { list: null, cut: null, has: null, scene: null, dirty: true, n: 0 };
function slimBuild6() {
  const L = [], cut = new WeakSet(), has = new WeakSet(), seen = SLIM6.seen = new WeakSet();
  const keep = SLIM6.keep = o => { seen.add(o); const C = o.children, k = []; for (let i = 0; i < C.length; i++) if (keep(C[i])) k.push(C[i]); else cut.add(C[i]); if (k.length < C.length) { L.push([o, C, C.length, k]); has.add(o); } return k.length > 0 || (o.layers.mask !== 1 << BT_LAYER && o.type !== 'Group' && o.type !== 'Object3D'); };
  keep(scene); SLIM6.list = L; SLIM6.cut = cut; SLIM6.has = has; SLIM6.scene = scene; SLIM6.dirty = false;
}
function slim6(draw, all) {
  if (SLIM6.n % 20 === 0) ORD6++;
  if (TB.ride) TB.ride();   // a control desk that travels with the camera (Blast Off)
  if (!BT6 || !BT6.ready || BT6.scene !== scene) { scene.updateMatrixWorld(true); return draw(); }
  // the things that are not drawn get their place worked out a few at a time, for clicks (doing all of them at once was a hiccup every second and a half)
  SLIM6.n++; { const C = scene.children, k = Math.ceil(C.length / 90); for (let i = 0; i < k; i++) { const c = C[(SLIM6.at = ((SLIM6.at || 0) + 1) % C.length)]; if (c) c.updateMatrixWorld(true); } }
  if (!SLIM6.dirty && SLIM6.scene === scene) for (let i = 0; i < SLIM6.list.length; i++) { const e = SLIM6.list[i]; if (e[0].children !== e[1]) { SLIM6.dirty = true; break; } if (e[1].length !== e[2]) { const C = e[1], k = []; for (const c of C) if (SLIM6.seen.has(c) ? !SLIM6.cut.has(c) : SLIM6.keep(c)) k.push(c); else SLIM6.cut.add(c); e[2] = C.length; e[3] = k; } }   // a chip came or went: only that group is looked at again
  if (SLIM6.dirty || SLIM6.scene !== scene) slimBuild6(); const L = SLIM6.list, was = scene.matrixWorldAutoUpdate;
  for (let i = 0; i < L.length; i++) L[i][0].children = L[i][3];
  let near = false;
  try {
    WALK6.f++; if (me) me._z6 = 0; walk6(scene, false); scene.matrixWorldAutoUpdate = false;
    if (!all && !R.shadowMap.needsUpdate) { near = true; inView6(scene); }
    draw();
  } finally { scene.matrixWorldAutoUpdate = was; if (near) { const W = WALK6.cut; for (let i = 0; i < W.length; i += 2) W[i].children = W[i + 1]; W.length = 0; } for (let i = 0; i < L.length; i++) L[i][0].children = L[i][1]; }
}
// ---- working out where things are: a group in which nothing has moved for a while is only looked at every fourth frame (at most a 15th of a second late)
const WALK6 = { f: 0, base: THREE.Object3D.prototype.updateMatrixWorld, F: new THREE.Frustum(), M: new THREE.Matrix4(), S: new THREE.Sphere(), cut: [], b: 0 };
function walk6(o, force) {
  const z = o._z6 | 0; if (z > 40 && !force && !o.matrixWorldNeedsUpdate && (WALK6.f + o.id & 3)) return false;
  if (o.updateMatrixWorld !== WALK6.base) { o.updateMatrixWorld(force); o._z6 = 0; return true; }   // cameras and the like have their own way
  let ch = false; if (o.matrixAutoUpdate) o.updateMatrix();
  if (o.matrixWorldNeedsUpdate || force) { if (o.matrixWorldAutoUpdate) { if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); } o.matrixWorldNeedsUpdate = false; force = true; ch = true; }
  const C = o.children; for (let i = 0; i < C.length; i++) if (walk6(C[i], force)) ch = true;
  o._z6 = ch ? 0 : z + 1; return ch;
}
// ---- things that stand still and are behind you are left out before three.js walks through all their parts. A thing is measured once, when it has
// come to rest; anything that decides for itself if it is drawn (rows, lamps, sprites, merged pieces) is always kept.
function ball6(o, S, P) {
  if (o.isInstancedMesh || o.isLight || o.isSprite || o.isSkinnedMesh || o.isLOD || o.isCamera || o.isPoints || o.isLine) return false;
  if (o.isMesh) { if (!o.frustumCulled || o.userData.batch6 || !o.geometry) return false; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); P.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); if (!(P.radius >= 0)) return false; if (S.radius < 0) S.copy(P); else S.union(P); }
  for (const c of o.children) if (!ball6(c, S, P)) return false; return true;
}
const DOT6 = 8;   // something still, over 45 metres off and fewer than this many pixels across is not drawn: a lamp in a room at the other end of the hall
function inView6(root) {
  const W = WALK6; cam.updateMatrixWorld(); W.F.setFromProjectionMatrix(W.M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); { const e = cam.matrixWorld.elements, h = R.domElement.clientHeight || innerHeight; W.x = e[12]; W.y = e[13]; W.z = e[14]; W.k = Math.tan(cam.fov * Math.PI / 360) / h * DOT6; } narrow6(root);
}
function narrow6(g) {
  const W = WALK6, C = g.children; let L = null, far = false;   // the shorter list, made only when something is left out
  for (let i = 0; i < C.length; i++) {
    const o = C[i]; let on = o.visible;
    if (on) {
      // something with moving parts is measured again eight times a second or so, with room to spare
      far = false; const still = o._z6 > 40, e = o.matrixWorld.elements; let b = o._b6;
      if (b === undefined || W.f > b.f || b.s && !still) { const S = b ? b.B : new THREE.Sphere(new THREE.Vector3(), -1); S.radius = -1; const ok = ball6(o, S, W.S) && S.radius >= 0; if (!b) b = o._b6 = { f: 0, S: null, B: S, x: 0, y: 0, z: 0, s: false }; b.S = ok ? S : null; b.s = still; b.f = W.f + (!ok ? 240 : still ? 150 : 7) + (o.id & (still || !ok ? 63 : 3)); S.radius += still ? 0.3 : 3; b.x = e[12]; b.y = e[13]; b.z = e[14]; }
      if (b.S) { W.S.radius = b.S.radius; W.S.center.set(b.S.center.x + e[12] - b.x, b.S.center.y + e[13] - b.y, b.S.center.z + e[14] - b.z); on = W.F.intersectsSphere(W.S);
        if (on && still) { const c = W.S.center, d = Math.hypot(c.x - W.x, c.y - W.y, c.z - W.z); if (d > 45) { if (b.S.radius - 0.3 < d * W.k) on = false; else far = d > 70; } } }
      if (on && o.children.length > (b.S ? far ? 1 : 11 : 2)) narrow6(o);
    }
    if (on) { if (L) L.push(o); } else if (!L) L = C.slice(0, i);
  }
  if (L) { W.cut.push(g, C); g.children = L; }
}
{ const add = THREE.Object3D.prototype.add; THREE.Object3D.prototype.add = function (...a) { if (SLIM6.has && SLIM6.has.has(this)) for (const e of SLIM6.list) if (e[0] === this) e[2] = -1; if (SLIM6.cut && SLIM6.cut.has(this)) SLIM6.dirty = true; for (const o of a) if (o && o.isObject3D) o.matrixWorldNeedsUpdate = true; for (let p = this; p && p._z6; p = p.parent) p._z6 = 0; return add.apply(this, a); }; }
// ---- most things stand still: a place is only worked out again when something about it changed (three.js does it for everything, every frame)
{ const P = THREE.Object3D.prototype, was = P.updateMatrix; P.updateMatrix = function () {
  const p = this.position, q = this.quaternion, s = this.scale, c = this._at6;
  if (c === undefined) { was.call(this); Object.defineProperty(this, '_at6', { value: [p.x, p.y, p.z, q.x, q.y, q.z, q.w, s.x, s.y, s.z], enumerable: false, writable: true }); return; }
  if (c[0] === p.x && c[1] === p.y && c[2] === p.z && c[3] === q.x && c[4] === q.y && c[5] === q.z && c[6] === q.w && c[7] === s.x && c[8] === s.y && c[9] === s.z) return;
  c[0] = p.x; c[1] = p.y; c[2] = p.z; c[3] = q.x; c[4] = q.y; c[5] = q.z; c[6] = q.w; c[7] = s.x; c[8] = s.y; c[9] = s.z; was.call(this);
}; }

// ---- the room's shadows are worked out once and kept. That one time needs every small part at its best, so it is done by itself, with the
// camera turned away: the picture you see next is still the light one. Changes that come close together share one go.
const SHADE6 = { at: -1e9, cam: null };
function shadeNow6(t) {
  if (t - SHADE6.at < 1800) return; SHADE6.at = t; shadowDirty = 0; const c = SHADE6.cam || (SHADE6.cam = new THREE.PerspectiveCamera(1, 1, 0.01, 0.02)); c.position.set(0, 900, 0); c.lookAt(0, 1000, 1); c.updateMatrixWorld();
  BT6.fineLook(true); R.shadowMap.needsUpdate = true; const was = R.getRenderTarget(); R.setRenderTarget(composer.main); slim6(() => R.render(scene, c), true); R.setRenderTarget(was); BT6.fineLook(false);
}

// ---- things that use the same program are drawn one after another: changing program is the dearest thing a frame does, and three.js goes by the
// order materials were made in, which hops back and forth between them hundreds of times
let ORD6 = 0;
function order6(r) {
  const P = r.properties, pid = m => { if (m._o6 !== ORD6) { if (m._o6 === undefined) for (const k of ['_o6', '_p6']) Object.defineProperty(m, k, { value: 0, writable: true, enumerable: false }); m._o6 = ORD6; const q = P.get(m).currentProgram; m._p6 = q ? q.id : 0; } return m._p6; };
  r.setOpaqueSort((a, b) => { if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder; if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder; const x = pid(a.material), y = pid(b.material); return x !== y ? x - y : a.material.id !== b.material.id ? a.material.id - b.material.id : a.z !== b.z ? a.z - b.z : a.id - b.id; });
}

// ---- soft shadow edges take sixteen looks at the shadow picture for every dot on the screen, though nearly every dot is fully lit or fully in
// shade. Five looks settle those; only the dots along an edge take all sixteen.
{ const C = THREE.ShaderChunk, a = 'uv -= f * texelSize;', s = C.shadowmap_pars_fragment, i = s.indexOf(a), j = s.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', i), at = '\n\t\t\tshadow = (';
  if (i > 0 && j > i && s.indexOf(at, i) > 0 && s.indexOf(at, i) < j) C.shadowmap_pars_fragment = s.slice(0, i + a.length) + `
      float far6 = texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ) + texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ) + texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ) + texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ) + texture2DCompare( shadowMap, uv, shadowCoord.z );
      if ( far6 < 0.5 || far6 > 4.5 ) shadow = far6 * 0.2; else` + s.slice(i + a.length, j) + s.slice(j); else console.warn('shadow edges'); }

// ---- the lamp that casts the hall's shadows shines down through every floor, so a table upstairs left a dark patch on the carpet below with nothing above
// it. Only what stands on the ground floor casts in the hall (its shadow camera is the one that reaches 130 metres); other rooms keep theirs.
{ const D = THREE0.ShaderLib.depth, v = '#include <project_vertex>', f = '#include <clipping_planes_fragment>';
  if (D.vertexShader.includes(v) && D.fragmentShader.includes(f)) {
    D.vertexShader = 'varying float vY6;\n' + D.vertexShader.replace(v, v + `
	{ vec4 w6 = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		w6 = batchingMatrix * w6;
	#endif
	#ifdef USE_INSTANCING
		w6 = instanceMatrix * w6;
	#endif
	vY6 = abs( projectionMatrix[2][2] + 2.0 / 129.0 ) < 1e-5 ? ( modelMatrix * w6 ).y : 0.0; }`);
    D.fragmentShader = 'varying float vY6;\n' + D.fragmentShader.replace(f, 'if ( vY6 > 5.7 ) discard;\n' + f);
  } else console.warn('hall shadows'); }
