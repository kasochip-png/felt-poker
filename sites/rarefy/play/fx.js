(function ({ setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance }) {
// Visual and sound effects for Rarefy: gem drawings, particle bursts,
// confetti, rolling score counters and small synthesized sounds.
(function () {
  const TIER_COLORS = [
    ["#f4f6fb", "#c3cadb", "#8f98ad"], // quartz
    ["#ffe08a", "#ffb63d", "#c97a06"], // topaz
    ["#e2c9ff", "#b27bff", "#6d38d1"], // amethyst
    ["#a9cdff", "#3f8cff", "#1b4fb8"], // sapphire
    ["#a6ffdf", "#21d79b", "#0b8a5f"], // emerald
    ["#ffd1f3", "#ff6ad5", "#7b5cff"], // prism
  ];
  // Rarer gems get more facets and a bigger cut.
  const SHAPES = ["hex", "cushion", "emerald", "round", "marquise", "star"];
  let uid = 0;

  function gemSVG(tier, cls = "gem") {
    const id = `g${++uid}`;
    if (tier < 0) {
      return `<svg class="${cls}" viewBox="0 0 100 100"><path d="M50 12 L84 40 L50 90 L16 40 Z" fill="#3a335c" stroke="#5c5491" stroke-width="2"/><path d="M50 12 L62 40 L50 90 L38 40 Z" fill="#463e70"/><path d="M33 30 L67 62 M67 30 L33 62" stroke="#ff5d7a" stroke-width="6" stroke-linecap="round" opacity=".85"/></svg>`;
    }
    const [hi, mid, lo] = TIER_COLORS[tier];
    const prismAnim = tier === 5
      ? `<animateTransform attributeName="gradientTransform" type="rotate" from="0 .5 .5" to="360 .5 .5" dur="4s" repeatCount="indefinite"/>`
      : "";
    const fill = tier === 5
      ? `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6ad5"/><stop offset=".25" stop-color="#ffd85e"/><stop offset=".5" stop-color="#3ee0a4"/><stop offset=".75" stop-color="#3f8cff"/><stop offset="1" stop-color="#b27bff"/>${prismAnim}</linearGradient>`
      : `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></linearGradient>`;
    const shape = SHAPES[tier];
    let body = "";
    if (shape === "hex") {
      body = `<path d="M50 14 L80 31 L80 69 L50 86 L20 69 L20 31 Z" fill="url(#${id})" stroke="${lo}" stroke-width="2"/>
        <path d="M50 14 L50 50 L80 31 M50 50 L20 31 M50 50 L50 86" stroke="#fff" stroke-opacity=".35" stroke-width="1.5" fill="none"/>
        <path d="M50 14 L80 31 L50 50 L20 31 Z" fill="#fff" opacity=".25"/>`;
    } else if (shape === "cushion") {
      body = `<rect x="18" y="18" width="64" height="64" rx="18" fill="url(#${id})" stroke="${lo}" stroke-width="2"/>
        <rect x="32" y="32" width="36" height="36" rx="8" fill="#fff" opacity=".22"/>
        <path d="M18 36 L32 32 L36 18 M82 36 L68 32 L64 18 M18 64 L32 68 L36 82 M82 64 L68 68 L64 82" stroke="#fff" stroke-opacity=".4" stroke-width="1.5" fill="none"/>`;
    } else if (shape === "emerald") {
      body = `<path d="M34 10 L66 10 L84 28 L84 72 L66 90 L34 90 L16 72 L16 28 Z" fill="url(#${id})" stroke="${lo}" stroke-width="2"/>
        <path d="M40 24 L60 24 L70 34 L70 66 L60 76 L40 76 L30 66 L30 34 Z" fill="#fff" opacity=".2"/>
        <path d="M34 10 L40 24 M66 10 L60 24 M84 28 L70 34 M84 72 L70 66 M66 90 L60 76 M34 90 L40 76 M16 72 L30 66 M16 28 L30 34" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>`;
    } else if (shape === "round") {
      body = `<path d="M30 16 L70 16 L90 38 L50 92 L10 38 Z" fill="url(#${id})" stroke="${lo}" stroke-width="2"/>
        <path d="M10 38 L90 38 M30 16 L40 38 L50 16 L60 38 L70 16 M40 38 L50 92 L60 38 M10 38 L50 92 L90 38" stroke="#fff" stroke-opacity=".4" stroke-width="1.4" fill="none"/>
        <path d="M30 16 L70 16 L60 38 L40 38 Z" fill="#fff" opacity=".28"/>`;
    } else if (shape === "marquise") {
      body = `<path d="M50 6 C78 28 78 72 50 94 C22 72 22 28 50 6 Z" fill="url(#${id})" stroke="${lo}" stroke-width="2"/>
        <path d="M50 6 L50 94 M50 6 C40 30 40 70 50 94 M50 6 C60 30 60 70 50 94 M28 50 L72 50" stroke="#fff" stroke-opacity=".42" stroke-width="1.4" fill="none"/>
        <path d="M50 6 C62 24 66 38 66 50 L34 50 C34 38 38 24 50 6 Z" fill="#fff" opacity=".22"/>`;
    } else {
      body = `<path d="M50 4 L61 34 L94 36 L68 56 L78 90 L50 70 L22 90 L32 56 L6 36 L39 34 Z" fill="url(#${id})" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
        <path d="M50 4 L50 70 M6 36 L68 56 M94 36 L32 56 M22 90 L61 34 M78 90 L39 34" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>
        <circle cx="50" cy="48" r="10" fill="#fff" opacity=".55"/>`;
    }
    const sparkle = tier >= 3
      ? `<g class="sparkle"><path d="M78 14 L80 20 L86 22 L80 24 L78 30 L76 24 L70 22 L76 20 Z" fill="#fff"><animate attributeName="opacity" values="0;1;0" dur="1.8s" repeatCount="indefinite"/></path></g>`
      : "";
    return `<svg class="${cls}" viewBox="0 0 100 100"><defs>${fill}</defs>${body}${sparkle}</svg>`;
  }

  function tierColor(tier) {
    return tier < 0 ? "#6b6496" : TIER_COLORS[tier][1];
  }

  // ---------- particles ----------
  const canvas = document.getElementById("fx");
  const ctx = canvas.getContext("2d");
  let parts = [];
  let raf = null;
  let dpr = 1;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  }
  addEventListener("resize", resize);
  resize();

  function reduced() {
    return document.body.classList.contains("reduce-motion");
  }

  function loop() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const now = performance.now();
    parts = parts.filter((p) => now - p.born < p.life);
    for (const p of parts) {
      if (now < p.born) continue;
      const t = (now - p.born) / p.life;
      p.vy += p.g;
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t * t);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.kind === "spark") {
        const s = p.size * (1 - t * 0.6);
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.3, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.3, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === "confetti") {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else if (p.kind === "ring") {
        ctx.globalAlpha = Math.max(0, 0.8 * (1 - t));
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4 * (1 - t) + 1;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(0.5, p.size + t * p.grow), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const px = Math.max(1, Math.round(p.size * 1.6 * (1 - t * 0.5)));
        ctx.fillRect(-px / 2, -px / 2, px, px); // chunky pixel sparks
      }
      ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(loop);
    else {
      raf = null;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
  }
  function kick() {
    if (!raf) raf = requestAnimationFrame(loop);
  }

  function burst(x, y, tier, strength = 1) {
    if (reduced()) return;
    const colors = tier === 5
      ? ["#ff6ad5", "#ffd85e", "#3ee0a4", "#3f8cff", "#b27bff", "#fff"]
      : [...(TIER_COLORS[Math.max(0, tier)] || TIER_COLORS[0]), "#fff"];
    const count = Math.round((14 + Math.max(0, tier) * 10) * strength);
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (2 + Math.random() * 6) * (0.7 + tier * 0.12);
      parts.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, g: 0.12, drag: 0.97,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
        size: 4 + Math.random() * 7, color: colors[i % colors.length],
        kind: i % 3 === 0 ? "dot" : "spark", born: now, life: 700 + Math.random() * 700,
      });
    }
    parts.push({ x, y, vx: 0, vy: 0, g: 0, drag: 1, rot: 0, vr: 0, size: 30, grow: 90 + tier * 25, color: colors[1], kind: "ring", born: now, life: 650 });
    if (tier >= 4) parts.push({ x, y, vx: 0, vy: 0, g: 0, drag: 1, rot: 0, vr: 0, size: 20, grow: 160, color: colors[0], kind: "ring", born: now + 120, life: 800 });
    kick();
  }

  function confetti(amount = 140) {
    if (reduced()) return;
    const colors = ["#ff6ad5", "#ffd85e", "#3ee0a4", "#3f8cff", "#b27bff", "#ffffff"];
    const now = performance.now();
    for (let i = 0; i < amount; i++) {
      const fromLeft = i % 2 === 0;
      parts.push({
        x: fromLeft ? -10 : innerWidth + 10,
        y: innerHeight * (0.55 + Math.random() * 0.3),
        vx: (fromLeft ? 1 : -1) * (5 + Math.random() * 9),
        vy: -(9 + Math.random() * 10),
        g: 0.28, drag: 0.985, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.5,
        size: 8 + Math.random() * 8, color: colors[i % colors.length], kind: "confetti",
        born: now + Math.random() * 250, life: 2200 + Math.random() * 1200,
      });
    }
    kick();
  }

  function burstAt(el, tier, strength) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, tier, strength);
  }

  // ---------- rolling numbers ----------
  function rollNumber(el, to, opts) {
    if (!el) return;
    if (typeof opts === "number") opts = { duration: opts };
    opts = opts || {};
    const duration = opts.duration || 900;
    const prefix = opts.prefix || "";
    const from = opts.prefix ? 0 : Number(el.dataset.value || 0);
    el.dataset.value = to;
    if (reduced() || from === to) {
      el.textContent = prefix + to.toLocaleString();
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - t, 3);
      el.textContent = prefix + Math.round(from + (to - from) * e).toLocaleString();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- sound ----------
  // Everything is synthesized here, nothing is loaded. Sounds run through one
  // master bus (volume, then a gentle compressor so stacked chimes never clip)
  // and the sparkly ones also get a small generated room echo.
  let actx = null, master = null, room = null;
  let muted = false;
  let volume = 0.8;
  try {
    muted = localStorage.getItem("rarefy.muted") === "1";
    const v = parseFloat(localStorage.getItem("rarefy.volume"));
    if (!isNaN(v)) volume = Math.max(0, Math.min(1, v));
  } catch (_) {}
  document.body.classList.toggle("muted", muted);

  function buildBus(a) {
    const comp = a.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 5;
    comp.attack.value = 0.004; comp.release.value = 0.2;
    master = a.createGain();
    master.gain.value = volume * volume; // ears hear volume roughly squared
    master.connect(comp).connect(a.destination);
    // A short decaying-noise impulse makes a soft, small-room echo.
    try {
      const len = Math.floor(a.sampleRate * 0.9);
      const ir = a.createBuffer(2, len, a.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      const conv = a.createConvolver();
      conv.buffer = ir;
      room = a.createGain();
      room.gain.value = 0.32;
      room.connect(conv).connect(master);
    } catch (_) { room = null; }
  }
  function ac() {
    if (muted || volume <= 0) return null;
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      actx = new C();
      buildBus(actx);
    }
    if (actx.state === "suspended" && !document.hidden) actx.resume();
    return actx;
  }
  // Quiet the game while the tab is in the background.
  document.addEventListener("visibilitychange", () => {
    if (!actx) return;
    if (document.hidden) actx.suspend(); else if (!muted) actx.resume();
  });
  function tone(freq, { at = 0, dur = 0.15, type = "sine", vol = 0.18, slide = 0, wet = 0 } = {}) {
    const a = ac();
    if (!a) return;
    const t0 = a.currentTime + at;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(master);
    if (wet && room) {
      const s = a.createGain();
      s.gain.value = wet;
      g.connect(s).connect(room);
    }
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }
  // Filtered noise: whooshes, taps and soft thuds.
  let noiseBuf = null;
  function noise({ at = 0, dur = 0.2, vol = 0.1, from = 800, to = 800, q = 1, type = "bandpass", wet = 0 } = {}) {
    const a = ac();
    if (!a) return;
    if (!noiseBuf) {
      noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t0 = a.currentTime + at;
    const src = a.createBufferSource();
    src.buffer = noiseBuf;
    const f = a.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t0);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.03, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f).connect(g).connect(master);
    if (wet && room) { const s = a.createGain(); s.gain.value = wet; g.connect(s).connect(room); }
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + dur + 0.02);
  }
  let lastKey = 0;
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  const sound = {
    correct(tier) {
      const notes = 2 + Math.max(0, tier);
      for (let i = 0; i < notes; i++) tone(SCALE[Math.min(SCALE.length - 1, i + Math.floor(tier / 2))], { at: i * 0.07, dur: 0.22, type: "triangle", vol: 0.16, wet: 0.25 + tier * 0.06 });
      if (tier >= 4) tone(2093, { at: notes * 0.07, dur: 0.5, type: "sine", vol: 0.08, wet: 0.6 });
      // Legendary gets a shimmering chord that hangs in the air.
      if (tier >= 5) [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, { at: notes * 0.07 + 0.08 + i * 0.03, dur: 1.1, type: "sine", vol: 0.05, wet: 0.9 }));
    },
    wrong() {
      tone(180, { dur: 0.18, type: "square", vol: 0.06, slide: -60 });
      noise({ dur: 0.12, vol: 0.05, from: 500, to: 200, q: 2 });
    },
    tick(urgent) {
      tone(urgent ? 1200 : 900, { dur: 0.04, type: "square", vol: 0.03 });
    },
    lifeLost() {
      tone(330, { dur: 0.18, type: "sawtooth", vol: 0.07, slide: -150 });
      tone(220, { at: 0.16, dur: 0.3, type: "sawtooth", vol: 0.07, slide: -120 });
    },
    step(i) {
      tone(SCALE[Math.min(SCALE.length - 1, i)] / 2, { dur: 0.07, type: "square", vol: 0.05 });
      tone(SCALE[Math.min(SCALE.length - 1, i)], { dur: 0.09, type: "triangle", vol: 0.08 });
    },
    slam(tier) {
      tone(90, { dur: 0.25, type: "sine", vol: 0.25, slide: -40 });
      noise({ dur: 0.18 + tier * 0.03, vol: 0.06 + tier * 0.012, from: 2400, to: 300, q: 0.7, type: "lowpass" });
      tone(160 + tier * 30, { dur: 0.12, type: "square", vol: 0.05, slide: -80 });
    },
    pop() {
      tone(660, { dur: 0.08, type: "triangle", vol: 0.08, slide: 300 });
    },
    feed() {
      tone(990, { dur: 0.06, type: "sine", vol: 0.06 });
    },
    win() {
      [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, { at: i * 0.11, dur: 0.25, type: "triangle", vol: 0.14, wet: 0.45 }));
    },
    drill(ms, tier = 2) {
      const n = Math.max(4, Math.round(ms / 55));
      const pitch = 60 + tier * 12;
      for (let i = 0; i < n; i++) tone(pitch + Math.random() * 40 + (i % 2) * 20, { at: i * 0.055, dur: 0.06, type: "sawtooth", vol: (0.03 + tier * 0.004) * (1 - i / (n * 1.4)) });
    },
    scoop() {
      tone(150, { dur: 0.09, type: "triangle", vol: 0.12, slide: -60 });
      tone(420, { at: 0.05, dur: 0.06, type: "square", vol: 0.025, slide: -200 });
    },
    pick() {
      tone(1700, { dur: 0.06, type: "square", vol: 0.045, slide: -700 });
      tone(240, { dur: 0.12, type: "sine", vol: 0.14, slide: -90 });
    },
    jet(ms) {
      const sec = ms / 1000;
      tone(90, { dur: sec * 0.25, type: "sawtooth", vol: 0.05, slide: 60 });
      tone(160, { at: sec * 0.18, dur: sec * 0.7, type: "sawtooth", vol: 0.06, slide: 900 });
      tone(320, { at: sec * 0.2, dur: sec * 0.6, type: "triangle", vol: 0.05, slide: 1400 });
    },
    find(k) {
      tone(880 + (k || 0) * 120, { dur: 0.07, type: "square", vol: 0.04 });
      tone(1320 + (k || 0) * 160, { at: 0.06, dur: 0.12, type: "triangle", vol: 0.08, wet: 0.4 });
    },
    layer() {
      tone(130, { dur: 0.6, type: "sine", vol: 0.18, slide: -30 });
      [392, 494, 587, 784].forEach((f, i) => tone(f, { at: 0.08 + i * 0.07, dur: 0.2, type: "triangle", vol: 0.08, wet: 0.4 }));
    },
    clank() {
      tone(1400, { dur: 0.05, type: "square", vol: 0.05, slide: -900 });
      tone(120, { at: 0.02, dur: 0.15, type: "sine", vol: 0.15, slide: -50 });
    },
    start() {
      [392, 523, 659].forEach((f, i) => tone(f, { at: i * 0.09, dur: 0.18, type: "triangle", vol: 0.12, wet: 0.3 }));
    },
    // A soft woody tick per keystroke, throttled and slightly varied.
    key() {
      const now = performance.now();
      if (now - lastKey < 45) return;
      lastKey = now;
      noise({ dur: 0.035, vol: 0.035, from: 2600 + Math.random() * 1400, to: 1800, q: 3 });
    },
    // Screen change: a quick airy swish.
    whoosh(back) {
      noise({ dur: 0.26, vol: 0.05, from: back ? 2600 : 500, to: back ? 500 : 2600, q: 1.4 });
    },
    // Button press: a tiny felt thump.
    tap() {
      tone(220, { dur: 0.05, type: "sine", vol: 0.07, slide: -80 });
      noise({ dur: 0.03, vol: 0.025, from: 1800, to: 1200, q: 2 });
    },
    // A run of rare answers in a row: climbs a step with every link.
    streak(n) {
      const base = SCALE[Math.min(SCALE.length - 1, Math.max(0, n - 2))];
      tone(base, { dur: 0.1, type: "square", vol: 0.04 });
      tone(base * 1.5, { at: 0.07, dur: 0.16, type: "triangle", vol: 0.09, wet: 0.5 });
      tone(base * 2, { at: 0.14, dur: 0.3, type: "sine", vol: 0.07, wet: 0.7 });
    },
    // Points landing in the score counter.
    coin() {
      tone(1568, { dur: 0.05, type: "square", vol: 0.03 });
      tone(2093, { at: 0.045, dur: 0.18, type: "triangle", vol: 0.06, wet: 0.5 });
    },
  };

  function setMuted(m) {
    muted = m;
    document.body.classList.toggle("muted", m);
    try { localStorage.setItem("rarefy.muted", m ? "1" : "0"); } catch (_) {}
    if (actx) { if (m) actx.suspend(); else if (!document.hidden) actx.resume(); }
  }
  function setVolume(v) {
    volume = Math.max(0, Math.min(1, v));
    try { localStorage.setItem("rarefy.volume", String(volume)); } catch (_) {}
    if (master && actx) master.gain.setTargetAtTime(volume * volume, actx.currentTime, 0.02);
  }

  // A "+N" that flies from one element into another (points into the score).
  function fly(fromEl, toEl, text, color, onLand) {
    if (!fromEl || !toEl) return;
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    if (reduced() || !a.width || !b.width) { if (onLand) onLand(); return; }
    const el = document.createElement("div");
    el.className = "fly-pts";
    el.textContent = text;
    el.style.color = color || "#fff";
    document.body.appendChild(el);
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
    const x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    const anim = el.animate([
      { transform: `translate(${x0}px, ${y0}px) translate(-50%, -50%) scale(.6)`, opacity: 0 },
      { transform: `translate(${x0}px, ${y0 - 40}px) translate(-50%, -50%) scale(1.25)`, opacity: 1, offset: 0.3 },
      { transform: `translate(${x1}px, ${y1}px) translate(-50%, -50%) scale(.55)`, opacity: 0.9 },
    ], { duration: 720, easing: "cubic-bezier(.5,0,.75,1)" });
    anim.onfinish = () => { el.remove(); if (onLand) onLand(); };
  }

  function heartSVG(lost) {
    return `<svg class="heart${lost ? " lost" : ""}" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>`;
  }

  function flash(color, strong) {
    const el = document.getElementById("flash");
    if (!el) return;
    el.style.setProperty("--flash", color);
    el.classList.remove("on", "strong");
    void el.offsetWidth;
    el.classList.add("on");
    if (strong) el.classList.add("strong");
  }
  function shake(el, big) {
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.remove("jolt", "jolt-big");
    void el.offsetWidth;
    el.classList.add(big ? "jolt-big" : "jolt");
  }
  // Climbs a 6-segment rarity meter up to `tier`, slowing near the top for suspense.
  function climb(meter, tier, onDone, onStep) {
    const segs = [...meter.children];
    segs.forEach((s) => s.className = "");
    meter.classList.add("active");
    let t = 0;
    for (let i = 0; i <= tier; i++) {
      t += 110 + i * 45;
      setTimeout(() => {
        segs[i].className = "lit t" + i;
        sound.step(i);
        if (onStep) onStep(i);
      }, t);
    }
    setTimeout(onDone, t + 260);
    return t + 260;
  }

  window.FX = { flash, shake, climb, gemSVG, tierColor, burst, burstAt, confetti, rollNumber, sound, setMuted, isMuted: () => muted, setVolume, getVolume: () => volume, fly, heartSVG };
})();

})(window.PortalClock);
