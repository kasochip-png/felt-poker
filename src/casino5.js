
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
const BAR5 = { x: 0, z: -6, r: 3.9 };
const DARTS5 = { x: 47.2, z: 16 };
const PR5 = { x0: -48, x1: -24.5, z0: -30, z1: 2, door0: -14, door1: -6 };   // poker room walls and its doorway
const LAYOUT5 = [
  // Hold'em is the heart of the house: tables 1-4 sit in the center pit around the bar, where everyone walks past
  { kind: 'table', game: 'poker', slot: 0, num: 1, x: -12.2, z: 1, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 1, num: 2, x: -12.2, z: -10.5, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 2, num: 3, x: -8.6, z: -21.2, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 3, num: 4, x: 8.6, z: -21.2, label: "HOLD'EM" },
  // blackjack and In-Between have the walled table-games room on the left
  { kind: 'table', game: 'blackjack', slot: 0, num: 5, x: -30.4, z: -7.5, label: 'BLACKJACK' },
  { kind: 'table', game: 'blackjack', slot: 1, num: 6, x: -30.4, z: -21, label: 'BLACKJACK' },
  { kind: 'table', game: 'inbetween', slot: 0, num: 7, x: -41, z: -7.5, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'inbetween', slot: 1, num: 8, x: -41, z: -21, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'craps', slot: 0, num: 9, x: 12.2, z: 1.6, label: 'CRAPS' },
  { kind: 'table', game: 'roulette', slot: 0, num: 10, x: 12.2, z: -10.5, label: 'ROULETTE' },
  // upstairs in the High Limit salon: executive tables for 100/200 blinds and up (the server's high stakes land here)
  { kind: 'table', game: 'poker', slot: 4, hslot: 0, hi: true, num: 11, x: -42.5, z: -27.5, y: 6, lvl: 1, label: "HIGH LIMIT HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 5, hslot: 1, hi: true, num: 12, x: -42.5, z: -17, y: 6, lvl: 1, label: "HIGH LIMIT HOLD'EM" },
  { kind: 'table', game: 'blackjack', slot: 2, hslot: 0, hi: true, num: 13, x: -42.5, z: -6.5, y: 6, lvl: 1, label: 'HIGH LIMIT BLACKJACK' }
];
// slot pods: two banks back to back, machines facing out on both sides (how real floors cluster slots)
for (const [c, z] of [[30.5, -21], [41.5, -21], [30.5, -7], [41.5, -7], [30.5, 6.5], [41.5, 6.5]]) {
  const k = LAYOUT5.filter(l => l.game === 'slots').length;
  LAYOUT5.push({ kind: 'table', game: 'slots', slot: k, x: c + 0.5, z, ry: Math.PI / 2, label: 'SLOTS', tx: c, tz: z });
  LAYOUT5.push({ kind: 'table', game: 'slots', slot: k + 1, x: c - 0.5, z, ry: -Math.PI / 2, label: 'SLOTS', notag: true });
}



// ---------- materials ----------
function mat5() {
  if (mat5.m && mat5.m.T === T) return mat5.m;
  const brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.35, metalness: 0.1 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xcfe4ea, roughness: 0.04, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false });
  return (mat5.m = { T, brass, stone, glass, glow });
}
const floorTexs = [];
function floorTexOf(draw, rep, size) { const t = canvasTex(size || 512, size || 512, draw, rep); t.anisotropy = lite ? 4 : 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; floorTexs.push(t); return t; }
// a classic patterned casino carpet: a repeating medallion on a rich ground (low contrast so it doesn't shimmer)
function carpet5(base, a, b, rep) {
  return floorTexOf((g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const s = w / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const cx = i * s + s / 2, cy = j * s + s / 2;
      g.strokeStyle = a; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, s * 0.34, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, s * 0.22, 0, Math.PI * 2); g.stroke();
      g.fillStyle = b; for (let k = 0; k < 8; k++) { const an = k / 8 * Math.PI * 2; g.beginPath(); g.ellipse(cx + Math.cos(an) * s * 0.28, cy + Math.sin(an) * s * 0.28, s * 0.07, s * 0.035, an, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = a; g.beginPath(); g.arc(cx, cy, s * 0.06, 0, Math.PI * 2); g.fill();
      g.strokeStyle = b; g.lineWidth = 2; g.beginPath(); g.moveTo(i * s, j * s + s / 2); g.lineTo(i * s + s / 2, j * s); g.lineTo(i * s + s, j * s + s / 2); g.lineTo(i * s + s / 2, j * s + s); g.closePath(); g.stroke();
    }
    noise(g, w, h, 9000, 0.05);
  }, rep);
}
function marble5(rep, light) {
  return floorTexOf((g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, light ? '#d9d2c4' : '#7d7468'); gr.addColorStop(1, light ? '#c4bba9' : '#5e574d'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 50; i++) { g.strokeStyle = Math.random() < 0.3 ? `rgba(214,178,110,${0.12 + Math.random() * 0.15})` : `rgba(${light ? '120,110,96' : '230,224,210'},${0.05 + Math.random() * 0.1})`; g.lineWidth = 0.5 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.4) * 90; y += (Math.random() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = light ? 'rgba(90,80,64,.35)' : 'rgba(40,34,28,.5)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
    noise(g, w, h, 8000, 0.03);
  }, rep);
}
// a flat floor piece; layers stack at clearly separate heights so nothing flickers
function slab(x, z, w, d, material, y) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = !lite; add(m); return m; }
const repMat = (tex, w, d, tile, opt) => { const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / tile, d / tile); return new THREE.MeshPhysicalMaterial(Object.assign({ map: t, roughness: 0.9 }, opt || {})); };

// ---------- the room ----------
function shell5() {
  const { brass, stone } = mat5(), CH = ceilH(), W = WALL_X, Z0 = WALL_Z, Z1 = FRONT_Z + 0.6;
  const D = Z1 - Z0, cz = (Z0 + Z1) / 2;
  // floor layers: 0 = base carpet, 0.01 = zone carpets / stone, 0.02 = marble aisles, 0.03 = brass inlays
  const baseC = carpet5('#3a0f16', '#b88a4a', '#6b1a24');
  slab(0, cz, W * 2, D, repMat(baseC, W * 2, D, 3.2), 0);
  const pitC = carpet5('#1c1a3a', '#c8a062', '#2e2a5a');
  slab(0, (LOOP.z0 + LOOP.w + LOOP.z1 - LOOP.w) / 2, (LOOP.x1 - LOOP.w) * 2, (LOOP.z1 - LOOP.z0) - LOOP.w * 2, repMat(pitC, 1, 1, 3.6 / 34), 0.01).material.map.repeat.set(34 / 3.6, 44 / 3.6);
  const pokC = carpet5('#0d2a2c', '#c8a062', '#14444a');
  slab((PR5.x0 + PR5.x1) / 2, (PR5.z0 + PR5.z1) / 2, PR5.x1 - PR5.x0, PR5.z1 - PR5.z0, repMat(pokC, PR5.x1 - PR5.x0, PR5.z1 - PR5.z0, 3.4), 0.01);
  const stoneT = marble5(null, true);
  slab(-36, 21, 24, 30, repMat(stoneT, 24, 30, 2.4, { roughness: 0.4, clearcoat: 0.3 }), 0.01);   // conservatory stone
  // the racetrack and the foyer: polished marble with brass edges
  const mt = marble5();
  const mm = (w, d) => repMat(mt, w, d, 2.5, { roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.5 });
  const L = LOOP, w = L.w;
  const strips = [[0, L.z1 - w / 2, L.x1 - L.x0, w], [0, L.z0 + w / 2, L.x1 - L.x0, w], [L.x0 + w / 2, (L.z0 + L.z1) / 2, w, L.z1 - L.z0 - w * 2], [L.x1 - w / 2, (L.z0 + L.z1) / 2, w, L.z1 - L.z0 - w * 2],
    [0, (L.z1 + FRONT_Z + 0.6) / 2, 12, FRONT_Z + 0.6 - L.z1],          // the foyer from the doors
    [0, L.z0 - 5, 30, 10]];                                             // back promenade to the water wall
  for (const [x, z, sw, sd] of strips) {
    slab(x, z, sw, sd, mm(sw, sd), 0.02);
    for (const [ex, ez, ew, ed] of [[x, z - sd / 2, sw, 0.12], [x, z + sd / 2, sw, 0.12], [x - sw / 2, z, 0.12, sd], [x + sw / 2, z, 0.12, sd]]) inst('w5edge', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(ex, 0.03, ez, 0, 0, 0, ew, 0.02, ed), { noShadow: true });
  }
  // a brass compass medallion in the foyer
  const med = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.8, 96), new THREE.MeshBasicMaterial({ color: T.trim })); med.rotation.x = -Math.PI / 2; med.position.set(0, 0.03, 29.5); add(med);
  const star = new THREE.Shape(); for (let k = 0; k < 16; k++) { const r = k % 2 ? 0.6 : 2.4, a = k / 16 * Math.PI * 2; k ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const st = new THREE.Mesh(new THREE.ShapeGeometry(star), new THREE.MeshBasicMaterial({ color: T.trim, transparent: true, opacity: 0.55 })); st.rotation.x = -Math.PI / 2; st.position.set(0, 0.031, 29.5); add(st);
  // walls: walnut panels with a dark base; the front wall has the glass doors
  const wallTex = canvasTex(1024, 512, (g, ww, hh) => {
    for (let i = 0; i < 32; i++) { const x = i * 32, c = new THREE.Color(T.wall).offsetHSL(0, 0, (Math.random() - 0.5) * 0.04); g.fillStyle = '#' + c.getHexString(); g.fillRect(x, 0, 32, hh);
      for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(20,10,4,${0.08 + Math.random() * 0.1})`; g.lineWidth = 1; g.beginPath(); const xx = x + Math.random() * 30; g.moveTo(xx, 0); g.bezierCurveTo(xx + 4, hh / 3, xx - 4, 2 * hh / 3, xx + 2, hh); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 30, 0, 2, hh); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, hh * 0.82, ww, hh * 0.18);
    g.fillStyle = '#' + new THREE.Color(T.trim).getHexString(); g.fillRect(0, hh * 0.815, ww, 4); g.globalAlpha = 0.5; g.fillRect(0, hh * 0.06, ww, 3); g.globalAlpha = 1;
  });
  const wm = (len) => { const t = wallTex.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 12, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); };
  // walls are boxes (not planes) so the camera never sees through them, even pressed right up against one
  const wall = (x, z, lx, lz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(lx, CH, lz), wm(Math.max(lx, lz))); b.position.set(x, CH / 2, z); add(b); };
  wall(0, Z0 - 0.3, W * 2 + 1.2, 0.6); wall(-W - 0.3, cz, 0.6, D + 1.2); wall(W + 0.3, cz, 0.6, D + 1.2);
  wall(-W / 2 - 4, Z1 + 0.3, W - 8, 0.6); wall(W / 2 + 4, Z1 + 0.3, W - 8, 0.6);
  { const hd = new THREE.Mesh(new THREE.BoxGeometry(16, CH - 6.3, 0.6), wm(16)); hd.position.set(0, 6.3 + (CH - 6.3) / 2, Z1 + 0.3); add(hd); }
  entrance5(Z1);
  // ceiling: a coffered grid with downlights, taller domes over the pit and the conservatory skylight
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(W * 2 + 1, 0.2, D + 1), new THREE.MeshStandardMaterial({ color: T.ceil, roughness: 1 })); ceil.position.set(0, CH + 0.1, cz); ceil.userData.ceil = true; add(ceil);
  ceiling5(CH);
  // columns around the room and along the racetrack
  const colM = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.45, metalness: 0.3 });
  const cols = [];
  for (const z of [-30, -18, -6, 6, 18, 30]) { cols.push([-W + 0.9, z], [W - 0.9, z]); }
  for (const x of [-24, -12, 12, 24]) cols.push([x, Z0 + 0.9]);   // (±36 left out: the axe and archery ranges and their signs sit there)
  for (const [x, z] of [[LOOP.x0 - 0.9, LOOP.z1 + 0.9], [LOOP.x1 + 0.9, LOOP.z1 + 0.9]]) cols.push([x, z]);   // (the back two made way for the staircases)
  for (const [x, z] of cols) {
    // inside the upstairs wings the rooms have their own walls, so the side-wall columns stop under the balcony
    const inWing = Math.abs(x) > 40 && z < 2 && z > -34, top = inWing ? UP5 : CH;
    inst('c5', () => new THREE.CylinderGeometry(0.55, 0.6, 1, 32), colM, M4(x, top / 2, z, 0, 0, 0, 1, top, 1));
    for (const y of [0.3, top - 0.4]) inst('c5cap', () => new RoundedBoxGeometry(1.6, 0.6, 1.6, 3, 0.1), colM, M4(x, y, z));
    inst('c5ring', () => new THREE.TorusGeometry(0.62, 0.04, 8, 32), brass, M4(x, 2.2, z, Math.PI / 2), { noShadow: true });
    solids.push({ x, z, rx: 0.75, rz: 0.75, lvl: inWing ? 0 : inMezz5(x, z) ? 2 : 0 });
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
  const beam = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.6 }), { brass } = mat5();
  const lightM = new THREE.MeshBasicMaterial({ color: 0xffe2b5, toneMapped: false });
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
      for (let i = 0; i < 170; i++) {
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
  for (const [x, z] of [[-12.2, -4.5], [12.2, -4.5], [-30.2, -14], [0, -21]]) {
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
      inst('b5' + c, () => new THREE.CylinderGeometry(0.07, 0.08, 0.42, 10), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.1, transparent: true, opacity: 0.85, emissive: c, emissiveIntensity: 0.3 }), M4(x + Math.cos(a) * 1.7, 1.45 + r * 0.8, z + Math.sin(a) * 1.7), { noShadow: true }); }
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
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2 + 0.2, r = R0 - 0.3 + (k % 3 - 1) * 0.1; inst('bg5', () => new THREE.CylinderGeometry(0.06, 0.045, 0.16, 10), glassM, M4(x + Math.cos(a) * r, 1.21, z + Math.sin(a) * r), { noShadow: true }); }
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
function conservatory5() {
  const { brass } = mat5(), CH = ceilH();
  // skylight: a night sky through glass panes, held by brass ribs
  const x0 = -48, x1 = -24.5, z0 = 6.5, z1 = FRONT_Z + 0.6, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshBasicMaterial({ color: 0x0b1530, toneMapped: false, fog: false, map: canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#1d2f5a'); gr.addColorStop(1, '#070b18'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } }) }));
  sky.rotation.x = Math.PI / 2; sky.position.set(cx, CH + 3.4, cz); sky.userData.ceil = true; add(sky);
  for (let x = x0 + 2.35; x < x1; x += 2.35) inst('skyRib', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(x, CH + 3.2, cz, 0, 0, 0, 0.08, 0.12, z1 - z0), { noShadow: true, ceil: true });
  for (let z = z0 + 2.4; z < z1; z += 2.4) inst('skyRib', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(cx, CH + 3.2, z, 0, 0, 0, x1 - x0, 0.12, 0.08), { noShadow: true, ceil: true });
  // the light well walls up to the skylight
  for (const [x, z, w, d] of [[cx, z0, x1 - x0, 0.2], [x1, cz, 0.2, z1 - z0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 3.6, d), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.6 })); b.position.set(x, CH + 1.6, z); b.userData.ceil = true; add(b); }
  // the tree, much bigger than before, on a round planter with presents
  TREE.x = TREE5.x; TREE.z = TREE5.z;
  const g = new THREE.Group(); g.position.set(TREE5.x, 0, TREE5.z); add(g);
  const bed = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.5, 64), new THREE.MeshStandardMaterial({ color: 0x23302a, roughness: 0.8 })); bed.position.y = 0.25; g.add(shadowy(bed));
  const bedRim = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.08, 8, 72), brass); bedRim.rotation.x = Math.PI / 2; bedRim.position.y = 0.5; g.add(bedRim);
  const snowM = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.9 });
  const sn = new THREE.Mesh(new THREE.CircleGeometry(4.15, 64), snowM); sn.rotation.x = -Math.PI / 2; sn.position.y = 0.51; g.add(sn);
  const fir = firTree(); fir.scale.setScalar(1.75); fir.position.y = 0.5; g.add(fir);
  // the presents: big, spread in an arc in front of the tree (facing the racetrack); you click them right here
  giftObjs = [];
  for (let i = 0; i < 9; i++) {
    const a = -0.95 + i * (1.9 / 8), r = i % 2 ? 5.6 : 4.9;
    const box = giftModel(i, 1.05); box.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); box.rotation.y = -a + ((i * 53) % 7 - 3) * 0.1;
    box.userData.i = i; box.userData.kind = 'gift'; g.add(shadowy(box)); giftObjs.push(box);
  }
  g.userData = { kind: 'gifts', label: 'HOLIDAY GIFTS' }; picks.push(g);
  xtags.push(nameTag(scene, 'HOLIDAY GIFTS', TREE5.x, 14.8, TREE5.z, '#e9c98a', 'Open one a day'));
  solids.push({ x: TREE5.x, z: TREE5.z, r: 4.6 });
  // flower beds and hedges around the edge, lanterns and benches
  const leaf = new THREE.MeshStandardMaterial({ color: 0x2f6e45, roughness: 0.8 }), pot = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 });
  const flowers = [0xc8202f, 0xf4efe6, 0xe0457b, 0xffc94a];
  const bedAt = (x, z, w, d, k) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, 0.6, d, 3, 0.1), pot); b.position.set(x, 0.3, z); add(shadowy(b));
    const hedge = new THREE.Mesh(new RoundedBoxGeometry(w - 0.16, 0.42, d - 0.16, 4, 0.18), new THREE.MeshStandardMaterial({ color: 0x2a6340, roughness: 0.9 })); hedge.position.set(x, 0.72, z); add(shadowy(hedge));
    for (let i = 0; i < Math.round(w * d * 3); i++) { const fx = x + (Math.random() - 0.5) * (w - 0.45), fz = z + (Math.random() - 0.5) * (d - 0.45), c = (i + k) % 4;
      inst('cvF' + c, () => new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshStandardMaterial({ color: flowers[c], roughness: 0.55 }), M4(fx, 0.94 + Math.random() * 0.04, fz), { noShadow: true }); }
    solids.push({ x, z, rx: w / 2 + 0.05, rz: d / 2 + 0.05 });
  };
  bedAt(-46.5, 20, 2.2, 22, 0); bedAt(-36, 34.6, 22, 1.6, 1); bedAt(-36, 8, 22, 1.4, 2);
  // poinsettia urns along the racetrack side, with gaps to walk in
  for (const z of [9.5, 16, 26, 32.5]) { inst('cvUrn', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(-24.8, 0.55, z)); poinsettia5(-24.8, 1.05, z, z); solids.push({ x: -24.8, z, rx: 0.8, rz: 0.8 }); }
  // lantern posts
  for (const [x, z] of [[-29, 12], [-29, 29], [-43, 12], [-43, 29]]) { inst('cvLp', () => new THREE.CylinderGeometry(0.06, 0.1, 3.2, 10), brass, M4(x, 1.6, z)); inst('cvLg', () => new THREE.SphereGeometry(0.28, 16, 12), mat5().glow, M4(x, 3.35, z), { noShadow: true }); solids.push({ x, z, rx: 0.25, rz: 0.25 }); }
  sign('CONSERVATORY', -24.4, 7.4, 21, '#e9c98a', 6.4, Math.PI / 2);
  // snow drifting down through the skylight
  if (!lite) {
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
    g.fillStyle = '#f4efe6'; g.font = '700 26px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    ord.forEach((n, k) => { const a = k / 20 * Math.PI * 2 - Math.PI / 2; g.fillText(String(n), cx + Math.cos(a) * R * 1.04, cy + Math.sin(a) * R * 1.04); });
  });
}
function darts5() {
  const { brass } = mat5(), x = DARTS5.x, z = DARTS5.z;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = { kind: 'darts', label: 'DARTS' }; add(g); picks.push(g);
  const tex = boardTex5();
  for (const dz of [-2.6, 2.6]) {
    const cab = new THREE.Mesh(new RoundedBoxGeometry(0.3, 2.4, 2.1, 3, 0.06), M.wood); cab.position.set(0.1, 2.0, dz); g.add(cab);
    const bd = new THREE.Mesh(new THREE.CircleGeometry(0.85, 64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); bd.position.set(-0.07, 2.0, dz); bd.rotation.y = -Math.PI / 2; g.add(bd);
    const lampA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.25, 0.3, 16, 1, true), brass); lampA.position.set(-0.6, 3.5, dz); g.add(lampA);
    const oche = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 1.2), brass); oche.position.set(-7.0, 0.04, dz); g.add(oche);
  }
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 9), new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.9 })); mat.rotation.x = -Math.PI / 2; mat.position.set(-3.6, 0.035, 0); g.add(mat);
  sign('DARTS', x - 0.3, 4.6, z, '#7fe0d6', 3.4, -Math.PI / 2);
  hoverRing(g, 2.2, 4.4);
  solids.push({ x: x, z, rx: 0.4, rz: 4 });
  shadowy(g); return g;
}

// ---------- players' lounge: sofas facing a live leaderboard screen ----------
const LOUNGE5 = { x: 47.55, z: 25 };
let leadScr = null;
function leadersDraw(list) {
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
function lounge5() {
  const { brass } = mat5(), x = LOUNGE5.x, z = LOUNGE5.z;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = { kind: 'leaders', label: 'LEADERBOARD' }; add(g); picks.push(g);
  const c = document.createElement('canvas'); c.width = 1280; c.height = 576; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; leadScr = { c, t };
  const frame = new THREE.Mesh(new RoundedBoxGeometry(0.25, 4.6, 8.4, 3, 0.08), M.wood); frame.position.set(0.05, 4.3, 0); g.add(frame);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.75, 8.55), brass); trim.position.set(0.12, 4.3, 0); g.add(trim);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.9, 3.55), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.set(-0.09, 4.3, 0); scr.rotation.y = -Math.PI / 2; g.add(scr);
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
  sign('THE LOUNGE', x - 0.3, 7.3, z, '#e9c98a', 5.2, -Math.PI / 2);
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
      inst(red ? 'cvPr' : 'cvPg', () => new THREE.SphereGeometry(0.5, 10, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: red ? 0xc8202f : 0x2f6e45, roughness: 0.6 }), M4(x, y + ring * 0.09, z, 0, -a, -t, 0.05, len, 0.24));
    }
  }
  inst('cvPc', () => new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffd34a, roughness: 0.5 }), M4(x, y + 0.3, z), { noShadow: true });
}
// a potted plant: long arching blades instead of lumpy balls
const LEAF5 = [0x2f6e45, 0x3d8452, 0x25583a];
function plant5(x, y, z, seed) {
  const r = n => { const v = Math.sin((seed + 1) * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
  const N = 13;
  for (let k = 0; k < N; k++) {
    const a = k / N * Math.PI * 2 + r(k) * 0.4, inner = k % 3 === 0, t = inner ? 0.15 + r(k + 9) * 0.2 : 0.45 + r(k + 5) * 0.5, len = inner ? 1.5 + r(k + 3) * 0.4 : 1.1 + r(k + 7) * 0.5;
    inst('plb5' + (k % 3), () => new THREE.SphereGeometry(0.5, 10, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: LEAF5[k % 3], roughness: 0.7 }), M4(x + Math.cos(a) * 0.12, y, z + Math.sin(a) * 0.12, 0, -a, -t, 0.07, len, 0.3));
  }
}
// ---------- back promenade: benches and planters ----------
function promenade5() {
  const pot = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 }), leaf = new THREE.MeshStandardMaterial({ color: 0x2f6e45, roughness: 0.8 }), { brass } = mat5();
  for (const [x, z] of [[-13, -33], [13, -33], [-3.4, 27], [3.4, 27], [-3.4, 33], [3.4, 33], [-17.5, 26.5], [17.5, 26.5]]) {
    inst('apot', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(x, 0.55, z));
    inst('aring', () => new THREE.TorusGeometry(0.76, 0.04, 6, 32), brass, M4(x, 1.1, z, Math.PI / 2), { noShadow: true });
    plant5(x, 1.0, z, x * 7 + z);
    solids.push({ x, z, rx: 0.8, rz: 0.8 });
  }
  // benches facing the water wall
  for (const x of [-6, 6]) { const b = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.5, 0.9, 3, 0.12), new THREE.MeshStandardMaterial({ color: 0x1f3f44, roughness: 0.8 })); b.position.set(x, 0.4, -34.5); add(shadowy(b)); solids.push({ x, z: -34.5, rx: 1.7, rz: 0.55 }); }
}

// ---------- wayfinding signs hanging over the racetrack ----------
function signs5() {
  const wood = M.wood, { brass } = mat5(), CH = ceilH();
  for (const [x, z, txt, col, ry] of [[-19.5, 14, '← TABLE GAMES · CONSERVATORY', '#7fe0d6', 0], [19.5, 14, 'SLOTS · SHOP · DARTS →', '#e9c98a', 0], [0, -29.2, 'UPSTAIRS · HIGH LIMIT · CHILL ROOMS · AXES · ARCHERY', '#e9c98a', Math.PI]]) {
    // the back sign is fixed to the bridge fascia (no hanging rods through the overlook)
    const onBridge = z < -20, W = onBridge ? 9 : 6.4, Y = onBridge ? UP5 - 1.05 : 6.4;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.9, 0.25), wood); bar.position.set(x, Y, z); bar.rotation.y = ry; add(bar);
    if (!onBridge) for (const sx of [-1, 1]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, CH - Y - 0.4, 6), brass); rod.position.set(x + sx * (W / 2 - 0.3) * Math.cos(ry), (CH + Y + 0.4) / 2, z); add(rod); }
    const t = canvasTex(Math.round(96 * W / 0.86), 96, (g, w, h) => { g.fillStyle = '#0a0d14'; g.fillRect(0, 0, w, h); let fs = 50; g.font = '700 ' + fs + 'px Inter, Arial, sans-serif'; while (g.measureText(txt).width > w - 40 && fs > 24) { fs -= 2; g.font = '700 ' + fs + 'px Inter, Arial, sans-serif'; } g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = col; g.fillText(txt, w / 2, h / 2 + 2); });
    for (const sd of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.86), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(x, Y, z + 0.13 * sd); if (sd < 0) f.rotation.y = Math.PI; add(f); }
  }
  // a lit SLOTS header over the slot pods
  sign('SLOTS', 30, 7.4, -27, '#ff7a6b', 7, 0);
}

// ---------- the whole floor ----------
function build5() {
  shell5();
  for (const L of LAYOUT) {
    const info = { kind: 'table', game: L.game, slot: L.slot, label: L.label, num: L.num, hi: !!L.hi, y: L.y || 0, lvl: L.lvl || 0 };
    const o = L.game === 'poker' ? pokerTable(L.x, L.z, Object.assign(info, { label: (L.hi ? 'HIGH LIMIT  ·  ' : 'FELT  ·  ') + L.num })) : L.game === 'blackjack' ? bjTable(L.x, L.z, info) : L.game === 'inbetween' ? ibTable(L.x, L.z, info) : L.game === 'roulette' ? rouletteTable(L.x, L.z, info) : L.game === 'craps' ? crapsTable(L.x, L.z, info) : slotBank(L.x, L.z, 4, info, L.ry || 0);
    o.userData.label = L.label; tableObjs[L.game + L.slot] = o;
    if (o.userData.dealer) { const [dx, dz] = o.userData.dealer, w = new THREE.Vector3(dx, 0, dz).applyMatrix4(o.userData.P), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.set(w.x, w.y, w.z); d.scale.setScalar(1.05); add(d); }
    if (L.num) tableSign(o, L.num, L.game);
  }
  grandWheel(0, 11);
  waterWall(); pokerRoom5(); bar5(BAR5.x, BAR5.z); conservatory5(); darts5(); lounge5(); mezz5(); highLimit5(); chillRooms5(); range5('axe'); range5('archery'); overlook5(); decor5(); promenade5(); signs5();
  cashier(36, 31.5); inviteKiosk(8.5, 30); boutique(SHOP_X, 15.5);
  pitPodium(0, -21.2);
  doorway(scene, CLASSIC_X, BACK_Z, { kind: 'classic' }, 'CLASSIC FELT', 'Casual · free chips · room codes', '#4fe08a', 'classic');
  // spotlights: pools of warm light over the pits, the poker room, the slots and the doors
  if (!lite) for (const [x, z, ang, pw] of [[-12.2, -4.5, 0.6, 700], [12.2, -4.5, 0.6, 700], [-30.2, -14, 0.75, 900], [30.5, -14, 0.75, 700], [0, 11, 0.45, 700], [0, -21.2, 0.6, 500], [SHOP_X, 15.5, 0.4, 260], [40, 16, 0.45, 260]]) {
    const sp = new THREE.SpotLight(T.pool, pw * 0.55, 0, ang, 0.6, 2); sp.position.set(x, ceilH() - 0.4, z + 1.5); sp.target.position.set(x, 0, z); scene.add(sp, sp.target);
  }
}
function setBounds5(on) {
  if (on) { WALL_X = 48; WALL_Z = -40; FRONT_Z = 35.4; BACK_Z = -39.6; DOOR_X = [17, 20.6, 24.2]; CLASSIC_X = -34; SHOP_X = 30; LAYOUT = LAYOUT5; STAND.gifts = [7.2, -0.5]; }
  else { WALL_X = 34; WALL_Z = -17; FRONT_Z = 23.5; BACK_Z = -16.6; DOOR_X = [13.2, 16.8, 20.4]; CLASSIC_X = -27; SHOP_X = -15.5; LAYOUT = LAYOUT_OLD; STAND.gifts = [-3.4, 4.8]; }
}

/* ---------------- navigation: a walkable grid over the floor and A* paths across it ---------------- */
let NAV = null;
let NAV1 = null;
function navBuild(lv) {
  lv = lv || 0; const H = lv ? UP5 : 0;
  const cs = 0.5, x0 = -WALL_X, z0 = WALL_Z, nx = Math.ceil(WALL_X * 2 / cs), nz = Math.ceil((FRONT_Z - WALL_Z) / cs);
  const free = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * cs, z = z0 + (j + 0.5) * cs; if (G5ON && surf5(x, z, H) !== H) continue; const [rx, rz] = resolve(x, z, lv); free[j * nx + i] = Math.hypot(rx - x, rz - z) < 0.02 ? 1 : 0; }
  const N = { cs, x0, z0, nx, nz, free, cache: new Map() };
  if (lv) NAV1 = N; else NAV = N;
  return N;
}
// a path between any two points, using a staircase when they're on different floors
function navOn(lv, fn) { const keep = NAV; NAV = lv ? (NAV1 || navBuild(1)) : (keep || navBuild(0)); try { return fn(); } finally { if (lv) NAV = keep; } }
function navPath2(from, to) {
  const la = from.y > UP5 - 0.6 ? 1 : 0, lb = to.y > UP5 - 0.6 ? 1 : 0, Y = l => l ? UP5 : 0;
  const onL = (pts, l) => pts && pts.map(p => new THREE.Vector3(p.x, Y(l), p.z));
  if (la === lb && from.y > 0.6 && from.y < UP5 - 0.6) { /* on the stairs: finish the flight first */ }
  if (la === lb && !(from.y > 0.6 && from.y < UP5 - 0.6)) return onL(navOn(la, () => navPath(from, to)), la);
  let best = null, bc = 1e9;
  for (const s of STAIRS5) {
    const dir = Math.sign(s.highX - s.lowX), zc = (s.z0 + s.z1) / 2;
    const bot = new THREE.Vector3(s.lowX - dir * 0.9, 0, zc), foot = new THREE.Vector3(s.lowX + dir * 0.2, 0, zc);
    const head = new THREE.Vector3(s.highX - dir * 0.6, stairH5(s, s.highX - dir * 0.6), zc), top = new THREE.Vector3(s.highX - dir * 0.6, UP5, s.z0 - 0.9);
    const lower = la === 0 ? from : to, c = Math.hypot(lower.x - bot.x, lower.z - bot.z) + Math.hypot((la ? from : to).x - top.x, (la ? from : to).z - top.z);
    if (c < bc) { bc = c; best = { bot, foot, head, top }; }
  }
  const S = best; let a, b;
  if (from.y > 0.6 && from.y < UP5 - 0.6) {   // already on a staircase: go to whichever end matches where you're heading
    return lb ? [from.clone(), S.head, S.top].concat((onL(navOn(1, () => navPath(S.top, to)), 1) || [to.clone()]).slice(1))
      : [from.clone(), S.foot, S.bot].concat((onL(navOn(0, () => navPath(S.bot, to)), 0) || [to.clone()]).slice(1));
  }
  if (la === 0) { a = onL(navOn(0, () => navPath(from, S.bot)), 0); b = onL(navOn(1, () => navPath(S.top, to)), 1); if (!a || !b) return null; return a.concat([S.foot, S.head], b); }
  a = onL(navOn(1, () => navPath(from, S.top)), 1); b = onL(navOn(0, () => navPath(S.bot, to)), 0); if (!a || !b) return null; return a.concat([S.head, S.foot], b);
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
// Guests pick something to do (play a slot, sit at the bar, watch a table, admire the tree, stroll the racetrack),
// walk there along the nav grid, do it for a while, then pick something else.
let C5 = null;
const C5_MAX = 140;
function crowd5Init() {
  const g = new THREE.Group(); g.userData.dyn = true; add(g);
  const bodyM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.46, 0.5, 6, 14), bodyM, C5_MAX); body.castShadow = false; body.count = 0;
  const eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }), C5_MAX * 2); eyes.count = 0;
  const pups = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.2 }), C5_MAX * 2); pups.count = 0;
  const hats = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.46, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), C5_MAX); hats.count = 0;
  const brims = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), C5_MAX); brims.count = 0;
  for (const m of [body, eyes, pups, hats, brims]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(m); }
  C5 = { g, body, eyes, pups, hats, brims, list: [], want: 0, acts: crowd5Acts(), tags: [] };
  for (let k = 0; k < 6; k++) { const t = nameTag(g, ' ', 0, -10, 0, '#c9c3b4'); t.scale.multiplyScalar(0.55); t.visible = false; C5.tags.push({ sp: t, who: null }); }
}
const C5_COLS = ['#4fd1a5', '#5aa9ff', '#ff7a6b', '#ffc94a', '#9b7bff', '#dfe4ea', '#1b1d22', '#29f0ff', '#e9bd55', '#c4122f', '#ff4fa3', '#2f8a4a'];
const C5_HAT = ['#111111', '#8a5a2b', '#d62839', '#2f6df6', '#f4efe6'];
const C5_NAMES = ['Ace', 'Belle', 'Chip', 'Deuce', 'Echo', 'Flo', 'Grit', 'Hex', 'Ivy', 'Jett', 'Kit', 'Lux', 'Max', 'Nova', 'Ozzy', 'Pip', 'Quinn', 'Rex', 'Sky', 'Tess', 'Uma', 'Vic', 'Wren', 'Xan', 'Yuki', 'Zed', 'Bo', 'Cy', 'Dot', 'Eli',
  'Fern', 'Gus', 'Hal', 'Iris', 'Juno', 'Kai', 'Lola', 'Milo', 'Nell', 'Otto', 'Pearl', 'Rae', 'Sol', 'Toby', 'Vera', 'Wes', 'Zara', 'Abe', 'Bea', 'Cole', 'Dina', 'Ezra', 'Faye', 'Gio', 'Hana', 'Ike', 'Jade', 'Kurt', 'Lena', 'Mack',
  'Nico', 'Opal', 'Penn', 'Remy', 'Sage', 'Tate', 'Ulla', 'Vito', 'Willa', 'Yara', 'Arlo', 'Bree', 'Cass', 'Drew', 'Elle', 'Finn', 'Gwen', 'Hugo', 'Isla', 'Jax', 'Kira', 'Leo', 'Mara', 'Ned', 'Olive', 'Pia', 'Reed', 'Suki', 'Theo', 'Uri',
  'Val', 'Wade', 'Yves', 'Zoe', 'Amos', 'Bram', 'Cleo', 'Dex', 'Edie', 'Flint', 'Greer', 'Hank', 'Ines', 'Joss', 'Knox', 'Lark', 'Moss', 'Nina', 'Orla', 'Pax', 'Rory', 'Stella', 'Tig', 'Una', 'Vince', 'Wynn', 'Yael', 'Zane', 'Ada', 'Bix',
  'Coco', 'Dash', 'Ember', 'Fitz', 'Goldie', 'Hollis', 'Ivo', 'June', 'Kip', 'Lou', 'Monty', 'Noor', 'Oz', 'Poppy', 'Ruby', 'Sid', 'Tru', 'Viv', 'Wally', 'Ziggy'];
function crowd5Acts() {
  // every place a guest can be, with what they do there and which way they face
  const acts = [];
  // slot seats: 4 machines per bank, stools in front
  for (const o of picks) if (o.userData.game === 'slots') { const P = o.matrixWorld; for (let i = 0; i < 4; i++) { const lx = -(3) * 1.45 / 2 + i * 1.45, w = new THREE.Vector3(lx, 0, 1.06).applyMatrix4(P), f = new THREE.Vector3(lx, 0, 0).applyMatrix4(P); acts.push({ kind: 'slot', x: w.x, z: w.z, face: Math.atan2(f.x - w.x, f.z - w.z), sit: 0.5, dur: [50000, 160000], by: null, o }); } }
  for (const s of barSeats5) acts.push({ kind: 'bar', x: s.x, z: s.z, face: s.ry, sit: 0.42, dur: [15000, 45000], by: null, seat: s });
  // playing roulette and craps: standing at the rail around the layout, the way real players crowd those tables
  for (const o of picks) if (o.userData.kind === 'table' && (o.userData.game === 'roulette' || o.userData.game === 'craps')) {
    const P = o.matrixWorld, c = new THREE.Vector3().setFromMatrixPosition(P), spots = o.userData.game === 'craps' ? [[-1.8, 1.55], [-0.6, 1.6], [0.6, 1.6], [1.8, 1.55], [-1.8, -1.55], [-0.6, -1.6], [0.6, -1.6], [1.8, -1.55]] : [[-0.2, 1.45], [0.9, 1.5], [2.0, 1.45], [0.9, -1.5], [2.0, -1.45], [3.0, 0]];
    for (const [lx, lz] of spots) { const w = new THREE.Vector3(lx, 0, lz).applyMatrix4(P), f = new THREE.Vector3(lx * 0.6, 0, 0).applyMatrix4(P); acts.push({ kind: 'play', x: w.x, z: w.z, face: Math.atan2(f.x - w.x, f.z - w.z), dur: [40000, 120000], by: null, c }); }
  }
  // watching the tables from just outside the rail
  for (const o of picks) if (o.userData.kind === 'table' && o.userData.game !== 'slots' && !o.userData.hi) { const c = new THREE.Vector3(); o.getWorldPosition(c); for (const [dx, dz] of [[-2.6, 4.6], [2.6, 4.6], [0, 5.2]]) acts.push({ kind: 'watch', x: c.x + dx, z: c.z + dz, face: Math.atan2(-dx, -dz), dur: [8000, 22000], by: null }); }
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
  return acts.filter(a => { if (a.h) return true; const [rx, rz] = resolve(a.x, a.z); if (Math.hypot(rx - a.x, rz - a.z) > 0.05) { if (a.sit) return true; a.x = rx; a.z = rz; } return true; });
}
function setCrowd5(n) { if (!C5) return; C5.want = Math.max(0, Math.min(C5_MAX, n | 0)); }
function crowd5Add() {
  const k = C5.list.length, col = new THREE.Color(C5_COLS[(k * 7 + 3) % C5_COLS.length]);
  // new guests start already doing something somewhere on the floor, so the casino is lively from the first frame
  const play = C5.acts.filter(a => !a.by && (a.kind === 'slot' || a.kind === 'play' || a.kind === 'bar')), free0 = C5.acts.filter(a => !a.by && !a.many && a.kind !== 'tree'), free = play.length && Math.random() < 0.75 ? play : free0, start = free.length ? free[Math.floor(Math.random() * free.length)] : C5.acts[k % C5.acts.length];
  const gst = { k, name: C5_NAMES[k % C5_NAMES.length], h: start.h || 0, x: start.x, z: start.z, ry: start.face != null ? start.face : Math.random() * 6, y: start.sit || 0, path: null, pk: 1, act: start.many ? null : start, wait: start.dur && !start.many ? start.dur[0] * 0.3 + Math.random() * start.dur[1] : 2000 + Math.random() * 20000, ph: Math.random() * 6, speed: 1.2 + Math.random() * 0.6, hat: Math.random() < 0.35 ? C5_HAT[k % C5_HAT.length] : null };
  C5.body.setColorAt(k, col); if (C5.body.instanceColor) C5.body.instanceColor.needsUpdate = true;
  C5.hats.setColorAt(k, new THREE.Color(gst.hat || '#000')); C5.brims.setColorAt(k, new THREE.Color(gst.hat || '#000'));
  if (gst.act) gst.act.by = gst;
  C5.list.push(gst);
}
function crowd5Pick(gst) {
  // choose something to do: mostly seats and sights that are free, sometimes just a stroll
  // most guests are here to play: slots, roulette and craps first, then the bar; sightseeing and strolling are the minority
  const r = Math.random(), want = r < 0.40 ? 'slot' : r < 0.58 ? 'play' : r < 0.70 ? 'bar' : r < 0.77 ? 'watch' : r < 0.81 ? 'tree' : r < 0.83 ? 'water' : r < 0.85 ? 'look' : r < 0.89 ? 'over' : r < 0.91 ? 'range' : r < 0.955 ? 'chill' : r < 0.975 ? 'hl' : 'stroll';
  const opts = C5.acts.filter(a => a.kind === want && (a.many || !a.by)); if (!opts.length) return null;
  // prefer places not too far away so guests spread over the whole floor instead of crossing it all the time
  opts.sort((a, b) => Math.hypot(a.x - gst.x, a.z - gst.z) - Math.hypot(b.x - gst.x, b.z - gst.z));
  return opts[Math.floor(Math.pow(Math.random(), 1.6) * Math.min(opts.length, 14))];
}
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _v4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);
function stepCrowd5(t, dt) {
  if (!C5) return;
  while (C5.list.length < C5.want) crowd5Add();
  if (C5.list.length > C5.want) { for (const g of C5.list.slice(C5.want)) if (g.act) g.act.by = null; C5.list.length = C5.want; }
  const sec = Math.min(0.1, dt / 1000);   // slow machines still walk at full speed
  let paths = 0;
  for (const g of C5.list) {
    if (g.path) {
      const tgt = g.path[g.pk];
      if (!tgt) { g.path = null; if (g.act) { g.x = g.act.x; g.z = g.act.z; g.h = g.act.h || 0; if (g.act.face != null) g.ry = g.act.face; g.y = g.act.sit || 0; } g.wait = g.act ? g.act.dur[0] + Math.random() * (g.act.dur[1] - g.act.dur[0]) : 2000; continue; }
      const dx = tgt.x - g.x, dz = tgt.z - g.z, d = Math.hypot(dx, dz), sp = g.speed * sec, ty = tgt.y || 0;
      if (d < sp + 0.02) { g.x = tgt.x; g.z = tgt.z; g.h = ty; g.pk++; }
      else {
        g.h += (ty - g.h) * Math.min(1, sp / d); g.x += dx / d * sp; g.z += dz / d * sp;
        // step aside for the player
        if (me && Math.abs(g.h - meY) < 1) { const ex = g.x - mePos.x, ez = g.z - mePos.z, ed = Math.hypot(ex, ez); if (ed < 0.95 && ed > 1e-3) { g.x += ex / ed * (0.95 - ed) * 0.4; g.z += ez / ed * (0.95 - ed) * 0.4; } }
        let dr = Math.atan2(dx, dz) - g.ry; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; g.ry += dr * 0.18;
      }
      g.y = Math.abs(Math.sin(t * 0.012 + g.ph)) * 0.09;
    } else {
      g.wait -= dt;
      if (g.wait <= 0 && paths < 3) {
        paths++;
        if (g.act) { g.act.by = null; g.y = 0; }
        const a = crowd5Pick(g); if (!a) { g.wait = 1500; continue; }
        // seats sit just inside a solid (a stool at a machine), so walk to the closest free spot next to it and then sit
        const ah = a.h || 0, [ex, ez] = ah ? [a.x, a.z] : resolve(a.x, a.z), p = G5ON ? navPath2(new THREE.Vector3(g.x, g.h || 0, g.z), new THREE.Vector3(ex, ah, ez)) : navPath(new THREE.Vector3(g.x, 0, g.z), new THREE.Vector3(ex, 0, ez));
        if (!p) { g.wait = 2000; continue; }
        if (Math.hypot(ex - a.x, ez - a.z) > 0.02) p.push(new THREE.Vector3(a.x, ah, a.z));
        g.path = p; g.pk = 1; g.act = a; if (!a.many) a.by = g;
      } else if (g.act && (g.act.kind === 'slot' || g.act.kind === 'play')) g.y = (g.act.sit || 0) + Math.max(0, Math.sin(t * (g.act.kind === 'play' ? 0.006 : 0.004) + g.ph)) * (g.act.kind === 'play' ? 0.06 : 0.03);
    }
  }
  // walking guests keep a little space from each other (seated ones stay put)
  const L5 = C5.list;
  for (let i = 0; i < L5.length; i++) { const a = L5[i]; if (!a.path) continue;
    for (let j = 0; j < L5.length; j++) { if (i === j) continue; const b = L5[j], dx = a.x - b.x, dz = a.z - b.z; if (Math.abs(dx) > 0.85 || Math.abs(dz) > 0.85) continue; const d = Math.hypot(dx, dz); if (Math.abs((a.h || 0) - (b.h || 0)) > 1) continue; if (d < 0.85 && d > 1e-3) { const push = (0.85 - d) * (b.path ? 0.25 : 0.5); a.x += dx / d * push; a.z += dz / d * push; } }
    const al = lvl5(a.h || 0); if (al !== 's') { const [rx, rz] = resolve(a.x, a.z, al); a.x = rx; a.z = rz; } }
  // write the instances
  const n = C5.list.length; let nh = 0;
  for (let i = 0; i < n; i++) {
    // seated guests (slot stools, bar stools) sit lower and shorter, so they read as sitting rather than standing on the chair
    const g = C5.list[i], seat = !g.path && g.act && g.act.sit, sq = seat ? 0.74 : 1, gy = (seat ? g.y - 0.06 : g.y) + (g.h || 0); _q4.setFromAxisAngle(_y, g.ry); _s4.set(1.15 * (seat ? 1.06 : 1), 1.15 * sq, 1.06 * (seat ? 1.08 : 1));
    _v4.set(g.x, gy + 0.72 * 1.15 * sq, g.z); _m4.compose(_v4, _q4, _s4); C5.body.setMatrixAt(i, _m4);
    const cs = Math.cos(g.ry), sn = Math.sin(g.ry);
    for (const [k, sx] of [[0, -0.16], [1, 0.16]]) {
      const lx = sx * 1.15, lz = 0.36 * 1.15, wx = g.x + lx * cs + lz * sn, wz = g.z - lx * sn + lz * cs;
      _v4.set(wx, gy + 0.98 * 1.15 * sq, wz); _s4.set(1.15, 1.15, 0.7); _m4.compose(_v4, _q4, _s4); C5.eyes.setMatrixAt(i * 2 + k, _m4);
      const pz = 0.43 * 1.15, px = g.x + lx * cs + pz * sn, pzz = g.z - lx * sn + pz * cs;
      _v4.set(px, gy + 0.97 * 1.15 * sq, pzz); _s4.set(1.15, 1.15, 1.15); _m4.compose(_v4, _q4, _s4); C5.pups.setMatrixAt(i * 2 + k, _m4);
    }
    if (g.hat) { _s4.set(1.15, 1.15, 1.15); _v4.set(g.x, gy + (1.36 * sq + 0.22) * 1.15, g.z); _m4.compose(_v4, _q4, _s4); C5.hats.setMatrixAt(nh, _m4); _v4.set(g.x, gy + 1.36 * 1.15 * sq, g.z); _m4.compose(_v4, _q4, _s4); C5.brims.setMatrixAt(nh, _m4); C5.hats.setColorAt(nh, new THREE.Color(g.hat)); C5.brims.setColorAt(nh, new THREE.Color(g.hat)); nh++; }
  }
  C5.body.count = n; C5.eyes.count = n * 2; C5.pups.count = n * 2; C5.hats.count = nh; C5.brims.count = nh;
  for (const m of [C5.body, C5.eyes, C5.pups, C5.hats, C5.brims]) m.instanceMatrix.needsUpdate = true;
  if (C5.hats.instanceColor) C5.hats.instanceColor.needsUpdate = true; if (C5.brims.instanceColor) C5.brims.instanceColor.needsUpdate = true;
  // name tags only on the few guests nearest you
  if (me && roam) {
    const near = C5.list.map(g => [g, Math.abs((g.h || 0) - meY) < 2 ? Math.hypot(g.x - mePos.x, g.z - mePos.z) : 99]).filter(x => x[1] > 2.6 && x[1] < 9 && Math.hypot(x[0].x - cam.position.x, x[0].z - cam.position.z) > 4.5).sort((a, b) => a[1] - b[1]).slice(0, C5.tags.length);
    C5.tags.forEach((tg, k) => { const e = near[k]; if (!e) { tg.sp.visible = false; tg.who = null; return; } const g = e[0]; if (tg.who !== g) { tg.sp.material.map.dispose(); tg.sp.material.map = tagTex(g.name, '#c9c3b4'); tg.sp.material.needsUpdate = true; tg.who = g; } tg.sp.visible = true; tg.sp.position.set(g.x, g.y + (g.h || 0) + 2.4, g.z); });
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
let barMine = null, drink = null;
function barSeatFor(p) {
  let best = null, bd2 = 1e9;
  for (const s of barSeats5) { const taken = C5 && C5.acts.some(a => a.seat === s && a.by && a.by !== 'me'); const d = Math.hypot(s.x - p.x, s.z - p.z) + (taken ? 100 : 0); if (d < bd2) { bd2 = d; best = s; } }
  return best;
}
function barSit5(st) {
  barMine = st;
  // a guest on that stool gets up for you
  if (C5) for (const a of C5.acts) if (a.seat === st) { if (a.by && a.by !== 'me') { a.by.wait = 0; a.by.act = null; } a.by = 'me'; }
}
function barLeave() {
  if (!barMine) return; if (C5) for (const a of C5.acts) if (a.seat === barMine && a.by === 'me') a.by = null; barMine = null;
}
// ---------- golden chips: three spinning gold chips hide around the casino each day; walk into one to pick it up ----------
// (24 hiding places; the server picks today's three and pays out, so this list only has to match TREASURE_N there)
const TREASURE5 = [
  [-46.5, 33.5, 0], [-27, 33, 0], [46.5, 33.5, 0], [44, 10.5, 0], [-46.5, 4.5, 0], [-26.5, 3.5, 0], [22.5, -28.5, 0], [-22.5, -28.5, 0],
  [0, -37.6, 0], [46.8, -37.8, 6], [-46.8, -37.8, 6], [0, -33.8, 6], [-35.3, 1.2, 6], [35.3, 1.2, 6], [47, -24, 6], [47, -12.5, 6],
  [47.2, 0.8, 6], [-47.2, -32.6, 6], [-47.2, 1, 6], [-38, -19, 6], [-24, 24, 0], [10, 33.2, 0], [24.5, -1, 0], [-0.5, -14.5, 0]
];
let tr5 = null;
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
const DRINKS = { soda: { col: 0x3a1c10, name: 'Cola', glass: 'tall' }, mojito: { col: 0x9fe08a, name: 'Virgin mojito', glass: 'tall' }, martini: { col: 0xf2d27a, name: 'Sparkling cider', glass: 'cone' }, cocoa: { col: 0x6a3b1e, name: 'Hot cocoa', glass: 'mug' } };
function orderDrink(k) {
  if (!me) return null; const d = DRINKS[k] || DRINKS.soda;
  if (drink && drink.parent) drink.parent.remove(drink);
  const g = new THREE.Group(); g.position.set(0.6, 0.62, 0.3);
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.35 }), liq = new THREE.MeshStandardMaterial({ color: d.col, roughness: 0.3 });
  if (d.glass === 'cone') { g.add(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.14, 16, 1, true).rotateX(Math.PI), glassM)); const l = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.1, 16).rotateX(Math.PI), liq); l.position.y = 0.02; g.add(l); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 6), glassM); st.position.y = -0.14; g.add(st); }
  else if (d.glass === 'mug') { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.17, 16), new THREE.MeshStandardMaterial({ color: 0xc8202f, roughness: 0.4 })); g.add(m); const l = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), liq); l.rotation.x = -Math.PI / 2; l.position.y = 0.081; g.add(l); const cream = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff })); cream.position.y = 0.1; g.add(cream); }
  else { g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.22, 16, 1, true), glassM)); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.055, 0.16, 16), liq); l.position.y = -0.02; g.add(l); const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), new THREE.MeshStandardMaterial({ color: 0xff4f6a })); straw.position.set(0.02, 0.08, 0); straw.rotation.z = 0.2; g.add(straw); }
  me.add(g); drink = g;
  const t0 = performance.now(); anim.push(function sip(t) { if (drink !== g || !g.parent) return; const k = ((t - t0) % 6000) / 6000; g.rotation.z = k > 0.85 ? Math.sin((k - 0.85) / 0.15 * Math.PI) * 0.5 : 0; g.position.y = 0.62 + (k > 0.85 ? Math.sin((k - 0.85) / 0.15 * Math.PI) * 0.35 : 0); });
  return d.name;
}

/* ---------------- the second story: a gallery around the back and sides, an overlook bridge in front of the water wall,
   and two grand staircases up from the back promenade. Everything up there sits at UP5. ---------------- */
const UP5 = 6.0;
const MEZZ5 = [
  { x0: -48, x1: -12.6, z0: -40, z1: -33.5 },   // back gallery, left (axe throwing)
  { x0: 12.6, x1: 48, z0: -40, z1: -33.5 },     // back gallery, right (archery)
  { x0: -16, x1: 16, z0: -35, z1: -29.5 },      // the overlook bridge in front of the water wall
  { x0: -48, x1: -34, z0: -40, z1: 2 },         // left wing above the poker room: walkway + High Limit salon
  { x0: 34, x1: 48, z0: -40, z1: 2 },           // right wing above the slots: walkway + chill rooms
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
function surf5(x, z, y) {
  if (!G5ON) return 0;
  let best = null, bd = 0.75;
  const s = stairAt5(x, z);
  const cands = s ? [stairH5(s, x)] : [0];
  if (inMezz5(x, z)) cands.push(UP5);
  for (const c of cands) { const d = Math.abs(c - y); if (d <= bd) { bd = d; best = c; } }
  return best;
}
const lvl5 = y => (y > UP5 - 0.6 ? 1 : y < 0.6 ? 0 : 's');
function mezz5() {
  const { brass, glass } = mat5(), CH = ceilH();
  const fasciaM = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.45, metalness: 0.2 });
  const underM = new THREE.MeshStandardMaterial({ color: 0x1b140f, roughness: 0.9 });
  const galC = carpet5('#24122a', '#c8a062', '#3c1f46');
  const glow = mat5().glow;
  MEZZ5.forEach((m, mi) => {
    // the pieces overlap at the corners; nudge each one a hair so overlapping faces never flicker against each other
    const w = m.x1 - m.x0, d = m.z1 - m.z0, cx = (m.x0 + m.x1) / 2, cz = (m.z0 + m.z1) / 2, e = mi * 0.012;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5 + e, d), underM); slab.position.set(cx, UP5 - 0.27 - e / 2, cz); add(slab);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(w, d), repMat(galC, w, d, 3.0)); top.rotation.x = -Math.PI / 2; top.position.set(cx, UP5 + 0.005 + e, cz); top.receiveShadow = !lite; add(top);
    // downlights on the underside
    for (let x = m.x0 + 2; x < m.x1 - 1; x += 4) for (let z = m.z0 + 1.6; z < m.z1 - 0.8; z += 3.2) inst('dl5', () => new THREE.CircleGeometry(0.16, 16), glow, M4(x, UP5 - 0.53 - e, z, Math.PI / 2), { noShadow: true });
  });
  // open edges: wooden fascia with a brass band and a warm cove line, and a glass rail with a brass handrail on top
  const edges = [
    [-34, -31.5, -33.5, 'x'], [-26.5, -16, -33.5, 'x'], [16, 26.5, -33.5, 'x'], [31.5, 34, -33.5, 'x'],
    [-31.5, -28.5, -30.5, 'x'], [28.5, 31.5, -30.5, 'x'], [-33.5, -30.5, -31.5, 'z'], [-33.5, -30.5, 31.5, 'z'],
    [-16, 16, -29.5, 'x'], [-12.6, 12.6, -35, 'x'], [-33.5, -29.5, -16, 'z'], [-33.5, -29.5, 16, 'z'],
    [-33.5, 2, -34, 'z'], [-33.5, 2, 34, 'z'], [-37, -34, 2, 'x'], [34, 37, 2, 'x'],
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
  const colM = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.45, metalness: 0.3 });
  for (const [x, z] of [[-34, -33.5], [34, -33.5], [-34, -14.25], [34, -14.25], [-34, 1.6], [34, 1.6], [-9, -29.5], [9, -29.5], [-9, -35], [9, -35]]) {
    inst('c5', () => new THREE.CylinderGeometry(0.55, 0.6, 1, 32), colM, M4(x, CH / 2, z, 0, 0, 0, 1, CH, 1));
    for (const y of [0.3, UP5 + 0.3, CH - 0.4]) inst('c5cap', () => new RoundedBoxGeometry(1.6, 0.6, 1.6, 3, 0.1), colM, M4(x, y, z));
    inst('c5ring', () => new THREE.TorusGeometry(0.62, 0.04, 8, 32), brass, M4(x, 2.2, z, Math.PI / 2), { noShadow: true });
    inst('c5ring', () => new THREE.TorusGeometry(0.62, 0.04, 8, 32), brass, M4(x, UP5 + 2.2, z, Math.PI / 2), { noShadow: true });
    solids.push({ x, z, rx: 0.75, rz: 0.75, lvl: 2 });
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
  const panel = new THREE.MeshPhysicalMaterial({ color: 0x2a1a10, roughness: 0.4, clearcoat: 0.6 }), dark = new THREE.MeshStandardMaterial({ color: 0x15100c, roughness: 0.7 });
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
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.4, CH - (Y + 3.4), W.z1 - W.z0), panel); band.position.set(X, (Y + 3.4 + CH) / 2, (W.z0 + W.z1) / 2); add(band);
  inst('wg5lip', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(X + sx * -0.22, Y + 3.42, (W.z0 + W.z1) / 2, 0, 0, 0, 0.06, 0.08, W.z1 - W.z0), { noShadow: true });
  inst('wg5cove', () => new THREE.BoxGeometry(1, 1, 1), glow, M4(X + sx * -0.22, Y + 3.5, (W.z0 + W.z1) / 2, 0, 0, 0, 0.05, 0.04, W.z1 - W.z0), { noShadow: true });
  // the big lit name on the facade, readable from the casino floor and the far balcony
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: signTex(title, col, sub), transparent: true, toneMapped: false, depthWrite: false })); sg.position.set(X - sx * 0.23, Y + 5.6, (W.z0 + W.z1) / 2); sg.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2; add(sg); }
  // end walls: one against the back gallery, one at the front of the wing
  for (const zz of [W.z0, W.z1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(dep, CH - Y, 0.3), panel); e.position.set(xm, Y + (CH - Y) / 2, zz + (zz === W.z0 ? -0.15 : 0.15)); add(e); solids.push({ x: xm, z: zz, rx: dep / 2, rz: 0.2, lvl: 1 }); }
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
  const sn = Math.abs(Math.sin(ry)) > 0.5; solids.push(sn ? { x, z, rx: 0.6, rz: len / 2 + 0.2, lvl: 1 } : { x, z, rx: len / 2 + 0.2, rz: 0.6, lvl: 1 });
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
  pendant5(x, y + WING5.roomTop, z - 0.6, 3.2); pendant5(x, y + WING5.roomTop, z + 0.6, 3.2);
  solids.push({ x, z, rx: 0.8, rz: 1.4, lvl: 1 });
  shadowy(g); mergeStatic(g); return g;
}
function dartBoard5(x, y, z, ry, sx) {
  // a cabinet board on the outer wall; click it to play darts (free, no chips)
  const { brass } = mat5(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.userData = { kind: 'darts', label: 'DARTS', lvl: 1, stand: [-sx * 2.6, 0] }; add(g); picks.push(g);
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.9, 0.14, 3, 0.05), M.wood); cab.position.set(0, 1.85, -0.05); g.add(cab);
  const bd = new THREE.Mesh(new THREE.CircleGeometry(0.62, 64), new THREE.MeshBasicMaterial({ map: boardTex5(), toneMapped: false })); bd.position.set(0, 1.85, 0.04); g.add(bd);
  const oche = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.02, 0.06), brass); oche.position.set(0, 0.04, 2.4); g.add(oche);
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
    const s = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.12, 0.58, 2, 0.05), M.chair); s.position.y = 0.52; ch.add(s);
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.7, 0.1, 2, 0.05), M.chair); b.position.set(0, 0.9, 0.27); ch.add(b);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), brass); p.position.y = 0.25; ch.add(p); }
  // a deck and a few chips waiting
  for (let k = 0; k < 3; k++) inst('ct5chip' + k, () => new THREE.CylinderGeometry(0.11, 0.11, 0.12, 20), M.chips[k][0], M4(x - 0.3 + k * 0.25, y + 0.9, z + 0.2), { noShadow: true });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.35), M.cardBack); deck.position.set(0.25, 0.87, -0.2); g.add(deck);
  pendant5(x, y + WING5.roomTop, z, 2.6);
  hoverRing(g, 2.0, 2.0);
  solids.push({ x, z, r: 1.15, lvl: 1 });
  shadowy(g); return g;
}
const CHILL_SEATS5 = [], HL_SPOTS5 = [];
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
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.4), new THREE.MeshStandardMaterial({ color: [0x2a1f33, 0x1f2a33, 0x332a1f][i % 3], roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(45.0, Y + 0.09, r.z1 - 3.2); add(rug);
    // a TV on the outer wall showing the live Top Players board, an L of sofas and a low table facing it
    const tz = r.z1 - 3.2;
    const fr = new THREE.Mesh(new RoundedBoxGeometry(0.14, 1.75, 3.1, 2, 0.04), M.dark); fr.position.set(xo - 0.1, Y + 2.0, tz); add(fr);
    if (leadScr) { const tv = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 1.33), new THREE.MeshBasicMaterial({ map: leadScr.t, toneMapped: false })); tv.position.set(xo - 0.18, Y + 2.0, tz); tv.rotation.y = -Math.PI / 2; add(tv); }
    const cab = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.55, 2.6, 2, 0.04), M.wood); cab.position.set(xo - 0.3, Y + 0.28, tz); add(cab); solids.push({ x: xo - 0.3, z: tz, rx: 0.3, rz: 1.35, lvl: 1 });
    const g = new THREE.Group(); add(g);
    CHILL_SEATS5.push(...sofa5(g, 43.2, Y, tz, Math.PI / 2, f, 3.0).map(s => Object.assign(s, { room: r.n })));
    CHILL_SEATS5.push(...sofa5(g, 45.2, Y, r.z1 - 0.75, Math.PI, f, 2.4).map(s => Object.assign(s, { room: r.n })));
    const tb = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.36, 1.8, 2, 0.06), new THREE.MeshPhysicalMaterial({ color: 0x2b1c12, roughness: 0.3, clearcoat: 0.7 })); tb.position.set(44.9, Y + 0.18, tz); add(tb); solids.push({ x: 44.9, z: tz, rx: 0.55, rz: 0.95, lvl: 1 });
    inst('ch5cup', () => new THREE.CylinderGeometry(0.05, 0.04, 0.12, 12), M.white, M4(44.8, Y + 0.42, tz + 0.4), { noShadow: true });
    // pool table, darts and the card table
    poolTable5(43.0, Y, r.z0 + 3.3);
    dartBoard5(xo - 0.12, Y, r.z0 + 1.7, -Math.PI / 2, sx);
    cardTable5(40.4, Y, r.z1 - 2.4, r.n);
    // a glowing jukebox in the corner and a tall plant
    const jb = new THREE.Mesh(new RoundedBoxGeometry(0.8, 1.6, 0.55, 3, 0.25), new THREE.MeshStandardMaterial({ color: 0x3a1020, roughness: 0.4 })); jb.position.set(47.4, Y + 0.8, r.z0 + 4.6); jb.rotation.y = -Math.PI / 2; add(jb);
    const jg = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.9, 0.4), new THREE.MeshBasicMaterial({ color: [0xff4fa3, 0x29f0ff, 0xffc94a][i % 3], toneMapped: false })); jg.position.set(47.12, Y + 1.0, r.z0 + 4.6); add(jg);
    solids.push({ x: 47.4, z: r.z0 + 4.6, rx: 0.4, rz: 0.5, lvl: 1 });
    plant5(47.3, Y + 0.9, r.z1 - 0.7, i * 13 + 5); inst('apot', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 }), M4(47.3, Y + 0.55, r.z1 - 0.7, 0, 0, 0, 0.6, 0.8, 0.6)); solids.push({ x: 47.3, z: r.z1 - 0.7, r: 0.5, lvl: 1 });
    pendant5(44.9, Y + WING5.roomTop, tz, 2.4);
    // the room's name over its door, on the walkway side
    sign('CHILL ROOM ' + r.n, WING5.face - 0.24, Y + 3.0, (r.door[0] + r.door[1]) / 2, '#9fe8ff', 2.6, -Math.PI / 2);
    // guests: pool players, a darts player
    CHILL_SEATS5.push({ x: 41.6, z: r.z0 + 3.3, face: Math.PI / 2, stand: true, room: r.n }, { x: 44.4, z: r.z0 + 2.3, face: -Math.PI / 2, stand: true, room: r.n }, { x: 45.4, z: r.z0 + 1.7, face: Math.PI / 2, stand: true, room: r.n });
  });
}
function highLimit5() {
  const sx = -1;
  const floorM = repMat(carpet5('#3a0c14', '#d4a55a', '#5a1620'), 9, 35.5, 3.0);
  const S = wingShell5(sx, HL5.doors, 'HIGH LIMIT', 'Executive tables · blinds 100/200 and up', '#ffd66b', floorM);
  const { brass, glow } = mat5(), Y = UP5;
  // velvet ropes along the walkway, a host podium by the first door, chandeliers (glow only, no extra lights)
  const host = new THREE.Mesh(new RoundedBoxGeometry(0.7, 1.15, 1.2, 3, 0.08), M.wood); host.position.set(-35.4, Y + 0.58, -25.2); add(shadowy(host)); solids.push({ x: -35.4, z: -25.2, rx: 0.45, rz: 0.7, lvl: 1 });
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), glow); hl.position.set(-35.4, Y + 1.3, -25.2); add(hl);
  const velvet = new THREE.MeshStandardMaterial({ color: 0x7a0f1c, roughness: 0.7 });
  for (const [a, b] of HL5.doors) for (const zz of [a - 1.4, b + 1.4]) { inst('hl5stan', () => new THREE.CylinderGeometry(0.05, 0.12, 1.0, 12), brass, M4(-35.7, Y + 0.5, zz)); inst('hl5ball', () => new THREE.SphereGeometry(0.08, 12, 8), brass, M4(-35.7, Y + 1.04, zz), { noShadow: true }); }
  for (const [a, b] of HL5.doors) for (const [p, q] of [[a - 1.4, a - 0.3], [b + 0.3, b + 1.4]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, q - p, 8), velvet); r.rotation.x = Math.PI / 2; r.position.set(-35.7, Y + 0.85, (p + q) / 2); add(r); }
  for (const z of [-27.5, -17, -6.5]) {
    const x = -42.5, top = Y + WING5.roomTop;
    for (let r = 0; r < 3; r++) { const rad = 1.3 - r * 0.35, y = top - 0.6 - r * 0.35; const rg = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.035, 8, 48), brass); rg.rotation.x = Math.PI / 2; rg.position.set(x, y, z); add(rg);
      for (let k = 0; k < 16 - r * 4; k++) { const a = k / (16 - r * 4) * Math.PI * 2; inst('hl5cr', () => new THREE.OctahedronGeometry(0.06), glow, M4(x + Math.cos(a) * rad, y - 0.18, z + Math.sin(a) * rad, 0, 0, 0, 1, 2.2, 1), { noShadow: true }); } }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 8), brass); rod.position.set(x, top - 0.3, z); add(rod);
  }
  // art on the outer wall between the tables, and a quiet bar cart
  for (const z of [-22.3, -11.8, -1.2]) { const fr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 2.2), brass); fr.position.set(-47.9, Y + 2.3, z); add(fr); const pc = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.3), new THREE.MeshStandardMaterial({ color: [0x1f3a5a, 0x5a1f2a, 0x2a4a2a][Math.abs(Math.round(z)) % 3], roughness: 0.8 })); pc.position.set(-47.85, Y + 2.3, z); pc.rotation.y = Math.PI / 2; add(pc); }
  // spots where guests stand and watch the high-stakes action
  HL5_SPOTS();
}
function HL5_SPOTS() { HL_SPOTS5.length = 0; for (const z of [-27.5, -17, -6.5]) for (const [dx, dz, f] of [[3.6, 2.6, -2.2], [3.6, -2.6, -0.9]]) HL_SPOTS5.push({ x: -42.5 + dx, z: z + dz, face: f }); }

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
  const g = new THREE.Group(); g.position.set(cx, UP5, Z); g.userData = { kind: mode, label: mode === 'axe' ? 'AXE THROWING' : 'ARCHERY', lvl: 1 }; add(g); picks.push(g);
  const tex = targetTex5(mode), metal = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.5, metalness: 0.7 });
  const plank = floorTexOf((c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#6b4a2c', '#5e3f24', '#73502f', '#664628'][i % 4]; c.fillRect(i * w / 8, 0, w / 8, h); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(i * w / 8, 0, 2, h); } noise(c, w, h, 4000, 0.06); });
  for (const x of xs) {
    const lx = x - cx;
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.2), repMat(plank, 3.6, 4.2, 2.2)); lane.rotation.x = -Math.PI / 2; lane.position.set(lx, 0.02, 2.1); g.add(lane);
    const line = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.02, 0.08), mode === 'axe' ? new THREE.MeshBasicMaterial({ color: 0xc8202f }) : brass); line.position.set(lx, 0.03, 4.4); g.add(line);
    if (mode === 'axe') {
      const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 0.2), new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 0.9 })); back.position.set(lx, 1.9, 0.05); g.add(back);
      for (let k = 0; k < 5; k++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.62, 0.05), new THREE.MeshStandardMaterial({ color: k % 2 ? 0x6a4a2c : 0x5c3f24, roughness: 0.9 })); pl.position.set(lx, 0.55 + k * 0.66, 0.18); g.add(pl); }
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.16, 48), new THREE.MeshStandardMaterial({ color: 0x8a5e32, roughness: 0.8 })); bd.rotation.x = Math.PI / 2; bd.position.set(lx, 1.75, 0.3); g.add(bd);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.88, 64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(lx, 1.75, 0.39); g.add(face);
      // a couple of axes stuck in the board
      for (const [ax, ay, rz] of [[0.25, 1.95, 0.5], [-0.35, 1.5, -0.3]]) { const hd = new THREE.Group(); hd.position.set(lx + ax, ay, 0.4); hd.rotation.z = rz; g.add(hd);
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.75, 8), new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7 })); handle.rotation.x = Math.PI / 2; handle.position.z = 0.4; hd.add(handle);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.03), new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.9, roughness: 0.25 })); blade.position.set(0, 0.05, 0.05); hd.add(blade); }
      // cage: black posts and mesh between the lanes
      for (const sx of [-1.85, 1.85]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.4, 0.1), metal); post.position.set(lx + sx, 1.7, 4.2); g.add(post);
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), new THREE.MeshStandardMaterial({ color: 0x15171a, transparent: true, opacity: 0.45, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.6 })); mesh.rotation.y = Math.PI / 2; mesh.position.set(lx + sx, 1.7, 2.1); g.add(mesh);
        const top = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 4.3), metal); top.position.set(lx + sx, 3.35, 2.1); g.add(top);
        solids.push({ x: cx + lx + sx, z: Z + 2.1, rx: 0.08, rz: 2.15, lvl: 1 });
      }
    } else {
      // a straw boss on an easel with the target face
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.45, 40), new THREE.MeshStandardMaterial({ color: 0xc9a35a, roughness: 1 })); boss.rotation.x = Math.PI / 2; boss.position.set(lx, 1.55, 1.0); boss.rotation.z = 0; g.add(boss);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.75, 64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(lx, 1.55, 1.24); g.add(face);
      for (const sx of [-0.6, 0.6]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 0.08), new THREE.MeshStandardMaterial({ color: 0x6b4a2c })); leg.position.set(lx + sx, 1.2, 1.05); leg.rotation.x = -0.12; g.add(leg); }
      const leg3 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.08), new THREE.MeshStandardMaterial({ color: 0x6b4a2c })); leg3.position.set(lx, 1.1, 0.5); leg3.rotation.x = 0.35; g.add(leg3);
      for (const [ax, ay] of [[0.12, 1.62], [-0.2, 1.4], [0.3, 1.3]]) { const ar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.7, 6), new THREE.MeshStandardMaterial({ color: 0x2a2a2a })); ar.rotation.x = Math.PI / 2; ar.position.set(lx + ax, ay, 1.55); g.add(ar);
        const fl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.12), new THREE.MeshStandardMaterial({ color: 0xd8342c })); fl.position.set(lx + ax, ay, 1.85); g.add(fl); }
      // hay bales either side and a bow rack by the line
      for (const sx of [-1.6, 1.6]) { const hay = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.55, 1.4, 2, 0.08), new THREE.MeshStandardMaterial({ color: 0xc9a35a, roughness: 1 })); hay.position.set(lx + sx, 0.28, 0.9); g.add(hay); }
      solids.push({ x: cx + lx, z: Z + 1.0, rx: 1.9, rz: 0.9, lvl: 1 });
    }
  }
  // one lamp washes both lanes
  if (!lite) { const lamp = new THREE.SpotLight(0xffe2b0, 110, 16, 0.75, 0.55, 1.5); lamp.position.set(cx, UP5 + 4.6, Z + 5.2); lamp.target.position.set(cx, UP5 + 1.4, Z); scene.add(lamp, lamp.target); }
  sign(mode === 'axe' ? 'AXE THROWING' : 'ARCHERY', cx, UP5 + 4.6, Z + 0.1, mode === 'axe' ? '#ff9a6b' : '#7fe0d6', 4.4);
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
  for (let z = -27; z <= 33; z += 6) { if (z > -31 && z < 3) { sc(-WALL_X + 0.08, z, Math.PI / 2); } sc(WALL_X - 0.08, z, -Math.PI / 2); if (z > 3) sc(-WALL_X + 0.08, z, Math.PI / 2); }
  for (const x of [-42, -30, -18, 18, 30, 42]) sc(x, FRONT_Z + 0.02, Math.PI);
  // progressive jackpot boards over each slot pod: a lit two-sided sign whose number keeps climbing
  const boards = [];
  [[30.5, -21, 'FELT 777'], [41.5, -21, 'DIAMOND'], [30.5, -7, 'LUCKY 7s'], [41.5, -7, 'GOLD RUSH']].forEach(([x, z, nm], i) => {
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
  [-25, -14, -1].forEach((z, k) => {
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
    out[lv ? 'up' : 'floor'] = { free: tot, reach: n, cut: isl.length, sample: isl.slice(0, 8) };
  }
  NAV1 = null; NAV = null; return out;
}
function navNearestIn(N, i, j) { if (N.free[j * N.nx + i]) return [i, j]; for (let r = 1; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < N.nx && b < N.nz && N.free[b * N.nx + a]) return [a, b]; } return null; }
