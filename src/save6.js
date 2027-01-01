/* ---------------- What you are saving for: a gold ring under the real thing ----------------
   Tap a car, a pet, a card or the penthouse you can't afford yet and a ring lies down around it. The ring closes as your bank grows, and a tag over it says how far you are.
   The choice and the bar at the top are in src/first-ui.js (fnSave), which calls FELT_CASINO.setSave. */
const SV6 = { k: '', f: -1, g: null, at: null, t: 0 };
const SV6_AT = {   // the object, ring radius, ring height and tag height, both measured from the object
  cars: i => CARS.show[i] && [CARS.show[i].t, 1.56, -0.02, 1.75], pets: i => PETS6.show[i] && [PETS6.show[i].p, 0.54, -0.14, 1.02],
  card: i => CARD6.c && CARD6.c[i] && [CARD6.c[i].h, 0.68, 0.72, 1.2], pent: () => PH6.g && [PH6.g, 1.25, 0.2, 2.9]
};
function saveSet6(o) {   // {kind, i, f: 0..1} or null
  const S = SV6, k = o ? o.kind + o.i : '', f = o ? Math.max(0, Math.min(1, o.f)) : 0, pc = Math.floor(f * 100); if (k === S.k && pc === S.f) return; if (!scene) return;
  const a = o && SV6_AT[o.kind] && SV6_AT[o.kind](o.i); if (o && !a) return;
  S.k = k; S.f = pc; if (S.g) { scene.remove(S.g); S.g.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); S.g = null; } needs = true; if (!o) return;
  const g = S.g = new THREE.Group(), flat = r => { r.rotateX(-Math.PI / 2); return r; }, add6 = (geo, c, op, y) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op, depthWrite: op >= 1, toneMapped: false })); m.position.y = y; m.userData.dyn = true; g.add(m); return m; };
  g.userData.dyn = true; g.position.copy(a[0].getWorldPosition(new THREE.Vector3())); if (o.kind === 'pent') { const v = new THREE.Vector3(0, 0, -0.6).applyMatrix4(PH6.g.userData.P); g.position.set(v.x, v.y, v.z); }
  add6(flat(new THREE.TorusGeometry(a[1], 0.035, 8, 72)), 0xffffff, 0.28, a[2]); if (f > 0.004) add6(flat(new THREE.TorusGeometry(a[1], 0.055, 10, 96, Math.PI * 2 * f)), 0xffc640, 1, a[2] + 0.01);
  const tag = canvasTex(512, 176, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#10131cee'; c.beginPath(); c.roundRect(6, 6, W - 12, H - 12, 40); c.fill(); c.strokeStyle = '#ffc640'; c.lineWidth = 7; c.stroke(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.font = '700 42px Inter, Arial'; c.fillText(f >= 1 ? 'You can afford it' : 'You’re saving for this', W / 2, 54); c.fillStyle = '#ffffff33'; c.beginPath(); c.roundRect(46, 104, 290, 26, 13); c.fill(); c.fillStyle = '#ffc640'; c.beginPath(); c.roundRect(46, 104, Math.max(26, 290 * f), 26, 13); c.fill(); c.font = '900 52px Inter, Arial'; c.fillText(pc + '%', 410, 118); });
  S.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tag, transparent: true, depthWrite: false, toneMapped: false })); S.tag.scale.set(a[1] > 1 ? 1.9 : 1.3, a[1] > 1 ? 0.653 : 0.447, 1); S.tag.position.y = S.y = a[3]; S.tag.userData.dyn = true; g.add(S.tag); scene.add(g);
}
