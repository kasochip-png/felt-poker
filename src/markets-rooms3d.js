/* =====================================================================================================
   MONEY ROOMS (3D): the FELT Exchange trading floor and the Sportsbook arena, as rooms of their own.
   The lobby builds the shells (walls, doors) and calls exchangeRoom5(o) / sportsRoom5(o) with the room's
   floor rectangle: o = { x, z, ry, w, d, h, shell }. In the room's own frame the entrance is the +z wall
   and the big screens hang on the back (-z) wall. ry turns the whole room (multiples of PI/2 keep the
   walk-collision boxes exact). o.shell = true also builds simple walls/ceiling (for previews and tests).
   Live data: st.peek (prices, index, news), sb.peek (FELT League), sbr.peek (real games), polled.
   ===================================================================================================== */
const MRR = { sbr: null, t: 0, busy: false };
function mrrPoll(t) {
  const N = window.FELT_NET; if (!N || !N.call || MRR.busy || t - MRR.t < 30000) return;
  MRR.t = t; MRR.busy = true;
  N.call('sbr.peek').then(r => { MRR.busy = false; if (r && r.events) MRR.sbr = r; }).catch(() => { MRR.busy = false; });
}
// a room frame: local (lx, lz) -> world, plus helpers that add meshes/solids/picks in that frame
function mrrFrame(o) {
  const g = new THREE.Group(); g.position.set(o.x, 0, o.z); g.rotation.y = o.ry || 0; add(g);
  const c = Math.cos(o.ry || 0), s = Math.sin(o.ry || 0), q = Math.round((o.ry || 0) / (Math.PI / 2)) & 1;
  const W = (lx, lz) => ({ x: o.x + lx * c + lz * s, z: o.z - lx * s + lz * c });
  const F = {
    g, W,
    put(mesh, lx, ly, lz, ry) { mesh.position.set(lx, ly, lz); if (ry) mesh.rotation.y = ry; g.add(mesh); return mesh; },
    solid(lx, lz, rx, rz) { const p = W(lx, lz); solids.push({ x: p.x, z: p.z, rx: q ? rz : rx, rz: q ? rx : rz }); },
    // a clickable station that opens a screen (uses the shared ng picks so walking up + E works)
    station(game, lx, lz, lry, word, col) { const p = W(lx, lz); return mrTerminal({ game, x: p.x, z: p.z, ry: (o.ry || 0) + (lry || 0) }, word, col); }
  };
  return F;
}
function mrrMat(col, rough, metal) { return new THREE.MeshStandardMaterial({ color: col, roughness: rough == null ? 0.5 : rough, metalness: metal || 0 }); }
// simple shell for previews (the real one comes from the lobby)
// the outside of a room, dressed like a Strip resort: black marble plinth, marble pilasters with gold caps, framed panels and a lit cornice
function mrrFacade(F, w, d, h, col) {
  const mar = surfMat5(marblePro5('calacatta', 2), 0.3, 2.4, 1.6, { roughness: 0.28 }), nero = surfMat5(marblePro5('nero', 2), 8, 0.5, 2, { roughness: 0.25 }), stone = surfMat5(marblePro5('calacatta', 2), 8, 0.4, 2, { roughness: 0.35 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 1, roughness: 0.28 }), lit = new THREE.MeshBasicMaterial({ color: 0xffdf9e, toneMapped: false });
  const field = mrrMat(0xb4b0a6, 0.55), leaf = silk6(new THREE.Color(col).multiplyScalar(1.5).getHex(), 3, 4);   // ivory walls like the rest of the floor; the panels keep the room's own colour
  const side = (len, x, z, ry, door) => {
    const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = ry; F.g.add(G);
    const b = (sx, sy, sz, m, px, py, pz) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(px, py, pz); o.receiveShadow = !lite; G.add(o); };
    const span = door ? [[-len / 2, -3], [3, len / 2]] : [[-len / 2, len / 2]];
    for (const [a, e] of span) { const L = e - a, c = (a + e) / 2; b(L, h - 1.5, 0.06, field, c, h / 2, 0.18); b(L, 0.6, 0.26, nero, c, 0.3, 0.26); b(L, 0.06, 0.28, gold, c, 0.63, 0.27); }
    b(len + 0.6, 0.55, 0.5, stone, 0, h - 0.27, 0.36); b(len + 0.7, 0.12, 0.6, gold, 0, h - 0.6, 0.38); b(len + 0.2, 0.05, 0.05, lit, 0, h - 0.7, 0.34);
    const at = []; if (door) at.push(-len / 2 + 0.4, -4.6, 4.6, len / 2 - 0.4); else { const n = Math.max(2, Math.round(len / 5.2)); for (let i = 0; i <= n; i++) at.push(-len / 2 + 0.4 + i * (len - 0.8) / n); }
    for (const p of at) { b(0.8, h - 1.2, 0.26, mar, p, h / 2, 0.3); b(1.0, 0.3, 0.38, gold, p, h - 0.95, 0.32); b(1.0, 0.75, 0.38, nero, p, 0.38, 0.32); }
    if (!door) for (let i = 0; i < at.length - 1; i++) { const c = (at[i] + at[i + 1]) / 2, pw = at[i + 1] - at[i] - 1.7, y0 = 1.3, y1 = h - 1.7, ph = y1 - y0, py = (y0 + y1) / 2;
      b(pw, ph, 0.05, leaf, c, py, 0.22); for (const s of [-1, 1]) { b(0.07, ph, 0.09, gold, c + s * pw / 2, py, 0.24); b(pw + 0.07, 0.07, 0.09, gold, c, py + s * ph / 2, 0.24); }
      b(0.16, 0.7, 0.16, gold, c, h * 0.5, 0.3); b(0.3, 0.42, 0.22, lit, c, h * 0.5 + 0.3, 0.36); }
  };
  side(w, 0, d / 2, 0, true); side(w, 0, -d / 2, Math.PI); side(d, w / 2, 0, Math.PI / 2); side(d, -w / 2, 0, -Math.PI / 2);
}
function mrrShell(F, w, d, h, wallCol, floorMat, ceilCol, accent) {
  const wall = panel6(wallCol), g = F.g; mrrFacade(F, w, d, h, wallCol);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.005; fl.receiveShadow = true; g.add(fl);
  // a finished ceiling (not a black void): its own colour, a lit cove strip round the top of the walls and rows of downlights
  const cm = mrrMat(ceilCol == null ? 0x2a2620 : ceilCol, 0.85); cm.emissive = new THREE.Color(ceilCol == null ? 0x2a2620 : ceilCol); cm.emissiveIntensity = 0.35;
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(w, d), cm); ce.rotation.x = Math.PI / 2; ce.position.y = h; g.add(ce);
  const acc = new THREE.MeshBasicMaterial({ color: accent == null ? 0xffd27a : accent, toneMapped: false });
  for (const [sx, sz, x, z] of [[w - 0.7, 0.06, 0, -d / 2 + 0.2], [w - 0.7, 0.06, 0, d / 2 - 0.2], [0.06, d - 0.7, -w / 2 + 0.2, 0], [0.06, d - 0.7, w / 2 - 0.2, 0]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.06, sz), acc); l.position.set(x, h - 0.35, z); g.add(l); }
  const nx = Math.max(2, Math.round(w / 4.5)), nz = Math.max(2, Math.round(d / 4.5)), dl = new THREE.InstancedMesh(new THREE.CircleGeometry(0.22, 16), new THREE.MeshBasicMaterial({ color: 0xfff3dc, toneMapped: false }), nx * nz), mx = new THREE.Matrix4(), rq = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0, k = 0; i < nx; i++) for (let j = 0; j < nz; j++, k++) dl.setMatrixAt(k, mx.compose(new THREE.Vector3((i + 0.5) / nx * w - w / 2, h - 0.01, (j + 0.5) / nz * d - d / 2), rq, one));
  g.add(dl);
  // a darker wainscot band and a trim line so the walls read as panelled rooms
  const wm = mrrMat(new THREE.Color(wallCol).multiplyScalar(0.55).getHex(), 0.6);
  for (const [sx, sz, x, z] of [[w - 0.4, 0.34, 0, -d / 2 + 0.02], [0.34, d - 0.4, -w / 2 + 0.02, 0], [0.34, d - 0.4, w / 2 - 0.02, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, 1.2, sz), wm); b.position.set(x, 0.6, z); g.add(b); const t = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.05, sz + 0.02), acc); t.position.set(x, 1.22, z); g.add(t); }
  const box = (sx, sy, sz, x, z) => { const m = new THREE.Mesh(panelBox6(sx, sy, sz), wall); m.position.set(x, sy / 2, z); g.add(m); };
  box(w, h, 0.3, 0, -d / 2); box(0.3, h, d, -w / 2, 0); box(0.3, h, d, w / 2, 0);
  const door = 6; box((w - door) / 2, h, 0.3, -(w + door) / 4, d / 2); box((w - door) / 2, h, 0.3, (w + door) / 4, d / 2);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(door, h - 4.2, 0.3), wall); lintel.position.set(0, 4.2 + (h - 4.2) / 2, d / 2); g.add(lintel);
  F.solid(0, -d / 2, w / 2, 0.2); F.solid(-w / 2, 0, 0.2, d / 2); F.solid(w / 2, 0, 0.2, d / 2); F.solid(-(w + door) / 4, d / 2, (w - door) / 4, 0.2); F.solid((w + door) / 4, d / 2, (w - door) / 4, 0.2);
}
function mrrFloorTex(base, line, logo, sub) {
  return canvasTex(1024, 1024, (c, W, H) => {
    c.fillStyle = base; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`; c.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    c.strokeStyle = line; c.lineWidth = 3; for (let i = 64; i < W; i += 128) { c.globalAlpha = 0.35; c.beginPath(); c.moveTo(i, 0); c.lineTo(i, H); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(W, i); c.stroke(); }
    c.globalAlpha = 1; if (!logo) return;
    c.strokeStyle = line; c.lineWidth = 10; c.beginPath(); c.arc(W / 2, H / 2, 300, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(W / 2, H / 2, 270, 0, 7); c.stroke();
    c.fillStyle = line; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 92px Georgia'; c.fillText(logo, W / 2, H / 2 - 20); c.font = '700 34px Inter, Arial'; c.fillText(sub || '', W / 2, H / 2 + 60);
  });
}

/* ============================== FELT EXCHANGE: the trading floor ============================== */
// the big curved market wall: every stock as a heat-map tile + the FELT 500 in the middle
function mrrMarketWall(c, t) {
  const W = 2048, H = 512, M2 = window.FELT_MARKETS, S = mrSt();
  c.fillStyle = '#04070c'; c.fillRect(0, 0, W, H);
  if (!S || !M2) { c.fillStyle = '#3ddc84'; c.font = '900 90px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FELT EXCHANGE', W / 2, H / 2); return; }
  const L = M2.STOCKS, cols = 8, tw = (W - 560) / cols, th = (H - 40) / 2;
  L.forEach((s, i) => {
    const side = i < 8 ? 0 : 1, k = i % 8, col = k % 4, row = Math.floor(k / 4), x = side ? 1300 + col * (tw * 0.92) : 20 + col * (tw * 0.92), y = 20 + row * th, p = S.P[s.sym], o = (S.open || {})[s.sym] || p, ch = o ? (p - o) / o : 0;
    const a = Math.min(1, Math.abs(ch) / 0.05), base = ch >= 0 ? [20 + 30 * a, 70 + 120 * a, 40 + 50 * a] : [90 + 140 * a, 20 + 20 * a, 28 + 20 * a];
    c.fillStyle = `rgb(${base.map(Math.round).join(',')})`; c.fillRect(x + 4, y + 4, tw * 0.92 - 8, th - 8);
    c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '900 46px Inter, Arial'; c.fillText(s.sym, x + 18, y + 62);
    c.font = '800 40px Inter, Arial'; c.fillText(p >= 100 ? p.toFixed(0) : p.toFixed(2), x + 18, y + 120);
    c.font = '800 32px Inter, Arial'; c.fillStyle = ch >= 0 ? '#c9ffd9' : '#ffd0d0'; c.fillText((ch >= 0 ? '▲ +' : '▼ ') + (ch * 100).toFixed(2) + '%', x + 18, y + 170);
    c.fillStyle = '#ffffff99'; c.font = '700 22px Inter, Arial'; c.fillText(M2.SECTORS[s.sec].name.toUpperCase(), x + 18, y + 210);
  });
  // center: the index + the latest headline
  const cx = W / 2, idx = S.idx || 0;
  c.fillStyle = '#0a1422'; c.fillRect(cx - 250, 20, 500, H - 40); c.strokeStyle = '#e9bd55'; c.lineWidth = 4; c.strokeRect(cx - 250, 20, 500, H - 40);
  c.textAlign = 'center'; c.fillStyle = '#e9bd55'; c.font = '900 40px Georgia'; c.fillText('FELT 500', cx, 84);
  c.fillStyle = '#fff'; c.font = '900 92px Inter, Arial'; c.fillText(idx.toFixed(2), cx, 190);
  const N = (S.news || [])[0];
  if (N) { const fresh = Date.now() - N.at < 120e3; c.fillStyle = fresh && Math.floor(t / 400) % 2 ? '#ff5252' : N.up ? '#3ddc84' : '#ff6b6b'; c.font = '900 30px Inter, Arial'; c.fillText(fresh ? 'BREAKING' : 'LATEST', cx, 262);
    c.fillStyle = '#fff'; c.font = '700 26px Inter, Arial'; const words = N.text.split(' '); let line = '', y = 310; for (const w of words) { if (c.measureText(line + w).width > 440) { c.fillText(line, cx, y); y += 34; line = ''; } line += w + ' '; } c.fillText(line, cx, y);
    c.fillStyle = N.up ? '#3ddc84' : '#ff6b6b'; c.font = '900 34px Inter, Arial'; c.fillText((N.sym || (N.sec ? M2.SECTORS[N.sec].name : 'MARKET')) + ' ' + (N.pct >= 0 ? '+' : '') + N.pct + '%', cx, y + 52); }
  // session clock: the hourly bell
  const left = M2.EX.SESSION - (Date.now() % M2.EX.SESSION), mm = Math.floor(left / 60e3), ss = Math.floor(left % 60e3 / 1000);
  c.fillStyle = '#ffffff88'; c.font = '700 22px Inter, Arial'; c.fillText('NEXT BELL ' + mm + ':' + String(ss).padStart(2, '0'), cx, H - 34);
}
// a ticker ribbon texture: one long strip of "SYM price ▲%" that scrolls (texture offset)
function mrrTickerTex() {
  const cv = document.createElement('canvas'); cv.width = 4096; cv.height = 64; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
  let last = -1e9;
  const draw = () => {
    const M2 = window.FELT_MARKETS, S = mrSt(); c.fillStyle = '#020407'; c.fillRect(0, 0, 4096, 64); c.textBaseline = 'middle'; c.font = '800 36px Inter, Arial';
    if (!S || !M2) { c.fillStyle = '#3ddc84'; c.fillText('FELT EXCHANGE · LIVE PRICES', 30, 34); tex.needsUpdate = true; return; }
    let x = 20;
    for (let r = 0; r < 2 && x < 4096; r++) for (const s of M2.STOCKS) { const p = S.P[s.sym], o = (S.open || {})[s.sym] || p, ch = o ? (p - o) / o * 100 : 0; c.fillStyle = '#fff'; c.fillText(s.sym, x, 34); x += c.measureText(s.sym).width + 12; c.fillStyle = '#ffdf8a'; const pt = p >= 100 ? p.toFixed(1) : p.toFixed(2); c.fillText(pt, x, 34); x += c.measureText(pt).width + 10; c.fillStyle = ch >= 0 ? '#3ddc84' : '#ff6b6b'; const ct = (ch >= 0 ? '▲' : '▼') + Math.abs(ch).toFixed(2) + '%'; c.fillText(ct, x, 34); x += c.measureText(ct).width + 60; }
    tex.needsUpdate = true;
  };
  draw();
  anim.push(t => { tex.offset.x = (t / 60000) % 1; if (t - last > 5000) { last = t; draw(); } });
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
// a sector trading post: a column with an eight-sided hood of screens (the sector's stocks), like an exchange floor post
function mrrPostDraw(sec) {
  return (c, t) => {
    const W = 512, H = 256, M2 = window.FELT_MARKETS, S = mrSt(); c.fillStyle = '#05080e'; c.fillRect(0, 0, W, H);
    if (!M2) return; const SE = M2.SECTORS[sec]; c.fillStyle = SE.col; c.fillRect(0, 0, W, 44); c.fillStyle = '#04070c'; c.font = '900 28px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(SE.name.toUpperCase(), W / 2, 23);
    const L = M2.STOCKS.filter(s => s.sec === sec); if (!S) return;
    L.slice(0, 3).forEach((s, i) => { const y = 78 + i * 62, p = S.P[s.sym], o = (S.open || {})[s.sym] || p, ch = o ? (p - o) / o * 100 : 0;
      c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '900 34px Inter, Arial'; c.fillText(s.sym, 22, y);
      c.textAlign = 'right'; c.fillStyle = '#ffdf8a'; c.fillText(p >= 100 ? p.toFixed(1) : p.toFixed(2), 330, y); c.fillStyle = ch >= 0 ? '#3ddc84' : '#ff6b6b'; c.font = '800 28px Inter, Arial'; c.fillText((ch >= 0 ? '+' : '') + ch.toFixed(2) + '%', W - 20, y); });
  };
}
function mrrPost(F, lx, lz, sec, mats) {
  const g = new THREE.Group(); F.put(g, lx, 0, lz);
  if (lite) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 1.05, 8), mats.wood); base.position.y = 0.52; g.add(base);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.06, 8), mats.brass); top.position.y = 1.06; g.add(top);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.2, 16), mats.brass); col.position.y = 2.15; g.add(col);
  } else {   // a cabinet-maker's eight-sided booth: flat lacquered sides with framed walnut panels, brass edges and a stone top, and a turned brass column
    const oct = (a, b, h, y, m) => { const q = new THREE.CylinderGeometry(a, b, h, 8).toNonIndexed(); q.computeVertexNormals(); const o = new THREE.Mesh(q, m); o.position.y = y; g.add(o); }, stone = mrrMat(0x14181a, 0.16, 0.1);
    oct(1.3, 1.34, 0.16, 0.08, mats.brass); oct(1.16, 1.16, 0.84, 0.58, mats.dark); oct(1.22, 1.18, 0.05, 1.0, mats.brass); oct(1.32, 1.32, 0.06, 1.055, stone);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8, w = new THREE.Group(); w.rotation.y = a; g.add(w); const B = (x, y, W, H, d, z, m) => { const o = new THREE.Mesh(new RoundedBoxGeometry(W, H, d, 2, Math.min(W, H, d) * 0.4), m); o.position.set(x, y, z); w.add(o); }; B(0, 0.58, 0.6, 0.52, 0.05, 1.085, mats.wood); for (const s of [-1, 1]) { B(0, 0.58 + s * 0.3, 0.72, 0.03, 0.04, 1.085, mats.brass); B(s * 0.345, 0.58, 0.03, 0.6, 0.04, 1.085, mats.brass); } }
    g.add(turned6([[0.46, 1.08], [0.47, 1.16], [0.4, 1.2], [0.31, 1.24], [0.33, 1.3], [0.29, 1.36], [0.19, 1.46], [0.17, 2.0], [0.165, 2.5], [0.18, 2.74], [0.26, 2.82], [0.24, 2.88], [0.34, 2.98], [0.52, 3.12]], mats.brass, 1, 36));
  }
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.35, 0.95, 8, 1, true), mats.dark); hood.position.y = 3.6; g.add(hood);
  const scr = mrCanvas(512, 256, mrrPostDraw(sec), lite ? 0.5 : 1);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8, p = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.54), scr); p.position.set(Math.sin(a) * 1.45, 3.6, Math.cos(a) * 1.45); p.rotation.y = a; p.rotation.x = 0.07; g.add(p); }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.5, 0.22, 8), mats.brass); cap.position.y = 4.18; g.add(cap);
  const glow = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.025, 6, 8), glowM(window.FELT_MARKETS ? window.FELT_MARKETS.SECTORS[sec].col : '#3ddc84')); glow.rotation.x = Math.PI / 2; glow.rotation.z = Math.PI / 8; glow.position.y = 1.1; g.add(glow);
  shadowy(g); F.solid(lx, lz, 1.25, 1.25);
  return g;
}
// bronze statues: a charging bull and a bear, simple sculpted shapes (original designs)
function mrrBull(F, lx, lz, ry, mat) {
  const g = new THREE.Group(); F.put(g, lx, 0, lz, ry);
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(2.8, 0.7, 1.5, 2, 0.06), mrrMat(0x1a1b1f, 0.35, 0.2)); plinth.position.y = 0.35; g.add(plinth);
  const P = (geo, x, y, z, rx, ry2, rz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry2 || 0, rz || 0); g.add(m); return m; };
  const body = P(new THREE.CapsuleGeometry(0.42, 1.1, 6, 16), 0.05, 1.55, 0, 0, 0, Math.PI / 2 - 0.12); body.scale.set(1, 1, 0.9);
  P(new THREE.SphereGeometry(0.5, 16, 12), 0.45, 1.66, 0).scale.set(1, 1.05, 0.95);           // shoulders hump
  const head = P(new THREE.CapsuleGeometry(0.2, 0.32, 4, 12), 1.02, 1.28, 0, 0, 0, 1.0);
  P(new THREE.SphereGeometry(0.17, 12, 10), 1.2, 1.12, 0).scale.set(1, 0.8, 1.1);              // muzzle
  for (const s of [-1, 1]) {
    const horn = P(new THREE.ConeGeometry(0.06, 0.42, 8), 0.95, 1.6, s * 0.22, s * -0.9, 0, -0.5);
    P(new THREE.CapsuleGeometry(0.09, 0.55, 4, 8), 0.55, 0.95, s * 0.2, 0, 0, -0.5);              // front legs (charging)
    P(new THREE.CapsuleGeometry(0.1, 0.55, 4, 8), -0.45, 0.98, s * 0.22, 0, 0, 0.35);             // back legs
  }
  const tail = P(new THREE.CapsuleGeometry(0.035, 0.6, 4, 6), -0.75, 1.72, 0, 0, 0, -0.9);
  shadowy(g); F.solid(lx, lz, 1.4, 1.4); return g;
}
function mrrBear(F, lx, lz, ry, mat) {
  const g = new THREE.Group(); F.put(g, lx, 0, lz, ry);
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.7, 1.5, 2, 0.06), mrrMat(0x1a1b1f, 0.35, 0.2)); plinth.position.y = 0.35; g.add(plinth);
  const P = (geo, x, y, z, rz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz || 0; g.add(m); return m; };
  P(new THREE.CapsuleGeometry(0.5, 0.9, 6, 16), 0, 1.45, 0, Math.PI / 2 - 0.05).scale.set(1, 1, 0.95);
  P(new THREE.SphereGeometry(0.36, 16, 12), 0.85, 1.42, 0);
  P(new THREE.SphereGeometry(0.17, 12, 10), 1.13, 1.33, 0).scale.set(1.2, 0.85, 0.9);
  for (const s of [-1, 1]) { P(new THREE.SphereGeometry(0.1, 10, 8), 0.75, 1.75, s * 0.24); P(new THREE.CapsuleGeometry(0.15, 0.4, 4, 8), 0.5, 0.92, s * 0.25); P(new THREE.CapsuleGeometry(0.16, 0.4, 4, 8), -0.5, 0.92, s * 0.26); }
  shadowy(g); F.solid(lx, lz, 1.3, 1.3); return g;
}
// a brass armillary globe on a marble plinth, rings turning slowly, a green 'world market' core
function mrrGlobe(F, lx, lz, mats) {
  const g = new THREE.Group(); F.put(g, lx, 0, lz);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.05, 0.9, 32), new THREE.MeshPhysicalMaterial({ color: 0xe8e1d2, roughness: 0.25, clearcoat: 0.6 })); pl.position.y = 0.45; g.add(pl);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.04, 8, 40), mats.brass); trim.rotation.x = Math.PI / 2; trim.position.y = 0.9; g.add(trim);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.9, 12), mats.brass); stem.position.y = 1.35; g.add(stem);
  const rot = new THREE.Group(); rot.position.y = 2.6; rot.userData.dyn = true; g.add(rot);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 3), new THREE.MeshStandardMaterial({ color: 0x0f3a24, emissive: 0x1f8a4c, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.4, flatShading: true })); rot.add(core);
  const rings = [];
  for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.95 + k * 0.12, 0.035, 8, 64), mats.brass); r.rotation.set(k * 0.9, k * 0.6, 0); rot.add(r); rings.push(r); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 8, 64), mats.brass); band.rotation.x = Math.PI / 2 - 0.4; rot.add(band);
  anim.push(t => { rot.rotation.y = t / 4000; rings.forEach((r, i) => { r.rotation.x += 0.002 * (i + 1); }); });
  shadowy(g); F.solid(lx, lz, 1.0, 1.0); return g;
}
// the opening bell on its balcony: swings at the top of every hour (each trading session)
function mrrBell(F, lx, ly, lz, mats) {
  const g = new THREE.Group(); F.put(g, lx, ly, lz);
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.16), mats.wood); yoke.position.y = 0.95; g.add(yoke);
  for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8), mats.brass); post.position.set(s * 0.65, 0.45, 0); g.add(post); }
  const sw = new THREE.Group(); sw.userData.dyn = true; sw.position.y = 0.9; g.add(sw);
  const pts = []; for (let i = 0; i <= 14; i++) { const v = i / 14; pts.push(new THREE.Vector2(0.06 + 0.42 * Math.pow(v, 1.6) + (v > 0.92 ? 0.05 : 0), -v * 0.75)); }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mats.brass); sw.add(bell);
  anim.push(() => { const into = Date.now() % 3600e3; sw.rotation.z = into < 8000 ? Math.sin(into / 180) * 0.5 * (1 - into / 8000) : 0; });
  return g;
}
function mrrDeskMon(c, t, seed) {
  const W = 256, H = 160, M2 = window.FELT_MARKETS, S = mrSt(); c.fillStyle = '#05080e'; c.fillRect(0, 0, W, H);
  if (!M2 || !S) return; const s = M2.STOCKS[seed % M2.STOCKS.length], h = ((S.hist || {})[s.sym] || []).slice(-60).concat([S.P[s.sym]]);
  c.fillStyle = s.col; c.font = '900 22px Inter, Arial'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s.sym, 10, 18); c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText(S.P[s.sym].toFixed(2), W - 10, 18);
  if (h.length < 2) return; const lo = Math.min(...h), hi = Math.max(...h) + 1e-9, up = h[h.length - 1] >= h[0];
  c.strokeStyle = up ? '#3ddc84' : '#ff6b6b'; c.lineWidth = 3; c.beginPath(); h.forEach((v, i) => { const x = 8 + i * (W - 16) / (h.length - 1), y = H - 12 - (v - lo) / (hi - lo) * (H - 50); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
}
function exchangeRoom5(o) {
  o = Object.assign({ w: 28, d: 24, h: 9 }, o); const F = mrrFrame(o), w = o.w, d = o.d, h = o.h;
  anim.push(mrPoll);
  const mats = { brass: new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.25 }), wood: new THREE.MeshPhysicalMaterial({ color: 0x3a2414, roughness: 0.35, clearcoat: 0.8 }), dark: mrrMat(0x0c0f14, 0.5, 0.3), bronze: new THREE.MeshStandardMaterial({ color: 0x6e4a26, metalness: 0.9, roughness: 0.38 }) };
  const floorMat = new THREE.MeshPhysicalMaterial({ map: mrrFloorTex('#0d1a14', '#c9a24a', 'FELT', 'EXCHANGE · EST. 2026'), roughness: 0.25, clearcoat: 0.6 });
  if (o.shell) mrrShell(F, w, d, h, 0x24382e, floorMat, 0x1c2a24, 0x3ddc84);
  else { const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, d - 0.4), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.012; F.g.add(fl); }
  // the curved market wall on the back wall
  const R = w * 1.1, arc = (w - 3) / R, cz = -d / 2 + 0.6 + R, wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 4.6, 48, 1, true, Math.PI - arc / 2, arc), mrCanvas(2048, 512, mrrMarketWall, lite ? 1 : 2));
  wall.material.side = THREE.BackSide; F.put(wall, 0, 4.9, cz); wall.scale.x = -1;
  const frameTop = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.05, R - 0.05, 0.12, 48, 1, true, Math.PI - arc / 2, arc), mats.brass); frameTop.material = mats.brass; F.put(frameTop, 0, 7.25, cz);
  const wallBack = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.12, R + 0.12, 4.9, 48, 1, true, Math.PI - arc / 2, arc), mats.dark); F.put(wallBack, 0, 4.9, cz);
  const frameBot = frameTop.clone(); frameBot.position.y = 2.55; F.g.add(frameBot);
  // the bell balcony under the wall
  const bal = new THREE.Mesh(new RoundedBoxGeometry(5.2, 0.3, 2.0, 2, 0.08), mats.wood); F.put(bal, 0, 1.6, -d / 2 + 1.4);
  const balRail = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 0.08), mats.brass); F.put(balRail, 0, 2.6, -d / 2 + 2.35);
  for (let i = -5; i <= 5; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), mats.brass); F.put(b, i * 0.48, 2.12, -d / 2 + 2.35); }
  const balFront = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.9), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('FELT EXCHANGE', '#e9bd55', 1024, 200, 'OPENING BELL EVERY HOUR') })); F.put(balFront, 0, 1.0, -d / 2 + 2.42);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.5, 1.8), mats.wood); F.put(leg, s * 2.3, 0.75, -d / 2 + 1.4); }
  mrrBell(F, 0, 1.75, -d / 2 + 1.2, mats); F.solid(0, -d / 2 + 1.4, 2.7, 1.1);
  // ticker ribbons around three walls
  const tk = mrrTickerTex();
  const rib = (len, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.42), tk); F.put(m, x, h - 1.0, z, ry); };
  rib(d - 1, -w / 2 + 0.2, 0, Math.PI / 2); rib(d - 1, w / 2 - 0.2, 0, -Math.PI / 2); rib(w - 7, 0, d / 2 - 0.2, Math.PI);
  // four sector trading posts in the middle of the floor
  const posts = [['tech', -5.5, -3.2], ['space', 5.5, -3.2], ['fun', -5.5, 3.0], ['food', 5.5, 3.0]];
  for (const [sec, x, z] of posts) mrrPost(F, x, z, sec, mats);
  // a sunken trading pit in the center with a ring of terminals
  const pit = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.2, 0.25, 32), mats.dark); F.put(pit, 0, 0.12, -0.1);
  const pitRing = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.06, 8, 48), mats.brass); pitRing.rotation.x = Math.PI / 2; F.put(pitRing, 0, 0.26, -0.1);
  // the live price columns stand in the pit (src/exchange6.js), with terminals round the outside
  exPodium6(F, -0.1, mats); F.solid(0, -0.1, 2.9, 2.9);
  for (const a of [-1, 1]) F.station('stocks', a * 4.3, 0.1, a * Math.PI / 2, 'TRADE', '#3ddc84');
  // trading desks with twin monitors along both side walls (decor)
  const deskGeo = new RoundedBoxGeometry(2.4, 0.08, 0.9, 2, 0.03), legGeo = new THREE.BoxGeometry(0.06, 0.74, 0.8);
  let seed = 0;
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
    const lz = -d / 2 + 5 + i * 3.6, lx = side * (w / 2 - 1.4), g = new THREE.Group(); F.put(g, lx, 0, lz, side < 0 ? Math.PI / 2 : -Math.PI / 2);
    const top = new THREE.Mesh(deskGeo, mats.wood); top.position.y = 0.76; g.add(top);
    for (const s of [-1, 1]) { const l = new THREE.Mesh(legGeo, mats.dark); l.position.set(s * 1.1, 0.37, 0); g.add(l); }
    for (const s of [-0.55, 0.55]) { const mon = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), mrCanvas(256, 160, (c, t) => mrrDeskMon(c, t, seed), lite ? 0.2 : 0.5)); seed += 3; mon.position.set(s, 1.22, -0.2); g.add(mon);
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.63, 0.04), mats.dark); bk.position.set(s, 1.22, -0.23); g.add(bk); }
    const chair = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.9, 0.6, 2, 0.12), mrrMat(0x15151a, 0.5)); chair.position.set(0, 0.45, 0.75); g.add(chair);
    shadowy(g); F.solid(lx, lz, side ? 0.6 : 1.3, 1.3);
  }
  // bull and bear by the entrance, and a welcome board
  mrrGlobe(F, -w / 2 + 4.0, d / 2 - 3.4, mats); mrrGlobe(F, w / 2 - 4.0, d / 2 - 3.4, mats);
  for (const s of [-1, 1]) F.station('stocks', s * 4.4, d / 2 - 1.6, 0, 'TRADE', '#3ddc84');
  // brass chandeliers (emissive rings, no extra lights)
  for (const x of [-6, 0, 6]) { const ch = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 8, 40), mats.brass); ch.rotation.x = Math.PI / 2; F.put(ch, x, h - 1.8, 1); const gl = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.03, 6, 40), glowM('#fff1c4')); gl.rotation.x = Math.PI / 2; F.put(gl, x, h - 1.85, 1); }
  if (!lite) for (const [x, z] of [[-7, 2], [7, 2], [0, -6]]) { const L2 = new THREE.PointLight(0xfff0d0, 60, 22, 1.4); F.put(L2, x, h - 1.6, z); }
  if (typeof mergeStatic === 'function') mergeStatic(F.g);   // one mesh per material for the whole room (draw calls); moving parts are marked dyn
  return F;
}

/* ============================== SPORTSBOOK: the arena ============================== */
function mrrSbrList() { const B = MRR.sbr; if (!B || !B.events) return []; const now = Date.now(); return B.events.filter(e => e.state === 'in').concat(B.events.filter(e => e.state === 'pre' && e.odds).sort((a, b) => a.t - b.t)).concat(B.events.filter(e => e.state === 'post' && now - e.t < 8 * 3600e3)); }
// the main screen: up to 8 real games as scoreboard tiles (live first)
function mrrMainWall(c, t) {
  const W = 2048, H = 1024, L = mrrSbrList(), lg = {}; ((MRR.sbr || {}).leagues || []).forEach(l => { lg[l.id] = l; });
  if (!L.length) { c.save(); c.scale(2, 2); mrSportsDraw(c, t); c.restore(); return; }   // no real games today: the League board, wall size
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#071423'); g.addColorStop(1, '#02060c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#0e2a44'; c.fillRect(0, 0, W, 110); c.fillStyle = '#5fb0ff'; c.fillRect(0, 110, W, 6);
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '900 64px Inter, Arial'; c.fillText('FELT SPORTSBOOK', 40, 58);
  c.textAlign = 'right'; c.font = '800 38px Inter, Arial'; c.fillStyle = '#ffcf4a'; c.fillText(L.some(e => e.state === 'in') ? '● LIVE NOW' : 'TODAY’S GAMES', W - 40, 58);
  L.slice(0, 8).forEach((e, i) => {
    const col = i % 2, row = Math.floor(i / 2), x = 30 + col * 1004, y = 136 + row * 220, live = e.state === 'in', fin = e.state === 'post';
    c.fillStyle = live ? '#1b0d12' : '#0c1828'; c.fillRect(x, y, 984, 204); if (live) { c.strokeStyle = Math.floor(t / 500) % 2 ? '#ff5252' : '#ff525255'; c.lineWidth = 5; c.strokeRect(x + 3, y + 3, 978, 198); }
    const L1 = lg[e.lg] || { icon: '', name: '' }; c.textAlign = 'left'; c.fillStyle = '#7f9bb8'; c.font = '800 28px Inter, Arial'; c.fillText(L1.icon + ' ' + L1.name.toUpperCase(), x + 24, y + 30);
    c.textAlign = 'right'; c.fillStyle = live ? '#ff7b7b' : fin ? '#ffd86b' : '#9fc9ff'; c.fillText(live ? '● ' + (e.detail || 'LIVE') : fin ? (e.detail || 'FINAL').toUpperCase() : new Date(e.t).toLocaleTimeString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }), x + 960, y + 30);
    [[e.away, 88], [e.home, 154]].forEach(([tm, yy], k) => {
      c.fillStyle = tm.col; c.fillRect(x + 24, y + yy - 24, 48, 48); c.fillStyle = tm.alt; c.fillRect(x + 24, y + yy + 16, 48, 8);
      c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '800 46px Inter, Arial'; c.fillText(tm.name, x + 92, y + yy);
      c.textAlign = 'right';
      if (live || fin) { const other = k ? e.away : e.home; c.fillStyle = tm.sc > other.sc ? '#ffdf8a' : '#fff'; c.font = '900 64px Inter, Arial'; c.fillText(tm.sc == null ? '' : String(tm.sc), x + 960, y + yy); }
      else if (e.odds) { const od = k ? e.odds.home : e.odds.away; c.fillStyle = '#ffdf8a'; c.font = '900 50px Inter, Arial'; if (od) c.fillText(od.toFixed(2), x + 960, y + yy); c.fillStyle = '#9fc9ff'; c.font = '700 30px Inter, Arial'; if (e.odds.spread != null) c.fillText((k ? e.odds.spread : -e.odds.spread) > 0 ? '+' + (k ? e.odds.spread : -e.odds.spread) : String(k ? e.odds.spread : -e.odds.spread), x + 800, y + yy); }
    });
  });
}
// the hanging arena cube: four faces, each the FELT League quick games (the same board as Money Row's)
function mrrCube(F, ly, lz, size) {
  const g = new THREE.Group(); g.userData.dyn = true; F.put(g, 0, ly, lz);
  const mat = mrCanvas(1024, 512, mrSportsDraw, () => { const [S] = mrSb(); return lite ? 1 : S && S.phase === 'live' ? 6 : 1; });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(size + 0.2, size / 2 + 0.2, size + 0.2), mrrMat(0x0a0d12, 0.4, 0.6)); g.add(frame);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, p = new THREE.Mesh(new THREE.PlaneGeometry(size, size / 2), mat); p.position.set(Math.sin(a) * (size / 2 + 0.11), 0, Math.cos(a) * (size / 2 + 0.11)); p.rotation.y = a; g.add(p); }
  const gm = glowM('#5fb0ff'); for (const y of [-1, 1]) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, bar = new THREE.Mesh(new THREE.BoxGeometry(size + 0.3, 0.08, 0.08), gm); bar.position.set(Math.sin(a) * (size / 2 + 0.15), y * (size / 4 + 0.14), Math.cos(a) * (size / 2 + 0.15)); bar.rotation.y = a; g.add(bar); }
  const under = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mrCanvas(512, 512, (c) => { c.fillStyle = '#05080e'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#5fb0ff'; c.font = '900 92px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FELT', 256, 210); c.font = '800 46px Inter, Arial'; c.fillText('SPORTSBOOK', 256, 300); }, 0.1)); under.rotation.x = Math.PI / 2; under.position.y = -size / 4 - 0.11; g.add(under);
  for (const s of [-1, 1]) for (const r of [-1, 1]) { const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 3, 4), mrrMat(0x888888, 0.3, 1)); cab.position.set(s * size * 0.4, size / 4 + 1.5, r * size * 0.4); g.add(cab); }
  anim.push(t => { g.rotation.y = Math.sin(t / 9000) * 0.12; });
  return g;
}
// a reclining stadium seat
function mrrSeat(g, x, y, z, ry, mat, metal) {
  const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry; g.add(s);
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.45, 0.8, 2, 0.1), mat); base.position.y = 0.3; s.add(base);
  const back = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.85, 0.22, 2, 0.1), mat); back.position.set(0, 0.8, 0.36); back.rotation.x = -0.22; s.add(back);
  for (const a of [-1, 1]) { const arm = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.3, 0.78, 2, 0.05), metal); arm.position.set(a * 0.46, 0.6, 0.02); s.add(arm); }
  return s;
}
function sportsRoom5(o) {
  o = Object.assign({ w: 30, d: 26, h: 11 }, o); const F = mrrFrame(o), w = o.w, d = o.d, h = o.h;
  anim.push(mrPoll); anim.push(mrrPoll);
  const mats = { leather: new THREE.MeshPhysicalMaterial({ color: 0x6a1a20, roughness: 0.45, clearcoat: 0.5 }), metal: mrrMat(0x2a2e36, 0.35, 0.8), riser: mrrMat(0x15181f, 0.8), wood: new THREE.MeshPhysicalMaterial({ color: 0x2c1a10, roughness: 0.35, clearcoat: 0.8 }), brass: new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.25 }) };
  const floorMat = new THREE.MeshStandardMaterial({ map: mrrFloorTex('#0b1220', '#2d5b8a', 'FELT', 'SPORTSBOOK'), roughness: 0.6 });
  if (o.shell) mrrShell(F, w, d, h, 0x22304a, floorMat, 0x18223a, 0x4aa8ff);
  else { const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, d - 0.4), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.012; F.g.add(fl); }
  // the video wall: one huge center screen (real games) and two angled side screens (FELT League + odds)
  const cw = Math.min(16, w * 0.55), chh = cw / 2, wallZ = -d / 2 + 0.35;
  const main = new THREE.Mesh(new THREE.PlaneGeometry(cw, chh), mrCanvas(2048, 1024, mrrMainWall, () => lite ? 0.5 : 2)); F.put(main, 0, 1.6 + chh / 2, wallZ);
  const bez = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.4, chh + 0.4, 0.2), mrrMat(0x05070a, 0.3, 0.5)); F.put(bez, 0, 1.6 + chh / 2, wallZ - 0.12);
  const sw = (w - cw) / 2 - 1.0, sh = sw / 2, side = mrCanvas(1024, 512, mrSportsDraw, () => { const [S] = mrSb(); return lite ? 1 : S && S.phase === 'live' ? 6 : 1; });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), side); F.put(p, s * (cw / 2 + sw / 2 + 0.5), 2.6 + sh / 2, wallZ + 0.9, -s * 0.28); const b = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.3, sh + 0.3, 0.15), mrrMat(0x05070a, 0.3, 0.5)); F.put(b, s * (cw / 2 + sw / 2 + 0.5), 2.6 + sh / 2, wallZ + 0.8, -s * 0.28); }
  const glowBar = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.4, 0.06, 0.06), glowM('#5fb0ff')); F.put(glowBar, 0, 1.6 + chh + 0.35, wallZ);
  // stadium seating: four rising rows facing the wall
  const rows = 4, RW = w - 11, seatsPer = Math.floor((RW - 2) / 1.15);   // RW: riser width, leaves a wide aisle by the betting windows
  for (let r = 0; r < rows; r++) {
    const rz = -d / 2 + 9 + r * 2.1, ry0 = r * 0.42, riser = new THREE.Mesh(new THREE.BoxGeometry(RW, ry0 + 0.02, 2.1), mats.riser);
    if (r) { F.put(riser, 1.5, (ry0 + 0.02) / 2, rz); F.solid(1.5, rz, RW / 2, 1.05); }
    const strip = new THREE.Mesh(new THREE.BoxGeometry(RW, 0.03, 0.03), glowM('#5fb0ff')); F.put(strip, 1.5, ry0 + 0.03, rz - 1.04);
    for (let i = 0; i < seatsPer; i++) { const x = 1.5 - ((seatsPer - 1) * 1.15) / 2 + i * 1.15; if (Math.abs(x - 1.5) < 1.0) continue; mrrSeat(F.g, x, ry0, rz, Math.PI, mats.leather, mats.metal); }
    if (!r) F.solid(1.5, rz, RW / 2, 0.5);
  }
  // the model stadiums and their betting counter, between the seats and the wall (src/sports6.js)
  sportGames6(F, 1.5, -d / 2 + 2.5, mats);
  // the hanging arena cube over the seats
  mrrCube(F, h - 2.4, -d / 2 + 16.5, 4.0);
  // betting windows along the left wall (tellers), kiosks by the door
  const tl = -w / 2 + 1.0, counter = new THREE.Mesh(new RoundedBoxGeometry(1.2, 1.15, d - 10, 2, 0.06), mats.wood); F.put(counter, tl, 0.58, 2.5); F.solid(tl, 2.5, 0.6, (d - 10) / 2);
  const ctop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, d - 9.8), mats.brass); F.put(ctop, tl, 1.17, 2.5);
  for (let i = 0; i < 4; i++) { const lz = -1.8 + i * 2.9; F.station('sports', tl + 1.6, lz, -Math.PI / 2, 'BET HERE', '#5fb0ff');
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.42), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('WINDOW ' + (i + 1), '#5fb0ff', 512, 128) })); F.put(sg, tl + 0.2, 2.6, lz, Math.PI / 2);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshPhysicalMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.15, roughness: 0.05 })); F.put(glass, tl + 0.35, 1.75, lz, Math.PI / 2); }
  // odds towers on the right wall: the FELT League board again, tall
  for (const lz of [-2, 4]) { const tw = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), side); F.put(tw, w / 2 - 0.3, 3.4, lz, -Math.PI / 2); }
  for (const s of [-1, 1]) F.station('sports', s * 4.2, d / 2 - 1.6, 0, 'BET SPORTS', '#5fb0ff');
  // a long bar rail behind the top row
  const rail = new THREE.Mesh(new RoundedBoxGeometry(RW - 2, 0.08, 0.5, 2, 0.03), mats.wood); F.put(rail, 1.5, rows * 0.42 + 1.05, -d / 2 + 9 + rows * 2.1 - 0.6);
  // pennant banners in team-ish colors (made-up)
  const cols = ['#c8102e', '#1d428a', '#00843d', '#ffb81c', '#552583', '#e31837', '#004c54', '#f26522'];
  cols.forEach((col, i) => { const p = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 3), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, side: THREE.DoubleSide })); p.rotation.z = Math.PI; p.scale.z = 0.08; F.put(p, -w / 2 + 3 + i * ((w - 6) / 7), h - 1.8, d / 2 - 1.2); });
  if (!lite) for (const [x, z] of [[-8, 4], [8, 4], [0, -5], [-11, -2]]) { const L2 = new THREE.PointLight(0xdfeaff, 70, 24, 1.4); F.put(L2, x, h - 2, z); }
  // aisle lights on the steps
  for (let r = 0; r < 4; r++) { const st = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.03, 0.05), glowM('#ffcf4a')); F.put(st, 1.5, r * 0.42 + 0.03, -d / 2 + 9 + r * 2.1 - 1.04); }
  if (typeof mergeStatic === 'function') mergeStatic(F.g);   // one mesh per material for the whole room (draw calls); moving parts are marked dyn
  return F;
}

/* ============================== CHIP BANK: the banking hall ============================== */
// o = { x, z, ry, w, d, h, shell } like the rooms above. A giant round vault door on the back wall, a long teller
// counter with windows (open the Chip Bank screen), gold bars stacked behind glass, and a big rate board.
function mrrRateDraw(c, t) {
  const W = 1024, H = 512, M2 = window.FELT_MARKETS, S = mrSt(); if (M2 && S && S.bank && M2.BANK.PLAN !== S.bank) M2.bankPlan(S.bank);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d1608'); g.addColorStop(1, '#070604'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#e9bd55'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffdf8a'; c.shadowColor = '#ffbf3d'; c.shadowBlur = 24; c.font = '900 84px Georgia'; c.fillText('CHIP BANK', W / 2, 92); c.shadowBlur = 0;
  if (!M2) return; const B = M2.BANK;
  c.fillStyle = '#fff'; c.font = '900 64px Inter, Arial'; c.fillText(B.TIERS ? 'UP TO 10% A DAY' : B.RATE >= 0.05 ? Math.round(B.RATE * 100) + '% A DAY' : '10% A WEEK', W / 2, 200);
  c.fillStyle = '#c9b48a'; c.font = '700 36px Inter, Arial'; c.fillText(B.TIERS ? 'Interest every 24 hours' : 'Compounded every day' + (B.CAP ? ' · max ' + B.CAP.toLocaleString('en-US') + '/day' : B.MONTH_CAP ? ' · up to ' + B.MONTH_CAP / 1e6 + 'M a month' : ' · no limit'), W / 2, 270);
  const ex = M2.vaultProject(100000, 30); c.fillStyle = '#3ddc84'; c.font = '900 44px Inter, Arial'; c.fillText('100,000 → ' + ex.toLocaleString('en-US') + ' IN 30 DAYS', W / 2, 360);
  c.fillStyle = Math.floor(t / 900) % 2 ? '#ffdf8a' : '#8a6a30'; c.font = '800 30px Inter, Arial'; c.fillText('DEPOSIT AT ANY WINDOW', W / 2, 440);
}
function bankHall5(o) {
  o = Object.assign({ w: 26, d: 20, h: 10 }, o); const F = mrrFrame(o), w = o.w, d = o.d, h = o.h;
  anim.push(mrPoll);
  const marble = new THREE.MeshPhysicalMaterial({ map: marblePro5('calacatta', 1), color: 0xc9c3b6, roughness: 0.26, clearcoat: 0.6, clearcoatRoughness: 0.2 }), gold = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 1, roughness: 0.22 }), steel = new THREE.MeshStandardMaterial({ color: 0xc4c8d0, metalness: 0.9, roughness: 0.28 }), wood = new THREE.MeshPhysicalMaterial({ color: 0x3a2414, roughness: 0.35, clearcoat: 0.8 });
  const floorMat = new THREE.MeshPhysicalMaterial({ map: mrrFloorTex('#efe8d8', '#b8913a', '$', 'FELT CHIP BANK'), color: 0x918b80, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.12 });
  if (o.open) {
    // an open temple: columns on every side and one wall behind the vault, so you see (and walk) right through to the casino
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.026; fl.receiveShadow = !lite; F.g.add(fl);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.95, d + 0.8), marble); F.put(roof, 0, h + 0.3, 0);
    const lamps = new THREE.InstancedMesh(new THREE.CircleGeometry(0.24, 20), new THREE.MeshBasicMaterial({ color: 0xfff3dc, toneMapped: false }), 30), lm = new THREE.Matrix4(), lq = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), l1 = new THREE.Vector3(1, 1, 1);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) lamps.setMatrixAt(i * 5 + j, lm.compose(new THREE.Vector3((i + 0.5) / 6 * w - w / 2, h - 0.19, (j + 0.5) / 5 * d - d / 2), lq, l1)); F.g.add(lamps);
    const bw = 11.6, back = new THREE.Mesh(new THREE.BoxGeometry(bw, h, 0.4), marble); F.put(back, 0, h / 2, -d / 2); F.solid(0, -d / 2, bw / 2, 0.25);
    for (const [y, t] of [[0.25, 0.5], [h - 0.5, 0.3]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.2, t, 0.56), gold); F.put(b, 0, y, -d / 2); }
    const cm = surfMat5(marblePro5('calacatta', 2), 1.6, h, 1.6, { roughness: 0.28 }), at = [];
    for (let z = -d / 2; z <= d / 2 - 2; z += 4) for (const s of [-1, 1]) at.push([s * (w / 2 - 0.2), z]);
    for (const s of [-1, 1]) at.push([s * 8.8, -d / 2]);
    for (const [x, z] of at) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.5, h, 28), cm); F.put(shadowy(c), x, h / 2, z); { const k = turned6([[0.66, 0.3], [0.68, 0.36], [0.64, 0.43], [0.56, 0.46], [0.55, 0.52], [0.6, 0.57], [0.58, 0.64], [0.5, 0.68]], marble, true, 40), q = turned6([[0.45, h - 0.98], [0.5, h - 0.95], [0.5, h - 0.9], [0.46, h - 0.86], [0.5, h - 0.74], [0.62, h - 0.58], [0.66, h - 0.5]], gold, true, 40); F.put(k, x, 0, z); F.put(q, x, 0, z); } for (const y of [0.16, h - 0.36]) { const k = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.32, 1.3), gold); F.put(k, x, y, z); } F.solid(x, z, 0.6, 0.6); }
  } else if (o.shell) mrrShell(F, w, d, h, 0xd9d1c0, floorMat, 0xf0e6d0, 0xffd27a);
  else { const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, d - 0.4), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.012; F.g.add(fl); }
  // the giant vault door, slightly open, with its turning wheel
  const vz = -d / 2 + 0.4, VR = 2.7;
  vault6(F, vz, VR, { marble, gold, steel });   // src/bank6.js: the door opens when you bank
  // gold bars inside the vault, lit
  const bar = ingot6(0.5, 0.16, 0.24), bars = new THREE.InstancedMesh(bar, new THREE.MeshStandardMaterial({ color: 0xe0b04a, metalness: 1, roughness: 0.2, emissive: 0x2a1a04 }), 60), m4 = new THREE.Matrix4(); let n = 0;
  for (let l = 0; l < 4; l++) for (let i = 0; i < 6 - l; i++) for (let j = 0; j < 3 && n < 60; j++) { m4.makeTranslation(-1.4 + i * 0.55 + l * 0.27, 0.1 + l * 0.17, -0.6 + j * 0.3); bars.setMatrixAt(n++, m4); }
  bars.count = n;
  // two glass display cases of gold bars flanking the vault
  for (const sx of [-1, 1]) { const cx = sx * (VR + 3.0), cz = vz + 3.3, cs = new THREE.Group(); F.put(cs, cx, 0, cz);
    const base = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.9, 1.8, 2, 0.06), wood); base.position.y = 0.45; cs.add(base);
    const b2 = bars.clone(); b2.position.set(0.1, 0.92, 0.3); cs.add(b2);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.1, 1.7), new THREE.MeshPhysicalMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.18, roughness: 0.02, metalness: 0.1, depthWrite: false })); glass.position.y = 1.47; cs.add(glass);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 1.8), gold); lid.position.y = 2.04; cs.add(lid);
    F.solid(cx, cz, 1.7, 0.9); }
  F.solid(0, vz + 1.0, VR + 0.8, 1.4);
  // the rate board above the vault and on the entrance wall
  const board = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), mrCanvas(1024, 512, mrrRateDraw, lite ? 0.5 : 1)); F.put(board, 0, h - 1.75, vz + 2.05);
  // teller counters on both side walls with windows
  for (const side of [-1, 1]) {
    const lx = side * (w / 2 - 1.2), cnt = new THREE.Mesh(new RoundedBoxGeometry(1.2, 1.2, d - 6, 2, 0.06), wood); F.put(cnt, lx, 0.6, 1); F.solid(lx, 1, 0.6, (d - 6) / 2);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.07, d - 5.8), marble); F.put(top, lx, 1.23, 1);
    // panelled front: raised walnut fields in a gold hairline, a brass foot rail
    { const L = d - 6, n = Math.round(L / 1.5), fx = lx - side * 0.605; for (let i = 0; i < n; i++) { const pz = 1 + ((i + 0.5) / n - 0.5) * L; F.put(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.76, L / n - 0.26), gold), fx, 0.62, pz); F.put(new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.7, L / n - 0.32, 3, 0.025), wood), fx, 0.62, pz); } const rl = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, L, 14).rotateX(Math.PI / 2), gold); F.put(rl, fx - side * 0.16, 0.2, 1); F.put(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, L), gold), fx, 0.07, 1); }
    for (let i = 0; i < 3; i++) { const lz = -3 + i * 4; F.station('bank', lx - side * 1.6, lz, side < 0 ? -Math.PI / 2 : Math.PI / 2, 'CHIP BANK', '#ffd86b');
      // the teller's window: a gold frame with bars and a gap to pass chips through, and a green banker's lamp beside it
      const bar = (wx, hy, wz, y, z) => F.put(new THREE.Mesh(new THREE.BoxGeometry(wx, hy, wz), gold), lx, y, z); for (const q of [-1, 1]) bar(0.09, 1.35, 0.09, 1.93, lz + q * 0.78); bar(0.12, 0.12, 1.72, 2.62, lz); bar(0.06, 0.05, 1.5, 1.56, lz);
      for (let b = -4; b <= 4; b++) F.put(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.04, 10), gold), lx, 2.08, lz + b * 0.16);
      F.put(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.04, 22), gold), lx, 1.29, lz + 1.3); F.put(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 10), gold), lx, 1.46, lz + 1.3);
      const shade = new THREE.CylinderGeometry(0.13, 0.13, 0.46, 20, 1, false, -Math.PI / 2, Math.PI); shade.rotateX(-Math.PI / 2); F.put(new THREE.Mesh(shade, new THREE.MeshStandardMaterial({ color: 0x0f7a45, roughness: 0.25, emissive: 0x0a5a32, side: THREE.DoubleSide })), lx, 1.62, lz + 1.3); F.put(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.38, 10).rotateX(Math.PI / 2), glowM('#fff1c9')), lx, 1.63, lz + 1.3); }
  }
  // marble columns
  if (!o.open) for (const x of [-w / 2 + 3.2, w / 2 - 3.2]) for (const z of [-d / 2 + 2.5, d / 2 - 2.5]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, h, 24), marble); F.put(col, x, h / 2, z); const cap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), gold); F.put(cap, x, h - 0.15, z); const bs = cap.clone(); bs.position.y = 0.15; F.g.add(bs); F.solid(x, z, 0.55, 0.55); }
  for (const s of [-1, 1]) F.station('bank', s * 3.2, d / 2 - 2.2, 0, 'CHIP BANK', '#ffd86b');
  if (!lite) for (const [x, z] of [[-6, 2], [6, 2], [0, -3]]) { const L2 = new THREE.PointLight(0xfff2d8, o.open ? 15 : 55, 20, 1.4); F.put(L2, x, h - (o.open ? 4 : 1.5), z); }
  if (typeof mergeStatic === 'function') mergeStatic(F.g);   // one mesh per material for the whole room (draw calls); moving parts are marked dyn
  return F;
}
