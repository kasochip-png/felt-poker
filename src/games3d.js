/* =====================================================================================================
   FELT new games on the floor (3D). Two "New Games" corners either side of the Grand Wheel:
   left: Baccarat and Sic Bo tables; right: an arcade row (Plinko, Crash, Hi-Lo, Keno, Scratch-Offs),
   a bank of Jacks-or-Better video poker machines and an upright Money Wheel (Big Six).
   Every piece is a pick with userData { kind: 'ng', game } and opens its game screen (games-ui.js).
   Move a piece by editing NG5 below: x, z are its center; everything faces the front doors (+z).
   ===================================================================================================== */
const NG5 = [
  { game: 'baccarat', x: -42.5, z: 10.5 },
  { game: 'sicbo', x: -30, z: 10.5 },
  { game: 'plinko', x: 27.15, z: 22.5 },
  { game: 'hilo', x: 28.7, z: 22.5 },
  { game: 'keno', x: 30.25, z: 22.5 },
  { game: 'scratch', x: 31.8, z: 22.5 },
  { game: 'stacker', x: 33.35, z: 22.5 }, { game: 'toss', x: 34.9, z: 22.5 },
  { game: 'vpoker', x: -37.7, z: 29.5, n: 0 }, { game: 'vpoker', x: -36.2, z: 29.5, n: 1 }, { game: 'vpoker', x: -34.7, z: 29.5, n: 2 }, { game: 'vpoker', x: -33.2, z: 29.5, n: 3 },   // moved right so the High Roller doors stand clear
  { game: 'six', x: -29.5, z: 27.5 }
];
const NG5_SIGNS = [['ARCADE  ·  SKILL GAMES', 30.25, 22.2, '#7fd6ff'], ['HORSE RACES  ·  TURF CLUB  \u25B6', 12, 24.2, '#3ddc84', 1, 'old']];   // [text, x, z, color, one-sided]
STAND.ng = [0, 2.1];
const NG_TITLE = { baccarat: 'BACCARAT', sicbo: 'SIC BO', plinko: 'PLINKO', crash: 'BLAST OFF', hilo: 'HI-LO', keno: 'KENO', scratch: 'SCRATCH-OFFS', vpoker: 'VIDEO POKER', six: 'MONEY WHEEL', vslot: 'VIDEO SLOTS', race: 'RACE BOOK', stacker: 'CHIP STACKER', toss: 'CHIP SHUFFLE' };
const NG_COL = { plinko: '#ff6b9d', crash: '#ffb02e', hilo: '#3ddc84', keno: '#5fb0ff', scratch: '#c38cff', vpoker: '#ffe46b', stacker: '#5fe6d6', toss: '#ff9f3d' };
function ngGroup(L) {
  const g = tableGroup(L.x, L.z, { kind: 'ng', game: L.game, label: NG_TITLE[L.game], y: L.y || 0, lvl: L.lvl || 0 });
  // turned pieces (L.ry): seats and the spot you walk to turn with them
  if (L.ry) { const a = L.ry, s = STAND.ng; g.rotation.y = a; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone(); g.userData.stand = [s[0] * Math.cos(a) + s[1] * Math.sin(a), -s[0] * Math.sin(a) + s[1] * Math.cos(a)]; }
  return g;
}
function ngLabel(txt, col, w, h, sub) {
  return canvasTex(w || 512, h || 128, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#15101c'); gr.addColorStop(1, '#07060a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(6, 6, W - 12, H - 12);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 22; g.fillStyle = '#fff';
    let fs = Math.round(H * (sub ? 0.4 : 0.52)); g.font = '900 ' + fs + 'px Inter, Arial'; while (g.measureText(txt).width > W - 40 && fs > 16) { fs -= 2; g.font = '900 ' + fs + 'px Inter, Arial'; }
    g.fillText(txt, W / 2, sub ? H * 0.4 : H / 2 + 2);
    if (sub) { g.shadowBlur = 0; g.fillStyle = col; g.font = '700 ' + Math.round(H * 0.17) + 'px Inter, Arial'; g.fillText(sub, W / 2, H * 0.77); }
  });
}
const glowM = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(c), toneMapped: false });

// ---------- Baccarat: a classic kidney table with PLAYER / BANKER / TIE arcs, a shoe and a lit scoreboard ----------
function bacLayoutTex() {
  return canvasTex(1024, 560, (g, w, h) => {
    const base = new THREE.Color(0x0f4a3a); g.fillStyle = '#' + base.getHexString(); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 7000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const cx = w / 2, cy = -h * 0.55, arc = (r, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(cx, cy, r, Math.PI * 0.16, Math.PI * 0.84); g.stroke(); };
    arc(h * 1.0, '#e9bd55', 5); arc(h * 1.18, '#e9bd55', 3); arc(h * 1.36, '#e9bd55', 5);
    // the two boxes the hands are dealt to, and the pair bets either side of TIE
    const hand = (x, t, col) => { g.strokeStyle = col; g.lineWidth = 4; g.strokeRect(x - 112, 92, 224, 112); g.fillStyle = col; g.font = '700 24px Georgia'; g.fillText(t, x, 78); };
    hand(cx - 190, 'PLAYER', '#a8d0ff'); hand(cx + 190, 'BANKER', '#ffb0a8');
    const pair = (x, t, col) => { g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.ellipse(x, 275, 58, 42, 0, 0, 7); g.stroke(); g.fillStyle = col; g.font = '700 19px Georgia'; g.fillText(t, x, 262); g.fillText('PAIR', x, 281); g.font = '700 15px Georgia'; g.fillText('11 TO 1', x, 299); };
    pair(cx - 170, 'PLAYER', '#a8d0ff'); pair(cx + 170, 'BANKER', '#ffb0a8');
    const band = (r, txt, col) => { for (let k = 0; k < 3; k++) { const a = Math.PI * (0.32 + k * 0.18); g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a - Math.PI / 2); g.fillStyle = col; g.font = '700 30px Georgia'; g.fillText(txt, 0, 0); g.restore(); } };
    band(h * 1.09, 'TIE 8 TO 1', '#9ff0c0'); band(h * 1.27, 'BANKER', '#ffb0a8'); band(h * 1.45, 'PLAYER', '#a8d0ff');
    g.fillStyle = '#e9bd55'; g.font = '700 30px Cinzel, Georgia'; g.fillText('BACCARAT', cx, 132, 130);
    g.font = '600 15px Georgia'; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('BANKER PAYS', cx, 162); g.fillText('0.95 TO 1', cx, 180);
  });
}
function ngBaccarat(L) {
  const g = ngGroup(L), P = g.userData.P, W = 4.3, D = 2.4;
  decal(M.contact, L.x, L.z, W + 2.2, D + 2.2);
  const shape = new THREE.Shape(); shape.moveTo(-W / 2, -D / 2 + 0.3); shape.lineTo(W / 2, -D / 2 + 0.3); shape.absarc(0, -D / 2 + 0.3 - 0.0, W / 2, 0, Math.PI, false);
  // a D-shaped (half-moon) top: straight dealer edge at the back, the round edge toward the players
  const top = new THREE.Shape(); top.moveTo(-W / 2, 0); top.absarc(0, 0, W / 2, Math.PI, 0, false); top.lineTo(-W / 2, 0);   // the arc runs through -y, so after the turn it faces the players (+z), where the rail is
  const geo = new THREE.ExtrudeGeometry(top, { depth: 0.08, bevelEnabled: false, curveSegments: 48 }); fitUV(geo, -W / 2, W / 2, -W / 2, 0);
  const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.95, map: bacLayoutTex() })); cloth.rotation.x = -Math.PI / 2; cloth.position.set(0, 0.92, -0.9); g.add(cloth);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(top, { depth: 0.5, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, curveSegments: 48 }), M.wood); body.rotation.x = -Math.PI / 2; body.position.set(0, 0.4, -0.9); body.scale.set(1.02, 1.02, 1); g.add(body);
  const pts = []; for (let i = 0; i <= 80; i++) { const a = Math.PI - i / 80 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * (W / 2 + 0.04), 0, -0.9 + Math.sin(a) * (W / 2 + 0.04))); }
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.13, 12, false), M.leather); rail.position.y = 1.02; g.add(rail);
  trimAlong(g, pts.map(p => new THREE.Vector3(p.x * 0.97, 0, -0.9 + (p.z + 0.9) * 0.97)), false, [], 1.0);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 0.4, 32), M.leather); ped.position.set(0, 0.2, 0.2); g.add(ped);
  // dealer gear: chip rack, the shoe, a discard holder and cards on the PLAYER and BANKER boxes
  const rack = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.08, 0.34, 3, 0.03), M.dark); rack.position.set(0, 1.0, -0.72); g.add(rack);
  for (let k = 0; k < 6; k++) chipStack(P, -0.55 + k * 0.22, -0.72, 8, k, 1.03);
  const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.18, 0.5, 3, 0.03), new THREE.MeshPhysicalMaterial({ color: 0x1a1a1f, roughness: 0.2, clearcoat: 1 })); shoe.position.set(1.25, 1.06, -0.62); shoe.rotation.x = -0.12; g.add(shoe);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.08), M.gold); lip.position.set(1.25, 1.04, -0.35); g.add(lip);
  const disc = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.14, 0.4, 2, 0.02), new THREE.MeshPhysicalMaterial({ color: 0xdfe6ee, transmission: 0.6, roughness: 0.1, transparent: true, opacity: 0.5 })); disc.position.set(-1.25, 1.03, -0.62); g.add(disc);
  card(g, -0.94, -0.33, 0, true, 0.995); card(g, -0.65, -0.33, 0, true, 0.995); card(g, 0.65, -0.33, 0, true, 0.995); card(g, 0.94, -0.33, 0, true, 0.995);
  chipStack(P, -1.2, 0.75, 4, 1, 0.98); chipStack(P, 0.1, 1.05, 3, 2, 0.98); chipStack(P, 1.3, 0.7, 6, 0, 0.98);
  g.userData.seats = []; g.userData.dealer = [0, -1.75];
  for (let i = 0; i < 5; i++) { const a = Math.PI * (0.18 + i * 0.16), cx = Math.cos(a) * (W / 2 + 0.75), cz = -0.9 + Math.sin(a) * (W / 2 + 0.75); chair(P, cx, cz, Math.atan2(cx, cz + 0.9) + Math.PI); g.userData.seats.push([cx, cz]); }
  // a lit roadmap scoreboard on a brass post behind the dealer (the "big road" players watch)
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.95), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(512, 286, (c, w, h) => {
    c.fillStyle = '#05070c'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9bd55'; c.font = '800 26px Inter'; c.textAlign = 'center'; c.fillText('BACCARAT · ROADMAP', w / 2, 30);
    c.strokeStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i <= 18; i++) { c.beginPath(); c.moveTo(16 + i * 26.6, 48); c.lineTo(16 + i * 26.6, 48 + 6 * 37); c.stroke(); } for (let j = 0; j <= 6; j++) { c.beginPath(); c.moveTo(16, 48 + j * 37); c.lineTo(16 + 18 * 26.6, 48 + j * 37); c.stroke(); }
    let col = 0, row = 0, last = ''; for (let k = 0; k < 70 && col < 18; k++) { const r = Math.random(), x = r < 0.46 ? 'b' : r < 0.91 ? 'p' : 't'; if (x !== last && last && x !== 't') { col++; row = 0; } else if (last) row++; if (row > 5) { col++; row = 0; } last = x === 't' ? last : x;
      c.beginPath(); c.arc(16 + col * 26.6 + 13.3, 48 + row * 37 + 18.5, 10, 0, 7); c.lineWidth = 4; c.strokeStyle = x === 'b' ? '#ff5a4f' : x === 'p' ? '#4f9bff' : '#3ddc84'; c.stroke(); }
  }) }));
  road.position.set(0, 2.55, -1.95); g.add(road);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 0.06), M.gold); frame.position.set(0, 2.55, -1.99); g.add(frame);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.1, 10), M.gold); post.position.set(0, 1.05, -2.0); g.add(post);
  hoverRing(g, W / 2 + 1.0, D / 2 + 1.2); decal(M.pool, L.x, L.z, 8, 6, 0.005);
  shadowy(g); return g;
}

// ---------- Sic Bo: a red-cloth table, a glass dice shaker that pops every few seconds, totals lit underneath ----------
// every printed box on the cloth: [bet, x, y, w, h] on a 1024 x 512 canvas. casino5.js turns the same list into chip spots.
const SB_BOXES = (() => {
  const L = [['small', 14, 14, 170, 100], ['odd', 190, 14, 120, 100], ['anytriple', 316, 14, 392, 100], ['even', 714, 14, 120, 100], ['big', 840, 14, 170, 100]], W = 996;
  for (let i = 1; i <= 6; i++) { L.push(['r' + i, 14 + (i - 1) * W / 6, 122, W / 6, 72]); L.push(['d' + i, 14 + (i - 1) * W / 6, 278, W / 6, 68]); L.push(['n' + i, 14 + (i - 1) * W / 6, 430, W / 6, 70]); }
  for (let t = 4; t <= 17; t++) L.push(['t' + t, 14 + (t - 4) * W / 14, 200, W / 14, 72]);
  let k = 0; for (let a = 1; a <= 6; a++) for (let b = a + 1; b <= 6; b++) L.push(['c' + a + b, 14 + k++ * W / 15, 352, W / 15, 72]);
  return L;
})();
function sbLayoutTex() {
  const PAY = (window.FELT_GAMES && window.FELT_GAMES.SICBO.TOTAL) || {};
  return canvasTex(2048, 1024, (g, w, h) => {
    g.fillStyle = '#7a1f17'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 12000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    g.scale(2, 2); g.strokeStyle = '#ffd9a8'; g.lineWidth = 2; g.textAlign = 'center'; g.textBaseline = 'middle';
    const txt = (t, x, y, f, c, mw) => { g.fillStyle = c || '#fff3e0'; g.font = f; g.fillText(t, x, y, mw); };
    // a printed die: ivory square, dark pips (the one is red)
    const die = (n, x, y, s) => { g.fillStyle = '#fbf3e2'; g.beginPath(); g.roundRect(x - s / 2, y - s / 2, s, s, s * 0.18); g.fill(); const q = s * 0.26, P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }[n];
      g.fillStyle = n === 1 ? '#c4121f' : '#1b1512'; for (const [px, py] of P) { g.beginPath(); g.arc(x + px * q, y + py * q, s * (n === 1 ? 0.15 : 0.095), 0, 7); g.fill(); } };
    for (const [k, x, y, bw, bh] of SB_BOXES) {
      g.strokeRect(x, y, bw, bh); const mx = x + bw / 2, my = y + bh / 2, n = +k.slice(1), gold = '#ffe08a';
      if (k === 'small' || k === 'big') { txt(k.toUpperCase(), mx, y + 40, '900 40px Georgia'); txt(k === 'small' ? '4 TO 10' : '11 TO 17', mx, y + 68, '700 15px Georgia'); txt('PAYS 1 TO 1', mx, y + 86, '700 12px Georgia', gold); }
      else if (k === 'odd' || k === 'even') { txt(k.toUpperCase(), mx, y + 46, '900 32px Georgia'); txt('PAYS 1 TO 1', mx, y + 80, '700 12px Georgia', gold); }
      else if (k === 'anytriple') { txt('ANY TRIPLE', mx, y + 46, '900 38px Georgia', gold); txt('PAYS 30 TO 1', mx, y + 80, '700 14px Georgia', gold); }
      else if (k[0] === 'r') { for (let i = -1; i <= 1; i++) die(n, mx + i * 36, y + 30, 31); txt('180 TO 1', mx, y + 60, '700 13px Georgia', gold); }
      else if (k[0] === 't') { txt(k.slice(1), mx, y + 30, '900 34px Georgia'); txt((PAY[n] || '') + ' TO 1', mx, y + 59, '700 12px Georgia', gold); }
      else if (k[0] === 'd') { die(n, mx - 20, y + 28, 32); die(n, mx + 20, y + 28, 32); txt('11 TO 1', mx, y + 57, '700 13px Georgia', gold); }
      else if (k[0] === 'c') { die(+k[1], mx - 15, y + 28, 26); die(+k[2], mx + 15, y + 28, 26); txt('6 TO 1', mx, y + 59, '700 12px Georgia', gold); }
      else { die(n, mx - 34, my, 48); txt('SINGLE', mx + 34, my - 9, '700 14px Georgia'); txt('1 \u00B7 2 \u00B7 3 TO 1', mx + 34, my + 11, '700 10px Georgia', gold); }
    }
  });
}
// the three dice in the shaker: they pop now and then on an empty table, and show your real roll when you play
const SB3 = { hold: false, want: null, t0: 0, roll(d) { SB3.want = d.slice(); SB3.t0 = performance.now(); needs = true; } };
const SB_UP = { 1: [-1, 0], 2: [2, 0], 3: [0, 1], 4: [0, -1], 5: [0, 0], 6: [1, 0] };   // quarter turns (x, z) that bring each face up
function ngSicbo(L) {
  const g = ngGroup(L), P = g.userData.P, W = 3.6, D = 2.0, BK = 0.3;   // BK: extra depth behind the cloth for the shaker
  decal(M.contact, L.x, L.z, W + 2, D + 2);
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, 0.8, D + BK, 4, 0.12), M.wood); body.position.set(0, 0.5, -BK / 2); g.add(body);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, D - 0.5), new THREE.MeshStandardMaterial({ roughness: 0.9, map: sbLayoutTex() })); cloth.rotation.x = -Math.PI / 2; cloth.position.set(0, 0.905, 0.1); g.add(cloth);
  const pts = rrShape(W + 0.02, D + BK + 0.02, 0.2).getSpacedPoints(100).map(p => new THREE.Vector3(p.x, 0, -p.y - BK / 2));
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 140, 0.1, 10, true), M.leather); rail.position.y = 0.98; g.add(rail);
  // the shaker: a brass base and a glass dome with three dice inside
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.14, 32), M.gold); base.position.set(0, 1.0, -0.94); g.add(base);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.29, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transmission: 0.9, transparent: true, opacity: 0.35, depthWrite: false })); dome.position.set(0, 1.07, -0.94); g.add(dome);
  const dm = dieTex(), dice = [0, 1, 2].map(i => { const d = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.1, 0.1, 2, 0.015), [dm[2], dm[3], dm[4], dm[1], dm[0], dm[5]]); d.position.set(-0.13 + i * 0.13, 1.14, -0.94 + (i === 1 ? 0.08 : -0.05)); d.scale.setScalar(1.2); d.userData.dyn = true; g.add(d); return d; });
  // a strip of lights under the totals that chases while the dice shake
  const strip = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 0.03, 0.03), glowM('#ffb46b')); strip.position.set(0, 0.92, 0.95); g.add(strip);
  let t0 = 0; const Q = new THREE.Quaternion(), QY = new THREE.Quaternion(), UY = new THREE.Vector3(0, 1, 0);
  anim.push(t => {
    if (SB3.want) {   // a real roll: shake, then settle on the numbers the server rolled
      const u = (performance.now() - SB3.t0) / 1150;
      dice.forEach((d, i) => { if (u < 1) { d.position.y = 1.14 + Math.abs(Math.sin(u * Math.PI * 5 + i)) * 0.13 * (1 - u * 0.6); d.rotation.set(u * 19 + i, u * 15 + i * 2, u * 11); }
        else { const [a, b] = SB_UP[SB3.want[i]]; d.position.y = 1.14; Q.setFromEuler(new THREE.Euler(a * Math.PI / 2, 0, b * Math.PI / 2)); d.quaternion.copy(QY.setFromAxisAngle(UY, 0.3 - i * 0.35)).multiply(Q); } });
      if (u < 1.2) needs = true; if (SB3.hold) return; if (u > 6) SB3.want = null; return;
    }
    if (SB3.hold) return;
    const k = (t % 6000) / 6000;
    if (k < 0.18) { const s = k / 0.18; dice.forEach((d, i) => { d.position.y = 1.14 + Math.abs(Math.sin(s * Math.PI * 6 + i)) * 0.1; d.rotation.set(s * 20 + i, s * 16 + i * 2, s * 12); }); strip.material.color.setHSL(0.08, 1, 0.45 + 0.25 * Math.sin(t / 60)); }
    else if (t0 !== Math.floor(t / 6000)) { t0 = Math.floor(t / 6000); dice.forEach(d => { d.position.y = 1.14; d.rotation.set(Math.floor(Math.random() * 4) * Math.PI / 2, Math.random() * 6, Math.floor(Math.random() * 4) * Math.PI / 2); }); strip.material.color.set('#ffb46b'); }
  });
  chipStack(P, -1.2, 0.35, 5, 3, 0.92); chipStack(P, 1.0, 0.5, 3, 4, 0.92); chipStack(P, 0.2, 0.6, 4, 1, 0.92);
  g.userData.seats = []; g.userData.dealer = [0, -1.75];
  for (let i = 0; i < 4; i++) { const cx = -1.3 + i * 0.87; chair(P, cx, 1.55, Math.PI); g.userData.seats.push([cx, 1.55]); }
  hoverRing(g, W / 2 + 1.0, D / 2 + 1.2); decal(M.pool, L.x, L.z, 7, 5, 0.005);
  shadowy(g); return g;
}

// ---------- arcade cabinets: tall cabinets with a lit marquee, a live screen (or a real peg board) and LED edges ----------
function ngScreen(game, draw, fps) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  let last = -1e9; draw(c, 4200); tex.needsUpdate = true;
  if (fps && !lite) anim.push(t => { if (t - last < 1000 / fps) return; last = t; draw(c, t); tex.needsUpdate = true; });
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
function crashDraw(c, t) {
  const W = 256, H = 192, k = (t % 9000) / 9000, crash = 1.6 + 5.4 * ((Math.floor(t / 9000) * 7919 + 13) % 97) / 97;
  c.fillStyle = '#070b16'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.08)'; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(0, i * H / 5); c.lineTo(W, i * H / 5); c.stroke(); }
  const ms = k * 9000, x = Math.min(crash, Math.exp(0.00022 * ms)), dead = x >= crash;
  c.beginPath(); c.moveTo(10, H - 12); for (let s = 0; s <= ms; s += 120) { const v = Math.min(crash, Math.exp(0.00022 * s)); c.lineTo(10 + s / 9000 * (W - 20), H - 12 - (v - 1) / 7 * (H - 40)); } c.strokeStyle = dead ? '#ff5a4f' : '#ffd75e'; c.lineWidth = 4; c.stroke();
  c.fillStyle = dead ? '#ff5a4f' : '#fff'; c.font = '900 40px Inter, Arial'; c.textAlign = 'center'; c.fillText(x.toFixed(2) + '×', W / 2, 62);
  c.font = '800 14px Inter, Arial'; c.fillStyle = dead ? '#ff8c84' : '#ffd75e'; c.fillText(dead ? 'CRASHED' : 'CASH OUT!', W / 2, 86);
}
function hiloDraw(c, t) {
  const W = 256, H = 192, n = Math.floor(t / 2500), r = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'][(n * 5) % 13], s = ['♠', '♥', '♦', '♣'][n % 4];
  c.fillStyle = '#0a2418'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fbf6ea'; c.beginPath(); c.roundRect(88, 28, 80, 112, 8); c.fill(); c.fillStyle = s === '♥' || s === '♦' ? '#c3101c' : '#15171b'; c.font = '900 40px Georgia'; c.textAlign = 'center'; c.fillText(r, 128, 78); c.font = '900 30px Georgia'; c.fillText(s, 128, 116);
  c.fillStyle = '#3ddc84'; c.font = '900 22px Inter'; c.fillText('▲ HIGHER', 128, 20 + 0 * H); c.fillStyle = '#ff6b5f'; c.fillText('▼ LOWER', 128, 172);
}
// attract screens for the skill cabinets
function stackDraw(c, t) {
  const W = 256, H = 192, cyc = 9000, u = (t % cyc) / cyc, n = Math.floor(u * 14), cols = ['#b3202c', '#1d58b8', '#11663f', '#c99a2e', '#6a2aa0', '#e8e1d0'];
  c.fillStyle = '#0b1424'; c.fillRect(0, 0, W, H);
  let w = 120, x = W / 2;
  for (let i = 0; i <= n; i++) { const y = H - 20 - i * 9, off = i ? ((i * 37) % 9 - 4) : 0; if (i) { w = Math.max(40, w - Math.abs(off)); x += off / 2; }
    c.fillStyle = cols[i % 6]; c.beginPath(); c.ellipse(x, y, w / 2, 8, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#fff8'; c.lineWidth = 1.5; c.stroke(); }
  const sx = W / 2 + Math.sin(t / 260) * 80; c.fillStyle = cols[(n + 1) % 6]; c.beginPath(); c.ellipse(sx, H - 44 - n * 9, w / 2, 8, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#5fe6d6'; c.font = '900 22px Inter, Arial'; c.textAlign = 'center'; c.fillText('STACK IT!', W / 2, 26); c.fillStyle = '#cfc8b8'; c.font = '700 12px Inter, Arial'; c.fillText('FREE · SKILL', W / 2, 44);
}
function tossDraw(c, t) {
  const W = 256, H = 192, u = (t % 3000) / 3000; c.fillStyle = '#2a1608'; c.fillRect(0, 0, W, H); c.fillStyle = '#0f5a43'; c.fillRect(40, 8, W - 80, H - 12);
  [['#e8e1d0', 40], ['#1d58b8', 30], ['#b3202c', 20], ['#c99a2e', 10]].forEach(([col, r]) => { c.fillStyle = col; c.beginPath(); c.arc(W / 2, 46, r, 0, 7); c.fill(); });
  const e = 1 - Math.pow(1 - Math.min(1, u * 1.4), 2), y = H - 24 - e * (H - 24 - 50), x = W / 2 + Math.sin(u * 3) * 10;
  c.fillStyle = '#6a2aa0'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#ff9f3d'; c.font = '900 20px Inter, Arial'; c.textAlign = 'center'; c.fillText('SLIDE IT!', W / 2, H - 6);
}
function kenoDraw(c, t) {
  const W = 256, H = 192, n = Math.floor(t / 400) % 24, seed = Math.floor(t / 9600);
  c.fillStyle = '#081226'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
  const lit = new Set(); let s = seed * 9301 + 49297; for (let i = 0; i < Math.min(n, 20); i++) { s = (s * 9301 + 49297) % 233280; lit.add(1 + Math.floor(s / 233280 * 80)); }
  for (let i = 0; i < 80; i++) { const x = 14 + (i % 10) * 25, y = 14 + Math.floor(i / 10) * 21.5; c.fillStyle = lit.has(i + 1) ? '#ffc93d' : '#1a2a4a'; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); c.fillStyle = lit.has(i + 1) ? '#1a1205' : '#7f93b8'; c.font = '800 9px Inter'; c.fillText(i + 1, x, y + 1); }
}
function vpDraw(c, t) {
  const W = 256, H = 192, n = Math.floor(t / 3000);
  c.fillStyle = '#0b1a5a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe46b'; c.font = '800 10px Inter'; c.textAlign = 'left';
  ['ROYAL FLUSH 800', 'STRAIGHT FLUSH 50', '4 OF A KIND 25', 'FULL HOUSE 9', 'FLUSH 6', 'STRAIGHT 4'].forEach((x, i) => c.fillText(x, 12 + (i % 2) * 124, 16 + Math.floor(i / 2) * 14));
  for (let i = 0; i < 5; i++) { const x = 12 + i * 47; c.fillStyle = '#fbf6ea'; c.beginPath(); c.roundRect(x, 70, 42, 62, 5); c.fill(); const r = 'AKQJT98765432'[(n * 3 + i * 7) % 13], s = '♠♥♦♣'[(n + i * 3) % 4]; c.fillStyle = s === '♥' || s === '♦' ? '#c3101c' : '#15171b'; c.font = '900 18px Georgia'; c.textAlign = 'center'; c.fillText(r === 'T' ? '10' : r, x + 21, 96); c.fillText(s, x + 21, 120); c.textAlign = 'left';
    if ((n + i) % 3 === 0) { c.fillStyle = '#ffe46b'; c.font = '900 10px Inter'; c.fillText('HELD', x + 6, 146); } }
  c.fillStyle = '#9fb3ff'; c.font = '900 14px Inter'; c.textAlign = 'center'; c.fillText('JACKS OR BETTER', W / 2, 176);
}
function ngCabinet(L) {
  const g = ngGroup(L), col = NG_COL[L.game], cab = slotMaterials().cab, trim = slotMaterials().trim, Wd = 1.36;
  decal(M.contact, L.x, L.z, 2.2, 2.0, (L.y || 0) + 0.02);
  const box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r || 0.05);
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(box(Wd + 0.06, 0.18, 1.0, 0.04), slotMaterials().well, 0, 0.09, 0);
  part(box(Wd, 1.0, 0.86), cab, 0, 0.68, -0.02);
  part(box(Wd - 0.06, 0.1, 0.42, 0.03), cab, 0, 1.22, 0.32, 0.3);                                           // button deck
  for (let i = 0; i < 3; i++) part(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), i === 1 ? glowM(col) : glowM('#ffe7b0'), -0.3 + i * 0.3, 1.29, 0.36, 0.3);
  part(box(Wd, 1.25, 0.6), cab, 0, 1.86, -0.15);                                                            // head
  const marq = part(new THREE.PlaneGeometry(Wd - 0.08, 0.4), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(NG_TITLE[L.game], col, 512, 150) }), 0, 2.72, 0.02);
  part(box(Wd, 0.5, 0.5), cab, 0, 2.72, -0.24);
  for (const sx of [-1, 1]) part(new THREE.BoxGeometry(0.03, 2.6, 0.03), glowM(col), sx * (Wd / 2 + 0.005), 1.6, 0.42);
  part(new THREE.BoxGeometry(Wd - 0.04, 0.03, 0.03), trim, 0, 1.24, 0.53);
  if (L.game === 'plinko') {
    // a real peg board behind glass with a chip bouncing down it
    const bd = part(new THREE.PlaneGeometry(Wd - 0.18, 1.12), new THREE.MeshStandardMaterial({ color: 0x101a33, roughness: 0.5 }), 0, 1.86, 0.16);
    const rows = 9, pegs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), M.white, 54); let k = 0;
    for (let r = 0; r < rows; r++) for (let j = 0; j <= r && k < 54; j++) { pegs.setMatrixAt(k++, M4((j - r / 2) * 0.11, 2.36 - r * 0.1, 0.18)); } pegs.count = k; g.add(pegs);
    const slots = ['#4ab0d2', '#c9d24a', '#f4c74a', '#ff9f3d', '#ff3d6e']; for (let j = 0; j < 9; j++) part(new THREE.BoxGeometry(0.1, 0.07, 0.02), glowM(slots[Math.abs(j - 4) > 3 ? 4 : Math.abs(j - 4)]), (j - 4) * 0.11, 1.38, 0.18);
    const chip = part(new THREE.CylinderGeometry(0.035, 0.035, 0.015, 18), M.gold, 0, 2.45, 0.2, Math.PI / 2); chip.userData.dyn = true;
    let path = [];
    anim.push(t => { const n = Math.floor(t / 3200), u = (t % 3200) / 3200 * 10; if (!path.n || path.n !== n) { path = []; path.n = n; let x = 0; for (let r = 0; r < rows; r++) { x += (((n * 31 + r * 17) % 7) < 3.5 ? -0.5 : 0.5); path.push(x); } }
      const i = Math.min(rows - 1, Math.floor(u)), f = u - i, x0 = i ? path[i - 1] : 0, x1 = path[i], yy = 2.45 - i * 0.1 - f * 0.1 + Math.sin(f * Math.PI) * 0.03;
      chip.position.set(u >= rows ? path[rows - 1] * 0.11 : (x0 + (x1 - x0) * f) * 0.11, u >= rows ? 1.43 : yy, 0.2); });
    part(new THREE.PlaneGeometry(Wd - 0.18, 1.12), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.08, depthWrite: false }), 0, 1.86, 0.23);
  } else if (L.game === 'scratch') {
    // a ticket dispenser: rolls of three ticket designs behind glass and a lit "instant win" screen
    const cols = ['#a8202a', '#b8862a', '#2d5fb8'];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { part(new THREE.BoxGeometry(0.34, 0.24, 0.02), new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.4, emissive: new THREE.Color(cols[i]), emissiveIntensity: 0.25 }), -0.42 + i * 0.42, 2.12 - j * 0.32, 0.17); }
    part(new THREE.PlaneGeometry(Wd - 0.2, 0.3), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('INSTANT WIN', '#c38cff', 512, 110, 'up to 5,000,000') }), 0, 1.45, 0.16);
  } else {
    const draw = L.game === 'crash' ? crashDraw : L.game === 'hilo' ? hiloDraw : L.game === 'stacker' ? stackDraw : L.game === 'toss' ? tossDraw : kenoDraw;
    part(new THREE.PlaneGeometry(Wd - 0.16, 0.92), ngScreen(L.game, draw, L.game === 'crash' || L.game === 'stacker' || L.game === 'toss' ? 12 : 4), 0, 1.86, 0.16);
  }
  const stool = new THREE.Group(); stool.position.set(0, 0, 1.0); g.add(stool);
  [[new THREE.CylinderGeometry(0.26, 0.24, 0.1, 24), M.chair, 0.74], [new THREE.CylinderGeometry(0.04, 0.04, 0.68, 10), M.metal, 0.36], [new THREE.CylinderGeometry(0.22, 0.26, 0.04, 24), M.metal, 0.02]].forEach(([geo, m, y]) => { const o = new THREE.Mesh(geo, m); o.position.y = y; stool.add(o); });
  g.userData.seats = [[0, 1.0]];
  hoverRing(g, 1.2, 1.3); shadowy(g); return g;
}
// ---------- video poker: slant-top machines on a shared base, each with a live card screen ----------
let vpScreenMat = null;
function ngVideoPoker(L) {
  const g = ngGroup(L), cab = slotMaterials().cab, trim = slotMaterials().trim, Wd = 1.36;
  decal(M.contact, L.x, L.z, 1.9, 2.0);
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(new RoundedBoxGeometry(Wd + 0.06, 0.18, 1.0, 3, 0.04), slotMaterials().well, 0, 0.09, 0);
  part(new RoundedBoxGeometry(Wd, 1.0, 0.86, 3, 0.05), cab, 0, 0.68, -0.02);
  part(new RoundedBoxGeometry(Wd, 0.12, 0.6, 3, 0.04), cab, 0, 1.22, 0.1, 0.12);
  const head = new THREE.Group(); head.position.set(0, 1.6, -0.12); head.rotation.x = -0.35; g.add(head);
  const hb = new THREE.Mesh(new RoundedBoxGeometry(Wd, 0.9, 0.3, 3, 0.05), cab); head.add(hb);
  if (!vpScreenMat) vpScreenMat = ngScreen('vpoker', vpDraw, 1);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.16, 0.74), vpScreenMat); sc.position.z = 0.16; head.add(sc);
  const tr = new THREE.Mesh(new THREE.BoxGeometry(Wd - 0.04, 0.03, 0.03), trim); tr.position.set(0, -0.44, 0.16); head.add(tr);
  for (let i = 0; i < 5; i++) part(new RoundedBoxGeometry(0.16, 0.05, 0.1, 2, 0.02), glowM(i === 4 ? '#ff3b4f' : '#ffe46b'), -0.44 + i * 0.22, 1.3, 0.3, 0.12);
  part(new THREE.PlaneGeometry(Wd - 0.08, 0.26), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('VIDEO POKER', '#ffe46b', 512, 110, 'JACKS OR BETTER 9/6') }), 0, 2.2, -0.08);
  const stool = new THREE.Group(); stool.position.set(0, 0, 1.0); g.add(stool);
  [[new THREE.CylinderGeometry(0.26, 0.24, 0.1, 24), M.chair, 0.74], [new THREE.CylinderGeometry(0.04, 0.04, 0.68, 10), M.metal, 0.36], [new THREE.CylinderGeometry(0.22, 0.26, 0.04, 24), M.metal, 0.02]].forEach(([geo, m, y]) => { const o = new THREE.Mesh(geo, m); o.position.y = y; stool.add(o); });
  g.userData.seats = [[0, 1.0]];
  hoverRing(g, 1.0, 1.3); shadowy(g); return g;
}
// ---------- Money Wheel: an upright Big Six wheel with the real 54-stop order, a leather clapper and chasing bulbs ----------
let SIX3 = null;   // the Money Wheel's real wheel: spin(stop, ms) lands it on the server's stop
function ngSix(L) {
  const g = ngGroup(L), R0 = 1.55, cy = 2.35, GM = window.FELT_GAMES, COL = { '1': '#e9e3d6', '2': '#f2c94c', '5': '#56b4e9', '10': '#c38cff', '20': '#3ddc84', felt: '#e9483f', star: '#1c1e24' };
  decal(M.contact, L.x, L.z, 4, 3, (L.y || 0) + 0.02);
  const base = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.5, 1.2, 4, 0.1), M.wood); base.position.y = 0.25; g.add(base);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.04, 1.26), M.gold); plinth.position.y = 0.5; g.add(plinth);
  for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, cy, 16), M.gold); leg.position.set(sx * 0.6, 0.5 + cy / 2 - 0.25, -0.25); leg.rotation.z = sx * 0.18; g.add(leg); }
  const disc = new THREE.Group(); disc.position.set(0, cy, 0); disc.userData.dyn = true; g.add(disc);   // dyn: it turns, so it must not be baked into the static merge
  const stops = (GM && GM.SIX.STOPS) || Array(54).fill('1');
  const face = new THREE.Mesh(new THREE.CircleGeometry(R0, 108), new THREE.MeshStandardMaterial({ roughness: 0.35, map: canvasTex(1024, 1024, (c, w) => {
    const n = 54, cx = w / 2, r = w / 2;
    for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2 - Math.PI / 2, a1 = (i + 1) / n * Math.PI * 2 - Math.PI / 2, s = stops[i];
      c.beginPath(); c.moveTo(cx, cx); c.arc(cx, cx, r, a0, a1); c.closePath(); c.fillStyle = COL[s]; c.fill(); c.strokeStyle = '#7a5a22'; c.lineWidth = 3; c.stroke();
      c.save(); c.translate(cx, cx); c.rotate((i + 0.5) / n * Math.PI * 2); c.fillStyle = s === 'star' ? '#ffd75e' : s === 'felt' ? '#fff' : '#15171b'; c.font = '900 ' + (s.length > 2 ? 30 : 40) + 'px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(s === 'felt' ? 'F' : s === 'star' ? '★' : s, 0, -r * 0.86); c.restore(); }
    c.beginPath(); c.arc(cx, cx, r * 0.62, 0, 7); c.fillStyle = '#1a1205'; c.fill(); c.lineWidth = 10; c.strokeStyle = '#e9bd55'; c.stroke();
    c.fillStyle = '#e9bd55'; c.font = '700 96px Cinzel, Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FELT', cx, cx - 20); c.font = '800 34px Inter, Arial'; c.fillStyle = '#9b7329'; c.fillText('MONEY WHEEL', cx, cx + 60);
  }) })); face.position.z = 0.09; disc.add(face);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 0.16, 108), M.wood); back.rotation.x = Math.PI / 2; disc.add(back);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.05, 0.08, 12, 120), M.gold); disc.add(rim);
  const pegs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6), M.gold, 54); for (let i = 0; i < 54; i++) { const a = i / 54 * Math.PI * 2 + Math.PI / 2; pegs.setMatrixAt(i, M4(Math.cos(a) * (R0 - 0.03), Math.sin(a) * (R0 - 0.03), 0.16, Math.PI / 2)); } disc.add(pegs);
  const nb = lite ? 16 : 28, bA = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), M.bulb.clone(), nb); for (let i = 0; i < nb; i++) { const a = i / nb * Math.PI * 2; bA.setMatrixAt(i, M4(Math.cos(a) * (R0 + 0.2), cy + Math.sin(a) * (R0 + 0.2), -0.02)); } g.add(bA);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.2, 0.05, 8, 96), M.wood); ring.position.set(0, cy, -0.06); g.add(ring);
  const clap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0x5a2a12, roughness: 0.6 })); clap.position.set(0, cy + R0 + 0.12, 0.24); g.add(clap);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), M.gold); cap.position.set(0, cy + R0 + 0.3, 0.24); g.add(cap);
  const marq = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.6), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, map: ngLabel('MONEY WHEEL', '#ffd75e', 640, 150, 'PAY TO SPIN · UP TO 40 TO 1') })); marq.position.set(0, cy + R0 + 0.75, 0.05); g.add(marq);
  // the wheel turns slowly, and every 12 seconds it gives a real spin that slows to a stop (the clapper flicks on each peg)
  let spin = null, lastStep = 0;
  SIX3 = { hold: false, disc, spin(stop, ms) {
    // stop i is painted clockwise from the top, so turning the wheel by its angle brings it under the clapper
    const full = Math.PI * 2, want = (stop + 0.5 + (Math.random() - 0.5) * 0.6) / 54 * full, from = disc.rotation.z, off = (((want - from) % full) + full) % full;
    SIX3.hold = true; spin = { t0: performance.now(), from, to: from + full * 5 + off, ms: ms || 5200, real: true }; needs = true; return true; } };
  anim.push(t => {
    const on = Math.floor(t / 300) % 2 === 0; bA.material.color.set(on ? 0xfff1c4 : 0xb08a40);
    const cyc = t % 12000;
    if (cyc < 30 && !spin && !SIX3.hold) spin = { t0: t, from: disc.rotation.z, to: disc.rotation.z + Math.PI * 2 * (2 + Math.random()) };
    if (spin) { if (spin.real) needs = true; const k = Math.max(0, Math.min(1, (t - spin.t0) / (spin.ms || 5000))), e = 1 - Math.pow(1 - k, 3); disc.rotation.z = spin.from + (spin.to - spin.from) * e; if (k >= 1) spin = null; }
    else if (!lite && !SIX3.hold) disc.rotation.z += 0.0006;
    const step = Math.floor(disc.rotation.z / (Math.PI * 2 / 54)); if (step !== lastStep) { lastStep = step; clap.rotation.z = 0.35; } clap.rotation.z *= 0.8;
  });
  // a betting counter in front with the seven symbols
  const ctr = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.08, 0.5, 3, 0.03), new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(768, 160, (c, w, h) => { c.fillStyle = '#0f4a3a'; c.fillRect(0, 0, w, h); const S = ['1', '2', '5', '10', '20', 'F', '★'], C = ['#e9e3d6', '#f2c94c', '#56b4e9', '#c38cff', '#3ddc84', '#e9483f', '#1c1e24']; for (let i = 0; i < 7; i++) { c.fillStyle = C[i]; c.fillRect(8 + i * 108, 20, 100, 120); c.fillStyle = i === 6 ? '#ffd75e' : '#15171b'; c.font = '900 52px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S[i], 58 + i * 108, 82); } }) }));
  ctr.position.set(0, 0.95, 0.85); g.add(ctr);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 10), M.gold); p.position.set(sx * 1.05, 0.45, 0.85); g.add(p); }
  hoverRing(g, 1.7, 1.4); decal(M.pool, L.x, L.z, 6, 5, 0.005);
  shadowy(g); return g;
}
// ---------- MEGAPOT bank: four themed 5-reel machines by the front doors under one live casino-wide jackpot board ----------
const VS5 = { x: -22.4, z: 29.8, gap: 1.6, ry: Math.PI / 2 };   // center of the row; ry turns the bank (pi/2: along the left wall, facing the Blast Off pad)
const VS5_THEMES = [
  ['pharaoh', 'GOLDEN PHARAOH', '#f4c95d', ['☥', '▲', '☼', '✶'], '#2a1a06'],
  ['neon', 'NEON NIGHTS', '#ff4fb3', ['♛', '◆', '★', '●'], '#1a0626'],
  ['pirate', "PIRATE'S FELT", '#ffb36b', ['⚓', '✦', '⛵', '◈'], '#1a1208'],
  ['classic', 'DIAMOND CLASSIC', '#9fe7ff', ['◆', 'BAR', '♣', '♥'], '#06182a']];
function vsReelDraw(th) {
  const glyphs = th[3].concat(['7', 'A', 'K', 'Q', 'WILD']);
  return (c, t) => {
    const W = 256, H = 192, n = Math.floor(t / 4200), u = (t % 4200) / 4200;
    c.fillStyle = th[4]; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let r = 0; r < 5; r++) {
      const x = 8 + r * 48, spin = u < 0.18 + r * 0.06;
      c.fillStyle = '#05070c'; c.fillRect(x, 26, 44, 140);
      for (let w = 0; w < 3; w++) {
        const g = glyphs[(n * 7 + r * 3 + w * 5 + (spin ? Math.floor(t / 60) : 0)) % glyphs.length];
        c.globalAlpha = spin ? 0.45 : 1; c.fillStyle = g === '7' ? '#ff3b3b' : g === 'WILD' ? '#ffe39a' : th[2];
        c.font = (g.length > 2 ? '900 12px' : '900 26px') + ' Georgia'; c.fillText(g, x + 22, 50 + w * 46 + (spin ? (t / 4) % 46 - 23 : 0));
      }
      c.globalAlpha = 1;
    }
    c.fillStyle = th[2]; c.font = '900 13px Inter, Arial'; c.fillText(th[1], W / 2, 13); c.fillStyle = '#fff'; c.font = '700 11px Inter, Arial'; c.fillText('20 LINES · FREE SPINS', W / 2, 180);
  };
}
function ngVSlot(L, th) {
  const g = ngGroup(L), cab = slotMaterials().cab, trim = slotMaterials().trim, Wd = 1.36, col = th[2];
  g.userData.theme = th[0];
  decal(M.contact, L.x, L.z, 1.9, 2.0);
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(new RoundedBoxGeometry(Wd + 0.06, 0.18, 1.0, 3, 0.04), slotMaterials().well, 0, 0.09, 0);
  part(new RoundedBoxGeometry(Wd, 1.0, 0.86, 3, 0.05), cab, 0, 0.68, -0.02);
  part(new RoundedBoxGeometry(Wd - 0.06, 0.1, 0.42, 2, 0.03), cab, 0, 1.22, 0.32, 0.3);
  for (let i = 0; i < 3; i++) part(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), glowM(i === 2 ? col : '#ffe7b0'), -0.3 + i * 0.3, 1.29, 0.36, 0.3);
  // tall curved-look head: screen, then a topper with the theme name
  part(new RoundedBoxGeometry(Wd, 1.5, 0.6, 3, 0.06), cab, 0, 1.98, -0.15);
  part(new THREE.PlaneGeometry(Wd - 0.14, 1.0), ngScreen('vs' + th[0], vsReelDraw(th), 10), 0, 1.92, 0.16);
  part(new THREE.PlaneGeometry(Wd - 0.08, 0.36), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(th[1], col, 512, 140, 'MEGAPOT') }), 0, 2.94, 0.0);
  part(new RoundedBoxGeometry(Wd, 0.46, 0.4, 3, 0.05), cab, 0, 2.94, -0.22);
  for (const sx of [-1, 1]) part(new THREE.BoxGeometry(0.03, 2.9, 0.03), glowM(col), sx * (Wd / 2 + 0.005), 1.7, 0.42);
  part(new THREE.BoxGeometry(Wd - 0.04, 0.03, 0.03), trim, 0, 1.24, 0.53);
  const stool = new THREE.Group(); stool.position.set(0, 0, 1.0); g.add(stool);
  [[new THREE.CylinderGeometry(0.26, 0.24, 0.1, 24), M.chair, 0.74], [new THREE.CylinderGeometry(0.04, 0.04, 0.68, 10), M.metal, 0.36], [new THREE.CylinderGeometry(0.22, 0.26, 0.04, 24), M.metal, 0.02]].forEach(([geo, m, y]) => { const o = new THREE.Mesh(geo, m); o.position.y = y; stool.add(o); });
  g.userData.seats = [[0, 1.0]];
  hoverRing(g, 1.0, 1.3); shadowy(g); return g;
}
// the live board: reads window.FELT_MEGAPOT (set by games-ui.js from the server's g.megapot events)
function vsMegaBoard() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  let shown = 0, drawn = -1;
  const draw = t => {
    const tgt = window.FELT_MEGAPOT || 250000; shown = shown ? shown + (tgt - shown) * 0.08 : tgt; if (Math.abs(tgt - shown) < 1) shown = tgt;
    const v = Math.floor(shown), blink = Math.floor(t / 600) % 2; if (v === drawn && t % 1200 > 100) return false; drawn = v;
    const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#2a0838'); gr.addColorStop(1, '#0c0312'); c.fillStyle = gr; c.fillRect(0, 0, 1024, 256);
    c.strokeStyle = '#ffcf5a'; c.lineWidth = 8; c.strokeRect(8, 8, 1008, 240);
    for (let i = 0; i < 40; i++) { c.fillStyle = (i + blink) % 2 ? '#ffe9a6' : '#7a4a12'; c.beginPath(); c.arc(24 + i * 25.4, 22, 5, 0, 7); c.fill(); c.beginPath(); c.arc(24 + i * 25.4, 234, 5, 0, 7); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff4fd8'; c.shadowBlur = 24; c.fillStyle = '#ffd6f6'; c.font = '900 44px Inter, Arial'; c.fillText('M E G A P O T', 512, 66);
    c.shadowColor = '#ffb000'; c.fillStyle = '#ffe08a'; c.font = '900 104px Georgia'; c.fillText(v.toLocaleString('en-US'), 512, 160); c.shadowBlur = 0;
    c.fillStyle = '#d9b8ff'; c.font = '700 22px Inter, Arial'; c.fillText('FIVE 7s ON A LINE · ANY MACHINE BELOW', 512, 214); return true;
  };
  draw(0); tex.needsUpdate = true;
  anim.push(t => { if (draw(t)) tex.needsUpdate = true; });
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
// the slot hall (5.43): two long back-to-back rows of themed Megapot machines in the new front-right of the floor, the way big resorts line their slots up
function slotHall5() {
  if (typeof FRONT_Z !== 'number' || FRONT_Z < 45) return;
  const n = VS5_THEMES.length, zc = 40.4, x0 = 25.2, gap = 1.6, per = 8;
  for (const [dz, ry] of [[-0.8, Math.PI], [0.8, 0]]) for (let i = 0; i < per; i++) ngVSlot({ game: 'vslot', x: x0 + i * gap, z: zc + dz, ry }, VS5_THEMES[(i + (dz > 0 ? 2 : 0)) % n]);
  const cx = x0 + (per - 1) * gap / 2, spine = new THREE.Mesh(new THREE.BoxGeometry(per * gap + 0.3, 1.5, 0.3), slotMaterials().cab); spine.position.set(cx, 0.75, zc); add(spine);
  for (const sd of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.9), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('SLOT HALL  ·  MEGAPOT', '#f4c95d', 1024, 154) })); m.position.set(cx, 4.4, zc + sd * 0.03); if (sd < 0) m.rotation.y = Math.PI; add(m); }
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = 4.85, y1 = typeof ceilH === 'function' ? ceilH() : 11; p.scale.y = y1 - y0; p.position.set(cx + sx * 2.4, (y0 + y1) / 2, zc); add(p); }
}
function vsBank5() {
  const n = VS5_THEMES.length;
  const ry = VS5.ry || 0, at = (lx, lz) => [VS5.x + lx * Math.cos(ry) + lz * Math.sin(ry), VS5.z - lx * Math.sin(ry) + lz * Math.cos(ry)];
  VS5_THEMES.forEach((th, i) => { const [x, z] = at((i - (n - 1) / 2) * VS5.gap, 0); ngVSlot({ game: 'vslot', x, z, ry }, th); });
  const bw = n * VS5.gap + 0.4, board = new THREE.Mesh(new THREE.PlaneGeometry(bw, bw / 4), vsMegaBoard()); { const [bx, bz] = at(0, -0.45); board.position.set(bx, 4.25, bz); } board.rotation.y = ry; add(board);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.16, bw / 4 + 0.16, 0.12), slotMaterials().cab); { const [fx, fz] = at(0, -0.53); frame.position.set(fx, 4.25, fz); } frame.rotation.y = ry; add(frame);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = 4.25 + bw / 8, y1 = typeof ceilH === 'function' ? ceilH() : 11, [px, pz] = at(sx * bw * 0.4, -0.53); p.scale.y = y1 - y0; p.position.set(px, (y0 + y1) / 2, pz); add(p); }
}
// ---------- Race book: a big live screen showing the casino's shared horse race, with betting terminals under it ----------
const RB5 = { x: 13.7, z: 28.7 };   // center of the row; faces +z like the megapot bank across the foyer
function rbScreen() {
  const cv = document.createElement('canvas'); cv.width = 960; cv.height = 400; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  let last = -1e9;
  const draw = t => { const R = window.FELT_RACE;
    if (!R || !R.st || !window.ngRaceDraw) { c.fillStyle = '#0d2a17'; c.fillRect(0, 0, 960, 400); c.fillStyle = '#ffd86b'; c.font = '900 64px Georgia'; c.textAlign = 'center'; c.fillText('FELT DOWNS', 480, 190); c.fillStyle = '#fff'; c.font = '700 26px Inter, Arial'; c.fillText('LIVE RACING EVERY MINUTE', 480, 240); return; }
    const st = R.st, ms = st.phase === 'bet' ? 0 : st.phase === 'end' ? st.ms + 900 : Date.now() + R.off - st.t0;
    window.ngRaceDraw(c, 960, 400, st, ms);
    c.fillStyle = '#ffd86b'; c.font = '800 20px Inter, Arial'; c.textAlign = 'left'; c.fillText('FELT DOWNS · RACE ' + st.id, 14, 20);
    if (st.phase === 'bet') { c.textAlign = 'right'; c.fillStyle = '#fff'; c.fillText('BETS CLOSE IN ' + Math.max(0, Math.ceil((st.betMs - (Date.now() + R.off - st.t0)) / 1000)) + 's', 946, 20); } };
  draw(0); tex.needsUpdate = true;
  anim.push(t => { const R = window.FELT_RACE, fps = R && R.st && R.st.phase === 'run' ? (lite ? 10 : 24) : 2; if (t - last < 1000 / fps) return; last = t; draw(t); tex.needsUpdate = true; });
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
function rbTerminal(L) {
  const g = ngGroup(L), cab = slotMaterials().cab, trim = slotMaterials().trim;
  decal(M.contact, L.x, L.z, 1.2, 1.2);
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(new THREE.CylinderGeometry(0.12, 0.3, 1.0, 16), cab, 0, 0.5, 0);
  part(new RoundedBoxGeometry(0.9, 0.08, 0.6, 2, 0.03), cab, 0, 1.04, 0.05, 0.35);
  part(new THREE.PlaneGeometry(0.72, 0.44), ngScreen('race', (c, t) => { c.fillStyle = '#0d2a17'; c.fillRect(0, 0, 256, 192); c.fillStyle = '#ffd86b'; c.font = '900 30px Georgia'; c.textAlign = 'center'; c.fillText('BET HERE', 128, 80); c.fillStyle = '#fff'; c.font = '700 16px Inter, Arial'; c.fillText('FELT DOWNS', 128, 112); c.fillStyle = Math.floor(t / 700) % 2 ? '#3ddc84' : '#1a5a34'; c.fillRect(70, 136, 116, 28); c.fillStyle = '#04140a'; c.font = '900 15px Inter'; c.fillText('PICK A HORSE', 128, 155); }, 2), 0, 1.09, 0.06, -Math.PI / 2 + 0.35);
  part(new THREE.BoxGeometry(0.86, 0.02, 0.02), trim, 0, 1.0, 0.35);
  hoverRing(g, 0.7, 1.1); shadowy(g); return g;
}
function raceBook5() {
  for (const dx of [-1.6, 0, 1.6]) rbTerminal({ game: 'race', x: RB5.x + dx, z: RB5.z + 0.6 });
  const W = 6.4, H = W * 400 / 960, y = 4.0;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W, H), rbScreen()); scr.position.set(RB5.x, y, RB5.z - 0.8); add(scr);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(W + 0.24, H + 0.24, 0.16), slotMaterials().cab); fr.position.set(RB5.x, y, RB5.z - 0.89); add(fr);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.5), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('RACE BOOK', '#3ddc84', 768, 120) })); tag.position.set(RB5.x, y + H / 2 + 0.42, RB5.z - 0.8); add(tag);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = y + H / 2 + 0.6, y1 = typeof ceilH === 'function' ? ceilH() : 11; p.scale.y = y1 - y0; p.position.set(RB5.x + sx * W * 0.4, (y0 + y1) / 2, RB5.z - 0.89); add(p); }
}
function ngFloor5() {
  if (!window.FELT_GAMES) return;
  for (const L of NG5) {
    const o = L.game === 'baccarat' ? ngBaccarat(L) : L.game === 'sicbo' ? ngSicbo(L) : L.game === 'vpoker' ? ngVideoPoker(L) : L.game === 'six' ? ngSix(L) : ngCabinet(L);
    if (o.userData.dealer) { const [dx, dz] = o.userData.dealer, w = new THREE.Vector3(dx, 0, dz).applyMatrix4(o.userData.P), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.set(w.x, 0, w.z); d.scale.setScalar(1.05); add(d); }
  }
  vsBank5(); slotHall5(); if (!(typeof PROM5 === 'object' && FRONT_Z > 80)) raceBook5(); if (typeof blastOff5 === 'function') blastOff5(); if (typeof money5 === 'function' && !(typeof PROM5 === 'object' && FRONT_Z > 80)) money5();   // with the Grand Promenade the Race Book lives in the Sportsbook and Money Row is the promenade
  for (const [txt, x, z, col, one, old] of NG5_SIGNS) { if (old && FRONT_Z > 80) continue; const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.9), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(txt, col, 1024, 154) })); m.position.set(x, 4.6, z); add(m); if (one) continue; const bk = m.clone(); bk.rotation.y = Math.PI; bk.position.z -= 0.02; add(bk); }
}
