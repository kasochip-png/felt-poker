
/* =====================================================================================================
   FELT 5: a full-size casino floor, laid out the way Bellagio-style Las Vegas floors are.
   - You walk in the front doors onto a marble "racetrack" aisle that loops the whole floor.
   - Inside the loop: the table-games pit, the Grand Wheel facing the doors and a round bar in the middle.
   - Off the loop: the poker room (left wing), slot pods of back-to-back banks (right wing),
     the conservatory with the Christmas tree (front left), cashier, shop and darts (front right),
     and a back promenade with the water wall and the doors to Classic FELT and private rooms.
   Everything walkable is on one navigation grid, so you and the guests path around things.
   ===================================================================================================== */
// The new floor goes live with the Grand Update (midnight CT, Monday Dec 14). Before that, ?v5=1 previews it.
let G5ON = false;
function v5Wanted() { try { return /[?&]v5=1/.test(location.search) || Date.now() >= Date.parse('2026-12-14T06:00:00Z'); } catch (e) { return false; } }
const LOOP = { x0: -22, x1: 22, z0: -30, z1: 24, w: 5 };
const TREE5 = { x: -36, z: 19 };
const BAR5 = { x: 0, z: -13, r: 3.9 };
const DARTS5 = { x: 47.2, z: -12 };   // under the right wing (the wall further along is the Turf Club window)
const PR5 = { x0: -48, x1: -24.5, z0: -30, z1: 2, door0: -14, door1: -6 };   // poker room walls and its doorway
const LAYOUT5 = [
  // Hold'em is the heart of the house: tables 1-4 sit in the center pit around the bar, where everyone walks past
  { kind: 'table', game: 'poker', slot: 0, num: 1, x: -13.6, z: 45.5, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 1, num: 2, x: 13.6, z: 45.5, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 2, ix: 0, pv: 'omaha', num: 3, x: -13.6, z: 66.5, label: 'OMAHA' },
  { kind: 'table', game: 'poker', slot: 3, ix: 0, pv: 'sng', num: 4, x: 13.6, z: 66.5, label: 'TOURNAMENT' },
  // blackjack and In-Between have the walled table-games room on the left
  { kind: 'table', game: 'blackjack', slot: 0, num: 5, x: -30.4, z: -3, label: 'BLACKJACK' },
  { kind: 'table', game: 'blackjack', slot: 1, num: 6, x: -30.4, z: -25, label: 'BLACKJACK' },
  { kind: 'table', game: 'inbetween', slot: 0, num: 7, x: -41, z: -3, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'inbetween', slot: 1, num: 8, x: -41, z: -25, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'craps', slot: 0, num: 9, x: -41, z: -14, label: 'CRAPS' },
  { kind: 'table', game: 'roulette', slot: 0, num: 10, x: -30.4, z: -14, label: 'ROULETTE' },
  // upstairs in the High Limit salon: executive tables for 100/200 blinds and up (the server's high stakes land here)
  { kind: 'table', game: 'poker', slot: 4, hslot: 0, hi: true, num: 11, x: -42.5, z: -27.5, y: 6, lvl: 1, label: "HIGH LIMIT HOLD'EM" },
  { kind: 'table', game: 'blackjack', slot: 2, hslot: 0, hi: true, num: 13, x: -42.5, z: -6.5, y: 6, lvl: 1, label: 'HIGH LIMIT BLACKJACK' },
  // the balconies round the hall: ix is the table's place in the server's list for its game (slot only has to be unique)
  { kind: 'table', game: 'poker', slot: 5, ix: 1, pv: 'omaha', num: 14, x: 31.2, z: 56, y: 6, lvl: 1, label: 'OMAHA' },
  { kind: 'table', game: 'poker', slot: 6, ix: 1, pv: 'sng', num: 15, x: -31.2, z: 56, y: 6, lvl: 1, label: 'TOURNAMENT' },
  { kind: 'table', game: 'blackjack', slot: 3, ix: 2, num: 16, x: -14.2, z: 30.6, y: 6, lvl: 1, label: 'BLACKJACK' },
  { kind: 'table', game: 'blackjack', slot: 4, ix: 3, num: 17, x: 14.2, z: 30.6, y: 6, lvl: 1, label: 'BLACKJACK' },
  { kind: 'table', game: 'inbetween', slot: 2, ix: 2, num: 18, x: -16.8, z: 78.9, y: 6, lvl: 1, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'inbetween', slot: 3, ix: 3, num: 19, x: 16.8, z: 78.9, y: 6, lvl: 1, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'poker', slot: 7, ix: 2, num: 20, x: 31.2, z: 56, y: 12, lvl: 2, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 8, ix: 3, num: 21, x: -31.2, z: 56, y: 12, lvl: 2, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 9, hslot: 1, hi: true, num: 22, x: 31.2, z: 56, y: 18, lvl: 3, label: "HIGH LIMIT HOLD'EM" },
  { kind: 'table', game: 'blackjack', slot: 5, hslot: 1, hi: true, num: 23, x: -31.2, z: 56, y: 18, lvl: 3, label: 'HIGH LIMIT BLACKJACK' }
];
// slot pods: two banks back to back, machines facing out on both sides (how real floors cluster slots)
for (const [c, z] of [[30.5, -21], [41.5, -21], [30.5, -7], [30.5, 6.5], [41.5, 6.5], [30.5, -14], [30.5, 0], [41.5, 0]]) {
  const k = LAYOUT5.filter(l => l.game === 'slots').length;
  LAYOUT5.push({ kind: 'table', game: 'slots', slot: k, x: c + 0.5, z, ry: Math.PI / 2, label: 'SLOTS', tx: c, tz: z });
  LAYOUT5.push({ kind: 'table', game: 'slots', slot: k + 1, x: c - 0.5, z, ry: -Math.PI / 2, label: 'SLOTS', notag: true });
}



// ---------- materials ----------
function mat5() {
  if (mat5.m && mat5.m.T === T) return mat5.m;
  const brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3, emissive: lite ? 0 : 0x4a340e });
  const stone = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.35, metalness: 0.1 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xcfe4ea, roughness: 0.04, transparent: true, opacity: lite ? 0.18 : 0.055, depthWrite: false, side: THREE.DoubleSide });
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false });
  return (mat5.m = { T, brass, stone, glass, glow });
}
const floorTexs = [];
function floorTexOf(draw, rep, size) { const t = canvasTex(size || 512, size || 512, draw, rep); t.anisotropy = lite ? 4 : 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; floorTexs.push(t); return t; }
// ---------- procedural surfaces (graphics pass): tileable noise, real veined marble, woven carpet, wood grain, normal maps ----------
// Full detail on capable machines; light mode (Chromebooks) gets half-size maps and no normal maps, so it costs the same as before.
const GFX5 = { cache: new Map(), aux: new WeakMap() };   // aux: texture -> { normal, rough } (kept off userData: clone() deep-copies that as JSON)
const aux5 = t => { let a = GFX5.aux.get(t); if (!a) GFX5.aux.set(t, a = {}); return a; };
function rng5(seed) { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
// tileable value noise on an N x N lattice; returns f(u, v) for u, v in [0, 1)
function vnoise5(N, seed) {
  const r = rng5(seed), g = new Float32Array(N * N); for (let i = 0; i < g.length; i++) g[i] = r();
  return (u, v) => {
    const x = u * N, y = v * N, xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % N) + N) % N, y0 = ((yi % N) + N) % N, x1 = (x0 + 1) % N, y1 = (y0 + 1) % N;
    const a = g[y0 * N + x0], b = g[y0 * N + x1], c = g[y1 * N + x0], d = g[y1 * N + x1];
    return a + (b - a) * fx + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
  };
}
function fbm5(seed, base, oct) { const ns = []; for (let o = 0; o < oct; o++) ns.push(vnoise5(base << o, seed + o * 977)); return (u, v) => { let s = 0, a = 0.5, t = 0; for (const n of ns) { s += n(u, v) * a; t += a; a *= 0.5; } return s / t; }; }
const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
const hexRGB = h => { const n = typeof h === 'number' ? h : parseInt(String(h).replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };   // sRGB bytes, as drawn on a canvas
// turn a height field into a tangent-space normal map (wraps at the edges so it tiles)
function normalTex5(H, w, h, strength) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const l = H[y * w + (x - 1 + w) % w], r = H[y * w + (x + 1) % w], u = H[((y - 1 + h) % h) * w + x], dn = H[((y + 1) % h) * w + x];
    let nx = (l - r) * strength, ny = (u - dn) * strength, nz = 1; const k = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= k; ny *= k; nz *= k;
    const i = (y * w + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function greyTex5(V, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let i = 0; i < w * h; i++) { const v = clamp01(V[i]) * 255; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function finishTex5(t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = lite ? 4 : 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; floorTexs.push(t); return t; }
// draw a motif at (x, y) and at its wrapped copies so the pattern tiles seamlessly
function wrapAt5(w, h, x, y, fn) { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) fn(x + dx, y + dy); }

// a woven casino carpet: scrolling vines, layered rosettes and a fine lattice on a mottled ground, with tufted pile
function carpetPro5(base, a, b, seed) {
  const key = 'c' + base + a + b + lite; if (GFX5.cache.has(key)) return GFX5.cache.get(key);
  const S = lite ? 512 : 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const ca = new THREE.Color(a), cb = new THREE.Color(b), cbase = new THREE.Color(base);
  const mix = (p, q, t) => '#' + p.clone().lerp(q, t).getHexString();
  const dark = '#' + cbase.clone().multiplyScalar(0.62).getHexString(), mid = mix(cbase, cb, 0.55), gold = '#' + ca.getHexString(), goldDim = mix(ca, cbase, 0.45), soft = mix(cb, ca, 0.3);
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  const u = S / 1024;
  // background lattice of small diamonds
  g.fillStyle = mix(cbase, cb, 0.35); for (let y = 0; y < S; y += 32 * u) for (let x = (y / (32 * u)) % 2 ? 16 * u : 0; x < S; x += 32 * u) { g.beginPath(); g.moveTo(x, y - 4 * u); g.lineTo(x + 4 * u, y); g.lineTo(x, y + 4 * u); g.lineTo(x - 4 * u, y); g.fill(); }
  // big ogee frame: curved diamonds linking the rosettes
  g.lineCap = 'round';
  const ogee = (x, y, R, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y - R); g.bezierCurveTo(x + R * 0.15, y - R * 0.45, x + R * 0.55, y - R * 0.15, x + R, y); g.bezierCurveTo(x + R * 0.55, y + R * 0.15, x + R * 0.15, y + R * 0.45, x, y + R); g.bezierCurveTo(x - R * 0.15, y + R * 0.45, x - R * 0.55, y + R * 0.15, x - R, y); g.bezierCurveTo(x - R * 0.55, y - R * 0.15, x - R * 0.15, y - R * 0.45, x, y - R); g.stroke(); };
  wrapAt5(S, S, S / 2, S / 2, (x, y) => { ogee(x, y, S / 2, dark, 26 * u); ogee(x, y, S / 2, goldDim, 5 * u); });
  // acanthus leaves: a curled leaf shape, filled then veined
  const leaf = (x, y, ang, L, col, vein) => { g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.25, -L * 0.32, L * 0.75, -L * 0.36, L, -L * 0.05); g.bezierCurveTo(L * 0.8, L * 0.02, L * 0.92, L * 0.18, L * 0.7, L * 0.16); g.bezierCurveTo(L * 0.5, L * 0.22, L * 0.25, L * 0.16, 0, 0); g.fill(); g.strokeStyle = vein; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(L * 0.05, -L * 0.02); g.quadraticCurveTo(L * 0.5, -L * 0.16, L * 0.95, -L * 0.06); g.stroke(); g.restore(); };
  const rosette = (x, y, R) => {
    for (let k = 0; k < 8; k++) leaf(x, y, k / 8 * Math.PI * 2 + 0.2, R * 1.5, mid, goldDim);
    for (let ring = 0; ring < 3; ring++) { const rr = R * (0.85 - ring * 0.25), n = 10 - ring * 2; g.fillStyle = ring === 1 ? soft : ring === 2 ? gold : goldDim;
      for (let k = 0; k < n; k++) { const an = (k + ring * 0.5) / n * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(an) * rr * 0.55, y + Math.sin(an) * rr * 0.55, rr * 0.42, rr * 0.2, an, 0, Math.PI * 2); g.fill(); } }
    g.fillStyle = dark; g.beginPath(); g.arc(x, y, R * 0.18, 0, Math.PI * 2); g.fill(); g.fillStyle = gold; g.beginPath(); g.arc(x, y, R * 0.1, 0, Math.PI * 2); g.fill();
  };
  // tone-on-tone damask under everything: big soft leaves radiating from each medallion
  const tone = mix(cbase, cb, 0.3), tone2 = mix(cbase, cb, 0.18);
  for (const [cx, cy, L] of [[0, 0, 250], [S / 2, S / 2, 210]]) wrapAt5(S, S, cx, cy, (x, y) => { for (let k = 0; k < 8; k++) leaf(x, y, k / 8 * Math.PI * 2 + Math.PI / 8, L * u, k % 2 ? tone : tone2, tone); });
  for (const [cx, cy] of [[S / 2, 0], [0, S / 2]]) wrapAt5(S, S, cx, cy, (x, y) => { for (let k = 0; k < 4; k++) leaf(x, y, k * Math.PI / 2, 120 * u, tone2, tone); });
  wrapAt5(S, S, S / 2, S / 2, (x, y) => { ogee(x, y, S / 2, dark, 22 * u); ogee(x, y, S / 2, goldDim, 5 * u); });
  wrapAt5(S, S, 0, 0, (x, y) => rosette(x, y, 120 * u)); wrapAt5(S, S, S / 2, S / 2, (x, y) => rosette(x, y, 92 * u));
  // scrolling vines with small blossoms between the rosettes
  const r = rng5(seed || 7);
  for (const [cx, cy] of [[S / 2, 0], [0, S / 2]]) wrapAt5(S, S, cx, cy, (x, y) => {
    g.strokeStyle = goldDim; g.lineWidth = 4 * u;
    for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.moveTo(x, y); const ex = x + Math.cos(an) * 150 * u, ey = y + Math.sin(an) * 150 * u; g.bezierCurveTo(x + Math.cos(an + 0.9) * 80 * u, y + Math.sin(an + 0.9) * 80 * u, ex + Math.cos(an - 1.4) * 60 * u, ey + Math.sin(an - 1.4) * 60 * u, ex, ey); g.stroke();
      leaf(ex, ey, an + 2.2, 46 * u, mid, gold); leaf(x + Math.cos(an) * 70 * u, y + Math.sin(an) * 70 * u, an - 1.1, 38 * u, mid, goldDim);
      g.fillStyle = gold; for (let j = 0; j < 5; j++) { const t = j / 5 * Math.PI * 2; g.beginPath(); g.arc(ex + Math.cos(t) * 9 * u, ey + Math.sin(t) * 9 * u, 5 * u, 0, Math.PI * 2); g.fill(); } }
    g.fillStyle = soft; g.beginPath(); g.arc(x, y, 18 * u, 0, Math.PI * 2); g.fill(); g.fillStyle = dark; g.beginPath(); g.arc(x, y, 8 * u, 0, Math.PI * 2); g.fill();
  });
  void r;
  // mottle and tufted pile, per pixel; the pile also becomes a soft normal map
  const im = g.getImageData(0, 0, S, S), d = im.data, mot = fbm5(seed || 3, 4, 4), H = lite ? null : new Float32Array(S * S), rr = rng5((seed || 3) * 31);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, m = 0.97 + mot(x / S, y / S) * 0.26, tuft = ((x >> 1) + (y >> 1)) & 1 ? 1.0 : 0.94, f = m * tuft * (0.93 + rr() * 0.14), o = i * 4;
    const lum = (d[o] + d[o + 1] + d[o + 2]) / 765;
    d[o] = Math.min(255, d[o] * f); d[o + 1] = Math.min(255, d[o + 1] * f); d[o + 2] = Math.min(255, d[o + 2] * f);
    if (H) H[i] = tuft * 0.6 + rr() * 0.4 + lum * 0.8;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; finishTex5(t);
  if (H) aux5(t).normal = normalTex5(H, S, S, 1.2);
  aux5(t).tile = 0.62;   // a real casino carpet repeats about every 2 m
  GFX5.cache.set(key, t); return t;
}

// the veins and clouds behind marblePro5, worked out once per tile count and shared by every colour of stone. The noise is smooth, so it is
// sampled every few pixels and blended in between; the veins are cut from the blended value, so they stay sharp.
const MARBLE5 = new Map();
function marbleField5(S, N) {
  const key = S + '/' + N; if (MARBLE5.has(key)) return MARBLE5.get(key);
  const ts = S / N, q = ts >= 512 ? 4 : 2, n = ts / q + 1, warp = fbm5(11, 3, 4), ridge = fbm5(17, 2, 5), ridge2 = fbm5(29, 3, 5), cloud = fbm5(23, 3, 5), mask = fbm5(37, 2, 3), mask2 = fbm5(43, 2, 3);
  const F = { vein: new Float32Array(S * S), vein2: new Float32Array(S * S), base: new Float32Array(S * S) }, G = [0, 1, 2, 3, 4, 5, 6].map(() => new Float32Array(n * n)), o = new Float64Array(7), C = new Float64Array(28);
  // each tile samples its own window of the block, stretched along a vein direction
  const at = (lx, ly, ti) => { let u = (lx * 0.42 + ti * 0.173) % 1, v = (ly * 0.42 + ti * 0.311) % 1; const w = warp(u, v); u = (u + w * 0.18) % 1; v = (v + w * 0.12) % 1; o[0] = ridge(u, v * 0.6); o[1] = ridge2(v, u); o[2] = mask(u, v); o[3] = mask2(u, v); o[4] = cloud(u, v); o[5] = u; o[6] = v; };
  const put = (i, r, r2, m, m2, b) => { F.vein[i] = Math.pow(1 - Math.abs(r * 2 - 1), 22) * clamp01((m - 0.3) * 3); F.vein2[i] = Math.pow(1 - Math.abs(r2 * 2 - 1), 45) * clamp01((m2 - 0.38) * 3) * 0.6; F.base[i] = b; };
  for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) {
    const ti = tx * 7 + ty * 13; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { at(i * q / ts, j * q / ts, ti); for (let k = 0; k < 7; k++) G[k][j * n + i] = o[k]; }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
      const a = j * n + i, U = G[5], V = G[6], jump = Math.max(U[a], U[a + 1], U[a + n], U[a + n + 1]) - Math.min(U[a], U[a + 1], U[a + n], U[a + n + 1]) > 0.3 || Math.max(V[a], V[a + 1], V[a + n], V[a + n + 1]) - Math.min(V[a], V[a + 1], V[a + n], V[a + n + 1]) > 0.3;   // where the block wraps round there is nothing to blend
      for (let k = 0; k < 5; k++) { const g = G[k]; C[k * 4] = g[a]; C[k * 4 + 1] = g[a + 1] - g[a]; C[k * 4 + 2] = g[a + n]; C[k * 4 + 3] = g[a + n + 1] - g[a + n]; }
      for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const px = i * q + x, py = j * q + y, z = (ty * ts + py) * S + tx * ts + px; if (jump) { at(px / ts, py / ts, ti); put(z, o[0], o[1], o[2], o[3], o[4]); continue; }
        const fx = x / q, fy = y / q, L = k => { const p = C[k] + C[k + 1] * fx; return p + (C[k + 2] + C[k + 3] * fx - p) * fy; }; put(z, L(0), L(4), L(8), L(12), L(16)); } } }
  MARBLE5.set(key, F); setTimeout(() => MARBLE5.delete(key), 60000); return F;
}
// polished marble tiles: cloudy stone with sparse branching veins (ridged noise), every tile cut from a different part of the block, fine grout
// kind: 'crema' (warm cream, the racetrack), 'calacatta' (bright white, gold-grey veins), 'nero' (black, white veins)
function marblePro5(kind, tiles) {
  const key = 'm' + kind + tiles + lite; if (GFX5.cache.has(key)) return GFX5.cache.get(key);
  const S = lite ? 512 : 1024, N = tiles || 2, ts = S / N, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data;
  const P = { crema: { a: '#c9b494', b: '#e4d6bd', v: '#9c7f58', v2: '#f7efe0' }, calacatta: { a: '#e6e1d8', b: '#f7f4ee', v: '#8d8376', v2: '#c9a66a' }, nero: { a: '#141416', b: '#25252b', v: '#e8e4dc', v2: '#8a7a5a' } }[kind] || {};
  const A = hexRGB(P.a), B = hexRGB(P.b), V = hexRGB(P.v), V2 = hexRGB(P.v2);
  const F = marbleField5(S, N);
  const H = lite ? null : new Float32Array(S * S), Rg = lite ? null : new Float32Array(S * S), grout = Math.max(1.5, S / 512 * 1.6);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const tx = Math.floor(x / ts), ty = Math.floor(y / ts);
    const o = (y * S + x) * 4, fi = y * S + x, vein = F.vein[fi], vein2 = F.vein2[fi], base = F.base[fi];
    let rr = A[0] + (B[0] - A[0]) * base, gg = A[1] + (B[1] - A[1]) * base, bb = A[2] + (B[2] - A[2]) * base;
    const k1 = clamp01(vein * 0.85), k2 = clamp01(vein2);
    rr += (V[0] - rr) * k1; gg += (V[1] - gg) * k1; bb += (V[2] - bb) * k1; rr += (V2[0] - rr) * k2; gg += (V2[1] - gg) * k2; bb += (V2[2] - bb) * k2;
    const ex = Math.min(x - tx * ts, (tx + 1) * ts - 1 - x, y - ty * ts, (ty + 1) * ts - 1 - y), inG = ex < grout;
    if (inG) { rr *= 0.6; gg *= 0.58; bb *= 0.55; }
    d[o] = rr; d[o + 1] = gg; d[o + 2] = bb; d[o + 3] = 255;
    if (H) { const i = y * S + x; H[i] = inG ? 0 : Math.min(1, ex / (grout * 2)); Rg[i] = inG ? 0.9 : 0.1 + (1 - base) * 0.1 + k1 * 0.08; }
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; finishTex5(t);
  if (H) { aux5(t).normal = normalTex5(H, S, S, 2.5); aux5(t).rough = greyTex5(Rg, S, S); }
  GFX5.cache.set(key, t); return t;
}

// walnut wall panels: book-matched grain in raised panels with a moulded frame, dado rail and dark base
function wallPro5(col, trim) {
  const key = 'w' + col + trim + lite; if (GFX5.cache.has(key)) return GFX5.cache.get(key);
  const W = lite ? 512 : 1024, Hh = W / 2, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), im = g.createImageData(W, Hh), d = im.data;
  const C = hexRGB(col), T2 = hexRGB('#' + new THREE.Color(trim).getHexString()), grain = fbm5(5, 4, 5), ring = fbm5(9, 8, 3);
  const H = lite ? null : new Float32Array(W * Hh), pw = W / 4;   // four panels across
  const dado = 0.8, base = 0.86, top = 0.06;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const fy = y / Hh, px = Math.floor(x / pw), lx = (x - px * pw) / pw, mx = px % 2 ? 1 - lx : lx;   // mirrored (book-matched)
    const gr = grain(mx * 0.25, fy * 0.06 + px * 0.21), rg = Math.sin((mx * 30 + gr * 18 + ring(mx * 0.3, fy * 0.3) * 6) * Math.PI);
    let f = 0.78 + gr * 0.35 + rg * 0.06; let h = 0.5;
    // panel frame: inset rectangle with a bevel
    const inP = fy > top + 0.04 && fy < dado - 0.05, ex = Math.min(lx - 0.07, 0.93 - lx) * pw, ey = Math.min((fy - top - 0.06) * Hh, (dado - 0.07 - fy) * Hh), e = Math.min(ex, ey);
    if (inP && e > 0) { h = 0.5 + Math.min(1, e / 10) * 0.35; if (e < 3) f *= 1.18; }
    else if (inP && e > -5) { h = 0.3; f *= 0.6; }
    if (lx < 0.008 || lx > 0.992) { f *= 0.45; h = 0.1; }
    let rr = C[0] * f, gg = C[1] * f, bb = C[2] * f;
    if (fy > base) { rr *= 0.42; gg *= 0.42; bb *= 0.42; h = 0.6; }
    if (Math.abs(fy - base) < 0.008 || Math.abs(fy - dado) < 0.006 || Math.abs(fy - top) < 0.005) { rr = T2[0] * 0.9; gg = T2[1] * 0.9; bb = T2[2] * 0.9; h = 0.9; }
    const o = (y * W + x) * 4; d[o] = Math.min(255, rr); d[o + 1] = Math.min(255, gg); d[o + 2] = Math.min(255, bb); d[o + 3] = 255; if (H) H[y * W + x] = h + gr * 0.04;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = lite ? 2 : 8;
  if (H) { aux5(t).normal = normalTex5(H, W, Hh, 3); aux5(t).normal.wrapT = THREE.ClampToEdgeWrapping; }
  GFX5.cache.set(key, t); return t;
}
// material from a library texture, carrying its normal and roughness maps at the same tiling (Standard unless clearcoat is asked for)
function surfMat5(tex, w, d, tile, opt) {
  tile *= (GFX5.aux.get(tex) || {}).tile || 1;
  const rep = (src) => { if (!src) return null; const t = src.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / tile, d / tile); return t; };
  const o = Object.assign({ map: rep(tex), roughness: 0.9 }, opt || {}), a = GFX5.aux.get(tex) || {}, nm = rep(a.normal), rm = rep(a.rough);
  if (!lite && o.roughness > 0.94 && !o.color) o.color = new THREE.Color(1.5, 1.5, 1.5);   // carpets came out nearly black in best quality
  if (nm) { o.normalMap = nm; o.normalScale = new THREE.Vector2(o.nScale || 0.6, o.nScale || 0.6); }
  if (rm) { o.roughnessMap = rm; o.roughness = 1; }
  delete o.nScale;
  return (o.clearcoat && !lite) ? new THREE.MeshPhysicalMaterial(o) : (delete o.clearcoat, delete o.clearcoatRoughness, new THREE.MeshStandardMaterial(o));
}

// shared fine-surface maps for furniture: leather grain, wood grain, cloth weave (normal maps only on full detail)
function leatherNormal5() {
  if (lite) return null; if (GFX5.leather) return GFX5.leather;
  const S = 512, H = new Float32Array(S * S), n1 = vnoise5(96, 3), n2 = fbm5(5, 24, 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S, a = n1(u, v); H[y * S + x] = Math.pow(a, 0.6) * 0.7 + n2(u, v) * 0.3; }
  return (GFX5.leather = normalTex5(H, S, S, 1.6));
}
function clothNormal5() {
  if (lite) return null; if (GFX5.cloth) return GFX5.cloth;
  const S = 256, H = new Float32Array(S * S), n = vnoise5(64, 8);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const wv = ((x >> 1) + (y >> 1)) & 1 ? Math.sin(x * 0.785) : Math.sin(y * 0.785); H[y * S + x] = wv * 0.25 + n(x / S, y / S) * 0.5; }
  return (GFX5.cloth = normalTex5(H, S, S, 0.9));
}
// light-grey grain that multiplies a material's own colour, so every theme keeps its wood tone
function woodGrain5() {
  if (GFX5.wood) return GFX5.wood;
  const S = lite ? 256 : 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data;
  const gr = fbm5(13, 4, 5), rg = fbm5(19, 6, 3), H = lite ? null : new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, w = gr(u * 0.5, v * 2) , ring = Math.sin((u * 24 + w * 10 + rg(u, v) * 3) * Math.PI);
    const f = 0.72 + w * 0.3 + ring * 0.08, o = (y * S + x) * 4, val = Math.min(255, f * 255); d[o] = val; d[o + 1] = val * 0.97; d[o + 2] = val * 0.93; d[o + 3] = 255; if (H) H[y * S + x] = ring * 0.15 + w * 0.2;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = lite ? 2 : 8;
  if (H) aux5(t).normal = normalTex5(H, S, S, 1.2);
  return (GFX5.wood = t);
}
// upgrade the shared furniture materials in place: grain, weave and stitching detail without new draw calls
function furnish5(M) {
  try {
    const ln = leatherNormal5(), cn = clothNormal5(), wg = woodGrain5(), wn = (GFX5.aux.get(wg) || {}).normal;
    const set = (m, o) => { if (m) { Object.assign(m, o); m.needsUpdate = true; } };
    const rep = (t, n) => { if (!t) return null; const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(n, n); return c; };
    if (ln) { set(M.leather, { normalMap: rep(ln, 3), normalScale: new THREE.Vector2(0.35, 0.35) }); set(M.chair, { normalMap: rep(ln, 2), normalScale: new THREE.Vector2(0.45, 0.45) }); }
    if (cn && M.felt) set(M.felt, { normalMap: rep(cn, 18), normalScale: new THREE.Vector2(0.25, 0.25) });
    set(M.wood, Object.assign({ map: rep(wg, 1.5) }, wn ? { normalMap: rep(wn, 1.5), normalScale: new THREE.Vector2(0.2, 0.2) } : {}));
  } catch (e) { console.warn('furnish', e); }
}
// merge several geometries (each with its own placement) into one, so a many-part model is still one instanced draw
function mergeGeo5(parts) {
  const pos = [], nor = [], uv = [];
  for (const [g0, m] of parts) {
    const g = (g0.index ? g0.toNonIndexed() : g0.clone()); if (m) g.applyMatrix4(m);
    const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv ? g.attributes.uv.array : new Float32Array(P.length / 3 * 2);
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); } for (let i = 0; i < U.length; i++) uv.push(U[i]);
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return out;
}
// upholstery: a padded shape swept along a bend, puffed up between its stitched channels, closed and rounded at both ends
function padded6({ r, a, h, t, n, seg, rows, puff }) {
  const nu = seg || 56, nv = rows || 20, P = [], U = [], I = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu, end = Math.min(1, Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u * 2 - 1), 26)))), ch = Math.pow(Math.abs(Math.sin(u * Math.PI * n)), 0.45), th = t * (1 - puff + puff * ch) * (0.15 + 0.85 * end), an = (u * 2 - 1) * a - Math.PI / 2;
    for (let j = 0; j <= nv; j++) { const v = j / nv * Math.PI * 2, c = Math.cos(v), s = Math.sin(v), q = Math.pow(Math.abs(c), 0.42) * Math.sign(c), w = Math.pow(Math.abs(s), 0.62) * Math.sign(s), rr = r + th * w, y = h / 2 * q * (0.94 + 0.06 * end); P.push(Math.cos(an) * rr, y, Math.sin(an) * rr); U.push(u * 2.2, j / nv * 1.6); }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const p = i * (nv + 1) + j, q = p + nv + 1; I.push(p, q, p + 1, p + 1, q, q + 1); }
  for (const [e, up] of [[0, 1], [nu, 0]]) { const c = P.length / 3, b = e * (nv + 1); let x = 0, z = 0; for (let j = 0; j < nv; j++) { x += P[(b + j) * 3] / nv; z += P[(b + j) * 3 + 2] / nv; } P.push(x, 0, z); U.push(0, 0); for (let j = 0; j < nv; j++) up ? I.push(c, b + j, b + j + 1) : I.push(c, b + j + 1, b + j); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i <= nu; i++) { const a0 = i * (nv + 1), b0 = a0 + nv, x = N.getX(a0) + N.getX(b0), y = N.getY(a0) + N.getY(b0), z = N.getZ(a0) + N.getZ(b0), l = Math.hypot(x, y, z) || 1; N.setXYZ(a0, x / l, y / l, z / l); N.setXYZ(b0, x / l, y / l, z / l); }
  return g;
}
// a seat cushion: domed in the middle, soft at the sides, with a piped seam around it
function cushion6(w, h, d) {
  const g = new THREE.BoxGeometry(1, 1, 1, 14, 6, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i) * 2, y = p.getY(i) * 2, z = p.getZ(i) * 2; const m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), l = Math.pow(Math.pow(Math.abs(x), 6) + Math.pow(Math.abs(z), 6), 1 / 6) || 1, k = Math.max(Math.abs(x), Math.abs(z)) / l, side = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(y), 2.6) * 0.34)); x *= k * side; z *= k * side; const top = y > 0 ? 1 + 0.5 * (1 - x * x) * (1 - z * z) : 1; p.setXYZ(i, x * w / 2, y * h / 2 * top, z * d / 2); if (m === 0) p.setXYZ(i, 0, 0, 0); }
  g.computeVertexNormals(); const N = g.attributes.normal, at = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2e3)).join(), e = at.get(k) || [0, 0, 0, []]; e[0] += N.getX(i); e[1] += N.getY(i); e[2] += N.getZ(i); e[3].push(i); at.set(k, e); } for (const e of at.values()) { const l = Math.hypot(e[0], e[1], e[2]) || 1; for (const i of e[3]) N.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); }
  const L = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), l = Math.pow(Math.pow(Math.abs(c), 6) + Math.pow(Math.abs(q), 6), 1 / 6); L.push(new THREE.Vector3(c / l * w * 0.5, h * 0.18, q / l * d * 0.5)); }
  const pipe = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L, true), 64, 0.011, 6, true); return mergeGeo5([[g], [pipe]]);
}
// a real casino swivel chair: padded seat on a wooden frame, curved tufted back with a wood cap, armrests, a five-star base on casters
const CHAIR5 = {
  seat: () => lite ? new RoundedBoxGeometry(0.66, 0.16, 0.6, 2, 0.075) : cushion6(0.68, 0.15, 0.62),
  frame: () => mergeGeo5([[new RoundedBoxGeometry(0.7, 0.07, 0.64, 1, 0.025), M4(0, 0, 0)], [new THREE.BoxGeometry(0.07, 0.06, 0.52), M4(-0.36, 0.25, -0.02)], [new THREE.BoxGeometry(0.07, 0.06, 0.52), M4(0.36, 0.25, -0.02)],
    [new THREE.CylinderGeometry(0.022, 0.022, 0.25, 6, 1, true), M4(-0.36, 0.13, 0.18)], [new THREE.CylinderGeometry(0.022, 0.022, 0.25, 6, 1, true), M4(0.36, 0.13, 0.18)]]),
  back: () => { if (!lite) return padded6({ r: 0.48, a: 1.02, h: 0.6, t: 0.062, n: 7, puff: 0.3 }).translate(0, 0, 0.1); const s = new THREE.Shape(), r0 = 0.44, r1 = 0.52, a = 0.95; s.absarc(0, 0, r1, -Math.PI / 2 - a, -Math.PI / 2 + a, false); s.absarc(0, 0, r0, -Math.PI / 2 + a, -Math.PI / 2 - a, true);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 2, curveSegments: 12 }); g.rotateX(Math.PI / 2); g.translate(0, 0.25, 0.1); return g; },
  cap: () => { if (!lite) { const L = []; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + (i / 20 * 2 - 1) * 1.0; L.push(new THREE.Vector3(Math.cos(a) * 0.485, -0.012 * Math.pow(Math.abs(i / 10 - 1), 4), Math.sin(a) * 0.485 + 0.1)); } const e = L[0], f = L[20]; return mergeGeo5([[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 36, 0.042, 12)], [new THREE.SphereGeometry(0.042, 12, 8), M4(e.x, e.y, e.z)], [new THREE.SphereGeometry(0.042, 12, 8), M4(f.x, f.y, f.z)]]); } const g = new THREE.TorusGeometry(0.48, 0.045, 6, 16, 1.9); g.rotateZ(-Math.PI / 2 - 0.95); g.rotateX(Math.PI / 2); g.translate(0, 0, 0.1); return g; },
  stem: () => lite ? new THREE.CylinderGeometry(0.045, 0.06, 0.62, 12) : turned6([[0.17, 0.32], [0.17, 0.3], [0.06, 0.27], [0.034, 0.24], [0.034, 0.02], [0.055, 0.0], [0.06, -0.03], [0.052, -0.07], [0.052, -0.24], [0.075, -0.28], [0.08, -0.33]], null, true, 24).geometry,
  star: () => { const parts = []; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; if (lite) return new THREE.CylinderGeometry(0.3, 0.34, 0.05, 16).translate(0, 0.03, 0); parts.push([new THREE.CapsuleGeometry(0.032, 0.29, 4, 10).rotateZ(Math.PI / 2).scale(1, 0.8, 1.15), M4(Math.cos(a) * 0.18, 0.095, Math.sin(a) * 0.18, 0, -a, -0.13)], [new THREE.CylinderGeometry(0.034, 0.034, 0.045, 12).rotateX(Math.PI / 2), M4(Math.cos(a) * 0.34, 0.036, Math.sin(a) * 0.34, 0, -a + 0.7, 0)]); } return mergeGeo5(parts); },
};
function chair5(P, x, z, ry) {
  const C = P.clone().multiply(M4(x, 0, z, 0, ry, 0)), part = (k, geo, mat, m) => inst(k, geo, mat, C.clone().multiply(m));
  part('ch5Seat', CHAIR5.seat, M.chair, M4(0, 0.86, 0.02));
  part('ch5Frame', CHAIR5.frame, M.wood, M4(0, 0.75, 0.02));
  part('ch5Back', CHAIR5.back, M.chair, M4(0, 1.27, 0, 0.08));
  part('ch5Cap', CHAIR5.cap, M.wood, M4(0, 1.54, 0, 0.08));
  part('ch5Stem', CHAIR5.stem, M.metal, M4(0, 0.42, 0));
  part('ch5Star', CHAIR5.star, M.metal, M4(0, 0, 0));
}

// reflections of the casino itself: after the floor is built, photograph it once from the middle of the room (a cube map) and use that
// as the light every shiny surface reflects (brass, marble, glass, lacquer). One-time cost at load; nothing extra per frame.
let envRT5 = null, lampK5 = 2.2;
// lamps are a little hotter than white, so they glow (set once, before still things are folded together)
function lampHot5() { if (lite) return; const L = new Set(); scene.traverse(o => { const m = o.material; if (m && m.isMeshBasicMaterial && !m.toneMapped && !m.map && !m.transparent) L.add(m); }); for (const m of L) if (Math.max(m.color.r, m.color.g, m.color.b) > 0.6) { m.color.multiplyScalar(1.7); m.userData.hot6 = 1; } }
function envShoot5(size) {
  const rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: false });
  const cc = new THREE.CubeCamera(0.3, 160, rt); cc.position.set(0, 3.0, 9); scene.add(cc);
  const wasE = scene.environment, wasI = scene.environmentIntensity; scene.environment = envTex; scene.environmentIntensity = T.env;
  const lamps = new Map(); if (BT6) BT6.mute = true; LAMPK6.value = lampK5 / 1.7; if (!lite) scene.traverse(o => { const m = o.material; if (m && m.isMeshBasicMaterial && !m.toneMapped && (!m.map || m.map === LEAN.white) && !m.transparent && !lamps.has(m)) { lamps.set(m, m.color.clone()); m.color.multiplyScalar(lampK5 / 1.7); } });   // lamps are far brighter than a screen can show: let gold and glass catch them that way
  try { cc.update(R, scene); } finally { for (const [m, k] of lamps) m.color.copy(k); LAMPK6.value = 1; if (BT6) BT6.mute = false; scene.remove(cc); scene.environment = wasE; scene.environmentIntensity = wasI; }   // and they stay a little hotter than white, so they glow
  return rt;
}
function envUse5(cube) {
  if (!pmrem) pmrem = new THREE.PMREMGenerator(R); const pm = pmrem.fromCubemap(cube); if (envRT5) envRT5.dispose(); envRT5 = pm;
  scene.environment = pm.texture; scene.environmentIntensity = T.env * (lite ? 1.25 : 0.95);
}
function envCapture5() { try { const rt = envShoot5(lite ? 128 : 256); envUse5(rt.texture); rt.dispose(); } catch (e) { console.warn('env capture', e); } }
// The room as gold and glass see it, photographed ahead of time (src/env6.js, made by tools/bake-env.js). Taking that photo on the visitor's own computer
// needed a second set of 75 graphics programs, one after another: 7 seconds of a first visit on a MacBook. Without the picture it is still taken live.
const ENVB = { img: null, on: false };
function envLoad5() { if (ENVB.img || typeof ENV6_IMG === 'undefined' || !ENV6_IMG) return; const i = ENVB.img = new Image(); i.onerror = () => { ENVB.bad = true; }; i.src = ENV6_IMG; }
function envWait5() { return !!ENVB.img && !ENVB.bad && !ENVB.img.complete; }
function envBaked5() {
  const im = ENVB.img; ENVB.on = false; if (!im || ENVB.bad || !im.naturalWidth) return false;
  try {
    const n = lite ? 128 : 256, c = document.createElement('canvas'); c.width = n * 6; c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n * 6, n);
    const px = g.getImageData(0, 0, n * 6, n).data, half = new Uint16Array(256); for (let v = 0; v < 256; v++) { const y = Math.min(0.9945, Math.pow(v / 255, 2.2)); half[v] = THREE.DataUtils.toHalfFloat(y / (1 - y)); }
    const one = THREE.DataUtils.toHalfFloat(1), faces = []; for (let f = 0; f < 6; f++) { const d = new Uint16Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (y * n * 6 + f * n + x) * 4, b = (y * n + x) * 4; d[b] = half[px[a]]; d[b + 1] = half[px[a + 1]]; d[b + 2] = half[px[a + 2]]; d[b + 3] = one; } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true; faces.push(t); }
    const cube = new THREE.CubeTexture(faces); cube.format = THREE.RGBAFormat; cube.type = THREE.HalfFloatType; cube.colorSpace = THREE.LinearSRGBColorSpace; cube.generateMipmaps = false; cube.minFilter = cube.magFilter = THREE.LinearFilter; cube.isRenderTargetTexture = true; cube.needsUpdate = true;   // laid out exactly like the live photo
    envUse5(cube); cube.dispose(); return (ENVB.on = true);
  } catch (e) { console.warn('env picture', e); return false; }
}

// finishing touches after the floor is built (graphics pass): a lit coffered ceiling and soft light shafts over the tables
function cofferTex5() {
  const S = lite ? 256 : 512;
  return canvasTex(S, S, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, w * 0.05, w / 2, h / 2, w * 0.62); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(0.6, '#efe6d6'); gr.addColorStop(1, '#b9ab94'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const u = w / 512;
    // stepped frame of the recess: dark shadow line, then gilded mouldings
    const frame = (inset, col, lw) => { g.strokeStyle = col; g.lineWidth = lw * u; g.strokeRect(inset * u, inset * u, w - inset * 2 * u, h - inset * 2 * u); };
    frame(10, 'rgba(70,60,48,.5)', 20); frame(26, '#e2bf72', 5); frame(36, 'rgba(120,104,84,.3)', 6); frame(48, '#f0d08a', 3);
    noise(g, w, h, 4000 * u, 0.04);
  });
}
function gfxPost5() {
  try {
    const CH = ceilH();
    // the ceiling slab's underside becomes a gilded coffer grid, one coffer per 4 m bay between the beams
    for (const o of scene.children) {
      if (!o.isMesh || !o.userData.ceil || !o.geometry || o.geometry.type !== 'BoxGeometry' || o.geometry.parameters.width < 40) continue;
      const t = cofferTex5(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.geometry.parameters.width / 4, o.geometry.parameters.depth / 4); t.offset.set(-0.125, -0.125);
      const under = new THREE.MeshStandardMaterial({ map: t, color: 0xe2dacb, emissiveMap: t, emissive: 0xfff8ee, emissiveIntensity: 0.2, roughness: 0.6, metalness: 0.1 });   // bright, plain ivory coffers with thin gold edges (calm but not dark)
      o.material = [o.material, o.material, o.material, under, o.material, o.material];
    }
    // the cove light around the top of the walls slowly cycles through soft casino colours (one material, redrawn a few times a second)
    { const glow = mat5().glow, cove = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); let n = 0;
      for (const o of scene.children) if (o.isMesh && o.material === glow && o.userData.ceil && o.geometry.type === 'BoxGeometry' && o.geometry.parameters.height < 0.1) { o.material = cove; n++; }
      if (n) { const C = [new THREE.Color(0xfff1dc), new THREE.Color(0xff5fb4), new THREE.Color(0x52e3ff), new THREE.Color(0xb98cff), new THREE.Color(0xffd35a)]; let last = 0;
        anim.push(t => { if (t - last < 120) return; last = t; const u = (t / 9000) % C.length, i = Math.floor(u), f = u - i, k = f < 0.7 ? 0 : (f - 0.7) / 0.3; cove.color.copy(C[i]).lerp(C[(i + 1) % C.length], k * k * (3 - 2 * k)); needs = true; }); } }
    // soft shafts of light falling onto every live table (the card-room look); full detail only
    if (!lite) {
      const shaft = new THREE.MeshBasicMaterial({ map: canvasTex(4, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(0.85, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
        color: 0xffd9a0, transparent: true, opacity: 0.02, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false });
      for (const L of LAYOUT) { if (L.game === 'slots') continue; const top = inMezz5(L.x, L.z) ? UP5 - 0.3 : Math.min(CH - 1, 9);
        inst('shaft5', () => new THREE.CylinderGeometry(0.45, 1, 1, 24, 1, true), shaft, M4(L.x, (top + 1.0) / 2, L.z, 0, 0, 0, L.game === 'poker' ? 2.4 : 2.0, top - 1.0, L.game === 'poker' ? 1.6 : 1.5), { noShadow: true }); }
    }
  } catch (e) { console.warn('gfxPost5', e); }
}

// casino carpet: the woven pattern above, keyed by its three colours
function carpet5(base, a, b) { return carpetPro5(base, a, b, (parseInt(base.slice(1), 16) % 97) + 1); }
// marble: the racetrack gets warm Crema, the 'light' stone is Calacatta
function marble5(rep, light) { return marblePro5(light ? 'calacatta' : 'crema', 2); }
// a flat floor piece; layers stack at clearly separate heights so nothing flickers
function slab(x, z, w, d, material, y) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = !lite;
  material.polygonOffset = true; material.polygonOffsetFactor = -y * 100; material.polygonOffsetUnits = -y * 400;   // far away, 1 cm between two floor layers is less than the depth buffer can tell apart
  add(m); return m; }
const repMat = (tex, w, d, tile, opt) => surfMat5(tex, w, d, tile, opt);

// ---------- the room ----------
function shell5() {
  const { brass, stone } = mat5(), CH = ceilH(), W = WALL_X, Z0 = WALL_Z, Z1 = FRONT_Z + 0.6;
  const D = Z1 - Z0, cz = (Z0 + Z1) / 2;
  floor6();   // carpet and stone (src/rotunda6.js)
  // a brass compass medallion in the foyer
  const med = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.8, 96), new THREE.MeshBasicMaterial({ color: T.trim })); med.rotation.x = -Math.PI / 2; med.position.set(0, 0.03, FRONT_Z - 5.9); add(med);
  const star = new THREE.Shape(); for (let k = 0; k < 16; k++) { const r = k % 2 ? 0.6 : 2.4, a = k / 16 * Math.PI * 2; k ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const st = new THREE.Mesh(new THREE.ShapeGeometry(star), new THREE.MeshBasicMaterial({ color: T.trim, transparent: true, opacity: 0.55 })); st.rotation.x = -Math.PI / 2; st.position.set(0, 0.031, FRONT_Z - 5.9); add(st);
  // brass wayfinding inlays around the medallion, readable from where you arrive (Dec 17 spec: floor medallions with arrows)
  { const inlay = (txt, x, z, w) => { const t = canvasTex(1024, 160, (g, W, H) => { g.clearRect(0, 0, W, H); g.font = '800 80px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#3a240a'; g.strokeText(txt, W / 2, H / 2); g.fillStyle = '#9c6a22'; g.fillText(txt, W / 2, H / 2); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 160 / 1024), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 1, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.034, z); add(m); };
    inlay('\u25B2  CHIP BANK \u00B7 CASINO FLOOR', 0, FRONT_Z - 10.8, 5.6);
    inlay('\u25C0  EXCHANGE \u00B7 CARD PIT', -4.3, FRONT_Z - 7.8, 4.6);
    inlay('SPORTSBOOK \u00B7 RACES  \u25B6', 4.3, FRONT_Z - 7.8, 4.4); }
  // walls: walnut panels with a dark base; the front wall has the glass doors
  const wallTex = wallTex6();   // bright floor: light limed-oak panels instead of dark walnut
  const wm = (len) => { const vy = 1, rp = (src, ry) => { const t = src.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(ry ? 1 : len / 12, ry || vy); return t; }, nm = (GFX5.aux.get(wallTex) || {}).normal;
    return new THREE.MeshStandardMaterial(Object.assign({ map: rp(wallTex), color: lite ? 0xc4bfb4 : 0xf2ece0, roughness: 0.6, emissive: 0xffe6c0, emissiveIntensity: lite ? 0.16 : 0.24, emissiveMap: rp(wallTex) }, nm ? { normalMap: rp(nm), normalScale: new THREE.Vector2(0.8, 0.8) } : {})); };
  // walls are boxes (not planes) so the camera never sees through them, even pressed right up against one
  const wall = (x, z, lx, lz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(lx, CH, lz), wm(Math.max(lx, lz))); b.position.set(x, CH / 2, z); add(b); };
  wall(0, Z0 - 0.3, W * 2 + 1.2, 0.6);
  if (SKY5.on()) { const d0 = SKY5.door - SKY5.dw / 2, d1 = SKY5.door + SKY5.dw / 2; wall(-W - 0.3, (Z0 - 0.6 + d0) / 2, 0.6, d0 - Z0 + 0.6); wall(-W - 0.3, (d1 + Z1 + 0.6) / 2, 0.6, Z1 + 0.6 - d1);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.6, CH - SKY5.dh, SKY5.dw + 0.2), wm(4)); hd.position.set(-W - 0.3, SKY5.dh + (CH - SKY5.dh) / 2, SKY5.door); add(hd); }
  else wall(-W - 0.3, cz, 0.6, D + 1.2);   // (the right wall has the Turf Club window: turfWall5)
  wall(-W / 2 - 4, Z1 + 0.3, W - 8, 0.6); wall(W / 2 + 4, Z1 + 0.3, W - 8, 0.6);
  { const hd = new THREE.Mesh(new THREE.BoxGeometry(16, CH - 6.3, 0.6), wm(16)); hd.position.set(0, 6.3 + (CH - 6.3) / 2, Z1 + 0.3); add(hd); }
  entrance5(Z1);
  // ceiling: a coffered grid with downlights, taller domes over the pit and the conservatory skylight
  ceiling6(CH); rotunda6();
  // columns around the room and along the racetrack
  const colM = fluteMat6();   // fluted plaster, like the great hall
  const cols = [];
  for (const z of [-30, -18, -6, 6, 18, 30]) { cols.push([-W + 0.9, z], [W - 0.9, z]); }
  for (const x of [-24, -12, 12, 24]) cols.push([x, Z0 + 0.9]);   // (±36 left out: the axe and archery ranges and their signs sit there)
     // (the back two made way for the staircases)
  for (const [x, z] of cols) {
    // inside the upstairs wings the rooms have their own walls, so the side-wall columns stop under the balcony
    const inWing = Math.abs(x) > 40 && z < 2 && z > -34, top = inWing ? UP5 : CH;
    inst('c5', () => new THREE.CylinderGeometry(0.55, 0.6, 1, 32), colM, M4(x, top / 2, z, 0, 0, 0, 1, top, 1));
    for (const y of [0.3, top - 0.4]) inst('c5cap', turnedCap6, mats6().ivory, M4(x, y, z));
    inst('c5ring', () => new THREE.TorusGeometry(0.62, 0.04, 8, 32), brass, M4(x, 2.2, z, Math.PI / 2), { noShadow: true });
    solids.push({ x, z, rx: 0.75, rz: 0.75, lvl: inWing ? 0 : inMezz5(x, z) ? 'all' : 0 });
  }
  // a warm cove light line around the top of the walls
  for (const [x, z, ww, dd] of [[0, Z0 + 0.15, W * 2, 0.1], [-W + 0.15, cz, 0.1, D], [W - 0.15, cz, 0.1, D]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.06, dd), mat5().glow); b.position.set(x, CH - 0.7, z); b.userData.ceil = true; add(b); }
  void stone;
}
function entrance5(z) {
  const glass = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false, transparent: true, opacity: 0.5 }), { brass } = mat5();
  for (const x of [-5.4, -2.7, 0, 2.7, 5.4]) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(2.5, 6, 0.08), glass); pane.position.set(x, 3, z + 0.1); add(pane);
    for (const dx of [-1.27, 1.27]) inst('e5f', () => new THREE.BoxGeometry(0.1, 6.2, 0.16), brass, M4(x + dx, 3.1, z + 0.05), { noShadow: true });
  }
  const head = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 0.3), brass); head.position.set(0, 6.2, z); add(head);
  sign('FELT', 0, 8.4, z - 0.4, '#e9c98a', 9, Math.PI);
  solids.push({ x: 0, z: z + 0.3, rx: 8.2, rz: 0.5 });
}
function ceiling5(CH) {
  const beam = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.6 }), { brass } = mat5();   // ivory painted beams
  const lightM = new THREE.MeshBasicMaterial({ color: 0xfff6e6, toneMapped: false });
  const step = 4, W = WALL_X, Z0 = WALL_Z, Z1 = FRONT_Z + 0.6;
  const holes = [[0, 11, 7.5], [BAR5.x, BAR5.z, 6.5]];
  const inSky = (x, z) => x < -24.5 && z > 6.5;   // conservatory skylight
  for (let x = -W + step; x < W; x += step) inst('cb5x', () => new THREE.BoxGeometry(1, 1, 1), beam, M4(x, CH - 0.3, (Z0 + Z1) / 2, 0, 0, 0, 0.35, 0.6, Z1 - Z0), { noShadow: true, ceil: true });
  for (let z = Z0 + step; z < Z1; z += step) inst('cb5z', () => new THREE.BoxGeometry(1, 1, 1), beam, M4(0, CH - 0.3, z, 0, 0, 0, W * 2, 0.6, 0.35), { noShadow: true, ceil: true });
  for (let x = -W + step / 2; x < W; x += step) for (let z = Z0 + step / 2; z < Z1; z += step) {
    if (holes.some(([hx, hz, r]) => Math.hypot(x - hx, z - hz) < r) || inSky(x, z)) continue;
    inst('cdl5', () => new THREE.CylinderGeometry(0.22, 0.22, 0.04, 16), lightM, M4(x, CH - 0.03, z), { noShadow: true, ceil: true });
    inst('cdlr5', () => new THREE.TorusGeometry(0.27, 0.035, 6, 20), brass, M4(x, CH - 0.04, z, Math.PI / 2), { noShadow: true, ceil: true });
  }
  // a backlit glass-blossom ceiling inside the dome over the Grand Wheel
  {
    const [hx, hz, hr] = holes[0];
    const tex = canvasTex(1024, 1024, (g, w, h) => {
      const bg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); bg.addColorStop(0, '#fff1cf'); bg.addColorStop(0.6, '#e8c486'); bg.addColorStop(1, '#6b4a22'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      const cols = ['#ff8a3d', '#ffcf4a', '#e0457b', '#3fa8d8', '#7fe0a0', '#c06bff', '#ff5e5e', '#2fc4b2'];
      let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 0; i++) {   // 5.35: the glass blossoms are gone; a plain warm glow reads calmer
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * w * 0.47, x = w / 2 + Math.cos(a) * rr, y = h / 2 + Math.sin(a) * rr, R = 26 + rnd() * 46, c = cols[i % cols.length], n = 5 + Math.floor(rnd() * 4), rot = rnd() * 6.28;
        g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = 0.62;
        for (let k = 0; k < n; k++) { g.rotate(Math.PI * 2 / n); const gr = g.createLinearGradient(0, 0, R, 0); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(0.35, c); gr.addColorStop(1, c + '55'); g.fillStyle = gr; g.beginPath(); g.ellipse(R * 0.5, 0, R * 0.5, R * 0.2, 0, 0, Math.PI * 2); g.fill(); }
        g.globalAlpha = 1; g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(0, 0, R * 0.1, 0, Math.PI * 2); g.fill(); g.restore();
      }
    });
    const glassC = new THREE.Mesh(new THREE.CircleGeometry(hr - 0.3, 72), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: 0xcfc4b0 }));
    glassC.rotation.x = Math.PI / 2; glassC.position.set(hx, CH - 0.63, hz); glassC.userData.ceil = true; add(glassC);
  }
  // lit domes over the Grand Wheel and the bar
  for (const [x, z, r] of holes) {
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.3, r - 0.3, 0.5, 64, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd59a, toneMapped: false, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })); dome.position.set(x, CH - 0.25, z); dome.userData.ceil = true; add(dome);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r - 0.3, 0.08, 8, 96), brass); ring.rotation.x = Math.PI / 2; ring.position.set(x, CH - 0.52, z); ring.userData.ceil = true; add(ring);
  }
  // crystal chandeliers over the pit and the poker room
  const crystal = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, clearcoat: 1, emissive: 0xfff3d0, emissiveIntensity: 0.7 });
  for (const [x, z] of [[-11, -16], [11.5, -15], [-30.2, -14]]) {   // (the jumbotron hangs where the pit chandelier was)
    for (let r = 0; r < 4; r++) { const rad = 2.4 - r * 0.5, n = 24 - r * 5, y = CH - 0.9 - r * 0.45;
      const rg = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.045, 8, 64), brass); rg.rotation.x = Math.PI / 2; rg.position.set(x, y, z); add(rg);
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2;
        inst('gchB', () => new THREE.SphereGeometry(0.08, 10, 8), M.bulb, M4(x + Math.cos(a) * rad, y + 0.05, z + Math.sin(a) * rad), { noShadow: true });
        inst('gchC', () => new THREE.OctahedronGeometry(0.075), crystal, M4(x + Math.cos(a) * rad, y - 0.3, z + Math.sin(a) * rad, 0, 0, 0, 1, 2.4, 1), { noShadow: true }); } }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), brass); rod.position.set(x, CH - 0.45, z); add(rod);
  }
}

// ---------- poker room ----------
function pokerRoom5() {
  const { brass, glass } = mat5(), wood = M.wood, P = PR5;
  // low walnut walls with glass above (you can see the action from the racetrack) and a lit header over the way in
  const run = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ry = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2;
    const lo = new THREE.Mesh(new THREE.BoxGeometry(len, 1.1, 0.3), wood); lo.position.set(cx, 0.55, cz); lo.rotation.y = ry; add(shadowy(lo));
    const cap = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.06, 0.36), brass); cap.position.set(cx, 1.13, cz); cap.rotation.y = ry; add(cap);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(len, 1.6, 0.04), glass); gl.position.set(cx, 1.96, cz); gl.rotation.y = ry; gl.renderOrder = 1; add(gl);
    const top = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.08, 0.12), brass); top.position.set(cx, 2.8, cz); top.rotation.y = ry; add(top);
    solids.push({ x: cx, z: cz, rx: Math.abs(x1 - x0) / 2 + 0.15, rz: Math.abs(z1 - z0) / 2 + 0.15 });
  };
  run(P.x1, P.z0, P.x1, P.door0); run(P.x1, P.door1, P.x1, P.z1);   // the side on the racetrack, with the doorway
  run(P.x0, P.z1, P.x1, P.z1);                                        // the front wall
  run(P.x0, P.z0, P.x1, P.z0);                                        // the back wall
  // header over the doorway
  const dz = (P.door0 + P.door1) / 2;
  sign('TABLE GAMES', P.x1 + 0.25, 4.1, dz, '#7fe0d6', 5.6, Math.PI / 2);
  for (const z of [P.door0, P.door1]) inst('prPost', () => new THREE.CylinderGeometry(0.12, 0.12, 3.6, 16), brass, M4(P.x1, 1.8, z));
  // host stand outside the doorway, with a board of the live tables
  const host = new THREE.Mesh(new RoundedBoxGeometry(0.9, 1.15, 1.6, 3, 0.08), wood); host.position.set(P.x1 + 1.2, 0.58, P.door0 - 1.4); add(shadowy(host));
  const lampG = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), mat5().glow); lampG.position.set(P.x1 + 1.2, 1.3, P.door0 - 1.4); add(lampG);
  solids.push({ x: P.x1 + 1.2, z: P.door0 - 1.4, rx: 0.55, rz: 0.9 });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), new THREE.MeshBasicMaterial({ map: boardTex('TABLE GAMES', ['BLACKJACK 5–6 · IN-BETWEEN 7–8', 'Real players replace the house bots', 'Pick a table and sit down'], '#7fe0d6'), toneMapped: false }));
  board.position.set(P.x0 + 0.42, 4.2, (P.z0 + P.z1) / 2); board.rotation.y = Math.PI / 2; add(board);
}

// one bottle on a shelf: blown glass with a shoulder and a neck, a paper label and a gold cap. No two neighbours are quite the same size.
function bottle6(key, c, x, y, z, n, ry) {
  const w = 0.88 + (n * 7 % 5) * 0.075, h = 0.86 + (n * 3 % 4) * 0.1, seg = lite ? 10 : 20, V = L => L.map(p => new THREE.Vector2(p[0], p[1]));
  inst(key + c, () => new THREE.LatheGeometry(V([[0, 0], [0.066, 0], [0.074, 0.008], [0.076, 0.03], [0.076, 0.235], [0.071, 0.27], [0.052, 0.305], [0.034, 0.33], [0.028, 0.355], [0.027, 0.42], [0.032, 0.425], [0.032, 0.44]]), seg), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.06, transparent: true, opacity: 0.88, clearcoat: 1, emissive: c, emissiveIntensity: 0.3 }), M4(x, y, z, 0, 0, 0, w, h, w), { noShadow: true });
  inst(key + 'lab', () => new THREE.CylinderGeometry(0.0775, 0.0775, 0.12, seg, 1, true, -1.15, 2.3), new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide, map: canvasTex(256, 128, (g, W, H) => { g.fillStyle = '#f1e6cb'; g.fillRect(0, 0, W, H); g.strokeStyle = '#a8792c'; g.lineWidth = 5; g.strokeRect(8, 8, W - 16, H - 16); g.fillStyle = '#3a2412'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 46px Cinzel, Georgia'; g.fillText('FELT', W / 2, H * 0.42); g.fillStyle = '#a8792c'; g.font = '600 20px Georgia'; g.fillText('No. ' + 21, W / 2, H * 0.74); }) }), M4(x, y + 0.13 * h, z, 0, ry || 0, 0, w, h, w), { noShadow: true });
  inst(key + 'cap', () => new THREE.CylinderGeometry(0.034, 0.034, 0.045, 14), mat5().brass, M4(x, y + 0.44 * h, z, 0, 0, 0, w, h, w), { noShadow: true });
}
// ---------- the round bar in the middle of the floor ----------
let barSeats5 = [];
function bar5(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = { kind: 'bar', label: 'THE FELT BAR' }; add(g); picks.push(g);
  const { brass } = mat5(), wood = M.wood, R0 = BAR5.r;
  const top = new THREE.MeshPhysicalMaterial({ color: 0x2a2622, roughness: 0.2, clearcoat: 1, metalness: 0.1 });
  const front = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 1.1, 64, 1, true), Object.assign(wood.clone(), { side: THREE.DoubleSide })); front.position.y = 0.55; g.add(front);
  const counter = new THREE.Mesh(new THREE.RingGeometry(R0 - 0.75, R0 + 0.25, 64), top); counter.rotation.x = -Math.PI / 2; counter.position.y = 1.12; g.add(counter);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.12, 0.04, 8, 64), brass); rail.rotation.x = Math.PI / 2; rail.position.y = 0.28; g.add(rail);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.25, 0.03, 6, 64), brass); lip.rotation.x = Math.PI / 2; lip.position.y = 1.14; g.add(lip);
  // a glowing tower of bottles in the middle
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 3.4, 40), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.5 })); tower.position.y = 1.7; g.add(tower);
  const glowM = new THREE.MeshBasicMaterial({ color: 0xffcf8a, toneMapped: false });
  const cols = [0x2f8a4a, 0x9a3b1c, 0xd9b35a, 0x3a5fa8, 0xe8e2d4, 0x7a1e2c];
  for (let r = 0; r < 3; r++) {
    const sh = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.05, 6, 48), glowM); sh.rotation.x = Math.PI / 2; sh.position.y = 1.2 + r * 0.8; g.add(sh);
    for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, c = cols[(k * 7 + r * 3) % cols.length];
      bottle6('b5', c, x + Math.cos(a) * 1.7, 1.25 + r * 0.8, z + Math.sin(a) * 1.7, k * 5 + r * 3, -a + Math.PI / 2); }
  }
  // a brass canopy ring with pendants over the bar
  const CH = ceilH();
  const canopy = new THREE.Mesh(new THREE.TorusGeometry(R0 - 0.2, 0.09, 8, 96), brass); canopy.rotation.x = Math.PI / 2; canopy.position.y = 4.4; g.add(canopy);
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.4; const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, CH - 4.4, 6), brass); rod.position.set(Math.cos(a) * (R0 - 0.2), (CH + 4.4) / 2, Math.sin(a) * (R0 - 0.2)); g.add(rod); }
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, px = Math.cos(a) * (R0 - 0.2), pz = Math.sin(a) * (R0 - 0.2);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.3, 16, 1, true), brass); cone.position.set(px, 4.0, pz); g.add(cone);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glowM); b.position.set(px, 3.86, pz); g.add(b);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 4), brass); wire.position.set(px, 4.2, pz); g.add(wire); }
  // glasses on the bar top
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xdfe8ee, roughness: 0.05, transparent: true, opacity: 0.45 });
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2 + 0.2, r = R0 - 0.3 + (k % 3 - 1) * 0.1; const gx = x + Math.cos(a) * r, gz = z + Math.sin(a) * r; inst('bg5', () => new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.054, 0.006], [0.062, 0.17], [0.057, 0.17], [0.049, 0.03], [0, 0.026]].map(p => new THREE.Vector2(p[0], p[1])), 20), glassM, M4(gx, 1.125, gz), { noShadow: true });
    if (k % 3) inst('bg5d', () => new THREE.CylinderGeometry(0.052, 0.048, 0.075, 18), new THREE.MeshPhysicalMaterial({ color: 0xc2701c, roughness: 0.08, clearcoat: 1, emissive: 0x6a2f06, emissiveIntensity: 0.5 }), M4(gx, 1.192, gz), { noShadow: true }); }
  // two bartenders working the bar
  for (const a of [0.6, 3.6]) { const bt = avatar({ body: 'b_tux' }, { dealer: true }); bt.position.set(Math.cos(a) * 2.45, 0, Math.sin(a) * 2.45); bt.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); bt.userData.dyn = true; g.add(bt);
    const a0 = a; anim.push(t => { const aa = a0 + Math.sin(t * 0.00025 + a0) * 0.9; bt.position.set(Math.cos(aa) * 2.45, 0, Math.sin(aa) * 2.45); bt.rotation.y = Math.atan2(Math.cos(aa), Math.sin(aa)); }); }
  // twelve stools all the way round; guests and players sit on them
  barSeats5 = [];
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + Math.PI / 12, sx = Math.cos(a) * (R0 + 0.75), sz = Math.sin(a) * (R0 + 0.75);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 20), M.leather); seat.position.set(sx, 0.82, sz); g.add(seat);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.78, 8), brass); post.position.set(sx, 0.41, sz); g.add(post);
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 16), brass); ft.position.set(sx, 0.02, sz); g.add(ft);
    barSeats5.push({ x: x + sx, z: z + sz, ry: Math.atan2(-Math.cos(a), -Math.sin(a)), by: null }); }
  sign('THE FELT BAR', x, 5.4, z + R0 + 0.2, '#e9c98a', 4.6);
  hoverRing(g, R0 + 1.4, R0 + 1.4);
  shadowy(g); return g;
}

// ---------- the conservatory: a glass-roofed winter garden with the big tree ----------
let snow5 = null;
// Christmas decor (garland, bulbs, snow, the little garden trees) is down for the big update. ?xmas=1 puts it back for a look.
const XMAS5_ON = (() => { const q = /[?&]xmas=([01])/.exec(location.search); return !!q && q[1] === '1'; })();
// the rest of the year a Money Tree stands where the Christmas tree was: a twisting bronze trunk, jade leaves and golden chips
function moneyTree5() {
  const g = new THREE.Group(), rnd = rng5(77), bark = new THREE.MeshStandardMaterial({ color: 0x8a5a2a, metalness: 0.55, roughness: 0.42 });
  const limb = (pts, r0, r1) => { const c = new THREE.CatmullRomCurve3(pts), n = 18, geo = new THREE.TubeGeometry(c, n, 1, 10, false), p = geo.attributes.position, q = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const r = r0 + (r1 - r0) * i / n; for (let j = 0; j <= 10; j++) { const k = i * 11 + j; p.setXYZ(k, q.x + (p.getX(k) - q.x) * r, q.y + (p.getY(k) - q.y) * r, q.z + (p.getZ(k) - q.z) * r); } }
    geo.computeVertexNormals(); g.add(shadowy(new THREE.Mesh(geo, bark))); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), puffs = [[0, 11.2, 0, 2.5]];
  for (let k = 0; k < 3; k++) { const a = k * 2.094; limb([V(Math.cos(a) * 0.75, 0.4, Math.sin(a) * 0.75), V(Math.cos(a + 1.4) * 0.42, 2.6, Math.sin(a + 1.4) * 0.42), V(Math.cos(a + 2.8) * 0.4, 5, Math.sin(a + 2.8) * 0.4), V(Math.cos(a + 4) * 0.35, 8, Math.sin(a + 4) * 0.35), V(0, 10.4, 0)], 0.42, 0.16); }
  for (let k = 0; k < 9; k++) { const a = k * 2.4, h = 5.2 + (k % 3) * 1.7, r = 3.5 - (k % 3) * 0.6; limb([V(0, h - 1.6, 0), V(Math.cos(a) * r * 0.45, h - 0.6, Math.sin(a) * r * 0.45), V(Math.cos(a) * r, h + 0.7, Math.sin(a) * r)], 0.2, 0.07); puffs.push([Math.cos(a) * r, h + 1.0, Math.sin(a) * r, 1.65]); }
  // leaves and chips sit on the skin of each cluster
  const nL = lite ? 700 : 2600, nC = lite ? 120 : 300, leafG = new THREE.CircleGeometry(0.2, 7); leafG.scale(0.62, 1.25, 1);
  const leaf = new THREE.InstancedMesh(leafG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.1, side: THREE.DoubleSide }), nL);
  const coin = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 20), new THREE.MeshStandardMaterial({ color: 0xffd25a, metalness: 1, roughness: 0.2, emissive: 0x7a4a00, emissiveIntensity: 0.55 }), nC);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(), c = new THREE.Color(), e = new THREE.Euler();
  const put = (im, i, push) => { const P = puffs[Math.floor(rnd() * puffs.length)], a = rnd() * 6.283, u = rnd() * 2 - 1, s = Math.sqrt(1 - u * u), r = P[3] * (0.72 + rnd() * 0.3 + push); e.set(rnd() * 3, rnd() * 6.28, rnd() * 3); q.setFromEuler(e); one.setScalar(0.8 + rnd() * 0.6); m.compose(V(P[0] + Math.cos(a) * s * r, P[1] + u * r * 0.72, P[2] + Math.sin(a) * s * r), q, one); im.setMatrixAt(i, m); };
  for (let i = 0; i < nL; i++) { put(leaf, i, 0); leaf.setColorAt(i, c.setHSL(0.36 + rnd() * 0.07, 0.62, 0.2 + rnd() * 0.24)); }
  for (let i = 0; i < nC; i++) put(coin, i, 0.06);
  for (const im of [leaf, coin]) { im.frustumCulled = false; im.castShadow = !lite; g.add(im); }
  return g;
}
function conservatory5() {
  const { brass } = mat5(), CH = ceilH();
  // skylight: a night sky through glass panes, held by brass ribs
  const x0 = -48, x1 = -24.5, z0 = 6.5, z1 = 48, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  void cx; void cz; void CH;   // (the old skylight made way for the new ceiling)
  // the tree, much bigger than before, on a round planter with presents
  TREE.x = TREE5.x; TREE.z = TREE5.z;
  const g = new THREE.Group(); g.position.set(TREE5.x, 0, TREE5.z); add(g);
  const bed = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.5, 64), new THREE.MeshStandardMaterial({ color: 0x23302a, roughness: 0.8 })); bed.position.y = 0.25; g.add(shadowy(bed));
  const bedRim = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.08, 8, 72), brass); bedRim.rotation.x = Math.PI / 2; bedRim.position.y = 0.5; g.add(bedRim);
  const snowM = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.9 });
  const sn = new THREE.Mesh(new THREE.CircleGeometry(4.15, 64), snowM); sn.rotation.x = -Math.PI / 2; sn.position.y = 0.51; g.add(sn);
  if (XMAS5_ON) { const fir = firTree(); fir.scale.setScalar(1.75); fir.position.y = 0.5; g.add(fir); } else { sn.material = new THREE.MeshStandardMaterial({ color: 0x2f6e45, roughness: 0.95 }); g.add(moneyTree5()); }
  // the presents: big, spread in an arc in front of the tree (facing the racetrack); you click them right here
  giftObjs = [];
  for (let i = 0; i < 9; i++) {
    const a = -0.95 + i * (1.9 / 8), r = i % 2 ? 5.6 : 4.9;
    const box = giftModel(i, 1.05); box.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); box.rotation.y = -a + ((i * 53) % 7 - 3) * 0.1;
    box.userData.i = i; box.userData.kind = 'gift'; if (!XMAS5_ON) continue; g.add(shadowy(box)); giftObjs.push(box);
  }
  if (XMAS5_ON) { g.userData = { kind: 'gifts', label: 'HOLIDAY GIFTS' }; picks.push(g); }
  if (XMAS5_ON) xtags.push(nameTag(scene, 'HOLIDAY GIFTS', TREE5.x, 14.8, TREE5.z, '#e9c98a', 'Open one a day'));
  solids.push({ x: TREE5.x, z: TREE5.z, r: 4.6 });
  // flower beds and hedges around the edge, lanterns and benches
  const leaf = new THREE.MeshStandardMaterial({ color: 0x2f6e45, roughness: 0.8 }), pot = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 });
  const flowers = [XMAS5_ON ? 0xc8202f : 0xb68be0, 0xf4efe6, 0xe0457b, 0xffc94a];
  const bedAt = (x, z, w, d, k) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, 0.6, d, 3, 0.1), pot); b.position.set(x, 0.3, z); add(shadowy(b));
    const hedge = new THREE.Mesh(new RoundedBoxGeometry(w - 0.16, 0.42, d - 0.16, 4, 0.18), new THREE.MeshStandardMaterial({ color: 0x2a6340, roughness: 0.9 })); hedge.position.set(x, 0.72, z); add(shadowy(hedge));
    for (let i = 0; i < Math.round(w * d * 3); i++) { const fx = x + (Math.random() - 0.5) * (w - 0.45), fz = z + (Math.random() - 0.5) * (d - 0.45), c = (i + k) % 4;
      inst('cvF' + c, () => new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshStandardMaterial({ color: flowers[c], roughness: 0.55 }), M4(fx, 0.94 + Math.random() * 0.04, fz), { noShadow: true }); }
    solids.push({ x, z, rx: w / 2 + 0.05, rz: d / 2 + 0.05 });
  };
  // the long beds stop 3 m off the left wall so the aisle along it stays open; the wall bed stops short of the High Roller doors
  bedAt(-35, 34.6, 20, 1.6, 1); bedAt(-34, 8, 18, 1.4, 2);
  // poinsettia urns along the racetrack side, with gaps to walk in
  for (const z of [9.5, 16, 26, 32.5]) { inst('cvUrn', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(-24.8, 0.55, z)); poinsettia5(-24.8, 1.05, z, z); solids.push({ x: -24.8, z, rx: 0.8, rz: 0.8 }); }
  // lantern posts, beside the tables and never in front of a seat
  for (const [x, z] of [[-26.2, 12.4], [-33.6, 27.6], [-36, 10], [-43, 29]]) { inst('cvLp', () => new THREE.CylinderGeometry(0.06, 0.1, 3.2, 10), brass, M4(x, 1.6, z)); inst('cvLg', () => new THREE.SphereGeometry(0.28, 16, 12), mat5().glow, M4(x, 3.35, z), { noShadow: true }); solids.push({ x, z, rx: 0.25, rz: 0.25 }); }
  sign('CONSERVATORY', -24.4, 7.4, 21, '#e9c98a', 6.4, Math.PI / 2);
  // snow drifting down through the skylight (Christmas only)
  if (!lite && XMAS5_ON) {
    const N = 900, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = x0 + Math.random() * (x1 - x0); pos[i * 3 + 1] = Math.random() * (CH + 3); pos[i * 3 + 2] = z0 + Math.random() * (z1 - z0); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    snow5 = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false })); snow5.userData.dyn = true; add(snow5);
    let last = 0; anim.push(t => { const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; const p = geo.attributes.position.array; for (let i = 0; i < N; i++) { p[i * 3 + 1] -= dt * (0.5 + (i % 5) * 0.12); p[i * 3] += Math.sin(t * 0.0007 + i) * dt * 0.15; if (p[i * 3 + 1] < 0.6) p[i * 3 + 1] = CH + 3; } geo.attributes.position.needsUpdate = true; });
  }
  // warm light on the tree
  if (!lite) { const sp = new THREE.SpotLight(0xffe0b0, 520, 0, 0.55, 0.5, 2); sp.position.set(TREE5.x + 8, CH - 0.5, TREE5.z + 6); sp.target.position.set(TREE5.x, 4, TREE5.z); scene.add(sp, sp.target); }
  setGifts(giftState);
  anim.push(t => { if (!giftState.live || giftState.today) return; giftObjs.forEach((b, i) => { if (!b.userData.open) b.userData.lid.position.y = b.userData.h + Math.max(0, Math.sin(t * 0.004 + i)) * 0.05; }); });
}

// ---------- darts (a free skill game: no chips are bet) ----------
function boardTex5() {
  return canvasTex(512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2, R = w * 0.46; g.fillStyle = '#111'; g.fillRect(0, 0, w, h);
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = '#16120e'; g.fill();
    const ord = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
    const ring = (r0, r1, cA, cB) => { for (let k = 0; k < 20; k++) { const a0 = (k - 0.5) / 20 * Math.PI * 2 - Math.PI / 2, a1 = (k + 0.5) / 20 * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.arc(cx, cy, R * r1, a0, a1); g.arc(cx, cy, R * r0, a1, a0, true); g.closePath(); g.fillStyle = k % 2 ? cA : cB; g.fill(); } };
    ring(0.1, 0.6, '#efe2c2', '#1a1a1a'); ring(0.6, 0.66, '#1f8a46', '#c8202f'); ring(0.66, 0.92, '#efe2c2', '#1a1a1a'); ring(0.92, 0.98, '#1f8a46', '#c8202f');
    g.beginPath(); g.arc(cx, cy, R * 0.1, 0, Math.PI * 2); g.fillStyle = '#1f8a46'; g.fill(); g.beginPath(); g.arc(cx, cy, R * 0.045, 0, Math.PI * 2); g.fillStyle = '#c8202f'; g.fill();
    g.fillStyle = '#f4efe6'; g.font = '700 20px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    ord.forEach((n, k) => { const a = k / 20 * Math.PI * 2 - Math.PI / 2; g.fillText(String(n), cx + Math.cos(a) * R * 1.032, cy + Math.sin(a) * R * 1.032); });
  });
}
function darts5() {
  const { brass } = mat5(), x = DARTS5.x, z = DARTS5.z;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = { kind: 'darts', label: 'DARTS', boards: [-2.6, 2.6].map(q => ({ x: -0.07, y: 2.0, z: q, nx: -1, R: 0.782 })) }; add(g); picks.push(g);
  const tex = boardTex5();
  for (const dz of [-2.6, 2.6]) {
    const cab = new THREE.Mesh(new RoundedBoxGeometry(0.3, 2.4, 2.1, 3, 0.06), M.wood); cab.position.set(0.1, 2.0, dz); g.add(cab);
    const bd = new THREE.Mesh(new THREE.CircleGeometry(0.85, 64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); bd.position.set(-0.07, 2.0, dz); bd.rotation.y = -Math.PI / 2; g.add(bd);
    const lampA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.25, 0.3, 16, 1, true), brass); lampA.position.set(-0.6, 3.5, dz); g.add(lampA);
    const oche = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 1.2), brass); oche.position.set(-7.0, 0.04, dz); g.add(oche);
  }
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 9), new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.9 })); mat.rotation.x = -Math.PI / 2; mat.position.set(-3.6, 0.035, 0); g.add(mat);
  dartsLook6(g, [-2.6, 2.6]);
  sign('DARTS', x - 0.3, 4.6, z, '#7fe0d6', 3.4, -Math.PI / 2);
  hoverRing(g, 2.2, 4.4);
  solids.push({ x: x, z, rx: 0.4, rz: 4 });
  shadowy(g); return g;
}

// ---------- players' lounge: sofas facing a live leaderboard screen ----------
const LOUNGE5 = { x: 47.55, z: 25 };
let leadScr = null;
function leadersDraw(list) {
  if (list) { J5.leaders = list; if (J5.faces.length) jumboDraw5(); try { podiumFill5(list); } catch (e) { console.warn('podium', e); } }
  if (!leadScr) return; const c = leadScr.c, g = c.getContext('2d'), W = c.width, H = c.height;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0e1422'); bg.addColorStop(1, '#06080e'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#e9c98a'; g.font = '700 54px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TOP PLAYERS', W / 2, 62);
  g.fillStyle = '#7fe0d6'; g.font = '600 22px Inter, Arial'; g.fillText('This season · chips in the bank and on tables', W / 2, 108);
  g.strokeStyle = '#e9c98a55'; g.lineWidth = 2; g.beginPath(); g.moveTo(80, 132); g.lineTo(W - 80, 132); g.stroke();
  const L = (list || []).slice(0, 10);
  if (!L.length) { g.fillStyle = '#cfc8b8'; g.font = '600 30px Inter, Arial'; g.fillText('Play a hand to get on the board', W / 2, H / 2 + 40); }
  L.forEach((r, i) => {
    const col = i < 5 ? 0 : 1, row = i % 5, x0 = 90 + col * (W / 2 - 40), y = 182 + row * 76;
    g.textAlign = 'left'; g.fillStyle = i === 0 ? '#ffd66b' : i === 1 ? '#dfe6ee' : i === 2 ? '#e0a36a' : '#8f98a8'; g.font = '800 36px Inter, Arial'; g.fillText(String(i + 1), x0, y);
    g.fillStyle = '#f4efe6'; g.font = '700 34px Inter, Arial'; const nm = String(r.name || '').slice(0, 14); g.fillText(nm, x0 + 56, y);
    g.textAlign = 'right'; g.fillStyle = '#e9c98a'; g.font = '700 30px Inter, Arial'; g.fillText(Number(r.total || 0).toLocaleString('en-US'), x0 + W / 2 - 150, y);
  });
  leadScr.t.needsUpdate = true; needs = true;
}
// ---------- the winners' podium: the top three players, in their own outfits, on gold, silver and bronze blocks in front of a
// big TOP PLAYERS screen on the open floor. Tap it for the full board ----------
const PODI5 = { x: 15.6, z: 90, g: null, top: '', figs: [] };
function podium5() {
  const { brass } = mat5(), P = PODI5, g = tableGroup(P.x, P.z, { kind: 'leaders', podium: true, label: 'LEADERBOARD' }); P.g = g; g.rotation.y = -Math.PI / 2; g.updateMatrixWorld();
  if (!leadScr) { const c = document.createElement('canvas'); c.width = 1280; c.height = 576; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; leadScr = { c, t }; }
  const nero = surfMat5(marblePro5('nero', 2), 9, 4, 2.4, { roughness: 0.2 }), add1 = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(shadowy(m)); return m; };
  const deck = add1(new THREE.CylinderGeometry(5.2, 5.4, 0.28, 72), nero, 0, 0.14, 0), rim = add1(new THREE.TorusGeometry(5.24, 0.05, 8, 96), brass, 0, 0.28, 0); deck.scale.z = 0.62; rim.rotation.x = Math.PI / 2; rim.scale.y = 0.62;
  add1(new RoundedBoxGeometry(9.0, 4.35, 0.36, 3, 0.08), nero, 0, 5.3, -1.7); for (const s of [-1, 1]) { add1(new THREE.BoxGeometry(0.42, 3.3, 0.42), nero, s * 3.6, 1.8, -1.7); add1(new THREE.BoxGeometry(0.1, 4.45, 0.42), brass, s * 4.5, 5.3, -1.7); }
  for (const y of [3.11, 7.49]) add1(new THREE.BoxGeometry(9.1, 0.1, 0.42), brass, 0, y, -1.7);
  const scrM = new THREE.MeshBasicMaterial({ map: leadScr.t, toneMapped: false });
  for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 3.87), scrM); m.position.set(0, 5.3, -1.7 + s * 0.195); if (s < 0) m.rotation.y = Math.PI; g.add(m); }
  [[0, 1.15, 0xf2c14e, '1'], [-2.25, 0.8, 0xcfd6de, '2'], [2.25, 0.55, 0xcd8a4b, '3']].forEach(([x, h, col, n]) => {
    const met = new THREE.MeshStandardMaterial({ color: col, metalness: 1, roughness: 0.3 });
    add1(new RoundedBoxGeometry(1.9, h, 1.5, 3, 0.06), nero6(), x, 0.28 + h / 2, 0.35); if (!lite) { add1(new RoundedBoxGeometry(1.66, h - 0.18, 0.03, 3, 0.014), met, x, 0.26 + h / 2, 1.104); add1(new RoundedBoxGeometry(1.6, h - 0.24, 0.04, 3, 0.018), M.wood, x, 0.26 + h / 2, 1.106); } add1(new RoundedBoxGeometry(2.0, 0.1, 1.6, 3, 0.04), met, x, 0.28 + h, 0.35);
    const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62 * Math.min(1, h / 0.7)), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: canvasTex(128, 128, (c, w, hh) => { c.clearRect(0, 0, w, hh); c.fillStyle = '#' + col.toString(16).padStart(6, '0'); c.font = '800 110px Cinzel, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, w / 2, hh / 2 + 6); }) })); lb.position.set(x, 0.26 + h * 0.5, 1.134); g.add(lb);
  });
  solids.push({ x: P.x, z: P.z, rx: 3.5, rz: 5.5 });
  leadersDraw(J5.leaders);
}
function podiumFill5(list) {
  const P = PODI5, top = (list || []).slice(0, 3); if (!P.g || !P.g.parent) return; const key = top.map(r => r.name).join('|'); if (key === P.top) return; P.top = key;
  for (const f of P.figs) P.g.remove(f); P.figs = [];
  top.forEach((r, i) => { const a = avatar(r.look || dressFor(r.name), { seed: r.name }); a.scale.setScalar(1.2); a.position.set([0, -2.25, 2.25][i], 0.33 + [1.15, 0.8, 0.55][i], 0.35); a.userData.dyn = true; P.g.add(shadowy(a)); P.figs.push(a); });
  needs = true;
}
function lounge5() {
  const { brass } = mat5(), x = LOUNGE5.x, z = LOUNGE5.z;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = { kind: 'leaders', label: 'LEADERBOARD' }; add(g); picks.push(g);
  const c = document.createElement('canvas'); c.width = 1280; c.height = 576; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (!(FRONT_Z > 80)) leadScr = { c, t };
  if (0) { const frame = new THREE.Mesh(new RoundedBoxGeometry(0.25, 4.6, 8.4, 3, 0.08), M.wood); frame.position.set(0.05, 4.3, 0); g.add(frame);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.75, 8.55), brass); trim.position.set(0.12, 4.3, 0); g.add(trim);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.9, 3.55), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.set(-0.09, 4.3, 0); scr.rotation.y = -Math.PI / 2; g.add(scr); }
  leadersDraw(null);
  // two sofas and a low table facing the screen
  const fab = new THREE.MeshStandardMaterial({ color: 0x1d3a3a, roughness: 0.85 }), legM = M.wood;
  for (const [sx, sz, ry] of [[-7.4, -2.2, Math.PI / 2], [-7.4, 2.2, Math.PI / 2], [-4.6, -5.0, 0], [-4.6, 5.0, Math.PI]]) {
    const so = new THREE.Group(); so.position.set(sx, 0, sz); so.rotation.y = ry; g.add(so);
    const seat = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.45, 1.1, 3, 0.12), fab); seat.position.set(0, 0.5, 0); so.add(seat);
    const back = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.85, 0.3, 3, 0.12), fab); back.position.set(0, 0.95, -0.5); so.add(back);
    for (const ax of [-1.75, 1.75]) { const arm = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.7, 1.1, 3, 0.1), fab); arm.position.set(ax, 0.7, 0); so.add(arm); }
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.18, 1.0), legM); base.position.y = 0.2; so.add(base);
    const w = new THREE.Vector3(); so.getWorldPosition(w);
    solids.push(Math.abs(Math.sin(ry)) > 0.5 ? { x: x + sx, z: z + sz, rx: 0.7, rz: 1.85 } : { x: x + sx, z: z + sz, rx: 1.85, rz: 0.7 });
  }
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 40), new THREE.MeshStandardMaterial({ color: 0x2b2420, roughness: 0.25, metalness: 0.2 })); tbl.position.set(-4.9, 0.48, 0); g.add(tbl);
  const tleg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.45, 16), brass); tleg.position.set(-4.9, 0.22, 0); g.add(tleg);
  solids.push({ x: x - 4.9, z, r: 1.15 });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(4.6, 64), new THREE.MeshStandardMaterial({ color: 0x1a1f2a, roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-5.2, 0.036, 0); g.add(rug);
  const rugRing = new THREE.Mesh(new THREE.RingGeometry(4.35, 4.5, 64), brass); rugRing.rotation.x = -Math.PI / 2; rugRing.position.set(-5.2, 0.04, 0); g.add(rugRing);
  sign('THE LOUNGE', x - 7.2, 4.9, z - 5.4, '#e9c98a', 4.2, -Math.PI / 2);
  hoverRing(g, 1.4, 4.4);
  solids.push({ x: x, z, rx: 0.35, rz: 4.3 });
  shadowy(g); return g;
}



// a poinsettia: a ring of green leaves under red bracts
function poinsettia5(x, y, z, seed) {
  for (let ring = 0; ring < 3; ring++) {
    const N = ring === 0 ? 9 : ring === 1 ? 10 : 7, red = ring > 0;
    for (let k = 0; k < N; k++) {
      const a = (k + ring * 0.5) / N * Math.PI * 2 + seed, t = ring === 0 ? 1.25 : ring === 1 ? 1.0 : 0.55, len = ring === 0 ? 0.62 : ring === 1 ? 0.5 : 0.36;
      inst(red ? 'cvPr' : 'cvPg', () => new THREE.SphereGeometry(0.5, 10, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: red ? (XMAS5_ON ? 0xc8202f : 0xe8a3c8) : 0x2f6e45, roughness: 0.6 }), M4(x, y + ring * 0.09, z, 0, -a, -t, 0.05, len, 0.24));
    }
  }
  inst('cvPc', () => new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffd34a, roughness: 0.5 }), M4(x, y + 0.3, z), { noShadow: true });
}
// a potted plant: long arching blades instead of lumpy balls
const LEAF5 = [0x2f6e45, 0x3d8452, 0x25583a];
// one leaf: it narrows to a point, folds along its middle and arches over under its own weight
function leaf6() {
  const g = new THREE.PlaneGeometry(1, 1, 6, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getX(i) * 2, t = p.getY(i) + 0.5, w = 0.135 * Math.pow(Math.sin(Math.PI * Math.pow(t * 0.97 + 0.02, 0.72)), 0.85) + 0.008; p.setXYZ(i, 0.3 * Math.pow(t, 2.3) - Math.abs(v) * w * 0.55 + 0.018 * Math.sin(t * 19) * Math.abs(v) * t, t - 0.13 * Math.pow(t, 3.5), v * w); }
  g.computeVertexNormals(); return g;
}
const LEAFM6 = new Map();
function leafMat6(col) {
  let m = LEAFM6.get(col); if (m && m.T === T && m.sc === scene) return m; const c0 = new THREE.Color(col), css = (l, h) => '#' + c0.clone().offsetHSL(h || 0, 0, l).getHexString();
  m = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35, map: canvasTex(128, 512, (g, W, H) => { const q = g.createLinearGradient(0, 0, W, 0); q.addColorStop(0, css(-0.03)); q.addColorStop(0.5, css(0.06)); q.addColorStop(1, css(-0.03)); g.fillStyle = q; g.fillRect(0, 0, W, H); g.strokeStyle = css(0.13, -0.02); g.lineWidth = 2; for (let y = -40; y < H + 40; y += 22) for (const s of [-1, 1]) { g.globalAlpha = 0.45; g.beginPath(); g.moveTo(W / 2, y); g.quadraticCurveTo(W / 2 + s * W * 0.3, y - 14, W / 2 + s * W * 0.5, y - 44); g.stroke(); } g.globalAlpha = 1; g.lineWidth = 6; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke(); }) });
  m.T = T; m.sc = scene; LEAFM6.set(col, m); return m;
}
function plant5(x, y, z, seed) {
  const r = n => { const v = Math.sin((seed + 1) * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
  const N = 13;
  for (let k = 0; k < N; k++) {
    const a = k / N * Math.PI * 2 + r(k) * 0.4, inner = k % 3 === 0, t = inner ? 0.15 + r(k + 9) * 0.2 : 0.45 + r(k + 5) * 0.5, len = inner ? 1.5 + r(k + 3) * 0.4 : 1.1 + r(k + 7) * 0.5;
    if (!lite) { inst('plb5' + (k % 3), leaf6, leafMat6(LEAF5[k % 3]), M4(x + Math.cos(a) * 0.08, y, z + Math.sin(a) * 0.08, (r(k + 21) - 0.5) * 0.3, -a, -t * 0.8, len, len, len * (0.85 + r(k + 13) * 0.4))); continue; }
    inst('plb5' + (k % 3), () => new THREE.SphereGeometry(0.5, 10, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: LEAF5[k % 3], roughness: 0.7 }), M4(x + Math.cos(a) * 0.12, y, z + Math.sin(a) * 0.12, 0, -a, -t, 0.07, len, 0.3));
  }
}
// ---------- back promenade: benches and planters ----------
function promenade5() {
  const pot = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 }), leaf = new THREE.MeshStandardMaterial({ color: 0x2f6e45, roughness: 0.8 }), { brass } = mat5();
  for (const [x, z] of [[-13, -33], [13, -33], [-5.2, FRONT_Z - 1.8], [5.2, FRONT_Z - 1.8], [-20.6, 24.6], [17.5, 26.5]]) {
    inst('apot', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(x, 0.55, z));
    inst('aring', () => new THREE.TorusGeometry(0.76, 0.04, 6, 32), brass, M4(x, 1.1, z, Math.PI / 2), { noShadow: true });
    plant5(x, 1.0, z, x * 7 + z);
    solids.push({ x, z, rx: 0.8, rz: 0.8 });
  }
  // benches facing the water wall
  for (const x of [-6, 6]) { const b = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.5, 0.9, 3, 0.12), new THREE.MeshStandardMaterial({ color: 0x1f3f44, roughness: 0.8 })); b.position.set(x, 0.4, -34.5); add(shadowy(b)); solids.push({ x, z: -34.5, rx: 1.7, rz: 0.55 }); }
}

// ---------- wayfinding signs hanging over the racetrack ----------
// ---------- Portals to Kason's other games: a glowing doorway each to Rarefy (Dec 18) and Sunlap (Dec 25); both have one back ----------
// It reuses the 'classic' door kind (walk-up, travel, no collision box) with ud.portal set; casino-ui.js knows the addresses (PORTALS).
const PORTALS5 = {
  rarefy: { label: 'Rarefy', sub: 'Trivia party game · step through', col: '#c39bff', mid: 'rgba(190,150,255,.9)', deep: 'rgba(90,60,220,.75)', rim: '40,200,230' },
  sunlap: { label: 'Sunlap', sub: 'Daily racing game · step through', col: '#ffb060', mid: 'rgba(255,206,120,.9)', deep: 'rgba(255,90,54,.75)', rim: '255,70,120' },
};
function portal5(id, x, z) {
  const P = PORTALS5[id];
  doorway(scene, x, z, { kind: 'classic', portal: id, label: P.label }, P.label.toUpperCase(), P.sub, P.col, 'portal');
  const tex = canvasTex(256, 256, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(0.18, P.mid); r.addColorStop(0.6, P.deep); r.addColorStop(0.92, `rgba(${P.rim},.55)`); r.addColorStop(1, `rgba(${P.rim},0)`);
    g.fillStyle = r; g.fillRect(0, 0, w, h);
    g.translate(w / 2, h / 2); g.lineWidth = 5; for (let k = 0; k < 5; k++) { g.strokeStyle = `rgba(255,255,255,${0.16 + k * 0.04})`; g.beginPath(); for (let a = 0; a < 7; a += 0.08) { const rr = 6 + a * 16; g.lineTo(Math.cos(a + k * 1.256) * rr, Math.sin(a + k * 1.256) * rr); } g.stroke(); }
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }));
  const hold = new THREE.Group(); hold.position.set(x, 2.05, z + 0.38); hold.scale.y = 1.5; hold.add(disc); scene.add(hold);   // stretch the parent so the swirl spins inside an oval
  anim.push(t => { disc.rotation.z = -t * 0.0009; disc.material.opacity = 0.82 + 0.18 * Math.sin(t * 0.0026); });
}

function signs5() {
  const wood = M.wood, CH = ceilH();
  // the only hanging board left: the bridge fascia sign pointing upstairs
  { const x = 0, z = -29.2, W = 9, Y = UP5 - 1.05, txt = 'UPSTAIRS · HIGH LIMIT · CHILL ROOMS · AXES · ARCHERY', col = '#e9c98a';
    const bar = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.9, 0.25), wood); bar.position.set(x, Y, z); add(bar);
    const t = canvasTex(Math.round(96 * W / 0.86), 96, (g, w, h) => { g.fillStyle = '#0a0d14'; g.fillRect(0, 0, w, h); let fs = 50; g.font = '700 ' + fs + 'px Inter, Arial, sans-serif'; while (g.measureText(txt).width > w - 40 && fs > 20) { fs -= 2; g.font = '700 ' + fs + 'px Inter, Arial, sans-serif'; } g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2); });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.86), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(x, Y, z + 0.13); add(f); }
  // one wooden archway with one clear name at the mouth of every section (the way big regional casinos mark their areas)
  for (const [x, z, ry, span, txt, sub, col] of ARCH5) arch5(x, z, ry, span, txt, sub, col);
  // (5.32: the ember ribbon, river5, is retired; it read as a stray orange line across the ceiling and the marble)
}
const ARCH5 = [
  [-24.5, -10, Math.PI / 2, 8.4, 'TABLE GAMES', 'Blackjack · Roulette · Craps · Lift to High Limit', '#7fe0d6'],
  [-24.5, 14, Math.PI / 2, 9, 'LUCK ROOM', 'Baccarat · Sic Bo · Money Wheel · Draw Poker', '#ffb36b'],
  [24.5, -7, Math.PI / 2, 9, 'SLOTS', 'Six themes · Megapot', '#ff8a7a'],
  [24.5, 17.5, Math.PI / 2, 8.4, 'ARCADE & TURF CLUB', 'Skill games · window on the track', '#8fd0ff']
];
// a curved walnut arch on two posts, a soft amber line inside the curve, and the section name hung under it
function arch5(x, z, ry, span, txt, sub, col) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g);
  const r = span / 2, post = 4.6, woodD = M.wood;
  for (const sd of [-1, 1]) {
    const p = new THREE.Mesh(new RoundedBoxGeometry(0.55, post, 0.7, 2, 0.08), woodD); p.position.set(sd * r, post / 2, 0); g.add(p);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.95), mat5().brass); base.position.set(sd * r, 0.15, 0); g.add(base);
    const w = new THREE.Vector3(sd * r, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); solids.push({ x: x + w.x, z: z + w.z, r: 0.55 });
  }
  const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.3, 12, 64, Math.PI), woodD); arc.scale.z = 1.2; arc.position.y = post; g.add(arc);
  const glowArc = new THREE.Mesh(new THREE.TorusGeometry(r - 0.42, 0.05, 6, 64, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffb35a, toneMapped: false })); glowArc.position.y = post; g.add(glowArc);
  const W = Math.min(span - 1.4, 6.8), H = W * 0.24;
  const t = canvasTex(1024, Math.round(1024 * 0.24), (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#120e0a'); gr.addColorStop(1, '#070504'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = col; c.globalAlpha = 0.7; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16); c.globalAlpha = 1;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = col; c.shadowBlur = 18; c.fillStyle = '#fff';
    let fs = 120; c.font = '600 ' + fs + 'px Cinzel, Georgia, serif'; while (c.measureText(txt).width > w - 80 && fs > 40) { fs -= 4; c.font = '600 ' + fs + 'px Cinzel, Georgia, serif'; }
    c.fillText(txt, w / 2, h * 0.42); c.shadowBlur = 0; c.fillStyle = col; c.font = '600 34px Inter, Arial'; c.fillText(sub, w / 2, h * 0.8);
  });
  for (const sd of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(0, post - 0.15, sd * 0.42); if (sd < 0) m.rotation.y = Math.PI; g.add(m); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, H + 0.16, 0.7), woodD); board.position.set(0, post - 0.15, 0); g.add(board);
  for (const sd of [-1, 1]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), mat5().brass); rod.position.set(sd * (W / 2 - 0.4), post + 0.4 + H / 2 - 0.4, 0); g.add(rod); }
  mergeStatic(g);
}
// The river: a ribbon of ember light hung under the ceiling that follows the main aisle all the way round the floor,
// with a branch from the front doors. Follow it and you pass every section. A thin amber inlay runs under it in the marble.
function river5() {
  const L = LOOP, cx0 = L.x0 + L.w / 2, cx1 = L.x1 - L.w / 2, cz0 = L.z0 + L.w / 2, cz1 = L.z1 - L.w / 2, y = 9.4;
  const pts = [], rc = 4, seg = (ax, az, bx, bz, n) => { for (let k = 0; k < n; k++) { const u = k / n, px = ax + (bx - ax) * u, pz = az + (bz - az) * u, len = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / len, nz = (bx - ax) / len, wob = Math.sin(u * len / 6) * 0.55; pts.push(new THREE.Vector3(px + nx * wob, 0, pz + nz * wob)); } };
  seg(cx0 + rc, cz1, cx1 - rc, cz1, 14); seg(cx1, cz1 - rc, cx1, cz0 + rc, 16); seg(cx1 - rc, cz0, cx0 + rc, cz0, 14); seg(cx0, cz0 + rc, cx0, cz1 - rc, 16);
  const loop = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
  const spurPts = []; for (let k = 0; k <= 6; k++) { const u = k / 6, zz = FRONT_Z - 1.5 + (cz1 - FRONT_Z + 1.5) * u; spurPts.push(new THREE.Vector3(Math.sin(u * 3) * 0.5, 0, zz)); }
  const spur = new THREE.CatmullRomCurve3(spurPts);
  const flowT = canvasTex(512, 32, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); for (let k = 0; k <= 8; k++) gr.addColorStop(k / 8, k % 2 ? '#ffcf7a' : '#ff7a1e'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3'; for (let k = 0; k < 18; k++) c.fillRect((k * 61) % w, (k * 7) % h, 24, 3); });
  flowT.wrapS = THREE.RepeatWrapping;
  const mk = (curve, len, yy, rad, sy, op) => { const geo = new THREE.TubeGeometry(curve, Math.round(len * 2), rad, 8, curve.closed); const mt = new THREE.MeshBasicMaterial({ map: flowT.clone(), toneMapped: false, transparent: op < 1, opacity: op }); mt.map.needsUpdate = true; mt.map.wrapS = THREE.RepeatWrapping; mt.map.repeat.set(len / 6, 1); const m = new THREE.Mesh(geo, mt); m.position.y = yy; m.scale.y = sy; m.userData.dyn = true; add(m); return mt; };
  const lenL = loop.getLength(), lenS = spur.getLength();
  const mats = [mk(loop, lenL, y, 0.32, 0.22, 1), mk(spur, lenS, y, 0.32, 0.22, 1), mk(loop, lenL, 0.045, 0.09, 0.03, 0.55), mk(spur, lenS, 0.045, 0.09, 0.03, 0.55)];
  // the floor inlay copies sit just above the marble (scale y flattens the tube, so its centre height is divided back out)
  // hang the ribbon from the ceiling on thin cables
  const CH = ceilH(); for (let k = 0; k < 24; k++) { const p = loop.getPointAt(k / 24); inst('rv5cab', () => new THREE.CylinderGeometry(0.012, 0.012, 1, 5), mat5().brass, M4(p.x, (y + CH) / 2, p.z, 0, 0, 0, 1, CH - y, 1), { noShadow: true }); }
  anim.push(t => { const o = (t * 0.00006) % 1; for (const m of mats) m.map.offset.x = -o; });
}

// ---------- the whole floor ----------
function build5() {
  if (SKY5.on()) { PK5.cx = SKY5.cx; PK5.cz = SKY5.cz; PK5.R = 11; PK5.big = true; }
  shell5();
  if (SKY5.on()) skyTerrace5();
  for (const L of LAYOUT) {
    const info = { kind: 'table', game: L.game, slot: L.slot, label: L.label, num: L.num, hi: !!L.hi, pv: L.pv || '', y: L.y || 0, lvl: L.lvl || 0 };
    const o = L.game === 'poker' ? pokerTable(L.x, L.z, Object.assign(info, { label: (L.hi ? 'HIGH LIMIT  ·  ' : L.pv ? L.label + '  ·  ' : 'FELT  ·  ') + L.num })) : L.game === 'blackjack' ? bjTable(L.x, L.z, info) : L.game === 'inbetween' ? ibTable(L.x, L.z, info) : L.game === 'roulette' ? rouletteTable(L.x, L.z, info) : L.game === 'craps' ? crapsTable(L.x, L.z, info) : slotBank(L.x, L.z, 4, info, L.ry || 0);
    o.userData.label = L.label; tableObjs[L.game + L.slot] = o;
    if (o.userData.dealer) { const [dx, dz] = o.userData.dealer, w = new THREE.Vector3(dx, 0, dz).applyMatrix4(o.userData.P), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.set(w.x, w.y, w.z); d.scale.setScalar(1.05); add(d); }
    if (L.num) tableSign(o, L.num, L.game, L.pv && L.label);
  }
  grandWheel(0, 28.5);   // 5.35: back on the center stage under the dome
  waterWall(); pokerRoom5(); bar5(BAR5.x, BAR5.z); conservatory5(); darts5(); podium5(); goal6(); days6(); anim.push(goldStep6); anim.push(weekStep6); anim.push(showerStep6); DR6.tray = null; dance6(); lounge5(); mezz5(); highLimit5(); chillRooms5(); range5('axe'); range5('archery'); overlook5(); decor5(); promenade5(); signs5(); parkour5(); pitBoss5(); turfWall5(); track5(); vipOverlook5();;
  cashier(36, 31.5); inviteKiosk(8.5, 30); if (!(FRONT_Z > 80 && typeof boutiqueStore5 === 'function')) boutique(SHOP_X, 15.5);
  pitPodium(0, -21.2);
  if (XMAS5_ON) xmasDecor5(); zones5(); gardens5(); grandHall5(); cardPit5(); if (FRONT_Z > 80) hrEntrance5(); if (FRONT_Z > 80 && typeof boutiqueStore5 === 'function') boutiqueStore5();
  // jumbo5(0, -18.5);   // 5.35: retired; it competed with the Blast Off board straight ahead of the doors
  if (typeof ngFloor5 === 'function') ngFloor5();   // new games corners (src/games3d.js)
  if (typeof chessLounge5 === 'function') chessLounge5();
  levels6();   // three open balconies over the round hall, escalators (src/levels6.js)
  gallery6();   // glass lifts and the Sky Lounge (src/gallery6.js)
  motes6(); rays6(); court6(); wish6();   // the Water Court, statues and the floor of every area (src/court6.js)
  barLounge6();   // sofas beside the bar (src/rotunda6.js)
  if (FRONT_Z > 80) speedRoom6(); else speedwayDoor5(); if (typeof speedwayModel5 === 'function' && FRONT_Z > 80) speedwayModel5();   // the doors out to the FELT Speedway go-kart track (src/kart3d.js)   // chess lounge + Give Me Money Please board (src/chess3d.js)
  doorway(scene, CLASSIC_X, BACK_Z, { kind: 'classic' }, 'CLASSIC FELT', 'Casual · free chips · room codes', '#4fe08a', 'classic');
  // Dec 18 and 25: portals to Kason's other games, either side of the Classic FELT door. Copies on game sites have none; the copy on our own link does (FELT_LINKS).
  if (!window.FELT_SOLO || window.FELT_LINKS) { portal5('rarefy', CLASSIC_X + 4.2, BACK_Z); portal5('sunlap', CLASSIC_X - 4.2, BACK_Z); }
  // spotlights: pools of warm light over the pits, the poker room, the slots and the doors
  if (!lite) for (const [x, z, ang, pw] of [[-11, -16, 0.5, 700], [11.5, -15, 0.5, 700], [-30.2, -14, 0.75, 900], [30.5, -14, 0.75, 700], [0, 28.5, 0.45, 420], [0, -21.2, 0.6, 500], [SHOP_X, 15.5, 0.4, 260], [40, 16, 0.45, 260]]) {
    const sp = new THREE.SpotLight(T.pool, pw * 0.55, 0, ang, 0.6, 2); sp.position.set(x, ceilH() - 0.4, z + 1.5); sp.target.position.set(x, 0, z); scene.add(sp, sp.target);
  }
  adTVs5();   // the big screens that can show ads (src/adtv5.js)
  gfxPost5();   // graphics pass: coffered ceiling, light shafts
}
function setBounds5(on) {
  if (on) { WALL_X = 48; WALL_Z = -40; FRONT_Z = 158; BACK_Z = -39.6; DOOR_X = [17, 20.6, 24.2]; CLASSIC_X = -34; SHOP_X = 30; LAYOUT = LAYOUT5; STAND.gifts = [7.2, -0.5]; }
  else { WALL_X = 34; WALL_Z = -17; FRONT_Z = 23.5; BACK_Z = -16.6; DOOR_X = [13.2, 16.8, 20.4]; CLASSIC_X = -27; SHOP_X = -15.5; LAYOUT = LAYOUT_OLD; STAND.gifts = [-3.4, 4.8]; }
}

/* ---------------- navigation: a walkable grid over the floor and A* paths across it ---------------- */
let NAV = null;
let NAVS = [];
function navBuild(lv) {
  lv = lv || 0; const H = lv * UP5;
  const cs = 0.5, x0 = -WALL_X, z0 = WALL_Z, nx = Math.ceil(WALL_X * 2 / cs), nz = Math.ceil((FRONT_Z - WALL_Z) / cs);
  const free = new Uint8Array(nx * nz);
  // only squares near something solid need the full push-out test; everywhere else just the outer walls
  const near = new Uint8Array(nx * nz);
  for (const o of obstacles()) {
    const ol = o.lvl || 0; if (ol !== lv && ol !== 'all') continue;
    const w = (o.box ? o.rx : o.r) + ME_R + cs, h = (o.box ? o.rz : o.r) + ME_R + cs;
    const i0 = Math.max(0, Math.floor((o.x - w - x0) / cs)), i1 = Math.min(nx - 1, Math.ceil((o.x + w - x0) / cs)), j0 = Math.max(0, Math.floor((o.z - h - z0) / cs)), j1 = Math.min(nz - 1, Math.ceil((o.z + h - z0) / cs));
    for (let j = j0; j <= j1; j++) near.fill(1, j * nx + i0, Math.max(j * nx + i0, j * nx + i1 + 1));
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * cs, z = z0 + (j + 0.5) * cs; if (G5ON && surf5(x, z, H) !== H) continue; const t6 = near[j * nx + i] ? touch6(x, z, lv) : 0; if (t6 > 0.05) continue; const [rx, rz] = t6 ? resolve(x, z, lv) : clampU(x, z); free[j * nx + i] = Math.hypot(rx - x, rz - z) < 0.02 ? 1 : 0; }
  if (window.__navchk) { let bad = 0, n = 0; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * cs, z = z0 + (j + 0.5) * cs; if (G5ON && surf5(x, z, H) !== H) continue; const [rx, rz] = resolve(x, z, lv); n++; if ((Math.hypot(rx - x, rz - z) < 0.02 ? 1 : 0) !== free[j * nx + i]) bad++; } console.log('NAVCHK', lv, n, bad); }
  const N = { cs, x0, z0, nx, nz, free, cache: new Map() };
  if (lv) NAVS[lv] = N; else NAV = N;
  return N;
}
// a path between any two points, using a staircase when they're on different floors
function navOn(lv, fn) { const keep = NAV; NAV = lv ? (NAVS[lv] || navBuild(lv)) : (keep || navBuild(0)); try { return fn(); } finally { if (lv) NAV = keep; } }
// every way up from level l to l + 1, as the points you pass from bottom to top
function flights5(l) {
  const out = [];
  if (l === 0) for (const s of STAIRS5) {
    const dir = Math.sign(s.highX - s.lowX), zc = (s.z0 + s.z1) / 2, hx = s.highX - dir * 0.6;
    out.push([new THREE.Vector3(s.lowX - dir * 0.9, 0, zc), new THREE.Vector3(s.lowX + dir * 0.2, 0, zc), new THREE.Vector3(hx, stairH5(s, hx), zc), new THREE.Vector3(s.highX + dir * 1.5, UP5, zc), new THREE.Vector3(s.highX + dir * 1.5, UP5, s.z0 - 0.9)]);
  }
  for (const e of ESC6) out.push(esc6Path(e, l));
  return out;
}
const pathLen5 = p => { let d = 0; for (let k = 1; k < p.length; k++) d += p[k].distanceTo(p[k - 1]); return d; };
function navPath2(from, to) {
  const Y = l => l * UP5, lb = lvlOf5(to.y), onL = (pts, l) => pts && pts.map(p => new THREE.Vector3(p.x, Y(l), p.z)), leg = (a, b, l) => onL(navOn(l, () => navPath(a, b)), l);
  let la = lvl5(from.y), pts = [from.clone()], cur = from;
  if (la === 's') {   // already on a flight: walk to whichever end matches where you're heading
    const l = Math.floor(from.y / UP5), up = lb > l; let best = null, bd = 1e9;
    for (const f of flights5(l)) f.forEach((p, i) => { const d = Math.hypot(p.x - from.x, p.z - from.z) + Math.abs(p.y - from.y); if (d < bd) { bd = d; best = [f, i]; } });
    if (!best) return null; const [f, i] = best, rest = up ? f.slice(i + (f[i].y < from.y ? 1 : 0)) : f.slice(0, i + (f[i].y < from.y ? 1 : 0)).reverse();
    pts = pts.concat(rest); cur = pts[pts.length - 1]; la = l + (up ? 1 : 0);
  }
  while (la !== lb) {
    const up = lb > la, F = flights5(up ? la : la - 1).map(f => up ? f : f.slice().reverse()).sort((a, b) => Math.hypot(a[0].x - cur.x, a[0].z - cur.z) + Math.hypot(a[a.length - 1].x - to.x, a[a.length - 1].z - to.z) - Math.hypot(b[0].x - cur.x, b[0].z - cur.z) - Math.hypot(b[b.length - 1].x - to.x, b[b.length - 1].z - to.z));
    let ok = false;
    for (const f of F) { const a = leg(cur, f[0], la); if (!a) continue; pts = pts.concat(a.slice(1), f.slice(1)); cur = f[f.length - 1]; la += up ? 1 : -1; ok = true; break; }
    if (!ok) return null;
  }
  const b = leg(cur, to, la); return b ? pts.concat(b.slice(1)) : null;
}
function navCell(x, z) { const N = NAV || navBuild(); return [Math.max(0, Math.min(N.nx - 1, Math.floor((x - N.x0) / N.cs))), Math.max(0, Math.min(N.nz - 1, Math.floor((z - N.z0) / N.cs)))]; }
function navNearest(i, j) {
  const N = NAV; if (N.free[j * N.nx + i]) return [i, j];
  for (let r = 1; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < N.nx && b < N.nz && N.free[b * N.nx + a]) return [a, b]; }
  return null;
}
function navLine(ax, az, bx, bz) {
  const N = NAV, d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (N.cs * 0.5));
  for (let k = 1; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, i = Math.floor((x - N.x0) / N.cs), j = Math.floor((z - N.z0) / N.cs); if (i < 0 || j < 0 || i >= N.nx || j >= N.nz || !N.free[j * N.nx + i]) return false; }
  return true;
}
function navPath(from, to) {
  const N = NAV || navBuild();
  let s = navCell(from.x, from.z), e = navCell(to.x, to.z); s = navNearest(s[0], s[1]); e = navNearest(e[0], e[1]); if (!s || !e) return null;
  const key = s[0] + ',' + s[1] + '>' + e[0] + ',' + e[1]; let cells = N.cache.get(key);
  if (!cells) {
    const nx = N.nx, total = nx * N.nz, g = new Float32Array(total).fill(1e9), came = new Int32Array(total).fill(-1), closed = new Uint8Array(total);
    const si = s[1] * nx + s[0], ei = e[1] * nx + e[0], heap = [], hp = [];
    const push = (i, f) => { heap.push(i); hp.push(f); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (hp[p] <= hp[k]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; [hp[p], hp[k]] = [hp[k], hp[p]]; k = p; } };
    const pop = () => { const top = heap[0], li = heap.pop(), lf = hp.pop(); if (heap.length) { heap[0] = li; hp[0] = lf; let k = 0; for (;;) { const l = k * 2 + 1, r = l + 1; let m = k; if (l < heap.length && hp[l] < hp[m]) m = l; if (r < heap.length && hp[r] < hp[m]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; [hp[m], hp[k]] = [hp[k], hp[m]]; k = m; } } return top; };
    const h = i => { const dx = Math.abs(i % nx - e[0]), dz = Math.abs(((i / nx) | 0) - e[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    g[si] = 0; push(si, h(si)); let found = false, it = 0;
    while (heap.length && it++ < 60000) {
      const c = pop(); if (closed[c]) continue; closed[c] = 1; if (c === ei) { found = true; break; }
      const ci = c % nx, cj = (c / nx) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= nx || b >= N.nz) continue; const n = b * nx + a; if (!N.free[n] || closed[n]) continue;
        if (di && dj && (!N.free[cj * nx + a] || !N.free[b * nx + ci])) continue;   // no corner cutting
        const ng = g[c] + (di && dj ? 1.414 : 1); if (ng < g[n]) { g[n] = ng; came[n] = c; push(n, ng + h(n)); }
      }
    }
    if (!found) return null;
    cells = []; for (let c = ei; c !== -1; c = came[c]) cells.push(c); cells.reverse();
    if (N.cache.size > 400) N.cache.clear(); N.cache.set(key, cells);
  }
  // turn cells into points and pull the string tight (straight lines wherever nothing is in the way)
  const pts = [new THREE.Vector3(from.x, 0, from.z)].concat(cells.map(c => new THREE.Vector3(N.x0 + (c % N.nx + 0.5) * N.cs, 0, N.z0 + (((c / N.nx) | 0) + 0.5) * N.cs)), [new THREE.Vector3(to.x, 0, to.z)]);
  const out = [pts[0]]; let k = 0;
  while (k < pts.length - 1) { let m = pts.length - 1; while (m > k + 1 && !navLine(pts[k].x, pts[k].z, pts[m].x, pts[m].z)) m--; out.push(pts[m]); k = m; }
  return out;
}

/* ---------------- the crowd, FELT 5 edition: lots of guests drawn cheaply (a handful of instanced meshes) ---------------- */
// Guests come to play. They walk to a free seat (a slot stool, a chair at a card table or roulette, a bar stool) or a spot
// at the craps and roulette rail, sit down and play for a few minutes with real arm and leg movement, then pick something else.
// When you sit at a table, guests walk over from the floor and take the empty chairs as the bots join your game.
let C5 = null;
const C5_MAX = 140, C5_S = 1.15;
const TAG5 = new Map();
function tag5Tex(name) {
  let t = TAG5.get(name); if (t) { TAG5.delete(name); TAG5.set(name, t); return t; }
  t = tagTex(name, '#c9c3b4'); TAG5.set(name, t);
  if (TAG5.size > 48) { const [k, old] = TAG5.entries().next().value; if (!C5 || !C5.tags.some(tg => tg.sp.material.map === old)) { old.dispose(); TAG5.delete(k); } }
  return t;
}
function crowd5Init() {
  for (const t of TAG5.values()) t.dispose(); TAG5.clear();
  const g = new THREE.Group(); g.userData.dyn = true; add(g);
  const G = RIGG(), N = C5_MAX;
  const im = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.castShadow = false; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(m); return m; };
  const bodyM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  const vestM = bodyM.clone(); vestM.map = vestTex6(null); const body = im(bodyGeo6().clone(), vestM, N);
  const eyes = im(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }), N * 2);
  const pups = im(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.2 }), N * 2);
  const smile = im(new THREE.TorusGeometry(0.07, 0.016, 6, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.3 }), N);
  const hats = im(new THREE.CylinderGeometry(0.3, 0.3, 0.46, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), N);
  const brims = im(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), N);
  const legM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.72, sheen: 0.6, sheenRoughness: 0.6 });
  const pelvis = im(G.pelvis, legM, N), thigh = im(G.thigh, legM, N * 2), shin = im(G.shin, legM, N * 2), shoe = im(G.shoe, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35, clearcoat: 0.6 }), N * 2);
  const upper = im(G.upper, bodyM, N * 2), fore = im(G.fore, bodyM, N * 2), hand = im(G.hand, bodyM, N * 2);
  // what guests are playing with: two cards face down in front of card players, a stack of chips at every table seat
  const cards = im(new RoundedBoxGeometry(0.2, 0.008, 0.28, 2, 0.003), new THREE.MeshStandardMaterial({ color: 0xffffff, map: cardBackTex5(), roughness: 0.45 }), N * 2);
  const chips = im(new THREE.CylinderGeometry(0.075, 0.075, 1, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }), N);
  window.__c5 = () => C5;   // read-only hook for the automated tests
  // far guests use simpler shapes (see lodIx6 in src/batch6.js); only the ones in view are sent at all
  const P0 = { body, eyes, pups, smile, pelvis, thigh, shin, shoe, upper, fore, hand }, lo = {}; for (const k in P0) { const q = P0[k].geometry, l = new THREE.BufferGeometry(); for (const a in q.attributes) l.setAttribute(a, q.attributes[a]); l.setIndex(new THREE.BufferAttribute(new Uint16Array(lodIx6(q, k === 'body' ? 1 : 0, 1.15)), 1)); lo[k] = im(l, P0[k].material, P0[k].instanceMatrix.count); }
  C5 = { lo, cols: [], g, body, eyes, pups, smile, hats, brims, pelvis, thigh, shin, shoe, upper, fore, hand, cards, chips, list: [], want: 0, acts: crowd5Acts(), tags: [], joining: new Map() };
  for (let k = 0; k < 6; k++) { const t = nameTag(g, ' ', 0, -10, 0, '#c9c3b4'); t.scale.multiplyScalar(0.55); t.visible = false; C5.tags.push({ sp: t, who: null }); }
}
function cardBackTex5() {
  return canvasTex(64, 96, (g, w, h) => { g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h); g.fillStyle = '#9b1c2c'; g.fillRect(5, 5, w - 10, h - 10); g.strokeStyle = '#e9c98a'; g.lineWidth = 2; g.strokeRect(9, 9, w - 18, h - 18);
    g.strokeStyle = 'rgba(255,255,255,.25)'; for (let k = -h; k < w + h; k += 7) { g.beginPath(); g.moveTo(k, 9); g.lineTo(k + 40, h - 9); g.stroke(); } });
}
const C5_COLS = ['#4fd1a5', '#5aa9ff', '#ff7a6b', '#ffc94a', '#9b7bff', '#dfe4ea', '#1b1d22', '#29f0ff', '#e9bd55', '#c4122f', '#ff4fa3', '#2f8a4a'];
const C5_HAT = ['#111111', '#8a5a2b', '#d62839', '#2f6df6', '#f4efe6'];
const C5_CHIP = ['#c0392b', '#1d4f9c', '#11663f', '#111111', '#e9bd55'];
const C5_NAMES = ['Ace', 'Belle', 'Chip', 'Deuce', 'Echo', 'Flo', 'Grit', 'Hex', 'Ivy', 'Jett', 'Kit', 'Lux', 'Max', 'Nova', 'Ozzy', 'Pip', 'Quinn', 'Rex', 'Sky', 'Tess', 'Uma', 'Vic', 'Wren', 'Xan', 'Yuki', 'Zed', 'Bo', 'Cy', 'Dot', 'Eli',
  'Fern', 'Gus', 'Hal', 'Iris', 'Juno', 'Kai', 'Lola', 'Milo', 'Nell', 'Otto', 'Pearl', 'Rae', 'Sol', 'Toby', 'Vera', 'Wes', 'Zara', 'Abe', 'Bea', 'Cole', 'Dina', 'Ezra', 'Faye', 'Gio', 'Hana', 'Ike', 'Jade', 'Kurt', 'Lena', 'Mack',
  'Nico', 'Opal', 'Penn', 'Remy', 'Sage', 'Tate', 'Ulla', 'Vito', 'Willa', 'Yara', 'Arlo', 'Bree', 'Cass', 'Drew', 'Elle', 'Finn', 'Gwen', 'Hugo', 'Isla', 'Jax', 'Kira', 'Leo', 'Mara', 'Ned', 'Olive', 'Pia', 'Reed', 'Suki', 'Theo', 'Uri',
  'Val', 'Wade', 'Yves', 'Zoe', 'Amos', 'Bram', 'Cleo', 'Dex', 'Edie', 'Flint', 'Greer', 'Hank', 'Ines', 'Joss', 'Knox', 'Lark', 'Moss', 'Nina', 'Orla', 'Pax', 'Rory', 'Stella', 'Tig', 'Una', 'Vince', 'Wynn', 'Yael', 'Zane', 'Ada', 'Bix',
  'Coco', 'Dash', 'Ember', 'Fitz', 'Goldie', 'Hollis', 'Ivo', 'June', 'Kip', 'Lou', 'Monty', 'Noor', 'Oz', 'Poppy', 'Ruby', 'Sid', 'Tru', 'Viv', 'Wally', 'Ziggy'];
// how each kind of spot is used: the pose, and how high the seat is (0 = standing)
const C5_POSE = { slot: ['slot', 0.98], bar: ['bar', 0.86], chair: ['cards', 0.98], join: ['cards', 0.98], play: ['rail', 0], over: ['lean', 0], watch: ['look', 0], tree: ['look', 0], water: ['look', 0], look: ['look', 0], range: ['stand', 0], stroll: ['stand', 0], hl: ['look', 0] };
// sofas in the chill rooms are lower than a chair; pool and darts spots are standing
const pose5 = a => a.kind === 'chill' ? (a.sit ? ['cards', 0.8] : ['look', 0]) : C5_POSE[a.kind] || ['stand', 0];
const SEAT_KINDS = { slot: 1, bar: 1, chair: 1, join: 1 };
function crowd5Acts() {
  // every place a guest can be, with what they do there and which way they face
  const acts = [], W = (o, x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(o.userData.game === 'slots' ? o.matrixWorld : (o.userData.P || o.matrixWorld));   // slot banks are turned after P is taken
  // slot stools: the chair in front of each machine
  for (const o of picks) if (o.userData.game === 'slots') for (let i = 0; i < 4; i++) { const lx = -(3) * 1.45 / 2 + i * 1.45, w = W(o, lx, 1.25), f = W(o, lx, 0); acts.push({ kind: 'slot', x: w.x, z: w.z, face: Math.atan2(f.x - w.x, f.z - w.z), dur: [60000, 200000], by: null, o }); }
  for (const s of barSeats5) acts.push({ kind: 'bar', x: s.x, z: s.z, face: s.ry, dur: [20000, 60000], by: null, seat: s });
  // chairs at the card tables and roulette: sit down and play
  for (const o of picks) if (o.userData.kind === 'table' && o.userData.seats && o.userData.seats.length && o.userData.game !== 'slots') {
    const rou = o.userData.game === 'roulette', cardsOn = !rou && o.userData.game !== 'craps';
    o.userData.seats.forEach(([sx, sz], i) => { const ry = rou ? Math.PI : Math.atan2(sx, sz) + Math.PI, w = W(o, sx, sz), f = W(o, sx + Math.sin(ry), sz + Math.cos(ry)), face = Math.atan2(f.x - w.x, f.z - w.z);
      const reach = o.userData.game === 'poker' ? 0.95 : 1.05, cw = W(o, sx + Math.sin(ry) * reach, sz + Math.cos(ry) * reach), chw = W(o, sx + Math.sin(ry) * (reach - 0.25) + Math.cos(ry) * 0.3, sz + Math.cos(ry) * (reach - 0.25) - Math.sin(ry) * 0.3);
      acts.push({ kind: 'chair', x: w.x, z: w.z, h: (o.userData.lvl || 0) * UP5, face, dur: [70000, 220000], by: null, o, i, cards: cardsOn ? [cw.x, cw.z] : null, chip: [chw.x, chw.z] }); });
  }
  // standing at the craps rail and round the roulette wheel, the way real players crowd those tables
  for (const o of picks) if (o.userData.kind === 'table' && (o.userData.game === 'roulette' || o.userData.game === 'craps')) {
    const P = o.matrixWorld, spots = o.userData.game === 'craps' ? [[-1.8, 1.55], [-0.6, 1.6], [0.6, 1.6], [1.8, 1.55], [-1.8, -1.55], [-0.6, -1.6], [0.6, -1.6], [1.8, -1.55]] : [[3.0, 0], [-2.2, 0.4]];
    for (const [lx, lz] of spots) { const w = new THREE.Vector3(lx, 0, lz).applyMatrix4(P), f = new THREE.Vector3(lx * 0.6, 0, 0).applyMatrix4(P); acts.push({ kind: 'play', x: w.x, z: w.z, face: Math.atan2(f.x - w.x, f.z - w.z), dur: [40000, 120000], by: null, o }); }
  }
  // watching the tables from just outside the rail
  for (const o of picks) if (o.userData.kind === 'table' && o.userData.game !== 'slots' && !o.userData.hi) { const c = new THREE.Vector3(); o.getWorldPosition(c); for (const [dx, dz] of [[-2.6, 4.6], [2.6, 4.6], [0, 5.2], [-4.4, 1.5], [4.4, 1.5]]) acts.push({ kind: 'watch', x: c.x + dx, z: c.z + dz, face: Math.atan2(-dx, -dz), dur: [8000, 22000], by: null, o }); }
  // the tree, the water wall, the wheel, the cashier, the shop window
  for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.3; acts.push({ kind: 'tree', x: TREE5.x + Math.cos(a) * 7.6, z: TREE5.z + Math.sin(a) * 7.6, face: Math.atan2(-Math.cos(a), -Math.sin(a)), dur: [6000, 16000], by: null }); }
  for (const x of [-9, -4, 0, 4, 9]) acts.push({ kind: 'water', x, z: -33, face: Math.PI, dur: [6000, 14000], by: null });
  for (const x of [-4, 0, 4]) acts.push({ kind: 'look', x, z: 17.6, face: Math.PI, dur: [5000, 12000], by: null });
  for (const x of [33, 36, 39]) acts.push({ kind: 'look', x, z: 28.6, face: 0, dur: [5000, 12000], by: null });
  // strolling points around the racetrack
  for (const [x, z] of [[-19.5, 21.5], [0, 21.5], [19.5, 21.5], [19.5, 0], [19.5, -27.5], [0, -27.5], [-19.5, -27.5], [-19.5, 0], [0, 31], [-10, -36], [10, -36], [26, 20], [-30, 24]]) acts.push({ kind: 'stroll', x, z, face: null, dur: [500, 3000], by: null, many: true });
  // upstairs: lean on the bridge rail, look down from the galleries and wings, watch the axe and archery lanes
  if (G5ON) {
    for (const x of [-14.4, -8.5, -2.2, 2.2, 8.5, 14.4]) acts.push({ kind: 'over', x, z: -30.05, face: 0, dur: [8000, 20000], by: null, h: UP5 });
    for (const x of [-33, 33]) acts.push({ kind: 'over', x, z: -34.0, face: 0, dur: [8000, 20000], by: null, h: UP5 });
    for (const sx of [-1, 1]) for (const z of [-30, -21, -8, 0.5]) acts.push({ kind: 'over', x: sx * 34.55, z, face: -sx * Math.PI / 2, dur: [8000, 20000], by: null, h: UP5 });
    // the chill rooms: lounging on the sofas, shooting pool, throwing darts; the High Limit salon: watching the big games
    for (const c of CHILL_SEATS5) acts.push({ kind: 'chill', x: c.x, z: c.z, face: c.face, sit: c.stand ? 0 : 0.42, dur: c.stand ? [10000, 30000] : [20000, 70000], by: null, h: UP5 });
    for (const c of HL_SPOTS5) acts.push({ kind: 'hl', x: c.x, z: c.z, face: c.face, dur: [10000, 30000], by: null, h: UP5 });
    for (const z of [-30, -18, -4]) acts.push({ kind: 'stroll', x: 35.5, z, face: null, dur: [500, 3000], by: null, many: true, h: UP5 }, { kind: 'stroll', x: -35.5, z, face: null, dur: [500, 3000], by: null, many: true, h: UP5 });
    for (const x of [-42.3, -39.7, -32.8, -30.2, 30.2, 32.8, 39.7, 42.3]) acts.push({ kind: 'range', x, z: -34.3, face: Math.PI, dur: [7000, 16000], by: null, h: UP5 });
    for (const [x, z] of [[0, -31.6], [-22, -37], [22, -37], [-38, -37.2], [38, -37.2]]) acts.push({ kind: 'stroll', x, z, face: null, dur: [500, 3000], by: null, many: true, h: UP5 });
  }
  // standing spots that ended up inside something get nudged out; seats stay where the seat is (guests walk up to them and sit)
  return acts.filter(a => { if (a.h || SEAT_KINDS[a.kind]) return true; const [rx, rz] = resolve(a.x, a.z); a.x = rx; a.z = rz; return true; });
}
// a table guests shouldn't sit at right now: a real game is running there, or you're seated at it
const blocked5 = a => !!(a.o && a.kind !== 'join' && (a.kind === 'chair' || a.kind === 'play') && (a.o.userData.code || (bd && bd.table === a.o)));
function setCrowd5(n) { if (!C5) return; C5.want = Math.max(0, Math.min(C5_MAX, n | 0)); }
function crowd5Color(k, col, hat) {
  (C5.cols[k] = C5.cols[k] || {}).c = new THREE.Color(col);
}
function crowd5Add() {
  const k = C5.list.length, h = hashStr('guest' + k);
  // new guests start already doing something, mostly playing, so the casino is lively from the first frame
  const play = C5.acts.filter(a => !a.by && !blocked5(a) && (a.kind === 'slot' || a.kind === 'chair' || a.kind === 'play' || a.kind === 'bar')), free0 = C5.acts.filter(a => !a.by && !a.many && a.kind !== 'tree' && !blocked5(a)), pk = play.filter(a => a.kind === 'chair' && a.o.userData.game === 'poker'), free = pk.length && Math.random() < 0.3 ? pk : play.length && Math.random() < 0.85 ? play : free0, start = free.length ? free[Math.floor(Math.random() * free.length)] : C5.acts[k % C5.acts.length];
  const hat = Math.random() < 0.35 ? C5_HAT[k % C5_HAT.length] : null;
  const gst = { k, name: C5_NAMES[k % C5_NAMES.length], h: start.h || 0, x: start.x, z: start.z, ry: start.face != null ? start.face : Math.random() * 6, y: 0, path: null, pk: 1, act: null, wait: 0, ph: (h % 1000) / 97, speed: 1.2 + Math.random() * 0.5, hat, chipN: 6 + (h >>> 5) % 14, P: new Float32Array(PN), from: null, bk: 1, pose: 'stand', dist: 0 };
  crowd5Color(k, C5_COLS[(k * 7 + 3) % C5_COLS.length]);
  const pc = new THREE.Color(PANTS[(h >>> 3) % PANTS.length]), sc = new THREE.Color(SHOES[(h >>> 7) % SHOES.length]);
  C5.cols[k].p = pc; C5.cols[k].s = sc;
  C5.list.push(gst); crowd5Settle(gst, start);
}
// put a guest straight into a spot (no walking): used at the start and when someone has to make room
// put a few guests straight into the chairs at a table (when you sit down to play it, so it's not empty)
function crowd5FillTable(game, n) {
  if (!C5) return; let k = 0;
  const free = C5.acts.filter(a => a.kind === 'chair' && a.o && a.o.userData.game === game && !a.by);
  for (const a of free) { if (k >= n) break; const g = C5.list.find(q => !q.path && (!q.act || q.act.kind === 'stroll' || q.act.kind === 'look' || q.act.kind === 'watch') && Math.hypot(q.x - a.x, q.z - a.z) > 4);
    if (!g) break; if (!crowd5Go(g, a)) crowd5Settle(g, a); k++; }
}
function crowd5Settle(g, a) {
  if (g.act && g.act.by === g) g.act.by = null;
  g.act = a; g.path = null; g.x = a.x; g.z = a.z; g.h = a.h || 0; if (a.face != null) g.ry = a.face; if (!a.many) a.by = g;
  const ps = pose5(a); g.y = ps[1]; g.pose = ps[0]; g.bk = 1;
  g.wait = a.dur ? a.dur[0] * 0.2 + Math.random() * (a.dur[1] - a.dur[0] * 0.2) : 2000;
}
function crowd5Pick(gst) {
  // most guests are here to play: slots and the tables first, then the bar; sightseeing and strolling are the minority
  let want;
  // while you're at a table, guests drift over to watch your game
  if (bd && bd.table && Math.random() < 0.3) { const near = C5.acts.filter(a => a.kind === 'watch' && a.o === bd.table && !a.by); if (near.length) return near[Math.floor(Math.random() * near.length)]; }
  const r = Math.random(); want = r < 0.34 ? 'slot' : r < 0.58 ? 'chair' : r < 0.68 ? 'play' : r < 0.78 ? 'bar' : r < 0.82 ? 'watch' : r < 0.84 ? 'tree' : r < 0.85 ? 'water' : r < 0.86 ? 'look' : r < 0.90 ? 'over' : r < 0.92 ? 'range' : r < 0.965 ? 'chill' : r < 0.985 ? 'hl' : 'stroll';
  let opts = C5.acts.filter(a => a.kind === want && (a.many || !a.by) && !blocked5(a)); if (!opts.length) return null;
  // the poker room should always have games going: most guests looking for a chair head for a Hold'em table
  if (want === 'chair' && Math.random() < 0.6) { const pk = opts.filter(a => a.o.userData.game === 'poker'); if (pk.length) return pk[Math.floor(Math.random() * pk.length)]; }
  // prefer places not too far away so guests spread over the whole floor instead of crossing it all the time
  opts.sort((a, b) => Math.hypot(a.x - gst.x, a.z - gst.z) - Math.hypot(b.x - gst.x, b.z - gst.z));
  return opts[Math.floor(Math.pow(Math.random(), 1.6) * Math.min(opts.length, 14))];
}
// send a guest to a spot along the walkways; seats sit inside furniture, so walk to the nearest free point and step in from there
function crowd5Go(g, a) {
  const ah = a.h || 0, [ex, ez] = ah ? [a.x, a.z] : resolve(a.x, a.z), p = G5ON ? navPath2(new THREE.Vector3(g.x, g.h || 0, g.z), new THREE.Vector3(ex, ah, ez)) : navPath(new THREE.Vector3(g.x, 0, g.z), new THREE.Vector3(ex, 0, ez));
  if (!p) return false;
  if (Math.hypot(ex - a.x, ez - a.z) > 0.02) p.push(new THREE.Vector3(a.x, ah, a.z));
  if (g.act && g.act.by === g) g.act.by = null;
  g.path = p; g.pk = 1; g.act = a; if (!a.many) a.by = g; return true;
}
// the floor games play out: every so often a hand ends at each table with guests at it; the winner celebrates, the table reacts
function crowd5Hands(t) {
  const at = new Map();
  for (const g of C5.list) { const a = g.act; if (a && a.kind === 'chair' && !g.path && g.y > 0.6) { if (!at.has(a.o)) at.set(a.o, []); at.get(a.o).push(g); } }
  C5.hands = C5.hands || new Map();
  for (const [o, gs] of at) {
    let n = C5.hands.get(o); if (n == null) { C5.hands.set(o, t + 6000 + Math.random() * 20000); continue; }
    if (gs.length < 2 || t < n) continue;
    C5.hands.set(o, t + 16000 + Math.random() * 18000);
    const w = gs[Math.floor(Math.random() * gs.length)];
    w.react = { kind: 'cheer', until: t + 2400 }; w.chipN = Math.min(30, w.chipN + 5);
    for (const g of gs) if (g !== w) { g.react = { kind: Math.random() < 0.55 ? 'slump' : 'clap', until: t + 1600 + Math.random() * 900 }; g.chipN = Math.max(3, g.chipN - 2); }
  }
}
// something big happened near (x, z): guests around turn, clap and cheer
function crowd5Cheer(x, z, r, big) {
  if (!C5) return 0; const t = performance.now(); let n = 0;
  if (x == null) { const p = bd && bd.pos ? bd.pos : me ? mePos : null; if (!p) return 0; x = p.x; z = p.z; }
  for (const g of C5.list) { const d = Math.hypot(g.x - x, g.z - z); if (d > (r || 14) || g.path || Math.abs((g.h || 0) - (bd ? 0 : meY)) > 2) continue; g.react = { kind: big || Math.random() < 0.5 ? 'cheer' : 'clap', until: t + 1800 + Math.random() * 1400 + d * 60, x, z }; n++; }
  return n;
}
window.__feltCheer = function (tier) { crowd5Cheer(null, null, tier >= 3 ? 22 : 14, tier >= 2); };
// a bot just joined the table you're sitting at: the nearest guest on the floor walks over and takes that chair
function crowd5Join(name, av, seatW, face) {
  if (!C5 || !C5.list.length) return false;
  const old = C5.joining.get(name); if (old) { old.act.av = av; av.visible = false; return true; }
  let best = null, bd2 = 1e9;
  for (const g of C5.list) { if (g.act && g.act.kind === 'join') continue; if (Math.abs((g.h || 0) - 0) > 1) continue; const d = Math.hypot(g.x - seatW.x, g.z - seatW.z); if (d > 3 && d < 30 && d < bd2) { bd2 = d; best = g; } }
  if (!best) return false;
  const a = { kind: 'join', x: seatW.x, z: seatW.z, h: lvlOf5(seatW.y || 0) * UP5, face, dur: [1e9, 1e9], by: null, av, name, t0: performance.now() };
  if (!crowd5Go(best, a)) return false;
  best.speed = 1.9; av.visible = false; C5.joining.set(name, best);
  // look like the person they become
  const look = av.userData.look, it = look && SHOP.BY[look.body]; if (it && it.col) crowd5Color(best.k, it.col); best.hat = null;
  return true;
}
// the guest reached the chair: the full player model takes over, and the guest slips back into the crowd somewhere far away
function crowd5Arrive(g) {
  const a = g.act; C5.joining.delete(a.name);
  if (a.av) { a.av.visible = true; if (a.av.userData.rig) { a.av.userData.rig.from = Float32Array.from(poseOf('stand', 0, 0)); a.av.userData.rig.k = 0; } }
  crowd5Color(g.k, C5_COLS[(g.k * 7 + 3) % C5_COLS.length]); g.speed = 1.2 + Math.random() * 0.5; g.act = null;
  crowd5Away(g);
}
function crowd5Away(g) {
  const far = C5.acts.filter(a => !a.by && !a.h && !blocked5(a) && (a.kind === 'slot' || a.kind === 'chair' || a.kind === 'bar') && (!cam || Math.hypot(a.x - cam.position.x, a.z - cam.position.z) > 22));
  if (far.length) crowd5Settle(g, far[Math.floor(Math.random() * far.length)]); else { g.act = null; g.path = null; g.wait = 500; }
}
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _v4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), _p5 = new Float32Array(PN), _c5 = new THREE.Color();
function stepCrowd5(t, dt) {
  if (!C5) return;
  while (C5.list.length < C5.want) crowd5Add();
  if (C5.list.length > C5.want) { for (const g of C5.list.slice(C5.want)) { if (g.act && g.act.by === g) g.act.by = null; if (g.act && g.act.kind === 'join') { C5.joining.delete(g.act.name); if (g.act.av) g.act.av.visible = true; } } C5.list.length = C5.want; }
  const sec = Math.min(0.1, dt / 1000);   // slow machines still walk at full speed
  let paths = 0;
  for (const g of C5.list) {
    // someone sat down at the table this guest was playing at: make room
    if (g.act && !g.path && blocked5(g.act)) { const a = g.act, o = a.o; if ((bd && bd.table === o) || (a.i != null && a.i < (o.userData.taken || 0))) crowd5Away(g); else g.wait = 0; }
    if (g.path) {
      const tgt = g.path[g.pk];
      if (!tgt) {
        g.path = null;
        if (g.act && g.act.kind === 'join') { if (!g.act.av || !g.act.av.parent) { C5.joining.delete(g.act.name); g.act = null; g.wait = 500; continue; } g.x = g.act.x; g.z = g.act.z; crowd5Arrive(g); continue; }
        if (g.act) { g.x = g.act.x; g.z = g.act.z; g.h = g.act.h || 0; if (g.act.face != null) g.ry = g.act.face; }
        g.wait = g.act ? g.act.dur[0] + Math.random() * (g.act.dur[1] - g.act.dur[0]) : 2000; continue;
      }
      // a joiner that got stuck doesn't keep the player waiting
      if (g.act && g.act.kind === 'join' && t - g.act.t0 > 25000) { g.path = null; g.x = g.act.x; g.z = g.act.z; crowd5Arrive(g); continue; }
      const dx = tgt.x - g.x, dz = tgt.z - g.z, d = Math.hypot(dx, dz), sp = g.speed * sec, ty = tgt.y || 0;
      if (d < sp + 0.02) { g.x = tgt.x; g.z = tgt.z; g.h = ty; g.pk++; g.dist += d; }
      else {
        g.h += (ty - g.h) * Math.min(1, sp / d); g.x += dx / d * sp; g.z += dz / d * sp; g.dist += sp;
        // step aside for the player
        if (me && Math.abs(g.h - meY) < 1) { const ex = g.x - mePos.x, ez = g.z - mePos.z, ed = Math.hypot(ex, ez); if (ed < 0.95 && ed > 1e-3) { g.x += ex / ed * (0.95 - ed) * 0.4; g.z += ez / ed * (0.95 - ed) * 0.4; } }
        let dr = Math.atan2(dx, dz) - g.ry; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; g.ry += dr * Math.min(1, sec * 9);
      }
    } else {
      g.wait -= dt;
      if (g.act && g.act.face != null) { let dr = g.act.face - g.ry; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; g.ry += dr * Math.min(1, sec * 8); }
      if (g.wait <= 0 && paths < 3 && !(g.act && g.act.kind === 'join')) {
        paths++;
        const a = crowd5Pick(g); if (!a) { g.wait = 1500; continue; }
        if (!crowd5Go(g, a)) g.wait = 2000;
      }
    }
    // pose: walking, or what the spot is for; sitting down and getting up blend over a moment
    let ps = g.path ? ['walk', 0] : g.act ? pose5(g.act) : ['stand', 0];
    // reacting to something: a win at their table, a jackpot nearby
    if (g.react && !g.path) { if (g.react.until < t) g.react = null; else { const seat = ps[1] > 0, k = g.react.kind; ps = [k === 'slump' ? (seat ? 'slump' : 'look') : (k === 'clap' ? 'clap' : 'cheer') + (seat || k === 'slump' ? 'Sit' : ''), ps[1]];
      if (!seat && g.react.x != null) { let dr = Math.atan2(g.react.x - g.x, g.react.z - g.z) - g.ry; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; g.ry += dr * Math.min(1, sec * 6); } } }
    if (ps[0] !== g.pose) { g.from = Float32Array.from(g.P); g.bk = 0; g.pose = ps[0]; }
    g.y += (ps[1] - g.y) * Math.min(1, sec * 7);
    if (ps[0] === 'walk') { gaitStep(g, g.dist - (g.dl || 0), C5_S); g.v = g.speed; poseOf('walk', g.phase, g.ph, _p5, runOf(g.speed, C5_S)); } else poseOf(ps[0], t, g.ph, _p5);
    g.dl = g.dist;
    if (g.bk < 1) { g.bk = Math.min(1, g.bk + dt / 420); poseMix(g.from, _p5, g.bk * g.bk * (3 - 2 * g.bk), g.P); } else g.P.set(_p5);
  }
  if (t - (C5.tableT || 0) > 500) { C5.tableT = t; crowd5Hands(t); }
  // walking guests keep a little space from each other (seated ones stay put)
  const L5 = C5.list;
  for (let i = 0; i < L5.length; i++) { const a = L5[i]; if (!a.path) continue;
    const last = a.pk >= a.path.length - 1;   // the final step into a seat goes through the furniture on purpose
    for (let j = 0; j < L5.length; j++) { if (i === j) continue; const b = L5[j], dx = a.x - b.x, dz = a.z - b.z; if (Math.abs(dx) > 0.85 || Math.abs(dz) > 0.85) continue; const d = Math.hypot(dx, dz); if (Math.abs((a.h || 0) - (b.h || 0)) > 1) continue; if (d < 0.85 && d > 1e-3) { const push = (0.85 - d) * (b.path ? 0.25 : 0.5); a.x += dx / d * push; a.z += dz / d * push; } }
    if (!last) { const al = lvl5(a.h || 0); if (al !== 's') { const [rx, rz] = resolve(a.x, a.z, al); a.x = rx; a.z = rz; } } }
  // write the instances
  pack6open(C5);
  const n = C5.list.length; let nh = 0, nc = 0, nk = 0; const at = [0, 0]; cam.updateMatrixWorld(); HERD_F.setFromProjectionMatrix(HERD_M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const zm = Math.tan(cam.fov * Math.PI / 360) / 0.6;
  for (let q = 0; q < n; q++) {
    const g = C5.list[q]; HERD_S.center.set(g.x, (g.h || 0) + g.y + 0.9, g.z); HERD_S.radius = 2; const away = HERD_S.center.distanceTo(cam.position) * zm; if (away > 110 || !HERD_F.intersectsSphere(HERD_S)) continue;
    const far = away > 17, B = far ? C5.lo : C5, i = at[+far]++, K = C5.cols[q]; B.body.setColorAt(i, K.c); B.pelvis.setColorAt(i, K.p); for (const j of [i * 2, i * 2 + 1]) { B.upper.setColorAt(j, VEST_SLEEVE6); B.fore.setColorAt(j, VEST_SLEEVE6); B.hand.setColorAt(j, K.c); B.thigh.setColorAt(j, K.p); B.shin.setColorAt(j, K.p); B.shoe.setColorAt(j, K.s); }
    // a guest standing or sitting between you and the game you're playing at the rail steps out of the shot
    const gs = typeof fvBlocks === 'function' && fvBlocks(g.x, g.z) ? 1e-4 : C5_S;
    _q4.setFromAxisAngle(_y, g.ry); _v4.set(g.x, (g.h || 0) + g.y, g.z); _s4.set(gs, gs, gs); _m4.compose(_v4, _q4, _s4);
    const up = rigInstances(_m4, g.P, i, B);
    const put = (mesh, idx, x, y, z, sx, sy, sz, rot) => { _rr.copy(up); tr(_rr, x, y, z); if (rot) rx(_rr, rot); if (sx) _rr.multiply(_rt.makeScale(sx, sy, sz)); mesh.setMatrixAt(idx, _rr); };
    put(B.body, i, 0, 0.72, 0, 1, 1, 0.92);
    put(B.eyes, i * 2, -0.16, 0.98, 0.36, 1, 1, 0.6); put(B.eyes, i * 2 + 1, 0.16, 0.98, 0.36, 1, 1, 0.6);
    put(B.pups, i * 2, -0.16, 0.97, 0.43); put(B.pups, i * 2 + 1, 0.16, 0.97, 0.43);
    _rr.copy(up); tr(_rr, 0, 0.84, 0.43); rz(_rr, Math.PI); B.smile.setMatrixAt(i, _rr);
    if (g.hat) { put(C5.hats, nh, 0, 1.58, 0); put(C5.brims, nh, 0, 1.36, 0); C5.hats.setColorAt(nh, _c5.set(g.hat)); C5.brims.setColorAt(nh, _c5); nh++; }
    // cards and chips in front of seated card players
    const a = g.act;
    if (a && !g.path && (a.kind === 'chair' || a.kind === 'join') && g.y > 0.6) {
      const fy = (g.h || 0) + 1.06;
      if (a.cards) for (const s of [0, 1]) { _q4.setFromAxisAngle(_y, g.ry + (s ? 0.12 : -0.1)); _v4.set(a.cards[0] + Math.cos(g.ry) * (s ? 0.13 : -0.1), fy + s * 0.008, a.cards[1] - Math.sin(g.ry) * (s ? 0.13 : -0.1)); _s4.set(1, 1, 1); _m4.compose(_v4, _q4, _s4); C5.cards.setMatrixAt(nc++, _m4); }
      if (a.chip) { const hgt = g.chipN * 0.016; _q4.identity(); _v4.set(a.chip[0], fy + hgt / 2, a.chip[1]); _s4.set(1, hgt, 1); _m4.compose(_v4, _q4, _s4); C5.chips.setMatrixAt(nk, _m4); C5.chips.setColorAt(nk, _c5.set(C5_CHIP[g.k % C5_CHIP.length])); nk++; }
    }
  }
  C5.hats.count = nh; C5.brims.count = nh;
  for (const [B, m] of [[C5, at[0]], [C5.lo, at[1]]]) for (const k of ['body', 'smile', 'pelvis', 'eyes', 'pups', 'thigh', 'shin', 'shoe', 'upper', 'fore', 'hand']) { const x = B[k], one = k === 'body' || k === 'smile' || k === 'pelvis'; x.count = m * (one ? 1 : 2); x.visible = m > 0; }
  C5.cards.count = nc; C5.chips.count = nk;
  for (const m of [C5.hats, C5.brims, C5.cards, C5.chips]) m.visible = m.count > 0;
  pack6send(C5);
  // name tags only on the few guests nearest you (tag pictures are cached by name, so walking past people doesn't redraw them)
  if (me && roam) {
    if (t - (C5.tagT || 0) < 120) return; C5.tagT = t;   // re-sorting the crowd every frame is wasted work; 8 times a second is plenty
    const near = C5.list.map(g => [g, Math.abs((g.h || 0) - meY) < 2 ? Math.hypot(g.x - mePos.x, g.z - mePos.z) : 99]).filter(x => x[1] > 2.6 && x[1] < 9 && Math.hypot(x[0].x - cam.position.x, x[0].z - cam.position.z) > 4.5).sort((a, b) => a[1] - b[1]).slice(0, C5.tags.length);
    C5.tags.forEach((tg, k) => { const e = near[k]; if (!e) { tg.sp.visible = false; tg.who = null; return; } const g = e[0]; if (tg.who !== g) { tg.sp.material.map = tag5Tex(g.name); tg.sp.material.needsUpdate = true; tg.who = g; } tg.sp.visible = true; tg.sp.position.set(g.x, g.y + (g.h || 0) + 2.25, g.z); });
  } else C5.tags.forEach(tg => { tg.sp.visible = false; });
  needs = true;
}

/* ---------------- the tree up close: presents you click right under it ---------------- */
let treeOn = false;
function treeFocus(on) {
  on = !!on && G5ON; if (on === treeOn) return; treeOn = on;
  for (const b of giftObjs) { const i = picks.indexOf(b); if (on && i < 0) picks.push(b); if (!on && i >= 0) picks.splice(i, 1); }
  needs = true;
}
/* ---------------- the bar: take a stool, order a drink ---------------- */
let barMine = null;
const barOut5 = (s, r) => { const a = Math.atan2(s.z - BAR5.z, s.x - BAR5.x); return [BAR5.x + Math.cos(a) * r, BAR5.z + Math.sin(a) * r]; };
// the nearest free stool to you that also has open floor behind it, for the camera and for stepping away
function barSeatFor() {
  let best = null, bd2 = 1e9; const p = mePos;
  for (const s of barSeats5) { if (s.open === undefined) s.open = [6.6, 8, 9.5, 11].every(r => { const [x, z] = barOut5(s, r), q = resolve(x, z, 0); return Math.hypot(q[0] - x, q[1] - z) < 0.3; }); const taken = C5 && C5.acts.some(a => a.seat === s && a.by && a.by !== 'me'); const d = Math.hypot(s.x - p.x, s.z - p.z) + (taken ? 100 : 0) + (s.open ? 0 : 30); if (d < bd2) { bd2 = d; best = s; } }
  return best;
}
function barSit5(st) {
  barMine = st; barTray6(st);
  // a guest on that stool gets up for you
  const nx = barSeats5[(barSeats5.indexOf(st) + 1) % barSeats5.length];   // the glasses stand in front of the next stool, so that one stays empty too
  if (C5) for (const a of C5.acts) if (a.seat === st || a.seat === nx) { if (a.by && a.by !== 'me') { a.by.wait = 0; a.by.act = null; } a.by = 'me'; }
}
function barLeave() {
  barTrayOff6(); if (!barMine) return; { const [x, z] = barOut5(barMine, BAR5.r + 2.3); lastStand = new THREE.Vector3(x, 0, z); roamYaw = Math.atan2(x - BAR5.x, z - BAR5.z); }   // step back from your stool, facing the bar
  if (C5) for (const a of C5.acts) if (a.seat && a.by === 'me') a.by = null; barMine = null;
}
// ---------- golden chips: three spinning gold chips hide around the casino each day; walk into one to pick it up ----------
// (24 hiding places; the server picks today's three and pays out, so this list only has to match TREASURE_N there)
const TREASURE5 = [
  [-46.5, 33.5, 0], [-27, 33, 0], [46.5, 33.5, 0], [44, 10.5, 0], [-46.5, 4.5, 0], [-26.5, 3.5, 0], [22.5, -28.5, 0], [-22.5, -28.5, 0],
  [0, -37.6, 0], [46.8, -37.8, 6], [-46.8, -37.8, 6], [0, -33.8, 6], [-35.3, 1.2, 6], [35.3, 1.2, 6], [47, -24, 6], [47, -12.5, 6],
  [47.2, 0.8, 6], [-47.2, -32.6, 6], [-47.2, 1, 6], [-38, -19, 6], [-24, 24, 0], [10, 33.2, 0], [24.5, -1, 0], [-0.5, -14.5, 0]
];
let tr5 = null;
// =====================================================================================================
// THE TURF CLUB: a giant window in the right-hand wall looking out on a floodlit horse racing track at dusk.
// Races run on a fixed clock (same race for everyone), the jumbotron over the pit shows the call live.
// =====================================================================================================
const WIN5 = { z0: 4.5, z1: 33.5 };                      // the window opening in the right wall
const TRACK5 = { cx: 94, cz: 19, R: 27, L: 42, w: 10 };  // stadium oval: two straights along z, bends at either end
const RACE5 = { MS: 120000, POST: 30000, N: 8, horses: null, st: null };
const HORSE_NAMES5 = ['Midnight Ace', 'Royal Flush', 'Lucky Seven', 'Golden Chip', 'High Roller', 'Velvet Rope', 'Wild Card', 'Neon Dancer', 'River Queen', 'Full House', 'Silver Dealer', 'Blue Felt', 'Jackpot Jo', 'Pocket Rockets', 'Desert Storm', 'Night Owl'];
const SILKS5 = ['#d63a3a', '#ffffff', '#2f6fe0', '#f2c230', '#2fae5a', '#1a1a1a', '#ff8a1c', '#c03fd0'];
// a point on the oval, d metres from the finish line, running counter-clockwise; also the heading
function trackAt5(d, lane) {
  const { cx, cz, R, L } = TRACK5, r = R + lane, P = 4 * L + 2 * Math.PI * r; d = ((d % P) + P) % P;
  // near straight (closest to the casino, x = cx - r) runs toward -z ... finish line at its middle
  if (d < L) return { x: cx - r, z: cz - d, h: Math.PI };
  d -= L; const a1 = Math.PI * r; if (d < a1) { const a = Math.PI + d / r; return { x: cx + Math.cos(a) * r, z: cz - L + Math.sin(a) * r, h: Math.PI + d / r }; }
  d -= a1; if (d < 2 * L) return { x: cx + r, z: cz - L + d, h: 0 };
  d -= 2 * L; if (d < a1) { const a = d / r; return { x: cx + Math.cos(a) * r, z: cz + L + Math.sin(a) * r, h: d / r }; }
  d -= a1; return { x: cx - r, z: cz + L - d, h: Math.PI };
}
// the race for a moment in time: who's in it, how far each has run, the finishing order
function race5(now) {
  const n = Math.floor(now / RACE5.MS), t = now - n * RACE5.MS;
  if (!RACE5.st || RACE5.st.n !== n) {
    const rnd = rng5(n * 7919 + 13), names = HORSE_NAMES5.slice(); for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
    const P = 4 * TRACK5.L + 2 * Math.PI * (TRACK5.R + 4.5);
    const H = names.slice(0, RACE5.N).map((name, i) => ({ name, no: i + 1, vb: 15.2 + rnd() * 1.6, A: 6 + rnd() * 10, w: 0.12 + rnd() * 0.14, ph: rnd() * 6.28, lane: 1.2 + i * 1.05 }));
    // finishing time for each horse (distance is monotonic: vb - A*w > 0)
    for (const h of H) { let tt = 0; while (tt < 60 && raceD5(h, tt) < P) tt += 0.02; h.fin = tt; }
    const order = H.slice().sort((a, b) => a.fin - b.fin);
    RACE5.st = { n, H, P, order, no: 1000 + (n % 9000) };
  }
  const st = RACE5.st, rt = (t - RACE5.POST) / 1000;
  return { st, t, phase: t < RACE5.POST ? 'post' : rt < st.order[st.order.length - 1].fin + 4 ? 'race' : 'done', rt };
}

// what the track and the jumbotron show: the casino's shared race (server, g.race via games-ui's FELT_RACE) when we have it,
// otherwise a local clock race so the window is never empty. Same shape either way.
function raceView5() {
  const now = Date.now(), FR = window.FELT_RACE, GM = window.FELT_GAMES;
  // the lobby counts as watching, so races keep running while anyone is in the casino (re-said every minute: reconnects drop the room)
  const NET = window.FELT_NET;
  if (NET && now - (RACE5.asked || 0) > 60000) { RACE5.asked = now;
    const got = st => { if (st && st.field) window.FELT_RACE = Object.assign({}, window.FELT_RACE, { st, off: st.now - Date.now() }); };
    if (!RACE5.on && NET.on) { RACE5.on = true; NET.on('g.race', got); }
    if (!FR) NET.call('g.race.state', {}).then(got).catch(() => {}); NET.call('g.race.watch', { on: true }).catch(() => {}); }
  if (FR && FR.st && GM && GM.raceAt) {
    const st = FR.st, t = now + (FR.off || 0), names = st.field.map(h => h.name), silks = st.field.map(h => h.silk), N = names.length, no = st.id;
    if (st.phase === 'bet' || ((st.phase === 'run') && t < st.t0)) return { ext: true, no, N, names, silks, odds: st.field.map(h => h.odds), phase: 'post', left: st.phase === 'bet' ? Math.max(0, Math.ceil((st.t0 + st.betMs - t) / 1000)) : 0, prog: st.phase === 'bet' ? Math.min(1, (t - st.t0) / st.betMs) : 1 };
    const ms = st.phase === 'run' ? t - st.t0 : st.ms + (t - st.t0) + 800, fr = st.field.map((h, i) => GM.raceAt(st.plan[i], Math.min(ms, st.ms)));
    const over = ms - st.ms, order = st.order || fr.map((f, i) => i).sort((a, b) => fr[b] - fr[a]);
    return { ext: true, no, N, names, silks, phase: st.phase === 'run' && over < 0 ? 'race' : 'done', fr, over: Math.max(0, over) / 1000, order, nextIn: st.phase === 'end' ? Math.max(0, Math.ceil((st.t0 + st.endMs - t) / 1000)) + 30 : null };
  }
  const L = race5(now), st = L.st, names = st.H.map(h => h.name), silks = SILKS5.slice(0, st.H.length);
  if (L.phase === 'post') return { no: st.no, N: st.H.length, names, silks, phase: 'post', left: Math.ceil((RACE5.POST - L.t) / 1000), prog: L.t / RACE5.POST };
  const fr = st.H.map(h => Math.min(1, raceD5(h, Math.max(0, Math.min(L.rt, h.fin))) / st.P)), last = st.order[st.order.length - 1].fin;
  return { no: st.no, N: st.H.length, names, silks, phase: L.phase === 'race' ? 'race' : 'done', fr, over: Math.max(0, L.rt - last), order: st.order.map(h => st.H.indexOf(h)), nextIn: Math.ceil((RACE5.MS - L.t + RACE5.POST) / 1000) };
}
function raceD5(h, s) { return h.vb * s + h.A * (Math.sin(h.w * s + h.ph) - Math.sin(h.ph)); }
// the dressing that makes the track read as a real racecourse from the window: a hedge and flower beds in the infield
// with the track's name, furlong poles, a starting gate that's wheeled away once the field breaks, the winner's circle,
// a tiered grandstand with lit boxes, and lights strung along the rail
function trackDecor5(out, bm) {
  const T5 = TRACK5, P = r => 4 * T5.L + 2 * Math.PI * (T5.R + r);
  // inner hedge just inside the rail
  { const pts = []; for (let d = 0; d <= P(-0.9) + 0.1; d += 2.5) { const p = trackAt5(d, -0.9); pts.push(new THREE.Vector3(p.x, 0, p.z)); }
    const curve = new THREE.CatmullRomCurve3(pts, true), n = 200, hg = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(hg, bm(0x1f4a24), n);
    for (let k = 0; k < n; k++) { const a = curve.getPointAt(k / n), b = curve.getPointAt(((k + 1) % n) / n); im.setMatrixAt(k, M4((a.x + b.x) / 2, 0.15, (a.z + b.z) / 2, 0, Math.atan2(b.x - a.x, b.z - a.z), 0, 0.8, 0.9, a.distanceTo(b) + 0.05)); }
    out.add(im); }
  // the infield garden: the track's name spelled out in flowers, facing the casino
  { const t = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#2a6030'; g.fillRect(0, 0, w, h); const r = rng5(4); for (let i = 0; i < 1600; i++) { g.fillStyle = ['#e94a6a', '#ffd24a', '#ffffff', '#c06cf0'][i % 4]; g.globalAlpha = 0.5; g.fillRect(r() * w, r() * h, 3, 3); } g.globalAlpha = 1;
      g.font = '900 150px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#1d4a22'; g.strokeText('FELT DOWNS', w / 2, h / 2 + 6); g.fillStyle = '#ffe9a8'; g.fillText('FELT DOWNS', w / 2, h / 2 + 6); });
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(36, 9), bm(0xffffff, { map: t })); bed.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); bed.position.set(T5.cx - T5.R + 6, -0.24, T5.cz); out.add(bed);
    // flower borders round the lake
    const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.24, 1), bm(0xffffff), 260), r = rng5(12), cols = [0xe94a6a, 0xffd24a, 0xffffff, 0xc06cf0];
    for (let k = 0; k < 260; k++) { const a = r() * Math.PI * 2, q = r() * 1.1; fl.setMatrixAt(k, M4(T5.cx + 3 + Math.cos(a) * (12.4 + q), -0.12, T5.cz + 4 + Math.sin(a) * (30.6 + q), 0, 0, 0, 1, 0.8, 1)); fl.setColorAt(k, new THREE.Color(cols[Math.floor(a * 5) % 4]).multiplyScalar(0.75 + r() * 0.35)); }
    out.add(fl);
    // a fountain in the lake
    const fT = canvasTex(256, 256, (g, w, h) => { const r = rng5(61); g.lineCap = 'round'; for (let i = 0; i < 150; i++) { const vx = (r() - 0.5) * 1.1, top = 0.55 + r() * 0.42; g.strokeStyle = `rgba(226,242,255,${0.10 + r() * 0.22})`; g.lineWidth = 1 + r() * 2; g.beginPath(); for (let k = 0; k <= 20; k++) { const q = k / 20; g.lineTo(w / 2 + vx * w * 0.42 * q, h - 4 * q * (1 - q) * top * h); } g.stroke(); }
      const gr = g.createRadialGradient(w / 2, h, 0, w / 2, h, h * 0.55); gr.addColorStop(0, 'rgba(230,244,255,0.5)'); gr.addColorStop(1, 'rgba(230,244,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fT, transparent: true, depthWrite: false, fog: false })); sp.scale.set(8, 7, 1); sp.position.set(T5.cx + 3, 3.2, T5.cz + 4); out.add(sp); }
  // furlong poles on the inner rail, striped like the real ones
  { const n = Math.floor(P(0) / 50), im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 6), bm(0xffffff), n), cap = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.35, 0.12), bm(0xd63a3a), n);
    for (let k = 0; k < n; k++) { const p = trackAt5(k * 50, -0.45); im.setMatrixAt(k, M4(p.x, 1, p.z)); cap.setMatrixAt(k, M4(p.x, 2.35, p.z, 0, p.h, 0)); cap.setColorAt(k, new THREE.Color(k % 2 ? 0x2f6fe0 : 0xd63a3a)); }
    out.add(im, cap); }
  // lights strung along the outer rail
  { const n = 160, im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 6, 4), bm(0xffe2a0, { toneMapped: false }), n);
    for (let k = 0; k < n; k++) { const p = trackAt5(k / n * P(T5.w + 0.2), T5.w + 0.2); im.setMatrixAt(k, M4(p.x, 0.9, p.z)); } out.add(im); }
  // starting gate: eight green stalls across the track at the start, pulled clear once the race is off
  { const gate = new THREE.Group(), gm = bm(0x1f6b3a), wm = bm(0xe8e2d0), st = trackAt5(-1.2, 0);
    for (let k = 0; k <= 8; k++) { const x = k * 1.25; const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.2, 1.6), gm); post.position.set(x, 1.3, 0); gate.add(post); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.5, 1.8), gm); top.position.set(5, 3.05, 0); gate.add(top);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.4, 1.82), wm); sign.position.set(5, 2.6, 0); gate.add(sign);
    for (const sx of [-0.6, 10.6]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 12), bm(0x222222)); wh.rotation.x = Math.PI / 2; wh.position.set(sx, 0.2, 0); gate.add(wh); }
    gate.position.set(st.x + 0.4, -0.35, st.z); out.add(gate);
    anim.push(() => { const V = raceView5(); const k = V.phase === 'post' ? 0 : V.phase === 'race' ? Math.min(1, Math.max(...V.fr) * 25) : 1; gate.position.x = st.x + 0.4 - k * 16; gate.visible = k < 1 && !(RACE6.on && V.phase === 'post'); }); }
  // winner's circle by the finish, right outside the window (all of it: the wall is at 48.6 and the outer rail at 56.8)
  { const fin = trackAt5(0, T5.w + 4), wx = fin.x - 0.35, ring = new THREE.Mesh(new THREE.RingGeometry(2.55, 2.8, 48), bm(0xf2ead6)); ring.rotation.x = -Math.PI / 2; ring.position.set(wx, -0.2, fin.z); out.add(ring);
    const gT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#347a3a'; g.fillRect(0, 0, w, h); const r = rng5(8); for (let i = 0; i < 5000; i++) { g.strokeStyle = ['#4f9a4a', '#23602b', '#66ad55'][i % 3]; g.globalAlpha = 0.5; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 3 - 1.5, y - 4); g.stroke(); } g.globalAlpha = 0.9; g.strokeStyle = '#ffe9a8'; g.lineWidth = 5; g.beginPath(); g.arc(w / 2, h / 2, 74, 0, 7); g.stroke(); g.fillStyle = '#ffe9a8'; g.font = '900 92px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(w / 2, h / 2); g.rotate(Math.PI / 2); g.fillText('1', 0, 6); });
    const grass = new THREE.Mesh(new THREE.CircleGeometry(2.55, 48), bm(0xffffff, { map: gT })); grass.rotation.x = -Math.PI / 2; grass.position.set(wx, -0.21, fin.z); out.add(grass);
    const bush = new THREE.Mesh(new THREE.TorusGeometry(3.02, 0.2, 8, 60), bm(0x2a5a2c)); bush.rotation.x = Math.PI / 2; bush.scale.z = 0.8; bush.position.set(wx, -0.16, fin.z); out.add(bush);
    const r = rng5(21), fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.075, 1), bm(0xffffff), 260), cs = [0xe94a6a, 0xffd24a, 0xfff4ea, 0xf07a9a]; for (let k = 0; k < 260; k++) { const a = r() * Math.PI * 2, q = r() * Math.PI; fl.setMatrixAt(k, M4(wx + Math.cos(a) * (3.02 + Math.cos(q) * 0.2), -0.14 + Math.sin(q) * 0.17, fin.z + Math.sin(a) * (3.02 + Math.cos(q) * 0.2))); fl.setColorAt(k, new THREE.Color(cs[Math.floor(a * 6) % 4]).multiplyScalar(0.75 + r() * 0.3)); } out.add(fl); }
  // the grandstand: stepped tiers of spectators, a lit club level and a cantilevered roof with lights underneath
  { const gx = T5.cx + T5.R + T5.w + 6, len = 2 * T5.L + 20, cT = canvasTex(1024, 128, (g, w, h) => { const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#5a4a58'); bg.addColorStop(1, '#241c2a'); g.fillStyle = bg; g.fillRect(0, 0, w, h); const r = rng5(31), cols = ['#e8d6c0', '#d63a3a', '#2f6fe0', '#f2c230', '#ffffff', '#2fae5a', '#c06cf0', '#ff8a4a'], skin = ['#e8c0a0', '#b98a62', '#8a5a3c', '#f0d0b4'];
      for (let row = 0; row < 2; row++) for (let x = 3 + row * 5; x < w; x += 11) if (r() < 0.9) { const y = 52 + row * 44 + r() * 8, c = cols[Math.floor(r() * cols.length)]; g.fillStyle = c; g.beginPath(); g.roundRect(x - 4.5, y - 16, 9, 40, 4); g.fill(); if (r() < 0.22) { g.lineWidth = 3; g.strokeStyle = c; g.beginPath(); g.moveTo(x - 3, y - 12); g.lineTo(x - 7, y - 32); g.moveTo(x + 3, y - 12); g.lineTo(x + 7, y - 32); g.stroke(); } g.fillStyle = skin[Math.floor(r() * 4)]; g.beginPath(); g.arc(x, y - 21, 4.4, 0, 7); g.fill(); if (r() < 0.3) { g.fillStyle = cols[Math.floor(r() * 5)]; g.fillRect(x - 5, y - 26, 10, 3); } } });
    cT.wrapS = THREE.RepeatWrapping; cT.repeat.set(5, 1);
    for (let k = 0; k < 9; k++) { const tier = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, len), [bm(0x3a3440), bm(0x3a3440), bm(0x4a4450), bm(0x3a3440), bm(0x3a3440), bm(0xffffff, { map: cT })]);
      // face -x toward the track: BoxGeometry material order is +x,-x,+y,-y,+z,-z; the crowd goes on -x (index 1)
      tier.material[1] = bm(0xffffff, { map: cT }); tier.material[5] = bm(0x3a3440);
      tier.position.set(gx + k * 1.6, 0.5 + k * 0.9, T5.cz); out.add(tier); }
    const clT = canvasTex(1024, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe6ae'); gr.addColorStop(0.6, '#f0b765'); gr.addColorStop(1, '#a86a30'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng5(44); for (let x = 8; x < w; x += 9 + r() * 22) { const q = 24 + r() * 10; g.fillStyle = 'rgba(52,28,20,0.85)'; g.beginPath(); g.roundRect(x - 4, h - q, 8, q, 3); g.fill(); g.beginPath(); g.arc(x, h - q - 4, 4, 0, 7); g.fill(); } for (let x = 0; x < w; x += 64) { g.fillStyle = '#2a1c14'; g.fillRect(x, 0, 4, h); } }); clT.wrapS = THREE.RepeatWrapping; clT.repeat.set(3, 1);
    const club = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.4, len), bm(0xffffff, { map: clT })); club.position.set(gx + 15, 10.8, T5.cz); out.add(club);
    const clubF = new THREE.Mesh(new THREE.BoxGeometry(2, 4, len + 2), bm(0x22202a)); clubF.position.set(gx + 16.3, 11, T5.cz); out.add(clubF);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(20, 0.5, len + 6), bm(0x1a1820)); roof.position.set(gx + 9, 15.5, T5.cz); roof.rotation.z = -0.08; out.add(roof);
    const rl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), bm(0xfff4d6, { toneMapped: false }), 30); for (let k = 0; k < 30; k++) rl.setMatrixAt(k, M4(gx + 1, 14.6, T5.cz - len / 2 + (k + 0.5) * len / 30)); out.add(rl);
    const fas = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.4, len + 6), bm(0xe8d6b0)); fas.position.set(gx - 0.8, 15.2, T5.cz); out.add(fas); }
}
// Watch from the rail: while a race is running, a button (or R) flies the camera trackside and follows the leaders
// like a TV broadcast, holds on the winner, then brings you back to the casino.
const RC5 = { on: false, el: null, end: 0, p: new THREE.Vector3(), l: new THREE.Vector3() };
function raceCamUI5() {
  if (RC5.el || typeof document === 'undefined') return;
  const b = document.createElement('button'); b.id = 'raceCamBtn'; b.type = 'button';
  b.style.cssText = 'position:fixed;left:50%;bottom:72px;transform:translateX(-50%);z-index:40;display:none;padding:10px 18px;border-radius:999px;border:1px solid #5fe6d6aa;background:#0a1a1ce6;color:#e8fffb;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 24px #0008;backdrop-filter:blur(6px)';
  b.addEventListener('click', () => raceCam5(!RC5.on)); document.body.appendChild(b); RC5.el = b;
  addEventListener('keydown', e => { if ((e.key === 'r' || e.key === 'R') && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) && (RC5.on || b.style.display !== 'none')) raceCam5(!RC5.on); });
}
function raceCam5(on) {
  if (on === RC5.on || !cam) return; RC5.on = on; RC5.end = 0;
  if (on) { if (roam) endRoam(); camAnim = null; camHeld = true; RC5.p.copy(cam.position); RC5.l.copy(lookNow); }
  else { camHeld = false; goHome(); }
}
function raceCamStep5(t) {
  const V = raceView5(), b = RC5.el, busy = !!bd || (typeof document !== 'undefined' && !!(document.querySelector('#cmodal .modal') || document.getElementById('cName')));
  if (b) { const byTrack = mePos.x > 28 || Math.hypot(mePos.x - 13.7, mePos.z - 28.7) < 8, show = RC5.on; void byTrack; void busy; b.style.display = show ? 'block' : 'none'; const txt = RC5.on ? 'Back to the casino  (R)' : V.phase === 'post' ? 'Watch the horses at the gate  (R)' : 'Watch the race from the rail  (R)'; if (b.textContent !== txt) b.textContent = txt; }
  if (!RC5.on) return;
  if (busy) { RC5.on = false; camHeld = false; return; }
  const P0 = 4 * TRACK5.L + 2 * Math.PI * (TRACK5.R + 4.5);
  let d;
  if (V.phase === 'race') { let lead = 0; V.fr.forEach((f, i) => { if (f > V.fr[lead]) lead = i; }); d = V.fr[lead] * P0; }
  else if (V.phase === 'done') { d = P0 + 4; if (!RC5.end) RC5.end = t + 6000; else if (t > RC5.end) { raceCam5(false); return; } }
  else d = -10;
  const cp = trackAt5(d + 4, 13), lp = trackAt5(d - 1, 4);
  RC5.p.lerp(new THREE.Vector3(cp.x, 2.4, cp.z), 0.08); RC5.l.lerp(new THREE.Vector3(lp.x, 1.2, lp.z), 0.14);
  cam.position.copy(RC5.p); lookNow.copy(RC5.l); cam.lookAt(lookNow); if (cam.fov !== 50) { cam.fov = 50; cam.updateProjectionMatrix(); }
}
function track5() {
  const W = WALL_X, CH = ceilH(), { brass } = mat5(), T5 = TRACK5;
  const bm = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c, fog: false }, o || {}));
  const out = new THREE.Group(); add(out); out.userData.track = true;
  // the sky: a dusk gradient with a city skyline and floodlight glow, wrapped round the far side
  const skyT = skyTex6(2048, 512, (g, w, h, P) => {
    const gr = g.createLinearGradient(0, 0, 0, h); [0, 0.45, 0.7, 0.86, 1].forEach((k, i) => gr.addColorStop(k, P.far[i])); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng5(77); g.fillStyle = '#ffffff'; for (let i = 0; i < 260; i++) { g.globalAlpha = (0.2 + r() * 0.7) * P.fs; g.fillRect(r() * w, r() * h * 0.4, 1.5, 1.5); } g.globalAlpha = 1;
    // distant hills and a city skyline with lit windows
    g.fillStyle = P.hill; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * 0.86 - Math.sin(x * 0.004) * 18 - Math.sin(x * 0.013) * 9); g.lineTo(w, h); g.fill();
    for (let x = 0; x < w;) { const bw = 14 + r() * 36, bh = 20 + r() * (r() < 0.15 ? 110 : 55); g.fillStyle = P.town; g.fillRect(x, h * 0.9 - bh, bw, bh + 40);
      g.fillStyle = '#ffd98a'; for (let yy = h * 0.9 - bh + 5; yy < h * 0.9; yy += 7) for (let xx = x + 3; xx < x + bw - 3; xx += 6) if (r() < P.win) { g.globalAlpha = 0.4 + r() * 0.6; g.fillRect(xx, yy, 2.5, 3); } g.globalAlpha = 1; x += bw + r() * 10; }
  });
  skyT.wrapS = THREE.RepeatWrapping;
  // only the half beyond the window: the full ring used to cut through the new floor by the front doors
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(175, 175, 150, 64, 1, true, -0.25, Math.PI + 0.5), bm(0xffffff, { map: skyT, side: THREE.BackSide, toneMapped: false }));
  skyT.repeat.set(1.16, 1); sky.position.set(T5.cx, 52, T5.cz); out.add(sky);
  // the other half, behind the casino: only there while the camera is out on the track, or the sky ends in a black hole
  { const g2 = new THREE.CylinderGeometry(175, 175, 150, 48, 1, true, Math.PI + 0.25, Math.PI - 0.5), uv = g2.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 + uv.getX(i) * 0.84 / 1.16);
    const s2 = new THREE.Mesh(g2, sky.material); s2.position.copy(sky.position); s2.visible = false; s2.userData.dyn = true; out.add(s2); anim.push(() => { s2.visible = RACE6.on && RACE6.phase !== 'post' || RC5.on; }); }
  // the ground: dark grass under the lights, the dirt track, the infield turf and a lake
  // grass drawn blade by blade over soft patches, so it never reads as one flat green
  const blades5 = (g, w, h, seed, n, cols) => { const r = rng5(seed); for (let i = 0; i < 46; i++) { const x = r() * w, y = r() * h, q = 20 + r() * 60; for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q), c = r() < 0.5 ? '0,0,0' : '150,200,90'; gr.addColorStop(0, `rgba(${c},0.10)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x + dx - q, y + dy - q, q * 2, q * 2); } }
    g.lineWidth = 1; for (let i = 0; i < n; i++) { g.strokeStyle = cols[i % cols.length]; g.globalAlpha = 0.25 + r() * 0.45; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 4 - 2, y - 3 - r() * 5); g.stroke(); } g.globalAlpha = 1; };
  const grassT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#254a26'; g.fillRect(0, 0, w, h); blades5(g, w, h, 5, 9000, ['#3b6a34', '#1c3c1e', '#4d7f3c', '#2a5229']); });
  grassT.wrapS = grassT.wrapT = THREE.RepeatWrapping; grassT.repeat.set(40, 40);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), bm(0xffffff, { map: grassT })); ground.rotation.x = -Math.PI / 2; ground.position.set(W + 200, -0.4, T5.cz); out.add(ground);
  const stadium = (r, y, mat, seg) => { const s = new THREE.Shape(); s.moveTo(T5.cx - r, T5.cz - T5.L); s.absarc(T5.cx, T5.cz - T5.L, r, Math.PI, 2 * Math.PI, false); s.lineTo(T5.cx + r, T5.cz + T5.L); s.absarc(T5.cx, T5.cz + T5.L, r, 0, Math.PI, false); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, seg || 40), mat); m.rotation.x = Math.PI / 2; m.position.y = y; m.scale.z = -1; out.add(m); return m; };
  // ShapeGeometry lies in x/y; rotating +90° about x maps y -> z (and flips facing, so scale.z = -1 turns it back up)
  // raked dirt: soft damp and dry patches, faint harrow lines down the straights, crumbs and hoof marks
  const dirtT = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#80604a'; g.fillRect(0, 0, w, h); const r = rng5(9);
    for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h, q = 40 + r() * 130, c = r() < 0.5 ? '40,24,16' : '214,178,140'; for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q); gr.addColorStop(0, `rgba(${c},0.12)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x + dx - q, y + dy - q, q * 2, q * 2); } }
    for (let x = 0; x < w; x += 11) { g.strokeStyle = r() < 0.5 ? '#5a4030' : '#a8866a'; g.globalAlpha = 0.10 + r() * 0.10; g.lineWidth = 1.5 + r() * 2; g.beginPath(); for (let y = 0; y <= h; y += 32) g.lineTo(x + Math.sin(y / h * Math.PI * 2 * (1 + (x % 3))) * 3, y); g.stroke(); }
    for (let i = 0; i < 42000; i++) { g.globalAlpha = 0.25 + r() * 0.4; g.fillStyle = r() < 0.5 ? '#a3836a' : '#523a2b'; const q = 1 + r() * 2.4; g.fillRect(r() * w, r() * h, q, q); }
    for (let i = 0; i < 700; i++) { const x = r() * w, y = r() * h, a = (r() < 0.5 ? 0 : Math.PI) + r() * 0.8 - 0.4 + Math.PI / 2; g.globalAlpha = 0.4; g.strokeStyle = '#3c281c'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 6, a + 0.7, a + Math.PI * 2 - 0.7); g.stroke(); } g.globalAlpha = 1; });
  dirtT.wrapS = dirtT.wrapT = THREE.RepeatWrapping; dirtT.repeat.set(0.08, 0.08);
  dirtT.anisotropy = 8; const dirt5 = stadium(T5.R + T5.w, -0.35, bm(0xffffff, { map: dirtT, side: THREE.DoubleSide }), 48);
  // the infield, mown in wide stripes
  const turfT = canvasTex(1024, 1024, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#3f8440' : '#2f6c34'; g.fillRect(0, i * h / 4, w, h / 4); } blades5(g, w, h, 6, 16000, ['#5a9a4c', '#255728', '#6fae58', '#35702f']); });
  turfT.wrapS = turfT.wrapT = THREE.RepeatWrapping; turfT.repeat.set(0.05, 0.05);
  turfT.anisotropy = grassT.anisotropy = 8; const turf5 = stadium(T5.R, -0.3, bm(0xffffff, { map: turfT, side: THREE.DoubleSide }), 48);
  const lakeT = canvasTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#16305a'); gr.addColorStop(0.55, '#4a3f78'); gr.addColorStop(0.85, '#b8627a'); gr.addColorStop(1, '#e8a05e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = rng5(62);   // dusk in the water, broken up by ripples, with the stand's lights running across it
      for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h; g.fillStyle = r() < 0.6 ? 'rgba(12,22,52,0.22)' : 'rgba(255,214,170,0.16)'; g.fillRect(x, y, 1.5 + r() * 2, 6 + r() * 22); } for (let i = 0; i < 16; i++) { const y = (i + 0.5) * h / 16; for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(255,232,180,${0.10 + r() * 0.3})`; g.fillRect(w * 0.35 + r() * w * 0.6, y + (r() - 0.5) * 7, 2 + r() * 6, 1.6); } } });
  const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 56), bm(0xffffff, { map: lakeT, side: THREE.DoubleSide })); lake.rotation.x = -Math.PI / 2; lake.scale.set(12, 30, 1); lake.position.set(T5.cx + 3, -0.27, T5.cz + 4); out.add(lake);
  // floodlight falling on all of it: bright down the home straight and under the towers, dusk everywhere else
  { const X0 = 46, X1 = 166, Z0 = T5.cz - 90, Z1 = T5.cz + 90, lt = canvasTex(256, 384, (g, w, h) => { g.fillStyle = '#4e4c62'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; const px = x => (x - X0) / (X1 - X0) * w, pz = z => (z - Z0) / (Z1 - Z0) * h, k = w / (X1 - X0);
      const pool = (x, z, r, a, sx) => { g.save(); g.translate(px(x), pz(z)); g.scale(sx || 1, 1); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * k); gr.addColorStop(0, `rgba(255,232,190,${a})`); gr.addColorStop(0.5, `rgba(255,226,180,${a * 0.45})`); gr.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = gr; g.fillRect(-r * k, -r * k, r * k * 2, r * k * 2); g.restore(); };
      for (const dz of [-40, -14, 12, 38]) pool(T5.cx - T5.R - T5.w / 2, T5.cz + dz, 24, 0.5, 0.75); pool(T5.cx - T5.R - 9, trackAt5(0, 0).z, 13, 0.42); for (const dz of [-34, 0, 34]) pool(T5.cx + T5.R + 4, T5.cz + dz, 26, 0.42, 0.8);
      for (const sz of [-1, 1]) pool(T5.cx, T5.cz + sz * (T5.L + 24), 34, 0.42); pool(T5.cx - 10, T5.cz, 26, 0.22); });
    lt.colorSpace = THREE.NoColorSpace; lt.wrapS = lt.wrapT = THREE.ClampToEdgeWrapping; lt.channel = 1; lt.flipY = false; lt.needsUpdate = true; const v = new THREE.Vector3(); out.updateMatrixWorld(true);
    for (const m of [ground, dirt5, turf5]) { const p = m.geometry.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrix); u[i * 2] = (v.x - X0) / (X1 - X0); u[i * 2 + 1] = (v.z - Z0) / (Z1 - Z0); } m.geometry.setAttribute('uv1', new THREE.BufferAttribute(u, 2)); m.material.lightMap = lt; m.material.lightMapIntensity = Math.PI * 1.75; m.userData.dyn = true; } }
  // white running rails on both sides of the dirt, and the finish post
  const railM = bm(0xf4f1ea);
  const railPts = (r) => { const pts = []; const P = 4 * T5.L + 2 * Math.PI * r; for (let d = 0; d <= P + 0.1; d += 3) { const p = trackAt5(d, r - T5.R); pts.push(new THREE.Vector3(p.x, 0.75, p.z)); } return pts; };
  for (const r of [T5.R - 0.2, T5.R + T5.w + 0.2]) {
    const curve = new THREE.CatmullRomCurve3(railPts(r), true); out.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 220, 0.07, 5, true), railM));
    const posts = curve.getSpacedPoints(110); const pg = new THREE.CylinderGeometry(0.05, 0.05, 1.1, 5); const im = new THREE.InstancedMesh(pg, railM, posts.length);
    posts.forEach((p, i) => im.setMatrixAt(i, M4(p.x, 0.2, p.z))); out.add(im);
  }
  const fin = trackAt5(0, 0); { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4, 8), bm(0xffffff)); post.position.set(fin.x - 0.6, 1.6, fin.z); out.add(post);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 24), bm(0xd63a3a)); disc.rotation.z = Math.PI / 2; disc.position.set(fin.x - 0.6, 3.7, fin.z); out.add(disc); }
  // floodlight towers with glowing lamp banks, and a big glow under each
  const lampM = bm(0xfff4d6, { toneMapped: false }), glowT = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); for (const [q, a] of [[0, 0.75], [0.12, 0.42], [0.28, 0.17], [0.5, 0.055], [0.75, 0.014], [1, 0]]) gr.addColorStop(q, `rgba(255,232,196,${a})`); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  for (const [x, z] of [[T5.cx - T5.R - T5.w - 6, T5.cz - T5.L - 20], [T5.cx - T5.R - T5.w - 6, T5.cz + T5.L + 20], [T5.cx + 26, T5.cz - T5.L - 42], [T5.cx + 26, T5.cz + T5.L + 42]]   /* the far two stand outside the camera's path round the bends */) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 30, 6), bm(0x3a3a44)); m.position.set(x, 15, z); out.add(m);
    const bank = new THREE.Mesh(new THREE.BoxGeometry(4, 2.2, 4), lampM); bank.position.set(x, 31, z); out.add(bank);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); glow.scale.set(34, 34, 1); glow.position.set(x, 31, z); out.add(glow);
  }
  // trees around the far edge
  if (!lite) { const tg = new THREE.ConeGeometry(2.4, 7, 6), r = rng5(33), pts = []; for (let i = 0; i < 70; i++) { const a = -Math.PI / 2 + r() * Math.PI, d = 120 + r() * 30; pts.push([70 + Math.cos(a) * d, T5.cz + Math.sin(a) * d]); }
    const im = new THREE.InstancedMesh(tg, bm(0x10251a), pts.length); pts.forEach(([x, z], i) => im.setMatrixAt(i, M4(x, 3, z, 0, 0, 0, 1, 0.8 + r() * 0.6, 1))); out.add(im); }
  // the tote board in the infield faces the casino: it shows the same race call as the jumbotron
  const tote = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false })); tote.position.set(T5.cx - 12, 6, T5.cz); tote.rotation.y = -Math.PI / 2; out.add(tote);
  const toteF = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.6, 16.6), bm(0x14121a)); toteF.position.set(T5.cx - 11.6, 6, T5.cz); out.add(toteF);
  const toteLeg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3, 0.5), bm(0x14121a)); toteLeg.position.set(T5.cx - 11.6, 1, T5.cz); out.add(toteLeg);
  RACE5.tote = tote;
  raceCamUI5(); RC5.on = false; anim.push(raceCamStep5);
  trackDecor5(out, bm);
  raceHorses6(out);   // src/race6.js
}
// the right wall with the window cut in: solid pieces either side, a sill and a header, glass with brass mullions
function turfWall5() {
  const W = WALL_X, CH = ceilH(), { brass } = mat5(), Z0 = WALL_Z, Z1 = FRONT_Z + 0.6;
  const wallM = new THREE.MeshStandardMaterial({ color: 0xa9a69f, roughness: 0.6 }), fl6 = (len, off, v0, v1) => { const t = wallTex6().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(len / 12, v1 ? v1 - v0 : 1); t.offset.set((off || 0) / 12, v0 || 0); const nm = (GFX5.aux.get(wallTex6()) || {}).normal, n6 = nm && nm.clone(); if (n6) { n6.needsUpdate = true; n6.repeat.copy(t.repeat); n6.offset.copy(t.offset); } return new THREE.MeshStandardMaterial(Object.assign({ map: t, color: lite ? 0xc4bfb4 : 0xf2ece0, roughness: 0.6, emissive: 0xffe6c0, emissiveIntensity: lite ? 0.16 : 0.24, emissiveMap: t }, n6 ? { normalMap: n6, normalScale: new THREE.Vector2(0.8, 0.8) } : {})); };
  const box = (x, y, z, lx, ly, lz, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(lx, ly, lz), m || wallM); b.position.set(x, y, z); add(b); return b; };
  box(W + 0.3, CH / 2, (Z0 + WIN5.z0) / 2, 0.6, CH, WIN5.z0 - Z0 + 0.6, fl6(WIN5.z0 - Z0));
  if (G5ON && FRONT_Z > 80) srWall6(WIN5.z1, Z1 + 0.3, box, fl6, CH); else box(W + 0.3, CH / 2, (WIN5.z1 + Z1) / 2, 0.6, CH, Z1 - WIN5.z1 + 0.6, fl6(Z1 - WIN5.z1));
  const zl = WIN5.z1 - WIN5.z0, zc = (WIN5.z0 + WIN5.z1) / 2;
  box(W + 0.3, 0.25, zc, 0.6, 0.5, zl);                                   // sill
  box(W + 0.3, CH - 0.45, zc, 0.6, 0.9, zl);                              // header
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(zl, CH - 1.4), new THREE.MeshPhysicalMaterial({ color: 0xbfd6e8, transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0, depthWrite: false, side: THREE.DoubleSide }));
  glass.position.set(W + 0.25, 0.5 + (CH - 1.4) / 2, zc); glass.rotation.y = -Math.PI / 2; glass.renderOrder = 2; add(glass);
  for (let z = WIN5.z0; z <= WIN5.z1 + 0.01; z += zl / 8) inst('win5mul', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(W + 0.12, CH / 2, z, 0, 0, 0, 0.16, CH, 0.16), { noShadow: true });
  for (const y of [UP5 - 0.3, CH - 0.95]) inst('win5mul', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(W + 0.12, y, zc, 0, 0, 0, 0.16, 0.16, zl), { noShadow: true });
  solids.push({ x: W - 0.1, z: zc, rx: 0.3, rz: zl / 2, lvl: 'all' });
  // a lit sign over the window, inside
  const s = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.6), new THREE.MeshBasicMaterial({ map: signTex('THE TURF CLUB', '#e9c98a', 'Live racing · bet at the Race Book'), transparent: true, toneMapped: false }));
  s.position.set(W - 0.2, CH - 2.2, zc); s.rotation.y = -Math.PI / 2; add(s);
}
// the VIP overlook: a balcony along the window above the track lounge, sofas facing the races, a private bar
function vipOverlook5() {
  const { brass } = mat5(), Y = UP5;
  const fab = new THREE.MeshStandardMaterial({ color: 0x2a0f18, roughness: 0.8 });
  const VIP_SEATS = [];
  for (const z of [7.5, 13, 18.5]) VIP_SEATS.push(...sofa5(null, 43.6, Y, z, Math.PI / 2, fab, 3.4));
  for (const z of [10.25, 15.75]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 28), new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: 0.2, metalness: 0.3 })); t.position.set(45.4, Y + 0.45, z); add(t);
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.42, 10), brass); lg.position.set(45.4, Y + 0.21, z); add(lg); solids.push({ x: 45.4, z, rx: 0.6, rz: 0.6, lvl: 1 }); }
  // the VIP bar at the far end, its back to the front wall
  const bar = new THREE.Mesh(new RoundedBoxGeometry(7, 1.1, 0.9, 3, 0.1), new THREE.MeshStandardMaterial({ color: 0x1a0d08, roughness: 0.35, metalness: 0.2 })); bar.position.set(42.5, Y + 0.55, 25.2); add(bar);
  const top = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 1.05), brass); top.position.set(42.5, Y + 1.13, 25.2); add(top);
  solids.push({ x: 42.5, z: 25.2, rx: 3.6, rz: 0.55, lvl: 1 });
  const shelfM = mat5().glow; inst('vipShelf', () => new THREE.BoxGeometry(1, 1, 1), shelfM, M4(42.5, Y + 2.2, 27.8, 0, 0, 0, 6.5, 0.04, 0.3), { noShadow: true });
  for (let k = 0; k < 18; k++) inst('vipBottle', () => new THREE.CylinderGeometry(0.05, 0.06, 0.34, 8), new THREE.MeshStandardMaterial({ color: [0x2f6b34, 0x6a2a1a, 0xd9b36a][k % 3], roughness: 0.15, metalness: 0.2 }), M4(39.6 + k * 0.34, Y + 2.4, 27.8), { noShadow: true });
  for (const z of [7.5, 13, 18.5, 24]) pendant5(41.5, ceilH(), z, ceilH() - Y - 3.2);
  // gold-roped entrance and a sign as you come round from the chill rooms
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.2), new THREE.MeshBasicMaterial({ map: signTex('VIP OVERLOOK', '#e9c98a', 'Watch the races'), transparent: true, toneMapped: false })); sg.position.set(35.5, Y + 3.1, 2.4); add(sg);
  const rugT = carpet5('#2a0f18', '#c8a062', '#4a1a28'); const rug = new THREE.Mesh(new THREE.PlaneGeometry(10, 22), repMat(rugT, 10, 22, 3)); rug.rotation.x = -Math.PI / 2; rug.position.set(42.5, Y + 0.03, 15); add(rug);
  for (const s of VIP_SEATS) CHILL_SEATS5.push(s);
}
// ---------- the jumbotron: a four-sided stadium screen hung over the pit, cycling who's hot, top players, what's on and the race ----------
const J5 = { faces: [], leaders: [], k: 0, at: 0 };
// ---------- the stadium jumbotron: a big four-sided screen hung over the middle of the floor. Two long main screens
// (each shows two panels side by side), two end screens, LED ribbons above and below, rows of lights round the rims ----------
function jumbo5(x, z) {
  const { brass } = mat5(), CH = ceilH(), H = 4.6, PW = H * 1024 / 560, WX = PW * 2 + 0.5, WZ = PW + 0.3, y = CH - 1.6 - H / 2;
  const g = new THREE.Group(); g.position.set(x, y, z); add(g);
  const dark = new THREE.MeshStandardMaterial({ color: 0x0b0b10, roughness: 0.45, metalness: 0.5 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(WX, H + 0.5, WZ, 3, 0.12), dark); g.add(body);
  // a chamfered crown on top and a tapered skirt underneath, like an arena scoreboard
  const crown = new THREE.Mesh(new THREE.BoxGeometry(WX - 1.2, 0.6, WZ - 1.2), dark); crown.position.y = H / 2 + 0.55; g.add(crown);
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(WX - 2.2, 0.5, WZ - 2.2), dark); skirt.position.y = -H / 2 - 0.5; g.add(skirt);
  for (const dy of [H / 2 + 0.27, -H / 2 - 0.27]) { const b = new THREE.Mesh(new THREE.BoxGeometry(WX + 0.14, 0.1, WZ + 0.14), brass); b.position.y = dy; g.add(b); }
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, CH - y - H / 2, 6), brass); rod.position.set(dx * (WX / 2 - 1), (CH - y + H / 2) / 2, dz * (WZ / 2 - 1)); g.add(rod); }
  mergeStatic(g);
  // rows of small lights along the top and bottom of every face (one instanced mesh)
  { const pts = []; const per = (w, d, yy) => { for (let k = -w / 2 + 0.25; k <= w / 2 - 0.25; k += 0.5) { pts.push([x + k, y + yy, z + d / 2 + 0.03], [x + k, y + yy, z - d / 2 - 0.03]); } for (let k = -d / 2 + 0.25; k <= d / 2 - 0.25; k += 0.5) { pts.push([x + w / 2 + 0.03, y + yy, z + k], [x - w / 2 - 0.03, y + yy, z + k]); } };
    per(WX, WZ, H / 2 + 0.14); per(WX, WZ, -H / 2 - 0.14);
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe2a0, toneMapped: false }), pts.length), m4 = new THREE.Matrix4();
    pts.forEach((q, k) => { m4.makeTranslation(q[0], q[1], q[2]); im.setMatrixAt(k, m4); }); add(im); }
  J5.faces = [];
  for (let i = 0; i < 4; i++) {
    const wide = i % 2 === 0, c = document.createElement('canvas'); c.width = wide ? 2048 : 1024; c.height = 560; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const a = i * Math.PI / 2, half = wide ? WZ / 2 : WX / 2, m = new THREE.Mesh(new THREE.PlaneGeometry(wide ? WX - 0.3 : WZ - 0.3, H), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    m.position.set(x + Math.sin(a) * (half + 0.02), y, z + Math.cos(a) * (half + 0.02)); m.rotation.y = a; add(m);
    J5.faces.push({ c, t, wide, i });
  }
  J5.off = document.createElement('canvas'); J5.off.width = 1024; J5.off.height = 560;
  marquee5(x, z, y - H / 2 - 1.25, WX - 2.2, 0.8, WZ - 2.2);
  J5.k = 0; J5.at = 0; jumboDraw5();
  anim.push(tt => { const R = raceView5(); if (tt - J5.at > (R.phase === 'race' ? 400 : 10000)) { if (tt - J5.rot > 12000 || !J5.rot) { J5.k++; J5.rot = tt; } J5.at = tt; jumboDraw5(); } });
}
const J5_PANELS = ['race', 'hot', 'top', 'tables', 'now'];
function jumboDraw5() {
  const R = raceView5(), P = J5_PANELS, n = P.length, live = R.phase === 'race';
  J5.faces.forEach((f, i) => {
    if (f.wide) {
      // left: the race while it runs (or the next panel in turn), right: something else that's going on
      const a = live ? 'race' : P[(J5.k + i) % n]; let b = P[(J5.k + i + 2) % n]; if (b === a) b = P[(J5.k + i + 3) % n];
      const g = f.c.getContext('2d');
      jumboPanel5(J5.off, a, R); g.drawImage(J5.off, 0, 0);
      jumboPanel5(J5.off, b, R); g.drawImage(J5.off, 1024, 0);
      g.fillStyle = '#e9c98a'; g.fillRect(1022, 0, 4, 560);
    } else jumboPanel5(f.c, live ? 'race' : P[(J5.k + i + 1) % n], R);
    f.t.needsUpdate = true;
  });
  if (RACE5.tote) { if (!RACE5.toteC) { RACE5.toteC = document.createElement('canvas'); RACE5.toteC.width = 1024; RACE5.toteC.height = 448; RACE5.toteT = new THREE.CanvasTexture(RACE5.toteC); RACE5.toteT.colorSpace = THREE.SRGBColorSpace; RACE5.tote.material.map = RACE5.toteT; RACE5.tote.material.needsUpdate = true; }
    jumboPanel5(RACE5.toteC, 'race', R); RACE5.toteT.needsUpdate = true; }
  needs = true;
}
function jumboPanel5(c, kind, R) {
  const g = c.getContext('2d'), W = c.width, H = c.height, gold = '#e9c98a', fmtN = n => Number(n || 0).toLocaleString('en-US');
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0d1326'); bg.addColorStop(1, '#05070d'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.textBaseline = 'middle';
  const head = (t, col) => { g.fillStyle = col || gold; g.fillRect(0, 0, W, 92); g.fillStyle = '#0a0a10'; g.font = '900 60px Inter, Arial'; g.textAlign = 'left'; g.fillText(t, 36, 50); };
  const row = (y, a, b, c2, hl) => { if (hl) { g.fillStyle = '#ffffff10'; g.fillRect(24, y - 34, W - 48, 68); } g.textAlign = 'left'; g.font = '800 44px Inter, Arial'; g.fillStyle = '#f4efe6'; g.fillText(a, 44, y);
    g.textAlign = 'right'; g.font = '800 44px Inter, Arial'; g.fillStyle = c2 || '#3ddc84'; g.fillText(b, W - 44, y); };
  if (kind === 'race') {
    const V = R; head('LIVE FROM THE TRACK', '#5fe6d6');
    g.textAlign = 'right'; g.fillStyle = '#0a0a10'; g.font = '800 40px Inter, Arial'; g.fillText('RACE ' + V.no, W - 36, 50);
    const chip = (i, x, y, s2) => { g.fillStyle = V.silks[i]; g.fillRect(x, y - s2 / 2, s2, s2); g.fillStyle = '#ffffff'; g.font = '900 ' + Math.round(s2 * 0.62) + 'px Inter'; g.textAlign = 'center'; g.strokeStyle = '#0008'; g.lineWidth = 4; g.strokeText(i + 1, x + s2 / 2, y + 2); g.fillText(i + 1, x + s2 / 2, y + 2); };
    if (V.phase === 'post') { g.textAlign = 'center'; g.fillStyle = '#ffd66b'; g.font = '900 60px Inter, Arial'; g.fillText(V.left ? 'BETS CLOSE IN 0:' + String(V.left).padStart(2, '0') : 'BETTING OPEN', W / 2, 146);
      V.names.forEach((nm, i) => { const col = i < Math.ceil(V.N / 2) ? 0 : 1, y = 222 + (i % Math.ceil(V.N / 2)) * 76, x0 = 40 + col * W / 2; chip(i, x0, y, 52);
        g.textAlign = 'left'; g.fillStyle = '#f4efe6'; g.font = '700 34px Inter, Arial'; g.fillText(nm, x0 + 68, y); if (V.odds) { g.textAlign = 'right'; g.fillStyle = '#3ddc84'; g.fillText(V.odds[i] + 'x', x0 + W / 2 - 60, y); } });
      g.textAlign = 'center'; g.fillStyle = '#8f98a8'; g.font = '600 28px Inter, Arial'; g.fillText(V.ext ? 'Bet at the Race Book · watch from the Turf Club window' : 'Watch from the Turf Club window', W / 2, H - 32); return; }
    if (V.phase === 'done') { const w = V.order[0]; g.textAlign = 'center'; g.fillStyle = '#ffd66b'; g.font = '900 66px Inter, Arial'; g.fillText('WINNER: ' + V.names[w].toUpperCase(), W / 2, 156);
      V.order.slice(0, 3).forEach((i, k) => { const y = 250 + k * 86; if (!k) { g.fillStyle = '#ffffff10'; g.fillRect(24, y - 34, W - 48, 68); } chip(i, 44, y, 50); g.textAlign = 'left'; g.fillStyle = k ? '#cfc8b8' : '#ffd66b'; g.font = '800 44px Inter, Arial'; g.fillText((k + 1) + '.  ' + V.names[i], 112, y); });
      return; }
    g.textAlign = 'center'; g.fillStyle = '#ffd66b'; g.font = '900 48px Inter, Arial'; g.fillText("AND THEY'RE OFF!", W / 2, 140);
    const ord = V.fr.map((f, i) => i).sort((a, b) => V.fr[b] - V.fr[a]);
    ord.slice(0, 6).forEach((i, k) => { const y = 205 + k * 60; chip(i, 40, y, 44); g.textAlign = 'left'; g.fillStyle = '#f4efe6'; g.font = '800 36px Inter, Arial'; g.fillText((k + 1) + '.  ' + V.names[i], 100, y);
      g.fillStyle = '#ffffff18'; g.fillRect(W * 0.6, y - 9, W * 0.36, 18); g.fillStyle = V.silks[i]; g.fillRect(W * 0.6, y - 9, W * 0.36 * Math.min(1, V.fr[i]), 18); });
    return;
  }
  if (kind === 'hot') {
    head("WHO'S HOT", '#ff6a5a');
    const LS = window.FELT_LIVE && window.FELT_LIVE.state, hot = LS && LS.hot;
    let y = 150; if (hot && hot.name) { g.textAlign = 'center'; g.fillStyle = '#ffd66b'; g.font = '900 54px Inter, Arial'; g.fillText('HOT SEAT: ' + String(hot.name).toUpperCase(), W / 2, y); y += 80; }
    const wins = (mq5 && mq5.wins) || [];
    if (!wins.length) { g.textAlign = 'center'; g.fillStyle = '#cfc8b8'; g.font = '700 40px Inter, Arial'; g.fillText('Hit a big one and your name goes up here', W / 2, y + 60); return; }
    wins.slice(0, hot && hot.name ? 4 : 5).forEach((w, i) => row(y + i * 74, w.name + '  ·  ' + (MQ5_NAMES[w.game] || w.game), '+' + fmtN(w.win), '#3ddc84', !i)); return;
  }
  if (kind === 'top') {
    head('TOP PLAYERS'); const L = J5.leaders.slice(0, 6);
    if (!L.length) { g.textAlign = 'center'; g.fillStyle = '#cfc8b8'; g.font = '700 40px Inter, Arial'; g.fillText('Play a hand to get on the board', W / 2, H / 2); return; }
    L.forEach((r, i) => row(140 + i * 70, (i + 1) + '.  ' + String(r.name || '').slice(0, 16), fmtN(r.total), i === 0 ? '#ffd66b' : gold, !i)); return;
  }
  if (kind === 'tables') {
    head('LIVE TABLES', '#3ddc84');
    const GN = { poker: "Hold'em", blackjack: 'Blackjack', ib: 'In-Between' };
    const T5 = ((typeof liveData !== 'undefined' && liveData && liveData.tables) || []).filter(t => t.comp && (t.people || []).length).sort((p, q) => q.people.length - p.people.length);
    if (!T5.length) { g.textAlign = 'center'; g.fillStyle = '#cfc8b8'; g.font = '700 40px Inter, Arial'; g.fillText('Tables are open. Grab a seat!', W / 2, H / 2); return; }
    T5.slice(0, 6).forEach((t, i) => { const o = picks.find(q => q.userData.kind === 'table' && q.userData.code === t.code), num = o && o.userData.num;
      row(140 + i * 70, (num ? 'Table ' + num + '  ·  ' : '') + (t.pv === 'omaha' ? 'Omaha' : t.pv ? 'Tournament' : GN[t.game] || t.game) + (t.label ? '  ' + t.label : ''), t.people.length + (t.people.length === 1 ? ' player' : ' players'), '#3ddc84', !i); });
    return;
  }
  // what's happening right now
  head("WHAT'S ON", '#b38cff');
  const items = [];
  try { if (typeof LUCKY !== 'undefined' && LUCKY.on && Date.now() < LUCKY.endAt) items.push(['LUCKY 10 is ON', Math.max(1, Math.ceil((LUCKY.endAt - Date.now()) / 60000)) + ' min left', '#ffd66b']); else if (typeof LUCKY !== 'undefined' && LUCKY.nextAt) items.push(['Next Lucky 10', 'in ' + Math.max(1, Math.ceil((LUCKY.nextAt - Date.now()) / 60000)) + ' min', '#cfc8b8']); } catch (e) {}
  const LS = window.FELT_LIVE && window.FELT_LIVE.state; if (LS && LS.goal) items.push([window.FELT_DEMO ? 'Weekly goal' : 'Community goal', fmtN(LS.goal.n) + ' / ' + fmtN(LS.goal.target), '#5fe6d6']);
  items.push(['Horse racing', R.phase === 'post' ? (R.left ? 'bets close in ' + R.left + 's' : 'betting open') : R.phase === 'race' ? 'running now' : 'next race soon', '#5fe6d6']);
  try { if (typeof CZ !== 'undefined' && CZ.online) items.push(['Players online', fmtN(CZ.online), '#3ddc84']); } catch (e) {}
  if (GT6.o) items.unshift(['Golden game', (GOLD6_NAME[GT6.game] || '') + (GT6.o.userData.num ? ' · table ' + GT6.o.userData.num : ''), '#ffd66b']);
  if (WK6.o) items.unshift(['Game of the week', window.FELT_GAMES.WEEKGAME.name[WK6.game] + ' · double XP', '#c79bff']);
  items.push(['Golden chips', '3 hidden today', '#ffd66b']);
  items.push(['High Limit', 'upstairs, left', gold]);
  items.slice(0, 6).forEach(([a, b, col], i) => row(140 + i * 70, a, b, col, false));
}
// ---------- the big-win marquee: a four-sided LED ticker hung over the pit, showing real big wins as they happen ----------
let mq5 = null;
const MQ5_NAMES = { slots: 'Slots', roulette: 'Roulette', wheel: 'Grand Wheel', poker: "Hold'em", blackjack: 'Blackjack' };
function marquee5(x, z, y, W, H, D) {
  const { brass } = mat5(), CH = ceilH(); W = W || 5.2; H = H || 1.05;
  if (D) return marqueeRect5(x, z, y, W, H, D);
  const c = document.createElement('canvas'); c.width = 2048; c.height = 104;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  // a square tube: four faces, one continuous strip wrapping round it so the text runs from face to face
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(W / Math.SQRT2, W / Math.SQRT2, H, 4, 1, true), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, side: THREE.FrontSide }));
  tube.rotation.y = Math.PI / 4; tube.position.set(x, y, z); add(tube);
  const g = new THREE.Group(); g.position.set(x, y, z); add(g);
  for (const dy of [-H / 2 - 0.07, H / 2 + 0.07]) { const ring = new THREE.Mesh(new THREE.CylinderGeometry(W / Math.SQRT2 + 0.06, W / Math.SQRT2 + 0.06, 0.14, 4, 1), brass); ring.rotation.y = Math.PI / 4; ring.position.y = dy; g.add(ring); }
  // open underneath: a dark lining inside, and a warm glow strip on the inner rim
  const lin = new THREE.Mesh(new THREE.CylinderGeometry(W / Math.SQRT2 - 0.02, W / Math.SQRT2 - 0.02, H + 0.2, 4, 1, true), new THREE.MeshBasicMaterial({ color: 0x050403, side: THREE.BackSide })); lin.rotation.y = Math.PI / 4; g.add(lin);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, CH - y - H / 2, 6), brass); rod.position.set(dx * (W / 2 - 0.3), (CH - y + H / 2) / 2, dz * (W / 2 - 0.3)); g.add(rod); }
  mergeStatic(g);
  mq5 = { c, t, wins: [], top: 0, flash: 0 };
  marqueeDraw5();
  anim.push(tt => { t.offset.x = (tt * 0.000028) % 1; if (mq5.flash && tt > mq5.flash) { mq5.flash = 0; marqueeDraw5(); } needs = true; });
}
// a rectangular ribbon (for the long jumbotron): one strip runs round all four sides, scaled so the text keeps its shape
function marqueeRect5(x, z, y, W, H, D) {
  const { brass } = mat5();
  const c = document.createElement('canvas'); c.width = 2048; c.height = 104;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  const per = 2 * (W + D), reps = Math.max(1, Math.round(per / (H * 2048 / 104))), P = [], U = [], I = [];
  const corners = [[-W / 2, D / 2], [W / 2, D / 2], [W / 2, -D / 2], [-W / 2, -D / 2], [-W / 2, D / 2]]; let run = 0;
  for (let k = 0; k < 4; k++) { const [ax, az] = corners[k], [bx, bz] = corners[k + 1], len = Math.hypot(bx - ax, bz - az), u0 = run / per * reps, u1 = (run + len) / per * reps, b = P.length / 3;
    P.push(ax, -H / 2, az, bx, -H / 2, bz, bx, H / 2, bz, ax, H / 2, az); U.push(u0, 0, u1, 0, u1, 1, u0, 1); I.push(b, b + 1, b + 2, b, b + 2, b + 3); run += len; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
  const tube = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); tube.position.set(x, y, z); add(tube);
  const gg = new THREE.Group(); gg.position.set(x, y, z); add(gg);
  for (const dy of [-H / 2 - 0.06, H / 2 + 0.06]) { const r = new THREE.Mesh(new THREE.BoxGeometry(W + 0.1, 0.12, D + 0.1), brass); r.position.y = dy; gg.add(r); }
  const lin = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, H, D - 0.04), new THREE.MeshBasicMaterial({ color: 0x050403 })); gg.add(lin);
  mergeStatic(gg);
  mq5 = { c, t, wins: [], top: 0, flash: 0 };
  marqueeDraw5();
  anim.push(tt => { t.offset.x = (tt * 0.000028) % 1; if (mq5.flash && tt > mq5.flash) { mq5.flash = 0; marqueeDraw5(); } needs = true; });
}
function marqueeDraw5(hot) {
  if (!mq5) return; const { c } = mq5, g = c.getContext('2d'), W = c.width, H = c.height;
  g.fillStyle = hot ? '#2a1a04' : '#07090d'; g.fillRect(0, 0, W, H);
  // LED dot texture behind the text
  g.fillStyle = hot ? '#ffcf5a14' : '#ffffff08'; for (let yy = 4; yy < H; yy += 8) for (let xx = 4; xx < W; xx += 8) g.fillRect(xx, yy, 3, 3);
  const items = mq5.wins.length ? mq5.wins.slice(0, 6).map(w => [w.name, '+' + Number(w.win || 0).toLocaleString('en-US'), (MQ5_NAMES[w.game] || w.game || '') + (w.what && w.game !== 'wheel' ? ' · ' + w.what : '')])
    : [['FELT CASINO', '', 'High Limit upstairs'], ['3 GOLDEN CHIPS', '', 'hidden on the floor every day'], ['PRESS T', '', 'to go anywhere']];
  g.textBaseline = 'middle'; let xx = 30;
  const head = hot ? 'JACKPOT!' : 'BIG WINS';
  const seg = () => { g.font = '800 58px Cinzel, Georgia, serif'; g.fillStyle = '#ffd66b'; g.fillText('★ ' + head + ' ★', xx, H / 2 + 2); xx += g.measureText('★ ' + head + ' ★').width + 50;
    for (const [a, b, d] of items) { g.font = '800 54px Inter, Arial'; g.fillStyle = '#f4efe6'; g.fillText(a, xx, H / 2); xx += g.measureText(a).width + 18;
      if (b) { g.fillStyle = '#3ddc84'; g.fillText(b, xx, H / 2); xx += g.measureText(b).width + 18; }
      g.font = '600 40px Inter, Arial'; g.fillStyle = '#e9c98a'; g.fillText(d, xx, H / 2 + 3); xx += g.measureText(d).width + 60; } };
  while (xx < W) seg();
  mq5.t.needsUpdate = true; needs = true;
}
function setWins5(list) {
  if (!mq5) return; const L = Array.isArray(list) ? list : [], top = L.length ? L[0].t || 0 : 0;
  const fresh = mq5.top && top > mq5.top; mq5.wins = L; mq5.top = top;
  if (fresh) { mq5.flash = performance.now() + 8000; marqueeDraw5(true); } else if (!mq5.flash) marqueeDraw5();
}
function setTreasure5(st) {
  if (!G5ON || !scene) return;
  if (!tr5) { tr5 = { g: new THREE.Group(), list: [], mat: new THREE.MeshStandardMaterial({ color: 0xffd24a, metalness: 1, roughness: 0.18, emissive: 0x8a5a00, emissiveIntensity: 0.6 }), rim: new THREE.MeshBasicMaterial({ color: 0xfff1b0, toneMapped: false }) }; add(tr5.g); anim.push(stepTreasure5); }
  const want = st && st.spots ? st.spots.filter(i => !(st.found || []).includes(i) && TREASURE5[i]) : [];
  const key = want.join(','); if (key === tr5.key) return; tr5.key = key;
  for (const e of tr5.list) tr5.g.remove(e.o); tr5.list = [];
  for (const i of want) {
    const [x, z, y] = TREASURE5[i], o = new THREE.Group(); o.position.set(x, y + 0.75, z);
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 40), tr5.mat); coin.rotation.x = Math.PI / 2; o.add(coin);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 8, 40), tr5.rim); o.add(ring);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.pool.map, color: 0xffd36a, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); halo.scale.set(1.6, 1.6, 1); o.add(halo);
    tr5.g.add(o); tr5.list.push({ i, o, x, z, y, busy: false });
  }
  needs = true;
}
function stepTreasure5(t) {
  if (!tr5 || !tr5.list.length) return;
  for (const e of tr5.list) {
    e.o.rotation.y = t * 0.003; e.o.position.y = e.y + 0.75 + Math.sin(t * 0.004 + e.i) * 0.12;
    // walk into it (same floor) to pick it up
    if (!e.busy && me && !bd && Math.abs(meY - e.y) < 1 && Math.hypot(mePos.x - e.x, mePos.z - e.z) < 1.1 && opts.onTreasure) { e.busy = true; opts.onTreasure(e.i); }
  }
  needs = true;
}
// the chip flies up and bursts into sparkles once the server confirms it
function treasureTaken5(i, okk) {
  if (!tr5) return; const e = tr5.list.find(x => x.i === i); if (!e) return;
  if (!okk) { e.busy = false; return; }
  const t0 = performance.now(), o = e.o; tr5.list.splice(tr5.list.indexOf(e), 1);
  anim.push(function fly(t) { const k = (t - t0) / 900; if (k >= 1) { tr5.g.remove(o); anim.splice(anim.indexOf(fly), 1); return; } o.position.y = e.y + 0.75 + k * 2.2; o.rotation.y += 0.35; o.scale.setScalar(1 + k * 0.6); o.children[2].material.opacity = 0.55 * (1 - k); needs = true; });
}
// you sat on a sofa cushion: a guest sitting there gets up for you
function sofaSit5(sp) { if (C5) for (const a of C5.acts) if (a.kind === 'chill' && Math.hypot(a.x - sp.x, a.z - sp.z) < 0.3 && a.by && a.by !== 'me') { a.by.wait = 0; a.by.act = null; a.by = null; } }
/* ---------------- the second story: a gallery around the back and sides, an overlook bridge in front of the water wall,
   and two grand staircases up from the back promenade. Everything up there sits at UP5. ---------------- */
const UP5 = 6.0;
const MEZZ5 = [
  { x0: -48, x1: -12.6, z0: -40, z1: -33.5 },   // back gallery, left (axe throwing)
  { x0: 12.6, x1: 48, z0: -40, z1: -33.5 },     // back gallery, right (archery)
  { x0: -16, x1: 16, z0: -35, z1: -29.5 },      // the overlook bridge in front of the water wall
  { x0: -48, x1: -34, z0: -40, z1: 2 },         // left wing above the poker room: walkway + High Limit salon
  { x0: 34, x1: 48, z0: -40, z1: 2 },
  { x0: 34, x1: 48, z0: 2, z1: 28 },            // VIP overlook along the Turf Club window           // right wing above the slots: walkway + chill rooms
  // landings at the top of each staircase, so walking straight up carries you onto the balcony
  { x0: -31.5, x1: -28.5, z0: -33.5, z1: -30.5 },
  { x0: 28.5, x1: 31.5, z0: -33.5, z1: -30.5 }
];
// stairs run along the front of the back galleries: low end near the middle, high end out by the wings
const STAIRS5 = [
  { x0: -28.5, x1: -17, z0: -33.5, z1: -30.5, lowX: -17, highX: -28.5 },
  { x0: 17, x1: 28.5, z0: -33.5, z1: -30.5, lowX: 17, highX: 28.5 }
];
const inR = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
function inMezz5(x, z) { if (!G5ON) return false; for (const m of MEZZ5) if (inR(m, x, z)) return true; return false; }
function stairAt5(x, z) { if (!G5ON) return null; for (const s of STAIRS5) if (inR(s, x, z)) return s; return null; }
function stairH5(s, x) { return UP5 * Math.max(0, Math.min(1, Math.abs(x - s.lowX) / Math.abs(s.highX - s.lowX))); }
// the floor height you can stand on at (x, z) coming from height y, or null if there's nothing within a step
function floors5(x, z) {
  const e = esc6At(x, z); if (e) return e;                       // on the footprint of an escalator: only its steps
  const s = stairAt5(x, z), c = s ? [stairH5(s, x)] : [0];
  if (inMezz5(x, z) || ring6In(1, x, z)) c.push(UP5);
  for (let l = 2; l < LV6; l++) if (ring6In(l, x, z)) c.push(UP5 * l);
  return c;
}
function surf5(x, z, y) {
  if (!G5ON) return 0;
  let best = null, bd = 0.75;
  for (const c of floors5(x, z)) { const d = Math.abs(c - y); if (d <= bd) { bd = d; best = c; } }
  return best;
}
// which level a height belongs to: 0 the main floor, 1..3 the balconies, 's' part-way up a flight
const lvl5 = y => { const l = Math.round(y / UP5); return Math.abs(y - l * UP5) < 0.6 || l >= LV6 ? Math.min(l, LV6 - 1) : 's'; };
const lvlOf5 = y => Math.max(0, Math.min(LV6 - 1, Math.floor((y + 0.6) / UP5)));   // the level you're on or have just left
const deck5 = (l, x, z) => l === 1 ? inMezz5(x, z) || ring6In(1, x, z) : ring6In(l, x, z);
function mezz5() {
  const { brass, glass } = mat5(), CH = ceilH();
  const fasciaM = new THREE.MeshStandardMaterial({ color: 0xb4b0a6, roughness: 0.45 });
  const underM = new THREE.MeshStandardMaterial({ color: 0xa8a59e, emissive: 0xe9ecf5, emissiveIntensity: 0.16, roughness: 0.85 });   // white plaster under the balconies
  const galC = carpet5('#14263a', '#c8a062', '#24405c');
  const glow = mat5().glow, cof = cofferMat6(mats6().plaster);
  MEZZ5.forEach((m, mi) => {
    // the pieces overlap at the corners; nudge each one a hair so overlapping faces never flicker against each other
    const w = m.x1 - m.x0, d = m.z1 - m.z0, cx = (m.x0 + m.x1) / 2, cz = (m.z0 + m.z1) / 2, e = mi * 0.012;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.47 + e, d), underM); slab.position.set(cx, UP5 - 0.255 - e / 2, cz); add(slab);
    // moulded coffers underneath, one round every downlight
    const ug = new THREE.PlaneGeometry(w, d), uv = ug.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 4, (1 - uv.getY(i)) * d / 3.2);
    ug.scale(1, -1, 1); ug.index.array.reverse(); ug.computeVertexNormals(); const un = new THREE.Mesh(ug, cof); un.rotation.x = -Math.PI / 2; un.position.set(cx, UP5 - 0.52 - e, cz); add(un);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(w, d), repMat(galC, w, d, 3.0)); top.rotation.x = -Math.PI / 2; top.position.set(cx, UP5 + 0.005 + e, cz); top.receiveShadow = !lite; add(top);
    // downlights on the underside
    for (let x = m.x0 + 2; x < m.x1 - 1; x += 4) for (let z = m.z0 + 1.6; z < m.z1 - 0.8; z += 3.2) inst('dl5', () => new THREE.CircleGeometry(0.16, 16), glow, M4(x, UP5 - 0.53 - e, z, Math.PI / 2), { noShadow: true });
  });
  // open edges: wooden fascia with a brass band and a warm cove line, and a glass rail with a brass handrail on top
  const edges = [
    [-34, -31.5, -33.5, 'x'], [-28.5, -16, -33.5, 'x'], [16, 28.5, -33.5, 'x'], [31.5, 34, -33.5, 'x'],
    [-31.5, -28.5, -30.5, 'x'], [28.5, 31.5, -30.5, 'x'], [-33.5, -30.5, -31.5, 'z'], [-33.5, -30.5, 31.5, 'z'],
    [-16, 16, -29.5, 'x'], [-12.6, 12.6, -35, 'x'], [-33.5, -29.5, -16, 'z'], [-33.5, -29.5, 16, 'z'],
    [-33.5, 2, -34, 'z'], [-33.5, 23.6, 34, 'z'], [36, 48, 28, 'x'],
    [-40, -35, -12.6, 'z'], [-40, -35, 12.6, 'z']
  ];
  RAIL5.length = 0;
  for (const [a, b, c, ax] of edges) {
    const len = b - a, mid = (a + b) / 2, X = ax === 'x' ? mid : c, Z = ax === 'x' ? c : mid, sx = ax === 'x' ? len : 0.14, sz = ax === 'x' ? 0.14 : len;
    const fas = new THREE.Mesh(new THREE.BoxGeometry(ax === 'x' ? len : 0.3, 0.62, ax === 'x' ? 0.3 : len), fasciaM); fas.position.set(X, UP5 - 0.3, Z); add(fas);
    inst('mz5band', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(X, UP5 - 0.05, Z, 0, 0, 0, ax === 'x' ? len : 0.34, 0.06, ax === 'x' ? 0.34 : len), { noShadow: true });
    inst('mz5cove', () => new THREE.BoxGeometry(1, 1, 1), glow, M4(X, UP5 - 0.62, Z, 0, 0, 0, ax === 'x' ? len : 0.08, 0.04, ax === 'x' ? 0.08 : len), { noShadow: true });
    const gl = new THREE.Mesh(new THREE.BoxGeometry(sx * (ax === 'x' ? 1 : 0.2), 1.0, sz * (ax === 'x' ? 0.2 : 1)), glass); gl.position.set(X, UP5 + 0.55, Z); add(gl);
    inst('mz5rail', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(X, UP5 + 1.08, Z, 0, 0, 0, ax === 'x' ? len : 0.1, 0.07, ax === 'x' ? 0.1 : len), { noShadow: true });
    for (let k = 0; k <= Math.floor(len / 1.6); k++) { const t = a + Math.min(len, k * 1.6); inst('mz5post', () => new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), brass, M4(ax === 'x' ? t : c, UP5 + 0.53, ax === 'x' ? c : t), { noShadow: true }); }
    solids.push({ x: X, z: Z, rx: ax === 'x' ? len / 2 : 0.06, rz: ax === 'x' ? 0.06 : len / 2, lvl: 1 });
    RAIL5.push({ a, b, c, ax });
  }
  // support columns along the front edges (they stand on the main floor and run up through the balcony)
  const colM = fluteMat6();   // fluted plaster, like the great hall
  for (const [x, z] of [[-34, -33.5], [34, -33.5], [-34, -14.25], [34, -14.25], [-34, 1.6], [34, 1.6], [34, 14.5], [34, 27.4], [-9, -29.5], [9, -29.5], [-9, -35], [9, -35]]) {
    inst('c5', () => new THREE.CylinderGeometry(0.55, 0.6, 1, 32), colM, M4(x, CH / 2, z, 0, 0, 0, 1, CH, 1));
    for (const y of [0.3, UP5 + 0.3, CH - 0.4]) inst('c5cap', turnedCap6, mats6().ivory, M4(x, y, z));
    inst('c5ring', () => new THREE.TorusGeometry(0.62, 0.04, 8, 32), brass, M4(x, 2.2, z, Math.PI / 2), { noShadow: true });
    inst('c5ring', () => new THREE.TorusGeometry(0.62, 0.04, 8, 32), brass, M4(x, UP5 + 2.2, z, Math.PI / 2), { noShadow: true });
    solids.push({ x, z, rx: 0.75, rz: 0.75, lvl: 'all' });
  }
  // the grand staircases: marble treads, a dark stringer, a brass-capped balustrade both sides and a carpet runner
  const mt = marble5(null, true), treadM = new THREE.MeshPhysicalMaterial({ map: mt, roughness: 0.3, clearcoat: 0.4 }), runner = new THREE.MeshStandardMaterial({ color: 0x5a1420, roughness: 0.9 });
  for (const s of STAIRS5) {
    const n = 24, len = Math.abs(s.highX - s.lowX), dir = Math.sign(s.highX - s.lowX), run = len / n, rise = UP5 / n, zc = (s.z0 + s.z1) / 2, wd = s.z1 - s.z0;
    for (let k = 0; k < n; k++) {
      const x = s.lowX + dir * (k + 0.5) * run, y = (k + 1) * rise;
      inst('st5tread', () => new THREE.BoxGeometry(1, 1, 1), treadM, M4(x, y - rise / 2, zc, 0, 0, 0, run + 0.02, rise, wd));
      inst('st5run', () => new THREE.BoxGeometry(1, 1, 1), runner, M4(x, y + 0.01, zc, 0, 0, 0, run + 0.02, 0.02, wd * 0.55), { noShadow: true });
      inst('st5nose', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(x - dir * run / 2, y + 0.012, zc, 0, 0, 0, 0.05, 0.025, wd), { noShadow: true });
    }
    // the solid body under the steps, in the same stone
    const ang = Math.atan2(UP5, len), body = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(len, UP5), 0.35, wd + 0.1), fasciaM);
    body.position.set((s.lowX + s.highX) / 2, UP5 / 2 - 0.2, zc); body.rotation.z = dir > 0 ? ang : -ang; add(body);
    // balustrades
    for (const zz of [s.z0 + 0.05, s.z1 - 0.05]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(len, UP5), 0.08, 0.12), brass); rail.position.set((s.lowX + s.highX) / 2, UP5 / 2 + 1.0, zz); rail.rotation.z = dir > 0 ? ang : -ang; add(rail);
      const gp = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(len, UP5), 0.9, 0.03), glass); gp.position.set((s.lowX + s.highX) / 2, UP5 / 2 + 0.5, zz); gp.rotation.z = dir > 0 ? ang : -ang; add(gp);
      for (let k = 0; k <= 8; k++) { const x = s.lowX + dir * len * k / 8; inst('mz5post', () => new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), brass, M4(x, UP5 * k / 8 + 0.53, zz), { noShadow: true }); }
      // a newel post with a glowing cap at the bottom
      inst('st5newel', () => new RoundedBoxGeometry(0.3, 1.3, 0.3, 2, 0.05), fasciaM, M4(s.lowX, 0.65, zz));
      inst('st5cap', () => new THREE.SphereGeometry(0.16, 16, 12), glow, M4(s.lowX, 1.42, zz), { noShadow: true });
    }
    sign(dir < 0 ? 'UPSTAIRS · HIGH LIMIT · AXES' : 'UPSTAIRS · CHILL ROOMS · ARCHERY', s.lowX + dir * 1.2, 2.6, s.z1 + 0.25, '#e9c98a', 5.2);
  }
  // the underside of the overlook gets a chandelier row, the void behind it shows off the water wall
  // (no extra point lights up here: every light costs every pixel on the Mac; the gallery is lit by the hemisphere, the cove lines and the range lamps)
}
const RAIL5 = [];

// ---------- upstairs wings: the High Limit salon (left) and three private chill rooms (right) ----------
// Each wing is a walkway along the balcony rail (|x| 34..37) with enclosed rooms behind a panelled facade (|x| 37..48).
const WING5 = { rail: 34, face: 37, outer: 48, z0: -33.5, z1: 2, roomTop: 5.2 };
const HL5 = { doors: [[-23.4, -21], [-12.9, -10.5]] };
const CHILL5 = [{ n: 1, z0: -33.5, z1: -21.5 }, { n: 2, z0: -21.5, z1: -10 }, { n: 3, z0: -10, z1: 2 }].map(r => Object.assign(r, { door: [r.z0 + (r.z1 - r.z0) / 2 - 1.2, r.z0 + (r.z1 - r.z0) / 2 + 1.2] }));
function wingShell5(sx, doors, title, sub, col, floorMat) {
  const { brass, glass, glow } = mat5(), CH = ceilH(), W = WING5, Y = UP5, top = Y + W.roomTop, X = sx * W.face, xo = sx * W.outer, xm = (X + xo) / 2, dep = W.outer - W.face;
  const clear = new THREE.MeshPhysicalMaterial({ color: 0xe8f2f4, roughness: 0.02, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide });
  const panel = lite ? new THREE.MeshPhysicalMaterial({ color: 0x17305f, roughness: 0.4, clearcoat: 0.6 }) : silk6(0x17305f, 1, 1), dark = new THREE.MeshStandardMaterial({ color: 0x15100c, roughness: 0.7 });
  // room floor (its own carpet, a hair above the balcony carpet) and a ceiling you only see from inside
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(dep, W.z1 - W.z0), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.set(xm, Y + 0.07, (W.z0 + W.z1) / 2); fl.receiveShadow = !lite; add(fl);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(dep, W.z1 - W.z0), new THREE.MeshStandardMaterial({ color: 0x1c140e, roughness: 0.9 })); cl.rotation.x = Math.PI / 2; cl.position.set(xm, top, (W.z0 + W.z1) / 2); cl.userData.ceil = true; add(cl);
  // the facade toward the casino: walnut piers and tall glass, doorways with brass frames, a solid band above the rooms up to the main ceiling
  const segs = []; let z = W.z0; for (const [a, b] of doors.slice().sort((p, q) => p[0] - q[0])) { segs.push([z, a]); z = b; } segs.push([z, W.z1]);
  for (const [a, b] of segs) {
    const len = b - a, cz = (a + b) / 2; if (len <= 0.05) continue;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, len), panel); base.position.set(X, Y + 0.45, cz); add(base);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.5, len), clear); gl.position.set(X, Y + 2.15, cz); gl.renderOrder = 1; add(gl);
    for (let k = 0; k <= Math.max(1, Math.round(len / 2.6)); k++) { const zz = a + len * k / Math.max(1, Math.round(len / 2.6)); inst('wg5pier', () => new THREE.BoxGeometry(1, 1, 1), panel, M4(X, Y + 1.7, zz, 0, 0, 0, 0.34, 3.4, 0.22)); }
    inst('wg5cap', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(X, Y + 0.92, cz, 0, 0, 0, 0.34, 0.05, len), { noShadow: true });
    solids.push({ x: X, z: cz, rx: 0.2, rz: len / 2, lvl: 1 });
  }
  for (const [a, b] of doors) for (const zz of [a, b]) inst('wg5door', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(X, Y + 1.7, zz, 0, 0, 0, 0.36, 3.4, 0.12), { noShadow: true });
  const band = new THREE.Mesh(panelBox6(0.4, CH - (Y + 3.4), W.z1 - W.z0), panel6(0x17305f)); band.position.set(X, (Y + 3.4 + CH) / 2, (W.z0 + W.z1) / 2); add(band);
  inst('wg5lip', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(X + sx * -0.22, Y + 3.42, (W.z0 + W.z1) / 2, 0, 0, 0, 0.06, 0.08, W.z1 - W.z0), { noShadow: true });
  inst('wg5cove', () => new THREE.BoxGeometry(1, 1, 1), glow, M4(X + sx * -0.22, Y + 3.5, (W.z0 + W.z1) / 2, 0, 0, 0, 0.05, 0.04, W.z1 - W.z0), { noShadow: true });
  // the big lit name on the facade, readable from the casino floor and the far balcony
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: signTex(title, col, sub), transparent: true, toneMapped: false, depthWrite: false })); sg.position.set(X - sx * 0.23, Y + 5.6, (W.z0 + W.z1) / 2); sg.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2; add(sg); }
  // end walls: one against the back gallery, one at the front of the wing
  for (const zz of [W.z0, W.z1]) { const e = new THREE.Mesh(panelBox6(dep, CH - Y, 0.3), panel6(0x17305f)); e.position.set(xm, Y + (CH - Y) / 2, zz + (zz === W.z0 ? -0.15 : 0.15)); add(e); solids.push({ x: xm, z: zz, rx: dep / 2, rz: 0.2, lvl: 1 }); }
  // wainscot and picture rail inside on the outer wall
  const wain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, W.z1 - W.z0), panel); wain.position.set(xo - sx * 0.05, Y + 0.5, (W.z0 + W.z1) / 2); add(wain);
  return { X, xo, xm, top, panel, dark };
}
function pendant5(x, y, z, len) {
  const { brass, glow } = mat5();
  inst('pd5wire', () => new THREE.CylinderGeometry(0.012, 0.012, 1, 4), brass, M4(x, y - len / 2, z, 0, 0, 0, 1, len, 1), { noShadow: true });
  inst('pd5shade', () => new THREE.CylinderGeometry(0.16, 0.42, 0.34, 24, 1, true), brass, M4(x, y - len - 0.17, z), { noShadow: true });
  inst('pd5bulb', () => new THREE.SphereGeometry(0.13, 14, 10), glow, M4(x, y - len - 0.28, z), { noShadow: true });
}
function sofa5(parent, x, y, z, ry, fab, len) {
  // a sofa you can sit on: click it (or walk up and press E) and you take a free cushion
  const so = new THREE.Group(); so.position.set(x, y, z); so.rotation.y = ry; len = len || 3.0;
  so.userData = { kind: 'seat', label: 'SOFA', lvl: y > 1 ? 1 : 0, stand: [Math.sin(ry) * 0.95, Math.cos(ry) * 0.95] }; add(so); picks.push(so); void parent;
  const seat = new THREE.Mesh(new RoundedBoxGeometry(len, 0.45, 1.0, 3, 0.12), fab); seat.position.set(0, 0.48, 0); so.add(seat);
  const back = new THREE.Mesh(new RoundedBoxGeometry(len, 0.85, 0.28, 3, 0.12), fab); back.position.set(0, 0.92, -0.45); so.add(back);
  for (const ax of [-len / 2, len / 2]) { const arm = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.66, 1.0, 3, 0.1), fab); arm.position.set(ax, 0.66, 0); so.add(arm); }
  for (let k = 0; k < Math.round(len / 1.1); k++) { const cu = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.42, 0.14, 2, 0.06), (sofa5.cm = sofa5.cm || [0xc8a062, 0x7a2030, 0xe7dcc6].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })))[k % 3]); cu.position.set(-len / 2 + 0.55 + k * (len - 1.1) / Math.max(1, Math.round(len / 1.1) - 1), 0.88, -0.26); cu.rotation.x = -0.25; so.add(cu); }
  const base = new THREE.Mesh(new THREE.BoxGeometry(len + 0.1, 0.16, 0.9), M.wood); base.position.y = 0.18; so.add(base);
  const sn = Math.abs(Math.sin(ry)) > 0.5; const sol = sn ? { x, z, rx: 0.6, rz: len / 2 + 0.2 } : { x, z, rx: len / 2 + 0.2, rz: 0.6 }; if (y > 1) sol.lvl = lvlOf5(y); solids.push(sol);
  // where a guest sits on it (world space), facing the way the sofa faces
  const spots = []; for (let k = 0; k < Math.max(2, Math.round(len / 1.1)); k++) { const lx = -len / 2 + 0.6 + k * (len - 1.2) / Math.max(1, Math.round(len / 1.1) - 1), w = new THREE.Vector3(lx, 0, 0.12).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); spots.push({ x: x + w.x, z: z + w.z, face: ry }); }
  so.userData.spots = spots; hoverRing(so, len / 2 + 0.4, 1.0); so.userData.ring.position.z = 0.4;
  return spots;
}
function poolTable5(x, y, z) {
  const { brass } = mat5(), g = new THREE.Group(); g.position.set(x, y, z); add(g);
  const cloth = new THREE.MeshStandardMaterial({ color: 0x1f5a8a, roughness: 0.95 });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 2.5), cloth); bed.position.y = 0.84; g.add(bed);
  for (const [w, d, px, pz] of [[1.56, 0.14, 0, 1.32], [1.56, 0.14, 0, -1.32], [0.14, 2.78, 0.71, 0], [0.14, 2.78, -0.71, 0]]) { const r = new THREE.Mesh(new RoundedBoxGeometry(w, 0.18, d, 2, 0.04), M.wood); r.position.set(px, 0.92, pz); g.add(r); }
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.4, 2.6, 2, 0.05), M.wood); body.position.y = 0.6; g.add(body);
  for (const [px, pz] of [[-0.55, -1.1], [0.55, -1.1], [-0.55, 1.1], [0.55, 1.1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.42, 12), M.wood); l.position.set(px, 0.21, pz); g.add(l); }
  for (const [px, pz] of [[-0.64, -1.24], [0.64, -1.24], [-0.64, 1.24], [0.64, 1.24], [-0.66, 0], [0.66, 0]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 12), M.dark); p.position.set(px, 0.9, pz); g.add(p); }
  // a racked triangle and a few loose balls
  const cols = [0xf2c230, 0x2456c8, 0xd62839, 0x6a2aa0, 0xf07a1a, 0x1f8a4a, 0x8a1a1a, 0x111111, 0xf2c230, 0x2456c8];
  let k = 0; for (let row = 0; row < 4; row++) for (let i = 0; i <= row; i++) { inst('pb5' + (k % 6), () => new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshStandardMaterial({ color: cols[k % 6], roughness: 0.2 }), M4(x + (i - row / 2) * 0.092, y + 0.935, z - 0.6 - row * 0.08), { noShadow: true }); k++; }
  inst('pbw5', () => new THREE.SphereGeometry(0.045, 14, 10), M.white, M4(x + 0.2, y + 0.935, z + 0.7), { noShadow: true });
  const cue = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 1.45, 8), M.wood); cue.rotation.z = Math.PI / 2; cue.rotation.y = 0.3; cue.position.set(0.15, 0.97, 0.3); g.add(cue);
  if (lite) { pendant5(x, y + WING5.roomTop, z - 0.6, 3.2); pendant5(x, y + WING5.roomTop, z + 0.6, 3.2); } else poolLook6(g);
  solids.push({ x, z, rx: 0.8, rz: 1.4, lvl: 1 });
  shadowy(g); mergeStatic(g); return g;
}
function dartBoard5(x, y, z, ry, sx) {
  // a cabinet board on the outer wall; click it to play darts (free, no chips)
  const { brass } = mat5(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.userData = { kind: 'darts', label: 'DARTS', lvl: 1, stand: [-sx * 2.6, 0], boards: [{ x: 0, y: 1.85, z: 0.04, nz: 1, R: 0.57 }] }; add(g); picks.push(g);
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.9, 0.14, 3, 0.05), M.wood); cab.position.set(0, 1.85, -0.05); g.add(cab);
  const bd = new THREE.Mesh(new THREE.CircleGeometry(0.62, 64), new THREE.MeshBasicMaterial({ map: boardTex5(), toneMapped: false })); bd.position.set(0, 1.85, 0.04); g.add(bd);
  const oche = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.02, 0.06), brass); oche.position.set(0, 0.04, 2.4); g.add(oche);
  if (!lite) { const w = new THREE.Group(); w.position.set(0, 1.85, 0.045); w.scale.setScalar(0.73); g.add(w); dartWall6(w, 0.782); }
  hoverRing(g, 1.2, 1.6); g.userData.ring.position.z = 1.4;
  shadowy(g); return g;
}
function cardTable5(x, y, z, n) {
  // a round card table: sit here to start a private game with friends (room code)
  const { brass } = mat5(), g = new THREE.Group(); g.position.set(x, y, z); g.userData = { kind: 'private', label: 'CHILL ROOM ' + n, lvl: 1, stand: [0, 1.9] }; add(g); picks.push(g);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.07, 48), M.felt); top.position.y = 0.8; g.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.06, 10, 64), M.leather); rim.rotation.x = Math.PI / 2; rim.position.y = 0.83; g.add(rim);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.42, 0.78, 20), M.wood); leg.position.y = 0.39; g.add(leg);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, ch = new THREE.Group(); ch.position.set(Math.sin(a) * 1.45, 0, Math.cos(a) * 1.45); ch.rotation.y = a + Math.PI; g.add(ch);
    if (!lite) { chair5(M4(x + Math.sin(a) * 1.45, y + 0.05, z + Math.cos(a) * 1.45, 0, a + Math.PI, 0, 0.95, 0.66, 0.95), 0, 0, Math.PI); continue; }
    const s = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.12, 0.58, 2, 0.05), M.chair); s.position.y = 0.52; ch.add(s);
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.7, 0.1, 2, 0.05), M.chair); b.position.set(0, 0.9, 0.27); ch.add(b);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), brass); p.position.y = 0.25; ch.add(p); }
  // a deck and a few chips waiting
  for (let k = 0; k < 3; k++) inst('ct5chip' + k, () => new THREE.CylinderGeometry(0.11, 0.11, 0.12, 20), M.chips[k][0], M4(x - 0.3 + k * 0.25, y + 0.9, z + 0.2), { noShadow: true });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.35), M.cardBack); deck.position.set(0.25, 0.87, -0.2); g.add(deck);
  if (lite) pendant5(x, y + WING5.roomTop, z, 2.6); else rgLamp6(g, 0, 2.5, 0, 2.3, 1.7);
  hoverRing(g, 2.0, 2.0);
  solids.push({ x, z, r: 1.15, lvl: 1 });
  shadowy(g); return g;
}
const CHILL_SEATS5 = [], HL_SPOTS5 = [];
// paintings for the Chill Rooms: a sunset, the ace of spades, an eight ball and a record
const ART5 = [];
function chillArt5(k) {
  if (ART5[k]) return ART5[k];
  const t = canvasTex(640, 440, (c, W, H) => {
    const bg = (a, b) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); }, disc = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    if (k === 0) { bg('#3a1d6e', '#ff9a5a'); disc(W / 2, 250, 104, '#ffe08a'); c.fillStyle = '#ff9a5a'; for (let i = 0; i < 5; i++) c.fillRect(0, 238 + i * 24, W, 4 + i * 2); c.fillStyle = '#20104a'; c.fillRect(0, 350, W, 90); c.strokeStyle = '#20104a'; c.lineCap = 'round'; for (const [x, s] of [[120, 1], [528, -0.8]]) { c.lineWidth = 13; c.beginPath(); c.moveTo(x, 380); c.quadraticCurveTo(x + 26 * s, 240, x + 8 * s, 128); c.stroke(); c.lineWidth = 11; for (let i = 0; i < 7; i++) { const a = Math.PI + i * Math.PI / 6; c.beginPath(); c.moveTo(x + 8 * s, 128); c.quadraticCurveTo(x + 8 * s + Math.cos(a) * 62, 96 + Math.sin(a) * 50, x + 8 * s + Math.cos(a) * 96, 150 + Math.sin(a) * 56); c.stroke(); } } }
    if (k === 1) { bg('#0f5a3f', '#06301f'); c.save(); c.translate(W / 2, H / 2); for (const [a, s, col] of [[-0.2, '\u2665', '#c8203a'], [0.16, '\u2660', '#14161c']]) { c.save(); c.rotate(a); c.translate(a * 420, 0); c.fillStyle = '#fbf7ee'; c.beginPath(); c.roundRect(-108, -152, 216, 304, 18); c.fill(); c.fillStyle = col; c.textAlign = 'center'; c.font = '700 160px Georgia, serif'; c.fillText(s, 0, 56); c.font = '700 50px Georgia, serif'; c.fillText('A', -78, -100); c.restore(); } c.restore(); }
    if (k === 2) { bg('#f2c14e', '#d9822b'); disc(W / 2 + 14, 240, 150, 'rgba(70,30,0,.28)'); disc(W / 2, 222, 150, '#15161b'); disc(W / 2 - 46, 168, 34, 'rgba(255,255,255,.22)'); disc(W / 2, 222, 70, '#fdfaf2'); c.fillStyle = '#15161b'; c.textAlign = 'center'; c.font = '800 104px Inter, Arial'; c.fillText('8', W / 2, 259); }
    if (k === 3) { bg('#12365e', '#071a33'); disc(W / 2, 220, 172, '#0c0d11'); c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 2; for (let r = 72; r < 168; r += 12) { c.beginPath(); c.arc(W / 2, 220, r, 0, 7); c.stroke(); } disc(W / 2, 220, 58, '#e8475b'); disc(W / 2, 220, 8, '#fbf7ee'); c.strokeStyle = '#d9b25f'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(556, 60); c.lineTo(540, 236); c.lineTo(458, 300); c.stroke(); }
  });
  return ART5[k] = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.6 });
}
function chillRooms5() {
  const sx = 1, fab = [new THREE.MeshStandardMaterial({ color: 0x23404a, roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: 0x4a2330, roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: 0x3a3a22, roughness: 0.85 })];
  const floorM = new THREE.MeshStandardMaterial({ map: floorTexOf((c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = ['#4a3222', '#55392a', '#3f2a1c', '#5a3e2b'][i % 4]; c.fillRect(0, i * h / 16, w, h / 16); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, i * h / 16, w, 2); c.fillRect(((i * 37) % 8) * w / 8, i * h / 16, 2, h / 16); } noise(c, w, h, 5000, 0.05); }, [3, 5]), roughness: 0.55 });
  const S = wingShell5(sx, CHILL5.map(r => r.door), 'CHILL ROOMS', 'Pool · darts · private tables', '#9fe8ff', floorM);
  const { brass, glow } = mat5(), Y = UP5, xo = S.xo;
  CHILL_SEATS5.length = 0;
  CHILL5.forEach((r, i) => {
    const zc = (r.z0 + r.z1) / 2, f = fab[i % fab.length];
    // partition between rooms
    if (i > 0) { const p = new THREE.Mesh(new THREE.BoxGeometry(xo - WING5.face, WING5.roomTop, 0.25), S.panel); p.position.set((xo + WING5.face) / 2, Y + WING5.roomTop / 2, r.z0); add(p); solids.push({ x: (xo + WING5.face) / 2, z: r.z0, rx: (xo - WING5.face) / 2, rz: 0.18, lvl: 1 }); }
    // rug
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.4), new THREE.MeshStandardMaterial({ color: [0x2a1f33, 0x1f2a33, 0x332a1f][i % 3], roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(45.0, Y + 0.09, r.z1 - 3.2); if (lite) add(rug); else chillLook6(r, i, xo, Y);
    // paintings in the panels of both long walls
    for (const s of [0, 1]) [38.95, 42.6, 46.2].forEach((x, k) => { const z = s ? r.z1 - 0.19 : r.z0 + 0.19, fr6 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.74, 0.07), brass), pic = new THREE.Mesh(new THREE.PlaneGeometry(2.34, 1.58), chillArt5((i * 3 + s * 2 + k) % 4)); fr6.position.set(x, Y + 2.08, z); pic.position.set(x, Y + 2.08, z + (s ? -0.045 : 0.045)); pic.rotation.y = s ? Math.PI : 0; add(fr6); add(pic); });
    // a TV on the outer wall showing the live Top Players board, an L of sofas and a low table facing it
    const tz = r.z1 - 3.2;
    const fr = new THREE.Mesh(new RoundedBoxGeometry(0.14, 1.75, 3.1, 2, 0.04), M.dark); fr.position.set(xo - 0.1, Y + 2.0, tz); add(fr);
    if (leadScr) { const tv = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 1.33), new THREE.MeshBasicMaterial({ map: leadScr.t, toneMapped: false })); tv.position.set(xo - 0.18, Y + 2.0, tz); tv.rotation.y = -Math.PI / 2; add(tv); }
    const cab = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.55, 2.6, 2, 0.04), M.wood); cab.position.set(xo - 0.3, Y + 0.28, tz); add(cab); solids.push({ x: xo - 0.3, z: tz, rx: 0.3, rz: 1.35, lvl: 1 });
    const g = new THREE.Group(); add(g);
    CHILL_SEATS5.push(...sofa5(g, 43.2, Y, tz, Math.PI / 2, f, 3.0).map(s => Object.assign(s, { room: r.n })));
    CHILL_SEATS5.push(...sofa5(g, 45.2, Y, r.z1 - 0.75, Math.PI, f, 2.4).map(s => Object.assign(s, { room: r.n })));
    const tb = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.36, 1.8, 2, 0.06), new THREE.MeshPhysicalMaterial({ color: 0x2b1c12, roughness: 0.3, clearcoat: 0.7 })); tb.position.set(44.9, Y + 0.18, tz); if (lite) add(tb); solids.push({ x: 44.9, z: tz, rx: 0.55, rz: 0.95, lvl: 1 });
    inst('ch5cup', () => new THREE.CylinderGeometry(0.05, 0.04, 0.12, 12), M.white, M4(44.8, Y + 0.42, tz + 0.4), { noShadow: true });
    // pool table, darts and the card table
    poolTable5(43.0, Y, r.z0 + 3.3);
    dartBoard5(xo - 0.12, Y, r.z0 + 1.7, -Math.PI / 2, sx);
    cardTable5(40.4, Y, r.z1 - 2.4, r.n);
    // a glowing jukebox in the corner and a tall plant
    const jb = new THREE.Mesh(new RoundedBoxGeometry(0.8, 1.6, 0.55, 3, 0.25), new THREE.MeshStandardMaterial({ color: 0x3a1020, roughness: 0.4 })); jb.position.set(47.4, Y + 0.8, r.z0 + 4.6); jb.rotation.y = -Math.PI / 2; if (lite) add(jb);
    const jg = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.9, 0.4), new THREE.MeshBasicMaterial({ color: [0xff4fa3, 0x29f0ff, 0xffc94a][i % 3], toneMapped: false })); jg.position.set(47.12, Y + 1.0, r.z0 + 4.6); if (lite) add(jg);
    solids.push({ x: 47.4, z: r.z0 + 4.6, rx: 0.4, rz: 0.5, lvl: 1 });
    plant5(47.3, Y + 0.9, r.z1 - 0.7, i * 13 + 5); inst('apot', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 }), M4(47.3, Y + 0.55, r.z1 - 0.7, 0, 0, 0, 0.6, 0.8, 0.6)); solids.push({ x: 47.3, z: r.z1 - 0.7, r: 0.5, lvl: 1 });
    if (lite) pendant5(44.9, Y + WING5.roomTop, tz, 2.4);
    // the room's name over its door, on the walkway side
    sign('CHILL ROOM ' + r.n, WING5.face - 0.24, Y + 3.0, (r.door[0] + r.door[1]) / 2, '#9fe8ff', 2.6, -Math.PI / 2);
    // guests: pool players, a darts player
    CHILL_SEATS5.push({ x: 41.6, z: r.z0 + 3.3, face: Math.PI / 2, stand: true, room: r.n }, { x: 44.4, z: r.z0 + 2.3, face: -Math.PI / 2, stand: true, room: r.n }, { x: 45.4, z: r.z0 + 1.7, face: Math.PI / 2, stand: true, room: r.n });
  });
}
function highLimit5() {
  const sx = -1;
  // one of one: polished black-and-gold marble instead of carpet (the Chill Rooms keep theirs)
  const hlT = canvasTex(512, 512, (g, w, h) => { const n = 4, c = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#0d0b0a' : '#1c1712'; g.fillRect(i * c, j * c, c, c); }
    g.globalAlpha = 0.18; for (let k = 0; k < 40; k++) { g.strokeStyle = k % 3 ? '#e8d6b0' : '#6a5a40'; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (Math.random() - 0.5) * 120; y += (Math.random() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); }
    g.globalAlpha = 1; g.strokeStyle = '#c9a24a'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * c, 0); g.lineTo(i * c, h); g.stroke(); g.beginPath(); g.moveTo(0, i * c); g.lineTo(w, i * c); g.stroke(); } });
  hlT.wrapS = hlT.wrapT = THREE.RepeatWrapping; hlT.repeat.set(2.75, 8.9);
  const floorM = new THREE.MeshPhysicalMaterial({ map: hlT, roughness: 0.16, metalness: 0.1, clearcoat: 0.9, clearcoatRoughness: 0.08 });
  const S = wingShell5(sx, HL5.doors, 'HIGH LIMIT', 'Blinds 2.5K/5K and 5K/10K · luck games', '#ffd66b', floorM);
  const { brass, glow } = mat5(), Y = UP5;
  // velvet ropes along the walkway, a host podium by the first door, chandeliers (glow only, no extra lights)
const velvet = new THREE.MeshStandardMaterial({ color: 0x7a0f1c, roughness: 0.7 });
  if (lite) { const host = new THREE.Mesh(new RoundedBoxGeometry(0.7, 1.15, 1.2, 3, 0.08), M.wood); host.position.set(-35.4, Y + 0.58, -25.6); add(shadowy(host)); const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), glow); hl.position.set(-35.4, Y + 1.3, -25.6); add(hl); }
  else {   // the host's lectern: a panelled front, a sloped top with the guest book open on it, and a brass reading lamp
    const h = new THREE.Group(), B = (w, y, d, m, x, yy, z, rz) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, y, d, 3, Math.min(w, y, d) * 0.3), m); o.position.set(x, yy, z); if (rz) o.rotation.z = rz; h.add(o); return o; }; h.position.set(-35.4, Y + 0.05, -25.6); add(h);
    B(0.66, 0.1, 1.06, M.dark, 0, 0.05, 0); B(0.52, 0.96, 0.92, M.wood, 0, 0.56, 0); B(0.6, 0.04, 1.0, brass, 0, 0.12, 0); B(0.6, 0.05, 1.0, brass, 0, 1.04, 0); B(0.62, 0.05, 1.04, M.wood, 0, 1.14, 0, -0.24); B(0.05, 0.05, 1.0, brass, -0.28, 1.23, 0);
    B(0.03, 0.62, 0.66, M.dark, 0.262, 0.58, 0); for (const k of [-1, 1]) { B(0.03, 0.025, 0.7, brass, 0.275, 0.58 + k * 0.32, 0); B(0.03, 0.66, 0.025, brass, 0.275, 0.58, k * 0.34); }
    const em = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), brass); em.scale.set(0.25, 1.3, 1); em.position.set(0.29, 0.58, 0); h.add(em);
    for (const k of [-1, 1]) B(0.36, 0.022, 0.24, M.white, 0, 1.18, k * 0.125, -0.24); B(0.4, 0.014, 0.54, velvet, 0, 1.166, 0, -0.24);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.2, 1.2, 0.42], [-0.22, 1.5, 0.42], [-0.12, 1.66, 0.4], [0.04, 1.6, 0.3]].map(v => new THREE.Vector3(...v))), 20, 0.013, 8), brass); h.add(arm);
    const sh = turned6([[0.02, 0.1], [0.05, 0.09], [0.1, 0.04], [0.13, 0]], brass, 0, 28); sh.position.set(0.04, 1.52, 0.29); sh.material = brass; h.add(sh); const bl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), glow); bl.position.set(0.04, 1.53, 0.29); h.add(bl); shadowy(h);
  }
  solids.push({ x: -35.4, z: -25.6, rx: 0.4, rz: 0.6, lvl: 1 });
  // velvet ropes that hang between two brass posts on either side of each door
  for (const [a, b] of HL5.doors) for (const [p, q] of [[a - 1.5, a - 0.25], [b + 0.25, b + 1.5]]) {
    for (const zz of [p, q]) { inst('hl5stan', () => lite ? new THREE.CylinderGeometry(0.05, 0.12, 1.0, 12) : turned6([[0.17, -0.5], [0.175, -0.47], [0.15, -0.44], [0.06, -0.42], [0.03, -0.38], [0.027, 0.36], [0.045, 0.38], [0.045, 0.43], [0.026, 0.45], [0.026, 0.5]], null, 1, 24).geometry, brass, M4(-35.9, Y + 0.55, zz)); inst('hl5ball', () => new THREE.SphereGeometry(0.055, 16, 12), brass, M4(-35.9, Y + 1.08, zz), { noShadow: true }); }
    const L = []; for (let k = 0; k <= 10; k++) { const u = k / 10; L.push(new THREE.Vector3(-35.9, Y + 0.95 - 0.22 * (1 - Math.pow(2 * u - 1, 2)), p + (q - p) * u)); } add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 24, 0.028, 10), velvet));
  }
  for (const z of [-27.5, -17, -6.5]) {
    const x = -42.5, top = Y + WING5.roomTop;
    for (let r = 0; r < 3; r++) { const rad = 1.3 - r * 0.35, y = top - 0.6 - r * 0.35; const rg = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.035, 8, 48), brass); rg.rotation.x = Math.PI / 2; rg.position.set(x, y, z); add(rg);
      for (let k = 0; k < 16 - r * 4; k++) { const a = k / (16 - r * 4) * Math.PI * 2; inst('hl5cr', () => new THREE.OctahedronGeometry(0.06), glow, M4(x + Math.cos(a) * rad, y - 0.18, z + Math.sin(a) * rad, 0, 0, 0, 1, 2.2, 1), { noShadow: true }); } }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 8), brass); rod.position.set(x, top - 0.3, z); add(rod);
  }
  // art on the outer wall between the tables, and a quiet bar cart
  for (const z of [-22.3, -11.8, -1.2]) { const fr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 2.2), brass); fr.position.set(-47.9, Y + 2.3, z); add(fr); const pc = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.3), new THREE.MeshStandardMaterial({ color: [0x1f3a5a, 0x5a1f2a, 0x2a4a2a][Math.abs(Math.round(z)) % 3], roughness: 0.8 })); pc.position.set(-47.85, Y + 2.3, z); pc.rotation.y = Math.PI / 2; add(pc); }
  // the luck corner between the two tables: a big Money Wheel on the outer wall and three high-limit game cabinets facing it
  if (window.FELT_GAMES && typeof ngSix === 'function') {
    const put = (o, ry, stand) => { o.rotation.y = ry; o.updateMatrixWorld(); o.userData.P = o.matrixWorld.clone(); o.userData.lvl = 1; o.userData.stand = stand; o.userData.label = 'HIGH LIMIT ' + (o.userData.label || ''); };
    put(ngSix({ game: 'six', x: -46.6, z: -17, y: Y, lvl: 1 }), Math.PI / 2, [2.6, 0]);
    for (const [gm, x, z, ry] of [['hilo', -43.4, -21.6, 0], ['vpoker', -43.4, -12.4, Math.PI]]) { const o = cardTable6({ game: gm, x, z, y: Y, lvl: 1, ry }), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.copy(cpWorld(o, 0, 0, -0.7)); d.rotation.y = ry; d.scale.setScalar(1.05); add(d); shadowy(o); o.userData.label = 'HIGH LIMIT ' + o.userData.label; }
    solids.push({ x: -46.8, z: -17, rx: 0.8, rz: 1.4, lvl: 1 });
  }
  hlLux5();
  // spots where guests stand and watch the high-stakes action
  HL5_SPOTS();
}
// the salon's signature pieces: a gold-leaf coffered ceiling and a lit vault case of giant gold chips at the far end
function hlLux5() {
  try {
    const { brass } = mat5(), W = WING5, Y = UP5, top = Y + W.roomTop - 0.02, x0 = -W.outer + 0.1, x1 = -W.face - 0.2, xm = (x0 + x1) / 2, dep = x1 - x0, len = W.z1 - W.z0;
    const leaf = canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#f6d993'); gr.addColorStop(1, '#a87a2c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.globalAlpha = 0.12; for (let k = 0; k < 220; k++) { g.fillStyle = k % 2 ? '#fff6d8' : '#6a4a14'; g.fillRect(Math.random() * w, Math.random() * h, 18 + Math.random() * 30, 18 + Math.random() * 30); } g.globalAlpha = 1;
      g.strokeStyle = '#3a2a12'; g.lineWidth = 22; g.strokeRect(0, 0, w, h); g.strokeStyle = '#e8c878'; g.lineWidth = 5; g.strokeRect(30, 30, w - 60, h - 60); });
    leaf.wrapS = leaf.wrapT = THREE.RepeatWrapping; leaf.repeat.set(3, Math.round(len / 3.6));
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(dep, len), new THREE.MeshStandardMaterial({ map: leaf, emissiveMap: leaf, emissive: 0xffe0a0, emissiveIntensity: 0.32, roughness: 0.35, metalness: 0.5 }));
    cl.rotation.x = Math.PI / 2; cl.position.set(xm, top, (W.z0 + W.z1) / 2); cl.userData.ceil = true; add(cl);
    // the vault case against the far wall: glass box, brass frame, pyramids of giant gold and black chips, lit from inside
    const z = W.z1 - 0.75, cx = xm, cw = Math.min(6, dep - 1.4), g = new THREE.Group(); g.position.set(cx, Y, z); add(g);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.9, 1.0), new THREE.MeshPhysicalMaterial({ color: 0x0c0a09, roughness: 0.2, clearcoat: 1 })); plinth.position.y = 0.45; g.add(plinth);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.1, 1.9, 0.9), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.12, depthWrite: false })); gl.position.y = 1.9; g.add(gl);
    for (const [fx, fy, fw, fh] of [[-cw / 2, 1.9, 0.06, 1.95], [cw / 2, 1.9, 0.06, 1.95], [0, 2.87, cw, 0.06], [0, 0.93, cw, 0.06]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.95), brass); f.position.set(fx, fy, 0); g.add(f); }
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.2, 1.8), new THREE.MeshBasicMaterial({ color: 0x2a1c08, toneMapped: false })); inner.position.set(0, 1.9, -0.43); g.add(inner);
    const goldC = new THREE.MeshStandardMaterial({ color: 0xe2b64a, metalness: 1, roughness: 0.25, emissive: 0x3a2400, emissiveIntensity: 0.4 }), blackC = new THREE.MeshStandardMaterial({ color: 0x141414, metalness: 0.3, roughness: 0.35 });
    const chipG = new THREE.CylinderGeometry(0.22, 0.22, 0.07, 28);
    for (let p = 0; p < 3; p++) { const px = (p - 1) * (cw / 3.2); for (let lay = 0; lay < 4; lay++) for (let c = 0; c <= 3 - lay; c++) { const h = 3 + ((p * 7 + lay * 3 + c) % 5); for (let q = 0; q < h; q++) { const m = new THREE.Mesh(chipG, (q + p) % 3 ? goldC : blackC); m.position.set(px + (c - (3 - lay) / 2) * 0.46, 0.97 + lay * 0.0 + q * 0.072 + lay * 0.55 * 0, -0.15 + lay * 0.12 - 0.2, 0); m.position.z = -0.2 + lay * 0.14; m.position.y = 0.97 + q * 0.072 + (lay ? 0 : 0); g.add(m); } } }
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(cw * 0.7, 0.32), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('HIGH LIMIT  ·  ONE OF ONE', '#f3d58a', 1024, 120) })); plate.position.set(0, 0.6, 0.51); g.add(plate);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.3, 0.05), new THREE.MeshBasicMaterial({ color: 0xffd98a, toneMapped: false })); glow.position.set(0, 2.82, 0.3); glow.rotation.x = Math.PI / 2; g.add(glow);
    solids.push({ x: cx, z, rx: cw / 2 + 0.1, rz: 0.6, lvl: 1 });
  } catch (e) { console.warn('hl lux', e); }
}
function HL5_SPOTS() { HL_SPOTS5.length = 0; for (const z of [-27.5, -6.5]) for (const [dx, dz, f] of [[3.6, 2.6, -2.2], [3.6, -2.6, -0.9]]) HL_SPOTS5.push({ x: -42.5 + dx, z: z + dz, face: f }); }

// ---------- upstairs: axe throwing (left gallery) and archery (right gallery) ----------
function targetTex5(mode) {
  return canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); drawTarget5(g, w / 2, h / 2, w * 0.47, mode); });
}
// shared by the 3D boards and the 2D game: archery = 10 coloured rings, axe = painted rings on end-grain wood
function drawTarget5(g, cx, cy, R, mode) {
  if (mode === 'archery') {
    const cols = ['#f2f0ea', '#f2f0ea', '#1c1c1c', '#1c1c1c', '#2f74c8', '#2f74c8', '#d8342c', '#d8342c', '#f6c63a', '#f6c63a'];
    for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(cx, cy, R * (1 - k / 10), 0, Math.PI * 2); g.fillStyle = cols[k]; g.fill(); g.strokeStyle = k === 2 || k === 3 ? '#777' : '#2228'; g.lineWidth = Math.max(1, R / 160); g.stroke(); }
    g.beginPath(); g.moveTo(cx - R * 0.03, cy); g.lineTo(cx + R * 0.03, cy); g.moveTo(cx, cy - R * 0.03); g.lineTo(cx, cy + R * 0.03); g.strokeStyle = '#333'; g.stroke();
  } else {
    const gr = g.createRadialGradient(cx, cy, R * 0.1, cx, cy, R); gr.addColorStop(0, '#d6b07a'); gr.addColorStop(1, '#a57a45'); g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(90,55,20,.35)'; for (let k = 1; k < 24; k++) { g.lineWidth = 1 + (k % 3); g.beginPath(); g.arc(cx + Math.sin(k) * 3, cy + Math.cos(k) * 3, R * k / 24, 0, Math.PI * 2); g.stroke(); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3; g.strokeStyle = 'rgba(60,35,10,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * 0.3, cy + Math.sin(a) * R * 0.3); g.lineTo(cx + Math.cos(a + 0.05) * R * 0.95, cy + Math.sin(a + 0.05) * R * 0.95); g.stroke(); }
    for (const [r, c] of [[0.8, '#1d1d1d'], [0.6, '#c8202f'], [0.4, '#1d1d1d'], [0.2, '#2f74c8']]) { g.beginPath(); g.arc(cx, cy, R * r, 0, Math.PI * 2); g.strokeStyle = c; g.lineWidth = R * 0.035; g.stroke(); }
    g.beginPath(); g.arc(cx, cy, R * 0.12, 0, Math.PI * 2); g.fillStyle = '#2f74c8'; g.fill();
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.strokeStyle = '#3a2412'; g.lineWidth = R * 0.05; g.stroke();
  }
}
if (typeof window !== 'undefined') window.FELT_TARGET = drawTarget5;
function range5(mode) {
  const { brass } = mat5(), xs = mode === 'axe' ? [-41, -31.5] : [31.5, 41], cx = (xs[0] + xs[1]) / 2, Z = WALL_Z + 0.25;
  const g = new THREE.Group(); g.position.set(cx, UP5, Z); g.userData = { kind: mode, label: mode === 'axe' ? 'AXE THROWING' : 'ARCHERY', lvl: 1, stand: [mode === 'axe' ? xs[1] - cx : xs[0] - cx, 4.9], face: mode === 'axe' ? xs[1] - cx : xs[0] - cx, boards: [mode === 'axe' ? { x: xs[0] - cx, y: 1.75, z: 0.39, nz: 1, R: 0.752 } : { x: xs[1] - cx, y: 1.55, z: 1.24, nz: 1, R: 0.641 }] }; add(g); picks.push(g);
  const tex = targetTex5(mode), metal = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.5, metalness: 0.7 });
  const plank = floorTexOf((c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#6b4a2c', '#5e3f24', '#73502f', '#664628'][i % 4]; c.fillRect(i * w / 8, 0, w / 8, h); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(i * w / 8, 0, 2, h); } noise(c, w, h, 4000, 0.06); });
  for (const x of xs) {
    const lx = x - cx;
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.2), repMat(plank, 3.6, 4.2, 2.2)); lane.rotation.x = -Math.PI / 2; lane.position.set(lx, 0.045, 2.1); g.add(lane);
    const line = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.02, 0.08), mode === 'axe' ? new THREE.MeshBasicMaterial({ color: 0xc8202f }) : brass); line.position.set(lx, 0.055, 4.4); g.add(line);
    if (mode === 'axe') {
      const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 0.2), new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 0.9 })); back.position.set(lx, 1.9, 0.05); g.add(back);
      for (let k = 0; k < 5; k++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.62, 0.05), new THREE.MeshStandardMaterial({ color: k % 2 ? 0x6a4a2c : 0x5c3f24, roughness: 0.9 })); pl.position.set(lx, 0.55 + k * 0.66, 0.18); g.add(pl); }
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.16, 48), new THREE.MeshStandardMaterial({ color: 0x8a5e32, roughness: 0.8 })); bd.rotation.x = Math.PI / 2; bd.position.set(lx, 1.75, 0.3); g.add(bd);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.88, 64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(lx, 1.75, 0.39); g.add(face);
      // a couple of axes stuck in the board
      if (x !== xs[0]) for (const [ax, ay, rz] of [[0.25, 1.95, 0.5], [-0.35, 1.5, -0.3]]) { if (!lite) { axeStuck6(g, lx + ax, ay, rz); continue; } const hd = new THREE.Group(); hd.position.set(lx + ax, ay, 0.4); hd.rotation.z = rz; g.add(hd);
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.75, 8), new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7 })); handle.rotation.x = Math.PI / 2; handle.position.z = 0.4; hd.add(handle);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.03), new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.9, roughness: 0.25 })); blade.position.set(0, 0.05, 0.05); hd.add(blade); }
      // cage: black posts and mesh between the lanes
      for (const sx of [-1.85, 1.85]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.4, 0.1), metal); post.position.set(lx + sx, 1.7, 4.2); g.add(post);
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), lite ? new THREE.MeshStandardMaterial({ color: 0x15171a, transparent: true, opacity: 0.45, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.6 }) : net6()); mesh.rotation.y = Math.PI / 2; mesh.position.set(lx + sx, 1.7, 2.1); g.add(mesh);
        const top = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 4.3), metal); top.position.set(lx + sx, 3.35, 2.1); g.add(top);
        solids.push({ x: cx + lx + sx, z: Z + 2.1, rx: 0.08, rz: 2.15, lvl: 1 });
      }
      axeLane6(g, lx, x === xs[0]);
    } else {
      // a straw boss on an easel with the target face
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.45, 40), new THREE.MeshStandardMaterial({ color: 0xc9a35a, roughness: 1 })); boss.rotation.x = Math.PI / 2; boss.position.set(lx, 1.55, 1.0); boss.rotation.z = 0; g.add(boss);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.75, 64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(lx, 1.55, 1.24); g.add(face);
      for (const sx of [-0.6, 0.6]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 0.08), new THREE.MeshStandardMaterial({ color: 0x6b4a2c })); leg.position.set(lx + sx, 1.2, 1.05); leg.rotation.x = -0.12; g.add(leg); }
      const leg3 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.08), new THREE.MeshStandardMaterial({ color: 0x6b4a2c })); leg3.position.set(lx, 1.1, 0.5); leg3.rotation.x = 0.35; g.add(leg3);
      if (x !== xs[1]) for (const [ax, ay] of [[0.12, 1.62], [-0.2, 1.4], [0.3, 1.3]]) { const ar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.7, 6), new THREE.MeshStandardMaterial({ color: 0x2a2a2a })); ar.rotation.x = Math.PI / 2; ar.position.set(lx + ax, ay, 1.55); g.add(ar);
        const fl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.12), new THREE.MeshStandardMaterial({ color: 0xd8342c })); fl.position.set(lx + ax, ay, 1.85); g.add(fl); }
      // hay bales either side and a bow rack by the line
      for (const sx of [-1.6, 1.6]) { const hay = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.55, 1.4, 2, 0.08), lite ? new THREE.MeshStandardMaterial({ color: 0xc9a35a, roughness: 1 }) : straw6()); hay.position.set(lx + sx, 0.28, 0.9); g.add(hay); }
      solids.push({ x: cx + lx, z: Z + 1.0, rx: 1.9, rz: 0.9, lvl: 1 });
      archLane6(g, lx);
    }
  }
  if (mode === 'archery') bowRack6(g, 0, 0.7);
  // one lamp washes both lanes
  if (!lite) { const lamp = new THREE.SpotLight(0xffe2b0, 110, 16, 0.75, 0.55, 1.5); lamp.position.set(cx, UP5 + 4.6, Z + 5.2); lamp.target.position.set(cx, UP5 + 1.4, Z); scene.add(lamp, lamp.target); }
  sign(mode === 'axe' ? 'AXE THROWING' : 'ARCHERY', mode === 'axe' ? xs[1] : xs[0], UP5 + 4.6, Z + 0.1, mode === 'axe' ? '#ff9a6b' : '#7fe0d6', 4.4);
  hoverRing(g, 4.5, 1.6);
  shadowy(g); return g;
}
// the overlook: high tables and stools along the bridge rail, a pair of potted palms, a telescope-style viewer
function overlook5() {
  const { brass } = mat5(), wood = M.wood;
  for (const x of [-12.5, -4.5, 4.5, 12.5]) {
    inst('ol5top', () => new THREE.CylinderGeometry(0.55, 0.55, 0.06, 28), wood, M4(x, UP5 + 1.08, -30.4));
    inst('ol5leg', () => new THREE.CylinderGeometry(0.05, 0.05, 1.05, 10), brass, M4(x, UP5 + 0.53, -30.4), { noShadow: true });
    inst('ol5base', () => new THREE.CylinderGeometry(0.3, 0.3, 0.04, 20), brass, M4(x, UP5 + 0.02, -30.4), { noShadow: true });
    for (const dx of [-0.85, 0.85]) { inst('ol5stool', () => new THREE.CylinderGeometry(0.24, 0.22, 0.1, 20), M.leather, M4(x + dx, UP5 + 0.78, -30.6)); inst('ol5sleg', () => new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), brass, M4(x + dx, UP5 + 0.38, -30.6), { noShadow: true }); }
    solids.push({ x, z: -30.4, r: 1.15, lvl: 1 });
  }
  const pot = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 }), leaf = new THREE.MeshStandardMaterial({ color: 0x2f6e45, roughness: 0.8 });
  for (const [x, z] of [[-15, -34], [15, -34], [-46, -38.6], [46, -38.6], [-20, -38.6], [20, -38.6]]) {
    inst('apot', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(x, UP5 + 0.55, z));
    plant5(x, UP5 + 1.0, z, x * 7 + z);
    solids.push({ x, z, rx: 0.8, rz: 0.8, lvl: 1 });
  }
  // framed art along the wings and benches to sit and look down on the floor
  const artCols = ['#2b4a6b', '#6b2b3a', '#2b6b55', '#6b5a2b', '#3a2b6b'];
  let k = 0;
  for (const sx of [-1, 1]) for (const z of [-30, -22, -10, -2]) {
    const x = sx * (WALL_X - 0.12), c = artCols[k++ % artCols.length];
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 2.8), brass); fr.position.set(x, UP5 + 2.4, z); add(fr);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshStandardMaterial({ map: canvasTex(256, 180, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c); gr.addColorStop(1, '#111'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(233,201,138,${0.2 + Math.random() * 0.4})`; g.lineWidth = 2 + Math.random() * 5; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 0, Math.PI * (0.5 + Math.random())); g.stroke(); } }), roughness: 0.7 }));
    art.position.set(x - sx * 0.05, UP5 + 2.4, z); art.rotation.y = -sx * Math.PI / 2; add(art);
    if (z === -22 || z === -2) { inst('bn5', () => new RoundedBoxGeometry(0.7, 0.45, 2.2, 2, 0.08), M.leather, M4(sx * (WALL_X - 2.6), UP5 + 0.45, z)); solids.push({ x: sx * (WALL_X - 2.6), z, rx: 0.45, rz: 1.2, lvl: 1 }); }
  }
}

// ---------- main-floor dressing: wall sconces, jackpot boards over the slot pods, art, velvet ropes ----------
function decor5() {
  const { brass, glow } = mat5();
  const shade = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffd9a0, emissiveIntensity: 1.4, roughness: 0.6 });
  // sconces every few metres along the walls at head height (two per bay, between the columns)
  const sc = (x, z, ry) => {
    inst('sc5plate', () => new RoundedBoxGeometry(0.34, 0.6, 0.06, 2, 0.02), brass, M4(x, 3.0, z, 0, ry, 0));
    inst('sc5arm', () => new THREE.CylinderGeometry(0.025, 0.025, 0.35, 8), brass, M4(x + Math.sin(ry) * 0.18, 3.0, z + Math.cos(ry) * 0.18, Math.PI / 2, ry, 0), { noShadow: true });
    inst('sc5shade', () => new THREE.CylinderGeometry(0.12, 0.2, 0.32, 18, 1, true), shade, M4(x + Math.sin(ry) * 0.36, 3.22, z + Math.cos(ry) * 0.36, 0, ry, 0), { noShadow: true });
  };
  for (let z = -27; z <= 33; z += 6) { if (z > -31 && z < 3) { sc(-WALL_X + 0.08, z, Math.PI / 2); } if ((z < WIN5.z0 - 0.5 || z > WIN5.z1 + 0.5) && (z < -17 || z > -7)) sc(WALL_X - 0.08, z, -Math.PI / 2); if (z > 3) sc(-WALL_X + 0.08, z, Math.PI / 2); }
  for (const x of [-42, -30, -18, 18, 30, 42]) sc(x, FRONT_Z + 0.02, Math.PI);
  // progressive jackpot boards over each slot pod: a lit two-sided sign whose number keeps climbing
  const boards = [];
  [[30.5, -21, 'FELT 777'], [41.5, -21, 'DIAMOND'], [30.5, -7, 'LUCKY 7s'], [41.5, 6.5, 'GOLD RUSH']].forEach(([x, z, nm], i) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const b = { c, t, nm, v: 25000 + i * 13750 + Math.floor(Math.random() * 4000), col: ['#ff4f6b', '#7fe0d6', '#ffd66b', '#b38cff'][i] }; boards.push(b);
    for (const ry of [Math.PI / 2, -Math.PI / 2]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.06), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(x + (ry > 0 ? 0.11 : -0.11), 4.3, z); f.rotation.y = ry; add(f); }
    const box = new THREE.Mesh(new RoundedBoxGeometry(0.2, 1.25, 3.6, 2, 0.05), M.wood); box.position.set(x, 4.3, z); add(box);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 10), brass); pole.position.set(x, 3.0, z); add(pole);
  });
  const drawB = b => { const g = b.c.getContext('2d'), w = b.c.width, h = b.c.height; g.fillStyle = '#07080c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = b.col; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = b.col; g.font = '800 34px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.nm + ' · JACKPOT', w / 2, 44);
    g.fillStyle = '#fff3c8'; g.font = '800 64px Inter, Arial'; g.shadowColor = b.col; g.shadowBlur = 16; g.fillText(b.v.toLocaleString('en-US'), w / 2, 108); g.shadowBlur = 0; b.t.needsUpdate = true; };
  boards.forEach(drawB);
  let lastB = 0; anim.push(t => { if (t - lastB < 1600) return; lastB = t; boards.forEach(b => { b.v += 3 + Math.floor(Math.random() * 40); drawB(b); }); });
  // framed art on the right wall under the wing, beside the slot pods
  const artCols = ['#3a2350', '#1f3b5a', '#5a2a1f'];
  [-25, -3].forEach((z, k) => {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 3.0), brass); fr.position.set(WALL_X - 0.1, 3.4, z); add(fr);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.9), new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasTex(320, 220, (g, w, h) => { const gr = g.createRadialGradient(w * 0.4, h * 0.4, 10, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#e9c98a'); gr.addColorStop(0.35, artCols[k]); gr.addColorStop(1, '#0b0b10'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { g.strokeStyle = `rgba(255,236,200,${0.1 + Math.random() * 0.3})`; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.bezierCurveTo(Math.random() * w, Math.random() * h, Math.random() * w, Math.random() * h, Math.random() * w, Math.random() * h); g.stroke(); } }) }));
    art.position.set(WALL_X - 0.15, 3.4, z); art.rotation.y = -Math.PI / 2; add(art);
  });
  // velvet ropes at the poker room door and in front of the Grand Wheel
  const velvet = new THREE.MeshStandardMaterial({ color: 0x7a1020, roughness: 0.7 });
  const rope = (pts) => { for (let i = 0; i < pts.length; i++) { const [x, z] = pts[i]; inst('vr5post', () => new THREE.CylinderGeometry(0.05, 0.07, 1.0, 12), brass, M4(x, 0.5, z), { noShadow: true }); inst('vr5base', () => new THREE.CylinderGeometry(0.2, 0.22, 0.05, 18), brass, M4(x, 0.03, z), { noShadow: true }); inst('vr5top', () => new THREE.SphereGeometry(0.08, 12, 8), brass, M4(x, 1.02, z), { noShadow: true });
      if (i) { const [px, pz] = pts[i - 1], mx = (x + px) / 2, mz = (z + pz) / 2, L = Math.hypot(x - px, z - pz); const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(px, 0.92, pz), new THREE.Vector3(mx, 0.6, mz), new THREE.Vector3(x, 0.92, z)); const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.035, 6, false), velvet); add(m); void L; } } };
  rope([[-24.3, -15.2], [-21.5, -15.2]]); rope([[-24.3, -4.8], [-21.5, -4.8]]);
for (const z of [-15.2, -4.8]) solids.push({ x: -22.9, z, rx: 1.45, rz: 0.12 });
}

// for tests: flood both floors' walk grids from the doors / the bridge and count what you can't get to
function navReach5() {
  const out = {};
  for (const [lv, sx, sz] of [[0, 0, 30], [1, 0, -31.5]]) {
    const N = navBuild(lv), seen = new Uint8Array(N.nx * N.nz), [i0, j0] = navCell(sx, sz); let st = navNearestIn(N, i0, j0), n = 0, tot = 0;
    if (lv === 0) NAV = N;
    const q = st ? [st[1] * N.nx + st[0]] : []; if (st) seen[q[0]] = 1;
    while (q.length) { const c = q.pop(); n++; const ci = c % N.nx, cj = (c / N.nx) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = ci + a, jj = cj + b; if (ii < 0 || jj < 0 || ii >= N.nx || jj >= N.nz) continue; const k = jj * N.nx + ii; if (N.free[k] && !seen[k]) { seen[k] = 1; q.push(k); } } }
    const isl = []; for (let k = 0; k < N.free.length; k++) if (N.free[k]) { tot++; if (!seen[k]) isl.push([+(N.x0 + (k % N.nx + 0.5) * N.cs).toFixed(1), +(N.z0 + (((k / N.nx) | 0) + 0.5) * N.cs).toFixed(1)]); }
    if (!lv) window.__navCut = isl;
    out[lv ? 'up' : 'floor'] = { free: tot, reach: n, cut: isl.length, sample: isl.slice(0, 8) };
  }
  NAVS = []; NAV = null; return out;
}
function navNearestIn(N, i, j) { if (N.free[j * N.nx + i]) return [i, j]; for (let r = 1; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < N.nx && b < N.nz && N.free[b * N.nx + a]) return [a, b]; } return null; }

/* ---------- the pit boss (Dec 17 spec: living casino): strolls the Table Games aisle, stops to watch each game ---------- */
function pitBoss5() {
  const a = avatar({ body: 'b_tux' }, { seed: 'pitboss' }); a.scale.setScalar(1.02); add(a); a.userData.dyn = true;
  const stops = [[-35.7, -6, Math.PI / 2], [-35.7, -14, -Math.PI / 2], [-35.7, -22, Math.PI / 2], [-35.7, -14, Math.PI / 2]];   // face a table at each stop
  const S = { i: 0, wait: 2500, x: stops[0][0], z: stops[0][1] }; a.position.set(S.x, 0, S.z); rigSet(a, 'look');
  let last = performance.now();
  anim.push(t => {
    const dt = Math.min(100, t - last); last = t; const [tx, tz, face] = stops[S.i];
    if (S.wait > 0) { S.wait -= dt; a.rotation.y += ((face - a.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * 0.05; if (S.wait <= 0) S.i = (S.i + 1) % stops.length; return; }
    const dx = tx - S.x, dz = tz - S.z, d = Math.hypot(dx, dz), sp = 0.0011 * dt;
    if (d < sp) { S.x = tx; S.z = tz; S.wait = 3500 + Math.random() * 3000; rigSet(a, 'look'); }
    else { S.x += dx / d * sp; S.z += dz / d * sp; a.rotation.y = Math.atan2(dx, dz); }
    a.position.set(S.x, 0, S.z);
  });
}

// ---------- Christmas dressing (5.35): garlands with lights along the balconies, the arches and the doors, wreaths on the columns ----------
function xmasDecor5() {
  try {
    const leaf = new THREE.MeshStandardMaterial({ color: 0x1f4a2a, roughness: 0.85 }), leaf2 = new THREE.MeshStandardMaterial({ color: 0x163a20, roughness: 0.9 });
    const bow = new THREE.MeshStandardMaterial({ color: 0xb3121f, roughness: 0.45, metalness: 0.1 });
    const swagG = new THREE.Group(), bulbs = [], CH = ceilH();
    const tube = (pts, rad, m) => { const c = new THREE.CatmullRomCurve3(pts); const me = new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(8, pts.length * 4), rad, 6, false), m); swagG.add(me); return c; };
    // a run of swags from a to b at height y: each span sags in the middle, with a bulb every half metre and a bow at each hang point
    const run = (ax, az, bx, bz, y, span) => {
      const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / (span || 4)));
      for (let k = 0; k < n; k++) {
        const pts = []; for (let j = 0; j <= 8; j++) { const u = (k + j / 8) / n, sag = Math.sin(j / 8 * Math.PI) * 0.5; pts.push(new THREE.Vector3(ax + (bx - ax) * u, y - sag, az + (bz - az) * u)); }
        const c = tube(pts, 0.11, k % 2 ? leaf : leaf2), m = Math.round(L / n / 0.5);
        for (let j = 1; j < m; j++) bulbs.push(c.getPoint(j / m).add(new THREE.Vector3(0, -0.1, 0)));
        const hp = pts[0]; const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bow); b.position.copy(hp); swagG.add(b);
      }
    };
    const Y = UP5 - 0.45;
    run(-33.7, -29, -33.7, 2, Y); run(33.7, -29, 33.7, 28, Y); run(-16, -29.2, 16, -29.2, Y);
    run(-14, FRONT_Z - 0.45, 14, FRONT_Z - 0.45, 6.6, 3.5);
    // along every section archway's curve
    for (const [x, z, ry, span] of ARCH5) {
      const r = span / 2 + 0.38, pts = []; for (let j = 0; j <= 24; j++) { const a = j / 24 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * r, 4.6 + Math.sin(a) * r, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(x, 0, z))); }
      const c = tube(pts, 0.14, leaf); for (let j = 1; j < 26; j++) bulbs.push(c.getPoint(j / 26));
    }
    add(swagG); mergeStatic(swagG);
    // the lights: four colours split over two sets that twinkle in turn
    const cols = [0xffd27a, 0xff3b3b, 0x3ddc84, 0xfff3d6], geo = new THREE.SphereGeometry(0.075, 8, 6);
    const sets = [0, 1].map(() => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), Math.ceil(bulbs.length / 2) + 1); m.count = 0; m.frustumCulled = false; add(m); return m; });
    bulbs.forEach((p, i) => { const m = sets[i % 2]; m.setMatrixAt(m.count, M4(p.x, p.y, p.z)); m.setColorAt(m.count, new THREE.Color(cols[(i >> 1) % 4])); m.count++; });
    for (const m of sets) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    anim.push(t => { const ph = Math.floor(t / 900) % 2; sets[0].material.color.setScalar(ph ? 1 : 0.45); sets[1].material.color.setScalar(ph ? 0.45 : 1); });
    // wreaths on the room's columns, facing the floor
    const ring = new THREE.TorusGeometry(0.42, 0.13, 8, 20), knot = new THREE.SphereGeometry(0.11, 8, 6), W = WALL_X;
    const spots = []; for (const z of [-6, 6, 18, 30]) spots.push([-W + 0.9, z, 1], [W - 0.9, z, -1]);
    for (const [x, z] of [[LOOP.x0 - 0.9, LOOP.z1 + 0.9], [LOOP.x1 + 0.9, LOOP.z1 + 0.9]]) spots.push([x, z, 0]);
    for (const [x, z, sd] of spots) {
      if (Math.abs(x) > 40 && z < 2) continue;
      const fx = sd ? x + sd * 0.62 : x, fz = sd ? z : z + 0.62, ry = sd ? sd * Math.PI / 2 : 0;
      inst('xwr5', () => ring, leaf, M4(fx, 4.0, fz, 0, ry, 0), { noShadow: true });
      inst('xwb5', () => knot, bow, M4(fx, 3.62, fz + (sd ? 0 : 0.08)), { noShadow: true });
    }
    void CH;
  } catch (e) { console.warn('xmasDecor5', e); }
}

// ---------- zones (5.37): brass posts at the corners of a feature area ----------
const ZONES5 = [
  [-16.4, -5.6, -23.4, -8.6],   // Chess Lounge (with the Give Me Money board): its floor is the marble checkerboard
  [10.6, 16.9, 27.4, 31.6]    // Race Book terminals by the doors (Money Row moved to the Grand Promenade; Blast Off has its own lit launch floor)
];
function zones5() {
  try {
    const { brass } = mat5();
    for (const [x0, x1, z0, z1] of ZONES5) { if (FRONT_Z > 80 && x0 === 10.6) continue;   // the Race Book moved into the Sportsbook
      for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
        inst('zn5post', () => new THREE.CylinderGeometry(0.06, 0.08, 1.0, 12), brass, M4(cx, 0.5, cz), { noShadow: true });
        inst('zn5base', () => new THREE.CylinderGeometry(0.2, 0.22, 0.05, 18), brass, M4(cx, 0.03, cz), { noShadow: true });
        inst('zn5top', () => new THREE.SphereGeometry(0.09, 12, 8), brass, M4(cx, 1.03, cz), { noShadow: true });
      }
    }
  } catch (e) { console.warn('zones5', e); }
}

// ---------- the entrance hall (5.40): the floor grew 12 m toward the doors; a botanical garden bed on each side of the marble walk, the way the big Vegas resorts greet you ----------
/* ---------------- the Grand Promenade (the big update): a new front hall between the doors and the casino floor ----------------
   You walk in past the gardens to a dancing fountain, with the Chip Bank's columned front straight ahead,
   the Trading Exchange on the left and the Sportsbook on the right. Aisles either side of the bank lead on to the floor. */
const PROM5 = { bank: { x: 0, z: 6, w: 26, d: 20, h: 10 }, ex: { x: -36, z: 96.5, w: 28, d: 24, h: 9.5 }, sb: { x: 35.5, z: 97, w: 30, d: 25, h: 10.5 }, fountain: { x: -37, z: 62, r: 3.4 } };
function grandHall5() {
  if (typeof bankHall5 !== 'function' || FRONT_Z < 80) return;
  try {
    const P = PROM5, { brass } = mat5();
    exchangeRoom5({ x: P.ex.x, z: P.ex.z, ry: Math.PI / 2, w: P.ex.w, d: P.ex.d, h: P.ex.h, shell: true });
    sportsRoom5({ x: P.sb.x, z: P.sb.z, ry: -Math.PI / 2, w: P.sb.w, d: P.sb.d, h: P.sb.h, shell: true });
    bankHall5({ x: P.bank.x, z: P.bank.z, ry: 0, w: P.bank.w, d: P.bank.d, h: P.bank.h, open: true });
    const label = (txt, col, w, h, sub) => new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(txt, col, 1024, Math.round(1024 * h / w), sub) });
    // a lit marquee over a room's door, on the outside: (x, z) = door centre, ry = which way the door faces
    const marquee = (x, z, ry, txt, col, sub) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.7), label(txt, col, 9, 1.7, sub)); sg.position.set(0, 6.1, 0.22); g.add(sg);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(9.3, 2.0, 0.14), brass); fr.position.set(0, 6.1, 0.12); g.add(fr);
      for (const sx of [-1, 1]) { const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 4.6, 20), brass); pil.position.set(sx * 3.3, 2.3, 0.35); g.add(pil); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffe2a8, toneMapped: false })); lamp.position.set(sx * 3.3, 4.85, 0.35); g.add(lamp); }
      const c = Math.cos(ry), s = Math.sin(ry); for (const sx of [-1, 1]) solids.push({ x: x + sx * 3.3 * c + 0.35 * s, z: z - sx * 3.3 * s + 0.35 * c, r: 0.36 });
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), new THREE.MeshStandardMaterial({ color: col === '#7fe0a8' ? 0x0f2a1c : 0x10182a, roughness: 0.9 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.014, 1.8); g.add(rug);
    };
    marquee(P.ex.x + P.ex.d / 2, P.ex.z, Math.PI / 2, 'TRADING EXCHANGE', '#7fe0a8', 'stocks  \u00B7  live markets');
    marquee(P.sb.x - P.sb.d / 2, P.sb.z, -Math.PI / 2, 'SPORTSBOOK', '#8fb8ff', 'every game  \u00B7  live odds');
    // the Chip Bank: a temple front of tall columns, a pediment and a gold name, facing the doors
    const B = P.bank, fz = B.z + B.d / 2, marble = surfMat5(marblePro5('calacatta', 2), 6, 6, 3, { roughness: 0.28 });
    const colH = 9.2, nC = 8, span = B.w - 1.6;
    for (let k = 0; k < nC; k++) { if (k === 3 || k === 4) continue; const x = -span / 2 + k * span / (nC - 1);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, colH, 24), marble); shaft.position.set(x, colH / 2 + 0.3, fz + 2.2); add(shadowy(shaft));
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 1.5), marble); base.position.set(x, 0.15, fz + 2.2); add(base);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 1.5), brass); cap.position.set(x, colH + 0.45, fz + 2.2); add(cap);
      solids.push({ x, z: fz + 2.2, rx: 0.8, rz: 0.8 }); }
    const ent = new THREE.Mesh(new THREE.BoxGeometry(B.w + 0.8, 1.0, 3.2), marble); ent.position.set(0, colH + 1.1, fz + 1.62); add(ent);
    const name = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.0), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, map: canvasTex(1400, 100, (g, W, H) => { g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 74px "Cormorant Garamond", Georgia, serif'; g.shadowColor = '#ffcf6a'; g.shadowBlur = 18; g.fillStyle = '#f6d27a'; g.fillText('F E L T   C H I P   B A N K', W / 2, H / 2 + 4); }) }));
    name.position.set(0, colH + 1.1, fz + 3.27); add(name);
    const tri = new THREE.Shape(); tri.moveTo(-(B.w + 0.8) / 2, 0); tri.lineTo((B.w + 0.8) / 2, 0); tri.lineTo(0, 3.0); tri.lineTo(-(B.w + 0.8) / 2, 0);
    const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 3.2, bevelEnabled: false }), surfMat5(marblePro5('calacatta', 2), 1, 1, 4, { roughness: 0.3 })); ped.position.set(0, colH + 1.6, fz); add(ped);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.16, 40), [new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.8, roughness: 0.3 }), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9ae4c'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.strokeStyle = '#8a6420'; g.lineWidth = 10; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 8, k * Math.PI / 4, k * Math.PI / 4 + 0.3); g.stroke(); } g.beginPath(); g.arc(w / 2, h / 2, w * 0.32, 0, 7); g.lineWidth = 4; g.stroke(); g.fillStyle = '#5a3e10'; g.font = '900 110px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(w, 0); g.scale(-1, 1); g.fillText('F', w / 2, h / 2 + 6); }) }), brass]); disc.rotation.x = Math.PI / 2; disc.position.set(0, colH + 2.6, fz + 3.25); add(disc);
    const rate = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.2), label('YOUR CHIPS GROW HERE', '#f6d27a', 5.4, 1.2, 'deposit  \u00B7  earn interest  \u00B7  withdraw any time')); rate.position.set(0, colH - 0.35, fz + 1.2); add(rate);
    const stepM = marble.clone(); stepM.color.multiplyScalar(0.62);
    for (let k = 0; k < 3; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(B.w + 1.6 - k * 0.8, 0.02, 4.2 - k * 1.1), stepM); st.position.set(0, 0.01 + k * 0.012, fz + 2.2); add(st); }
    // the dancing fountain in front of the bank
    const F = P.fountain, pool = new THREE.Group(); pool.position.set(F.x, 0, F.z); add(pool);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(F.r, 0.22, 12, 80), marble); rim.rotation.x = Math.PI / 2; rim.position.y = 0.55; pool.add(rim);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(F.r, F.r + 0.1, 0.55, 80, 1, true), marble); wall.position.y = 0.275; pool.add(wall);
    const water = new THREE.Mesh(new THREE.CircleGeometry(F.r - 0.05, 64), new THREE.MeshPhysicalMaterial({ color: 0x1d5f7a, roughness: 0.05, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.46; pool.add(water);
    const glowM = new THREE.MeshBasicMaterial({ color: 0x8fe0ff, transparent: true, opacity: 0.25, toneMapped: false }); const glow = new THREE.Mesh(new THREE.CircleGeometry(F.r - 0.2, 48), glowM); glow.rotation.x = -Math.PI / 2; glow.position.y = 0.47; pool.add(glow);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.3, 0.5, 40), marble); bowl.position.y = 1.6; pool.add(bowl); const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.4, 20), marble); stem.position.y = 0.8; pool.add(stem);
    const NJ = 16, jetM = new THREE.MeshBasicMaterial({ color: 0xd8f4ff, transparent: true, opacity: 0.7, toneMapped: false, depthWrite: false });
    const jets = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.09, 1, 8, 1, true).translate(0, 0.5, 0), jetM, NJ + 1); jets.frustumCulled = false; pool.add(jets);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), eu = new THREE.Euler();
    anim.push(t => { const tt = t / 1000; if (!pool.visible) return;
      for (let k = 0; k < NJ; k++) { const a = k / NJ * Math.PI * 2, wave = 0.5 + 0.5 * Math.sin(tt * 1.6 - k * 0.9 + Math.sin(tt * 0.3) * 3), hgt = 0.6 + 3.4 * wave * wave;
        pos.set(Math.cos(a) * (F.r - 0.8), 0.46, Math.sin(a) * (F.r - 0.8)); eu.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18); q.setFromEuler(eu); sc.set(1, hgt, 1); m4.compose(pos, q, sc); jets.setMatrixAt(k, m4); }
      pos.set(0, 1.85, 0); q.identity(); sc.set(1.6, 2.4 + 1.6 * (0.5 + 0.5 * Math.sin(tt * 0.8)), 1.6); m4.compose(pos, q, sc); jets.setMatrixAt(NJ, m4); jets.instanceMatrix.needsUpdate = true;
      glowM.opacity = 0.18 + 0.12 * Math.sin(tt * 1.3); });
    solids.push({ x: F.x, z: F.z, r: F.r + 0.35 });
    // the Chip Cascade: a giant chandelier of glass chips spiralling down from the ceiling over the fountain (one of a kind)
    { const CH = ceilH(), NC = 420, cas = new THREE.Group(); cas.position.set(F.x, 0, F.z); add(cas);
      const cols = [0xff5a6e, 0xffc94a, 0x5fe6d6, 0x8f7bff, 0xf4f1ea, 0x47d08a];
      const chipM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.88 });
      const chips = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 20), chipM, NC); chips.frustumCulled = false; const c = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
      for (let i = 0; i < NC; i++) { const u = i / NC, y = CH - 0.6 - u * 3.0, r = 6.2 * (1 - u) ** 0.8 + 0.6, a = i * 2.39996; v.set(Math.cos(a) * r, y, Math.sin(a) * r); e.set(Math.PI / 2 + Math.sin(i) * 0.5, a, Math.cos(i * 1.7) * 0.5); q.setFromEuler(e); m4.compose(v, q, one); chips.setMatrixAt(i, m4); c.setHex(cols[i % cols.length]); chips.setColorAt(i, c); }
      cas.add(chips);
      const crown = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.16, 10, 96), brass); crown.rotation.x = Math.PI / 2; crown.position.y = CH - 0.35; cas.add(crown);
      const crown2 = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.1, 8, 64), brass); crown2.rotation.x = Math.PI / 2; crown2.position.y = CH - 0.35; cas.add(crown2);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, sp = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.08), brass); sp.position.set(Math.cos(a) * 5, CH - 0.35, Math.sin(a) * 5); sp.rotation.y = -a; cas.add(sp); }
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe6a8, toneMapped: false })); core.position.y = CH - 3.8; cas.add(core);
      anim.push(t => { cas.rotation.y = t * 0.00006; chipM.emissiveIntensity = 0.5 + 0.12 * Math.sin(t * 0.0012); }); }
    // the promenade floor inlay and the way-finding words
    const ib = (txt, x, z, w, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 8), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(1024, 128, (g, W, H) => { g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 64px "Cormorant Garamond", Georgia, serif'; g.fillStyle = '#d9b66a'; g.fillText(txt, W / 2, H / 2 + 3); }) })); m.rotation.x = -Math.PI / 2; m.rotation.z = ry || 0; m.position.set(x, 0.02, z); add(m); };
    ib('\u25C0  TRADING EXCHANGE', -10.5, 101.5, 7); ib('SPORTSBOOK  \u25B6', 10.5, 101.5, 6);
  } catch (e) { console.warn('promenade', e); }
}
// ---------- the High Roller entrance: a one-of-one private lift on the left wall, between the Luck Room and the Card Pit ----------
// Gold doors under a lit crown sign, two giant gold chip-stack columns, and a red carpet with velvet ropes. Stepping in
// takes you straight up to the High Limit salon.
const HR5 = { x: -47.72, z: 24 };   // between the wall columns at z 18 and 30
function hrEntrance5() {
  try {
    const { brass } = mat5(), g = doorway(scene, HR5.x, HR5.z, { kind: 'hrlift', label: 'High Roller lift', stand: [2.9, 0] }, 'HIGH ROLLER', 'Private lift · High Limit salon', '#ffd66b', 'classic');
    g.rotation.y = Math.PI / 2;
    const L = (lx, y, lz) => new THREE.Vector3(HR5.x + lz, y, HR5.z - lx);   // door-local -> world
    const gold = new THREE.MeshStandardMaterial({ color: 0xf2c55a, metalness: 1, roughness: 0.2, emissive: 0x3a2600, emissiveIntensity: 0.45 });
    // black lacquer doors with gold edges instead of the green ones
    g.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0x0f6b3a) o.material = new THREE.MeshPhysicalMaterial({ color: 0x0b0a09, roughness: 0.25, clearcoat: 1 }); });
    // a tall gilded surround and the crown sign
    const sur = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.6, 5.2), new THREE.MeshPhysicalMaterial({ color: 0x14100c, roughness: 0.3, clearcoat: 0.8 })); sur.position.copy(L(0, 3.3, -0.12)); add(sur);
    for (const sd of [-1, 1]) { const pil = new THREE.Mesh(new THREE.BoxGeometry(0.36, 6.6, 0.36), gold); pil.position.copy(L(sd * 2.45, 3.3, 0.05)); add(pil); }
    const lint = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.34, 5.3), gold); lint.position.copy(L(0, 6.7, 0.05)); add(lint);
    const crown = new THREE.Group(); crown.position.copy(L(0, 7.35, 0.2)); crown.rotation.y = Math.PI / 2; add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.34, 28, 1, true), gold); crown.add(band);
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, pt = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.48, 8), gold); pt.position.set(Math.cos(a) * 0.6, 0.38, Math.sin(a) * 0.6); crown.add(pt);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075), new THREE.MeshBasicMaterial({ color: k % 2 ? 0xff3a4a : 0x4ab0ff, toneMapped: false })); gem.position.set(Math.cos(a) * 0.64, 0, Math.sin(a) * 0.64); crown.add(gem); }
    anim.push(t => { crown.rotation.y = Math.PI / 2 + t * 0.0004; });
    // two giant gold chip-stack columns
    const edge = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#d9a73a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff6dc'; for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 8, 10, 14, h - 20); x.fillStyle = '#7a5410'; x.fillRect(0, 0, w, 4); x.fillRect(0, h - 4, w, 4); });
    edge.wrapS = edge.wrapT = THREE.RepeatWrapping; edge.repeat.set(3, 12);
    const face = canvasTex(256, 256, (x, w) => { x.fillStyle = '#d9a73a'; x.beginPath(); x.arc(128, 128, 128, 0, 7); x.fill(); x.fillStyle = '#fff6dc'; for (let k = 0; k < 8; k++) { x.save(); x.translate(128, 128); x.rotate(k * Math.PI / 4); x.fillRect(-14, -128, 28, 34); x.restore(); }
      x.fillStyle = '#1a1206'; x.beginPath(); x.arc(128, 128, 72, 0, 7); x.fill(); x.fillStyle = '#ffd66b'; x.font = '700 64px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HR', 128, 132); });
    const colM = [new THREE.MeshStandardMaterial({ map: edge, metalness: 0.75, roughness: 0.3, emissive: 0x2a1a00, emissiveIntensity: 0.4 }), new THREE.MeshStandardMaterial({ map: face, metalness: 0.6, roughness: 0.3 }), new THREE.MeshStandardMaterial({ color: 0x8a6420 })];
    for (const sd of [-1, 1]) { const w = L(sd * 3.7, 0, 1.0);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.82, 4.6, 40), colM); col.position.set(w.x, 2.3, w.z); col.rotation.y = sd; add(col); shadowy(col);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.22, 40), colM); top.position.set(w.x + 0.04, 4.72, w.z); top.rotation.set(0.05, 0.6, 0.06); add(top);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.3, 40), brass); base.position.set(w.x, 0.15, w.z); add(base);
      solids.push({ x: w.x, z: w.z, r: 1.15 }); }
    // the red carpet with gold borders, and velvet ropes on brass posts
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 2.2), new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = '#7a0c16'; x.fillRect(0, 0, w, h); x.globalAlpha = 0.12; for (let i = 0; i < 4000; i++) { x.fillStyle = i % 2 ? '#000' : '#ff6a6a'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } x.globalAlpha = 1; x.strokeStyle = '#e9bd55'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20); x.lineWidth = 2; x.strokeRect(22, 22, w - 44, h - 44); }) }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(HR5.x + 4.4, 0.022, HR5.z); add(rug); rug.receiveShadow = true;
    const velvet = new THREE.MeshStandardMaterial({ color: 0x9a0f1e, roughness: 0.7 });
    for (const sd of [-1, 1]) { const pts = [];
      for (let k = 0; k < 4; k++) { const w = L(sd * 1.25, 0, 2.6 + k * 1.9); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.0, 10), brass); post.position.set(w.x, 0.5, w.z); add(post);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), brass); ball.position.set(w.x, 1.04, w.z); add(ball); const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 16), brass); ft.position.set(w.x, 0.025, w.z); add(ft); pts.push(w); }
      for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], m = a.clone().add(b).multiplyScalar(0.5); const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a.x, 0.95, a.z), new THREE.Vector3(m.x, 0.62, m.z), new THREE.Vector3(b.x, 0.95, b.z));
        add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.03, 6), velvet)); } }
  } catch (e) { console.warn('hrEntrance5', e); }
}

// the Card Pit (the big update): the seven quick dealer games in two facing rows under one sign, front left of the casino
// floor. Six are real dealer tables (half-moon, leather rail, the game's own printed layout, a dealer, chairs, the right
// gear: shoe, shuffler or dice cup); Pull Tabs is a lit ticket machine. Click any of them to play.
const CARDPIT5 = { x0: -45, x1: -27, z: 40.4, gap: 6.2, R: 1.75, games: [['war', '#7a1e2a', 'CASINO WAR'], ['reddog', '#8a2a1a', 'RED DOG'], ['tcp', '#1e4f7a', 'THREE CARD POKER'], ['lir', '#2a6a3a', 'LET IT RIDE'], ['uth', '#14553f', 'ULTIMATE HOLD\u2019EM'], ['paigow', '#5a2a6a', 'PAI GOW POKER'], ['pulltab', '#8a6a1a', 'PULL TABS']] };
// printed cloth for each game: same canvas frame as the blackjack cloth (flat dealer edge along the top, seats round the arc)
function cpLayoutTex(key, col, title) {
  return canvasTex(1024, 512, (g, w, h) => {
    const c = new THREE.Color(col), gr = g.createRadialGradient(w / 2, 0, 60, w / 2, 0, w / 1.6);
    gr.addColorStop(0, '#' + c.clone().offsetHSL(0, 0.02, 0.07).getHexString()); gr.addColorStop(1, '#' + c.clone().offsetHSL(0, 0, -0.08).getHexString());
    g.fillStyle = gr; g.fillRect(0, 0, w, h); noise(g, w, h, 18000, 0.045);
    const cx = w / 2, gold = 'rgba(240,210,140,';
    const arcText = (txt, r, size, alpha) => { g.save(); g.fillStyle = gold + alpha + ')'; g.font = '700 ' + size + 'px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const n = txt.length, span = Math.min(Math.PI * 0.8, n * size * 0.6 / r); for (let k = 0; k < n; k++) { const a = Math.PI / 2 + span / 2 - (k + 0.5) * span / n; g.save(); g.translate(cx + Math.cos(a) * r, Math.sin(a) * r); g.rotate(a - Math.PI / 2); g.fillText(txt[k], 0, 0); g.restore(); } g.restore(); };
    const ring = r => { g.strokeStyle = gold + '.45)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, 0, r, 0, Math.PI); g.stroke(); };
    // a betting spot: circle (or box) with its label, rotated to face the seat
    const spot = (a, r, label, o) => { o = o || {}; const off = o.off || 0, x = cx + Math.cos(a) * r - Math.sin(a) * off, y = Math.sin(a) * r + Math.cos(a) * off, s = o.s || 30;
      g.save(); g.translate(x, y); g.rotate(a - Math.PI / 2); g.strokeStyle = gold + '.85)'; g.lineWidth = 3;
      if (o.box) { g.strokeRect(-s * 1.1, -s * 0.7, s * 2.2, s * 1.4); } else if (o.dia) { g.beginPath(); g.moveTo(0, -s); g.lineTo(s, 0); g.lineTo(0, s); g.lineTo(-s, 0); g.closePath(); g.stroke(); } else { g.beginPath(); g.arc(0, 0, s, 0, 7); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, s - 6, 0, 7); g.stroke(); }
      g.fillStyle = gold + '.9)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + (label.length > 4 ? 11 : label.length > 2 ? 14 : 24) + 'px Georgia, serif'; g.fillText(label, 0, 1); g.restore(); };
    const seats = f => { for (let i = 0; i < 5; i++) f((i + 0.5) / 5 * Math.PI); };
    arcText(title, 170, 34, 0.9);
    if (key === 'war') { arcText('HIGH CARD WINS  \u00B7  WIN PAYS 1 TO 1', 228, 17, 0.6); ring(262); arcText('ON A TIE: GO TO WAR OR SURRENDER HALF', 292, 16, 0.55); seats(a => { spot(a, 410, 'BET', { s: 36 }); spot(a, 410, 'WAR', { s: 30, off: 82 }); }); }
    if (key === 'reddog') { arcText('SPREAD 1 PAYS 5  \u00B7  2 PAYS 4  \u00B7  3 PAYS 2  \u00B7  4 OR MORE PAYS 1', 228, 15, 0.6); ring(262); arcText('RAISE UP TO YOUR BET BEFORE THE THIRD CARD', 292, 15, 0.55); seats(a => { spot(a, 430, 'BET', { s: 32 }); spot(a, 345, 'RAISE', { s: 26 }); }); }
    if (key === 'tcp') { arcText('DEALER QUALIFIES WITH QUEEN HIGH', 226, 17, 0.6); ring(258); arcText('PAIR PLUS: PAIR 1 \u00B7 FLUSH 4 \u00B7 STRAIGHT 6 \u00B7 TRIPS 30 \u00B7 STR FLUSH 40', 288, 13, 0.55); seats(a => { spot(a, 448, 'PAIR+', { s: 27, dia: true }); spot(a, 380, 'ANTE', { s: 27 }); spot(a, 318, 'PLAY', { s: 24, box: true }); }); }
    if (key === 'lir') { arcText('TENS OR BETTER 1 \u00B7 TWO PAIR 2 \u00B7 TRIPS 3 \u00B7 STRAIGHT 5 \u00B7 FLUSH 8', 226, 14, 0.6); ring(256); arcText('FULL HOUSE 11 \u00B7 QUADS 50 \u00B7 STRAIGHT FLUSH 200 \u00B7 ROYAL 1000', 284, 13, 0.55); seats(a => { spot(a, 450, '$', { s: 26 }); spot(a, 388, '2', { s: 24 }); spot(a, 328, '1', { s: 22 }); }); }
    if (key === 'uth') { arcText('DEALER OPENS WITH A PAIR OR BETTER', 226, 17, 0.6); ring(258); arcText('BLIND PAYS ON A STRAIGHT OR BETTER \u00B7 TRIPS PAYS ON TRIPS OR BETTER', 288, 13, 0.55); seats(a => { spot(a, 452, 'TRIPS', { s: 24 }); spot(a, 388, 'ANTE', { s: 23, off: -27 }); spot(a, 388, 'BLIND', { s: 23, off: 27 }); spot(a, 322, 'PLAY', { s: 22, box: true }); }); }
    if (key === 'dragontiger') { arcText('HIGH CARD WINS EVEN MONEY  \u00B7  A TIE RETURNS HALF', 214, 15, 0.6); const box = (px, y, s, label, sub, fill) => { g.fillStyle = fill; g.strokeStyle = gold + '.95)'; g.lineWidth = 3.5; g.beginPath(); g.roundRect(cx + px - s * 1.15, y - s * 1.15, s * 2.3, s * 2.3, 10); g.fill(); g.stroke(); g.fillStyle = gold + '1)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + (s > 45 ? 25 : 19) + 'px Georgia, serif'; g.fillText(label, cx + px, y - s * 0.72); g.font = '700 14px Georgia, serif'; g.fillText(sub, cx + px, y + s * 0.82); }; box(-136, 366, 54, 'DRAGON', '1 to 1', '#a31a1acc'); box(136, 366, 54, 'TIGER', '1 to 1', '#b8741acc'); box(0, 340, 36, 'TIE', '11 to 1', '#12603fcc'); box(0, 430, 36, 'SUITED', '50 to 1', '#3a2a78cc'); }
    if (key === 'mstud') { arcText('PAIR OF JACKS 1 \u00B7 TWO PAIR 2 \u00B7 TRIPS 3 \u00B7 STRAIGHT 4 \u00B7 FLUSH 6', 218, 14, 0.7); arcText('FULL HOUSE 10 \u00B7 QUADS 40 \u00B7 STRAIGHT FLUSH 100 \u00B7 ROYAL 500', 240, 14, 0.7); seats(a => { spot(a, 452, 'ANTE', { s: 28 }); spot(a, 384, '1ST', { s: 25, off: 64 }); spot(a, 384, '2ND', { s: 25 }); spot(a, 384, '3RD', { s: 25, off: -64 }); }); }
    if (key === 'hilo') { arcText('HIGHER OR LOWER?  \u00B7  A MATCH COUNTS FOR BOTH  \u00B7  ACES HIGH', 226, 16, 0.6); ring(256); seats(a => spot(a, 440, 'BET', { s: 32 })); }
    if (key === 'vpoker') { arcText('ROYAL 800 \u00B7 STRAIGHT FLUSH 50 \u00B7 QUADS 25 \u00B7 FULL HOUSE 9 \u00B7 FLUSH 6', 218, 14, 0.7); arcText('STRAIGHT 4 \u00B7 TRIPS 3 \u00B7 TWO PAIR 2 \u00B7 JACKS OR BETTER 1', 240, 14, 0.7); ring(262); seats(a => spot(a, 452, 'BET', { s: 32 })); }
    if (key === 'paigow') { arcText('HIGH HAND MUST OUTRANK LOW HAND', 226, 17, 0.6); ring(258); arcText('WIN BOTH HANDS TO WIN \u00B7 5% COMMISSION \u00B7 COPIES GO TO THE DEALER', 288, 13, 0.55);
      seats(a => { spot(a, 440, 'BET', { s: 30 }); spot(a, 360, 'HIGH', { s: 20, box: true, off: -24 }); spot(a, 360, 'LOW', { s: 14, box: true, off: 22 }); });
      g.strokeStyle = gold + '.7)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, 70, 38, 0, 7); g.stroke(); g.fillStyle = gold + '.8)'; g.font = '700 16px Georgia'; g.textAlign = 'center'; g.fillText('\u2666  7 CARDS  \u2666', cx, 76); }
  });
}
function cpDealerTable(g, key, col, title) {
  const P = g.userData.P, R0 = CARDPIT5.R, wood = M.wood, dark = M.dark;
  const s = new THREE.Shape(); s.absarc(0, 0, R0, 0, Math.PI, false); s.lineTo(R0, 0);
  const fm = M.felt.clone(); fm.color = new THREE.Color(0xffffff); fm.map = cpLayoutTex(key, col, title);
  const top = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 40 }), fm); fitUV(top.geometry, R0, -R0, R0, 0); top.rotation.x = -Math.PI / 2; top.position.y = 0.92; top.rotation.z = Math.PI; g.add(top);
  const arc = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI; arc.push(new THREE.Vector3(Math.cos(a) * (R0 + 0.1), 0, Math.sin(a) * (R0 + 0.1))); }
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc), 90, 0.14, 12, false), M.leather); rail.position.y = 1.07; g.add(rail);
  const body = new THREE.Mesh(new RoundedBoxGeometry(2 * R0 + 0.26, 0.75, 1.0, 4, 0.08), wood); body.position.set(0, 0.42, 0.3); g.add(body);
  { const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * (R0 - 0.07), 0, Math.sin(a) * (R0 - 0.07))); } trimAlong(g, pts, false, [], 1.02); }
  // dealer side: chip rack, then the game's own gear
  const tray = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.08, 0.34, 3, 0.03), dark); tray.position.set(0, 1.0, -0.13); g.add(tray);
  for (let k = 0; k < 5; k++) chipStack(P, -0.44 + k * 0.22, -0.13, 6 + (k % 3), k, 1.0);
  if (key === 'war' || key === 'reddog') { const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.2, 0.5, 3, 0.04), dark); shoe.position.set(R0 - 0.45, 1.07, 0.05); shoe.rotation.y = -0.3; g.add(shoe);
    const disc = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.16, 0.36, 2, 0.03), new THREE.MeshPhysicalMaterial({ color: 0x9fb7c9, roughness: 0.05, transparent: true, opacity: 0.35 })); disc.position.set(-R0 + 0.45, 1.05, 0.05); g.add(disc); }
  if (key === 'tcp' || key === 'uth' || key === 'lir') { const sh = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.34, 0.42, 3, 0.04), dark); sh.position.set(R0 - 0.5, 0.88, -0.25); g.add(sh);
    const led = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.05), new THREE.MeshBasicMaterial({ color: 0x3ddc84, toneMapped: false })); led.position.set(R0 - 0.5, 1.0, -0.035); g.add(led); }
  if (key === 'paigow') { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.16, 20), M.metal); cup.position.set(R0 - 0.55, 1.05, 0.1); g.add(cup);
    for (let d = 0; d < 3; d++) { const die = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.06, 0.06, 2, 0.01), M.white || new THREE.MeshStandardMaterial({ color: 0xf2f2f2 })); die.position.set(R0 - 0.85 + d * 0.08, 1.0, 0.2 + (d % 2) * 0.05); die.rotation.y = d; g.add(die); } }
  if (key === 'lir') for (let i = 0; i < 2; i++) card(g, -0.12 + i * 0.24, 0.42, 0, false, 0.98);
  if (key === 'uth') for (let i = 0; i < 5; i++) card(g, -0.44 + i * 0.22, 0.5, 0, false, 0.98);
  // seats: five, with a pair of face-down cards at each
  g.userData.seats = []; g.userData.dealer = [0, -0.7];
  for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * Math.PI, cx = Math.cos(a) * (R0 + 0.8), cz = Math.sin(a) * (R0 + 0.8); chair(P, cx, cz, Math.atan2(cx, cz) + Math.PI); g.userData.seats.push([cx, cz]);
    if (i % 2 === 0 && key !== 'dragontiger' && (key !== 'mstud' || i !== 2)) { card(g, Math.cos(a) * 1.0 - 0.06, Math.sin(a) * 0.95, a, false, 0.98); card(g, Math.cos(a) * 1.0 + 0.06, Math.sin(a) * 0.95 + 0.03, a + 0.12, false, 0.985); } }
  const top2 = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.42), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(title, '#f3d58a', 512, 112) })); top2.position.set(0, 2.7, -0.95); g.add(top2);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), M.metal); pole.position.set(0, 1.7, -1.0); g.add(pole);
  hoverRing(g, R0 + 0.85, R0 + 0.85); decal(M.contact, g.position.x, g.position.z, 5, 4, g.position.y + 0.02);
}
// Pull Tabs: a lit ticket machine with four price bins behind glass
function cpPullTabs(g, title) {
  const cab = slotMaterials().cab, trim = slotMaterials().trim, Wd = 1.6, gold = '#f3d58a';
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(new RoundedBoxGeometry(Wd + 0.08, 0.16, 0.9, 3, 0.04), slotMaterials().well, 0, 0.08, -0.4);
  part(new RoundedBoxGeometry(Wd, 2.3, 0.8, 3, 0.06), cab, 0, 1.31, -0.42);
  const bins = ['#c0392b', '#2e86de', '#27ae60', '#8e44ad'], prices = (window.FELT_PULLTAB && window.FELT_PULLTAB.PRICES) || [10, 25, 100, 500];
  for (let i = 0; i < 4; i++) { const x = -0.54 + i * 0.36;
    part(new THREE.BoxGeometry(0.3, 0.5, 0.04), new THREE.MeshStandardMaterial({ color: bins[i], roughness: 0.45, emissive: new THREE.Color(bins[i]), emissiveIntensity: 0.3 }), x, 1.55, 0.0);
    for (let k = 0; k < 4; k++) part(new THREE.BoxGeometry(0.24, 0.012, 0.1), M.white || trim, x, 1.33 + k * 0.012, 0.04);
    part(new THREE.PlaneGeometry(0.3, 0.14), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(String(prices[i]), gold, 160, 72) }), x, 1.92, 0.0); }
  part(new THREE.PlaneGeometry(Wd - 0.14, 0.95), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, transparent: true, opacity: 0.1, depthWrite: false }), 0, 1.68, 0.02);
  part(new THREE.BoxGeometry(Wd - 0.1, 0.03, 0.04), trim, 0, 1.18, 0.0);
  part(new RoundedBoxGeometry(0.5, 0.06, 0.18, 2, 0.02), trim, 0, 1.0, 0.05);   // ticket slot
  part(new THREE.PlaneGeometry(Wd - 0.06, 0.42), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(title, gold, 512, 140, 'TEAR \u00B7 MATCH \u00B7 WIN') }), 0, 2.68, -0.01);
  for (const sx of [-1, 1]) part(new THREE.BoxGeometry(0.03, 2.4, 0.03), glowM5(gold), sx * (Wd / 2 + 0.01), 1.3, -0.01);
  if (typeof ticket6 === 'function') ticket6(g);
  g.userData.seats = []; hoverRing(g, 1.2, 1.0); decal(M.contact, g.position.x, g.position.z - 0.4, 2.2, 1.6);
}
function glowM5(c) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(c), toneMapped: false }); }
function cardPit5() {
  try {
    const C = CARDPIT5, cx = (C.x0 + C.x1) / 2;
    // the pit rug
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(C.x1 - C.x0 + 6, 12), new THREE.MeshStandardMaterial({ map: canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#2a0c10'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d1a55c'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68); g.fillStyle = '#46161c'; for (let i = 0; i < 26; i++) for (let j = 0; j < 12; j++) { g.save(); g.translate(60 + i * 36, 60 + j * 36); g.rotate(Math.PI / 4); g.fillRect(-6, -6, 12, 12); g.restore(); } }), roughness: 0.95 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(cx, 0.017, C.z); add(rug);
    const n = C.games.length, rowA = Math.ceil(n / 2);
    C.games.forEach(([key, col, title], i) => {
      const back = i >= rowA, k = back ? i - rowA : i, cnt = back ? n - rowA : rowA, span = (cnt - 1) * C.gap, x = cx - span / 2 + k * C.gap, face = back ? -1 : 1;
      const mach = key === 'pulltab', z = C.z + (back ? -3.4 : 3.4) + (mach ? 1.0 * face : 0);
      const g = tableGroup(x, z, { kind: 'cardgame', game: key, label: title }); g.rotation.y = back ? Math.PI : 0; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone();
      if (mach) { cpPullTabs(g, title); g.userData.stand = [0, 1.3 * face]; solids.push({ x, z: z - 0.42 * face, rx: 0.9, rz: 0.5 }); }
      else { cpDealerTable(g, key, col, title); g.userData.stand = [0, (C.R + 1.6) * face]; solids.push({ x, z: z + 0.55 * face, rx: C.R + 0.15, rz: 0.95 }); }
      if (g.userData.dealer) { const [dx, dz] = g.userData.dealer, w = new THREE.Vector3(dx, 0, dz).applyMatrix4(g.userData.P), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.set(w.x, 0, w.z); d.rotation.y = back ? Math.PI : 0; d.scale.setScalar(1.05); add(d); }
      shadowy(g);
    });
    // the hanging sign over the pit
    for (const sd of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.35), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('CARD PIT', '#f3d58a', 1024, 154, 'war \u00B7 red dog \u00B7 three card \u00B7 let it ride \u00B7 ultimate \u00B7 pai gow \u00B7 pull tabs') })); m.position.set(cx, 5.2, C.z + sd * 0.03); if (sd < 0) m.rotation.y = Math.PI; add(m); }
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = 5.85, y1 = ceilH(); p.scale.y = y1 - y0; p.position.set(cx + sx * 3.6, (y0 + y1) / 2, C.z); add(p); }
  } catch (e) { console.warn('card pit', e); }
}
// ---------- Card Pit with real chips (Dec 21): sit at the centre seat of a dealer table, your chips on the rail, and
// drag them onto the game's own printed spots. Spots are the cloth's canvas spots for the centre seat (canvas 1024 x 512
// over a 3.5 m half-disc, so 1 px = 3.5/1024 m; the centre seat's spots sit on the table's +z axis).
const CP_PX = 3.5 / 1024;
const CP_SPOTS = { dragontiger: [['dragon', -136, 366, 54], ['tiger', 136, 366, 54], ['tie', 0, 340, 36], ['suited', 0, 430, 36]], mstud: [['bet', 0, 452, 28], ['r0', -64, 384, 25], ['r1', 0, 384, 25], ['r2', 64, 384, 25]], war: [['bet', 0, 410, 36], ['raise', -82, 410, 30]], reddog: [['bet', 0, 430, 32], ['raise', 0, 345, 26]], tcp: [['ante', 0, 380, 27], ['pp', 0, 448, 27], ['play', 0, 318, 26]],
  lir: [['bet', 0, 450, 26], ['b2', 0, 388, 24], ['b1', 0, 328, 22]], uth: [['ante', -27, 388, 23], ['blind', 27, 388, 23], ['trips', 0, 452, 24], ['play', 0, 322, 26]], paigow: [['bet', 0, 440, 30]], hilo: [['bet', 0, 440, 32]], vpoker: [['bet', 0, 452, 32]] };
// a phone held upright: the panel covers the bottom third, so these pieces are framed a little higher or from further back
const PHONE6 = { sports: [[0, 4.4, 5.8], [0, 0.55, -1.0]], light: [[0, 3.5, 3.1], [0, 1.15, -0.62]], roller: [[0, 3.2, 4.0], [0, 1.3, -1.9]], toss: [[0.2, 4.3, 4.5], [0.2, 0.55, -1.3]] };
function cpTable(game) { if (game === 'race') return raceTable6(); if (game === 'bank') return BANK6.o; if (game === 'stocks') return EX6.o; if (game === 'sports') return SPT6.o; return picks.find(p => p.userData && (p.userData.kind === 'cardgame' || p.userData.kind === 'ng') && p.userData.game === game && p.userData.P) || null; }
function cpWorld(o, lx, ly, lz) { return new THREE.Vector3(lx, ly, lz).applyMatrix4(o.userData.P); }
// Baccarat and Sic Bo (Dec 22): the same idea on the arcade tables. Cells come from each cloth's own canvas.
// Baccarat cloth: 1024 x 560 over the 4.3 m half-moon (centre z -0.9), bands centred on the middle seat.
const BAC_PX = 4.3 / 1024, BAC_PZ = 2.15 / 560;
function bacCell(key, py0, py1, hw, cx) { cx = cx || 0; const cz = -0.9 + (py0 + py1) / 2 * BAC_PZ, hd = (py1 - py0) / 2 * BAC_PZ; return { key, x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, cx, cz }; }
// Sic Bo cloth: 1024 x 512 over a 3.3 x 1.5 m plane centred at z 0.1; the top of the canvas is the dealer's side.
function sbCell(key, px, py, w, h) { const X = v => (v / 1024 - 0.5) * 3.3, Z = v => 0.1 + (v / 512 - 0.5) * 1.5; return { key, x0: X(px), x1: X(px + w), z0: Z(py), z1: Z(py + h), cx: X(px + w / 2), cz: Z(py + h / 2) }; }
function cpDef(game) {
  if (game === 'rain') return rainDef6(); if (game === 'sky') return skyDef6(); if (game === 'card') return cardDef6(); if (game === 'statue') return statDef6(); if (game === 'sign') return signDef6(); if (game === 'show') return swDef6(); if (game === 'tour') return trDef6(); if (game === 'duel') return duDef6(); if (game === 'pent' || game === 'decor') return pentDef6(game); if (game === 'cars') return carDef6(); if (game === 'pets') return petDef6(); if (game === 'studio') return stuDef6(); if (game === 'auction') return aucDef6(); if (game === 'bingo') return bgDef6(); if (game === 'race') return raceDef6(); if (game === 'bank') return bankDef6(); if (game === 'stocks') return exDef6(); if (game === 'sports') return spDef6();
  if (game === 'shoot' || game === 'liar' || game === 'roller' || game === 'hoops' || game === 'moles' || game === 'air' || game === 'pool' || game === 'light') return { cells: [], y: 1, cap: 1, dealer: [0, 1, 0], cam: DEF6[game], acts: () => game === 'liar' ? { x: 0, z: 1.34, y: 1.07, w: 0.9 } : game === 'shoot' ? { x: 0, z: 1.42, y: 0.95, w: 1.2 } : game === 'roller' ? { x: 0, z: 1.5, y: 1.0, w: 1.1 } : game === 'hoops' ? { x: 0, z: 1.12, y: 1.3, w: 1.1 } : game === 'pool' ? { x: 0.3, z: 1.12, y: 0.98, w: 1.15 } : game === 'air' ? { x: 0, z: 1.3, y: 1.0, w: 1.1 } : game === 'light' ? { x: 0, z: 1.5, y: 1.0, w: 1.1 } : { x: 0, z: 0.88, y: 1.0, w: 1.2 }, home: { y: 1, at: () => ({ x: 0, z: 0 }) } };
  if (game === 'trophy') return { cells: [], y: 1.07, cap: 1, dealer: [0, 1.1, -0.6], cam: innerWidth < innerHeight * 0.8 ? [[0, 2.7, 5.6], [0, 2.0, -0.9]] : DEF6.trophy, fov: innerWidth < innerHeight * 0.8 ? 63 : 50, acts: () => ({ x: 0, z: 0.2, y: 1.06, w: 1.08, d: 0.4, rx: 0.8 }), home: { y: 1, at: () => ({ x: 0, z: 0 }) } };
  if (game === 'stacker' || game === 'toss') return { cells: [], y: 0.94, cap: 1, dealer: [0, 1, 0], cam: DEF6[game], acts: () => game === 'toss' ? (innerWidth < innerHeight * 0.8 ? { x: 0.55, z: 1.6, y: 0.99, w: 0.9 } : { x: 1.45, z: 0.95, y: 0.96, w: 0.9 }) : { x: 0, z: 1.35, y: 0.75, w: 1.3 }, home: { y: 1, at: () => ({ x: 0, z: 0 }) } };
  if (CP_SPOTS[game]) return {
    cells: CP_SPOTS[game].map(([key, px, r, s]) => { const cx = px * CP_PX, cz = r * CP_PX, h = Math.max(0.1, s * CP_PX * 1.15); return { key, x0: cx - h, x1: cx + h, z0: cz - h, z1: cz + h, cx, cz }; }),   // UTH's Ante sits left of the Blind as you face the dealer
    y: 1.052, cap: 7, dealer: [0, 1.05, -0.13], cam: DEF6[game] || [[0, 3.35, 3.3], [0, 0.95, 0.78]],
    acts: i => game === 'dragontiger' ? { x: i ? -1.14 : 1.14, z: 0.66 } : [{ x: 0.76, z: 1.2 }, { x: -0.76, z: 1.2 }, { x: 0.76, z: 0.95 }, { x: -0.76, z: 0.95 }][i % 4],
    // stacks ride the padded rail either side of your seat, leaving the spots in front of you clear
    home: { y: 1.2, at: (i) => { const b = Math.PI / 2 + (i % 2 ? 1 : -1) * (0.24 + Math.floor(i / 2) * 0.125); return { x: Math.cos(b) * 1.86, z: Math.sin(b) * 1.86 }; } } };
  if (game === 'baccarat') return {
    cells: [bacCell('tie', 256, 349, 0.42), bacCell('ppair', 232, 318, 0.25, -0.714), bacCell('bpair', 232, 318, 0.25, 0.714), bacCell('banker', 357, 450, 0.55), bacCell('player', 458, 545, 0.6)],
    y: 1.0, cap: 7, dealer: [0, 1.0, -0.75], cam: [[0, 3.3, 3.2], [0, 0.95, 0.2]], acts: i => ({ x: i % 2 ? -1.12 : 1.12, z: 0.36 }),
    home: { y: 1.15, at: (i) => { const b = Math.PI / 2 + (i % 2 ? 1 : -1) * (0.2 + Math.floor(i / 2) * 0.1); return { x: Math.cos(b) * 2.28, z: -0.9 + Math.sin(b) * 2.28 }; } } };
  if (game === 'sicbo') {
    const cells = SB_BOXES.map(b => sbCell(...b));
    return { cells, y: 0.906, cap: 7, dealer: [0, 1.0, -0.8], cam: [[0, 3.55, 1.95], [0, 0.9, 0.06]], acts: i => ({ x: i % 2 ? -0.82 : 0.82, z: -0.86 }),
      home: { y: 1.08, at: (i) => ({ x: (i % 2 ? 1 : -1) * (0.35 + Math.floor(i / 2) * 0.25), z: 1.02 }) } };
  }
  if (game === 'six') return {   // the Money Wheel: chips go on the seven symbols printed on its counter, the camera keeps the whole wheel in view
    cells: ['1', '2', '5', '10', '20', 'felt', 'star'].map((key, i) => { const X = v => (v / 768 - 0.5) * 2.4, x0 = X(8 + i * 108), x1 = X(108 + i * 108); return { key, x0, x1, z0: 0.62, z1: 1.08, cx: (x0 + x1) / 2, cz: 0.85 }; }),
    y: 0.992, cap: 2, dealer: [0, 1.0, 0.45], cam: [[0, 3.05, 4.7], [0, 2.1, 0.2]], tray: { w: 2.4, z0: 1.1, z1: 1.46, y: 0.99 }, acts: cpLedge(1.46, 0.99),
    home: { y: 0.992, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.28 }) } };
  if (CP_MACH[game]) {   // arcade cabinets and video poker: a chip tray slides out over the button deck, your chips either side of the BET box
    const S = CP_MACH[game], many = S.length > 1, side = [[-0.6, 1.02], [-0.36, 1.02], [0.36, 1.02], [0.6, 1.02], [-0.48, 0.74], [0.48, 0.74]];
    return { cells: S.map(([key], i) => { const cx = (i - (S.length - 1) / 2) * 0.46, w = many ? 0.2 : 0.21; return { key, x0: cx - w, x1: cx + w, z0: many ? 0.5 : 0.6, z1: many ? 0.9 : 1.1, cx, cz: many ? 0.78 : 0.85 }; }),
      y: 1.302, cap: many ? 2 : 4, dealer: [0, 1.36, 0.4], cam: DEF6[game], tray: { w: S.length > 3 ? 1.92 : 1.5, z0: many ? 0.44 : 0.54, z1: 1.16, y: 1.3, spots: S }, acts: cpLedge(1.16, 1.3),
      home: { y: 1.302, at: (i, k) => many ? { x: (i - (k - 1) / 2) * 0.228, z: S.length > 3 ? 1.06 : 1.03 } : { x: side[i % 6][0], z: side[i % 6][1] } } };
  }
  return null;
}
const CP_MACH = { pulltab: [['10', 'RED', '10', '#9c2b20'], ['25', 'BLUE', '25', '#1f5796'], ['100', 'GREEN', '100', '#1b7a46'], ['500', 'PURPLE', '500', '#6a3382']], plinko: [['bet', 'BET']], pusher: [['bet', 'BET']], claw: [['bet', 'BET']], mines: [['bet', 'BET']], tower: [['bet', 'BET']], dice: [['bet', 'BET']], crash: [['bet', 'BET']], vslot: [['bet', 'BET']], keno: [['bet', 'BET']],
  scratch: [['lucky', 'LUCKY SEVENS', '100', '#a8202a'], ['gold', 'GOLD RUSH', '1,000', '#b8862a'], ['diamond', 'DIAMOND', '10,000', '#2d5fb8']] };
// the choices on a machine or a counter: a wood button ledge along the front of the chip tray
function cpLedge(z1, y) { return (i, n) => ({ x: n > 2 ? (i - (n - 1) / 2) * 0.49 : n > 1 ? (i ? -0.36 : 0.36) : 0, z: z1 + 0.17, y: y - 0.02, w: n > 2 ? 0.46 : 0.6 }); }
// cards on a dealer table you're sitting at: the panel sends what's been dealt, in the table's own space
function cpCards3D(list) {
  const D = cpFocusOn && cpDef(cpFocusOn);
  return pkCards(list && cpObj && D ? list : null, { t: cpObj, y: D ? D.y + 0.006 : 1.058, from: D ? [D.dealer[0] + (D.shoe || 0.9), D.dealer[2]] : [0, 0] });
}
// the chip tray: a wood ledge with a felt top, only there while you're sitting at the machine
const cpTrays = {};
function cpTray(game, D) {
  if (cpTrays[game]) return cpTrays[game];
  const Y = D.tray, d = Y.z1 - Y.z0, zc = (Y.z0 + Y.z1) / 2, g = new THREE.Group(), PX = 700, W = Math.round(Y.w * PX), H = Math.round(d * PX);
  const box = new THREE.Mesh(new RoundedBoxGeometry(Y.w + 0.06, 0.09, d + 0.06, 3, 0.03), M.wood); box.position.set(0, Y.y - 0.05, zc); g.add(box);
  if (D.acts) { const led = new THREE.Mesh(new RoundedBoxGeometry(Y.w + 0.06, 0.08, 0.32, 3, 0.03), M.wood); led.position.set(0, Y.y - 0.065, Y.z1 + 0.17); g.add(led); }
  const tex = canvasTex(W, H, (c, w, h) => {
    c.fillStyle = '#0f4a3a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    c.strokeStyle = '#e9bd55'; c.lineWidth = 5; c.strokeRect(8, 8, w - 16, h - 16);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (Y.spots) D.cells.forEach((q, i) => { const s = Y.spots[i], x0 = (q.x0 + Y.w / 2) * PX, y0 = (q.z0 - Y.z0) * PX, cw = (q.x1 - q.x0) * PX, ch = (q.z1 - q.z0) * PX, mx = x0 + cw / 2;
      c.fillStyle = s[3] || '#0b3a2d'; c.fillRect(x0, y0, cw, ch); c.strokeStyle = '#e9bd55'; c.lineWidth = 4; c.strokeRect(x0, y0, cw, ch); c.fillStyle = '#ffe7b0';
      if (s[2]) { c.font = '800 32px Inter, Arial'; c.fillText(s[1], mx, y0 + ch * 0.11, cw - 16); c.font = '900 56px Inter, Arial'; c.fillText(s[2], mx, y0 + ch * 0.3, cw - 16); }
      else { c.font = '700 62px Cinzel, Georgia'; c.fillText(s[1], mx, y0 + ch * 0.87); } });
  });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(Y.w, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 })); top.rotation.x = -Math.PI / 2; top.position.set(0, Y.y, zc); g.add(top);
  return (cpTrays[game] = g);
}
let cpFocusOn = null, cpObj = null;
// the show cards and chips on an empty table are put away while you play at it
function cpDress(show) { if (!cpObj) return; cpObj.traverse(q => { if (q.userData.propCards) q.visible = show; }); tableChips(cpObj, show); needs = true; }
const TABLE6 = new Set(['hilo', 'tcp', 'war', 'uth', 'lir', 'reddog', 'paigow', 'vpoker', 'baccarat', 'sicbo', 'dragontiger', 'mstud']);
function cpFocus(game, on, ud) {   // ud: the exact machine that was clicked, when there are several of a kind
  if (!cam) return false;
  if (!on) { if (typeof SIX3 !== 'undefined' && SIX3) SIX3.hold = false; if (cpFocusOn) { raceClose6(); bankClose6(); exClose6(); spClose6(); cardClose6(); statClose6(); signClose6(); pentClose6(); swClose6(); trClose6(); duClose6(); arcStop6(); carClose6(); petClose6(); stuClose6(); aucClose6(); bgClose6(); vs6Close(); RAIN6.on = false; RF6.on = false; RAIN6.look = 0; RAIN6.up = false; cpCards3D(null); cpDress(true); cpFocusOn = null; cpObj = null; tbClose(); focusTags(false); focusView(null); goHome(); } return true; }
  const o = (ud && picks.find(q => q.userData === ud && q.userData.P)) || cpTable(game), D = cpDef(game); if (!o || !D) return false;
  if (cpObj) cpDress(true); cpObj = o; cpDress(false); const cv = innerWidth < innerHeight * 0.8 && PHONE6[game] || D.cam, p = cpWorld(o, ...cv[0]), l = cpWorld(o, ...cv[1]);
  let fov = D.fov || 50, fit = 0; const fov0 = fov, tn = a => Math.tan(a * Math.PI / 360);
  const tall6 = innerWidth < innerHeight * 0.8; if (tall6 ? !PHONE6[game] : D.cells.length) try {   // a phone held upright, or a window too narrow for this table beside its panel: open the lens until the chips, the spots and the button plate are all on the screen (further back there is a pillar or a railing in the way)
    const pts = D.cells.flatMap(c => [[c.x0, c.cz], [c.x1, c.cz]]), f = l.clone().sub(p).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
    if (D.home && D.cells.length) for (let i = 0; i < 6; i++) { const h = D.home.at(i); pts.push([h.x - 0.16, h.z], [h.x + 0.16, h.z]); } if (D.acts) for (let i = 0; i < 2; i++) { const q = D.acts(i); if (q && (!i || D.cells.length && game !== 'vslot')) pts.push([q.x - (q.w || 0.62) / 2, q.z], [q.x + (q.w || 0.62) / 2, q.z]); }
    if (!tall6) fov = lensFit6(p, l, pts.map(([x, z]) => cpWorld(o, x, Math.max(1.05, D.y || 0), z)), fov, 82); else { let k = 0; for (const [x, z] of pts) if (isFinite(x + z)) { const v = cpWorld(o, x, 1.05, z).sub(p); k = Math.max(k, Math.abs(v.dot(r)) / Math.max(0.5, v.dot(f))); } fov = Math.max(fov, Math.min(88, Math.atan(k / 0.94 / (innerWidth / innerHeight)) * 360 / Math.PI)); if (TABLE6.has(game)) fit = Math.min(1, tn(fov) / tn(fov0), tn(fov) * (game === 'baccarat' ? 0.76 : 0.86) * innerWidth / innerHeight / k); }
  } catch (e) { console.warn('phone view', e); }
  if (game === 'trophy' && !tall6) fov = lensFit6(p, l, [cpWorld(o, -2.75, 2.6, -0.6), cpWorld(o, 2.75, 2.6, -0.6)], fov, 76);   // all eight columns beside the panel
  cpFocusOn = game; focusTags(true); if (roam) endRoam(); treeFocus(false); camHeld = true;
  focusView(p, D.cells.slice(0, 3).map(c => cpWorld(o, c.cx, 1, c.cz))); if (FV) { FV.fit = fit; FV.tall = tn(fov) / tn(fov0); FV.fov = fov; }   // card tables on an upright phone: as close as the chips and spots allow
  camAnim = { t0: performance.now(), dur: 900, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: fov, done: null };
  return true;
}
// Blast Off's control desk: a chip tray, the button ledge and a live screen that travel with the camera while it follows the rocket
const DESK6 = { P: { userData: { P: new THREE.Matrix4() } }, m: new THREE.Matrix4(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.82, 0, 0)) };
function deskRide6() {
  if (!TB.g || !cam || !R) return; cam.updateMatrixWorld();
  const e = cam.projectionMatrix.elements, w = R.domElement.clientWidth || innerWidth, h = R.domElement.clientHeight || innerHeight, tall = w < h * 0.8, fi = !tall && FV ? FV.inset || 0 : 0, up = tall ? fvUp(w, h) : 0;
  const hw = (w - fi) / w / e[0], hh = (h - up) / h / e[5], d = 1, s = Math.min(1.8 * hw * d / 1.6, 0.62 * hh * d), sn = Math.sin(0.82), cs = Math.cos(0.82);   // as wide as the free part of the screen, but never more than its lower third or so
  DESK6.m.compose(new THREE.Vector3(0, -hh * (d - 0.62 * s * cs) * 0.97 + 0.62 * s * sn, -d), DESK6.q, new THREE.Vector3(s, s, s)).multiply(new THREE.Matrix4().makeTranslation(0, -1.3, -0.86));
  TB.g.matrix.multiplyMatrices(cam.matrixWorld, DESK6.m); TB.g.matrixWorldNeedsUpdate = true; TB.g.updateMatrixWorld(true);
}
function boDesk(cb) {
  const D = cpDef('crash'); if (!BO || !BO.focus || !tbOpen('crash', cb, { obj: DESK6.P, ride: deskRide6, y: D.y, cap: D.cap, dealer: new THREE.Vector3(0, 1.9, -0.6), cells: D.cells, home: D.home, acts: D.acts })) return false;
  TB.g.add(cpTray('crash', D));
  if (!DESK6.scr) { const g = DESK6.scr = new THREE.Group(), box = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.64, 0.05, 3, 0.03), BO.bezel), sc = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), BO.termMat); sc.position.z = 0.03; g.add(box, sc); g.position.set(0, 1.46, 0.44); g.rotation.x = -0.7; g.scale.setScalar(0.62); }
  TB.g.add(DESK6.scr); return true;
}
function cpChips3D(game, cb) {
  const o = cpObj && cpObj.userData.game === game ? cpObj : cpTable(game), D = cpDef(game); if (!o || !D) return false;
  if (!tbOpen(game, cb, { obj: o, y: D.y, cap: D.cap, dealer: new THREE.Vector3(...D.dealer), cells: D.cells, home: D.home, acts: D.acts, screen: D.screen })) return false;
  RAIN6.on = game === 'rain'; RF6.on = game === 'sky'; if (game === 'vslot') vs6Open(o.userData.P, TB.g); if (game === 'bingo') bgOpen6(o.userData.P, TB.g); if (game === 'auction') aucOpen6(o.userData.P, TB.g); if (game === 'card') cardOpen6(o.userData.P, TB.g); if (game === 'statue') statOpen6(o.userData.P, TB.g); if (game === 'sign') signOpen6(o.userData.P, TB.g); if (game === 'show') swOpen6(o.userData.P, TB.g); if (game === 'tour') trOpen6(o.userData.P, TB.g); if (game === 'duel') duOpen6(o.userData.P, TB.g); if (game === 'pent' || game === 'decor') pentOpen6(game, o.userData.P, TB.g); if (game === 'cars') carOpen6(o.userData.P, TB.g); if (game === 'pets') petOpen6(o.userData.P, TB.g); if (game === 'studio') stuOpen6(o.userData.P, TB.g); if (game === 'race') raceOpen6(o.userData.P, TB.g); if (game === 'bank') bankOpen6(o.userData.P, TB.g); if (game === 'stocks') exOpen6(o.userData.P, TB.g); if (game === 'sports') spOpen6(o.userData.P, TB.g);
  if (D.tray) { const t = cpTray(game, D); t.position.setFromMatrixPosition(o.userData.P); t.quaternion.setFromRotationMatrix(o.userData.P); TB.g.add(t); }
  return true;
}
/* ---------------- the Sky Run terrace (the big update): an open-air garden terrace off the left wall, through a doorway
   between the Card Pit and the Exchange. Sky Run moved out here: bigger, taller, and out of everyone's way. ---------------- */
const SKY5 = { door: 47, dw: 3.4, dh: 4.6, x0: -77, x1: -48.6, z0: 28, z1: 68, cx: -62.5, cz: 48, on: () => G5ON && FRONT_Z > 80 };
function skyTerrace5() {
  const S = SKY5, W = WALL_X, { brass } = mat5(), w = S.x1 - S.x0, d = S.z1 - S.z0, cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2;
  ANNEX.length = 0;
  ANNEX.push({ x0: -W - 2.2, x1: -W + 1.2, z0: S.door - S.dw / 2 + 0.45, z1: S.door + S.dw / 2 - 0.45 });   // the doorway
  ANNEX.push({ x0: S.x0 + 0.7, x1: S.x1 - 0.2, z0: S.z0 + 0.7, z1: S.z1 - 0.7, cam: { x0: S.x0 + 0.4, x1: S.x1 - 0.3, z0: S.z0 + 0.4, z1: S.z1 - 0.4, ceil: 40 } });
  try {
    // stone pavers with a brass inlay ring under the course
    const pav = canvasTex(512, 512, (g, ww, hh) => { const r = rng5(31); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 196 + (r() * 22 | 0); g.fillStyle = 'rgb(' + v + ',' + (v - 9) + ',' + (v - 26) + ')'; g.fillRect(i * 128, j * 128, 128, 128); } noise(g, ww, hh, 5000, 0.06);
      g.strokeStyle = '#a9874a'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, hh); g.moveTo(0, i * 128); g.lineTo(ww, i * 128); g.stroke(); }
      for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const x = i * 128, y = j * 128; g.fillStyle = (i + j) % 2 ? '#1c6a72' : '#16315f'; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 30, y); g.lineTo(x, y + 30); g.lineTo(x - 30, y); g.closePath(); g.fill(); g.stroke(); } });
    pav.wrapS = pav.wrapT = THREE.RepeatWrapping; pav.repeat.set(w / 5, d / 5);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lite ? new THREE.MeshStandardMaterial({ map: pav, roughness: 0.85 }) : new THREE.MeshPhysicalMaterial({ map: pav, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.position.set(cx, 0.004, cz); fl.receiveShadow = !lite; add(fl);
    const ring = new THREE.Mesh(new THREE.RingGeometry(13.1, 13.4, 96), new THREE.MeshBasicMaterial({ color: 0xd4a843 })); ring.rotation.x = -Math.PI / 2; ring.position.set(S.cx, 0.012, S.cz); add(ring);
    // the terrace edge: a stone parapet with a brass rail, lamp posts and planters
    const stone = new THREE.MeshStandardMaterial({ color: 0x8a8278, roughness: 0.8 });
    for (const [x, z, lx, lz] of [[cx, S.z0, w, 0.5], [cx, S.z1, w, 0.5], [S.x0, cz, 0.5, d]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(lx, 1.05, lz), stone); b.position.set(x, 0.52, z); add(b); const rl = new THREE.Mesh(new THREE.BoxGeometry(lx + 0.05, 0.08, lz + 0.05), brass); rl.position.set(x, 1.09, z); add(rl); }
    skyLook6(S, w, d, cx, cz);
    const lampM = new THREE.MeshBasicMaterial({ color: 0xffe2a8, toneMapped: false });
    for (let k = 0; k <= 6; k++) for (const [x, z] of [[S.x0 + 0.4, S.z0 + k * d / 6], [S.x0 + k * w / 6, S.z0 + 0.4], [S.x0 + k * w / 6, S.z1 - 0.4]]) { inst('skyLp', () => new THREE.CylinderGeometry(0.06, 0.09, 3.4, 10), M.metal, M4(x, 1.7, z)); inst('skyLb', () => new THREE.SphereGeometry(0.22, 14, 10), lampM, M4(x, 3.5, z), { noShadow: true }); }
    // string lights from the posts to a mast in the middle of the course
    const mastH = 34; { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, mastH, 12), brass); m.position.set(S.cx, mastH / 2, S.cz); add(m); solids.push({ x: S.cx, z: S.cz, r: 0.45 }); const top = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), lampM); top.position.set(S.cx, mastH + 0.3, S.cz); add(top); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, ex = S.cx + Math.sin(a) * 14.2, ez = S.cz + Math.cos(a) * 14.2; if (ex > S.x1 - 0.5 || ex < S.x0 + 0.5 || ez < S.z0 + 0.5 || ez > S.z1 - 0.5) continue;
      for (let q = 1; q < 14; q++) { const u = q / 14, x = S.cx + (ex - S.cx) * u, z = S.cz + (ez - S.cz) * u, y = mastH - (mastH - 3.6) * u - Math.sin(u * Math.PI) * 2.2; inst('skyBulb' + (q % 3), () => new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: [0xffd98a, 0xff9a6a, 0x9ad8ff][q % 3], toneMapped: false }), M4(x, y, z), { noShadow: true }); } }
    // the doorway: a brass frame inside and out, and signs
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, S.dh, 0.22), brass); p.position.set(-W - 0.3, S.dh / 2, S.door + sx * (S.dw / 2 + 0.1)); add(p); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, S.dw + 0.4), brass); top.position.set(-W - 0.3, S.dh, S.door); add(top);
    sign('SKY RUN TERRACE', -W + 0.05, S.dh + 0.9, S.door, '#5fe6d6', 4.4, Math.PI / 2);
    sign('SKY RUN  \u00B7  OPEN AIR', -W - 0.65, S.dh + 0.9, S.door, '#5fe6d6', 4.4, -Math.PI / 2);
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(3.2, S.dw), new THREE.MeshStandardMaterial({ color: 0x0f3a36, roughness: 0.9 })); mat.rotation.x = -Math.PI / 2; mat.position.set(-W + 1.2, 0.016, S.door); add(mat);
  } catch (e) { console.warn('sky terrace', e); }
}
// a royal palm: a ringed trunk, a green crownshaft and arching feathered fronds
function palm5(x, y, z, ht, seed) {
  const rnd = rng5(Math.round(seed * 100) + 7);
  inst('plT', () => new THREE.CylinderGeometry(0.15, 0.23, 1, 14).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0x9a8468, roughness: 0.9 }), M4(x, y, z, 0, 0, 0, 1, ht, 1));
  for (let k = 1; k < ht / 0.34; k++) inst('plR', () => new THREE.TorusGeometry(0.19, 0.018, 5, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x75614a, roughness: 1 }), M4(x, y + k * 0.34, z), { noShadow: true });
  inst('plC', () => new THREE.CylinderGeometry(0.1, 0.17, 0.8, 14), new THREE.MeshStandardMaterial({ color: 0x5c8f45, roughness: 0.5 }), M4(x, y + ht + 0.35, z));
  const frond = () => { const v = [], ix = [], N = 22, L = 2.5; const at = t => [0, 0.95 * Math.sin(t * 2.2) - 1.15 * t * t * 1.15, t * L];
    for (let i = 1; i < N; i++) { const t = i / N, c = at(t), n = at(Math.min(1, t + 0.05)), ln = 0.62 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.12)); for (const sx of [-1, 1]) { const b = v.length / 3; v.push(c[0], c[1], c[2], n[0], n[1], n[2], sx * ln, c[1] - ln * 0.42, c[2] + ln * 0.55); ix.push(b, b + 1, b + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  for (let k = 0; k < 13; k++) { const a = k * 2.39996 + rnd() * 0.3, s = 0.85 + rnd() * 0.3; inst('plF', frond, new THREE.MeshStandardMaterial({ color: 0x3f7d3a, roughness: 0.65, side: THREE.DoubleSide }), M4(x, y + ht + 0.7, z, -(k % 3) * 0.24 + 0.2, a, 0, s, s, s)); }
}
function gardens5() {
  try {
    const wood = M.wood, { brass } = mat5(), z0 = FRONT_Z - 11, z1 = FRONT_Z - 2.2;
    const bedT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1e3a1c'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { g.fillStyle = ['#2f5a2a', '#24461f', '#3a6b30'][i % 3]; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 5, 0, 7); g.fill(); }
      for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h, c = ['#c4121f', '#e8e2d0', '#d63a4a', '#f2c94c'][i % 4]; g.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; g.beginPath(); g.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 5, 2.6, a, 0, 7); g.fill(); } } });
    for (const sd of [-1, 1]) {
      const xa = sd * 7.2, xb = sd * 21, cx = (xa + xb) / 2, w = Math.abs(xb - xa), d = z1 - z0, cz = (z0 + z1) / 2;
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, d), wood); box.position.set(cx, 0.275, cz); add(box); shadowy(box);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.06, d + 0.16), brass); cap.position.set(cx, 0.58, cz); add(cap);
      const soil = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, d - 0.3), new THREE.MeshStandardMaterial(XMAS5_ON ? { map: bedT, roughness: 1 } : { color: 0x2a2a18, roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.set(cx, 0.62, cz); add(soil);
      solids.push({ x: cx, z: cz, rx: w / 2 + 0.2, rz: d / 2 + 0.2 });
      // a real flower bed, planted in sweeping bands of colour like a resort conservatory, with royal palms standing in it
      if (!XMAS5_ON) {
        const step = lite ? 0.62 : 0.36, nx = Math.floor((w - 0.7) / step), nz = Math.floor((d - 0.7) / step), cols = [0xe0457b, 0xf4efe6, 0xffb13a, 0x9a6be0, 0xf27aa8].map(c => new THREE.Color(c)), rnd = rng5(sd + 9);
        const hd = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.15, 1).scale(1, 0.62, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), nx * nz), lf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.2, 0).scale(1, 0.7, 1), new THREE.MeshStandardMaterial({ color: 0x2f6b34, roughness: 0.9 }), nx * nz), mm = new THREE.Matrix4(), cc = new THREE.Color();
        let n = 0; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const u = (i + 0.5) / nx, v = (j + 0.5) / nz, x = cx + (u - 0.5) * (w - 0.7) + (rnd() - 0.5) * 0.2, z = cz + (v - 0.5) * (d - 0.7) + (rnd() - 0.5) * 0.2, k = step / 0.36 * (0.85 + rnd() * 0.4), bump = 0.18 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
          mm.makeScale(k, k, k).setPosition(x, 0.92 + bump * 2 + rnd() * 0.07, z); hd.setMatrixAt(n, mm); const band = Math.floor((v * 1.7 + 0.22 * Math.sin(u * 7 + sd) + u * 0.6) * 5); hd.setColorAt(n, cc.copy(cols[((band % 5) + 5) % 5]).offsetHSL(0, 0, (rnd() - 0.5) * 0.09)); mm.makeScale(k, k, k).setPosition(x + 0.1, 0.76 + bump * 2, z + 0.08); lf.setMatrixAt(n++, mm); }
        hd.castShadow = lf.castShadow = false; hd.receiveShadow = lf.receiveShadow = !lite; add(hd); add(lf);
        for (const [u, v, ht] of [[0.2, 0.62, 5.6], [0.55, 0.36, 6.8], [0.86, 0.64, 5.2]]) palm5(xa + (xb - xa) * u, 0.6, z0 + d * v, ht, u * 9 + sd);
      }
      // three little lit Christmas trees and planters in each bed (Christmas only)
      if (XMAS5_ON) for (const [u, v, hgt] of [[0.22, 0.5, 3.2], [0.55, 0.35, 4.2], [0.82, 0.62, 2.8]]) {
        const tx = xa + (xb - xa) * u, tz = z0 + d * v;
        for (let k = 0; k < 3; k++) { const r = (1.25 - k * 0.32) * hgt / 4, hh = hgt * 0.42; inst('gtree5', () => new THREE.ConeGeometry(1, 1, 14), new THREE.MeshStandardMaterial({ color: 0x1d4a2a, roughness: 0.8 }), M4(tx, 0.6 + hgt * 0.12 + k * hgt * 0.24 + hh / 2, tz, 0, 0, 0, r, hh, r)); }
        inst('gstar5', () => new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: 0xffd76a, toneMapped: false }), M4(tx, 0.6 + hgt + 0.1, tz), { noShadow: true });
        for (let k = 0; k < 14; k++) { const a = k * 2.4, yy = 0.9 + (k / 14) * hgt * 0.8, rr = (1 - k / 14) * hgt * 0.3 + 0.12; inst('gbulb5' + (k % 3), () => new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: [0xff4a4a, 0xffd27a, 0x6af0a0][k % 3], toneMapped: false }), M4(tx + Math.cos(a) * rr, yy, tz + Math.sin(a) * rr), { noShadow: true }); }
      }
    }
  } catch (e) { console.warn('gardens5', e); }
}
