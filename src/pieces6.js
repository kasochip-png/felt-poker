/* =====================================================================================================
   Real pieces instead of arcade cabinets (Dec 22). Kason's standing rule: no game is played in a menu or on
   a flat screen. Each of these is a thing on the floor that moves, and it plays the server's own result:
     Plinko      a five-metre peg wall in the Water Court; the chip you drop bounces down the server's path
     Keno        a glass globe with 80 numbered balls; the drawn ones run out onto the rack, you tap real tiles
     Hi-Lo       a card table with a dealer
     Draw Poker  a card table: tap a card to hold it
     Scratch     a ticket counter: the ticket lies in front of you and you rub the foil off it
     Chip Tower  dinner-table-sized chips that slide over the stack (skill, free)
     Chip Shuffle  a six-metre shuffleboard lane (skill, free)
   A piece hangs on its group as userData.piece = { hit(ray, local) -> a panel button's selector, press/rub }.
   The panel code hands its live state over through FELT_CASINO.g6(game, state).
   ===================================================================================================== */
const G6S = {};           // game -> the panel's live state while someone here is playing it
const ringAt6 = (deg, r, l) => { const a = deg * D6, p = at6(a, r, 0); return { x: p.x, z: p.z, y: UP5 * l, lvl: l, ry: Math.atan2(-Math.cos(a), -Math.sin(a)) }; };   // the player's side faces the open middle
const G6_AT = () => [
  { game: 'plinko', x: -30, z: 125.4, ry: Math.PI / 2 },
  { game: 'keno', ...ringAt6(270, 29.4, 2) }, { game: 'stacker', ...ringAt6(210, 29.8, 2) }, { game: 'toss', ...ringAt6(330, 28.6, 2) },
  { game: 'hilo', ...ringAt6(120, 29.6, 2) }, { game: 'vpoker', ...ringAt6(60, 29.6, 2), n: 0 }, { game: 'vpoker', ...ringAt6(300, 30.2, 2), n: 1 }, { game: 'scratch', ...ringAt6(240, 30.4, 2) },
  { game: 'dragontiger', ...ringAt6(255, 29.2, 3) }, { game: 'mstud', ...ringAt6(285, 29.2, 3) }, { game: 'dice', ...ringAt6(255, 29.6, 2) }, { game: 'tower', x: 39.8, z: 137.2 }, { game: 'mines', x: -40.4, z: 135.6, ry: Math.PI / 2 },
  { game: 'trophy', x: 25, z: 142.6, ry: -Math.PI / 2 }, { game: 'race', x: 45.6, z: 14.6, ry: -Math.PI / 2 }, { game: 'rain', x: -16.5, z: 90 }, { game: 'bingo', x: 43.5, z: -35.1, ry: -Math.PI / 2 }, { game: 'claw', x: 16.5, z: 104, ry: Math.PI }, { game: 'pusher', x: -38, z: 74, ry: Math.PI / 2 }, { game: 'auction', x: 42, z: 73, ry: -Math.PI / 2 }, { game: 'card', x: 33, z: 119, ry: -Math.PI / 2 }, { game: 'hoops', x: -12.5, z: 105.5 }, { game: 'air', x: 9.7, z: 100.5, ry: -Math.PI / 2 }, { game: 'moles', x: -18.5, z: 105 }, { game: 'pool', x: -40.2, z: 126, ry: Math.PI / 2 }, { game: 'light', x: 22.8, z: 71, ry: -Math.PI / 2 }, { game: 'sign', x: -22.8, z: 70, ry: Math.PI / 2 }, { game: 'tour', x: -25.5, z: 142, ry: 0.6 }, { game: 'show', x: 24.5, z: 118.8 }, { game: 'roller', x: 9.3, z: 86.6 }, { game: 'shoot', x: 38, z: 79.4, ry: Math.PI }, { game: 'liar', x: 35, z: 67 }, { game: 'duel', x: -24.5, z: 117.6 }, { game: 'pent', x: 40, z: 49, ry: -Math.PI / 2 }, { game: 'studio', ...ringAt6(210, 27.8, 3) }, { game: 'pets', x: -9.9, z: 97, ry: Math.PI / 2 }, { game: 'cars', x: -34, z: 147, ry: Math.PI / 2 }, { game: 'statue', x: 33, z: 146.5, ry: -Math.PI / 2 },
  { game: 'hilo', x: 28.2, z: 21 }, { game: 'vpoker', x: 34.4, z: 21, n: 2 } ];
const P6 = (g, geo, mat, x, y, z, o) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o) { if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; if (o.dyn) m.userData.dyn = true; } g.add(m); return m; };
// (the casino has thousands of these in a few hundred sizes: each size is worked out once, then copied)
const RBOX6 = new Map(), rbox6 = (w, h, d, r) => { const k = w + '|' + h + '|' + d + '|' + (r || 0.04); let g = RBOX6.get(k); if (!g) { RBOX6.set(k, g = new RoundedBoxGeometry(w, h, d, 3, r || 0.04)); weld6(g); } return new THREE.BufferGeometry().copy(g); };
const nero6 = () => M.nero6 || (M.nero6 = new THREE.MeshStandardMaterial({ map: marblePro5('nero', 1), roughness: 0.18 }));
// raised walnut panels in gold beads across a plain front, w by h, centred at x, y and standing on the face at zf
function panels6(g, w, h, x, y, zf, n, back) {
  if (lite) return; const { gold } = mats6(), bw = w / (n || Math.max(1, Math.round(w / 0.75)));
  for (let i = 0; i < Math.round(w / bw); i++) { const px = x - w / 2 + (i + 0.5) * bw; for (const [d, t, r, m] of [[0.07, 0.03, 0.014, gold], [0.1, 0.045, 0.02, M.wood], [0.24, 0.07, 0.032, M.wood]]) P6(g, rbox6(bw - d, h - d + 0.05, t, r), m, px, y, zf + t * (back ? -0.2 : 0.2)); }
}
// the same panels on all four sides of a free-standing block
function around6(g, w, h, d, x, y, z) {
  if (lite) return; for (let i = 0; i < 4; i++) { const s = new THREE.Group(), side = i % 2; s.position.set(x, y, z); s.rotation.y = i * Math.PI / 2; g.add(s); panels6(s, (side ? d : w) - 0.14, h - 0.2, 0, 0, (side ? w : d) / 2); }
}
// a velvet rope hanging between two points, with brass hooks at both ends
function rope6(g, a, b, sag) {
  const L = []; for (let i = 0; i <= 12; i++) { const u = i / 12; L.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - (sag || 0.2) * (1 - (2 * u - 1) ** 2), a[2] + (b[2] - a[2]) * u)); }
  P6(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 24, 0.03, lite ? 6 : 12), M.rope6 || (M.rope6 = new THREE.MeshPhysicalMaterial({ color: 0x7a0f1c, roughness: 0.75, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(0xff7a86) })), 0, 0, 0);
  for (const p of [a, b]) P6(g, new THREE.SphereGeometry(0.042, 14, 10), mats6().gold, ...p);
}
// a turned brass rope post, 1.1 tall
function post6(g, x, z, y) { P6(g, M.post6g || (M.post6g = turned6([[0.19, 0], [0.19, 0.03], [0.15, 0.055], [0.07, 0.085], [0.034, 0.13], [0.03, 0.85], [0.055, 0.88], [0.055, 0.92], [0.03, 0.95], [0.045, 0.98], [0.075, 1.03], [0.05, 1.09], [0, 1.11]], null, true, 28).geometry), mats6().gold, x, y || 0, z); }
// a marble counter you stand at: the chip tray sits on its front edge
function counter6(g, w, z0) {
  const { ivory, gold } = mats6(), d = 1.5 - z0, zc = (1.5 + z0) / 2;
  if (!lite) {   // stone body on a shadowed plinth, raised walnut panels in gold beads, turned corner columns, a rounded slab on top and a brass foot rail
    const { light } = mats6(), zf = zc + (d - 0.16) / 2, bays = Math.max(2, Math.round(w / 0.75)), bw = (w - 0.3) / bays, sd = d - 0.16, col = M.cnt6 || (M.cnt6 = turned6([[0.1, 0], [0.1, 0.05], [0.082, 0.08], [0.09, 0.11], [0.066, 0.15], [0.06, 0.2], [0.064, 0.55], [0.056, 0.84], [0.062, 0.88], [0.085, 0.92], [0.075, 0.95], [0.1, 0.99], [0.1, 1.04], [0, 1.04]], null, true, 28).geometry);
    P6(g, rbox6(w - 0.12, 0.14, sd - 0.12, 0.02), nero6(), 0, 0.07, zc); P6(g, rbox6(w, 1.02, sd, 0.05), ivory, 0, 0.64, zc);
    for (let i = 0; i < bays; i++) { const x = (i - (bays - 1) / 2) * bw; P6(g, rbox6(bw - 0.07, 0.8, 0.03, 0.014), gold, x, 0.64, zf + 0.006); P6(g, rbox6(bw - 0.1, 0.77, 0.045, 0.02), M.wood, x, 0.64, zf + 0.008); P6(g, rbox6(bw - 0.24, 0.62, 0.06, 0.028), M.wood, x, 0.64, zf + 0.016); }
    if (sd > 0.5) for (const sx of [-1, 1]) { P6(g, rbox6(0.03, 0.8, sd - 0.26, 0.014), gold, sx * (w / 2 + 0.006), 0.64, zc); P6(g, rbox6(0.045, 0.77, sd - 0.29, 0.02), M.wood, sx * (w / 2 + 0.008), 0.64, zc); P6(g, rbox6(0.06, 0.62, sd - 0.43, 0.028), M.wood, sx * (w / 2 + 0.016), 0.64, zc); }
    for (const sx of [-1, 1]) P6(g, col, gold, sx * (w / 2 - 0.03), 0.13, zf - 0.02);
    P6(g, rbox6(w + 0.16, 0.1, d + 0.02, 0.048), nero6(), 0, 1.2, zc); P6(g, rbox6(w + 0.06, 0.035, d - 0.08, 0.015), gold, 0, 1.14, zc); P6(g, new THREE.BoxGeometry(w - 0.1, 0.012, 0.02), light, 0, 1.115, zf + 0.03);
    P6(g, new THREE.CapsuleGeometry(0.022, w - 0.2, 6, 14), gold, 0, 0.2, zf + 0.13, { rz: Math.PI / 2 }); for (const sx of [-1, 1]) P6(g, new THREE.CapsuleGeometry(0.014, 0.1, 4, 10), gold, sx * (w / 2 - 0.35), 0.2, zf + 0.065, { rx: Math.PI / 2 });
    return;
  }
  P6(g, rbox6(w, 1.12, d - 0.16, 0.1), ivory, 0, 0.6, zc); P6(g, rbox6(w + 0.14, 0.09, d, 0.04), nero6(), 0, 1.2, zc);
  for (const y of [0.1, 1.1]) P6(g, new THREE.BoxGeometry(w + 0.04, 0.05, d - 0.1), gold, 0, y, zc);
  const n = Math.round(w / 0.6); for (let i = 0; i <= n; i++) P6(g, new THREE.BoxGeometry(0.05, 0.94, 0.04), gold, (i / n - 0.5) * (w - 0.24), 0.6, 1.43);
}
// raised gold letters over a piece, lit from behind
// pieces whose name stands in the open get a dark gold-rimmed board behind it, or the gold letters melt into the cream walls
const TB6 = new Set(['AIR HOCKEY', 'HOOPS', 'TARGET SHOOTOUT', 'FIREWORKS', 'THE ROOFTOP', 'LIAR\u2019S DICE', 'MOLE MANIA', 'THE CARD ROOM', 'STOP THE LIGHT', 'MINES', 'TOWER CLIMB', 'KENO', 'SCRATCH-OFFS', 'DICE', 'RING ROLL', 'CHIP TOWER', 'CHIP SHUFFLE']);
function titleBack6(g, txt, w, x, y, z, sub) {
  const c = document.createElement('canvas').getContext('2d'); let fs = 150, tw; do { c.font = '700 ' + fs + 'px Cinzel, Georgia'; tw = c.measureText(txt).width; fs -= 4; } while (tw > 964); if (sub) { c.font = '700 40px Inter, Arial'; tw = Math.max(tw, Math.min(984, c.measureText(sub).width)); }
  const u = w / 1024, bw = tw * u + 0.34, top = 128 - (sub ? 100 : 128) + fs * 0.42, bot = sub ? -112 : -fs * 0.42, bh = (top - bot) * u + 0.2, by = y + (top + bot) / 2 * u, { gold } = mats6();
  P6(g, rbox6(bw + 0.09, bh + 0.09, 0.07, 0.03), gold, x, by, z - 0.11); P6(g, rbox6(bw, bh, 0.07, 0.03), TB6.m || (TB6.m = new THREE.MeshStandardMaterial({ color: 0x0d1a38, roughness: 0.35, metalness: 0.1 })), x, by, z - 0.085);
}
function title6(g, txt, w, x, y, z, sub) {
  if (TB6.has(txt)) titleBack6(g, txt, w, x, y, z, sub);
  if (!lite) {   // real letters: a solid gold body built up in thin slices, a polished lit face on the front, held off the piece
    const W = 1024, H = 256, draw = f => canvasTex(W, H, c => { c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; let fs = 150; c.font = '700 ' + fs + 'px Cinzel, Georgia'; while (c.measureText(txt).width > W - 60) { fs -= 4; c.font = '700 ' + fs + 'px Cinzel, Georgia'; } f(c, W / 2, sub ? 100 : 128, fs); });
    const body = draw((c, X, Y) => { c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 7; c.strokeText(txt, X, Y); c.fillText(txt, X, Y); }), face = draw((c, X, Y, fs) => { const gr = c.createLinearGradient(0, Y - fs * 0.42, 0, Y + fs * 0.42); gr.addColorStop(0, '#fff6d6'); gr.addColorStop(0.48, '#ffd876'); gr.addColorStop(0.52, '#eeb443'); gr.addColorStop(1, '#ffdf94'); c.fillStyle = gr; c.fillText(txt, X, Y); });
    for (const t of [body, face]) { t.anisotropy = 8; t.generateMipmaps = true; }
    const dp = Math.min(0.14, w * 0.03), n = 9, L = new THREE.InstancedMesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshStandardMaterial({ map: body, color: 0xb8852f, metalness: 1, roughness: 0.3, alphaTest: 0.5, side: THREE.DoubleSide }), n), M0 = new THREE.Matrix4(); for (let i = 0; i < n; i++) L.setMatrixAt(i, M0.makeTranslation(0, 0, (i / (n - 1)) * dp)); L.position.set(x, y, z); g.add(L); seen6(L, 14 + w * 7);
    const F = P6(g, new THREE.PlaneGeometry(w, w / 4), new THREE.MeshStandardMaterial({ map: face, emissiveMap: face, emissive: 0xffffff, emissiveIntensity: 0.75, metalness: 0.3, roughness: 0.25, alphaTest: 0.45 }), x, y, z + dp + 0.004);
    if (sub) seen6(P6(g, new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: canvasTex(W, H, c => { c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff3d6'; c.font = '700 40px Inter, Arial'; c.fillText(sub, W / 2, 212, W - 40); }), transparent: true, toneMapped: false, depthWrite: false }), x, y, z + 0.02), 8 + w * 5);
    return F;
  }
  const t = canvasTex(1024, 256, (c, W, H) => { c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; const gr = c.createLinearGradient(0, 30, 0, 170); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(0.5, '#f0c35a'); gr.addColorStop(1, '#b67f22');
    c.shadowColor = '#ffb43a'; c.shadowBlur = 24; c.fillStyle = gr; let fs = 150; c.font = '700 ' + fs + 'px Cinzel, Georgia'; while (c.measureText(txt).width > W - 60) { fs -= 4; c.font = '700 ' + fs + 'px Cinzel, Georgia'; } c.fillText(txt, W / 2, sub ? 100 : 128); if (sub) { c.shadowBlur = 0; c.fillStyle = '#fff3d6'; c.font = '700 40px Inter, Arial'; c.fillText(sub, W / 2, 212, W - 40); } });
  return P6(g, new THREE.PlaneGeometry(w, w / 4), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }), x, y, z);
}
// numbered things drawn as one batch: each instance shows its own cell of a shared picture
function numbered6(geo, n, cols, rows, draw, mat, size, cull) {
  const S = size || 96, tex = canvasTex(cols * S, rows * S, c => { for (let i = 0; i < n; i++) { c.save(); c.translate((i % cols) * S, Math.floor(i / cols) * S); c.beginPath(); c.rect(0, 0, S, S); c.clip(); draw(c, i + 1, S); c.restore(); } });
  const m = Object.assign(mat, { map: tex }), off = new Float32Array(n * 2); for (let i = 0; i < n; i++) { off[i * 2] = (i % cols) / cols; off[i * 2 + 1] = 1 - (Math.floor(i / cols) + 1) / rows; }
  m.onBeforeCompile = s => { s.uniforms.uPool = POOL6.map; s.uniforms.uPoolK = POOL6.k; night6(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aOff;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = uv * vec2(' + (1 / cols).toFixed(6) + ', ' + (1 / rows).toFixed(6) + ') + aOff;'); };
  m.customProgramCacheKey = () => 'num6_' + cols + 'x' + rows;
  geo.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 2)); const im = new THREE.InstancedMesh(geo, m, n); im.userData.dyn = true; im.frustumCulled = !!cull; const w = new THREE.Color(1, 1, 1); for (let i = 0; i < n; i++) im.setColorAt(i, w); return im;
}
// a chip you can read from across the room: striped edge, inlaid face
const chipM6 = {};
function bigChip6(col) {
  if (chipM6[col]) return chipM6[col];
  const face = canvasTex(256, 256, (c, w) => { const r = w / 2; c.fillStyle = col; c.beginPath(); c.arc(r, r, r, 0, 7); c.fill(); c.fillStyle = '#f6efe0'; for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(r, r); c.arc(r, r, r, k * Math.PI / 4 - 0.16, k * Math.PI / 4 + 0.16); c.fill(); } c.fillStyle = col; c.beginPath(); c.arc(r, r, r * 0.76, 0, 7); c.fill(); c.strokeStyle = '#e9bd55'; c.lineWidth = 6; c.beginPath(); c.arc(r, r, r * 0.66, 0, 7); c.stroke(); c.fillStyle = '#fbf3dd'; c.font = '700 ' + r * 0.5 + 'px Cinzel, Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FELT', r, r + 4); });
  // face and edge share one picture, so a chip is one draw and not three: the face on the left, the edge as a strip under it
  const t = canvasTex(512, 320, (c, W) => { c.fillStyle = col; c.fillRect(0, 0, W, 320); c.drawImage(face.image, 0, 0); c.fillStyle = '#f6efe0'; for (let k = 0; k <= 8; k++) c.fillRect(k * 64 - 13, 264, 26, 56); }); t.anisotropy = 8;
  return (chipM6[col] = lite ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.42 }) : new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.25 }));
}
// 1 m across, 1 m thick, scaled to size: rounded rims, a shallow dish in both faces
function chipG6() {
  if (M.chipG6) return M.chipG6; const P = [[0, -0.46], [0.36, -0.46], [0.375, -0.5], [0.478, -0.5], [0.494, -0.44], [0.5, -0.34], [0.5, 0.34], [0.494, 0.44], [0.478, 0.5], [0.375, 0.5], [0.36, 0.46], [0, 0.46]], g = new THREE.LatheGeometry(P.map(p => new THREE.Vector2(p[0], p[1])), 48), p = g.attributes.position, uv = g.attributes.uv, n = P.length;
  for (let i = 0; i < p.count; i++) { const q = i % n; if (q >= 4 && q <= 7) uv.setXY(i, Math.floor(i / n) / 48, q < 6 ? 0.03 : 0.15); else uv.setXY(i, 0.25 + p.getX(i) * 0.5, 0.6 + p.getZ(i) * 0.8 * (p.getY(i) > 0 ? -1 : 1)); }
  return (M.chipG6 = g);
}

/* ---------------- Plinko: the peg wall ---------------- */
function plinko6(L) {
  const g = ngGroup(L), { ivory, gold, light } = mats6(), Z = -3.4, TOP = 7.15, H = 5.35, W = 5.2;
  counter6(g, 2.4, 0.3); title6(g, 'PLINKO', 4.6, 0, 8.35, Z + 0.5);
  // the back of the wall is the pool corner (src/pool6.js): a green mural, a rack of cues and a ball shelf
  { const B = Z - 0.47, w = W + 0.5; P6(g, rbox6(w + 0.16, 5.1, 0.05, 0.02), gold, 0, 3.15, B); P6(g, new THREE.PlaneGeometry(w, 4.94), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 888, (c, k, h) => { const q = c.createRadialGradient(k / 2, h * 0.4, 40, k / 2, h / 2, h * 0.85); q.addColorStop(0, '#1b7a50'); q.addColorStop(1, '#07301f'); c.fillStyle = q; c.fillRect(0, 0, k, h); c.strokeStyle = '#e4c069'; c.lineWidth = 8; c.strokeRect(34, 34, k - 68, h - 68);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#f3dc9c'; c.font = '700 104px "Cormorant Garamond", Georgia, serif'; c.fillText('The Pool Corner', k / 2, 130); c.font = '600 38px Inter, Arial'; c.fillStyle = '#d9efe2'; c.fillText('You against the robot', k / 2, 208);
      c.save(); c.beginPath(); c.arc(k / 2, 400, 128, 0, 7); const b = c.createRadialGradient(k / 2 - 44, 352, 8, k / 2, 400, 132); b.addColorStop(0, '#5a5e68'); b.addColorStop(0.35, '#1b1d23'); b.addColorStop(1, '#050608'); c.fillStyle = b; c.fill(); c.restore(); c.fillStyle = '#fff'; c.beginPath(); c.arc(k / 2, 392, 56, 0, 7); c.fill(); c.fillStyle = '#111'; c.font = '900 84px Inter, Arial'; c.fillText('8', k / 2, 398); }), toneMapped: false }), 0, 3.15, B - 0.03, { ry: Math.PI });
    P6(g, rbox6(4.6, 0.14, 0.2, 0.03), M.wood, 0, 1.0, B - 0.13); P6(g, rbox6(4.6, 0.12, 0.12, 0.03), M.wood, 0, 2.05, B - 0.1); const wd = new THREE.MeshStandardMaterial({ color: 0xd9a866, roughness: 0.35 }), dk = new THREE.MeshStandardMaterial({ color: 0x3a1410, roughness: 0.3 });
    for (let i = 0; i < 8; i++) { const x = (i < 4 ? -2.0 : 0.86) + (i % 4) * 0.38; P6(g, new THREE.CylinderGeometry(0.014, 0.026, 1.1, 12), wd, x, 2.2, B - 0.16); P6(g, new THREE.CylinderGeometry(0.026, 0.034, 0.62, 12), dk, x, 1.36, B - 0.16); P6(g, new THREE.CylinderGeometry(0.0145, 0.0145, 0.03, 10), M.pearl || wd, x, 2.76, B - 0.16); }
    ['#f2c12e', '#1d4fd8', '#d3202f', '#5b2a86', '#111318'].forEach((col, i) => P6(g, new THREE.SphereGeometry(0.085, 20, 14), new THREE.MeshStandardMaterial({ color: col, roughness: 0.12 }), (i - 2) * 0.19, 1.155, B - 0.14)); }
  P6(g, rbox6(W + 0.9, 7.5, 0.4, 0.12), ivory, 0, 4.2, Z - 0.25); P6(g, new THREE.PlaneGeometry(W + 0.1, 6.5), new THREE.MeshStandardMaterial({ map: canvasTex(512, 640, (c, w, h) => { const q = c.createRadialGradient(w / 2, h * 0.4, 30, w / 2, h / 2, h * 0.7); q.addColorStop(0, '#b81e4c'); q.addColorStop(1, '#5c0f2c'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.globalAlpha = 0.16; c.strokeStyle = '#f0c35a'; c.lineWidth = 2; for (let i = -10; i < 20; i++) { c.beginPath(); c.moveTo(i * 52, 0); c.lineTo(i * 52 + h, h); c.stroke(); c.beginPath(); c.moveTo(i * 52, h); c.lineTo(i * 52 + h, 0); c.stroke(); } }), roughness: 0.8 }), 0, 4.45, Z - 0.03);
  for (const s of [-1, 1]) { P6(g, new THREE.CylinderGeometry(0.13, 0.13, 7.4, 24), gold, s * (W / 2 + 0.24), 4.2, Z + 0.1); P6(g, new THREE.SphereGeometry(0.26, 24, 16), light, s * (W / 2 + 0.24), 8.05, Z + 0.1); }
  P6(g, rbox6(W + 0.9, 0.3, 0.7, 0.06), gold, 0, 7.85, Z); P6(g, rbox6(W + 1.4, 0.5, 1.2, 0.08), nero6(), 0, 0.25, Z);
  P6(g, new THREE.PlaneGeometry(W + 0.2, 6.6), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.06, depthWrite: false }), 0, 4.45, Z + 0.36);
  const wall = new THREE.Group(); wall.userData.dyn = true; g.add(wall); let sig = '', geo = null, pegs = null, buckets = null;
  const colHex = window.plColors || (() => '#f4c74a');
  function build(rows, risk) {
    const GM = window.FELT_GAMES; if (sig === rows + risk) return; sig = rows + risk; wall.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material && q.material.map && q.userData.own) { q.material.map.dispose(); q.material.dispose(); } }); wall.clear();
    const mult = GM.PLINKO.M[rows][risk], gap = H / (rows + 1.4), sx = Math.min(W * 0.97 / (rows + 1), gap * 1.25), r = Math.min(0.17, sx * 0.4), mm = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
    geo = { rows, gap, sx, r, pt: (row, k) => [(k - row / 2) * sx, TOP - row * gap] };
    let n = 0; for (let i = 2; i < rows + 2; i++) n += i + 1; pegs = new THREE.InstancedMesh(new THREE.CylinderGeometry(sx * 0.085, sx * 0.1, 0.3, 14), gold, n); pegs.userData.dyn = true; n = 0;
    for (let i = 2; i < rows + 2; i++) for (let k = 0; k <= i; k++) { const p = geo.pt(i, k); pegs.setMatrixAt(n++, mm.compose(new THREE.Vector3(p[0], p[1] + 2 * gap - gap * 0.22 - r, Z + 0.12), q, new THREE.Vector3(1, 1, 1))); } pegs.count = n; pegs.frustumCulled = false; wall.add(pegs);
    // the buckets: real trays the chips fall into, each with its pay on the front
    const by = 1.52, y0 = 1.22, bw = sx * 0.94; buckets = []; const div = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 0.62, 0.34), gold, rows + 2); div.frustumCulled = false; for (let i = 0; i <= rows + 1; i++) div.setMatrixAt(i, mm.makeTranslation((i - (rows + 1) / 2) * sx, by + 0.06, Z + 0.16)); wall.add(div);
    mult.forEach((m, i) => { const b = new THREE.Mesh(rbox6(bw, 0.44, 0.16, 0.03), new THREE.MeshStandardMaterial({ color: colHex(m), emissive: colHex(m), emissiveIntensity: 0.35, roughness: 0.4 })), t = canvasTex(192, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#1a0d06'; c.textAlign = 'center'; c.textBaseline = 'middle'; const s = (m >= 1000 ? m / 1000 + 'K' : m) + '\u00d7'; c.font = '900 ' + (s.length > 4 ? 62 : 78) + 'px Inter, Arial'; c.fillText(s, w / 2, h / 2 + 4, w - 8); });
      const f = new THREE.Mesh(new THREE.PlaneGeometry(bw * 0.96, Math.min(0.42, bw * 0.66)), new THREE.MeshBasicMaterial({ map: t, transparent: true })); f.userData.own = true; f.position.z = 0.085; b.add(f); b.position.set((i - rows / 2) * sx, y0 + 0.2, Z + 0.32); b.userData.y = b.position.y; wall.add(b); buckets.push(b); });
    shadowDirty = 1; needs = true;
  }
  const pool = [], chipOf = i => { if (!pool[i]) { const m = new THREE.Mesh(chipG6(), bigChip6('#d9a22e')); m.userData.dyn = true; m.rotation.order = 'ZXY'; g.add(m); pool[i] = m; } return pool[i]; }, pops = [];
  build(12, 'medium');
  let demo = null;
  anim.push(t => {
    const S = G6S.plinko; if (!S && (lite || !nearCam6(g, 60))) return; if (S) build(S.rows, S.risk);
    let list = S ? S.balls : null; if (!S) { if (!demo || t > demo.t0 + demo.dur + 900) demo = { path: Array.from({ length: geo.rows }, () => Math.random() < 0.5 ? 0 : 1), t0: t, dur: 3200, lastI: -1 }; list = [demo]; }
    let k = 0; for (const b of list) { let u = (t - b.t0) / b.dur; if (u < 0) continue; const n = b.path.length; if (n !== geo.rows) continue; u = Math.min(1, u); const f = u * (n + 1), i = Math.min(n, Math.floor(f)), e = f - i; let pos = 0; for (let j = 0; j < Math.min(i, n); j++) pos += b.path[j];
      const a = geo.pt(i, pos), z = i < n ? geo.pt(i + 1, pos + b.path[i]) : [a[0], 1.72], m = chipOf(k++), y = i < n ? a[1] + (z[1] - a[1]) * e * e + Math.sin(e * Math.PI) * geo.gap * 0.34 : a[1] + (z[1] - a[1]) * Math.min(1, e * e * 1.3);
      m.visible = true; m.scale.set(geo.r * 2, 0.07, geo.r * 2); m.position.set(a[0] + (z[0] - a[0]) * e, y, Z + 0.17); m.rotation.set(Math.PI / 2, -(f + pos) * 1.3, 0); if (u >= 1 && !b.popped) { b.popped = 1; pops.push({ b: buckets[pos], t }); } needs = true; }
    for (; k < pool.length; k++) pool[k].visible = false;
    for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i], u = (t - p.t) / 700; if (u >= 1) { p.b.position.y = p.b.userData.y; p.b.material.emissiveIntensity = 0.35; pops.splice(i, 1); } else { p.b.position.y = p.b.userData.y - Math.sin(u * Math.PI) * 0.12; p.b.material.emissiveIntensity = 0.35 + Math.sin(u * Math.PI) * 1.3; } needs = true; }
  });
  g.userData.seats = []; solids.push({ x: L.x - 3.3, z: L.z, rx: 1.0, rz: 3.4, lvl: 0 }); return g;
}
const nc6 = new THREE.Vector3(), nearCam6 = (g, d) => { nc6.setFromMatrixPosition(g.userData.P); return nc6.distanceTo(cam.position) < d; };

/* ---------------- Keno: the globe ---------------- */
function keno6(L) {
  const g = ngGroup(L), { ivory, gold, light } = mats6(), { glass } = mat5(), CY = 3.75, CZ = -1.75, R6k = 0.95;
  counter6(g, 2.6, -0.2); P6(g, rbox6(3.2, 1.9, 1.5, 0.1), ivory, 0, 0.95, -1.4); P6(g, rbox6(3.34, 0.1, 1.64, 0.04), nero6(), 0, 1.94, -1.4); around6(g, 3.2, 1.9, 1.5, 0, 0.95, -1.4); title6(g, 'KENO', 2.4, 0, 5.1, CZ, 'PICK 1 TO 10 \u00b7 20 OF 80 ARE DRAWN');
  const globe = P6(g, new THREE.SphereGeometry(R6k, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), 0, CY, CZ); globe.renderOrder = 2;
  for (const s of [-1, 1]) { P6(g, new THREE.TorusGeometry(R6k + 0.02, 0.03, 10, 64), gold, 0, CY, CZ, { ry: s * Math.PI / 4 }); P6(g, new THREE.CylinderGeometry(0.07, 0.1, 1.9, 16), gold, s * 1.12, 2.8, CZ); P6(g, new THREE.SphereGeometry(0.12, 16, 12), light, s * 1.12, 3.82, CZ); }
  P6(g, new THREE.CylinderGeometry(0.34, 0.5, 0.9, 32), gold, 0, 2.4, CZ);
  // the board of 80 tiles, tilted up to you
  const bd = new THREE.Group(); bd.position.set(0, 1.8, -0.06); bd.rotation.x = 0.9; g.add(bd); P6(bd, rbox6(2.02, 0.1, 1.46, 0.04), M.wood, 0, -0.06, 0); P6(bd, rbox6(2.1, 0.05, 1.54, 0.02), gold, 0, -0.1, 0);
  const tileG = new THREE.BoxGeometry(0.18, 0.07, 0.155); const uv = tileG.attributes.uv; for (let i = 0; i < 24; i++) if (Math.floor(i / 4) !== 2) uv.setXY(i, 0.04, 0.04);
  const tiles = numbered6(tileG, 80, 10, 8, (c, n, S) => { c.fillStyle = '#fff'; c.fillRect(0, 0, S, S); c.fillStyle = '#1b1208'; c.font = '800 ' + S * 0.5 + 'px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, S / 2, S / 2 + 3); }, new THREE.MeshStandardMaterial({ roughness: 0.45 })); bd.add(tiles);
  const balls = numbered6(new THREE.SphereGeometry(0.085, 20, 14), 80, 10, 8, (c, n, S) => { c.fillStyle = '#fff'; c.fillRect(0, 0, S, S); for (const u of [0.25, 0.75]) { c.save(); c.translate(S * u, S / 2); c.scale(0.5, 1); c.fillStyle = '#1b1208'; c.font = '900 ' + S * 0.42 + 'px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, 2); c.restore(); } }, new THREE.MeshStandardMaterial({ roughness: 0.25 })); g.add(balls);
  const cB = [0xf4efe6, 0xffd24a, 0xf07a8a, 0x7ec8f0].map(c => new THREE.Color(c)), GREEN = new THREE.Color(0x45e08a), GOLD = new THREE.Color(0xffc93d), CREAM = new THREE.Color(0xf4ead2), BLUE = new THREE.Color(0x8fb8f0);
  for (let i = 0; i < 80; i++) balls.setColorAt(i, cB[i % 4]);
  // the rack the drawn balls run out onto
  for (const r of [0, 1]) P6(g, rbox6(2.24, 0.05, 0.2, 0.02), gold, 0, 2.36 + r * 0.2, -0.86 - r * 0.14);
  const dm = new THREE.Object3D(), lift = new Float32Array(80), ph = Array.from({ length: 80 }, (_, i) => [i * 2.399, i * 1.17, i * 0.73, 0.5 + 0.38 * ((i * 37) % 80) / 80]), at = new Map(); let sig = null, spin = 0, last = 0, still = 0;
  const pose = (t, dt) => {
    const S = G6S.keno, drawn = S && S.res ? S.res.balls.slice(0, S.shown) : [], fast = S && S.res && S.shown < 20; spin += dt * (fast ? 3.4 : 0.55);
    const s2 = S ? S.picks.join() + '|' + drawn.length : ''; let moving = false;
    for (let i = 0; i < 80; i++) { const p = S && S.picks.includes(i + 1), b = drawn.includes(i + 1), want = p ? 0.05 : 0; if (Math.abs(lift[i] - want) > 0.001) { lift[i] += (want - lift[i]) * Math.min(1, dt * 14); moving = true; }
      if (moving || sig !== s2) { dm.position.set(((i % 10) - 4.5) * 0.196, lift[i], (Math.floor(i / 10) - 3.5) * 0.174); dm.rotation.set(0, 0, 0); dm.updateMatrix(); tiles.setMatrixAt(i, dm.matrix); }
      if (sig !== s2) { tiles.setColorAt(i, p && b ? GREEN : p ? GOLD : b ? BLUE : CREAM); balls.setColorAt(i, b && p ? GREEN : cB[i % 4]); } }
    if (sig !== s2) { sig = s2; tiles.instanceColor.needsUpdate = balls.instanceColor.needsUpdate = true; moving = true; } if (moving) tiles.instanceMatrix.needsUpdate = true;
    for (const k of at.keys()) if (!drawn.includes(k)) at.delete(k);
    for (let i = 0; i < 80; i++) { const k = drawn.indexOf(i + 1), q = ph[i], sp = spin * (0.7 + (i % 7) * 0.09), r = (R6k - 0.12) * q[3] * 1.12, low = fast ? 0 : 0.34; let x = Math.sin(sp + q[0]) * Math.cos(sp * 0.6 + q[1]) * r, y = CY - low * r + Math.sin(sp * 1.3 + q[2]) * r * (1 - low * 1.2), z = CZ + Math.cos(sp + q[0]) * Math.cos(sp * 0.6 + q[1]) * r;
      dm.rotation.set(sp * 1.3 + q[0], sp + q[1], 0);
      if (k >= 0) { if (!at.has(i + 1)) at.set(i + 1, t); const u = Math.min(1, (t - at.get(i + 1)) / 520), e = 1 - (1 - u) ** 2, row = Math.floor(k / 10), tx = ((k % 10) - 4.5) * 0.215, ty = 2.46 + (1 - row) * 0.2, tz = -0.86 - (1 - row) * 0.14; x += (tx - x) * e; y += (ty - y) * e + Math.sin(u * Math.PI) * 0.3; z += (tz - z) * e; dm.rotation.set((1 - u) * 9 - 0.3, -Math.PI, 0); }
      dm.position.set(x, y, z); dm.updateMatrix(); balls.setMatrixAt(i, dm.matrix); }
    balls.instanceMatrix.needsUpdate = true;
  };
  pose(0, 0.02); anim.push(t => { const on = !!G6S.keno; if (!on && (t < still || !nearCam6(g, 45))) return; still = t + (lite ? 100 : 40); pose(t, Math.min(0.06, (t - last) / 1000)); last = t; needs = true; });
  g.userData.piece = { hit(ray) { const h = ray.intersectObject(tiles, false)[0]; return h ? '[data-ngk="' + (h.instanceId + 1) + '"]' : null; } };
  g.userData.seats = []; tiles.computeBoundingSphere(); return g;
}

/* ---------------- the card tables: Hi-Lo and Draw Poker ---------------- */
function cardTable6(L) {
  const g = ngGroup(L), hl = L.game === 'hilo'; cpDealerTable(g, L.game, hl ? 0x14533c : 0x1d2f63, hl ? 'HI-LO' : 'DRAW POKER');
  if (!hl) g.userData.piece = { hit(ray, p) { if (!p || !G6S.vpoker || G6S.vpoker.phase !== 'draw') return null; for (let i = 0; i < 5; i++) if (Math.abs(p.x - (i - 2) * 0.29) < 0.14 && Math.abs(p.z - (G6S.vpoker.hold[i] ? 0.66 : 0.56)) < 0.21) return '[data-ngh="' + i + '"]'; return null; } };
  return g;
}

/* ---------------- Scratch-offs: the ticket counter ---------------- */
function scratch6(L) {
  const g = ngGroup(L), { ivory, gold, light } = mats6(), TI = { lucky: ['#a8202a', 'LUCKY SEVENS', '25K'], gold: ['#b8862a', 'GOLD RUSH', '250K'], diamond: ['#2d5fb8', 'DIAMOND', '5M'] }, SHOWN = {};
  for (const id in TI) SHOWN[id] = { id, show: true, cells: [] };   // the ticket you picked lies there, foil on, before you buy it
  counter6(g, 2.8, -0.55); P6(g, rbox6(3.4, 3.5, 0.5, 0.08), ivory, 0, 1.75, -1.7); P6(g, rbox6(3.5, 0.12, 0.62, 0.03), gold, 0, 3.5, -1.7); panels6(g, 3.14, 3.2, 0, 1.75, -1.45, 3); panels6(g, 3.14, 3.2, 0, 1.75, -1.95, 3, true); title6(g, 'SCRATCH-OFFS', 3.0, 0, 3.95, -1.6);
  // three big rolls of tickets, slowly turning, each paying out a strip
  const rolls = Object.keys(TI).map((id, i) => { const x = (i - 1) * 1.02, tex = canvasTex(256, 512, (c, w, h) => { c.fillStyle = TI[id][0]; c.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { c.strokeStyle = '#ffe7a8'; c.lineWidth = 6; c.strokeRect(10, k * 128 + 10, w - 20, 108); c.fillStyle = '#ffe7a8'; c.font = '700 34px Cinzel, Georgia'; c.textAlign = 'center'; c.fillText(TI[id][1], w / 2, k * 128 + 54, w - 40); c.fillStyle = '#d7dbe2'; c.fillRect(40, k * 128 + 70, w - 80, 34); c.setLineDash([6, 6]); c.strokeStyle = '#fff8'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, k * 128); c.lineTo(w, k * 128); c.stroke(); c.setLineDash([]); } });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), rt = tex.clone(); rt.rotation = Math.PI / 2; const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.7, 40), [new THREE.MeshStandardMaterial({ map: rt, roughness: 0.4 }), ivory, ivory]); roll.rotation.z = Math.PI / 2; const h = new THREE.Group(); h.position.set(x, 2.7, -1.2); h.userData.dyn = true; h.add(roll); g.add(h);
    P6(g, new THREE.PlaneGeometry(0.7, 1.0), m, x, 2.2, -0.835); P6(g, new THREE.CylinderGeometry(0.05, 0.05, 0.94, 12), gold, x, 2.7, -1.2, { rz: Math.PI / 2 }); return h; });
  P6(g, new THREE.BoxGeometry(3.2, 0.05, 0.05), light, 0, 3.4, -1.42);
  // the ticket in front of you: paper, nine prizes, and a foil patch over each one that really comes off
  const tk = new THREE.Group(); tk.userData.dyn = true; tk.visible = false; g.add(tk); const TW = 1.24, TH = 0.94, pcv = document.createElement('canvas'); pcv.width = 992; pcv.height = 752; const pc = pcv.getContext('2d'), ptex = new THREE.CanvasTexture(pcv); ptex.colorSpace = THREE.SRGBColorSpace; ptex.anisotropy = 8;
  const edge = new THREE.MeshStandardMaterial({ color: 0xf4ead2 }), paper = new THREE.Mesh(new THREE.BoxGeometry(TW, 0.012, TH), [edge, edge, new THREE.MeshStandardMaterial({ map: ptex, color: 0xd8d4cc, roughness: 0.7 }), edge, edge, edge]); tk.add(paper);
  const CW = 0.36, CH = 0.2, cell = i => [((i % 3) - 1) * 0.385, -0.13 + Math.floor(i / 3) * 0.225], foils = [];
  for (let i = 0; i < 9; i++) { const cv = document.createElement('canvas'); cv.width = 180; cv.height = 100; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshStandardMaterial({ map: tex, transparent: true, color: 0xa4a8b0, metalness: 0.25, roughness: 0.45 })), [x, z] = cell(i); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.008, z); tk.add(m); foils.push({ m, cv, c: cv.getContext('2d'), tex, gone: false }); }
  let was = null; const flakes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.022, 0.014), new THREE.MeshStandardMaterial({ color: 0xd5dae2, metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide }), 90); flakes.userData.dyn = true; flakes.frustumCulled = false; flakes.count = 0; tk.add(flakes); const fl = [];
  const K = v => v >= 1e6 ? v / 1e6 + 'M' : v >= 1000 ? v / 1000 + 'K' : String(v);
  let cur = null, done = false, t0 = 0; const print = (S, t) => { const [col, name, top] = TI[t.id || S.id] || TI.lucky; pc.fillStyle = '#fbf3df'; pc.fillRect(0, 0, 992, 752); pc.fillStyle = col; pc.fillRect(16, 16, 960, 200); pc.strokeStyle = '#e9bd55'; pc.lineWidth = 10; pc.strokeRect(16, 16, 960, 720); pc.fillStyle = '#ffe7a8'; pc.textAlign = 'center'; pc.textBaseline = 'middle'; pc.font = '700 104px Cinzel, Georgia'; pc.fillText(name, 496, 84, 900); pc.font = '700 34px Inter, Arial'; pc.fillStyle = '#fff'; pc.fillText(t.show ? 'TOP PRIZE ' + top + ' CHIPS' : 'MATCH 3 AMOUNTS TO WIN THAT PRIZE', 496, 160);
    for (let i = 0; i < 9; i++) { const [x, z] = cell(i), px = 496 + x * 800, py = 376 + z * 800, win = S.done && t.prize && t.cells[i] === t.prize; pc.fillStyle = win ? '#ffd54a' : '#efe3c6'; pc.fillRect(px - 144, py - 80, 288, 160); if (t.show) continue; if (win) { pc.strokeStyle = '#1c8a4a'; pc.lineWidth = 10; pc.strokeRect(px - 139, py - 75, 278, 150); } pc.fillStyle = '#1b1208'; pc.font = '900 78px Inter, Arial'; pc.fillText(K(t.cells[i]), px, py + 4); } ptex.needsUpdate = true; };
  const cover = f => { const c = f.c, q = c.createLinearGradient(0, 0, 180, 100); q.addColorStop(0, '#b9bec7'); q.addColorStop(0.45, '#eef1f5'); q.addColorStop(0.55, '#c9ced6'); q.addColorStop(1, '#8e949e'); c.globalCompositeOperation = 'source-over'; c.fillStyle = q; c.fillRect(0, 0, 180, 100); c.fillStyle = 'rgba(40,40,60,.35)'; c.font = '700 34px Cinzel, Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FELT', 90, 52); f.gone = false; f.m.visible = true; f.tex.needsUpdate = true; };
  tk.position.set(0, 1.5, 0.02); tk.rotation.x = 0.5; const inv = new THREE.Matrix4(), v = new THREE.Vector3();
  const local = ray => { tk.updateMatrixWorld(); const h = ray.intersectObject(paper, false)[0]; return h ? v.copy(h.point).applyMatrix4(inv.copy(paper.matrixWorld).invert()) : null; };
  g.userData.piece = { press(ray) { const S = G6S.scratch; if (!S || !S.t || S.done || !tk.visible) return false; if (!local(ray)) return false; was = null; this.rub(ray); return true; },
    rub(ray) { const S = G6S.scratch, p = S && S.t && !S.done ? local(ray) : null; if (!p) { was = null; return; } const q = was || p, lo = (a, b) => Math.min(a, b) - 0.05, hi = (a, b) => Math.max(a, b) + 0.05; was = { x: p.x, z: p.z };   // a stripe from where the finger was, so a quick swipe clears too
      for (let i = 0; i < 9; i++) { const f = foils[i], [x, z] = cell(i); if (f.gone || hi(p.x, q.x) < x - CW / 2 || lo(p.x, q.x) > x + CW / 2 || hi(p.z, q.z) < z - CH / 2 || lo(p.z, q.z) > z + CH / 2) continue; const c = f.c; c.globalCompositeOperation = 'destination-out'; c.lineWidth = 48; c.lineCap = 'round'; c.beginPath(); c.moveTo((q.x - x + CW / 2) / CW * 180, (q.z - z + CH / 2) / CH * 100); c.lineTo((p.x - x + CW / 2) / CW * 180 + 0.01, (p.z - z + CH / 2) / CH * 100); c.stroke(); f.tex.needsUpdate = true;
        for (let k = 0; k < 2 && fl.length < 90; k++) fl.push({ x: p.x, y: 0.02, z: p.z, vx: (Math.random() - 0.5) * 0.7, vy: 0.5 + Math.random() * 0.5, vz: 0.2 + Math.random() * 0.5, r: Math.random() * 6 }); f.n = (f.n || 0) + 1;
        if (f.n % 3 === 0) { const d = c.getImageData(0, 0, 180, 100).data; let n = 0, m = 0; for (let q = 3; q < d.length; q += 64) { m++; if (!d[q]) n++; } if (n / m > 0.55) { f.gone = true; f.m.visible = false; if (window.scFoilGone) window.scFoilGone(i); } } } needs = true; } };
  let last = 0; anim.push(t => { const dt = Math.min(0.05, (t - last) / 1000); last = t; const S = G6S.scratch; if (!S && nearCam6(g, 40) && !lite) { rolls.forEach((h, i) => h.rotation.x = t / 5000 + i); needs = true; }
    const tt = S && (S.t || (S.off ? null : SHOWN[S.id])), fin = !!(S && S.t && S.done); if (tt !== cur || fin !== done) { if (tt && tt !== cur) { foils.forEach(f => { f.n = 0; cover(f); }); t0 = t; } cur = tt; done = fin; tk.visible = !!tt; if (tt) { print(S, tt); if (done) foils.forEach(f => f.m.visible = false); else foils.forEach(f => f.m.visible = !f.gone); } needs = true; }
    if (!tt) return; const u = Math.min(1, (t - t0) / 700), e = 1 - (1 - u) ** 3; if (u < 1) { tk.position.set(0, 2.2 - 0.62 * e, -0.75 + 0.75 * e); tk.rotation.x = 1.4 - 0.9 * e; needs = true; }
    if (fl.length || flakes.count) { let n = 0; for (let i = fl.length - 1; i >= 0; i--) { const q = fl[i]; q.vy -= 3 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += dt * 9; if (q.y < -0.25) { fl.splice(i, 1); continue; } dum6.position.set(q.x, q.y, q.z); dum6.rotation.set(q.r, q.r * 0.7, 0); dum6.updateMatrix(); flakes.setMatrixAt(n++, dum6.matrix); } flakes.count = n; flakes.instanceMatrix.needsUpdate = true; needs = true; } });
  g.userData.seats = []; return g;
}
const dum6 = new THREE.Object3D();

/* ---------------- Chip Tower: the stack ---------------- */
const TW6 = 0.0115;   // metres per point of the old 400-point field
function tower6(L) {
  const g = ngGroup(L), { ivory, gold, light } = mats6(), Z = -0.9, Y = 0.62, TH = 0.15, SHOW = 18;
  P6(g, new THREE.CylinderGeometry(1.45, 1.6, 0.5, 64), round6(), 0, 0.25, Z); P6(g, new THREE.CylinderGeometry(1.5, 1.5, 0.08, 64), nero6(), 0, 0.54, Z); for (const y of [0.05, 0.5]) P6(g, new THREE.TorusGeometry(1.56, 0.035, 8, 80), gold, 0, y, Z, { rx: Math.PI / 2 });
  for (const s of [-1, 1]) { P6(g, new THREE.CylinderGeometry(0.09, 0.12, 4.5, 20), gold, s * 2.5, 2.25, Z); P6(g, new THREE.SphereGeometry(0.18, 20, 14), light, s * 2.5, 4.6, Z); P6(g, new THREE.CylinderGeometry(0.3, 0.36, 0.14, 32), round6(), s * 2.5, 0.07, Z); } title6(g, 'CHIP TOWER', 3.4, 0, 4.75, Z - 0.2, 'FREE \u00b7 HOW HIGH CAN YOU STACK?');
  const COL = ['#b3202c', '#1d58b8', '#11663f', '#141414', '#6a2aa0', '#c99a2e', '#8a7a5c', '#d2543a'], pool = [], X = x => (x - 200) * TW6;
  const chip = (k, x, y, w, c, rz) => { let m = pool[k]; if (!m) { m = pool[k] = new THREE.Mesh(chipG6(), bigChip6(COL[c])); m.castShadow = !lite; m.userData.dyn = true; g.add(m); } m.material = bigChip6(COL[c]); m.visible = true; m.scale.set(w * TW6, TH * 0.96, w * TW6); m.position.set(X(x), y, Z); m.rotation.set(0, k * 0.7, rz || 0); };
  const rest = Array.from({ length: 9 }, (_, i) => ({ x: 200 + ((i * 37) % 9 - 4) * 1.5, w: 150 - i * 7, c: i % 8 })); let sank = 0, idle = 0;
  anim.push(t => { const S = G6S.stacker && G6S.stacker.st; if (!S) { if (t < idle || !nearCam6(g, 45)) return; idle = t + (lite ? 90 : 0); let k = 0; rest.forEach((s, i) => chip(k++, s.x, Y + i * TH, s.w, s.c)); chip(k++, 200 + Math.sin(t / 700) * 130, Y + rest.length * TH + 0.2, 87, 1); for (; k < pool.length; k++) pool[k].visible = false; needs = true; return; }
    const want = Math.max(0, S.stack.length - SHOW); sank += (want - sank) * 0.12; const y = i => Y + (i - sank) * TH; let k = 0;
    S.stack.forEach((s, i) => { if (y(i) > Y - TH) chip(k++, s.x, y(i), s.w, s.c); }); for (const f of S.falls) if (y(f.y) > -0.4) chip(k++, f.x, y(f.y), Math.max(6, f.w), f.c, (S.stack.length - f.y) * 0.25); if (S.cur && !S.over) chip(k++, S.cur.x, y(S.stack.length) + 0.12, S.cur.w, S.cur.c); for (; k < pool.length; k++) pool[k].visible = false; needs = true; });
  g.userData.piece = { press() { const S = G6S.stacker && G6S.stacker.st; if (!S || S.over) return false; if (window.__sk) window.__sk.drop(); return true; } };
  g.userData.seats = []; const w = new THREE.Vector3(0, 0, Z).applyMatrix4(g.userData.P); solids.push({ x: w.x, z: w.z, r: 1.8, lvl: L.lvl }); return g;
}

/* ---------------- Chip Shuffle: the lane ---------------- */
function lane6(L) {
  // the lane's length runs away from the player: 480 points of field over six metres
  const g = ngGroup(L), { ivory, gold } = mats6(), S6 = 0.0125, Y = 0.94, X = x => (x - 200) * S6, Zz = y => (y - 430) * S6 + 0.9;
  const body = new THREE.Group(); g.add(body); P6(body, rbox6(320 * S6 + 0.5, 0.3, 6.5, 0.08), M.wood, 0, Y - 0.2, Zz(250)); for (const z of [Zz(60), Zz(440)]) P6(body, rbox6(3, 0.7, 0.7, 0.08), ivory, 0, 0.35, z);
  const laneM = maple6(640, 960, 14, c => { const K = 2; [[110, '#f0e6d0'], [80, '#1d58b8'], [52, '#b3202c'], [26, '#d9a22e']].forEach(([r, q]) => { c.fillStyle = q; c.beginPath(); c.arc(320, (142 - 20) * K, r * K, 0, 7); c.fill(); c.strokeStyle = '#fff6dc'; c.lineWidth = 4; c.stroke(); }); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 34px Inter, Arial'; [['100', 0], ['50', 39], ['25', 66]].forEach(([s, d]) => { c.fillText(s, 320, (142 - 20 - d) * K); }); c.fillStyle = '#2a1a10'; c.fillText('10', 320, (142 - 20 - 96) * K); });
  const top = P6(body, new THREE.PlaneGeometry(320 * S6, 480 * S6), laneM, 0, Y - 0.045, Zz(260), { rx: -Math.PI / 2 }); top.receiveShadow = !lite;
  for (const s of [-1, 1]) { P6(body, rbox6(0.16, 0.24, 6.5, 0.05), M.leather, s * (160 * S6 + 0.1), Y - 0.0, Zz(250)); P6(body, new THREE.BoxGeometry(0.03, 0.03, 6.4), gold, s * (160 * S6 + 0.02), Y - 0.02, Zz(250)); }
  title6(g, 'CHIP SHUFFLE', 3.6, 0, 3.0, Zz(-10), 'FREE \u00b7 FIVE CHIPS \u00b7 LAND IN THE RINGS'); for (const s of [-1, 1]) P6(g, new THREE.CylinderGeometry(0.05, 0.07, 3.2, 14), gold, s * 1.95, 1.6, Zz(-10));
  // the drift arrow is a gold pointer that turns on the lane's edge; the pull line is a band
  const arrow = new THREE.Group(); arrow.userData.dyn = true; arrow.position.set(0, Y + 0.02, Zz(488)); g.add(arrow); P6(arrow, rbox6(1, 0.03, 0.05, 0.01), gold, 0.5, 0, 0); P6(arrow, new THREE.ConeGeometry(0.09, 0.2, 4), gold, 1.05, 0, 0, { rz: -Math.PI / 2 });
  const band = P6(g, new THREE.BoxGeometry(1, 0.02, 0.05), glowM('#ffd66b'), 0, Y, 0, { dyn: true }); band.visible = false;
  const pool = [], COL = ['#6a2aa0', '#1d58b8', '#11663f', '#c99a2e', '#141414']; const chip = (k, c, col) => { let m = pool[k]; if (!m) { m = pool[k] = new THREE.Mesh(chipG6(), bigChip6(col)); m.castShadow = !lite; m.userData.dyn = true; g.add(m); } m.material = bigChip6(col); m.visible = true; m.scale.set(28 * S6, 0.09, 28 * S6); m.position.set(X(c.x), Y + (c.y < 20 ? -Math.min(1, (20 - c.y) / 30) : 0), Zz(c.y)); m.rotation.y = (c.x + c.y) * 0.03; };
  let drew = false; anim.push(() => { const T = G6S.toss && G6S.toss.tos; if (!T) { if (!drew || pool.length > 4) { drew = true; [[205, 150], [232, 178], [168, 120]].forEach(([x, y], i) => chip(i, { x, y }, COL[i])); for (let k = 3; k < pool.length; k++) pool[k].visible = false; arrow.visible = band.visible = false; needs = true; } return; }
    let k = 0; for (const c of T.chips) if (!c.gone) chip(k, c, COL[k++ % 5]); const c = T.cur; if (c) chip(k++, c, '#b3202c'); for (; k < pool.length; k++) pool[k].visible = false; arrow.visible = !!c && !c.moving; arrow.scale.setScalar(Math.max(0.15, Math.abs(T.drift) / 90)); arrow.rotation.y = T.drift < 0 ? Math.PI : 0;
    band.visible = !!(c && c.drag); if (band.visible) { const dx = (c.x - c.drag.x) * 2.2 * S6, dz = (c.y - c.drag.y) * 2.2 * S6, l = Math.hypot(dx, dz) || 0.01; band.scale.x = l; band.position.set(X(c.x) + dx / 2, Y + 0.03, Zz(c.y) + dz / 2); band.rotation.y = -Math.atan2(dz, dx); } drew = false; needs = true; });
  const pt = p => p && { x: p.x / S6 + 200, y: (p.z - 0.9) / S6 + 430 };
  g.userData.piece = { press(ray, p) { return !!(window.skGrab && window.skGrab(pt(p))); }, rub(ray, p) { if (window.skPull) window.skPull(pt(p)); }, drop() { if (window.skLet) window.skLet(); } };
  g.userData.seats = []; for (const z of [-3.7, -1.6, 0.4]) { const w = new THREE.Vector3(0, 0, z).applyMatrix4(g.userData.P); solids.push({ x: w.x, z: w.z, r: 2.0, lvl: L.lvl }); } return g;
}

const PIECE6 = { trophy: trophies6, mines: mines6, tower: climb6, dice: dice6, dragontiger: dragonTiger6, mstud: steamer6, plinko: plinko6, keno: keno6, hilo: cardTable6, vpoker: cardTable6, scratch: scratch6, race: raceDesk6, rain: cannon6, card: cardCase6, statue: statues6, cars: showroom6, pets: petShop6, studio: studio6, hoops: hoops6, moles: moles6, air: airHockey6, pool: pool6, light: light6, sign: signShop6, pent: pentLift6, show: show6, tour: tour6, duel: duel6, roller: roller6, shoot: shoot6, liar: liar6, auction: auction6, pusher: pusher6, claw: claw6, bingo: bingo6, stacker: tower6, toss: lane6 };
// how each piece is played: the camera, and where the chips go
const tray6 = (cam6, D) => ({ ...D, y: 1.302, screen: null, cam: cam6 });
const DEF6 = { trophy: [[0, 2.86, 4.35], [0, 2.62, -0.9]], vslot: [[0, 2.85, 2.95], [0, 1.62, 0.2]], dragontiger: [[0, 3.35, 4.0], [0, 1.2, 0.3]], mstud: [[0, 3.6, 3.55], [0, 1.1, 0.5]], tower: [[0, 3.9, 6.0], [0, 3.0, -1.4]], dice: [[0, 4.5, 3.55], [0, 2.02, -0.42]], mines: [[0, 4.05, 3.95], [0, 1.98, -0.6]], roller: [[0, 3.0, 3.7], [0, 1.72, -1.9]], shoot: [[0, 2.5, 5.0], [0, 2.2, -1.2]], liar: [[0, 3.35, 3.2], [0, 1.15, -0.2]], light: [[0, 3.35, 2.9], [0, 1.5, -0.62]], air: [[0, 3.05, 2.75], [0, 1.0, -0.75]], pool: [[0, 3.75, 3.25], [0, 1.22, -0.72]], hoops: [[0, 2.75, 4.3], [0, 2.3, -1.2]], moles: [[0, 3.3, 3.1], [0, 1.6, -0.35]], claw: [[0, 3.55, 3.75], [0, 1.95, -0.7]], pusher: [[0, 3.6, 3.35], [0, 1.5, -0.42]], pulltab: [[0, 2.95, 3.35], [0, 1.72, 0.3]], plinko: [[0, 3.6, 6.5], [0, 3.35, -2]], keno: [[0, 3.95, 3.7], [0, 2.0, -0.5]], scratch: [[0, 3.05, 2.55], [0, 1.42, 0.1]], stacker: [[0, 3.1, 5.2], [0, 2.1, -0.9]], toss: [[0, 4.0, 3.9], [0, 0.8, -1.3]] };
function pieces6() { for (const L of G6_AT()) try { const g = PIECE6[L.game](L); if (g.userData.dealer) { const [dx, dz] = g.userData.dealer, w = new THREE.Vector3(dx, 0, dz).applyMatrix4(g.userData.P), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.set(w.x, L.y || 0, w.z); d.rotation.y = L.ry || 0; d.scale.setScalar(1.05); add(d); } shadowy(g); } catch (e) { console.warn('piece ' + L.game, e); } }
