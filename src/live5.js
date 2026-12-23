/* ---------- fireworks under the glass dome over the Grand Wheel (top of the hour in the holidays, big moments) ---------- */
let fwTex = null;
function fireworks5(n) {
  if (!scene || !mounted) return false;
  if (!fwTex) fwTex = canvasTex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const cx = G5ON ? 0 : 0, cz = G5ON ? R6.z : 0, top = ceilH() + (G5ON ? 6 : 0), cols = [0xffd34a, 0xff4f6b, 0x5fe6d6, 0xb38cff, 0x7dff9a, 0xffffff];
  const N = lite ? 36 : 90;
  for (let b = 0; b < (n || 8); b++) {
    setTimeout(() => {
      if (!scene) return;
      const pos = new Float32Array(N * 3), vel = [], ox = cx + (Math.random() - 0.5) * 14, oz = cz + 1 + (Math.random() - 0.3) * 8, oy = top - 4 - Math.random() * 3;
      for (let i = 0; i < N; i++) { pos[i * 3] = ox; pos[i * 3 + 1] = oy; pos[i * 3 + 2] = oz; const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u), sp = 4.2 + Math.random() * 1.6; vel.push(r * Math.cos(a) * sp, u * sp, r * Math.sin(a) * sp); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ color: cols[(Math.random() * cols.length) | 0], size: lite ? 0.6 : 0.5, map: fwTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      const pts = new THREE.Points(geo, mat); pts.userData.dyn = true; pts.frustumCulled = false; scene.add(pts);
      const t0 = performance.now(); let last = t0;
      anim.push(function fw(t) {
        const k = (t - t0) / 1800, dt = Math.min(0.05, (t - last) / 1000); last = t;
        if (k >= 1 || !scene) { scene && scene.remove(pts); geo.dispose(); mat.dispose(); const ix = anim.indexOf(fw); if (ix >= 0) anim.splice(ix, 1); return; }
        const p = geo.attributes.position.array; for (let i = 0; i < N; i++) { vel[i * 3 + 1] -= 3.5 * dt; vel[i * 3] *= 0.985; vel[i * 3 + 2] *= 0.985; p[i * 3] += vel[i * 3] * dt; p[i * 3 + 1] += vel[i * 3 + 1] * dt; p[i * 3 + 2] += vel[i * 3 + 2] * dt; }
        geo.attributes.position.needsUpdate = true; mat.opacity = 1 - k * k;
      });
    }, b * (380 + Math.random() * 420));
  }
  return true;
}
