/* ---------------- The first-night guide (Dec 24): a gold light that shows a new player where to go ----------------
   guide6(key) puts a slim beam and a bobbing arrow over that game, and gold chips on the floor leading to it from the front doors.
   guide6(null) clears it. src/first-ui.js decides which game is next. */
const GD6 = { key: null, g: null, ud: null, step: null };
function guide6(key) {
  if (!scene || (GD6.key === key && GD6.g)) return GD6.ud;
  if (GD6.g) { scene.remove(GD6.g); GD6.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); GD6.g = GD6.ud = null; } GD6.key = key; needs = true;
  if (!key || !me) return null;
  const fit = { blastoff: u => u.kind === 'ng' && u.game === 'crash', wheel: u => u.kind === 'wheel', roulette: u => u.kind === 'table' && u.game === 'roulette', darts: u => u.kind === 'darts' && !u.lvl, pets: u => u.kind === 'ng' && u.game === 'pets' }[key]; if (!fit) return null;
  const w = new THREE.Vector3(), all = picks.filter(p => fit(p.userData)); if (!all.length) { GD6.key = null; return null; }
  const o = all.map(p => [p.getWorldPosition(new THREE.Vector3()).distanceTo(mePos), p]).sort((a, b) => a[0] - b[0])[0][1]; o.getWorldPosition(w); GD6.ud = o.userData;
  const to = key === 'blastoff' ? new THREE.Vector3(R6.x, 0, R6.z) : w, high = key === 'blastoff' ? 9.5 : 4.6, g = GD6.g = new THREE.Group(); g.userData.dyn = true;
  const glow = (c, a) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, 7, 20, 1, true), glow(0xffc95e, 0.16)); beam.position.set(to.x, w.y + high + 4.2, to.z);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 28), new THREE.MeshBasicMaterial({ color: 0xffd063, toneMapped: false })); arrow.rotation.x = Math.PI; arrow.position.set(to.x, w.y + high, to.z); g.add(beam, arrow);
  let line = null; const from = mePos.clone(); from.y = 0; const L = Math.hypot(to.x - from.x, to.z - from.z), N = Math.min(26, Math.floor((L - 8) / 2.2));
  if (key === 'blastoff' && meY < 0.5 && N > 3) {   // straight down the hall from the doors, so nothing is in the way of the trail
    line = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 24), new THREE.MeshBasicMaterial({ color: 0xffcf66, transparent: true, opacity: 0.9, toneMapped: false }), N); line.frustumCulled = false; g.add(line);
  }
  const m4 = new THREE.Matrix4(); scene.add(g);
  GD6.step = t => {
    arrow.position.y = w.y + high + Math.sin(t / 320) * 0.28; arrow.rotation.y = t / 700; beam.material.opacity = 0.13 + 0.05 * Math.sin(t / 500);
    if (line) { for (let i = 0; i < N; i++) { const f = (3 + i * 2.2) / L, k = Math.max(0, Math.sin(t / 260 - i * 0.55)), s = 0.75 + 0.45 * k; m4.makeScale(s, 1, s).setPosition(from.x + (to.x - from.x) * f, 0.045 + 0.05 * k, from.z + (to.z - from.z) * f); line.setMatrixAt(i, m4); } line.instanceMatrix.needsUpdate = true; }
    needs = true;
  };
  if (!GD6.on) { GD6.on = true; } if (!anim.includes(guideStep6)) anim.push(guideStep6); return GD6.ud;
}
function guideStep6(t) { if (GD6.g && GD6.step) GD6.step(t); }
window.FELT_GUIDE = guide6;
