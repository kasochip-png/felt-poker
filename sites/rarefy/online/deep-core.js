// The Deep: shared rules for Glint's Hideout world. The same file runs in the
// browser and on the server, so both sides agree on the world, what every
// block is, how long it takes to dig, what you find, and what things cost.
//
// IDs are positions in ITEMS and are saved in players' browsers: only ever
// append new entries at the end, never reorder or delete.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.DeepCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------- world shape ----------
  const W = 640, H = 280, T = 16;
  const SURF = 48;                 // row of the grass line
  const TOWN_X0 = 300, TOWN_X1 = 340;
  const PLOT_W = 28, PLOT_UP = 22, PLOT_DOWN = 30;
  const PLOT_Y0 = SURF - PLOT_UP, PLOT_H = PLOT_UP + PLOT_DOWN;
  const SHAFT_X = 333;             // public ladder shaft in town
  const SHAFT_DEPTH = 64;
  const REACH = 5.2;               // tiles from Glint's middle
  const CHEST_SLOTS = 15;
  const INV_SLOTS = 40, HOTBAR = 10;
  // plots alternate right / left of town, nearest first
  const PLOTS = [];
  for (let k = 0; k < 10; k++) {
    PLOTS.push({ x0: TOWN_X1 + k * PLOT_W });
    PLOTS.push({ x0: TOWN_X0 - (k + 1) * PLOT_W });
  }
  const LAYERS = [
    { name: "Topsoil", from: 0 },
    { name: "Stone caves", from: 8 },
    { name: "Slate deep", from: 60 },
    { name: "Basalt depths", from: 120 },
    { name: "The Core", from: 180 },
  ];

  // ---------- catalog ----------
  // cat: nature | ore | loot | tool | block | decor | tile (tile only, never held)
  // Tiles: solid, hard (seconds with a wooden pick), tier (pick needed),
  // light (radius in tiles), climb, drop (item key, "" for nothing), fixed.
  // Items: sell (base coins), buy (market price), stack, pick tier/speed.
  const ITEMS = [{ id: 0, key: "air", name: "Air", cat: "tile" }];
  const BY = {};
  function add(o) { o.id = ITEMS.length; if (o.stack == null) o.stack = o.cat === "tool" && o.pick != null ? 1 : 999; ITEMS.push(o); BY[o.key] = o; return o; }
  const nat = (key, name, hard, extra = {}) => add(Object.assign({ key, name, cat: "nature", solid: true, hard, tier: 0, place: true, sell: 0 }, extra));
  const ore = (key, name, item, hard, tier, sell, extra = {}) => {
    add(Object.assign({ key: key + "_ore", name: name + " ore", cat: "tile", solid: true, hard, tier, drop: item }, extra));
    return add({ key: item, name: extra.itemName || name, cat: "ore", sell });
  };
  const loot = (key, name, sell, extra = {}) => add(Object.assign({ key, name, cat: "loot", sell, place: true, deco: true, hard: 0.3, tier: 0 }, extra));
  const block = (key, name, buy, hard, extra = {}) => add(Object.assign({ key, name, cat: "block", solid: true, buy, sell: Math.max(1, Math.floor(buy / 2)), hard, tier: 0, place: true }, extra));
  const decor = (key, name, buy, extra = {}) => add(Object.assign({ key, name, cat: "decor", deco: true, buy, sell: Math.max(0, Math.floor(buy / 2)), hard: 0.25, tier: 0, place: true }, extra));

  // world tiles
  nat("grass", "Grass", 0.35, { drop: "dirt" });
  nat("dirt", "Dirt", 0.35);
  nat("sand", "Sand", 0.3);
  nat("gravel", "Gravel", 0.4);
  nat("clay", "Clay", 0.45, { sell: 1 });
  nat("stone", "Stone", 0.9);
  nat("mossy", "Mossy stone", 0.9, { sell: 1 });
  nat("slate", "Slate", 1.3, { tier: 1, sell: 1 });
  nat("basalt", "Basalt", 1.8, { tier: 2, sell: 1 });
  nat("voidrock", "Voidrock", 2.6, { tier: 3, sell: 2 });
  nat("log", "Log", 0.8, { sell: 2 });
  add({ key: "leaves", name: "Leaves", cat: "tile", deco: true, hard: 0.08, tier: 0, drop: "" });
  add({ key: "bedrock", name: "Bedrock", cat: "tile", solid: true, fixed: true });
  add({ key: "lava", name: "Lava", cat: "tile", lava: true, fixed: true, light: 7 });
  add({ key: "cobble", name: "Town cobble", cat: "tile", solid: true, fixed: true });
  add({ key: "town_ladder", name: "Town ladder", cat: "tile", climb: true, fixed: true });
  add({ key: "buried_chest", name: "Buried chest", cat: "tile", solid: true, hard: 0.8, tier: 0, drop: "" , light: 2 });
  add({ key: "fossil_rock", name: "Fossil rock", cat: "tile", solid: true, hard: 1.2, tier: 0, drop: "" });

  // ores (tile + item)
  ore("coal", "Coal", "coal", 1.0, 0, 2);
  ore("copper", "Copper", "copper", 1.1, 0, 4);
  ore("tin", "Tin", "tin", 1.1, 0, 5);
  ore("iron", "Iron", "iron", 1.4, 1, 8);
  ore("quartz", "Quartz", "quartz", 1.4, 1, 10, { light: 1 });
  ore("pyrite", "Pyrite", "pyrite", 1.5, 1, 12);
  ore("silver", "Silver", "silver", 1.7, 2, 15);
  ore("gold", "Gold", "gold", 1.8, 2, 25, { light: 1 });
  ore("amethyst", "Amethyst", "amethyst", 2.0, 2, 30, { light: 2 });
  ore("sapphire", "Sapphire", "sapphire", 2.2, 3, 45, { light: 2 });
  ore("ruby", "Ruby", "ruby", 2.3, 3, 55, { light: 2 });
  ore("emerald", "Emerald", "emerald", 2.6, 4, 70, { light: 2 });
  ore("diamond", "Diamond", "diamond", 3.0, 4, 110, { light: 3 });
  ore("prism", "Prism", "prism_shard", 3.4, 5, 180, { light: 4, itemName: "Prism shard" });
  ore("starmetal", "Starmetal", "starmetal", 3.8, 5, 260, { light: 3 });

  // buried loot (can be shown off in your base)
  loot("old_coin", "Old coin", 20);
  loot("rusty_key", "Rusty key", 12);
  loot("clay_pot", "Clay pot", 18);
  loot("arrowhead", "Arrowhead", 15);
  loot("lost_ring", "Lost ring", 60, { light: 1 });
  loot("pocket_watch", "Pocket watch", 75);
  loot("pearl", "Pearl", 50, { light: 1 });
  loot("geode", "Geode", 40);
  loot("ammonite", "Ammonite", 35);
  loot("trilobite", "Trilobite", 45);
  loot("raptor_claw", "Raptor claw", 90);
  loot("dino_skull", "Dino skull", 220);
  loot("goblet", "Golden goblet", 160, { light: 2 });
  loot("crown", "Jeweled crown", 400, { light: 3 });
  loot("idol", "Ancient idol", 300, { light: 2 });
  loot("meteorite", "Meteorite", 250, { light: 2 });
  loot("music_box", "Music box", 120);
  loot("miner_lamp", "Miner's lamp", 80, { light: 6 });
  loot("glint_relic", "Glint relic", 500, { light: 4 });
  loot("dragon_egg", "Dragon egg", 1000, { light: 4 });

  // tools
  add({ key: "pick_wood", name: "Wooden pick", cat: "tool", pick: 0, speed: 1, buy: 0, sell: 0 });
  add({ key: "pick_stone", name: "Stone pick", cat: "tool", pick: 1, speed: 1.6, buy: 40, sell: 20 });
  add({ key: "pick_copper", name: "Copper pick", cat: "tool", pick: 2, speed: 2.2, buy: 150, sell: 75 });
  add({ key: "pick_iron", name: "Iron pick", cat: "tool", pick: 3, speed: 3, buy: 400, sell: 200 });
  add({ key: "pick_gold", name: "Gold pick", cat: "tool", pick: 4, speed: 4, buy: 900, sell: 450 });
  add({ key: "pick_diamond", name: "Diamond drill", cat: "tool", pick: 5, speed: 5.5, buy: 2200, sell: 1100 });
  add({ key: "pick_prism", name: "Prism pick", cat: "tool", pick: 6, speed: 8, buy: 6000, sell: 3000 });
  add({ key: "dynamite", name: "Dynamite", cat: "tool", buy: 25, sell: 12, throwable: true });

  // building blocks
  block("planks", "Oak planks", 2, 0.6);
  block("pine_planks", "Pine planks", 2, 0.6);
  block("cherry_planks", "Cherry planks", 4, 0.6);
  block("dark_planks", "Ebony planks", 4, 0.6);
  block("brick", "Red brick", 3, 1.0);
  block("stone_brick", "Stone brick", 3, 1.0);
  block("sandstone", "Sandstone", 3, 0.9);
  block("marble", "Marble", 8, 1.4);
  block("glass", "Glass", 3, 0.3);
  block("rose_glass", "Rose glass", 6, 0.3);
  block("cloth_red", "Red cloth", 4, 0.3);
  block("cloth_orange", "Orange cloth", 4, 0.3);
  block("cloth_yellow", "Yellow cloth", 4, 0.3);
  block("cloth_green", "Green cloth", 4, 0.3);
  block("cloth_blue", "Blue cloth", 4, 0.3);
  block("cloth_purple", "Purple cloth", 4, 0.3);
  block("cloth_white", "White cloth", 4, 0.3);
  block("cloth_black", "Black cloth", 4, 0.3);
  block("metal", "Metal plate", 12, 2.0);
  block("hay", "Hay bale", 2, 0.3);
  block("checker", "Checker tile", 5, 1.0);
  block("gold_block", "Gold block", 120, 2.0, { light: 1 });
  block("emerald_block", "Emerald block", 400, 2.5, { light: 2 });
  block("crystal_block", "Crystal block", 260, 2.2, { light: 3 });
  block("prism_block", "Prism block", 900, 3.0, { light: 4 });
  block("neon", "Neon block", 20, 0.5, { light: 4 });

  // furniture and decorations (Glint walks through these)
  decor("torch", "Torch", 1, { light: 6 });
  decor("lantern", "Lantern", 10, { light: 8 });
  decor("ladder", "Ladder", 1, { climb: true });
  decor("door", "Door", 6);
  decor("chest", "Chest", 15, { chest: true, hard: 0.5 });
  decor("vault", "Vault", 300, { chest: true, vault: true, hard: 4, solid: true, deco: false });
  decor("ward", "Ward stone", 250, { ward: true, hard: 3, light: 3, solid: true, deco: false });
  decor("plant", "Potted plant", 8);
  decor("flowers", "Flowers", 5);
  decor("table", "Table", 10);
  decor("chair", "Chair", 8);
  decor("bed", "Bed", 25);
  decor("bookshelf", "Bookshelf", 20);
  decor("painting", "Painting", 30);
  decor("banner", "Banner", 12);
  decor("campfire", "Campfire", 15, { light: 7 });
  decor("crystal_lamp", "Crystal lamp", 60, { light: 9 });
  decor("statue", "Glint statue", 500, { light: 2 });
  decor("trophy", "Trophy", 150, { light: 1 });
  decor("jukebox", "Jukebox", 80);
  decor("fence", "Fence", 2);
  decor("platform", "Wood platform", 2, { platform: true });
  // (append new items below this line)

  const PICKS = ITEMS.filter((i) => i.pick != null).sort((a, b) => a.pick - b.pick);
  const TIER_PICK = (tier) => PICKS.find((p) => p.pick >= tier);
  const isPlaceable = (it) => !!(it && it.place);
  const MARKET_SELL = ITEMS.filter((i) => i.sell > 0 && i.cat !== "tile");
  const MARKET_BUY = ITEMS.filter((i) => i.buy > 0);
  const GEM_RATE = [6, 12, 25, 50, 100, 250]; // coins per trivia gem, Quartz..Prism
  const STARTER = [["pick_wood", 1], ["torch", 24], ["ladder", 12], ["planks", 30], ["chest", 1]];
  const START_COINS = 40;

  // ---------- randomness ----------
  function hash3(x, y, s) {
    let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  }
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function noise2(seed) {
    const sm = (t) => t * t * (3 - 2 * t);
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
      const a = hash3(xi, yi, seed), b = hash3(xi + 1, yi, seed), c = hash3(xi, yi + 1, seed), d = hash3(xi + 1, yi + 1, seed);
      const u = sm(xf), v = sm(yf);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  }
  function fbm(n) { return (x, y) => n(x, y) * 0.62 + n(x * 2.03 + 17.1, y * 2.03 + 9.7) * 0.38; }

  // ---------- generation ----------
  const ORES = [
    // rarest first so they win where veins overlap
    ["starmetal", 200, 228, 0.957],
    ["prism", 190, 228, 0.958],
    ["diamond", 168, 228, 0.9525],
    ["emerald", 148, 228, 0.945],
    ["ruby", 128, 228, 0.938],
    ["sapphire", 118, 228, 0.935],
    ["amethyst", 88, 182, 0.932],
    ["gold", 78, 205, 0.925],
    ["silver", 58, 165, 0.918],
    ["pyrite", 44, 135, 0.918],
    ["quartz", 24, 112, 0.918],
    ["iron", 18, 135, 0.89],
    ["tin", 7, 78, 0.905],
    ["copper", 4, 62, 0.89],
    ["coal", 2, 85, 0.884],
  ];
  const depthOf = (y) => y - SURF;
  const inTown = (x, y) => x >= TOWN_X0 && x < TOWN_X1 && y <= SURF + 2;
  const inWorld = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  function plotOf(x, y) {
    if (y < PLOT_Y0 || y >= PLOT_Y0 + PLOT_H) return -1;
    for (let k = 0; k < PLOTS.length; k++) if (x >= PLOTS[k].x0 && x < PLOTS[k].x0 + PLOT_W) return k;
    return -1;
  }
  function layerOf(d) { let L = LAYERS[0]; for (const l of LAYERS) if (d >= l.from) L = l; return L; }

  function generate(seed) {
    seed = seed | 0;
    const t = new Uint8Array(W * H);
    const caveA = fbm(noise2(seed + 11)), caveB = fbm(noise2(seed + 23)), lavaN = noise2(seed + 37);
    const layerN = noise2(seed + 41), pocketN = noise2(seed + 53);
    const oreN = ORES.map((o, k) => noise2(seed + 101 + k * 7));
    const id = (k) => BY[k].id;
    const G = id("grass"), D = id("dirt"), S = id("stone"), SL = id("slate"), BA = id("basalt"), VO = id("voidrock");
    for (let y = 0; y < H; y++) {
      const d = y - SURF;
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (x === 0 || x === W - 1 || y >= H - 2 || (y >= H - 5 && hash3(x, y, seed + 3) < (y - (H - 6)) / 4)) { t[i] = id("bedrock"); continue; }
        if (d < 0) continue;
        if (d === 0) { t[i] = G; continue; }
        const wob = (layerN(x * 0.05, y * 0.05) - 0.5) * 10;
        let k;
        if (d < 6 + wob * 0.3) k = D;
        else if (d < 60 + wob) k = S;
        else if (d < 120 + wob) k = SL;
        else if (d < 180 + wob) k = BA;
        else k = VO;
        // pockets of soft stuff
        const p = pocketN(x * 0.13, y * 0.13);
        if (d < 30 && p > 0.82) k = d < 10 ? id("clay") : id("gravel");
        else if (d >= 10 && d < 40 && p < 0.12) k = id("sand");
        // caves: winding tunnels plus open caverns, more of both deeper
        if (d >= 8) {
          const deep = Math.min(1, d / 200);
          const ridge = Math.abs(caveA(x * 0.045, y * 0.065) - 0.5);
          const blob = caveB(x * 0.075, y * 0.1);
          if (ridge < 0.022 + deep * 0.024 || blob > 0.76 - deep * 0.06) {
            if (d > 150 && lavaN(x * 0.09, y * 0.12) > 0.66 - (d > 200 ? 0.12 : 0)) t[i] = id("lava");
            continue;
          }
          if (k === S && hash3(x, y, seed + 77) < 0.3 && blob > 0.62) k = id("mossy");
        }
        // ores
        for (let o = 0; o < ORES.length; o++) {
          const [key, a, b, thr] = ORES[o];
          if (d < a || d > b) continue;
          if (oreN[o](x * 0.21, y * 0.21) > thr) { k = id(key + "_ore"); break; }
        }
        // treasure
        if (d > 10) {
          const h = hash3(x, y, seed + 991);
          if (h < 0.0011 + Math.min(0.0012, d * 0.000006)) k = id("buried_chest");
          else if (d > 20 && d < 200 && h > 0.9984) k = id("fossil_rock");
        }
        t[i] = k;
      }
    }
    // trees out in the wild edges
    for (const [a, b] of [[3, PLOTS[19].x0 - 1], [PLOTS[18].x0 + PLOT_W + 1, W - 4]]) {
      for (let x = a; x < b; x += 4 + Math.floor(hash3(x, 1, seed) * 3)) tree(t, x, seed);
    }
    // town: cobble square, a public ladder shaft
    for (let x = TOWN_X0; x < TOWN_X1; x++) for (let y = SURF; y <= SURF + 2; y++) t[y * W + x] = id("cobble");
    for (let y = SURF; y < SURF + SHAFT_DEPTH; y++) {
      t[y * W + SHAFT_X] = id("town_ladder");
      if (y > SURF + 2) { t[y * W + SHAFT_X - 1] = t[y * W + SHAFT_X - 1] || S; }
    }
    // little landing at the bottom of the shaft
    for (let x = SHAFT_X - 3; x <= SHAFT_X + 3; x++) for (let y = SURF + SHAFT_DEPTH - 3; y < SURF + SHAFT_DEPTH; y++) if (x !== SHAFT_X) t[y * W + x] = 0;
    for (let x = SHAFT_X - 3; x <= SHAFT_X + 3; x++) t[(SURF + SHAFT_DEPTH) * W + x] = t[(SURF + SHAFT_DEPTH) * W + x] || S;
    return t;
  }
  function tree(t, x, seed) {
    const h = 4 + Math.floor(hash3(x, 7, seed) * 3);
    const LOG = BY.log.id, LV = BY.leaves.id;
    for (let y = SURF - 1; y >= SURF - h; y--) t[y * W + x] = LOG;
    const top = SURF - h;
    for (let dy = -2; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > 3) continue;
      const i = (top + dy) * W + x + dx;
      if (!t[i]) t[i] = LV;
    }
  }

  // ---------- digging ----------
  function digTime(tile, tier, speed, mult) {
    if (!tile || tile.fixed || tile.hard == null) return Infinity;
    if ((tile.tier || 0) > tier) return Infinity;
    return Math.max(0.06, (tile.hard / (speed || 1)) * (mult || 1));
  }

  const LOOT = [
    // [key, min depth, weight]
    ["old_coin", 10, 30], ["rusty_key", 10, 24], ["clay_pot", 10, 22], ["arrowhead", 10, 22], ["dynamite", 10, 10], ["torch", 10, 14],
    ["lost_ring", 40, 14], ["pocket_watch", 50, 11], ["pearl", 45, 12], ["geode", 40, 14], ["ammonite", 40, 12], ["miner_lamp", 55, 7],
    ["music_box", 70, 7], ["trilobite", 70, 10], ["raptor_claw", 100, 7], ["goblet", 110, 6], ["meteorite", 130, 5], ["idol", 140, 4],
    ["dino_skull", 140, 3], ["crown", 170, 2.5], ["glint_relic", 185, 1.6], ["dragon_egg", 195, 0.8],
  ];
  function lootRoll(d, rnd) {
    const pool = LOOT.filter((l) => d >= l[1]).map((l) => [l[0], l[2] * (1 + Math.max(0, d - l[1]) / 120)]);
    const total = pool.reduce((s, l) => s + l[1], 0);
    const out = [];
    const n = 1 + (rnd() < 0.45 ? 1 : 0) + (d > 120 && rnd() < 0.3 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      let r = rnd() * total, pick = pool[0][0];
      for (const l of pool) { r -= l[1]; if (r <= 0) { pick = l[0]; break; } }
      const it = BY[pick];
      out.push([it.id, it.cat === "loot" ? 1 : 1 + Math.floor(rnd() * 4)]);
    }
    const coins = Math.round((8 + rnd() * 20) * (1 + d / 40));
    return { items: out, coins };
  }
  function fossilRoll(d, rnd) {
    const r = rnd();
    const key = d > 120 && r < 0.2 ? "dino_skull" : d > 80 && r < 0.45 ? "raptor_claw" : r < 0.6 ? "ammonite" : "trilobite";
    return [[BY[key].id, 1]];
  }

  // ---------- market ----------
  function Market(seed) {
    this.m = new Float64Array(ITEMS.length).fill(1);
    this.seed = seed | 0;
    this.t0 = Date.now();
  }
  Market.prototype.drift = function (id, now) {
    const t = (now - this.t0) / 1000;
    const p = hash3(id, 1, this.seed) * 6.283, q = hash3(id, 2, this.seed) * 6.283;
    return 1 + 0.12 * Math.sin(t / 340 + p) + 0.05 * Math.sin(t / 97 + q);
  };
  Market.prototype.price = function (id, now) {
    const it = ITEMS[id];
    if (!it || !(it.sell > 0)) return 0;
    if (it.cat !== "ore" && it.cat !== "loot" && it.cat !== "nature") return it.sell; // resale of shop goods is steady
    return Math.max(1, Math.round(it.sell * this.m[id] * this.drift(id, now || Date.now())));
  };
  Market.prototype.sell = function (id, n, now) {
    let total = 0;
    const it = ITEMS[id];
    const step = it.sell >= 100 ? 0.035 : it.sell >= 20 ? 0.012 : 0.004;
    for (let k = 0; k < n; k++) {
      total += this.price(id, now);
      if (it.cat === "ore" || it.cat === "loot" || it.cat === "nature") this.m[id] = Math.max(0.45, this.m[id] - step);
    }
    return total;
  };
  Market.prototype.tick = function (dt) {
    const k = 1 - Math.exp(-dt / 240);
    for (let i = 0; i < this.m.length; i++) this.m[i] += (1 - this.m[i]) * k;
  };
  Market.prototype.table = function (now) {
    now = now || Date.now();
    const out = {};
    for (const it of MARKET_SELL) out[it.id] = this.price(it.id, now);
    return out;
  };

  // ---------- plot snapshots (what a browser keeps of your base) ----------
  function rle(arr) {
    let s = "";
    for (let i = 0; i < arr.length; ) {
      let j = i;
      while (j < arr.length && arr[j] === arr[i]) j++;
      s += (j - i > 1 ? arr[i].toString(36) + "*" + (j - i).toString(36) : arr[i].toString(36)) + ",";
      i = j;
    }
    return s;
  }
  function unrle(s, len) {
    const out = new Uint8Array(len);
    let p = 0;
    for (const part of String(s || "").split(",")) {
      if (!part) continue;
      const [a, b] = part.split("*");
      const v = parseInt(a, 36), n = b ? parseInt(b, 36) : 1;
      if (!(v >= 0 && v < 256) || !(n > 0)) return null;
      for (let k = 0; k < n && p < len; k++) out[p++] = v;
    }
    return p === len ? out : null;
  }
  const BANNED_IN_BASE = new Set(["buried_chest", "fossil_rock", "bedrock", "lava", "cobble", "town_ladder"]);
  const allowedInBase = (id) => { const it = ITEMS[id]; return id === 0 || !!(it && !BANNED_IN_BASE.has(it.key) && (it.place || it.cat === "tile")); };
  function cleanSlots(slots) {
    const out = [];
    if (!Array.isArray(slots)) return out;
    for (const s of slots.slice(0, CHEST_SLOTS)) {
      if (!Array.isArray(s)) { out.push(null); continue; }
      const id = s[0] | 0, n = Math.min(999, Math.max(0, s[1] | 0));
      out.push(ITEMS[id] && id > 0 && ITEMS[id].cat !== "tile" && n > 0 ? [id, Math.min(n, ITEMS[id].stack)] : null);
    }
    while (out.length < CHEST_SLOTS) out.push(null);
    return out;
  }

  // ---------- the world ----------
  function World(seed) {
    this.seed = seed | 0;
    this.tiles = generate(this.seed);
    this.base = this.tiles.slice();
    this.changed = new Set();
    this.chests = new Map(); // tile index -> slots
    this.plots = PLOTS.map((p, k) => ({ k, x0: p.x0, owner: null, name: "", seen: 0 }));
    this.onTile = null;
    this.rand = mulberry(this.seed ^ 0x5bd1e995);
  }
  World.prototype.idx = (x, y) => y * W + x;
  World.prototype.get = function (x, y) { return inWorld(x, y) ? this.tiles[y * W + x] : BY.bedrock.id; };
  World.prototype.set = function (x, y, v) {
    const i = y * W + x;
    if (this.tiles[i] === v) return;
    this.tiles[i] = v;
    if (v === this.base[i]) this.changed.delete(i); else this.changed.add(i);
    if (this.onTile) this.onTile(i, v);
  };
  World.prototype.diffs = function () { const out = []; for (const i of this.changed) out.push(i, this.tiles[i]); return out; };
  World.prototype.applyDiffs = function (arr) { for (let k = 0; k + 1 < arr.length; k += 2) { const i = arr[k], v = arr[k + 1]; if (i >= 0 && i < W * H && ITEMS[v]) { this.tiles[i] = v; if (v === this.base[i]) this.changed.delete(i); else this.changed.add(i); } } };
  World.prototype.plotHasWard = function (k) {
    const p = this.plots[k];
    for (let y = PLOT_Y0; y < PLOT_Y0 + PLOT_H; y++) for (let x = p.x0; x < p.x0 + PLOT_W; x++) if (ITEMS[this.tiles[y * W + x]].ward) return true;
    return false;
  };
  World.prototype.ownerAt = function (x, y) { const k = plotOf(x, y); return k >= 0 ? this.plots[k].owner : null; };
  function reachOK(p, x, y) {
    const cx = p.x / T, cy = p.y / T;
    return Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= REACH + 0.75;
  }
  function chestEmpty(slots) { return !slots || slots.every((s) => !s); }

  // How hard it is for player p to break (x, y), and why not if they can't.
  World.prototype.digInfo = function (p, x, y) {
    if (!inWorld(x, y)) return { err: "That's the edge of the world." };
    const id = this.get(x, y), tile = ITEMS[id];
    if (!id) return { err: "" };
    if (tile.fixed || inTown(x, y)) return { err: tile.lava ? "That's lava. Glint can't dig it." : inTown(x, y) ? "The town is protected." : "Nothing can break bedrock." };
    const k = plotOf(x, y);
    const owner = k >= 0 ? this.plots[k].owner : null;
    const raid = owner && owner !== p.id;
    let mult = 1;
    if (raid) {
      if (tile.vault) return { err: `Only ${this.plots[k].name || "the owner"} can open or break their vault.` };
      if (tile.chest && !chestEmpty(this.chests.get(y * W + x))) return { err: "Empty the chest first (open it to loot it)." };
      mult = 3 * (this.plotHasWard(k) ? 2 : 1) * (tile.ward ? 4 : 1);
    }
    if ((tile.tier || 0) > p.tier) {
      const need = TIER_PICK(tile.tier);
      return { err: `${tile.name} needs a ${need ? need.name : "better pick"}.`, need: tile.tier };
    }
    return { time: digTime(tile, p.tier, p.speed, mult), raid: raid ? owner : null, plot: k, tile };
  };

  // p: { id, x, y (pixel centre), tier, speed }
  World.prototype.dig = function (p, x, y) {
    if (!reachOK(p, x, y)) return { ok: false, err: "Too far away." };
    const info = this.digInfo(p, x, y);
    if (info.err != null) return { ok: false, err: info.err };
    const tile = info.tile, i = y * W + x, d = depthOf(y);
    const drops = [];
    let coins = 0, found = null;
    if (tile.key === "buried_chest") { const r = lootRoll(d, this.rand); drops.push(...r.items); coins = r.coins; found = "chest"; }
    else if (tile.key === "fossil_rock") { drops.push(...fossilRoll(d, this.rand)); found = "fossil"; }
    else if (tile.drop === "") { /* leaves */ }
    else if (tile.drop) drops.push([BY[tile.drop].id, 1]);
    else drops.push([tile.id, 1]);
    if (tile.chest) {
      const slots = this.chests.get(i);
      if (slots) for (const s of slots) if (s) drops.push(s);
      this.chests.delete(i);
    }
    this.set(x, y, 0);
    return { ok: true, tile: tile.id, drops, coins, found, raid: info.raid, plot: info.plot };
  };

  World.prototype.placeInfo = function (p, x, y, itemId) {
    const it = ITEMS[itemId];
    if (!isPlaceable(it)) return { err: "You can't place that." };
    if (!inWorld(x, y) || x <= 0 || x >= W - 1 || y >= H - 2) return { err: "Can't build there." };
    if (inTown(x, y)) return { err: "The town is protected. Build on your plot!" };
    if (x === SHAFT_X && y < SURF + SHAFT_DEPTH) return { err: "Keep the town shaft clear." };
    const cur = ITEMS[this.get(x, y)];
    if (cur.id !== 0 && !cur.lava) return { err: "" };
    const k = plotOf(x, y);
    const owner = k >= 0 ? this.plots[k].owner : null;
    if (owner && owner !== p.id) return { err: `That's ${this.plots[k].name || "someone"}'s base.` };
    if (it.ward) {
      if (k < 0 || owner !== p.id) return { err: "Ward stones only work inside your own plot." };
      if (this.plotHasWard(k)) return { err: "Your plot already has a ward stone." };
    }
    return { ok: true, plot: k };
  };
  World.prototype.place = function (p, x, y, itemId) {
    if (!reachOK(p, x, y)) return { ok: false, err: "Too far away." };
    const info = this.placeInfo(p, x, y, itemId);
    if (!info.ok) return { ok: false, err: info.err };
    this.set(x, y, itemId);
    if (ITEMS[itemId].chest) this.chests.set(y * W + x, cleanSlots([]));
    return { ok: true, plot: info.plot };
  };

  // Dynamite: clears a small circle. Bases with a ward stone shrug it off.
  World.prototype.boom = function (p, x, y) {
    if (!reachOK(p, x, y)) return { ok: false, err: "Too far away." };
    if (inTown(x, y)) return { ok: false, err: "No blasting in town!" };
    const drops = [], hit = [], raided = new Set();
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy > 5.3) continue;
      const tx = x + dx, ty = y + dy;
      if (!inWorld(tx, ty) || inTown(tx, ty) || (tx === SHAFT_X && ty < SURF + SHAFT_DEPTH)) continue;
      const id = this.get(tx, ty), tile = ITEMS[id];
      if (!id || tile.fixed || tile.vault || tile.ward || tile.hard == null) continue;
      const k = plotOf(tx, ty), owner = k >= 0 ? this.plots[k].owner : null;
      if (owner && owner !== p.id) { if (this.plotHasWard(k)) continue; raided.add(owner); }
      if (tile.chest && !chestEmpty(this.chests.get(ty * W + tx))) continue;
      if ((tile.tier || 0) > p.tier + 1) continue;
      if (tile.key === "buried_chest") { const r = lootRoll(depthOf(ty), this.rand); drops.push(...r.items); }
      else if (tile.key === "fossil_rock") drops.push(...fossilRoll(depthOf(ty), this.rand));
      else if (tile.drop !== "" && (tile.cat === "tile" || this.rand() < 0.7)) drops.push([tile.drop ? BY[tile.drop].id : tile.id, 1]);
      if (tile.chest) this.chests.delete(ty * W + tx);
      this.set(tx, ty, 0);
      hit.push(ty * W + tx);
    }
    return { ok: true, drops, hit, raided: [...raided] };
  };

  World.prototype.chestAt = function (p, x, y) {
    const id = this.get(x, y), tile = ITEMS[id];
    if (!tile || !tile.chest) return { err: "No chest there." };
    if (!reachOK(p, x, y)) return { err: "Too far away." };
    const k = plotOf(x, y), owner = k >= 0 ? this.plots[k].owner : null;
    if (tile.vault && owner && owner !== p.id) return { err: `This vault belongs to ${this.plots[k].name || "someone"}.` };
    const i = y * W + x;
    if (!this.chests.has(i)) this.chests.set(i, cleanSlots([]));
    return { i, slots: this.chests.get(i), raid: owner && owner !== p.id ? owner : null, plot: k, vault: !!tile.vault };
  };
  World.prototype.chestTake = function (p, x, y, slot, n) {
    const c = this.chestAt(p, x, y);
    if (c.err) return { ok: false, err: c.err };
    const s = c.slots[slot];
    if (!s) return { ok: false, err: "" };
    n = Math.max(1, Math.min(s[1], n | 0 || s[1]));
    s[1] -= n;
    const out = [s[0], n];
    if (s[1] <= 0) c.slots[slot] = null;
    return { ok: true, item: out, i: c.i, slots: c.slots, raid: c.raid, plot: c.plot };
  };
  World.prototype.chestPut = function (p, x, y, id, n) {
    const c = this.chestAt(p, x, y);
    if (c.err) return { ok: false, err: c.err };
    const it = ITEMS[id];
    if (!it || it.cat === "tile" || !(n > 0)) return { ok: false, err: "" };
    let left = n | 0;
    for (const s of c.slots) if (s && s[0] === id && s[1] < it.stack && left > 0) { const m = Math.min(left, it.stack - s[1]); s[1] += m; left -= m; }
    for (let k = 0; k < c.slots.length && left > 0; k++) if (!c.slots[k]) { const m = Math.min(left, it.stack); c.slots[k] = [id, m]; left -= m; }
    return { ok: true, stored: n - left, i: c.i, slots: c.slots };
  };

  World.prototype.snapshot = function (k) {
    const p = this.plots[k];
    const arr = new Uint8Array(PLOT_W * PLOT_H), chests = {};
    for (let y = 0; y < PLOT_H; y++) for (let x = 0; x < PLOT_W; x++) {
      const i = (PLOT_Y0 + y) * W + p.x0 + x;
      arr[y * PLOT_W + x] = this.tiles[i];
      const c = this.chests.get(i);
      if (c && !chestEmpty(c)) chests[y * PLOT_W + x] = c.map((s) => (s ? [s[0], s[1]] : 0));
    }
    return { v: 1, t: rle(arr), c: chests };
  };
  World.prototype.stamp = function (k, snap) {
    const p = this.plots[k];
    const arr = snap && snap.v === 1 ? unrle(snap.t, PLOT_W * PLOT_H) : null;
    let ward = false;
    for (let y = 0; y < PLOT_H; y++) for (let x = 0; x < PLOT_W; x++) {
      const gx = p.x0 + x, gy = PLOT_Y0 + y, i = gy * W + gx;
      let v = arr ? arr[y * PLOT_W + x] : this.base[i];
      if (!ITEMS[v] || !allowedInBase(v) || ITEMS[this.base[i]].fixed) v = this.base[i];
      if (ITEMS[v].ward) { if (ward) v = 0; ward = true; }
      this.chests.delete(i);
      this.set(gx, gy, v);
      if (ITEMS[v].chest) {
        const raw = snap && snap.c ? snap.c[y * PLOT_W + x] : null;
        this.chests.set(i, cleanSlots(Array.isArray(raw) ? raw.map((s) => (Array.isArray(s) ? s : null)) : []));
      }
    }
  };
  World.prototype.resetPlot = function (k) { this.stamp(k, null); };
  // What a base is worth: shop price of everything placed in it.
  World.prototype.plotValue = function (k) {
    const p = this.plots[k];
    let v = 0;
    for (let y = PLOT_Y0; y < PLOT_Y0 + PLOT_H; y++) for (let x = p.x0; x < p.x0 + PLOT_W; x++) {
      const it = ITEMS[this.tiles[y * W + x]];
      if (it.cat === "block" || it.cat === "decor") v += it.buy; else if (it.cat === "loot") v += it.sell;
      const c = this.chests.get(y * W + x);
      if (c) for (const s of c) if (s) v += (ITEMS[s[0]].sell || 0) * s[1];
    }
    return v;
  };

  const QUICK_CHAT = ["Hi!", "Nice base!", "Follow me", "Found loot!", "Help!", "Trade?", "Watch out!", "GG", "Haha", "Thanks!", "Wow", "Over here"];

  // ---------- hub: the referee for one shared world ----------
  // Transport-free so the server (socket.io) and the browser's offline mode
  // run exactly the same rules. out.all(ev, data, exceptId) and
  // out.one(id, ev, data) deliver messages.
  const clean = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
  const num = (v, lo, hi, d) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d; };
  function Hub(opts) {
    this.world = opts.world;
    this.market = opts.market;
    this.out = opts.out;
    this.now = opts.now || (() => Date.now());
    this.players = new Map();
    this.pending = [];
    this.watch = new Map(); // chest index -> Set of player ids looking at it
    this.boardAt = 0; this.priceAt = 0; this.board = []; this.pubSeq = 0;
    this.world.onTile = (i, v) => { this.pending.push(i, v); };
  }
  Hub.prototype.plotMeta = function () {
    return this.world.plots.map((p) => ({ k: p.k, name: p.owner ? p.name : "", on: !!(p.owner && this.players.get(p.owner) && this.players.get(p.owner).online), look: p.owner && this.players.get(p.owner) ? this.players.get(p.owner).look : "" }));
  };
  Hub.prototype.pickPlot = function (pl) {
    const plots = this.world.plots, now = this.now();
    if (pl.plot != null && plots[pl.plot] && plots[pl.plot].owner === pl.id) return { k: pl.plot, kept: true };
    let k = plots.findIndex((p) => !p.owner);
    if (k < 0) {
      // borrow the plot of whoever has been away longest (10+ minutes)
      let best = -1, bestSeen = Infinity;
      plots.forEach((p, j) => { const o = this.players.get(p.owner); if (!o || (!o.online && o.seen < bestSeen && now - o.seen > 600000)) { best = j; bestSeen = o ? o.seen : 0; } });
      k = best;
      if (k >= 0) { const o = this.players.get(plots[k].owner); if (o) o.plot = null; }
    }
    return { k, kept: false };
  };
  Hub.prototype.join = function (data) {
    data = data || {};
    const id = clean(data.id, 40);
    if (!/^[a-z0-9]{8,40}$/i.test(id)) return { ok: false, err: "Bad player id." };
    const now = this.now();
    let pl = this.players.get(id);
    if (!pl) { pl = { id, pub: (++this.pubSeq).toString(36), plot: null, log: [], x: 0, y: 0, f: 1, a: 0, h: 0, chat: 0, digAt: 0 }; this.players.set(id, pl); }
    pl.name = clean(data.name, 18) || "Glint";
    pl.look = clean(data.look, 16) || "classic";
    pl.online = true; pl.seen = now;
    const { k, kept } = this.pickPlot(pl);
    if (k >= 0) {
      const plot = this.world.plots[k];
      if (!kept) {
        plot.owner = id;
        this.world.stamp(k, data.base && typeof data.base === "object" ? data.base : null);
      }
      plot.name = pl.name;
      pl.plot = k;
      const p = PLOTS[k];
      pl.x = (p.x0 + PLOT_W / 2) * T; pl.y = (SURF - 1) * T;
    } else { pl.plot = null; pl.x = (SHAFT_X - 4) * T; pl.y = (SURF - 1) * T; }
    const log = pl.log; pl.log = [];
    this.out.all("pjoin", { id: pl.pub, name: pl.name, look: pl.look }, id);
    this.out.all("plots", this.plotMeta(), id);
    return {
      ok: true, me: pl.pub, seed: this.world.seed, diffs: this.world.diffs(), plot: pl.plot, kept, chests: this.plotChests(pl.plot),
      x: pl.x, y: pl.y, plots: this.plotMeta(), market: this.market.table(now), board: this.board,
      players: [...this.players.values()].filter((o) => o.online && o.id !== id).map((o) => ({ id: o.pub, name: o.name, look: o.look, x: o.x, y: o.y })),
      log,
    };
  };
  Hub.prototype.leave = function (id) {
    const pl = this.players.get(id);
    if (!pl || !pl.online) return;
    pl.online = false; pl.seen = this.now();
    for (const set of this.watch.values()) set.delete(id);
    this.out.all("pleave", { id: pl.pub });
    this.out.all("plots", this.plotMeta());
  };
  Hub.prototype.raidNote = function (ownerId, by, items, boom) {
    const o = this.players.get(ownerId);
    if (!o || (!items.length && !boom)) return;
    if (o.online) { this.out.one(ownerId, "raided", { by: by.name, items, boom: !!boom }); return; }
    const now = this.now();
    let e = o.log.find((x) => x.by === by.name && now - x.at < 900000);
    if (!e) { e = { by: by.name, at: now, items: {}, booms: 0 }; o.log.push(e); if (o.log.length > 30) o.log.shift(); }
    for (const [id, n] of items) e.items[id] = (e.items[id] || 0) + n;
    if (boom) e.booms++;
  };
  Hub.prototype.who = function (pl, d) {
    const tier = Math.round(num(d && d.tier, 0, 6, 0));
    const pick = PICKS.find((p) => p.pick === tier) || PICKS[0];
    return { id: pl.id, x: pl.x, y: pl.y, tier, speed: pick.speed };
  };
  Hub.prototype.chestUpdate = function (i, slots) {
    const set = new Set(this.watch.get(i) || []);
    const owner = this.world.ownerAt(i % W, Math.floor(i / W));
    if (owner) set.add(owner); // owners always hear about their own chests
    for (const id of set) this.out.one(id, "chest", { i, slots });
  };
  Hub.prototype.plotChests = function (k) {
    const out = {};
    if (k == null || k < 0) return out;
    const p = this.world.plots[k];
    for (let y = PLOT_Y0; y < PLOT_Y0 + PLOT_H; y++) for (let x = p.x0; x < p.x0 + PLOT_W; x++) {
      const c = this.world.chests.get(y * W + x);
      if (c) out[y * W + x] = c;
    }
    return out;
  };
  Hub.prototype.handle = function (id, ev, d) {
    const pl = this.players.get(id);
    if (!pl || !pl.online) return { ok: false, err: "Not in the world." };
    d = d || {};
    const W_ = this.world, now = this.now();
    switch (ev) {
      case "pos": {
        pl.x = num(d.x, 0, W * T, pl.x); pl.y = num(d.y, 0, H * T, pl.y);
        pl.f = d.f < 0 ? -1 : 1; pl.a = num(d.a, 0, 9, 0) | 0; pl.h = num(d.h, 0, 255, 0) | 0;
        return null;
      }
      case "dig": {
        const x = num(d.x, 0, W - 1, 0) | 0, y = num(d.y, 0, H - 1, 0) | 0;
        if (now - pl.digAt < 45) return { ok: false, err: "" };
        pl.digAt = now;
        const r = W_.dig(this.who(pl, d), x, y);
        if (r.ok && r.raid) this.raidNote(r.raid, pl, r.drops.slice(0, 20));
        return r;
      }
      case "place": {
        const x = num(d.x, 0, W - 1, 0) | 0, y = num(d.y, 0, H - 1, 0) | 0;
        return W_.place(this.who(pl, d), x, y, num(d.id, 0, 255, 0) | 0);
      }
      case "boom": {
        const x = num(d.x, 0, W - 1, 0) | 0, y = num(d.y, 0, H - 1, 0) | 0;
        const r = W_.boom(this.who(pl, d), x, y);
        if (r.ok) {
          this.out.all("boom", { x, y, by: pl.pub });
          for (const o of r.raided) this.raidNote(o, pl, [], true);
        }
        return r;
      }
      case "chestOpen": {
        const x = num(d.x, 0, W - 1, 0) | 0, y = num(d.y, 0, H - 1, 0) | 0;
        const c = W_.chestAt(this.who(pl, d), x, y);
        if (c.err) return { ok: false, err: c.err };
        for (const set of this.watch.values()) set.delete(id);
        if (!this.watch.has(c.i)) this.watch.set(c.i, new Set());
        this.watch.get(c.i).add(id);
        const k = c.plot;
        return { ok: true, i: c.i, slots: c.slots, vault: c.vault, owner: k >= 0 && W_.plots[k].owner ? W_.plots[k].name : "", mine: !c.raid };
      }
      case "chestClose": { for (const set of this.watch.values()) set.delete(id); return null; }
      case "chestTake": {
        const x = num(d.x, 0, W - 1, 0) | 0, y = num(d.y, 0, H - 1, 0) | 0;
        const r = W_.chestTake(this.who(pl, d), x, y, num(d.slot, 0, CHEST_SLOTS - 1, 0) | 0, num(d.n, 0, 999, 0) | 0);
        if (r.ok) { this.chestUpdate(r.i, r.slots); if (r.raid) this.raidNote(r.raid, pl, [r.item]); }
        return r.ok ? { ok: true, item: r.item } : r;
      }
      case "chestPut": {
        const x = num(d.x, 0, W - 1, 0) | 0, y = num(d.y, 0, H - 1, 0) | 0;
        const r = W_.chestPut(this.who(pl, d), x, y, num(d.id, 0, 255, 0) | 0, num(d.n, 0, 999, 0) | 0);
        if (r.ok) this.chestUpdate(r.i, r.slots);
        return r.ok ? { ok: true, stored: r.stored } : r;
      }
      case "sell": {
        const it = ITEMS[num(d.id, 0, 255, 0) | 0], n = num(d.n, 1, 999, 1) | 0;
        if (!it || !(it.sell > 0) || it.cat === "tile") return { ok: false, err: "The market doesn't buy that." };
        const coins = this.market.sell(it.id, n, now);
        this.priceAt = 0;
        return { ok: true, coins, price: this.market.price(it.id, now) };
      }
      case "chat": {
        const k = num(d.k, 0, QUICK_CHAT.length - 1, 0) | 0;
        if (now - pl.chat < 900) return null;
        pl.chat = now;
        this.out.all("chat", { id: pl.pub, k });
        return null;
      }
      default: return { ok: false, err: "Unknown." };
    }
  };
  // Call about 10 times a second.
  Hub.prototype.tick = function (dt) {
    const now = this.now();
    if (this.pending.length) { this.out.all("tiles", this.pending); this.pending = []; }
    const online = [...this.players.values()].filter((p) => p.online);
    if (online.length > 1) this.out.all("pos", online.map((p) => [p.pub, Math.round(p.x), Math.round(p.y), p.f, p.a, p.h]), null, true);
    this.market.tick(dt);
    if (now - this.priceAt > 8000) { this.priceAt = now; this.out.all("market", this.market.table(now)); }
    if (now - this.boardAt > 6000) {
      this.boardAt = now;
      this.board = this.world.plots.filter((p) => p.owner).map((p) => ({ name: p.name, v: this.world.plotValue(p.k), k: p.k })).sort((a, b) => b.v - a.v).slice(0, 8);
      this.out.all("board", this.board);
    }
  };

  return {
    W, H, T, SURF, TOWN_X0, TOWN_X1, PLOT_W, PLOT_H, PLOT_Y0, PLOTS, SHAFT_X, SHAFT_DEPTH, REACH, LAYERS,
    CHEST_SLOTS, INV_SLOTS, HOTBAR, ITEMS, BY, PICKS, TIER_PICK, MARKET_SELL, MARKET_BUY, GEM_RATE, STARTER, START_COINS, QUICK_CHAT,
    hash3, mulberry, generate, digTime, lootRoll, plotOf, inTown, inWorld, depthOf, layerOf, isPlaceable,
    Market, World, Hub, rle, unrle, cleanSlots,
  };
});
