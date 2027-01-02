// FELT 3D casino lobby. Loaded on demand as an ES module; talks to the page through window.FELT_CASINO.
// Left half = casual, right half = competitive. Tap a table and the camera glides over to it.
import * as THREE0 from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry as RoundedBoxGeometry0 } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- quality tiers ----------
// GD = geometry detail (1 = full, 0.5 = light mode): every curved shape below is built with fewer segments on
// Chromebooks and other weak machines. LAMB = light mode shades non-metal surfaces with the cheaper Lambert model.
// Both are read when the floor is built, so a tier change takes a rebuild (mount does that when lite flips).
let GD = 1, LAMB = false, LITE_FILL = 2.5;
const sg = (v, d, lo) => GD >= 1 ? (v === undefined ? d : v) : Math.max(lo, Math.round((v === undefined ? d : v) * GD));
const PHYS_KEYS = ['clearcoat', 'clearcoatRoughness', 'clearcoatMap', 'clearcoatNormalMap', 'transmission', 'transmissionMap', 'thickness', 'ior', 'sheen', 'sheenColor', 'sheenRoughness', 'iridescence', 'specularIntensity', 'specularColor', 'reflectivity', 'attenuationColor', 'attenuationDistance', 'dispersion', 'anisotropy'];
const STD_ONLY = ['roughness', 'metalness', 'roughnessMap', 'metalnessMap', 'envMapIntensity', 'flatShading'];
function liteMat(p, phys) {
  p = Object.assign({}, p || {});
  if (!LAMB) { if (phys) for (const k of PHYS_KEYS) delete p[k]; return new THREE0.MeshStandardMaterial(p); }
  if ((p.metalness || 0) >= 0.5 || p.transmission) { for (const k of PHYS_KEYS) delete p[k]; return new THREE0.MeshStandardMaterial(p); }
  for (const k of PHYS_KEYS.concat(STD_ONLY)) delete p[k];
  return new THREE0.MeshLambertMaterial(p);
}
// ---- the film look, shapes: nothing keeps a razor edge. A box gets a narrow rounded edge from the same 24 corners (each face pulled in
// a little, the gap closed with strips whose light runs smoothly from one face to the next), a cylinder the same around its rims, and
// round things get enough sides for their size to look round. Eight sides or fewer are on purpose (pyramids, thin rods) and stay.
const rnd = (n, r, k) => GD < 1 || n <= 8 && !(k && n >= 6) ? n : Math.max(n, Math.round((r < 0.05 ? 0 : r < 0.14 ? 16 : r <= 0.5 ? 26 : r < 1.6 ? 40 : 72) * (k || 1)));
let BVL = null;
function bevelBox(g, a, b, c) {
  if ((a || 1) * (b || 1) * (c || 1) !== 1) return; const { width: w, height: h, depth: d } = g.parameters, lo = Math.min(w, h, d), r = Math.min(lo * 0.16, 0.03); if (!(lo > 0.012) || Math.max(w, h, d) > 24 || Math.max(w, h, d) < 0.07) return;
  const P = g.attributes.position.array, N = g.attributes.normal.array;
  if (!BVL) {
    const id = {}, F = []; for (let i = 0; i < 24; i++) { const ax = Math.abs(N[i * 3]) > 0.5 ? 0 : Math.abs(N[i * 3 + 1]) > 0.5 ? 1 : 2; id[(P[i * 3] > 0 ? 1 : 0) + (P[i * 3 + 1] > 0 ? 2 : 0) + (P[i * 3 + 2] > 0 ? 4 : 0) + '' + ax] = i; }
    const ix = g.index.array; for (let f = 0; f < 6; f++) F.push(Array.from(ix.slice(f * 6, f * 6 + 6)));
    const tri = (f, p, q, s) => { const v = i => [P[i * 3] / w - N[i * 3] * -0.1, P[i * 3 + 1] / h + N[i * 3 + 1] * 0.1, P[i * 3 + 2] / d + N[i * 3 + 2] * 0.1], A = v(p), B = v(q), C = v(s), e = B.map((x, i) => x - A[i]), t = C.map((x, i) => x - A[i]), n = [e[1] * t[2] - e[2] * t[1], e[2] * t[0] - e[0] * t[2], e[0] * t[1] - e[1] * t[0]], o = n[0] * (A[0] + B[0] + C[0]) + n[1] * (A[1] + B[1] + C[1]) + n[2] * (A[2] + B[2] + C[2]); F[f].push(...(o > 0 ? [p, q, s] : [p, s, q])); };
    for (let k = 0; k < 3; k++) for (let m = 0; m < 8; m++) if (!(m >> k & 1)) { const i = (k + 1) % 3, j = (k + 2) % 3, n = m | 1 << k, f = i * 2 + (m >> i & 1 ? 0 : 1); tri(f, id[m + '' + i], id[n + '' + i], id[n + '' + j]); tri(f, id[m + '' + i], id[n + '' + j], id[m + '' + j]); }
    for (let m = 0; m < 8; m++) tri(m & 2 ? 2 : 3, id[m + '0'], id[m + '1'], id[m + '2']);
    BVL = { ix: new Uint16Array(F.flat()), at: F.map(f => f.length) };
  }
  for (let i = 0; i < 24; i++) for (let k = 0; k < 3; k++) if (Math.abs(N[i * 3 + k]) < 0.5) P[i * 3 + k] -= Math.sign(P[i * 3 + k]) * r;
  g.setIndex(new THREE0.BufferAttribute(BVL.ix.slice(), 1)); let o = 0; g.clearGroups(); BVL.at.forEach((n, i) => { g.addGroup(o, n, i); o += n; });
}
function bevelCyl(g, rs, hs, x) {
  const { radiusTop: a, radiusBottom: b, height: h } = g.parameters; if (rs <= 12 && Math.max(a, b) < 0.1 || Math.max(a, b) < 0.035 || (hs || 1) !== 1 || x[0] || x.length > 2 && x[2] < 6.28) return;
  const r = Math.min(h * 0.18, Math.max(a, b) * 0.14, 0.03), P = g.attributes.position.array, W = rs + 1, side = g.index.array.slice(0, g.groups[0].count), caps = [], strip = []; if (r < 0.0012) return; let v = W * 2;
  for (const [R0, row, up] of [[a, 0, 1], [b, 1, -1]]) {
    if (!(R0 > r * 1.5)) { if (R0 > 0) { caps.push(null); v += rs + W; } continue; }
    const ring = v + rs, k = (R0 - r) / R0; for (let i = 0; i < W; i++) { P[(row * W + i) * 3 + 1] -= up * r; P[(ring + i) * 3] *= k; P[(ring + i) * 3 + 2] *= k; }
    for (let i = 0; i < rs; i++) { const p = row * W + i, q = p + 1, s = ring + i, t = s + 1; up > 0 ? strip.push(s, p, t, p, q, t) : strip.push(p, s, q, s, t, q); } v += rs + W;
  }
  const rest = g.index.array.slice(side.length), I = new (g.index.array.constructor)(side.length + strip.length + rest.length); I.set(side); I.set(strip, side.length); I.set(rest, side.length + strip.length);
  const G = g.groups.map(q => ({ ...q })); g.setIndex(new THREE0.BufferAttribute(I, 1)); g.clearGroups(); G.forEach((q, i) => g.addGroup(i ? q.start + strip.length : 0, i ? q.count : q.count + strip.length, q.materialIndex));
}
const TONE6 = { plain: '' };
// ---- the film look, surfaces: every full-quality material gets a little unevenness in its shine (nothing real is perfectly even), and
// clear shiny things behave like glass: see-through face on, mirror-like at the edges, highlights at full strength.
{
  const S = THREE0.ShaderLib.physical, put = (k, a, b) => { if (!S[k].includes(a)) console.warn('film: shader changed', a); S[k] = S[k].replace(a, b); };
  put('vertexShader', 'varying vec3 vViewPosition;', 'varying vec3 vViewPosition;\nvarying vec3 vFilm;'); put('vertexShader', '#include <project_vertex>', 'vFilm = position;\n#include <project_vertex>');
  put('fragmentShader', 'varying vec3 vViewPosition;', `varying vec3 vViewPosition;
varying vec3 vFilm;
float fmH(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float fmN(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(fmH(i), fmH(i + vec3(1, 0, 0)), f.x), mix(fmH(i + vec3(0, 1, 0)), fmH(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(fmH(i + vec3(0, 0, 1)), fmH(i + vec3(1, 0, 1)), f.x), mix(fmH(i + vec3(0, 1, 1)), fmH(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`);
  put('fragmentShader', '#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
	if (vViewPosition.z < 22.0) roughnessFactor = clamp(roughnessFactor * mix(1.0, 0.78 + 0.3 * fmN(vFilm * 5.0) + 0.16 * fmN(vFilm * 23.0), 1.0 - smoothstep(9.0, 22.0, vViewPosition.z)), 0.03, 1.0);`);
  put('fragmentShader', '#include <opaque_fragment>', `#ifndef OPAQUE
	if (diffuseColor.a > 0.004 && diffuseColor.a < 0.6 && roughnessFactor < 0.35) { float fmF = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0); vec3 fmS = max(outgoingLight - totalDiffuse - totalEmissiveRadiance - reflectedLight.indirectSpecular * (0.8 - 0.6 * fmF), vec3(0.0)); float fmA = clamp(max(fmS.r, max(fmS.g, fmS.b)) * 0.7 + diffuseColor.a + fmF * 0.18, 0.0, 0.95); outgoingLight = ((totalDiffuse + totalEmissiveRadiance) * diffuseColor.a + max(fmS, 0.0)) / fmA; diffuseColor.a = fmA; }
	#endif
	outgoingLight = min(outgoingLight, vec3(7.0));   // one hot pixel must not flood the reflections or the glow
	#include <opaque_fragment>`);
  // polished stone underfoot mirrors the hall: src/mirror6.js draws the big still things upside down into a small picture, and stone that lies flat on the ground floor shows it.
  { const E = THREE0.ShaderChunk.envmap_physical_pars_fragment, k = 'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );'; if (!E.includes(k)) console.warn('film: shader changed', k);
    put('fragmentShader', '#include <envmap_physical_pars_fragment>', E.replace(k, k + ' envMapColor.rgb = gM6.a < 0.0 ? envMapColor.rgb * 1.9 : mix(envMapColor.rgb, gM6.rgb, gM6.a);'));
    put('fragmentShader', '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
	if (roughnessFactor < 0.45) { vec3 flN = normal * mat3(viewMatrix); if (flN.y > 0.7) { gM6.a = uMirK > 0.0 || flN.y < 0.9 ? 0.0 : -1.0;
		#ifdef WATER6
			bool fl6 = abs(gW6.y - 0.6) < 0.4;
		#else
			bool fl6 = abs(gW6.y) < 0.12;
		#endif
		if (fl6 && uMirK > 0.0) { vec4 q = uMirM * vec4(gW6.x, 0.0, gW6.z, 1.0); vec2 u = q.xy / q.w + flN.xz * 0.035, e = min(u, 1.0 - u); float f = clamp(normalize(cameraPosition - gW6).y, 0.0, 1.0); gM6 = vec4(textureLod(uMir, u, 1.2).rgb * (3.2 + 5.0 * f), uMirK * smoothstep(0.0, 0.03, min(e.x, e.y))); } } }`); }
  // light from the lamps overhead, read from one map of the floor (src/lean6.js) instead of worked out lamp by lamp
  put('fragmentShader', '#include <lights_fragment_begin>', `#include <lights_fragment_begin>
	{ vec3 pwC = gP6 * uPoolK * (1.0 - smoothstep(5.2, 7.2, gW6.y));
	IncidentLight pwL; pwL.color = pwC; pwL.direction = normalize((viewMatrix * vec4(0.10, 1.0, 0.16, 0.0)).xyz); pwL.visible = true; RE_Direct(pwL, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }`);
  put('fragmentShader', 'varying vec3 vFilm;', 'varying vec3 vFilm;\nuniform sampler2D uPool, uMir; uniform mat4 uMirM; uniform float uPoolK, uMirK; vec3 gP6; vec4 gM6 = vec4(0.0);');
  put('fragmentShader', 'void main() {', 'void main() {\n\tgP6 = texture2D(uPool, (gW6.xz - vec2(-56.0, -52.0)) / vec2(112.0, 176.0)).rgb;');   // where this spot is in the hall (gW6) and the lamp light there (gP6): worked out once, used three times. Every line here is compiled for about 90 programs on a first visit, so keep it short
  // the opening (src/open6.js): the casino is dim except around a few places, and lights up as a new player plays
  // richer darks and colour for machines that draw straight to the screen; the film look (src/film6.js) has its own grade and keeps the plain curve in TONE6
  { const C = THREE0.ShaderChunk, t = TONE6.plain = C.tonemapping_pars_fragment, i = t.indexOf('vec3 NeutralToneMapping'), e = t.indexOf('vec3 CustomToneMapping'); if (i < 0 || e < 0) console.warn('film: tone curve changed');
    else C.tonemapping_pars_fragment = t.slice(0, i) + 'vec3 neutral6( vec3 color ) {' + t.slice(t.indexOf('{', i) + 1, e) + `
vec3 NeutralToneMapping( vec3 color ) { vec3 c = neutral6( color ); c = max( mix( vec3( dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ) ), c, 1.14 ), 0.0 ); return mix( c, c * c * ( 3.0 - 2.0 * c ), 0.22 ) * 1.06; }
` + t.slice(e); }
  // light with shape to it: under a lamp it is bright and warm, between lamps calmer and a touch cooler, instead of the same grey everywhere
  put('fragmentShader', '#include <opaque_fragment>', `{ float mdL = mix(smoothstep(0.15, 2.2, dot(gP6, vec3(0.33))), 0.45, smoothstep(5.0, 7.5, gW6.y)); outgoingLight = mix(outgoingLight, totalEmissiveRadiance + (outgoingLight - totalEmissiveRadiance) * mix(vec3(0.70, 0.72, 0.79), vec3(1.24, 1.17, 1.07), mdL), uPoolK); }
	#include <opaque_fragment>`);
  for (const k of ['physical', 'lambert']) { const F = S === THREE0.ShaderLib[k] ? S : THREE0.ShaderLib[k]; F.fragmentShader = F.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; uniform mat4 uStar; uniform vec4 uStarMe; vec3 gW6;').replace('void main() {', 'void main() {\n\tgW6 = cameraPosition - vViewPosition * mat3(viewMatrix);').replace('#include <opaque_fragment>', `if (uNight > 0.001) { vec4 nX = uStar[0] - gW6.x, nY = (uStar[1] - gW6.y) * 0.55, nZ = uStar[2] - gW6.z, nD = 1.0 - smoothstep(uStar[3] * 0.45, uStar[3], sqrt(nX * nX + nY * nY + nZ * nZ)); vec3 nM = uStarMe.xyz - gW6; nM.y *= 0.55; float nL = max(max(max(nD.x, nD.y), max(nD.z, nD.w)), 1.0 - smoothstep(uStarMe.w * 0.45, uStarMe.w, length(nM))); outgoingLight = mix(outgoingLight, totalEmissiveRadiance * 0.8 + (outgoingLight - totalEmissiveRadiance) * mix(vec3(0.10, 0.12, 0.19), vec3(1.08, 1.0, 0.9), nL), uNight); }
	#include <opaque_fragment>`); }
  THREE0.MeshLambertMaterial.prototype.onBeforeCompile = function (s) { night6(s); };
  THREE0.MeshStandardMaterial.prototype.onBeforeCompile = function (s) { s.uniforms.uPool = POOL6.map; s.uniforms.uPoolK = POOL6.k; night6(s); mirror6(s); };
  THREE0.MeshStandardMaterial.prototype.onBeforeRender = THREE0.MeshBasicMaterial.prototype.onBeforeRender = function () { if (!LEAN.done.has(this)) leanMat(this); };   // things made later join a common kind the first time they are drawn
}
const THREE = Object.assign({}, THREE0, {
  BoxGeometry: class extends THREE0.BoxGeometry { constructor(w, h, d, a, b, c) { super(w, h, d, a, b, c); if (GD >= 1) bevelBox(this, a, b, c); } },
  SphereGeometry: class extends THREE0.SphereGeometry { constructor(r, w, h, ...a) { super(r, rnd(sg(w, 32, 6), r), rnd(sg(h, 16, 4), r, 0.6), ...a); } },
  CylinderGeometry: class extends THREE0.CylinderGeometry { constructor(a, b, h, rs, hs, ...x) { rs = rnd(sg(rs, 32, 6), Math.max(a === undefined ? 1 : a, b === undefined ? 1 : b)); super(a, b, h, rs, hs, ...x); if (GD >= 1) bevelCyl(this, rs, hs, x); } },
  ConeGeometry: class extends THREE0.ConeGeometry { constructor(r, h, rs, hs, ...x) { super(r, h, rnd(sg(rs, 32, 6), r), hs, ...x); } },
  TorusGeometry: class extends THREE0.TorusGeometry { constructor(r, t, rs, ts, ...x) { super(r, t, t > 0.03 ? rnd(sg(rs, 12, 3), t, 0.6) : sg(rs, 12, 3), x.length ? sg(ts, 48, 8) : rnd(sg(ts, 48, 8), r), ...x); } },
  CircleGeometry: class extends THREE0.CircleGeometry { constructor(r, n, ...x) { super(r, rnd(sg(n, 32, 8), r), ...x); } },
  RingGeometry: class extends THREE0.RingGeometry { constructor(a, b, n, ...x) { super(a, b, sg(n, 32, 8), ...x); } },
  LatheGeometry: class extends THREE0.LatheGeometry { constructor(pts, n, ...x) { super(pts, sg(n, 12, 8), ...x); } },
  TubeGeometry: class extends THREE0.TubeGeometry { constructor(c, n, r, rs, cl) { super(c, sg(n, 64, 12), r, sg(rs, 8, 4), cl); } },
  CapsuleGeometry: class extends THREE0.CapsuleGeometry { constructor(r, l, cs, rs) { super(r, l, sg(cs, 4, 2), sg(rs, 8, 6)); } },
  ExtrudeGeometry: class extends THREE0.ExtrudeGeometry { constructor(sh, o) { o = Object.assign({}, o); const d0 = o.depth === undefined ? 1 : o.depth, soft = GD >= 1 && o.bevelEnabled === false && !o.extrudePath && d0 > 0.03 ? Math.min(d0 * 0.2, 0.014) : 0; if (soft) Object.assign(o, { bevelEnabled: true, bevelThickness: soft, bevelSize: soft, bevelOffset: -soft, bevelSegments: 2, depth: d0 - soft * 2 }); if (GD < 1) { o.curveSegments = sg(o.curveSegments, 12, 6); if (o.bevelSegments) o.bevelSegments = 1; } super(sh, o); if (soft) this.translate(0, 0, soft); } },
  Raycaster: class extends THREE0.Raycaster { constructor(...a) { super(...a); this.layers.enable(5); this.layers.enable(6); } },   // clicks still find the originals folded away by batch6.js
  ShapeGeometry: class extends THREE0.ShapeGeometry { constructor(sh, n) { super(sh, sg(n, 12, 6)); } },
  MeshStandardMaterial: function (p) { return GD >= 1 && !LAMB ? new THREE0.MeshStandardMaterial(p) : liteMat(p, false); },
  MeshPhysicalMaterial: function (p) { return GD >= 1 && !LAMB ? new THREE0.MeshPhysicalMaterial(p) : liteMat(p, true); },
});
class RoundedBoxGeometry extends THREE0.BufferGeometry { constructor(w, h, d, n, r) { super(); roundBox6(this, w, h, d, GD >= 1 ? n : Math.max(1, Math.round((n || 2) * GD)), r); } }
// A box with rounded edges, the same corners as three.js's RoundedBoxGeometry but quick to make: with the same number of steps, every size has the same
// directions, so those are worked out once and only the lengths change. The floor is built from more than a thousand of them.
const ROUND6 = new Map();
function roundBox6(g, w = 1, h = 1, d = 1, n = 2, r = 0.1) {
  let T = ROUND6.get(n);
  if (!T) {   // one box is read back: which corner each point belongs to, its direction, and for its place in the picture: how far along the bend it is
    const b = new RoundedBoxGeometry0(3, 3, 3, n, 1), P0 = b.attributes.position.array, N0 = b.attributes.normal.array, c0 = P0.length / 3;
    // three.js lists each corner once per triangle: here every corner is kept once per side, and the triangles point at it
    const seen = new Map(), ix = new Uint16Array(c0), from = []; for (let i = 0; i < c0; i++) { const f = Math.floor(i * 6 / c0), k = f + '|' + [0, 1, 2].map(q => Math.round(P0[i * 3 + q] * 1e5) + ',' + Math.round(N0[i * 3 + q] * 1e5)).join(); let v = seen.get(k); if (v === undefined) { seen.set(k, v = from.length); from.push(i); } ix[i] = v; }
    const c = from.length, P = new Float32Array(c * 3), N = new Float32Array(c * 3); from.forEach((i, v) => { for (let q = 0; q < 3; q++) { P[v * 3 + q] = P0[i * 3 + q]; N[v * 3 + q] = N0[i * 3 + q]; } });
    const S = new Float32Array(c * 3), K = new Float32Array(c * 2), D = new Uint8Array(c * 2), F = new Uint8Array(c * 2);
    // side by side: the picture runs along [axis across, axis up]; `flip` where it is counted from the other end (as in three.js)
    const A = [[2, 1, 0, 1], [2, 1, 1, 1], [0, 2, 1, 0], [0, 2, 1, 1], [0, 1, 1, 1], [0, 1, 0, 1]], X = [0, 0, 1, 1, 2, 2], sg = [1, -1, 1, -1, 1, -1];
    for (let i = 0; i < c; i++) {
      for (let k = 0; k < 3; k++) S[i * 3 + k] = Math.sign(P[i * 3 + k]); const f = Math.floor(from[i] * 6 / c0), a = A[f];
      for (let q = 0; q < 2; q++) { const u = a[q], x = N[i * 3 + X[f]] * sg[f], y = N[i * 3 + u]; K[i * 2 + q] = 1 - Math.acos(Math.max(-1, Math.min(1, x / Math.hypot(x, y)))) / (Math.PI / 4); D[i * 2 + q] = u; F[i * 2 + q] = (y > 0 ? 1 : 0) | (a[2 + q] ? 2 : 0); }
    }
    ROUND6.set(n, T = { S, N, K, D, F, c, ix, groups: b.groups, par: b.parameters });
  }
  const z = [w, h, d]; r = Math.min(w / 2, h / 2, d / 2, r); const B = z.map(v => v / 2 - r), P = new Float32Array(T.c * 3), U = new Float32Array(T.c * 2), arc = Math.PI * r / 2, len = z.map(v => { const m = Math.max(v - 2 * r, 0), all = arc + m || 1; return [0.5 * arc / all, m / all]; });
  const { S, N, K, D, F } = T, [bx, by, bz] = B; for (let i = 0; i < P.length; i += 3) { P[i] = bx * S[i] + N[i] * r; P[i + 1] = by * S[i + 1] + N[i + 1] * r; P[i + 2] = bz * S[i + 2] + N[i + 2] * r; }
  for (let i = 0; i < U.length; i++) { const l = len[D[i]], a = l[0], m = l[1], k = K[i], f = F[i], u = f & 1 ? k * a : m + a + a * (1 - k); U[i] = f & 2 ? 1 - u : u; }
  g.type = 'BoxGeometry'; g.parameters = Object.assign({}, T.par); for (const q of T.groups) g.addGroup(q.start, q.count, q.materialIndex);
  g.setIndex(new THREE0.BufferAttribute(T.ix.slice(), 1)); g.setAttribute('position', new THREE0.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE0.BufferAttribute(T.N.slice(), 3)); g.setAttribute('uv', new THREE0.BufferAttribute(U, 2));
}

const THEMES = {
  lux:    { name: 'Modern Luxury', bg: 0x0d0f14, fog: [0x0d0f14, 60, 140], floor: 'darkmarble', fA: '#16181d', fB: '#2a2d34', wall: '#3a2618', walls: 'walnut', trim: 0xc8a062, ceil: 0x0b0c10,
    felt: 0x0f6f6a, leather: 0x1a1410, wood: 0x4a2c18, chair: 0x2b2420, metal: 0xc8a062, env: 0.6, hemi: [0xfff2e0, 0x1a1c24, 1.0], key: [0xffe6c4, 1.7], exp: 1.15, bloom: [0.32, 0.5, 0.9],
    pool: 0xffd9a8, sign: ['#e9c98a', '#7fe0d6', '#f4efe6', '#e9c98a'], columns: 'bronze', windows: 'night', cove: true, xmas: true, grand: true },
  vegas:  { name: 'Vegas Floor', bg: 0x3a1016, fog: [0x3a1016, 45, 110], floor: 'carpet', fA: '#6a0f1c', fB: '#b9924a', fC: '#5a0c18', wall: '#6d1622', trim: 0xd9b35a, ceil: 0x2a0c0a,
    felt: 0x138a4f, leather: 0x2a1208, wood: 0x7a3e14, chair: 0x5a0a16, metal: 0xd9b35a, env: 0.55, hemi: [0xfff0d8, 0x502020, 1.25], key: [0xffe2b0, 2.4], exp: 1.25, bloom: [0.36, 0.45, 0.93],
    pool: 0xffd59a, sign: ['#ffd75e', '#ff5c8a', '#5fe0ff', '#ffd75e'], chand: true, columns: 'gold' },
  lounge: { name: 'Modern Lounge', bg: 0xeef2f5, fog: [0xeef2f5, 90, 200], floor: 'marble', fA: '#e9e4dc', fB: '#a8a297', wall: '#ebe7e0', trim: 0xc9a45a, ceil: 0xffffff,
    felt: 0x1e8f8f, leather: 0x24282e, wood: 0xd8c7a8, chair: 0xf4f1ea, metal: 0xb9bec6, env: 0.7, hemi: [0xfff8ee, 0x6f7680, 0.8], key: [0xfff2dc, 1.9], exp: 0.78, bloom: [0.12, 0.3, 0.97],
    pool: 0xfff6e2, sign: ['#167a7a', '#2b2f36', '#c48a2c', '#167a7a'], windows: true, columns: 'white', dark: true },
  roller: { name: 'High-Roller Room', bg: 0x2a1a10, fog: [0x2a1a10, 40, 100], floor: 'wood', fA: '#7a4d27', fB: '#5c381b', wall: '#4a2c18', trim: 0xc9a45a, ceil: 0x2a190e,
    felt: 0x0e7a43, leather: 0x1e0f07, wood: 0x5a3216, chair: 0x7c1a14, metal: 0xc9a45a, env: 0.5, hemi: [0xffe9c8, 0x3a2414, 1.15], key: [0xffd9a0, 2.1], exp: 1.3, bloom: [0.4, 0.5, 0.92],
    pool: 0xffc77a, sign: ['#f0cf7a', '#f0cf7a', '#f0cf7a', '#f0cf7a'], chand: true, columns: 'wood' },
  neon:   { name: 'Neon Night', bg: 0x0a0722, fog: [0x0a0722, 35, 95], floor: 'gloss', fA: '#0e0a26', fB: '#2a1a70', wall: '#120e30', trim: 0x4fe8ff, ceil: 0x07051a,
    felt: 0x2547c4, leather: 0x0c0c16, wood: 0x16162a, chair: 0x2a2060, metal: 0x9aa4ff, env: 0.45, hemi: [0xc8b8ff, 0x201040, 1.2], key: [0xd8c8ff, 1.4], exp: 1.1, bloom: [0.55, 0.45, 0.8], spot: 0.35,
    pool: 0xff5fd8, sign: ['#ff4fd8', '#4fe8ff', '#b6ff4f', '#ffd75e'], neon: true, columns: 'neon' },
  resort: { name: 'Sunset Rooftop', bg: 0xffb27a, fog: [0xffc29a, 90, 220], floor: 'tile', fA: '#efdcbc', fB: '#dcc39a', wall: '#efe3cf', trim: 0xc9a45a, ceil: null,
    felt: 0x14a060, leather: 0x5a3416, wood: 0xa06a36, chair: 0xf7f2e8, metal: 0xd9b35a, env: 0.65, hemi: [0xfff3e0, 0xb89a72, 1.0], key: [0xffc080, 2.3], exp: 0.88, bloom: [0.15, 0.35, 0.97],
    pool: 0xfff1c0, sign: ['#ff7a3d', '#0e7c86', '#e0457b', '#ff7a3d'], sky: true }
};


let R, scene, cam, composer, pmrem, envTex, raf = 0, mounted = null, opts = {}, T = THEMES.lux, themeKey = 'lux';
let bd = null; let picks = [], hoverObj = null, liveGroup = null, anim = [], camAnim = null, home = null, panX = 0, panTarget = 0, needs = true, lite = false, lastT = 0;
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
const lookNow = new THREE.Vector3(), lookTo = new THREE.Vector3();

/* ---------------- textures ---------------- */
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = lite ? 2 : 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
// grain: tiny light and dark specks. Drawn once per size/density into pixel memory (tens of thousands of fillRects
// used to cost ~0.5s of the load), then stamped onto each texture that asks for the same grain.
const NOISE = new Map();
const noise = (g, w, h, n, a) => {
  const key = w + 'x' + h + ':' + n + ':' + a; let c = NOISE.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = w; c.height = h; const cx = c.getContext('2d'), im = cx.createImageData(w, h), d = im.data;
    for (let i = 0; i < n; i++) {
      const x0 = Math.random() * w | 0, y0 = Math.random() * h | 0, sw = 1 + Math.random() * 2 | 0, sh = 1 + Math.random() * 2 | 0, v = Math.random() < .5 ? 0 : 255, al = Math.random() * a * 255;
      for (let y = y0; y < Math.min(h, y0 + sh); y++) for (let x = x0; x < Math.min(w, x0 + sw); x++) { const o = (y * w + x) * 4; d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = Math.min(255, d[o + 3] + al); }
    }
    cx.putImageData(im, 0, 0); NOISE.set(key, c);
  }
  g.drawImage(c, 0, 0);
};
function floorTex() {
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = T.fA; g.fillRect(0, 0, w, h);
    if (T.floor === 'carpet') {
      g.globalAlpha = 0.7;
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
        const x = i * 128 + 64, y = j * 128 + 64;
        g.strokeStyle = T.fB; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - 50); g.lineTo(x + 50, y); g.lineTo(x, y + 50); g.lineTo(x - 50, y); g.closePath(); g.stroke();
        g.fillStyle = T.fC; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 30, y); g.lineTo(x, y + 30); g.lineTo(x - 30, y); g.closePath(); g.fill();
        g.fillStyle = T.fB; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
        for (const [dx, dy] of [[-64, -64], [64, -64], [-64, 64], [64, 64]]) { g.beginPath(); g.arc(x + dx, y + dy, 5, 0, 7); g.fill(); }
      }
      g.globalAlpha = 1; noise(g, w, h, 40000, 0.07);
    } else if (T.floor === 'darkmarble') {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, T.fA); gr.addColorStop(1, T.fB); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { g.strokeStyle = Math.random() < 0.25 ? `rgba(214,178,110,${0.08 + Math.random() * 0.14})` : `rgba(210,214,224,${0.03 + Math.random() * 0.07})`; g.lineWidth = 0.5 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (Math.random() - .5) * 170; y += Math.random() * 110; g.lineTo(x, y); } g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 512, 0); g.lineTo(i * 512, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 512); g.lineTo(w, i * 512); g.stroke(); }
      noise(g, w, h, 20000, 0.03);
    } else if (T.floor === 'marble') {
      for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(130,140,155,${0.05 + Math.random() * 0.12})`; g.lineWidth = 0.6 + Math.random() * 2.4; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (Math.random() - .5) * 160; y += Math.random() * 120; g.lineTo(x, y); } g.stroke(); }
      g.strokeStyle = 'rgba(180,188,198,.9)'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 512, 0); g.lineTo(i * 512, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 512); g.lineTo(w, i * 512); g.stroke(); }
    } else if (T.floor === 'wood') {
      for (let i = 0; i < 16; i++) { const y0 = i * 64; g.fillStyle = i % 2 ? T.fA : T.fB; g.fillRect(0, y0, w, 64);
        for (let k = 0; k < 18; k++) { g.strokeStyle = `rgba(30,15,5,${0.06 + Math.random() * .1})`; g.lineWidth = 1; g.beginPath(); const y = y0 + Math.random() * 64; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + (Math.random() - .5) * 10, 2 * w / 3, y + (Math.random() - .5) * 10, w, y); g.stroke(); }
        g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, y0, w, 2); const off = (i * 397) % w; g.fillRect(off, y0, 2, 64); g.fillRect((off + 512) % w, y0, 2, 64); }
      noise(g, w, h, 20000, 0.05);
    } else if (T.floor === 'gloss') {
      g.strokeStyle = T.fB; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
    } else {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? T.fA : T.fB; g.fillRect(i * 256, j * 256, 256, 256); }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); }
      noise(g, w, h, 20000, 0.05);
    }
  }, T.floor === 'carpet' ? [16, 16] : T.floor === 'wood' ? [8, 8] : [6, 6]);
}
function feltTex(label) {
  const c = new THREE.Color(T.felt);
  return canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 1.5); gr.addColorStop(0, '#' + c.clone().offsetHSL(0, 0.02, 0.07).getHexString()); gr.addColorStop(0.7, '#' + c.getHexString()); gr.addColorStop(1, '#' + c.clone().offsetHSL(0, 0, -0.12).getHexString());
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // woven cloth: fine diagonal threads
    g.globalAlpha = 0.05; g.strokeStyle = '#000'; g.lineWidth = 1; for (let k = -h; k < w; k += 4) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); } g.globalAlpha = 1;
    noise(g, w, h, 26000, 0.045);
    // gold double betting line
    g.strokeStyle = 'rgba(233,201,138,.75)'; g.lineWidth = 3; g.beginPath(); g.roundRect(120, 84, w - 240, h - 168, 160); g.stroke();
    g.strokeStyle = 'rgba(233,201,138,.35)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(134, 98, w - 268, h - 196, 148); g.stroke();
    // emblem: a gold diamond with the four suits
    g.save(); g.translate(w / 2, h / 2 - 38); g.strokeStyle = 'rgba(233,201,138,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -30); g.lineTo(30, 0); g.lineTo(0, 30); g.lineTo(-30, 0); g.closePath(); g.stroke();
    g.fillStyle = 'rgba(233,201,138,.55)'; g.font = '20px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♠', 0, -12); g.fillText('♥', 12, 0); g.fillText('♦', 0, 12); g.fillText('♣', -12, 0); g.restore();
    g.fillStyle = 'rgba(233,201,138,.42)'; g.font = '700 46px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label || 'FELT', w / 2, h / 2 + 30);
  });
}
// a clay casino chip, drawn big: moulded edge spots that run over the rim, a ring of tiny diamonds, a pressed paper label with a gold hairline
function chipFaceDraw(g, w, col, label, ink) {
  const c = w / 2, pc = new THREE.Color(col), lum = pc.r * 0.3 + pc.g * 0.6 + pc.b * 0.1, spot = lum > 0.5 ? '#3a2a10' : '#f4efe2', dk = '#' + pc.clone().multiplyScalar(0.55).getHexString(), lt = '#' + pc.clone().lerp(new THREE.Color(0xffffff), 0.16).getHexString();
  g.fillStyle = col; g.fillRect(0, 0, w, w); g.save(); g.translate(c, c);
  for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * Math.PI / 4); g.fillStyle = spot; g.beginPath(); g.moveTo(-w * 0.062, -c * 1.1); g.lineTo(w * 0.062, -c * 1.1); g.lineTo(w * 0.05, -c * 0.72); g.lineTo(-w * 0.05, -c * 0.72); g.fill(); g.fillStyle = col; g.fillRect(-w * 0.012, -c * 1.1, w * 0.024, c * 0.4); g.restore(); }
  g.strokeStyle = dk; g.lineWidth = w * 0.012; g.beginPath(); g.arc(0, 0, c * 0.69, 0, 7); g.stroke();
  for (let k = 0; k < 40; k++) { g.save(); g.rotate(k / 40 * 6.2832); g.translate(0, -c * 0.62); g.rotate(0.785); g.fillStyle = k % 2 ? lt : dk; g.fillRect(-w * 0.011, -w * 0.011, w * 0.022, w * 0.022); g.restore(); }
  const q = g.createRadialGradient(-c * 0.15, -c * 0.2, 0, 0, 0, c * 0.55); q.addColorStop(0, '#fffdf6'); q.addColorStop(1, '#e9e2d0'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, c * 0.54, 0, 7); g.fill(); g.strokeStyle = '#c69a3f'; g.lineWidth = w * 0.014; g.stroke(); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = w * 0.006; g.beginPath(); g.arc(0, 0, c * 0.565, 0, 7); g.stroke();
  g.fillStyle = ink || (lum > 0.5 ? '#5a3d08' : dk); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (label) { g.font = '800 ' + (label.length > 3 ? w * 0.19 : w * 0.24) + 'px Inter, Arial'; g.fillText(label, 0, w * 0.012); g.font = '700 ' + w * 0.052 + 'px Cinzel, Georgia'; g.fillText('F E L T', 0, -c * 0.36); g.font = w * 0.062 + 'px Georgia'; g.fillText('\u2660 \u2665 \u2663 \u2666', 0, c * 0.37); }
  else { g.font = '800 ' + w * 0.34 + 'px Cinzel, Georgia'; g.fillText('F', 0, w * 0.015); g.font = w * 0.07 + 'px Georgia'; g.fillText('\u2660', 0, -c * 0.4); }
  g.restore();
}
const chipTone6 = t => { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = lite ? 2 : 8; return t; };
function chipFaceTex(col) { return chipTone6(canvasTex(lite ? 128 : 256, lite ? 128 : 256, (g, w) => chipFaceDraw(g, w, col))); }
// the rim: the same eight spots, and thin seams top and bottom so a stack reads as separate chips
function chipSideTex(col) { return chipTone6(canvasTex(512, 32, (g, w, h) => { const pc = new THREE.Color(col), lum = pc.r * 0.3 + pc.g * 0.6 + pc.b * 0.1; g.fillStyle = col; g.fillRect(0, 0, w, h); for (let k = 0; k <= 8; k++) { const x = k * 64; g.fillStyle = lum > 0.5 ? '#3a2a10' : '#f4efe2'; g.fillRect(x - 13, 0, 26, h); g.fillStyle = col; g.fillRect(x - 2.5, 0, 5, h); } g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3); })); }
function cardFace(g, rank, suit, w = 128, h = 180) {
  if (g.canvas && w > 128 && !g.sc6) { g.sc6 = true; g.scale(w / 128, h / 180); w = 128; h = 180; }
  g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); const red = suit === '♥' || suit === '♦';
  g.fillStyle = red ? '#c8102e' : '#141414'; g.font = '700 40px Georgia'; g.textAlign = 'left'; g.fillText(rank, 10, 44); g.font = '34px Georgia'; g.fillText(suit, 12, 80);
  g.font = '86px Georgia'; g.textAlign = 'center'; g.fillText(suit, 74, 150);
}
function cardTex(rank, suit) { return canvasTex(lite ? 128 : 256, lite ? 180 : 360, (g, w, h) => cardFace(g, rank, suit, w, h)); }
function signTex(text, col, sub, plate) {
  return canvasTex(1024, 256, (g, w, h) => {
    g.font = '700 118px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (plate) { const pw = Math.min(w - 10, g.measureText(text).width + 90); g.fillStyle = '#0d1a38'; g.strokeStyle = '#d9b25f'; g.lineWidth = 8; g.beginPath(); g.roundRect((w - pw) / 2, 42, pw, 172, 22); g.fill(); g.stroke(); w -= 70; g.translate(35, 0); }   // a dark board, so the name doesn't melt into a pale wall
    { const m = g.measureText(text).width; if (m > w - 40) g.font = '700 ' + Math.floor(118 * (w - 40) / m) + 'px Cinzel, Georgia, serif'; }   // a long name gets smaller letters instead of losing its ends
    const y = h / 2 - (sub ? 22 : 0);
    if (T.neon) { g.shadowColor = col; g.shadowBlur = 30; g.fillStyle = '#fff'; g.fillText(text, w / 2, y); g.shadowBlur = 12; g.fillStyle = col; g.fillText(text, w / 2, y); }
    else { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(text, w / 2 + 3, y + 4); const gr = g.createLinearGradient(0, y - 60, 0, y + 60); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(0.5, col); gr.addColorStop(1, col); g.fillStyle = gr; g.fillText(text, w / 2, y); }
    if (sub) { g.shadowBlur = 0; g.font = '600 44px Inter, Arial, sans-serif'; g.fillStyle = T.dark ? '#4a535d' : '#fff3d6'; g.fillText(sub, w / 2, h - 34); }
  });
}
function radialTex(inner, outer) { return canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
function tagTex(text, col, sub) {
  return canvasTex(512, sub ? 150 : 112, (g, w, h) => {
    g.fillStyle = 'rgba(8,10,16,.86)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 40); g.fill(); g.strokeStyle = col; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#fff'; g.font = '700 50px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, sub ? 52 : h / 2 + 2);
    if (sub) { g.fillStyle = col; g.font = '600 34px Inter, Arial'; g.fillText(sub, w / 2, 110); }
  });
}

/* ---------------- materials & helpers ---------------- */
let M = {}, INST = new Map(), cardCache = new Map();
function mats() {
  M = {
    felt: new THREE.MeshStandardMaterial({ map: feltTex('FELT'), roughness: 0.95 }),
    leather: new THREE.MeshPhysicalMaterial({ color: T.leather, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.4 }),
    wood: new THREE.MeshPhysicalMaterial({ color: T.wood, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    metal: new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.22 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe9bd55, metalness: 1, roughness: 0.2, emissive: lite ? 0 : 0x5a4012 }),   // a little of its own light in best quality, or gold facing a dark corner turns black
    chair: new THREE.MeshPhysicalMaterial({ color: T.chair, roughness: 0.5, sheen: 0.35, sheenColor: new THREE.Color(T.chair).offsetHSL(0, 0, 0.25), clearcoat: 0.3 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1, roughness: 0.15 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.6 }),
    white: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }),
    contact: new THREE.MeshBasicMaterial({ map: radialTex('rgba(0,0,0,.5)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }),
    pool: new THREE.MeshBasicMaterial({ map: radialTex('rgba(255,255,255,.5)', 'rgba(255,255,255,0)'), color: T.pool, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    bulb: new THREE.MeshBasicMaterial({ color: 0xfff1c4, toneMapped: false }),
    bulb2: new THREE.MeshBasicMaterial({ color: 0x8a6a30, toneMapped: false })
  };
  M.ring = new THREE.MeshBasicMaterial({ color: 0xffd76e, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const cc = ['#c0392b', '#1d4f9c', '#11663f', '#111111', '#6a2aa0', '#e9bd55'];
  M.chips = cc.map(c => [new THREE.MeshStandardMaterial({ map: chipSideTex(c), roughness: 0.45 }), new THREE.MeshStandardMaterial({ map: chipFaceTex(c), roughness: 0.4 }), new THREE.MeshStandardMaterial({ map: chipFaceTex(c), roughness: 0.4 })]);
  M.cardBack = new THREE.MeshStandardMaterial({ map: canvasTex(128, 180, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#8e1b22'; g.fillRect(8, 8, w - 16, h - 16); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let i = -h; i < w + h; i += 10) { g.beginPath(); g.moveTo(i, 8); g.lineTo(i + h, h); g.stroke(); } }), roughness: 0.5 });
  M.cardGeo = new RoundedBoxGeometry(0.25, 0.006, 0.35, 2, 0.02);
  furnish5(M);   // graphics pass: leather grain, cloth weave, wood grain
}
const add = (o, parent) => { (parent || scene).add(o); return o; };
function shadowy(o) { if (!lite) o.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; }
const CONT6 = [];
function decal(mat, x, z, sx, sz, y) { if (mat === M.contact) CONT6.push([x, z, y || 0]); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.position.set(x, (y || 0) + (mat === M.contact ? 0.034 : 0.015), z); m.renderOrder = 1; m.userData.flat = true; return add(m); }
// Instancing: many identical small things (chips, chair parts, bulbs) drawn in one go so phones stay fast.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function M4(x, y, z, rx, ry, rz, sx, sy, sz) { _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); return new THREE.Matrix4().compose(_v.set(x, y, z), _q, _s.set(sx || 1, sy || sx || 1, sz || sx || 1)); }
function inst(key, geo, mat, matrix, opt) {
  let e = INST.get(key); if (!e) { e = { geo: geo(), mat, list: [], opt: opt || {} }; INST.set(key, e); }
  e.list.push(matrix); return e.list.length - 1;
}
function flushInst() {
  for (const [k, e] of INST) {
    const im = new THREE.InstancedMesh(e.geo, e.mat, e.list.length);
    e.list.forEach((m, i) => im.setMatrixAt(i, m));
    if (!lite && !e.opt.noShadow) { im.castShadow = true; im.receiveShadow = true; }
    im.userData.inst = k; if (e.opt.ceil) im.userData.ceil = true; add(im); e.mesh = im;
  }
}
// decorative chips are instanced, so each table remembers which instances are its own and the table you sit at can hide them
let curTG = null;
function tableChips(t, show) { const L = t && t.userData.chipIx; if (!L) return; const z = new THREE.Matrix4().makeScale(0, 0, 0), keys = new Set();
  for (const [k, i, m] of L) { const e = INST.get(k); if (!e || !e.mesh) continue; e.mesh.setMatrixAt(i, show ? m : z); keys.add(e); } for (const e of keys) e.mesh.instanceMatrix.needsUpdate = true; }
function chipStack(P, x, z, n, ci, y0) {
  for (let i = 0; i < n; i++) { const k = 'chip' + ci, mx = P.clone().multiply(M4(x + (Math.random() - .5) * 0.012, (y0 || 1.0) + 0.017 + i * 0.035, z + (Math.random() - .5) * 0.012, 0, Math.random() * 6, 0)), ix = inst(k, () => new THREE.CylinderGeometry(0.115, 0.115, 0.034, 24), M.chips[ci % M.chips.length], mx, { noShadow: true });
    if (curTG) (curTG.userData.chipIx || (curTG.userData.chipIx = [])).push([k, ix, mx]); }
}
const SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'];
// decorative cards on the empty tables come off one shuffled deck, so the same card never shows twice on a table
let propDeck = [], PROPG = new WeakMap();
function propCard() { if (!propDeck.length) { for (const r of RANKS) for (const s of SUITS) propDeck.push(r + s); for (let i = propDeck.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [propDeck[i], propDeck[j]] = [propDeck[j], propDeck[i]]; } } return propDeck.pop(); }
function card(parent, x, z, ry, faceUp, y) {
  // Decorative cards stay cheap (perf): the body is one mesh in the card-back material, and a face-up card adds a top face
  // that samples one shared atlas of all 52 faces, so every face-up card on the floor is one material. Faces are dealt from
  // a shuffled deck per table (games audit: no duplicate cards on one table). Each table's prop cards live in their own
  // group (marked prop + dyn) so the table merge skips them, they fold into a few meshes of their own, and the table you
  // sit at can hide them.
  if (!M.cardBody) {
    const base = M.cardGeo, ix = base.index ? base.index.array : Array.from({ length: base.attributes.position.count }, (_, i) => i), top = [], rest = [];
    for (const gr of base.groups) for (let i = gr.start; i < gr.start + gr.count; i++) (gr.materialIndex === 2 ? top : rest).push(ix[i]);
    M.cardBody = base.clone(); M.cardBody.setIndex(rest); M.cardBody.clearGroups();
    const faces = []; for (const r of RANKS) for (const su of SUITS) faces.push(r + su);
    const atlas = canvasTex(lite ? 1664 : 3328, lite ? 720 : 1440, (g) => { if (!lite) g.scale(2, 2); faces.forEach((k, i) => { g.save(); g.translate((i % 13) * 128, ((i / 13) | 0) * 180); cardFace(g, k.slice(0, -1), k.slice(-1)); g.restore(); }); });
    M.cardFaceMat = new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.8, color: lite ? 0xffffff : 0xb0b0b0 })   /* the table lamps are strong: plain white paper blew out and hid the ranks */;
    M.cardTopIx = new Map();
    M.cardTops = faces.map((k, i) => { M.cardTopIx.set(k, i); const t = base.clone(); t.setIndex(top); t.clearGroups(); const uv = t.attributes.uv = t.attributes.uv.clone(), col = i % 13, row = (i / 13) | 0;
      for (let q = 0; q < uv.count; q++) uv.setXY(q, (col + uv.getX(q)) / 13, 1 - (row + 1) / 4 + uv.getY(q) / 4); return t; });
  }
  let pg = PROPG.get(parent);
  if (!pg) { pg = new THREE.Group(); pg.userData.prop = true; pg.userData.dyn = true; pg.userData.propCards = true; parent.add(pg); PROPG.set(parent, pg); }
  const c = new THREE.Mesh(M.cardBody, M.cardBack);
  if (faceUp) c.add(new THREE.Mesh(M.cardTops[M.cardTopIx.get(propCard())], M.cardFaceMat));
  c.position.set(x, (y || 1.0) + 0.006, z); c.rotation.y = ry; c.userData.prop = true; pg.add(c); return c;
}
function chair(P, x, z, ry) {
  return chair5(P, x, z, ry);   // graphics pass: the detailed swivel chair (instanced, so it costs about the same)
  const C = P.clone().multiply(M4(x, 0, z, 0, ry, 0));
  const part = (k, geo, mat, m) => inst(k, geo, mat, C.clone().multiply(m));
  part('chSeat', () => new THREE.CylinderGeometry(0.42, 0.38, 0.2, 28), M.chair, M4(0, 0.82, 0));
  part('chCush', () => new THREE.SphereGeometry(0.42, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.chair, M4(0, 0.92, 0, 0, 0, 0, 1, 0.22, 1));
  part('chBack', () => new RoundedBoxGeometry(0.82, 0.78, 0.16, 3, 0.07), M.chair, M4(0, 1.36, -0.36, 0.12));
  part('chStem', () => new THREE.CylinderGeometry(0.05, 0.05, 0.7, 10), M.metal, M4(0, 0.38, 0));
  part('chFoot', () => new THREE.CylinderGeometry(0.3, 0.34, 0.05, 24), M.metal, M4(0, 0.03, 0));
}
function stadium(w, d) {   // rounded-rectangle table outline (straight sides, round ends)
  const r = d / 2, s = new THREE.Shape(), hw = w / 2 - r;
  s.moveTo(-hw, -r); s.lineTo(hw, -r); s.absarc(hw, 0, r, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-hw, r); s.absarc(-hw, 0, r, Math.PI / 2, Math.PI * 1.5, false); return s;
}
function lamp(parent, x, z, w) {
  return;   // pendant lamps read as clutter from the lobby camera; light pools on the floor do the job
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.35, w || 1.3, 0.55, 40, 1, true), new THREE.MeshStandardMaterial({ color: T.neon ? 0x111122 : T.metal, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }));
  shade.position.set(x, 4.9, z);
  const glow = new THREE.Mesh(new THREE.CircleGeometry((w || 1.3) * 0.96, 40), new THREE.MeshBasicMaterial({ color: T.pool, toneMapped: false }));
  glow.rotation.x = Math.PI / 2; glow.position.set(x, 4.63, z);
  parent.add(shade, glow);
}

/* ---------------- characters (cute bean people with props) ---------------- */
const SHOP = window.FELT_SHOP || { BY: {}, defaultLook: () => ({ body: 'b_sky' }) };
const avMats = new Map();
function avMat(key, make) { if (!avMats.has(key)) avMats.set(key, make()); return avMats.get(key); }
const std = (c, r, extra) => avMat('s' + c + r + (extra ? JSON.stringify(extra) : ''), () => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r == null ? 0.5 : r }, extra || {})));
/* ---------------- props you hold (Boutique → Props) ---------------- */
let dieMats = null, cardDS = null, pfx = [];
function propModel(id, hand) {
  const P = (geo, mat, x, y, z, rx, ry, rz, par) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); (par || hand).add(m); return m; };
  const gold = M.gold || std('#e9bd55', 0.2, { metalness: 1 });
  if (id === 'p_coin') P(new THREE.CylinderGeometry(0.085, 0.085, 0.018, 28), gold, 0, 0.18, 0.04, Math.PI / 2).name = 'coin';
  if (id === 'p_dice') { if (!dieMats) dieMats = dieTex(); [-0.055, 0.055].forEach((dx, i) => { P(new RoundedBoxGeometry(0.09, 0.09, 0.09, 2, 0.014), [dieMats[2], dieMats[3], dieMats[4], dieMats[1], dieMats[0], dieMats[5]], dx, 0.12, 0.04, 0, i ? 0.6 : -0.4, 0); }); hand.children.slice(-2).forEach((d, i) => { d.name = 'die' + i; d.rotation.order = 'YXZ'; }); }
  if (id === 'p_popper') { P(new THREE.ConeGeometry(0.075, 0.26, 20), std('#ff4fa3', 0.45), 0, 0.17, 0.02, Math.PI); P(new THREE.TorusGeometry(0.068, 0.012, 6, 20), gold, 0, 0.29, 0.02, Math.PI / 2); P(new THREE.TorusGeometry(0.045, 0.01, 6, 16), std('#ffd84f', 0.4), 0, 0.2, 0.02, Math.PI / 2); }
  if (id === 'p_sparkler') { P(new THREE.CylinderGeometry(0.008, 0.008, 0.46, 6), std('#8a8f99', 0.4, { metalness: 0.6 }), 0, 0.27, 0.03, 0.15); P(new THREE.SphereGeometry(0.03, 10, 8), avMat('spark', () => new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false })), 0, 0.49, 0.065).name = 'tip'; }
  if (id === 'p_balloon') { P(new THREE.CylinderGeometry(0.004, 0.004, 0.62, 4), std('#f4f4f4', 0.6), 0, 0.33, 0); const b = P(new THREE.SphereGeometry(0.17, 24, 16), avMat('balloon', () => new THREE.MeshPhysicalMaterial({ color: 0xe0303f, roughness: 0.25, clearcoat: 1 })), 0, 0.78, 0); b.scale.y = 1.15; b.name = 'balloon'; }
  if (id === 'p_fan') {
    if (!cardDS) { cardDS = M.cardBack.clone(); cardDS.side = THREE.DoubleSide; }
    for (let k = 0; k < 5; k++) { const pv = new THREE.Group(); pv.position.set(0, 0.06, 0.06 + k * 0.004); pv.rotation.z = (2 - k) * 0.2; pv.name = 'fan' + k; pv.userData.k = k; hand.add(pv); P(new THREE.PlaneGeometry(0.15, 0.21), cardDS, 0, 0.11, 0, 0, 0, 0, pv); }
  }
  if (id === 'p_trophy') {
    const cup = new THREE.Group(); cup.name = 'trophy'; cup.position.set(0, 0.06, 0.03); hand.add(cup);
    P(new THREE.LatheGeometry([[0, 0], [0.07, 0], [0.07, 0.03], [0.025, 0.05], [0.02, 0.12], [0.05, 0.14], [0.09, 0.2], [0.1, 0.29], [0.095, 0.3]].map(p => new THREE.Vector2(p[0], p[1])), 24), gold, 0, 0, 0, 0, 0, 0, cup);
    for (const sx of [-1, 1]) P(new THREE.TorusGeometry(0.045, 0.01, 6, 14, Math.PI), gold, sx * 0.1, 0.23, 0, 0, 0, sx * -Math.PI / 2, cup);
  }
  funProp(id, hand, P, gold);
}
// small confetti / spark bursts, drawn as one instanced mesh each and removed when they settle
function burst(pos, n, colors, speed, life, grav, size, glow, floorY) {
  const fl = floorY != null ? floorY + 0.03 : 0.03;
  const geo = new THREE.PlaneGeometry(size, size * (glow ? 1 : 0.6)), mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: !glow, transparent: true, depthWrite: false, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending });
  const im = new THREE.InstancedMesh(geo, mat, n), col = new THREE.Color(), ps = []; im.frustumCulled = false; im.userData.dyn = true;
  for (let i = 0; i < n; i++) {
    col.set(colors[i % colors.length]); im.setColorAt(i, col);
    const a = Math.random() * Math.PI * 2, sp = speed * (0.35 + Math.random() * 0.65);
    ps.push({ p: pos.clone(), v: new THREE.Vector3(Math.cos(a) * sp * 0.6, speed * (0.5 + Math.random() * 0.7), Math.sin(a) * sp * 0.6), r: new THREE.Euler(Math.random() * 6, Math.random() * 6, 0), w: (Math.random() - 0.5) * 18 });
  }
  scene.add(im);
  pfx.push({ t0: performance.now(), dur: life, f: (k, dt) => {
    for (let i = 0; i < n; i++) { const q = ps[i]; q.v.y -= grav * dt; q.v.multiplyScalar(glow ? 0.96 : 0.985); q.p.addScaledVector(q.v, dt); if (q.p.y < fl) { q.p.y = fl; q.v.multiplyScalar(0.3); } q.r.x += q.w * dt; q.r.y += q.w * 0.7 * dt;
      _m.compose(q.p, _q.setFromEuler(q.r), _s.setScalar(glow ? 1 - k * 0.8 : 1)); im.setMatrixAt(i, _m); }
    im.instanceMatrix.needsUpdate = true; mat.opacity = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
  }, end: () => { scene.remove(im); geo.dispose(); mat.dispose(); im.dispose(); } });
}
// a jackpot: coins and bills rain down over the winner (you, or another player on the floor) for a couple of seconds
function coinShower(name) {
  let at = null;
  if (me && myName === name) at = new THREE.Vector3(me.position.x, meY, me.position.z);
  else for (const e of peers.values()) if (e.name === name && e.av.visible) { at = e.av.position.clone(); break; }
  if (!at) return false;
  const n = lite ? 50 : 120;
  for (let k = 0; k < 5; k++) setTimeout(() => {
    burst(at.clone().add(new THREE.Vector3(0, 3.0, 0)), n, ['#ffd34a', '#f5c542', '#ffe9a0', '#d9a520'], 2.2, 2600, 7, 0.16);
    if (k % 2 === 0) burst(at.clone().add(new THREE.Vector3(0, 3.4, 0)), Math.round(n / 3), ['#3ddc84', '#2fae6a', '#8ff0b8'], 1.6, 3000, 4, 0.26);
    if (k === 0) burst(at.clone().add(new THREE.Vector3(0, 1.2, 0)), lite ? 30 : 70, ['#ffd34a', '#fff3c4'], 5, 1400, 2, 0.12, true);
    needs = true;
  }, k * 380);
  return true;
}
const CONFETTI = ['#e9483f', '#ffd84f', '#3ddc84', '#5aa9ff', '#ff4fa3', '#ffffff'];
// using the prop in your hand: the game asks the server first (so everyone nearby sees the same coin flip), then plays it
function useProp() {
  if (!me || !me.userData.hand || seated || bd) return null;
  if (pfx.some(f => f.av === me)) return null;   // one at a time
  const id = me.userData.prop;
  if (opts.onPropUse && opts.onPropUse(id)) return { id, pending: true };
  return playProp('me', id, null);
}
// play a prop on anyone: 'me' or a real player's id. r = the server's dice (coin/dice results) or null for a local roll
function playProp(who, id, r) {
  const av = who === 'me' ? me : (peers.get(who) || {}).av;
  if (!av || !av.userData.hand || av.userData.prop !== id || !av.visible) return null;
  if (pfx.some(f => f.av === av)) return null;
  const hand = av.userData.hand, t0 = performance.now(), wp = () => hand.getWorldPosition(new THREE.Vector3());
  let ri = 0; const rnd = n => (r && r[ri] != null ? (id === 'p_dice' ? r[ri++] - 1 : r[ri++]) : crypto.getRandomValues(new Uint32Array(1))[0]) % n, run = (dur, f, end) => pfx.push({ av, mine: av === me, t0, dur, f, end });
  let text = '';
  if (id === 'p_coin') {
    const heads = rnd(2) === 0, c = hand.getObjectByName('coin'); text = heads ? 'Heads!' : 'Tails!';
    run(1300, k => { c.position.y = 0.18 + Math.sin(k * Math.PI) * 1.1; c.rotation.x = Math.PI / 2 + k * Math.PI * 10 + (heads ? 0 : Math.PI); }, () => { c.position.y = 0.18; });
  } else if (id === 'p_dice') {
    const a = 1 + rnd(6), b = 1 + rnd(6), ds = [hand.getObjectByName('die0'), hand.getObjectByName('die1')];
    // the die material order puts 5 on top by default: [+x 3, -x 4, +y 5, -y 2, +z 1, -z 6]; turn so the rolled face points up
    const up = { 5: [0, 0, 0], 2: [Math.PI, 0, 0], 1: [-Math.PI / 2, 0, 0], 6: [Math.PI / 2, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2] };
    text = 'Rolled ' + (a + b) + ' (' + a + ' and ' + b + ')';
    run(1400, k => ds.forEach((d, i) => { const e = 1 - Math.pow(1 - k, 2); d.position.set((i ? 0.07 : -0.07) + e * (i ? 0.2 : 0.02), 0.12 - e * 0.575 + Math.abs(Math.sin(k * Math.PI * 2.5)) * (1 - k) * 0.6, 0.04 + e * 0.6); const r = up[i ? b : a]; d.rotation.set(r[0] + (1 - e) * 14, (1 - e) * 9 + (i ? 0.4 : -0.3), r[2] + (1 - e) * 11); }),
      () => setTimeout(() => ds.forEach((d, i) => { d.position.set(i ? 0.055 : -0.055, 0.12, 0.04); }), 1600));
  } else if (id === 'p_popper') {
    text = 'Pop!'; const p = wp(); p.y += 0.3; burst(p, 70, CONFETTI, 3.2, 2600, 3.2, 0.06); run(500, k => { hand.rotation.x = -Math.sin(k * Math.PI) * 0.5; }, () => { hand.rotation.x = 0; });
  } else if (id === 'p_sparkler') {
    text = 'Sparkle'; const tip = hand.getObjectByName('tip');
    run(2600, k => { if (rnd(3) === 0) { const p = tip.getWorldPosition(new THREE.Vector3()); burst(p, 6, ['#ffe7a8', '#ffd27a', '#ffffff'], 1.6, 500, 0.5, 0.035, true); } tip.scale.setScalar(1 + Math.random() * 1.4); }, () => tip.scale.setScalar(1));
  } else if (id === 'p_balloon') {
    text = 'Pop!'; const bl = hand.getObjectByName('balloon'), p = bl.getWorldPosition(new THREE.Vector3());
    run(260, k => { bl.scale.set(1 + k * 0.25, 1.15 + k * 0.3, 1 + k * 0.25); }, () => { bl.visible = false; burst(p, 30, ['#e0303f', '#ff6b6b'], 1.8, 1200, 2.5, 0.05); setTimeout(() => { bl.visible = true; bl.scale.set(0.01, 0.01, 0.01); const t1 = performance.now(); pfx.push({ t0: t1, dur: 600, f: k => bl.scale.set(k, 1.15 * k, k) }); }, 2400); });
  } else if (id === 'p_fan') {
    text = 'Nice cards'; const pv = [0, 1, 2, 3, 4].map(k => hand.getObjectByName('fan' + k));
    run(1500, k => { const s = Math.sin(k * Math.PI); pv.forEach(o => { o.rotation.z = (2 - o.userData.k) * (0.2 + s * 0.35); }); hand.rotation.z = Math.sin(k * Math.PI * 2) * 0.2; }, () => { hand.rotation.z = 0; });
  } else if (id === 'p_trophy') {
    text = 'Champion!'; const cup = hand.getObjectByName('trophy');
    run(1800, k => { const s = Math.sin(Math.min(1, k * 1.4) * Math.PI); cup.position.y = 0.06 + s * 0.55; cup.rotation.y = k * Math.PI * 2; if (k > 0.25 && k < 0.3) { const p = cup.getWorldPosition(new THREE.Vector3()); p.y += 0.3; burst(p, 24, ['#ffe7a8', '#ffffff', '#e9bd55'], 1.4, 900, 0.4, 0.04, true); } }, () => { cup.position.y = 0.06; cup.rotation.y = 0; });
  } else text = funUse(id, av, hand, run, wp, rnd);
  needs = true; return { id, text, delay: { p_coin: 1300, p_dice: 1450, p_trophy: 700, p_rocket: 1300 }[id] || 0 };
}
function stepProps() {
  if (!pfx.length) return;
  const now = performance.now();
  pfx = pfx.filter(f => { const k = Math.min(1, (now - f.t0) / f.dur), dt = Math.min(0.05, (now - (f.last || f.t0)) / 1000); f.last = now; f.f && f.f(k, dt); if (k >= 1) { f.end && f.end(); return false; } return true; });
}
// Every figure ever made, so that in photo mode and in the shop nobody stands between the camera and you
const AV6 = [], AVH6 = [];
function clearView6() {
  for (const o of AVH6) o.visible = true; AVH6.length = 0;
  if (!me || !(PHM6.on || shopFocus) || PH6.in) return;
  const cx = cam.position.x, cz = cam.position.z, dx = me.position.x - cx, dz = me.position.z - cz, D = Math.hypot(dx, dz) || 1;
  for (let i = AV6.length - 1; i >= 0; i--) {
    const o = AV6[i].deref(); if (!o) { AV6.splice(i, 1); continue; } if (o === me || !o.visible || !o.parent) continue;
    o.getWorldPosition(AVP6); if (Math.abs(AVP6.y - me.position.y) > 2.5) continue;
    const ax = AVP6.x - cx, az = AVP6.z - cz, f = (ax * dx + az * dz) / D, s = Math.abs(ax * dz - az * dx) / D;
    if (f > -0.8 && f < D - 0.7 && s < 0.9 + Math.max(0, 1.6 - f) * 0.6 || shopFocus && AVP6.distanceTo(me.position) < 1.9) { o.visible = false; AVH6.push(o); }
  }
}
const AVP6 = new THREE.Vector3();
function avatar(look, opt) {
  opt = opt || {};
  look = look || SHOP.defaultLook(opt.seed || 'x');
  // the bean (body + face + everything you wear) rides on legs, with arms at its sides: see people.js
  const cc = look.cc || null, CCs = SHOP.CC;
  let it = SHOP.BY[look.body] || { col: '#5aa9ff' };
  // the free character creator picks any plain body color (paid finishes like gold or neon keep their own)
  if (cc && cc.c != null && CCs && !it.price && !it.gift && !it.metal && !it.glow) it = Object.assign({}, it, { col: CCs.colors[cc.c] });
  const root = new THREE.Group(), g = new THREE.Group(); root.userData.look = look; g.scale.setScalar(RIG.up); g.position.y = RIG.legH; root.add(g);
  const bodyM = it.rainbow ? rainbowMat() : it.metal ? std(it.col, 0.18, { metalness: 1 }) : it.glow ? avMat('glow' + it.col, () => new THREE.MeshPhysicalMaterial({ color: it.col, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: it.col, emissiveIntensity: 0.26, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(it.col).lerp(new THREE.Color('#ffffff'), 0.35) })) : avMat('body' + it.col, () => new THREE.MeshPhysicalMaterial({ color: it.col, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 }));
  const vestOn = vestFor6(look, it, cc); if (vestOn) { g.userData.sleeve = std('#f4f0e6', 0.6); g.userData.longSleeve = true; }
  const body = new THREE.Mesh(bodyGeo6(), vestOn ? avMat('vest' + it.col, () => new THREE.MeshPhysicalMaterial({ map: vestTex6(it.col), roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.4 })) : bodyM); body.position.y = 0.72; body.scale.set(1, 1, 0.92); g.add(body);
  if (look.body === 'b_tux') { const shirt = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), std('#ffffff', 0.4)); shirt.scale.set(0.9, 1.25, 0.5); shirt.position.set(0, 0.6, 0.3); g.add(shirt); }
  const white = std('#ffffff', 0.25), black = std('#121212', 0.2);
  for (const sx of [-0.16, 0.16]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), white); eye.position.set(sx, 0.98, 0.36); eye.scale.z = 0.6; eye.name = 'eye'; g.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), black); pup.position.set(sx, 0.97, 0.43); pup.name = 'pup'; g.add(pup);
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), avMat('blush', () => new THREE.MeshBasicMaterial({ color: 0xff6f86, transparent: true, opacity: 0.45 }))); blush.position.set(sx * 1.7, 0.84, 0.41); blush.rotation.y = sx * 1.2; g.add(blush);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 16, Math.PI), black); smile.position.set(0, 0.84, 0.43); smile.rotation.z = Math.PI; smile.name = 'smile'; g.add(smile);
  const top = 1.38;   // top of the head
  // ears / horns
  const ears = look.ears;
  if (ears === 'e_bear') for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), bodyM); e.position.set(sx * 0.3, top - 0.08, 0); g.add(e); }
  if (ears === 'e_cat') for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 4), bodyM); e.position.set(sx * 0.27, top - 0.02, 0); e.rotation.z = -sx * 0.35; g.add(e); }
  if (ears === 'e_bunny') for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.42, 4, 10), bodyM); e.position.set(sx * 0.17, top + 0.22, 0); e.rotation.z = -sx * 0.2; g.add(e); const inr = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.32, 4, 8), std('#ffb3c4', 0.5)); inr.position.set(sx * 0.17, top + 0.22, 0.05); inr.rotation.z = -sx * 0.2; g.add(inr); }
  if (ears === 'e_antenna') { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.38, 6), std('#333', 0.4)); s.position.set(0, top + 0.17, 0); const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), avMat('ant', () => new THREE.MeshBasicMaterial({ color: 0xff4f6a, toneMapped: false }))); b.position.set(0, top + 0.38, 0); g.add(s, b); }
  if (ears === 'e_horns') for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 10), std('#d3202f', 0.35)); e.position.set(sx * 0.2, top + 0.04, 0.05); e.rotation.z = -sx * 0.4; g.add(e); }
  // hats
  const hat = look.hat;
  const H = (geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) m.scale.set(sx, sy || sx, sz || sx); g.add(m); return m; };
  if (hat === 'h_cap') { H(new THREE.SphereGeometry(0.43, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#d62839', 0.6), 0, top - 0.2, 0); H(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 20, 1, false, -Math.PI / 2, Math.PI), std('#d62839', 0.6), 0, top - 0.2, 0.25, 0, 0, 0, 1, 1, 1.2); }
  if (hat === 'h_beanie') { H(new THREE.SphereGeometry(0.45, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#2f6df6', 0.9), 0, top - 0.22, 0); H(new THREE.TorusGeometry(0.43, 0.06, 8, 28), std('#2f6df6', 0.9), 0, top - 0.2, 0, Math.PI / 2); H(new THREE.SphereGeometry(0.1, 12, 10), std('#ffffff', 0.9), 0, top + 0.25, 0); }
  if (hat === 'h_party') { const c = H(new THREE.ConeGeometry(0.22, 0.55, 20), std('#ff4fa3', 0.5), 0, top + 0.2, 0, 0, 0, 0.12); H(new THREE.SphereGeometry(0.07, 10, 8), std('#ffd84f', 0.5), -0.07, top + 0.48, 0); c.userData = 1; }
  if (hat === 'h_cowboy') { H(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 28), std('#8a5a2b', 0.7), 0, top - 0.1, 0, 0, 0, 0, 1, 1, 0.85); H(new THREE.CylinderGeometry(0.28, 0.33, 0.32, 20), std('#8a5a2b', 0.7), 0, top + 0.06, 0); H(new THREE.TorusGeometry(0.33, 0.03, 6, 24), std('#3b2410', 0.7), 0, top - 0.06, 0, Math.PI / 2); }
  if (hat === 'h_visor') { H(new THREE.TorusGeometry(0.42, 0.03, 6, 28), std('#222', 0.5), 0, top - 0.25, 0, Math.PI / 2); H(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 24, 1, false, -Math.PI / 2, Math.PI), avMat('visor', () => new THREE.MeshPhysicalMaterial({ color: 0x18c27a, transparent: true, opacity: 0.6, roughness: 0.1 })), 0, top - 0.26, 0.2, 0.25, 0, 0, 1, 1, 1.1); }
  if (hat === 'h_top') { H(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 28), std('#111', 0.35), 0, top - 0.08, 0); H(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 24), std('#111', 0.35), 0, top + 0.18, 0); H(new THREE.CylinderGeometry(0.305, 0.305, 0.09, 24), std('#b3121f', 0.5), 0, top + 0.0, 0); }
  if (hat === 'h_viking') { H(new THREE.SphereGeometry(0.45, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#a3a7ae', 0.3, { metalness: 0.8 }), 0, top - 0.22, 0); for (const sx of [-1, 1]) H(new THREE.ConeGeometry(0.08, 0.4, 12), std('#f3ead8', 0.5), sx * 0.45, top + 0.05, 0, 0, 0, -sx * 0.9); }
  if (hat === 'h_crown') { const gm = M.gold || std('#e9bd55', 0.2, { metalness: 1 }); H(new THREE.CylinderGeometry(0.28, 0.3, 0.16, 20, 1, true), gm, 0, top + 0.02, 0); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; H(new THREE.ConeGeometry(0.06, 0.16, 8), gm, Math.cos(a) * 0.27, top + 0.17, Math.sin(a) * 0.27); H(new THREE.SphereGeometry(0.035, 8, 6), std(['#e0115f', '#1f75fe', '#2ecc71'][k % 3], 0.1), Math.cos(a) * 0.29, top + 0.03, Math.sin(a) * 0.29); } }
  // face
  const face = look.face;
  if (face === 'f_shades') { for (const sx of [-0.16, 0.16]) H(new RoundedBoxGeometry(0.22, 0.13, 0.05, 2, 0.03), std('#0a0a0a', 0.1), sx, 0.99, 0.45); H(new THREE.BoxGeometry(0.12, 0.025, 0.03), std('#0a0a0a', 0.1), 0, 1.01, 0.46); }
  if (face === 'f_stache') { for (const sx of [-1, 1]) H(new THREE.CapsuleGeometry(0.04, 0.12, 4, 8), std('#3b2410', 0.8), sx * 0.08, 0.9, 0.44, 0, 0, sx * 1.2); }
  if (face === 'f_star') { const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.05 : 0.12, a = k / 10 * Math.PI * 2 + Math.PI / 2; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }); for (const sx of [-0.16, 0.16]) H(sg, std('#ff4fa3', 0.3), sx, 0.99, 0.43); }
  if (face === 'f_monocle') { H(new THREE.TorusGeometry(0.1, 0.018, 8, 20), M.gold || std('#e9bd55', 0.2, { metalness: 1 }), 0.16, 0.98, 0.45); }
  // extras
  const ex = look.extra;
  if (ex === 'x_bow') for (const sx of [-1, 1]) H(new THREE.ConeGeometry(0.09, 0.16, 4), std('#c0182c', 0.5), sx * 0.08, 0.6, 0.45, 0, 0, sx * Math.PI / 2);
  if (ex === 'x_scarf') { H(new THREE.TorusGeometry(0.4, 0.08, 10, 28), std('#e63946', 0.9), 0, 0.62, 0, Math.PI / 2, 0, 0, 1, 1, 0.9); H(new THREE.BoxGeometry(0.14, 0.4, 0.06), std('#e63946', 0.9), 0.18, 0.42, 0.38, 0.1, 0, 0.15); }
  if (ex === 'x_chain') { H(new THREE.TorusGeometry(0.34, 0.025, 8, 32), M.gold || std('#e9bd55', 0.2, { metalness: 1 }), 0, 0.6, 0.06, 1.25); H(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16), M.gold || std('#e9bd55', 0.2, { metalness: 1 }), 0, 0.42, 0.42, Math.PI / 2); }
  if (ex === 'x_cape') { const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.68, 1.0, 20, 1, true, Math.PI * 0.6, Math.PI * 0.8), avMat('cape', () => new THREE.MeshStandardMaterial({ color: 0xc81d25, roughness: 0.6, side: THREE.DoubleSide }))); cp.position.set(0, 0.55, -0.02); g.add(cp); }
  if (ex === 'x_duck') { H(new THREE.TorusGeometry(0.52, 0.14, 12, 28), std('#ffd23f', 0.4), 0, 0.38, 0, Math.PI / 2); H(new THREE.SphereGeometry(0.15, 14, 10), std('#ffd23f', 0.4), 0, 0.6, 0.55); H(new THREE.ConeGeometry(0.06, 0.14, 8), std('#ff8c1a', 0.4), 0, 0.58, 0.72, Math.PI / 2); }
  if (ex === 'x_parrot') { const pb = std('#1fbf4a', 0.5); H(new THREE.CapsuleGeometry(0.09, 0.14, 4, 10), pb, 0.42, 1.12, -0.02, 0, 0, -0.2); H(new THREE.SphereGeometry(0.09, 12, 10), std('#e63946', 0.5), 0.44, 1.3, 0.02); H(new THREE.ConeGeometry(0.035, 0.09, 8), std('#ffd23f', 0.4), 0.44, 1.29, 0.12, Math.PI / 2); H(new THREE.BoxGeometry(0.05, 0.2, 0.05), std('#2f6df6', 0.5), 0.44, 0.95, -0.08, 0.3); }
  // holiday gifts
  if (hat === 'h_santa') { H(new THREE.ConeGeometry(0.4, 0.62, 24), std('#c8202f', 0.7), 0, top + 0.18, -0.02, -0.25, 0, 0.18); H(new THREE.TorusGeometry(0.4, 0.09, 10, 28), std('#f6f3ee', 0.95), 0, top - 0.1, 0, Math.PI / 2); H(new THREE.SphereGeometry(0.1, 12, 10), std('#f6f3ee', 0.95), -0.14, top + 0.44, -0.16); }
  if (hat === 'h_elf') { H(new THREE.ConeGeometry(0.36, 0.7, 20), std('#2f8a4a', 0.7), 0, top + 0.22, -0.05, -0.35, 0, 0); H(new THREE.TorusGeometry(0.37, 0.07, 8, 24), std('#c8202f', 0.7), 0, top - 0.08, 0, Math.PI / 2); H(new THREE.SphereGeometry(0.07, 10, 8), std('#ffd84f', 0.4), 0, top + 0.5, -0.3); }
  if (ears === 'e_antlers') { const am = std('#7a5232', 0.7); for (const sx of [-1, 1]) { H(new THREE.CylinderGeometry(0.035, 0.045, 0.46, 8), am, sx * 0.24, top + 0.14, 0, 0, 0, -sx * 0.35); H(new THREE.CylinderGeometry(0.03, 0.035, 0.22, 8), am, sx * 0.4, top + 0.27, 0, 0, 0, -sx * 1.1); H(new THREE.CylinderGeometry(0.03, 0.035, 0.2, 8), am, sx * 0.2, top + 0.4, 0, 0, 0, sx * 0.4); } H(new THREE.SphereGeometry(0.07, 12, 10), std('#e0182c', 0.3), 0, 0.9, 0.46); }
  if (ex === 'x_xscarf') { H(new THREE.TorusGeometry(0.4, 0.08, 10, 28), std('#f4efe6', 0.8), 0, 0.62, 0, Math.PI / 2, 0, 0, 1, 1, 0.9); for (let k = 0; k < 6; k++) H(new THREE.TorusGeometry(0.4, 0.083, 6, 6, 0.35), std('#c8202f', 0.8), 0, 0.62, 0, Math.PI / 2, 0, k * 1.05, 1, 1, 0.9); H(new THREE.BoxGeometry(0.14, 0.4, 0.06), std('#c8202f', 0.8), 0.2, 0.42, 0.38, 0.2); }
  if (ex === 'x_penguin') { const pm = std('#16181d', 0.5), wm2 = std('#f4f4f4', 0.5); H(new THREE.CapsuleGeometry(0.13, 0.16, 4, 12), pm, 0.62, 0.25, 0.2); H(new THREE.SphereGeometry(0.1, 12, 10), wm2, 0.62, 0.24, 0.29, 0, 0, 0, 1, 1.3, 0.6); H(new THREE.ConeGeometry(0.035, 0.09, 8), std('#ff9a1a', 0.4), 0.62, 0.38, 0.33, Math.PI / 2); for (const sx of [-0.05, 0.05]) H(new THREE.SphereGeometry(0.02, 8, 6), std('#111', 0.2), 0.62 + sx, 0.44, 0.3); }
  if (cc && CCs) ccLook(g, look, cc, H, top, bodyM);   // the free character creator: hair, brows, eyes, top
  funLook(g, look, bodyM, H, top);   // newer shop looks live in casino-fun.js
  root.userData.fun = g.userData.fun; if (g.userData.trail) root.userData.trail = g.userData.trail; root.userData.cele = look.cele || null; root.userData.bean = g;
  // a prop in a little floating hand on your right
  const palm = rigBuild(root, g, bodyM, look, opt);
  // a prop in your right hand
  if (look.hand && SHOP.BY[look.hand]) { const hold = new THREE.Group(), hand = new THREE.Group(); hold.rotation.x = 1.55; hold.position.y = -0.05; hand.scale.setScalar(RIG.up); hold.add(hand); palm.add(hold); root.userData.hand = hand; root.userData.prop = look.hand; propModel(look.hand, hand); }
  if (opt.dealer) { H(new THREE.TorusGeometry(0.42, 0.03, 6, 28), std('#222', 0.5), 0, top - 0.25, 0, Math.PI / 2); for (const sx of [-1, 1]) H(new THREE.ConeGeometry(0.08, 0.14, 4), std('#111', 0.5), sx * 0.07, 0.6, 0.45, 0, 0, sx * Math.PI / 2); }
  // creator body shape: taller, shorter, rounder or broader (arms and shoulders follow)
  const SH = cc && cc.s ? [null, [0.97, 1.13], [1.06, 0.88], [1.16, 0.96], [1.13, 1.0]][cc.s] : null;
  if (SH) { g.scale.set(RIG.up * SH[0], RIG.up * SH[1], RIG.up * SH[0]); const r = root.userData.rig; if (r) { r.shape = SH; for (const A of r.arms) A.sh.position.x = A.sx * RIG.shX * RIG.up * SH[0]; rigApply(root, r.P); } }
  shadowy(root);
  AV6.push(new WeakRef(root)); return root;
}
// Character creator parts. Everything sits on the bean in its own units (head top at y 1.38, face toward +z).
const CC_GEO = {};
const ccG = (k, f) => CC_GEO[k] || (CC_GEO[k] = f());
function ccLook(g, look, cc, H, top, bodyM) {
  const C = SHOP.CC, hc = C.hairCol[cc.hc || 0];
  const hm = avMat('hair' + hc, () => new THREE.MeshStandardMaterial({ color: hc, roughness: 0.62 }));
  // eyes: size and lids (expressions from the Boutique can still change them later)
  const ey = cc.ey || 0;
  if (ey) g.children.forEach(o => {
    if (o.name !== 'eye' && o.name !== 'pup') return;
    if (ey === 1) o.scale.multiplyScalar(1.22); else if (ey === 2) o.scale.multiplyScalar(0.78);
    else if (ey === 4 && o.name === 'eye') o.scale.y *= 0.55;
  });
  if (ey === 3) for (const sx of [-0.16, 0.16]) for (let k = -1; k <= 1; k++) H(ccG('lash', () => new THREE.CapsuleGeometry(0.009, 0.05, 2, 4)), std('#121212', 0.3), sx + k * 0.045 + (sx > 0 ? 0.03 : -0.03), 1.08, 0.4, 0.4, 0, -k * 0.45 + (sx > 0 ? -0.35 : 0.35));
  if (ey === 4) for (const sx of [-0.16, 0.16]) H(ccG('lid', () => new THREE.SphereGeometry(0.102, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)), bodyM, sx, 0.985, 0.37, 0.25, 0, 0, 1, 1, 0.62);
  // brows
  const br = cc.br || 0;
  if (br) for (const sx of [-1, 1]) {
    const tilt = br === 3 ? -0.35 : br === 4 ? 0.32 : 0.06, thick = br === 2 ? 0.026 : 0.017;
    H(ccG('brow' + br, () => new THREE.CapsuleGeometry(thick, 0.11, 3, 6)), hm, sx * 0.16, 1.115 + (br === 4 ? 0.01 : 0), 0.4, 0.35, 0, Math.PI / 2 + sx * tilt);
  }
  // hair (a hat covers it, so only the parts that would show under a hat are drawn then)
  const hr = cc.hr || 0, hat = !!look.hat || !!look.suit;
  const cap = (a) => H(ccG('cap' + a, () => new THREE.SphereGeometry(0.478, 28, 14, 0, Math.PI * 2, 0, Math.PI * a)), hm, 0, 0.97, -0.01, -0.22, 0, 0, 1, 1, 0.93);
  if (hr && !hat) {
    if (hr === 8) cap(0.33);                                  // buzz
    else cap(hr === 3 ? 0.47 : 0.4);
    if (hr === 2) for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, r = k % 2 ? 0.22 : 0.12; H(ccG('spike', () => new THREE.ConeGeometry(0.07, 0.2, 8)), hm, Math.cos(a) * r, top + 0.02, Math.sin(a) * r - 0.03, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); }
    if (hr === 3) H(ccG('long', () => new THREE.CylinderGeometry(0.49, 0.5, 0.55, 26, 1, true, Math.PI * 0.42, Math.PI * 1.16)), hm, 0, 0.8, -0.01, 0, 0, 0, 1, 1, 0.94);
    if (hr === 4) for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; H(ccG('curl', () => new THREE.SphereGeometry(0.11, 10, 8)), hm, Math.cos(a) * 0.36, 1.18 + (k % 2) * 0.05, Math.sin(a) * 0.33 - 0.03); }
    if (hr === 4) H(ccG('curlT', () => new THREE.SphereGeometry(0.3, 16, 10)), hm, 0, top - 0.04, -0.03, 0, 0, 0, 1, 0.55, 1);
    if (hr === 5) for (let k = 0; k < 6; k++) H(ccG('mo', () => new THREE.BoxGeometry(0.07, 0.2, 0.1)), hm, 0, top + 0.02 - Math.abs(k - 2.5) * 0.02, 0.3 - k * 0.13, -0.25 + k * 0.1);
    if (hr === 6) H(ccG('bun', () => new THREE.SphereGeometry(0.15, 14, 10)), hm, 0, top + 0.06, -0.18);
    if (hr === 7) H(ccG('swoop', () => new THREE.CapsuleGeometry(0.1, 0.4, 4, 10)), hm, 0.05, 1.27, 0.25, 0, 0.2, Math.PI / 2 - 0.35, 1, 1, 0.8);
  } else if (hr === 3 && hat) H(ccG('long', () => new THREE.CylinderGeometry(0.49, 0.5, 0.55, 26, 1, true, Math.PI * 0.42, Math.PI * 1.16)), hm, 0, 0.8, -0.01, 0, 0, 0, 1, 1, 0.94);
  // a top over the lower body (a Boutique suit or the tuxedo replaces it)
  const tp = cc.tp || 0;
  if (tp && !look.suit && look.body !== 'b_tux' && typeof bodyShell === 'function') {
    const tc = C.topCol[cc.tc || 0], tm = avMat('top' + tc, () => new THREE.MeshStandardMaterial({ color: tc, roughness: 0.8, side: THREE.DoubleSide }));
    const y1 = tp === 3 ? 0.7 : 0.76;
    H(ccG('top' + y1, () => bodyShell(0.1, y1, 1.035)), tm, 0, 0, 0, 0, 0, 0, 1, 1, 0.92);
    if (tp === 4) { H(ccG('band', () => new THREE.TorusGeometry(0.47, 0.035, 8, 32)), tm, 0, 0.16, 0, Math.PI / 2, 0, 0, 1, 1, 0.92); H(ccG('band2', () => new THREE.TorusGeometry(0.47, 0.03, 8, 32)), tm, 0, y1, 0, Math.PI / 2, 0, 0, 1, 1, 0.92); }
    if (tp === 5) for (const sx of [-1, 1]) H(ccG('collar', () => new THREE.BoxGeometry(0.16, 0.035, 0.1)), tm, sx * 0.1, y1 - 0.02, 0.4, 0.4, sx * 0.5, sx * 0.4);
    if (tp === 3) for (const sx of [-1, 1]) H(ccG('strap', () => new THREE.BoxGeometry(0.08, 0.12, 0.03)), tm, sx * 0.22, y1 + 0.03, 0.36, -0.3);
    g.userData.sleeve = tp === 3 ? null : tm; g.userData.longSleeve = tp === 2 || tp === 4;
  }
}
// MOD / OWNER: a rainbow badge that floats just above a moderator's name tag (Kason, Dec 17). It is a child of the
// name tag, so it moves, hides and goes away with it; its scale undoes the tag's own scale.
let modTex = null;
function modBadgeTex() {
  return modTex || (modTex = canvasTex(512, 104, (g, w, h) => {
    const rb = g.createLinearGradient(20, 0, w - 20, 0); ['#ff3b3b', '#ff9a1f', '#ffe14a', '#3ddc84', '#38b6ff', '#7a5cff', '#e04dff'].forEach((c, i, a) => rb.addColorStop(i / (a.length - 1), c));
    g.fillStyle = 'rgba(8,10,16,.9)'; g.beginPath(); g.roundRect(5, 5, w - 10, h - 10, 46); g.fill(); g.strokeStyle = rb; g.lineWidth = 7; g.stroke();
    g.font = '900 56px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,255,255,.55)'; g.shadowBlur = 14; g.fillStyle = rb; g.fillText('MOD / OWNER', w / 2, h / 2 + 3);
  }));
}
function addModBadge(tag) {
  if (!tag || tag.userData.mod) return;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: modBadgeTex(), depthWrite: false, toneMapped: false, transparent: true }));
  const sx = tag.scale.x || 1, sy = tag.scale.y || 1, bw = 1.75, bh = bw * 104 / 512;
  sp.scale.set(bw / sx, bh / sy, 1); sp.position.set(0, (sy / 2 + bh / 2 + 0.05) / sy, 0); sp.renderOrder = 6; sp.userData.keepMap = true;
  tag.add(sp); tag.userData.mod = sp; return sp;
}
// busy tables you can read from across the room (Dec 17 spec): a warm pool of light on the floor under a table with
// people at it, a dim one under an empty table, and a small light behind every chair: emerald = open seat, amber = taken
function occupancy5(list) {
  const poolGeo = new THREE.CircleGeometry(1, 48), pipGeo = lite ? new THREE.CircleGeometry(0.16, 20) : new THREE.RingGeometry(0.105, 0.135, 32), n = list.reduce((a, [o]) => a + o.userData.seats.length, 0);
  const pm = new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, '#fff'); q.addColorStop(0.55, '#aaa'); q.addColorStop(0.8, '#444'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, w); }), transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, vertexColors: false });
  const pools = new THREE.InstancedMesh(poolGeo, pm, list.length), pips = new THREE.InstancedMesh(pipGeo, new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false }), n);
  pools.userData.dyn = pips.userData.dyn = true; pools.renderOrder = pips.renderOrder = 1;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), c = new THREE.Color(), warm = new THREE.Color(0x9a6a22), dim = new THREE.Color(0x0a0c0e), open = new THREE.Color(0x3ddc84), taken = new THREE.Color(0xffb547);
  let k = 0;
  list.forEach(([o, busy], i) => {
    const P = o.userData.P, ctr = new THREE.Vector3().setFromMatrixPosition(P), seats = o.userData.seats; let r = 0;
    seats.forEach(([sx, sz], j) => { const d = Math.hypot(sx, sz); r = Math.max(r, d); const w = new THREE.Vector3(sx * (1 + 0.55 / (d || 1)), 0, sz * (1 + 0.55 / (d || 1))).applyMatrix4(P);
      m.compose(new THREE.Vector3(w.x, ctr.y + 0.045, w.z), q, new THREE.Vector3(1, 1, 1)); pips.setMatrixAt(k, m); pips.setColorAt(k++, j < busy ? taken : open); });
    m.compose(new THREE.Vector3(ctr.x, ctr.y + 0.04, ctr.z), q, new THREE.Vector3(r + 0.7, r + 0.7, 1)); pools.setMatrixAt(i, m); pools.setColorAt(i, busy ? warm : dim);
  });
  pools.instanceMatrix.needsUpdate = pips.instanceMatrix.needsUpdate = true; liveGroup.add(pools, pips);
}
// calm floor (Dec 17 spec): table pills and seated players' names only show up close, no wall of labels across the room
let tagFadeN = 0;
function tagFade5() { const c = cam.position; for (const o of liveGroup.children) if (o.isSprite) { const d = Math.hypot(o.position.x - c.x, o.position.z - c.z); o.visible = d < 11; } }
function nameTag(parent, text, x, y, z, col, sub) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex(text, col || '#3ddc84', sub), depthWrite: false, toneMapped: false, transparent: true }));
  sp.scale.set(2.1, sub ? 0.62 : 0.46, 1); sp.position.set(x, y, z); sp.renderOrder = 5; parent.add(sp); return sp;
}

/* ---------------- tables ---------------- */
function tableGroup(x, z, info) { propDeck = []; const g = new THREE.Group(); curTG = g; g.position.set(x, (info && info.y) || 0, z); g.userData = info; add(g); picks.push(g); g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone(); return g; }
function hoverRing(g, sx, sz) { const r = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 72), M.ring.clone()); r.rotation.x = -Math.PI / 2; r.scale.set(sx, sz, 1); r.position.y = 0.03; g.add(r); g.userData.ring = r; }
function sign(text, x, y, z, col, w, ry) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w || 4.2, (w || 4.2) / 4), new THREE.MeshBasicMaterial({ map: signTex(text, col, '', true), transparent: true, toneMapped: false, depthWrite: false })); sg.position.set(x, y, z); if (ry) sg.rotation.y = ry; add(sg); return sg; }
// premium trim shared by the tables: a gold inlay line, brass cup holders, and a soft light strip under the rail
// stretch the cloth picture over the whole table top once (extruded shapes otherwise tile it in shape units)
function fitUV(geo, x0, x1, y0, y1) { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0)); uv.needsUpdate = true; }
function trimAlong(g, pts, closed, cups, y, ls) {
  const curve = new THREE.CatmullRomCurve3(pts, closed);
  if (!M.inlay) { M.inlay = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.25 }); M.led = new THREE.MeshBasicMaterial({ color: 0xffc98a, toneMapped: false }); }
  const inl = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.018, 6, closed), M.inlay); inl.position.y = y; g.add(inl);
  const led = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.022, 6, closed), M.led); led.position.y = ls ? ls[2] : 0.6; led.scale.set(ls ? ls[0] : 1.02, 1, ls ? ls[1] : 1.02); g.add(led);
  for (const [cx, cz] of cups) {
    inst('cupR', () => new THREE.TorusGeometry(0.085, 0.014, 6, 20), M.inlay, M4(g.position.x + cx, y + 0.02, g.position.z + cz, Math.PI / 2), { noShadow: true });
    inst('cupB', () => new THREE.CircleGeometry(0.08, 18), M.dark, M4(g.position.x + cx, y + 0.012, g.position.z + cz, -Math.PI / 2), { noShadow: true });
  }
}
function pokerTable(x, z, info) {
  const g = tableGroup(x, z, info), P = g.userData.P, W = 4.6, D = 2.5;
  decal(M.contact, x, z, W + 2.6, D + 2.6);
  const fm = M.felt.clone(); fm.map = feltTex(info.label || 'FELT');
  const top = new THREE.Mesh(new THREE.ExtrudeGeometry(stadium(W, D), { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 32 }), fm);
  fitUV(top.geometry, -W / 2, W / 2, -D / 2, D / 2);
  top.rotation.x = -Math.PI / 2; top.position.y = 0.92; g.add(top);
  const pts = stadium(W + 0.18, D + 0.18).getSpacedPoints(120).map(p => new THREE.Vector3(p.x, 0, -p.y));
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.16, 14, true), M.leather); rail.position.y = 1.08; g.add(rail);
  const race = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const s = stadium(W + 0.95, D + 0.95); s.holes.push(stadium(W + 0.42, D + 0.42)); return s; })(), { depth: 0.08, bevelEnabled: false, curveSegments: 32 }), M.wood);
  race.rotation.x = -Math.PI / 2; race.position.y = 0.94; g.add(race);
  const skirt = new THREE.Mesh(new THREE.ExtrudeGeometry(stadium(W + 0.9, D + 0.9), { depth: 0.22, bevelEnabled: false, curveSegments: 32 }), M.wood); skirt.rotation.x = -Math.PI / 2; skirt.position.y = 0.72; g.add(skirt);
  const ped = new THREE.Mesh(new THREE.LatheGeometry([[0.9, 0], [0.95, 0.06], [0.42, 0.18], [0.32, 0.6], [0.5, 0.72]].map(p => new THREE.Vector2(p[0], p[1])), 40), M.leather); g.add(ped);
  g.userData.seats = [];
  for (let i = 0; i < 8; i++) { const a = Math.PI / 2 + i / 8 * Math.PI * 2; const cx = Math.cos(a) * (W / 2 + 0.95), cz = Math.sin(a) * (D / 2 + 0.85); chair(P, cx, cz, Math.atan2(cx, cz) + Math.PI); g.userData.seats.push([cx, cz]); }
  for (let k = 0; k < 5; k++) card(g, -0.75 + k * 0.37, -0.05, 0, k < 3, 0.98);
  chipStack(P, 0.1, 0.45, 9, 0, 0.98); chipStack(P, 0.38, 0.5, 6, 1, 0.98); chipStack(P, -0.25, 0.5, 4, 3, 0.98);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 24), M.white); btn.position.set(1.2, 1.0, 0.55); g.add(btn);
  { const p2 = stadium(W + 0.62, D + 0.62).getSpacedPoints(120).map(p => new THREE.Vector3(p.x, 0, -p.y)), cups = [];
    for (let i = 0; i < 8; i++) { const a = Math.PI / 2 + i / 8 * Math.PI * 2 + 0.22; cups.push([Math.cos(a) * (W / 2 + 0.38), Math.sin(a) * (D / 2 + 0.36)]); }
    trimAlong(g, p2, true, cups, 0.985, [(W + 1.0) / (W + 0.62), (D + 1.0) / (D + 0.62), 0.66]); }
  hoverRing(g, W / 2 + 2.0, D / 2 + 1.9); lamp(g, 0, 0, 1.5); decal(M.pool, x, z, 9, 6.5, 0.005);
  shadowy(g); return g;
}
// blackjack cloth: the half-moon layout with five betting circles and the payout arcs, like a real table
const BJ_SIDE = [1.6, 0.15];   // the two side bet circles in front of each seat: how far out, how far to each side
function bjFeltTex() {
  const c = new THREE.Color(T.felt);
  return canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, 0, 60, w / 2, 0, w / 1.6); gr.addColorStop(0, '#' + c.clone().offsetHSL(0, 0.02, 0.06).getHexString()); gr.addColorStop(1, '#' + c.clone().offsetHSL(0, 0, -0.1).getHexString());
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.05; g.strokeStyle = '#000'; for (let k = -h; k < w; k += 4) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); } g.globalAlpha = 1; noise(g, w, h, 20000, 0.045);
    const cx = w / 2, cy = 0, gold = 'rgba(233,201,138,';
    const arcText = (txt, r, size, alpha) => { g.save(); g.fillStyle = gold + alpha + ')'; g.font = '700 ' + size + 'px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const n = txt.length, span = Math.min(Math.PI * 0.7, n * size * 0.62 / r); for (let k = 0; k < n; k++) { const a = Math.PI / 2 + span / 2 - (k + 0.5) * span / n; g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a - Math.PI / 2); g.fillText(txt[k], 0, 0); g.restore(); } g.restore(); };
    arcText('BLACKJACK PAYS 3 TO 2', 200, 30, 0.8);
    arcText('DEALER MUST DRAW TO 16 AND STAND ON ALL 17s', 262, 17, 0.55);
    g.strokeStyle = gold + '.5)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 300, 0, Math.PI); g.stroke();
    arcText('INSURANCE PAYS 2 TO 1', 281, 15, 0.6);
    // five betting circles
    for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * Math.PI, r = 420; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      g.strokeStyle = gold + '.8)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 34, 0, Math.PI * 2); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 27, 0, Math.PI * 2); g.stroke();
      [['PAIR', BJ_SIDE[1]], ['21+3', -BJ_SIDE[1]]].forEach(([txt, da]) => { const q = BJ_SIDE[0] / 2.3 * 512, sx = cx + Math.cos(a + da) * q, sy = cy + Math.sin(a + da) * q; g.lineWidth = 2; g.beginPath(); g.arc(sx, sy, 25, 0, Math.PI * 2); g.stroke();
        g.save(); g.translate(sx, sy); g.rotate(a - Math.PI / 2); g.fillStyle = gold + '.85)'; g.font = '800 16px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 1); g.restore(); }); }
  });
}
function bjTable(x, z, info) {
  const g = tableGroup(x, z, info), P = g.userData.P, R0 = 2.3;
  decal(M.contact, x, z, 7, 5);
  const s = new THREE.Shape(); s.absarc(0, 0, R0, 0, Math.PI, false); s.lineTo(R0, 0);
  const fm = M.felt.clone(); fm.map = bjFeltTex();
  const top = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 48 }), fm); fitUV(top.geometry, R0, -R0, R0, 0); top.rotation.x = -Math.PI / 2; top.position.y = 0.92; top.rotation.z = Math.PI; g.add(top);
  const arc = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI; arc.push(new THREE.Vector3(Math.cos(a) * (R0 + 0.1), 0, Math.sin(a) * (R0 + 0.1))); }
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc), 120, 0.16, 14, false), M.leather); rail.position.y = 1.08; g.add(rail);
  const body = new THREE.Mesh(new RoundedBoxGeometry(2 * R0 + 0.3, 0.75, 1.2, 4, 0.08), M.wood); body.position.set(0, 0.42, 0.3); g.add(body);
  const tray = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.08, 0.4, 3, 0.03), M.dark); tray.position.set(0, 1.0, -0.15); g.add(tray);
  for (let k = 0; k < 6; k++) chipStack(P, -0.55 + k * 0.22, -0.15, 8, k, 1.0);
  { const shoe = new THREE.Group(), box = (w, h, d, x, y, z, m) => { const q = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.02), m); q.position.set(x, y, z); shoe.add(q); };   // the shoe: a wooden box, brass trim, the next card peeking out
    box(0.36, 0.26, 0.62, 0, 0.13, 0, M.wood); box(0.38, 0.025, 0.05, 0, 0.262, 0.29, M.gold || M.metal); box(0.38, 0.03, 0.64, 0, 0.015, 0, M.gold || M.metal);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.012, 0.16), new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.7 })); lip.position.set(0, 0.05, 0.36); lip.rotation.x = 0.25; shoe.add(lip);
    shoe.position.set(1.42, 1.05, -0.12); shoe.rotation.y = -0.5; g.add(shoe); }
  g.userData.seats = []; g.userData.dealer = [0, -0.9];
  for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * Math.PI; const cx = Math.cos(a) * (R0 + 0.95), cz = Math.sin(a) * (R0 + 0.95); chair(P, cx, cz, Math.atan2(cx, cz) + Math.PI); g.userData.seats.push([cx, cz]);
    card(g, Math.cos(a) * 1.45 - 0.07, Math.sin(a) * 1.3, a, true, 0.98); card(g, Math.cos(a) * 1.45 + 0.07, Math.sin(a) * 1.3 + 0.04, a + 0.1, true, 0.985); }   // (no decorative chips in the betting circles: real bets go there)
  { const pts = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * (R0 - 0.08), 0, Math.sin(a) * (R0 - 0.08))); }
    trimAlong(g, pts, false, [], 1.02); }
  hoverRing(g, R0 + 1.7, R0 + 1.6); lamp(g, 0, 0.6, 1.4); decal(M.pool, x, z + 0.5, 8, 6, 0.005);
  shadowy(g); return g;
}
function ibTable(x, z, info) {
  const g = tableGroup(x, z, info), P = g.userData.P, R0 = 1.7;
  decal(M.contact, x, z, 6, 6);
  const fm = M.felt.clone(); fm.map = feltTex('IN-BETWEEN');
  const top = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 0.12, 64), fm); top.position.y = 0.96; g.add(top);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.08, 0.16, 14, 80), M.leather); rail.rotation.x = Math.PI / 2; rail.position.y = 1.07; g.add(rail);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(R0 + 0.25, R0 + 0.2, 0.25, 64), M.wood); skirt.position.y = 0.8; g.add(skirt);
  const ped = new THREE.Mesh(new THREE.LatheGeometry([[0.8, 0], [0.85, 0.06], [0.36, 0.18], [0.28, 0.62], [0.45, 0.7]].map(p => new THREE.Vector2(p[0], p[1])), 36), M.leather); g.add(ped);
  g.userData.seats = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 2 + Math.PI / 6; const cx = Math.cos(a) * (R0 + 0.95), cz = Math.sin(a) * (R0 + 0.95); chair(P, cx, cz, Math.atan2(cx, cz) + Math.PI); g.userData.seats.push([cx, cz]); }
  card(g, -0.42, 0, 0, true, 1.02); card(g, 0.42, 0, 0, true, 1.02); card(g, 0, -0.05, 0.15, false, 1.03);
  chipStack(P, 0, 0.62, 12, 5, 1.02); chipStack(P, 0.28, 0.6, 7, 0, 1.02);
  // a brass race around the cloth, a dealer chip rack, cup holders and a light strip under the rail
  const race = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.36, 0.07, 8, 80), M.wood); race.rotation.x = Math.PI / 2; race.position.y = 0.95; race.scale.z = 0.4; g.add(race);
  { const pts = []; for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * (R0 + 0.3), 0, Math.sin(a) * (R0 + 0.3))); }
    const cups = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 2 + Math.PI / 6 + 0.32; cups.push([Math.cos(a) * (R0 + 0.32), Math.sin(a) * (R0 + 0.32)]); }
    trimAlong(g, pts, true, cups, 1.0); }
  const rack = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.07, 0.32, 3, 0.03), M.dark); rack.position.set(0, 1.05, -R0 + 0.35); g.add(rack);
  for (let k = 0; k < 5; k++) chipStack(P, -0.4 + k * 0.2, -R0 + 0.35, 7, k, 1.06);
  hoverRing(g, R0 + 1.6, R0 + 1.6); lamp(g, 0, 0, 1.3); decal(M.pool, x, z, 7, 7, 0.005);
  shadowy(g); return g;
}
function rouletteTable(x, z, info) {
  const g = tableGroup(x, z, info), P = g.userData.P;
  decal(M.contact, x, z, 8, 4.5);
  const body = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.8, 2.6, 4, 0.1), M.wood); body.position.y = 0.5; g.add(body);
  const lay = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(lite ? 1024 : 2048, lite ? 512 : 1024, (gg, w0) => {
    const w = 1024, h = 512, RL = window.FELT_RL, OUTS = { low: '1-18', even: 'EVEN', red: 'RED', black: 'BLACK', odd: 'ODD', high: '19-36', d1: '1st 12', d2: '2nd 12', d3: '3rd 12', c1: '2 TO 1', c2: '2 TO 1', c3: '2 TO 1' }; gg.scale(w0 / w, w0 / w);
    gg.fillStyle = '#' + new THREE.Color(T.felt).getHexString(); gg.fillRect(0, 0, w, h); gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.lineWidth = 2; gg.strokeStyle = 'rgba(255,240,205,.75)';
    for (const c of RL.CELLS) { const t = c.k[0]; if (t === 'm') continue; const n = +c.k.slice(2), mx = c.x + c.w / 2, my = c.y + c.h / 2, call = t === 'c' && c.k.indexOf('call:') === 0 && RL.CALLS[c.k.slice(5)];
      gg.fillStyle = t === 'n' ? (n === 0 ? '#0a8a4a' : RL.RED.includes(n) ? '#b3121f' : '#151515') : c.k === 'red' ? '#b3121f' : c.k === 'black' ? '#151515' : call ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.07)'; gg.fillRect(c.x, c.y, c.w, c.h); gg.strokeRect(c.x, c.y, c.w, c.h);
      gg.fillStyle = call ? '#f2d58c' : '#fff'; gg.font = 'bold ' + (t === 'n' ? 38 : call ? 22 : 30) + 'px Georgia'; gg.fillText(t === 'n' ? n : call ? call.name.toUpperCase() : OUTS[c.k], mx, my - (call ? 9 : 0), c.w - 10); if (call) { gg.font = '600 15px Georgia'; gg.fillText(call.what + ' · ' + call.chips + ' chips', mx, my + 13, c.w - 10); } }
  }) }));
  lay.rotation.x = -Math.PI / 2; lay.position.set(0.85, 0.915, 0); g.add(lay);
  RLW = rouletteWheel3D(g, -1.9, 0);
  g.userData.seats = []; g.userData.dealer = [-1.9, -1.75];
  for (let i = 0; i < 5; i++) { chair(P, -0.6 + i * 0.95, 2.05, Math.PI); g.userData.seats.push([-0.6 + i * 0.95, 2.05]); }
  chipStack(P, 0.2, -1.08, 6, 0, 0.92); chipStack(P, 0.5, -1.1, 4, 3, 0.92); chipStack(P, 0.8, -1.07, 5, 1, 0.92);   // the dealer's float, off the layout
  hoverRing(g, 3.9, 2.6); lamp(g, -0.4, 0, 1.6); decal(M.pool, x, z, 9, 6, 0.005);
  shadowy(g); return g;
}

// ---------- a real roulette wheel: wooden bowl, sloped ball track with diamonds, a spinning rotor with 37 numbered pockets
// and frets, and a ball that rides the track, drops, bounces off the diamonds, hops pocket to pocket and settles on the result ----------
let RLW = null;
const RLW_ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RLW_RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
function rouletteWheel3D(g, cx, cz) {
  const N = 37, step = Math.PI * 2 / N, R_TRACK = 0.875, R_POCKET = 0.63, Y_TRACK = 1.085, Y_POCKET = 1.0;
  const woodDark = new THREE.MeshPhysicalMaterial({ color: 0x3a1f0e, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 });
  const trackM = new THREE.MeshPhysicalMaterial({ color: 0x5a3418, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  // the bowl and its sloped ball track (lathe profiles: [radius, height])
  const lathe = (pts, mat, seg) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg || 72), mat); m.position.set(cx, 0, cz); g.add(m); return m; };
  lathe([[1.06, 0.9], [1.07, 1.1], [1.03, 1.135], [0.97, 1.13], [0.95, 1.12]], woodDark);
  lathe([[0.95, 1.12], [0.9, 1.095], [0.86, 1.08], [0.8, 1.05], [0.775, 1.015], [0.77, 0.99]], trackM);
  // eight brass diamonds (deflectors) on the slope
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.2, d = new THREE.Mesh(new THREE.OctahedronGeometry(0.03), M.gold); d.scale.set(1, 0.45, 2.2); d.position.set(cx + Math.cos(a) * 0.81, 1.062, cz + Math.sin(a) * 0.81); d.rotation.y = -a; g.add(d); }
  // the rotor: the numbered pocket ring, brass frets, a polished cone and the turret, all turning together
  const rotor = new THREE.Group(); rotor.position.set(cx, 0, cz); rotor.userData.dyn = true; g.add(rotor);
  const tex = canvasTex(1024, 1024, (c, w, h) => {
    const cxp = w / 2, cyp = h / 2, ro = w / 2, ri = ro * 0.5 / 0.765;
    c.fillStyle = '#2a170a'; c.fillRect(0, 0, w, h);
    for (let k = 0; k < N; k++) { const a0 = (k - 0.5) * step, a1 = (k + 0.5) * step, n = RLW_ORDER[k];
      c.beginPath(); c.arc(cxp, cyp, ro, a0, a1); c.arc(cxp, cyp, ri, a1, a0, true); c.closePath(); c.fillStyle = n === 0 ? '#0b8a4c' : RLW_RED.includes(n) ? '#b3121f' : '#141414'; c.fill();
      // the number on the outer band, reading outward
      c.save(); c.translate(cxp + Math.cos(k * step) * ro * 0.9, cyp + Math.sin(k * step) * ro * 0.9); c.rotate(k * step + Math.PI / 2); c.fillStyle = '#fff'; c.font = '800 38px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 0, 0); c.restore(); }
    // a gold band between the numbers and the pockets
    c.strokeStyle = '#d9b35a'; c.lineWidth = 5; c.beginPath(); c.arc(cxp, cyp, ro * 0.8, 0, 7); c.stroke(); c.beginPath(); c.arc(cxp, cyp, ri + 2, 0, 7); c.stroke();
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.765, 111, 1), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.1 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = Y_POCKET - 0.01; rotor.add(ring);
  // RingGeometry's uv is planar, so canvas angle a lands at local angle a (atan2(z, x)) once the ring is laid flat
  const fretGeo = mergeGeo5(Array.from({ length: N }, (_, k) => { const a = (k + 0.5) * step; return [new THREE.BoxGeometry(0.13, 0.022, 0.006), new THREE.Matrix4().makeRotationY(-a).setPosition(Math.cos(a) * 0.585, Y_POCKET + 0.01, Math.sin(a) * 0.6)]; }));
  rotor.add(new THREE.Mesh(fretGeo, M.gold));
  const sep = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.006, 6, 111), M.gold); sep.rotation.x = Math.PI / 2; sep.position.y = Y_POCKET + 0.02; rotor.add(sep);
  const cone = new THREE.Mesh(new THREE.LatheGeometry([[0.5, Y_POCKET], [0.46, Y_POCKET + 0.02], [0.3, Y_POCKET + 0.06], [0.14, Y_POCKET + 0.1], [0.06, Y_POCKET + 0.12], [0, Y_POCKET + 0.125]].map(([r, y]) => new THREE.Vector2(r, y)), 64), woodDark); rotor.add(cone);
  const tur = new THREE.Group(); tur.position.y = Y_POCKET + 0.12; rotor.add(tur);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.14, 20), M.gold); knob.position.y = 0.07; tur.add(knob);
  for (let k = 0; k < 4; k++) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 10), M.gold); arm.rotation.z = Math.PI / 2; arm.rotation.y = k * Math.PI / 2; arm.position.y = 0.05; tur.add(arm);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), M.gold); tip.position.set(Math.cos(k * Math.PI / 2) * 0.18, 0.05, -Math.sin(k * Math.PI / 2) * 0.18); tur.add(tip); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xfaf8f2, roughness: 0.15, clearcoat: 1 })); ball.userData.dyn = true; g.add(ball);
  const W = { rotor, ball, ang: 0, w: 0.55, spin: null, rest: null, cx, cz, step, N };
  // where the ball sits when it's resting in pocket k (follows the rotor)
  const place = (beta, r, y) => ball.position.set(cx + Math.cos(beta) * r, y, cz + Math.sin(beta) * r);
  W.rest = { psi: Math.floor(Math.random() * N) * step, track: false }; W.nextAuto = 0;
  let last = 0;
  anim.push(t => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    // the dealer keeps the game going for the guests at the table: a spin every half minute or so when you're not playing it
    if (!W.spin && !rlFocusOn) { if (!W.nextAuto) W.nextAuto = t + 8000 + Math.random() * 20000; else if (t > W.nextAuto) { W.nextAuto = t + 26000 + Math.random() * 22000; W.spinTo(RLW_ORDER[Math.floor(Math.random() * N)], 7000); } }
    const S = W.spin;
    if (S) { const u = Math.min(1, (t - S.t0) / S.dur); W.w = 0.9 + (S.w0 - 0.9) * Math.pow(1 - u, 1.4); }
    else W.w += (0.55 - W.w) * Math.min(1, dt * 0.5);
    W.ang += W.w * dt; rotor.rotation.y = W.ang;
    if (S) {
      const u = Math.min(1, (t - S.t0) / S.dur), f = Math.pow(1 - u, 2.6);
      let psi = S.psiT - S.K * f, r = R_TRACK, y = Y_TRACK + 0.022;
      if (u > 0.55) { const k = Math.min(1, (u - 0.55) / 0.13), e = k * k * (3 - 2 * k); r = R_TRACK + (R_POCKET - R_TRACK) * e; y = Y_TRACK + 0.022 + (Y_POCKET + 0.022 - Y_TRACK - 0.022) * e;
        if (u > 0.58 && u < 0.64) y += Math.sin((u - 0.58) / 0.06 * Math.PI) * 0.06; }                 // clips a diamond and pops up
      if (u > 0.68) { const k = (u - 0.68) / 0.32, dec = Math.exp(-k * 4.5); psi += S.hop * step * 1.6 * dec * Math.sin(k * Math.PI * 5); y += Math.abs(Math.sin(k * Math.PI * 5)) * 0.045 * dec; }   // rattles pocket to pocket
      place(psi - W.ang, r, y);
      if (!S.ticked && u > 0.68) { S.ticked = true; if (typeof window.__rlTick === 'function') window.__rlTick(); }
      if (u >= 1) { W.spin = null; W.rest = { psi: S.psiT, track: false }; S.done && S.done(); }
    } else if (W.rest.track) { W.rest.psi += (2.4 + W.w) * dt; place(W.rest.psi - W.ang, R_TRACK, Y_TRACK + 0.022); }
    else place(W.rest.psi - W.ang, R_POCKET, Y_POCKET + 0.022);
  });
  W.spinTo = (n, ms) => new Promise(res => { const k = RLW_ORDER.indexOf(n); if (k < 0) return res();
    W.spin = { t0: performance.now(), dur: ms || 7000, w0: 3.0, psiT: k * step, K: Math.PI * 2 * (9 + Math.floor(Math.random() * 3)) + Math.random() * 0.5, hop: Math.random() < 0.5 ? 1 : -1, done: res };
    needs = true; });
  return W;
}
function rlWorld(lx, ly, lz) { const o = picks.find(p => p.userData.kind === 'table' && p.userData.game === 'roulette'); return o ? new THREE.Vector3(lx, ly, lz).applyMatrix4(o.userData.P) : null; }
// sit the camera at the roulette table, looking down over the wheel and the layout (the betting panel docks on the right)
let rlFocusOn = false, rlMine = [];
function rlFocus(on) {
  if (!cam || !RLW) return false; on = !!on;
  if (!on) { rlMine.forEach(q => { if (q.by === 'me') q.by = null; }); rlMine = []; if (rlFocusOn) { rlFocusOn = false; tbClose(); focusTags(false); focusView(null); goHome(); } return true; }
  rlFocusOn = true; focusTags(true); if (roam) endRoam(); treeFocus(false); camHeld = true;
  // standing over the rail, a little back and high: the whole wheel on the left, the whole layout beside it, your
  // chips along the near edge. The picture is centred in the space left of the bet panel, and your own character
  // (and anyone standing between you and the table) steps out of the shot.
  // a narrow window pulls the camera back until the wheel, the last column and the SPIN plate all fit beside the panel
  const ww = innerWidth, wh = innerHeight, free = ww < 700 ? 0 : (ww - (document.querySelector('.modal .cpdock:not(.slim)') ? Math.min(330, ww * 0.34) : Math.min(320, Math.max(ww * 0.3, 250))) - 12) / wh, far = free ? Math.max(1, Math.min(1.45, 1.62 / free)) : 1.14;
  const lens = free ? Math.min(70, Math.atan(Math.tan(23 * Math.PI / 180) * Math.max(1, 1.4 / free / far)) * 360 / Math.PI) : 46;   // as far back as it goes and still too narrow: a wider lens
  const p = rlWorld(-0.3, 0.9 + 3.85 * far, 0.15 + 3.15 * far), l = rlWorld(-0.12, 0.9, 0.15); if (!p) return false;
  focusView(p, [rlWorld(-1.9, 1, 0), rlWorld(-2.6, 1, 0.4), rlWorld(0.85, 1, 0), rlWorld(0.5, 1, 1.1), rlWorld(2.4, 1, 0), rlWorld(2.4, 1, 1.0)]);
  camAnim = { t0: performance.now(), dur: 1000, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: lens, done: null };
  // keep the three chairs right in front of the camera for you: a guest sitting there would block the view
  if (typeof C5 !== 'undefined' && C5) { const me0 = rlWorld(-0.2, 0, 2.05); C5.acts.filter(q => q.kind === 'chair' && q.o && q.o.userData.game === 'roulette').sort((u, v) => Math.hypot(u.x - me0.x, u.z - me0.z) - Math.hypot(v.x - me0.x, v.z - me0.z)).slice(0, 3).forEach(q => { const gst = q.by && q.by !== 'me' ? q.by : null; q.by = 'me'; rlMine.push(q); if (gst) { gst.act = null; gst.wait = 0; gst.x += 1.2; } }); }
  if (typeof crowd5FillTable === 'function') crowd5FillTable('roulette', 3);
  return true;
}
// table name tags float over the floor; hide them while you're sat at a game so they don't hang over the view
function focusTags(on) { if (liveGroup) liveGroup.visible = !on && !bd; needs = true; }
// While you play roulette, craps or slots from the rail the camera stands where your character is, so your character
// (and its name tag) would sit right in front of the game. Hide it, hide anyone else standing in the shot, and keep the
// picture centred in the space left of the docked bet panel. focusView(null) puts everything back.
let FV = null;
function focusView(camP, targets) {
  if (!camP) { if (FV) { FV = null; if (me) me.visible = !bd; if (meTag) meTag.visible = !bd; applyInset(); } needs = true; return; }
  FV = { p: camP.clone(), t: (targets || []).filter(Boolean).map(v => v.clone()) };
  if (me) me.visible = false; if (meTag) meTag.visible = false; applyInset(); needs = true;
  // the bet panel renders right after this call: centre the picture once it's there
  setTimeout(() => { if (FV) { applyInset(); needs = true; } }, 60); setTimeout(() => { if (FV) { applyInset(); needs = true; } }, 450);
}
// is a point on the floor between the focus camera and what it looks at?
function fvBlocks(x, z) {
  if (!FV) return false;
  for (const t of FV.t) { const ax = FV.p.x, az = FV.p.z, bx = t.x - ax, bz = t.z - az, L = bx * bx + bz * bz || 1, u = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / L)), dx = x - (ax + bx * u), dz = z - (az + bz * u); if (dx * dx + dz * dz < 1.0) return true; }
  return false;
}
// the docked panel on the right takes this many pixels; the 3D picture is centred in what's left
function fvInset(w) { const el = document.querySelector((wheelFocusOn ? '#czSheet.on, ' : '') + '.modal.m-roulette .box, .modal.m-craps .box, #czSheet.on:has(.thdock), .modal:has(.cpdock) .box, .modal.m-slots:has(.rl3d) .box, #chUI.on .chdock'); if (!el || w < 700) return 0; const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.left > w * 0.45)) return 0;
  // on a wide screen the game stays nearer the middle: it only moves as far to the left as the panel needs (a game is about as wide as the screen is high)
  const all = Math.round(w - r.left); return el.closest('.m-roulette, .m-craps') ? all : Math.max(0, Math.min(all, Math.round(w - 2 * (r.left - 10 - 0.62 * innerHeight)))); }
// Slots: the camera sits you down at the machine you walked up to; your spin lands on the real 3D reels.
let SLF = null;
const SL_K = { S: [1], H: [3], D: [6], C: [4], B: [2, 7], '7': [0, 5] };
function slotFocus(ud) {
  if (!cam) return false;
  if (!ud) { if (SLF) { SLF.g.userData.slot3d.hold(SLF.i, false); SLF = null; focusTags(false); focusView(null); goHome(); } return true; }
  const g = picks.find(p => p.userData === ud && p.userData.slot3d) || picks.find(p => p.userData.slot3d && p.userData.game === 'slots'); if (!g) return false;
  const S3 = g.userData.slot3d, from = (me && me.visible ? me.position : cam.position);
  let best = 0, bd2 = 1e9; for (let i = 0; i < S3.n; i++) { const w = g.localToWorld(new THREE.Vector3(S3.x0 + i * 1.45, 0, 0)), d = w.distanceToSquared(from); if (d < bd2) { bd2 = d; best = i; } }
  if (SLF && SLF.g !== g) SLF.g.userData.slot3d.hold(SLF.i, false);
  SLF = { g, i: best }; S3.hold(best, true); focusTags(true);
  const mx = S3.x0 + best * 1.45, p = g.localToWorld(new THREE.Vector3(mx, 3.02, 1.95)), l = g.localToWorld(new THREE.Vector3(mx, 1.4, 0.35));
  if (roam) endRoam(); treeFocus(false); camHeld = true; focusView(p, [l]);
  camAnim = { t0: performance.now(), dur: 900, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: 60, done: null };
  return true;
}
// your chips at a slot machine: a felt tray slides out under the button deck, with a BET box and your stacks either side
const SL_TRAY = { cells: [{ key: 'bet', x0: -0.19, x1: 0.19, z0: 0.56, z1: 0.99, cx: 0, cz: 0.78 }], y: 1.122, cap: 3, dealer: [0, 1.36, 0.42],
  tray: { w: 1.36, z0: 0.5, z1: 1.05, y: 1.12, spots: [['bet', 'BET']] }, acts: null,
  home: { y: 1.122, at: i => { const s = [[-0.55, 0.92], [-0.33, 0.92], [0.33, 0.92], [0.55, 0.92], [-0.44, 0.67], [0.44, 0.67]][i % 6]; return { x: s[0], z: s[1] }; } } };
function slotChips3D(cb) {
  if (!SLF || typeof cpTray !== 'function') return false;
  const D = SL_TRAY, S3 = SLF.g.userData.slot3d, P = SLF.g.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(S3.x0 + SLF.i * 1.45, 0, 0)); if (!D.acts) D.acts = cpLedge(1.05, 1.12);
  if (!tbOpen('slots', cb, { obj: { userData: { P } }, y: D.y, cap: D.cap, dealer: new THREE.Vector3(...D.dealer), cells: D.cells, home: D.home, acts: D.acts })) return false;
  const t = cpTray('slots', D); t.position.setFromMatrixPosition(P); t.quaternion.setFromRotationMatrix(P); TB.g.add(t); return true;
}
function slotWin3D(mult) { if (!SLF) return; const TH = SLF.g.userData.slotTH; if (TH && mult > 1) { TH.hot = performance.now() + Math.min(6000, 1500 + mult * 40); needs = true; } }
function slotThemeOf(ud) { const g = (SLF && SLF.g) || (ud && picks.find(p => p.userData === ud)); return g && g.userData.slotTH ? g.userData.slotTH.key : (SLOT_THEMES[0] || {}).key; }
function slotSpin3D(reels) {
  return new Promise(res => {
    if (!SLF) return res(false);
    const ks = reels.map(x => { const o = SL_K[x] || [1]; return o[Math.floor(Math.random() * o.length)]; });
    SLF.g.userData.slot3d.pull(SLF.i); SLF.g.userData.slot3d.spin(SLF.i, ks, () => res(true)); needs = true;
  });
}
// Craps at the rail: the camera leans over the near half of the real layout, your chips sit along the front edge and
// you drag them onto the printed boxes (2048x920 canvas on a 5.9 x 2.8 floor).
function crWorld(lx, ly, lz) { const o = picks.find(p => p.userData.kind === 'table' && p.userData.game === 'craps'); return o ? new THREE.Vector3(lx, ly, lz).applyMatrix4(o.userData.P) : null; }
let crFocusOn = false;
// the chips lying on the cloth as scenery would look like somebody's bets while you play: they come off, and go back when you leave
function crScene(on) { tableChips(picks.find(p => p.userData.kind === 'table' && p.userData.game === 'craps'), on); }
// how wide the lens must be to get these points (world places) into the part of the screen the side panel leaves free
function lensFit6(p, l, pts, fov, max) {
  const w = innerWidth, free = (w - (w < 700 ? 0 : Math.min(330, w * 0.36) + 14)) / innerHeight, f = l.clone().sub(p).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(); let k = 0;
  for (const q of pts) { const v = q.clone().sub(p); if (isFinite(v.x + v.z)) k = Math.max(k, Math.abs(v.dot(r)) / Math.max(0.5, v.dot(f))); } return Math.max(fov, Math.min(max, Math.atan(k / 0.96 / free) * 360 / Math.PI));
}
const CR_EDGE6 = [[-0.42, 1.3], [2.9, 1.3], [-0.42, -1.2], [2.9, -1.2]];   // the corners of the betting half of the craps layout
function crFocus(on) {
  if (!cam) return false; on = !!on;
  if (!on) { if (crFocusOn) { crFocusOn = false; crScene(true); tbClose(); focusTags(false); focusView(null); goHome(); } return true; }
  const up = innerHeight > innerWidth && innerWidth < 700, mx = up ? 1.2 : 1.25, p = up ? crWorld(mx, 5.5, 2.95) : crWorld(mx, 4.95, 2.75), l = crWorld(mx, 0.8, up ? 0.05 : 0.02);   // an upright phone is narrow: aim at the betting half
  if (!p) return false;
  crFocusOn = true; crScene(false); focusTags(true); if (roam) endRoam(); treeFocus(false); camHeld = true;
  focusView(p, [crWorld(0.5, 1, 0), crWorld(1.9, 1, 0), crWorld(3.3, 1, 0)]);
  const lens = up ? 50 : lensFit6(p, l, CR_EDGE6.map(q => crWorld(q[0], 1, q[1])), up ? 50 : 42, 78);
  camAnim = { t0: performance.now(), dur: 1000, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: lens, done: null };
  if (typeof crowd5FillTable === 'function') crowd5FillTable('craps', 3);
  return true;
}
function crChips3D(cb) {
  const o = picks.find(p => p.userData.kind === 'table' && p.userData.game === 'craps'); if (!o) return false;
  const X = px => -2.95 + px / 2048 * 5.9, Z = py => -1.4 + py / 920 * 2.8, cells = [];
  const cell = (key, px0, py0, pw, ph) => cells.push({ key, x0: X(px0), x1: X(px0 + pw), z0: Z(py0), z1: Z(py0 + ph), cx: X(px0 + pw / 2), cz: Z(py0 + ph / 2) });
  const h0 = 2048 - 36 - 828;   // the near (right) half of the layout
  [5, 6, 8, 9].forEach((n, i) => cell('place' + n, h0 + 138 + i * 138, 40, 138, 170));
  ['4', '10'].forEach((n, i) => { cell('buy' + n, h0 + i * 690, 40, 138, 84); cell('lay' + n, h0 + i * 690, 126, 138, 84); });
  ['yo', 'horn', 'ce'].forEach((k, i) => cell(k, h0 + i * 276, 220, 276, 114));
  cell('come', h0, 344, 828, 96); cell('field', h0, 450, 828, 118); cell('dont', h0, 578, 828, 84); cell('pass', h0, 672, 828, 122); cell('podds', h0, 804, 410, 78); cell('dodds', h0 + 418, 804, 410, 78);
  [4, 5, 6, 8, 9, 10].forEach((n, i) => cell('come' + n, h0 + i * 138, 4, 138, 34));   // where a come bet waits, at the top of its number
  const cx = 900, cw = 248;
  cell('any7', cx + 14, 74, cw - 28, 130); cell('craps', cx + 14, 640, cw - 28, 200);
  ['hard6', 'hard10', 'hard8', 'hard4'].forEach((k, i) => cell(k, cx + 20 + (i % 2) * (cw / 2 - 14), 230 + Math.floor(i / 2) * 190, cw / 2 - 26, 170));
  return tbOpen('craps', cb, { obj: o, y: 0.925, dealer: new THREE.Vector3(0, 0.95, -0.9), cells, home: { x: 0.36, z: 1.54, y: 1.31, dx: 0.3 }, acts: i => ({ x: i ? -0.16 : 2.32, z: 1.56, y: 1.3, w: i ? 0.5 : 0.6, d: 0.24 }) });   // stacks sit on the padded rail, in the chip groove
}
// blackjack in the seated view: your table stack in front of you, drag chips into your betting circle
function bjChips3D(cb) {
  if (!bd || !bd.table || !bdMySeat || bd.table.userData.game !== 'blackjack') return false;
  const t = bd.table, Pi = t.userData.P.clone().invert(), my = bdMySeat.clone().applyMatrix4(Pi), a = Math.atan2(my.z, my.x);
  const cell = (key, R0, da, r) => { const cx = Math.cos(a + da) * R0, cz = Math.sin(a + da) * R0; return { key, x0: cx - r, x1: cx + r, z0: cz - r, z1: cz + r, cx, cz }; }, side = Math.cos(a), ux = Math.sin(a), uz = -Math.cos(a);
  const ok = tbOpen('blackjack', cb, { obj: t, y: 1.052, dealer: new THREE.Vector3(0, 1.0, -0.6),
    cells: [cell('bet', 1.887, 0, 0.2), cell('pp', BJ_SIDE[0], BJ_SIDE[1], 0.13), cell('p3', BJ_SIDE[0], -BJ_SIDE[1], 0.13), cell('ins', 0.84, 0, 0.12)],
    acts: (i, n, q) => { const k = (q && q.side) || 1, r = 1.64 - ((q && q.row) || 0) * 0.2, t = k * 0.63; return { x: side * r + ux * t, z: Math.sin(a) * r + uz * t, w: 0.44, d: 0.17 }; },
    home: { at: (i, n) => { const b = a + (i % 2 ? 1 : -1) * (0.19 + Math.floor(i / 2) * 0.115); return { x: Math.cos(b) * 2.06, z: Math.sin(b) * 2.06 }; } }, cap: 7 });
  return ok;
}
// the chips on the cloth that aren't yours: every other player's bet, and the dealer's rack. list: [{ x, z, n }]
function bjBets3D(list) {
  if (!TB.on || TB.game !== 'blackjack') return false; const sig = JSON.stringify(list); if (TB.oth && TB.oth.parent === TB.g && TB.oth.userData.sig === sig) return true;
  if (TB.oth && TB.oth.parent) TB.oth.parent.remove(TB.oth);
  const g = TB.oth = new THREE.Group(), put = (v, x, y, z, h) => { const m = tbChip(v); m.scale.y = h || 1; m.position.set(x, y, z); m.rotation.y = tbJit(v, y * 100, x) * 6; g.add(m); }; g.userData.sig = sig; g.applyMatrix4(TB.P);
  [10, 25, 100, 500, 1000, 5000].forEach((v, i) => { for (let k = 0; k < 4; k++) put(v, -0.55 + i * 0.22, 1.057 + k * TB_H, -0.15); });
  for (const q of list) tbSplit(q.n, 8).forEach((v, k) => put(v, q.x + (tbJit(v, k, 5) - 0.5) * 0.01, 1.069 + k * TB_H, q.z));
  TB.g.add(g); needs = true; return true;
}
// blackjack's cards come out of the shoe
function bjCards3D(list) {
  const ok = list && bd && bd.table && bd.table.userData.game === 'blackjack';
  if (!ok) { if (PKC.cp && PKC.cp.bj) { PKC.cp = null; pkCards(null); } return false; }
  return pkCards(list, { t: bd.table, y: 1.058, from: [1.3, 0.12], bj: true });
}
// Hold'em: your stack sits along the rail in front of you; push chips over the betting line to set your bet or raise.
// Chips you commit slide into the pot when the action is made.
// Hold'em cards on the real felt: dealt from the dealer's spot, sliding to each seat and onto the board, flipping over
// when they're turned up. ui.js sends the full list every render (id, card, table-local spot, face up or down).
const PKC = { g: null, t: null, map: new Map(), animRef: null };
const PKC_SU = { s: '♠', h: '♥', d: '♦', c: '♣' }, PKC_RK = { 14: 'A', 13: 'K', 12: 'Q', 11: 'J' };
function pkcMesh(c) {
  if (!M.cardBody) card(new THREE.Group(), 0, 0, 0, false);   // builds the shared card body, faces atlas and materials
  if (c && c.r === 0) {   // Pai Gow's joker
    if (!M.jokerMat) M.jokerMat = new THREE.MeshStandardMaterial({ roughness: 0.8, color: lite ? 0xffffff : 0xb0b0b0, map: canvasTex(256, 360, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#6a2aa0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 150px Georgia'; g.fillText('\u2605', w / 2, h * 0.45); g.font = '800 46px Georgia'; g.fillText('JOKER', w / 2, h * 0.78); }) });
    const m = new THREE.Mesh(M.cardBody, M.cardBack), f = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.33), M.jokerMat); f.rotation.x = -Math.PI / 2; f.position.y = 0.0038; m.add(f); return m; }
  const key = c ? (PKC_RK[c.r] || String(c.r)) + PKC_SU[c.s] : 'A♠';
  const m = new THREE.Mesh(M.cardBody, M.cardBack); m.add(new THREE.Mesh(M.cardTops[M.cardTopIx.get(key) || 0], M.cardFaceMat)); return m;
}
function pkCards(list, cp) {   // cp: the dealer table you're sitting at ({ t, y, from: [x, z] }); without it, the Hold'em table
  if (!list && !cp && PKC.cp) return false;   // the poker screen clearing its cards leaves a dealer table's alone
  if (!list || !(cp ? cp.t : bd && bd.table)) { PKC.cp = null; if (PKC.g) { scene.remove(PKC.g); PKC.g = null; PKC.map.clear(); needs = true; } return false; }
  const t = cp ? cp.t : bd.table; PKC.cp = cp || null; PKC.y = cp ? cp.y : 1.058; PKC.muck = cp ? cp.from : [0, -0.6];
  if (PKC.t !== t || !PKC.g) { if (PKC.g) scene.remove(PKC.g); PKC.map.clear(); PKC.t = t; PKC.g = new THREE.Group(); PKC.g.userData.dyn = true; PKC.g.matrixAutoUpdate = false; PKC.g.matrix.copy(t.userData.P); scene.add(PKC.g); }
  if (PKC.animRef !== anim) { PKC.animRef = anim; anim.push(pkcTick); }
  const now = performance.now(), seen = new Set(), Y = PKC.y;
  for (const q of list) {
    seen.add(q.id); let e = PKC.map.get(q.id), turned = null;
    if (e && q.c && !e.c) { PKC.g.remove(e.m); PKC.map.delete(q.id); turned = e; e = null; }   // the card's face became known: swap in the real one
    if (!e) {
      const m = pkcMesh(q.c); m.scale.setScalar(q.s || 1); PKC.g.add(m);
      e = { m, c: q.c, up: false, x: q.x, z: q.z, ry: q.ry || 0, t0: now + (q.d || 0), fx: cp ? cp.from[0] : 0, fz: cp ? cp.from[1] : -1.0, dealt: !q.deal };
      if (turned) { e.t0 = Math.min(turned.t0, now); e.dealt = now - e.t0 > 450; if (cp && q.d) e.flipD = q.d; }   // it was lying there face down: turn it over where it is
      else if (!q.deal) { e.t0 = now - 1000; e.up = !!q.up; }
      m.position.set(e.dealt ? q.x : e.fx, Y + (e.dealt ? 0 : 0.12), e.dealt ? q.z : e.fz); m.rotation.set(0, e.ry, e.up ? 0 : Math.PI); m.visible = e.dealt || now >= e.t0;
      e.flip0 = e.up ? -1 : 0; PKC.map.set(q.id, e);
    }
    e.x = q.x; e.z = q.z; e.ry = q.ry || 0; e.dy = q.y || 0;
    if (!!q.up !== e.up) { e.up = !!q.up; e.flipT = Math.max(now, e.t0 + 460) + (e.flipD || 0); e.flipD = 0; }
  }
  for (const [id, e] of PKC.map) if (!seen.has(id) && !e.gone) { e.gone = now; }   // folded or swept: slide to the muck and fade
  needs = true;  return true;
}
function pkcTick(t) {
  if (!PKC.g) return; let busy = false;
  for (const [id, e] of PKC.map) {
    const m = e.m, Y = PKC.y + (e.dy || 0);
    if (e.gone) { const u = Math.min(1, (t - e.gone) / 420); m.position.x += (PKC.muck[0] - m.position.x) * u * 0.3; m.position.z += (PKC.muck[1] - m.position.z) * u * 0.3; m.position.y = Y + 0.03; if (u >= 1) { PKC.g.remove(m); PKC.map.delete(id); } busy = true; continue; }
    if (t < e.t0) { m.visible = false; busy = true; continue; } m.visible = true;
    const u = Math.min(1, (t - e.t0) / 450), k = 1 - Math.pow(1 - u, 3);
    m.position.x = e.fx + (e.x - e.fx) * k; m.position.z = e.fz + (e.z - e.fz) * k; m.position.y = Y + Math.sin(u * Math.PI) * 0.12;
    let rz = e.up ? 0 : Math.PI;
    if (e.flipT) { const f = Math.min(1, (t - e.flipT) / 380); if (f >= 0) { rz = e.up ? Math.PI * (1 - f) : Math.PI * f; m.position.y += Math.sin(Math.max(0, f) * Math.PI) * 0.09; if (f >= 1) e.flipT = 0; } else rz = e.up ? Math.PI : 0; busy = true; }
    m.rotation.set(0, e.ry * k + (e.ry0 || 0) * (1 - k), rz);
    if (u < 1) busy = true; else { e.fx = e.x; e.fz = e.z; }
  }
  if (busy) needs = true;
}
function pokerChips3D(cb) {
  if (!bd || !bd.table || !bdMySeat || bd.table.userData.game !== 'poker') return false;
  const t = bd.table, Pi = t.userData.P.clone().invert(), my = bdMySeat.clone().applyMatrix4(Pi), a = Math.atan2(my.z / 2.1, my.x / 3.25);
  const cx = Math.cos(a) * 1.05, cz = Math.sin(a) * 0.36, hw = 0.4, hd = 0.17;
  return tbOpen('poker', cb, { obj: t, y: 1.052, dealer: new THREE.Vector3(0, 1.0, 0.15),
    cells: [{ key: 'bet', x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, cx, cz }],
    acts: (i, n, q) => ({ x: ((q && q.side) || 1) * 1.0, z: 0.43 - ((q && q.row) || 0) * 0.22, w: 0.54, d: 0.19 }),
    home: { at: (i, n) => { const b = a + (i % 2 ? 1 : -1) * ((cb.cards > 2 ? 0.4 : 0.3) + Math.floor(i / 2) * 0.12); return { x: Math.cos(b) * 2.0, z: Math.sin(b) * 1.0 }; } } });
}
// Hold'em's cloth: everyone's bets in real chips with the amount beside them, the pot in front of the dealer, and the dealer button
// d: { bets: [{ x, z, n, all }], pot, pile, word, btn: { x, z } } or null
const PKM = { g: null, sig: '' };
function pkCloth(d) {
  const t = d && TB.on && TB.game === 'poker' && bd && bd.table; if (!t) { feltMarks(PKM, null); return false; }
  const sig = JSON.stringify(d);
  if (!(TB.oth && TB.oth.parent === TB.g && TB.oth.userData.sig === sig)) {
    if (TB.oth && TB.oth.parent) TB.oth.parent.remove(TB.oth);
    const g = TB.oth = new THREE.Group(), pile = (n, x, z, max) => (n < 10 ? [5] : tbSplit(n, max)).forEach((v, k) => { const m = tbChip(v), q = Math.floor(k / 6); m.position.set(x - q * 0.2 + (tbJit(v, k, 5) - 0.5) * 0.012, 1.058 + (k % 6) * TB_H, z); m.rotation.y = tbJit(v, k, x) * 6; g.add(m); });
    g.userData.sig = sig; g.applyMatrix4(TB.P); for (const q of d.bets) pile(q.n, q.x, q.z, 6); if (d.pile) pile(d.pile, -0.62, -0.72, 18);
    if (d.btn) { const m = new THREE.Mesh(pkCloth.shape || (pkCloth.shape = new THREE.CylinderGeometry(0.075, 0.075, 0.026, 28)), pkCloth.mat || (pkCloth.mat = [new THREE.MeshStandardMaterial({ color: 0xf6f1e4, roughness: 0.4 }), new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, x => { x.fillStyle = '#f6f1e4'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#15110c'; x.font = '900 84px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('D', 64, 70); }) }), new THREE.MeshBasicMaterial({ color: 0xf6f1e4 })])); m.position.set(d.btn.x, 1.07, d.btn.z); m.rotation.y = Math.PI / 2; g.add(m); }
    TB.g.add(g);
  }
  feltMarks(PKM, t, sig, mark => {
    if (d.pot > 0) mark(0.84, 0.218, 0, -0.6, 0, 1.056, feltSign(d.word, d.pot));
    for (const [x, z, ry, k] of d.hl || []) mark(0.23 * k + 0.07, 0.33 * k + 0.07, x, z, ry, 1.0555, (c, W, H) => { c.fillStyle = '#ffcf4d'; c.beginPath(); c.roundRect(0, 0, W, H, 50); c.fill(); });
    for (const q of d.bets) mark(0.36, 0.1, q.x, q.z + 0.17, 0, 1.056, (x, W, H) => { x.fillStyle = 'rgba(6,26,24,.9)'; x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 50); x.fill(); x.fillStyle = q.all ? '#ff9a7a' : '#ffe9b8'; x.font = '800 92px Inter, Arial'; x.fillText((q.all ? 'ALL IN ' : '') + Number(q.n).toLocaleString('en-US'), W / 2, H * 0.55, W - 50); });
  });
  needs = true; return true;
}
// words and frames lying on a table's cloth: redrawn only when they change. mark(width, depth, x, z, turn, height, draw)
function feltMarks(S, t, sig, fn) {
  if (t && S.g && S.t === t && S.sig === sig) return;
  if (S.g) { scene.remove(S.g); S.g.traverse(o => { if (o.isMesh) { o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); } }); S.g = null; S.sig = ''; needs = true; }
  if (!t) return; S.sig = sig; S.t = t; const g = S.g = new THREE.Group(); g.userData.dyn = true; g.matrixAutoUpdate = false; g.matrix.copy(t.userData.P); scene.add(g);
  fn((w, h, px, pz, ry, y, draw) => { const W = 512, H = Math.round(512 * h / w), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(W, H, x => { x.clearRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; draw(x, W, H); }), transparent: true, depthWrite: false, toneMapped: false })); m.rotation.set(-Math.PI / 2, ry, 0, 'YXZ'); m.position.set(px, y, pz); m.renderOrder = 2; g.add(m); });
  needs = true;
}
const feltSign = (word, n) => (x, W, H) => { x.fillStyle = 'rgba(6,26,24,.94)'; x.beginPath(); x.roundRect(46, 2, W - 92, H - 4, 40); x.fill(); x.strokeStyle = '#d9b35a'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#ffd77a'; x.font = '700 36px Cinzel, Georgia'; x.fillText(word, W / 2, H * 0.29, W - 130); x.font = '900 72px Cinzel, Georgia'; x.fillText(Number(n).toLocaleString('en-US'), W / 2, H * 0.66, W - 130); };
// In-Between: your chips sit by the rail; push chips toward the cards to size your bet.
function ibChips3D(cb) {
  if (!bd || !bd.table || !bdMySeat || bd.table.userData.game !== 'inbetween') return false;
  const t = bd.table, Pi = t.userData.P.clone().invert(), my = bdMySeat.clone().applyMatrix4(Pi), a = Math.atan2(my.z, my.x);
  const cx = Math.cos(a) * 0.95, cz = Math.sin(a) * 0.95, r = 0.24, ux = Math.sin(a), uz = -Math.cos(a);
  return tbOpen('inbetween', cb, { obj: t, y: 1.022, dealer: new THREE.Vector3(0, 1.0, -0.9),
    cells: [{ key: 'bet', x0: cx - r, x1: cx + r, z0: cz - r, z1: cz + r, cx, cz }],
    acts: (i, n, q) => { const k = (q && q.side) || 1, R0 = 0.84 - ((q && q.row) || 0) * 0.21, v = k * 0.66; return { x: Math.cos(a) * R0 + ux * v, z: Math.sin(a) * R0 + uz * v, w: 0.46, d: 0.18, ry: Math.PI / 2 - a }; },
    home: { at: (i, n) => { const b = a + (i % 2 ? 1 : -1) * (0.17 + Math.floor(i / 2) * 0.13); return { x: Math.cos(b) * 1.42, z: Math.sin(b) * 1.42 }; } } });
}
// In-Between's cards on the cloth, turned toward your chair: the two posts, the card between them, the gap and the jackpot in gold
const IBG = { g: null, sig: '' };
function ibCards3D(d) {   // d: { id, lo, hi, mid, gap, jackpot, out } or null
  const t = d && bd && bd.table && bd.table.userData.game === 'inbetween' ? bd.table : null;
  if (!t) { feltMarks(IBG, null); if (PKC.cp && PKC.cp.ib) { PKC.cp = null; pkCards(null); } return false; }
  const my = (bdMySeat || cam.position).clone().applyMatrix4(t.userData.P.clone().invert()), a = Math.atan2(my.z, my.x), ca = Math.cos(a), sa = Math.sin(a), ry = Math.PI / 2 - a, at = (v, o) => ({ x: sa * v + ca * o, z: -ca * v + sa * o });
  const L = [], put = (k, c, v, w) => { if (c) L.push({ id: d.id + k, c, ...at(v, 0.12), ry, up: true, s: 1.9, deal: true, d: w, y: 0.004 }); };
  put('lo', d.lo, -0.56, 0); put('hi', d.hi, 0.56, 220); put('mid', d.mid, 0, 0);
  pkCards(L, { t, y: 1.03, from: [-ca * 1.2, -sa * 1.2], ib: true });
  const sig = [d.mid ? '' : d.gap, d.jackpot, d.out, a.toFixed(2)].join('|');
  const m0 = at(0, 0.12), j0 = at(0, -0.62);
  feltMarks(IBG, t, sig, mark => {
    mark(0.5, 0.7, m0.x, m0.z, ry, 1.026, (x, W, H) => { const col = d.out === 'win' || d.out === 'jackpot' ? '#4dee96' : d.out === 'lose' || d.out === 'post' ? '#ff7a68' : '#ffd77a'; x.strokeStyle = col; x.lineWidth = 12; x.fillStyle = 'rgba(6,26,24,.94)'; x.beginPath(); x.roundRect(14, 14, W - 28, H - 28, 44); x.fill(); x.stroke();
      if (!d.mid && d.gap != null) { x.fillStyle = '#ffe2a0'; if (d.gap > 0) { x.font = '700 92px Cinzel, Georgia'; x.fillText('GAP', W / 2, H * 0.3); x.font = '900 250px Cinzel, Georgia'; x.fillText(d.gap, W / 2, H * 0.6); } else { x.font = '900 120px Cinzel, Georgia'; x.fillText('NO', W / 2, H * 0.4); x.fillText('GAP', W / 2, H * 0.6); } } });
    if (d.jackpot > 0) mark(1.15, 0.3, j0.x, j0.z, ry, 1.026, feltSign('JACKPOT', d.jackpot));
  });
  needs = true; return true;
}
function rlSpin3D(n, ms) { return RLW ? RLW.spinTo(n, ms) : Promise.resolve(); }
function rrShape(W, D, r) { const s = new THREE.Shape(), x = -W / 2, y = -D / 2; s.moveTo(x + r, y); s.lineTo(x + W - r, y); s.quadraticCurveTo(x + W, y, x + W, y + r); s.lineTo(x + W, y + D - r); s.quadraticCurveTo(x + W, y + D, x + W - r, y + D); s.lineTo(x + r, y + D); s.quadraticCurveTo(x, y + D, x, y + D - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function crapsLayoutTex() {
  return canvasTex(2048, 920, (g, w, h) => {
    g.fillStyle = '#' + new THREE.Color(T.felt).getHexString(); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5; g.textAlign = 'center'; g.textBaseline = 'middle';
    const box = (x, y, bw, bh, txt, font, col) => { g.strokeRect(x, y, bw, bh); if (txt) { g.fillStyle = col || '#fff'; g.font = font || 'bold 44px Georgia'; g.fillText(txt, x + bw / 2, y + bh / 2); } };
    const half = x0 => {
      const nums = ['4', '5', 'SIX', '8', 'NINE', '10'];
      nums.forEach((t, k) => { const x = x0 + k * 138; if (k % 5) { g.strokeRect(x, 40, 138, 170); g.fillStyle = '#ffe08a'; g.font = 'bold 48px Georgia'; g.fillText(t, x + 69, 118); g.fillStyle = '#fff'; g.font = 'bold 24px Georgia'; g.fillText(t === 'SIX' || t === '8' ? '7 TO 6' : '7 TO 5', x + 69, 178); return; }
        // 4 and 10: buy the number in the top half, lay against it in the bottom half
        [['BUY ' + t, '2 TO 1', '#ffe08a'], ['LAY ' + t, '1 TO 2', '#ff9d8f']].forEach(([a, b, col], r) => { g.strokeRect(x, 40 + r * 86, 138, 84); g.fillStyle = col; g.font = 'bold 34px Georgia'; g.fillText(a, x + 69, 70 + r * 86); g.fillStyle = '#fff'; g.font = 'bold 24px Georgia'; g.fillText(b, x + 69, 102 + r * 86); }); });
      [['YO 11', '15 TO 1'], ['HORN', '2 \u00b7 3 \u00b7 11 \u00b7 12'], ['C & E', '3 TO 1 \u00b7 7 TO 1']].forEach(([a, b], k) => { const x = x0 + k * 276; g.fillStyle = '#7a121b'; g.fillRect(x + 8, 228, 260, 98); g.strokeRect(x, 220, 276, 114); g.fillStyle = '#fff'; g.font = 'bold 48px Georgia'; g.fillText(a, x + 138, 262); g.fillStyle = '#ffe08a'; g.font = 'bold 28px Georgia'; g.fillText(b, x + 138, 306); });
      g.strokeRect(x0, 344, 828, 96); g.fillStyle = '#ffe08a'; g.font = 'bold 58px Georgia'; g.fillText('C O M E', x0 + 414, 394);
      g.strokeRect(x0, 450, 828, 118); g.fillStyle = '#ffe08a'; g.font = 'bold 48px Georgia'; g.fillText('FIELD', x0 + 414, 484);
      g.fillStyle = '#fff'; g.font = 'bold 36px Georgia'; g.fillText('2 · 3 · 4 · 9 · 10 · 11 · 12', x0 + 414, 536);
      box(x0, 578, 828, 84, 'DON’T PASS BAR', 'bold 46px Georgia');
      box(x0, 672, 828, 122, 'PASS LINE', 'bold 84px Georgia');
      box(x0, 804, 410, 78, 'PASS ODDS', 'bold 40px Georgia', '#ffe08a'); box(x0 + 418, 804, 410, 78, 'DON’T ODDS', 'bold 40px Georgia', '#ff9d8f');
    };
    half(36); half(w - 36 - 828);
    // the center: proposition bets in red
    const cx = 900, cw = w - 1800;
    g.strokeStyle = '#e9bd55'; g.lineWidth = 6; g.strokeRect(cx, 60, cw, 800);
    g.fillStyle = '#7a121b'; g.fillRect(cx + 14, 74, cw - 28, 130); g.fillStyle = '#fff'; g.font = 'bold 50px Georgia'; g.fillText('SEVEN', w / 2, 120); g.font = 'bold 30px Georgia'; g.fillText('4 TO 1', w / 2, 172);
    for (let k = 0; k < 4; k++) { const bx = cx + 20 + (k % 2) * (cw / 2 - 14), by = 230 + Math.floor(k / 2) * 190; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4; g.strokeRect(bx, by, cw / 2 - 26, 170);
      const v = [3, 5, 4, 2][k]; for (const dx of [-23, 23]) { const mx = bx + (cw / 2 - 26) / 2 + dx, my = by + 62; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(mx - 20, my - 20, 40, 40, 8); g.fill(); g.fillStyle = '#b3121f';   // a pair of little dice with real pips
        [[-1, -1, 2], [1, 1, 2], [1, -1, 4], [-1, 1, 4], [-1, 0, 6], [1, 0, 6]].forEach(([a, b, n]) => { if (v >= n || (n === 6 && v === 6)) { g.beginPath(); g.arc(mx + a * 11, my + b * 11, 4.6, 0, 7); g.fill(); } }); if (v % 2) { g.beginPath(); g.arc(mx, my, 4.6, 0, 7); g.fill(); } }
      g.fillStyle = '#ffe08a'; g.font = 'bold 27px Georgia'; g.fillText(v === 3 || v === 4 ? '9 TO 1' : '7 TO 1', bx + (cw / 2 - 26) / 2, by + 138); }
    g.fillStyle = '#7a121b'; g.fillRect(cx + 14, 640, cw - 28, 200); g.fillStyle = '#fff'; g.font = 'bold 50px Georgia'; g.fillText('ANY', w / 2, 690); g.fillText('CRAPS', w / 2, 742); g.font = 'bold 30px Georgia'; g.fillText('7 TO 1', w / 2, 798);
  });
}
function dieTex() {
  // six faces in a row: 1..6 with red pips on ivory
  const P = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  return [1, 2, 3, 4, 5, 6].map(n => new THREE.MeshStandardMaterial({ roughness: 0.25, map: canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3121f';
    for (const p of P[n]) { g.beginPath(); g.arc(28 + (p % 3) * 36, 28 + Math.floor(p / 3) * 36, 12, 0, 7); g.fill(); }
  }) }));
}
function crapsTable(x, z, info) {
  const g = tableGroup(x, z, info), P = g.userData.P, W = 6.2, D = 3.1;
  decal(M.contact, x, z, W + 2.4, D + 2.4);
  // pedestal and the tub
  const base = new THREE.Mesh(new RoundedBoxGeometry(W - 1.0, 0.7, D - 0.9, 4, 0.12), M.wood); base.position.y = 0.35; g.add(base);
  const floor = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(W - 0.3, D - 0.3, 0.5), { depth: 0.1, bevelEnabled: false, curveSegments: 16 }), new THREE.MeshStandardMaterial({ roughness: 0.95, map: crapsLayoutTex() }));
  fitUV(floor.geometry, -(W - 0.3) / 2, (W - 0.3) / 2, -(D - 0.3) / 2, (D - 0.3) / 2);
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.82; g.add(floor);
  const wallS = rrShape(W, D, 0.62); wallS.holes.push(rrShape(W - 0.3, D - 0.3, 0.5));
  const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(wallS, { depth: 0.42, bevelEnabled: false, curveSegments: 16 }), M.wood); wall.rotation.x = -Math.PI / 2; wall.position.y = 0.7; g.add(wall);
  // padded rail on top of the wall, with a chip groove in front of the players
  const pts = rrShape(W - 0.02, D - 0.02, 0.62).getSpacedPoints(140).map(p => new THREE.Vector3(p.x, 0, -p.y));
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 180, 0.13, 12, true), M.leather); rail.position.y = 1.2; g.add(rail);
  const groove = new THREE.Mesh(new THREE.BoxGeometry(W - 1.4, 0.05, 0.16), M.dark); groove.position.set(0, 1.3, D / 2 - 0.02); g.add(groove);
  trimAlong(g, rrShape(W + 0.05, D + 0.05, 0.64).getSpacedPoints(120).map(p => new THREE.Vector3(p.x, 0, -p.y)), true, [], 1.08, [0.96, 0.93, 0.66]);
  // a stick on the dealer side and chips on the layout
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 6), new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.5 })); stick.rotation.z = Math.PI / 2; stick.position.set(0.2, 1.32, -1.56); g.add(stick);
  chipStack(P, -1.8, 0.95, 5, 0, 0.88); chipStack(P, 1.9, 0.98, 4, 2, 0.88); chipStack(P, -2.25, -0.7, 3, 1, 0.88); chipStack(P, 2.3, -0.75, 6, 5, 0.88); chipStack(P, 0.0, 0.4, 3, 3, 0.88);
  // two dice that get thrown down the table every few seconds
  const dm = dieTex(), dice = [0, 1].map(() => { const d = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.11, 0.11, 2, 0.015), [dm[2], dm[3], dm[4], dm[1], dm[0], dm[5]]); d.userData.dyn = true; d.castShadow = !lite; g.add(d); return d; });
  let t0 = -1, from = -2.5, side = 1;
  anim.push(t => {
    if (t0 < 0 || t - t0 > 7000) { t0 = t; side = -side; from = side * 2.4; dice.forEach((d, i) => { d.userData.ry = Math.random() * 6; d.userData.end = [Math.floor(Math.random() * 4), Math.floor(Math.random() * 4)]; d.userData.dz = (i ? 0.16 : -0.12) + (Math.random() - 0.5) * 0.3; }); }
    const k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
    dice.forEach((d, i) => {
      const bounce = Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k) * 0.35;
      d.position.set(from - side * e * (3.6 + i * 0.18), 0.98 + bounce, d.userData.dz);
      const spin = (1 - e) * 14; d.rotation.set(d.userData.end[0] * Math.PI / 2 + spin, d.userData.ry + spin * 0.6, d.userData.end[1] * Math.PI / 2);
    });
  });
  // players stand along the front, the crew behind
  g.userData.seats = []; g.userData.dealer = [0, -2.0];
  hoverRing(g, W / 2 + 0.9, D / 2 + 1.0); lamp(g, 0, 0, 2.4); decal(M.pool, x, z, 10, 6.5, 0.005);
  shadowy(g); return g;
}
// slot machines: graphite cabinets with brass trim, real spinning reels behind a brass frame, and a lit marquee
let slotMats = null;
function slotMaterials() {
  if (slotMats) return slotMats;
  const sym = ['7', '♠', 'BAR', '♥', '♣', '7', '♦', 'BAR'];
  // reel strip: symbols around the drum (u runs around the cylinder)
  const reel = canvasTex(1024, 192, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#e9e3d6'); grd.addColorStop(0.5, '#fffdf8'); grd.addColorStop(1, '#e9e3d6'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const cw = w / sym.length;
    sym.forEach((s, k) => {
      g.save(); g.translate(cw * k + cw / 2, h / 2); g.rotate(Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle';
      if (s === 'BAR') { g.fillStyle = '#1c1e22'; g.beginPath(); g.roundRect(-58, -26, 116, 52, 8); g.fill(); g.fillStyle = '#f2f2f2'; g.font = '900 34px Inter, sans-serif'; g.fillText('BAR', 0, 2); }
      else if (s === '7') { g.font = '900 104px Georgia'; g.lineWidth = 7; g.strokeStyle = '#d9b35a'; g.strokeText('7', 0, 6); g.fillStyle = '#c3101c'; g.fillText('7', 0, 6); }
      else { g.font = '900 96px Georgia'; g.fillStyle = s === '♥' || s === '♦' ? '#c3101c' : '#15171b'; g.fillText(s, 0, 6); }
      g.restore();
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(cw * (k + 1) - 2, 0, 4, h);
    });
  });
  const marquee = ['FELT 777', 'DOUBLE BAR', 'LUCKY SEVENS', 'DIAMOND DELUXE'].map((t, i) => new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(512, 200, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#1a1410'); grd.addColorStop(1, '#070605'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d9b35a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 1.5; g.strokeRect(22, 22, w - 44, h - 44);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ffcf6e'; g.shadowBlur = 18; g.fillStyle = '#ffe3a1';
    g.font = '700 ' + (t.length > 10 ? 50 : 64) + 'px Cinzel, Georgia, serif'; g.fillText(t, w / 2, h / 2 + 4);
    g.shadowBlur = 0; g.fillStyle = ['#e9483f', '#5fb0ff', '#3ddc84', '#c38cff'][i]; g.fillRect(w / 2 - 60, h - 40, 120, 4);
  }) }));
  slotMats = {
    reelOf: {},
    cab: new THREE.MeshPhysicalMaterial({ color: T.dark ? 0x1b1d22 : 0x17181c, roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.18 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xc9a45a, metalness: 1, roughness: 0.28 }),
    well: new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.8 }),
    reel: new THREE.MeshStandardMaterial({ map: reel, roughness: 0.4 }),
    btn: new THREE.MeshBasicMaterial({ color: 0xffc25a, toneMapped: false }),
    btn2: new THREE.MeshBasicMaterial({ color: 0xe9483f, toneMapped: false }),
    knob: new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.15, clearcoat: 1 }),
    knobR: new THREE.MeshPhysicalMaterial({ color: 0xc3101c, roughness: 0.18, clearcoat: 1, emissive: 0x3a0306 }),
    marquee
  };
  return slotMats;
}
// themed banks: every pod of slots has its own theme (src/slotskins.js): reel art, cabinet finish, trim, light colour and marquee
const SLOT_THEMES = (window.FELT_SLOTSKINS && window.FELT_SLOTSKINS.THEMES) || [{ key: 'vegas', name: 'FELT 777', sub: 'Classic reels', cab: 0x17181c, trim: 0xc9a45a, glow: 0xffc25a, bg: ['#1a1410', '#070605'], ink: '#ffe3a1', art: 'sevens' }];
const SL_STRIP = ['7', 'S', 'B', 'H', 'C', '7', 'D', 'B'];   // the 8 stops around every reel drum (SL_K maps results onto these)
function slotReelMat(th) {
  const S0 = slotMaterials(); if (!window.FELT_SLOTSKINS || !th.sym) return S0.reel; if (S0.reelOf[th.key]) return S0.reelOf[th.key];
  const SK = window.FELT_SLOTSKINS;
  const tex = canvasTex(1536, 256, (g, w, h) => {
    const cw = w / SL_STRIP.length, grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, th.reel[1]); grd.addColorStop(0.5, th.reel[0]); grd.addColorStop(1, th.reel[1]); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    if (th.dark) { let s2 = th.i * 977 + 3; const r = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.25 + r() * 0.6) + ')'; g.beginPath(); g.arc(r() * w, r() * h, r() * 1.8 + 0.3, 0, 7); g.fill(); } }
    SL_STRIP.forEach((s, k) => { g.save(); g.translate(cw * k + cw / 2, h / 2); g.rotate(Math.PI / 2); SK.draw(g, th, s, 0, 0, Math.min(cw, h) * 0.95); g.restore(); g.fillStyle = th.dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; g.fillRect(cw * (k + 1) - 2, 0, 4, h); });
  });
  tex.anisotropy = 4;
  return (S0.reelOf[th.key] = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, emissive: th.dark ? 0xffffff : 0x000000, emissiveMap: th.dark ? tex : null, emissiveIntensity: th.dark ? 0.55 : 0 }));
}
const slotThemeCache = new Map();
function slotTheme(k) {
  k = ((k % SLOT_THEMES.length) + SLOT_THEMES.length) % SLOT_THEMES.length; if (slotThemeCache.has(k)) return slotThemeCache.get(k);
  const th = SLOT_THEMES[k], gl = '#' + th.glow.toString(16).padStart(6, '0'), tr = '#' + th.trim.toString(16).padStart(6, '0');
  const mq = canvasTex(512, 200, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, th.bg[0]); grd.addColorStop(1, th.bg[1]); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const r = (() => { let s2 = k * 99 + 7; return () => (s2 = (s2 * 16807) % 2147483647) / 2147483647; })();
    g.save(); g.globalAlpha = 0.35;
    if (th.art === 'neon' || th.art === 'stars') { for (let i = 0; i < 60; i++) { g.fillStyle = i % 3 ? gl : '#ffffff'; g.beginPath(); g.arc(r() * w, r() * h, r() * 2.4 + 0.6, 0, 7); g.fill(); } }
    if (th.art === 'neon') { g.strokeStyle = gl; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, 40 + i * 32); g.lineTo(w, 20 + i * 32); g.stroke(); } }
    if (th.art === 'scales') { g.strokeStyle = gl; g.lineWidth = 2; for (let y = 10; y < h; y += 22) for (let x = (y / 22 % 2) * 14; x < w; x += 28) { g.beginPath(); g.arc(x, y, 14, 0, Math.PI); g.stroke(); } }
    if (th.art === 'waves') { g.strokeStyle = gl; g.lineWidth = 3; for (let y = 20; y < h; y += 26) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 6); g.stroke(); } }
    if (th.art === 'horse') { g.fillStyle = gl; for (let i = 0; i < 6; i++) { const x = 40 + i * 86, y = h - 40; g.beginPath(); g.ellipse(x, y, 26, 10, 0, 0, 7); g.fill(); g.fillRect(x + 16, y - 22, 8, 22); g.beginPath(); g.ellipse(x + 26, y - 24, 12, 6, -0.5, 0, 7); g.fill(); for (const lx of [-18, -8, 10, 20]) g.fillRect(x + lx, y + 4, 3, 16); } }
    if (th.art === 'gems' || th.art === 'nuggets') { for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, s2 = 6 + r() * 10; g.fillStyle = th.art === 'gems' ? (i % 2 ? gl : '#ffffff') : tr; g.beginPath(); g.moveTo(x, y - s2); g.lineTo(x + s2, y); g.lineTo(x, y + s2); g.lineTo(x - s2, y); g.closePath(); g.fill(); } }
    if (th.art === 'sevens') { g.fillStyle = '#ff3a48'; g.font = '900 60px Georgia'; for (let i = 0; i < 8; i++) g.fillText('7', 20 + i * 64, 180); }
    if (th.art === 'galaxy') { g.globalAlpha = 0.8; const neb = g.createRadialGradient(w * 0.7, h * 0.4, 4, w * 0.7, h * 0.4, w * 0.5); neb.addColorStop(0, 'rgba(255,90,220,.55)'); neb.addColorStop(1, 'rgba(60,40,200,0)'); g.fillStyle = neb; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { g.fillStyle = i % 4 ? '#ffffff' : gl; g.beginPath(); g.arc(r() * w, r() * h, r() * 2 + 0.4, 0, 7); g.fill(); }
      g.fillStyle = '#ffb46b'; g.beginPath(); g.arc(70, 150, 26, 0, 7); g.fill(); g.strokeStyle = '#ffe0b0'; g.lineWidth = 4; g.beginPath(); g.ellipse(70, 150, 44, 10, -0.3, 0, 7); g.stroke(); }
    if (th.art === 'rainbow') { g.globalAlpha = 0.6; ['#ff3b3b', '#ff9f1f', '#ffe14a', '#3ddc84', '#3fa8ff', '#8a5cff'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, h + 70, 250 - i * 10, Math.PI, 0); g.stroke(); });
      g.globalAlpha = 0.9; for (let i = 0; i < 14; i++) { const x = r() * w, y = h - 20 - r() * 40; g.fillStyle = '#ffd040'; g.beginPath(); g.ellipse(x, y, 11, 8, 0, 0, 7); g.fill(); g.strokeStyle = '#a87a10'; g.lineWidth = 2; g.stroke(); } }
    if (th.art === 'bulbs') { g.globalAlpha = 1; for (let i = 0; i < 22; i++) for (const y of [14, h - 14]) { g.fillStyle = (i % 2) ? '#fff2b0' : '#ffb020'; g.beginPath(); g.arc(18 + i * 22.6, y, 5.5, 0, 7); g.fill(); }
      for (let i = 0; i < 7; i++) for (const x of [14, w - 14]) { g.fillStyle = (i % 2) ? '#fff2b0' : '#ffb020'; g.beginPath(); g.arc(x, 34 + i * 22, 5.5, 0, 7); g.fill(); } }
    g.restore();
    g.strokeStyle = tr; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 1.5; g.strokeRect(22, 22, w - 44, h - 44);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = gl; g.shadowBlur = 22; g.fillStyle = th.ink;
    let fz = 58; do { g.font = '700 ' + fz + 'px Cinzel, Georgia, serif'; fz -= 2; } while (fz > 20 && g.measureText(th.name).width > w - 230); g.fillText(th.name, w / 2, h / 2 - 8);
    g.shadowBlur = 0; g.font = '700 22px Inter, Arial'; g.fillStyle = gl; g.fillText(th.sub.toUpperCase(), w / 2, h / 2 + 46, w - 120);
    if (window.FELT_SLOTSKINS && th.sym) { window.FELT_SLOTSKINS.draw(g, th, '7', 58, h / 2 - 4, 74); window.FELT_SLOTSKINS.draw(g, th, 'B', w - 58, h / 2 - 4, 74); }
  });
  const out = {
    cab: new THREE.MeshPhysicalMaterial({ color: th.cab, roughness: 0.3, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 }),
    trim: new THREE.MeshStandardMaterial({ color: th.trim, metalness: 1, roughness: 0.28 }),
    glow: new THREE.MeshBasicMaterial({ color: th.glow, toneMapped: false }),
    mq: new THREE.MeshBasicMaterial({ toneMapped: false, map: mq }), name: th.name, key: th.key, th,
    reel: slotReelMat(th),
    // chasing lights around each cabinet: two sets of bulbs that swap on and off
    bulbA: new THREE.MeshBasicMaterial({ color: th.glow, toneMapped: false }), bulbB: new THREE.MeshBasicMaterial({ color: 0x2a2a2a, toneMapped: false })
  };
  slotThemeCache.set(k, out); return out;
}
function slotBank(x, z, n, info, ry) {
  const g = tableGroup(x, z, info); g.rotation.y = ry || 0; g.updateMatrixWorld(); const P = g.matrixWorld.clone();
  const S0 = slotMaterials(), TH = slotTheme(G5ON ? Math.floor((info.slot || 0) / 2) : (info.slot || 0)), S = Object.assign({}, S0, { cab: TH.cab, trim: TH.trim, btn: TH.glow, reel: TH.reel }), x0 = -(n - 1) * 1.45 / 2, box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r || 0.04);
  const reels = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.27, 40, 1, true), S.reel, n * 3); reels.userData.dyn = true; g.add(reels);
  const LN = TH.lens || (TH.lens = {}), lens = c => LN[c] || (LN[c] = new THREE.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: 0.5, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05 })), glassR = () => M.reelGlass || (M.reelGlass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transparent: true, opacity: 0.05, depthWrite: false }));
  const levers = [], pt = new Float64Array(n), bulbs = [];
  const ang = new Float32Array(n * 3), from = new Float32Array(n * 3), to = new Float32Array(n * 3), t0 = new Float32Array(n), next = new Float32Array(n);
  const step = Math.PI * 2 / 8, setReel = (k, a) => { const m = Math.floor(k / 3), r = k % 3; reels.setMatrixAt(k, M4(x0 + m * 1.45 + (r - 1) * 0.31, 1.69, 0.13, a, 0, Math.PI / 2)); };
  for (let i = 0; i < n; i++) {
    const m = new THREE.Group(); m.position.x = x0 + i * 1.45; g.add(m);
    const part = (geo, mat, px, py, pz, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); if (rx) o.rotation.x = rx; m.add(o); return o; };
    part(box(1.26, 0.22, 1.0, 0.05), S.well, 0, 0.11, 0);            // plinth
    part(box(1.2, 1.08, 0.9), S.cab, 0, 0.76, 0);                   // lower cabinet
    part(box(1.12, 0.09, 0.36, 0.03), S.cab, 0, 1.33, 0.4, 0.28);     // button deck
    for (let b = 0; b < 4; b++) { part(new THREE.CylinderGeometry(0.058, 0.064, 0.022, 24), S0.chrome || M.chrome, -0.36 + b * 0.24, 1.378, 0.43, 0.28); part(new THREE.SphereGeometry(0.047, 20, 10, 0, 6.2832, 0, 1.5708).scale(1, 0.55, 1), b === 3 ? lens('#ff3b30') : lens(TH.th.glow), -0.36 + b * 0.24, 1.386, 0.433, 0.28); }
    part(box(1.2, 0.78, 0.6), S.cab, 0, 1.69, -0.15);                // behind the reels
    part(new THREE.BoxGeometry(1.0, 0.72, 0.02), S.well, 0, 1.69, 0.155);  // dark reel well
    for (const sx of [-1, 1]) part(box(0.08, 0.8, 0.9, 0.02), S.cab, sx * 0.56, 1.69, 0);  // cheeks
    part(new THREE.BoxGeometry(1.0, 0.05, 0.05), S.trim, 0, 2.06, 0.44); part(new THREE.BoxGeometry(1.0, 0.05, 0.05), S.trim, 0, 1.32, 0.44);
    for (const sx of [-1, 1]) part(new THREE.BoxGeometry(0.05, 0.79, 0.05), S.trim, sx * 0.495, 1.69, 0.44);
    for (const sx of [-1, 1]) part(new THREE.BoxGeometry(0.025, 2.1, 0.025), S.trim, sx * 0.61, 1.17, 0.45); // brass edge lines
    part(box(1.2, 0.26, 0.9), S.cab, 0, 2.21, 0);                   // header
    part(box(1.16, 0.52, 0.4, 0.05), S.cab, 0, 2.62, -0.12);          // topper
    const mq = part(new THREE.PlaneGeometry(1.06, 0.42), TH.mq, 0, 2.62, 0.085); mq.renderOrder = 0;
    part(new THREE.SphereGeometry(0.3, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.95, 0.42), lens(TH.th.glow), 0, 2.87, -0.12); for (let f = 0; f < 5; f++) { const a = (f + 0.5) / 5 * Math.PI, rb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.27, 3, 8), S.trim); rb.position.set(Math.cos(a) * 0.155, 2.87 + Math.sin(a) * 0.15, 0.0); rb.rotation.z = a - Math.PI / 2; m.add(rb); } part(new THREE.TorusGeometry(0.31, 0.02, 10, 40, Math.PI), S.trim, 0, 2.87, -0.06); part(box(0.7, 0.05, 0.3, 0.02), S.trim, 0, 2.885, -0.12);
    // the belly glass with the theme's art, a coin tray with a rolled lip, a chrome kick plate, and clear glass over the reels
    part(box(1.04, 0.5, 0.03, 0.012), S.trim, 0, 0.93, 0.45); const bel = part(new THREE.PlaneGeometry(0.96, 0.42), TH.mq, 0, 0.93, 0.468); bel.renderOrder = 0; part(box(0.7, 0.16, 0.05, 0.02), S.well, 0, 0.5, 0.445); part(box(0.78, 0.05, 0.2, 0.024), S.trim, 0, 0.41, 0.52); part(box(0.78, 0.09, 0.03, 0.012), S.trim, 0, 0.45, 0.61); part(box(1.22, 0.12, 0.02, 0.008), S.trim, 0, 0.13, 0.505);
    const pane = part(new THREE.BoxGeometry(0.96, 0.7, 0.012), glassR(), 0, 1.69, 0.47); pane.userData.flat = true;   // lit crown on top, in the theme's colour
    part(new THREE.BoxGeometry(1.1, 0.03, 0.03), S.btn, 0, 2.355, 0.08);  // warm light line under the marquee
    for (let b = 0; b < 14; b++) { const u = b / 14, bx = u < 0.5 ? -0.55 + u * 2 * 1.1 : 0.55 - (u - 0.5) * 2 * 1.1, by = u < 0.5 ? 2.87 : 2.37; bulbs.push([i, bx, by, b % 2]); }
    // the lever pivots at its brass boss, so a pull swings the knob down toward you
    const lv = new THREE.Group(); lv.userData.dyn = true; lv.position.set(0.68, 1.55, 0.05); m.add(lv); levers.push(lv);
    { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.62, 10), S.trim); a.position.y = 0.3; lv.add(a); const k = new THREE.Mesh(new THREE.SphereGeometry(0.08, 18, 12), S.knobR); k.position.y = 0.63; lv.add(k); }
    part(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 14), S.trim, 0.66, 1.55, 0.05);
    for (let r = 0; r < 3; r++) { const k = i * 3 + r; ang[k] = to[k] = Math.floor(Math.random() * 8) * step; setReel(k, ang[k]); }
    t0[i] = -1; next[i] = 2000 + Math.random() * 9000;
    chair(P, x0 + i * 1.45, 1.25, Math.PI);
  }
  reels.instanceMatrix.needsUpdate = true;
  { const bg = new THREE.SphereGeometry(0.028, 8, 6), A = bulbs.filter(b => !b[3]), B = bulbs.filter(b => b[3]);
    [[A, TH.bulbA], [B, TH.bulbB]].forEach(([L, mt]) => { const im = new THREE.InstancedMesh(bg, mt, L.length); L.forEach((b, k) => im.setMatrixAt(k, M4(x0 + b[0] * 1.45 + b[1], b[2], 0.1))); g.add(im); }); }
  if (!TH.chase) { TH.chase = true; const on = new THREE.Color(TH.th.glow), off = new THREE.Color(0x3a3530); let ph = -1;
    anim.push(t => { const fast = TH.hot && t < TH.hot, p = Math.floor(t / (fast ? 120 : 520)) % 2; if (p === ph) return; ph = p; TH.bulbA.color.copy(p ? on : off); TH.bulbB.color.copy(p ? off : on); needs = true; }); }
  // the player's own spin: land each reel on a given strip symbol (k centred at (k + .5) * step), then call back
  const held = new Uint8Array(n), cbs = [];
  g.userData.slotTH = TH;
  g.userData.slot3d = { n, x0, step,
    hold(i, on) { held[i] = on ? 1 : 0; if (!on) next[i] = performance.now() + 6000; },
    lever(i) { return levers[i]; },
    pull(i) { if (levers[i]) { pt[i] = performance.now(); needs = true; } },
    spin(i, ks, cb, ms) { const t = performance.now(); t0[i] = t; cbs[i] = cb; for (let r = 0; r < 3; r++) { const k = i * 3 + r; from[k] = ang[k]; to[k] = Math.floor(ang[k] / (Math.PI * 2)) * Math.PI * 2 + Math.PI * 2 * (4 + r * 2) + (ks[r] + 0.5) * step; } } };
  const gw6 = new THREE.Vector3();   // (from across the hall nobody can see them turn, so they rest)
  // attract mode: now and then a machine spins its reels and they stop one after another
  anim.push(t => {
    let dirty = false;
    for (let i = 0; i < n; i++) {
      if (pt[i]) { const u = Math.min(1, (t - pt[i]) / 650); levers[i].rotation.x = Math.sin(Math.min(1, u * 2.2) * Math.PI / 2) * 1.05 * (u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55); if (u >= 1) { pt[i] = 0; levers[i].rotation.x = 0; } needs = true; }
      if (t0[i] < 0 && t > next[i] && !held[i]) { if (cam && gw6.setFromMatrixPosition(g.matrixWorld).distanceTo(cam.position) > 40) { next[i] = t + 1500 + Math.random() * 6000; continue; } t0[i] = t; for (let r = 0; r < 3; r++) { const k = i * 3 + r; from[k] = ang[k]; to[k] = ang[k] + Math.PI * 2 * (3 + r) + Math.floor(Math.random() * 8) * step; } }
      if (t0[i] < 0) continue;
      let done = true;
      for (let r = 0; r < 3; r++) { const k = i * 3 + r, d = 900 + r * 380, u = Math.min(1, (t - t0[i]) / d), e = 1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * 0.015; ang[k] = from[k] + (to[k] - from[k]) * Math.min(1.004, e); setReel(k, ang[k]); if (u < 1) done = false; }
      if (done) { for (let r = 0; r < 3; r++) { const k = i * 3 + r; ang[k] = to[k] % (Math.PI * 2); setReel(k, ang[k]); } t0[i] = -1; next[i] = t + 7000 + Math.random() * 14000; if (cbs[i]) { const f = cbs[i]; cbs[i] = null; f(); } }
      dirty = true;
    }
    if (dirty) { reels.instanceMatrix.needsUpdate = true; needs = true; }
  });
  hoverRing(g, n * 0.85 + 0.4, 2.4); g.userData.ring.position.z = 0.6;
  const c = decal(M.contact, x, z, n * 1.45 + 1, 3.5); c.rotation.z = ry || 0;
  shadowy(g); return g;
}

/* ---------------- the grand wheel (daily bonus) ---------------- */
const WHEEL_VALS = [100, 150, 200, 250, 300, 400, 500, 750, 1000, 2500];
const WHEEL_COL = ['#c0392b', '#1d4f9c', '#11663f', '#b8892f', '#5b2a9a', '#c0392b', '#1d4f9c', '#11663f', '#e67e22', '#e9bd55'];
let wheelDisc = null, wheelSpin = null, bulbsA = null, bulbsB = null;
function grandWheel(x, z, ry) {
  const g = tableGroup(x, z, { kind: 'wheel' }), R0 = 3.4, cy = 5.6;
  if (ry) { g.rotation.y = ry; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone(); const s = STAND.wheel, c = Math.cos(ry), n = Math.sin(ry); g.userData.stand = [s[0] * c + s[1] * n, -s[0] * n + s[1] * c]; }
  // round stage with two steps and a glowing edge
  const st1 = turned6([[0, 0], [4.74, 0], [4.74, 0.05], [4.66, 0.08], [4.62, 0.13], [4.62, 0.2], [4.67, 0.24], [4.67, 0.28], [4.6, 0.3], [0, 0.3]].reverse(), M.wood, true, 96); if (st1.material.side !== THREE.DoubleSide) { st1.material = st1.material.clone(); st1.material.side = THREE.DoubleSide; }
  const st2 = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.8, 0.3, 72), new THREE.MeshPhysicalMaterial({ color: T.dark ? 0x2b2f36 : 0x1a1208, roughness: 0.2, clearcoat: 1 })); st2.position.y = 0.45;
  const edge = new THREE.Mesh(new THREE.TorusGeometry(4.62, 0.04, 6, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.sign[0]), toneMapped: false })); edge.rotation.x = Math.PI / 2; edge.position.y = 0.31;
  const edge2 = new THREE.Mesh(new THREE.TorusGeometry(3.72, 0.035, 6, 96), M.gold); edge2.rotation.x = Math.PI / 2; edge2.position.y = 0.61;
  g.add(st1, st2, edge, edge2);
  // frame: two gold legs and a base
  for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, cy + 0.1, 20), M.gold); leg.position.set(sx * 1.35, 0.6 + cy / 2 - 0.4, -0.55); leg.rotation.z = sx * 0.2; g.add(leg); }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, lite ? 0.8 : 1.3, 20), M.gold); axle.rotation.x = Math.PI / 2; axle.position.set(0, cy, -0.3); g.add(axle);
  // the wheel itself
  const disc = new THREE.Group(); disc.position.set(0, cy, 0); g.add(disc); wheelDisc = disc;
  const face = new THREE.Mesh(new THREE.CircleGeometry(R0, 96), (q => { if (!lite) { q.emissive.set(0xffffff); q.emissiveMap = q.map; q.emissiveIntensity = 0.42; q.map.anisotropy = 8; } return q; })(new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06, map: canvasTex(lite ? 1024 : 2048, lite ? 1024 : 2048, (c, W0, h) => { const w = 1024; c.scale(W0 / w, W0 / w);
    const n = WHEEL_VALS.length, cx = w / 2, r = w / 2;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2 - Math.PI / 2, a1 = (i + 1) / n * Math.PI * 2 - Math.PI / 2;
      const gr = c.createRadialGradient(cx, cx, r * 0.2, cx, cx, r); gr.addColorStop(0, WHEEL_COL[i]); gr.addColorStop(1, '#' + new THREE.Color(WHEEL_COL[i]).offsetHSL(0, 0, -0.12).getHexString());
      c.beginPath(); c.moveTo(cx, cx); c.arc(cx, cx, r, a0, a1); c.closePath(); c.fillStyle = gr; c.fill(); c.strokeStyle = '#f6d77e'; c.lineWidth = 8; c.stroke();
      c.save(); c.translate(cx, cx); c.rotate((i + 0.5) / n * Math.PI * 2); c.fillStyle = '#fff'; c.font = '900 84px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 8; const v = WHEEL_VALS[i]; c.fillText(v >= 1000 ? (v / 1000) + 'K' : v, 0, -r * 0.68); c.restore();
    }
    c.beginPath(); c.arc(cx, cx, r * 0.2, 0, 7); c.fillStyle = '#1a1205'; c.fill(); c.lineWidth = 10; c.strokeStyle = '#e9bd55'; c.stroke();
    c.fillStyle = '#e9bd55'; c.font = '900 64px Cinzel, Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FELT', cx, cx + 4);
  }) })));
  face.position.z = 0.13; disc.add(face);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 0.24, 96), M.wood); back.rotation.x = Math.PI / 2; disc.add(back);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.1, 0.16, 16, 120), M.gold); disc.add(rim);
  if (lite) { const hub = new THREE.Mesh(new THREE.TorusGeometry(R0 * 0.2, 0.07, 12, 48), M.gold); hub.position.z = 0.16; disc.add(hub); }
  else {
    // a turned brass boss with a ruby in the middle, a gold rib on every line, and a moulded inner ring
    const boss = turned6([[0.8, 0], [0.8, 0.05], [0.74, 0.1], [0.66, 0.1], [0.62, 0.07], [0.52, 0.08], [0.46, 0.16], [0.36, 0.24], [0.3, 0.25], [0.27, 0.22]], M.gold, true, 64); boss.rotation.x = Math.PI / 2; boss.position.z = 0.13; disc.add(boss);
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.28, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xb00d24, emissive: 0xff2038, emissiveIntensity: 0.25, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 })); gem.rotation.x = Math.PI / 2; gem.scale.y = 0.55; gem.position.z = 0.34; disc.add(gem);
    const rib = new THREE.CapsuleGeometry(0.032, R0 - 0.86, 4, 10), nS = WHEEL_VALS.length; for (let i = 0; i < nS; i++) { const a = i / nS * Math.PI * 2 + Math.PI / 2, q = new THREE.Mesh(rib, M.gold), rr = (R0 + 0.76) / 2; q.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0.15); q.rotation.z = a - Math.PI / 2; disc.add(q); }
    const lip = new THREE.Mesh(new THREE.TorusGeometry(R0 - 0.1, 0.05, 10, 120), M.gold); lip.position.z = 0.17; disc.add(lip); const back2 = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.32, 0.13, 14, 120), M.wood); back2.position.z = -0.02; disc.add(back2); const rim2 = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.48, 0.05, 10, 120), M.gold); disc.add(rim2);
  }
  const pegs = WHEEL_VALS.length; for (let i = 0; i < pegs; i++) { const a = i / pegs * Math.PI * 2 + Math.PI / 2; const p = new THREE.Mesh(lite ? new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10) : new THREE.CapsuleGeometry(0.05, 0.3, 5, 14), M.gold); p.rotation.x = Math.PI / 2; p.position.set(Math.cos(a) * (R0 - 0.06), Math.sin(a) * (R0 - 0.06), 0.22); disc.add(p); }
  // chasing bulbs around the rim (two alternating sets)
  const nb = lite ? 24 : 40, gA = new THREE.SphereGeometry(0.09, 10, 8);
  bulbsA = new THREE.InstancedMesh(gA, M.bulb.clone(), nb / 2); bulbsB = new THREE.InstancedMesh(gA, M.bulb.clone(), nb / 2);
  for (let i = 0; i < nb; i++) { const a = i / nb * Math.PI * 2; (i % 2 ? bulbsB : bulbsA).setMatrixAt(i >> 1, M4(Math.cos(a) * (R0 + 0.32), Math.sin(a) * (R0 + 0.32), 0.12)); }
  disc.add(bulbsA, bulbsB);
  // pointer at the top
  const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, lite ? 4 : 28), new THREE.MeshPhysicalMaterial({ color: 0xe01f35, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 })); ptr.rotation.z = Math.PI; ptr.position.set(0, cy + R0 + 0.35, 0.35); ptr.scale.z = 0.4; g.add(ptr);
  const ptrCap = new THREE.Mesh(lite ? new THREE.SphereGeometry(0.16, 14, 10) : turned6([[0, -0.1], [0.33, -0.1], [0.35, -0.04], [0.3, 0.02], [0.2, 0.05], [0.16, 0.12], [0.2, 0.19], [0.16, 0.27], [0, 0.31]], M.gold).geometry, M.gold); ptrCap.position.set(0, cy + R0 + 0.72, 0.35); g.add(ptrCap); g.userData.ptr = ptr;
  // marquee sign above
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshBasicMaterial({ map: signTex('GRAND WHEEL', T.neon ? '#ffd75e' : '#ffd75e', 'Free spin every 4 hours'), transparent: true, toneMapped: false, depthWrite: false }));
  sg.position.set(0, cy + R0 + 1.7, 0.2); g.add(sg);
  hoverRing(g, 5.1, 5.1);
  decal(M.pool, x, z, 13, 13, 0.004); decal(M.contact, x, z, 11, 11); const bOn = lite ? new THREE.Color(0xfff1c4) : hot6(0xffe2a0, 2.4), bOff = new THREE.Color(lite ? 0x8a6a30 : 0x6b4d1c);
  anim.push(t => {
    const on = Math.floor(t / (wheelSpin ? 90 : 420)) % 2 === 0;
    bulbsA.material.color.copy(on ? bOn : bOff); bulbsB.material.color.copy(on ? bOff : bOn);
    if (wheelSpin) {
      const k = Math.min(1, (t - wheelSpin.t0) / wheelSpin.dur), e = 1 - Math.pow(1 - k, 4);
      const prev = disc.rotation.z; disc.rotation.z = wheelSpin.from + (wheelSpin.to - wheelSpin.from) * e;
      // the pointer flicks when a peg passes it
      const step = Math.PI * 2 / WHEEL_VALS.length; if (Math.floor(prev / step) !== Math.floor(disc.rotation.z / step)) { ptr.rotation.x = 0.5; if (opts.onTick) opts.onTick(); }
      if (k >= 1) { const d = wheelSpin.done; wheelSpin = null; d && d(); }
    } else if (!lite) disc.rotation.z += 0.0008;
    ptr.rotation.x *= 0.82;
  });
  shadowy(g); return g;
}
function spinWheel(wedge, done) {
  if (!wheelDisc) { done && done(); return; }
  const n = WHEEL_VALS.length, cur = wheelDisc.rotation.z, base = Math.ceil(cur / (Math.PI * 2)) * Math.PI * 2;
  const target = base + Math.PI * 2 * 6 + (wedge + 0.5) / n * Math.PI * 2 + (Math.random() - 0.5) * (Math.PI * 2 / n) * 0.5;
  wheelSpin = { t0: performance.now(), dur: 5200, from: cur, to: target, done };
}

// open the Grand Wheel from anywhere and the camera goes to stand in front of it, so you always see your spin
let wheelFocusOn = false;
function wheelFocus(on) {
  if (!cam) return false; on = !!on && !!wheelDisc; if (on === wheelFocusOn) return on;
  if (!on) { wheelFocusOn = false; focusTags(false); focusView(null); goHome(); return false; }
  if (bd || seated || PH6.in || srIn()) return false;
  const o = wheelDisc.parent, small = innerWidth < 700, p = o.localToWorld(new THREE.Vector3(0, small ? 5.2 : 5.9, small ? 17 : 14.2)), l = o.localToWorld(new THREE.Vector3(0, small ? 2.4 : 7.1, 0));
  wheelFocusOn = true; focusTags(true); if (roam) endRoam(); treeFocus(false); camHeld = true; focusView(p, [l]);
  camAnim = { t0: performance.now(), dur: 1100, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: 50, done: null };
  return true;
}
/* ---------------- shop boutique, doors ---------------- */
function boutique(x, z) {
  const g = tableGroup(x, z, { kind: 'shop' });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(4.3, 64), new THREE.MeshPhysicalMaterial({ color: T.dark ? 0xe7d9c6 : 0x2a1e12, roughness: 0.25, clearcoat: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.012; g.add(floor);
  const counter = new THREE.Mesh(new RoundedBoxGeometry(5.2, 1.05, 0.9, 4, 0.12), M.wood); counter.position.set(0, 0.53, 1.0); g.add(counter);
  const glass = new THREE.Mesh(new RoundedBoxGeometry(5.0, 0.05, 0.8, 2, 0.02), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.35 })); glass.position.set(0, 1.08, 1.0); g.add(glass);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.sign[1]), toneMapped: false })); strip.position.set(0, 0.1, 1.47); g.add(strip);
  // a little display on the counter: hats on stands
  const looks = [{ body: 'b_gold', hat: 'h_crown', face: 'f_shades' }, { body: 'b_coral', hat: 'h_top', face: 'f_monocle', extra: 'x_bow' }, { body: 'b_neon', hat: 'h_party', ears: 'e_bunny', extra: 'x_chain' }];
  looks.forEach((lk, k) => { const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.4, 32), M.gold); ped.position.set(-1.9 + k * 1.9, 0.2, -0.6); g.add(ped);
    const a = avatar(lk, {}); a.userData.dyn = true; a.position.set(-1.9 + k * 1.9, 0.4, -0.6); a.scale.setScalar(1.1); g.add(a); const sp = k; anim.push(t => { a.rotation.y = Math.sin(t * 0.0006 + sp * 2) * 0.6; }); });
  const backW = new THREE.Mesh(new RoundedBoxGeometry(6.4, 3.6, 0.3, 3, 0.1), new THREE.MeshPhysicalMaterial({ color: T.dark ? 0xf7f1e8 : 0x3a1a10, roughness: 0.4, clearcoat: 0.6 })); backW.position.set(0, 1.8, -1.9); g.add(backW);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.09, 10, 64, Math.PI), M.gold); arch.position.set(0, 3.4, -1.7); g.add(arch);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshBasicMaterial({ map: signTex("SHOP", T.sign[1], "Props · outfits · hats"), transparent: true, toneMapped: false, depthWrite: false })); sg.position.set(0, 4.3, -1.6); g.add(sg);
  hoverRing(g, 4.4, 3.4); g.userData.ring.position.z = 0.4; decal(M.pool, x, z + 0.5, 9, 7, 0.005);
  shadowy(g); return g;
}
function doorway(parent, x, z, info, title, sub, col, style) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = info; parent.add(g); picks.push(g);
  const frameM = style === 'classic' ? M.gold : M.metal;
  const frame = new THREE.Mesh(new RoundedBoxGeometry(2.9, 4.4, 0.4, 3, 0.1), frameM); frame.position.y = 2.2; g.add(frame);
  const leafM = style === 'portal' ? new THREE.MeshPhysicalMaterial({ color: 0x241046, roughness: 0.3, clearcoat: 0.9, emissive: 0x2a0f5c, emissiveIntensity: 0.6 }) : style === 'classic' ? new THREE.MeshPhysicalMaterial({ color: 0x0f6b3a, roughness: 0.4, clearcoat: 0.8 }) : new THREE.MeshPhysicalMaterial({ color: T.dark ? 0x2b2f36 : 0x3a1a0c, roughness: 0.35, clearcoat: 0.8 });
  for (const sx of [-1, 1]) { const leaf = new THREE.Mesh(new RoundedBoxGeometry(1.15, 3.9, 0.22, 3, 0.04), leafM); leaf.position.set(sx * 0.6, 2.0, 0.14); g.add(leaf);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), M.gold); knob.position.set(sx * 0.16, 2.0, 0.3); g.add(knob);
    const panel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 6, 4), M.gold); panel.rotation.z = Math.PI / 4; panel.scale.set(1, 2.6, 1); panel.position.set(sx * 0.6, 2.2, 0.26); g.add(panel); }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.06), new THREE.MeshBasicMaterial({ color: new THREE.Color(col), toneMapped: false })); glow.position.set(0, 0.06, 0.32); g.add(glow);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), new THREE.MeshBasicMaterial({ map: signTex(title, col, sub), transparent: true, toneMapped: false, depthWrite: false })); sg.position.set(0, 5.0, 0.3); g.add(sg);
  hoverRing(g, 2.0, 1.5); g.userData.ring.position.z = 1.3;
  shadowy(g); return g;
}

/* ---------------- room ---------------- */

/* ---------------- modern luxury details ---------------- */
function nightWindows() {
  // one wide night panorama (sky glow, moon, far towers, near towers with lit windows); each window shows its own slice
  const city = canvasTex(2048, 900, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#03060f'); gr.addColorStop(0.45, '#0b1630'); gr.addColorStop(0.78, '#24345a'); gr.addColorStop(1, '#4a3a52'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.7})`; const r = Math.random() < 0.08 ? 2 : 1.2; g.fillRect(Math.random() * w, Math.random() * h * 0.5, r, r); }
    // moon with a soft halo
    const mx = w * 0.62, my = h * 0.16, halo = g.createRadialGradient(mx, my, 10, mx, my, 120); halo.addColorStop(0, 'rgba(255,248,225,.45)'); halo.addColorStop(1, 'rgba(255,248,225,0)'); g.fillStyle = halo; g.fillRect(mx - 130, my - 130, 260, 260);
    g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(mx, my, 26, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(200,190,170,.35)'; g.beginPath(); g.arc(mx - 7, my - 4, 6, 0, Math.PI * 2); g.arc(mx + 8, my + 7, 4, 0, Math.PI * 2); g.fill();
    // city glow on the horizon
    const hg = g.createLinearGradient(0, h * 0.55, 0, h); hg.addColorStop(0, 'rgba(255,170,90,0)'); hg.addColorStop(1, 'rgba(255,170,90,.28)'); g.fillStyle = hg; g.fillRect(0, h * 0.55, w, h * 0.45);
    // far towers (hazy blue)
    let x = 0; while (x < w) { const bw = 30 + Math.random() * 60, bh = 160 + Math.random() * 300; g.fillStyle = '#16223e'; g.fillRect(x, h - bh, bw, bh);
      for (let yy = h - bh + 8; yy < h; yy += 11) for (let xx = x + 4; xx < x + bw - 4; xx += 8) if (Math.random() < 0.18) { g.fillStyle = 'rgba(255,214,150,.35)'; g.fillRect(xx, yy, 3, 4); } x += bw + 2; }
    // near towers with lit windows, a few spires and red beacons
    x = 0; while (x < w) { const bw = 50 + Math.random() * 90, bh = 260 + Math.random() * 460; g.fillStyle = '#060a13'; g.fillRect(x, h - bh, bw, bh);
      if (Math.random() < 0.3) { g.fillRect(x + bw / 2 - 3, h - bh - 60, 6, 60); g.fillStyle = '#ff3b3b'; g.beginPath(); g.arc(x + bw / 2, h - bh - 62, 3, 0, Math.PI * 2); g.fill(); }
      const warm = Math.random() < 0.7;
      for (let yy = h - bh + 12; yy < h - 8; yy += 15) for (let xx = x + 6; xx < x + bw - 8; xx += 11) if (Math.random() < 0.36) { g.fillStyle = warm ? `rgba(255,${190 + Math.random() * 40},${120 + Math.random() * 50},.9)` : 'rgba(170,210,255,.75)'; g.fillRect(xx, yy, 5, 7); }
      x += bw + 3; }
    g.fillStyle = 'rgba(235,242,255,.9)'; g.fillRect(0, h - 22, w, 22);   // snow on the ledge
  });
  const glassM = new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(255,255,255,.07)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.04)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, toneMapped: false });
  let slice = 0;
  const frameM = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.4, metalness: 0.5 });
  const flakes = [];
  for (const z of [-11, -1.5, 8, 17.5]) for (const sx of [-1, 1]) {
    const x = sx * (WALL_X - 0.08);
    const view = city.clone(); view.repeat.set(0.25, 1); view.offset.x = (slice++ * 0.37) % 0.75; view.needsUpdate = true;
    const WH = T.grand ? 6.8 : 9, WY = T.grand ? 5.4 : 7.2;
    const wdw = new THREE.Mesh(new THREE.PlaneGeometry(4.6, WH), new THREE.MeshBasicMaterial({ map: view, toneMapped: false, fog: false })); wdw.position.set(x, WY, z); wdw.rotation.y = -sx * Math.PI / 2; add(wdw);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, WH), glassM); gl.position.set(x - sx * 0.02, WY, z); gl.rotation.y = -sx * Math.PI / 2; gl.renderOrder = 2; add(gl);
    for (const [w2, h2, dy, dz] of [[0.25, WH + 0.4, 0, -2.4], [0.25, WH + 0.4, 0, 2.4], [5.05, 0.25, WH / 2 + 0.1, 0], [5.05, 0.25, -WH / 2 - 0.1, 0], [0.12, WH, 0, 0]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, h2, w2), frameM); f.position.set(x - sx * 0.05, WY + dy, z + dz); add(f); }
    flakes.push({ x: x - sx * 0.12, z });
  }
  // falling snow seen through the windows
  const N = lite ? 60 : 140, pos = new Float32Array(flakes.length * N * 3), speed = new Float32Array(flakes.length * N);
  flakes.forEach((f, k) => { for (let i = 0; i < N; i++) { const j = (k * N + i); pos[j * 3] = f.x; pos[j * 3 + 1] = 2.2 + Math.random() * 6.4; pos[j * 3 + 2] = f.z + (Math.random() - 0.5) * 4.4; speed[j] = 0.4 + Math.random() * 0.7; } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0.9, depthWrite: false })); add(snow);
  let last = 0;
  anim.push(t => { const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; const a = geo.attributes.position.array;
    for (let j = 0; j < speed.length; j++) { a[j * 3 + 1] -= speed[j] * dt; a[j * 3 + 2] += Math.sin(t * 0.001 + j) * 0.002; if (a[j * 3 + 1] < 2.2) a[j * 3 + 1] = T.grand ? 8.6 : 11.6; }
    geo.attributes.position.needsUpdate = true; });
}
function ceilingCove() {
  // warm light lines around the ceiling and brass ring pendants over the main tables
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false });
  for (const [x, z, w, d] of [[0, WALL_Z + 0.6, WALL_X * 2 - 2, 0.12], [-WALL_X + 0.6, 3.5, 0.12, 41], [WALL_X - 0.6, 3.5, 0.12, 41]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), glow); b.position.set(x, ceilH() - 0.6, z); add(b); }
  const ringM = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.25 }), lightM = new THREE.MeshBasicMaterial({ color: 0xffe3b8, toneMapped: false });
  for (const [x, z, r] of [[0, -6, 3.2]].concat(LAYOUT.filter(L => L.game !== 'slots').map(L => [L.x, L.z, L.game === 'poker' ? 2.2 : 1.7]))) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 10, 72), ringM); ring.rotation.x = Math.PI / 2; ring.position.set(x, z === -6 ? 10.5 : 7.4, z); add(ring);
    const lit = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 6, 72), lightM); lit.rotation.x = Math.PI / 2; lit.position.set(x, (z === -6 ? 10.5 : 7.4) - 0.07, z); add(lit);
    const top = ceilH(); for (const a of [0, 2.1, 4.2]) { const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, Math.max(0.1, top - (z === -6 ? 10.5 : 7.4)), 4), ringM); wire.position.set(x + Math.cos(a) * r, (top + (z === -6 ? 10.5 : 7.4)) / 2, z + Math.sin(a) * r); add(wire); }
  }
}
/* ---------------- Christmas ---------------- */
const TREE = { x: 7.4, z: -9.8 };
let xtags = [], giftObjs = [], giftState = { opened: [], today: false, live: false };
function xmas() {
  const g = new THREE.Group(); g.position.set(TREE.x, 0, TREE.z); add(g);
  const fir = firTree(); fir.scale.setScalar(1.3); g.add(fir);
  // nine presents in front of the tree, every one a different design
  giftObjs = [];
  const spots = [[-2.2, 1.3], [-1.1, 2.1], [0.2, 2.5], [1.4, 2.1], [2.4, 1.2], [-1.7, 3.1], [-0.4, 3.5], [0.9, 3.4], [2.1, 2.9]];
  for (let i = 0; i < 9; i++) {
    const box = giftModel(i, 0.78); box.position.set(spots[i][0] * 1.25, 0, spots[i][1] * 1.25); box.rotation.y = ((i * 53) % 7 - 3) * 0.12;
    box.userData.i = i; g.add(shadowy(box)); giftObjs.push(box);
  }
  g.userData = { kind: 'gifts', label: 'HOLIDAY GIFTS' }; picks.push(g);
  xtags.push(nameTag(scene, 'HOLIDAY GIFTS', TREE.x, T.grand ? 9.6 : 11, TREE.z, '#e9c98a', 'Open one a day'));
  // string lights along the back wall and the side walls
  const sm = new THREE.MeshBasicMaterial({ color: 0xffe6b0, toneMapped: false });
  for (let k = 0; k < 66; k++) { const x = -32.5 + k; const y = ceilH() - 2.8 - Math.abs(Math.sin(k / 66 * Math.PI * 11)) * 0.8; inst('xl', () => new THREE.SphereGeometry(0.07, 6, 5), sm, M4(x, y, WALL_Z + 0.3), { noShadow: true }); }
  for (const sx of [-1, 1]) for (let k = 0; k < 40; k++) { const z = -15 + k; const y = ceilH() - 2.8 - Math.abs(Math.sin(k / 40 * Math.PI * 7)) * 0.8; inst('xl', () => new THREE.SphereGeometry(0.07, 6, 5), sm, M4(sx * (WALL_X - 0.3), y, z), { noShadow: true }); }
  // wreaths on the columns
  const wreathM = new THREE.MeshStandardMaterial({ color: 0x1d5a3a, roughness: 0.8 }), bowM = new THREE.MeshStandardMaterial({ color: 0xb3243a, roughness: 0.5 });
  for (const sx of [-1, 1]) for (const z of [-15.5, -6.2, 3.2, 12.7, 22]) { const x = sx * (WALL_X - 1.9); const wr = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.16, 10, 28), wreathM); wr.position.set(x, 5.2, z); wr.rotation.y = Math.PI / 2; add(wr); const bw = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), bowM); bw.position.set(x - sx * 0.1, 4.75, z); add(bw); }
  setGifts(giftState);
  anim.push(t => { if (!giftState.live || giftState.today) return; giftObjs.forEach((b, i) => { if (!b.userData.open) b.userData.lid.position.y = b.userData.h + Math.max(0, Math.sin(t * 0.004 + i)) * 0.04; }); });
}
// A full fir: layered branches with ragged drooping tips, needle tufts, a gold garland, glass baubles, warm lights and a star.
function firTree() {
  const g = new THREE.Group(), rnd = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(42);
  const dark = new THREE.Color('#0b2a1c'), mid = new THREE.Color('#1c5236'), tip = new THREE.Color('#3f7d52'), frost = new THREE.Color('#dfe9e2');
  const tiers = 10, base = 1.05, top = 7.6, step = (top - base) / tiers;
  const needles = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 }), innerM = new THREE.MeshStandardMaterial({ color: dark, roughness: 1 });
  const surf = [];   // [y, radius] samples on the outside of the tree, for decorations
  for (let k = 0; k < tiers; k++) {
    const f = k / (tiers - 1), r = 2.55 * (1 - f * 0.86) + 0.12, h = 1.55 - f * 0.55, y = base + k * step + h * 0.5;
    const geo = new THREE.ConeGeometry(r, h, 56, 5, true), pos = geo.attributes.position, col = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), yy = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x), down = (h / 2 - yy) / h;   // 0 at tip, 1 at rim
      const jag = 1 + (0.13 * Math.sin(a * 14 + k * 1.7) + 0.07 * Math.sin(a * 31 + k)) * down * down;
      pos.setXYZ(i, x * jag, yy - 0.22 * down * down * jag, z * jag);
      const c = dark.clone().lerp(mid, Math.min(1, down * 1.3)).lerp(tip, Math.max(0, down - 0.6) * 1.6);
      if (down > 0.8 && Math.sin(a * 9 + k * 3) > 0.8) c.lerp(frost, 0.16);
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, needles); m.position.y = y; m.rotation.y = k * 0.7; g.add(shadowy(m));
    const inner = new THREE.Mesh(new THREE.ConeGeometry(r * 0.8, h * 0.9, 24, 1), innerM); inner.position.y = y - 0.05; g.add(inner);
    surf.push([y - h * 0.5, r, y + h * 0.5]);
  }
  // needle tufts poking out of every tier edge
  const tuftN = surf.reduce((n, [, r]) => n + Math.round(14 + r * 14), 0);
  const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.11, 0.55, 6, 1), new THREE.MeshStandardMaterial({ roughness: 0.85 }), tuftN); let ti = 0;
  surf.forEach(([y0, r], k) => { const n = Math.round(14 + r * 14); for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2 + rnd() * 0.3, rr = r * (0.92 + rnd() * 0.12);
    // point the tuft outward and a little down
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a), -0.35, Math.sin(a)).normalize());
    tufts.setMatrixAt(ti, new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * rr, y0 + 0.02 + rnd() * 0.1, Math.sin(a) * rr), q, new THREE.Vector3(1, 1 + rnd() * 0.4, 1)));
    tufts.setColorAt(ti, tip.clone().lerp(mid, rnd() * 0.7)); ti++; } });
  g.add(tufts);
  const onTree = (f, a, out) => { const y = base + f * (top - base); const k = Math.min(tiers - 1, Math.max(0, Math.floor((y - base) / step))); const [y0, r, y1] = surf[k]; const rr = r * (0.35 + 0.65 * (y1 - y) / (y1 - y0)) + (out || 0); return new THREE.Vector3(Math.cos(a) * rr, y - 0.05, Math.sin(a) * rr); };
  // gold garland spiralling up
  const pts = []; for (let i = 0; i <= 160; i++) { const f = 0.04 + i / 160 * 0.86; pts.push(onTree(f, f * Math.PI * 9, 0.08)); }
  const garland = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.035, 6), new THREE.MeshStandardMaterial({ color: 0xd9b35a, metalness: 1, roughness: 0.25 })); g.add(garland);
  // glass and metal baubles
  const pal = ['#c9a24a', '#a51f33', '#e9e1d2', '#1f8a80', '#c9a24a', '#7a1426', '#d8c7a0'];
  const bn = 70, baubles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshPhysicalMaterial({ metalness: 0.85, roughness: 0.12, clearcoat: 1 }), bn);
  for (let i = 0; i < bn; i++) { const f = 0.03 + rnd() * 0.85, a = rnd() * Math.PI * 2, p = onTree(f, a, 0.02), sc = 0.1 + rnd() * 0.08 * (1 - f * 0.5);
    baubles.setMatrixAt(i, new THREE.Matrix4().compose(p.setY(p.y - 0.08), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc))); baubles.setColorAt(i, new THREE.Color(pal[i % pal.length])); }
  g.add(baubles);
  // warm fairy lights, two sets twinkling against each other
  const ga = new THREE.SphereGeometry(0.045, 8, 6), bulbA = new THREE.MeshBasicMaterial({ color: 0xffe2a8, toneMapped: false }), bulbB = bulbA.clone(), nb = 220, la = new THREE.InstancedMesh(ga, bulbA, nb / 2), lb = new THREE.InstancedMesh(ga, bulbB, nb / 2);
  for (let i = 0; i < nb; i++) { const f = 0.02 + (i / nb) * 0.9, p = onTree(f, f * Math.PI * 23 + rnd(), 0.06); (i % 2 ? lb : la).setMatrixAt(i >> 1, M4(p.x, p.y, p.z)); }
  g.add(la, lb);
  anim.push(t => { const k = 0.6 + 0.4 * Math.sin(t * 0.0025); bulbA.color.setRGB(1, 0.88 * k + 0.1, 0.62 * k); bulbB.color.setRGB(1, 0.88 * (1.1 - k * 0.5), 0.62 * (1.1 - k * 0.5)); });
  // star with a soft glow
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? 0.17 : 0.42; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 3 }); sg.center();
  const star = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0xf3cf72, metalness: 1, roughness: 0.2, emissive: 0xffc560, emissiveIntensity: 0.9 })); star.position.y = top + 0.45; g.add(star);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,214,140,.9)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  glow.scale.set(2.2, 2.2, 1); glow.position.y = top + 0.45; g.add(glow);
  anim.push(t => { star.rotation.y = Math.sin(t * 0.0006) * 0.5; glow.material.opacity = 0.75 + 0.25 * Math.sin(t * 0.002); });
  // brass planter and trunk
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.28 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, 0.95, 40), brass); pot.position.y = 0.48; g.add(shadowy(pot));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 10, 40), brass); rim.rotation.x = Math.PI / 2; rim.position.y = 0.95; g.add(rim);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.6, 12), new THREE.MeshStandardMaterial({ color: 0x3b2414, roughness: 0.9 })); trunk.position.y = 1.15; g.add(trunk);
  return mergeStatic(g, [star]);
}
// Fewer draw calls: fold the still parts of a group into one mesh per material (phones and laptops thank us).
function mergeStatic(root, keep) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), byMat = new Map(), m = new THREE.Matrix4(), nm = new THREE.Matrix3();
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material)) return;
    for (let p = o; p && p !== root; p = p.parent) if ((keep && keep.includes(p)) || p.userData.dyn) return;
    // meshes whose materials look the same merge together even if each was given its own material object (far fewer draw calls)
    const m0 = o.material, h = c => c ? c.getHexString() : '', k = m0.transparent || m0.userData.live ? m0.uuid : [m0.type, h(m0.color), m0.roughness, m0.metalness, h(m0.emissive), m0.emissiveIntensity, m0.side, m0.map && m0.map.uuid, m0.normalMap && m0.normalMap.uuid, m0.roughnessMap && m0.roughnessMap.uuid, m0.toneMapped, m0.depthWrite, m0.depthTest, m0.clearcoat, m0.transmission, m0.vertexColors, m0.flatShading, m0.alphaTest].join('|');
    let e = byMat.get(k); if (!e) byMat.set(k, e = { mat: m0, list: [] }); e.list.push(o);
  });
  for (const { mat, list } of byMat.values()) {
    if (list.length < 2) continue;
    const hasCol = list.some(o => o.geometry.attributes.color); let cast = false, all = 0, tri = 0, w = 0, t = 0; for (const o of list) { const g = o.geometry, p = g.attributes.position.count; all += p; tri += g.index ? g.index.count : p; }
    const pos = new Float32Array(all * 3), nor = new Float32Array(all * 3), uv = new Float32Array(all * 2), col = hasCol ? new Float32Array(all * 3) : null, idx = all > 65535 ? new Uint32Array(tri) : new Uint16Array(tri);
    // the numbers of one attribute as a plain list (nearly always it already is one)
    const nums = (a, k) => { if (!a) return null; if (a.array instanceof Float32Array && !a.isInterleavedBufferAttribute && !a.normalized && a.itemSize === k) return a.array; const F = new Float32Array(a.count * k); for (let q = 0; q < a.count; q++) { F[q * k] = a.getX(q); F[q * k + 1] = a.getY(q); if (k > 2) F[q * k + 2] = a.getZ(q); } return F; };
    for (const o of list) {
      const a = o.geometry.attributes, ix = o.geometry.index && o.geometry.index.array, P = nums(a.position, 3), N = nums(a.normal, 3), U = nums(a.uv, 2), C = hasCol ? nums(a.color, 3) : null, cnt = a.position.count;
      if (ix) for (let i = 0; i < ix.length; i++) idx[t++] = w + ix[i]; else for (let i = 0; i < cnt; i++) idx[t++] = w + i;
      m.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m); const e = m.elements, q = nm.elements;
      for (let i = 0; i < cnt; i++, w++) {
        const v = i, v3 = v * 3, w3 = w * 3, x = P[v3], y = P[v3 + 1], z = P[v3 + 2];
        pos[w3] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[w3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[w3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        if (N) { const X = N[v3], Y = N[v3 + 1], Z = N[v3 + 2], a1 = q[0] * X + q[3] * Y + q[6] * Z, b1 = q[1] * X + q[4] * Y + q[7] * Z, c1 = q[2] * X + q[5] * Y + q[8] * Z, l = Math.sqrt(a1 * a1 + b1 * b1 + c1 * c1) || 1; nor[w3] = a1 / l; nor[w3 + 1] = b1 / l; nor[w3 + 2] = c1 / l; } else nor[w3 + 1] = 1;
        if (U) { uv[w * 2] = U[v * 2]; uv[w * 2 + 1] = U[v * 2 + 1]; }
        if (col) { if (C) { col[w3] = C[v3]; col[w3 + 1] = C[v3 + 1]; col[w3 + 2] = C[v3 + 2]; } else col[w3] = col[w3 + 1] = col[w3 + 2] = 1; }
      }
      cast = cast || o.castShadow; o.parent.remove(o);
    }
    const geo = new THREE.BufferGeometry(); geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    if (hasCol) geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = cast && !lite; mesh.receiveShadow = !lite; root.add(mesh);
  }
  return root;
}
// The nine presents: different shapes, papers, ribbons and bows. Lid (with the bow) is its own group so it can fly off.
const GIFT_DESIGNS = [
  { shape: 'cube', paper: 'snow', a: '#0d5f5b', b: '#e9cf8f', ribbon: '#d9b35a', bow: 'big' },
  { shape: 'tall', paper: 'cane', a: '#b3243a', b: '#f6f1e7', ribbon: '#1d6b45', bow: 'big' },
  { shape: 'tin', paper: 'dots', a: '#f3eee4', b: '#c0283c', ribbon: '#c0283c', bow: 'rosette' },
  { shape: 'wide', paper: 'stars', a: '#18305f', b: '#dfe6f2', ribbon: '#cfd6e2', bow: 'big' },
  { shape: 'cube', paper: 'kraft', a: '#b98d5c', b: '#8c6440', ribbon: '#efe6d4', bow: 'holly' },
  { shape: 'cube', paper: 'zig', a: '#17181c', b: '#d9b35a', ribbon: '#d9b35a', bow: 'rosette' },
  { shape: 'hex', paper: 'glitter', a: '#6b3fa6', b: '#f2b8e6', ribbon: '#f2b8e6', bow: 'big' },
  { shape: 'cube', paper: 'plaid', a: '#1f6b3f', b: '#b3243a', ribbon: '#b3243a', bow: 'big' },
  { shape: 'stack', paper: 'stripe', a: '#e0682a', b: '#fff4e6', ribbon: '#fff4e6', bow: 'rosette' }
];
const paperCache = {};
function giftPaper(d) {
  const key = d.paper + d.a + d.b; if (paperCache[key]) return paperCache[key];
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = d.a; g.fillRect(0, 0, w, h); g.fillStyle = d.b; g.strokeStyle = d.b;
    if (d.paper === 'snow') { g.lineWidth = 3; g.lineCap = 'round'; for (const [x, y, r] of [[64, 64, 26], [192, 160, 30], [180, 40, 14], [50, 190, 16], [120, 120, 10], [230, 230, 12]]) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); const mx = x + Math.cos(a) * r * 0.6, my = y + Math.sin(a) * r * 0.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a + s * 0.7) * r * 0.3, my + Math.sin(a + s * 0.7) * r * 0.3); g.stroke(); } } }
    else if (d.paper === 'cane') { for (let i = -8; i < 8; i++) { g.beginPath(); g.moveTo(i * 40, 0); g.lineTo(i * 40 + 18, 0); g.lineTo(i * 40 + 18 + h, h); g.lineTo(i * 40 + h, h); g.fill(); } }
    else if (d.paper === 'dots') { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 64 + (y % 2) * 32 + 16, y * 64 + 32, 12, 0, 7); g.fill(); } }
    else if (d.paper === 'stars') { const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }; for (const [x, y, r] of [[50, 50, 18], [170, 80, 12], [110, 160, 22], [220, 200, 14], [30, 210, 10], [210, 20, 9]]) star(x, y, r); }
    else if (d.paper === 'kraft') { noise(g, w, h, 3000, 0.08); g.globalAlpha = 0.15; for (let i = 0; i < 30; i++) { g.fillRect(0, Math.random() * h, w, 1); } g.globalAlpha = 1; }
    else if (d.paper === 'zig') { g.lineWidth = 6; for (let y = 32; y < h; y += 64) { g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + ((x / 32) % 2 ? -14 : 14)); g.stroke(); } }
    else if (d.paper === 'glitter') { for (let i = 0; i < 900; i++) { g.globalAlpha = 0.25 + Math.random() * 0.6; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.globalAlpha = 1; }
    else if (d.paper === 'plaid') { g.globalAlpha = 0.55; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 20, 0, 22, h); g.fillRect(0, i * 64 + 20, w, 22); } g.globalAlpha = 0.5; g.fillStyle = '#0d2a1a'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 52, 0, 4, h); g.fillRect(0, i * 64 + 52, w, 4); } g.globalAlpha = 1; }
    else if (d.paper === 'stripe') { for (let x = 0; x < w; x += 42) g.fillRect(x, 0, 14, h); }
  });
  return (paperCache[key] = t);
}
function giftModel(i, s) {
  const d = GIFT_DESIGNS[i % GIFT_DESIGNS.length], g = new THREE.Group(), lid = new THREE.Group();
  const paper = new THREE.MeshPhysicalMaterial({ map: giftPaper(d), roughness: d.paper === 'kraft' ? 0.85 : 0.4, clearcoat: d.paper === 'kraft' ? 0 : 0.6, clearcoatRoughness: 0.3, metalness: d.paper === 'glitter' ? 0.3 : 0 });
  const rib = new THREE.MeshStandardMaterial({ color: d.ribbon, roughness: 0.3, metalness: d.ribbon === '#d9b35a' || d.ribbon === '#cfd6e2' ? 0.8 : 0.15 });
  const W = s * (d.shape === 'wide' ? 1.45 : d.shape === 'tall' ? 0.78 : 1), H = s * (d.shape === 'tall' ? 1.45 : d.shape === 'wide' ? 0.55 : d.shape === 'stack' ? 0.62 : 0.85), D = s * (d.shape === 'wide' ? 1.05 : d.shape === 'tall' ? 0.78 : 1);
  const lidH = Math.min(H, s) * 0.2;
  if (d.shape === 'tin' || d.shape === 'hex') {
    const seg = d.shape === 'hex' ? 6 : 40, r = W * 0.55;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, H - lidH * 0.5, seg), paper); body.position.y = (H - lidH * 0.5) / 2; g.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, H * 0.14, seg, 1, true), rib); band.position.y = H * 0.45; g.add(band);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.06, lidH, seg), paper); lid.add(cap);
  } else {
    const body = new THREE.Mesh(new RoundedBoxGeometry(W, H - lidH * 0.5, D, 3, 0.025 * s), paper); body.position.y = (H - lidH * 0.5) / 2; g.add(body);
    for (const ry of [0, Math.PI / 2]) { const band = new THREE.Mesh(new THREE.BoxGeometry((ry ? D : W) * 1.012, H - lidH * 0.5, s * 0.11), rib); band.position.y = (H - lidH * 0.5) / 2; band.rotation.y = ry; g.add(band); }
    const cap = new THREE.Mesh(new RoundedBoxGeometry(W * 1.05, lidH, D * 1.05, 3, 0.02 * s), paper); lid.add(cap);
    for (const ry of [0, Math.PI / 2]) { const band = new THREE.Mesh(new THREE.BoxGeometry((ry ? D : W) * 1.06, lidH * 1.03, s * 0.11), rib); band.rotation.y = ry; lid.add(band); }
    if (d.shape === 'stack') { const s2 = s * 0.6, top = new THREE.Mesh(new RoundedBoxGeometry(s2, s2 * 0.75, s2, 3, 0.02 * s), paper); top.position.y = lidH / 2 + s2 * 0.375; top.rotation.y = 0.5; lid.add(top);
      for (const ry of [0.5, 0.5 + Math.PI / 2]) { const band = new THREE.Mesh(new THREE.BoxGeometry(s2 * 1.012, s2 * 0.75, s * 0.08), rib); band.position.y = top.position.y; band.rotation.y = ry; lid.add(band); } }
  }
  const bowY = lidH / 2 + (d.shape === 'stack' ? s * 0.45 : 0);
  const bow = new THREE.Group(); bow.position.y = bowY; bow.scale.setScalar(d.bow === 'holly' ? 1.5 : 1.45); lid.add(bow);
  if (d.bow === 'big') {
    for (const sx of [-1, 1]) { const loop = new THREE.Mesh(new THREE.TorusGeometry(s * 0.17, s * 0.045, 10, 24), rib); loop.scale.set(1, 0.75, 0.55); loop.position.set(sx * s * 0.16, s * 0.1, 0); loop.rotation.set(0, sx * 0.35, sx * 0.45); bow.add(loop);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(s * 0.09, s * 0.012, s * 0.32), rib); tail.position.set(sx * s * 0.08, 0.01, s * 0.16); tail.rotation.y = sx * 0.4; bow.add(tail); }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(s * 0.07, 12, 10), rib); knot.position.y = s * 0.06; bow.add(knot);
  } else if (d.bow === 'rosette') {
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, loop = new THREE.Mesh(new THREE.TorusGeometry(s * 0.1, s * 0.028, 8, 18), rib); loop.scale.set(1, 0.6, 1); loop.position.set(Math.cos(a) * s * 0.1, s * 0.07 + (k % 2) * s * 0.04, Math.sin(a) * s * 0.1); loop.rotation.set(Math.PI / 2 - 0.6, 0, 0); loop.rotation.y = -a; loop.rotateX(0.9); bow.add(loop); }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(s * 0.06, 12, 10), rib); knot.position.y = s * 0.12; bow.add(knot);
  } else {   // holly sprig with berries
    const leaf = new THREE.MeshStandardMaterial({ color: '#1f6b3a', roughness: 0.5 }), berry = new THREE.MeshStandardMaterial({ color: '#c41e2f', roughness: 0.25 });
    for (const a of [0.4, 2.6, 4.4]) { const l = new THREE.Mesh(new THREE.SphereGeometry(s * 0.12, 10, 8), leaf); l.scale.set(1, 0.15, 0.45); l.position.set(Math.cos(a) * s * 0.11, s * 0.03, Math.sin(a) * s * 0.11); l.rotation.y = -a; bow.add(l); }
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(s * 0.045, 10, 8), berry); b.position.set((k - 1) * s * 0.05, s * 0.07, (k % 2) * s * 0.04); bow.add(b); }
    const twine = new THREE.Mesh(new THREE.TorusGeometry(s * 0.08, s * 0.012, 6, 16), rib); twine.rotation.x = Math.PI / 2; twine.position.y = s * 0.01; bow.add(twine);
  }
  const h = H - lidH * 0.5 + lidH / 2; lid.position.y = h; g.add(lid);
  mergeStatic(lid); mergeStatic(g, [lid]);
  g.userData.lid = lid; g.userData.h = h; g.userData.s = s;
  return g;
}
// Pictures of the nine presents for the gift picker: the box and its lid as separate images so the lid can fly off.
let giftArtP = null;
function giftArt() {
  if (giftArtP) return giftArtP;
  giftArtP = new Promise(res => {
    const out = { body: [], lid: [] };
    try {
      const S = 360, rr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      rr.setPixelRatio(1); rr.setSize(S, S, false); rr.toneMapping = THREE.ACESFilmicToneMapping; rr.toneMappingExposure = 1.0; rr.outputColorSpace = THREE.SRGBColorSpace;
      const sc = new THREE.Scene(), pm = new THREE.PMREMGenerator(rr); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      const key = new THREE.DirectionalLight(0xfff1dc, 2.2); key.position.set(2.5, 4, 3); sc.add(key); sc.add(new THREE.HemisphereLight(0xffffff, 0x223344, 0.5));
      const cam2 = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
      let i = 0;
      const one = () => {
        if (i >= GIFT_DESIGNS.length) { pm.dispose(); rr.dispose(); try { rr.forceContextLoss(); } catch (e) {} res(out); return; }
        const m = giftModel(i, 1); m.rotation.y = -0.55; sc.add(m);
        const bb = new THREE.Box3().setFromObject(m), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()), r = Math.max(sz.x, sz.y * 1.25, sz.z) * 0.5 + 0.25;
        const dist = r / Math.sin(cam2.fov * Math.PI / 360) * 0.95; cam2.position.set(c.x, c.y + dist * 0.42, c.z + dist * 0.9); cam2.lookAt(c.x, c.y - 0.04, c.z);
        const lid = m.userData.lid;
        lid.visible = false; rr.render(sc, cam2); out.body.push(rr.domElement.toDataURL('image/png'));
        lid.visible = true; m.children.forEach(o => { if (o !== lid) o.visible = false; }); rr.render(sc, cam2); out.lid.push(rr.domElement.toDataURL('image/png'));
        sc.remove(m); i++; setTimeout(one, 0);
      };
      one();
    } catch (e) { console.warn('gift art', e); res(null); }
  });
  return giftArtP;
}
// opened gifts lose their lid and sit lower; gifts you can open today gently bob
function setGifts(st) {
  giftState = st || giftState;
  giftObjs.forEach((b, i) => { const op = (giftState.opened || []).indexOf(i) >= 0; b.userData.lid.visible = !op; b.userData.open = op; b.scale.setScalar(op ? 0.85 : 1); });
}
const ceilH = () => (T.grand ? (G5ON ? 24 : 11) : 19);
function room() {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(140, 110), new THREE.MeshPhysicalMaterial({ map: floorTex(), roughness: T.floor === 'gloss' ? 0.32 : T.floor === 'darkmarble' ? 0.22 : T.floor === 'marble' ? 0.18 : T.floor === 'tile' ? 0.5 : 0.85, metalness: T.floor === 'gloss' ? 0.3 : 0, clearcoat: (T.floor === 'marble' || T.floor === 'darkmarble' || T.floor === 'gloss' || T.floor === 'wood') ? 0.6 : 0, clearcoatRoughness: T.floor === 'marble' || T.floor === 'darkmarble' ? 0.18 : 0.45 }));
  floor.material.envMapIntensity = 0.45; if (T.floor === 'darkmarble') { floor.material.clearcoat = 0.35; floor.material.clearcoatRoughness = 0.42; floor.material.roughness = 0.3; }   // keeps the studio-light reflections from flaring on the glossy floor
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = !lite; add(floor);
  // a big inlaid medallion around the wheel
  const med = new THREE.Mesh(new THREE.RingGeometry(5.4, 5.7, 96), new THREE.MeshBasicMaterial({ color: T.trim || 0xd9b35a, transparent: true, opacity: 0.8 })); med.rotation.x = -Math.PI / 2; med.position.set(0, 0.01, -6); add(med);
  const med2 = new THREE.Mesh(new THREE.RingGeometry(6.2, 6.3, 96), new THREE.MeshBasicMaterial({ color: T.trim || 0xd9b35a, transparent: true, opacity: 0.6 })); med2.rotation.x = -Math.PI / 2; med2.position.set(0, 0.01, -6); add(med2);
  const wallCol = T.wall || '#efe3cf';
  const wallTex = T.walls === 'walnut' ? canvasTex(1024, 512, (g, w, h) => {
    for (let i = 0; i < 32; i++) { const x = i * 32, c = new THREE.Color(wallCol).offsetHSL(0, 0, (Math.random() - 0.5) * 0.04); g.fillStyle = '#' + c.getHexString(); g.fillRect(x, 0, 32, h);
      for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(20,10,4,${0.08 + Math.random() * 0.1})`; g.lineWidth = 1; g.beginPath(); const xx = x + Math.random() * 30; g.moveTo(xx, 0); g.bezierCurveTo(xx + 4, h / 3, xx - 4, 2 * h / 3, xx + 2, h); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 30, 0, 2, h); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h * 0.74, w, h * 0.26);
    g.fillStyle = '#' + new THREE.Color(T.trim).getHexString(); g.fillRect(0, h * 0.735, w, 5); g.globalAlpha = 0.5; g.fillRect(0, h * 0.08, w, 3); g.globalAlpha = 1;
  }, [6, 1]) : canvasTex(1024, 512, (g, w, h) => { g.fillStyle = wallCol; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, h * 0.62, w, h * 0.38);
    g.strokeStyle = '#' + new THREE.Color(T.trim || 0xd9b35a).getHexString(); g.lineWidth = 6; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(0, h * 0.62); g.lineTo(w, h * 0.62); g.stroke();
    g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.strokeRect(i * 256 + 26, h * 0.68, 204, h * 0.26); g.strokeRect(i * 256 + 26, h * 0.1, 204, h * 0.44); } g.globalAlpha = 1; noise(g, w, h, 8000, 0.04); }, [6, 1]);
  const wm = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.8 });
  const wallH = T.sky ? 6.5 : ceilH(), CH = ceilH();
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2, wallH), wm); bw.position.set(0, wallH / 2, WALL_Z); add(bw);
  if (T.sky) { const cap = new THREE.Mesh(new THREE.BoxGeometry(WALL_X * 2, 0.3, 0.6), M.metal); cap.position.set(0, wallH, WALL_Z); add(cap); }
  if (!T.sky) {
    for (const [x, ry] of [[-WALL_X, Math.PI / 2], [WALL_X, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(50, CH), wm); m.position.set(x, CH / 2, 8); m.rotation.y = ry; add(m); }
    const fw = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2, CH), wm); fw.position.set(0, CH / 2, 29); fw.rotation.y = Math.PI; add(fw); entrance();   // the entrance wall behind you (see-through from outside, so the camera never gets stuck behind it)
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2, 60), new THREE.MeshStandardMaterial({ color: T.ceil, roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, CH, 8); add(ceil); if (T.grand) grandCeiling(CH);
    if (T.windows === 'night') nightWindows();
    else if (T.windows) for (let i = 0; i < 3; i++) { const z = -11 + i * 9; for (const sx of [-1, 1]) { const wdw = new THREE.Mesh(new THREE.PlaneGeometry(5, 9), new THREE.MeshBasicMaterial({ color: 0xe6f6ff, toneMapped: false })); wdw.position.set(sx * (WALL_X - 0.1), 7.5, z); wdw.rotation.y = -sx * Math.PI / 2; add(wdw); } }
    if (T.cove) ceilingCove();
    // columns along the side walls
    const colM = T.columns === 'bronze' ? new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.45, metalness: 0.3 }) : T.columns === 'gold' ? M.metal : T.columns === 'wood' ? M.wood : T.columns === 'neon' ? new THREE.MeshStandardMaterial({ color: 0x120e30, roughness: 0.3 }) : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
    for (const sx of [-1, 1]) for (const z of [-15.5, -6.2, 3.2, 12.7, 22]) { const x = sx * (WALL_X - 1.2);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, CH, 32), colM); c.position.set(x, CH / 2, z); add(shadowy(c));
      for (const y of [0.3, CH - 0.4]) { const cap = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.6, 1.6, 3, 0.1), colM); cap.position.set(x, y, z); add(cap); }
      if (T.neon) for (const y of [2.5, 8, 12.5]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.sign[(z > 0 ? 1 : 0)]), toneMapped: false })); r.rotation.x = Math.PI / 2; r.position.set(x, y, z); add(r); }
    }
  }
  if (T.sky) {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3d63b0'); gr.addColorStop(0.32, '#a48ad8'); gr.addColorStop(0.47, '#ffb27a'); gr.addColorStop(0.52, '#ffe0a8'); gr.addColorStop(1, '#ffe0a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
    add(sky);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(10, 48), new THREE.MeshBasicMaterial({ color: 0xfff1c4, fog: false, toneMapped: false })); sun.position.set(-60, 14, -150); add(sun);
    for (const sx of [-1, 1]) { const glass = new THREE.Mesh(new THREE.PlaneGeometry(40, 1.3), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.3 })); glass.position.set(sx * WALL_X, 0.65, 3); glass.rotation.y = Math.PI / 2; add(glass); const rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 40), M.metal); rail.position.set(sx * WALL_X, 1.32, 3); add(rail); }
    const leafM = new THREE.MeshStandardMaterial({ color: 0x2f8a4a, roughness: 0.7, side: THREE.DoubleSide }), trunkM = new THREE.MeshStandardMaterial({ color: 0x8a6a44, roughness: 0.9 });
    for (const [x, z] of [[-22.5, -15], [22.5, -15], [-22.5, 14], [22.5, 14], [-22.5, -1], [22.5, -1]]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, 1.2, 24), new THREE.MeshStandardMaterial({ color: 0xeee4d2, roughness: 0.6 })); pot.position.set(x, 0.6, z); add(pot);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.24, 6.5, 10), trunkM); tr.position.set(x, 4.1, z); tr.rotation.z = 0.05; add(tr);
      for (let k = 0; k < 9; k++) { const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 3.6, 1, 6), leafM); const pos = leaf.geometry.attributes.position; for (let v = 0; v < pos.count; v++) { const y = pos.getY(v); pos.setZ(v, -0.12 * (y + 1.8) * (y + 1.8)); } leaf.geometry.computeVertexNormals();
        leaf.position.set(x, 7.3, z); leaf.rotation.order = 'YXZ'; leaf.rotation.y = k * Math.PI * 2 / 9; leaf.rotation.x = -1.0; leaf.translateY(1.7); add(leaf); }
    }
    for (let i = 0; i < 3; i++) { const z = -12 + i * 9; for (let k = 0; k < (lite ? 12 : 24); k++) { const kk = lite ? k * 2 : k; const x = -23 + kk * 2, y = 10 - Math.sin(kk / 23 * Math.PI) * 1.4; inst('bulbS', () => new THREE.SphereGeometry(0.11, 8, 6), M.bulb, M4(x, y, z), { noShadow: true }); } }
  }
  if (T.chand) for (const x of [-11, 11]) {
    const crystal = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, clearcoat: 1, emissive: 0xfff3d0, emissiveIntensity: 0.6 });
    for (let r = 0; r < 4; r++) { const rad = 2.1 - r * 0.45, n = 22 - r * 5; const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.05, 8, 64), M.metal); ring.rotation.x = Math.PI / 2; ring.position.set(x, 15.5 - r * 0.55, -8); add(ring);
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2;
        inst('chB', () => new THREE.SphereGeometry(0.09, 10, 8), M.bulb, M4(x + Math.cos(a) * rad, 15.6 - r * 0.55, -8 + Math.sin(a) * rad), { noShadow: true });
        inst('chC' + x, () => new THREE.OctahedronGeometry(0.08), crystal, M4(x + Math.cos(a) * rad, 15.22 - r * 0.55, -8 + Math.sin(a) * rad, 0, 0, 0, 1, 2.2, 1), { noShadow: true }); } }
  }
  if (T.neon) for (const [col, z] of [[T.sign[0], -11.2], [T.sign[1], 11]]) { const st = new THREE.Mesh(new THREE.BoxGeometry(60, 0.03, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(col), toneMapped: false })); st.position.set(0, 0.02, z); add(st); }
  if (T.xmas) xmas();
  // front aisle runner
  if (!T.grand) { const rt = carpetTex('#121318', '#c8a062', '#262832'); rt.repeat.set(2, 5); const runner = new THREE.Mesh(new THREE.PlaneGeometry(8, 21), new THREE.MeshStandardMaterial({ map: rt, roughness: 1 })); runner.rotation.x = -Math.PI / 2; runner.position.set(0, 0.007, 13.5); runner.receiveShadow = !lite; add(runner);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 21), new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 })); e.position.set(sx * 4, 0.02, 13.5); add(e); } }
}


/* ---------------- grand casino dressing (Modern Luxury): carpet, marble aisles, coffered ceiling, poker room walls, pit podium, table signs ---------------- */
// ornate casino carpet: scrolls, medallions and little flowers in gold, teal and wine on deep navy, the way real casino floors look
function grandCarpetTex() {
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#0d1324'; g.fillRect(0, 0, w, h);
    const C = ['#c8a062', '#1f6f6a', '#7a1e2c', '#2c3b6e', '#e9c98a'];
    const tile = 256;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const cx = i * tile + tile / 2, cy = j * tile + tile / 2;
      // big medallion
      g.save(); g.translate(cx, cy);
      for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillStyle = k % 2 ? C[1] : C[2]; g.beginPath(); g.ellipse(0, -46, 15, 40, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = C[0]; g.lineWidth = 3; g.stroke(); }
      g.fillStyle = C[4]; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.fillStyle = C[2]; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill();
      g.strokeStyle = C[0]; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 98, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 106, 0, 7); g.stroke();
      // scrolls around the ring
      for (let k = 0; k < 12; k++) { g.save(); g.rotate(k * Math.PI / 6); g.strokeStyle = k % 2 ? C[1] : C[0]; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -106); g.bezierCurveTo(24, -120, 30, -96, 14, -90); g.stroke(); g.restore(); }
      g.restore();
      // small flowers in the corners between medallions
      g.save(); g.translate(i * tile, j * tile);
      for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillStyle = C[3]; g.beginPath(); g.ellipse(0, -16, 8, 16, 0, 0, 7); g.fill(); g.strokeStyle = C[0]; g.lineWidth = 2; g.stroke(); }
      g.fillStyle = C[4]; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.restore();
    }
    // vines linking everything
    g.strokeStyle = 'rgba(200,160,98,.45)'; g.lineWidth = 3;
    for (let j = 0; j < 4; j++) { g.beginPath(); for (let x = 0; x <= w; x += 16) { const y = j * tile + Math.sin(x / tile * Math.PI * 2) * 22; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    noise(g, w, h, 60000, 0.08);
  }, [16, 11]);
}
function grandFloor() {
  // carpet over the whole floor
  const cm = new THREE.MeshStandardMaterial({ map: grandCarpetTex(), roughness: 0.95 });
  const c = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2, FRONT_Z - WALL_Z + 6), cm); c.rotation.x = -Math.PI / 2; c.position.set(0, 0.003, (FRONT_Z + WALL_Z) / 2 + 2); c.receiveShadow = !lite; add(c);
  // polished marble walkways (the "racetrack"): the way in, a cross aisle, the back promenade and a ring around the wheel
  const mt = canvasTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#7d7468'); gr.addColorStop(1, '#5e574d'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.strokeStyle = Math.random() < 0.3 ? `rgba(214,178,110,${0.15 + Math.random() * 0.2})` : `rgba(230,224,210,${0.05 + Math.random() * 0.12})`; g.lineWidth = 0.5 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.3) * 90; y += (Math.random() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(90,80,64,.5)'; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); }
    noise(g, w, h, 12000, 0.03); });
  const mm = (rx, rz) => { const t = mt.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, rz); return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.32, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.35 }); };
  const brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  const walk = (x, z, w, d) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mm(w / 4, d / 4)); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.009, z); m.receiveShadow = !lite; add(m);
    for (const [ex, ez, ew, ed] of [[x, z - d / 2, w, 0.1], [x, z + d / 2, w, 0.1], [x - w / 2, z, 0.1, d], [x + w / 2, z, 0.1, d]]) inst('wedge', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(ex, 0.015, ez, 0, 0, 0, ew, 0.03, ed), { noShadow: true });
  };
  walk(0, 15.4, 9, 16.2);              // the way in
  walk(0, 15.3, WALL_X * 2 - 6, 3.2);  // cross aisle in front of the poker room and the pit
  walk(0, -11.7, 22, 3.0);             // back promenade by the water wall
  walk(-5.6, 2.6, 2.6, 27.4); walk(5.6, 2.6, 2.6, 27.4);  // side walks along the wheel
  const ring = new THREE.Mesh(new THREE.RingGeometry(6.4, 7.4, 96), mm(4, 1)); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.011, -6); add(ring);
}
// a low coffered ceiling with a grid of downlights and warm cove light: what makes a casino floor feel like a casino
function grandCeiling(CH) {
  const beam = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.6 }), brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  const lightM = new THREE.MeshBasicMaterial({ color: 0xffe2b5, toneMapped: false }), glow = new THREE.MeshBasicMaterial({ color: 0xffc98a, toneMapped: false, transparent: true, opacity: 0.55 });
  const step = 4;
  for (let x = -WALL_X + step; x < WALL_X; x += step) inst('cbeamx', () => new THREE.BoxGeometry(1, 1, 1), beam, M4(x, CH - 0.3, 3.2, 0, 0, 0, 0.35, 0.6, FRONT_Z - WALL_Z + 6), { noShadow: true, ceil: true });
  for (let z = WALL_Z + step; z < FRONT_Z + 5; z += step) inst('cbeamz', () => new THREE.BoxGeometry(1, 1, 1), beam, M4(0, CH - 0.3, z, 0, 0, 0, WALL_X * 2, 0.6, 0.35), { noShadow: true, ceil: true });
  for (let x = -WALL_X + step / 2; x < WALL_X; x += step) for (let z = WALL_Z + step / 2; z < FRONT_Z + 5; z += step) {
    if (Math.hypot(x, z + 6) < 7.5) continue;   // the dome over the wheel
    inst('cdl', () => new THREE.CylinderGeometry(0.22, 0.22, 0.04, 16), lightM, M4(x, CH - 0.03, z), { noShadow: true, ceil: true });
    inst('cdlr', () => new THREE.TorusGeometry(0.27, 0.035, 6, 20), brass, M4(x, CH - 0.04, z, Math.PI / 2), { noShadow: true, ceil: true });
  }
  // a lit dome over the Grand Wheel
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 0.5, 64, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd59a, toneMapped: false, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })); dome.position.set(0, CH - 0.25, -6); dome.userData.ceil = true; add(dome);
  const domeRing = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.08, 8, 96), brass); domeRing.rotation.x = Math.PI / 2; domeRing.position.set(0, CH - 0.52, -6); domeRing.userData.ceil = true; add(domeRing);
  // crystal chandeliers over the poker room and the pit
  const crystal = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, clearcoat: 1, emissive: 0xfff3d0, emissiveIntensity: 0.7 });
  for (const [x, z] of [[-18.5, 4], [18, 4]]) {
    for (let r = 0; r < 4; r++) { const rad = 2.4 - r * 0.5, n = 24 - r * 5, y = CH - 0.9 - r * 0.45;
      const rg = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.045, 8, 64), brass); rg.rotation.x = Math.PI / 2; rg.position.set(x, y, z); add(rg);
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2;
        inst('gchB', () => new THREE.SphereGeometry(0.08, 10, 8), M.bulb, M4(x + Math.cos(a) * rad, y + 0.05, z + Math.sin(a) * rad), { noShadow: true });
        inst('gchC', () => new THREE.OctahedronGeometry(0.075), crystal, M4(x + Math.cos(a) * rad, y - 0.3, z + Math.sin(a) * rad, 0, 0, 0, 1, 2.4, 1), { noShadow: true }); } }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), brass); rod.position.set(x, CH - 0.45, z); add(rod);
  }
  void glow;
}
// the poker room: low walnut walls with glass above, a lit header over the way in, and a host stand
function pokerRoomWalls() {
  const x0 = -30.5, x1 = -6.9, z0 = -5.9, z1 = 13.75, gapA = 1.2, gapB = 7.2;   // way in on the aisle side, between gapA and gapB
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.28 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfd8e0, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const seg = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az), cx = (ax + bx) / 2, cz = (az + bz) / 2, ry = Math.atan2(bx - ax, bz - az);
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, len), wood); w.position.set(cx, 0.55, cz); w.rotation.y = ry; add(shadowy(w));
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, len + 0.02), brass); cap.position.set(cx, 1.13, cz); cap.rotation.y = ry; add(cap);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.1), glass); gl.position.set(cx, 1.72, cz); gl.rotation.y = ry + Math.PI / 2; gl.renderOrder = 3; add(gl);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, len), brass); top.position.set(cx, 2.29, cz); top.rotation.y = ry; add(top);
    const n = Math.max(1, Math.round(len / 2.4)); for (let k = 0; k <= n; k++) { const t = k / n; inst('pwpost', () => new THREE.BoxGeometry(0.07, 1.2, 0.07), brass, M4(ax + (bx - ax) * t, 1.72, az + (bz - az) * t), { noShadow: true }); }
    solids.push({ x: cx, z: cz, rx: Math.abs(bx - ax) / 2 + 0.16, rz: Math.abs(bz - az) / 2 + 0.16 });
  };
  seg(x1, z0, x1, gapA); seg(x1, gapB, x1, z1); seg(x0 + 4.6, z1, x1, z1);
  // lit header over the way in
  const hx = x1, hz = (gapA + gapB) / 2;
  for (const z of [gapA, gapB]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.4, 0.32), wood); p.position.set(hx, 1.7, z); add(shadowy(p)); const pc = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.36), brass); pc.position.set(hx, 3.42, z); add(pc); }
  const hb = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.7, gapB - gapA + 0.4), wood); hb.position.set(hx, 3.75, hz); add(hb);
  const hs = new THREE.Mesh(new THREE.PlaneGeometry(gapB - gapA, (gapB - gapA) / 4), new THREE.MeshBasicMaterial({ map: signTex('POKER ROOM', '#7fe0d6', "Texas Hold'em · tables 1–4"), transparent: true, toneMapped: false, depthWrite: false }));
  hs.position.set(hx + 0.2, 3.75, hz); hs.rotation.y = Math.PI / 2; add(hs);
  // host stand just inside
  const stand = new THREE.Mesh(new RoundedBoxGeometry(1.0, 1.15, 1.6, 3, 0.08), wood); stand.position.set(hx - 1.6, 0.58, gapA + 0.9); add(shadowy(stand));
  const st2 = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.05, 1.66), brass); st2.position.set(hx - 1.6, 1.17, gapA + 0.9); add(st2);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), new THREE.MeshBasicMaterial({ map: boardTex('POKER', ['Table 1  Hold’em', 'Table 2  Hold’em', 'Table 3  Hold’em', 'Table 4  Hold’em'], '#7fe0d6'), toneMapped: false }));
  scr.position.set(hx - 1.6, 1.85, gapA + 0.9); scr.rotation.y = Math.PI / 2; add(scr);
  solids.push({ x: hx - 1.6, z: gapA + 0.9, rx: 0.6, rz: 0.9 });
}
// a small screen with a title and lines (waiting list, pit board)
function boardTex(title, lines, col) {
  return canvasTex(512, 300, (g, w, h) => { g.fillStyle = '#05080e'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = col; g.font = '800 46px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.fillText(title, w / 2, 62);
    g.font = '600 30px Inter, Arial, sans-serif'; g.fillStyle = '#f4efe6'; g.textAlign = 'left'; lines.forEach((l, i) => g.fillText(l, 40, 118 + i * 44)); });
}
// the pit podium in the middle of the table games, where the pit boss watches every table
function pitPodium(x, z) {
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.28 }), top = new THREE.MeshPhysicalMaterial({ color: 0x1a1612, roughness: 0.2, clearcoat: 1 });
  const desk = new THREE.Mesh(new RoundedBoxGeometry(3.4, 1.05, 1.6, 3, 0.12), wood); desk.position.set(x, 0.53, z); add(shadowy(desk));
  const dt = new THREE.Mesh(new RoundedBoxGeometry(3.5, 0.06, 1.7, 2, 0.03), top); dt.position.set(x, 1.08, z); add(dt);
  for (const sx of [-1, 1]) { const mon = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.05), new THREE.MeshStandardMaterial({ color: 0x111, roughness: 0.3 })); mon.position.set(x + sx * 0.8, 1.45, z); add(mon);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.5), new THREE.MeshBasicMaterial({ map: boardTex('PIT', ['BJ 5 · 6', 'In-Between 7 · 8', 'Craps 9', 'Roulette 10'], '#e9c98a'), toneMapped: false })); scr.position.set(x + sx * 0.8, 1.45, z + 0.03); add(scr); }
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 8), brass); lamp.position.set(x, 2.3, z); add(lamp);
  solids.push({ x, z, rx: 1.8, rz: 0.9 });
  solids.push({ x, z: z - 5.1, rx: 1.3, rz: 4.3 });   // behind the dealers, inside the pit
}
// every table gets a lit number sign on a brass post, like a real casino's table limit signs
function tableSign(o, num, game, label) {
  if (!num) return;
  const nm = { poker: "HOLD'EM", blackjack: 'BLACKJACK', inbetween: 'IN-BETWEEN', craps: 'CRAPS', roulette: 'ROULETTE' }[game] || '', nx = label || nm;
  const tex = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#06090f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a062'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8);
    g.textAlign = 'center'; g.fillStyle = '#ffe2a0'; g.font = '900 92px Inter, Arial, sans-serif'; g.fillText(String(num), w / 2, 104); g.fillStyle = '#7fe0d6'; g.font = '700 26px Inter, Arial, sans-serif'; g.fillText(nx, w / 2, 152); });
  const P = o.userData.P || o.matrixWorld, seats = o.userData.seats || [], d = o.userData.dealer;
  // put it at the dealer's right, a little behind the table
  const lx = d ? d[0] + 1.6 : 1.8, lz = d ? d[1] - 0.2 : -1.6, w = new THREE.Vector3(lx, 0, lz).applyMatrix4(P);
  void seats;
  const brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  inst('tsPost', () => new THREE.CylinderGeometry(0.035, 0.05, 1.7, 10), brass, M4(w.x, w.y + 0.85, w.z), { noShadow: true });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.1), new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.4 })); box.position.set(w.x, w.y + 1.9, w.z); add(box);
  const ry = Math.atan2(-(w.x - (P.elements[12])), -(w.z - (P.elements[14]))) + Math.PI;
  box.rotation.y = ry; SG6.at[num] = { x: w.x, y: w.y + 2.36, z: w.z, ry };   // where the table's name hangs (src/sign6.js)
  for (const sd of [1, -1]) { const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(w.x + Math.sin(ry) * 0.066 * sd, w.y + 1.9, w.z + Math.cos(ry) * 0.066 * sd); face.rotation.y = ry + (sd < 0 ? Math.PI : 0); add(face); }
}
// an invite kiosk by the doors: a lit screen that says what you get for bringing friends
function inviteKiosk(x, z) {
  const g = tableGroup(x, z, { kind: 'invite', label: 'INVITE FRIENDS' }); g.rotation.y = -Math.PI / 2;
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.0, 0.8, 3, 0.08), wood); base.position.y = 0.5; g.add(base);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.6, 0.16), brass); post.position.set(0, 1.8, -0.2); g.add(post);
  const frame = new THREE.Mesh(new RoundedBoxGeometry(2.3, 1.45, 0.14, 3, 0.05), new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.4 })); frame.position.set(0, 2.85, -0.12); g.add(frame);
  const tex = canvasTex(512, 320, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a1330'); gr.addColorStop(1, '#0a0d18'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e9c98a'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.textAlign = 'center';
    c.fillStyle = '#7fe0d6'; c.font = '800 34px Inter, Arial, sans-serif'; c.fillText('INVITE A FRIEND', w / 2, 70);
    c.fillStyle = '#ffe2a0'; c.font = '900 96px Inter, Arial, sans-serif'; c.fillText('+2,500', w / 2, 178);
    c.fillStyle = '#f4efe6'; c.font = '600 28px Inter, Arial, sans-serif'; c.fillText('chips for every friend who plays', w / 2, 232); c.fillText('Tap here for your link', w / 2, 278); });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.32), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.set(0, 2.85, -0.04); g.add(scr);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.05, 0.86), brass); top.position.y = 1.02; g.add(top);
  hoverRing(g, 1.4, 1.4); g.userData.ring.position.z = 0.9;
  shadowy(g); return g;
}
// big lit signs over the aisles pointing the way
function wayfinding() {
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  for (const [x, z, a, col] of [[-9.6, 14.0, '← POKER ROOM', '#7fe0d6'], [9.6, 14.0, 'TABLE GAMES →', '#e9c98a']]) {
    const W = 5.4, Y = 6.6;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.9, 0.25), wood); bar.position.set(x, Y, z); add(bar);
    for (const sx of [-1, 1]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, ceilH() - Y - 0.4, 6), brass); rod.position.set(x + sx * (W / 2 - 0.3), (ceilH() + Y + 0.4) / 2, z); add(rod); }
    const t = canvasTex(640, 96, (g, w, h) => { g.fillStyle = '#0a0d14'; g.fillRect(0, 0, w, h); g.font = '700 56px Inter, Arial, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = col; g.fillText(a, w / 2, h / 2 + 2); });
    for (const sd of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.86), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(x, Y, z + 0.13 * sd); if (sd < 0) f.rotation.y = Math.PI; add(f); }
  }
}

/* ---------------- floor zones, water wall, lounge ---------------- */
// patterned casino carpet: a poker room on the left, a table-games pit on the right
function carpetTex(base, a, b) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    noise(g, w, h, 9000, 0.05);
    g.strokeStyle = a; g.lineWidth = 6; g.globalAlpha = 0.55;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const cx = i * 256 + 128, cy = j * 256 + 128;
      g.beginPath(); g.moveTo(cx, cy - 92); g.lineTo(cx + 92, cy); g.lineTo(cx, cy + 92); g.lineTo(cx - 92, cy); g.closePath(); g.stroke();
      g.beginPath(); g.arc(cx, cy, 34, 0, Math.PI * 2); g.stroke(); }
    g.strokeStyle = b; g.lineWidth = 3; g.globalAlpha = 0.5;
    for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); }
    g.fillStyle = b; g.globalAlpha = 0.8; for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) { g.beginPath(); g.arc(i * 256, j * 256, 9, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
  }, [5, 4]);
}
function floorZones() {
  const zones = [
    { x: -18.5, z: 4, w: 23, d: 19.5, tex: carpetTex('#0b2a2c', '#c8a062', '#1f5a56'), title: 'POKER ROOM', col: '#7fe0d6' },
    { x: 18, z: 4, w: 22, d: 19.5, tex: carpetTex('#2c0f14', '#c8a062', '#5a1f28'), title: 'TABLE GAMES', col: '#e9c98a' }
  ];
  const brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.28 });
  for (const zn of zones) {
    const cm = new THREE.MeshStandardMaterial({ map: zn.tex, roughness: 0.95 });
    const c = new THREE.Mesh(new THREE.PlaneGeometry(zn.w, zn.d), cm); c.rotation.x = -Math.PI / 2; c.position.set(zn.x, 0.006, zn.z); c.receiveShadow = !lite; add(c);
    // a brass edge around the carpet
    for (const [x, z, w, d] of [[zn.x, zn.z - zn.d / 2, zn.w, 0.12], [zn.x, zn.z + zn.d / 2, zn.w, 0.12], [zn.x - zn.w / 2, zn.z, 0.12, zn.d], [zn.x + zn.w / 2, zn.z, 0.12, zn.d]]) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), brass); e.position.set(x, 0.02, z); add(e); }
    // a low brass rail along the back and the outer side, open toward the middle and the front aisle (like a real pit)
    const outer = zn.x < 0 ? zn.x - zn.w / 2 + 0.4 : zn.x + zn.w / 2 - 0.4, back = zn.z - zn.d / 2 + 0.4;
    const rails = [[zn.x, back, zn.w - 0.8, 0.08]];
    for (const [x, z, w, d] of rails) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, w, 12), brass); r.rotation.z = Math.PI / 2; r.position.set(x, 1.0, z); add(r);
      const n = Math.round(w / 2.2); for (let k = 0; k <= n; k++) inst('rpost', () => new THREE.CylinderGeometry(0.05, 0.07, 1.0, 10), brass, M4(x - w / 2 + k * w / n, 0.5, z));
      solids.push({ x, z, rx: w / 2, rz: 0.25 });
    }
    // hanging zone sign
    if (T.grand && zn.title === 'POKER ROOM') continue;
    const sg = sign(zn.title, zn.x, T.grand ? 7.4 : 9.2, zn.z - zn.d / 2 + 0.6, zn.col, 8); sg.userData.zone = true;
    void outer;
  }
}
// a lit water wall on the back wall behind the Grand Wheel, with a stone basin
function waterWall() {
  const W = 23, H = T.grand ? 8.2 : 10.5, y0 = 1.0, z = WALL_Z + 0.12;
  const water = canvasTex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c3b45'); gr.addColorStop(1, '#0a2a33'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { const x = Math.random() * w, y = Math.random() * h, l = 30 + Math.random() * 140; g.strokeStyle = `rgba(${190 + Math.random() * 60},240,255,${0.14 + Math.random() * 0.32})`; g.lineWidth = 0.6 + Math.random() * 1.6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 2, y + l / 3, x - 2, y + 2 * l / 3, x + 1, y + l); g.stroke(); }
  }, [3, 1.4]);
  const wm = new THREE.MeshStandardMaterial({ color: 0x9fe3ea, map: water, emissiveMap: water, emissive: 0x3fb4c4, emissiveIntensity: 1.35, roughness: 0.15, metalness: 0.1 });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wm); sheet.position.set(0, y0 + H / 2, z); add(sheet);
  // dark stone frame and brass trim
  const stone = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.35, metalness: 0.1 }), brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  for (const [x, y, w, h] of [[-W / 2 - 0.45, y0 + H / 2, 0.9, H + 1.2], [W / 2 + 0.45, y0 + H / 2, 0.9, H + 1.2], [0, y0 + H + 0.35, W + 1.8, 0.7]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.7), stone); b.position.set(x, y, z + 0.2); add(b);
    const t = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.05), brass); t.position.set(x, y, z + 0.57); t.scale.set(w < 1 ? 0.12 : 1, w < 1 ? 1 : 0.12, 1); add(t);
  }
  // basin
  const basin = new THREE.Mesh(new RoundedBoxGeometry(W + 1.8, 0.9, 2.2, 3, 0.12), stone); basin.position.set(0, 0.45, z + 1.1); add(shadowy(basin));
  const lip = new THREE.Mesh(new THREE.BoxGeometry(W + 1.84, 0.05, 2.24), brass); lip.position.set(0, 0.92, z + 1.1); add(lip);
  const ripple = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#0b3a44'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(190,245,255,${0.08 + Math.random() * 0.18})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 3 + Math.random() * 8, 0, 0, Math.PI * 2); g.stroke(); } }, [6, 1]);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.2, 1.7), new THREE.MeshStandardMaterial({ map: ripple, emissiveMap: ripple, emissive: 0x1f7b88, emissiveIntensity: 0.8, roughness: 0.08, metalness: 0.2 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.88, z + 1.1); add(pool);
  // little uplights along the basin
  const up = new THREE.MeshBasicMaterial({ color: 0xbff6ff, toneMapped: false });
  for (let k = 0; k < 14; k++) inst('wlite', () => new THREE.SphereGeometry(0.07, 8, 6), up, M4(-W / 2 + 0.6 + k * (W - 1.2) / 13, 0.9, z + 0.25), { noShadow: true });
  solids.push({ x: 0, z: z + 1.1, rx: W / 2 + 1.1, rz: 1.3 });
  let last = 0; anim.push(t => { const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; water.offset.y += dt * 0.32; ripple.offset.x += dt * 0.03; ripple.offset.y += dt * 0.05; });
}
// a lounge by the entrance: a curved bar with stools, back shelves of glowing bottles and two sofas
function lounge(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); add(g);
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 }), top = new THREE.MeshPhysicalMaterial({ color: 0x2a2622, roughness: 0.25, clearcoat: 1, metalness: 0.1 });
  const bm = wood.clone(); bm.side = THREE.DoubleSide; const bar = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 1.1, 48, 1, true, -Math.PI * 0.42, Math.PI * 0.84), bm); bar.position.y = 0.55; g.add(shadowy(bar));
  const counter = new THREE.Mesh(new THREE.RingGeometry(3.85, 4.55, 48, 1, -Math.PI / 2 - Math.PI * 0.42, Math.PI * 0.84), top); counter.rotation.x = -Math.PI / 2; counter.position.y = 1.12; g.add(counter);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(4.45, 0.04, 8, 48, Math.PI * 0.84), brass); rail.rotation.x = Math.PI / 2; rail.rotation.z = Math.PI / 2 - Math.PI * 0.42; rail.position.y = 0.3; g.add(rail);
  for (let k = 0; k < 6; k++) { const a = -Math.PI * 0.36 + k * Math.PI * 0.72 / 5, r = 5.1;
    const sx = Math.sin(a) * r, sz = Math.cos(a) * r;
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 20), M.leather); seat.position.set(sx, 0.85, sz); g.add(seat);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), brass); post.position.set(sx, 0.42, sz); g.add(post);
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 16), brass); ft.position.set(sx, 0.02, sz); g.add(ft); }
  // shelves of bottles behind the bar (lit from below)
  const shelfM = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.5 }), glow = new THREE.MeshBasicMaterial({ color: 0xffcf8a, toneMapped: false });
  const back = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 0.4), shelfM); back.position.set(0, 1.8, -0.2); g.add(back);
  const cols = [0x2f8a4a, 0x9a3b1c, 0xd9b35a, 0x3a5fa8, 0xe8e2d4, 0x7a1e2c];
  for (let r = 0; r < 3; r++) { const sh = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.05, 0.35), glow); sh.position.set(0, 0.9 + r * 0.95, 0.05); g.add(sh);
    for (let k = 0; k < 14; k++) { const c = cols[(k * 7 + r * 3) % cols.length];
      inst('bottle' + c, () => new THREE.CylinderGeometry(0.07, 0.08, 0.42, 10), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.1, transmission: 0, transparent: true, opacity: 0.85, emissive: c, emissiveIntensity: 0.25 }), M4(x - 2.4 + k * 0.37, 1.15 + r * 0.95, z + 0.06)); } }
  // two sofas facing each other in front of the bar
  const sofaM = new THREE.MeshStandardMaterial({ color: 0x1f3f44, roughness: 0.8 });
  for (const sx of [-1, 1]) { const s = new THREE.Group(); s.position.set(sx * 6.4, 0, 1.2); s.rotation.y = -sx * Math.PI / 2;
    const base = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.5, 1.1, 3, 0.15), sofaM); base.position.y = 0.4; s.add(base);
    const bk = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.9, 0.3, 3, 0.12), sofaM); bk.position.set(0, 0.85, -0.45); s.add(bk);
    g.add(shadowy(s)); solids.push({ x: x + sx * 6.4, z: z + 1.2, rx: 0.7, rz: 1.7 }); }
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.06, 32), top); tbl.position.set(0, 0.5, 1.2); tbl.position.x = 0; g.add(tbl);
  const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 0.48, 16), brass); tl.position.set(0, 0.24, 1.2); g.add(tl);
  sign(T.grand ? 'THE FELT BAR' : 'LOUNGE', x, 5.2, z - 0.5, '#e9c98a', 4.4);
  barStools = [];
  for (let k = 0; k < 6; k++) { const a = -Math.PI * 0.36 + k * Math.PI * 0.72 / 5; barStools.push({ x: x + Math.sin(a) * 5.1, z: z + Math.cos(a) * 5.1, a, by: null }); }
  if (T.grand) {
    // a bartender behind the counter, glasses on the bar top and warm pendants hanging over it
    const bt = avatar({ body: 'b_tux' }, { dealer: true }); bt.position.set(x, 0, z + 2.4); bt.scale.setScalar(1.05); add(bt); bartender = bt;
    const glassM = new THREE.MeshPhysicalMaterial({ color: 0xdfe8ee, roughness: 0.05, transparent: true, opacity: 0.45, metalness: 0 });
    for (let k = 0; k < 9; k++) { const a = -Math.PI * 0.33 + k * Math.PI * 0.66 / 8 + (k % 2 ? 0.03 : -0.02), r = 4.2 + (k % 3 - 1) * 0.12;
      inst('bglass', () => new THREE.CylinderGeometry(0.06, 0.045, 0.16, 10), glassM, M4(x + Math.sin(a) * r, 1.24, z + Math.cos(a) * r), { noShadow: true }); }
    const top = ceilH(), shade = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.35 }), bulb = new THREE.MeshBasicMaterial({ color: 0xffd79a, toneMapped: false });
    for (const a of [-0.55, -0.18, 0.18, 0.55]) { const px = x + Math.sin(a) * 4.2, pz = z + Math.cos(a) * 4.2, py = 3.3;
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, top - py, 4), shade); wire.position.set(px, (top + py) / 2, pz); add(wire);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.42, 20, 1, true), shade); cone.position.set(px, py, pz); add(cone);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), bulb); b.position.set(px, py - 0.18, pz); add(b); }
  }
  solids.push({ x, z: z + 2.2, rx: 4.6, rz: 2.4 });
}

// the cashier cage by the entrance (where a real casino changes chips): brass bars, windows and a lit sign
function cashier(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI; add(g);
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 }), stone = new THREE.MeshPhysicalMaterial({ color: 0x2a2622, roughness: 0.25, clearcoat: 1 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(9, 1.15, 1.2), wood); base.position.y = 0.58; g.add(shadowy(base));
  const top = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.08, 1.4), stone); top.position.y = 1.19; g.add(top);
  const back = new THREE.Mesh(new THREE.BoxGeometry(9, 4.2, 0.3), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.6 })); back.position.set(0, 2.1, -2.2); g.add(back);
  for (let k = 0; k <= 36; k++) inst('cbar', () => new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6), brass, M4(x - 4.4 + k * 8.8 / 36, 2.35, z + 0.35), { noShadow: true });
  const head = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.5, 0.5), wood); head.position.set(0, 3.6, -0.35); g.add(head);
  for (const wx of [-3, 0, 3]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), new THREE.MeshBasicMaterial({ color: 0xffe3b8, toneMapped: false, transparent: true, opacity: 0.25 })); win.position.set(wx, 1.8, -0.33); g.add(win); }
  sign('CASHIER', x, 4.6, z + 0.2, '#e9c98a', 4.2);
  solids.push({ x, z: z + 0.9, rx: 4.8, rz: 1.6 });
}
// planters and lamp posts along the main aisle, so the walk in feels like a casino promenade
function aisleDecor() {
  const pot = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 }), leaf = new THREE.MeshStandardMaterial({ color: 0x2f6e45, roughness: 0.8 }), brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 }), glow = new THREE.MeshBasicMaterial({ color: 0xffe3b8, toneMapped: false });
  for (const sx of [-1, 1]) for (const z of (T.grand ? [9.6, 20.6] : [4.5, 12])) {
    const x = sx * (T.grand ? 3.7 : 7);
    inst('apot', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(x, 0.55, z));
    inst('aring', () => new THREE.TorusGeometry(0.76, 0.04, 6, 32), brass, M4(x, 1.1, z, Math.PI / 2), { noShadow: true });
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; inst('aleaf', () => new THREE.IcosahedronGeometry(0.5, 0), leaf, M4(x + Math.cos(a) * 0.35, 1.5 + (k % 3) * 0.28, z + Math.sin(a) * 0.35, k, k * 2, 0, 1, 1.4, 1)); }
    inst('aleaf', () => new THREE.IcosahedronGeometry(0.5, 0), leaf, M4(x, 2.2, z, 0, 0, 0, 1.1, 1.5, 1.1));
    solids.push({ x, z, rx: 0.8, rz: 0.8 });
  }
  for (const sx of [-1, 1]) for (const z of (T.grand ? [12.4, 17.8] : [0.5, 8.2, 16])) {
    const x = sx * (T.grand ? 3.9 : 7);
    inst('lpost', () => new THREE.CylinderGeometry(0.06, 0.1, 3.4, 10), brass, M4(x, 1.7, z));
    inst('lglobe', () => new THREE.SphereGeometry(0.26, 16, 12), glow, M4(x, 3.55, z), { noShadow: true });
    solids.push({ x, z, rx: 0.25, rz: 0.25 });
  }
}
// the way in: tall glass doors with warm light behind them and the casino's name above
function entrance() {
  const z = 28.9, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 }), glass = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false, transparent: true, opacity: 0.55 });
  for (const x of [-3.3, -1.1, 1.1, 3.3]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2, 5.6), glass); pane.position.set(x, 2.9, z); pane.rotation.y = Math.PI; add(pane);
    for (const [dx, w, h, dy] of [[-1, 0.1, 5.8, 0], [1, 0.1, 5.8, 0]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), brass); f.position.set(x + dx, 2.9 + dy, z - 0.05); add(f); }
  }
  const head = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.35, 0.3), brass); head.position.set(0, 5.9, z - 0.05); add(head);
  sign('FELT', 0, 8.4, z - 0.1, '#e9c98a', 11, Math.PI);
}
/* ---------------- layout ---------------- */
// Everything here is competitive (chips from your bank). Poker has two tables at most, with the real players who are there right now.
// Laid out like a real casino floor: a poker room on the left, a table-games pit on the right, the Grand Wheel
// as the centerpiece, slot banks along the side walls, and a lounge by the entrance. Every table has a number.
const LAYOUT_OLD = [
  { kind: 'table', game: 'poker', slot: 0, num: 1, x: -13, z: -1, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 1, num: 2, x: -24, z: -1, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 2, num: 3, x: -13, z: 9, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 3, num: 4, x: -24, z: 9, label: "HOLD'EM" },
  { kind: 'table', game: 'blackjack', slot: 0, num: 5, x: 13, z: -1, label: 'BLACKJACK' },
  { kind: 'table', game: 'blackjack', slot: 1, num: 6, x: 23, z: -1, label: 'BLACKJACK' },
  { kind: 'table', game: 'inbetween', slot: 0, num: 7, x: 13, z: 9, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'inbetween', slot: 1, num: 8, x: 23, z: 9, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'craps', slot: 0, num: 9, x: 16, z: -10.4, label: 'CRAPS' },
  { kind: 'table', game: 'roulette', slot: 0, num: 10, x: 25.4, z: -10.5, label: 'ROULETTE' },
  { kind: 'table', game: 'slots', slot: 0, x: 10.8, z: 19.5, ry: -Math.PI / 2, label: 'SLOTS' },
  { kind: 'table', game: 'slots', slot: 1, x: -10.8, z: 19.5, ry: Math.PI / 2, label: 'SLOTS' },
  { kind: 'table', game: 'slots', slot: 2, x: -30.6, z: -6, ry: Math.PI / 2, label: 'SLOTS' },
  { kind: 'table', game: 'slots', slot: 3, x: 30.6, z: 3.5, ry: -Math.PI / 2, label: 'SLOTS' },
  { kind: 'table', game: 'slots', slot: 4, x: 30.6, z: 13, ry: -Math.PI / 2, label: 'SLOTS' },
  { kind: 'table', game: 'slots', slot: 5, x: -15.6, z: 19.8, ry: Math.PI / 2, label: 'SLOTS', grand: true },
  { kind: 'table', game: 'slots', slot: 6, x: -16.6, z: 19.8, ry: -Math.PI / 2, label: 'SLOTS', grand: true },
  { kind: 'table', game: 'slots', slot: 7, x: 15.6, z: 19.8, ry: -Math.PI / 2, label: 'SLOTS', grand: true },
  { kind: 'table', game: 'slots', slot: 8, x: 16.6, z: 19.8, ry: Math.PI / 2, label: 'SLOTS', grand: true }
];
const STAND = { poker: [0, 3.6], blackjack: [0, 4.2], roulette: [0.4, 3.6], craps: [0, 3.0], inbetween: [0, 3.6], slots: [0, 3.0], wheel: [3.4, 4.4], shop: [0, 3.7], door: [0, 2.6], private: [0, 2.6], classic: [0, 2.6], gifts: [-3.4, 4.8], invite: [-2.3, 0], bar: [0, 6.0], darts: [-6.8, 0], leaders: [-2.6, 0], axe: [0, 3.4], archery: [0, 3.4] };
let LAYOUT = LAYOUT_OLD, DOOR_X = [13.2, 16.8, 20.4], CLASSIC_X = -27, SHOP_X = -15.5, BACK_Z = -16.6, WALL_Z = -17, WALL_X = 34, FRONT_Z = 23.5;
const AISLE = 4.8, BACKWAY = -11.2, WALK_Z = 15.6;
let tableObjs = {}, me = null, meTag = null, mePos = new THREE.Vector3(0, 0, 18), walk = null, myLook = null, myName = 'You', shopFocus = false;
let pendingLive = null, liveData = null;
// high stakes: poker 100/200 and up, blackjack 250 and up (indexes into the server's stake lists)
const HI_STAKES = { poker: 7, blackjack: 7 };   // High Limit salon: 2.5K/5K and 5K/10K blinds, 5K and 10K blackjack
function isHi(game, k) { return HI_STAKES[game] != null && (k | 0) >= HI_STAKES[game]; }
function setLive(data) {
  liveData = data || {};
  if (!scene) { pendingLive = liveData; return; }
  const key = JSON.stringify([liveData.tables, liveData.rooms]); if (liveGroup && liveGroup.parent === scene && liveGroup.userData.key6 === key) return;   // this comes in every 7 seconds: with nothing new, the signs, guests and shadows stay as they are
  shadowDirty = 2;
  if (liveGroup) { scene.remove(liveGroup); liveGroup.traverse(o => { if (o.material && o.material.map && o.isSprite && !o.userData.keepMap) { o.material.map.dispose(); o.material.dispose(); } }); picks = picks.filter(p => !p.userData.live); }
  liveGroup = new THREE.Group(); liveGroup.userData.key6 = key; add(liveGroup); if (bd || SLF || rlFocusOn || crFocusOn) liveGroup.visible = false;
  const tables = (liveData.tables || []).filter(t => t.comp), occ5 = [];
  // tables at high stakes (100/200 poker, 250 blackjack and up) sit in the High Limit salon upstairs; the rest on the floor
  const byGame = {}; tables.forEach(t => { const k = t.pv ? t.game + ':' + t.pv : t.game + (isHi(t.game, t.stakes) && LAYOUT.some(l => l.hi && l.game === t.game) ? '+hi' : ''); (byGame[k] = byGame[k] || []).push(t); });
  for (const L of LAYOUT) {
    const o = tableObjs[L.game + L.slot]; if (!o) continue;
    const t = L.game === 'slots' || L.game === 'roulette' || L.game === 'craps' ? null : L.hi ? (byGame[L.game + '+hi'] || [])[L.hslot] || null : (byGame[L.pv ? L.game + ':' + L.pv : L.game] || [])[L.ix != null ? L.ix : L.slot] || null, ly = L.y || 0;
    o.userData.taken = 0; o.userData.code = t ? t.code : null; o.userData.stakes = t ? t.stakes : null; o.userData.host = t ? t.host : null; o.userData.on = !!(t && t.on);
    if (G5ON && o.userData.seats && o.userData.P) occ5.push([o, t ? Math.min((t.people || []).length, o.userData.seats.length) : 0]);
    if (!t && (L.notag || (L.grand && (L.slot === 6 || L.slot === 8)))) continue;
    if (!t) { const pill = nameTag(liveGroup, L.num ? 'TABLE ' + L.num : L.label, L.tx != null ? L.tx : L.grand ? Math.sign(L.x) * 16.1 : L.x, (L.game === 'slots' ? 4.3 : 3.4) + ly, (L.tz != null ? L.tz : L.z) - 0.3, T.sign[LAYOUT.indexOf(L) % 4] || '#e9bd55', L.num ? L.label.charAt(0) + L.label.slice(1).toLowerCase() + ' · tap to play' : 'Tap to play'); pill.scale.set(3.1, 0.92, 1); continue; }
    const people = (t.people || []).slice(0, o.userData.seats.length), P = o.userData.P; o.userData.taken = people.length;
    people.forEach((p, k) => {
      const [sx, sz] = o.userData.seats[k], a = avatar(p.look, { seed: p.name });
      const w = new THREE.Vector3(sx, 0, sz).applyMatrix4(P); a.position.set(w.x, w.y + 0.98, w.z); a.rotation.y = Math.atan2(-sx, -sz); a.scale.setScalar(0.95); rigSet(a, 'cards'); liveGroup.add(a);
      const nt = nameTag(liveGroup, p.name, w.x, w.y + 2.55, w.z, '#3ddc84'); if (p.mod) addModBadge(nt);
    });
    const b = nameTag(liveGroup, (L.num ? 'TABLE ' + L.num : L.label) + '  ● LIVE', L.x, 3.6 + ly, L.z - 0.3, '#3ddc84', L.label.charAt(0) + L.label.slice(1).toLowerCase() + ' · ' + (t.people || []).length + ' playing'); b.scale.set(3.5, 1.03, 1);
  }
  if (occ5.length) occupancy5(occ5);
  // private rooms people are playing in right now, as doors on the back wall
  const rooms = (liveData.rooms || []).slice(0, 2);
  rooms.forEach((r, k) => doorway(liveGroup, DOOR_X[k], BACK_Z, { kind: 'door', code: r.code, live: true }, (r.host || 'Private') + '’s room', (r.people || 1) + ' playing · ' + (r.label || ''), '#3ddc84'));
  doorway(liveGroup, DOOR_X[rooms.length], BACK_Z, { kind: 'private', live: true }, 'PRIVATE ROOM', 'Play with friends', '#e9bd55');
  needs = true;
}
/* ---------------- other real players walking the floor ---------------- */
const peers = new Map();
let peerRingM = null;
function dropPeer(e) { for (const o of [e.av, e.tag, e.ring]) if (o && o.parent) o.parent.remove(o); e.tag.material.map.dispose(); }
const RANK_RING = {};
function rankRingM(c) { return RANK_RING[c] || (RANK_RING[c] = new THREE.MeshBasicMaterial({ color: new THREE.Color(c), toneMapped: false, transparent: true, opacity: 0.9 })); }
// a name tag for a ranked player: filled with their rank color, so the top of the board is easy to spot across the floor
function rankTag(text, col, sub, rk) {
  const tex = canvasTex(512, 150, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, rk === 1 ? 'rgba(60,40,6,.95)' : 'rgba(14,12,24,.92)'); gr.addColorStop(1, 'rgba(8,8,14,.92)');
    g.fillStyle = gr; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 40); g.fill(); g.strokeStyle = col; g.lineWidth = rk === 1 ? 9 : 6; g.stroke();
    g.fillStyle = rk === 1 ? col : '#fff'; g.font = '800 50px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 52);
    g.fillStyle = col; g.font = '700 32px Inter, Arial'; g.fillText(sub, w / 2, 110);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, toneMapped: false, transparent: true })); sp.renderOrder = 5; return sp;
}
let friendNames = new Set(), friendRingM = null;
function setPeers(list) {
  if (!scene) return;
  const seen = new Set();
  for (const p of list || []) {
    seen.add(p.id); let e = peers.get(p.id); const lk = p.look === undefined && e ? e.lk : JSON.stringify(p.look || null);
    if (!e || e.lk !== lk || e.name !== p.name || e.title !== (p.title || null) || e.rk !== (p.rk | 0) || e.mod !== !!p.mod || e.card !== (p.card | 0) || e.tro !== (p.tro || null) || e.fr !== friendNames.has(p.name) || e.av.parent !== scene) {
      if (e) dropPeer(e);
      const av = avatar(p.look, { seed: p.name }); av.scale.setScalar(1.25); av.position.set(p.x, p.y || 0, p.z); av.rotation.y = p.yaw || 0; av.traverse(o => { o.castShadow = false; }); scene.add(av);
      // real players stand out from the floor guests: a gold name tag that says PLAYER and a glowing ring at their feet
      if (!peerRingM) peerRingM = new THREE.MeshBasicMaterial({ color: 0xffd34a, toneMapped: false, transparent: true, opacity: 0.85 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 8, 40), peerRingM); ring.rotation.x = Math.PI / 2; ring.position.set(p.x, (p.y || 0) + 0.04, p.z); scene.add(ring);
      // leaderboard ranks: #1 wears a gold crown tag, #2 silver, #3 bronze, the rest of the top 10 violet
      const rk = p.rk | 0, RC = rk === 1 ? '#ffcf3a' : rk === 2 ? '#dfe7f2' : rk === 3 ? '#e0915a' : rk ? '#b48cff' : '#ffd34a';
      const isFr = friendNames.has(p.name), sub = rk === 1 ? '\u265B #1 RICHEST' : rk ? '#' + rk + ' ON THE BOARD' : isFr ? 'FRIEND' : p.title ? String(p.title).toUpperCase() : 'PLAYER';
      const tag = rk ? rankTag(p.name, RC, sub, rk) : nameTag(scene, p.name, p.x, 2.6 + (p.y || 0), p.z, '#ffd34a', sub);
      if (rk) { tag.position.set(p.x, 2.6 + (p.y || 0), p.z); scene.add(tag); ring.material = rankRingM(RC); }
      tag.scale.set(rk === 1 ? 2.9 : 2.4, rk === 1 ? 0.85 : 0.7, 1); if (p.mod) addModBadge(tag); addCardBadge6(tag, p.card);
      if (isFr && !rk) { if (!friendRingM) friendRingM = new THREE.MeshBasicMaterial({ color: 0x5fe6d6, toneMapped: false, transparent: true, opacity: 0.9 }); ring.material = friendRingM; ring.scale.setScalar(1.25); }   // friends: a bigger teal halo you can spot across the floor
      e = { av, tag, ring, lk, name: p.name, title: p.title || null, rk, mod: !!p.mod, card: p.card | 0, tro: p.tro || null, troG: troOver6(av, p.tro), fr: isFr }; peers.set(p.id, e);
    }
    const pcar = p.sit ? 0 : p.car | 0; if (((e.av.userData.car6 || {}).k | 0) !== pcar) carRide6(e.av, pcar); if (((e.av.userData.pet6 || {}).k | 0) !== (p.pet | 0)) petFollow6(e.av, p.pet | 0);
    e.tx = p.x; e.ty = p.y || 0; e.tz = p.z; e.tyaw = p.yaw || 0; e.sit = p.sit;
  }
  for (const [id, e] of peers) if (!seen.has(id)) { dropPeer(e); peers.delete(id); }
}
// one player moved: t is when they were there and n when the server said so (both on the server's clock). Players across
// the hall report about once a second instead of seven times, so they are played back a little further behind.
function movePeer(p, t, n, far) {
  const e = peers.get(p.id); if (!e) return;
  e.tx = p.x; e.ty = p.y || 0; e.tz = p.z; e.tyaw = p.yaw || 0; e.far = far;
  const d = Date.now() - n; PEER_CLK.off = PEER_CLK.off === null ? d : Math.min(d, PEER_CLK.off + 2);
  if (!e.buf) e.buf = []; const last = e.buf[e.buf.length - 1], gap = far ? 1900 : 500;
  // after a pause the player stood still until just before this pose, not drifting slowly since the last one
  if (last && t - last.t > gap) e.buf.push(Object.assign({}, last, { t: t - (far ? 1200 : 150) }));
  if (!last || t > last.t) { e.buf.push({ t, x: p.x, y: p.y || 0, z: p.z, yaw: p.yaw || 0 }); if (e.buf.length > 12) e.buf.shift(); }
}
// Other players are drawn a moment behind the server clock, between two poses we already have, so they glide at
// an even speed instead of lurching each time an update lands. If updates stall we coast on their last speed briefly.
const PEER_CLK = { off: null }, PEER_DELAY = 330, PEER_FAR = 1500;
const angLerp = (a, b, k) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * k; };
function peerPose(e, rt) {
  const b = e.buf; if (!b || b.length < 2) return null;
  if (rt <= b[0].t) return b[0];
  for (let i = b.length - 1; i > 0; i--) {
    const p0 = b[i - 1], p1 = b[i];
    if (rt >= p0.t && rt <= p1.t) {
      if ((p1.x - p0.x) ** 2 + (p1.z - p0.z) ** 2 > 64) return p1;   // a teleport (stand up, sit, respawn): jump
      const k = (rt - p0.t) / Math.max(1, p1.t - p0.t);
      return { x: p0.x + (p1.x - p0.x) * k, y: p0.y + (p1.y - p0.y) * k, z: p0.z + (p1.z - p0.z) * k, yaw: angLerp(p0.yaw, p1.yaw, k) };
    }
  }
  // newer than anything we have: coast along the last movement for up to 200ms, then hold still
  const p0 = b[b.length - 2], p1 = b[b.length - 1], span = Math.max(1, p1.t - p0.t), over = Math.min(rt - p1.t, 200);
  if (span > (e.far ? 1900 : 600) || (p1.x - p0.x) ** 2 + (p1.z - p0.z) ** 2 > 64) return p1;
  const k = over / span; return { x: p1.x + (p1.x - p0.x) * k, y: p1.y, z: p1.z + (p1.z - p0.z) * k, yaw: p1.yaw };
}
function stepPeers(dt) {
  if (!peers.size) return;
  const k = 1 - Math.exp(-dt / 120), kq = 1 - Math.exp(-dt / 45), rt = PEER_CLK.off === null ? 0 : Date.now() - PEER_CLK.off;
  for (const e of peers.values()) {
    const v = !e.sit, hid = v && FV && fvBlocks(e.av.position.x, e.av.position.z); e.av.visible = v && !hid; e.tag.visible = v && !bd && !hid; e.ring.visible = v && !hid; if (!v) continue;
    const want = e.far ? PEER_FAR : PEER_DELAY; e.dl = e.dl === undefined ? want : e.dl + Math.max(-dt * 0.5, Math.min(dt * 0.7, want - e.dl));   // walking closer or away: ease between the two, no jump
    const a = e.av.position, q = rt && peerPose(e, rt - e.dl);
    if (q) {
      // a short smoothing on top hides the small jumps when the clock estimate shifts
      if ((q.x - a.x) ** 2 + (q.z - a.z) ** 2 > 64) a.set(q.x, q.y, q.z); else { a.x += (q.x - a.x) * kq; a.z += (q.z - a.z) * kq; a.y += (q.y - a.y) * kq; }
      e.av.rotation.y = angLerp(e.av.rotation.y, q.yaw, kq);
      e.tag.position.set(a.x, 2.6 + a.y, a.z); e.ring.position.set(a.x, a.y + 0.04, a.z); continue;
    }
    const dx = e.tx - a.x, dz = e.tz - a.z;
    if (dx * dx + dz * dz > 64) a.set(e.tx, e.ty, e.tz); else { a.x += dx * k; a.z += dz * k; a.y += (e.ty - a.y) * k; }
    let dy = e.tyaw - e.av.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); e.av.rotation.y += dy * k;
    e.tag.position.set(a.x, 2.6 + a.y, a.z); e.ring.position.set(a.x, a.y + 0.04, a.z); if (e.troG) e.troG.rotation.y = performance.now() / 900;
  }
}
// speech bubbles and waves over a player's head (peers by id, or 'me' for you)
const bubbles = [];
function peerSay(id, text, wave) {
  if (!scene) return;
  const e = id === 'me' ? (me ? { av: me } : null) : peers.get(id); if (!e) return;
  for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].av === e.av) { const b = bubbles[i]; b.sp.parent && b.sp.parent.remove(b.sp); b.sp.material.map.dispose(); bubbles.splice(i, 1); }
  const sp = nameTag(scene, text, e.av.position.x, 3.25 + e.av.position.y, e.av.position.z, '#ffffff'); sp.scale.set(2.3, 0.5, 1);
  bubbles.push({ av: e.av, sp, t0: performance.now(), wave: !!wave }); if (wave) e.av.userData.waveUntil = performance.now() + 1900;
}
function stepBubbles() {
  const now = performance.now();
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i], k = (now - b.t0) / 3500;
    if (k >= 1 || !b.av.parent) { b.sp.parent && b.sp.parent.remove(b.sp); b.sp.material.map.dispose(); bubbles.splice(i, 1); continue; }
    const p = b.av.position; b.sp.position.set(p.x, 3.25 + p.y + k * 0.3, p.z); b.sp.material.opacity = k > 0.8 ? (1 - k) / 0.2 : 1;
    
  }
}
function myPose() { if (!me) return null; return { x: +mePos.x.toFixed(2), y: +meY.toFixed(2), z: +mePos.z.toFixed(2), yaw: +me.rotation.y.toFixed(3), room: PH6.in || undefined, sit: seated || bd ? 'table' : null }; }
let meBlob = null;
function placeMe() {
  shadowDirty = 2;
  if (!scene) return;
  if (me) { scene.remove(me); me = null; } if (meTag) { scene.remove(meTag); meTag.material.map.dispose(); meTag = null; }
  me = avatar(drLook6('me', myLook), { seed: myName }); me.scale.setScalar(1.25 * DR6.f); me.position.copy(mePos); me.rotation.y = 0; add(me); seated = false;
  // you move every frame, so you get a soft blob shadow instead of redrawing the whole shadow map while you walk
  me.traverse(o => { o.castShadow = false; }); if (meBlob) scene.remove(meBlob); meBlob = decal(M.contact, mePos.x, mePos.z, 1.7, 1.7);
  meTag = nameTag(scene, myName, mePos.x, 2.5, mePos.z, '#e9bd55'); if (myMod) addModBadge(meTag); addCardBadge6(meTag, myCard); meTro = troOver6(me, myTro); carRide6(me, myCar); petFollow6(me, myPet);
}
let myCar = 0, myPet = 0, myMod = false, myCard = 0, myTro = null, meTro = null;
function setMe(look, name, mod, card, tro) { myCard = card | 0; myTro = tro || null; myLook = look || null; myName = name || 'You'; myMod = !!mod; placeMe(); needs = true; }

/* ---------------- build / camera ---------------- */
function homePose() {
  const a = innerWidth / Math.max(1, innerHeight);
  if (shopFocus && me) { const p = me.position; return a < 0.8 ? { pos: new THREE.Vector3(p.x, 2.6, p.z + 5.6), look: new THREE.Vector3(p.x, 1.15, p.z), fov: 46 } : { pos: new THREE.Vector3(p.x - 1.0, 2.4, p.z + 4.6), look: new THREE.Vector3(p.x - 1.2, 1.2, p.z), fov: 42 }; }
  if (G5ON) return a < 0.8 ? { pos: new THREE.Vector3(panX, 10, 35), look: new THREE.Vector3(panX, 1.2, 8), fov: 72 } : { pos: new THREE.Vector3(panX * 0.6, 9.5, 35), look: new THREE.Vector3(panX * 0.6, 1.5, 6), fov: 60 };
  if (a < 0.8) return { pos: new THREE.Vector3(panX, 22, 30), look: new THREE.Vector3(panX * 1.05, 0.5, -2), fov: 72 };
  return { pos: new THREE.Vector3(panX * 0.6, 19, 33), look: new THREE.Vector3(panX * 0.6, 1.2, -2.5), fov: 58 };
}
function build() {
  if (PH6.in) phOut6(true); PH6.scene = null; RF6.scene = null; RF6.pts = null; FW6.shells = [];
  const tb0 = performance.now();
  G5ON = !!T.grand && v5Wanted(); setBounds5(G5ON); NAV = null; NAVS = []; meY = 0; for (const e of peers.values()) dropPeer(e); peers.clear(); C5 = null; mat5.m = null; barSeats5 = [];
  shadowDirty = 3; ceilHidden = false; crowd = []; crowdGroup = null; obst = null; roam = null; nearObj = null; xtags = []; solids = []; CONT6.length = 0;
  if (scene) scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
  if (typeof TB !== 'undefined') { TB.on = false; TB.g = null; TB.tw = []; }
  picks = []; anim = []; RLW = null; wheelFocusOn = false; rlFocusOn = false; FV = null; liveGroup = null; INST = new Map(); cardCache = new Map(); avMats.clear(); slotThemeCache.clear(); tableObjs = {}; me = null; meTag = null; wheelSpin = null; slotMats = null; dieMats = null; cardDS = null; pfx = [];
  // the big update: a brighter, cleaner, less orange look on the FELT 5 floor (Kason: "looks kinda warm/down/sad")
  if (G5ON && T.grand && !T.bright5) Object.assign(T, { bright5: true, exp: lite ? 1.0 : 1.42, env: 0.62, hemi: [0xf4f7ff, 0x2c2e38, 0.8], key: [0xfff8f0, 3.2], pool: 0xfff3e2 });
  scene = new THREE.Scene(); scene.background = new THREE.Color(T.bg); scene.fog = new THREE.Fog(T.fog[0], G5ON ? 130 : T.fog[1], G5ON ? 340 : T.fog[2]);
  if (!envTex) { pmrem = new THREE.PMREMGenerator(R); envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; }
  scene.environment = envTex; scene.environmentIntensity = T.env;
  R.toneMappingExposure = T.exp * 0.82 * (LAMB ? 1.25 : 1);
  scene.add(new THREE.HemisphereLight(T.hemi[0], T.hemi[1], T.hemi[2] * (lite ? 1.0 : 0.95)));
  // Lambert surfaces ignore the reflection map that lights the full look, so light mode adds that light back as a soft fill
  if (LAMB) scene.add(new THREE.AmbientLight(0xfff4e6, LITE_FILL * T.env));
  if (!lite) {
    // warm spotlights over the wheel and the poker tables: pools of light with darker floor between, like a real casino
    if (!G5ON) for (const [x, z, h, ang, pw] of [[0, -6, 15, 0.42, 900], [-18.5, 4, 17, 0.62, 1100], [18, 4, 17, 0.62, 1100], [20.7, -10.4, 15, 0.52, 700], [SHOP_X, -14.2, 12, 0.4, 320], [-24, 19, 12, 0.5, 200]]) {
      const sp = new THREE.SpotLight(T.pool, pw * (T.spot || 1) * (T.grand ? 0.55 : 1), 0, ang * (T.grand ? 1.25 : 1), 0.6, 2); sp.position.set(x, Math.min(h, ceilH() - 0.4), z + 1.5); sp.target.position.set(x, 0, z); scene.add(sp, sp.target);
    }
  }
  const key = new THREE.DirectionalLight(T.key[0], T.key[1]); key.position.set(T.sky ? -30 : 5, 40, T.sky ? -30 : 4); if (G5ON) { key.position.set(5, 60, 40); key.target.position.set(0, 0, 36); scene.add(key.target); }
  if (!lite) { key.castShadow = true; const sz = innerWidth < 700 ? 1024 : Math.min(4096, R.capabilities.maxTextureSize), E = G5ON ? 56 : 44; key.shadow.mapSize.set(sz, sz); Object.assign(key.shadow.camera, { left: -E, right: E, top: E * 0.8, bottom: -E * 0.8, near: 1, far: 130 }); if (G5ON) Object.assign(key.shadow.camera, { left: -50, right: 50, top: 80, bottom: -80 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 2.2; }
  scene.add(key);
  mats();
  if (G5ON) { build5(); mePos.set(0, 0, FRONT_Z - 4.4); roamYaw = 0; }
  else { room();
  for (const L of LAYOUT) {
    if (L.grand && !T.grand) continue;
    const info = { kind: 'table', game: L.game, slot: L.slot, label: L.label, num: L.num };
    const o = L.game === 'poker' ? pokerTable(L.x, L.z, Object.assign(info, { label: 'FELT  ·  ' + L.num })) : L.game === 'blackjack' ? bjTable(L.x, L.z, info) : L.game === 'inbetween' ? ibTable(L.x, L.z, info) : L.game === 'roulette' ? rouletteTable(L.x, L.z, info) : L.game === 'craps' ? crapsTable(L.x, L.z, info) : slotBank(L.x, L.z, 4, info, L.ry || 0);
    o.userData.label = L.label; tableObjs[L.game + L.slot] = o;
    // a dealer behind each table
    if (o.userData.dealer) { const [dx, dz] = o.userData.dealer, w = new THREE.Vector3(dx, 0, dz).applyMatrix4(o.userData.P), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.set(w.x, 0, w.z); d.scale.setScalar(1.05); add(d); }
  }
  grandWheel(0, -6);
  if (T.grand) grandFloor();
  floorZones(); waterWall(); lounge(T.grand ? -25.5 : -24, 19); cashier(T.grand ? 26.5 : 24, 20.5); aisleDecor();
  if (T.grand) { pokerRoomWalls(); pitPodium(18, 4); wayfinding(); inviteKiosk(8.6, 21.2); for (const L of LAYOUT) if (L.num && tableObjs[L.game + L.slot]) tableSign(tableObjs[L.game + L.slot], L.num, L.game); }
  boutique(SHOP_X, -14.2);
  doorway(scene, CLASSIC_X, BACK_Z, { kind: 'classic' }, 'CLASSIC FELT', 'Casual · free chips · room codes', '#4fe08a', 'classic');
  }
  flushInst();
  for (const o of picks) if (['table', 'shop', 'classic', 'bar', 'darts', 'leaders', 'axe', 'archery', 'private', 'seat'].includes(o.userData.kind)) mergeStatic(o);
  { const pgs = []; for (const o of picks) o.traverse(c => { if (c.userData.propCards) pgs.push(c); }); for (const g of pgs) mergeStatic(g); }
  // the room itself (walls, floor trim, pillars, lamps, decals) never moves: fold its loose parts into a few big meshes
  { const st = new THREE.Group(); st.userData.statics = true; const loose = scene.children.filter(o => o.isMesh && !o.isInstancedMesh && !o.userData.dyn && !o.renderOrder && o !== me && !Array.isArray(o.material) && !picks.includes(o));
    for (const o of loose) { scene.remove(o); st.add(o); } scene.add(st); mergeStatic(st); }
  if (G5ON) { ground6(); obst = null; lampHot5(); flatFix6(scene); } poolMap6(scene); leanAll(scene);
  home = homePose(); cam.fov = home.fov; cam.updateProjectionMatrix(); cam.position.copy(home.pos); lookNow.copy(home.look); cam.lookAt(lookNow);
  if (composer) composer.dispose(); composer = lite ? null : new Film6(scene, { glow: 0.17, wide: 0.92, knee: 0.95, ao: 0.9 });   // src/film6.js
  setLive(pendingLive || liveData || {}); placeMe(); if (G5ON) { crowd5Init(); setCrowd5(crowdWant5); } else syncCrowd(); needs = true;
  // compile every shader the floor uses now (in the background where the browser can), instead of hitching the first
  // time you turn toward something new
  PF.build = Math.round(performance.now() - tb0);
  if (BT6) BT6.dead = true; BT6 = G5ON && !/[?&]nobatch=1/.test(location.search) ? new Batch6(scene) : null; HD6 = BT6 ? new Herd6(scene) : null;
  warmStart6();
}

/* ---------------- interaction ---------------- */
function pickAt(cx, cy) {
  const r = R.domElement.getBoundingClientRect();
  ptr.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, cam);
  const hits = ray.intersectObjects(picks, true);
  for (const h of hits) { let o = h.object; while (o && !picks.includes(o)) o = o.parent; if (o) return o; }
  return null;
}
function setHover(o) {
  if (hoverObj === o) return;
  if (hoverObj && hoverObj.userData.ring) hoverObj.userData.ring.material.opacity = 0;
  hoverObj = o; if (o && o.userData.ring) o.userData.ring.material.opacity = 0.85;
  R.domElement.style.cursor = o ? 'pointer' : 'grab';
  if (opts.onHover) opts.onHover(o ? pub(o.userData) : null);
  needs = true;
}
const pub = ud => { const o = {}; for (const k of ['kind', 'game', 'slot', 'code', 'stakes', 'host', 'label', 'i', 'hi', 'pv', 'num', 'taken', 'lvl', 'car', 'boA', 'term', 'portal', 'ph', 'tub', 'd', 'roof', 'board']) if (ud[k] !== undefined) o[k] = ud[k]; if (ud.seats) o.nseat = ud.seats.length; return o; };
// the same mesh with only the triangles within r of a point: walls and columns are joined into meshes of tens of thousands of them
const TN6 = { v: new THREE.Vector3(), m: new THREE.Matrix4() };
function trisNear6(q, p, r) {
  const g = q.geometry, ix = g.index, P = g.attributes.position, n = Math.min(ix ? ix.count : P.count, g.drawRange.start + g.drawRange.count); if (n < 1500 || Array.isArray(q.material) || P.isInterleavedBufferAttribute) return q;
  const c = TN6.v.copy(p).applyMatrix4(TN6.m.copy(q.matrixWorld).invert()), e = q.matrixWorld.elements, R0 = r / Math.max(1e-4, Math.min(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10]))), A = P.array, I = ix && ix.array, out = [], lo = [c.x - R0, c.y - R0, c.z - R0], hi = [c.x + R0, c.y + R0, c.z + R0];
  for (let i = g.drawRange.start; i + 2 < n; i += 3) { const a = I ? I[i] : i, b = I ? I[i + 1] : i + 1, d = I ? I[i + 2] : i + 2; let ok = true; for (let k = 0; k < 3 && ok; k++) { const x = A[a * 3 + k], y = A[b * 3 + k], z = A[d * 3 + k]; if (x < lo[k] && y < lo[k] && z < lo[k] || x > hi[k] && y > hi[k] && z > hi[k]) ok = false; } if (ok) out.push(a, b, d); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', P); G.setIndex(out); G.boundingSphere = g.boundingSphere; const M = new THREE.Mesh(G, q.material); M.matrixWorld.copy(q.matrixWorld); return M;
}
// where your character stands to use something, and the path there (along the aisles so it doesn't walk through tables)
// quick travel: the usual standing spot, unless it (or the camera 4 m behind it) is boxed in; then try the other three sides
const standKey6 = (p, lv) => p.x.toFixed(1) + ' ' + lv + ' ' + p.z.toFixed(1);
// an unseen box around a big model, so you can click the model itself (and get its button when you walk up to it)
function pickBox6(parent, x, z, w, h, d, ud) { const o = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.y = h / 2; m.userData.dyn = true; o.add(m); o.position.set(x, 0, z); o.userData = ud; parent.add(o); picks.push(o); return o; }
function goStand(o, slow) {   // slow: take as long as it needs (tools/bake-stands.js works all the spots out ahead of time)
  const d0 = standPoint(o); if (!G5ON) return d0;
  const p = new THREE.Vector3(); o.getWorldPosition(p); const lv = Math.max(0, Math.round(d0.y / UP5)), ox = d0.x - p.x, oz = d0.z - p.z, L = Math.hypot(ox, oz) || 1;
  const clear = (x, z) => { const [rx, rz] = resolve(x, z, lv); return Math.hypot(rx - x, rz - z) < 0.02 && x > -WALL_X + 0.8 && x < WALL_X - 0.8 && z > WALL_Z + 0.8 && z < FRONT_Z - 0.6; };
  if (!slow) { const B = STANDS6[standKey6(p, lv)]; if (B && clear(B[0], B[1])) return new THREE.Vector3(B[0], d0.y, B[1]); }   // known already: finding it took up to a quarter of a second
  // three that look best from a spot picked by eye: far enough back to see the whole wheel, straight at a row of slots, past the pillar to Mississippi Stud
  { const u = o.userData, r = o.rotation.y, A = u.kind === 'wheel' ? [1.2, 8.7] : u.game === 'slots' ? [3.5 * Math.sin(r), 3.5 * Math.cos(r)] : u.game === 'mstud' ? [-3.46, 1.5] : u.kind === 'chess' ? [0.9, 3.1] : null; if (A) { const q = resolve(p.x + A[0], p.z + A[1], lv); if (Math.hypot(q[0] - p.x - A[0], q[1] - p.z - A[1]) < 0.8) return new THREE.Vector3(q[0], d0.y, q[1]); } }
  const rc = new THREE.Raycaster(), a = new THREE.Vector3(), b = new THREE.Vector3(), mine = o2 => { while (o2) { if (o2 === me || o2 === o) return true; o2 = o2.parent; } return false; };
  // only what stands near this spot is looked at: the separate pieces themselves (kept on their own layers), never the big joined meshes
  const hs = [], sp = new THREE.Sphere(); let N6 = null; rc.layers.enableAll(); rc.camera = cam;
  const near = () => { if (N6) return N6; N6 = []; const R6 = L * 1.7 + 7; scene.traverseVisible(q => { if (!q.isMesh || q.userData.batch6 || !q.geometry || mine(q) || C5 && q.parent === C5.g) return; for (let z = q; z; z = z.parent) if (z.userData.rig) return;   // (people walk on, so they don't count)
    if (q.isInstancedMesh) { if (!q.boundingSphere) q.computeBoundingSphere(); sp.copy(q.boundingSphere); } else { if (!q.geometry.boundingSphere) q.geometry.computeBoundingSphere(); sp.copy(q.geometry.boundingSphere); } sp.applyMatrix4(q.matrixWorld); if (sp.center.distanceTo(p) < sp.radius + R6) N6.push(q.isInstancedMesh ? q : trisNear6(q, p, R6)); }); return N6; };
  let TL = 0;   // out of time: go with what is known
  const hit = (stop) => { const dir = b.clone().sub(a), len = dir.length() - stop; if (len <= 0) return false; rc.set(a, dir.normalize()); rc.far = len; const l = near(); TL = TL || performance.now() + (slow ? 1e6 : 110); for (const q of l) { if (performance.now() > TL) return false; hs.length = 0; try { rc.intersectObject(q, false, hs); } catch (e) {} if (hs.length) return true; } return false; };
  // how much is in the way at a spot (0 is a clean view), giving up as soon as it is no better than the best one so far
  const mess = (x, z, ux, uz, best) => { let n = 0; const D = Math.hypot(x - p.x, z - p.z);
    // between your head and where the camera will sit, or right in front of the camera
    for (const [sd, hy] of [[-0.7, 1.6], [0, 1.6], [0.7, 1.6], [0, 0.9], [-1.2, 2.2], [1.2, 2.2]]) { a.set(x, d0.y + hy, z); b.set(x + ux * 4.1 + uz * (1.5 + sd * 0.8), d0.y + 3, z + uz * 4.1 - ux * (1.5 + sd * 0.8)); if (hit(-1) && (n += 3) >= best) return n; }
    // between the camera and what you came to see, and between you and it
    a.set(x + ux * 4 + uz * 1.5, d0.y + 3, z + uz * 4 - ux * 1.5); for (const h of [0.9, 1.8]) { b.set(p.x, d0.y + h, p.z); if (hit(1.4) && (n += 3) >= best) return n; }
    a.set(x, d0.y + 0.6, z); b.set(p.x, d0.y + 0.6, p.z); if (D > 1.6 && hit(1.4) && (n += 2) >= best) return n;
    // something low or tall in the bottom or the sides of the picture
    a.set(x + ux * 4 + uz * 1.5, d0.y + 3, z + uz * 4 - ux * 1.5); for (const [sd, h] of [[0, 0.3], [-1, 0.5], [1, 0.5], [-1.9, 1.4], [1.9, 1.4], [0, 3.3], [0, 4.1]]) { b.set(x + uz * sd, d0.y + h, z - ux * sd); if (hit(0) && ++n >= best) return n; }
    return n; };
  const cands = [], turn = (r, k) => cands.push([(ox * Math.cos(r) + oz * Math.sin(r)) * k, (oz * Math.cos(r) - ox * Math.sin(r)) * k]);   // straight in front, then a little to either side, and only then from the side or the back
  for (const k of [1, 1.35, 0.78]) for (const r of [0, 0.4, -0.4, 0.75, -0.75]) turn(r, k); for (const k of [1, 1.35, 0.8, 1.7]) for (const r of [0, -Math.PI / 2, Math.PI / 2, Math.PI]) turn(r, k);
  let best = 9, at = null;
  for (let i = 0; i < cands.length && best > 0; i++) { if (at && (best < 3 && i > 14 || TL && performance.now() > TL)) break;   // a nearly clean view is good enough, and nobody should wait for a better one
    const [cx, cz] = cands[i], x = p.x + cx, z = p.z + cz; if (!clear(x, z)) continue; const m = mess(x, z, cx / Math.hypot(cx, cz), cz / Math.hypot(cx, cz), best) + (i < 15 ? 0 : (i - 15) % 4 === 3 ? 4 : (i - 15) % 4 ? 1 : 0); if (m < best) { best = m; at = new THREE.Vector3(x, d0.y, z); } }
  if (at) return at;
  for (const [cx, cz] of cands) { const x = p.x + cx, z = p.z + cz; if (clear(x, z)) return new THREE.Vector3(x, d0.y, z); }
  return d0;
}
function standPoint(o) {
  const ud = o.userData, p = new THREE.Vector3(); o.getWorldPosition(p);
  const k = ud.kind === 'table' ? ud.game : ud.kind, s = ud.stand || STAND[k] || [0, 3];
  if (ud.game === 'slots' && o.rotation.y) { const a = o.rotation.y; return new THREE.Vector3(p.x + s[0] * Math.cos(a) + s[1] * Math.sin(a), 0, p.z - s[0] * Math.sin(a) + s[1] * Math.cos(a)); }
  return new THREE.Vector3(p.x + s[0], (ud.lvl || 0) * UP5, p.z + s[1]);
}
function pathFrom(cur, dst) {
  const pts = [cur.clone()], aisleZ = WALK_Z;
  if (dst.z < 13 && Math.abs(cur.x - dst.x) > 0.5) {
    const ax = dst.x < 0 ? -AISLE : AISLE, back = dst.z < -9 ? BACKWAY : dst.z;
    if (cur.z < 13) pts.push(new THREE.Vector3(cur.x, 0, aisleZ));
    pts.push(new THREE.Vector3(ax, 0, aisleZ));
    pts.push(new THREE.Vector3(ax, 0, back)); pts.push(new THREE.Vector3(dst.x, 0, back));
  } else if (cur.z < 13 && dst.z >= 13) { pts.push(new THREE.Vector3(cur.x, 0, aisleZ)); }
  pts.push(dst.clone());
  return pts;
}
// the poker room has walls: walks in and out go through its doorway
const inPokerRoom = p => T.grand && p.x < -6.9 && p.x > -30.5 && p.z > -5.9 && p.z < 13.75;
function pathTo(dst) {
  if (PH6.in) return [new THREE.Vector3(mePos.x, 0, mePos.z), dst.clone()]; { const p = srPath6(dst); if (p) return p; }
  if (G5ON) { const from = new THREE.Vector3(mePos.x, meY, mePos.z), p = navPath2(from, dst); if (p && p.length > 1) return p; return [from, dst.clone()]; }
  const V = (x, z) => new THREE.Vector3(x, 0, z), IN = -8.4, OUT = -5.0, DZ = 4.2;
  let pts;
  const a = inPokerRoom(mePos), b = inPokerRoom(dst);
  if (a && b) pts = [mePos.clone(), V(IN, mePos.z), V(IN, dst.z), dst.clone()];
  else if (a) pts = [mePos.clone(), V(IN, mePos.z), V(IN, DZ)].concat(pathFrom(V(OUT, DZ), dst));
  else if (b) pts = pathFrom(mePos, V(OUT, DZ)).concat([V(IN, DZ), V(IN, dst.z), dst.clone()]);
  else pts = pathFrom(mePos, dst);
  // drop tiny steps (always keep a start and an end)
  const out = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 0.05);
  if (out.length < 2) out.push(dst.clone());
  return out;
}
function travel(o) {
  unlockMouse(); if (roam) endRoam(); if (G5ON) pkDrop();
  const ud = o.userData, dst = standPoint(o), path = pathTo(dst);
  let len = 0; for (let i = 1; i < path.length; i++) len += path[i].distanceTo(path[i - 1]);
  const dur = lite ? Math.min(1100, 400 + len * 18) : Math.min(2000, 700 + len * 28);
  const p = new THREE.Vector3(); o.getWorldPosition(p);
  const isDoor = ud.kind === 'door' || ud.kind === 'private' || ud.kind === 'classic';
  const lookAt = ud.kind === 'wheel' ? new THREE.Vector3(p.x, 6.6, p.z) : isDoor ? new THREE.Vector3(p.x, 2.4, p.z) : new THREE.Vector3(p.x, ud.kind === 'shop' ? 1.8 : 1.0, p.z + 0.2);
  const toPos = ud.kind === 'wheel' ? new THREE.Vector3(p.x + 18 * Math.sin(o.rotation.y), 5.6, p.z + 18 * Math.cos(o.rotation.y)) : isDoor ? new THREE.Vector3(p.x, 3.2, p.z + 8.5) : new THREE.Vector3(lookAt.x, ud.game === 'slots' ? 3.6 : 4.6, lookAt.z + (ud.game === 'slots' ? 7.5 : 7.2));
  if (ud.kind === 'shop' && ud.store) { lookAt.set(p.x + 3, 2.6, p.z); toPos.set(p.x + 15.5, 3.6, p.z + 1.2); }   // the Boutique storefront faces +x
  if (ud.kind === 'days') { const e = DAYS6.c[((DAYS6.st && DAYS6.st.n) || 0) % 7], A = DAYS6.ry + (e ? e.c.rotation.y : 0); if (e) e.c.getWorldPosition(lookAt); else lookAt.set(DAYS6.x, 0.6, DAYS6.z); toPos.set(lookAt.x + Math.sin(A) * 2.5, 2.15, lookAt.z + Math.cos(A) * 2.5); lookAt.y += 0.5; }   // in front of you, on the chest that opens today
  if (ud.kind === 'kart') { if (p.x > 48) { lookAt.set(p.x + 2, 0.9, p.z); toPos.set(p.x - 6.5, 2.7, p.z); } else { lookAt.set(p.x, 1.2, p.z); toPos.set(p.x - 11, 4.4, p.z); } }
  if (ud.kind === 'hrlift') { lookAt.set(p.x, 2.4, p.z); toPos.set(p.x - 9 * (Math.sign(p.x) || 1), 3.4, p.z + 1.5); }   // the High Roller lift doors on the left wall: the camera stands in the room
  if (G5ON && ud.kind === 'gifts') { toPos.set(TREE5.x + 10.5, 4.4, TREE5.z + 1.2); lookAt.set(TREE5.x + 2.8, 2.0, TREE5.z); }
  if (G5ON && (ud.kind === 'axe' || ud.kind === 'archery')) { const lx = p.x + (ud.kind === 'axe' ? -4.75 : 4.75); lookAt.set(lx, UP5 + 1.6, p.z); toPos.set(lx, UP5 + 2.8, p.z + 8.8); }
  if (ud.podium) { lookAt.set(p.x, 3.2, p.z); toPos.set(p.x - 10.5, 3.4, p.z + 0.5); }
  else if (G5ON && ud.kind === 'leaders') { lookAt.set(LOUNGE5.x - 0.2, 4.1, LOUNGE5.z); toPos.set(LOUNGE5.x - 11.5, 3.4, LOUNGE5.z); }
  if (G5ON && ud.kind === 'darts' && !ud.lvl) { lookAt.set(DARTS5.x - 0.2, 1.7, DARTS5.z); toPos.set(DARTS5.x - 9.4, 3.7, DARTS5.z + 0.4); }
  if (ud.kind === 'seat') { const f = new THREE.Vector3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)); lookAt.set(p.x + f.x * 3, 1.1, p.z + f.z * 3); toPos.set(p.x - f.x * 2.6, 3.0, p.z - f.z * 2.6); }
  // upstairs things: the camera rises with them (the ranges already count the balcony height)
  if (ud.lvl && ud.kind !== 'axe' && ud.kind !== 'archery') { lookAt.y += ud.lvl * UP5; toPos.y += ud.lvl * UP5; }
  if (G5ON && ud.kind === 'bar') { const st = !ud.roof && barSeatFor(dst); if (st) barCam6(st, toPos, lookAt); else { const q = barPan6(); lookAt.set(p.x + q, 1.2, p.z); toPos.set(p.x + q, q ? 2.55 : 3.5, p.z + (q ? 2.8 * Math.max(1, 1.8 * innerHeight / innerWidth) : 5.4)); } }
  if (ud.kind === 'table' && ud.seats && innerWidth >= 700) { const q = 215 * 7.46 / innerHeight; lookAt.x += q; toPos.x += q; if (ud.lvl) { toPos.y += 0.5; toPos.z -= 2.1; lookAt.x -= q * 0.2; toPos.x -= q * 0.2; } }   // the sit-down card stands on the right: put the table in the free part
  let sit = null;
  if (G5ON && ud.kind === 'bar' && !ud.roof) { const st = barSeatFor(dst); if (st) sit = { bar: st }; }
  if (ud.kind === 'seat' && ud.spots) { const sp = ud.spots.slice().sort((a, b) => Math.hypot(a.x - dst.x, a.z - dst.z) - Math.hypot(b.x - dst.x, b.z - dst.z)); sit = { sofa: sp[Math.floor(Math.random() * Math.min(2, sp.length))], y: (ud.lvl || 0) * UP5 }; }
  if (ud.kind === 'table' && ud.seats) {
    const taken = ud.taken || 0, P = ud.P, free = ud.seats.slice(taken).map(([sx, sz]) => ({ sx, sz, w: new THREE.Vector3(sx, 0, sz).applyMatrix4(P) }));
    free.sort((a, b) => a.w.z - b.w.z); sit = free[0] || null;
  }
  standUp(); lastStand = dst.clone();
  walk = { t0: performance.now(), dur, path, len, sit };
  camAnim = { t0: performance.now(), dur: dur + 150, fromP: cam.position.clone(), toP: toPos, fromL: lookNow.clone(), toL: lookAt, fromF: cam.fov, toF: ud.kind === 'wheel' ? 52 : 50, done: () => { if (opts.onPick) opts.onPick(pub(ud)); } };
}
let seated = false, lastStand = null, meY = 0;
function sitDown(s) {
  if (!me) return; seated = true;
  if (s.bar) { const st = s.bar; me.position.set(st.x, 0.86, st.z); me.scale.setScalar(1.1); me.rotation.y = st.ry; rigState(me, 'bar'); mePos.set(st.x, 0, st.z); if (meTag) meTag.position.set(st.x, 2.6, st.z); barSit5(st); return; }
  if (s.sofa) { const sp = s.sofa; me.position.set(sp.x, s.y + 0.8, sp.z); me.scale.setScalar(1.1); me.rotation.y = sp.face; rigState(me, 'cards'); mePos.set(sp.x, 0, sp.z); meY = s.y; if (meTag) meTag.position.set(sp.x, s.y + 2.6, sp.z); if (typeof sofaSit5 === 'function') sofaSit5(sp); return; }
  me.position.set(s.w.x, s.w.y + 0.98, s.w.z); me.scale.setScalar(0.95); me.rotation.y = Math.atan2(-s.sx, -s.sz); rigState(me, 'cards');
  mePos.set(s.w.x, 0, s.w.z); if (meTag) meTag.position.set(s.w.x, 2.55, s.w.z);
}
function standUp() {
  if (!me || !seated) return; seated = false;
  me.scale.setScalar(1.25 * DR6.f); me.position.y = meY; rigState(me, 'stand');
}
/* ---------------- open-world walking (WASD / arrows / touch stick) ---------------- */
const keys = {}, stick = { x: 0, y: 0 };
let flyOn = false;   // moderators only (the UI turns it on for admin accounts): no walls, Space up, Shift down
const PHM6 = { on: false, face: 0, pose: 'stand', z: 1 };   // photo mode (src/photo-ui.js): you face the camera and hold a pose
function photo6(on) { if (on && (!me || !roam || seated || bd || SLF)) return false; PHM6.on = !!on; if (on) { PHM6.face = me.rotation.y; PHM6.z = roamZoom; roamYaw = me.rotation.y + 0.35; roamPitch = 0; roamZoom = 0.72; } else { roamZoom = PHM6.z; roamYaw = me.rotation.y + Math.PI; rigState(me, 'stand'); } needs = true; return true; }
let solids = [], roam = null, roamYaw = 0, roamPitch = 0, roamZoom = 1, obst = null, nearObj = null;
function obstacles() {
  // a box (or a circle for round things) per thing you can bump into, sized tight to its footprint
  if (obst) return obst; obst = [];
  const b = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
  for (const o of picks) { b.setFromObject(o); b.getCenter(c); b.getSize(sz); const k = o.userData.kind; if (k === 'door' || k === 'private' || k === 'classic' || k === 'kart' || o.userData.store) continue;   // the Boutique storefront brings its own solids
    if (k === 'gifts' || k === 'darts' || k === 'leaders' || k === 'axe' || k === 'archery' || k === 'seat') continue;
    if (k === 'bar') { obst.push({ x: c.x, z: c.z, r: BAR5.r + 1.15 }); continue; }
    if (k === 'wheel') obst.push({ x: c.x, z: c.z, r: Math.min(5.2, Math.max(sz.x, sz.z) * 0.42) + 0.2 });
    else obst.push({ x: c.x, z: c.z, rx: Math.max(0.3, sz.x / 2 - 0.15), rz: Math.max(0.3, sz.z / 2 - 0.15), box: true, lvl: o.userData.lvl || 0 }); }
  for (const b of solids) obst.push(b.r ? Object.assign({}, b) : Object.assign({ box: true }, b));
  return obst;
}
// a soft shadow on the floor under every solid thing that hasn't got one yet, all in one piece
function ground6() {
  const L = obstacles().filter(o => { const w = o.box ? o.rx : o.r, h = o.box ? o.rz : o.r, y = (+o.lvl || 0) * 6; return w < 4.5 && h < 4.5 && w + h > 0.3 && !CONT6.some(c => Math.abs(c[2] - y) < 1 && Math.hypot(c[0] - o.x, c[1] - o.z) < 0.9); });
  if (!L.length) return; const P = new Float32Array(L.length * 12), U = new Float32Array(L.length * 8), I = [];
  L.forEach((o, i) => { const w = (o.box ? o.rx : o.r) * 1.25 + 0.5, h = (o.box ? o.rz : o.r) * 1.25 + 0.5, y = (+o.lvl || 0) * 6 + 0.033; P.set([o.x - w, y, o.z + h, o.x + w, y, o.z + h, o.x + w, y, o.z - h, o.x - w, y, o.z - h], i * 12); U.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, M.contact); m.renderOrder = 1; m.userData.dyn = m.userData.flat = true; m.frustumCulled = false; scene.add(m); needs = true;
}
const ME_R = 0.38;
// push a point out of everything it overlaps (also gets you out if you somehow ended up inside)
// which obstacles are near a point, in the same order as the full list: every guest asks this on every frame
const OG6 = { o: null, n: 0, m: new Map() }, OG6_C = 3, OG6_M = 1.5, OG6_0 = [];
function obNear6(x, z) {
  const O = obstacles();
  if (OG6.o !== O || OG6.n !== O.length) { OG6.o = O; OG6.n = O.length; OG6.m.clear(); for (const o of O) { const w = (o.box ? o.rx : o.r) + ME_R + OG6_M, h = (o.box ? o.rz : o.r) + ME_R + OG6_M; for (let i = Math.floor((o.x - w) / OG6_C); i <= Math.floor((o.x + w) / OG6_C); i++) for (let j = Math.floor((o.z - h) / OG6_C); j <= Math.floor((o.z + h) / OG6_C); j++) { const k = i * 4096 + j; let L = OG6.m.get(k); if (!L) OG6.m.set(k, L = []); L.push(o); } } }
  return OG6.m.get(Math.floor(x / OG6_C) * 4096 + Math.floor(z / OG6_C)) || OG6_0;
}
function resolve(nx, nz, lv, mine, all) {
  lv = lv || 0; const x6 = nx, z6 = nz;
  // on a staircase: stay between the balustrades, so you never reach the top pressed into a rail post
  if (lv === 's' && G5ON) { const st = stairAt5(nx, nz); if (st) nz = Math.max(st.z0 + ME_R, Math.min(st.z1 - ME_R, nz)); else [nx, nz] = esc6Clamp(nx, nz); }
  for (let pass = 0; pass < 3; pass++) for (const o of all ? obstacles() : obNear6(nx, nz)) {
    if (!all && (Math.abs(nx - x6) > OG6_M || Math.abs(nz - z6) > OG6_M)) return resolve(x6, z6, lv, mine, true);   // pushed out of the neighbourhood it started in: look at everything
    const ol = o.lvl || 0; if (lv === 's' || (ol !== lv && ol !== 'all') || (mine && o.pk)) continue; { const w = o.box ? o.rx : o.r, h = o.box ? o.rz : o.r; if (nx - o.x > w + ME_R || o.x - nx > w + ME_R || nz - o.z > h + ME_R || o.z - nz > h + ME_R) continue; }   // (the parkour course handles its own sides for you)
    if (o.box) {
      const px = Math.max(o.x - o.rx, Math.min(o.x + o.rx, nx)), pz = Math.max(o.z - o.rz, Math.min(o.z + o.rz, nz)), dx = nx - px, dz = nz - pz, dd = Math.hypot(dx, dz);
      if (dd >= ME_R) continue;
      if (dd > 1e-4) { nx = px + dx / dd * ME_R; nz = pz + dz / dd * ME_R; continue; }
      // inside the box: leave by the nearest side
      const l = nx - (o.x - o.rx), r = (o.x + o.rx) - nx, f = nz - (o.z - o.rz), bk = (o.z + o.rz) - nz, m = Math.min(l, r, f, bk);
      if (m === l) nx = o.x - o.rx - ME_R; else if (m === r) nx = o.x + o.rx + ME_R; else if (m === f) nz = o.z - o.rz - ME_R; else nz = o.z + o.rz + ME_R;
    } else { const dx = nx - o.x, dz = nz - o.z, dd = Math.hypot(dx, dz), rr = o.r + ME_R - 0.2; if (dd < rr) { nx = o.x + dx / (dd || 1) * rr; nz = o.z + (dd ? dz / dd : 1) * rr; } }
  }
  if (!all && (Math.abs(nx - x6) > OG6_M || Math.abs(nz - z6) > OG6_M)) return resolve(x6, z6, lv, mine, true);
  return clampU(nx, nz);
}
// how far the first solid thing at this spot would push you away (0: nothing touches you). The walking maps ask this for every half metre of every
// level; working out where you would end up (resolve) is only needed where something barely touches.
function touch6(x, z, lv) {
  for (const o of obNear6(x, z)) {
    const ol = o.lvl || 0; if (ol !== lv && ol !== 'all') continue; const ax = Math.abs(x - o.x), az = Math.abs(z - o.z);
    if (o.box) { const dx = ax - o.rx, dz = az - o.rz; if (dx >= ME_R || dz >= ME_R) continue; const d = dx <= 0 && dz <= 0 ? Math.max(dx, dz) : Math.hypot(Math.max(0, dx), Math.max(0, dz)); if (d < ME_R) return ME_R - d; }
    else { const r = o.r + ME_R - 0.2; if (ax < r && az < r) { const d = Math.hypot(ax, az); if (d < r) return r - d; } }
  }
  return 0;
}
// walkable areas outside the main hall (G5: the Sky Run terrace and its doorway); a point is pulled into whichever area is nearest
const ANNEX = [];
function clampU(x, z) {
  let bx = Math.max(-WALL_X + 1, Math.min(WALL_X - 1, x)), bz = Math.max(WALL_Z + 1.2, Math.min(FRONT_Z - 1, z)), bd = (bx - x) ** 2 + (bz - z) ** 2;
  if (bd > 0) for (const a of ANNEX) { const cx = Math.max(a.x0, Math.min(a.x1, x)), cz = Math.max(a.z0, Math.min(a.z1, z)), d = (cx - x) ** 2 + (cz - z) ** 2; if (d < bd) { bd = d; bx = cx; bz = cz; } }
  return [bx, bz];
}
function inputDir() {
  let x = (keys.d ? 1 : 0) - (keys.a ? 1 : 0), z = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0), tx = (keys.arrowright ? 1 : 0) - (keys.arrowleft ? 1 : 0);
  // the touch stick turns with sideways motion and walks with up / down
  if (Math.abs(stick.x) + Math.abs(stick.y) > 0.08) { tx = stick.x; z = stick.y; x = 0; }
  const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
  return { x, z, tx, l: Math.min(1, l) };
}
function roamStep(t, dt) {
  const d = inputDir();
  if (d.l < 0.01 && Math.abs(d.tx) < 0.01 && !roam && !pkJump && !(flyOn && (keys[' '] || keys.shift))) return false;
  if (!me || bd || shopFocus || (camAnim && !camAnim.home) || walk || wheelSpin || camHeld || LIFT6.ride) return false;
  if (!roam) { roam = { cam: cam.position.clone(), look: lookNow.clone() }; MV.cy = null; MV.vx = MV.vz = 0; if (seated) { standUp(); if (lastStand) { mePos.copy(lastStand); } } camAnim = null; unstick(); }
  const sec = Math.min(0.05, dt / 1000);
  if (flyOn) { const up = (keys[' '] ? 1 : 0) - (keys.shift ? 1 : 0); if (up) meY = Math.max(0, Math.min(22, meY + up * 6 * sec)); me.position.y = meY; }
  // W / S walk, A / D step sideways, the mouse (or arrow keys) turns you.
  // Speed eases in (~0.1s) and out (~0.08s) instead of snapping, so starts, stops and direction changes feel smooth.
  MV.turn += (d.tx * 2.4 - MV.turn) * (1 - Math.exp(-dt / (Math.abs(d.tx) > 0.01 ? 90 : 60)));
  if (Math.abs(MV.turn) > 0.001) roamYaw -= MV.turn * sec;
  { const cy = Math.cos(roamYaw), sy = Math.sin(roamYaw), tvx = (d.z * sy + d.x * cy) * (carRiding6() ? 12.5 : 7.5 * drSpeed6()), tvz = (d.z * cy - d.x * sy) * (carRiding6() ? 12.5 : 7.5 * drSpeed6());
    const k = 1 - Math.exp(-dt / (d.l > 0.01 ? 105 : 80)); MV.vx += (tvx - MV.vx) * k; MV.vz += (tvz - MV.vz) * k;
    if (d.l < 0.01 && MV.vx * MV.vx + MV.vz * MV.vz < 0.01) MV.vx = MV.vz = 0; }
  const spd = Math.hypot(MV.vx, MV.vz);
  if (spd > 0.05) {
    const vx = MV.vx * sec, vz = MV.vz * sec;
    let [nx, nz] = flyOn ? [mePos.x + vx * 2, mePos.z + vz * 2] : resolve(mePos.x + vx, mePos.z + vz, G5ON && pkAirborne() ? lvl5(pkBase) : lvl5(meY), true);
    if (flyOn) {}
    else if (G5ON && pkWant(nx, nz)) [nx, nz] = pkMove(nx, nz, sec);   // jumping, falling, or on the Sky Run
    else if (G5ON) {   // stairs and the balcony: only move where there's a floor within a step of where you are
      let y = surf5(nx, nz, meY);
      if (y == null) { y = surf5(nx, mePos.z, meY); if (y != null) nz = mePos.z; else { y = surf5(mePos.x, nz, meY); if (y != null) nx = mePos.x; else { nx = mePos.x; nz = mePos.z; y = meY; } } }
      meY = y;
    }
    // blocked by a wall or table: drop the speed into it so you don't keep pushing at full speed when it ends
    if (Math.abs(nx - mePos.x) < Math.abs(vx) * 0.3) MV.vx *= 0.5; if (Math.abs(nz - mePos.z) < Math.abs(vz) * 0.3) MV.vz *= 0.5;
    const moved = Math.hypot(nx - mePos.x, nz - mePos.z); mePos.set(nx, 0, nz);
    if ((MV.st = (MV.st || 0) + moved) > 1.45) { MV.st = 0; if (opts.onStep && !carRiding6() && !pkAir) opts.onStep(); }   // a soft footstep
    me.position.set(mePos.x, meY, mePos.z);   // the walk cycle in people.js does the bobbing
    roam.face = d.l < 0.01 && spd < 2 ? null : Math.atan2(MV.vx, MV.vz);   // face where you walk, backwards and sideways too (Kason: backpedaling looked wrong)
  } else if (!flyOn && G5ON && pkWant(mePos.x, mePos.z)) { pkMove(mePos.x, mePos.z, sec); me.position.set(mePos.x, meY, mePos.z); roam.face = null; }
  else { me.position.y = meY + (me.position.y - meY) * 0.8; roam.face = null; }
  { let dr = (roam && roam.face != null ? (PHM6.on ? PHM6.face = roam.face : roam.face) : PHM6.on ? PHM6.face : roamYaw + Math.PI) - me.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; me.rotation.y += dr * (1 - Math.exp(-dt / 60)); }
  if (meTag) meTag.position.set(mePos.x, 2.5 * Math.max(0.7, DR6.f) + me.position.y, mePos.z); if (meTro) meTro.rotation.y = performance.now() / 900;
  // follow camera: behind and above, turned by roamYaw
  // drag to orbit and tilt, scroll or pinch to zoom
  // close over-the-shoulder framing (Kason: the old 6.6m follow view was way too zoomed out); scroll still pulls back
  const tall = innerWidth / Math.max(1, innerHeight) < 0.8, dist = ((tall ? 5.4 : 4.4) + (carRiding6() ? 1.3 : 0)) * roamZoom * (1 + (DR6.f - 1) * 0.55), fov = tall ? 68 : 58;
  const el = (PHM6.on ? 0.1 : 0.36) + roamPitch, hgt = 1.4 * DR6.f + Math.sin(el) * dist, flat = Math.cos(el) * dist;
  // the camera swings around a smoothed point at your feet with a smoothed yaw: turning orbits cleanly instead of the
  // camera cutting across the circle, and walking doesn't jolt it
  if (MV.cy == null) { MV.cy = roamYaw; MV.px = mePos.x; MV.pz = mePos.z; MV.py = meY; }
  { let dy = roamYaw - MV.cy; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); MV.cy += dy * (1 - Math.exp(-dt / (locked() ? 22 : 45)));
    const kp = 1 - Math.exp(-dt / 70); MV.px += (mePos.x - MV.px) * kp; MV.pz += (mePos.z - MV.pz) * kp; MV.py += (meY - MV.py) * (1 - Math.exp(-dt / 120));
    if ((mePos.x - MV.px) ** 2 + (mePos.z - MV.pz) ** 2 > 36) { MV.px = mePos.x; MV.pz = mePos.z; MV.py = meY; } }
  // standing at something: step the camera to one side so you don't stand in front of the thing you came to see
  { const on = nearObj && spd < 0.6 && !PHM6.on && !carRiding6(); MV.sh = (MV.sh || 0) + ((on ? (tall ? 0.7 : 1.55) : 0) - (MV.sh || 0)) * (1 - Math.exp(-dt / (on ? 420 : 260))); }
  const cyaw = MV.cy, off = new THREE.Vector3(Math.sin(cyaw) * flat, hgt + MV.py, Math.cos(cyaw) * flat), want = new THREE.Vector3(MV.px, 0, MV.pz).add(off); want.x += Math.cos(cyaw) * MV.sh; want.z -= Math.sin(cyaw) * MV.sh;
  // never let the follow camera leave the room (that's how you'd see through a wall)
  const ann = (MV.px < -WALL_X + 0.3 || MV.px > WALL_X - 0.3) && ANNEX.find(a => a.cam && MV.px >= a.x0 - 0.8 && MV.px <= a.x1 + 0.8 && MV.pz >= a.z0 - 0.8 && MV.pz <= a.z1 + 0.8);
  if (ann) { const c = ann.cam; want.x = Math.max(c.x0, Math.min(c.x1, want.x)); want.z = Math.max(c.z0, Math.min(c.z1, want.z)); want.y = Math.min(c.ceil, want.y); }
  else { want.x = Math.max(-WALL_X + 0.5, Math.min(WALL_X - 0.5, want.x)); want.z = Math.max(WALL_Z + 0.5, Math.min(FRONT_Z + 0.2, want.z)); want.y = Math.min(ceilH() - 1.1, want.y); }
  if (G5ON) { const l = lvlOf5(meY); if (l + 1 < LV6 && deck5(l + 1, want.x, want.z)) want.y = Math.min(want.y, UP5 * (l + 1) - 0.9); if (l && deck5(l, want.x, want.z)) want.y = Math.max(want.y, UP5 * l + 1.0); }
  const kc = 1 - Math.exp(-dt / 55), kw = 1 - Math.exp(-dt / 30);   // walls/ceiling clamps can jump, so keep a light smoothing on top
  cam.position.lerp(want, kw); lookNow.set(MV.px - Math.sin(cyaw) * 4, MV.py + 1.6 + roamPitch * 1.5, MV.pz - Math.cos(cyaw) * 4);
  if (Math.abs(cam.fov - fov) > 0.1) { cam.fov += (fov - cam.fov) * kc; cam.updateProjectionMatrix(); }
  cam.lookAt(lookNow);
  // what's close enough to play?
  let best = null, bdist = 1e9; const v = new THREE.Vector3();
  const bb = new THREE.Box3(), cc = new THREE.Vector3(), ss = new THREE.Vector3();
  for (const o of picks) {
    if (!o.userData._fp) { bb.setFromObject(o); bb.getCenter(cc); bb.getSize(ss); o.userData._fp = { x: cc.x, z: cc.z, rx: ss.x / 2, rz: ss.z / 2 }; }
    if (G5ON && (o.userData.lvl || 0) !== lvlOf5(meY)) continue;
    const f = o.userData._fp, ex = Math.max(0, Math.abs(mePos.x - f.x) - f.rx), ez = Math.max(0, Math.abs(mePos.z - f.z) - f.rz), dd = Math.hypot(ex, ez);
    // prefer what you're facing when two things are close
    const tx = f.x - mePos.x, tz = f.z - mePos.z, tl = Math.hypot(tx, tz) || 1, face = (-Math.sin(roamYaw) * tx - Math.cos(roamYaw) * tz) / tl, came = o === MV.to && (mePos.x - MV.tx) ** 2 + (mePos.z - MV.tz) ** 2 < 2,   // you came for this one: its button wins, and a sofa never wins over a game
      sc = dd + (1 - face) * 0.6 - (came ? 8 : 0) + (o.userData.kind === 'seat' && !o.userData.tub ? 1 : 0) - (o.userData.kind === 'boss' && face > 0.5 ? 1.2 : 0);
    if (dd < (came ? 7 : o.userData.kind === 'wheel' ? 4.5 : 1.8) && sc < bdist) { bdist = sc; best = o; }
  }
  const nb = best;
  if (nb !== nearObj) { nearObj = nb; setHover(nb); if (opts.onNear) opts.onNear(nb ? pub(nb.userData) : null); }
  return true;
}
function unstick() { if (!me) return; if (G5ON && pkHold()) return; if (G5ON && surf5(mePos.x, mePos.z, meY) == null) meY = 0; let [x, z] = resolve(mePos.x, mePos.z, lvl5(meY)); if (G5ON && surf5(x, z, meY) == null) { meY = 0; [x, z] = resolve(mePos.x, mePos.z, 0); } if (G5ON) meY = surf5(x, z, meY) || 0; mePos.set(x, 0, z); me.position.x = x; me.position.z = z; me.position.y = meY; }
const MV = { vx: 0, vz: 0, turn: 0, stride: 0, cy: null, px: 0, pz: 0, py: 0 };   // smoothed walking and camera state
function startRoam() { if (roam || !me) return; MV.vx = MV.vz = MV.turn = 0; MV.cy = null; roam = { t: performance.now() }; unstick(); me.rotation.y = roamYaw + Math.PI; if (opts.onRoam) opts.onRoam(true); }
function useNear() { if (roam && nearObj && !walk && !camAnim) { const o = nearObj; endRoam(); travel(o); return true; } return false; }
function endRoam() { unlockMouse(); const was = !!roam; roam = null; if (nearObj) { nearObj = null; if (opts.onNear) opts.onNear(null); } if (was && opts.onRoam) opts.onRoam(false); }
function onKey(e) {
  if (!mounted || !mounted.isConnected || bd) return;
  const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable)) return;
  const k = (e.key || '').toLowerCase(); const down = e.type === 'keydown';
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys[k] = down; if (down && opts.onRoam && !roam) opts.onRoam(true); e.preventDefault(); }
  if (down && (k === 'e' || k === 'enter') && roam) { if (useNear()) e.preventDefault(); }
  if (flyOn && (k === ' ' || k === 'shift')) { keys[k] = down; if (down && opts.onRoam && !roam) opts.onRoam(true); e.preventDefault(); return; }
  if (k === ' ' && G5ON && me && !e.repeat) { if (down) { pkJumpNow(); if (opts.onRoam && !roam) opts.onRoam(true); } e.preventDefault(); }   // Space jumps
  if (k === ' ' && !G5ON && down && roam) { if (useNear()) e.preventDefault(); }
  if (down && k === 'c' && G5ON && !e.repeat) pkBack();
  if (down && k === 'f' && !e.repeat) { const r = useProp(); if (r && opts.onProp) opts.onProp(r); }
  if (down && k === 'g' && !e.repeat && opts.onPrankKey) opts.onPrankKey();
  if (down && k === 'v' && !e.repeat && opts.onCeleKey) opts.onCeleKey();
  if (down && k === 'q') roamYaw += 0.35; if (down && k === 'r') roamYaw -= 0.35;
  if (down && k === 'escape' && roam && performance.now() - unlockedAt > 400) { endRoam(); goHome(); }
}
function setStick(x, y) { stick.x = x; stick.y = y; if ((x || y) && opts.onRoam && !roam) opts.onRoam(true); }

/* ---------------- the crowd: guests who walk the floor (more when few real players are on) ---------------- */
const GUEST_NAMES = ['Ace', 'Belle', 'Chip', 'Deuce', 'Echo', 'Flo', 'Grit', 'Hex', 'Ivy', 'Jett', 'Kit', 'Lux', 'Max', 'Nova', 'Ozzy', 'Pip'];
let crowd = [], crowdWant = 0, crowdGroup = null, barStools = [], bartender = null;
function crowdSpots() {
  // places a guest might stroll to: in front of slots, the wheel, the bar, the cashier, the tree, the poker room host, the pit rail
  const sp = [[0, 2.2], [-3.2, -1.5], [3.2, -1.5], [0, 19], [-4.5, 15.3], [4.5, 15.3], [-14, 15.3], [14, 15.3], [-24, 15.2], [24, 15.2], [0, -11.7], [-8, -11.7], [8, -11.7], [-25.5, 15.8], [26.5, 17.6], [-8.4, 2.2], [-8.4, 11], [9, 10.5], [27, 10.5], [-29, 4], [29, 6]];
  for (const o of picks) if (o.userData.game === 'slots') { const d = standPoint(o); sp.push([d.x, d.z]); }
  return sp.filter(([x, z]) => { const [rx, rz] = resolve(x, z); return Math.hypot(rx - x, rz - z) < 0.05; });
}
function crowdPath(a, b) {
  const save = mePos.clone(); mePos.copy(a); const p = pathTo(b); mePos.copy(save); return p;
}
let crowdWant5 = 60;
function setCrowd(n) { if (G5ON) { crowdWant5 = Math.max(0, Math.min(C5_MAX, n | 0)); setCrowd5(crowdWant5); return; } crowdWant = Math.max(0, Math.min(14, n | 0)); syncCrowd(); }
function syncCrowd() {
  if (!scene || !T.grand) return;
  if (!crowdGroup || crowdGroup.parent !== scene) { crowdGroup = new THREE.Group(); add(crowdGroup); crowd = []; }
  const spots = crowd.spots || (crowd.spots = crowdSpots());
  while (crowd.length < crowdWant) {
    const used = crowd.map(c => c.name), name = GUEST_NAMES.find(n => !used.includes(n)) || ('Guest' + crowd.length);
    const av = avatar(dressFor(name), { seed: name }); av.scale.setScalar(1.15);
    const s0 = spots[(crowd.length * 7 + 3) % spots.length], pos = new THREE.Vector3(s0[0], 0, s0[1]);
    av.position.copy(pos); crowdGroup.add(av);
    const tag = nameTag(crowdGroup, name, pos.x, 2.4, pos.z, '#c9c3b4'); tag.scale.multiplyScalar(0.7);
    crowd.push({ name, av, tag, pos, path: null, k: 1, wait: 1000 + Math.random() * 5000, face: null, ph: Math.random() * 6 });
  }
  while (crowd.length > crowdWant) { const c = crowd.pop(); if (c.sit) c.sit.by = null; if (c.bar) c.bar.by = null; crowdGroup.remove(c.av); crowdGroup.remove(c.tag); }
  crowd.spots = spots; shadowDirty = 2; needs = true;
}
function stepCrowd(t, dt) {
  if (!crowd.length) return;
  const sec = Math.min(0.05, dt / 1000), spots = crowd.spots;
  for (const c of crowd) {
    if (!c.path) {
      c.wait -= dt;
      if (c.sit) { if (c.wait <= 0) { c.sit.by = null; c.sit = null; c.av.position.set(c.pos.x, 0, c.pos.z); rigState(c.av, 'stand'); c.wait = 1500; } continue; }
      c.av.position.y *= 0.8;
      if (c.face != null) { let dr = c.face - c.av.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; c.av.rotation.y += dr * 0.08; }
      if (c.wait <= 0 && T.grand && Math.random() < 0.3) {
        const st = barStools.filter(b => !b.by)[Math.floor(Math.random() * 6)];
        if (st) { const [rx, rz] = resolve(st.x, Math.min(st.z, FRONT_Z - 0.3)), to = new THREE.Vector3(rx, 0, rz);
          if (to.distanceTo(c.pos) > 0.5) { c.path = crowdPath(c.pos, to); c.k = 1; c.bar = st; st.by = c; continue; } }
      }
      if (c.wait <= 0) { const s = spots[Math.floor(Math.random() * spots.length)], to = new THREE.Vector3(s[0], 0, s[1]); if (to.distanceTo(c.pos) > 2) { c.path = crowdPath(c.pos, to); c.k = 1; } else c.wait = 2000; }
      continue;
    }
    const tgt = c.path[c.k];
    if (!tgt && c.bar) { const st = c.bar; c.bar = null; c.path = null; c.sit = st; c.av.position.set(st.x, 0.86, st.z); rigState(c.av, 'bar'); c.av.rotation.y = st.a + Math.PI; c.wait = 9000 + Math.random() * 15000; c.tag.position.set(st.x, 2.75, st.z); continue; }
    if (!tgt) { c.path = null; c.wait = 3000 + Math.random() * 9000; c.face = c.av.rotation.y + (Math.random() - 0.5); continue; }
    const dx = tgt.x - c.pos.x, dz = tgt.z - c.pos.z, d = Math.hypot(dx, dz), sp = 1.6 * sec;
    if (d < sp + 0.05) { c.pos.set(tgt.x, 0, tgt.z); c.k++; }
    else {
      let nx = c.pos.x + dx / d * sp, nz = c.pos.z + dz / d * sp;
      // keep a little space from the player and the other guests
      if (me) { const ex = nx - mePos.x, ez = nz - mePos.z, ed = Math.hypot(ex, ez); if (ed < 0.9 && ed > 1e-3) { nx += ex / ed * (0.9 - ed) * 0.5; nz += ez / ed * (0.9 - ed) * 0.5; } }
      c.pos.set(nx, 0, nz);
      const want = Math.atan2(dx, dz); let dr = want - c.av.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; c.av.rotation.y += dr * 0.15;
    }
    c.av.position.set(c.pos.x, Math.abs(Math.sin(t * 0.012 + c.ph)) * 0.1, c.pos.z);
  }
  for (const c of crowd) if (!c.sit) c.tag.position.set(c.pos.x, 2.45 + c.av.position.y, c.pos.z);
  if (bartender) { bartender.rotation.y = Math.sin(t * 0.0006) * 0.5; }
  needs = true;
}
/* ---------------- seated: the casino behind a table you're playing at ---------------- */
// bd declared at top;   // { o, hidden: [...] }
function backdropOff() {
  if (PKC.cp && bd && PKC.cp.t === bd.table) PKC.cp = null; pkCards(null);
  if (typeof TB !== 'undefined' && TB.on && (TB.game === 'blackjack' || TB.game === 'poker' || TB.game === 'inbetween')) tbClose();
  bdNames = null; if (!bd) return; for (const x of bd.hidden) x.visible = true; tableChips(bd.table, true); bd = null; if (cam) { cam.clearViewOffset(); cam.updateProjectionMatrix(); } if (liveGroup) liveGroup.visible = true; if (bdPeople) { scene.remove(bdPeople); bdPeople = null; } bdKey = ''; if (me) me.visible = true; if (meTag) meTag.visible = true;
}
function backdrop(game, code, pv) {
  if (game) phOut6(true);
  backdropOff(); if (roam) endRoam(); down = null;
  if (!game || !cam) { camHeld = false; return; }
  // First person: you sit at the front seat of the real table for this game and look across it into the room.
  if (me) me.visible = false; if (meTag) meTag.visible = false;
  const tall = innerWidth / Math.max(1, innerHeight) < 0.8;
  // the table you actually joined (by its room code), else the first table for that game
  const t = (code && picks.find(o => o.userData.kind === 'table' && o.userData.code === code)) || (pv && picks.find(o => o.userData.kind === 'table' && o.userData.pv === pv)) || picks.find(o => o.userData.kind === 'table' && o.userData.game === game && !o.userData.slot) || picks.find(o => o.userData.kind === 'table' && o.userData.game === game);
  const c = new THREE.Vector3(); if (t) t.getWorldPosition(c);
  if (t && !t.userData._fp) { const bb = new THREE.Box3().setFromObject(t), cc = bb.getCenter(new THREE.Vector3()), ss = bb.getSize(new THREE.Vector3()); t.userData._fp = { x: cc.x, z: cc.z, rx: ss.x / 2, rz: ss.z / 2 }; }
  // frame the table by its chairs (plus the dealer side), not by everything hung off the table group
  const ss = (t && t.userData.seats) || [], xs = ss.map(q => q[0]).concat([0]), zs = ss.map(q => q[1]).concat([t && t.userData.dealer ? t.userData.dealer[1] - 0.6 : 0]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const fp = t ? { x: c.x + (x0 + x1) / 2, z: c.z + (z0 + z1) / 2, rx: (x1 - x0) / 2 + 0.5, rz: (z1 - z0) / 2 + 0.5 } : { x: 0, z: 0, rx: 3, rz: 2 };
  // you sit at the front of the real table and look down at it; the cards and chips are drawn right on it
  const ty = t ? c.y : 0;   // tables upstairs sit on the balcony floor
  // Seated view: just behind and above your own chair (your character sits in it, lower middle of the screen),
  // looking across the table, instead of the old high camera that backed far off over the table.
  let pos = t ? new THREE.Vector3(fp.x, ty + (tall ? 7 : 4.4), fp.z + fp.rz + (tall ? 3 : 1.3)) : new THREE.Vector3(0, 3.6, 14.2);
  let aim = new THREE.Vector3(fp.x, ty + 0.4, fp.z + (tall ? 0.6 : 0.45));
  if (t && (t.userData.seats || []).length) {
    const sw = t.userData.seats.map(([sx, sz]) => new THREE.Vector3(sx, 0, sz).applyMatrix4(t.userData.P)), my = sw.reduce((a, b) => (b.z > a.z ? b : a), sw[0]);
    const out = new THREE.Vector3(my.x - fp.x, 0, my.z - fp.z).normalize();
    // just behind and above your chair, looking toward the far side: your character's head and shoulders sit at the
    // bottom of the view and the board stays clear
    const bk = tall ? 1.8 : 1.3;
    pos = new THREE.Vector3(my.x + out.x * bk, my.y + (tall ? 4.2 : 3.5), my.z + out.z * bk);
    aim = new THREE.Vector3(fp.x - out.x * 0.35, my.y + 0.3, fp.z - out.z * 0.35);   // aimed a little nearer so your own cards sit above the controls
    bdMySeat = my;
  } else bdMySeat = null;
  // blackjack: lean in over the cloth, so the cards, circles and plates fill the view (they are the game, not the panel)
  const lean = (game === 'blackjack' || game === 'inbetween' || game === 'poker') && t && bdMySeat;
  if (lean) { const out = new THREE.Vector3(bdMySeat.x - c.x, 0, bdMySeat.z - c.z).normalize(), asp = innerWidth / Math.max(1, innerHeight), ib = game === 'inbetween', pk = game === 'poker', d = Math.max(3.1, Math.min(5.6, (tall ? (ib ? 1.32 : pk ? 1.5 : 1.75) : pk ? 2.9 : 2.45) / (Math.tan((tall ? 33 : 26) * Math.PI / 180) * asp)));
    aim = new THREE.Vector3(c.x + out.x * (ib ? 0.55 : pk ? (tall ? 0.15 : 0) : 0.8), ty + 1, c.z + out.z * (ib ? 0.55 : pk ? (tall ? 0.15 : 0) : 0.8)); pos = aim.clone().add(new THREE.Vector3(out.x * 0.66, 0.75, out.z * 0.66).multiplyScalar(d)); }
  const dir = aim.clone().sub(pos);
  const base = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
  if (liveGroup) liveGroup.visible = false;
  const y0 = Math.atan2(-dir.x, -dir.z);   // face the table even from a side seat
  bd = { hidden: [], table: t, fp, pos, yaw: y0, pitch: base, ty: y0, y0, tp: base, base, rel: 0 };
  // the real game's cards are drawn on this table now, so the decorative cards come off it (no fake cards next to your real ones)
  if (t) { t.traverse(o => { if (o.userData.prop && o.visible) { o.visible = false; bd.hidden.push(o); } }); tableChips(t, false); }
  camAnim = null; cam.position.copy(pos); cam.fov = tall ? 66 : (bdMySeat ? 52 : 46); applyInset(); bdAim(1);
  // back the camera off until the whole table (chairs included) fits above the controls at the bottom
  if (t && !lean) { const back = pos.clone().sub(aim).normalize().multiplyScalar(0.2), v = new THREE.Vector3(), pts = (t.userData.seats || []).map(([sx, sz]) => { const w = new THREE.Vector3(sx, 0, sz).applyMatrix4(t.userData.P); return [w.x, w.z]; }).sort((a, b) => a[1] - b[1]).slice(0, -1);   // your own seat (the nearest) may sit under the controls; framing it pushed the camera far back
    // keep every seat above the controls docked at the bottom (about 300px on a desktop screen)
    const lim = tall ? 56 : Math.max(48, Math.min(64, 100 * (1 - 250 / Math.max(500, innerHeight)) - 2));
    for (let k = 0; k < 70; k++) { cam.updateMatrixWorld(); let ok = true;
      for (const [x, z] of pts) { v.set(x, ty + 1, z).project(cam); const sx = (v.x + 1) * 50, sy = (1 - v.y) * 50; if (sx < (tall ? 1 : 3) || sx > (tall ? 99 : 97) || sy < 13 || sy > lim) ok = false; }
      if (ok || k > (bdMySeat ? 6 : 24)) break; pos.add(back); bdAim(1); } }   // the seat view backs off at most ~1.2m   // at most ~5m back, so you stay at your seat
  camHeld = true; shadowDirty = 2;
}
// the other players at your table, as 3D characters in the seats around you (you're the front seat)
let bdPeople = null, bdKey = '', bdMySeat = null;
let bdNames = null;
function seatPeople(list) {
  // tells change often; they're applied to the people already seated instead of rebuilding everyone
  const tells = {}; (list || []).forEach(p => { if (p.tell) tells[p.name] = p.tell; });
  const key = JSON.stringify((list || []).map(p => Object.assign({}, p, { tell: undefined }))); if (key === bdKey && bdPeople) { bdPeople.children.forEach(a => tellOn(a, tells[a.userData.who])); return; } bdKey = key;
  if (bdPeople) { scene.remove(bdPeople); bdPeople = null; }
  if (!bd || !bd.table || !list || !list.length) return;
  const o = bd.table, P = o.userData.P || o.matrixWorld, seats = o.userData.seats || [];
  if (list[0] && list[0].sx != null) {   // the table screen told us exactly where each player sits
    bdPeople = new THREE.Group(); add(bdPeople);
    const prev = bdNames, center = new THREE.Vector3().setFromMatrixPosition(P); bdNames = new Set(list.map(p => p.name));
    list.forEach(p => { const a = avatar(p.look || dressFor(p.name), { seed: p.name }), w = p.me && bdMySeat ? bdMySeat.clone() : new THREE.Vector3(p.sx, 0, p.sz).applyMatrix4(P);
      if (p.me) { a.visible = false; a.position.set(w.x, w.y + 0.98, w.z); a.rotation.y = Math.atan2(center.x - w.x, center.z - w.z); a.scale.setScalar(0.95); rigSet(a, 'cards'); a.userData.who = p.name; a.userData.me = true; bdPeople.add(a); return; } a.position.set(w.x, w.y + 0.98, w.z); a.rotation.y = Math.atan2(-p.sx, -p.sz) + (p.ry || 0); a.scale.setScalar(0.95); rigSet(a, 'cards'); a.userData.who = p.name; tellOn(a, p.tell); bdPeople.add(a);
      if ((prev && !prev.has(p.name)) || (C5 && C5.joining.has(p.name))) joinIn(p.name, a, w, center); });
    shadowDirty = 2; needs = true; return;
  }
  const w = seats.map(([sx, sz], i) => ({ i, sx, sz, v: new THREE.Vector3(sx, 0, sz).applyMatrix4(P) }));
  const mine = w.reduce((a, b) => (b.v.distanceTo(bd.pos) < a.v.distanceTo(bd.pos) ? b : a), w[0]);
  const ang = x => { let a = Math.atan2(x.sx, x.sz) - Math.atan2(mine.sx, mine.sz); while (a <= 0) a += Math.PI * 2; return a; };
  const free = w.filter(x => x !== mine).sort((a, b) => ang(a) - ang(b));
  // spread players around the table instead of bunching them next to you
  const n = Math.min(list.length, free.length);
  const pick = free.slice().sort((a, b) => b.v.distanceTo(bd.pos) - a.v.distanceTo(bd.pos)).slice(0, Math.min(n, free.length - 2)).sort((a, b) => ang(a) - ang(b));
  bdPeople = new THREE.Group(); add(bdPeople);
  const prev = bdNames, center = new THREE.Vector3().setFromMatrixPosition(P); bdNames = new Set(list.map(p => p.name));
  pick.forEach((x, k) => { const p = list[k], a = avatar(p.look || dressFor(p.name), { seed: p.name }); a.position.set(x.v.x, x.v.y + 0.98, x.v.z); a.rotation.y = Math.atan2(-x.sx, -x.sz); a.scale.setScalar(0.95); rigSet(a, 'cards'); a.userData.who = p.name; tellOn(a, p.tell); bdPeople.add(a);
    // someone new at the table walks over from the casino floor and sits down, instead of popping in
    if ((prev && !prev.has(p.name)) || (C5 && C5.joining.has(p.name))) joinIn(p.name, a, x.v, center);
  });
  shadowDirty = 2; needs = true;
}
// a bot joining your table: a guest from the floor walks over and takes the chair (or, on the old floor, they walk in from nearby)
function joinIn(name, a, seat, center) {
  if (C5 && crowd5Join(name, a, seat, a.rotation.y)) return;
  const out = new THREE.Vector3(seat.x - center.x, 0, seat.z - center.z).normalize(), sy = seat.y || 0, from = new THREE.Vector3(seat.x + out.x * 6, sy, seat.z + out.z * 6), to = new THREE.Vector3(seat.x, sy + 0.98, seat.z), ry = a.rotation.y, t0 = performance.now(), grp = bdPeople;
  a.position.copy(from); rigSet(a, 'stand');
  anim.push(function walkIn(t) { if (bdPeople !== grp || t - t0 > 4000) { const ix = anim.indexOf(walkIn); if (ix >= 0) anim.splice(ix, 1); if (a.position.y < sy + 0.9) { a.position.copy(to); a.rotation.y = ry; rigState(a, 'cards'); } return; } const k2 = Math.min(1, (t - t0) / 2600); a.position.lerpVectors(from, to, k2); a.position.y = 0.98 * Math.max(0, (k2 - 0.88) / 0.12); a.rotation.y = k2 < 0.85 ? Math.atan2(to.x - from.x, to.z - from.z) : ry; if (k2 >= 1) rigState(a, 'cards'); needs = true; shadowDirty = 1; });
}
// a fixed outfit per name, so a bot always looks the same (players without a look get one too)
function dressFor(name) {
  let h = 7; for (const ch of String(name || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const of = slot => SHOP.ITEMS.filter(it => it.slot === slot && !it.gift);
  const pickOf = (slot, n, chance) => { const l = of(slot); return l.length && (h >>> n) % 100 < chance ? l[(h >>> (n + 3)) % l.length].id : null; };
  const b = of('body'); return { body: b[h % b.length].id, hat: pickOf('hat', 2, 45), face: pickOf('face', 5, 30), ears: null, extra: pickOf('extra', 9, 25) };
}
// point the seated camera where you're looking (yaw 0 = across your table)
function bdAim(k) {
  if (!bd) return; bd.yaw += (bd.ty - bd.yaw) * k; bd.pitch += (bd.tp - bd.pitch) * k;
  bd.z = (bd.z || 0) + ((bd.look ? bd.tz || 0 : 0) - (bd.z || 0)) * k;
  const cp = Math.cos(bd.pitch); lookNow.set(bd.pos.x - Math.sin(bd.yaw) * cp * 10, bd.pos.y + Math.sin(bd.pitch) * 10, bd.pos.z - Math.cos(bd.yaw) * cp * 10);
  cam.position.copy(bd.pos);
  // looking around: scroll pulls the camera up and back from your seat so you can take in the whole floor
  if (bd.z > 0.001) { const d = bd.z * 16; cam.position.x += Math.sin(bd.yaw) * d; cam.position.z += Math.cos(bd.yaw) * d; cam.position.y += bd.z * 5;
    cam.position.x = Math.max(-WALL_X + 0.6, Math.min(WALL_X - 0.6, cam.position.x)); cam.position.z = Math.max(WALL_Z + 0.6, Math.min(FRONT_Z + 0.2, cam.position.z)); cam.position.y = Math.min(ceilH() - 0.6, cam.position.y);
    lookNow.set(cam.position.x - Math.sin(bd.yaw) * cp * 10, cam.position.y + Math.sin(bd.pitch) * 10, cam.position.z - Math.cos(bd.yaw) * cp * 10); }
  cam.lookAt(lookNow); needs = true;
  if (window.__feltOnCam) try { window.__feltOnCam(); } catch (e) {}
}
// keep the table centred in the part of the screen the side panel doesn't cover
let viewInset = 0;
let bdLift = false;   // the button panel is open at the bottom of a card table: lift the table so your chips stay above it
function setLift(on) { if (!!on === bdLift) return; bdLift = !!on; if (!cam || !R) return; applyInset(); needs = true; if (bd) bdAim(1); }
function setInset(px) { px = Math.max(0, Math.round(px || 0)); if (px === viewInset || !cam || !R) return; viewInset = px; applyInset(); if (bd) bdAim(1); }
function applyInset() { if (!cam || !R) return; let fb = 0, z = 1; const w = R.domElement.clientWidth || innerWidth, h = R.domElement.clientHeight || innerHeight, fi = FV && !bd ? (FV.inset = fvInset(w)) : 0; if (bd && viewInset > 0) cam.setViewOffset(w + viewInset, h, viewInset, 0, w, h); else if (bd && w < h * 0.8) cam.setViewOffset(w, h, 0, Math.round(h * (document.querySelector('.dock .me') ? 0.085 : 0.035)), w, h); else if (bd && bdLift) cam.setViewOffset(w, h, 0, Math.round(h * 0.15), w, h); else if (fi > 0) cam.setViewOffset(w + fi, h, fi, 0, w, h); else if (FV && !bd && (fb = fvUp(w, h)) > 0) { z = FV.fit ? Math.min(FV.fit, (h - fb) / h * FV.tall) : Math.min(w / (document.querySelector('.modal.m-roulette') ? 1.5 : document.querySelector('.modal.m-craps') ? 1.02 : 0.95), h - fb) / h; cam.setViewOffset(w, h, 0, Math.round(fb / 2), w, h); } else cam.clearViewOffset(); cam.zoom = Math.min(1, z); cam.updateProjectionMatrix(); }
// a phone held upright: the panel covers the bottom, so the table is fitted into the space above it
function fvUp(w, h) { if (w >= 700 || h <= w) return 0; const el = document.querySelector('.modal:is(.m-roulette,.m-craps,.m-slots):has(.rl3d) .box, .modal:has(.cpdock) .box'); if (!el) return 0; const r = el.getBoundingClientRect(); return r.height > 0 && r.width > w * 0.8 && r.top > h * 0.3 ? h - r.top : 0; }
// where a point on your table (table-local coords) is on screen, in % of the view
const _tp = new THREE.Vector3();
function tableToScreen(lx, ly, lz) {
  if (!bd || !bd.table || !cam) return null;
  _tp.set(lx, ly, lz).applyMatrix4(bd.table.userData.P).project(cam);
  return { x: (_tp.x + 1) * 50, y: (1 - _tp.y) * 50, on: _tp.z < 1 };
}
function tableBox() { if (!bd || !bd.table) return null; const P = bd.table.userData.P, fp = bd.fp; const o = new THREE.Vector3().setFromMatrixPosition(P); return { cx: fp.x - o.x, cz: fp.z - o.z, rx: fp.rx, rz: fp.rz }; }
// look around from your seat (drag), or snap back to the table
function lookAround(on) { if (!bd) return; bd.look = !!on; if (!on) { bd.ty = bd.y0 || 0; bd.tp = bd.base; bd.tz = 0; unlockMouse(); } else if (R && R.domElement.requestPointerLock && matchMedia('(pointer:fine)').matches) { try { const p = R.domElement.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } }
function walkStep(t) {
  if (!walk || !me) return;
  const k = Math.min(1, (t - walk.t0) / walk.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  if (!(walk.len > 0.01)) { walk = null; return; }
  let d = e * walk.len, i = 1;
  while (i < walk.path.length - 1 && d > walk.path[i].distanceTo(walk.path[i - 1])) { d -= walk.path[i].distanceTo(walk.path[i - 1]); i++; }
  const a = walk.path[i - 1], b = walk.path[i], seg = a.distanceTo(b) || 1;
  mePos.copy(a).lerp(b, Math.min(1, d / seg)); meY = mePos.y; mePos.y = 0;
  me.position.set(mePos.x, meY + Math.abs(Math.sin(t * 0.02)) * 0.18 * (k < 1 ? 1 : 0), mePos.z);
  const dir = Math.atan2(b.x - a.x, b.z - a.z); let dr = dir - me.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; me.rotation.y += dr * 0.25;
  if (meTag) meTag.position.set(mePos.x, 2.5 + me.position.y, mePos.z);
  if (k >= 1) { const s = walk.sit; walk = null; me.position.y = meY; if (s) sitDown(s); }
}
let down = null, moved = 0;
// mouse look: click the floor while walking and the mouse turns you (Esc gives the mouse back)
const locked = () => !!(R && document.pointerLockElement === R.domElement);
function lockMouse() { if (!R || locked() || !roam || bd || !R.domElement.requestPointerLock) return; try { const p = R.domElement.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
function unlockMouse() { if (locked()) try { document.exitPointerLock(); } catch (e) {} }
let unlockedAt = 0;
document.addEventListener('pointerlockchange', () => { if (!locked()) { unlockedAt = performance.now(); if (bd && bd.look && opts.onLookEnd) opts.onLookEnd(); } if (opts && opts.onLock) opts.onLock(locked()); if (!locked()) for (const k in keys) keys[k] = keys[k] && document.hasFocus(); });
function leverHit(e) {
  if (!SLF || !R) return false; const lv = SLF.g.userData.slot3d.lever(SLF.i); if (!lv) return false;
  const r = R.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam);
  return ray.intersectObject(lv, true).length > 0;
}
function onDown(e) { if (e.__tb) { down = null; return; } if (leverHit(e)) { down = null; dispatchEvent(new Event('felt:lever')); return; } if (locked()) { down = null; if (bd) { unlockMouse(); return; } if (e.button === 0) useNear(); return; } down = { x: e.clientX, y: e.clientY, pan: panTarget, yaw: roamYaw, pitch: roamPitch, by: bd ? bd.ty : 0, bp: bd ? bd.tp : 0 }; moved = 0; }
function onMove(e) {
  if (e.__tb) return;
  if (locked() && bd) { bd.ty -= (e.movementX || 0) * 0.0026; bd.tp = Math.max(-1.35, Math.min(0.75, bd.tp - (e.movementY || 0) * 0.0022)); bd.rel = 0; return; }
  if (locked()) { if (roam) { roamYaw -= (e.movementX || 0) * 0.0026; roamPitch = Math.max(-0.42, Math.min(0.7, roamPitch + (e.movementY || 0) * 0.0022)); } return; }
  if (bd) { if (down) { const dx = e.clientX - down.x, dy = e.clientY - down.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy)); bd.ty = down.by - dx * 0.005; bd.tp = Math.max(-1.2, Math.min(0.45, down.bp + dy * 0.004)); } return; }
  if (down && roam) { const dx = e.clientX - down.x, dy = e.clientY - down.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy)); if (moved > 6) { roamYaw = down.yaw - dx * 0.006; roamPitch = Math.max(-0.42, Math.min(0.7, down.pitch + dy * 0.004)); } return; }
  if (down) { const dx = e.clientX - down.x; moved = Math.max(moved, Math.abs(dx) + Math.abs(e.clientY - down.y)); if (moved > 6 && !camAnim && !shopFocus) { panTarget = Math.max(-16, Math.min(16, down.pan - dx * (34 / innerWidth))); R.domElement.style.cursor = 'grabbing'; needs = true; } return; }
  if (camAnim || e.pointerType === 'touch' || shopFocus || !mounted) return;
  if (e.target !== R.domElement) { if (hoverObj) setHover(null); return; }
  const h6 = pickAt(e.clientX, e.clientY); setHover(h6 && atGame6() && !sameGame6(h6) ? null : h6);
}
const atGame6 = () => !!(cpFocusOn || rlFocusOn || crFocusOn || SLF || (typeof TB !== 'undefined' && TB.on));
const sameGame6 = o => { const u = o.userData; return SLF ? u.kind === SLF.g.userData.kind && u.game === SLF.g.userData.game : u.game === (cpFocusOn || (rlFocusOn ? 'roulette' : crFocusOn ? 'craps' : TB.game)); };
function onUp(e) {
  if (locked()) return;
  if (e.__tb) return;
  if (bd) { down = null; bd.rel = performance.now(); return; }
  const wasTap = down && moved < 8; down = null; if (!R) return; R.domElement.style.cursor = hoverObj ? 'pointer' : 'grab';
  // a tap still works while the camera glides home; only a walk or the boutique close-up blocks it
  if (!wasTap || (camAnim && !camAnim.home) || walk || shopFocus || !mounted || e.target !== R.domElement) return;
  let o = pickAt(e.clientX, e.clientY);
  // fingers are wide: if the exact point missed, try a small ring around it
  if (!o && e.pointerType !== 'mouse') for (const [dx, dy] of [[0, -14], [0, 14], [-14, 0], [14, 0], [-10, -10], [10, -10], [-10, 10], [10, 10]]) { o = pickAt(e.clientX + dx, e.clientY + dy); if (o) break; }
  if (o && (o.userData.kind === 'gift' || o.userData.kind === 'barseat' || (o.userData.kind === 'drink' && !roam))) { if (opts.onPick) opts.onPick(pub(o.userData)); }
  else if (o && atGame6() && !sameGame6(o)) { /* busy playing: a stray click never walks you off to the piece behind your game */ }
  else if (o) { setHover(o); travel(o); }
  else if (roam && e.pointerType === 'mouse') lockMouse();
}
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function frame(t) {
  raf = requestAnimationFrame(frame); if (LEAN.warm) hurry6();
  if (!mounted || document.hidden) return;
  if (lost6Hold()) return;
  const tf = performance.now();
  if (!mounted.isConnected) { unmount(); return; }   // the page moved on to a table
  const dt = lastT ? t - lastT : 16; lastT = t; calm6(dt); tune(dt);
  if (typeof KT3 !== 'undefined' && KT3 && KT3.on && !(SR6.on && !KT3.drive && !KT3.watch)) { stepPeople(t, dt); srStep6(t, dt); ktFrame(t); ktRender(); return; }   // at the Speedway: only the track scene runs (src/kart3d.js)
  walkStep(t); drinkStep6(performance.now(), dt);
  if (roamStep(t, dt)) { /* the follow camera is handled in roamStep */ }
  else if (camAnim) {
    const k = Math.min(1, (t - camAnim.t0) / camAnim.dur), e = ease(k);
    cam.position.lerpVectors(camAnim.fromP, camAnim.toP, e); lookNow.lerpVectors(camAnim.fromL, camAnim.toL, e);
    cam.fov = camAnim.fromF + (camAnim.toF - camAnim.fromF) * e; cam.updateProjectionMatrix(); cam.lookAt(lookNow);
    if (k >= 1) { const d = camAnim.done; camAnim = null; d && d(); }
  } else if (bd) {
    if (!down && !bd.look && bd.rel && performance.now() - bd.rel > 2600) { bd.ty = bd.y0 || 0; bd.tp = bd.base; bd.rel = 0; }
    if (Math.abs(bd.ty - bd.yaw) + Math.abs(bd.tp - bd.pitch) + Math.abs((bd.look ? bd.tz || 0 : 0) - (bd.z || 0)) > 0.0005) bdAim(1 - Math.exp(-dt / 90));
  } else if (camHeld) {
    // stay where the last trip ended (a game sheet is open)
  } else if (Math.abs(panX - panTarget) > 0.01) {
    panX += (panTarget - panX) * 0.12; const h = homePose(); cam.position.copy(h.pos); lookNow.copy(h.look); cam.lookAt(lookNow);
  } else if (!lite && !shopFocus) {
    const h = homePose(); cam.position.set(h.pos.x + Math.sin(t * 0.00012) * 0.8, h.pos.y + Math.sin(t * 0.0002) * 0.25, h.pos.z); cam.lookAt(lookNow);
  }
  if (me && !walk && !seated && !roam) me.rotation.y += ((shopFocus ? 0.35 : 0) - me.rotation.y) * 0.08;
  if (T.grand) { const over = cam.position.y > ceilH() - 0.2; if (over !== ceilHidden) { ceilHidden = over; scene.traverse(o => { if (o.userData.ceil) o.visible = !over; }); } }
  hall6(() => { if (C5) stepCrowd5(t, dt); else stepCrowd(t, dt); });
  stepPeers(dt); if (bubbles.length) stepBubbles(); stepPeople(t, dt); if (G5ON) stepPk(t); if (G5ON && liveGroup && (++tagFadeN % 8 === 0)) tagFade5();
  if (PH6.in) { phStep6(t); if (t - hallT6 > 1000) { hallT6 = t; hall6(() => runAnim(t)); } } else runAnim(t);
  if (TH6) th6Step();
  if (BT6 && !PH6.in) BT6.step(t);
  stepProps(); stepFun(t, dt);
  clearView6();
  fadeTags();
  if (meBlob && me) { meBlob.position.x = me.position.x; meBlob.position.z = me.position.z; meBlob.visible = me.visible && !(HD6 && HD6.sn); }
  if (!warmStep6()) return;
  if (R.shadowMap.enabled && shadowDirty > 0 && !Q.still) { if (BT6 && composer && BT6.scene === scene && BT6.ready) shadeNow6(t); else { R.shadowMap.needsUpdate = true; shadowDirty--; } }
  const tr = performance.now();
  if (HD6) HD6.step(t);
  srStep6(t, dt); mirStep6(); if (!srDraw6()) slim6(() => { if (composer) composer.render(); else drawHall6(); });
  const te = performance.now(); PF.js += tr - tf; PF.gl += te - tr; PF.n++; speedLog6(dt, tr - tf, te - tr);
}
// running totals of script time and render-submit time per frame (FELT_CASINO.perf reads and resets them)
const PF = { js: 0, gl: 0, n: 0 };
// the last two minutes in 5 second pieces: [frames a second, script ms, drawing ms, slowest frame ms, quality step, sharpness] (FELT_CASINO.speed)
const SL6 = { ms: 0, js: 0, gl: 0, n: 0, top: 0, out: [] };
function speedLog6(dt, js, gl) {
  if (dt > 2000) return;
  SL6.ms += dt; SL6.js += js; SL6.gl += gl; SL6.n++; if (dt > SL6.top) SL6.top = dt; if (SL6.ms < 5000) return;
  const r = v => Math.round(v * 10) / 10; SL6.out.push([r(SL6.n * 1000 / SL6.ms), r(SL6.js / SL6.n), r(SL6.gl / SL6.n), Math.round(SL6.top), Q.step, Q.dpr]); if (SL6.out.length > 24) SL6.out.shift(); SL6.ms = SL6.js = SL6.gl = SL6.n = SL6.top = 0;
}
// Adaptive quality: watch real frame times and step quality down until the casino holds ~60fps on this device.
const Q = { dpr: 1, mir: true, fx: true, n: 0, sum: 0, warm: 0, bloom: true, step: 0, prev: 0, undo: null, done: false, big: 0, near: 1, no: {}, last: '', ok: 0 };
let shadowDirty = 3;
function all6() {
  const was = { near: Q.near, fx: Q.fx, bloom: Q.bloom, dpr: Q.dpr }, size = d => { if (Q.dpr !== d) { Q.dpr = d; R.setPixelRatio(d); resize(); } }; Q.last = 'all'; Q.all = true; Q.near = 1.6; Q.fx = Q.bloom = false; const mir = Q.mir; Q.mir = false; size(Math.min(Q.dpr, 1));
  Q.undo = () => { Q.all = false; Q.mir = mir; Q.near = was.near; Q.fx = was.fx; Q.bloom = was.bloom; size(was.dpr); };
}
// Only lower quality when it actually makes frames faster. A browser that caps the frame rate
// (battery saver, 30Hz screens) gets the same frame time at any quality, so we put quality back and stop.
function tune(dt) {
  if (document.hidden || dt > 2000) return; if (dt > 960 && dt < 1040) { Q.n = Q.sum = Q.big = 0; return; }   // one picture a second exactly: another window covers the game, and the browser is saving power
  if (dt > 250) { if (++Q.big < 6) return; } else Q.big = 0;   // one long frame is a hiccup; six in a row is a very slow machine
  if (Q.done) { if (Q.hq) return; Q.rs = (Q.rs || 0) + dt; Q.rn = (Q.rn || 0) + 1; if (Q.rs > 15000) { const av = Q.rs / Q.rn; if (Q.climb === 1) { Q.climb = 2; if (av > 19.5) Q.mir = false; keepQ6(); Q.rs = Q.rn = 0; return; } if (!Q.climb && Q.all && !Q.mir && av < 18) { Q.climb = 1; Q.mir = true; Q.rs = Q.rn = 0; return; }   // smooth with everything off: try the mirrored floor again, once
    const slow = Q.rs / Q.rn > 24 && (Q.again = (Q.again || 0) + 1) < 4; Q.rs = Q.rn = 0; if (slow) { Q.done = false; Q.n = Q.sum = 0; Q.no = {}; } } return; }   // look again every 15 seconds: another part of the floor may be heavier
  if (typeof BT6 !== 'undefined' && BT6 && (BT6.tex || !BT6.ready)) return;   // the room is still being sent to the graphics card: that is not how it will run
  if (Q.warm < 40) { Q.warm += Math.max(1, dt / 60); return; }
  Q.sum += dt; Q.n++;
  if (Q.n < 60 && !(Q.n >= 12 && Q.sum > 1100)) return;   // about a second is enough to judge: a slow machine should not wait several seconds for every step
  const avg = Q.sum / Q.n; Q.n = 0; Q.sum = 0;
  if (Q.undo) { if (avg > Q.prev * 0.9) { Q.undo(); Q.no[Q.last] = true; if (Q.last === 'all') Q.no.near = Q.no.fx = Q.no.bloom = true; } Q.undo = null; }   // it didn't help: put it back and try the next thing
  // five smooth seconds without the mirrored floor: try it once more, and keep it only if it stays smooth
  if (Q.climb === 1) { Q.climb = 2; if (avg > 19.5) Q.mir = false; keepQ6(); return; }
  if (avg < 19 && Q.mir === false && !Q.climb && (Q.sm = (Q.sm || 0) + 1) > 5) { Q.climb = 1; Q.mir = true; return; }
  if (avg < 19) { if (Q.step && ++Q.ok === 5) keepQ6(); return; }
  // a slow machine (over ~28ms a frame) may go a bit below 1x (kept only if it is really faster); otherwise stay sharp
  const floor = avg > 28 ? 0.75 : Math.min(devicePixelRatio || 1, lite ? 1 : 1.25);
  Q.prev = avg; Q.step++; Q.ok = 0;
  if (avg > 30 && !Q.all && !Q.no.all && composer && Q.near < 1.6) all6();   // clearly slow: do it all at once instead of a second of lag per step (put back like any other step if it doesn't help)
  else if (Q.near < 1.6 && !Q.no.near) { Q.last = 'near'; Q.near = 1.6; Q.undo = () => { Q.near = 1; }; }   // small things far away go first (src/batch6.js)
  else if (Q.mir && MIR6.k.value && !Q.no.mir) { Q.last = 'mir'; Q.mir = false; Q.undo = () => { Q.mir = true; }; }
  else if (Q.fx && composer && !Q.no.fx) { Q.last = 'fx'; Q.fx = false; Q.undo = () => { Q.fx = true; }; }
  else if (Q.bloom && composer && !Q.no.bloom) { Q.last = 'bloom'; Q.bloom = false; Q.undo = () => { Q.bloom = true; }; }
  else if (Q.dpr > floor + 0.01 && !Q.no.dpr) { const was = Q.dpr; Q.last = 'dpr'; Q.dpr = Math.max(floor, Q.dpr - 0.25); R.setPixelRatio(Q.dpr); resize(); Q.undo = () => { Q.dpr = was; R.setPixelRatio(was); resize(); }; }
  else if (R.shadowMap.enabled && !Q.still && !Q.no.shadow && avg > 40) { Q.last = 'shadow'; Q.still = true; Q.undo = () => { Q.still = false; shadowDirty = 2; }; }   // the shadows stay as they are and are not drawn again (switching them off would rebuild every program)
  else if (avg > 24 && !Q.no.all && !Q.all && composer) all6();   // no single step helped enough to notice: a machine short on processor time needs several small ones together
  else { Q.done = true; keepQ6(); if (Q.no.bloom && Q.no.dpr && Q.no.near) Q.again = 9; }   // nothing helps: the browser caps the frame rate, so stay sharp and stop trying
}
let camHeld = false, ceilHidden = false;
const _cp = new THREE.Vector3();
function fadeTags() {
  // name tags and table labels are big enough to read from the lobby, so fade them out up close
  const list = xtags.slice(); if (liveGroup) liveGroup.children.forEach(o => { if (o.isSprite) list.push(o); }); if (meTag) list.push(meTag); for (const c of crowd) list.push(c.tag);
  if (bd) { for (const sp of list) sp.visible = false; return; }
  // tags draw over everything, so on the two-story floor only show the ones on the level you're on
  const vl = G5ON ? (me && !camHeld ? lvlOf5(meY) : lvlOf5(cam.position.y - 1.8)) : 0;
  for (const sp of list) { const d = sp.position.distanceTo(cam.position), a = Math.max(0, Math.min(1, (d - 9.5) / 5, roam ? (19 - d) / 4 : 1)); sp.material.opacity = sp === meTag ? Math.max(a, 0) : a; sp.visible = a > 0.02 && (!G5ON || sp === meTag || lvlOf5(sp.position.y - 1) === vl); }
}
function resize() {
  if (!R || !mounted) return;
  const w = mounted.clientWidth || innerWidth, h = mounted.clientHeight || innerHeight;
  R.setSize(w, h, false); cam.aspect = w / h; if (!camAnim && !camHeld) { const hp = homePose(); cam.fov = hp.fov; cam.position.copy(hp.pos); lookNow.copy(hp.look); cam.lookAt(lookNow); } applyInset();
  if (composer) composer.setSize(w, h);
  needs = true;
}
function mount(el, o) {
  opts = o || {}; lite = !!opts.lite;
  const tk = THEMES[opts.theme] ? opts.theme : 'lux';
  if (!R) {
    R = new THREE.WebGLRenderer({ antialias: opts.aa !== false, stencil: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.shots }); order6(R); lost6Init(); R.debug.checkShaderErrors = !!navigator.webdriver;   // reading the driver's log stops the page each time a material is first drawn; tests keep it

    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NeutralToneMapping;
    R.shadowMap.enabled = !lite; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
    cam = new THREE.PerspectiveCamera(50, 1, 0.2, 1300);   // far enough for the whole Speedway
    R.domElement.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('keydown', onKey); addEventListener('keyup', onKey); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
    R.domElement.addEventListener('wheel', e => { if (bd && bd.look) { e.preventDefault(); bd.tz = Math.max(0, Math.min(1, (bd.tz || 0) + e.deltaY * 0.0011)); return; } if (!roam) return; e.preventDefault(); roamZoom = Math.max(0.5, Math.min(1.9, roamZoom * Math.exp(e.deltaY * 0.0012))); }, { passive: false });
    R.domElement.addEventListener('pointerleave', () => { if (!down) setHover(null); });
    addEventListener('resize', resize);
    R.domElement.style.touchAction = 'none'; R.domElement.className = 'c3d';
  }
  // sharp on a Retina laptop (with AA) at well under half the pixels of 2x; light mode starts at 1x
  Q.dpr = Math.min(devicePixelRatio || 1, lite ? 1 : 1.25); Q.n = 0; Q.sum = 0; Q.warm = 0; Q.done = false; Q.undo = null; Q.step = 0; Q.fx = Q.bloom = Q.mir = true; Q.near = 1; Q.all = false; Q.no = {}; Q.big = 0; if (!lite) lastQ6(); if (/[?&]hq=1/.test(location.search)) { Q.dpr = devicePixelRatio || 1; Q.near = 1; Q.fx = Q.bloom = Q.mir = true; Q.all = false; Q.done = Q.hq = true; }   // ?hq=1 keeps full quality (for taking pictures)
  R.setPixelRatio(Q.dpr);
  GD = lite ? 0.5 : 1; LAMB = lite;
  mounted = el; el.appendChild(R.domElement);
  backdropOff(); camAnim = null; camHeld = false; walk = null; panX = panTarget = 0; shopFocus = false; if (roam) endRoam();
  if (!scene || scene.userData.theme !== tk || scene.userData.lite !== lite) { themeKey = tk; T = THEMES[tk]; build(); scene.userData.theme = tk; scene.userData.lite = lite; }
  resize(); setHover(null);
  if (opts.thirdPerson) { roamYaw = 0; startRoam(); const off = new THREE.Vector3(0, 3.0, 4.2); cam.position.copy(mePos).add(off); lookNow.set(mePos.x, 1.9, mePos.z - 5); cam.lookAt(lookNow); }
  if (!raf) raf = requestAnimationFrame(frame);
}
// run something that belongs to the casino floor while you may be upstairs in a penthouse, which is a scene of its own (src/pent6.js)
let hallT6 = 0;
function hall6(fn) { const S = PH6; if (!S.in || !S.keep) return fn(); const up = [scene, picks, solids]; [scene, picks, solids] = S.keep; try { return fn(); } finally { S.keep = [scene, picks, solids]; [scene, picks, solids] = up; obst = null; } }
function unmount() { phOut6(true); unlockMouse(); mounted = null; walk = null; camAnim = null; if (R && R.domElement.parentNode) R.domElement.parentNode.removeChild(R.domElement); if (raf) { cancelAnimationFrame(raf); raf = 0; } }
function setTheme(k) { if (!THEMES[k] || !R) return; themeKey = k; T = THEMES[k]; build(); scene.userData.theme = k; scene.userData.lite = lite; resize(); }
function goHome(cb) {
  if (!cam) return; treeFocus(false); barLeave(); if (roam) endRoam(); if (!opts.thirdPerson) roamYaw = 0; camHeld = false; shopFocus = false; if (seated) { standUp(); if (me && lastStand) { mePos.copy(lastStand); me.position.set(mePos.x, 0, mePos.z); if (meTag) meTag.position.set(mePos.x, 2.5, mePos.z); } } const h = homePose();
  camAnim = { t0: performance.now(), dur: 900, fromP: cam.position.clone(), toP: h.pos, fromL: lookNow.clone(), toL: h.look, fromF: cam.fov, toF: h.fov, done: cb || null, home: !cb };
  if (opts.thirdPerson && !cb && !bd) { camAnim = null; startRoam(); }
}
function hold() { camHeld = true; }
function focusShop(on) {
  if (!cam) return; if (roam) endRoam(); if (on && seated) standUp(); shopFocus = !!on; camHeld = false; const h = homePose();
  camAnim = { t0: performance.now(), dur: 900, fromP: cam.position.clone(), toP: h.pos, fromL: lookNow.clone(), toL: h.look, fromF: cam.fov, toF: h.fov, done: null };
}
// for automated tests: where something is on screen, so a test can click it like a person would
function screenOf(kind, game) {
  const o = picks.find(p => p.userData.kind === kind && (!game || p.userData.game === game)); if (!o || !R) return null;
  const v = new THREE.Vector3(); o.getWorldPosition(v); v.y += kind === 'wheel' ? 5 : kind === 'door' || kind === 'private' || kind === 'classic' ? 2 : 1;
  v.project(cam); const r = R.domElement.getBoundingClientRect();
  return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, on: v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 };
}
function snapshot() { srStep6(performance.now(), 16); if (srDraw6()) return R.domElement.toDataURL('image/jpeg', 0.85); if (composer) composer.render(); else R.render(scene, cam); return R.domElement.toDataURL('image/jpeg', 0.85); }

// one broken animation must not black out the whole casino: it gets a few tries, then it is dropped
function runAnim(t) { for (let i = 0; i < anim.length; i++) { const f = anim[i]; try { f(t); } catch (e) { f.bad = (f.bad || 0) + 1; if (f.bad === 1) setTimeout(() => { throw e; }); if (f.bad > 20) { anim.splice(i--, 1); console.warn('animation dropped', e && e.message); } } } }
window.FELT_CASINO = { open6, midX: () => (innerWidth - (FV && FV.inset || 0)) / 2, get lost6() { return LOST6; }, get dbg6() { return { scene, R, BT6, KEPT6 }; }, get warm6() { return !!LEAN.warm || !mounted || !LEAN.n; }, lose6() { const x = R.getContext().getExtension('WEBGL_lose_context'); x.loseContext(); setTimeout(() => x.restoreContext(), 300); }, get mir6() { return MIR6; }, get bo6() { return BO; }, mirNow() { MIR6.n = 0; mirStep6(); }, get pool6() { const d = POOL6.map.value && POOL6.map.value.image.data, L = []; if (d) for (let i = 0; i < d.length; i += 4 * 37) L.push(THREE.DataUtils.fromHalfFloat(d[i])); L.sort((a, b) => a - b); return [0.1, 0.3, 0.5, 0.7, 0.8, 0.9, 0.97].map(q => +L[Math.floor(q * L.length)].toFixed(2)); }, get night6() { return { to: NIGHT6.to, k: NIGHT6.k.value, stage: NIGHT6.stage }; }, resolve6: (x, z, l, all) => resolve(x, z, l, false, all), get speed() { return SL6.out; }, throwAt: throw6, throwNow: th6Throw, pieceSpot: (i, u) => TB.piece && TB.piece.spot ? TB.piece.spot(i, u) : null, get throwing() { return TH6 && { mode: TH6.mode, n: TH6.n, stuck: TH6.stuck.length, flying: !!TH6.fly }; }, adTour: i => adTour(i), adNow: () => ADTV ? ADTV.chs.map(c => adPlay(c).ad.id) : [], get adPlaces() { return AD_PLACE; }, bakeStands() { const m = {}, v = new THREE.Vector3(); for (const o of picks) { if (!o.userData.kind || !o.parent) continue; o.getWorldPosition(v); const d = goStand(o, true), k = standKey6(v, Math.max(0, Math.round(d.y / UP5))); m[k] = [+d.x.toFixed(2), +d.z.toFixed(2)]; } return m; }, get warmed6() { return LEAN.all; }, get settled() { return !LEAN.warm && (!BT6 || BT6.ready) && calmed6(); }, coinShower, santa: santa5, presentTaken: presentTaken5, get xmasOn() { return !!(XM5 && XM5.scene === scene); }, get xmas() { return XM5 ? { gifts: XM5.gifts.map(g => ({ k: g.k, x: g.x, z: g.z, y: g.y, falling: !!g.fall })), flying: !!XM5.fly, sleigh: XM5.sleigh ? XM5.sleigh.position.toArray().map(v => +v.toFixed(1)) : null, snow: XM5.snow ? XM5.snow.N : 0 } : null; }, fireworks(n) { return fireworks5(n); }, pkSet(best, top) { PK5.best = best || 0; PK5.top = top || []; pkHud(); }, get pk() { return G5ON ? { list: PK5.list.map(p => ({ x: +p.x.toFixed(2), z: +p.z.toFixed(2), top: p.top, r: p.r || 0, rx: p.rx || 0, rz: p.rz || 0, ry: p.ry || 0, kind: p.kind })), stand: pkStand ? PK5.list.indexOf(pkStand) : -1, air: pkAir, y: +meY.toFixed(2), run: PK5.run ? { cp: PK5.run.cp ? PK5.run.cp.n : 0, done: PK5.run.done == null ? null : Math.round(PK5.run.done), fell: PK5.run.fell } : null, best: PK5.best } : null; }, pkForce(v) { PK5.force = !!v; }, setFriends(names) { friendNames = new Set(names || []); }, get friends() { return [...friendNames]; }, pkJump() { pkJumpNow(); if (opts.onRoam && !roam) opts.onRoam(true); }, pkBack, get lift() { const p = PK5.lift; return p ? { top: +p.top.toFixed(2), dir: p.mv.dir, u: +p.mv.u.toFixed(2), fresh: !!p.mv.fresh, wait: +p.mv.wait.toFixed(2), idle: +(p.mv.idle || 0).toFixed(1), on: pkStand === p } : null; }, get perf() { const n = PF.n || 1, r = { build: PF.build, frames: PF.n, jsMs: +(PF.js / n).toFixed(2), renderMs: +(PF.gl / n).toFixed(2) }; PF.js = PF.gl = PF.n = 0; return r; }, get _dbg() { return { me, mePos, R, scene, cam, THREE, Q, BT6, film: composer, T, KT: KT3, LEAN, UN6, POOL6, ATLAS6, envShoot: n => envShoot5(n), envBaked: () => ENVB.on, envAgain: k => { lampK5 = k; envCapture5(); } }; }, peerSay, triDebug() { const out = {}; scene.traverse(o => { if (!o.isMesh || !o.geometry) return; let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return; let top = o; while (top.parent && top.parent !== scene) top = top.parent; const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); const k = (top.userData.kind || top.userData.inst || top.name || top.type) + '/' + (g.type) + (o.isInstancedMesh ? '*' + o.count : ''); out[k] = (out[k] || 0) + n; }); return JSON.stringify(Object.entries(out).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => [k, Math.round(v)])); }, topDebug() { const out = {}; for (const o of scene.children) { let n = 0; o.traverse(x => { if ((x.isMesh || x.isSprite) && x.visible) n++; }); const k = (picks.includes(o) ? 'pick:' + o.userData.kind : o.type + (o.userData.dyn ? ':dyn' : '') + (o.userData.statics ? ':statics' : '')) + (o.isMesh ? ':' + (o.isInstancedMesh ? 'inst' : 'mesh') : ''); out[k] = (out[k] || 0) + n; } return JSON.stringify(Object.entries(out).sort((a, b) => b[1] - a[1])); }, setPeers, movePeer, get meMod() { return !!(meTag && meTag.userData.mod); }, get liveMods() { const out = []; if (liveGroup) liveGroup.traverse(o => { if (o.userData && o.userData.mod) out.push(o.position.toArray().map(v => +v.toFixed(2))); }); return out; }, get myPose() { return myPose(); }, get peers() { return [...peers.entries()].map(([id, e]) => ({ id, name: e.name, mod: !!e.mod, x: +e.av.position.x.toFixed(2), y: +e.av.position.y.toFixed(2), z: +e.av.position.z.toFixed(2), vis: e.av.visible })); }, treeFocus, drinkOn6, get drinks6() { return DRINKS6; }, get drinking6() { const e = DR6.on.get('me'); return e ? { k: e.d.k, left: Math.round((e.until - performance.now()) / 1000), f: DR6.f } : null; }, get v5() { return G5ON; }, get atBar() { return !!barMine; }, get crowd5() { return C5 ? C5.list.map(g => ({ name: g.name, x: +g.x.toFixed(2), y: +(g.y || 0).toFixed(2), wait: Math.round(g.wait || 0), h: +(g.h || 0).toFixed(2), z: +g.z.toFixed(2), act: g.act ? g.act.kind : null, walking: !!g.path })) : []; }, setCrowd: n => hall6(() => setCrowd(n)), get crowd() { return crowd.map(c => ({ name: c.name, sit: !!c.sit, x: +c.pos.x.toFixed(2), z: +c.pos.z.toFixed(2), walking: !!c.path })); }, mount, unmount, setTheme, setLive: d => hall6(() => setLive(d)), setMe, goHome, hold, focusShop, spinWheel, snapshot, avatar, screenOf, pan: x => { panTarget = Math.max(-16, Math.min(16, x)); },
  bgSet6: st => bgSet6(st), trSet6: s => hall6(() => trSet6(s)), duSet6: s => hall6(() => duSet6(s)), duThrow6: (by, hit, done) => duThrow6(by, hit, done), duToss6: () => duToss6(), get duel6() { return DU6; }, trSpin6: (r, done, tick) => trSpin6(r, done, tick), swSet6: s => hall6(() => swSet6(s)), swSpin6: (v, ms, done, tick) => swSpin6(v, ms, done, tick), get herd6() { return HD6; }, get swBusy() { return !!SW6.spin; },
  clawGo6: (win, cb, snd) => clawGo6(win, cb, snd), clawNudge6: (x, z) => clawNudge6(x, z), get claw6() { return { kind: CW6.pick ? CW6.pick.k : 0, busy: !!CW6.run }; },
  puDrop6: (n, bar, cb, snd) => puDrop6(n, bar, cb, snd),
  aucSet6: a => aucSet6(a),
  setPet6: k => { myPet = k | 0; petFollow6(me, myPet); }, petBuy6: i => petBuy6(i), get pet6() { const q = me && me.userData.pet6; return { my: myPet, at: q ? { x: q.g.position.x, y: q.g.position.y, z: q.g.position.z, vis: q.g.visible } : null }; },
  setCar6: k => { myCar = k | 0; carRide6(me, myCar); }, carBuy6: i => carBuy6(i), get car6() { return { my: myCar, riding: carRiding6(), rides: CARS.rides.size, show: CARS.show.length }; },
  arc6: (k, cb, snd) => arcStart6(k, cb, snd), get arcs6() { return { hoops: HP6, moles: ML6, air: AH6, light: LT6, pool: PL6, PB, plStep: plStep6, roller: RR6, shoot: SH, liar: LQ6, rrPt, lightHit: ltHit6, AHR, airStep: airStep6, H: HPR, hole: MLH, hit: moleHit6 }; },
  studio6: d => stuLive6(d), get stu6() { return { live: STU6.live && STU6.live.name, clip: STU6.clip && STU6.clip.length, tv: ADTV && ADTV.chs[0].cur }; },
  pentIn: d => d && d.room === 'roof' ? roofIn6() : phIn6(d), sky6: d => skyGo6(d), roofAt6: (x, z, yaw) => { mePos.set(RFR.x + x, 0, RFR.z + z); me.position.set(mePos.x, 0, mePos.z); roamYaw = yaw; roamPitch = 0; MV.cy = null; needs = true; }, skyTop6: l => roofTop6(l), pentOut: q => phOut6(q), pentDoors: v => { PH6.want = v ? 1 : 0; needs = true; }, pentItem: k => { if (PH6.in) phPlace6(k, true); }, pentParty: ms => { if (PH6.in) phParty6(ms); }, pentTune: n => { PH6.tune = n; }, travelTo: ud => { const o = picks.find(p => p.userData === ud); if (o) travel(o); }, get room() { return PH6.in; }, wheelFocus, get inTrack6() { return srIn(); }, get pent6() { return { in: PH6.in, name: PH6.name, items: Object.keys(PH6.items).map(Number), guests: PH6.guests.length, party: PH6.party > performance.now(), sel: PH6.sel }; },
  signs6: d => hall6(() => signShow6(d)), signPick: n => sgPick6(n), signCut: (name, done) => sgEngrave6(name, done), signLook: n => sgLook6(n), get sign6() { return { list: SG6.list, sel: SG6.sel, run: !!SG6.run, hung: SG6.back ? SG6.back.count : 0, at: SG6.at, tables: (SG6.T || []).map(t => t.n) }; },
  statues6: (d, fresh) => hall6(() => statShow6(d, fresh)),
  cardBuy6: (k, name) => { CARD6.buy = { k, name, t0: performance.now() }; needs = true; },
  rain6: d => rainGo6(d), rainTop6: l => rainTop6(l),
  mapShot: (l, done) => mapPic6(l, done), mapBake: l => mapShot6(l), mapPins: () => mapPins6(), mapGo: i => mapGo6(i), mapSpot: (l, x, z) => mapSpot6(l, x, z), MAP6,
  sp6Bet: (b, k) => sp6Bet(b, k), sp6Ev: () => sp6Ev(),
  g6: (k, s) => { if (s) G6S[k] = s; else delete G6S[k]; needs = true; }, ride6: (i, l) => ride6(i, l), get levelNames() { return FLOORS6; }, get level6() { return G5ON ? lvlOf5(meY) : 0; }, path5(a, b) { const p = navPath2(new THREE.Vector3(...a), new THREE.Vector3(...b)); return p && p.map(q => [+q.x.toFixed(1), +q.y.toFixed(2), +q.z.toFixed(1)]); }, floors5: (x, z) => floors5(x, z), nav5(l) { return navOn(l, () => { const N = NAV || navBuild(l); return { nx: N.nx, nz: N.nz, x0: N.x0, z0: N.z0, cs: N.cs, free: Array.from(N.free).join('') }; }); }, put5(x, y, z) { mePos.set(x, 0, z); meY = y; if (me) me.position.set(x, y, z); }, get tables5() { return LAYOUT.filter(l => l.num).map(l => ({ num: l.num, game: l.game, x: l.x, z: l.z, y: l.y || 0, stand: (o => o ? goStand(o).toArray().map(v => +v.toFixed(2)) : null)(tableObjs[l.game + l.slot]) })); },   // hooks for the automated tests
  goTo(key) {
    phOut6(true); if (me && !bd && (!roam || camHeld) && opts.thirdPerson) { standUp(); camHeld = false; camAnim = null; startRoam(); }   // back on your feet first, or the view would stay where you were
    if (key === 'speedway' && SR6.on && me && !bd) { meY = 0; const x = SR6.ready ? SR6.x0 + 3.6 : 42; SR6.want = !SR6.ready; mePos.set(x, 0, SR6.zc); me.position.set(x, 0, SR6.zc); unstick(); roamYaw = -Math.PI / 2; if (SR6.ready && SR6.karts[2]) { MV.to = SR6.karts[2]; MV.tx = mePos.x; MV.tz = mePos.z; } walk = null; needs = true; return true; }   // the pit hall of the Speedway, facing the karts and the track
    if (key === 'skyrun' && G5ON && me && !bd && typeof SKY5 === 'object' && SKY5.on()) { const x = -WALL_X - 6, z = SKY5.door; meY = 0; mePos.set(x, 0, z); me.position.set(x, 0, z); unstick(); roamYaw = Math.PI / 2; walk = null; needs = true; return true; }   // the Sky Run terrace, just through its doorway, facing the course
    if (key === 'boss' && me && !bd && RD6.g) { const A = RD6.at, q = RD6.g, a = q.rotation.y; meY = A.y; mePos.set(A.x + Math.sin(a) * 2.5, 0, A.z + Math.cos(a) * 2.5); me.position.set(mePos.x, meY, mePos.z); unstick(); roamYaw = Math.atan2(-(A.x - mePos.x), -(A.z - mePos.z)); walk = null; needs = true; return true; }
    if (key === 'track' && G5ON && me && !bd) { meY = 0; mePos.set(44.5, 0, 15); me.position.set(44.5, 0, 15); unstick(); roamYaw = -Math.PI / 2; walk = null; needs = true; return true; }   // the Turf Club window, looking out at the track
    // quick travel: step straight to a spot instead of walking across the floor
    if (/^level[1-4]$/.test(key)) { if (!G5ON || !me || bd) return false; const l = +key[5] - 1, q = at6((l ? 118 : 90) * D6, l ? RING6.r0 + 2 : 30, 0); meY = UP5 * l; mePos.copy(q); me.position.set(q.x, meY, q.z); unstick(); roamYaw = Math.atan2(q.x - R6.x, q.z - R6.z); walk = null; needs = true; return true; }
    if (key === 'dance') { if (!me || bd || !DN6.g) return false; const S = DN6; meY = 0; mePos.set(S.x - S.N * S.s / 2 - 1.5, 0, S.z + 0.9); me.position.copy(mePos); unstick(); roamYaw = Math.atan2(-(S.x - mePos.x), -(S.z - mePos.z)); walk = null; needs = true; return true; }
    const rm6 = !G5ON || !me || bd ? null : key === 'sports' && typeof SPT6 === 'object' ? SPT6.o : key === 'stocks' && typeof EX6 === 'object' ? EX6.o : null;
    if (rm6) {   // the model stadiums in the Sportsbook and the trading pit in the Exchange, not a window in the corner
      const P = rm6.userData.P, q = new THREE.Vector3(0, 0, key === 'stocks' ? 1.2 : 3.4).applyMatrix4(P), c = new THREE.Vector3(0, 0, key === 'stocks' ? -4.6 : 0).applyMatrix4(P); meY = 0; mePos.set(q.x, 0, q.z); me.position.set(q.x, 0, q.z); unstick(); MV.to = picks.find(p => p.userData === rm6.userData) || MV.to; MV.tx = mePos.x; MV.tz = mePos.z; roamYaw = Math.atan2(-(c.x - mePos.x), -(c.z - mePos.z)); walk = null; needs = true; return true; }
    const F = { rarefy: u => u.portal === 'rarefy', sunlap: u => u.portal === 'sunlap', road: u => u.kind === 'road', cards: u => u.kind === 'cardgame', holdem: u => u.game === 'poker' && !u.hi && !u.pv, omaha: u => u.pv === 'omaha', dance: u => u.kind === 'juke', wish: u => u.kind === 'wish', golden: u => !!GT6.o && u === GT6.o.userData, week: u => !!WK6.o && u === WK6.o.userData, sng: u => u.pv === 'sng', highlimit: u => u.game === 'poker' && u.hi, blackjack: u => u.game === 'blackjack' && !u.hi, inbetween: u => u.game === 'inbetween', slots: u => u.game === 'slots', roulette: u => u.game === 'roulette', craps: u => u.game === 'craps', wheel: u => u.kind === 'wheel', shop: u => u.kind === 'shop', bar: u => u.kind === 'bar', darts: u => u.kind === 'darts' && !u.lvl, chill: u => u.kind === 'private' && u.lvl, tree: u => u.kind === 'gifts', lounge: u => u.kind === 'leaders' && !u.podium, leaders: u => !!u.podium, days: u => u.kind === 'days', axe: u => u.kind === 'axe', archery: u => u.kind === 'archery', race: u => u.kind === 'ng' && u.game === 'race', blastoff: u => u.kind === 'ng' && u.game === 'crash', chess: u => u.kind === 'chess' && u.board === 1, beg: u => u.kind === 'beg', arcade: u => u.kind === 'ng' && u.game === 'stacker', bank: u => u.kind === 'ng' && u.game === 'bank', stocks: u => u.kind === 'ng' && u.game === 'stocks', sports: u => u.kind === 'ng' && u.game === 'sports' }[key] || (u => u.portal === key || u.kind === 'ng' && u.game === key);   // every other piece goes by its own name
    const list = F ? picks.filter(p => F(p.userData)) : []; if (!list.length || bd || !me) return false;
    // a live table with people first, then one with a free seat, then the nearest
    const o = list.find(p => p.userData.code && (p.userData.taken || 0) < (p.userData.seats || []).length) || list.slice().sort((a, b) => a.position.distanceTo(mePos) - b.position.distanceTo(mePos))[0];
    const d = goStand(o); meY = d.y; d.y = 0; mePos.copy(d); me.position.set(d.x, meY, d.z); unstick(); MV.to = o; MV.tx = mePos.x; MV.tz = mePos.z;   // you came for this one, so its prompt shows even from a few steps back
    const w = new THREE.Vector3(); o.getWorldPosition(w); w.x += o.userData.face || 0; roamYaw = Math.atan2(-(w.x - mePos.x), -(w.z - mePos.z)); walk = null; needs = true; return true;
  },
  cpCards: typeof cpCards3D === 'function' ? cpCards3D : null, get sbDice() { return typeof SB3 !== 'undefined' ? SB3 : null; }, slotChips: slotChips3D, rlFocus, rlSpin: rlSpin3D, chips: tbApi, bjChips: bjChips3D, pkChips: pokerChips3D, pkCards, bjBets: bjBets3D, bjCards: bjCards3D, ibCards: ibCards3D, pkCloth, setLift, boDesk, get pkCardsN() { return PKC.map.size; }, ibChips: ibChips3D, cpFocus: typeof cpFocus === 'function' ? cpFocus : null, cpChips: typeof cpChips3D === 'function' ? cpChips3D : null, get adtv() { return typeof ADTV !== 'undefined' ? ADTV : null; }, get sixAngle() { return typeof SIX3 !== 'undefined' && SIX3 ? SIX3.disc.rotation.z : 0; }, sixSpin: (stop, ms) => typeof SIX3 !== 'undefined' && SIX3 ? SIX3.spin(stop, ms) : false, slotFocus, slotSpin: slotSpin3D, slotWin: slotWin3D, slotTheme: slotThemeOf, get slotUds() { return picks.filter(p => p.userData.slot3d && p.userData.game === 'slots').map(p => p.userData); }, get slotOn() { return !!SLF; }, leverScreen() { if (!SLF) return null; const p = SLF.g.userData.slot3d.lever(SLF.i).localToWorld(new THREE.Vector3(0, 0.5, 0)).project(cam), r = R.domElement.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; }, crFocus, crChips: crChips3D, get inBoard() { return !!bd && !!bd.table; }, rlBall() { if (!RLW || RLW.spin || RLW.rest.track) return null; const k = ((Math.round(RLW.rest.psi / RLW.step) % 37) + 37) % 37; return RLW_ORDER[k]; }, get rlUd() { const o = picks.find(q => q.userData.game === 'roulette'); return o ? o.userData : null; }, get rlReady() { return !!RLW && G5ON; },
  setWins(l) { hall6(() => setWins5(l)); }, get wins() { return mq5 ? mq5.wins.length : -1; },
  setTops: topSet6, get tops6() { return TOP6.g; }, setTrophies: st => { hall6(() => tpShow6(st)); }, trophyPop: tpPop6, danceSet: o => danceSet6(o), setSave: o => saveSet6(o), photo: on => photo6(on), photoPose: k => { PHM6.pose = k; if (me) rigState(me, k); needs = true; }, wish: cb => wishThrow6(cb), wishWon: () => wishWon6(), get shower() { return { on: SH6.on, n: SH6.n, L: SH6.L.map(q => [q.x, q.z, q.land > 0]) }; }, danceAt: DN6, setGold: n => goldSet6(n), setWeek: n => weekRounds6(n), setRoad: s => hall6(() => roadSet6(s)), roadReact: d => roadReact6(d), roadNext: () => roadNext6(), roadPlay() { const o = RD6.o; if (!o) return false; if (roam) endRoam(); travel(o); return true; }, get roadAt() { return RD6.at ? { i: RD6.i, x: RD6.at.x, y: RD6.at.y, z: RD6.at.z } : null; }, get goldAt() { return GT6.o && { game: GT6.game, num: GT6.o.userData.num, n: GT6.n }; }, goldIs: u => !!u && goldIs6(u, GT6.game), setDays: st => { hall6(() => daysSet6(st)); }, openDay: (i, cb) => daysOpen6(i, cb), get days6() { return DAYS6; },
  setTreasure(st) { hall6(() => setTreasure5(st)); }, treasureTaken(i, okk) { treasureTaken5(i, okk); }, get treasure() { return tr5 ? tr5.list.map(e => ({ i: e.i, x: e.x, y: e.y, z: e.z })) : []; },
  useProp() { const r = useProp(); if (r && opts.onProp) opts.onProp(r); return r; }, get prop() { return (me && me.userData.prop) || null; }, THEMES: Object.keys(THEMES).map(k => ({ key: k, name: THEMES[k].name })), get quality() { return { dpr: Q.dpr, bloom: Q.bloom && !!composer, shadows: !!(R && R.shadowMap.enabled), near: Q.near, done: Q.done, step: Q.step }; }, get roaming() { return !!roam; }, get mouseLook() { return locked(); }, get pos() { return me ? { x: +mePos.x.toFixed(2), y: +meY.toFixed(2), z: +mePos.z.toFixed(2), yaw: +roamYaw.toFixed(3), roam: !!roam, held: camHeld, bd: !!bd, walk: !!walk, anim: !!camAnim, shop: shopFocus, seated } : null; }, set yaw(v) { roamYaw = +v || 0; }, setLeaders(l) { hall6(() => leadersDraw(l)); }, get fly() { return flyOn; }, set fly(v) { flyOn = !!v; if (!flyOn) { keys[' '] = keys.shift = false; unstick(); } }, pathDebug(kind, game) { const o = picks.find(p => p.userData.kind === kind && (!game || p.userData.game === game)); if (!o) return null; return pathTo(standPoint(o)).map(v => [+v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1)]); }, teleport(x, z, y) { meY = y || 0; mePos.set(x, 0, z); if (me) me.position.set(x, meY, z); unstick(); }, standAt(kind, game) { const o = picks.find(p => p.userData.kind === kind && (!game || p.userData.game === game)); if (!o) return null; const d = standPoint(o); meY = d.y; d.y = 0; mePos.copy(d); if (me) me.position.set(d.x, meY, d.z); unstick(); const w = new THREE.Vector3(); o.getWorldPosition(w); w.x += o.userData.face || 0; roamYaw = Math.atan2(-(w.x - mePos.x), -(w.z - mePos.z)); return { x: mePos.x, z: mePos.z }; }, get obstacles() { return obstacles().map(o => o.box ? { x: +o.x.toFixed(2), z: +o.z.toFixed(2), rx: +o.rx.toFixed(2), rz: +o.rz.toFixed(2), lvl: o.lvl || 0 } : { x: +o.x.toFixed(2), z: +o.z.toFixed(2), r: +o.r.toFixed(2), lvl: o.lvl || 0 }); }, navReach() { return G5ON ? navReach5() : null; }, get bounds() { return { WALL_X, WALL_Z, FRONT_Z }; }, setGifts, giftArt,  backdrop, lookAround, seatPeople, tableToScreen, tableBox, setInset, tableNum(code) { const o = code && picks.find(p => p.userData.kind === 'table' && p.userData.code === code); return o ? o.userData.num || null : null; }, get mountedOn() { return mounted; }, setStick, useNear, get meshes() { const m = {}; scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.visible) { let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return; let top = o; while (top.parent && top.parent !== scene) top = top.parent; const k = (top.userData.kind || top.userData.inst || top.type) + ":" + (o.geometry ? o.geometry.type : o.type); m[k] = (m[k] || 0) + 1; } }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 40); }, get stats() { if (R) { R.info.autoReset = false; R.info.reset(); R.render(scene, cam); R.info.autoReset = true; } return R ? { calls: R.info.render.calls, tris: R.info.render.triangles, geos: R.info.memory.geometries, tex: R.info.memory.textures, progs: R.info.programs ? R.info.programs.length : 0, lights: (() => { let n = 0; scene.traverse(o => { if (o.isLight) n++; }); return n; })(), shadowLights: (() => { let n = 0; scene.traverse(o => { if (o.isLight && o.castShadow) n++; }); return n; })() } : null; }, debugCam(p, l, f) { if (roam) endRoam(); camAnim = null; camHeld = true; cam.position.set(p[0], p[1], p[2]); lookNow.set(l[0], l[1], l[2]); cam.fov = f || 55; cam.updateProjectionMatrix(); cam.lookAt(lookNow); needs = true; }, get bdInfo() { return bd && { pos: bd.pos.toArray().map(n => +n.toFixed(2)), yaw: bd.yaw, pitch: bd.pitch, fp: bd.fp, inset: viewInset, cam: cam.position.toArray().map(n => +n.toFixed(2)), seats: (bd.table.userData.seats || []).length, tp: new THREE.Vector3().setFromMatrixPosition(bd.table.userData.P).toArray() }; }, get bdProps() { return bd && { hidden: bd.hidden.length, chips: (bd.table && bd.table.userData.chipIx || []).length, code: bd.table && bd.table.userData.code, num: bd.table && bd.table.userData.num }; }, get busy() { return !!camAnim || !!walk || !!wheelSpin; }, get theme() { return themeKey; } };
Object.defineProperties(window.FELT_CASINO, Object.getOwnPropertyDescriptors(funApi()));
window.dispatchEvent(new Event('felt-casino-ready'));
