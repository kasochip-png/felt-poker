
/* =====================================================================================================
   FELT shop extras (inlined into casino.js by build.sh, so it shares the casino's scope):
   newer looks (hats, faces, extras, bodies), more props to use, trails that follow you, and pranks
   you throw at someone nearby. Every effect is harmless, short and visible to everyone close by.
   ===================================================================================================== */
let rainM = null;
function rainbowMat() { if (!rainM) rainM = new THREE.MeshStandardMaterial({ color: 0xff4fa3, roughness: 0.3, emissive: 0xff4fa3, emissiveIntensity: 0.55 }); return rainM; }
const funGlowM = (c, o) => avMat('glow' + c + (o || 1), () => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o != null && o < 1, opacity: o == null ? 1 : o }));
function starShape(r1, r2, n) { const sh = new THREE.Shape(); for (let k = 0; k < n * 2; k++) { const r = k % 2 ? r2 : r1, a = k / (n * 2) * Math.PI * 2 + Math.PI / 2; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return sh; }
function heartShape(s) { const h = new THREE.Shape(); h.moveTo(0, -0.9 * s); h.bezierCurveTo(-1.1 * s, -0.1 * s, -0.9 * s, 0.85 * s, 0, 0.35 * s); h.bezierCurveTo(0.9 * s, 0.85 * s, 1.1 * s, -0.1 * s, 0, -0.9 * s); return h; }
const funGeo = new Map(), funGeoSet = new Set(); function fg(key, make) { if (!funGeo.has(key)) { const g = make(); funGeo.set(key, g); funGeoSet.add(g); } return funGeo.get(key); }
function dropGeo(o) { o.traverse(m => { if (m.isMesh && m.geometry && !funGeoSet.has(m.geometry)) m.geometry.dispose(); }); }

/* ---------- looks ---------- */
function funLook(g, look, bodyM, H, top) {
  const fun = g.userData.fun = [];
  const gold = M.gold || std('#e9bd55', 0.2, { metalness: 1 });
  const hat = look.hat, face = look.face, ears = look.ears, ex = look.extra;
  const grp = (x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); g.add(o); return o; };
  const A = (par, geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) m.scale.set(sx, sy || sx, sz || sx); par.add(m); return m; };
  if (hat === 'h_chef') { const w = std('#fbfbf8', 0.8); H(new THREE.CylinderGeometry(0.34, 0.36, 0.26, 24), w, 0, top + 0.0, 0); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; H(new THREE.SphereGeometry(0.2, 14, 10), w, Math.cos(a) * 0.17, top + 0.24, Math.sin(a) * 0.17); } H(new THREE.SphereGeometry(0.22, 14, 10), w, 0, top + 0.32, 0); }
  if (hat === 'h_pirate') { const b = std('#17161a', 0.7); H(new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), b, 0, top - 0.16, 0, 0, 0, 0, 1.25, 0.75, 0.62); H(new THREE.TorusGeometry(0.5, 0.025, 6, 30, Math.PI), gold, 0, top - 0.15, 0, 0, 0, 0, 1.25, 1, 1); H(new THREE.SphereGeometry(0.07, 12, 10), std('#f4f1e8', 0.5), 0, top + 0.06, 0.3); for (const sx of [-1, 1]) H(new THREE.CapsuleGeometry(0.018, 0.14, 3, 6), std('#f4f1e8', 0.5), 0, top - 0.02, 0.31, 0, 0, sx * 0.8); }
  if (hat === 'h_prop') { H(new THREE.SphereGeometry(0.44, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#2f6df6', 0.6), 0, top - 0.21, 0); for (let k = 0; k < 4; k++) H(new THREE.SphereGeometry(0.445, 6, 10, k * Math.PI / 2, Math.PI / 4, 0, Math.PI / 2), std(k % 2 ? '#ffd23f' : '#e63946', 0.6), 0, top - 0.21, 0); H(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), std('#444', 0.4), 0, top + 0.27, 0); const pr = grp(0, top + 0.35, 0); for (const c of ['#e63946', '#ffd23f', '#2f6df6']) { const i = pr.children.length; A(pr, new THREE.BoxGeometry(0.34, 0.01, 0.07), std(c, 0.5), Math.cos(i * 2.09) * 0.17, 0, Math.sin(i * 2.09) * 0.17, 0, -i * 2.09, 0); } fun.push({ o: pr, k: 'spin', v: 9 }); }
  if (hat === 'h_wizard') { const nv = std('#2b2a7a', 0.7); H(new THREE.CylinderGeometry(0.62, 0.62, 0.035, 30), nv, 0, top - 0.12, 0); const c = H(new THREE.ConeGeometry(0.36, 0.9, 24), nv, 0, top + 0.32, -0.03, -0.12, 0, 0); for (let k = 0; k < 5; k++) { const a = k * 1.3, y = top + 0.05 + k * 0.13, r = 0.33 - k * 0.06; H(fg('star5', () => new THREE.ExtrudeGeometry(starShape(0.05, 0.022, 5), { depth: 0.01, bevelEnabled: false })), funGlowM('#ffd84f'), Math.sin(a) * r, y, Math.cos(a) * r - 0.03, 0, a, 0); } c.userData.x = 1; }
  if (hat === 'h_halo') { const h = H(new THREE.TorusGeometry(0.3, 0.035, 10, 40), funGlowM('#ffe27a'), 0, top + 0.32, 0, Math.PI / 2); fun.push({ o: h, k: 'bob', y: top + 0.32 }); }
  if (hat === 'h_dcrown') { const ice = avMat('diamond', () => new THREE.MeshPhysicalMaterial({ color: 0xbfefff, roughness: 0.02, metalness: 0.1, clearcoat: 1, emissive: 0x3aa0c8, emissiveIntensity: 0.35 })); H(new THREE.CylinderGeometry(0.3, 0.32, 0.18, 24, 1, true), M.gold ? std('#f2f4f8', 0.12, { metalness: 1 }) : gold, 0, top + 0.03, 0); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; H(new THREE.OctahedronGeometry(k % 2 ? 0.06 : 0.09), ice, Math.cos(a) * 0.3, top + (k % 2 ? 0.17 : 0.22), Math.sin(a) * 0.3); } H(new THREE.OctahedronGeometry(0.11), ice, 0, top + 0.12, 0.31); fun.push({ k: 'glint', y: top + 0.25 }); }
  if (ears === 'e_fox') { const o = std('#f07a2a', 0.6), w = std('#fff4ea', 0.6); for (const sx of [-1, 1]) { H(new THREE.ConeGeometry(0.15, 0.32, 4), o, sx * 0.26, top + 0.02, 0, 0, Math.PI / 4, -sx * 0.32); H(new THREE.ConeGeometry(0.08, 0.2, 4), w, sx * 0.25, top - 0.01, 0.06, 0, Math.PI / 4, -sx * 0.32); } }
  if (ears === 'e_unicorn') { const hn = H(new THREE.ConeGeometry(0.075, 0.42, 16), avMat('uni', () => new THREE.MeshStandardMaterial({ color: 0xfff1c7, roughness: 0.25, metalness: 0.4, emissive: 0xffc8f0, emissiveIntensity: 0.25 })), 0, top + 0.12, 0.2, 0.45); for (let k = 0; k < 4; k++) H(new THREE.TorusGeometry(0.06 - k * 0.012, 0.008, 4, 14), gold, 0, top - 0.0 + k * 0.08, 0.16 + k * 0.035, Math.PI / 2 + 0.45); hn.userData.x = 1; }
  if (face === 'f_clown') H(new THREE.SphereGeometry(0.085, 16, 12), std('#e8121c', 0.2, { emissive: '#600008' }), 0, 0.9, 0.47);
  if (face === 'f_heart') { const hg = fg('heart', () => new THREE.ExtrudeGeometry(heartShape(0.1), { depth: 0.03, bevelEnabled: false })), pm = std('#ff2d78', 0.25, { transparent: true, opacity: 0.92 }); for (const sx of [-0.16, 0.16]) H(hg, pm, sx, 0.99, 0.43); H(new THREE.BoxGeometry(0.1, 0.02, 0.02), pm, 0, 1.01, 0.46); }
  if (face === 'f_pixel') { const b = std('#060606', 0.2); H(new THREE.BoxGeometry(0.62, 0.05, 0.04), b, 0, 1.03, 0.45); for (const sx of [-1, 1]) for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) H(new THREE.BoxGeometry(0.05, 0.05, 0.04), b, sx * (0.06 + c * 0.05 + r * 0.025), 0.98 - r * 0.05, 0.45); H(new THREE.BoxGeometry(0.05, 0.05, 0.045), std('#ffffff', 0.2), -0.21, 0.98, 0.46); H(new THREE.BoxGeometry(0.05, 0.05, 0.045), std('#ffffff', 0.2), 0.11, 0.98, 0.46); }
  if (face === 'f_mask') { const sh = new THREE.Shape(); sh.moveTo(-0.36, 0.02); sh.quadraticCurveTo(-0.3, 0.16, -0.12, 0.1); sh.quadraticCurveTo(0, 0.05, 0.12, 0.1); sh.quadraticCurveTo(0.3, 0.16, 0.36, 0.02); sh.quadraticCurveTo(0.28, -0.12, 0.1, -0.07); sh.quadraticCurveTo(0, -0.02, -0.1, -0.07); sh.quadraticCurveTo(-0.28, -0.12, -0.36, 0.02);
    for (const sx of [-1, 1]) { const ho = new THREE.Path(); ho.absellipse(sx * 0.16, 0.02, 0.075, 0.045, 0, Math.PI * 2, true); sh.holes.push(ho); }
    H(fg('mask', () => new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false })), std('#5b1f8f', 0.25, { metalness: 0.5 }), 0, 0.98, 0.44); H(new THREE.ConeGeometry(0.03, 0.3, 6), gold, 0.36, 1.12, 0.42, 0, 0, -0.5); H(new THREE.SphereGeometry(0.03, 8, 6), gold, 0, 1.05, 0.47); }
  if (ex === 'x_lei') { const cs = ['#ff4f7b', '#ffd23f', '#ffffff', '#ff8c1a', '#c86bff']; for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; H(fg('flw', () => new THREE.SphereGeometry(0.06, 8, 6)), std(cs[k % cs.length], 0.6), Math.sin(a) * 0.4, 0.6 - Math.max(0, Math.cos(a)) * 0.08, Math.cos(a) * 0.38, 0, 0, 0, 1, 0.7, 1); } }
  if (ex === 'x_cat') { const ct = std('#f2a65a', 0.6), c = grp(-0.42, 1.12, -0.04); A(c, new THREE.CapsuleGeometry(0.09, 0.14, 4, 10), ct, 0, 0, 0, Math.PI / 2 - 0.3); A(c, new THREE.SphereGeometry(0.1, 14, 10), ct, 0, 0.1, 0.12); for (const sx of [-1, 1]) A(c, new THREE.ConeGeometry(0.035, 0.07, 4), ct, sx * 0.05, 0.2, 0.12); for (const sx of [-0.035, 0.035]) A(c, new THREE.SphereGeometry(0.016, 8, 6), std('#151515', 0.2), sx, 0.12, 0.21); const tl = A(c, new THREE.CapsuleGeometry(0.025, 0.2, 3, 6), ct, 0, 0.04, -0.2, -0.6); fun.push({ o: tl, k: 'wag' }); }
  if (ex === 'x_wings') { const wm = avMat('wing', () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, side: THREE.DoubleSide, emissive: 0xfff4d8, emissiveIntensity: 0.25 }));
    const ws = new THREE.Shape(); ws.moveTo(0, 0); ws.bezierCurveTo(0.2, 0.35, 0.55, 0.5, 0.8, 0.42); ws.bezierCurveTo(0.62, 0.3, 0.7, 0.18, 0.52, 0.12); ws.bezierCurveTo(0.6, 0.0, 0.45, -0.08, 0.36, -0.06); ws.bezierCurveTo(0.38, -0.2, 0.2, -0.22, 0, 0);
    const wg = fg('wing', () => new THREE.ExtrudeGeometry(ws, { depth: 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }));
    for (const sx of [-1, 1]) { const p = grp(sx * 0.12, 0.85, -0.38); A(p, wg, wm, 0, 0, 0, 0, 0, 0, sx, 1, 1); p.rotation.y = sx * 0.5; fun.push({ o: p, k: 'flap', s: sx }); } }
  if (ex === 'x_jetpack') { const sl = std('#c9ced6', 0.2, { metalness: 0.9 }), jp = grp(0, 0.72, -0.48); A(jp, new RoundedBoxGeometry(0.42, 0.42, 0.14, 2, 0.04), std('#30343c', 0.4, { metalness: 0.5 }), 0, 0, 0.04); for (const sx of [-1, 1]) { A(jp, new THREE.CylinderGeometry(0.1, 0.1, 0.52, 18), sl, sx * 0.14, 0, -0.07); A(jp, new THREE.ConeGeometry(0.1, 0.12, 18), gold, sx * 0.14, 0.32, -0.07); A(jp, new THREE.CylinderGeometry(0.06, 0.08, 0.08, 14), std('#222', 0.5), sx * 0.14, -0.3, -0.07); const fl = A(jp, new THREE.ConeGeometry(0.07, 0.34, 12), funGlowM('#ffb020', 0.9), sx * 0.14, -0.52, -0.07, Math.PI); fun.push({ o: fl, k: 'flame' }); } }
  if (ex === 'x_dragon') { const dm = std('#6b3cd9', 0.4, { emissive: '#1a0a40' }), dz = grp(0, 1.05, 0), d = new THREE.Group(); d.position.set(0.62, 0, 0); dz.add(d);
    A(d, new THREE.CapsuleGeometry(0.08, 0.2, 4, 10), dm, 0, 0, 0, Math.PI / 2); A(d, new THREE.SphereGeometry(0.085, 12, 10), dm, 0, 0.06, 0.17); A(d, new THREE.ConeGeometry(0.03, 0.08, 6), std('#ffd23f', 0.4), 0, 0.06, 0.27, Math.PI / 2);
    for (const sx of [-1, 1]) { A(d, new THREE.ConeGeometry(0.02, 0.08, 6), std('#ffd23f', 0.4), sx * 0.04, 0.14, 0.14, -0.4); A(d, new THREE.SphereGeometry(0.018, 8, 6), funGlowM('#ffec80'), sx * 0.04, 0.09, 0.24); const w = A(d, fg('dwing', () => new THREE.ConeGeometry(0.12, 0.2, 3)), std('#9b7bff', 0.5, { side: THREE.DoubleSide }), sx * 0.13, 0.05, 0, 0, 0, sx * Math.PI / 2, 1, 1, 0.15); fun.push({ o: w, k: 'flapw', s: sx }); }
    A(d, new THREE.ConeGeometry(0.05, 0.22, 8), dm, 0, 0, -0.2, -Math.PI / 2); fun.push({ o: dz, k: 'orbit' }); }
  if (hat === 'h_laurel') { const lf = std('#d9b343', 0.3, { metalness: 0.8 }); for (let k = 0; k < 14; k++) { const a = Math.PI * 0.15 + k / 13 * Math.PI * 1.7, sx = Math.sin(a), cz = Math.cos(a); H(fg('leaf', () => new THREE.SphereGeometry(0.07, 8, 6)), lf, sx * 0.42, top - 0.12 + Math.abs(cz) * 0.04, -cz * 0.42, 0, a, k % 2 ? 0.5 : -0.5, 0.45, 1, 1.6); } }
  if (face === 'f_goldshades') { const gs = std('#e9bd55', 0.08, { metalness: 1 }); for (const sx of [-0.16, 0.16]) H(new RoundedBoxGeometry(0.24, 0.12, 0.05, 2, 0.04), gs, sx, 0.99, 0.45); H(new THREE.BoxGeometry(0.12, 0.025, 0.03), gs, 0, 1.01, 0.46); }
  if (hat === 'h_jester') { const cs = ['#7b2ff7', '#ffd23f', '#e8121c']; H(new THREE.TorusGeometry(0.42, 0.06, 8, 28), std('#7b2ff7', 0.6), 0, top - 0.18, 0, Math.PI / 2); for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.9; const c = H(new THREE.ConeGeometry(0.13, 0.55, 14), std(cs[k], 0.6), Math.sin(a) * 0.32, top + 0.12, 0, 0, 0, -a * 0.9); c.userData.x = 1; H(new THREE.SphereGeometry(0.065, 12, 10), std('#ffd23f', 0.2, { metalness: 0.9 }), Math.sin(a) * 0.62, top + 0.3 - Math.abs(a) * 0.1, 0); } }
  if (ex === 'x_guitar') { const gt = new THREE.Group(); gt.position.set(0, 0.62, -0.5); gt.rotation.set(0, 0, 0.6); g.add(gt); const bm = std('#c8202f', 0.3, { metalness: 0.2 }); const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 24), bm); b1.rotation.x = Math.PI / 2; b1.position.y = -0.1; gt.add(b1); const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 24), bm); b2.rotation.x = Math.PI / 2; b2.position.y = 0.12; gt.add(b2); const nk = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.03), std('#5a3a1a', 0.5)); nk.position.y = 0.5; gt.add(nk); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.03), std('#111', 0.4)); hd.position.y = 0.86; gt.add(hd); const st2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.09), std('#111', 0.4)); st2.position.set(0, -0.12, 0); gt.add(st2); }
  if (look.expr) funExpr(g, look.expr, H);
  if (look.suit && SHOP.BY[look.suit]) funSuit(g, look.suit, H, top);
  if (look.trail && SHOP.BY[look.trail]) g.userData.trail = look.trail;
}

/* ---------- props: models ---------- */
function funProp(id, hand, P, gold) {
  if (id === 'p_rose') { P(new THREE.CylinderGeometry(0.008, 0.01, 0.4, 6), std('#2f7a3a', 0.6), 0, 0.2, 0.03); const b = new THREE.Group(); b.name = 'rose'; b.position.set(0, 0.42, 0.03); hand.add(b); P(new THREE.SphereGeometry(0.06, 14, 10), std('#c8102e', 0.45), 0, 0, 0, 0, 0, 0, b).scale.set(1, 1.2, 1); P(new THREE.ConeGeometry(0.05, 0.06, 10), std('#2f7a3a', 0.6), 0, -0.06, 0, Math.PI, 0, 0, b); P(new THREE.SphereGeometry(0.04, 10, 6, 0, Math.PI), std('#2f7a3a', 0.6), 0.03, 0.12, 0.03, 0, 0, -0.8).scale.set(1, 0.25, 0.6); }
  if (id === 'p_foam') { const f = new THREE.Group(); f.name = 'foam'; f.position.set(0, 0.12, 0.04); hand.add(f); const fm = std('#1f75fe', 0.85); P(new RoundedBoxGeometry(0.2, 0.22, 0.09, 2, 0.04), fm, 0, 0.05, 0, 0, 0, 0, f); P(new THREE.CapsuleGeometry(0.04, 0.24, 4, 10), fm, 0.02, 0.32, 0, 0, 0, 0, f); P(new THREE.CapsuleGeometry(0.035, 0.08, 4, 8), fm, -0.11, 0.08, 0.02, 0, 0, 0.9, f); P(new THREE.BoxGeometry(0.12, 0.08, 0.005), std('#ffd23f', 0.5), 0, 0.05, 0.048, 0, 0, 0, f); }
  if (id === 'p_chicken') { const c = new THREE.Group(); c.name = 'chick'; c.position.set(0, 0.1, 0.05); hand.add(c); const y = std('#ffd84f', 0.35); P(new THREE.CapsuleGeometry(0.06, 0.22, 4, 10), y, 0, 0.1, 0, 0, 0, 0, c); P(new THREE.CapsuleGeometry(0.03, 0.18, 4, 8), y, 0, 0.32, 0.02, 0.2, 0, 0, c); P(new THREE.SphereGeometry(0.05, 12, 10), y, 0, 0.44, 0.05, 0, 0, 0, c); P(new THREE.ConeGeometry(0.02, 0.06, 8), std('#ff8c1a', 0.4), 0, 0.43, 0.11, Math.PI / 2, 0, 0, c); P(new THREE.BoxGeometry(0.01, 0.05, 0.06), std('#e8121c', 0.4), 0, 0.5, 0.05, 0, 0, 0, c); for (const sx of [-0.02, 0.02]) P(new THREE.SphereGeometry(0.01, 6, 4), std('#111', 0.2), sx, 0.46, 0.09, 0, 0, 0, c); }
  if (id === 'p_horn') { const h = new THREE.Group(); h.name = 'horn'; h.position.set(0, 0.1, 0.04); hand.add(h); P(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 18), std('#d62839', 0.3, { metalness: 0.3 }), 0, 0.05, 0, 0, 0, 0, h); P(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10), std('#222', 0.4), 0, 0.18, 0, 0, 0, 0, h); P(new THREE.CylinderGeometry(0.1, 0.03, 0.2, 20, 1, true), std('#f4f4f4', 0.3, { side: THREE.DoubleSide }), 0, 0.28, 0.07, 0.9, 0, 0, h); }
  if (id === 'p_bubbles') { P(new THREE.CylinderGeometry(0.006, 0.006, 0.34, 6), std('#ff4fa3', 0.4), 0, 0.22, 0.04); P(new THREE.TorusGeometry(0.06, 0.008, 6, 20), std('#ff4fa3', 0.4), 0, 0.42, 0.04).name = 'loop'; P(new THREE.CircleGeometry(0.055, 20), avMat('film', () => new THREE.MeshPhysicalMaterial({ color: 0xd8f4ff, transparent: true, opacity: 0.35, roughness: 0, iridescence: 1, side: THREE.DoubleSide })), 0, 0.42, 0.04); }
  if (id === 'p_wand') { P(new THREE.CylinderGeometry(0.012, 0.014, 0.42, 8), std('#121212', 0.3), 0, 0.22, 0.04, 0.2); P(new THREE.CylinderGeometry(0.0145, 0.0145, 0.06, 8), std('#ffffff', 0.3), 0, 0.41, 0.08, 0.2); P(fg('star5', () => new THREE.ExtrudeGeometry(starShape(0.05, 0.022, 5), { depth: 0.01, bevelEnabled: false })), funGlowM('#ffe27a'), 0, 0.47, 0.09, 0.2).name = 'tip'; }
  if (id === 'p_boombox') { const b = new THREE.Group(); b.name = 'boom'; b.position.set(0, 0.16, 0.06); hand.add(b); P(new RoundedBoxGeometry(0.38, 0.22, 0.12, 2, 0.03), std('#202228', 0.45, { metalness: 0.3 }), 0, 0, 0, 0, 0, 0, b); for (const sx of [-1, 1]) { P(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), std('#8a8f99', 0.3, { metalness: 0.7 }), sx * 0.11, -0.01, 0.06, Math.PI / 2, 0, 0, b); P(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 14), std('#111', 0.5), sx * 0.11, -0.01, 0.065, Math.PI / 2, 0, 0, b); } P(new THREE.BoxGeometry(0.08, 0.04, 0.01), funGlowM('#3ddc84'), 0, 0.06, 0.062, 0, 0, 0, b); P(new THREE.TorusGeometry(0.12, 0.012, 6, 20, Math.PI), std('#8a8f99', 0.3, { metalness: 0.7 }), 0, 0.11, 0, 0, 0, 0, b); }
  if (id === 'p_rocket') { const r = new THREE.Group(); r.name = 'rocket'; r.position.set(0, 0.1, 0.04); hand.add(r); P(new THREE.CylinderGeometry(0.005, 0.005, 0.32, 4), std('#a0703a', 0.7), 0, 0.12, 0, 0, 0, 0, r); P(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 14), std('#d62839', 0.4), 0, 0.36, 0, 0, 0, 0, r); P(new THREE.ConeGeometry(0.045, 0.1, 14), gold, 0, 0.51, 0, 0, 0, 0, r); P(new THREE.CylinderGeometry(0.041, 0.041, 0.04, 14), std('#ffffff', 0.4), 0, 0.33, 0, 0, 0, 0, r); }
  if (id === 'p_moneygun') { const gn = new THREE.Group(); gn.name = 'gun'; gn.position.set(0, 0.12, 0.06); hand.add(gn); P(new RoundedBoxGeometry(0.12, 0.14, 0.3, 2, 0.03), std('#1c8f4f', 0.4), 0, 0.08, 0.02, 0, 0, 0, gn); P(new RoundedBoxGeometry(0.07, 0.16, 0.08, 2, 0.02), std('#1b1d22', 0.5), 0, -0.04, -0.06, 0.25, 0, 0, gn); P(new THREE.BoxGeometry(0.1, 0.02, 0.2), gold, 0, 0.16, 0.02, 0, 0, 0, gn); P(new THREE.BoxGeometry(0.11, 0.06, 0.04), std('#111', 0.5), 0, 0.09, 0.18, 0, 0, 0, gn); }
  if (id === 'p_confetti') { const c = new THREE.Group(); c.name = 'conf'; c.position.set(0, 0.12, 0.05); c.rotation.x = 0.5; hand.add(c); P(new THREE.CylinderGeometry(0.05, 0.035, 0.32, 16), std('#ff4fa3', 0.35), 0, 0.1, 0, 0, 0, 0, c); P(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16), gold, 0, 0.27, 0, 0, 0, 0, c); P(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 16), std('#7af0ff', 0.35), 0, 0.02, 0, 0, 0, 0, c); }
  if (id === 'p_umbrella') { const u = new THREE.Group(); u.name = 'umb'; u.position.set(0, 0.1, 0.03); hand.add(u); P(new THREE.CylinderGeometry(0.008, 0.008, 0.7, 6), std('#2a2a2a', 0.4), 0, 0.33, 0, 0, 0, 0, u); P(new THREE.TorusGeometry(0.04, 0.01, 6, 12, Math.PI), std('#6b3a1a', 0.5), 0.04, -0.02, 0, 0, 0, Math.PI, u); const top = new THREE.Group(); top.name = 'umbtop'; top.position.y = 0.66; u.add(top); P(new THREE.ConeGeometry(0.36, 0.16, 8, 1, true), avMat('umb', () => new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide, map: canvasTex(256, 32, (g, W, H) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4efe4' : '#d62839'; g.fillRect(i * W / 8, 0, W / 8 + 1, H); } }) })), 0, 0, 0, 0, 0, 0, top); P(new THREE.SphereGeometry(0.02, 8, 6), gold, 0, 0.09, 0, 0, 0, 0, top); }
  if (id === 'p_globe') { const gl = new THREE.Group(); gl.name = 'globe'; gl.position.set(0, 0.12, 0.05); hand.add(gl); P(new THREE.CylinderGeometry(0.09, 0.1, 0.06, 20), std('#6b3a1a', 0.4), 0, 0, 0, 0, 0, 0, gl); P(new THREE.SphereGeometry(0.11, 20, 14), avMat('globe', () => new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, roughness: 0, transparent: true, opacity: 0.3, depthWrite: false })), 0, 0.12, 0, 0, 0, 0, gl); P(new THREE.ConeGeometry(0.05, 0.11, 10), std('#2f7a3a', 0.6), 0, 0.1, 0, 0, 0, 0, gl); P(new THREE.CircleGeometry(0.09, 18), std('#ffffff', 0.7), 0, 0.045, 0, -Math.PI / 2, 0, 0, gl); }
  if (id === 'p_camera') { const c = new THREE.Group(); c.name = 'cam'; c.position.set(0, 0.16, 0.05); hand.add(c); P(new RoundedBoxGeometry(0.2, 0.13, 0.08, 2, 0.02), std('#1b1d22', 0.4), 0, 0, 0, 0, 0, 0, c); P(new THREE.CylinderGeometry(0.045, 0.05, 0.06, 18), std('#8a8f99', 0.3, { metalness: 0.7 }), 0, 0, 0.06, Math.PI / 2, 0, 0, c); P(new THREE.CircleGeometry(0.035, 18), std('#20304a', 0.05, { metalness: 0.5 }), 0, 0, 0.091, 0, 0, 0, c); const fl = P(new THREE.BoxGeometry(0.05, 0.025, 0.01), funGlowM('#fff7e0'), 0.06, 0.05, 0.042, 0, 0, 0, c); fl.name = 'flash'; }
  if (id === 'p_cake') { const k = new THREE.Group(); k.name = 'cake'; k.position.set(0, 0.1, 0.06); hand.add(k); P(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 24), std('#f4f4f4', 0.3, { metalness: 0.4 }), 0, 0, 0, 0, 0, 0, k); P(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 24), std('#ff9ec4', 0.6), 0, 0.07, 0, 0, 0, 0, k); P(new THREE.CylinderGeometry(0.145, 0.145, 0.025, 24), std('#ffffff', 0.6), 0, 0.13, 0, 0, 0, 0, k); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; P(new THREE.CylinderGeometry(0.007, 0.007, 0.06, 6), std(['#7af0ff', '#ffd84f', '#3ddc84'][i], 0.4), Math.cos(a) * 0.07, 0.17, Math.sin(a) * 0.07, 0, 0, 0, k); const f = P(new THREE.ConeGeometry(0.008, 0.025, 6), funGlowM('#ffb347'), Math.cos(a) * 0.07, 0.215, Math.sin(a) * 0.07, 0, 0, 0, k); f.name = 'flame' + i; } }
}

/* ---------- props: using them ---------- */
function sfx(type, pos) { if (!window.feltSfx) return; const d = pos && me ? pos.distanceTo(me.position) : 0; if (d < 20) window.feltSfx(type, d); }
// little canvas sprites for notes and other symbols
const symTex = new Map();
function symbolTex(ch, col) { const k = ch + col; if (symTex.has(k)) return symTex.get(k); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = col || '#fff'; x.font = 'bold 50px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 32, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; symTex.set(k, t); return t; }
function floatSprite(pos, ch, col, life, rise, size) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: symbolTex(ch, col), transparent: true, depthWrite: false, toneMapped: false })); sp.scale.setScalar(size || 0.35); sp.position.copy(pos); scene.add(sp);
  const dx = (Math.random() - 0.5) * 0.8, dz = (Math.random() - 0.5) * 0.8, p0 = pos.clone();
  pfx.push({ t0: performance.now(), dur: life, f: k => { sp.position.set(p0.x + dx * k + Math.sin(k * 9) * 0.1, p0.y + rise * k, p0.z + dz * k); sp.material.opacity = k > 0.7 ? (1 - k) / 0.3 : 1; }, end: () => { scene.remove(sp); sp.material.dispose(); } });
}
// a ring that grows and fades (air horn blast, shrink ray, poofs)
function ringPulse(pos, col, r1, life, flat) {
  const m = new THREE.Mesh(fg('ring', () => new THREE.TorusGeometry(1, 0.06, 6, 40)), new THREE.MeshBasicMaterial({ color: col, transparent: true, toneMapped: false, depthWrite: false })); m.position.copy(pos); if (flat) m.rotation.x = Math.PI / 2; else if (me) m.lookAt(cam.position); scene.add(m);
  pfx.push({ t0: performance.now(), dur: life, f: k => { m.scale.setScalar(0.1 + r1 * k); m.material.opacity = 1 - k; }, end: () => { scene.remove(m); m.material.dispose(); } });
}
function funUse(id, av, hand, run, wp, rnd) {
  const flY = av.position.y, fwd = new THREE.Vector3(Math.sin(av.rotation.y), 0, Math.cos(av.rotation.y));
  if (id === 'p_rose') {
    const b = hand.getObjectByName('rose'), p0 = wp(); sfx('whoosh', p0);
    run(900, k => { b.position.set(0, 0.42 + Math.sin(k * Math.PI) * 0.9, 0.03 + k * 2.2); b.rotation.x = k * 10; }, () => { const p = b.getWorldPosition(new THREE.Vector3()); burst(p, 26, ['#c8102e', '#e0303f', '#ff6b81'], 1.2, 1800, 1.2, 0.06, false, flY); b.position.set(0, 0.42, 0.03); b.rotation.x = 0; b.visible = false; setTimeout(() => { b.visible = true; }, 1600); });
    return 'A rose for you';
  }
  if (id === 'p_foam') { const f = hand.getObjectByName('foam'); sfx('cheer', wp()); run(1600, k => { f.position.y = 0.12 + Math.abs(Math.sin(k * Math.PI * 4)) * 0.35; f.rotation.z = Math.sin(k * Math.PI * 8) * 0.25; }, () => { f.position.y = 0.12; f.rotation.z = 0; }); return 'We’re number one!'; }
  if (id === 'p_chicken') { const c = hand.getObjectByName('chick'); sfx('squeak', wp()); run(900, k => { const s = Math.sin(k * Math.PI * 3); c.scale.set(1 + Math.max(0, s) * 0.35, 1 - Math.max(0, s) * 0.3, 1 + Math.max(0, s) * 0.35); }, () => c.scale.set(1, 1, 1)); return 'SQUEEEAK'; }
  if (id === 'p_horn') { const h = hand.getObjectByName('horn'), p = wp(); p.y += 0.3; sfx('honk', p); for (let i = 0; i < 3; i++) setTimeout(() => ringPulse(p.clone().addScaledVector(fwd, 0.3 + i * 0.25), '#ffffff', 1.8, 700), i * 130); run(700, k => { h.rotation.z = Math.sin(k * 60) * 0.08 * (1 - k); }, () => { h.rotation.z = 0; }); return 'HONK!'; }
  if (id === 'p_bubbles') {
    const loop = hand.getObjectByName('loop'); sfx('pop', wp());
    const bm = avMat('bubble', () => new THREE.MeshPhysicalMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.32, roughness: 0, iridescence: 1, iridescenceIOR: 1.3, depthWrite: false }));
    run(2200, k => { if (rnd(4) === 0 && k < 0.8) { const p = loop.getWorldPosition(new THREE.Vector3()), b = new THREE.Mesh(fg('bub', () => new THREE.SphereGeometry(1, 16, 12)), bm), s = 0.06 + Math.random() * 0.1, v = fwd.clone().multiplyScalar(0.6 + Math.random() * 0.6).add(new THREE.Vector3((Math.random() - 0.5) * 0.5, 0.3 + Math.random() * 0.4, (Math.random() - 0.5) * 0.5)); b.scale.setScalar(s); b.position.copy(p); scene.add(b); const t1 = performance.now(); pfx.push({ t0: t1, dur: 2600 + Math.random() * 1400, f: (kk, dt) => { b.position.addScaledVector(v, dt); b.position.x += Math.sin(kk * 12 + s * 50) * 0.004; }, end: () => { scene.remove(b); } }); } });
    return 'Bubbles!';
  }
  if (id === 'p_wand') {
    const tip = hand.getObjectByName('tip'); sfx('magic', wp());
    run(1500, k => { hand.rotation.z = Math.sin(k * Math.PI * 4) * 0.4; const p = tip.getWorldPosition(new THREE.Vector3()); if (rnd(2) === 0) burst(p, 3, ['#ffe27a', '#c86bff', '#7af0ff', '#ffffff'], 0.8, 700, 0.2, 0.04, true, flY); if (k > 0.97 && !tip.userData.done) { tip.userData.done = 1; const c = av.position.clone(); c.y += 1.2; burst(c, 60, ['#ffe27a', '#c86bff', '#7af0ff', '#ffffff'], 2.2, 1200, 0.3, 0.05, true, flY); ringPulse(c, '#c86bff', 2.2, 800); } }, () => { hand.rotation.z = 0; tip.userData.done = 0; });
    return 'Abracadabra!';
  }
  if (id === 'p_boombox') {
    const b = hand.getObjectByName('boom'), base = av.position.y; sfx('beat', wp());
    run(3200, k => { const beat = Math.abs(Math.sin(k * Math.PI * 12)); b.scale.setScalar(1 + beat * 0.12); av.position.y = base + beat * 0.12; av.rotation.z = Math.sin(k * Math.PI * 6) * 0.08; if (rnd(9) === 0) { const p = wp(); p.y += 0.35; floatSprite(p, rnd(2) ? '♪' : '♫', ['#ffd84f', '#7af0ff', '#ff4fa3'][rnd(3)], 1600, 1.4, 0.32); } }, () => { b.scale.setScalar(1); av.position.y = base; av.rotation.z = 0; });
    return 'Drop the beat!';
  }
  if (id === 'p_rocket') {
    const r = hand.getObjectByName('rocket'), p0 = wp(), ceil = flY + (G5ON ? UP5 - 0.6 : 7.5); sfx('whoosh', p0);
    run(1300, k => { const e = k * k; r.position.set(0, 0.1 + e * (ceil - p0.y) / av.scale.y, 0.04); if (rnd(2) === 0) { const p = r.getWorldPosition(new THREE.Vector3()); burst(p, 2, ['#ffd27a', '#ff8a3d'], 0.4, 400, -0.5, 0.05, true, flY); } },
      () => { const p = r.getWorldPosition(new THREE.Vector3()); r.position.set(0, 0.1, 0.04); r.visible = false; setTimeout(() => { r.visible = true; }, 1500); sfx('boom', p);
        const cs = [['#ff3b30', '#ffd84f', '#ffffff'], ['#3ddc84', '#7af0ff', '#ffffff'], ['#c86bff', '#ff4fa3', '#ffe27a']][rnd(3)]; burst(p, 90, cs, 4.2, 2200, 1.0, 0.07, true, flY); setTimeout(() => burst(p.clone().add(new THREE.Vector3(0.6, 0.4, 0)), 50, cs, 2.8, 1600, 0.9, 0.06, true, flY), 260); });
    return 'Boom!';
  }
  if (id === 'p_moneygun') {
    const gn = hand.getObjectByName('gun'); sfx('cash', wp());
    run(2600, k => { gn.rotation.x = -0.3 - Math.sin(k * 50) * 0.06; if (k < 0.9) { const p = gn.getWorldPosition(new THREE.Vector3()); p.y += 0.12; chipRain(p, fwd, flY); if (rnd(2)) chipRain(p, fwd, flY); } }, () => { gn.rotation.x = 0; });
    return 'Making it rain!';
  }
  if (id === 'p_confetti') { const c = hand.getObjectByName('conf'); sfx('pop', wp()); run(500, k => { c.rotation.x = 0.5 - Math.sin(k * Math.PI) * 0.4; }, () => { c.rotation.x = 0.5; }); setTimeout(() => { const p = c.getWorldPosition(new THREE.Vector3()); p.addScaledVector(fwd, 0.3); p.y += 0.3; burst(p, 120, ['#ff4fa3', '#ffd84f', '#7af0ff', '#3ddc84', '#c86bff', '#ffffff'], 3.4, 2600, 1.6, 0.05, false, flY); ringPulse(p, '#ffd84f', 1.4, 500); }, 180); return 'Confetti!'; }
  if (id === 'p_umbrella') { const t = hand.getObjectByName('umbtop'); sfx('magic', wp()); run(2400, k => { t.rotation.y = k * 30; if (rnd(3) === 0) { const p = t.getWorldPosition(new THREE.Vector3()); p.x += (Math.random() - 0.5) * 1.1; p.z += (Math.random() - 0.5) * 1.1; floatSprite(p, ['\u2618', '\u2605', '\u2666'][rnd(3)], ['#3ddc84', '#ffd84f', '#ff4fa3'][rnd(3)], 1400, -0.6, 0.22); } }, () => { t.rotation.y = 0; }); return 'Feeling lucky'; }
  if (id === 'p_globe') { const gl = hand.getObjectByName('globe'); sfx('magic', wp()); run(900, k => { gl.position.x = Math.sin(k * 40) * 0.05 * (1 - k); }, () => { gl.position.x = 0; const c = av.position.clone(); c.y += 3.2; burst(c, 140, ['#ffffff', '#e8f6ff', '#dfe9f5'], 2.6, 4200, -0.35, 0.06, true, flY); }); return 'Let it snow!'; }
  if (id === 'p_camera') { const fl = hand.getObjectByName('flash'), p = wp(); p.y += 0.2; sfx('pop', p); run(300, k => { fl.scale.setScalar(1 + (1 - k) * 6); }, () => fl.scale.setScalar(1)); ringPulse(p, '#ffffff', 2.6, 350); burst(p, 20, ['#ffffff', '#fff7e0'], 1.6, 400, 0, 0.06, true, flY); return 'Say chips!'; }
  if (id === 'p_cake') { const k = hand.getObjectByName('cake'), fs = [0, 1, 2].map(i => k.getObjectByName('flame' + i)); sfx('cheer', wp()); setTimeout(() => { fs.forEach(f => { f.visible = false; const p = f.getWorldPosition(new THREE.Vector3()); burst(p, 8, ['#d0d0d0', '#f0f0f0'], 0.3, 1200, 0.6, 0.04, false, flY); }); const c = av.position.clone(); c.y += 1.5; burst(c, 50, ['#ff9ec4', '#ffd84f', '#7af0ff', '#ffffff'], 2.4, 1600, 0.8, 0.05, true, flY); setTimeout(() => fs.forEach(f => { f.visible = true; }), 3000); }, 700); return 'Make a wish!'; }
  return '';
}
// money gun chips: little 3D chips that fly out, tumble and settle on the floor for a moment
const CHIP_COLS = ['#d62839', '#1f75fe', '#1b1d22', '#e9bd55', '#2fa84f'];
function chipRain(p, fwd, flY) { const v = fwd.clone().multiplyScalar(2 + Math.random() * 2.2).add(new THREE.Vector3((Math.random() - 0.5) * 1.6, 1.2 + Math.random() * 2.2, (Math.random() - 0.5) * 1.6)); trEmit('chip', p, v, CHIP_COLS[Math.floor(Math.random() * CHIP_COLS.length)], 2400, 1, flY); }

/* ---------- trails: one instanced mesh per particle look ---------- */
const TR = { pools: {}, n: 0 };
const trTexs = {};
function trTex(kind) {
  if (trTexs[kind]) return trTexs[kind];
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  if (kind === 'dot') { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.65)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
  if (kind === 'star') { x.fillStyle = '#fff'; x.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 6 : 30, a = k / 8 * Math.PI * 2; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.fill(); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 14); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
  if (kind === 'heart') { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(32, 56); x.bezierCurveTo(-4, 30, 10, 4, 32, 20); x.bezierCurveTo(54, 4, 68, 30, 32, 56); x.fill(); }
  if (kind === 'ring') { x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 4; x.beginPath(); x.arc(32, 32, 26, 0, Math.PI * 2); x.stroke(); x.fillStyle = 'rgba(255,255,255,.18)'; x.fill(); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(22, 20, 7, 4, -0.7, 0, Math.PI * 2); x.fill(); }
  if (kind === 'suitS' || kind === 'suitH') { x.fillStyle = '#fff'; x.font = 'bold 56px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(kind === 'suitS' ? '♠' : '♥', 32, 36); }
  if (kind === 'bit') { x.fillStyle = '#fff'; x.fillRect(6, 18, 52, 28); }
  if (kind === 'leaf') { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(4, 32); x.quadraticCurveTo(32, 4, 60, 32); x.quadraticCurveTo(32, 60, 4, 32); x.fill(); x.strokeStyle = 'rgba(0,60,20,.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(6, 32); x.lineTo(58, 32); x.stroke(); }
  if (kind === 'puff') { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, gr = x.createRadialGradient(32 + Math.cos(a) * 12, 32 + Math.sin(a) * 12, 0, 32 + Math.cos(a) * 12, 32 + Math.sin(a) * 12, 18); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return trTexs[kind] = t;
}
function trPool(kind) {
  let P = TR.pools[kind]; if (P && P.im.parent === scene) return P;
  if (P) { P.im.geometry.dispose(); P.im.material.dispose(); }
  const N = kind === 'chip' ? 320 : 400; let geo, mat;
  if (kind === 'chip') { geo = new THREE.CylinderGeometry(0.075, 0.075, 0.022, 16); mat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.15 }); }
  else { geo = new THREE.PlaneGeometry(1, 1); mat = new THREE.MeshBasicMaterial({ map: trTex(kind), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: !(kind === 'dot' || kind === 'star'), blending: kind === 'dot' || kind === 'star' ? THREE.AdditiveBlending : THREE.NormalBlending }); }
  const im = new THREE.InstancedMesh(geo, mat, N); im.frustumCulled = false; im.count = 0; im.userData.dyn = true; im.renderOrder = 4;
  im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); scene.add(im);
  return TR.pools[kind] = { im, list: P ? P.list : [], N };
}
// p position, v velocity, col colour, life ms, size, floor y; o = extra options {grav, drag, grow, spin, wob}
function trEmit(kind, p, v, col, life, size, flY, o) {
  if (!scene) return; const P = trPool(kind); if (P.list.length >= P.N) P.list.shift();
  P.list.push(Object.assign({ p: p.clone(), v: v.clone(), c: new THREE.Color(col), life, age: 0, size: size || 0.2, fl: (flY || 0) + 0.012, rx: Math.random() * 6, ry: Math.random() * 6, sp: (Math.random() - 0.5) * 6, grav: kind === 'chip' ? 7 : 0, drag: 0.985, grow: 0, wob: 0 }, o || {}));
}
const _tq = new THREE.Quaternion(), _tz = new THREE.Quaternion(), _te = new THREE.Euler(), _ts = new THREE.Vector3(), _tm = new THREE.Matrix4(), _zA = new THREE.Vector3(0, 0, 1);
function stepTrails(dt) {
  const sec = Math.min(0.05, dt / 1000);
  for (const kind in TR.pools) {
    const P = TR.pools[kind]; if (!P.list.length && !P.im.count) continue;
    if (P.im.parent !== scene) { P.list.length = 0; continue; }
    let n = 0; const chip = kind === 'chip';
    P.list = P.list.filter(q => { q.age += dt; return q.age < q.life; });
    for (const q of P.list) {
      q.v.y -= q.grav * sec; q.v.multiplyScalar(q.drag); q.p.addScaledVector(q.v, sec); if (q.wob) q.p.x += Math.sin(q.age * 0.006 + q.rx) * q.wob * sec;
      if (q.p.y < q.fl) { q.p.y = q.fl; if (chip) { q.v.y = Math.abs(q.v.y) * 0.3; q.v.x *= 0.6; q.v.z *= 0.6; q.sp *= 0.5; if (Math.abs(q.v.y) < 0.4) { q.v.set(0, 0, 0); q.sp = 0; q.rx = 0; q.ry = 0; } } else q.v.multiplyScalar(0.5); }
      const k = q.age / q.life, fade = k > 0.75 ? (1 - k) / 0.25 : Math.min(1, q.age / 80);
      if (chip) { q.rx += q.sp * sec; q.ry += q.sp * 0.7 * sec; _te.set(q.rx, q.ry, 0); _tq.setFromEuler(_te); _ts.setScalar(q.size * (k > 0.85 ? (1 - k) / 0.15 : 1)); }
      else { _tz.setFromAxisAngle(_zA, q.rx + q.sp * k); _tq.copy(cam.quaternion).multiply(_tz); _ts.setScalar(q.size * (1 + q.grow * k) * (kind === 'dot' || kind === 'star' ? fade : Math.min(1, fade * 1.5))); }
      _tm.compose(q.p, _tq, _ts); P.im.setMatrixAt(n, _tm); P.im.setColorAt(n, q.c); n++;
    }
    P.im.count = n; P.im.instanceMatrix.needsUpdate = true; if (P.im.instanceColor) P.im.instanceColor.needsUpdate = true;
    needs = true;
  }
}
// drop trail particles behind anyone wearing a trail who is moving
const TRAILS = {
  t_sparkle: { kind: 'star', every: 0.22, f: (p, c) => trEmit('star', p, new THREE.Vector3((Math.random() - 0.5) * 0.4, 0.4 + Math.random() * 0.6, (Math.random() - 0.5) * 0.4), c, 900, 0.16 + Math.random() * 0.1, 0, { drag: 0.95 }) },
  t_hearts: { kind: 'heart', every: 0.3, f: (p, c) => trEmit('heart', p, new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.6 + Math.random() * 0.5, (Math.random() - 0.5) * 0.3), c, 1400, 0.18 + Math.random() * 0.08, 0, { drag: 0.97, sp: 0, rx: (Math.random() - 0.5) * 0.5 }) },
  t_bubbles: { kind: 'ring', every: 0.26, f: (p, c) => trEmit('ring', p, new THREE.Vector3((Math.random() - 0.5) * 0.2, 0.45 + Math.random() * 0.4, (Math.random() - 0.5) * 0.2), c, 1900, 0.14 + Math.random() * 0.14, 0, { drag: 0.98, wob: 0.6, sp: 0 }) },
  t_fire: { kind: 'dot', every: 0.1, f: (p, c) => trEmit('dot', p, new THREE.Vector3((Math.random() - 0.5) * 0.3, 1.0 + Math.random() * 0.8, (Math.random() - 0.5) * 0.3), c, 520, 0.36 + Math.random() * 0.14, 0, { drag: 0.93, grow: -0.7 }) },
  t_chips: { kind: 'chip', every: 0.4, f: (p, c, flY) => trEmit('chip', p, new THREE.Vector3((Math.random() - 0.5) * 1.2, 1.8 + Math.random() * 1.2, (Math.random() - 0.5) * 1.2), c, 1600, 1, flY) },
  t_cards: { kind: 'suit', every: 0.3, f: (p, c) => trEmit(Math.random() < 0.5 ? 'suitS' : 'suitH', p, new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.55 + Math.random() * 0.4, (Math.random() - 0.5) * 0.3), Math.random() < 0.5 ? '#f4f4f4' : '#ff3b45', 1300, 0.2, 0, { drag: 0.97, sp: 0, rx: (Math.random() - 0.5) * 0.4 }) },
  t_rainbow: { kind: 'dot', every: 0.09, f: (p, c) => trEmit('dot', p, new THREE.Vector3(0, 0.05, 0), c, 1500, 0.34, 0, { drag: 1, sp: 0 }) }
};
function trailFor(av, dt) {
  const id = av.userData.trail, T0 = TRAILS[id]; if (!T0 || !av.visible) return;
  const u = av.userData, pos = av.position; if (!u._tl) { u._tl = pos.clone(); u._ti = 0; return; }
  const d = Math.hypot(pos.x - u._tl.x, pos.z - u._tl.z); if (d > 6) { u._tl.copy(pos); return; }
  u._acc = (u._acc || 0) + d; u._tl.copy(pos); if (u._acc < T0.every) return; u._acc = 0;
  const cols = (SHOP.BY[id] || {}).cols || ['#ffffff'], col = id === 't_rainbow' ? cols[(u._ti++) % cols.length] : cols[Math.floor(Math.random() * cols.length)];
  const p = new THREE.Vector3(pos.x + (Math.random() - 0.5) * 0.35, pos.y + (id === 't_rainbow' ? 0.35 : 0.15 + Math.random() * 0.25), pos.z + (Math.random() - 0.5) * 0.35);
  T0.f(p, col, pos.y);
}

/* ---------- animated look parts (propeller, wings, dragon, halo, jetpack flames) ---------- */
function stepLookParts(av, t) {
  const fun = av.userData.fun; if (!fun || !fun.length || !av.visible) return;
  const u = av.userData, moving = u._mv || 0;
  for (const f of fun) {
    if (f.k === 'spin') f.o.rotation.y += f.v * 0.016 * (1 + moving * 2);
    else if (f.k === 'bob') f.o.position.y = f.y + Math.sin(t * 0.003) * 0.03;
    else if (f.k === 'wag') f.o.rotation.z = Math.sin(t * 0.008) * 0.6;
    else if (f.k === 'flap') f.o.rotation.y = f.s * (0.5 + Math.sin(t * (moving ? 0.014 : 0.004)) * (moving ? 0.45 : 0.15));
    else if (f.k === 'flapw') f.o.rotation.x = Math.sin(t * 0.02) * 0.7;
    else if (f.k === 'orbit') { f.o.rotation.y = t * 0.0012; f.o.position.y = 1.05 + Math.sin(t * 0.0025) * 0.1; }
    else if (f.k === 'flame') { const s = moving ? 1 + Math.random() * 0.5 : 0.25 + Math.random() * 0.1; f.o.scale.set(1, s, 1); f.o.position.y = -0.4 - s * 0.12; }
    else if (f.k === 'zz') { f.o.position.y = 1.32 + ((t * 0.0004) % 1) * 0.3; f.o.material.opacity = 1 - ((t * 0.0004) % 1); f.o.lookAt(cam.position); }
    else if (f.k === 'glint' && Math.random() < 0.02) { const p = av.position.clone(); p.y += f.y * av.scale.y + (Math.random() - 0.5) * 0.2; p.x += (Math.random() - 0.5) * 0.6; p.z += (Math.random() - 0.5) * 0.6; trEmit('star', p, new THREE.Vector3(0, 0.1, 0), '#d8f6ff', 500, 0.14, 0, { sp: 2 }); }
  }
}

/* ---------- pranks ---------- */
// a target is you ('me'), a real player (their id) or a floor guest ({guest: name})
function tgtOf(t) {
  if (t === 'me') return me ? { av: me, me: true } : null;
  if (t && t.guest) { const g = typeof C5 !== 'undefined' && C5 && C5.list.find(x => x.name === t.guest); return g ? { g } : null; }
  const e = peers.get(t); return e ? { av: e.av } : null;
}
function tgtPos(T, out) { if (T.av) return out.copy(T.av.position); return out.set(T.g.x, (T.g.h || 0) + (T.g.y || 0), T.g.z); }
const tgtScale = T => T.av ? (T.av.userData.base || T.av.scale.x) : 1.15, tgtYaw = T => T.av ? T.av.rotation.y : T.g.ry;
const pranks = [];   // effects stuck on someone for a while
// the nearest person in front of you to throw at: real players first, then floor guests
function prankTarget() {
  if (!me || seated || bd) return null;
  const fx = Math.sin(me.rotation.y), fz = Math.cos(me.rotation.y); let best = null, bs = 1e9;
  const look = (x, y, z, cand) => { const dx = x - mePos.x, dz = z - mePos.z, d = Math.hypot(dx, dz); if (d > 9 || d < 0.3 || Math.abs(y - meY) > 1.6) return; const dot = (dx * fx + dz * fz) / d, s = d - dot * 3 + (cand.guest ? 1.5 : 0); if (s < bs) { bs = s; best = cand; } };
  for (const [id, e] of peers) if (e.av.visible) look(e.av.position.x, e.av.position.y, e.av.position.z, { to: id, name: e.name });
  if (typeof C5 !== 'undefined' && C5) for (const g of C5.list) look(g.x, g.h || 0, g.z, { guest: g.name, name: g.name });
  return best;
}
// throw: something flies from the thrower to the target, then the prank sticks on them
function prankHit(from, to, kind) {
  if (!scene) return false;
  const T = tgtOf(to); if (!T) return false;
  const F = from ? tgtOf(from) : null, it = SHOP.BY[kind] || { secs: 5 };
  const dest = () => { const p = tgtPos(T, new THREE.Vector3()); p.y += 1.05 * tgtScale(T); return p; };
  const land = () => prankStick(T, kind, it.secs * 1000);
  if (!F || !F.av) { land(); return true; }
  const start = F.av.userData.hand ? F.av.userData.hand.getWorldPosition(new THREE.Vector3()) : F.av.position.clone().add(new THREE.Vector3(0, 1.2, 0));
  if (kind === 'k_shrink') {   // a ray, not a throw
    const beam = new THREE.Mesh(fg('beam', () => new THREE.CylinderGeometry(0.03, 0.03, 1, 8, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5)), new THREE.MeshBasicMaterial({ color: 0x7af0ff, transparent: true, toneMapped: false, depthWrite: false }));
    scene.add(beam); sfx('zap', start);
    pfx.push({ t0: performance.now(), dur: 450, f: k => { const d = dest(); beam.position.copy(start); beam.lookAt(d); beam.scale.set(1 + k, 1 + k, start.distanceTo(d)); beam.material.opacity = 1 - k * 0.6; }, end: () => { scene.remove(beam); beam.material.dispose(); land(); } });
    return true;
  }
  if (kind === 'k_whoopee') {   // the cushion slides along the floor to their feet
    const cu = cushion(); const s0 = F.av.position.clone(); s0.y += 0.06; cu.position.copy(s0); scene.add(cu); sfx('whoosh', s0);
    pfx.push({ t0: performance.now(), dur: 500, f: k => { const d = tgtPos(T, new THREE.Vector3()); d.y += 0.06; cu.position.lerpVectors(s0, d, k); cu.rotation.y = k * 8; }, end: () => { scene.remove(cu); dropGeo(cu); land(); } });
    return true;
  }
  const ob = projectile(kind); ob.position.copy(start); scene.add(ob); sfx('whoosh', start);
  const d0 = dest(), dur = Math.max(380, Math.min(900, start.distanceTo(d0) * 90));
  pfx.push({ t0: performance.now(), dur, f: k => { const d = dest(); ob.position.lerpVectors(start, d, k); ob.position.y += Math.sin(k * Math.PI) * Math.min(2, start.distanceTo(d) * 0.18); ob.rotation.x = k * 9; ob.rotation.z = k * 5; }, end: () => { scene.remove(ob); dropGeo(ob); land(); } });
  return true;
}
function cushion() { const g = new THREE.Group(); const m = new THREE.Mesh(fg('cush', () => new THREE.SphereGeometry(0.28, 20, 12)), std('#ff6fa8', 0.35)); m.scale.set(1, 0.22, 1); g.add(m); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.1, 10), std('#ff6fa8', 0.35)); n.position.set(0, 0.02, 0.3); n.rotation.x = Math.PI / 2; g.add(n); return g; }
function projectile(kind) {
  const g = new THREE.Group(), add = (geo, mat, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (sx) m.scale.set(sx, sy || sx, sz || sx); g.add(m); return m; };
  if (kind === 'k_pie') { add(new THREE.CylinderGeometry(0.2, 0.16, 0.07, 22), std('#c98a45', 0.7)); add(new THREE.SphereGeometry(0.19, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#fffaf0', 0.6), 0, 0.03, 0, 1, 0.45, 1); add(new THREE.SphereGeometry(0.04, 10, 8), std('#d3122b', 0.3), 0, 0.12, 0); }
  else if (kind === 'k_water') { add(new THREE.SphereGeometry(0.15, 18, 14), avMat('wb', () => new THREE.MeshPhysicalMaterial({ color: 0x3aa0ff, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.85 })), 0, 0, 0, 1, 1.15, 1); }
  else if (kind === 'k_snow') add(new THREE.IcosahedronGeometry(0.11, 1), std('#ffffff', 0.9));
  else if (kind === 'k_stink') { add(new THREE.SphereGeometry(0.09, 14, 10), avMat('stb', () => new THREE.MeshPhysicalMaterial({ color: 0x9be36b, roughness: 0.1, transparent: true, opacity: 0.8 }))); add(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), std('#5a3a1a', 0.7), 0, 0.1, 0); }
  else if (kind === 'k_glitter') { add(new THREE.SphereGeometry(0.12, 14, 10), std('#c86bff', 0.2, { metalness: 0.8 })); add(new THREE.TorusGeometry(0.04, 0.012, 6, 12), M.gold || std('#e9bd55', 0.2, { metalness: 1 }), 0, 0.12, 0); }
  else if (kind === 'k_clown') { const cs = ['#e8121c', '#ffd23f', '#1f75fe', '#2fa84f']; for (let k = 0; k < 5; k++) add(new THREE.SphereGeometry(0.06, 10, 8), std(cs[k % 4], 0.4), Math.cos(k) * 0.07, Math.sin(k * 2) * 0.07, Math.sin(k) * 0.07); }
  else if (kind === 'k_chicken') { add(new THREE.SphereGeometry(0.1, 14, 10), std('#fdfdf8', 0.7), 0, 0, 0, 1, 1.3, 1); }
  else if (kind === 'k_slime') add(new THREE.SphereGeometry(0.15, 14, 10), std('#4fe03a', 0.15));
  else if (kind === 'k_ink') add(new THREE.SphereGeometry(0.12, 14, 10), std('#111118', 0.2));
  else if (kind === 'k_dizzy') { add(new THREE.CylinderGeometry(0.05, 0.08, 0.2, 12), std('#c86bff', 0.1, { metalness: 0.3 })); add(new THREE.SphereGeometry(0.035, 8, 6), std('#ffe680', 0.4), 0, 0.12, 0); }
  else if (kind === 'k_party') { add(new THREE.ConeGeometry(0.09, 0.24, 12), std('#ffd23f', 0.4), 0, 0, 0, 1, 1, 1); }
  else add(new THREE.SphereGeometry(0.1, 12, 10), std('#ffffff', 0.5));
  return g;
}
// what sticks on the target. Meshes are placed in the target's own body coordinates and follow them around.
function prankStick(T, kind, ms) {
  const grp = new THREE.Group(); scene.add(grp);
  const add = (geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) m.scale.set(sx, sy || sx, sz || sx); grp.add(m); return m; };
  const at = () => { const p = tgtPos(T, new THREE.Vector3()); return p; }, head = () => { const p = at(); p.y += 1.0 * tgtScale(T); return p; }, flY = at().y;
  const e = { T, grp, kind, t0: performance.now(), ms, tick: null };
  const say = txt => { if (T.av) peerSay(T.me ? 'me' : [...peers.entries()].find(x => x[1].av === T.av)?.[0], txt); };
  if (kind === 'k_pie') {
    const cr = std('#fffaf0', 0.55); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; add(new THREE.SphereGeometry(0.13, 12, 10), cr, Math.cos(a) * 0.17, 0.93 + Math.sin(a) * 0.14, 0.42, 0, 0, 0, 1, 1, 0.45); } add(new THREE.SphereGeometry(0.2, 16, 12), cr, 0, 0.93, 0.44, 0, 0, 0, 1, 0.9, 0.4); add(new THREE.SphereGeometry(0.045, 10, 8), std('#d3122b', 0.3), 0.05, 1.03, 0.52);
    const drips = []; for (let k = 0; k < 4; k++) drips.push(add(new THREE.CapsuleGeometry(0.025, 0.08, 3, 6), cr, -0.15 + k * 0.1, 0.72, 0.45));
    burst(head(), 30, ['#fffaf0', '#f4e6c8', '#c98a45'], 1.8, 900, 4, 0.05, false, flY); sfx('splat', head());
    e.tick = k => drips.forEach((d, i) => { d.position.y = 0.72 - ((k * 3 + i * 0.27) % 1) * 0.12; d.scale.y = 1 + ((k * 3 + i * 0.27) % 1); });
  } else if (kind === 'k_water') {
    burst(head(), 60, ['#3aa0ff', '#9fd8ff', '#ffffff'], 2.4, 1100, 5, 0.05, false, flY); sfx('splash', head());
    const wet = add(new THREE.CapsuleGeometry(0.47, 0.5, 6, 16), avMat('wet', () => new THREE.MeshPhysicalMaterial({ color: 0x6fc3ff, transparent: true, opacity: 0.22, roughness: 0, clearcoat: 1, depthWrite: false })), 0, 0.72, 0, 0, 0, 0, 1.02, 1.02, 0.94);
    e.tick = (k, dt) => { if (Math.random() < 0.25) { const p = at(), s = tgtScale(T); p.x += (Math.random() - 0.5) * 0.9 * s / 1.25; p.z += (Math.random() - 0.5) * 0.9 * s / 1.25; p.y += (0.3 + Math.random() * 0.9) * s; trEmit('dot', p, new THREE.Vector3(0, -1.5, 0), '#5ab4ff', 500, 0.06, flY, { grav: 4 }); } wet.material.opacity = 0.22 * (1 - k); };
  } else if (kind === 'k_snow') {
    burst(head(), 40, ['#ffffff', '#e8f4ff'], 1.8, 900, 3, 0.05, false, flY); sfx('puff', head());
    const sn = std('#ffffff', 0.95); for (let k = 0; k < 5; k++) add(new THREE.IcosahedronGeometry(0.06 + Math.random() * 0.04, 0), sn, (Math.random() - 0.5) * 0.4, 1.36 + Math.random() * 0.06, (Math.random() - 0.5) * 0.3);
  } else if (kind === 'k_whoopee') {
    const cu = cushion(); cu.position.set(0, 0.04, 0.05); grp.add(cu); sfx('pfft', at());
    let did = false; e.tick = k => { if (!did && k > 0.15) { did = true; cu.scale.set(1.1, 0.3, 1.1); for (let i = 0; i < 6; i++) { const p = at(); p.y += 0.3; p.x += (Math.random() - 0.5) * 0.6; p.z += (Math.random() - 0.5) * 0.6; trEmit('puff', p, new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.4, (Math.random() - 0.5) * 0.8), '#d9e6c8', 1400, 0.5, flY, { grow: 1.2, drag: 0.94 }); } } };
    say('PFFFFT!');
  } else if (kind === 'k_stink') {
    const cm = avMat('stink', () => new THREE.MeshBasicMaterial({ color: 0x8fd16a, transparent: true, opacity: 0.32, depthWrite: false })), puffs = [];
    for (let k = 0; k < 8; k++) puffs.push(add(fg('pf', () => new THREE.SphereGeometry(0.2, 12, 10)), cm, 0, 0.6, 0));
    const flies = []; for (let k = 0; k < 3; k++) flies.push(add(new THREE.SphereGeometry(0.025, 6, 4), std('#111', 0.4), 0, 1, 0));
    sfx('puff', head());
    e.tick = (k, dt, t) => { puffs.forEach((p, i) => { const a = t * 0.0012 + i * 0.8; p.position.set(Math.cos(a) * 0.55, 0.3 + (i % 4) * 0.3 + Math.sin(t * 0.002 + i) * 0.08, Math.sin(a) * 0.55); p.scale.setScalar(0.9 + Math.sin(t * 0.003 + i) * 0.25); }); flies.forEach((f, i) => { const a = t * 0.006 * (i + 1) + i * 2; f.position.set(Math.cos(a) * 0.35, 1.5 + Math.sin(a * 1.7) * 0.1, Math.sin(a) * 0.35); }); };
    say('Ew!');
  } else if (kind === 'k_glitter') {
    burst(head(), 90, ['#ff4fa3', '#ffd84f', '#7af0ff', '#c86bff', '#ffffff'], 2.6, 1600, 1.4, 0.04, true, flY); sfx('magic', head());
    e.tick = () => { if (Math.random() < 0.5) { const p = at(), s = tgtScale(T); p.x += (Math.random() - 0.5) * 1.1 * s / 1.25; p.z += (Math.random() - 0.5) * 1.1 * s / 1.25; p.y += Math.random() * 1.6 * s / 1.25; trEmit('star', p, new THREE.Vector3(0, 0.15, 0), ['#ff4fa3', '#ffd84f', '#7af0ff', '#c86bff', '#ffffff'][Math.floor(Math.random() * 5)], 600, 0.12, flY, { sp: 3 }); } };
  } else if (kind === 'k_clown') {
    poof(head(), flY); sfx('honk', head());
    add(new THREE.SphereGeometry(0.09, 16, 12), std('#e8121c', 0.2), 0, 0.9, 0.47);
    const cs = ['#e8121c', '#ffd23f', '#1f75fe', '#2fa84f', '#ff4fa3', '#ff8c1a']; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, r = k % 2 ? 0.36 : 0.44; add(fg('afro', () => new THREE.SphereGeometry(0.15, 10, 8)), std(cs[k % cs.length], 0.85), Math.cos(a) * r, 1.3 + (k % 3) * 0.07, Math.sin(a) * r * 0.8 - 0.05); }
    add(new THREE.TorusGeometry(0.1, 0.022, 6, 16, Math.PI), std('#e8121c', 0.3), 0, 0.84, 0.44, 0, 0, Math.PI, 1.4, 1, 1);
    for (const sx of [-0.16, 0.16]) add(new THREE.CircleGeometry(0.07, 14), std('#ffffff', 0.6, { transparent: true, opacity: 0.85 }), sx, 1.08, 0.42);
    say('Honk honk!');
  } else if (kind === 'k_shrink') {
    poof(head(), flY); sfx('shrink', head());
    if (T.av) { const u = T.av.userData; if (!u.base) u.base = T.av.scale.x; u.shrinkUntil = performance.now() + ms; }
    else { e.label = true; }
    say(T.av ? 'Hey! Tiny me!' : 'Hey!');
  } else if (kind === 'k_slime' || kind === 'k_ink' || kind === 'k_dizzy' || kind === 'k_party') {
    const C2 = { k_slime: ['#6dff4a', '#2fbf1a', '#b6ff9a'], k_ink: ['#111111', '#26262e', '#000000'], k_dizzy: ['#c86bff', '#7a3cff', '#ffb3ff'], k_party: ['#ff4d6d', '#ffd23f', '#3ec1ff', '#7cf06b'] }[kind];
    burst(head(), 70, C2, 2.2, 1100, 5, 0.05, false, flY); sfx(kind === 'k_party' ? 'puff' : 'splat', head());
    if (kind === 'k_slime') { const sm = std('#4fe03a', 0.15, { transparent: true, opacity: 0.85 }); for (let k = 0; k < 6; k++) add(new THREE.SphereGeometry(0.1 + Math.random() * 0.06, 10, 8), sm, (Math.random() - 0.5) * 0.6, 0.9 + Math.random() * 0.5, 0.35 + Math.random() * 0.1); }
    say({ k_slime: 'Slimed!', k_ink: 'Ink!', k_dizzy: 'Whoaaa...', k_party: 'Party!' }[kind]);
  } else if (kind === 'k_chicken') {
    poof(head(), flY); sfx('cluck', head());
    for (let i = 0; i < 20; i++) { const p = head(); trEmit('puff', p, new THREE.Vector3((Math.random() - 0.5) * 2, Math.random() * 1.5, (Math.random() - 0.5) * 2), '#ffffff', 1200, 0.16, flY, { grav: 1, sp: 4 }); }
    const r = std('#e8121c', 0.4), y = std('#ffb020', 0.4), w = std('#fdfdf8', 0.7);
    for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(0.08, 10, 8), r, 0, 1.38 + (k === 1 ? 0.06 : 0), -0.12 + k * 0.12, 0, 0, 0, 0.6, 1, 1);
    add(new THREE.ConeGeometry(0.07, 0.16, 10), y, 0, 0.86, 0.5, Math.PI / 2); add(new THREE.SphereGeometry(0.05, 10, 8), r, 0, 0.75, 0.45, 0, 0, 0, 1, 1.4, 0.8);
    const wings = []; for (const sx of [-1, 1]) wings.push(add(new THREE.SphereGeometry(0.22, 12, 10), w, sx * 0.5, 0.7, -0.02, 0, 0, 0, 0.35, 0.8, 0.9));
    for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(0.12, 10, 8), w, (k - 1) * 0.1, 0.75 + Math.abs(k - 1) * 0.05, -0.5, -0.5, 0, (k - 1) * 0.5, 0.5, 1.4, 0.5);
    for (const sx of [-1, 1]) add(new THREE.ConeGeometry(0.06, 0.1, 3), y, sx * 0.18, 0.02, 0.1, 0, 0, Math.PI);
    e.tick = (k, dt, t) => { wings.forEach((wg, i) => { wg.rotation.z = (i ? -1 : 1) * (0.3 + Math.abs(Math.sin(t * 0.02)) * 0.5); }); if (Math.random() < 0.004) say('Bawk!'); };
    say('Bawk bawk!');
  }
  pranks.push(e); needs = true;
}
function poof(p, flY) { burst(p, 40, ['#ffffff', '#f2f2f2', '#dfe4ea'], 2, 800, 0.5, 0.07, false, flY); for (let i = 0; i < 8; i++) trEmit('puff', p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6)), new THREE.Vector3((Math.random() - 0.5) * 1.2, (Math.random() - 0.2) * 1.2, (Math.random() - 0.5) * 1.2), '#ffffff', 700, 0.5, flY, { grow: 1, drag: 0.9 }); }
function stepPranks(t, dt) {
  for (let i = pranks.length - 1; i >= 0; i--) {
    const e = pranks[i], k = (performance.now() - e.t0) / e.ms, T = e.T;
    const gone = T.av ? !T.av.parent : (typeof C5 === 'undefined' || !C5 || !C5.list.includes(T.g));
    if (k >= 1 || gone) { scene.remove(e.grp); dropGeo(e.grp); pranks.splice(i, 1); continue; }
    tgtPos(T, e.grp.position); e.grp.rotation.y = tgtYaw(T); const s = tgtScale(T) * (T.av ? T.av.scale.x / (T.av.userData.base || T.av.scale.x) : 1), rig = typeof RIG !== 'undefined' ? RIG : { up: 1, legH: 0 }; e.grp.position.y += rig.legH * s; e.grp.scale.setScalar(s * rig.up * (k > 0.92 ? Math.max(0.01, (1 - k) / 0.08) : 1));
    e.grp.visible = T.av ? T.av.visible : true;
    if (e.tick) e.tick(k, dt, t);
  }
  // shrink and hop are applied to the avatar itself
  const avs = [me, ...[...peers.values()].map(x => x.av)];
  for (const av of avs) { if (!av) continue; const u = av.userData; if (!u.base) continue; const want = u.shrinkUntil > performance.now() ? u.base * 0.45 : u.base; av.scale.setScalar(av.scale.x + (want - av.scale.x) * Math.min(1, dt / 120)); if (Math.abs(av.scale.x - u.base) < 0.002 && !(u.shrinkUntil > performance.now())) { av.scale.setScalar(u.base); u.base = 0; } }
}

function stepFun(t, dt) {
  if (rainM) { rainM.color.setHSL((t * 0.00012) % 1, 0.85, 0.55); rainM.emissive.setHSL((t * 0.00012) % 1, 0.9, 0.35); needs = true; }
  const avs = me ? [me] : []; for (const e of peers.values()) avs.push(e.av);
  for (const av of avs) {
    const u = av.userData; if (!u.fun && !u.trail) continue;
    const lp = u._lp || (u._lp = av.position.clone()), mv = Math.hypot(av.position.x - lp.x, av.position.z - lp.z) / Math.max(1, dt) * 1000; lp.copy(av.position); u._mv = mv > 0.4 ? 1 : 0;
    if (u.fun && u.fun.length) { stepLookParts(av, t); needs = true; }
    if (u.trail) trailFor(av, dt);
  }
  if (pranks.length) stepPranks(t, dt);
  stepTrails(dt);
}
function funApi() {
  return { playCele, get myCele() { return (me && me.userData.cele) || null; }, playProp, prankHit, prankTarget, get funInfo() { const pools = {}; for (const k in TR.pools) pools[k] = TR.pools[k].list.length; return { pranks: pranks.map(e => ({ kind: e.kind, me: !!e.T.me, guest: e.T.g ? e.T.g.name : null })), pools, pfx: pfx.length, shrunk: !!(me && me.userData.shrinkUntil > performance.now()), meScale: me ? +me.scale.x.toFixed(3) : 0, myTrail: me ? me.userData.trail || null : null }; } };
}

/* ---------- expressions: swap the eyes and mouth ---------- */
function funExpr(g, id, H) {
  const pups = g.children.filter(o => o.name === 'pup'), eyes = g.children.filter(o => o.name === 'eye'), smile = g.children.find(o => o.name === 'smile');
  const blk = std('#121212', 0.2), lid = n => H(new THREE.SphereGeometry(0.104, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), std('#f0c9a8', 0.6), eyes[n].position.x, 0.985, 0.37, 0.25, 0, 0, 1, 1, 0.62);
  const mouth = (geo, x, y, z, rz, sx) => { if (smile) smile.visible = false; return H(geo, blk, x, y, z, 0, 0, rz || 0, sx || 1, 1, 1); };
  if (id === 'ex_smirk') { if (smile) { smile.rotation.z = Math.PI + 0.35; smile.position.x = 0.04; smile.scale.set(0.9, 0.7, 1); } pups.forEach(p => { p.position.x += 0.02; }); }
  if (id === 'ex_cool') { [0, 1].forEach(n => { const l = lid(n); const bc = g.children[0].material.color ? '#' + g.children[0].material.color.getHexString() : '#ffffff'; l.material = std(bc, 0.4); l.rotation.x = 0.55; }); if (smile) { smile.scale.set(0.8, 0.5, 1); smile.rotation.z = Math.PI + 0.15; } }
  if (id === 'ex_sleepy') { pups.forEach(p => { p.visible = false; }); eyes.forEach(e => { e.scale.set(1, 0.18, 0.6); e.material = blk; e.position.y = 0.96; }); mouth(new THREE.TorusGeometry(0.04, 0.014, 6, 14), 0, 0.83, 0.43); const z = H(fg('zz', () => new THREE.PlaneGeometry(0.18, 0.18)), new THREE.MeshBasicMaterial({ map: symbolTex('z', '#cfe6ff'), transparent: true, depthWrite: false }), 0.32, 1.32, 0.2); g.userData.fun.push({ o: z, k: 'zz' }); }
  if (id === 'ex_wink') { const r = eyes.find(e => e.position.x > 0), rp = pups.find(p => p.position.x > 0); if (r && rp) { rp.visible = false; r.scale.set(1, 0.16, 0.6); r.material = blk; r.position.y = 0.97; } if (smile) smile.rotation.z = Math.PI + 0.2; }
  if (id === 'ex_hyped') { pups.forEach(p => p.scale.setScalar(1.3)); const m = mouth(new THREE.SphereGeometry(0.08, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0, 0.85, 0.42); m.scale.set(1.1, 1, 0.5); H(new THREE.CircleGeometry(0.035, 12), std('#ff5a6e', 0.5), 0, 0.81, 0.455); }
  if (id === 'ex_stars') { pups.forEach(p => { p.visible = false; H(fg('star5e', () => new THREE.ExtrudeGeometry(starShape(0.07, 0.03, 5), { depth: 0.01, bevelEnabled: false })), std('#ffd23f', 0.3, { emissive: '#7a5a00' }), p.position.x, 0.975, 0.43); }); if (smile) smile.scale.set(1.3, 1.3, 1); }
  if (id === 'ex_grumpy') { for (const sx of [-1, 1]) H(new THREE.BoxGeometry(0.14, 0.025, 0.02), blk, sx * 0.16, 1.1, 0.43, 0, 0, sx * 0.35); if (smile) { smile.rotation.z = 0; smile.position.y = 0.8; smile.scale.set(0.8, 0.6, 1); } }
}
/* ---------- suits: a shell that hugs the body below the face ---------- */
function bodyShell(y0, y1, k) { const pts = []; for (let i = 0; i <= 16; i++) { const y = y0 + (y1 - y0) * i / 16, r = y >= 0.47 && y <= 0.97 ? 0.46 : y < 0.47 ? Math.sqrt(Math.max(0, 0.2116 - (0.47 - y) ** 2)) : Math.sqrt(Math.max(0, 0.2116 - (y - 0.97) ** 2)); pts.push(new THREE.Vector2(r * k + 0.005, y)); } return new THREE.LatheGeometry(pts, 36); }
function funSuit(g, id, H, top) {
  const it = SHOP.BY[id], col = it.col, cm = id === 's_gold' ? std(col, 0.18, { metalness: 1 }) : std(col, id === 's_puffer' ? 0.35 : 0.75, { side: THREE.DoubleSide });
  const sh = H(fg('shell' + id, () => bodyShell(0.12, 0.79, 1.045)), cm, 0, 0, 0, 0, 0, 0, 1, 1, 0.92);
  const gold = M.gold || std('#e9bd55', 0.2, { metalness: 1 }), white = std('#f4f1e8', 0.6);
  if (id === 's_hoodie') { H(new THREE.TorusGeometry(0.4, 0.07, 10, 28, Math.PI * 1.2), cm, 0, 0.98, -0.05, Math.PI / 2 - 0.3, 0, Math.PI * 0.9 + Math.PI, 1, 1, 0.9); H(new THREE.SphereGeometry(0.44, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), cm, 0, 1.0, -0.12, -0.5, 0, 0, 1.03, 1, 1); for (const sx of [-0.06, 0.06]) H(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 5), white, sx, 0.66, 0.465); H(new THREE.BoxGeometry(0.34, 0.14, 0.03), cm, 0, 0.42, 0.44, -0.15); }
  if (id === 's_letter') { for (const sx of [-1, 1]) H(new THREE.BoxGeometry(0.05, 0.62, 0.02), white, sx * 0.03, 0.47, 0.465, 0, 0, 0); H(new THREE.TorusGeometry(0.44, 0.03, 6, 30), white, 0, 0.18, 0, Math.PI / 2, 0, 0, 1, 1, 0.9); H(fg('L', () => new THREE.ExtrudeGeometry((() => { const q = new THREE.Shape(); q.moveTo(0, 0); q.lineTo(0.12, 0); q.lineTo(0.12, 0.04); q.lineTo(0.04, 0.04); q.lineTo(0.04, 0.16); q.lineTo(0, 0.16); return q; })(), { depth: 0.01, bevelEnabled: false })), std('#ffd23f', 0.5), -0.3, 0.5, 0.39, 0, -0.5, 0); }
  if (id === 's_puffer') { for (let k = 0; k < 5; k++) H(new THREE.TorusGeometry(k === 0 ? 0.37 : 0.485, 0.04, 8, 36), cm, 0, 0.22 + k * 0.13, 0, Math.PI / 2, 0, 0, 1, 1, 0.92); H(new THREE.BoxGeometry(0.02, 0.62, 0.02), std('#222', 0.4), 0, 0.47, 0.48); }
  if (id === 's_tux' || id === 's_gold') { const lap = id === 's_tux' ? std('#2a2b31', 0.35) : std('#fff3c4', 0.25, { metalness: 0.6 }); H(new THREE.SphereGeometry(0.3, 20, 14), white, 0, 0.6, 0.27, 0, 0, 0, 0.75, 1.15, 0.55); for (const sx of [-1, 1]) H(new THREE.BoxGeometry(0.09, 0.42, 0.02), lap, sx * 0.14, 0.62, 0.43, 0, sx * -0.35, sx * 0.3); for (const y of [0.42, 0.53]) H(new THREE.SphereGeometry(0.02, 8, 6), id === 's_tux' ? gold : std('#111', 0.3), 0, y, 0.47); H(new THREE.ConeGeometry(0.07, 0.14, 4), std('#111', 0.4), -0.06, 0.76, 0.44, 0, 0, Math.PI / 2); H(new THREE.ConeGeometry(0.07, 0.14, 4), std('#111', 0.4), 0.06, 0.76, 0.44, 0, 0, -Math.PI / 2);
    if (id === 's_tux') for (const sx of [-1, 1]) H(new THREE.BoxGeometry(0.14, 0.42, 0.03), cm, sx * 0.1, 0.05, -0.43, 0.25, 0, sx * 0.12); }
  if (id === 's_robe') { H(new THREE.CylinderGeometry(0.49, 0.62, 0.55, 30, 1, true), cm, 0, 0.12, 0, 0, 0, 0, 1, 1, 0.92); H(new THREE.TorusGeometry(0.48, 0.03, 6, 30), gold, 0, 0.42, 0, Math.PI / 2, 0, 0, 1, 1, 0.92); for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3; H(fg('star5', () => new THREE.ExtrudeGeometry(starShape(0.05, 0.022, 5), { depth: 0.01, bevelEnabled: false })), funGlowM('#ffd84f'), Math.sin(a) * 0.5, 0.2 + (k % 3) * 0.16, Math.cos(a) * 0.47, 0, a, 0); } }
  return sh;
}
/* ---------- celebrations (V): everyone nearby sees them ---------- */
function playCele(who, id) {
  const av = who === 'me' ? me : (peers.get(who) || {}).av; if (!av || !av.visible || av.userData.celeOn) return null;
  const bean = av.userData.bean || av, t0 = performance.now(), flY = av.position.y, by = bean.position.y, done = () => { av.userData.celeOn = false; bean.rotation.set(0, 0, 0); bean.position.y = by; };
  av.userData.celeOn = true;
  if (id === 'c_dance') { sfx('beat', av.position); pfx.push({ t0, dur: 3200, f: k => { bean.rotation.y = Math.sin(k * Math.PI * 8) * 0.6; bean.rotation.z = Math.sin(k * Math.PI * 16) * 0.15; bean.position.y = by + Math.abs(Math.sin(k * Math.PI * 16)) * 0.12; if (Math.random() < 0.05) { const p = av.position.clone(); p.y += 2; floatSprite(p, '♪', ['#ffd84f', '#7af0ff', '#ff4fa3'][Math.floor(Math.random() * 3)], 1400, 1.2, 0.32); } }, end: done }); return 'Victory dance!'; }
  if (id === 'c_flip') { sfx('whoosh', av.position); pfx.push({ t0, dur: 1100, f: k => { const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; bean.rotation.x = -e * Math.PI * 2; bean.position.y = by + Math.sin(k * Math.PI) * 1.3; }, end: () => { done(); const p = av.position.clone(); p.y += 0.1; burst(p, 30, ['#ffffff', '#dfe4ea'], 1.4, 700, 2, 0.05, false, flY); } }); return 'Backflip!'; }
  if (id === 'c_mic') {
    const mic = new THREE.Group(); mic.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.22, 10), std('#222', 0.3))); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), std('#b8bec8', 0.25, { metalness: 0.9 })); hd.position.y = 0.13; mic.add(hd); scene.add(mic);
    const p0 = av.position.clone().add(new THREE.Vector3(Math.sin(av.rotation.y) * 0.6, 1.4, Math.cos(av.rotation.y) * 0.6));
    pfx.push({ t0, dur: 1600, f: k => { const h = k < 0.35 ? 0 : Math.min(1, (k - 0.35) / 0.35); mic.position.set(p0.x, p0.y - h * h * (p0.y - flY - 0.05), p0.z); mic.rotation.z = h * 1.5; bean.rotation.x = k < 0.35 ? -0.15 : 0; }, end: () => { sfx('boom', p0); ringPulse(new THREE.Vector3(p0.x, flY + 0.05, p0.z), '#ffd84f', 2.2, 700, true); setTimeout(() => { scene.remove(mic); dropGeo(mic); }, 1800); done(); } });
    return 'MIC DROP.';
  }
  if (id === 'c_rain') { sfx('cash', av.position); pfx.push({ t0, dur: 2600, f: k => { if (k < 0.85) for (let i = 0; i < 2; i++) { const p = av.position.clone(); p.x += (Math.random() - 0.5) * 2.4; p.z += (Math.random() - 0.5) * 2.4; p.y += 3.4; trEmit('chip', p, new THREE.Vector3(0, -1, 0), CHIP_COLS[Math.floor(Math.random() * CHIP_COLS.length)], 2200, 1, flY); } bean.rotation.y = k * Math.PI * 4; }, end: done }); return 'Chip shower!'; }
  av.userData.celeOn = false; return null;
}

// ---------- the FELT Boutique storefront (big lobby update): a landmark shop on the Grand Promenade, front-left corner ----------
// a two-window store front facing the fountain, mannequins in the windows wearing the showpieces, a lit marquee,
// striped awnings, a red carpet with velvet ropes, and a giant gold top hat turning on the roof. Click it to open the shop.
const STORE5 = { x: -42.6, z: 116.5, w: 11, d: 9.6, h: 6.6 };
function boutiqueStore5() {
  const S = STORE5, ry = Math.PI / 2, F = S.d / 2;   // local +z is the store front (world +x)
  const g = tableGroup(S.x, S.z, { kind: 'shop', store: true, stand: [S.d / 2 + 2.6, 0] }); g.rotation.y = ry; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone();
  const { brass } = mat5();
  const wallM = new THREE.MeshPhysicalMaterial({ color: 0x13161c, roughness: 0.35, clearcoat: 0.7 });
  const trimM = new THREE.MeshStandardMaterial({ color: 0xe9e1d0, roughness: 0.4 });
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xdff2ff, roughness: 0.03, transparent: true, opacity: 0.16, depthWrite: false });
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  // the shell: side walls, back, roof, and the interior floor and ceiling glow
  box(0.3, S.h, S.d, wallM, -S.w / 2, S.h / 2, 0); box(0.3, S.h, S.d, wallM, S.w / 2, S.h / 2, 0); box(S.w, S.h, 0.3, wallM, 0, S.h / 2, -F);
  box(S.w + 0.6, 0.4, S.d + 0.6, trimM, 0, S.h + 0.2, 0.15);
  // the long side walls people walk past: cream pilasters, brass lines and two lit posters on each
  const poster = (k, name, sub, a, b) => { const t = canvasTex(360, 560, (c, W, H) => { const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.fillStyle = '#fff'; c.globalAlpha = 0.14; c.beginPath(); c.arc(W / 2, 250, 140, 0, 7); c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#f3dc9c'; if (!k) { c.fillRect(112, 150, 136, 150); c.beginPath(); c.ellipse(W / 2, 302, 124, 22, 0, 0, 7); c.fill(); c.fillStyle = '#b8182c'; c.fillRect(112, 258, 136, 26); } else { for (const d of [-1, 1]) { c.beginPath(); c.moveTo(W / 2, 248); c.lineTo(W / 2 + d * 118, 180); c.quadraticCurveTo(W / 2 + d * 136, 248, W / 2 + d * 118, 316); c.closePath(); c.fill(); } c.beginPath(); c.arc(W / 2, 248, 28, 0, 7); c.fill(); }
    c.fillStyle = '#fff'; c.font = '700 62px "Cormorant Garamond", Georgia, serif'; c.fillText(name, W / 2, 440); c.font = '600 24px Inter, Arial'; c.fillText(sub, W / 2, 486); }); return new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); };
  const ads = [poster(0, 'Top hats', 'ONLY AT THE BOUTIQUE', '#1d2b57', '#0b1024'), poster(1, 'Dress up', 'OUTFITS FOR WINNERS', '#7a1230', '#2a0612')];
  for (const s of [-1, 1]) { const X = s * (S.w / 2 + 0.15); for (const z of [-F + 0.35, 0, F - 0.35]) { box(0.16, S.h, 0.62, trimM, X + s * 0.08, S.h / 2, z); box(0.22, 0.3, 0.7, brass, X + s * 0.09, 0.15, z); box(0.22, 0.16, 0.7, brass, X + s * 0.09, S.h - 0.5, z); } for (const y of [0.32, 1.0, S.h - 0.24]) box(0.06, 0.06, S.d, brass, X + s * 0.03, y, 0);
    [-1, 1].forEach((q, i) => { const z = q * S.d / 4; box(0.1, 4.1, 2.72, brass, X + s * 0.05, 3.4, z); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 3.88), ads[i]); m.rotation.y = s * Math.PI / 2; m.position.set(X + s * 0.11, 3.4, z); g.add(m); }); }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(S.w - 0.4, S.d - 0.4), new THREE.MeshPhysicalMaterial({ color: 0xf3ece0, roughness: 0.2, clearcoat: 1 })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; g.add(fl);
  const lid = new THREE.Mesh(new THREE.PlaneGeometry(S.w - 0.4, S.d - 0.4), new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false })); lid.rotation.x = Math.PI / 2; lid.position.y = S.h - 0.05; g.add(lid);
  // back wall: lit shelves of hats and boxes
  const shelfM = new THREE.MeshBasicMaterial({ color: 0xffe3b0, toneMapped: false });
  const cols = [0xd62839, 0x1f75fe, 0xe9bd55, 0x2fa84f, 0x8f7bff, 0xff7ab8, 0xf4f1ea];
  for (let r = 0; r < 3; r++) { box(S.w - 1.2, 0.06, 0.6, shelfM, 0, 1.3 + r * 1.35, -F + 0.5);
    for (let k = 0; k < 7; k++) { const x = -4.2 + k * 1.4, c = cols[(k + r * 3) % cols.length], m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0.2 });
      if ((k + r) % 3 === 0) { const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.32, 16), m), br = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 20), m); hb.position.set(x, 1.52 + r * 1.35, -F + 0.5); br.position.set(x, 1.36 + r * 1.35, -F + 0.5); g.add(hb, br); }
      else { const bx = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.42), m); bx.position.set(x, 1.55 + r * 1.35, -F + 0.5); g.add(bx); const rb = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.44), brass); rb.position.copy(bx.position); g.add(rb); } } }
  // the facade: piers, a center doorway, two big windows, the marquee band
  const fz = F + 0.05;
  for (const x of [-S.w / 2 + 0.35, -1.45, 1.45, S.w / 2 - 0.35]) { box(0.7, S.h, 0.5, trimM, x, S.h / 2, fz); box(0.78, 0.3, 0.58, brass, x, 0.15, fz); }
  box(S.w, 1.7, 0.5, wallM, 0, S.h - 0.85, fz);
  for (const sx of [-1, 1]) { const cx = sx * (S.w / 4 + 0.36), ww = S.w / 2 - 2.2;
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(ww, 3.9), glassM); gl.position.set(cx, 2.55, fz); g.add(gl);
    box(ww, 0.6, 0.6, trimM, cx, 0.3, fz); box(ww + 0.1, 0.08, 0.1, brass, cx, 4.52, fz + 0.2); box(ww + 0.1, 0.08, 0.1, brass, cx, 0.62, fz + 0.2);
    // the window display: a stage and two mannequins on turning pedestals
    const st = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.4, 2.2), new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 0.5 })); st.position.set(cx, 0.2, F - 1.3); g.add(st);
    const looks = sx < 0 ? [{ body: 'b_gold', hat: 'h_dcrown', extra: 'x_dragon', suit: 's_tux', face: 'f_goldshades' }, { body: 'b_galaxy', hat: 'h_wizard', extra: 'x_wings', expr: 'ex_stars' }]
      : [{ body: 'b_chrome', hat: 'h_halo', extra: 'x_jetpack', suit: 's_puffer', expr: 'ex_cool' }, { body: 'b_rainbow', hat: 'h_jester', ears: 'e_unicorn', suit: 's_letter', expr: 'ex_wink' }];
    looks.forEach((lk, k) => { const px = cx + (k ? 1 : -1) * ww * 0.24, ped = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.2, 32), brass); ped.position.set(px, 0.5, F - 1.3); g.add(ped);
      let a; try { a = avatar(lk, {}); } catch (e) { return; } a.userData.dyn = true; a.position.set(px, 0.6, F - 1.3); a.scale.setScalar(1.15); g.add(a); const ph = k + sx * 2; anim.push(t => { a.rotation.y = Math.sin(t * 0.0005 + ph) * 0.9; }); });
    // the awning: a striped canopy with a scalloped edge
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(ww + 0.4, 1.5), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, transparent: true, alphaTest: 0.5, roughness: 0.8, map: canvasTex(512, 160, (c, W, H) => { c.clearRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f4efe4' : '#0f6b5a'; c.fillRect(i * W / 12, 0, W / 12 + 1, H - 34); c.beginPath(); c.arc(i * W / 12 + W / 24, H - 34, W / 24, 0, Math.PI); c.fill(); } }) }));
    aw.position.set(cx, 4.55, fz + 0.75); aw.rotation.x = -0.95; g.add(aw); }
  // the doorway: brass frame and a glowing inside, so it reads as open
  const dw = 2.2; box(dw, 4.2, 0.1, lite ? new THREE.MeshBasicMaterial({ color: 0xffe9c2, toneMapped: false }) : new THREE.MeshBasicMaterial({ map: shopIn6() }), 0, 2.1, fz - 0.3);
  if (!lite) { const gl = new THREE.MeshPhysicalMaterial({ color: 0xdff2ee, roughness: 0.03, transparent: true, opacity: 0.07, depthWrite: false });   // glass double doors with brass rails and pull handles
    for (const s of [-1, 1]) { box(dw / 2 - 0.03, 4.1, 0.05, gl, s * dw / 4, 2.05, fz); for (const y of [0.12, 4.08]) box(dw / 2 - 0.03, 0.16, 0.08, brass, s * dw / 4, y, fz); box(0.05, 4.1, 0.08, brass, s * 0.04, 2.05, fz); const h = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 1.1, 6, 14), brass); h.position.set(s * 0.17, 1.75, fz + 0.12); g.add(h); for (const y of [1.25, 2.25]) box(0.03, 0.03, 0.1, brass, s * 0.17, y, fz + 0.07); } }
  box(dw + 0.3, 0.2, 0.6, brass, 0, 4.3, fz); for (const sx of [-1, 1]) box(0.16, 4.2, 0.6, brass, sx * (dw / 2 + 0.07), 2.1, fz);
  // the marquee: the name in gold, with a soft neon edge
  const nameM = new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, map: canvasTex(1400, 260, (c, W, H) => { c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 150px "Cormorant Garamond", Georgia, serif'; c.shadowColor = '#ffcf6a'; c.shadowBlur = 26; c.fillStyle = '#f6d27a'; c.fillText('B O U T I Q U E', W / 2, H * 0.42); c.shadowBlur = 0; c.font = '600 46px Inter, Arial'; c.fillStyle = '#7fe0c8'; c.fillText('OUTFITS  \u00B7  PROPS  \u00B7  PRANKS  \u00B7  CELEBRATIONS', W / 2, H * 0.84); }) });
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(S.w - 1.2, (S.w - 1.2) * 260 / 1400), nameM); nm.position.set(0, S.h - 0.85, fz + 0.27); g.add(nm);
  const neonM = new THREE.MeshBasicMaterial({ color: 0x7fe0c8, toneMapped: false }); box(S.w, 0.06, 0.06, neonM, 0, S.h - 0.02, fz + 0.27); box(S.w, 0.06, 0.06, neonM, 0, S.h - 1.68, fz + 0.27);
  // the landmark: a giant gold top hat on the roof, slowly turning, with a few chips circling it
  const hat = new THREE.Group(); hat.position.set(0, S.h + 0.4, 0.6); g.add(hat);
  const blk = new THREE.MeshPhysicalMaterial({ color: 0x15161a, roughness: 0.25, clearcoat: 1 });
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 2.4, 40), blk); crown.position.y = 1.4; hat.add(crown);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.14, 48), blk); brim.position.y = 0.22; hat.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.37, 1.37, 0.45, 40), brass); band.position.y = 0.6; hat.add(band);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.06, 40), brass); top.position.y = 2.62; hat.add(top);
  hat.rotation.z = 0.12;
  const orb = new THREE.Group(); hat.add(orb);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 24), new THREE.MeshStandardMaterial({ color: cols[k], emissive: cols[k], emissiveIntensity: 0.35, roughness: 0.3 })); c.position.set(Math.cos(a) * 2.9, 1.4, Math.sin(a) * 2.9); c.rotation.x = Math.PI / 2; c.rotation.z = a; orb.add(c); }
  anim.push(t => { hat.rotation.y = t * 0.0004; orb.rotation.y = -t * 0.0011; hat.position.y = S.h + 0.4 + Math.sin(t * 0.0012) * 0.12; });
  // the red carpet and the velvet ropes
  const cz = F + 3.6, carpet = new THREE.Mesh(new THREE.PlaneGeometry(dw + 0.6, 6.4), new THREE.MeshStandardMaterial({ color: 0x8a1020, roughness: 0.9 })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.015, cz); g.add(carpet);
  const ropeM = new THREE.MeshStandardMaterial({ color: 0x9a1428, roughness: 0.6 }), posts = [];
  for (const sx of [-1, 1]) { for (let k = 0; k < 3; k++) { const lz = F + 1.4 + k * 2.2, px = sx * (dw / 2 + 0.75); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 12), brass); p.position.set(px, 0.5, lz); g.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), brass); b.position.set(px, 1.04, lz); g.add(b); const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 16), brass); ft.position.set(px, 0.03, lz); g.add(ft); posts.push([px, lz]);
      if (k) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.035, 8, 20, Math.PI), ropeM); r.rotation.set(0, Math.PI / 2, Math.PI); r.scale.set(1, 0.3, 1); r.position.set(px, 0.96, lz - 1.1); g.add(r); } } }
  // this week's drop on an easel by the door
  try { const wk = SHOP.weekly && SHOP.weekly(Date.now()), it = wk && wk.drop && SHOP.BY[wk.drop];
    const ez = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(it ? it.name.toUpperCase() : 'NEW EVERY WEEK', '#f6d27a', 600, 400, it ? 'THIS WEEK ONLY' : 'featured shelf inside') }));
    ez.position.set(dw / 2 + 2.3, 1.45, F + 1.2); ez.rotation.y = -0.35; g.add(ez); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.5, 8), brass); leg.position.set(dw / 2 + 2.3, 0.75, F + 1.15); g.add(leg); posts.push([dw / 2 + 2.3, F + 1.2]); } catch (e) { }
  hoverRing(g, 3.2, 3.2); g.userData.ring.position.z = F + 2.6;
  shadowy(g);
  // walls you can't walk through: the store body, the posts and the easel (local -> world: (lx, lz) -> (x + lz, z - lx))
  solids.push({ x: S.x, z: S.z, rx: S.d / 2 + 0.35, rz: S.w / 2 + 0.2 });
  for (const [lx, lz] of posts) solids.push({ x: S.x + lz, z: S.z - lx, r: 0.25 });
  return g;
}

// looking in through the shop door: a warm aisle, lit shelves of hats and boxes either side, a counter at the back
function shopIn6() {
  return canvasTex(512, 976, (g, W, H) => {
    const vx = W / 2, vy = H * 0.52, p = (x, y, d) => [vx + (x - vx) / d, vy + (y - vy) / d], quad = (a, c) => { g.fillStyle = c; g.beginPath(); a.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); }, D = 3.2, rn = rng5(9);
    quad([[0, 0], [W, 0], p(W, 0, D), p(0, 0, D)], '#e9d9b8'); quad([[0, H], [W, H], p(W, H, D), p(0, H, D)], '#7a5230'); quad([[0, 0], p(0, 0, D), p(0, H, D), [0, H]], '#1c5a4c'); quad([[W, 0], p(W, 0, D), p(W, H, D), [W, H]], '#1c5a4c'); quad([p(0, 0, D), p(W, 0, D), p(W, H, D), p(0, H, D)], '#2a7663');
    for (let i = 1; i < 9; i++) { const d = 1 + (D - 1) * i / 9; g.strokeStyle = 'rgba(60,36,18,.5)'; g.lineWidth = 3 / d; g.beginPath(); g.moveTo(...p(0, H, d)); g.lineTo(...p(W, H, d)); g.stroke(); }
    const C = ['#f0c35a', '#d8344c', '#7b4fd6', '#f4efe4', '#3aa0e8', '#ff8a3c', '#4ecb8f']; for (const s of [0, W]) for (let r = 0; r < 5; r++) { const y = H * (0.2 + r * 0.15), a = p(s, y, 1.02), b = p(s, y, D - 0.1); g.strokeStyle = '#e6bd62'; g.lineWidth = 5; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); for (let k = 0; k < 9; k++) { const d = 1.08 + k * 0.23, q = p(s, y, d), w = 30 / d, h = (34 + rn() * 34) / d; g.fillStyle = C[rn() * 7 | 0]; g.beginPath(); g.roundRect(q[0] - (s ? w : 0), q[1] - h, w, h, 5 / d); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(q[0] - (s ? w : 0) + 3 / d, q[1] - h + 3 / d, w * 0.25, h - 6 / d); } }
    g.fillStyle = '#5a3216'; g.beginPath(); g.roundRect(vx - 62, vy + 62, 124, 74, 6); g.fill(); g.fillStyle = '#e6bd62'; g.fillRect(vx - 66, vy + 56, 132, 9); g.fillStyle = '#f0c35a'; g.font = '700 26px Georgia'; g.textAlign = 'center'; g.fillText('OPEN', vx, vy - 30);
    for (let i = 0; i < 4; i++) { const q = p(vx, 30, 1.1 + i * 0.6), r = 120 / (1 + i * 0.7), l = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); l.addColorStop(0, 'rgba(255,244,214,.95)'); l.addColorStop(0.25, 'rgba(255,226,160,.4)'); l.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = l; g.fillRect(0, 0, W, H); }
  });
}
