/* =====================================================================================================
   What stands on the balconies (Dec 22): two glass lifts in the hall, and the Sky Lounge on level 4.
   ===================================================================================================== */
const LIFT6 = { cars: [], ride: null, at: [240, 300], r: 22.55 };
function lifts6() {
  const { ivory, gold, light } = mats6(), { glass } = mat5(), top = UP5 * (LV6 - 1) + 3.6;
  LIFT6.cars = []; LIFT6.ride = null;
  LIFT6.at.forEach((deg, i) => {
    const a = deg * D6, c = at6(a, LIFT6.r, 0), R = 1.45;
    // the shaft: four gold masts and rings of light, open to the hall so you see the car climb
    for (let k = 0; k < 4; k++) { const b = a + (k + 0.5) * Math.PI / 2; inst('lf6m', () => new THREE.CylinderGeometry(0.06, 0.06, 1, 10), gold, M4(c.x + Math.cos(b) * (R + 0.12), top / 2, c.z + Math.sin(b) * (R + 0.12), 0, 0, 0, 1, top, 1), { noShadow: true }); }
    for (let l = 0; l < LV6; l++) for (const y of [UP5 * l + 0.06, UP5 * l + 3.1]) inst('lf6r', () => new THREE.TorusGeometry(R + 0.12, 0.05, 8, 48), y % UP5 < 1 ? gold : light, M4(c.x, y, c.z, Math.PI / 2), { noShadow: true });
    inst('lf6c', () => new THREE.CylinderGeometry(R + 0.3, R + 0.15, 0.4, 48), round6(), M4(c.x, top + 0.1, c.z)); inst('lf6b', () => new THREE.CylinderGeometry(R + 0.3, R + 0.45, 0.1, 48), round6(), M4(c.x, 0.05, c.z));
    // the car
    const car = new THREE.Group(); car.position.set(c.x, 0, c.z); car.userData.dyn = true; add(car);
    const p = (g, m, y, rx) => { const o = new THREE.Mesh(g, m); o.position.y = y; if (rx) o.rotation.x = rx; car.add(o); return o; };
    p(new THREE.CylinderGeometry(R, R, 0.14, 40), round6(), 0.1); p(new THREE.CylinderGeometry(R, R * 0.8, 0.3, 40), round6(), 2.95); p(new THREE.CircleGeometry(R * 0.8, 32), light, 2.79, Math.PI / 2); p(new THREE.CylinderGeometry(R, R, 2.6, 40, 1, true), glass, 1.5); for (const y of [0.2, 1.1, 2.75]) p(new THREE.TorusGeometry(R, 0.04, 8, 48), gold, y, Math.PI / 2);
    LIFT6.cars.push({ g: car, y: 0, x: c.x, z: c.z, a }); solids.push({ x: c.x, z: c.z, r: R + 0.4, lvl: 0 });
    // a call post on every level; walking up to it offers the ride
    for (let l = 0; l < LV6; l++) {
      if (l === 1) { let on = false; for (const [p0, p1] of LEVEL6[1]) if (inArc6(deg, p0, p1) || inArc6(deg + 360, p0, p1)) on = true; if (!on) continue; }
      const r = l ? RING6.r0 + 0.75 : LIFT6.r + 2.5, q = at6(a + 0.075, r, 0), g = tableGroup(q.x, q.z, { kind: 'lift6', car: i, label: 'Glass lift', y: UP5 * l, lvl: l, stand: [Math.cos(a) * 1.4, Math.sin(a) * 1.4] });
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.05, 16), gold); post.position.y = 0.52; g.add(post); const hd = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.5, 0.1, 3, 0.03), ivory); hd.position.y = 1.25; hd.rotation.y = Math.PI / 2 - a; g.add(hd);
      const fc = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.44), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('LIFT', '#ffd98a', 256, 330, 'LEVEL ' + (l + 1)) })); fc.position.set(Math.cos(a) * 0.056, 1.25, Math.sin(a) * 0.056); fc.rotation.y = Math.PI / 2 - a; g.add(fc); hoverRing(g, 0.5, 1.35);
    }
  });
  anim.push(t => { const R1 = LIFT6.ride; for (const c of LIFT6.cars) if (!R1 || R1.car !== c) c.g.position.y = c.y; if (!R1) return;
    const u = Math.min(1, (t - R1.t0) / R1.dur), e = u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2, c = R1.car, y = R1.y0 + (R1.y1 - R1.y0) * e;
    c.y = c.g.position.y = y; meY = y; mePos.set(c.x, 0, c.z); me.position.set(c.x, y + 0.17, c.z); me.rotation.y = Math.PI * 1.5 - c.a; if (meTag) meTag.position.set(c.x, y + 2.6, c.z);
    // ride with the hall spread out in front of you
    cam.position.set(c.x + Math.cos(c.a) * 3.6, y + 2.5, c.z + Math.sin(c.a) * 3.6); lookNow.set(R6.x + Math.cos(c.a) * 6, y + 1.0, R6.z + Math.sin(c.a) * 6); cam.lookAt(lookNow); needs = true;
    if (u >= 1) { LIFT6.ride = null; const q = at6(c.a, R1.y1 > 1 ? RING6.r0 + 2.4 : LIFT6.r + 3.4, 0); meY = R1.y1; mePos.set(q.x, 0, q.z); me.position.set(q.x, meY, q.z); unstick(); roamYaw = Math.atan2(q.x - R6.x, q.z - R6.z); MV.cy = null; shadowDirty = 2; }
  });
}
function ride6(i, l) {   // take lift i to level l
  const c = LIFT6.cars[i]; if (!c || !me || bd || LIFT6.ride) return false; const y1 = UP5 * l; if (Math.abs(y1 - meY) < 1) return false; walk = null; camAnim = null; if (seated) standUp();
  if (!roam) roam = { cam: cam.position.clone(), look: lookNow.clone() }; LIFT6.ride = { car: c, y0: meY, y1, t0: performance.now(), dur: 1500 + Math.abs(y1 - meY) * 190 }; return true;
}
// ---------- level 4: a cocktail lounge under the dome, ivory and gold, with a view of the whole hall ----------
function skyLounge6() {
  const { ivory, gold, light } = mats6(), Y = UP5 * 3, cream = new THREE.MeshStandardMaterial({ color: 0xd9cdb6, roughness: 0.85 }), wine = new THREE.MeshStandardMaterial({ color: 0x6d1a2c, roughness: 0.8 });
  // the bar on the axis of the hall, behind the Grand Wheel
  const b = at6(270 * D6, 30.6, 0), top = new THREE.MeshStandardMaterial({ map: marblePro5('nero', 1), roughness: 0.2 });
  const g = new THREE.Group(); g.position.set(b.x, Y, b.z); add(g); const P = (geo, m, x, y, z, ry) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; g.add(o); return o; };
  P(new RoundedBoxGeometry(9, 1.06, 0.8, 3, 0.1), ivory, 0, 0.53, 1.2); P(new RoundedBoxGeometry(9.4, 0.09, 1.05, 3, 0.04), top, 0, 1.1, 1.2); for (const y of [0.12, 0.98]) P(new THREE.BoxGeometry(9.06, 0.05, 0.86), gold, 0, y, 1.2);
  for (let k = 0; k < 9; k++) P(new THREE.BoxGeometry(0.05, 0.8, 0.03), gold, -4 + k, 0.55, 1.61);
  P(new RoundedBoxGeometry(8.4, 4.1, 0.4, 3, 0.06), new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.5 }), 0, 2.05, -1.3);
  const cols = [0x3f8f5a, 0xa8452a, 0xe0bb62, 0x7a1e34, 0xe8e2d4, 0x3f6fb0]; for (let r = 0; r < 3; r++) { P(new THREE.BoxGeometry(7.8, 0.04, 0.36), light, 0, 1.0 + r * 0.8, -0.98); for (let k = 0; k < 26; k++) { const c = cols[(k * 5 + r * 3) % 6]; inst('sl6b' + c, () => new THREE.CylinderGeometry(0.055, 0.075, 0.46, 10), new THREE.MeshStandardMaterial({ color: c, roughness: 0.12, metalness: 0.2, emissive: c, emissiveIntensity: 0.25 }), M4(b.x - 3.7 + k * 0.296, Y + 1.25 + r * 0.8, b.z - 0.96), { noShadow: true }); inst('sl6n', () => new THREE.CylinderGeometry(0.022, 0.04, 0.2, 10), gold, M4(b.x - 3.7 + k * 0.296, Y + 1.56 + r * 0.8, b.z - 0.96), { noShadow: true }); } }
  P(new THREE.PlaneGeometry(4.6, 0.72), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, map: ngLabel('SKY LOUNGE', '#ffd98a', 1024, 160) }), 0, 3.62, -1.08);
  solids.push({ x: b.x, z: b.z + 1.2, rx: 4.75, rz: 0.55, lvl: 3 }, { x: b.x, z: b.z - 1.3, rx: 4.3, rz: 0.35, lvl: 3 });
  for (let k = 0; k < 7; k++) { const x = b.x - 3.9 + k * 1.3, z = b.z + 2.3; inst('sl6s', () => new THREE.CylinderGeometry(0.27, 0.23, 0.12, 24), wine, M4(x, Y + 0.8, z)); inst('sl6l', () => new THREE.CylinderGeometry(0.04, 0.05, 0.76, 10), gold, M4(x, Y + 0.38, z), { noShadow: true }); inst('sl6f', () => new THREE.CylinderGeometry(0.24, 0.27, 0.04, 24), gold, M4(x, Y + 0.02, z), { noShadow: true }); solids.push({ x, z, r: 0.3, lvl: 3 }); }
  { const bt = avatar({ body: 'b_tux' }, { dealer: true }); bt.position.set(b.x, Y, b.z); bt.scale.setScalar(1.05); add(bt); }
  // sofa circles between the columns, palms at the rail
  const circle = (deg, r, l) => { const c = at6(deg * D6, r, 0), y = UP5 * l, a = deg * D6; for (const [q, f, len] of [[0, cream, 3], [Math.PI / 2, wine, 2.4], [-Math.PI / 2, wine, 2.4]]) { const th = a + q; sofa5(null, c.x + Math.cos(th) * 2.1, y, c.z + Math.sin(th) * 2.1, Math.abs(Math.cos(th)) > 0.7 ? -Math.sign(Math.cos(th)) * Math.PI / 2 : Math.sin(th) > 0 ? Math.PI : 0, f, len); }
    inst('sl6t', () => new THREE.CylinderGeometry(0.62, 0.62, 0.06, 40), round6(), M4(c.x, y + 0.48, c.z)); inst('sl6g', () => new THREE.TorusGeometry(0.62, 0.035, 8, 48), gold, M4(c.x, y + 0.48, c.z, Math.PI / 2), { noShadow: true }); inst('sl6p', () => new THREE.CylinderGeometry(0.07, 0.34, 0.46, 24), gold, M4(c.x, y + 0.23, c.z), { noShadow: true }); inst('sl6v', () => new THREE.CylinderGeometry(0.13, 0.09, 0.26, 20), gold, M4(c.x, y + 0.64, c.z), { noShadow: true }); solids.push({ x: c.x, z: c.z, r: 0.75, lvl: l }); };
  for (const d of [238, 328, 118, 62]) circle(d, 29.4, 3);
  for (const l of [1, 2, 3]) for (const d of [115, 65, 173, 7, 187, 353, 218, 322]) { const c = at6(d * D6, 32.4, 0), y = UP5 * l; if (!ring6In(l, c.x, c.z)) continue; if (l === 1 && (d === 218 || d === 322)) continue; inst('sl6pot', () => new THREE.CylinderGeometry(0.52, 0.38, 0.85, 32), round6(), M4(c.x, y + 0.42, c.z)); inst('sl6pr', () => new THREE.TorusGeometry(0.52, 0.04, 8, 40), gold, M4(c.x, y + 0.84, c.z, Math.PI / 2), { noShadow: true }); plant5(c.x, y + 0.75, c.z, d + l); solids.push({ x: c.x, z: c.z, r: 0.6, lvl: l }); }
}
function gallery6() { for (const f of [lifts6, skyLounge6]) try { f(); } catch (e) { console.warn(f.name, e); } }
