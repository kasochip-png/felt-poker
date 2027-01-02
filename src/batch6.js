/* ================= fewer, bigger draws =================
   The floor is thousands of small meshes, and each one the camera can see costs a draw call. Everything that is
   standing still gets copied into a few big meshes (one per look and part of the floor). The originals stay in
   the scene, so clicks, code that looks things up and animations keep working; they just move to a layer the
   camera doesn't draw. The moment a script moves, hides, recolours or removes one, it is cut out of the big mesh
   and drawn by itself again. A thing that moves as a whole (a dealer, a player) is folded within itself. */
const BT_LAYER = 5, BT_CELL = 30, BT_WIDE = 44, BT_FINE = 24;
let BT6 = null;
const BT_STILL = () => {};   // a folded piece never moves, so its place needn't be worked out again every frame
// ---- far things are drawn simply. The far version of a shape uses its own corners: ones closer together than you could tell apart from
// that distance (and facing the same way) become one, and the triangles that leaves flat are dropped. [from metres, corner spacing]
const LOD6 = [[17, 0.045], [40, 0.11], [85, 0.24]], LOD_IX = new WeakMap(), triOf = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
const LOD_SAME = new Map();
// the plain numbers of a corner list (reading them one by one through three.js is several times slower)
const nums6 = (a, z) => { if (!a) return null; if (!a.isInterleavedBufferAttribute && !a.normalized && a.itemSize === z) return a.array; const A = new Float32Array(a.count * z), G = ['getX', 'getY', 'getZ']; for (let i = 0; i < a.count; i++) for (let k = 0; k < z; k++) A[i * z + k] = a[G[k]](i); return A; };
// two shapes with exactly the same corners share their far versions: the casino has thousands of equal pieces, each made on its own
// (a quick look at some of the numbers finds a candidate, then every number is compared)
const lists6 = g => { const L = []; for (const k of ['position', 'normal', 'uv', 'color']) { const q = g.attributes[k]; if (q) { if (q.isInterleavedBufferAttribute) return null; L.push(q.array); } } if (g.index) L.push(g.index.array); return L; };
function twin6(g) {
  const L = lists6(g); if (!L) return {}; let h = L.length, id = ''; for (const a of L) { id += a.length + a.constructor.name[0] + ','; for (let i = 0, d = Math.max(1, a.length / 48 | 0); i < a.length; i += d) h = Math.imul(h ^ (a[i] * 65536 | 0), 0x01000193) ^ h >>> 15; }
  id += h; let Q = LOD_SAME.get(id); if (!Q) LOD_SAME.set(id, Q = []); for (const e of Q) if (e.L.every((a, k) => { const b = L[k]; if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; })) return e.c;
  const c = {}; Q.push({ L, c }); return c;
}
function lodIx6(g, k, scale, a0 = 0, n0 = Infinity, pic = true) {   // a0, n0: only this stretch of the shape's triangles; pic: it carries a picture, so where that sits matters
  if (!g.boundingSphere) g.computeBoundingSphere(); const q = Math.round(Math.log2(scale) * 2) / 2, cell = Math.min(LOD6[k][1] / Math.pow(2, q), g.boundingSphere.radius * 0.36), id = k + '|' + q + (a0 || n0 !== Infinity ? '|' + a0 : '') + (pic ? '' : 'p'); let c = LOD_IX.get(g); if (!c) { c = twin6(g); LOD_IX.set(g, c); } if (c[id]) return c[id];
  const p = g.attributes.position, n = g.attributes.normal, u = pic ? g.attributes.uv : null, col = g.attributes.color, ix = g.index, N = Math.min(n0, (ix ? ix.count : p.count) - a0), to = new Int32Array(p.count), out = [];
  const sn = v => Math.round(v * 1.2) + 1; const bits = p.count < 64 ? 7 : Math.ceil(Math.log2(p.count)) + 1; const tab = new Int32Array(1 << bits).fill(-1), mask = tab.length - 1, H = new Int32Array(p.count * 5), pa = nums6(p, 3), na = nums6(n, 3), ua = nums6(u, 2);
  for (let i = 0; i < p.count; i++) {
    const o = i * 5; const i3 = i * 3; H[o] = Math.round(pa[i3] / cell); H[o + 1] = Math.round(pa[i3 + 1] / cell); H[o + 2] = Math.round(pa[i3 + 2] / cell); H[o + 3] = (n ? sn(na[i3]) * 9 + sn(na[i3 + 1]) * 3 + sn(na[i3 + 2]) : 0) + (col ? 27 * (Math.round(col.getX(i) * 9) * 100 + Math.round(col.getY(i) * 9) * 10 + Math.round(col.getZ(i) * 9)) : 0); H[o + 4] = u ? Math.round(ua[i * 2] * 4) * 4099 + Math.round(ua[i * 2 + 1] * 4) : 0;
    let h = Math.imul(H[o], 73856093) ^ Math.imul(H[o + 1], 19349663) ^ Math.imul(H[o + 2], 83492791) ^ Math.imul(H[o + 3], 2654435761 | 0) ^ Math.imul(H[o + 4], 40503); h = (h ^ h >>> 15) & mask;
    for (;;) { const j = tab[h]; if (j < 0) { tab[h] = i; to[i] = i; break; } const q = j * 5; if (H[q] === H[o] && H[q + 1] === H[o + 1] && H[q + 2] === H[o + 2] && H[q + 3] === H[o + 3] && H[q + 4] === H[o + 4]) { to[i] = j; break; } h = h + 1 & mask; }
  }
  const same = (a, b) => pa[a * 3] === pa[b * 3] && pa[a * 3 + 1] === pa[b * 3 + 1] && pa[a * 3 + 2] === pa[b * 3 + 2];
  for (let i = a0; i + 2 < a0 + N; i += 3) { const a = to[ix ? ix.getX(i) : i], b = to[ix ? ix.getX(i + 1) : i + 1], d = to[ix ? ix.getX(i + 2) : i + 2]; if (a !== b && b !== d && a !== d && !same(a, b) && !same(b, d) && !same(a, d)) out.push(a, b, d); }
  return c[id] = out.length && out.length < N * 0.8 ? Uint32Array.from(out) : ix ? Uint32Array.from(ix.array.subarray(a0, a0 + N)) : Uint32Array.from({ length: N }, (_, i) => a0 + i);
}
// ---- one long shape that runs round the whole hall (a balcony rail, a ring of trim) is cut into the squares of floor it passes over: its
// triangles are put in order, square by square, so each stretch can be left out or drawn simply on its own
const CUT6 = new WeakSet();
function cuts6(o) {
  const g = o.geometry, ix = g.index, p = g.attributes.position; if (!ix || o.isInstancedMesh || !o.frustumCulled || CUT6.has(g) || ix.count < 6000 || g.drawRange.start || g.drawRange.count !== Infinity) return null;
  if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox.clone().applyMatrix4(o.matrixWorld); if (Math.max(b.max.x - b.min.x, b.max.z - b.min.z) < 45) return null;
  const T = new Map(), v = new THREE.Vector3(), W = i => v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
  for (let i = 0; i + 2 < ix.count; i += 3) { const q = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; let x = 0, z = 0; for (const j of q) { W(j); x += v.x / 3; z += v.z / 3; } const k = Math.floor(x / BT_CELL) + ',' + Math.floor(z / BT_CELL); let e = T.get(k); if (!e) T.set(k, e = { q: [], box6: new THREE.Box3() }); e.q.push(...q); for (const j of q) e.box6.expandByPoint(W(j)); }
  if (T.size < 2) return null; CUT6.add(g); let at = 0; const L = []; for (const e of T.values()) { ix.array.set(e.q, at); L.push({ start: at, count: e.q.length, materialIndex: 0, box6: e.box6 }); at += e.q.length; } ix.needsUpdate = true;
  return L;
}
// ---- plain surfaces (one colour, no picture) all share ONE material: how rough, metallic, lacquered or glowing each piece is travels with
// its corners. So a table, its rail, its lamp and the bin next to it are a single draw.
const PLAIN_MAPS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'bumpMap', 'alphaMap', 'aoMap', 'lightMap', 'displacementMap', 'envMap', 'clearcoatMap', 'clearcoatNormalMap', 'clearcoatRoughnessMap', 'specularMap', 'sheenColorMap', 'transmissionMap'], PLAIN = {}, LAMPK6 = { value: 1 };
const litMat6 = m => m.isMeshStandardMaterial || lite && m.isMeshLambertMaterial;   // light mode (Chromebooks) uses the cheaper lit material
function plainOf(m) {
  if (!lite && !LEAN.white || m.flatShading || m.wireframe || !m.depthTest || m.isMeshBasicMaterial && m.fog === false || !litMat6(m) && !m.isMeshBasicMaterial || !m.colorWrite || m.blending !== THREE.NormalBlending && !(m.blending === THREE.AdditiveBlending && m.transparent && !m.depthWrite) || m.side === THREE.BackSide || m.transmission || m.stencilWrite) return null;
  const add = m.blending === THREE.AdditiveBlending, at = m.map && ATLAS6.at.get(m.map), po = m.polygonOffset ? 'p' + m.polygonOffsetFactor + '_' + m.polygonOffsetUnits : '', s = 'V' + (m.side === THREE.DoubleSide ? 'D' : 'F') + ((lite ? m.toneMapped === false : m.clearcoat > 0.02) ? 'c' : '');   // in light mode c means a lamp that keeps its raw colour
  if (at && !ATLAS6.no.has(m)) return s + 'x' + at.page + nrm6(m) + (m.alphaTest ? 'a' + m.alphaTest : '') + (m.transparent ? add ? 'A' : m.depthWrite ? m.opacity === 1 ? 'b' : 'g' : 'n' : '') + po;
  if (m.alphaTest || !m.transparent && !m.depthWrite) return null; for (const k of PLAIN_MAPS) if (m[k] && m[k] !== LEAN.white && m[k] !== LEAN.flat) return null;
  return s + (m.transparent ? add ? 'A' : m.depthWrite ? 'g' : m.opacity < 0.5 ? 'w' : 'n' : '') + po;   // w: thin glass, so faint that the order it is drawn in doesn't show
}
function plainMat(k) {
  if (PLAIN[k]) return PLAIN[k]; const [, , cc, pg, nm, al, tr, po] = k.match(/^V(.)(c?)(?:x(\d+))?(?:N(\d+))?(?:a([\d.]+))?([bgnwA]?)(?:p(.*))?$/), c = !!cc, o = { vertexColors: true, side: k[1] === 'D' ? THREE.DoubleSide : THREE.FrontSide }, m = lite ? new THREE.MeshLambertMaterial(o) : new THREE[c ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial'](Object.assign(o, { roughness: 1, metalness: 1 })); if (c) { if (lite) m.toneMapped = false; else m.clearcoat = 1; } LEAN.done.add(m);
  if (pg) m.map = ATLAS6.pages[+pg].tex; if (nm) { const q = NRM6[+nm]; m.normalMap = q.t; m.normalScale.set(q.x, q.y); } if (al) m.alphaTest = +al; if (tr) { m.transparent = true; m.forceSinglePass = true; m.depthWrite = tr === 'b' || tr === 'g'; if (tr === 'A') m.blending = THREE.AdditiveBlending; if (tr === 'b' && !al) m.alphaTest = 0.02; } if (po) { m.polygonOffset = true; [m.polygonOffsetFactor, m.polygonOffsetUnits] = po.split('_').map(Number); }
  m.onBeforeCompile = s => {
    s.uniforms.uPool = POOL6.map; s.uniforms.uPoolK = POOL6.k; s.uniforms.uLampK = LAMPK6; night6(s); mirror6(s); const put = (w, a, b) => { s[w] = s[w].replace(a, a + b); };
    put('vertexShader', '#include <common>', '\nattribute vec4 aPbr; attribute vec4 aGlow; varying vec4 vPbr; varying vec4 vGlow;'); put('vertexShader', '#include <begin_vertex>', '\nvPbr = aPbr; vGlow = vec4(aGlow.rgb * 16.0, aGlow.a);');
    put('fragmentShader', '#include <common>', '\nvarying vec4 vPbr; varying vec4 vGlow; uniform float uLampK;'); put('fragmentShader', '#include <roughnessmap_fragment>', '\nroughnessFactor *= vPbr.x;'); put('fragmentShader', '#include <metalnessmap_fragment>', '\nmetalnessFactor *= vPbr.y;');
    put('fragmentShader', '#include <emissivemap_fragment>', '\n#ifdef USE_MAP\ntotalEmissiveRadiance += vGlow.rgb * mix(vec3(1.0), sampledDiffuseColor.rgb, vGlow.a);\n#else\ntotalEmissiveRadiance += vGlow.rgb;\n#endif'); put('fragmentShader', '#include <lights_physical_fragment>', '\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat = vPbr.z; material.clearcoatRoughness = clamp(vPbr.w, 0.0525, 1.0);\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'if (vPbr.w < 0.004) outgoingLight = totalEmissiveRadiance * (vGlow.a < 0.5 && max(vGlow.r, max(vGlow.g, vGlow.b)) > 1.0 ? uLampK : 1.0);\n#include <opaque_fragment>');   // lamps and painted light are simply their colour
  };
  m.customProgramCacheKey = () => 'plain6'; m.userData.plain6 = true; return (PLAIN[k] = m);
}
// ---- signs, screens and labels: every small picture on the floor is copied into a few big sheets, so all the signs in one part of the room
// are one draw as well. A picture that gets repainted later (a live board) leaves the sheet and is drawn by itself.
const NRM6 = [];   // cloth weave and other bump pictures that go with a small picture: [picture, strength]
function nrm6(m) { const t = m.normalMap; if (!t || t === LEAN.flat) return ''; const x = m.normalScale.x, y = m.normalScale.y, b = bakeTex(t); let i = NRM6.findIndex(q => q.src === b && q.x === x && q.y === y); if (i < 0) { const c = b.clone(); c.channel = 1; i = NRM6.push({ src: b, t: c, x, y }) - 1; } return 'N' + i; }
const ATLAS6 = { at: new Map(), no: new Set(), pages: [], size: 4096, pad: 8 };
function atDraw6(g, im, x, y, w, h) {
  const P = ATLAS6.pad, iw = im.width, ih = im.height, e = { w, h };
  g.imageSmoothingQuality = 'low';   // the edges are one dot wide, and most pictures keep their size: only a picture made smaller needs the slow, fine way
  g.drawImage(im, 0, 0, 1, ih, x - P, y, P, e.h); g.drawImage(im, iw - 1, 0, 1, ih, x + e.w, y, P, e.h); g.drawImage(im, 0, 0, iw, 1, x, y - P, e.w, P); g.drawImage(im, 0, ih - 1, iw, 1, x, y + e.h, e.w, P); if (e.w < iw || e.h < ih) g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, iw, ih, x, y, e.w, e.h);
}
function atlas6(root, skip) {
  if (!lite && !LEAN.white) return; const T = new Map(), S = ATLAS6.size, own = t => t && t !== LEAN.white && t !== LEAN.flat, v = new THREE.Vector2(), w = new THREE.Vector3(), no = ATLAS6.no;
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.material || o.layers.mask !== 1) return;
    for (const m of [].concat(o.material)) {
      const t = m.map; if (!own(t) || no.has(m)) continue; const im = t.image, bad = () => no.add(m);
      if (!litMat6(m) && !m.isMeshBasicMaterial || skip.has(m) || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') || !im || !(im instanceof HTMLCanvasElement) || !t.flipY || t.colorSpace !== THREE.SRGBColorSpace || im.width * im.height > 1100000 || Math.max(im.width, im.height) > 2048 || t.version < 1) { bad(); continue; }
      const weave = own(m.normalMap) && m.normalMapType === THREE.TangentSpaceNormalMap && !m.normalMap.channel; if (PLAIN_MAPS.some(k => k !== 'map' && own(m[k]) && !(k === 'emissiveMap' && m[k] === t) && !(k === 'normalMap' && weave))) { bad(); continue; }
      const u = o.geometry.attributes.uv; if (!u) { bad(); continue; } t.updateMatrix(); let i = 0; const e0 = t.wrapS === THREE.ClampToEdgeWrapping && t.wrapT === THREE.ClampToEdgeWrapping ? 0.026 : 0.002; for (; i < u.count; i++) { v.set(u.getX(i), u.getY(i)).applyMatrix3(t.matrix); if (v.x < -e0 || v.x > 1 + e0 || v.y < -e0 || v.y > 1 + e0) break; } if (i < u.count) { bad(); continue; }
      o.updateWorldMatrix(true, false); w.setFromMatrixPosition(o.matrixWorld); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, sz = Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) * o.matrixWorld.getMaxScaleOnAxis();
      let e = T.get(t); if (!e) T.set(t, e = { t, z: Math.floor(w.x / BT_CELL) + ',' + Math.floor(w.z / BT_CELL), m: [], sz: 0 }); if (weave) e.full = true; e.m.push(m); e.sz = Math.max(e.sz, sz);
    }
  });
  // shelves: tallest first within each part of the room; no more dots per metre than anyone could see
  const L = [...T.values()].filter(e => e.m.some(m => !no.has(m))); for (const e of L) { const im = e.t.image, k = e.full ? 1 : Math.min(1, Math.max(0.3, e.sz * (lite ? 150 : 220) / Math.max(im.width, im.height))); e.w = Math.max(4, Math.round(im.width * k)); e.h = Math.max(4, Math.round(im.height * k)); }
  // neighbours go on the same sheet; inside a sheet the tall ones first, so little of it is left empty
  L.sort((a, b) => a.z < b.z ? -1 : a.z > b.z ? 1 : b.h - a.h); const P = ATLAS6.pad; let pg = null, part = 0, sum = 0;
  for (const e of L) { const q = (e.w + P * 2) * (e.h + P * 2); if (sum + q > S * S * 0.82) { part++; sum = 0; } sum += q; e.pt = part; } L.sort((a, b) => a.pt - b.pt || b.h - a.h); part = -1;
  for (const e of L) { if (e.pt !== part) { part = e.pt; pg = null; }
    const W = e.w + P * 2, H = e.h + P * 2; let sh = pg && pg.sh.find(s => s.x + W <= S && s.h >= H);
    if (!sh) { if (!pg || pg.y + H > S) { const c = document.createElement('canvas'); c.width = c.height = S; pg = { c, g: c.getContext('2d'), y: 0, sh: [] }; pg.g.fillStyle = '#000'; pg.g.imageSmoothingQuality = 'high'; ATLAS6.pages.push(pg); } sh = { x: 0, y: pg.y, h: H }; pg.sh.push(sh); pg.y += H; }
    const x = sh.x + P, y = sh.y + P; sh.x += W; atDraw6(pg.g, e.t.image, x, y, e.w, e.h); (pg.all || (pg.all = [])).push([e.t, x, y, e.w, e.h]);
    ATLAS6.at.set(e.t, { page: ATLAS6.pages.indexOf(pg), a: e.w / S, b: x / S, y, h: e.h });
  }
  for (const p of ATLAS6.pages) if (!p.tex) { const h = Math.min(S, Math.ceil(p.y / 256) * 256); if (h < S) { const c = document.createElement('canvas'); c.width = S; c.height = h; c.getContext('2d').drawImage(p.c, 0, 0); p.c.width = 1; p.c = c; } p.H = h; p.tex = new THREE.CanvasTexture(p.c); p.tex.colorSpace = THREE.SRGBColorSpace; p.tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); p.tex.onUpdate = () => { p.c.width = p.c.height = 1; }; p.redo = () => { p.c.width = S; p.c.height = p.H; const g = p.c.getContext('2d'); g.fillStyle = '#000'; for (const [t, x, y, w, h] of p.all) atDraw6(g, t.image, x, y, w, h); p.tex.needsUpdate = true; }; }   // the sheet lives on the graphics card from then on
  for (const e of L) { const q = ATLAS6.at.get(e.t), h = ATLAS6.pages[q.page].H; q.c = q.h / h; q.d = 1 - (q.y + q.h) / h; }
}
// in one mesh some pieces throw a shadow and some (ceilings, glass, lamps) must not: the fourth number of each corner's normal says which
const CASTM6 = [];
function castMat6(side) {
  if (CASTM6[side]) return CASTM6[side]; const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 normal6;').replace('#include <project_vertex>', '#include <project_vertex>\nif (normal6.w < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);'); }; m.customProgramCacheKey = () => 'cast6';
  return (CASTM6[side] = m);
}
// ---- the same marble at another size is still the same marble: how a picture is stretched goes into the corners, so slabs cut from one stone join
const BAKE6 = new WeakMap(), BAKEK = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'bumpMap', 'alphaMap'];
const sameM = (a, b) => a.elements.every((x, i) => Math.abs(x - b.elements[i]) < 1e-6);
function bakeOf(m) {   // the stretch all pictures of this material share, or null
  let M = null; for (const k of BAKEK) { const t = m[k]; if (!t || t === LEAN.white || t === LEAN.flat) continue; if (!t.isCanvasTexture && !t.isDataTexture || t.isVideoTexture || t.channel) return null; if (t.matrixAutoUpdate) t.updateMatrix(); if (!M) M = t.matrix; else if (!sameM(M, t.matrix)) return null; }
  return M;
}
function bakeTex(t) { let c = BAKE6.get(t.source); const id = [t.wrapS, t.wrapT, t.minFilter, t.magFilter, t.anisotropy, t.colorSpace, t.flipY].join(); if (!c) BAKE6.set(t.source, c = {}); if (!c[id]) { const q = c[id] = t.clone(); q.repeat.set(1, 1); q.offset.set(0, 0); q.center.set(0, 0); q.rotation = 0; q.matrixAutoUpdate = true; q.updateMatrix(); q.version = 1; } return c[id]; }
const SEEN6 = [], seen6 = (o, d) => { o.userData.dyn = true; SEEN6.push({ o, d, w: null }); return o; };
// ---- three.js writes out rounded boxes and joined shapes corner by corner for every triangle, so most corners are stored five or six times.
// Here each one is kept once: the same shape, a fifth of the memory, and a fifth of the work for the graphics chip.
const WELD6 = new WeakSet();
// copying one shape's corners into a merged mesh: plain loops of their own, so the browser can make each of them fast. v: where it goes, n: how many,
// J: which corners (null: all of them, in order)
function put6(P, S, e, v, n, J) {
  const a0 = e[0], a1 = e[1], a2 = e[2], b0 = e[4], b1 = e[5], b2 = e[6], c0 = e[8], c1 = e[9], c2 = e[10], d0 = e[12], d1 = e[13], d2 = e[14];
  for (let k = 0, t = v * 3; k < n; k++, t += 3) { const j = (J ? J[k] : k) * 3, x = S[j], y = S[j + 1], z = S[j + 2]; P[t] = a0 * x + b0 * y + c0 * z + d0; P[t + 1] = a1 * x + b1 * y + c1 * z + d1; P[t + 2] = a2 * x + b2 * y + c2 * z + d2; }
}
function putN6(N, S, q, v, n, J) {
  const a0 = q[0], a1 = q[1], a2 = q[2], b0 = q[3], b1 = q[4], b2 = q[5], c0 = q[6], c1 = q[7], c2 = q[8];
  for (let k = 0, t = v * 4; k < n; k++, t += 4) { const j = (J ? J[k] : k) * 3, X = S[j], Y = S[j + 1], Z = S[j + 2], x = a0 * X + b0 * Y + c0 * Z, y = a1 * X + b1 * Y + c1 * Z, z = a2 * X + b2 * Y + c2 * Z, l = 32767 / (Math.sqrt(x * x + y * y + z * z) || 1); N[t] = x * l; N[t + 1] = y * l; N[t + 2] = z * l; }
}
function put4x6(A, v, n, a, b, c, d) { for (let t = v * 4, z = t + n * 4; t < z; t += 4) { A[t] = a; A[t + 1] = b; A[t + 2] = c; A[t + 3] = d; } }
function putUV6(U, S, m, v, n, J, AT) {
  if (!m) { for (let k = 0, t = v * 2; k < n; k++, t += 2) { const j = (J ? J[k] : k) * 2; U[t] = S[j]; U[t + 1] = S[j + 1]; } return; }
  const a = m[0], b = m[3], c = m[6], d = m[1], e = m[4], f = m[7];
  for (let k = 0, t = v * 2; k < n; k++, t += 2) { const j = (J ? J[k] : k) * 2, x = S[j], y = S[j + 1], p = a * x + b * y + c, q = d * x + e * y + f; if (AT) { U[t] = clamp01(p) * AT.a + AT.b; U[t + 1] = clamp01(q) * AT.c + AT.d; } else { U[t] = p; U[t + 1] = q; } }
}
function weldRun6(D, Z, N, tab, mask, ix, from) {
  let n = 0;
  for (let i = 0, at = 0; i < N; i++, at += Z) {
    let h = 0; for (let k = 0; k < Z; k++) { h = Math.imul(h ^ D[at + k], 0x9E3779B1); h ^= h >>> 15; } h &= mask;
    for (;;) { const j = tab[h]; if (j < 0) { tab[h] = n; from[n] = i; ix[i] = n++; break; } const f = from[j] * Z; let k = 0; while (k < Z && D[at + k] === D[f + k]) k++; if (k === Z) { ix[i] = j; break; } h = h + 1 & mask; }
  }
  return n;
}
function weld6(g) {
  if (WELD6.has(g)) return; WELD6.add(g); const N = g.attributes.position && g.attributes.position.count; if (g.index || !N || N < 60 || g.drawRange.start || g.drawRange.count !== Infinity || Object.keys(g.morphAttributes).length) return;
  const A = []; for (const k in g.attributes) { const a = g.attributes[k]; if (a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || a.count !== N || a.version > 0 || a.usage !== THREE.StaticDrawUsage) return; A.push([k, a, a.array instanceof Float32Array ? new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length) : a.array, a.itemSize]); }
  // all numbers of a corner side by side, so that two corners are compared in one plain loop
  let Z = 0; for (const a of A) Z += a[3]; const D = new Uint32Array(N * Z); { let q = 0; for (const [, , a, z] of A) { for (let k = 0; k < z; k++, q++) for (let i = 0, s = k, t = q; i < N; i++, s += z, t += Z) D[t] = a[s]; } }
  let bits = 6; while (1 << bits < N * 2) bits++; const tab = new Int32Array(1 << bits).fill(-1), mask = tab.length - 1, ix = N > 65535 ? new Uint32Array(N) : new Uint16Array(N), from = new Uint32Array(N), n = weldRun6(D, Z, N, tab, mask, ix, from);
  if (n > N * 0.8) return;
  for (const [k, a, , z] of A) { const to = new a.array.constructor(n * z); for (let i = 0; i < n; i++) for (let q = 0; q < z; q++) to[i * z + q] = a.array[from[i] * z + q]; const b = new THREE.BufferAttribute(to, z, a.normalized); g.setAttribute(k, b); }
  g.setIndex(new THREE.BufferAttribute(n > 65535 ? ix : ix instanceof Uint16Array ? ix : new Uint16Array(ix), 1));
}
const KEPT6 = [];   // what was freed, for src/lost6.js
const freed6 = a => { if (a.usage === THREE.StaticDrawUsage) a.onUpload(function () { if (!this.keep6 && this.array.length) { this.keep6 = new Blob([this.array]); KEPT6.push(new WeakRef(this)); } this.array = new this.array.constructor(0); }); };   // once it is on the graphics card, the copy in memory isn't needed
// ---- one step further: all the big meshes that look the same, from every corner of the hall, live in ONE buffer. Each frame only the parts in
// view are sent, near ones in full and far ones simply, in a single call to the graphics card (multi-draw). So a frame costs one step per LOOK,
// however big the hall is. The big meshes themselves stay as bookkeeping: where a part is, whether it shows, and which version of it.
const PAGE6 = { was: new Float64Array(16), on: null, gl: null, ext: null, F: new THREE.Frustum(), M: new THREE.Matrix4(), S: new THREE.Sphere() };
function pageGl6() {   // while `on` is set, the next draw is the list of parts instead of the whole buffer
  const gl = R.getContext(); if (PAGE6.gl === gl) return; PAGE6.gl = gl; PAGE6.ext = gl.getExtension('WEBGL_multi_draw'); const was = gl.drawElements;
  gl.drawElements = function (mode, count, type, off) { const p = PAGE6.on, E = PAGE6.ext; if (!p) return was.call(gl, mode, count, type, off); if (!p.n) return; if (E) E.multiDrawElementsWEBGL(mode, p.c, 0, type, p.o, 0, p.n); else for (let i = 0; i < p.n; i++) was.call(gl, mode, p.c[i], type, p.o[i]); };
}
function pages6(bt) {
  if (typeof R === 'undefined' || !R || !bt.cells) return; pageGl6(); const B = new Map();
  for (const X of bt.cells) {
    if (!X.parent || !X.visible && !X.userData.far6) continue; const m = X.material, pl = m.userData.plain6; if (m.transparent && !pl) continue;
    const k = X.userData.key6 + '|' + X.renderOrder + (pl ? '' : (X.castShadow ? 'c' : '') + (X.receiveShadow ? 'r' : '')) + '|' + Object.keys(X.geometry.attributes).filter(a => a !== 'aGlow').sort().join(); let b = B.get(k); if (!b) B.set(k, b = []); b.push(X);
  }
  for (const L of B.values()) if (L.length > 1) page6(bt, L);
  bt.cells = null;
}
// what the camera sees, worked out once per view and not once per page
function eye6(c) { PAGE6.M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); const a = PAGE6.M.elements, b = PAGE6.was; let same = true; for (let i = 0; i < 16; i++) if (a[i] !== b[i]) { same = false; b[i] = a[i]; } return same ? PAGE6.F : PAGE6.F.setFromProjectionMatrix(PAGE6.M); }
// a page with none of its parts in view is left out before the renderer sets anything up for it
{ const P = THREE0.Frustum.prototype, was = P.intersectsObject; P.intersectsObject = function (o) { if (PAGE6.all) return true; const p = o.userData.page6; if (!p) return was.call(this, o); for (const X of p.L) if (X.parent && X.visible && (!X.frustumCulled || this.intersectsSphere(X.geometry.boundingSphere))) return true; return false; }; }
function page6(bt, L) {
  const geos = X => X.userData.geo6 || [X.geometry], A = {}; let nv = 0; for (const X of L) { X.userData.v6 = nv; nv += X.geometry.attributes.position.count; }
  for (const X of L) for (const k in X.geometry.attributes) if (!A[k]) { const a = X.geometry.attributes[k]; A[k] = { a, to: new a.array.constructor(nv * a.itemSize) }; }
  for (const X of L) for (const k in X.geometry.attributes) if (k !== 'normal6') A[k].to.set(X.geometry.attributes[k].array, X.userData.v6 * A[k].a.itemSize);
  let ni = 0; for (let k = 0; k <= LOD6.length; k++) for (const X of L) { const g = geos(X)[k]; if (g) { g.pg6 = { off: ni, n: g.index.count }; ni += g.index.count; } } const I = new Uint32Array(ni), G = new THREE.BufferGeometry(), ix = new THREE.BufferAttribute(I, 1); let n0 = 0;
  for (const X of L) geos(X).forEach((g, k) => { const s = g.index.array, { off, n } = g.pg6, v = X.userData.v6; for (let i = 0; i < n; i++) I[off + i] = s[i] + v; g.pg6.ix = ix; g.setIndex(new THREE.BufferAttribute(I.subarray(off, off + n), 1)); if (!k) n0 += n; });
  for (const k in A) if (k !== 'normal6') { const b = new THREE.BufferAttribute(A[k].to, A[k].a.itemSize, A[k].a.normalized); freed6(b); G.setAttribute(k, b); } if (A.normal6) G.setAttribute('normal6', G.attributes.normal);
  G.setIndex(ix); G.setDrawRange(0, n0); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); for (const X of L) for (const g of geos(X)) for (const k in g.attributes) g.attributes[k].array = new g.attributes[k].array.constructor(0);
  const X0 = L[0], S = new THREE.Mesh(G, X0.material), cast = L.find(X => X.castShadow), list = { c: new Int32Array(L.length), o: new Int32Array(L.length), n: 0 }, P = { L, list, z: new Float32Array(L.length) };
  S.userData.batch6 = S.userData.dyn = true; S.userData.page6 = P; const see = X0.material.transparent && X0.material.blending !== THREE.AdditiveBlending; S.renderOrder = see && !X0.renderOrder ? -0.4 : X0.renderOrder;   // signs and panes: back to front among themselves, and before water, sparks and tags
  S.castShadow = !!cast; if (cast && cast.customDepthMaterial) S.customDepthMaterial = cast.customDepthMaterial; S.receiveShadow = L.some(X => X.receiveShadow); S.raycast = () => {}; S.matrixAutoUpdate = false;   // culled by its parts, see below
  S.onBeforeRender = (r, sc, c) => {
    const F = eye6(c), e = c.matrixWorld.elements, D = P.d || (P.d = []); D.length = 0; let gone = 0;
    for (const X of P.L) { if (!X.parent) { gone++; continue; } const b = X.geometry.boundingSphere; if (!X.visible || !PAGE6.all && X.frustumCulled && !F.intersectsSphere(b)) continue; X.z6 = Math.hypot(b.center.x - e[12], b.center.y - e[13], b.center.z - e[14]) - b.radius; if (MIR6.now && (b.center.y + b.radius < 0.5 || b.radius < X.z6 * 0.035)) continue; D.push(X); }
    if (gone) P.L = P.L.filter(X => X.parent); D.sort(see ? (a, b) => b.z6 - a.z6 : (a, b) => a.z6 - b.z6); for (let i = 0; i < D.length; i++) { const q = D[i].geometry.pg6; list.c[i] = q.n; list.o[i] = q.off * 4; } list.n = D.length; PAGE6.on = list;
  };
  S.onAfterRender = () => { PAGE6.on = null; };
  for (const X of L) X.layers.set(BT_LAYER); bt.scene.add(S); S.updateMatrixWorld(true); (bt.sheets || (bt.sheets = [])).push(S); bt.stats.pages = (bt.stats.pages || 0) + 1; bt.stats.parts = (bt.stats.parts || 0) + L.length;
}
const zap6 = (g, a, n) => { const ix = g.index, q = g.pg6, to = q ? q.ix : ix; ix.array.fill(0, a, a + n); to.addUpdateRange((q ? q.off : 0) + a, n); to.needsUpdate = true; };   // these triangles are gone
const row6M = new THREE.Matrix4(), row6V = new THREE.Vector3();
class Batch6 {
  constructor(scene) { this.scene = scene; this.t0 = performance.now(); this.snap = null; this.queue = []; this.dyn = new WeakSet(); this.matDyn = new WeakSet(); this.src = new Map(); this.watched = new WeakSet(); this.mats = new WeakMap(); this.bake = new WeakMap(); this.stats = { sources: 0, merged: 0, evicted: 0 }; this.ready = false; }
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
  matNow(m) { return [m.opacity, m.color && m.color.getHex(), m.emissive && m.emissive.getHex(), m.emissiveIntensity, m.visible, m.map && m.map.uuid, m.map && m.map.offset.x + m.map.offset.y * 7 + m.map.repeat.x * 31, m.normalMap && m.normalMap.offset.x + m.normalMap.offset.y * 7, m.transparent].join(); }
  // ---- 2. two meshes can share a draw when their materials look the same (colour goes into the vertices)
  sig(m) {
    if (this.mats.has(m)) return this.mats.get(m);
    let s = null;
    if (/^Mesh(Standard|Physical|Lambert|Basic|Phong)Material$/.test(m.type) && !Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile') && !m.aoMap && !m.lightMap && !m.displacementMap && !m.transmission) {
      if (this.matDyn.has(m)) s = 'u' + m.uuid; else if ((s = plainOf(m))) { /* joins every other plain surface */ }
      else {
        s = m.type; const bk = litMat6(m) ? bakeOf(m) : null; if (bk) { this.bake.set(m, bk); s += '|bk'; }
        for (const k of Object.keys(m).sort()) {
          if (/^(uuid|id|name|version|color|userData|_.*|isMaterial|.*[Ll]isteners)$/.test(k)) continue; const v = m[k];
          if (v == null || typeof v === 'function') continue;
          if (typeof v !== 'object') { if (v !== false && v !== '') s += '|' + k + ':' + (typeof v === 'number' ? Math.round(v * 50) / 50 : v); }
          else if (v.isTexture) s += '|' + k + '=' + (bk && BAKEK.includes(k) && v !== LEAN.white && v !== LEAN.flat ? bakeTex(v).uuid : v.uuid); else if (v.isColor) s += '|' + k + '#' + (k === 'emissive' && !m.emissiveIntensity ? 0 : v.getHex()); else if (v.x !== undefined) s += '|' + k + '@' + [v.x, v.y, v.z]; else if (Array.isArray(v)) s += v.length ? '|' + k + (v.every(x => typeof x === 'number') ? v.join() : m.uuid) : ''; else s += '|' + k + (k === 'defines' ? JSON.stringify(v) : m.uuid);
        }
      }
    }
    this.mats.set(m, s); return s;
  }
  can(o) {
    const g = o.geometry, m = o.material;
    if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || o.userData.batch6 || !m || !g || !g.attributes.position || g.morphAttributes.position || g.attributes.position.isInterleavedBufferAttribute) return false;
    if (Array.isArray(m)) return !o.isInstancedMesh && o.layers.mask === 1 && o.visible && o.matrixAutoUpdate && g.groups.length > 0 && !this.src.has(o) && !this.dyn.has(o) && g.groups.every(q => m[q.materialIndex] && m[q.materialIndex].visible && this.sig(m[q.materialIndex]) !== null);
    if (o.isInstancedMesh && (o.morphTexture || o.count * g.attributes.position.count > ((this.sig(m) || '')[0] === 'V' ? 200000 : 15000) || !o.count || o.instanceMatrix.usage !== THREE.StaticDrawUsage)) return false;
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
    const inv = root.matrixWorld.clone().invert(), B = new Map(), same = new Map(), world = root === this.scene, box = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3(), IM0 = new THREE.Matrix4();
    const walk = o => {
      if (o !== root) { if (this.dyn.has(o)) { if (o.children.length) this.queue.push(o); return; } if (!o.visible) return; }
      if (o !== root && this.ghost(o)) { /* never drawn */ } else if (world && this.thinCan(o)) this.thin(o); else if (o !== root && this.can(o)) {
        weld6(o.geometry); const multi = Array.isArray(o.material), gs = multi ? o.geometry.groups : world && !o.material.transparent && cuts6(o) || [null];
        // a few big ones of the same thing (columns, statues) go piece by piece, each with whatever stands next to it
        const ones = world && o.isInstancedMesh && !multi && (this.sig(o.material) || '')[0] === 'V' && !/^V[^|]*[bgnwA]/.test(this.sig(o.material)) ? o.count : 0;
        for (let one = ones ? 0 : -1; one < ones; one++) for (const gr of gs) { const mt = multi ? o.material[gr.materialIndex] : o.material;
        const pv = world && this.sig(mt)[0] === 'V'; let k = this.sig(mt) + '|' + o.renderOrder + (pv ? '' : (o.castShadow ? 'c' : '') + (o.receiveShadow ? 'r' : '')) + (o.frustumCulled || o.isInstancedMesh ? '' : 'n'); const base = k; same.set(k, (same.get(k) || 0) + 1);
        let fine = 0;
        if (world) {
          if (gr && gr.box6) { gr.box6.getCenter(c); k += '|' + Math.floor(c.x / BT_CELL) + ',' + Math.floor(c.z / BT_CELL); } else {
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); if (one >= 0) { o.getMatrixAt(one, IM0); box.copy(o.geometry.boundingBox).applyMatrix4(IM0); } else if (o.isInstancedMesh) { o.computeBoundingBox(); box.copy(o.boundingBox); } else box.copy(o.geometry.boundingBox); box.applyMatrix4(o.matrixWorld); box.getCenter(c); box.getSize(sz);
          if (Math.max(sz.x, sz.y, sz.z) > 5 && triOf(o.geometry) * (o.isInstancedMesh && one < 0 ? o.count : 1) <= 48) k += '|flat'; else   // floors, walls and ceilings are a few triangles each: nothing to gain from leaving some out
          if (Math.max(sz.x, sz.z) > 90) k += '|big' + Math.round(c.x / 60) + ',' + Math.round(c.z / 60); else {
            // small pieces go together by size in smaller areas, so buttons, bolts and trims across the hall can be left out (see fineLook)
            if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); let r = o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(); if (o.isInstancedMesh) { o.getMatrixAt(Math.max(0, one), IM0); r *= IM0.getMaxScaleOnAxis(); }
            fine = !o.frustumCulled || o.userData.farSeen ? 0 : r < 0.11 ? 0.11 : r < 0.24 ? 0.24 : r < 0.48 ? 0.48 : 0; const heavy = !fine && triOf(o.geometry) * (o.isInstancedMesh && one < 0 ? o.count : 1) > 500, cell = fine || heavy ? BT_FINE : BT_WIDE; k += '|' + Math.floor(c.x / cell) + ',' + Math.floor(c.z / cell) + (fine ? 'f' + fine + ',' + Math.floor(c.y / 12) : heavy ? 'h' : '');
          }
          }
        }
        if (mt.transparent && mt.blending === THREE.NormalBlending && world && !o.userData.flat && !/^V[^|]*[bw]/.test(k)) k += '|' + this.topOf(o).id;   // see-through things are sorted back to front: only join the ones that belong together
        let b = B.get(k); if (!b) B.set(k, b = []); b.push({ o, m: mt, gr, fine, one, base }); }
      }
      for (const ch of o.children) walk(ch);
    };
    walk(root);
    for (const L of B.values()) if (L.length > 1 || world && !this.ready && same.get(L[0].base) > 1 && this.sig(L[0].m)[0] !== 'u' || L[0].gr || L[0].one >= 0 || triOf(L[0].o.geometry) > 1500 && world) for (let i = 0; i < L.length; i += 600) this.merge(root, L.slice(i, i + 600), inv);
  }
  topOf(o) { while (o.parent && o.parent !== this.scene) o = o.parent; return o; }
  alive(o) { while (o) { if (o === this.scene) return true; o = o.parent; } return false; }
  merge(root, L, inv) {
    let nv = 0, ni = 0, tex = false; const m0 = L[0].m; if (this.sig(m0)[0] === 'V') tex = this.sig(m0).includes('x'); else for (const k in m0) if (m0[k] && m0[k].isTexture && k !== 'envMap') tex = true;
    // only the corners a piece uses are copied (a multi-material mesh is several pieces of one geometry)
    for (const s of L) {
      const g = s.o.geometry, p = g.attributes.position.count, ix = g.index, a = s.gr ? s.gr.start : 0, n = Math.min(s.gr ? s.gr.count : Infinity, (ix ? ix.count : p) - a); s.a = a; s.n = n; s.c = s.o.isInstancedMesh && !(s.one >= 0) ? s.o.count : 1;
      s.map = null; s.v = p; if (s.gr) { s.map = new Map(); for (let j = 0; j < n; j++) { const q = ix ? ix.getX(a + j) : a + j; if (!s.map.has(q)) s.map.set(q, s.map.size); } s.v = s.map.size; }
      nv += s.v * s.c; ni += n * s.c;
    }
    const P = new Float32Array(nv * 3), N = new Int16Array(nv * 4), C = new Uint16Array(nv * 4), U = tex ? new Float32Array(nv * 2) : null, W = /^V[^|]*N\d/.test(this.sig(m0)) ? new Float32Array(nv * 2) : null, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    const M = new THREE.Matrix4(), IM = new THREE.Matrix4(), N3 = new THREE.Matrix3(), own = this.sig(m0)[0] === 'u', UV = new THREE.Vector2(), pl = this.sig(m0)[0] === 'V' ? this.sig(m0) : null, PB = pl ? new Uint8Array(nv * 4) : null, GL = pl ? new Uint16Array(nv * 4) : null, IC = new THREE.Color(); let v = 0, i = 0, cast6 = false; const rec = { root, mesh: null, left: 0 }, far = root === this.scene && ni > 1500 ? LOD6.map(() => []) : [];
    for (const s of L) {
      const o = s.o, g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, F0 = far.map(a => a.length), pa = nums6(p, 3), na = nums6(n, 3), vc = s.m.vertexColors && g.attributes.color, col = own ? null : s.m.color, ix = g.index, from = i, sm = s.m, basic = sm.isMeshBasicMaterial, AT = pl && tex ? ATLAS6.at.get(sm.map) : null, ew = AT && (basic || sm.emissiveMap === sm.map) ? 65535 : 0, bM = !pl && !own ? this.bake.get(sm) : null, nmx = W ? (sm.normalMap.updateMatrix(), sm.normalMap.matrix) : null, oa = pl && sm.transparent ? sm.opacity * 65535 : 65535, pb = pl && [basic ? 255 : Math.round(clamp01(sm.roughness) * 255), basic ? 0 : Math.round(clamp01(sm.metalness) * 255), Math.round(clamp01(sm.clearcoat || 0) * 255), basic ? 0 : Math.max(2, Math.round(clamp01(sm.clearcoatRoughness || 0) * 255))], gl = pl && (basic ? null : [sm.emissive.r, sm.emissive.g, sm.emissive.b].map(x => Math.min(65535, x * sm.emissiveIntensity * 4096)));
      const J = s.map ? Int32Array.from(s.map.keys()) : null, back = J ? new Int32Array(p.count) : null; if (J) for (let k = 0; k < J.length; k++) back[J[k]] = k;
      for (let c = 0; c < s.c; c++) {
        M.multiplyMatrices(inv, o.matrixWorld); let cr = col ? col.r : 1, cg = col ? col.g : 1, cb = col ? col.b : 1;
        if (o.isInstancedMesh) { const ci = s.one >= 0 ? s.one : c; o.getMatrixAt(ci, IM); M.multiply(IM); if (o.instanceColor) { o.getColorAt(ci, IC); cr *= IC.r; cg *= IC.g; cb *= IC.b; } }
        N3.getNormalMatrix(M); const e = M.elements, q = N3.elements, flip = M.determinant() < 0;
        put6(P, pa, e, v, s.v, J); if (n) putN6(N, na, q, v, s.v, J);
        if (!vc) { const c1 = Math.min(1, cr) * 65535, c2 = Math.min(1, cg) * 65535, c3 = Math.min(1, cb) * 65535; put4x6(C, v, s.v, c1, c2, c3, oa); }
        else for (let k = 0, a = v; k < s.v; k++, a++) { const j = J ? J[k] : k; C[a * 4] = Math.min(1, cr * vc.getX(j)) * 65535; C[a * 4 + 1] = Math.min(1, cg * vc.getY(j)) * 65535; C[a * 4 + 2] = Math.min(1, cb * vc.getZ(j)) * 65535; C[a * 4 + 3] = oa; }
        if (pl) {
          put4x6(PB, v, s.v, pb[0], pb[1], pb[2], pb[3]);
          if (!basic) put4x6(GL, v, s.v, gl[0], gl[1], gl[2], ew); else if (!vc) put4x6(GL, v, s.v, Math.min(65535, cr * 4096), Math.min(65535, cg * 4096), Math.min(65535, cb * 4096), ew);
          else for (let k = 0, a = v; k < s.v; k++, a++) { const j = J ? J[k] : k; GL[a * 4] = Math.min(65535, cr * vc.getX(j) * 4096); GL[a * 4 + 1] = Math.min(65535, cg * vc.getY(j) * 4096); GL[a * 4 + 2] = Math.min(65535, cb * vc.getZ(j) * 4096); GL[a * 4 + 3] = ew; }
        }
        if (U && u) { const ua = nums6(u, 2); if (AT) { putUV6(U, ua, sm.map.matrix.elements, v, s.v, J, AT); if (W) putUV6(W, ua, nmx.elements, v, s.v, J, null); } else putUV6(U, ua, bM ? bM.elements : null, v, s.v, J, null); }
        const xa = ix ? ix.array : null, at = j => { const w = xa ? xa[s.a + j] : s.a + j; return v + (back ? back[w] : w); };
        for (let j = 0; j + 2 < s.n; j += 3) { I[i++] = at(j); I[i++] = at(flip ? j + 2 : j + 1); I[i++] = at(flip ? j + 1 : j + 2); }
        far.forEach((A, k) => { if (s.gr && !s.gr.box6 || !s.gr && (s.a || s.n !== (ix ? ix.count : p.count))) { for (let j = i - s.n; j < i; j++) A.push(I[j]); return; } const L6 = s.gr ? lodIx6(g, k, M.getMaxScaleOnAxis(), s.a, s.n, !!(U || W)) : lodIx6(g, k, M.getMaxScaleOnAxis(), 0, Infinity, !!(U || W)), w = back ? j => v + back[j] : j => v + j; for (let j = 0; j + 2 < L6.length; j += 3) A.push(w(L6[j]), w(L6[flip ? j + 2 : j + 1]), w(L6[flip ? j + 1 : j + 2])); });
        if (pl && o.castShadow && !(s.fine === 0.11)) { cast6 = true; for (let j = v; j < v + s.v; j++) N[j * 4 + 3] = 32767; } v += s.v;
      }
      let S = this.src.get(o); if (!S) this.src.set(o, S = []); S.push({ rec, from, n: i - from, far: far.map((a, k) => [F0[k], a.length - F0[k]]) }); rec.left++;
    }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); if (U) G.setAttribute('uv', new THREE.BufferAttribute(U, 2)); if (W) G.setAttribute('uv1', new THREE.BufferAttribute(W, 2)); G.setIndex(new THREE.BufferAttribute(I, 1));
    let mat = m0; if (pl) { G.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); G.setAttribute('normal6', G.attributes.normal); G.setAttribute('aPbr', new THREE.BufferAttribute(PB, 4, true)); if (GL.some(x => x)) G.setAttribute('aGlow', new THREE.BufferAttribute(GL, 4, true)); mat = plainMat(pl); } else if (!own || m0.vertexColors) { G.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); mat = own ? m0 : m0.clone(); if (!own) { if (this.bake.get(m0)) for (const k of BAKEK) { const t = m0[k]; if (t && t !== LEAN.white && t !== LEAN.flat) mat[k] = bakeTex(t); } if (mat.color) mat.color.setRGB(1, 1, 1); mat.vertexColors = true; } }
    G.computeBoundingSphere(); if (L[0].fine || far.length) G.computeBoundingBox();
    const o0 = L[0].o, X = new THREE.Mesh(G, mat); X.userData.batch6 = true; X.userData.dyn = true; X.renderOrder = pl && !o0.renderOrder && mat.transparent && mat.depthWrite && mat.alphaTest === 0.02 ? -0.5 : o0.renderOrder; X.castShadow = pl ? cast6 : o0.castShadow && L[0].fine !== 0.11; if (pl && cast6) X.customDepthMaterial = castMat6(mat.side); X.receiveShadow = pl ? L.some(s => s.o.receiveShadow) : o0.receiveShadow; X.frustumCulled = o0.frustumCulled || o0.isInstancedMesh; X.raycast = () => {}; X.matrixAutoUpdate = false; rec.mesh = X; if (far.length && far[2].length < ni * 0.8) { rec.geo = [G]; for (const a of far) { const g = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(new THREE.BufferAttribute(nv > 65535 ? new Uint32Array(a) : new Uint16Array(a), 1)); g.boundingSphere = G.boundingSphere; rec.geo.push(g); } } root.add(X); X.updateMatrixWorld(true);
    if (L[0].fine || rec.geo) { X.userData.far6 = L[0].fine ? L[0].fine / 0.0085 : Infinity; X.userData.geo6 = rec.geo; (this.fine = this.fine || []).push(X); }
    X.userData.key6 = this.sig(m0); if (root === this.scene && !this.ready) (this.cells = this.cells || []).push(X);
    for (const k in G.attributes) freed6(G.attributes[k]);
    for (const s of L) { s.o.layers.set(BT_LAYER); s.o.matrixAutoUpdate = false; if (root === this.scene && !s.o.children.length) s.o.updateMatrixWorld = BT_STILL; this.watchMesh(s.o, s.m, own); for (let q = s.o.parent; q && q !== root; q = q.parent) this.watchNode(q); }
    this.stats.merged++; this.stats.sources += L.length;
  }
  // ---- 4. cut something back out when a script touches it
  out(o, sleep) {   // everything folded at or under o comes back as itself
    const hit = []; o.traverse(q => { if (this.src.has(q)) hit.push(q); });
    for (const q of hit) {
      const S = this.src.get(q); this.src.delete(q); q.layers.set(0); SLIM6.dirty = true; q.matrixWorldNeedsUpdate = true; q.matrixAutoUpdate = true; if (q.updateMatrixWorld === BT_STILL) delete q.updateMatrixWorld; this.stats.evicted++;
      if (S.thin) { this.thins.splice(this.thins.indexOf(S.thin), 1); for (const X of S.thin.X) { X.visible = false; (this.gone = this.gone || []).push(X); } continue; }
      for (const s of S) {
        if (s.rec.geo) s.far.forEach(([a, n], k) => zap6(s.rec.geo[k + 1], a, n));
        const X = s.rec.mesh; if (--s.rec.left <= 0) { X.visible = false; X.userData.far6 = 0; (this.gone = this.gone || []).push(X); continue; }   // taken out in step(): a script may be walking the scene right now
        zap6(s.rec.geo ? s.rec.geo[0] : X.geometry, s.from, s.n);
      }
    }
    return hit.length;
  }
  touched(o) { if (this.dead || this.mute || this.dyn.has(o)) return; this.dyn.add(o); if (o.layers.mask === 1 << 6) o.layers.set(0); const n = this.out(o); if (n > 1) this.queue.push(o); }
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
    const mh = () => { if (this.dead || this.mute || this.matDyn.has(m)) return; this.matDyn.add(m); this.mats.delete(m); for (const q of L.splice(0)) this.out(q); };
    for (const k of ['opacity', 'emissiveIntensity', 'visible', 'map', 'transparent', 'emissiveMap', 'envMapIntensity', 'roughness', 'metalness']) if (k in m) this.field(m, k, mh);
    for (const t of new Set(BAKEK.map(k => m[k]))) if (t && t !== LEAN.white && t !== LEAN.flat && (t === m.map && ATLAS6.at.has(t) || this.bake.has(m))) { let W = t.userData.b6m; if (!W) { Object.defineProperty(t.userData, 'b6m', { value: W = [], enumerable: false }); const all = () => { for (const f of W.splice(0)) f(); }; this.field(t, 'version', all); for (const q of [t.offset, t.repeat]) for (const k of ['x', 'y']) this.field(q, k, all); } W.push(mh); }
    for (const c of [m.color, m.emissive]) if (c) for (const k of ['r', 'g', 'b']) this.field(c, k, mh);
  }
  // ---- each frame: a little work at a time
  step(t) {
    const age = performance.now() - this.t0;
    if (this.gone) { for (const X of this.gone) { if (X.parent) X.parent.remove(X); if (X.userData.thin6) X.dispose(); for (const g of X.userData.geo6 || [X.geometry]) if (!X.userData.thin6 || g !== X.userData.thin6) g.dispose(); } this.gone = null; }
    if (!this.snap) { this.look(); return; }
    if (!this.ready) { if (age < 120 || (this.n = (this.n || 0) + 1) < 4) return; this.look(); this.snap = { S: new Map(), M: new Map() }; const a = performance.now(); atlas6(this.scene, this.matDyn); this.mats = new WeakMap(); this.fold(this.scene); while (this.queue.length) this.fold(this.queue.shift()); pages6(this); this.ready = true; this.stats.ms = Math.round(performance.now() - a);
      if (G5ON) for (let l = 0; l < 4; l++) navOn(l, () => 0);   // the walking maps are worked out behind the loading screen, not as a stutter later
      // (programs are prepared by warmStep6 in src/lean6.js, for what is really drawn)
      // pictures are sent to the graphics card a few per frame from here on, instead of all at once the first time you turn around
      const T = new Set(); this.scene.traverse(o => { if (o.material && o.layers.mask !== 1 << BT_LAYER) for (const m of [].concat(o.material)) for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'alphaMap']) if (m[k] && m[k].image && !m[k].isVideoTexture && !m[k].isRenderTargetTexture) T.add(m[k]); }); this.tex = [...T]; return; }
    if (this.tex) { const q = performance.now(); while (this.tex.length && performance.now() - q < 2) try { R.initTexture(this.tex.pop()); } catch (e) {} if (!this.tex.length) this.tex = null; }
    for (let i = 0; i < 3 && this.queue.length; i++) this.fold(this.queue.shift());
    this.specks(); this.fineLook(); this.heaps();
  }
  // ---- heaps of little moving things (balls in a drum, coins, bottles): one heap a frame is measured, and from further off its pieces are drawn simply
  heaps() {
    if (!this.heap) { this.heap = []; this.scene.traverse(o => { if (o.isInstancedMesh && !o.userData.batch6 && o.layers.mask === 1 && !this.src.has(o) && !Array.isArray(o.material) && !o.morphTexture && o.geometry.attributes.position && !o.geometry.attributes.position.isInterleavedBufferAttribute && o.geometry.drawRange.count === Infinity && o.instanceMatrix.count * triOf(o.geometry) > 6000) this.heap.push({ o, g: [o.geometry], at: 0 }); }); this.hn = 0; }
    if (!this.heap.length) return; const h = this.heap[this.hn = (this.hn + 1) % this.heap.length], o = h.o, g0 = h.g[0]; if (!o.parent || !o.visible || h.g.indexOf(o.geometry) < 0) return;   // (a script gave it another shape: leave it alone)
    if (!h.s || ++h.at % 8 === 0) { o.computeBoundingSphere(); h.s = (h.s || new THREE.Sphere()).copy(o.boundingSphere).applyMatrix4(o.matrixWorld); if (o.frustumCulled) o.boundingSphere.radius *= 1.3; }
    const z = 0.6 / (Q.near * Math.tan(cam.fov * Math.PI / 360)), d = (h.s.center.distanceTo(cam.position) - h.s.radius) / z, k = d < LOD6[0][0] ? 0 : d < LOD6[1][0] ? 1 : 2;
    if (!isFinite(d)) return;
    for (let i = h.g.length; i <= k; i++) { const M = new THREE.Matrix4(); o.getMatrixAt(0, M); const L = lodIx6(g0, i - 1, Math.max(0.01, M.getMaxScaleOnAxis() * o.matrixWorld.getMaxScaleOnAxis()), 0, Infinity, PLAIN_MAPS.some(m => o.material[m])), q = new THREE.BufferGeometry(); for (const a in g0.attributes) q.setAttribute(a, g0.attributes[a]); q.setIndex(new THREE.BufferAttribute(g0.attributes.position.count > 65535 ? L.slice() : new Uint16Array(L), 1)); q.boundingSphere = g0.boundingSphere; q.boundingBox = g0.boundingBox; h.g.push(q); }
    if (o.geometry !== h.g[k]) o.geometry = h.g[k];
  }
  fineLook(full = false) {   // the size on screen decides, so leaning in at a table (a narrower view) brings the detail back too
    const z = 0.6 / (Q.near * Math.tan(cam.fov * Math.PI / 360)), p = cam.position, all = full;   // the frame that works out the shadows needs everything
    if (this.fine) for (let i = this.fine.length; i--;) {
      const X = this.fine[i], u = X.userData; if (!X.parent) { this.fine.splice(i, 1); continue; } const d = all ? 0 : X.geometry.boundingBox ? X.geometry.boundingBox.distanceToPoint(p) / z : 0, on = d < u.far6 * (X.visible ? 1.08 : 1); if (X.visible !== on) X.visible = on;
      if (on && u.geo6) { const k = d < LOD6[0][0] ? 0 : d < LOD6[1][0] ? 1 : d < LOD6[2][0] ? 2 : 3; if (X.geometry !== u.geo6[k]) { u.geo6[k].boundingBox = u.geo6[0].boundingBox; X.geometry = u.geo6[k]; } }
    }
    // small print and letter edges: gone where nobody could make them out (`seen6` metres at the normal view)
    for (let i = SEEN6.length; i--;) { const q = SEEN6[i]; if (!q.w) { q.o.updateWorldMatrix(true, false); q.w = new THREE.Vector3().setFromMatrixPosition(q.o.matrixWorld); } const on = all || q.w.distanceTo(p) / z < q.d * (q.o.visible ? 1.08 : 1); if (q.o.visible !== on) q.o.visible = on; }
    this.thinLook(z, all);
  }
  // ---- many of the same thing (chairs, leaves, stacks of chips): each frame only the ones in view are sent, near ones in full, far ones simply
  thinCan(o) {
    if (!o.isInstancedMesh || this.src.has(o) || this.dyn.has(o) || o.layers.mask !== 1 || !o.visible || [].concat(o.material).some(m => !m.visible || m.transparent || this.matDyn.has(m)) || !o.matrixAutoUpdate || o.morphTexture || o.count < 12 || o.instanceMatrix.usage !== THREE.StaticDrawUsage || o.userData.batch6 || Object.prototype.hasOwnProperty.call(o, 'onBeforeRender') || o.count * triOf(o.geometry) < 5000) return false;
    return !o.geometry.attributes.position.isInterleavedBufferAttribute && o.geometry.drawRange.count === Infinity && o.matrixWorld.determinant() > 0;
  }
  thin(o) {
    weld6(o.geometry); const g = o.geometry, n = o.count, M = new THREE.Matrix4(), mats = new Float32Array(n * 16), S = new Float32Array(n * 4), sp = new THREE.Sphere(); if (!g.boundingSphere) g.computeBoundingSphere(); let sc = 0;
    for (let i = 0; i < n; i++) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); M.toArray(mats, i * 16); sp.copy(g.boundingSphere).applyMatrix4(M); S.set([sp.center.x, sp.center.y, sp.center.z, sp.radius], i * 4); sc = Math.max(sc, M.getMaxScaleOnAxis()); }
    if (!(sc > 0)) return; const geo = [g]; for (let k = 0; k < 2; k++) { const L = Array.isArray(o.material) ? null : lodIx6(g, k, sc, 0, Infinity, PLAIN_MAPS.some(m => o.material[m])); if (!L || L.length > triOf(geo[geo.length - 1]) * 3 * 0.8) { geo.push(geo[geo.length - 1]); continue; } const q = new THREE.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(new THREE.BufferAttribute(g.attributes.position.count > 65535 ? L.slice() : new Uint16Array(L), 1)); q.boundingSphere = g.boundingSphere; geo.push(q); }
    const T = { o, n, mats, S, col: o.instanceColor ? o.instanceColor.array : null, X: [], geo };
    for (let k = 0; k < 3; k++) { if (k && geo[k] === geo[k - 1]) { T.X.push(T.X[k - 1]); continue; } const X = new THREE.InstancedMesh(geo[k], o.material, n); X.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (T.col) { X.setColorAt(0, HERD_C); X.instanceColor.setUsage(THREE.DynamicDrawUsage); } X.count = 0; X.visible = false; X.frustumCulled = false; X.receiveShadow = o.receiveShadow; X.renderOrder = o.renderOrder; X.raycast = () => {}; X.matrixAutoUpdate = false; X.userData.batch6 = X.userData.dyn = true; X.userData.thin6 = g; this.scene.add(X); T.X.push(X); }
    (this.thins = this.thins || []).push(T); const src = []; src.thin = T; this.src.set(o, src); o.layers.set(BT_LAYER); this.watchMesh(o, o.material, true); for (let q = o.parent; q && q !== this.scene; q = q.parent) this.watchNode(q); this.stats.thin = (this.stats.thin || 0) + 1; this.tq = null;
  }
  thinLook(z, all) {
    if (!this.thins || !this.thins.length) return; const p = cam.position, q = cam.quaternion, w = this.tq;
    if (this.tAll !== all) { this.tAll = all; SLIM6.dirty = true; this.tq = null; for (const T of this.thins) { T.o.layers.set(all ? 0 : BT_LAYER); if (all) for (const X of T.X) X.visible = false; } } if (all) return;
    if (w && this.tq && Math.abs(w.x - p.x) + Math.abs(w.y - p.y) + Math.abs(w.z - p.z) < 0.25 && Math.abs(q.dot(w.q)) > 0.99996 && w.f === z) return; this.tq = { x: p.x, y: p.y, z: p.z, q: q.clone(), f: z };
    cam.updateMatrixWorld(); HERD_F.setFromProjectionMatrix(HERD_M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const P = HERD_F.planes;
    for (const T of this.thins) {
      const c = [0, 0, 0], S = T.S, X = T.X; for (const x of X) x.count = 0;
      for (let i = 0; i < T.n; i++) {
        const x = S[i * 4], y = S[i * 4 + 1], h = S[i * 4 + 2], r = S[i * 4 + 3], d = Math.hypot(x - p.x, y - p.y, h - p.z), pad = r + 0.3 + d * 0.012; if (r / d * z < 0.0055) continue;
        let on = true; for (let k = 0; k < 5; k++) { const a = P[k].normal; if (a.x * x + a.y * y + a.z * h + P[k].constant < -pad) { on = false; break; } } if (!on) continue;
        const e = d / z, m = X[e < LOD6[0][0] ? 0 : e < LOD6[1][0] ? 1 : 2], at = m.count++; const A = m.instanceMatrix.array, B = T.mats; for (let k = 0; k < 16; k++) A[at * 16 + k] = B[i * 16 + k]; if (T.col) { const C = m.instanceColor.array; C[at * 3] = T.col[i * 3]; C[at * 3 + 1] = T.col[i * 3 + 1]; C[at * 3 + 2] = T.col[i * 3 + 2]; }
      }
      for (const x of X) { x.visible = x.count > 0; if (x.count) { const a = x.instanceMatrix; a.clearUpdateRanges(); a.addUpdateRange(0, x.count * 16); a.needsUpdate = true; if (T.col) { const b = x.instanceColor; b.clearUpdateRanges(); b.addUpdateRange(0, x.count * 3); b.needsUpdate = true; } } }
    }
  }
  // ---- the list remembers where each thing was, so it also follows whatever carries it (a player who walks off must not vanish)
  // ---- things a few pixels wide on screen aren't drawn (a slice of the list each frame, so a full pass takes about a third of a second)
  specks() {
    const L = this.small; if (!L || !L.length || this.sn >= L.length || !this.sn) {
      if (L && this.sn && performance.now() - this.sAt < 3000) { this.sn = 1; } else {
        const l = this.small = [null], sp = new THREE.Sphere(); this.sn = 1; this.sAt = performance.now();
        // rows of moving things with a lot of detail (horses on the track, crystals): simpler shapes from far away here too
        const rows = o => { const g = o.geometry; if (!o.isInstancedMesh || !o.count || o.count * triOf(g) < 8000 || Array.isArray(o.material) || g.userData.row6 === 0) return; if (!g.userData.row6) { weld6(g); o.getMatrixAt(0, row6M); const sc = (row6M.getMaxScaleOnAxis() || 1) * o.matrixWorld.getMaxScaleOnAxis(), S = [g]; for (let k = 0; k < LOD6.length; k++) { const L6 = lodIx6(g, k, sc), pre = S[S.length - 1]; if (L6.length > pre.index.count * 0.85) { S.push(pre); continue; } const q = new THREE.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(new THREE.BufferAttribute(g.attributes.position.count > 65535 ? L6.slice() : new Uint16Array(L6), 1)); q.boundingSphere = g.boundingSphere; S.push(q); } if (S[3] === g) { g.userData.row6 = 0; return; } for (const q of S) q.userData.row6 = S; } l.push({ o, row: g.userData.row6 }); };
        const live = o => { if (o.userData.batch6) return; rows(o); if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.frustumCulled && (o.layers.mask === 1 || o.layers.mask === 1 << 6) && o.geometry && o.geometry.attributes.position) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const r = o.geometry.boundingSphere.radius; if (r < 0.4) l.push({ o, r, live: o.matrixWorld.elements }); } for (const c of o.children) live(c); };   // cards, chips and pens on their way somewhere: measured from where they are now
        const walk = o => { if (o.userData.batch6) return; if (this.dyn.has(o)) { live(o); return; } if ((o.isMesh || o.isSprite) && o.frustumCulled && (o.layers.mask === 1 || o.layers.mask === 1 << 6) && o.geometry) { if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); sp.copy(o.boundingSphere); } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sp.copy(o.geometry.boundingSphere); } sp.applyMatrix4(o.matrixWorld); const g = o.geometry, flat = o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && o.material.side === THREE.FrontSide && /^(Plane|Circle|Shape|Ring)Geometry$/.test(g.type) && (g.boundingBox || (g.computeBoundingBox(), 1)) && g.boundingBox.max.z - g.boundingBox.min.z < 1e-4 ? new THREE.Vector3(0, 0, 1).transformDirection(o.matrixWorld) : null; const e = o.isInstancedMesh && !Array.isArray(o.material) ? o.geometry.boundingSphere ? o.geometry.boundingSphere.radius : (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere.radius) : 0; if (sp.radius < 3 || flat || e && e < 0.12) { const T = this.topOf(o), q = T.position; l.push({ o, x: sp.center.x, y: sp.center.y, z: sp.center.z, r: sp.radius, e: e && e < 0.12 ? e : 0, n: T.userData.rig || T.userData.legs ? null : flat, T, tx: q.x, ty: q.y, tz: q.z }); } } for (const c of o.children) walk(c); };
        this.scene.updateMatrixWorld();   // something added this very frame still thinks it stands at the origin, and would be hidden as far away
        walk(this.scene);
      }
      return;
    }
    const lc = this.lc || (this.lc = new THREE.Vector3(1e9, 0, 0)), jump = lc.distanceToSquared(cam.position) > 9; lc.copy(cam.position); if (jump) this.sn = 1;   // the view jumped (quick travel, sitting down): everything at once, so nothing near you appears late
    const c = cam.position, end = Math.min(L.length, this.sn + (jump ? L.length : Math.ceil(L.length / 20))), f = cam.fov * Math.PI / 360, lim = 0.008 * Q.near * Math.tan(f) / 0.6;
    for (; this.sn < end; this.sn++) { const s = L[this.sn], m = s.o.layers.mask; if (s.row) { const o = s.o, n = o.count, z = Math.tan(f) / 0.6 * Q.near; if (!s.row.includes(o.geometry)) continue; let d = 1e9; for (let i = 0; i < n; i += Math.max(1, n >> 3)) { o.getMatrixAt(i, row6M); row6V.setFromMatrixPosition(row6M).applyMatrix4(o.matrixWorld); d = Math.min(d, row6V.distanceTo(c)); } d *= z; const g = s.row[d < LOD6[0][0] ? 0 : d < LOD6[1][0] ? 1 : d < LOD6[2][0] ? 2 : 3]; if (o.geometry !== g) o.geometry = g; continue; } if (m !== 1 && m !== 1 << 6) continue; if (s.live) { const e = s.live, k = Math.max(Math.abs(e[0]) + Math.abs(e[1]) + Math.abs(e[2]), Math.abs(e[4]) + Math.abs(e[5]) + Math.abs(e[6])), far = s.r * k / Math.hypot(c.x - e[12], c.y - e[13], c.z - e[14]) < lim * (m === 1 ? 1 : 1.1); if (far !== (m !== 1)) s.o.layers.set(far ? 6 : 0); continue; } const q = s.T.position, dx = c.x - s.x - q.x + s.tx, dy = c.y - s.y - q.y + s.ty, dz = c.z - s.z - q.z + s.tz, D = Math.hypot(dx, dy, dz), far = s.r / D < lim * (m === 1 ? 1 : 1.1) || (s.e && s.e / Math.max(0.1, D - s.r) < lim * (m === 1 ? 0.2 : 0.22)) || (s.n && s.n.x * dx + s.n.y * dy + s.n.z * dz < -0.4); if (far !== (m !== 1)) s.o.layers.set(far ? 6 : 0); }
  }
}
// ---- arms and legs: everyone who moves has the same twelve limb shapes, so each shape is drawn once for the whole room. The real limbs stay
// where they are (on the layer nobody draws) and this copies their places every frame. People in other scenes (a portrait, the penthouse)
// are left alone, and anyone who leaves this one gets their own limbs back.
class Herd6 {
  constructor(sc) { this.sc = sc; this.pool = new Map(); this.has = new Map(); this.at = 0; this.buf = null; const g = this.g = new THREE.Group(); g.userData.dyn = true; g.userData.batch6 = true; sc.add(g); this.sh = null; this.sn = 0; }
  limbs(av) { const r = av.userData.rig, L = []; for (const l of r.legs) L.push(l.hip.children[0], l.knee.children[0], l.foot.children[0]); for (const a of r.arms) L.push(a.sh.children[0], a.el.children[0], a.hand.children[0]); return L.every(o => o && o.isMesh && !o.isInstancedMesh) ? L : null; }
  take(av) { if (!BT6 || BT6.dead || !BT6.ready || !BT6.dyn.has(av.userData.rig.arms[1].sh) && !BT6.dyn.has(av.userData.rig.legs[0].hip)) return; const L = this.limbs(av); if (!L) return; for (const o of L) { if (Array.isArray(o.material) || o.material.transparent || BT6.sig(o.material) === null) return; }
    for (const o of L) { BT6.out(o); BT6.dyn.add(o); o.layers.set(BT_LAYER); } this.has.set(av, L); }
  drop(av) { const L = this.has.get(av); if (!L) return; this.has.delete(av); SLIM6.dirty = true; for (const o of L) o.layers.set(0); }
  clear() { for (const av of [...this.has.keys()]) this.drop(av); for (const p of this.pool.values()) p.im.count = 0; }
  in(o) { while (o) { if (o === this.sc) return true; o = o.parent; } return false; }
  put(o) {
    const m = o.material, k = o.geometry.uuid + (m.userData.hk || (m.userData.hk = String(BT6.sig(m)).slice(0, 400))); let p = this.pool.get(k);
    if (!p) {
      const mat = m.clone(); mat.color.setRGB(1, 1, 1); const im = new THREE.InstancedMesh(o.geometry, mat, 1); im.setColorAt(0, m.color); im.count = 0; im.frustumCulled = false; im.raycast = () => {}; im.userData.dyn = im.userData.batch6 = true;
      this.pool.set(k, p = { im, cap: 0, base: 0 }); this.room(p, 32); this.g.add(im);
    } else if (p.im.count >= p.cap) this.room(p, p.cap * 2);
    const i = (p.base + p.im.count++) * 20, a = this.buf.array, c = m.color; o.matrixWorld.toArray(a, i); a[i + 16] = c.r; a[i + 17] = c.g; a[i + 18] = c.b;
  }
  // every limb of everyone sits in one list (place and colour, 20 numbers each), so the whole crowd is ONE upload a frame; each shape
  // reads its own stretch of it. This makes room for more of one shape, which moves the stretches along.
  room(p, cap) {
    const old = this.buf && this.buf.array, was = new Map(); for (const q of this.pool.values()) was.set(q, [q.base, q.im.count]);
    p.cap = cap; let n = 0; for (const q of this.pool.values()) { q.base = n; n += q.cap; }
    const a = new Float32Array(n * 20), b = this.buf = new THREE.InstancedInterleavedBuffer(a, 20, 1); b.setUsage(THREE.DynamicDrawUsage);
    for (const q of this.pool.values()) { const [f, c] = was.get(q); if (old && c) a.set(old.subarray(f * 20, (f + c) * 20), q.base * 20); q.im.dispose(); q.im.instanceMatrix = new THREE.InterleavedBufferAttribute(b, 16, q.base * 20); q.im.instanceColor = new THREE.InterleavedBufferAttribute(b, 3, q.base * 20 + 16); }
  }
  step(t) {   // called once a frame, after everyone has moved
    if (scene !== this.sc) return; if (t - this.at > 400) { this.at = t; for (const av of [...this.has.keys()]) if (!this.in(av)) this.drop(av); for (const av of RIGGED) if (!this.has.has(av) && this.in(av)) this.take(av); }
    this.sn = 0; for (const p of this.pool.values()) p.im.count = 0; cam.updateMatrixWorld(); HERD_F.setFromProjectionMatrix(HERD_M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const far = Math.tan(cam.fov * Math.PI / 360) / 0.6, lim = Math.max(38, 0.26 / (0.008 * Q.near * far));
    for (const [av, L] of this.has) {
      let v = true, a = av; while (a && a !== this.sc) { if (!a.visible) { v = false; break; } a = a.parent; } if (!a) { this.drop(av); continue; } if (!v) continue;
      av.updateWorldMatrix(true, false); const e = av.matrixWorld.elements; const sc = Math.max(1, Math.hypot(e[0], e[1], e[2])); HERD_S.center.set(e[12], e[13] + 0.8 * sc, e[14]); HERD_S.radius = 1.8 * sc; if (!HERD_F.intersectsSphere(HERD_S) || HERD_S.center.distanceTo(cam.position) > lim * sc) continue; av.updateMatrixWorld(true);
      for (const o of L) if (o.visible) this.put(o);
      this.under(av, e, sc);
    }
    if (me && me.visible && me.parent === this.sc && !this.has.has(me)) { const e = me.matrixWorld.elements; me.updateWorldMatrix(true, false); this.under(me, e, Math.hypot(e[0], e[1], e[2])); }
    let any = false; for (const p of this.pool.values()) if ((p.im.visible = p.im.count > 0)) any = true; if (any) this.buf.needsUpdate = true;
    if (this.sh) { this.sh.count = this.sn; this.sh.visible = this.sn > 0; if (this.sn) this.sh.instanceMatrix.needsUpdate = true; }
  }
  // a soft shadow on the floor under everyone who stands or walks, all of them in one draw
  under(av, e, sc) {
    if (!this.sh) { const m = new THREE.MeshBasicMaterial({ map: radialTex('rgba(0,0,0,.92)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }), im = this.sh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m, 160); im.frustumCulled = false; im.raycast = () => {}; im.renderOrder = 1; im.userData.dyn = im.userData.batch6 = true; this.g.add(im); }
    if (this.sn >= 160) return; const k = 1.25 * sc; HERD_M.makeScale(k, 1, k).setPosition(e[12], e[13] + 0.03, e[14]).toArray(this.sh.instanceMatrix.array, this.sn++ * 16);
  }
}
// The guests (src/casino5.js) are some twenty-six sets of moving parts. Each set is written where it always was, then every part in
// use is copied into one tight list, so the graphics card gets ONE delivery a frame instead of up to fifty.
function pack6open(H) { for (const m of H.pack || (H.pack = H.g.children.filter(o => o.isInstancedMesh))) if (m._pm) { m.instanceMatrix = m._pm; m.instanceColor = m._pc; } }
function pack6send(H) {
  let fits = !!H.pbuf, n = 0; for (const m of H.pack) { m._pm = m.instanceMatrix; m._pc = m.instanceColor; if (!m._at || m.count > m._at.cap || !!m._pc !== !!m._at.c) fits = false; }
  if (!fits) {
    for (const m of H.pack) { const cap = m.count ? Math.ceil(m.count * 1.25) + 8 : 0; m._at = { base: n, cap, c: null }; n += cap; }
    const old = H.pbuf; if (!old || old.count < n) { if (old) { const m = H.pack[0]; m.instanceMatrix = new THREE.InterleavedBufferAttribute(old, 16, 0); m.dispose(); m.instanceMatrix = m._pm; } H.pbuf = new THREE.InstancedInterleavedBuffer(new Float32Array(Math.ceil(n * 1.3 + 40) * 20), 20, 1); H.pbuf.setUsage(THREE.DynamicDrawUsage); }
    for (const m of H.pack) { m._at.m = new THREE.InterleavedBufferAttribute(H.pbuf, 16, m._at.base * 20); m._at.c = m._pc ? new THREE.InterleavedBufferAttribute(H.pbuf, 3, m._at.base * 20 + 16) : null; }
  }
  const a = H.pbuf.array; let end = 0;
  for (const m of H.pack) {
    const q = m._at, M = m._pm.array, C = m._pc && m._pc.array; for (let i = 0; i < m.count; i++) { const o = (q.base + i) * 20, k = i * 16; for (let j = 0; j < 16; j++) a[o + j] = M[k + j]; if (C) { a[o + 16] = C[i * 3]; a[o + 17] = C[i * 3 + 1]; a[o + 18] = C[i * 3 + 2]; } }
    if (m.count) end = Math.max(end, q.base + m.count); m.instanceMatrix = q.m; m.instanceColor = q.c;
  }
  if (end) { H.pbuf.clearUpdateRanges(); H.pbuf.addUpdateRange(0, end * 20); H.pbuf.needsUpdate = true; }
}
const HERD_M = new THREE.Matrix4(), HERD_C = new THREE.Color(), HERD_F = new THREE.Frustum(), HERD_S = new THREE.Sphere(); let HD6 = null;
// ---- live boards: a canvas is only redrawn while a screen showing it is somewhere in front of you, and one board per frame, so no
// single frame has to draw and send them all. redraw6(texture, frame time, last drawn, period) says whether it is this board's turn.
const LIVE6 = { at: new Map(), scene: null, t: -1e9, turn: -1, next: 0, d: new THREE.Vector3(), f: -1 };
function texSpots6(tex, t) {
  if (LIVE6.scene !== scene || (!LIVE6.at.has(tex) && t - LIVE6.t > 5000)) {
    LIVE6.scene = scene; LIVE6.t = t; LIVE6.at = new Map(); const sp = new THREE.Sphere();
    scene.traverse(o => { if (!o.material || o.userData.batch6 || (o.isMesh && !o.geometry)) return; for (const m of [].concat(o.material)) if (m.map && m.map.isCanvasTexture) { if (o.isSprite) { o.getWorldPosition(sp.center); sp.radius = 4; } else { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); sp.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); } let L = LIVE6.at.get(m.map); if (!L) LIVE6.at.set(m.map, L = []); L.push([sp.center.x, sp.center.y, sp.center.z, sp.radius]); } });
  }
  return LIVE6.at.get(tex);
}
function redraw6(tex, t, last, every) {
  if (t - last < every) return false; if ((LIVE6.turn === t || t < LIVE6.next) && t - last < every * 2.5) return false;
  const L = texSpots6(tex, t); if (L) { if (LIVE6.f !== t) { LIVE6.f = t; cam.getWorldDirection(LIVE6.d); } const p = cam.position, d = LIVE6.d; let on = false, k = 9; for (const s of L) { const x = s[0] - p.x, y = s[1] - p.y, z = s[2] - p.z, l = Math.hypot(x, y, z); if (l < s[3] + 5 || x * d.x + y * d.y + z * d.z > l * 0.35 - s[3]) { on = true; k = Math.min(k, l < 18 + s[3] * 2 ? 1 : l < 34 + s[3] * 4 ? 3 : 8); if (k === 1) break; } } if (!on || t - last < Math.min(every * k, Math.max(every, 4000))) return false; }   // the farther away, the less often it is painted again: across the hall nobody can read it
  LIVE6.turn = t; { const i = tex.image; LIVE6.next = t + (i ? i.width * i.height / 16000 : 0); } return true;   // a big picture takes the graphics card longer, so the next one waits a little
}
