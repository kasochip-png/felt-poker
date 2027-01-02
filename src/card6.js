/* ---------------- The Card Room (Dec 23): Silver, Gold and Black cards ----------------
   Three heavy metal cards standing under glass. Drop chips on a card's plate until its price is covered, press BUY, and the card
   lifts out, spins, and comes down engraved with your name. A card is for show only: a badge by your name that everyone sees, and
   the Black Card gets you announced when you walk in. Nothing about the odds or your chips changes. Server: comp.card. */
const CARDS6 = [['silver', 'SILVER CARD', 75000], ['gold', 'GOLD CARD', 2500000], ['black', 'BLACK CARD', 100000000]];
const CARD6 = { on: false, c: [], tray: null, sig: '', have: 0, name: '', buy: null };
const CARD6_COL = [['#f4f7fb', '#aeb7c4', '#6d7683', '#1c222b'], ['#fff0b8', '#e2b04a', '#93651a', '#3a2405'], ['#3a3d46', '#14151a', '#050507', '#f0c35a']];
function cardFace6(k, name, back) {
  return canvasTex(1024, 640, (c, W, H) => {
    const [a, b, d, ink] = CARD6_COL[k], g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, a); g.addColorStop(0.45, b); g.addColorStop(0.62, a); g.addColorStop(1, d); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalAlpha = 0.09; c.strokeStyle = k === 2 ? '#fff' : '#000'; c.lineWidth = 1; for (let y = 0; y < H; y += 4) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.globalAlpha = 1;   // brushed metal
    c.strokeStyle = ink; c.lineWidth = 8; c.beginPath(); c.roundRect(22, 22, W - 44, H - 44, 34); c.stroke(); c.lineWidth = 2; c.beginPath(); c.roundRect(38, 38, W - 76, H - 76, 24); c.stroke();
    c.fillStyle = ink; c.textBaseline = 'middle';
    if (back) { c.textAlign = 'center'; c.font = '700 230px Cinzel, Georgia'; c.fillText('F', W / 2, H / 2 - 20); c.font = '700 34px Inter, Arial'; c.fillText('FELT CASINO', W / 2, H - 120); return; }
    c.textAlign = 'left'; c.font = '700 92px Cinzel, Georgia'; c.fillText('FELT', 76, 112); c.textAlign = 'right'; c.font = '700 44px Cinzel, Georgia'; c.fillText(CARDS6[k][1], W - 76, 112);
    // a poker chip emblem where a bank card would have its chip
    c.save(); c.translate(172, 300); c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 72, 0, 7); c.stroke(); c.lineWidth = 26; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(0, 0, 56, i * Math.PI / 3, i * Math.PI / 3 + 0.42); c.stroke(); } c.font = '900 52px Cinzel, Georgia'; c.textAlign = 'center'; c.fillText('F', 0, 4); c.restore();
    c.textAlign = 'left'; let fs = 74; c.font = '800 ' + fs + 'px Inter, Arial'; while (c.measureText(name).width > W - 160) { fs -= 4; c.font = '800 ' + fs + 'px Inter, Arial'; } c.shadowColor = k === 2 ? 'rgba(255,200,90,.5)' : 'rgba(255,255,255,.7)'; c.shadowOffsetY = 3; c.fillText(name, 76, 520);
  });
}
function cardCase6(L) {
  const g = ngGroup(L), { gold, light, ivory } = mats6(), dark = nero6(), glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, roughness: 0.02, metalness: 0.1, depthWrite: false });
  P6(g, rbox6(4.7, 0.16, 3.4, 0.06), dark, 0, 0.08, -0.45); P6(g, new THREE.BoxGeometry(4.74, 0.03, 3.44), gold, 0, 0.05, -0.45);
  P6(g, rbox6(4.3, 0.95, 0.9, 0.05), ivory, 0, 0.62, -1.25); P6(g, rbox6(4.4, 0.08, 1, 0.03), dark, 0, 1.12, -1.25); for (const y of [0.2, 1.06]) P6(g, new THREE.BoxGeometry(4.36, 0.035, 0.96), gold, 0, y, -1.25); panels6(g, 4.1, 0.74, 0, 0.63, -0.8);
  P6(g, rbox6(4.4, 0.2, 0.5, 0.05), dark, 0, 3.05, -1.5); for (const s of [-1, 1]) P6(g, new THREE.CylinderGeometry(0.06, 0.06, 1.9, 16), gold, s * 2.1, 2.05, -1.62); P6(g, new THREE.BoxGeometry(4.2, 0.03, 0.04), light, 0, 2.94, -1.26);
  const wall = P6(g, new THREE.PlaneGeometry(4.15, 1.8), new THREE.MeshStandardMaterial({ color: 0x3a0f16, roughness: 0.75, emissive: 0x1c0508 }), 0, 2.05, -1.66); wall.material.side = THREE.DoubleSide; title6(g, 'THE CARD ROOM', 2.6, 0, 3.42, -1.35);
  CARD6.c = CARDS6.map(([key], k) => {
    const x = (k - 1) * 1.36, s = k === 2 ? 1.06 : 0.98; P6(g, new THREE.CylinderGeometry(0.46, 0.5, 0.1, 40), dark, x, 1.2, -1.2); P6(g, new THREE.TorusGeometry(0.47, 0.018, 8, 48), light, x, 1.25, -1.2, { rx: Math.PI / 2 });
    P6(g, new THREE.CylinderGeometry(0.6, 0.6, 1.35, 40, 1, true), glass, x, 1.95, -1.2); P6(g, new THREE.TorusGeometry(0.6, 0.02, 8, 48), gold, x, 2.62, -1.2, { rx: Math.PI / 2 });
    const h = new THREE.Group(); h.position.set(x, 1.9, -1.2); h.userData.dyn = true; g.add(h); const met = [0.55, 0.6, 0.35][k], face = new THREE.MeshStandardMaterial({ map: cardFace6(k, 'YOUR NAME HERE'), metalness: met, roughness: 0.28, emissive: 0xffffff, emissiveIntensity: k === 2 ? 0.25 : 0.12 }); face.emissiveMap = face.map; const bk = new THREE.MeshStandardMaterial({ map: cardFace6(k, '', true), metalness: met, roughness: 0.28 }), edge = k === 2 ? gold : new THREE.MeshStandardMaterial({ color: CARD6_COL[k][1], metalness: 0.9, roughness: 0.25 });
    const card = new THREE.Mesh(new THREE.BoxGeometry(1.0 * s, 0.63 * s, 0.03), [edge, edge, edge, edge, face, bk]); card.rotation.z = 0.05; h.add(card); return { h, face, k };
  });
  anim.push(t => {
    const C = CARD6; if (cam.position.distanceTo(C.pos || (C.pos = g.getWorldPosition(new THREE.Vector3()))) > 40 && !C.buy) return;
    C.c.forEach((c, k) => { const b = C.buy && C.buy.k === k ? (performance.now() - C.buy.t0) / 1000 : -1; let ry = Math.sin(t / 1900 + k) * 0.42, y = 1.9 + Math.sin(t / 1300 + k * 2) * 0.02, z = -1.2;
      if (b >= 0 && b < 5) { const u = Math.min(1, b / 0.8) * (b > 3.8 ? 1 - Math.min(1, (b - 3.8) / 1.1) : 1), e = u * u * (3 - 2 * u); y += 0.35 * e; z += 1.15 * e; ry = b < 2.2 ? (1 - Math.pow(1 - b / 2.2, 2)) * Math.PI * 10 : ry * (1 - e); if (b > 1.1 && !C.buy.done) { C.buy.done = true; cardName6(k, C.buy.name); const p = new THREE.Vector3(); c.h.getWorldPosition(p); burst(p, 70, ['#ffd257', '#fff3c4', '#e0a83a'], 4, 1800, 3, 0.06); } } else if (b >= 5) C.buy = null;
      c.h.position.set(c.h.position.x, y, z); c.h.rotation.y = ry; }); needs = true; if (C.on) cardSync6();
  }); return g;
}
function cardName6(k, name) { const c = CARD6.c[k]; if (!c || c.name === name) return; c.name = name; const o = c.face.map; c.face.map = c.face.emissiveMap = cardFace6(k, name); c.face.needsUpdate = true; if (o) o.dispose(); needs = true; }
function cardDef6() { return { cells: [0, 1, 2].map(k => { const cx = (k - 1) * 1.0; return { key: CARDS6[k][0], x0: cx - 0.44, x1: cx + 0.44, z0: 0.42, z1: 0.94, cx, cz: 0.81 }; }), y: 1.302, cap: 5, dealer: [0, 1.36, -0.5], cam: [[0, 3.55, 4.1], [0, 1.55, -0.75]], acts: cpLedge(1.36, 1.3), home: { y: 1.302, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.17 }) } }; }
function cardOpen6(P, tb) { CARD6.tray = desk6(P, tb, 3.2); CARD6.on = true; CARD6.sig = ''; }
function cardClose6() { CARD6.on = false; CARD6.tray = null; }
function cardSync6() {
  const S = window.NG_CARD && window.NG_CARD(), T = CARD6.tray; if (!S || !T) return; const sig = S.have + '|' + S.sel + '|' + S.amt + '|' + S.name; if (sig === CARD6.sig) return; CARD6.sig = sig; if (!CARD6.buy) for (let k = 0; k < 3; k++) cardName6(k, S.have > k ? S.name : 'YOUR NAME HERE');
  const c = T.c.getContext('2d'), W = T.c.width, H = T.c.height, u = 420; c.fillStyle = '#4a0f1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let k = 0; k < 3; k++) { const x = W / 2 + (k - 1) * u, own = S.have > k, sel = S.sel === k; c.fillStyle = sel ? 'rgba(255,215,110,.22)' : 'rgba(0,0,0,.3)'; c.fillRect(x - 184, 50, 368, 220); c.lineWidth = sel ? 8 : 4; c.strokeStyle = CARD6_COL[k][k === 2 ? 3 : 1]; c.strokeRect(x - 184, 50, 368, 220); c.fillStyle = '#ffe7b0'; c.font = '700 36px Cinzel, Georgia'; c.fillText(CARDS6[k][1], x, 80); c.fillStyle = own ? '#5ff0a6' : '#fff'; c.font = '900 38px Inter, Arial'; c.fillText(own ? 'YOURS' : CARDS6[k][2].toLocaleString('en-US'), x, 126, 350); }
  T.tex.needsUpdate = true; needs = true;
}
// the little metal card beside a name tag that everyone sees
let cardBadgeT = [];
function addCardBadge6(tag, n) {
  const k = (n | 0) - 1; if (!tag || !(k >= 0 && k < 3)) return; const t = cardBadgeT[k] || (cardBadgeT[k] = canvasTex(160, 104, (c, W, H) => { const [a, b, d, ink] = CARD6_COL[k], g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, a); g.addColorStop(0.5, b); g.addColorStop(1, d); c.clearRect(0, 0, W, H); c.fillStyle = g; c.beginPath(); c.roundRect(5, 5, W - 10, H - 10, 16); c.fill(); c.strokeStyle = k === 2 ? '#f0c35a' : '#fff'; c.lineWidth = 6; c.stroke(); c.fillStyle = ink; c.font = '700 58px Cinzel, Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('F', W / 2, H / 2 + 3); }));
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false, toneMapped: false, transparent: true })), sx = tag.scale.x || 1, sy = tag.scale.y || 1; sp.scale.set(0.62 / sx, 0.4 / sy, 1); sp.position.set((sx / 2 + 0.36) / sx, 0, 0); sp.renderOrder = 6; sp.userData.keepMap = true; tag.add(sp); return sp;
}
