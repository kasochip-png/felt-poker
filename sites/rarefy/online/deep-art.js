// Pixel art for The Deep, drawn in code at load (16x16 per tile or item), so
// there are no image files to fetch on slow school wifi.
(function () {
  const T = 16;
  function rnd(seed) { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function seedOf(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h; }
  function canvas() { const c = document.createElement("canvas"); c.width = T; c.height = T; return c; }
  const px = (g, x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

  // ---------- textures ----------
  function speckle(g, key, base, cols, n, size = [1, 2]) {
    px(g, 0, 0, base, T, T);
    const r = rnd(seedOf(key));
    for (let i = 0; i < n; i++) px(g, Math.floor(r() * T), Math.floor(r() * T), cols[i % cols.length], size[0] + Math.floor(r() * (size[1] - size[0] + 1)), 1);
  }
  function rocky(g, key, base, dark, light) {
    px(g, 0, 0, base, T, T);
    const r = rnd(seedOf(key));
    // a few soft "stones" with a highlight on top and shade below
    for (let i = 0; i < 6; i++) {
      const x = Math.floor(r() * 13), y = Math.floor(r() * 13), w = 3 + Math.floor(r() * 4), h = 2 + Math.floor(r() * 3);
      px(g, x, y + h, dark, w, 1); px(g, x + w, y, dark, 1, h + 1); px(g, x, y, light, w, 1);
    }
    for (let i = 0; i < 10; i++) px(g, Math.floor(r() * T), Math.floor(r() * T), i % 2 ? dark : light, 1, 1);
  }
  function oreOn(g, key, hostDraw, c1, c2, c3) {
    hostDraw(g);
    const r = rnd(seedOf(key + "o"));
    const spots = [[3, 3], [10, 4], [5, 10], [11, 11], [8, 7]];
    for (let i = 0; i < spots.length; i++) {
      if (i === 4 && r() < 0.5) continue;
      const [x, y] = spots[i];
      const ox = x + Math.floor(r() * 2) - 1, oy = y + Math.floor(r() * 2) - 1;
      px(g, ox, oy, c2, 3, 2); px(g, ox + 1, oy - 1, c2, 1, 1); px(g, ox, oy + 2, c3, 3, 1);
      px(g, ox, oy, c1, 1, 1); px(g, ox + 1, oy, c1, 1, 1);
    }
  }
  function planks(g, a, b, c) {
    px(g, 0, 0, a, T, T);
    for (const y of [0, 4, 8, 12]) px(g, 0, y + 3, b, T, 1);
    for (const [x, y] of [[5, 0], [12, 4], [3, 8], [9, 12]]) px(g, x, y, b, 1, 3);
    for (const [x, y] of [[1, 1], [8, 5], [11, 9], [2, 13]]) px(g, x, y, c, 3, 1);
  }
  function bricks(g, mortar, a, b) {
    px(g, 0, 0, mortar, T, T);
    for (let row = 0; row < 4; row++) {
      const off = row % 2 ? 4 : 0;
      for (let col = -1; col < 2; col++) {
        const x = col * 8 + off;
        px(g, x + 1, row * 4 + 1, a, 7, 3);
        px(g, x + 1, row * 4 + 1, b, 7, 1);
      }
    }
  }
  function bevel(g, base, light, dark, shine) {
    px(g, 0, 0, dark, T, T); px(g, 1, 1, base, 14, 14);
    px(g, 1, 1, light, 14, 1); px(g, 1, 1, light, 1, 14);
    px(g, 3, 3, shine, 3, 1); px(g, 3, 3, shine, 1, 3);
  }
  function cloth(g, c, d, l) {
    px(g, 0, 0, c, T, T);
    for (let y = 0; y < T; y += 2) for (let x = (y / 2) % 2; x < T; x += 2) px(g, x, y, d, 1, 1);
    px(g, 0, 0, l, T, 1); px(g, 0, 15, d, T, 1);
  }

  // ---------- pixel strings ----------
  function art(g, rows, pal) {
    rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = pal[row[x]]; if (c) px(g, x, y, c); } });
  }
  function gem(g, a, b, c, d) {
    art(g, [
      "................",
      "................",
      "................",
      ".....aaaaaa.....",
      "....abbbbbba....",
      "...abwwbbbbca...",
      "..abwbbbbbbbca..",
      "..aaaaaaaaaaaa..",
      "...accbbbbbda...",
      "....acbbbbda....",
      ".....acbbda.....",
      "......acda......",
      ".......aa.......",
      "................",
      "................",
      "................",
    ], { a, b, c, d, w: "#ffffff" });
  }
  function nugget(g, a, b, c) {
    art(g, [
      "................",
      "................",
      "................",
      "................",
      "......aaa.......",
      "....aabbbaa.....",
      "...abwbbbbba....",
      "..abwbbbbbbbaa..",
      "..abbbbbbbbbbca.",
      "..abbbbbbbbbcca.",
      "...acbbbbbccca..",
      "....acccccccaa..",
      ".....aaaaaaa....",
      "................",
      "................",
      "................",
    ], { a, b, c, w: "#ffffff" });
  }

  const S = {};
  function make(key, draw) { const c = canvas(); const g = c.getContext("2d"); draw(g); S[key] = c; }

  const host = {
    stone: (g) => rocky(g, "stone", "#77738a", "#5d596e", "#9692aa"),
    slate: (g) => rocky(g, "slate", "#4f5a6e", "#3b4456", "#6b788e"),
    basalt: (g) => rocky(g, "basalt", "#3d3346", "#2b2433", "#55485f"),
    voidrock: (g) => rocky(g, "voidrock", "#241b36", "#160f24", "#3a2c55"),
  };
  const oreHost = (d) => (d < 60 ? host.stone : d < 120 ? host.slate : d < 180 ? host.basalt : host.voidrock);

  function build() {
    // nature
    make("dirt", (g) => speckle(g, "dirt", "#7b4a2b", ["#6c4026", "#93603a", "#5e3820"], 26));
    make("grass", (g) => { speckle(g, "grassd", "#7b4a2b", ["#6c4026", "#93603a"], 16); px(g, 0, 0, "#3ee08a", T, 4); px(g, 0, 4, "#2fbf6e", T, 1); const r = rnd(5); for (let x = 0; x < T; x++) if (r() < 0.5) px(g, x, 5, "#2fbf6e", 1, 1 + Math.floor(r() * 2)); for (let x = 0; x < T; x += 3) px(g, x, 0, "#8af5b9", 1, 1); });
    make("sand", (g) => speckle(g, "sand", "#e6c77f", ["#d4b26a", "#f3dc9c", "#c9a35a"], 30, [1, 1]));
    make("gravel", (g) => { speckle(g, "gravel", "#8a8478", ["#6f6a60"], 6); const r = rnd(3); for (let i = 0; i < 14; i++) { const x = Math.floor(r() * 14), y = Math.floor(r() * 14); px(g, x, y, ["#a39d91", "#5f5a52", "#7d776b"][i % 3], 2, 2); } });
    make("clay", (g) => { px(g, 0, 0, "#b98a76", T, T); for (const y of [3, 8, 13]) px(g, 0, y, "#a77a66", T, 1); speckle2(g, "clay", ["#c99c88"], 8); });
    make("stone", host.stone);
    make("mossy", (g) => { host.stone(g); const r = rnd(9); for (let i = 0; i < 18; i++) px(g, Math.floor(r() * T), Math.floor(r() * 7), i % 2 ? "#3fae6e" : "#2d8a55", 2, 1); px(g, 0, 0, "#3fae6e", T, 1); });
    make("slate", host.slate);
    make("basalt", host.basalt);
    make("voidrock", (g) => { host.voidrock(g); px(g, 4, 6, "#7b5cff", 1, 1); px(g, 11, 11, "#7b5cff", 1, 1); });
    make("log", (g) => { px(g, 0, 0, "#8a5a2e", T, T); for (const x of [2, 6, 10, 13]) px(g, x, 0, "#6e4522", 1, T); px(g, 4, 3, "#a8733d", 1, 4); px(g, 8, 9, "#a8733d", 1, 5); });
    make("leaves", (g) => { const r = rnd(11); for (let i = 0; i < 70; i++) px(g, Math.floor(r() * T), Math.floor(r() * T), ["#2fbf6e", "#259a58", "#4fe08a"][i % 3], 2, 2); });
    make("bedrock", (g) => { px(g, 0, 0, "#1b1726", T, T); const r = rnd(13); for (let i = 0; i < 12; i++) px(g, Math.floor(r() * 14), Math.floor(r() * 14), "#2c2540", 3, 2); });
    make("lava", (g) => { px(g, 0, 0, "#ff5a1f", T, T); const r = rnd(17); for (let i = 0; i < 16; i++) px(g, Math.floor(r() * T), Math.floor(r() * T), i % 2 ? "#ffb02e" : "#c8340f", 3, 1); });
    make("cobble", (g) => { px(g, 0, 0, "#6f6a7d", T, T); for (const [x, y, w, h] of [[0, 0, 7, 5], [8, 0, 8, 6], [0, 6, 5, 5], [6, 7, 6, 4], [13, 7, 3, 4], [0, 12, 8, 4], [9, 12, 7, 4]]) { px(g, x, y, "#8d88a0", w - 1, h - 1); px(g, x, y, "#a6a1b8", w - 1, 1); } });
    make("town_ladder", (g) => { px(g, 2, 0, "#7c7f8f", 2, T); px(g, 12, 0, "#7c7f8f", 2, T); for (const y of [2, 7, 12]) px(g, 2, y, "#b3b6c6", 12, 2); });
    make("buried_chest", (g) => { host.stone(g); px(g, 2, 5, "#5a3517", 12, 9); px(g, 3, 6, "#8e5628", 10, 7); px(g, 3, 6, "#b9773e", 10, 2); px(g, 2, 9, "#ffd23f", 12, 1); px(g, 7, 8, "#ffd23f", 2, 3); px(g, 3, 12, "#5a3517", 10, 1); });
    make("fossil_rock", (g) => { host.slate(g); px(g, 4, 5, "#e8e0c8", 8, 1); for (const x of [5, 7, 9, 11]) px(g, x, 3, "#e8e0c8", 1, 5); px(g, 3, 5, "#e8e0c8", 2, 2); px(g, 12, 6, "#cfc6aa", 2, 1); });

    // ore tiles: host rock plus coloured flecks
    const ORE_C = {
      coal: ["#4a4458", "#26222f", "#15121c", 10],
      copper: ["#ffc29a", "#e07a3f", "#a24e22", 20],
      tin: ["#f1f4f8", "#b8c2cc", "#7f8a96", 30],
      iron: ["#f5d2b8", "#c9967a", "#8a5f4b", 40],
      quartz: ["#ffffff", "#e9e4ff", "#b9b0e0", 50],
      pyrite: ["#fff6b0", "#d9c35a", "#9a8530", 60],
      silver: ["#ffffff", "#d5dbe6", "#98a2b5", 80],
      gold: ["#fff3a1", "#ffd23f", "#c99a14", 100],
      amethyst: ["#f0ccff", "#b26bff", "#7a3cc9", 110],
      sapphire: ["#cfe3ff", "#3f8cff", "#2058c4", 140],
      ruby: ["#ffc2cc", "#ff3d5e", "#b5173a", 150],
      emerald: ["#c9ffe6", "#2ee59a", "#13a066", 170],
      diamond: ["#ffffff", "#9ff6ff", "#4fc6d8", 190],
      prism: ["#ffffff", "#ff7ad9", "#7f6bff", 205],
      starmetal: ["#ffffff", "#ffe27a", "#ff7a3d", 215],
    };
    for (const [k, [a, b, c, d]] of Object.entries(ORE_C)) make(k + "_ore", (g) => oreOn(g, k, oreHost(d), a, b, c));

    // ore items
    make("coal", (g) => nugget(g, "#15121c", "#3a3448", "#26222f"));
    make("copper", (g) => nugget(g, "#7a3a18", "#e07a3f", "#b2582a"));
    make("tin", (g) => nugget(g, "#5f6a76", "#c3ccd6", "#99a4b0"));
    make("iron", (g) => { art(g, ["", "", "", "", "", "", "....aaaaaaaa....", "...abbbbbbbbca..", "..abwwbbbbbbcca.", "..abbbbbbbbbcca.", "..accccccccccca.", "...aaaaaaaaaaa..", "", "", "", ""], { a: "#4b4f5c", b: "#b9bfcc", c: "#8b91a0", w: "#ffffff" }); });
    make("quartz", (g) => gem(g, "#8f86b8", "#f2efff", "#cfc8f0", "#b2a8de"));
    make("pyrite", (g) => { art(g, ["", "", "", "", ".....aaaaaa.....", "....abbbbbba....", "...abwbbbbbcca..", "...abbbbbbbcca..", "...abbbbbbbcca..", "...abbbbbbbcca..", "...accccccccca..", "....aaaaaaaaa...", "", "", "", ""], { a: "#6d5e1e", b: "#e8d26a", c: "#b39d3c", w: "#fff8c8" }); });
    make("silver", (g) => { art(g, ["", "", "", "", "", "", "....aaaaaaaa....", "...abbbbbbbbca..", "..abwwbbbbbbcca.", "..abbbbbbbbbcca.", "..accccccccccca.", "...aaaaaaaaaaa..", "", "", "", ""], { a: "#6a7385", b: "#eef2f8", c: "#bcc4d2", w: "#ffffff" }); });
    make("gold", (g) => { art(g, ["", "", "", "", "", "", "....aaaaaaaa....", "...abbbbbbbbca..", "..abwwbbbbbbcca.", "..abbbbbbbbbcca.", "..accccccccccca.", "...aaaaaaaaaaa..", "", "", "", ""], { a: "#8a6400", b: "#ffd23f", c: "#e0a816", w: "#fff6c0" }); });
    make("amethyst", (g) => gem(g, "#5a2a99", "#c98bff", "#a35ef0", "#7a3cc9"));
    make("sapphire", (g) => gem(g, "#173f8f", "#6aa8ff", "#3f8cff", "#2058c4"));
    make("ruby", (g) => gem(g, "#7a0f26", "#ff6a84", "#ff3d5e", "#b5173a"));
    make("emerald", (g) => gem(g, "#0b6b45", "#6effc0", "#2ee59a", "#13a066"));
    make("diamond", (g) => gem(g, "#2f8fa0", "#e8feff", "#9ff6ff", "#5fd2e2"));
    make("prism_shard", (g) => { gem(g, "#5a3fb0", "#ffd85e", "#ff7ad9", "#7f6bff"); px(g, 6, 8, "#3ee0a4", 3, 1); px(g, 7, 9, "#3f8cff", 2, 1); });
    make("starmetal", (g) => { nugget(g, "#7a2a10", "#ffcf5e", "#ff8a3d"); px(g, 7, 7, "#ffffff", 1, 1); px(g, 10, 9, "#ffffff", 1, 1); px(g, 12, 3, "#fff3a1", 1, 3); px(g, 11, 4, "#fff3a1", 3, 1); });

    // loot
    const P = { k: "#2a2033", y: "#ffd23f", Y: "#fff3a1", o: "#c99a14", w: "#ffffff", g: "#9aa3b5", G: "#d5dbe6", d: "#5f6677", b: "#8e5628", B: "#b9773e", r: "#ff3d5e", s: "#3f8cff", e: "#2ee59a", p: "#b26bff", c: "#e8e0c8", C: "#bfb596", n: "#7a4a22", t: "#c86b3c", T: "#e08a58", l: "#5d596e", m: "#77738a", a: "#3a3550", f: "#ff9f43", F: "#ffe08a" };
    make("old_coin", (g) => art(g, ["", "", "", ".....oooooo.....", "....oyyyyyyo....", "...oyYyyyyyyo...", "...oyYyoooyyo...", "...oyyyoyyyyo...", "...oyyyoooyyo...", "...oyyyyyoyyo...", "...oyyyoooyyo...", "....oyyyyyyo....", ".....oooooo.....", "", "", ""], P));
    make("rusty_key", (g) => art(g, ["", "", "", "", "...ttt..........", "..tTTTt.........", "..tT.Tt.........", "..tTTTttttttttt.", "...ttt....t.t.t.", "..........t...t.", "", "", "", "", "", ""], P));
    make("clay_pot", (g) => art(g, ["", "", "....tttttttt....", ".....tTTTTt.....", "....tTTTTTTt....", "...tTTttttTTt...", "..tTTtTTTTtTTt..", "..tTTTTTTTTTTt..", "..tTTttttttTTt..", "..tTTTTTTTTTTt..", "...tTTTTTTTTt...", "....tTTTTTTt....", ".....tttttt.....", "", "", ""], P));
    make("arrowhead", (g) => art(g, ["", "", ".......l........", "......lml.......", "......lml.......", ".....lmmml......", ".....lmmml......", "....lmmmmml.....", "....lmmmmml.....", "...lmmmmmmml....", "...llllnllll....", ".......n........", ".......n........", ".......n........", "", ""], P));
    make("lost_ring", (g) => art(g, ["", "", "", "......sss.......", ".....swws.......", "......sss.......", ".....oooo.......", "....oyyyyo......", "...oy....yo.....", "...oy....yo.....", "...oy....yo.....", "....oyyyyo......", ".....oooo.......", "", "", ""], P));
    make("pocket_watch", (g) => art(g, ["", "......ooo.......", "......o.o.......", ".....ooooo......", "....oyyyyyo.....", "...oywwwwwyo....", "..oywwwkwwwyo...", "..oywwwkwwwyo...", "..oywwwkkkwyo...", "..oywwwwwwwyo...", "...oywwwwwyo....", "....oyyyyyo.....", ".....ooooo......", "", "", ""], P));
    make("pearl", (g) => art(g, ["", "", "", "", "....bbbbbbbb....", "...bBBBBBBBBb...", "....bbbbbbbb....", "......GGGG......", ".....GwwGGG.....", ".....GwGGGG.....", ".....GGGGGg.....", "......GGgg......", "...bbbbbbbbbb...", "....bBBBBBBb....", "", ""], P));
    make("geode", (g) => art(g, ["", "", "", ".....mmmmmm.....", "...mmllllllmm...", "..mlpppppppplm..", "..mlpwppppppplm.", ".mlppppkkpppplm.", ".mlpppkkkkppplm.", ".mlppppkkpppplm.", "..mlpppppppplm..", "..mmlllllllmm...", "....mmmmmmm.....", "", "", ""], P));
    make("ammonite", (g) => art(g, ["", "", "", ".....cccccc.....", "...ccCCCCCCcc...", "..cCCccccccCCc..", "..cCcCCCCCCcCc..", ".cCcCccccCCcCc..", ".cCcCcCCcCCcCc..", ".cCcCccCCCcCCc..", ".cCcCCccccCCc...", "..cCcCCCCCCc....", "...cCccccc......", "....cCCC........", "", ""], P));
    make("trilobite", (g) => art(g, ["", "", ".....cccccc.....", "....cCCCCCCc....", "...cCkCCCCkCc...", "...cCCCCCCCCc...", "..ccccccccccc...", "..cCCCcCcCCCc...", "..ccccccccccc...", "...cCCcCcCCc....", "...ccccccccc....", "....cCcCcCc.....", ".....ccccc......", "......ccc.......", "", ""], P));
    make("raptor_claw", (g) => art(g, ["", "", "...........ccc..", ".........ccCCc..", "........cCCCc...", ".......cCCCc....", "......cCCCc.....", ".....cCCCc......", "....cCCCCc......", "...cCCCCc.......", "..cCCCCc........", "..cCCCc.........", "..ccCc..........", "....c...........", "", ""], P));
    make("dino_skull", (g) => art(g, ["", "", "..cccccccc......", ".cCCCCCCCCcc....", ".cCkkCCCCCCCcc..", ".cCkkCCCCCCCCCc.", ".cCCCCCCCCCCCCc.", ".cCCCCCCCcccccc.", "..cCCCCCcwcwcw..", "..ccccccc.......", "...cCCCCCcwcwc..", "....cccccccccc..", "", "", "", ""], P));
    make("goblet", (g) => art(g, ["", "", "...oooooooooo...", "...oyYyyyyyyo...", "...oyYyyyyyyo...", "....oyyrryyo....", "....oyyyyyyo....", ".....oyyyyo.....", "......oyyo......", ".......yo.......", ".......yo.......", "......oyyo......", ".....oyyyyo.....", "....oooooooo....", "", ""], P));
    make("crown", (g) => art(g, ["", "", "", "..y....y....y...", "..yo..oyo..oy...", "..yyo.yyy.oyy...", "..yyyoyyyoyyy...", "..yyyyyyyyyyy...", "..yrryyssyyeey..", "..yrryyssyyeey..", "..yyyyyyyyyyyy..", "..oooooooooooo..", "", "", "", ""], P));
    make("idol", (g) => art(g, ["", ".....eeeeee.....", "....eEEEEEEe....", "....eEkEEkEe....", "....eEEEEEEe....", "....eEkkkkEe....", ".....eEEEEe.....", "...eeeEEEEeee...", "..eEEEEEEEEEEe..", "..eEeEEEEEEeEe..", "....eEEEEEEe....", "....eEEeeEEe....", "....eEEe.eEEe...", "...eeee...eeee..", "", ""], Object.assign({}, P, { e: "#1f8a5c", E: "#3ee0a4" })));
    make("meteorite", (g) => art(g, ["", "", "", "....aaaaaa......", "...aaffaaaaa....", "..aafFfaaaaaa...", "..aaffaaaaaaaa..", "..aaaaaaafaaaa..", "..aaaaaaffFaaa..", "...aaaaaafaaa...", "....aaaaaaaa....", ".....aaaaaa.....", "", "", "", ""], P));
    make("music_box", (g) => art(g, ["", "", "", "", "....bbbbbbbb....", "...bBBBBBBBBb...", "...bbbbbbbbbb...", "...bByyBByyBb...", "...bBBBBBBBBb...", "...bBByyyyBBb...", "...bBBBBBBBBb...", "...bbbbbbbbbb...", "................", "...........gg...", "..........g.....", ""], P));
    make("miner_lamp", (g) => art(g, ["", "", "", ".....gggggg.....", "....gGGGGGGg....", "...gGGYYYYGGg...", "...gGYwwwwYGg...", "...gGYwwwwYGg...", "...gGGYYYYGGg...", "....gGGGGGGg....", "....dddddddd....", ".....dddddd.....", "", "", "", ""], P));
    make("glint_relic", (g) => art(g, ["", ".......Y........", "......YyY.......", ".....YyyyY......", "....YyysyyY.....", "...YyysssyyY....", "..YyysswssyyY...", "...YyysssyyY....", "....YyysyyY.....", ".....YyyyY......", "......YyY.......", ".......Y........", "......ooo.......", ".....ooooo......", "", ""], P));
    make("dragon_egg", (g) => art(g, ["", "", "......kkkk......", ".....kppppk.....", "....kpPppppk....", "....kPpppkpk....", "...kppppkppppk..", "...kpppkppppppk.", "...kppppppkpppk.", "...kpkpppppppk..", "...kppppppkppk..", "....kppppppppk..", ".....kkppppkk...", ".......kkkk.....", "", ""], Object.assign({}, P, { p: "#7a3cc9", P: "#d9a6ff" })));

    // tools
    const pick = (head, light) => (g) => art(g, ["", "...hhhhhhh......", "..hLLLLLLLhh....", ".hL.....hhLh....", ".h.......nhLh...", ".........n.hLh..", "........n...hh..", ".......n....hh..", "......n......h..", ".....n..........", "....n...........", "...n............", "..n.............", ".n..............", "", ""], { h: head, L: light, n: "#8e5628" });
    make("pick_wood", pick("#9a6a3a", "#c8955a"));
    make("pick_stone", pick("#6f6a80", "#a6a1b8"));
    make("pick_copper", pick("#c0602a", "#ff9a5e"));
    make("pick_iron", pick("#8b91a0", "#e3e7ef"));
    make("pick_gold", pick("#d8a414", "#fff3a1"));
    make("pick_diamond", pick("#3fb6c9", "#d9feff"));
    make("pick_prism", (g) => { pick("#a970ff", "#ffffff")(g); px(g, 3, 1, "#ff5d7a", 2, 1); px(g, 5, 1, "#ffd85e", 2, 1); px(g, 7, 1, "#3ee0a4", 2, 1); px(g, 10, 4, "#3f8cff", 1, 2); });
    make("dynamite", (g) => art(g, ["", ".........Y......", "........Yf......", "........k.......", ".......k........", "....rrrrrr......", "...rRRRRRRr.....", "...rRrrrrRr.....", "...rRRRRRRr.....", "...rRrrrrRr.....", "...rRRRRRRr.....", "...rRrrrrRr.....", "...rRRRRRRr.....", "....rrrrrr......", "", ""], { r: "#b5173a", R: "#ff3d5e", k: "#2a2033", Y: "#fff3a1", f: "#ff9f43" }));

    // building blocks
    make("planks", (g) => planks(g, "#c08446", "#8e5628", "#d9a066"));
    make("pine_planks", (g) => planks(g, "#d9b77a", "#a8854a", "#ecd19a"));
    make("cherry_planks", (g) => planks(g, "#b5524a", "#82342f", "#d07068"));
    make("dark_planks", (g) => planks(g, "#4a3328", "#2e1f18", "#654639"));
    make("brick", (g) => bricks(g, "#cdb9a8", "#b5473a", "#d0604f"));
    make("stone_brick", (g) => bricks(g, "#4c4858", "#8d88a0", "#a6a1b8"));
    make("sandstone", (g) => { px(g, 0, 0, "#e6c77f", T, T); px(g, 0, 5, "#c9a35a", T, 1); px(g, 0, 10, "#c9a35a", T, 1); px(g, 0, 0, "#f3dc9c", T, 1); px(g, 0, 6, "#f3dc9c", T, 1); px(g, 0, 11, "#f3dc9c", T, 1); });
    make("marble", (g) => { px(g, 0, 0, "#eeeaf4", T, T); px(g, 2, 3, "#c9c2d8", 6, 1); px(g, 7, 4, "#c9c2d8", 4, 1); px(g, 10, 5, "#c9c2d8", 1, 4); px(g, 3, 11, "#c9c2d8", 7, 1); px(g, 0, 15, "#cfc8dc", T, 1); px(g, 15, 0, "#cfc8dc", 1, T); });
    make("glass", (g) => { px(g, 0, 0, "rgba(170,220,255,.22)", T, T); px(g, 0, 0, "#cfeaff", T, 1); px(g, 0, 0, "#cfeaff", 1, T); px(g, 15, 0, "#8fb6d6", 1, T); px(g, 0, 15, "#8fb6d6", T, 1); px(g, 4, 3, "#ffffff", 1, 4); px(g, 5, 3, "#ffffff", 2, 1); });
    make("rose_glass", (g) => { px(g, 0, 0, "rgba(255,120,190,.32)", T, T); px(g, 0, 0, "#ffc2ef", T, 1); px(g, 0, 0, "#ffc2ef", 1, T); px(g, 15, 0, "#d66aa8", 1, T); px(g, 0, 15, "#d66aa8", T, 1); px(g, 4, 3, "#ffffff", 1, 4); px(g, 5, 3, "#ffffff", 2, 1); });
    const CL = { red: ["#e2404f", "#c22d3c", "#f0707c"], orange: ["#f28a2e", "#d06f1c", "#ffab5c"], yellow: ["#f5d040", "#d6b024", "#fff07a"], green: ["#3fbf5e", "#2b9a47", "#6ee08a"], blue: ["#3f7cf0", "#2c5fc4", "#73a3ff"], purple: ["#9a55e6", "#7a3cc4", "#bf8aff"], white: ["#eceaf2", "#cfcbdc", "#ffffff"], black: ["#2e2a38", "#1d1a25", "#45404f"] };
    for (const [k, c] of Object.entries(CL)) make("cloth_" + k, (g) => cloth(g, c[0], c[1], c[2]));
    make("metal", (g) => { bevel(g, "#9aa1b0", "#c9cfdb", "#5f6677", "#ffffff"); for (const [x, y] of [[2, 2], [12, 2], [2, 12], [12, 12]]) px(g, x, y, "#5f6677", 2, 2); });
    make("hay", (g) => { px(g, 0, 0, "#e3c050", T, T); const r = rnd(21); for (let i = 0; i < 30; i++) px(g, Math.floor(r() * T), Math.floor(r() * T), i % 2 ? "#c9a032" : "#f5dc7a", 1, 3); px(g, 0, 4, "#a8802a", T, 1); px(g, 0, 11, "#a8802a", T, 1); });
    make("checker", (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) px(g, x * 4, y * 4, (x + y) % 2 ? "#2e2a38" : "#eceaf2", 4, 4); });
    make("gold_block", (g) => bevel(g, "#ffd23f", "#fff3a1", "#b88a10", "#ffffff"));
    make("emerald_block", (g) => { bevel(g, "#2ee59a", "#a6ffd9", "#127a4f", "#ffffff"); px(g, 6, 6, "#a6ffd9", 4, 4); px(g, 7, 7, "#2ee59a", 2, 2); });
    make("crystal_block", (g) => { px(g, 0, 0, "#2d2553", T, T); px(g, 3, 2, "#7fd4ff", 3, 11); px(g, 4, 1, "#bfeaff", 1, 3); px(g, 9, 5, "#5aa9ff", 3, 9); px(g, 10, 4, "#bfeaff", 1, 3); px(g, 6, 8, "#a970ff", 3, 6); px(g, 13, 9, "#7fd4ff", 2, 5); });
    make("prism_block", (g) => { const c = ["#ff5d7a", "#ff9f43", "#ffd85e", "#3ee0a4", "#3f8cff", "#a970ff"]; for (let i = 0; i < 4; i++) px(g, 0, i * 4, c[i], T, 4); px(g, 3, 3, "rgba(255,255,255,.6)", 3, 3); });
    make("neon", (g) => { px(g, 0, 0, "#2a1640", T, T); px(g, 2, 2, "#ff6ad5", 12, 2); px(g, 2, 12, "#ff6ad5", 12, 2); px(g, 2, 2, "#ff6ad5", 2, 12); px(g, 12, 2, "#ff6ad5", 2, 12); px(g, 3, 3, "#ffd1f2", 10, 1); });

    // decor
    const D = { y: "#ffd85e", Y: "#fff3a1", o: "#ff9f43", w: "#fff7c2", b: "#a86a33", n: "#7a4a22", N: "#5a3517", k: "#3a3550", K: "#24202e", g: "#9aa3b5", G: "#d5dbe6", e: "#2fbf6e", E: "#3ee08a", r: "#e2404f", p: "#a970ff", P: "#d9a6ff", s: "#3f8cff", S: "#7fd4ff", t: "#b5653b", T: "#cf8152", c: "#eceaf2", m: "#77738a", M: "#a6a1b8", f: "#ff6ad5" };
    make("torch", (g) => art(g, ["", "", "......yy........", ".....yooy.......", ".....owwo.......", "......oo........", "......bb........", "......nb........", "......nb........", "......nb........", "......nb........", "......nb........", "......nb........", "......nb........", "", ""], D));
    make("lantern", (g) => art(g, ["", ".......kk.......", "......k..k......", "....kkkkkkkk....", "....kYYYYYYk....", "....kYwwwwYk....", "....kYwwwwYk....", "....kYwwwwYk....", "....kYYYYYYk....", "....kkkkkkkk....", ".....kkkkkk.....", "", "", "", "", ""], D));
    make("ladder", (g) => art(g, ["..bb........bb..", "..bb........bb..", "..bbTTTTTTTTbb..", "..bbnnnnnnnnbb..", "..bb........bb..", "..bb........bb..", "..bbTTTTTTTTbb..", "..bbnnnnnnnnbb..", "..bb........bb..", "..bb........bb..", "..bbTTTTTTTTbb..", "..bbnnnnnnnnbb..", "..bb........bb..", "..bb........bb..", "..bbTTTTTTTTbb..", "..bbnnnnnnnnbb.."], D));
    make("door", (g) => art(g, ["...NNNNNNNNNN...", "...NbbbbbbbbN...", "...NbTTbbTTbN...", "...NbTTbbTTbN...", "...NbTTbbTTbN...", "...NbbbbbbbbN...", "...NbTTbbTTbN...", "...NbTTbbTTyN...", "...NbTTbbTTyN...", "...NbTTbbTTbN...", "...NbbbbbbbbN...", "...NbTTbbTTbN...", "...NbTTbbTTbN...", "...NbTTbbTTbN...", "...NbbbbbbbbN...", "...NNNNNNNNNN..."], D));
    make("chest", (g) => art(g, ["", "", "", "..NNNNNNNNNNNN..", ".NbTTTTTTTTTTbN.", ".NbbbbbbbbbbbbN.", ".NbTTTTTTTTTTbN.", ".NyyyyyYYyyyyyN.", ".NbbbbbYYbbbbbN.", ".NbTTTTyyTTTTbN.", ".NbbbbbbbbbbbbN.", ".NbTTTTTTTTTTbN.", ".NbbbbbbbbbbbbN.", ".NNNNNNNNNNNNNN.", "", ""], D));
    make("vault", (g) => art(g, ["KKKKKKKKKKKKKKKK", "KmMMMMMMMMMMMMmK", "KMmmmmmmmmmmmmMK", "KMm..........mMK", "KMm..kkkkk...mMK", "KMm.kGGGGGk..mMK", "KMm.kGkkkGk..mMK", "KMm.kGkykGk.ymMK", "KMm.kGkkkGk..mMK", "KMm.kGGGGGk..mMK", "KMm..kkkkk...mMK", "KMm..........mMK", "KMmmmmmmmmmmmmMK", "KmMMMMMMMMMMMMmK", "KKKKKKKKKKKKKKKK", ".KK..........KK."], Object.assign({}, D, { ".": "#4c4858" })));
    make("ward", (g) => art(g, ["......kkkk......", ".....kmmmmk.....", "....kmMMMMmk....", "....kmMSSMmk....", "...kmMSssSMmk...", "...kmMSssSMmk...", "...kmMMSSMMmk...", "...kmMMMMMMmk...", "...kmMMSSMMmk...", "...kmMMMMMMmk...", "...kmmmmmmmmk...", "..kkkkkkkkkkkk..", "..kmmmmmmmmmmk..", ".kmmmmmmmmmmmmk.", ".kkkkkkkkkkkkkk.", ""], D));
    make("plant", (g) => art(g, ["", ".........E......", "....E...EE..E...", "....EE.EeE.EE...", ".....EEeEEEE....", "......EeeEE.....", "...EE..eE..EE...", "....EEEeEEEE....", ".......e........", ".......e........", ".....TTTTTT.....", "....tTTTTTTt....", ".....tttttt.....", ".....tTTTTt.....", ".....tttttt.....", ""], D));
    make("flowers", (g) => art(g, ["", "", "", "", "", "...rr.....pp....", "..rYYr...pYYp...", "...rr..f..pp....", "....e.fYf.e.....", "....e..f..e.....", "....ee.e.ee.....", ".....eeeee......", "......eee.......", "......eEe.......", ".....EEEEE......", ""], D));
    make("table", (g) => art(g, ["", "", "", "", "", "", "", "TTTTTTTTTTTTTTTT", "bbbbbbbbbbbbbbbb", ".nn..........nn.", ".nn..........nn.", ".nn..........nn.", ".nn..........nn.", ".nn..........nn.", ".nn..........nn.", ".nn..........nn."], D));
    make("chair", (g) => art(g, ["", "", "...nn...........", "...nb...........", "...nb...........", "...nb...........", "...nb...........", "...nb...........", "...nTTTTTTTT....", "...nbbbbbbbb....", "...nn.....nn....", "...nn.....nn....", "...nn.....nn....", "...nn.....nn....", "...nn.....nn....", ""], D));
    make("bed", (g) => art(g, ["", "", "", "", "", "", "N...............", "Nccc............", "NcccrrrrrrrrrrrN", "NrrrrrrrrrrrrrrN", "NbbbbbbbbbbbbbbN", "NNNNNNNNNNNNNNNN", "N..............N", "", "", ""], D));
    make("bookshelf", (g) => art(g, ["NNNNNNNNNNNNNNNN", "NrrsseepprrsYYeN", "NrrsseepprrsYYeN", "NrrsseepprrsYYeN", "NNNNNNNNNNNNNNNN", "NppYYrrsseeppssN", "NppYYrrsseeppssN", "NppYYrrsseeppssN", "NNNNNNNNNNNNNNNN", "NeessYYpprrsseeN", "NeessYYpprrsseeN", "NeessYYpprrsseeN", "NNNNNNNNNNNNNNNN", "NbbbbbbbbbbbbbbN", "NbbbbbbbbbbbbbbN", "NNNNNNNNNNNNNNNN"], D));
    make("painting", (g) => art(g, ["", "", "yyyyyyyyyyyyyyyy", "ySSSSSSSSSSSSSSy", "ySSSSSSSSSYYSSSy", "ySSSSSSSSSYYSSSy", "ySSSSSSSSSSSSSSy", "ySSSSeSSSSSSSSSy", "ySSSeeeSSSSeSSSy", "ySSeeeeeSSeeeSSy", "yseeeeeeeeeeeeey", "yeeeeeeeeeeeeeey", "yyyyyyyyyyyyyyyy", "", "", ""], D));
    make("banner", (g) => art(g, ["kkkkkkkkkkkkkkkk", "..pppppppppppp..", "..pppppppppppp..", "..ppppPYYPpppp..", "..pppPYYYYPppp..", "..ppppPYYPpppp..", "..pppppppppppp..", "..pppppppppppp..", "..pppppppppppp..", "..pppppppppppp..", "..pppppppppppp..", "..ppppp..ppppp..", "..pppp....pppp..", "..ppp......ppp..", "", ""], D));
    make("campfire", (g) => art(g, ["", "", "", "", "", ".......y........", "......yoy.......", ".....yowoy......", ".....owwwo......", "....yowwwoy.....", "....oowwwoo.....", ".....ooooo......", "..nnbbnnnbbnn...", "...bbnnnnnbb....", "..mmmmmmmmmmmm..", ""], D));
    make("crystal_lamp", (g) => art(g, ["", "......SS........", ".....SccS.......", "....SSccSS......", "....SccccS......", "...SScccScS.....", "...SccccccS.....", "....SSccSS......", ".....SccS.......", "......SS........", "......mm........", "......mm........", ".....mmmm.......", "....mmmmmm......", "....kkkkkk......", ""], D));
    make("statue", (g) => art(g, ["", ".....yyyyyy.....", "....yYYYYYYy....", "...yYYkYYkYYy...", "...yYYkYYkYYy...", "...yYYYYYYYYy...", "...yYYkkkkYYy...", "....yYYYYYYy....", ".....yyyyyy.....", "......yYYy......", ".....yYYYYy.....", "....mmmmmmmm....", "....mMMMMMMm....", "....mMMMMMMm....", "...mmmmmmmmmm...", ""], D));
    make("trophy", (g) => art(g, ["", "...yyyyyyyyyy...", ".y.yYYYYYYYYy.y.", ".yyyYyyyyyyyyyy.", "...yYyyyyyyyy...", "...yyyyyyyyyy...", "....yyyyyyyy....", ".....yyyyyy.....", "......yyyy......", ".......yy.......", ".......yy.......", ".....yyyyyy.....", "....kkkkkkkk....", "....kYYYYYYk....", "....kkkkkkkk....", ""], D));
    make("jukebox", (g) => art(g, ["....pppppppp....", "...pPPPPPPPPp...", "..pPffffffffPp..", "..pPfYYYYYYfPp..", "..pPfYkkkkYfPp..", "..pPfYYYYYYfPp..", "..pPffffffffPp..", "..pPPPPPPPPPPp..", "..pNNNNNNNNNNp..", "..pNbbbbbbbbNp..", "..pNbkbkbkbbNp..", "..pNbbbbbbbbNp..", "..pNNNNNNNNNNp..", "..pppppppppppp..", "..kk........kk..", ""], D));
    make("fence", (g) => art(g, ["", "", "", "..nn......nn....", "..nb......nb....", "..nbTTTTTTnbTTTT", "..nbnnnnnnnbnnnn", "..nb......nb....", "..nb......nb....", "..nbTTTTTTnbTTTT", "..nbnnnnnnnbnnnn", "..nb......nb....", "..nb......nb....", "..nb......nb....", "..nn......nn....", ""], D));
    make("platform", (g) => art(g, ["TTTTTTTTTTTTTTTT", "bbbbbbbbbbbbbbbb", "n..n..n..n..n..n", "", "", "", "", "", "", "", "", "", "", "", "", ""], D));

    // background walls (behind open caves), and UI bits
    make("wall_dirt", (g) => { speckle(g, "wd", "#3e2516", ["#35200f", "#4a2d1b"], 18); });
    make("wall_stone", (g) => { rocky(g, "ws", "#34313f", "#2a2734", "#3f3b4c"); });
    make("wall_slate", (g) => { rocky(g, "wsl", "#262c38", "#1e232d", "#2f3645"); });
    make("wall_basalt", (g) => { rocky(g, "wb", "#1f1a25", "#18141d", "#29222f"); });
    make("wall_void", (g) => { rocky(g, "wv", "#130e1e", "#0d0915", "#1d1530"); });
    make("crack1", (g) => { px(g, 7, 6, "rgba(0,0,0,.55)", 1, 4); px(g, 8, 9, "rgba(0,0,0,.55)", 2, 1); });
    make("crack2", (g) => { S.crack1 && g.drawImage(S.crack1, 0, 0); px(g, 4, 3, "rgba(0,0,0,.55)", 3, 1); px(g, 6, 4, "rgba(0,0,0,.55)", 1, 3); px(g, 10, 10, "rgba(0,0,0,.55)", 1, 3); px(g, 9, 12, "rgba(0,0,0,.55)", 3, 1); });
    make("crack3", (g) => { S.crack2 && g.drawImage(S.crack2, 0, 0); px(g, 1, 8, "rgba(0,0,0,.55)", 5, 1); px(g, 11, 5, "rgba(0,0,0,.55)", 4, 1); px(g, 12, 1, "rgba(0,0,0,.55)", 1, 4); px(g, 3, 12, "rgba(0,0,0,.55)", 1, 3); px(g, 6, 13, "rgba(0,0,0,.55)", 1, 2); });
    return S;
  }
  function speckle2(g, key, cols, n) { const r = rnd(seedOf(key)); for (let i = 0; i < n; i++) px(g, Math.floor(r() * T), Math.floor(r() * T), cols[i % cols.length], 2, 1); }

  window.DeepArt = { build, sprites: S };
})();
