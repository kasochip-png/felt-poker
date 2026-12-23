/* ---------------- The Big Spin (Dec 23): a game show on its own stage ----------------
   A drum wheel twice your height carries twenty numbers from 5 to 100. You and two regulars take one or two spins each, and the closest to 100
   without going over takes the round. The wheel really turns: it lands on the number the server drew, slowing panel by panel past the gold arrows.
   Rules: SHOW in src/games.js, rounds in server/games.js (g.show). Panel: sh* in src/games-ui.js, which tells this file what to show. */
const SW6 = { g: null, drum: null, ang: 0, spin: null, set: null, sig: '', on: false, tray: null, av: {}, last: 0 };
const SWG = { R: 1.72, y: 2.35, z: -3.3, w: 1.5, X: 2.45 }, SW_N = [100, 45, 75, 10, 60, 30, 85, 50, 5, 70, 35, 95, 20, 65, 40, 80, 15, 55, 90, 25];
function show6(L) {
  const g = ngGroup(L), { gold, light, ivory } = mats6(), dark = nero6(), S = SW6, B = SWG, step = Math.PI * 2 / 20, blk = new THREE.MeshPhysicalMaterial({ color: 0x0c0a16, roughness: 0.22, clearcoat: 1 });
  // the stage: a round black floor with a sunburst, one step up, lights round the edge
  P6(g, new THREE.CylinderGeometry(3.75, 3.85, 0.18, 72), dark, 0, 0.09, -2.7); P6(g, new THREE.TorusGeometry(3.78, 0.03, 8, 96), gold, 0, 0.18, -2.7, { rx: Math.PI / 2 });
  const star = canvasTex(1024, 1024, (c, W) => { const h = W / 2; c.fillStyle = '#160b33'; c.fillRect(0, 0, W, W); for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#2c1670' : '#4a1d8f'; c.beginPath(); c.moveTo(h, h); c.arc(h, h, h, i / 24 * 6.2832, (i + 1) / 24 * 6.2832); c.fill(); } c.strokeStyle = '#ffd36a'; for (const [r, w] of [[0.97, 10], [0.6, 4]]) { c.lineWidth = w; c.beginPath(); c.arc(h, h, h * r, 0, 7); c.stroke(); } });
  P6(g, new THREE.CircleGeometry(3.7, 72), new THREE.MeshPhysicalMaterial({ map: star, roughness: 0.16, clearcoat: 1 }), 0, 0.186, -2.7, { rx: -Math.PI / 2 });
  // velvet curtain in real folds behind, a gold arch of bulbs round it
  const fold = new THREE.PlaneGeometry(7.0, 4.7, 168, 1), fp = fold.attributes.position; for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); fp.setZ(i, Math.sin(x * 11) * 0.1 + Math.sin(x * 4.3) * 0.05); } fold.computeVertexNormals(); P6(g, fold, new THREE.MeshStandardMaterial({ color: 0x9c1230, roughness: 0.75, emissive: 0x4a0414, emissiveIntensity: 0.5, side: THREE.DoubleSide }), 0, 2.5, -5.75);
  for (const s of [-1, 1]) { P6(g, new THREE.CylinderGeometry(0.2, 0.24, 4.9, 28), ivory, s * 3.55, 2.5, -5.55); P6(g, new THREE.CylinderGeometry(0.3, 0.22, 0.24, 28), gold, s * 3.55, 5.0, -5.55); P6(g, new THREE.SphereGeometry(0.24, 24, 16), gold, s * 3.55, 5.3, -5.55); }
  P6(g, rbox6(7.5, 1.05, 0.34, 0.1), blk, 0, 5.35, -5.5); P6(g, rbox6(7.6, 0.07, 0.4, 0.03), gold, 0, 4.84, -5.5); P6(g, rbox6(7.6, 0.07, 0.4, 0.03), gold, 0, 5.87, -5.5); title6(g, 'THE BIG SPIN', 4.3, 0, 5.35, -5.31);
  const bl = S.bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 12, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), 72), M4 = new THREE.Matrix4(); bl.userData.dyn = true; bl.frustumCulled = false;
  for (let i = 0; i < 72; i++) { let x, y; if (i < 36) { x = (i / 35 - 0.5) * 7.2; y = 4.95 + (i % 2) * 0; } else { x = ((i - 36) / 35 - 0.5) * 7.2; y = 5.76; } bl.setMatrixAt(i, M4.makeTranslation(x, y, -5.29)); bl.setColorAt(i, new THREE.Color(0xffd27a)); } g.add(bl);
  // the drum
  const d = S.drum = new THREE.Group(); d.userData.dyn = true; d.position.set(0, B.y, B.z); g.add(d); P6(d, new THREE.CylinderGeometry(B.R - 0.07, B.R - 0.07, B.w - 0.04, 60).rotateZ(Math.PI / 2), blk, 0, 0, 0);
  const cols = ['#6a35d6', '#1f8fd8', '#e0397a', '#18a77d', '#e8842a'], ph = 2 * B.R * Math.tan(step / 2) - 0.03;
  const pn = numbered6(new THREE.BoxGeometry(B.w, ph, 0.07), 20, 5, 4, (c, n, W) => { const v = SW_N[n - 1], top = v === 100; const q = c.createLinearGradient(0, 0, 0, W); q.addColorStop(0, top ? '#ffe89a' : cols[(n - 1) % 5]); q.addColorStop(1, top ? '#e8a11e' : cols[(n - 1) % 5]); c.fillStyle = q; c.fillRect(0, 0, W, W); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(0, 0, W, W * 0.3); c.save(); c.translate(W / 2, W / 2 + 6); c.scale(0.52, 1.25); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 ' + W * 0.62 + 'px Inter, Arial'; c.lineWidth = 10; c.strokeStyle = top ? '#7a1010' : 'rgba(0,0,0,.45)'; c.strokeText(v, 0, 0); c.fillStyle = top ? '#c3101c' : '#fff'; c.fillText(v, 0, 0); c.restore(); }, new THREE.MeshStandardMaterial({ roughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0 }), 192), Q = new THREE.Quaternion(), E = new THREE.Euler(), I = new THREE.Vector3(1, 1, 1), V = new THREE.Vector3();
  const peg = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, B.w + 0.34, 10).rotateZ(Math.PI / 2), gold, 20), lamp = S.lamp = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), 40);
  for (let i = 0; i < 20; i++) { const a = i * step, b = a + step / 2; pn.setMatrixAt(i, M4.compose(V.set(0, Math.sin(a) * B.R, Math.cos(a) * B.R), Q.setFromEuler(E.set(-a, 0, 0)), I)); peg.setMatrixAt(i, M4.compose(V.set(0, Math.sin(b) * (B.R + 0.05), Math.cos(b) * (B.R + 0.05)), Q.identity(), I)); for (const s of [0, 1]) { lamp.setMatrixAt(i * 2 + s, M4.makeTranslation((s ? 1 : -1) * (B.w / 2 + 0.15), Math.sin(a) * (B.R - 0.02), Math.cos(a) * (B.R - 0.02))); lamp.setColorAt(i * 2 + s, new THREE.Color(0xffd27a)); } }
  peg.frustumCulled = lamp.frustumCulled = false; d.add(pn, peg, lamp);
  const side = canvasTex(512, 512, (c, W) => { const h = W / 2; for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? '#ffcf5a' : '#c3102f'; c.beginPath(); c.moveTo(h, h); c.arc(h, h, h, i / 20 * 6.2832, (i + 1) / 20 * 6.2832); c.fill(); } c.fillStyle = '#160b33'; c.beginPath(); c.arc(h, h, h * 0.42, 0, 7); c.fill(); });
  for (const s of [-1, 1]) { P6(d, new THREE.CircleGeometry(B.R - 0.02, 60), new THREE.MeshStandardMaterial({ map: side, roughness: 0.4 }), s * (B.w / 2 + 0.02), 0, 0, { ry: s * Math.PI / 2 }); P6(d, new THREE.TorusGeometry(B.R, 0.07, 14, 80), gold, s * (B.w / 2 + 0.06), 0, 0, { ry: Math.PI / 2 }); P6(d, new THREE.CylinderGeometry(0.22, 0.22, 0.3, 28).rotateZ(Math.PI / 2), gold, s * (B.w / 2 + 0.16), 0, 0); }
  d.traverse(o => { o.frustumCulled = false; });
  // its frame, and the two gold arrows that point at the number
  for (const s of [-1, 1]) { for (const k of [-1, 1]) P6(g, rbox6(0.16, 2.5, 0.2, 0.05), blk, s * (B.w / 2 + 0.36), 1.27, B.z + k * 0.62, { rx: k * -0.42 }); P6(g, rbox6(0.24, 0.16, 2.5, 0.05), gold, s * (B.w / 2 + 0.36), 0.26, B.z); P6(g, new THREE.CylinderGeometry(0.2, 0.2, 0.22, 28).rotateZ(Math.PI / 2), gold, s * (B.w / 2 + 0.38), B.y, B.z);
    const ar = P6(g, new THREE.ConeGeometry(0.2, 0.5, 4), new THREE.MeshPhysicalMaterial({ color: 0xffd257, metalness: 0.7, roughness: 0.18, emissive: 0xff9d1a, emissiveIntensity: 0.5 }), s * (B.w / 2 + 0.42), B.y, B.z + B.R + 0.03); ar.rotation.z = s * Math.PI / 2; P6(g, new THREE.CylinderGeometry(0.045, 0.045, 1.05, 14).rotateX(Math.PI / 2), gold, s * (B.w / 2 + 0.55), B.y, B.z + B.R - 0.5); }
  // three score desks: a regular on each side, yours under the wheel
  S.scr = [-1, 0, 1].map(s => { const t = arcTex6(420, 250), x = s * B.X, z = s ? -1.75 : -1.05, h = s ? 1.18 : 1.72, sh = s ? h - 0.24 : 0.72, a = -s * 0.3; const q = new THREE.Group(); q.position.set(x, 0.18, z); q.rotation.y = a; g.add(q); P6(q, rbox6(1.3, h, 0.5, 0.08), blk, 0, h / 2, 0); P6(q, rbox6(1.42, 0.07, 0.62, 0.03), gold, 0, h, 0); P6(q, new THREE.PlaneGeometry(1.2, sh), new THREE.MeshBasicMaterial({ map: t.tex, toneMapped: false }), 0, s ? h / 2 - 0.02 : h - 0.48, 0.262, { dyn: true }); const lt = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); P6(q, rbox6(1.42, 0.05, 0.03, 0.01), lt, 0, h - 0.07, 0.27, { dyn: true }); t.lt = lt; return t; });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.ConeGeometry(1.0, 5.2, 28, 1, true), new THREE.MeshBasicMaterial({ color: s > 0 ? 0x8f7bff : 0xff9fd0, transparent: true, opacity: 0.075, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); p.geometry.translate(0, -2.6, 0); p.position.set(s * 3.0, 5.6, -4.6); p.userData.dyn = true; p.frustumCulled = false; g.add(p); (S.beam = S.beam || [])[s > 0 ? 1 : 0] = p; }
  Object.assign(S, { g, sig: '', pos: null, av: {}, ang: 0, spin: null }); swFolk6(['Echo', 'Belle']); d.rotation.x = 0; g.userData.seats = [];
  for (const [x, z, r] of [[0, -3.3, 1.5], [-B.X, -2.1, 0.8], [B.X, -2.1, 0.8], [0, -1.05, 0.7], [-2.4, -5.0, 1.0], [2.4, -5.0, 1.0], [0, -5.2, 1.0]]) { const w = new THREE.Vector3(x, 0, z).applyMatrix4(g.userData.P); solids.push({ x: w.x, z: w.z, r, lvl: L.lvl || 0 }); }
  anim.push(t => swStep6(t)); return g;
}
// the two regulars behind the side desks
function swFolk6(names) {
  const S = SW6; if (S.names && S.names.join() === names.join() && S.av[names[0]]) return; S.names = names; for (const k in S.av) S.av[k].visible = false;
  names.forEach((n, i) => { const s = i ? 1 : -1; let a = S.av[n]; if (!a) { a = S.av[n] = avatar(dressFor(n), { seed: n }); a.scale.setScalar(1.15); a.userData.dyn = true; S.g.add(a); } a.visible = true; a.position.set(s * (SWG.X + 0.12), 0.18, -2.35); a.rotation.y = -s * 0.3; a.userData.slot = i ? 2 : 0; });
}
// state from the panel: rows [{ n, v, me }] in playing order, whose turn it is, and who won
function swSet6(set) {
  const S = SW6; S.set = set; needs = true; if (!S.g || !set) return; const o = set.rows.filter(r => !r.me).map(r => r.n); if (o.length === 2) swFolk6(o);
}
function swTot6(v) { const t = v.reduce((a, b) => a + b, 0); return t; }
// turn the drum to a number; done() runs when it has settled
function swSpin6(v, ms, done, tick) {
  const S = SW6, i = SW_N.indexOf(v), step = Math.PI * 2 / 20, from = S.ang; let to = i * step + (Math.random() - 0.5) * step * 0.5; const turns = ms > 3000 ? 3 : 2; while (to < from + Math.PI * 2 * turns) to += Math.PI * 2; S.spin = { from, to, rest: Math.round(to / step) * step, t0: performance.now(), ms, done, tick, pk: Math.floor(from / step + 0.5) }; needs = true;
}
function swBoard6(t) {
  const S = SW6, set = S.set, sig = set ? JSON.stringify([set.rows, set.turn, set.win, set.off]) : 'idle'; if (sig === S.sig) return; S.sig = sig; let side = 0;
  const put = (T, r, i) => { const c = T.c.getContext('2d'), W = 420, H = 250, tot = r ? swTot6(r.v) : 0, bust = tot > 100, win = set && set.win === i && r, turn = set && set.turn === i; const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, win ? '#ffcf4a' : bust ? '#5a1020' : turn ? '#2a56c8' : '#26164f'); q.addColorStop(1, win ? '#d98a10' : bust ? '#2c0610' : turn ? '#122a78' : '#120a2c'); c.fillStyle = q; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = win ? '#3a1c00' : '#ffe7b0'; c.font = '800 40px Inter, Arial'; c.fillText(r ? (r.me ? 'YOU' : r.n.toUpperCase()) : 'YOUR SCORE', W / 2, 36, W - 30);
    c.fillStyle = win ? '#3a1c00' : '#fff'; const off = set && set.off && set.off[i]; c.font = '900 122px Inter, Arial'; c.fillText(off ? off : r && r.v.length ? bust ? 'OVER' : tot : '-', W / 2, 128, W - 40); c.font = '700 32px Inter, Arial'; c.fillStyle = win ? '#3a1c00' : '#cbbcff'; c.fillText(win ? 'WINNER' : off ? 'SPIN-OFF' : r && r.v.length > 1 ? r.v.join(' + ') : turn ? 'SPINNING' : r && r.v.length ? 'STAYED ON ' + tot : r ? 'UP NEXT' : 'CLOSEST TO 100', W / 2, 218, W - 30); T.tex.needsUpdate = true; T.lt.color.set(win ? 0xffd257 : turn ? 0x7fd0ff : 0x59408f); };
  if (!set) { put(S.scr[0], { n: S.names[0], v: [] }, -1); put(S.scr[1], null, -1); put(S.scr[2], { n: S.names[1], v: [] }, -1); } else set.rows.forEach((r, i) => put(S.scr[r.me ? 1 : side++ ? 2 : 0], r, i));
  needs = true;
}
function swStep6(t) {
  const S = SW6, now = performance.now(), sp = S.spin, far = cam.position.distanceTo(S.pos || (S.pos = S.g.getWorldPosition(new THREE.Vector3()))); if (S.names) for (const n of S.names) if (S.av[n]) S.av[n].visible = far < 34; if (!sp && (far > 34 || now - S.last < 50)) return; const dt = Math.min(0.1, (now - S.last) / 1000); S.last = now;
  if (sp) { const u = Math.min(1, (now - sp.t0) / sp.ms), step = Math.PI * 2 / 20; if (u < 1) { const e = 1 - Math.pow(1 - u, 3.2); S.ang = sp.from + (sp.to - sp.from) * e; } else { const k = Math.min(1, (now - sp.t0 - sp.ms) / 260); S.ang = sp.to + (sp.rest - sp.to) * k * k * (3 - 2 * k); if (k >= 1) { S.spin = null; S.ang = sp.rest % (Math.PI * 2); if (sp.done) sp.done(); } } const pk = Math.floor(S.ang / step + 0.5); if (S.spin && pk !== sp.pk) { sp.pk = pk; if (sp.tick && now - (sp.tk || 0) > 45) { sp.tk = now; sp.tick(); } } S.drum.rotation.x = S.ang; }
  else if (!S.set) { S.ang += dt * 0.18; S.drum.rotation.x = S.ang; }
  else { const step = Math.PI * 2 / 20, r = Math.round(S.ang / step) * step; if (Math.abs(r - S.ang) > 1e-4) { S.ang += (r - S.ang) * 0.3; S.drum.rotation.x = S.ang; } }
  const A = S.C || (S.C = [0xfff3c8, 0x7a4a18, 0xffb02e].map(c => new THREE.Color(c))), won = S.set && S.set.win != null, ph = Math.floor(now / (won || sp ? 90 : 260)); for (let i = 0; i < 72; i++) S.bulbs.setColorAt(i, A[(i + ph) % 3 === 0 ? 0 : won && ph % 2 ? 2 : 1]); S.bulbs.instanceColor.needsUpdate = true; for (let i = 0; i < 40; i++) S.lamp.setColorAt(i, A[((i >> 1) + ph) % 4 === 0 ? 0 : 2]); S.lamp.instanceColor.needsUpdate = true;
  S.beam.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = s * (-0.42 + Math.sin(now / 1500 + i * 2) * 0.2); b.rotation.x = -0.35 + Math.sin(now / 1900 + i) * 0.14; });
  if (S.set && S.names) S.names.forEach(n => { const a = S.av[n], w = S.set.win != null && S.set.rows[S.set.win].n === n; a.position.y = 0.18 + (w ? Math.abs(Math.sin(now / 170)) * 0.35 : 0); });
  swBoard6(t); if (S.on) swDesk6(); needs = true;
}
function swOpen6(P, tb) { SW6.tray = desk6(P, tb, 2.9); SW6.on = true; SW6.tsig = ''; }
function swClose6() { SW6.on = false; SW6.tray = null; }
function swDesk6() {
  const S = SW6, T = S.tray, N = window.NG_SHOW && window.NG_SHOW(); if (!T || !N) return; const sig = N.live + '|' + N.msg; if (sig === S.tsig) return; S.tsig = sig; const c = T.c.getContext('2d'), W = T.c.width, H = T.c.height; c.fillStyle = '#2a1264'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(W / 2 - 250, 84, 500, 190); c.lineWidth = 4; c.strokeRect(W / 2 - 250, 84, 500, 190); c.fillStyle = '#ffe7b0'; c.font = '700 34px Cinzel, Georgia'; c.fillText(N.live ? 'RIDING ON THIS ROUND' : 'YOUR BET', W / 2, 114, 480); c.font = '800 32px Inter, Arial'; c.fillStyle = '#fff'; c.fillText(N.msg, W / 2, 46, W - 60);
  c.fillStyle = '#d9ccff'; for (const [x, a, b] of [[175, 'WIN THE ROUND', '2.6x'], [W - 175, 'SPIN 100', '+1x']]) { c.font = '700 26px Inter, Arial'; c.fillText(a, x, 150, 280); c.font = '900 54px Inter, Arial'; c.fillText(b, x, 200, 280); } T.tex.needsUpdate = true;
}
function swDef6() { return { cells: [{ key: 'bet', x0: -0.6, x1: 0.6, z0: 0.5, z1: 0.96, cx: 0, cz: 0.76 }], y: 1.302, cap: 4, dealer: [0, 1.36, -0.6], cam: [[0, 3.35, 4.9], [0, 2.15, -1.6]], acts: cpLedge(1.36, 1.3), home: { y: 1.302, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.18 }) } }; }
