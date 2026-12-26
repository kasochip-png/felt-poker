// The pieces every world uses: letters, chips, cards, dice and the three characters.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './post/RoundedBoxGeometry.js';
const at = f => new URL(f, import.meta.url);
// Phones get simpler paint, no shadows, no mirror floors and smaller clips.
export const LOW = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
const coated = o => { if (!LOW) return new THREE.MeshPhysicalMaterial(o); const { clearcoat, clearcoatRoughness, ...rest } = o; return new THREE.MeshStandardMaterial(rest); };
export const phys = (c, r = .35, o = {}) => coated({ color: c, roughness: r, clearcoat: .6, clearcoatRoughness: .2, ...o });
export const std = (c, r = .5, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
export const glow = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
export const coat = coated;
export const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mesh = (geo, mat, p, parent, cast = true) => { const m = new THREE.Mesh(geo, mat); if (p) m.position.set(...p); m.castShadow = cast; m.receiveShadow = true; parent && parent.add(m); return m; };
export { mesh };

let glyphs, voxels, carBin;
export async function load() {
  [glyphs, voxels, carBin] = await Promise.all([fetch(at('glyphs.json')).then(r => r.json()), fetch(at('glint.json')).then(r => r.json()), fetch(at('car.bin')).then(r => r.arrayBuffer())]);
}

// A line of solid letters, `width` wide, standing on y = 0. Each letter turns around its own middle.
export function word(text, width, tall, depth, mat, curve = 8) {
  const g = new THREE.Group(), adv = [...text].map(c => c === ' ' ? 480 : glyphs[c].w), k = width / adv.reduce((a, b) => a + b), out = [];
  let x = -width / 2;
  [...text].forEach((ch, i) => {
    if (ch !== ' ') {
      // The biggest outline is the letter, the others are its holes.
      const S = v => v * k, rings = glyphs[ch].c.map(c => { const p = new THREE.Path(); for (const [op, ...a] of c) {
        const v = a.map((n, j) => j % 2 ? S(n) * tall : S(n));
        op === 'M' ? p.moveTo(...v) : op === 'L' ? p.lineTo(...v) : op === 'Q' ? p.quadraticCurveTo(...v) : p.bezierCurveTo(...v);
      } return p; }).sort((a, b) => Math.abs(THREE.ShapeUtils.area(b.getPoints(6))) - Math.abs(THREE.ShapeUtils.area(a.getPoints(6)))), shape = new THREE.Shape(); shape.curves = rings[0].curves; shape.holes = rings.slice(1);
      const b = Math.min(.05, k * 40), geo = new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * b, bevelEnabled: true, bevelSize: b * .7, bevelOffset: -b * .7, bevelThickness: b, bevelSegments: 4, curveSegments: curve });
      geo.computeBoundingBox(); const bb = geo.boundingBox, cx = (bb.min.x + bb.max.x) / 2, h = bb.max.y - bb.min.y;
      geo.translate(-cx, -bb.min.y - h / 2, -(depth - 2 * b) / 2);
      const m = mesh(geo, mat, [x + cx, h / 2, 0], g); m.userData = { ch, home: m.position.clone(), h, w: bb.max.x - bb.min.x }; out.push(m);
    }
    x += adv[i] * k;
  });
  g.userData.letters = out; g.userData.h = Math.max(...out.map(m => m.userData.h)); return g;
}

// Poker chips: one instanced mesh for each colour.
const chipGeo = () => { const p = [[0, -.09], [.9, -.09], [.97, -.075], [1, -.04], [1, .04], [.97, .075], [.9, .09], [0, .09]].map(a => new THREE.Vector2(...a)); return new THREE.LatheGeometry(p, LOW ? 20 : 40); };
const chipTex = c => canvas(1024, 512, (x, w, h) => {
  x.fillStyle = c; x.fillRect(0, 0, w, h);                          // u runs round the chip, v from the bottom middle to the top middle
  for (let i = 0; i < 8; i++) { const u = i * w / 8; x.fillStyle = '#fff8ea'; x.fillRect(u, h * .16, w / 17, h * .68); }
  for (const v of [0, 1]) { const y = a => v ? a * h : (1 - a) * h; x.fillStyle = '#fff8ea'; x.fillRect(0, Math.min(y(.075), y(.115)), w, h * .04); x.fillStyle = '#0003'; for (let i = 0; i < 48; i++) x.fillRect(i * w / 48, Math.min(y(.125), y(.14)), w / 96, h * .015); }
});
export const CHIPS = ['#d8202f', '#1b48e0', '#0f9a5c', '#16131f', '#7a2be0'];
export function chips(n, shadow = false) {
  const geo = chipGeo(), per = Math.ceil(n / CHIPS.length), sets = CHIPS.map(c => { const m = new THREE.InstancedMesh(geo, coated({ map: chipTex(c), roughness: .38, clearcoat: .5, clearcoatRoughness: .25 }), per); m.frustumCulled = false; m.castShadow = shadow; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; });
  const g = new THREE.Group(); g.add(...sets);
  return { g, n: per * CHIPS.length, set: (i, m) => sets[i % CHIPS.length].setMatrixAt(i / CHIPS.length | 0, m), done: () => sets.forEach(s => { s.instanceMatrix.needsUpdate = true; }) };
}
const card = (r, s, red) => canvas(360, 512, (x, w, h) => {
  x.fillStyle = '#fffdf6'; x.fillRect(0, 0, w, h); x.fillStyle = red ? '#d3202c' : '#17131f'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const c = () => { x.font = '700 92px Georgia'; x.fillText(r, 52, 62); x.font = '72px Georgia'; x.fillText(s, 52, 138); }; c(); x.save(); x.translate(w, h); x.rotate(Math.PI); c(); x.restore(); x.font = '240px Georgia'; x.fillText(s, w / 2, h / 2 + 12);
});
export function cards(n) {
  const geo = new RoundedBoxGeometry(1.4, 2, .025, 2, .012), g = new THREE.Group(), kinds = [['A', '♠'], ['K', '♥', 1], ['Q', '♣'], ['A', '♦', 1]].map(a => new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map: card(...a), roughness: .4 }), Math.ceil(n / 4)));
  kinds.forEach(k => { k.frustumCulled = false; }); g.add(...kinds);
  return { g, n: Math.ceil(n / 4) * 4, set: (i, m) => kinds[i % 4].setMatrixAt(i / 4 | 0, m), done: () => kinds.forEach(s => { s.instanceMatrix.needsUpdate = true; }) };
}
export function die(size, c = '#e0202e') {
  const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] };
  return mesh(new RoundedBoxGeometry(size, size, size, 5, size * .13), [1, 6, 2, 5, 3, 4].map(n => coated({ roughness: .15, clearcoat: 1, map: canvas(256, 256, (x, w) => { x.fillStyle = c; x.fillRect(0, 0, w, w); x.fillStyle = '#fff'; for (const [a, b] of pips[n]) { x.beginPath(); x.arc(w / 2 + a * 62, w / 2 + b * 62, 25, 0, 7); x.fill(); } }) })));
}

// The FELT guest, with the same shapes as in the game.
export function guest(col = '#17a862') {
  const g = new THREE.Group(), u = new THREE.Group(), body = phys(col, .32), wh = phys('#fff', .2), bk = phys('#111', .15), hat = phys('#17141d', .3), band = phys('#d3202c', .4), pants = std('#1b2036', .8), S = (r, p, m, s, q = u) => { const o = mesh(new THREE.SphereGeometry(r, LOW ? 18 : 32, LOW ? 12 : 24), m, p, q); s && o.scale.set(...s); return o; };
  g.add(u); u.position.y = .42; const legs = [], arms = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * .2, .55, 0); g.add(leg); mesh(new THREE.CapsuleGeometry(.115, .34, 6, 16), pants, [0, -.22, 0], leg); S(.15, [0, -.46, .06], wh, [.95, .62, 1.4], leg); legs.push(leg);
    const arm = new THREE.Group(); arm.position.set(s * .45, .8, .02); u.add(arm); mesh(new THREE.CapsuleGeometry(.09, .4, 6, 16), body, [0, -.22, 0], arm); arm.rotation.z = s * .5; arms.push(arm);
    S(.1, [s * .16, .98, .38], wh, [1, 1, .6]); S(.055, [s * .16, .985, .435], bk, [1, 1, .6]); S(.02, [s * .16 + .02, 1.01, .47], wh); S(.065, [s * .28, .84, .33], std('#ff8fa0', .7), [1, .7, .4]); S(.09, [s * .09, .55, .44], band, [1.1, .8, .5]);
  }
  const b = mesh(new THREE.CapsuleGeometry(.46, .5, LOW ? 8 : 16, LOW ? 24 : 48), body, [0, .72, 0], u); b.scale.z = .92; S(.04, [0, .55, .47], band);
  const sm = mesh(new THREE.TorusGeometry(.085, .018, 10, 32, Math.PI), bk, [0, .87, .425], u); sm.rotation.z = Math.PI;
  mesh(new THREE.CylinderGeometry(.5, .5, .04, 48), hat, [0, 1.3, 0], u); mesh(new THREE.CylinderGeometry(.31, .29, .5, 48), hat, [0, 1.56, 0], u); mesh(new THREE.CylinderGeometry(.302, .302, .09, 48), band, [0, 1.38, 0], u);
  g.userData = { legs, arms, u }; return g;
}
// Glint, voxel for voxel, one unit tall for each 1 / 14 of its size.
export function glint() {
  const g = new THREE.Group(), geo = new RoundedBoxGeometry(.98, .98, .98, LOW ? 1 : 2, .09), lit = new Set(['#7ff6ff', '#c8fbff', '#ffffff', '#ff6ad5']), M = new THREE.Matrix4(), C = new THREE.Color();
  for (const on of [false, true]) {
    const v = voxels.filter(q => lit.has(q[3]) === on), m = new THREE.InstancedMesh(geo, on ? new THREE.MeshBasicMaterial() : phys('#fff', .35), v.length); m.castShadow = true;
    v.forEach((q, i) => { m.setMatrixAt(i, M.makeTranslation(q[0], q[1] + 1.5, q[2])); m.setColorAt(i, C.set(q[3]).multiplyScalar(on ? 1.5 : 1)); }); g.add(m);
  }
  const jets = [-1.5, 1.5].map(x => { const f = new THREE.Mesh(new THREE.ConeGeometry(.9, 6, 16, 1, true).rotateX(Math.PI).translate(0, -3, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff9a3c').multiplyScalar(2.4), transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })); f.position.set(x, 1.4, -4.5); g.add(f); return f; });
  g.userData = { jets }; return g;
}
// Sunlap's car. Material numbers are set in pack.py.
export function car() {
  const n0 = new DataView(carBin).getUint32(0, true), g = new THREE.Group(), body = new THREE.Group(), read = o => {
    const d = new DataView(carBin, o), n = d.getUint32(0, true), k = d.getUint32(4, true), p = new Int16Array(carBin, o + 8, n * 3), q = new Int8Array(carBin, o + 8 + n * 6, n * 4), idx = new Uint16Array(carBin.slice(o + 8 + n * 10, o + 8 + n * 10 + k * 2));
    const geo = new THREE.BufferGeometry(), N = new Float32Array(n * 3), P = Float32Array.from(p, v => v / 8192), by = Array.from({ length: 9 }, () => []);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) N[i * 3 + j] = q[i * 4 + j] / 127;
    for (let i = 0; i < k; i += 3) by[q[idx[i] * 4 + 3]].push(idx[i], idx[i + 1], idx[i + 2]);
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); let s = 0; by.forEach((b, i) => { if (b.length) { geo.addGroup(s, b.length, i); s += b.length; } }); geo.setIndex(by.flat()); return geo;
  };
  const M = [coated({ color: '#f0260f', roughness: .22, metalness: .25, clearcoat: 1, clearcoatRoughness: .04 }), std('#f2ece0', .4), std('#0c0c0d', .6), std('#cfd3dc', .2, { metalness: 1 }), glow('#fff0d0', 2.6), glow('#ff1408', 2.2), std('#e0a010', .4), phys('#07080b', .04, { clearcoat: 1 }), std('#0b0b0c', .85)];
  M.forEach(m => { m.side = THREE.DoubleSide; }); mesh(read(4), M, null, body); g.add(body);
  const wg = read(4 + n0), wheels = [[-.58, .87], [.58, .87], [-.58, -.86], [.58, -.86]].map(([x, z]) => { const t = new THREE.Group(), s = new THREE.Group(); t.position.set(x, .27, z); if (x < 0) t.rotation.y = Math.PI; mesh(wg, M, null, s); t.add(s); g.add(t); return { t, s, side: x < 0 ? -1 : 1 }; });
  const fire = [-.17, .17].map(x => { const f = new THREE.Mesh(new THREE.ConeGeometry(.075, 1, 16, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -.5), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a2c').multiplyScalar(2.6), transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false })); f.position.set(x, .25, -1.44); body.add(f); return f; });
  g.userData = { body, wheels, fire }; return g;
}
