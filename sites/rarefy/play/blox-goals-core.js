// Hideout goals, shared by the browser and the server: hidden caches in the
// wild, the reward table for jobs / journal / collections / first steps, and
// the Hub "goal" event that pays them out. It plugs itself into BloxCore.Hub,
// so blox-core.js only needs one line ("case goal").
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./blox-core.js"));
  else root.BloxGoalsCore = factory(root.BloxCore);
})(typeof self !== "undefined" ? self : this, function (C) {
  "use strict";
  const { W, D, H, BLOCKS, BY, GRID0, mulberry } = C;
  const GSPAN = 7 * 20;

  // ---------- regions: the wild around the plot grid, by compass ----------
  const REGIONS = [
    { id: "nw", name: "Greyridge" }, { id: "n", name: "Hushpine North" }, { id: "ne", name: "Copperhorn" },
    { id: "w", name: "Westwind Steps" }, { id: "mid", name: "The Commons" }, { id: "e", name: "Sunfall Hills" },
    { id: "sw", name: "Bramble Hollow" }, { id: "s", name: "Southlake Downs" }, { id: "se", name: "Mossmere" },
  ];
  const SUMMIT_Y = 44, DEEP_Y = 13;
  function regionAt(x, y, z) {
    if (y >= SUMMIT_Y) return "summit";
    const gx = x < GRID0 ? 0 : x > GRID0 + GSPAN ? 2 : 1, gz = z < GRID0 ? 0 : z > GRID0 + GSPAN ? 2 : 1;
    const r = REGIONS[gz * 3 + gx];
    if (y <= DEEP_Y && r.id !== "mid") return "deep";
    return r.id;
  }
  const PLACES = REGIONS.concat([{ id: "summit", name: "The Summit" }, { id: "deep", name: "The Underdeep" }]);
  const PLACE = Object.fromEntries(PLACES.map((p) => [p.id, p]));

  // ---------- hidden caches: same spots for everyone on a world seed ----------
  // 9 in the open wild, 3 on high peaks, 3 down in caves
  const CACHE_TIER = [{ name: "Wild cache", coins: 60, crate: "" }, { name: "Peak cache", coins: 120, crate: "basic" }, { name: "Deep cache", coins: 150, crate: "rare" }];
  const outside = (x, z) => x < GRID0 - 10 || z < GRID0 - 10 || x > GRID0 + GSPAN + 10 || z > GRID0 + GSPAN + 10;
  function baseGround(world, x, z) {
    for (let y = H - 1; y > 0; y--) { const b = BLOCKS[world.base[x + W * (z + D * y)]]; if (b.solid) return y + 1; }
    return 1;
  }
  function caches(world) {
    if (world._caches) return world._caches;
    const r = mulberry((world.seed ^ 0x6ca7e5) | 0), out = [];
    const used = (x, z) => out.some((c) => Math.abs(c.x - x) + Math.abs(c.z - z) < 30);
    const water = BY.water.id;
    let tries = 0;
    // wild: dry ground outside the grid
    while (out.length < 9 && tries++ < 4000) {
      const x = 6 + Math.floor(r() * (W - 12)), z = 6 + Math.floor(r() * (D - 12));
      if (!outside(x, z) || used(x, z)) continue;
      const y = baseGround(world, x, z);
      if (y >= SUMMIT_Y - 2 || world.base[x + W * (z + D * (y - 1))] === water || world.base[x + W * (z + D * y)] === water) continue;
      out.push({ k: out.length, tier: 0, x, y, z });
    }
    // peaks: the highest of a few samples, per third of the map
    for (let s = 0; s < 3; s++) {
      let best = null;
      for (let t = 0; t < 220; t++) {
        const x = 6 + Math.floor(r() * (W - 12)), z = 6 + Math.floor(r() * (D - 12));
        if (!outside(x, z) || used(x, z)) continue;
        const ang = Math.atan2(z - D / 2, x - W / 2), sec = Math.floor(((ang + Math.PI) / (2 * Math.PI)) * 3) % 3;
        if (sec !== s) continue;
        const y = baseGround(world, x, z);
        if (!best || y > best.y) best = { x, y, z };
      }
      if (best) out.push({ k: out.length, tier: 1, x: best.x, y: best.y, z: best.z });
    }
    // deep: an air pocket with a floor, under the surface
    tries = 0;
    let deep = 0;
    while (deep < 3 && tries++ < 6000) {
      const x = 6 + Math.floor(r() * (W - 12)), z = 6 + Math.floor(r() * (D - 12));
      if (!outside(x, z) || used(x, z)) continue;
      const top = baseGround(world, x, z);
      for (let y = 3; y < Math.min(top - 4, 26); y++) {
        const i = x + W * (z + D * y);
        if (world.base[i] === 0 && world.base[i + W * D] === 0 && BLOCKS[world.base[i - W * D]].solid) { out.push({ k: out.length, tier: 2, x, y, z }); deep++; break; }
      }
    }
    world._caches = out;
    return out;
  }

  // ---------- reward table (the server pays from this, never from the browser) ----------
  const TUT_STEPS = 8, TUT_COINS = 15, TUT_DONE = 100;
  const JOB_COINS = 50, JOBS_ALL = { coins: 100, crate: "basic" };
  const JOURNAL = {
    rocks: [40], quarry: [200], mover: [600, "rare"], builder: [40], architect: [200], master: [600, "rare"],
    coal: [20], copper: [30], iron: [40], gold: [80], crystal: [150, "basic"],
    merchant: [60], tycoon: [250], collector: [100], hoarder: [400, "rare"],
    explorer: [80], mapmaker: [300, "basic"], summit: [120], deep: [120],
    hunter: [50], keeper: [250, "basic"], allcaches: [800, "epic"], cracker: [150], dealer: [100], marathon: [200], florist: [60],
  };
  const SETS = {
    ground: [80], ores: [200, "basic"], flowers: [60],
    common: [150], uncommon: [300], rare: [600, "rare"], epic: [1200, "epic"], legendary: [3000, "epic"],
  };
  const HOUR_CAP = 6000;
  function reward(kind, id) {
    if (kind === "tut") return id === "done" ? { coins: TUT_DONE } : (id | 0) >= 0 && (id | 0) < TUT_STEPS ? { coins: TUT_COINS } : null;
    if (kind === "job") return id === "all" ? JOBS_ALL : /^[0-2]$/.test(String(id)) ? { coins: JOB_COINS } : null;
    if (kind === "journal" && JOURNAL[id]) return { coins: JOURNAL[id][0], crate: JOURNAL[id][1] || "" };
    if (kind === "set" && SETS[id]) return { coins: SETS[id][0], crate: SETS[id][1] || "" };
    return null;
  }

  const dayOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Math.abs(Date.parse(s + "T12:00:00Z") - Date.now()) < 2.2 * 86400e3;

  C.Hub.prototype.goal = function (p, d, now) {
    const kind = String(d.kind || ""), id = String(d.id == null ? "" : d.id).slice(0, 24);
    p.goalDone = p.goalDone || new Set();
    let key, rw;
    if (kind === "cache") {
      const c = caches(this.world)[id | 0];
      if (!c) return { ok: false };
      const dx = c.x + 0.5 - p.x, dz = c.z + 0.5 - p.z, dy = c.y - p.y;
      if (dx * dx + dz * dz > 5 * 5 || Math.abs(dy) > 4) return { ok: false, err: "Get a little closer." };
      key = "c:" + this.world.seed + ":" + c.k;
      rw = CACHE_TIER[c.tier];
    } else {
      rw = reward(kind, id);
      if (!rw) return { ok: false };
      if (kind === "job") { if (!dayOk(String(d.day || ""))) return { ok: false }; key = "j:" + d.day + ":" + id; }
      else key = kind + ":" + id;
    }
    if (p.goalDone.has(key)) return { ok: false, err: "Already claimed." };
    p.goalLog = (p.goalLog || []).filter((e) => now - e[0] < 3600e3);
    if (p.goalLog.reduce((s, e) => s + e[1], 0) + rw.coins > HOUR_CAP) return { ok: false, err: "That's a lot of rewards for one hour! Claim it a bit later." };
    let item = null;
    if (rw.crate) {
      const r = C.rollCrate(rw.crate, this.rand);
      const inv = p.inv.map((s) => (s ? s.slice() : 0));
      if (C.give(inv, r.id, r.n) > 0 || C.give(inv, r.bonus[0], r.bonus[1]) > 0) return { ok: false, err: "Make some room in your bag first." };
      p.inv = inv;
      item = r;
      if (r.rarity >= 3) this.out.all("shout", { name: p.name, id: r.id, rarity: r.rarity }, p.id);
    }
    p.goalDone.add(key);
    p.goalLog.push([now, rw.coins]);
    p.coins += rw.coins;
    this.sendInv(p);
    return { ok: true, coins: rw.coins, crate: rw.crate || "", item };
  };

  return { REGIONS, PLACES, PLACE, regionAt, SUMMIT_Y, DEEP_Y, caches, CACHE_TIER, TUT_STEPS, TUT_COINS, TUT_DONE, JOB_COINS, JOBS_ALL, JOURNAL, SETS, reward };
});
