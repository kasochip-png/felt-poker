/* ---------------- The chip shower: twice an hour it rains chips and your feet catch them ----------------
   When it comes (FELT_GAMES.SHOWER, :20 and :50, 40 seconds) big gold chips fall around you wherever you are walking. Walk into one and it is yours.
   No window and no button. Nothing happens while you sit at a table. The server pays once for each shower (comp.shower). Words and sounds: czShower in src/casino-ui.js. */
const SH6 = { id: 0, on: false, n: 0, im: null, L: [], next: 0, last: 0, chk: 0 };
const showerCan6 = () => !!me && !bd && !SLF && !(PH6 && PH6.in) && !document.documentElement.classList.contains('fnst') && !(window.FELT_KART && FELT_KART.on);
function showerBuild6() {
  const S = SH6, N = S.N = lite ? 26 : 40, face = canvasTex(256, 256, (c, W) => { c.fillStyle = '#ffcf45'; c.fillRect(0, 0, W, W); c.strokeStyle = '#a86a10'; c.lineWidth = 10; c.beginPath(); c.arc(128, 128, 92, 0, 7); c.stroke(); for (let i = 0; i < 12; i++) { c.save(); c.translate(128, 128); c.rotate(i * Math.PI / 6); c.fillStyle = '#fff6d8'; c.fillRect(-11, -128, 22, 26); c.restore(); } c.fillStyle = '#7a4a08'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 84px Inter, Arial'; c.fillText('100', 128, 134); });
  const geo = new THREE.CylinderGeometry(0.36, 0.36, 0.08, 36); { const u = geo.attributes.uv, n = geo.attributes.normal; for (let i = 0; i < u.count; i++) if (n.getY(i) < -0.5) u.setXY(i, 1 - u.getX(i), 1 - u.getY(i)); } geo.rotateX(Math.PI / 2); geo.rotateZ(Math.PI / 2); const f = new THREE.MeshBasicMaterial({ map: face, toneMapped: false });
  S.im = new THREE.InstancedMesh(geo, [new THREE.MeshBasicMaterial({ color: 0xe0a52c, toneMapped: false }), f, f], N); S.im.frustumCulled = false; S.im.userData.dyn = true; S.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const r = new THREE.RingGeometry(0.2, 0.4, 28); r.rotateX(-Math.PI / 2); S.sh = new THREE.InstancedMesh(r, new THREE.MeshBasicMaterial({ color: 0xffd257, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }), N); S.sh.frustumCulled = false; S.sh.userData.dyn = true;   // where each one will land
}
function showerDrop6(now) {
  for (let k = 0; k < 8; k++) { const ahead = Math.random() < 0.65, a = ahead ? Math.atan2(mePos.z - cam.position.z, mePos.x - cam.position.x) + (Math.random() - 0.5) * 1.5 : Math.random() * 6.283, d = 1.8 + Math.random() * 5.5, x = mePos.x + Math.cos(a) * d, z = mePos.z + Math.sin(a) * d, r = resolve(x, z, lvlOf5(meY)), q = Array.isArray(r) ? r : [r.x, r.z]; if (Math.hypot(q[0] - x, q[1] - z) < 0.02) return { x, z, f: meY, y: meY + 6 + Math.random() * 2, v: 0, t: now, land: 0, a: Math.random() * 6 }; } return null;
}
function showerStep6(t) {
  const S = SH6, now = performance.now(); if (!S.on && now - S.chk < 400) return; S.chk = now; if (!window.FELT_GAMES || !FELT_GAMES.SHOWER || !scene) return;
  const W = FELT_GAMES.SHOWER.at(Date.now()), say = (k, n, left) => { if (window.czShower) window.czShower(k, n, left, S.id); };
  if (!S.on) { if (!W.on || W.id === S.id || W.left < 8000 || !showerCan6()) return; if (!S.im) showerBuild6(); S.on = true; S.id = W.id; S.n = 0; S.L = []; S.next = now + 900; S.last = now; scene.add(S.im, S.sh); say('start', 0, W.left); }
  const dt = Math.min(0.3, (now - S.last) / 1000), can = showerCan6(), O = S.o || (S.o = new THREE.Object3D()); S.last = now;
  if (now - S.next > 1500) S.next = now - 1000; while (can && W.on && W.id === S.id && now > S.next && S.L.length < S.N) { S.next += 200; const d = showerDrop6(now); if (d) S.L.push(d); }
  for (let i = S.L.length - 1; i >= 0; i--) { const q = S.L[i];
    if (!q.land) { q.v = Math.min(7, q.v + 9 * dt); q.y -= q.v * dt; if (q.y <= q.f + 0.45) { q.y = q.f + 0.45; q.land = now; } }
    if (can && q.y < q.f + 2.4 && Math.abs(q.f - meY) < 1 && Math.hypot(q.x - mePos.x, q.z - mePos.z) < 0.95) { S.L.splice(i, 1); if (S.n < FELT_GAMES.SHOWER.max) S.n++; burst(new THREE.Vector3(q.x, q.y + 0.3, q.z), lite ? 8 : 16, ['#ffd257', '#ffe9a0', '#fff'], 2.4, 700, 2, 0.07); say('catch', S.n, W.left); continue; }
    if (q.land && now - q.land > 6000) S.L.splice(i, 1);
  }
  S.L.forEach((q, i) => { const g = q.land ? Math.min(1, (6000 - (now - q.land)) / 500) : 1, hop = q.land ? Math.abs(Math.sin((now - q.land) / 260)) * 0.5 * Math.exp(-(now - q.land) / 500) : 0; O.position.set(q.x, q.y + hop, q.z); O.rotation.set(0, q.a + now / 420, 0); O.scale.setScalar(Math.max(0.001, g)); O.updateMatrix(); S.im.setMatrixAt(i, O.matrix); O.position.y = q.f + 0.05; O.rotation.y = 0; O.updateMatrix(); S.sh.setMatrixAt(i, O.matrix); });
  S.im.count = S.sh.count = S.L.length; S.im.instanceMatrix.needsUpdate = S.sh.instanceMatrix.needsUpdate = true; needs = true;
  if ((!W.on || W.id !== S.id) && (!S.L.length || !can)) { S.on = false; scene.remove(S.im, S.sh); say('end', S.n, 0); }
}
