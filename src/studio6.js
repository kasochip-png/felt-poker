/* ---------------- The Sky Studio (Dec 23): take over the big screens ----------------
   A real little TV studio on level 4. Drop chips on one of three plates and press GO LIVE: your character is filmed on the stage and
   plays on every big screen in the casino for 20, 40 or 60 seconds, for everyone. One show at a time, with a break after each so the
   regular screens (and any ads) stay on most of the time. Chips are gone for good. Server: comp.screen. */
const STU6 = { on: false, tray: null, sig: '', g: null, star: null, starKey: '', live: null, cam: null, pos: null, clip: null };
const STU6_SHOWS = [{ key: 'hello', name: 'HELLO', price: 50000, secs: 20 }, { key: 'gold', name: 'GOLD', price: 250000, secs: 40 }, { key: 'night', name: 'BIG NIGHT', price: 1000000, secs: 60 }];
function studio6(L) {
  const g = ngGroup(L), { gold, light, ivory } = mats6(), dark = nero6(), S = STU6, blk = new THREE.MeshStandardMaterial({ color: 0x15171d, roughness: 0.4, metalness: 0.55 }), zS = -3.3;
  // the stage: two round steps with light in the edge, and a star on the mark
  P6(g, new THREE.CylinderGeometry(2.1, 2.2, 0.16, 64), dark, 0, 0.08, zS); P6(g, new THREE.TorusGeometry(2.1, 0.03, 8, 72), light, 0, 0.16, zS, { rx: Math.PI / 2 }); P6(g, new THREE.CylinderGeometry(1.5, 1.6, 0.16, 64), round6(), 0, 0.24, zS); P6(g, new THREE.TorusGeometry(1.52, 0.025, 8, 64), light, 0, 0.32, zS, { rx: Math.PI / 2 });
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.3 : 0.74, a = i * Math.PI / 5 + Math.PI / 2; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } P6(g, new THREE.ShapeGeometry(sh), gold, 0, 0.327, zS, { rx: -Math.PI / 2 });
  // the curved backdrop: panels round the back of the stage with bars of light between them
  const pan = [0x2a1f6b, 0x4a2590, 0x7a2fae, 0xa23a9c, 0x7a2fae, 0x4a2590, 0x2a1f6b]; pan.forEach((c, i) => { const a = (i - 3) * 0.36, r = 2.75, x = Math.sin(a) * r, z = zS - Math.cos(a) * r + 0.35; P6(g, rbox6(0.96, 3.5, 0.1, 0.03), new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, emissive: c, emissiveIntensity: 0.35 }), x, 1.95, z, { ry: -a }); if (i < 6) { const b = a + 0.18; P6(g, new THREE.BoxGeometry(0.05, 3.5, 0.05), light, Math.sin(b) * r, 1.95, zS - Math.cos(b) * r + 0.39); } });
  // the lighting truss over the stage, with four lamps leaning in
  for (const s of [-1, 1]) P6(g, new THREE.CylinderGeometry(0.07, 0.09, 4.5, 18), gold, s * 2.75, 2.25, zS + 0.9); for (const [y, z] of [[4.35, 0.75], [4.35, 1.05], [4.62, 0.9]]) P6(g, new THREE.BoxGeometry(5.7, 0.05, 0.05), gold, 0, y, zS + z);
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 1.35, q = new THREE.Group(); q.position.set(x, 4.12, zS + 0.9); q.rotation.set(0.5, 0, -x * 0.16); g.add(q); P6(q, new THREE.CylinderGeometry(0.17, 0.13, 0.36, 24), blk, 0, 0, 0); P6(q, new THREE.CylinderGeometry(0.15, 0.15, 0.02, 24), light, 0, -0.19, 0); P6(q, new THREE.TorusGeometry(0.17, 0.02, 8, 28), gold, 0, -0.18, 0, { rx: Math.PI / 2 }); }
  title6(g, 'SKY STUDIO', 3.6, 0, 5.35, zS + 0.95);
  // the ON AIR box: grey when it's quiet, red when somebody is live
  const air = on => canvasTex(512, 160, (c, W, H) => { c.fillStyle = on ? '#d3131f' : '#23262e'; c.fillRect(0, 0, W, H); c.strokeStyle = on ? '#ffd0c8' : '#4b505c'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20); c.fillStyle = on ? '#fff' : '#737987'; c.font = '900 92px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ON AIR', W / 2, H / 2 + 6); });
  S.airOff = air(false); S.airOn = air(true); S.air = new THREE.MeshBasicMaterial({ map: S.airOff, toneMapped: false }); P6(g, rbox6(1.75, 0.6, 0.16, 0.04), blk, 0, 3.88, zS + 1.0); P6(g, new THREE.PlaneGeometry(1.62, 0.5), S.air, 0, 3.88, zS + 1.09, { dyn: true });
  // the studio camera on its pedestal: it pans over the stage
  const ped = new THREE.Group(); ped.position.set(1.9, 0, -0.35); g.add(ped); P6(ped, new THREE.CylinderGeometry(0.46, 0.5, 0.12, 32), blk, 0, 0.12, 0); P6(ped, new THREE.CylinderGeometry(0.1, 0.16, 1.15, 24), round6(), 0, 0.72, 0); P6(ped, new THREE.TorusGeometry(0.34, 0.025, 8, 40), gold, 0, 1.12, 0, { rx: Math.PI / 2 }); for (let k = 0; k < 3; k++) P6(ped, new THREE.SphereGeometry(0.08, 14, 10), blk, Math.sin(k * 2.09) * 0.38, 0.08, Math.cos(k * 2.09) * 0.38);
  const hd = S.cam = new THREE.Group(); hd.position.set(1.9, 1.5, -0.35); hd.userData.dyn = true; g.add(hd); P6(hd, rbox6(0.36, 0.42, 0.72, 0.05), blk, 0, 0, 0); P6(hd, new THREE.CylinderGeometry(0.15, 0.17, 0.42, 28), blk, 0, 0, 0.54, { rx: Math.PI / 2 }); P6(hd, new THREE.TorusGeometry(0.155, 0.018, 8, 32), gold, 0, 0, 0.75); P6(hd, new THREE.SphereGeometry(0.13, 24, 14), new THREE.MeshStandardMaterial({ color: 0x1b2d5c, roughness: 0.05, metalness: 0.6 }), 0, 0, 0.68); P6(hd, rbox6(0.26, 0.2, 0.3, 0.03), blk, 0, 0.32, -0.2); P6(hd, new THREE.BoxGeometry(0.03, 0.3, 0.56), ivory, 0.2, 0, 0); S.tally = P6(hd, new THREE.SphereGeometry(0.045, 12, 10), new THREE.MeshBasicMaterial({ color: 0x40444f, toneMapped: false }), 0, 0.27, 0.3); S.tally.frustumCulled = false;
  // a monitor on a stand showing what the big screens show right now
  const mo = new THREE.Group(); mo.position.set(-1.62, 0, -0.62); mo.rotation.y = 0.3; g.add(mo); P6(mo, new THREE.CylinderGeometry(0.34, 0.38, 0.06, 28), blk, 0, 0.05, 0); P6(mo, new THREE.CylinderGeometry(0.035, 0.035, 1.3, 12), gold, 0, 0.7, 0); P6(mo, rbox6(1.56, 0.94, 0.1, 0.03), blk, 0, 1.72, 0); S.mon = P6(mo, new THREE.PlaneGeometry(1.44, 0.81), new THREE.MeshBasicMaterial({ color: 0x0a0c12, toneMapped: false }), 0, 1.72, 0.056, { dyn: true });
  g.userData.seats = []; const w = new THREE.Vector3(0, 0, zS).applyMatrix4(g.userData.P); solids.push({ x: w.x, z: w.z, r: 2.1, lvl: L.lvl }); for (const x of [-1.62, 1.9]) { const v = new THREE.Vector3(x, 0, -0.4).applyMatrix4(g.userData.P); solids.push({ x: v.x, z: v.z, r: 0.45, lvl: L.lvl }); }
  const st = new THREE.Group(); st.position.set(0, 0.33, zS); st.userData.dyn = true; g.add(st); Object.assign(S, { g, st, star: null, starKey: '', pos: null });
  anim.push(t => { const q = S.live; if (q && Date.now() > q.end) stuEnd6(); if (cam.position.distanceTo(S.pos || (S.pos = g.getWorldPosition(new THREE.Vector3()))) > 45) return;
    if (ADTV && S.mon.material.map !== ADTV.chs[0].tex) { S.mon.material.map = ADTV.chs[0].tex; S.mon.material.color.set(0xffffff); S.mon.material.needsUpdate = true; } if (ADTV && t - ADTV.chs[0].last > 120) { ADTV.chs[0].last = t; adDraw5(ADTV.chs[0], t); }
    S.cam.rotation.y = Math.atan2(-1.9, zS + 0.35) + Math.sin(t / 1900) * 0.09; S.cam.rotation.x = Math.sin(t / 2700) * 0.04; const on = !!S.live; if (on !== S.airWas) { S.airWas = on; S.air.map = on ? S.airOn : S.airOff; S.tally.material.color.set(on ? 0xff2030 : 0x40444f); }
    // who stands on the mark: the star of the show, or you while you're at the desk
    const look = S.live ? S.live.look : S.on && me ? me.userData.look : null, key = look ? (S.live ? 'L' : 'M') + JSON.stringify(look) : ''; if (key !== S.starKey) { S.starKey = key; if (S.star) S.st.remove(S.star); S.star = look ? avatar(look, { seed: 'star' }) : null; if (S.star) { S.star.scale.setScalar(1.3); S.star.position.y = 0.0; S.st.add(S.star); } }
    if (S.star && S.star.userData.rig) rigApply(S.star, poseOf(S.live ? 'cheer' : 'wave', t, 0, [])); needs = true; if (S.on) stuSync6(); });
  return g;
}
// ---------- the clip: your character filmed once, sixteen pictures of a wave and a cheer, by a small renderer that is thrown away after ----------
function stuFilm6(look, done) {
  try {
    const W = 420, H = 560, rr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }), out = []; rr.setPixelRatio(1); rr.setSize(W, H, false); rr.toneMapping = THREE.ACESFilmicToneMapping; rr.toneMappingExposure = 1.05; rr.outputColorSpace = THREE.SRGBColorSpace;
    const sc = new THREE.Scene(), pm = new THREE.PMREMGenerator(rr); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; const k = new THREE.DirectionalLight(0xfff1dc, 2.4); k.position.set(2, 4, 4); sc.add(k); const rim = new THREE.DirectionalLight(0xff9ae0, 2); rim.position.set(-3, 3, -3); sc.add(rim); sc.add(new THREE.HemisphereLight(0xffffff, 0x334466, 0.6));
    const a = avatar(look, { seed: 'star' }); sc.add(a); a.rotation.y = -0.18; const c2 = new THREE.PerspectiveCamera(26, W / H, 0.1, 40); let i = 0;
    const one = () => {
      if (i >= 16) { pm.dispose(); rr.dispose(); try { rr.forceContextLoss(); } catch (e) {} return done(out); }
      if (a.userData.rig) rigApply(a, poseOf(i < 8 ? 'wave' : 'cheer', i * (i < 8 ? 39.3 : 49.1), 0, [])); if (!i) { const bb = new THREE.Box3().setFromObject(a), c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3()), d = (Math.max(s.y, 1.6) * 0.6 + 0.12) / Math.tan(13 * Math.PI / 180); c2.position.set(c.x, c.y + 0.25, c.z + d); c2.lookAt(c.x, c.y + 0.02, c.z); }
      rr.render(sc, c2); const q = document.createElement('canvas'); q.width = W; q.height = H; q.getContext('2d').drawImage(rr.domElement, 0, 0); out.push(q); i++; setTimeout(one, 0);
    }; one();
  } catch (e) { console.warn('studio film', e); done(null); }
}
AD_DRAW.take = (g, t) => {   // the picture on the big screens during a takeover
  const S = STU6.live; if (!S) return AD_DRAW.felt(g, t); const W = ADW, H = ADH, k = S.k, C = [['#2b5bff', '#7a2fff', '#0a1440'], ['#ffd257', '#e07a1f', '#3a1503'], ['#ff3fa4', '#5b2bff', '#0c0526']][k - 1], bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, C[0]); bg.addColorStop(0.55, C[1]); bg.addColorStop(1, C[2]); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.save(); g.translate(930, 400); g.rotate(t * 0.00022); for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.fillStyle = i % 2 ? 'rgba(255,255,255,.13)' : 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(1200, -120); g.lineTo(1200, 120); g.fill(); } g.restore();
  const n = [18, 34, 60][k - 1], cols = ['#fff', '#ffe37a', '#7af0ff', '#ff9ad8']; for (let i = 0; i < n; i++) { const u = (t * 0.00012 * (0.6 + (i * 0.37) % 1) + (i * 0.193) % 1) % 1, x = ((i * 0.618) % 1) * W + Math.sin(t * 0.0015 + i) * 26, y = u * (H + 60) - 30; g.save(); g.translate(x, y); g.rotate(t * 0.003 + i); g.fillStyle = cols[i % 4]; g.fillRect(-8, -5, 16, 10); g.restore(); }
  if (STU6.clip && STU6.clip.length) { const F = STU6.clip, part = Math.floor(t / 2400) % 2, f = F[(part * 8 + Math.floor(t / 100) % 8) % F.length]; g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 34; g.shadowOffsetY = 16; g.drawImage(f, 660, 8, 534, 712); g.restore(); }
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 16; g.shadowOffsetY = 5; g.fillStyle = '#fff'; adFont(g, '800', 40); g.fillText(['SAY HELLO TO', 'MAKE SOME NOISE FOR', 'TONIGHT BELONGS TO'][k - 1], 70, 238);
  const sz = adFit(g, S.name, '900', 168, 640); g.fillStyle = k === 2 ? '#3a1503' : '#ffe75c'; if (k === 2) { g.shadowColor = 'rgba(255,255,255,.5)'; } g.fillText(S.name, 66, 262 + sz * 0.95); g.shadowBlur = 0; g.shadowOffsetY = 0; g.fillStyle = '#fff'; adFont(g, '700', 34); g.fillText('Live from the Sky Studio', 70, 262 + sz * 0.95 + 76);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(70, H - 66, 520, 14); g.fillStyle = '#fff'; g.fillRect(70, H - 66, 520 * Math.max(0, Math.min(1, (S.end - Date.now()) / S.ms)), 14);
};
function stuLive6(d) {   // { name, look, k, ms, left }
  const S = STU6; if (!d || !d.name) return; const left = d.left || d.ms; S.live = { name: d.name, look: d.look, k: Math.max(1, Math.min(3, d.k | 0)), ms: d.ms, end: Date.now() + left }; S.clip = null; const L = S.live;
  if (ADTV) { ADTV.take = { id: 'take' + L.end, name: d.name, draw: 'take', house: 1, secs: left / 1000 }; ADTV.chs.forEach(c => { c.dirty = true; }); } stuFilm6(d.look, f => { if (STU6.live === L) STU6.clip = f; });
  if (L.k === 3) for (let i = 0; i < 5; i++) setTimeout(() => { if (STU6.live !== L || !scene) return; const a = i * 1.26; burst(new THREE.Vector3(R6.x + Math.cos(a) * 11, 15 + (i % 2) * 4, R6.z + Math.sin(a) * 11), 90, ['#ffd257', '#ff5fb0', '#7af0ff', '#ffffff'], 7, 2600, 3, 0.12); }, i * 700);
  needs = true;
}
function stuEnd6() { STU6.live = null; STU6.clip = null; if (ADTV) { ADTV.take = null; ADTV.chs.forEach(c => { c.dirty = true; c.cur = null; }); } needs = true; }
function stuDef6() { return { cells: [0, 1, 2].map(k => { const cx = (k - 1) * 1.0; return { key: STU6_SHOWS[k].key, x0: cx - 0.44, x1: cx + 0.44, z0: 0.42, z1: 0.94, cx, cz: 0.81 }; }), y: 1.302, cap: 5, dealer: [0, 1.36, -0.5], cam: [[0, 4.0, 5.2], [0, 1.95, -1.7]], acts: cpLedge(1.36, 1.3), home: { y: 1.302, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.17 }) } }; }
function stuOpen6(P, tb) { STU6.tray = desk6(P, tb, 3.2); STU6.on = true; STU6.sig = ''; }
function stuClose6() { STU6.on = false; STU6.tray = null; }
function stuSync6() {
  const N = window.NG_STU && window.NG_STU(), T = STU6.tray; if (!N || !T) return; const sig = JSON.stringify(N); if (sig === STU6.sig) return; STU6.sig = sig;
  const c = T.c.getContext('2d'), W = T.c.width, H = T.c.height, u = 420; c.fillStyle = '#1b1238'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12); c.textAlign = 'center'; c.textBaseline = 'middle';
  STU6_SHOWS.forEach((q, k) => { const x = W / 2 + (k - 1) * u, sel = N.sel === k; c.fillStyle = sel ? 'rgba(255,215,110,.22)' : 'rgba(0,0,0,.3)'; c.fillRect(x - 184, 50, 368, 220); c.lineWidth = sel ? 8 : 4; c.strokeStyle = ['#6f9bff', '#ffd257', '#ff6fbd'][k]; c.strokeRect(x - 184, 50, 368, 220); c.fillStyle = '#fff'; c.font = '800 32px Inter, Arial'; c.fillText(q.name + '  ·  ' + q.secs + 's', x, 80, 350); c.fillStyle = '#ffe7b0'; c.font = '900 40px Inter, Arial'; c.fillText(q.price.toLocaleString('en-US'), x, 126, 350); });
  T.tex.needsUpdate = true; needs = true;
}
