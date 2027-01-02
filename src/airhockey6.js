/* ---------------- Air Hockey (Dec 23): full size, against a robot ----------------
   Sixty seconds. Your red mallet follows the mouse (or your finger) on your half; put the puck in the robot's goal for 3 points,
   and lose 1 when it scores on you. It gets a little sharper each time you score. Free skill game: arcStart6('air') starts a round,
   the panel (ar* in src/games-ui.js) saves the best score. Table space: x across, z along, the player at +z; the middle is AHR.zc. */
const AH6 = { g: null, run: null, p: null, me: null, bot: null, scr: null, sig: '', last: 0, tx: 0, tz: 1.1, arm: null };
const AHR = { W: 0.88, H: 1.55, r: 0.095, R: 0.135, goal: 0.36, y: 1.06, zc: -0.55, vmax: 6.2 };
function airHockey6(L) {
  const g = ngGroup(L), { gold, light, ivory } = mats6(), dark = nero6(), S = AH6, B = AHR, blk = new THREE.MeshStandardMaterial({ color: 0x14171f, roughness: 0.35, metalness: 0.5 }), red = new THREE.MeshPhysicalMaterial({ color: 0xe0202f, roughness: 0.2, clearcoat: 1 }), blue = new THREE.MeshPhysicalMaterial({ color: 0x1f8fff, roughness: 0.2, clearcoat: 1 });
  P6(g, rbox6(2.7, 0.14, 5.0, 0.05), dark, 0, 0.07, B.zc - 0.35); P6(g, new THREE.BoxGeometry(2.74, 0.03, 5.04), gold, 0, 0.05, B.zc - 0.35);
  // the table: a glossy white bed with tiny air holes, light under the rails, a slot in each end
  P6(g, rbox6(1.5, 0.75, 2.5, 0.12), blk, 0, 0.5, B.zc); P6(g, rbox6(2.02, 0.2, 3.36, 0.06), new THREE.MeshPhysicalMaterial({ color: 0x1b2b6b, roughness: 0.25, clearcoat: 1 }), 0, 0.94, B.zc);
  const bed = canvasTex(704, 1240, (c, W, H) => { const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#d9ecff'); q.addColorStop(0.5, '#ffffff'); q.addColorStop(1, '#ffe3e3'); c.fillStyle = q; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(40,60,110,.28)'; for (let y = 22; y < H; y += 40) for (let x = 22; x < W; x += 40) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
    c.lineWidth = 9; c.strokeStyle = '#d3222f'; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.stroke(); c.beginPath(); c.arc(W / 2, H / 2, 118, 0, 7); c.stroke(); c.fillStyle = '#d3222f'; c.beginPath(); c.arc(W / 2, H / 2, 15, 0, 7); c.fill(); for (const [y, k] of [[0, '#1f6fe0'], [H, '#d3222f']]) { c.strokeStyle = k; c.beginPath(); c.arc(W / 2, y, 190, 0, 7); c.stroke(); } });
  const tp = P6(g, new THREE.PlaneGeometry(B.W * 2, B.H * 2), new THREE.MeshPhysicalMaterial({ map: bed, roughness: 0.22, clearcoat: 0.8 }), 0, B.y - 0.018, B.zc, { rx: -Math.PI / 2 }); tp.receiveShadow = !lite;
  for (const s of [-1, 1]) { P6(g, rbox6(0.12, 0.13, B.H * 2 + 0.24, 0.04), ivory, s * (B.W + 0.06), B.y + 0.03, B.zc); P6(g, new THREE.BoxGeometry(0.02, 0.025, B.H * 2), light, s * (B.W + 0.005), B.y + 0.07, B.zc);
    for (const e of [-1, 1]) { const w = B.W - B.goal + 0.02; P6(g, rbox6(w, 0.13, 0.12, 0.04), ivory, s * (B.goal + w / 2), B.y + 0.03, B.zc + e * (B.H + 0.06)); } }
  for (const [e, m] of [[-1, blue], [1, red]]) { P6(g, new THREE.BoxGeometry(B.goal * 2, 0.05, 0.13), m, 0, B.y + 0.075, B.zc + e * (B.H + 0.07)); P6(g, new THREE.BoxGeometry(B.goal * 2, 0.1, 0.05), new THREE.MeshBasicMaterial({ color: 0x050609 }), 0, B.y, B.zc + e * (B.H + 0.05)); }
  // the score arch over the middle
  for (const s of [-1, 1]) P6(g, new THREE.CylinderGeometry(0.045, 0.05, 2.75, 16), gold, s * 1.2, 1.45, -2.75); const scr = S.scr = arcTex6(512, 230); P6(g, rbox6(2.4, 1.02, 0.1, 0.04), blk, 0, 3.1, -2.75); P6(g, new THREE.PlaneGeometry(2.05, 0.92), new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false }), 0, 3.1, -2.69, { dyn: true }); P6(g, new THREE.BoxGeometry(2.4, 0.03, 0.04), light, 0, 2.56, -2.69); title6(g, 'AIR HOCKEY', 2.6, 0, 3.98, -2.7);
  // puck and mallets
  const mal = m => { const q = new THREE.Group(); q.userData.dyn = true; g.add(q); P6(q, new THREE.CylinderGeometry(B.R, B.R + 0.008, 0.05, 36), m, 0, 0.025, 0); P6(q, new THREE.TorusGeometry(B.R - 0.01, 0.016, 8, 36), m, 0, 0.05, 0, { rx: Math.PI / 2 }); P6(q, new THREE.CylinderGeometry(0.045, 0.06, 0.1, 24), m, 0, 0.09, 0); P6(q, new THREE.SphereGeometry(0.052, 20, 14), m, 0, 0.145, 0); return q; };
  const pk = new THREE.Group(); pk.userData.dyn = true; g.add(pk); P6(pk, new THREE.CylinderGeometry(B.r, B.r, 0.03, 36), new THREE.MeshPhysicalMaterial({ color: 0xffc51f, roughness: 0.2, clearcoat: 1, emissive: 0x7a4a00, emissiveIntensity: 0.5 }), 0, 0.015, 0); P6(pk, new THREE.TorusGeometry(B.r * 0.6, 0.008, 8, 30), blk, 0, 0.031, 0, { rx: Math.PI / 2 });
  S.p = { m: pk, x: 0, z: 0, vx: 0, vz: 0 }; S.me = { m: mal(red), x: 0, z: 1.1, vx: 0, vz: 0 }; S.bot = { m: mal(blue), x: 0, z: -1.15, vx: 0, vz: 0 };
  // the robot: a round glass face with light eyes, a gold collar, one long arm on the mallet
  const rb = S.rb = new THREE.Group(); rb.position.set(0, 0, B.zc - B.H - 0.62); rb.userData.dyn = true; g.add(rb); P6(rb, new THREE.CylinderGeometry(0.3, 0.36, 0.2, 36), blk, 0, 0.24, 0); P6(rb, new THREE.TorusGeometry(0.33, 0.02, 8, 40), light, 0, 0.35, 0, { rx: Math.PI / 2 }); P6(rb, new THREE.CapsuleGeometry(0.27, 0.62, 8, 32), ivory, 0, 0.88, 0); P6(rb, new THREE.TorusGeometry(0.2, 0.035, 10, 36), gold, 0, 1.38, 0, { rx: Math.PI / 2 }); P6(rb, new THREE.CircleGeometry(0.1, 28), glowM('#43b8ff'), 0, 1.02, 0.275);
  const hd = S.hd = new THREE.Group(); hd.position.y = 1.66; hd.userData.dyn = true; rb.add(hd); P6(hd, rbox6(0.62, 0.46, 0.46, 0.16), ivory, 0, 0, 0); P6(hd, rbox6(0.5, 0.3, 0.06, 0.03), new THREE.MeshPhysicalMaterial({ color: 0x0a1230, roughness: 0.08, clearcoat: 1 }), 0, 0, 0.225); S.eyes = [-1, 1].map(s => P6(hd, new THREE.SphereGeometry(0.045, 16, 12), glowM('#5fe6ff'), s * 0.11, 0.02, 0.255)); for (const e of S.eyes) e.frustumCulled = false; for (const s of [-1, 1]) P6(hd, new THREE.CylinderGeometry(0.08, 0.08, 0.06, 24), blue, s * 0.33, 0, 0, { rz: Math.PI / 2 }); P6(hd, new THREE.CylinderGeometry(0.01, 0.01, 0.2, 8), gold, 0, 0.32, 0); P6(hd, new THREE.SphereGeometry(0.035, 14, 10), glowM('#ff5a4d'), 0, 0.43, 0);
  const lim = r => { const q = P6(g, new THREE.CylinderGeometry(r, r, 1, 16), blk, 0, 0, 0, { dyn: true }); q.frustumCulled = false; return q; }; S.arm = [lim(0.05), lim(0.042), P6(g, new THREE.SphereGeometry(0.075, 18, 14), gold, 0, 0, 0, { dyn: true })];
  Object.assign(S, { g, sig: '', last: 0, pos: null }); airPut6(); airScr6();
  const pl = new THREE.Plane(), at = ray => { const n = new THREE.Vector3(0, 1, 0).transformDirection(g.matrixWorld); pl.setFromNormalAndCoplanarPoint(n, g.localToWorld(new THREE.Vector3(0, B.y + 0.05, 0))); const p = ray.ray.intersectPlane(pl, new THREE.Vector3()); return p ? g.worldToLocal(p) : null; };
  const aim = ray => { const p = S.run && at(ray); if (!p) return false; S.tx = p.x; S.tz = p.z - B.zc; needs = true; return true; };
  g.userData.piece = { press: aim, rub: aim, hover: aim }; g.userData.seats = [];
  for (const dz of [0.35, -1.1, -2.3]) { const w = new THREE.Vector3(0, 0, dz).applyMatrix4(g.userData.P); solids.push({ x: w.x, z: w.z, r: 1.15, lvl: L.lvl || 0 }); }
  anim.push(t => airStep6(t)); return g;
}
function airScr6() { const S = AH6, R = S.run, sig = R ? R.score + '|' + Math.ceil(R.left) + '|' + R.them : 'idle' + TOP6.n + '|' + (S.lastScore || 0); if (sig === S.sig || !S.scr) return; S.sig = sig; arcBoard6(S.scr.c, R ? 'YOU ' + R.us + '  \u00b7  ROBOT ' + R.them : topIdle6('air', 'BEAT THE ROBOT'), R ? String(Math.ceil(R.left)) : '60', String(R ? R.score : S.lastScore || 0), 'SECONDS', 'POINTS'); S.scr.tex.needsUpdate = true; needs = true; }
function airPut6() {
  const S = AH6, B = AHR; for (const o of [S.p, S.me, S.bot]) o.m.position.set(o.x, B.y - 0.016, B.zc + o.z);
  // the arm reaches from the shoulder to the top of the mallet, bent at a gold elbow
  const a = new THREE.Vector3(S.rb.position.x + 0.27, 1.22, S.rb.position.z + 0.08), c = new THREE.Vector3(S.bot.x, B.y + 0.15, B.zc + S.bot.z), e = a.clone().add(c).multiplyScalar(0.5); e.y += 0.34; e.x += 0.22;
  [[a, e, S.arm[0]], [e, c, S.arm[1]]].forEach(([p, q, m]) => { m.position.copy(p).add(q).multiplyScalar(0.5); m.scale.y = p.distanceTo(q); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()); }); S.arm[2].position.copy(e);
}
function airServe6(z) { Object.assign(AH6.p, { x: (Math.random() - 0.5) * 0.5, z, vx: 0, vz: 0 }); AH6.still = 0; }
function airStep6(t) {
  const S = AH6, B = AHR, now = performance.now(), dt = Math.min(0.1, (now - (S.last || now)) / 1000); S.last = now; const R = S.run, P = S.p, M = S.me, Q = S.bot;
  if (!R && cam.position.distanceTo(S.pos || (S.pos = S.g.getWorldPosition(new THREE.Vector3()))) > 28) return;
  if (R) { R.left = Math.max(0, (R.end - now) / 1000); if (R.left <= 0) { S.run = null; S.lastScore = R.score; airServe6(0); R.cb && R.cb('end', R.score); } }
  const N = Math.max(1, Math.ceil(dt / 0.006)), d = dt / N, sk = R ? Math.min(1, R.us / 10) : 0;
  const move = (o, x, z, v) => { const dx = x - o.x, dz = z - o.z, l = Math.hypot(dx, dz), s = Math.min(l, v * d), px = o.x, pz = o.z; if (l > 1e-5) { o.x += dx / l * s; o.z += dz / l * s; } o.vx = (o.x - px) / d; o.vz = (o.z - pz) / d; };
  for (let k = 0; k < N; k++) {
    const mx = B.W - B.R, mz = B.H - B.R; if (S.run) move(M, Math.max(-mx, Math.min(mx, S.tx)), Math.max(B.R + 0.02, Math.min(mz, S.tz)), 6.5); else move(M, 0, 1.1, 1.5);
    // the robot guards its goal, and steps out to hit the puck once it is on its side
    if (S.run) { S.seen = S.seen || { x: 0 }; S.seen.x += (P.x - S.seen.x) * Math.min(1, d * (3.2 + sk * 4)); const inb = P.z < -0.05, slow = Math.hypot(P.vx, P.vz) < 1.3, hit = inb && slow && P.z > Q.z - 0.02; let tx, tz, v = 0.62 + sk * 0.75; if (hit) { tx = P.x + (P.x > 0 ? 0.045 : -0.045); tz = P.z; v = 1.5 + sk * 1.2; } else if (inb && slow && P.z <= Q.z) { tx = P.x > 0 ? P.x - 0.32 : P.x + 0.32; tz = -mz; v = 1.4; } else { tx = Math.max(-0.4, Math.min(0.4, S.seen.x * 0.65 + Math.sin(t / 760) * 0.16)); tz = -1.2; } move(Q, Math.max(-mx, Math.min(mx, tx)), Math.max(-mz, Math.min(-B.R - 0.05, tz)), v); } else move(Q, Math.sin(t / 1400) * 0.35, -1.15, 0.8);
    if (!S.run) continue;
    P.x += P.vx * d; P.z += P.vz * d; const f = 1 - 0.15 * d; P.vx *= f; P.vz *= f;
    if (Math.abs(P.x) > B.W - B.r) { P.x = Math.sign(P.x) * (B.W - B.r); P.vx *= -0.9; if (Math.abs(P.vx) > 0.8) airTick6(); }
    if (Math.abs(P.z) > B.H - B.r && Math.abs(P.x) > B.goal - B.r * 0.6) { P.z = Math.sign(P.z) * (B.H - B.r); P.vz *= -0.9; if (Math.abs(P.vz) > 0.8) airTick6(); }
    for (const o of [M, Q]) { const dx = P.x - o.x, dz = P.z - o.z, l = Math.hypot(dx, dz) || 1e-4, mn = B.r + B.R; if (l < mn) { const nx = dx / l, nz = dz / l, vn = (P.vx - o.vx) * nx + (P.vz - o.vz) * nz; P.x = o.x + nx * mn; P.z = o.z + nz * mn; if (vn < 0) { P.vx -= 1.85 * vn * nx; P.vz -= 1.85 * vn * nz; if (vn < -0.7) airTick6(1); } } }
    const sp = Math.hypot(P.vx, P.vz); if (sp > B.vmax) { P.vx *= B.vmax / sp; P.vz *= B.vmax / sp; }
    if (Math.abs(P.x) > B.W - B.r + 0.001) P.x = Math.sign(P.x) * (B.W - B.r);
    if (Math.abs(P.z) > B.H - B.r && Math.abs(P.x) > B.goal - B.r * 0.6) { P.z = Math.sign(P.z) * (B.H - B.r); S.pin = (S.pin || 0) + d; if (S.pin > 0.5) { P.vx = -Math.sign(P.x) * 1.3; P.vz = -Math.sign(P.z) * 1.1; P.x -= Math.sign(P.x) * 0.05; S.pin = 0; } } else S.pin = Math.max(0, (S.pin || 0) - d * 0.2);   // squeezed into a corner: it pops back out
    S.still = sp < 0.12 && Math.abs(P.z) < 0.24 || !Number.isFinite(sp) ? (S.still || 0) + d : 0; if (S.still > 2.5) airServe6(0.45);   // a puck resting on the middle line, where neither can reach it
    if (Math.abs(P.z) > B.H + 0.03) { const mine = P.z < 0, r = S.run, w = S.g.localToWorld(new THREE.Vector3(P.x, B.y + 0.1, B.zc + P.z)); if (mine) { r.us++; r.score += 3; } else { r.them++; r.score = Math.max(0, r.score - 1); } S.mood = { good: !mine, t: now }; burst(w, mine ? 40 : 18, mine ? ['#ffd257', '#fff', '#ff5a4d'] : ['#43b8ff', '#fff'], 3, 1200, 3, 0.05); if (r.snd) r.snd(mine ? 'win' : 'lose'); r.cb && r.cb('score', r.score, mine ? 3 : -1); airServe6(mine ? -0.5 : 0.5); }
  }
  // the robot watches the puck, bobs when it scores and hangs its head when you do
  const mo = S.mood && now - S.mood.t < 1400 ? S.mood : null; S.rb.position.x += (Math.max(-0.35, Math.min(0.35, S.bot.x * 0.5)) - S.rb.position.x) * Math.min(1, dt * 5); S.hd.rotation.y = Math.max(-0.6, Math.min(0.6, (P.x - S.rb.position.x) * 0.5)); S.hd.rotation.x = mo ? (mo.good ? Math.sin(now / 70) * 0.16 : 0.42) : 0.16; S.hd.position.y = 1.66 + (mo && mo.good ? Math.abs(Math.sin(now / 90)) * 0.08 : Math.sin(t / 700) * 0.01); const bl = (t % 3400) < 130 ? 0.12 : 1; for (const e of S.eyes) e.scale.y = mo && !mo.good ? 0.35 : bl;
  airPut6(); airScr6(); needs = true;
}
function airTick6(hard) { const R = AH6.run, n = performance.now(); if (!R || !R.snd || n - (R.sn || 0) < 70) return; R.sn = n; R.snd(hard ? 'chip' : 'tick'); }
