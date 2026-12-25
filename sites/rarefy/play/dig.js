(function ({ setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance }) {
// The dig: a pixel cross-section of the earth that Glint drills down through.
// Every point you score digs you one metre deeper, through topsoil,
// clay, stone, deep rock, crystal caverns, magma and finally the core. Whatever
// sits in the shaft on the way down (fossils, ores, gems) gets collected.
// Tiles and items are pre-rendered once, so a frame is a few hundred sprite
// blits, which keeps it smooth on phones and school Chromebooks.
(function () {
  const reduced = () =>
    document.body.classList.contains("reduce-motion") ||
    (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  const B = 12; // block size in CSS px
  const MPB = 5; // metres per block: one metre = one point, so a 500 m dig is 100 blocks
  // The machine Glint digs with, one per rarity tier: the rarer the answer,
  // the bigger the rig, and it plays before the rarity is revealed.
  const RIGS = ["Shovel", "Pickaxe", "Drill", "Power drill", "Mega excavator", "Jet excavator!"];
  const SHAFT = [-2, -1, 0, 1]; // block columns the shaft occupies (screen centre = x 0)

  // ---------- world ----------
  const LAYERS = [
    { key: "topsoil", name: "Topsoil", from: 0, base: "#7b4a2b", alt: "#6c4026", spk: "#93603a", items: ["worm", "bone", "coin"] },
    { key: "clay", name: "Clay beds", from: 30, base: "#b5653b", alt: "#a2582f", spk: "#cf8152", items: ["shell", "arrow", "shard"] },
    { key: "stone", name: "Stone", from: 100, base: "#716d7e", alt: "#625e6f", spk: "#8a869b", items: ["coal", "iron", "copper"] },
    { key: "deep", name: "Deep rock", from: 250, base: "#48425d", alt: "#3d3751", spk: "#5d5677", items: ["gold", "silver", "skull"] },
    { key: "caverns", name: "Crystal caverns", from: 500, base: "#2d2553", alt: "#261f48", spk: "#4d3e8a", items: ["amethyst", "sapphire", "emerald"] },
    { key: "magma", name: "Magma vents", from: 900, base: "#3d1e1d", alt: "#331717", spk: "#5c2822", items: ["ruby", "obsidian", "diamond"] },
    { key: "core", name: "The Core", from: 1500, base: "#6e3c13", alt: "#5e310d", spk: "#ffa14a", items: ["star", "heart"] },
  ];

  // 6x6 pixel sprites. Letters map to the palette, "." is transparent.
  const ITEMS = {
    worm: { name: "Wiggly worm", pal: { a: "#ff9ab8", b: "#d9607f" }, px: ["......", ".aab..", "a...a.", "a...ab", ".....b", "......"] },
    bone: { name: "Old bone", pal: { a: "#f4efe1", b: "#c9c1a8" }, px: ["ab....", "aab...", "..ab..", "...ab.", "...baa", "....ba"] },
    coin: { name: "Lost coin", pal: { a: "#ffd85e", b: "#c9962c", c: "#fff1b8" }, px: [".aaaa.", "acaaab", "acbbab", "aabbab", "aaaabb", ".bbbb."] },
    shell: { name: "Fossil shell", pal: { a: "#efe2c6", b: "#b9a47e" }, px: [".aaaa.", "abbbba", "abaaba", "abab.a", "abbb.a", ".aaaa."] },
    arrow: { name: "Arrowhead", pal: { a: "#6b6f86", b: "#9ea3bd" }, px: ["..b...", ".bab..", ".bab..", "baaab.", "baaab.", "..a..."] },
    shard: { name: "Pottery shard", pal: { a: "#d8743f", b: "#8f3f1c", c: "#f2c49b" }, px: ["aaa...", "accaa.", "abbba.", "aaaaa.", ".aaa..", "......"] },
    coal: { name: "Coal", pal: { a: "#1f1b26", b: "#3b3547" }, px: [".a..a.", "aab.aa", ".a.ab.", "ab..a.", ".aa.ab", "..a..."] },
    iron: { name: "Iron ore", pal: { a: "#e0b392", b: "#a87656" }, px: ["a...b.", ".ab...", "....ab", "ba....", "..ab.a", "a...b."] },
    copper: { name: "Copper ore", pal: { a: "#ff9f5a", b: "#2fbf9b" }, px: [".a..b.", "aa....", "...aa.", "b..a..", ".a...a", "..ba.."] },
    gold: { name: "Gold nugget", pal: { a: "#ffd85e", b: "#c9962c", c: "#fff6c9" }, px: ["......", ".aca..", "aaaab.", "abaab.", ".bbb..", "......"] },
    silver: { name: "Silver vein", pal: { a: "#e9edf7", b: "#a8b0c6" }, px: ["a.....", ".ab...", "..ab..", "...a..", "...ab.", "....ba"] },
    skull: { name: "Dino skull", pal: { a: "#efe6cf", b: "#b5a888", c: "#2a2238" }, px: [".aaaa.", "aacaaa", "aaaaab", "abaaab", ".a.a.b", "......"] },
    amethyst: { name: "Amethyst geode", pal: { a: "#b27bff", b: "#7b48d6", c: "#ecdcff" }, px: ["..a...", ".aca.a", ".aba.c", "abbba.", "abbbab", ".bbbb."] },
    sapphire: { name: "Sapphire", pal: { a: "#3f8cff", b: "#2558c4", c: "#bcd8ff" }, px: ["..aa..", ".acaa.", "aaaaab", ".abab.", "..bb..", "......"] },
    emerald: { name: "Emerald", pal: { a: "#21d79b", b: "#138a63", c: "#b7ffe6" }, px: [".aaaa.", "acaaab", "aaaaab", "aaaaab", "abbbbb", ".bbbb."] },
    ruby: { name: "Ruby", pal: { a: "#ff4d6d", b: "#a8183a", c: "#ffc2cf" }, px: ["......", ".acaa.", "aaaaab", ".aaab.", "..bb..", "......"] },
    obsidian: { name: "Obsidian", pal: { a: "#1b1530", b: "#4a3d7a", c: "#8f7dd6" }, px: ["..aa..", ".acaa.", "abaaaa", "aaabaa", ".aaaa.", "..aa.."] },
    diamond: { name: "Diamond", pal: { a: "#c9f4ff", b: "#6fd3f0", c: "#ffffff" }, px: [".aaaa.", "acaaab", ".abab.", "..ab..", "..b...", "......"] },
    star: { name: "Star crystal", pal: { a: "#fff1a1", b: "#ffb63d", c: "#ffffff" }, px: ["..a...", "..a...", "aacab.", "..ab..", ".a..b.", "......"] },
    heart: { name: "Core heart", pal: { a: "#ff6ad5", b: "#ffd85e", c: "#3ee0a4" }, px: [".ab.ca", "abcabc", "cabcab", ".cabc.", "..ab..", "......"] },
    prism: { name: "Prism geode", pal: { a: "#ff6ad5", b: "#ffd85e", c: "#3ee0a4", d: "#3f8cff" }, px: ["..ab..", ".abcd.", "abcdab", ".cdab.", "..bc..", "......"] },
  };
  const BEST = { topsoil: "coin", clay: "shell", stone: "copper", deep: "skull", caverns: "emerald", magma: "diamond", core: "heart" };

  function hash(x, y, s = 0) {
    let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function smooth(x, y, s, cell) {
    const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
    const fx = x / cell - gx, fy = y / cell - gy;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(gx, gy, s), b = hash(gx + 1, gy, s), c = hash(gx, gy + 1, s), d = hash(gx + 1, gy + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function layerIndexAt(depth) {
    let i = 0;
    for (let k = 0; k < LAYERS.length; k++) if (depth >= LAYERS[k].from) i = k;
    return i;
  }
  function tileLayer(x, y) {
    return layerIndexAt(y + (smooth(x, 0, 7, 5) - 0.5) * 6);
  }
  const inShaft = (x) => x >= SHAFT[0] && x <= SHAFT[SHAFT.length - 1];
  const isCave = (x, y) => y > 70 && !inShaft(x) && Math.abs(x) > 3 && smooth(x, y, 3, 7) > 0.7;
  // One collectible every so often down the middle of the shaft.
  function shaftItem(y) {
    if (y < 3 || hash(0, y, 99) > 0.032) return null;
    const L = LAYERS[layerIndexAt(y)];
    return L.items[Math.floor(hash(1, y, 98) * L.items.length)];
  }
  function wallItem(x, y) {
    if (y < 2 || inShaft(x) || hash(x, y, 5) > 0.022) return null;
    const L = LAYERS[tileLayer(x, y)];
    return L.items[Math.floor(hash(x, y, 6) * L.items.length)];
  }

  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = (c) => Math.max(0, Math.min(255, Math.round(c * k)));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }

  // ---------- pre-rendered sprites ----------
  const sprites = {};
  function canvasOf(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function drawItem(g, key, x0, y0, px) {
    const it = ITEMS[key];
    it.px.forEach((row, r) => {
      for (let c = 0; c < 6; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        g.fillStyle = it.pal[ch];
        g.fillRect(x0 + c * px, y0 + r * px, px, px);
      }
    });
  }
  function tileSprite(dpr, li, variant, kind, item) {
    const k = `${dpr}|${li}|${variant}|${kind}|${item || ""}`;
    if (sprites[k]) return sprites[k];
    const L = LAYERS[li];
    const s = Math.round(B * dpr), p = s / 6;
    const c = canvasOf(s, s), g = c.getContext("2d");
    const back = kind !== "solid";
    const dark = back ? 0.42 : 1;
    g.fillStyle = shade(variant % 2 ? L.alt : L.base, dark);
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) {
        const h = hash(i + variant * 7, j + li * 13, 11);
        if (h < 0.16) { g.fillStyle = shade(L.spk, dark); g.fillRect(i * p, j * p, p, p); }
        else if (h > 0.9) { g.fillStyle = shade(L.alt, dark * 0.82); g.fillRect(i * p, j * p, p, p); }
      }
    }
    if (!back) { // tiny bevel so blocks read as blocks
      g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(0, 0, s, Math.max(1, p / 2));
      g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, s - Math.max(1, p / 2), s, Math.max(1, p / 2));
    }
    if (kind === "cave" && L.key === "caverns" && variant === 3) drawItem(g, "amethyst", 0, 0, p);
    if (item) drawItem(g, item, 0, 0, p);
    sprites[k] = c;
    return c;
  }
  function iconURL(key, size = 24) {
    const c = canvasOf(size, size), g = c.getContext("2d");
    drawItem(g, key, 0, 0, size / 6);
    return c.toDataURL();
  }

  function layerFor(depth) { return LAYERS[layerIndexAt(depth)]; }

  // ---------- live scene ----------
  function mount(canvas) {
    if (!canvas) throw new Error("no canvas");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, Z = 1, rectW = 0, rectH = 0;
    function resize() {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      // Zoom the pixel art up on bigger canvases so it reads chunky, while
      // keeping enough width for the other players' shafts beside yours.
      Z = Math.max(1, Math.min(1.5, r.height / 190, r.width / 260));
      rectW = r.width; rectH = r.height;
      W = r.width / Z; H = r.height / Z;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.imageSmoothingEnabled = false;
    }
    resize();
    window.addEventListener("resize", resize);

    let glint = null;
    try { glint = window.Mascot && Mascot.assets ? Mascot.assets(dpr).glint : null; } catch (_) { glint = null; }

    const s = {
      depth: 0, // metres (float), where the drill tip is
      dug: 0, // deepest metre carved
      anim: null, // { from, to, t0, dur, tier, seg }
      rig: -1, rigHold: 0, rigK: 1, // which machine is showing, and for how long after a dig
      shake: 0, spin: 0, drillOn: 0, hop: 0, hopV: 0,
      parts: [], labels: [], banner: null,
      finds: {}, findOrder: [],
      rivals: new Map(), // id -> { name, color, depth, target, lane, out }
      t0: performance.now(),
    };
    // Other players dig their own shafts beside yours, alternating right and
    // left of the middle so the closest lanes fill first.
    const LANES = [7, -7, 11, -11, 15, -15, 19, -19, 23, -23];

    function addFind(key, x, y, big) {
      if (!s.finds[key]) { s.finds[key] = 0; s.findOrder.push(key); }
      s.finds[key]++;
      s.labels.push({ text: "+ " + ITEMS[key].name, key, x, y, life: 0, max: big ? 120 : 80, big });
      for (let i = 0; i < (big ? 18 : 8); i++) {
        const pal = Object.values(ITEMS[key].pal);
        s.parts.push({ x, y, vx: (Math.random() - 0.5) * 3, vy: -1.5 - Math.random() * 2.5, g: 0.12, life: 0, max: 30 + Math.random() * 20, c: pal[i % pal.length], sz: 2 + Math.random() * 2, wy: true });
      }
      if (window.FX) FX.sound.find(big ? 3 : Object.keys(ITEMS).indexOf(key) % 3);
    }

    function debris(n, power, colorSet) {
      if (reduced()) n = Math.ceil(n / 3);
      for (let i = 0; i < n; i++) {
        const side = Math.random() < 0.5 ? -1 : 1;
        s.parts.push({
          x: side * (B * 0.6 + Math.random() * B), y: s.depth * B,
          vx: side * (0.8 + Math.random() * 2.4) * power, vy: -1.5 - Math.random() * 3 * power, g: 0.22,
          life: 0, max: 26 + Math.random() * 24, c: colorSet[Math.floor(Math.random() * colorSet.length)], sz: 2 + Math.floor(Math.random() * 3), wy: true,
        });
      }
    }

    function crossed(from, to) {
      const a = Math.floor(from), b = Math.floor(to);
      for (let y = a; y < b; y++) {
        const it = shaftItem(y);
        if (it) addFind(it, 0, y * B, false);
        const li = layerIndexAt(y + 1);
        if (li !== layerIndexAt(y) && y + 1 <= to) {
          s.banner = { text: LAYERS[li].name, sub: `${(LAYERS[li].from * MPB).toLocaleString()} m down`, life: 0, max: 130 };
          if (window.FX) FX.sound.layer();
        }
      }
    }

    // How far along the dig is (0..1) at time k, per machine. Hand tools move
    // in strokes; drills glide; the jet winds up, then rockets down.
    function rigProgress(a, k) {
      const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
      if (a.tier <= 1) {
        const n = 3, seg = Math.min(n - 1, Math.floor(k * n)), f = k * n - seg;
        const strike = a.tier === 0 ? 0.15 : 0.38; // when the blade bites
        const len = a.tier === 0 ? 0.35 : 0.12;
        if (f >= strike && a.seg !== seg) { a.seg = seg; a.hit = true; if (window.FX) (a.tier ? FX.sound.pick : FX.sound.scoop)(); }
        const p = Math.max(0, Math.min(1, (f - strike) / len));
        return k >= 1 ? 1 : (seg + (1 - Math.pow(1 - p, 2))) / n;
      }
      if (a.tier === 5) {
        if (k < 0.18) return 0; // jets ignite and build up thrust
        const x = Math.min(1, (k - 0.18) / 0.82);
        // Only ever goes down: rockets off, then brakes hard into the landing.
        return x < 0.5 ? 8 * x * x * x * x : 1 - 8 * Math.pow(1 - x, 4);
      }
      return ease(k);
    }

    function toss(cols) {
      // a shovelful of dirt thrown up and over the side
      const n = reduced() ? 3 : 10;
      for (let i = 0; i < n; i++) s.parts.push({ x: B * 1.2, y: s.depth * B - B, vx: 1.5 + Math.random() * 2.5, vy: -3 - Math.random() * 2.5, g: 0.25, life: 0, max: 30 + Math.random() * 15, c: cols[i % cols.length], sz: 2 + (i % 3), wy: true });
    }
    function sparks(n, c) {
      if (reduced()) return;
      for (let i = 0; i < n; i++) s.parts.push({ x: (Math.random() - 0.5) * B * 2, y: s.depth * B, vx: (Math.random() - 0.5) * 6, vy: -1 - Math.random() * 4, g: 0.15, life: 0, max: 12 + Math.random() * 12, c: Math.random() < 0.5 ? "#ffffff" : c, sz: 2, wy: true });
    }
    const RAINBOW = ["#ff6ad5", "#ffd85e", "#3ee0a4", "#3f8cff", "#b27bff"];
    function jetTrail() {
      if (reduced()) return;
      for (const side of [-1, 1]) {
        s.parts.push({ x: side * B * 2.6 + (Math.random() - 0.5) * 4, y: s.depth * B - B * 3.2, vx: side * Math.random() * 0.6, vy: -3 - Math.random() * 3, g: -0.02, life: 0, max: 26 + Math.random() * 14, c: RAINBOW[Math.floor(Math.random() * RAINBOW.length)], sz: 3, wy: true });
      }
    }

    // ---------- the machines ----------
    function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
    function drawBit(cx, tipY, scale, spinRate) {
      const dH = B * 2.2 * scale, dW = B * 2.4 * scale, step = 2;
      const rows = Math.floor(dH / step);
      for (let r = 0; r < rows; r++) {
        const w = Math.max(2, Math.round((dW * (rows - r)) / rows / 2) * 2);
        const yy = Math.round(tipY - (rows - r) * step);
        const band = Math.floor(r / 2 + s.spin * spinRate) % 3;
        ctx.fillStyle = band === 0 ? "#fff1a8" : band === 1 ? "#ffd85e" : "#c9962c";
        ctx.fillRect(Math.round(cx - w / 2), yy, w, step);
      }
      return { dH, dW };
    }
    function hazard(x, y, w, h, t) {
      rect(x, y, w, h, "#ffc531");
      ctx.save(); ctx.beginPath(); ctx.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); ctx.clip();
      ctx.fillStyle = "#1d1a28";
      for (let i = -h; i < w + h; i += 8) { ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + 4, y + h); ctx.lineTo(x + i + 4 + h, y); ctx.lineTo(x + i + h, y); ctx.fill(); }
      ctx.restore();
    }
    // Draws the current machine with its tip at (cx, tipY). Returns where
    // Glint's feet go.
    function drawRig(cx, tipY, t, calm, rig, k) {
      if (rig === 0) return tipY - 4;
      if (rig === 1) return tipY - 2;
      if (rig === 3) {
        const glow = ctx.createRadialGradient(cx, tipY, 2, cx, tipY, B * 3);
        glow.addColorStop(0, "rgba(143,211,255,0.55)"); glow.addColorStop(1, "rgba(143,211,255,0)");
        ctx.fillStyle = glow; ctx.fillRect(cx - B * 3, tipY - B * 3, B * 6, B * 6);
        const { dH, dW } = drawBit(cx, tipY, 1.3, 6);
        const top = tipY - dH;
        rect(cx - dW / 2 - 3, top - 9, dW + 6, 9, "#3f8cff"); rect(cx - dW / 2 - 3, top - 2, dW + 6, 2, "#2558c4");
        rect(cx - dW / 2, top - 7, 4, 3, "#bcd8ff");
        rect(cx + dW / 2 - 6, top - 7, 3, 3, Math.floor(t * 8) % 2 ? "#3ee0a4" : "#1a7a5c");
        return top - 9;
      }
      if (rig === 4 || rig === 5) {
        const jet = rig === 5;
        if (jet) {
          const glow = ctx.createRadialGradient(cx, tipY - B * 2, 4, cx, tipY - B * 2, B * 6);
          glow.addColorStop(0, "rgba(255,106,213,0.45)"); glow.addColorStop(1, "rgba(255,106,213,0)");
          ctx.fillStyle = glow; ctx.fillRect(cx - B * 6, tipY - B * 8, B * 12, B * 12);
          // speed lines rushing up the shaft
          if (!calm && s.anim) for (let i = 0; i < 6; i++) {
            const lx = cx + (hash(i, 7) - 0.5) * B * 4, ly = ((t * 900 + i * 53) % (H + 60)) - 30;
            ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(Math.round(lx), Math.round(ly), 1, 18);
          }
        }
        drawBit(cx - B * 1.5, tipY - B * 0.6, 0.7, 9);
        drawBit(cx + B * 1.5, tipY - B * 0.6, 0.7, 9);
        const { dH, dW } = drawBit(cx, tipY, 1.5, 9);
        const top = tipY - dH;
        const cw = B * 4.6, ch = B * 1.5;
        rect(cx - cw / 2, top - ch, cw, ch, "#ffc531");
        hazard(cx - cw / 2, top - 4, cw, 4, t);
        rect(cx - cw / 2, top - ch, cw, 2, "#fff1a8");
        rect(cx - cw / 2 + 4, top - ch + 4, 8, 6, "#2a2238"); rect(cx - cw / 2 + 5, top - ch + 5, 3, 2, "#8fd3ff");
        rect(cx + cw / 2 - 8, top - ch - 4, 4, 4, Math.floor(t * 6) % 2 ? "#ff4d6d" : "#7a1f33");
        if (jet) {
          for (const side of [-1, 1]) {
            const jx = cx + side * (cw / 2 + 6) - 6, jy = top - ch - 14;
            rect(jx, jy, 12, 24, "#8d88a8"); rect(jx, jy, 12, 4, "#c9c2ff"); rect(jx + 2, jy + 20, 8, 4, "#5c5778"); rect(jx + 2, jy + 6, 2, 12, "#b5b0cc");
            // flames blast upward, pushing the rig down
            const fl = (s.anim && s.rigK > 0.18 ? 34 : 10) + (calm ? 0 : Math.random() * 14);
            rect(jx + 1, jy - fl, 10, fl, "#ff5a3d"); rect(jx + 2, jy - fl * 0.8, 8, fl * 0.8, "#ff8a3d"); rect(jx + 3, jy - fl * 0.55, 6, fl * 0.55, "#ffd85e"); rect(jx + 4, jy - fl * 0.28, 4, fl * 0.28, "#ffffff");
          }
        }
        return top - ch;
      }
      // the everyday drill (and Glint's idle pose)
      const { dH, dW } = drawBit(cx, tipY, 1, 3);
      rect(cx - dW / 2 - 2, tipY - dH - 5, dW + 4, 5, "#8d88a8");
      rect(cx - dW / 2 - 2, tipY - dH - 1, dW + 4, 1, "#5c5778");
      return tipY - dH - 4;
    }
    // Hand tools are drawn in front of Glint, big enough to read on a phone.
    function drawTool(cx, tipY, rig, k) {
      if (rig !== 0 && rig !== 1) return;
      const n = 3, f = (k * n) % 1;
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(tipY));
      ctx.scale(1.7, 1.7);
      if (rig === 0) {
        // Shovel: push the blade in, lever it up, toss the dirt.
        const push = f < 0.15 ? -2 : f < 0.5 ? Math.sin(((f - 0.15) / 0.35) * Math.PI) * 3 : 0;
        const lift = f > 0.55 && f < 0.85 ? Math.sin(((f - 0.55) / 0.3) * Math.PI) : 0;
        ctx.rotate(-0.25 - lift * 0.5);
        ctx.translate(2, push - lift * 4);
        for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? "#8a5a32" : "#b07a46"; ctx.fillRect(2, -8 - i * 3, 3, 3); }
        ctx.fillStyle = "#5d3a1d"; ctx.fillRect(-1, -34, 9, 3);
        ctx.fillStyle = "#c4cbdc"; ctx.fillRect(-2, -8, 11, 8);
        ctx.fillStyle = "#8d94aa"; ctx.fillRect(-2, -2, 11, 2);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-1, -7, 2, 3);
      } else {
        // Pickaxe: wind up, swing, strike.
        const ang = f < 0.3 ? -0.2 - (f / 0.3) * 1.4 : f < 0.4 ? -1.6 + ((f - 0.3) / 0.1) * 2.2 : 0.6 - ((f - 0.4) / 0.6) * 0.8;
        ctx.translate(9, -22);
        ctx.rotate(ang);
        for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? "#8a5a32" : "#b07a46"; ctx.fillRect(-1, i * 3, 3, 3); }
        ctx.fillStyle = "#9aa2b8"; ctx.fillRect(-10, 19, 22, 4);
        ctx.fillStyle = "#d9deea"; ctx.fillRect(-12, 21, 4, 3); ctx.fillRect(10, 21, 4, 3);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-4, 19, 6, 1);
      }
      ctx.restore();
    }

    function drawRigName(rig) {
      if (rig < 0 || s.rigHold <= 0) return;
      const a = Math.min(1, s.rigHold / 20);
      const text = RIGS[rig];
      ctx.globalAlpha = a;
      ctx.font = `900 ${rig >= 4 ? 13 : 11}px system-ui, sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const tw = ctx.measureText(text).width + 18;
      const y = H - 20;
      ctx.fillStyle = rig === 5 ? "rgba(255,106,213,0.85)" : rig === 4 ? "rgba(255,197,49,0.9)" : "rgba(10,6,28,0.7)";
      ctx.fillRect(Math.round(W / 2 - tw / 2), y - 10, Math.round(tw), 20);
      ctx.fillStyle = rig === 4 ? "#1d1a28" : "#ffffff";
      ctx.fillText(text, W / 2, y + 1);
      ctx.globalAlpha = 1;
    }

    function drawRivals(cx, camY, dt, t, calm) {
      if (!s.rivals.size) return;
      const maxLane = Math.floor(W / 2 / B) - 2;
      const marks = { up: [], down: [] };
      ctx.textBaseline = "middle";
      for (const r of s.rivals.values()) {
        const prev = r.depth;
        r.depth += (r.target - r.depth) * Math.min(1, 0.035 * dt);
        if (Math.abs(r.target - r.depth) < 0.05) r.depth = r.target;
        const moving = r.depth - prev > 0.01;
        if (r.lane === null || Math.abs(r.lane) > maxLane) continue;
        const lx = cx + r.lane * B; // left edge of their 2-block shaft
        const tipY = r.depth * B - camY;
        // carved shaft
        const top = Math.max(0, -camY), bot = Math.min(H, tipY);
        if (bot > top) {
          ctx.fillStyle = "rgba(12,6,26,0.55)";
          ctx.fillRect(lx, Math.round(top), B * 2, Math.round(bot - top));
          ctx.fillStyle = "rgba(255,255,255,0.06)";
          ctx.fillRect(lx, Math.round(top), 1, Math.round(bot - top));
        }
        if (tipY < 6) { marks.up.push(r); continue; }
        if (tipY > H - 6) { marks.down.push(r); continue; }
        // drill bit
        const shake = moving && !calm ? (Math.random() - 0.5) * 1.5 : 0;
        const bx = lx + B + shake;
        for (let k = 0; k < 6; k++) {
          const w = 2 * (6 - k);
          ctx.fillStyle = (Math.floor(k / 2 + t * (moving ? 8 : 1)) % 2) ? "#ffd85e" : "#c9962c";
          ctx.fillRect(Math.round(bx - w / 2), Math.round(tipY - (6 - k) * 2), w, 2);
        }
        // head: a coloured badge with their initial
        const hy = Math.round(tipY - 12 - 9 + (calm ? 0 : Math.sin(t * 3 + r.lane) * (moving ? 0 : 1)));
        ctx.fillStyle = r.out ? "#6b6680" : r.color;
        ctx.fillRect(Math.round(bx - 8), hy - 8, 16, 16);
        ctx.fillStyle = "rgba(0,0,0,0.25)";
        ctx.fillRect(Math.round(bx - 8), hy + 6, 16, 2);
        ctx.fillStyle = "#1a1030";
        ctx.font = "900 10px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText((r.name.trim()[0] || "?").toUpperCase(), Math.round(bx), hy + 1);
        // name tag
        ctx.font = "800 9px system-ui, sans-serif";
        const label = r.name.length > 10 ? r.name.slice(0, 9) + "…" : r.name;
        const tw = ctx.measureText(label).width + 8;
        ctx.fillStyle = "rgba(10,6,28,0.7)";
        ctx.fillRect(Math.round(bx - tw / 2), hy - 21, Math.round(tw), 11);
        ctx.fillStyle = r.out ? "#9e98b5" : "#ffffff";
        ctx.fillText(label, Math.round(bx), hy - 15);
        if (moving && !calm && Math.random() < 0.5 * dt) {
          const L = layerFor(r.depth);
          s.parts.push({ x: r.lane * B + B + (Math.random() - 0.5) * B * 2, y: r.depth * B, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random() * 2, g: 0.2, life: 0, max: 20 + Math.random() * 15, c: Math.random() < 0.5 ? L.spk : L.base, sz: 2, wy: true });
        }
      }
      // players above or below the view: small tags along the edge, packed so
      // they never overlap (a second row if there are too many)
      const edge = (list, y, dir, arrow) => {
        ctx.font = "800 9px system-ui, sans-serif";
        const tags = list.map((r) => {
          const text = `${arrow} ${r.name.length > 8 ? r.name.slice(0, 7) + "…" : r.name} ${Math.round(r.depth * MPB).toLocaleString()}m`;
          return { r, text, w: ctx.measureText(text).width + 10, x: cx + r.lane * B + B };
        }).sort((a, b) => a.x - b.x);
        const rows = [[]];
        let right = 4;
        for (const tg of tags) {
          let left = Math.max(tg.x - tg.w / 2, right + 3);
          if (left + tg.w > W - 4 && rows[rows.length - 1].length) { rows.push([]); right = 4; left = Math.max(4, Math.min(tg.x - tg.w / 2, W - 4 - tg.w)); }
          left = Math.min(left, W - 4 - tg.w);
          tg.left = left; right = left + tg.w;
          rows[rows.length - 1].push(tg);
        }
        rows.forEach((row, ri) => row.forEach((tg) => {
          const yy = y + dir * ri * 16;
          ctx.globalAlpha = tg.r.out ? 0.55 : 1;
          ctx.fillStyle = "rgba(10,6,28,0.78)";
          ctx.fillRect(Math.round(tg.left), yy - 7, Math.round(tg.w), 14);
          ctx.fillStyle = tg.r.color;
          ctx.fillRect(Math.round(tg.left), yy - 7, 3, 14);
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "left";
          ctx.fillText(tg.text, Math.round(tg.left + 6), yy + 1);
          ctx.globalAlpha = 1;
        }));
      };
      edge(marks.up, 56, 1, "▲");
      edge(marks.down, H - 12, -1, "▼");
    }

    let raf = 0, last = performance.now(), alive = true;
    function frame(now) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (!canvas.offsetParent) { last = now; return; }
      { const br = canvas.getBoundingClientRect(); if (br.width !== rectW || Math.abs(br.height - rectH) > 0.5) resize(); }
      if (!W || !H) return;
      const dt = Math.min(2.5, (now - last) / 16.67);
      last = now;
      const t = (now - s.t0) / 1000;
      const calm = reduced();

      // drilling animation
      if (s.anim) {
        const a = s.anim;
        const k = Math.min(1, (now - a.t0) / a.dur);
        const e = rigProgress(a, k);
        const prev = s.depth;
        s.depth = a.from + (a.to - a.from) * e;
        if (s.depth > s.dug) { crossed(Math.max(prev, s.dug), s.depth); s.dug = s.depth; }
        s.rig = a.tier; s.rigK = k; s.rigHold = 40;
        const L = layerFor(s.depth);
        const cols = [L.base, L.spk, L.alt];
        if (a.tier <= 1) {
          // Hand tools: still between strokes, a burst of dirt on each one.
          s.drillOn = 0;
          if (a.hit) { a.hit = false; s.shake = calm ? 0 : (a.tier ? 2.2 : 1.2); debris(a.tier ? 9 : 7, a.tier ? 1.1 : 0.8, cols); if (a.tier === 0) toss(cols); else sparks(6, "#fff1a8"); }
        } else {
          s.drillOn = 1;
          const boost = a.tier === 5 ? (k > 0.18 ? 1 : 0.3) : 1;
          s.shake = calm ? 0 : [0, 0, 1.4, 2, 2.8, 4][a.tier] * boost;
          if (Math.random() < (0.6 + a.tier * 0.35) * dt) debris(1 + a.tier, (1 + a.tier * 0.2) * boost, cols);
          if (a.tier >= 3 && Math.random() < 0.5 * dt) sparks(a.tier, a.tier >= 5 ? "#ff6ad5" : "#8fd3ff");
          if (a.tier === 5 && k > 0.18) jetTrail();
        }
        if (k >= 1) {
          s.anim = null;
          debris(6 + a.tier * 4, 1 + a.tier * 0.15, cols);
          // Big rigs land with a thud (shake), never a bounce back up.
          if (a.tier >= 3) s.shake = calm ? 0 : 3 + a.tier; else s.hopV = -2.5 - a.tier * 0.4;
          s.rigHold = 45;
          if (a.bonus) addFind(a.bonus, 0, s.depth * B - B * 2, true);
          if (a.done) a.done();
        }
      } else {
        s.drillOn += (0 - s.drillOn) * 0.06 * dt;
        s.shake *= 0.85;
        if (s.rigHold > 0) { s.rigHold -= dt; if (s.rigHold <= 0) s.rig = -1; }
      }
      s.spin += (0.05 + s.drillOn * 0.6) * dt;
      s.hopV += 0.35 * dt; s.hop += s.hopV * dt; if (s.hop > 0) { s.hop = 0; s.hopV = 0; }

      // camera keeps the drill tip a bit above centre
      const camY = s.depth * B - H * 0.66;
      const cx = Math.round(W / 2);
      const sx = (calm ? 0 : (Math.random() - 0.5) * s.shake * 2);
      const sy = (calm ? 0 : (Math.random() - 0.5) * s.shake);
      ctx.setTransform(dpr * Z, 0, 0, dpr * Z, 0, 0);

      // sky (only visible near the surface)
      if (camY < 0) {
        const g = ctx.createLinearGradient(0, -camY - 200, 0, -camY);
        g.addColorStop(0, "#6ec4ff"); g.addColorStop(1, "#c8ecff");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, Math.min(H, -camY + 1));
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        for (let i = 0; i < 4; i++) { // drifting pixel clouds
          const x = ((i * 137 + t * 6 * (i % 2 ? 1 : 0.6)) % (W + 80)) - 40;
          const y = -camY - 60 - i * 22;
          if (y < -20 || y > H) continue;
          ctx.fillRect(Math.round(x), Math.round(y), 30, 6); ctx.fillRect(Math.round(x + 6), Math.round(y - 5), 16, 5);
        }
      }

      // tiles
      const x0 = Math.floor((-cx) / B) - 1, x1 = Math.ceil((W - cx) / B) + 1;
      const y0 = Math.max(0, Math.floor(camY / B)), y1 = Math.ceil((camY + H) / B) + 1;
      const dugRow = Math.floor(s.dug);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const li = tileLayer(x, y);
          const v = Math.floor(hash(x, y, 1) * 4);
          let kind = "solid", item = null;
          if (inShaft(x) && y < dugRow) kind = "shaft";
          else if (isCave(x, y)) kind = "cave";
          else item = inShaft(x) ? (x === 0 && y >= dugRow ? shaftItem(y) : null) : wallItem(x, y);
          const spr = tileSprite(dpr, li, v, kind, item);
          const px = cx + x * B + sx, py = Math.round(y * B - camY + sy);
          ctx.drawImage(spr, px, py, B, B);
          if (LAYERS[li].key === "magma" && kind === "solid" && hash(x, y, 21) < 0.06) {
            ctx.fillStyle = `rgba(255,${110 + Math.round(Math.sin(t * 3 + x) * 40)},40,0.85)`;
            ctx.fillRect(px, py, B, B);
          }
          if (LAYERS[li].key === "core" && kind === "solid" && hash(x, y, 22) < 0.12) {
            ctx.fillStyle = `rgba(255,220,120,${0.25 + 0.2 * Math.sin(t * 2 + y)})`;
            ctx.fillRect(px, py, B, B);
          }
        }
      }
      // grass lip on the surface
      if (camY < B && camY > -H) {
        const gy = Math.round(-camY + sy);
        for (let x = x0; x <= x1; x++) {
          if (inShaft(x) && s.dug > 0.5) continue;
          ctx.fillStyle = "#3fbf5a"; ctx.fillRect(cx + x * B + sx, gy, B, 3);
          ctx.fillStyle = "#2f9a47"; ctx.fillRect(cx + x * B + sx + (hash(x, 0, 4) * 8 | 0), gy - 2, 2, 2);
        }
      }

      // darkness that deepens with depth, with a light cone around Glint
      const dark = Math.min(0.55, Math.max(0, (s.depth - 40) / 900));
      if (dark > 0.01) {
        const gy = s.depth * B - camY;
        const rg = ctx.createRadialGradient(cx, gy - B * 2, B * 2, cx, gy - B * 2, Math.max(W, H) * 0.7);
        rg.addColorStop(0, "rgba(8,4,20,0)"); rg.addColorStop(1, `rgba(8,4,20,${dark})`);
        ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
      }

      // rival diggers: their shafts, little drills and name tags
      drawRivals(cx, camY, dt, t, calm);

      // drill + Glint
      const tipY = s.depth * B - camY + sy + s.hop;
      const feet = drawRig(Math.round(cx + sx), tipY, t, calm, s.rig, s.rigK);
      try { if (glint) glint = Mascot.assets(dpr).glint; } catch (_) {}
      if (glint) {
        const gs = B * (s.rig >= 4 ? 5.2 : 6.2);
        const fi = Math.round(((0.06 + (calm ? 0 : Math.sin(t * 0.8) * 0.03)) * glint.frames.length + glint.frames.length)) % glint.frames.length;
        const bob = calm ? 0 : Math.sin(t * 2.4) * 1.2 * (1 - s.drillOn);
        ctx.drawImage(glint.frames[fi].canvas, Math.round(cx - gs / 2 + sx), Math.round(feet - gs * 0.72 + bob), gs, gs);
      }
      drawTool(cx + sx + B * 0.6, tipY, s.rig, s.rigK);

      // particles (world space)
      for (const p of s.parts) {
        p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life += dt;
        const k = p.life / p.max;
        ctx.globalAlpha = Math.max(0, 1 - k * k);
        ctx.fillStyle = p.c;
        ctx.fillRect(Math.round(cx + p.x + sx), Math.round(p.y - camY), p.sz, p.sz);
      }
      ctx.globalAlpha = 1;
      s.parts = s.parts.filter((p) => p.life < p.max);

      // floating "found" labels
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      let li2 = 0;
      for (const lb of s.labels) {
        lb.life += dt;
        const k = lb.life / lb.max;
        const y = lb.y - camY - B * 2 - k * 26 - li2 * 0;
        const x = cx + B * 3.2;
        ctx.globalAlpha = k < 0.1 ? k / 0.1 : 1 - Math.max(0, (k - 0.7) / 0.3);
        ctx.font = `800 ${lb.big ? 14 : 12}px system-ui, sans-serif`;
        const tw = ctx.measureText(lb.text).width;
        ctx.fillStyle = "rgba(10,6,28,0.72)";
        ctx.fillRect(Math.round(x - 4), Math.round(y - 10), Math.round(tw + 30), 20);
        drawItem(ctx, lb.key, Math.round(x), Math.round(y - 6), 2);
        ctx.fillStyle = lb.big ? "#ffe27a" : "#ffffff";
        ctx.fillText(lb.text, Math.round(x + 18), Math.round(y + 1));
        li2++;
      }
      ctx.globalAlpha = 1;
      s.labels = s.labels.filter((l) => l.life < l.max);

      // layer banner
      if (s.banner) {
        const b = s.banner;
        b.life += dt;
        const k = b.life / b.max;
        ctx.globalAlpha = k < 0.12 ? k / 0.12 : 1 - Math.max(0, (k - 0.75) / 0.25);
        ctx.fillStyle = "rgba(10,6,28,0.6)";
        ctx.fillRect(0, H - 52, W, 44);
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 18px system-ui, sans-serif";
        ctx.fillText(b.text.toUpperCase(), W / 2, H - 35);
        ctx.font = "700 11px system-ui, sans-serif";
        ctx.fillStyle = "#c9c2ff";
        ctx.fillText("New layer · " + b.sub, W / 2, H - 18);
        ctx.globalAlpha = 1;
        if (b.life >= b.max) s.banner = null;
      }

      if (!s.banner) drawRigName(s.rig);

      // HUD: depth and finds
      const L = layerFor(s.depth);
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillStyle = "rgba(10,6,28,0.55)";
      const label = `${Math.round(s.depth * MPB).toLocaleString()} m`;
      ctx.font = "900 15px system-ui, sans-serif";
      const lw = Math.max(ctx.measureText(label).width, (ctx.font = "700 10px system-ui, sans-serif", ctx.measureText(L.name).width));
      ctx.fillRect(8, 8, lw + 16, 36);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 15px system-ui, sans-serif";
      ctx.fillText(label, 16, 12);
      ctx.fillStyle = "#c9c2ff";
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.fillText(L.name, 16, 30);
      const nFinds = Object.values(s.finds).reduce((a, b) => a + b, 0);
      if (nFinds) {
        const recent = s.findOrder.slice(-4);
        const w = recent.length * 16 + 34;
        ctx.fillStyle = "rgba(10,6,28,0.55)";
        ctx.fillRect(W - w - 8, 8, w, 22);
        recent.forEach((k, i) => drawItem(ctx, k, W - w + i * 16, 13, 2));
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 11px system-ui, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(`×${nFinds}`, W - 14, 13);
      }
    }
    raf = requestAnimationFrame(frame);

    // How far a score of `points` digs, and how long the drilling takes.
    const metres = (points) => Math.max(0, points) / MPB; // points -> blocks (1 m = 1 point)
    function digTo(target, tier, done) {
      const from = s.depth;
      const dist = target - from;
      if (dist <= 0) { if (done) done(); return 0; }
      const tr = Math.max(0, Math.min(5, tier || 0));
      const dur = reduced() ? 600 : [1500, 1500, 1500, 1800, 2200, 2700][tr] + Math.min(500, dist * 4);
      let bonus = null;
      if (tier >= 5) bonus = "prism";
      else if (tier >= 4) bonus = BEST[layerFor(target).key];
      s.anim = { from, to: target, t0: performance.now(), dur, tier: tr, bonus, done, seg: -1 };
      if (window.FX) { if (tr >= 2) FX.sound.drill(dur, tr); if (tr === 5) FX.sound.jet(dur); }
      return dur;
    }

    return {
      // Dig down by the points just scored. Returns the animation length in ms.
      dig(points, tier, done) { return digTo((s.anim ? s.anim.to : s.depth) + metres(points), tier, done); },
      // Jump straight to the depth for a total score (used on reconnect).
      setScore(total) { s.anim = null; s.depth = s.dug = metres(total); },
      // Finish the current dig right away (a key press or tap skips the scene).
      busy() { return !!s.anim; },
      skip() { if (!s.anim) return false; s.anim.t0 = performance.now() - s.anim.dur - 1; return true; },
      rev(i) { if (reduced()) return; s.drillOn = Math.min(1, 0.4 + i * 0.1); s.hopV = -1.2 - i * 0.2; s.shake = 0.8; },
      clank() {
        s.hopV = -4; s.shake = 3;
        for (let i = 0; i < 14; i++) s.parts.push({ x: (Math.random() - 0.5) * B, y: s.depth * B, vx: (Math.random() - 0.5) * 5, vy: -2 - Math.random() * 3, g: 0.25, life: 0, max: 18 + Math.random() * 12, c: i % 2 ? "#fff1a8" : "#ffffff", sz: 2, wy: true });
        for (let i = 0; i < 8; i++) s.parts.push({ x: (Math.random() - 0.5) * W * 0.6, y: s.depth * B - H * 0.66, vx: 0, vy: 1 + Math.random() * 2, g: 0.2, life: 0, max: 50, c: layerFor(s.depth).spk, sz: 3, wy: true });
        if (window.FX) FX.sound.clank();
      },
      reset() { s.anim = null; s.rig = -1; s.rigHold = 0; s.depth = s.dug = 0; s.finds = {}; s.findOrder = []; s.labels = []; s.parts = []; s.banner = null; for (const r of s.rivals.values()) r.depth = r.target = 0; },
      // The other players in a room: [{ id, name, score, color, out }]. Each
      // gets a lane beside your shaft and digs down to their own score.
      setRivals(list) {
        const seen = new Set();
        for (const p of list || []) {
          seen.add(p.id);
          let r = s.rivals.get(p.id);
          if (!r) {
            const used = new Set([...s.rivals.values()].map((x) => x.lane));
            const lane = LANES.find((l) => !used.has(l));
            r = { name: String(p.name || "?"), color: p.color || "#8fd3ff", depth: metres(p.score), target: metres(p.score), lane: lane === undefined ? null : lane, out: false };
            s.rivals.set(p.id, r);
          }
          r.name = String(p.name || "?");
          r.color = p.color || r.color;
          r.target = metres(p.score);
          if (r.target < r.depth) r.depth = r.target; // a new game started
          r.out = !!p.out;
        }
        for (const id of [...s.rivals.keys()]) if (!seen.has(id)) s.rivals.delete(id);
      },
      state() {
        return {
          depth: Math.round((s.anim ? s.anim.to : s.depth) * MPB),
          layer: layerFor(s.anim ? s.anim.to : s.depth).name,
          finds: s.findOrder.map((k) => ({ key: k, name: ITEMS[k].name, count: s.finds[k] })),
        };
      },
      destroy() { alive = false; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); },
    };
  }

  window.Dig = { mount, iconURL, layerFor, LAYERS, ITEMS };
})();

})(window.PortalClock);
