/* ---------------- The dance floor and the jukebox (Dec 31) ----------------
   A floor of lit tiles you walk on. One tile turns gold: reach it before its light runs out and the next one comes quicker.
   No window and no buttons: your feet play it. The jukebox beside it changes the song (src/juke-ui.js makes the music and gives the beat). */
const DN6 = { x: 25, z: 124.3, N: 7, s: 0.85, on: false, gold: -1, n: 0, best: 0, st: 'wait', at: 0, w: 3, rip: [], bpm: 112, song: 0, name: '' };
function dance6() {
  const S = DN6, { gold, light, ivory } = mats6(), N = S.N, s = S.s, W = N * s, g = S.g = tableGroup(S.x + W / 2 + 1.25, S.z, { kind: 'juke', label: 'JUKEBOX', stand: [0, 1.7] }); g.rotation.y = -Math.PI / 2; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone();
  // ---- the floor ----
  const f = new THREE.Group(); f.position.set(S.x, 0, S.z); add(f);
  for (const q of [-1, 1]) { P6(f, rbox6(W + 0.5, 0.07, 0.22, 0.02), gold, 0, 0.035, q * (W / 2 + 0.14)); P6(f, rbox6(0.22, 0.07, W + 0.06, 0.02), gold, q * (W / 2 + 0.14), 0.035, 0); }
  P6(f, new THREE.BoxGeometry(W + 0.1, 0.03, W + 0.1), nero6(), 0, 0.02, 0);
  const tl = S.tl = new THREE.InstancedMesh(new THREE.BoxGeometry(s - 0.05, 0.03, s - 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), N * N), Mx = new THREE.Matrix4(), C = new THREE.Color();
  for (let i = 0; i < N * N; i++) { tl.setMatrixAt(i, Mx.makeTranslation((i % N - (N - 1) / 2) * s, 0.045, (Math.floor(i / N) - (N - 1) / 2) * s)); tl.setColorAt(i, C.set(0x222244)); } tl.userData.dyn = true; f.add(tl); tl.computeBoundingSphere();
  // the column of light over the gold tile
  const bm = S.beam = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.46, s * 0.46, 1.5, 4, 1, true, Math.PI / 4), new THREE.MeshBasicMaterial({ map: (() => { const t = canvasTex(4, 64, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,210,90,0)'); q.addColorStop(1, 'rgba(255,210,90,.75)'); x.fillStyle = q; x.fillRect(0, 0, w, h); }); return t; })(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })); bm.userData.dyn = true; bm.visible = false; f.add(bm);
  // ---- a brass arch from behind the jukebox carries the mirror ball out over the middle ----
  const H = 4.5, pts = [[0, 0, -0.75], [0, 2.4, -0.75], [0, 4.5, -0.2], [0, 5.2, 1.5], [0, 5.15, 3.2], [0, 4.95, W / 2 + 1.25]].map(a => new THREE.Vector3(...a)), cv = new THREE.CatmullRomCurve3(pts);
  for (const q of [-0.34, 0.34]) { const t = new THREE.Mesh(new THREE.TubeGeometry(cv, 48, 0.045, 8), gold); t.position.x = q; g.add(t); } for (let i = 0; i <= 14; i++) { const p = cv.getPoint(i / 14); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.68, 6), gold); b.rotation.z = Math.PI / 2; b.position.copy(p); g.add(b); }
  const ball = S.ball = new THREE.Group(); ball.position.set(0, H - 0.25, W / 2 + 1.25); ball.userData.dyn = true; g.add(ball); P6(ball, new THREE.IcosahedronGeometry(0.44, lite ? 2 : 3), new THREE.MeshStandardMaterial({ color: 0x8fa2b8, metalness: 1, roughness: 0.16, flatShading: true, envMapIntensity: 0.8 }), 0, 0, 0); P6(g, new THREE.CylinderGeometry(0.014, 0.014, 0.5, 6), gold, 0, H + 0.25, W / 2 + 1.25);
  S.beams = []; for (let i = 0; i < (lite ? 4 : 6); i++) { const p = new THREE.Group(); p.position.copy(ball.position); p.userData.dyn = true; g.add(p); const c = new THREE.ConeGeometry(0.4, 4.6, 18, 1, true); c.translate(0, -2.3, 0); const m = new THREE.Mesh(c, new THREE.MeshBasicMaterial({ color: new THREE.Color().setHSL(i / 6, 1, 0.6), transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.userData.dyn = true; p.add(m); S.beams.push(p); }
  // ---- the jukebox: walnut, an arched front with bubble tubes round it, records behind glass and a lit song card ----
  const wood = M.wood, glass = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.2, depthWrite: false });
  const arch = (w, h, d, m, z, hole) => { const r = w / 2, q = new THREE.Shape(); q.moveTo(-r, 0); q.lineTo(-r, h - r); q.absarc(0, h - r, r, Math.PI, 0, true); q.lineTo(r, 0); q.closePath(); if (hole) { const k = r - hole, v = new THREE.Path(); v.moveTo(-k, hole); v.lineTo(-k, h - r); v.absarc(0, h - r, k, Math.PI, 0, true); v.lineTo(k, hole); v.closePath(); q.holes.push(v); } const e = new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 28 }); const o = new THREE.Mesh(e, m); o.position.z = z; g.add(o); return o; };
  P6(g, rbox6(1.5, 0.12, 0.86, 0.03), nero6(), 0, 0.06, 0); arch(1.36, 2.1, 0.56, wood, -0.34); arch(1.36, 2.1, 0.05, gold, 0.24, 0.05); arch(1.02, 1.92, 0.04, gold, 0.245, 0.035);
  const tube = new THREE.CatmullRomCurve3([[-0.595, 0.14], [-0.595, 0.8], [-0.595, 1.42], [-0.42, 1.84], [0, 2.015], [0.42, 1.84], [0.595, 1.42], [0.595, 0.8], [0.595, 0.14]].map(a => new THREE.Vector3(a[0], a[1], 0.3)));
  S.tubeM = new THREE.MeshBasicMaterial({ color: 0xff8a3a, toneMapped: false }); const tb = new THREE.Mesh(new THREE.TubeGeometry(tube, 64, 0.052, 10), S.tubeM); tb.userData.dyn = true; g.add(tb); S.tube = tube;
  S.bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 26); S.bub.userData.dyn = true; S.bub.frustumCulled = false; g.add(S.bub);
  // the record that is playing turns behind the glass, the others wait in a row
  const vin = new THREE.MeshStandardMaterial({ color: 0x0b0b0e, roughness: 0.22, metalness: 0.1 }); S.rec = new THREE.Group(); S.rec.position.set(0, 1.42, 0.27); S.rec.userData.dyn = true; g.add(S.rec); const dsk = (p, r, x, y, z, col) => { const c = new THREE.CylinderGeometry(r, r, 0.012, 40); c.rotateX(Math.PI / 2); const a = new THREE.Mesh(c, vin); a.position.set(x, y, z); p.add(a); const l = new THREE.CylinderGeometry(r * 0.36, r * 0.36, 0.014, 24); l.rotateX(Math.PI / 2); const b = new THREE.Mesh(l, col); b.position.set(x, y, z + 0.002); p.add(b); return [a, b]; };
  S.lab = new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (x, w) => { x.fillStyle = '#ffd257'; x.fillRect(0, 0, w, w); x.fillStyle = '#c0203a'; x.beginPath(); x.arc(64, 64, 64, 0, Math.PI); x.fill(); x.fillStyle = '#1a1206'; x.font = '900 30px Inter, Arial'; x.textAlign = 'center'; x.fillText('FELT', 64, 44); }), toneMapped: false }); for (const o of dsk(S.rec, 0.34, 0, 0, 0, S.lab)) o.userData.dyn = true;
  for (let i = 0; i < 5; i++) dsk(g, 0.12, (i - 2) * 0.19, 0.93, 0.26, new THREE.MeshBasicMaterial({ color: ['#ff5fa2', '#ffd257', '#5fe6ff', '#8f7bff', '#5fff9a'][i], toneMapped: false }));
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 1.0), glass); gl.position.set(0, 1.34, 0.3); g.add(gl);
  // the grille, and the card that tells you the song and your steps
  for (let i = 0; i < 9; i++) P6(g, new THREE.CylinderGeometry(0.014, 0.014, 0.34, 8), gold, (i - 4) * 0.1, 0.34, 0.29);
  S.c = document.createElement('canvas'); S.c.width = 1024; S.c.height = 360; S.t = new THREE.CanvasTexture(S.c); S.t.colorSpace = THREE.SRGBColorSpace; S.t.anisotropy = 4;
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.02), new THREE.MeshBasicMaterial({ map: S.t, toneMapped: false })); sg.position.set(0, 2.95, 0.02); sg.userData.dyn = true; g.add(sg); P6(g, rbox6(3.02, 1.14, 0.08, 0.02), gold, 0, 2.95, -0.045); for (const q of [-1.2, 1.2]) P6(g, new THREE.CylinderGeometry(0.03, 0.03, 2.5, 8), gold, q, 1.25, -0.1);
  solids.push({ x: g.position.x, z: g.position.z, rx: 0.5, rz: 1.35 }); hoverRing(g, 1.1, 0.8);
  // ---- three regulars who never stop dancing ----
  S.crew = [[-2.2, -2.1, 0.7], [-2.3, 1.9, 2.0], [1.9, -2.2, -0.6]].slice(0, lite ? 2 : 3).map(([x, z, ry], i) => { const nm = GUEST_NAMES[(i * 7 + 4) % GUEST_NAMES.length], av = avatar(typeof dressFor === 'function' ? dressFor(nm) : {}, { seed: nm }); av.position.set(S.x + x, 0.06, S.z + z); av.rotation.y = ry; av.userData.dyn = true; rigSet(av, 'clap'); add(av); return { av, ry, i }; });
  danceCard6(); let last = 0; anim.push(t => { const d = Math.hypot(cam.position.x - S.x, cam.position.z - S.z); if (d > 55 || t - last < (d > 24 ? 90 : lite ? 40 : 15)) return; danceStep6(t, Math.min(0.12, (t - last) / 1000)); last = t; needs = true; });
}
function danceCard6() {
  const S = DN6, x = S.c && S.c.getContext('2d'); if (!x) return; x.fillStyle = '#0b0d16'; x.fillRect(0, 0, 1024, 360); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd98a'; x.font = '900 104px Inter, Arial';
  const top = S.st === 'over' ? S.n + (S.n === 1 ? ' STEP' : ' STEPS') : S.on ? String(S.n) : 'DANCE FLOOR'; x.fillText(top, 512, 106); x.fillStyle = '#dfe6f5'; x.font = '700 50px Inter, Arial';
  x.fillText(S.st === 'over' ? (S.rec2 ? 'New best!' : 'Best: ' + S.best) : S.on ? 'Get to the gold tile!' : 'Step on and follow the gold tile', 512, 212); x.fillStyle = '#7df0ff'; x.font = '600 42px Inter, Arial'; x.fillText('♪ ' + (S.name || 'Tap the jukebox for music'), 512, 300); S.t.needsUpdate = true;
}
function danceSet6(o) { Object.assign(DN6, o); danceCard6(); needs = true; }
const danceTile6 = () => { const S = DN6, h = S.N * S.s / 2, x = mePos.x - S.x + h, z = mePos.z - S.z + h; return x < 0 || z < 0 || x >= h * 2 || z >= h * 2 ? -1 : Math.floor(z / S.s) * S.N + Math.floor(x / S.s); };
function danceStep6(t, dt) {
  const S = DN6, N = S.N, C = danceStep6.c || (danceStep6.c = new THREE.Color()), O = danceStep6.o || (danceStep6.o = new THREE.Object3D()), beat = t / (60000 / S.bpm), ib = Math.floor(beat), fb = beat - ib, now = t;
  const can = me && !bd && meY < 0.5 && !(PH6 && PH6.in), ti = can ? danceTile6() : -1, was = S.on; S.on = ti >= 0;
  if (S.on !== was) { S.at = now + 900; S.gold = -1; if (S.on) { S.n = 0; S.st = 'wait'; } else { if (S.st === 'run' && S.n) danceOver6(now); S.st = 'wait'; if (me && me.userData.bean) me.userData.bean.rotation.z = 0; } danceCard6(); }
  if (S.on) {
    if (S.st !== 'run' && now > S.at) { S.st = 'run'; S.n = 0; danceNext6(ti, now); danceCard6(); }
    else if (S.st === 'run') { if (ti === S.gold) { S.n++; S.rip.push([ti, now]); sfx(S.n % 5 ? 'chip' : 'win', me.position); if (S.n % 5 === 0) burst(new THREE.Vector3(mePos.x, 1.6, mePos.z), 40, ['#ffd257', '#ff5fa2', '#5fe6ff'], 2.6, 1100, 4, 0.07); danceNext6(ti, now); danceCard6(); } else if (now > S.end) { danceOver6(now); S.st = 'over'; S.gold = -1; S.at = now + 3200; danceCard6(); } }
    const b = me.userData.bean; if (b && !me.userData.celeOn && S.st !== 'over') b.rotation.z = Math.sin(beat * Math.PI) * 0.13;
  }
  // the tiles: a moving wash of colour on the beat, white ripples where you stepped, the gold one on top
  S.rip = S.rip.filter(r => now - r[1] < 1100); const sh = 1 - fb * 0.45, over = S.st === 'over' && S.on;
  for (let i = 0; i < N * N; i++) {
    const x = i % N, y = Math.floor(i / N), d = Math.hypot(x - 3, y - 3); if (over) C.setHSL(0.97, 0.85, 0.16 + 0.2 * Math.max(0, Math.sin(now / 130 - d))); else C.setHSL((d * 0.09 + ib * 0.13 + S.song * 0.21) % 1, 0.85, ((x * 7 + y * 3 + ib) % 3 ? 0.17 : 0.42) * sh * (S.on ? 0.62 : 1));
    for (const r of S.rip) { const k = (now - r[1]) / 1100, q = Math.abs(Math.hypot(x - r[0] % N, y - Math.floor(r[0] / N)) - k * 6); if (q < 0.9) C.lerp(DN6W, (1 - q / 0.9) * (1 - k)); }
    if (i === ti) C.lerp(DN6W, 0.55); if (i === S.gold) { const k = Math.max(0, (S.end - now) / (S.w * 1000)); C.setRGB(1, 0.72 * (0.45 + k * 0.55), 0.1).multiplyScalar(k < 0.35 && Math.floor(now / 90) % 2 ? 0.5 : 1.25); } S.tl.setColorAt(i, C);
  } S.tl.instanceColor.needsUpdate = true;
  S.beam.visible = S.gold >= 0; if (S.beam.visible) { const k = Math.max(0.05, (S.end - now) / (S.w * 1000)); S.beam.position.set((S.gold % N - 3) * S.s, 0.06 + 0.75 * k, (Math.floor(S.gold / N) - 3) * S.s); S.beam.scale.y = k; }
  S.ball.rotation.y = t / 1900; S.beams.forEach((b, i) => { b.rotation.set(0.62 + Math.sin(t / 900 + i) * 0.26, t / 2600 + i * 6.283 / S.beams.length, 0, 'YXZ'); b.children[0].material.opacity = 0.07 + 0.07 * (1 - fb); });
  S.rec.rotation.z = S.name ? -t / 420 : S.rec.rotation.z; S.tubeM.color.setHSL((t / 9000) % 1, 0.95, 0.56);
  for (let i = 0; i < 26; i++) { const side = i % 2, u = (t / 4200 + i * 0.0385 * 2) % 1, p = S.tube.getPoint(side ? 1 - u * 0.48 : u * 0.48); O.position.set(p.x + Math.sin(t / 200 + i) * 0.012, p.y, p.z + 0.04); O.scale.setScalar(0.6 + (i % 5) * 0.16); O.updateMatrix(); S.bub.setMatrixAt(i, O.matrix); } S.bub.instanceMatrix.needsUpdate = true;
  for (const q of S.crew) { const b = (beat + q.i * 0.5) * Math.PI; q.av.position.y = 0.06 + Math.abs(Math.sin(b)) * 0.13; q.av.rotation.y = q.ry + Math.sin(b / 2) * 0.6; const st = (ib + q.i * 5) % 16 < 4 ? 'cheer' : 'clap'; if (q.st !== st) { q.st = st; rigSet(q.av, st); } }
}
const DN6W = new THREE.Color(1, 1, 1);
function danceNext6(from, now) { const S = DN6, N = S.N; let i, k = 0; do { i = Math.floor(Math.random() * N * N); k = Math.hypot(i % N - from % N, Math.floor(i / N) - Math.floor(from / N)); } while (k < 2 || k > 4.6); S.gold = i; S.w = Math.max(0.55, 1.5 - S.n * 0.03) + k * 0.16; S.end = now + S.w * 1000; }
function danceOver6() { const S = DN6; S.rec2 = S.n > S.best; S.best = Math.max(S.best, S.n); if (S.n >= 3 && window.danceScore) window.danceScore(S.n); }
