/* ---------------- The Chip Bank at the real vault (Dec 23) ----------------
   Step up to the bank and the big round door swings open: gold bars inside (more of them the more you have saved), a counter in
   front. Drop chips on the vault plate to deposit, drag chips back off it to withdraw. Rules stay in src/markets.js. */
const BANK6 = { o: null, on: false, hinge: null, hub: null, bars: null, max: 0, shown: -1, open: 0, tray: null, sig: '', last: 0 };
// called by bankHall5: the vault front, 1.7 m deep so there is a real room behind the door
function vault6(F, vz, VR, m) {
  const D = 1.7, fz = vz + D, cy = VR + 0.9, W = VR * 2 + 1.6, sh = new THREE.Shape(); sh.moveTo(-W / 2, -W / 2); sh.lineTo(W / 2, -W / 2); sh.lineTo(W / 2, W / 2); sh.lineTo(-W / 2, W / 2); sh.closePath(); const h = new THREE.Path(); h.absarc(0, 0, VR, 0, Math.PI * 2, true); sh.holes.push(h);
  const front = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false, curveSegments: 48 }), m.marble); F.put(front, 0, cy, fz - 0.2);
  for (const s of [-1, 1]) F.put(new THREE.Mesh(new THREE.BoxGeometry(0.4, W, D), m.marble), s * (W / 2 - 0.2), cy, vz + D / 2 - 0.1); F.put(new THREE.Mesh(new THREE.BoxGeometry(W, 0.4, D), m.marble), 0, cy + W / 2 - 0.2, vz + D / 2 - 0.1);
  F.put(new THREE.Mesh(new THREE.TorusGeometry(VR + 0.25, 0.28, 16, 64), m.gold), 0, cy, fz + 0.35);
  const inM = new THREE.MeshStandardMaterial({ color: 0x8f949e, metalness: 0.75, roughness: 0.35, side: THREE.BackSide, emissive: 0x4a3512, emissiveIntensity: 0.55 }); F.put(new THREE.Mesh(new THREE.CylinderGeometry(VR, VR, D + 0.2, 48, 1, true).rotateX(Math.PI / 2), inM), 0, cy, vz + D / 2 + 0.15);
  const box = canvasTex(1024, 1024, (g, w) => { g.fillStyle = '#4a3a1c'; g.fillRect(0, 0, w, w); for (let i = 0; i < 12; i++) for (let j = 0; j < 14; j++) { const x = i * w / 12 + 5, y = j * w / 14 + 5, a = w / 12 - 10, b = w / 14 - 10, q = g.createLinearGradient(x, y, x + a, y + b); q.addColorStop(0, '#f3d88e'); q.addColorStop(0.5, '#c4963d'); q.addColorStop(1, '#8a6322'); g.fillStyle = q; g.fillRect(x, y, a, b); g.fillStyle = '#2a1c08'; g.beginPath(); g.arc(x + a * 0.5, y + b * 0.66, 5, 0, 7); g.fill(); g.font = '700 20px Inter, Arial'; g.textAlign = 'center'; g.fillText(String(j * 12 + i + 1), x + a / 2, y + b * 0.42); } });
  F.put(new THREE.Mesh(new THREE.CircleGeometry(VR, 48), new THREE.MeshStandardMaterial({ map: box, roughness: 0.4, metalness: 0.3, emissive: 0xffd890, emissiveMap: box, emissiveIntensity: 0.35 })), 0, cy, vz + 0.12);   // a wall of deposit boxes
  const fy = cy - VR * 0.72, fw = VR * 2 * Math.sqrt(1 - 0.72 * 0.72); F.put(new THREE.Mesh(new THREE.BoxGeometry(fw, 0.08, D + 0.1), m.steel), 0, fy, vz + D / 2 + 0.1);
  F.put(new THREE.Mesh(new THREE.TorusGeometry(VR - 0.1, 0.035, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffe2a0, toneMapped: false })), 0, cy, vz + 0.3);
  // the savings: bars stacked up from the floor, as many as your balance earns
  const list = []; for (let l = 0; l < 7; l++) for (let r = 0; r < 2; r++) for (let i = 0; i < 6 - (l >> 1); i++) list.push([(i - (5 - (l >> 1)) / 2) * 0.56, fy + 0.13 + l * 0.17, vz + 0.75 + r * 0.42]);
  const bars = new THREE.InstancedMesh(new RoundedBoxGeometry(0.5, 0.16, 0.36, 2, 0.03), new THREE.MeshStandardMaterial({ color: 0xe8b84e, metalness: 0.9, roughness: 0.24, emissive: 0x6a4408 }), list.length), q = new THREE.Matrix4(); list.forEach((p, i) => bars.setMatrixAt(i, q.makeTranslation(...p))); bars.userData.dyn = true; bars.count = 24; F.g.add(bars);
  // the door, hinged on the right
  const hinge = new THREE.Group(); hinge.userData.dyn = true; F.put(hinge, VR, cy, fz + 0.1); const door = new THREE.Group(); door.position.set(-VR, 0, 0.35); hinge.add(door);
  door.add(new THREE.Mesh(new THREE.CylinderGeometry(VR, VR - 0.12, 0.7, 64).rotateX(Math.PI / 2), m.steel)); door.add(new THREE.Mesh(new THREE.TorusGeometry(VR - 0.7, 0.05, 8, 64).translate(0, 0, 0.36), m.gold));
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 16), m.gold); b.position.set(Math.cos(a) * (VR - 0.35), Math.sin(a) * (VR - 0.35), 0); b.rotation.z = a + Math.PI / 2; door.add(b); }
  const hub = new THREE.Group(); hub.position.set(-VR, 0, 0.75); hinge.add(hub); hub.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 24).rotateX(Math.PI / 2), m.gold), new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.09, 10, 48), m.gold)); for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 10), m.gold); sp.rotation.z = k * Math.PI / 3; hub.add(sp); }
  const o = new THREE.Group(); o.position.set(0, 0, fz + 5.6); F.g.add(o); F.g.updateMatrixWorld(true); o.userData = { P: o.matrixWorld.clone() }; F.g.remove(o); o.userData = { kind: 'ng', game: 'bank', P: o.userData.P, seats: [] };
  Object.assign(BANK6, { o, hinge, hub, bars, max: list.length, shown: -1, open: 0 }); BANK6.last = 0;
  anim.push(t => { const B = BANK6, dt = Math.min(0.1, (t - B.last) / 1000); B.last = t; const to = B.on ? 1 : 0; if (B.open !== to) { B.open += Math.sign(to - B.open) * Math.min(Math.abs(to - B.open), dt / 1.5); const e = B.open * B.open * (3 - 2 * B.open); hinge.rotation.y = e * 1.95; hub.rotation.z = -Math.min(1, B.open * 3) * 4; needs = true; } else if (!B.on) hub.rotation.z = Math.sin(t / 3000) * 0.8;
    if (B.on) bankSync6(t); });
}
function bankDef6() { return { cells: [{ key: 'vault', x0: -0.62, x1: 0.62, z0: 0.42, z1: 0.94, cx: 0, cz: 0.68 }], y: 1.302, cap: 4, dealer: [0, 1.36, -1.4], cam: [[0, 3.75, 4.55], [0, 1.55, -2.0]], acts: cpLedge(1.36, 1.3), home: { y: 1.302, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.17 }) } }; }
// a wood counter with a printed cloth top (the caller draws on it), standing where the table's matrix P says
function desk6(P, tb, W) {
  const g = new THREE.Group(), z0 = 0.3, z1 = 1.62, d = z1 - z0, zc = (z0 + z1) / 2, add6 = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); g.add(q); };
  add6(new RoundedBoxGeometry(W + 0.1, 0.1, d + 0.1, 3, 0.03), M.wood, 0, 1.245, zc); add6(new RoundedBoxGeometry(W - 0.2, 1.2, 0.6, 3, 0.04), M.wood, 0, 0.62, zc); for (const y of [0.12, 1.12]) add6(new THREE.BoxGeometry(W - 0.14, 0.05, 0.66), mats6().gold, 0, y, zc);
  const c = document.createElement('canvas'); c.width = Math.round(W * 420); c.height = Math.round((1.33 - z0) * 420); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const top = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.33 - z0), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 })); top.rotation.x = -Math.PI / 2; top.position.set(0, 1.3, (z0 + 1.33) / 2); g.add(top);
  g.position.setFromMatrixPosition(P); g.quaternion.setFromRotationMatrix(P); tb.add(g); return { c, tex };
}
function bankOpen6(P, tb) { BANK6.tray = desk6(P, tb, 2.5); BANK6.on = true; BANK6.sig = ''; }
function bankClose6() { BANK6.on = false; BANK6.tray = null; }
function bankSync6(t) {
  const S = window.MK && MK.bank, T = BANK6.tray; if (!S || !T) return; const n = S.bal > 0 ? Math.max(1, Math.min(BANK6.max, Math.round(Math.pow(Math.log10(S.bal + 1) / 7, 1.5) * BANK6.max))) : 0; if (n !== BANK6.shown && t - (BANK6.step || 0) > 60) { BANK6.step = t; BANK6.shown = BANK6.shown < 0 ? n : BANK6.shown + Math.sign(n - BANK6.shown); BANK6.bars.count = BANK6.shown; needs = true; }
  const sig = S.bal + '|' + S.nextPay; if (sig === BANK6.sig) return; BANK6.sig = sig; const c = T.c.getContext('2d'), W = T.c.width, H = T.c.height, f = v => Math.round(v).toLocaleString('en-US'); c.fillStyle = '#123a5a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12);
  c.fillStyle = 'rgba(0,0,0,.32)'; c.fillRect(W / 2 - 260, 50, 520, 218); c.lineWidth = 4; c.strokeRect(W / 2 - 260, 50, 520, 218); c.fillStyle = '#ffe7b0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 34px Cinzel, Georgia'; c.fillText('IN THE VAULT', W / 2, 78); c.font = '900 40px Inter, Arial'; c.fillText(f(S.bal), W / 2, 244, 500);
  c.font = '700 26px Inter, Arial'; c.fillStyle = '#bfe0ff'; for (const [x, a, b] of [[135, 'NEXT PAYOUT', S.bal ? '+' + f(S.nextPay || 0) : '10% a day'], [W - 135, 'EARNED', '+' + f(S.earned || 0)]]) { c.font = '700 24px Inter, Arial'; c.fillText(a, x, 130, 230); c.font = '900 34px Inter, Arial'; c.fillText(b, x, 172, 230); } T.tex.needsUpdate = true; needs = true;
}
