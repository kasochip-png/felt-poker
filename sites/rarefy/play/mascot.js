(function ({ setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance }) {
// Glint: Rarefy's voxel mascot. A little gem-hunting robot with a jetpack.
// The voxel model is projected in 3D once at load (24 yaw angles, lit from the
// top-left) and cached to offscreen canvases, so each frame is just a sprite
// blit plus a few pixel particles. That keeps it smooth on phones and Chromebooks.
(function () {
  const reduced = () =>
    document.body.classList.contains("reduce-motion") ||
    (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---------- voxel models ----------
  // Looks Glint can unlock (see profile.js). Colours plus an optional hat.
  const LOOKS = {
    classic: {},
    mint: { body: "#36c9a0", bodyD: "#239e7c", belly: "#9ff0d6" },
    sunset: { body: "#ff8a4c", bodyD: "#e0653a", belly: "#ffc39a", gem: "#ffd85e" },
    party: { hat: "party" },
    bubblegum: { body: "#ff7ac8", bodyD: "#e057a8", belly: "#ffc2e6", gem: "#7ff6ff" },
    miner: { body: "#6f8aa8", bodyD: "#56708c", belly: "#a9c0d8", hat: "miner" },
    midnight: { body: "#2c2a4a", bodyD: "#1f1d38", belly: "#4a4675", visor: "#05040f", eye: "#ff5df0", gem: "#7ff6ff" },
    tophat: { hat: "tophat" },
    gold: { body: "#f2c14e", bodyD: "#cf9a2a", belly: "#ffe7a3", tank: "#fff1c4", gem: "#ff6ad5" },
    crown: { body: "#8a5cff", bodyD: "#6c43d6", belly: "#c4adff", hat: "crown" },
    wizard: { body: "#3e57c9", bodyD: "#2f43a3", belly: "#8fa2f2", hat: "wizard" },
    halo: { body: "#f4f1ff", bodyD: "#cfc8ee", belly: "#ffffff", visor: "#2a2060", hat: "halo" },
    prism: { prism: true, belly: "#ffffff", hat: "crown" },
  };
  let lookId = "classic";

  function buildGlint(look) {
    look = look || {};
    const vox = new Map();
    const PRISM = ["#ff5d7a", "#ff9f43", "#ffd85e", "#3ee0a4", "#3f8cff", "#a970ff"];
    const put = (x, y, z, c) => vox.set(`${x},${y},${z}`, { x, y, z, c });
    const BODY = look.body || "#5b7cff", BODY_D = look.bodyD || "#4a5fd6", BELLY = look.belly || "#8fb0ff", VISOR = look.visor || "#1b1446";
    const bodyAt = (y) => (look.prism ? PRISM[Math.max(0, Math.min(5, Math.floor((8 - y) / 1.5)))] : y <= 2 ? BODY_D : BODY);
    // round body
    for (let x = -4; x <= 4; x++)
      for (let y = 0; y <= 8; y++)
        for (let z = -4; z <= 4; z++) {
          const d = (x / 3.7) ** 2 + ((y - 4) / 3.9) ** 2 + (z / 3.3) ** 2;
          if (d <= 1) put(x, y, z, bodyAt(y));
        }
    // belly patch and visor on the front surface
    const frontZ = (x, y) => { for (let z = 4; z >= -4; z--) if (vox.has(`${x},${y},${z}`)) return z; return null; };
    for (let x = -2; x <= 2; x++) for (let y = 1; y <= 2; y++) { const z = frontZ(x, y); if (z !== null) put(x, y, z, BELLY); }
    for (let x = -3; x <= 3; x++) for (let y = 4; y <= 6; y++) {
      if (Math.abs(x) === 3 && y !== 5) continue;
      const z = frontZ(x, y); if (z !== null) put(x, y, z, VISOR);
    }
    // eyes (glowing) sit one voxel proud of the visor
    const EYE = look.eye || "#7ff6ff";
    for (const ex of [-2, -1, 1, 2]) { const z = frontZ(ex, 5); put(ex, 5, z + 1, Math.abs(ex) === 1 ? "#ffffff" : EYE); }
    for (const ex of [-2, 2]) { const z = frontZ(ex, 6); put(ex, 6, z + 1, look.eye ? "#ffffff" : "#c8fbff"); }
    // antenna + gem (hats replace the antenna)
    const GEM = look.gem || "#ff6ad5";
    if (!look.hat || look.hat === "halo") {
      put(0, 9, 0, "#bdb6dd"); put(0, 10, 0, "#bdb6dd");
      put(0, 11, 0, GEM); put(0, 12, 0, "#ffffff"); put(1, 11, 0, GEM); put(-1, 11, 0, GEM);
      put(0, 11, 1, GEM); put(0, 11, -1, GEM);
    }
    const hat = look.hat;
    if (hat === "party") {
      const C = ["#ff5d7a", "#ffd85e", "#3ee0a4"];
      for (let y = 8; y <= 13; y++) { const r = Math.max(0, Math.round((13 - y) * 0.5)); for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (x * x + z * z <= r * r + 0.5) put(x, y, z, C[y % 3]); }
      put(0, 14, 0, "#ffffff");
    } else if (hat === "miner") {
      for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (x * x + z * z <= 10) { put(x, 8, z, "#ffd23f"); if (x * x + z * z <= 6) put(x, 9, z, "#ffd23f"); }
      for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (x * x + z * z <= 17 && x * x + z * z > 10) put(x, 8, z, "#e0b21f");
      put(0, 8, 4, "#ffffff"); put(0, 9, 3, "#fff6b0");
    } else if (hat === "tophat") {
      for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (x * x + z * z <= 16) put(x, 8, z, "#1d1a2e");
      for (let y = 9; y <= 13; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (x * x + z * z <= 5) put(x, y, z, y === 9 ? "#ff5d7a" : "#25213a");
    } else if (hat === "crown") {
      for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) { const d = x * x + z * z; if (d <= 10 && d >= 5) { put(x, 8, z, "#ffd23f"); put(x, 9, z, "#ffd23f"); if ((x + z) % 2 === 0) put(x, 10, z, "#ffe88a"); } }
      put(0, 9, 3, "#ff5d7a"); put(3, 9, 0, "#3f8cff"); put(-3, 9, 0, "#3ee0a4"); put(0, 9, -3, "#a970ff");
    } else if (hat === "wizard") {
      for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (x * x + z * z <= 22) put(x, 8, z, "#3b2a8a");
      for (let y = 9; y <= 16; y++) { const r = Math.max(0, Math.round((16 - y) * 0.42)); const dx = y > 13 ? 1 : 0; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (x * x + z * z <= r * r + 0.5) put(x + dx, y, z, (y === 11 && (x + z) % 2) ? "#ffd85e" : "#4b37a8"); }
    } else if (hat === "halo") {
      for (let a = 0; a < 16; a++) { const x = Math.round(Math.cos((a / 16) * Math.PI * 2) * 3); const z = Math.round(Math.sin((a / 16) * Math.PI * 2) * 3); put(x, 13, z, "#ffe88a"); }
    }
    // arms
    for (const s of [-1, 1]) { put(4 * s, 3, 0, BODY_D); put(4 * s, 2, 1, BODY_D); put(5 * s, 2, 1, "#ffd85e"); }
    // feet
    for (const s of [-1, 1]) { put(2 * s, -1, 1, "#2e2a55"); put(2 * s, -1, 0, "#2e2a55"); }
    // jetpack: two tanks on the back
    for (const s of [-1, 1]) {
      for (let y = 1; y <= 6; y++) for (const xx of [1, 2]) for (const zz of [-4, -5]) put(xx * s, y, zz, y === 6 ? "#ff5d7a" : look.tank || "#d8d2f2");
      for (const xx of [1, 2]) for (const zz of [-4, -5]) put(xx * s, 0, zz, "#3a3550");
    }
    return { voxels: [...vox.values()], nozzles: [[-1.5, -0.6, -4.5], [1.5, -0.6, -4.5]], center: [0, 5, 0] };
  }

  function buildGem(color, light) {
    const vox = [];
    const rows = [[0, 1], [1, 2], [2, 3], [3, 2], [4, 1], [5, 0]];
    for (const [y, r] of rows)
      for (let x = -r; x <= r; x++)
        for (let z = -r; z <= r; z++)
          if (Math.abs(x) + Math.abs(z) <= r) vox.push({ x, y, z, c: (x + z + y) % 2 ? color : light });
    return { voxels: vox, nozzles: [], center: [0, 2.5, 0] };
  }

  // ---------- 3D bake ----------
  const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const LIGHT = (() => { const v = [-0.45, 0.75, 0.55]; const m = Math.hypot(...v); return v.map((a) => a / m); })();

  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.max(0, Math.min(255, Math.round(c * k)));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }

  function bake(model, unit, frames, pitchDeg) {
    const key = new Set(model.voxels.map((v) => `${v.x},${v.y},${v.z}`));
    const pitch = (pitchDeg * Math.PI) / 180;
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const [cx, cy, cz] = model.center;
    let ext = 0;
    for (const v of model.voxels) ext = Math.max(ext, Math.hypot(v.x - cx, v.y - cy, v.z - cz));
    const size = Math.ceil((ext + 2) * 2 * unit);
    const out = [];
    for (let f = 0; f < frames; f++) {
      const yaw = (f / frames) * Math.PI * 2;
      const cyw = Math.cos(yaw), syw = Math.sin(yaw);
      const xf = (x, y, z) => {
        x -= cx; y -= cy; z -= cz;
        const rx = x * cyw + z * syw, rz = -x * syw + z * cyw;
        const ry = y * cp - rz * sp, rz2 = y * sp + rz * cp;
        return [rx, ry, rz2];
      };
      const proj = (p) => [size / 2 + p[0] * unit, size / 2 - p[1] * unit];
      const faces = [];
      for (const v of model.voxels) {
        for (const d of DIRS) {
          if (key.has(`${v.x + d[0]},${v.y + d[1]},${v.z + d[2]}`)) continue;
          const n = xf(d[0] + cx, d[1] + cy, d[2] + cz); // rotate the normal (offset cancels the center shift)
          if (n[2] <= 0.02) continue;
          // four corners of this face
          const a = d.findIndex((q) => q !== 0);
          const axes = [0, 1, 2].filter((i) => i !== a);
          const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => {
            const p = [v.x, v.y, v.z];
            p[a] += d[a] * 0.5; p[axes[0]] += s * 0.5; p[axes[1]] += t * 0.5;
            return xf(p[0], p[1], p[2]);
          });
          const depth = pts.reduce((s, p) => s + p[2], 0) / 4;
          const lit = 0.5 + 0.62 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
          faces.push({ pts: pts.map(proj), depth, fill: shade(v.c, lit), glow: v.c === "#7ff6ff" || v.c === "#ffffff" });
        }
      }
      faces.sort((p, q) => p.depth - q.depth);
      const cv = document.createElement("canvas");
      cv.width = cv.height = size;
      const g = cv.getContext("2d");
      for (const fc of faces) {
        g.beginPath();
        g.moveTo(fc.pts[0][0], fc.pts[0][1]);
        for (let i = 1; i < 4; i++) g.lineTo(fc.pts[i][0], fc.pts[i][1]);
        g.closePath();
        g.fillStyle = fc.fill;
        g.fill();
        g.strokeStyle = fc.fill; // seal hairline gaps between faces
        g.lineWidth = 0.8;
        g.stroke();
      }
      const noz = model.nozzles.map((p) => { const r = xf(p[0], p[1], p[2]); return { x: r[0] * unit, y: -r[1] * unit, z: r[2] }; });
      out.push({ canvas: cv, nozzles: noz });
    }
    return { frames: out, size };
  }

  let cache = null;
  function assets(dpr) {
    if (cache && cache.dpr === dpr && cache.look === lookId) return cache;
    const u = 5.2 * dpr;
    const keep = cache && cache.dpr === dpr ? cache.gems : null;
    cache = {
      dpr,
      look: lookId,
      glint: bake(buildGlint(LOOKS[lookId]), u, 32, 18),
      gems: keep || [
        bake(buildGem("#3f8cff", "#8cc0ff"), 3.2 * dpr, 16, 22),
        bake(buildGem("#3ee0a4", "#a6ffd9"), 3.2 * dpr, 16, 22),
        bake(buildGem("#ff6ad5", "#ffc2ef"), 3.2 * dpr, 16, 22),
        bake(buildGem("#ffd85e", "#fff1b8"), 3.2 * dpr, 16, 22),
      ],
    };
    return cache;
  }

  // ---------- live instances ----------
  const FLAME = ["#ffffff", "#fff3a1", "#ffd85e", "#ff9f43", "#ff5d7a", "#7a6a9a"];

  function mount(canvas, opts = {}) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let A = assets(dpr);
    const ctx = canvas.getContext("2d");
    const scale = opts.scale || 1;
    let W = 0, H = 0;
    function resize() {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.imageSmoothingEnabled = false;
    }
    resize();
    window.addEventListener("resize", resize);

    const s = {
      alt: 0, vy: 0, yaw: 0.35, yawV: 0, spin: 0, thrust: 0.5, tilt: 0,
      sput: 0, mood: "idle", t0: performance.now(),
      parts: [],
      px: 0, py: 0, tpx: 0, tpy: 0,
      gx: 0, tgx: 0, gyo: 0, tgy: 0, bubble: null, taps: [], caught: 0, rings: [],
    };
    const SAYS = ["Wheee!", "Dig deep!", "Again!", "Boing!", "Rare stuff!", "Zoom!", "Hehe!", "Shiny!"];
    const gems = (opts.gems ? [
      { x: 0.12, y: 0.30, d: 0.5, k: 0, ph: 0 }, { x: 0.86, y: 0.22, d: 0.8, k: 2, ph: 1.7 },
      { x: 0.20, y: 0.80, d: 1.0, k: 1, ph: 3.1 }, { x: 0.80, y: 0.76, d: 0.6, k: 3, ph: 4.4 },
      { x: 0.04, y: 0.58, d: 0.35, k: 2, ph: 2.2 }, { x: 0.96, y: 0.52, d: 0.4, k: 0, ph: 5.3 },
    ] : []);

    function onMove(e) {
      const r = canvas.getBoundingClientRect();
      const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      const y = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
      s.tpx = Math.max(-1, Math.min(1, (x / Math.max(1, r.width)) * 2 - 1));
      s.tpy = Math.max(-1, Math.min(1, (y / Math.max(1, r.height)) * 2 - 1));
    }
    if (opts.parallax) window.addEventListener("pointermove", onMove, { passive: true });

    // Play mode (home screen): Glint follows the pointer, flips when tapped,
    // and zooms over to catch the floating gems.
    let lastCx = 0, lastCy = 0, lastSz = 0;
    function say(t) { s.bubble = { text: t, life: 0, max: 80 }; }
    function ring(x, y, c) { s.rings.push({ x, y, r: 4, life: 0, max: 26, c }); }
    function onFollow(e) {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      s.tgx = Math.max(-W * 0.36, Math.min(W * 0.36, (x - W / 2) * 0.7));
      s.tgy = Math.max(-H * 0.2, Math.min(H * 0.12, (y - H * (opts.anchor || 0.52)) * 0.4));
    }
    function onTap(e) {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const now = performance.now();
      if (Math.hypot(x - lastCx, y - lastCy) < Math.max(40, lastSz * 0.45)) {
        s.taps = s.taps.filter((t) => now - t < 1600); s.taps.push(now);
        ring(x, y, "#fff3a1");
        if (s.taps.length >= 5) { s.taps = []; api.celebrate(); say("Woo-hoo!!"); }
        else { api.boost(1 + Math.floor(Math.random() * 3)); if (Math.random() < 0.5) s.spin += Math.PI * 2; say(SAYS[Math.floor(Math.random() * SAYS.length)]); }
        if (window.FX && FX.sound && FX.sound.tick) try { FX.sound.tick(); } catch (_) {}
        return;
      }
      for (const gm of gems) {
        if (gm.gone) continue;
        if (Math.hypot(x - gm.sx, y - gm.sy) < Math.max(22, gm.ssz * 0.6)) {
          gm.gone = now + 4000 + Math.random() * 3000;
          s.caught += 1;
          s.tgx = Math.max(-W * 0.36, Math.min(W * 0.36, x - W / 2));
          s.tgy = Math.max(-H * 0.2, Math.min(H * 0.12, (y - H * (opts.anchor || 0.52)) * 0.6));
          ring(x, y, ["#d5dbea", "#ffb63d", "#b27bff", "#3f8cff"][gm.k] || "#fff");
          for (let i = 0; i < 16; i++) s.parts.push({ x: x - lastCx, y: y - lastCy, front: true, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, life: 0, max: 24 + Math.random() * 14, sz: 3 * scale, gem: ["#ffffff", "#fff3a1", "#b27bff", "#3f8cff", "#21d79b"][i % 5] });
          api.hop(2);
          say(s.caught === 1 ? "A gem!" : s.caught % 5 === 0 ? s.caught + " gems!" : "Got it!");
          if (window.FX && FX.sound && FX.sound.correct) try { FX.sound.correct(Math.min(5, gm.k + 1)); } catch (_) {}
          return;
        }
      }
      s.tgx = Math.max(-W * 0.36, Math.min(W * 0.36, x - W / 2));
      ring(x, y, "#8fd3ff");
      api.hop(1);
    }
    if (opts.play) {
      window.addEventListener("pointermove", onFollow, { passive: true });
      canvas.addEventListener("pointerdown", onTap);
      canvas.style.cursor = "pointer";
    }

    function emit(n, power) {
      if (reduced()) n = Math.ceil(n / 3);
      const fr = A.glint.frames[frameIndex()];
      for (const nz of fr.nozzles) {
        for (let i = 0; i < n; i++) {
          s.parts.push({
            x: nz.x * scale, y: nz.y * scale, front: nz.z > 0,
            vx: (Math.random() - 0.5) * 0.6, vy: 1.6 + Math.random() * 1.6 * power,
            life: 0, max: 18 + Math.random() * 16 * power, sz: (2 + Math.random() * 2.5) * scale, smoke: s.sput > 0,
          });
        }
      }
    }
    function frameIndex() {
      const n = A.glint.frames.length;
      let a = (s.yaw / (Math.PI * 2)) % 1; if (a < 0) a += 1;
      return Math.round(a * n) % n;
    }

    let raf = 0, last = performance.now(), alive = true;
    function frame(now) {
      A = assets(dpr);
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (!canvas.offsetParent) { last = now; return; } // hidden screen: skip work
      if (canvas.getBoundingClientRect().width !== W) resize();
      const dt = Math.min(2.5, (now - last) / 16.67);
      last = now;
      const t = (now - s.t0) / 1000;
      const calm = reduced();

      // physics: springs back to hover, gravity when sputtering
      const hover = calm ? 0 : Math.sin(t * 2.1) * 5 * scale;
      if (s.sput > 0) { s.vy += 0.55 * dt; s.sput -= dt; }
      else s.vy += ((hover - s.alt) * 0.06 - s.vy * 0.16) * dt;
      s.alt += s.vy * dt;
      const floor = H * 0.18;
      if (s.alt > floor) { s.alt = floor; s.vy *= -0.35; }
      s.thrust += ((s.sput > 0 ? 0.08 : 0.5 + Math.max(0, -s.vy) * 0.25) - s.thrust) * 0.15 * dt;

      // yaw: gentle idle sway, plus spins
      if (s.spin > 0) { const step = Math.min(s.spin, 0.32 * dt); s.yaw += step; s.spin -= step; }
      else if (!calm) {
        const target = 0.32 * Math.sin(t * 0.7) + s.px * 0.5;
        let diff = target - (((s.yaw + Math.PI) % (Math.PI * 2)) - Math.PI);
        s.yaw += diff * 0.05 * dt;
      }
      s.tilt += ((-s.vy * 0.02 + s.px * 0.08) - s.tilt) * 0.1 * dt;
      s.px += (s.tpx - s.px) * 0.05 * dt;
      s.py += (s.tpy - s.py) * 0.05 * dt;

      // particles
      if (Math.random() < 0.9 * dt) emit(1, s.thrust);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // parallax gems behind
      for (const gm of gems) {
        if (gm.gone) { if (now < gm.gone) continue; gm.gone = 0; gm.pop = 1; }
        const b = A.gems[gm.k];
        const n = b.frames.length, fi = ((Math.floor((t * 0.35 + gm.ph) * n) % n) + n) % n;
        const sz = (b.size / dpr) * (0.45 + gm.d * 0.55) * scale;
        const gx = gm.x * W - s.px * 22 * gm.d - sz / 2;
        const gy = gm.y * H - s.py * 14 * gm.d + Math.sin(t * 1.3 + gm.ph) * 6 * gm.d - sz / 2;
        gm.sx = gx + sz / 2; gm.sy = gy + sz / 2; gm.ssz = sz;
        const pop = gm.pop ? (gm.pop = Math.max(0, gm.pop - 0.04 * dt), 1 - gm.pop) : 1;
        ctx.globalAlpha = (0.45 + gm.d * 0.5) * pop;
        ctx.drawImage(b.frames[fi].canvas, gx + sz * (1 - pop) / 2, gy + sz * (1 - pop) / 2, sz * pop, sz * pop);
      }
      ctx.globalAlpha = 1;

      s.gx += (s.tgx - s.gx) * 0.06 * dt;
      s.gyo += (s.tgy - s.gyo) * 0.05 * dt;
      if (opts.play) s.tilt += ((s.tgx - s.gx) * 0.0012 - 0) * dt * 0.5;
      const cx = W / 2 + s.px * 8 + s.gx, cy = H * (opts.anchor || 0.52) + s.alt + s.py * 5 + s.gyo;
      lastCx = cx; lastCy = cy; lastSz = (A.glint.size / dpr) * scale;
      const fr = A.glint.frames[frameIndex()];
      const drawParts = (front) => {
        for (const p of s.parts) {
          if (p.front !== front) continue;
          const k = p.life / p.max;
          const col = p.gem ? p.gem : p.smoke ? "#6f6690" : FLAME[Math.min(FLAME.length - 1, Math.floor(k * FLAME.length))];
          const sz = Math.max(1, Math.round(p.sz * (1 - k * 0.6)));
          ctx.globalAlpha = 1 - k * 0.85;
          ctx.fillStyle = col;
          ctx.fillRect(Math.round(cx + p.x - sz / 2), Math.round(cy + p.y - sz / 2), sz, sz);
        }
        ctx.globalAlpha = 1;
      };
      for (const p of s.parts) { p.x += p.vx * dt; p.y += p.vy * dt * (1 + s.thrust); p.y += -s.vy * 0.3 * dt; p.life += dt; }
      s.parts = s.parts.filter((p) => p.life < p.max);

      // soft shadow far below
      if (opts.shadow !== false) {
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      const sh = Math.max(0.3, 1 - (H * 0.18 - s.alt) / (H * 0.9));
      ctx.beginPath();
      ctx.ellipse(cx, H - 8, 26 * scale * sh, 5 * scale * sh, 0, 0, Math.PI * 2);
      ctx.fill();
      }

      drawParts(false);
      const sz = (A.glint.size / dpr) * scale;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(s.tilt);
      ctx.drawImage(fr.canvas, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
      drawParts(true);

      // tap rings and the speech bubble
      for (const rg of s.rings) {
        rg.life += dt; rg.r += 2.2 * dt;
        ctx.globalAlpha = Math.max(0, 1 - rg.life / rg.max);
        ctx.strokeStyle = rg.c; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      s.rings = s.rings.filter((rg) => rg.life < rg.max);
      if (s.bubble) {
        const bb = s.bubble; bb.life += dt;
        if (bb.life > bb.max) s.bubble = null;
        else {
          const a = Math.min(1, bb.life / 6, (bb.max - bb.life) / 10);
          ctx.globalAlpha = a;
          ctx.font = `bold ${Math.round(Math.min(19, 15 * Math.max(1, scale * 0.6)))}px system-ui, sans-serif`;
          const tw = ctx.measureText(bb.text).width + 18, th = 28;
          let bx = cx + sz * 0.32, by = cy - sz * 0.55 - th;
          if (bx + tw > W - 4) bx = cx - sz * 0.32 - tw;
          by = Math.max(4, by);
          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, tw, th, 12) : ctx.rect(bx, by, tw, th); ctx.fill();
          ctx.fillStyle = "#2a2140"; ctx.textBaseline = "middle";
          ctx.fillText(bb.text, bx + 9, by + th / 2 + 1);
          ctx.globalAlpha = 1;
        }
      }
      if (opts.play && s.caught) {
        ctx.font = "bold 13px system-ui, sans-serif"; ctx.textBaseline = "top";
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.fillText(`💎 ${s.caught}`, 8, 6);
      }
    }
    raf = requestAnimationFrame(frame);

    const api = {
      hop(i = 0) { if (reduced()) return; s.vy -= (2.2 + i * 0.5) * scale; emit(4, 1.4); },
      boost(level = 0) {
        s.sput = 0;
        s.vy -= (4 + level * 1.6) * scale;
        emit(10 + level * 4, 2);
        if (level >= 3) s.spin += Math.PI * 2;
      },
      fall() { s.sput = 40; s.vy = Math.max(s.vy, 1) * 1; s.spin += Math.PI; emit(6, 0.5); },
      celebrate() { s.vy -= 7 * scale; s.spin += Math.PI * 4; emit(24, 2.2); },
      destroy() { alive = false; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointermove", onFollow); },
    };
    return api;
  }

  // ---------- big spinning result gem (one per tier, baked on first use) ----------
  const TIER = [["#d5dbea", "#ffffff"], ["#ffb63d", "#ffe2a3"], ["#b27bff", "#e2ccff"], ["#3f8cff", "#a9cdff"], ["#21d79b", "#a8f7dc"], null];
  const RAINBOW = ["#ff6ad5", "#ffd85e", "#3ee0a4", "#3f8cff", "#b27bff", "#ff8a5c"];
  function buildBigGem(tier) {
    const vox = [];
    // pointed pavilion below, a short crown with a flat table on top
    const rows = [[0, 0], [1, 1], [2, 1], [3, 2], [4, 3], [5, 4], [6, 4], [7, 3], [8, 2]];
    for (const [y, r] of rows)
      for (let x = -r; x <= r; x++)
        for (let z = -r; z <= r; z++) {
          if (Math.abs(x) + Math.abs(z) > r) continue;
          let c;
          const edge = Math.abs(x) + Math.abs(z) === r;
          if (tier === 5) c = RAINBOW[(y + (x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)) % RAINBOW.length];
          else { const [a, b] = TIER[Math.max(0, tier)]; c = y >= 7 || (edge && (x === 0 || z === 0)) ? b : a; }
          if (tier < 0) c = (x + y + z) % 2 ? "#5a5480" : "#47426a";
          vox.push({ x, y, z, c });
        }
    return { voxels: vox, nozzles: [], center: [0, 4.5, 0] };
  }
  const bigCache = {};
  function bigGem(canvas, tier) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const k = tier + ":" + dpr;
    if (!bigCache[k]) bigCache[k] = bake(buildBigGem(tier), 9 * dpr, 28, 14);
    const B = bigCache[k];
    const ctx = canvas.getContext("2d");
    const r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    ctx.imageSmoothingEnabled = false;
    const t0 = performance.now();
    function f(now) {
      if (!canvas.isConnected) return;
      requestAnimationFrame(f);
      const t = Math.max(0, (now - t0) / 1000);
      // whip-spin on arrival, then a slow showcase rotation
      const ang = reduced() ? 0.3 : (t < 0.7 ? (1 - Math.pow(1 - t / 0.7, 3)) * 2.6 : 2.6 + (t - 0.7) * 0.9) + 0.3;
      const n = B.frames.length;
      const fi = ((Math.round((ang / (Math.PI * 2)) * n) % n) + n) % n;
      const bob = reduced() ? 0 : Math.sin(t * 2) * 3;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const sz = Math.min(canvas.width, canvas.height);
      ctx.drawImage(B.frames[fi].canvas, (canvas.width - sz) / 2, (canvas.height - sz) / 2 + bob * dpr, sz, sz);
    }
    requestAnimationFrame(f);
  }

  // Small still portrait of a look, for the profile's wardrobe.
  function portrait(canvas, id) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const b = bake(buildGlint(LOOKS[id] || {}), 2.6 * dpr, 1, 18);
    const fr = b.frames[0];
    canvas.width = b.size; canvas.height = b.size;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(fr.canvas, 0, 0);
  }
  function setLook(id) { if (LOOKS[id] && id !== lookId) { lookId = id; } }
  // Glint in any look, baked once per look, for worlds with many players.
  const figures = {};
  function figure(id) {
    if (!LOOKS[id]) id = "classic";
    if (!figures[id]) { const dpr = Math.min(2, window.devicePixelRatio || 1); figures[id] = bake(buildGlint(LOOKS[id]), 3.4 * dpr, 16, 14); }
    return figures[id];
  }
  window.Mascot = { mount, bigGem, assets, setLook, portrait, figure, looks: Object.keys(LOOKS), look: () => lookId };
})();

})(window.PortalClock);
