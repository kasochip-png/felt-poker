/* ---------------- The golden table: every hour one game on the floor turns gold ----------------
   A shaft of light, a ring on the floor and a turning gold coin hang over the real table, so you can see it from across the hall.
   Which game it is comes from the clock (FELT_GAMES.GOLD), how far along you are from FELT_CASINO.setGold(n). Server: goldTick in comp.js. */
const GT6 = { g: null, h: -1, n: 0, o: null, c: null, game: '' };
const GOLD6_NAME = { blackjack: 'Blackjack', plinko: 'Plinko', roulette: 'Roulette', crash: 'Blast Off', craps: 'Craps', baccarat: 'Baccarat', race: 'Horse racing', sicbo: 'Sic Bo', inbetween: 'In-Between', slots: 'Slots', six: 'Money Wheel', poker: "Hold'em", pusher: 'Coin Falls' };
const goldIs6 = (u, game) => u.game === game && !u.hi && !u.pv && /^(table|ng|slots|game)$/.test(u.kind || '');
function goldFind6(game) { return picks.filter(p => goldIs6(p.userData, game) && p.parent).sort((a, b) => (a.userData.y || 0) - (b.userData.y || 0) || (a.userData.num || 99) - (b.userData.num || 99) || (a.userData.slot || 0) - (b.userData.slot || 0))[0] || null; }
function goldCoin6() {
  const S = GT6, x = S.c.getContext('2d'), W = 512; x.clearRect(0, 0, W, W); const gr = x.createRadialGradient(180, 150, 20, 256, 256, 260); gr.addColorStop(0, '#fff3c0'); gr.addColorStop(0.5, '#f4c343'); gr.addColorStop(1, '#a86a10'); x.fillStyle = gr; x.beginPath(); x.arc(256, 256, 256, 0, 7); x.fill();
  x.strokeStyle = '#7a4a08'; x.lineWidth = 8; x.beginPath(); x.arc(256, 256, 218, 0, 7); x.stroke(); x.fillStyle = '#4a2a02'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const won = S.n >= 5; x.font = '900 76px Inter, Arial'; x.fillText('GOLDEN', 256, 150); x.fillText('GAME', 256, 226); x.font = '800 44px Inter, Arial'; x.fillText(won ? 'BOX WON' : 'FREE BOX', 256, 302);
  for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(144 + i * 56, 368, 20, 0, 7); x.fillStyle = i < S.n ? '#0e7a48' : 'rgba(74,42,2,.28)'; x.fill(); } S.t.needsUpdate = true;
}
function goldBuild6() {
  const S = GT6, g = S.g = new THREE.Group(); g.userData.dyn = true; S.c = document.createElement('canvas'); S.c.width = S.c.height = 512; S.t = new THREE.CanvasTexture(S.c); S.t.colorSpace = THREE.SRGBColorSpace; S.t.anisotropy = 4;
  const add6 = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.userData.dyn = true; m.frustumCulled = true; g.add(m); return m; };
  const fade = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'), q = x.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,214,110,.0)'); q.addColorStop(0.25, 'rgba(255,214,110,.5)'); q.addColorStop(1, 'rgba(255,214,110,0)'); x.fillStyle = q; x.fillRect(0, 0, 4, 128); return c; })());
  const glow = o => new THREE.MeshBasicMaterial(Object.assign({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide }, o));
  S.beam = add6(new THREE.CylinderGeometry(0.5, 2.6, 4.9, 40, 1, true), glow({ map: fade, opacity: 0.5 }), 2.5);
  const ring = new THREE.RingGeometry(2.75, 2.95, 72); ring.rotateX(-Math.PI / 2); S.ring = add6(ring, glow({ color: 0xffcf5a, opacity: 0.8 }), 0.03);
  const rim = new THREE.CylinderGeometry(0.62, 0.62, 0.1, 48, 1, true); rim.rotateX(Math.PI / 2); S.coin = new THREE.Group(); S.coin.position.y = 4.3; S.coin.userData.dyn = true; g.add(S.coin);
  const edge = new THREE.Mesh(rim, new THREE.MeshBasicMaterial({ color: 0xe0a52c, toneMapped: false })); const face = new THREE.MeshBasicMaterial({ map: S.t, toneMapped: false });
  for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.62, 48), face); f.position.z = s * 0.05; if (s < 0) f.rotation.y = Math.PI; f.userData.dyn = true; S.coin.add(f); } edge.userData.dyn = true; S.coin.add(edge);
  const n = 26, a = new Float32Array(n * 3); S.sp = []; for (let i = 0; i < n; i++) S.sp.push([Math.random() * 6.28, 0.6 + Math.random() * 1.7, Math.random()]); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(a, 3)); pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2.5, 0), 4);
  S.dots = new THREE.Points(pg, glow({ color: 0xffe6a0 })); S.dots.material = new THREE.PointsMaterial({ color: 0xffe6a0, size: 0.075, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }); S.dots.userData.dyn = true; g.add(S.dots); goldCoin6();
}
// sitting at a game: the coin, the beam and the sign would hang right in front of it
const seat6 = () => !!bd || atGame6() || !!(BO && BO.focus);
let gold6Still = 0;
function goldStep6(t) {
  const S = GT6; if (!window.FELT_GAMES || !scene || t < gold6Still) return; const G = window.FELT_GAMES.GOLD.at(Date.now());
  if (G.h !== S.h) { S.h = G.h; S.n = 0; S.game = G.game; if (S.g && S.g.parent) S.g.parent.remove(S.g); S.o = goldFind6(G.game); if (!S.o) return; if (!S.g) goldBuild6(); goldCoin6(); const c = new THREE.Box3(), v = S.o.getWorldPosition(new THREE.Vector3()); S.g.position.copy(v); S.at = v; scene.add(S.g); needs = true; }
  if (!S.o) return; const d = Math.hypot(cam.position.x - S.at.x, cam.position.z - S.at.z); S.g.visible = !(seat6() && d < 14); if (!S.g.visible || d > 70) { gold6Still = t + 300; return; }
  gold6Still = t + (lite || d > 35 ? 60 : 0); const q = t / 1000; S.coin.rotation.y = Math.atan2(cam.position.x - S.at.x, cam.position.z - S.at.z) + Math.sin(q * 0.8) * 0.45 + (q % 12 < 1.4 ? (1 - Math.cos((q % 12) / 1.4 * Math.PI)) * Math.PI : 0); S.coin.position.y = 4.3 + Math.sin(q * 1.3) * 0.08; S.ring.scale.setScalar(1 + Math.sin(q * 2) * 0.025); S.ring.material.opacity = 0.6 + Math.sin(q * 2) * 0.2; S.beam.material.opacity = 0.42 + Math.sin(q * 1.1) * 0.08;
  const p = S.dots.geometry.attributes.position; S.sp.forEach((e, i) => { const h = (e[2] + q * 0.09) % 1, a = e[0] + q * 0.35; p.setXYZ(i, Math.cos(a) * e[1] * (1.2 - h * 0.6), h * 4.6, Math.sin(a) * e[1] * (1.2 - h * 0.6)); }); p.needsUpdate = true; needs = true;
}
function goldSet6(n) { const S = GT6; n = n | 0; if (S.n === n) return; S.n = n; if (S.g) { goldCoin6(); needs = true; } }
/* The Game of the Week: a big lit sign turns slowly over one real table from Monday to Sunday (FELT_GAMES.WEEKGAME; server: weekTick in comp.js).
   Over a table it hangs above; next to a tall machine or the rocket it hangs beside it, where you can still see it.
   When the golden coin visits the same table, the sign steps aside for that hour. */
const WK6 = { g: null, w: null, n: 0, o: null, next: 0 };
function weekFace6() {
  const S = WK6, W = window.FELT_GAMES.WEEKGAME, x = S.c.getContext('2d'); const q = x.createLinearGradient(0, 0, 0, 320); q.addColorStop(0, '#5a1f9c'); q.addColorStop(1, '#250a4a'); x.fillStyle = q; x.fillRect(0, 0, 512, 320);
  x.strokeStyle = '#f4c343'; x.lineWidth = 14; x.strokeRect(7, 7, 498, 306); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffd66b'; x.font = '800 38px Inter, Arial'; x.fillText('GAME OF THE WEEK', 256, 56);
  const nm = W.name[S.game].toUpperCase(); let f = 84; do x.font = '900 ' + f + 'px Inter, Arial'; while (x.measureText(nm).width > 450 && (f -= 4) > 30); x.fillStyle = '#ffffff'; x.fillText(nm, 256, 138); x.fillStyle = '#7dffcf'; x.font = '900 52px Inter, Arial'; x.fillText('DOUBLE XP', 256, 212);
  x.fillStyle = '#ffd66b'; x.font = '700 32px Inter, Arial'; x.fillText(S.n >= W.need ? 'Prize won!' : S.n + ' / ' + W.need + ' rounds \u00b7 ' + W.pay.toLocaleString('en-US') + ' chips', 256, 270); S.t.needsUpdate = true;
}
function weekBuild6() {
  const S = WK6, g = S.g = new THREE.Group(); g.userData.dyn = true; S.c = document.createElement('canvas'); S.c.width = 512; S.c.height = 320; S.t = new THREE.CanvasTexture(S.c); S.t.colorSpace = THREE.SRGBColorSpace; S.t.anisotropy = 4;
  const put = (geo, mat, y, to) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.userData.dyn = true; to.add(m); return m; }, b = S.box = new THREE.Group(); b.userData.dyn = true; b.position.y = 3.75; g.add(b);
  const face = new THREE.MeshBasicMaterial({ map: S.t, toneMapped: false }), au = new THREE.MeshBasicMaterial({ color: 0xe0a52c, toneMapped: false }); put(new THREE.BoxGeometry(1.9, 1.19, 1.9), [face, face, au, au, face, face], 0, b); put(new THREE.BoxGeometry(2.04, 0.1, 2.04), au, 0.62, b); put(new THREE.BoxGeometry(2.04, 0.1, 2.04), au, -0.62, b);
  const pts = []; for (const y of [-0.62, 0.62]) for (let i = 0; i < 8; i++) { const k = -1.02 + i * 0.2914; pts.push(k, y, 1.05, -k, y, -1.05, 1.05, y, -k, -1.05, y, k); } const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  S.bulbs = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xfff0b8, size: 0.13, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); S.bulbs.userData.dyn = true; b.add(S.bulbs);
  const ring = new THREE.RingGeometry(2.45, 2.62, 72); ring.rotateX(-Math.PI / 2); S.ring = put(ring, new THREE.MeshBasicMaterial({ color: 0xb06bff, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide }), 0.035, g);
}
function weekStep6(t) {
  const S = WK6; if (!window.FELT_GAMES || !scene || t < S.next) return; const G = window.FELT_GAMES.WEEKGAME.at(Date.now());
  if (G.w !== S.w) { S.w = G.w; S.game = G.game; if (S.g && S.g.parent) S.g.parent.remove(S.g); S.o = goldFind6(G.game); if (!S.o) return; if (!S.g) weekBuild6(); weekFace6(); S.at = S.o.getWorldPosition(new THREE.Vector3()); S.g.position.copy(S.at); const bb = new THREE.Box3().setFromObject(S.o), pad = G.game === 'crash', tall = pad || bb.max.y - S.at.y > 3, side = new THREE.Vector3(1, 0, 0).applyQuaternion(S.o.getWorldQuaternion(new THREE.Quaternion())).multiplyScalar(pad ? 4.6 : tall ? Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 + 1.3 : 0);
    S.y = tall ? 2.9 : 3.75; S.box.position.set(side.x, S.y, side.z); scene.add(S.g); needs = true; }
  if (!S.o) { S.next = t + 2000; return; } const d = Math.hypot(cam.position.x - S.at.x, cam.position.z - S.at.z); S.g.visible = !(seat6() && d < 14) && GT6.o !== S.o; if (!S.g.visible || d > 70) { S.next = t + 300; return; }
  S.next = t + (lite || d > 35 ? 60 : 0); const q = t / 1000; S.box.rotation.y = q * 0.35; S.box.position.y = S.y + Math.sin(q * 1.1) * 0.05; S.bulbs.material.opacity = 0.65 + Math.sin(q * 5) * 0.35; S.ring.material.opacity = 0.5 + Math.sin(q * 2) * 0.2; needs = true;
}
function weekRounds6(n) { const S = WK6; n = n | 0; if (S.n === n) return; S.n = n; if (S.g) { weekFace6(); needs = true; } }
