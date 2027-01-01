/* ---------------- people: arms, legs and body language for every character ----------------
   Players, guests, dealers and bartenders share one simple rig: the bean (head + body, with all its hats and faces)
   rides on two legs, with two arms at its sides. A pose is a short list of joint angles, so the same poses drive the
   full avatars (real meshes) and the big floor crowd (instanced meshes), and blending between two poses is a lerp. */
const RIG = { up: 0.86, legH: 0.5, hipY: 0.16, hipX: 0.16, thigh: 0.3, shin: 0.28, legR: 0.095, shY: 0.6, shX: 0.43, upper: 0.24, fore: 0.22, armR: 0.076, handR: 0.085 };
// pose slots: 0 body height, 1 body tilt, 2 hips forward, 3/4 left hip/knee, 5/6 right hip/knee, 7/8 left shoulder/elbow, 9/10 right shoulder/elbow, 11/12 left/right arm out
const PN = 13;
const PANTS = ['#26324a', '#1d1e23', '#3d3126', '#bfa77c', '#34443a', '#545a66', '#2b2b45', '#6b2e2e'];
const SHOES = ['#121212', '#3a2416', '#eeeeee', '#121212', '#5b3a22', '#20232b'];
function hashStr(s) { let h = 7; for (const ch of String(s || 'x')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
// a rhythm per person: an event window that comes round every `every` seconds and lasts `len` seconds
const win = (t, ph, every, len) => { const c = ((t * 0.001 + ph * 17.3) % every + every) % every; return c < len ? c / len : -1; };
function poseOf(kind, t, ph, o, spd) {
  o = o || new Float32Array(PN);
  const br = Math.sin(t * 0.0021 + ph) * 0.03;   // breathing
  // standing defaults
  o[0] = RIG.legH; o[1] = 0; o[2] = 0; o[3] = o[5] = 0; o[4] = o[6] = 0.04; o[7] = o[9] = 0.06 + br; o[8] = o[10] = -0.18; o[11] = o[12] = 0.13;
  const sit = () => { o[0] = 0.04; o[1] = -0.06; o[2] = 0.2; o[3] = -1.5 + br * 0.3; o[5] = -1.46; o[4] = 1.38 + Math.sin(t * 0.003 + ph) * 0.12; o[6] = 1.3 + Math.sin(t * 0.0026 + ph * 2) * 0.12; };
  if (kind === 'walk') {
    // t is the stride phase in radians (advanced by distance travelled, so feet don't slide); spd 0 = stroll, 1 = run
    const r = Math.max(0, Math.min(1, spd || 0)), w = t, s = Math.sin(w), c = Math.cos(w), A = 0.42 + 0.5 * r;
    // the body dips as each foot takes the weight and rises over it; leans into the run
    o[0] = RIG.legH - 0.03 - 0.05 * r + Math.abs(c) * (0.035 + 0.07 * r); o[1] = 0.05 + 0.2 * r;
    // hips swing; the knee folds while that leg swings forward and straightens as the foot plants
    o[3] = A * s; o[5] = -A * s;
    o[4] = 0.08 + Math.max(0, c) * (0.75 + 0.9 * r) + 0.1 * r; o[6] = 0.08 + Math.max(0, -c) * (0.75 + 0.9 * r) + 0.1 * r;
    // arms swing opposite the legs, elbows bend more when running
    o[7] = -(0.38 + 0.45 * r) * s - 0.1 * r; o[9] = (0.38 + 0.45 * r) * s - 0.1 * r; o[8] = o[10] = -0.3 - 0.9 * r; o[11] = o[12] = 0.1 + 0.04 * Math.abs(s);
  } else if (kind === 'look') {   // hands behind the back, taking it all in
    o[7] = o[9] = 0.42; o[8] = o[10] = -0.95; o[11] = o[12] = -0.12; o[1] = -0.03;
  } else if (kind === 'lean') {   // forearms on a rail
    o[1] = 0.1; o[7] = o[9] = -1.15 + br; o[8] = o[10] = -0.75; o[11] = o[12] = 0.12;
  } else if (kind === 'rail') {   // standing at roulette or craps: hands on the rail, reaching in to bet, now and then a throw
    o[1] = 0.08; o[7] = o[9] = -0.85; o[8] = o[10] = -0.55; o[11] = o[12] = 0.1;
    const bet = win(t, ph, 9, 1.4), thr = win(t, ph + 0.4, 23, 1.1), cheer = win(t, ph + 0.7, 31, 1.6);
    if (bet >= 0) { const k = Math.sin(bet * Math.PI); o[9] = -0.85 - 0.75 * k; o[10] = -0.55 + 0.5 * k; o[1] = 0.08 + 0.12 * k; }
    else if (thr >= 0) { o[9] = thr < 0.45 ? 0.2 + thr * 1.2 : 0.74 - (thr - 0.45) / 0.55 * 2.4; o[10] = -0.3; }
    else if (cheer >= 0) { const k = Math.sin(cheer * Math.PI); o[7] = o[9] = -0.85 - 2.0 * k; o[8] = o[10] = -0.55 * (1 - k); o[11] = o[12] = 0.1 + 0.3 * k + Math.sin(t * 0.03) * 0.1 * k; }
  } else if (kind === 'cards') {   // seated at a card table: hands at the felt, peeking at cards, pushing chips
    sit(); o[1] = 0.1; o[7] = o[9] = -1.1; o[8] = o[10] = -0.6; o[11] = o[12] = 0.08;
    const peek = win(t, ph, 13, 1.6), bet = win(t, ph + 0.3, 11, 1.3), think = win(t, ph + 0.6, 19, 3.5);
    if (peek >= 0) { const k = Math.sin(peek * Math.PI); o[7] = o[9] = -1.1 - 0.25 * k; o[8] = o[10] = -0.6 - 0.9 * k; o[1] = 0.1 + 0.1 * k; }
    else if (bet >= 0) { const k = Math.sin(bet * Math.PI); o[9] = -1.1 - 0.4 * k; o[10] = -0.6 + 0.55 * k; o[1] = 0.1 + 0.12 * k; }
    else if (think >= 0) { o[9] = -0.55; o[10] = -2.2; o[12] = 0.25; o[1] = 0.04; }   // chin in hand
  } else if (kind === 'slot') {   // on a stool at a machine: tapping spin, now and then a win
    sit(); o[1] = 0.06; o[7] = -0.55; o[8] = -0.95; o[11] = 0.1;
    o[9] = -1.25; o[10] = -0.5 - Math.max(0, Math.sin(t * 0.009 + ph * 5)) * 0.35; o[12] = 0.05;
    const yay = win(t, ph, 37, 2.2);
    if (yay >= 0) { const k = Math.min(1, Math.sin(yay * Math.PI) * 1.6); o[7] = o[9] = -0.6 - 2.3 * k; o[8] = o[10] = -0.4 * (1 - k); o[11] = o[12] = 0.15 + 0.25 * k + Math.sin(t * 0.035) * 0.12 * k; o[1] = -0.1 * k; }
  } else if (kind === 'bar') {   // on a bar stool: one arm on the bar, sipping now and then
    sit(); o[7] = -0.95; o[8] = -0.7; o[9] = -0.95; o[10] = -0.75; o[11] = o[12] = 0.1;
    const sip = win(t, ph, 8, 1.8);
    if (sip >= 0) { const k = Math.sin(sip * Math.PI); o[9] = -0.95 + 0.35 * k; o[10] = -0.75 - 1.45 * k; o[12] = 0.1 + 0.15 * k; }
  } else if (kind === 'drive') { sit(); o[0] = 0.24; o[1] = -0.12; o[4] = o[6] = 0.5; o[7] = o[9] = -1.15; o[8] = o[10] = -0.35; o[11] = o[12] = -0.1;   // behind the wheel of a car (src/cars6.js)
  } else if (kind === 'sit') { sit(); o[7] = o[9] = -0.5; o[8] = o[10] = -0.9; o[11] = o[12] = 0.1; }
  else if (kind === 'deal') {   // dealers and bartenders: hands busy over the table
    o[1] = 0.06; o[7] = o[9] = -0.8; o[8] = o[10] = -0.7; o[11] = o[12] = 0.1;
    const d = win(t, ph, 5, 1.2); if (d >= 0) { const k = Math.sin(d * Math.PI); o[9] = -0.8 - 0.5 * k; o[10] = -0.7 + 0.5 * k; o[12] = 0.1 - 0.3 * k; }
    const fl = win(t, ph + 0.5, 17, 2.4); if (fl >= 0) { const k = Math.sin(fl * Math.PI); o[7] = -1.05 - 0.4 * k; o[8] = -0.9; o[11] = 0.1 + 0.2 * k; o[9] = -1.0; o[10] = -0.9 + Math.sin(t * 0.02) * 0.25 * k; }   // card fan and chip roll
  } else if (kind === 'dart') { o[9] = -1.5; o[10] = -2.05 + Math.sin(t * 0.012) * 0.08; o[12] = 0.02; o[1] = 0.05; o[3] = -0.12; o[5] = 0.14;   // lining up a dart (src/duel6.js)
  } else if (kind === 'dartGo') { o[9] = -1.62; o[10] = -0.08; o[12] = 0.0; o[1] = 0.12; o[3] = -0.12; o[5] = 0.2;
  } else if (kind === 'wave') { o[9] = -2.75; o[10] = -0.3 + Math.sin(t * 0.02) * 0.45; o[12] = 0.35; }
  else if (kind === 'cheer' || kind === 'cheerSit') {   // a big win nearby: arms up, bouncing
    if (kind === 'cheerSit') sit(); else o[0] = RIG.legH + Math.abs(Math.sin(t * 0.016 + ph)) * 0.08;
    o[7] = o[9] = -2.85 + Math.sin(t * 0.03 + ph) * 0.15; o[8] = o[10] = -0.25; o[11] = o[12] = 0.3 + Math.sin(t * 0.025) * 0.12; o[1] = -0.08;
  } else if (kind === 'clap' || kind === 'clapSit') {   // applause: hands meet in front
    if (kind === 'clapSit') sit(); const c = Math.abs(Math.sin(t * 0.022 + ph));
    o[7] = o[9] = -1.25; o[8] = o[10] = -0.9; o[11] = o[12] = -0.25 + c * 0.45; o[1] = 0.04;
  } else if (kind === 'slump') {   // lost the hand: shoulders down, a little head shake
    sit(); o[1] = 0.22 + Math.sin(t * 0.008 + ph) * 0.04; o[7] = o[9] = -0.4; o[8] = o[10] = -0.5; o[11] = o[12] = 0.06;
  }
  else if (kind === 'tellBluff') {   // nervous: fidgeting, tapping chips fast, glancing down
    sit(); o[1] = 0.12 + Math.sin(t * 0.013 + ph) * 0.05; o[7] = -1.05; o[8] = -0.75; o[11] = 0.05;
    o[9] = -1.15; o[10] = -0.55 - Math.abs(Math.sin(t * 0.028)) * 0.4; o[12] = 0.06; o[4] = 1.38 + Math.sin(t * 0.05) * 0.18;   // knee bouncing
  } else if (kind === 'tellStrong') {   // too pleased: sitting up tall, hands guarding the chips, a little bounce
    sit(); o[0] += Math.abs(Math.sin(t * 0.009 + ph)) * 0.025; o[1] = -0.1; o[7] = o[9] = -1.3; o[8] = o[10] = -0.95; o[11] = o[12] = -0.15;
  }
  else if (kind === 'hold') { o[9] = -0.35; o[10] = -1.2; }   // holding a prop out in front
  return o;
}
function poseMix(a, b, k, o) { for (let i = 0; i < PN; i++) o[i] = a[i] + (b[i] - a[i]) * k; return o; }

/* ---- full avatars: real meshes in a little hierarchy ---- */
function rigBuild(root, g, bodyM, look, opt) {
  const h = hashStr(opt.seed || JSON.stringify(look || {})), tux = look && look.body === 'b_tux';
  const it = (look && SHOP.BY[look.body]) || {}, robot = it.metal || it.glow;
  const cc = look && look.cc, CCs = typeof SHOP !== 'undefined' && SHOP.CC;
  const pc = tux ? '#141418' : cc && cc.p != null && CCs ? CCs.pants[cc.p] : PANTS[h % PANTS.length];
  const scol = tux ? '#0b0b0b' : cc && cc.sh != null && CCs ? CCs.shoes[cc.sh] : SHOES[(h >>> 4) % SHOES.length];
  const legM = robot ? bodyM : avMat('pants' + pc, () => new THREE.MeshPhysicalMaterial({ color: pc, roughness: 0.72, sheen: 0.6, sheenRoughness: 0.6 }));
  const shoeM = avMat('shoe' + scol, () => new THREE.MeshPhysicalMaterial({ color: scol, roughness: 0.35, clearcoat: 0.6 }));
  // a creator top puts sleeves on the upper arms (long sleeves and sweaters cover the forearms too)
  const sleeveM = g.userData.sleeve || bodyM, foreM = g.userData.longSleeve ? sleeveM : bodyM;
  const handM = opt.dealer ? avMat('glove', () => new THREE.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.6 })) : bodyM;
  const G = RIGG();
  const mk = (geo, mat, y, parent) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; parent.add(m); return m; };
  // hips: a pair of shorts joining the legs to the body, so the legs don't look stuck on
  const pelvis = new THREE.Mesh(G.pelvis, legM); root.add(pelvis);
  const legs = [-1, 1].map(sx => {
    const hip = new THREE.Group(); hip.position.x = sx * RIG.hipX; root.add(hip);
    mk(G.thigh, legM, -RIG.thigh / 2, hip);
    const knee = new THREE.Group(); knee.position.y = -RIG.thigh; hip.add(knee);
    mk(G.shin, legM, -RIG.shin / 2, knee);
    const foot = new THREE.Group(); foot.position.y = -RIG.shin; knee.add(foot);
    const shoe = mk(G.shoe, shoeM, -0.03, foot); shoe.position.z = 0.05;
    return { hip, knee, foot };
  });
  const arms = [-1, 1].map(sx => {
    const sh = new THREE.Group(); sh.position.x = sx * RIG.shX * RIG.up; root.add(sh);
    mk(G.upper, sleeveM, -RIG.upper / 2, sh);
    const el = new THREE.Group(); el.position.y = -RIG.upper; sh.add(el);
    mk(G.fore, foreM, -RIG.fore / 2, el);
    const hand = new THREE.Group(); hand.position.y = -RIG.fore - 0.02; el.add(hand);
    mk(G.hand, handM, 0, hand);
    return { sh, el, hand, sx };
  });
  // dealers show off between hands: a fan of cards in the left hand, a chip rolling over the right knuckles
  let fan = null, chip = null;
  if (opt.dealer) {
    fan = new THREE.Group(); fan.rotation.x = 1.4; arms[0].hand.add(fan); fan.visible = false;
    for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(RIGG().card, k === 2 ? avMat('dfan2', () => new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.5 })) : avMat('dfan', () => new THREE.MeshStandardMaterial({ color: 0x9b1c2c, roughness: 0.45 }))); c.position.set(0, 0.12, 0); c.rotation.z = (k - 2) * 0.32; c.userData.k = k; c.material.side = THREE.DoubleSide; fan.add(c); }
    chip = new THREE.Mesh(RIGG().chip, avMat('dchip', () => new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.35 }))); chip.position.set(0, -0.06, 0.06); arms[1].hand.add(chip); chip.visible = false;
  }
  root.userData.rig = { g, legs, arms, fan, chip, pelvis, P: new Float32Array(PN), Q: new Float32Array(PN), ph: (h % 1000) / 160, state: opt.dealer ? 'deal' : 'stand', k: 1, from: null, last: null, dist: 0, miss: 0 };
  RIGGED.add(root);
  rigApply(root, poseOf(root.userData.rig.state, 0, root.userData.rig.ph, root.userData.rig.P));
  return arms[1].hand;
}
let RIGG_ = null;
function RIGG() {
  if (RIGG_) return RIGG_;
  const shoe = new THREE.SphereGeometry(0.1, 20, 14); shoe.scale(1, 0.62, 1.55);
  return (RIGG_ = { thigh: new THREE.CapsuleGeometry(RIG.legR, RIG.thigh - 0.04, 4, 12), shin: new THREE.CapsuleGeometry(RIG.legR * 0.92, RIG.shin - 0.05, 4, 12), shoe,
    upper: new THREE.CapsuleGeometry(RIG.armR, RIG.upper - 0.05, 4, 12), fore: new THREE.CapsuleGeometry(RIG.armR * 0.9, RIG.fore - 0.05, 4, 12), hand: new THREE.SphereGeometry(RIG.handR * 1.12, 16, 12), pelvis: new THREE.CapsuleGeometry(0.15, 0.2, 4, 12).rotateZ(Math.PI / 2).scale(1, 0.85, 0.95), card: new THREE.PlaneGeometry(0.16, 0.23).translate(0, 0.1, 0), chip: new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16).rotateX(Math.PI / 2) });
}
function rigApply(av, P) {
  const r = av.userData.rig; if (!r) return;
  r.g.position.set(0, P[0], P[2] * 0.8); r.g.rotation.x = P[1];
  const hy = P[0] + RIG.hipY * RIG.up, sy = P[0] + RIG.shY * RIG.up * (r.shape ? r.shape[1] : 1);
  if (r.pelvis) { r.pelvis.position.set(0, hy + 0.02, P[2] * 1.2); r.pelvis.rotation.x = P[1] * 0.5; }
  for (let i = 0; i < 2; i++) {
    const L = r.legs[i]; L.hip.position.y = hy; L.hip.position.z = P[2] * 1.5; L.hip.rotation.x = P[3 + i * 2]; L.knee.rotation.x = P[4 + i * 2]; L.foot.rotation.x = -(P[3 + i * 2] + P[4 + i * 2]);
    const A = r.arms[i]; A.sh.position.y = sy; A.sh.position.z = P[2] * 0.8 + P[1] * 0.5; A.sh.rotation.set(P[7 + i * 2], 0, A.sx * P[11 + i]); A.el.rotation.x = P[8 + i * 2];
  }
}
// set what someone is doing; the change blends over a moment instead of snapping
function rigState(av, state) {
  const r = av && av.userData.rig; if (!r || r.state === state) return;
  r.from = Float32Array.from(r.P); r.k = 0; r.state = state;
}
const RIGGED = new Set(), _rw = new Float32Array(PN);
// stride length grows with speed (long strides when running), and the phase moves with the ground covered, so feet stay planted
function strideOf(v, sc) { return sc * Math.min(2.7, 1.0 + 0.24 * v / sc); }
function runOf(v, sc) { return Math.max(0, Math.min(1, (v / sc - 1.8) / 3.2)); }
function gaitStep(r, d, sc) { r.phase = ((r.phase || 0) + d / strideOf(r.v || 0, sc) * Math.PI * 2) % (Math.PI * 200); }
const _rq = new Float32Array(PN);
let _rf = 0; const _rs = new THREE.Sphere(new THREE.Vector3(), 2.2), _rfr = new THREE.Frustum(), _rfm = new THREE.Matrix4();
function stepPeople(t, dt0) {
  _rf++; if (cam) _rfr.setFromProjectionMatrix(_rfm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  for (const av of RIGGED) {
    const r = av.userData.rig;
    if (!av.parent) { if (++r.miss > 300) RIGGED.delete(av); continue; } r.miss = 0;
    if (!av.visible) continue;
    // people far away move every other frame, and people behind you every sixth (they catch up on the ground they covered)
    r.due = (r.due || 0) + dt0; if (cam && av !== me && av.parent === scene) { const d2 = av.position.distanceToSquared(cam.position); _rs.center.copy(av.position); _rs.center.y += 1; const ev = !_rfr.intersectsSphere(_rs) ? 6 : d2 > 324 ? 2 : 1; if (ev > 1 && (_rf + av.id) % ev) continue; }
    const dt = r.due; r.due = 0;
    // anyone moving across the floor (you, other players, bartenders) walks; standing still they go back to what they were doing
    const p = av.position; let st = r.state;
    const sc = av.scale.x || 1;
    if (r.last) { const d = Math.hypot(p.x - r.last.x, p.z - r.last.z), v = d / Math.max(1, dt) * 1000; r.v = (r.v || 0) * 0.75 + Math.min(v, 30) * 0.25; gaitStep(r, d, sc); }
    r.last = r.last || new THREE.Vector3(); r.last.copy(p);
    const canWalk = st !== 'cards' && st !== 'slot' && st !== 'bar' && st !== 'sit' && st !== 'drive', walking = r.v > 0.3 && canWalk;
    if (av.userData.waveUntil > t) st = 'wave';
    else if (av.userData.tell && st === 'cards') st = av.userData.tell === 'bluff' ? 'tellBluff' : 'tellStrong';
    else if (st === 'stand' && av.userData.hand) st = 'hold';
    const P = poseOf(st, t, r.ph, _rq);
    // ease in and out of walking instead of snapping between poses
    r.gw = (r.gw || 0) + ((walking ? 1 : 0) - (r.gw || 0)) * Math.min(1, dt / 140);
    if (r.gw > 0.01 && canWalk) { poseOf('walk', r.phase, r.ph, _rw, runOf(r.v, sc)); if (st === 'hold') { _rw[9] = P[9]; _rw[10] = P[10]; } poseMix(P, _rw, r.gw, P); }
    if (r.k < 1) { r.k = Math.min(1, r.k + dt / 450); poseMix(r.from, P, r.k * r.k * (3 - 2 * r.k), r.P); } else r.P.set(P);
    rigApply(av, r.P);
    // weight shifts side to side over each planted foot, and the body leans into turns like a real walker
    { let dy = av.rotation.y - (r.lyaw == null ? av.rotation.y : r.lyaw); while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; r.lyaw = av.rotation.y;
      const rate = dy / Math.max(1, dt) * 1000; r.bk = (r.bk || 0) + (Math.max(-0.16, Math.min(0.16, -rate * 0.05)) - (r.bk || 0)) * Math.min(1, dt / 120);
      const w = canWalk ? r.gw : 0, sw = Math.sin(r.phase || 0) * 0.05 * w;
      r.g.rotation.z = r.bk * w + sw; r.g.position.x = sw * 0.3; if (r.pelvis) { r.pelvis.rotation.z = -sw * 0.6; r.pelvis.position.x = sw * 0.25; } }
    if (av.userData.sweat && av.userData.sweat.visible) av.userData.sweat.position.y = 1.16 - ((t * 0.00045 + r.ph) % 1) * 0.32;
    if (r.fan) { const fl = st === 'deal' ? win(t, r.ph + 0.5, 17, 2.4) : -1, on = fl >= 0; r.fan.visible = r.chip.visible = on; if (on) { const k = Math.sin(fl * Math.PI); r.fan.children.forEach(c => { c.rotation.z = (c.userData.k - 2) * 0.34 * k; }); r.chip.rotation.z = t * 0.02; } }
  }
}

/* ---- the crowd version: the same rig, written straight into instanced meshes ---- */
const _rm = [0, 1, 2, 3, 4, 5].map(() => new THREE.Matrix4()), _rr = new THREE.Matrix4(), _rt = new THREE.Matrix4();
const tr = (m, x, y, z) => m.multiply(_rt.makeTranslation(x, y, z));
const rx = (m, a) => m.multiply(_rt.makeRotationX(a));
const rz = (m, a) => m.multiply(_rt.makeRotationZ(a));
// root: world matrix of the person (position, facing, scale). Writes legs, shoes, arms and hands at index i.
function rigInstances(root, P, i, M) {
  const hy = P[0] + RIG.hipY * RIG.up, sy = P[0] + RIG.shY * RIG.up;
  for (let s = 0; s < 2; s++) {
    const sx = s ? 1 : -1, j = i * 2 + s;
    const hip = _rm[0].copy(root); tr(hip, sx * RIG.hipX, hy, P[2] * 1.5); rx(hip, P[3 + s * 2]);
    _rm[1].copy(hip); tr(_rm[1], 0, -RIG.thigh / 2, 0); M.thigh.setMatrixAt(j, _rm[1]);
    const knee = _rm[2].copy(hip); tr(knee, 0, -RIG.thigh, 0); rx(knee, P[4 + s * 2]);
    _rm[1].copy(knee); tr(_rm[1], 0, -RIG.shin / 2, 0); M.shin.setMatrixAt(j, _rm[1]);
    tr(knee, 0, -RIG.shin, 0); rx(knee, -(P[3 + s * 2] + P[4 + s * 2])); tr(knee, 0, -0.03, 0.05); M.shoe.setMatrixAt(j, knee);
    const sh = _rm[3].copy(root); tr(sh, sx * RIG.shX * RIG.up, sy, P[2] * 0.8 + P[1] * 0.5); rx(sh, P[7 + s * 2]); rz(sh, sx * P[11 + s]);
    _rm[1].copy(sh); tr(_rm[1], 0, -RIG.upper / 2, 0); M.upper.setMatrixAt(j, _rm[1]);
    tr(sh, 0, -RIG.upper, 0); rx(sh, P[8 + s * 2]);
    _rm[1].copy(sh); tr(_rm[1], 0, -RIG.fore / 2, 0); M.fore.setMatrixAt(j, _rm[1]);
    tr(sh, 0, -RIG.fore - 0.02, 0); M.hand.setMatrixAt(j, sh);
  }
  if (M.pelvis) { _rm[1].copy(root); tr(_rm[1], 0, hy + 0.02, P[2] * 1.2); rx(_rm[1], P[1] * 0.5); M.pelvis.setMatrixAt(i, _rm[1]); }
  // the bean itself: returns the matrix of the body group (hats, eyes etc hang off this)
  const up = _rm[4].copy(root); tr(up, 0, P[0], P[2] * 0.8); rx(up, P[1]); up.multiply(_rt.makeScale(RIG.up, RIG.up, RIG.up));
  return up;
}
function rigSet(av, state) { const r = av && av.userData.rig; if (!r) return; r.state = state; r.k = 1; rigApply(av, poseOf(state, performance.now(), r.ph, r.P)); }
// show or clear a bot's tell (and a bead of sweat on a nervous bluffer)
function tellOn(av, k) {
  const u = av.userData; if ((u.tell || null) === (k || null)) return; u.tell = k || null;
  if (!u.sweat) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), avMat('sweat', () => new THREE.MeshPhysicalMaterial({ color: 0x9fd8ff, roughness: 0.05, transmission: 0.3, transparent: true, opacity: 0.85 }))); d.scale.set(0.8, 1.25, 0.8); d.position.set(0.34, 1.12, 0.28); (u.rig ? u.rig.g : av).add(d); u.sweat = d; }
  u.sweat.visible = k === 'bluff';
}
