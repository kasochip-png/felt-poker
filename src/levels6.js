/* =====================================================================================================
   Four levels round the hall (Dec 22): the main floor and three open balconies, every one looking down on Blast Off.
   Two spiral escalators (like the ones at the Forum Shops in Las Vegas) climb the outside of the rings, a glass lift
   stands beside the Grand Wheel, and level 1 joins the old upstairs (High Limit, chill rooms, VIP overlook).
   LEVEL6 is the plan: change an opening or an escalator there and the decks, rails, walking and paths all follow.
   Angles are in degrees round the hall's centre: 0 = right wall, 90 = front doors, 180 = left wall, 270 = Grand Wheel.
   ===================================================================================================== */
const LV6 = 4, RING6 = { r0: 24.2, r1: 33.6 };
const D6 = Math.PI / 180;
// the arcs of deck on each level: open towards the doors all the way up, and round the Grand Wheel on level 1
const LEVEL6 = [null, [[112, 256], [284, 428]], [[112, 428]], [[112, 428]]];
// foot and head of the escalators (degrees) and how far out they run
const ESC6 = [{ foot: 46, head: 20 }, { foot: 134, head: 160 }].map(e => Object.assign(e, { r0: 30.3, r1: 33.5 }));
// level 1 joins the upstairs wings over two bridges; TERR6: a square terrace on each side of every level, so there's room to walk round the tables
const BRIDGE6 = [{ x0: 11, x1: 36, z0: 23.6, z1: 30 }, { x0: -36, x1: -11, z0: 23.6, z1: 30 }, { x0: -38, x1: -34, z0: 1.9, z1: 30 }];
const TERR6 = [{ x0: 32.8, x1: 38, z0: 50, z1: 62 }, { x0: -38, x1: -32.8, z0: 50, z1: 62 }];
// (asked several times over for the same spot, once per level)
let PO6 = [0, 0], PO6x = NaN, PO6z = NaN;
const polar6 = (x, z) => { if (x === PO6x && z === PO6z) return PO6; PO6x = x; PO6z = z; PO6 = polar6n(x, z); return PO6; };
const polar6n = (x, z) => { const dx = x - R6.x, dz = z - R6.z; return [Math.hypot(dx, dz), ((Math.atan2(dz, dx) / D6) % 360 + 360) % 360]; };
const inArc6 = (a, a0, a1) => { const w = a < a0 ? a + 360 : a; return w >= a0 && w <= a1; };
function escOf6(x, z) { if (!G5ON) return null; const [r, a] = polar6(x, z); if (r < ESC6[0].r0 || r > ESC6[0].r1) return null; for (const e of ESC6) if (inArc6(a, Math.min(e.foot, e.head), Math.max(e.foot, e.head))) return { e, r, a, u: Math.max(0, Math.min(1, ((a - e.foot) / (e.head - e.foot) - 0.05) / 0.9)) }; return null; }
// the step heights at a spot on an escalator's footprint, one per level it climbs; null anywhere else
function esc6At(x, z) { const h = escOf6(x, z); if (!h) return null; const c = []; for (let l = 0; l < LV6 - 1; l++) c.push(UP5 * (l + h.u)); return c; }
function esc6Clamp(x, z) { const h = escOf6(x, z); if (!h) return [x, z]; const r = Math.max(h.e.r0 + 0.5, Math.min(h.e.r1 - 0.5, h.r)), a = h.a * D6; return [R6.x + Math.cos(a) * r, R6.z + Math.sin(a) * r]; }
function esc6Path(e, l) {   // the walk from the foot on level l to the head on level l + 1
  const r = (e.r0 + e.r1) / 2, s = Math.sign(e.head - e.foot), P = (a, y) => at6(a * D6, r, y), out = [P(e.foot - s * 3, UP5 * l)];
  for (let k = 0; k <= 8; k++) out.push(P(e.foot + (e.head - e.foot) * k / 8, UP5 * (l + Math.max(0, Math.min(1, (k / 8 - 0.05) / 0.9)))));
  out.push(P(e.head + s * 3, UP5 * (l + 1))); return out;
}
function ring6In(l, x, z) {
  if (!G5ON || l < 1 || l >= LV6) return false;
  if (l === 1) for (const b of BRIDGE6) if (inR(b, x, z)) return true;
  for (const b of TERR6) if (inR(b, x, z)) return true;
  const [r, a] = polar6(x, z); if (r < RING6.r0 || r > RING6.r1 || escOf6(x, z)) return false;
  for (const [a0, a1] of LEVEL6[l]) if (inArc6(a, a0, a1) || inArc6(a + 360, a0, a1)) return true; return false;
}
// ---------- the balconies ----------
// a strip round the hall between two radii; up: faces the ceiling. Texture runs in metres round the ring
function arcGeo6(r0, y0, r1, y1, a0, a1, up, um) {
  const n = Math.max(6, Math.ceil((a1 - a0) / 1.5)), P = [], N = [], U = [], I = [], flat = Math.abs(y1 - y0) < 1e-4, rm = (r0 + r1) / 2;
  for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * D6, c = Math.cos(a), s = Math.sin(a), L = a * 28 / (um || 1);
    P.push(R6.x + c * r0, y0, R6.z + s * r0, R6.x + c * r1, y1, R6.z + s * r1); if (flat) N.push(0, up ? 1 : -1, 0, 0, up ? 1 : -1, 0); else { const q = up ? 1 : -1; N.push(c * q, 0, s * q, c * q, 0, s * q); }
    U.push(L, flat ? r0 / (um || 1) : 0, L, flat ? r1 / (um || 1) : 1); if (k) { const b = k * 2; I.push(b - 2, b - 1, b, b - 1, b + 1, b); } } void rm;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
function arcTube6(r, y, th, a0, a1, mat) {   // a bent bar: rails, gold lips and light lines
  const pts = []; const n = Math.max(3, Math.ceil((a1 - a0) / 4)); for (let k = 0; k <= n; k++) pts.push(at6((a0 + (a1 - a0) * k / n) * D6, r, y));
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 3, th, 6), mat); return m;
}
// texture metres to coffers (3.4 m each) for the undersides
function under6(g) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 3.4, u.getY(i) / 3.4); return g; }
function balconies6() {
  const cof = cofferMat6(mats6().plaster);
  const { ivory, gold, light, plaster } = mats6(), { glass } = mat5(), G = new THREE.Group(), GL = new THREE.Group(); add(G); add(GL);
  const dbl = m => { const c = m.clone(); c.side = THREE.DoubleSide; return c; }, iv = dbl(ivory), put = (g, m, y) => { const o = new THREE.Mesh(g, m); void y; G.add(o); return o; };
  const carpets = [null, 'wine', 'emerald', 'royal'], TH = 0.5;
  // rail: gold lip, glass and a handrail; posts are instanced
  const rail = (r, a0, a1, Y, inner) => {
    put(arcGeo6(r, Y - TH, r, Y + 0.12, a0, a1, !inner), iv); for (const [y, t, m] of [[Y - TH, 0.07, gold], [Y + 0.12, 0.05, gold], [Y - TH - 0.1, 0.045, light], [Y + 1.12, 0.045, gold]]) G.add(arcTube6(r, y, t, a0, a1, m));
    GL.add(new THREE.Mesh(arcGeo6(r, Y + 0.12, r, Y + 1.1, a0, a1, true), glass));
    const n = Math.max(1, Math.round((a1 - a0) * D6 * r / 1.7)); for (let k = 0; k <= n; k++) { const p = at6((a0 + (a1 - a0) * k / n) * D6, r, Y + 0.56); inst('mz5post', () => new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), gold, M4(p.x, p.y, p.z), { noShadow: true }); }
  };
  const radial = (a, r0, r1, Y) => { const p = at6(a * D6, (r0 + r1) / 2, Y), len = r1 - r0, ry = -a * D6; for (const [y, h, w, m, grp] of [[-TH / 2 + 0.06, TH + 0.12, 0.16, iv, G], [1.12, 0.09, 0.09, gold, G], [0.6, 0.98, 0.03, glass, GL]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(len, h, w), m); o.position.set(p.x, Y + y, p.z); o.rotation.y = ry; grp.add(o); } };
  for (let l = 1; l < LV6; l++) {
    const Y = UP5 * l, { r0, r1 } = RING6, E = ESC6[0], arcs = LEVEL6[l];
    const cm = surfMat5(areaTex6(carpets[l]), 1, 1, 1, { roughness: 0.95 }), stone = surfMat5(marblePro5('calacatta', 2), 1, 1, 1, { color: lite ? 0xffffff : 0xc2bcb0, roughness: 0.25, envMapIntensity: lite ? 1.1 : 1 });
    for (const [a0, a1] of arcs) {
      // marble along the rail, carpet behind it, plaster underneath
      put(arcGeo6(r0, Y, r0 + 2.6, Y, a0, a1, true, 3), dbl(stone)); put(arcGeo6(r0 + 2.6, Y + 0.004, E.r0, Y + 0.004, a0, a1, true, 5), dbl(cm)); put(under6(arcGeo6(r0, Y - TH, E.r0, Y - TH, a0, a1, false)), cof); G.add(arcTube6(r0 + 2.6, Y, 0.03, a0, a1, gold));
      // the outer strip, broken where the escalators come through
      const cuts = ESC6.map(e => [Math.min(e.foot, e.head), Math.max(e.foot, e.head)]).map(([p, q]) => (p < a0 ? [p + 360, q + 360] : [p, q])).filter(([p, q]) => p > a0 - 0.1 && q < a1 + 0.1).sort((p, q) => p[0] - q[0]); let a = a0;
      for (const c of cuts.concat([[a1, a1]])) { if (c[0] - a > 0.2) { put(arcGeo6(E.r0, Y + 0.004, r1, Y + 0.004, a, c[0], true, 5), dbl(cm)); put(under6(arcGeo6(E.r0, Y - TH, r1, Y - TH, a, c[0], false)), cof); outer(a, c[0]); } a = c[1]; }
      for (const c of cuts) { rail(E.r0, c[0], c[1], Y, false); rail(r1, c[0], c[1], Y, false); if (l === LV6 - 1) { const e = ESC6.find(q => Math.abs(q.foot - c[0]) < 0.1 || Math.abs(q.foot + 360 - c[1]) < 0.1 || Math.abs(q.foot - c[1]) < 0.1) || ESC6[0]; radial(e.foot, E.r0, r1, Y); } }
      rail(r0, a0, a1, Y, true); radial(a0, r0, r1, Y); radial(a1, r0, r1, Y);
      function outer(p, q) {   // the outside rail, with gaps where the bridges join on level 1
        const gaps = [[169.7, 190.3]].concat(l === 1 ? [[230.7, 251], [289, 309.3]] : [], [[349.7, 370.3]]).filter(g => g[0] < q && g[1] > p); let b = p; for (const g of gaps.concat([[q, q]])) { if (g[0] - b > 1) rail(r1, b, g[0], Y, false); b = Math.max(b, g[1]); }
      }
    }
    for (const r of [26.6, 29.4]) { const n = Math.round(r * 6.28 / 4.6); for (let k = 0; k < n; k++) { const p = at6((k + 0.5) / n * Math.PI * 2, r, Y - TH - 0.02); if (ring6In(l, p.x, p.z)) inst('dl6b', () => new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16), light, M4(p.x, p.y, p.z), { noShadow: true }); } }
  }
  // a ribbon of light with the house names on level 1's edge
  const tw = canvasTex(4096, 96, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); const B6 = weekSet6().b; q.addColorStop(0, B6[1]); q.addColorStop(1, B6[0]); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe2a0'; g.font = '700 58px Cinzel, Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = ['F E L T', '\u2666', 'BLAST OFF', '\u2666', 'GRAND WHEEL', '\u2666', 'CHIP BANK', '\u2666']; for (let i = 0; i < 16; i++) g.fillText(L[i % 8], (i + 0.5) * w / 16, h / 2 + 3); });
  tw.wrapS = THREE.RepeatWrapping;
  for (const [a0, a1] of LEVEL6[1]) { const g = arcGeo6(RING6.r0 - 0.06, UP5 - TH + 0.06, RING6.r0 - 0.06, UP5 + 0.06, a0, a1, false), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 42); G.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tw, toneMapped: false, side: THREE.DoubleSide }))); }
  // the bridges to the old upstairs
  for (const b of BRIDGE6) { const w = b.x1 - b.x0, d = b.z1 - b.z0, x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; const s = new THREE.Mesh(new THREE.BoxGeometry(w, TH, d), iv); s.position.set(x, UP5 - TH / 2 - 0.012, z); G.add(s); const t = new THREE.Mesh(new THREE.PlaneGeometry(w, d), surfMat5(areaTex6('wine'), w, d, 5, { roughness: 0.95 })); t.rotation.x = -Math.PI / 2; t.position.set(x, UP5 + 0.002, z); G.add(t); }
  for (let l = 1; l < LV6; l++) for (const b of TERR6) { const w = b.x1 - b.x0, d = b.z1 - b.z0, x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2, Y = UP5 * l; const s = new THREE.Mesh(new THREE.BoxGeometry(w, TH, d), iv); s.position.set(x, Y - TH / 2 - 0.008, z); G.add(s); const t = new THREE.Mesh(new THREE.PlaneGeometry(w, d), surfMat5(areaTex6(carpets[l]), w, d, 5, { roughness: 0.95 })); t.rotation.x = -Math.PI / 2; t.position.set(x, Y + 0.002, z); G.add(t); }
  const sr = (x0, z0, x1, z1, l) => { const Y = UP5 * (l || 1), len = Math.hypot(x1 - x0, z1 - z0), ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2; for (const [y, h, w, m, grp] of [[Y - 0.19, 0.62, 0.16, iv, G], [Y + 0.12, 0.08, 0.2, gold, G], [Y + 1.12, 0.09, 0.09, gold, G], [Y + 0.6, 0.98, 0.03, glass, GL]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(ax ? len : w, h, ax ? w : len), m); o.position.set(x, y, z); grp.add(o); } };
  const ex = zz => Math.sqrt(RING6.r1 ** 2 - (zz - R6.z) ** 2);
  for (const s of [-1, 1]) { sr(s * ex(30), 30, s * (s > 0 ? 36 : 38), 30); sr(s * 11, 23.6, s * 34, 23.6); sr(s * 11, 23.6, s * 11, 24.4); }
  sr(-38, 1.9, -38, 30); sr(36, 28, 36, 30); sr(-34, 1.9, -34, 23.6);
  for (let l = 1; l < LV6; l++) for (const q of [-1, 1]) { sr(q * 38, 50, q * 38, 62, l); for (const z of [50, 62]) sr(q * ex(z), z, q * 38, z, l); }
  mergeStatic(G); mergeStatic(GL);
}
// ---------- the spiral escalators: moving steps on a curve, glass sides and a black handrail ----------
function escalators6() {
  const { ivory, gold, light } = mats6(), { glass } = mat5(), G = new THREE.Group(), GL = new THREE.Group(); add(G); add(GL);
  const stepM = new THREE.MeshStandardMaterial({ color: 0x7c8088, metalness: 0.75, roughness: 0.38 }), rub = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.55 }), iv = ivory.clone(); iv.side = THREE.DoubleSide;
  // the sides people walk past: framed marble panels, a tile 2.2 m wide and 2.8 m high, lit a little so the shaded side is not brown
  const pT = canvasTex(440, 560, (c, W, H) => { c.fillStyle = '#efe7d8'; c.fillRect(0, 0, W, H); c.fillStyle = '#16315f'; c.fillRect(44, 44, W - 88, H - 88); c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 2; for (let y = 44; y < H - 44; y += 46) for (let x = 44; x < W - 44; x += 44) { c.beginPath(); c.moveTo(x + 22, y + 5); c.lineTo(x + 38, y + 23); c.lineTo(x + 22, y + 41); c.lineTo(x + 6, y + 23); c.closePath(); c.stroke(); }
    c.strokeStyle = '#d9b25f'; c.lineWidth = 9; c.strokeRect(44, 44, W - 88, H - 88); c.lineWidth = 3; c.strokeRect(62, 62, W - 124, H - 124); c.fillStyle = '#d9b25f'; c.fillRect(0, 0, 5, H); c.fillRect(W - 5, 0, 5, H); }, [1, 1]);
  const pan = iv.clone(); pan.map = pT; pan.color.set(0xffffff); pan.emissive = new THREE.Color(0xffffff); pan.emissiveMap = pT; pan.emissiveIntensity = 0.3;
  const H = (e, a) => Math.max(0, Math.min(1, ((a - e.foot) / (e.head - e.foot) - 0.05) / 0.9)), lanes = [[30.55, 31.75, 1], [32.05, 33.25, -1]], NS = 40, F = [];
  for (const e of ESC6) for (let l = 0; l < LV6 - 1; l++) {
    const Y = UP5 * l, n = 40, A = k => e.foot + (e.head - e.foot) * k / n;
    const ribbon = (r0, r1, f0, f1, mat, grp) => { const P = [], N = [], I = [], U = []; for (let k = 0; k <= n; k++) { const a = A(k), y = Y + UP5 * H(e, a), p = at6(a * D6, r0, 0), q = at6(a * D6, r1, 0); P.push(p.x, f0(y), p.z, q.x, f1(y), q.z); const c = Math.cos(a * D6), s = Math.sin(a * D6), fl = r0 !== r1; N.push(fl ? 0 : c, fl ? -1 : 0, fl ? 0 : s, fl ? 0 : c, fl ? -1 : 0, fl ? 0 : s); if (mat === pan) { const u = Math.abs(a - e.foot) * D6 * r0 / 2.2; U.push(u, f0(y) / 2.8, u, f1(y) / 2.8); } else U.push(0, 0, 0, 0); if (k) { const b = k * 2; I.push(b - 2, b - 1, b, b - 1, b + 1, b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); grp.add(new THREE.Mesh(g, mat)); };
    const low = l ? y => y - 0.75 : () => 0;   // the bottom flight is clad down to the floor
    for (const r of [e.r0, e.r1]) { ribbon(r, r, low, y => y + 0.18, l ? iv : pan, G); ribbon(r, r, y => y + 0.18, y => y + 1.0, glass, GL); }
    if (l) ribbon(e.r0, e.r1, y => y - 0.75, y => y - 0.75, iv, G);
    for (const [r, dy, th, m] of [[e.r0, 1.05, 0.07, rub], [e.r1, 1.05, 0.07, rub], [31.9, 0.95, 0.07, rub], [e.r0, 0.2, 0.035, gold], [e.r1, 0.2, 0.035, gold], [e.r0 - 0.02, l ? -0.74 : 0.06, 0.04, light]]) { const pts = []; for (let k = 0; k <= 20; k++) { const a = e.foot + (e.head - e.foot) * k / 20; pts.push(at6(a * D6, r, (dy < 0.1 && !l ? 0.06 : Y + UP5 * H(e, a) + dy))); } G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, th, 7), m)); }
    ribbon(31.9, 31.9, y => y, y => y + 0.9, iv, G);
    for (const [r0, r1, dir] of lanes) for (let k = 0; k < NS; k++) F.push({ e, Y, r: (r0 + r1) / 2, dir, k });
  }
  mergeStatic(G); mergeStatic(GL);
  const len = (ESC6[0].foot - ESC6[0].head) * D6 * 31.9 / NS, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 0.34, 1), stepM, F.length), edge = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 0.02, 0.05), new THREE.MeshBasicMaterial({ color: 0xffd257 }), F.length); im.frustumCulled = edge.frustumCulled = false; add(im); add(edge);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), p = new THREE.Vector3(); let last = -1e9;
  const place = t => { F.forEach((f, i) => { const u = ((f.k + f.dir * t * 0.0011) % NS + NS) % NS / NS, a = f.e.foot + (f.e.head - f.e.foot) * u, r = f.r; p.copy(at6(a * D6, r, f.Y + UP5 * H(f.e, a) - 0.16)); m4.compose(p, q.setFromAxisAngle(up, -a * D6), s.set(1, 1, len * r / 31.9 * 0.97)); im.setMatrixAt(i, m4); p.copy(at6((a + Math.sign(f.e.foot - f.e.head) * len * 0.46 / 31.9 / D6) * D6, r, f.Y + UP5 * H(f.e, a) + 0.015)); m4.compose(p, q, s.set(1, 1, 1)); edge.setMatrixAt(i, m4); }); im.instanceMatrix.needsUpdate = edge.instanceMatrix.needsUpdate = true; };
  place(0); anim.push(t => { if (t - last < (lite ? 66 : 30) || Math.hypot(cam.position.x - R6.x, cam.position.z - R6.z) > 52) return; last = t; place(t); });
  // signs at the foot of each flight
  for (const e of ESC6) { const s2 = Math.sign(e.foot - e.head); for (let l = 0; l < LV6 - 1; l++) { const a = (e.foot + s2 * 1.5) * D6, pp = at6(a, 29.9, UP5 * l); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide, map: ngLabel('\u2191  LEVEL ' + (l + 2), '#ffd98a', 512, 256, FLOORS6[l + 1]) })); m.position.set(pp.x, pp.y + 1.75, pp.z); m.rotation.y = -a + (s2 > 0 ? 0 : Math.PI); add(m); inst('mz5post', () => new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), gold, M4(pp.x, pp.y + 0.7, pp.z, 0, 0, 0, 1, 1.35, 1), { noShadow: true }); } }
}
// what each level is called, for signs, the lift and the map
const FLOORS6 = ['Casino floor', 'Table games', 'Game gallery', 'Sky lounge'];
function levels6() { for (const f of [balconies6, escalators6]) try { f(); } catch (e) { console.warn(f.name, e); } }
