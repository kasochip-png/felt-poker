/* =====================================================================================================
   The new casino floor (Dec 22): modelled on Fontainebleau Las Vegas. One landmark in the middle of a great round hall,
   tall fluted columns crowned with rings of light, a chandelier of glass rods, bright white plaster, marble and damask carpet.
   Straight ahead of the doors: Blast Off under the glass dome, then the Grand Wheel, then the Chip Bank's temple front.
   R6 is the hall (centre and radius); everything here is drawn around it.
   ===================================================================================================== */
const R6 = { x: 0, z: 56, r: 24, drum: 5, dome: 9, ring0: 24, ring1: 27.4 };
const at6 = (a, r, y) => new THREE.Vector3(R6.x + Math.cos(a) * r, y || 0, R6.z + Math.sin(a) * r);
// a flat or upright band that follows a circle round the hall, cut off at the room's walls
function bands6(list, mat, ceil) {
  const W = WALL_X + 1.8, Z0 = WALL_Z - 1.8, Z1 = FRONT_Z + 2.2, P = [], N = [], I = [], U = [], inside = (x, z) => x > -W && x < W && z > Z0 && z < Z1;
  for (const [r0, y0, r1, y1] of list) {
    const n = Math.max(96, Math.ceil(Math.max(r0, r1) * 4.2)); let prev = -1;
    const flat = Math.abs(y1 - y0) < 1e-4;
    for (let k = 0; k <= n; k++) {
      const a = k / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), rm = (r0 + r1) / 2, cells = Math.round(rm * Math.PI * 2 / 5.2);   // one moulded coffer round every downlight
      if (!inside(R6.x + c * rm, R6.z + s * rm)) { prev = -1; continue; }
      const b = P.length / 3; P.push(R6.x + c * r0, y0, R6.z + s * r0, R6.x + c * r1, y1, R6.z + s * r1);
      const ny = flat ? -1 : 0, nx = flat ? 0 : -c, nz = flat ? 0 : -s; N.push(nx, ny, nz, nx, ny, nz); U.push(k / n * cells, 0.004, k / n * cells, flat ? 0.996 : 0.004);
      if (prev >= 0) I.push(prev, prev + 1, b, prev + 1, b + 1, b); prev = b;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, mat); if (ceil) m.userData.ceil = true; add(m); return m;
}
// the same ivory marble for round things: one picture that runs all the way round with no tile joint in it
function round6() {
  if (round6.m && round6.T === T) return round6.m; round6.T = T; const im = marblePro5('calacatta', 1).image, S = im.width, k = S * 0.03, w = S * 0.94;
  const t = canvasTex(S * 2, S, c => { c.drawImage(im, k, k, w, w, 0, 0, S, S); c.save(); c.translate(S * 2, 0); c.scale(-1, 1); c.drawImage(im, k, k, w, w, 0, 0, S, S); c.restore(); }); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  return (round6.m = new THREE.MeshStandardMaterial({ color: 0xe4ddd0, roughness: lite ? 0.34 : 0.24, map: t }));
}
// the sky over the dome, the racetrack and Sky Run follows the clock where you are: dawn, day, sunset, night (?sky=day to look at one)
const SKY6 = { list: [], now: '', P: {
  dawn: { dome: ['#31548f', '#8fa8d0', '#ffd0b0'], stars: 0, cloud: 'rgba(255,214,196,.5)', far: ['#3a5a9a', '#7f92c8', '#e9a7a0', '#ffc79a', '#ffe0b0'], fs: 0, hill: '#3a3a5c', town: '#2b2c4a', win: 0.14 },
  day: { dome: ['#1f62c4', '#4f9be8', '#bfe3fb'], stars: 0, cloud: 'rgba(255,255,255,.62)', far: ['#2f74cf', '#5aa0e6', '#9ccdf3', '#cfe8fa', '#eef6fb'], fs: 0, hill: '#4a6a72', town: '#55677f', win: 0.05 },
  sunset: { dome: ['#1c2a68', '#6a4a98', '#ff9f6a'], stars: 0.35, cloud: 'rgba(255,168,130,.5)', far: ['#0a1230', '#24275a', '#7a3d5c', '#e0814a', '#f2b05a'], fs: 1, hill: '#1b1830', town: '#121022', win: 0.32 },
  night: { dome: ['#081640', '#16367c', '#3f74b8'], stars: 1, cloud: '', far: ['#050a20', '#0d1638', '#1c2556', '#3b3a72', '#5d4f86'], fs: 1, hill: '#0d0f22', town: '#090b1a', win: 0.42 } } };
function skyNow6() { const m = typeof location !== 'undefined' && /[?&]sky=(dawn|day|sunset|night)/.exec(location.search); if (m) return m[1]; const h = new Date().getHours() + new Date().getMinutes() / 60; return h >= 5.5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'sunset' : 'night'; }
function skyTex6(w, h, draw) { const S = SKY6; S.now = S.now || skyNow6(); const t = canvasTex(w, h, (g, a, b) => draw(g, a, b, S.P[S.now])); S.list.push([t, draw]); return t; }
function skyStep6(t) { const S = SKY6; if (t < (S.at || 0)) return; S.at = t + 30000; const n = skyNow6(); if (n === S.now) return; S.now = n; for (const [x, d] of S.list) { const c = x.image, g = c.getContext('2d'); g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); d(g, c.width, c.height, S.P[n]); x.needsUpdate = true; } needs = true; }
function mats6() {
  if (mats6.m && mats6.m.T === T) return mats6.m;
  return (mats6.m = { T,
    plaster: new THREE.MeshStandardMaterial({ color: lite ? 0xcfcbc2 : 0xa8a59e, roughness: 0.92, emissive: 0xe9ecf5, emissiveIntensity: lite ? 0.2 : 0.16, side: THREE.DoubleSide }),
    plaster2: new THREE.MeshStandardMaterial({ color: 0x7f8796, roughness: 0.92, emissive: 0xb9c8e6, emissiveIntensity: 0.12, side: THREE.DoubleSide }),
    ivory: new THREE.MeshStandardMaterial(lite ? { color: 0xe2dccf, roughness: 0.34, map: marblePro5('calacatta', 1) } : { color: 0xe4ddd0, roughness: 0.24, map: marblePro5('calacatta', 1) }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd9b469, metalness: 1, roughness: 0.24, emissive: lite ? 0 : 0x5a4012 }),
    light: new THREE.MeshBasicMaterial({ color: 0xfff0d2, toneMapped: false, side: THREE.DoubleSide }),
    blue: new THREE.MeshBasicMaterial({ color: 0x4f9dff, toneMapped: false, side: THREE.DoubleSide }) });
}
// ---------- carpet and stone ----------
function ring6(r0, r1, mat, y, cx, cz) {   // a flat ring (or disc) of flooring whose texture runs in metres
  const g = r0 ? new THREE.RingGeometry(r0, r1, 128, 1) : new THREE.CircleGeometry(r1, 128), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i));
  const m = new THREE.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.set(cx == null ? R6.x : cx, y, cz == null ? R6.z : cz); m.receiveShadow = !lite; add(m); return m;
}
function floor6() {
  weekSet6();   // today's colours (src/week6.js)
  const { gold } = mats6(), W = WALL_X, Z0 = WALL_Z, Z1 = FRONT_Z + 0.6, D = Z1 - Z0, cz = (Z0 + Z1) / 2;
  slab(0, cz, W * 2, D, surfMat5(areaTex6('onyx'), W * 2, D, 7, { roughness: 0.96 }), 0);
  const mt = marblePro5('calacatta', 2), stone = (w, d) => surfMat5(mt, w, d, 3, { color: lite ? 0xb9b1a3 : 0xc6bfb2, roughness: lite ? 0.16 : 0.22, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: lite ? 0.95 : 0.5 }), perM = stone(1, 1);
  const edge = (x, z, w, d) => inst('w6edge', () => new THREE.BoxGeometry(1, 1, 1), gold, M4(x, 0.03, z, 0, 0, 0, w, 0.02, d), { noShadow: true });
  const walk = (x, z, w, d, along) => { slab(x, z, w, d, stone(w, d), 0.02); if (along !== 'x') for (const s of [-1, 1]) edge(x + s * w / 2, z, 0.14, d); if (along !== 'z') for (const s of [-1, 1]) edge(x, z + s * d / 2, w, 0.14);
    if (along === 'z' && w > 9) for (const s of [-1, 1]) { slab(x + s * (w / 2 - 1.05), z, 0.9, d, surfMat5(marblePro5('nero', 2), 0.9, d, 3, { color: 0xffffff, roughness: 0.2 }), 0.023); for (const q of [0.56, 1.54]) edge(x + s * (w / 2 - q), z, 0.06, d); } };   // the grand aisle: a band of black marble down each side, between two lines of brass
  const R = R6, a = R.ring0 - 1.2, b = R.ring1 + 1.4;   // the great circular promenade under the ring balcony
  ring6(a, b, perM, 0.022); for (const r of [a, b, a + 0.5, b - 0.5]) ring6(r - 0.07, r + 0.07, gold, 0.031);
  // in from the doors, on to the wheel and the bank, and out to either side
  walk(0, (R.z + a + Z1) / 2, 13, Z1 - R.z - a, 'z');
  walk(0, (R.z - a + 20.5) / 2, 13, R.z - a - 20.5, 'z');
  for (const s of [-1, 1]) walk(s * (b + W) / 2, R.z, W - b, 5, 'x');
  // the two long aisles past the bank to the back of the house, and the gallery walk that joins them
  for (const s of [-1, 1]) walk(s * 19.5, -2.5, 5, 55, 'z');
  walk(0, 23, 44, 5, 'x'); walk(0, -32.5, 44, 7, 'x');
  // the round hall itself: wine damask framed by two bands of dark stone, and a white launch plaza in the middle
  const nero = surfMat5(marblePro5('nero', 2), 1, 1, 3, { color: 0xffffff, roughness: 0.2 });
  ring6(0, a, surfMat5(areaTex6('wine'), 1, 1, 6.5, { roughness: 0.96 }), 0.012); ring6(a - 1.3, a - 0.3, nero, 0.014); ring6(8.6, 9.6, nero, 0.014); for (const r of [a - 1.35, a - 0.25, 8.55, 9.65]) ring6(r - 0.05, r + 0.05, gold, 0.0155);
  ring6(0, 8.2, perM, 0.018); for (const r of [8.2, 7.8]) ring6(r - 0.06, r + 0.06, gold, 0.026);
  for (const s of [-1, 1]) { slab(0, R.z + s * (8.2 + a) / 2, 5, a - 7.6, stone(5, a - 7.6), 0.016); slab(s * (8.2 + a) / 2, R.z, a - 7.6, 5, stone(a - 7.6, 5), 0.016);
    for (const q of [-1, 1]) { edge(q * 2.5, R.z + s * (8.2 + a) / 2, 0.1, a - 7.8); edge(s * (8.2 + a) / 2, R.z + q * 2.5, a - 7.8, 0.1); } }
}
// ---------- walls: one grand elevation, floor to ceiling: walnut wainscot, tall gilt-framed silk panels between fluted pilasters, a carved band and a second storey above ----------
function wallTex6() {   // 12 m wide, the full height of the room
  if (wallTex6.t) return wallTex6.t; const S = lite ? 512 : 1024;
  const t = canvasTex(S, S * 2, (g, W, H) => {
    const k = W / 1024; g.scale(k, k); const w = 1024, h = 2048, m = h / 24, Y = y => h - y * m, R = (x, y0, y1, ww, c) => { g.fillStyle = c; g.fillRect(x, Y(y1), ww, (y1 - y0) * m); };
    g.fillStyle = '#efe8da'; g.fillRect(0, 0, w, h);
    const flute = (x, y0, y1, ww, n) => { const f = ww / n; for (let i = 0; i < n; i++) { const q = g.createLinearGradient(x + i * f, 0, x + (i + 1) * f, 0); q.addColorStop(0, '#b7ab95'); q.addColorStop(0.3, '#f4eee1'); q.addColorStop(0.7, '#fffdf6'); q.addColorStop(1, '#b7ab95'); g.fillStyle = q; g.fillRect(x + i * f, Y(y1), f + 1, (y1 - y0) * m); } };
    const gilt = (x, y0, y1, ww, lw) => { for (const [d, c] of [[0, '#8f6a2a'], [lw * 0.35, '#f3d58c'], [lw * 0.8, '#b98d49']]) { g.strokeStyle = c; g.lineWidth = lw * 0.45; g.strokeRect(x + d, Y(y1) + d, ww - d * 2, (y1 - y0) * m - d * 2); } };
    const silk = (x, y0, y1, ww, c0, c1) => { g.save(); g.beginPath(); g.rect(x, Y(y1), ww, (y1 - y0) * m); g.clip(); g.fillStyle = c0; g.fillRect(x, Y(y1), ww, (y1 - y0) * m); g.fillStyle = c1; const s = 74; for (let j = 0; j * s < (y1 - y0) * m + s; j++) for (let i = 0; i * s < ww + s; i++) { const cx = x + (i + (j % 2) / 2) * s, cy = Y(y1) + j * s; for (let q = 0; q < 4; q++) { g.save(); g.translate(cx, cy); g.rotate(q * Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(12, -8, 10, -26, 0, -32); g.bezierCurveTo(-10, -26, -12, -8, 0, 0); g.fill(); g.restore(); } } g.restore(); };
    // light comes from above: the frame shades the top and the sides of its silk, and drops a thin shadow on the plaster below it
    const inner = (x, y0, y1, ww) => { const X0 = x, Y0 = Y(y1), H0 = (y1 - y0) * m; for (const [a, b, c, d, gx, gy, k2] of [[X0, Y0, ww, 60, 0, 60, 0.42], [X0, Y0, 34, H0, 34, 0, 0.26], [X0 + ww - 34, Y0, 34, H0, -34, 0, 0.26]]) { const q = gx ? g.createLinearGradient(gx > 0 ? a : a + c, 0, gx > 0 ? a + c : a, 0) : g.createLinearGradient(0, b, 0, b + gy); q.addColorStop(0, `rgba(58,36,14,${k2})`); q.addColorStop(1, 'rgba(58,36,14,0)'); g.fillStyle = q; g.fillRect(a, b, c, d); } const q = g.createLinearGradient(0, Y0, 0, Y0 + H0); q.addColorStop(0, 'rgba(255,240,205,0.20)'); q.addColorStop(0.5, 'rgba(255,240,205,0)'); q.addColorStop(1, 'rgba(60,36,12,0.20)'); g.fillStyle = q; g.fillRect(X0, Y0, ww, H0); };
    const outer = (x, y0, y1, ww) => { const b = Y(y0), q = g.createLinearGradient(0, b, 0, b + 22); q.addColorStop(0, 'rgba(70,48,22,0.45)'); q.addColorStop(1, 'rgba(70,48,22,0)'); g.fillStyle = q; g.fillRect(x + 3, b, ww, 22); };
    for (const x of [0, 512]) {
      for (const y0 of [2.2, 13]) { silk(x + 104, y0 + 0.2, y0 + 7.4, 304, '#d9c7a3', '#cdb88f'); inner(x + 104, y0 + 0.2, y0 + 7.4, 304); gilt(x + 88, y0, y0 + 7.6, 336, 16); outer(x + 88, y0, y0 + 7.6, 336);
        g.strokeStyle = 'rgba(190,150,80,0.55)'; g.lineWidth = 3; g.strokeRect(x + 134, Y(y0 + 7.4) + 30, 244, 7.2 * m - 60); }
      for (const px of [x + 2, x + 454]) { flute(px, 1.6, 10.6, 56, 5); flute(px, 12.2, 21.4, 56, 5); }
      for (const [y, hh] of [[10.6, 0.5], [21.4, 0.5]]) for (const px of [x - 4, x + 448]) R(px, y, y + hh, 68, '#d5ae5e');
    }
    // wainscot, the carved band between the storeys, the cornice
    R(0, 0, 1.5, w, '#4a2b17'); { const r = rng5(88); for (let i = 0; i < 420; i++) { g.strokeStyle = r() < 0.5 ? 'rgba(24,12,5,0.30)' : 'rgba(150,96,54,0.20)'; g.lineWidth = 0.8 + r() * 1.6; const x = r() * w, y = Y(1.5) + r() * 1.5 * m, l = 60 + r() * 190; for (const o of [0, -w]) { g.beginPath(); g.moveTo(x + o, y); g.bezierCurveTo(x + o + l / 3, y + r() * 5 - 2.5, x + o + l / 1.5, y + r() * 5 - 2.5, x + o + l, y); g.stroke(); } } } for (let i = 0; i < 6; i++) { g.strokeStyle = '#2c180b'; g.lineWidth = 5; g.strokeRect(i * w / 6 + 14, Y(1.25), w / 6 - 28, 0.95 * m); g.strokeStyle = '#7c5230'; g.lineWidth = 2; g.strokeRect(i * w / 6 + 18, Y(1.21), w / 6 - 36, 0.87 * m); }
    R(0, 1.5, 1.62, w, '#d5ae5e'); R(0, 11.1, 12.2, w, '#e4d9c3'); R(0, 11.1, 11.2, w, '#d5ae5e'); R(0, 12.1, 12.2, w, '#d5ae5e'); for (let i = 0; i < 16; i++) { g.fillStyle = '#c29a4d'; g.beginPath(); g.arc((i + 0.5) * w / 16, Y(11.65), 17, 0, 7); g.fill(); g.fillStyle = '#efe8da'; g.beginPath(); g.arc((i + 0.5) * w / 16, Y(11.65), 9, 0, 7); g.fill(); }
    R(0, 21.9, 24, w, '#e4d9c3'); R(0, 21.9, 22.05, w, '#d5ae5e'); for (let i = 0; i < 32; i++) R(i * w / 32 + 5, 22.3, 22.8, 20, '#c9bb9d'); R(0, 23, 23.12, w, '#d5ae5e');
  });
  if (!lite) aux5(t).normal = wallRelief6();
  return (wallTex6.t = finishTex5(t));
}
// the same elevation as heights (white is nearest to you), so frames, flutes and panels catch the light
function wallRelief6() {
  const W = 512, HH = 1024, c = document.createElement('canvas'); c.width = W; c.height = HH; const g = c.getContext('2d', { willReadFrequently: true }), k = 0.5, h = 2048, m = h / 24, Y = y => h - y * m; g.scale(k, k);
  const v = n => `rgb(${n},${n},${n})`, R = (x, y0, y1, ww, n) => { g.fillStyle = v(n); g.fillRect(x, Y(y1), ww, (y1 - y0) * m); }; R(0, 0, 24, 1024, 110);
  for (const x of [0, 512]) { for (const y0 of [2.2, 13]) { R(x + 104, y0 + 0.2, y0 + 7.4, 304, 92); for (const [d, lw, n] of [[4, 8, 150], [9, 7, 205], [14, 5, 160]]) { g.strokeStyle = v(n); g.lineWidth = lw; g.strokeRect(x + 88 + d, Y(y0 + 7.6) + d, 336 - 2 * d, 7.6 * m - 2 * d); } }
    for (const px of [x + 2, x + 454]) for (const [y0, y1] of [[1.6, 10.6], [12.2, 21.4]]) { const f = 56 / 5; for (let i = 0; i < 5; i++) { const q = g.createLinearGradient(px + i * f, 0, px + (i + 1) * f, 0); q.addColorStop(0, v(118)); q.addColorStop(0.5, v(190)); q.addColorStop(1, v(118)); g.fillStyle = q; g.fillRect(px + i * f, Y(y1), f, (y1 - y0) * m); } }
    for (const y of [10.6, 21.4]) for (const px of [x - 4, x + 448]) R(px, y, y + 0.5, 68, 215); }
  R(0, 0, 1.5, 1024, 150); for (let i = 0; i < 6; i++) { g.strokeStyle = v(90); g.lineWidth = 9; g.strokeRect(i * 1024 / 6 + 14, Y(1.25), 1024 / 6 - 28, 0.95 * m); g.fillStyle = v(165); g.fillRect(i * 1024 / 6 + 24, Y(1.16), 1024 / 6 - 48, 0.77 * m); }
  R(0, 1.5, 1.62, 1024, 230); R(0, 11.1, 12.2, 1024, 150); R(0, 11.1, 11.2, 1024, 215); R(0, 12.1, 12.2, 1024, 215); for (let i = 0; i < 16; i++) { const x = (i + 0.5) * 64, y = Y(11.65), q = g.createRadialGradient(x, y, 0, x, y, 17); q.addColorStop(0, v(150)); q.addColorStop(0.5, v(165)); q.addColorStop(0.75, v(225)); q.addColorStop(1, v(150)); g.fillStyle = q; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); }
  R(0, 21.9, 24, 1024, 165); R(0, 21.9, 22.05, 1024, 225); for (let i = 0; i < 32; i++) R(i * 32 + 5, 22.3, 22.8, 20, 215); R(0, 23, 23.12, 1024, 225);
  const d = g.getImageData(0, 0, W, HH).data, H = new Float32Array(W * HH); for (let i = 0; i < H.length; i++) H[i] = d[i * 4] / 255;
  // one soft pass, so edges are rounded and not razor sharp
  const B = new Float32Array(H.length); for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) { const l = (x + W - 1) % W, r = (x + 1) % W, u = Math.max(0, y - 1) * W, b = Math.min(HH - 1, y + 1) * W, o = y * W; B[o + x] = (H[o + x] * 4 + (H[o + l] + H[o + r] + H[u + x] + H[b + x]) * 2 + H[u + l] + H[u + r] + H[b + l] + H[b + r]) / 16; }
  return normalTex5(B, W, HH, 5);
}
// fluted column shafts: 24 rounded grooves, lit softly from every side
function fluteMat6() {
  if (fluteMat6.m && fluteMat6.T === T) return fluteMat6.m; fluteMat6.T = T;
  const t = canvasTex(1024, 64, (g, w, h) => { const n = 24, f = w / n; for (let i = 0; i < n; i++) { const q = g.createLinearGradient(i * f, 0, (i + 1) * f, 0); q.addColorStop(0, '#a89f8e'); q.addColorStop(0.25, '#efe9dd'); q.addColorStop(0.6, '#ffffff'); q.addColorStop(1, '#a89f8e'); g.fillStyle = q; g.fillRect(i * f, 0, f + 1, h); } });
  return (fluteMat6.m = new THREE.MeshStandardMaterial({ map: t, color: 0xd6d3cc, roughness: 0.45, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.05 }));
}
// a turned foot (or head) for the smaller columns, the same either way up
const turnedCap6 = () => { const v = [[0, -0.3], [0.84, -0.3], [0.86, -0.27], [0.86, -0.19], [0.74, -0.15], [0.72, -0.12], [0.78, -0.06], [0.79, 0], [0.78, 0.06], [0.72, 0.12], [0.74, 0.15], [0.86, 0.19], [0.86, 0.27], [0.84, 0.3], [0, 0.3]].map(p => new THREE.Vector2(p[0], p[1])); return new THREE.LatheGeometry(v, 32); };
// ---------- ceiling: white plaster ripples running out from the dome, a line of light in every step ----------
// one moulded plaster coffer: stepped frame, thin gilt line, a rosette in the middle where the downlight sits
function cofferPlaster6() {
  if (cofferPlaster6.t && cofferPlaster6.T === T) return cofferPlaster6.t; cofferPlaster6.T = T;
  const S = lite ? 256 : 512, rr = (g, i, r) => { g.beginPath(); g.roundRect(i, i, 512 - 2 * i, 512 - 2 * i, r); };
  const t = canvasTex(S, S, (g, w) => { g.save(); g.scale(w / 512, w / 512); g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 512, 512);
    rr(g, 44, 26); g.fillStyle = '#d8d2c6'; g.fill(); rr(g, 58, 20); g.fillStyle = '#efeae0'; g.fill(); rr(g, 76, 14); g.lineWidth = 7; g.strokeStyle = '#cfa457'; g.stroke();
    g.save(); rr(g, 86, 12); g.clip(); const q = g.createRadialGradient(256, 256, 30, 256, 256, 250); q.addColorStop(0, '#fffdf6'); q.addColorStop(0.55, '#f0ebe0'); q.addColorStop(1, '#bfb8aa'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); g.restore();
    for (let i = 0; i < 16; i++) { g.save(); g.translate(256, 256); g.rotate(i * Math.PI / 8); g.beginPath(); g.ellipse(0, -62, 9, 28, 0, 0, 7); g.fillStyle = '#e2dccf'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(120,104,78,.55)'; g.stroke(); g.restore(); }
    g.lineWidth = 4; g.strokeStyle = '#cfa457'; g.beginPath(); g.arc(256, 256, 96, 0, 7); g.stroke(); g.restore(); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (!lite) { const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }), v = n => `rgb(${n},${n},${n})`; g.scale(0.5, 0.5); g.fillStyle = v(230); g.fillRect(0, 0, 512, 512);
    for (const [i, r, n] of [[44, 26, 170], [58, 20, 195], [70, 16, 215], [84, 12, 110]]) { rr(g, i, r); g.fillStyle = v(n); g.fill(); }
    for (let i = 0; i < 16; i++) { g.save(); g.translate(256, 256); g.rotate(i * Math.PI / 8); g.beginPath(); g.ellipse(0, -62, 9, 28, 0, 0, 7); g.fillStyle = v(165); g.fill(); g.restore(); }
    g.lineWidth = 8; g.strokeStyle = v(175); g.beginPath(); g.arc(256, 256, 96, 0, 7); g.stroke();
    const d = g.getImageData(0, 0, N, N).data, H = new Float32Array(N * N), at = (x, y) => d[(((y + N) % N) * N + (x + N) % N) * 4] / 255; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = (at(x, y) * 4 + at(x - 1, y) * 2 + at(x + 1, y) * 2 + at(x, y - 1) * 2 + at(x, y + 1) * 2) / 12;
    aux5(t).normal = normalTex5(H, N, N, 4); }
  return (cofferPlaster6.t = t);
}
function cofferMat6(m) { const c = m.clone(), t = cofferPlaster6(); c.map = t; c.emissiveMap = t; const n = (GFX5.aux.get(t) || {}).normal; if (n) { c.normalMap = n; c.normalScale = new THREE.Vector2(0.9, 0.9); } return c; }
function ceiling6(CH) {
  const { plaster, light, blue, gold } = mats6(), R = R6, flats = [], low = [], lights = [], step = 6;
  const far = Math.hypot(WALL_X, Math.max(R.z - WALL_Z, FRONT_Z - R.z)) + 2; let up = 0;
  for (let r = R.r; r < far; r += step) { const y0 = CH - up * 0.7, up1 = up ? 0 : 1, y1 = CH - up1 * 0.7; (up ? low : flats).push([r, y0, r + step, y0]); flats.push([r + step, y0, r + step, y1]); lights.push(up ? [r + step - 0.05, y0 - 0.02, r + step - 0.4, y0 - 0.02] : [r + step + 0.05, y1 - 0.02, r + step + 0.4, y1 - 0.02]); up = up1; }
  bands6(flats, cofferMat6(plaster), true); bands6(low, cofferMat6(mats6().plaster2), true); bands6(lights, light, true);
  for (let r = R.r + step / 2; r < far; r += step) { const n = Math.round(r * Math.PI * 2 / 5.2); for (let k = 0; k < n; k++) { const p = at6((k + 0.5) / n * Math.PI * 2, r, 0); if (Math.abs(p.x) > WALL_X - 1 || p.z < WALL_Z + 1 || p.z > FRONT_Z - 0.4) continue; const y = CH - (Math.round((r - R.r - step / 2) / step) % 2) * 0.7; inst('dl6', () => new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), light, M4(p.x, y - 0.03, p.z), { noShadow: true, ceil: true }); } }
  // the drum and the glass dome
  const y0 = CH, y1 = CH + R.drum, cy = (r, h, y, mat, open) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 128, 1, open !== false), mat); m.position.set(R.x, y, R.z); m.userData.ceil = true; add(m); return m; };
  const ringT = (r, th, y, mat) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, th, 10, 160), mat); m.rotation.x = Math.PI / 2; m.position.set(R.x, y, R.z); m.userData.ceil = true; add(m); return m; };
  cy(R.r, R.drum, (y0 + y1) / 2, plaster); ringT(R.r, 0.32, y0, gold); ringT(R.r - 0.1, 0.12, y0 + 0.75, blue); ringT(R.r - 0.15, 0.1, y1 - 0.5, light); ringT(R.r - 0.1, 0.3, y1, gold);
  for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, p = at6(a, R.r - 0.12, (y0 + y1) / 2 + 0.1); inst('dr6', () => new THREE.BoxGeometry(0.34, R.drum - 1.9, 0.12), mats6().ivory, M4(p.x, p.y, p.z, 0, Math.PI / 2 - a, 0), { noShadow: true, ceil: true }); }
  const sky = skyTex6(1024, 512, (g, w, h, P) => { const q = g.createLinearGradient(0, 0, 0, h); P.dome.forEach((c, i) => q.addColorStop(i * 0.5, c)); g.fillStyle = q; g.fillRect(0, 0, w, h); const rn = rng5(61);
    if (P.stars) for (let i = 0; i < 520; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.25 + rn() * 0.75) * P.stars + ')'; g.beginPath(); g.arc(rn() * w, rn() * h * 0.75, 0.5 + rn() * 1.5, 0, 7); g.fill(); }
    if (P.cloud) for (let i = 0; i < 15; i++) { const x = rn() * w, y = h * (0.3 + rn() * 0.5), s = 26 + rn() * 40; for (let k = 0; k < 9; k++) for (const o of [-w, 0, w]) { const cx = x + (k - 4) * s * 0.42 + o, cy = y - Math.sin((k + 1) / 10 * Math.PI) * s * 0.34 * (0.6 + rn() * 0.6), r = s * (0.3 + 0.3 * Math.sin((k + 1) / 10 * Math.PI)), c = g.createRadialGradient(cx, cy, 0, cx, cy, r); c.addColorStop(0, P.cloud); c.addColorStop(1, P.cloud.replace(/[\d.]+\)$/, '0)')); g.fillStyle = c; g.fillRect(cx - r, cy - r, r * 2, r * 2); } } });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R.r - 0.1, 96, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, toneMapped: false, fog: false })); dome.scale.y = R.dome / R.r; dome.position.set(R.x, y1, R.z); dome.userData.ceil = true; add(dome); anim.push(skyStep6);
  const NR = 24, rib = new THREE.InstancedMesh(new THREE.TorusGeometry(R.r - 0.25, 0.13, 6, 40, Math.PI / 2 - 0.09), mats6().ivory, NR), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let k = 0; k < NR; k++) { m4.compose(new THREE.Vector3(R.x, y1, R.z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), k / NR * Math.PI * 2), new THREE.Vector3(1, R.dome / R.r, 1)); rib.setMatrixAt(k, m4); }
  rib.frustumCulled = false; rib.userData.ceil = true; add(rib);
  for (const u of [0.3, 0.58, 0.82]) ringT((R.r - 0.25) * Math.cos(u * Math.PI / 2), 0.08, y1 + R.dome * Math.sin(u * Math.PI / 2), gold);
}
// ---------- the round hall: columns, the ring balcony, the chandelier ----------
function rotunda6() {
  try {
    const { ivory, gold, light, blue } = mats6(), R = R6, CH = ceilH(), NC = 12;
    const shaft = fluteMat6(), rc = (R.ring0 + R.ring1) / 2;
    for (let k = 0; k < NC; k++) {
      const p = at6((k + 0.5) / NC * Math.PI * 2, rc, 0);
      inst('c6', () => new THREE.CylinderGeometry(0.95, 1.08, 1, 48, 1, true), shaft, M4(p.x, CH / 2, p.z, 0, 0, 0, 1, CH, 1));
      inst('c6b', () => new THREE.CylinderGeometry(1.35, 1.55, 0.7, 48), round6(), M4(p.x, 0.35, p.z)); inst('c6g', () => new THREE.TorusGeometry(1.2, 0.09, 8, 48), gold, M4(p.x, 0.78, p.z, Math.PI / 2), { noShadow: true });
      // the crown: rings of light spreading out where the column meets the ceiling
      for (const [r, y, th] of [[1.25, 2.6, 0.07], [1.75, 1.8, 0.08], [2.35, 1.1, 0.09], [3.05, 0.55, 0.1]]) { inst('c6h' + r, () => new THREE.TorusGeometry(r, th, 8, 64), light, M4(p.x, CH - y, p.z, Math.PI / 2), { noShadow: true, ceil: true }); inst('c6k' + r, () => new THREE.CylinderGeometry(r + 0.05, r - 0.25, 0.3, 64), round6(), M4(p.x, CH - y + 0.22, p.z), { noShadow: true, ceil: true }); }
      solids.push({ x: p.x, z: p.z, r: 1.6, lvl: 'all' });
    }
    // the chandelier: a crown of glass rods hanging from the dome in slow waves, a gold bow tie at the end of each
    const NG = lite ? 260 : 760, rodM = new THREE.MeshPhysicalMaterial({ color: 0xe9f4ff, roughness: 0.08, emissive: 0xbfe0ff, emissiveIntensity: 0.55, transparent: true, opacity: 0.75 }), g = new THREE.Group(); g.position.set(R.x, 0, R.z); g.userData.dyn = true; g.userData.ceil = true; add(g);
    const rods = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 7), rodM, NG), ties = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: 0xffd98a, toneMapped: false }), NG), top = CH + R.drum + 1.6, m = new THREE.Matrix4(), q = new THREE.Quaternion(), rn = rng5(17);
    for (let i = 0; i < NG; i++) { const row = i % 5, a = i / NG * Math.PI * 2, r = 11.5 + row * 1.35 + rn() * 0.4, len = 3.2 + (4 - row) * 0.75 + 1.7 * Math.sin(a * 6 + row * 0.5) + rn() * 0.7; const x = Math.cos(a) * r, z = Math.sin(a) * r; m.compose(new THREE.Vector3(x, top - len / 2, z), q.identity(), new THREE.Vector3(1, len, 1)); rods.setMatrixAt(i, m); m.compose(new THREE.Vector3(x, top - len, z), q, new THREE.Vector3(1.5, 0.8, 0.8)); ties.setMatrixAt(i, m); }
    rods.frustumCulled = ties.frustumCulled = false; g.add(rods, ties);
    for (const r of [11.4, 14.4, 17.4]) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.13, 8, 120), gold); o.rotation.x = Math.PI / 2; o.position.y = top; g.add(o); }
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, o = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.2, 6), gold); o.position.set(Math.cos(a) * 17.4, top + 2.1, Math.sin(a) * 17.4); g.add(o); const b = new THREE.Mesh(new THREE.BoxGeometry(6, 0.1, 0.1), gold); b.position.set(Math.cos(a) * 14.4, top, Math.sin(a) * 14.4); b.rotation.y = -a; g.add(b); }
    anim.push(t => { g.rotation.y = t * 0.00002; rodM.emissiveIntensity = 0.5 + 0.12 * Math.sin(t * 0.0009); });
    if (!lite) { const sp = new THREE.SpotLight(0xfff4e2, 1200, 0, 0.72, 0.7, 2); sp.position.set(R.x, CH + 4, R.z + 0.1); sp.target.position.set(R.x, 0, R.z); scene.add(sp, sp.target); }
    void blue;
  } catch (e) { console.warn('rotunda6', e); }
  try { week6(); } catch (e) { console.warn('week6', e); }
}

// ---------- the bar lounge: ivory and sapphire sofas round a gold-rimmed table, on the right of the bar ----------
function barLounge6() {
  const X = 12, Z = -15.5, m = mats6(), rug = new THREE.MeshStandardMaterial({ color: 0x10255c, roughness: 0.95 });
  const ivory = new THREE.MeshStandardMaterial({ color: 0xd9d0bd, roughness: 0.85 }), blue = new THREE.MeshStandardMaterial({ color: 0x1f3f8f, roughness: 0.8 });
  const r0 = new THREE.Mesh(new THREE.CircleGeometry(4.3, 64), rug); r0.rotation.x = -Math.PI / 2; r0.position.set(X, 0.03, Z); add(r0);
  const r1 = new THREE.Mesh(new THREE.RingGeometry(4.05, 4.2, 64), m.gold); r1.rotation.x = -Math.PI / 2; r1.position.set(X, 0.036, Z); add(r1);
  sofa5(null, X + 2.9, 0, Z, -Math.PI / 2, ivory, 3.6); sofa5(null, X, 0, Z - 2.9, 0, blue, 3.6); sofa5(null, X, 0, Z + 2.9, Math.PI, blue, 3.6);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.07, 48), m.ivory); top.position.set(X, 0.5, Z); add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 8, 64), m.gold); rim.rotation.x = Math.PI / 2; rim.position.set(X, 0.5, Z); add(rim);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.45, 0.48, 32), m.gold); leg.position.set(X, 0.24, Z); add(leg);
  solids.push({ x: X, z: Z, r: 1.05 });
  for (const sz of [-1, 1]) { const px = X + 3.1, pz = Z + sz * 3.1; const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.7, 32), m.ivory); pot.position.set(px, 0.35, pz); add(pot); plant5(px, 0.62, pz, 40 + sz); solids.push({ x: px, z: pz, r: 0.5 }); }
}
