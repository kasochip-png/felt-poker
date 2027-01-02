/* ---------------- Darts Duel (Dec 23): five darts each at one big board, turn by turn ----------------
   Three house rivals wait on the left. Pick one and they step up to the line. You aim with the mouse (the sight sways round your hand) and the
   dart flies when you let go; it lands where the server says. The board, its wire and every dart are solid.
   Rules: DUEL in src/games.js, matches in server/games.js (g.duel). Panel: du* in src/games-ui.js, which tells this file what to show. */
const DU6 = { g: null, st: null, on: false, tray: null, av: [], me: [], op: [], fly: [], pops: [], hand: null, sight: null, aim: null, sig: '', last: 0, idle: 0, near: false };
const DUG = { y: 2.75, z: -3.3, R: 1.0, line: -1.3, spots: [[-3.15, -2.5], [-3.15, -1.65], [-3.15, -0.8]] };
function duBoardTex6() {
  const D = window.FELT_GAMES && window.FELT_GAMES.DUEL, ord = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], T = D || { BULL: 0.05, RING: 0.12, T0: 0.57, T1: 0.65, D0: 0.92 };
  return canvasTex(1024, 1024, (c, W) => {
    const h = W / 2, R = h / 1.24, cream = '#ecdcb4', blk = '#17150f', red = '#c4202c', grn = '#12803f'; c.fillStyle = '#0d0c0a'; c.fillRect(0, 0, W, W);
    const ring = (r0, r1, a, b) => { for (let k = 0; k < 20; k++) { const a0 = (k - 0.5) / 20 * 6.28318 - 1.5708, a1 = a0 + 6.28318 / 20; c.beginPath(); c.arc(h, h, R * r1, a0, a1); c.arc(h, h, R * r0, a1, a0, true); c.closePath(); c.fillStyle = k % 2 ? a : b; c.fill(); } };
    ring(T.RING, T.T0, cream, blk); ring(T.T0, T.T1, grn, red); ring(T.T1, T.D0, cream, blk); ring(T.D0, 1, grn, red);
    c.globalAlpha = 0.1; for (let i = 0; i < 9000; i++) { const a = i * 2.39996, r = Math.sqrt(i / 9000) * R; c.fillStyle = i % 2 ? '#000' : '#fff'; c.fillRect(h + Math.cos(a) * r, h + Math.sin(a) * r, 2, 2); } c.globalAlpha = 1;   // sisal
    c.fillStyle = grn; c.beginPath(); c.arc(h, h, R * T.RING, 0, 7); c.fill(); c.fillStyle = red; c.beginPath(); c.arc(h, h, R * T.BULL, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = '800 62px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; ord.forEach((n, k) => { const a = k / 20 * 6.28318 - 1.5708; c.fillText(n, h + Math.cos(a) * R * 1.12, h + Math.sin(a) * R * 1.12); });
  });
}
function duel6(L) {
  const g = ngGroup(L), { gold, light, ivory } = mats6(), dark = nero6(), S = DU6, B = DUG, wood = M.wood, green = new THREE.MeshStandardMaterial({ color: 0x0f3d2c, roughness: 0.55 }), blk = new THREE.MeshPhysicalMaterial({ color: 0x0c0a0e, roughness: 0.25, clearcoat: 1 });
  // the panelled wall, two columns and the sign
  P6(g, rbox6(7.6, 5.0, 0.2, 0.05), wood, 0, 2.55, B.z - 0.42); for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 1.82; P6(g, rbox6(1.6, 4.0, 0.08, 0.03), green, x, 2.6, B.z - 0.3); P6(g, rbox6(1.6, 0.05, 0.1, 0.02), gold, x, 0.72, B.z - 0.28); }
  for (const s of [-1, 1]) { P6(g, new THREE.CylinderGeometry(0.17, 0.2, 5.0, 24), round6(), s * 3.8, 2.55, B.z - 0.25); P6(g, new THREE.SphereGeometry(0.22, 24, 16), gold, s * 3.8, 5.25, B.z - 0.25); }
  P6(g, rbox6(7.9, 0.9, 0.34, 0.1), blk, 0, 5.3, B.z - 0.3); for (const y of [4.86, 5.74]) P6(g, rbox6(8.0, 0.06, 0.4, 0.02), gold, 0, y, B.z - 0.3); title6(g, 'DARTS DUEL', 3.4, 0, 5.31, B.z - 0.11);
  P6(g, rbox6(7.8, 0.12, 3.6, 0.04), wood, 0, 0.06, B.z + 1.4); P6(g, rbox6(1.9, 0.014, 2.7, 0.005), new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.95 }), 0, 0.127, B.z + 1.6); P6(g, rbox6(1.9, 0.03, 0.07, 0.01), light, 0, 0.135, B.line);
  // the board: a thick round of sisal in a black surround, with the wire on top
  const face = new THREE.MeshStandardMaterial({ map: duBoardTex6(), roughness: 0.85, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 });
  P6(g, new THREE.CylinderGeometry(B.R * 1.42, B.R * 1.42, 0.16, 72).rotateX(Math.PI / 2), blk, 0, B.y, B.z - 0.18); P6(g, new THREE.TorusGeometry(B.R * 1.42, 0.035, 10, 90), gold, 0, B.y, B.z - 0.1);
  P6(g, new THREE.CylinderGeometry(B.R * 1.24, B.R * 1.24, 0.12, 72).rotateX(Math.PI / 2), blk, 0, B.y, B.z - 0.061); P6(g, new THREE.CircleGeometry(B.R * 1.24, 80), face, 0, B.y, B.z);
  for (const r of [0.05, 0.12, 0.57, 0.65, 0.92, 1]) P6(g, new THREE.TorusGeometry(B.R * r, 0.0045, 6, 80), light, 0, B.y, B.z + 0.004); for (let k = 0; k < 20; k++) { const a = (k + 0.5) / 20 * Math.PI * 2, m = P6(g, new THREE.BoxGeometry(0.007, B.R * 0.88, 0.008), light, Math.sin(a) * B.R * 0.56, B.y + Math.cos(a) * B.R * 0.56, B.z + 0.004); m.rotation.z = -a; }
  P6(g, new THREE.TorusGeometry(B.R * 1.33, 0.022, 8, 80), glowM('#ffe9b8'), 0, B.y, B.z - 0.07);
  for (const s of [-1, 1]) { P6(g, new THREE.CylinderGeometry(0.02, 0.02, 0.9, 10).rotateX(1.2), gold, s * 0.8, 4.55, B.z + 0.2); P6(g, new THREE.CylinderGeometry(0.07, 0.17, 0.24, 22), gold, s * 0.8, 4.32, B.z + 0.62); P6(g, new THREE.SphereGeometry(0.09, 14, 10), glowM('#fff0c8'), s * 0.8, 4.22, B.z + 0.62); }
  // a scoreboard on each side: theirs and yours, five slots each
  S.scr = [-1, 1].map(s => { const t = arcTex6(400, 620); P6(g, rbox6(1.62, 2.44, 0.1, 0.05), gold, s * 2.3, B.y, B.z - 0.2); P6(g, new THREE.PlaneGeometry(1.5, 2.32), new THREE.MeshBasicMaterial({ map: t.tex, toneMapped: false }), s * 2.3, B.y, B.z - 0.14, { dyn: true }); t.sig = ''; return t; });
  // the sight you aim with
  const sc = canvasTex(160, 160, c => { c.clearRect(0, 0, 160, 160); for (const [w, k] of [[13, 'rgba(0,0,0,.6)'], [6, '#7fffea']]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.arc(80, 80, 46, 0, 7); for (const [a, b, x, y] of [[80, 6, 80, 40], [80, 120, 80, 154], [6, 80, 40, 80], [120, 80, 154, 80]]) { c.moveTo(a, b); c.lineTo(x, y); } c.stroke(); } c.fillStyle = '#7fffea'; c.beginPath(); c.arc(80, 80, 7, 0, 7); c.fill(); });
  const si = S.sight = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: sc, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); si.userData.dyn = true; si.renderOrder = 8; si.visible = false; g.add(si);
  Object.assign(S, { g, st: null, me: [], op: [], fly: [], pops: [], hand: null, sig: '', pos: null, idle: 0 });
  S.av = ['Pip', 'Ozzy', 'Nova'].map((n, i) => { const a = avatar(dressFor(n), { seed: n }); a.scale.setScalar(1.12); a.userData.dyn = true; a.userData.n6 = n; a.position.set(B.spots[i][0], 0.12, B.spots[i][1]); a.rotation.y = 1.2; g.add(a); return a; });
  g.userData.seats = []; for (const [x, z, r] of [[-2.6, B.z, 0.9], [0, B.z, 1.2], [2.6, B.z, 0.9], [-3.15, -2.4, 0.6], [-3.15, -1.3, 0.8], [-1.3, B.z, 0.8], [1.3, B.z, 0.8]]) { const w = new THREE.Vector3(x, 0, z).applyMatrix4(g.userData.P); solids.push({ x: w.x, z: w.z, r, lvl: L.lvl || 0 }); }
  const at = rc => { const ray = rc.ray || rc; if (!S.st || !S.st.turn || S.hand && S.hand.gone) return null; const o = ray.origin.clone(), q = o.clone().add(ray.direction); g.worldToLocal(o); g.worldToLocal(q); q.sub(o); const k = (B.z - o.z) / q.z; if (!(k > 0)) return null; const x = (o.x + q.x * k) / B.R, y = -(o.y + q.y * k - B.y) / B.R; return Math.hypot(x, y) < 1.7 ? { x, y } : null; };
  g.userData.piece = { hover: r => { const p = at(r); if (p) { S.aim = p; needs = true; } return !!p; }, press: r => { const p = at(r); if (!p) return false; S.aim = p; S.held = true; needs = true; return true; }, rub: r => { const p = S.held && at(r); if (p) S.aim = p; }, drop: () => { if (S.held) { S.held = false; duToss6(); } } };
  anim.push(t => duStep6(t)); return g;
}
// where the sight is now: round your aim, on a slow sway that never quite repeats
function duSight6(t) { const a = DU6.aim || { x: 0, y: 0.2 }; return { x: a.x + Math.sin(t / 310) * 0.055 + Math.sin(t / 137 + 1) * 0.022, y: a.y + Math.sin(t / 263 + 2) * 0.055 + Math.sin(t / 119) * 0.022 }; }
function duToss6() { const S = DU6; if (!S.st || !S.st.turn || !S.st.toss || !S.hand || S.hand.gone) return false; const p = duSight6(performance.now()); if (!S.st.toss(p.x, p.y)) return false; S.hand.gone = performance.now(); needs = true; return true; }
const duPt6 = (x, y, off) => new THREE.Vector3(x * DUG.R, DUG.y - y * DUG.R, DUG.z + (off || 0));
function duDart6(mine) { const d = th6Item('darts', mine ? 0 : 1); d.scale.setScalar(1.75); d.traverse(q => { q.castShadow = false; }); return d; }
function duAim6(o, to) { o.parent.updateWorldMatrix(true, false); o.up.set(0, 1, 0); o.lookAt(o.parent.localToWorld(to.clone())); }   // an Object3D turns its +z to the target
function duStick6(hit, mine) { const S = DU6, d = duDart6(mine); S.g.add(d); d.position.copy(duPt6(hit.x, hit.y, -0.05)); duAim6(d, duPt6(hit.x, hit.y + 0.1, -0.6)); (mine ? S.me : S.op).push(d); return d; }
function duClear6() { const S = DU6; for (const d of S.me.concat(S.op)) S.g.remove(d); for (const f of S.fly) { S.g.remove(f.d); f.done && f.done(); } S.me = []; S.op = []; S.fly = []; }
// st from the panel: { who, me:[hits], op:[hits], turn (yours), live, won, tie, toss(x, y) } or null when nobody is playing
function duSet6(st) {
  const S = DU6, was = S.st; S.st = st; if (!S.g) return; needs = true;
  if (!st) { if (was) { duClear6(); S.idle = 0; } } else if (!was || st.id !== was.id) { duClear6(); st.me.forEach(h => duStick6(h, true)); st.op.forEach(h => duStick6(h, false)); }
  const turn = !!(st && st.turn && S.on); if (turn && (!S.hand || S.hand.gone && !st.busy)) { if (S.hand) S.g.remove(S.hand.d); S.hand = { d: duDart6(true), t0: performance.now(), gone: 0 }; S.g.add(S.hand.d); } else if (!turn && S.hand && !S.hand.gone) { S.g.remove(S.hand.d); S.hand = null; }
  duCam6(!!(st && st.live && S.on));
}
function duCam6(close) {   // step up to the line for the match, back to the desk after it
  const S = DU6; if (!S.on || S.close === close || !cpObj) return; S.close = close; const D = duDef6(), c = close ? [[0.3, 2.9, 2.7], [-0.1, 2.5, DUG.z]] : D.cam, p = cpWorld(cpObj, ...c[0]), l = cpWorld(cpObj, ...c[1]);
  focusView(p, close ? [cpWorld(cpObj, 0, DUG.y, DUG.z)] : D.cells.map(q => cpWorld(cpObj, q.cx, 1, q.cz))); camAnim = { t0: performance.now(), dur: 750, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: 50, done: null };
}
function duRight6(a) { const S = DU6, v = new THREE.Vector3(); a.userData.rig.arms[1].hand.getWorldPosition(v); return S.g.worldToLocal(v); }
// a dart leaves a hand and lands; by: 'me' or a rival's number
function duThrow6(by, hit, done) {
  const S = DU6, mine = by === 'me', a = mine ? null : S.av[by]; if (!S.g) { if (done) done(); return; }
  const go = () => { const d = mine && S.hand ? S.hand.d : duDart6(mine); if (mine) S.hand = null; if (!d.parent) S.g.add(d); if (a) { rigState(a, 'dartGo'); a.userData.rig.k = 0.45; d.position.copy(duRight6(a)); }
    S.fly.push({ d, hit, mine, t0: performance.now(), dur: mine ? 330 : 380, from: d.position.clone(), to: duPt6(hit.x, hit.y, -0.05), done, a }); needs = true; };
  if (a) { rigState(a, 'dart'); setTimeout(go, 620); } else go(); needs = true;
}
function duPop6(hit) {
  const s = hit.s, r = Math.hypot(hit.x, hit.y), D = window.FELT_GAMES.DUEL, tag = !s ? 'miss' : s === 50 ? 'BULL 50' : r <= D.RING ? '25' : r >= D.T0 && r <= D.T1 ? 'TREBLE ' + s : r >= D.D0 ? 'DOUBLE ' + s : '' + s;
  const c = document.createElement('canvas'); c.width = 512; c.height = 112; const x = c.getContext('2d'); x.font = '900 72px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.lineJoin = 'round'; x.strokeStyle = '#120c06'; x.strokeText(tag, 256, 58); x.fillStyle = s >= 25 ? '#ffd23f' : s ? '#fff' : '#cfc8b8'; x.fillText(tag, 256, 58);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, toneMapped: false })); m.scale.set(1.5, 0.33, 1); m.renderOrder = 20; m.userData.dyn = true; m.position.copy(duPt6(Math.max(-0.9, Math.min(0.9, hit.x)), hit.y - 0.22, 0.4)); DU6.g.add(m); DU6.pops.push({ m, t0: performance.now(), y: m.position.y });
}
function duIdle6(now) {   // nobody at the line: two of the rivals play each other
  const S = DU6, D = window.FELT_GAMES && window.FELT_GAMES.DUEL; if (!D || S.fly.length || now < S.idle) return; if (S.me.length >= 5 && S.op.length >= 5) { duClear6(); S.idle = now + 1500; return; }
  const k = S.me.length <= S.op.length ? 1 : 0, r = D.RIVALS[k], hit = window.FELT_GAMES.duelDart(0, -0.61, r.sd, n => Math.floor(Math.random() * n)); S.idle = now + 2600; const a = S.av[k]; rigState(a, 'dart');
  setTimeout(() => { if (S.st) return; rigState(a, 'dartGo'); a.userData.rig.k = 0.45; const d = duDart6(k === 1); S.g.add(d); d.position.copy(duRight6(a)); S.fly.push({ d, hit, mine: k === 1, t0: performance.now(), dur: 420, from: d.position.clone(), to: duPt6(hit.x, hit.y, -0.05), a, quiet: true }); needs = true; }, 700);
}
function duStep6(t) {
  const S = DU6, now = performance.now(), B = DUG, far = cam.position.distanceTo(S.pos || (S.pos = S.g.getWorldPosition(new THREE.Vector3()))), near = far < 34; if (near !== S.near) { S.near = near; for (const a of S.av) a.visible = near; if (!near && !S.st) duClear6(); } if (!near) return;
  if (!S.st) duIdle6(now); const st = S.st, dt = Math.min(0.1, (now - S.last) / 1000); S.last = now;
  // who stands where: the one you play steps up to the line, the others wait by the wall; when it is quiet two of them play
  S.av.forEach((a, i) => { const up = st ? st.who === i && (st.live || st.over) : i < 2, to = up ? st ? [-1.35, B.line + 0.1] : [i ? 0.62 : -0.62, B.line + 0.15] : B.spots[i], dx = to[0] - a.position.x, dz = to[1] - a.position.z, d = Math.hypot(dx, dz), face = d > 0.05 ? Math.atan2(dx, dz) : up ? Math.PI : 1.2; if (d > 0.01) { const k = Math.min(1, dt * 1.9 / d); a.position.x += dx * k; a.position.z += dz * k; needs = true; } let r = face - a.rotation.y; while (r > Math.PI) r -= Math.PI * 2; while (r < -Math.PI) r += Math.PI * 2; if (Math.abs(r) > 0.01) { a.rotation.y += r * Math.min(1, dt * 9); needs = true; } if (st && st.over && up && st.won === false && !st.tie) { if (a.userData.rig.state !== 'cheer') rigState(a, 'cheer'); } else if (a.userData.rig.state === 'cheer') rigState(a, 'stand'); });
  if (S.hand) {
    const H = S.hand, p = duSight6(now), k = Math.min(1, (now - H.t0) / 260); const back = H.gone ? Math.min(1, (now - H.gone) / 140) * 0.22 : S.held ? 0.1 : 0; S.sight.visible = !H.gone && !!S.aim; if (!H.gone) { S.sight.position.copy(duPt6(p.x, p.y, 0.05)); H.p = p; }
    const q = H.p || p; const V = m => S.g.worldToLocal(cam.localToWorld(m)); H.d.position.copy(V(new THREE.Vector3(0.2 + q.x * 0.06, -0.4 - (1 - k) * (1 - k) * 0.4 - q.y * 0.05, -1.25 + back))); duAim6(H.d, duPt6(q.x, q.y, 0)); needs = true;
  } else S.sight.visible = false;
  for (const f of S.fly) {
    const u = Math.min(1, (now - f.t0) / f.dur), arc = 0.16; f.d.position.lerpVectors(f.from, f.to, u); f.d.position.y += Math.sin(u * Math.PI) * arc; const n = Math.min(1, u + 0.06), h = new THREE.Vector3().lerpVectors(f.from, f.to, n); h.y += Math.sin(n * Math.PI) * arc; if (u < 0.92) duAim6(f.d, h);
    if (u >= 1) { f.end = true; S.g.remove(f.d); const d = duStick6(f.hit, f.mine); d.userData.hit = now; d.userData.q = d.quaternion.clone(); if (!f.quiet) duPop6(f.hit); if (f.a) setTimeout(() => { if (f.a.userData.rig.state === 'dartGo') rigState(f.a, 'stand'); }, 300); if (f.done) f.done(); } needs = true;
  } if (S.fly.some(f => f.end)) S.fly = S.fly.filter(f => !f.end);
  for (const d of S.me.concat(S.op)) if (d.userData.q) { const a = (now - d.userData.hit) / 1000; d.quaternion.copy(d.userData.q); if (a < 0.6) d.rotateX(Math.sin(a * 60) * 0.07 * Math.exp(-a * 7)); else d.userData.q = null; needs = true; }
  for (const p of S.pops) { const a = (now - p.t0) / 1300; p.m.position.y = p.y + a * 0.3; p.m.material.opacity = a < 0.6 ? 1 : Math.max(0, 1 - (a - 0.6) / 0.4); if (a >= 1) { S.g.remove(p.m); p.m.material.map.dispose(); p.m.material.dispose(); p.end = true; } needs = true; } if (S.pops.some(p => p.end)) S.pops = S.pops.filter(p => !p.end);
  duScore6(); if (S.on) duDesk6();
}
function duScore6() {
  const S = DU6, st = S.st, D = window.FELT_GAMES.DUEL; [0, 1].forEach(s => {
    const l = st ? s ? st.me : st.op : [], r = st ? D.RIVALS[st.who] : null, tot = l.reduce((a, h) => a + h.s, 0), win = st && st.over && !st.tie && !!st.won === !!s, turn = st && st.live && (s ? st.turn : !st.turn), T = S.scr[s], sig = [st ? st.who : 'i', l.map(h => h.s), win, turn].join(); if (sig === T.sig) return; T.sig = sig;
    const c = T.c.getContext('2d'), W = 400, H = 620; c.fillStyle = win ? '#ffcf4a' : '#0f1713'; c.fillRect(0, 0, W, H); c.fillStyle = win ? '#e39a14' : turn ? '#1c6b4b' : '#1c2a23'; c.fillRect(0, 0, W, 104); c.textAlign = 'center'; c.textBaseline = 'middle'; const ink = win ? '#3a1c00' : '#fff';
    c.fillStyle = ink; c.font = '900 54px Inter, Arial'; c.fillText(!st ? s ? 'YOU' : 'RIVAL' : s ? 'YOU' : r.n.toUpperCase(), W / 2, 56, W - 30); c.font = '900 158px Inter, Arial'; c.fillStyle = win ? '#3a1c00' : '#ffe7b0'; c.fillText(l.length ? tot : '-', W / 2, 212, W - 40); c.font = '700 30px Inter, Arial'; c.fillStyle = win ? '#3a1c00' : '#9fc4b2'; c.fillText(win ? 'WINNER' : st && st.over && st.tie ? 'TIED' : turn ? 'THROWING' : 'POINTS', W / 2, 312);
    for (let i = 0; i < 5; i++) { const y = 368 + i * 49, h = l[i]; c.fillStyle = win ? 'rgba(60,30,0,.14)' : 'rgba(255,255,255,.06)'; c.fillRect(30, y - 21, W - 60, 42); c.fillStyle = h ? s ? '#e2433a' : '#3f8be0' : 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(62, y, 9, 0, 7); c.fill(); c.fillStyle = h ? ink : 'rgba(255,255,255,.25)'; c.font = '800 34px Inter, Arial'; c.fillText(h ? h.s || 'miss' : '\u2013', W / 2 + 14, y + 2); } T.tex.needsUpdate = true; needs = true;
  });
}
function duOpen6(P, tb) { DU6.tray = desk6(P, tb, 2.9); DU6.on = true; DU6.tsig = ''; DU6.close = false; DU6.aim = null; }
function duClose6() { const S = DU6; S.on = false; S.tray = null; S.close = false; S.held = false; if (S.hand) { S.g.remove(S.hand.d); S.hand = null; } if (S.st && S.st.over) duSet6(null); }
function duDesk6() {
  const S = DU6, T = S.tray, N = window.NG_DUEL && window.NG_DUEL(); if (!T || !N) return; const sig = N.live + '|' + N.msg; if (sig === S.tsig) return; S.tsig = sig; const c = T.c.getContext('2d'), W = T.c.width, H = T.c.height; c.fillStyle = '#0f4a33'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(W / 2 - 250, 84, 500, 190); c.lineWidth = 4; c.strokeRect(W / 2 - 250, 84, 500, 190); c.fillStyle = '#ffe7b0'; c.font = '700 34px Cinzel, Georgia'; c.fillText(N.live ? 'RIDING ON THIS MATCH' : 'YOUR BET', W / 2, 114, 480); c.font = '800 32px Inter, Arial'; c.fillStyle = '#fff'; c.fillText(N.msg, W / 2, 46, W - 60); T.tex.needsUpdate = true; needs = true;
}
function duDef6() { return { cells: [{ key: 'bet', x0: -0.6, x1: 0.6, z0: 0.5, z1: 0.96, cx: 0, cz: 0.76 }], y: 1.302, cap: 4, dealer: [0, 1.36, -0.6], cam: [[0.2, 3.5, 4.9], [0, 2.25, -1.6]], acts: cpLedge(1.36, 1.3), home: { y: 1.302, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.18 }) } }; }
