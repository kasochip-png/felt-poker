/* ---------------- The themed slots with real reels (Dec 25) ----------------
   Sit down at any of the themed machines and five reels of solid tiles roll behind its window. The panel (src/games-ui.js, NG.vs) holds the game:
   this file only turns the reels, stops them on what the server drew, lifts the winning tiles and lays gold bars along the winning lines.
   One set of reels serves every machine: it stands in the one you are sitting at. All 25 tiles are one mesh. */
const VS6 = { rig: null, on: false, theme: null, rs: null, land: 0, sig: '' };
const VS6D = { y: 1.92, z: 0.34, row: 0.3, w: 0.236, R: 1.15, tw: 0.224, th: 0.284, td: 0.07, syms: ['10', 'J', 'Q', 'K', 'A', 'H1', 'H2', 'H3', 'H4', 'W', 'B', '7'], cw: 208, ch: 264 };
const vs6At = (r, row) => { const D = VS6D, a = (row - 1) * D.row / D.R; return { x: (r - 2) * D.w, y: D.y - Math.sin(a) * D.R, z: D.z - (1 - Math.cos(a)) * D.R, a }; };
function vs6Rand(r, n) { const h = Math.sin(n * 12.9898 + r * 78.233) * 43758.5453, S = VS6D.syms, i = Math.floor((h - Math.floor(h)) * 100); return S[i < 60 ? i % 5 : i < 90 ? 5 + i % 4 : i < 96 ? 9 : i < 99 ? 10 : 11]; }
// one picture with the twelve faces of a theme, and a gold patch for the tiles' edges
function vs6Skin(key) {
  const V = VS6, D = VS6D, c = V.rig.cv.getContext('2d'), T = (window.VS_THEMES[key] || window.VS_THEMES.pharaoh).sym; V.theme = key;
  c.clearRect(0, 0, 1024, 1024);
  D.syms.forEach((s, i) => { const x = (i % 4) * D.cw, y = Math.floor(i / 4) * D.ch, roy = window.VS_ROYAL[s], d = roy ? null : s === '7' ? ['7', 'MEGA', '#ffe08a', '#b0101c'] : T[s], hi = !!d;
    const g = c.createLinearGradient(0, y, 0, y + D.ch); if (hi) { g.addColorStop(0, d[3]); g.addColorStop(1, '#0b0a14'); } else { g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#dccfb4'); }
    c.fillStyle = g; c.fillRect(x, y, D.cw, D.ch); c.lineWidth = 9; c.strokeStyle = hi ? d[2] : '#c79a3c'; c.strokeRect(x + 9, y + 9, D.cw - 18, D.ch - 18);
    c.textAlign = 'center'; c.textBaseline = 'middle'; const t = hi ? d[0] : s, long = t.length > 2, cx = x + D.cw / 2, cy = y + (hi && !long ? 116 : D.ch / 2);
    c.font = '900 ' + (t === 'WILD' ? 66 : long ? (t.length > 3 ? 46 : 78) : s === '7' ? 176 : hi ? 140 : 138) + 'px Georgia, "Segoe UI Symbol", "Noto Sans Symbols", serif';
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillText(t, cx + 4, cy + 6); c.fillStyle = hi ? d[2] : { '10': '#2455b8', J: '#12805a', Q: '#a8206a', K: '#a86a08', A: '#b8301c' }[s]; c.fillText(t, cx, cy);
    if (hi && d[1]) { c.font = '800 27px Inter, Arial'; c.fillStyle = '#fff4d6'; c.fillText(d[1].toUpperCase(), cx, y + D.ch - 38); } });
  c.fillStyle = '#d9a83f'; c.fillRect(900, 900, 124, 124); V.rig.tex.needsUpdate = true;
}
function vs6Build() {
  const D = VS6D, g = new THREE.Group(), N = 25, F = 5, pos = new Float32Array(N * F * 12), uv = new Float32Array(N * F * 8), col = new Float32Array(N * F * 12), ix = [];
  g.userData.dyn = true;
  for (let q = 0; q < N * F; q++) { const o = q * 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); if (q % F) for (let k = 0; k < 4; k++) { uv[(o + k) * 2] = 960 / 1024; uv[(o + k) * 2 + 1] = 1 - 960 / 1024; } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage)); geo.setIndex(ix);
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const tiles = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, toneMapped: false })); tiles.frustumCulled = false; g.add(tiles);
  // the window: a dark back, a deep frame, gold posts between the reels
  const box = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; }, cab = slotMaterials().cab, gold = new THREE.MeshStandardMaterial({ color: 0xe2b04a, roughness: 0.28, metalness: 0.85 });
  box(1.26, 1.5, 0.02, 0, D.y, 0.165, new THREE.MeshBasicMaterial({ color: 0x07060c }));
  box(1.36, 0.34, 0.33, 0, D.y + 0.62, 0.325, cab); box(1.36, 0.27, 0.33, 0, D.y - 0.585, 0.325, cab);
  for (const s of [-1, 1]) { box(0.08, 1.5, 0.33, s * 0.64, D.y, 0.325, cab); box(0.022, 0.94, 0.03, s * 0.6, D.y, 0.485, gold); box(1.22, 0.022, 0.03, 0, D.y + s * 0.46, 0.485, gold); }
  for (let i = 0; i < 4; i++) box(0.008, 0.9, 0.16, (i - 1.5) * D.w, D.y, 0.3, gold);
  // the lit strips over and under the reels: the megapot, and what just happened
  const strip = (y, h) => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / 1.2); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(0, y, 0.4925); g.add(m); return { c, t, s: '' }; };
  const top = strip(D.y + 0.62, 0.24), bot = strip(D.y - 0.58, 0.15);
  const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: 0xffd766, toneMapped: false }), 4); bars.frustumCulled = false; bars.visible = false; g.add(bars);
  VS6.rig = { g, geo, pos, uv, col, cv, tex, tiles, top, bot, bars }; VS6.rs = [0, 1, 2, 3, 4].map(r => ({ p: r * 7, v: 0, key: null, to: null, t0: 0, from: 0, at: 0, set: {} }));
  ['A', 'H1', 'K', 'W', 'Q', 'H3', '7'].forEach((s, i, L) => { for (let r = 0; r < 5; r++) if (i < 3) VS6.rs[r].set[VS6.rs[r].p - i] = L[(r + i) % 7]; });
  let last = 0; anim.push(t => { if (!VS6.on) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; vs6Step(t, dt); needs = true; });
}
function vs6Strip(S, txt, c1, sub) {
  const k = txt + c1 + (sub || ''); if (S.s === k) return; S.s = k; const c = S.c.getContext('2d'), W = S.c.width, H = S.c.height; c.fillStyle = '#140a1c'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 6; c.strokeRect(4, 4, W - 8, H - 8);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = c1; if (sub) { c.font = '800 40px Inter, Arial'; c.fillText(sub, W / 2, 44); }
  c.font = '900 ' + (sub ? 104 : 74) + 'px Georgia, serif'; c.fillText(txt, W / 2, sub ? 130 : H / 2 + 4, W - 60); S.t.needsUpdate = true;
}
function vs6Step(t, dt) {
  const V = VS6, D = VS6D, G = V.rig, S = NG.vs, R = S.res, sp = R ? R.spins[S.i] : null, GMV = window.FELT_GAMES.VS; if (S.theme !== V.theme) vs6Skin(S.theme);
  let still = true;
  V.rs.forEach((q, r) => {
    const roll = NG.busy && r >= S.stopped;
    if (roll) { if (q.to != null) q.to = null; q.v = Math.min(19, q.v + dt * 90); q.p += q.v * dt; still = false; for (const k in q.set) if (+k < q.p - 6) delete q.set[k]; }
    else if (sp && (q.res !== R || q.i !== S.i)) { q.res = R; q.i = S.i; q.from = q.p; q.to = Math.ceil(q.p) + 3; q.t0 = t; for (let w = 0; w < 3; w++) q.set[q.to - w] = sp.grid[r][w]; }   // comes to rest on what was drawn
    else if (q.to == null && q.v) { q.from = q.p; q.to = Math.ceil(q.p) + 1; q.t0 = t; }   // the call failed: just roll out
    if (q.to != null && !roll) { const u = Math.min(1, (t - q.t0) / 380), c = 1.25, e = 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); q.p = q.from + (q.to - q.from) * e; if (u >= 1) { q.p = q.to; q.to = null; q.v = 0; V.land = t; } else still = false; }
  });
  // the winning line on show, one after another
  const L = still && sp && S.stopped >= 5 && sp.lines.length ? sp.lines : null, ln = L && L[Math.floor((t - V.land) / 1100) % L.length], hit = {}; if (L) L.forEach(l => { const P = GMV.LINES[l.i]; for (let r = 0; r < l.n; r++) hit[r + '_' + P[r]] = l === ln ? 2 : hit[r + '_' + P[r]] || 1; });
  if (still && sp && sp.add) sp.grid.forEach((c, r) => c.forEach((s, w) => { if (s === 'B') hit[r + '_' + w] = 2; }));
  const any = Object.keys(hit).length > 0, pulse = 0.5 + 0.5 * Math.sin(t / 130), { pos, uv, col } = G; let q = 0;
  for (let r = 0; r < 5; r++) { const m = V.rs[r], base = Math.floor(m.p + 1e-6) + 1;
    for (let i = 0; i < 5; i++) { const n = base - i, row = m.p - n, A = vs6At(r, row), s = m.set[n] || vs6Rand(r, n), si = D.syms.indexOf(s), h = hit[r + '_' + Math.round(row)] || 0, k = h === 2 ? 1 + 0.05 * pulse : 1, out = h === 2 ? 0.05 + 0.025 * pulse : 0;
      const hw = D.tw / 2 * k, hh = D.th / 2 * k, ca = Math.cos(A.a), sa = Math.sin(A.a), zf = out, zb = -D.td, P = (x, y, z) => [A.x + x, A.y + y * ca - z * sa, A.z + out * 0 + z * ca + y * sa];
      const c = [P(-hw, -hh, zf), P(hw, -hh, zf), P(hw, hh, zf), P(-hw, hh, zf), P(-hw, -hh, zb), P(hw, -hh, zb), P(hw, hh, zb), P(-hw, hh, zb)], faces = [[0, 1, 2, 3], [3, 2, 6, 7], [4, 5, 1, 0], [1, 5, 6, 2], [4, 0, 3, 7]];
      const lum = (any && !h ? 0.34 : h === 2 ? 1 : 0.92) * (1 - 0.35 * Math.min(1, Math.abs(row - 1) / 2)), u0 = (si % 4) * D.cw / 1024, v0 = 1 - (Math.floor(si / 4) + 1) * D.ch / 1024, u1 = u0 + D.cw / 1024, v1 = v0 + D.ch / 1024;
      uv.set([u0, v0, u1, v0, u1, v1, u0, v1], q * 8);
      for (let f = 0; f < 5; f++, q++) { const sh = lum * [1, 1, 0.45, 0.65, 0.65][f]; for (let j = 0; j < 4; j++) { const o = (q * 4 + j) * 3; pos.set(c[faces[f][j]], o); col[o] = col[o + 1] = col[o + 2] = sh; } } } }
  for (const k of ['position', 'uv', 'color']) G.geo.attributes[k].needsUpdate = true;
  G.bars.visible = !!ln; if (ln) { const P = GMV.LINES[ln.i], m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1); for (let i = 0; i < 4; i++) { const a = vs6At(i, P[i]), b = vs6At(i + 1, P[i + 1]), l = i < ln.n - 1 ? Math.hypot(b.x - a.x, b.y - a.y) : 0; qt.setFromAxisAngle(z, Math.atan2(b.y - a.y, b.x - a.x)); m4.compose(new THREE.Vector3((a.x + b.x) / 2, (a.y + b.y) / 2, D.z + 0.09), qt, new THREE.Vector3(l || 0.0001, l ? 1 : 0.0001, l ? 1 : 0.0001)); G.bars.setMatrixAt(i, m4); } G.bars.instanceMatrix.needsUpdate = true; }
  vs6Strip(G.top, Math.floor(S.potShow || S.pot || 250000).toLocaleString('en-US'), '#ffe08a', 'M E G A P O T');
  const nf = R ? R.spins.length - 1 : 0, got = R ? R.spins.slice(0, S.i + 1).reduce((a, x) => a + x.win, 0) : 0;
  vs6Strip(G.bot, !R || !still ? (S.i && R ? 'FREE SPIN ' + S.i + ' OF ' + nf : NG.busy ? 'GOOD LUCK' : '20 LINES \u00b7 LEFT TO RIGHT') : R.mega && S.i === nf ? 'MEGAPOT!' : sp.add ? sp.add + ' FREE SPINS!' : got ? 'WIN ' + got.toLocaleString('en-US') + (S.i < nf ? ' \u00b7 ' + (nf - S.i) + ' TO GO' : '') : S.i < nf ? 'FREE SPINS: ' + (nf - S.i) + ' TO GO' : 'NO WIN THIS TIME', got || (sp && sp.add) ? '#7dffb0' : '#ffe9c0');
}
function vs6Open(P, tb) { if (!VS6.rig) vs6Build(); const g = VS6.rig.g; g.position.setFromMatrixPosition(P); g.quaternion.setFromRotationMatrix(P); tb.add(g); VS6.theme = null; VS6.on = true; }
function vs6Close() { VS6.on = false; }
