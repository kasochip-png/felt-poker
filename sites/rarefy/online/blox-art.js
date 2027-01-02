// Glint's Hideout 3D: every block texture, painted in code onto one 16 px atlas
// (original pixel art, no images to download). Animated blocks repaint their
// tiles a few times a second.
(function () {
  "use strict";
  const S = 16;

  function rng(seed) {
    let a = seed | 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const shade = (c, f) => c.map((v) => Math.max(0, Math.min(255, Math.round(v * f))));

  // A tiny pixel canvas for one tile.
  function Tile(seed) { this.d = new Uint8ClampedArray(S * S * 4); this.r = rng(seed); }
  Tile.prototype.px = function (x, y, c, a = 255) { if (x < 0 || y < 0 || x >= S || y >= S) return; const i = (y * S + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a; };
  Tile.prototype.get = function (x, y) { const i = (y * S + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2]]; };
  Tile.prototype.noise = function (cols, amt = 0.12) {
    const cs = cols.map(hex);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const c = cs[Math.floor(this.r() * cs.length)];
      this.px(x, y, shade(c, 1 + (this.r() - 0.5) * amt));
    }
    return this;
  };
  Tile.prototype.flecks = function (cols, n, size = 2) {
    const cs = cols.map(hex);
    for (let k = 0; k < n; k++) {
      const x = 1 + Math.floor(this.r() * (S - 2)), y = 1 + Math.floor(this.r() * (S - 2)), c = cs[k % cs.length];
      this.px(x, y, c); if (size > 1) { this.px(x + 1, y, shade(c, 0.85)); this.px(x, y + 1, shade(c, 0.75)); }
      if (size > 2) this.px(x + 1, y + 1, shade(c, 1.15));
    }
    return this;
  };
  Tile.prototype.border = function (c, f = 0.8) {
    const cc = hex(c);
    for (let k = 0; k < S; k++) { this.px(k, 0, shade(cc, 1.15)); this.px(0, k, shade(cc, 1.1)); this.px(k, S - 1, shade(cc, f)); this.px(S - 1, k, shade(cc, f)); }
    return this;
  };
  Tile.prototype.bricks = function (brick, mortar, h = 4, w = 8) {
    const m = hex(mortar);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const row = Math.floor(y / h), off = row % 2 ? w / 2 : 0;
      if (y % h === h - 1 || (x + off) % w === 0) this.px(x, y, shade(m, 1 + (this.r() - 0.5) * 0.1));
    }
    return this;
  };
  Tile.prototype.planks = function (c, dark) {
    const base = hex(c), dk = hex(dark);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const row = Math.floor(y / 4);
      let col = shade(base, 1 + (this.r() - 0.5) * 0.12 + (row % 2 ? 0.04 : -0.02));
      if (y % 4 === 3) col = dk;
      if ((x + row * 5) % 16 === 0 && y % 4 !== 3) col = shade(dk, 1.1);
      this.px(x, y, col);
    }
    return this;
  };
  Tile.prototype.glass = function (tint, alpha = 80) {
    const t = hex(tint);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) this.px(x, y, t, alpha);
    for (let k = 0; k < S; k++) { this.px(k, 0, shade(t, 1.3)); this.px(0, k, shade(t, 1.3)); this.px(k, S - 1, shade(t, 0.8)); this.px(S - 1, k, shade(t, 0.8)); }
    for (let k = 3; k < 7; k++) this.px(k, 9 - k, [255, 255, 255], 170);
    this.px(10, 4, [255, 255, 255], 150); this.px(11, 3, [255, 255, 255], 150);
    return this;
  };
  Tile.prototype.stripes = function (a, b, w = 4, diag = false) {
    const A = hex(a), B = hex(b);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) this.px(x, y, shade(((diag ? x + y : x) / w | 0) % 2 ? A : B, 1 + (this.r() - 0.5) * 0.08));
    return this;
  };
  Tile.prototype.rect = function (x0, y0, w, h, c) { const cc = typeof c === "string" ? hex(c) : c; for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) this.px(x, y, cc); return this; };

  const P = {}; // name -> (tile, frame) => void
  P.dirt = (t) => t.noise(["#7a5233", "#6b4529", "#86603c", "#5e3d24"], 0.1).flecks(["#9a7552", "#4f3220"], 6, 1);
  // grass: soft clumps of lighter and darker blades (the game tints the green by climate)
  P.grass_top = (t) => {
    const a = hex("#5aa83a"), lt = hex("#74c24c"), dk = hex("#468f2c");
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const clump = Math.sin(x * 1.3 + y * 0.6) + Math.cos(y * 1.1 - x * 0.4);
      t.px(x, y, shade(clump > 0.9 ? mix(a, lt, 0.5) : clump < -1 ? mix(a, dk, 0.6) : a, 1 + (t.r() - 0.5) * 0.14));
    }
    for (let k = 0; k < 14; k++) { const x = (t.r() * S) | 0, y = (t.r() * (S - 1)) | 0; t.px(x, y, lt); t.px(x, y + 1, shade(dk, 1.05)); }
  };
  P.grass_side = (t) => {
    P.dirt(t);
    const g = hex("#5aa83a");
    for (let x = 0; x < S; x++) {
      const d = 2 + Math.floor(t.r() * 2) + (t.r() < 0.25 ? 2 : 0);
      for (let y = 0; y < d; y++) t.px(x, y, shade(g, (y === 0 ? 1.12 : 1) + (t.r() - 0.5) * 0.14));
      t.px(x, d, shade(hex("#4f3220"), 0.95)); // a dark lip of roots under the turf
    }
  };
  P.stone = (t) => t.noise(["#8b8d92", "#7e8085", "#96989d", "#74767b"], 0.08).flecks(["#a5a7ac", "#64666a"], 8, 2);
  P.sand = (t) => { t.noise(["#e3d39a", "#dccb8f", "#ead9a3", "#d9c78c"], 0.05); for (let y = 2; y < S; y += 5) for (let x = 0; x < S; x++) if ((x + y) % 7 < 4) t.px(x, (y + (x >> 2)) % S, hex("#cdb97c")); t.flecks(["#f4e7bd", "#b9a46c"], 5, 1); };
  P.gravel = (t) => t.noise(["#8f8a84", "#7a756f", "#a39e97", "#696460"], 0.14).flecks(["#b5b0aa", "#55504b"], 12, 2);
  // bark: wavy grooves, light ridges, the odd knot
  P.log_side = (t) => {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const w = (x + Math.round(Math.sin(y * 0.7 + x) * 0.8)) % 4;
      t.px(x, y, shade(hex(w === 0 ? "#4b321c" : w === 1 ? "#7c5934" : "#6c4c2b"), 1 + (t.r() - 0.5) * 0.14));
    }
    const kx = 3 + ((t.r() * 9) | 0), ky = 3 + ((t.r() * 9) | 0);
    t.rect(kx, ky, 2, 2, "#3e2915"); t.px(kx, ky, hex("#8a6640"));
  };
  P.log_top = (t) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x - 7.5, y - 7.5); t.px(x, y, d > 7 ? hex("#5a3d22") : shade(hex(Math.floor(d) % 2 ? "#b58d5a" : "#a37b4b"), 1 + (t.r() - 0.5) * 0.08)); } };
  // leaves: little clusters lit from the top left, with gaps you can see sky through
  P.leaves = (t) => {
    const base = hex("#378a28"), hi = hex("#5cae3e"), lo = hex("#246b1b");
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const cx = x % 4, cy = (y + (((x / 4) | 0) % 2) * 2) % 4;
      const c = cx + cy <= 1 ? hi : cx + cy >= 5 ? lo : base;
      const hole = t.r() < 0.14 && cx + cy >= 4;
      t.px(x, y, shade(c, 0.9 + t.r() * 0.2), hole ? 0 : 255);
    }
  };
  P.leafy = (t) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const on = t.r() > 0.1; t.px(x, y, shade(hex(t.r() > 0.5 ? "#4aa13a" : "#3a8a2c"), 0.85 + t.r() * 0.3), on ? 255 : 0); } };
  P.snow = (t) => t.noise(["#f4f8fc", "#e9f0f7", "#ffffff"], 0.04);
  P.snow_side = (t) => { P.dirt(t); for (let x = 0; x < S; x++) { const d = 3 + Math.floor(t.r() * 2); for (let y = 0; y < d; y++) t.px(x, y, hex("#f1f6fb")); } };
  P.water = (t, f) => {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const w = Math.sin((x + f * 0.7) * 0.8 + y * 0.4) * 0.5 + 0.5, w2 = Math.sin((y - f * 0.5) * 0.9 - x * 0.3) * 0.5 + 0.5;
      const c = mix(hex("#2b6fcf"), hex("#58a2f2"), w * 0.45 + w2 * 0.25);
      t.px(x, y, w * w2 > 0.82 ? mix(c, [220, 240, 255], 0.45) : c, 175);
    }
  };
  P.bedrock = (t) => t.noise(["#3a3a3e", "#2a2a2e", "#55555a", "#1e1e22"], 0.2);
  const ore = (c1, c2) => (t) => { P.stone(t); t.flecks([c1, c2, c1], 7, 3); };
  P.coal_ore = ore("#2b2b2e", "#1a1a1c");
  P.copper_ore = ore("#e08a4f", "#b8623a");
  P.iron_ore = ore("#e0c2a8", "#c8a184");
  P.gold_ore = ore("#ffd54a", "#e0a923");
  P.crystal_ore = ore("#9ff3ff", "#c79cff");
  P.coal = (t) => t.noise(["#2a2a2d", "#1d1d20", "#36363a"], 0.15).flecks(["#4a4a50"], 8, 1).border("#2a2a2d");
  P.copper = (t) => t.noise(["#d98a52", "#c27444", "#e9a06a"], 0.12).flecks(["#5fbf9c", "#f3b98a"], 6, 2).border("#c27444");
  P.iron = (t) => t.noise(["#d8c3b0", "#c4ad98", "#e6d4c3"], 0.1).flecks(["#a88f7a"], 8, 2).border("#c4ad98");
  P.gold = (t) => t.noise(["#ffd54a", "#f0bf2f", "#ffe37a"], 0.1).flecks(["#fff3b0", "#c9931c"], 8, 2).border("#e0a923");
  P.crystal = (t) => { t.glass("#8be9ff", 140); t.flecks(["#ffffff", "#d7b8ff"], 6, 2); };
  P.town_cobble = (t) => { t.noise(["#a9a39a", "#9a948b", "#b6b0a7"], 0.08); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (((x / 5 | 0) + (y / 5 | 0)) % 2 === 0 && (x % 5 === 0 || y % 5 === 0)) t.px(x, y, hex("#7f7a72")); };
  P.path = (t) => t.noise(["#b39a6e", "#a68d62", "#c0a87c"], 0.1).flecks(["#8b7550"], 6, 1);
  P.planks = (t) => t.planks("#b8874e", "#7a5530");
  P.dark_planks = (t) => t.planks("#5b3a22", "#3a2414");
  P.birch_planks = (t) => t.planks("#e3cf98", "#b59e66");
  P.stall_top = (t) => t.stripes("#e8463e", "#f7efe2", 4);
  P.stall_side = (t) => { t.planks("#b8874e", "#7a5530"); t.rect(2, 3, 12, 5, "#3c8a4a"); t.rect(4, 4, 2, 2, "#ffd54a"); t.rect(8, 4, 2, 2, "#e8463e"); t.rect(11, 4, 2, 2, "#5fb4ff"); };
  P.board_side = (t) => { t.planks("#8a5d34", "#5a3a1f"); t.rect(2, 2, 12, 12, "#f3e6c4"); for (let y = 4; y < 13; y += 3) t.rect(3, y, 8 + (y % 2) * 2, 1, "#6b5a40"); t.rect(11, 9, 3, 3, "#ffcc4d"); };
  P.altar_top = (t, f) => { t.noise(["#4b3f6b", "#3f345c", "#56497a"], 0.08); const g = 0.6 + 0.4 * Math.sin(f * 0.25); for (let y = 4; y < 12; y++) for (let x = 4; x < 12; x++) if (Math.abs(x - 7.5) + Math.abs(y - 7.5) < 4.5) t.px(x, y, mix(hex("#c77dff"), hex("#ffffff"), g * 0.5)); };
  P.altar_side = (t) => { t.noise(["#4b3f6b", "#3f345c", "#56497a"], 0.08); t.rect(0, 0, 16, 2, "#ffcc4d"); t.rect(6, 5, 4, 6, "#c77dff"); t.rect(7, 6, 2, 4, "#efd9ff"); };
  P.lamp = (t) => { t.rect(0, 0, 16, 16, "#3b2f24"); t.rect(2, 2, 12, 12, "#ffe7a0"); t.rect(4, 4, 8, 8, "#fff6d6"); for (let k = 2; k < 14; k++) { t.px(7, k, hex("#3b2f24")); t.px(k, 7, hex("#3b2f24")); } };
  P.plot_post = (t) => { t.planks("#c99a5c", "#8a6236"); t.rect(0, 0, 16, 3, "#ffcc4d"); };
  P.cobble = (t) => { t.noise(["#8b8d92", "#7a7c81"], 0.1); for (let k = 0; k < 9; k++) { const x = Math.floor(t.r() * 13), y = Math.floor(t.r() * 13), w = 3 + Math.floor(t.r() * 3); for (let a = 0; a < w; a++) { t.px(x + a, y, hex("#5d5f63")); t.px(x, y + a, hex("#a7a9ad")); } } };
  P.bricks = (t) => t.noise(["#b4513c", "#a5462f", "#c25d46"], 0.08).bricks("#b4513c", "#d8c8b4");
  P.stone_bricks = (t) => t.noise(["#8f9196", "#83858a", "#9b9da2"], 0.06).bricks("", "#66686c", 8, 8);
  P.smooth_stone = (t) => t.noise(["#a6a8ad", "#9fa1a6"], 0.04).border("#a6a8ad", 0.75);
  P.glass = (t) => t.glass("#cfeaff", 55);
  P.bookshelf = (t) => { t.planks("#b8874e", "#7a5530"); const cs = ["#b23a3a", "#3a6cb2", "#3aa25a", "#d1a23a", "#7a3ab2"]; for (const y0 of [1, 9]) for (let x = 1; x < 15; x += 2) t.rect(x, y0, 2, 6, cs[Math.floor(t.r() * cs.length)]); };
  P.hay_top = (t) => { t.noise(["#d9b23e", "#c9a232", "#e6c14f"], 0.1); for (let y = 0; y < S; y += 3) t.rect(0, y, 16, 1, "#b38a26"); };
  P.hay_side = (t) => { t.noise(["#d9b23e", "#c9a232", "#e6c14f"], 0.1); t.rect(0, 4, 16, 2, "#8a3a26"); t.rect(0, 11, 16, 2, "#8a3a26"); };
  P.roof_red = (t) => { t.noise(["#b8413a", "#a8362f"], 0.08); for (let y = 3; y < S; y += 4) for (let x = 0; x < S; x++) t.px(x, y, hex("#7c2621")); };
  P.roof_blue = (t) => { t.noise(["#3a5fb8", "#2f50a8"], 0.08); for (let y = 3; y < S; y += 4) for (let x = 0; x < S; x++) t.px(x, y, hex("#213a7c")); };
  P.thatch = (t) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) t.px(x, y, shade(hex(x % 3 ? "#c9a14e" : "#a9823a"), 0.9 + t.r() * 0.2)); };
  const wool = (c) => (t) => { t.noise([c], 0.1); for (let y = 0; y < S; y += 2) for (let x = (y / 2) % 2; x < S; x += 2) t.px(x, y, shade(hex(c), 0.92)); };
  P.wool_white = wool("#eef0f3"); P.wool_red = wool("#c8383a"); P.wool_orange = wool("#e98a2c"); P.wool_yellow = wool("#f0cf35");
  P.wool_green = wool("#56a33c"); P.wool_blue = wool("#3557c8"); P.wool_purple = wool("#8a3ac2"); P.wool_black = wool("#26262b");
  P.flowers_top = (t) => { P.grass_top(t); t.flecks(["#ff6b8a", "#ffd54a", "#b28cff", "#ffffff"], 10, 2); };
  P.flowers_side = (t) => { t.planks("#9a6a3c", "#6a4424"); t.rect(0, 0, 16, 4, "#5fae3c"); t.flecks(["#ff6b8a", "#ffd54a"], 3, 1); };
  // plants (crossed cards, transparent background)
  const blade = (t, x, h, lean, cols) => { let fx = x; for (let k = 0; k < h; k++) { const y = 15 - k; t.px(Math.round(fx), y, shade(hex(cols[k % cols.length]), 0.8 + k / h * 0.4)); fx += lean; } };
  P.tuft = (t) => { const g = ["#4f9a33", "#5fae3c", "#6cc046", "#438a2b"]; for (let k = 0; k < 9; k++) blade(t, 2 + t.r() * 12, 5 + t.r() * 9, (t.r() - 0.5) * 0.5, g); };
  const flower = (t, petal, mid) => {
    const g = ["#3f8a2b", "#4f9a33"]; blade(t, 7, 9, 0, g); blade(t, 8, 5, 0.35, g); blade(t, 6, 4, -0.4, g);
    const cx = 7, cy = 5, p = hex(petal);
    for (const [dx, dy] of [[0, -2], [-2, 0], [2, 0], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [-1, 0], [1, 0], [0, 1]]) t.px(cx + dx, cy + dy, shade(p, 0.85 + t.r() * 0.3));
    t.px(cx, cy, hex(mid)); t.px(cx + 1, cy, shade(hex(mid), 0.85));
  };
  P.poppy = (t) => flower(t, "#e8343c", "#2a1a1a");
  P.daisy = (t) => flower(t, "#f6f4ee", "#f5c03a");
  P.bluebell = (t) => { const g = ["#3f8a2b", "#4f9a33"]; blade(t, 7, 11, 0.05, g); for (const [x, y] of [[5, 5], [9, 7], [6, 9], [9, 4]]) { const c = hex("#6f8cff"); t.px(x, y, c); t.px(x + 1, y, shade(c, 0.8)); t.px(x, y + 1, shade(c, 0.7)); t.px(x + 1, y + 1, shade(c, 0.6)); } };
  P.sunbloom = (t) => flower(t, "#ffcc2e", "#a0521c");
  P.crate_box = (t) => { t.planks("#c99a5c", "#8a6236"); t.border("#6a4424", 0.9); for (let k = 1; k < 15; k++) t.px(k, k, hex("#6a4424")); };
  P.stripes = (t) => t.stripes("#f7efe2", "#3aa0d8", 4);
  // crate blocks
  P.pastel_pink = (t) => t.noise(["#ffc6d9", "#ffbcd2"], 0.05).border("#ffc6d9", 0.88);
  P.pastel_mint = (t) => t.noise(["#bff2dc", "#b2ecd2"], 0.05).border("#bff2dc", 0.88);
  P.pastel_sky = (t) => t.noise(["#c6e2ff", "#b9daff"], 0.05).border("#c6e2ff", 0.88);
  P.pastel_lemon = (t) => t.noise(["#fff3b0", "#fbeda2"], 0.05).border("#fff3b0", 0.88);
  P.terracotta = (t) => t.noise(["#c4693e", "#b85f36", "#cf7448"], 0.06);
  P.clay_tiles = (t) => t.noise(["#d47a4f", "#c96f45"], 0.06).bricks("", "#9c4f2f", 8, 8);
  P.marble = (t) => { t.noise(["#f1f1f4", "#e9e9ee", "#f7f7fa"], 0.03); let x = 2, y = 0; for (let k = 0; k < 22; k++) { t.px(x, y, hex("#b9bac4")); y++; x += t.r() < 0.5 ? 1 : 0; if (y >= S) { y = 0; x = Math.floor(t.r() * 14); } } };
  P.jade = (t) => { t.noise(["#3fae7e", "#35a073", "#4bbd8b"], 0.08); t.flecks(["#8be0b8", "#2a7f5a"], 8, 2); t.border("#2f8f66", 0.8); };
  P.mossy_bricks = (t) => { P.stone_bricks(t); t.flecks(["#5f9c3a", "#4c8a2f"], 14, 2); };
  P.honeycomb = (t) => { t.noise(["#f0b030", "#e8a020"], 0.06); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const yy = (y + ((x / 4 | 0) % 2) * 2) % 4; if (x % 4 === 0 || yy === 0) t.px(x, y, hex("#b8740f")); } };
  P.checker = (t) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) t.px(x, y, ((x >> 2) + (y >> 2)) % 2 ? hex("#1f1f24") : hex("#f3f3f6")); };
  P.copper_tiles = (t) => { t.noise(["#d98a52", "#c97c48"], 0.06).bricks("", "#9a5530", 8, 8); t.flecks(["#5fbf9c"], 5, 1); };
  const neon = (c) => (t) => { t.rect(0, 0, 16, 16, "#1b1b2a"); for (let k = 1; k < 15; k++) { t.px(k, 1, hex(c)); t.px(1, k, hex(c)); t.px(k, 14, hex(c)); t.px(14, k, hex(c)); } t.rect(4, 4, 8, 8, c); t.rect(6, 6, 4, 4, "#ffffff"); };
  P.neon_pink = neon("#ff4fd8"); P.neon_cyan = neon("#3ff0ff");
  P.ice_crystal = (t) => { t.glass("#a8e6ff", 150); t.flecks(["#ffffff", "#d0f4ff"], 8, 2); };
  P.lava_lamp = (t, f) => { t.rect(0, 0, 16, 16, "#2a1830"); for (let k = 0; k < 4; k++) { const cy = (((f * 0.35 + k * 4.2) % 18) + 18) % 18 - 1, cx = 4 + ((k * 5) % 8); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 5) t.px(Math.round(cx + x), Math.round(15 - cy + y), mix(hex("#ff7a2a"), hex("#ffd54a"), (y + 2) / 4)); } t.border("#4a2a50", 0.8); };
  P.starry = (t, f) => { t.noise(["#141c3a", "#18224a", "#101632"], 0.1); const r = rng(77); for (let k = 0; k < 10; k++) { const x = Math.floor(r() * 16), y = Math.floor(r() * 16), tw = Math.sin(f * 0.4 + k * 1.7) > 0; t.px(x, y, tw ? hex("#ffffff") : hex("#8fa4ff")); } };
  P.gold_bricks = (t) => t.noise(["#ffd54a", "#f0bf2f", "#ffe37a"], 0.06).bricks("", "#c9931c", 4, 8);
  P.galaxy = (t, f) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = Math.atan2(y - 7.5, x - 7.5), d = Math.hypot(x - 7.5, y - 7.5); const v = Math.sin(a * 2 + d * 0.8 - f * 0.3) * 0.5 + 0.5; t.px(x, y, mix(hex("#1a0f3a"), hex(d < 3 ? "#ffe6ff" : "#b05cff"), v * (1 - d / 14))); } };
  P.rainbow = (t, f) => { const cs = ["#ff5a5a", "#ff9f40", "#ffe14a", "#5fd46a", "#4fa8ff", "#a05cff"].map(hex); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = ((x + y + Math.floor(f)) / 3 | 0) % cs.length; t.px(x, y, cs[k]); } };
  P.glint_top = (t) => t.noise(["#5b6cff", "#5263f5"], 0.05).border("#5b6cff", 0.8);
  P.glint_face = (t) => { P.glint_top(t); t.rect(4, 5, 2, 3, "#ffffff"); t.rect(10, 5, 2, 3, "#ffffff"); t.rect(5, 6, 1, 2, "#1b1b2a"); t.rect(11, 6, 1, 2, "#1b1b2a"); t.rect(5, 11, 6, 1, "#1b1b2a"); t.px(4, 10, hex("#1b1b2a")); t.px(11, 10, hex("#1b1b2a")); t.rect(7, 1, 2, 3, "#ffcc4d"); };
  P.prism_core = (t, f) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const h = ((x + y) * 18 + f * 12) % 360; const c = hsl(h, 0.85, 0.7); t.px(x, y, c, 200); } t.border("#ffffff", 0.9); };
  P.dragon_scale = (t, f) => { const g = 0.85 + 0.15 * Math.sin(f * 0.3); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const yy = (y + ((x / 4 | 0) % 2) * 2) % 4; const c = yy === 0 ? hex("#0f3d2a") : mix(hex("#1f8a5a"), hex("#7cffc4"), (3 - yy) / 6); t.px(x, y, shade(c, g)); } };
  P.crown_top = (t) => { P.gold_bricks(t); t.rect(5, 5, 6, 6, "#ff4f6d"); t.rect(6, 6, 2, 2, "#ffc2cf"); };
  P.crown_side = (t) => { t.rect(0, 0, 16, 16, "#ffd54a"); for (let x = 0; x < S; x++) { const peak = x % 5 === 2 ? 0 : x % 5 === 1 || x % 5 === 3 ? 2 : 4; for (let y = 0; y < peak; y++) t.px(x, y, hex("#7a4ab8")); } t.rect(0, 10, 16, 3, "#e0a923"); t.rect(3, 6, 2, 2, "#3ff0ff"); t.rect(7, 5, 2, 2, "#ff4f6d"); t.rect(11, 6, 2, 2, "#6fe08a"); };

  function hsl(h, s, l) {
    h /= 360; const a = s * Math.min(l, 1 - l);
    const f = (n) => { const k = (n + h * 12) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
    return [f(0), f(8), f(4)];
  }

  // Build the atlas canvas for a list of texture names.
  function build(names) {
    const cols = 16, rows = Math.ceil(names.length / cols);
    const cv = document.createElement("canvas");
    cv.width = cols * S; cv.height = Math.max(1, rows) * S;
    const ctx = cv.getContext("2d");
    const slot = {};
    const anim = [];
    names.forEach((n, k) => {
      slot[n] = k;
      const t = new Tile(k * 97 + n.length * 13 + 5);
      const fn = P[n] || ((tt) => tt.noise(["#ff00ff", "#000000"]));
      fn(t, 0);
      ctx.putImageData(new ImageData(t.d, S, S), (k % cols) * S, Math.floor(k / cols) * S);
      if (fn.length >= 2) anim.push(n);
    });
    return {
      canvas: cv, slot, cols, rows, size: S,
      animate(frame) {
        for (const n of anim) {
          const k = slot[n];
          const t = new Tile(k * 97 + n.length * 13 + 5);
          P[n](t, frame);
          ctx.putImageData(new ImageData(t.d, S, S), (k % cols) * S, Math.floor(k / cols) * S);
        }
        return anim.length > 0;
      },
      // a small square icon (top + two sides as a little isometric cube) for the UI
      icon(top, side, px = 40, flat) {
        const c = document.createElement("canvas"); c.width = c.height = px;
        const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
        const sx = (n) => [(slot[n] % cols) * S, Math.floor(slot[n] / cols) * S];
        if (flat) { const [x, y] = sx(top); g.drawImage(cv, x, y, S, S, 0, 0, px, px); return c.toDataURL(); }
        const h = px / 2, q = px / 4;
        const face = (n, m, shadeA) => {
          g.save(); g.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
          const [x, y] = sx(n); g.drawImage(cv, x, y, S, S, 0, 0, 1, 1);
          if (shadeA) { g.fillStyle = `rgba(0,0,0,${shadeA})`; g.fillRect(0, 0, 1, 1); }
          g.restore();
        };
        face(top, [h, q, -h, q, h, 0], 0);           // top diamond
        face(side, [h, q, 0, h, 0, q], 0.18);        // left
        face(side, [h, -q, 0, h, h, h], 0.36);       // right
        return c.toDataURL();
      },
    };
  }

  window.BloxArt = { build, painters: P, S };
})();
