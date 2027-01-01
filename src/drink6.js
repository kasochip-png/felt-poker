/* ---------------- Drinks that do something (Jan 1): eight real glasses on the bar, tap one and it goes to your hand ----------------
   Each one changes you for a while, and everyone nearby sees it. The server says yes, takes the chips for the golden one and
   tells the room ('lobby.emote', kind 'drink'); this file only draws. DRINKS6 here and DRINKS in server/comp.js must match. */
const DRINKS6 = [
  { k: 'espresso', name: 'Espresso', does: 'run faster', col: 0x2a1208, glass: 'cup', ms: 90000, v: 1.5 },
  { k: 'soda', name: 'Fizzy Cola', does: 'bubbles', col: 0x3a1c10, glass: 'tall', ms: 90000 },
  { k: 'mojito', name: 'Mint Cooler', does: 'mint breeze', col: 0x7fdc78, glass: 'tall', ms: 90000 },
  { k: 'martini', name: 'Sparkling Cider', does: 'confetti trail', col: 0xf2c24a, glass: 'cone', ms: 90000 },
  { k: 'cocoa', name: 'Hot Cocoa', does: 'cozy steam', col: 0x6a3b1e, glass: 'mug', ms: 90000 },
  { k: 'berry', name: 'Big Berry', does: 'grow huge', col: 0xe0327a, glass: 'tall', ms: 90000, size: 1.5 },
  { k: 'lemon', name: 'Tiny Lemon', does: 'shrink small', col: 0xffe14a, glass: 'shot', ms: 90000, size: 0.55 },
  { k: 'gold', name: 'Liquid Gold', does: 'turn to gold', col: 0xffc43a, glass: 'goblet', ms: 180000, cost: 5000 }
];
const DR6 = { on: new Map(), tray: null, me: null, f: 1, M: null }, drBy6 = k => DRINKS6.find(d => d.k === k);
function drMat6() {
  return DR6.M || (DR6.M = { glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false }), white: new THREE.MeshStandardMaterial({ color: 0xfaf6ee, roughness: 0.35 }), red: new THREE.MeshStandardMaterial({ color: 0xc8202f, roughness: 0.4 }), gold: new THREE.MeshStandardMaterial({ color: 0xffc83d, metalness: 1, roughness: 0.18, emissive: 0x4a2c00 }), straw: new THREE.MeshStandardMaterial({ color: 0xff4f6a, roughness: 0.5 }), leaf: new THREE.MeshStandardMaterial({ color: 0x3fae4e, roughness: 0.6, side: THREE.DoubleSide }), lemon: new THREE.MeshStandardMaterial({ color: 0xffe65a, roughness: 0.5 }), berry: new THREE.MeshStandardMaterial({ color: 0x5a1fb0, roughness: 0.3 }), ice: new THREE.MeshStandardMaterial({ color: 0xeaf8ff, roughness: 0.1, transparent: true, opacity: 0.75 }) });
}
// one glass, standing on y = 0
function glass6(d) {
  const g = new THREE.Group(), m = drMat6(), liq = new THREE.MeshStandardMaterial({ color: d.col, roughness: 0.15, emissive: d.col, emissiveIntensity: 0.22 }), L = (pts, mt, n) => P6(g, new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n || 24), mt, 0, 0, 0);
  if (d.glass === 'tall') {
    L([[0, 0.005], [0.06, 0.005], [0.075, 0.25]], m.glass); L([[0, 0.015], [0.055, 0.015], [0.068, 0.2], [0, 0.2]], liq); P6(g, new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8), m.straw, 0.025, 0.2, 0, { rz: -0.16 });
    for (const [x, z, r] of [[-0.02, 0.02, 0.4], [0.025, -0.02, 1.1]]) P6(g, new THREE.BoxGeometry(0.04, 0.04, 0.04), m.ice, x, 0.2, z, { ry: r, rx: 0.3 });
    if (d.k === 'mojito') for (let i = 0; i < 4; i++) P6(g, new THREE.SphereGeometry(0.03, 10, 6).scale(1, 0.2, 0.6), m.leaf, Math.cos(i * 1.6) * 0.03, 0.235, Math.sin(i * 1.6) * 0.03, { ry: -i * 1.6, rz: 0.5 });
    if (d.k === 'berry') for (let i = 0; i < 5; i++) P6(g, new THREE.SphereGeometry(0.022, 10, 8), m.berry, Math.cos(i * 1.256) * 0.035, 0.225, Math.sin(i * 1.256) * 0.035);
  } else if (d.glass === 'cone') { L([[0, 0], [0.06, 0], [0.06, 0.008], [0.01, 0.014], [0.008, 0.14], [0.045, 0.2], [0.05, 0.32]], m.glass); L([[0, 0.15], [0.038, 0.195], [0.044, 0.29], [0, 0.29]], liq); }
  else if (d.glass === 'mug') { L([[0, 0], [0.08, 0], [0.085, 0.17], [0.074, 0.17], [0.072, 0.15]], m.red); P6(g, new THREE.TorusGeometry(0.045, 0.013, 8, 20), m.red, 0.095, 0.085, 0); L([[0, 0.15], [0.073, 0.15]], liq); for (const [x, z] of [[0, 0], [0.03, 0.02], [-0.03, 0.015], [0, -0.03]]) P6(g, new THREE.SphereGeometry(0.032, 10, 8), m.white, x, 0.165, z); }
  else if (d.glass === 'cup') { L([[0, 0], [0.1, 0.006], [0.105, 0.016], [0.05, 0.012], [0, 0.012]], m.white); L([[0, 0.014], [0.035, 0.014], [0.062, 0.1], [0.055, 0.1], [0.05, 0.085]], m.white); P6(g, new THREE.TorusGeometry(0.026, 0.008, 8, 18), m.white, 0.07, 0.06, 0); L([[0, 0.088], [0.052, 0.088]], liq); }
  else if (d.glass === 'shot') { L([[0, 0], [0.042, 0], [0.055, 0.13]], m.glass); L([[0, 0.014], [0.04, 0.014], [0.05, 0.1], [0, 0.1]], liq); P6(g, new THREE.CylinderGeometry(0.04, 0.04, 0.012, 20), m.lemon, 0.05, 0.13, 0, { rx: Math.PI / 2 }); }
  else { L([[0, 0], [0.07, 0], [0.07, 0.012], [0.018, 0.03], [0.016, 0.11], [0.06, 0.15], [0.075, 0.27], [0.066, 0.27], [0.05, 0.16]], m.gold, 32); L([[0, 0.245], [0.068, 0.245]], liq); }
  g.userData.dyn = true; return g;
}
// the tray: every glass is its own thing to tap, with a card in front that says what it does
function drinkTray6(x, y, z, ry, extra) {
  const g = new THREE.Group(), { gold } = mats6(), n = DRINKS6.length, w = 0.3; g.position.set(x, y, z); g.rotation.y = ry; g.userData.dyn = true; add(g);
  P6(g, rbox6(n * w + 0.16, 0.035, 0.5, 0.015), nero6(), 0, 0.018, 0.02); P6(g, rbox6(n * w + 0.2, 0.02, 0.54, 0.01), gold, 0, 0.008, 0.02);
  if (!DR6.tex) DR6.tex = canvasTex(n * 256, 192, (c, W, H) => { DRINKS6.forEach((d, i) => { const X = i * 256; c.fillStyle = d.cost ? '#3b2703' : '#14100c'; c.fillRect(X, 0, 256, H); c.strokeStyle = '#e9c26a'; c.lineWidth = 7; c.strokeRect(X + 6, 6, 244, H - 12); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; const q = d.name.split(' '); c.font = '800 46px Inter, Arial'; if (q.length > 1) { c.fillText(q[0], X + 128, 42, 226); c.fillText(q[1], X + 128, 88, 226); } else c.fillText(d.name, X + 128, 64, 226); c.fillStyle = d.cost ? '#ffd766' : '#8fe3ff'; c.font = '700 34px Inter, Arial'; c.fillText(d.cost ? fmt6(d.cost) + ' chips' : d.does, X + 128, 142, 228); }); });
  const cm = new THREE.MeshBasicMaterial({ map: DR6.tex, toneMapped: false }), list = [];
  DRINKS6.forEach((d, i) => {
    const o = new THREE.Group(); o.position.set((i - (n - 1) / 2) * w, 0.036, 0); o.userData = Object.assign({ kind: 'drink', d: d.k, label: d.name + ': ' + d.does, dyn: true }, extra || {}); g.add(o);
    const a = glass6(d); a.scale.setScalar(1.25); a.position.z = -0.06; o.add(a); o.userData.g = a;
    const q = new THREE.PlaneGeometry(0.276, 0.207), uv = q.attributes.uv; for (let k = 0; k < 4; k++) uv.setX(k, (i + uv.getX(k)) / n); P6(o, q, cm, 0, 0.1, 0.2, { rx: -0.35 });
    const hit = P6(o, new THREE.CylinderGeometry(0.125, 0.11, 0.44, 10), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, 0.2, -0.06); hit.castShadow = false;
    picks.push(o); list.push(o);
  });
  return { g, list };
}
const fmt6 = v => v.toLocaleString('en-US');
// the round bar: the tray is set down beside your stool, between it and the next one
function barTray6(st) {
  barTrayOff6(); if (!st) return; const a = barAng6(st), r = BAR5.r - 0.18; DR6.tray = drinkTray6(BAR5.x + Math.cos(a) * r, 1.125, BAR5.z + Math.sin(a) * r, Math.PI / 2 - a); needs = true;
}
const barAng6 = st => Math.atan2(st.z - BAR5.z, st.x - BAR5.x) + Math.PI / 6;
function barTrayOff6() { const T0 = DR6.tray; if (!T0) return; DR6.tray = null; scene.remove(T0.g); for (const o of T0.list) { const i = picks.indexOf(o); if (i >= 0) picks.splice(i, 1); } needs = true; }
// on a wide screen the help card covers the right side, so the glasses sit to the left
const barPan6 = () => innerWidth > innerHeight * 1.2 ? 1.15 : 0;
function barCam6(st, toPos, lookAt) { const a = barAng6(st), c = Math.cos(a), s = Math.sin(a), q = barPan6(), R1 = q ? 6.6 : 9.1; toPos.set(BAR5.x + c * R1 + s * q, q ? 2.6 : 3.5, BAR5.z + s * R1 - c * q); lookAt.set(BAR5.x + c * 3.5 + s * q, 1.15, BAR5.z + s * 3.5 - c * q); }
// someone took a drink. id 'me' or a player's id
function drinkOn6(id, k) {
  const d = drBy6(k); if (!d) return null; const was = DR6.on.get(id); if (was && was.g && was.g.parent) was.g.parent.remove(was.g);
  const e = { d, until: performance.now() + d.ms, t0: performance.now(), next: 0, av: null, g: null }; DR6.on.set(id, e); drGold6(id, was && was.d, d);
  const av = id === 'me' ? me : (peers.get(id) || {}).av; if (av) { const p = av.position.clone(); p.y += 1.6; burst(p, 46, ['#ffffff', '#' + new THREE.Color(d.col).getHexString(), '#ffd84f'], 1.8, 1100, 0.9, 0.05, false, av.position.y); sfx('pop', p); }
  needs = true; return d.name;
}
// gold on, gold off: only the figure is made again, where it stands
function drGold6(id, a, b) {
  if (!!(a && a.cost) === !!(b && b.cost)) return; const pe = peers.get(id), o = id === 'me' ? me : pe && pe.av; if (!o || !o.parent) return;
  const n = avatar(drLook6(id, id === 'me' ? myLook : JSON.parse(pe.lk)), { seed: id === 'me' ? myName : pe.name }); n.position.copy(o.position); n.rotation.copy(o.rotation); n.scale.copy(o.scale); n.visible = o.visible;
  o.parent.add(n); o.parent.remove(o); if (o.userData.rig) rigState(n, o.userData.rig.state); if (id === 'me') me = n; else pe.av = n;
}
const drLook6 = (id, look) => { const e = DR6.on.get(id); return e && e.d.cost ? Object.assign({}, look || {}, { body: 'b_gold', cc: null }) : look; };
const drSpeed6 = () => { const e = DR6.on.get('me'); return e && e.d.v && !(PK5.run || pkStand) ? e.d.v : 1; };   // the Sky Run is timed, so no coffee there
function drinkStep6(t, dt) {
  const ef = DR6.on.get('me'); let want = ef && ef.d.size && !PK5.run ? ef.d.size : 1;
  if (Math.abs(DR6.f - want) > 0.002) { DR6.f += (want - DR6.f) * (1 - Math.exp(-dt / 220)); if (Math.abs(DR6.f - want) < 0.003) DR6.f = want; if (me && !seated) me.scale.setScalar(1.25 * DR6.f); needs = true; }
  else if (me && !seated && DR6.f !== 1 && me.scale.x !== 1.25 * DR6.f) me.scale.setScalar(1.25 * DR6.f);
  for (const [id, e] of DR6.on) {
    const pe = id === 'me' ? null : peers.get(id), av = id === 'me' ? me : pe && pe.av, left = e.until - t;
    if (left <= 0 || (id !== 'me' && !pe)) { DR6.on.delete(id); if (e.g && e.g.parent) e.g.parent.remove(e.g); if (av && id !== 'me' && e.d.size) av.scale.setScalar(1.25); drGold6(id, e.d, null); needs = true; continue; }
    if (!av || !av.visible) continue;
    if (e.av !== av || !e.g || e.g.parent !== av) { if (e.g && e.g.parent) e.g.parent.remove(e.g); e.av = av; e.g = glass6(e.d); e.g.position.set(0.62, 0.55, 0.3); e.g.scale.setScalar(1.15); av.add(e.g); }
    { const k = ((t - e.t0 + 4200) % 7000) / 7000, s = k > 0.86 ? Math.sin((k - 0.86) / 0.14 * Math.PI) : 0; e.g.rotation.z = s * 0.7; e.g.position.y = 0.55 + s * 0.32; e.g.position.x = 0.62 - s * 0.22; }   // a sip now and then
    if (id !== 'me' && e.d.size && !pe.sit) av.scale.setScalar(1.25 * (1 + (e.d.size - 1) * Math.min(1, (t - e.t0) / 700)));
    if (t < e.next || (id !== 'me' && cam.position.distanceToSquared(av.position) > 900)) continue;
    const sc = av.scale.x / 1.25, p0 = av.position, r = () => Math.random() - 0.5, moved = e.lp ? Math.hypot(p0.x - e.lp.x, p0.z - e.lp.z) : 0, fl = p0.y; e.lp = p0.clone(); const top = p0.y + 1.9 * sc, from = e.next; needs = true;
    for (let n = 0; n < 4; n++) { const p = p0.clone();   // a slow computer draws fewer frames: catch up so it looks as full there
    if (e.d.k === 'espresso') { e.next = t + 90; if (moved > 0.05) { p.x += r() * 0.4; p.z += r() * 0.4; p.y += 0.12; trEmit('puff', p, new THREE.Vector3(r() * 0.5, 0.5, r() * 0.5), '#ffffff', 520, 0.3, fl, { grow: 1.1, drag: 0.94 }); } }
    else if (e.d.k === 'soda') { e.next = t + 210; p.set(p.x + r() * 0.7, top - 0.4, p.z + r() * 0.7); trEmit('ring', p, new THREE.Vector3(r() * 0.2, 0.7, r() * 0.2), ['#9fe8ff', '#ffffff', '#ffc9a0'][Math.floor(Math.random() * 3)], 1900, 0.14 + Math.random() * 0.16, fl, { drag: 0.99, wob: 0.7, sp: 0 }); }
    else if (e.d.k === 'mojito') { e.next = t + 170; const a = t * 0.0022 + Math.random() * 6; p.set(p.x + Math.cos(a) * 0.75 * sc, p.y + (0.3 + Math.random() * 1.5) * sc, p.z + Math.sin(a) * 0.75 * sc); trEmit('leaf', p, new THREE.Vector3(-Math.sin(a) * 1.1, 0.35, Math.cos(a) * 1.1), ['#57d66a', '#2fae52', '#b8f59a'][Math.floor(Math.random() * 3)], 1500, 0.17, fl, { drag: 0.985, sp: 5 }); }
    else if (e.d.k === 'martini') { e.next = t + (moved > 0.1 ? 45 : 240); p.set(p.x + r() * 0.6, p.y + 0.5 + Math.random() * sc, p.z + r() * 0.6); trEmit('bit', p, new THREE.Vector3(r() * 1.4, 1.3 + Math.random(), r() * 1.4), ['#ff4fa3', '#ffd84f', '#45c8ff', '#3ddc84', '#a86bff'][Math.floor(Math.random() * 5)], 2300, 0.17, fl, { grav: 1.9, drag: 0.97, sp: 14 }); }
    else if (e.d.k === 'cocoa') { e.next = t + 200; p.set(p.x + r() * 0.35, top, p.z + r() * 0.35); trEmit('puff', p, new THREE.Vector3(r() * 0.15, 0.55, r() * 0.15), '#fff4e4', 1700, 0.3, fl, { drag: 0.99, grow: 1.6, wob: 0.25, sp: 0.4 }); }
    else if (e.d.cost) { e.next = t + 110; p.set(p.x + r() * 1.1, p.y + Math.random() * 2 * sc, p.z + r() * 1.1); trEmit('star', p, new THREE.Vector3(r() * 0.2, 0.35, r() * 0.2), ['#ffd84f', '#fff2b8', '#ffb020'][Math.floor(Math.random() * 3)], 900, 0.16 + Math.random() * 0.12, fl, { sp: 1 }); if (moved > 0.3 && Math.random() < 0.3) trEmit('chip', p, new THREE.Vector3(r(), 1.6, r()), '#e9bd55', 1700, 1, fl); }
    else e.next = t + 1e9;
    if (!from || e.next - t > 1e8 || t - from < (n + 1) * (e.next - t)) break; }
  }
}
