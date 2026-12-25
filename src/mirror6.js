/* ---------------- The polished floor (Dec 25): real reflections in the ground floor's marble ----------------
   The big still things (columns, balconies, lamps, signs, walls: the joined meshes of src/batch6.js, a few dozen draws) are drawn once more from under the floor into a small
   picture, every second frame. Stone that lies flat on the ground floor looks the picture up at its own spot, so a frame-old picture still sits right while you walk.
   Not in light mode. A slow machine drops it (Q.mir, see tune in casino.js). Any material with its own onBeforeCompile must call mirror6(s) to take part. */
const MIR6 = { tex: { value: null }, m: { value: new THREE.Matrix4() }, k: { value: 0 }, rt: null, cam: null, sc: null, n: 0, now: false, force: /[?&]mirror\b/.test(location.search), off: /[?&]nomirror\b/.test(location.search) };
function mirror6(s) { s.uniforms.uMir = MIR6.tex; s.uniforms.uMirM = MIR6.m; s.uniforms.uMirK = MIR6.k; }
function mirStep6() {
  const M = MIR6, on = !lite && !M.off && G5ON && !PH6.in && BT6 && BT6.ready && BT6.scene === scene && (Q.mir || M.force) && cam.position.y > 0.3 && lvlOf5(cam.position.y - 1.5) < 2 && !(KT3 && KT3.on);
  if (!on) { M.k.value = 0; return; } if (M.n++ % 2 && M.k.value) return;
  if (!M.rt) { M.rt = new THREE.WebGLRenderTarget(640, 400, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); M.cam = new THREE.PerspectiveCamera(); M.cam.matrixAutoUpdate = M.cam.matrixWorldAutoUpdate = false; M.sc = new THREE.Scene(); M.sc.matrixWorldAutoUpdate = false; }
  // the same eye, upside down below the floor
  const c = M.cam, S = M.flip || (M.flip = new THREE.Matrix4().makeScale(1, -1, 1)); cam.updateMatrixWorld(); c.near = cam.near; c.far = cam.far; c.layers.mask = cam.layers.mask;
  c.matrixWorld.copy(S).multiply(cam.matrixWorld).multiply(S); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.projectionMatrix.copy(cam.projectionMatrix); const P = c.projectionMatrix.elements; P[9] = -P[9];   // (the side panel shifts the picture sideways only, but a tilt of the lens flips with the world)
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  M.m.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  const L = M.sc.children = []; for (const o of BT6.sheets || []) if (o.parent && o.visible && !(o.material.transparent && o.material.blending === THREE.AdditiveBlending)) L.push(o); for (const o of scene.children) if (o.isLight) L.push(o);
  if (M.xs !== scene) { M.xs = scene; M.x = picks.filter(o => o.userData.kind === 'wheel' || o.userData.kind === 'ng' && o.userData.game === 'crash'); } for (const o of M.x) if (o.visible) L.push(o);   // the rocket and the Grand Wheel
  M.sc.environment = scene.environment; M.sc.environmentIntensity = scene.environmentIntensity; M.sc.background = scene.background; M.sc.fog = scene.fog;
  const was = R.getRenderTarget(), nu = R.shadowMap.needsUpdate; R.shadowMap.needsUpdate = false; M.k.value = 0; M.tex.value = LEAN.white; M.now = true;
  try { R.setRenderTarget(M.rt); R.render(M.sc, c); M.k.value = 1; M.calls = R.info.render.calls; M.tris = R.info.render.triangles; } finally { M.now = false; M.tex.value = M.rt.texture; R.setRenderTarget(was); R.shadowMap.needsUpdate = nu; }
}

/* ---- shafts of light falling from the dome into the hall: one draw, soft at the edges, never in front of a game you sit at */
function rays6() {
  const n = 7, g = new THREE0.CylinderGeometry(1.5, 3.4, 27, 28, 1, true); g.translate(0, -13.5, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 } },
    vertexShader: 'varying vec2 vU; varying vec3 vN, vV; void main(){ vU = uv; vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vN = normalMatrix * mat3(instanceMatrix) * normal; vV = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec2 vU; varying vec3 vN, vV; uniform float t, k; void main(){ float e = abs(dot(normalize(vN), normalize(vV))); float a = smoothstep(0.05, 0.95, e) * e * smoothstep(0.0, 0.45, vU.y) * smoothstep(1.0, 0.86, vU.y) * smoothstep(1.0, 9.0, length(vV)); a *= 0.8 + 0.2 * sin(t * 0.35 + vU.x * 12.0); gl_FragColor = vec4(vec3(0.80, 0.88, 1.0) * a * k * 0.065, 1.0); }' });
  const o = new THREE.InstancedMesh(g, m, n); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.4, r = 4 + (i % 3) * 1.2; o.setMatrixAt(i, new THREE.Matrix4().makeRotationY(-a).multiply(new THREE.Matrix4().makeRotationZ(0.2 + (i % 2) * 0.07)).setPosition(R6.x + Math.cos(a) * r, 27.5, R6.z + Math.sin(a) * r)); } o.frustumCulled = false; o.raycast = () => {}; o.userData.dyn = true; o.renderOrder = 3; add(o); anim.push(t => { m.uniforms.t.value = t / 1000; o.visible = !(typeof TB !== 'undefined' && TB.on); });
}
