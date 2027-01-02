(function ({ setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance }) {
// Glint's Hideout in 3D: a shared block world built around trading.
// Rules live in blox-core.js (shared with the server, server/blox.js); this
// file is the browser side: Three.js rendering, controls, the HUD and panels.
(function () {
  "use strict";
  const C = window.BloxCore;
  const { W, H, D, CH, BLOCKS, BY, PLOTS, PLOT, INV, HOTBAR, REACH, RARITY } = C;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Math.round(n).toLocaleString();
  const SAVE = "rarefy.blox";
  let THREE = null;

  // ---------- save (this browser) ----------
  function newId() { const a = new Uint8Array(12); (crypto.getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => (a[i] = Math.random() * 256))); return [...a].map((b) => (b % 36).toString(36)).join(""); }
  function blankSave() {
    const inv = new Array(INV).fill(0);
    C.STARTER.forEach(([k, n], i) => { inv[i] = [BY[k].id, n]; });
    let refBy = "", coins = C.START_COINS, carried = 0;
    try { refBy = (localStorage.getItem("rarefy.ref") || "").slice(0, 12); } catch (_) {}
    // coins from the 2D Deep come along
    try { const old = JSON.parse(localStorage.getItem("rarefy.deep") || "null"); if (old && old.coins > 0) { carried = Math.min(5000, Math.floor(old.coins)); coins += carried; } } catch (_) {}
    return { v: 1, id: newId(), inv, coins, carried, base: null, sel: 0, daily: 0, streak: 0, tut: false, refCode: newId().slice(0, 8), refBy, joinedOnce: false, view: 0, sens: 1, packs: [], wild: null, bigSeen: true };
  }
  function loadSave() {
    try {
      const v = JSON.parse(localStorage.getItem(SAVE) || "null");
      if (v && v.v === 1 && /^[a-z0-9]{8,40}$/.test(v.id)) {
        const b = blankSave();
        // saves from before the bigger map haven't seen its welcome note
        if (v.bigSeen === undefined) v.bigSeen = false;
        for (const k of Object.keys(b)) if (v[k] === undefined) v[k] = b[k];
        if (!Array.isArray(v.packs)) v.packs = [];
        v.inv = C.cleanInv(v.inv);
        v.coins = Math.max(0, Math.floor(+v.coins || 0));
        v.sel = Math.max(0, Math.min(HOTBAR - 1, v.sel | 0));
        return v;
      }
    } catch (_) {}
    return blankSave();
  }
  let SV = null, saveT = 0;
  function persist(now) {
    clearTimeout(saveT);
    // a tab that was bumped by another tab must not overwrite that tab's newer save
    const go = () => { if (kicked) return; try { localStorage.setItem(SAVE, JSON.stringify(SV)); } catch (_) { toastOnce("This browser's storage is full, so new changes can't be saved. Place a saved build or put one in your bag to make room."); } };
    if (now) go(); else saveT = setTimeout(go, 400);
  }
  // another tab saved: if this tab is paused, pick up the newer save before it comes back
  window.addEventListener("storage", (e) => { if (e.key === SAVE && kicked && SV) { const v = loadSave(); v.view = SV.view; SV = v; } });
  let baseT = 0;
  function persistBase() {
    clearTimeout(baseT);
    baseT = setTimeout(() => { if (world && myPlot >= 0) { SV.base = world.snapshot(myPlot); persist(true); } }, 1500);
  }

  // ---------- saved builds ----------
  // Blocks you place out in the wild are remembered here (as x, y, z, block)
  // while they stand. When the world restarts with new ground, they become a
  // saved build you can put back anywhere, or take apart into your bag. A plot
  // build with no plot free can be placed the same way.
  const WILD_MAX = 30000; // plenty for anyone, and still fits a browser's storage
  const wkey = (x, y, z) => x + "," + y + "," + z;
  function wildNote(x, y, z, v) {
    if (!SV || !world) return;
    if (!SV.wild || SV.wild.seed !== world.seed) SV.wild = { seed: world.seed, cells: {} };
    const k = wkey(x, y, z);
    if (v) { if (SV.wild.cells[k] === undefined && Object.keys(SV.wild.cells).length >= WILD_MAX) { toastOnce("That's a lot of wild blocks! New ones out here won't be saved if the world restarts."); return; } SV.wild.cells[k] = v; }
    else delete SV.wild.cells[k];
    persist();
  }
  // something changed a cell we remember (someone broke it, water flowed in)
  function wildCheck(i, v) {
    if (!SV || !SV.wild || !world || SV.wild.seed !== world.seed) return;
    const x = i % W, z = ((i / W) | 0) % D, y = (i / (W * D)) | 0, k = wkey(x, y, z);
    if (SV.wild.cells[k] !== undefined && SV.wild.cells[k] !== v) { delete SV.wild.cells[k]; persist(); }
  }
  // after joining: a new world turns remembered wild blocks into saved builds
  function wildAfterJoin() {
    const w = SV.wild;
    if (!w || !w.cells) { SV.wild = { seed: world.seed, cells: {} }; return 0; }
    if (w.seed === world.seed) {
      for (const k of Object.keys(w.cells)) { const [x, y, z] = k.split(",").map(Number); if (!C.inside(x, y, z) || world.cells[C.idx(x, y, z)] !== w.cells[k]) delete w.cells[k]; }
      return 0;
    }
    const list = Object.keys(w.cells).map((k) => { const [x, y, z] = k.split(",").map(Number); return [x, y, z, w.cells[k] | 0]; }).filter((c) => BLOCKS[c[3]] && c[3] > 0 && !BLOCKS[c[3]].fixed);
    SV.wild = { seed: world.seed, cells: {} };
    const made = clusters(list).flatMap((cl) => makePacks(cl, "wild", 0, cl.loose));
    SV.packs = (SV.packs || []).concat(made);
    return made.length;
  }
  // group blocks that sit within 2 of each other, so separate builds stay separate
  function clusters(list) {
    const at = new Map(); list.forEach((c, n) => at.set(wkey(c[0], c[1], c[2]), n));
    const seen = new Uint8Array(list.length), out = [];
    for (let s = 0; s < list.length; s++) {
      if (seen[s]) continue;
      const group = [], q = [s]; seen[s] = 1;
      while (q.length) {
        const n = q.pop(), c = list[n]; group.push(c);
        for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
          const m = at.get(wkey(c[0] + dx, c[1] + dy, c[2] + dz));
          if (m !== undefined && !seen[m]) { seen[m] = 1; q.push(m); }
        }
      }
      out.push(group);
    }
    // the biggest first; specks of 1-2 blocks ride along in one "loose blocks" pack
    out.sort((a, b) => b.length - a.length);
    const big = out.filter((g) => g.length > 2), small = [].concat(...out.filter((g) => g.length <= 2));
    if (small.length) { small.loose = true; big.push(small); }
    return big;
  }
  // a build too big to place in one go is kept as several, bottom part first
  function makePacks(cells, from, gy, loose) {
    if (cells.length <= C.PACK_MAX) return [makePack(cells, from, gy, loose)];
    const up = cells.slice().sort((a, b) => a[1] - b[1]), out = [];
    for (let i = 0; i < up.length; i += C.PACK_MAX) { const p = makePack(up.slice(i, i + C.PACK_MAX), from, gy, loose); p.name += ` (part ${out.length + 1})`; out.push(p); }
    return out;
  }
  function makePack(cells, from, gy = 0, loose = false) {
    let x0 = Infinity, y0 = Infinity, z0 = Infinity;
    for (const c of cells) { x0 = Math.min(x0, c[0]); y0 = Math.min(y0, c[1]); z0 = Math.min(z0, c[2]); }
    const rel = cells.slice(0, C.PACK_MAX).map((c) => [c[0] - x0, c[1] - y0, c[2] - z0, c[3]]);
    const top = topBlock(rel);
    const name = from === "plot" ? "Your plot build" : loose ? "Loose blocks" : `${BLOCKS[top].name} build`;
    return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, from, at: Date.now(), gy: Math.max(0, gy - y0), cells: rel };
  }
  function topBlock(cells) { const m = new Map(); for (const c of cells) m.set(c[3], (m.get(c[3]) || 0) + 1); let best = cells[0][3], n = 0; for (const [v, k] of m) if (k > n) { n = k; best = v; } return best; }
  function packCounts(p) { const m = new Map(); for (const c of p.cells) m.set(c[3], (m.get(c[3]) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); }
  // your plot build as a pack (ground level is local y = DIG_DOWN)
  function plotPack() {
    if (!SV.base || !SV.base.length) return null;
    const cells = [];
    for (const r of SV.base) {
      if (!Array.isArray(r)) continue;
      const li = r[0] | 0, len = r[1] | 0, v = r[2] | 0;
      if (!v || !BLOCKS[v] || BLOCKS[v].fixed || BLOCKS[v].cat === "fixed") continue;
      for (let j = 0; j < len; j++) { const L = li + j; cells.push([L % PLOT, (L / (PLOT * PLOT)) | 0, ((L / PLOT) | 0) % PLOT, v]); }
    }
    if (!cells.length) return null;
    const [first, ...rest] = makePacks(cells, "plot", 6 /* DIG_DOWN: the pad's top in plot-local y */);
    first.rest = rest;
    return first;
  }
  // a build left the list: it stands in the world or sits in the bag now
  function packUsed(p) {
    // the plot build is used up; if it was too big for one go, the other parts wait in the list
    if (p.from === "plot" && !SV.packs.includes(p)) { SV.base = null; SV.packs = SV.packs.concat(p.rest || []); }
    SV.packs = SV.packs.filter((q) => q !== p);
  }
  function buildsCount() { return (SV.packs || []).length + (myPlot < 0 && SV.base && SV.base.length ? 1 : 0); }

  // placing one: a see-through copy follows your aim until you place it
  let ghost = null, ghostMesh = null, ghostBox = null;
  function startPlace(pack) {
    closePanel();
    ghost = { pack, rot: 0, lift: 0, cells: [], ok: false, key: "" };
    renderGhostBar();
    lockPointer();
  }
  function stopPlace() { ghost = null; if (ghostMesh) ghostMesh.visible = false; if (ghostBox) ghostBox.visible = false; renderGhostBar(); }
  function rotated(c, rot, w, d) {
    const [x, y, z] = c;
    if (rot === 1) return [d - 1 - z, y, x];
    if (rot === 2) return [w - 1 - x, y, d - 1 - z];
    if (rot === 3) return [z, y, w - 1 - x];
    return [x, y, z];
  }
  function stepGhost() {
    if (!ghost) return;
    const p = ghost.pack;
    let w = 1, d = 1, h = 1;
    for (const c of p.cells) { w = Math.max(w, c[0] + 1); h = Math.max(h, c[1] + 1); d = Math.max(d, c[2] + 1); }
    const rw = ghost.rot & 1 ? d : w, rd = ghost.rot & 1 ? w : d;
    // aim: the open cell in front of the block you look at, else a spot ahead on the ground
    const t = ray(26);
    let ax, ay, az;
    if (t) { ax = t.px; ay = t.py; az = t.pz; }
    else { const f = 5; ax = Math.floor(me.x - Math.sin(me.yaw) * f); az = Math.floor(me.z - Math.cos(me.yaw) * f); ay = C.inside(ax, 1, az) ? world.ground(ax, az) : Math.floor(me.y); }
    // the aimed spot is the near edge: the build sits out in front of you
    const fx = -Math.sin(me.yaw), fz = -Math.cos(me.yaw);
    const cx = ax + Math.round(fx * (rw - 1) / 2), cz = az + Math.round(fz * (rd - 1) / 2);
    const ox = cx - Math.floor(rw / 2), oz = cz - Math.floor(rd / 2), oy = ay - (p.gy || 0) + ghost.lift;
    const key = [ox, oy, oz, ghost.rot, Math.floor(me.x * 2), Math.floor(me.y), Math.floor(me.z * 2)].join(",");
    if (key === ghost.key) return;
    ghost.key = key;
    ghost.cells = p.cells.map((c) => { const r = rotated(c, ghost.rot, w, d); return [ox + r[0], oy + r[1], oz + r[2], c[3]]; });
    let bad = 0, why = "";
    for (const c of ghost.cells) {
      const [x, y, z] = c;
      if (!C.inside(x, y, z) || y < 1) { bad++; why = why || "Part of it is outside the world."; continue; }
      if (!canEditLocal(x, y, z)) { bad++; why = why || whyNot(x, y, z); continue; }
      if (!C.packFree(world, C.idx(x, y, z))) { bad++; why = why || "Something's in the way."; continue; }
      if (BLOCKS[c[3]].solid && x + 1 > me.x - HW && x < me.x + HW && z + 1 > me.z - HW && z < me.z + HW && y + 1 > me.y && y < me.y + HGT) { bad++; why = why || "Step back a little, you're standing in it."; }
    }
    ghost.ok = !bad; ghost.why = why; ghost.bad = bad;
    drawGhost(ox, oy, oz, rw, h, rd);
    renderGhostBar();
  }
  function drawGhost(ox, oy, oz, rw, h, rd) {
    if (!ghostMesh || ghostMesh.userData.cap < ghost.cells.length) {
      if (ghostMesh) { scene.remove(ghostMesh); ghostMesh.dispose && ghostMesh.dispose(); }
      const cap = Math.max(64, ghost.cells.length);
      ghostMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.002, 1.002, 1.002), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false }), cap);
      ghostMesh.userData.cap = cap; ghostMesh.renderOrder = 5; ghostMesh.frustumCulled = false; scene.add(ghostMesh);
      ghostBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.9 }));
      ghostBox.renderOrder = 6; scene.add(ghostBox);
    }
    _m = _m || M4();
    const red = new THREE.Color("#ff4d5e");
    ghost.cells.forEach((c, n) => {
      _m.makeTranslation(c[0] + 0.5, c[1] + 0.5, c[2] + 0.5); ghostMesh.setMatrixAt(n, _m);
      const bad = !C.inside(c[0], c[1], c[2]) || !canEditLocal(c[0], c[1], c[2]) || !C.packFree(world, C.idx(c[0], c[1], c[2]));
      ghostMesh.setColorAt(n, bad ? red : avgColor(c[3]));
    });
    ghostMesh.count = ghost.cells.length; ghostMesh.visible = true;
    ghostMesh.instanceMatrix.needsUpdate = true; if (ghostMesh.instanceColor) ghostMesh.instanceColor.needsUpdate = true;
    ghostBox.scale.set(rw + 0.04, h + 0.04, rd + 0.04); ghostBox.position.set(ox + rw / 2, oy + h / 2, oz + rd / 2);
    ghostBox.material.color.set(ghost.ok ? "#7dffb0" : "#ff6b7a"); ghostBox.visible = true;
  }
  function confirmPlace() {
    if (!ghost || ghost.busy) return;
    stepGhost();
    if (!ghost.ok) { toastOnce(esc(ghost.why || "It doesn't fit there.")); return; }
    const g = ghost; g.busy = true;
    net.emit("placePack", { cells: g.cells }, (r) => {
      g.busy = false;
      if (!r || !r.ok) { toastOnce(esc((r && r.err) || "Couldn't place it there.")); g.key = ""; return; }
      const p = g.pack;
      packUsed(p);
      // show it right away (the server's echo follows), and remember wild blocks
      for (const c of g.cells) { const i = C.idx(c[0], c[1], c[2]); setCell(i, c[3]); if (C.plotAt(c[0], c[1], c[2]) < 0) wildNote(c[0], c[1], c[2], c[3]); }
      persist(true); stopPlace(); renderAll();
      toast(`<b>${esc(p.name)}</b> is back: ${fmt(r.n)} blocks placed.`, "loot", 4000); snd("win");
    });
  }
  function unpackToBag(p) {
    const items = packCounts(p);
    net.emit("unpack", { items }, (r) => {
      if (!r || !r.ok) { toastOnce(esc((r && r.err) || "Couldn't unpack it.")); return; }
      packUsed(p);
      persist(true); renderBuilds(); renderAll();
      toast(`<b>${esc(p.name)}</b> went into your bag.`, "loot", 3000); snd("pop");
    });
  }
  function renderGhostBar() {
    const bar = $("#bx-ghost");
    if (!bar) return;
    bar.hidden = !ghost;
    if (!ghost) return;
    $("#bx-ghost-text").innerHTML = `<b>${esc(ghost.pack.name)}</b> · ${fmt(ghost.pack.cells.length)} blocks` + (ghost.ok ? ` <span class="bx-ok">Fits here</span>` : ghost.why ? ` <span class="bx-bad">${esc(ghost.why)}</span>` : "");
    $("#bx-ghost-place").disabled = !ghost.ok;
  }
  let curPack = null, packsShown = 20;
  function renderBuilds() {
    const body = $("#bx-builds-body");
    if (!body) return;
    const rows = [];
    curPack = (SV.packs || []).slice().reverse(); // newest first
    if (myPlot < 0 && SV.base && SV.base.length) {
      const pp = plotPack();
      if (pp) { curPack.unshift(pp); }
    }
    if (!curPack.length) {
      body.innerHTML = `<p class="dp-lead">Nothing saved right now.</p><p class="muted small">Things you build out in the wild are remembered by this browser. If the world restarts, they show up here so you can place them again anywhere you like.</p>`;
      return;
    }
    curPack.slice(0, packsShown).forEach((p, n) => {
      const top = packCounts(p).slice(0, 4).map(([v, k]) => `<span class="bx-pk-chip"><img src="${icon(v)}" alt="">${fmt(k)}</span>`).join("");
      const note = p.from === "plot" && !SV.packs.includes(p) ? "No plot is free right now. It goes back on a plot by itself when one opens up, or you can place it out in the wild." : p.from === "wild" ? "Built in the wild before the world restarted." : "";
      const [w, h, d] = packSize(p), when = p.at ? agoText(p.at) : "";
      const name = renaming === p ? `<input class="bx-pk-name" data-pk-name="${n}" maxlength="28" value="${esc(p.name)}" aria-label="Build name">` : `<b>${esc(p.name)}</b>${p.from !== "plot" ? ` <button class="bx-pk-edit" data-pk-rename="${n}" title="Rename" aria-label="Rename this build">✎</button>` : ""}`;
      rows.push(`<div class="bx-pack"><img class="bx-pk-pic" src="${packPic(p)}" alt=""><div class="bx-pk-main"><div class="bx-pk-head"><span>${name}</span><span class="muted small">${fmt(p.cells.length)} block${p.cells.length === 1 ? "" : "s"}</span></div><p class="muted small bx-pk-meta">${w}×${d} wide, ${h} tall${when ? " · saved " + when : ""}</p><div class="bx-pk-chips">${top}</div>${note ? `<p class="muted small">${note}</p>` : ""}<div class="bx-pk-btns"><button class="primary small" data-pk-place="${n}">Place it</button><button class="secondary small" data-pk-bag="${n}">Put in bag</button></div></div></div>`);
    });
    body.innerHTML = `<p class="muted small">Pick a build, aim where it should go, and place it. <span class="bx-keys-i"><kbd>R</kbd> turns it, scroll or <kbd>Z</kbd>/<kbd>X</kbd> moves it up or down.</span></p>` + rows.join("") + (curPack.length > packsShown ? `<button class="secondary" data-pk-more>Show ${fmt(curPack.length - packsShown)} more</button>` : "");
  }
  function packSize(p) { let w = 1, h = 1, d = 1; for (const c of p.cells) { w = Math.max(w, c[0] + 1); h = Math.max(h, c[1] + 1); d = Math.max(d, c[2] + 1); } return [w, h, d]; }
  function agoText(t) { const m = (Date.now() - t) / 60e3; return m < 2 ? "just now" : m < 90 ? Math.round(m) + " min ago" : m < 36 * 60 ? Math.round(m / 60) + " h ago" : Math.round(m / 1440) + " days ago"; }
  // a little picture of a saved build, drawn at an angle from above
  const picCache = new Map();
  function packPic(p) {
    const key = p.id + ":" + p.cells.length;
    if (picCache.has(key)) return picCache.get(key);
    const S = 2, Wd = 96 * S, Ht = 76 * S, cv2 = document.createElement("canvas");
    cv2.width = Wd; cv2.height = Ht;
    const g = cv2.getContext("2d"), cells = p.cells.slice().sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]) || a[1] - b[1]);
    const has = new Set(cells.map((c) => c[0] + "," + c[1] + "," + c[2]));
    const P = (x, y, z) => [(x - z) * 0.866, (x + z) * 0.5 - y];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const c of cells) for (const [dx, dy, dz] of [[0, 0, 0], [1, 1, 1], [1, 0, 0], [0, 0, 1], [0, 1, 0], [1, 1, 0], [0, 1, 1], [1, 0, 1]]) { const [a, b] = P(c[0] + dx, c[1] + dy, c[2] + dz); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
    const sc = Math.min((Wd - 12) / Math.max(1, x1 - x0), (Ht - 12) / Math.max(1, y1 - y0), 26 * S);
    const ox = (Wd - (x1 - x0) * sc) / 2 - x0 * sc, oy = (Ht - (y1 - y0) * sc) / 2 - y0 * sc;
    const Q = (x, y, z) => { const [a, b] = P(x, y, z); return [ox + a * sc, oy + b * sc]; };
    const quad = (pts, col) => { g.beginPath(); pts.forEach(([a, b], k) => (k ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fillStyle = col; g.fill(); if (sc > 5) { g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 1; g.stroke(); } };
    const shade = (c, k) => "#" + c.clone().multiplyScalar(k).getHexString();
    for (const [x, y, z, v] of cells) {
      const c = avgColor(v);
      if (!has.has(x + "," + (y + 1) + "," + z)) quad([Q(x, y + 1, z), Q(x + 1, y + 1, z), Q(x + 1, y + 1, z + 1), Q(x, y + 1, z + 1)], shade(c, 1.08));
      if (!has.has(x + 1 + "," + y + "," + z)) quad([Q(x + 1, y, z), Q(x + 1, y + 1, z), Q(x + 1, y + 1, z + 1), Q(x + 1, y, z + 1)], shade(c, 0.78));
      if (!has.has(x + "," + y + "," + (z + 1))) quad([Q(x, y, z + 1), Q(x + 1, y, z + 1), Q(x + 1, y + 1, z + 1), Q(x, y + 1, z + 1)], shade(c, 0.62));
    }
    const url = cv2.toDataURL();
    picCache.set(key, url);
    return url;
  }
  let renaming = null;
  function finishRename(input) {
    const p = renaming; renaming = null;
    if (!p || !input) return;
    const v = input.value.replace(/\s+/g, " ").trim().slice(0, 28);
    if (v) { p.name = v; persist(true); }
    renderBuilds();
  }
  function onBuildsClick(e) {
    const r = e.target.closest("[data-pk-rename]");
    if (r && curPack[+r.dataset.pkRename]) { renaming = curPack[+r.dataset.pkRename]; renderBuilds(); const i = $("#bx-builds-body .bx-pk-name"); if (i) { i.focus(); i.select(); } return; }
    if (e.target.closest("[data-pk-name]")) return;
    if (e.target.closest("[data-pk-more]")) { packsShown += 20; renderBuilds(); return; }
    const a = e.target.closest("[data-pk-place]"), b = e.target.closest("[data-pk-bag]");
    if (a && curPack[+a.dataset.pkPlace]) startPlace(curPack[+a.dataset.pkPlace]);
    if (b && curPack[+b.dataset.pkBag]) unpackToBag(curPack[+b.dataset.pkBag]);
  }
  function renderBuildsBtn() {
    const n = SV ? buildsCount() : 0, btn = $("#bx-builds-btn");
    if (!btn) return;
    btn.hidden = !n;
    $("#bx-builds-n").textContent = n;
  }

  // ---------- state ----------
  let world = null, myPlot = -1, myPub = "", joined = false, online = false, offline = false, net = null;
  let prices = {}, board = [], plots = [], listings = [], myListings = [], refInfo = null;
  // wanted orders, what blocks have sold for lately, recent sales, blocks waiting for me
  let orders = [], myOrders = [], guide = {}, sales = [], mail = 0;
  const others = new Map(); // pub -> {name, look, x,y,z, tx,ty,tz, yaw, tyaw, held, mesh, ...}
  let panel = "", kicked = false, dropAt = 0;
  const muted = new Set(); // names this browser has muted (chat only, this visit)
  const chatLog = [];      // recent lines: { name, t, me, at, sys }
  const me = { x: 0, y: 40, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, onGround: false, inWater: false };

  // ---------- networking ----------
  function makeOnline(onReady, onFail) {
    if (typeof io !== "function" || window.HideoutGuests) return onFail();
    const sock = io("/deep3d", { transports: ["websocket", "polling"], reconnectionDelay: 800 });
    let ready = false;
    const fail = setTimeout(() => { if (!ready) { sock.close(); onFail(); } }, 10000);
    const api = {
      emit(ev, data, ack) { if (ack) sock.timeout(8000).emit(ev, data, (err, r) => ack(err ? { ok: false, err: "Connection blip. Try again." } : r)); else sock.emit(ev, data); },
      // positions: dropped rather than queued while the line is down
      emitV(ev, data) { sock.volatile.emit(ev, data); },
      on(ev, fn) { sock.on(ev, fn); },
      reconnect() { if (sock.connected) doJoin(); else sock.connect(); },
      park() { if (sock.connected) sock.disconnect(); },
    };
    sock.on("connect", () => { if (!ready) { ready = true; clearTimeout(fail); onReady(api); } else if (!kicked) doJoin(); });
    sock.on("disconnect", () => { if (online) dropAt = Date.now(); online = false; setStatus(); });
    // closing the tab says goodbye at once, so others don't see a frozen you
    window.addEventListener("pagehide", () => { if (sock.connected) sock.disconnect(); });
  }
  function makeOffline() {
    const handlers = {};
    const fire = (ev, d) => (handlers[ev] || []).forEach((f) => f(d));
    const w = new C.World((Math.random() * 2 ** 31) | 0);
    const hub = new C.Hub({ world: w, market: new C.Market(w.seed), out: { all(ev, d, except) { if (except !== SV.id) fire(ev, d); }, one(id, ev, d) { if (id === SV.id) fire(ev, d); } } });
    // the all-ages demo adds computer neighbours here (demo/hideout.js)
    if (window.HideoutGuests) HideoutGuests.join(hub, C);
    setInterval(() => hub.tick(0.1), 100);
    return {
      emit(ev, data, ack) { const r = ev === "join" ? hub.join(data) : hub.handle(SV.id, ev, data); if (ack) setTimeout(() => ack(r || { ok: true }), 0); },
      on(ev, fn) { (handlers[ev] = handlers[ev] || []).push(fn); },
    };
  }
  function connect() {
    setStatus("Connecting…");
    loading(true, "Connecting to the Hideout…");
    makeOnline((api) => { net = api; offline = false; wire(); doJoin(); }, () => {
      net = makeOffline(); offline = true; wire(); doJoin();
      if (window.HideoutGuests) toast(HideoutGuests.hello, "", 9000);
      else toast("Couldn't reach the shared world, so this is a private one for now. Your plot and bag still save.", "warn", 6500);
    });
  }
  function myName() { try { return JSON.parse(localStorage.getItem("rarefy.name") || '""') || ""; } catch (_) { return ""; } }
  function myLook() { return (window.Profile && Profile.get().look) || "classic"; }
  // remember what we have on the trade board, so a server wipe can hand it back
  function keepListed() {
    SV.listed = listings.filter((l) => myListings.includes(l.lid)).map((l) => ({ id: l.id, n: l.n }));
    SV.ordered = orders.filter((o) => myOrders.includes(o.oid)).reduce((a, o) => a + o.n * o.each, 0);
  }
  function takeBoard(d) {
    listings = d.list || d.listings || []; myListings = d.mine || [];
    orders = d.orders || []; myOrders = d.myOrders || []; guide = d.guide || {}; sales = d.sales || []; mail = d.mail | 0;
  }
  function doJoin() {
    kicked = false;
    net.emit("join", { id: SV.id, name: myName() || "Glint", look: myLook(), base: SV.base, inv: SV.inv, coins: SV.coins, daily: SV.daily, streak: SV.streak, refCode: SV.refCode, refBy: SV.refBy || "", fresh: !SV.joinedOnce, epoch: SV.epoch || "", listed: SV.listed || [], ordered: SV.ordered || 0 }, (r) => {
      if (!r || !r.ok) { loading(true, (r && r.err) || "Couldn't join. Trying again…"); setTimeout(() => { if (!joined) doJoin(); }, 3000); return; }
      const fresh = !world || world.seed !== r.seed || !sky;
      if (fresh) {
        loading(true, "Building the world…"); world = new C.World(r.seed);
        world.applyDiffs(r.diffs || []);
      } else {
        // same world after a blip: only patch what changed while we were gone
        // (no full relight, so a reconnect doesn't freeze the screen)
        const want = new Map(), d = r.diffs || [];
        for (let k = 0; k + 1 < d.length; k += 2) want.set(d[k], d[k + 1]);
        for (const i of [...world.changed]) if (!want.has(i)) setCell(i, world.base[i]);
        for (const [i, v] of want) if (world.cells[i] !== v) setCell(i, v);
      }
      myPub = r.me; myPlot = r.plot == null ? -1 : r.plot;
      const hadBase = !!(SV.base && SV.base.length);
      const savedN = wildAfterJoin();
      if (ghost) stopPlace();
      plots = r.plots || []; prices = r.market || {}; board = r.board || [];
      takeBoard(r); if (r.epoch) SV.epoch = r.epoch; keepListed();
      SV.inv = C.cleanInv(r.inv); SV.coins = r.coins; SV.daily = r.daily || 0; SV.streak = r.streak || 0;
      for (const o of others.values()) dropAvatar(o);
      others.clear();
      for (const p of r.players || []) addOther(p);
      if (fresh || !joined) { me.x = r.x; me.y = r.y; me.z = r.z; me.vx = me.vy = me.vz = 0; me.yaw = Math.PI; me.pitch = -0.1; }
      online = !offline; joined = true;
      if (!offline) {
        SV.joinedOnce = true; SV.refBy = "";
        try { localStorage.removeItem("rarefy.ref"); } catch (_) {}
        if (r.ref) { refInfo = r.ref; SV.refCode = r.ref.code; }
        if (r.welcome) setTimeout(() => { toast(`${esc(r.welcome.from)} invited you! Welcome bonus: <b>${fmt(r.welcome.coins)}</b> coins`, "loot", 6000); snd("win"); }, 1200);
      }
      if (r.mailed) setTimeout(() => toast(`📬 <b>${fmt(r.mailed)}</b> blocks from the trade board were waiting for you. They're in your bag.`, "loot", 6000), 2000);
      if (r.paid) setTimeout(() => toast(`While you were away, the trade board sold your stuff for <b>${fmt(r.paid)}</b> coins!`, "loot", 6500), 1600);
      if (!SV.bigSeen) { SV.bigSeen = true; setTimeout(() => toast(`The Hideout is <b>much bigger</b> now, with twice the plots and lots more wild to explore.${hadBase && myPlot >= 0 ? " Your plot build came with you." : ""}`, "loot", 7000), 900); }
      if (savedN) setTimeout(() => toast(`The world restarted, so your wild ${savedN === 1 ? "build was" : `builds (${savedN}) were`} saved. Press <kbd>U</kbd> or tap 🏗 <b>Builds</b> to place ${savedN === 1 ? "it" : "them"} anywhere.`, "loot", 8000), 1400);
      if (myPlot < 0 && hadBase) setTimeout(() => toast("Every plot is taken right now. Your plot build is safe: it goes back on a plot when one opens up, or place it in the wild from 🏗 <b>Builds</b>.", "warn", 8000), 1800);
      if (SV.carried) { const c = SV.carried; SV.carried = 0; setTimeout(() => toast(`Your <b>${fmt(c)}</b> coins from the Deep came with you.`, "loot", 6000), 2200); }
      if (dropAt && Date.now() - dropAt > 2500 && !fresh) toast("Back online. You're in the shared world again.", "", 2600);
      dropAt = 0;
      persist();
      if (myPlot >= 0) persistBase();
      if (fresh) rebuildAll();
      loading(false);
      setStatus(); renderAll();
      if (!SV.tut) openPanel("help");
      else maybeDailyHint();
      G("joined");
    });
  }
  function wire() {
    net.on("blocks", (arr) => { if (!world) return; for (let k = 0; k + 1 < arr.length; k += 2) setCell(arr[k], arr[k + 1], true); });
    net.on("full", (arr) => {
      if (!world) return;
      const want = new Map(); for (let k = 0; k + 1 < arr.length; k += 2) want.set(arr[k], arr[k + 1]);
      for (const i of [...world.changed]) if (!want.has(i)) setCell(i, world.base[i], true);
      for (const [i, v] of want) if (world.cells[i] !== v) setCell(i, v, true);
    });
    net.on("pos", (arr) => {
      for (let k = 0; k + 6 < arr.length; k += 7) {
        const id = arr[k];
        if (id === myPub) continue;
        const o = others.get(id);
        if (!o) continue;
        pushSample(o, arr[k + 1], arr[k + 2], arr[k + 3], arr[k + 4], arr[k + 5]);
        if (o.held !== arr[k + 6]) { o.held = arr[k + 6]; setHeld(o); }
      }
    });
    net.on("pjoin", (p) => {
      if (p.id === myPub) return;
      const o = others.get(p.id);
      if (o) { o.away = false; o.plot = p.plot; setTag(o); if (panel === "people") renderPeople(); return; } // back from a blip
      addOther(p); toast(`${esc(p.name)} joined the Hideout`, "", 2200);
      setStatus();
    });
    net.on("paway", (p) => { const o = others.get(p.id); if (o) { o.away = true; o.emote = ""; setTag(o); if (panel === "people") renderPeople(); } });
    net.on("snap", (p) => { me.x = p.x; me.y = p.y; me.z = p.z; me.vx = me.vy = me.vz = 0; });
    net.on("emote", ({ id, e }) => {
      const m = C.EMOTES.find((q) => q.key === e); if (!m) return;
      if (id === myPub) { myEmote = { e, at: performance.now(), x: me.x, z: me.z }; return; }
      const o = others.get(id); if (!o) return;
      o.emote = e; o.emoteAt = performance.now(); o.emoteX = o.tx; o.emoteZ = o.tz;
      showFloat(o, m.icon);
    });
    net.on("pleave", (p) => { const o = others.get(p.id); if (o) { dropAvatar(o); others.delete(p.id); } if (panel === "people") renderPeople(); setStatus(); });
    net.on("plots", (m) => { plots = m; });
    net.on("market", (m) => { prices = m; if (panel === "market") renderMarket(); });
    net.on("board", (b) => { board = b; if (panel === "people") renderPeople(); });
    net.on("inv", (d) => { SV.inv = C.cleanInv(d.inv); SV.coins = d.coins; persist(); G("inv"); renderAll(); if (panel === "bag") renderBag(); if (panel === "board") renderBoard(); if (panel === "trade") renderTrade(); if (panel === "market") renderMarket(); if (panel === "crates") renderCrates(); });
    net.on("listings", (d) => { takeBoard(d); keepListed(); persist(); if (panel === "board") renderBoard(); });
    net.on("filled", (d) => { toast(`<b>${esc(d.by)}</b> filled your order: ${d.n} × ${esc(BLOCKS[d.id].name)}${d.mail ? ". Your bag was full, so it's waiting on the trade board (📬)." : " is in your bag!"}`, "loot", 5000); snd("win"); });
    net.on("sold", (d) => { toast(`<b>${esc(d.by)}</b> bought your ${d.n} × ${esc(BLOCKS[d.id].name)} for <b>${fmt(d.coins)}</b> coins!`, "loot", 5000); snd("win"); });
    net.on("shout", (d) => { const b = BLOCKS[d.id]; if (b) toast(`<b>${esc(d.name)}</b> pulled a <span style="color:${RARITY[d.rarity].color}">${RARITY[d.rarity].name} ${esc(b.name)}</span> from a crate!`, "", 4500); });
    net.on("chat", (m) => {
      const t = typeof m.t === "string" ? m.t.slice(0, C.CHAT_MAX) : C.QUICK_CHAT[m.k];
      if (!t) return;
      const o = others.get(m.id), name = m.name || (o && o.name) || "Someone";
      if (m.id !== myPub && muted.has(name)) return;
      addChat({ name, t, me: m.id === myPub });
      if (m.id === myPub) bubbleMe = { t, at: performance.now() };
      else if (o) { o.bubble = t; o.bubbleAt = performance.now(); setTag(o); }
      snd("pop");
    });
    net.on("tradeAsk", (d) => { tradeAsk = d; renderPrompt(); toast(`<b>${esc(d.name)}</b> wants to trade! Press <kbd>Y</kbd> or tap the prompt to open it.`, "loot", 6000); snd("pop"); });
    net.on("tradeNo", (d) => toast(`${esc(d.name)} said no thanks.`, "", 2500));
    net.on("trade", (t) => { trade = t; tradeAsk = null; renderPrompt(); if (panel !== "trade") openPanel("trade"); else renderTrade(); });
    net.on("tradeEnd", (d) => { trade = null; if (panel === "trade") closePanel(); toast(d.why === "left" ? "The trade closed: they left." : `${d.by ? esc(d.by) + " cancelled" : "Cancelled"} the trade.`, "", 3000); });
    net.on("tradeDone", (d) => { trade = null; G("trade"); if (panel === "trade") closePanel(); const got = d.got.items.map(([v, n]) => `${n} × ${esc(BLOCKS[v].name)}`).concat(d.got.coins ? [`${fmt(d.got.coins)} coins`] : []); toast(`Trade done with <b>${esc(d.with)}</b>! You got ${got.join(", ") || "nothing (a gift!)"}.`, "loot", 5000); snd("win"); });
    net.on("kicked", (d) => { kicked = true; toast(esc(d.why || "You opened the Hideout somewhere else."), "warn", 8000); loading(true, "Paused: the Hideout is open in another tab. Come back here to continue."); joined = false; });
    net.on("refReward", (d, ack) => {
      SV.coins += 0; // the server already added it to our coins (an inv event follows)
      if (d.stats) refInfo = d.stats;
      const who = d.names.length === 1 ? esc(d.names[0]) : `${d.names.length} friends you invited`;
      toast(`${who} joined and started playing! Invite bonus: <b>${fmt(d.coins)}</b> coins`, "loot", 6500);
      snd("win"); if (typeof ack === "function") ack(true);
    });
  }

  // ---------- goals (blox-goals.js): jobs, journal, collection, caches ----------
  function G(ev, a, b) { try { if (window.BloxGoals) BloxGoals.ev(ev, a, b); } catch (e) { console.error("goals", e); } }
  const goalsHost = {
    get net() { return net; }, get world() { return world; }, get SV() { return SV; }, get joined() { return joined; }, get touch() { return touch; }, me,
    panel: () => panel, scene: () => scene, THREE: () => THREE, openPanel, toast, snd, icon: (v) => icon(v),
    burst: (x, y, z) => burst(x, y, z, BY.glint_block ? BY.glint_block.id : 1),
  };

  // ---------- sound ----------
  function snd(k, n) { try { if (window.Sound && Sound[k]) Sound[k](n); else if (window.SFX && SFX[k]) SFX[k](n); } catch (_) {} }

  // ---------- rendering ----------
  let renderer, scene, camera, atlas, atlasTex, matSolid, matGlass, matWater, matHeld, sunMesh, skyDome, hemi, sunLight, motes;
  const U = { uDay: { value: 1 }, uSunDir: { value: null }, uSkyTint: { value: null }, uLamp: { value: null }, uTime: { value: 0 }, uHorizon: { value: null }, uSunCol: { value: null }, uGlow: { value: null }, uGlowAmt: { value: 0 } };
  let hueMap = null; // per column 0..1: grass and leaf colour from the climate (see C.climate)
  const chunks = new Map(); // key cx,cz -> {solid, glass, dirty}
  const NCX = W / CH, NCZ = D / CH;
  let sky = null, blk = null; // light levels 0..15
  let colTop = null;
  const cv = () => $("#bx-canvas");

  function texSlots() {
    const names = new Set();
    for (const b of BLOCKS) if (b.tex) b.tex.forEach((n) => names.add(n));
    names.add("crack1"); names.add("crack2"); names.add("crack3");
    return [...names];
  }
  function setupThree() {
    const canvas = cv();
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(qualityRatio());
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    scene = new THREE.Scene();
    const skyCol = new THREE.Color("#8fc6ff");
    scene.background = skyCol;
    scene.fog = new THREE.Fog(skyCol, QL().far * 0.38, QL().far);
    U.uSunDir.value = new THREE.Vector3(0.3, 0.8, 0.4).normalize(); U.uSkyTint.value = new THREE.Color(1, 1, 1);
    U.uLamp.value = new THREE.Color(1.0, 0.82, 0.56); U.uHorizon.value = new THREE.Color("#bfe3ff"); U.uSunCol.value = new THREE.Color("#fff4d6"); U.uGlow.value = new THREE.Color("#ffd9a0");
    camera = new THREE.PerspectiveCamera(72, 1, 0.08, 400);
    // crack textures for breaking
    const P = BloxArt.painters;
    P.crack1 = (t) => crack(t, 4); P.crack2 = (t) => crack(t, 9); P.crack3 = (t) => crack(t, 16);
    atlas = BloxArt.build(texSlots());
    atlasTex = new THREE.CanvasTexture(atlas.canvas);
    atlasTex.magFilter = THREE.NearestFilter; atlasTex.minFilter = THREE.NearestFilter;
    atlasTex.generateMipmaps = false; atlasTex.colorSpace = THREE.SRGBColorSpace;
    matSolid = blockMat(new THREE.MeshBasicMaterial({ map: atlasTex, vertexColors: true, alphaTest: 0.5 }), false);
    matGlass = blockMat(new THREE.MeshBasicMaterial({ map: atlasTex, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), false);
    matWater = blockMat(new THREE.MeshBasicMaterial({ map: atlasTex, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), true);
    matHeld = new THREE.MeshLambertMaterial({ map: atlasTex, alphaTest: 0.4 });
    // avatars and held blocks are lit by a sky light and the sun
    hemi = new THREE.HemisphereLight("#dcecff", "#6b5a44", 1.9); scene.add(hemi);
    sunLight = new THREE.DirectionalLight("#fff1d6", 1.4); scene.add(sunLight); scene.add(sunLight.target);
    makeSky();
    makeClouds();
    makeMotes();
    makeSelection();
    if (window.Ads && Ads.billboard) Ads.billboard(THREE, scene, C);
    window.addEventListener("resize", resize);
    if (window.ResizeObserver) new ResizeObserver(() => resize()).observe($("#bx-stage"));
    resize();
  }
  // ---------- look: block shader, sky, day and night ----------
  // Block vertices carry `lt` = (sky light, lamp light, face + 8*kind). The shader mixes them with
  // the time of day, shades faces toward the sun, waves leaves and water, and adds a water sheen.
  function blockMat(m, water) {
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", `#include <common>
attribute vec4 lt;
uniform float uDay; uniform vec3 uSunDir; uniform vec3 uSkyTint; uniform vec3 uLamp; uniform float uTime;
varying vec3 vW; varying float vKind; varying float vTint;`)
        .replace("#include <color_vertex>", `#include <color_vertex>
{
  float face = mod(lt.z, 8.0); vKind = floor(lt.z / 8.0 + 0.01);
  vec3 nrm = face < 0.5 ? vec3(0., 1., 0.) : face < 1.5 ? vec3(0., -1., 0.) : face < 2.5 ? vec3(1., 0., 0.) : face < 3.5 ? vec3(-1., 0., 0.) : face < 4.5 ? vec3(0., 0., 1.) : vec3(0., 0., -1.);
  float ndl = max(dot(nrm, uSunDir), 0.0);
  // sunlit faces warm up, faces turned away stay a little cooler
  vec3 skyc = lt.x * uDay * (0.78 + 0.36 * ndl) * uSkyTint * mix(vec3(0.94, 0.97, 1.04), vec3(1.04, 1.0, 0.95), ndl);
  vec3 lampc = lt.y * uLamp;
  vColor = max(skyc, lampc);
  vTint = lt.w;
}`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
{
  float k = floor(lt.z / 8.0 + 0.01);
  if (k > 0.5 && k < 1.5) { transformed.x += sin(uTime * 1.7 + position.x * 0.8 + position.y * 0.6) * 0.035; transformed.z += cos(uTime * 1.3 + position.z * 0.7) * 0.03; }
  if (k > 2.5 && k < 3.5) transformed.y += sin(uTime * 1.4 + position.x * 0.9) * 0.035 + cos(uTime * 1.1 + position.z * 0.8) * 0.035;
  if (k > 3.5) { float tp = step(0.5, fract(position.y)); transformed.x += tp * sin(uTime * 2.0 + position.x * 1.3 + position.z * 0.7) * 0.07; transformed.z += tp * cos(uTime * 1.6 + position.z * 1.1) * 0.05; }
}`)
        .replace("#include <fog_vertex>", `#include <fog_vertex>
vW = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", `#include <common>
uniform float uDay; uniform vec3 uSunDir; uniform float uTime; uniform vec3 uHorizon; uniform vec3 uSunCol; uniform vec3 uGlow; uniform float uGlowAmt;
varying vec3 vW; varying float vKind; varying float vTint;`)
        // grass, leaves and plants take a climate colour: only their green pixels, so dirt and flowers keep theirs
        .replace("#include <map_fragment>", `#include <map_fragment>
if (vTint > 0.5) {
  float h = vTint - 1.0;
  vec3 tc = h < 0.5 ? mix(vec3(0.5, 0.8, 0.78), vec3(1.0), h * 2.0) : mix(vec3(1.0), vec3(1.45, 1.08, 0.5), (h - 0.5) * 2.0);
  float gr = smoothstep(0.0, 0.06, diffuseColor.g - max(diffuseColor.r, diffuseColor.b));
  diffuseColor.rgb *= mix(vec3(1.0), tc, gr);
}`)
        // fog that matches the sky: brighter and warmer toward the sun, so far hills melt into the horizon
        .replace("#include <fog_fragment>", `#ifdef USE_FOG
{
  vec3 vd = normalize(vW - cameraPosition);
  float sd = max(dot(vd, uSunDir), 0.0);
  vec3 fc = fogColor + uGlow * pow(sd, 6.0) * uGlowAmt + uSunCol * pow(sd, 32.0) * 0.4 * uDay;
  float ff = smoothstep(fogNear, fogFar, vFogDepth);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fc, ff);
}
#endif`)
        .replace("#include <color_fragment>", water ? `#include <color_fragment>
{
  vec3 V = normalize(cameraPosition - vW);
  vec3 N = normalize(vec3(sin(uTime * 1.2 + vW.x * 1.3 + vW.z * 0.4) * 0.08, 1.0, cos(uTime * 1.5 + vW.z * 1.2 - vW.x * 0.3) * 0.08));
  float fres = pow(1.0 - clamp(dot(V, N), 0.0, 1.0), 3.0);
  vec3 R = reflect(-uSunDir, N);
  float spec = pow(max(dot(R, V), 0.0), 90.0) * smoothstep(0.0, 0.2, uSunDir.y);
  // shallow water is clear turquoise over sand, deep water dark blue
  float dep = vTint < -0.5 ? -vTint - 1.0 : 3.0;
  float dk = smoothstep(0.0, 6.0, dep);
  diffuseColor.rgb *= mix(vec3(0.7, 1.25, 1.1), vec3(0.55, 0.7, 0.95), dk);
  if (vKind > 2.5) {
    diffuseColor.rgb = mix(diffuseColor.rgb, uHorizon * (0.35 + 0.65 * uDay), fres * 0.6) + spec * uSunCol * 1.6;
    diffuseColor.a = mix(mix(0.5, 0.86, dk), 0.96, fres);
  } else diffuseColor.a = mix(0.6, 0.86, dk);
}` : "#include <color_fragment>");
    };
    m.customProgramCacheKey = () => (water ? "bx-water2" : "bx-block2");
    return m;
  }
  function makeSky() {
    const g = new THREE.SphereGeometry(320, 32, 16);
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { zen: { value: new THREE.Color("#4f9dff") }, hor: { value: new THREE.Color("#bfe3ff") }, sunDir: U.uSunDir, sunCol: { value: new THREE.Color("#fff4d6") }, stars: { value: 0 }, glow: U.uGlow },
      vertexShader: `varying vec3 vD; void main() { vD = normalize(position); vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w * 0.9999; }`,
      fragmentShader: `varying vec3 vD; uniform vec3 zen; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform float stars; uniform vec3 glow;
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main() {
  vec3 d = normalize(vD);
  float y = d.y;
  vec3 col = mix(hor, zen, pow(smoothstep(0.0, 0.62, y), 0.8));
  float sd = max(dot(d, sunDir), 0.0);
  // a glow around the sun that grows toward the horizon at sunset
  col += glow * pow(sd, 6.0) * 0.35 * (1.0 - clamp(sunDir.y * 2.0, 0.0, 0.8)) * (1.0 - 0.6 * smoothstep(0.0, 0.5, y));
  col += sunCol * pow(sd, 32.0) * 0.4;
  // the sun: a soft square, keeping the blocky look
  vec3 up = abs(sunDir.y) > 0.95 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 ax = normalize(cross(up, sunDir)), ay = cross(sunDir, ax);
  vec2 q = vec2(dot(d, ax), dot(d, ay));
  if (dot(d, sunDir) > 0.0 && max(abs(q.x), abs(q.y)) < 0.055) col = mix(col, sunCol * 1.25, 0.95);
  // the moon, opposite the sun
  vec2 mq = vec2(dot(d, -ax), dot(d, ay));
  if (dot(d, -sunDir) > 0.0 && max(abs(mq.x), abs(mq.y)) < 0.04) { float cr = h3(floor(vec3(mq * 120.0, 1.0))); col = mix(col, vec3(0.86, 0.9, 1.0) * (0.85 + 0.15 * cr), stars * 0.95); }
  // stars at night
  if (stars > 0.01 && y > 0.0) { vec3 c = floor(d * 160.0); float s = h3(c); if (s > 0.9965) col += vec3(0.9, 0.95, 1.0) * stars * (s - 0.9965) * 280.0 * clamp(y * 4.0, 0.0, 1.0); }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`,
    });
    skyDome = new THREE.Mesh(g, m); skyDome.renderOrder = -10; skyDome.frustumCulled = false;
    scene.add(skyDome);
  }
  // floating pollen by day, fireflies at night
  function makeMotes() {
    const N = 140, pos = new Float32Array(N * 3), r = C.mulberry(7);
    for (let i = 0; i < N * 3; i++) pos[i] = r() * 40 - 20;
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const c = document.createElement("canvas"); c.width = c.height = 16; const x = c.getContext("2d");
    const grd = x.createRadialGradient(8, 8, 0, 8, 8, 8); grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(0.35, "rgba(255,255,255,.6)"); grd.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = grd; x.fillRect(0, 0, 16, 16);
    const t = new THREE.CanvasTexture(c);
    motes = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.16, map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#fff6d0", opacity: 0.5 }));
    motes.frustumCulled = false; motes.userData.seed = Array.from({ length: N }, () => r() * 100);
    scene.add(motes);
  }
  // one shared clock: everyone sees the same time of day. A full day is 24 minutes.
  const DAY_MS = 24 * 60e3;
  let skyCols = null;
  function updateSky(now, t) {
    if (window.HideoutGuests) now = HideoutGuests.clock(DAY_MS); // the demo always opens in the morning
    if (!skyCols) skyCols = {
      zen: [new THREE.Color("#3a86ee"), new THREE.Color("#4a62b0"), new THREE.Color("#060a24")],
      hor: [new THREE.Color("#cfe8fb"), new THREE.Color("#ffa86a"), new THREE.Color("#18204a")],
      tint: [new THREE.Color(1.0, 0.98, 0.94), new THREE.Color(1.08, 0.82, 0.66), new THREE.Color(0.62, 0.7, 1.0)],
      cloud: [new THREE.Color("#ffffff"), new THREE.Color("#ffc8a8"), new THREE.Color("#323a5c")],
      tmp: new THREE.Color(), tmp2: new THREE.Color(),
    };
    const ph = (now % DAY_MS) / DAY_MS, a = ph * Math.PI * 2;
    const e = Math.sin(a) * 0.95 + 0.3;              // sun height: days run longer than nights
    U.uSunDir.value.set(Math.cos(a) * 0.85, Math.max(-1, Math.min(1, e)), 0.42).normalize();
    const day = THREE.MathUtils.smoothstep(e, -0.2, 0.35);       // 0 night .. 1 day
    const dusk = Math.max(0, 1 - Math.abs(e - 0.05) / 0.32);      // sunrise and sunset glow
    const mix3 = (arr, out) => { out.copy(arr[2]).lerp(arr[0], day); return out.lerp(arr[1], dusk * 0.75); };
    const zen = mix3(skyCols.zen, skyDome.material.uniforms.zen.value), hor = mix3(skyCols.hor, skyDome.material.uniforms.hor.value);
    skyDome.material.uniforms.stars.value = 1 - THREE.MathUtils.smoothstep(e, -0.25, 0.05);
    skyDome.material.uniforms.sunCol.value.setRGB(1, 0.92 - dusk * 0.25, 0.78 - dusk * 0.4);
    U.uSunCol.value.copy(skyDome.material.uniforms.sunCol.value);
    U.uDay.value = 0.4 + 0.6 * day;
    mix3(skyCols.tint, U.uSkyTint.value);
    U.uHorizon.value.copy(hor);
    U.uGlowAmt.value = 0.35 * (1 - Math.min(0.8, Math.max(0, U.uSunDir.value.y * 2)));
    U.uTime.value = t / 1000;
    skyDome.position.copy(camera.position);
    clouds.material.color.copy(mix3(skyCols.cloud, skyCols.tmp));
    clouds.material.opacity = 0.35 + 0.53 * day;
    hemi.intensity = 0.5 + 1.5 * day; hemi.color.copy(zen).lerp(skyCols.tmp2.set("#ffffff"), 0.55);
    sunLight.intensity = 1.4 * day; sunLight.position.copy(camera.position).addScaledVector(U.uSunDir.value, 50); sunLight.target.position.copy(camera.position);
    // motes drift around you: pollen by day, glowing fireflies at night
    const night = 1 - day, P = motes.geometry.attributes.position, sd = motes.userData.seed, ts = t / 1000;
    for (let i = 0; i < P.count; i++) {
      const k = sd[i];
      const x = ((k * 7.3 + ts * 0.25 * (1 + (k % 1))) % 40) - 20, z = ((k * 3.9 + ts * 0.18) % 40) - 20, y = (k * 1.7 % 9) + Math.sin(ts * 0.9 + k) * 0.6;
      P.setXYZ(i, me.x + x, me.y - 1 + y, me.z + z);
    }
    P.needsUpdate = true;
    motes.material.color.set(night > 0.5 ? "#d8ff7a" : "#fff6d0");
    motes.material.size = night > 0.5 ? 0.22 : 0.12;
    motes.material.opacity = night > 0.5 ? 0.55 + 0.45 * Math.abs(Math.sin(ts * 2.1)) : 0.35;
    return hor;
  }
  function crack(t, n) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, [0, 0, 0], 0);
    const r = t.r;
    for (let k = 0; k < n; k++) { let x = 8, y = 8; const dx = r() < 0.5 ? -1 : 1, dy = r() < 0.5 ? -1 : 1; for (let s = 0; s < 3 + n / 2; s++) { t.px(x, y, [20, 20, 24], 200); x += r() < 0.6 ? dx : 0; y += r() < 0.6 ? dy : 0; } }
  }
  let clouds = null;
  function makeClouds() {
    const g = new THREE.BoxGeometry(1, 1, 1);
    // lighter on top, a little shadow underneath
    const cc = [], ys = g.attributes.position;
    for (let i = 0; i < ys.count; i++) { const v = ys.getY(i) > 0 ? 1 : 0.82; cc.push(v, v, v * 1.02); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cc, 3));
    const m = new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true, transparent: true, opacity: 0.88, fog: false });
    clouds = new THREE.InstancedMesh(g, m, 60);
    const r = C.mulberry(42), M = new THREE.Matrix4();
    for (let k = 0; k < 60; k++) {
      M.makeScale(6 + r() * 16, 1.4 + r() * 1.2, 5 + r() * 12);
      M.setPosition(r() * W * 1.6 - W * 0.3, 70 + r() * 6, r() * D * 1.6 - D * 0.3);
      clouds.setMatrixAt(k, M);
    }
    scene.add(clouds);
  }
  let selBox = null, crackMesh = null;
  function makeSelection() {
    const e = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004));
    selBox = new THREE.LineSegments(e, new THREE.LineBasicMaterial({ color: "#101018", transparent: true, opacity: 0.7 }));
    selBox.visible = false; scene.add(selBox);
    crackMesh = new THREE.Mesh(new THREE.BoxGeometry(1.01, 1.01, 1.01), new THREE.MeshBasicMaterial({ map: atlasTex, transparent: true, depthWrite: false }));
    crackMesh.visible = false; scene.add(crackMesh);
  }
  function setCrackStage(st) {
    const n = "crack" + st, k = atlas.slot[n];
    const u0 = (k % atlas.cols) / atlas.cols, v1 = 1 - Math.floor(k / atlas.cols) / atlas.rows, du = 1 / atlas.cols, dv = 1 / atlas.rows;
    const uv = crackMesh.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, u0 + (u > 0.5 ? du - 0.001 : 0.001), v1 - dv + (v > 0.5 ? dv - 0.001 : 0.001)); }
    uv.needsUpdate = true;
  }
  function resize() {
    if (!renderer) return;
    const st = $("#bx-stage");
    const w = st.clientWidth, h = st.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix();
  }

  // ---------- light ----------
  const opaque = new Uint8Array(BLOCKS.length);
  const emit = new Uint8Array(BLOCKS.length);
  BLOCKS.forEach((b, i) => { opaque[i] = b.solid && !b.see ? 1 : 0; emit[i] = b.light ? Math.round(6 + b.light * 8) : 0; });
  function computeColTop(x0, z0, x1, z1) {
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      let y = H - 1;
      while (y > 0 && !opaque[world.cells[C.idx(x, y, z)]] && world.cells[C.idx(x, y, z)] !== BY.leaves.id && world.cells[C.idx(x, y, z)] !== BY.water.id) y--;
      colTop[x + W * z] = y;
    }
  }
  // flood both light kinds inside a box (whole world when no box)
  function relight(x0 = 0, y0 = 0, z0 = 0, x1 = W - 1, y1 = H - 1, z1 = D - 1) {
    x0 = Math.max(0, x0); z0 = Math.max(0, z0); y0 = Math.max(0, y0); x1 = Math.min(W - 1, x1); z1 = Math.min(D - 1, z1); y1 = Math.min(H - 1, y1);
    computeColTop(x0, z0, x1, z1);
    const cells = world.cells;
    const q = [];
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      const i = C.idx(x, y, z), v = cells[i];
      const s = opaque[v] ? 0 : y > colTop[x + W * z] ? 15 : 0;
      sky[i] = s; blk[i] = emit[v];
      if (s || emit[v]) q.push(i);
      // light coming in from just outside the box
      if (x === x0 || x === x1 || z === z0 || z === z1 || y === y1 || y === y0) q.push(i);
    }
    // seed border neighbours' light into the queue by pulling
    for (const i of q.slice()) {
      const x = i % W, z = ((i / W) | 0) % D, y = (i / (W * D)) | 0;
      if (opaque[cells[i]]) continue;
      for (const [dx, dy, dz] of N6) {
        const X = x + dx, Y = y + dy, Z = z + dz;
        if (X < 0 || Y < 0 || Z < 0 || X >= W || Y >= H || Z >= D) continue;
        if (X >= x0 && X <= x1 && Y >= y0 && Y <= y1 && Z >= z0 && Z <= z1) continue;
        const j = C.idx(X, Y, Z);
        if (sky[j] - 1 > sky[i]) sky[i] = sky[j] - 1;
        if (blk[j] - 1 > blk[i]) blk[i] = blk[j] - 1;
      }
    }
    let h = 0;
    while (h < q.length) {
      const i = q[h++];
      const x = i % W, z = ((i / W) | 0) % D, y = (i / (W * D)) | 0;
      const s = sky[i], b = blk[i];
      if (s <= 1 && b <= 1) continue;
      for (const [dx, dy, dz] of N6) {
        const X = x + dx, Y = y + dy, Z = z + dz;
        if (X < x0 || Y < y0 || Z < z0 || X > x1 || Y > y1 || Z > z1) continue;
        const j = C.idx(X, Y, Z);
        if (opaque[cells[j]]) continue;
        const drop = cells[j] === BY.leaves.id || cells[j] === BY.water.id ? 2 : 1;
        let up = false;
        const ns = dy === -1 && s === 15 && drop === 1 ? 15 : s - drop;
        if (ns > sky[j]) { sky[j] = ns; up = true; }
        if (b - drop > blk[j]) { blk[j] = b - drop; up = true; }
        if (up) q.push(j);
      }
    }
  }
  const N6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

  // ---------- meshing ----------
  // faces: dir, normal, 4 corners (as unit cube offsets), shade
  const FACES = [
    { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], s: 1.0, t: 0 },
    { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], s: 0.55, t: 2 },
    { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], s: 0.78, t: 1 },
    { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], s: 0.78, t: 1 },
    { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], s: 0.88, t: 1 },
    { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], s: 0.68, t: 1 },
  ];
  const UVS = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const lightCurve = new Float32Array(16);
  for (let l = 0; l < 16; l++) lightCurve[l] = 0.16 + 0.84 * Math.pow(l / 15, 1.6);
  function cellAt(x, y, z) { return x < 0 || z < 0 || x >= W || z >= D || y >= H ? 0 : y < 0 ? BY.bedrock.id : world.cells[x + W * (z + D * y)]; }
  function lightAt(x, y, z) {
    if (x < 0 || z < 0 || x >= W || z >= D || y < 0) return [0, 0];
    if (y >= H) return [15, 0];
    const i = x + W * (z + D * y);
    return [sky[i], blk[i]];
  }
  function buildChunk(cx, cz) {
    const key = cx + "," + cz;
    let ch = chunks.get(key);
    if (!ch) { ch = { solid: null, glass: null }; chunks.set(key, ch); }
    const out = [{ p: [], u: [], c: [], i: [] }, { p: [], u: [], c: [], i: [] }, { p: [], u: [], c: [], i: [] }];
    const x0 = cx * CH, z0 = cz * CH;
    const du = 1 / atlas.cols, dv = 1 / atlas.rows, eps = 0.0008;
    for (let y = 0; y < H; y++) for (let z = z0; z < z0 + CH; z++) for (let x = x0; x < x0 + CH; x++) {
      const v = world.cells[x + W * (z + D * y)];
      if (!v) continue;
      const b = BLOCKS[v];
      if (b.plant) {
        // two crossed cards, a little shorter than a block, nudged per cell so fields don't look gridded
        const o = out[0], L = lightAt(x, y, z), k = atlas.slot[b.tex[0]] || 0;
        const u0 = (k % atlas.cols) * du, v1 = 1 - Math.floor(k / atlas.cols) * dv;
        const j = ((x * 73856093) ^ (z * 19349663)) >>> 0, ox = ((j & 7) - 3.5) * 0.04, oz = (((j >> 3) & 7) - 3.5) * 0.04, ht = 0.75 + ((j >> 6) & 3) * 0.06;
        const sl = lightCurve[L[0]] * 0.92, bl2 = (L[1] ? lightCurve[L[1]] * 1.08 : 0.12) * 0.92;
        for (const [ax, az, bx, bz] of [[0.15, 0.15, 0.85, 0.85], [0.15, 0.85, 0.85, 0.15]]) {
          const base = o.p.length / 3;
          o.p.push(x + ax + ox, y, z + az + oz, x + bx + ox, y, z + bz + oz, x + bx + ox, y + ht, z + bz + oz, x + ax + ox, y + ht, z + az + oz);
          o.u.push(u0 + eps, v1 - dv + eps, u0 + du - eps, v1 - dv + eps, u0 + du - eps, v1 - eps, u0 + eps, v1 - eps);
          const tn = b.key === "tuft" ? 1 + hueMap[x + W * z] : 0;
          for (let q = 0; q < 4; q++) o.c.push(sl, bl2, 4 + 8 * 4, tn);
          o.i.push(base, base + 1, base + 2, base, base + 2, base + 3, base, base + 2, base + 1, base, base + 3, base + 2);
        }
        continue;
      }
      const isGlass = b.see === "glass" || b.see === "water";
      for (let f = 0; f < 6; f++) {
        const F = FACES[f];
        const nx = x + F.n[0], ny = y + F.n[1], nz = z + F.n[2];
        const nv = cellAt(nx, ny, nz);
        if (nv && opaque[nv]) continue;
        if (nv === v && (isGlass || b.see === "leaves")) continue;
        if (b.see === "water" && nv && nv !== v && !BLOCKS[nv].see) continue;
        if (b.see === "water" && f !== 0 && nv === 0 && false) continue;
        const isWater = b.see === "water";
        const o = out[isWater ? 2 : isGlass ? 1 : 0];
        const kind = b.see === "leaves" ? 1 : isWater ? (f === 0 && nv !== v ? 3 : 2) : 0;
        const base = o.p.length / 3;
        const tex = b.tex[F.t], k = atlas.slot[tex] || 0;
        const u0 = (k % atlas.cols) * du, v1 = 1 - Math.floor(k / atlas.cols) * dv;
        const glow = b.light ? 0.45 + 0.55 * b.light : 0;
        const wtop = b.see === "water" && f === 0 && nv !== v ? -0.12 : 0;
        // 4th value: climate tint (1..2) for grass and leaves, water depth (negative) for water
        let tw = 0;
        if (isWater) { let dd = 0; while (dd < 8 && y - dd - 1 > 0 && world.cells[x + W * (z + D * (y - dd - 1))] === v) dd++; tw = -1 - dd; }
        const tint = !isWater && (v === BY.grass.id || v === BY.leaves.id);
        for (let c = 0; c < 4; c++) {
          const cc = F.c[c];
          o.p.push(x + cc[0], y + cc[1] + (cc[1] ? wtop : 0), z + cc[2]);
          o.u.push(u0 + (UVS[c][0] ? du - eps : eps), v1 - dv + (UVS[c][1] ? dv - eps : eps));
          // smooth light + ambient occlusion from the 4 cells around this corner
          let s = 0, bl = 0, n = 0, occ = 0;
          if (tint) tw = 1 + hueMap[Math.min(W - 1, x + cc[0]) + W * Math.min(D - 1, z + cc[2])];
          const sx = cc[0] ? 1 : -1, sy = cc[1] ? 1 : -1, sz = cc[2] ? 1 : -1;
          const axes = F.n[0] ? [[0, sy, 0], [0, 0, sz]] : F.n[1] ? [[sx, 0, 0], [0, 0, sz]] : [[sx, 0, 0], [0, sy, 0]];
          const pts = [[0, 0, 0], axes[0], axes[1], [axes[0][0] + axes[1][0], axes[0][1] + axes[1][1], axes[0][2] + axes[1][2]]];
          let side1 = false, side2 = false;
          for (let q = 0; q < 4; q++) {
            const X = nx + pts[q][0], Y = ny + pts[q][1], Z = nz + pts[q][2];
            const cv2 = cellAt(X, Y, Z);
            if (opaque[cv2]) { if (q === 1) side1 = true; if (q === 2) side2 = true; if (q) occ++; continue; }
            if (X < 0 || Z < 0 || X >= W || Z >= D || Y < 0) { n++; continue; }
            if (Y >= H) { s += 15; n++; continue; }
            const li = X + W * (Z + D * Y); s += sky[li]; bl += blk[li]; n++;
          }
          if (side1 && side2) occ = 3;
          const ls = n ? s / n : 0, lb = n ? bl / n : 0;
          const ao = F.s * (1 - occ * 0.2);
          let sl = lightCurve[Math.round(ls)] * ao, bl2 = (lb > 0.5 ? lightCurve[Math.round(lb)] * 1.08 : 0.12) * ao;
          if (glow) { sl = Math.max(sl, glow); bl2 = Math.max(bl2, glow * 1.1); }
          o.c.push(sl, bl2, f + 8 * kind, tw);
        }
        o.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    for (let m = 0; m < 3; m++) {
      const name = m === 2 ? "water" : m ? "glass" : "solid";
      const old = ch[name];
      if (old) { scene.remove(old); old.geometry.dispose(); ch[name] = null; }
      const o = out[m];
      if (!o.i.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(o.p, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(o.u, 2));
      g.setAttribute("lt", new THREE.Float32BufferAttribute(o.c, 4));
      g.setIndex(o.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(o.i, 1) : new THREE.Uint16BufferAttribute(o.i, 1));
      g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, m === 2 ? matWater : m ? matGlass : matSolid);
      if (m) mesh.renderOrder = m === 2 ? 3 : 2;
      mesh.visible = Math.hypot((cx + 0.5) * CH - me.x, (cz + 0.5) * CH - me.z) < QL().cull;
      scene.add(mesh);
      ch[name] = mesh;
    }
    ch.dirty = false;
  }
  function rebuildAll() {
    if (!world || !scene) return;
    sky = new Uint8Array(W * H * D); blk = new Uint8Array(W * H * D); colTop = new Int16Array(W * D);
    hueMap = new Float32Array(W * D);
    const S = world.seed & 0xffff;
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) { const [wa, we] = C.climate(x, z, S); hueMap[x + W * z] = C.hueOf(wa, we); }
    relight();
    for (let cz = 0; cz < NCZ; cz++) for (let cx = 0; cx < NCX; cx++) { const key = cx + "," + cz; const ch = chunks.get(key) || { solid: null, glass: null }; ch.dirty = true; chunks.set(key, ch); }
  }
  // a cell changed: relight around it and rebuild touched chunks
  const dirtyBoxes = [];
  function setCell(i, v, remote) {
    if (world.cells[i] === v) return;
    const was = world.cells[i];
    world.setI(i, v);
    const x = i % W, z = ((i / W) | 0) % D, y = (i / (W * D)) | 0;
    if (remote && v === 0 && was && onScreenish(x, y, z)) burst(x, y, z, was);
    dirtyBoxes.push([x, y, z]);
    if (myPlot >= 0 && C.plotAt(x, y, z) === myPlot) persistBase();
    wildCheck(i, v);
    if (ghost) ghost.key = "";
  }
  function flushDirty() {
    if (!dirtyBoxes.length || !sky) return;
    const R = 15;
    let x0 = W, y0 = H, z0 = D, x1 = 0, y1 = 0, z1 = 0;
    for (const [x, y, z] of dirtyBoxes) { x0 = Math.min(x0, x - R); x1 = Math.max(x1, x + R); y0 = Math.min(y0, y - R); y1 = Math.max(y1, y + R); z0 = Math.min(z0, z - R); z1 = Math.max(z1, z + R); }
    // spread-out changes: relight each separately
    if ((x1 - x0) * (z1 - z0) > 90 * 90) for (const [x, y, z] of dirtyBoxes) relight(x - R, 0, z - R, x + R, H - 1, z + R);
    else relight(x0, 0, z0, x1, H - 1, z1);
    const cx0 = Math.max(0, Math.floor((x0) / CH)), cx1 = Math.min(NCX - 1, Math.floor(x1 / CH)), cz0 = Math.max(0, Math.floor(z0 / CH)), cz1 = Math.min(NCZ - 1, Math.floor(z1 / CH));
    // rebuild the chunks right at the edit first, the rest of the light box after
    for (const [x, , z] of dirtyBoxes) for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cx = Math.floor((x + dx) / CH), cz = Math.floor((z + dz) / CH);
      if (cx >= 0 && cz >= 0 && cx < NCX && cz < NCZ) { const ch = chunks.get(cx + "," + cz); if (ch) ch.now = true; }
    }
    for (let cz = cz0; cz <= cz1; cz++) for (let cx = cx0; cx <= cx1; cx++) { const ch = chunks.get(cx + "," + cz); if (ch) ch.dirty = true; }
    dirtyBoxes.length = 0;
  }
  function buildSome(budgetMs) {
    const t0 = performance.now();
    // urgent ones (where you just edited) first
    for (const [key, ch] of chunks) if (ch.now) { const [cx, cz] = key.split(",").map(Number); ch.now = false; buildChunk(cx, cz); }
    const pcx = me.x / CH, pcz = me.z / CH;
    const list = [];
    for (const [key, ch] of chunks) if (ch.dirty) { const [cx, cz] = key.split(",").map(Number); list.push([(cx + 0.5 - pcx) ** 2 + (cz + 0.5 - pcz) ** 2, cx, cz]); }
    list.sort((a, b) => a[0] - b[0]);
    let n = 0;
    for (const [, cx, cz] of list) { buildChunk(cx, cz); n++; if (performance.now() - t0 > budgetMs) break; }
    return list.length - n;
  }

  // the bigger map: chunks past the fog aren't drawn at all
  // ---------- graphics quality: picks itself from the frame rate ----------
  // School laptops and phones start lower; the level steps down when frames run slow and
  // creeps back up when they're smooth. A level that ran slow isn't tried again for a while.
  const QLEVELS = [
    { pr: 0.7, far: 78, cull: 98 },
    { pr: 0.9, far: 96, cull: 118 },
    { pr: 1.15, far: 118, cull: 146 },
    { pr: 1.5, far: 136, cull: 164 },
  ];
  const coarse = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
  const QMAX = coarse ? 2 : 3;
  let qLevel = (() => {
    try { const v = +localStorage.getItem("rarefy.bxq"); if (v >= 1 && v <= QLEVELS.length) return Math.min(QMAX, v - 1); } catch (_) {}
    return coarse || (navigator.hardwareConcurrency || 4) <= 4 ? 1 : 2;
  })();
  const qFailed = new Array(QLEVELS.length).fill(0);
  let qN = 0, qSum = 0, qGood = 0, qLast = 0;
  const QL = () => QLEVELS[qLevel];
  function qualityRatio() { return Math.min(QL().pr, window.devicePixelRatio || 1); }
  function setQuality(l) {
    l = Math.max(0, Math.min(QMAX, l));
    if (l === qLevel) return;
    qLevel = l;
    try { localStorage.setItem("rarefy.bxq", String(l + 1)); } catch (_) {}
    if (renderer) { renderer.setPixelRatio(qualityRatio()); resize(); }
    if (scene) { scene.fog.far = QL().far; scene.fog.near = QL().far * 0.38; }
    cullChunks();
  }
  function trackQuality(ms, busy) {
    if (busy || ms > 250 || document.hidden) { qN = qSum = 0; return; }
    qN++; qSum += ms;
    if (qN < 90) return;
    const avg = qSum / qN, now = performance.now();
    qN = qSum = 0;
    if (avg > 26 && qLevel > 0) { qFailed[qLevel] = now; qGood = 0; setQuality(qLevel - 1); qLast = now; }
    else if (avg < 18.5) {
      qGood++;
      if (qGood >= 4 && qLevel < QMAX && now - qFailed[qLevel + 1] > 120e3 && now - qLast > 8e3) { qGood = 0; setQuality(qLevel + 1); qLast = now; }
    } else qGood = 0;
  }
  function cullChunks() {
    const CULL = QL().cull;
    for (const [key, ch] of chunks) {
      const [cx, cz] = key.split(",").map(Number);
      const on = Math.hypot((cx + 0.5) * CH - me.x, (cz + 0.5) * CH - me.z) < CULL;
      for (const m of [ch.solid, ch.glass, ch.water]) if (m) m.visible = on;
    }
  }

  // ---------- particles ----------
  const parts = [];
  let partMesh = null;
  function burst(x, y, z, v) {
    if (!partMesh) {
      partMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ vertexColors: false }), 200);
      partMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      partMesh.count = 0; scene.add(partMesh);
    }
    const col = avgColor(v);
    for (let k = 0; k < 10; k++) parts.push({ x: x + 0.2 + Math.random() * 0.6, y: y + 0.2 + Math.random() * 0.6, z: z + 0.2 + Math.random() * 0.6, vx: (Math.random() - 0.5) * 3, vy: 1 + Math.random() * 3, vz: (Math.random() - 0.5) * 3, t: 0.6 + Math.random() * 0.4, c: col });
    if (parts.length > 200) parts.splice(0, parts.length - 200);
  }
  const colCache = {};
  function avgColor(v) {
    if (colCache[v]) return colCache[v];
    const b = BLOCKS[v], k = atlas.slot[b.tex[1]];
    const g = atlas.canvas.getContext("2d").getImageData((k % atlas.cols) * 16, Math.floor(k / atlas.cols) * 16, 16, 16).data;
    let r = 0, gg = 0, bb = 0, n = 0;
    for (let i = 0; i < g.length; i += 4) if (g[i + 3] > 100) { r += g[i]; gg += g[i + 1]; bb += g[i + 2]; n++; }
    return (colCache[v] = new THREE.Color(`rgb(${Math.round(r / Math.max(1, n))},${Math.round(gg / Math.max(1, n))},${Math.round(bb / Math.max(1, n))})`));
  }
  const M4 = () => new THREE.Matrix4();
  let _m = null;
  function stepParts(dt) {
    if (!partMesh) return;
    _m = _m || M4();
    let n = 0;
    for (let k = parts.length - 1; k >= 0; k--) {
      const p = parts[k];
      p.t -= dt; if (p.t <= 0) { parts.splice(k, 1); continue; }
      p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (opaque[cellAt(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))]) { p.vy = Math.abs(p.vy) * 0.3; p.y += 0.05; p.vx *= 0.5; p.vz *= 0.5; }
    }
    for (const p of parts) { if (n >= 200) break; _m.makeScale(p.t + 0.2, p.t + 0.2, p.t + 0.2); _m.setPosition(p.x, p.y, p.z); partMesh.setMatrixAt(n, _m); partMesh.setColorAt(n, p.c); n++; }
    partMesh.count = n;
    partMesh.instanceMatrix.needsUpdate = true;
    if (partMesh.instanceColor) partMesh.instanceColor.needsUpdate = true;
  }
  function onScreenish(x, y, z) { return Math.abs(x - me.x) < 40 && Math.abs(z - me.z) < 40; }

  // ---------- avatars ----------
  const LOOK_COL = { classic: "#5b7cff", mint: "#36c9a0", sunset: "#ff8a4c", party: "#5b7cff", bubblegum: "#ff7ac8", miner: "#6f8aa8", midnight: "#2c2a4a", tophat: "#5b7cff", gold: "#f2c14e", crown: "#8a5cff", wizard: "#3e57c9", halo: "#f4f1ff", prism: "#c77dff" };
  function faceTex(col) {
    const c = document.createElement("canvas"); c.width = c.height = 16;
    const g = c.getContext("2d");
    g.fillStyle = col; g.fillRect(0, 0, 16, 16);
    g.fillStyle = "#1b1446"; g.fillRect(2, 4, 12, 7);
    g.fillStyle = "#7ff6ff"; g.fillRect(4, 6, 2, 3); g.fillRect(10, 6, 2, 3);
    g.fillStyle = "#ff6ad5"; g.fillRect(7, 0, 2, 2);
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function makeAvatar(look) {
    const col = LOOK_COL[look] || LOOK_COL.classic;
    const g = new THREE.Group();
    const body = new THREE.MeshLambertMaterial({ color: col });
    const dark = new THREE.MeshLambertMaterial({ color: new THREE.Color(col).multiplyScalar(0.72) });
    const face = new THREE.MeshLambertMaterial({ map: faceTex(col) });
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), [body, body, body, body, body, face]);
    head.position.y = 1.45;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.66, 0.36), body); torso.position.y = 0.9;
    const mk = (w, h, d, m) => { const geo = new THREE.BoxGeometry(w, h, d); geo.translate(0, -h / 2, 0); return new THREE.Mesh(geo, m); };
    const armL = mk(0.2, 0.62, 0.2, dark), armR = mk(0.2, 0.62, 0.2, dark);
    armL.position.set(-0.41, 1.2, 0); armR.position.set(0.41, 1.2, 0);
    const legL = mk(0.24, 0.58, 0.26, dark), legR = mk(0.24, 0.58, 0.26, dark);
    legL.position.set(-0.15, 0.58, 0); legR.position.set(0.15, 0.58, 0);
    const held = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), matHeld);
    held.position.set(0, -0.6, 0.18); held.visible = false; armR.add(held);
    g.add(head, torso, armL, armR, legL, legR);
    g.userData = { head, armL, armR, legL, legR, held, mats: [body, dark, face] };
    return g;
  }
  function cubeUV(geo, v) {
    const b = BLOCKS[v]; if (!b) return;
    const uv = geo.attributes.uv, du = 1 / atlas.cols, dv = 1 / atlas.rows;
    // BoxGeometry face order: +x -x +y -y +z -z, 4 verts each
    const faceTex = [b.tex[1], b.tex[1], b.tex[0], b.tex[2], b.tex[1], b.tex[1]];
    for (let f = 0; f < 6; f++) {
      const k = atlas.slot[faceTex[f]] || 0, u0 = (k % atlas.cols) * du, v1 = 1 - Math.floor(k / atlas.cols) * dv;
      for (let j = 0; j < 4; j++) { const i = f * 4 + j; const u = uv.getX(i), vv = uv.getY(i); uv.setXY(i, u0 + u * du, v1 - dv + vv * dv); }
    }
    uv.needsUpdate = true;
  }
  function setHeld(o) {
    if (!o.mesh) return;
    const h = o.mesh.userData.held;
    if (!o.held) { h.visible = false; return; }
    h.geometry.dispose(); h.geometry = new THREE.BoxGeometry(0.28, 0.28, 0.28); cubeUV(h.geometry, o.held); h.visible = true;
  }
  // a name tag, with an optional speech bubble above it (wrapped to 3 lines)
  function wrapLines(g, text, max, lines) {
    const out = [], words = String(text).split(" ");
    let cur = "";
    for (const w of words) {
      const t = cur ? cur + " " + w : w;
      if (g.measureText(t).width <= max || !cur) cur = t; else { out.push(cur); cur = w; }
      if (out.length === lines) break;
    }
    if (out.length < lines && cur) out.push(cur);
    if (out.join(" ").length < String(text).length) { let l = out[out.length - 1]; while (l.length > 1 && g.measureText(l + "…").width > max) l = l.slice(0, -1); out[out.length - 1] = l + "…"; }
    return out;
  }
  function tagSprite(text, sub, dim) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 256;
    const g = c.getContext("2d");
    g.textAlign = "center";
    if (sub) {
      g.font = "bold 30px system-ui, sans-serif";
      const lines = wrapLines(g, sub, 440, 3);
      const w = Math.min(480, Math.max(...lines.map((l) => g.measureText(l).width)) + 30), h = lines.length * 36 + 14, top = 150 - h;
      g.fillStyle = "rgba(255,255,255,0.96)"; roundRect(g, 256 - w / 2, top, w, h, 14); g.fill();
      g.beginPath(); g.moveTo(244, top + h); g.lineTo(256, top + h + 10); g.lineTo(268, top + h); g.fill();
      g.fillStyle = "#1b1b2a"; lines.forEach((l, j) => g.fillText(l, 256, top + 36 + j * 36));
    }
    g.font = "bold 30px system-ui, sans-serif";
    const label = dim ? "📶 " + text : text;
    const w = Math.min(300, g.measureText(label).width + 22);
    g.fillStyle = dim ? "rgba(60,60,70,0.55)" : "rgba(10,10,20,0.6)"; roundRect(g, 256 - w / 2, 172, w, 42, 10); g.fill();
    g.fillStyle = dim ? "#c8c8d0" : "#ffffff"; g.fillText(label, 256, 203, 290);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: true, transparent: true }));
    s.scale.set(4.0, 2.0, 1);
    s.center.set(0.5, 0.2);
    return s;
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function setTag(o) {
    if (o.tag) { o.mesh.remove(o.tag); o.tag.material.map.dispose(); o.tag.material.dispose(); }
    o.tag = tagSprite(o.name, o.bubble && performance.now() - o.bubbleAt < bubbleMs(o.bubble) ? o.bubble : "", o.away);
    o.tag.position.y = 2.05;
    o.mesh.add(o.tag);
  }
  function addOther(p) {
    const o = { id: p.id, name: p.name, look: p.look, x: p.x, y: p.y, z: p.z, tx: p.x, ty: p.y, tz: p.z, yaw: p.yaw || 0, tyaw: p.yaw || 0, pitch: 0, held: p.held || 0, walk: 0, bubble: "", bubbleAt: 0, plot: p.plot == null ? -1 : p.plot, away: !!p.away, buf: [], emote: "", emoteAt: 0, floats: [] };
    o.buf.push({ t: performance.now(), x: o.x, y: o.y, z: o.z, yaw: o.yaw, pitch: 0 });
    if (scene) { o.mesh = makeAvatar(o.look); scene.add(o.mesh); setTag(o); setHeld(o); }
    others.set(p.id, o);
    if (panel === "people") renderPeople();
  }
  function dropAvatar(o) { if (o.mesh && scene) scene.remove(o.mesh); for (const f of o.floats || []) { if (f.s.parent) f.s.parent.remove(f.s); f.s.material.map.dispose(); f.s.material.dispose(); } }
  const bubbleMs = (t) => Math.min(9000, 3500 + String(t || "").length * 70);
  // Snapshot interpolation: positions are drawn ~160 ms in the past, between
  // two real samples, so movement stays smooth however unevenly packets arrive.
  const INTERP_MS = 160;
  function pushSample(o, x, y, z, yaw, pitch) {
    const now = performance.now(), b = o.buf, lastS = b[b.length - 1];
    // after standing still, start the move from "just now" rather than gliding from long ago
    if (lastS && now - lastS.t > 250) b.push({ t: now - 100, x: lastS.x, y: lastS.y, z: lastS.z, yaw: lastS.yaw, pitch: lastS.pitch });
    // a big jump is a teleport: snap there instead of sliding across the map
    if (lastS && Math.hypot(x - lastS.x, z - lastS.z) > 12) { b.length = 0; o.x = x; o.y = y; o.z = z; o.yaw = yaw; b.push({ t: now - INTERP_MS - 1, x, y, z, yaw, pitch }); }
    b.push({ t: now, x, y, z, yaw, pitch });
    while (b.length > 2 && b[1].t < now - INTERP_MS - 400) b.shift();
    if (b.length > 30) b.splice(0, b.length - 30);
    o.tx = x; o.ty = y; o.tz = z; o.tyaw = yaw;
  }
  function sampleAt(o, t) {
    const b = o.buf;
    if (!b.length) return null;
    if (t <= b[0].t) return b[0];
    for (let j = b.length - 1; j > 0; j--) {
      const a = b[j - 1], c = b[j];
      if (t >= a.t && t <= c.t) {
        const f = c.t > a.t ? (t - a.t) / (c.t - a.t) : 1;
        let dy = c.yaw - a.yaw; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
        return { x: a.x + (c.x - a.x) * f, y: a.y + (c.y - a.y) * f, z: a.z + (c.z - a.z) * f, yaw: a.yaw + dy * f, pitch: a.pitch + (c.pitch - a.pitch) * f };
      }
    }
    // ran out of samples (a late packet): keep going a little, then wait
    const c = b[b.length - 1], a = b.length > 1 ? b[b.length - 2] : c, span = c.t - a.t;
    const ahead = Math.min(t - c.t, 60);
    if (span > 0 && span < 300 && ahead > 0) { const f = ahead / span; return { x: c.x + (c.x - a.x) * f, y: c.y, z: c.z + (c.z - a.z) * f, yaw: c.yaw, pitch: c.pitch }; }
    return c;
  }
  // a little emoji that floats up from someone's head
  function showFloat(o, icon) {
    if (!scene) return;
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"); g.font = "96px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(icon, 64, 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
    s.scale.set(0.8, 0.8, 1); s.renderOrder = 5;
    const host = o.mesh || o;
    if (!host.add) return;
    s.position.set(0.75 + Math.random() * 0.25, 1.7, 0);
    host.add(s);
    (o.floats = o.floats || []).push({ s, at: performance.now() });
  }
  function stepFloats(o, now) {
    if (!o.floats || !o.floats.length) return;
    o.floats = o.floats.filter((f) => {
      const k = (now - f.at) / 1800;
      if (k >= 1) { if (f.s.parent) f.s.parent.remove(f.s); f.s.material.map.dispose(); f.s.material.dispose(); return false; }
      f.s.position.y = 1.7 + k * 1.0; f.s.material.opacity = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      const sc = 0.5 + Math.min(1, k * 6) * 0.35; f.s.scale.set(sc, sc, 1);
      return true;
    });
  }
  // emote poses, layered on top of the walk cycle. Returns true while it plays.
  const EMOTE_MS = { wave: 2200, dance: 4200, cheer: 2200, hop: 1600, laugh: 2200, heart: 1800, wow: 1600, sit: 600000 };
  function poseEmote(u, mesh, e, ms) {
    if (!e || ms > EMOTE_MS[e]) return false;
    const s = ms / 1000;
    if (e === "wave") { u.armR.rotation.x = Math.PI; u.armR.rotation.z = -0.35 + Math.sin(s * 14) * 0.35; }
    else if (e === "cheer") { u.armL.rotation.x = u.armR.rotation.x = Math.PI - 0.2 + Math.sin(s * 12) * 0.15; u.armL.rotation.z = 0.3; u.armR.rotation.z = -0.3; mesh.position.y += Math.abs(Math.sin(s * 6)) * 0.25; }
    else if (e === "dance") { const b = Math.sin(s * 9); mesh.position.y += Math.abs(b) * 0.15; mesh.rotation.y += Math.sin(s * 4.5) * 0.5; u.armL.rotation.x = Math.PI * 0.8 + b * 0.4; u.armR.rotation.x = Math.PI * 0.8 - b * 0.4; u.legL.rotation.x = b * 0.4; u.legR.rotation.x = -b * 0.4; u.head.rotation.z = b * 0.15; }
    else if (e === "hop") { mesh.position.y += Math.max(0, Math.sin(s * 11)) * 0.55; u.armL.rotation.z = 0.5; u.armR.rotation.z = -0.5; }
    else if (e === "laugh") { u.head.rotation.x = -0.3 + Math.sin(s * 22) * 0.12; mesh.position.y += Math.abs(Math.sin(s * 22)) * 0.05; u.armL.rotation.x = u.armR.rotation.x = -0.5; }
    else if (e === "heart" || e === "wow") { u.armL.rotation.x = u.armR.rotation.x = -1.2; u.armL.rotation.z = -0.25; u.armR.rotation.z = 0.25; u.head.rotation.x = e === "wow" ? -0.25 : 0.1; }
    else if (e === "sit") { mesh.position.y -= 0.55; u.legL.rotation.x = u.legR.rotation.x = -Math.PI / 2; u.armL.rotation.x = u.armR.rotation.x = -0.3; }
    return true;
  }
  function resetPose(u) { u.armL.rotation.z = u.armR.rotation.z = 0; u.head.rotation.z = 0; }
  function stepOthers(dt) {
    const now = performance.now(), rt = now - INTERP_MS;
    for (const o of others.values()) {
      if (!o.mesh) { o.mesh = makeAvatar(o.look); scene.add(o.mesh); setTag(o); setHeld(o); }
      const ox = o.x, oy = o.y, oz = o.z;
      const smp = o.away ? null : sampleAt(o, rt);
      // ease toward the sample, so a late packet never shows as a jerk backwards
      if (smp) {
        const k = Math.min(1, dt * 18), far = Math.hypot(smp.x - o.x, smp.z - o.z) > 6;
        o.x = far ? smp.x : o.x + (smp.x - o.x) * k; o.y = far ? smp.y : o.y + (smp.y - o.y) * k; o.z = far ? smp.z : o.z + (smp.z - o.z) * k;
        o.yaw = smp.yaw; o.pitch = smp.pitch;
      }
      const sp = Math.hypot(o.x - ox, o.z - oz) / Math.max(dt, 1e-3);
      const air = Math.abs(o.y - oy) / Math.max(dt, 1e-3) > 1.5;
      o.walk += dt * Math.min(10, sp * 2.2);
      const sw = air ? 0.5 : Math.sin(o.walk) * Math.min(0.7, sp * 0.18);
      const u = o.mesh.userData;
      resetPose(u);
      u.legL.rotation.x = sw; u.legR.rotation.x = air ? -0.3 : -sw; u.armL.rotation.x = air ? -0.6 : -sw; u.armR.rotation.x = (air ? -0.6 : sw) - (o.held ? 0.5 : 0);
      u.head.rotation.x = -(o.pitch || 0) * 0.6;
      o.mesh.position.set(o.x, o.y, o.z);
      o.mesh.rotation.y = o.yaw + Math.PI;
      // an emote plays until it ends or they walk off
      if (o.emote && (sp > 1.2 || !poseEmote(u, o.mesh, o.emote, now - o.emoteAt))) o.emote = "";
      // a gentle fade for someone whose connection dropped
      const fade = o.away ? 0.45 : 1;
      if (u.fade !== fade) { u.fade = fade; for (const m of u.mats) { m.transparent = fade < 1; m.opacity = fade; } }
      if (o.bubble && now - o.bubbleAt > bubbleMs(o.bubble)) { o.bubble = ""; setTag(o); }
      stepFloats(o, now);
    }
  }

  // ---------- physics and controls ----------
  const keys = {};
  let pointerLocked = false, touch = false, mode = "break";
  let stick = { x: 0, y: 0, id: null }, look = { id: null, x: 0, y: 0, moved: 0, t: 0 };
  const HW = 0.3, HGT = 1.8, EYE = 1.62;
  function solidAt(x, y, z) { const v = cellAt(Math.floor(x), Math.floor(y), Math.floor(z)); return BLOCKS[v].solid; }
  function collides(x, y, z) {
    for (const cx of [x - HW, x + HW]) for (const cz of [z - HW, z + HW]) for (const cy of [y, y + 0.9, y + HGT - 0.01]) if (solidAt(cx, cy, cz)) return true;
    return false;
  }
  function stepMe(dt) {
    if (!world) return;
    dt = Math.min(dt, 0.05);
    let fx = 0, fz = 0;
    if (panel === "" || panel === "reveal") {
      if (keys.w || keys.arrowup) fz += 1;
      if (keys.s || keys.arrowdown) fz -= 1;
      if (keys.a || keys.arrowleft) fx -= 1;
      if (keys.d || keys.arrowright) fx += 1;
    }
    if (stick.id != null) { fx += stick.x; fz += -stick.y; }
    const len = Math.hypot(fx, fz);
    if (len > 1) { fx /= len; fz /= len; }
    const sprint = keys.shift ? 1.45 : 1;
    const inW = cellAt(Math.floor(me.x), Math.floor(me.y + 0.4), Math.floor(me.z)) === BY.water.id;
    me.inWater = inW;
    const sp = (inW ? 3 : 4.6) * sprint;
    const sin = Math.sin(me.yaw), cos = Math.cos(me.yaw);
    // yaw 0 looks toward -z
    const wx = (fx * cos - fz * sin) * sp, wz = (-fx * sin - fz * cos) * sp;
    const acc = me.onGround ? 14 : 5;
    me.vx += (wx - me.vx) * Math.min(1, acc * dt);
    me.vz += (wz - me.vz) * Math.min(1, acc * dt);
    const jump = (keys[" "] || jumpHeld) && (panel === "" || panel === "reveal");
    if (inW) { me.vy -= 9 * dt; if (jump) me.vy = Math.min(me.vy + 30 * dt, 3.2); me.vy *= 0.92; }
    else { me.vy -= 28 * dt; if (jump && me.onGround) { me.vy = 8.6; me.onGround = false; } }
    me.vy = Math.max(me.vy, -40);
    // auto-jump onto a one-block step while walking into it
    const tryAuto = me.onGround && len > 0.2;
    // move per axis
    let nx = me.x + me.vx * dt;
    if (collides(nx, me.y, me.z)) {
      if (tryAuto && !collides(nx, me.y + 1.05, me.z) && !collides(me.x, me.y + 1.05, me.z)) { me.vy = 8.0; me.onGround = false; }
      nx = me.x; me.vx = 0;
    }
    me.x = nx;
    let nz = me.z + me.vz * dt;
    if (collides(me.x, me.y, nz)) {
      if (tryAuto && !collides(me.x, me.y + 1.05, nz) && !collides(me.x, me.y + 1.05, me.z)) { me.vy = 8.0; me.onGround = false; }
      nz = me.z; me.vz = 0;
    }
    me.z = nz;
    let ny = me.y + me.vy * dt;
    me.onGround = false;
    if (collides(me.x, ny, me.z)) {
      if (me.vy < 0) { ny = Math.floor(ny) + 1; me.onGround = true; if (collides(me.x, ny, me.z)) ny = me.y; }
      else ny = me.y;
      me.vy = 0;
    }
    me.y = ny;
    me.x = Math.max(0.4, Math.min(W - 0.4, me.x)); me.z = Math.max(0.4, Math.min(D - 0.4, me.z));
    if (me.y < -10) warp("home");
  }

  // voxel ray: first solid-ish block hit, and the empty cell before it
  function ray(maxD) {
    const ox = me.x, oy = me.y + EYE, oz = me.z;
    const dx = -Math.sin(me.yaw) * Math.cos(me.pitch), dy = Math.sin(me.pitch), dz = -Math.cos(me.yaw) * Math.cos(me.pitch);
    let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
    const sx = Math.sign(dx), sy = Math.sign(dy), sz = Math.sign(dz);
    const tdx = Math.abs(1 / dx), tdy = Math.abs(1 / dy), tdz = Math.abs(1 / dz);
    let tx = (sx > 0 ? x + 1 - ox : ox - x) * tdx, ty = (sy > 0 ? y + 1 - oy : oy - y) * tdy, tz = (sz > 0 ? z + 1 - oz : oz - z) * tdz;
    let px = x, py = y, pz = z, t = 0;
    while (t <= maxD) {
      const v = cellAt(x, y, z);
      if (v && v !== BY.water.id) return { x, y, z, v, px, py, pz, t };
      px = x; py = y; pz = z;
      if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; } else if (ty < tz) { y += sy; t = ty; ty += tdy; } else { z += sz; t = tz; tz += tdz; }
    }
    return null;
  }

  // ---------- breaking and building ----------
  let target = null, mining = { x: -1, y: -1, z: -1, t: 0, need: 0 }, breakHeld = false, placeHeld = false, jumpHeld = false, lastPlace = 0;
  function heldId() { const s = SV.inv[SV.sel]; return s ? s[0] : 0; }
  function canEditLocal(x, y, z) {
    const k = C.plotAt(x, y, z);
    if (k >= 0) return k === myPlot;
    if (C.inTown(x, z)) return false;
    if (C.inGrid(x, z)) return false;
    return true;
  }
  function whyNot(x, y, z) {
    const k = C.plotAt(x, y, z);
    if (k >= 0 && k !== myPlot) return `That's ${esc((plots[k] && plots[k].name) || "someone")}'s plot.`;
    if (C.inTown(x, z)) return "The town square is protected.";
    return "Build on your own plot, or out in the wild.";
  }
  function stepMining(dt) {
    if (ghost) { target = null; selBox.visible = false; crackMesh.visible = false; mining.x = -1; breakRing(0); if (preview) preview.visible = false; return; }
    target = joined && (panel === "" || panel === "reveal") ? ray(REACH) : null;
    if (target) {
      const b = BLOCKS[target.v];
      selBox.visible = true; selBox.position.set(target.x + 0.5, target.y + 0.5, target.z + 0.5);
      if (b.use && !useNear) renderPrompt(b);
    } else selBox.visible = false;
    const breaking = breakHeld && target;
    if (!breaking) { mining.x = -1; crackMesh.visible = false; breakRing(0); stepPreview(); return; }
    if (preview) preview.visible = false;
    const b = BLOCKS[target.v];
    if (b.fixed || b.cat === "fixed") { if (b.use) { breakHeld = false; useBlock(b.use); } else toastOnce("That can't be broken."); return; }
    if (!canEditLocal(target.x, target.y, target.z)) { toastOnce(whyNot(target.x, target.y, target.z)); return; }
    if (mining.x !== target.x || mining.y !== target.y || mining.z !== target.z) mining = { x: target.x, y: target.y, z: target.z, t: 0, need: b.hard };
    mining.t += dt;
    const st = Math.min(3, 1 + Math.floor((mining.t / mining.need) * 3));
    if (st !== mining.st) { mining.st = st; setCrackStage(st); }
    crackMesh.visible = true; crackMesh.position.set(target.x + 0.5, target.y + 0.5, target.z + 0.5);
    breakRing(Math.min(1, mining.t / mining.need));
    swing = Math.max(swing, 0.5);
    if (mining.t >= mining.need) {
      const { x, y, z } = mining, i = C.idx(x, y, z), was = world.cells[i];
      mining = { x: -1, y: -1, z: -1, t: 0, need: 0 };
      if (!online && !offline) { crackMesh.visible = false; toastOnce("Reconnecting… hang on a second."); return; }
      crackMesh.visible = false;
      setCell(i, 0); burst(x, y, z, was); snd("pop"); breakRing(0);
      if (y + 1 < C.H && BLOCKS[cellAt(x, y + 1, z)].plant) setCell(C.idx(x, y + 1, z), 0);
      net.emit("break", { x, y, z }, (r) => {
        if (!r || !r.ok) { if (world.cells[i] === 0) setCell(i, was); if (r && r.err) toastOnce(r.err); }
        else { G("break", was, r.drop); remember({ k: "break", x, y, z, v: was, drop: r.drop | 0 }); }
      });
      if (touch && !breakHold) breakHeld = false;
    }
  }
  function place() {
    if (!target) return;
    if (!online && !offline) { toastOnce("Reconnecting… hang on a second."); return; }
    const v = heldId();
    if (!v) { toastOnce("Pick a block from your hotbar first (1–9)."); return; }
    const b = BLOCKS[target.v];
    if (b.use) { useBlock(b.use); return; }
    const onPlant = BLOCKS[target.v].plant;
    const { px: x, py: y, pz: z } = onPlant ? { px: target.x, py: target.y, pz: target.z } : target;
    if (!C.inside(x, y, z)) return;
    if (!canEditLocal(x, y, z)) { toastOnce(whyNot(x, y, z)); return; }
    if (BLOCKS[v].solid && x + 1 > me.x - HW && x < me.x + HW && z + 1 > me.z - HW && z < me.z + HW && y + 1 > me.y && y < me.y + HGT) return;
    const i = C.idx(x, y, z), was = world.cells[i];
    if (was && was !== BY.water.id && !BLOCKS[was].plant) return;
    if (BLOCKS[v].plant && !BLOCKS[cellAt(x, y - 1, z)].solid) { toastOnce("Plants need ground under them."); return; }
    setCell(i, v); snd("pop"); swing = 1;
    // local count until the server confirms
    C.take(SV.inv, v, 1); renderHotbar();
    net.emit("place", { x, y, z, id: v }, (r) => {
      if (!r || !r.ok) { if (world.cells[i] === v) setCell(i, was); C.give(SV.inv, v, 1); renderHotbar(); if (r && r.err) toastOnce(r.err); }
      else { G("place", v); if (C.plotAt(x, y, z) < 0) wildNote(x, y, z, v); remember({ k: "place", x, y, z, v }); }
    });
    lastCell = i;
  }
  // where the block you hold would go: the open cell in front of the face you aim at
  function placeSpot() {
    if (!target) return null;
    const v = heldId();
    if (!v || BLOCKS[v].cat === "fixed" || BLOCKS[target.v].use) return null;
    const onPlant = BLOCKS[target.v].plant;
    const x = onPlant ? target.x : target.px, y = onPlant ? target.y : target.py, z = onPlant ? target.z : target.pz;
    if (!C.inside(x, y, z)) return null;
    let ok = canEditLocal(x, y, z);
    if (ok && BLOCKS[v].solid && x + 1 > me.x - HW && x < me.x + HW && z + 1 > me.z - HW && z < me.z + HW && y + 1 > me.y && y < me.y + HGT) ok = false;
    if (ok && BLOCKS[v].plant && !BLOCKS[cellAt(x, y - 1, z)].solid) ok = false;
    return { x, y, z, v, ok };
  }
  // a see-through copy of the held block shows where a right-click puts it
  let preview = null;
  function stepPreview() {
    if (!preview) {
      preview = new THREE.Mesh(new THREE.BoxGeometry(1.002, 1.002, 1.002), new THREE.MeshBasicMaterial({ map: atlasTex, transparent: true, opacity: 0.38, depthWrite: false, alphaTest: 0.05 }));
      preview.renderOrder = 4; preview.visible = false; scene.add(preview);
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01, 1.01, 1.01)), new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false }));
      edge.renderOrder = 5; preview.add(edge); preview.userData.edge = edge;
    }
    const show = SV.preview !== false && (!touch || mode === "build") && panel === "";
    const s = show ? placeSpot() : null;
    if (!s) { preview.visible = false; return; }
    if (preview.userData.v !== s.v) { preview.userData.v = s.v; preview.geometry.dispose(); preview.geometry = new THREE.BoxGeometry(1.002, 1.002, 1.002); cubeUV(preview.geometry, s.v); }
    preview.material.color.set(s.ok ? "#ffffff" : "#ff5a6a");
    preview.material.opacity = s.ok ? 0.55 + Math.sin(performance.now() / 260) * 0.08 : 0.4;
    preview.userData.edge.material.color.set(s.ok ? "#ffffff" : "#ff5a6a");
    preview.position.set(s.x + 0.5, s.y + 0.5, s.z + 0.5);
    preview.visible = true;
  }
  // how far a break has got, as a ring around the crosshair
  let ringAt = -1;
  function breakRing(f) {
    const q = Math.round(f * 40) / 40;
    if (q === ringAt) return;
    ringAt = q;
    const el = $("#bx-cross"); if (!el) return;
    el.style.setProperty("--bp", q);
    el.classList.toggle("busy", q > 0);
  }

  // ---------- undo: take back your last few blocks ----------
  const UNDO_MAX = 40, undo = [];
  let lastCell = -1;
  function remember(a) { undo.push(a); if (undo.length > UNDO_MAX) undo.shift(); }
  function undoLast() {
    // skip steps the world has moved past (someone else changed that block)
    while (undo.length) {
      const a = undo[undo.length - 1], i = C.idx(a.x, a.y, a.z), cur = world.cells[i];
      if (a.k === "place" ? cur === a.v : (!cur || cur === BY.water.id)) break;
      undo.pop();
    }
    const a = undo.pop();
    if (!a) { toastOnce("Nothing to undo."); return; }
    const i = C.idx(a.x, a.y, a.z);
    if (a.k === "place") {
      setCell(i, 0); burst(a.x, a.y, a.z, a.v); snd("pop");
      net.emit("break", { x: a.x, y: a.y, z: a.z }, (r) => {
        if (!r || !r.ok) { if (!world.cells[i]) setCell(i, a.v); undo.push(a); toastOnce(esc((r && r.err) || "Hang on a moment, then undo again.")); return; }
        if (C.plotAt(a.x, a.y, a.z) < 0) wildNote(a.x, a.y, a.z, 0);
      });
      return;
    }
    // a broken block comes back only if breaking it gave you that same block
    if (a.drop !== a.v || !C.count || C.count(SV.inv, a.v) < 1) { toastOnce(`Can't put the ${esc(BLOCKS[a.v].name.toLowerCase())} back: breaking it gave you ${a.drop ? esc(BLOCKS[a.drop].name.toLowerCase()) : "nothing"}.`); return; }
    const was = world.cells[i];
    setCell(i, a.v); snd("pop"); C.take(SV.inv, a.v, 1); renderHotbar();
    net.emit("place", { x: a.x, y: a.y, z: a.z, id: a.v }, (r) => {
      if (!r || !r.ok) { if (world.cells[i] === a.v) setCell(i, was); C.give(SV.inv, a.v, 1); renderHotbar(); toastOnce(esc((r && r.err) || "Couldn't put it back.")); return; }
      if (C.plotAt(a.x, a.y, a.z) < 0) wildNote(a.x, a.y, a.z, a.v);
    });
  }

  // ---------- the town: stall, board, shrine; players near you ----------
  let useNear = null, nearPlayer = null, tradeAsk = null, trade = null;
  function useBlock(u) { if (u === "market") openPanel("market"); else if (u === "board") openPanel("board"); else if (u === "crates") openPanel("crates"); }
  function scanNear() {
    useNear = null;
    for (let dy = -1; dy <= 2 && !useNear; dy++) for (let dz = -3; dz <= 3 && !useNear; dz++) for (let dx = -3; dx <= 3; dx++) {
      const b = BLOCKS[cellAt(Math.floor(me.x) + dx, Math.floor(me.y) + dy, Math.floor(me.z) + dz)];
      if (b.use) { useNear = b; break; }
    }
    nearPlayer = null;
    let best = 4.5;
    for (const o of others.values()) { const d = Math.hypot(o.x - me.x, o.y - me.y, o.z - me.z); if (d < best) { best = d; nearPlayer = o; } }
    renderPrompt();
  }
  function renderPrompt() {
    const el = $("#bx-prompt");
    let html = "";
    if (tradeAsk && !trade) html = `<b>${esc(tradeAsk.name)}</b> wants to trade · <kbd>Y</kbd> open · <kbd>N</kbd> no`;
    else if (panel) html = "";
    else if (useNear) html = `Press <kbd>F</kbd> or tap here: ${useNear.use === "market" ? "Market stall" : useNear.use === "board" ? "Trade board" : "Crate shrine"}`;
    else if (nearPlayer) html = `Press <kbd>F</kbd> or tap here to trade with <b>${esc(nearPlayer.name)}</b>`;
    if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; el.hidden = !html; }
  }
  function promptAction() {
    if (tradeAsk && !trade) return answerTrade(true);
    if (useNear) return useBlock(useNear.use);
    if (nearPlayer) return askTrade(nearPlayer);
  }
  function askTrade(o) {
    net.emit("tradeAsk", { to: o.id }, (r) => { if (r && r.ok) toast(`Asked <b>${esc(o.name)}</b> to trade…`, "", 2500); else if (r && r.err) toastOnce(r.err); });
  }
  function answerTrade(yes) {
    const a = tradeAsk; tradeAsk = null; renderPrompt();
    if (!a) return;
    net.emit("tradeAnswer", { from: a.from, yes }, (r) => { if (r && !r.ok && r.err) toastOnce(r.err); });
  }

  function warp(to) {
    net.emit("warp", { to }, (r) => {
      if (!r || !r.ok) { if (r && r.err) toastOnce(r.err); return; }
      me.x = r.x; me.y = r.y; me.z = r.z; me.vx = me.vy = me.vz = 0;
      G("warp", to);
      if (r.face) me.yaw = Math.atan2(-(r.face.x - me.x), -(r.face.z - me.z));
      else if (to === "home" && myPlot >= 0) { const p = PLOTS[myPlot]; me.yaw = Math.atan2(-(p.x0 + PLOT / 2 - me.x), -(p.z0 + PLOT / 2 - me.z)); }
      else { me.yaw = Math.PI; }
      snd("pop");
    });
  }

  // ---------- frame loop ----------
  let lastPos = "", lastPosAt = 0;
  let raf = 0, last = 0, swing = 0, bubbleMe = null, posT = 0, nearT = 0, animT = 0, animF = 0, viewMode = 0;
  const handGroup = { mesh: null };
  function active() { return $("#screen-hideout").hasAttribute("data-active"); }
  // leaving the Hideout (or hiding the tab) for 30s drops the connection, so you don't stay "online" forever
  let awaySince = 0, parked = false;
  setInterval(() => {
    if (!started || !net || !net.park) return;
    if (active() && !document.hidden) { awaySince = 0; return; }
    if (!awaySince) awaySince = Date.now();
    else if (!parked && Date.now() - awaySince > 30e3) { parked = true; joined = false; net.park(); }
  }, 1000);
  document.addEventListener("click", (e) => { if (e.target && e.target.id === "bx-exit") { const h = document.getElementById("btn-home"); if (h) h.click(); } });
  function unpark() { if (!parked) return; parked = false; awaySince = 0; loading(true, "Reconnecting…"); net.reconnect(); }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && active()) unpark(); });
  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (!active()) { if (pointerLocked) document.exitPointerLock && document.exitPointerLock(); return; }
    const dt = Math.min(0.1, (t - (last || t)) / 1000); last = t;
    if (!world || !joined) { renderer && renderer.render(scene, camera); return; }
    flushDirty();
    const left = buildSome(touch ? 6 : 9);
    trackQuality(dt * 1000, left > 0);
    if (left > 30) loading(true, "Building the world…"); else if (!kicked && $("#bx-loading").dataset.build) loading(false);
    stepMe(dt);
    stepMining(dt);
    stepGhost();
    if (placeHeld && !ghost && t - lastPlace > 180) { lastPlace = t; place(); }
    stepOthers(dt);
    stepParts(dt);
    G("tick", dt);
    nearT += dt; if (nearT > 0.25) { nearT = 0; scanNear(); updateWhere(); cullChunks(); }
    posT += dt;
    if (posT > 0.1 && online) {
      posT = 0;
      const ps = { x: +me.x.toFixed(2), y: +me.y.toFixed(2), z: +me.z.toFixed(2), yaw: +me.yaw.toFixed(2), pitch: +me.pitch.toFixed(2), held: heldId() };
      const key = ps.x + "," + ps.y + "," + ps.z + "," + ps.yaw + "," + ps.pitch + "," + ps.held;
      if (key !== lastPos || t - lastPosAt > 2000) { lastPos = key; lastPosAt = t; (net.emitV || net.emit)("pos", ps); }
    }
    animT += dt; if (animT > 0.12) { animT = 0; animF++; if (atlas.animate(animF)) atlasTex.needsUpdate = true; }
    // camera
    swing = Math.max(0, swing - dt * 3);
    const eye = new THREE.Vector3(me.x, me.y + EYE + (me.onGround ? Math.sin(t / 110) * Math.min(1, Math.hypot(me.vx, me.vz) / 5) * 0.04 : 0), me.z);
    const fwd = new THREE.Vector3(-Math.sin(me.yaw) * Math.cos(me.pitch), Math.sin(me.pitch), -Math.cos(me.yaw) * Math.cos(me.pitch));
    if (viewMode === 1) {
      // over the shoulder, pulled in if a wall is behind
      let dist = 4;
      for (let d = 0.5; d <= 4; d += 0.25) { const p = eye.clone().addScaledVector(fwd, -d); if (opaque[cellAt(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))]) { dist = d - 0.3; break; } }
      camera.position.copy(eye).addScaledVector(fwd, -dist);
      camera.lookAt(eye.clone().addScaledVector(fwd, 2));
      showMyAvatar(true, dt);
    } else {
      camera.position.copy(eye);
      camera.lookAt(eye.clone().add(fwd));
      showMyAvatar(false, dt);
    }
    updateHand(dt);
    const hor = updateSky(Date.now() + (window.__bxClock || 0), t);
    clouds.position.x = (t / 1000) * 0.6 % (W * 0.8);
    // underwater tint
    const camIn = cellAt(Math.floor(camera.position.x), Math.floor(camera.position.y), Math.floor(camera.position.z)) === BY.water.id;
    if (camIn) scene.fog.color.set("#1f5aa8").multiplyScalar(U.uDay.value); else scene.fog.color.copy(hor);
    scene.background = scene.fog.color; skyDome.visible = !camIn;
    scene.fog.near = camIn ? 1 : QL().far * 0.38; scene.fog.far = camIn ? 18 : QL().far;
    renderer.render(scene, camera);
  }
  let myAvatar = null, myEmote = null;
  function showMyAvatar(on, dt) {
    if (on && !myAvatar) { myAvatar = makeAvatar(myLook()); scene.add(myAvatar); }
    if (!myAvatar) return;
    myAvatar.visible = on;
    if (!on) return;
    myAvatar.position.set(me.x, me.y, me.z); myAvatar.rotation.y = me.yaw + Math.PI;
    stepFloats(meF, performance.now());
    const sp = Math.hypot(me.vx, me.vz);
    me.walk = (me.walk || 0) + dt * sp * 2.2;
    const sw = Math.sin(me.walk) * Math.min(0.7, sp * 0.18), u = myAvatar.userData;
    resetPose(u);
    u.legL.rotation.x = sw; u.legR.rotation.x = -sw; u.armL.rotation.x = -sw; u.armR.rotation.x = sw - swing * 1.4;
    if (myEmote && (Math.hypot(me.x - myEmote.x, me.z - myEmote.z) > 0.4 || !poseEmote(u, myAvatar, myEmote.e, performance.now() - myEmote.at))) myEmote = null;
    if (u.heldId !== heldId()) { u.heldId = heldId(); const h = u.held; if (!u.heldId) h.visible = false; else { h.geometry.dispose(); h.geometry = new THREE.BoxGeometry(0.28, 0.28, 0.28); cubeUV(h.geometry, u.heldId); h.visible = true; } }
  }
  // the block in your hand (first person)
  function updateHand(dt) {
    const v = heldId();
    if (!handGroup.mesh) {
      handGroup.mesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshLambertMaterial({ map: atlasTex, transparent: true, alphaTest: 0.3, depthTest: false }));
      handGroup.mesh.renderOrder = 10;
      camera.add(handGroup.mesh); scene.add(camera);
    }
    const h = handGroup.mesh;
    if (h.userData.v !== v) { h.userData.v = v; if (v) { h.geometry.dispose(); h.geometry = new THREE.BoxGeometry(0.3, 0.3, 0.3); cubeUV(h.geometry, v); } }
    h.visible = !!v && viewMode === 0 && (panel === "" || panel === "reveal");
    const bob = Math.sin(performance.now() / 140) * Math.min(1, Math.hypot(me.vx, me.vz) / 5) * 0.03;
    h.position.set(0.58, -0.5 + bob + swing * 0.1, -0.95 + swing * 0.22);
    h.rotation.set(0.25 - swing * 0.6, 0.7, 0.1);
  }

  // ---------- input ----------
  let bound = false, breakHold = false;
  function lockPointer() { const c = cv(); if (!touch && c.requestPointerLock && !pointerLocked) { try { const p = c.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (_) {} } }
  function bind() {
    if (bound) return;
    bound = true;
    const c = cv();
    touch = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
    $("#bx-touch").hidden = !touch;
    document.body.classList.toggle("bx-touch-on", touch);
    c.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("pointerlockchange", () => {
      pointerLocked = document.pointerLockElement === c;
      $("#bx-click").hidden = touch || pointerLocked || !!panel || !joined || !active();
      if (!pointerLocked) { breakHeld = false; placeHeld = false; }
    });
    c.addEventListener("mousedown", (e) => {
      if (touch) return;
      if (!pointerLocked) { if (!panel) lockPointer(); return; }
      if (ghost) { if (e.button === 0) confirmPlace(); else if (e.button === 2) stopPlace(); return; }
      if (e.button === 0) breakHeld = true;
      if (e.button === 1) { e.preventDefault(); pickBlock(); }
      if (e.button === 2) { placeHeld = true; lastPlace = performance.now(); place(); }
    });
    window.addEventListener("mouseup", (e) => { if (e.button === 0) breakHeld = false; if (e.button === 2) placeHeld = false; });
    $("#bx-click").addEventListener("click", () => lockPointer());
    document.addEventListener("mousemove", (e) => {
      if (!pointerLocked) return;
      const s = 0.0024 * (SV.sens || 1);
      me.yaw -= e.movementX * s; me.pitch = Math.max(-1.5, Math.min(1.5, me.pitch - e.movementY * s));
    });
    c.addEventListener("wheel", (e) => { e.preventDefault(); if (ghost) { ghost.lift += e.deltaY > 0 ? -1 : 1; ghost.key = ""; return; } SV.sel = (SV.sel + (e.deltaY > 0 ? 1 : -1) + HOTBAR) % HOTBAR; renderHotbar(); persist(); }, { passive: false });
    window.addEventListener("keydown", (e) => {
      if (!active() || /input|textarea|select/i.test((e.target && e.target.tagName) || "")) return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === "z" && !panel && !ghost && joined) { e.preventDefault(); undoLast(); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (["w", "a", "s", "d", " ", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift"].includes(k)) { keys[k] = true; if (k === " " || k.startsWith("arrow")) e.preventDefault(); }
      if (e.repeat) return;
      if (ghost && !panel) {
        if (k === "r") { ghost.rot = (ghost.rot + 1) % 4; ghost.key = ""; return; }
        if (k === "z" || k === "pagedown") { ghost.lift--; ghost.key = ""; return; }
        if (k === "x" || k === "pageup") { ghost.lift++; ghost.key = ""; return; }
        if (k === "enter") { confirmPlace(); return; }
        if (k === "escape") { stopPlace(); return; }
      }
      if (/^[1-9]$/.test(k)) { SV.sel = +k - 1; renderHotbar(); persist(); }
      else if (k === "e" || k === "i") openPanel("bag");
      else if (k === "b") openPanel("board");
      else if (k === "g") openPanel("crates");
      else if (k === "u") openPanel("builds");
      else if (k === "j") openPanel("goals");
      else if (k === "p" || k === "tab") { e.preventDefault(); openPanel("people"); }
      else if (k === "c" || k === "enter") openPanel("chat");
      else if (k === "h" || k === "?") openPanel("help");
      else if (k === "r" && !panel) warp("home");
      else if (k === "t" && !panel) warp("town");
      else if (k === "v") { viewMode = 1 - viewMode; SV.view = viewMode; persist(); }
      else if (k === "f" && !panel) promptAction();
      else if (k === "y" && tradeAsk) answerTrade(true);
      else if (k === "n" && tradeAsk) answerTrade(false);
      else if (k === "q" && !panel) pickBlock();
      else if (k === "escape" && panel) { closePanel(); }
    }, true);
    window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; if (e.key === "Shift") keys.shift = false; });
    window.addEventListener("blur", () => { for (const k in keys) keys[k] = false; breakHeld = placeHeld = false; });

    // touch: left stick walks, drag elsewhere looks, tap acts, hold breaks
    const stickEl = $("#bx-stick"), knob = $("#bx-knob");
    stickEl.addEventListener("pointerdown", (e) => { e.preventDefault(); stick.id = e.pointerId; stickEl.setPointerCapture(e.pointerId); moveStick(e); });
    stickEl.addEventListener("pointermove", (e) => { if (e.pointerId === stick.id) moveStick(e); });
    const endStick = (e) => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ""; } };
    stickEl.addEventListener("pointerup", endStick); stickEl.addEventListener("pointercancel", endStick);
    function moveStick(e) {
      const r = stickEl.getBoundingClientRect(), R = r.width / 2;
      let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
      const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; }
      stick.x = dx / R; stick.y = dy / R;
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      keys.shift = l > R * 0.95;
    }
    c.addEventListener("pointerdown", (e) => {
      if (!touch || e.pointerType === "mouse") return;
      if (look.id != null) return;
      look = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, t: performance.now(), held: false };
      c.setPointerCapture(e.pointerId);
      if (ghost) return;
      holdTimer = setTimeout(() => { if (look.id === e.pointerId && look.moved < 12) { look.held = true; if (mode === "break") { breakHold = true; breakHeld = true; } else { placeHeld = true; lastPlace = performance.now(); place(); } } }, 260);
    });
    c.addEventListener("pointermove", (e) => {
      if (e.pointerId !== look.id) return;
      const dx = e.clientX - look.x, dy = e.clientY - look.y;
      look.x = e.clientX; look.y = e.clientY; look.moved += Math.abs(dx) + Math.abs(dy);
      const s = 0.0055 * (SV.sens || 1);
      me.yaw -= dx * s; me.pitch = Math.max(-1.5, Math.min(1.5, me.pitch - dy * s));
    });
    const endLook = (e) => {
      if (e.pointerId !== look.id) return;
      clearTimeout(holdTimer);
      if (!look.held && look.moved < 12 && performance.now() - look.t < 400 && !ghost) tapAt(e);
      breakHold = false; breakHeld = false; placeHeld = false;
      look.id = null;
    };
    c.addEventListener("pointerup", endLook); c.addEventListener("pointercancel", endLook);
    $("#bx-jump").addEventListener("pointerdown", (e) => { e.preventDefault(); jumpHeld = true; });
    for (const ev of ["pointerup", "pointercancel", "pointerleave"]) $("#bx-jump").addEventListener(ev, () => { jumpHeld = false; });
    $("#bx-mode").addEventListener("click", () => { mode = mode === "break" ? "build" : "break"; renderMode(); });
    $("#bx-undo").addEventListener("click", () => { if (joined && !ghost) undoLast(); });
    $("#bx-prompt").addEventListener("click", promptAction);
    $("#bx-side").addEventListener("click", (e) => {
      const b = e.target.closest("[data-bx]"); if (!b) return;
      const a = b.dataset.bx;
      if (a === "home" || a === "town") { closePanel(); warp(a); }
      else if (a === "view") { viewMode = 1 - viewMode; SV.view = viewMode; persist(); }
      else openPanel(a);
    });
    $("#bx-hotbar").addEventListener("click", (e) => { const s = e.target.closest("[data-slot]"); if (s) { SV.sel = +s.dataset.slot; renderHotbar(); persist(); } });
    document.querySelectorAll("#bx-stage .dp-panel").forEach((p) => p.addEventListener("click", (e) => { if (e.target === p || e.target.closest("[data-close]")) { if (p.id === "bx-trade" && trade) net.emit("tradeCancel", {}); closePanel(); } }));
    $("#bx-help-ok").addEventListener("click", () => { SV.tut = true; persist(); closePanel(); maybeDailyHint(); lockPointer(); });
    $("#bx-bag-body").addEventListener("click", onBagClick);
    $("#bx-bag-body").addEventListener("input", (e) => { if (e.target.id === "bx-bag-q") { bagQ = e.target.value.trim().toLowerCase(); filterBag(); } });
    $("#bx-market").addEventListener("click", onMarketClick);
    $("#bx-board").addEventListener("click", onBoardClick);
    $("#bx-board").addEventListener("input", onBoardInput);
    $("#bx-crates-body").addEventListener("click", onCratesClick);
    $("#bx-people-body").addEventListener("click", onPeopleClick);
    $("#bx-trade-body").addEventListener("click", onTradeClick);
    $("#bx-trade-body").addEventListener("change", onTradeInput);
    $("#bx-chat-body").addEventListener("click", (e) => {
      const b = e.target.closest("[data-chat],[data-emote]"); if (!b) return;
      if (b.dataset.emote) { doEmote(b.dataset.emote); closePanel(); return; }
      sendChat({ k: +b.dataset.chat }); closePanel();
    });
    $("#bx-chat-body").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = $("#bx-chat-in"), t = inp.value.trim();
      if (!t) { closePanel(); return; }
      sendChat({ t }, () => { inp.value = ""; closePanel(); });
    });
    $("#bx-chat-body").addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); closePanel(); } });
    $("#bx-builds-body").addEventListener("click", onBuildsClick);
    $("#bx-builds-body").addEventListener("keydown", (e) => { if (e.target.matches(".bx-pk-name")) { e.stopPropagation(); if (e.key === "Enter") finishRename(e.target); else if (e.key === "Escape") { renaming = null; renderBuilds(); } } });
    $("#bx-builds-body").addEventListener("focusout", (e) => { if (e.target.matches(".bx-pk-name") && renaming) finishRename(e.target); });
    $("#bx-ghost").addEventListener("click", (e) => {
      const b = e.target.closest("[data-gh]"); if (!b || !ghost) return;
      const a = b.dataset.gh;
      if (a === "turn") ghost.rot = (ghost.rot + 1) % 4;
      else if (a === "up") ghost.lift++;
      else if (a === "down") ghost.lift--;
      else if (a === "place") { confirmPlace(); return; }
      else if (a === "cancel") { stopPlace(); return; }
      ghost.key = "";
    });
    $("#bx-reveal-body").addEventListener("click", (e) => { if (e.target.closest("[data-reveal-ok]")) closePanel(); });
  }
  let holdTimer = 0;
  function tapAt() {
    // tap: act on what the crosshair points at
    target = ray(REACH);
    if (!target) return;
    const b = BLOCKS[target.v];
    if (b.use) return useBlock(b.use);
    if (mode === "build") place();
    else { breakHeld = true; breakHold = false; setTimeout(() => { if (!breakHold) breakHeld = mining.x >= 0 && mining.t < mining.need ? breakHeld : false; }, b.hard * 1000 + 120); }
  }
  // grab the block you look at: from the hotbar, or pulled up from your bag
  function pickBlock() {
    const t = ray(REACH); if (!t) return;
    if (C.count(SV.inv, t.v) > 0) { equip(t.v); return; }
    const d = BLOCKS[t.v].drop && BY[BLOCKS[t.v].drop];
    equip(d ? d.id : t.v, true);
  }
  function equip(v, quiet) {
    const k = SV.inv.findIndex((s, i) => i < HOTBAR && s && s[0] === v);
    if (k >= 0) { SV.sel = k; renderHotbar(); persist(); return true; }
    const j = SV.inv.findIndex((s) => s && s[0] === v);
    if (j < 0) { if (quiet) toastOnce(`You have no ${esc(BLOCKS[v].name.toLowerCase())}.`); return false; }
    // an empty hotbar slot first, else swap with the one you hold
    let to = SV.inv.findIndex((s, i) => i < HOTBAR && !s);
    if (to < 0) to = SV.sel;
    const a = SV.inv[to]; SV.inv[to] = SV.inv[j]; SV.inv[j] = a;
    SV.sel = to; renderHotbar(); persist();
    return true;
  }
  function renderMode() { const b = $("#bx-mode"); b.innerHTML = mode === "break" ? "⛏<small>Break</small>" : "🧱<small>Build</small>"; b.classList.toggle("build", mode === "build"); }

  // ---------- UI ----------
  let toastLast = "", toastLastAt = 0;
  function toast(html, kind = "", ms = 2600) {
    const box = $("#bx-toasts");
    if (!box) return;
    const el = document.createElement("div");
    el.className = "dp-toast " + kind; el.innerHTML = html;
    box.appendChild(el);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 400); }, ms);
  }
  function toastOnce(html) { const now = Date.now(); if (html === toastLast && now - toastLastAt < 2500) return; toastLast = html; toastLastAt = now; toast(html, "warn", 2200); }
  function loading(on, text) {
    const el = $("#bx-loading");
    el.hidden = !on; if (text) $("#bx-loading-text").textContent = text;
    el.dataset.build = on && /Building/.test(text || "") ? "1" : "";
  }
  function setStatus(t) {
    const el = $("#bx-status");
    if (t) { el.textContent = t; return; }
    const n = others.size + 1;
    el.innerHTML = offline ? (window.HideoutGuests ? HideoutGuests.status : "Private world") : online ? `<i class="dp-live"></i>${n} online` : "Reconnecting…";
  }
  function updateWhere() {
    const x = Math.floor(me.x), z = Math.floor(me.z);
    let w = "The wild";
    const k = C.plotAt(x, Math.max(C.PLAZA, Math.floor(me.y)), z);
    if (C.inTown(x, z)) w = "Town square";
    else if (k >= 0) w = k === myPlot ? "★ Your plot" : `${(plots[k] && plots[k].name) || "Free"}'s plot`.replace(/^Free's plot$/, "Free plot");
    else if (C.inGrid(x, z)) w = "Plot paths";
    if (me.y < C.SEA - 4 && !C.inTown(x, z)) w = "Underground";
    const el = $("#bx-where"); if (el.textContent !== w) el.textContent = w;
    setStatus();
  }
  const iconCache = {};
  function icon(v) { if (!iconCache[v]) { const b = BLOCKS[v]; iconCache[v] = atlas.icon(b.tex[0], b.tex[1], 48, !!b.plant); } return iconCache[v]; }
  function rarityTag(b) { return b.cat === "crate" ? `<span class="bx-rar" style="--rc:${RARITY[b.rarity].color}">${RARITY[b.rarity].name}</span>` : ""; }
  function slotHTML(s, i, extra = "") {
    if (!s) return `<button class="bx-slot empty" data-slot="${i}" ${extra}></button>`;
    const b = BLOCKS[s[0]];
    return `<button class="bx-slot${b.cat === "crate" ? " r" + b.rarity : ""}" data-slot="${i}" title="${esc(b.name)}" ${extra}><img src="${icon(s[0])}" alt=""><b>${s[1]}</b></button>`;
  }
  function renderHotbar() {
    if (!atlas) return;
    $("#bx-hotbar").innerHTML = SV.inv.slice(0, HOTBAR).map((s, i) => slotHTML(s, i, `data-k="${i + 1}"`).replace('class="bx-slot', `class="bx-slot${i === SV.sel ? " sel" : ""}`)).join("");
    const s = SV.inv[SV.sel];
    const held = $("#bx-held");
    const t = s ? BLOCKS[s[0]].name + (BLOCKS[s[0]].cat === "crate" ? ` · ${RARITY[BLOCKS[s[0]].rarity].name}` : "") : "Empty hand";
    if (held.textContent !== t) { held.textContent = t; held.classList.remove("pop"); void held.offsetWidth; held.classList.add("pop"); }
  }
  function renderHud() { $("#bx-coins").textContent = fmt(SV.coins); $("#bx-daily-dot").hidden = Date.now() - SV.daily < C.DAILY_MS; }
  function renderAll() { renderHotbar(); renderHud(); setStatus(); renderBuildsBtn(); }

  let pick = -1, bagCat = "all", bagQ = "";
  // the bag doubles as a block palette: filter by kind or name, tidy it, send a block to your hotbar
  const BAG_CATS = [["all", "All"], ["build", "Building"], ["nature", "Nature"], ["plants", "Plants"], ["ore", "Ores"], ["rare", "Rare"]];
  function bagKind(b) { return b.plant ? "plants" : b.cat === "crate" ? "rare" : b.cat === "shop" ? "build" : b.cat === "ore" ? "ore" : "nature"; }
  function bagMatch(s) {
    if (!s) return bagCat === "all" && !bagQ;
    const b = BLOCKS[s[0]];
    return (bagCat === "all" || bagKind(b) === bagCat) && (!bagQ || b.name.toLowerCase().includes(bagQ));
  }
  function renderBag() {
    const rows = [];
    const have = new Set(SV.inv.filter(Boolean).map((s) => bagKind(BLOCKS[s[0]])));
    rows.push(`<div class="bx-bagbar"><input id="bx-bag-q" type="search" placeholder="Find a block" autocomplete="off" value="${esc(bagQ)}" aria-label="Find a block"><button class="secondary small" data-bag-tidy title="Stack and sort everything below your hotbar">Tidy</button></div>`);
    rows.push(`<div class="bx-cats">${BAG_CATS.filter(([k]) => k === "all" || have.has(k)).map(([k, n]) => `<button class="bx-cat${k === bagCat ? " on" : ""}" data-bag-cat="${k}">${n}</button>`).join("")}</div>`);
    rows.push(`<div class="bx-grid" id="bx-bag-grid">${SV.inv.map((s, i) => slotHTML(s, i).replace('class="bx-slot', `class="bx-slot${i === pick ? " picked" : ""}${i < HOTBAR ? " hot" : ""}${i >= HOTBAR && !bagMatch(s) ? " dim" : ""}`)).join("")}</div>`);
    const s = pick >= 0 ? SV.inv[pick] : SV.inv[SV.sel];
    const info = s ? itemInfo(BLOCKS[s[0]]) : "";
    const use = pick >= HOTBAR && s ? ` <button class="primary small" data-bag-equip>Hold it</button>` : "";
    rows.push(`<p class="small bx-info" id="bx-bag-info">${pick >= 0 ? "Tap another slot to move it there, or double-tap to hold it." : "Top row is your hotbar. Tap a slot, then another, to move things. Double-tap a block to hold it."}${info ? "<br>" + info + use : ""}</p>`);
    $("#bx-bag-body").innerHTML = rows.join("");
  }
  function filterBag() {
    const g = $("#bx-bag-grid"); if (!g) return;
    g.querySelectorAll("[data-slot]").forEach((el) => { const i = +el.dataset.slot; el.classList.toggle("dim", i >= HOTBAR && !bagMatch(SV.inv[i])); });
  }
  // stack like with like and sort by kind, then name (the hotbar stays as it is)
  function tidyBag() {
    const rest = SV.inv.slice(HOTBAR).filter(Boolean), m = new Map();
    for (const [v, n] of rest) m.set(v, (m.get(v) || 0) + n);
    const order = ["build", "rare", "nature", "plants", "ore"];
    const ids = [...m.keys()].sort((a, b) => order.indexOf(bagKind(BLOCKS[a])) - order.indexOf(bagKind(BLOCKS[b])) || (BLOCKS[b].rarity || 0) - (BLOCKS[a].rarity || 0) || BLOCKS[a].name.localeCompare(BLOCKS[b].name));
    const out = [];
    for (const v of ids) { let n = m.get(v); while (n > 0) { const k = Math.min(n, C.STACK); out.push([v, k]); n -= k; } }
    for (let i = HOTBAR; i < SV.inv.length; i++) SV.inv[i] = out[i - HOTBAR] || 0;
    pick = -1; persist(); renderBag(); renderHotbar();
    net.emit("order", { inv: SV.inv });
  }
  function itemInfo(b) {
    const bits = [`<b>${esc(b.name)}</b> ${rarityTag(b)}`];
    if (b.light) bits.push("glows");
    if (b.see === "glass") bits.push("see-through");
    if (b.cat === "crate") bits.push(`Season ${b.season} crate block`);
    if (b.sell) bits.push(`market pays ~${fmt(prices[b.id] || b.sell)}`);
    return bits.join(" · ");
  }
  let bagTap = { i: -1, t: 0 };
  function onBagClick(e) {
    const cb = e.target.closest("[data-bag-cat]");
    if (cb) { bagCat = cb.dataset.bagCat; renderBag(); return; }
    if (e.target.closest("[data-bag-tidy]")) { tidyBag(); return; }
    if (e.target.closest("[data-bag-equip]")) { const s = SV.inv[pick]; pick = -1; if (s && equip(s[0])) { net.emit("order", { inv: SV.inv }); closePanel(); toast(`Holding <b>${esc(BLOCKS[s[0]].name)}</b>`, "", 1400); } return; }
    const t = e.target.closest("[data-slot]"); if (!t) return;
    const i = +t.dataset.slot;
    // double-tap: hold that block right away
    const now = performance.now(), dbl = bagTap.i === i && now - bagTap.t < 380;
    bagTap = { i, t: now };
    if (dbl && SV.inv[i]) {
      pick = -1;
      if (i < HOTBAR) SV.sel = i; else equip(SV.inv[i][0]);
      persist(); renderHotbar(); net.emit("order", { inv: SV.inv }); closePanel();
      toast(`Holding <b>${esc(BLOCKS[SV.inv[SV.sel][0]].name)}</b>`, "", 1400);
      return;
    }
    if (pick < 0) { if (SV.inv[i]) pick = i; renderBag(); return; }
    // moving is local only (the server keeps counts, not order)
    const a = SV.inv[pick], c = SV.inv[i];
    if (a && c && a[0] === c[0] && pick !== i) { const m = Math.min(a[1], C.STACK - c[1]); c[1] += m; a[1] -= m; if (!a[1]) SV.inv[pick] = 0; }
    else { SV.inv[pick] = c; SV.inv[i] = a; }
    pick = -1; persist(); renderBag(); renderHotbar();
    net.emit("order", { inv: SV.inv });
  }

  // ---------- market stall ----------
  let mTab = "sell", selling = false;
  // is the market paying more or less than usual for this right now
  function trend(b) {
    const p = prices[b.id] || b.sell, r = p / (b.sell || 1);
    return r >= 1.08 ? `<span class="up" title="Paying more than usual">▲ high</span>` : r <= 0.92 ? `<span class="down" title="Paying less than usual (lots sold lately)">▼ low</span>` : `<span class="flat">steady</span>`;
  }
  // wild finds: what the "Sell all" button sells (never crate or shop blocks)
  function wildFinds() {
    const have = new Map();
    for (const s of SV.inv) if (s && C.SELLABLE.includes(BLOCKS[s[0]])) have.set(s[0], (have.get(s[0]) || 0) + s[1]);
    return [...have];
  }
  function renderMarket() {
    const coins = `<div class="dp-coins-big"><span class="dp-coin"></span>${fmt(SV.coins)} coins</div>`;
    let body = "";
    if (mTab === "sell") {
      const have = new Map();
      for (const s of SV.inv) if (s && BLOCKS[s[0]].sell > 0) have.set(s[0], (have.get(s[0]) || 0) + s[1]);
      const rows = [...have].map(([v, n]) => [BLOCKS[v], n]).sort((a, b) => (prices[b[0].id] || b[0].sell) * b[1] - (prices[a[0].id] || a[0].sell) * a[1]);
      const wild = wildFinds(), wildN = wild.reduce((a, [, n]) => a + n, 0);
      const wildC = wild.reduce((a, [v, n]) => a + (prices[v] || BLOCKS[v].sell) * n, 0);
      body = rows.length ? `<p class="muted small">Prices drift through the day and dip when lots of one thing is sold, then recover. Crate blocks usually fetch much more on the <b>trade board</b>.</p>
        ${wildN ? `<div class="bx-sellall"><div><b>Sell all wild finds</b><small>${fmt(wildN)} blocks of wood, stone and ore · about ${fmt(wildC)} coins</small></div><button class="primary small" data-sellall="1" ${selling ? "disabled" : ""}>${selling ? "Selling…" : "Sell all"}</button></div>` : ""}
        <div class="dp-rows">${rows.map(([b, n]) => {
        const p = prices[b.id] || b.sell, wildB = C.SELLABLE.includes(b), g = guide[b.id];
        const sub = `× ${fmt(n)} · ${fmt(p)} each ${wildB ? trend(b) : ""}${!wildB && g ? ` · players paid ~${fmt(g)}` : ""}`;
        return `<div class="dp-row"><img class="bx-ic" src="${icon(b.id)}" alt=""><div class="dp-row-name"><b>${esc(b.name)}</b> ${rarityTag(b)}<small>${sub}</small></div><button class="secondary small" data-sell="${b.id}" data-n="1">Sell 1</button>${n > 1 ? `<button class="secondary small" data-sell="${b.id}" data-n="${n}">All · ${fmt(p * n)}</button>` : ""}</div>`;
      }).join("")}</div>` : `<p class="muted">Nothing to sell. Wood, stone and ores from the wild sell here.</p>`;
    } else {
      const groups = [["Building", (b) => !/^wool_|^roof_|thatch|flowers|leafy|stripes|lamp|bookshelf/.test(b.key)], ["Roofs and decor", (b) => /^roof_|thatch|flowers|leafy|stripes|lamp|bookshelf/.test(b.key)], ["Wool colours", (b) => /^wool_/.test(b.key)]];
      body = groups.map(([name, f]) => `<h4 class="bx-h4">${name}</h4><div class="dp-rows">${C.SHOP.filter(f).map((b) => {
        const can = SV.coins >= b.buy;
        return `<div class="dp-row"><img class="bx-ic" src="${icon(b.id)}" alt=""><div class="dp-row-name"><b>${esc(b.name)}</b><small>${b.light ? "glows · " : ""}${b.see === "glass" ? "see-through · " : ""}${fmt(b.buy)} coins · you have ${fmt(C.count(SV.inv, b.id))}</small></div><button class="${can ? "primary" : "secondary"} small" data-buy="${b.id}" data-n="1" ${can ? "" : "disabled"}><span class="dp-coin sm"></span>${fmt(b.buy)}</button><button class="secondary small" data-buy="${b.id}" data-n="16" ${SV.coins >= b.buy * 16 ? "" : "disabled"}>×16 · ${fmt(b.buy * 16)}</button><button class="secondary small" data-buy="${b.id}" data-n="64" ${SV.coins >= b.buy * 64 ? "" : "disabled"}>×64</button></div>`;
      }).join("")}</div>`).join("");
    }
    $("#bx-market-body").innerHTML = coins + body;
    document.querySelectorAll("#bx-market .dp-tab").forEach((b) => b.classList.toggle("on", b.dataset.mtab === mTab));
  }
  function sellAll() {
    const todo = wildFinds();
    if (!todo.length || selling) return;
    selling = true; renderMarket();
    let total = 0;
    const next = () => {
      const it = todo.shift();
      if (!it) { selling = false; renderMarket(); if (total) { snd("correct", 3); toast(`Sold your wild finds for <b>${fmt(total)}</b> coins`, "loot", 2600); } return; }
      net.emit("sell", { id: it[0], n: it[1] }, (r) => { if (r && r.ok) { total += r.coins; G("sell", it[1], r.coins); } next(); });
    };
    next();
  }
  function onMarketClick(e) {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.mtab) { mTab = t.dataset.mtab; renderMarket(); return; }
    if (t.dataset.sellall) { sellAll(); return; }
    if (t.dataset.sell) net.emit("sell", { id: +t.dataset.sell, n: +t.dataset.n }, (r) => { if (r && r.ok) { G("sell", +t.dataset.n, r.coins); snd("correct", 2); toast(`Sold for <b>${fmt(r.coins)}</b> coins`, "loot", 1800); } else if (r && r.err) toastOnce(r.err); });
    if (t.dataset.buy) net.emit("buy", { id: +t.dataset.buy, n: +t.dataset.n }, (r) => { if (r && r.ok) { snd("pop"); if (+t.dataset.n > 1) toast(`Bought ${t.dataset.n} × ${esc(BLOCKS[+t.dataset.buy].name)}`, "loot", 1600); } else if (r && r.err) toastOnce(r.err); });
  }

  // ---------- trade board ----------
  let bTab = "browse", bFilter = "all", bSort = "new", bSearch = "", sellPick = 0, sellN = 1, sellPrice = 0;
  let wantId = 0, wantN = 1, wantEach = 0;
  const each = (l) => l.price / l.n;
  // a fair price per block: what players paid lately, else a rough guess
  function worth(v) { const b = BLOCKS[v]; return guide[v] || suggest(b); }
  function boardTop() {
    let h = `<div class="dp-coins-big"><span class="dp-coin"></span>${fmt(SV.coins)} coins</div>`;
    if (mail) h += `<div class="bx-mail"><span>📬 <b>${fmt(mail)}</b> block${mail === 1 ? "" : "s"} waiting for you (a filled order or an old listing)</span><button class="primary small" data-claim="1">Take them</button></div>`;
    if (sales.length) h += `<div class="bx-ticker" title="Recent trade board sales">${sales.slice(0, 6).map((x) => `<span><img class="bx-ic sm" src="${icon(x.id)}" alt="">${x.n} × ${esc(BLOCKS[x.id].name)} <b>${fmt(x.each)}</b> ea</span>`).join("")}</div>`;
    return h;
  }
  function browseList() {
    const s = bSearch.trim().toLowerCase();
    let fl = listings.filter((l) => (bFilter === "all" || (bFilter === "crate" ? BLOCKS[l.id].cat === "crate" : BLOCKS[l.id].cat !== "crate")) && (!s || BLOCKS[l.id].name.toLowerCase().includes(s)));
    if (bSort === "cheap") fl = fl.slice().sort((a, b) => each(a) - each(b));
    else if (bSort === "rare") fl = fl.slice().sort((a, b) => (BLOCKS[b.id].rarity || -1) - (BLOCKS[a.id].rarity || -1) || each(a) - each(b));
    if (!fl.length) return listings.length ? `<p class="muted">Nothing matches. Try another search, or post a <b>wanted order</b> so sellers come to you.</p>` : `<p class="muted">Nothing listed yet. Be the first: open <b>Sell an item</b>.</p>`;
    return `<div class="dp-rows">${fl.map((l) => {
      const b = BLOCKS[l.id], mine = myListings.includes(l.lid), can = SV.coins >= l.price, e = each(l), g = guide[l.id];
      const deal = g && e <= g * 0.85 ? ` <span class="bx-deal">Good deal</span>` : g && e >= g * 1.6 ? ` <span class="bx-pricey">Pricey</span>` : "";
      const one = Math.ceil(l.price / l.n);
      const buyOne = !mine && l.n > 1 && l.price - one >= 1 ? `<button class="secondary small" data-buyl="${l.lid}" data-n="1" ${SV.coins >= one ? "" : "disabled"}>Buy 1 · ${fmt(one)}</button>` : "";
      return `<div class="dp-row"><img class="bx-ic" src="${icon(l.id)}" alt=""><div class="dp-row-name"><b>${l.n} × ${esc(b.name)}</b> ${rarityTag(b)}<small>by ${esc(l.name)}${mine ? " (you)" : ""} · ${fmt(e)} each${g ? ` · sells for ~${fmt(g)}` : ""}${deal}</small></div>${mine ? `<span class="dp-owned">Yours</span>` : `${buyOne}<button class="${can ? "primary" : "secondary"} small" data-buyl="${l.lid}" ${can ? "" : "disabled"}><span class="dp-coin sm"></span>${fmt(l.price)}</button>`}</div>`;
    }).join("")}</div>`;
  }
  function wantOptions() {
    const grp = (label, list) => list.length ? `<optgroup label="${label}">${list.map((b) => `<option value="${b.id}" ${b.id === wantId ? "selected" : ""}>${esc(b.name)}</option>`).join("")}</optgroup>` : "";
    return `<option value="0">Pick a block…</option>` + [4, 3, 2, 1, 0].map((r) => grp(RARITY[r].name + " crate blocks", C.BY_RARITY[r])).join("") +
      grp("Ores", BLOCKS.filter((b) => b.cat === "ore")) + grp("From the wild", BLOCKS.filter((b) => b.cat === "nature" && b.id && !b.fixed && b.sell > 0)) + grp("Shop blocks", C.SHOP);
  }
  function renderBoard() {
    let body = boardTop();
    if (bTab === "browse") {
      body += `<div class="bx-filters">${[["all", "Everything"], ["crate", "Crate blocks"], ["other", "Other"]].map(([k, n]) => `<button class="dp-tab small ${bFilter === k ? "on" : ""}" data-bf="${k}">${n}</button>`).join("")}
        <input class="bx-search" id="bx-board-search" type="search" placeholder="Search blocks" value="${esc(bSearch)}" autocomplete="off">
        <select class="bx-sort" id="bx-board-sort" aria-label="Sort">${[["new", "Newest"], ["cheap", "Cheapest each"], ["rare", "Rarest"]].map(([k, n]) => `<option value="${k}" ${bSort === k ? "selected" : ""}>${n}</option>`).join("")}</select></div>`;
      body += `<div id="bx-board-list">${browseList()}</div>`;
    } else if (bTab === "wanted") {
      body += `<p class="muted small">Wanted orders: players put coins up front for blocks they want. If you have one, sell it to them right here, even while they're offline.</p>`;
      body += orders.length ? `<div class="dp-rows">${orders.map((o) => {
        const b = BLOCKS[o.id], mine = myOrders.includes(o.oid), have = C.count(SV.inv, o.id), k = Math.min(have, o.n);
        return `<div class="dp-row"><img class="bx-ic" src="${icon(o.id)}" alt=""><div class="dp-row-name"><b>Wants ${o.n} × ${esc(b.name)}</b> ${rarityTag(b)}<small>${esc(o.name)}${mine ? " (you)" : ""} pays ${fmt(o.each)} each · ${fmt(o.n * o.each)} total${have && !mine ? ` · you have ${fmt(have)}` : ""}</small></div>${mine ? `<span class="dp-owned">Yours</span>` : `<button class="${k ? "primary" : "secondary"} small" data-fill="${o.oid}" ${k ? "" : "disabled"}>${k ? `Sell ${k} · ${fmt(k * o.each - Math.floor(k * o.each * C.LIST_FEE))}` : "You have none"}</button>`}</div>`;
      }).join("")}</div>` : `<p class="muted">No wanted orders yet.</p>`;
      const b = wantId ? BLOCKS[wantId] : null;
      if (b && !wantEach) wantEach = worth(wantId);
      body += `<h4 class="bx-h4">Post a wanted order</h4><div class="bx-sellform">
        <label>Block <select id="bx-want-id">${wantOptions()}</select></label>
        ${b ? `<label>How many <input type="number" id="bx-want-n" min="1" max="${C.STACK}" value="${wantN}"></label>
        <label>Coins each <input type="number" id="bx-want-each" min="1" max="${C.ORDER_EACH_MAX}" value="${wantEach}"></label>
        <p class="muted small" id="bx-want-sum">You put up <b>${fmt(wantN * wantEach)}</b> coins now. ${guide[wantId] ? `Players paid about ${fmt(guide[wantId])} each lately.` : `A fair offer is about ${fmt(worth(wantId))} each.`} Take it down any time to get the rest back.</p>
        <button class="primary" data-want="1" ${SV.coins >= wantN * wantEach ? "" : "disabled"}>Post order</button>` : `<p class="muted small">Pick the block you're after.</p>`}</div>`;
    } else if (bTab === "sell") {
      const have = new Map();
      for (const s of SV.inv) if (s) have.set(s[0], (have.get(s[0]) || 0) + s[1]);
      if (sellPick && !have.has(sellPick)) sellPick = 0;
      body += `<p class="muted small">Post something for a price. When someone buys it you get the coins, even if you're offline (the board keeps ${Math.round(C.LIST_FEE * 100)}%). Buyers can take part of a stack. You can have ${C.LIST_MAX} listings at once.</p>`;
      body += `<div class="bx-pickgrid">${[...have].map(([v, n]) => `<button class="bx-slot${BLOCKS[v].cat === "crate" ? " r" + BLOCKS[v].rarity : ""}${v === sellPick ? " picked" : ""}" data-sp="${v}" title="${esc(BLOCKS[v].name)}"><img src="${icon(v)}" alt=""><b>${n}</b></button>`).join("")}</div>`;
      if (sellPick) {
        const b = BLOCKS[sellPick], max = have.get(sellPick);
        sellN = Math.max(1, Math.min(max, sellN));
        if (!sellPrice) sellPrice = worth(sellPick) * sellN;
        const want = orders.filter((o) => o.id === sellPick && !myOrders.includes(o.oid)).sort((a, z) => z.each - a.each)[0];
        body += `<div class="bx-sellform"><div><b>${esc(b.name)}</b> ${rarityTag(b)}</div>
          <label>How many <input type="number" id="bx-sell-n" min="1" max="${max}" value="${sellN}"></label>
          <label>Price for all (coins) <input type="number" id="bx-sell-price" min="1" max="1000000" value="${sellPrice}"></label>
          <p class="muted small">${guide[sellPick] ? `Players paid about <b>${fmt(guide[sellPick])}</b> each lately` : `Suggested about ${fmt(worth(sellPick))} each`}, so about ${fmt(worth(sellPick) * sellN)} for ${sellN}.${b.sell ? ` The market stall pays ${fmt(prices[b.id] || b.sell)} each.` : ""}</p>
          ${want ? `<p class="small bx-deal-line">💡 ${esc(want.name)} wants ${want.n} of these for <b>${fmt(want.each)}</b> each. <button class="secondary small" data-btab="wanted">See wanted</button></p>` : ""}
          <button class="primary" data-post="1">Post on the board</button></div>`;
      } else body += `<p class="muted small">Tap something above to sell it.</p>`;
    } else {
      const mine = listings.filter((l) => myListings.includes(l.lid)), mo = orders.filter((o) => myOrders.includes(o.oid));
      body += `<h4 class="bx-h4">Listings</h4>` + (mine.length ? `<div class="dp-rows">${mine.map((l) => `<div class="dp-row"><img class="bx-ic" src="${icon(l.id)}" alt=""><div class="dp-row-name"><b>${l.n} × ${esc(BLOCKS[l.id].name)}</b><small>${fmt(l.price)} coins · ${fmt(each(l))} each</small></div><button class="secondary small" data-unlist="${l.lid}">Take back</button></div>`).join("")}</div>` : `<p class="muted small">You have nothing listed.</p>`);
      body += `<h4 class="bx-h4">Wanted orders</h4>` + (mo.length ? `<div class="dp-rows">${mo.map((o) => `<div class="dp-row"><img class="bx-ic" src="${icon(o.id)}" alt=""><div class="dp-row-name"><b>${o.n} × ${esc(BLOCKS[o.id].name)}</b><small>${fmt(o.each)} each · ${fmt(o.n * o.each)} coins held</small></div><button class="secondary small" data-unwant="${o.oid}">Take down</button></div>`).join("")}</div>` : `<p class="muted small">No wanted orders. Post one from the <b>Wanted</b> tab.</p>`);
    }
    const typing = document.activeElement && document.activeElement.id === "bx-board-search";
    $("#bx-board-body").innerHTML = body;
    if (typing) { const inp = $("#bx-board-search"); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    document.querySelectorAll("#bx-board nav .dp-tab").forEach((b) => b.classList.toggle("on", b.dataset.btab === bTab));
  }
  function suggest(b) { return b.cat === "crate" ? [12, 30, 90, 260, 900][b.rarity] : Math.max(1, Math.round((prices[b.id] || b.sell || b.buy || 2) * 1.2)); }
  function onBoardInput(e) {
    const id = e.target.id;
    if (id === "bx-sell-n") { sellN = Math.max(1, e.target.value | 0); }
    if (id === "bx-sell-price") { sellPrice = Math.max(1, e.target.value | 0); }
    if (id === "bx-board-search") { bSearch = e.target.value; $("#bx-board-list").innerHTML = browseList(); }
    if (id === "bx-board-sort") { bSort = e.target.value; $("#bx-board-list").innerHTML = browseList(); }
    if (id === "bx-want-id") { wantId = +e.target.value; wantEach = 0; wantN = 1; renderBoard(); }
    if (id === "bx-want-n" || id === "bx-want-each") {
      if (id === "bx-want-n") wantN = Math.max(1, Math.min(C.STACK, e.target.value | 0)); else wantEach = Math.max(1, Math.min(C.ORDER_EACH_MAX, e.target.value | 0));
      const sum = $("#bx-want-sum b"); if (sum) sum.textContent = fmt(wantN * wantEach);
      const btn = document.querySelector("#bx-board [data-want]"); if (btn) btn.disabled = SV.coins < wantN * wantEach;
    }
  }
  function onBoardClick(e) {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.btab) { bTab = t.dataset.btab; renderBoard(); return; }
    if (t.dataset.bf) { bFilter = t.dataset.bf; renderBoard(); return; }
    if (t.dataset.sp) { sellPick = +t.dataset.sp; sellN = 1; sellPrice = 0; renderBoard(); return; }
    if (t.dataset.post) {
      net.emit("list", { id: sellPick, n: sellN, price: sellPrice }, (r) => { if (r && r.ok) { G("list"); toast("Posted on the trade board!", "loot", 2200); snd("pop"); sellPick = 0; bTab = "mine"; renderBoard(); } else if (r && r.err) toastOnce(r.err); });
      return;
    }
    if (t.dataset.buyl) {
      const d = { lid: +t.dataset.buyl }; if (t.dataset.n) d.n = +t.dataset.n;
      net.emit("buyListing", d, (r) => { if (r && r.ok) { toast(`Bought it${r.cost ? ` for <b>${fmt(r.cost)}</b> coins` : ""}!`, "loot", 2000); snd("win"); } else if (r && r.err) toastOnce(r.err); });
    }
    if (t.dataset.unlist) net.emit("unlist", { lid: +t.dataset.unlist }, (r) => { if (r && !r.ok && r.err) toastOnce(r.err); });
    if (t.dataset.fill) net.emit("fillOrder", { oid: +t.dataset.fill }, (r) => { if (r && r.ok) { toast(`Sold ${r.n} for <b>${fmt(r.coins)}</b> coins`, "loot", 2200); snd("win"); } else if (r && r.err) toastOnce(r.err); });
    if (t.dataset.want) net.emit("want", { id: wantId, n: wantN, each: wantEach }, (r) => { if (r && r.ok) { toast("Wanted order posted! Sellers can fill it even while you're away.", "loot", 3000); snd("pop"); wantId = 0; bTab = "mine"; renderBoard(); } else if (r && r.err) toastOnce(r.err); });
    if (t.dataset.unwant) net.emit("unwant", { oid: +t.dataset.unwant }, (r) => { if (r && r.ok) toast("Order taken down. Your coins are back.", "", 2200); else if (r && r.err) toastOnce(r.err); });
    if (t.dataset.claim) net.emit("claim", {}, (r) => { if (r && r.ok) { toast(`📬 ${fmt(r.n)} blocks put in your bag${r.left ? ` (${fmt(r.left)} still waiting: make room)` : ""}`, "loot", 2600); snd("pop"); } else if (r && r.err) toastOnce(r.err); });
  }

  // crates
  function renderCrates() {
    const now = Date.now(), left = C.DAILY_MS - (now - SV.daily);
    const w = window.Profile ? Profile.wallet() : [0, 0, 0, 0, 0, 0];
    const gemNames = ["Quartz", "Pyrite", "Amethyst", "Sapphire", "Emerald", "Prism"];
    const odds = (k) => C.CRATES[k].odds.map((p, r) => p ? `<span style="color:${RARITY[r].color}">${RARITY[r].name} ${p}%</span>` : "").filter(Boolean).join(" · ");
    let h = `<div class="dp-coins-big"><span class="dp-coin"></span>${fmt(SV.coins)} coins</div>`;
    h += `<div class="bx-crate daily"><div class="bx-crate-ic">🎁</div><div><b>Daily crate</b><small>${left <= 0 ? "Ready! Free once a day." : `Next one in ${Math.ceil(left / 3600e3)} h`}${SV.streak ? ` · ${SV.streak}-day streak` : ""}</small><small class="bx-odds">${odds("basic")}</small></div><button class="${left <= 0 ? "primary" : "secondary"}" data-crate="daily" ${left <= 0 ? "" : "disabled"}>Open</button></div>`;
    h += `<div class="bx-crate"><div class="bx-crate-ic">📦</div><div><b>Basic crate</b><small>${fmt(C.CRATES.basic.coins)} coins</small></div><button class="${SV.coins >= C.CRATES.basic.coins ? "primary" : "secondary"}" data-crate="coins" ${SV.coins >= C.CRATES.basic.coins ? "" : "disabled"}>Open</button></div>`;
    // trivia gems straight into coins
    h += `<h4 class="bx-h4">Cash in gems for coins</h4><p class="muted small">Every answer you dig up in Rarefy trivia earns a gem. Rarer answers, better gems, more coins.</p><div class="bx-gemcash">`;
    h += C.GEM_COINS.map((rate, g) => {
      const n = w[g], all = Math.min(n, Math.floor(C.GEM_COIN_CAP / rate));
      return `<div class="bx-gemc"><div class="bx-crate-ic">${window.FX ? FX.gemSVG(g, "mini") : "💎"}</div><b>${gemNames[g]}</b><small>${fmt(rate)} coins each · you have ${fmt(n)}</small><div><button class="secondary small" data-gc="${g}" data-n="1" ${n ? "" : "disabled"}>1</button><button class="${all ? "primary" : "secondary"} small" data-gc="${g}" data-n="${all}" ${all > 1 ? "" : "disabled"}>${all > 1 ? `${fmt(all)} · ${fmt(all * rate)}` : "All"}</button></div></div>`;
    }).join("") + `</div>`;
    if (!w.some((x) => x > 0)) h += `<p class="small">No gems yet. <b>Play a trivia round</b> and come back with your haul.</p>`;
    h += `<h4 class="bx-h4">Trivia gem crates</h4><p class="muted small">Rare answers in Rarefy earn gems. Better gems open better crates.</p>`;
    h += C.GEM_CRATES.map((g) => {
      const can = w[g.gem] >= g.n;
      return `<div class="bx-crate"><div class="bx-crate-ic">${window.FX ? FX.gemSVG(g.gem, "mini") : "💎"}</div><div><b>${C.CRATES[g.crate].name}</b><small>${g.n} ${gemNames[g.gem]} gem${g.n > 1 ? "s" : ""} · you have ${fmt(w[g.gem])}</small><small class="bx-odds">${odds(g.crate)}</small></div><button class="${can ? "primary" : "secondary"}" data-crate="gem" data-gem="${g.gem}" ${can ? "" : "disabled"}>Open</button></div>`;
    }).join("");
    h += `<p class="muted small">Every crate also has a stack of shop blocks inside. Epic and Legendary pulls are announced to everyone.</p>`;
    $("#bx-crates-body").innerHTML = h;
  }
  let opening = false;
  function onCratesClick(e) {
    const gc = e.target.closest("[data-gc]");
    if (gc && !opening) {
      const g = +gc.dataset.gc, n = +gc.dataset.n;
      if (!window.Profile || !n || !Profile.spend(g, n)) { toastOnce("Not enough gems."); return; }
      opening = true;
      net.emit("gemCoins", { gem: g, n }, (r) => {
        opening = false;
        if (!r || !r.ok) { Profile.refund(g, n); if (r && r.err) toastOnce(r.err); renderCrates(); return; }
        snd("win"); toast(`+<b>${fmt(r.coins)}</b> coins from your trivia gems!`, "loot", 2600); renderCrates();
      });
      return;
    }
    const t = e.target.closest("[data-crate]"); if (!t || opening) return;
    const kind = t.dataset.crate;
    const data = { kind };
    if (kind === "gem") {
      const g = C.GEM_CRATES.find((x) => x.gem === +t.dataset.gem);
      if (!window.Profile || !Profile.spend(g.gem, g.n)) { toastOnce("Not enough gems."); return; }
      data.gem = g.gem;
    }
    opening = true;
    net.emit("crate", data, (r) => {
      opening = false;
      if (!r || !r.ok) {
        if (kind === "gem" && window.Profile && Profile.refund) Profile.refund(data.gem, C.GEM_CRATES.find((x) => x.gem === data.gem).n);
        if (r && r.err) toastOnce(r.err);
        return;
      }
      if (kind === "daily") { SV.daily = r.daily; SV.streak = r.streak; persist(); renderHud(); }
      reveal(r);
      G("crate", r);
    });
  }
  function reveal(r) {
    const b = BLOCKS[r.item], R = RARITY[r.rarity];
    // a reel that spins past other blocks, then lands
    const reel = [];
    for (let k = 0; k < 26; k++) { const rr = Math.min(4, Math.floor(Math.random() ** 1.6 * 5)); const pool = C.BY_RARITY[rr]; reel.push(pool[Math.floor(Math.random() * pool.length)].id); }
    reel[22] = r.item;
    $("#bx-reveal-body").innerHTML = `<div class="bx-reel"><div class="bx-reel-track" id="bx-reel-track">${reel.map((v) => `<div class="bx-reel-it r${BLOCKS[v].rarity}"><img src="${icon(v)}" alt=""></div>`).join("")}</div><i class="bx-reel-mark"></i></div>
      <div class="bx-reveal-res" id="bx-reveal-res" hidden><div class="bx-burst" style="--rc:${R.color}"><img src="${icon(r.item)}" alt=""></div>
      <h3 style="color:${R.color}">${R.name}!</h3><p><b>${r.n} × ${esc(b.name)}</b></p><p class="muted small">+ ${r.bonus[1]} × ${esc(BLOCKS[r.bonus[0]].name)}${r.streakCoins ? ` · +${fmt(r.streakCoins)} streak coins` : ""}</p>
      <button class="primary" data-reveal-ok="1">Nice!</button></div>`;
    openPanel("reveal");
    snd("pop");
    const track = $("#bx-reel-track");
    requestAnimationFrame(() => { track.style.transition = "transform 3.2s cubic-bezier(.12,.75,.15,1)"; track.style.transform = `translateX(calc(-${22 * 96}px + 50% - 48px))`; });
    setTimeout(() => { $("#bx-reveal-res").hidden = false; $("#bx-reel-track").parentElement.classList.add("done"); snd(r.rarity >= 3 ? "win" : "correct", r.rarity + 1); }, 3300);
  }
  function maybeDailyHint() { if (Date.now() - SV.daily >= C.DAILY_MS) setTimeout(() => toast(`🎁 Your free <b>daily crate</b> is ready at the shrine. ${document.body.classList.contains("bx-touch-on") ? "Tap 🎁" : "Press <kbd>G</kbd>"}!`, "loot", 6000), 1500); }

  // people, top builds, invites
  function inviteLink() { return `${location.origin}/?ref=${encodeURIComponent((refInfo && refInfo.code) || SV.refCode)}`; }
  function renderPeople() {
    const ppl = [...others.values()].sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z));
    let h = `<h4>In the Hideout now</h4>`;
    const where = (o) => { if (o.away) return "reconnecting…"; const k = C.plotAt(Math.floor(o.x), Math.max(C.PLAZA, Math.floor(o.y)), Math.floor(o.z)); const d = Math.round(Math.hypot(o.x - me.x, o.z - me.z)); return (C.inTown(Math.floor(o.x), Math.floor(o.z)) ? "in town · " : k >= 0 ? (k === o.plot ? "on their plot · " : k === myPlot ? "on your plot · " : "") : "") + d + " blocks away"; };
    h += ppl.length ? `<div class="dp-rows">${ppl.map((o) => `<div class="dp-row${o.away ? " away" : ""}"><span class="bx-dotc" style="background:${LOOK_COL[o.look] || LOOK_COL.classic}"></span><div class="dp-row-name"><b>${esc(o.name)}</b><small>${where(o)}</small></div><div class="bx-pbtns"><button class="secondary small" data-goto="${o.id}" title="Teleport next to ${esc(o.name)}">Go to</button>${o.plot >= 0 ? `<button class="secondary small" data-visit="${o.plot}" title="Visit ${esc(o.name)}'s plot">Plot</button>` : ""}<button class="primary small" data-ask="${o.id}">Trade</button><button class="secondary small bx-mute${muted.has(o.name) ? " on" : ""}" data-mute="${esc(o.name)}" title="${muted.has(o.name) ? "Unmute" : "Mute their chat"}">${muted.has(o.name) ? "🔇" : "🔈"}</button></div></div>`).join("")}</div>` : `<p class="muted small">Nobody else right now. Invite a friend below!</p>`;
    h += `<h4>Top builds</h4><ol class="dp-board">${board.length ? board.map((b, i) => `<li><span>${i + 1}. ${esc(b.name)}${b.k === myPlot ? " (you)" : ""}</span><b>${fmt(b.v)}</b></li>`).join("") : "<li>No builds yet.</li>"}</ol>`;
    const r = refInfo;
    h += `<h4>Invite friends ★</h4>` + (!r ? `<p class="muted small">Invites work when you're connected to the shared world.</p>` :
      `<p class="small">A new player who opens your link starts with <b>${fmt(r.friend)}</b> bonus coins. Once they've played a bit, you get <b>${fmt(r.inviter)}</b>.</p>
      <div class="dp-invite-link"><input id="bx-ref-link" readonly value="${esc(inviteLink())}"><button class="primary small" data-ref="copy">Copy</button>${navigator.share ? '<button class="secondary small" data-ref="share">Share</button>' : ""}</div>
      <div class="dp-invite-stats"><div><b>${fmt(r.joined)}</b><small>joined</small></div><div><b>${fmt(r.done)}</b><small>played</small></div><div><b>${fmt(r.done * r.inviter)}</b><small>coins earned</small></div></div>`);
    $("#bx-people-body").innerHTML = h;
  }
  function onPeopleClick(e) {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.ask) { const o = others.get(t.dataset.ask); if (o) askTrade(o); return; }
    if (t.dataset.goto) { const o = others.get(t.dataset.goto); if (o) { if (offline && !window.HideoutGuests) return; closePanel(); warp("p:" + o.id); toast(`Off to <b>${esc(o.name)}</b>!`, "", 1800); } return; }
    if (t.dataset.visit) { const k = +t.dataset.visit; closePanel(); warp("plot:" + k); toast(`Visiting <b>${esc((plots[k] && plots[k].name) || "their")}</b>'s plot. Look, but only they can build here.`, "", 2600); return; }
    if (t.dataset.mute) { const n = t.dataset.mute; if (muted.has(n)) muted.delete(n); else muted.add(n); renderPeople(); return; }
    if (t.dataset.ref === "copy") {
      const inp = $("#bx-ref-link"), link = inviteLink();
      const done = () => { t.textContent = "Copied!"; setTimeout(() => { t.textContent = "Copy"; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, () => { inp.select(); document.execCommand("copy"); done(); });
      else { inp.select(); document.execCommand("copy"); done(); }
    }
    if (t.dataset.ref === "share") navigator.share({ title: "Rarefy", text: "Come build and trade with me in the Hideout! You'll start with bonus coins.", url: inviteLink() }).catch(() => {});
  }

  // trade window
  let tradeDraft = null; // { items: Map id->n, coins }
  function renderTrade() {
    if (!trade) return;
    $("#bx-trade-title").textContent = `Trading with ${trade.with}`;
    const mine = trade.mine || { items: [], coins: 0 }, theirs = trade.theirs || { items: [], coins: 0 };
    if (!tradeDraft) tradeDraft = { items: new Map(mine.items), coins: mine.coins };
    const step = (v, n, edit) => edit ? `<span class="bx-step"><button class="secondary small" data-tminus="${v}" aria-label="One less">−</button><button class="secondary small" data-tplus="${v}" aria-label="One more">+</button></span>` : "";
    const list = (o, edit) => (o.items.length || o.coins ? o.items.map(([v, n]) => `<div class="bx-tline"><img class="bx-ic sm" src="${icon(v)}" alt=""><span>${n} × ${esc(BLOCKS[v].name)} ${rarityTag(BLOCKS[v])}</span>${step(v, n, edit)}</div>`).join("") + (o.coins ? `<div class="bx-tline"><span class="dp-coin"></span><span>${fmt(o.coins)} coins</span></div>` : "") : `<p class="muted small">Nothing yet</p>`);
    // a rough worth of each side, from what players paid lately, so nobody gets fleeced
    const val = (o) => o.items.reduce((a, [v, n]) => a + worth(v) * n, 0) + (o.coins || 0);
    const vm = val(mine), vt = val(theirs);
    const warn = vm > 40 && vt < vm * 0.5 ? `<p class="small bx-warn">⚠ You're giving about ${fmt(vm)} coins' worth for about ${fmt(vt)}. Make sure that's what you want.</p>` : "";
    const have = new Map(); for (const s of SV.inv) if (s) have.set(s[0], (have.get(s[0]) || 0) + s[1]);
    const h = `<div class="bx-tcols"><div class="bx-tcol"><h4>You give ${trade.okMine ? "<span class='bx-ok'>✓ Ready</span>" : ""}</h4>${list(mine, true)}<small class="bx-tval">worth ~${fmt(vm)} coins</small></div><div class="bx-tcol"><h4>${esc(trade.with)} gives ${trade.okTheirs ? "<span class='bx-ok'>✓ Ready</span>" : ""}</h4>${list(theirs)}<small class="bx-tval">worth ~${fmt(vt)} coins</small></div></div>
      ${warn}<p class="muted small">Tap your blocks to add them (tap again for more), or use − and +. Both press <b>Ready</b> to swap. Changing the offer resets Ready. Worth is a guess from recent trade board sales.</p>
      <div class="bx-pickgrid">${[...have].map(([v, n]) => { const inD = tradeDraft.items.get(v) || 0; return `<button class="bx-slot${BLOCKS[v].cat === "crate" ? " r" + BLOCKS[v].rarity : ""}${inD ? " picked" : ""}" data-tadd="${v}" title="${esc(BLOCKS[v].name)}"><img src="${icon(v)}" alt=""><b>${inD ? inD + "/" : ""}${n}</b></button>`; }).join("")}</div>
      <div class="bx-trow"><label>Coins <input type="number" id="bx-tcoins" min="0" max="${SV.coins}" value="${tradeDraft.coins}"></label><button class="secondary small" data-tclear="1">Clear my offer</button><button class="secondary small" data-tsend="1">Update offer</button><button class="primary" data-tok="1" ${trade.okMine ? "disabled" : ""}>${trade.okMine ? "Waiting…" : "Ready"}</button></div>`;
    $("#bx-trade-body").innerHTML = h;
  }
  function sendOffer() {
    net.emit("tradeOffer", { items: [...tradeDraft.items].filter(([, n]) => n > 0), coins: tradeDraft.coins }, (r) => { if (r && !r.ok && r.err) toastOnce(r.err); });
  }
  function onTradeClick(e) {
    const t = e.target.closest("button"); if (!t || !trade) return;
    if (t.dataset.tadd) {
      const v = +t.dataset.tadd, have = C.count(SV.inv, v), cur = tradeDraft.items.get(v) || 0;
      const step = BLOCKS[v].cat === "crate" ? 1 : Math.max(1, Math.min(16, have - cur));
      tradeDraft.items.set(v, cur + step > have ? 0 : cur + step);
      renderTrade(); clearTimeout(offerT); offerT = setTimeout(sendOffer, 500);
    }
    if (t.dataset.tminus || t.dataset.tplus) {
      const v = +(t.dataset.tminus || t.dataset.tplus), have = C.count(SV.inv, v), cur = tradeDraft.items.get(v) || 0;
      tradeDraft.items.set(v, Math.max(0, Math.min(have, cur + (t.dataset.tplus ? 1 : -1))));
      renderTrade(); clearTimeout(offerT); offerT = setTimeout(sendOffer, 400);
    }
    if (t.dataset.tclear) { tradeDraft = { items: new Map(), coins: 0 }; sendOffer(); }
    if (t.dataset.tsend) sendOffer();
    if (t.dataset.tok) net.emit("tradeOk", {}, (r) => { if (r && !r.ok && r.err) toastOnce(r.err); });
  }
  let offerT = 0;
  function onTradeInput(e) { if (e.target.id === "bx-tcoins") { tradeDraft.coins = Math.max(0, Math.min(SV.coins, e.target.value | 0)); clearTimeout(offerT); offerT = setTimeout(sendOffer, 300); } }

  // chat: typed lines, quick lines and emotes, plus a short log
  function renderChat() {
    const body = $("#bx-chat-body");
    if (!body.dataset.built) {
      body.dataset.built = "1";
      body.innerHTML = `<div class="bx-chatlog" id="bx-chatlog" aria-live="polite"></div>
        <form class="bx-chatform" autocomplete="off"><input id="bx-chat-in" maxlength="${C.CHAT_MAX}" placeholder="Say something to everyone…" enterkeyhint="send"><button class="primary small" type="submit">Send</button></form>
        <h4>Emotes</h4><div class="bx-emotes">${C.EMOTES.map((m) => `<button class="secondary small" data-emote="${m.key}" title="${esc(m.name)}"><span>${m.icon}</span><small>${esc(m.name)}</small></button>`).join("")}</div>
        <h4>Quick lines</h4><div class="dp-chatgrid">${C.QUICK_CHAT.map((t, k) => `<button class="secondary small" data-chat="${k}">${esc(t)}</button>`).join("")}</div>`;
    }
    renderChatLog();
    if (!touch) setTimeout(() => { const i = $("#bx-chat-in"); if (i && panel === "chat") i.focus(); }, 30);
  }
  function renderChatLog() {
    const el = $("#bx-chatlog"); if (!el) return;
    el.innerHTML = chatLog.length ? chatLog.slice(-30).map((l) => l.sys ? `<p class="sys">${esc(l.t)}</p>` : `<p${l.me ? ' class="me"' : ""}><b>${esc(l.name)}</b> ${esc(l.t)}</p>`).join("") : `<p class="sys">Nobody has said anything yet. Say hi!</p>`;
    el.scrollTop = el.scrollHeight;
  }
  function addChat(l) {
    l.at = performance.now();
    chatLog.push(l); if (chatLog.length > 60) chatLog.shift();
    if (panel === "chat") renderChatLog();
    renderFeed();
  }
  // the last few lines float in the corner for a while, so you can read chat while you play
  let feedT = 0;
  function renderFeed() {
    const el = $("#bx-feed"); if (!el) return;
    const now = performance.now(), live = chatLog.filter((l) => now - l.at < 12000).slice(-5);
    el.innerHTML = live.map((l) => `<p class="${l.sys ? "sys" : l.me ? "me" : ""}${now - l.at > 10000 ? " old" : ""}">${l.sys ? "" : `<b>${esc(l.name)}</b> `}${esc(l.t)}</p>`).join("");
    el.hidden = !live.length || panel === "chat";
    clearTimeout(feedT);
    if (live.length) feedT = setTimeout(renderFeed, 1000);
  }
  function sendChat(m, done) {
    if (!online && !offline) { toastOnce("Reconnecting… try again in a moment."); return; }
    net.emit("chat", m, (r) => { if (r && r.ok === false) { if (r.err) toastOnce(r.err); return; } if (done) done(); });
  }
  const meF = { mesh: null, floats: [] };
  function doEmote(e) {
    const m = C.EMOTES.find((q) => q.key === e); if (!m) return;
    net.emit("emote", { e }, (r) => {
      if (r && r.ok === false) return;
      if (offline) myEmote = { e, at: performance.now(), x: me.x, z: me.z };
      if (myAvatar && viewMode === 1) { meF.mesh = myAvatar; showFloat(meF, m.icon); }
      else toast(`${m.icon} You ${m.key === "heart" ? "loved it" : m.name.toLowerCase()}${viewMode === 1 ? "" : " (press <kbd>V</kbd> to see yourself)"}`, "", 1600);
    });
  }

  function openPanel(name) {
    if (panel === name && name !== "trade") { closePanel(); return; }
    if (name === "market" && !nearTown()) { toast("The market stall is in town. Press <b>T</b> to go there.", "", 3000); return; }
    panel = name;
    if (ghost) stopPlace();
    if (document.pointerLockElement) document.exitPointerLock();
    document.querySelectorAll("#bx-stage .dp-panel").forEach((p) => { p.hidden = p.id !== "bx-" + name; });
    if (name === "bag") { pick = -1; renderBag(); }
    if (name === "market") renderMarket();
    if (name === "board") renderBoard();
    if (name === "crates") renderCrates();
    if (name === "people") renderPeople();
    if (name === "builds") renderBuilds();
    if (name === "chat") { renderChat(); renderFeed(); }
    if (name === "trade") { tradeDraft = null; renderTrade(); }
    G("panel", name);
    breakHeld = placeHeld = false;
    for (const k in keys) keys[k] = false;
    $("#bx-click").hidden = true;
    renderPrompt();
  }
  function nearTown() { return C.inTown(Math.floor(me.x), Math.floor(me.z)) || Math.hypot(me.x - (C.TOWN.x0 + 10), me.z - (C.TOWN.z0 + 10)) < 22; }
  function closePanel() {
    if (panel === "help" && !SV.tut) { SV.tut = true; persist(); }
    const wasChat = panel === "chat";
    panel = "";
    document.querySelectorAll("#bx-stage .dp-panel").forEach((p) => { p.hidden = true; });
    if (wasChat) { const i = $("#bx-chat-in"); if (i) i.blur(); renderFeed(); }
    G("close");
    $("#bx-click").hidden = touch || pointerLocked || !joined;
    renderPrompt();
  }

  // ---------- open ----------
  let started = false;
  async function open() {
    if (!SV) { SV = loadSave(); viewMode = SV.view || 0; }
    G("init", goalsHost);
    bind();
    if (!THREE) {
      loading(true, "Loading 3D…");
      try { THREE = await import("./vendor/three.module.min.js"); }
      catch (e) { loading(true, "Your browser couldn't load the 3D world. Try updating it, or another browser."); return; }
      try { setupThree(); } catch (e) { console.error(e); loading(true, "3D graphics aren't available in this browser (WebGL is off)."); return; }
      renderMode();
    }
    resize();
    if (!started) { started = true; connect(); raf = requestAnimationFrame(frame); }
    else if (parked) unpark();
    else if (kicked) { loading(true, "Reconnecting…"); net.reconnect ? net.reconnect() : doJoin(); }
    renderAll();
    $("#bx-click").hidden = touch || !joined || !!panel;
  }

  window.Hideout = { open, _debug: () => ({ world, me, SV, others, myPlot, chunks, C, keys, get target() { return target; }, warp, place, setBreak(v) { breakHeld = v; }, net: () => net, get panel() { return panel; }, openPanel, setCell, get renderer() { return renderer; }, get camera() { return camera; }, get scene() { return scene; } }) };
})();

})(window.PortalClock);
