/* ================= the film look =================
   What the camera does to the whole floor at once, on computers that can take it (never in light mode): clean edges (4x
   multisampling), soft contact shadows in corners and under things, a wide glow on lamps and signs, a gentle blur behind the
   game you sit at, and one color grade. One extra scene-sized picture and a few small ones; nothing is drawn twice.
   Q.fx (contact shadows, blur) is the first thing the automatic quality drops, then Q.bloom drops the rest. */
const FILM_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
class Film6 {
  constructor(sc, look) {
    this.scene = sc; this.look = look; this.passes = [this]; this.dof = 0; this.w = this.h = 0;
    const rt = (o) => new THREE.WebGLRenderTarget(4, 4, Object.assign({ type: THREE.HalfFloatType, depthBuffer: false }, o));
    this.main = rt({ depthBuffer: true, samples: 4 }); this.main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedInt248Type); this.main.depthTexture.format = THREE.DepthStencilFormat; this.main.stencilBuffer = true;   // the stencil marks the opening to the Speedway (src/speedroom6.js)
    this.ao = rt({ format: THREE.RGFormat }); this.ao2 = rt({ format: THREE.RGFormat }); this.mips = [0, 1, 2, 3, 4, 5].map(() => rt());
    const mat = (fs, u, o) => new THREE.ShaderMaterial(Object.assign({ vertexShader: FILM_VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false }, o));
    const V2 = () => ({ value: new THREE.Vector2() });
    const depth = 'uniform sampler2D tDepth; uniform vec2 uNF; float zAt(vec2 p){ float d = texture2D(tDepth, p).x; return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }\n';
    this.mAO = mat(depth + `varying vec2 vUv; uniform vec2 uPx, uTan;
      vec3 at(vec2 p){ float z = zAt(p); return vec3((p * 2.0 - 1.0) * uTan * z, -z); }
      void main(){
        vec3 P = at(vUv); float z = -P.z; if (z > 90.0) { gl_FragColor = vec4(1.0, z, 0.0, 1.0); return; }
        vec3 r = at(vUv + vec2(uPx.x, 0.0)) - P, l = P - at(vUv - vec2(uPx.x, 0.0)), u = at(vUv + vec2(0.0, uPx.y)) - P, d = P - at(vUv - vec2(0.0, uPx.y));
        vec3 N = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
        float R = 0.22 + z * 0.045, a = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), o = 0.0;
        vec2 k = min(R / (z * uTan) * 0.5, vec2(0.14));
        for (int i = 0; i < 12; i++) { float f = (float(i) + 0.5) / 12.0, t = a + float(i) * 2.3999632; vec3 v = at(vUv + vec2(cos(t), sin(t)) * sqrt(f) * f * k * 1.2) - P; float q = dot(v, v), n = dot(v, N) - 0.012 - z * 0.0016; o += max(n, 0.0) / (q + 0.004 * z * z * 0.05 + 0.001) * sqrt(q + 1e-5) * max(0.0, 1.0 - q / (R * R)); }
        o = 1.0 - min(1.0, o / 12.0 * 2.6); gl_FragColor = vec4(mix(o, 1.0, smoothstep(45.0, 90.0, z)), z, 0.0, 1.0); }`, { tDepth: { value: null }, uNF: V2(), uPx: V2(), uTan: V2() });
    this.mBlur = mat(`varying vec2 vUv; uniform sampler2D tA; uniform vec2 uD; void main(){ vec2 c = texture2D(tA, vUv).rg; float s = c.r, w = 1.0; for (int i = 1; i <= 3; i++) for (int j = -1; j <= 1; j += 2) { vec2 q = texture2D(tA, vUv + uD * float(i * j)).rg; float k = exp(-abs(q.g - c.g) * 14.0 / (0.3 + c.g * 0.1)) * (1.0 - float(i) * 0.2); s += q.r * k; w += k; } gl_FragColor = vec4(s / w, c.g, 0.0, 1.0); }`, { tA: { value: null }, uD: V2() });
    this.mDown = mat(`varying vec2 vUv; uniform sampler2D tA; uniform vec2 uPx; uniform float uFirst, uKnee; vec3 g(vec2 o){ vec3 c = min(texture2D(tA, vUv + o * uPx).rgb, vec3(24.0)); if (uFirst > 0.5) { float m = max(c.r, max(c.g, c.b)); c *= smoothstep(uKnee, uKnee * 1.7, m) / (1.0 + m * 0.12); } return c; }
      void main(){ vec3 c = g(vec2(0.0)) * 0.25 + (g(vec2(-1.0, -1.0)) + g(vec2(1.0, -1.0)) + g(vec2(-1.0, 1.0)) + g(vec2(1.0, 1.0))) * 0.125 + (g(vec2(-2.0, 0.0)) + g(vec2(2.0, 0.0)) + g(vec2(0.0, 2.0)) + g(vec2(0.0, -2.0))) * 0.0625; gl_FragColor = vec4(c, 1.0); }`, { tA: { value: null }, uPx: V2(), uFirst: { value: 0 }, uKnee: { value: 0.9 } });
    this.mUp = mat(`varying vec2 vUv; uniform sampler2D tA; uniform vec2 uPx; uniform float uK; void main(){ vec3 c = texture2D(tA, vUv).rgb * 4.0; for (int i = -1; i <= 1; i += 2) { c += texture2D(tA, vUv + vec2(float(i), 0.0) * uPx).rgb * 2.0 + texture2D(tA, vUv + vec2(0.0, float(i)) * uPx).rgb * 2.0; c += texture2D(tA, vUv + vec2(float(i), 1.0) * uPx).rgb + texture2D(tA, vUv + vec2(float(i), -1.0) * uPx).rgb; } gl_FragColor = vec4(c / 16.0 * uK, 1.0); }`, { tA: { value: null }, uPx: V2(), uK: { value: 1 } }, { blending: THREE.AdditiveBlending, transparent: true, premultipliedAlpha: true });
    this.mOut = mat(depth + `#define saturate(a) clamp(a, 0.0, 1.0)
      varying vec2 vUv; uniform sampler2D tA, tAO, tGlow; uniform vec2 uPx; uniform float uGlow, uAO, uDof, uFocus, uAspect;\n` + (TONE6.plain || THREE.ShaderChunk.tonemapping_pars_fragment).replace('#ifndef saturate', '#ifndef saturate') + `
      uniform vec4 uHz; uniform float uT, uHd;
      vec3 pic(vec2 p){ vec3 c = min(texture2D(tA, p).rgb, vec3(24.0)); if (uAO > 0.0) { float a = texture2D(tAO, p).r, l = dot(c, vec3(0.3, 0.6, 0.1)); a = mix(1.0, a, uAO * (1.0 - smoothstep(0.7, 1.6, l))); c *= mix(vec3(a * a * 0.6 + a * 0.4), vec3(a), 0.5) + vec3(0.035, 0.012, 0.0) * (1.0 - a) * a; } return c; }
      float coc(float z){ return uDof * smoothstep(uFocus * 1.35, uFocus * 4.2, z); }
      void main(){
        vec2 P6 = vUv; if (uHz.w > 0.001) { vec2 h = (vUv - uHz.xy) * vec2(uAspect, 0.5) / uHz.z; float m = uHz.w * exp(-dot(h, h) * 1.8); if (m > 0.02) { float s = 26.0 / uHz.z, y = vUv.y * s + uT * 5.0; P6 += m * uHz.z * 0.022 * vec2(sin(y + sin(vUv.x * s * 1.7 + uT * 2.3) * 1.6) + 0.5 * sin(y * 2.3 + vUv.x * s), 0.6 * cos(y * 1.3 + vUv.x * s * 1.9)); if (min(zAt(vUv), zAt(P6)) < uHd) P6 = vUv; } }
        vec3 c = pic(P6); float k = uDof > 0.01 ? coc(zAt(P6)) : 0.0;
        if (k > 0.03) { float w = 1.0, rot = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); for (int i = 0; i < 20; i++) { float f = sqrt((float(i) + 0.6) / 20.0), t = rot * 0.25 + float(i) * 2.3999632; vec2 p = vUv + vec2(cos(t) / uAspect, sin(t)) * f * k * 0.0085; float q = coc(zAt(p)); q = q > 0.08 ? 1.0 : 0.0; vec3 s = pic(p); q *= 1.0 + 1.5 * smoothstep(0.8, 2.0, max(s.r, s.g)); c += s * q; w += q; } c /= w; }
        c += texture2D(tGlow, vUv).rgb * uGlow;
        c = NeutralToneMapping(c * 1.12);
        float l = dot(c, vec3(0.2126, 0.7152, 0.0722));                       // the grade: cool shadows, warm lights, a touch more depth
        c = mix(vec3(l), c, 1.08); c += mix(vec3(-0.004, 0.0, 0.010), vec3(0.012, 0.004, -0.010), smoothstep(0.05, 0.7, l));
        c = pow(max(c, 0.0), vec3(0.84)); c = mix(c, c * c * (3.0 - 2.0 * c), 0.12);
        vec2 v = (vUv - 0.5) * vec2(1.05, 0.95); c *= 1.0 - smoothstep(0.18, 0.75, dot(v, v) * 1.6) * 0.1;
        c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
        c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00583)))) - 0.5) / 255.0; gl_FragColor = vec4(c, 1.0); }`,
      { tDepth: { value: null }, uNF: V2(), tA: { value: null }, tAO: { value: null }, tGlow: { value: null }, uPx: V2(), uGlow: { value: 1 }, uAO: { value: 1 }, uDof: { value: 0 }, uFocus: { value: 6 }, uAspect: { value: 1 }, toneMappingExposure: { value: 1 }, uHz: { value: HAZE6 }, uHd: { get value() { return HAZE6.d || 0; } }, uT: { value: 0 } });
    this.qs = new THREE.Scene(); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mOut); this.q.frustumCulled = false; this.qs.add(this.q);
  }
  setSize(w, h) {
    const r = R.getPixelRatio(), W = Math.max(8, Math.floor(w * r)), H = Math.max(8, Math.floor(h * r)); if (W === this.w && H === this.h) return; this.w = W; this.h = H;
    this.main.setSize(W, H); const a = [W >> 1, H >> 1]; this.ao.setSize(...a); this.ao2.setSize(...a); let x = W, y = H; for (const m of this.mips) { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); m.setSize(x, y); }
  }
  pass(m, to, clear) { this.q.material = m; R.setRenderTarget(to); if (clear) R.clear(true, false, false); R.render(this.qs, this.qc); }
  focus() {   // how far away the thing you are looking at is, and whether the rest should soften
    const sit = (typeof TB !== 'undefined' && TB.on) || (bd && !bd.look), want = Q.fx !== false && sit && !camAnim ? 1 : 0; this.dof += (want - this.dof) * 0.06; if (this.dof < 0.01 && !want) this.dof = 0;
    if (sit) { const P = typeof TB !== 'undefined' && TB.on ? TB.P : bd.table && bd.table.userData.P; if (P) { _cp.setFromMatrixPosition(P); _cp.y += 1; this.f = Math.max(1.5, _cp.distanceTo(cam.position)); } }
  }
  render() {
    const auto = R.autoClear, sh = R.shadowMap.autoUpdate, tm = R.info.autoReset, fx = Q.fx !== false && Q.bloom, s = this.main; if (!this.w) this.setSize(mounted.clientWidth || innerWidth, mounted.clientHeight || innerHeight);
    this.focus(); R.setRenderTarget(s); if (this.scene === scene) drawHall6(); else R.render(this.scene, cam); R.info.autoReset = false; R.autoClear = false;
    const D = s.depthTexture, nf = [cam.near, cam.far];
    if (fx) {
      const u = this.mAO.uniforms, ty = 1 / cam.projectionMatrix.elements[5], tx = 1 / cam.projectionMatrix.elements[0]; u.tDepth.value = D; u.uNF.value.set(...nf); u.uTan.value.set(tx, ty); u.uPx.value.set(1 / this.w, 1 / this.h); this.pass(this.mAO, this.ao);
      const b = this.mBlur.uniforms; b.tA.value = this.ao.texture; b.uD.value.set(2 / this.w, 0); this.pass(this.mBlur, this.ao2); b.tA.value = this.ao2.texture; b.uD.value.set(0, 2 / this.h); this.pass(this.mBlur, this.ao);
    }
    const g0 = Q.bloom ? 0 : 1;   // a slow machine gets its glow from a quarter-size picture instead of a half-size one: nearly free
    { const d = this.mDown.uniforms; let src = s; for (let i = g0; i < this.mips.length; i++) { const m = this.mips[i], w = i === g0 && g0 ? 1.8 : 1; d.tA.value = src.texture; d.uPx.value.set(w / src.width, w / src.height); d.uFirst.value = i === g0 ? 1 : 0; d.uKnee.value = this.look.knee; this.pass(this.mDown, m); src = m; }
    const p = this.mUp.uniforms; for (let i = this.mips.length - 1; i > g0; i--) { const a = this.mips[i]; p.tA.value = a.texture; p.uPx.value.set(1 / a.width, 1 / a.height); p.uK.value = this.look.wide; this.pass(this.mUp, this.mips[i - 1]); } }
    const o = this.mOut.uniforms; o.uT.value = performance.now() / 1000 % 600; o.tDepth.value = D; o.uNF.value.set(...nf); o.tA.value = s.texture; o.tAO.value = this.ao.texture; o.tGlow.value = this.mips[g0].texture; o.uPx.value.set(1 / this.w, 1 / this.h); o.uGlow.value = this.look.glow; o.uAO.value = fx ? this.look.ao : 0; o.uDof.value = fx ? this.dof : 0; o.uFocus.value = this.f || 6; o.uAspect.value = this.w / this.h; o.toneMappingExposure.value = R.toneMappingExposure;
    this.pass(this.mOut, null); R.autoClear = auto; R.info.autoReset = tm; void sh;
  }
  dispose() { for (const t of [this.main, this.ao, this.ao2, ...this.mips]) t.dispose(); for (const m of [this.mAO, this.mBlur, this.mDown, this.mUp, this.mOut]) m.dispose(); this.q.geometry.dispose(); }
}
// ---------- painted-metal skin: panel seams, rivets, hatches and a little wear, as a bump and a shine map (drawn in code, nothing to download)
// o: { rows: [heights 0..1 of the seams], cols, rivets (per seam), hatches: [[x, y, w, h]], ribs: [[y0, y1, n]] }, laid once around and once up
const SKIN6 = new Map();
function skin6(o) {
  if (lite) return {}; const key = JSON.stringify(o); if (SKIN6.has(key)) return SKIN6.get(key);
  const W = 1024, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = 'rgb(140,140,140)'; g.fillRect(0, 0, W, H);
  const seam = (x0, y0, x1, y1) => { g.strokeStyle = 'rgb(176,176,176)'; g.lineWidth = 7; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgb(40,40,40)'; g.lineWidth = 3; g.stroke(); };
  const rows = o.rows || [], cols = o.cols || 0, dot = (x, y) => { const q = g.createRadialGradient(x, y, 0.5, x, y, 5); q.addColorStop(0, 'rgb(235,235,235)'); q.addColorStop(0.6, 'rgb(205,205,205)'); q.addColorStop(1, 'rgba(140,140,140,0)'); g.fillStyle = q; g.fillRect(x - 5, y - 5, 10, 10); };
  rows.forEach((v, i) => { const y = (1 - v) * H; seam(0, y, W, y); const up = (1 - (rows[i + 1] === undefined ? 1 : rows[i + 1])) * H; for (let k = 0; k < cols; k++) { const x = ((k + (i % 2) / 2) / cols) * W; seam(x, y, x, up); } });
  for (const v of rows) for (let k = 0; k < (o.rivets || 0); k++) { const x = (k + 0.5) / o.rivets * W; dot(x, (1 - v) * H - 13); dot(x, (1 - v) * H + 13); }
  for (const [x, y, w, h] of o.hatches || []) { g.strokeStyle = 'rgb(50,50,50)'; g.lineWidth = 4; g.beginPath(); g.roundRect(x * W, (1 - y) * H, w * W, h * H, 14); g.stroke(); g.fillStyle = 'rgb(158,158,158)'; g.fill(); for (const [a, b] of [[0.12, 0.12], [0.88, 0.12], [0.12, 0.88], [0.88, 0.88]]) dot((x + w * a) * W, (1 - y + h * b) * H); }
  for (const [a, b, n] of o.ribs || []) for (let k = 0; k < n; k++) { const y0 = (1 - a - (b - a) * (k + 1) / n) * H, h = (b - a) / n * H, q = g.createLinearGradient(0, y0, 0, y0 + h); q.addColorStop(0, 'rgb(30,30,30)'); q.addColorStop(0.5, 'rgb(225,225,225)'); q.addColorStop(1, 'rgb(30,30,30)'); g.fillStyle = q; g.fillRect(0, y0, W, h + 1); }
  const d = g.getImageData(0, 0, W, H).data, V = new Float32Array(W * H), rn = fbm5(41, 6, 4), Rg = new Float32Array(256 * 256); for (let i = 0; i < V.length; i++) V[i] = d[i * 4] / 255;
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) Rg[y * 256 + x] = clamp01(0.62 + rn(x / 256, y / 256) * 0.55 + (V[y * 4 * W + x * 4] < 0.4 ? 0.3 : 0));
  const r = { normalMap: normalTex5(V, W, H, 2.2), normalScale: new THREE.Vector2(0.75, 0.75), roughnessMap: greyTex5(Rg, 256, 256) }; r.normalMap.generateMipmaps = r.roughnessMap.generateMipmaps = true; r.normalMap.minFilter = r.roughnessMap.minFilter = THREE.LinearMipmapLinearFilter; SKIN6.set(key, r); return r;
}
// a turned shape from a few outline points: a smooth curve through them, the picture laid evenly along its height
function turned6(pts, mat, sharp, seg) {
  let V = pts.map(([r, y]) => new THREE.Vector2(r, y)); if (!sharp) V = new THREE.SplineCurve(V).getPoints(pts.length * 6).map(p => new THREE.Vector2(Math.max(0, p.x), p.y));
  const g = new THREE.LatheGeometry(V, seg || 48), p = g.attributes.position, uv = g.attributes.uv, y0 = pts[0][1], y1 = pts[pts.length - 1][1]; for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) - y0) / (y1 - y0)); return new THREE.Mesh(g, mat);
}
// hotter than white: what a lamp or a flame is to a camera (the glow picks it up; without the film look it is simply bright)
const hot6 = (c, k) => new THREE.Color(c).multiplyScalar(k || 2.2);
// one soft, lumpy cloud, lit from above, for smoke and steam that always faces you
// Rolling smoke, one draw: every puff wears away at its own edges as it ages, is lit from above and by the fire near it, and thins out where it meets the floor.
// at6 per puff: age 0 to 1, a random number, how close the fire is 0 to 1
function smokeMat6(floorY) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { tP: { value: puffTex6() }, uFloor: { value: floorY }, uNight: NIGHT6.k },
    vertexShader: `attribute vec3 at6; varying vec2 vU, vW; varying vec3 vA; void main() { vU = uv; vA = at6; vec4 c = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = vec2(w.y, w.y - c.y); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vU, vW; varying vec3 vA; uniform sampler2D tP; uniform float uFloor, uNight;
      void main() {
        vec2 q = vU - 0.5; float r = length(q) * 2.0; vec4 a = texture2D(tP, vU), b = texture2D(tP, fract(q * 0.55 + vec2(vA.y * 7.1, vA.y * 3.7 + vA.x * 0.12) + 0.5));
        float d = a.a * smoothstep(1.0, 0.35, r), e = smoothstep(vA.x * 0.75 - 0.12, vA.x * 0.75 + 0.35, d * (0.55 + 0.75 * b.a));
        float o = d * e * 0.6 * smoothstep(0.0, 0.08, vA.x) * (1.0 - smoothstep(0.55, 1.0, vA.x)) * smoothstep(0.0, 0.4, vW.x - uFloor);
        float up = 0.5 + 0.5 * clamp(vW.y * 1.4 + (b.r - 0.6), -1.0, 1.0); vec3 c = mix(vec3(0.42, 0.42, 0.44), vec3(0.95, 0.93, 0.90), up) * (0.6 + 0.55 * a.r) * (1.0 - 0.7 * uNight);
        c += vec3(1.9, 0.62, 0.14) * vA.z * vA.z * (1.25 - up) * (0.5 + a.r); gl_FragColor = vec4(c, o);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}
// hot air over a flame: the picture shimmers there (in the film look's last step). x, y on screen, how wide it looks, how strong
const HAZE6 = new THREE0.Vector4(0, 0, 1, 0);
function puffTex6() {
  return puffTex6.t || (puffTex6.t = canvasTex(256, 256, (g, w) => { const rn = rng5(12); for (let i = 0; i < 46; i++) { const a = rn() * 6.28, d = Math.sqrt(rn()) * w * 0.27, x = w / 2 + Math.cos(a) * d, y = w / 2 + Math.sin(a) * d, r = w * (0.08 + rn() * 0.13), l = 232 - (y / w) * 96 + rn() * 14 | 0, q = g.createRadialGradient(x - r * 0.15, y - r * 0.25, 0, x, y, r); q.addColorStop(0, 'rgba(' + [l, l - 3, l - 9] + ',.5)'); q.addColorStop(0.55, 'rgba(' + [l - 18, l - 22, l - 28] + ',.26)'); q.addColorStop(1, 'rgba(' + [l - 30, l - 34, l - 40] + ',0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); } }));
}
// falling or rising water: bright broken strands on clear, tiling along its length
function strandTex6() {
  if (strandTex6.t) return strandTex6.t; const t = canvasTex(128, 512, (g, w, h) => { const rn = rng5(77); g.fillStyle = 'rgba(190,235,255,.2)'; g.fillRect(0, 0, w, h); for (let i = 0; i < 230; i++) { const x = rn() * w, y = rn() * h, l = 24 + rn() * 130; g.strokeStyle = 'rgba(' + (220 + rn() * 35 | 0) + ',250,255,' + (0.12 + rn() * 0.6) + ')'; g.lineWidth = 0.8 + rn() * 3.2; g.lineCap = 'round'; for (const o of [-h, 0]) { g.beginPath(); g.moveTo(x, y + o); g.lineTo(x + (rn() - 0.5) * 5, y + o + l); g.stroke(); } } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return (strandTex6.t = t);
}
// fine dust hanging in the light around you, on strong computers
function motes6() {
  if (lite) return; const N = 260, S = 13, P = new Float32Array(N * 3), rn = rng5(5); for (let i = 0; i < N * 3; i++) P[i] = (rn() - 0.5) * S * 2;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new THREE.Vector3() }, h: { value: 600 } }, vertexShader: `uniform float t, h; uniform vec3 c; varying float a; void main(){ vec3 p = position + vec3(sin(t * 0.13 + position.y) * 0.8, -t * 0.05 + sin(t * 0.2 + position.x) * 0.3, cos(t * 0.11 + position.z) * 0.8); p = mod(p - c + ${S}.0, ${S * 2}.0) - ${S}.0; vec4 v = viewMatrix * vec4(p + c, 1.0); float d = length(p); a = (1.0 - smoothstep(${S * 0.6}, ${S}.0, d)) * smoothstep(0.8, 2.5, d) * (0.35 + 0.65 * abs(sin(t * 0.7 + position.x * 9.0))); gl_Position = projectionMatrix * v; gl_PointSize = clamp(h * 0.011 / -v.z, 1.0, 5.0); }`, fragmentShader: 'varying float a; void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.92, 0.76) * a * smoothstep(0.5, 0.1, d) * 0.34, 1.0); }' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.userData.dyn = true; o.raycast = () => {}; add(o); anim.push(t => { o.visible = Q.fx !== false; m.uniforms.t.value = t / 1000; m.uniforms.c.value.copy(cam.position); m.uniforms.h.value = R.domElement.height; });
}

// a beam of light through the air: bright at the lamp, gone by the time it lands
// a light cone that fades towards its edges and close to the camera, so it looks like lit air and not like a glass funnel
function softBeam6(m) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vBN, vBV; varying float vBY; void main() { vBY = uv.y;').replace('#include <project_vertex>', '#include <project_vertex>\nvBN = normalMatrix * normal; vBV = -mvPosition.xyz;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vBN, vBV; varying float vBY; void main() {').replace('#include <opaque_fragment>', '{ float e = abs(dot(normalize(vBN), normalize(vBV))); diffuseColor.a *= 1.5 * e * smoothstep(0.03, 0.9, e) * smoothstep(0.0, 0.5, vBY) * smoothstep(0.4, 3.0, length(vBV)); }\n#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => 'softBeam6'; return m;
}
const beamTex6 = () => beamTex6.t || (beamTex6.t = canvasTex(4, 128, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#fff'); q.addColorStop(0.35, '#999'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, h); }));

// walls with something on them: silk damask, tone on tone, that catches the light where the pattern is woven smooth
function silk6(col, rx, ry) {
  const k = 'dam' + col; if (!SKIN6.has(k)) {
    const W = lite ? 256 : 512, base = new THREE.Color(col), up = base.clone().offsetHSL(0, 0.02, 0.045), css = c => '#' + c.getHexString();
    const motif = (g, a, b) => { g.fillStyle = a; g.fillRect(0, 0, W, W); g.fillStyle = g.strokeStyle = b; const s = W / 512; for (const [cx, cy] of [[256, 256], [0, 0], [512, 0], [0, 512], [512, 512]]) { g.save(); g.translate(cx * s, cy * s); g.scale(s, s); for (const m of [-1, 1]) { g.save(); g.scale(m, 1); g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 170); g.bezierCurveTo(120, 130, 130, 20, 40, -20); g.stroke(); g.beginPath(); g.moveTo(8, 150); g.bezierCurveTo(70, 120, 70, 60, 14, 40); g.stroke(); for (const [x, y, r, q] of [[92, 92, 0.7, 34], [104, 30, 0.1, 32], [66, -26, -0.6, 30], [44, 128, 1.1, 26]]) { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.moveTo(0, -q); g.quadraticCurveTo(q * 0.75, 0, 0, q); g.quadraticCurveTo(-q * 0.75, 0, 0, -q); g.fill(); g.restore(); } g.restore(); } g.beginPath(); g.moveTo(0, -150); g.bezierCurveTo(52, -90, 46, -40, 0, 0); g.bezierCurveTo(-46, -40, -52, -90, 0, -150); g.fill(); g.beginPath(); g.arc(0, 172, 14, 0, 7); g.fill(); g.restore(); } };
    const mk = (a, b, srgb) => { const t = canvasTex(W, W, g => motif(g, a, b)); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (!srgb) t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; }; SKIN6.set(k, [mk(css(base), css(up), 1), mk('#d8d8d8', '#6a6a6a')]);
  }
  const [m, r] = SKIN6.get(k).map(t => { const c = t.clone(); c.repeat.set(rx, ry); c.needsUpdate = true; return c; }); return new THREE.MeshStandardMaterial(lite ? { map: m, roughness: 0.6 } : { map: m, roughnessMap: r, roughness: 0.85 });
}
// a run of wall in moulded panels, `n` across: gold beads and a damask field, painted once per colour and lit by its own raised edges
function panel6(col) {
  const k = 'pan' + col; if (SKIN6.has(k)) return SKIN6.get(k); const W = 512, H = 1024, base = new THREE.Color(col), sh = (l, s) => '#' + base.clone().offsetHSL(0, s || 0, l).getHexString();
  const ht = new Float32Array(W * H).fill(0.5), rect = (x, y, w, h, v, soft) => { for (let j = Math.max(0, y | 0); j < Math.min(H, y + h); j++) for (let i = Math.max(0, x | 0); i < Math.min(W, x + w); i++) { const d = Math.min(i - x, x + w - i, j - y, y + h - j); ht[j * W + i] += v * Math.min(1, d / soft); } };
  const t = canvasTex(W, H, g => { g.fillStyle = sh(0.0); g.fillRect(0, 0, W, H); const fr = (x, y, w, h, a) => { g.fillStyle = sh(-0.035); g.fillRect(x - 10, y - 10, w + 20, h + 20); g.fillStyle = '#c79a45'; g.fillRect(x - 3, y - 3, w + 6, h + 6); g.fillStyle = '#6e4d18'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = sh(a); g.fillRect(x + 5, y + 5, w - 10, h - 10); rect(x - 10, y - 10, w + 20, h + 20, -0.35, 6); rect(x - 4, y - 4, w + 8, h + 8, 0.6, 4); rect(x + 8, y + 8, w - 16, h - 16, -0.3, 8); };
    fr(48, 70, W - 96, 700, 0.022); fr(48, 838, W - 96, 120, 0.012); const m = silk6(col, 1, 1).map.image; g.globalAlpha = 0.8; for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) g.drawImage(m, 62 + x * 194, 84 + y * 168, 194, 168); g.globalAlpha = 1; });
  finishTex5(t); const M0 = new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: 0.55 }, lite ? {} : { normalMap: normalTex5(ht, W, H, 3.2) })); SKIN6.set(k, M0); return M0;
}
const panelBox6 = (sx, sy, sz, every) => { const g = new THREE.BoxGeometry(sx, sy, sz), u = g.attributes.uv, n = Math.max(1, Math.round(Math.max(sx, sz) / (every || 3.4))); for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * n); return g; };

// a maple lane: narrow planks laid end to end with staggered joints and long drawn-out grain, sealed under gloss. over(c, w, h) paints the markings
function maple6(W, H, n, over) {
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, k = lite ? 1 : 2, tones = ['#d8a35c', '#cd9549', '#e0b06c', '#d39c54', '#c88d44'];
  const t = canvasTex(W * k, H * k, c => { c.scale(k, k); const pw = W / n;
    for (let i = 0; i < n; i++) { let y = -R() * H * 0.5; while (y < H) { const L = H * (0.35 + R() * 0.3); c.save(); c.beginPath(); c.rect(i * pw, y, pw, L); c.clip(); c.fillStyle = tones[(R() * 5) | 0]; c.fillRect(i * pw, y, pw, L);
      for (let j = 0; j < 14; j++) { const x = (i + R()) * pw, a = R() * 3 - 1.5; c.strokeStyle = `rgba(${R() < 0.7 ? '110,62,20' : '255,226,170'},${0.06 + R() * 0.16})`; c.lineWidth = 0.4 + R() * 1.1; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + a * 2, y + L * 0.3, x - a * 2, y + L * 0.65, x + a, y + L); c.stroke(); }
      c.restore(); c.fillStyle = 'rgba(60,30,8,.55)'; c.fillRect(i * pw, y, pw, 0.9); y += L; } c.fillStyle = 'rgba(60,30,8,.5)'; c.fillRect(i * pw - 0.35, 0, 0.7, H); }
    if (over) over(c, W, H); }); t.anisotropy = lite ? 2 : 8;
  return lite ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 }) : new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12 });
}
// short, thick turf: blades drawn over each other, with their own height so light catches them
function turf6() {
  if (M.turf6) return M.turf6; const W = lite ? 128 : 512; let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, B = []; for (let i = 0; i < W * 14; i++) B.push([R() * W, R() * W, R() * 6.28, 5 + R() * 7, R()]);
  const paint = (c, col) => { c.lineCap = 'round'; for (const [x, y, a, l, q] of B) wrapAt5(W, W, x, y, (X, Y) => { if (X < -14 || Y < -14 || X > W + 14 || Y > W + 14) return; c.strokeStyle = col(q); c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); c.stroke(); }); };
  const t = canvasTex(W, W, c => { c.fillStyle = '#1f5a1e'; c.fillRect(0, 0, W, W); paint(c, q => `hsl(${98 + q * 22},${46 + q * 16}%,${17 + q * 22}%)`); }); finishTex5(t); const o = { map: t, roughness: 0.95 };
  if (!lite) { const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#222'; g.fillRect(0, 0, W, W); paint(g, q => { const v = 60 + q * 190 | 0; return `rgb(${v},${v},${v})`; }); const d = g.getImageData(0, 0, W, W).data, H = new Float32Array(W * W); for (let i = 0; i < H.length; i++) H[i] = d[i * 4] / 255; o.normalMap = finishTex5(normalTex5(H, W, W, 2)); }
  return (M.turf6 = new THREE.MeshStandardMaterial(o));
}
// a ball of curly plush: the pile is in the shape itself, so it costs no texture
function fur6(r) {
  if (lite) return new THREE.SphereGeometry(r, 20, 14); const k = 'fur' + r; if (SKIN6.has(k)) return SKIN6.get(k); const g = new THREE.SphereGeometry(r, 34, 24), p = g.attributes.position, V = new THREE.Vector3(), a = 0.022 / Math.sqrt(r / 0.1);
  for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i); const x = V.x / r * 9, y = V.y / r * 9, z = V.z / r * 9, n = Math.sin(x + 1.7 * Math.sin(y)) * Math.sin(y * 1.1 + 1.3 * Math.sin(z)) * Math.sin(z + 1.1 * Math.sin(x)) + 0.5 * Math.sin(x * 2.3 + z) * Math.sin(y * 2.1 - x); V.multiplyScalar(1 + a * n); p.setXYZ(i, V.x, V.y, V.z); }
  g.computeVertexNormals(); const nn = g.attributes.normal; for (let j = 0; j <= 24; j++) { const A = j * 35, B = A + 34; for (const c of ['X', 'Y', 'Z']) { const v = (nn['get' + c](A) + nn['get' + c](B)) / 2; nn['set' + c](A, v); nn['set' + c](B, v); } } SKIN6.set(k, g); return g;
}
// pebbled leather, for basketballs
function pebble6() {
  const W = 256, H = new Float32Array(W * W); let s = 3; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const cx = (i + 0.5 * (j % 2) + 0.25 * R()) * 8, cy = (j + 0.25 * R()) * 8, r = 3.6 + R() * 0.6; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y) / r; if (d < 1) { const q = ((cy + y + W) & 255) * W + ((cx + x + W) & 255); H[q] = Math.max(H[q], Math.sqrt(1 - d * d)); } } }
  const t = finishTex5(normalTex5(H, W, W, 1.6)); t.repeat.set(4, 2); return t;
}
