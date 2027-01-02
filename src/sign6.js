/* ---------------- The Sign Shop (Dec 23): put your name on a table ----------------
   Every table on the floor has a brass plate on the shop wall. Tap one and it lands on the engraver, drop chips on the counter until its
   price is covered, press ENGRAVE IT and the machine cuts your name into it. The same plate then hangs over that table's number sign for
   everyone who walks by. Someone else can take a table over for a quarter more; that price drifts back down over a week. The chips are
   gone for good. Server: comp.sign. */
const SG6 = { on: false, g: null, list: [], at: {}, cv: null, tex: null, wall: null, own: null, back: null, run: null, sel: 0, tray: null, sig: '', bed: null, head: null, bar: null, mark: null, pos: null, key: '' };
const SGR = { cols: 4, rows: 6, w: 1.2, h: 0.4, gx: 1.3, gy: 0.49, y: 4.88, z: -1.93, bx: 0, by: 1.72, bz: -0.72, tilt: -0.62, bw: 1.5, bh: 0.5 };
const sgGames = { poker: "HOLD'EM", blackjack: 'BLACKJACK', inbetween: 'IN-BETWEEN', craps: 'CRAPS', roulette: 'ROULETTE' };
const sgTables = () => LAYOUT5.filter(l => l.num).map(l => ({ n: l.num, game: (l.hi ? 'HIGH LIMIT ' : '') + sgGames[l.game] })).sort((a, b) => a.n - b.n);
// one brass plate drawn into a box of a canvas; cut (0..1) is how much of the name has been engraved so far
function sgPlate6(c, x, y, W, H, big, sub, taken, cut) {
  c.save(); c.beginPath(); c.rect(x, y, W, H); c.clip(); const q = c.createLinearGradient(x, y, x + W, y + H), k = taken ? ['#fff0b8', '#d9a63f', '#a87522'] : ['#d9d4c8', '#a79f8e', '#7c7565']; k.forEach((v, i) => q.addColorStop(i / 2, v)); c.fillStyle = q; c.fillRect(x, y, W, H);
  c.globalAlpha = 0.07; c.fillStyle = '#fff'; for (let i = 0; i < H; i += 4) c.fillRect(x, y + i, W, 1); c.globalAlpha = 1; const dk = taken ? '#2d1c04' : '#221f18'; c.strokeStyle = dk; c.lineWidth = H * 0.022; c.strokeRect(x + H * 0.07, y + H * 0.07, W - H * 0.14, H * 0.86);
  c.fillStyle = '#3a2a10'; for (const [u, v] of [[0.05, 0.16], [0.95, 0.16], [0.05, 0.84], [0.95, 0.84]]) { c.beginPath(); c.arc(x + W * u, y + H * v, H * 0.035, 0, 7); c.fill(); }
  if (cut != null) { c.beginPath(); c.rect(x, y, W * cut, H); c.clip(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; let f = H * 0.44; const F = s => '700 ' + s + 'px Cinzel, Georgia'; c.font = F(f); while (c.measureText(big).width > W * 0.84 && f > 12) { f -= 2; c.font = F(f); } c.fillStyle = taken ? 'rgba(255,248,214,.7)' : 'rgba(255,255,255,.35)'; c.fillText(big, x + W / 2, y + H * 0.42 + H * 0.014); c.fillStyle = dk; c.fillText(big, x + W / 2, y + H * 0.42);
  c.font = '800 ' + H * 0.155 + 'px Inter, Arial'; c.fillText(sub, x + W / 2, y + H * 0.77, W * 0.84); c.restore();
}
const sgOwner = n => n + (/s$/i.test(n) ? '\u2019' : '\u2019S');
const sgText = (t, q) => q && q.name ? [sgOwner(q.name.toUpperCase()), 'TABLE ' + t.n + '  \u00b7  ' + t.game, true] : ['TABLE ' + t.n, t.game + (q ? '  \u00b7  ' + q.price.toLocaleString('en-US') : ''), false];
// flat plates as one piece: [{ m: matrix, w, h, i: which plate of the sheet }]
function sgGeo6(L) {
  const p = [], u = [], ix = [], v = new THREE.Vector3(), R6 = SGR; L.forEach((q, k) => { const c = q.i % R6.cols, r = Math.floor(q.i / R6.cols); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { v.set(a * q.w / 2, b * q.h / 2, 0).applyMatrix4(q.m); p.push(v.x, v.y, v.z); u.push((c + (a + 1) / 2) / R6.cols, 1 - (r + (1 - b) / 2) / R6.rows); }); ix.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g;
}
const sgSpot = i => [((i % SGR.cols) - (SGR.cols - 1) / 2) * SGR.gx, SGR.y - Math.floor(i / SGR.cols) * SGR.gy];
function signShop6(L) {
  const g = ngGroup(L), { gold, light, ivory } = mats6(), dark = nero6(), S = SG6, B = SGR, wood = M.wood, steel = new THREE.MeshStandardMaterial({ color: 0xcfd5de, metalness: 0.85, roughness: 0.25 }), T6 = sgTables(); S.g = g; S.pos = null; S.T = T6;
  P6(g, rbox6(6.1, 0.14, 3.2, 0.05), dark, 0, 0.07, -0.85); P6(g, new THREE.BoxGeometry(6.14, 0.03, 3.24), gold, 0, 0.05, -0.85);
  // the wall of plates between two brass columns
  P6(g, rbox6(5.7, 5.1, 0.2, 0.05), wood, 0, 2.95, -2.1); P6(g, new THREE.PlaneGeometry(5.4, 3.3), new THREE.MeshStandardMaterial({ color: 0x12241f, roughness: 0.9 }), 0, 3.72, -1.99); for (const y of [2.05, 5.4]) P6(g, new THREE.BoxGeometry(5.5, 0.05, 0.06), gold, 0, y, -1.97);
  for (const s of [-1, 1]) { P6(g, new THREE.CylinderGeometry(0.11, 0.13, 5.5, 24), gold, s * 2.9, 2.85, -1.95); P6(g, new THREE.SphereGeometry(0.2, 24, 16), light, s * 2.9, 5.75, -1.95); } P6(g, rbox6(5.9, 0.22, 0.5, 0.05), dark, 0, 5.6, -2.05); title6(g, 'THE SIGN SHOP', 4.2, 0, 6.15, -1.9);
  for (const x of [-1.7, 0, 1.7]) { P6(g, new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), gold, x, 5.62, -1.65, { rx: 1.1 }); P6(g, new THREE.CylinderGeometry(0.07, 0.15, 0.2, 20), gold, x, 5.7, -1.4, { rx: 0.5 }); }
  const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024; S.cv = cv; S.tex = new THREE.CanvasTexture(cv); S.tex.colorSpace = THREE.SRGBColorSpace; S.tex.anisotropy = 8; S.mat = new THREE.MeshBasicMaterial({ map: S.tex, color: 0xdedede });
  const backs = new THREE.InstancedMesh(rbox6(B.w + 0.05, B.h + 0.05, 0.05, 0.015), gold, T6.length); T6.forEach((t, i) => { const [x, y] = sgSpot(i); backs.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, y, B.z)); }); g.add(backs);
  S.wall = new THREE.Mesh(sgGeo6(T6.map((t, i) => { const [x, y] = sgSpot(i); return { m: new THREE.Matrix4().makeTranslation(x, y, B.z + 0.028), w: B.w, h: B.h, i }; })), S.mat); S.wall.userData.dyn = true; g.add(S.wall);
  S.mark = new THREE.Group(); S.mark.userData.dyn = true; g.add(S.mark); const mk = glowM('#ffe08a'); for (const [w, h, x, y] of [[B.w + 0.14, 0.035, 0, B.h / 2 + 0.05], [B.w + 0.14, 0.035, 0, -B.h / 2 - 0.05], [0.035, B.h + 0.1, -B.w / 2 - 0.05, 0], [0.035, B.h + 0.1, B.w / 2 + 0.05, 0]]) P6(S.mark, new THREE.BoxGeometry(w, h, 0.03), mk, x, y, 0);
  // the engraver: a steel bed leaning towards you, two rails, a bridge and the cutting head
  P6(g, rbox6(2.3, 1.15, 0.9, 0.08), dark, 0, 0.7, -0.85); for (const y of [0.22, 1.2]) P6(g, new THREE.BoxGeometry(2.34, 0.04, 0.94), gold, 0, y, -0.85); panels6(g, 2.1, 0.84, 0, 0.71, -0.4);
  const e = new THREE.Group(); e.position.set(B.bx, B.by, B.bz); e.rotation.x = B.tilt; g.add(e); S.e = e; P6(e, rbox6(2.1, 0.86, 0.1, 0.03), new THREE.MeshStandardMaterial({ color: 0x23262e, metalness: 0.6, roughness: 0.4 }), 0, 0, -0.1); P6(e, rbox6(0.5, 0.5, 0.5, 0.05), dark, 0, -0.1, -0.35);
  for (const s of [-1, 1]) { P6(e, new THREE.CylinderGeometry(0.028, 0.028, 2.0, 14), steel, 0, s * 0.38, 0.05, { rz: Math.PI / 2 }); for (const x of [-1, 1]) P6(e, rbox6(0.1, 0.14, 0.2, 0.02), gold, x, s * 0.38, 0.02); }
  const pc = document.createElement('canvas'); pc.width = 1200; pc.height = 400; S.pc = pc; S.pt = new THREE.CanvasTexture(pc); S.pt.colorSpace = THREE.SRGBColorSpace; S.pt.anisotropy = 8; S.bed = new THREE.Group(); S.bed.userData.dyn = true; e.add(S.bed); P6(S.bed, rbox6(B.bw + 0.06, B.bh + 0.06, 0.05, 0.015), gold, 0, 0, -0.03); P6(S.bed, new THREE.PlaneGeometry(B.bw, B.bh), new THREE.MeshBasicMaterial({ map: S.pt, color: 0xe6e6e6 }), 0, 0, 0.001);
  S.bar = new THREE.Group(); S.bar.userData.dyn = true; e.add(S.bar); P6(S.bar, rbox6(0.12, 0.92, 0.08, 0.02), steel, 0, 0, 0.16); S.head = new THREE.Group(); S.bar.add(S.head); P6(S.head, rbox6(0.2, 0.18, 0.16, 0.03), new THREE.MeshPhysicalMaterial({ color: 0xc21a2c, roughness: 0.25, clearcoat: 1 }), 0, 0, 0.2); S.bit = P6(S.head, new THREE.ConeGeometry(0.03, 0.14, 12), steel, 0, 0, 0.07, { rx: -Math.PI / 2 }); S.spark = P6(S.head, new THREE.SphereGeometry(0.035, 12, 8), glowM('#9fe8ff'), 0, 0, 0.012); S.spark.visible = false; S.bar.position.x = 0.92;
  // tools on the bench: a mallet, a tin of polish, a jar of blanks
  P6(g, new THREE.CylinderGeometry(0.09, 0.09, 0.14, 24), gold, -0.98, 1.33, -0.62); P6(g, new THREE.CylinderGeometry(0.02, 0.02, 0.36, 10), wood, 0.95, 1.31, -0.6, { rz: Math.PI / 2, ry: 0.4 }); P6(g, new THREE.CylinderGeometry(0.06, 0.06, 0.18, 18), steel, 1.08, 1.33, -0.62, { rx: Math.PI / 2 });
  // the plates out on the tables: one piece for all of them, in the room and not in the shop
  S.own = new THREE.Mesh(new THREE.BufferGeometry(), S.mat); S.back = new THREE.InstancedMesh(rbox6(0.98, 0.35, 0.06, 0.015), gold, T6.length); S.back.count = 0; for (const o of [S.own, S.back]) { o.userData.dyn = true; o.frustumCulled = false; add(o); }
  g.userData.piece = { press(ray) { if (S.run) return false; const h = ray.intersectObject(S.wall, false)[0]; if (!h) return false; if (window.siPick) window.siPick(T6[Math.floor(h.faceIndex / 2)].n); return true; } }; g.userData.seats = [];
  for (const dx of [-1.9, 0, 1.9]) { const w = new THREE.Vector3(dx, 0, -1.3).applyMatrix4(g.userData.P); solids.push({ x: w.x, z: w.z, r: 1.15, lvl: L.lvl || 0 }); }
  S.key = ''; signShow6(S.list); sgPick6(T6[0].n); anim.push(t => sgStep6(t)); return g;
}
// d: [{ n, price, name }]. Draws the sheet of plates and hangs the named ones on their tables.
function signShow6(d) {
  const S = SG6; if (d) S.list = d; if (!S.cv) return; const key = S.list.map(q => q.n + q.price + (q.name || '')).join(); if (key === S.key && key) return; S.key = key || '-';
  const c = S.cv.getContext('2d'), W = S.cv.width / SGR.cols, H = S.cv.height / SGR.rows, hang = []; S.T.forEach((t, i) => { const q = S.list.find(q => q.n === t.n), [a, b, k] = sgText(t, q); sgPlate6(c, (i % SGR.cols) * W, Math.floor(i / SGR.cols) * H, W, H, a, b, k); const at = S.at[t.n]; if (k && at) hang.push([at, i]); }); S.tex.needsUpdate = true;
  const M0 = (at, off, turn) => new THREE.Matrix4().makeRotationY(at.ry + turn).setPosition(at.x + Math.sin(at.ry) * off, at.y, at.z + Math.cos(at.ry) * off); S.own.geometry.dispose(); S.own.geometry = sgGeo6(hang.flatMap(([at, i]) => [{ m: M0(at, 0.034, 0), w: 0.92, h: 0.3, i }, { m: M0(at, -0.034, Math.PI), w: 0.92, h: 0.3, i }]));
  hang.forEach(([at], k) => S.back.setMatrixAt(k, M0(at, 0, 0))); S.back.count = hang.length; S.back.instanceMatrix.needsUpdate = true; S.own.visible = S.back.visible = hang.length > 0; if (!S.run) sgBed6(); needs = true;
}
function sgBed6(cut) { const S = SG6, t = S.T && S.T.find(t => t.n === S.sel); if (!t) return; const c = S.pc.getContext('2d'), R6 = S.run, [a, b, k] = R6 ? sgText(t, { name: R6.name }) : sgText(t, S.list.find(q => q.n === t.n)); if (R6) sgPlate6(c, 0, 0, 1200, 400, '', '', true); sgPlateOver6(c, a, b, k, cut); S.pt.needsUpdate = true; needs = true; }
function sgPlateOver6(c, a, b, k, cut) { sgPlate6(c, 0, 0, 1200, 400, a, b, k, cut); }
function sgPick6(n) { const S = SG6; if (!S.T || S.run) return; const i = S.T.findIndex(t => t.n === n); if (i < 0) return; if (S.sel !== n) S.fly = performance.now(); S.sel = n; const [x, y] = sgSpot(i); S.from = [x, y]; S.mark.position.set(x, y, SGR.z + 0.03); sgBed6(); }
// the server took the chips: cut the name, then look at it hanging on its table
function sgEngrave6(name, done, snd) { const S = SG6; S.run = { t0: performance.now(), name, done, snd, last: 0 }; S.fly = 0; needs = true; }
function sgStep6(t) {
  const S = SG6; if (cam.position.distanceTo(S.pos || (S.pos = S.g.getWorldPosition(new THREE.Vector3()))) > 45 && !S.run) return; const now = performance.now();
  if (S.fly) { const u = Math.min(1, (now - S.fly) / 520), e = 1 - Math.pow(1 - u, 3), v = S.e.worldToLocal(S.g.localToWorld(new THREE.Vector3(S.from[0], S.from[1], SGR.z + 0.1))); S.bed.position.set(v.x * (1 - e), v.y * (1 - e) + Math.sin(u * Math.PI) * 0.1, v.z * (1 - e) + Math.sin(u * Math.PI) * 0.25); S.bed.scale.setScalar(0.8 + 0.2 * e); S.bed.rotation.x = -SGR.tilt * (1 - e); if (u >= 1) S.fly = 0; needs = true; }
  const R6 = S.run; if (R6) {
    const u = (now - R6.t0) / 3200, cut = Math.max(0, Math.min(1, (u - 0.08) / 0.8)), x = (cut - 0.5) * SGR.bw; S.bar.position.x = u < 0.08 ? 0.92 + (-SGR.bw / 2 - 0.92) * (u / 0.08) : u < 0.88 ? x : x + (0.92 - x) * Math.min(1, (u - 0.88) / 0.12); S.head.position.y = u > 0.08 && u < 0.88 ? Math.sin(now / 38) * 0.17 : 0; S.bit.rotation.y += 0.9; S.spark.visible = u > 0.08 && u < 0.88 && Math.sin(now / 17) > -0.4;
    if (now - R6.last > 60 && !R6.cut) { R6.last = now; sgBed6(cut); if (cut >= 1) R6.cut = 1; if (cut > 0 && cut < 1 && !lite) burst(S.spark.getWorldPosition(new THREE.Vector3()), 3, ['#ffe9a8', '#ffb43a', '#fff'], 1.3, 420, 5, 0.02, true, 1.2); }
    if (u >= 1) { S.run = null; S.head.position.y = 0; S.spark.visible = false; R6.done && R6.done(); } needs = true; }
  if (S.on) sgSync6();
}
// a look at the plate where it hangs, then back to the counter
function sgLook6(n) { const S = SG6, a = S.at[n]; if (!a || !S.on || cpFocusOn !== 'sign') return false; const side = 1, p = new THREE.Vector3(a.x + Math.sin(a.ry) * 2.3 * side, a.y + 0.1, a.z + Math.cos(a.ry) * 2.3 * side), l = new THREE.Vector3(a.x, a.y - 0.2, a.z); camAnim = null; S.home = [cam.position.clone(), lookNow.clone()]; cam.position.copy(p); lookNow.copy(l); cam.lookAt(l); camHeld = true; needs = true; clearTimeout(S.tm); S.tm = setTimeout(() => { if (!S.on || cpFocusOn !== 'sign' || !S.home) return; cam.position.copy(S.home[0]); lookNow.copy(S.home[1]); cam.lookAt(lookNow); S.home = null; needs = true; }, 4200); return true; }
function signDef6() { return { cells: [{ key: 'sign', x0: -0.62, x1: 0.62, z0: 0.42, z1: 0.94, cx: 0, cz: 0.8 }], y: 1.302, cap: 5, dealer: [0, 1.36, -0.5], cam: [[0, 4.05, 5.2], [0, 2.85, -1.6]], acts: cpLedge(1.36, 1.3), home: { y: 1.302, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.17 }) } }; }
function signOpen6(P, tb) { SG6.tray = desk6(P, tb, 3.0); SG6.on = true; SG6.sig = ''; }
function signClose6() { SG6.on = false; SG6.tray = null; SG6.home = null; clearTimeout(SG6.tm); }
function sgSync6() {
  const N = window.NG_SIGN && window.NG_SIGN(), T = SG6.tray; if (!N || !T) return; const sig = JSON.stringify(N); if (sig === SG6.sig) return; SG6.sig = sig; if (N.sel !== SG6.sel) sgPick6(N.sel);
  const c = T.c.getContext('2d'), W = T.c.width, H = T.c.height; c.fillStyle = '#12241f'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(W / 2 - 260, 50, 520, 220); c.strokeRect(W / 2 - 260, 50, 520, 220);
  c.fillStyle = '#ffe7b0'; c.font = '700 40px Cinzel, Georgia'; c.fillText('TABLE ' + N.sel, W / 2, 80); c.fillStyle = N.mine ? '#5ff0a6' : '#fff'; c.font = '900 42px Inter, Arial'; c.fillText(N.mine ? 'YOURS' : N.price ? N.price.toLocaleString('en-US') : '', W / 2, 128); c.fillStyle = '#cfe3d8'; c.font = '700 26px Inter, Arial'; for (const [x, a, b] of [[210, 'TAP A PLATE', 'ON THE WALL'], [W - 210, 'IT HANGS ON', 'THE REAL TABLE']]) { c.fillText(a, x, 130); c.fillText(b, x, 166); }
  T.tex.needsUpdate = true; needs = true;
}
