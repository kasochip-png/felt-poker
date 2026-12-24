
/* =====================================================================================================
   SKY RUN: a parkour course that spirals up around the Grand Wheel to a summit under the glass dome.
   Three themed stretches, each one teaching a new move:
     1. CHIP TOWERS  - solid stacks of giant poker chips standing on the floor (easy hops)
     2. CARD BRIDGE  - giant cards hanging from brass cables that slide in and out (time your jump)
     3. HIGH ROLLER  - spinning roulette discs on gold spindles and floating dice that bob (they carry you)
   Space jumps (with a little forgiveness: a jump pressed just before landing or just after stepping off
   still counts). Two checkpoints; C goes back to your last one. A pulsing ring marks the next piece.
   ===================================================================================================== */
const PK5 = { list: [], cx: 0, cz: 11, cps: [], run: null, best: 0, el: null, top: [], movers: [] };
let pkVy = 0, pkAir = false, pkJump = false, pkBase = 0, pkStand = null, pkLand = 0, pkCoy = 0, pkBuf = 0;
const PK_G = 21, PK_V = 7.4, PK_STEP = 0.36;   // gravity, jump speed (about 1.3 m high), how high you can step without jumping
let PK_A0 = 2.5;   // where START sits around the launch pad (5.34: behind it on the right, clear of the doors walkway and of Money Row; 5.32 had 1.45, 5.30 had -0.42)

/* The terrace course (5.x big update): a squared spiral that hugs the parapets, winds two laps inward and climbs
   about 27 m to a summit beside the mast. Pieces are spaced along the path; each section adds a new mix. */
function pkLayoutBig() {
  const S = SKY5, E = -52.6, HOP = 3.4, L = [];
  const W = [[E, S.door], [E, 30.4], [-74.6, 30.4], [-74.6, 65.6], [E, 65.6], [E, 52.2], [-57.2, 52.2], [-57.2, 35], [-70, 35], [-70, 61], [-57.2, 61], [-57.2, 55.4], [S.cx, S.cz + 3.4]];
  L.push({ x: W[0][0], z: W[0][1], r: 1.45, top: 0.12, th: 0.12, ry: 0, kind: 'start' });
  const pts = []; let need = HOP;
  for (let k = 1; k < W.length; k++) {
    const [ax, az] = W[k - 1], [bx, bz] = W[k], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len; let d = need;
    while (d <= len + 1e-6) { pts.push({ x: ax + ux * d, z: az + uz * d, ux, uz }); d += HOP; }
    need = d - len;
  }
  const last = W[W.length - 1]; while (pts.length && Math.hypot(pts[pts.length - 1].x - last[0], pts[pts.length - 1].z - last[1]) < HOP * 0.9) pts.pop();
  const secs = [['card', 'card', 'beam', 'card', 'card', 'beam', 'card', 'die', 'stack'], ['die', 'disc', 'disc', 'die', 'beam', 'disc', 'die', 'card', 'disc'],
    ['card', 'die', 'card', 'disc', 'beam', 'die', 'card', 'disc', 'die'], ['disc', 'die', 'disc', 'beam', 'card', 'die', 'disc', 'card', 'beam'], ['beam', 'die', 'card', 'disc', 'die', 'beam', 'die', 'disc', 'card']];
  let cpn = 0, sec = -1, si = 0;
  pts.forEach((q, k) => {
    const i = k + 1, top = 0.12 + i * 0.44, ry = Math.atan2(-q.uz, q.ux); let kind;
    if (i <= 5) kind = 'stack';
    else if ((i - 6) % 10 === 0 && i < pts.length - 3) { kind = 'cp'; sec++; si = 0; }
    else { const L2 = secs[Math.max(0, sec) % secs.length]; kind = L2[si++ % L2.length]; }
    const base = { x: q.x, z: q.z, top, ry, kind, n: i };
    if (kind === 'cp') L.push(Object.assign(base, { r: 1.35, th: 0.34, cpn: ++cpn }));
    else if (kind === 'stack') L.push(Object.assign(base, { r: 1.0, th: 0.16 }));
    else if (kind === 'card') L.push(Object.assign(base, { rx: 1.0, rz: 0.85, th: 0.16, mv: { type: 'slide', dx: q.uz, dz: -q.ux, amp: 0.6, per: 3.6, ph: i * 1.3 } }));
    else if (kind === 'beam') L.push(Object.assign(base, { rx: 1.6, rz: 0.55, th: 0.26 }));
    else if (kind === 'die') L.push(Object.assign(base, { rx: 0.7, rz: 0.7, ry: 0, th: 1.36, mv: { type: 'bob', amp: 0.2, per: 2.8, ph: i * 0.9 } }));
    else L.push(Object.assign(base, { r: 1.3, th: 0.22, mv: { type: 'spin', w: (i % 2 ? 0.5 : -0.5) } }));
  });
  L.push({ x: last[0], z: last[1], r: 2.2, top: 0.12 + (pts.length + 1) * 0.44, th: 0.5, ry: 0, kind: 'summit' });
  for (const p of L) { p.bx = p.x; p.bz = p.z; p.btop = p.top; p.ang = 0; }
  return L;
}
function pkLayout() {
  if (PK5.big) return pkLayoutBig();
  const L = [], cx = PK5.cx, cz = PK5.cz, at = (th, r) => [cx + Math.sin(th) * r, cz + Math.cos(th) * r], R = PK5.R || 8.6, K = R / 8.6, ST = 0.405 / K;
  if (PK5.big) PK_A0 = Math.PI / 2;   // the terrace: START faces the doorway
  // the START pad sits on the floor beside the launch pad (PK_A0)
  { const [x, z] = at(PK_A0, R + 1.6); L.push({ x, z, r: 1.45, top: 0.12, th: 0.12, ry: 0, kind: 'start' }); }
  const plan = ['stack', 'stack', 'stack', 'stack', 'stack', 'cp', 'card', 'card', 'card', 'card', 'beam', 'die', 'cp', 'disc', 'disc', 'die', 'disc', 'disc', 'die', 'beam', 'die'];
  if (PK5.big) plan.push('cp', 'stack', 'card', 'card', 'beam', 'disc', 'die', 'card', 'disc', 'die', 'beam', 'stack', 'die');
  const N = plan.length; let cpn = 0;
  plan.forEach((kind, k) => {
    const i = k + 1, th = PK_A0 - i * ST, wob = kind === 'stack' || kind === 'card' ? [0, 0.5, -0.4, 0.3, -0.5][i % 5] : 0, [x, z] = at(th, R + wob);
    const top = 0.12 + i * 0.44, ry = -th + Math.PI / 2, base = { x, z, top, ry, kind, n: i, th0: th };
    if (kind === 'cp') L.push(Object.assign(base, { r: 1.35, th: 0.34, cpn: ++cpn }));
    else if (kind === 'stack') L.push(Object.assign(base, { r: 1.0, th: 0.16 }));
    else if (kind === 'card') L.push(Object.assign(base, { rx: 1.0, rz: 0.8, th: 0.16, mv: { type: 'slide', dx: Math.sin(th), dz: Math.cos(th), amp: 0.75, per: 3.6, ph: i * 1.3 } }));
    else if (kind === 'beam') L.push(Object.assign(base, { rx: 1.75, rz: 0.5, th: 0.26 }));
    else if (kind === 'die') L.push(Object.assign(base, { rx: 0.68, rz: 0.68, th: 1.36, mv: { type: 'bob', amp: 0.22, per: 2.8, ph: i * 0.9 } }));
    else if (kind === 'disc') L.push(Object.assign(base, { r: 1.3, th: 0.22, mv: { type: 'spin', w: (i % 2 ? 0.55 : -0.55) } }));
  });
  // the summit: a round gold stage at the back of the dome
  { const th = PK_A0 - (N + 1.25) * ST, [x, z] = at(th, R - 0.4); L.push({ x, z, r: 2.1, top: 0.12 + (N + 1) * 0.44, th: 0.5, ry: 0, kind: 'summit' }); }
  for (const p of L) { p.bx = p.x; p.bz = p.z; p.btop = p.top; p.ang = 0; }
  return L;
}
// is (x, z) on platform p (grown by m)?
function pkIn(p, x, z, m) {
  if (p.r) return Math.hypot(x - p.x, z - p.z) <= p.r + m;
  const dx = x - p.x, dz = z - p.z, c = Math.cos(p.ry), s = Math.sin(p.ry), lx = dx * c - dz * s, lz = dx * s + dz * c;
  return Math.abs(lx) <= p.rx + m && Math.abs(lz) <= p.rz + m;
}
// the highest platform top at (x, z) between lo and hi
function pkTopAt(x, z, lo, hi) { let b = null, bp = null; for (const p of PK5.all || PK5.list) if ((PK5.a > 0.5 || p.kind === 'start' || p.kind === 'lift') && p.top >= lo && p.top <= hi && pkIn(p, x, z, 0.12) && (b == null || p.top > b)) { b = p.top; bp = p; } return bp; }
// push a body at height y out of the side of any platform it would walk into
function pkBlock(nx, nz, y) {
  for (const p of PK5.all || PK5.list) {
    if (PK5.a <= 0.5 && p.kind !== 'start' && p.kind !== 'lift') continue;
    if (y >= p.top - PK_STEP || y + 1.6 <= p.top - p.th) continue;
    if (p.r) { const dx = nx - p.x, dz = nz - p.z, d = Math.hypot(dx, dz), rr = p.r + ME_R * 0.8; if (d < rr) { nx = p.x + dx / (d || 1) * rr; nz = p.z + (d ? dz / d : 1) * rr; } continue; }
    const c = Math.cos(p.ry), s = Math.sin(p.ry), dx = nx - p.x, dz = nz - p.z; let lx = dx * c - dz * s, lz = dx * s + dz * c;
    const ex = p.rx + ME_R * 0.8, ez = p.rz + ME_R * 0.8; if (Math.abs(lx) >= ex || Math.abs(lz) >= ez) continue;
    if (ex - Math.abs(lx) < ez - Math.abs(lz)) lx = Math.sign(lx || 1) * ex; else lz = Math.sign(lz || 1) * ez;
    nx = p.x + lx * c + lz * s; nz = p.z - lx * s + lz * c;
  }
  return [nx, nz];
}
// where you land coming down from `from` to `to` at (x, z): parkour tops, the balcony, the stairs or the floor
function pkLandAt(x, z, from, to) {
  let best = null, bp = null;
  const p = pkTopAt(x, z, to, from); if (p) { best = p.top; bp = p; }
  const cand = floors5(x, z).slice();
  for (const c of cand) if (c >= to && c <= from && (best == null || c > best)) { best = c; bp = null; }
  return best == null ? null : { y: best, p: bp };
}
// a hop that began on a floor and is still low over it: that floor's tables and walls stay solid (a run on the course is on its own)
function pkAirborne() { return pkAir && meY - pkBase < 1.6 && meY > pkBase - 0.05 && floors5(mePos.x, mePos.z).some(f => Math.abs(f - pkBase) < 0.02); }
// one frame of vertical movement; nx, nz is where you're trying to go. Returns the allowed spot.
function pkMove(nx, nz, sec) {
  if (pkJump && (!pkAir || (pkCoy && performance.now() - pkCoy < 140))) { const was = pkStand || (pkAir ? pkCoyP : null); pkAir = true; pkVy = PK_V; pkBase = meY; pkCoy = 0; pkStand = null; if (was && was.kind === 'start') pkStart(); }
  pkJump = false;
  [nx, nz] = pkBlock(nx, nz, meY);
  if (!pkAir) {
    if (pkStand) {   // standing on a platform: stay on it, or step off and fall
      if (pkIn(pkStand, nx, nz, 0.12)) { meY = pkStand.top; return [nx, nz]; }
      const q = pkTopAt(nx, nz, meY - 0.75, meY + PK_STEP); if (q) { pkStand = q; meY = q.top; return [nx, nz]; }
      if (pkStand.kind === 'start') { pkStart(); }
      pkCoyP = pkStand; pkStand = null; if (meY > 0.13) { pkAir = true; pkVy = 0; pkBase = meY; pkCoy = performance.now(); } else meY = 0; return [nx, nz];
    }
    // on the floor, the stairs or the balcony: a parkour top within a small step counts too (the START pad)
    const q = pkTopAt(nx, nz, meY - 0.05, meY + PK_STEP); if (q) { pkStand = q; meY = q.top; pkOnPad(q); return [nx, nz]; }
    let y = surf5(nx, nz, meY);
    if (y == null) { y = surf5(nx, mePos.z, meY); if (y != null) nz = mePos.z; else { y = surf5(mePos.x, nz, meY); if (y != null) nx = mePos.x; else { nx = mePos.x; nz = mePos.z; y = meY; } } }
    meY = y; return [nx, nz];
  }
  // in the air: the side of a staircase is a wall
  const sw = (x, z) => { if (!stairAt5(x, z) && !esc6At(x, z)) return false; return !floors5(x, z).some(c => c <= meY + PK_STEP); };
  if (sw(nx, nz)) { if (!sw(nx, mePos.z)) nz = mePos.z; else if (!sw(mePos.x, nz)) nx = mePos.x; else { nx = mePos.x; nz = mePos.z; } }
  pkVy -= PK_G * sec; let ny = meY + pkVy * sec;
  if (pkVy > 0) for (const p of PK5.all || PK5.list) { const b = p.top - p.th; if (meY + 1.6 <= b + 0.01 && ny + 1.6 > b && pkIn(p, nx, nz, -0.1)) { ny = b - 1.6; pkVy = 0; } }
  if (pkVy <= 0) {
    const l = pkLandAt(nx, nz, meY + 0.02, ny);
    if (l) { meY = l.y; pkAir = false; pkVy = 0; pkCoy = 0; pkStand = l.p; pkLand = performance.now(); if (pkBuf && pkLand - pkBuf < 160) pkJump = true; pkBuf = 0; if (l.p) pkOnPad(l.p); else pkFell(); return [nx, nz]; }
  }
  meY = Math.max(0, ny); if (meY === 0) { pkAir = false; pkVy = 0; pkStand = null; pkFell(); }
  return [nx, nz];
}
let pkCoyP = null;
function pkJumpNow() { if (!me || seated) return; if (!pkAir || (pkCoy && performance.now() - pkCoy < 140)) pkJump = true; else pkBuf = performance.now(); }
// does this frame need the jump physics? (a jump, a fall, standing on the course, or stepping onto its START pad)
function pkWant(nx, nz) { return pkJump || pkAir || !!pkStand || !!pkTopAt(nx, nz, meY - 0.05, meY + PK_STEP); }
// keep you where you are when walking starts again (unstick would otherwise drop you to the floor)
function pkHold() { if (pkStand && pkIn(pkStand, mePos.x, mePos.z, 0.12)) { meY = pkStand.top; return true; } if (pkAir) { const l = pkLandAt(mePos.x, mePos.z, meY + 0.02, -1); pkAir = false; pkVy = 0; pkStand = l && l.p; meY = l ? l.y : 0; return !!pkStand; } pkStand = null; return false; }
// walking to a table / the shop by clicking: step down off the course first
function pkDrop() { if (!pkStand && !pkAir) return; pkStand = null; pkAir = false; pkVy = 0; pkJump = false; if (PK5.run && PK5.run.done == null) PK5.run = null; pkHud();
  { let b = null; for (const c of floors5(mePos.x, mePos.z)) if (c <= meY + 0.75 && (b == null || c > b)) b = c; meY = b || 0; } const [x, z] = resolve(mePos.x, mePos.z, lvl5(meY)); mePos.set(x, 0, z); if (me) me.position.set(x, meY, z); }

/* ---------- the timed run ---------- */
function pkStart() { PK5.run = { t0: performance.now(), cp: null, fell: false }; pkHud(); if (opts.onParkour) opts.onParkour({ act: 'start' }); }
function pkOnPad(p) {
  const R = PK5.run;
  if (p.kind === 'start') { if (R && !R.done) { PK5.run = null; pkHud(); } return; }
  if (!R || R.done) return;
  R.fell = false; R.idx = Math.max(R.idx || 0, PK5.list.indexOf(p));
  if (p.kind === 'cp' && (!R.cp || R.cp.n < p.n)) { R.cp = p; pkToast('Checkpoint ' + p.cpn); }
  if (p.kind === 'summit') { R.done = performance.now() - R.t0; pkToast('Summit! ' + pkFmt(R.done)); if (typeof fireworks5 === 'function') fireworks5(5); if (opts.onParkour) opts.onParkour({ act: 'finish', ms: Math.round(R.done) }); setTimeout(() => { if (PK5.run === R) { PK5.run = null; pkHud(); } }, 7000); }
  pkHud();
}
function pkFell() { const R = PK5.run; if (!R || R.done) return; R.fell = true; pkHud(); }
function pkBack() {   // C: back to your last checkpoint (or the start)
  const R = PK5.run; if (!R || R.done || !me) return false;
  const p = R.cp || PK5.list[0]; meY = p.top; mePos.set(p.x, 0, p.z); pkStand = p; pkAir = false; pkVy = 0; pkCoy = 0; pkBuf = 0; R.fell = false; R.idx = PK5.list.indexOf(p);
  if (!R.cp) PK5.run = null; me.position.set(p.x, meY, p.z); pkHud(); return true;
}
const pkFmt = ms => { const s = ms / 1000, m = Math.floor(s / 60); return (m ? m + ':' + String(Math.floor(s % 60)).padStart(2, '0') : Math.floor(s)) + '.' + String(Math.floor(ms % 1000 / 10)).padStart(2, '0'); };
function pkHud() {
  if (!mounted) return;
  let el = PK5.el; if (!el || !el.isConnected) { el = PK5.el = document.createElement('div'); el.className = 'pkhud'; mounted.appendChild(el); }
  const R = PK5.run; el.style.display = R ? '' : 'none'; if (!R) return;
  const t = R.done != null ? R.done : performance.now() - R.t0;
  el.innerHTML = '<small>SKY RUN</small><b>' + pkFmt(t) + '</b>' + (PK5.best ? '<small>Best ' + pkFmt(PK5.best) + '</small>' : '') +
    (R.fell ? '<em>Fell! <kbd>C</kbd> ' + (R.cp ? 'back to checkpoint' : 'start over') + '</em>' : R.done != null ? '<em>Summit reached</em>' : '') +
    (R.done != null && PK5.top.length ? '<ol>' + PK5.top.slice(0, 5).map(x => '<li' + (x.me ? ' class="me"' : '') + '><span>' + String(x.name).replace(/[<>&"]/g, '') + '</span><i>' + pkFmt(x.ms) + '</i></li>').join('') + '</ol>' : '');
}
function pkToast(t) { if (!mounted) return; const d = document.createElement('div'); d.className = 'pktoast'; d.textContent = t; mounted.appendChild(d); setTimeout(() => d.remove(), 2200); }
// Calm floor: the course stays tucked away (only the START pad and its arch show) until you walk up to START,
// start a run, or are up on it. Then it fades in, and fades back out once you've walked away.
function pkFade(t) {
  if (!PK5.fadeObjs) {
    PK5.fadeObjs = []; PK5.fadeMats = new Set();
    for (const [k, e] of INST) if (e.mesh && k.startsWith('pk5') && !['pk5chipstart', 'pk5post', 'pk5postb'].includes(k)) PK5.fadeObjs.push(e.mesh);
    PK5.fadeObjs.push(...PK5.extra);
    // the course fades in copies of its own: the brass and stone it is made of are the same ones the whole casino uses
    const own = new Map(), mine = m => { let c = own.get(m); if (!c) { own.set(m, c = m.clone()); c.userData = Object.assign({}, m.userData); if (Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) c.onBeforeCompile = m.onBeforeCompile; if (Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey')) c.customProgramCacheKey = m.customProgramCacheKey; if (LEAN.done.has(m)) LEAN.done.add(c); } return c; };
    for (const o of PK5.fadeObjs) o.traverse(c => { if (c.material) c.material = Array.isArray(c.material) ? c.material.map(mine) : mine(c.material); });
    for (const o of PK5.fadeObjs) o.traverse(c => { if (c.material) [].concat(c.material).forEach(m => { if (m.userData.pkBase == null) { m.userData.pkBase = m.opacity; m.userData.pkDW = m.depthWrite; } m.transparent = true; PK5.fadeMats.add(m); }); });
    PK5.at = t; PK5.apply = -1;
  }
  const P0 = PK5.list[0], near = Math.hypot(mePos.x - P0.x, mePos.z - P0.z) < 7.5 || (PK5.big && mePos.x < -WALL_X + 1.5), onIt = meY > 0.3 && (PK5.big ? mePos.x < -WALL_X : Math.hypot(mePos.x - PK5.cx, mePos.z - PK5.cz) < (PK5.R || 8.6) + 4.5);
  const want = (PK5.run && PK5.run.done == null) || near || onIt || PK5.force ? 1 : 0, dt = Math.min(0.1, (t - PK5.at) / 1000); PK5.at = t;
  PK5.a = want ? Math.min(1, PK5.a + dt * 1.6) : Math.max(0, PK5.a - dt * 0.9);
  if (Math.abs(PK5.a - PK5.apply) < 0.004) return; PK5.apply = PK5.a;
  const vis = PK5.a > 0.01; for (const o of PK5.fadeObjs) o.visible = vis;
  for (const m of PK5.fadeMats) { m.opacity = m.userData.pkBase * PK5.a; m.depthWrite = m.userData.pkDW && PK5.a > 0.6; }
}
// moving pieces: slide, bob or spin, and carry you along when you're standing on one
function pkMovers(t) {
  const s = t / 1000, dt = PK5.mt ? Math.min(0.1, s - PK5.mt) : 0; PK5.mt = s;
  for (const p of PK5.movers) {
    const m = p.mv, ox = p.x, oz = p.z;
    if (m.type === 'slide') { const o = Math.sin((s / m.per) * Math.PI * 2 + m.ph) * m.amp; p.x = p.bx + m.dx * o; p.z = p.bz + m.dz * o; }
    else if (m.type === 'bob') p.top = p.btop + Math.sin((s / m.per) * Math.PI * 2 + m.ph) * m.amp;
    else if (m.type === 'spin') p.ang += m.w * dt;
    else if (m.type === 'lift') {   // an elevator: rides up when someone stands on it at the bottom, back down when someone steps on at the top or it sits empty
      const on = pkStand === p && !pkAir, atLo = p.top <= m.lo + 0.001, atHi = p.top >= m.hi - 0.001;
      if (!on) m.fresh = false;   // a rider who just arrived has to step off before stepping on counts again
      m.wait = on && !m.fresh ? m.wait + dt : 0; m.idle = on ? 0 : (m.idle || 0) + dt;
      const call = !on && me && meY > UP5 - 0.5 && pkIn(p, mePos.x, mePos.z, 0.3);   // someone waiting upstairs calls it
      if (m.dir === 0 && atLo && ((on && m.wait > 0.5) || call)) { m.dir = 1; m.rider = on; }
      else if (m.dir === 0 && atHi && ((on && m.wait > 0.5) || m.idle > 6)) { m.dir = -1; m.rider = on; }
      if (m.dir) { m.u = Math.max(0, Math.min(1, m.u + m.dir * dt / m.dur)); const e = m.u * m.u * (3 - 2 * m.u); p.top = m.lo + (m.hi - m.lo) * e; if (m.u === 0 || m.u === 1) { m.dir = 0; m.fresh = !!m.rider; m.rider = false; m.wait = 0; } }
    }
    if (p.obj) { p.obj.position.set(p.x, p.top, p.z); if (m.type === 'spin') p.disc.rotation.y = p.ang; }
    if (pkStand === p && !pkAir && me) {
      let x = mePos.x + (p.x - ox), z = mePos.z + (p.z - oz);
      if (m.type === 'spin') { const a = m.w * dt, c = Math.cos(a), sn = Math.sin(a), dx = x - p.x, dz = z - p.z; x = p.x + dx * c + dz * sn; z = p.z - dx * sn + dz * c; }
      mePos.x = x; mePos.z = z; meY = p.top; me.position.set(x, meY, z);
    }
  }
}
// the pulsing ring over the next piece, and a puff of dust where you land
function pkFx(t) {
  const R = PK5.run, mk = PK5.mark;
  if (mk) {
    const nx = R && R.done == null ? PK5.list[(R.idx || 0) + 1] : null;
    mk.visible = !!nx && PK5.a > 0.5;
    if (mk.visible) { const k = 0.5 + 0.5 * Math.sin(t * 0.006); mk.position.set(nx.x, nx.top + 0.06, nx.z); const r = (nx.r || Math.max(nx.rx, nx.rz)) * (0.9 + k * 0.12); mk.children[0].scale.set(r, r, 1); mk.children[0].material.opacity = 0.45 + k * 0.4; mk.children[1].position.y = 1.5 + k * 0.25; mk.children[1].rotation.y = t * 0.002; }
  }
  const pf = PK5.puff;
  if (pf) {
    if (pkLand && pkLand !== PK5.lastLand) { PK5.lastLand = pkLand; if (pkStand) { pf.position.set(mePos.x, meY + 0.03, mePos.z); pf.visible = true; } }
    if (pf.visible) { const a = (performance.now() - PK5.lastLand) / 420; if (a >= 1) pf.visible = false; else { const r = 0.35 + a * 1.1; pf.scale.set(r, r, 1); pf.material.opacity = 0.55 * (1 - a); } }
  }
}
function stepPk(t) { if (PK5.spin) PK5.spin(t); if (PK5.list.length) { pkMovers(t); pkFade(t); pkFx(t); } if (PK5.run && PK5.run.done == null && PK5.el) { const b = PK5.el.querySelector('b'); if (b) b.textContent = pkFmt(performance.now() - PK5.run.t0); } }

/* ---------- building it: giant casino pieces (cards, chips, dice, gold bars) ---------- */
// a big poker-chip face: coloured disc, white edge inserts, a gold inner ring and a label
function pkChipTop(col, label, sub) {
  const t = canvasTex(512, 512, (g, w, h) => {
    const c = w / 2; g.fillStyle = col; g.beginPath(); g.arc(c, c, c, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fbf6ea'; for (let k = 0; k < 8; k++) { g.save(); g.translate(c, c); g.rotate(k / 8 * Math.PI * 2); g.fillRect(-26, -c + 4, 52, 58); g.restore(); }
    g.strokeStyle = '#fbf6ea'; g.lineWidth = 6; g.setLineDash([18, 14]); g.beginPath(); g.arc(c, c, c * 0.7, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#e8c46a'; g.lineWidth = 8; g.beginPath(); g.arc(c, c, c * 0.6, 0, Math.PI * 2); g.stroke();
    const inner = g.createRadialGradient(c, c - 30, 10, c, c, c * 0.58); inner.addColorStop(0, '#ffffff22'); inner.addColorStop(1, '#00000033'); g.fillStyle = inner; g.beginPath(); g.arc(c, c, c * 0.58, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff8e6'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 76; g.font = '900 ' + fs + 'px Inter, Arial, sans-serif'; while (g.measureText(label).width > c * 1.02 && fs > 30) { fs -= 4; g.font = '900 ' + fs + 'px Inter, Arial, sans-serif'; }
    g.shadowColor = '#0008'; g.shadowBlur = 8; g.fillText(label, c, sub ? c - 22 : c); if (sub) { g.font = '800 34px Inter, Arial, sans-serif'; g.fillStyle = '#e8c46a'; g.fillText(sub, c, c + 44); }
  });
  return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22, roughness: 0.35 });
}
function pkChipSide(col) { const t = canvasTex(512, 32, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf6ea'; for (let k = 0; k < 12; k++) g.fillRect(k * w / 12 + 12, 0, 18, h); g.fillStyle = '#0003'; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3); }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.15, roughness: 0.4 }); }
function pkCardFace(rank, suit) {
  const t = canvasTex(256, 360, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); const red = suit === '♥' || suit === '♦', ink = red ? '#c8102e' : '#141414';
    g.strokeStyle = '#d8cfb8'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = ink; g.textAlign = 'center'; g.font = '700 58px Georgia'; g.fillText(rank, 36, 66); g.font = '46px Georgia'; g.fillText(suit, 36, 112);
    g.save(); g.translate(w, h); g.rotate(Math.PI); g.font = '700 58px Georgia'; g.fillText(rank, 36, 66); g.font = '46px Georgia'; g.fillText(suit, 36, 112); g.restore();
    g.font = '170px Georgia'; g.textBaseline = 'middle'; g.fillText(suit, w / 2, h / 2 + 6);
  });
  return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.18, roughness: 0.45 });
}
// a roulette wheel face: 37 red/black pockets, a green zero, gold frets and a FELT hub
function pkRouletteTop() {
  const t = canvasTex(512, 512, (g, w) => {
    const c = w / 2, N = 37, ord = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
    g.fillStyle = '#3a2410'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
    for (let k = 0; k < N; k++) { const a0 = k / N * Math.PI * 2 - Math.PI / 2, a1 = (k + 1) / N * Math.PI * 2 - Math.PI / 2;
      g.fillStyle = k === 0 ? '#0e7a3c' : k % 2 ? '#b3121f' : '#141414'; g.beginPath(); g.moveTo(c, c); g.arc(c, c, c * 0.97, a0, a1); g.closePath(); g.fill();
      g.save(); g.translate(c, c); g.rotate((a0 + a1) / 2 + Math.PI / 2); g.fillStyle = '#fbf6ea'; g.font = '800 22px Inter, Arial'; g.textAlign = 'center'; g.fillText(String(ord[k]), 0, -c * 0.86); g.restore(); }
    g.strokeStyle = '#e8c46a'; g.lineWidth = 3; for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.moveTo(c + Math.cos(a) * c * 0.55, c + Math.sin(a) * c * 0.55); g.lineTo(c + Math.cos(a) * c * 0.97, c + Math.sin(a) * c * 0.97); g.stroke(); }
    const hub = g.createRadialGradient(c, c - 20, 10, c, c, c * 0.56); hub.addColorStop(0, '#6a4520'); hub.addColorStop(1, '#2a180a'); g.fillStyle = hub; g.beginPath(); g.arc(c, c, c * 0.56, 0, 7); g.fill();
    g.strokeStyle = '#e8c46a'; g.lineWidth = 8; g.beginPath(); g.arc(c, c, c * 0.56, 0, 7); g.stroke(); g.beginPath(); g.arc(c, c, c * 0.2, 0, 7); g.stroke();
    for (let k = 0; k < 4; k++) { g.save(); g.translate(c, c); g.rotate(k * Math.PI / 2); g.fillStyle = '#e8c46a'; g.fillRect(-5, -c * 0.54, 10, c * 0.34); g.restore(); }
    g.fillStyle = '#ffe9a8'; g.font = '900 40px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FELT', c, c);
  });
  return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.2, roughness: 0.3, metalness: 0.1 });
}
function parkour5() {
  PK5.list = pkLayout(); PK5.fadeObjs = null; PK5.extra = []; PK5.a = 0; pkStand = null; pkAir = false; pkVy = 0; pkJump = false; PK5.run = null;
  const CH = ceilH(), { brass } = mat5();
  const edgeM = new THREE.MeshBasicMaterial({ color: 0x5fe6d6, toneMapped: false });
  const goldM = new THREE.MeshStandardMaterial({ color: 0xf0c85a, metalness: 1, roughness: 0.2, emissive: 0x4a3000, emissiveIntensity: 0.5 });
  const cardEdge = new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.5 });
  const back = M.cardBack ? M.cardBack.clone() : cardEdge, cabM = brass.clone();
  const faces = [['A', '♠'], ['K', '♥'], ['Q', '♦'], ['J', '♣']].map(([r, su]) => pkCardFace(r, su));
  const chipSet = { start: ['#b3202c', 'START', 'SKY RUN'], cp1: ['#1d58b8', 'CHECKPOINT', '1'], cp2: ['#1d58b8', 'CHECKPOINT', '2'], summit: ['#c99a2e', 'SUMMIT', 'SKY RUN'] };
  for (let k = 1; k <= 9; k++) chipSet['cp' + k] = ['#1d58b8', 'CHECKPOINT', String(k)];
  const chipM = {}; for (const k in chipSet) { const [c, a, b] = chipSet[k], side = pkChipSide(c); chipM[k] = [side, pkChipTop(c, a, b), side]; }
  const stackM = [['#141414'], ['#6a2aa0'], ['#11663f']].map(([c]) => { const side = pkChipSide(c), top = new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }); return [side, top, top]; });
  if (!dieMats) dieMats = dieTex();
  const colM0 = new THREE.MeshStandardMaterial({ color: 0x15171d, roughness: 0.3, metalness: 0.4 });
  const dieM = [dieMats[2], dieMats[3], dieMats[4], dieMats[1], dieMats[0], dieMats[5]].map(m => m.clone());
  const discTop = pkRouletteTop(), darkM = new THREE.MeshStandardMaterial({ color: 0x1a120a, roughness: 0.5 });
  const denom = [['#b3202c', '5'], ['#1d58b8', '25'], ['#11663f', '100'], ['#141414', '500'], ['#6a2aa0', '1K']];
  const towerM = denom.map(([c, l]) => { const side = pkChipSide(c); return [side, pkChipTop(c, l, ''), side]; });
  const glowRing = new THREE.MeshBasicMaterial({ color: 0x5fe6d6, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  let cardN = 0, cpN = 0, stN = 0, rnd = 11; const rr = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
  const cables = (g, w, len, ry) => { const c = Math.cos(ry || 0), s2 = Math.sin(ry || 0); for (const sd of [-1, 1]) { const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 6), cabM); cb.position.set(c * w * sd, len / 2, -s2 * w * sd); g.add(cb); } };
  PK5.movers = [];
  for (const p of PK5.list) {
    const y = p.top - p.th / 2, bot = p.top - p.th;
    if (p.mv) {   // moving pieces are their own little groups, origin at the middle of the top face
      const g = new THREE.Group(); g.position.set(p.x, p.top, p.z); g.userData.dyn = true; add(g); PK5.extra.push(g); p.obj = g; PK5.movers.push(p);
      if (p.kind === 'card') {   // a giant playing card on two brass cables
        const k = cardN++ % 4, body = new THREE.Group(); body.rotation.y = p.ry; g.add(body);
        const box = new THREE.Mesh(new THREE.BoxGeometry(p.rx * 2, p.th, p.rz * 2), cardEdge); box.position.y = -p.th / 2; body.add(box);
        const fc = new THREE.Mesh(new THREE.PlaneGeometry(p.rz * 2 - 0.04, p.rx * 2 - 0.04), faces[k]); fc.rotation.set(-Math.PI / 2, 0, Math.PI / 2); fc.position.y = 0.004; body.add(fc);
        const bk = new THREE.Mesh(new THREE.PlaneGeometry(p.rx * 2 - 0.04, p.rz * 2 - 0.04), back); bk.rotation.x = Math.PI / 2; bk.position.y = -p.th - 0.004; body.add(bk);
        const gl = new THREE.Mesh(new THREE.BoxGeometry(p.rx * 2 + 0.04, 0.025, p.rz * 2 + 0.04), edgeM); gl.position.y = -p.th + 0.01; body.add(gl);
        if (PK5.big) { const len = p.top - p.th, pl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, len, 10), brass); pl.position.y = -p.th - len / 2; g.add(pl); }
        else cables(g, p.rx * 0.82, CH - p.top, p.ry);
      } else if (p.kind === 'die') {   // a floating die, a ring of light under it
        const d = new THREE.Mesh(new RoundedBoxGeometry(p.rx * 2, p.th, p.rz * 2, 3, 0.12), dieM); d.position.y = -p.th / 2; d.rotation.y = p.ry; d.castShadow = !lite; g.add(d);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.035, 6, 48), glowRing); ring.rotation.x = Math.PI / 2; ring.position.y = -p.th - 0.35; g.add(ring);
        const ring2 = ring.clone(); ring2.scale.setScalar(0.6); ring2.position.y = -p.th - 0.7; g.add(ring2);
      } else if (p.kind === 'disc') {   // a spinning roulette wheel on a gold spindle
        const disc = new THREE.Group(); g.add(disc); p.disc = disc;
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r * 0.94, p.th, 64), [goldM, discTop, darkM]); cyl.position.y = -p.th / 2; disc.add(cyl);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(p.r, 0.05, 8, 64), goldM); rim.rotation.x = Math.PI / 2; rim.position.y = 0.0; disc.add(rim);
        const gl = new THREE.Mesh(new THREE.TorusGeometry(p.r * 0.96, 0.025, 4, 64), edgeM); gl.rotation.x = Math.PI / 2; gl.position.y = -p.th + 0.01; disc.add(gl);
        inst('pk5spin', () => new THREE.CylinderGeometry(0.07, 0.1, 1, 16), goldM, M4(p.x, bot / 2, p.z, 0, 0, 0, 1, bot, 1));
        inst('pk5spinb', () => new THREE.CylinderGeometry(0.42, 0.5, 0.12, 32), colM0, M4(p.x, 0.06, p.z));
        solids.push({ x: p.x, z: p.z, r: 0.5, pk: true });
      }
      continue;
    }
    if (p.kind === 'start' || p.kind === 'cp' || p.kind === 'summit') {
      const key = p.kind === 'cp' ? 'cp' + (++cpN) : p.kind;
      inst('pk5chip' + key, () => new THREE.CylinderGeometry(1, 1, 1, 64), chipM[key], M4(p.x, y, p.z, 0, p.ry || 0, 0, p.r, p.th, p.r));
      inst('pk5glowr', () => new THREE.TorusGeometry(1, 0.03, 4, 64), edgeM, M4(p.x, bot + 0.02, p.z, Math.PI / 2, 0, 0, p.r * 0.97, p.r * 0.97, 1), { noShadow: true });
      if (p.kind === 'cp') {   // a soft column of light marks each checkpoint
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.85, p.r * 0.95, 3.2, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0x5fe6d6, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
        beam.position.set(p.x, p.top + 1.6, p.z); beam.userData.dyn = true; add(beam); PK5.extra.push(beam);
      }
    } else if (p.kind === 'stack') {   // the top chip of a tower: its value printed on it
      const k = stN++ % denom.length;
      inst('pk5tower' + k, () => new THREE.CylinderGeometry(1, 1, 1, 48), towerM[k], M4(p.x, y, p.z, 0, rr() * 6.28, 0, p.r, p.th, p.r));
      inst('pk5glowr', () => new THREE.TorusGeometry(1, 0.03, 4, 64), edgeM, M4(p.x, p.top - 0.02, p.z, Math.PI / 2, 0, 0, p.r * 1.0, p.r * 1.0, 1), { noShadow: true });
    } else if (p.kind === 'beam') {   // a long gold bar
      inst('pk5bar', () => new RoundedBoxGeometry(1, 1, 1, 2, 0.06), goldM, M4(p.x, y, p.z, 0, p.ry, 0, p.rx * 2, p.th, p.rz * 2));
      inst('pk5glow', () => new THREE.BoxGeometry(1, 1, 1), edgeM, M4(p.x, bot + 0.01, p.z, 0, p.ry, 0, p.rx * 2 + 0.04, 0.025, p.rz * 2 + 0.04), { noShadow: true });
    }
    if (p.kind === 'start') continue;
    // low pieces stand on a tower of chips (a little messy, like a real stack); high ones hang from two brass cables
    if (bot < 3.2) {
      const n = Math.max(1, Math.round(bot / 0.16)), h = bot / n, R0 = (p.r || Math.min(p.rx, p.rz)) * (p.kind === 'stack' ? 0.97 : 0.75), cm = (p.n || 0) % 3;
      for (let k = 0; k < n; k++) inst('pk5stack' + ((k + cm) % 3), () => new THREE.CylinderGeometry(1, 1, 1, 32), stackM[(k + cm) % 3], M4(p.x + (rr() - 0.5) * 0.07, h * (k + 0.5), p.z + (rr() - 0.5) * 0.07, 0, rr() * 6.28, 0, R0, h * 0.96, R0));
    } else if (PK5.big) {   // open air: a slim brass pole down to a little plinth
      inst('pk5pole', () => new THREE.CylinderGeometry(0.07, 0.09, 1, 10), brass, M4(p.x, bot / 2, p.z, 0, 0, 0, p.kind === 'summit' ? 3 : 1, bot, p.kind === 'summit' ? 3 : 1));
      inst('pk5poleb', () => new THREE.CylinderGeometry(0.3, 0.36, 0.14, 20), colM0, M4(p.x, 0.07, p.z));
      solids.push({ x: p.x, z: p.z, r: p.kind === 'summit' ? 0.4 : 0.3, pk: true });
    } else {
      const c = Math.cos(p.ry || 0), s2 = Math.sin(p.ry || 0), w = (p.r || p.rx) * 0.82, len = CH - p.top;
      for (const sd of [-1, 1]) { const ox = c * w * sd, oz = -s2 * w * sd;
        inst('pk5cab', () => new THREE.CylinderGeometry(0.018, 0.018, 1, 6), cabM, M4(p.x + ox, p.top + len / 2, p.z + oz, 0, 0, 0, 1, len, 1), { noShadow: true }); }
    }
    if (bot < 3.2) solids.push({ x: p.x, z: p.z, r: (p.r || Math.max(p.rx, p.rz)) + 0.1, pk: true });
  }
  // the next-piece marker and the landing puff
  { const mk = new THREE.Group(); mk.userData.dyn = true; mk.visible = false;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); ring.rotation.x = -Math.PI / 2; mk.add(ring);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), new THREE.MeshBasicMaterial({ color: 0xffd34a, toneMapped: false })); arrow.rotation.x = Math.PI; mk.add(arrow);
    add(mk); PK5.mark = mk; }
  { const pf = new THREE.Mesh(new THREE.RingGeometry(0.7, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xfff3d0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); pf.rotation.x = -Math.PI / 2; pf.userData.dyn = true; pf.visible = false; add(pf); PK5.puff = pf; }
  // the summit: a spinning gold trophy and a lit sign
  const S = PK5.list[PK5.list.length - 1];
  const cup = new THREE.Group(), toC = Math.atan2(PK5.cx - S.x, PK5.cz - S.z); cup.position.set(S.x + Math.sin(toC) * 1.25, S.top, S.z + Math.cos(toC) * 1.25);   // at the edge, so you land beside it
  cup.userData.dyn = true; add(cup); PK5.extra.push(cup);
  const colM = new THREE.MeshStandardMaterial({ color: 0x15171d, roughness: 0.3, metalness: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.3, 32), colM); base.position.y = 0.15; cup.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.6, 16), goldM); stem.position.y = 0.6; cup.add(stem);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), goldM); bowl.rotation.x = Math.PI; bowl.position.y = 1.32; cup.add(bowl);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 40), goldM); lip.rotation.x = Math.PI / 2; lip.position.y = 1.32; cup.add(lip);
  for (const sd of [-1, 1]) { const hh = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 24, Math.PI), goldM); hh.position.set(sd * 0.44, 1.12, 0); hh.rotation.z = sd * Math.PI / 2; cup.add(hh); }
  solids.push({ x: S.x, z: S.z, r: 0.5, lvl: 9 });
  PK5.cup = cup;
  PK5.extra.push(sign('SUMMIT', S.x, S.top + 3.0, S.z, '#ffd34a', 3.2, Math.atan2(PK5.cx - S.x, PK5.cz - S.z) + Math.PI));
  // the START arch: two gold posts you walk between, the sign up high
  const P0 = PK5.list[0], face = Math.atan2(P0.x - PK5.cx, P0.z - PK5.cz);
  const ax = P0.x + Math.sin(face) * 1.75, az = P0.z + Math.cos(face) * 1.75;
  for (const sd of [-1, 1]) { const px = ax + Math.cos(face) * sd * 1.35, pz = az - Math.sin(face) * sd * 1.35;
    inst('pk5post', () => new THREE.CylinderGeometry(0.06, 0.07, 1, 12), goldM, M4(px, 1.6, pz, 0, 0, 0, 1, 3.2, 1));
    inst('pk5postb', () => new THREE.SphereGeometry(0.12, 16, 10), goldM, M4(px, 3.25, pz), { noShadow: true });
    solids.push({ x: px, z: pz, r: 0.28 }); }
  sign('SKY RUN  ·  SPACE TO JUMP', ax, 3.0, az, '#5fe6d6', 3.4, face);
  { const s3 = sign('SKY RUN  ·  SPACE TO JUMP', ax, 3.0, az, '#5fe6d6', 3.4, face + Math.PI); void s3; }
  liftHL5();
  PK5.spin = t => { if (PK5.cup) PK5.cup.rotation.y = t * 0.0006; };
}

/* ---------- the High Limit express lift: a glass elevator from the Table Games room up to the High Limit balcony ---------- */
function liftHL5() {
  const x = -35.5, z = 0.45, hw = 1.1, Y = UP5, { brass } = mat5();
  const p = { x, z, bx: x, bz: z, rx: hw, rz: hw, ry: 0, top: 0.12, btop: 0.12, th: 0.2, kind: 'lift', ang: 0, mv: { type: 'lift', lo: 0.12, hi: Y + 0.02, dur: 3.2, fresh: false, u: 0, dir: 0, wait: 0 } };
  const goldM = new THREE.MeshStandardMaterial({ color: 0xf0c85a, metalness: 1, roughness: 0.22, emissive: 0x3a2600, emissiveIntensity: 0.5 });
  const g = new THREE.Group(); g.position.set(x, p.top, z); g.userData.dyn = true; add(g); p.obj = g;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.2, hw * 2), new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.35, metalness: 0.2 })); floor.position.y = -0.1; g.add(floor);
  const inlay = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 40), new THREE.MeshBasicMaterial({ color: 0xffd66b, toneMapped: false })); inlay.rotation.x = -Math.PI / 2; inlay.position.y = 0.006; g.add(inlay);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 0.06, 0.05, hw * 2 + 0.06), goldM); trim.position.y = -0.02; g.add(trim);
  // the shaft: gold posts, glass on three sides (open toward -z), a lit crown and a sign
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdfeef2, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const H = Y + 3.2;
  for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) inst('hl5post', () => new THREE.CylinderGeometry(0.05, 0.05, 1, 10), goldM, M4(x + px * (hw + 0.08), H / 2, z + pz * (hw + 0.08), 0, 0, 0, 1, H, 1));
  for (const [ox, oz, w, ry] of [[-(hw + 0.08), 0, hw * 2, Math.PI / 2], [hw + 0.08, 0, hw * 2, Math.PI / 2], [0, hw + 0.08, hw * 2, 0]]) {
    for (const [y0, y1] of [[0, Y - 0.25], [Y + 0.15, H]]) { const pn = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.16, y1 - y0), glass); pn.position.set(x + ox, (y0 + y1) / 2, z + oz); pn.rotation.y = ry; pn.renderOrder = 1; add(pn); }
    for (const yy of [0.04, Y - 0.25, Y + 0.15, H]) inst('hl5band', () => new THREE.BoxGeometry(1, 1, 1), goldM, M4(x + ox, yy, z + oz, 0, ry, 0, w + 0.2, 0.06, 0.06), { noShadow: true });
  }
  inst('hl5crown', () => new THREE.BoxGeometry(1, 1, 1), goldM, M4(x, H, z, 0, 0, 0, hw * 2 + 0.3, 0.12, hw * 2 + 0.3), { noShadow: true });
  solids.push({ x: x - hw - 0.08, z, rx: 0.08, rz: hw + 0.1, lvl: 0 }, { x: x + hw + 0.08, z, rx: 0.08, rz: hw + 0.1, lvl: 0 }, { x, z: z + hw + 0.08, rx: hw + 0.1, rz: 0.08, lvl: 0 });
  const face = Math.PI;   // signs face -z, into the Table Games room and along the balcony
  sign('HIGH LIMIT LIFT', x, 3.1, z - hw - 0.15, '#ffd66b', 2.4, face);
  sign('STEP ON TO RIDE UP', x, 2.5, z - hw - 0.15, '#e9c98a', 2.0, face);
  sign('LIFT  ·  STEP ON TO GO DOWN', x, Y + 2.7, z - hw - 0.15, '#e9c98a', 2.2, face);
  PK5.movers.push(p); PK5.lift = p; PK5.all = PK5.list.concat([p]);
}
