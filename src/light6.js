/* ---------------- Stop the Light (Dec 23): the arcade classic, full size ----------------
   A light races round a ring of forty bulbs. Hit the big red button when it is under the gold gate. Ten lights a round, each one faster, the gate
   jumps somewhere new every time and the light turns the other way. Dead on is 5, one off 2, two off 1. Free skill game: arcStart6('light')
   starts a round, the panel (ar* in src/games-ui.js) saves the best score. What you see is what you get: a press counts the bulb last drawn. */
const LT6 = { g: null, run: null, scr: null, sig: '', bulbs: null, gate: null, btn: null, at: 0, pos: null, last: 0 };
const LTR = { n: 40, R: 0.98, y: 1.52, z: -0.62, tilt: 0.62, t: 10, v0: 13, v1: 36 };
function light6(L) {
  const g = ngGroup(L), { gold, light, ivory } = mats6(), dark = nero6(), S = LT6, B = LTR, red = new THREE.MeshPhysicalMaterial({ color: 0xc21a2c, roughness: 0.22, clearcoat: 1 }), blk = new THREE.MeshPhysicalMaterial({ color: 0x0c0e16, roughness: 0.25, clearcoat: 1 });
  P6(g, new THREE.CylinderGeometry(1.62, 1.7, 0.16, 56), dark, 0, 0.08, -0.45); P6(g, new THREE.TorusGeometry(1.64, 0.025, 8, 72), gold, 0, 0.16, -0.45, { rx: Math.PI / 2 });
  P6(g, new THREE.CylinderGeometry(0.6, 1.0, 0.8, 48), red, 0, 0.55, -0.62); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const m = P6(g, new THREE.BoxGeometry(0.03, 0.86, 0.03), gold, Math.cos(a) * 0.81, 0.55, -0.62 + Math.sin(a) * 0.81); m.rotation.set(Math.sin(a) * -0.46, 0, Math.cos(a) * 0.46); }
  // the dial leans towards you: a starburst face, a bulb every nine degrees, a gold rim
  const d = new THREE.Group(); d.position.set(0, B.y, B.z); d.rotation.x = B.tilt; g.add(d);
  P6(d, new THREE.CylinderGeometry(1.2, 1.08, 0.2, 72), blk, 0, -0.06, 0); P6(d, new THREE.TorusGeometry(1.19, 0.05, 14, 96), gold, 0, 0.05, 0, { rx: Math.PI / 2 }); P6(d, new THREE.TorusGeometry(0.76, 0.022, 10, 80), gold, 0, 0.05, 0, { rx: Math.PI / 2 });
  const face = canvasTex(900, 900, (c, W) => { const h = W / 2; for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? '#1c1440' : '#35208a'; c.beginPath(); c.moveTo(h, h); c.arc(h, h, h, (i - 0.5) / 40 * 6.2832, (i + 0.5) / 40 * 6.2832); c.fill(); } const q = c.createRadialGradient(h, h, 20, h, h, h * 0.66); q.addColorStop(0, '#ffcf5a'); q.addColorStop(0.45, '#e0432a'); q.addColorStop(1, '#5a1030'); c.fillStyle = q; c.beginPath(); c.arc(h, h, h * 0.62, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,232,170,.5)'; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832; c.beginPath(); c.moveTo(h + Math.cos(a - 0.05) * 90, h + Math.sin(a - 0.05) * 90); c.lineTo(h + Math.cos(a) * h * 0.6, h + Math.sin(a) * h * 0.6); c.lineTo(h + Math.cos(a + 0.05) * 90, h + Math.sin(a + 0.05) * 90); c.fill(); } });
  P6(d, new THREE.CircleGeometry(1.15, 72), new THREE.MeshPhysicalMaterial({ map: face, roughness: 0.3, clearcoat: 0.8 }), 0, 0.048, 0, { rx: -Math.PI / 2 });
  const cup = new THREE.InstancedMesh(new THREE.TorusGeometry(0.062, 0.014, 6, 18), gold, B.n), bl = S.bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), B.n), M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), I = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < B.n; i++) { const [x, z] = ltAt6(i); cup.setMatrixAt(i, M.compose(new THREE.Vector3(x, 0.06, z), Q, I)); bl.setMatrixAt(i, M.makeTranslation(x, 0.08, z)); bl.setColorAt(i, new THREE.Color(0x3a2410)); }
  bl.userData.dyn = true; bl.frustumCulled = false; d.add(cup, bl);
  // the gate: a gold arch over one bulb, with a pointer inside the ring
  const gt = S.gate = new THREE.Group(); gt.userData.dyn = true; d.add(gt); P6(gt, new THREE.TorusGeometry(0.125, 0.022, 10, 28, Math.PI), gold, 0, 0.06, B.R).rotation.y = 0; P6(gt, new THREE.ConeGeometry(0.07, 0.2, 4), glowM('#ffd257'), 0, 0.09, B.R - 0.24, { rx: Math.PI / 2 }); P6(gt, new THREE.SphereGeometry(0.035, 14, 10), glowM('#5fff9a'), 0, 0.2, B.R); gt.traverse(o => { o.frustumCulled = false; });
  // glass over the middle, with the prize light inside
  P6(d, new THREE.SphereGeometry(0.42, 40, 20, 0, 6.2832, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, roughness: 0.04, clearcoat: 1, depthWrite: false }), 0, 0.06, 0); P6(d, new THREE.TorusGeometry(0.42, 0.025, 10, 48), gold, 0, 0.06, 0, { rx: Math.PI / 2 }); S.star = P6(d, new THREE.OctahedronGeometry(0.19, 0), new THREE.MeshPhysicalMaterial({ color: 0xffd257, roughness: 0.1, metalness: 0.5, emissive: 0xffa21a, emissiveIntensity: 0.7 }), 0, 0.28, 0, { dyn: true }); S.star.frustumCulled = false;
  // the button, on its own stand in front of you
  P6(g, new THREE.CylinderGeometry(0.2, 0.3, 0.92, 32), dark, 0, 0.6, 0.86); P6(g, new THREE.CylinderGeometry(0.34, 0.3, 0.12, 40), gold, 0, 1.1, 0.86); P6(g, new THREE.TorusGeometry(0.3, 0.02, 8, 48), light, 0, 1.165, 0.86, { rx: Math.PI / 2 });
  const bt = S.btn = new THREE.Group(); bt.userData.dyn = true; bt.position.set(0, 1.16, 0.86); g.add(bt); const bm = S.btnM = new THREE.MeshPhysicalMaterial({ color: 0xe8202a, roughness: 0.2, clearcoat: 1, emissive: 0xff1a1a, emissiveIntensity: 0.35 }); P6(bt, new THREE.CylinderGeometry(0.24, 0.25, 0.12, 40), bm, 0, 0.05, 0); P6(bt, new THREE.SphereGeometry(0.24, 36, 14, 0, 6.2832, 0, Math.PI / 2), bm, 0, 0.11, 0).scale.y = 0.42; bt.traverse(o => { o.frustumCulled = false; });
  // the board behind, on two gold posts
  for (const s of [-1, 1]) P6(g, new THREE.CylinderGeometry(0.045, 0.05, 2.75, 16), gold, s * 1.12, 1.45, -1.75); const scr = S.scr = arcTex6(512, 230); P6(g, rbox6(2.3, 1.02, 0.1, 0.04), blk, 0, 3.12, -1.75); P6(g, new THREE.PlaneGeometry(2.05, 0.92), new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false }), 0, 3.12, -1.69, { dyn: true }); P6(g, new THREE.BoxGeometry(2.3, 0.03, 0.04), light, 0, 2.58, -1.69); title6(g, 'STOP THE LIGHT', 2.9, 0, 4.0, -1.7);
  Object.assign(S, { g, sig: '', pos: null, run: null }); S.gate.rotation.y = 0; ltScr6(); g.userData.seats = [];
  g.userData.piece = { press: () => ltHit6() };
  for (const [dz, r] of [[-0.45, 1.6], [0.86, 0.4]]) { const w = new THREE.Vector3(0, 0, dz).applyMatrix4(g.userData.P); solids.push({ x: w.x, z: w.z, r, lvl: L.lvl || 0 }); }
  anim.push(t => ltStep6(t)); return g;
}
// bulb i sits i steps round from the one nearest you
function ltAt6(i) { const a = i / LTR.n * Math.PI * 2; return [Math.sin(a) * LTR.R, Math.cos(a) * LTR.R]; }
function ltScr6() { const S = LT6, R = S.run, sig = R ? R.score + '|' + R.k + '|' + (R.msg || '') : 'idle' + TOP6.n + '|' + (S.lastScore || 0); if (sig === S.sig || !S.scr) return; S.sig = sig; arcBoard6(S.scr.c, R ? R.msg || 'HIT IT AT THE GOLD GATE' : topIdle6('light', 'STOP THE LIGHT'), String(R ? LTR.t - R.k : LTR.t), String(R ? R.score : S.lastScore || 0), 'LIGHTS LEFT', 'POINTS'); S.scr.tex.needsUpdate = true; needs = true; }
function ltNext6(R, now) { R.gate = Math.floor(Math.random() * LTR.n); R.dir = R.k % 2 ? -1 : 1; R.from = (R.gate + Math.floor(LTR.n * (0.3 + Math.random() * 0.4))) % LTR.n; R.v = LTR.v0 + (LTR.v1 - LTR.v0) * R.k / (LTR.t - 1); R.t0 = now + 500; R.stop = 0; R.msg = ''; LT6.at = R.from; }
function ltHit6() {
  const S = LT6, R = S.run, now = performance.now(); if (!R || R.stop || now < R.t0) return false; S.down = now; let off = Math.abs(S.at - R.gate); off = Math.min(off, LTR.n - off); const pts = [5, 2, 1][off] || 0; R.stop = now; R.pts = pts; R.score += pts; R.k++; R.msg = ['DEAD ON! +5', 'SO CLOSE. +2', 'NEARLY. +1'][off] || off + ' BULBS OFF';
  if (R.snd) R.snd(pts > 1 ? 'win' : pts ? 'chip' : 'lose'); if (pts) { const [x, z] = ltAt6(S.at); burst(S.bulbs.localToWorld(new THREE.Vector3(x, 0.1, z)), pts === 5 ? 46 : 14, ['#ffd257', '#fff', '#ff5a4d'], 3, 1100, 2.6, 0.045); } R.cb && R.cb('score', R.score, pts); needs = true; return true;
}
function ltStep6(t) {
  const S = LT6, B = LTR, now = performance.now(), R = S.run; if (!R && (cam.position.distanceTo(S.pos || (S.pos = S.g.getWorldPosition(new THREE.Vector3()))) > 30 || now - S.last < 60)) return; S.last = now;
  if (R) {
    if (R.stop) { if (now - R.stop > 1100) { if (R.k >= B.t) { S.run = null; S.lastScore = R.score; R.cb && R.cb('end', R.score); } else ltNext6(R, now); } }
    else if (now >= R.t0) { S.at = (((R.from + R.dir * Math.floor((now - R.t0) / 1000 * R.v)) % B.n) + B.n) % B.n; if (now - R.t0 > 15000) { R.stop = now; R.k++; R.msg = 'TOO SLOW'; R.cb && R.cb('score', R.score, 0); } }   // walked off: the round still finishes
  }
  const C = S.C || (S.C = [0x33200e, 0xfff2c0, 0xffa63a, 0xb85a18, 0x2fff8a].map(c => new THREE.Color(c))), hit = R && R.stop && R.pts === 5, idle = !R ? Math.floor(t / 90) : 0;
  for (let i = 0; i < B.n; i++) { let c = C[0]; if (!R) c = (i + idle) % 8 === 0 ? C[1] : (i + idle) % 8 === 7 ? C[2] : C[0]; else { const back = ((S.at - i) * R.dir % B.n + B.n) % B.n; c = back === 0 ? (R.stop ? (Math.floor(now / 90) % 2 ? C[1] : C[2]) : C[1]) : hit ? ((i + Math.floor(now / 70)) % 4 < 2 ? C[1] : C[2]) : !R.stop && back === 1 ? C[2] : !R.stop && back === 2 ? C[3] : i === R.gate ? C[4] : C[0]; } S.bulbs.setColorAt(i, c); }
  S.bulbs.instanceColor.needsUpdate = true; S.gate.visible = !!R; if (R) { const w = R.gate / B.n * Math.PI * 2, e = S.gate.rotation.y, df = Math.atan2(Math.sin(w - e), Math.cos(w - e)); S.gate.rotation.y += now < R.t0 - 80 ? df * 0.4 : df; }
  const dn = S.down ? Math.max(0, 1 - (now - S.down) / 260) : 0; S.btn.position.y = 1.16 - dn * 0.075; S.btnM.emissiveIntensity = R && !R.stop && now >= R.t0 ? 0.75 + Math.sin(now / 120) * 0.35 : 0.3; S.star.rotation.y = now / (hit ? 90 : 900); S.star.position.y = 0.28 + (hit ? Math.abs(Math.sin(now / 110)) * 0.12 : Math.sin(now / 700) * 0.02);
  ltScr6(); needs = true;
}
