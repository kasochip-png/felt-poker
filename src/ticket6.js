/* ---------------- Pull tabs as a real ticket (Dec 23) ----------------
   Drop a chip on a bin, buy, and a card slides out of that bin and up in front of you. Five perforated tabs cover five windows:
   grab a tab's right edge and pull it across, or tap it, and it curls back, tears off and falls. The panel hands its state over as
   G6S.pulltab = { price, t: { price, rows, line, win }, open: [bool x5] } and hears back through window.ptTorn(i). */
const TK_COL = ['#c0392b', '#2468b4', '#1f8f52', '#7d3c98'], TK_SYM = {
  clover(c) { c.fillStyle = '#2a9a4a'; for (const [x, y] of [[-13, -4], [13, -4], [0, -20]]) { c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); } c.strokeStyle = '#1d6b34'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(2, 18, 12, 28); c.stroke(); },
  lemon(c) { c.fillStyle = '#f4c81e'; c.save(); c.rotate(-0.5); c.beginPath(); c.ellipse(0, 0, 30, 20, 0, 0, 7); c.fill(); c.beginPath(); c.arc(29, 0, 7, 0, 7); c.arc(-29, 0, 5, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-8, -8, 12, 5, 0, 0, 7); c.fill(); c.restore(); },
  cherry(c) { c.strokeStyle = '#2f7a35'; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, 10); c.quadraticCurveTo(-8, -18, 10, -28); c.quadraticCurveTo(16, -8, 15, 12); c.stroke(); c.fillStyle = '#c4162e'; for (const [x, y] of [[-15, 14], [15, 16]]) { c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,255,255,.6)'; for (const [x, y] of [[-19, 9], [11, 11]]) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } },
  bell(c) { c.fillStyle = '#e0a21b'; c.beginPath(); c.moveTo(-26, 17); c.quadraticCurveTo(-17, 8, -17, -8); c.quadraticCurveTo(-15, -28, 0, -28); c.quadraticCurveTo(15, -28, 17, -8); c.quadraticCurveTo(17, 8, 26, 17); c.closePath(); c.fill(); c.fillStyle = '#8a5a0c'; c.beginPath(); c.arc(0, 21, 7, 0, 7); c.fill(); },
  star(c) { c.fillStyle = '#f2b51d'; c.strokeStyle = '#a86f08'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 13 : 31; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); },
  gem(c) { c.fillStyle = '#3aa7e0'; c.beginPath(); c.moveTo(-28, -8); c.lineTo(-15, -24); c.lineTo(15, -24); c.lineTo(28, -8); c.lineTo(0, 28); c.closePath(); c.fill(); c.fillStyle = '#a9e2fb'; c.beginPath(); c.moveTo(-11, -8); c.lineTo(0, -24); c.lineTo(11, -8); c.lineTo(0, 28); c.closePath(); c.fill(); },
  seven(c) { c.fillStyle = '#d3122a'; c.strokeStyle = '#f3c04a'; c.lineWidth = 7; c.font = '900 66px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText('7', 0, 3); c.fillText('7', 0, 3); },
};
function ticket6(g) {
  const TW = 1.3, TH = 1.2, PX = 760, FW = 1.14, FH = 0.148, rowY = i => 0.235 - i * 0.166, tk = new THREE.Group(); tk.userData.dyn = true; tk.visible = false; g.add(tk);
  const cv = document.createElement('canvas'); cv.width = TW * PX; cv.height = TH * PX; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const edge = new THREE.MeshStandardMaterial({ color: 0xe9dfc8, roughness: 0.8 }), face = new THREE.MeshStandardMaterial({ map: tex, color: 0xdedad2, roughness: 0.62 }), card = new THREE.Mesh(new THREE.BoxGeometry(TW, TH, 0.014), [edge, edge, edge, edge, face, edge]); tk.add(card);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(FW + 0.08, FH + 0.03), new THREE.MeshBasicMaterial({ color: 0xffd257, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); glow.position.z = 0.012; tk.add(glow);
  const fcv = document.createElement('canvas'); fcv.width = 912; fcv.height = 118; const fc = fcv.getContext('2d'), ftex = new THREE.CanvasTexture(fcv); ftex.colorSpace = THREE.SRGBColorSpace; ftex.anisotropy = 8;
  const front = new THREE.MeshStandardMaterial({ map: ftex, color: 0xdedad2, roughness: 0.55 }), back = new THREE.MeshStandardMaterial({ color: 0xcbb994, roughness: 0.9, side: THREE.BackSide }), SEG = 30, flaps = [];
  for (let i = 0; i < 5; i++) { const geo = new THREE.PlaneGeometry(FW, FH, SEG, 1), h = new THREE.Group(); h.add(new THREE.Mesh(geo, front), new THREE.Mesh(geo, back)); h.children.forEach(m => m.frustumCulled = false); tk.add(h); flaps.push({ h, geo, x0: Float32Array.from(geo.attributes.position.array), p: 0, shown: -1, off: null, auto: 0 }); }
  // curl the tab back from its right edge: p = 0 closed, 1 all the way across
  const bend = (f, p) => { if (Math.abs(f.shown - p) < 0.0005) return; f.shown = p; const a = f.geo.attributes.position, r = 0.035, xf = FW / 2 - p * FW; for (let k = 0; k < a.count; k++) { const x = f.x0[k * 3], s = x - xf, th = s / r; if (s <= 0) { a.setX(k, x); a.setZ(k, 0); } else if (th < Math.PI) { a.setX(k, xf + Math.sin(th) * r); a.setZ(k, r * (1 - Math.cos(th))); } else { a.setX(k, xf - (s - Math.PI * r)); a.setZ(k, 2 * r + (s - Math.PI * r) * 0.12); } } a.needsUpdate = true; f.geo.computeVertexNormals(); needs = true; };
  const print = S => {
    const P = window.FELT_PULLTAB, T = S.t, col = TK_COL[Math.max(0, P.PRICES.indexOf(T.price))], w = cv.width, h = cv.height, done = S.open.every(Boolean);
    c.fillStyle = '#fbf3df'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(14, 14, w - 28, 176); c.strokeStyle = '#d9a63a'; c.lineWidth = 9; c.strokeRect(16, 16, w - 32, h - 32);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffe7a8'; c.font = '700 96px Cinzel, Georgia, serif'; c.fillText('PULL TABS', w * 0.4, 106, w * 0.62); c.beginPath(); c.arc(w - 150, 103, 74, 0, 7); c.fill(); c.fillStyle = col; c.font = '900 62px Inter, Arial'; c.fillText(String(T.price), w - 150, 107);
    T.rows.forEach((r, i) => { const y = h / 2 - rowY(i) * PX, x0 = w / 2 - FW * PX / 2, win = done && T.line === i; c.fillStyle = win ? '#ffe391' : '#eee1c3'; c.fillRect(x0, y - FH * PX / 2, FW * PX, FH * PX); c.strokeStyle = win ? '#1c8a4a' : '#b9a376'; c.lineWidth = win ? 8 : 3; c.strokeRect(x0, y - FH * PX / 2, FW * PX, FH * PX);
      r.forEach((k, j) => { c.save(); c.translate(w / 2 + (j - 1) * 0.36 * PX, y); c.scale(1.45, 1.45); TK_SYM[P.SYMS[k]](c); c.restore(); }); });
    c.fillStyle = '#6b5a35'; c.font = '700 30px Inter, Arial'; c.fillText('Three of a kind across one window wins', w / 2, h - 40); tex.needsUpdate = true;
    fc.fillStyle = col; fc.fillRect(0, 0, 912, 118); fc.strokeStyle = 'rgba(255,231,168,.35)'; fc.lineWidth = 3; for (let x = -120; x < 912; x += 26) { fc.beginPath(); fc.moveTo(x, 118); fc.lineTo(x + 118, 0); fc.stroke(); }
    fc.fillStyle = col; fc.fillRect(250, 14, 412, 90); fc.fillStyle = '#ffe7a8'; fc.font = '700 60px Cinzel, Georgia, serif'; fc.textAlign = 'center'; fc.textBaseline = 'middle'; fc.fillText('FELT', 456, 62); fc.font = '900 54px Inter, Arial'; fc.fillText('\u2039', 850, 56); fc.fillText('\u2039', 822, 56);
    fc.setLineDash([12, 9]); fc.strokeStyle = '#fbf3df'; fc.lineWidth = 5; fc.strokeRect(4, 4, 904, 110); fc.setLineDash([]); ftex.needsUpdate = true;
  };
  const inv = new THREE.Matrix4(), v = new THREE.Vector3(), at = ray => { tk.updateMatrixWorld(); const h = ray.intersectObject(card, false)[0]; return h ? v.copy(h.point).applyMatrix4(inv.copy(card.matrixWorld).invert()) : null; };
  let cur = null, wasDone = false, t0 = 0, last = 0, grab = null;
  const tear = i => { const f = flaps[i]; if (f.off) return; f.off = { x: 0, y: rowY(i), z: 0.03, vx: -0.35 - Math.random() * 0.3, vy: 0.5, vz: 0.55 + Math.random() * 0.3, a: 0, w: 2.5 + Math.random() * 3 }; needs = true; };
  g.userData.piece = {
    spot(i, u) { tk.updateMatrixWorld(); const q = tk.localToWorld(new THREE.Vector3(FW * (0.5 - u), rowY(i), 0.02)).project(cam), r = R.domElement.getBoundingClientRect(); return [r.left + (q.x + 1) / 2 * r.width, r.top + (1 - q.y) / 2 * r.height]; },   // where a tab is on the screen, for the play test
    press(ray) { const S = G6S.pulltab; if (!S || !S.t || !tk.visible) return false; const p = at(ray); if (!p) return false; if (performance.now() - t0 < 500) return true;
      for (let i = 0; i < 5; i++) if (!S.open[i] && !flaps[i].off && !flaps[i].auto && Math.abs(p.y - rowY(i)) < FH / 2 + 0.008 && Math.abs(p.x) < FW / 2 + 0.05) { grab = { i, x: p.x, far: 0 }; return true; } return true; },
    rub(ray) { if (!grab) return; const p = at(ray), f = flaps[grab.i]; if (!p) return; const d = Math.max(0, grab.x - p.x) / FW; grab.far = Math.max(grab.far, Math.abs(p.x - grab.x)); f.p = Math.min(0.98, d * 1.15); needs = true; if (f.p > 0.72) { const i = grab.i; grab = null; f.auto = 1; if (window.ptTorn) window.ptTorn(i); } },
    drop() { if (!grab) return; const i = grab.i, f = flaps[i], tap = grab.far < 0.03; grab = null; if (tap || f.p > 0.45) { f.auto = 1; if (window.ptTorn) window.ptTorn(i); } } };
  anim.push(t => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; const S = G6S.pulltab, T = S && S.t;
    if (T !== cur) { cur = T || null; wasDone = false; grab = null; tk.visible = !!T; glow.material.opacity = 0; needs = true; if (T) { t0 = performance.now(); flaps.forEach((f, i) => { f.p = 0; f.auto = 0; f.at = 0; f.off = null; f.h.visible = !S.open[i]; f.h.position.set(0, rowY(i), 0.012); f.h.rotation.set(0, 0, 0); bend(f, 0); }); print(S); } }
    if (!T) return;
    const u = Math.min(1, (performance.now() - t0) / 800), e = 1 - (1 - u) ** 3, bx = -0.54 + Math.max(0, window.FELT_PULLTAB.PRICES.indexOf(T.price)) * 0.36;
    if (u < 1 || tk.userData.u !== 1) { tk.userData.u = u; tk.position.set(bx * (1 - e), 1.4 + 0.6 * e, 0.1 + 0.34 * e); tk.rotation.set(-0.3 * e, (1 - e) * 0.5, 0); tk.scale.setScalar(0.22 + 0.78 * e); needs = true; }
    const next = S.open.findIndex(o => !o); let n = 0;
    flaps.forEach((f, i) => { if (!f.h.visible) return;
      if (S.open[i] && !f.auto && !f.off) { f.auto = 1; f.at = t + n++ * 170; }
      if (f.off) { const o = f.off; o.vy -= 3.4 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.a += o.w * dt; f.h.position.set(o.x, o.y, o.z); f.h.rotation.set(o.a * 0.7, o.a * 0.3, o.a * 0.4); needs = true; if (o.y < -1.6) f.h.visible = false; return; }
      if (f.auto && f.at > t) { needs = true; return; }
      if (f.auto === 1) { f.p = Math.min(1, f.p + dt * 3.4); if (f.p >= 0.96) tear(i); }
      else if (!(grab && grab.i === i)) { const lift = i === next && !lite ? 0.055 + 0.03 * Math.sin(t / 320) : 0; f.p += (lift - f.p) * Math.min(1, dt * 9); }
      bend(f, f.p); });
    const done = S.open.every(Boolean); if (done !== wasDone && !flaps.some(f => f.h.visible && !f.off)) { wasDone = done; print(S); needs = true; if (done && window.ptShown) window.ptShown(); }
    if (wasDone && T.line >= 0) { glow.position.y = rowY(T.line); glow.material.opacity = 0.16 + 0.14 * Math.sin(t / 170); needs = true; }
  });
}
