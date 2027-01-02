/* =====================================================================================================
   FELT Chess Lounge (3D) and the Give Me Money Please board. Built into casino.js by build.sh.
   The lounge sits on the open floor left of the Grand Wheel, between the bar and the front walkway:
   3-5 walnut chess tables (count from src/lounge-config.js) with Staunton pieces, brass clocks, chip trays,
   velvet captured-piece trays and a banker's lamp over each, a brass status board, and the tip board facing the walkway.
   Pieces for every board are drawn with 6 instanced meshes (one per piece shape), so 160 pieces cost 6 draw calls.
   Squares, highlights and legal-move dots are painted into each board's texture only when something changes.
   window.FELT_CL3 is the API the chess and tip-board screens (src/chess-ui.js) use.
   ===================================================================================================== */
const CL3 = { boards: new Map(), inst: null, wall: null, beg: null, focus: null, built: false, slots: [] };
const CL_SQ = 0.12, CL_TOP = 0.86;   // square size (m) and table-top height
function clLayout(n) {
  // 2 x 2 around a 4.4 m aisle; the 5th (VIP) board sits on a dais in the middle of the far side
  const L = [{ x: -13.2, z: -20 }, { x: -8.8, z: -20 }, { x: -13.2, z: -14 }, { x: -8.8, z: -14 }, { x: -11.0, z: -17, dais: true }];
  return L.slice(0, n);
}
// ---------- Staunton pieces: lathe profiles (radius, height) in metres, scaled so a king stands ~0.2 m ----------
function clGeoMerge(list) {
  const parts = list.map(g => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of parts) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  for (const g of parts) { pos.set(g.attributes.position.array, o * 3); if (!g.attributes.normal) g.computeVertexNormals(); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.computeBoundingSphere(); return out;
}
function clPieceGeos() {
  const seg = lite ? 14 : 24, S = 0.001;   // profiles in mm
  const lathe = pts => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * S, y * S)), seg);
  const base = (r, h) => [[0, 0], [r, 0], [r, h * 0.35], [r * 0.92, h * 0.5], [r * 0.95, h * 0.7], [r * 0.8, h]];   // chamfered, felt-padded foot
  const G = {};
  G.p = lathe([...base(17, 10), [11, 16], [8, 30], [13, 33], [13, 36], [7, 38], [9, 42], [11, 48], [10, 54], [6, 58], [0, 59]]);
  G.r = clGeoMerge([lathe([...base(19, 11), [15, 18], [13, 30], [13, 46], [16, 50], [17, 53], [17, 64], [13, 64], [13, 60], [0, 60]])]
    .concat([0, 1, 2, 3, 4, 5].map(i => { const m = new THREE.BoxGeometry(0.0085, 0.006, 0.006); const a = i / 6 * Math.PI * 2; m.translate(Math.cos(a) * 0.0145, 0.067, Math.sin(a) * 0.0145); m.rotateY(0); const q = new THREE.Matrix4().makeRotationY(-a); void q; return m; })));
  G.b = lathe([...base(18, 11), [12, 18], [9, 34], [14, 38], [14, 41], [8, 43], [10, 50], [12, 58], [11, 66], [7, 74], [3, 78], [5, 80], [4, 84], [0, 85]]);
  G.q = lathe([...base(20, 12), [13, 20], [9, 48], [15, 52], [15, 55], [9, 57], [11, 64], [15, 76], [17, 80], [13, 82], [9, 86], [5, 88], [6, 91], [0, 94]]);
  G.k = clGeoMerge([lathe([...base(20, 12), [13, 20], [10, 52], [16, 56], [16, 59], [10, 61], [12, 70], [15, 82], [13, 88], [7, 92], [0, 93]]),
    (() => { const v = new THREE.BoxGeometry(0.006, 0.026, 0.006); v.translate(0, 0.104, 0); return v; })(), (() => { const h = new THREE.BoxGeometry(0.018, 0.006, 0.006); h.translate(0, 0.108, 0); return h; })()]);
  // knight: a turned foot and collar with a carved horse's head on top: arched neck, dropped muzzle, ears, eyes and a cut mane
  const hs = new THREE.Shape(), P2 = L => L.map(([x, y]) => new THREE.Vector2(x * S, y * S));
  hs.moveTo(-14 * S, 0); hs.lineTo(14 * S, 0); hs.splineThru(P2([[15, 6], [13, 15], [9.5, 22], [9, 28], [13, 31], [19, 30], [24.5, 32], [26, 37], [23, 42], [16, 47], [10, 52], [7, 56]])); hs.lineTo(5 * S, 64 * S); hs.lineTo(0.5 * S, 58 * S); hs.splineThru(P2([[-5, 57], [-11, 52], [-16, 42], [-18, 30], [-17, 15], [-14, 0]]));
  const head = new THREE.ExtrudeGeometry(hs, { depth: 0.013, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.0035, bevelSegments: lite ? 1 : 3, curveSegments: lite ? 2 : 4 }); head.translate(0, 0, -0.0065);
  const bits = []; for (const z of [-1, 1]) { const e = new THREE.SphereGeometry(0.0024, 8, 6); e.translate(0.0125, 0.0445, z * 0.0092); bits.push(e); const ck = new THREE.SphereGeometry(0.0082, 16, 10); ck.scale(0.9, 1.05, 0.16); ck.translate(0.0068, 0.0375, z * 0.0092); bits.push(ck); const n = new THREE.SphereGeometry(0.0017, 6, 5); n.translate(0.0225, 0.0375, z * 0.0092); bits.push(n); }
  if (!lite) for (const [x, y, a] of [[-5, 58, 0.5], [-10, 54, 0.8], [-14, 48.5, 1.05], [-17, 42, 1.25], [-18.6, 35, 1.45], [-19, 28, 1.6], [-18.8, 21, 1.65]]) { const m = new THREE.SphereGeometry(0.0042, 8, 6); m.scale(1.0, 0.62, 1.05); m.rotateZ(a); m.translate(x * S, y * S, 0); bits.push(m); }
  const horse = [head, ...bits]; for (const g of horse) { g.translate(0, 0.024, 0); g.rotateY(Math.PI / 2); }
  G.n = clGeoMerge([lathe([...base(18, 11), [13, 18], [15, 21], [14, 24], [0, 24]]), ...horse]);
  const sc = 1.55;   // the lounge's tables are a little bigger than life so pieces read from across the floor
  for (const k in G) G[k].scale(sc, sc, sc);
  return G;
}
// ---------- textures ----------
function clBoardTex(th, hl) {
  return canvasTex(lite ? 512 : 1024, lite ? 512 : 1024, (g, W) => clPaintBoard(g, W, th, hl));
}
function clPaintBoard(g, W, th, hl) {
  const b = W * 0.06, s = (W - 2 * b) / 8; hl = hl || {};
  // frame: dark walnut with a brass line and engraved coordinates
  g.fillStyle = th.rail; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(255,220,170,' + (Math.random() * 0.05) + ')'; g.fillRect(Math.random() * W, Math.random() * W, 1 + Math.random() * 3, 1); }
  g.strokeStyle = th.trim; g.lineWidth = W * 0.004; g.strokeRect(b * 0.55, b * 0.55, W - b * 1.1, W - b * 1.1); g.strokeRect(b - 2, b - 2, W - 2 * b + 4, W - 2 * b + 4);
  const flip = hl.flip;   // black at the near edge
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const x = b + (flip ? 7 - f : f) * s, y = b + (flip ? r : 7 - r) * s, light = (r + f) % 2 === 1, sq = r * 8 + f;
    g.fillStyle = light ? th.light : th.dark; g.fillRect(x, y, s + 0.5, s + 0.5);
    // marble / wood figure
    g.globalAlpha = 0.08; g.strokeStyle = light ? '#8a7a60' : '#ffffff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + s * Math.random()); g.bezierCurveTo(x + s * 0.3, y + s * Math.random(), x + s * 0.7, y + s * Math.random(), x + s, y + s * Math.random()); g.stroke(); g.globalAlpha = 1;
    if (hl.last && hl.last.includes(sq)) { g.fillStyle = 'rgba(46,170,110,.42)'; g.fillRect(x, y, s, s); }
    if (hl.sel === sq) { g.fillStyle = 'rgba(240,200,90,.5)'; g.fillRect(x, y, s, s); }
    if (hl.pre && hl.pre.includes(sq)) { g.fillStyle = 'rgba(90,120,170,.55)'; g.fillRect(x, y, s, s); }
    if (hl.check === sq) { const gr = g.createRadialGradient(x + s / 2, y + s / 2, s * 0.05, x + s / 2, y + s / 2, s * 0.7); gr.addColorStop(0, 'rgba(255,40,40,.95)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, s, s); }
    if (hl.dots && hl.dots.includes(sq)) { g.fillStyle = 'rgba(20,30,25,.45)'; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.16, 0, 7); g.fill(); }
    if (hl.rings && hl.rings.includes(sq)) { g.strokeStyle = 'rgba(20,30,25,.5)'; g.lineWidth = s * 0.08; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.44, 0, 7); g.stroke(); }
  }
  g.fillStyle = th.trim; g.font = '600 ' + Math.round(b * 0.45) + 'px Cinzel, Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) { const f = flip ? 7 - i : i; g.fillText('abcdefgh'[f], b + i * s + s / 2, W - b * 0.5); g.fillText(String(flip ? i + 1 : 8 - i), b * 0.5, b + i * s + s / 2); }
}
function clClockTex() { return canvasTex(256, 96, () => {}); }
function clDrawClock(B) {
  const t = B.clockTex, c = t.image, g = c.getContext('2d'), st = B.st, W = c.width, H = c.height;
  g.fillStyle = '#120c08'; g.fillRect(0, 0, W, H);
  const fmt2 = ms => { if (ms == null) return '--:--'; const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  let w = null, b = null, run = null;
  if (st && st.clock) { const k = st.phase === 'active' && st.clock.run ? Math.max(0, Date.now() - B.clockAt) : 0; w = st.clock.w - (st.clock.run === 'w' ? k : 0); b = st.clock.b - (st.clock.run === 'b' ? k : 0); run = st.phase === 'active' ? st.clock.run : null; }
  const untimed = st && st.setup && st.setup.tc === 'untimed';
  for (const [i, v, side] of [[0, w, 'w'], [1, b, 'b']]) {
    const x = i * W / 2; g.fillStyle = run === side ? '#2a1d0c' : '#0b0806'; g.fillRect(x + 6, 8, W / 2 - 12, H - 16);
    g.strokeStyle = '#c9a45c'; g.lineWidth = 2; g.strokeRect(x + 6, 8, W / 2 - 12, H - 16);
    g.fillStyle = untimed ? '#c9a45c' : (v != null && v < 10000 && run === side ? '#ffb347' : '#f4e7c6');
    g.font = untimed ? '700 20px Cinzel, Georgia' : '700 40px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(untimed ? 'NO LIMIT' : fmt2(v), x + W / 4, H / 2 + 2);
  }
  t.needsUpdate = true;
}
function clSignTex(W, H, paint) { const t = canvasTex(W, H, paint); t.userData = { paint }; return t; }
// ---------- one table ----------
function clTable(L, id, th) {
  const g = tableGroup(L.x, L.z, { kind: 'chess', board: id, label: 'CHESS · BOARD ' + id, stand: [0, 1.75], face: -1.5 });
  g.rotation.y = Math.PI / 2; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone();   // White sits on the +x side, Black on -x
  const y0 = L.dais ? 0.12 : 0, P = g.userData.P;
  if (L.dais) { const d = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.95, 0.12, 40), M.wood); d.position.y = 0.06; g.add(d); const r = new THREE.Mesh(new THREE.TorusGeometry(1.93, 0.015, 6, 64), M.gold); r.rotation.x = Math.PI / 2; r.position.y = 0.12; g.add(r);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.5; const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.95, 10), M.gold); post.position.set(Math.cos(a) * 2.25, 0.48, Math.sin(a) * 2.25); g.add(post); } }
  decal(M.contact, L.x, L.z, 2.6, 3.2, y0);
  // walnut pedestal table
  const topW = 8 * CL_SQ + 0.42;
  const top = new THREE.Mesh(new THREE.BoxGeometry(topW, 0.05, topW), M.wood); top.position.y = y0 + CL_TOP - 0.025; g.add(top);
  const bev = new THREE.Mesh(new THREE.BoxGeometry(topW + 0.04, 0.02, topW + 0.04), M.wood); bev.position.y = y0 + CL_TOP - 0.06; g.add(bev);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, CL_TOP - 0.1, 16), M.wood); ped.position.y = y0 + (CL_TOP - 0.1) / 2 + 0.04; g.add(ped);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.06, 24), M.wood); foot.position.y = y0 + 0.03; g.add(foot);
  // the board (a texture we repaint on change)
  const tex = clBoardTex(th, {}), bm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0.02 });
  const bw = 8 * CL_SQ / 0.88;   // the texture has a 6% frame on each side
  const board = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.02, bw), [M.wood, M.wood, bm, M.wood, M.wood, M.wood]); board.position.y = y0 + CL_TOP + 0.01; g.add(board);
  // brass corner cup holders
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 6, 18), M.gold); c.rotation.x = Math.PI / 2; c.position.set(sx * (topW / 2 - 0.08), y0 + CL_TOP + 0.003, sz * (topW / 2 - 0.08)); g.add(c); }
  // chess clock on White's right flank (local -x side of the table edge = board's h-file side for White? keep it on the side rail)
  const ck = new THREE.Group(); ck.position.set(-(topW / 2 - 0.02), y0 + CL_TOP, 0); ck.rotation.y = -Math.PI / 2; g.add(ck);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.1), M.wood); body.position.set(0, 0.06, 0); ck.add(body);
  const clockTex = clClockTex(); const face = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1), new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false })); face.position.set(0, 0.07, 0.051); ck.add(face);
  const face2 = face.clone(); face2.rotation.y = Math.PI; face2.position.z = -0.051; ck.add(face2);
  const plW = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 12), M.gold), plB = plW.clone(); plW.position.set(0.085, 0.13, 0); plB.position.set(-0.085, 0.13, 0); ck.add(plW, plB);
  // escrow chip tray beside the clock (brass) and the captured-piece velvet trays
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.14), M.gold); tray.position.set(-(topW / 2 - 0.02), y0 + CL_TOP + 0.01, 0.3); g.add(tray);
  const vel = new THREE.MeshStandardMaterial({ color: 0x3b0f1e, roughness: 0.95 });
  const trayW = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.016, 0.14), vel); trayW.position.set(0.05, y0 + CL_TOP + 0.008, topW / 2 - 0.09); g.add(trayW);
  const trayB = trayW.clone(); trayB.position.z = -(topW / 2 - 0.09); g.add(trayB);
  // two tufted leather armchairs, face to face across the board (local +z = White)
  for (const sz of [1, -1]) {
    const ch = new THREE.Group(); ch.position.set(0, y0, sz * (topW / 2 + 0.55)); if (sz < 0) ch.rotation.y = Math.PI; g.add(ch);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 0.6), M.leather); seat.position.y = 0.46; ch.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.62, 0.14), M.leather); back.position.set(0, 0.78, 0.3); back.rotation.x = -0.12; ch.add(back);
    for (const sx of [1, -1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.6), M.leather); arm.position.set(sx * 0.36, 0.6, 0.02); ch.add(arm); }
    const legM = M.wood; for (const [lx, lz] of [[0.28, 0.24], [-0.28, 0.24], [0.28, -0.24], [-0.28, -0.24]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.38, 6), legM); leg.position.set(lx, 0.19, lz); ch.add(leg); }
    for (let i = 0; i < 6; i++) { const btn = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), M.gold); btn.position.set(-0.22 + (i % 3) * 0.22, 0.68 + Math.floor(i / 3) * 0.2, 0.225); ch.add(btn); }
  }
  // banker's pendant lamp: emerald glass shade on a brass rod, and a soft warm pool on the board
  const rodTop = typeof ceilH === 'function' ? Math.min(ceilH(), 7) : 6;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, rodTop - 2.05, 6), M.gold); rod.position.y = y0 + (rodTop + 2.05) / 2; g.add(rod);
  if (!CL3.shadeM) CL3.shadeM = new THREE.MeshPhysicalMaterial({ color: 0x0f6a3c, roughness: 0.15, transmission: 0, clearcoat: 1, emissive: 0x0a3b20, emissiveIntensity: 0.6, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.36, 0.2, 28, 1, true), CL3.shadeM); shade.position.y = y0 + 2.05; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), M.bulb); bulb.position.y = y0 + 1.97; g.add(bulb);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), CL3.poolM || (CL3.poolM = Object.assign(M.pool.clone(), { opacity: 0.22 }))); pool.rotation.x = -Math.PI / 2; pool.position.y = y0 + CL_TOP + 0.022; g.add(pool);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.012, 6, 32), M.gold); crown.rotation.x = Math.PI / 2; crown.position.y = y0 + 1.95; g.add(crown);
  // escrow chips (a handful of real chip meshes, shown by pot size)
  const chips = []; for (let i = 0; i < 4; i++) { const st = new THREE.Group(); st.position.set(-(topW / 2 - 0.02) + 0, y0 + CL_TOP + 0.02, 0.24 + i * 0.04); st.position.x = -(topW / 2 - 0.02); g.add(st); chips.push(st); }
  // a name plate floating over the table (status ticker for passers-by)
  const tagTex = canvasTex(512, 96, () => {}), tag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.26), new THREE.MeshBasicMaterial({ map: tagTex, transparent: true, toneMapped: false, depthWrite: false }));
  tag.position.y = y0 + 2.45; g.add(tag); const tag2 = tag.clone(); tag2.rotation.y = Math.PI; g.add(tag2);
  const B = { id, g, P, y0, th, tex, bm, clockTex, plW, plB, chips, tagTex, st: null, pieces: [], clockAt: 0, hl: {}, flip: false, sel: null, avs: { w: null, b: null }, topW };
  return B;
}
function clTag(B) {
  const st = B.st, c = B.tagTex.image, g = c.getContext('2d'), W = c.width, H = c.height; g.clearRect(0, 0, W, H);
  const pill = (txt, col) => { g.font = '700 30px Inter, Arial'; const w = Math.min(W - 10, g.measureText(txt).width + 40); g.fillStyle = 'rgba(10,12,18,.82)'; g.beginPath(); g.roundRect((W - w) / 2, 14, w, H - 28, 30); g.fill(); g.strokeStyle = col; g.lineWidth = 3; g.stroke(); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 1); };
  let txt = 'BOARD ' + B.id + ' · OPEN', col = '#e9d29a';
  if (st && st.phase === 'active') { const n = st.moves.length; txt = 'BOARD ' + B.id + ' · ' + (st.pot >= 5000 ? 'HIGH STAKES · ' + st.pot.toLocaleString('en-US') + ' POT' : 'MOVE ' + (Math.floor(n / 2) + 1)) + (st.spec && st.spec.open ? ' · BETS OPEN' : ''); col = st.pot >= 5000 ? '#ffd36e' : '#9ff0c0'; }
  else if (st && st.phase === 'setup') { txt = 'BOARD ' + B.id + ' · ' + (st.seats.w && st.seats.b ? 'SETTING UP' : 'SEAT OPEN — PLAY'); col = '#9fd0ff'; }
  if (st && st.streak && st.streak.n >= 3) txt += ' · STREAK x' + st.streak.n;
  pill(txt, col); B.tagTex.needsUpdate = true;
}
// ---------- pieces: shared instanced meshes for every board ----------
const CL_T = ['p', 'n', 'b', 'r', 'q', 'k'];
function clInst(n) {
  const geos = clPieceGeos(), mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0.08 });
  const out = {}; for (const t of CL_T) { const per = (t === 'k' ? 2 : t === 'p' ? 16 : 18) * n;
    const im = new THREE.InstancedMesh(geos[t], mat, per); im.count = 0; im.castShadow = !lite; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); add(im); out[t] = im; }
  return out;
}
const _clM = new THREE.Matrix4(), _clQ = new THREE.Quaternion(), _clS = new THREE.Vector3(), _clV = new THREE.Vector3(), _clE = new THREE.Euler();
// square -> table-local position. White sits at +z, so rank 1 is near +z and the a-file is on White's left (-x).
function clSq(B, sq) { const f = sq & 7, r = sq >> 3; return new THREE.Vector3((f - 3.5) * CL_SQ, B.y0 + CL_TOP + 0.02, (3.5 - r) * CL_SQ); }
function clParse(fen) { const b = new Array(64).fill(null), rows = fen.split(' ')[0].split('/'); for (let i = 0; i < 8; i++) { let f = 0; for (const ch of rows[i]) { if (/\d/.test(ch)) f += +ch; else { b[(7 - i) * 8 + f] = ch; f++; } } } return b; }
function clSqi(n) { return 'abcdefgh'.indexOf(n[0]) + (+n[1] - 1) * 8; }
// set every board's pieces to the latest positions (moving pieces glide along a lifted arc)
function clLayoutPieces(B, st, animate) {
  const b = clParse(st.fen), prev = B.pieces, next = [];
  const used = new Set();
  // keep pieces that didn't move; match the moved one by the last move
  const mv = animate && st.last ? [clSqi(st.last[0]), clSqi(st.last[1])] : null;
  for (let sq = 0; sq < 64; sq++) {
    const p = b[sq]; if (!p) continue;
    let from = null;
    if (mv && sq === mv[1]) from = mv[0];
    if (mv && /^[Kk]$/.test(p) && Math.abs((mv[1] & 7) - (mv[0] & 7)) === 2 && sq === mv[1]) from = mv[0];
    const cast = mv && /^[Rr]$/.test(p) && prev.find(q => q.p === p && q.sq !== sq && !b[q.sq] && Math.abs((q.sq & 7) - (sq & 7)) >= 2 && (q.sq >> 3) === (sq >> 3) && !used.has(q));
    const old = prev.find(q => q.p === p && q.sq === sq && !used.has(q) && !(mv && sq === mv[1]));
    if (old && from == null) { used.add(old); next.push({ p, sq, pos: clSq(B, sq), lift: 0 }); continue; }
    const startSq = from != null ? from : cast ? cast.sq : sq;
    if (cast) used.add(cast);
    next.push({ p, sq, pos: clSq(B, startSq), to: clSq(B, sq), t0: performance.now() + (cast ? 260 : 0), dur: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 520, from: clSq(B, startSq) });
  }
  // captured pieces sit in the velvet trays at each player's side, sorted by value
  const M2 = window.FELT_CHESS ? window.FELT_CHESS.material(window.FELT_CHESS.parseFEN(st.fen)) : { tookW: [], tookB: [] };
  const trayPos = (side, i) => new THREE.Vector3(-0.18 + (i % 10) * 0.045, B.y0 + CL_TOP + 0.018, (side === 'w' ? 1 : -1) * (B.topW / 2 - 0.09 + (i >= 10 ? 0.05 : 0)));   // a second row from the 11th capture
  M2.tookW.forEach((t, i) => next.push({ p: t, sq: -1, pos: trayPos('w', i), small: true }));
  M2.tookB.forEach((t, i) => next.push({ p: t.toUpperCase(), sq: -1, pos: trayPos('b', i), small: true }));
  B.pieces = next; CL3.dirty = true;
}
function clColor(B, p) { const white = p === p.toUpperCase(); return new THREE.Color(white ? B.th.pw : B.th.pb); }
function clPaintPieces(now) {
  if (!CL3.inst) return;
  const cnt = {}; for (const t of CL_T) cnt[t] = 0; let moving = false;
  for (const B of CL3.boards.values()) {
    for (const q of B.pieces) {
      const t = q.p.toLowerCase(), im = CL3.inst[t]; if (!im || cnt[t] >= im.instanceMatrix.count) continue;
      let pos = q.pos;
      if (q.to) {
        const k = Math.max(0, Math.min(1, (now - q.t0) / q.dur)), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        pos = q.from.clone().lerp(q.to, e); pos.y += Math.sin(Math.PI * e) * 0.22 * (q.dur > 1 ? 1 : 0);
        if (k >= 1) { q.pos = q.to; q.to = null; if (window.__clThud) window.__clThud(q.p); } else moving = true;
      }
      _clV.copy(pos).applyMatrix4(B.P);
      _clE.set(0, (q.p === q.p.toUpperCase() ? Math.PI : 0) + B.g.rotation.y, 0); _clQ.setFromEuler(_clE);
      const s = q.small ? 0.55 : 1; _clS.set(s, s, s); _clM.compose(_clV, _clQ, _clS);
      const i = cnt[t]++; im.setMatrixAt(i, _clM); im.setColorAt(i, clColor(B, q.p));
    }
  }
  for (const t of CL_T) { const im = CL3.inst[t]; im.count = cnt[t]; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  CL3.dirty = moving;
}
// seated players: their own character in the armchair
function clSeat(B) {
  for (const c of ['w', 'b']) {
    const s = B.st && B.st.seats[c], key = s ? (s.bot ? 'bot:' + s.level : s.name + JSON.stringify(s.look || null)) : null;
    if (B.avs[c] && B.avs[c].key === key) continue;
    if (B.avs[c]) { B.g.remove(B.avs[c].a); B.avs[c] = null; }
    if (!s) continue;
    const a = avatar(s.bot ? { body: 'b_tux' } : s.look, { seed: s.name }); const sz = c === 'w' ? 1 : -1;
    a.position.set(0, B.y0 + 0.52, sz * (B.topW / 2 + 0.5)); a.rotation.y = sz > 0 ? Math.PI : 0; a.scale.setScalar(0.92);
    rigState(a, 'cards'); B.g.add(a); B.avs[c] = { a, key };
  }
  clMine();
}
function clChips(B) {
  const pot = (B.st && B.st.phase === 'active' && B.st.pot) || 0;
  B.chips.forEach((st, i) => { while (st.children.length) st.remove(st.children[0]); });
  if (!pot || !M.chips) return;
  const stacks = Math.min(4, 1 + Math.floor(Math.log10(pot))), per = Math.min(10, 2 + Math.floor(pot / 1500));
  const col = pot >= 10000 ? 3 : pot >= 2000 ? 5 : pot >= 500 ? 1 : 0;
  if (!CL3.chipGeo) CL3.chipGeo = new THREE.CylinderGeometry(0.019, 0.019, 0.007, 18);
  for (let s = 0; s < stacks; s++) for (let k = 0; k < per; k++) { const m = new THREE.Mesh(CL3.chipGeo, M.chips[col]); m.position.set(0, k * 0.0075, 0); m.rotation.y = k; B.chips[s].add(m); }
}
// ---------- status wall and tip board ----------
function clWall(x, z, ry) {
  const W = 3.0, H = 1.9, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g);
  const tex = canvasTex(1024, 650, () => {}), face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.set(0, 2.05, 0.06); g.add(face);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, H + 0.16, 0.1), M.wood); fr.position.set(0, 2.05, 0); g.add(fr);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, H + 0.06, 0.02), M.gold); trim.position.set(0, 2.05, 0.045); g.add(trim);
  for (const sx of [-1, 1]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.1, 10), M.gold); post.position.set(sx * W * 0.38, 0.55, 0); g.add(post); }
  const back = face.clone(); back.rotation.y = Math.PI; back.position.z = -0.06; g.add(back);
  return { g, tex };
}
function clWallPaint() {
  const w = CL3.wall; if (!w) return; const c = w.tex.image, g = c.getContext('2d'), W = c.width, H = c.height;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0d1424'); gr.addColorStop(1, '#070a12'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#c9a45c'; g.lineWidth = 4; g.strokeRect(14, 14, W - 28, H - 28);
  g.fillStyle = '#e9d29a'; g.textAlign = 'center'; g.font = '700 64px Cinzel, Georgia'; g.fillText('CHESS LOUNGE', W / 2, 92);
  g.font = '600 24px Inter, Arial'; g.fillStyle = 'rgba(233,210,154,.75)'; g.fillText('Sit down to play · walk up to watch and bet · no house cut', W / 2, 132);
  g.textAlign = 'left'; let y = 190;
  for (const B of CL3.boards.values()) {
    const st = B.st; let line = 'Open — sit down to play', col = '#9fd0ff';
    if (st && st.phase === 'active') { const tc = (window.FELT_LOUNGE.TIME_CONTROLS.find(t => t.id === st.setup.tc) || {}).label || ''; line = (st.seats.w ? st.seats.w.name : '?') + ' vs ' + (st.seats.b ? st.seats.b.name : '?') + ' · ' + tc.split(' ')[0] + ' · ' + (st.pot ? st.pot.toLocaleString('en-US') + ' pot' : 'free') + ' · move ' + (Math.floor(st.moves.length / 2) + 1); col = '#9ff0c0'; }
    else if (st && st.phase === 'setup') { line = (st.seats.w || st.seats.b || {}).name + ' is waiting for an opponent'; if (st.seats.w && st.seats.b) line = st.seats.w.name + ' vs ' + st.seats.b.name + ' · setting up'; col = '#ffd36e'; }
    else if (st && st.phase === 'over' && st.result) { line = 'Just finished: ' + ({ w: (st.seats.w || {}).name + ' won', b: (st.seats.b || {}).name + ' won', d: 'draw', refund: 'cancelled' }[st.result.result] || '') ; col = '#c8c8d0'; }
    g.fillStyle = '#c9a45c'; g.font = '700 30px Cinzel, Georgia'; g.fillText('BOARD ' + B.id + (B.id === 5 ? ' VIP' : ''), 60, y);
    g.fillStyle = col; g.font = '600 28px Inter, Arial'; let t = line; while (g.measureText(t).width > W - 330 && t.length > 4) t = t.slice(0, -2); if (t !== line) t += '…'; g.fillText(t, 270, y);
    y += 54;
  }
  const top = CL3.top || []; if (top.length) {
    g.fillStyle = '#e9d29a'; g.font = '700 26px Cinzel, Georgia'; g.fillText('CHESS TOP 10', 60, y + 20); g.font = '600 22px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.8)';
    let s = top.slice(0, 10).map((p, i) => (i + 1) + '. ' + p.name + ' ' + p.elo).join('   '); while (g.measureText(s).width > W - 120 && s.length > 4) s = s.slice(0, -2); g.fillText(s, 60, y + 58);
  }
  w.tex.needsUpdate = true;
}
const BEG_PAL = { broke: ['#f4ecd8', '#9b2c2c'], badbeat: ['#efe5c9', '#3d5a80'], saving: ['#f3eedc', '#1f7a4d'], vibes: ['#f6e9c4', '#b8892b'], dare: ['#f1e8da', '#6b3a6b'] };
function clBegBoard(x, z, ry) {
  const W = 3.4, H = 1.9, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g);
  g.userData = { kind: 'beg' }; picks.push(g);
  const slate = canvasTex(lite ? 1024 : 1600, lite ? 600 : 940, () => {}); const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: slate, roughness: 0.8 }));
  face.position.set(0, 1.75, 0.09); g.add(face);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, H + 0.5, 0.12), M.wood); fr.position.set(0, 1.85, 0); g.add(fr);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.12, H + 0.12, 0.02), M.gold); trim.position.set(0, 1.75, 0.065); g.add(trim);
  const head = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#c9a45c'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a1a0c'; c.textAlign = 'center'; c.font = '700 64px Cinzel, Georgia'; c.fillText('GIVE ME MONEY PLEASE', w / 2, 70); c.font = '600 22px Inter, Arial'; c.fillText('Free-Play Chips · Tip a Regular · Have a Laugh', w / 2, 108); });
  const hd = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.86, W * 0.86 / 8), new THREE.MeshStandardMaterial({ map: head, metalness: 0.6, roughness: 0.35 })); hd.position.set(0, 1.75 + H / 2 + 0.13, 0.085); g.add(hd);
  for (const sx of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 6), M.gold); arm.rotation.x = Math.PI / 2.6; arm.position.set(sx * W * 0.3, 1.75 + H / 2 + 0.32, 0.2); g.add(arm);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.3, 14), M.gold); lamp.rotation.z = Math.PI / 2; lamp.position.set(sx * W * 0.3, 1.75 + H / 2 + 0.42, 0.36); g.add(lamp); }   // (their light is painted on the cloth in clBegPaint)
  const legs = []; for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.12), M.wood); l.position.set(sx * (W / 2 + 0.05), 0.42, 0); g.add(l); legs.push(l); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.3, H + 0.5), M.wood); back.rotation.y = Math.PI; back.position.set(0, 1.85, -0.061); g.add(back);
  // Big Hearts plaque at the bottom corner
  const plq = canvasTex(512, 160, () => {}); const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshStandardMaterial({ map: plq, metalness: 0.5, roughness: 0.4 })); pm.position.set(W / 2 - 0.45, 1.75 - H / 2 - 0.2, 0.085); g.add(pm);
  const cnt = canvasTex(512, 64, () => {}); const cm = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.175), new THREE.MeshBasicMaterial({ map: cnt, transparent: true, toneMapped: false })); cm.position.set(-W / 2 + 0.85, 1.75 - H / 2 - 0.2, 0.085); g.add(cm);
  return { g, slate, plq, cnt, W, H, cards: [], hearts: [], week: 0, page: 0, spot: null, sparks: [] };
}
function clBegPaint() {
  const B = CL3.beg; if (!B) return; const c = B.slate.image, g = c.getContext('2d'), W = c.width, H = c.height, t = Date.now();
  // green baize under two brass lamps
  g.fillStyle = '#17432f'; g.fillRect(0, 0, W, H);
  for (const u of [0.2, 0.8]) { const q = g.createRadialGradient(W * u, -H * 0.05, 0, W * u, -H * 0.05, W * 0.42); q.addColorStop(0, 'rgba(255,226,160,.42)'); q.addColorStop(0.4, 'rgba(255,214,140,.16)'); q.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.035 + ')'; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  const live = B.cards.filter(x => !x.archived && !x.funded), fund = B.cards.filter(x => x.funded).sort((a, b) => b.fundedAt - a.fundedAt);
  let show = live.slice().sort((a, b) => b.at - a.at); const per = window.FELT_LOUNGE.BEG_WALL_VISIBLE_SLOTS;
  if (show.length > per) { const pages = Math.ceil(show.length / per); B.page = B.page % pages; show = show.slice(B.page * per, B.page * per + per); }
  show = show.concat(fund.slice(0, Math.max(0, per - show.length)));
  B.shown = show;
  if (!show.length) { g.fillStyle = 'rgba(255,240,210,.8)'; g.textAlign = 'center'; g.font = '700 ' + Math.round(W * 0.05) + 'px Georgia'; g.fillText('No pleas yet', W / 2, H * 0.48); g.font = '500 ' + Math.round(W * 0.03) + 'px Georgia'; g.fillText('Walk up and be the first to ask nicely.', W / 2, H * 0.6); }
  const cw = W / 4, chh = H / 2;
  show.forEach((cd, i) => {
    const col = i % 4, row = Math.floor(i / 4), x = col * cw + cw * 0.08, y = row * chh + chh * 0.1, w = cw * 0.84, h = chh * 0.82, pal = BEG_PAL[cd.tag] || BEG_PAL.broke;
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(((cd.id.charCodeAt(0) + cd.id.charCodeAt(1)) % 7 - 3) * 0.009);
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14; g.shadowOffsetY = 6; g.fillStyle = pal[0]; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
    if (B.spot === cd.id) { g.strokeStyle = '#ffd36e'; g.lineWidth = 8; g.strokeRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8); }
    const k = W / 1600;
    g.fillStyle = '#d4a52c'; g.beginPath(); g.arc(0, -h / 2 + 14 * k, 9 * k, 0, 7); g.fill();
    g.fillStyle = pal[1]; g.font = '800 ' + Math.round(18 * k) + 'px Inter, Arial'; g.textAlign = 'left'; g.fillText(((window.FELT_LOUNGE.BEG_TAGS.find(x => x.id === cd.tag) || {}).label || '').toUpperCase(), -w / 2 + 16 * k, -h / 2 + 40 * k);
    g.fillStyle = '#2a2116'; g.font = '700 ' + Math.round(24 * k) + 'px Georgia'; g.fillText(cd.name, -w / 2 + 16 * k, -h / 2 + 72 * k);
    g.font = '500 ' + Math.round(22 * k) + 'px Georgia'; g.fillStyle = '#3a2e20';
    const words = cd.msg.split(' '); let line = '', ly = -h / 2 + 108 * k; for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (g.measureText(tt).width > w - 32 * k) { g.fillText(line, -w / 2 + 16 * k, ly); ly += 28 * k; line = wd; } else line = tt; } if (line) g.fillText(line, -w / 2 + 16 * k, ly);
    if (cd.goal) { const bw = w - 32 * k, p = Math.min(1, cd.raised / cd.goal); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(-w / 2 + 16 * k, h / 2 - 40 * k, bw, 10 * k); g.fillStyle = '#1f8a55'; g.fillRect(-w / 2 + 16 * k, h / 2 - 40 * k, bw * p, 10 * k);
      g.fillStyle = '#3a2e20'; g.font = '700 ' + Math.round(17 * k) + 'px Inter, Arial'; g.fillText(cd.raised.toLocaleString('en-US') + ' / ' + cd.goal.toLocaleString('en-US'), -w / 2 + 16 * k, h / 2 - 50 * k); }
    else { g.fillStyle = '#3a2e20'; g.font = '700 ' + Math.round(17 * k) + 'px Inter, Arial'; g.fillText(cd.raised.toLocaleString('en-US') + ' chips tipped', -w / 2 + 16 * k, h / 2 - 22 * k); }
    if (cd.funded) { g.save(); g.rotate(-0.35); g.strokeStyle = 'rgba(25,140,80,.85)'; g.lineWidth = 6 * k; g.strokeRect(-110 * k, -34 * k, 220 * k, 68 * k); g.fillStyle = 'rgba(25,140,80,.85)'; g.font = '900 ' + Math.round(46 * k) + 'px Inter, Arial'; g.textAlign = 'center'; g.fillText('FUNDED!', 0, 16 * k); g.restore(); }
    g.restore();
  });
  B.slate.needsUpdate = true;
  { const p = B.plq.image, q = p.getContext('2d'); q.fillStyle = '#b8924a'; q.fillRect(0, 0, 512, 160); q.fillStyle = '#2a1a0c'; q.textAlign = 'center'; q.font = '700 26px Cinzel, Georgia'; q.fillText('BIG HEARTS THIS WEEK', 256, 34); q.font = '600 22px Inter, Arial';
    (B.hearts.length ? B.hearts : [{ name: 'Your name here', n: 0 }]).slice(0, 3).forEach((h, i) => q.fillText((i + 1) + '. ' + h.name + (h.n ? ' · ' + h.n.toLocaleString('en-US') + ' given' : ''), 256, 72 + i * 30)); B.plq.needsUpdate = true; }
  { const p = B.cnt.image, q = p.getContext('2d'); q.clearRect(0, 0, 512, 64); q.fillStyle = '#e9d29a'; q.textAlign = 'center'; q.font = '600 28px Georgia'; q.fillText((B.week || 0).toLocaleString('en-US') + ' chips gifted this week', 256, 42); B.cnt.needsUpdate = true; }
}
// ---------- build ----------
function chessLounge5() {
  if (!window.FELT_LOUNGE) return;
  const n = Math.max(3, Math.min(5, window.FELT_LOUNGE.CHESS_BOARDS_COUNT | 0)), LO = clLayout(n);
  CL3.boards = new Map(); CL3.focus = null;
  LO.forEach((L, i) => { const id = i + 1, th = window.FELT_LOUNGE.BOARD_THEMES[window.FELT_LOUNGE.BOARD_THEME_ORDER[i]]; CL3.boards.set(id, clTable(L, id, th)); });
  CL3.inst = clInst(n);
  // a low walnut rail with brass posts marks the lounge on the walkway side, and the status board stands at its head
  CL3.wall = clWall(-15.8, -17, Math.PI / 2);
  CL3.beg = clBegBoard(-11, -10, 0);
  for (const B of CL3.boards.values()) { clDrawClock(B); clTag(B); }
  clWallPaint(); clBegPaint();
  // a fresh floor: ask for the live state again
  if (window.FELT_CL3 && window.FELT_CL3.onBuilt) setTimeout(window.FELT_CL3.onBuilt, 0);
  let lastSec = 0, lastPage = 0;
  anim.push(t => {
    if (CL3.dirty) clPaintPieces(t);
    const now = Date.now();
    if (now - lastSec > 1000) { lastSec = now; for (const B of CL3.boards.values()) if (B.st && B.st.phase === 'active' && B.st.clock && B.st.clock.run) clDrawClock(B); }   // clocks tick at 1 Hz
    if (now - lastPage > 9000 && CL3.beg) { lastPage = now; CL3.beg.page++; const live = CL3.beg.cards.filter(c => !c.funded && !c.archived); if (live.length) CL3.beg.spot = live.slice().sort((a, b) => (b.goal ? b.raised / b.goal : 0) - (a.goal ? a.raised / a.goal : 0))[0].id; clBegPaint(); }
    if (CL3.press) { const P = CL3.press, k = Math.min(1, (t - P.t0) / 220); P.m.position.y = 0.13 - Math.sin(k * Math.PI) * 0.02; if (k >= 1) CL3.press = null; }
  });
  CL3.built = true;
}
// your own seated character steps out of the shot while you play (the camera sits where your head would be)
function clMine() { for (const B of CL3.boards.values()) for (const c of ['w', 'b']) if (B.avs[c]) B.avs[c].a.visible = !(CL3.focus && CL3.focus.id === B.id && CL3.focus.side === c); }
// ---------- camera ----------
const CL_VIEWS = ['table', 'tactical', 'flat'];
function clFocus(id, side, view) {
  if (!cam) return false;
  if (id == null) { if (CL3.focus) { CL3.focus = null; clMine(); focusView(null); focusTags(false); goHome(); } return true; }
  const B = CL3.boards.get(id); if (!B) return false;
  if (roam) endRoam(); camHeld = true; focusTags(true);
  const s = side === 'b' ? -1 : 1, spec = side !== 'w' && side !== 'b';
  const L = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(B.P);
  let p, l, fov;
  if (spec) { p = L(1.7, B.y0 + 2.0, 0.0); l = L(0, B.y0 + CL_TOP, 0); fov = 46; if (view === 'tactical') { p = L(0.9, B.y0 + 2.3, 0); fov = 44; } }
  else if (view === 'tactical' || view === 'flat') { p = L(0, B.y0 + 1.95, s * 0.98); l = L(0, B.y0 + CL_TOP, s * 0.08); fov = 46; }
  else { p = L(0, B.y0 + 1.72, s * 1.05); l = L(0, B.y0 + CL_TOP, -s * 0.12); fov = 50; }
  if (innerWidth >= 700) fov = lensFit6(p, l, [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(q => L(q[0] * 0.56, B.y0 + CL_TOP, q[1] * 0.56)), fov, 74);   // the whole board beside the card
  focusView(p, [L(0, 1, 0)]);
  camAnim = { t0: performance.now(), dur: 500, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: fov, done: null };
  CL3.focus = { id, side, view };
  clMine();
  return true;
}
const _clRay = new THREE.Raycaster(), _clPl = new THREE.Plane();
function clSquareAt(cx, cy) {
  const F = CL3.focus; if (!F || !R) return null; const B = CL3.boards.get(F.id); if (!B) return null;
  const r = R.domElement.getBoundingClientRect(); const nd = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  _clRay.setFromCamera(nd, cam);
  const o = new THREE.Vector3(0, B.y0 + CL_TOP + 0.02, 0).applyMatrix4(B.P); _clPl.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), o);
  const hit = new THREE.Vector3(); if (!_clRay.ray.intersectPlane(_clPl, hit)) return null;
  const loc = hit.applyMatrix4(B.P.clone().invert()); const f = Math.floor(loc.x / CL_SQ + 4), rk = Math.floor(4 - loc.z / CL_SQ);
  if (f < 0 || f > 7 || rk < 0 || rk > 7) return null; return 'abcdefgh'[f] + (rk + 1);
}
window.FELT_CL3 = {
  get ready() { return CL3.built; },
  setState(st, animate) {
    const B = CL3.boards.get(st.id); if (!B) return;
    const prev = B.st; B.st = st; B.clockAt = Date.now();
    const anim2 = animate !== false && prev && prev.moves && st.moves.length === prev.moves.length + 1 && st.fen !== prev.fen;
    if (!prev || prev.fen !== st.fen || prev.phase !== st.phase) clLayoutPieces(B, st, anim2);
    if (anim2) { const P = (st.moves.length % 2 === 1) ? B.plW : B.plB; CL3.press = { m: P, t0: performance.now() }; }
    B.hl.last = st.last ? [clSqi(st.last[0]), clSqi(st.last[1])] : null;
    B.hl.check = st.check ? clParse(st.fen).indexOf(st.check === 'w' ? 'K' : 'k') : null;
    this.paint(st.id);
    clDrawClock(B); clTag(B); clSeat(B); clChips(B); clWallPaint();
  },
  // repaint a board's squares with highlights: {sel, dots, rings, pre, flip}
  highlight(id, h) { const B = CL3.boards.get(id); if (!B) return; Object.assign(B.hl, h || {}); this.paint(id); },
  paint(id) { const B = CL3.boards.get(id); if (!B) return; const c = B.tex.image; clPaintBoard(c.getContext('2d'), c.width, B.th, B.hl); B.tex.needsUpdate = true; },
  setTop(top) { CL3.top = top || []; clWallPaint(); },
  focus: clFocus, squareAt: clSquareAt, get focused() { return CL3.focus; }, views: CL_VIEWS,
  setBeg(d) { if (!CL3.beg) return; if (d.cards) CL3.beg.cards = d.cards; if (d.hearts) CL3.beg.hearts = d.hearts; if (d.week != null) CL3.beg.week = d.week; clBegPaint(); },
  begCard(card, removed) { const B = CL3.beg; if (!B) return; if (removed) B.cards = B.cards.filter(c => c.id !== removed); if (card) { const i = B.cards.findIndex(c => c.id === card.id); if (i >= 0) B.cards[i] = card; else B.cards.unshift(card); } clBegPaint(); },
  spark(cardId) {   // a little golden chip flies up to the card that was tipped
    const B = CL3.beg; if (!B || !B.shown || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const i = B.shown.findIndex(c => c.id === cardId); if (i < 0) return;
    const col = i % 4, row = Math.floor(i / 4), lx = -B.W / 2 + (col + 0.5) * B.W / 4, ly = 1.75 + B.H / 2 - (row + 0.5) * B.H / 2;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.015, 18), M.gold); B.g.add(m); const t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / 900); m.position.set(lx + (1 - k) * 0.6, ly - 0.9 * (1 - k) + Math.sin(k * Math.PI) * 0.4, 0.3 * (1 - k) + 0.1); m.rotation.x = k * 12; if (k >= 1) { B.g.remove(m); m.geometry.dispose(); const ix = anim.indexOf(f); if (ix >= 0) anim.splice(ix, 1); } };
    anim.push(f);
  },
  boardPos(id) { const B = CL3.boards.get(id); if (!B) return null; const v = new THREE.Vector3().setFromMatrixPosition(B.P); return { x: v.x, z: v.z }; },
  nearest(x, z, max) { let best = null, bd = max || 3; for (const B of CL3.boards.values()) { const v = new THREE.Vector3().setFromMatrixPosition(B.P), d = Math.hypot(v.x - x, v.z - z); if (d < bd) { bd = d; best = B.id; } } return best; },
  get pieceCount() { let n = 0; for (const t of CL_T) n += CL3.inst ? CL3.inst[t].count : 0; return n; },
  // test hook: tear down and rebuild the lounge objects (checks geometry/texture counts don't grow)
  debug() { return { boards: CL3.boards.size, focus: CL3.focus, dirty: CL3.dirty }; }
};
