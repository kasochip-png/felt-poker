/* =====================================================================================================
   Blast Off (5.22): the casino's shared crash round as a real rocket launch on the floor.
   A launch pad with a 3D rocket stands by the front doors, with five betting screens in a ring around it.
   Everyone in the casino sees the same round (server/games.js g.crash.*): the rocket rolls up out of the pad
   while bets are open, lights its engine, climbs (the multiplier on every screen climbs with it), and at the
   crash point it explodes, sometimes right on the pad. High rounds carry it up through the sky window in the
   ceiling, where the hatch keeps showing the flight. Sitting at a screen moves the camera behind your seat
   and it follows the rocket up. Reads the round from window.FELT_CRASH (games-ui.js).
   ===================================================================================================== */
const BO5 = { x: 0, z: 56, R: 3.5, ANG: [0, 60, 120, 180, 240] };   // the big update: out in the open right inside the front doors, in front of the bank;   // ring center (5.29: the center stage, straight ahead of the doors), screen radius, screen angles (deg, 0 = +x; the gap at 90 faces the entrance)
let BO = null;
const BO_RKS = 2.1;   // rocket scale (5.29: bigger now it is the centerpiece)
function boClock() { const C = window.FELT_CRASH; return C && C.st ? C : null; }
function boMs(C) { return Date.now() + (C.off || 0) - C.st.t0; }
function boMult(C) { const st = C.st, GM = window.FELT_GAMES; if (st.phase === 'end') return st.point; if (st.phase !== 'run' || !GM) return 1; return GM.crashAt(boMs(C)); }
// how high the rocket's base is above its resting spot, ms after the round starts (a slow lift-off that keeps accelerating)
let BO_CAP = 1e9;   // 5.35: the climb eases out under the ceiling so the rocket never leaves the room (it used to vanish into the hatch around 7x)
// 5.46: a slower climb, so the flight plays out on screen
function boAlt(ms) { if (ms < 700) return 0; const u = (ms - 700) / 1000, raw = 0.045 * u * u + 0.32 * u; return BO_CAP * (1 - Math.exp(-raw / BO_CAP)); }
const boFmt = n => Math.floor(n).toLocaleString('en-US');

function boScreenTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return { cv, c: cv.getContext('2d'), tex }; }
// the small screens on each betting stand
function boDrawTerm(c, W, H, t) {
  const C = boClock(), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0c1230'); g.addColorStop(1, '#03040c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.15 + ((i * 37) % 10) / 20) + ')'; c.fillRect((i * 97) % W, (i * 53 + t / 40) % H, 2, 2); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ff9a3c'; c.font = '900 30px Inter, Arial'; c.fillText('BLAST OFF', W / 2, 32);
  if (!C) { c.fillStyle = '#fff'; c.font = '900 62px Inter, Arial'; c.fillText('READY', W / 2, H / 2 + 6); return; }
  const st = C.st, x = boMult(C);
  if (st.phase === 'bet') {
    const left = Math.max(0, (st.betMs - boMs(C)) / 1000);
    c.fillStyle = '#9fd8ff'; c.font = '800 24px Inter, Arial'; c.fillText('LAUNCH IN', W / 2, H / 2 - 40);
    c.fillStyle = '#fff'; c.font = '900 92px Inter, Arial'; c.fillText(left.toFixed(1), W / 2, H / 2 + 20);
  } else {
    const dead = st.phase === 'end';
    c.shadowColor = dead ? '#ff3b2f' : '#ffd75e'; c.shadowBlur = 26; c.fillStyle = dead ? '#ff5a4f' : '#fff'; c.font = '900 104px Inter, Arial'; c.fillText(x.toFixed(2) + '×', W / 2, H / 2 + 14); c.shadowBlur = 0;
    c.fillStyle = dead ? '#ff8c84' : '#ffd75e'; c.font = '900 26px Inter, Arial'; c.fillText(dead ? (st.point <= 1.0001 ? 'BLEW UP ON THE PAD!' : 'BOOM!') : C.mine && C.mine.id === st.id && !C.paid ? 'YOUR CHIPS: ' + Math.floor(C.mine.amt * x).toLocaleString('en-US') : 'CASH OUT ANY TIME', W / 2, H / 2 - 62);
  }
  c.fillStyle = Math.floor(t / 600) % 2 ? '#3ddc84' : '#1f8a52'; c.beginPath(); c.roundRect(W / 2 - 120, H - 52, 240, 38, 19); c.fill();
  c.fillStyle = '#03140a'; c.font = '900 20px Inter, Arial'; c.fillText(st.count ? st.count + ' PLAYING · SIT DOWN' : 'SIT DOWN TO PLAY', W / 2, H - 32);
}
// the big board on the front wall: multiplier, countdown, who's in and the last rounds
function boDrawBoard(c, W, H, t) {
  const C = boClock(), g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#120a2e'); g.addColorStop(1, '#04040e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.1 + ((i * 31) % 10) / 22) + ')'; c.fillRect((i * 173) % W, (i * 89 + t / 25) % H, 2, 2); }
  c.strokeStyle = '#ff7a2e'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, H - 16);
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.shadowColor = '#ff7a2e'; c.shadowBlur = 20; c.fillStyle = '#ffd2a8'; c.font = '900 54px Inter, Arial'; c.fillText('BLAST OFF', 36, 56); c.shadowBlur = 0;
  c.fillStyle = '#c9b8ff'; c.font = '700 20px Inter, Arial'; c.fillText('Everyone rides the same rocket · cash out before it blows', 38, 98);
  const lw = W * 0.6;
  if (C) {
    const st = C.st, x = boMult(C), dead = st.phase === 'end';
    c.textAlign = 'center';
    if (st.phase === 'bet') { c.fillStyle = '#9fd8ff'; c.font = '800 34px Inter, Arial'; c.fillText('BETS OPEN · LAUNCH IN', lw / 2, 190); c.fillStyle = '#fff'; c.font = '900 150px Inter, Arial'; c.fillText(Math.max(0, (st.betMs - boMs(C)) / 1000).toFixed(1), lw / 2, 300); }
    else { c.shadowColor = dead ? '#ff3b2f' : '#ffd75e'; c.shadowBlur = 40; c.fillStyle = dead ? '#ff5a4f' : '#ffffff'; c.font = '900 168px Inter, Arial'; c.fillText(x.toFixed(2) + '×', lw / 2, 280); c.shadowBlur = 0;
      c.fillStyle = dead ? '#ff8c84' : '#ffd75e'; c.font = '900 34px Inter, Arial'; c.fillText(dead ? (st.point <= 1.0001 ? 'EXPLODED ON THE PAD' : 'BOOM at ' + st.point.toFixed(2) + '×') : 'CLIMBING…', lw / 2, 176); }
    // last rounds
    const hist = (st.hist || []).slice(0, 9); c.font = '800 22px Inter, Arial';
    hist.forEach((v, i) => { const bx = 36 + i * 64; c.fillStyle = v >= 10 ? '#6a3cff' : v >= 2 ? '#1f8a52' : '#8a2020'; c.beginPath(); c.roundRect(bx, H - 74, 58, 38, 10); c.fill(); c.fillStyle = '#fff'; c.fillText(v >= 100 ? Math.round(v) + '×' : v.toFixed(v >= 10 ? 1 : 2), bx + 29, H - 55); });
    // who's in
    c.textAlign = 'left'; c.fillStyle = '#ffd2a8'; c.font = '900 26px Inter, Arial'; c.fillText(st.count ? st.count + ' IN THIS ROUND' : 'NOBODY IN YET', lw + 10, 150);
    (st.players || []).slice(0, 8).forEach((p, i) => { const y = 192 + i * 34; c.fillStyle = p.out ? '#3ddc84' : dead ? '#ff6b5f' : '#fff'; c.font = '700 22px Inter, Arial';
      const nm = String(p.name || 'Player').slice(0, 12); c.fillText(nm, lw + 10, y); c.textAlign = 'right'; c.fillText(p.out ? p.out.toFixed(2) + '× +' + boFmt(Math.floor(p.amt * p.out) - p.amt) : dead ? 'bust' : boFmt(p.amt), W - 36, y); c.textAlign = 'left'; });
  } else { c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 120px Inter, Arial'; c.fillText('1.00×', lw / 2, 280); }
}
// the sky window in the ceiling: stars, and the rocket's flame shrinking away once it's through
function boDrawSky(c, W, H, t, s) {
  const g = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2); g.addColorStop(0, s.flash > 0 ? 'rgb(' + Math.round(40 + 215 * s.flash) + ',' + Math.round(20 + 120 * s.flash) + ',40)' : '#101a4a'); g.addColorStop(1, '#02030c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 120; i++) { const a = i * 2.39996, r = (i * 7.3) % (W / 2); c.fillStyle = 'rgba(255,255,255,' + (0.3 + (i % 7) / 10) + ')'; c.fillRect(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, i % 9 ? 2 : 3, i % 9 ? 2 : 3); }
  if (s.gone > 0) { const r = Math.max(3, 40 / (1 + s.gone / 1500)); const f = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, r * 2.4); f.addColorStop(0, '#fff6d8'); f.addColorStop(0.35, '#ffb03a'); f.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = f; c.beginPath(); c.arc(W / 2, H / 2, r * 2.4, 0, 7); c.fill(); }
  if (s.label) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = s.flash > 0 ? '#fff' : '#ffd75e'; c.font = '900 64px Inter, Arial'; c.fillText(s.label, W / 2, H * 0.8); }
}

const bezelM6 = () => new THREE.MeshStandardMaterial({ color: 0x17191e, roughness: 0.45, metalness: 0.5 });
const BOQ = new THREE.Quaternion(), BOZ = new THREE.Vector3(0, 0, 1);
// the hull built in code: only used if the finished model can't be fetched
function boHull(rk) {
  // the film look: a painted hull with panel seams, rivets and hatches, turned gold bands, glass portholes, ribbed boosters and a real bell
  const put = (o, x, y, z, to) => { o.position.set(x || 0, y || 0, z || 0); (to || rk).add(o); return o; }, cyl = (r0, r1, h, m, open) => new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 48, 1, !!open), m);
  const hull = skin6({ rows: [0.1, 0.24, 0.42, 0.66, 0.88], cols: 6, rivets: 40, hatches: [[0.56, 0.6, 0.1, 0.1], [0.12, 0.38, 0.12, 0.07]] }), cap = skin6({ rows: [0.05, 0.3, 0.58], cols: 5, rivets: 34 }), tube = skin6({ rows: [0.12, 0.36, 0.6, 0.84], cols: 3, rivets: 18 }), nozzle = skin6({ ribs: [[0.05, 0.95, 9]] });
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf3f0ea, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.07, ...hull }), red = new THREE.MeshPhysicalMaterial({ color: 0xc4121f, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05, ...cap }), side = new THREE.MeshPhysicalMaterial({ color: 0xf3f0ea, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2, ...tube });
  const steel = new THREE.MeshStandardMaterial({ color: 0xa9aeb6, metalness: 1, roughness: 0.34, side: THREE.DoubleSide, ...nozzle }), gold = new THREE.MeshStandardMaterial({ color: 0xe6b552, metalness: 1, roughness: 0.22 }), dark = new THREE.MeshStandardMaterial({ color: 0x23262d, metalness: 0.75, roughness: 0.45 }), plain = new THREE.MeshPhysicalMaterial({ color: 0xc4121f, roughness: 0.32, clearcoat: 0.8 });
  const band = (r, y, h, m, to, x) => { const t = Math.min(0.012, h * 0.3); put(cyl(r, r, h, m), x, y, 0, to); for (const q of [-1, 1]) { const e = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 56), m); e.rotation.x = Math.PI / 2; put(e, x, y + q * h / 2, 0, to); } };
  rk.add(turned6([[0.27, 0.0], [0.315, 0.12], [0.335, 0.4], [0.342, 0.9], [0.34, 1.5], [0.32, 2.05]], white)); rk.add(turned6([[0.32, 2.05], [0.296, 2.28], [0.246, 2.52], [0.168, 2.74], [0.085, 2.89], [0.03, 2.95]], red)); rk.add(turned6([[0.09, 2.875], [0.06, 2.95], [0.028, 3.0], [0.018, 3.08], [0, 3.12]], gold));
  band(0.334, 2.05, 0.05, gold); band(0.35, 0.3, 0.05, gold); for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.014, 8, 56), dark); r.rotation.x = Math.PI / 2; put(r, 0, 0.56 + i * 0.026, 0); } put(cyl(0.29, 0.3, 0.08, dark), 0, 0.02, 0);
  // a red stripe each side, and an outside pipe with its brackets
  for (const a of [0.62, -0.62, Math.PI]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.336, 0.3445, 1.12, 6, 1, true, a - 0.055, 0.11), plain); put(st, 0, 1.36, 0); }
  { const pipe = put(cyl(0.014, 0.014, 1.5, steel), Math.sin(2.3) * 0.356, 1.12, Math.cos(2.3) * 0.356); for (const y of [0.5, 0.9, 1.3, 1.7]) put(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.05), dark), pipe.position.x, y, pipe.position.z); }
  const lit = new THREE.MeshBasicMaterial({ color: hot6(0x7fd4ff, 1.5), toneMapped: false });
  for (const [y, k] of [[1.62, 1], [1.4, 0.6], [1.84, 0.6]]) { put(new THREE.Mesh(new THREE.CircleGeometry(0.1 * k, 32), lit), 0, y, 0.344); const w = new THREE.Mesh(new THREE.SphereGeometry(0.1 * k, 24, 12, 0, 6.2832, 0, 1.2), new THREE.MeshPhysicalMaterial({ color: 0xbfe9ff, roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false })); w.rotation.x = Math.PI / 2; w.scale.y = 0.45; put(w, 0, y, 0.33); put(new THREE.Mesh(new THREE.TorusGeometry(0.106 * k, 0.021 * (k + 0.25), 12, 36), gold), 0, y, 0.345); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; put(new THREE.Mesh(new THREE.SphereGeometry(0.007, 6, 5), dark), Math.cos(a) * 0.107 * k, y + Math.sin(a) * 0.107 * k, 0.366); } }
  for (const sx of [-1, 1]) { const bs = put(new THREE.Group(), sx * 0.48, 0, 0); bs.add(turned6([[0.115, 0.06], [0.135, 0.16], [0.14, 0.6], [0.138, 1.12]], side)); bs.add(turned6([[0.138, 1.12], [0.12, 1.29], [0.075, 1.43], [0.025, 1.51], [0, 1.525]], red)); band(0.143, 1.12, 0.035, gold, bs); band(0.143, 0.14, 0.035, gold, bs); band(0.142, 0.98, 0.08, plain, bs);
    for (const y of [0.42, 0.92]) { put(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.07), dark), -sx * 0.14, y, 0, bs); const j = cyl(0.03, 0.03, 0.09, steel); j.rotation.x = Math.PI / 2; put(j, -sx * 0.14, y, 0, bs); } bs.add(turned6([[0.115, -0.1], [0.1, -0.05], [0.075, 0.02], [0.06, 0.07]], steel)); }
  const name = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.62), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: canvasTex(64, 160, (g, w, h) => { g.fillStyle = '#c3101c'; g.font = '900 34px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['F', 'E', 'L', 'T'].forEach((ch, i) => g.fillText(ch, w / 2, 22 + i * 38)); }) }));
  name.position.set(0, 0.95, 0.346); rk.add(name);
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(0.36, -0.2); fin.quadraticCurveTo(0.44, -0.22, 0.44, -0.12); fin.lineTo(0.43, 0.1); fin.quadraticCurveTo(0.36, 0.34, 0, 0.78); fin.lineTo(0, 0);
  const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 3, curveSegments: 10 }); fg.translate(0, 0, -0.015);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, f = put(new THREE.Mesh(fg, plain), Math.cos(a) * 0.32, 0.05, Math.sin(a) * 0.32); f.rotation.y = -a; const e = new THREE.Mesh(new THREE.CapsuleGeometry(0.027, 0.24, 4, 12), gold); e.position.set(0.437, -0.02, 0); f.add(e); for (let k = 0; k < 4; k++) for (const z of [-0.031, 0.031]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), gold); b.position.set(0.05, 0.08 + k * 0.14, z); f.add(b); } }
  rk.add(turned6([[0.285, -0.3], [0.262, -0.2], [0.21, -0.08], [0.165, 0.0]], steel)); { const lip = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.012, 10, 48), gold); lip.rotation.x = Math.PI / 2; put(lip, 0, -0.3, 0); }
  return [white, red, side, steel, gold, dark, plain];
}
function boRocket() {
  const rk = new THREE.Group();
  const fire = new THREE.Group(); fire.position.y = -0.28; rk.add(fire);
  const fo = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.7, 20, 1, true), new THREE.MeshBasicMaterial({ color: hot6(0xff7a1e, 2.6), alphaMap: flameTex6(), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  fo.rotation.x = Math.PI; fo.position.y = -0.85; fire.add(fo);
  for (const sx of [-1, 1]) { const bf = fo.clone(); bf.scale.set(0.5, 0.6, 0.5); bf.position.set(sx * 0.47, -0.25, 0); fire.add(bf); }
  const fi = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.95, 16, 1, true), new THREE.MeshBasicMaterial({ color: hot6(0xffe2a0, 4), alphaMap: flameTex6(), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  fi.rotation.x = Math.PI; fi.position.y = -0.48; fire.add(fi);
  rk.scale.setScalar(BO_RKS);
  return { rk, fire };
}
// a flame: solid at the nozzle, streaked and gone at the tip (the cones are upside down, so the tip is the top of the picture)
function flameTex6() { return flameTex6.t || (flameTex6.t = canvasTex(256, 256, (g, w) => { const q = g.createLinearGradient(0, 0, 0, w); q.addColorStop(0, '#000'); q.addColorStop(0.35, '#444'); q.addColorStop(0.8, '#ddd'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(0, 0, w, w); const rn = rng5(8); for (let i = 0; i < 90; i++) { const x = rn() * w, l = w * (0.2 + rn() * 0.7); g.fillStyle = 'rgba(0,0,0,' + (0.05 + rn() * 0.18) + ')'; g.beginPath(); g.moveTo(x - 4, 0); g.lineTo(x + 4, 0); g.lineTo(x, l); g.fill(); } })); }

function blastOff5() {
  const X = BO5.x, Z = BO5.z, PADY = 0.44, REST = PADY + 0.32 * BO_RKS, HATCH = ceilH() + R6.drum + R6.dome - 0.5;
  BO_CAP = Math.max(3, HATCH - 1.4 - REST - 2.96 * BO_RKS);
  BO = { focus: null, last: null, boom: null, smoke: [], deb: [], id: -1, phase: '' };
  const root = new THREE.Group(); root.position.set(X, 0, Z); add(root);
  // launch zone on the floor: dark concrete, a hazard ring and the name around the edge
  const zone = new THREE.Mesh(new THREE.CircleGeometry(5.4, 72), new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.1, map: canvasTex(1024, 1024, (g, w) => {
    const cx = w / 2, bg = g.createRadialGradient(cx, cx, w * 0.08, cx, cx, w * 0.5); bg.addColorStop(0, '#d9dde4'); bg.addColorStop(0.7, '#a9b0bc'); bg.addColorStop(1, '#7d8594'); g.fillStyle = bg; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 9000; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '0,0,0' : '255,255,255') + ',' + Math.random() * 0.06 + ')'; g.fillRect(Math.random() * w, Math.random() * w, 2, 2); }
    g.strokeStyle = 'rgba(40,46,58,.25)'; g.lineWidth = 2; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * w * 0.2, cx + Math.sin(a) * w * 0.2); g.lineTo(cx + Math.cos(a) * w * 0.47, cx + Math.sin(a) * w * 0.47); g.stroke(); }
    g.fillStyle = '#1d2230'; g.beginPath(); g.arc(cx, cx, w * 0.445, 0, 7); g.arc(cx, cx, w * 0.375, 0, 7, true); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#ff7a2e'; g.beginPath(); g.arc(cx, cx, w * 0.485, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,122,46,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cx, w * 0.455, 0, 7); g.stroke();
    for (let i = 0; i < 48; i++) { g.save(); g.translate(cx, cx); g.rotate(i / 48 * Math.PI * 2); g.fillStyle = i % 2 ? '#111' : '#f2c21b'; g.fillRect(-20, w * 0.31, 40, 26); g.restore(); }
    g.fillStyle = '#ffb36b'; g.font = '900 46px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const word = 'BLAST OFF  ·  CASH OUT BEFORE IT BLOWS  ·  '; for (let i = 0; i < word.length; i++) { g.save(); g.translate(cx, cx); g.rotate(i / word.length * Math.PI * 2); g.fillText(word[i], 0, -w * 0.41); g.restore(); }
  }) }));
  zone.rotation.x = -Math.PI / 2; zone.position.y = 0.022; zone.renderOrder = 2; zone.receiveShadow = !lite; root.add(zone);
  // glowing rings set into the floor, and light beams sweeping up the rocket from the edge of the pad
  const glowRing = (r, c, th) => { const m = new THREE.Mesh(new THREE.RingGeometry(r - th, r, 96), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; root.add(m); return m; };
  const ringA = glowRing(5.45, 0xff7a2e, 0.09), ringB = glowRing(2.05, 0x4fd8ff, 0.06);
  const beamM = softBeam6(new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })), beams = [];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, bm = new THREE.Mesh(new THREE.ConeGeometry(0.9, 7, 20, 1, true), beamM); bm.geometry.translate(0, -3.5, 0); const piv = new THREE.Group(); piv.position.set(Math.cos(a) * 1.75, 6.6, Math.sin(a) * 1.75); piv.add(bm); piv.lookAt(X, 0, Z); root.add(piv); beams.push(piv);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0x1b1e24, metalness: 0.7, roughness: 0.4 })); can.position.set(Math.cos(a) * 1.5, PADY + 0.11, Math.sin(a) * 1.5); root.add(can);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), new THREE.MeshBasicMaterial({ color: 0xfff1d0, toneMapped: false })); lens.rotation.x = -Math.PI / 2; lens.position.set(can.position.x, PADY + 0.225, can.position.z); root.add(lens); }
  // the pad: a stepped concrete plinth with a steel deck, the flame trench, hold-down clamps and a gantry tower
  const conc = new THREE.MeshStandardMaterial({ color: 0x484c55, roughness: 0.85 }), steel = new THREE.MeshStandardMaterial({ color: 0x5c626c, metalness: 0.9, roughness: 0.35 });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.75, 0.3, 48), conc); ped.position.y = 0.15; root.add(ped);
  const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.12, 48), steel); ped2.position.y = 0.36; root.add(ped2);
  const deck = new THREE.Mesh(new THREE.CircleGeometry(1.2, 48), new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.5, map: canvasTex(512, 512, (g, w) => { const cx = w / 2; g.fillStyle = '#3a3f48'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 24; i++) { g.save(); g.translate(cx, cx); g.rotate(i / 24 * Math.PI * 2); g.fillStyle = i % 2 ? '#141414' : '#f2c21b'; g.fillRect(-22, w * 0.4, 44, 40); g.restore(); }
    const tr = g.createRadialGradient(cx, cx, 4, cx, cx, w * 0.2); tr.addColorStop(0, '#000'); tr.addColorStop(0.8, '#120c08'); tr.addColorStop(1, '#2a2622'); g.fillStyle = tr; g.beginPath(); g.arc(cx, cx, w * 0.2, 0, 7); g.fill();
    g.strokeStyle = '#555b66'; g.lineWidth = 3; for (let k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(cx + k * 12, cx - w * 0.18); g.lineTo(cx + k * 12, cx + w * 0.18); g.stroke(); } }) }));
  deck.rotation.x = -Math.PI / 2; deck.position.y = PADY - 0.005; root.add(deck);
  for (const [r, y, w] of [[1.56, 0.3, 0.022], [1.22, 0.42, 0.016]]) { const e = new THREE.Mesh(new THREE.TorusGeometry(r, w, 8, 72), steel); e.rotation.x = Math.PI / 2; e.position.y = y; root.add(e); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, b = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 6), steel); b.position.set(Math.cos(a) * 1.4, 0.315, Math.sin(a) * 1.4); root.add(b); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.2832 + 0.4, h = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[1.5, 0.05], [1.36, 0.42], [1.05, 0.62], [0.7, 0.5]].map(([r, y]) => new THREE.Vector3(Math.cos(a + (1.5 - r) * 0.5) * r, y, Math.sin(a + (1.5 - r) * 0.5) * r))), 28, 0.035, 10), i ? bezelM6() : new THREE.MeshStandardMaterial({ color: 0xc46a1c, roughness: 0.5 })); root.add(h); }
  const clamps = [];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, cl = new THREE.Group(); cl.position.set(Math.cos(a) * 0.75, PADY, Math.sin(a) * 0.75); cl.rotation.y = -a; root.add(cl);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.16), steel); arm.position.x = -0.12; arm.position.y = 0.08; cl.add(arm); clamps.push(cl); }
  // the rocket
  const R0 = boRocket(), rk = R0.rk; rk.position.set(0, REST, 0); root.add(rk); shadowy(rk);
  // 5.46: a big live multiplier that flies beside the rocket, always facing you
  const holo = boScreenTex(512, 256), holoS = new THREE.Sprite(new THREE.SpriteMaterial({ map: holo.tex, transparent: true, depthWrite: false, toneMapped: false })); holoS.scale.set(3.0, 1.5, 1); holoS.renderOrder = 5; root.add(holoS);
  const drawHolo = () => { const c = holo.c, C = boClock(), st = C && C.st; c.clearRect(0, 0, 512, 256); if (!st) return; c.textAlign = 'center'; c.textBaseline = 'middle';
    let big, small, col;
    if (st.phase === 'bet') { big = Math.max(0, (st.betMs - boMs(C)) / 1000).toFixed(1); small = 'LAUNCH IN'; col = '#9fd8ff'; }
    else if (st.phase === 'run') { big = boMult(C).toFixed(2) + '×'; small = 'CASH OUT ANY TIME'; col = '#ffd75e'; }
    else { big = st.point.toFixed(2) + '×'; small = st.point <= 1.0001 ? 'BLEW UP ON THE PAD' : 'BOOM!'; col = '#ff5a4f'; }
    c.fillStyle = 'rgba(6,8,20,.55)'; c.beginPath(); c.roundRect(16, 20, 480, 216, 40); c.fill(); c.strokeStyle = col; c.lineWidth = 6; c.stroke();
    c.fillStyle = col; c.font = '900 30px Inter, Arial'; c.fillText(small, 256, 62);
    c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = st.phase === 'end' ? '#ff7a70' : '#ffffff'; c.font = '900 118px Inter, Arial'; c.fillText(big, 256, 156); c.shadowBlur = 0;
    holo.tex.needsUpdate = true; };
  const camR = new THREE.Vector3(), rkW = new THREE.Vector3();
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), HATCH);
  const clipAll = () => rk.traverse(o => { if (o.isMesh && o.material && !o.material.clippingPlanes) { o.material.clippingPlanes = [clip]; } }); clipAll();
  model6('rocket', rk, () => boHull(rk), () => { shadowy(rk); clipAll(); });
  // sky window in the ceiling the rocket flies through
  const sky = boScreenTex(512, 512); boDrawSky(sky.c, 512, 512, 0, { flash: 0, gone: 0 }); sky.tex.needsUpdate = true;
  const hatch = new THREE.Mesh(new THREE.CircleGeometry(2.1, 64), new THREE.MeshBasicMaterial({ map: sky.tex, toneMapped: false })); hatch.rotation.x = Math.PI / 2; hatch.position.set(0, HATCH, 0); hatch.userData.ceil = true; root.add(hatch);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.5, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a2d35, metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide })); collar.position.set(0, HATCH - 0.25, 0); collar.userData.ceil = true; root.add(collar);
  const crim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.06, 8, 72), new THREE.MeshBasicMaterial({ color: 0xff7a2e, toneMapped: false })); crim.rotation.x = Math.PI / 2; crim.position.set(0, HATCH - 0.5, 0); crim.userData.ceil = true; root.add(crim);
  // effects: smoke puffs, a fireball and debris
  const NS = lite ? 22 : 70, sg6 = new THREE.PlaneGeometry(1.5, 1.5), sa6 = new THREE.InstancedBufferAttribute(new Float32Array(NS * 3), 3); sg6.setAttribute('at6', sa6); const smoke = new THREE.InstancedMesh(sg6, smokeMat6(0.03), NS); smoke.renderOrder = 4;
  smoke.frustumCulled = false; smoke.count = 0; root.add(smoke);
  const fireball = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xff9a2a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); fireball.visible = false; root.add(fireball);
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); core.visible = false; root.add(core);
  const ND = 30, deb = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.05, 0.22), new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.5, metalness: 0.3 }), ND);
  deb.frustumCulled = false; deb.count = 0; root.add(deb);
  for (let i = 0; i < ND; i++) deb.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0xd8202c : i % 3 === 1 ? 0xf4f2ee : 0x5c626c));
  // five betting stands in a ring, each a pick that opens the Blast Off sheet; one shared live screen
  const term = boScreenTex(512, 320); boDrawTerm(term.c, 512, 320, 0); term.tex.needsUpdate = true;
  const termMat = new THREE.MeshBasicMaterial({ map: term.tex, toneMapped: false }), bezel = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.3, metalness: 0.5 }), accent = new THREE.MeshBasicMaterial({ color: 0xff7a2e, toneMapped: false });
  BO.terms = []; BO.termMat = termMat; BO.bezel = bezel;
  BO5.ANG.forEach((deg, i) => {
    const a = deg * Math.PI / 180, tx = X + Math.cos(a) * BO5.R, tz = Z + Math.sin(a) * BO5.R, ry = Math.atan2(Math.cos(a), Math.sin(a));
    const g = tableGroup(tx, tz, { kind: 'ng', game: 'crash', label: 'BLAST OFF', boA: a, term: i });
    g.rotation.y = ry; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone(); g.userData.stand = [Math.cos(a) * 1.75, Math.sin(a) * 1.75];
    decal(M.contact, tx, tz, 1.5, 1.5);
    const part = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
    g.add(turned6([[0.37, 0], [0.37, 0.035], [0.33, 0.06], [0.2, 0.085], [0.1, 0.15], [0.07, 0.3], [0.058, 0.7], [0.075, 0.98], [0.12, 1.07], [0, 1.08]], bezel)); for (const [r, y] of [[0.075, 0.3], [0.066, 0.7]]) part(new THREE.TorusGeometry(r, 0.012, 8, 32), M.gold, 0, y, 0).rotation.x = Math.PI / 2;
    part(new THREE.TorusGeometry(0.33, 0.02, 6, 40), accent, 0, 0.065, 0).rotation.x = Math.PI / 2;
    const pad = new THREE.Group(); pad.position.set(0, 1.12, 0.04); pad.rotation.x = -0.95; g.add(pad);
    const tb = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.66, 0.05, 3, 0.03), bezel); pad.add(tb);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), termMat); sc.position.z = 0.03; pad.add(sc);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.7), accent); glow.position.z = -0.03; pad.add(glow);
    const stool = new THREE.Group(); stool.position.set(0, 0, 0.9); g.add(stool);
    [[new THREE.CylinderGeometry(0.26, 0.24, 0.1, 24), M.chair, 0.74], [new THREE.CylinderGeometry(0.04, 0.04, 0.68, 10), M.metal, 0.36], [new THREE.CylinderGeometry(0.22, 0.26, 0.04, 24), M.metal, 0.02]].forEach(([geo, m, y]) => { const o = new THREE.Mesh(geo, m); o.position.y = y; stool.add(o); });
    g.userData.seats = [[0, 0.9]];
    hoverRing(g, 0.9, 1.3); shadowy(g); BO.terms.push(g);
  });
  // the big board on the front wall
  const board = boScreenTex(1024, 480); boDrawBoard(board.c, 1024, 480, 0); board.tex.needsUpdate = true;
  const BW = 7.2, BH = BW * 480 / 1024, BY = 11.6, BZ = FRONT_Z + 0.2;   // over the front doors
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: board.tex, toneMapped: false })); bm.position.set(X, BY, BZ - 0.02); bm.rotation.y = Math.PI; add(bm);
  const bf = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.3, BH + 0.3, 0.14), bezel); bf.position.set(X, BY, BZ + 0.06); add(bf);
  // a hanging sign over the walkway so you can find it
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.8), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('BLAST OFF', '#ff7a2e', 1024, 158, 'RIDE THE ROCKET · CASH OUT BEFORE IT BLOWS') })); sg.position.set(X, 4.5, Z - 5.75);
  if (!(FRONT_Z > 80)) add(sg);   // (out in the open the rocket is its own sign)
  const sb = sg.clone(); sb.rotation.y = Math.PI; sb.position.z -= 0.02; if (!(FRONT_Z > 80)) add(sb);
  if (!(FRONT_Z > 80)) for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = 4.9, y1 = typeof ceilH === 'function' ? ceilH() : 15; p.scale.y = y1 - y0; p.position.set(X + sx * 2.1, (y0 + y1) / 2, Z - 5.76); add(p); }
  // you can't walk through the pad or the tower
  solids.push({ x: X, z: Z, r: 1.85 });

  const M4b = new THREE.Matrix4(), Qb = new THREE.Quaternion(), Sb = new THREE.Vector3(), Pb = new THREE.Vector3(), Eb = new THREE.Euler();
  const puff = (x, y, z, vx, vy, vz, life, s0) => { if (BO.smoke.length >= NS) BO.smoke.shift(); BO.smoke.push({ x, y, z, vx, vy, vz, age: 0, life, s0, r: Math.random() }); };
  const near = () => { if (BO.focus) return true; const p = cam ? cam.position : null; return !!p && Math.hypot(p.x - X, p.z - Z) < 22; };
  const snd = k => { if (near() && typeof window.sound === 'function') try { window.sound(k); } catch (e) {} };
  function explode(y) {
    BO.boom = { t: performance.now(), y };
    fireball.visible = core.visible = true; fireball.position.set(0, y, 0); core.position.set(0, y, 0);
    BO.deb = []; for (let i = 0; i < ND; i++) { const a = Math.random() * 7, sp = 2 + Math.random() * 5; BO.deb.push({ x: 0, y, z: 0, vx: Math.cos(a) * sp, vy: 2 + Math.random() * 6, vz: Math.sin(a) * sp, rx: Math.random() * 6, ry: Math.random() * 6, w: (Math.random() - 0.5) * 14 }); }
    for (let i = 0; i < 12; i++) { const a = Math.random() * 7; puff(Math.cos(a) * 0.3, y, Math.sin(a) * 0.3, Math.cos(a) * 1.6, 0.4 + Math.random(), Math.sin(a) * 1.6, 3000 + Math.random() * 1500, 1.2); }
    snd('boom');
  }
  const scr6 = [[term.tex, () => boDrawTerm(term.c, 512, 320, performance.now()), -1e9], [holo.tex, () => drawHolo(), -1e9], [board.tex, () => boDrawBoard(board.c, 1024, 480, performance.now()), -1e9]];
  let lastSky = -1e9, lastT = 0, skyGone = 0;
  anim.push(t => {
    const real = lastT ? Math.min(1, (t - lastT) / 1000) : 0.016, dt = Math.min(0.05, real); lastT = t;
    if (typeof R !== 'undefined' && R && !R.localClippingEnabled) R.localClippingEnabled = true;
    const C = boClock(), st = C && C.st;
    let y = REST, fireOn = 0, shake = 0, armOpen = 0, gone = false;
    if (st) {
      if (st.id !== BO.id) { BO.id = st.id; BO.landed = false; }
      if (st.phase !== BO.phase) {
        if (st.phase === 'run') { snd('launch'); }
        if (st.phase === 'end' && BO.phase === 'run') { const ms0 = window.FELT_GAMES ? window.FELT_GAMES.crashMs(st.point) : 0, alt = boAlt(ms0); if (REST + alt < HATCH - 1.0) explode(REST + alt + 1.6); else { BO.skyBoom = performance.now(); explode(HATCH - 0.6); } }
        if (st.phase === 'end' && BO.phase !== 'run' && BO.phase) BO.hidden = true;   // joined right at the end: no rocket on the pad
        if (st.phase === 'bet') { BO.hidden = false; BO.riseT = performance.now(); }
        BO.phase = st.phase;
      }
      const ms = boMs(C);
      if (st.phase === 'bet') {
        const k = BO.riseT ? Math.min(1, (performance.now() - BO.riseT) / 1600) : 1; y = REST - (1 - (1 - Math.pow(1 - k, 3))) * 3.6;
        const left = st.betMs - ms; if (left < 1200) { fireOn = Math.max(0, 1 - left / 1200) * 0.35; shake = 0.006; if (Math.random() < 0.3) puff((Math.random() - 0.5) * 0.6, PADY, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 1.5, 0.3, (Math.random() - 0.5) * 1.5, 1600, 0.5); }
      } else if (st.phase === 'run') {
        const alt = boAlt(ms); y = REST + alt; fireOn = ms < 700 ? 0.5 + ms / 1400 : 1; shake = ms < 1200 ? 0.02 : alt < 4 ? 0.008 : 0.003; armOpen = 1;
        if (alt < 3.5) for (let q = 0; q < (lite ? 1 : 2); q++) if (Math.random() < (lite ? 0.35 : 0.6)) { const a = Math.random() * 7, sp = 1.4 + Math.random() * 2.6; puff(Math.cos(a) * 0.4, PADY + 0.1, Math.sin(a) * 0.4, Math.cos(a) * sp, 0.1 + Math.random() * 0.45, Math.sin(a) * sp, 2600 + Math.random() * 2200, 0.8); }
        if (y > HATCH) { gone = true; skyGone = ms - 700 - (Math.sqrt(0.0625 + 0.56 * (HATCH - REST)) - 0.25) / 0.28 * 1000; }
      } else { armOpen = 1; BO.hidden = true; }
    }
    rk.visible = !BO.hidden && !gone;
    const hov = st && st.phase === 'run' ? Math.min(1, Math.max(0, (y - REST) / BO_CAP - 0.6) / 0.4) : 0;   // up near the ceiling it keeps "flying": a slow sway
    rk.position.set((Math.random() - 0.5) * shake + Math.sin(t / 700) * 0.12 * hov, y + Math.sin(t / 430) * 0.08 * hov, (Math.random() - 0.5) * shake + Math.cos(t / 900) * 0.12 * hov);
    rk.rotation.z = Math.sin(t / 800) * 0.04 * hov; rk.rotation.x = Math.cos(t / 950) * 0.04 * hov;
    // the multiplier rides beside the rocket, to your right
    if (cam) { camR.set(1, 0, 0).applyQuaternion(cam.quaternion); camR.y = 0; camR.normalize(); }
    const hy = rk.visible ? y + 2.96 * BO_RKS * 0.62 : BO.boom ? Math.max(2.4, BO.boom.y) : REST + 2.6;
    holoS.position.set(camR.x * 2.6, Math.min(HATCH - 1.0, hy), camR.z * 2.6); holoS.visible = !!st && !gone;
    R0.fire.visible = fireOn > 0.02 && rk.visible; if (R0.fire.visible) { const f = fireOn * (0.85 + Math.random() * 0.3); R0.fire.scale.set(0.8 + fireOn * 0.3, f, 0.8 + fireOn * 0.3); }
    clamps.forEach(cl => { cl.rotation.z += ((armOpen ? -1.1 : 0) - cl.rotation.z) * 0.12; });
    { const pulse = 0.5 + 0.5 * Math.sin(t / 260); ringB.material.color.setRGB(0.31 + pulse * 0.3, 0.85, 1); beamM.opacity = st && st.phase === 'run' ? 0.12 : 0.07; }
    // smoke: lasts as long on a slow machine, and clears away for the next rocket
    let n = 0;
    for (let i = BO.smoke.length - 1; i >= 0; i--) { const p = BO.smoke[i]; p.age += real * 1000 * (BO.phase === 'bet' ? 2.5 : 1); if (p.age > p.life) { BO.smoke.splice(i, 1); continue; } }
    for (const p of BO.smoke) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 0.985; p.vz *= 0.985; p.vy *= 0.99; const k = p.age / p.life, s = p.s0 * (0.6 + 2.6 * Math.sqrt(k)); if (n >= NS) break; sa6.setXYZ(n, k, p.r, R0.fire.visible ? Math.max(0, 1 - Math.hypot(p.x, p.y - rk.position.y + 0.6, p.z) / 2.6) * Math.min(1, fireOn) : 0);
      M4b.compose(Pb.set(p.x, p.y, p.z), Qb.copy(cam.quaternion).multiply(BOQ.setFromAxisAngle(BOZ, p.x * 9 + p.age * 0.0002)), Sb.set(s, s, s)); smoke.setMatrixAt(n++, M4b); }
    smoke.count = n; smoke.instanceMatrix.needsUpdate = sa6.needsUpdate = true;
    // hot air behind and above the flame
    HAZE6.w = 0; if (R0.fire.visible && cam && !lite) { Pb.set(X, rk.position.y - 1.1, Z); const d = Pb.distanceTo(cam.position); Pb.project(cam); HAZE6.d = d - 1.6; if (Pb.z < 1 && d < 45) HAZE6.set(Pb.x / 2 + 0.5, Pb.y / 2 + 0.5, 1.5 / d / Math.tan(cam.fov * Math.PI / 360) / 2, Math.min(1, fireOn) * Math.min(1, (45 - d) / 15)); }
    // explosion
    if (BO.boom) {
      const k = (performance.now() - BO.boom.t) / 1000;
      if (k < 1.1) { const s = 0.4 + Math.min(1, k / 0.35) * 2.6; fireball.scale.setScalar(s); fireball.material.opacity = Math.max(0, 0.95 - k * 0.85); core.scale.setScalar(s * 0.55); core.material.opacity = Math.max(0, 1 - k * 2.2); }
      else { fireball.visible = core.visible = false; }
      let m = 0;
      for (const d of BO.deb) { if (d.y > 0.05) { d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.rx += d.w * dt; d.ry += d.w * 0.7 * dt; if (d.y <= 0.05) { d.y = 0.05; d.vx = d.vz = d.vy = d.w = 0; } }
        M4b.compose(Pb.set(d.x, d.y, d.z), Qb.setFromEuler(Eb.set(d.rx, d.ry, 0)), Sb.set(1, 1, 1)); deb.setMatrixAt(m++, M4b); }
      deb.count = k < 6 ? m : 0; deb.instanceMatrix.needsUpdate = true; if (deb.instanceColor) deb.instanceColor.needsUpdate = true;
      if (k >= 6) BO.boom = null;
    }
    // screens
    const live = st && (st.phase === 'run' || (st.phase === 'bet' && st.betMs - boMs(C) < 10000));
    { const every = 1000 / (st && st.phase === 'run' ? (lite ? 8 : 15) : 4); for (const s of scr6) if (redraw6(s[0], t, s[2], every)) { s[2] = t; s[1](); s[0].needsUpdate = true; } }
    const flash = BO.skyBoom ? Math.max(0, 1 - (performance.now() - BO.skyBoom) / 1400) : 0;
    if ((gone || flash > 0) && t - lastSky > 1000 / (lite ? 6 : 12)) { lastSky = t; boDrawSky(sky.c, 512, 512, t, { flash, gone: gone ? Math.max(1, skyGone) : 0, label: st ? boMult(C).toFixed(2) + '×' : '' }); sky.tex.needsUpdate = true; BO.skyDirty = true; }
    else if (!gone && !flash && BO.skyDirty) { BO.skyDirty = false; BO.skyBoom = 0; boDrawSky(sky.c, 512, 512, t, { flash: 0, gone: 0 }); sky.tex.needsUpdate = true; }
    // the seated camera follows the rocket up and back down
    if (BO.focus && !camAnim && camHeld && !roam && !bd) {
      const want = rk.visible ? Math.min(HATCH - 1, Math.max(2.6, y + 2.96 * BO_RKS * 0.5)) : gone ? HATCH : BO.boom ? Math.max(2.4, BO.boom.y) : 2.6, low = TB.ride ? 0.9 : 0;   // with the desk in front the rocket sits a little higher in the picture
      const k = rk.visible && st && st.phase === 'run' ? Math.min(1, (y - REST) / BO_CAP) : BO.boom ? 0.5 : 0, F = BO.focus, dx = Math.cos(F.a), dz = Math.sin(F.a), dist = BO5.R + BOBACK() + k * 0.4;
      const tx = X + dx * dist, ty = 2.5 + k * 3.2, tz = Z + dz * dist;
      cam.position.x += (tx - cam.position.x) * 0.04; cam.position.y += (ty - cam.position.y) * 0.04; cam.position.z += (tz - cam.position.z) * 0.04;
      const fv = 60 + k * 14; if (Math.abs(cam.fov - fv) > 0.05) { cam.fov += (fv - cam.fov) * 0.05; cam.updateProjectionMatrix(); }
      lookNow.x += (X - lookNow.x) * 0.1; lookNow.z += (Z - lookNow.z) * 0.1; lookNow.y += (want - low - lookNow.y) * 0.06; cam.lookAt(lookNow);
    }
    BO.y = y; BO.gone = gone; BO.live = live;
  });
}
// sit at a Blast Off stand: the camera moves behind your seat, looking at the rocket (the sheet docks to the right)
const BOBACK = () => innerWidth > innerHeight ? 4.1 : 2.3;   // on a wide screen the camera sits further back, so the whole rocket is in the picture
function boFocus(on, ud) {
  if (!cam || !BO) return false; on = !!on;
  if (!on) { if (BO.focus) { BO.focus = null; focusTags(false); focusView(null); goHome(); } return true; }
  const a = ud && ud.boA != null ? ud.boA : BO5.ANG[1] * Math.PI / 180, dx = Math.cos(a), dz = Math.sin(a);
  const p = new THREE.Vector3(BO5.x + dx * (BO5.R + BOBACK()), 2.5, BO5.z + dz * (BO5.R + BOBACK())), l = new THREE.Vector3(BO5.x, 2.6, BO5.z);
  BO.focus = { a }; focusTags(true); if (roam) endRoam(); if (typeof treeFocus === 'function') treeFocus(false); camHeld = true;
  focusView(p, [l, new THREE.Vector3(BO5.x + dx * BO5.R, 1, BO5.z + dz * BO5.R)]);
  camAnim = { t0: performance.now(), dur: 1000, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: 60, done: null };
  return true;
}
window.FELT_BO = { focus: boFocus, get on() { return !!(BO && BO.focus); }, get ready() { return !!BO && !!cam; }, get state() { return BO ? { y: +(BO.y || 0).toFixed(2), gone: !!BO.gone, phase: BO.phase, boom: !!BO.boom, hidden: !!BO.hidden, terms: BO.terms.length, focus: !!BO.focus } : null; }, get pos() { return { x: BO5.x, z: BO5.z, R: BO5.R }; } };
