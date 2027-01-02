/* ---------------- table chips you can grab: real 3D chips in front of you, dragged onto the layout ----------------
   Used by roulette (FELT 5.11). Your bank sits in front of your seat as stacks by value. Grab a chip (or tap a stack
   to pick a value, then tap a spot) and drop it on a bet: it flies over and stacks there. When the ball lands, losing
   chips get swept to the dealer, winners get paid next to the bet and everything slides back to your stacks.
   The game logic stays in casino-ui.js; this file only draws, picks and animates. */
const TB_DEN = [[10, '#1d4f9c'], [25, '#11663f'], [100, '#151515'], [500, '#6a2aa0'], [1000, '#e9bd55'], [5000, '#c0392b'], [25000, '#ff8a3d'], [100000, '#20c5c5']];
const TB = { fx: [], fed: 0, on: false, game: null, g: null, P: null, Pi: null, cells: [], stacks: [], bets: {}, betObjs: {}, drag: null, sel: 25, avail: 0, tw: [], animRef: null, hl: null, cb: null, y: 0.915, home: null, dealer: null, busy: false, acts: [], actAt: null };
const tbMat = {};
function tbFaceTex(v, col) {
  const lbl = v >= 1000 ? (v / 1000) + 'K' : String(v);
  return chipTone6(canvasTex(lite ? 128 : 256, lite ? 128 : 256, (g, w) => chipFaceDraw(g, w, col, lbl)));
}
function tbMats(v) {
  if (tbMat[v]) return tbMat[v];
  const col = v === 5 ? '#b3261e' : (TB_DEN.find(d => d[0] === v) || TB_DEN[0])[1], face = new THREE.MeshStandardMaterial({ map: tbFaceTex(v, col), roughness: 0.4 });
  return (tbMat[v] = [new THREE.MeshStandardMaterial({ map: chipSideTex(col), roughness: 0.45 }), face, face]);
}
let tbGeo = null;
const TB_H = 0.034;
function tbChip(v) { if (!tbGeo) tbGeo = new THREE.CylinderGeometry(0.105, 0.105, TB_H, 28); const m = new THREE.Mesh(tbGeo, tbMats(v)); m.castShadow = !lite; m.userData.v = v; return m; }
// split an amount into chips, biggest first (at most `max` chips; the rest is shown by the biggest ones)
function tbSplit(n, max) { const out = []; for (let i = TB_DEN.length - 1; i >= 0 && out.length < (max || 12); i--) { const v = TB_DEN[i][0]; while (n >= v && out.length < (max || 12)) { out.push(v); n -= v; } } return out; }
// a desk that travels with the camera keeps its own place in TB.g's matrix (spec.ride moves it every frame): tbW is inside the desk then, tbX is out in the room
const tbX = v => TB.ride ? v.applyMatrix4(TB.g.matrix) : v;
// table-local point -> world
function tbW(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(TB.P); }
// where the pointer hits the table top, in table-local coordinates
const tbRay = new THREE.Raycaster(), tbNdc = new THREE.Vector2();
function tbLocalAt(cx, cy, y) {
  const r = R.domElement.getBoundingClientRect(); tbNdc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  tbRay.setFromCamera(tbNdc, cam);
  const Pi = TB.ride ? TB.g.matrix.clone().invert() : TB.Pi, o = tbRay.ray.origin.clone().applyMatrix4(Pi), d = tbRay.ray.direction.clone().transformDirection(Pi);
  if (Math.abs(d.y) < 1e-4) return null; const k = ((y == null ? TB.y : y) - o.y) / d.y; if (k < 0) return null;
  return o.add(d.multiplyScalar(k));
}
function tbCellAt(p) { if (!p) return null; for (const a of TB.acts) if (a.m ? tbRay.intersectObject(a.m, false).length > 0 : Math.abs(p.x - a.cx) <= a.w / 2 && Math.abs(p.z - a.cz) <= a.d / 2) return a; for (const c of TB.cells) if (p.x >= c.x0 && p.x <= c.x1 && p.z >= c.z0 && p.z <= c.z1) return c; return null; }
// ---- set up / tear down for a table ----
function tbOpen(game, cb, spec) {
  const o = spec && spec.obj ? spec.obj : picks.find(p => p.userData.kind === 'table' && p.userData.game === game); if (!o) return false;
  tbClose();
  TB.on = true; TB.game = game; TB.cb = cb || {}; TB.P = o.userData.P; TB.Pi = TB.P.clone().invert();
  TB.g = new THREE.Group(); TB.g.userData.dyn = true; scene.add(TB.g); TB.ride = (spec && spec.ride) || null; if (TB.ride) { TB.g.matrixAutoUpdate = false; if (BT6) BT6.dyn.add(TB.g); TB.ride(); }   // dyn: how far off it is gets measured from where it is now, not from where the camera was when you sat down
  if (game === 'roulette') {
    // the printed layout is a 1024x512 canvas on a 3.4 x 1.7 plane centred at x 0.85: map its boxes (src/rl.js) to table space
    const X = px => -0.85 + px / 1024 * 3.4, Z = py => -0.85 + py / 512 * 1.7;
    TB.cells = window.FELT_RL.CELLS.map(c => ({ key: c.k, x0: X(c.x), x1: X(c.x + c.w), z0: Z(c.y), z1: Z(c.y + c.h), cx: X(c.x + c.w / 2), cz: Z(c.y + c.h / 2) }));
    TB.y = 0.915; TB.home = { x: -0.2, z: 1.08, dx: 0.3 }; TB.dealer = new THREE.Vector3(-1.9, 1.0, -1.0);
  }
  TB.cap = (spec && spec.cap) || 0; TB.acts = []; TB.actSig = ''; TB.actAt = (spec && spec.acts) || null;
  if (spec && spec.cells) { TB.cells = spec.cells; TB.y = spec.y; TB.home = spec.home; TB.dealer = spec.dealer; }
  // the machine's own screen: the game you're playing is drawn on it, and you can tap it
  if (spec && spec.screen) { const q = spec.screen, cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * q.h / q.w); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(q.w, q.h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })), h = new THREE.Group(); m.position.set(q.x || 0, q.y, q.z); m.rotation.x = q.rx || 0; h.add(m); h.applyMatrix4(TB.P); m.visible = false; TB.g.add(h); TB.scr = { m, cv, tex, c: cv.getContext('2d') }; }
  // a soft glow that shows where a chip will land
  TB.hl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false }));
  TB.hl.rotation.x = -Math.PI / 2; TB.hl.visible = false; TB.hl.renderOrder = 3; TB.g.add(TB.hl);
  if (TB.animRef !== anim) { TB.animRef = anim; anim.push(tbTick); }
  TB.piece = o.userData.piece || null;
  TB.bets = {}; TB.betObjs = {};
  needs = true; return true;
}
const tbShared = new WeakSet();
function tbClose() {
  if (TB.scr) { TB.scr.tex.dispose(); TB.scr.m.material.dispose(); TB.scr = null; }
  // shapes built for this visit are given back. One that turns up at a second closing is shared, so it stays (freeing a shared one once is harmless: it loads again)
  if (TB.g) TB.g.traverse(o => { const G = o.geometry; if (!G || o.isSprite || tbShared.has(G)) return; tbShared.add(G); G.dispose(); });
  if (TB.g && TB.g.parent) TB.g.parent.remove(TB.g);
  TB.on = TB.busy = false; TB.rush = null; TB.ride = null; TB.g = null; TB.stacks = []; TB.betObjs = {}; TB.bets = {}; TB.drag = null; TB.tw = []; TB.hl = null; TB.acts = []; TB.actSig = ''; TB.co = null; TB.fed = 0; needs = true;
}
// ---- the choices, on the table: DEAL, FOLD, SPIN and so on are engraved plates beside your spot, so you never need the panel.
// list: [{ key, label, sub, gold }] in the table's own places, or with its own { x, z, w, d, bare } (bare = just a spot to tap, like a card)
const tbPlates = {};
function tbPlateMats(a) {
  const k = a.label + '|' + (a.sub || '') + '|' + !!a.gold; if (tbPlates[k]) return tbPlates[k];
  const keys = Object.keys(tbPlates); if (keys.length > 60) { const old = tbPlates[keys[0]]; old[2].map.dispose(); old[2].dispose(); delete tbPlates[keys[0]]; }
  const face = new THREE.MeshStandardMaterial({ roughness: a.gold ? 0.8 : 0.38, metalness: a.gold ? 0 : 0.25, envMapIntensity: a.gold ? 0.1 : 1, color: a.gold ? 0xc8bca0 : 0xffffff, map: canvasTex(512, 192, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); if (a.gold) { gr.addColorStop(0, '#d8bd84'); gr.addColorStop(1, '#a98645'); } else { gr.addColorStop(0, '#2b2622'); gr.addColorStop(1, '#14110f'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = a.gold ? '#6b4710' : '#d9ab4d'; g.lineWidth = 6; g.strokeRect(13, 13, w - 26, h - 26);
    g.fillStyle = a.gold ? '#0a0400' : '#f6dfa6'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + (a.sub ? 66 : 74) + 'px Cinzel, Georgia'; const ty = a.sub ? h * 0.38 : h * 0.52; if (a.gold) { g.strokeStyle = g.fillStyle; g.lineWidth = 7; g.lineJoin = 'round'; g.strokeText(a.label.toUpperCase(), w / 2, ty, w - 60); } g.fillText(a.label.toUpperCase(), w / 2, a.sub ? h * 0.38 : h * 0.52, w - 60);
    if (a.sub) { g.font = '800 46px Inter, Arial'; if (a.gold) { g.lineWidth = 3; g.strokeText(a.sub, w / 2, h * 0.75, w - 60); } g.fillText(a.sub, w / 2, h * 0.75, w - 60); }
  }) });
  const side = M.gold || M.metal; return (tbPlates[k] = [side, side, face, side, side, side]);
}
function tbActs(list) {
  if (!TB.on) return; list = TB.actAt ? (list || []) : []; const sig = JSON.stringify(list); if (sig === TB.actSig) return; TB.actSig = sig;
  for (const a of TB.acts) if (a.m) TB.g.remove(a.m);
  const n = list.filter(a => !a.bare).length; let i = 0;
  TB.acts = list.map(a => {
    const p = a.bare ? a : TB.actAt(i++, n, a), w = a.w || p.w || 0.54, d = a.d || p.d || 0.2, y = p.y != null ? p.y : TB.y, r = { act: true, gold: !!a.gold, key: a.key, cx: p.x, cz: p.z, x0: p.x - w / 2, x1: p.x + w / 2, z0: p.z - d / 2, z1: p.z + d / 2, w, d };
    if (!a.bare) { const m = new THREE.Mesh(tbShapes().plate, tbPlateMats(a)); m.scale.set(w, 0.03, d); m.position.copy(tbW(p.x, y + 0.016, p.z)); m.quaternion.setFromRotationMatrix(TB.P); if (p.ry) m.rotateY(p.ry); if (p.rx) m.rotateX(p.rx); m.castShadow = !lite; TB.g.add(m); r.m = m; }
    return r; });
  needs = true;
}
// ---- your chips in front of you ----
// shared shapes: a stack is redrawn many times a hand, and a shape made on the spot would stay in graphics memory for good
let tbKit = null;
function tbShapes() { return tbKit || (tbKit = { hit: new THREE.CylinderGeometry(0.15, 0.15, 1, 10), hidden: new THREE.MeshBasicMaterial({ visible: false }), ring: new THREE.RingGeometry(0.125, 0.15, 32), glow: new THREE.MeshBasicMaterial({ color: 0xffd76e, toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false }), plate: new THREE.BoxGeometry(1, 1, 1) }); }
const tbJit = (i, k, j) => { const v = Math.sin(i * 12.99 + k * 78.23 + j * 37.7) * 43758.5; return v - Math.floor(v); };   // the same small untidiness every time, so a redraw never makes the chips twitch
function tbStacks(avail) {
  if (!TB.on) return; TB.avail = Math.max(0, avail | 0);
  for (const s of TB.stacks) TB.g.remove(s.grp); TB.stacks = [];
  const dens = TB_DEN.filter(d => d[0] <= TB.avail).slice(-6), H = TB.home;
  if (dens.length && !dens.some(d => d[0] === TB.sel)) TB.sel = dens[Math.min(1, dens.length - 1)][0];
  dens.forEach((d, i) => {
    const v = d[0], n = Math.max(1, Math.min(TB.cap || (TB.game === "roulette" || TB.game === "craps" ? 4 : 14), Math.floor(TB.avail / v))), grp = new THREE.Group(), hp = H.at ? H.at(i, dens.length) : { x: H.x + i * H.dx, z: H.z }, x = hp.x;
    grp.position.copy(tbW(hp.x, H.y != null ? H.y : TB.y, hp.z)); grp.quaternion.setFromRotationMatrix(TB.P);
    for (let k = 0; k < n; k++) { const c = tbChip(v); c.position.set((tbJit(v, k, 0) - 0.5) * 0.008, TB_H / 2 + k * TB_H, (tbJit(v, k, 1) - 0.5) * 0.008); c.rotation.y = tbJit(v, k, 2) * 6; grp.add(c); }
    // an invisible, easy-to-grab handle around the stack
    const hit = new THREE.Mesh(tbShapes().hit, tbShapes().hidden); hit.scale.y = Math.max(0.15, n * TB_H + 0.05); hit.position.y = n * TB_H / 2; hit.userData.stack = v; grp.add(hit);
    // the picked value glows underneath
    if (v === TB.sel) { const ring = new THREE.Mesh(tbShapes().ring, tbShapes().glow); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.003; grp.add(ring); }
    TB.g.add(grp); TB.stacks.push({ v, grp, hit, x, n });
  });
  needs = true;
}
// ---- bets on the layout ----
function tbBetPos(key, k) { const c = TB.cells.find(q => q.key === key); return c ? tbW(c.cx + (k % 2 ? 0.006 : -0.004), TB.y + TB_H / 2 + k * TB_H, c.cz + (k % 3 ? 0.004 : -0.005)) : null; }
function tbSetBets(bets) {
  if (!TB.on) return; TB.bets = Object.assign({}, bets || {});
  for (const k in TB.betObjs) for (const m of TB.betObjs[k]) TB.g.remove(m);
  TB.betObjs = {};
  for (const k in TB.bets) { if (!TB.bets[k]) continue; TB.betObjs[k] = tbSplit(TB.bets[k], 10).map((v, i) => { const m = tbChip(v); m.position.copy(tbBetPos(k, i)); m.rotation.y = tbJit(v, i, 3) * 6; m.userData.bet = k; TB.g.add(m); return m; }); }
  needs = true;
}
// ---- tweens ----
function tbFly(m, to, ms, arc, done) { TB.tw.push({ m, from: m.position.clone(), to: to.clone(), t0: performance.now(), ms, arc: arc == null ? 0.35 : arc, done }); needs = true; }
function tbTick(t) {
  if (!TB.on && !TB.tw.length && !TB.fx.length) return;
  if (TB.fx.length) tbFxStep(t);
  if (TB.co) { const C = TB.co, b = Math.sin(t / 260); C.arrow.position.set(C.x, C.y + b * 0.035, C.z); C.arrow.rotation.y = t / 700; C.glow.material.opacity = 0.24 + 0.14 * b; needs = true; }
  if (TB.tw.length) needs = true;
  for (let i = TB.tw.length - 1; i >= 0; i--) {
    const w = TB.tw[i], u = Math.min(1, (t - w.t0) / w.ms), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    w.m.position.lerpVectors(w.from, w.to, e); w.m.position.y += Math.sin(u * Math.PI) * w.arc; w.m.rotation.z = Math.sin(u * Math.PI) * 0.6;
    if (u >= 1) { w.m.rotation.z = 0; TB.tw.splice(i, 1); if (w.done) w.done(); }
  }
}
// ---- pointer: grab, drag, drop (returns true when the table took the event) ----
function tbHitStack(cx, cy) {
  const r = R.domElement.getBoundingClientRect(); tbNdc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); tbRay.setFromCamera(tbNdc, cam);
  const hits = tbRay.intersectObjects(TB.stacks.map(s => s.hit), false); if (!hits.length) return null; const v = hits[0].object.userData.stack, s = TB.stacks.find(q => q.v === v);
  // the boxes around the stacks are roomy, for fingers: where one reaches over a plate, the plate wins unless you are on the chips themselves
  const c = TB.acts.length ? tbCellAt(tbLocalAt(cx, cy)) : null; if (c && c.act && !tbRay.intersectObjects(s.grp.children.filter(m => m !== s.hit), true).length) return null; return v;
}
// the machine screen: where on it (in its own pixels) the pointer is, if that spot does something
function tbScreenAt(cx, cy) {
  if (!TB.scr || !TB.scr.m.visible || !TB.cb.onScreen) return null;
  const r = R.domElement.getBoundingClientRect(); tbNdc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); tbRay.setFromCamera(tbNdc, cam);
  const h = tbRay.intersectObject(TB.scr.m, false)[0]; if (!h) return null;
  const x = h.uv.x * TB.scr.cv.width, y = (1 - h.uv.y) * TB.scr.cv.height; return TB.cb.onScreen(x, y, true) ? [x, y] : null;
}
// a real piece (src/pieces6.js): what the pointer is on, as the panel button it presses
function tbRayAt(cx, cy) { const r = R.domElement.getBoundingClientRect(); tbNdc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); tbRay.setFromCamera(tbNdc, cam); return tbRay; }
function tbPieceAt(cx, cy) { const P = TB.piece; if (!P || !P.hit || !TB.cb.onTap) return null; const p = tbLocalAt(cx, cy), s = P.hit(tbRayAt(cx, cy), p); return s && TB.cb.onTap(s, true) ? s : null; }
function tbScreen(draw) { const S = TB.scr; if (!TB.on || !S) return false; S.c.setTransform(1, 0, 0, 1, 0, 0); draw(S.c, S.cv.width, S.cv.height); S.tex.needsUpdate = true; S.m.visible = true; needs = true; return true; }
function tbDown(e) {
  if (TB.on && TB.busy && TB.rush && !(e.button > 0)) { TB.rush(true); return true; }
  if (!TB.on || TB.busy || e.button > 0) return false;
  const v = tbHitStack(e.clientX, e.clientY);
  if (v) { TB.sel = v; const m = tbChip(v), s = TB.stacks.find(q => q.v === v); m.position.copy(s.grp.position).add(new THREE.Vector3(0, s.n * TB_H + 0.02, 0)); TB.g.add(m); TB.drag = { m, v, x: e.clientX, y: e.clientY, moved: 0, from: m.position.clone() }; R.domElement.style.cursor = 'grabbing'; if (TB.cb.sound) TB.cb.sound('chip'); needs = true; return true; }
  const sp = tbScreenAt(e.clientX, e.clientY); if (sp) { TB.drag = { scr: sp, x: e.clientX, y: e.clientY, moved: 0 }; return true; }
  const tp = tbPieceAt(e.clientX, e.clientY); if (tp) { TB.drag = { tap6: tp, x: e.clientX, y: e.clientY, moved: 0 }; return true; }
  // a chip already on a bet: pick it back up
  const p = tbLocalAt(e.clientX, e.clientY), c = tbCellAt(p);
  if (c && c.act) { TB.drag = { act: c.key, x: e.clientX, y: e.clientY, moved: 0 }; return true; }
  if (TB.piece && TB.piece.press && TB.piece.press(tbRayAt(e.clientX, e.clientY), tbLocalAt(e.clientX, e.clientY))) { TB.drag = { rub: 1, x: e.clientX, y: e.clientY, moved: 0 }; return true; }
  if (c && TB.bets[c.key]) { TB.drag = { take: c.key, x: e.clientX, y: e.clientY, moved: 0 }; return true; }
  if (c) { TB.drag = { tap: c.key, x: e.clientX, y: e.clientY, moved: 0 }; return true; }
  return false;
}
function tbMove(e) {
  if (!TB.on) return false;
  if (!TB.drag) { // hover: show where a chip would go, and a grab hand over your stacks
    if (e.target !== R.domElement || e.pointerType === 'touch') return false;
    let hv; if (TB.piece && TB.piece.hover && (hv = TB.piece.hover(tbRayAt(e.clientX, e.clientY)))) { R.domElement.style.cursor = typeof hv === 'string' ? hv : 'none'; return true; }   // air hockey: the mallet is your cursor
    const v = tbHitStack(e.clientX, e.clientY), sp = !v && (tbScreenAt(e.clientX, e.clientY) || tbPieceAt(e.clientX, e.clientY)), c = v || sp ? null : tbCellAt(tbLocalAt(e.clientX, e.clientY));
    if (down) return false;   // a drag that started off the chips turns the view (seated look-around)
    R.domElement.style.cursor = v ? 'grab' : c || sp ? 'pointer' : 'default'; tbGlow(c); return true;
  }
  const d = TB.drag; d.moved = Math.max(d.moved, Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y));
  if (d.rub && TB.piece && TB.piece.rub) TB.piece.rub(tbRayAt(e.clientX, e.clientY), tbLocalAt(e.clientX, e.clientY));
  if (d.take && d.moved > 8 && !d.m) { const k = d.take, list = TB.betObjs[k] || [], top = list.pop(); if (top) { d.m = top; d.v = top.userData.v; d.from = null; tbBet(k, -d.v); } }
  if (d.m) { const p = tbLocalAt(e.clientX, e.clientY, TB.y + 0.16); if (p) d.m.position.copy(tbW(p.x, TB.y + 0.16, p.z)); tbGlow(tbCellAt(tbLocalAt(e.clientX, e.clientY))); needs = true; }
  return true;
}
// a chip landed after the round already started paying out: leave the payout alone
function tbRedraw() { if (TB.on && !TB.busy) tbSetBets(TB.bets); }
function tbUp(e) {
  if (!TB.on || !TB.drag) return false;
  const d = TB.drag; TB.drag = null; R.domElement.style.cursor = 'default'; tbGlow(null);
  const c = tbCellAt(tbLocalAt(e.clientX, e.clientY));
  if (d.rub) { if (TB.piece && TB.piece.drop) TB.piece.drop(); return true; }
  if (d.tap6) { if (d.moved < 12) TB.cb.onTap(d.tap6, false); return true; }
  if (d.scr) { if (d.moved < 12) TB.cb.onScreen(d.scr[0], d.scr[1], false); return true; }
  if (d.act) { if (c && c.act && c.key === d.act && TB.cb.onAct) TB.cb.onAct(d.act); return true; }
  if (d.tap && d.moved < 8) { if (tbBet(d.tap, TB.sel)) { const m = tbChip(TB.sel), s = TB.stacks.find(q => q.v === TB.sel); m.position.copy(s ? s.grp.position : tbW(0, TB.y, 1)); TB.g.add(m); tbFly(m, tbBetPos(d.tap, (TB.betObjs[d.tap] || []).length), 420, 0.3, () => { TB.g.remove(m); tbRedraw(); }); } return true; }
  if (d.take && d.moved < 8) { // a tap on a bet adds another chip of the picked value
    if (tbBet(d.take, TB.sel)) { const m = tbChip(TB.sel), s = TB.stacks.find(q => q.v === TB.sel); m.position.copy(s ? s.grp.position : tbW(0, TB.y, 1)); TB.g.add(m); tbFly(m, tbBetPos(d.take, (TB.betObjs[d.take] || []).length), 420, 0.3, () => { TB.g.remove(m); tbRedraw(); }); }
    return true; }
  if (!d.m) return true;
  if (!d.take && d.moved < 8) { // a tap on a stack just picks that value
    const s0 = TB.stacks.find(q => q.v === d.v), to = s0 ? s0.grp.position.clone().add(new THREE.Vector3(0, s0.n * TB_H, 0)) : d.m.position;
    tbFly(d.m, to, 160, 0.02, () => { TB.g && TB.g.remove(d.m); tbStacks(TB.avail); }); return true; }
  if (c && !c.act && tbBet(c.key, d.v)) { tbFly(d.m, tbBetPos(c.key, (TB.betObjs[c.key] || []).length), 220, 0.05, () => { TB.g.remove(d.m); tbRedraw(); }); if (TB.cb.sound) TB.cb.sound('chip'); }
  else { const s = TB.stacks.find(q => q.v === d.v), to = s ? s.grp.position.clone().add(new THREE.Vector3(0, s.n * TB_H, 0)) : d.m.position; tbFly(d.m, to, 320, 0.15, () => { TB.g.remove(d.m); tbRedraw(); }); }
  return true;
}
function tbBet(key, v) {
  if (!TB.cb.onBet || !TB.cb.onBet(key, v)) return false;
  TB.bets[key] = (TB.bets[key] || 0) + v; if (TB.bets[key] <= 0) delete TB.bets[key];
  return true;
}
function tbGlow(c) { if (!TB.hl) return; if (!c) { if (TB.hl.visible) { TB.hl.visible = false; needs = true; } return; } TB.hl.visible = true; TB.hl.position.copy(tbW(c.cx, TB.y + 0.004, c.cz)); TB.hl.scale.set(c.x1 - c.x0, c.z1 - c.z0, 1); TB.hl.quaternion.setFromRotationMatrix(TB.P).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))); needs = true; }
// ---- the result: sweep the losers, pay the winners, everything comes home ----
function tbResolve(pay, ms, only) {
  // only: leave bets that aren't named in pay where they are (craps bets that ride)
  // pay: { key: amount returned (stake + winnings), 0 for a losing bet }
  return new Promise(res => {
    if (!TB.on) return res(); TB.busy = true; const D = tbW(TB.dealer.x, TB.dealer.y, TB.dealer.z), hm = TB.home.at ? TB.home.at(2, 6) : { x: TB.home.x + 1, z: TB.home.z }, home = tbW(hm.x, (TB.home.y != null ? TB.home.y : TB.y) + 0.05, hm.z);
    let wait = 0, net = 0, stake = 0, wx = 0, wz = 0, wn = 0; const g = TB.g;
    // a tap on the table while the chips are still moving: straight on to the next round
    const end = rush => { if (TB.g !== g || TB.rush !== end) return res(); TB.rush = null; for (const k in TB.betObjs) if (!only || k in pay) { if (rush === true) TB.betObjs[k].forEach(m => g.remove(m)); delete TB.betObjs[k]; delete TB.bets[k]; } TB.busy = false; needs = true; res(); }; TB.rush = end;
    for (const k in pay) { const b = TB.bets[k] || 0; net += (pay[k] || 0) - b; stake += b; if (pay[k] > b) { const c = TB.cells.find(q => q.key === k); if (c) { wx += c.cx; wz += c.cz; wn++; } } }
    if (wn) setTimeout(() => tbWin(net, stake, wx / wn, wz / wn), 350);
    for (const k in TB.betObjs) {
      if (only && !(k in pay)) continue;
      const list = TB.betObjs[k], back = pay[k] || 0;
      if (!back) list.forEach((m, i) => setTimeout(() => tbFly(m, D.clone().add(new THREE.Vector3((Math.random() - .5) * 0.3, 0, (Math.random() - .5) * 0.3)), 650, 0.12, () => TB.g && TB.g.remove(m)), i * 30));
      else {
        // winnings fly in from the dealer and stack beside the bet, then the whole lot slides home
        const won = tbSplit(back - (TB.bets[k] || 0), 10), c = TB.cells.find(q => q.key === k); wait = 1150;
        won.forEach((v, i) => { const m = tbChip(v); m.position.copy(D); TB.g.add(m); list.push(m); setTimeout(() => tbFly(m, tbW(c.cx + 0.13, TB.y + TB_H / 2 + i * TB_H, c.cz), 520, 0.3), 120 + i * 60); });
      }
    }
    setTimeout(() => {
      if (TB.rush !== end) return end();
      for (const k in TB.betObjs) if (pay[k]) TB.betObjs[k].forEach((m, i) => setTimeout(() => tbFly(m, home.clone().add(new THREE.Vector3((Math.random() - .5) * 0.5, 0, 0)), 600, 0.25, () => TB.g && TB.g.remove(m)), i * 25));
      setTimeout(end, wait ? 650 : 0);
    }, wait || 750);
  });
}
// ---- machines (arcade cabinets, video poker): your bet goes into the machine, and a win pours back out of it ----
function tbFeed() {
  if (!TB.on) return; TB.fed = 0; for (const k in TB.bets) TB.fed += TB.bets[k] || 0; const g = TB.g, D = tbW(TB.dealer.x, TB.dealer.y, TB.dealer.z);
  for (const k in TB.betObjs) TB.betObjs[k].slice().reverse().forEach((m, i) => setTimeout(() => tbFly(m, D, 380, 0.16, () => g.remove(m)), i * 35));
  TB.betObjs = {}; TB.bets = {};
}
function tbPayOut(n) {
  if (!TB.on || !(n > 0)) return; const g = TB.g, D = tbW(TB.dealer.x, TB.dealer.y, TB.dealer.z); tbWin(n - (TB.fed || 0), TB.fed, TB.dealer.x, TB.dealer.z + 0.25);
  tbSplit(n, 12).forEach((v, i) => setTimeout(() => {
    if (TB.g !== g) return; const s = TB.stacks.find(q => q.v === v) || TB.stacks[TB.stacks.length - 1]; if (!s) return;
    const m = tbChip(v); m.position.copy(D); g.add(m); tbFly(m, s.grp.position.clone().add(new THREE.Vector3(0, s.n * TB_H, 0)), 560, 0.3, () => g.remove(m));
  }, i * 55));
}
// ---- what you won rises off the table in gold; a win of five times the bet or more also throws gold dust ----
function tbWin(net, stake, x, z) {
  if (!TB.on || !(net > 0)) return; const big = net >= Math.max(100, (stake || net) * 5), txt = '+' + Math.round(net).toLocaleString('en-US');
  const p = tbW(x, TB.y + 0.3, z); if (performance.now() - (TB.said || -1e9) > 2500) tbText(txt, p, big ? 1.35 : 1);
  tbX(p); if (big && typeof burst === 'function') burst(p.clone(), lite ? 26 : 60, ['#ffe9a8', '#ffc94d', '#fff6d8', '#e59a26'], 1.9, 1500, 3.2, 0.05, true, p.y - 0.32);
  if (big && typeof crowd5Cheer === 'function') crowd5Cheer(p.x, p.z, 9, false);   // guests nearby turn round and clap
}
// the game says what the round came to (winPop in games-ui.js): the same gold letters, big, in the middle of the table. hush: the text comes in a moment
function tbSay(txt, hush) {
  if (!TB.on) return false; TB.said = performance.now(); if (hush) return true; TB.fx.forEach(f => { f.t0 = -1e9; });
  if (TB.ride) { tbText(txt, tbW(0, TB.y + 0.5, 0.3), 0.95); return true; }
  const n = TB.cells.length || 1, cx = TB.cells.reduce((q, c) => q + c.cx, 0) / n, cz = TB.cells.reduce((q, c) => q + c.cz, 0) / n, p = new THREE.Vector3();
  for (let u = 0; u <= 1; u += 0.2) { p.copy(tbW(TB.dealer.x + (cx - TB.dealer.x) * u, TB.y + 0.25, TB.dealer.z + 0.3 + (cz - TB.dealer.z - 0.3) * u)); if (p.clone().project(cam).y < 0.12) break; }   // low enough to clear the lesson bar at the top
  const d = p.clone().sub(cam.position).dot(cam.getWorldDirection(new THREE.Vector3())), vh = 2 * Math.max(0.5, d) * Math.tan(cam.fov * Math.PI / 360) / (cam.zoom || 1), vw = vh * cam.aspect;
  tbText(txt, p, Math.min(vh * 0.2 / 0.35, vw * 0.62 / 1.12)); return true;
}
function tbText(txt, p, k) {
  const tex = canvasTex(512, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 104px Cinzel, Georgia'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#2a1703'; g.strokeText(txt, w / 2, h / 2, w - 40); const gr = g.createLinearGradient(0, 30, 0, 130); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(0.5, '#ffd05e'); gr.addColorStop(1, '#e09a28'); g.fillStyle = gr; g.fillText(txt, w / 2, h / 2, w - 40); });
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 20; m.position.copy(p); TB.g.add(m);
  TB.fx.push({ m, y: p.y, t0: performance.now(), k }); needs = true;
}
function tbFxStep(t) {
  for (let i = TB.fx.length - 1; i >= 0; i--) {
    const f = TB.fx[i], u = (t - f.t0) / 1900, a = Math.min(1, u * 7), pop = (a < 1 ? 0.4 + 0.75 * a : 1.15 - 0.15 * Math.min(1, (u - 1 / 7) * 8)) * f.k; needs = true;
    f.m.scale.set(1.12 * pop, 0.35 * pop, 1); f.m.position.y = f.y + 0.42 * (1 - Math.pow(1 - Math.min(1, u), 3)); f.m.material.opacity = u < 0.7 ? 1 : Math.max(0, 1 - (u - 0.7) / 0.3);
    if (u >= 1) { if (f.m.parent) f.m.parent.remove(f.m); f.m.material.map.dispose(); f.m.material.dispose(); TB.fx.splice(i, 1); }
  }
}
// ---- the coach (src/coach-ui.js): a gold arrow over one bet box or one plate, and a pulsing light under it. null puts it away ----
function tbCoach(key) {
  if (!TB.on) return false; const c = key && (TB.acts.find(q => q.key === key) || TB.cells.find(q => q.key === key));
  if (!c) { if (TB.co) { TB.g.remove(TB.co.g); TB.co = null; needs = true; } return false; }
  if (TB.co && TB.co.key === key && TB.co.g.parent === TB.g) return true;
  if (TB.co) TB.g.remove(TB.co.g);
  const g = new THREE.Group(), arrow = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.15, 24), new THREE.MeshBasicMaterial({ color: 0xffd063, toneMapped: false })), w = c.x1 - c.x0, d = c.z1 - c.z0;
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.05, d + 0.05), new THREE.MeshBasicMaterial({ color: 0xffd063, transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false })), y = (c.m ? TB.g.worldToLocal(c.m.getWorldPosition(new THREE.Vector3())).applyMatrix4(TB.Pi).y + 0.02 : TB.y + 0.006);
  arrow.rotation.x = Math.PI; arrow.renderOrder = 5; glow.rotation.x = -Math.PI / 2; glow.position.set(c.cx, y, c.cz); glow.renderOrder = 3; g.add(arrow); if (!c.act) g.add(glow); g.applyMatrix4(TB.P); TB.g.add(g);
  TB.co = { key, g, arrow, glow, x: c.cx, y: y + 0.2, z: c.cz }; needs = true; return true;
}
const tbApi = { acts: tbActs, coach: tbCoach, get coached() { return TB.co ? TB.co.key : null; }, get cellKeys() { return TB.cells.map(c => c.key); }, get goKey() { const a = TB.acts.find(q => q.gold) || TB.acts[0]; return a ? a.key : null; }, screen: tbScreen, get hasScreen() { return !!TB.scr; },
  // where a spot in the table's own space is on the screen (for the tests)
  screenAt(x, y, z) { const p = new THREE.Vector3(x, y, z).applyMatrix4(TB.P), r = R.domElement.getBoundingClientRect(); tbX(p).project(cam); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; },
  screenPt(x, y) { const S = TB.scr; if (!S) return null; const p = S.m.localToWorld(new THREE.Vector3((x / S.cv.width - 0.5) * S.m.geometry.parameters.width, (0.5 - y / S.cv.height) * S.m.geometry.parameters.height, 0)).project(cam), r = R.domElement.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; },
  get actList() { return TB.acts.map(a => a.key); }, feed: tbFeed, pay: tbPayOut, say: tbSay, open: tbOpen, close: tbClose, stacks: tbStacks, bets: tbSetBets, resolve: tbResolve, get on() { return TB.on; }, get busy() { return !!TB.busy; }, get game() { return TB.game; }, get info() { const n = {}; for (const k in TB.betObjs) n[k] = TB.betObjs[k].length; return { bets: TB.bets, objs: n, stacks: TB.stacks.length }; }, get sel() { return TB.sel; }, set sel(v) { TB.sel = v; tbStacks(TB.avail); },
  // test hook: drop a chip of value v on a cell without a mouse
  press(key) { if (!TB.on || !TB.acts.some(a => a.key === key) || !TB.cb.onAct) return false; TB.cb.onAct(key); return true; },   // the play test presses a plate
  place(key, v) { if (!TB.on) return false; return tbBet(key, v || TB.sel) && (tbSetBets(TB.bets), true); },
  screenOf(key) { const c = TB.cells.find(q => q.key === key) || TB.acts.find(q => q.key === key); if (!c) return null; const p = tbX(tbW(c.cx, TB.y, c.cz)).project(cam), r = R.domElement.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; },
  stackScreen(v) { const s = TB.stacks.find(q => q.v === v); if (!s) return null; const p = tbX(s.grp.position.clone().add(new THREE.Vector3(0, s.n * TB_H, 0))).project(cam), r = R.domElement.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; } };

// Grab chips through anything drawn over the table (the seated card overlay covers the canvas), but never steal
// a press on real controls. Runs before the page's own handlers; a handled event is marked so the camera ignores it.
const TB_SKIP = 'button, input, select, textarea, a, label, [data-a], [data-c], [data-cz], [data-chip], #dock, .modal .box, #czSheet, #fbPanel, .chipgrab';
function tbOverControl(e) { const t = e.target; return !!(t && t.closest && t.closest(TB_SKIP)); }
addEventListener('pointerdown', e => { if (!TB.on || !R || (typeof locked === 'function' && locked()) || tbOverControl(e)) return; if (tbDown(e)) { e.__tb = true; e.preventDefault(); } }, true);
addEventListener('pointermove', e => { if (!TB.on || !R) return; if (TB.drag) { tbMove(e); e.__tb = true; return; } if (!tbOverControl(e) && tbMove(e)) e.__tb = true; }, true);
addEventListener('pointerup', e => { if (!TB.on || !R || !TB.drag) return; tbUp(e); e.__tb = true; }, true);
