/* Rarefy client: screens, solo runs (Unlimited, Daily, Challenge) and live rooms. */
(function () {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const store = {
    get(k, d) { try { const v = localStorage.getItem("rarefy." + k); return v === null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem("rarefy." + k, JSON.stringify(v)); } catch (_) {} },
  };

  // Topics this device has played in rooms, oldest first. Sent when joining a
  // room so the next game steers clear of questions you've already had.
  const seenTopics = () => { const v = store.get("seenTopics", []); return Array.isArray(v) ? v.slice(-400) : []; };
  function noteTopic(t) {
    if (!t) return;
    const list = seenTopics().filter((x) => x !== t);
    list.push(t);
    store.set("seenTopics", list.slice(-400));
  }

  // A persistent player id for daily scores and answer learning.
  let pid = store.get("pid", null);
  // Someone brand new starts inside a question (see THE OPENING below).
  if (!pid && store.get("intro", null) === null) store.set("intro", "new");
  if (!pid) { pid = "p_" + Math.random().toString(36).slice(2) + Date.now().toString(36); store.set("pid", pid); }

  // A per-tab token for room seats. sessionStorage survives reloads of this tab
  // but is separate per tab, so two tabs on one device are two players.
  let roomToken = null;
  try { roomToken = sessionStorage.getItem("rarefy.roomToken"); } catch (_) {}
  if (!roomToken) {
    roomToken = "t_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
    try { sessionStorage.setItem("rarefy.roomToken", roomToken); } catch (_) {}
  }

  let META = { categories: [], levels: ["Super easy", "Easy", "Medium", "Hard", "Very hard"], tiers: [] };
  const TIER_NAMES = ["Everyone's pick", "Too clever", "Good pick", "Deep cut", "Obscure", "Legendary"];
  const GEM_NAMES = ["Quartz", "Pyrite", "Amethyst", "Sapphire", "Emerald", "Prism"];
  const TIER_SQUARES = ["⬜", "🟨", "🟪", "🟦", "🟩", "🌈"];

  // ---------- screens ----------
  let current = "home";
  function show(name) {
    // Screens slide in from the side you're heading: deeper in from the right,
    // back home from the left, with a soft swish.
    if (name !== current) {
      const back = name === "home";
      document.body.dataset.nav = back ? "back" : "fwd";
      if (name !== "hideout" && current !== "hideout") FX.sound.whoosh(back);
    }
    $$(".screen").forEach((s) => s.removeAttribute("data-active"));
    const el = $("#screen-" + name);
    if (el) el.setAttribute("data-active", "");
    current = name;
    if (window.Ads) Ads.fill(el);
    $("#btn-home").hidden = name === "home";
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  // Glint the voxel mascot, one instance per screen that shows him
  const noBuddy = { hop() {}, boost() {}, fall() {}, celebrate() {} };
  const mountBuddy = (sel, o) => { try { return window.Mascot ? Mascot.mount($(sel), o) : noBuddy; } catch (_) { return noBuddy; } };
  const buddy = {
    home: mountBuddy("#home-mascot", { gems: true, parallax: true, play: true, scale: 2.3, anchor: 0.5 }),
    play: mountBuddy("#play-buddy", { scale: 0.72, anchor: 0.8, shadow: false }),
    game: mountBuddy("#game-buddy", { scale: 0.72, anchor: 0.8, shadow: false }),
    over: mountBuddy("#over-mascot", { scale: 0.9, anchor: 0.55 }),
    final: mountBuddy("#final-mascot", { scale: 0.9, anchor: 0.55 }),
    profile: mountBuddy("#prof-mascot", { scale: 1.3, anchor: 0.6, play: true }),
  };

  const noDig = { dig: (p, t, done) => { if (done) done(); return 0; }, setScore() {}, setRivals() {}, rev() {}, clank() {}, reset() {}, state: () => ({ depth: 0, layer: "Topsoil", finds: [] }) };
  const mountDig = (sel) => { try { return window.Dig ? Dig.mount($(sel)) : noDig; } catch (_) { return noDig; } };
  const digs = { play: mountDig("#play-dig"), game: mountDig("#game-dig") };
  function digSummary(el, st) {
    if (!el) return;
    if (!st || st.depth <= 0) { el.innerHTML = ""; return; }
    const icons = st.finds.slice(0, 12).map((f) => `<span class="find" title="${esc(f.name)}"><img src="${Dig.iconURL(f.key)}" alt="">${f.count > 1 ? `<b>${f.count}</b>` : ""}</span>`).join("");
    const total = st.finds.reduce((n, f) => n + f.count, 0);
    el.innerHTML = `<div class="dig-depth">Dug <b>${st.depth.toLocaleString()} m</b> down to the <b>${esc(st.layer)}</b></div>` +
      (total ? `<div class="dig-finds">${icons}</div><div class="muted small">${total} find${total === 1 ? "" : "s"} on the way down</div>` : "");
  }

  let toastTimer = null;
  // ---------- Your Glint (profile.js) ----------
  let lastRecordedRound = null;
  const hasProfile = () => !!window.Profile;
  function profileRecord(points, tier, quiet) {
    if (!hasProfile()) return;
    const r = Profile.record(points, tier);
    const notes = [];
    if (r.levelUp) notes.push(`⭐ Dig level ${r.levelUp}!`);
    for (const l of r.unlocked) notes.push(`New look unlocked: ${l.name}!`);
    if (r.newHints) notes.push(`+${r.newHints} hint${r.newHints > 1 ? "s" : ""} banked`);
    celebrate(r, notes, quiet ? 2600 : 1800);
    renderHintBtn();
  }
  // Rewards (levels, quests, badges) queue up as short toasts after the moment
  // they were earned, so they never cover the answer reveal.
  const rewardQueue = [];
  let rewardBusy = false;
  function celebrate(r, notes = [], delay = 1200) {
    if (!r) return;
    for (const q of r.questsDone || []) notes.push(`📜 Quest done: ${q} · +3 Amethyst`);
    if (r.chest) notes.push(`🎁 All 3 quests done! +2 Sapphire and a hint`);
    for (const b of r.badges || []) notes.push(`${b.icon} Badge: ${b.name}`);
    if (!notes.length) return;
    rewardQueue.push(...notes);
    if (!rewardBusy) { rewardBusy = true; setTimeout(nextReward, delay); }
    if (r.chest || (r.badges && r.badges.length)) setTimeout(() => { try { FX.sound.pop(); } catch (_) {} }, delay);
  }
  function nextReward() {
    const m = rewardQueue.shift();
    if (!m) { rewardBusy = false; return; }
    toast(m, 2600);
    setTimeout(nextReward, 2800);
  }
  function renderHintBtn() {
    const b = $("#play-hint");
    if (!b) return;
    const ok = hasProfile() && run && run.mode === "unlimited";
    b.hidden = !ok;
    if (!ok) return;
    const n = Profile.get().hints;
    $("#play-hint-n").textContent = `(${n} left)`;
    b.disabled = n <= 0 || !!(run && run.hinted);
  }

  function toast(msg, ms = 2200) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), ms);
  }

  function avatarColor(name) {
    const palette = ["#ffcf4a", "#ff8fb1", "#8fd3ff", "#9dffb0", "#c9a7ff", "#ffb07a", "#7affea", "#f6ff8f"];
    let h = 0;
    for (const c of String(name)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return palette[h % palette.length];
  }
  function avatar(name) {
    const initial = (String(name).trim()[0] || "?").toUpperCase();
    return `<span class="avatar" style="background:${avatarColor(name)}">${esc(initial)}</span>`;
  }

  function hearts(el, lives, max, breakIndex = -1) {
    let html = "";
    for (let i = 0; i < max; i++) html += FX.heartSVG(i >= lives);
    el.innerHTML = html;
    if (breakIndex >= 0 && el.children[breakIndex]) el.children[breakIndex].classList.add("breaking");
  }

  function myName() { return store.get("name", ""); }
  function setMyName(n) { if (n) store.set("name", String(n).trim().slice(0, 18)); }

  async function api(path, opts) {
    // Give up after 8s so a dropped request never leaves "Checking…" stuck.
    const signal = window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined;
    const res = await fetch(path, opts && opts.body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(opts.body), signal } : { signal });
    if (!res.ok) {
      let msg = "Something went wrong.";
      try { msg = (await res.json()).error || msg; } catch (_) {}
      throw new Error(msg);
    }
    return res.json();
  }

  // ---------- timer helper (used by solo and rooms) ----------
  function makeTimer(fillEl, numEl, barEl) {
    let raf = null, endAt = 0, dur = 1, onEnd = null, lastSec = null;
    function frame() {
      const left = Math.max(0, endAt - Date.now());
      const frac = left / dur;
      fillEl.style.transform = `scaleX(${frac})`;
      fillEl.style.backgroundPosition = `${(1 - frac) * 100}% 0`;
      const sec = Math.ceil(left / 1000);
      numEl.textContent = sec;
      barEl.classList.toggle("urgent", left < 3500 && left > 0);
      if (sec !== lastSec && left > 0 && left < 4000) FX.sound.tick(left < 2000);
      lastSec = sec;
      if (left <= 0) { stop(); if (onEnd) onEnd(); return; }
      raf = requestAnimationFrame(frame);
    }
    function start(ms, total, cb) {
      stop();
      endAt = Date.now() + ms;
      dur = total || ms;
      onEnd = cb;
      lastSec = null;
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
      barEl.classList.remove("urgent");
    }
    function freeze() { stop(); }
    return { start, stop, freeze, remaining: () => Math.max(0, endAt - Date.now()) };
  }

  function answerLists(top, deep) {
    const topHtml = (top || []).map((a) => `<li>${esc(a.display)}${a.share != null ? `<span>${Math.round(a.share * 100)}%</span>` : ""}</li>`).join("");
    const deepHtml = (deep || []).map((d) => `<li>${esc(d)}</li>`).join("");
    return `<div><h4>Most common</h4><ol>${topHtml || "<li>—</li>"}</ol></div><div><h4>Deep cuts</h4><ul>${deepHtml || "<li>—</li>"}</ul></div>`;
  }

  function enterCard(el) {
    el.classList.remove("enter");
    void el.offsetWidth;
    el.classList.add("enter");
  }

  // =====================================================================
  // SOLO RUNS
  // =====================================================================
  const soloTimer = makeTimer($("#play-timer"), $("#play-timer-num"), $(".timer-bar"));
  let run = null;
  let nextTimer = null;

  // Time per solo question: "Auto" (16 seconds, a little less each question,
  // never under 8) or a fixed number of seconds the player picks. The daily
  // and challenges always use Auto so everyone gets the same clock.
  const TIME_STEPS = [0, 5, 8, 10, 15, 20, 25, 30, 45, 60];
  const fixedClock = () => !!(run && (run.mode === "daily" || run.mode === "ranked" || run.challenge));
  function soloPref() { return fixedClock() ? 0 : store.get("soloTime", 0); }
  function soloTimeFor(i) {
    const pref = soloPref();
    if (pref > 0) return pref * 1000;
    return Math.max(8000, 16000 - i * 400);
  }
  function stepTime(cur, d) {
    const steps = TIME_STEPS.slice(1);
    if (!cur) return d > 0 ? 20 : 15; // from Auto (about 16 seconds)
    let k = steps.indexOf(cur);
    if (k < 0) k = steps.findIndex((x) => x >= cur);
    if (k < 0) k = steps.length - 1;
    return steps[Math.max(0, Math.min(steps.length - 1, k + (d > 0 ? 1 : -1)))];
  }
  function renderSoloTime() {
    const locked = fixedClock();
    for (const id of ["#play-time-q", "#play-time-r"]) {
      const el = $(id);
      if (!el) continue;
      el.classList.toggle("hidden", !!locked);
      const pref = soloPref();
      el.querySelector(".time-val").textContent = pref > 0 ? pref + "s" : "Auto";
    }
  }
  for (const id of ["#play-time-q", "#play-time-r"]) {
    $(id).addEventListener("click", (e) => {
      const b = e.target.closest("button[data-d]");
      if (!b || !run || fixedClock()) return;
      const next = stepTime(soloPref(), Number(b.dataset.d));
      store.set("soloTime", next);
      renderSoloTime();
      // Changing it mid-question resets this question's clock to the new time,
      // minus what has already ticked by.
      if (!run.answered && run.qStart) {
        const total = soloTimeFor(run.i);
        const left = Math.max(1500, total - (Date.now() - run.qStart));
        soloTimer.start(left, total, onSoloTimeout);
      }
      if (id === "#play-time-q") $("#play-input").focus({ preventScroll: true });
    });
  }

  // ---------- THE OPENING ----------
  // A new player's first three questions, before any menu: name something, see
  // how deep it digs, then go rarer. No clock, no lives, one tap to skip.
  // Each topic's list is topped up in server/topics/aa_opening.js.
  const INTRO = [
    { id: "pizza_toppings", prompt: "Name a pizza topping", category: "Food & Drink", say: "", help: "Pepperoni" },
    { id: "pizza_toppings", prompt: "Name a pizza topping", category: "Food & Drink", say: "Now go rarer!", help: "Artichokes" },
    { id: "fruits", prompt: "Name a fruit", category: "Food & Drink", say: "How rare can you go?", help: "Papaya" },
  ];
  let introHelp = null;
  // Stuck for 10 seconds? Offer one answer to tap.
  function armIntroHelp() {
    clearTimeout(introHelp);
    const mine = run;
    if (!mine || mine.mode !== "intro") return;
    introHelp = setTimeout(() => {
      if (run !== mine || mine.answered || mine.busy || $("#play-input").value.trim()) return;
      const fb = $("#play-feedback"), b = document.createElement("button");
      b.type = "button";
      b.className = "flag-btn";
      b.textContent = `Try “${mine.question.help}”`;
      b.addEventListener("click", () => { $("#play-input").value = mine.question.help; $("#play-form").requestSubmit(); });
      fb.className = "feedback";
      fb.replaceChildren(b);
    }, 10000);
  }
  $("#play-input").addEventListener("input", armIntroHelp);
  function introDone() { clearTimeout(introHelp); store.set("intro", "done"); }
  function finishIntro() {
    const best = run.results.slice().sort((a, b) => b.points - a.points)[0];
    introDone();
    run = null;
    show("welcome");
    const stage = $("#welcome-gem");
    stage.style.setProperty("--ray", FX.tierColor(best.tier) + "66");
    stage.innerHTML = `<div class="rays"></div>` + (window.Mascot ? `<canvas class="gem gem3d"></canvas>` : FX.gemSVG(best.tier));
    const g3 = stage.querySelector(".gem3d");
    if (g3) Mascot.bigGem(g3, best.tier);
    $("#welcome-find").innerHTML = `<b class="t${best.tier}">${esc(best.display)}</b><span>${TIER_NAMES[best.tier]} · ${best.points} m</span>`;
    setTimeout(() => FX.burstAt(stage, best.tier, 1.2), 250);
  }

  function startRun(mode, opts = {}) {
    if (store.get("intro", null) === "new" && mode !== "intro") introDone();
    $("#screen-play").classList.toggle("intro", mode === "intro");
    run = {
      mode,
      seed: opts.seed || Math.random().toString(36).slice(2, 10),
      level: opts.level || store.get("level", 3),
      cats: opts.cats || store.get("cats", []),
      count: opts.count || null,
      lives: mode === "daily" || mode === "ranked" || mode === "intro" ? null : 3,
      sid: opts.sid || null,
      maxLives: 3,
      i: 0,
      score: 0,
      results: [],
      challenge: opts.challenge || null,
      date: opts.date || null,
      archive: !!opts.archive,
      busy: false,
      question: null,
      live: true,
    };
    $("#play-score").dataset.value = 0;
    $("#play-score").textContent = "0";
    $("#play-skip").hidden = mode === "daily" || mode === "ranked";
    show("play");
    FX.sound.start();
    digs.play.reset();
    loadQuestion();
  }

  function renderSoloHud() {
    if (run.lives === null) {
      $("#play-lives").innerHTML = "";
      $("#play-qnum").textContent = `Question ${run.i + 1} of ${run.count}`;
    } else {
      hearts($("#play-lives"), run.lives, run.maxLives);
      $("#play-qnum").textContent = `Question ${run.i + 1}`;
    }
  }

  async function loadQuestion() {
    clearTimeout(nextTimer);
    $("#play-result").classList.add("hidden");
    $("#screen-play").classList.remove("answered");
    $("#play-form").classList.remove("disabled");
    $("#play-feedback").textContent = "";
    $("#play-feedback").className = "feedback";
    $("#play-input").value = "";
    if (run) run.hinted = false;
    renderHintBtn();
    renderSoloHud();
    let clock = null;
    try {
      if (run.mode === "intro") {
        run.question = INTRO[run.i];
      } else if (run.mode === "ranked") {
        const data = await api("/api/ranked/question?sid=" + encodeURIComponent(run.sid));
        run.question = data.question;
        run.i = data.i;
        clock = { ms: Math.max(1000, data.ms), total: data.total };
      } else {
        const qs = new URLSearchParams({ seed: run.seed, i: run.i, level: run.level, cats: (run.cats || []).join(",") });
        const data = await api("/api/run/question?" + qs);
        run.question = data.question;
      }
    } catch (e) {
      if (!rankedGone(e)) toast(e.message);
      return goHome();
    }
    renderSoloHud();
    const q = run.question;
    $("#play-cat").textContent = run.mode === "intro" ? q.say : q.category;
    $("#play-cat").hidden = run.mode === "intro" && !q.say;
    $("#play-card").dataset.cat = catSlug(q.category);
    $("#play-count").textContent = q.level >= 4 ? "Deep cut" : q.kind === "letter" ? "Letter round" : "";
    $("#play-prompt").textContent = q.prompt;
    enterCard($("#play-card"));
    run.answered = false;
    run.qStart = Date.now();
    if (run.mode === "intro") { soloTimer.stop(); armIntroHelp(); } else {
      const ms = clock ? clock.ms : soloTimeFor(run.i);
      soloTimer.start(ms, clock ? clock.total : ms, onSoloTimeout);
    }
    renderSoloTime();
    setTimeout(() => $("#play-input").focus({ preventScroll: true }), 50);
  }

  $("#play-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!run || run.answered || run.busy) return;
    const input = $("#play-input");
    const answer = input.value.trim();
    if (!answer) return;
    const mine = run; // a slow reply must not touch a newer run
    run.busy = true;
    const slow = setTimeout(() => { $("#play-feedback").textContent = `Checking “${answer}”…`; $("#play-feedback").className = "feedback"; }, 450);
    try {
      const ranked = run.mode === "ranked";
      const r = ranked
        ? await api("/api/ranked/guess", { body: { sid: run.sid, answer } })
        : await api("/api/run/guess", { body: { qid: run.question.id, answer, token: pid } });
      clearTimeout(slow);
      if (run !== mine || run.answered) return;
      if (r.timeUp) {
        run.answered = true;
        soloTimer.stop();
        loseLife();
        run.results.push({ prompt: run.question.prompt, display: null, tier: -1, points: 0 });
        showSoloResult({ tier: -1, top: r.topAnswers, deep: r.deepCuts, missText: "Time's up!" });
        return;
      }
      if (!r.ok) {
        wrongGuess($("#play-form"), $("#play-feedback"), answer);
        if (r.reason === "deny" && r.note) $("#play-feedback").textContent = `“${answer}”: ${r.note} Keep trying!`;
        else if (run.mode === "daily") offerFlag($("#play-feedback"), run.question.id, answer);
        input.value = "";
        armIntroHelp();
        return;
      }
      if (run.mode === "intro" && run.results.some((x) => x.display === r.display)) {
        $("#play-feedback").textContent = "You said that one. Go rarer!";
        $("#play-feedback").className = "feedback";
        input.value = "";
        armIntroHelp();
        return;
      }
      run.answered = true;
      soloTimer.stop();
      const secsLeft = soloTimer.remaining();
      onSoloCorrect(r, secsLeft);
    } catch (err) {
      if (run !== mine) return;
      if (rankedGone(err)) return goHome();
      $("#play-feedback").textContent = "Connection blip. Send it again!";
      $("#play-feedback").className = "feedback bad";
    } finally {
      clearTimeout(slow);
      mine.busy = false;
    }
  });

  // Today's Seven only: a real answer the list missed can be flagged in one tap.
  // Flags feed the next curation pass, and three players flagging the same
  // answer teach it to the game.
  function offerFlag(fb, qid, answer) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "flag-btn";
    b.textContent = "It should count";
    b.addEventListener("click", async () => {
      b.disabled = true;
      try { await api("/api/daily/flag", { body: { qid, answer, token: pid } }); } catch (_) {}
      fb.textContent = `Thanks! We'll look at “${answer}”. Keep digging!`;
      fb.className = "feedback";
      $("#play-input").focus({ preventScroll: true });
    });
    fb.append(" ", b);
  }

  function wrongGuess(form, fb, answer) {
    form.classList.remove("shake");
    void form.offsetWidth;
    form.classList.add("shake");
    fb.textContent = `“${answer}” isn't on the list. Keep trying!`;
    fb.className = "feedback bad";
    FX.flash("rgba(255,93,122,.55)");
    FX.sound.wrong();
    if (navigator.vibrate) navigator.vibrate(40);
  }

  function onSoloCorrect(r, msLeft) {
    const points = r.points;
    run.score += points;
    run.results.push({ prompt: run.question.prompt, display: r.display, tier: r.tier, points });
    run.streak = r.tier >= 2 ? (run.streak || 0) + 1 : 0;
    // The opening counts too, just without the reward pop-ups.
    if (run.mode === "intro") { if (hasProfile()) Profile.record(points, r.tier); } else profileRecord(points, r.tier);
    showSoloResult({ tier: r.tier, display: r.display, typed: r.typed, web: r.web, points, share: r.share, learned: r.learned, top: r.topAnswers, deep: r.deepCuts });
  }

  function showSoloResult({ tier, display, typed, web, points, share, learned, top, deep, missText }) {
    $("#play-result").style.setProperty("--tc", tier >= 0 ? FX.tierColor(tier) : "#ff5d7a");
    $("#play-result").dataset.tier = tier;
    $("#play-streak").hidden = true;
    $("#play-form").classList.add("disabled");
    $("#screen-play").classList.add("answered");
    $("#play-input").blur();
    const res = $("#play-result");
    res.classList.remove("hidden");
    const stage = $("#play-gem");
    stage.classList.toggle("miss", tier < 0);
    stage.style.setProperty("--ray", tier >= 0 ? FX.tierColor(tier) + "66" : "transparent");
    stage.innerHTML = "";
    let climbMs = 0;
    const meter = $("#play-meter");
    if (tier >= 0) {
      res.classList.add("suspense");
      meter.hidden = false;
      $("#play-tier").innerHTML = `<small class="t${tier}">${GEM_NAMES[tier]}</small><span class="t${tier}">${TIER_NAMES[tier]}</span>`;
      $("#play-answer").innerHTML = esc(display) + (typed ? `<small class="typed">autocorrected from “${esc(typed)}”</small>` : web ? `<small class="typed">not on our list yet, so we checked it online ✓</small>` : "");
      $("#play-answer").classList.remove("stamp"); void res.offsetWidth; $("#play-answer").classList.add("stamp");
      $("#play-points").textContent = "+0";
      $("#play-points").hidden = false;
      $("#play-share").textContent = learned
        ? "A brand-new answer the crowd taught us."
        : share != null ? `${share < 0.01 ? "Under 1" : Math.round(share * 100)}% of players said this` : "";
      const myRun = run;
      // Glint digs first (the machine hints how rare it was), then the gem lands.
      meter.classList.add("waiting");
      [...meter.children].forEach((seg) => (seg.className = ""));
      const reveal = () => {
        if (run !== myRun) return;
        meter.classList.remove("waiting");
        [...meter.children].forEach((seg, i) => (seg.className = i <= tier ? "lit t" + i : ""));
        res.classList.remove("suspense");
        stage.innerHTML = (tier >= 2 ? `<div class="rays"></div>` : "") + (window.Mascot ? `<canvas class="gem gem3d"></canvas>` : FX.gemSVG(tier));
        const g3 = stage.querySelector(".gem3d");
        if (g3) Mascot.bigGem(g3, tier);
        FX.sound.slam(tier);
        FX.sound.correct(tier);
        FX.flash(FX.tierColor(tier), tier >= 4);
        if (tier >= 3) FX.shake($("#screen-play"), tier >= 5);
        setTimeout(() => FX.burstAt(stage, tier, 1.2), 90);
        if (tier === 5) setTimeout(() => FX.confetti(110), 250);
        FX.rollNumber($("#play-points"), points, { prefix: "+" });
        // The points fly up into the depth counter, which bumps as they land.
        const score = run.score;
        const land = () => {
          const box = $("#play-score").parentElement;
          box.classList.remove("bump");
          void box.offsetWidth;
          box.classList.add("bump");
          FX.rollNumber($("#play-score"), score);
          FX.sound.coin();
        };
        setTimeout(() => FX.fly($("#play-points"), $("#play-score"), "+" + points, FX.tierColor(tier), land), 650);
        showStreak(run.streak || 0, tier);
      };
      climbMs = digs.play.dig(points, tier, reveal) + 300;
    } else {
      run.streak = 0;
      showStreak(0);
      meter.hidden = true;
      digs.play.clank();
      res.classList.remove("suspense");
      stage.innerHTML = FX.gemSVG(tier);
      FX.shake($("#play-card"), false);
      $("#play-tier").innerHTML = `<span style="color:var(--bad)">${esc(missText || "Time's up!")}</span>`;
      $("#play-answer").textContent = "These would have counted:";
      $("#play-points").hidden = true;
      $("#play-share").textContent = "";
    }
    $("#play-lists").innerHTML = answerLists(top, deep);
    // Keep the dig in view while Glint drills; misses go straight to the answers.
    // The result is laid out to fit one screen, so keep it at the top.
    window.scrollTo({ top: 0, behavior: "smooth" });

    const over = (run.lives !== null && run.lives <= 0) || (run.count && run.i + 1 >= run.count);
    $("#play-next span").textContent = over ? (run.mode === "intro" ? "See your best find" : "See results") : "Next";
    // Wait for the player: Next, Enter or Space moves on (no auto-advance).
    const prog = $("#play-next-progress");
    prog.style.transition = "none";
    prog.style.width = "0";
    clearTimeout(nextTimer);
    run.readyForNext = Date.now() + 600; // a beat so a held Enter from answering doesn't skip the result
  }

  // Two or more good-or-rarer answers in a row light up a streak badge.
  function showStreak(n, tier) {
    const el = $("#play-streak");
    if (!el) return;
    if (n < 2) { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = `<span class="fire" aria-hidden="true"></span>${n} rare in a row`;
    el.style.setProperty("--tc", FX.tierColor(tier));
    el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
    setTimeout(() => FX.sound.streak(n), 380);
  }

  async function onSoloTimeout() {
    if (!run || run.answered) return;
    run.answered = true;
    loseLife();
    run.results.push({ prompt: run.question.prompt, display: null, tier: -1, points: 0 });
    let data = { topAnswers: [], deepCuts: [] };
    try { data = await revealFor(run); } catch (_) {}
    showSoloResult({ tier: -1, top: data.topAnswers, deep: data.deepCuts, missText: "Time's up!" });
  }

  // After a miss, the answers that would have counted. A ranked dig also tells
  // the server the question is closed.
  function revealFor(r) {
    if (r.mode === "ranked") return api("/api/ranked/pass", { body: { sid: r.sid } });
    return api("/api/run/reveal?qid=" + encodeURIComponent(r.question.id));
  }
  // A ranked dig lives in the server's memory, so a deploy or restart ends it.
  function rankedGone(e) {
    if (!run || run.mode !== "ranked" || !e || e.message !== "gone") return false;
    soloTimer.stop();
    run = null;
    toast("Rarefy just updated, so that ranked dig was cut short. Start a fresh one!", 4200);
    return true;
  }

  function loseLife() {
    FX.sound.lifeLost();
    if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
    if (run.lives === null) return;
    run.lives -= 1;
    hearts($("#play-lives"), run.lives, run.maxLives, run.lives);
  }

  $("#play-skip").addEventListener("click", async () => {
    if (!run || run.answered) return;
    run.answered = true;
    soloTimer.stop();
    loseLife();
    run.results.push({ prompt: run.question.prompt, display: null, tier: -1, points: 0 });
    let data = { topAnswers: [], deepCuts: [] };
    try { data = await revealFor(run); } catch (_) {}
    showSoloResult({ tier: -1, top: data.topAnswers, deep: data.deepCuts, missText: "Passed" });
  });

  function advanceSolo() {
    clearTimeout(nextTimer);
    if (!run) return;
    const over = (run.lives !== null && run.lives <= 0) || (run.count && run.i + 1 >= run.count);
    if (over) return finishRun();
    run.i += 1;
    loadQuestion();
  }
  $("#play-next").addEventListener("click", advanceSolo);
  // Any key (Enter, Space, a letter...) on a result screen first skips the dig
  // scene, then goes to the next question. A tap on the dig skips it too.
  const MOD_KEYS = new Set(["Shift", "Control", "Alt", "Meta", "Tab", "CapsLock", "Fn", "OS"]);
  function skipDig(d) { return !!(d && d.busy && d.busy() && d.skip()); }
  $("#play-dig").addEventListener("click", () => skipDig(digs.play));
  $("#game-dig").addEventListener("click", () => skipDig(digs.game));
  document.addEventListener("keydown", (e) => {
    if (e.repeat || MOD_KEYS.has(e.key) || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    const inPlay = t && t.closest && (t.closest("#screen-play") || t.closest("#screen-game"));
    const onResult = (run && run.answered && $("#screen-play").classList.contains("answered")) || (current === "game" && revealReady && !$("#game-reveal").classList.contains("hidden"));
    const typing = t && (t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable || (t.tagName === "INPUT" && !(inPlay && onResult)) || (t.tagName === "BUTTON" && (e.key === " " || e.key === "Enter")));
    if (typing) return;
    const soloBtn = $("#play-next");
    if (run && run.answered && soloBtn && soloBtn.offsetParent) {
      e.preventDefault();
      if (skipDig(digs.play)) return;
      if (Date.now() > (run.readyForNext || 0)) advanceSolo();
      return;
    }
    if (current === "game" && revealReady && !$("#game-reveal").classList.contains("hidden")) {
      if (skipDig(digs.game)) { e.preventDefault(); return; }
      if (typeof window.__rarefyRoomNext === "function" && window.__rarefyRoomNext()) e.preventDefault();
    }
  });

  async function finishRun() {
    soloTimer.stop();
    if (run.mode === "intro") return finishIntro();
    const r = run;
    if (hasProfile() && r.live && !r.counted) { r.counted = true; celebrate(Profile.endGame(r.score, r.archive ? "archive" : r.mode), [], 1600); }
    show("over");
    setTimeout(() => (r.score > 0 ? buddy.over.celebrate() : buddy.over.fall()), 500);
    const titles = { daily: "Today's Seven complete", unlimited: "Out of lives", challenge: "Challenge complete", ranked: "Ranked dig complete" };
    $("#over-title").textContent = titles[r.mode] || "Run complete";
    $("#over-score").dataset.value = 0;
    FX.rollNumber($("#over-score"), r.score, 1400);
    const answered = r.results.filter((x) => x.tier >= 0).length;
    $("#over-sub").textContent = `${answered} of ${r.results.length} answered · ${META.levels[r.level - 1] || ""}`;
    digSummary($("#over-dig"), digs.play.state());
    if (hasProfile() && r.live) {
      const P = Profile.get();
      const goal = Profile.nextGoal();
      const lv = Profile.level();
      const qv = Profile.questView();
      const qLeft = qv.list.filter((x) => !x.done).length;
      $("#over-glint").innerHTML = `<b>Level ${lv.level}</b> <i class="og-bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></i> ${(lv.need - lv.into).toLocaleString()} m to level ${lv.level + 1}`
        + (qLeft ? ` · ${qLeft} quest${qLeft === 1 ? "" : "s"} left today` : " · today's quests done ✓")
        + (goal ? `<br><small>${goal.left.toLocaleString()} m to unlock the ${esc(goal.name)} look</small>` : "") + ` <span>›</span>`;
      $("#over-glint").classList.remove("hidden");
    } else $("#over-glint").classList.add("hidden");
    $("#over-chain").innerHTML = r.results
      .map((x, i) => `<span style="animation-delay:${0.3 + i * 0.06}s" title="${esc(x.display || "missed")}">${FX.gemSVG(x.tier, "mini" + (x.tier < 0 ? " miss" : ""))}</span>`)
      .join("");
    const best = r.results.filter((x) => x.tier >= 0).sort((a, b) => b.tier - a.tier || b.points - a.points)[0];
    $("#over-best").innerHTML = best
      ? `Rarest find: <b class="t${best.tier}">${esc(best.display)}</b> <span class="muted">(${esc(best.prompt)})</span>`
      : "No gems this time. Next run!";

    const ch = $("#over-challenge");
    if (r.challenge && r.challenge.score != null) {
      const them = r.challenge.score;
      const who = r.challenge.name || "Your friend";
      const verdict = r.score > them ? `You beat ${esc(who)}! 🎉` : r.score === them ? `Dead even with ${esc(who)}.` : `${esc(who)} wins this one.`;
      ch.innerHTML = `<b>${verdict}</b><br><span class="muted">You ${r.score.toLocaleString()} · ${esc(who)} ${them.toLocaleString()}</span>`;
      ch.classList.remove("hidden");
      if (r.score > them) setTimeout(() => FX.confetti(160), 900);
    } else ch.classList.add("hidden");

    $("#over-board").classList.add("hidden");
    $("#over-rank").classList.add("hidden");
    $("#over-challenge-btn").hidden = r.mode === "ranked";
    if (r.mode === "ranked") finishRanked(r);
    $("#over-again").hidden = false;
    $("#over-again").textContent = r.mode === "daily" && !r.archive ? "Play Endless" : r.archive ? "More past digs" : r.mode === "ranked" ? "Another ranked dig" : "Play again";
    if (r.mode === "daily" && r.archive) {
      // Archive runs live under their own key so they never reach the daily
      // board (restoreMyScores only re-sends "daily.<date>").
      const prev = archiveBest(r.date);
      if (!prev || r.score > prev.score) store.set("archive." + r.date, { score: r.score, results: r.results.map((x) => x.tier) });
      $("#over-title").textContent = `Today's Seven #${digNumber(r.date)} complete`;
      $("#over-sub").textContent += prev ? ` · your best was ${Math.max(prev.score, r.score).toLocaleString()}` : "";
      $("#over-again").hidden = false;
      $("#over-board-join").classList.add("hidden");
      try {
        const lb = await api(`/api/daily/leaderboard?date=${r.date}&score=${r.score}&player=${encodeURIComponent(pid)}`);
        const label = new Date(r.date + "T12:00:00Z").toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });
        renderBoard(lb, { title: `${label} board`, ghost: lb.players ? r.score : null });
        if (lb.players) $("#over-board-note").textContent = `${r.score.toLocaleString()} would have placed #${lb.place} of ${(lb.players + 1).toLocaleString()} that day.`;
      } catch (_) {}
    } else if (r.mode === "daily") {
      const streak = bumpStreak(r.date);
      store.set("daily." + r.date, { score: r.score, results: r.results.map((x) => x.tier) });
      $("#over-title").textContent = `Today's Seven #${digNumber(r.date)} complete`;
      const st = store.get("streak", {});
      $("#over-sub").textContent += ` · 🔥 ${streak}-day streak${streak > 1 && streak === st.best ? " (your best!)" : ""} · next dig in ${untilNextDaily()}`;
      const name = myName();
      const join = $("#over-board-join");
      join.classList.toggle("hidden", !!name);
      try {
        const lb = name
          ? await api("/api/daily/submit", { body: { name, token: pid, score: r.score } })
          : await api("/api/daily/leaderboard");
        renderBoard(lb, { force: true });
      } catch (_) {}
    }
    if (best && best.tier >= 4) setTimeout(() => FX.confetti(120), 700);
  }

  // Board rows for a leaderboard response. Your own row is found by rank (from
  // the server, by browser token), so two players with the same name never get
  // mixed up, and it's added under the list when you're outside the top 100.
  function boardRows(lb, opts = {}) {
    const list = (lb && lb.leaderboard) || [];
    const you = lb && lb.you;
    const unit = opts.unit || ((n) => n.toLocaleString());
    const row = (r, i, me) => `<li class="${me ? "me" : ""}" data-rank="${i + 1}"><span class="nm">${esc(r.name)}${opts.extra ? opts.extra(r) : ""}</span><span class="sc">${unit(r.score)}</span></li>`;
    let html = list.map((r, i) => row(r, i, you && you.rank === i + 1)).join("");
    if (you && you.rank > list.length) html += `<li class="gap" aria-hidden="true">⋯</li>` + row({ name: myName() || "You", score: you.score, best: you.best, days: you.days }, you.rank - 1, true);
    if (opts.ghost != null) {
      // Archive run: slot a "you" marker where the score would have landed.
      const at = list.findIndex((r) => r.score < opts.ghost);
      const g = `<li class="me ghost" data-rank="${(at < 0 ? list.length : at) + 1}"><span class="nm">You (archive)</span><span class="sc">${opts.ghost.toLocaleString()}</span></li>`;
      const items = list.map((r, i) => row(r, i, you && you.rank === i + 1));
      items.splice(at < 0 ? items.length : at, 0, g);
      html = items.join("");
    }
    return html;
  }
  function renderBoard(lb, opts = {}) {
    const list = (lb && lb.leaderboard) || [];
    $("#over-board-title").textContent = opts.title || "Today's board";
    $("#over-board-note").textContent = "";
    if (!list.length && !opts.force) return;
    $("#over-board").classList.remove("hidden");
    $("#over-board-list").innerHTML = list.length || opts.ghost != null ? boardRows(lb, opts) : `<li class="empty"><span class="nm muted">Nobody else yet. You're first!</span></li>`;
    const you = lb && lb.you;
    if (you && lb.players && !opts.title) $("#over-board-note").textContent = `You're #${you.rank} of ${lb.players.toLocaleString()} today${you.rank === 1 ? " 👑" : ""}.`;
  }

  // ---- Leaderboard screen ----
  let boardScope = "today";
  async function renderBoardScreen(scope) {
    boardScope = scope || boardScope;
    $$(".board-tab").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.scope === boardScope)));
    $("#board-note").textContent = "Loading…";
    const cta = $("#screen-board .over-actions .primary");
    if (cta) { cta.dataset.action = boardScope === "ranked" ? "ranked" : "daily"; cta.textContent = boardScope === "ranked" ? "Play a ranked dig" : "Play Today's Seven"; }
    if (boardScope === "ranked") return renderRankedBoard();
    await restoreMyScores();
    const sc = boardScope;
    const y = new Date(); y.setUTCDate(y.getUTCDate() - 1);
    const q = sc === "all" ? "scope=all" : sc === "streaks" ? "scope=streaks" : sc === "yesterday" ? `date=${y.toISOString().slice(0, 10)}` : "";
    let lb;
    try { lb = await api(`/api/daily/leaderboard?${q}${q ? "&" : ""}player=${encodeURIComponent(pid)}`); }
    catch (_) { $("#board-note").textContent = "Couldn't load the board. Try again in a moment."; return; }
    if (boardScope !== sc) return; // tapped another tab while loading
    const name = myName();
    const n = lb.players || 0;
    const diggers = `${n.toLocaleString()} digger${n === 1 ? "" : "s"}`;
    const you = lb.you ? ` · you're #${lb.you.rank}` : "";
    $("#board-note").textContent = sc === "all" ? `${diggers} · every Today's Seven score added up${you}`
      : sc === "streaks" ? `${diggers} on a streak · play every day to keep yours${you}`
      : sc === "yesterday" ? `${diggers} yesterday${you}`
      : `${diggers} today${you}${name ? "" : " · set a name to get on the board"}`;
    const opts = sc === "streaks"
      ? { unit: (v) => `🔥 ${v}`, extra: (r) => (r.best > r.score ? `<span class="dy">best ${r.best}</span>` : "") }
      : { extra: (r) => (r.days ? `<span class="dy">${r.days} day${r.days === 1 ? "" : "s"}</span>` : "") };
    $("#board-list").innerHTML = (lb.leaderboard || []).length
      ? boardRows(lb, opts)
      : `<li class="empty"><span class="nm muted">${sc === "streaks" ? "No streaks yet. Play two days in a row to start one!" : "Nobody yet. Be the first!"}</span></li>`;
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".board-tab");
    if (t) renderBoardScreen(t.dataset.scope);
  });

  // Render's free disk forgets the board on every deploy, so each browser re-sends
  // the daily scores it kept. Runs once per page load (and again after a name change).
  let restoredFor = null;
  function restoreMyScores() {
    const name = myName();
    if (!name || restoredFor === name) return Promise.resolve();
    const scores = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const m = /^rarefy\.daily\.(\d{4}-\d{2}-\d{2})$/.exec(localStorage.key(i) || "");
        if (!m) continue;
        const v = store.get("daily." + m[1], null);
        if (v && typeof v.score === "number") scores.push({ date: m[1], score: v.score });
      }
    } catch (_) {}
    restoredFor = name;
    if (!scores.length) return Promise.resolve();
    return api("/api/daily/restore", { body: { name, token: pid, scores } }).catch(() => { restoredFor = null; });
  }

  function bumpStreak(date) {
    const s = store.get("streak", { last: null, count: 0 });
    if (s.last === date) return s.count;
    const y = new Date(date + "T00:00:00Z");
    y.setUTCDate(y.getUTCDate() - 1);
    const yesterday = y.toISOString().slice(0, 10);
    s.count = s.last === yesterday ? s.count + 1 : 1;
    s.last = date;
    s.best = Math.max(s.best || 0, s.count);
    store.set("streak", s);
    return s.count;
  }

  function shareText(r) {
    const squares = r.results.map((x) => (x.tier < 0 ? "⬛" : TIER_SQUARES[x.tier])).join("");
    const head = r.mode === "daily" ? `Rarefy Today's Seven #${digNumber(r.date)}` : r.mode === "challenge" ? "Rarefy challenge" : r.mode === "ranked" ? `Rarefy Ranked${r.rankName ? " · " + r.rankName : ""}` : "Rarefy Endless";
    return `${head}\n${squares}\n${r.score.toLocaleString()} m deep`;
  }

  function challengeLink(r) {
    const u = new URL(location.origin + location.pathname);
    u.searchParams.set("c", r.seed);
    u.searchParams.set("l", r.level);
    if (r.cats && r.cats.length) u.searchParams.set("k", r.cats.join(","));
    if (r.count) u.searchParams.set("q", r.count);
    u.searchParams.set("s", r.score);
    const n = myName();
    if (n && n !== "You") u.searchParams.set("n", n); // "You" is the demo's stand-in name
    return u.toString();
  }

  async function shareOrCopy(text, url) {
    const full = url ? `${text}\n${url}` : text;
    try {
      if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
        await navigator.share({ text: full });
        return;
      }
    } catch (_) { return; }
    try {
      await navigator.clipboard.writeText(full);
      toast("Copied! Paste it anywhere.");
    } catch (_) {
      window.prompt("Copy this:", full);
    }
  }

  $("#over-board-join").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("#over-board-name").value.trim().slice(0, 18);
    if (!name || !run || run.mode !== "daily") return;
    setMyName(name);
    try {
      const lb = await api("/api/daily/submit", { body: { name, token: pid, score: run.score } });
      $("#over-board-join").classList.add("hidden");
      renderBoard(lb, { force: true });
      FX.sound.pop();
    } catch (_) {
      toast("Couldn't post right now. Try again in a moment.");
    }
  });

  $("#over-share").addEventListener("click", () => {
    if (!run) return;
    shareOrCopy(shareText(run), run.mode === "daily" || run.mode === "ranked" ? location.origin + location.pathname.replace(/\/$/, "") : challengeLink(run));
  });
  $("#over-challenge-btn").addEventListener("click", () => {
    if (!run) return;
    shareOrCopy(`Can you beat my ${run.score.toLocaleString()} on Rarefy? Same questions, same clock.`, challengeLink(run));
  });
  $("#over-again").addEventListener("click", () => {
    if (!run) return;
    if (run.mode === "challenge") startRun("challenge", { seed: run.seed, level: run.level, cats: run.cats, count: run.count, challenge: run.challenge });
    else if (run.archive) { renderArchive(); show("archive"); }
    else if (run.mode === "ranked") startRanked();
    else startRun("unlimited");
  });

  async function startDaily() {
    let info;
    try { info = await api("/api/daily"); } catch (e) { return toast(e.message); }
    const done = store.get("daily." + info.date, null);
    if (done) {
      run = { mode: "daily", date: info.date, score: done.score, results: done.results.map((t) => ({ tier: t, display: null, prompt: "" })), level: info.level, seed: info.seed, count: info.count };
      show("over");
      $("#over-title").textContent = "Today's dig is done";
      $("#over-score").dataset.value = 0;
      FX.rollNumber($("#over-score"), done.score, 900);
      $("#over-sub").textContent = `Next dig in ${untilNextDaily()} · 🔥 ${store.get("streak", { count: 1 }).count}-day streak`;
      $("#over-chain").innerHTML = done.results.map((t) => FX.gemSVG(t, "mini" + (t < 0 ? " miss" : ""))).join("");
      $("#over-best").textContent = "";
      $("#over-challenge").classList.add("hidden");
      // Clear anything a previous run left on this screen.
      $("#over-rank").classList.add("hidden");
      $("#over-glint").classList.add("hidden");
      $("#over-board-join").classList.add("hidden");
      $("#over-dig").innerHTML = "";
      $("#over-challenge-btn").hidden = false;
      $("#over-again").hidden = false;
      $("#over-again").textContent = "Play Endless";
      try { const lb = await api("/api/daily/leaderboard?player=" + encodeURIComponent(pid)); renderBoard(lb); } catch (_) {}
      return;
    }
    startRun("daily", { seed: info.seed, level: info.level, cats: [], count: info.count, date: info.date });
  }

  // =====================================================================
  // ROOMS
  // =====================================================================
  // Start on long-polling (works through any school or office filter) and
  // upgrade to websockets when the network allows it. tryAllTransports falls
  // back if one way in is blocked instead of retrying it forever.
  const socket = io({ transports: ["polling", "websocket"], tryAllTransports: true });
  const gameTimer = makeTimer($("#game-timer"), $("#game-timer-num"), $("#screen-game .timer-bar"));
  let room = null; // last room:state
  let roomCode = null;
  let myLock = null;
  let lastLives = null;
  let revealTimer = null;

  function savedRoom() { try { return JSON.parse(sessionStorage.getItem("rarefy.room") || "null"); } catch (_) { return null; } }
  function saveRoom(code, name) { try { sessionStorage.setItem("rarefy.room", JSON.stringify({ code, name })); } catch (_) {} }
  function clearRoom() { try { sessionStorage.removeItem("rarefy.room"); sessionStorage.removeItem("rarefy.roomSnap"); } catch (_) {} roomCode = null; room = null; }

  // The "Reconnecting…" strip waits a moment so a quick blip doesn't flash it,
  // and says "updating" when the server told us a new version is going live.
  let serverUpdating = false;
  let bannerTimer = null;
  function showConnBanner(delay) {
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      if (socket.connected || !roomCode) return;
      const b = $("#conn-banner");
      b.textContent = serverUpdating ? "Rarefy is updating. Hang tight, you'll be back in a few seconds…" : !navigator.onLine ? "You're offline. Waiting for wifi…" : "Reconnecting…";
      b.classList.toggle("updating", serverUpdating);
      b.classList.remove("hidden");
    }, delay);
  }
  function hideConnBanner() {
    clearTimeout(bannerTimer);
    $("#conn-banner").classList.add("hidden");
  }
  socket.on("server:restarting", () => { serverUpdating = true; });
  // Phones freeze background tabs. When this one wakes up (or wifi comes
  // back), reconnect right away instead of waiting for the next retry, and
  // ask for a fresh copy of the room in case something was missed.
  function wake() {
    if (!socket.connected) { socket.connect(); return; }
    if (roomCode) socket.emit("room:sync", {}, () => {});
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") wake(); });
  window.addEventListener("pageshow", (e) => { if (e.persisted) wake(); });
  window.addEventListener("online", wake);
  window.addEventListener("offline", () => showConnBanner(0));

  socket.on("connect", () => {
    hideConnBanner();
    serverUpdating = false;
    // A reconnect usually means the server restarted and forgot the board, so
    // re-send this browser's daily scores (a few seconds later, once it's up).
    restoredFor = null;
    setTimeout(restoreMyScores, 2000 + Math.random() * 4000);
    const saved = savedRoom();
    if (saved && saved.code) {
      socket.emit("room:join", { code: saved.code, name: saved.name, token: roomToken, seen: seenTopics(), rankId: pid }, (res) => {
        if (res && res.ok) { roomCode = res.code; return; }
        // The server may have restarted (an update went out) and forgotten the
        // room. Rebuild it from the last state we saw instead of kicking everyone.
        let snap = null;
        try { snap = JSON.parse(sessionStorage.getItem("rarefy.roomSnap") || "null"); } catch (_) {}
        if (snap && snap.code === saved.code) {
          socket.emit("room:restore", { token: roomToken, name: saved.name, snap, seen: seenTopics(), rankId: pid }, (r2) => {
            if (r2 && r2.ok) {
              roomCode = r2.code;
              if (r2.restored && snap.state !== "lobby") toast("Quick server hiccup. Picking up where you left off!");
              return;
            }
            clearRoom();
            if (["lobby", "game", "final"].includes(current)) { toast("That room has closed."); show("home"); }
          });
          return;
        }
        clearRoom();
        if (["lobby", "game", "final"].includes(current)) { toast("That room has closed."); show("home"); }
      });
    }
  });
  socket.on("disconnect", () => {
    if (roomCode) showConnBanner(serverUpdating ? 0 : 1200);
  });

  // Room settings UI (shared by create screen and lobby)
  function settingsUI(container, settings, editable, onChange) {
    const s = settings;
    const timers = [7, 10, 15, 20, 30];
    const custom = !timers.includes(s.timer);
    container.classList.toggle("readonly", !editable);
    const turns = s.mode === "turns";
    const rankedField = `
      <div class="field"><span class="label">Game type</span><div class="chips mode-chips" data-k="ranked">
        <button type="button" class="chip" data-v="0" aria-pressed="${!s.ranked}"><b>Casual</b><small>Your rules, just for fun</small></button>
        <button type="button" class="chip" data-v="1" aria-pressed="${!!s.ranked}"><b>⬢ Ranked</b><small>Fixed rules, counts toward everyone's rank</small></button>
      </div></div>`;
    const listedField = `
      <div class="field"><span class="label">Who can join</span><div class="chips" data-k="listed">
        <button type="button" class="chip" data-v="0" aria-pressed="${!s.listed}">Code or link only</button>
        <button type="button" class="chip" data-v="1" aria-pressed="${!!s.listed}">Anyone (list it publicly)</button>
      </div></div>`;
    if (s.ranked) {
      container.innerHTML = rankedField + `<p class="ranked-note">Ranked rooms: 10 questions on Medium, 15 seconds each, 3 lives, every topic. Counts for everyone who plays 3+ questions when 2 or more are in.</p>` + listedField;
    } else container.innerHTML = rankedField + `
      <div class="field"><span class="label">Mode</span><div class="chips mode-chips" data-k="mode">
        <button type="button" class="chip" data-v="classic" aria-pressed="${!turns}"><b>All at once</b><small>Everyone answers together, secretly</small></button>
        <button type="button" class="chip" data-v="turns" aria-pressed="${turns}"><b>Hot Seat</b><small>Take turns, no repeats, freeze and lose a ♥</small></button>
      </div></div>
      <div class="field"><span class="label">${turns ? "Seconds per turn" : "Seconds per question"}</span><div class="chips" data-k="timer">
        ${timers.map((t) => `<button type="button" class="chip" data-v="${t}" aria-pressed="${s.timer === t}">${t}s</button>`).join("")}
        <span class="chip" aria-pressed="${custom}">Custom <input type="number" min="3" max="60" value="${custom ? s.timer : ""}" placeholder="3–60" data-custom="timer" /></span>
      </div></div>
      <div class="field"><span class="label">Difficulty</span><div class="chips" data-k="level">
        ${META.levels.map((l, i) => `<button type="button" class="chip" data-v="${i + 1}" aria-pressed="${s.level === i + 1}">${l}</button>`).join("")}
      </div></div>
      <div class="field"><span class="label">Questions</span><div class="chips" data-k="rounds">
        ${[5, 10, 15, 20, 0].map((n) => `<button type="button" class="chip" data-v="${n}" aria-pressed="${(s.rounds ?? 10) === n}">${n || "No limit"}</button>`).join("")}
        <span class="chip" aria-pressed="${![5, 10, 15, 20, 0].includes(s.rounds ?? 10)}">Custom <input type="number" min="3" max="100" value="${![5, 10, 15, 20, 0].includes(s.rounds ?? 10) ? s.rounds : ""}" placeholder="3–100" data-custom="rounds" /></span>
      </div></div>
      <div class="field"><span class="label">Lives</span><div class="chips" data-k="lives">
        ${[1, 2, 3, 5].map((n) => `<button type="button" class="chip" data-v="${n}" aria-pressed="${s.lives === n}">${"♥".repeat(n)}</button>`).join("")}
      </div></div>${listedField}
      <div class="field"><span class="label">Topics <small>none picked = everything</small></span><div class="chips wrap" data-k="cats">
        ${META.categories.map((c) => `<button type="button" class="chip" data-v="${esc(c)}" aria-pressed="${(s.cats || []).includes(c)}">${esc(c)}</button>`).join("")}
      </div></div>`;
    if (!editable) return;
    container.onclick = (e) => {
      const chip = e.target.closest("button.chip");
      if (!chip) return;
      const k = chip.parentElement.dataset.k;
      const next = { ...s, cats: [...(s.cats || [])] };
      if (k === "cats") {
        const v = chip.dataset.v;
        next.cats = next.cats.includes(v) ? next.cats.filter((c) => c !== v) : [...next.cats, v];
      } else if (k === "mode") next.mode = chip.dataset.v;
      else if (k === "listed") next.listed = chip.dataset.v === "1";
      else if (k === "ranked") next.ranked = chip.dataset.v === "1";
      else next[k] = Number(chip.dataset.v);
      FX.sound.pop();
      onChange(next);
    };
    for (const ci of container.querySelectorAll("[data-custom]")) {
      const k = ci.dataset.custom;
      const [lo, hi, dflt] = k === "rounds" ? [3, 100, 10] : [3, 60, 15];
      ci.onchange = () => {
        const v = Math.max(lo, Math.min(hi, parseInt(ci.value, 10) || dflt));
        onChange({ ...s, [k]: v });
      };
    }
  }

  let createSettings = store.get("roomSettings", { timer: 15, level: 3, lives: 3, rounds: 10, cats: [] });
  function renderCreate() {
    settingsUI($("#create-settings"), createSettings, true, (n) => {
      createSettings = n;
      store.set("roomSettings", n);
      renderCreate();
    });
  }

  $("#create-submit").addEventListener("click", () => {
    const name = $("#create-name").value.trim();
    if (!name) { $("#create-name").focus(); return toast("Pick a name first."); }
    setMyName(name);
    const btn = $("#create-submit");
    btn.disabled = true;
    socket.emit("room:create", { name, token: roomToken, settings: createSettings, seen: seenTopics(), rankId: pid }, (res) => {
      btn.disabled = false;
      if (!res || !res.ok) return toast(res?.error || "Could not create a room.");
      roomCode = res.code;
      saveRoom(res.code, name);
      show("lobby");
    });
  });

  function doJoin(code, name) {
    socket.emit("room:join", { code, name, token: roomToken, seen: seenTopics(), rankId: pid }, (res) => {
      if (!res || !res.ok) return toast(res?.error || "Could not join.");
      roomCode = res.code;
      saveRoom(res.code, name);
      if (res.spectating) toast("Game in progress! Watch this question, you're in from the next one.");
      if (current === "join") show("lobby");
    });
  }
  $("#join-submit").addEventListener("click", () => {
    const name = $("#join-name").value.trim();
    const code = $("#join-code").value.trim().toUpperCase();
    if (!name) { $("#join-name").focus(); return toast("Pick a name first."); }
    if (code.length !== 4) { $("#join-code").focus(); return toast("Room codes are 4 letters."); }
    setMyName(name);
    doJoin(code, name);
  });
  // Public rooms anyone can hop into (hosts opt in with "Who can join").
  async function loadOpenRooms() {
    const ul = $("#open-list");
    try {
      const { rooms: list } = await api("/api/rooms/open");
      // Ranked rooms first, closest to your own rating at the top.
      let mine = 0;
      try { mine = (await myRank()).rating || 0; } catch (_) {}
      list.sort((a, b) => Number(!!b.ranked) - Number(!!a.ranked) || (a.ranked && b.ranked ? Math.abs(a.rating - mine) - Math.abs(b.rating - mine) : 0));
      ul.innerHTML = list.length
        ? list.map((r) => `<li>${avatar(r.host)}<div class="oinfo"><b>${esc(r.host)}'s room${r.ranked ? ` <span class="rank-badge" style="--rc:#8fd3ff">${rankGem()}Ranked</span>` : ""}</b><small>${r.players} here · ${r.ranked ? `host ${esc(r.hostRank || "unranked")}` : `${r.mode === "turns" ? "Hot Seat" : "All at once"} · ${esc(META.levels[r.level - 1] || "")}`}${r.state === "lobby" ? "" : " · playing now"}</small></div><button type="button" class="secondary small" data-open="${esc(r.code)}">Join</button></li>`).join("")
        : `<li class="empty muted">No public rooms right now. Make one and pick “Anyone” under Who can join.</li>`;
    } catch (_) { ul.innerHTML = `<li class="empty muted">Couldn't load open rooms.</li>`; }
  }
  $("#open-refresh").addEventListener("click", () => { FX.sound.pop(); loadOpenRooms(); });
  $("#open-list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-open]");
    if (!b) return;
    const name = $("#join-name").value.trim();
    if (!name) { $("#join-name").focus(); return toast("Pick a name first."); }
    setMyName(name);
    doJoin(b.dataset.open, name);
  });
  $("#join-code").addEventListener("input", (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); });

  function isHost() { return room && room.hostId === roomToken; }
  function me() { return room && room.players.find((p) => p.id === roomToken); }

  socket.on("room:state", (state) => {
    room = state;
    roomCode = state.code;
    try { sessionStorage.setItem("rarefy.roomSnap", JSON.stringify(state)); } catch (_) {}
    if (state.state === "lobby") {
      if (!["lobby"].includes(current)) show("lobby");
      renderLobby();
    }
    // During a reveal the leaderboard waits for the results list (see room:reveal).
    { const cc = $("#game-code b"); if (cc) cc.textContent = state.code; }
    if (state.state === "question") renderStrip();
    if (state.state === "reveal") renderGameTime();
    if (state.state === "final" && current === "final") renderFinalButtons();
  });

  function renderLobby() {
    $("#lobby-code").textContent = room.code;
    $("#lobby-players").innerHTML = room.players
      .map((p) => `<li class="${p.connected ? "" : "off"}">${avatar(p.name)}<span class="pname">${esc(p.name)}${p.id === roomToken ? " <small>(you)</small>" : ""}</span>${p.id === room.hostId ? '<span class="crown">👑</span>' : ""}</li>`)
      .join("");
    const host = isHost();
    settingsUI($("#lobby-settings"), room.settings, host, (n) => socket.emit("room:settings", n));
    const n = room.players.length;
    $("#lobby-summary").textContent = n === 1 ? "Invite friends with the code or link. You can also play alone." : `${n} players in the room.`;
    $("#lobby-start").classList.toggle("hidden", !host);
    $("#lobby-wait").classList.toggle("hidden", host);
  }

  $("#lobby-start").addEventListener("click", () => {
    socket.emit("room:start", {}, (res) => { if (!res || !res.ok) toast(res?.error || "Could not start."); });
  });
  $("#lobby-invite").addEventListener("click", () => {
    const url = `${location.origin}/online/?join=${room ? room.code : roomCode}`;
    shareOrCopy(`Join my Rarefy room! Code ${room ? room.code : roomCode}`, url);
  });
  function leave() {
    socket.emit("room:leave");
    gameTimer.stop();
    clearTimeout(revealTimer);
    clearRoom();
    show("home");
  }
  $("#lobby-leave").addEventListener("click", leave);
  $("#final-leave").addEventListener("click", leave);

  // Live leaderboard: everyone ranked by score, with arrows for who moved up or
  // down in the last reveal, a tick for who has locked in this round, and hearts.
  const ordinal = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
  let prevRanks = new Map();
  let rankMoves = new Map();
  function rankPlayers(players) {
    return players
      .filter((p) => p.alive || p.score > 0 || room.state !== "lobby")
      .slice()
      .sort((a, b) => b.score - a.score || Number(b.alive) - Number(a.alive) || a.name.localeCompare(b.name));
  }
  function noteRankMoves(players) {
    const ranked = rankPlayers(players);
    rankMoves = new Map();
    ranked.forEach((p, i) => {
      const before = prevRanks.get(p.id);
      if (before !== undefined && before !== i) rankMoves.set(p.id, before - i);
    });
    prevRanks = new Map(ranked.map((p, i) => [p.id, i]));
  }
  function renderStrip() {
    if (!room) return;
    const ranked = rankPlayers(room.players);
    let place = 0, lastScore = null;
    // Big rooms: the top 6 plus you, then a "+N more" chip, so it stays one or two rows.
    const LIMIT = 7;
    const myIdx = ranked.findIndex((p) => p.id === roomToken);
    const shownIdx = new Set(ranked.map((_, i) => i).filter((i) => ranked.length <= LIMIT || i < LIMIT - 1 || i === myIdx));
    const hiddenN = ranked.length - shownIdx.size;
    $("#game-strip").innerHTML = ranked
      .map((p, i) => {
        if (!shownIdx.has(i)) { if (p.score !== lastScore) { place = i + 1; lastScore = p.score; } return ""; }
        if (p.score !== lastScore) { place = i + 1; lastScore = p.score; }
        const move = rankMoves.get(p.id) || 0;
        const cls = ["pchip", p.answered ? "done" : "", !p.alive ? "out" : "", !p.connected ? "off" : "", p.id === roomToken ? "me" : "", place === 1 && p.score > 0 ? "lead" : ""].join(" ");
        const arrow = move > 0 ? `<span class="mv up">▲${move}</span>` : move < 0 ? `<span class="mv down">▼${-move}</span>` : "";
        return `<span class="${cls}" data-p="${esc(p.id)}"><span class="rk">${place === 1 && p.score > 0 ? "👑" : "#" + place}</span>${avatar(p.name)}<span class="pn">${esc(p.id === roomToken ? "You" : p.name)}</span><span class="ps">${p.score.toLocaleString()}</span>${arrow}<span class="hp">${"♥".repeat(Math.max(0, p.lives))}</span></span>`;
      })
      .join("") + (hiddenN > 0 ? `<span class="pchip more">+${hiddenN} more</span>` : "");
    const myPlace = (() => { let pl = 0, ls = null, out = 0; ranked.forEach((p, i) => { if (p.score !== ls) { pl = i + 1; ls = p.score; } if (p.id === roomToken) out = pl; }); return out; })();
    const rd = $("#game-round");
    const roundLabel = room.settings && room.settings.rounds ? `Q ${room.round}/${room.settings.rounds}` : `Round ${room.round}`;
    if (rd && ranked.length > 1 && myPlace) rd.textContent = `${roundLabel} · ${ordinal(myPlace)} of ${ranked.length}`;
    else if (rd) rd.textContent = roundLabel;
    const meChip = $("#game-strip .pchip.me");
    if (meChip && ranked.length > 3) meChip.scrollIntoView({ block: "nearest", inline: "nearest" });
    digs.game.setRivals(room.players.filter((p) => p.id !== roomToken).map((p) => ({ id: p.id, name: p.name, score: p.score, color: avatarColor(p.name), out: !p.alive })));
    const m = me();
    if (m) {
      const max = room.settings.lives;
      const broke = lastLives !== null && m.lives < lastLives ? m.lives : -1;
      hearts($("#game-lives"), m.lives, max, broke);
      lastLives = m.lives;
      FX.rollNumber($("#game-score"), m.score);
    }
  }

  socket.on("room:question", (q) => {
    clearTimeout(revealTimer);
    noteTopic(q.topic);
    if (current !== "game") show("game");
    $("#game-reveal").classList.add("hidden");
    $("#screen-game").classList.remove("revealing");
    $("#game-feed").innerHTML = "";
    $("#game-feedback").textContent = "";
    $("#game-feedback").className = "feedback";
    $("#game-round").textContent = room && room.settings && room.settings.rounds ? `Q ${q.round}/${room.settings.rounds}` : `Round ${q.round}`;
    {
      const m0 = me();
      const want = m0 ? Math.floor(m0.score || 0) : 0;
      if (q.round === 1 && (!m0 || !m0.score)) { digs.game.reset(); prevRanks = new Map(); rankMoves = new Map(); }
      else if (Math.abs(digs.game.state().depth - want) > 50) digs.game.setScore(m0 ? m0.score : 0);
    }
    $("#game-cat").textContent = q.category;
    $("#game-card").dataset.cat = catSlug(q.category);
    $("#game-count").textContent = q.level >= 4 ? "Deep cut" : q.kind === "letter" ? "Letter round" : "";
    $("#game-prompt").textContent = q.prompt;
    $("#game-card").hidden = false;
    enterCard($("#game-card"));
    const m = me();
    const alive = m ? m.alive : false;
    myLock = q.alreadyAnswered || null;
    $("#game-form").hidden = !alive || !!myLock;
    $("#game-form").classList.remove("disabled");
    $("#game-input").value = "";
    $("#game-locked").classList.toggle("hidden", !myLock && alive);
    $("#game-locked").innerHTML = myLock ? `Locked in: <b>${esc(myLock)}</b>` : alive ? "" : m && m.late ? "👀 You joined mid-game. Watch this one, you're in from the next question!" : "You're out this game. Watch the answers roll in!";
    if (!alive) $("#game-locked").classList.remove("hidden");
    turnMode = q.mode === "turns" && !!q.turn;
    $("#screen-game").classList.toggle("turns", turnMode);
    $("#game-feed").classList.toggle("claims", turnMode);
    if (turnMode) {
      $("#game-count").textContent = "Hot Seat · no repeats";
      (q.turn.claimed || []).forEach((c) => addClaim(c, true));
      applyTurn(q.turn);
      renderStrip();
      return;
    }
    $("#game-turn").classList.add("hidden");
    (q.feed || []).forEach(addFeed);
    gameTimer.start(q.remainingMs, q.durationMs, () => {
      $("#game-form").classList.add("disabled");
    });
    if (alive && !myLock) setTimeout(() => $("#game-input").focus({ preventScroll: true }), 50);
    renderStrip();
  });

  // ---- Hot Seat: one prompt, players take turns, every answer used once ----
  let turnMode = false;
  let turnNow = null;
  function applyTurn(t) {
    if (!t) return;
    turnNow = t;
    const mine = t.playerId === roomToken;
    const m = me();
    const alive = m ? m.alive : false;
    const banner = $("#game-turn");
    banner.classList.remove("hidden");
    banner.classList.toggle("mine", mine);
    banner.innerHTML = mine
      ? `<b>Your turn!</b><span>Pick something nobody has said yet</span>`
      : `${avatar(t.name)}<b>${esc(t.name)}</b><span>is in the hot seat</span>`;
    enterCard(banner);
    $("#game-form").hidden = !(mine && alive);
    $("#game-form").classList.remove("disabled");
    $("#game-locked").classList.toggle("hidden", alive);
    if (!alive) $("#game-locked").innerHTML = m && m.late ? "👀 You joined mid-game. You're in from the next prompt!" : "You're out this game. Cheer from the sidelines!";
    if (mine) {
      $("#game-input").value = "";
      $("#game-feedback").textContent = "";
      setTimeout(() => $("#game-input").focus({ preventScroll: true }), 50);
      FX.sound.pop();
      if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
    }
    if (t.maxTurns) banner.insertAdjacentHTML("beforeend", `<small class="turn-n">Turn ${Math.min(t.turnNo, t.maxTurns)} of ${t.maxTurns}</small>`);
    gameTimer.start(t.remainingMs, t.durationMs, () => { if (mine) $("#game-form").classList.add("disabled"); });
  }
  function addClaim(c, quiet) {
    const ul = $("#game-feed");
    const li = document.createElement("li");
    li.className = "claim" + (c.display ? "" : " miss");
    li.innerHTML = c.display
      ? `${FX.gemSVG(c.tier, "mini")}<span class="who">${esc(c.playerId === roomToken ? "You" : c.name)}</span><span class="ans">${esc(c.display)}</span><span class="tm t${c.tier}">+${c.points}</span>`
      : `<span class="lockico">🥶</span><span class="who">${esc(c.playerId === roomToken ? "You" : c.name)}</span><span class="ans muted">froze${c.out ? " and is out" : ""}</span><span class="tm">−♥</span>`;
    ul.prepend(li);
    if (quiet) return;
    if (c.display) {
      FX.sound.step(Math.max(0, c.tier) + 1);
      if (c.tier >= 4) FX.flash(FX.tierColor(c.tier), c.tier >= 5);
      if (c.playerId === roomToken && c.points) digs.game.dig(c.points, c.tier, () => {});
    } else if (c.playerId === roomToken) FX.sound.lifeLost();
  }
  socket.on("room:turn", (t) => { if (turnMode && current === "game") applyTurn(t); });
  socket.on("room:claim", (c) => { if (turnMode && current === "game") addClaim(c); });

  // ---- Emoji reactions: tap one and it floats up on everyone's screen ----
  const REACTS = ["😂", "🔥", "😮", "👏", "💀", "🤯", "😭", "🫡"];
  $("#game-react").innerHTML = REACTS.map((e) => `<button type="button" class="react-btn" data-e="${e}" aria-label="React ${e}">${e}</button>`).join("");
  let lastReactAt = 0;
  $("#game-react").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-e]");
    if (!b || Date.now() - lastReactAt < 700) return;
    lastReactAt = Date.now();
    socket.emit("room:react", { e: b.dataset.e });
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  });
  socket.on("room:react", ({ e, playerId, name }) => {
    if (current !== "game") return;
    const layer = $("#react-float");
    if (layer.childElementCount > 24) return;
    const el = document.createElement("div");
    el.className = "react-bubble";
    el.style.left = 8 + Math.random() * 80 + "%";
    el.style.setProperty("--drift", (Math.random() * 60 - 30).toFixed(0) + "px");
    el.innerHTML = `<span class="re">${e}</span><span class="rn">${esc(playerId === roomToken ? "You" : name)}</span>`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  });

  let guessing = false;
  $("#game-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#game-input");
    const answer = input.value.trim();
    if (!answer || guessing || myLock) return;
    guessing = true;
    const slow = setTimeout(() => { $("#game-feedback").textContent = `Checking “${answer}”…`; $("#game-feedback").className = "feedback"; }, 450);
    // Never leave "Checking…" up forever: if the server doesn't answer (a
    // dropped connection), free the box so they can send it again.
    let settled = false;
    const giveUp = setTimeout(() => {
      if (settled) return;
      settled = true; guessing = false; clearTimeout(slow);
      $("#game-feedback").textContent = "Connection blip. Send it again!";
      $("#game-feedback").className = "feedback bad";
    }, 7000);
    socket.emit("room:guess", { answer }, (res) => {
      clearTimeout(slow);
      clearTimeout(giveUp);
      if (settled) return;
      settled = true;
      guessing = false;
      if (!res) return;
      if (res.error) return toast(res.error);
      if (!res.ok) {
        wrongGuess($("#game-form"), $("#game-feedback"), answer);
        if (res.reason === "taken") $("#game-feedback").textContent = `${res.display || "That"} is taken${res.by ? ` (${res.by} said it)` : ""}. Go deeper!`;
        input.value = "";
        return;
      }
      if (res.result.turns) {
        $("#game-form").hidden = true;
        $("#game-feedback").textContent = res.result.typed ? `Autocorrected from “${res.result.typed}”` : "";
        $("#game-feedback").className = "feedback";
        input.value = "";
        return;
      }
      myLock = res.result.display;
      $("#game-form").hidden = true;
      $("#game-feedback").textContent = "";
      const lk = $("#game-locked");
      lk.classList.remove("hidden");
      // How rare it was stays a secret until the dig at the end of the round.
      lk.innerHTML = `🔒 Locked in: <b>${esc(res.result.display)}</b>${res.result.typed ? `<small class="typed">autocorrected from “${esc(res.result.typed)}”</small>` : res.result.web ? `<small class="typed">checked online ✓</small>` : ""}`;
      FX.sound.pop();
    });
  });

  function addFeed(f) {
    const ul = $("#game-feed");
    if (ul.querySelector(`[data-p="${CSS.escape(f.playerId)}"]`)) return;
    const li = document.createElement("li");
    li.dataset.p = f.playerId;
    // Other players' answers stay hidden until the reveal; you only see that
    // they've locked something in.
    li.innerHTML = `<span class="lockico" aria-hidden="true">🔒</span><span class="who">${esc(f.name)}${f.playerId === roomToken ? " <small>(you)</small>" : ""}</span><span class="ans muted">locked in</span><span class="tm">${(f.ms / 1000).toFixed(1)}s</span>`;
    ul.prepend(li);
  }
  socket.on("room:feed", (f) => {
    addFeed(f);
    if (f.playerId !== roomToken) FX.sound.feed();
  });

  let lastRevealRound = -1;
  socket.on("room:reveal", (rv) => {
    if (current !== "game") show("game");
    gameTimer.stop();
    $("#game-form").hidden = true;
    $("#game-locked").classList.add("hidden");
    $("#game-feedback").textContent = "";
    $("#game-reveal").classList.remove("hidden");
    $("#screen-game").classList.add("revealing");
    $("#game-turn").classList.add("hidden");
    // Your machine digs first (it hints how rare your answer was) while
    // everyone else's drills head down beside you. Then the results land.
    const mineFirst = rv.results.find((r) => r.playerId === roomToken);
    const roundKey = (rv.question && rv.question.id) + "|" + (rv.round != null ? rv.round : "");
    if (mineFirst && mineFirst.tier >= 0 && lastRecordedRound !== roundKey) { lastRecordedRound = roundKey; profileRecord(mineFirst.points, mineFirst.tier, true); }
    const rv0 = rv;
    $("#game-reveal").classList.add("digwait");
    $("#reveal-title").textContent = "Digging…";
    $("#reveal-list").innerHTML = "";
    $("#reveal-lists").innerHTML = "";
    if (rv.players) digs.game.setRivals(rv.players.filter((p) => p.id !== roomToken).map((p) => ({ id: p.id, name: p.name, score: p.score, color: avatarColor(p.name), out: !p.alive })));
    let listShown = false;
    const showList = () => {
      if (!room || listShown || lastRevealRound !== rv0.round) return; // no room: they left during the dig
      listShown = true;
      $("#game-reveal").classList.remove("digwait");
      $("#reveal-title").textContent = rv.isFinal ? "Final round!" : `Round ${rv.round} results`;
      const n = rv.results.length;
      const stepMs = Math.min(520, 2600 / Math.max(1, n));
      const order = rv.results.map((r, i) => i).sort((a, b) => (rv.results[a].points || 0) - (rv.results[b].points || 0));
      const delayOf = new Map(order.map((idx, k) => [idx, 250 + k * stepMs]));
      order.forEach((idx, k) => setTimeout(() => {
        const li = $("#reveal-list").children[idx];
        if (!li) return;
        const r = rv.results[idx];
        FX.sound.step(Math.max(0, r.tier) + 1);
        if (k === n - 1 && r.tier >= 0) { FX.sound.slam(r.tier); FX.flash(FX.tierColor(r.tier), r.tier >= 4); }
        const pts = li.querySelector(".rpts");
        if (pts && r.points) FX.rollNumber(pts, r.points, { prefix: "+" });
      }, delayOf.get(idx)));
      $("#reveal-list").innerHTML = rv.results
        .map((r, i) => {
          const tags = [r.jinx ? '<span class="tag jinx">JINX ½</span>' : "", r.lostLife ? '<span class="tag life">−♥</span>' : "", r.out ? '<span class="tag out">OUT</span>' : ""].join("");
          return `<li class="${r.lostLife ? "lost" : ""}" style="animation-delay:${delayOf.get(i) / 1000}s">${FX.gemSVG(r.tier, "mini")}<div class="rinfo"><div class="rname">${esc(r.name)}${tags}</div><div class="rans">${r.display ? `${esc(r.display)} · <span class="t${r.tier}">${TIER_NAMES[r.tier]}</span>` : "<span class='muted'>No answer</span>"}</div></div><div class="rpts">${r.points ? "+0" : ""}</div></li>`;
        })
        .join("");
      $("#reveal-lists").innerHTML = answerLists(rv.topAnswers, rv.deepCuts);
      const mine = rv.results.find((r) => r.playerId === roomToken);
      if (mine && mine.lostLife) FX.sound.lifeLost();
      if (mine && mine.tier >= 4) setTimeout(() => FX.burstAt($("#reveal-list"), mine.tier, 1), delayOf.get(rv.results.indexOf(mine)) + 150);
      if (rv.players) {
        room = { ...room, players: rv.players };
        noteRankMoves(rv.players);
        // Let the reveal list land first, then reshuffle the leaderboard and send
        // everyone's drills down together.
        setTimeout(renderStrip, Math.min(2200, 300 + n * stepMs));
      }
    };
    lastRevealRound = rv.round;
    if (rv.mode === "turns") {
      setTimeout(showList, 600);
    } else if (mineFirst && mineFirst.tier >= 0 && mineFirst.points) {
      const ms = digs.game.dig(mineFirst.points, mineFirst.tier, () => setTimeout(showList, 250));
      setTimeout(showList, ms + 1500); // safety net if the animation is interrupted
    } else {
      if (mineFirst) digs.game.clank();
      setTimeout(showList, 900);
    }
    // Nobody moves on until they press Next (or Enter/Space). The host can
    // start without waiting and change the time for the next question.
    revealReady = { round: rv.round, sent: false, at: Date.now() + 700, shownAt: Date.now(), waiting: 1 };
    clearTimeout(hostSkipTimer);
    $("#game-ready span").textContent = rv.isFinal ? "See winner" : "Next round";
    $("#game-ready").disabled = false;
    $("#game-ready-hint").textContent = "or press any key";
    $("#game-advance").classList.add("hidden");
    $("#game-advance").textContent = rv.isFinal ? "Show the winner now" : "Start now without waiting";
    renderGameTime();
  });

  let revealReady = null;
  function sendReady() {
    if (!revealReady || revealReady.sent || current !== "game" || $("#game-reveal").classList.contains("hidden")) return false;
    if (Date.now() < revealReady.at) return true;
    revealReady.sent = true;
    socket.emit("room:ready");
    $("#game-ready").disabled = true;
    $("#game-ready span").textContent = "Ready!";
    scheduleHostSkip();
    return true;
  }
  // The host's "start without waiting" only shows up after everyone has had
  // a fair look (12 s after the reveal), and only while someone is still reading.
  let hostSkipTimer = null;
  function scheduleHostSkip() {
    clearTimeout(hostSkipTimer);
    if (!isHost() || !revealReady) return;
    const wait = Math.max(0, revealReady.shownAt + 12000 - Date.now());
    hostSkipTimer = setTimeout(() => {
      if (revealReady && revealReady.sent && isHost() && revealReady.waiting > 0) $("#game-advance").classList.remove("hidden");
    }, wait + 200);
  }
  window.__rarefyRoomNext = sendReady;
  $("#game-ready").addEventListener("click", sendReady);
  socket.on("room:readyState", (st) => {
    if (!revealReady || st.round !== revealReady.round) return;
    const waiting = st.total - st.ready.length;
    revealReady.waiting = waiting;
    if (waiting > 0 && revealReady.sent) scheduleHostSkip();
    if (revealReady.sent) $("#game-ready-hint").textContent = waiting > 0 ? `Waiting for ${waiting} more player${waiting === 1 ? "" : "s"}…` : "Starting…";
    else if (st.ready.length) $("#game-ready-hint").textContent = `${st.ready.length} of ${st.total} ready · press any key`;
  });
  function renderGameTime() {
    const el = $("#game-time");
    el.classList.toggle("hidden", !isHost());
    if (room && room.settings) el.querySelector(".time-val").textContent = room.settings.timer + "s";
  }
  $("#game-time").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-d]");
    if (!b || !isHost() || !room || !room.settings) return;
    const timer = stepTime(room.settings.timer, Number(b.dataset.d));
    room.settings = { ...room.settings, timer };
    renderGameTime();
    socket.emit("room:settings", { timer }, (r) => { if (r && r.error) toast(r.error); });
  });

  $("#game-advance").addEventListener("click", (e) => { if (e.detail === 0) return; socket.emit("room:advanceNow"); });
  // Room code stays visible during the game so friends can still join.
  $("#game-code").addEventListener("click", () => {
    const c = room ? room.code : roomCode;
    if (c) shareOrCopy(`Join my Rarefy room! Code ${c}`, `${location.origin}/online/?join=${c}`);
  });

  socket.on("room:final", (fin) => {
    gameTimer.stop();
    show("final");
    lastLives = null;
    const s = fin.standings;
    const winner = fin.winner;
    const finKey = `${fin.rounds}:${s.map((p) => p.id.slice(0, 6) + p.score).join(",")}`;
    let seenFin = null;
    try { seenFin = sessionStorage.getItem("rarefy.lastFinal"); } catch (_) {}
    if (hasProfile() && !roomCounted && seenFin !== finKey && s.some((p) => p.id === roomToken)) {
      roomCounted = true;
      try { sessionStorage.setItem("rarefy.lastFinal", finKey); } catch (_) {}
      celebrate(Profile.endRoom(!!(winner && winner.id === roomToken && s.length > 1), !!fin.ranked), [], 2600);
    }
    $("#final-title").textContent = winner ? (winner.id === roomToken ? "You win! 🏆" : `${winner.name} wins!`) : "Game over";
    const order = [s[1], s[0], s[2]];
    const cls = ["p2", "p1", "p3"];
    $("#final-podium").innerHTML = order
      .map((p, i) => p ? `<div class="step ${cls[i]}"><div class="who">${avatar(p.name)}<b>${esc(p.name)}</b><span>${p.score.toLocaleString()}</span></div><div class="block">${cls[i][1]}</div></div>` : `<div class="step ${cls[i]}"></div>`)
      .join("");
    $("#final-standings").innerHTML = s
      .slice(3)
      .map((p) => `<li><span class="nm">${esc(p.name)}</span><span class="sc">${p.score.toLocaleString()}</span></li>`)
      .join("");
    renderFinalButtons();
    const fr = $("#final-rank");
    if (!fin.ranked) fr.classList.add("hidden");
    else if (!roomRankShown) {
      fr.className = "rank-result";
      fr.innerHTML = `<span class="muted small">Ranked game · working out your new rank…</span>`;
      // Fewer than 3 questions played, or playing alone, doesn't count.
      setTimeout(() => { if (!roomRankShown && current === "final") fr.innerHTML = `<span class="muted small">This game didn't count toward ranks (it needs 2+ players and 3+ questions each).</span>`; }, 4000);
    }
    digSummary($("#final-dig"), digs.game.state());
    setTimeout(() => { FX.sound.win(); FX.confetti(winner && winner.id === roomToken ? 220 : 120); buddy.final.celebrate(); }, 1300);
  });

  function renderFinalButtons() {
    const host = isHost();
    $("#final-again").classList.toggle("hidden", !host);
    $("#final-lobby").classList.toggle("hidden", !host);
    $("#final-wait").classList.toggle("hidden", host);
  }
  $("#final-again").addEventListener("click", () => socket.emit("room:start", {}, (res) => { if (!res?.ok) toast(res?.error || "Could not start."); }));
  $("#final-lobby").addEventListener("click", () => socket.emit("room:lobby"));

  socket.on("room:closed", ({ reason }) => {
    clearRoom();
    gameTimer.stop();
    toast(reason || "Room closed.");
    show("home");
  });

  // =====================================================================
  // HOME, SETTINGS, ROUTING
  // =====================================================================
  function renderSettings() {
    const level = store.get("level", 3);
    $("#set-level").innerHTML = META.levels.map((l, i) => `<button class="chip" data-v="${i + 1}" aria-pressed="${level === i + 1}">${l}</button>`).join("");
    const cats = store.get("cats", []);
    $("#set-cats").innerHTML = META.categories.map((c) => `<button class="chip" data-v="${esc(c)}" aria-pressed="${cats.includes(c)}">${esc(c)}</button>`).join("");
    $("#set-name").value = myName();
    $("#set-motion").checked = store.get("reduceMotion", false);
    $("#set-volume").value = Math.round(FX.getVolume() * 100);
    $("#set-volume-val").textContent = FX.isMuted() ? "Muted" : Math.round(FX.getVolume() * 100) + "%";
  }
  $("#set-level").addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    store.set("level", Number(c.dataset.v)); FX.sound.pop(); renderSettings();
  });
  $("#set-cats").addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    let cats = store.get("cats", []);
    cats = cats.includes(c.dataset.v) ? cats.filter((x) => x !== c.dataset.v) : [...cats, c.dataset.v];
    store.set("cats", cats); FX.sound.pop(); renderSettings();
  });
  $("#set-name").addEventListener("change", (e) => setMyName(e.target.value));
  $("#set-motion").addEventListener("change", (e) => { store.set("reduceMotion", e.target.checked); document.body.classList.toggle("reduce-motion", e.target.checked); });
  document.body.classList.toggle("reduce-motion", store.get("reduceMotion", false));

  $("#btn-sound").addEventListener("click", () => {
    FX.setMuted(!FX.isMuted());
    if (!FX.isMuted()) FX.sound.pop();
    if (current === "settings") renderSettings();
  });
  // Volume: dragging previews the level; moving it up from muted unmutes.
  let volPing = 0;
  $("#set-volume").addEventListener("input", (e) => {
    const v = Number(e.target.value) / 100;
    FX.setVolume(v);
    if (FX.isMuted() && v > 0) FX.setMuted(false);
    $("#set-volume-val").textContent = Math.round(v * 100) + "%";
    const now = Date.now();
    if (now - volPing > 120) { volPing = now; FX.sound.pop(); }
  });
  // Every keystroke in an answer box gets a soft tick.
  ["#play-input", "#game-input"].forEach((sel) => {
    const el = $(sel);
    if (el) el.addEventListener("input", () => FX.sound.key());
  });
  // Big buttons answer a press with a tiny thump (the Hideout has its own sounds).
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest && e.target.closest(".menu-btn, .primary, .secondary, .go-btn");
    if (b && !b.disabled && !b.closest("#screen-hideout")) FX.sound.tap();
  }, { passive: true });
  $("#btn-settings").addEventListener("click", () => { renderSettings(); show("settings"); });
  $("#btn-home").addEventListener("click", () => {
    if (roomCode && ["lobby", "game", "final"].includes(current)) {
      if (!confirm("Leave this room?")) return;
      return leave();
    }
    soloTimer.stop();
    clearTimeout(nextTimer);
    run = null;
    goHome();
  });
  $("#btn-how").addEventListener("click", () => show("how"));

  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) {
      if (go.dataset.go === "home") { soloTimer.stop(); clearTimeout(nextTimer); goHome(); }
      else show(go.dataset.go);
    }
    const act = e.target.closest("[data-action]");
    if (!act) return;
    FX.sound.pop();
    const a = act.dataset.action;
    if (a === "daily") startDaily();
    else if (a === "unlimited") startRun("unlimited");
    else if (a === "intro") startRun("intro", { count: INTRO.length });
    else if (a === "create") { $("#create-name").value = myName(); renderCreate(); show("create"); }
    else if (a === "join") { $("#join-name").value = myName(); show("join"); loadOpenRooms(); }
    else if (a === "profile") { renderProfile(); show("profile"); }
    else if (a === "board") { show("board"); renderBoardScreen(act.dataset.scope); }
    else if (a === "ranked") openRanked();
    else if (a === "suggest") openSuggest();
    else if (a === "hideout") { if (window.Hideout) { show("hideout"); Hideout.open(); } }
    else if (a === "archive") { renderArchive(); show("archive"); }
    else if (a === "felt" || a === "sunlap") goGame(a);
  });

  // ---- Portals to Kason's other games; each has a portal back that lands here with ?from=felt or ?from=sunlap ----
  const GAMES = {
    felt: ["FELT", "https://playfelt.onrender.com/play/?from=rarefy"],
    sunlap: ["Sunlap", "https://playsunlap.onrender.com/play/?from=rarefy"],
  };
  function goGame(id) {
    const v = document.createElement("div"); v.className = "portal-flash " + id; document.body.appendChild(v);
    setTimeout(() => { location.href = GAMES[id][1]; }, 600);
  }
  window.addEventListener("pageshow", () => document.querySelectorAll(".portal-flash").forEach((v) => v.remove()));
  try {
    const from = GAMES[new URLSearchParams(location.search).get("from")];
    if (from) {
      setTimeout(() => toast(`Welcome from ${from[0]}! The portal home is at the bottom of the menu.`, 3600), 1200);
      history.replaceState(null, "", location.pathname + location.hash);
    }
  } catch (_) {}

  // ---- Daily numbering, archive and "next dig in" countdown ----
  const DAILY_EPOCH = Date.UTC(2026, 11, 1); // Today's Seven #1
  function digNumber(date) { return Math.round((Date.parse(date + "T00:00:00Z") - DAILY_EPOCH) / 864e5) + 1; }
  function untilNextDaily() {
    const now = new Date();
    const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
    const m = Math.max(1, Math.round((next - now.getTime()) / 60000));
    return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
  }
  // Best score for a past day: the real daily run or any archive replay.
  function archiveBest(d) {
    const a = store.get("daily." + d, null), b = store.get("archive." + d, null);
    return !a ? b : !b ? a : b.score > a.score ? b : a;
  }
  function renderArchive() {
    const today = new Date().toISOString().slice(0, 10);
    const days = [];
    for (let t = Date.parse(today + "T00:00:00Z") - 864e5; t >= DAILY_EPOCH; t -= 864e5) days.push(new Date(t).toISOString().slice(0, 10));
    $("#archive-grid").innerHTML = days.length
      ? days.map((d) => {
          const done = archiveBest(d);
          const label = new Date(d + "T12:00:00Z").toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });
          return `<button type="button" class="arch-day${done ? " done" : ""}" data-day="${d}"><b>#${digNumber(d)}</b><span>${label}</span><small>${done ? `${done.score.toLocaleString()} m` : "Play"}</small></button>`;
        }).join("")
      : `<p class="muted center">The first archive set unlocks tomorrow.</p>`;
  }
  $("#archive-grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-day]");
    if (!b) return;
    FX.sound.pop();
    const d = b.dataset.day;
    startRun("daily", { seed: `daily-${d}`, level: 3, cats: [], count: 7, date: d, archive: true });
  });

  function renderProfile() {
    if (!hasProfile()) return;
    Profile.fresh();
    const P = Profile.get();
    const w = Profile.wallet();
    $("#prof-stats").innerHTML = [
      ["Lifetime depth", `${P.metres.toLocaleString()} m`],
      ["Answers dug", P.answers.toLocaleString()],
      ["Best run", `${P.best.toLocaleString()} m`],
      ["Hints banked", `${P.hints}`],
    ].map(([k, v]) => `<div class="pstat"><b>${v}</b><span>${k}</span></div>`).join("");
    $("#prof-gems").innerHTML = GEM_NAMES.map((n, i) => `<div class="pgem" title="${n}: ${P.gems[i]} found, ${w[i]} to spend">${FX.gemSVG(i, "mini")}<b>${w[i].toLocaleString()}</b><span class="t${i}">${n}</span></div>`).join("");
    const lv = Profile.level();
    $("#prof-level").innerHTML = `<div class="pl-top"><b>Level ${lv.level}</b><span>${esc(lv.title)}</span><span id="prof-rank"></span></div>
      <div class="pl-bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div>
      <small class="muted">${lv.into.toLocaleString()} / ${lv.need.toLocaleString()} m to level ${lv.level + 1}</small>`;
    myRank().then((me) => { const el = $("#prof-rank"); if (el && me && me.digs) el.innerHTML = rankBadge(me.rank); }).catch(() => {});
    renderQuests();
    const earned = new Set(P.badges);
    $("#prof-badge-n").textContent = `${earned.size} of ${Profile.BADGES.length}`;
    $("#prof-badges").innerHTML = Profile.BADGES.map((b) => {
      const on = earned.has(b.id);
      return `<div class="badge${on ? " on" : ""}" title="${esc(b.name)}: ${esc(b.text)}" tabindex="0"><span class="bi">${on ? b.icon : "?"}</span><b>${esc(b.name)}</b><small>${esc(b.text)}</small></div>`;
    }).join("");
    const goal = Profile.nextGoal();
    $("#prof-next").textContent = goal ? `${goal.left.toLocaleString()} m more to unlock ${goal.name}. Every 2,000 m banks a hint (up to 5).` : "Every look unlocked. Legend.";
    const grid = $("#prof-looks");
    grid.innerHTML = Profile.LOOKS.map((l) => {
      const un = Profile.isUnlocked(l);
      return `<button class="look${un ? "" : " locked"}${P.look === l.id ? " on" : ""}" data-look="${l.id}" ${un ? "" : "aria-disabled=\"true\""}><canvas></canvas><b>${esc(l.name)}</b><small>${esc(Profile.progressText(l))}</small></button>`;
    }).join("");
    grid.querySelectorAll(".look").forEach((b) => { try { Mascot.portrait(b.querySelector("canvas"), b.dataset.look); } catch (_) {} });
  }
  function untilUtcMidnight() {
    const n = new Date();
    const ms = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + 1) - n;
    const h = Math.floor(ms / 3600e3), m = Math.floor((ms % 3600e3) / 60e3);
    return h ? `${h}h ${m}m` : `${m}m`;
  }
  function renderQuests() {
    const q = Profile.questView();
    const st = Profile.questStreak();
    $("#prof-q-reset").textContent = `new ones in ${untilUtcMidnight()}${st ? ` · 📜 ${st}-day quest streak` : ""}`;
    $("#prof-quests").innerHTML = q.list.map((x) => `<div class="quest${x.done ? " done" : ""}">
        <span class="qk">${x.done ? "✓" : ""}</span>
        <div class="qt"><b>${esc(x.text)}</b><div class="pl-bar sm"><i style="width:${Math.round((x.have / x.n) * 100)}%"></i></div></div>
        <span class="qr">${x.n > 1 ? `${x.have.toLocaleString()}/${x.n.toLocaleString()}` : ""} ${FX.gemSVG(q.pay.tier, "mini")}×${q.pay.n}</span>
      </div>`).join("")
      + `<div class="quest chest${q.chest ? " done" : ""}"><span class="qk">${q.chest ? "✓" : "🎁"}</span><div class="qt"><b>${q.chest ? "Chest opened. See you tomorrow!" : "Clear all three for a chest"}</b></div><span class="qr">${FX.gemSVG(q.chestPay.tier, "mini")}×${q.chestPay.n} + 1 hint</span></div>`;
  }

  // Save code: copy it out, or paste one in (checked first, then a second tap replaces this save).
  $("#prof-save-copy").addEventListener("click", async () => {
    try {
      const code = await Profile.exportCode();
      try { await navigator.clipboard.writeText(code); toast("Save code copied. Paste it somewhere safe."); }
      catch (_) {
        $("#prof-save-in").classList.remove("hidden");
        $("#prof-save-text").value = code;
        $("#prof-save-text").select();
        $("#prof-save-msg").textContent = "Copy this code and keep it somewhere safe.";
      }
      FX.sound.pop();
    } catch (_) { toast("Couldn't make a save code in this browser."); }
  });
  let pendingSave = null;
  function resetSaveApply() {
    pendingSave = null;
    const b = $("#prof-save-apply");
    b.textContent = "Check code";
    b.disabled = !$("#prof-save-text").value.trim().startsWith("RAREFY1.");
  }
  $("#prof-save-load").addEventListener("click", () => {
    const box = $("#prof-save-in");
    box.classList.toggle("hidden");
    $("#prof-save-text").value = "";
    $("#prof-save-msg").textContent = "";
    resetSaveApply();
    if (!box.classList.contains("hidden")) $("#prof-save-text").focus();
  });
  $("#prof-save-text").addEventListener("input", () => { $("#prof-save-msg").textContent = ""; resetSaveApply(); });
  $("#prof-save-apply").addEventListener("click", async () => {
    const msg = $("#prof-save-msg");
    if (pendingSave) {
      Profile.applyCode(pendingSave);
      msg.textContent = "Save loaded. Reloading…";
      setTimeout(() => location.reload(), 600);
      return;
    }
    try {
      pendingSave = await Profile.readCode($("#prof-save-text").value);
      const when = pendingSave.at ? new Date(pendingSave.at).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";
      msg.textContent = `Level ${pendingSave.level}, ${pendingSave.metres.toLocaleString()} m dug${when ? `, saved ${when}` : ""}. This replaces the save in this browser.`;
      $("#prof-save-apply").textContent = "Load this save";
    } catch (e) {
      pendingSave = null;
      msg.textContent = e.message && /Rarefy|damaged/.test(e.message) ? e.message : "That save code didn't work. Check it was copied in full.";
    }
  });

  $("#prof-looks").addEventListener("click", (e) => {
    const b = e.target.closest(".look");
    if (!b) return;
    if (b.classList.contains("locked")) { FX.sound.wrong(); toast(Profile.progressText(Profile.LOOKS.find((l) => l.id === b.dataset.look))); return; }
    if (Profile.setLook(b.dataset.look)) { FX.sound.pop(); buddy.profile.celebrate(); renderProfile(); }
  });

  // Unlimited only: a hint shows the shape of one deep-cut answer.
  $("#play-hint").addEventListener("click", async () => {
    if (!run || !run.question || run.hinted || !hasProfile() || Profile.get().hints <= 0) return;
    try {
      const h = await api(`/api/run/hint?qid=${encodeURIComponent(run.question.id)}`);
      if (!h || !h.mask) throw new Error("none");
      Profile.useHint();
      run.hinted = true;
      renderHintBtn();
      const fb = $("#play-feedback");
      fb.innerHTML = `Hint: <b class="hint-mask">${esc(h.mask)}</b> <small>is a deep cut</small>`;
      fb.className = "feedback hint";
      FX.sound.pop();
      $("#play-input").focus();
    } catch (_) { toast("No hint for this one"); }
  });

  // =====================================================================
  // RANKED
  // =====================================================================
  // Finished ranked digs come back as signed receipts. The browser keeps them
  // and re-sends them on load, so ranks survive the server's disk being wiped.
  function keepReceipt(rc) {
    if (!rc || !rc.id) return;
    const list = store.get("rankedDigs", []);
    if (!list.some((x) => x.id === rc.id)) { list.push(rc); store.set("rankedDigs", list.slice(-60)); }
  }
  let rankedRestored = false;
  function restoreRanked() {
    if (rankedRestored) return Promise.resolve();
    const digs = store.get("rankedDigs", []);
    rankedRestored = true;
    if (!digs.length) return Promise.resolve();
    return api("/api/ranked/restore", { body: { name: myName(), token: pid, digs } }).catch(() => { rankedRestored = false; });
  }
  setTimeout(() => restoreRanked().then(() => { myRankCache = null; renderHomeRank(); }), 1200);

  const rankGem = () => `<svg class="rk-gem" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8 21 7v10l-9 5.2L3 17V7z" fill="var(--rc)"/><path d="M12 1.8 21 7l-9 5.2L3 7z" fill="#fff" opacity=".35"/><path d="M12 12.2V22.2L3 17V7z" fill="#000" opacity=".18"/></svg>`;
  function rankBadge(rank, cls = "") {
    if (!rank) return "";
    const label = rank.key === "unranked" ? "Unranked" : `${rank.name}${rank.division ? " " + rank.division : ""}`;
    return `<span class="rank-badge ${cls}" style="--rc:${esc(rank.color)}">${rankGem()}${esc(label)}</span>`;
  }

  let myRankCache = null;
  async function myRank(force) {
    if (!force && myRankCache && Date.now() - myRankCache.t < 60e3) return myRankCache.v;
    const v = await api("/api/ranked/me?player=" + encodeURIComponent(pid));
    myRankCache = { t: Date.now(), v };
    return v;
  }
  async function renderHomeRank() {
    try {
      const me = await myRank();
      if (!me.digs) { $("#home-rank").innerHTML = ""; $("#ranked-sub").textContent = "Climb from Pebble to Mythic over many digs"; return; }
      $("#home-rank").innerHTML = rankBadge(me.rank);
      $("#ranked-sub").textContent = me.rank.key === "unranked"
        ? `${me.rank.placementLeft} placement dig${me.rank.placementLeft === 1 ? "" : "s"} to go`
        : `Rating ${me.rating.toLocaleString()}${me.position ? ` · #${me.position} of ${me.players}` : ""}`;
    } catch (_) {}
  }

  let RANKS = null;
  async function openRanked() {
    show("ranked");
    $("#ranked-card").innerHTML = `<span class="muted">Loading your rank…</span>`;
    const nf = $("#ranked-name-form");
    nf.hidden = !!myName();
    $("#ranked-name").value = myName();
    try {
      await restoreRanked();
      if (!RANKS) RANKS = (await api("/api/ranked/info")).ranks;
      const me = await myRank(true);
      $("#ranked-card").innerHTML = rankCardHTML(me);
      requestAnimationFrame(() => { const b = $("#ranked-card .rank-bar i"); if (b) b.style.width = b.dataset.w; });
      $("#ranked-ladder").innerHTML = RANKS.map((r, i) => rankBadge({ ...r, division: "" }, me.rank.tier === i ? "on" : "")).join("");
    } catch (_) { $("#ranked-card").innerHTML = `<span class="muted">Couldn't load your rank right now.</span>`; }
  }
  function rankProgress(me) {
    if (!RANKS || me.rank.key === "unranked") return null;
    const i = me.rank.tier;
    const lo = RANKS[i].min, hi = RANKS[i + 1] ? RANKS[i + 1].min : lo + 800;
    return Math.max(0.03, Math.min(1, (me.rating - lo) / (hi - lo)));
  }
  function rankCardHTML(me) {
    const color = me.rank.color;
    if (!me.digs) return `${rankBadge(me.rank, "lg")}<div class="muted">No ranked digs yet. Play 3 placement digs to get your rank.</div>`;
    const spark = (me.recent || []).slice().reverse().map((v) => `<i style="height:${Math.max(3, Math.round((v / 5000) * 100 * 2.2))}%" title="${v.toLocaleString()}"></i>`).join("");
    const p = rankProgress(me);
    const next = me.rank.next ? `${(me.rank.next.at - me.rating).toLocaleString()} to ${esc(me.rank.next.name)}` : "Top rank!";
    return `${rankBadge(me.rank, "lg")}
      <div class="rating" style="--rc:${esc(color)}">${me.rating.toLocaleString()}<small>rating</small></div>
      ${p != null ? `<div class="rank-bar" style="--rc:${esc(color)}"><i data-w="${Math.round(p * 100)}%"></i></div><div class="muted small">${next}</div>` : `<div class="muted small">${me.rank.placementLeft} placement dig${me.rank.placementLeft === 1 ? "" : "s"} to go</div>`}
      <div class="rank-spark" style="--rc:${esc(color)}" title="Your last ${(me.recent || []).length} ranked digs">${spark}</div>
      <div class="muted small">${me.digs} ranked dig${me.digs === 1 ? "" : "s"} · best ${me.best.toLocaleString()}${me.position ? ` · #${me.position} of ${me.players} on the board` : ""}</div>`;
  }

  $("#ranked-name-form").addEventListener("submit", (e) => { e.preventDefault(); startRanked(); });
  $("#ranked-start").addEventListener("click", () => startRanked());
  let rankedStarting = false;
  async function startRanked() {
    if (rankedStarting) return;
    if (!myName()) {
      const n = ($("#ranked-name").value || "").trim();
      if (!n) { if (current !== "ranked") openRanked(); setTimeout(() => $("#ranked-name").focus(), 50); return toast("Pick a name for the ranked board first."); }
      setMyName(n);
    }
    rankedStarting = true;
    try {
      const r = await api("/api/ranked/start", { body: { token: pid, name: myName() } });
      if (r.forfeited) keepReceipt(r.forfeited);
      myRankCache = null;
      startRun("ranked", { sid: r.sid, count: r.count, level: r.level, cats: [] });
    } catch (e) { toast(e.message || "Couldn't start a ranked dig."); }
    finally { rankedStarting = false; }
  }

  function rankResultHTML(before, after, position, players) {
    const promo = before && before.rank.key !== after.rank.key && (after.rank.tier ?? -1) > (before.rank.tier ?? -1);
    const demo = before && before.rank.key !== "unranked" && (after.rank.tier ?? -1) < (before.rank.tier ?? -1);
    const placed = before && before.rank.key === "unranked" && after.rank.key !== "unranked";
    const d = before && before.digs ? after.rating - before.rating : null;
    const head = placed ? "Placed! Your rank is" : promo ? "Ranked up! ⬆" : demo ? "Dropped to" : after.rank.key === "unranked" ? "Placement dig done" : "Your rank";
    return {
      promo: promo || placed,
      html: `<div class="muted small">${head}</div>${rankBadge(after.rank, "lg")}
        <div><b>${after.rating.toLocaleString()}</b> rating${d != null && after.rank.key !== "unranked" ? ` <span class="delta ${d >= 0 ? "up" : "down"}">${d >= 0 ? "+" : ""}${d.toLocaleString()}</span>` : ""}</div>
        <div class="muted small">${after.rank.key === "unranked" ? `${after.rank.placementLeft} more placement dig${after.rank.placementLeft === 1 ? "" : "s"} to get your rank` : position ? `#${position} of ${players} on the ranked board` : ""}</div>`,
    };
  }
  function showRankResult(el, res, color) {
    el.className = "rank-result" + (res.promo ? " promo" : "");
    el.style.setProperty("--rc", color);
    el.innerHTML = res.html;
    if (res.promo) setTimeout(() => { FX.confetti(140); FX.sound.win(); }, 500);
  }

  async function finishRanked(r) {
    const box = $("#over-rank");
    box.className = "rank-result";
    box.innerHTML = `<span class="muted small">Working out your new rank…</span>`;
    try {
      const f = await api("/api/ranked/finish", { body: { sid: r.sid } });
      keepReceipt(f.receipt);
      myRankCache = null;
      if (hasProfile()) celebrate(Profile.rankReached(f.after.rank.tier), [], 3200);
      r.rankName = f.after.rank.key === "unranked" ? "" : `${f.after.rank.name} ${f.after.rank.division}`.trim();
      showRankResult(box, rankResultHTML(f.before, f.after, f.position, f.players), f.after.rank.color);
    } catch (e) {
      box.innerHTML = `<span class="muted small">${e.message === "gone" ? "Rarefy updated mid-dig, so this one didn't count. Sorry!" : "Couldn't save this ranked dig."}</span>`;
    }
  }

  // Ranked rooms: the server sends each player their own result privately.
  let roomRankBefore = null;
  let roomRankShown = false;
  let roomCounted = false;
  socket.on("room:ranked", (m) => {
    keepReceipt(m.receipt);
    if (hasProfile() && m.after && m.after.rank) celebrate(Profile.rankReached(m.after.rank.tier), [], 4000);
    myRankCache = null;
    roomRankShown = true;
    const box = $("#final-rank");
    showRankResult(box, rankResultHTML(roomRankBefore, m.after, m.position, m.players), m.after.rank.color);
  });
  // Snapshot of my rank when a ranked room game starts, to show the change at the end.
  socket.on("room:question", () => {
    if (room && room.round <= 1) { roomRankShown = false; roomCounted = false; }
    if (room && room.settings && room.settings.ranked && room.round <= 1) myRank(true).then((v) => (roomRankBefore = v)).catch(() => {});
  });

  async function renderRankedBoard() {
    let lb;
    try { await restoreRanked(); lb = await api("/api/ranked/leaderboard?player=" + encodeURIComponent(pid)); }
    catch (_) { $("#board-note").textContent = "Couldn't load the board. Try again in a moment."; return; }
    if (boardScope !== "ranked") return;
    const n = lb.players || 0;
    $("#board-note").innerHTML = `${n.toLocaleString()} ranked digger${n === 1 ? "" : "s"} · average of each player's last 10 ranked digs${lb.position ? ` · you're <b>#${lb.position}</b>` : ""}`;
    const list = lb.leaderboard || [];
    $("#board-list").innerHTML = list.length
      ? list.map((row) => `<li class="${row.me ? "me" : ""}"><span class="nm">${esc(row.name)}</span><span class="rk">${rankBadge(row.rank)}</span><span class="dy">${row.digs}</span><span class="sc">${row.rating.toLocaleString()}</span></li>`).join("")
      : `<li class="empty"><span class="nm muted">Nobody's placed yet. Play 3 ranked digs to be first!</span></li>`;
  }

  // =====================================================================
  // SUGGESTION BOX
  // =====================================================================
  let suggestKind = "idea";
  function openSuggest() {
    show("suggest");
    $("#suggest-form").classList.remove("hidden");
    $("#suggest-sent").classList.add("hidden");
    $("#suggest-name").value = myName();
    renderMySuggestions();
    setTimeout(() => $("#suggest-text").focus(), 60);
  }
  $("#suggest-kinds").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kind]");
    if (!b) return;
    suggestKind = b.dataset.kind;
    $$("#suggest-kinds .chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
    const ph = { idea: "What should change?", bug: "What went wrong, and where?", answer: "Which question, and what answer should count?", question: "What question would be fun?", other: "Anything at all" };
    $("#suggest-text").placeholder = ph[suggestKind];
    FX.sound.pop();
  });
  $("#suggest-text").addEventListener("input", (e) => { $("#suggest-count").textContent = `${e.target.value.length} / 1000`; });
  $("#suggest-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = $("#suggest-text").value.trim();
    if (text.length < 3) { $("#suggest-text").focus(); return toast("Write a little more first."); }
    const name = $("#suggest-name").value.trim().slice(0, 18);
    const btn = $("#suggest-send");
    btn.disabled = true;
    const item = { id: "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), kind: suggestKind, text, at: Date.now() };
    try {
      await api("/api/suggest", { body: { ...item, name, token: pid } });
      const mine = store.get("suggestions", []);
      mine.push(item);
      store.set("suggestions", mine.slice(-30));
      $("#suggest-text").value = "";
      $("#suggest-count").textContent = "0 / 1000";
      $("#suggest-form").classList.add("hidden");
      $("#suggest-sent").classList.remove("hidden");
      FX.sound.correct(3);
      renderMySuggestions();
    } catch (err) { toast(err.message || "Couldn't send right now. Try again in a moment."); }
    finally { btn.disabled = false; }
  });
  $("#suggest-another").addEventListener("click", () => { $("#suggest-sent").classList.add("hidden"); $("#suggest-form").classList.remove("hidden"); $("#suggest-text").focus(); });
  function renderMySuggestions() {
    const mine = store.get("suggestions", []).slice(-5).reverse();
    $("#suggest-mine").innerHTML = mine.length ? `<h3>You sent</h3>` + mine.map((m) => `<div class="sm">${esc(m.text)}</div>`).join("") : "";
  }
  // Re-send this browser's recent suggestions after a server wipe (the server
  // skips ones it already has).
  setTimeout(() => {
    const cutoff = Date.now() - 60 * 864e5;
    const mine = store.get("suggestions", []).filter((m) => m.at > cutoff);
    if (mine.length) api("/api/suggest/restore", { body: { name: myName(), token: pid, list: mine } }).catch(() => {});
  }, 2500);

  function goHome() {
    if (store.get("intro", null) === "new") introDone();
    if (run && run.mode === "intro") run = null;
    show("home");
    renderHome();
  }

  // Version tag at the bottom of home, so updates are easy to spot.
  api("/api/version").then((v) => {
    const d = new Date(v.deployed).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    const rel = window.RarefyRelease && window.RarefyRelease.version;
    $("#version-tag").textContent = [`Version ${rel || "2.0"}`, v.commit && `build ${v.commit}`, `updated ${d}`].filter(Boolean).join(" · ");
  }).catch(() => {});
  async function renderHome() {
    const s = store.get("streak", { last: null, count: 0 });
    const today = new Date().toISOString().slice(0, 10);
    const y = new Date(); y.setUTCDate(y.getUTCDate() - 1);
    const alive = s.last === today || s.last === y.toISOString().slice(0, 10);
    $("#home-streak").classList.toggle("hidden", !(alive && s.count > 0));
    $("#home-streak").textContent = `🔥 ${s.count}`;
    const done = store.get("daily." + today, null);
    if (hasProfile()) {
      const P = Profile.get();
      const qLeft = Profile.questView().list.filter((x) => !x.done).length;
      $("#profile-sub").textContent = P.metres
        ? `Level ${Profile.level().level} · ${qLeft ? `${qLeft} quest${qLeft === 1 ? "" : "s"} today` : "quests done ✓"}`
        : "Daily quests, badges and new looks";
      const w = Profile.wallet().reduce((a, b) => a + b, 0);
      $("#hideout-sub").textContent = w ? `New! Dig, trade and raid · cash in ${w.toLocaleString()} gems` : "New! A shared world to dig, trade and raid";
    }
    renderHomeRank();
    $("#daily-sub").textContent = done ? `Done today: ${done.score.toLocaleString()} points · next in ${untilNextDaily()}`
      : alive && s.count > 0 ? `Dig #${digNumber(today)} · keep your 🔥 ${s.count}-day streak going (${untilNextDaily()} left)`
      : `Dig #${digNumber(today)} · 7 questions, same for everyone`;
  }

  // Tier legend for How to play
  function renderLegend() {
    $("#tier-legend").innerHTML = TIER_NAMES.map((n, i) => `<div class="tl"><div class="g">${FX.gemSVG(i, "gem")}</div><b class="t${i}">${GEM_NAMES[i]}</b>${n}</div>`).join("");
  }

  // Each category gets its own colour on the question card.
  function catSlug(c) { return String(c || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z]+/g, "-").replace(/^-|-$/g, ""); }

  // Home cards: the highlight follows the pointer.
  document.addEventListener("pointermove", (e) => {
    const b = e.target.closest && e.target.closest(".menu-btn");
    if (b) { const r = b.getBoundingClientRect(); b.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%"); }
  });

  async function boot() {
    $("#logo-gem").innerHTML = FX.gemSVG(5, "gem");
    renderLegend();
    const room0 = savedRoom();
    if (store.get("intro", null) === "new" && !/[?&](join|c|h|ref)=/.test(location.search) && !(room0 && room0.code)) startRun("intro", { count: INTRO.length });
    try {
      META = await api("/api/meta");
    } catch (_) {}
    renderHome();

    const params = new URLSearchParams(location.search);
    const joinCode = params.get("join");
    const ch = params.get("c");
    const hideoutCode = params.get("h");
    const ref = (params.get("ref") || "").toLowerCase();
    if (/^[a-z0-9]{6,12}$/.test(ref)) {
      // a friend's invite: only a brand-new Hideout player earns the welcome bonus
      try { if (!localStorage.getItem("rarefy.blox")) localStorage.setItem("rarefy.ref", ref); } catch (_) {}
    }
    if (joinCode || ch || hideoutCode || ref) history.replaceState(null, "", location.pathname);
    if ((hideoutCode || ref) && window.Hideout) { show("hideout"); Hideout.open(); return; }

    // Back in a room after a reload? The socket will rejoin; show a holding screen.
    const saved = savedRoom();
    if (saved && saved.code && !joinCode) {
      show("lobby");
      $("#lobby-code").textContent = saved.code;
      return;
    }
    if (joinCode) {
      $("#join-code").value = joinCode.toUpperCase().slice(0, 4);
      $("#join-name").value = myName();
      show("join");
      if (!myName()) $("#join-name").focus();
      return;
    }
    if (ch) {
      const challenge = {
        seed: ch.slice(0, 40),
        level: Math.max(1, Math.min(5, parseInt(params.get("l"), 10) || 3)),
        cats: (params.get("k") || "").split(",").filter(Boolean),
        count: parseInt(params.get("q"), 10) > 0 ? Math.min(50, parseInt(params.get("q"), 10)) : null,
        score: Number.isFinite(parseInt(params.get("s"), 10)) ? Math.max(0, parseInt(params.get("s"), 10)) : null,
        name: (params.get("n") || "").slice(0, 18),
      };
      const b = $("#challenge-banner");
      b.innerHTML = `<b>${esc(challenge.name || "A friend")} challenged you${challenge.score != null ? ` to beat ${challenge.score.toLocaleString()} m` : ""}!</b><div class="muted">Same questions, same clock, ${esc(META.levels[challenge.level - 1] || "")}.</div><button class="primary" id="accept-challenge">Accept challenge</button>`;
      b.classList.remove("hidden");
      $("#accept-challenge").onclick = () => {
        b.classList.add("hidden");
        startRun("challenge", { seed: challenge.seed, level: challenge.level, cats: challenge.cats, count: challenge.count, challenge });
      };
    }
  }

  // Short screens (a keyboard is up, or the phone is sideways): the dig shrinks so
  // the question and the answer box both stay in view.
  const view = window.visualViewport;
  function fitQuestion() {
    const name = current === "play" || current === "game" ? current : null;
    if (!name) return;
    const scr = $("#screen-" + name), dig = $(`#${name}-dig`), form = $(`#${name}-form`);
    const was = dig.getAttribute("style") || "";
    dig.style.height = dig.style.display = "";
    const room = Math.round(view ? view.height * view.scale : innerHeight);
    scr.classList.toggle("tight", room < 230); // sideways with the keyboard up
    if (scr.classList.contains("answered") || !form.offsetParent) return;
    const full = dig.offsetHeight;
    const from = scr.querySelector(".hud").getBoundingClientRect().top;
    // With no keyboard up, "isn't on the list" and Hint / Pass have to fit as well.
    const last = room < 540 ? form : [...scr.querySelectorAll(".row-actions, .feedback")].filter((e) => e.offsetHeight).pop() || form;
    const over = last.getBoundingClientRect().bottom - from + 14 - room;
    if (over > 0) {
      const h = full - over;
      if (h < 48) dig.style.display = "none"; else dig.style.height = h + "px";
    }
    if ((dig.getAttribute("style") || "") === was && fitQuestion.room === room) return;
    fitQuestion.room = room;
    const bottom = last.getBoundingClientRect().bottom + scrollY;
    window.scrollTo({ top: bottom + 14 > room ? Math.max(0, scr.querySelector(".hud").getBoundingClientRect().top + scrollY - 4) : 0, behavior: "instant" });
  }
  const fitSoon = () => requestAnimationFrame(fitQuestion);
  window.addEventListener("resize", fitSoon);
  if (view) view.addEventListener("resize", fitSoon);
  const parts = new ResizeObserver(fitSoon);
  ["#play-card", "#game-card", "#game-strip", "#game-turn", "#play-form", "#game-form", "#play-feedback", "#game-feedback"].forEach((s) => parts.observe($(s)));
  ["#play-input", "#game-input"].forEach((s) => $(s).addEventListener("focus", () => setTimeout(fitSoon, 300)));
  new MutationObserver(fitSoon).observe($("#screen-play"), { attributes: true, attributeFilter: ["class"] });

  boot();
})();
