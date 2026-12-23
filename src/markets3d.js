/* =====================================================================================================
   MONEY ROW (3D): the Sportsbook, the FELT Exchange and the Chip Bank, side by side between Blast Off and the
   east walkway, facing the walkway (+x). Big boards show the live games and prices from the server
   ('sb.peek' / 'st.peek', polled), and the terminals in front open the screens (picks { kind: 'ng', game }).
   ===================================================================================================== */
const MR5 = { x: 13.4, sports: 5.8, stocks: 11.2, bank: 16.6 };   // the boards' wall line (x) and each station's center (z)
const MR_LIVE = { sb: null, sbOff: 0, st: null, t: 0, busy: false };
function mrPoll(t) {
  const N = window.FELT_NET; if (!N || !N.call || MR_LIVE.busy) return;
  const S = MR_LIVE.sb, due = !S ? 0 : S.phase === 'bet' ? Math.min(10000, S.t0 + S.betMs - (Date.now() + MR_LIVE.sbOff) + 600) : S.phase === 'final' ? Math.min(10000, S.t0 + S.endMs - (Date.now() + MR_LIVE.sbOff) + 600) : 10000;
  if (t - MR_LIVE.t < Math.max(2500, due)) return;
  MR_LIVE.t = t; MR_LIVE.busy = true;
  Promise.all([N.call('sb.peek').catch(() => null), N.call('st.peek').catch(() => null)]).then(([sb, st]) => {
    MR_LIVE.busy = false;
    if (sb && sb.games) { MR_LIVE.sb = sb; MR_LIVE.sbOff = sb.now - Date.now(); }
    if (st && st.P) MR_LIVE.st = st;
  });
}
function mrSb() { const U = window.MK; return U && U.sb && (!MR_LIVE.sb || U.sb.id >= MR_LIVE.sb.id) ? [U.sb, U.off] : [MR_LIVE.sb, MR_LIVE.sbOff]; }
function mrSt() { const U = window.MK; return U && U.st && U.st.P ? U.st : MR_LIVE.st; }
function mrCanvas(w, h, draw, fps) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  let last = -1e9; draw(c, 0); tex.needsUpdate = true;
  anim.push(t => { const f = typeof fps === 'function' ? fps() : fps; if (!redraw6(tex, t, last, 1000 / f)) return; last = t; draw(c, t); tex.needsUpdate = true; });
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
const MR_ICON = { football: '🏈', hoops: '🏀', soccer: '⚽' };
function mrSportsDraw(c, t) {
  const W = 1024, H = 512, M2 = window.FELT_MARKETS, [S, off] = mrSb();
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#08131f'); g.addColorStop(1, '#03070d'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#0e2a44'; c.fillRect(0, 0, W, 74); c.fillStyle = '#5fb0ff'; c.fillRect(0, 74, W, 4);
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '900 40px Inter, Arial'; c.fillText('SPORTSBOOK', 24, 38);
  if (!S || !M2) { c.textAlign = 'center'; c.fillStyle = '#9fc9ff'; c.font = '800 34px Inter, Arial'; c.fillText('FOOTBALL · BASKETBALL · SOCCER', W / 2, 260); return; }
  const ms = Date.now() + off - S.t0; c.textAlign = 'right'; c.font = '800 26px Inter, Arial';
  if (S.phase === 'bet') { c.fillStyle = '#3ddc84'; c.fillText('BETTING OPEN · ' + Math.max(0, Math.ceil((S.betMs - ms) / 1000)) + 's', W - 24, 38); }
  else if (S.phase === 'live' || S.phase === 'settling') { c.fillStyle = Math.floor(t / 500) % 2 ? '#ff5252' : '#ff9a9a'; c.fillText('● LIVE', W - 24, 38); }
  else { c.fillStyle = '#ffd86b'; c.fillText('FINAL · NEXT GAMES IN ' + Math.max(0, Math.ceil((S.endMs - ms) / 1000)) + 's', W - 24, 38); }
  S.games.forEach((G, i) => {
    const y = 96 + i * 136, live = !!G.res; c.fillStyle = i % 2 ? '#0b1726' : '#0f1d30'; c.fillRect(16, y, W - 32, 124);
    c.textAlign = 'left'; c.fillStyle = '#7f9bb8'; c.font = '800 20px Inter, Arial'; c.fillText(MR_ICON[G.kind] + '  ' + M2.SPORTS[G.kind].league, 34, y + 24);
    c.fillStyle = '#fff'; c.font = '800 34px Inter, Arial'; c.fillText(G.home, 34, y + 66); c.fillText(G.away, 34, y + 104);
    let sh = '', sa = '', clock = '';
    if (live) {
      const f = S.phase === 'live' ? Math.min(1.2, ms / S.liveMs * (G.res.ot ? 1.1 : 1)) : 9, sc = M2.sbScoreAt(G.res, f); sh = sc.h; sa = sc.a;
      clock = f >= 9 ? 'FINAL' + (G.res.ot ? ' OT' : '') : f >= 1 ? 'OVERTIME' : G.kind === 'soccer' ? Math.floor(f * 90) + 1 + "'" : 'Q' + (Math.min(3, Math.floor(f * 4)) + 1);
      c.textAlign = 'right'; c.font = '900 46px Inter, Arial'; c.fillStyle = sh > sa ? '#ffdf8a' : '#fff'; c.fillText(String(sh), W - 190, y + 66); c.fillStyle = sa > sh ? '#ffdf8a' : '#fff'; c.fillText(String(sa), W - 190, y + 104);
      c.fillStyle = '#ffcf4a'; c.font = '800 26px Inter, Arial'; c.fillText(clock, W - 34, y + 86);
    } else {
      c.textAlign = 'right'; c.font = '900 34px Inter, Arial'; c.fillStyle = '#ffdf8a'; c.fillText(G.odds.home.toFixed(2), W - 220, y + 66); c.fillText(G.odds.away.toFixed(2), W - 220, y + 104);
      c.fillStyle = '#9fc9ff'; c.font = '800 22px Inter, Arial'; c.fillText(G.odds.draw ? 'DRAW ' + G.odds.draw.toFixed(2) : 'O/U ' + G.line, W - 34, y + 66); if (G.odds.draw) c.fillText('O/U ' + G.line, W - 34, y + 104);
    }
  });
}
function mrStocksDraw(c, t) {
  const W = 1024, H = 512, S = mrSt(), M2 = window.FELT_MARKETS;
  c.fillStyle = '#04080a'; c.fillRect(0, 0, W, H); c.fillStyle = '#0b2418'; c.fillRect(0, 0, W, 74); c.fillStyle = '#3ddc84'; c.fillRect(0, 74, W, 4);
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '900 40px Inter, Arial'; c.fillText('FELT EXCHANGE', 24, 38);
  c.textAlign = 'right'; c.fillStyle = '#7fe0a8'; c.font = '800 22px Inter, Arial'; c.fillText('PLAY CHIPS · PRICES LIVE', W - 24, 38);
  if (!S || !M2) return;
  M2.STOCKS.forEach((s, i) => {
    const col = i % 2, row = Math.floor(i / 2), x = 24 + col * 500, y = 96 + row * 84, p = S.P[s.sym], o = (S.open || {})[s.sym] || p, ch = o ? (p - o) / o * 100 : 0;
    c.fillStyle = '#0b1512'; c.fillRect(x, y, 476, 72); c.fillStyle = s.col; c.fillRect(x, y, 8, 72);
    c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '900 34px Inter, Arial'; c.fillText(s.sym, x + 22, y + 36);
    c.textAlign = 'right'; c.font = '900 34px Inter, Arial'; c.fillText(p >= 100 ? p.toFixed(0) : p.toFixed(2), x + 330, y + 36);
    c.fillStyle = ch >= 0 ? '#3ddc84' : '#ff6b6b'; c.font = '800 26px Inter, Arial'; c.fillText((ch >= 0 ? '▲ ' : '▼ ') + Math.abs(ch).toFixed(2) + '%', x + 462, y + 36);
  });
  const N = (S.news || [])[0], txt = N ? N.sym + ' ' + (N.up ? '+' : '') + N.pct + '%  ·  ' + N.text + '      ' : 'Breaking market news shows up here      ';
  c.fillStyle = '#ffcf4a'; c.fillRect(0, H - 58, W, 58); c.fillStyle = '#1a1205'; c.font = '900 28px Inter, Arial'; c.textAlign = 'left';
  const w = c.measureText(txt).width, x0 = -((t / 8) % w); for (let x = x0; x < W; x += w) c.fillText(txt, x, H - 29);
}
function mrBankDraw(c, t) {
  const W = 512, H = 256, M2 = window.FELT_MARKETS;
  c.fillStyle = '#100c04'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ffbf3d'; c.shadowBlur = 18; c.fillStyle = '#ffdf8a'; c.font = '900 50px Georgia'; c.fillText('CHIP BANK', W / 2, 62); c.shadowBlur = 0;
  c.fillStyle = '#fff'; c.font = '800 30px Inter, Arial'; c.fillText('UP TO 10% A DAY', W / 2, 122);
  c.fillStyle = '#c9b48a'; c.font = '700 20px Inter, Arial'; c.fillText('Deposit chips · earn every 24 hours', W / 2, 166);
  c.fillStyle = Math.floor(t / 900) % 2 ? '#3ddc84' : '#1f7a4a'; c.fillRect(W / 2 - 110, 192, 220, 40); c.fillStyle = '#04140a'; c.font = '900 20px Inter, Arial'; c.fillText(M2 ? 'MAX ' + M2.MAX_DAILY.toLocaleString('en-US') + ' / DAY' : 'OPEN', W / 2, 213);
}
// a betting terminal (lectern with a tilted screen), turned to face the walkway
function mrTerminal(L, word, col) {
  const g = ngGroup(L), cab = slotMaterials().cab, trim = slotMaterials().trim;
  decal(M.contact, L.x, L.z, 1.2, 1.2);
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(new THREE.CylinderGeometry(0.12, 0.3, 1.0, 16), cab, 0, 0.5, 0);
  part(new RoundedBoxGeometry(0.9, 0.08, 0.6, 2, 0.03), cab, 0, 1.04, 0.05, 0.35);
  part(new THREE.PlaneGeometry(0.72, 0.44), ngScreen('mr' + L.game, (c, t) => { c.fillStyle = '#0a1220'; c.fillRect(0, 0, 256, 192); c.fillStyle = col; c.font = '900 30px Inter, Arial'; c.textAlign = 'center'; c.fillText(word, 128, 78); c.fillStyle = '#fff'; c.font = '700 16px Inter, Arial'; c.fillText('TAP TO OPEN', 128, 112); c.fillStyle = Math.floor(t / 700) % 2 ? col : '#ffffff22'; c.fillRect(70, 136, 116, 8); }, 2), 0, 1.09, 0.06, -Math.PI / 2 + 0.35);
  part(new THREE.BoxGeometry(0.86, 0.02, 0.02), trim, 0, 1.0, 0.35);
  hoverRing(g, 0.7, 1.1); shadowy(g); return g;
}
// a board on the wall line: frame + live canvas + a name tag, hung from the ceiling
function mrBoard(z, W, mat, tag, col) {
  const H = W / 2, y = 3.3, x = MR5.x + 0.12, ry = Math.PI / 2;
  const fr = new THREE.Mesh(new THREE.BoxGeometry(0.16, H + 0.24, W + 0.24), slotMaterials().cab); fr.position.set(MR5.x, y, z); add(fr);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat); scr.position.set(x, y, z); scr.rotation.y = ry; add(scr);
  const tg = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.48), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(tag, col, 768, 120) })); tg.position.set(x, y + H / 2 + 0.42, z); tg.rotation.y = ry; add(tg);
  // the same board on the back, for everyone around the Blast Off pad
  const bk = scr.clone(); bk.position.x = MR5.x - 0.12; bk.rotation.y = -ry; add(bk);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = y + H / 2 + 0.66, y1 = typeof ceilH === 'function' ? ceilH() : 11; p.scale.y = y1 - y0; p.position.set(MR5.x, (y0 + y1) / 2, z + s * W * 0.4); add(p); }
  // a low pedestal wall under the board so it reads as a booth and you can't walk behind into it
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.5, 1.1, W + 0.3, 2, 0.06), slotMaterials().cab); base.position.set(MR5.x - 0.1, 0.55, z); add(base); shadowy(base);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, W + 0.2), glowM(col)); strip.position.set(MR5.x + 0.16, 1.0, z); add(strip);
  solids.push({ x: MR5.x - 0.1, z, rx: 0.35, rz: (W + 0.3) / 2 });
}
// the Chip Bank: a round gold vault door in a marble surround, its handle wheel turning slowly, and a teller counter
function mrVault(z) {
  const x = MR5.x, ry = Math.PI / 2, gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.28 }), steel = new THREE.MeshStandardMaterial({ color: 0xc4c8d0, metalness: 0.85, roughness: 0.3 });
  const wall = new THREE.Mesh(new RoundedBoxGeometry(0.5, 4.6, 4.8, 2, 0.08), new THREE.MeshStandardMaterial({ color: 0xe8e1d2, roughness: 0.42, metalness: 0.05 })); wall.position.set(x - 0.15, 2.3, z); add(wall); shadowy(wall);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.14, 12, 48), gold); ring.position.set(x + 0.12, 2.35, z); ring.rotation.y = ry; add(ring);
  const door = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.22, 48), steel); door.position.set(x + 0.14, 2.35, z); door.rotation.z = Math.PI / 2; add(door);
  const hub = new THREE.Group(); hub.position.set(x + 0.3, 2.35, z); hub.rotation.y = ry; add(hub);
  hub.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 20).rotateX(Math.PI / 2), gold));
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 32), gold); hub.add(wheel);
  for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 8), gold); sp.rotation.z = k * Math.PI / 3; hub.add(sp); }
  anim.push(t => { hub.rotation.z = Math.sin(t / 2600) * 0.6; });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), mrCanvas(512, 256, mrBankDraw, lite ? 0.5 : 1)); sg.position.set(x + 0.12, 5.25, z); sg.rotation.y = ry; add(sg);
  const sb = sg.clone(); sb.position.set(x - 0.42, 3.2, z); sb.rotation.y = -ry; add(sb);   // the back of the vault wall faces the Blast Off pad
  solids.push({ x: x - 0.15, z, rx: 0.4, rz: 2.4 });
}
function money5() {
  if (!window.FELT_MARKETS) return;
  // preview of the new rooms (until the lobby places them): ?mkrooms=1 builds both far east of the floor
  if (/[?&]mkrooms=1/.test(location.search) && typeof exchangeRoom5 === 'function') { exchangeRoom5({ x: 160, z: 0, ry: 0, shell: true }); sportsRoom5({ x: 200, z: 0, ry: 0, shell: true }); bankHall5({ x: 240, z: 0, ry: 0, shell: true }); }
  anim.push(mrPoll);
  const ry = Math.PI / 2, tx = MR5.x + 1.75;
  // Sportsbook
  mrBoard(MR5.sports, 4.4, mrCanvas(1024, 512, mrSportsDraw, () => { const [S] = mrSb(); return lite ? 1 : S && S.phase === 'live' ? 6 : 1; }), 'SPORTSBOOK', '#5fb0ff');
  for (const dz of [-1.1, 1.1]) mrTerminal({ game: 'sports', x: tx, z: MR5.sports + dz, ry }, 'BET SPORTS', '#5fb0ff');
  // FELT Exchange
  mrBoard(MR5.stocks, 4.4, mrCanvas(1024, 512, mrStocksDraw, lite ? 2 : 12), 'FELT EXCHANGE', '#3ddc84');
  for (const dz of [-1.1, 1.1]) mrTerminal({ game: 'stocks', x: tx, z: MR5.stocks + dz, ry }, 'TRADE', '#3ddc84');
  // Chip Bank
  mrVault(MR5.bank);
  for (const dz of [-1.0, 1.0]) mrTerminal({ game: 'bank', x: tx, z: MR5.bank + dz, ry }, 'CHIP BANK', '#ffd86b');
  // the row's sign, readable from the walkway and from the doors
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.9), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('MONEY ROW  ·  SPORTS · STOCKS · BANK', '#ffd86b', 1024, 154) })); s.position.set(MR5.x + 1.6, 6.3, 19.4); add(s);
}
