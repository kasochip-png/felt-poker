/* =====================================================================================================
   The Water Court (Dec 22): 46 m of new floor between the front doors and the round hall.
   Reflecting pools with marble statues of FELT's own characters, water arches leaping over the walk, two waterfalls,
   and a koi river under glass that you walk across. The right wing holds The Reef, a two-storey fish tank;
   the left wing holds the big walk-up games. areas6() lays a different floor in every part of the casino.
   ===================================================================================================== */
const C6 = { z0: 118, z1: 146, rz: 133, reef: { x: 32, z: 133, r: 4.3, h: 8.4 } };
const river6 = x => C6.rz + 1.5 * Math.sin(x * 0.17);
// ---------- water ----------
function rippleN6() { if (rippleN6.t) return rippleN6.t; const S = 256, H = new Float32Array(S * S), a = fbm5(61, 5, 4); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) H[y * S + x] = a(x / S, y / S); const t = normalTex5(H, S, S, 9); t.repeat.set(2.4, 2); anim.push(q => { t.offset.set((q * 0.00002) % 1, (q * 0.000034) % 1); }); return (rippleN6.t = t); }
function water6() {
  if (water6.m && water6.m.T === T) return water6.m;
  // light bending through moving water: bright threads where two slow swells cross, deep teal between
  const S = lite ? 256 : 512, rip = canvasTex(S, S, (g, w, h) => {
    const im = g.createImageData(w, h), d = im.data, a = fbm5(5, 4, 3), b = fbm5(23, 6, 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h, q = a(u, v), r = b(u, v), e = Math.pow(1 - Math.min(1, Math.abs(Math.sin((q * 3 + r) * 6.2832)) * 1.15), 3), f = Math.pow(1 - Math.min(1, Math.abs(Math.sin((r * 3 - q) * 6.2832)) * 1.2), 3), k = e * 0.75 + f * 0.5 + e * f * 0.9, i = (y * w + x) * 4; d[i] = Math.min(255, 8 + q * 16 + k * 120); d[i + 1] = Math.min(255, 74 + q * 34 + k * 170); d[i + 2] = Math.min(255, 104 + q * 34 + k * 165); d[i + 3] = 255; }
    g.putImageData(im, 0, 0);
  });
  finishTex5(rip);
  const fall = canvasTex(S, S, (g, w, h) => {
    g.fillStyle = '#2b8fae'; g.fillRect(0, 0, w, h); const rn = rng5(9);
    for (let i = 0; i < 520; i++) { const x = rn() * w, y = rn() * h, l = (60 + rn() * 220) * h / 512; g.strokeStyle = 'rgba(' + (200 + rn() * 55 | 0) + ',248,255,' + (0.1 + rn() * 0.4) + ')'; g.lineWidth = 0.8 + rn() * 3; for (const oy of [-h, 0]) { g.beginPath(); g.moveTo(x, y + oy); g.lineTo(x + (rn() - 0.5) * 3, y + oy + l); g.stroke(); } }
  });
  finishTex5(fall);
  const pool = new THREE.MeshStandardMaterial({ map: rip, color: 0xbfeaf2, emissive: 0x1d8ba6, emissiveMap: rip, emissiveIntensity: 0.4, roughness: 0.05, metalness: 0.1, ...(lite ? {} : { normalMap: rippleN6(rip), normalScale: new THREE.Vector2(0.35, 0.35) }) });
  const jet = new THREE.MeshBasicMaterial({ color: 0xe6faff, transparent: true, opacity: 0.62, toneMapped: false, depthWrite: false });
  let last = 0; anim.push(t => { const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; rip.offset.x += dt * 0.018; rip.offset.y += dt * 0.03; fall.offset.y += dt * 0.55; for (const c of water6.m.clones) { c.offset.x = rip.offset.x * c.userData.k; c.offset.y = c.userData.fall ? fall.offset.y * c.userData.k : rip.offset.y * c.userData.k; } });
  return (water6.m = { T, rip, fall, pool, jet, clones: [] });
}
// a copy of the water texture that repeats in metres and keeps flowing with the rest
function flow6(kind, rx, ry) { const w = water6(), t = w[kind].clone(); t.needsUpdate = true; t.repeat.set(rx, ry); t.userData.k = kind === 'fall' ? 1 : 1; t.userData.fall = kind === 'fall'; w.clones.push(t); return t; }
const add6 = (geo, mat, x, y, z, rx, ry, rz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0); add(m); return m; };

// ---------- statues: FELT's own characters carved in marble, a gold plate with a name on every plinth ----------
function statueMat6() {
  if (statueMat6.m && statueMat6.m.T === T) return statueMat6.m;
  const t = marblePro5('calacatta', 1);
  return (statueMat6.m = { T, marble: new THREE.MeshStandardMaterial({ map: t, color: 0xd9d5cc, roughness: 0.42 }), body: new THREE.MeshPhysicalMaterial({ map: t, color: 0xe2ddd2, roughness: 0.34, clearcoat: 0.35, clearcoatRoughness: 0.3 }), gold: mats6().gold, black: new THREE.MeshStandardMaterial({ map: marblePro5('nero', 1), color: 0xffffff, roughness: 0.25 }) });
}
function statue6(o) {   // { x, z, y, ry, s, look, pose, name, sub, gold, prop(root, mats), base: [radius, height], solid }
  const m = statueMat6(), { gold } = mats6(), s = o.s || 2.5, br = o.base ? o.base[0] : 1.5, bh = o.base ? o.base[1] : 1.5, y = o.y || 0;
  const grp = new THREE.Group(); grp.position.set(o.x, y, o.z); grp.rotation.y = o.ry || 0;
  const cyl = (r0, r1, h, yy, mt) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 48), mt); c.position.y = yy; grp.add(c); };
  // a turned plinth: moulded foot, waisted black drum, moulded top
  const ring = (list, mt) => { grp.add(turned6(list.map(([r, y]) => [br * r, y]), mt, true, 64)); };
  ring([[1.28, 0], [1.28, 0.07], [1.25, 0.1], [1.19, 0.12], [1.2, 0.17], [1.15, 0.21], [1.06, 0.23], [1.02, 0.26]], m.marble); cyl(br, br, bh - 0.4, bh / 2 + 0.02, m.black); ring([[1.0, bh - 0.26], [1.05, bh - 0.22], [1.07, bh - 0.17], [1.13, bh - 0.13], [1.16, bh - 0.09], [1.16, bh - 0.03], [1.13, bh], [0, bh]], m.marble); cyl(br * 1.03, br * 1.03, 0.07, 0.26, gold); cyl(br * 1.03, br * 1.03, 0.07, bh - 0.24, gold);
  // the figure itself: a sculpture from public/models (statues-marble, statues-gold); FELT's own character stands in if that can't be fetched
  const carve = () => {
  const av = avatar(o.look || {}, { seed: o.name || 's' }); RIGGED.delete(av);
  const P = poseOf('stand', 0, 0, new Float32Array(PN)); for (const k in (o.pose || {})) P[k] = o.pose[k]; rigApply(av, P);
  const drop = []; av.traverse(q => { if (!q.isMesh) return; const mt = Array.isArray(q.material) ? q.material[0] : q.material; if (mt.isMeshBasicMaterial || q.name === 'shadow') { drop.push(q); return; } q.material = o.gold || (mt.metalness || 0) > 0.6 ? gold : m.body; q.castShadow = false; });
  for (const q of drop) q.parent.remove(q);
  if (o.prop) o.prop(av, Object.assign({ gold }, m));
  av.scale.setScalar(s); av.position.y = bh; return av; };
  if (!o.model) grp.add(carve());
  if (o.name) for (const a of o.sides || [0]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(br + 0.03, br + 0.03, 0.42, 24, 1, true, a - 0.55, 1.1), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(768, 192, (g, W, H) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#f3d58c'); q.addColorStop(0.5, '#c99a45'); q.addColorStop(1, '#8a6225'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.strokeStyle = '#5a3c10'; g.lineWidth = 6; g.strokeRect(12, 12, W - 24, H - 24); g.fillStyle = '#2a1a05'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 72px Cinzel, Georgia'; g.fillText(o.name, W / 2, H * (o.sub ? 0.4 : 0.52), W - 60); if (o.sub) { g.font = 'italic 600 38px "Cormorant Garamond", Georgia'; g.fillText(o.sub, W / 2, H * 0.74, W - 60); } }) })); pl.position.y = bh * 0.5; grp.add(pl); }
  add(grp); mergeStatic(grp);
  if (o.model) { const hold = new THREE.Group(), all = new THREE.Group(); hold.position.copy(grp.position); hold.position.y += bh - 0.02; hold.rotation.y = grp.rotation.y + (o.turn || 0); hold.userData.dyn = true; add(hold); model6(o.gold ? 'statues-gold' : 'statues-marble', all, () => { const av = carve(); av.position.y = 0; hold.add(av); }, () => { const g = all.children[0], q = g && g.children.find(q => q.name === o.model); if (q) hold.add(q); }); }
  if (o.solid !== false) solids.push({ x: o.x, z: o.z, r: br * 1.25 });
  return grp;
}
const chipProp6 = (r, h) => new THREE.CylinderGeometry(r, r, h, 40);
const STATUES6 = {
  luck: { name: 'LADY LUCK', sub: 'May the next card be yours', look: { body: 'b_blue', hat: 'h_laurel', extra: 'x_scarf' }, pose: { 7: -2.7, 8: -0.35, 9: -2.7, 10: -0.35, 11: 0.12, 12: 0.12, 1: -0.05 },
    prop: (av, m) => { const c = new THREE.Mesh(chipProp6(0.52, 0.14), m.gold); c.rotation.x = Math.PI / 2; c.position.set(0, 2.62, 0.35); av.add(c); const r = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 8, 40), m.marble); r.position.set(0, 2.62, 0.43); av.add(r); } },
  roller: { name: 'THE HIGH ROLLER', sub: 'Never met a stack too tall', look: { body: 'b_blue', hat: 'h_top', face: 'f_monocle', extra: 'x_cape' }, pose: { 7: -1.35, 8: -0.5, 9: 0.2, 10: -1.6, 11: 0.35, 12: 0.55 },
    prop: (av, m) => { for (let k = 0; k < 9; k++) { const c = new THREE.Mesh(chipProp6(0.17, 0.05), m.gold); c.position.set(-0.62 + (k % 3 - 1) * 0.012, 1.12 + k * 0.052, 0.72); av.add(c); } } },
  allin: { name: 'THE ALL-IN', sub: 'Both hands. Every chip.', look: { body: 'b_blue', hat: 'h_visor', face: 'f_shades' }, pose: { 1: 0.22, 7: -1.25, 8: -0.25, 9: -1.25, 10: -0.25, 11: -0.05, 12: -0.05, 3: -0.35, 5: 0.3 },
    prop: (av, m) => { const rn = rng5(3); for (const [x, z, n] of [[-0.42, 0.98, 7], [0, 1.06, 13], [0.42, 0.98, 9], [-0.2, 1.36, 5], [0.24, 1.36, 4]]) for (let k = 0; k < n; k++) { const c = new THREE.Mesh(chipProp6(0.2, 0.07), k % 3 ? m.gold : m.marble); c.position.set(x + (rn() - 0.5) * 0.03, 0.04 + k * 0.075, z * 0.72 + (rn() - 0.5) * 0.03); av.add(c); } } },
  dealer: { name: 'THE DARK HORSE', sub: 'Nobody saw it coming', look: { body: 'b_tux', extra: 'x_bow' }, pose: { 7: -1.5, 8: -0.55, 9: -1.1, 10: -1.2, 11: 0.1, 12: 0.0 },
    prop: (av, m) => { for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.44, 0.02, 2, 0.02), k % 2 ? m.gold : m.marble); c.geometry.translate(0, 0.28, 0); c.position.set(-0.5, 1.42, 0.86 + k * 0.012); c.rotation.z = (2 - k) * 0.3; av.add(c); } } },
  bluff: { name: 'THE BULL', sub: 'Never folds. Never sits.', look: { body: 'b_blue', hat: 'h_cowboy', face: 'f_stache' }, pose: { 7: -0.35, 8: -2.0, 9: -0.35, 10: -2.0, 11: 0.0, 12: 0.0 },
    prop: (av, m) => { for (const sx of [-1, 1]) { const c = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.5, 0.03, 2, 0.02), m.gold); c.position.set(sx * 0.16, 0.98, 0.72); c.rotation.set(-0.25, 0, -sx * 0.16); av.add(c); } } },
  winner: { name: 'THE ROYAL', sub: 'Once in 649,740 hands', look: { body: 'b_blue', hat: 'h_crown', extra: 'x_cape' }, pose: { 7: 0.3, 8: -1.7, 9: -2.75, 10: -0.15, 11: 0.5, 12: 0.2 },
    prop: (av, m) => { const s = new THREE.Shape(); s.moveTo(0, 0.42); s.bezierCurveTo(0.1, 0.22, 0.36, 0.12, 0.34, -0.1); s.bezierCurveTo(0.32, -0.28, 0.1, -0.26, 0.05, -0.12); s.lineTo(0.13, -0.38); s.lineTo(-0.13, -0.38); s.lineTo(-0.05, -0.12); s.bezierCurveTo(-0.1, -0.26, -0.32, -0.28, -0.34, -0.1); s.bezierCurveTo(-0.36, 0.12, -0.1, 0.22, 0, 0.42); const sp = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), m.gold); sp.position.set(0.62, 2.72, 0.25); av.add(sp); } }
};

const JQ6 = new THREE.Quaternion(), JY6 = new THREE.Vector3(0, 1, 0);
// a jet: thin and glassy at the nozzle, widening as it slows, the strands racing up it
function jetGeo6() { return jetGeo6.g && jetGeo6.T === T ? jetGeo6.g : (jetGeo6.T = T, jetGeo6.g = new THREE.LatheGeometry([[0.022, 0], [0.026, 0.3], [0.036, 0.62], [0.056, 0.86], [0.082, 0.97], [0.05, 1.0]].map(([r, y]) => new THREE.Vector2(r, y)), 14)); }
function jetMat6() { if (jetMat6.m && jetMat6.T === T) return jetMat6.m; const t = strandTex6().clone(); t.repeat.set(1, 0.7); t.needsUpdate = true; anim.push(q => { t.offset.y = -(q * 0.0014) % 1; }); jetMat6.T = T; return (jetMat6.m = new THREE.MeshBasicMaterial({ map: t, color: 0xdff6ff, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false, side: THREE.DoubleSide })); }
const dropMat6 = () => new THREE.MeshStandardMaterial({ color: 0xe8fbff, roughness: 0.06, metalness: 0.35, transparent: true, opacity: 0.55, depthWrite: false });
// the crown where a jet tips over: beads thrown out and down
function crownMat6() { return new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, map: canvasTex(256, 200, (g, w, h) => { const rn = rng5(31); for (let i = 0; i < 210; i++) { const a = (rn() - 0.5) * 2.6, u = rn(), x = w / 2 + Math.sin(a) * u * w * 0.5, y = h * 0.42 - Math.cos(a) * u * h * 0.36 + u * u * h * 0.5, r = (1 - u * 0.6) * (1 + rn() * 3.4), q = g.createRadialGradient(x, y, 0, x, y, r * 1.6); q.addColorStop(0, 'rgba(255,255,255,' + (0.95 - u * 0.5) + ')'); q.addColorStop(1, 'rgba(180,232,255,0)'); g.fillStyle = q; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); } }) }); }
// ---------- the pools, their jets and the water arches over the walk ----------
function pools6() {
  const { ivory, gold } = mats6(), W = water6(), PX = 13, PW = 9.6, D1 = 9.4, ST = [['luck', -1, C6.rz - 9.4], ['roller', 1, C6.rz - 9.4], ['allin', -1, C6.rz + 8.4], ['dealer', 1, C6.rz + 8.4]];
  const jets = [], stone = surfMat5(marblePro5('calacatta', 2), 3, 1, 3, { color: 0xcfcac0, roughness: 0.3 });
  for (const [key, sd, z] of ST) {
    const x = sd * PX, d = z > C6.rz ? 7.6 : D1;
    // a stone basin with a rounded lip, lit water inside
    for (const [w, l, px, pz] of [[PW + 0.9, 0.55, x, z - d / 2], [PW + 0.9, 0.55, x, z + d / 2], [0.55, d, x - PW / 2 - 0.18, z], [0.55, d, x + PW / 2 + 0.18, z]]) { add6(new RoundedBoxGeometry(w, 0.6, l, 3, 0.1), stone, px, 0.3, pz); add6(new THREE.BoxGeometry(Math.max(0.12, w - 0.4), 0.02, Math.max(0.12, l - 0.4)), gold, px, 0.605, pz); }
    const wm = waterFx6(W.pool.clone(), x, z, 3.6, d / 2 - 1.0); wm.map = wm.emissiveMap = flow6('rip', PW / 4, d / 4); add6(new THREE.PlaneGeometry(PW, d), wm, x, 0.46, z, -Math.PI / 2).userData.dyn = true;
    solids.push({ x, z, rx: PW / 2 + 0.5, rz: d / 2 + 0.35 });
    statue6(Object.assign({}, STATUES6[key], { x, z, y: 0.3, ry: -sd * Math.PI / 2 + (z > C6.rz ? sd * 0.45 : -sd * -0.0), s: 2.35, base: [1.35, 1.7], solid: false, model: key }, key === 'luck' ? { base: [2.0, 1.4] } : null));
    for (let k = 0; k < 14; k++) { const a = (k + 0.5) / 14 * Math.PI * 2; jets.push([x + Math.cos(a) * 3.6, z + Math.sin(a) * (d / 2 - 1.0), k / 14, sd]); }
    // the four corner lights under the water
    for (const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) inst('p6l', () => new THREE.SphereGeometry(0.16, 12, 8), W.lite || (W.lite = new THREE.MeshBasicMaterial({ color: 0xcffaff, toneMapped: false })), M4(x + qx * (PW / 2 - 0.5), 0.47, z + qz * (d / 2 - 0.5)), { noShadow: true });
  }
  // dancing jets: a wave of height runs round each statue
  const jm = new THREE.InstancedMesh(jetGeo6(), jetMat6(), jets.length), dm = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.5), crownMat6(), jets.length); jm.frustumCulled = dm.frustumCulled = false; add(jm); add(dm);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let skip = 0;
  anim.push(t => { if (cam.position.z < 88 || (lite && (skip = (skip + 1) % 2))) return; const tt = t / 1000;
    jets.forEach(([x, z, u, sd], i) => { const w = 0.5 + 0.5 * Math.sin(tt * 1.9 - u * Math.PI * 4 * sd + Math.sin(tt * 0.35) * 2), h = 0.5 + 2.7 * w * w; m4.compose(p.set(x, 0.46, z), q, s.set(1, h, 1)); jm.setMatrixAt(i, m4); m4.compose(p.set(x, 0.46 + h - 0.06, z), JQ6.setFromAxisAngle(JY6, Math.atan2(cam.position.x - x, cam.position.z - z)), s.set(0.7 + h * 0.18, 0.6 + h * 0.2, 1)); dm.setMatrixAt(i, m4); });
    jm.instanceMatrix.needsUpdate = dm.instanceMatrix.needsUpdate = true; });
  // the arches: ribbons of water leaping from pool to pool, high over the walk
  const span = PX - PW / 2 + 1.1, archM = new THREE.MeshBasicMaterial({ map: flow6('fall', 1, 9), color: 0xffffff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, toneMapped: false, depthWrite: false, side: THREE.DoubleSide });
  archM.map = strandTex6().clone(); archM.map.repeat.set(1, 7); archM.map.needsUpdate = true; anim.push(t => { archM.map.offset.y = -(t * 0.0011) % 1; });
  const curve = new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, k) => { const u = k / 8 - 1; return new THREE.Vector3(u * span, 0.5 + 6.4 * (1 - u * u), 0); })), ag = new THREE.TubeGeometry(curve, 40, 0.055, 6), zs = [-12.8, -9.4, -6, 6.2, 10.6].map(q => C6.rz + q);
  // the texture runs along the arch, not round it
  { const uv = ag.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i)); }
  const am = new THREE.InstancedMesh(ag, archM, zs.length); zs.forEach((z, i) => am.setMatrixAt(i, M4(0, 0, z))); am.frustumCulled = false; add(am);
  // beads of water breaking off along each arch
  { const N = lite ? 26 : 70, bm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), dropMat6(), zs.length * N), v = new THREE.Vector3(), mx = new THREE.Matrix4(); bm.frustumCulled = false; bm.userData.dyn = true; add(bm); let nx = 0;
    anim.push(t => { if (t < nx) return; nx = t + (lite ? 90 : 0); let n = 0; for (const z of zs) for (let k = 0; k < N; k++) { const u = (k / N + t * 0.00022 + z * 0.37) % 1, j = Math.sin(k * 12.9 + z) * 0.5; curve.getPoint(u, v); mx.makeScale(1 + j, 1.5 + j, 1 + j).setPosition(v.x, v.y - Math.abs(j) * 0.3, z + Math.sin(k * 7.7) * 0.13); bm.setMatrixAt(n++, mx); } bm.instanceMatrix.needsUpdate = true; }); }
  for (const z of zs) for (const sx of [-1, 1]) inst('p6s', () => jetGeo6(), jetMat6(), M4(sx * span, 0.45, z, 0, 0, 0, 3.4, 0.55, 3.4), { noShadow: true });
}

// ---------- the koi river: running water under glass, wall to wall, with fish ----------
function fishGeo6(tail) {
  const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push(new THREE.Vector2(Math.max(0.001, 0.17 * Math.sin(Math.PI * Math.pow(u, 0.72)) * (1 - 0.15 * u)), (0.5 - u) * 0.95)); }
  const b = new THREE.LatheGeometry(pts, 10).rotateX(Math.PI / 2).toNonIndexed(), parts = [b];
  const fin = (sh, f) => { const g = new THREE.ShapeGeometry(sh).toNonIndexed(); f(g); parts.push(g); };
  const ts = new THREE.Shape(); ts.moveTo(0, 0); ts.quadraticCurveTo(0.12, -0.2, 0.26 * tail, -0.42 * tail); ts.quadraticCurveTo(0.05, -0.28 * tail, 0, -0.24 * tail); ts.quadraticCurveTo(-0.05, -0.28 * tail, -0.26 * tail, -0.42 * tail); ts.quadraticCurveTo(-0.12, -0.2, 0, 0);
  fin(ts, g => g.rotateX(Math.PI / 2).translate(0, 0, -0.42)); if (tail < 1) fin(ts, g => g.rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(0, 0, -0.42));
  for (const sx of [-1, 1]) { const ps = new THREE.Shape(); ps.moveTo(0, 0.1); ps.quadraticCurveTo(sx * 0.26, 0.02, sx * 0.24, -0.16); ps.quadraticCurveTo(sx * 0.08, -0.08, 0, -0.04); fin(ps, g => g.rotateX(Math.PI / 2).translate(sx * 0.1, 0, 0.12)); }
  const P = [], N = []; for (const g of parts) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;   // nose towards +z
}
function ribbon6(x0, x1, off0, off1, y, mat, um) {   // a strip that follows the river from x0 to x1
  const n = Math.ceil((x1 - x0) * 1.5), P = [], U = [], N = [], I = [];
  for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = river6(x), sl = 1.5 * 0.17 * Math.cos(x * 0.17), L = Math.hypot(1, sl), nx = -sl / L, nz = 1 / L; P.push(x + nx * off0, y, z + nz * off0, x + nx * off1, y, z + nz * off1); U.push(x / um, off0 / um, x / um, off1 / um); N.push(0, 1, 0, 0, 1, 0); if (k) { const b = k * 2; I.push(b - 2, b - 1, b, b - 1, b + 1, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); mat.polygonOffset = true; mat.polygonOffsetFactor = -y * 100; mat.polygonOffsetUnits = -y * 400; const m = new THREE.Mesh(g, mat); add(m); return m;
}
function koiRiver6() {
  const { gold } = mats6(), W = water6(), XE = WALL_X - 2.6, H = 2.3;
  const bed = canvasTex(1024, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#1d7f92'); q.addColorStop(0.3, '#0b4a66'); q.addColorStop(0.7, '#0b4a66'); q.addColorStop(1, '#1d7f92'); g.fillStyle = q; g.fillRect(0, 0, w, h); const rn = rng5(33); for (let i = 0; i < 900; i++) { const v = rn() < 0.5 ? rn() * 0.22 : 1 - rn() * 0.22, x = rn() * w, r = 3 + rn() * 9; g.fillStyle = ['#cfc3a8', '#8f8a80', '#5d6a6e', '#e8dfca', '#a4917a'][i % 5]; g.globalAlpha = 0.85; for (const ox of [-w, 0, w]) { g.beginPath(); g.ellipse(x + ox, v * h, r, r * 0.7, i, 0, 7); g.fill(); } } g.globalAlpha = 1; });
  finishTex5(bed); const bm = new THREE.MeshStandardMaterial({ map: bed, roughness: 0.5, emissive: 0xffffff, emissiveMap: bed, emissiveIntensity: 0.42 });
  const r = ribbon6(-XE, XE, -H, H, 0.036, bm, 1); { const uv = r.geometry.attributes.uv, p = r.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 14, i % 2); }
  const rn = rng5(12), NK = lite ? 26 : 54, F = [], cols = [0xff6a1f, 0xfff4e6, 0xffb52e, 0xf23b1d, 0xffffff, 0x2b2b30];
  const km = new THREE.InstancedMesh(fishGeo6(1), new THREE.MeshStandardMaterial({ polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -28, color: 0xffffff, roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.12, side: THREE.DoubleSide }), NK); km.frustumCulled = false; add(km);
  for (let i = 0; i < NK; i++) { F.push({ x: (rn() * 2 - 1) * (XE - 1), o: (rn() - 0.5) * 3, v: (0.35 + rn() * 0.7) * (rn() < 0.5 ? -1 : 1), p: rn() * 9, s: 0.62 + rn() * 0.5 }); km.setColorAt(i, new THREE.Color(cols[Math.floor(rn() * cols.length)])); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); let last = 0;
  anim.push(t => { const dt = Math.min(0.06, (t - (last || t)) / 1000); last = t; if (cam.position.z < 92) return;
    F.forEach((f, i) => { const w = Math.sin(t * 0.0009 + f.p), hd = Math.sign(f.v), x = (f.x += f.v * dt * (0.7 + 0.5 * w)); if (x > XE - 0.7) f.v = -Math.abs(f.v); if (x < -XE + 0.7) f.v = Math.abs(f.v);
      const z = river6(x) + Math.max(-1.7, Math.min(1.7, f.o + w * 0.5)), a = Math.atan2(hd, hd * (0.255 * Math.cos(x * 0.17)) + 0.2 * Math.cos(t * 0.0009 + f.p)) + Math.sin(t * 0.007 * (1 + Math.abs(f.v)) + f.p) * 0.13;
      m4.compose(p.set(x, 0.062, z), q.setFromAxisAngle(up, a), s.set(f.s, f.s * 0.12, f.s)); km.setMatrixAt(i, m4); }); km.instanceMatrix.needsUpdate = true; });
  // the surface: moving ripples of light and a sheet of glass, held in gold
  const sm = new THREE.MeshPhysicalMaterial({ map: flow6('rip', 1, 1), color: 0xffffff, transparent: true, opacity: 0.24, roughness: 0.04, metalness: 0.1, depthWrite: false }); ribbon6(-XE, XE, -H, H, 0.092, sm, 3).renderOrder = 2;
  for (const sd of [-1, 1]) { ribbon6(-XE, XE, sd > 0 ? H : -H - 0.16, sd > 0 ? H + 0.16 : -H, 0.1, gold.clone(), 1); ribbon6(-XE, XE, sd > 0 ? H - 0.1 : -H + 0.04, sd > 0 ? H - 0.04 : -H + 0.1, 0.098, W.lite || (W.lite = new THREE.MeshBasicMaterial({ color: 0xcffaff, toneMapped: false })), 1); }
}

// ---------- a waterfall at each end of the river ----------
function falls6() {
  const { ivory, gold, light } = mats6(), CH = ceilH(), H = 13.5, L = 15;
  for (const sd of [-1, 1]) {
    const x = sd * (WALL_X - 0.25), ry = -sd * Math.PI / 2, z = river6(sd * WALL_X);
    const back = add6(new THREE.PlaneGeometry(L, H), new THREE.MeshStandardMaterial({ map: marblePro5('nero', 1), roughness: 0.3 }), x, H / 2, z, 0, ry); void back;
    for (const [dx, op, k] of [[0.3, 0.85, 5], [0.62, 0.45, 3.4]]) { const m = new THREE.MeshBasicMaterial({ map: flow6('fall', k, 1.6), transparent: true, opacity: op, depthWrite: false, color: 0xbfe8f2, side: THREE.DoubleSide }); add6(new THREE.PlaneGeometry(L - 1.2, H - 0.6), m, x - sd * dx, H / 2, z, 0, ry); }
    for (const q of [-1, 1]) { add6(new THREE.CylinderGeometry(0.75, 0.85, H + 1, 32), round6(), x - sd * 0.4, (H + 1) / 2, z + q * (L / 2 + 0.3)); for (const y of [0.5, H * 0.5, H + 0.6]) add6(new THREE.TorusGeometry(0.84, 0.09, 8, 40), gold, x - sd * 0.4, y, z + q * (L / 2 + 0.3), Math.PI / 2); }
    add6(new RoundedBoxGeometry(1.5, 0.9, L + 2.4, 3, 0.2), ivory, x - sd * 0.5, H + 0.7, z); add6(new THREE.BoxGeometry(0.06, 0.12, L), light, x - sd * 1.28, H + 0.3, z);
    // the plunge pool, brim full, with mist where the water lands
    add6(new RoundedBoxGeometry(2.6, 0.62, L + 1.8, 3, 0.14), ivory, x - sd * 1.2, 0.31, z); add6(new THREE.BoxGeometry(2.3, 0.02, L + 1.5), gold, x - sd * 1.2, 0.625, z);
    const wm = waterFx6(water6().pool.clone(), 0, 0, 0, 0); wm.map = wm.emissiveMap = flow6('rip', 0.6, 4); add6(new THREE.PlaneGeometry(2.1, L + 1.3), wm, x - sd * 1.2, 0.64, z, -Math.PI / 2).userData.dyn = true;
    for (let k = 0; k < 22; k++) inst('mist6', () => new THREE.SphereGeometry(0.5, 10, 8), mist6(), M4(x - sd * (0.8 + (k % 3) * 0.3), 0.72 + (k % 2) * 0.12, z + (k / 21 - 0.5) * (L - 1.4), 0, k, 0, 0.8 + (k % 4) * 0.2, 0.45, 0.9), { noShadow: true });
    solids.push({ x: x - sd * 1.1, z, rx: 1.6, rz: L / 2 + 1.1 });
    void CH;
  }
}
function mist6() { return mist6.m && mist6.T === T ? mist6.m : (mist6.T = T, mist6.m = new THREE.MeshBasicMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.16, depthWrite: false })); }

// ---------- the entrance chandelier: a great brass one (public/models/chandelier.glb) hung with strings of crystal, over the walk between the pools ----------
function chandelier6() {
  const g = new THREE.Group(), all = new THREE.Group(), S = 11.5, top = ceilH() + 3.4, { gold } = mats6(); g.position.set(0, top, C6.rz - 0.5); g.scale.setScalar(S); g.userData.dyn = true; g.userData.ceil = true; add(g);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xeaf5ff, roughness: 0.06, metalness: 0.1, emissive: 0xffe2b0, emissiveIntensity: 0.35, transparent: true, opacity: 0.62, depthWrite: false }), flame = new THREE.MeshBasicMaterial({ color: 0xffe6b4, toneMapped: false });
  model6('chandelier', all, () => {}, () => {
    const m = all.children[0]; if (!m) return; for (const o of m.children.slice()) { const k = { Gold: gold, Glass: glass, Flame: flame }[o.name]; if (!k) continue; o.material = k; o.castShadow = false; if (k === glass) o.renderOrder = 2; g.add(o); }
    // crystal beads: a tent of strings from the stem out to the candles, a basket of them underneath, a drop on every end
    const B = [], N = 18, K = lite ? 14 : 24, M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      for (const [r0, y0, r1, y1, sag] of [[0.06, -0.52, 0.43, -0.87, 0.07], [0.45, -0.92, 0.05, -1.27, 0.09]]) for (let k = 0; k <= K; k++) { const t = k / K, r = r0 + (r1 - r0) * t; B.push([c * r, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * sag, s * r, 0.0095 + 0.003 * (k % 4 === 0), 1]); }
      for (const [r, y] of [[0.44, -0.985], [0.25, -1.17]]) { B.push([c * r, y, s * r, 0.014, 2.4]); B.push([c * r, y + 0.03, s * r, 0.006, 1]); } }
    // one mesh, not copies: copies this small are left out from further away
    const oc = new THREE.OctahedronGeometry(1, 0).attributes.position, P = new Float32Array(B.length * oc.count * 3), v = new THREE.Vector3(); let n = 0;
    B.forEach(([x, y, z, r, h], i) => { M.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, i * 0.7, 0)), new THREE.Vector3(r, r * h, r)); for (let j = 0; j < oc.count; j++) { v.fromBufferAttribute(oc, j).applyMatrix4(M); P[n++] = v.x; P[n++] = v.y; P[n++] = v.z; } });
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(P, 3)); bg.computeVertexNormals(); g.add(new THREE.Mesh(bg, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, metalness: 0.35, emissive: 0xfff0d2, emissiveIntensity: 0.5 }))); needs = true;
  });
}

// ---------- The Reef: a round fish tank as tall as a house ----------
function reef6() {
  const { ivory, gold, light } = mats6(), R = C6.reef, Y0 = 1.25, y = Y0 + R.h / 2, rn = rng5(71);
  add6(new THREE.CylinderGeometry(R.r + 0.7, R.r + 0.95, Y0, 72), round6(), R.x, Y0 / 2, R.z); for (const [yy, r] of [[0.12, R.r + 0.96], [Y0, R.r + 0.7]]) add6(new THREE.TorusGeometry(r, 0.08, 8, 96), gold, R.x, yy, R.z, Math.PI / 2);
  add6(new THREE.CylinderGeometry(R.r + 0.85, R.r + 0.45, 1.3, 72), round6(), R.x, Y0 + R.h + 0.65, R.z); for (const [yy, r] of [[Y0 + R.h + 0.04, R.r + 0.45], [Y0 + R.h + 1.3, R.r + 0.86]]) add6(new THREE.TorusGeometry(r, 0.08, 8, 96), gold, R.x, yy, R.z, Math.PI / 2);
  const name = canvasTex(2048, 128, (g, w, h) => { g.fillStyle = '#0b3550'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe2a0'; g.font = '700 74px Cinzel, Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let k = 0; k < 4; k++) { g.fillText('THE  REEF', (k + 0.5) * w / 4, h / 2 + 4); g.fillText('\u2726', k * w / 4, h / 2); } });
  const nm = add6(new THREE.CylinderGeometry(R.r + 0.72, R.r + 0.6, 0.62, 72, 1, true), new THREE.MeshBasicMaterial({ map: name, toneMapped: false }), R.x, Y0 + R.h + 0.7, R.z); nm.geometry.scale(1.012, 1, 1.012);
  // the water: a lit blue drum seen through glass, brighter at the top, with moving light
  const blue = canvasTex(64, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8fe8ff'); q.addColorStop(0.18, '#2fa8dc'); q.addColorStop(0.6, '#0f5f9e'); q.addColorStop(1, '#0a3566'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  const cyl = new THREE.CylinderGeometry(R.r, R.r, R.h, 72, 1, true); add6(cyl, new THREE.MeshBasicMaterial({ map: blue, side: THREE.BackSide }), R.x, y, R.z);
  add6(new THREE.CylinderGeometry(R.r + 0.06, R.r + 0.06, R.h, 72, 1, true), new THREE.MeshPhysicalMaterial({ map: flow6('rip', 5, 1.6), color: 0x9fe6ff, transparent: true, opacity: 0.13, roughness: 0.03, metalness: 0.1, depthWrite: false }), R.x, y, R.z).renderOrder = 3;
  add6(new THREE.CircleGeometry(R.r, 64), new THREE.MeshBasicMaterial({ color: 0xd6f8ff, toneMapped: false }), R.x, Y0 + R.h - 0.02, R.z, Math.PI / 2);
  add6(new THREE.CircleGeometry(R.r, 64), new THREE.MeshStandardMaterial({ color: 0xe6d3a4, roughness: 1, emissive: 0x6a5a34, emissiveIntensity: 0.4 }), R.x, Y0 + 0.03, R.z, -Math.PI / 2);
  // rock spire and coral garden
  // rock, corals, sharks and ray come from Blender (models/reef.glb); if the file can't be fetched, plain rocks and corals stand in
  const den = new THREE.Group(); den.position.set(R.x, Y0, R.z); add(den); let big = null, ray = null; const SM = new THREE.Matrix4();
  model6('reef', den, () => {
    const cc = [0xff5f7e, 0xffa53d, 0xc86bff, 0xffe14d, 0x49f0c0, 0xff7de0], N = 60, rk = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x5b5f78, roughness: 0.95, flatShading: true }), 17), co = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.08, 1, 3, 7).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.7 }), N * 4);
    for (let k = 0; k < 17; k++) { const a = rn() * 6.28, r = k < 9 ? rn() * 0.9 : 1.3 + rn() * 2, s = k < 9 ? 1.25 - k * 0.09 : 0.35 + rn() * 0.5; rk.setMatrixAt(k, M4(Math.cos(a) * r, k < 9 ? k * 0.55 : 0.2, Math.sin(a) * r, rn() * 3, rn() * 3, 0, s, s * 0.9, s)); }
    for (let k = 0; k < N; k++) { const a = rn() * 6.28, r = 1 + rn() * 2.9, h = 0.5 + rn() * 1.2; for (let j = 0; j < 4; j++) { co.setMatrixAt(k * 4 + j, M4(Math.cos(a) * r, 0, Math.sin(a) * r, Math.cos(j * 1.57) * 0.42, j, Math.sin(j * 1.57) * 0.42, 1, h * (0.6 + (j % 3) * 0.25), 1)); co.setColorAt(k * 4 + j, new THREE.Color(cc[k % 6])); } }
    den.add(rk, co);
  }, () => {
    const g = den.children[0]; if (!g || !g.isGroup) return; const get = n => g.children.find(o => o.name === n), sh = get('Shark'), mt = sh.material;
    mt.emissiveMap = mt.map; mt.emissive.set(0xcfe2ff); mt.emissiveIntensity = 0.6; sh.updateMatrix(); SM.copy(sh.matrix); ray = get('Ray'); ray.updateMatrix();
    big = new THREE.InstancedMesh(sh.geometry, mt, 2); big.frustumCulled = false; den.add(big); g.remove(sh);
    const w = new THREE.Group(); w.add(ray); den.add(w); ray = w;
  });
  // shoals circling the spire, two sharks and a turtle on patrol
  const NF = lite ? 40 : 96, F = [], fc = [0xffd21f, 0xff7a1a, 0x3fd0ff, 0xf7f7ff, 0xff4f9a, 0x8dff6a], fm = new THREE.InstancedMesh(fishGeo6(0.8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, emissive: 0xffffff, emissiveIntensity: 0.22, side: THREE.DoubleSide }), NF); fm.frustumCulled = false; add(fm);
  for (let i = 0; i < NF; i++) { const g = i % 6; F.push({ a: g * 1.05 + rn() * 1.1, r: 1.9 + (g % 3) * 0.7 + rn() * 0.55, y: Y0 + 1.5 + g * 1.0 + rn() * 0.8, v: (0.16 + (g % 3) * 0.05) * (g % 2 ? 1 : -1), s: 0.4 + rn() * 0.32, p: rn() * 9 }); fm.setColorAt(i, new THREE.Color(fc[g])); }
  const NB = 40, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xe8fcff, transparent: true, opacity: 0.7 }), NB); bub.frustumCulled = false; add(bub);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  anim.push(t => { if (Math.hypot(cam.position.x - R.x, cam.position.z - R.z) > 75) return; const tt = t / 1000;
    F.forEach((f, i) => { const a = f.a + tt * f.v, r = f.r + Math.sin(tt * 0.6 + f.p) * 0.25; m4.compose(p.set(R.x + Math.cos(a) * r, f.y + Math.sin(tt * 0.8 + f.p) * 0.2, R.z + Math.sin(a) * r), q.setFromAxisAngle(up, (f.v > 0 ? -a : -a + Math.PI) + Math.sin(tt * 8 + f.p) * 0.15), s.set(f.s * 0.6, f.s * 1.2, f.s)); fm.setMatrixAt(i, m4); }); fm.instanceMatrix.needsUpdate = true;
    if (big) { for (let i = 0; i < 2; i++) { const a = -tt * 0.17 + i * Math.PI; m4.compose(p.set(Math.cos(a) * 3.05, 2.9 + i * 2.7 + Math.sin(tt * 0.4 + i) * 0.4, Math.sin(a) * 3.05), q.setFromAxisAngle(up, -a + Math.PI + Math.sin(tt * 2.4 + i) * 0.1), s.setScalar(1.0)).multiply(SM); big.setMatrixAt(i, m4); } big.instanceMatrix.needsUpdate = true;
      const a = tt * 0.13 + 1; ray.position.set(Math.cos(a) * 2.4, 6.3 + Math.sin(tt * 0.5) * 0.35, Math.sin(a) * 2.4); ray.rotation.set(0, -a, 0); ray.rotateZ(Math.sin(tt * 1.1) * 0.12 + 0.18); }
    for (let i = 0; i < NB; i++) { const u = (tt * 0.13 + i * 0.137) % 1, a = Math.floor(i / 10) * 1.6 + 0.4; m4.compose(p.set(R.x + Math.cos(a) * 2.6 + Math.sin(tt * 3 + i) * 0.08, Y0 + u * (R.h - 0.3), R.z + Math.sin(a) * 2.6), q.identity(), s.setScalar(0.5 + u)); bub.setMatrixAt(i, m4); } bub.instanceMatrix.needsUpdate = true; });
  solids.push({ x: R.x, z: R.z, r: R.r + 1.05 }); void light;
}

// ---------- a different floor in every part of the casino ----------
// Woven carpets share one design, the scroll-and-medallion damask of the grand hotels, in a colourway for each area.
// Each is [ground, tone on tone, deep tone, gold, pale gold, accent]
const CARPET6 = {
  onyx: ['#1d1715', '#2d2320', '#130f0e', '#b98d49', '#e8d3a2', '#7b1f30'],     // the main floor: black coffee and gold
  wine: ['#4a0c1b', '#661528', '#33060f', '#c2954c', '#f0dcae', '#8f2438'],     // the round hall and level 2
  umber: ['#4b2c19', '#633d25', '#331c0e', '#d0a660', '#f3e2ba', '#8c1f2b'],    // table games
  emerald: ['#0c3a2a', '#13503b', '#07261b', '#c79c51', '#eeddb0', '#1f7a56'],  // the Luck Room and level 3
  plum: ['#33102f', '#4c1a46', '#210820', '#d1a355', '#f4dfb0', '#a02a5c'],     // the slot rooms
  royal: ['#17120f', '#2a211b', '#0d0a08', '#d9b261', '#fbeec8', '#5c4320']     // the Sky Lounge
};
function damask6(g, c) {
  const F = (col, a) => { g.fillStyle = col; g.globalAlpha = a == null ? 1 : a; }, S = (col, w) => { g.strokeStyle = col; g.lineWidth = w; g.globalAlpha = 1; g.lineCap = 'round'; };
  F(c[0]); g.fillRect(0, 0, 1024, 1024);
  const rep = (x, y, fn) => { for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { g.save(); g.translate(x + ox, y + oy); fn(); g.restore(); } };
  const petal = (r, w, col) => { F(col); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w, -r * 0.3, w * 0.9, -r * 0.78, 0, -r); g.bezierCurveTo(-w * 0.9, -r * 0.78, -w, -r * 0.3, 0, 0); g.fill(); };
  const curl = (sx, col, w) => { S(col, w); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(sx * 70, -30, sx * 128, -96, sx * 96, -150); g.bezierCurveTo(sx * 76, -182, sx * 34, -170, sx * 40, -138); g.bezierCurveTo(sx * 44, -118, sx * 70, -118, sx * 72, -136); g.stroke(); F(col); g.beginPath(); g.arc(sx * 70, -136, w * 1.1, 0, 7); g.fill(); for (const [x, y, a] of [[52, -28, 0.9], [96, -76, 0.35], [104, -124, -0.3]]) { g.save(); g.translate(sx * x, y); g.rotate(sx * a); petal(46, 13, col); g.restore(); } };
  const medal = k => { g.scale(k, k);
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); petal(i % 2 ? 190 : 232, 62, c[1]); g.restore(); }
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); curl(1, c[3], 8); curl(-1, c[3], 8); g.restore(); }
    for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); petal(i % 2 ? 104 : 142, 34, c[5]); petal(i % 2 ? 78 : 112, 19, c[4]); petal(i % 2 ? 52 : 80, 9, c[5]); g.restore(); }
    F(c[3]); g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); F(c[0]); g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill(); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); petal(24, 7, c[4]); g.restore(); } };
  // the lattice: two wavy gold bands crossing, so every medallion sits in its own frame
  for (const [w, col] of [[44, c[2]], [30, c[1]], [6, c[3]]]) for (const s of [1, -1]) for (let k = -2; k < 4; k++) { S(col, w); for (const off of w === 6 ? [-13, 13] : [0]) { g.beginPath(); for (let y = -20; y <= 1044; y += 12) { const x = k * 512 + 256 + s * 236 * Math.cos(y / 512 * Math.PI) + off; if (y < -10) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); } }
  rep(0, 0, () => medal(0.86)); rep(512, 512, () => medal(0.86));
  rep(512, 0, () => medal(0.5)); rep(0, 512, () => medal(0.5));
}
function marbleFill6(g, kind, w, h, tint) { const im = marblePro5(kind, 1).image; g.drawImage(im, 0, 0, w, h); if (tint) { g.globalCompositeOperation = 'multiply'; g.fillStyle = tint; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; } }
function areaTex6(st) {
  const key = 'a6' + st + lite; if (GFX5.cache.has(key)) return GFX5.cache.get(key);
  const S = lite ? 512 : 1024, t = canvasTex(S, S, (g, w, h) => {
    g.scale(w / 1024, h / 1024);
    if (CARPET6[st]) damask6(g, CARPET6[st]);
    else if (st === 'parquet') {   // the Card Pit: herringbone walnut
      g.fillStyle = '#2f1a0c'; g.fillRect(0, 0, 1024, 1024); const rn = rng5(8), B = 64, L = 256;
      const plank = (x, y, v) => { const c = ['#7a4a26', '#6a3d1d', '#8a5830', '#74431f', '#5f361a'][Math.floor(rn() * 5)], ln = []; for (let q = 0; q < 5; q++) ln.push(rn() * 8 - 4, rn() * 8 - 4); for (const ox of [-1024, 0, 1024]) for (const oy of [-1024, 0, 1024]) { g.save(); g.translate(x + ox, y + oy); if (v) { g.translate(B, 0); g.rotate(Math.PI / 2); } g.fillStyle = c; g.globalAlpha = 1; g.fillRect(1.5, 1.5, L - 3, B - 3); g.strokeStyle = '#2a1508'; g.globalAlpha = 0.25; g.lineWidth = 1.6; for (let q = 0; q < 5; q++) { const yy = 8 + q * 11; g.beginPath(); g.moveTo(4, yy); g.bezierCurveTo(80, yy + ln[q * 2], 170, yy + ln[q * 2 + 1], L - 4, yy); g.stroke(); } g.restore(); } };
      for (let j = 0; j < 16; j++) for (let i = 0; i < 2; i++) { plank(i * 512 + j * B, j * B, 0); plank(i * 512 + j * B - B, j * B, 1); }
    } else {   // stone floors, laid in real slabs: 'cream' squares with dark diamonds for the entrance, 'harlequin' for the bar
      const cream = document.createElement('canvas'), dark = document.createElement('canvas'); for (const [c, k, tint] of [[cream, 'calacatta', '#fff3dd'], [dark, 'nero', null]]) { c.width = c.height = 1024; marbleFill6(c.getContext('2d'), k, 1024, 1024, tint); }
      const poly = (pts, im, sh, ox, oy) => { g.save(); g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.clip(); g.drawImage(im, ox, oy, 1024, 1024); g.fillStyle = sh > 0 ? 'rgba(255,250,235,' + sh + ')' : 'rgba(60,40,15,' + -sh + ')'; g.fillRect(-1024, -1024, 3072, 3072); g.restore(); };
      const rn = rng5(st === 'cream' ? 21 : 22), gold = (pts, w) => { g.strokeStyle = '#c49a4d'; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.stroke(); };
      if (st === 'cream') {
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const x = i * 512, y = j * 512; poly([[x, y], [x + 512, y], [x + 512, y + 512], [x, y + 512]], cream, (i + j) % 2 ? -0.07 : 0.05, -rn() * 0, 0); g.strokeStyle = 'rgba(90,65,30,.5)'; g.lineWidth = 2; g.strokeRect(x, y, 512, 512); const q = [[x + 256, y + 60], [x + 452, y + 256], [x + 256, y + 452], [x + 60, y + 256]]; poly(q, cream, -0.16, 0, 0); gold(q, 7); }
        for (const x of [0, 512, 1024]) for (const y of [0, 512, 1024]) { const q = [[x, y - 92], [x + 92, y], [x, y + 92], [x - 92, y]]; poly(q, dark, 0.02, 0, 0); gold(q, 7); }
      } else for (let j = -1; j < 5; j++) for (let i = -1; i < 5; i++) { const s = 256, x = i * s, y = j * s; const q = [[x + s / 2, y], [x + s, y + s / 2], [x + s / 2, y + s], [x, y + s / 2]]; poly(q, cream, 0.0, 0, 0); const q2 = [[x + s, y + s / 2], [x + s * 1.5, y + s], [x + s, y + s * 1.5], [x + s / 2, y + s]]; poly(q2, dark, 0, 0, 0); gold(q, 4); }
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; if (st !== 'cream' && st !== 'harlequin') noise(g, w, h, 50000, 0.05);
  });
  finishTex5(t); GFX5.cache.set(key, t); return t;
}
// [x0, x1, z0, z1, style, metres per repeat, shiny (stone)]
const AREAS6 = [
  [-47.7, -24.6, -39.4, 2.2, 'umber', 6], [-47.7, -24.6, 2.6, 30.6, 'emerald', 6], [24.6, 47.7, -39.4, 30.6, 'plum', 7], [-47.7, -29, 31, 50.6, 'parquet', 4.4, 0.35], [29, 47.7, 31, 50.6, 'plum', 7],
  [-16.6, 16.6, -28.6, -4.8, 'harlequin', 6.4, 0.28], [-47.7, -6.8, 111, 157.8, 'cream', 6, 0.22], [6.8, 47.7, 111, 157.8, 'cream', 6, 0.22]
];
function areas6() {
  const { gold } = mats6();
  for (const [x0, x1, z0, z1, st, tl, sh] of AREAS6) { const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    slab(x, z, w, d, surfMat5(areaTex6(st), w, d, tl, sh ? { color: 0xc0bbb1, roughness: sh, envMapIntensity: 0.5 } : { roughness: 0.95 }), 0.01);
    for (const [ex, ez, ew, ed] of [[x, z0, w, 0.16], [x, z1, w, 0.16], [x0, z, 0.16, d], [x1, z, 0.16, d]]) inst('w6edge', () => new THREE.BoxGeometry(1, 1, 1), gold, M4(ex, 0.018, ez, 0, 0, 0, ew, 0.02, ed), { noShadow: true }); }
}
function court6() {
  for (const f of [areas6, pools6, koiRiver6, falls6, reef6, chandelier6]) try { f(); } catch (e) { console.warn(f.name, e); }
  try {   // more statues: a gold pair where the promenade begins, one looking over each side walk
    statue6(Object.assign({}, STATUES6.winner, { x: -9.4, z: 112, ry: 0, s: 1.9, base: [1.1, 1.6], gold: true, model: 'winner' }));
    statue6(Object.assign({}, STATUES6.bluff, { x: 9.4, z: 112, ry: 0, s: 1.9, base: [1.1, 1.6], gold: true, model: 'bluff' }));
  } catch (e) { console.warn('statues6', e); }
}
