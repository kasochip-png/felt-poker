/* =====================================================================================================
   The new casino floor (Dec 22): modelled on Fontainebleau Las Vegas. One landmark in the middle of a great round hall,
   tall fluted columns crowned with rings of light, a chandelier of glass rods, bright white plaster and sapphire carpet.
   Straight ahead of the doors: Blast Off under the glass dome, then the Grand Wheel, then the Chip Bank's temple front.
   R6 is the hall (centre and radius); everything here is drawn around it.
   ===================================================================================================== */
const R6 = { x: 0, z: 56, r: 24, drum: 5, dome: 9, ringY: 8.4, ring0: 24, ring1: 27.4 };
const at6 = (a, r, y) => new THREE.Vector3(R6.x + Math.cos(a) * r, y || 0, R6.z + Math.sin(a) * r);
// a flat or upright band that follows a circle round the hall, cut off at the room's walls
function bands6(list, mat, ceil) {
  const W = WALL_X + 0.2, Z0 = WALL_Z - 0.2, Z1 = FRONT_Z + 0.8, P = [], N = [], I = [], inside = (x, z) => x > -W && x < W && z > Z0 && z < Z1;
  for (const [r0, y0, r1, y1] of list) {
    const n = Math.max(96, Math.ceil(Math.max(r0, r1) * 4.2)); let prev = -1;
    const flat = Math.abs(y1 - y0) < 1e-4;
    for (let k = 0; k <= n; k++) {
      const a = k / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), rm = (r0 + r1) / 2;
      if (!inside(R6.x + c * rm, R6.z + s * rm)) { prev = -1; continue; }
      const b = P.length / 3; P.push(R6.x + c * r0, y0, R6.z + s * r0, R6.x + c * r1, y1, R6.z + s * r1);
      const ny = flat ? -1 : 0, nx = flat ? 0 : -c, nz = flat ? 0 : -s; N.push(nx, ny, nz, nx, ny, nz);
      if (prev >= 0) I.push(prev, prev + 1, b, prev + 1, b + 1, b); prev = b;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I);
  const m = new THREE.Mesh(g, mat); if (ceil) m.userData.ceil = true; add(m); return m;
}
function mats6() {
  if (mats6.m && mats6.m.T === T) return mats6.m;
  return (mats6.m = { T,
    plaster: new THREE.MeshStandardMaterial({ color: 0xa8a59e, roughness: 0.92, emissive: 0xe9ecf5, emissiveIntensity: 0.16, side: THREE.DoubleSide }),
    plaster2: new THREE.MeshStandardMaterial({ color: 0x7f8796, roughness: 0.92, emissive: 0xb9c8e6, emissiveIntensity: 0.12, side: THREE.DoubleSide }),
    ivory: new THREE.MeshStandardMaterial({ color: 0xb9b5ac, roughness: 0.42 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd9b469, metalness: 1, roughness: 0.24 }),
    light: new THREE.MeshBasicMaterial({ color: 0xfff0d2, toneMapped: false, side: THREE.DoubleSide }),
    blue: new THREE.MeshBasicMaterial({ color: 0x4f9dff, toneMapped: false, side: THREE.DoubleSide }) });
}
// ---------- carpet and stone ----------
// long ivory and gold ribbons sweeping over sapphire, 9 m to a repeat: nothing small and busy
function ribbonCarpet6() {
  if (ribbonCarpet6.t) return ribbonCarpet6.t; const S = lite ? 512 : 1024;
  const t = canvasTex(S, S, (g, w, h) => {
    const k = w / 1024; g.fillStyle = '#12295c'; g.fillRect(0, 0, w, h); g.scale(k, k);
    const wave = (y0, amp, wd, col, ph, a) => { g.globalAlpha = a || 1; g.fillStyle = col; for (const o of [-1024, 0, 1024]) { g.beginPath(); for (let x = -8; x <= 1032; x += 8) g.lineTo(x, o + y0 + Math.sin(x / 1024 * Math.PI * 2 + ph) * amp); for (let x = 1032; x >= -8; x -= 8) g.lineTo(x, o + y0 + Math.sin(x / 1024 * Math.PI * 2 + ph) * amp + wd * (0.45 + 0.55 * Math.sin(x / 1024 * Math.PI * 2 + ph * 1.7 + 1) ** 2)); g.fill(); } g.globalAlpha = 1; };
    wave(120, 150, 210, '#0d1f49', 0.4); wave(560, 170, 230, '#1b3f86', 2.2, 0.8); wave(860, 130, 120, '#0d1f49', 4.1);
    wave(250, 160, 54, '#c9a35a', 0.9); wave(330, 165, 16, '#f0e6d0', 0.95); wave(700, 175, 42, '#efe6d3', 2.7, 0.9); wave(770, 172, 14, '#c9a35a', 2.75); wave(20, 140, 20, '#5f8fd8', 4.6, 0.8);
    g.setTransform(1, 0, 0, 1, 0, 0); noise(g, w, h, 60000, 0.05);
  });
  return (ribbonCarpet6.t = finishTex5(t));
}
function ring6(r0, r1, mat, y, cx, cz) {   // a flat ring (or disc) of flooring whose texture runs in metres
  const g = r0 ? new THREE.RingGeometry(r0, r1, 128, 1) : new THREE.CircleGeometry(r1, 128), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i));
  const m = new THREE.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.set(cx == null ? R6.x : cx, y, cz == null ? R6.z : cz); m.receiveShadow = !lite; add(m); return m;
}
function floor6() {
  const { gold } = mats6(), W = WALL_X, Z0 = WALL_Z, Z1 = FRONT_Z + 0.6, D = Z1 - Z0, cz = (Z0 + Z1) / 2;
  slab(0, cz, W * 2, D, surfMat5(ribbonCarpet6(), W * 2, D, 9, { roughness: 0.96 }), 0);
  const mt = marblePro5('calacatta', 2), stone = (w, d) => surfMat5(mt, w, d, 3, { color: 0x9d9a94, roughness: 0.22, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.5 }), perM = stone(1, 1);
  const edge = (x, z, w, d) => inst('w6edge', () => new THREE.BoxGeometry(1, 1, 1), gold, M4(x, 0.03, z, 0, 0, 0, w, 0.02, d), { noShadow: true });
  const walk = (x, z, w, d, along) => { slab(x, z, w, d, stone(w, d), 0.02); if (along !== 'x') for (const s of [-1, 1]) edge(x + s * w / 2, z, 0.14, d); if (along !== 'z') for (const s of [-1, 1]) edge(x, z + s * d / 2, w, 0.14); };
  const R = R6, a = R.ring0 - 1.2, b = R.ring1 + 1.4;   // the great circular promenade under the ring balcony
  ring6(a, b, perM, 0.022); for (const r of [a, b, a + 0.5, b - 0.5]) ring6(r - 0.07, r + 0.07, gold, 0.031);
  // in from the doors, on to the wheel and the bank, and out to either side
  walk(0, (R.z + a + Z1) / 2, 13, Z1 - R.z - a, 'z');
  walk(0, (R.z - a + 20.5) / 2, 13, R.z - a - 20.5, 'z');
  for (const s of [-1, 1]) walk(s * (b + W) / 2, R.z, W - b, 5, 'x');
  // the two long aisles past the bank to the back of the house, and the gallery walk that joins them
  for (const s of [-1, 1]) walk(s * 19.5, -2.5, 5, 55, 'z');
  walk(0, 23, 44, 5, 'x'); walk(0, -32.5, 44, 7, 'x');
  // the round hall itself: one great sunburst carpet, and a white launch plaza in the middle with a gold star
  const S = lite ? 1024 : 2048, sun = canvasTex(S, S, (g, w) => {
    const c = w / 2, k = w / 2 / a; g.fillStyle = '#10244f'; g.fillRect(0, 0, w, w); g.translate(c, c);
    const petal = (n, r0, r1, wd, col, off) => { g.fillStyle = col; for (let i = 0; i < n; i++) { g.save(); g.rotate((i + (off || 0)) / n * Math.PI * 2); g.beginPath(); g.moveTo(r0 * k, 0); g.bezierCurveTo((r0 + (r1 - r0) * 0.35) * k, wd * k, (r0 + (r1 - r0) * 0.7) * k, wd * 0.8 * k, r1 * k, 0); g.bezierCurveTo((r0 + (r1 - r0) * 0.7) * k, -wd * 0.8 * k, (r0 + (r1 - r0) * 0.35) * k, -wd * k, r0 * k, 0); g.fill(); g.restore(); } };
    petal(24, 6, 22.6, 1.5, '#1b3f86'); petal(24, 6, 21.6, 1.05, '#c9a35a', 0.5); petal(24, 6.4, 21, 0.72, '#efe6d3', 0.5); petal(24, 6.8, 20.4, 0.42, '#10244f', 0.5); petal(24, 8, 19, 0.3, '#6fa0e8');
    g.setTransform(1, 0, 0, 1, 0, 0); noise(g, w, w, 160000, 0.05);
  }); sun.anisotropy = lite ? 4 : 16;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(a, 128), new THREE.MeshStandardMaterial({ map: sun, roughness: 0.96 })); disc.rotation.x = -Math.PI / 2; disc.position.set(R.x, 0.012, R.z); disc.receiveShadow = !lite; add(disc);
  ring6(0, 8.2, perM, 0.018); for (const r of [8.2, 7.8]) ring6(r - 0.06, r + 0.06, gold, 0.026);
  for (const s of [-1, 1]) { slab(0, R.z + s * (8.2 + a) / 2, 5, a - 7.6, stone(5, a - 7.6), 0.016); slab(s * (8.2 + a) / 2, R.z, a - 7.6, 5, stone(a - 7.6, 5), 0.016);
    for (const q of [-1, 1]) { edge(q * 2.5, R.z + s * (8.2 + a) / 2, 0.1, a - 7.8); edge(s * (8.2 + a) / 2, R.z + q * 2.5, a - 7.8, 0.1); } }
}
// ---------- walls: ivory flutes between gold lines ----------
function wallTex6() {
  if (wallTex6.t) return wallTex6.t;
  const t = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#ece6d9'; g.fillRect(0, 0, w, h);
    const n = 32, f = w / n; for (let i = 0; i < n; i++) { const q = g.createLinearGradient(i * f, 0, (i + 1) * f, 0); q.addColorStop(0, '#b9b09e'); q.addColorStop(0.18, '#efe9dc'); q.addColorStop(0.55, '#fffdf7'); q.addColorStop(0.9, '#ddd5c5'); q.addColorStop(1, '#b0a692'); g.fillStyle = q; g.fillRect(i * f, 0, f + 1, h * 0.86); }
    g.fillStyle = '#17305f'; g.fillRect(0, h * 0.86, w, h * 0.14); g.fillStyle = '#d5ae5e'; g.fillRect(0, h * 0.85, w, 6); g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5);
  });
  return (wallTex6.t = finishTex5(t));
}
// ---------- ceiling: white plaster ripples running out from the dome, a line of light in every step ----------
function ceiling6(CH) {
  const { plaster, light, blue, gold } = mats6(), R = R6, flats = [], low = [], lights = [], step = 6;
  const far = Math.hypot(WALL_X, Math.max(R.z - WALL_Z, FRONT_Z - R.z)) + 2; let up = 0;
  for (let r = R.r; r < far; r += step) { const y0 = CH - up * 0.7, up1 = up ? 0 : 1, y1 = CH - up1 * 0.7; (up ? low : flats).push([r, y0, r + step, y0]); flats.push([r + step, y0, r + step, y1]); lights.push(up ? [r + step - 0.05, y0 - 0.02, r + step - 0.4, y0 - 0.02] : [r + step + 0.05, y1 - 0.02, r + step + 0.4, y1 - 0.02]); up = up1; }
  bands6(flats, plaster, true); bands6(low, mats6().plaster2, true); bands6(lights, light, true);
  for (let r = R.r + step / 2; r < far; r += step) { const n = Math.round(r * Math.PI * 2 / 5.2); for (let k = 0; k < n; k++) { const p = at6((k + 0.5) / n * Math.PI * 2, r, 0); if (Math.abs(p.x) > WALL_X - 1 || p.z < WALL_Z + 1 || p.z > FRONT_Z - 0.4) continue; const y = CH - (Math.round((r - R.r - step / 2) / step) % 2) * 0.7; inst('dl6', () => new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), light, M4(p.x, y - 0.03, p.z), { noShadow: true, ceil: true }); } }
  // the drum and the glass dome
  const y0 = CH, y1 = CH + R.drum, cy = (r, h, y, mat, open) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 128, 1, open !== false), mat); m.position.set(R.x, y, R.z); m.userData.ceil = true; add(m); return m; };
  const ringT = (r, th, y, mat) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, th, 10, 160), mat); m.rotation.x = Math.PI / 2; m.position.set(R.x, y, R.z); m.userData.ceil = true; add(m); return m; };
  cy(R.r, R.drum, (y0 + y1) / 2, plaster); ringT(R.r, 0.32, y0, gold); ringT(R.r - 0.1, 0.12, y0 + 0.75, blue); ringT(R.r - 0.15, 0.1, y1 - 0.5, light); ringT(R.r - 0.1, 0.3, y1, gold);
  for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, p = at6(a, R.r - 0.12, (y0 + y1) / 2 + 0.1); inst('dr6', () => new THREE.BoxGeometry(0.34, R.drum - 1.9, 0.12), mats6().ivory, M4(p.x, p.y, p.z, 0, Math.PI / 2 - a, 0), { noShadow: true, ceil: true }); }
  const sky = canvasTex(1024, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#0b1f56'); q.addColorStop(0.55, '#2456a8'); q.addColorStop(1, '#8cc4f2'); g.fillStyle = q; g.fillRect(0, 0, w, h); const rn = rng5(61); for (let i = 0; i < 520; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.25 + rn() * 0.75) + ')'; g.beginPath(); g.arc(rn() * w, rn() * h * 0.75, 0.5 + rn() * 1.5, 0, 7); g.fill(); } });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R.r - 0.1, 96, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, toneMapped: false, fog: false })); dome.scale.y = R.dome / R.r; dome.position.set(R.x, y1, R.z); dome.userData.ceil = true; add(dome);
  const NR = 24, rib = new THREE.InstancedMesh(new THREE.TorusGeometry(R.r - 0.25, 0.13, 6, 40, Math.PI / 2 - 0.09), mats6().ivory, NR), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let k = 0; k < NR; k++) { m4.compose(new THREE.Vector3(R.x, y1, R.z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), k / NR * Math.PI * 2), new THREE.Vector3(1, R.dome / R.r, 1)); rib.setMatrixAt(k, m4); }
  rib.frustumCulled = false; rib.userData.ceil = true; add(rib);
  for (const u of [0.3, 0.58, 0.82]) ringT((R.r - 0.25) * Math.cos(u * Math.PI / 2), 0.08, y1 + R.dome * Math.sin(u * Math.PI / 2), gold);
}
// ---------- the round hall: columns, the ring balcony, the chandelier ----------
function rotunda6() {
  try {
    const { ivory, gold, light, blue } = mats6(), R = R6, CH = ceilH(), NC = 12, Y = R.ringY;
    const flute = canvasTex(1024, 64, (g, w, h) => { const n = 24, f = w / n; for (let i = 0; i < n; i++) { const q = g.createLinearGradient(i * f, 0, (i + 1) * f, 0); q.addColorStop(0, '#a89f8e'); q.addColorStop(0.25, '#efe9dd'); q.addColorStop(0.6, '#ffffff'); q.addColorStop(1, '#a89f8e'); g.fillStyle = q; g.fillRect(i * f, 0, f + 1, h); } });
    const shaft = new THREE.MeshStandardMaterial({ map: flute, color: 0xd6d3cc, roughness: 0.45, emissive: 0xffffff, emissiveMap: flute, emissiveIntensity: 0.05 }), rc = (R.ring0 + R.ring1) / 2;
    for (let k = 0; k < NC; k++) {
      const p = at6((k + 0.5) / NC * Math.PI * 2, rc, 0);
      inst('c6', () => new THREE.CylinderGeometry(0.95, 1.08, 1, 48, 1, true), shaft, M4(p.x, CH / 2, p.z, 0, 0, 0, 1, CH, 1));
      inst('c6b', () => new THREE.CylinderGeometry(1.35, 1.55, 0.7, 48), ivory, M4(p.x, 0.35, p.z)); inst('c6g', () => new THREE.TorusGeometry(1.2, 0.09, 8, 48), gold, M4(p.x, 0.78, p.z, Math.PI / 2), { noShadow: true });
      // the crown: rings of light spreading out where the column meets the ceiling
      for (const [r, y, th] of [[1.25, 2.6, 0.07], [1.75, 1.8, 0.08], [2.35, 1.1, 0.09], [3.05, 0.55, 0.1]]) { inst('c6h' + r, () => new THREE.TorusGeometry(r, th, 8, 64), light, M4(p.x, CH - y, p.z, Math.PI / 2), { noShadow: true, ceil: true }); inst('c6k' + r, () => new THREE.CylinderGeometry(r + 0.05, r - 0.25, 0.3, 64), ivory, M4(p.x, CH - y + 0.22, p.z), { noShadow: true, ceil: true }); }
      solids.push({ x: p.x, z: p.z, r: 1.6 });
    }
    // the ring balcony: a white deck with a gold lip, a ribbon of light and a glass rail
    const under = new THREE.Mesh(new THREE.RingGeometry(R.ring0, R.ring1, 160), mats6().plaster); under.rotation.x = Math.PI / 2; under.position.set(R.x, Y, R.z); add(under);
    const deck = new THREE.Mesh(new THREE.RingGeometry(R.ring0, R.ring1, 160), ivory); deck.rotation.x = -Math.PI / 2; deck.position.set(R.x, Y + 0.9, R.z); add(deck);
    const tw = canvasTex(4096, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#0d1f49'); q.addColorStop(1, '#1b3f86'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe2a0'; g.font = '700 70px Cinzel, Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = ['F E L T', '\u2666', 'BLAST OFF', '\u2666', 'GRAND WHEEL', '\u2666', 'CHIP BANK', '\u2666']; for (let i = 0; i < 8; i++) g.fillText(L[i], (i + 0.5) * w / 8, h / 2 + 4); }, [3, 1]); tw.wrapS = THREE.RepeatWrapping;
    for (const [r, side, flip] of [[R.ring0, THREE.BackSide, -1], [R.ring1, THREE.FrontSide, 1]]) {
      const t = tw.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3 * flip, 1); const f = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.9, 160, 1, true), new THREE.MeshBasicMaterial({ map: t, side, toneMapped: false })); f.position.set(R.x, Y + 0.45, R.z); add(f);
      for (const [y, th, m] of [[Y, 0.1, gold], [Y + 0.9, 0.1, gold], [Y - 0.12, 0.05, light], [Y + 1.95, 0.05, gold]]) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, th, 8, 200), m); o.rotation.x = Math.PI / 2; o.position.set(R.x, y, R.z); add(o); }
      const gl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.0, 128, 1, true), mat5().glass); gl.position.set(R.x, Y + 1.45, R.z); add(gl); }
    for (let k = 0; k < 72; k++) { const p = at6((k + 0.5) / 72 * Math.PI * 2, rc, 0); inst('dl6b', () => new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16), light, M4(p.x, Y - 0.03, p.z), { noShadow: true }); }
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
