
/* =====================================================================================================
   The Speedway's film look: a low evening sun with real clouds, tarmac with grain and rubber on the racing line,
   grass that never repeats the same way twice, leafy trees, a roofed stand with seats, and karts with turned tyres.
   Better materials, light and shapes in the same places as before. Light mode keeps the simple track.
   ===================================================================================================== */
const KT_SUN = new THREE.Vector3(-0.74, 0.36, 0.57).normalize();
// several shapes folded into one (position, normal, picture place and, if any has it, colour)
function ktMerge(list) {
  const L = list.map(q => q.index ? q.toNonIndexed() : q), out = new THREE.BufferGeometry(), col = L.some(q => q.attributes.color);
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]].concat(col ? [['color', 3]] : [])) { const a = new Float32Array(L.reduce((t, q) => t + q.attributes.position.count, 0) * n); let i = 0; for (const q of L) { a.set(q.attributes[k].array, i); i += q.attributes.position.count * n; } out.setAttribute(k, new THREE.BufferAttribute(a, n)); }
  return out;
}
const ktTint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), q = new THREE.Color(c); for (let i = 0; i < n; i++) a.set([q.r, q.g, q.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
// the sky as one wide picture: deep blue overhead, warm haze low down, lit clouds, the city and the mountains on the horizon
function ktSkyTex() {
  const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const cw = 1024, ch = 256, cc = document.createElement('canvas'); cc.width = cw; cc.height = ch; const q = cc.getContext('2d'), im = q.createImageData(cw, ch), d = im.data, n = fbm5(31, 6, 6), n2 = fbm5(77, 3, 3);
  const at = (x, y) => { const v = y / ch, p = 1 / (1.12 - v); return clamp01((n(x / cw, (p * 0.11) % 1) * 0.8 + n2(x / cw, (p * 0.05) % 1) * 0.45 - 0.66) * 4.6) * Math.min(1, (1 - v) * 7) * Math.min(1, v * 3 + 0.2); };
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const a = at(x, y), lit = clamp01(1.05 - at((x + 9) % cw, Math.min(ch - 1, y + 5)) * 0.75), i = (y * cw + x) * 4; d[i] = 205 + 50 * lit; d[i + 1] = 176 + 62 * lit; d[i + 2] = 172 + 48 * lit; d[i + 3] = a * 225; }
  q.putImageData(im, 0, 0);
  const s = g.createLinearGradient(0, 0, 0, H / 2); s.addColorStop(0, '#2a5fa8'); s.addColorStop(0.45, '#5b93cf'); s.addColorStop(0.75, '#a9c4d8'); s.addColorStop(0.92, '#f0d3a8'); s.addColorStop(1, '#f6c48c'); g.fillStyle = s; g.fillRect(0, 0, W, H / 2);
  g.fillStyle = '#7f8a55'; g.fillRect(0, H / 2, W, H / 2);
  const sx = (Math.atan2(KT_SUN.z, KT_SUN.x) / (Math.PI * 2) + 0.5) * W, sy = (0.5 - Math.asin(KT_SUN.y) / Math.PI) * H; for (const ox of [-W, 0, W]) { const r = g.createRadialGradient(sx + ox, sy, 4, sx + ox, sy, 420); r.addColorStop(0, 'rgba(255,240,205,.95)'); r.addColorStop(0.08, 'rgba(255,226,170,.6)'); r.addColorStop(0.4, 'rgba(255,205,140,.22)'); r.addColorStop(1, 'rgba(255,200,130,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H / 2); }   // the picture wraps round, so the glow does too
  g.imageSmoothingQuality = 'high'; g.drawImage(cc, 0, H * 0.06, W, H * 0.425);
  for (const [col, amp, base, sd] of [['#c3a7a6', 46, 484, 3], ['#a58a86', 34, 492, 8], ['#7f7360', 18, 501, 15]]) { const f = fbm5(sd, 8, 5); g.fillStyle = col; g.beginPath(); g.moveTo(0, H / 2); for (let x = 0; x <= W; x += 2) g.lineTo(x, base + 14 - f((x % W) / W, 0.37) * amp * 1.5 + amp * 0.35); g.lineTo(W, H / 2); g.fill(); }
  const rn = rng5(9); for (let i = 0; i < 64; i++) { const x = 1230 + i * 6 + rn() * 5, w = 3 + rn() * 5, h = 9 + rn() * 34 * (1 - Math.abs(i - 32) / 42), y = 511 - h, b = g.createLinearGradient(x, 0, x + w, 0); b.addColorStop(0, '#d9b793'); b.addColorStop(1, '#77788e'); g.fillStyle = b; g.fillRect(x, y, w, h); }
  g.fillStyle = '#6f7a4a'; g.fillRect(0, 509, W, 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.mapping = THREE.EquirectangularReflectionMapping; return t;
}
function ktEnv6(S, t) {
  const pm = new THREE.PMREMGenerator(R); const small = document.createElement('canvas'); small.width = 1024; small.height = 512; small.getContext('2d').drawImage(t.image, 0, 0, 1024, 512); const t2 = new THREE.CanvasTexture(small); t2.colorSpace = THREE.SRGBColorSpace; t2.mapping = THREE.EquirectangularReflectionMapping; S.environment = pm.fromEquirectangular(t2).texture; t2.dispose();   // the same size as the casino's own reflections, so the same programs fit
  pm.dispose();
}
function ktSky6(S) {
  const t = ktSkyTex(); S.background = t; S.backgroundIntensity = 1; ktEnv6(S, t);
  S.environmentIntensity = 0.85;
  S.fog = new THREE.Fog(0xdcc7a6, 170, 900);
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(64, 64, 6, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(0.16, '#fff3cf'); r.addColorStop(0.24, 'rgba(255,220,150,.35)'); r.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); }), color: hot6(0xffe2ad, 2.4), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); sun.scale.setScalar(150); sun.userData.sun = true; S.add(sun); return sun;
}
// mown grass: light and dark stripes, blades, and big soft patches laid over by where the ground is, so no tile shows
function ktGrass6() {
  const W = 512, n = fbm5(5, 8, 5), rn = rng5(3), V = new Float32Array(W * W), t = canvasTex(W, W, g => { const im = g.createImageData(W, W), d = im.data; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const s = (y >> 7) & 1 ? 0.93 : 1.05, v = n(x / W, y / W), k = s * (0.62 + v * 0.62 + (rn() - 0.5) * 0.26), i = (y * W + x) * 4; V[y * W + x] = v * 0.4 + rn() * 0.6; d[i] = 98 * k; d[i + 1] = 126 * k; d[i + 2] = 50 * k; d[i + 3] = 255; } g.putImageData(im, 0, 0); }, [100, 100]);
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 16; const nm = normalTex5(V, W, W, 1.3); nm.repeat.set(100, 100); nm.generateMipmaps = true; nm.minFilter = THREE.LinearMipmapLinearFilter;
  const p = canvasTex(256, 256, g => { const f = fbm5(12, 3, 5), im = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = clamp01(f((i & 255) / 256, (i >> 8) / 256) * 1.7 - 0.35) * 255; im.data.set([v, v, v, 255], i * 4); } g.putImageData(im, 0, 0); }); p.wrapS = p.wrapT = THREE.RepeatWrapping; p.colorSpace = THREE.NoColorSpace;
  const m = new THREE.MeshStandardMaterial({ map: t, normalMap: nm, roughness: 0.92 }); m.onBeforeCompile = s => { s.uniforms.uPool = POOL6.map; s.uniforms.uPoolK = POOL6.k; s.uniforms.tPatch = { value: p }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGr = position.xy;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGr; uniform sampler2D tPatch;').replace('#include <map_fragment>', '#include <map_fragment>\nfloat gP = texture2D(tPatch, vGr / 97.0).r * 0.6 + texture2D(tPatch, vGr / 31.0).r * 0.4; diffuseColor.rgb *= mix(vec3(0.70, 0.80, 0.66), vec3(1.22, 1.08, 0.84), gP);'); }; m.customProgramCacheKey = () => 'ktGrass6';
  return m;
}
// tarmac: fine stone grain, darker shiny rubber where everybody drives, seams and old patches, crisp painted edges
function ktTarmac6() {
  const W = 512, H = 1024, n = fbm5(8, 16, 4), big = fbm5(21, 3, 4), rn = rng5(17), V = new Float32Array(W * H), Rg = new Float32Array(W * H);
  const t = canvasTex(W, H, g => {
    const im = g.createImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, l = Math.max(Math.exp(-Math.pow((u - 0.37) / 0.085, 2)), Math.exp(-Math.pow((u - 0.63) / 0.085, 2))) * (0.75 + big(u, v) * 0.5), gr = rn(), k = 84 + n(u, v) * 22 + big(u, v) * 20 + (gr - 0.5) * 30 + (gr > 0.985 ? 46 : 0) - l * 36, i = (y * W + x) * 4; d[i] = k * 1.02; d[i + 1] = k; d[i + 2] = k * 0.99; d[i + 3] = 255; V[y * W + x] = gr * (1 - l * 0.65); Rg[y * W + x] = 0.86 - l * 0.3 + (gr - 0.5) * 0.14; }
    g.putImageData(im, 0, 0); g.strokeStyle = 'rgba(18,18,20,.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke();
    for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(14,14,16,' + (0.12 + rn() * 0.2) + ')'; g.lineWidth = 5 + rn() * 4; const x = W * (0.25 + rn() * 0.5), y = rn() * H * 0.7, l = 90 + rn() * 200, b = (rn() - 0.5) * 50; for (const o of [0, 26]) { g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o + b * 0.3, y + l * 0.6, x + o + b, y + l); g.stroke(); } }
    for (const x of [10, W - 24]) { g.fillStyle = 'rgba(238,238,232,.93)'; g.fillRect(x, 0, 14, H); for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(70,70,72,' + rn() * 0.5 + ')'; g.fillRect(x + rn() * 14, rn() * H, 1 + rn() * 3, 1 + rn() * 5); } } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 16; const nm = normalTex5(V, W, H, 0.8), rm = greyTex5(Rg, W, H); for (const q of [nm, rm]) { q.generateMipmaps = true; q.minFilter = THREE.LinearMipmapLinearFilter; q.anisotropy = 8; }
  return new THREE.MeshStandardMaterial({ map: t, normalMap: nm, normalScale: new THREE.Vector2(0.5, 0.5), roughnessMap: rm, roughness: 1 });
}
// one leafy tree: clumps of leaves on real twigs of cards, lit as one round crown, over a forked trunk
function ktTreeGeo(seed) {
  const rn = rng5(seed), P = [], N = [], U = [], C = [], I = [], v = new THREE.Vector3(), e = new THREE.Euler(), M = new THREE.Matrix4(), blobs = [[0, 5.4, 0, 1.75], [1.2, 4.3, 0.5, 1.35], [-1.1, 4.5, -0.6, 1.35], [0.2, 4.1, -1.3, 1.2], [-0.4, 4.0, 1.25, 1.2]];
  for (const [bx, by, bz, br] of blobs) for (let i = 0; i < Math.round(br * 15); i++) {
    const z = rn() * 2 - 1, a = rn() * 6.283, q = Math.sqrt(1 - z * z), r = br * (0.72 + rn() * 0.36), dx = Math.cos(a) * q, dy = z, dz = Math.sin(a) * q, s = 0.62 + rn() * 0.4; e.set(rn() * 6.28, rn() * 6.28, rn() * 6.28); M.makeRotationFromEuler(e); const k = P.length / 3, n = new THREE.Vector3(bx * 0.35 + dx, 0.25 + (by - 4.4) * 0.3 + dy, bz * 0.35 + dz).normalize(), sh = clamp01(0.5 + dy * 0.28 + (by - 4) * 0.12 + rn() * 0.16);
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(x * s, y * s, 0).applyMatrix4(M); P.push(bx + dx * r + v.x, by + dy * r * 0.86 + v.y, bz + dz * r + v.z); N.push(n.x, n.y, n.z); U.push((x + 1) / 2, (y + 1) / 2); C.push(sh, sh, sh); }
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
function ktLeafMat() {
  const t = canvasTex(256, 256, (g, w) => { g.clearRect(0, 0, w, w); const rn = rng5(44); for (let i = 0; i < 90; i++) { const a = rn() * 6.283, r = Math.sqrt(rn()) * w * 0.4, x = w / 2 + Math.cos(a) * r, y = w / 2 + Math.sin(a) * r, l = 15 + rn() * 14, k = 0.65 + rn() * 0.5; g.save(); g.translate(x, y); g.rotate(rn() * 6.283); g.fillStyle = 'rgb(' + (112 * k | 0) + ',' + (146 * k | 0) + ',' + (60 * k | 0) + ')'; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * 0.62, l, 0); g.quadraticCurveTo(0, l * 0.62, -l, 0); g.fill(); g.strokeStyle = 'rgba(225,235,160,.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke(); g.restore(); } });
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; const m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.8, alphaTest: 0.42, side: THREE.DoubleSide, envMapIntensity: 0.7 });
  // leaves let light through: both faces share the crown's normal, and the shaded side keeps a warm green
  m.onBeforeCompile = s => { s.uniforms.uPool = POOL6.map; s.uniforms.uPoolK = POOL6.k; s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(0.16, 0.17, 0.05);'); }; m.customProgramCacheKey = () => 'ktLeaf6'; LEAN.done.add(m); return m;   // (no stand-in pictures for this one: its own light sum has no place for a bump picture)
}
function ktTrees6(S, trees) {
  const trunk = (() => { const L = [new THREE.CylinderGeometry(0.13, 0.27, 3.4, 9, 4)]; L[0].translate(0, 1.7, 0); for (const [a, t] of [[0.4, 0.55], [2.6, 0.5], [4.6, 0.6]]) { const b = new THREE.CylinderGeometry(0.05, 0.11, 1.9, 6); b.translate(0, 0.95, 0); b.rotateZ(t); b.rotateY(a); b.translate(0, 2.8, 0); L.push(b); } return ktMerge(L); })();
  const bark = new THREE.MeshStandardMaterial({ color: 0x6b5340, roughness: 0.95 }), leaf = ktLeafMat(), M = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), rn = rng5(6), kinds = [[], [], []]; trees.forEach((t, i) => kinds[i % 3].push(t));
  kinds.forEach((L, k) => { const tr = new THREE.InstancedMesh(trunk, bark, L.length), cr = new THREE.InstancedMesh(ktTreeGeo(50 + k * 7), leaf, L.length); L.forEach(([x, z, s], i) => { M.compose(new THREE.Vector3(x, 0, z), Q0.setFromAxisAngle(Y, rn() * 6.28), new THREE.Vector3(s, s * (0.9 + rn() * 0.25), s)); tr.setMatrixAt(i, M); cr.setMatrixAt(i, M); cr.setColorAt(i, c.setHSL(0.17 + rn() * 0.09, 0.35, 0.62 + rn() * 0.2)); }); tr.castShadow = cr.castShadow = true; cr.receiveShadow = false; S.add(tr, cr); });
}
// a square lattice girder of steel tube, along y from 0 to h
function ktTruss(h, w, n) {
  const L = [], tube = (a, b, r) => { const v = new THREE.Vector3().subVectors(b, a), g = new THREE.CylinderGeometry(r, r, v.length(), 7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); L.push(g); }, V = (x, y, z) => new THREE.Vector3(x, y, z), K = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [x * w / 2, z * w / 2]);
  for (const [x, z] of K) tube(V(x, 0, z), V(x, h, z), 0.045); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = K[k], b = K[(k + 1) % 4], y0 = h * i / n, y1 = h * (i + 1) / n; tube(V(...(i % 2 ? [b[0], y0, b[1]] : [a[0], y0, a[1]])), V(...(i % 2 ? [a[0], y1, a[1]] : [b[0], y1, b[1]])), 0.022); tube(V(a[0], y1, a[1]), V(b[0], y1, b[1]), 0.022); }
  return ktMerge(L);
}
// a slick racing tyre: round shoulders, a lettered side, and a five-spoke wheel inside
function ktTyreGeo(r, w) { const h = w / 2, V = [[r * 0.6, -h * 0.9], [r * 0.72, -h], [r * 0.88, -h * 0.97], [r * 0.97, -h * 0.78], [r, -h * 0.45], [r, h * 0.45], [r * 0.97, h * 0.78], [r * 0.88, h * 0.97], [r * 0.72, h], [r * 0.6, h * 0.9]].map(q => new THREE.Vector2(...q)); const g = new THREE.LatheGeometry(new THREE.SplineCurve(V).getPoints(22), 32); g.rotateZ(Math.PI / 2); return g; }
function ktRimGeo(r, w) {
  const L = [], ring = new THREE.TorusGeometry(r, r * 0.1, 8, 28); for (const s of [-1, 1]) { const q = ring.clone(); q.rotateY(Math.PI / 2); q.translate(s * w * 0.42, 0, 0); L.push(q); }
  const barrel = new THREE.CylinderGeometry(r * 0.96, r * 0.96, w * 0.8, 28, 1, true); barrel.rotateZ(Math.PI / 2); L.push(barrel);
  for (const s of [-1, 1]) { const hub = new THREE.CylinderGeometry(r * 0.24, r * 0.3, w * 0.16, 16); hub.rotateZ(-s * Math.PI / 2); hub.translate(s * w * 0.4, 0, 0); L.push(hub); for (let i = 0; i < 5; i++) { const sp = new RoundedBoxGeometry(w * 0.1, r * 0.86, r * 0.24, 1, 0.008); sp.translate(0, r * 0.5, 0); sp.rotateX(i / 5 * Math.PI * 2); sp.translate(s * w * 0.36, 0, 0); L.push(sp); } }
  return ktMerge(L);
}
// the pit garages: six open bays you can see into, with a tool wall, a red cabinet, spare wheels, a bench and strip lights
function ktGarages6(pb, wallM) {
  const L = [], B = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; }, X = i => -18.5 + i * 7.4;
  L.push(B(46, 5.5, 5.6, 0, 2.75, 7.2), B(46, 1.4, 4.4, 0, 4.8, 2.2)); let x0 = -23; for (let i = 0; i <= 6; i++) { const x1 = i < 6 ? X(i) - 3 : 23; L.push(B(x1 - x0, 4.1, 4.4, (x0 + x1) / 2, 2.05, 2.2)); x0 = X(i) + 3; }
  const shell = new THREE.Mesh(ktMerge(L), wallM); shell.castShadow = shell.receiveShadow = true; pb.add(shell);
  const back = canvasTex(1024, 640, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#e9edf0'); q.addColorStop(0.5, '#c9d0d6'); q.addColorStop(1, '#8e979f'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#2b323a'; g.fillRect(0, h * 0.8, w, h * 0.2);
    g.fillStyle = '#5b6670'; g.fillRect(80, 90, 520, 260); g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 104; y < 346; y += 16) for (let x = 94; x < 596; x += 16) g.fillRect(x, y, 3, 3);
    g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 116 + i * 54, l = 60 + (i * 37) % 90; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 11; g.beginPath(); g.moveTo(x + 4, 126); g.lineTo(x + 4, 126 + l); g.stroke(); g.strokeStyle = i % 3 ? '#dfe5ea' : '#d8a63c'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, 122); g.lineTo(x, 122 + l); g.stroke(); g.lineWidth = 6; g.beginPath(); g.arc(x, 118, 10, 0.6, 5.2); g.stroke(); }
    g.fillStyle = '#10233d'; g.fillRect(660, 90, 300, 170); g.fillStyle = '#ffd34a'; g.font = '900 52px Inter, Arial'; g.textAlign = 'center'; g.fillText('FELT', 810, 165); g.font = '800 34px Inter, Arial'; g.fillStyle = '#fff'; g.fillText('RACING', 810, 215);
  });
  const bay = [], cab = [], dark = [], lamp = [], red = [];
  for (let i = 0; i < 6; i++) {
    const x = X(i), w = new THREE.PlaneGeometry(6, 4.1); w.rotateY(Math.PI); w.translate(x, 2.05, 4.38); bay.push(w);
    red.push(B(1.5, 1.15, 0.6, x + 1.9, 0.62, 4)); for (let k = 0; k < 4; k++) cab.push(B(1.36, 0.02, 0.02, x + 1.9, 0.34 + k * 0.24, 3.69)); cab.push(B(1.9, 0.07, 0.7, x - 0.6, 0.95, 3.95), B(0.07, 0.95, 0.6, x - 1.5, 0.47, 3.95), B(0.07, 0.95, 0.6, x + 0.3, 0.47, 3.95));
    for (let k = 0; k < 4; k++) { const t = ktTyreGeo(0.3, 0.22); t.rotateZ(Math.PI / 2); t.translate(x - 2.45, 0.13 + k * 0.23, 3.7); dark.push(t); if (k < 3) { const u = ktTyreGeo(0.3, 0.22); u.rotateZ(Math.PI / 2); u.translate(x - 2.3, 0.13 + k * 0.23, 3.02); dark.push(u); } }
    for (const z of [1.3, 3]) lamp.push(B(4.6, 0.05, 0.16, x, 4.06, z)); dark.push(B(6, 0.5, 0.12, x, 3.86, 0.25));
  }
  const M = o => new THREE.MeshStandardMaterial(o), add = (l, m) => { const q = new THREE.Mesh(ktMerge(l), m); q.receiveShadow = true; pb.add(q); };
  add(bay, M({ map: back, roughness: 0.7, emissive: 0xffffff, emissiveMap: back, emissiveIntensity: 0.42 })); add(red, M({ color: 0xb8161d, roughness: 0.32, metalness: 0.35, emissive: 0x3a0406 })); add(cab, M({ color: 0xc8ced4, roughness: 0.3, metalness: 0.85 })); add(dark, M({ color: 0x17181b, roughness: 0.75 })); add(lamp, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.3, 2.4), toneMapped: false }));
  const fl = new THREE.PlaneGeometry(44, 4.4); fl.rotateX(-Math.PI / 2); fl.translate(0, 0.03, 2.2); add([fl], M({ color: 0x8d949a, roughness: 0.28, metalness: 0.1 }));
}
