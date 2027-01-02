/* ---------------- The Community Goal (Dec 24): a glass tower by the entrance that fills with gold chips ----------------
   Every table hand anyone plays adds to it; when it is full, everyone who helped gets the prize and the next goal starts. The numbers come from
   server/live.js through FELT_LIVE.state. A click opens the Live card (src/live-ui.js). */
const GOAL6 = { x: -14.4, z: 117, n: 320, shown: -1, want: 0, at: 0, sig: '', chips: null, scr: null, stage: 0, g: null, solo: !!window.FELT_DEMO };
function goal6() {
  const S = GOAL6, { gold, light, ivory } = mats6(), g = S.g = tableGroup(S.x, S.z, { kind: 'goal', label: S.solo ? 'WEEKLY GOAL' : 'COMMUNITY GOAL' }), dark = nero6(); g.rotation.y = Math.PI * 0.6; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone();
  P6(g, new THREE.CylinderGeometry(1.7, 1.78, 0.18, 56), dark, 0, 0.09, 0); P6(g, new THREE.TorusGeometry(1.72, 0.028, 8, 72), gold, 0, 0.18, 0, { rx: Math.PI / 2 });
  g.add(turned6([[1.18, 0.18], [1.18, 0.3], [1.06, 0.36], [1.0, 0.46], [1.0, 0.98], [1.08, 1.04], [1.18, 1.12], [1.18, 1.22], [0, 1.22]], ivory)); for (const [r, y] of [[1.03, 0.42], [1.03, 1.0], [1.19, 1.17]]) P6(g, new THREE.TorusGeometry(r, 0.026, 8, 64), gold, 0, y, 0, { rx: Math.PI / 2 });
  // the glass, its brass rings at a quarter, a half and three quarters, four slim rods and the cap with a crown
  P6(g, new THREE.CylinderGeometry(0.86, 0.86, 3.7, 56, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, transparent: true, opacity: 0.16, roughness: 0.04, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }), 0, 3.07, 0).renderOrder = 3;
  for (let i = 0; i <= 4; i++) P6(g, new THREE.TorusGeometry(0.88, i % 4 ? 0.022 : 0.05, 10, 64), gold, 0, 1.24 + i * 0.915, 0, { rx: Math.PI / 2 });
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; P6(g, new THREE.CylinderGeometry(0.03, 0.03, 3.7, 14), gold, Math.cos(a) * 0.93, 3.07, Math.sin(a) * 0.93); }
  g.add(turned6([[0.98, 4.9], [1.02, 4.96], [1.02, 5.08], [0.86, 5.14], [0.5, 5.3], [0.2, 5.42], [0.12, 5.5], [0, 5.52]], gold)); P6(g, new THREE.TorusGeometry(0.9, 0.03, 8, 64), light, 0, 4.88, 0, { rx: Math.PI / 2 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; P6(g, new THREE.ConeGeometry(0.07, 0.34, 14), gold, Math.cos(a) * 0.26, 5.62, Math.sin(a) * 0.26); P6(g, new THREE.SphereGeometry(0.045, 14, 10), i % 2 ? gem6('#e0243a') : gem6('#2fae6a'), Math.cos(a) * 0.26, 5.82, Math.sin(a) * 0.26); } P6(g, new THREE.TorusGeometry(0.27, 0.05, 10, 40), gold, 0, 5.46, 0, { rx: Math.PI / 2 });
  // the chips: tumbled in, a little deeper with every one. The first `count` of them are shown
  const r = rng5(41), per = 9, chip = S.chips = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.052, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.85, roughness: 0.28 }), S.n), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3(), col = new THREE.Color(), H = 3.5 / S.n;
  for (let i = 0; i < S.n; i++) { const k = i % per, a = k < 3 ? k / 3 * 6.2832 + i * 0.7 : (k - 3) / (per - 3) * 6.2832 + i * 0.37, q = k < 3 ? 0.24 + r() * 0.06 : 0.6; at.set(Math.cos(a) * q, 1.27 + i * H, Math.sin(a) * q); Q.setFromEuler(E.set((r() - 0.5) * 0.9, r() * 6.28, (r() - 0.5) * 0.9)); chip.setMatrixAt(i, T.compose(at, Q, one)); chip.setColorAt(i, col.set(r() < 0.14 ? '#d8263a' : r() < 0.1 ? '#f4efe4' : '#f2bf4a')); }
  chip.count = 1; chip.frustumCulled = false; chip.userData.dyn = true; g.add(chip);
  // the count, on a slanted plate on the plinth
  const sc = S.scr = arcTex6(720, 300); sc.c.getContext('2d'); P6(g, rbox6(1.62, 0.7, 0.08, 0.035), gold, 0, 0.98, 1.24, { rx: -0.42 }); P6(g, new THREE.PlaneGeometry(1.52, 0.633), new THREE.MeshBasicMaterial({ map: sc.tex, toneMapped: false }), 0, 0.997, 1.284, { rx: -0.42, dyn: true }); P6(g, new THREE.CylinderGeometry(0.06, 0.09, 0.66, 20), gold, 0, 0.5, 1.2);
  title6(g, S.solo ? 'WEEKLY GOAL' : 'COMMUNITY GOAL', 3.0, 0, 6.35, -0.05); for (const s of [-1, 1]) P6(g, new THREE.CylinderGeometry(0.03, 0.03, 5.9, 14), gold, s * 1.22, 3.1, -0.02);
  goalScr6(null); anim.push(t => goalStep6(t));
}
function goalScr6(G) {
  const fmtN = n => Number(n || 0).toLocaleString('en-US');
  const S = GOAL6, W = 720, H = 300, c = S.scr.c.getContext('2d'); c.fillStyle = '#0b0e16'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffd66b'; c.font = '800 34px Inter, Arial'; c.fillText(G && G.stage > 1 ? 'GOAL ' + G.stage + ' THIS WEEK' : S.solo ? 'THIS WEEK' : 'THIS WEEK, TOGETHER', W / 2, 40);
  c.fillStyle = '#fff'; c.font = '900 84px Inter, Arial'; c.fillText(G ? fmtN(G.n) + ' / ' + fmtN(G.target) : 'PLAY A HAND', W / 2, 118, W - 50); c.fillStyle = '#c9d2e0'; c.font = '700 30px Inter, Arial'; c.fillText(S.solo ? 'table hands you have played' : 'table hands played by everyone', W / 2, 184); c.fillStyle = '#7df0b0'; c.font = '700 29px Inter, Arial'; c.fillText(S.solo ? 'Fill it for a free spin and a Lucky Box' : 'Play 5 to share a free spin and a Lucky Box', W / 2, 246, W - 40); S.scr.tex.needsUpdate = true;
}
function goalStep6(t) {
  const S = GOAL6; if (t - S.at > 1000) { S.at = t; const L = window.FELT_LIVE && window.FELT_LIVE.state, G = L && L.goal; if (G) { const sig = G.stage + ':' + G.n + ':' + G.target; if (sig !== S.sig) { S.sig = sig; goalScr6(G); needs = true; if (S.stage && G.stage > S.stage) burst(new THREE.Vector3(S.x, 5.2, S.z), 120, ['#ffd257', '#fff3c4', '#e0243a', '#2fae6a'], 5, 2400, 3, 0.08); S.stage = G.stage || 1; } S.want = Math.max(3, Math.round(Math.min(1, G.n / Math.max(1, G.target)) * S.n)); } }
  if (S.want !== S.shown && S.want) { S.shown += Math.sign(S.want - S.shown) * Math.min(4, Math.abs(S.want - S.shown)); S.chips.count = Math.max(1, S.shown); needs = true; }   // they pour in
}
