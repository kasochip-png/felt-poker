// Runs the demo inside a game site's page. Shared by every site: the build
// (scripts/build-portals.js) adds the site's own SDK, then demo/<site>.js, which
// fills in window.PortalSite, then this file, then the game.
//   PortalSite = {
//     start(on)      connect; resolves to the player's language. `on` has
//                    hold(bool) for pauses and ads, and mute(bool)
//     ready()        everything has loaded
//     playing(bool)  a game started or stopped
//     breakAd()      show an ad; resolves when it's over (or there was none)
//   }
(function () {
  const site = window.PortalSite;

  // ---- a clock that stops ----
  // The game's own files get these timers (see the build script), so a pause or
  // an ad stops the question clock, the computer players and every animation.
  const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window);
  let held = false, lost = 0, heldAt = 0;
  const now = () => (held ? heldAt : performance.now()) - lost;
  const timers = new Map(), frames = new Map();
  let nextId = 1;
  function arm(id) {
    const t = timers.get(id);
    t.real = setTimeout(() => {
      if (t.every === null) timers.delete(id); else t.at = now() + t.every;
      try { t.f(...t.args); } finally { if (t.every !== null && timers.has(id) && !held) arm(id); }
    }, Math.max(0, t.at - now()));
  }
  function add(f, ms, every, args) {
    const id = nextId++, wait = Math.max(0, +ms || 0);
    timers.set(id, { f, args, every: every ? Math.max(4, wait) : null, at: now() + wait, real: 0 });
    if (!held) arm(id);
    return id;
  }
  function drop(id) { const t = timers.get(id); if (t) { clearTimeout(t.real); timers.delete(id); } }
  function frame(id) { frames.get(id).real = raf(() => { const { f } = frames.get(id); frames.delete(id); f(now()); }); }
  const wall = Date;
  window.PortalClock = {
    setTimeout: (f, ms, ...args) => add(f, ms, false, args),
    setInterval: (f, ms, ...args) => add(f, ms, true, args),
    clearTimeout: drop, clearInterval: drop,
    requestAnimationFrame(f) { const id = nextId++; frames.set(id, { f, real: 0 }); if (!held) frame(id); return id; },
    cancelAnimationFrame(id) { const x = frames.get(id); if (x) { caf(x.real); frames.delete(id); } },
    performance: { now },
    // Date.now() stops too. new Date() stays the real time, so days don't drift.
    Date: class extends wall { static now() { return Math.round(wall.now() - (performance.now() - now())); } },
  };
  let focus = null;
  function hold(on) {
    if (on === held) return;
    if (on) {
      heldAt = performance.now(); held = true;
      timers.forEach((t) => clearTimeout(t.real));
      frames.forEach((x) => caf(x.real));
      focus = document.activeElement;
    } else {
      lost += performance.now() - heldAt; held = false;
      [...timers.keys()].forEach(arm);
      [...frames.keys()].forEach(frame);
    }
    document.body.inert = on; // no clicks or typing while stopped
    if (!on && focus && focus.isConnected && focus !== document.body) focus.focus({ preventScroll: true });
    hush();
    tellPlaying();
  }

  // ---- sound ----
  // The site's mute sits on top of the player's own sound setting, which stays as it was.
  const contexts = [];
  let muted = false;
  const quiet = () => muted || held;
  for (const k of ["AudioContext", "webkitAudioContext"]) {
    const Real = window[k];
    if (!Real) continue;
    window[k] = class extends Real {
      constructor(...a) { super(...a); this.wanted = true; contexts.push(this); if (quiet()) super.suspend(); }
      resume() { this.wanted = true; return quiet() ? Promise.resolve() : super.resume(); }
      suspend() { this.wanted = false; return super.suspend(); }
      hush(on) { return on ? super.suspend() : this.wanted ? super.resume() : Promise.resolve(); }
    };
  }
  function hush() { contexts.forEach((c) => c.hush(quiet()).catch(() => {})); }

  // ---- language ----
  // Questions and answers are matched in English, so tell everyone else that in their language.
  const NOTE = {
    es: "Las preguntas y respuestas están en inglés.", pt: "As perguntas e respostas são em inglês.",
    fr: "Les questions et les réponses sont en anglais.", de: "Fragen und Antworten sind auf Englisch.",
    it: "Domande e risposte sono in inglese.", nl: "Vragen en antwoorden zijn in het Engels.",
    pl: "Pytania i odpowiedzi są po angielsku.", tr: "Sorular ve cevaplar İngilizcedir.",
    el: "Οι ερωτήσεις και οι απαντήσεις είναι στα αγγλικά.", fi: "Kysymykset ja vastaukset ovat englanniksi.",
    bg: "Въпросите и отговорите са на английски.",
    id: "Pertanyaan dan jawaban dalam bahasa Inggris.", vi: "Câu hỏi và câu trả lời bằng tiếng Anh.",
    ru: "Вопросы и ответы на английском языке.", ja: "問題と答えは英語です。", ko: "질문과 답은 영어로 되어 있습니다.",
    zh: "题目和答案均为英文。", ar: "الأسئلة والأجوبة باللغة الإنجليزية.", hi: "सवाल और जवाब अंग्रेज़ी में हैं।",
  };
  function setLanguage(locale) {
    const lang = String(locale || "en").toLowerCase().split(/[-_]/)[0];
    const el = document.getElementById("lang-note");
    if (!el) return;
    el.textContent = lang === "en" ? "" : NOTE[lang] || "Questions and answers are in English.";
    el.lang = NOTE[lang] ? lang : "en";
    el.dir = lang === "ar" ? "rtl" : "";
  }

  // ---- playing or not ----
  const PLAY = new Set(["screen-play", "screen-game", "screen-hideout"]);
  const screenNow = () => (document.querySelector(".screen[data-active]") || {}).id || "";
  let ready = false, playing = false, asking = false, pass = false;
  function tellPlaying() {
    if (!ready || asking) return;
    const on = !held && PLAY.has(screenNow());
    if (on === playing) return;
    playing = on;
    try { site.playing(on); } catch (_) {}
  }

  // ---- forms ----
  // Some sites' players block form submission, so Enter and the send buttons
  // tell the game's own submit handlers directly instead of going through the browser.
  const send = (form) => form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  HTMLFormElement.prototype.requestSubmit = function () { send(this); };
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.isComposing || !e.target.form || e.target.tagName !== "INPUT") return;
    e.preventDefault();
    const form = e.target.form;
    if (!e.repeat) setTimeout(() => send(form));
  }, true);
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button");
    if (!b || !b.form || b.type !== "submit") return;
    e.preventDefault();
    send(b.form);
  }, true);

  // ---- ads ----
  // Only the site's ads, only after a finished game, when the player leaves the end screen.
  const LEAVE = "#over-again, #screen-over [data-go], #final-again, #final-leave, #btn-home";
  document.addEventListener("click", async (e) => {
    const b = e.target.closest && e.target.closest(LEAVE);
    if (!b || pass || !ready || !["screen-over", "screen-final"].includes(screenNow())) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (asking) return;
    asking = true;
    try { await site.breakAd(); } catch (_) { /* no ad, carry on */ }
    asking = false;
    pass = true;
    try { b.click(); } finally { pass = false; }
  }, true);

  const started = site.start({ hold, mute(on) { muted = on; hush(); }, language: setLanguage });
  addEventListener("load", async () => {
    try { setLanguage(await started); await site.ready(); } catch (e) { console.warn("Playing without the site's SDK:", e); }
    const cover = document.getElementById("portal-loading");
    if (cover) cover.remove();
    ready = true;
    new MutationObserver(tellPlaying).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-active"] });
    tellPlaying();
  });
})();
