// Glint's Hideout: one shared 2D world. Everyone who opens it lands on the
// surface with a plot for their base. Dig down for ores and buried loot, sell
// it at the market, build your base to show off, and raid other people's.
// Rules: public/deep-core.js. Art: public/deep-art.js. Server: server/deep.js.
(function () {
  const C = window.DeepCore;
  if (!C) return;
  const { W, H, T, SURF, ITEMS, BY, PLOTS, PLOT_W, PLOT_Y0, TOWN_X0, TOWN_X1, SHAFT_X, INV_SLOTS, HOTBAR } = C;
  const SAVE = "rarefy.deep";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Math.round(n).toLocaleString();
  const snd = (k, ...a) => { try { if (window.FX && FX.sound && FX.sound[k]) FX.sound[k](...a); } catch (_) {} };
  const MARKET_X0 = 313, MARKET_X1 = 326;

  // ---------- save (this browser) ----------
  function newId() {
    const a = "abcdefghijklmnopqrstuvwxyz0123456789";
    const r = window.crypto && crypto.getRandomValues ? crypto.getRandomValues(new Uint8Array(20)) : Array.from({ length: 20 }, () => Math.floor(Math.random() * 256));
    let s = "";
    for (const b of r) s += a[b % 36];
    return s;
  }
  function blankSave() {
    const inv = new Array(INV_SLOTS).fill(0);
    C.STARTER.forEach(([k, n], i) => { inv[i] = [BY[k].id, n]; });
    let refBy = "";
    try { refBy = (localStorage.getItem("rarefy.ref") || "").slice(0, 12); } catch (_) {}
    return { v: 1, id: newId(), inv, coins: C.START_COINS, base: null, sel: 0, seen: [0], tut: false, migrated: false, refCode: newId().slice(0, 8), refBy, joinedOnce: false, stats: { dug: 0, chests: 0, sold: 0, raids: 0, deepest: 0 } };
  }
  function loadSave() {
    try {
      const v = JSON.parse(localStorage.getItem(SAVE) || "null");
      if (v && v.v === 1 && /^[a-z0-9]{8,40}$/.test(v.id)) {
        if (v.joinedOnce === undefined) { v.joinedOnce = true; v.refBy = ""; } // saves from before invites
        const b = blankSave();
        for (const k of Object.keys(b)) if (v[k] === undefined) v[k] = b[k];
        if (!Array.isArray(v.inv)) v.inv = b.inv;
        v.inv = Array.from({ length: INV_SLOTS }, (_, i) => { const s = v.inv[i]; return Array.isArray(s) && ITEMS[s[0]] && s[1] > 0 ? [s[0] | 0, Math.min(ITEMS[s[0]].stack, s[1] | 0)] : 0; });
        v.coins = Math.max(0, Math.floor(Number(v.coins) || 0));
        v.sel = Math.max(0, Math.min(HOTBAR - 1, v.sel | 0));
        return v;
      }
    } catch (_) {}
    return blankSave();
  }
  let SV = null;
  let saveTimer = 0;
  function persist(now) {
    clearTimeout(saveTimer);
    const go = () => { try { localStorage.setItem(SAVE, JSON.stringify(SV)); } catch (_) {} };
    if (now) go(); else saveTimer = setTimeout(go, 400);
  }
  let baseTimer = 0;
  function persistBase() {
    clearTimeout(baseTimer);
    baseTimer = setTimeout(() => { if (world && myPlot >= 0) { SV.base = world.snapshot(myPlot); persist(true); } }, 1200);
  }

  // ---------- inventory ----------
  function countOf(id) { let n = 0; for (const s of SV.inv) if (s && s[0] === id) n += s[1]; return n; }
  function addItem(id, n) {
    const it = ITEMS[id];
    let left = n;
    for (const s of SV.inv) if (s && s[0] === id && s[1] < it.stack && left > 0) { const m = Math.min(left, it.stack - s[1]); s[1] += m; left -= m; }
    for (let i = 0; i < SV.inv.length && left > 0; i++) if (!SV.inv[i]) { const m = Math.min(left, it.stack); SV.inv[i] = [id, m]; left -= m; }
    invChanged();
    return left;
  }
  function takeItem(id, n) {
    if (countOf(id) < n) return false;
    let left = n;
    // take from the selected slot first, then from the back of the bag
    const order = [SV.sel, ...Array.from({ length: SV.inv.length }, (_, i) => SV.inv.length - 1 - i).filter((i) => i !== SV.sel)];
    for (const i of order) { if (left <= 0) break; const s = SV.inv[i]; if (s && s[0] === id) { const m = Math.min(left, s[1]); s[1] -= m; left -= m; if (!s[1]) SV.inv[i] = 0; } }
    invChanged();
    return true;
  }
  function bestPick() { let best = BY.pick_wood; for (const s of SV.inv) if (s && ITEMS[s[0]].pick != null && ITEMS[s[0]].pick > best.pick) best = ITEMS[s[0]]; return best; }
  function held() { const s = SV.inv[SV.sel]; return s ? ITEMS[s[0]] : null; }
  function hasLamp() { return countOf(BY.miner_lamp.id) > 0; }
  let invDirty = true;
  function invChanged() { invDirty = true; persist(); }

  // ---------- world + net state ----------
  let world = null, myPlot = -1, myPub = "", plots = [], board = [], prices = {}, net = null, online = false, joined = false, offline = false;
  const others = new Map();
  const me = { x: 0, y: 0, vx: 0, vy: 0, w: 10, h: 14, face: 1, ground: false, anim: 0, lastTx: -1, lastTy: -1, chat: "", chatAt: 0 };
  const keys = {}, touch = { l: false, r: false, j: false, d: false };
  let removeMode = false;
  let S = null;
  let canvas, ctx, raf = 0, last = 0, bound = false, zoom = 2, dpr = 1;
  const cam = { x: 0, y: 0 };
  const parts = [], floaters = [], fuses = [], flashes = [];
  let hover = null, pointerDown = 0, pointerKind = "mouse";
  const mining = { x: -1, y: -1, t: 0, need: 0, hitAt: 0 };
  let lastPlace = "", thrown = false, opened = false, autoFinish = null;
  let chestOpen = null; // { x, y, i, slots, vault, owner, mine }
  let travelCool = 0, digBusy = 0, lavaCool = 0, shake = 0, flash = 0, posAt = 0;

  // ---------- networking (with an offline fallback) ----------
  function makeOnline(onReady, onFail) {
    if (typeof io !== "function") { onFail(); return null; }
    const sock = io("/deep", { reconnectionDelay: 800, timeout: 9000 });
    let failed = false, gotFirst = false;
    const failTimer = setTimeout(() => { if (!gotFirst) { failed = true; sock.close(); onFail(); } }, 10000);
    const api = {
      emit(ev, data, cb) { if (sock.connected) sock.emit(ev, data, cb); else if (cb) cb({ ok: false, err: "Reconnecting…" }); },
      volatile(ev, data) { if (sock.connected) sock.volatile.emit(ev, data); },
      on(ev, fn) { sock.on(ev, fn); },
      close() { sock.close(); },
      reconnect() { if (sock.connected) doJoin(); else sock.connect(); },
    };
    sock.on("connect", () => {
      if (failed) return;
      if (!gotFirst) { gotFirst = true; clearTimeout(failTimer); onReady(api); }
      else if (kickedOut) { /* stay out until reopened */ }
      else doJoin(); // reconnected: rejoin quietly
      setStatus();
    });
    sock.on("disconnect", () => { online = false; setStatus(); });
    return api;
  }
  function makeOffline() {
    const seed = (Math.random() * 2 ** 31) | 0;
    const handlers = {};
    const hub = new C.Hub({
      world: new C.World(seed), market: new C.Market(seed),
      out: {
        all(ev, data, except) { if (except !== SV.id && handlers[ev]) setTimeout(() => handlers[ev](data), 0); },
        one(id, ev, data) { if (id === SV.id && handlers[ev]) setTimeout(() => handlers[ev](data), 0); },
      },
    });
    let lastT = Date.now();
    const iv = setInterval(() => { const n = Date.now(); hub.tick((n - lastT) / 1000); lastT = n; }, 200);
    return {
      offline: true,
      emit(ev, data, cb) { const r = ev === "join" ? hub.join(data) : hub.handle(SV.id, ev, data); if (cb) setTimeout(() => cb(r || { ok: true }), 0); },
      volatile(ev, data) { hub.handle(SV.id, ev, data); },
      on(ev, fn) { handlers[ev] = fn; },
      close() { clearInterval(iv); },
    };
  }
  function myName() { try { return JSON.parse(localStorage.getItem("rarefy.name") || '""') || ""; } catch (_) { return ""; } }
  function myLook() { return (window.Profile && Profile.get().look) || "classic"; }

  let kickedOut = false;
  function connect() {
    setStatus("Connecting…");
    showLoading(true, "Connecting to the Deep…");
    makeOnline((api) => { net = api; offline = false; wire(); doJoin(); }, () => {
      net = makeOffline(); offline = true; wire(); doJoin();
      toast("Couldn't reach the shared world, so you're exploring a private one for now. Your base and items still save.", "warn", 6500);
    });
  }
  function doJoin() {
    kickedOut = false;
    net.emit("join", { id: SV.id, name: myName() || "Glint", look: myLook(), base: SV.base, refCode: SV.refCode, refBy: SV.refBy || "", fresh: !SV.joinedOnce }, (r) => {
      if (!r || !r.ok) { showLoading(true, (r && r.err) || "Couldn't join. Trying again…"); setTimeout(() => { if (!joined) doJoin(); }, 3000); return; }
      const fresh = !world || world.seed !== r.seed;
      if (fresh) world = new C.World(r.seed);
      world.applyDiffs(r.diffs || []);
      world.chests.clear();
      for (const [i, slots] of Object.entries(r.chests || {})) world.chests.set(+i, slots);
      myPub = r.me; myPlot = r.plot == null ? -1 : r.plot;
      setPlots(r.plots || []);
      prices = r.market || {};
      board = r.board || [];
      others.clear();
      for (const p of r.players || []) others.set(p.id, { name: p.name, look: p.look, x: p.x, y: p.y, tx: p.x, ty: p.y, f: 1, a: 0, h: 0 });
      if (fresh || !joined) { me.x = r.x - me.w / 2; me.y = r.y - me.h; me.vx = me.vy = 0; snapCam(); }
      online = !offline; joined = true;
      recomputeColumns();
      lightDirty = true;
      showLoading(false);
      setStatus();
      if (myPlot >= 0) persistBase();
      if (!offline) {
        SV.joinedOnce = true; SV.refBy = "";
        try { localStorage.removeItem("rarefy.ref"); } catch (_) {}
        if (r.ref) { refInfo = r.ref; SV.refCode = r.ref.code; }
        if (r.welcome) { SV.coins += r.welcome.coins; setTimeout(() => { toast(`${esc(r.welcome.from)} invited you! Welcome bonus: <b>${fmt(r.welcome.coins)}</b> coins`, "loot", 6000); snd("win"); renderHud(); }, 900); }
        persist();
      }
      if (r.log && r.log.length) showRaidLog(r.log);
      if (!SV.tut) openPanel("help");
      renderAll();
    });
  }
  function setPlots(meta) {
    plots = meta;
    if (!world) return;
    world.plots.forEach((p, k) => { p.owner = k === myPlot ? SV.id : meta[k] && meta[k].name ? "other" : null; p.name = meta[k] ? meta[k].name : ""; });
  }
  function wire() {
    net.on("tiles", (arr) => {
      if (!world) return;
      let mineTouched = false;
      for (let k = 0; k + 1 < arr.length; k += 2) {
        const i = arr[k], v = arr[k + 1];
        const was = world.tiles[i];
        if (was === v) continue;
        const x = i % W, y = (i / W) | 0;
        world.tiles[i] = v;
        if (v === world.base[i]) world.changed.delete(i); else world.changed.add(i);
        if (!ITEMS[v].chest) world.chests.delete(i);
        colDirty(x);
        if (myPlot >= 0 && C.plotOf(x, y) === myPlot) mineTouched = true;
        if (v === 0 && canvas && onScreen(x, y)) debris(x, y, was);
      }
      lightDirty = true;
      if (mineTouched) persistBase();
    });
    net.on("pos", (list) => {
      for (const [id, x, y, f, a, h] of list) {
        if (id === myPub) continue;
        const o = others.get(id);
        if (o) { o.tx = x; o.ty = y; o.f = f; o.a = a; o.h = h; }
      }
    });
    net.on("pjoin", (p) => { others.set(p.id, { name: p.name, look: p.look, x: 0, y: 0, tx: 0, ty: 0, f: 1, a: 0, h: 0, fresh: true }); toast(`${esc(p.name)} jumped into the Deep`, "", 2600); setStatus(); });
    net.on("pleave", (p) => { const o = others.get(p.id); others.delete(p.id); if (o) toast(`${esc(o.name)} headed home`, "", 2000); setStatus(); });
    net.on("plots", (meta) => { setPlots(meta); });
    net.on("market", (m) => { prices = m; if (panel === "market" && mTab === "sell") renderMarket(); });
    net.on("board", (b) => { board = b; if (panel === "world") renderWorldPanel(); });
    net.on("refReward", ({ coins, names, stats }) => {
      SV.coins += coins; persist(true);
      if (stats) refInfo = stats;
      const who = names.length === 1 ? esc(names[0]) : `${names.length} friends you invited`;
      toast(`${who} joined the Deep and started digging! Invite bonus: <b>${fmt(coins)}</b> coins`, "loot", 6500);
      snd("win"); renderHud(); if (panel === "market") renderMarket();
    });
    net.on("raided", ({ by, items, boom }) => {
      SV.stats.raids++;
      toast(boom ? `💥 <b>${esc(by)}</b> blew a hole in your base with dynamite!` : `⚠ <b>${esc(by)}</b> is raiding your base! Took ${items.map(([id, n]) => `${n} × ${esc(ITEMS[id].name)}`).join(", ")}.`, "raid", 4200);
      snd("lifeLost");
    });
    net.on("chest", ({ i, slots }) => {
      if (!world) return;
      world.chests.set(i, slots);
      if (chestOpen && chestOpen.i === i) { chestOpen.slots = slots; renderInv(); }
      if (myPlot >= 0 && C.plotOf(i % W, (i / W) | 0) === myPlot) persistBase();
    });
    net.on("boom", ({ x, y, by }) => { if (by !== myPub) explodeFx(x, y); });
    net.on("chat", ({ id, k }) => {
      const text = C.QUICK_CHAT[k];
      if (id === myPub) return;
      const o = others.get(id);
      if (o) { o.chat = text; o.chatAt = performance.now(); }
    });
    net.on("kicked", ({ why }) => { joined = false; kickedOut = true; showLoading(true, why + " Close that one, then reopen the Hideout here."); });
  }

  // ---------- helpers ----------
  const tileAt = (x, y) => (world ? world.get(x, y) : 0);
  const itemAt = (x, y) => ITEMS[tileAt(x, y)];
  const solidAt = (px_, py_) => !!itemAt(Math.floor(px_ / T), Math.floor(py_ / T)).solid;
  const climbAt = (px_, py_) => !!itemAt(Math.floor(px_ / T), Math.floor(py_ / T)).climb;
  const platAt = (px_, py_) => !!itemAt(Math.floor(px_ / T), Math.floor(py_ / T)).platform;
  const lavaAt = (px_, py_) => !!itemAt(Math.floor(px_ / T), Math.floor(py_ / T)).lava;
  const cx = () => me.x + me.w / 2, cy = () => me.y + me.h / 2;
  const depthM = () => Math.max(0, Math.floor((me.y + me.h - 1) / T) - SURF + 1);
  function who() { const p = bestPick(); return { id: SV.id, x: cx(), y: cy(), tier: p.pick, speed: p.speed }; }
  function inReach(x, y) { return Math.hypot(x + 0.5 - cx() / T, y + 0.5 - cy() / T) <= C.REACH; }
  function onScreen(x, y) { const vw = viewW() / T, vh = viewH() / T; return x >= cam.x / T - 2 && x <= cam.x / T + vw + 2 && y >= cam.y / T - 2 && y <= cam.y / T + vh + 2; }

  // ---------- columns (how far down the sky reaches) ----------
  const colTop = new Int16Array(W);
  const dirtyCols = new Set();
  function colDirty(x) { dirtyCols.add(x); }
  function recomputeColumns() { for (let x = 0; x < W; x++) colTop[x] = topOf(x); dirtyCols.clear(); }
  function topOf(x) { for (let y = 0; y < H; y++) { const it = ITEMS[world.tiles[y * W + x]]; if (it.solid && it.key !== "glass" && it.key !== "rose_glass") return y; } return H; }

  // ---------- actions ----------
  function tryDig(x, y, dt) {
    const info = world.digInfo(who(), x, y);
    if (info.err != null) {
      if (info.err && (mining.x !== x || mining.y !== y)) toastOnce(info.err);
      mining.x = x; mining.y = y; mining.t = 0; mining.need = 0;
      return;
    }
    if (mining.x !== x || mining.y !== y) { mining.x = x; mining.y = y; mining.t = 0; }
    mining.need = info.time;
    mining.t += dt;
    const now = performance.now();
    if (now - mining.hitAt > 170) { mining.hitAt = now; const it = info.tile; snd(it.hard >= 0.9 ? "clank" : "scoop"); chips(x, y, it, 3); }
    if (mining.t >= mining.need) finishDig(x, y);
  }
  function finishDig(x, y) {
    mining.t = 0; mining.x = -1;
    if (digBusy > 6) return;
    digBusy++;
    const before = world.tiles[y * W + x];
    world.tiles[y * W + x] = 0; colDirty(x); lightDirty = true; // show it right away
    debris(x, y, before);
    net.emit("dig", { x, y, tier: bestPick().pick }, (r) => {
      digBusy = Math.max(0, digBusy - 1);
      if (!r || !r.ok) {
        if (world.tiles[y * W + x] === 0 && before) { world.tiles[y * W + x] = before; colDirty(x); lightDirty = true; }
        if (r && r.err) toastOnce(r.err);
        return;
      }
      SV.stats.dug++;
      let lostAny = false;
      for (const [id, n] of r.drops) {
        const left = addItem(id, n);
        if (left < n) floatItem(x, y, id, n - left);
        if (left) lostAny = true;
      }
      if (r.coins) { SV.coins += r.coins; floatText(x, y - 1, `+${r.coins} coins`, "#ffd85e"); }
      if (r.found === "chest") { SV.stats.chests++; snd("win"); toast(`<b>Buried chest!</b> ${r.drops.map(([id, n]) => `${n > 1 ? n + " × " : ""}${esc(ITEMS[id].name)}`).join(", ")}${r.coins ? ` and ${r.coins} coins` : ""}.`, "loot", 3600); sparkle(x, y, "#ffd85e", 22); }
      else if (r.found === "fossil") { snd("find", 3); toast(`<b>Fossil!</b> ${esc(ITEMS[r.drops[0][0]].name)}.`, "loot", 2800); sparkle(x, y, "#e8e0c8", 14); }
      else {
        const it = ITEMS[r.tile];
        if (it.drop && BY[it.drop].cat === "ore") { const k = Math.min(5, Math.floor(BY[it.drop].sell / 40)); snd("find", k); sparkle(x, y, "#ffffff", 6 + k * 3); }
      }
      if (lostAny) toastOnce("Your bag is full! Sell or store some things.");
      persist();
    });
  }
  function tryPlace(x, y) {
    const it = held();
    if (!it || !it.place) return false;
    const key = x + "," + y;
    if (lastPlace === key) return false;
    lastPlace = key;
    if (!inReach(x, y)) return false;
    const info = world.placeInfo(who(), x, y, it.id);
    if (!info.ok) { if (info.err) toastOnce(info.err); return false; }
    // don't build inside yourself or anyone else
    if (it.solid) {
      const bx = x * T, by = y * T;
      const hit = (ox, oy, w, h) => bx < ox + w && bx + T > ox && by < oy + h && by + T > oy;
      if (hit(me.x, me.y, me.w, me.h)) return false;
      for (const o of others.values()) if (hit(o.x - 5, o.y - 7, 10, 14)) return false;
    }
    if (!takeItem(it.id, 1)) return false;
    const prev = world.tiles[y * W + x];
    world.tiles[y * W + x] = it.id; colDirty(x); lightDirty = true;
    if (it.chest) world.chests.set(y * W + x, C.cleanSlots([]));
    snd("pop");
    puff(x, y, it);
    net.emit("place", { x, y, id: it.id, tier: bestPick().pick }, (r) => {
      if (!r || !r.ok) {
        if (world.tiles[y * W + x] === it.id) { world.tiles[y * W + x] = prev; colDirty(x); lightDirty = true; }
        addItem(it.id, 1);
        if (r && r.err) toastOnce(r.err);
      }
    });
    return true;
  }
  function throwDynamite(x, y) {
    if (!inReach(x, y)) { toastOnce("Too far to throw."); return; }
    if (C.inTown(x, y)) { toastOnce("No blasting in town!"); return; }
    if (fuses.length >= 3) return;
    if (!takeItem(BY.dynamite.id, 1)) return;
    snd("tick");
    fuses.push({ x, y, t: 0 });
  }
  function boom(f) {
    explodeFx(f.x, f.y);
    net.emit("boom", { x: f.x, y: f.y, tier: bestPick().pick }, (r) => {
      if (!r || !r.ok) { if (r && r.err) toastOnce(r.err); return; }
      const got = {};
      for (const [id, n] of r.drops) { addItem(id, n); got[id] = (got[id] || 0) + n; }
      const best = Object.entries(got).sort((a, b) => (ITEMS[b[0]].sell || 0.1) * b[1] - (ITEMS[a[0]].sell || 0.1) * a[1])[0];
      if (best) floatItem(f.x, f.y, +best[0], best[1]);
    });
  }
  function interactAt(x, y) {
    const it = itemAt(x, y);
    if (it.chest) { openChest(x, y); return true; }
    if (it.key === "jukebox") { playTune(); return true; }
    if (it.key === "bed") { toastOnce("Comfy! Press R any time to come home."); return true; }
    return false;
  }
  function openChest(x, y) {
    if (!inReach(x, y)) { toastOnce("Walk closer to open it."); return; }
    net.emit("chestOpen", { x, y }, (r) => {
      if (!r || !r.ok) { if (r && r.err) toastOnce(r.err); return; }
      chestOpen = { x, y, i: r.i, slots: r.slots, vault: r.vault, owner: r.owner, mine: r.mine };
      world.chests.set(r.i, r.slots);
      snd("pop");
      panel = ""; openPanel("inv");
    });
  }
  function closeChest() { if (chestOpen) { net && net.emit("chestClose", {}); chestOpen = null; } }
  function nearMarket() { const tx = cx() / T, ty = (me.y + me.h) / T; return tx >= MARKET_X0 - 2 && tx <= MARKET_X1 + 2 && ty >= SURF - 3 && ty <= SURF + 0.5; }
  function surfaceSpot(tx) { let ty = SURF - 1; while (ty > 2 && (ITEMS[tileAt(tx, ty)].solid || ITEMS[tileAt(tx, ty - 1)].solid)) ty--; return ty; }
  function travel(where) {
    if (travelCool > 0) { toastOnce(`Catching breath… ${Math.ceil(travelCool)}s`); return; }
    let x;
    if (where === "home") { if (myPlot < 0) { toastOnce("You don't have a plot right now. Every plot is taken."); return; } x = (PLOTS[myPlot].x0 + PLOT_W / 2) * T; }
    else x = (MARKET_X0 + 6) * T;
    sparkle(cx() / T - 0.5, cy() / T - 0.5, "#7ff6ff", 18);
    const ty = surfaceSpot(Math.floor(x / T));
    me.x = x - me.w / 2; me.y = (ty + 1) * T - me.h; me.vx = me.vy = 0;
    flash = 0.6; travelCool = 4; snd("jet", 500);
    snapCam();
    sparkle(cx() / T - 0.5, cy() / T - 0.5, "#7ff6ff", 18);
  }
  function travelHomeQuiet() {
    const x = myPlot >= 0 ? (PLOTS[myPlot].x0 + PLOT_W / 2) * T : (MARKET_X0 + 6) * T;
    const ty = surfaceSpot(Math.floor(x / T));
    me.x = x - me.w / 2; me.y = (ty + 1) * T - me.h; me.vx = me.vy = 0; flash = 0.8; snapCam();
  }

  // ---------- effects ----------
  function chips(x, y, it, n) { const c = chipColor(it); for (let i = 0; i < n; i++) parts.push({ x: x * T + 8 + (Math.random() - 0.5) * 10, y: y * T + 8 + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * 80, vy: -40 - Math.random() * 60, life: 0, max: 0.35 + Math.random() * 0.2, c }); }
  function debris(x, y, id) { const it = ITEMS[id] || ITEMS[0]; if (!it.id) return; const c = chipColor(it); for (let i = 0; i < 12; i++) parts.push({ x: x * T + Math.random() * T, y: y * T + Math.random() * T, vx: (Math.random() - 0.5) * 140, vy: -Math.random() * 140, life: 0, max: 0.45 + Math.random() * 0.4, c }); }
  function puff(x, y, it) { const c = chipColor(it); for (let i = 0; i < 8; i++) parts.push({ x: x * T + 8, y: y * T + 8, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90, life: 0, max: 0.3, c }); }
  function sparkle(x, y, c, n) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 90; parts.push({ x: x * T + 8, y: y * T + 8, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: 0, max: 0.6 + Math.random() * 0.4, c, glow: true, g: 0.2 }); } }
  const chipCache = {};
  function chipColor(it) {
    if (chipCache[it.id]) return chipCache[it.id];
    let c = "#93603a";
    const spr = S && S[it.key];
    if (spr) { try { const d = spr.getContext("2d").getImageData(0, 0, 16, 16).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 200) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; } if (n) c = `rgb(${(r / n) | 0},${(g / n) | 0},${(b / n) | 0})`; } catch (_) {} }
    return (chipCache[it.id] = c);
  }
  function floatItem(x, y, id, n) { floaters.push({ x: x * T + 8, y: y * T, id, text: `+${n} ${ITEMS[id].name}`, life: 0, c: "#ffffff" }); }
  function floatText(x, y, text, c) { floaters.push({ x: x * T + 8, y: y * T, text, life: 0, c }); }
  function explodeFx(x, y) {
    snd("slam", 5);
    shake = 0.45;
    for (let i = 0; i < 40; i++) { const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 220; parts.push({ x: x * T + 8, y: y * T + 8, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 0.4 + Math.random() * 0.5, c: ["#ffd85e", "#ff9f43", "#ff5d7a", "#fff3a1", "#5d596e"][i % 5], glow: i % 5 < 4 }); }
    flashes.push({ x: x * T + 8, y: y * T + 8, life: 0 });
  }
  function playTune() { for (let i = 0; i < 8; i++) setTimeout(() => snd("step", [0, 2, 4, 2, 5, 4, 2, 0][i]), i * 150); toastOnce("♪ The jukebox plays a little tune"); }

  // ---------- toasts / status ----------
  let lastToastText = "", lastToastAt = 0;
  function toastOnce(text) { const now = performance.now(); if (text === lastToastText && now - lastToastAt < 2500) return; lastToastText = text; lastToastAt = now; toast(esc(text), "", 2400); }
  function toast(html, kind = "", ms = 2600) {
    const box = $("#dp-toasts");
    if (!box) return;
    const el = document.createElement("div");
    el.className = "dp-toast " + kind;
    el.innerHTML = html;
    box.appendChild(el);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 350); }, ms);
  }
  function showRaidLog(log) {
    const lines = log.map((e) => { const took = Object.entries(e.items).map(([id, n]) => `${n} × ${esc(ITEMS[id].name)}`).join(", "); return `<li><b>${esc(e.by)}</b> ${[took ? "took " + took : "", e.booms ? `set off ${e.booms} dynamite` : ""].filter(Boolean).join(" and ")}</li>`; }).join("");
    toast(`<b>While you were away</b><ul class="dp-log">${lines}</ul>Build a <b>ward stone</b> or a <b>vault</b> to slow raiders down.`, "raid", 9000);
  }
  function showLoading(on, text) {
    const el = $("#dp-loading");
    if (!el) return;
    el.hidden = !on;
    if (text) $("#dp-loading-text").textContent = text;
  }
  function setStatus(text) {
    const el = $("#dp-status");
    if (!el) return;
    if (text) { el.textContent = text; el.className = "dp-chip"; return; }
    if (offline) { el.textContent = "Private world"; el.className = "dp-chip warn"; return; }
    if (!online) { el.textContent = "Reconnecting…"; el.className = "dp-chip warn"; return; }
    const n = others.size + 1;
    el.textContent = `${n} ${n === 1 ? "miner" : "miners"} online`;
    el.className = "dp-chip ok";
  }

  // ---------- physics ----------
  function step(dt, frozen) {
    const left = !frozen && (keys.arrowleft || keys.a || touch.l), right = !frozen && (keys.arrowright || keys.d || touch.r);
    const up = !frozen && (keys.arrowup || keys.w || touch.j), down = !frozen && (keys.arrowdown || keys.s || touch.d);
    const jump = !frozen && (keys[" "] || up);
    const speed = 92;
    const target = (right ? speed : 0) - (left ? speed : 0);
    me.vx += (target - me.vx) * Math.min(1, dt * (me.ground ? 18 : 9));
    if (Math.abs(me.vx) < 2 && !target) me.vx = 0;
    if (target) me.face = target > 0 ? 1 : -1;
    const onLadder = climbAt(cx(), cy()) || climbAt(cx(), me.y + me.h - 1);
    if (onLadder && (up || down)) me.vy = up ? -80 : 80;
    else if (onLadder) me.vy = 0;
    else {
      me.vy = Math.min(380, me.vy + 760 * dt);
      if (jump && me.ground) { me.vy = -245; me.ground = false; snd("tick"); }
    }
    // horizontal, with an automatic step up onto one-block ledges
    const boxHits = (x, y) => solidAt(x, y + 1) || solidAt(x + me.w, y + 1) || solidAt(x, y + me.h - 1) || solidAt(x + me.w, y + me.h - 1) || solidAt(x, y + me.h / 2) || solidAt(x + me.w, y + me.h / 2);
    const nx = me.x + me.vx * dt;
    if (me.vx && boxHits(nx, me.y)) {
      const upY = Math.floor((me.y + me.h - 1) / T) * T - me.h;
      if (me.ground && !boxHits(nx, upY) && !boxHits(me.x, upY)) { me.y = upY; me.x = nx; }
      else { me.x = me.vx > 0 ? Math.floor((nx + me.w) / T) * T - me.w - 0.01 : Math.floor(nx / T + 1) * T + 0.01; me.vx = 0; }
    } else me.x = nx;
    // vertical
    let ny = me.y + me.vy * dt;
    me.ground = false;
    const feet = (y) => solidAt(me.x + 1, y) || solidAt(me.x + me.w - 1, y);
    const plat = (y) => !down && (platAt(me.x + 1, y) || platAt(me.x + me.w - 1, y)) && Math.floor((me.y + me.h - 0.5) / T) < Math.floor(y / T);
    if (me.vy >= 0 && (feet(ny + me.h) || plat(ny + me.h))) { ny = Math.floor((ny + me.h) / T) * T - me.h; me.vy = 0; me.ground = true; }
    else if (me.vy < 0 && (solidAt(me.x + 1, ny) || solidAt(me.x + me.w - 1, ny))) { ny = Math.floor(ny / T + 1) * T; me.vy = 0; }
    me.y = ny;
    me.x = Math.max(T, Math.min((W - 1) * T - me.w - 1, me.x));
    if (me.y > (H - 2) * T) travelHomeQuiet();
    // lava sends Glint home
    lavaCool = Math.max(0, lavaCool - dt);
    if (!lavaCool && (lavaAt(me.x + 2, me.y + me.h - 2) || lavaAt(me.x + me.w - 2, me.y + me.h - 2) || lavaAt(cx(), cy()))) {
      lavaCool = 2;
      snd("lifeLost");
      toast("Ouch! Glint touched lava and zipped back home.", "raid", 2600);
      travelHomeQuiet();
    }
    me.anim = mining.x >= 0 && mining.t > 0 ? 2 : !me.ground && !onLadder ? 3 : Math.abs(me.vx) > 10 ? 1 : 0;
    const d = depthM();
    if (d > SV.stats.deepest) SV.stats.deepest = d;
    let L = 0;
    C.LAYERS.forEach((l, i) => { if (d >= l.from) L = i; });
    if (L > 0 && !SV.seen.includes(L)) { SV.seen.push(L); persist(); layerToast(L); }
  }
  const LAYER_TIPS = ["", "Coal, copper and tin glitter in these caves.", "Iron, silver and pyrite. Slate needs a Stone pick.", "Gold, amethyst and gems. Watch out for lava!", "Diamonds, prism shards and starmetal. The richest, hottest rock there is."];
  function layerToast(L) { snd("layer"); toast(`<b>${C.LAYERS[L].name}</b> · ${C.LAYERS[L].from} m down<br>${LAYER_TIPS[L]}`, "layer", 4200); }

  // ---------- camera ----------
  function viewW() { return canvas.width / zoom; }
  function viewH() { return canvas.height / zoom; }
  function camTarget() {
    let x = cx() - viewW() / 2, y = cy() - viewH() * 0.42;
    x = Math.max(0, Math.min(W * T - viewW(), x));
    y = Math.max(0, Math.min(H * T - viewH(), y));
    return [x, y];
  }
  function snapCam() { if (!canvas) return; const [x, y] = camTarget(); cam.x = x; cam.y = y; lightDirty = true; }

  // ---------- lighting ----------
  let lightDirty = true, lightGrid = null, lightRegion = null, lightCanvas = null, lightImg = null, lightAt = 0;
  function computeLight() {
    const M = 10;
    const x0 = Math.max(0, Math.floor(cam.x / T) - M), y0 = Math.max(0, Math.floor(cam.y / T) - M);
    const x1 = Math.min(W, Math.ceil((cam.x + viewW()) / T) + M), y1 = Math.min(H, Math.ceil((cam.y + viewH()) / T) + M);
    const w = x1 - x0, h = y1 - y0;
    if (!lightGrid || lightGrid.length < w * h) lightGrid = new Float32Array(w * h * 2);
    const L = lightGrid; L.fill(0, 0, w * h);
    const queue = [];
    const push = (x, y, v) => { const i = (y - y0) * w + (x - x0); if (v > L[i]) { L[i] = v; queue.push(i); } };
    for (const x of dirtyCols) colTop[x] = topOf(x);
    dirtyCols.clear();
    for (let x = x0; x < x1; x++) { const top = colTop[x]; for (let y = y0; y < Math.min(y1, top + 1); y++) push(x, y, 15); }
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const it = ITEMS[world.tiles[y * W + x]]; if (it.light) push(x, y, it.light + 6); }
    const ptx = Math.floor(cx() / T), pty = Math.floor(cy() / T);
    if (ptx >= x0 && ptx < x1 && pty >= y0 && pty < y1) push(ptx, pty, hasLamp() ? 15 : 12);
    for (const o of others.values()) { const ox = Math.floor(o.x / T), oy = Math.floor(o.y / T); if (ox >= x0 && ox < x1 && oy >= y0 && oy < y1) push(ox, oy, 10); }
    for (let q = 0; q < queue.length; q++) {
      const i = queue[q], v = L[i];
      const x = (i % w) + x0, y = ((i / w) | 0) + y0;
      const it = ITEMS[world.tiles[y * W + x]];
      const nv = v - (it.solid && it.key !== "glass" && it.key !== "rose_glass" ? 4 : 1);
      if (nv <= 0) continue;
      if (x > x0) push(x - 1, y, nv);
      if (x < x1 - 1) push(x + 1, y, nv);
      if (y > y0) push(x, y - 1, nv);
      if (y < y1 - 1) push(x, y + 1, nv);
    }
    lightRegion = { x0, y0, w, h };
    if (!lightCanvas) lightCanvas = document.createElement("canvas");
    if (lightCanvas.width !== w || lightCanvas.height !== h) { lightCanvas.width = w; lightCanvas.height = h; lightImg = null; }
    const g = lightCanvas.getContext("2d");
    if (!lightImg) lightImg = g.createImageData(w, h);
    const D = lightImg.data;
    for (let i = 0; i < w * h; i++) {
      const v = Math.min(1, L[i] / 13);
      D[i * 4] = 6; D[i * 4 + 1] = 3; D[i * 4 + 2] = 16; D[i * 4 + 3] = Math.round(247 * Math.pow(1 - v, 1.25));
    }
    g.putImageData(lightImg, 0, 0);
    lightDirty = false;
  }

  // ---------- drawing ----------
  const PRISM = ["#ff5d7a", "#ff9f43", "#ffd85e", "#3ee0a4", "#3f8cff", "#a970ff"];
  const wallFor = (d) => (d < 8 ? "wall_dirt" : d < 60 ? "wall_stone" : d < 120 ? "wall_slate" : d < 180 ? "wall_basalt" : "wall_void");
  const FONT = "Inter, system-ui, sans-serif";
  function drawSky(t) {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#130d2e"); g.addColorStop(0.55, "#3b2466"); g.addColorStop(1, "#c4608a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!world || cam.y > SURF * T) return;
    for (let i = 0; i < 70; i++) {
      const sx = ((C.hash3(i, 1, 7) * 4000 - cam.x * zoom * 0.05) % canvas.width + canvas.width) % canvas.width;
      const sy = C.hash3(i, 2, 7) * canvas.height * 0.6;
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + i));
      ctx.fillStyle = "#fff";
      ctx.fillRect(Math.round(sx), Math.round(sy), zoom, zoom);
    }
    ctx.globalAlpha = 1;
    const horizon = (SURF * T - cam.y) * zoom;
    for (const [par, col, amp, f, off] of [[0.2, "#2a1a4d", 70, 0.004, 0], [0.4, "#1f1440", 48, 0.007, 50]]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height);
      for (let sx = 0; sx <= canvas.width + 8; sx += 8) {
        const wx = sx / zoom + cam.x * par + off;
        const hgt = amp * (0.6 + 0.4 * Math.sin(wx * f) + 0.25 * Math.sin(wx * f * 2.7 + 1.3)) * zoom / 2;
        ctx.lineTo(sx, horizon - hgt);
      }
      ctx.lineTo(canvas.width, canvas.height);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,220,240,.10)";
    for (let i = 0; i < 6; i++) {
      const w = (60 + C.hash3(i, 3, 9) * 80) * zoom;
      const span = canvas.width + w * 2;
      const x = ((((C.hash3(i, 4, 9) * 3000 + t * 6 - cam.x * 0.3) * zoom) % span) + span) % span - w;
      const y = horizon - (60 + C.hash3(i, 5, 9) * 110) * zoom;
      ctx.beginPath(); ctx.ellipse(x, y, w / 2, 7 * zoom, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + w * 0.15, y - 5 * zoom, w / 3, 6 * zoom, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  function drawTiles(t) {
    const x0 = Math.max(0, Math.floor(cam.x / T)), y0 = Math.max(0, Math.floor(cam.y / T));
    const x1 = Math.min(W, Math.ceil((cam.x + viewW()) / T) + 1), y1 = Math.min(H, Math.ceil((cam.y + viewH()) / T) + 1);
    for (let y = y0; y < y1; y++) {
      const d = y - SURF;
      for (let x = x0; x < x1; x++) {
        const id = world.tiles[y * W + x];
        const it = ITEMS[id];
        const px_ = x * T, py_ = y * T;
        if (!it.solid && d > 0 && y > colTop[x]) ctx.drawImage(S[wallFor(d)], px_, py_);
        if (!id) continue;
        if (it.lava) { drawLava(px_, py_, t, x, y); continue; }
        if (it.key === "prism_block") { for (let i = 0; i < 4; i++) { ctx.fillStyle = PRISM[(i + Math.floor(t * 4 + x * 0.3)) % 6]; ctx.fillRect(px_, py_ + i * 4, T, 4); } ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(px_ + 3, py_ + 3, 3, 3); continue; }
        const spr = S[it.key];
        if (spr) ctx.drawImage(spr, px_, py_);
        else { ctx.fillStyle = "#f0f"; ctx.fillRect(px_, py_, T, T); }
        if (it.solid && y > 0 && y < H - 1 && x > 0 && x < W - 1) {
          if (!ITEMS[world.tiles[(y - 1) * W + x]].solid) { ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(px_, py_, T, 1); }
          if (!ITEMS[world.tiles[(y + 1) * W + x]].solid) { ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.fillRect(px_, py_ + T - 2, T, 2); }
          if (!ITEMS[world.tiles[y * W + x - 1]].solid) { ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(px_, py_, 1, T); }
          if (!ITEMS[world.tiles[y * W + x + 1]].solid) { ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(px_ + T - 1, py_, 1, T); }
        }
        if (it.key === "torch") { ctx.fillStyle = `rgba(255,240,170,${0.35 + Math.sin(t * 13 + x * 3) * 0.25})`; ctx.fillRect(px_ + 5, py_ + 2, 4, 3); }
        else if (it.key === "campfire") { ctx.fillStyle = `rgba(255,240,170,${0.35 + Math.sin(t * 11 + x) * 0.25})`; ctx.fillRect(px_ + 6, py_ + 6 + Math.sin(t * 9) * 1, 4, 3); }
        else if (it.key === "neon") { ctx.fillStyle = `rgba(255,106,213,${0.12 + Math.sin(t * 3 + x) * 0.08})`; ctx.fillRect(px_, py_, T, T); }
        else if (it.light && (it.cat === "tile" || it.cat === "loot") && Math.sin(t * 2 + x * 1.7 + y) > 0.93) { ctx.fillStyle = "#fff"; ctx.fillRect(px_ + 4 + (x * 7) % 8, py_ + 3 + (y * 5) % 9, 1, 1); }
      }
    }
  }
  function drawLava(px_, py_, t, x, y) {
    ctx.drawImage(S.lava, px_, py_);
    ctx.fillStyle = `rgba(255,220,90,${0.25 + 0.15 * Math.sin(t * 2 + x * 0.7 + y)})`;
    ctx.fillRect(px_ + ((t * 6 + x * 5) % 12), py_ + 4 + ((x * 3) % 8), 4, 1);
    if (!ITEMS[tileAt(x, y - 1)].lava) {
      ctx.fillStyle = "#ffcf5a"; ctx.fillRect(px_, py_, T, 2);
      if (Math.random() < 0.004) parts.push({ x: px_ + Math.random() * T, y: py_, vx: (Math.random() - 0.5) * 20, vy: -60 - Math.random() * 50, life: 0, max: 0.8, c: "#ffb02e", glow: true });
    }
  }
  function drawTown(t) {
    const gy = SURF * T;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const lx of [TOWN_X0 + 2, TOWN_X1 - 3]) {
      ctx.fillStyle = "#3a3550"; ctx.fillRect(lx * T + 7, gy - 40, 2, 40); ctx.fillRect(lx * T + 4, gy - 44, 8, 3);
      ctx.fillStyle = `rgba(255,232,140,${0.85 + Math.sin(t * 5 + lx) * 0.1})`; ctx.fillRect(lx * T + 5, gy - 41, 6, 5);
    }
    // market stall
    const mx = MARKET_X0 * T, mw = (MARKET_X1 - MARKET_X0) * T;
    ctx.fillStyle = "#5a3517"; ctx.fillRect(mx + 4, gy - 58, 4, 58); ctx.fillRect(mx + mw - 8, gy - 58, 4, 58);
    ctx.fillStyle = "#3a2470"; ctx.fillRect(mx - 6, gy - 74, mw + 12, 5);
    for (let i = 0; i <= mw / 12; i++) { ctx.fillStyle = i % 2 ? "#ffd85e" : "#8b4dff"; ctx.fillRect(mx - 6 + i * 12, gy - 70, 12, 14); ctx.beginPath(); ctx.arc(mx + i * 12, gy - 56, 6, 0, Math.PI); ctx.fill(); }
    ctx.fillStyle = "#8e5628"; ctx.fillRect(mx + 2, gy - 22, mw - 4, 22);
    ctx.fillStyle = "#b9773e"; ctx.fillRect(mx + 2, gy - 22, mw - 4, 4);
    ["gold", "diamond", "ruby", "emerald", "sapphire", "amethyst", "crown"].forEach((k, i) => ctx.drawImage(S[k], mx + 12 + i * 26, gy - 36 + Math.sin(t * 2 + i) * 1, 14, 14));
    ctx.fillStyle = "#24163f"; ctx.fillRect(mx + mw / 2 - 34, gy - 52, 68, 14);
    ctx.fillStyle = "#ffd85e"; ctx.font = `bold 9px ${FONT}`; ctx.fillText("MARKET", mx + mw / 2, gy - 44.5);
    // notice board: top bases
    const bx = (TOWN_X0 + 4) * T;
    ctx.fillStyle = "#5a3517"; ctx.fillRect(bx + 6, gy - 20, 3, 20); ctx.fillRect(bx + 71, gy - 20, 3, 20);
    ctx.fillStyle = "#8e5628"; ctx.fillRect(bx, gy - 72, 80, 54);
    ctx.fillStyle = "#e8dcc0"; ctx.fillRect(bx + 4, gy - 68, 72, 46);
    ctx.fillStyle = "#3a2470"; ctx.font = `bold 7px ${FONT}`; ctx.fillText("TOP BASES", bx + 40, gy - 62);
    ctx.font = `6px ${FONT}`;
    const rows = board.length ? board.slice(0, 5) : [{ name: "Build to get on the board!", v: 0 }];
    rows.forEach((b, i) => { ctx.fillStyle = "#2a2033"; ctx.textAlign = "left"; ctx.fillText(board.length ? `${i + 1}. ${b.name.slice(0, 11)}` : b.name, bx + 7, gy - 53 + i * 6.5); ctx.textAlign = "right"; if (b.v) ctx.fillText(fmt(b.v), bx + 73, gy - 53 + i * 6.5); });
    ctx.textAlign = "center";
    // mine shaft head frame
    const sx = SHAFT_X * T;
    ctx.fillStyle = "#5a3517"; ctx.fillRect(sx - 14, gy - 46, 4, 46); ctx.fillRect(sx + 26, gy - 46, 4, 46); ctx.fillRect(sx - 16, gy - 50, 48, 5);
    ctx.fillStyle = "#3a3550"; ctx.fillRect(sx + 7, gy - 45, 1, 26);
    ctx.fillStyle = "#24163f"; ctx.fillRect(sx - 6, gy - 66, 28, 13); ctx.fillStyle = "#7ff6ff"; ctx.font = `bold 8px ${FONT}`; ctx.fillText("MINE", sx + 8, gy - 59);
    // welcome sign
    const wx = (TOWN_X0 + 1) * T;
    ctx.fillStyle = "#5a3517"; ctx.fillRect(wx + 14, gy - 18, 3, 18);
    ctx.fillStyle = "#b9773e"; ctx.fillRect(wx - 8, gy - 38, 48, 20); ctx.fillStyle = "#8e5628"; ctx.fillRect(wx - 8, gy - 20, 48, 2);
    ctx.fillStyle = "#2a2033"; ctx.font = `bold 7px ${FONT}`; ctx.fillText("THE DEEP", wx + 16, gy - 31); ctx.font = `5px ${FONT}`; ctx.fillText("dig · sell · build", wx + 16, gy - 24);
  }
  function drawPlots() {
    const gy = SURF * T;
    ctx.textBaseline = "middle";
    for (let k = 0; k < PLOTS.length; k++) {
      const x0 = PLOTS[k].x0 * T;
      if (x0 + PLOT_W * T < cam.x - 40 || x0 > cam.x + viewW() + 40) continue;
      const meta = plots[k] || {};
      const mine = k === myPlot;
      for (const bx of [x0, x0 + PLOT_W * T]) {
        if (ITEMS[tileAt(Math.floor(bx / T), SURF - 1)].solid) continue;
        ctx.fillStyle = "#5a3517"; ctx.fillRect(bx - 1, gy - 14, 3, 14);
        ctx.fillStyle = mine ? "#ffd85e" : "#8e5628"; ctx.fillRect(bx - 2, gy - 16, 5, 3);
      }
      const lx = x0 + PLOT_W * T / 2, ly = (SURF - 7) * T;
      if (!meta.name) {
        ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.font = `6px ${FONT}`; ctx.textAlign = "center"; ctx.fillText("Free plot", lx, gy - 8);
        continue;
      }
      const label = mine ? "★ Your base" : `${meta.name}'s base`;
      ctx.font = `bold 7px ${FONT}`; ctx.textAlign = "center";
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = mine ? "rgba(255,216,94,.92)" : meta.on ? "rgba(62,224,164,.85)" : "rgba(40,30,70,.75)";
      roundRect(lx - tw / 2, ly - 6, tw, 12, 4); ctx.fill();
      ctx.fillStyle = mine ? "#2a2033" : "#fff"; ctx.fillText(label, lx, ly + 0.5);
    }
  }
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawGlint(look, x, y, face, anim, t, name, isMe, chat, chatAt, heldId) {
    let fig = null;
    try { fig = window.Mascot && Mascot.figure ? Mascot.figure(look) : null; } catch (_) {}
    const bob = anim === 1 ? Math.abs(Math.sin(t * 13)) * 1.5 : anim === 0 ? Math.sin(t * 2.4) * 0.6 : 0;
    const size = 24;
    if (fig) {
      const n = fig.frames.length;
      const fi = (face > 0 ? Math.round(n * 0.22) : Math.round(n * 0.78)) % n;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(fig.frames[fi].canvas, x - size / 2, y + 7 - size * 0.86 - bob, size, size);
      ctx.imageSmoothingEnabled = false;
      if (anim === 3) { ctx.fillStyle = "#ffd85e"; ctx.fillRect(x - 1, y + 8, 2, 2 + Math.random() * 2); }
    } else { ctx.fillStyle = "#5b7cff"; ctx.fillRect(x - 5, y - 7 - bob, 10, 14); }
    const hit = heldId && ITEMS[heldId];
    if (anim === 2) {
      const pk = isMe ? bestPick() : hit && hit.pick != null ? hit : BY.pick_wood;
      const sw = Math.sin(t * 22) * 0.9;
      ctx.save(); ctx.translate(x + face * 6, y - 1); ctx.scale(face, 1); ctx.rotate(-0.5 + sw); ctx.drawImage(S[pk.key], -2, -11, 11, 11); ctx.restore();
    } else if (hit && S[hit.key]) {
      ctx.drawImage(S[hit.key], x + face * 7 - 4, y - 1, 8, 8);
    }
    if (name) {
      ctx.font = `bold 6px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const tw = ctx.measureText(name).width + 6;
      ctx.fillStyle = isMe ? "rgba(255,216,94,.85)" : "rgba(20,14,40,.72)";
      roundRect(x - tw / 2, y - 24, tw, 8, 3); ctx.fill();
      ctx.fillStyle = isMe ? "#2a2033" : "#fff"; ctx.fillText(name, x, y - 19.6);
    }
    if (chat && performance.now() - chatAt < 3800) {
      ctx.font = `bold 7px ${FONT}`;
      const tw = ctx.measureText(chat).width + 10;
      const by = y - (name ? 35 : 27);
      ctx.fillStyle = "#fff"; roundRect(x - tw / 2, by - 6, tw, 12, 5); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 3, by + 5.5); ctx.lineTo(x + 3, by + 5.5); ctx.lineTo(x, by + 9); ctx.fill();
      ctx.fillStyle = "#2a2033"; ctx.fillText(chat, x, by + 0.5);
    }
  }
  function drawTarget() {
    if (!hover || !world || panelBlocksPlay()) return;
    const [x, y] = hover;
    if (!inReach(x, y)) { ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 1; ctx.strokeRect(x * T + 0.5, y * T + 0.5, T - 1, T - 1); return; }
    const it = itemAt(x, y), h = held();
    const empty = !it.id || it.lava;
    if (!removeMode && h && h.throwable) {
      ctx.strokeStyle = "rgba(255,93,122,.8)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x * T + 8, y * T + 8, 2.3 * T, 0, Math.PI * 2); ctx.stroke();
    } else if (!removeMode && h && h.place && empty) {
      const ok = world.placeInfo(who(), x, y, h.id).ok;
      ctx.globalAlpha = ok ? 0.6 : 0.22;
      if (S[h.key]) ctx.drawImage(S[h.key], x * T, y * T);
      ctx.globalAlpha = 1;
    } else if (empty) return;
    ctx.strokeStyle = removeMode ? "rgba(255,93,122,.9)" : "rgba(255,255,255,.8)"; ctx.lineWidth = 1;
    ctx.strokeRect(x * T + 0.5, y * T + 0.5, T - 1, T - 1);
    if (mining.x === x && mining.y === y && mining.need > 0 && mining.t > 0) {
      const f = Math.min(1, mining.t / mining.need);
      ctx.drawImage(S["crack" + (f < 0.34 ? 1 : f < 0.67 ? 2 : 3)], x * T, y * T);
      ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(x * T + 1, y * T - 4, T - 2, 2);
      ctx.fillStyle = "#ffd85e"; ctx.fillRect(x * T + 1, y * T - 4, (T - 2) * f, 2);
    }
  }
  function draw(t, dt) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    drawSky(t);
    const sx = shake > 0 ? (Math.random() - 0.5) * 6 * shake : 0, sy = shake > 0 ? (Math.random() - 0.5) * 6 * shake : 0;
    const ox = Math.round((cam.x + sx) * zoom) / zoom, oy = Math.round((cam.y + sy) * zoom) / zoom;
    ctx.setTransform(zoom, 0, 0, zoom, -ox * zoom, -oy * zoom);
    ctx.imageSmoothingEnabled = false;
    drawTiles(t);
    drawPlots();
    if (cam.y < SURF * T + 40 && cam.x + viewW() > TOWN_X0 * T - 60 && cam.x < TOWN_X1 * T + 60) drawTown(t);
    for (const f of fuses) {
      ctx.drawImage(S.dynamite, f.x * T, f.y * T);
      if (Math.random() < 0.6) parts.push({ x: f.x * T + 10, y: f.y * T + 2, vx: (Math.random() - 0.5) * 40, vy: -40 - Math.random() * 30, life: 0, max: 0.3, c: Math.random() < 0.5 ? "#fff3a1" : "#ff9f43", glow: true });
    }
    for (const o of others.values()) {
      if (o.fresh && o.tx) { o.x = o.tx; o.y = o.ty; o.fresh = false; }
      o.x += (o.tx - o.x) * Math.min(1, dt * 12); o.y += (o.ty - o.y) * Math.min(1, dt * 12);
      if (!o.tx) continue;
      drawGlint(o.look, o.x, o.y, o.f, o.a, t, o.name, false, o.chat, o.chatAt, o.h);
    }
    const h = held();
    drawGlint(myLook(), cx(), cy(), me.face, me.anim, t, myName() || "You", true, me.chat, me.chatAt, h ? h.id : 0);
    drawTarget();
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; }
      p.vy += (p.g != null ? p.g * 400 : 420) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = Math.min(1, (p.max - p.life) * 4);
      ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.glow ? 1.5 : 2, p.glow ? 1.5 : 2);
    }
    ctx.globalAlpha = 1;
    const now = performance.now();
    if (lightDirty || now - lightAt > 150) { computeLight(); lightAt = now; }
    if (lightRegion) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(lightCanvas, (lightRegion.x0 - 0.5) * T, (lightRegion.y0 - 0.5) * T, lightRegion.w * T, lightRegion.h * T);
      ctx.imageSmoothingEnabled = false;
    }
    ctx.globalCompositeOperation = "lighter";
    for (let i = flashes.length - 1; i >= 0; i--) {
      const fl = flashes[i]; fl.life += dt; if (fl.life > 0.5) { flashes.splice(i, 1); continue; }
      const a = Math.max(0, 0.7 - fl.life * 1.6), g = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, 60);
      g.addColorStop(0, `rgba(255,200,120,${a})`); g.addColorStop(1, "rgba(255,120,60,0)"); ctx.fillStyle = g; ctx.fillRect(fl.x - 60, fl.y - 60, 120, 120);
    }
    ctx.globalAlpha = 0.35;
    for (const p of parts) if (p.glow) { ctx.fillStyle = p.c; ctx.fillRect(p.x - 1.5, p.y - 1.5, 4, 4); }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i]; f.life += dt; if (f.life > 1.4) { floaters.splice(i, 1); continue; }
      const yy = f.y - f.life * 22;
      ctx.globalAlpha = Math.min(1, (1.4 - f.life) * 2.5);
      ctx.font = `bold 7px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const tw = ctx.measureText(f.text).width;
      if (f.id != null && S[ITEMS[f.id].key]) ctx.drawImage(S[ITEMS[f.id].key], f.x - tw / 2 - 11, yy - 5, 10, 10);
      ctx.fillStyle = "rgba(0,0,0,.65)"; ctx.fillText(f.text, f.x + 0.6, yy + 0.6);
      ctx.fillStyle = f.c; ctx.fillText(f.text, f.x, yy);
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (flash > 0) { ctx.fillStyle = `rgba(200,250,255,${flash * 0.6})`; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  }

  // ---------- frame ----------
  let hudAt = 0;
  function frame(nowMs) {
    if (!canvas || !canvas.isConnected || !$("#screen-hideout").hasAttribute("data-active")) { raf = 0; closeChest(); document.body.classList.remove("deep-on"); return; }
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (nowMs - (last || nowMs)) / 1000);
    last = nowMs;
    fit();
    if (!world || !joined) { ctx.setTransform(1, 0, 0, 1, 0, 0); drawSky(nowMs / 1000); return; }
    step(dt, panelBlocksPlay());
    const [tx, ty] = camTarget();
    cam.x += (tx - cam.x) * Math.min(1, dt * 8); cam.y += (ty - cam.y) * Math.min(1, dt * 8);
    const ptx = Math.floor(cx() / T), pty = Math.floor(cy() / T);
    if (ptx !== me.lastTx || pty !== me.lastTy) { me.lastTx = ptx; me.lastTy = pty; lightDirty = true; }
    const removeKey = !!keys.x;
    if (!panelBlocksPlay() && (pointerDown || removeKey)) {
      if (hover && (pointerDown || (pointerKind !== "touch" && inReach(hover[0], hover[1])))) actOn(hover[0], hover[1], dt, pointerDown === 2 || removeKey || removeMode);
      else if (removeKey) { const f = frontTile(); actOn(f[0], f[1], dt, true); }
    } else if (autoFinish && mining.x === autoFinish.x && mining.y === autoFinish.y) tryDig(autoFinish.x, autoFinish.y, dt);
    else if (mining.x >= 0) { autoFinish = null; mining.t = Math.max(0, mining.t - dt * 2); if (!mining.t) mining.x = -1; }
    if (!pointerDown) { lastPlace = ""; thrown = false; opened = false; }
    for (let i = fuses.length - 1; i >= 0; i--) { const f = fuses[i]; const before = f.t; f.t += dt; if (f.t > 1.3) { boom(f); fuses.splice(i, 1); } else if (Math.floor(f.t * 5) !== Math.floor(before * 5)) snd("tick", true); }
    travelCool = Math.max(0, travelCool - dt);
    shake = Math.max(0, shake - dt);
    flash = Math.max(0, flash - dt * 1.8);
    draw(nowMs / 1000, dt);
    if (nowMs - posAt > 90 && net) { posAt = nowMs; const h = held(); net.volatile("pos", { x: cx(), y: cy(), f: me.face, a: me.anim, h: h ? h.id : 0 }); }
    if (nowMs - hudAt > 150) { hudAt = nowMs; renderHud(); }
    if (invDirty) { invDirty = false; renderHotbar(); if (panel === "inv") renderInv(); if (panel === "market") renderMarket(); }
  }
  // The block the remove key digs when the mouse isn't over the world:
  // in front of Glint, or above / below while holding up / down.
  function frontTile() {
    const vert = keys.w || keys.arrowup ? -1 : keys.s || keys.arrowdown ? 1 : 0;
    if (vert) return [Math.floor(cx() / T), Math.floor((vert < 0 ? me.y - 2 : me.y + me.h + 2) / T)];
    const tx = Math.floor((cx() + me.face * 12) / T);
    const head = Math.floor((me.y + 2) / T), foot = Math.floor((me.y + me.h - 2) / T);
    return [tx, itemAt(tx, foot).id ? foot : head];
  }
  function actOn(x, y, dt, forceRemove) {
    if (!inReach(x, y)) { mining.x = -1; return; }
    const it = itemAt(x, y), h = held();
    if (!forceRemove && h && h.throwable) { if (pointerDown && !thrown) { thrown = true; throwDynamite(x, y); } return; }
    if (!forceRemove && (!it.id || it.lava)) { if (h && h.place && pointerDown) tryPlace(x, y); mining.x = -1; return; }
    if (!forceRemove && (it.chest || it.key === "jukebox")) { if (pointerDown && !opened) { opened = true; interactAt(x, y); } return; }
    if (!it.id || it.lava) return;
    tryDig(x, y, dt);
  }

  // ---------- canvas sizing ----------
  let lastCss = "";
  function fit() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(3, window.devicePixelRatio || 1);
    const key = `${r.width}x${r.height}@${dpr}`;
    if (key === lastCss || !r.width) return;
    lastCss = key;
    canvas.width = Math.max(64, Math.round(r.width * dpr));
    canvas.height = Math.max(64, Math.round(r.height * dpr));
    zoom = Math.max(1, Math.round(canvas.height / (T * 16)));
    const minTiles = canvas.width < canvas.height ? 11 : 15; // phones in portrait see a bit less, but bigger
    if (canvas.width / zoom < T * minTiles) zoom = Math.max(1, Math.floor(canvas.width / (T * minTiles)));
    lightDirty = true;
    snapCam();
  }

  // ---------- HUD + panels (HTML) ----------
  let panel = "";
  const panelBlocksPlay = () => panel === "market" || panel === "help";
  function renderHud() {
    if (!world) return;
    const d = depthM();
    const tx = Math.floor(cx() / T);
    $("#dp-depth").innerHTML = d > 0 ? `<b>${d} m</b> <span>${C.layerOf(d).name}</span>` : tx >= TOWN_X0 && tx < TOWN_X1 ? "<b>Town</b>" : myPlot >= 0 && C.plotOf(tx, SURF - 1) === myPlot ? "<b>Your base</b>" : C.plotOf(tx, SURF - 1) >= 0 && plots[C.plotOf(tx, SURF - 1)] && plots[C.plotOf(tx, SURF - 1)].name ? `<b>${esc(plots[C.plotOf(tx, SURF - 1)].name)}'s base</b>` : "<b>Surface</b>";
    $("#dp-coins").textContent = fmt(SV.coins);
    const p = bestPick();
    const pk = $("#dp-pick");
    if (pk.dataset.k !== p.key) { pk.dataset.k = p.key; pk.innerHTML = `${spriteImg(p.key)}<span>${esc(p.name)}</span>`; }
    $("#dp-prompt").hidden = !nearMarket() || panel === "market";
    for (const id of ["#dp-home", "#dp-town"]) { const b = $(id); if (travelCool > 0) b.dataset.cool = Math.ceil(travelCool); else delete b.dataset.cool; }
  }
  const imgCache = {};
  function spriteImg(key, cls = "") { if (!S[key]) return ""; if (!imgCache[key]) imgCache[key] = S[key].toDataURL(); return `<img class="dp-ico ${cls}" src="${imgCache[key]}" alt="">`; }
  function slotHTML(s, i, extra = "", tag = "") {
    if (!s) return `<button class="dp-slot empty${extra}" data-i="${i}" aria-label="Empty slot">${tag}</button>`;
    const it = ITEMS[s[0]];
    return `<button class="dp-slot${extra}" data-i="${i}" title="${esc(it.name)}" aria-label="${esc(it.name)}${s[1] > 1 ? ", " + s[1] : ""}">${spriteImg(it.key)}${s[1] > 1 ? `<b>${s[1] > 999 ? "999+" : s[1]}</b>` : ""}${tag}</button>`;
  }
  function renderHotbar() {
    $("#dp-hotbar").innerHTML = SV.inv.slice(0, HOTBAR).map((s, i) => slotHTML(s, i, i === SV.sel ? " sel" : "", `<i>${(i + 1) % 10}</i>`)).join("");
    const h = held();
    $("#dp-held").textContent = h ? h.name + (h.place ? " · click empty space to place it" : h.throwable ? " · click to throw" : h.pick != null ? " · click blocks to dig" : "") : "Empty hand · click blocks to dig";
  }
  let pickedSlot = -1;
  function renderInv() {
    const el = $("#dp-inv-body");
    const grid = (from, to) => SV.inv.slice(from, to).map((s, j) => slotHTML(s, from + j, (from + j === pickedSlot ? " picked" : "") + (from + j === SV.sel ? " sel" : ""))).join("");
    let chest = "";
    if (chestOpen) {
      const owner = chestOpen.mine ? (chestOpen.vault ? "Your vault" : "Your chest") : chestOpen.owner ? `${esc(chestOpen.owner)}'s ${chestOpen.vault ? "vault" : "chest"}` : "Chest";
      chest = `<div class="dp-chest"><h4>${owner}${!chestOpen.mine && chestOpen.owner ? ' <span class="dp-raid">raiding!</span>' : ""}</h4><div class="dp-grid">${chestOpen.slots.map((s, i) => (s ? `<button class="dp-slot" data-c="${i}" title="${esc(ITEMS[s[0]].name)}">${spriteImg(ITEMS[s[0]].key)}${s[1] > 1 ? `<b>${s[1]}</b>` : ""}</button>` : `<button class="dp-slot empty" data-c="${i}" aria-label="Empty"></button>`)).join("")}</div><p class="muted small">Tap an item to move it between your bag and the ${chestOpen.vault ? "vault" : "chest"}.</p></div>`;
    }
    el.innerHTML = `${chest}<h4>Hotbar <small>keys 1–0</small></h4><div class="dp-grid">${grid(0, HOTBAR)}</div><h4>Bag</h4><div class="dp-grid">${grid(HOTBAR, INV_SLOTS)}</div><div id="dp-inv-info" class="dp-info">${chestOpen ? "" : pickedSlot >= 0 ? "Now tap where it should go." : "Tap an item, then tap another slot to swap. Put things on the hotbar to hold them."}</div>`;
  }
  function itemInfo(it) {
    const bits = [];
    if (it.pick != null) bits.push(`${it.pick ? "Also digs" : "Digs"} ${pickDigs(it.pick)}. Speed ×${it.speed}.`);
    if (it.throwable) bits.push("Blasts a small crater. Great for raids; a ward stone stops it.");
    if (it.ward) bits.push("Raiders dig 2× slower in your plot, and dynamite does nothing there. One per plot.");
    if (it.vault) bits.push("Only you can open or break it.");
    if (it.chest && !it.vault) bits.push("Stores 15 stacks. Raiders can open it!");
    if (it.light) bits.push("Gives off light.");
    if (it.cat === "loot") bits.push("Treasure. Sell it, or place it in your base to show off.");
    if (it.climb) bits.push("Climb with ↑ and ↓.");
    if (it.platform) bits.push("Stand on it; hold ↓ to drop through.");
    const price = prices[it.id] || it.sell;
    if (price) bits.push(`Sells for ${fmt(price)} coins.`);
    return bits.join(" ");
  }
  const TIER_NAMES = ["dirt, stone, coal, copper, tin", "slate, iron, quartz, pyrite", "basalt, silver, gold, amethyst", "voidrock, sapphire, ruby", "emerald, diamond", "prism, starmetal", "everything, and fast"];
  function pickDigs(tier) { return TIER_NAMES[Math.min(6, tier)].replace(/, (?=[^,]*$)/, " and "); }

  let mTab = "sell";
  let refInfo = null;
  function inviteLink() { return `${location.origin}/online/?ref=${encodeURIComponent((refInfo && refInfo.code) || SV.refCode)}`; }
  function renderMarket() {
    const el = $("#dp-market-body");
    const coinsLine = `<div class="dp-coins-big"><span class="dp-coin"></span>${fmt(SV.coins)} coins</div>`;
    let body = "";
    if (mTab === "sell") {
      const have = {};
      for (const s of SV.inv) if (s) have[s[0]] = (have[s[0]] || 0) + s[1];
      const rows = Object.entries(have).map(([id, n]) => [ITEMS[id], n]).filter(([it]) => it.sell > 0).sort((a, b) => (prices[b[0].id] || b[0].sell) * b[1] - (prices[a[0].id] || a[0].sell) * a[1]);
      const oreTotal = rows.filter(([it]) => it.cat === "ore").reduce((s, [it, n]) => s + (prices[it.id] || it.sell) * n, 0);
      body = rows.length ? `${oreTotal ? `<button class="primary small dp-sellall" data-sellall="ore">Sell all ores · ≈ ${fmt(oreTotal)}</button>` : ""}<p class="muted small">Prices drift over time and drop a little when lots of one thing is sold. Check back for a better deal.</p><div class="dp-rows">${rows.map(([it, n]) => {
        const p = prices[it.id] || it.sell;
        const live = it.cat === "ore" || it.cat === "loot" || it.cat === "nature";
        const trend = live ? (p > it.sell * 1.04 ? '<span class="up">▲</span>' : p < it.sell * 0.96 ? '<span class="down">▼</span>' : '<span class="flat">•</span>') : "";
        return `<div class="dp-row">${spriteImg(it.key)}<div class="dp-row-name"><b>${esc(it.name)}</b><small>× ${fmt(n)} · ${fmt(p)} each ${trend}</small></div><button class="secondary small" data-sell="${it.id}" data-n="1">Sell 1</button>${n > 1 ? `<button class="secondary small" data-sell="${it.id}" data-n="${n}">All · ${fmt(p * n)}</button>` : ""}</div>`;
      }).join("")}</div>` : `<p class="muted">Nothing to sell yet. Dig down for ores and buried chests!</p>`;
    } else if (mTab === "invite") {
      const r = refInfo;
      body = !r ? `<p class="muted">Invites work when you're connected to the shared world. Try again in a moment.</p>` :
        `<div class="dp-invite"><p><b>Bring a friend into the Deep.</b> When they open your link they start with <b>${fmt(r.friend)}</b> bonus coins, and once they've dug ${r.digs} blocks you get <b>${fmt(r.inviter)}</b> coins.</p>
        <div class="dp-invite-link"><input id="dp-ref-link" readonly value="${esc(inviteLink())}"><button class="primary small" data-ref="copy">Copy</button>${navigator.share ? '<button class="secondary small" data-ref="share">Share</button>' : ""}</div>
        <div class="dp-invite-stats"><div><b>${fmt(r.joined)}</b><small>friends joined</small></div><div><b>${fmt(r.done)}</b><small>started digging</small></div><div><b>${fmt(r.done * r.inviter)}</b><small>coins earned</small></div></div>
        <p class="muted small">Only brand-new players count, and you can earn from up to 25 friends a day. Coins arrive even if you're offline when they join.</p></div>`;
    } else if (mTab === "gems") {
      const w = window.Profile ? Profile.wallet() : [0, 0, 0, 0, 0, 0];
      const names = ["Quartz", "Pyrite", "Amethyst", "Sapphire", "Emerald", "Prism"];
      body = `<p class="muted small">Every rare trivia answer earns a gem. Cash them in here for coins.</p><div class="dp-rows">${w.map((n, i) => `<div class="dp-row"><span class="dp-gem">${window.FX ? FX.gemSVG(i, "mini") : ""}</span><div class="dp-row-name"><b>${names[i]} gems</b><small>${fmt(n)} owned · ${C.GEM_RATE[i]} coins each</small></div><button class="secondary small" data-gem="${i}" data-n="${n}" ${n ? "" : "disabled"}>Cash in · ${fmt(n * C.GEM_RATE[i])}</button></div>`).join("")}</div>`;
    } else {
      const list = C.MARKET_BUY.filter((it) => (mTab === "tools" ? it.cat === "tool" : mTab === "blocks" ? it.cat === "block" : it.cat === "decor"));
      const best = bestPick();
      body = `<div class="dp-rows">${list.map((it) => {
        const owned = it.pick != null && best.pick >= it.pick;
        const can = SV.coins >= it.buy;
        const info = itemInfo(it).replace(/ ?Sells for.*$/, "");
        const btns = owned ? '<span class="dp-owned">Owned</span>' : `<button class="${can ? "primary" : "secondary"} small" data-buy="${it.id}" data-n="1" ${can ? "" : "disabled"}><span class="dp-coin sm"></span>${fmt(it.buy)}</button>${it.pick == null ? `<button class="secondary small" data-buy="${it.id}" data-n="10" ${SV.coins >= it.buy * 10 ? "" : "disabled"}>×10</button>` : ""}`;
        return `<div class="dp-row">${spriteImg(it.key)}<div class="dp-row-name"><b>${esc(it.name)}</b>${info ? `<small>${esc(info)}</small>` : ""}</div>${btns}</div>`;
      }).join("")}</div>`;
    }
    el.innerHTML = coinsLine + body;
    document.querySelectorAll(".dp-tab").forEach((b) => b.classList.toggle("on", b.dataset.tab === mTab));
  }
  function renderWorldPanel() {
    const rows = board.length ? board.map((b, i) => `<li><span>${i + 1}. ${esc(b.name)}${b.k === myPlot ? " (you)" : ""}</span><b>${fmt(b.v)}</b></li>`).join("") : "<li>No bases yet. Build something!</li>";
    const people = [`<li>${esc(myName() || "You")} (you)</li>`, ...[...others.values()].map((o) => `<li>${esc(o.name)}</li>`)].join("");
    $("#dp-world-body").innerHTML = `<h4>Top bases <small>value of everything built and stored</small></h4><ol class="dp-board">${rows}</ol><h4>In the Deep now</h4><ul class="dp-people">${people}</ul><h4>Your stats</h4><p class="small">Blocks dug <b>${fmt(SV.stats.dug)}</b> · Chests found <b>${fmt(SV.stats.chests)}</b> · Deepest <b>${fmt(SV.stats.deepest)} m</b> · Earned selling <b>${fmt(SV.stats.sold)}</b></p>`;
  }
  function renderChat() { $("#dp-chat-body").innerHTML = C.QUICK_CHAT.map((t, k) => `<button class="secondary small" data-chat="${k}">${esc(t)}</button>`).join(""); }
  function openPanel(name) {
    if (panel === name) { closePanel(); return; }
    if (name === "market" && !nearMarket()) { toast("The market is in town. Press <b>T</b> or tap <b>Town</b> to go there.", "", 3200); return; }
    if (name !== "inv") { closeChest(); pickedSlot = -1; }
    panel = name;
    document.querySelectorAll(".dp-panel").forEach((p) => { p.hidden = p.id !== "dp-" + name; });
    if (name === "inv") renderInv();
    if (name === "market") renderMarket();
    if (name === "world") renderWorldPanel();
    if (name === "chat") renderChat();
    mining.x = -1; pointerDown = 0;
  }
  function closePanel() {
    if (panel === "help" && !SV.tut) { SV.tut = true; persist(); }
    panel = "";
    document.querySelectorAll(".dp-panel").forEach((p) => { p.hidden = true; });
    closeChest(); pickedSlot = -1;
    if (canvas && canvas.focus) canvas.focus({ preventScroll: true });
  }
  function renderAll() { renderHotbar(); renderHud(); setStatus(); }

  function sell(id, n) {
    if (!takeItem(id, n)) return;
    net.emit("sell", { id, n }, (r) => {
      if (!r || !r.ok) { addItem(id, n); if (r && r.err) toastOnce(r.err); return; }
      SV.coins += r.coins; SV.stats.sold += r.coins;
      prices[id] = r.price;
      snd("correct", 2);
      toast(`Sold ${n} × ${esc(ITEMS[id].name)} for <b>${fmt(r.coins)}</b> coins`, "loot", 2200);
      persist(); renderMarket();
    });
  }
  function buy(id, n) {
    const it = ITEMS[id];
    if (SV.coins < it.buy * n) { toastOnce("Not enough coins."); return; }
    const left = addItem(id, n);
    if (left === n) { toastOnce("Your bag is full."); return; }
    SV.coins -= it.buy * (n - left);
    snd("pop");
    if (it.pick != null) { toast(`New pick! The ${esc(it.name)} digs ${esc(pickDigs(it.pick))}.`, "loot", 3600); snd("win"); }
    persist(); renderMarket();
  }

  // ---------- input ----------
  function pointerTile(e) {
    const r = canvas.getBoundingClientRect();
    const wx = cam.x + ((e.clientX - r.left) / r.width) * viewW();
    const wy = cam.y + ((e.clientY - r.top) / r.height) * viewH();
    return [Math.floor(wx / T), Math.floor(wy / T)];
  }
  function bind() {
    if (bound) return;
    bound = true;
    canvas = $("#ho-canvas");
    ctx = canvas.getContext("2d");
    canvas.tabIndex = 0;
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (panel === "help" || panel === "market") closePanel();
      pointerKind = e.pointerType;
      if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      hover = pointerTile(e);
      pointerDown = e.button === 2 ? 2 : 1;
      thrown = false; opened = false; lastPlace = ""; autoFinish = null;
      if (world && joined && !panelBlocksPlay()) actOn(hover[0], hover[1], 0, pointerDown === 2 || removeMode);
    });
    canvas.addEventListener("pointermove", (e) => { hover = pointerTile(e); });
    canvas.addEventListener("pointerleave", () => { if (!pointerDown) hover = null; });
    const up = () => {
      if (!pointerDown) return;
      // a quick click or tap still finishes a soft block
      if (mining.x >= 0 && mining.need > 0 && mining.need - mining.t <= 0.7) autoFinish = { x: mining.x, y: mining.y };
      pointerDown = 0;
      if (pointerKind === "touch") hover = null;
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    canvas.addEventListener("wheel", (e) => { e.preventDefault(); SV.sel = (SV.sel + (e.deltaY > 0 ? 1 : -1) + HOTBAR) % HOTBAR; invChanged(); }, { passive: false });
    const active = () => $("#screen-hideout").hasAttribute("data-active");
    window.addEventListener("keydown", (e) => {
      if (!active() || /input|textarea|select/i.test((e.target && e.target.tagName) || "")) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "a", "d", "w", "s", "x"].includes(k)) { keys[k] = true; e.preventDefault(); e.stopPropagation(); }
      if (e.repeat) return;
      if (/^[0-9]$/.test(k)) { SV.sel = (parseInt(k, 10) + 9) % 10; invChanged(); e.preventDefault(); }
      else if (k === "e" || k === "i" || k === "tab") { e.preventDefault(); openPanel("inv"); }
      else if (k === "m") openPanel("market");
      else if (k === "f") { const near = nearestInteract(); if (near) interactAt(near[0], near[1]); else if (nearMarket()) openPanel("market"); else toastOnce("Nothing to use here. Walk up to a chest, or the market in town."); }
      else if (k === "r") travel("home");
      else if (k === "t") travel("town");
      else if (k === "c" || k === "enter") openPanel("chat");
      else if (k === "h" || k === "?") openPanel("help");
      else if (k === "b") openPanel("world");
      else if (k === "escape" && panel) { closePanel(); e.preventDefault(); e.stopPropagation(); }
    }, true);
    window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
    window.addEventListener("blur", () => { for (const k in keys) keys[k] = false; pointerDown = 0; });

    $("#dp-hud").addEventListener("click", (e) => {
      const b = e.target.closest("[data-dp]");
      if (!b) return;
      const a = b.dataset.dp;
      if (a === "home") travel("home");
      else if (a === "town") travel("town");
      else if (a === "full") toggleFull();
      else openPanel(a);
    });
    $("#dp-prompt").addEventListener("click", () => openPanel("market"));
    $("#dp-hotbar").addEventListener("click", (e) => { const b = e.target.closest(".dp-slot"); if (!b) return; SV.sel = +b.dataset.i; invChanged(); });
    document.querySelectorAll(".dp-panel").forEach((p) => p.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closePanel(); }));
    $("#dp-inv-body").addEventListener("click", onInvClick);
    $("#dp-market").addEventListener("click", onMarketClick);
    $("#dp-chat-body").addEventListener("click", (e) => {
      const b = e.target.closest("[data-chat]");
      if (!b) return;
      const k = +b.dataset.chat;
      net.emit("chat", { k });
      me.chat = C.QUICK_CHAT[k]; me.chatAt = performance.now();
      closePanel();
    });
    $("#dp-help-ok").addEventListener("click", () => { SV.tut = true; persist(); closePanel(); });
    // touch controls
    const pad = $("#dp-pad");
    const showPad = () => { pad.hidden = false; $("#screen-hideout").classList.add("touchy"); };
    window.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") showPad(); }, { passive: true });
    if ("ontouchstart" in window || navigator.maxTouchPoints > 0) showPad();
    pad.querySelectorAll("[data-t]").forEach((b) => {
      const k = b.dataset.t;
      const on = (e) => { e.preventDefault(); touch[k] = true; b.classList.add("on"); if (b.setPointerCapture) try { b.setPointerCapture(e.pointerId); } catch (_) {} };
      const off = () => { touch[k] = false; b.classList.remove("on"); };
      b.addEventListener("pointerdown", on);
      ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => b.addEventListener(ev, off));
    });
    $("#dp-remove").addEventListener("click", () => {
      removeMode = !removeMode;
      $("#dp-remove").classList.toggle("on", removeMode);
      $("#dp-remove").setAttribute("aria-pressed", String(removeMode));
      toastOnce(removeMode ? "Remove mode: tap or hold any block to dig it out." : "Remove mode off: tap empty space to place what you're holding.");
    });
    document.addEventListener("fullscreenchange", () => { $("#screen-hideout").classList.toggle("full", !!document.fullscreenElement); lastCss = ""; });
  }
  function onInvClick(e) {
    const b = e.target.closest(".dp-slot");
    if (!b) return;
    if (b.dataset.c != null) { // chest -> bag
      const slot = +b.dataset.c, s = chestOpen && chestOpen.slots[slot];
      if (!s) return;
      const at = chestOpen;
      net.emit("chestTake", { x: at.x, y: at.y, slot, n: s[1] }, (r) => {
        if (!r || !r.ok) { if (r && r.err) toastOnce(r.err); return; }
        const left = addItem(r.item[0], r.item[1]);
        if (left) { net.emit("chestPut", { x: at.x, y: at.y, id: r.item[0], n: left }, () => {}); toastOnce("Your bag is full."); }
        snd("pop");
        if (!at.mine && at.owner) toast(`You swiped ${r.item[1] - left} × ${esc(ITEMS[r.item[0]].name)}!`, "loot", 2000);
      });
      return;
    }
    const i = +b.dataset.i;
    const info = $("#dp-inv-info");
    if (chestOpen) { // bag -> chest
      const s = SV.inv[i];
      if (!s) return;
      const [id, n] = s;
      SV.inv[i] = 0; invChanged();
      net.emit("chestPut", { x: chestOpen.x, y: chestOpen.y, id, n }, (r) => {
        const stored = r && r.ok ? r.stored : 0;
        if (stored < n) { addItem(id, n - stored); toastOnce((r && r.err) || "That chest is full."); }
        snd("pop");
      });
      return;
    }
    if (pickedSlot < 0) {
      if (SV.inv[i]) { pickedSlot = i; renderInv(); const it = ITEMS[SV.inv[i][0]]; $("#dp-inv-info").innerHTML = `<b>${esc(it.name)}</b> ${esc(itemInfo(it))}<br><span class="muted">Now tap where it should go.</span>`; }
      else if (info) info.textContent = "That slot is empty.";
      return;
    }
    const a = SV.inv[pickedSlot], c = SV.inv[i];
    if (a && c && a[0] === c[0] && pickedSlot !== i) { const m = Math.min(a[1], ITEMS[a[0]].stack - c[1]); c[1] += m; a[1] -= m; if (!a[1]) SV.inv[pickedSlot] = 0; }
    else { SV.inv[pickedSlot] = c; SV.inv[i] = a; }
    pickedSlot = -1; snd("pop"); invChanged(); renderInv();
  }
  function onMarketClick(e) {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.tab) { mTab = t.dataset.tab; renderMarket(); return; }
    if (t.dataset.ref === "copy") {
      const inp = $("#dp-ref-link"); const link = inviteLink();
      const done = () => { t.textContent = "Copied!"; setTimeout(() => { t.textContent = "Copy"; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, () => { inp.select(); document.execCommand("copy"); done(); });
      else { inp.select(); document.execCommand("copy"); done(); }
      return;
    }
    if (t.dataset.ref === "share") { navigator.share({ title: "Rarefy", text: "Come dig with me in the Deep! You'll start with bonus coins.", url: inviteLink() }).catch(() => {}); return; }
    if (t.dataset.sell) sell(+t.dataset.sell, +t.dataset.n);
    else if (t.dataset.buy) buy(+t.dataset.buy, +t.dataset.n);
    else if (t.dataset.sellall) {
      const have = {};
      for (const s of SV.inv) if (s && ITEMS[s[0]].cat === "ore") have[s[0]] = (have[s[0]] || 0) + s[1];
      for (const [id, n] of Object.entries(have)) sell(+id, n);
    } else if (t.dataset.gem) {
      const i = +t.dataset.gem, n = +t.dataset.n;
      if (n > 0 && window.Profile && Profile.spend(i, n)) { SV.coins += n * C.GEM_RATE[i]; snd("win"); toast(`Cashed in for <b>${fmt(n * C.GEM_RATE[i])}</b> coins`, "loot", 2400); persist(); renderMarket(); }
    }
  }
  function nearestInteract() {
    let best = null, bd = 99;
    const px_ = Math.floor(cx() / T), py_ = Math.floor(cy() / T);
    for (let y = py_ - 3; y <= py_ + 3; y++) for (let x = px_ - 3; x <= px_ + 3; x++) {
      const it = itemAt(x, y);
      if (!(it.chest || it.key === "jukebox")) continue;
      const d = Math.hypot(x - px_, y - py_);
      if (d < bd && inReach(x, y)) { bd = d; best = [x, y]; }
    }
    return best;
  }
  function toggleFull() {
    const st = $("#screen-hideout");
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (st.requestFullscreen) st.requestFullscreen().catch(() => st.classList.toggle("full"));
    else st.classList.toggle("full");
    lastCss = "";
  }

  // one-time move from the old single-screen hideout: give back the gems it spent
  function migrate() {
    if (SV.migrated) return;
    SV.migrated = true;
    try {
      if (localStorage.getItem("rarefy.hideout") && window.Profile) {
        const P = Profile.get();
        let any = 0;
        P.spent.forEach((n, i) => { if (n > 0) { Profile.refund(i, n); any += n; } });
        if (any) toast("Your old hideout gems are back in your wallet. Cash them in at the market for coins!", "loot", 5000);
      }
    } catch (_) {}
    persist(true);
  }

  function open() {
    if (!S) {
      S = DeepArt.build();
      for (const k of ["wall_dirt", "wall_stone", "wall_slate", "wall_basalt", "wall_void"]) { const g = S[k].getContext("2d"); g.fillStyle = "rgba(6,3,14,.5)"; g.fillRect(0, 0, T, T); }
    }
    if (!SV) SV = loadSave();
    bind();
    document.body.classList.add("deep-on");
    migrate();
    lastCss = "";
    fit();
    if (!net) connect();
    else if (!joined && !kickedOut) doJoin();
    else if (kickedOut) { kickedOut = false; showLoading(true, "Reconnecting…"); if (net.reconnect) net.reconnect(); else doJoin(); }
    renderAll();
    last = 0;
    if (!raf) raf = requestAnimationFrame(frame);
    setTimeout(() => canvas.focus({ preventScroll: true }), 50);
  }

  window.Hideout = { open, _debug: () => ({ world, me, SV, others, myPlot, cam, zoom, addItem, travel, lightGrid, lightRegion, colTop }) };
})();
