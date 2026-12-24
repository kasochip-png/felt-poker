/* ---------------- The Hall of Gold (Dec 23): your own gold statue ----------------
   Three plinths by the entrance. Drop chips on a plinth's plate until its price is covered, press RAISE IT, and a solid gold statue of
   your character rises there with your name cut into the marble, for everyone who walks in to see. Someone else can take a plinth by
   paying a quarter more than its owner did; that price drifts back down over a week. Chips are gone for good. Server: comp.statue. */
const STAT6 = { on: false, s: [], tray: null, sig: '', data: null, pos: null };
const STAT6_KEY = ['left', 'mid', 'right'], STAT6_X = [-2.35, 0, 2.35], STAT6_S = [1.05, 1.45, 1.05], STAT6_H = [1.15, 1.6, 1.15];
function goldFig6(look, ghost) {   // a player's character with everything they wear, cast in gold
  const a = avatar(look, { seed: 'statue' }), G = STAT6.mat || (STAT6.mat = { body: new THREE.MeshStandardMaterial({ color: 0xe2b752, metalness: 1, roughness: 0.27, emissive: 0x4a2f08, emissiveIntensity: 0.5 }), dark: new THREE.MeshStandardMaterial({ color: 0x6e4a12, metalness: 1, roughness: 0.4 }), ghost: new THREE.MeshStandardMaterial({ color: 0xffd98a, metalness: 0.4, roughness: 0.5, transparent: true, opacity: 0.34, depthWrite: false }) }), drop = [];
  a.traverse(o => { if (o.isSprite || o.isLight || o.isPoints || (o.isMesh && [].concat(o.material)[0].transparent && [].concat(o.material)[0].opacity < 0.5)) { drop.push(o); return; } if (o.isMesh) { o.material = ghost ? G.ghost : o.name === 'pup' ? G.dark : G.body; o.castShadow = !ghost; } });
  for (const o of drop) o.parent && o.parent.remove(o); a.userData.dyn = true; return a;
}
function statPlaque6(c, name, sub) {
  const x = c.getContext('2d'), W = c.width, H = c.height, g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fff0b8'); g.addColorStop(0.5, '#d9a63f'); g.addColorStop(1, '#a87522'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#4b3008'; x.lineWidth = 6; x.strokeRect(12, 12, W - 24, H - 24);
  x.fillStyle = '#2d1c04'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 62; x.font = '700 ' + f + 'px Cinzel, Georgia'; while (x.measureText(name).width > W - 60 && f > 20) { f -= 3; x.font = '700 ' + f + 'px Cinzel, Georgia'; } x.fillText(name, W / 2, 68); x.font = '700 28px Inter, Arial'; x.fillText(sub, W / 2, 126, W - 60);
}
function statues6(L) {
  const g = ngGroup(L), { gold, light, ivory } = mats6(), dark = nero6(), S = STAT6;
  P6(g, rbox6(7.6, 0.16, 3.7, 0.06), dark, 0, 0.08, -0.75); P6(g, new THREE.BoxGeometry(7.64, 0.03, 3.74), gold, 0, 0.05, -0.75);
  // two tall columns, a gold beam and the name over the top
  for (const s of [-1, 1]) { P6(g, new THREE.CylinderGeometry(0.2, 0.24, 5.4, 32), fluteMat6(), s * 3.6, 2.85, -2.25); P6(g, new THREE.CylinderGeometry(0.32, 0.22, 0.24, 28), gold, s * 3.6, 5.62, -2.25); P6(g, new THREE.CylinderGeometry(0.26, 0.34, 0.22, 28), gold, s * 3.6, 0.27, -2.25); }
  P6(g, rbox6(7.9, 0.36, 0.6, 0.06), ivory, 0, 5.9, -2.25); for (const y of [5.7, 6.1]) P6(g, new THREE.BoxGeometry(7.94, 0.05, 0.64), gold, 0, y, -2.25); title6(g, 'HALL OF GOLD', 4.4, 0, 6.5, -2.15);
  P6(g, rbox6(6.9, 5.3, 0.14, 0.03), new THREE.MeshStandardMaterial({ color: 0x0c2b22, roughness: 0.8, emissive: 0x06170f }), 0, 2.85, -2.42); for (const [w, h, x, y] of [[6.6, 0.05, 0, 0.55], [6.6, 0.05, 0, 5.2], [0.05, 4.65, -3.28, 2.87], [0.05, 4.65, 3.28, 2.87], [0.05, 4.65, -1.17, 2.87], [0.05, 4.65, 1.17, 2.87]]) P6(g, new THREE.BoxGeometry(w, h, 0.05), gold, x, y, -2.34);
  S.s = [0, 1, 2].map(i => {
    const x = STAT6_X[i], h = STAT6_H[i], r = 0.62 + 0.22 * (i === 1), z = -1.55; P6(g, new THREE.CylinderGeometry(r, r + 0.06, h, 48), M.plin6 || (M.plin6 = new THREE.MeshPhysicalMaterial({ color: 0xf3ecdf, roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.15 })), x, h / 2 + 0.16, z); P6(g, new THREE.CylinderGeometry(r + 0.12, r + 0.04, 0.12, 48), dark, x, h + 0.2, z); P6(g, new THREE.CylinderGeometry(r + 0.14, r + 0.2, 0.18, 48), dark, x, 0.25, z);
    for (const y of [0.36, h + 0.12]) P6(g, new THREE.TorusGeometry(r + 0.05, 0.028, 8, 56), gold, x, y, z, { rx: Math.PI / 2 }); P6(g, new THREE.TorusGeometry(r + 0.02, 0.016, 8, 56), light, x, h + 0.275, z, { rx: Math.PI / 2 });
    const c = document.createElement('canvas'); c.width = 512; c.height = 170; statPlaque6(c, 'YOUR NAME HERE', 'EMPTY PLINTH'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const w = 1.02 + 0.2 * (i === 1);
    P6(g, rbox6(w + 0.06, w * 0.332 + 0.06, 0.1, 0.02), gold, x, h * 0.74 + 0.16, z + r + 0.03); const pl = P6(g, new THREE.PlaneGeometry(w, w * 0.332), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), x, h * 0.74 + 0.16, z + r + 0.09, { dyn: true });
    const cone = P6(g, new THREE.ConeGeometry(r + 0.35, 4.2, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe9b0, map: beamTex6(), transparent: true, opacity: lite ? 0.05 : 0.09, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), x, h + 2.35, z); cone.renderOrder = 3;
    const t = new THREE.Group(); t.position.set(x, h + 0.26, z); t.scale.setScalar(STAT6_S[i]); t.userData.dyn = true; g.add(t); return { t, c, tex, pl, i, y: h + 0.26, key: null, t0: 0 };
  });
  S.g = g; S.pos = null; statShow6(S.data);
  anim.push(t => { if (cam.position.distanceTo(S.pos || (S.pos = g.getWorldPosition(new THREE.Vector3()))) > 50) return; for (const q of S.s) { const u = q.t0 ? Math.min(1, (performance.now() - q.t0) / 2200) : 1, e = 1 - Math.pow(1 - u, 3); q.t.rotation.y = Math.sin(t / 2600 + q.i * 2) * 0.5 + (1 - e) * 12; q.t.position.y = q.y - (1 - e) * 1.6; if (u >= 1) q.t0 = 0; } needs = true; if (S.on) statSync6(); });
  return g;
}
function statShow6(d, fresh) {   // d: [{ name, look, paid }, null, ...]
  const S = STAT6; if (d) S.data = d; if (!S.s.length) return; const mine = (me && me.userData.look) || null;
  S.s.forEach((q, i) => { const o = (S.data || [])[i], key = o ? o.name + '|' + o.paid : 'empty' + JSON.stringify(mine || 0); if (q.key === key) return; const was = q.key; q.key = key; for (const x of [...q.t.children]) q.t.remove(x);
    q.t.add(goldFig6(o ? o.look : mine, !o)); statPlaque6(q.c, o ? o.name : 'YOUR NAME HERE', o ? 'RAISED FOR ' + o.paid.toLocaleString('en-US') + ' CHIPS' : 'EMPTY PLINTH'); q.tex.needsUpdate = true; if (o && was && fresh) { q.t0 = performance.now(); const p = new THREE.Vector3(); q.t.getWorldPosition(p); p.y += 1; burst(p, 80, ['#ffd257', '#fff3c4', '#e0a83a'], 4.5, 2200, 3, 0.07); } });
  needs = true;
}
function statDef6() { return { cells: [0, 1, 2].map(k => { const cx = (k - 1) * 1.0; return { key: STAT6_KEY[k], x0: cx - 0.44, x1: cx + 0.44, z0: 0.42, z1: 0.94, cx, cz: 0.81 }; }), y: 1.302, cap: 5, dealer: [0, 1.36, -0.5], cam: [[0, 4.1, 6.2], [0, 2.35, -1.2]], acts: cpLedge(1.36, 1.3), home: { y: 1.302, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.17 }) } }; }
function statOpen6(P, tb) { STAT6.tray = desk6(P, tb, 3.2); STAT6.on = true; STAT6.sig = ''; statShow6(); }
function statClose6() { STAT6.on = false; STAT6.tray = null; }
function statSync6() {
  const N = window.NG_STAT && window.NG_STAT(), T = STAT6.tray; if (!N || !T) return; const sig = JSON.stringify(N); if (sig === STAT6.sig) return; STAT6.sig = sig;
  const c = T.c.getContext('2d'), W = T.c.width, H = T.c.height, u = 420; c.fillStyle = '#10382b'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let k = 0; k < 3; k++) { const x = W / 2 + (k - 1) * u, q = N.spots[k] || {}, sel = N.sel === k; c.fillStyle = sel ? 'rgba(255,215,110,.22)' : 'rgba(0,0,0,.3)'; c.fillRect(x - 184, 50, 368, 220); c.lineWidth = sel ? 8 : 4; c.strokeStyle = '#e9bd55'; c.strokeRect(x - 184, 50, 368, 220); c.fillStyle = '#ffe7b0'; c.font = '700 34px Cinzel, Georgia'; c.fillText(['LEFT', 'CENTER', 'RIGHT'][k], x, 80); c.fillStyle = q.mine ? '#5ff0a6' : '#fff'; c.font = '900 38px Inter, Arial'; c.fillText(q.mine ? 'YOURS' : q.price ? q.price.toLocaleString('en-US') : '', x, 126, 350); }
  T.tex.needsUpdate = true; needs = true;
}
