/* ================= fewer, bigger draws =================
   The floor is thousands of small meshes, and each one the camera can see costs a draw call. Everything that is
   standing still gets copied into a few big meshes (one per look and part of the floor). The originals stay in
   the scene, so clicks, code that looks things up and animations keep working; they just move to a layer the
   camera doesn't draw. The moment a script moves, hides, recolours or removes one, it is cut out of the big mesh
   and drawn by itself again. A thing that moves as a whole (a dealer, a player) is folded within itself. */
const BT_LAYER = 5, BT_CELL = 60;
let BT6 = null;
const BT_STILL = () => {};   // a folded piece never moves, so its place needn't be worked out again every frame
class Batch6 {
  constructor(scene) { this.scene = scene; this.t0 = performance.now(); this.snap = null; this.queue = []; this.dyn = new WeakSet(); this.matDyn = new WeakSet(); this.src = new Map(); this.watched = new WeakSet(); this.mats = new WeakMap(); this.stats = { sources: 0, merged: 0, evicted: 0 }; this.ready = false; }
  // ---- 1. learn: whatever changes during the first moments is something that moves
  look() {
    const S = new Map(), M = new Map();
    this.scene.traverse(o => {
      const p = o.position, q = o.quaternion, s = o.scale;
      S.set(o, [p.x, p.y, p.z, q.x, q.y, q.z, q.w, s.x, s.y, s.z, o.visible, o.material, o.geometry, this.ver(o.geometry) + (o.isInstancedMesh ? o.instanceMatrix.version + o.count * 1000 + (o.instanceColor ? o.instanceColor.version : 0) : 0)]);
      if (o.material && !Array.isArray(o.material) && !M.has(o.material)) M.set(o.material, this.matNow(o.material));
    });
    if (this.snap) {
      for (const [o, a] of S) { const b = this.snap.S.get(o); if (b && a.some((v, i) => v !== b[i])) this.dyn.add(o); }
      for (const [m, a] of M) { const b = this.snap.M.get(m); if (b !== undefined && a !== b) this.matDyn.add(m); }
    } else this.snap = { S, M };
  }
  ver(g) { if (!g || !g.attributes) return 0; let v = 0; for (const k in g.attributes) v += g.attributes[k].version || 0; return v + (g.index ? g.index.version : 0) + g.drawRange.count; }
  matNow(m) { return [m.opacity, m.color && m.color.getHex(), m.emissive && m.emissive.getHex(), m.emissiveIntensity, m.visible, m.map && m.map.uuid, m.transparent].join(); }
  // ---- 2. two meshes can share a draw when their materials look the same (colour goes into the vertices)
  sig(m) {
    if (this.mats.has(m)) return this.mats.get(m);
    let s = null;
    if (/^Mesh(Standard|Physical|Lambert|Basic|Phong)Material$/.test(m.type) && !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') && !m.aoMap && !m.lightMap && !m.displacementMap && !m.transmission) {
      if (this.matDyn.has(m)) s = 'u' + m.uuid;
      else {
        s = m.type;
        for (const k of Object.keys(m).sort()) {
          if (/^(uuid|id|name|version|color|userData|_.*|isMaterial|.*[Ll]isteners)$/.test(k)) continue; const v = m[k];
          if (v == null || typeof v === 'function') continue;
          if (typeof v !== 'object') { if (v !== false && v !== '') s += '|' + k + ':' + (typeof v === 'number' ? Math.round(v * 50) / 50 : v); }
          else if (v.isTexture) s += '|' + k + '=' + v.uuid; else if (v.isColor) s += '|' + k + '#' + (k === 'emissive' && !m.emissiveIntensity ? 0 : v.getHex()); else if (v.x !== undefined) s += '|' + k + '@' + [v.x, v.y, v.z]; else if (Array.isArray(v)) s += v.length ? '|' + k + m.uuid : ''; else s += '|' + k + JSON.stringify(v);
        }
      }
    }
    this.mats.set(m, s); return s;
  }
  can(o) {
    const g = o.geometry, m = o.material;
    if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || o.userData.batch6 || !m || !g || !g.attributes.position || g.morphAttributes.position || g.attributes.position.isInterleavedBufferAttribute) return false;
    if (Array.isArray(m)) return !o.isInstancedMesh && o.layers.mask === 1 && o.visible && o.matrixAutoUpdate && g.groups.length > 0 && !this.src.has(o) && !this.dyn.has(o) && g.groups.every(q => m[q.materialIndex] && m[q.materialIndex].visible && this.sig(m[q.materialIndex]) !== null);
    if (o.isInstancedMesh && (o.morphTexture || o.count * g.attributes.position.count > 15000 || !o.count || o.instanceMatrix.usage !== THREE.StaticDrawUsage)) return false;
    if (o.layers.mask !== 1 || !o.visible || !m.visible || !o.matrixAutoUpdate || Object.prototype.hasOwnProperty.call(o, 'onBeforeRender') || g.drawRange.count !== Infinity || g.drawRange.start) return false;
    return !this.src.has(o) && !this.dyn.has(o) && this.sig(m) !== null;
  }
  // click areas are see-through boxes at opacity 0: clicks still find them, but nothing needs drawing
  ghost(o) {
    const m = o.material; if (!o.isMesh || Array.isArray(m) || !m || !m.transparent || m.opacity !== 0 || this.matDyn.has(m) || o.layers.mask !== 1 || this.dyn.has(o) || m.isShaderMaterial) return false;
    o.layers.set(BT_LAYER); this.src.set(o, []); this.watchMesh(o, m, false); return true;
  }
  // ---- 3. fold everything still under `root` (stops at anything that moves; that gets folded within itself)
  fold(root) {
    if (root !== this.scene && (!root.parent || !this.alive(root))) return;
    root.updateWorldMatrix(true, true);
    const inv = root.matrixWorld.clone().invert(), B = new Map(), world = root === this.scene, box = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
    const walk = o => {
      if (o !== root) { if (this.dyn.has(o)) { if (o.children.length) this.queue.push(o); return; } if (!o.visible) return; }
      if (o !== root && this.ghost(o)) { /* never drawn */ } else if (o !== root && this.can(o)) {
        const multi = Array.isArray(o.material), gs = multi ? o.geometry.groups : [null];
        for (const gr of gs) { const mt = multi ? o.material[gr.materialIndex] : o.material;
        let k = this.sig(mt) + '|' + o.renderOrder + (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : '') + (o.frustumCulled || o.isInstancedMesh ? '' : 'n');
        if (world) {
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); if (o.isInstancedMesh) { o.computeBoundingBox(); box.copy(o.boundingBox); } else box.copy(o.geometry.boundingBox); box.applyMatrix4(o.matrixWorld); box.getCenter(c); box.getSize(sz);
          if (Math.max(sz.x, sz.z) > BT_CELL * 1.5) k += '|big' + Math.round(c.x / 60) + ',' + Math.round(c.z / 60); else k += '|' + Math.floor(c.x / BT_CELL) + ',' + Math.floor(c.z / BT_CELL);
        }
        if (mt.transparent && mt.blending === THREE.NormalBlending && world && !o.userData.flat) k += '|' + this.topOf(o).id;   // see-through things are sorted back to front: only join the ones that belong together
        let b = B.get(k); if (!b) B.set(k, b = []); b.push({ o, m: mt, gr }); }
      }
      for (const ch of o.children) walk(ch);
    };
    walk(root);
    for (const L of B.values()) if (L.length > 1 || L[0].gr) for (let i = 0; i < L.length; i += 600) this.merge(root, L.slice(i, i + 600), inv);
  }
  topOf(o) { while (o.parent && o.parent !== this.scene) o = o.parent; return o; }
  alive(o) { while (o) { if (o === this.scene) return true; o = o.parent; } return false; }
  merge(root, L, inv) {
    let nv = 0, ni = 0, tex = false; const m0 = L[0].m; for (const k in m0) if (m0[k] && m0[k].isTexture && k !== 'envMap') tex = true;
    // only the corners a piece uses are copied (a multi-material mesh is several pieces of one geometry)
    for (const s of L) {
      const g = s.o.geometry, p = g.attributes.position.count, ix = g.index, a = s.gr ? s.gr.start : 0, n = Math.min(s.gr ? s.gr.count : Infinity, (ix ? ix.count : p) - a); s.a = a; s.n = n; s.c = s.o.isInstancedMesh ? s.o.count : 1;
      s.map = null; s.v = p; if (s.gr) { s.map = new Map(); for (let j = 0; j < n; j++) { const q = ix ? ix.getX(a + j) : a + j; if (!s.map.has(q)) s.map.set(q, s.map.size); } s.v = s.map.size; }
      nv += s.v * s.c; ni += n * s.c;
    }
    const P = new Float32Array(nv * 3), N = new Int16Array(nv * 4), C = new Uint16Array(nv * 4), U = tex ? new Float32Array(nv * 2) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    const M = new THREE.Matrix4(), IM = new THREE.Matrix4(), N3 = new THREE.Matrix3(), own = this.sig(m0)[0] === 'u', IC = new THREE.Color(); let v = 0, i = 0; const rec = { root, mesh: null, left: 0 };
    for (const s of L) {
      const o = s.o, g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, vc = s.m.vertexColors && g.attributes.color, col = own ? null : s.m.color, ix = g.index, from = i;
      for (let c = 0; c < s.c; c++) {
        M.multiplyMatrices(inv, o.matrixWorld); let cr = col ? col.r : 1, cg = col ? col.g : 1, cb = col ? col.b : 1;
        if (o.isInstancedMesh) { o.getMatrixAt(c, IM); M.multiply(IM); if (o.instanceColor) { o.getColorAt(c, IC); cr *= IC.r; cg *= IC.g; cb *= IC.b; } }
        N3.getNormalMatrix(M); const e = M.elements, q = N3.elements, flip = M.determinant() < 0;
        const put = (j, a) => {
          const x = p.getX(j), y = p.getY(j), z = p.getZ(j); P[a * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[a * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[a * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
          if (n) { const X = n.getX(j), Y = n.getY(j), Z = n.getZ(j), nx = q[0] * X + q[3] * Y + q[6] * Z, ny = q[1] * X + q[4] * Y + q[7] * Z, nz = q[2] * X + q[5] * Y + q[8] * Z, l = 32767 / (Math.hypot(nx, ny, nz) || 1); N[a * 4] = nx * l; N[a * 4 + 1] = ny * l; N[a * 4 + 2] = nz * l; }
          C[a * 4] = Math.min(1, cr * (vc ? vc.getX(j) : 1)) * 65535; C[a * 4 + 1] = Math.min(1, cg * (vc ? vc.getY(j) : 1)) * 65535; C[a * 4 + 2] = Math.min(1, cb * (vc ? vc.getZ(j) : 1)) * 65535; C[a * 4 + 3] = 65535;
          if (U && u) { U[a * 2] = u.getX(j); U[a * 2 + 1] = u.getY(j); }
        };
        if (s.map) for (const [j, k] of s.map) put(j, v + k); else for (let j = 0; j < s.v; j++) put(j, v + j);
        const at = j => { const w = ix ? ix.getX(s.a + j) : s.a + j; return v + (s.map ? s.map.get(w) : w); };
        for (let j = 0; j + 2 < s.n; j += 3) { I[i++] = at(j); I[i++] = at(flip ? j + 2 : j + 1); I[i++] = at(flip ? j + 1 : j + 2); }
        v += s.v;
      }
      let S = this.src.get(o); if (!S) this.src.set(o, S = []); S.push({ rec, from, n: i - from }); rec.left++;
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); if (U) G.setAttribute('uv', new THREE.BufferAttribute(U, 2)); G.setIndex(new THREE.BufferAttribute(I, 1));
    let mat = m0; if (!own || m0.vertexColors) { G.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); mat = own ? m0 : m0.clone(); if (!own) { if (mat.color) mat.color.setRGB(1, 1, 1); mat.vertexColors = true; } }
    G.computeBoundingSphere();
    const o0 = L[0].o, X = new THREE.Mesh(G, mat); X.userData.batch6 = true; X.userData.dyn = true; X.renderOrder = o0.renderOrder; X.castShadow = o0.castShadow; X.receiveShadow = o0.receiveShadow; X.frustumCulled = o0.frustumCulled || o0.isInstancedMesh; X.raycast = () => {}; X.matrixAutoUpdate = false; rec.mesh = X; root.add(X); X.updateMatrixWorld(true);
    for (const s of L) { s.o.layers.set(BT_LAYER); s.o.matrixAutoUpdate = false; if (root === this.scene && !s.o.children.length) s.o.updateMatrixWorld = BT_STILL; this.watchMesh(s.o, s.m, own); for (let q = s.o.parent; q && q !== root; q = q.parent) this.watchNode(q); }
    this.stats.merged++; this.stats.sources += L.length;
  }
  // ---- 4. cut something back out when a script touches it
  out(o, sleep) {   // everything folded at or under o comes back as itself
    const hit = []; o.traverse(q => { if (this.src.has(q)) hit.push(q); });
    for (const q of hit) {
      const S = this.src.get(q); this.src.delete(q); q.layers.set(0); q.matrixAutoUpdate = true; if (q.updateMatrixWorld === BT_STILL) delete q.updateMatrixWorld; this.stats.evicted++;
      for (const s of S) {
        const X = s.rec.mesh, ix = X.geometry.index; if (--s.rec.left <= 0) { X.visible = false; (this.gone = this.gone || []).push(X); continue; }   // taken out in step(): a script may be walking the scene right now
        ix.array.fill(0, s.from, s.from + s.n); ix.addUpdateRange(s.from, s.n); ix.needsUpdate = true;
      }
    }
    return hit.length;
  }
  touched(o) { if (this.dead || this.dyn.has(o)) return; this.dyn.add(o); if (o.layers.mask === 1 << 6) o.layers.set(0); const n = this.out(o); if (n > 1) this.queue.push(o); }
  field(obj, k, hit) {   // turn a plain property into one that reports a real change
    const d = Object.getOwnPropertyDescriptor(obj, k); if (!d || !('value' in d) || !d.configurable) return; let v = d.value;
    Object.defineProperty(obj, k, { configurable: true, enumerable: true, get() { return v; }, set(x) { if (x !== v) { v = x; hit(); } } });
  }
  watchNode(o) {
    if (this.watched.has(o)) return; this.watched.add(o); const hit = () => this.touched(o);
    for (const k of ['x', 'y', 'z']) { this.field(o.position, k, hit); this.field(o.scale, k, hit); }
    for (const r of [o.rotation, o.quaternion]) { const was = r._onChangeCallback, q = o.quaternion; let a = q.x, b = q.y, c = q.z, d = q.w; r._onChangeCallback = function () { was.call(this); if (Math.abs(q.x - a) + Math.abs(q.y - b) + Math.abs(q.z - c) + Math.abs(q.w - d) > 1e-6) { a = q.x; b = q.y; c = q.z; d = q.w; hit(); } }; }
    this.field(o, 'visible', hit); o.addEventListener('removed', () => { if (!this.dead) this.out(o); });
  }
  watchMesh(o, m, own) {
    this.watchNode(o); const hit = () => this.touched(o); this.field(o, 'material', hit); this.field(o, 'geometry', hit); this.field(o.geometry.attributes.position, 'version', () => this.touched(o)); if (o.isInstancedMesh) { this.field(o.instanceMatrix, 'version', hit); this.field(o, 'count', hit); if (o.instanceColor) this.field(o.instanceColor, 'version', hit); }
    if (own) return; let L = m.userData.b6; if (L) { L.push(o); return; }
    L = [o]; Object.defineProperty(m.userData, 'b6', { value: L, enumerable: false, configurable: true });
    const mh = () => { if (this.dead || this.matDyn.has(m)) return; this.matDyn.add(m); this.mats.delete(m); for (const q of L.splice(0)) this.out(q); };
    for (const k of ['opacity', 'emissiveIntensity', 'visible', 'map', 'transparent', 'emissiveMap', 'envMapIntensity']) this.field(m, k, mh);
    for (const c of [m.color, m.emissive]) if (c) for (const k of ['r', 'g', 'b']) this.field(c, k, mh);
  }
  // ---- each frame: a little work at a time
  step(t) {
    const age = performance.now() - this.t0;
    if (this.gone) { for (const X of this.gone) { if (X.parent) X.parent.remove(X); X.geometry.dispose(); } this.gone = null; }
    if (!this.snap) { this.look(); return; }
    if (!this.ready) { if (age < 500 || (this.n = (this.n || 0) + 1) < 4) return; this.look(); this.snap = { S: new Map(), M: new Map() }; const a = performance.now(); this.fold(this.scene); while (this.queue.length) this.fold(this.queue.shift()); this.ready = true; this.stats.ms = Math.round(performance.now() - a);
      if (G5ON) for (let l = 0; l < 4; l++) navOn(l, () => 0);   // the walking maps are worked out behind the loading screen, not as a stutter later
      try { R.compile(this.scene, cam); } catch (e) {}
      // pictures are sent to the graphics card a few per frame from here on, instead of all at once the first time you turn around
      const T = new Set(); this.scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'alphaMap']) if (m[k] && m[k].image && !m[k].isVideoTexture && !m[k].isRenderTargetTexture) T.add(m[k]); }); this.tex = [...T]; return; }
    if (this.tex) { const q = performance.now(); while (this.tex.length && performance.now() - q < 2) try { R.initTexture(this.tex.pop()); } catch (e) {} if (!this.tex.length) this.tex = null; }
    for (let i = 0; i < 3 && this.queue.length; i++) this.fold(this.queue.shift());
    this.specks();
  }
  // ---- the list remembers where each thing was, so it also follows whatever carries it (a player who walks off must not vanish)
  // ---- things a few pixels wide on screen aren't drawn (a slice of the list each frame, so a full pass takes about a third of a second)
  specks() {
    const L = this.small; if (!L || !L.length || this.sn >= L.length || !this.sn) {
      if (L && this.sn && performance.now() - this.sAt < 3000) { this.sn = 1; } else {
        const l = this.small = [null], sp = new THREE.Sphere(); this.sn = 1; this.sAt = performance.now();
        const walk = o => { if (o.userData.batch6 || this.dyn.has(o)) return; if ((o.isMesh || o.isSprite) && o.frustumCulled && (o.layers.mask === 1 || o.layers.mask === 1 << 6) && o.geometry) { if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); sp.copy(o.boundingSphere); } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sp.copy(o.geometry.boundingSphere); } sp.applyMatrix4(o.matrixWorld); const g = o.geometry, flat = o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && o.material.side === THREE.FrontSide && /^(Plane|Circle|Shape|Ring)Geometry$/.test(g.type) && (g.boundingBox || (g.computeBoundingBox(), 1)) && g.boundingBox.max.z - g.boundingBox.min.z < 1e-4 ? new THREE.Vector3(0, 0, 1).transformDirection(o.matrixWorld) : null; if (sp.radius < 3 || flat) { const T = this.topOf(o), q = T.position; l.push({ o, x: sp.center.x, y: sp.center.y, z: sp.center.z, r: sp.radius, n: T.userData.rig || T.userData.legs ? null : flat, T, tx: q.x, ty: q.y, tz: q.z }); } } for (const c of o.children) walk(c); };
        this.scene.updateMatrixWorld();   // something added this very frame still thinks it stands at the origin, and would be hidden as far away
        walk(this.scene);
      }
      return;
    }
    const c = cam.position, end = Math.min(L.length, this.sn + Math.ceil(L.length / 20)), f = cam.fov * Math.PI / 360, lim = 0.008 * Q.near * Math.tan(f) / 0.6;
    for (; this.sn < end; this.sn++) { const s = L[this.sn], m = s.o.layers.mask; if (m !== 1 && m !== 1 << 6) continue; const q = s.T.position, dx = c.x - s.x - q.x + s.tx, dy = c.y - s.y - q.y + s.ty, dz = c.z - s.z - q.z + s.tz, far = s.r / Math.hypot(dx, dy, dz) < lim * (m === 1 ? 1 : 1.1) || (s.n && s.n.x * dx + s.n.y * dy + s.n.z * dz < -0.4); if (far !== (m !== 1)) s.o.layers.set(far ? 6 : 0); }
  }
}
// ---- arms and legs: everyone who moves has the same twelve limb shapes, so each shape is drawn once for the whole room. The real limbs stay
// where they are (on the layer nobody draws) and this copies their places every frame. People in other scenes (a portrait, the penthouse)
// are left alone, and anyone who leaves this one gets their own limbs back.
class Herd6 {
  constructor(sc) { this.sc = sc; this.pool = new Map(); this.has = new Map(); this.at = 0; this.max = 64; const g = this.g = new THREE.Group(); g.userData.dyn = true; g.userData.batch6 = true; sc.add(g); }
  limbs(av) { const r = av.userData.rig, L = []; for (const l of r.legs) L.push(l.hip.children[0], l.knee.children[0], l.foot.children[0]); for (const a of r.arms) L.push(a.sh.children[0], a.el.children[0], a.hand.children[0]); return L.every(o => o && o.isMesh && !o.isInstancedMesh) ? L : null; }
  take(av) { if (!BT6 || BT6.dead || !BT6.ready || !BT6.dyn.has(av.userData.rig.arms[1].sh) && !BT6.dyn.has(av.userData.rig.legs[0].hip)) return; const L = this.limbs(av); if (!L) return; for (const o of L) { if (Array.isArray(o.material) || o.material.transparent || BT6.sig(o.material) === null) return; }
    for (const o of L) { BT6.out(o); BT6.dyn.add(o); o.layers.set(BT_LAYER); } this.has.set(av, L); }
  drop(av) { const L = this.has.get(av); if (!L) return; this.has.delete(av); for (const o of L) o.layers.set(0); }
  clear() { for (const av of [...this.has.keys()]) this.drop(av); for (const p of this.pool.values()) p.im.count = 0; }
  in(o) { while (o) { if (o === this.sc) return true; o = o.parent; } return false; }
  put(o) {
    const m = o.material, k = o.geometry.uuid + (m.userData.hk || (m.userData.hk = String(BT6.sig(m)).slice(0, 400))); let p = this.pool.get(k);
    if (!p || p.im.count >= p.cap) { const cap = p ? p.cap * 2 : this.max, mat = m.clone(); mat.color.setRGB(1, 1, 1); const im = new THREE.InstancedMesh(o.geometry, mat, cap); im.setColorAt(0, m.color); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.instanceColor.setUsage(THREE.DynamicDrawUsage); im.count = 0; im.frustumCulled = false; im.raycast = () => {}; im.userData.dyn = im.userData.batch6 = true; if (p) { for (let i = 0; i < p.im.count; i++) { p.im.getMatrixAt(i, HERD_M); im.setMatrixAt(i, HERD_M); p.im.getColorAt(i, HERD_C); im.setColorAt(i, HERD_C); } im.count = p.im.count; this.g.remove(p.im); p.im.dispose(); } this.g.add(im); this.pool.set(k, p = { im, cap }); }
    const i = p.im.count++; p.im.setMatrixAt(i, o.matrixWorld); p.im.setColorAt(i, m.color);
  }
  step(t) {   // called once a frame, after everyone has moved
    if (scene !== this.sc) return; if (t - this.at > 400) { this.at = t; for (const av of [...this.has.keys()]) if (!this.in(av)) this.drop(av); for (const av of RIGGED) if (!this.has.has(av) && this.in(av)) this.take(av); }
    for (const p of this.pool.values()) p.im.count = 0; cam.updateMatrixWorld(); HERD_F.setFromProjectionMatrix(HERD_M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const far = Math.tan(cam.fov * Math.PI / 360) / 0.6, lim = Math.max(38, 0.26 / (0.008 * Q.near * far));
    for (const [av, L] of this.has) {
      let v = true, a = av; while (a && a !== this.sc) { if (!a.visible) { v = false; break; } a = a.parent; } if (!a) { this.drop(av); continue; } if (!v) continue;
      av.updateWorldMatrix(true, false); const e = av.matrixWorld.elements; const sc = Math.max(1, Math.hypot(e[0], e[1], e[2])); HERD_S.center.set(e[12], e[13] + 0.8 * sc, e[14]); HERD_S.radius = 1.8 * sc; if (!HERD_F.intersectsSphere(HERD_S) || HERD_S.center.distanceTo(cam.position) > lim * sc) continue; av.updateMatrixWorld();
      for (const o of L) if (o.visible) this.put(o);
    }
    for (const p of this.pool.values()) { p.im.visible = p.im.count > 0; if (p.im.count) { p.im.instanceMatrix.needsUpdate = true; p.im.instanceColor.needsUpdate = true; } }
  }
}
const HERD_M = new THREE.Matrix4(), HERD_C = new THREE.Color(), HERD_F = new THREE.Frustum(), HERD_S = new THREE.Sphere(); let HD6 = null;
// ---- live boards: a canvas is only redrawn while a screen showing it is somewhere in front of you, and one board per frame, so no
// single frame has to draw and send them all. redraw6(texture, frame time, last drawn, period) says whether it is this board's turn.
const LIVE6 = { at: new Map(), scene: null, t: -1e9, turn: -1, d: new THREE.Vector3(), f: -1 };
function texSpots6(tex, t) {
  if (LIVE6.scene !== scene || (!LIVE6.at.has(tex) && t - LIVE6.t > 5000)) {
    LIVE6.scene = scene; LIVE6.t = t; LIVE6.at = new Map(); const sp = new THREE.Sphere();
    scene.traverse(o => { if (!o.material || o.userData.batch6 || (o.isMesh && !o.geometry)) return; for (const m of [].concat(o.material)) if (m.map && m.map.isCanvasTexture) { if (o.isSprite) { o.getWorldPosition(sp.center); sp.radius = 4; } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sp.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); } let L = LIVE6.at.get(m.map); if (!L) LIVE6.at.set(m.map, L = []); L.push([sp.center.x, sp.center.y, sp.center.z, sp.radius]); } });
  }
  return LIVE6.at.get(tex);
}
function redraw6(tex, t, last, every) {
  if (t - last < every) return false; if (LIVE6.turn === t && t - last < every * 2.5) return false;
  const L = texSpots6(tex, t); if (L) { if (LIVE6.f !== t) { LIVE6.f = t; cam.getWorldDirection(LIVE6.d); } const p = cam.position, d = LIVE6.d; let on = false, close = false; for (const s of L) { const x = s[0] - p.x, y = s[1] - p.y, z = s[2] - p.z, l = Math.hypot(x, y, z); if (l < s[3] + 5 || x * d.x + y * d.y + z * d.z > l * 0.35 - s[3]) { on = true; if (l < 45 + s[3] * 8) { close = true; break; } } } if (!on || (!close && t - last < every * 3)) return false; }   // too far to read: a third as often
  LIVE6.turn = t; return true;
}
