// Your Glint: a small save kept in this browser. It counts lifetime metres and
// the gems you've dug up, unlocks new looks for Glint as you go deeper, and
// banks a few hints. Nothing here costs money or needs an account.
(function () {
  const KEY = "rarefy.profile";
  const HINT_EVERY = 2000; // metres per hint
  const HINT_CAP = 5;

  const LOOKS = [
    { id: "classic", name: "Classic", need: 0 },
    { id: "mint", name: "Mint", need: 1000 },
    { id: "sunset", name: "Sunset", need: 2500 },
    { id: "party", name: "Party hat", need: 5000 },
    { id: "bubblegum", name: "Bubblegum", need: 8000 },
    { id: "miner", name: "Miner", need: 12000 },
    { id: "midnight", name: "Midnight", need: 20000 },
    { id: "tophat", name: "Top hat", need: 30000 },
    { id: "gold", name: "Solid gold", need: 50000 },
    { id: "crown", name: "Royal", need: 75000 },
    { id: "wizard", name: "Wizard", need: 100000 },
    { id: "halo", name: "Halo", legendary: 10 },
    { id: "prism", name: "Prism", need: 150000 },
  ];

  function blank() {
    return {
      metres: 0, answers: 0, gems: [0, 0, 0, 0, 0, 0], spent: [0, 0, 0, 0, 0, 0], games: 0, best: 0, look: "classic", hints: 1, hintsUsed: 0, hintMark: 0, seen: ["classic"],
      // Rewards from quests land here so "found" counts stay honest.
      bonus: [0, 0, 0, 0, 0, 0],
      runs: 0, dailies: 0, roomGames: 0, roomWins: 0, ranked: 0, bestRankTier: -1,
      quests: null, questDays: 0, questStreak: 0, questLast: null,
      badges: [],
    };
  }

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v && typeof v === "object") {
        const b = blank();
        for (const k of Object.keys(b)) if (v[k] === undefined) v[k] = b[k];
        if (!Array.isArray(v.gems) || v.gems.length !== 6) v.gems = b.gems;
        if (!Array.isArray(v.spent) || v.spent.length !== 6) v.spent = b.spent;
        if (!Array.isArray(v.bonus) || v.bonus.length !== 6) v.bonus = b.bonus;
        if (!Array.isArray(v.badges)) v.badges = [];
        return v;
      }
    } catch (_) {}
    return blank();
  }
  let P = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (_) {} }

  const isUnlocked = (l) => (l.legendary ? P.gems[5] >= l.legendary : P.metres >= l.need);
  function progressText(l) {
    if (isUnlocked(l)) return "Unlocked";
    if (l.legendary) return `${P.gems[5]} / ${l.legendary} Legendary answers`;
    return `${P.metres.toLocaleString()} / ${l.need.toLocaleString()} m`;
  }

  // Newly unlocked looks since they were last shown.
  function fresh() {
    const out = [];
    for (const l of LOOKS) if (isUnlocked(l) && !P.seen.includes(l.id)) { P.seen.push(l.id); out.push(l); }
    if (out.length) save();
    return out;
  }

  // One answer landed: points are metres, tier is the gem (0 Quartz .. 5 Prism).
  function record(points, tier) {
    points = Math.max(0, Math.round(Number(points) || 0));
    const lvBefore = level().level;
    P.metres += points;
    P.answers += 1;
    if (tier >= 0 && tier <= 5) P.gems[tier] += 1;
    let newHints = 0;
    while (P.metres - P.hintMark >= HINT_EVERY) {
      P.hintMark += HINT_EVERY;
      if (P.hints < HINT_CAP) { P.hints++; newHints++; }
    }
    const q = bump({ metres: points, answers: 1, t2: tier >= 2 ? 1 : 0, t3: tier >= 3 ? 1 : 0, t4: tier >= 4 ? 1 : 0 });
    const lv = level().level;
    save();
    return { unlocked: fresh(), newHints, levelUp: lv > lvBefore ? lv : 0, ...q, badges: badges() };
  }

  // A solo run ended. mode: daily | unlimited | challenge | ranked.
  function endGame(depth, mode) {
    P.games += 1;
    P.runs += 1;
    depth = Math.round(depth || 0);
    P.best = Math.max(P.best, depth);
    const ev = { runs: 1, big: depth >= 2000 ? 1 : 0 };
    if (mode === "daily") { P.dailies += 1; ev.daily = 1; }
    if (mode === "ranked") { P.ranked += 1; ev.ranked = 1; }
    const q = bump(ev);
    save();
    return { ...q, badges: badges() };
  }

  // A room game ended for this player.
  function endRoom(won, ranked) {
    P.games += 1;
    P.roomGames += 1;
    if (won) P.roomWins += 1;
    const ev = { room: 1 };
    if (ranked) { P.ranked += 1; ev.ranked = 1; }
    const q = bump(ev);
    save();
    return { ...q, badges: badges() };
  }

  // Ranked result came back; remember the best rank reached (tier index).
  function rankReached(tier) {
    if (typeof tier === "number" && tier > P.bestRankTier) { P.bestRankTier = tier; save(); }
    return { badges: badges() };
  }

  // ---------- Dig level: a slow, always-moving bar fed by lifetime metres ----------
  const TITLES = ["Newcomer", "Digger", "Tunneler", "Prospector", "Gem hunter", "Deep diver", "Cave sage", "Core walker", "Living legend"];
  const stepFor = (l) => 500 + 250 * (l - 1); // metres from level l to l+1
  function level(m) {
    m = m == null ? P.metres : m;
    let l = 1, base = 0;
    while (m >= base + stepFor(l)) { base += stepFor(l); l++; }
    const need = stepFor(l);
    return { level: l, into: m - base, need, pct: (m - base) / need, title: TITLES[Math.min(TITLES.length - 1, Math.floor((l - 1) / 5))] };
  }

  // ---------- Daily quests: three small goals a day, same for everyone ----------
  const QUESTS = [
    { id: "metres", text: "Dig 1,500 m", key: "metres", n: 1500 },
    { id: "metres2", text: "Dig 4,000 m", key: "metres", n: 4000 },
    { id: "answers", text: "Land 12 answers", key: "answers", n: 12 },
    { id: "t2", text: "Find 4 Amethysts or rarer", key: "t2", n: 4 },
    { id: "t3", text: "Find a Sapphire or rarer", key: "t3", n: 1 },
    { id: "t4", text: "Find an Emerald or rarer", key: "t4", n: 1 },
    { id: "daily", text: "Finish Today's Seven", key: "daily", n: 1 },
    { id: "ranked", text: "Play a ranked dig or ranked room", key: "ranked", n: 1 },
    { id: "room", text: "Play a game in a room", key: "room", n: 1 },
    { id: "runs", text: "Finish 2 solo runs", key: "runs", n: 2 },
    { id: "big", text: "Score 2,000+ in one run", key: "big", n: 1 },
  ];
  const EASY = ["metres", "answers", "t2"];
  // Each quest pays out gems for the Hideout; clearing all three opens a chest.
  const QUEST_PAY = { tier: 2, n: 3 }; // 3 Amethyst
  const CHEST_PAY = { tier: 3, n: 2 }; // 2 Sapphire + a hint
  const today = () => new Date().toISOString().slice(0, 10);
  function rng(seed) {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  }
  function pickQuests(day) {
    const r = rng("quests-" + day);
    const easy = EASY[Math.floor(r() * EASY.length)];
    const rest = QUESTS.filter((q) => q.id !== easy && !(easy === "metres" && q.id === "metres2"));
    const picks = [easy];
    while (picks.length < 3) {
      const q = rest.splice(Math.floor(r() * rest.length), 1)[0];
      if (picks.some((p) => QUESTS.find((x) => x.id === p).key === q.key)) continue;
      picks.push(q.id);
    }
    return picks;
  }
  function quests() {
    const d = today();
    const now = P.quests && P.quests.day === d ? P.quests : null;
    const def = (id) => QUESTS.find((q) => q.id === id);
    // Also swaps out a quest this copy of the game doesn't have; the others keep their progress.
    const keep = now ? now.list.filter((x) => def(x.id)) : [];
    if (!now || keep.length < now.list.length) {
      const fresh = pickQuests(d).filter((id) => !keep.some((x) => def(x.id).key === def(id).key)).map((id) => ({ id, have: 0, done: false }));
      P.quests = { day: d, list: [...keep, ...fresh].slice(0, 3), chest: !!now && now.chest };
      save();
    }
    return P.quests;
  }
  function questView() {
    const q = quests();
    return {
      day: q.day, chest: q.chest, streak: P.questStreak,
      list: q.list.map((x) => { const def = QUESTS.find((d) => d.id === x.id) || { text: x.id, n: 1 }; return { id: x.id, text: def.text, have: Math.min(x.have, def.n), n: def.n, done: x.done }; }),
      pay: QUEST_PAY, chestPay: CHEST_PAY,
    };
  }
  function bump(ev) {
    const q = quests();
    const done = [];
    for (const x of q.list) {
      const def = QUESTS.find((d) => d.id === x.id);
      if (!def || x.done || !ev[def.key]) continue;
      x.have += ev[def.key];
      if (x.have >= def.n) { x.done = true; P.bonus[QUEST_PAY.tier] += QUEST_PAY.n; done.push(def.text); }
    }
    let chest = false;
    if (!q.chest && q.list.every((x) => x.done)) {
      q.chest = chest = true;
      P.bonus[CHEST_PAY.tier] += CHEST_PAY.n;
      if (P.hints < HINT_CAP) P.hints++;
      const y = new Date(q.day + "T00:00:00Z"); y.setUTCDate(y.getUTCDate() - 1);
      P.questStreak = P.questLast === y.toISOString().slice(0, 10) ? P.questStreak + 1 : 1;
      P.questLast = q.day;
      P.questDays += 1;
    }
    return { questsDone: done, chest };
  }
  // Quest streak shown only while it's still alive (done today or yesterday).
  function questStreak() {
    if (!P.questLast) return 0;
    const y = new Date(); y.setUTCDate(y.getUTCDate() - 1);
    return P.questLast === today() || P.questLast === y.toISOString().slice(0, 10) ? P.questStreak : 0;
  }

  // ---------- Badges: little milestones, checked after anything happens ----------
  const dailyStreak = () => { try { return (JSON.parse(localStorage.getItem("rarefy.streak") || "null") || {}).count || 0; } catch (_) { return 0; } };
  const BADGES = [
    { id: "first", icon: "⛏", name: "First find", text: "Land your first answer", ok: () => P.answers >= 1 },
    { id: "hundred", icon: "💯", name: "Century", text: "Land 100 answers", ok: () => P.answers >= 100 },
    { id: "thousand", icon: "🏔", name: "Thousand finds", text: "Land 1,000 answers", ok: () => P.answers >= 1000 },
    { id: "km10", icon: "🕳", name: "10 km down", text: "Dig 10,000 m in total", ok: () => P.metres >= 10000 },
    { id: "km100", icon: "🌋", name: "100 km down", text: "Dig 100,000 m in total", ok: () => P.metres >= 100000 },
    { id: "sapphire", icon: "🔷", name: "Deep cut", text: "Find a Sapphire", ok: () => P.gems[3] + P.gems[4] + P.gems[5] >= 1 },
    { id: "emeralds", icon: "💚", name: "Emerald eye", text: "Find 10 Emeralds", ok: () => P.gems[4] >= 10 },
    { id: "prism", icon: "🌈", name: "Legendary", text: "Find a Prism (a Legendary answer)", ok: () => P.gems[5] >= 1 },
    { id: "run3k", icon: "🚀", name: "Big run", text: "Score 3,000+ in one run", ok: () => P.best >= 3000 },
    { id: "run8k", icon: "🛸", name: "Huge run", text: "Score 8,000+ in one run", ok: () => P.best >= 8000 },
    { id: "streak3", icon: "🔥", name: "On a roll", text: "3-day Today's Seven streak", ok: () => dailyStreak() >= 3 },
    { id: "streak7", icon: "☄", name: "Week of digs", text: "7-day Today's Seven streak", ok: () => dailyStreak() >= 7 },
    { id: "room1", icon: "🎉", name: "Party starter", text: "Play a game in a room", ok: () => P.roomGames >= 1 },
    { id: "roomwin", icon: "🏆", name: "Room champ", text: "Win a room game", ok: () => P.roomWins >= 1 },
    { id: "room10", icon: "🎊", name: "Life of the party", text: "Play 10 room games", ok: () => P.roomGames >= 10 },
    { id: "ranked1", icon: "⬢", name: "Ranked rookie", text: "Play a ranked game", ok: () => P.ranked >= 1 },
    { id: "silver", icon: "🥈", name: "Climber", text: "Reach Silver in Ranked", ok: () => P.bestRankTier >= 3 },
    { id: "gold", icon: "🥇", name: "Gold digger", text: "Reach Gold in Ranked", ok: () => P.bestRankTier >= 4 },
    { id: "quests", icon: "📜", name: "Questing", text: "Clear all three daily quests", ok: () => P.questDays >= 1 },
    { id: "quest7", icon: "🗝", name: "Regular", text: "Clear the quests 7 days running", ok: () => P.questStreak >= 7 },
    { id: "looks5", icon: "🎩", name: "Dress-up", text: "Unlock 5 Glint looks", ok: () => LOOKS.filter(isUnlocked).length >= 5 },
    { id: "lv10", icon: "⭐", name: "Level 10", text: "Reach dig level 10", ok: () => level().level >= 10 },
  ];
  function badges() {
    const out = [];
    for (const b of BADGES) if (!P.badges.includes(b.id) && b.ok()) { P.badges.push(b.id); out.push(b); }
    if (out.length) save();
    return out;
  }

  function useHint() {
    if (P.hints <= 0) return false;
    P.hints--; P.hintsUsed++; save();
    return true;
  }

  function wallet() { return P.gems.map((g, i) => Math.max(0, g + P.bonus[i] - P.spent[i])); }
  function spend(tier, n) {
    const w = wallet();
    if (w[tier] < n) return false;
    P.spent[tier] += n; save();
    return true;
  }
  function refund(tier, n) { P.spent[tier] = Math.max(0, P.spent[tier] - n); save(); }

  function setLook(id) {
    const l = LOOKS.find((x) => x.id === id);
    if (!l || !isUnlocked(l)) return false;
    P.look = id; save();
    if (window.Mascot && Mascot.setLook) Mascot.setLook(id);
    return true;
  }

  // Next thing to work toward, for a one-line nudge.
  function nextGoal() {
    const l = LOOKS.find((x) => !isUnlocked(x) && !x.legendary);
    return l ? { name: l.name, left: l.need - P.metres } : null;
  }

  // ---------- Save code: move your whole Rarefy save to another browser ----------
  // Everything Rarefy keeps in this browser (Glint, streak, ranked receipts,
  // Hideout bases, name) packed into one code you can copy and paste.
  const CODE_TAG = "RAREFY1.";
  const b64 = (bytes) => { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (str) => { const s = atob(str); const out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; };
  async function pipe(bytes, Stream) {
    const res = new Response(new Blob([bytes]).stream().pipeThrough(new Stream("gzip")));
    return new Uint8Array(await res.arrayBuffer());
  }
  async function exportCode() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("rarefy.") && k !== "rarefy.seenRelease") data[k] = localStorage.getItem(k);
    }
    let bytes = new TextEncoder().encode(JSON.stringify({ v: 1, at: Date.now(), data }));
    let z = "0";
    if (typeof CompressionStream === "function") { try { bytes = await pipe(bytes, CompressionStream); z = "z"; } catch (_) {} }
    return CODE_TAG + z + b64(bytes);
  }
  async function readCode(code) {
    code = String(code || "").replace(/\s+/g, "");
    if (!code.startsWith(CODE_TAG)) throw new Error("That doesn't look like a Rarefy save code.");
    const z = code[CODE_TAG.length];
    let bytes = unb64(code.slice(CODE_TAG.length + 1));
    if (z === "z") bytes = await pipe(bytes, DecompressionStream);
    const obj = JSON.parse(new TextDecoder().decode(bytes));
    if (!obj || obj.v !== 1 || typeof obj.data !== "object") throw new Error("That save code is damaged.");
    let prof = null;
    try { prof = JSON.parse(obj.data[KEY] || "null"); } catch (_) {}
    return { data: obj.data, at: obj.at, metres: (prof && prof.metres) || 0, level: level((prof && prof.metres) || 0).level };
  }
  function applyCode(parsed) {
    for (const [k, v] of Object.entries(parsed.data)) if (k.startsWith("rarefy.") && typeof v === "string") localStorage.setItem(k, v);
    P = load(); // so nothing saved before the page reloads puts the old one back
  }

  // Players from before badges existed get the ones they've already earned, quietly.
  badges();
  if (window.Mascot && Mascot.setLook) Mascot.setLook(P.look);

  window.Profile = {
    LOOKS, BADGES, get: () => P, record, endGame, endRoom, rankReached, useHint, wallet, spend, refund, setLook, isUnlocked, progressText, nextGoal, fresh,
    level, questView, questStreak, badges, exportCode, readCode, applyCode,
    reset() { P = blank(); save(); if (window.Mascot) Mascot.setLook("classic"); },
  };
})();
