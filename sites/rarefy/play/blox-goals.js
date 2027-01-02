(function ({ setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance }) {
// Hideout goals, the browser side: first-day steps, today's jobs, the
// journal, the collection book and hidden caches out in the wild.
// Progress lives in its own save (localStorage "rarefy.goals"), so the world
// save (rarefy.blox) is never touched. Coins and crates are paid by the server
// (blox-goals-core.js), and blox.js only calls BloxGoals.ev(...) at a few spots.
(function () {
  "use strict";
  const C = window.BloxCore, GC = window.BloxGoalsCore;
  if (!C || !GC) return;
  const { BLOCKS, BY, RARITY } = C;
  const KEY = "rarefy.goals";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Math.round(n).toLocaleString();
  let host = null;

  // ---------- save ----------
  function blank() { return { v: 1, tut: { s: [], done: false, skip: false }, st: {}, seen: {}, places: {}, caches: {}, jour: {}, sets: {}, day: null, jstreak: 0, jlast: "", paid: {}, tab: "today", open: true }; }
  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v && v.v === 1) { const b = blank(); for (const k of Object.keys(b)) if (v[k] === undefined || v[k] === null && b[k] !== null) v[k] = b[k]; return v; }
    } catch (_) {}
    return blank();
  }
  let S = load(), saveT = 0;
  function save() { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} }, 400); }

  // ---------- what counts ----------
  const key = (id) => (BLOCKS[id] ? BLOCKS[id].key : "");
  const ids = (keys) => keys.map((k) => BY[k] && BY[k].id).filter(Boolean);
  const SETS = [
    { id: "ground", name: "Ground and wood", ids: ids(["dirt", "sand", "gravel", "cobble", "snow", "log", "leaves"]) },
    { id: "ores", name: "Ores", ids: ids(["coal", "copper", "iron", "gold", "crystal"]) },
    { id: "flowers", name: "Wildflowers", ids: ids(["poppy", "daisy", "bluebell", "sunbloom"]) },
  ].concat(RARITY.map((r, i) => ({ id: r.key, name: r.name + " crate blocks", color: r.color, ids: C.BY_RARITY[i].map((b) => b.id) })));
  const COLLECT = new Set(SETS.flatMap((s) => s.ids));
  const FLOWERS = new Set(ids(["poppy", "daisy", "bluebell", "sunbloom"]));

  // today's jobs: everyone gets the same three on a given day (one easy, one medium, one out-and-about)
  const JOBS = [
    { id: "mine", t: "Break {n} blocks", n: [40, 80], tier: 0 },
    { id: "place", t: "Place {n} blocks", n: [30, 70], tier: 0 },
    { id: "walk", t: "Walk {n} m", n: [400, 900], tier: 0, step: 50 },
    { id: "log", t: "Chop {n} logs", n: [8, 16], tier: 1 },
    { id: "ore", t: "Dig up {n} ore", n: [3, 7], tier: 1 },
    { id: "flower", t: "Pick {n} wildflowers", n: [4, 8], tier: 1 },
    { id: "sell", t: "Sell {n} things at the market stall", n: [10, 25], tier: 1 },
    { id: "regions", t: "Visit {n} different regions", n: [2, 4], tier: 2 },
    { id: "cache", t: "Find a hidden cache", n: [1, 1], tier: 2 },
    { id: "crate", t: "Open a crate", n: [1, 1], tier: 2 },
    { id: "list", t: "Put something on the trade board", n: [1, 1], tier: 2 },
    { id: "deep", t: "Reach the Underdeep (dig below y 13)", n: [1, 1], tier: 2 },
    { id: "summit", t: "Stand on the Summit (y 44 or higher)", n: [1, 1], tier: 2 },
  ];
  function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
  function jobsFor(day) {
    let h = 2166136261; for (const ch of day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const r = C.mulberry(h | 0);
    return [0, 1, 2].map((tier) => {
      const pool = JOBS.filter((j) => j.tier === tier), j = pool[Math.floor(r() * pool.length)];
      const st = j.step || 1, n = Math.round((j.n[0] + r() * (j.n[1] - j.n[0])) / st) * st;
      return { id: j.id, n, text: j.t.replace("{n}", fmt(n)) };
    });
  }
  function ensureDay() {
    const d = today();
    if (S.day && S.day.d === d) return;
    S.day = { d, c: {}, got: [false, false, false], all: false, r: {}, jobs: jobsFor(d) };
    save();
  }

  // the journal: one-time milestones (rewards come from GC.JOURNAL)
  const ORE = (k, nm) => ({ id: k, name: nm, desc: `Dig up your first ${nm.toLowerCase().replace("first ", "")}`, st: "ore_" + k + "_ore", n: 1 });
  const JOURNAL = [
    { id: "rocks", name: "Pocket full of rocks", desc: "Break 100 blocks", st: "mine", n: 100 },
    { id: "quarry", name: "Quarry boss", desc: "Break 1,000 blocks", st: "mine", n: 1000 },
    { id: "mover", name: "Mountain mover", desc: "Break 5,000 blocks", st: "mine", n: 5000 },
    { id: "builder", name: "First walls", desc: "Place 100 blocks", st: "place", n: 100 },
    { id: "architect", name: "Architect", desc: "Place 1,000 blocks", st: "place", n: 1000 },
    { id: "master", name: "Master builder", desc: "Place 5,000 blocks", st: "place", n: 5000 },
    ORE("coal", "Coal"), ORE("copper", "Copper"), ORE("iron", "Iron"), ORE("gold", "Gold"), ORE("crystal", "Crystal"),
    { id: "merchant", name: "Merchant", desc: "Sell 50 things at the market stall", st: "sell", n: 50 },
    { id: "tycoon", name: "Tycoon", desc: "Earn 2,000 coins at the market stall", st: "earn", n: 2000 },
    { id: "collector", name: "Collector", desc: "Find 20 kinds of block for your collection", st: "kinds", n: 20 },
    { id: "hoarder", name: "Curator", desc: "Find 35 kinds of block for your collection", st: "kinds", n: 35 },
    { id: "explorer", name: "Wanderer", desc: "Discover 5 places", st: "places", n: 5 },
    { id: "mapmaker", name: "Mapmaker", desc: `Discover all ${GC.PLACES.length} places`, st: "places", n: GC.PLACES.length },
    { id: "summit", name: "Top of the world", desc: "Stand on the Summit", st: "p_summit", n: 1 },
    { id: "deep", name: "Into the Underdeep", desc: "Dig down to the Underdeep", st: "p_deep", n: 1 },
    { id: "hunter", name: "Treasure hunter", desc: "Find a hidden cache", st: "cache", n: 1 },
    { id: "keeper", name: "Cache keeper", desc: "Find 5 hidden caches", st: "cache", n: 5 },
    { id: "allcaches", name: "Nothing left hidden", desc: "Find every cache in one world", st: "worldcaches", n: 15 },
    { id: "cracker", name: "Crate cracker", desc: "Open 10 crates", st: "crate", n: 10 },
    { id: "dealer", name: "Deal maker", desc: "Finish a trade with another player", st: "trade", n: 1 },
    { id: "marathon", name: "Marathon", desc: "Walk 10 km", st: "walk", n: 10000 },
    { id: "florist", name: "Florist", desc: "Pick 25 wildflowers", st: "flower", n: 25 },
  ];

  const TUT = [
    { t: "Walk around", h: "<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the stick" },
    { t: "Break a block", h: "hold left-click, or hold the screen in ⛏ mode" },
    { t: "Place a block", h: "right-click, or tap in 🧱 mode" },
    { t: "Open your bag", h: "<kbd>E</kbd> or 🎒" },
    { t: "Visit the market stall in town", h: "<kbd>T</kbd> to go to town, then <kbd>F</kbd> at the stall" },
    { t: "Look in at the crate shrine", h: "<kbd>G</kbd> or 🎁" },
    { t: "Go home to your plot", h: "<kbd>R</kbd> or 🏠" },
    { t: "Open your Goals book", h: "<kbd>J</kbd> or 📜" },
  ];

  // ---------- counting ----------
  function stat(k) {
    if (k === "kinds") return Object.keys(S.seen).filter((v) => COLLECT.has(+v)).length;
    if (k === "places") return Object.keys(S.places).length;
    if (k.startsWith("p_")) return S.places[k.slice(2)] ? 1 : 0;
    if (k === "worldcaches") return host && host.world ? (S.caches[host.world.seed] || []).length : 0;
    return S.st[k] || 0;
  }
  function add(k, n = 1) {
    S.st[k] = (S.st[k] || 0) + n;
    ensureDay();
    S.day.c[k] = (S.day.c[k] || 0) + n;
    dirty();
  }
  function jobHave(j) {
    if (j.id === "regions") return Object.keys(S.day.r).length;
    if (j.id === "deep" || j.id === "summit") return S.day.r[j.id] ? 1 : 0;
    return S.day.c[j.id] || 0;
  }
  function see(id) {
    if (!id || S.seen[id] || !COLLECT.has(id)) return;
    S.seen[id] = Date.now();
    const msg = `📖 New for your collection: <b>${esc(BLOCKS[id].name)}</b>`;
    if (host && host.panel() === "reveal") later.push(msg); else toast(msg, "", 2600);
    dirty();
  }
  const later = []; // held back until a crate reveal closes, so it doesn't spoil it
  let dirtyT = 0;
  function dirty() { save(); if (!dirtyT) dirtyT = setTimeout(() => { dirtyT = 0; check(); render(); }, 120); }

  // ---------- rewards ----------
  const claiming = new Set();
  function claim(kind, id, label, extra) {
    const k = kind + ":" + id + (kind === "job" ? ":" + S.day.d : "");
    if (S.paid[k] || claiming.has(k) || !host || !host.net || !host.joined) return;
    claiming.add(k);
    host.net.emit("goal", Object.assign({ kind, id }, extra || {}), (r) => {
      claiming.delete(k);
      if (r && r.ok) {
        S.paid[k] = Date.now(); save();
        const item = r.item ? ` + <span style="color:${RARITY[r.item.rarity].color}">${r.item.n} × ${esc(BLOCKS[r.item.id].name)}</span>` : "";
        toast(`${label} <b>+${fmt(r.coins)}</b> coins${item}`, "loot", 4200);
        host.snd(r.item ? "win" : "coin");
        if (r.item) { see(r.item.id); see(r.item.bonus[0]); }
        render();
      } else if (r && r.err && r.err !== "Already claimed.") { toastOnce(esc(r.err)); }
      else if (r && r.err === "Already claimed.") { S.paid[k] = Date.now(); save(); render(); }
    });
  }
  const unpaid = (kind, id) => !S.paid[kind + ":" + id + (kind === "job" ? ":" + S.day.d : "")];
  function check() {
    if (!host || !host.joined) return;
    ensureDay();
    // first steps
    if (!S.tut.skip) {
      S.tut.s.forEach((done, i) => { if (done && unpaid("tut", i)) claim("tut", i, `✅ ${TUT[i].t}!`); });
      if (!S.tut.done && TUT.every((_, i) => S.tut.s[i])) { S.tut.done = true; save(); setTimeout(() => toast("🎉 <b>First day done!</b> Your Goals book (<kbd>J</kbd>) has daily jobs, a journal, a collection and hidden caches to find.", "loot", 8000), 900); }
      if (S.tut.done && unpaid("tut", "done")) claim("tut", "done", "🎉 First day bonus!");
    }
    // today's jobs
    S.day.jobs.forEach((j, i) => {
      if (!S.day.got[i] && jobHave(j) >= j.n) { S.day.got[i] = true; save(); host.snd("win"); }
      if (S.day.got[i] && unpaid("job", i)) claim("job", i, `📋 Job done: ${esc(j.text)}!`, { day: S.day.d });
    });
    if (S.day.got.every(Boolean)) {
      if (!S.day.all) {
        S.day.all = true;
        const y = new Date(Date.now() - 86400e3), yd = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, "0")}-${String(y.getDate()).padStart(2, "0")}`;
        S.jstreak = S.jlast === yd ? S.jstreak + 1 : 1; S.jlast = S.day.d; save();
      }
      if (unpaid("job", "all")) claim("job", "all", `🏅 All of today's jobs done${S.jstreak > 1 ? ` (${S.jstreak} days in a row)` : ""}!`, { day: S.day.d });
    }
    // journal
    for (const e of JOURNAL) {
      if (!S.jour[e.id] && stat(e.st) >= e.n) { S.jour[e.id] = Date.now(); save(); }
      if (S.jour[e.id] && unpaid("journal", e.id)) claim("journal", e.id, `📔 <b>${esc(e.name)}</b>!`);
    }
    // collection sets
    for (const s of SETS) {
      if (!S.sets[s.id] && s.ids.length && s.ids.every((v) => S.seen[v])) { S.sets[s.id] = Date.now(); save(); }
      if (S.sets[s.id] && unpaid("set", s.id)) claim("set", s.id, `📖 Set complete: <b>${esc(s.name)}</b>!`);
    }
    renderDot();
  }

  function toast(h, k, ms) { if (host) host.toast(h, k, ms); }
  let tl = "", tla = 0;
  function toastOnce(h) { const n = Date.now(); if (h === tl && n - tla < 4000) return; tl = h; tla = n; toast(h, "warn", 2600); }

  // ---------- first steps ----------
  function tut(i) {
    if (S.tut.skip || S.tut.s[i]) return;
    S.tut.s[i] = true;
    dirty();
  }

  // ---------- out and about: walking, places, caches ----------
  let lastX = null, lastZ = null, walkAcc = 0, tutWalk = 0, slowT = 0;
  const TIER_COL = ["#ffcf5a", "#8fe3ff", "#c77dff"];
  function dir8(dx, dz) {
    const a = (Math.atan2(dx, -dz) * 180) / Math.PI; // 0 = north (-z)
    return ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(((a + 360) % 360) / 45) % 8];
  }
  function foundHere() { const w = host && host.world; return w ? (S.caches[w.seed] = S.caches[w.seed] || []) : []; }
  function cacheList() { return host && host.world ? GC.caches(host.world) : []; }
  function nearestCache() {
    const me = host.me, f = foundHere();
    let best = null, bd = Infinity;
    for (const c of cacheList()) { if (f.includes(c.k)) continue; const d = Math.hypot(c.x + 0.5 - me.x, c.z + 0.5 - me.z); if (d < bd) { bd = d; best = c; } }
    return best ? { c: best, d: bd } : null;
  }
  function hint(c) {
    const me = host.me, dx = c.x + 0.5 - me.x, dz = c.z + 0.5 - me.z, d = Math.hypot(dx, dz);
    const far = d < 12 ? "right around here" : `about ${fmt(Math.max(10, Math.round(d / 10) * 10))} m ${dir8(dx, dz)}`;
    return c.tier === 1 ? `on a high peak, ${far}` : c.tier === 2 ? `in a cave underground, ${far}` : far;
  }
  const claimingCache = new Set();
  function claimCache(c) {
    const seed = host.world.seed, k = "cache:" + seed + ":" + c.k;
    if (claimingCache.has(k) || foundHere().includes(c.k)) return;
    claimingCache.add(k);
    host.net.emit("goal", { kind: "cache", id: c.k }, (r) => {
      claimingCache.delete(k);
      if (r && (r.ok || r.err === "Already claimed.")) {
        foundHere().push(c.k);
        for (const s of Object.keys(S.caches)) if (s !== String(seed) && Object.keys(S.caches).length > 3) delete S.caches[s];
        add("cache");
        dropMarker(c.k);
        if (r.ok) {
          const item = r.item ? ` and <span style="color:${RARITY[r.item.rarity].color}">${r.item.n} × ${esc(BLOCKS[r.item.id].name)}</span>` : "";
          toast(`✨ You found a <b>${GC.CACHE_TIER[c.tier].name}</b>! <b>+${fmt(r.coins)}</b> coins${item} · ${foundHere().length}/${cacheList().length} found in this world`, "loot", 6000);
          host.snd("win");
          if (r.item) { see(r.item.id); see(r.item.bonus[0]); }
          if (host.burst) host.burst(c.x, c.y, c.z);
        }
      } else if (r && r.err) toastOnce(esc(r.err));
    });
  }
  function tick(dt) {
    if (!host || !host.joined || !host.world) return;
    const me = host.me;
    if (lastX !== null) {
      const d = Math.hypot(me.x - lastX, me.z - lastZ);
      if (d < 2) { walkAcc += d; tutWalk += d; }
      if (walkAcc >= 10) { const n = Math.floor(walkAcc); walkAcc -= n; add("walk", n); }
      if (tutWalk > 15) tut(0);
    }
    lastX = me.x; lastZ = me.z;
    slowT += dt;
    if (slowT < 0.4) { animMarkers(dt); return; }
    slowT = 0;
    ensureDay();
    const r = GC.regionAt(Math.floor(me.x), Math.floor(me.y), Math.floor(me.z));
    if (r && !S.places[r]) {
      S.places[r] = Date.now();
      toast(`🗺 Discovered <b>${esc(GC.PLACE[r].name)}</b> · ${Object.keys(S.places).length}/${GC.PLACES.length} places`, "loot", 3800);
      host.snd("pop"); dirty();
    }
    if (r && !S.day.r[r]) { S.day.r[r] = 1; dirty(); }
    const f = foundHere();
    for (const c of cacheList()) {
      if (f.includes(c.k)) continue;
      const dx = c.x + 0.5 - me.x, dz = c.z + 0.5 - me.z, dy = c.y - me.y, d = Math.hypot(dx, dz);
      if (d < 2.6 && Math.abs(dy) < 2.5) claimCache(c);
      if (d < 44) showMarker(c); else hideMarker(c.k);
    }
    animMarkers(dt);
    if (trackT++ % 3 === 0) renderTrack();
  }
  let trackT = 0;

  // ---------- cache markers (drawn on top of the world, not part of it) ----------
  const markers = new Map();
  let markerSeed = null, glowTex = null;
  function glow(THREE) {
    if (glowTex) return glowTex;
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    glowTex = new THREE.CanvasTexture(c);
    return glowTex;
  }
  function showMarker(c) {
    const THREE = host.THREE(), scene = host.scene();
    if (!THREE || !scene) return;
    if (markerSeed !== host.world.seed) { for (const k of [...markers.keys()]) dropMarker(k); markerSeed = host.world.seed; }
    let m = markers.get(c.k);
    if (!m) {
      const col = new THREE.Color(TIER_COL[c.tier]);
      m = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.56), new THREE.MeshBasicMaterial({ color: new THREE.Color("#8a5a2b") }));
      body.position.y = 0.25;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.16, 0.6), new THREE.MeshBasicMaterial({ color: col }));
      lid.position.y = 0.56;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), new THREE.MeshBasicMaterial({ color: col }));
      gem.position.y = 1.1;
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow(THREE), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      halo.scale.set(2.6, 2.6, 1); halo.position.y = 0.8;
      m.add(body, lid, gem, halo);
      m.userData = { gem, halo, t: Math.random() * 6 };
      m.position.set(c.x + 0.5, c.y, c.z + 0.5);
      scene.add(m);
      markers.set(c.k, m);
    }
    m.visible = true;
  }
  function hideMarker(k) { const m = markers.get(k); if (m) m.visible = false; }
  function dropMarker(k) {
    const m = markers.get(k); if (!m) return;
    m.parent && m.parent.remove(m);
    m.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    markers.delete(k);
  }
  function animMarkers(dt) {
    for (const m of markers.values()) {
      if (!m.visible) continue;
      const u = m.userData; u.t += dt;
      u.gem.rotation.y += dt * 2; u.gem.position.y = 1.1 + Math.sin(u.t * 2.2) * 0.12;
      const s = 2.3 + Math.sin(u.t * 3) * 0.4; u.halo.scale.set(s, s, 1);
    }
  }

  // ---------- inventory: anything new for the collection ----------
  function scanInv() { const sv = host && host.SV; if (!sv) return; for (const s of sv.inv) if (s) see(s[0]); }
  // ---------- the HUD: a goals button, a small tracker and the book ----------
  function buildUI() {
    if ($("#bx-goals")) return;
    const side = $("#bx-side"), stage = $("#bx-stage");
    if (!side || !stage) return;
    const btn = document.createElement("button");
    btn.className = "dp-btn bx-goals-btn"; btn.dataset.bx = "goals"; btn.title = "Goals (J)";
    btn.innerHTML = `<span class="dp-i">📜</span><span class="dp-l">Goals</span><kbd>J</kbd><i class="bx-dot" id="bx-goals-dot" hidden></i>`;
    const crates = side.querySelector('[data-bx="crates"]');
    side.insertBefore(btn, crates ? crates.nextSibling : side.firstChild);
    const panel = document.createElement("div");
    panel.className = "dp-panel"; panel.id = "bx-goals"; panel.hidden = true;
    panel.innerHTML = `<div class="dp-card wide bx-gcard"><header><h3>📜 Goals</h3><button class="dp-x" data-close aria-label="Close">✕</button></header><nav class="bx-gtabs" id="bx-gtabs"></nav><div class="dp-body" id="bx-goals-body"></div></div>`;
    const loadingEl = $("#bx-loading");
    stage.insertBefore(panel, loadingEl || null);
    const track = document.createElement("div");
    track.className = "bx-gtrack"; track.id = "bx-gtrack"; track.hidden = true;
    (stage.querySelector(".bx-hud") || stage).appendChild(track);
    panel.addEventListener("click", onBookClick);
    track.addEventListener("click", (e) => {
      if (e.target.closest("[data-gt-fold]")) { S.open = !S.open; save(); renderTrack(); return; }
      host.openPanel("goals");
    });
  }
  const TABS = [["today", "Today"], ["journal", "Journal"], ["collect", "Collection"], ["caches", "Caches"]];
  function bar(have, n) { const p = Math.max(0, Math.min(1, have / n)); return `<span class="bx-gbar"><i style="width:${(p * 100).toFixed(1)}%"></i></span>`; }
  function coin(n) { return `<span class="bx-grw"><span class="dp-coin"></span>${fmt(n)}</span>`; }
  function crateTag(k) { return k ? `<span class="bx-grw crate">+ ${esc(C.CRATES[k].name)}</span>` : ""; }
  function render() {
    const body = $("#bx-goals-body");
    if (!body || !host || host.panel() !== "goals") return;
    ensureDay();
    const tab = TABS.some((t) => t[0] === S.tab) ? S.tab : "today";
    $("#bx-gtabs").innerHTML = TABS.map(([id, nm]) => `<button class="${id === tab ? "on" : ""}" data-gtab="${id}">${nm}${tabDot(id) ? "<i></i>" : ""}</button>`).join("");
    body.innerHTML = tab === "journal" ? renderJournal() : tab === "collect" ? renderCollect() : tab === "caches" ? renderCaches() : renderToday();
  }
  function tabDot(id) { return id === "caches" && cacheList().length > 0 && foundHere().length === 0 && false; }
  function renderToday() {
    let h = "";
    if (!S.tut.done && !S.tut.skip) {
      const n = S.tut.s.filter(Boolean).length;
      h += `<section class="bx-gsec"><h4>Your first day <span class="muted small">${n}/${TUT.length} · ${GC.TUT_COINS} coins a step, ${GC.TUT_DONE} for all</span></h4><ol class="bx-gtut">`;
      h += TUT.map((s, i) => `<li class="${S.tut.s[i] ? "done" : ""}"><b>${s.t}</b> <span class="muted small">${s.h}</span></li>`).join("");
      h += `</ol><button class="secondary small" data-gskip>I know my way around, skip this</button></section>`;
    }
    const left = new Date(); left.setHours(24, 0, 0, 0);
    const hrs = Math.max(1, Math.ceil((left - Date.now()) / 3600e3));
    h += `<section class="bx-gsec"><h4>Today's jobs <span class="muted small">new ones in ${hrs} h · everyone gets the same three</span></h4>`;
    S.day.jobs.forEach((j, i) => {
      const have = Math.min(j.n, jobHave(j)), done = S.day.got[i];
      h += `<div class="bx-grow${done ? " done" : ""}"><div class="bx-gmain"><b>${done ? "✅ " : ""}${esc(j.text)}</b>${bar(have, j.n)}<span class="muted small">${fmt(have)} / ${fmt(j.n)}</span></div>${coin(GC.JOB_COINS)}</div>`;
    });
    const all = S.day.got.every(Boolean);
    h += `<div class="bx-grow bonus${all ? " done" : ""}"><div class="bx-gmain"><b>${all ? "🏅 " : ""}All three today</b><span class="muted small">${S.jstreak > 0 && (S.jlast === S.day.d || all) ? `🔥 ${S.jstreak}-day job streak` : "Do all three on the same day for a bonus"}</span></div>${coin(GC.JOBS_ALL.coins)}${crateTag(GC.JOBS_ALL.crate)}</div></section>`;
    const nc = nearestCache();
    if (nc) h += `<section class="bx-gsec"><h4>Glint smells treasure</h4><p class="muted">A ${esc(GC.CACHE_TIER[nc.c.tier].name.toLowerCase())} is ${hint(nc.c)}. Look for a glow.</p></section>`;
    return h;
  }
  function renderJournal() {
    const rows = JOURNAL.map((e) => {
      const have = Math.min(e.n, stat(e.st)), done = !!S.jour[e.id], rw = GC.JOURNAL[e.id];
      return { e, have, done, w: done ? 2 : have > 0 ? 0 : 1, rw };
    }).sort((a, b) => a.w - b.w || b.have / b.e.n - a.have / a.e.n);
    const n = rows.filter((r) => r.done).length;
    return `<p class="muted small">${n} of ${JOURNAL.length} done. Each one pays once.</p>` + rows.map(({ e, have, done, rw }) => `<div class="bx-grow${done ? " done" : ""}"><div class="bx-gmain"><b>${done ? "✅ " : ""}${esc(e.name)}</b><span class="muted small">${esc(e.desc)}</span>${done ? "" : bar(have, e.n)}</div>${coin(rw[0])}${crateTag(rw[1])}</div>`).join("");
  }
  function renderCollect() {
    const got = [...COLLECT].filter((v) => S.seen[v]).length;
    let h = `<p class="muted small">${got} of ${COLLECT.size} found. Mine them, pick them, or pull them from crates. A full set pays a bonus.</p>`;
    for (const s of SETS) {
      const n = s.ids.filter((v) => S.seen[v]).length, rw = GC.SETS[s.id], done = !!S.sets[s.id];
      h += `<section class="bx-gsec"><h4${s.color ? ` style="color:${s.color}"` : ""}>${done ? "✅ " : ""}${esc(s.name)} <span class="muted small">${n}/${s.ids.length}</span> ${coin(rw[0])}${crateTag(rw[1])}</h4><div class="bx-gicons">`;
      h += s.ids.map((v) => S.seen[v] ? `<span class="bx-gic" title="${esc(BLOCKS[v].name)}"><img src="${host.icon(v)}" alt=""></span>` : `<span class="bx-gic unk" title="Not found yet">?</span>`).join("");
      h += `</div></section>`;
    }
    return h;
  }
  function renderCaches() {
    const list = cacheList(), f = foundHere();
    let h = `<p class="muted small">${f.length} of ${list.length} found in this world. Every world has its own caches, and they glow when you get close. Peak and deep caches hold crates.</p>`;
    const rows = list.map((c) => ({ c, found: f.includes(c.k), d: Math.hypot(c.x + 0.5 - host.me.x, c.z + 0.5 - host.me.z) })).sort((a, b) => a.found - b.found || a.d - b.d);
    for (const { c, found } of rows) {
      const t = GC.CACHE_TIER[c.tier];
      h += `<div class="bx-grow${found ? " done" : ""}"><div class="bx-gmain"><b style="color:${TIER_COL[c.tier]}">${found ? "✅ " : "✨ "}${t.name}</b><span class="muted small">${found ? "Found" : esc(hint(c))}</span></div>${coin(t.coins)}${crateTag(t.crate)}</div>`;
    }
    h += `<p class="muted small">Places discovered: ${GC.PLACES.map((p) => S.places[p.id] ? `<b>${esc(p.name)}</b>` : "???").join(" · ")}</p>`;
    return h;
  }
  function onBookClick(e) {
    const t = e.target.closest("[data-gtab]");
    if (t) { S.tab = t.dataset.gtab; save(); render(); return; }
    if (e.target.closest("[data-gskip]")) { S.tut.skip = true; save(); render(); renderTrack(); }
  }
  function renderTrack() {
    const el = $("#bx-gtrack");
    if (!el || !host) return;
    if (!host.joined || !S.day) { el.hidden = true; return; }
    let rows = [], title = "";
    if (!S.tut.done && !S.tut.skip) {
      title = `First day ${S.tut.s.filter(Boolean).length}/${TUT.length}`;
      rows = TUT.map((s, i) => ({ s, i })).filter((r) => !S.tut.s[r.i]).slice(0, 2).map((r) => `<li>${r.s.t} <small>${r.s.h}</small></li>`);
    } else {
      const n = S.day.got.filter(Boolean).length;
      title = `Today's jobs ${n}/3`;
      rows = S.day.jobs.map((j, i) => `<li class="${S.day.got[i] ? "done" : ""}">${esc(j.text)} <small>${fmt(Math.min(j.n, jobHave(j)))}/${fmt(j.n)}</small></li>`);
      const nc = nearestCache();
      if (nc && nc.d < 120) rows.push(`<li class="hint">✨ Cache ${esc(hint(nc.c))}</li>`);
    }
    const html = `<button class="bx-gt-head" data-gt-fold>📜 ${title} <span>${S.open ? "▾" : "▸"}</span></button>${S.open ? `<ul>${rows.join("")}</ul>` : ""}`;
    if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; }
    el.hidden = host.panel() !== "" && host.panel() !== "reveal";
  }
  function renderDot() {
    const d = $("#bx-goals-dot");
    if (d) d.hidden = !(S.day && !S.day.got.every(Boolean) && S.day.got.some((g, i) => !g && jobHave(S.day.jobs[i]) >= S.day.jobs[i].n));
  }

  // ---------- hooks from blox.js ----------
  function ev(name, a, b) {
    switch (name) {
      case "init": host = a; buildUI(); if (S.open === undefined) S.open = true; if (host.touch && !S.foldSet) { S.open = false; S.foldSet = true; } break;
      case "joined": ensureDay(); scanInv(); check(); renderTrack(); break;
      case "break": {
        const bk = BLOCKS[a]; if (!bk) break;
        add("mine");
        if (bk.cat === "ore") { add("ore"); add("ore_" + bk.key); }
        if (bk.key === "log") add("log");
        if (FLOWERS.has(a)) add("flower");
        if (b) see(b);
        tut(1); break;
      }
      case "place": add("place"); tut(2); break;
      case "sell": add("sell", a | 0); add("earn", b | 0); break;
      case "crate": add("crate"); if (a) { see(a.item); if (a.bonus) see(a.bonus[0]); } break;
      case "list": add("list"); break;
      case "trade": add("trade"); break;
      case "inv": scanInv(); break;
      case "panel":
        if (a === "bag") tut(3); else if (a === "market") tut(4); else if (a === "crates") tut(5);
        else if (a === "goals") { tut(7); render(); }
        renderTrack(); break;
      case "close": renderTrack(); while (later.length) toast(later.shift(), "", 2600); break;
      case "warp": if (a === "home") tut(6); break;
      case "tick": tick(a); break;
    }
  }
  window.BloxGoals = { ev, _S: () => S, _reset() { S = blank(); save(); } };
})();

})(window.PortalClock);
