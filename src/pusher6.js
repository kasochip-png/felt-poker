/* ---------------- Coin Falls (Dec 23): the coin pusher ----------------
   A big glass machine full of gold coins. A coin drops out of the swinging spout onto a moving shelf, everything shuffles forward, and
   whatever goes over the edge is yours. The server says how many go over (PUSHER in src/games.js); here the coins really crowd, stack and
   slide, and exactly that many of the ones nearest the edge go. Panel and bets: pu* in src/games-ui.js. */
const PU6 = { g: null, c: [], bar: null, q: [], fr: -1.2, live: 0, im: null, last: 0, noz: null, on: false, seeded: false };
const PU_R = 0.1, PU_T = 0.032, PU_Y = 1.75, PU_W = 1.3, PU_E = -0.1, PU_TOP = 2.02;
function pusher6(L) {
  const g = ngGroup(L), { ivory, gold, light } = mats6(), dark = nero6(), red = new THREE.MeshPhysicalMaterial({ color: 0x7a121b, roughness: 0.3, clearcoat: 0.8 }), felt = new THREE.MeshStandardMaterial({ color: 0x14305a, roughness: 0.8 }), glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.02, depthWrite: false, side: THREE.DoubleSide }); PU6.g = g;
  counter6(g, 2.4, 0.42); P6(g, rbox6(3.2, 1.25, 2.75, 0.08), red, 0, 0.65, -1.35); for (const y of [0.12, 1.2]) P6(g, new THREE.BoxGeometry(3.26, 0.05, 2.8), gold, 0, y, -1.35);
  P6(g, rbox6(PU_W * 2 + 0.06, 0.5, 1.75, 0.03), dark, 0, PU_Y - 0.25, -0.98); P6(g, new THREE.BoxGeometry(PU_W * 2 + 0.06, 0.05, 0.03), light, 0, PU_Y - 0.03, PU_E + 0.01);   // the shelf with a lit lip
  P6(g, new THREE.BoxGeometry(PU_W * 2, 0.03, 0.62), felt, 0, 1.3, 0.15, { rx: 0.3 }); P6(g, rbox6(PU_W * 2 + 0.1, 0.12, 0.07, 0.03), gold, 0, 1.3, 0.45);   // the win tray
  for (const s of [-1, 1]) { P6(g, rbox6(0.16, 2.9, 2.5, 0.05), red, s * (PU_W + 0.12), 2.65, -1.45); P6(g, new THREE.BoxGeometry(0.05, 2.9, 0.06), gold, s * (PU_W + 0.05), 2.65, -0.2); P6(g, new THREE.CylinderGeometry(0.03, 0.03, 2.8, 10), light, s * (PU_W + 0.21), 2.65, -0.17); }
  P6(g, new THREE.PlaneGeometry(PU_W * 2, 2.8), new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (c, W) => { const q = c.createRadialGradient(W / 2, W / 2, 20, W / 2, W / 2, W * 0.7); q.addColorStop(0, '#2a5fae'); q.addColorStop(1, '#0a1a3c'); c.fillStyle = q; c.fillRect(0, 0, W, W); c.strokeStyle = 'rgba(255,216,107,.5)'; c.lineWidth = 5; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 + Math.cos(i * 0.3927) * W, W / 2 + Math.sin(i * 0.3927) * W); c.stroke(); } }), roughness: 0.5, emissive: 0x183a78, emissiveIntensity: 0.5 }), 0, 3.0, -2.6);
  P6(g, rbox6(3.3, 0.75, 2.7, 0.1), red, 0, 4.4, -1.4); P6(g, new THREE.BoxGeometry(3.36, 0.05, 2.76), light, 0, 4.06, -1.4); title6(g, 'COIN FALLS', 3.1, 0, 4.42, 0.0); P6(g, new THREE.PlaneGeometry(PU_W * 2, 2.1), glass, 0, 3.0, -0.12);
  for (let i = 0; i < 3; i++) { const a = [[-0.85, 0], [0, 0.18], [0.85, 0]][i]; P6(g, new THREE.CylinderGeometry(0.4, 0.4, 0.09, 40), gold, a[0], 5.0 + a[1], -0.9 + i * 0.02, { rx: Math.PI / 2 }); P6(g, new THREE.TorusGeometry(0.31, 0.02, 8, 36), light, a[0], 5.0 + a[1], -0.84 + i * 0.02); }
  // the pusher
  const push = P6(g, rbox6(PU_W * 2 - 0.02, PU_TOP - PU_Y - 0.01, 1.5, 0.02), gold, 0, (PU_Y + PU_TOP) / 2, -2, { dyn: true }); push.userData.dyn = true; PU6.push = push; const lip = P6(g, new THREE.BoxGeometry(PU_W * 2 - 0.02, 0.03, 0.02), light, 0, PU_TOP, 0, { dyn: true }); lip.userData.dyn = true; PU6.lip = lip;
  P6(g, rbox6(PU_W * 2, 0.5, 0.1, 0.02), dark, 0, PU_TOP + 0.28, -1.72);   // the scraper that keeps coins on the plate moving forward
  const noz = new THREE.Group(); noz.userData.dyn = true; g.add(noz); noz.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.34, 20), gold)); const nt = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 8, 24), light); nt.rotation.x = Math.PI / 2; nt.position.y = -0.17; noz.add(nt); noz.position.set(0, 3.72, -1.42); PU6.noz = noz; P6(g, new THREE.CylinderGeometry(0.03, 0.03, PU_W * 2, 10), gold, 0, 3.86, -1.42, { rz: Math.PI / 2 });
  const face = canvasTex(128, 128, (c, W) => { const q = c.createRadialGradient(50, 44, 6, 64, 64, 66); q.addColorStop(0, '#fff3c0'); q.addColorStop(0.6, '#f0be4a'); q.addColorStop(1, '#a8741c'); c.fillStyle = q; c.fillRect(0, 0, W, W); c.strokeStyle = '#8a5c14'; c.lineWidth = 6; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.stroke(); c.fillStyle = '#8a5c14'; c.font = '900 66px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('F', 64, 68); });
  const edge = new THREE.MeshStandardMaterial({ color: 0xd9a03a, metalness: 0.75, roughness: 0.3 }), fm = new THREE.MeshStandardMaterial({ map: face, metalness: 0.45, roughness: 0.32, emissive: 0x5a3a08, emissiveIntensity: 0.5 }), im = new THREE.InstancedMesh(new THREE.CylinderGeometry(PU_R, PU_R, PU_T, 20), [edge, fm, fm], 240); im.userData.dyn = true; im.frustumCulled = false; g.add(im); PU6.im = im;
  const bar = new THREE.Group(); bar.userData.dyn = true; const bs = new THREE.Mesh(rbox6(0.42, 0.13, 0.2, 0.03), new THREE.MeshStandardMaterial({ color: 0xffd25e, metalness: 0.85, roughness: 0.2, emissive: 0x7a5210, emissiveIntensity: 0.7 })); bar.add(bs); const bt = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.14), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(256, 100, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#6a4408'; c.font = '900 62px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('×20', W / 2, H / 2); }) })); bt.rotation.x = -Math.PI / 2; bt.position.y = 0.067; bar.add(bt); g.add(bar); PU6.bar = { m: bar, x: 0.25, z: -0.75, y: 0, st: 0, vy: 0 };
  puSeed6(); let tmp = new THREE.Vector3();
  anim.push(t => { const P = PU6, near = cam.position.distanceTo(g.getWorldPosition(tmp)); if (near > 40) return; const dt = Math.min(0.05, (t - (P.last || t)) / 1000); P.last = t; const f = -1.02 + Math.sin(t / 1000 * 1.35) * 0.2, d = f - P.fr; P.fr = f; push.position.z = f - 0.75; lip.position.z = f; noz.position.x = Math.sin(t / 1000 * 0.9) * 0.95; if (near < 16) puStep6(dt, d, t); needs = true; });
  return g;
}
function puSeed6() {
  const P = PU6; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; P.c = [];
  for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) { const x = -PU_W + PU_R + 0.02 + i * 0.212 + (j % 2) * 0.1, z = PU_E - 0.01 - j * 0.178; if (x < PU_W - PU_R) P.c.push({ x: x + (r() - 0.5) * 0.02, z: z + (r() - 0.5) * 0.02, y: PU_Y + PU_T / 2, l: 0, st: 1, a: r() * 6 }); }
  for (let k = 0; k < 34; k++) P.c.push({ x: (r() - 0.5) * 2.2, z: PU_E - 0.12 - r() * 0.72, y: PU_Y + PU_T * 1.5, l: 1, st: 1, a: r() * 6 });
  for (let k = 0; k < 14; k++) P.c.push({ x: (r() - 0.5) * 2.2, z: -1.3 - r() * 0.25, y: PU_TOP + PU_T / 2, l: 0, st: 0, a: r() * 6 });
}
// st: 0 on the moving plate, 1 on the shelf, 2 in the air above the plate, 3 going over the edge, 4 down the side gap, 5 in the win tray
function puStep6(dt, dF, t) {
  const P = PU6, R2 = PU_R * 2, C = P.c;
  for (const c of C) {
    if (c.st === 2) { c.vy -= 9 * dt; c.y += c.vy * dt; c.t += dt * 9; if (c.y <= PU_TOP + PU_T / 2) { c.y = PU_TOP + PU_T / 2; if (c.vy < -1.4) c.vy *= -0.28; else { c.st = 0; c.t = 0; } } }
    else if (c.st === 0) { c.z += dF; if (c.z < -1.67 + PU_R) c.z = -1.67 + PU_R; if (c.z > P.fr - 0.01) { c.st = 1; c.l = 0; c.z = P.fr + PU_R * 0.7; } }
    else if (c.st === 3) { c.vy -= 9 * dt; c.y += c.vy * dt; c.z += 0.42 * dt; c.t += dt * 5; const fl = 1.33 + (0.15 - c.z) * 0.3 + PU_T; if (c.y < fl) { c.y = fl; c.st = 5; c.t = 0.3; c.age = 0; if (P.snd) P.snd('chip'); } }
    else if (c.st === 4) { c.vy -= 9 * dt; c.y += c.vy * dt; c.t += dt * 6; if (c.y < PU_Y - 0.6) c.dead = true; }
    else if (c.st === 5) { c.age += dt; if (c.z < 0.34) c.z += 0.25 * dt; c.y = 1.33 + (0.15 - c.z) * 0.3 + PU_T; if (c.age > 2.2) c.dead = true; }
  }
  // crowding: coins on the same layer push each other apart; the pusher face and the side walls hold them
  const sh = C.filter(c => c.st === 1), pl = C.filter(c => c.st === 0);
  for (const c of sh) c.oz = c.z, c.ox = c.x;
  for (let it = 0; it < 4; it++) for (const S of [sh, pl]) for (let i = 0; i < S.length; i++) { const a = S[i]; for (let j = i + 1; j < S.length; j++) { const b = S[j]; if (a.l !== b.l) continue; const dx = b.x - a.x, dz = b.z - a.z; if (dx > R2 || dx < -R2 || dz > R2 || dz < -R2) continue; const q = dx * dx + dz * dz; if (q >= R2 * R2) continue; const d = Math.sqrt(q) || 0.001, o = (R2 - d) * 0.42, nx = dx / d, nz = dz / d; a.x -= nx * o; a.z -= nz * o; b.x += nx * o; b.z += nz * o; if (it === 3 && S === sh && a.l === 0 && d < R2 * 0.8) { const u = a.z < b.z ? a : b; u.l = 1; } }
      a.x = Math.max(-PU_W + PU_R, Math.min(PU_W - PU_R, a.x)); if (S === sh) { if (a.l === 0) a.z = Math.max(a.z, P.fr + PU_R); if (!a.go) a.z = Math.min(a.z, PU_E + PU_R * 0.55); } else a.z = Math.max(a.z, -1.67 + PU_R); }
  for (const c of sh) if (c.l) { let n = 0, mx = 0, mz = 0; for (const b of sh) if (!b.l) { const dx = b.x - c.x, dz = b.z - c.z; if (dx * dx + dz * dz < R2 * R2 * 1.1) { n++; mx += b.x - b.ox; mz += b.z - b.oz; } } if (n) { c.x += mx / n * 0.8; c.z += mz / n * 0.9; } else c.l = 0; if (c.z < P.fr + PU_R) c.z = P.fr + PU_R; }
  for (const c of sh) { const y = PU_Y + PU_T * (c.l + 0.5); c.y += (y - c.y) * Math.min(1, dt * 14); }
  // the coins the server gave you: the ones nearest the edge get pulled over while the shelf pushes forward
  for (const q of P.q) { q.w -= dt; if (q.w > 0) continue; if (!q.pick) { q.pick = sh.filter(c => !c.go).sort((a, b) => b.z - a.z).slice(0, q.n); q.pick.forEach((c, i) => { c.go = true; c.wait = i * Math.min(0.16, 1.6 / q.n); }); if (q.bar) P.bar.st = 1; q.t = 0; } q.t += dt; if ((q.pick.every(c => c.st >= 5 || c.dead) && !(q.bar && P.bar.st)) || q.t > 5) { q.end = true; q.cb && q.cb(); } }
  P.q = P.q.filter(q => !q.end);
  for (const c of sh) if (c.go) { c.wait -= dt; if (c.wait <= 0) { c.z += 0.5 * dt; if (c.z > PU_E + PU_R * 0.75) { c.st = 3; c.vy = 0; c.t = 0; } } }
  const B = P.bar; if (B.st === 1) { B.z += 0.55 * dt; B.y = 0; if (B.z > PU_E + 0.06) { B.st = 2; B.vy = 0; } } else if (B.st === 2) { B.vy -= 9 * dt; B.y += B.vy * dt; B.z += 0.4 * dt; if (B.y < -0.42) { B.y = -0.42; B.st = 3; B.age = 0; if (P.snd) P.snd('win'); } } else if (B.st === 3) { B.age += dt; if (B.age > 2.4) { B.st = 0; B.x = (Math.random() - 0.5) * 1.5; B.z = -0.72; B.y = 1.6; } } else { B.y = Math.max(0, B.y - 3 * dt); B.z = Math.min(-0.3, Math.max(B.z, P.fr + 0.14)); }
  B.m.position.set(B.x, PU_Y + PU_T * 2 + 0.07 + B.y, B.z); B.m.rotation.set(B.st === 2 ? B.y * -2 : 0, 0.25, 0);
  // keep the pile about the same size: extra coins slip down the side gaps, a thin pile gets topped up from the plate
  if (sh.length + pl.length > 128) { const s = sh.filter(c => !c.go && Math.abs(c.x) > PU_W - PU_R * 1.6 && c.z > -0.7)[0]; if (s) { s.st = 4; s.vy = 0; s.t = 0; s.x += Math.sign(s.x) * 0.06; } }
  if (sh.length + pl.length < 96 && Math.random() < dt * 5) C.push({ x: (Math.random() - 0.5) * 2, z: -1.5, y: PU_TOP + PU_T / 2, l: 0, st: 0, a: 0 });
  P.c = C.filter(c => !c.dead); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); P.im.count = Math.min(240, P.c.length); P.c.slice(0, 240).forEach((c, i) => P.im.setMatrixAt(i, m.compose(v.set(c.x, c.y, c.z), q.setFromEuler(e.set(c.st >= 2 ? c.t || 0 : 0, c.a || 0, 0)), one))); P.im.instanceMatrix.needsUpdate = true;
}
// one coin in; n of the pile (and maybe the gold bar) come out, then cb
function puDrop6(n, bar, cb, snd) { const P = PU6; if (snd) P.snd = snd; if (!P.im) return cb && cb(); P.c.push({ x: P.noz.position.x + (Math.random() - 0.5) * 0.05, z: -1.42, y: 3.5, l: 0, st: 2, vy: 0, t: 0, a: Math.random() * 6 }); P.q.push({ n, bar, cb, w: 1.1 }); needs = true; }
