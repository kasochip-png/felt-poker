// Glint's Hideout in 3D: the shared rules. The same file runs in the browser
// and on the server (server/blox.js), so both sides agree on the world, what
// every block is, what things cost, what crates hold and how trades work.
//
// Block ids are positions in BLOCKS and are saved in players' browsers: only
// ever append new entries at the end, never reorder or delete.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BloxCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------- world shape ----------
  // Dec 2026: grew from 192 x 192 (5 x 5 plot grid) to 320 x 320 (7 x 7).
  // Plot builds are saved relative to their own plot (see World.snapshot), so
  // PLOT, DIG_DOWN, PLAZA and H must stay the same for old saves to fit.
  const W = 320, H = 64, D = 320;   // x, y (up), z
  const CH = 16;                    // chunk size on x and z
  const SEA = 22;                   // water surface (top of the last water block)
  const PLAZA = 28;                 // y of the grass / cobble top in town and on plots
  const CELL = 20, PLOT = 16;       // plot grid: 16 x 16 pads with 4-wide paths
  const GN = 7, GMID = 3;            // plot grid: GN x GN cells, the town in the middle one
  const GSPAN = GN * CELL;
  const GRID0 = (W - GSPAN) >> 1;   // x / z where the plot grid starts
  const TOWN = { x0: GRID0 + GMID * CELL, z0: GRID0 + GMID * CELL, x1: GRID0 + (GMID + 1) * CELL - 1, z1: GRID0 + (GMID + 1) * CELL - 1 };
  // is (x, z) on the plot grid's shelf, grown by pad blocks on every side
  const inGrid = (x, z, pad = 0) => x >= GRID0 - 2 - pad && z >= GRID0 - 2 - pad && x <= GRID0 + GSPAN + 1 + pad && z <= GRID0 + GSPAN + 1 + pad;
  const DIG_DOWN = 6;               // plot owners may dig this far under the pad
  const REACH = 6.5;
  const INV = 36, HOTBAR = 9, STACK = 99;
  const START_COINS = 100;
  const DAILY_MS = 20 * 3600e3;
  const LIST_MAX = 6, LIST_FEE = 0.05;
  // wanted orders: a buyer puts coins up front for blocks they want; sellers fill them
  const ORDER_MAX = 4, ORDER_EACH_MAX = 100000;
  // trivia gems cashed in for coins at the shrine (Quartz .. Prism), and a cap per hour
  const GEM_COINS = [4, 10, 25, 60, 150, 400], GEM_COIN_CAP = 4000;
  const PACK_MAX = 6000, PACK_NEAR = 28; // saved builds: most blocks, how close you stand to place one

  // plots: the cells around the town (48), nearest first
  const PLOTS = [];
  for (let gz = 0; gz < GN; gz++) for (let gx = 0; gx < GN; gx++) {
    if (gx === GMID && gz === GMID) continue;
    PLOTS.push({ x0: GRID0 + gx * CELL + 2, z0: GRID0 + gz * CELL + 2, ring: Math.max(Math.abs(gx - GMID), Math.abs(gz - GMID)), gx, gz });
  }
  PLOTS.sort((a, b) => a.ring - b.ring || Math.abs(a.gz - GMID) + Math.abs(a.gx - GMID) - (Math.abs(b.gz - GMID) + Math.abs(b.gx - GMID)));
  PLOTS.forEach((p, k) => { p.k = k; p.x1 = p.x0 + PLOT - 1; p.z1 = p.z0 + PLOT - 1; p.y0 = PLAZA - DIG_DOWN; });
  function plotAt(x, y, z) {
    for (const p of PLOTS) if (x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1 && y >= p.y0) return p.k;
    return -1;
  }
  const inTown = (x, z) => x >= TOWN.x0 - 2 && x <= TOWN.x1 + 2 && z >= TOWN.z0 - 2 && z <= TOWN.z1 + 2;

  // ---------- blocks and items ----------
  // Every item is a block you can hold and place (the world is all cubes).
  //   cat: nature | ore | shop | crate | fixed
  //   hard: seconds to break by hand; drop: key it turns into ("" nothing)
  //   see: "glass" (see-through, drawn with its neighbours), "leaves" (cut-out), "water"
  //   light: glow 0..1 (drawn bright, lights the area a little)
  //   rarity: 0 common .. 4 legendary (crate blocks)
  //   sell: market buys for; buy: market sells for
  //   tex: [top, side, bottom] texture names (art in blox-art.js)
  const BLOCKS = [{ id: 0, key: "air", name: "Air", cat: "fixed", solid: false }];
  const BY = {};
  function add(o) {
    o.id = BLOCKS.length;
    if (o.solid == null) o.solid = true;
    if (!o.tex) o.tex = [o.key, o.key, o.key];
    if (o.hard == null) o.hard = 0.6;
    BLOCKS.push(o); BY[o.key] = o; return o;
  }
  const tx = (t, s, b) => [t, s || t, b || s || t];
  // nature
  add({ key: "grass", name: "Grass", cat: "nature", hard: 0.45, drop: "dirt", tex: tx("grass_top", "grass_side", "dirt") });
  add({ key: "dirt", name: "Dirt", cat: "nature", hard: 0.4, sell: 0 });
  add({ key: "stone", name: "Stone", cat: "nature", hard: 1.0, drop: "cobble", sell: 1 });
  add({ key: "sand", name: "Sand", cat: "nature", hard: 0.35, sell: 1 });
  add({ key: "gravel", name: "Gravel", cat: "nature", hard: 0.45, sell: 1 });
  add({ key: "log", name: "Log", cat: "nature", hard: 0.9, sell: 3, tex: tx("log_top", "log_side") });
  add({ key: "leaves", name: "Leaves", cat: "nature", hard: 0.15, see: "leaves", sell: 0 });
  add({ key: "snow", name: "Snow", cat: "nature", hard: 0.3, sell: 1, tex: tx("snow", "snow_side", "dirt") });
  add({ key: "water", name: "Water", cat: "fixed", solid: false, see: "water", fixed: true });
  add({ key: "bedrock", name: "Bedrock", cat: "fixed", fixed: true });
  add({ key: "coal_ore", name: "Coal ore", cat: "ore", hard: 1.2, drop: "coal" });
  add({ key: "copper_ore", name: "Copper ore", cat: "ore", hard: 1.3, drop: "copper" });
  add({ key: "iron_ore", name: "Iron ore", cat: "ore", hard: 1.5, drop: "iron" });
  add({ key: "gold_ore", name: "Gold ore", cat: "ore", hard: 1.7, drop: "gold" });
  add({ key: "crystal_ore", name: "Crystal ore", cat: "ore", hard: 1.9, drop: "crystal", light: 0.35 });
  // ore items are blocks too (raw ore blocks you can build with or sell)
  add({ key: "coal", name: "Coal block", cat: "ore", hard: 1.0, sell: 4 });
  add({ key: "copper", name: "Raw copper", cat: "ore", hard: 1.0, sell: 7 });
  add({ key: "iron", name: "Raw iron", cat: "ore", hard: 1.0, sell: 11 });
  add({ key: "gold", name: "Raw gold", cat: "ore", hard: 1.0, sell: 24 });
  add({ key: "crystal", name: "Crystal", cat: "ore", hard: 1.0, sell: 40, light: 0.5, see: "glass" });
  // town (fixed)
  add({ key: "town_cobble", name: "Town stone", cat: "fixed", fixed: true, tex: tx("town_cobble") });
  add({ key: "path", name: "Path", cat: "fixed", fixed: true, tex: tx("path", "dirt", "dirt") });
  add({ key: "stall", name: "Market stall", cat: "fixed", fixed: true, use: "market", tex: tx("stall_top", "stall_side", "planks") });
  add({ key: "board", name: "Trade board", cat: "fixed", fixed: true, use: "board", light: 0.25, tex: tx("planks", "board_side", "planks") });
  add({ key: "altar", name: "Crate shrine", cat: "fixed", fixed: true, use: "crates", light: 0.6, tex: tx("altar_top", "altar_side", "town_cobble") });
  add({ key: "lamp_post", name: "Town lamp", cat: "fixed", fixed: true, light: 1, tex: tx("lamp") });
  add({ key: "plot_post", name: "Plot marker", cat: "fixed", fixed: true, tex: tx("plot_post") });
  // shop blocks
  const shop = (key, name, buy, extra = {}) => add(Object.assign({ key, name, cat: "shop", buy, sell: Math.max(1, Math.floor(buy / 3)), hard: 0.6 }, extra));
  shop("cobble", "Cobblestone", 2, { hard: 0.9 });
  shop("planks", "Oak planks", 3);
  shop("dark_planks", "Dark planks", 4);
  shop("birch_planks", "Birch planks", 4);
  shop("bricks", "Bricks", 6, { hard: 0.9 });
  shop("stone_bricks", "Stone bricks", 5, { hard: 0.9 });
  shop("smooth_stone", "Smooth stone", 4, { hard: 0.9 });
  shop("glass", "Glass", 5, { see: "glass", hard: 0.3 });
  shop("lamp", "Lamp", 18, { light: 1 });
  shop("bookshelf", "Bookshelf", 14, { tex: tx("planks", "bookshelf", "planks") });
  shop("hay", "Hay bale", 4, { tex: tx("hay_top", "hay_side") });
  shop("roof_red", "Red roof tiles", 5);
  shop("roof_blue", "Blue roof tiles", 5);
  shop("thatch", "Thatch", 3);
  for (const [k, n] of [["white", "White"], ["red", "Red"], ["orange", "Orange"], ["yellow", "Yellow"], ["green", "Green"], ["blue", "Blue"], ["purple", "Purple"], ["black", "Black"]]) shop("wool_" + k, n + " wool", 4, { hard: 0.35 });
  shop("leafy", "Hedge", 4, { see: "leaves", hard: 0.2 });
  shop("flowers", "Flower box", 6, { tex: tx("flowers_top", "flowers_side", "dirt") });
  shop("crate_box", "Wooden crate", 5);
  shop("stripes", "Awning stripes", 6);
  // crate blocks: the rare stuff people trade for (Season 1)
  const crate = (key, name, rarity, extra = {}) => add(Object.assign({ key, name, cat: "crate", rarity, season: 1, hard: 0.7, sell: [6, 15, 40, 120, 400][rarity] }, extra));
  crate("pastel_pink", "Pastel pink", 0);
  crate("pastel_mint", "Pastel mint", 0);
  crate("pastel_sky", "Pastel sky", 0);
  crate("pastel_lemon", "Pastel lemon", 0);
  crate("terracotta", "Terracotta", 0);
  crate("clay_tiles", "Clay tiles", 0);
  crate("marble", "Marble", 1);
  crate("jade", "Jade", 1);
  crate("mossy_bricks", "Mossy bricks", 1);
  crate("honeycomb", "Honeycomb", 1, { light: 0.15 });
  crate("checker", "Checkerboard", 1);
  crate("copper_tiles", "Copper tiles", 1);
  crate("neon_pink", "Neon pink", 2, { light: 1 });
  crate("neon_cyan", "Neon cyan", 2, { light: 1 });
  crate("ice_crystal", "Ice crystal", 2, { see: "glass", light: 0.3 });
  crate("lava_lamp", "Lava lamp", 2, { light: 0.9, anim: true });
  crate("starry", "Starry night", 2, { light: 0.4, anim: true });
  crate("gold_bricks", "Golden bricks", 3, { light: 0.2 });
  crate("galaxy", "Galaxy", 3, { light: 0.6, anim: true });
  crate("rainbow", "Rainbow", 3, { light: 0.5, anim: true });
  crate("glint_block", "Glint block", 3, { light: 0.4, tex: tx("glint_top", "glint_face", "glint_top") });
  crate("prism_core", "Prism core", 4, { light: 1, anim: true, see: "glass" });
  crate("dragon_scale", "Dragon scale", 4, { light: 0.3, anim: true });
  crate("crown_block", "Crown block", 4, { light: 0.6, tex: tx("crown_top", "crown_side", "gold_bricks") });
  // plants: drawn as crossed cards, you walk through them, blocks replace them
  const plant = (key, name, o) => add(Object.assign({ key, name, cat: "nature", solid: false, see: "plant", plant: true, hard: 0.05, sell: 1 }, o));
  plant("tuft", "Tall grass", { drop: "", sell: 0 });
  plant("poppy", "Poppy");
  plant("daisy", "Daisy");
  plant("bluebell", "Bluebell");
  plant("sunbloom", "Sunbloom");

  const RARITY = [
    { key: "common", name: "Common", color: "#c9cfdb" },
    { key: "uncommon", name: "Uncommon", color: "#6fe08a" },
    { key: "rare", name: "Rare", color: "#5fb4ff" },
    { key: "epic", name: "Epic", color: "#c77dff" },
    { key: "legendary", name: "Legendary", color: "#ffcc4d" },
  ];
  const BY_RARITY = RARITY.map((_, r) => BLOCKS.filter((b) => b.cat === "crate" && b.rarity === r));
  const CRATES = {
    basic: { name: "Basic crate", odds: [55, 27, 12, 5, 1], coins: 300 },
    rare: { name: "Rare crate", odds: [0, 50, 33, 13, 4] },
    epic: { name: "Epic crate", odds: [0, 0, 55, 35, 10] },
  };
  // trivia gems (Quartz..Prism) -> crates: what a crate costs in gems of each tier
  const GEM_CRATES = [
    { gem: 0, crate: "basic", n: 6 }, { gem: 1, crate: "basic", n: 4 },
    { gem: 2, crate: "rare", n: 4 }, { gem: 3, crate: "rare", n: 2 },
    { gem: 4, crate: "epic", n: 2 }, { gem: 5, crate: "epic", n: 1 },
  ];
  const STARTER = [["planks", 40], ["cobble", 30], ["glass", 12], ["lamp", 4], ["wool_red", 10], ["flowers", 4]];
  const SHOP = BLOCKS.filter((b) => b.cat === "shop");
  const SELLABLE = BLOCKS.filter((b) => (b.cat === "nature" || b.cat === "ore") && b.sell > 0);
  // emotes: the avatar acts it out and a small emoji floats over its head
  const EMOTES = [
    { key: "wave", icon: "👋", name: "Wave" }, { key: "dance", icon: "💃", name: "Dance" }, { key: "cheer", icon: "🙌", name: "Cheer" },
    { key: "hop", icon: "🐇", name: "Hop" }, { key: "laugh", icon: "😂", name: "Laugh" }, { key: "heart", icon: "❤️", name: "Love it" },
    { key: "wow", icon: "😮", name: "Wow" }, { key: "sit", icon: "🪑", name: "Sit" },
  ];
  const CHAT_MAX = 80;
  const QUICK_CHAT = ["Hi!", "Want to trade?", "What are you selling?", "Deal!", "No thanks", "Nice build!", "Check the trade board", "Follow me", "Got any Legendaries?", "Thanks!", "GG", "lol"];

  // value of a block for the "top builds" board
  const value = (b) => (b.cat === "crate" ? [10, 25, 70, 200, 600][b.rarity] : b.buy || b.sell || 1);

  // ---------- random + noise ----------
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash3(x, y, z, s) {
    let h = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, z, s) {
    const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
    const a = hash3(xi, 0, zi, s), b = hash3(xi + 1, 0, zi, s), c = hash3(xi, 0, zi + 1, s), d = hash3(xi + 1, 0, zi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, z, s, oct) {
    let t = 0, amp = 1, f = 1, n = 0;
    for (let o = 0; o < oct; o++) { t += vnoise(x * f, z * f, s + o * 31) * amp; n += amp; amp *= 0.5; f *= 2; }
    return t / n;
  }

  // ---------- world ----------
  const idx = (x, y, z) => x + W * (z + D * y);
  const inside = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < W && y < H && z < D;

  function World(seed) {
    this.seed = seed | 0;
    this.base = generate(this.seed);
    this.cells = this.base.slice();
    this.changed = new Set();
    this.plots = PLOTS.map(() => ({ owner: null, name: "" }));
  }
  World.prototype.get = function (x, y, z) { return inside(x, y, z) ? this.cells[idx(x, y, z)] : (y < 0 ? BY.bedrock.id : 0); };
  World.prototype.setI = function (i, v) {
    this.cells[i] = v;
    if (v === this.base[i]) this.changed.delete(i); else this.changed.add(i);
  };
  World.prototype.diffs = function () { const out = []; for (const i of this.changed) out.push(i, this.cells[i]); return out; };
  World.prototype.applyDiffs = function (arr) { for (let k = 0; k + 1 < arr.length; k += 2) this.setI(arr[k], arr[k + 1]); };

  // A plot's build as a compact list of [local index, block] runs, relative
  // to the generated ground, so a browser can carry it between server restarts.
  World.prototype.snapshot = function (k) {
    const p = PLOTS[k], out = [];
    let run = null;
    for (let y = p.y0; y < H; y++) for (let z = p.z0; z <= p.z1; z++) for (let x = p.x0; x <= p.x1; x++) {
      const i = idx(x, y, z), v = this.cells[i];
      const li = (x - p.x0) + PLOT * ((z - p.z0) + PLOT * (y - p.y0));
      if (v === this.base[i]) { run = null; continue; }
      if (run && run[2] === v && run[0] + run[1] === li) run[1]++;
      else { run = [li, 1, v]; out.push(run); }
    }
    return out;
  };
  World.prototype.stamp = function (k, snap) {
    const p = PLOTS[k];
    if (!Array.isArray(snap)) return 0;
    const vol = PLOT * PLOT * (H - p.y0);
    let n = 0;
    for (const r of snap.slice(0, 20000)) {
      if (!Array.isArray(r)) continue;
      const li = r[0] | 0, len = Math.min(vol, r[1] | 0), v = r[2] | 0;
      const b = BLOCKS[v];
      if (!b || (v !== 0 && (b.fixed || b.cat === "fixed"))) continue;
      for (let j = 0; j < len && li + j < vol; j++) {
        const L = li + j, x = p.x0 + (L % PLOT), z = p.z0 + (((L / PLOT) | 0) % PLOT), y = p.y0 + ((L / (PLOT * PLOT)) | 0);
        const i = idx(x, y, z);
        if (y <= 0 || BLOCKS[this.base[i]].fixed) continue;
        this.setI(i, v); n++;
      }
    }
    return n;
  };
  World.prototype.clearPlot = function (k) {
    const p = PLOTS[k];
    for (let y = p.y0; y < H; y++) for (let z = p.z0; z <= p.z1; z++) for (let x = p.x0; x <= p.x1; x++) {
      const i = idx(x, y, z);
      if (this.cells[i] !== this.base[i]) this.setI(i, this.base[i]);
    }
  };
  World.prototype.plotValue = function (k) {
    const p = PLOTS[k];
    let v = 0;
    for (const i of this.changed) {
      const x = i % W, z = ((i / W) | 0) % D, y = (i / (W * D)) | 0;
      if (x < p.x0 || x > p.x1 || z < p.z0 || z > p.z1 || y < p.y0) continue;
      const c = this.cells[i];
      if (c) v += value(BLOCKS[c]);
    }
    return v;
  };
  // highest solid block's y + 1 at a column (where you stand)
  World.prototype.ground = function (x, z) {
    for (let y = H - 1; y > 0; y--) { const b = BLOCKS[this.get(x, y, z)]; if (b.solid) return y + 1; }
    return 1;
  };

  // Climate: two slow noise fields, warmth and wetness, 0..1. They pick the
  // landscape (pine hills, leafy forest, flower meadow, dry grassland, sandy
  // flats) and the browser uses the same numbers to tint grass and leaves.
  function climate(x, z, S) {
    const c = (v) => Math.max(0, Math.min(1, v));
    const warm = c((fbm(x / 150 + 11, z / 150 - 4, S + 300, 3) - 0.5) * 2.6 + 0.5);
    const wet = c((fbm(x / 120 - 21, z / 120 + 9, S + 400, 3) - 0.5) * 2.6 + 0.5);
    return [warm, wet];
  }
  // one number for colour: 0 cold and lush (deep blue-green) .. 0.5 plain .. 1 warm and dry (straw)
  const hueOf = (warm, wet) => Math.max(0, Math.min(1, 0.5 + (warm - 0.5) * 0.85 - (wet - 0.5) * 0.55));
  const sstep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

  function generate(seed) {
    const c = new Uint8Array(W * H * D);
    const r = mulberry(seed ^ 0x51ed);
    const S = seed & 0xffff;
    const heights = new Float32Array(W * D);
    const warmA = new Float32Array(W * D), wetA = new Float32Array(W * D);
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const [warm, wet] = climate(x, z, S);
      warmA[x + W * z] = warm; wetA[x + W * z] = wet;
      const n = fbm(x / 48, z / 48, S, 4);
      const hill = Math.pow(fbm(x / 90 + 7, z / 90 + 3, S + 9, 3), 2);
      let h = 9 + n * 26 + hill * 24;
      // craggy ridges in a few big patches, higher where it's cold
      const ridge = 1 - Math.abs(2 * fbm(x / 64 + 3, z / 64 - 8, S + 500, 4) - 1);
      const peaks = sstep(0.56, 0.74, fbm(x / 170 - 5, z / 170 + 2, S + 600, 2)) * (0.7 + 0.5 * (1 - warm));
      h += peaks * ridge * ridge * 26;
      // warm dry country is flatter and lower: rolling grassland
      const dry = sstep(0.55, 0.85, warm) * sstep(0.55, 0.15, wet);
      h = h * (1 - dry * 0.45) + (SEA + 4 + n * 7) * dry * 0.45;
      // lakes: round hollows that fill with water
      const lake = sstep(0.6, 0.74, fbm(x / 72 - 13, z / 72 + 17, S + 700, 3));
      h = h * (1 - lake * 0.85) + (SEA - 5 + n * 3) * lake * 0.85;
      // the plot grid and town sit on a flat shelf that blends into the hills
      const gx0 = GRID0 - 2, gx1 = GRID0 + GSPAN + 1;
      const dx = Math.max(gx0 - x, 0, x - gx1), dz = Math.max(gx0 - z, 0, z - gx1);
      const d = Math.sqrt(dx * dx + dz * dz);
      const k = sstep(0, 1, d / 18);
      h = (PLAZA - 1) * (1 - k) + h * k;
      // the outer rim of the world rises into mountains
      const rim = Math.min(x, z, W - 1 - x, D - 1 - z);
      if (rim < 12) h += (12 - rim) * 1.6;
      heights[x + W * z] = Math.max(3, Math.min(H - 6, h));
    }
    const SNOW = (warm) => 49 - (1 - warm) * 7; // snow line drops where it's cold
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const top = Math.round(heights[x + W * z]);
      const flat = top === PLAZA - 1 && inGrid(x, z);
      const warm = warmA[x + W * z], wet = wetA[x + W * z];
      // steep slopes show bare rock, so hills get cliffs instead of dirt staircases
      let slope = 0;
      for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = Math.min(W - 1, Math.max(0, x + ax)), Z = Math.min(D - 1, Math.max(0, z + az));
        slope = Math.max(slope, top - Math.round(heights[X + W * Z]));
      }
      const rock = !flat && top > SEA + 1 && (slope >= 4 || (slope >= 3 && hash3(x, 0, z, S + 77) < 0.5));
      const soil = rock ? 0 : slope >= 2 ? 1 : 3;
      const snowy = !flat && top >= SNOW(warm) + (hash3(x, 1, z, S + 78) - 0.5) * 3;
      // sandy flats where it's hot and dry, wider beaches there too
      const desert = !flat && warm > 0.78 && wet < 0.28 && top < SEA + 9;
      const beach = top <= SEA + 1 || (!flat && top <= SEA + 2 && warm > 0.5 && hash3(x, 2, z, S + 79) < 0.6);
      for (let y = 0; y <= Math.max(top, SEA); y++) {
        let v = 0;
        if (y === 0) v = BY.bedrock.id;
        else if (y < top - soil) v = BY.stone.id;
        else if (y < top) v = beach || desert ? BY.sand.id : BY.dirt.id;
        else if (y === top) v = snowy ? BY.snow.id : rock ? BY.stone.id : beach || desert ? BY.sand.id : BY.grass.id;
        else if (y <= SEA) v = BY.water.id;
        if (y === top && top < SEA - 2 && !flat) v = hash3(x, 4, z, S + 80) < 0.45 ? BY.gravel.id : BY.sand.id;
        c[idx(x, y, z)] = v;
      }
    }
    // caves: a few worm tunnels under the wild
    const AREA = (W * D) / (192 * 192); // caves and trees grow with the map
    for (let w = 0; w < Math.round(26 * AREA); w++) {
      let x = 8 + r() * (W - 16), y = 6 + r() * 16, z = 8 + r() * (D - 16);
      if (inGrid(x, z, 3)) continue;
      let yaw = r() * Math.PI * 2, pitch = 0;
      const len = 40 + r() * 70;
      for (let s = 0; s < len; s++) {
        yaw += (r() - 0.5) * 0.5; pitch = Math.max(-0.5, Math.min(0.5, pitch + (r() - 0.5) * 0.3));
        x += Math.cos(yaw); z += Math.sin(yaw); y += pitch * 0.6;
        const rad = 1.4 + r() * 1.2;
        for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy + dz * dz > rad * rad) continue;
          const X = Math.round(x + dx), Y = Math.round(y + dy), Z = Math.round(z + dz);
          if (!inside(X, Y, Z) || Y < 2) continue;
          const i = idx(X, Y, Z);
          const b = c[i];
          if (b === BY.stone.id || b === BY.dirt.id) c[i] = 0;
        }
      }
    }
    // ores in stone, richer deeper
    const ores = [["coal_ore", 0.03, 60], ["copper_ore", 0.018, 40], ["iron_ore", 0.012, 30], ["gold_ore", 0.005, 18], ["crystal_ore", 0.0025, 12]];
    for (let y = 1; y < 50; y++) for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const i = idx(x, y, z);
      if (c[i] !== BY.stone.id) continue;
      const h = hash3(x, y, z, S + 101);
      let acc = 0;
      for (const [k, p, maxY] of ores) {
        if (y > maxY) continue;
        acc += p * (1 + (maxY - y) / maxY);
        if (h < acc) { c[i] = BY[k].id; break; }
      }
    }
    const topAt = (x, z) => { let y = H - 2; while (y > 1 && c[idx(x, y, z)] === 0) y--; return y; };
    const setIf = (X, Y, Z, v) => { if (!inside(X, Y, Z)) return; const i = idx(X, Y, Z); const o = c[i]; if (o === 0 || BLOCKS[o].plant) c[i] = v; };
    // mossy boulders on hillsides and in the dry country
    for (let b = 0; b < Math.round(70 * AREA); b++) {
      const x = 4 + Math.floor(r() * (W - 8)), z = 4 + Math.floor(r() * (D - 8));
      if (inGrid(x, z, 4)) continue;
      const y = topAt(x, z), g = c[idx(x, y, z)];
      if (g !== BY.grass.id && g !== BY.stone.id && g !== BY.sand.id) continue;
      const rad = 1 + r() * 1.6;
      for (let dy = -1; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy * 1.6 + dz * dz > rad * rad + r() * 0.8) continue;
        const i = idx(x + dx, y + dy, z + dz);
        if (y + dy > 0 && (c[i] === 0 || BLOCKS[c[i]].plant || c[i] === BY.grass.id || c[i] === BY.dirt.id)) c[i] = dy > 0 && r() < 0.2 ? BY.gravel.id : BY.stone.id;
      }
    }
    // grass tufts and wildflowers: meadows bloom in patches, dry country is all tall grass
    const flowers = [BY.poppy, BY.daisy, BY.bluebell, BY.sunbloom];
    for (let z = 1; z < D - 1; z++) for (let x = 1; x < W - 1; x++) {
      if (inGrid(x, z, 1)) continue;
      const top = Math.round(heights[x + W * z]);
      if (top + 1 >= H || c[idx(x, top, z)] !== BY.grass.id || c[idx(x, top + 1, z)]) continue;
      const warm = warmA[x + W * z], wet = wetA[x + W * z];
      const h = hash3(x, 3, z, S + 211), patch = fbm(x / 9, z / 9, S + 31, 2);
      const meadow = sstep(0.35, 0.6, wet) * sstep(0.25, 0.5, warm) * sstep(0.5, 0.68, patch);
      const grassy = 0.08 + patch * 0.12 + sstep(0.55, 0.85, warm) * 0.18;
      if (h < grassy) c[idx(x, top + 1, z)] = BY.tuft.id;
      else if (h > 0.985 - patch * 0.02 - meadow * 0.16) {
        // one colour per little patch, so meadows come in drifts, not confetti
        const pick = (hash3(Math.floor(x / 5), 5, Math.floor(z / 5), S + 212) * 4 + (h > 0.995 ? 1 : 0)) | 0;
        c[idx(x, top + 1, z)] = (warm < 0.3 ? BY.bluebell : flowers[pick % 4]).id;
      }
    }
    // trees: what grows depends on the climate
    const leaf = BY.leaves.id, log = BY.log.id;
    const blob = (x, y, z, rx, ry, rz, keep) => {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
        const q = (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2;
        if (q > 1 || (q > 0.62 && r() > keep)) continue;
        setIf(x + dx, y + dy, z + dz, leaf);
      }
    };
    const TREES = {
      oak(x, y, z) {
        const th = 4 + Math.floor(r() * 3);
        for (let k = 1; k <= th; k++) c[idx(x, y + k, z)] = log;
        for (let dy = th - 2; dy <= th + 1; dy++) {
          const rad = dy >= th ? 1 : 2;
          for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) {
            if (Math.abs(dx) === rad && Math.abs(dz) === rad && (dy === th + 1 || r() < 0.5)) continue;
            setIf(x + dx, y + dy, z + dz, leaf);
          }
        }
        return th + 2;
      },
      // a big old tree: thick crown in lumps, a couple of side branches
      bigOak(x, y, z) {
        const th = 6 + Math.floor(r() * 3);
        for (let k = 1; k <= th; k++) c[idx(x, y + k, z)] = log;
        blob(x, y + th, z, 3.2, 2.3, 3.2, 0.55);
        for (let b = 0; b < 2; b++) {
          const a = r() * Math.PI * 2, bx = Math.round(Math.cos(a) * 2), bz = Math.round(Math.sin(a) * 2), by = th - 2 - b;
          setIf(x + Math.sign(bx), y + by, z + Math.sign(bz), log); c[idx(x + Math.sign(bx), y + by, z + Math.sign(bz))] = log;
          blob(x + bx * 1.5 | 0, y + by + 1, z + bz * 1.5 | 0, 2.2, 1.5, 2.2, 0.5);
        }
        return th + 3;
      },
      // tall and thin with a small high crown
      slim(x, y, z) {
        const th = 6 + Math.floor(r() * 3);
        for (let k = 1; k <= th; k++) c[idx(x, y + k, z)] = log;
        blob(x, y + th, z, 1.6, 2.2, 1.6, 0.6);
        return th + 3;
      },
      // a pointed evergreen: rings of leaves that shrink toward the tip
      pine(x, y, z) {
        const th = 7 + Math.floor(r() * 5), R = th > 9 ? 3 : 2;
        for (let k = 1; k < th; k++) c[idx(x, y + k, z)] = log;
        // tiers: each one a bit narrower, every other layer pulled in, a point on top
        for (let dy = 3; dy <= th + 1; dy++) {
          const f = (th + 1 - dy) / (th - 2);
          let rr = Math.round(f * R + 0.3) - ((th - dy) % 2 ? 1 : 0);
          rr = dy >= th ? 0 : Math.max(1, rr); // the trunk never pokes out between tiers
          for (let dz = -rr; dz <= rr; dz++) for (let dx = -rr; dx <= rr; dx++) {
            if (Math.abs(dx) + Math.abs(dz) > rr + (rr > 1 ? 1 : 0)) continue;
            setIf(x + dx, y + dy, z + dz, leaf);
          }
        }
        return th + 2;
      },
      // flat-topped and wide, leaning, for the dry grassland
      flat(x, y, z) {
        const th = 4 + Math.floor(r() * 2), lx = r() < 0.5 ? 1 : -1, lz = r() < 0.5 ? 1 : 0;
        let X = x, Z = z;
        for (let k = 1; k <= th; k++) { if (k === th - 1) { X += lx; Z += lz; } c[idx(X, y + k, Z)] = log; }
        for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
          const q = dx * dx + dz * dz;
          if (q > 10 || (q > 7 && r() < 0.5)) continue;
          setIf(X + dx, y + th + 1, Z + dz, leaf);
          if (q <= 3) setIf(X + dx, y + th + 2, Z + dz, leaf);
        }
        return th + 3;
      },
      bush(x, y, z) { blob(x, y + 1, z, 1.3 + r() * 0.6, 1, 1.3 + r() * 0.6, 0.5); return 2; },
    };
    // how thick the trees are (0..1) and which kinds, for each climate
    function pickTree(warm, wet, dense) {
      const u = r();
      if (warm < 0.32) return u < 0.85 ? "pine" : u < 0.95 ? "slim" : "bush";
      if (warm > 0.66 && wet < 0.42) return u < 0.55 ? "flat" : u < 0.8 ? "bush" : "oak";
      if (wet > 0.58) return dense > 0.7 && u < 0.3 ? "bigOak" : u < 0.6 ? "oak" : u < 0.8 ? "slim" : u < 0.9 ? "bigOak" : "bush";
      return u < 0.55 ? "oak" : u < 0.7 ? "slim" : u < 0.8 ? "bigOak" : "bush";
    }
    for (let t = 0; t < Math.round(1700 * AREA); t++) {
      const x = 4 + Math.floor(r() * (W - 8)), z = 4 + Math.floor(r() * (D - 8));
      if (inGrid(x, z, 2)) continue;
      const y = topAt(x, z);
      if (c[idx(x, y, z)] !== BY.grass.id) continue;
      const warm = warmA[x + W * z], wet = wetA[x + W * z];
      // forests are groves: a patch noise, pushed up where it's wet, down where it's dry
      const dense = fbm(x / 30, z / 30, S + 55, 2) + (wet - 0.5) * 0.35 - sstep(0.6, 0.9, warm) * 0.12;
      if (dense < 0.45 && r() > 0.07) continue;
      const kind = pickTree(warm, wet, dense);
      if (y + 14 >= H) continue;
      // keep trunks apart
      let near = false;
      for (let dz = -2; dz <= 2 && !near; dz++) for (let dx = -2; dx <= 2; dx++) if (c[idx(x + dx, y + 1, z + dz)] === log) { near = true; break; }
      if (near) continue;
      if (kind !== "bush") c[idx(x, y, z)] = BY.dirt.id;
      TREES[kind](x, y, z);
    }
    // the grid: paths, plot pads and the town square
    for (let z = GRID0 - 2; z <= GRID0 + GSPAN + 1; z++) for (let x = GRID0 - 2; x <= GRID0 + GSPAN + 1; x++) {
      for (let y = PLAZA; y < H; y++) c[idx(x, y, z)] = 0;
      for (let y = PLAZA - 4; y < PLAZA - 1; y++) c[idx(x, y, z)] = BY.dirt.id;
      for (let y = 1; y < PLAZA - 4; y++) if (!c[idx(x, y, z)] || c[idx(x, y, z)] === BY.water.id) c[idx(x, y, z)] = BY.stone.id;
      const town = x >= TOWN.x0 && x <= TOWN.x1 && z >= TOWN.z0 && z <= TOWN.z1;
      c[idx(x, PLAZA - 1, z)] = town ? BY.town_cobble.id : BY.path.id;
    }
    for (const p of PLOTS) {
      for (let z = p.z0; z <= p.z1; z++) for (let x = p.x0; x <= p.x1; x++) c[idx(x, PLAZA - 1, z)] = BY.grass.id;
      for (const [x, z] of [[p.x0 - 1, p.z0 - 1], [p.x1 + 1, p.z0 - 1], [p.x0 - 1, p.z1 + 1], [p.x1 + 1, p.z1 + 1]]) c[idx(x, PLAZA, z)] = BY.plot_post.id;
    }
    // town: market stall, trade board, crate shrine, lamps
    const T0 = TOWN.x0, Z0 = TOWN.z0;
    const put = (x, y, z, k) => { c[idx(T0 + x, PLAZA + y, Z0 + z)] = BY[k].id; };
    for (let x = 3; x <= 7; x++) for (let y = 0; y < 2; y++) put(x, y, 4, "stall");
    for (let x = 12; x <= 16; x++) for (let y = 0; y < 3; y++) put(x, y, 4, "board");
    for (let z = 13; z <= 15; z++) for (let x = 9; x <= 11; x++) put(x, 0, z, "altar");
    put(10, 1, 14, "altar");
    for (const [x, z] of [[0, 0], [19, 0], [0, 19], [19, 19], [9, 6], [9, 10]]) { put(x, 0, z, "lamp_post"); put(x, 1, z, "lamp_post"); }
    return c;
  }

  // ---------- market (raw materials, prices drift and dip when sold) ----------
  function Market(seed) {
    this.mult = new Map();
    this.seed = seed;
    for (const b of SELLABLE) this.mult.set(b.id, 1);
  }
  Market.prototype.price = function (id, now) {
    const b = BLOCKS[id];
    if (!b || !b.sell) return 0;
    const wave = 1 + 0.18 * Math.sin((now || Date.now()) / 600000 + id * 1.7);
    return Math.max(1, Math.round(b.sell * wave * (this.mult.get(id) || 1)));
  };
  Market.prototype.sell = function (id, n, now) {
    let coins = 0;
    for (let k = 0; k < n; k++) {
      coins += this.price(id, now);
      this.mult.set(id, Math.max(0.45, (this.mult.get(id) || 1) * 0.993));
    }
    return coins;
  };
  Market.prototype.tick = function (dt) { for (const [id, m] of this.mult) this.mult.set(id, m + (1 - m) * Math.min(1, dt / 240)); };
  Market.prototype.table = function (now) { const t = {}; for (const b of SELLABLE) t[b.id] = this.price(b.id, now); return t; };

  // ---------- inventory helpers (on a player record: inv = [[id, n] | 0 ...]) ----------
  function cleanInv(inv) {
    const out = new Array(INV).fill(0);
    if (!Array.isArray(inv)) return out;
    for (let k = 0; k < INV; k++) {
      const s = inv[k];
      if (Array.isArray(s) && BLOCKS[s[0] | 0] && (s[0] | 0) > 0 && !BLOCKS[s[0] | 0].fixed && BLOCKS[s[0] | 0].cat !== "fixed" && (s[1] | 0) > 0) out[k] = [s[0] | 0, Math.min(STACK, s[1] | 0)];
    }
    return out;
  }
  function count(inv, id) { let n = 0; for (const s of inv) if (s && s[0] === id) n += s[1]; return n; }
  function room(inv, id) { let n = 0; for (const s of inv) n += !s ? STACK : s[0] === id ? STACK - s[1] : 0; return n; }
  function give(inv, id, n) {
    for (const s of inv) if (n > 0 && s && s[0] === id && s[1] < STACK) { const m = Math.min(n, STACK - s[1]); s[1] += m; n -= m; }
    for (let k = 0; k < inv.length && n > 0; k++) if (!inv[k]) { const m = Math.min(n, STACK); inv[k] = [id, m]; n -= m; }
    return n; // left over
  }
  function take(inv, id, n) {
    if (count(inv, id) < n) return false;
    for (let k = inv.length - 1; k >= 0 && n > 0; k--) {
      const s = inv[k];
      if (!s || s[0] !== id) continue;
      const m = Math.min(n, s[1]); s[1] -= m; n -= m;
      if (!s[1]) inv[k] = 0;
    }
    return true;
  }
  // a list of [id, n] (an offer) folded into one count per id
  function bundle(list) {
    const m = new Map();
    if (Array.isArray(list)) for (const e of list.slice(0, 12)) {
      if (!Array.isArray(e)) continue;
      const id = e[0] | 0, n = e[1] | 0;
      if (id > 0 && BLOCKS[id] && !BLOCKS[id].fixed && n > 0) m.set(id, Math.min(999, (m.get(id) || 0) + n));
    }
    return m;
  }

  // can a saved build go into cell i: air, water, a plant, or untouched
  // natural ground (never anything someone placed or dug)
  function packFree(world, i) {
    const cur = world.cells[i], b = BLOCKS[cur];
    if (!cur || cur === BY.water.id || b.plant) return true;
    return cur === world.base[i] && !b.fixed && b.cat !== "fixed";
  }
  // like bundle, for a saved build's whole block list
  function bundleAll(list) {
    const m = new Map();
    if (Array.isArray(list)) for (const e of list.slice(0, 400)) {
      if (!Array.isArray(e)) continue;
      const id = e[0] | 0, n = e[1] | 0;
      if (id > 0 && BLOCKS[id] && !BLOCKS[id].fixed && BLOCKS[id].cat !== "fixed" && n > 0) m.set(id, Math.min(PACK_MAX, (m.get(id) || 0) + n));
    }
    return m;
  }

  function rollCrate(kind, rnd) {
    const c = CRATES[kind] || CRATES.basic;
    let t = rnd() * 100, r = 0;
    for (; r < 4; r++) { if (t < c.odds[r]) break; t -= c.odds[r]; }
    const pool = BY_RARITY[r];
    const b = pool[Math.floor(rnd() * pool.length)];
    const n = [12, 8, 5, 3, 1][r];
    // a little shop bonus with every crate
    const sb = SHOP[Math.floor(rnd() * SHOP.length)];
    return { id: b.id, n, rarity: r, bonus: [sb.id, 6 + Math.floor(rnd() * 10)] };
  }

  // ---------- the hub: everything that happens in the shared world ----------
  // Transport-free: `out.all(ev, data, exceptId, volatile)` and `out.one(id, ev, data)`
  // are given by the server (socket.io) or the browser (offline fallback).
  function Hub(opts) {
    this.world = opts.world;
    this.market = opts.market;
    this.out = opts.out;
    this.rand = mulberry((opts.world.seed ^ 0x9e3779b9) | 0);
    this.players = new Map();   // secret id -> record
    this.byPub = new Map();     // public id -> secret id
    this.pending = [];          // block changes not sent yet [i, v, ...]
    this.listings = [];         // trade board
    this.orders = [];           // wanted orders { oid, buyer, name, id, n, each, at }
    this.deliveries = new Map(); // player id -> [[id, n], ...] blocks waiting for them
    this.sales = [];            // recent trade board sales { id, n, each, at }, newest first
    this.nextOid = 1;
    this.onSave = opts.onSave || null; // persist hook for orders / deliveries / sales
    this.payouts = new Map();   // seller id -> coins waiting for them
    this.trades = new Map();    // trade id -> trade
    this.asks = new Map();      // target id -> Map(from id -> time)
    this.nextPub = 1;
    this.nextTrade = 1;
    this.nextLid = 1;
    this.t = 0; this.tMarket = 0; this.tBoard = 0;
    this.onListings = opts.onListings || null; // persist hook
    this.onPayouts = opts.onPayouts || null;
    this.filter = opts.filter || null;         // (text) -> true if it must not be said
  }
  const near = (p, x, y, z) => { const dx = x + 0.5 - p.x, dy = y + 0.5 - (p.y + 1.5), dz = z + 0.5 - p.z; return dx * dx + dy * dy + dz * dz <= (REACH + 1) * (REACH + 1); };

  Hub.prototype.pubList = function () {
    const out = [];
    for (const p of this.players.values()) if (p.online) out.push({ id: p.pub, name: p.name, look: p.look, x: p.x, y: p.y, z: p.z, yaw: p.yaw, held: p.held || 0, plot: p.plot, away: !!p.away });
    return out;
  };
  Hub.prototype.plotMeta = function () { return this.world.plots.map((p) => ({ name: p.owner ? p.name : "" })); };
  Hub.prototype.board = function () {
    const rows = [];
    this.world.plots.forEach((p, k) => { if (p.owner) rows.push({ k, name: p.name, v: this.world.plotValue(k) }); });
    rows.sort((a, b) => b.v - a.v);
    return rows.slice(0, 8);
  };
  Hub.prototype.publicListings = function () {
    return this.listings.map((l) => ({ lid: l.lid, id: l.id, n: l.n, price: l.price, name: l.name, mine: false, seller: l.seller }));
  };
  Hub.prototype.sendListings = function (toId) {
    const list = this.listings.map((l) => ({ lid: l.lid, id: l.id, n: l.n, price: l.price, name: l.name, at: l.at }));
    const orders = this.orders.map((o) => ({ oid: o.oid, id: o.id, n: o.n, each: o.each, name: o.name, at: o.at }));
    const guide = this.guide(), sales = this.sales.slice(0, 12);
    const one = (id) => this.out.one(id, "listings", { list, mine: this.listings.filter((l) => l.seller === id).map((l) => l.lid), orders, myOrders: this.orders.filter((o) => o.buyer === id).map((o) => o.oid), guide, sales, mail: this.mailCount(id) });
    if (toId) one(toId);
    else for (const p of this.players.values()) if (p.online) one(p.id);
  };
  // what a block has really sold for lately: the median price per block of its last few board sales
  Hub.prototype.guide = function () {
    const by = new Map();
    for (const s of this.sales) { const a = by.get(s.id) || []; if (a.length < 8) a.push(s.each); by.set(s.id, a); }
    const g = {};
    for (const [id, a] of by) { const b = a.slice().sort((x, y) => x - y); g[id] = Math.max(1, Math.round(b[b.length >> 1])); }
    return g;
  };
  Hub.prototype.logSale = function (id, n, coins, now) {
    this.sales.unshift({ id, n, each: Math.round((coins / n) * 10) / 10, at: now });
    if (this.sales.length > 120) this.sales.length = 120;
    this.save("sales");
  };
  Hub.prototype.save = function (k) {
    if (!this.onSave) return;
    if (k === "orders") this.onSave(k, { list: this.orders, next: this.nextOid });
    else if (k === "deliveries") this.onSave(k, [...this.deliveries]);
    else if (k === "sales") this.onSave(k, this.sales);
  };
  // blocks waiting for a player (a filled wanted order, or a listing that fell off the board)
  Hub.prototype.mailCount = function (id) { let n = 0; for (const [, k] of this.deliveries.get(id) || []) n += k; return n; };
  Hub.prototype.mail = function (id, v, n) {
    const a = this.deliveries.get(id) || [];
    const e = a.find((x) => x[0] === v);
    if (e) e[1] += n; else a.push([v, n]);
    this.deliveries.set(id, a.slice(0, 60));
    this.save("deliveries");
  };
  // hand over as much waiting mail as fits in the bag
  Hub.prototype.claim = function (p) {
    const a = this.deliveries.get(p.id);
    if (!a || !a.length) return 0;
    let got = 0;
    const left = [];
    for (const [v, n] of a) { const r = give(p.inv, v, n); got += n - r; if (r > 0) left.push([v, r]); }
    if (left.length) this.deliveries.set(p.id, left); else this.deliveries.delete(p.id);
    if (got) this.save("deliveries");
    return got;
  };
  // pay a player, online or not
  Hub.prototype.pay = function (id, coins) {
    const s = this.players.get(id);
    if (s && s.online) { s.coins += coins; this.sendInv(s); return true; }
    this.payouts.set(id, (this.payouts.get(id) || 0) + coins);
    if (this.onPayouts) this.onPayouts(id, this.payouts.get(id));
    return false;
  };
  Hub.prototype.sendInv = function (p) { this.out.one(p.id, "inv", { inv: p.inv, coins: p.coins }); };

  Hub.prototype.join = function (data) {
    const id = String((data && data.id) || "");
    if (!/^[a-z0-9]{8,40}$/.test(id)) return { ok: false, err: "Bad save id." };
    const now = Date.now();
    let p = this.players.get(id);
    const kept = !!p;
    if (!p) {
      p = { id, pub: "p" + this.nextPub++, plot: -1, inv: cleanInv(data.inv), coins: Math.max(0, Math.min(1e7, Math.floor(Number(data.coins) || 0))), daily: Math.max(0, Number(data.daily) || 0), streak: Math.max(0, Math.min(365, data.streak | 0)) };
      this.players.set(id, p);
      this.byPub.set(p.pub, id);
    }
    p.name = String((data && data.name) || "Glint").replace(/[^\w .'-]/g, "").slice(0, 16) || "Glint";
    p.look = String((data && data.look) || "classic").slice(0, 20);
    const wasAway = kept && p.away;
    p.online = true; p.last = now; p.held = 0; p.away = false;
    // back after a blip: the browser kept walking, so allow for the time away
    p.posAt = kept && p.posAt ? Math.min(p.posAt, now - 1000) : now;
    // a plot: the one this player held this boot, else a free one, else one left by someone gone 10+ min
    if (p.plot < 0) {
      let k = this.world.plots.findIndex((pl) => !pl.owner);
      if (k < 0) {
        let best = -1, bestT = Infinity;
        this.world.plots.forEach((pl, j) => { const o = this.players.get(pl.owner); if (o && !o.online && now - o.last > 600e3 && o.last < bestT) { best = j; bestT = o.last; } });
        if (best >= 0) { const o = this.players.get(this.world.plots[best].owner); if (o) o.plot = -1; this.world.clearPlot(best); this.flushAll(); k = best; }
      }
      if (k >= 0) {
        p.plot = k;
        this.world.plots[k].owner = id;
        this.world.plots[k].name = p.name;
        // the build this browser carries goes back up whenever the player gets a
        // plot: on a fresh boot, and also after their old one was handed on
        // while they were away (it used to come back empty then)
        if (data.base) { this.world.stamp(k, data.base); this.flushAll(); }
      }
    } else this.world.plots[p.plot].name = p.name;
    const pl = p.plot >= 0 ? PLOTS[p.plot] : null;
    if (!kept || p.x == null) {
      const sx = pl ? pl.x0 + PLOT / 2 : TOWN.x0 + 10, sz = pl ? pl.z0 - 1.5 : TOWN.z0 + 10;
      p.x = sx; p.z = sz; p.y = this.world.ground(Math.floor(sx), Math.floor(sz)); p.yaw = 0;
    }
    // coins from trade board sales while away
    let paid = 0;
    // the server's disk was wiped (a new epoch): give back blocks this player had listed
    if (!kept && this.epoch && data.epoch && data.epoch !== this.epoch && Array.isArray(data.listed)) {
      for (const l of data.listed.slice(0, LIST_MAX)) {
        const v = l && l.id | 0, n = Math.max(0, Math.min(STACK, l && l.n | 0));
        if (v > 0 && BLOCKS[v] && !BLOCKS[v].fixed && n > 0) give(p.inv, v, n);
      }
    }
    // ...and the coins put up for wanted orders
    if (!kept && this.epoch && data.epoch && data.epoch !== this.epoch) p.coins += Math.max(0, Math.min(ORDER_MAX * ORDER_EACH_MAX, Math.floor(+data.ordered || 0)));
    if (this.payouts.has(id)) { paid = this.payouts.get(id); p.coins += paid; this.payouts.delete(id); if (this.onPayouts) this.onPayouts(id, 0); }
    const mailed = this.claim(p);
    this.out.all("pjoin", { id: p.pub, name: p.name, look: p.look, x: p.x, y: p.y, z: p.z, yaw: p.yaw || 0, plot: p.plot, back: !!wasAway }, id);
    this.out.all("plots", this.plotMeta(), id);
    return {
      ok: true, me: p.pub, seed: this.world.seed, diffs: this.world.diffs(), plot: p.plot, kept,
      x: p.x, y: p.y, z: p.z, inv: p.inv, coins: p.coins, daily: p.daily, streak: p.streak, paid, mailed, mail: this.mailCount(id),
      orders: this.orders.map((o) => ({ oid: o.oid, id: o.id, n: o.n, each: o.each, name: o.name, at: o.at })),
      myOrders: this.orders.filter((o) => o.buyer === id).map((o) => o.oid), guide: this.guide(), sales: this.sales.slice(0, 12),
      plots: this.plotMeta(), market: this.market.table(), board: this.board(),
      players: this.pubList().filter((q) => q.id !== p.pub),
      listings: this.listings.map((l) => ({ lid: l.lid, id: l.id, n: l.n, price: l.price, name: l.name, at: l.at })),
      mine: this.listings.filter((l) => l.seller === id).map((l) => l.lid), epoch: this.epoch || "",
    };
  };
  Hub.prototype.leave = function (id) {
    const p = this.players.get(id);
    if (!p) return;
    p.online = false; p.last = Date.now();
    for (const [tid, t] of this.trades) if (t.a === id || t.b === id) this.endTrade(tid, "left");
    this.asks.delete(id);
    this.out.all("pleave", { id: p.pub }, id);
  };
  // the connection dropped: keep the player (and any trade) for a short grace
  // period, so a wifi blip doesn't make them vanish and pop back in for everyone
  Hub.prototype.away = function (id) {
    const p = this.players.get(id);
    if (!p || !p.online || p.away) return;
    p.away = true; p.last = Date.now();
    this.out.all("paway", { id: p.pub }, id);
  };
  Hub.prototype.flushAll = function () { /* world diffs go out with the next tick */ this.needFull = true; };

  Hub.prototype.canEdit = function (p, x, y, z, placing) {
    if (!inside(x, y, z) || y < 1) return "Out of the world.";
    const k = plotAt(x, y, z);
    if (k >= 0) return k === p.plot ? "" : "That's " + (this.world.plots[k].name || "someone") + "'s plot.";
    if (inTown(x, z)) return "The town square is protected.";
    if (inGrid(x, z)) return placing ? "Build on your own plot, or out in the wild." : "Keep the paths clear.";
    return "";
  };

  Hub.prototype.handle = function (id, ev, d) {
    const p = this.players.get(id);
    if (!p || !p.online) return { ok: false, err: "" };
    d = d || {};
    const now = Date.now();
    p.last = now;
    switch (ev) {
      case "pos": {
        const x = +d.x, y = +d.y, z = +d.z;
        if (![x, y, z].every(Number.isFinite)) return;
        // walking, sprinting and falling all fit in this; a teleport needs "warp".
        // A lag spike stretches the allowance, so a laggy player isn't stuck.
        const gap = Math.min(4, Math.max(0.1, (now - (p.posAt || now)) / 1000));
        p.posAt = now;
        const far = Math.hypot(x - p.x, z - p.z), fall = Math.abs(y - p.y);
        if (far > 3 + 11 * gap || fall > 4 + 42 * gap) { this.out.one(id, "snap", { x: p.x, y: p.y, z: p.z }); return; }
        const nx = Math.max(0, Math.min(W, x)), ny = Math.max(-5, Math.min(H + 5, y)), nz = Math.max(0, Math.min(D, z));
        const yaw = +d.yaw || 0, pitch = +d.pitch || 0, held = BLOCKS[d.held | 0] ? d.held | 0 : 0;
        if (nx !== p.x || ny !== p.y || nz !== p.z || yaw !== p.yaw || pitch !== p.pitch || held !== p.held) p.moved = true;
        p.x = nx; p.y = ny; p.z = nz; p.yaw = yaw; p.pitch = pitch; p.held = held;
        if (p.emote && (far > 0.4 || fall > 0.6)) p.emote = ""; // walking off ends a sit or a dance
        return;
      }
      case "warp": {
        // home, town, a friend (next to them) or someone's plot (its front path)
        let sx, sz, sy = null, face = null;
        if (typeof d.to === "string" && d.to.startsWith("p:")) {
          const o = this.players.get(this.byPub.get(d.to.slice(2)));
          if (!o || !o.online || o === p) return { ok: false, err: "They've left." };
          const a = this.rand() * Math.PI * 2;
          sx = Math.max(1, Math.min(W - 2, o.x + Math.sin(a) * 1.6)); sz = Math.max(1, Math.min(D - 2, o.z + Math.cos(a) * 1.6));
          const g = this.world.ground(Math.floor(sx), Math.floor(sz));
          // stand next to them if there's room, else right where they are
          sy = Math.abs(g - o.y) <= 2 ? g : o.y;
          if (sy === o.y && g !== o.y) { sx = o.x; sz = o.z; }
          face = { x: o.x, z: o.z };
        } else if (typeof d.to === "string" && d.to.startsWith("plot:")) {
          const k = d.to.slice(5) | 0, pl = PLOTS[k];
          if (!pl) return { ok: false };
          sx = pl.x0 + PLOT / 2; sz = pl.z0 - 1.5; face = { x: sx, z: pl.z0 + PLOT / 2 };
        } else {
          const to = d.to === "home" && p.plot >= 0 ? PLOTS[p.plot] : null;
          sx = to ? to.x0 + PLOT / 2 : TOWN.x0 + 10; sz = to ? to.z0 - 1.5 : TOWN.z0 + 8.5;
        }
        p.x = sx; p.z = sz; p.y = sy != null ? sy : this.world.ground(Math.floor(sx), Math.floor(sz));
        p.posAt = now; p.moved = true; p.emote = "";
        return { ok: true, x: p.x, y: p.y, z: p.z, face };
      }
      case "break": {
        const x = d.x | 0, y = d.y | 0, z = d.z | 0;
        if (!inside(x, y, z)) return { ok: false };
        const i = idx(x, y, z), cur = this.world.cells[i], b = BLOCKS[cur];
        if (!cur || b.fixed || b.cat === "fixed") return { ok: false, err: cur ? "That can't be broken." : "" };
        if (!near(p, x, y, z)) return { ok: false, err: "Too far away." };
        const why = this.canEdit(p, x, y, z, false);
        if (why) return { ok: false, err: why };
        // pacing: a block needs its break time (a little slack for lag)
        // a small time bank, so two breaks that arrive together after a lag spike both count
        p.breakBank = Math.min(1500, (p.breakBank === undefined ? 1500 : p.breakBank) + (p.breakAt ? now - p.breakAt : 1500));
        p.breakAt = now;
        const cost = b.hard * 600;
        if (p.breakBank < cost) return { ok: false, err: "" };
        p.breakBank -= cost;
        const dropKey = b.drop === undefined ? b.key : b.drop;
        const drop = dropKey ? BY[dropKey] : null;
        if (drop && give(p.inv, drop.id, 1) > 0) return { ok: false, err: "Your bag is full." };
        this.world.setI(i, 0);
        this.pending.push(i, 0);
        if (y + 1 < H && BLOCKS[this.world.cells[idx(x, y + 1, z)]].plant) { this.world.setI(idx(x, y + 1, z), 0); this.pending.push(idx(x, y + 1, z), 0); }
        // water flows into the hole from beside or above
        for (const [ax, ay, az] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]) {
          if (this.world.get(x + ax, y + ay, z + az) === BY.water.id && y <= SEA && plotAt(x, y, z) < 0) { this.world.setI(i, BY.water.id); this.pending.push(i, BY.water.id); break; }
        }
        this.sendInv(p);
        return { ok: true, drop: drop ? drop.id : 0 };
      }
      case "place": {
        const x = d.x | 0, y = d.y | 0, z = d.z | 0, v = d.id | 0;
        const b = BLOCKS[v];
        if (!b || !v || b.fixed || b.cat === "fixed" || !inside(x, y, z)) return { ok: false };
        const i = idx(x, y, z), cur = this.world.cells[i];
        if (cur && cur !== BY.water.id && !BLOCKS[cur].plant) return { ok: false, err: "" };
        if (b.plant && !BLOCKS[this.world.get(x, y - 1, z)].solid) return { ok: false, err: "Plants need ground under them." };
        if (!near(p, x, y, z)) return { ok: false, err: "Too far away." };
        const why = this.canEdit(p, x, y, z, true);
        if (why) return { ok: false, err: why };
        for (const q of this.players.values()) {
          if (!q.online || !b.solid) continue;
          if (x + 1 > q.x - 0.3 && x < q.x + 0.3 && z + 1 > q.z - 0.3 && z < q.z + 0.3 && y + 1 > q.y && y < q.y + 1.8) return { ok: false, err: q.id === id ? "" : "Someone's standing there." };
        }
        if (!take(p.inv, v, 1)) return { ok: false, err: "You're out of that block." };
        this.world.setI(i, v);
        this.pending.push(i, v);
        this.sendInv(p);
        return { ok: true };
      }
      case "placePack": {
        // a saved build (one the world lost: a wild build after a restart, or a
        // plot build with no plot free) put back where the player chose.
        // All of it fits or none of it goes down.
        const cells = Array.isArray(d.cells) ? d.cells : [];
        if (!cells.length || cells.length > PACK_MAX) return { ok: false, err: "That build is too big to place." };
        const out = [], seen = new Set();
        let cx = 0, cy = 0, cz = 0;
        for (const c of cells) {
          if (!Array.isArray(c)) return { ok: false };
          const x = c[0] | 0, y = c[1] | 0, z = c[2] | 0, v = c[3] | 0, b = BLOCKS[v];
          if (!b || !v || b.fixed || b.cat === "fixed") return { ok: false };
          if (!inside(x, y, z) || y < 1) return { ok: false, err: "Part of it would be outside the world." };
          const i = idx(x, y, z);
          if (seen.has(i)) continue;
          seen.add(i);
          if (!packFree(this.world, i)) return { ok: false, err: "Something's in the way. Find an open spot." };
          const why = this.canEdit(p, x, y, z, true);
          if (why) return { ok: false, err: why };
          for (const q of this.players.values()) {
            if (!q.online || !b.solid) continue;
            if (x + 1 > q.x - 0.3 && x < q.x + 0.3 && z + 1 > q.z - 0.3 && z < q.z + 0.3 && y + 1 > q.y && y < q.y + 1.8) return { ok: false, err: q.id === id ? "Step out of the way first." : "Someone's standing there." };
          }
          out.push(i, v); cx += x; cy += y; cz += z;
        }
        const n = out.length / 2;
        const ax = cx / n, ay = cy / n, az = cz / n;
        if ((ax - p.x) ** 2 + (ay - p.y) ** 2 + (az - p.z) ** 2 > PACK_NEAR * PACK_NEAR) return { ok: false, err: "Walk closer to where it goes." };
        for (let k = 0; k < out.length; k += 2) { this.world.setI(out[k], out[k + 1]); this.pending.push(out[k], out[k + 1]); }
        return { ok: true, n };
      }
      case "unpack": {
        // a saved build taken apart into the bag
        const m = bundleAll(d.items);
        let total = 0;
        for (const [v, n] of m) total += n;
        if (!total || total > PACK_MAX) return { ok: false };
        const inv = p.inv.map((s) => (s ? s.slice() : 0));
        for (const [v, n] of m) if (give(inv, v, n) > 0) return { ok: false, err: "Your bag doesn't have room for all of it." };
        p.inv = inv;
        this.sendInv(p);
        return { ok: true };
      }
      case "sell": {
        const v = d.id | 0, n = Math.max(1, Math.min(999, d.n | 0));
        const b = BLOCKS[v];
        if (!b || !(b.sell > 0)) return { ok: false, err: "The market doesn't buy that." };
        if (!take(p.inv, v, n)) return { ok: false, err: "You don't have that many." };
        const coins = SELLABLE.includes(b) ? this.market.sell(v, n, now) : b.sell * n;
        p.coins += coins;
        this.sendInv(p);
        return { ok: true, coins, price: this.market.price(v, now) };
      }
      case "buy": {
        const v = d.id | 0, n = Math.max(1, Math.min(99, d.n | 0));
        const b = BLOCKS[v];
        if (!b || b.cat !== "shop") return { ok: false, err: "Not for sale." };
        if (p.coins < b.buy * n) return { ok: false, err: "Not enough coins." };
        if (room(p.inv, v) < n) return { ok: false, err: "Your bag is full." };
        p.coins -= b.buy * n; give(p.inv, v, n);
        this.sendInv(p);
        return { ok: true };
      }
      case "crate": {
        // kind: "daily" (free once a day), "coins" (basic crate), "gem" (paid in trivia gems by the browser)
        let kind = "basic", streak = 0;
        if (d.kind === "daily") {
          if (now - p.daily < DAILY_MS) return { ok: false, err: "Your free crate is still charging." };
          p.streak = now - p.daily < DAILY_MS * 2.4 ? Math.min(365, p.streak + 1) : 1;
          p.daily = now; streak = p.streak;
        } else if (d.kind === "coins") {
          if (p.coins < CRATES.basic.coins) return { ok: false, err: "Not enough coins." };
          p.coins -= CRATES.basic.coins;
        } else if (d.kind === "gem") {
          const g = GEM_CRATES.find((x) => x.gem === (d.gem | 0));
          if (!g) return { ok: false };
          // gems are spent in the browser, so cap how fast gem crates can open
          const cap = g.crate === "epic" ? 4 : g.crate === "rare" ? 8 : 16;
          p.gemLog = (p.gemLog || []).filter((e) => now - e[0] < 3600e3);
          if (p.gemLog.filter((e) => e[1] === g.crate).length >= cap) return { ok: false, err: "That's a lot of crates! Try again in a little while." };
          p.gemLog.push([now, g.crate]);
          kind = g.crate;
        } else return { ok: false };
        const r = rollCrate(kind, this.rand);
        give(p.inv, r.id, r.n); give(p.inv, r.bonus[0], r.bonus[1]);
        let streakCoins = 0;
        if (streak) { streakCoins = Math.min(250, 20 * streak); p.coins += streakCoins; }
        this.sendInv(p);
        if (r.rarity >= 3) this.out.all("shout", { name: p.name, id: r.id, rarity: r.rarity }, id);
        return { ok: true, crate: kind, item: r.id, n: r.n, rarity: r.rarity, bonus: r.bonus, daily: p.daily, streak: p.streak, streakCoins };
      }
      case "list": {
        const v = d.id | 0, n = Math.max(1, Math.min(STACK, d.n | 0)), price = Math.max(1, Math.min(1e6, Math.floor(+d.price || 0)));
        const b = BLOCKS[v];
        if (!b || !v || b.fixed) return { ok: false };
        if (this.listings.filter((l) => l.seller === id).length >= LIST_MAX) return { ok: false, err: `You can have ${LIST_MAX} listings at a time.` };
        if (!take(p.inv, v, n)) return { ok: false, err: "You don't have that many." };
        const l = { lid: this.nextLid++, seller: id, name: p.name, id: v, n, price, at: now };
        this.listings.unshift(l);
        if (this.listings.length > 200) { const old = this.listings.pop(); this.refundListing(old); }
        this.sendInv(p);
        this.sendListings();
        if (this.onListings) this.onListings(this.listings, this.nextLid);
        return { ok: true, lid: l.lid };
      }
      case "unlist": {
        const k = this.listings.findIndex((l) => l.lid === (d.lid | 0) && l.seller === id);
        if (k < 0) return { ok: false, err: "That listing is gone." };
        const [l] = this.listings.splice(k, 1);
        const left = give(p.inv, l.id, l.n);
        if (left > 0) { take(p.inv, l.id, l.n - left); this.listings.splice(k, 0, l); return { ok: false, err: "Make room in your bag first." }; }
        this.sendInv(p);
        this.sendListings();
        if (this.onListings) this.onListings(this.listings, this.nextLid);
        return { ok: true };
      }
      case "buyListing": {
        const k = this.listings.findIndex((l) => l.lid === (d.lid | 0));
        if (k < 0) return { ok: false, err: "Someone beat you to it." };
        const l = this.listings[k];
        if (l.seller === id) return { ok: false, err: "That's your own listing." };
        // buy all of it, or just some (the price is shared out per block, rounded up)
        const n = d.n == null ? l.n : Math.max(1, Math.min(l.n, d.n | 0));
        const cost = n === l.n ? l.price : Math.min(l.price, Math.ceil((l.price * n) / l.n));
        if (n < l.n && l.price - cost < 1) return { ok: false, err: "Buy the whole stack." };
        if (p.coins < cost) return { ok: false, err: "Not enough coins." };
        if (room(p.inv, l.id) < n) return { ok: false, err: "Your bag is full." };
        if (n === l.n) this.listings.splice(k, 1);
        else { l.n -= n; l.price -= cost; }
        p.coins -= cost; give(p.inv, l.id, n);
        const earn = cost - Math.floor(cost * LIST_FEE);
        if (this.pay(l.seller, earn)) this.out.one(l.seller, "sold", { by: p.name, id: l.id, n, coins: earn });
        this.logSale(l.id, n, cost, now);
        this.sendInv(p);
        this.sendListings();
        if (this.onListings) this.onListings(this.listings, this.nextLid);
        return { ok: true, n, cost };
      }
      case "want": {
        // post a wanted order: the coins are held until it's filled or taken down
        const v = d.id | 0, n = Math.max(1, Math.min(STACK, d.n | 0)), each = Math.max(1, Math.min(ORDER_EACH_MAX, Math.floor(+d.each || 0)));
        const b = BLOCKS[v];
        if (!b || !v || b.fixed || b.cat === "fixed") return { ok: false };
        if (this.orders.filter((o) => o.buyer === id).length >= ORDER_MAX) return { ok: false, err: `You can have ${ORDER_MAX} wanted orders at a time.` };
        if (p.coins < n * each) return { ok: false, err: "Not enough coins." };
        p.coins -= n * each;
        const o = { oid: this.nextOid++, buyer: id, name: p.name, id: v, n, each, at: now };
        this.orders.unshift(o);
        if (this.orders.length > 150) { const old = this.orders.pop(); this.pay(old.buyer, old.n * old.each); }
        this.save("orders");
        this.sendInv(p);
        this.sendListings();
        return { ok: true, oid: o.oid };
      }
      case "unwant": {
        const k = this.orders.findIndex((o) => o.oid === (d.oid | 0) && o.buyer === id);
        if (k < 0) return { ok: false, err: "That order is gone." };
        const [o] = this.orders.splice(k, 1);
        p.coins += o.n * o.each;
        this.save("orders");
        this.sendInv(p);
        this.sendListings();
        return { ok: true };
      }
      case "fillOrder": {
        // sell into someone's wanted order: up to what they still want and what you have
        const o = this.orders.find((x) => x.oid === (d.oid | 0));
        if (!o) return { ok: false, err: "Someone filled it first." };
        if (o.buyer === id) return { ok: false, err: "That's your own order." };
        const n = Math.min(o.n, count(p.inv, o.id), Math.max(1, d.n == null ? o.n : d.n | 0));
        if (n < 1) return { ok: false, err: "You don't have any of those." };
        take(p.inv, o.id, n);
        const coins = n * o.each, earn = coins - Math.floor(coins * LIST_FEE);
        p.coins += earn;
        o.n -= n;
        if (o.n <= 0) this.orders.splice(this.orders.indexOf(o), 1);
        const B = this.players.get(o.buyer);
        if (B && B.online && room(B.inv, o.id) >= n) { give(B.inv, o.id, n); this.sendInv(B); this.out.one(B.id, "filled", { by: p.name, id: o.id, n }); }
        else { this.mail(o.buyer, o.id, n); if (B && B.online) this.out.one(B.id, "filled", { by: p.name, id: o.id, n, mail: true }); }
        this.logSale(o.id, n, coins, now);
        this.save("orders");
        this.sendInv(p);
        this.sendListings();
        return { ok: true, n, coins: earn };
      }
      case "claim": {
        const got = this.claim(p);
        this.sendInv(p);
        this.sendListings(id);
        return got ? { ok: true, n: got, left: this.mailCount(id) } : { ok: false, err: this.mailCount(id) ? "Your bag is full." : "Nothing waiting." };
      }
      case "gemCoins": {
        // trivia gems cashed in for coins (gems are spent in the browser, so this is capped per hour)
        const g = d.gem | 0, n = Math.max(1, Math.min(500, d.n | 0));
        if (!(g >= 0 && g < GEM_COINS.length)) return { ok: false };
        const coins = GEM_COINS[g] * n;
        p.gemCoinLog = (p.gemCoinLog || []).filter((e) => now - e[0] < 3600e3);
        const used = p.gemCoinLog.reduce((a, e) => a + e[1], 0);
        if (used + coins > GEM_COIN_CAP) return { ok: false, err: `That's a lot of gems at once! You can cash in ${Math.max(0, GEM_COIN_CAP - used).toLocaleString()} more coins' worth this hour.` };
        p.gemCoinLog.push([now, coins]);
        p.coins += coins;
        this.sendInv(p);
        return { ok: true, coins };
      }
      case "tradeAsk": {
        const to = this.byPub.get(String(d.to || ""));
        const q = to && this.players.get(to);
        if (!q || !q.online || to === id) return { ok: false, err: "They're not here any more." };
        for (const t of this.trades.values()) if (t.a === id || t.b === id) return { ok: false, err: "Finish your other trade first." };
        if (!this.asks.has(to)) this.asks.set(to, new Map());
        const last = this.asks.get(to).get(id);
        if (last && now - last < 5000) return { ok: false, err: "Give them a moment to answer." };
        this.asks.get(to).set(id, now);
        this.out.one(to, "tradeAsk", { from: p.pub, name: p.name });
        return { ok: true };
      }
      case "tradeAnswer": {
        const from = this.byPub.get(String(d.from || ""));
        const q = from && this.players.get(from);
        const ask = this.asks.get(id);
        if (!q || !ask || !ask.has(from) || now - ask.get(from) > 60e3) return { ok: false, err: "That trade offer expired." };
        ask.delete(from);
        if (!d.yes) { this.out.one(from, "tradeNo", { name: p.name }); return { ok: true }; }
        if (!q.online) return { ok: false, err: "They left." };
        for (const t of this.trades.values()) if ([t.a, t.b].includes(id) || [t.a, t.b].includes(from)) return { ok: false, err: "One of you is already trading." };
        const t = { tid: this.nextTrade++, a: from, b: id, offer: { [from]: { items: [], coins: 0 }, [id]: { items: [], coins: 0 } }, ok: {}, at: now };
        this.trades.set(t.tid, t);
        this.sendTrade(t);
        return { ok: true };
      }
      case "tradeOffer": {
        const t = this.tradeOf(id);
        if (!t) return { ok: false, err: "No trade open." };
        const items = [...bundle(d.items)].map(([v, n]) => [v, n]);
        for (const [v, n] of items) if (count(p.inv, v) < n) return { ok: false, err: "You don't have that many." };
        const coins = Math.max(0, Math.min(p.coins, Math.floor(+d.coins || 0)));
        t.offer[id] = { items, coins };
        t.ok = {};
        this.sendTrade(t);
        return { ok: true };
      }
      case "tradeOk": {
        const t = this.tradeOf(id);
        if (!t) return { ok: false, err: "No trade open." };
        t.ok[id] = true;
        if (t.ok[t.a] && t.ok[t.b]) return this.doTrade(t);
        this.sendTrade(t);
        return { ok: true };
      }
      case "tradeCancel": {
        const t = this.tradeOf(id);
        if (t) this.endTrade(t.tid, "cancel", p.name);
        return { ok: true };
      }
      case "order": {
        // the browser rearranged its bag: same things, new slots
        const inv = cleanInv(d.inv);
        const tally = (v) => { const m = new Map(); for (const s of v) if (s) m.set(s[0], (m.get(s[0]) || 0) + s[1]); return m; };
        const a = tally(inv), b = tally(p.inv);
        if (a.size !== b.size) return { ok: false };
        for (const [k, n] of a) if (b.get(k) !== n) return { ok: false };
        p.inv = inv;
        return { ok: true };
      }
      case "goal": return this.goal ? this.goal(p, d, now) : { ok: false };
      case "chat": {
        // a quick line (k) or typed text (t). A small bucket: 4 lines, then one every 1.5s
        p.chatBank = Math.min(4, (p.chatBank === undefined ? 4 : p.chatBank) + (p.chatAt ? (now - p.chatAt) / 1500 : 4));
        if (p.chatBank < 1) return { ok: false, err: "Slow down a little." };
        let msg;
        if (typeof d.t === "string") {
          const t = d.t.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, CHAT_MAX);
          if (!t) return { ok: false };
          if (this.filter && this.filter(t)) return { ok: false, err: "Let's keep it friendly. That didn't send." };
          if (t === p.lastLine && now - p.chatAt < 8000) return { ok: false, err: "You just said that." };
          p.lastLine = t;
          msg = { id: p.pub, name: p.name, t };
        } else {
          const k = d.k | 0;
          if (!QUICK_CHAT[k]) return { ok: false };
          msg = { id: p.pub, name: p.name, k };
        }
        p.chatBank -= 1; p.chatAt = now;
        this.out.all("chat", msg);
        return { ok: true };
      }
      case "emote": {
        const e = EMOTES.find((m) => m.key === d.e);
        if (!e) return { ok: false };
        if (p.emoteAt && now - p.emoteAt < 900) return { ok: false };
        p.emoteAt = now; p.emote = e.key;
        this.out.all("emote", { id: p.pub, e: e.key });
        return { ok: true };
      }
    }
    return { ok: false };
  };
  Hub.prototype.refundListing = function (l) {
    // the oldest listing fell off a full board: its blocks wait for the seller as mail
    const s = this.players.get(l.seller);
    const left = s ? give(s.inv, l.id, l.n) : l.n;
    if (left > 0) this.mail(l.seller, l.id, left);
    if (s && s.online) this.sendInv(s);
  };
  Hub.prototype.tradeOf = function (id) { for (const t of this.trades.values()) if (t.a === id || t.b === id) return t; return null; };
  Hub.prototype.sendTrade = function (t) {
    const A = this.players.get(t.a), B = this.players.get(t.b);
    for (const [me, them] of [[A, B], [B, A]]) {
      if (!me || !me.online) continue;
      this.out.one(me.id, "trade", { tid: t.tid, with: them.name, mine: t.offer[me.id], theirs: t.offer[them.id], okMine: !!t.ok[me.id], okTheirs: !!t.ok[them.id] });
    }
  };
  Hub.prototype.endTrade = function (tid, why, by) {
    const t = this.trades.get(tid);
    if (!t) return;
    this.trades.delete(tid);
    for (const id of [t.a, t.b]) { const q = this.players.get(id); if (q && q.online) this.out.one(id, "tradeEnd", { why, by: by || "" }); }
  };
  Hub.prototype.doTrade = function (t) {
    const A = this.players.get(t.a), B = this.players.get(t.b);
    const oa = t.offer[t.a], ob = t.offer[t.b];
    const has = (P, o) => P.coins >= o.coins && o.items.every(([v, n]) => count(P.inv, v) >= n);
    if (!A || !B || !has(A, oa) || !has(B, ob)) { t.ok = {}; this.sendTrade(t); return { ok: false, err: "Someone no longer has what they offered." }; }
    // room check on copies
    const ai = A.inv.map((s) => (s ? s.slice() : 0)), bi = B.inv.map((s) => (s ? s.slice() : 0));
    for (const [v, n] of oa.items) take(ai, v, n);
    for (const [v, n] of ob.items) take(bi, v, n);
    for (const [v, n] of ob.items) if (give(ai, v, n) > 0) { t.ok = {}; this.sendTrade(t); return { ok: false, err: A.name + "'s bag is too full." }; }
    for (const [v, n] of oa.items) if (give(bi, v, n) > 0) { t.ok = {}; this.sendTrade(t); return { ok: false, err: B.name + "'s bag is too full." }; }
    A.inv = ai; B.inv = bi;
    A.coins += ob.coins - oa.coins; B.coins += oa.coins - ob.coins;
    this.trades.delete(t.tid);
    for (const [me, them, got] of [[A, B, ob], [B, A, oa]]) {
      if (!me.online) continue;
      this.sendInv(me);
      this.out.one(me.id, "tradeDone", { with: them.name, got });
    }
    return { ok: true, done: true };
  };
  Hub.prototype.tick = function (dt) {
    this.t += dt;
    if (this.needFull) { this.needFull = false; this.out.all("full", this.world.diffs()); this.pending = []; }
    if (this.pending.length) { this.out.all("blocks", this.pending); this.pending = []; }
    // positions: only players who moved, plus everyone once a second so a
    // dropped packet (they're sent volatile) never leaves someone frozen
    this.tKey = (this.tKey || 0) + dt;
    const key = this.tKey >= 1;
    if (key) this.tKey = 0;
    const list = [];
    for (const p of this.players.values()) {
      if (!p.online || p.away || !(p.moved || key)) continue;
      p.moved = false;
      list.push(p.pub, Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100, Math.round(p.z * 100) / 100, Math.round((p.yaw || 0) * 100) / 100, Math.round((p.pitch || 0) * 100) / 100, p.held || 0);
    }
    if (list.length) this.out.all("pos", list, null, true);
    this.market.tick(dt);
    this.tMarket += dt; this.tBoard += dt;
    if (this.tMarket > 8) { this.tMarket = 0; this.out.all("market", this.market.table()); }
    if (this.tBoard > 6) { this.tBoard = 0; this.out.all("board", this.board()); }
    // forget stale trade asks
    const now = Date.now();
    for (const [to, m] of this.asks) { for (const [f, at] of m) if (now - at > 60e3) m.delete(f); if (!m.size) this.asks.delete(to); }
  };

  return {
    W, H, D, CH, SEA, PLAZA, CELL, PLOT, GRID0, GN, GSPAN, inGrid, TOWN, PACK_MAX, packFree, PLOTS, REACH, INV, HOTBAR, STACK, START_COINS, DAILY_MS, LIST_MAX, LIST_FEE, ORDER_MAX, ORDER_EACH_MAX, GEM_COINS, GEM_COIN_CAP,
    BLOCKS, BY, RARITY, BY_RARITY, CRATES, GEM_CRATES, STARTER, SHOP, SELLABLE, QUICK_CHAT, EMOTES, CHAT_MAX,
    idx, inside, plotAt, inTown, value, mulberry, World, Market, Hub, generate, climate, hueOf, cleanInv, count, room, give, take, rollCrate,
  };
});
