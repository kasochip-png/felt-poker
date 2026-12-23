/* ---------------- Ring Roll (Dec 23): the arcade ramp, full size ----------------
   Nine balls. Press the ball, flick it up the lane and let go: how far you pull is how hard it rolls, and a sideways pull aims it. It rolls,
   jumps off the hop, lands on the sloped target and runs down inside whatever ring it landed in, into that ring's hole. Nothing is drawn at
   random: the same roll always scores the same. A free skill game like Hoops; arc6('roller') starts a round. */
const RRG = { g: 7, r: 0.1, y: 1.0, z0: 0.85, zh: -1.6, ze: -2.0, a: 40 * Math.PI / 180, bz: -2.2, by: 0.98, s: 42 * Math.PI / 180, len: 2.65, w: 1.06, lane: 0.63,
  ring: [{ p: 100, u: -0.72, v: 2.24, R: 0.18 }, { p: 100, u: 0.72, v: 2.24, R: 0.18 }, { p: 50, u: 0, v: 2.18, R: 0.19 }, { p: 40, u: 0, v: 1.42, R: 0.21 }, { p: 30, u: 0, v: 1.28, R: 0.48 }, { p: 20, u: 0, v: 1.13, R: 0.81 }] };
const rrPt = (u, v, h) => ({ x: u, y: RRG.by + v * Math.sin(RRG.s) + (h || 0) * Math.cos(RRG.s), z: RRG.bz - v * Math.cos(RRG.s) + (h || 0) * Math.sin(RRG.s) });
function rrBall() { return { st: 0, x: 0, y: RRG.y + RRG.r, z: RRG.z0, vx: 0, vz: 0, vy: 0, t: 0, pts: 0 }; }
function rrLaunch(b, up, dx) { b.st = 1; b.vz = -(1.9 + Math.min(1.25, up) * 7.8); b.vx = -b.vz * Math.max(-0.22, Math.min(0.22, dx * 0.26)); b.t = 0; }
// one small step; returns 'hop', 'land', 'wall' or 'hole' when something happens
function rrStep(b, d) {
  const G = RRG; let ev = null; b.t += d;
  if (b.st === 1) {   // on the lane, then up the hop
    b.vz += 0.35 * d; b.x += b.vx * d; b.z += b.vz * d; if (Math.abs(b.x) > G.lane - G.r) { b.x = Math.sign(b.x) * (G.lane - G.r); b.vx *= -0.7; ev = 'wall'; }
    if (b.z < G.zh) { const H = (G.zh - G.ze) / Math.sin(G.a), k = Math.min(1, (G.zh - b.z) / (G.zh - G.ze)), a = Math.asin(k * Math.sin(G.a)); b.vz += G.g * Math.sin(a) * 0.9 * d; b.y = G.y + G.r + H * (1 - Math.cos(a)); if (b.vz >= 0) { b.vz = 0.9; } if (k >= 1) { const v = -b.vz; b.st = 2; b.vz = -v * Math.cos(G.a); b.vy = v * Math.sin(G.a); ev = 'hop'; } } else b.y = G.y + G.r;
    if (b.z > G.z0 && b.vz > 0) { b.st = 0; b.x = 0; b.z = G.z0; b.vx = b.vz = 0; ev = 'back'; }
  } else if (b.st === 2) {   // in the air
    b.vy -= G.g * d; b.x += b.vx * d; b.y += b.vy * d; b.z += b.vz * d; if (Math.abs(b.x) > G.w - G.r) { b.x = Math.sign(b.x) * (G.w - G.r); b.vx *= -0.5; }
    const dz = G.bz - b.z, dy = b.y - G.by, v = dz * Math.cos(G.s) + dy * Math.sin(G.s), h = dy * Math.cos(G.s) - dz * Math.sin(G.s); if (v > G.len - G.r) { b.z += 0.02; b.vz = Math.abs(b.vz) * 0.15; }
    if (h <= G.r) { b.st = 3; b.u = b.x; b.v = Math.max(G.r, Math.min(G.len - G.r, v)); const al = -b.vz * Math.cos(G.s) + b.vy * Math.sin(G.s); b.vu = b.vx * 0.55; b.vv = al * 0.22; b.h = 0; b.vh = 0.7; b.in = null; for (const q of G.ring) if (Math.hypot(b.u - q.u, b.v - q.v) < q.R) { b.in = q; break; } ev = 'land'; }
  } else if (b.st === 3) {   // on the target: down the slope, held in by its ring and kept out of the others
    const q = b.in, f = 1 - 0.9 * d; b.vv -= G.g * Math.sin(G.s) * 0.71 * d; b.vu *= f; b.vv *= f; if (Math.abs(b.vu) < 0.05 && Math.abs(b.vv) < 0.12) b.vu += (b.u - (q ? q.u : 0) < 0 ? -1.2 : 1.2) * d; b.u += b.vu * d; b.v += b.vv * d; b.vh -= G.g * d; b.h += b.vh * d; if (b.h < 0) { b.h = 0; b.vh = b.vh < -0.4 ? -b.vh * 0.4 : 0; }
    const push = (c, R, s) => { const ux = b.u - c.u, uy = b.v - c.v, m = Math.hypot(ux, uy) || 1e-5; if (s * (m - R) > 0) { const nx = ux / m, ny = uy / m, vn = b.vu * nx + b.vv * ny; b.u = c.u + nx * R; b.v = c.v + ny * R; if (s * vn > 0) { b.vu -= 1.3 * vn * nx; b.vv -= 1.3 * vn * ny; if (Math.abs(vn) > 0.5) ev = 'wall'; } } };
    if (q) push(q, Math.max(0.03, q.R - G.r), 1); for (const c of G.ring) if (c !== q && (!q || c.R < q.R)) push(c, c.R + G.r, -1); if (Math.abs(b.u) > G.w - G.r) { b.u = Math.sign(b.u) * (G.w - G.r); b.vu *= -0.4; }
    if (q ? Math.abs(b.u - q.u) < 0.09 && b.v < q.v - q.R + G.r + 0.05 : b.v < G.r + 0.03) { b.st = 4; b.t = 0; b.pts = q ? q.p : 10; ev = 'hole'; }
    if (b.t > 9) { b.st = 4; b.t = 0; b.pts = q ? q.p : 10; ev = 'hole'; } const p = rrPt(b.u, b.v, G.r + b.h); b.x = p.x; b.y = p.y; b.z = p.z;
  } else if (b.st === 4) { b.y -= (0.8 + b.t * 5) * d; if (b.t > 0.35) b.st = 5; }
  return ev;
}
const RR6 = { g: null, b: null, run: null, grab: null, rack: [], dots: [], lights: null, scr: null, sig: '', pop: [], last: 0, idle: 2 };
function roller6(L) {
  const g = ngGroup(L), { gold, light, ivory } = mats6(), dark = nero6(), G = RRG, S = RR6, teal = new THREE.MeshPhysicalMaterial({ color: 0x0f7f86, roughness: 0.22, clearcoat: 1 }), pink = new THREE.MeshPhysicalMaterial({ color: 0xc21f63, roughness: 0.22, clearcoat: 1 }), W = G.lane, zb = G.bz - G.len * Math.cos(G.s), yb = G.by + G.len * Math.sin(G.s);
  P6(g, rbox6(2.9, 0.16, 6.0, 0.05), dark, 0, 0.08, -1.6); P6(g, new THREE.BoxGeometry(2.94, 0.03, 6.04), gold, 0, 0.05, -1.6);
  // the lane: maple boards, a gutter rail each side, and the hop at the end of it
  const maple = canvasTex(256, 1024, (c, w, h) => { for (let i = 0; i < 9; i++) { c.fillStyle = ['#d9a862', '#cf9a52', '#e0b26e'][i % 3]; c.fillRect(i * w / 9, 0, w / 9 + 1, h); } noise(c, w, h, 9000, 0.05); c.fillStyle = 'rgba(120,20,60,.75)'; for (let k = 0; k < 5; k++) { const x = w / 2 + (k - 2) * 38, y = h * 0.5 + Math.abs(k - 2) * 44; c.beginPath(); c.moveTo(x, y - 34); c.lineTo(x + 13, y + 14); c.lineTo(x - 13, y + 14); c.fill(); } }), lm = new THREE.MeshPhysicalMaterial({ map: maple, roughness: 0.25, clearcoat: 0.7 });
  P6(g, new THREE.PlaneGeometry(W * 2, 1.25 - G.zh), lm, 0, G.y, (1.25 + G.zh) / 2, { rx: -Math.PI / 2 }); P6(g, rbox6(W * 2 + 0.5, 0.82, 1.25 - G.zh, 0.04), dark, 0, 0.57, (1.25 + G.zh) / 2);
  { const H = (G.zh - G.ze) / Math.sin(G.a), n = 10, p = [], u = [], ix = []; for (let i = 0; i <= n; i++) { const a = G.a * i / n; for (const s of [-1, 1]) { p.push(s * W, G.y + H * (1 - Math.cos(a)), G.zh - H * Math.sin(a)); u.push(s > 0 ? 1 : 0, i / n * 0.2); } if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); ge.setIndex(ix); ge.computeVertexNormals(); P6(g, ge, lm, 0, 0, 0); P6(g, rbox6(W * 2, 0.95, 0.3, 0.03), dark, 0, 0.56, G.zh - 0.16); P6(g, new THREE.BoxGeometry(W * 2, 0.03, 0.04), gold, 0, G.y + H * (1 - Math.cos(G.a)) - 0.01, G.ze); }
  for (const s of [-1, 1]) { P6(g, rbox6(0.16, 0.34, 1.3 - G.ze, 0.05), pink, s * (W + 0.08), G.y + 0.04, (1.3 + G.ze) / 2); P6(g, rbox6(0.17, 0.03, 1.3 - G.ze, 0.01), gold, s * (W + 0.08), G.y + 0.22, (1.3 + G.ze) / 2); }
  P6(g, rbox6(2.5, 0.14, 0.18, 0.05), pink, 0, 1.0, 1.32); P6(g, rbox6(2.4, 0.86, 0.14, 0.04), dark, 0, 0.55, 1.31); P6(g, rbox6(2.42, 0.03, 0.16, 0.01), gold, 0, 1.08, 1.32);
  // the target: a sloped board with real raised rings, a hole at the foot of each
  const face = canvasTex(1024, Math.round(1024 * G.len / (G.w * 2)), (c, w, h) => {
    const k = w / (G.w * 2), X = u => w / 2 + u * k, Y = v => h - v * k; const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2b0d54'); q.addColorStop(1, '#0c4b63'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.save(); c.translate(X(0), Y(1.3)); for (let i = 0; i < 28; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.08)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, h, i / 28 * 6.2832, (i + 1) / 28 * 6.2832); c.fill(); } c.restore();
    const col = { 20: '#1487b8', 30: '#1da36a', 40: '#e8a01c', 50: '#e2452f', 100: '#d31f7d' }; for (const r of G.ring.slice().sort((a, b) => b.R - a.R)) { c.fillStyle = col[r.p]; c.beginPath(); c.arc(X(r.u), Y(r.v), r.R * k, 0, 7); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; const put = (t, u, v, z) => { c.font = '900 ' + z + 'px Inter, Arial'; c.lineWidth = z * 0.16; c.strokeStyle = 'rgba(0,0,0,.55)'; c.strokeText(t, X(u), Y(v)); c.fillStyle = '#fff'; c.fillText(t, X(u), Y(v)); }; put('20', -0.62, 1.3, 84); put('20', 0.62, 1.3, 84); put('30', -0.33, 1.4, 74); put('30', 0.33, 1.4, 74); put('40', 0, 1.5, 74); put('50', 0, 2.25, 70); put('100', -0.72, 2.31, 56); put('100', 0.72, 2.31, 56); put('10', -0.86, 0.32, 78); put('10', 0.86, 0.32, 78);
    c.fillStyle = '#050308'; for (const r of G.ring) { c.beginPath(); c.arc(X(r.u), Y(r.v - r.R + 0.115), 0.105 * k, 0, 7); c.fill(); } c.fillRect(0, h - 0.2 * k, w, 0.2 * k);
  });
  const bd = new THREE.Group(); { const p = rrPt(0, 0, 0); bd.position.set(0, p.y, p.z); bd.rotation.x = -(Math.PI / 2 - G.s); } g.add(bd);   // inside it: x across, y up the slope, z out of the board
  P6(bd, new THREE.PlaneGeometry(G.w * 2, G.len), new THREE.MeshPhysicalMaterial({ map: face, roughness: 0.35, clearcoat: 0.6 }), 0, G.len / 2, 0); P6(bd, rbox6(G.w * 2 + 0.1, G.len, 0.1, 0.03), dark, 0, G.len / 2, -0.06);
  for (const r of G.ring) { const m = r.p >= 100 ? pink : ivory; P6(bd, new THREE.CylinderGeometry(r.R, r.R, 0.13, 56, 1, true).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: m.color, roughness: 0.3, clearcoat: 0.6, side: THREE.DoubleSide }), r.u, r.v, 0.065); P6(bd, new THREE.TorusGeometry(r.R, 0.016, 10, 64), gold, r.u, r.v, 0.13); }
  // the cabinet round it: side walls, a net on top, the sign and the score
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-zb + G.bz + 0.5, 0); sh.lineTo(-zb + G.bz + 0.5, yb + 1.0); sh.lineTo(1.3, yb + 0.6); sh.quadraticCurveTo(0.3, 1.9, 0, 1.0); const m = P6(g, new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 14 }), teal, s * (G.w + 0.08) + 0.05, 0.16, G.bz + 0.35); m.rotation.y = Math.PI / 2; }
  P6(g, rbox6(2.5, yb + 1.0, 0.12, 0.04), teal, 0, (yb + 1.0) / 2 + 0.16, zb - 0.2); P6(g, rbox6(2.7, 0.75, 0.3, 0.08), pink, 0, yb + 1.0, zb - 0.02); for (const k of [-1, 1]) P6(g, rbox6(2.76, 0.05, 0.34, 0.02), gold, 0, yb + 1.0 + k * 0.37, zb - 0.02); title6(g, 'RING ROLL', 2.3, 0, yb + 1.0, zb + 0.15);
  const scr = S.scr = arcTex6(512, 230); P6(g, new THREE.PlaneGeometry(1.42, 0.62), new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false }), 0, yb + 0.33, zb + 0.06, { dyn: true }); P6(g, rbox6(1.52, 0.7, 0.1, 0.03), gold, 0, yb + 0.33, zb);
  // power bulbs down both rails, nine balls in the rack, the dots that show your line
  const bl = S.lights = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), 24), M4 = new THREE.Matrix4(); bl.userData.dyn = true; for (let i = 0; i < 24; i++) { bl.setMatrixAt(i, M4.makeTranslation((i % 2 ? 1 : -1) * (W + 0.08), G.y + 0.25, 1.0 - (i >> 1) * 0.25)); bl.setColorAt(i, new THREE.Color(0x553018)); } g.add(bl); S.pw = -2;
  const bt = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#f3e3bf'; c.fillRect(0, 0, w, h); noise(c, w, h, 2500, 0.05); c.fillStyle = '#c21f63'; c.fillRect(0, h * 0.4, w, h * 0.2); c.fillRect(0, 0, w * 0.06, h); c.fillRect(w * 0.5, 0, w * 0.06, h); }), bm = new THREE.MeshPhysicalMaterial({ map: bt, roughness: 0.3, clearcoat: 0.8 }), bg = new THREE.SphereGeometry(G.r, 28, 20);
  S.m = P6(g, bg, bm, 0, G.y + G.r, G.z0, { dyn: true }); S.m.castShadow = !lite; P6(g, rbox6(0.26, 0.06, 2.5, 0.02), pink, W + 0.33, 0.93, 0.05); P6(g, rbox6(0.05, 0.16, 2.5, 0.02), gold, W + 0.46, 0.98, 0.05);
  S.rack = Array.from({ length: 8 }, (_, i) => { const m = P6(g, bg, bm, W + 0.31, 0.96 + G.r, 1.08 - i * 0.21, { dyn: true }); m.rotation.set(i, i * 2, 0); return m; });
  S.dots = Array.from({ length: 14 }, (_, i) => { const d = P6(g, new THREE.CircleGeometry(0.045 - i * 0.0015, 16), new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0.95 - i * 0.05, toneMapped: false, depthWrite: false }), 0, G.y + 0.04, 0, { dyn: true, rx: -Math.PI / 2 }); d.renderOrder = 7; d.material.depthTest = false; d.visible = false; return d; });
  Object.assign(S, { g, b: rrBall(), run: null, grab: null, sig: '', pos: null, pop: [] }); rrScr6();
  const pane = new THREE.Plane(), at = rc => { const n = new THREE.Vector3(0, 0, 1).transformDirection(g.matrixWorld), o = g.localToWorld(new THREE.Vector3(0, 0, G.z0)); pane.setFromNormalAndCoplanarPoint(n, o); const p = rc.ray.intersectPlane(pane, new THREE.Vector3()); return p ? g.worldToLocal(p) : null; };
  g.userData.piece = {
    press(ray) { if (!S.run || S.b.st) return false; const p = at(ray); if (!p || Math.hypot(p.x, p.y - G.y - G.r) > 0.7) return false; S.grab = { p, q: p }; return true; },
    rub(ray) { const p = S.grab && at(ray); if (p) { S.grab.q = p; needs = true; } },
    drop() { const Q = S.grab; S.grab = null; for (const d of S.dots) d.visible = false; needs = true; if (!Q || !S.run || S.b.st) return; const up = Q.q.y - Q.p.y; if (up < 0.08) return; rrLaunch(S.b, up, Q.q.x - Q.p.x); S.run.thrown = true; if (S.run.snd) S.run.snd('chip'); }
  };
  g.userData.seats = []; for (const [z, r] of [[0.4, 1.25], [-1.2, 1.3], [-2.9, 1.4], [-4.0, 1.3]]) { const w = new THREE.Vector3(0, 0, z).applyMatrix4(g.userData.P); solids.push({ x: w.x, z: w.z, r, lvl: L.lvl || 0 }); }
  anim.push(t => rrAnim6(t)); return g;
}
function rrStart6(cb, snd) { const S = RR6; if (S.run || !S.g) return false; S.b = rrBall(); S.run = { n: 0, score: 0, cb, snd, got: [] }; S.sig = ''; needs = true; return true; }
function rrStop6() { const S = RR6; S.run = null; S.grab = null; for (const d of S.dots) d.visible = false; if (S.g) { S.b = rrBall(); rrScr6(); } }
function rrScr6() { const S = RR6, R = S.run, sig = R ? R.score + '|' + R.n : 'idle' + (S.lastScore || 0); if (sig === S.sig || !S.scr) return; S.sig = sig; arcBoard6(S.scr.c, R ? R.n ? 'LAST BALL ' + R.got[R.got.length - 1] : 'FLICK TO ROLL' : 'NINE BALLS', String(R ? 9 - R.n : 9), String(R ? R.score : S.lastScore || 0), 'BALLS LEFT', 'POINTS'); S.scr.tex.needsUpdate = true; needs = true; }
function rrAnim6(t) {
  const S = RR6, G = RRG, now = performance.now(), dt = Math.min(0.1, (now - (S.last || now)) / 1000), R = S.run; S.last = now; const far = cam.position.distanceTo(S.pos || (S.pos = S.g.getWorldPosition(new THREE.Vector3()))); if (!R && far > 24) return;
  const b = S.b; if (!R && !b.st) { S.idle -= dt; if (S.idle <= 0) { S.idle = 3 + Math.random() * 2; rrLaunch(b, 0.3 + Math.random() * 0.8, (Math.random() - 0.5) * 1.2); } }
  if (b.st) {
    S.acc = Math.min(0.1, (S.acc || 0) + dt); let vz = 0; while (S.acc >= 0.005) { S.acc -= 0.005;   // fixed steps, so a roll plays the same on every computer
      const x0 = b.x, z0 = b.z, ev = rrStep(b, 0.005); vz += b.z - z0; S.m.rotation.y += (b.x - x0) * 3; if (!ev) continue; if (R && R.snd && ev !== 'back' && ev !== 'hole') R.snd('chip');
      if (ev === 'hole') { const p = rrPt(b.u, b.v, 0.35); if (R) { R.n++; R.score += b.pts; R.got.push(b.pts); if (R.snd) R.snd(b.pts >= 50 ? 'win' : 'tick'); if (b.pts >= 50) burst(S.g.localToWorld(new THREE.Vector3(p.x, p.y, p.z)), b.pts >= 100 ? 40 : 18, [0xffd23f, 0xff5aa0, 0x5fe6d6, 0xffffff]); rrPop6(b.pts, p); if (R.cb) R.cb('score', R.score, b.pts); } } if (b.st === 0 || b.st === 5) break; }
    S.m.rotation.x += vz / G.r; S.m.position.set(b.x, b.y, b.z); S.m.visible = b.st !== 5;
    if (b.st === 5) { b.w = (b.w || 0) + dt; if (b.w > (R ? 0.35 : 1.2)) { S.b = rrBall(); if (R && R.n >= 9) { S.run = null; S.lastScore = R.score; if (R.cb) R.cb('end', R.score); } } } needs = true;
  } else { S.m.visible = true; S.m.position.set(0, G.y + G.r + (S.grab ? 0.03 : 0), G.z0); }
  const left = S.run ? 8 - S.run.n - (b.st === 5 ? 1 : 0) : 8; S.rack.forEach((m, i) => { m.visible = i < left; });
  const Q = S.grab, up = Q ? Math.max(0, Q.q.y - Q.p.y) : 0, dx = Q ? Q.q.x - Q.p.x : 0, pw = Q ? Math.min(12, Math.round(up / 1.25 * 12)) : -1; if (Q) { const an = Math.max(-0.22, Math.min(0.22, dx * 0.26)); let x = 0, s = 1; S.dots.forEach((d, i) => { const z = 0.17 * (i + 1); x += an * 0.17 * s; if (Math.abs(x) > G.lane - G.r) s *= -1; d.visible = up > 0.08 && i < 3 + up * 10; d.position.x = x; d.position.z = G.z0 - z; }); needs = true; }
  const ph = Q ? -1 : Math.floor(now / 140) % 12; if (pw !== S.pw || ph !== S.ph) { S.pw = pw; S.ph = ph; const C = S.C || (S.C = [0x4a2a14, 0x3fe08a, 0xffc93a, 0xff4a36].map(c => new THREE.Color(c))); for (let i = 0; i < 24; i++) { const k = i >> 1; S.lights.setColorAt(i, Q ? k < pw ? C[k < 5 ? 1 : k < 9 ? 2 : 3] : C[0] : (k + 12 - ph) % 12 < 2 ? C[2] : C[0]); } S.lights.instanceColor.needsUpdate = true; needs = true; }
  for (const p of S.pop) { const a = (now - p.t0) / 1200; p.m.position.y = p.y + a * 0.4; p.m.material.opacity = a < 0.6 ? 1 : Math.max(0, 1 - (a - 0.6) / 0.4); if (a >= 1) { S.g.remove(p.m); p.m.material.map.dispose(); p.m.material.dispose(); p.end = true; } needs = true; } if (S.pop.some(p => p.end)) S.pop = S.pop.filter(p => !p.end);
  rrScr6();
}
function rrPop6(n, p) { const c = document.createElement('canvas'); c.width = 256; c.height = 112; const x = c.getContext('2d'); x.font = '900 88px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.lineJoin = 'round'; x.strokeStyle = '#120c06'; x.strokeText('+' + n, 128, 58); x.fillStyle = n >= 50 ? '#ffd23f' : '#fff'; x.fillText('+' + n, 128, 58); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, toneMapped: false })); m.scale.set(0.9, 0.39, 1); m.renderOrder = 20; m.userData.dyn = true; m.position.set(p.x, p.y + 0.25, p.z + 0.1); RR6.g.add(m); RR6.pop.push({ m, t0: performance.now(), y: m.position.y }); }
