
/* =====================================================================================================
   SKY RUN: a parkour course that spirals up around the Grand Wheel to a summit under the glass dome.
   Space jumps (anywhere on the floor). Platforms near the floor stand on columns, the rest hang from
   brass cables. Two checkpoints; press C to go back to your last one if you fall. Timed from the
   moment you leave the START pad until you land on the summit.
   ===================================================================================================== */
const PK5 = { list: [], cx: 0, cz: 11, cps: [], run: null, best: 0, el: null, top: [] };
let pkVy = 0, pkAir = false, pkJump = false, pkBase = 0, pkStand = null, pkLand = 0;
const PK_G = 21, PK_V = 7.4, PK_STEP = 0.36;   // gravity, jump speed (about 1.3 m high), how high you can step without jumping

function pkLayout() {
  const L = [], cx = PK5.cx, cz = PK5.cz, at = (th, r) => [cx + Math.sin(th) * r, cz + Math.cos(th) * r];
  // the START pad sits on the floor at the front left of the wheel
  { const [x, z] = at(-0.42, 10.2); L.push({ x, z, r: 1.45, top: 0.12, th: 0.12, ry: 0, kind: 'start' }); }
  const N = 22;
  for (let i = 1; i <= N; i++) {
    const th = -0.42 - i * 0.405, wob = [0, 0.9, -0.7, 0.3, -1.0, 0.7][i % 6], [x, z] = at(th, 8.6 + wob);
    const top = 0.12 + i * 0.5, ry = -th + Math.PI / 2;
    const cp = i === 8 || i === 16;
    if (cp) L.push({ x, z, r: 1.35, top, th: 0.34, ry, kind: 'cp', n: i });
    else if (i % 5 === 0) L.push({ x, z, r: 0.62, top, th: 0.5, ry, kind: 'pillar', n: i });
    else if (i % 7 === 3) L.push({ x, z, rx: 1.75, rz: 0.42, top, th: 0.26, ry, kind: 'beam', n: i });
    else L.push({ x, z, rx: 0.95 - (i % 3) * 0.12, rz: 0.78 - (i % 2) * 0.12, top, th: 0.3, ry, kind: 'step', n: i });
  }
  // the summit: a round gold stage at the back of the dome
  { const th = -0.42 - (N + 1.25) * 0.405, [x, z] = at(th, 8.2); L.push({ x, z, r: 2.1, top: 0.12 + (N + 1) * 0.5, th: 0.5, ry: 0, kind: 'summit' }); }
  return L;
}
// is (x, z) on platform p (grown by m)?
function pkIn(p, x, z, m) {
  if (p.r) return Math.hypot(x - p.x, z - p.z) <= p.r + m;
  const dx = x - p.x, dz = z - p.z, c = Math.cos(p.ry), s = Math.sin(p.ry), lx = dx * c - dz * s, lz = dx * s + dz * c;
  return Math.abs(lx) <= p.rx + m && Math.abs(lz) <= p.rz + m;
}
// the highest platform top at (x, z) between lo and hi
function pkTopAt(x, z, lo, hi) { let b = null, bp = null; for (const p of PK5.list) if (p.top >= lo && p.top <= hi && pkIn(p, x, z, 0.12) && (b == null || p.top > b)) { b = p.top; bp = p; } return bp; }
// push a body at height y out of the side of any platform it would walk into
function pkBlock(nx, nz, y) {
  for (const p of PK5.list) {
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
  const cand = [0]; if (inMezz5(x, z)) cand.push(UP5); const s = stairAt5(x, z); if (s) cand.push(stairH5(s, x));
  for (const c of cand) if (c >= to && c <= from && (best == null || c > best)) { best = c; bp = null; }
  return best == null ? null : { y: best, p: bp };
}
// one frame of vertical movement; nx, nz is where you're trying to go. Returns the allowed spot.
function pkMove(nx, nz, sec) {
  if (pkJump && !pkAir) { pkAir = true; pkVy = PK_V; pkBase = meY; if (pkStand && pkStand.kind === 'start') pkStart(); }
  pkJump = false;
  [nx, nz] = pkBlock(nx, nz, meY);
  if (!pkAir) {
    if (pkStand) {   // standing on a platform: stay on it, or step off and fall
      if (pkIn(pkStand, nx, nz, 0.12)) { meY = pkStand.top; return [nx, nz]; }
      const q = pkTopAt(nx, nz, meY - 0.75, meY + PK_STEP); if (q) { pkStand = q; meY = q.top; return [nx, nz]; }
      if (pkStand.kind === 'start') { pkStart(); }
      pkStand = null; if (meY > 0.13) { pkAir = true; pkVy = 0; pkBase = meY; } else meY = 0; return [nx, nz];
    }
    // on the floor, the stairs or the balcony: a parkour top within a small step counts too (the START pad)
    const q = pkTopAt(nx, nz, meY - 0.05, meY + PK_STEP); if (q) { pkStand = q; meY = q.top; pkOnPad(q); return [nx, nz]; }
    let y = surf5(nx, nz, meY);
    if (y == null) { y = surf5(nx, mePos.z, meY); if (y != null) nz = mePos.z; else { y = surf5(mePos.x, nz, meY); if (y != null) nx = mePos.x; else { nx = mePos.x; nz = mePos.z; y = meY; } } }
    meY = y; return [nx, nz];
  }
  // in the air
  pkVy -= PK_G * sec; let ny = meY + pkVy * sec;
  if (pkVy > 0) for (const p of PK5.list) { const b = p.top - p.th; if (meY + 1.6 <= b + 0.01 && ny + 1.6 > b && pkIn(p, nx, nz, -0.1)) { ny = b - 1.6; pkVy = 0; } }
  if (pkVy <= 0) {
    const l = pkLandAt(nx, nz, meY + 0.02, ny);
    if (l) { meY = l.y; pkAir = false; pkVy = 0; pkStand = l.p; pkLand = performance.now(); if (l.p) pkOnPad(l.p); else pkFell(); return [nx, nz]; }
  }
  meY = Math.max(0, ny); if (meY === 0) { pkAir = false; pkVy = 0; pkStand = null; pkFell(); }
  return [nx, nz];
}
function pkJumpNow() { if (!pkAir && me) pkJump = true; }

/* ---------- the timed run ---------- */
function pkStart() { PK5.run = { t0: performance.now(), cp: null, fell: false }; pkHud(); }
function pkOnPad(p) {
  const R = PK5.run;
  if (p.kind === 'start') { if (R && !R.done) { PK5.run = null; pkHud(); } return; }
  if (!R || R.done) return;
  R.fell = false;
  if (p.kind === 'cp' && (!R.cp || R.cp.n < p.n)) { R.cp = p; pkToast('Checkpoint ' + (p.n === 8 ? 1 : 2)); }
  if (p.kind === 'summit') { R.done = performance.now() - R.t0; pkToast('Summit! ' + pkFmt(R.done)); if (opts.onParkour) opts.onParkour(Math.round(R.done)); setTimeout(() => { if (PK5.run === R) { PK5.run = null; pkHud(); } }, 7000); }
  pkHud();
}
function pkFell() { const R = PK5.run; if (!R || R.done) return; R.fell = true; pkHud(); }
function pkBack() {   // C: back to your last checkpoint (or the start)
  const R = PK5.run; if (!R || R.done || !me) return false;
  const p = R.cp || PK5.list[0]; meY = p.top; mePos.set(p.x, 0, p.z); pkStand = p; pkAir = false; pkVy = 0; R.fell = false;
  if (!R.cp) PK5.run = null; me.position.set(p.x, meY, p.z); pkHud(); return true;
}
const pkFmt = ms => { const s = ms / 1000, m = Math.floor(s / 60); return (m ? m + ':' + String(Math.floor(s % 60)).padStart(2, '0') : Math.floor(s)) + '.' + String(Math.floor(ms % 1000 / 10)).padStart(2, '0'); };
function pkHud() {
  if (!mounted) return;
  let el = PK5.el; if (!el || !el.isConnected) { el = PK5.el = document.createElement('div'); el.className = 'pkhud'; mounted.appendChild(el); }
  const R = PK5.run; el.style.display = R ? '' : 'none'; if (!R) return;
  const t = R.done != null ? R.done : performance.now() - R.t0;
  el.innerHTML = '<small>SKY RUN</small><b>' + pkFmt(t) + '</b>' + (PK5.best ? '<small>Best ' + pkFmt(PK5.best) + '</small>' : '') +
    (R.fell ? '<em>Fell! <kbd>C</kbd> ' + (R.cp ? 'back to checkpoint' : 'start over') + '</em>' : R.done != null ? '<em>Summit reached</em>' : '');
}
function pkToast(t) { if (!mounted) return; const d = document.createElement('div'); d.className = 'pktoast'; d.textContent = t; mounted.appendChild(d); setTimeout(() => d.remove(), 2200); }
function stepPk() { if (PK5.run && PK5.run.done == null && PK5.el) { const b = PK5.el.querySelector('b'); if (b) b.textContent = pkFmt(performance.now() - PK5.run.t0); } }

/* ---------- building it ---------- */
function parkour5() {
  PK5.list = pkLayout(); pkStand = null; pkAir = false; PK5.run = null;
  const CH = ceilH(), { brass, glow } = mat5();
  const slabM = new THREE.MeshStandardMaterial({ color: 0x1d2029, roughness: 0.22, metalness: 0.35 });
  const topM = new THREE.MeshStandardMaterial({ color: 0x2b2f3a, roughness: 0.38, metalness: 0.15 });
  const edgeM = new THREE.MeshBasicMaterial({ color: 0x5fe6d6, toneMapped: false });
  const goldM = new THREE.MeshStandardMaterial({ color: 0xe8c46a, metalness: 1, roughness: 0.22, emissive: 0x3a2400, emissiveIntensity: 0.4 });
  const colM = new THREE.MeshStandardMaterial({ color: 0x15171d, roughness: 0.3, metalness: 0.4 });
  for (const p of PK5.list) {
    const y = p.top - p.th / 2, bot = p.top - p.th;
    if (p.r) {
      const key = p.kind === 'summit' || p.kind === 'start' ? 'pk5gold' : 'pk5cyl';
      inst(key + 's', () => new THREE.CylinderGeometry(1, 1, 1, 40), p.kind === 'start' ? colM : slabM, M4(p.x, y, p.z, 0, 0, 0, p.r, p.th, p.r));
      inst(key + 't', () => new THREE.CircleGeometry(1, 40), p.kind === 'summit' ? goldM : topM, M4(p.x, p.top + 0.004, p.z, -Math.PI / 2, 0, 0, p.r * 0.92, p.r * 0.92, 1), { noShadow: true });
      inst('pk5rim', () => new THREE.TorusGeometry(1, 0.045, 6, 48), p.kind === 'pillar' ? brass : goldM, M4(p.x, p.top - 0.01, p.z, Math.PI / 2, 0, 0, p.r, p.r, 1), { noShadow: true });
      inst('pk5glowr', () => new THREE.TorusGeometry(1, 0.03, 4, 48), edgeM, M4(p.x, bot + 0.02, p.z, Math.PI / 2, 0, 0, p.r * 0.97, p.r * 0.97, 1), { noShadow: true });
      if (p.kind === 'cp') inst('pk5cp', () => new THREE.TorusGeometry(1, 0.05, 6, 48), edgeM, M4(p.x, p.top + 0.02, p.z, Math.PI / 2, 0, 0, p.r * 0.7, p.r * 0.7, 1), { noShadow: true });
    } else {
      inst('pk5box', () => new THREE.BoxGeometry(1, 1, 1), slabM, M4(p.x, y, p.z, 0, p.ry, 0, p.rx * 2, p.th, p.rz * 2));
      inst('pk5boxt', () => new THREE.BoxGeometry(1, 1, 1), topM, M4(p.x, p.top - 0.01, p.z, 0, p.ry, 0, p.rx * 2 - 0.12, 0.03, p.rz * 2 - 0.12), { noShadow: true });
      inst('pk5lip', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(p.x, p.top - 0.03, p.z, 0, p.ry, 0, p.rx * 2 + 0.06, 0.05, p.rz * 2 + 0.06), { noShadow: true });
      inst('pk5glow', () => new THREE.BoxGeometry(1, 1, 1), edgeM, M4(p.x, bot + 0.01, p.z, 0, p.ry, 0, p.rx * 2 - 0.1, 0.03, p.rz * 2 - 0.1), { noShadow: true });
    }
    if (p.kind === 'start') continue;
    // low ones stand on a dark column, high ones hang from two brass cables
    if (bot < 2.6) inst('pk5col', () => new THREE.CylinderGeometry(1, 1, 1, 20), colM, M4(p.x, bot / 2, p.z, 0, 0, 0, Math.min(0.32, (p.r || p.rz) * 0.6), bot, Math.min(0.32, (p.r || p.rz) * 0.6)));
    else {
      const c = Math.cos(p.ry), s = Math.sin(p.ry), w = (p.r || p.rx) * 0.82, len = CH - p.top;
      for (const sd of [-1, 1]) { const ox = c * w * sd, oz = -s * w * sd;
        inst('pk5cab', () => new THREE.CylinderGeometry(0.018, 0.018, 1, 6), brass, M4(p.x + ox, p.top + len / 2, p.z + oz, 0, 0, 0, 1, len, 1), { noShadow: true }); }
    }
    if (bot < 2.3) solids.push({ x: p.x, z: p.z, r: (p.r || Math.max(p.rx, p.rz)) + 0.1, pk: true });
  }
  // the summit: a gold trophy and a lit sign
  const S = PK5.list[PK5.list.length - 1];
  const cup = new THREE.Group(); cup.position.set(S.x, S.top, S.z); add(cup);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.3, 32), colM); base.position.y = 0.15; cup.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.6, 16), goldM); stem.position.y = 0.6; cup.add(stem);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), goldM); bowl.rotation.x = Math.PI; bowl.position.y = 1.32; cup.add(bowl);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 40), goldM); lip.rotation.x = Math.PI / 2; lip.position.y = 1.32; cup.add(lip);
  for (const sd of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 24, Math.PI), goldM); h.position.set(sd * 0.44, 1.12, 0); h.rotation.z = sd * Math.PI / 2; cup.add(h); }
  solids.push({ x: S.x, z: S.z, r: 0.5, lvl: 9 });
  PK5.cup = cup;
  sign('SUMMIT', S.x, S.top + 3.0, S.z, '#ffd34a', 3.2, Math.atan2(PK5.cx - S.x, PK5.cz - S.z) + Math.PI);
  // the START pad: a lit sign on a brass stand
  const P0 = PK5.list[0], face = Math.atan2(P0.x - PK5.cx, P0.z - PK5.cz);
  const sx = P0.x + Math.sin(face) * 1.9, sz = P0.z + Math.cos(face) * 1.9;
  for (const sd of [-1, 1]) inst('pk5post', () => new THREE.CylinderGeometry(0.05, 0.05, 1, 10), brass, M4(sx + Math.cos(face) * sd * 1.1, 1.3, sz - Math.sin(face) * sd * 1.1, 0, 0, 0, 1, 2.6, 1));
  solids.push({ x: sx, z: sz, rx: 1.2, rz: 0.2, box: true });
  sign('SKY RUN  ·  SPACE TO JUMP', sx, 2.75, sz, '#5fe6d6', 3.4, face);
  PK5.spin = t => { if (PK5.cup) PK5.cup.rotation.y = t * 0.0006; };
}
// guests and nav never step on the course; lift it out of resolve() when it's you moving
