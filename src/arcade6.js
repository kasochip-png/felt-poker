/* ---------------- Arcade classics, full size (Dec 23) ----------------
   HOOPS: five balls, forty seconds. Press a ball, flick it up and let go: how far you pull is how hard you throw, and the dots show the arc.
   Halfway through, the hoop starts to slide. Baskets are 2, the last ten seconds 3, and three in a row adds one more to each.
   MOLE MANIA: nine holes, thirty seconds. Moles are 1, gold moles 3, and the bunny costs you 2.
   Both are free skill games. The panel (ar* in src/games-ui.js) starts a round through FELT_CASINO.arc6 and saves the best score. */
const HP6 = { g: null, balls: [], run: null, grab: null, hx: 0, dots: [], rim: null, scr: null, sc: null, sig: '' };
const HPR = { rimY: 2.95, rimZ: -1.75, R: 0.31, r: 0.165, bz: -2.2, grav: 7, th: 70 * Math.PI / 180, y0: 1.18, z0: 0.72 };
function arcBoard6(c, title, a, b, l1, l2) {
  const x = c.getContext('2d'), W = c.width, H = c.height; x.fillStyle = '#0a0710'; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffb43a'; x.lineWidth = 8; x.strokeRect(10, 10, W - 20, H - 20); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd98a'; x.font = '700 34px Cinzel, Georgia'; x.fillText(title, W / 2, 46);
  for (const [t, l, px, col] of [[a, l1, W * 0.28, '#ff5a4d'], [b, l2, W * 0.72, '#5fe6d6']]) { x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 18; x.font = '900 104px Inter, Arial'; x.fillText(t, px, 128); x.shadowBlur = 0; x.fillStyle = '#cfc8b8'; x.font = '700 24px Inter, Arial'; x.fillText(l, px, 200); }
}
// the score to beat today, on the board of a machine nobody is playing
const TOP6 = { n: 0, g: {} }, topIdle6 = (g, t) => { const q = TOP6.g[g]; return !q ? t : q[2] ? 'TODAY\u2019S BEST: YOU' : 'BEAT ' + String(q[0]).toUpperCase().slice(0, 12) + ': ' + q[1]; }, topSet6 = T => { const s = JSON.stringify(T || {}); if (s === TOP6.s) return; TOP6.s = s; TOP6.g = T || {}; TOP6.n++; for (const [S, f] of [[HP6, hoopScr6], [ML6, moleScr6], [AH6, airScr6], [LT6, ltScr6], [RR6, rrScr6], [SH, shScr6]]) if (S.g && !S.run) f(); needs = true; };
function arcTex6(W, H) { const c = document.createElement('canvas'); c.width = W; c.height = H; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return { c, tex }; }
// painted sides for the cabinets you walk past (they were plain colour)
function cabSide6(g, w, h, x, y, z, art) {
  const t = canvasTex(512, Math.round(512 * h / w), (c, W, H) => { art(c, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10); }), m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 }); t.anisotropy = lite ? 2 : 8;
  for (const s of [-1, 1]) { const q = P6(g, new THREE.PlaneGeometry(w, h), m, s * x, y, z); q.rotation.y = s * Math.PI / 2; }
}
const cabWord6 = (c, t, x, y, px, col, edge) => { c.font = '900 ' + px + 'px Inter, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = px * 0.2; c.strokeStyle = edge; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
function hoopArt6(c, W, H) {
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#e0283c'); g.addColorStop(1, '#8a0f20'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,.1)'; for (let i = -2; i < 9; i++) { c.beginPath(); c.moveTo(i * 80, H); c.lineTo(i * 80 + 34, H); c.lineTo(i * 80 + 134, 0); c.lineTo(i * 80 + 100, 0); c.fill(); }
  const r = H * 0.33, x = W * 0.2, y = H * 0.5; for (let i = 4; i; i--) { c.globalAlpha = 0.09 * (5 - i); c.fillStyle = '#ffd35a'; c.beginPath(); c.arc(x - i * 16, y + i * 11, r * (1 - i * 0.07), 0, 7); c.fill(); } c.globalAlpha = 1;
  const b = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); b.addColorStop(0, '#ffad55'); b.addColorStop(1, '#d55d12'); c.fillStyle = b; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = '#3a1606'; c.lineWidth = 5; c.stroke(); c.save(); c.clip(); c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * r * 1.35, y, r * 0.95, 0, 7); c.stroke(); } c.restore();
  cabWord6(c, 'HOOPS', W * 0.66, H * 0.5, 84, '#fff6dc', '#3a0810');
}
function moleArt6(c, W, H) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#57c0f2'); g.addColorStop(1, '#c9f0ff'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const el = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
  c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(W * 0.87, H * 0.2, 36, 0, 7); c.fill(); for (const [x, y] of [[0.16, 0.14], [0.66, 0.1]]) for (const [d, e, r] of [[-26, 4, 18], [0, -4, 24], [26, 5, 17]]) el(W * x + d, H * y + e, r, r * 0.8, '#fff');
  el(W * 0.2, H * 1.02, W * 0.5, H * 0.34, '#2f8f3a'); el(W * 0.85, H * 1.04, W * 0.5, H * 0.38, '#3aa648'); c.fillStyle = '#3aa648'; c.fillRect(0, H * 0.84, W, H);
  for (const [x, y, k] of [[0.24, 0.78, 1], [0.73, 0.8, 0.82]]) { const X = W * x, Y = H * y; el(X, Y, 74 * k, 20 * k, '#6b4225'); el(X, Y - 2, 60 * k, 13 * k, '#22130a');
    c.save(); c.beginPath(); c.rect(0, 0, W, Y + 3); c.clip(); el(X, Y - 20 * k, 46 * k, 62 * k, '#7a4a2a'); el(X, Y - 26 * k, 25 * k, 18 * k, '#c99a72'); el(X, Y - 36 * k, 9 * k, 6 * k, '#ff8fa5'); for (const s of [-1, 1]) { el(X + s * 17 * k, Y - 50 * k, 7 * k, 9 * k, '#111'); el(X + s * 17 * k + 2, Y - 53 * k, 2.5 * k, 3 * k, '#fff'); } el(X, Y - 76 * k, 47 * k, 9 * k, '#ffb21a'); c.fillStyle = '#ffb21a'; c.beginPath(); c.arc(X, Y - 76 * k, 35 * k, Math.PI, 0); c.fill(); c.restore(); el(X, Y + 7 * k, 62 * k, 8 * k, '#3aa648'); }
  cabWord6(c, 'MOLE MANIA', W * 0.5, H * 0.3, 62, '#ffd84a', '#123d18');
}
function hoops6(L) {
  const g = ngGroup(L), { gold, light } = mats6(), dark = nero6(), B = HPR, S = HP6, red = new THREE.MeshPhysicalMaterial({ color: 0xc21a2c, roughness: 0.25, clearcoat: 1 }), net = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
  P6(g, rbox6(2.9, 0.16, 4.6, 0.05), dark, 0, 0.08, -0.75); P6(g, new THREE.BoxGeometry(2.94, 0.03, 4.64), gold, 0, 0.05, -0.75);
  // the ramp the balls roll home on, side walls, and the tray in front
  const rampM = maple6(256, 512, 12, (c, W) => { c.strokeStyle = '#fff6dc'; c.lineWidth = 6; c.beginPath(); c.arc(W / 2, 0, 100, 0, Math.PI); c.stroke(); });
  const ramp = P6(g, new THREE.PlaneGeometry(2.3, 3.02), rampM, 0, 0.98, -0.75, { rx: -Math.PI / 2 + 0.1 }); ramp.receiveShadow = !lite; P6(g, rbox6(2.6, 0.75, 3.1, 0.05), dark, 0, 0.5, -0.75);
  for (const s of [-1, 1]) { P6(g, rbox6(0.12, 1.5, 3.5, 0.05), red, s * 1.24, 0.9, -0.62); P6(g, rbox6(0.14, 0.05, 3.5, 0.02), gold, s * 1.24, 1.67, -0.62); P6(g, new THREE.CylinderGeometry(0.05, 0.05, 3.9, 16), gold, s * 1.24, 2.1, -2.3); P6(g, new THREE.CylinderGeometry(0.03, 0.03, 2.5, 12), gold, s * 1.24, 2.85, 0.7); P6(g, new THREE.BoxGeometry(0.03, 0.03, 3), light, s * 1.24, 4.08, -0.8); }
  for (const s of [-1, 1]) { const n = canvasTex(256, 256, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; for (let i = -8; i < 16; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 256, 256); c.moveTo(i * 32 + 256, 0); c.lineTo(i * 32, 256); c.stroke(); } }); P6(g, new THREE.PlaneGeometry(3, 2.35), new THREE.MeshBasicMaterial({ map: n, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }), s * 1.24, 2.87, -0.8, { ry: Math.PI / 2 }); }
  cabSide6(g, 3.36, 1.32, 1.304, 0.9, -0.62, hoopArt6);
  P6(g, rbox6(2.62, 0.28, 0.12, 0.04), red, 0, 1.03, 1.0); P6(g, rbox6(2.62, 1.0, 0.14, 0.04), dark, 0, 0.6, 1.02); P6(g, new THREE.BoxGeometry(2.6, 0.04, 0.16), gold, 0, 1.19, 1.0);
  P6(g, rbox6(2.7, 0.3, 0.3, 0.05), red, 0, 4.12, -2.3); title6(g, 'HOOPS', 2.6, 0, 4.72, -2.15);
  const scr = arcTex6(512, 230); P6(g, rbox6(1.5, 0.72, 0.1, 0.04), dark, 0, 3.72, -2.52); const sc = P6(g, new THREE.PlaneGeometry(1.42, 0.64), new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false }), 0, 3.98, -2.1, { dyn: true }); S.scr = scr; sc.userData.dyn = true;
  // the hoop slides on a rail: board, square, rim, net
  const h = new THREE.Group(); h.userData.dyn = true; g.add(h); P6(g, new THREE.BoxGeometry(2.4, 0.08, 0.08), gold, 0, 2.7, -2.36);
  P6(h, rbox6(1.25, 0.95, 0.06, 0.03), new THREE.MeshPhysicalMaterial({ map: canvasTex(512, 390, (c, W, H) => { c.fillStyle = '#f7f9fc'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d2202f'; c.lineWidth = 18; c.strokeRect(12, 12, W - 24, H - 24); c.strokeRect(W / 2 - 85, H - 210, 170, 130); }), roughness: 0.2, clearcoat: 1 }), 0, 3.16, B.bz - 0.03);
  const rim = P6(h, new THREE.TorusGeometry(B.R, 0.022, 12, 40), new THREE.MeshStandardMaterial({ color: 0xff5a1f, roughness: 0.35, emissive: 0x8a2400, emissiveIntensity: 0.6 }), 0, B.rimY, B.rimZ, { rx: Math.PI / 2 }); P6(h, new THREE.BoxGeometry(0.1, 0.04, 0.2), rim.material, 0, B.rimY, B.rimZ - B.R - 0.08);
  const ng = new THREE.Group(); ng.position.set(0, B.rimY, B.rimZ); h.add(ng); for (let i = 0; i < 12; i++) for (const d of [-1, 1]) { const a = i / 12 * 6.2832, b = a + d * 0.52, p0 = new THREE.Vector3(Math.cos(a) * B.R, 0, Math.sin(a) * B.R), p1 = new THREE.Vector3(Math.cos(b) * B.R * 0.62, -0.4, Math.sin(b) * B.R * 0.62), m = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, p0.distanceTo(p1), 5), net); m.position.copy(p0).add(p1).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); ng.add(m); }
  const bt = canvasTex(512, 256, (c, W, H) => { c.fillStyle = '#e0702a'; c.fillRect(0, 0, W, H); noise(c, W, H, 9000, 0.08); c.strokeStyle = '#2a130a'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); for (const x of [0, W / 4, W / 2, W * 3 / 4, W]) { c.moveTo(x, 0); c.lineTo(x, H); } c.stroke(); }), bm = new THREE.MeshStandardMaterial(Object.assign({ map: bt, roughness: 0.55 }, lite ? {} : { normalMap: pebble6() })), bg = new THREE.SphereGeometry(B.r, 28, 20);
  S.balls = [0, 1, 2, 3, 4].map(i => { const m = P6(g, bg, bm, (i - 2) * 0.42, B.y0, B.z0, { dyn: true }); m.castShadow = !lite; return { m, i, st: 0, x: (i - 2) * 0.42, y: B.y0, z: B.z0, vx: 0, vy: 0, vz: 0, sx: i }; });
  S.dots = Array.from({ length: 16 }, (_, i) => { const d = P6(g, new THREE.SphereGeometry(0.035 - i * 0.001, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.95 - i * 0.045, toneMapped: false }), 0, 0, 0, { dyn: true }); d.visible = false; d.frustumCulled = false; return d; });
  Object.assign(S, { g, h, net: ng, sig: '', nb: 0, pos: null, last: 0 }); hoopScr6();
  // the flick is measured on an upright pane just behind the balls
  const pane = new THREE.Plane(), at = ray => { const n = new THREE.Vector3(0, 0, 1).transformDirection(g.matrixWorld), o = g.localToWorld(new THREE.Vector3(0, 0, B.z0)); pane.setFromNormalAndCoplanarPoint(n, o); const p = ray.ray.intersectPlane(pane, new THREE.Vector3()); return p ? g.worldToLocal(p) : null; };
  g.userData.piece = {
    press(ray) { if (!S.run || S.run.left <= 0) return false; const p = at(ray); if (!p) return false; let b = null, bd = 0.6; for (const q of S.balls) if (!q.st) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; b = q; } } if (!b) return false; S.grab = { b, p, q: p }; return true; },
    rub(ray) { const G = S.grab, p = G && at(ray); if (p) { G.q = p; needs = true; } },
    drop() { const G = S.grab; S.grab = null; for (const d of S.dots) d.visible = false; needs = true; if (!G || !S.run || S.run.left <= 0) return; const v = hoopAim6(G); if (!v) return; const b = G.b; b.st = 1; b.vx = v.x; b.vy = v.y; b.vz = v.z; b.t = 0; b.in = 0; b.hit = 0; S.run.shots++; if (S.run.snd) S.run.snd('chip'); }
  };
  g.userData.seats = []; { const w = new THREE.Vector3(0, 0, -1.1).applyMatrix4(g.userData.P); solids.push({ x: w.x, z: w.z, r: 2.0, lvl: L.lvl || 0 }); }
  anim.push(t => hoopStep6(t)); return g;
}
// how hard and which way: the flick's height is the power, with a little help when it is nearly right
function hoopAim6(G) {
  const B = HPR, up = G.q.y - G.p.y, dx = G.q.x - G.p.x; if (up < 0.12) return null; const b = G.b, dz = b.z - B.rimZ, need = Math.sqrt(B.grav * dz * dz / (2 * Math.cos(B.th) ** 2 * (dz * Math.tan(B.th) - (B.rimY - b.y))));
  let v = need * (0.72 + Math.min(1.1, up) * 0.5); const off = v / need - 1; if (Math.abs(off) < 0.09) v = need * (1 + off * 0.35); const T = dz / (need * Math.cos(B.th)); let vx = dx * 1.5; const tx = b.x + vx * T, hx = HP6.hx; if (Math.abs(tx - hx) < 0.34) vx += (hx - tx) * 0.65 / T;
  return { x: vx, y: v * Math.sin(B.th), z: -v * Math.cos(B.th) };
}
function hoopScr6() { const S = HP6, R = S.run, sig = R ? R.score + '|' + Math.ceil(R.left) : 'idle' + TOP6.n + '|' + (S.lastScore || 0); if (sig === S.sig || !S.scr) return; S.sig = sig; arcBoard6(S.scr.c, R ? (R.row >= 3 ? 'ON FIRE' : R.left <= 10 ? 'EVERY BASKET 3' : 'HOOPS') : topIdle6('hoops', 'FLICK TO SHOOT'), R ? String(Math.ceil(R.left)) : '40', String(R ? R.score : S.lastScore || 0), 'SECONDS', 'POINTS'); S.scr.tex.needsUpdate = true; needs = true; }
function hoopStep6(t) {
  const S = HP6, B = HPR, now = performance.now(), dt = Math.min(0.12, (now - (S.last || now)) / 1000); S.last = now; const R = S.run; if (!R && Math.abs(S.hx) < 0.004 && !S.nb && !S.balls.some(b => b.st)) return;
  if (!R) S.hx *= 1 - Math.min(1, dt * 4);
  if (R) { R.left = Math.max(0, (R.end - now) / 1000); const el = 40 - R.left; S.hx = el > 18 ? Math.sin((el - 18) * (el > 30 ? 1.5 : 1)) * 0.5 : S.hx * 0.9; if (R.left <= 0 && !S.balls.some(b => b.st === 1)) { S.run = null; S.grab = null; for (const d of S.dots) d.visible = false; S.lastScore = R.score; R.cb && R.cb('end', R.score); } }
  S.h.position.x = S.hx; if (S.nb > 0) { S.nb = Math.max(0, S.nb - dt * 2.4); S.net.scale.set(1 - 0.25 * Math.sin(S.nb * 9) * S.nb, 1 + 0.35 * S.nb, 1 - 0.25 * Math.sin(S.nb * 9) * S.nb); }
  if (S.grab && R) { const G = S.grab, v = hoopAim6(G); S.dots.forEach((d, i) => { const u = (i + 1) * 0.075; d.visible = !!v; if (v) d.position.set(G.b.x + v.x * u, G.b.y + v.y * u - B.grav * u * u / 2, G.b.z + v.z * u); }); }
  const N = Math.ceil(dt / 0.014) || 1; for (const b of S.balls) {
    if (!b.st) { b.m.position.set(b.x, b.y + (S.grab && S.grab.b === b ? 0.06 : 0), b.z); continue; }
    for (let k = 0; k < N; k++) { const d = dt / N; b.t += d;
      if (b.st === 1) {
        const py = b.y; b.vy -= B.grav * d; b.x += b.vx * d; b.y += b.vy * d; b.z += b.vz * d;
        if (b.z - B.r < B.bz && b.vz < 0 && Math.abs(b.x - S.hx) < 0.72 && b.y > 2.6 && b.y < 3.75) { b.z = B.bz + B.r; b.vz *= -0.5; if (!b.hit++ && R && R.snd) R.snd('chip'); }
        if (b.z - B.r < -2.35) { b.z = -2.35 + B.r; b.vz = Math.abs(b.vz) * 0.4; } if (Math.abs(b.x) > 1.02) { b.x = Math.sign(b.x) * 1.02; b.vx *= -0.5; }
        const ox = b.x - S.hx, oz = b.z - B.rimZ, rd = Math.hypot(ox, oz) || 1e-4, nx = ox / rd * (rd - B.R), nz = oz / rd * (rd - B.R), ny = b.y - B.rimY, q = Math.hypot(nx, ny, nz);
        if (!b.in && q < B.r + 0.02 && q > 1e-4) { const ux = nx / q, uy = ny / q, uz = nz / q, vn = b.vx * ux + b.vy * uy + b.vz * uz; if (vn < 0) { b.vx -= 1.55 * vn * ux; b.vy -= 1.55 * vn * uy; b.vz -= 1.55 * vn * uz; } const m = B.r + 0.021 - q; b.x += ux * m; b.y += uy * m; b.z += uz * m; }
        if (!b.in && py >= B.rimY && b.y < B.rimY && rd < B.R - 0.05) { b.in = 1; b.vx *= 0.25; b.vz *= 0.25; b.vy *= 0.6; S.nb = 1; if (R) { R.row++; const pts = (R.left <= 10 ? 3 : 2) + (R.row >= 3 ? 1 : 0); R.score += pts; R.made++; R.cb && R.cb('score', R.score, pts); if (R.snd) R.snd('win'); const p = new THREE.Vector3(S.hx, B.rimY - 0.3, B.rimZ); S.g.localToWorld(p); burst(p, R.row >= 3 ? 34 : 16, R.row >= 3 ? ['#ff5a1f', '#ffd257', '#fff'] : ['#ffd257', '#fff3c4'], 2.6, 1100, 3, 0.05); } }
        const fl = 0.98 + B.r - (b.z + 0.75) * 0.1; if (b.y < fl && b.vy < 0) { b.y = fl; if (!b.in && b.st === 1 && R) R.row = 0; b.st = 2; b.vy = b.vy * -0.35; }
        if (b.t > 6) b.st = 2;
      } else { b.vy -= B.grav * d; b.vz = Math.min(2.6, b.vz + 3.4 * d); b.vx *= 1 - 1.5 * d; b.x += b.vx * d; b.y += b.vy * d; b.z += b.vz * d; if (Math.abs(b.x) > 1.02) { b.x = Math.sign(b.x) * 1.02; b.vx *= -0.5; } const fl = 0.98 + B.r - (b.z + 0.75) * 0.1; if (b.y < fl) { b.y = fl; b.vy = Math.abs(b.vy) > 0.5 ? -b.vy * 0.35 : 0; } if (b.z >= B.z0) { b.st = 0; b.z = B.z0; b.x = (b.i - 2) * 0.42; b.y = B.y0; b.vx = b.vy = b.vz = 0; } }
    }
    b.m.position.set(b.x, b.y, b.z); b.m.rotation.x += (b.st === 1 ? -5 : 7) * dt;
  }
  hoopScr6(); needs = true;
}

/* ---- Mole Mania ---- */
const ML6 = { g: null, m: [], run: null, scr: null, sig: '', ham: null, sw: 0, last: 0 };
const MLH = i => { const c = i % 3, r = Math.floor(i / 3); return [(c - 1) * 0.66, 1.52 - r * 0.2, -0.85 + r * 0.62]; };
function moleFig6(kind) {
  const g = new THREE.Group(), col = [0x7a4a2a, 0xffc93c, 0xf4f1ee][kind], fur = new THREE.MeshStandardMaterial({ color: col, roughness: kind === 1 ? 0.25 : 0.85, metalness: kind === 1 ? 0.8 : 0, emissive: kind === 1 ? 0x5a3a00 : 0 }), blk = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 }), pink = new THREE.MeshStandardMaterial({ color: 0xff8fa5, roughness: 0.6 }), wh = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }), ad = (geo, m, x, y, z, o) => P6(g, geo, m, x, y, z, o);
  ad(new THREE.CapsuleGeometry(0.19, 0.24, 6, 20), fur, 0, 0.02, 0); const sn = ad(new THREE.SphereGeometry(0.1, 16, 12), kind === 2 ? wh : new THREE.MeshStandardMaterial({ color: kind ? 0xffe39a : 0xc99a72, roughness: 0.8 }), 0, 0.13, 0.15); sn.scale.set(1.1, 0.8, 0.8); ad(new THREE.SphereGeometry(0.038, 12, 10), pink, 0, 0.17, 0.235);
  for (const s of [-1, 1]) { ad(new THREE.SphereGeometry(0.034, 12, 10), blk, s * 0.075, 0.225, 0.158); ad(new THREE.SphereGeometry(0.011, 8, 6), wh, s * 0.075 + 0.01, 0.238, 0.188); const pw = ad(new THREE.SphereGeometry(0.055, 12, 8), kind === 2 ? wh : pink, s * 0.17, 0.0, 0.13); pw.scale.set(1, 0.7, 1); if (kind === 2) { const e = ad(new THREE.CapsuleGeometry(0.045, 0.2, 4, 12), fur, s * 0.08, 0.44, 0, { rz: -s * 0.15 }); e.scale.z = 0.5; const i = ad(new THREE.CapsuleGeometry(0.022, 0.16, 4, 10), pink, s * 0.08, 0.44, 0.02, { rz: -s * 0.15 }); i.scale.z = 0.5; } else ad(new THREE.SphereGeometry(0.05, 12, 8), fur, s * 0.15, 0.29, 0.02); } ad(new THREE.BoxGeometry(0.05, 0.05, 0.02), wh, 0, 0.075, 0.215);
  if (!kind) { const hat = new THREE.MeshPhysicalMaterial({ color: 0xffb21a, roughness: 0.3, clearcoat: 1 }); ad(new THREE.SphereGeometry(0.165, 20, 10, 0, 6.2832, 0, 1.5708), hat, 0, 0.29, 0); ad(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 24), hat, 0, 0.29, 0.02); ad(new THREE.SphereGeometry(0.035, 10, 8), glowM('#fff3b0'), 0, 0.36, 0.14); } else if (kind === 1) { const cr = ad(new THREE.CylinderGeometry(0.13, 0.11, 0.1, 5, 1, true), mats6().gold, 0, 0.36, 0); cr.material = cr.material.clone(); cr.material.side = THREE.DoubleSide; }
  return g;
}
function moles6(L) {
  const g = ngGroup(L), { gold, light } = mats6(), dark = nero6(), S = ML6, green = turf6(), wood = M.wood;
  P6(g, rbox6(2.6, 0.16, 2.9, 0.05), dark, 0, 0.08, -0.2); P6(g, new THREE.BoxGeometry(2.64, 0.03, 2.94), gold, 0, 0.05, -0.2);
  // three grassy steps with three burrows each
  for (let r = 0; r < 3; r++) { const [, y, z] = MLH(r * 3), top = y - 0.24; P6(g, rbox6(2.2, top - 0.1, 0.64, 0.05), wood, 0, top / 2 + 0.03, z); P6(g, rbox6(2.24, 0.07, 0.66, 0.03), green, 0, top, z); P6(g, new THREE.BoxGeometry(2.2, 0.03, 0.02), gold, 0, top - 0.07, z + 0.325); }
  const hole = new THREE.MeshBasicMaterial({ color: 0x120a05 }), dirt = new THREE.MeshStandardMaterial({ color: 0x6b4225, roughness: 1 });
  S.m = Array.from({ length: 9 }, (_, i) => { const [x, y, z] = MLH(i); P6(g, new THREE.CircleGeometry(0.24, 32), hole, x, y - 0.198, z, { rx: -Math.PI / 2 }); const d = P6(g, new THREE.TorusGeometry(0.25, 0.045, 10, 32), dirt, x, y - 0.2, z, { rx: Math.PI / 2 }); d.scale.z = 0.8; const h = new THREE.Group(); h.position.set(x, y - 0.72, z); h.userData.dyn = true; g.add(h); const k = [0, 1, 2].map(q => { const f = moleFig6(q); f.visible = !q; h.add(f); return f; }); return { h, k, y, i, up: 0, st: 0, t: 0, kind: 0, hold: 1, sq: 0 }; });
  for (const s of [-1, 1]) { P6(g, rbox6(0.12, 1.7, 2.3, 0.05), new THREE.MeshPhysicalMaterial({ color: 0x2c6e2f, roughness: 0.3, clearcoat: 1 }), s * 1.2, 0.95, -0.25); P6(g, rbox6(0.14, 0.05, 2.3, 0.02), gold, s * 1.2, 1.82, -0.25); P6(g, new THREE.CylinderGeometry(0.05, 0.05, 3.2, 16), gold, s * 1.2, 1.75, -1.35); }
  cabSide6(g, 2.18, 1.52, 1.264, 0.95, -0.25, moleArt6);
  P6(g, rbox6(2.5, 2.6, 0.1, 0.04), dark, 0, 2.0, -1.4); P6(g, new THREE.BoxGeometry(2.4, 0.03, 0.04), light, 0, 3.26, -1.33); const scr = arcTex6(512, 230); S.scr = scr; P6(g, new THREE.PlaneGeometry(1.9, 0.854), new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false }), 0, 2.42, -1.34, { dyn: true }); title6(g, 'MOLE MANIA', 2.7, 0, 3.72, -1.3);
  // the mallet
  const ham = new THREE.Group(); ham.userData.dyn = true; g.add(ham); const hd = new THREE.MeshPhysicalMaterial({ color: 0xd8202f, roughness: 0.3, clearcoat: 1 }); P6(ham, new THREE.CylinderGeometry(0.15, 0.15, 0.34, 24), hd, 0, 0, -0.62, {}); for (const s of [-1, 1]) P6(ham, new THREE.CylinderGeometry(0.165, 0.165, 0.05, 24), mats6().gold, 0, s * 0.13, -0.62); P6(ham, new THREE.CylinderGeometry(0.03, 0.036, 0.72, 12), wood, 0, 0, -0.2, { rx: Math.PI / 2 }); ham.position.set(0.75, 1.5, 1.05); ham.rotation.x = 0.7;
  Object.assign(S, { g, ham, hit: null, sig: '', last: 0 }); moleScr6();
  g.userData.piece = { press(ray) { if (!S.run) return false; const v = new THREE.Vector3(); let b = null, bd = 0.42; for (const m of S.m) { g.localToWorld(v.set(...MLH(m.i))); const d = ray.ray.distanceToPoint(v); if (d < bd) { bd = d; b = m; } } if (!b) return false; moleHit6(b); return true; } };
  g.userData.seats = []; anim.push(() => moleStep6()); return g;
}
function moleHit6(m) {
  const S = ML6, R = S.run; if (!R) return; S.hit = { m, t0: performance.now() }; if (m.st < 1 || m.st > 3 || m.up < 0.35) { if (R.snd) R.snd('chip'); R.miss++; return; }
  const pts = [1, 3, -2][m.kind]; m.st = 4; m.t = 0; m.sq = 1; R.score = Math.max(0, R.score + pts); if (pts > 0) R.hits++; R.cb && R.cb('score', R.score, pts); if (R.snd) R.snd(pts > 0 ? 'win' : 'lose'); const p = new THREE.Vector3(...MLH(m.i)); p.y += 0.25; S.g.localToWorld(p); burst(p, m.kind === 1 ? 34 : 14, m.kind === 2 ? ['#ff8fa5', '#fff'] : ['#ffd257', '#fff', '#ff9f3d'], 2.4, 900, 3, 0.05);
}
function moleScr6() { const S = ML6, R = S.run, sig = R ? R.score + '|' + Math.ceil(R.left) : 'idle' + TOP6.n + '|' + (S.lastScore || 0); if (sig === S.sig || !S.scr) return; S.sig = sig; arcBoard6(S.scr.c, R ? 'BUNNY COSTS 2' : topIdle6('moles', 'MOLE 1 \u00b7 GOLD 3'), R ? String(Math.ceil(R.left)) : '30', String(R ? R.score : S.lastScore || 0), 'SECONDS', 'POINTS'); S.scr.tex.needsUpdate = true; needs = true; }
function moleStep6() {
  const S = ML6, now = performance.now(), dt = Math.min(0.05, (now - (S.last || now)) / 1000); S.last = now; const R = S.run; if (!R && cam.position.distanceTo(S.pos || (S.pos = S.g.getWorldPosition(new THREE.Vector3()))) > 30) return;
  if (R) { R.left = Math.max(0, (R.end - now) / 1000); const k = 1 - R.left / 30; R.nx -= dt; if (R.nx <= 0 && R.left > 0.6) { R.nx = 0.62 - 0.34 * k + Math.random() * 0.25; const f = S.m.filter(m => !m.st); if (f.length > 3) { const m = f[Math.floor(Math.random() * f.length)], q = Math.random(); m.kind = q < 0.1 ? 1 : q < 0.24 + 0.08 * k ? 2 : 0; m.k.forEach((o, i) => { o.visible = i === m.kind; }); m.st = 1; m.t = 0; m.hold = (m.kind === 1 ? 0.75 : 1.15) - 0.45 * k; } } if (R.left <= 0) { S.run = null; S.lastScore = R.score; for (const m of S.m) if (m.st && m.st < 4) { m.st = 3; m.t = 0; } R.cb && R.cb('end', R.score); } }
  else { S.idle = (S.idle || 0) - dt; if (S.idle <= 0) { S.idle = 1.1 + Math.random(); const f = S.m.filter(m => !m.st), m = f[Math.floor(Math.random() * f.length)]; if (m) { m.kind = Math.random() < 0.2 ? 1 : 0; m.k.forEach((o, i) => { o.visible = i === m.kind; }); m.st = 1; m.t = 0; m.hold = 1.4; } } }
  for (const m of S.m) { if (!m.st) { if (m.up) { m.up = 0; m.h.position.y = m.y - 0.75; } continue; } m.t += dt;
    if (m.st === 1) { m.up = Math.min(1, m.t / 0.16); if (m.up >= 1) { m.st = 2; m.t = 0; } } else if (m.st === 2) { if (m.t > m.hold) { m.st = 3; m.t = 0; } } else if (m.st === 3) { m.up = Math.max(0, 1 - m.t / 0.2); if (!m.up) m.st = 0; } else { m.up = m.t < 0.18 ? 0.8 : Math.max(0, 0.8 * (1 - (m.t - 0.18) / 0.18)); if (!m.up) { m.st = 0; m.sq = 0; } }
    const s = m.sq ? 0.62 : 1; m.h.position.y = m.y - 0.75 + m.up * 0.78 - (m.sq ? 0.02 : 0); m.h.scale.set(m.sq ? 1.22 : 1, s, m.sq ? 1.22 : 1); m.h.rotation.y = m.st === 2 ? Math.sin(now / 130 + m.i) * 0.22 : 0; if (m.up <= 0.02) m.h.position.y = m.y - 0.95; }
  const H = S.hit, h = S.ham; if (H) { const u = (now - H.t0) / 1000, [x, y, z] = MLH(H.m.i); h.position.set(x + 0.02, y + 0.34, z + 0.62); h.rotation.x = u < 0.07 ? 0.9 - u / 0.07 * 1.05 : Math.min(0.75, -0.15 + (u - 0.07) * 3.2); if (u > 0.6 && !R) S.hit = null; } else { h.position.set(0.75, 1.5, 1.05); h.rotation.x = 0.7; }
  moleScr6(); needs = true;
}
// a round starts: cb('score', total, points) and cb('end', total)
function arcStart6(game, cb, snd) {
  if (game === 'shoot') return shStart6(cb, snd); if (game === 'liar') return lqStart6(cb, snd); if (game === 'roller') return rrStart6(cb, snd); if (game === 'pool') return plStart6(cb, snd);
  if (game === 'hoops') { if (HP6.run) return false; HP6.hx = 0; HP6.run = { end: performance.now() + 40000, left: 40, score: 0, row: 0, shots: 0, made: 0, cb, snd }; }
  else if (game === 'air') { if (AH6.run) return false; AH6.tx = 0; AH6.tz = 1.1; AH6.mood = null; AH6.run = { end: performance.now() + 60000, left: 60, score: 0, us: 0, them: 0, cb, snd }; airServe6(0.5); }
  else if (game === 'light') { if (LT6.run) return false; const R = LT6.run = { k: 0, score: 0, pts: 0, stop: 0, msg: '', cb, snd }; ltNext6(R, performance.now()); }
  else { if (ML6.run) return false; ML6.run = { end: performance.now() + 30000, left: 30, score: 0, nx: 0.5, hits: 0, miss: 0, cb, snd }; for (const m of ML6.m) if (m.st) { m.st = 3; m.t = 0; } } needs = true; return true;
}
function arcStop6() { rrStop6(); shStop6(); lqStop6(); plStop6(); HP6.run = null; HP6.grab = null; HP6.hx = 0; for (const d of HP6.dots) d.visible = false; ML6.run = null; ML6.hit = null; if (AH6.run) { AH6.run = null; airServe6(0); } LT6.run = null; if (LT6.scr) ltScr6(); if (AH6.scr) airScr6(); if (HP6.scr) hoopScr6(); if (ML6.scr) moleScr6(); needs = true; }
