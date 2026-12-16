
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
    const top = 0.12 + i * 0.44, ry = -th + Math.PI / 2;
    const cp = i === 8 || i === 16;
    if (cp) L.push({ x, z, r: 1.35, top, th: 0.34, ry, kind: 'cp', n: i });
    else if (i % 5 === 0) L.push({ x, z, rx: 0.62, rz: 0.62, top, th: 1.24, ry, kind: 'pillar', n: i });   // a giant die
    else if (i % 7 === 3) L.push({ x, z, rx: 1.75, rz: 0.5, top, th: 0.26, ry, kind: 'beam', n: i });
    else L.push({ x, z, rx: 1.1 - (i % 3) * 0.1, rz: 0.9 - (i % 2) * 0.08, top, th: 0.18, ry, kind: 'step', n: i });   // cards: about 2 m x 1.7 m
  }
  // the summit: a round gold stage at the back of the dome
  { const th = -0.42 - (N + 1.25) * 0.405, [x, z] = at(th, 8.2); L.push({ x, z, r: 2.1, top: 0.12 + (N + 1) * 0.44, th: 0.5, ry: 0, kind: 'summit' }); }
  return L;
}
// is (x, z) on platform p (grown by m)?
function pkIn(p, x, z, m) {
  if (p.r) return Math.hypot(x - p.x, z - p.z) <= p.r + m;
  const dx = x - p.x, dz = z - p.z, c = Math.cos(p.ry), s = Math.sin(p.ry), lx = dx * c - dz * s, lz = dx * s + dz * c;
  return Math.abs(lx) <= p.rx + m && Math.abs(lz) <= p.rz + m;
}
// the highest platform top at (x, z) between lo and hi
function pkTopAt(x, z, lo, hi) { let b = null, bp = null; for (const p of PK5.list) if ((PK5.a > 0.5 || p.kind === 'start') && p.top >= lo && p.top <= hi && pkIn(p, x, z, 0.12) && (b == null || p.top > b)) { b = p.top; bp = p; } return bp; }
// push a body at height y out of the side of any platform it would walk into
function pkBlock(nx, nz, y) {
  for (const p of PK5.list) {
    if (PK5.a <= 0.5 && p.kind !== 'start') continue;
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
  const s = stairAt5(x, z), cand = [s ? stairH5(s, x) : 0]; if (inMezz5(x, z)) cand.push(UP5);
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
  // in the air: the side of a staircase is a wall
  const sw = (x, z) => { const st = stairAt5(x, z); return st && stairH5(st, x) > meY + PK_STEP; };
  if (sw(nx, nz)) { if (!sw(nx, mePos.z)) nz = mePos.z; else if (!sw(mePos.x, nz)) nx = mePos.x; else { nx = mePos.x; nz = mePos.z; } }
  pkVy -= PK_G * sec; let ny = meY + pkVy * sec;
  if (pkVy > 0) for (const p of PK5.list) { const b = p.top - p.th; if (meY + 1.6 <= b + 0.01 && ny + 1.6 > b && pkIn(p, nx, nz, -0.1)) { ny = b - 1.6; pkVy = 0; } }
  if (pkVy <= 0) {
    const l = pkLandAt(nx, nz, meY + 0.02, ny);
    if (l) { meY = l.y; pkAir = false; pkVy = 0; pkStand = l.p; pkLand = performance.now(); if (l.p) pkOnPad(l.p); else pkFell(); return [nx, nz]; }
  }
  meY = Math.max(0, ny); if (meY === 0) { pkAir = false; pkVy = 0; pkStand = null; pkFell(); }
  return [nx, nz];
}
function pkJumpNow() { if (!pkAir && me && !seated) pkJump = true; }
// does this frame need the jump physics? (a jump, a fall, standing on the course, or stepping onto its START pad)
function pkWant(nx, nz) { return pkJump || pkAir || !!pkStand || !!pkTopAt(nx, nz, meY - 0.05, meY + PK_STEP); }
// keep you where you are when walking starts again (unstick would otherwise drop you to the floor)
function pkHold() { if (pkStand && pkIn(pkStand, mePos.x, mePos.z, 0.12)) { meY = pkStand.top; return true; } if (pkAir) { const l = pkLandAt(mePos.x, mePos.z, meY + 0.02, -1); pkAir = false; pkVy = 0; pkStand = l && l.p; meY = l ? l.y : 0; return !!pkStand; } pkStand = null; return false; }
// walking to a table / the shop by clicking: step down off the course first
function pkDrop() { if (!pkStand && !pkAir) return; pkStand = null; pkAir = false; pkVy = 0; pkJump = false; if (PK5.run && PK5.run.done == null) PK5.run = null; pkHud();
  const s = stairAt5(mePos.x, mePos.z); meY = s ? stairH5(s, mePos.x) : inMezz5(mePos.x, mePos.z) && meY > UP5 - 0.6 ? UP5 : 0; const [x, z] = resolve(mePos.x, mePos.z, lvl5(meY)); mePos.set(x, 0, z); if (me) me.position.set(x, meY, z); }

/* ---------- the timed run ---------- */
function pkStart() { PK5.run = { t0: performance.now(), cp: null, fell: false }; pkHud(); if (opts.onParkour) opts.onParkour({ act: 'start' }); }
function pkOnPad(p) {
  const R = PK5.run;
  if (p.kind === 'start') { if (R && !R.done) { PK5.run = null; pkHud(); } return; }
  if (!R || R.done) return;
  R.fell = false;
  if (p.kind === 'cp' && (!R.cp || R.cp.n < p.n)) { R.cp = p; pkToast('Checkpoint ' + (p.n === 8 ? 1 : 2)); }
  if (p.kind === 'summit') { R.done = performance.now() - R.t0; pkToast('Summit! ' + pkFmt(R.done)); if (opts.onParkour) opts.onParkour({ act: 'finish', ms: Math.round(R.done) }); setTimeout(() => { if (PK5.run === R) { PK5.run = null; pkHud(); } }, 7000); }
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
    for (const o of PK5.fadeObjs) o.traverse(c => { if (c.material) [].concat(c.material).forEach(m => { if (m.userData.pkBase == null) { m.userData.pkBase = m.opacity; m.userData.pkDW = m.depthWrite; } m.transparent = true; PK5.fadeMats.add(m); }); });
    PK5.at = t; PK5.apply = -1;
  }
  const P0 = PK5.list[0], near = Math.hypot(mePos.x - P0.x, mePos.z - P0.z) < 7.5, onIt = meY > 0.3 && Math.hypot(mePos.x - PK5.cx, mePos.z - PK5.cz) < 13;
  const want = (PK5.run && PK5.run.done == null) || near || onIt || PK5.force ? 1 : 0, dt = Math.min(0.1, (t - PK5.at) / 1000); PK5.at = t;
  PK5.a = want ? Math.min(1, PK5.a + dt * 1.6) : Math.max(0, PK5.a - dt * 0.9);
  if (Math.abs(PK5.a - PK5.apply) < 0.004) return; PK5.apply = PK5.a;
  const vis = PK5.a > 0.01; for (const o of PK5.fadeObjs) o.visible = vis;
  for (const m of PK5.fadeMats) { m.opacity = m.userData.pkBase * PK5.a; m.depthWrite = m.userData.pkDW && PK5.a > 0.6; }
}
function stepPk(t) { if (PK5.spin) PK5.spin(t); if (PK5.list.length) pkFade(t); if (PK5.run && PK5.run.done == null && PK5.el) { const b = PK5.el.querySelector('b'); if (b) b.textContent = pkFmt(performance.now() - PK5.run.t0); } }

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
function parkour5() {
  PK5.list = pkLayout(); PK5.fadeObjs = null; PK5.extra = []; PK5.a = 0; pkStand = null; pkAir = false; pkVy = 0; pkJump = false; PK5.run = null;
  const CH = ceilH(), { brass } = mat5();
  const edgeM = new THREE.MeshBasicMaterial({ color: 0x5fe6d6, toneMapped: false });
  const goldM = new THREE.MeshStandardMaterial({ color: 0xf0c85a, metalness: 1, roughness: 0.2, emissive: 0x4a3000, emissiveIntensity: 0.5 });
  const cardEdge = new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.5 });
  const back = M.cardBack ? M.cardBack.clone() : cardEdge, cabM = brass.clone();
  const faces = [['A', '♠'], ['K', '♥'], ['Q', '♦'], ['J', '♣']].map(([r, su]) => pkCardFace(r, su));
  const chipSet = { start: ['#b3202c', 'START', 'SKY RUN'], cp1: ['#1d58b8', 'CHECKPOINT', '1'], cp2: ['#1d58b8', 'CHECKPOINT', '2'], summit: ['#c99a2e', 'SUMMIT', 'SKY RUN'] };
  const chipM = {}; for (const k in chipSet) { const [c, a, b] = chipSet[k], side = pkChipSide(c); chipM[k] = [side, pkChipTop(c, a, b), side]; }
  const stackM = [['#141414'], ['#6a2aa0'], ['#11663f']].map(([c]) => { const side = pkChipSide(c), top = new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }); return [side, top, top]; });
  if (!dieMats) dieMats = dieTex();
  const dieM = [dieMats[2], dieMats[3], dieMats[4], dieMats[1], dieMats[0], dieMats[5]].map(m => m.clone());
  let cardN = 0, cpN = 0, rnd = 11; const rr = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
  for (const p of PK5.list) {
    const y = p.top - p.th / 2, bot = p.top - p.th;
    if (p.kind === 'start' || p.kind === 'cp' || p.kind === 'summit') {
      const key = p.kind === 'cp' ? 'cp' + (++cpN) : p.kind;
      inst('pk5chip' + key, () => new THREE.CylinderGeometry(1, 1, 1, 64), chipM[key], M4(p.x, y, p.z, 0, p.ry || 0, 0, p.r, p.th, p.r));
      inst('pk5glowr', () => new THREE.TorusGeometry(1, 0.03, 4, 64), edgeM, M4(p.x, bot + 0.02, p.z, Math.PI / 2, 0, 0, p.r * 0.97, p.r * 0.97, 1), { noShadow: true });
      if (p.kind === 'cp') {   // a soft column of light marks each checkpoint
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.85, p.r * 0.95, 3.2, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0x5fe6d6, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
        beam.position.set(p.x, p.top + 1.6, p.z); beam.userData.dyn = true; add(beam); PK5.extra.push(beam);
      }
    } else if (p.kind === 'step') {   // a giant playing card lying on the air
      const k = cardN++ % 4;
      inst('pk5card', () => new THREE.BoxGeometry(1, 1, 1), cardEdge, M4(p.x, y, p.z, 0, p.ry, 0, p.rx * 2, p.th, p.rz * 2));
      inst('pk5face' + k, () => new THREE.PlaneGeometry(1, 1), faces[k], M4(p.x, p.top + 0.004, p.z, -Math.PI / 2, 0, p.ry + Math.PI / 2, p.rz * 2 - 0.04, p.rx * 2 - 0.04, 1), { noShadow: true });
      inst('pk5back', () => new THREE.PlaneGeometry(1, 1), back, M4(p.x, bot - 0.004, p.z, Math.PI / 2, 0, -p.ry, p.rx * 2 - 0.04, p.rz * 2 - 0.04, 1), { noShadow: true });
      inst('pk5glow', () => new THREE.BoxGeometry(1, 1, 1), edgeM, M4(p.x, bot + 0.01, p.z, 0, p.ry, 0, p.rx * 2 + 0.04, 0.025, p.rz * 2 + 0.04), { noShadow: true });
    } else if (p.kind === 'beam') {   // a long gold bar
      inst('pk5bar', () => new RoundedBoxGeometry(1, 1, 1, 2, 0.06), goldM, M4(p.x, y, p.z, 0, p.ry, 0, p.rx * 2, p.th, p.rz * 2));
      inst('pk5glow', () => new THREE.BoxGeometry(1, 1, 1), edgeM, M4(p.x, bot + 0.01, p.z, 0, p.ry, 0, p.rx * 2 + 0.04, 0.025, p.rz * 2 + 0.04), { noShadow: true });
    } else if (p.kind === 'pillar') {   // a giant die
      inst('pk5die', () => new RoundedBoxGeometry(1, 1, 1, 3, 0.1), dieM, M4(p.x, y, p.z, 0, p.ry, 0, p.rx * 2, p.th, p.rz * 2));
    }
    if (p.kind === 'start') continue;
    // low pieces stand on a sloppy stack of poker chips; high ones hang from two brass cables
    if (bot < 2.6) {
      const n = Math.max(1, Math.round(bot / 0.16)), h = bot / n, R0 = Math.min(0.55, (p.r || Math.min(p.rx, p.rz)) * 0.75), cm = (p.n || 0) % 3;
      for (let k = 0; k < n; k++) inst('pk5stack' + ((k + cm) % 3), () => new THREE.CylinderGeometry(1, 1, 1, 32), stackM[(k + cm) % 3], M4(p.x + (rr() - 0.5) * 0.06, h * (k + 0.5), p.z + (rr() - 0.5) * 0.06, 0, rr() * 6.28, 0, R0, h * 0.96, R0));
    } else {
      const c = Math.cos(p.ry || 0), s2 = Math.sin(p.ry || 0), w = (p.r || p.rx) * 0.82, len = CH - p.top;
      for (const sd of [-1, 1]) { const ox = c * w * sd, oz = -s2 * w * sd;
        inst('pk5cab', () => new THREE.CylinderGeometry(0.018, 0.018, 1, 6), cabM, M4(p.x + ox, p.top + len / 2, p.z + oz, 0, 0, 0, 1, len, 1), { noShadow: true }); }
    }
    if (bot < 2.3) solids.push({ x: p.x, z: p.z, r: (p.r || Math.max(p.rx, p.rz)) + 0.1, pk: true });
  }
  // the summit: a spinning gold trophy and a lit sign
  const S = PK5.list[PK5.list.length - 1];
  const cup = new THREE.Group(), toC = Math.atan2(PK5.cx - S.x, PK5.cz - S.z); cup.position.set(S.x + Math.sin(toC) * 1.25, S.top, S.z + Math.cos(toC) * 1.25);   // at the edge, so you land beside it cup.userData.dyn = true; add(cup); PK5.extra.push(cup);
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
  PK5.spin = t => { if (PK5.cup) PK5.cup.rotation.y = t * 0.0006; };
}
