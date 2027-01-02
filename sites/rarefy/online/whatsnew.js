// "What's new" card: shown once per release when a player opens the game.
// To announce an update, add a new entry at the TOP of RELEASES with a new id.
// It closes on its own after a few seconds, or on tap / Esc / the button.
(function () {
  const RELEASES = [
    {
      id: "2026-12-20-real-places",
      version: "2.6",
      title: "8.6 million answers!",
      items: [
        ["🍕", "Real places count", "36 new questions about real spots: pizza places, pubs, cafes, bakeries, hotels, gyms, tattoo shops, cinemas and more."],
        ["🗺️", "Your local spot", "Over 3 million real places in the US, UK, Canada, Australia, NZ and Ireland. The corner cafe nobody else knows is Legendary."],
        ["🏪", "Bigger chain lists", "About 16,000 more coffee, pizza, fast food, hotel, bar and store chains now count."],
      ],
    },
    {
      id: "2026-12-16-big-bundle",
      version: "2.5",
      title: "A huge update just landed!",
      items: [
        ["🤔", "More fun questions", "73 new \"I might know that\" crowd-pleasers, and near-impossible or repeated prompts no longer come up."],
        ["👥", "Rooms that hold on", "Works on stricter school wifi, phones rejoin right away, slow answers still count, and updates no longer kick you."],
        ["🔊", "Game feel", "A volume slider, typing sounds, points that fly into your depth, and a flame for rare answers in a row."],
        ["🔥", "Streaks and boards", "New Streaks and Yesterday boards, your rank on every board, and see where an old day would have placed you."],
        ["✨", "Cleaner menus", "Easier to read options, tidier empty boards, and keyboard focus you can see."],
        ["💬", "Hideout together", "Smoother players, typed chat, 8 emotes, Go to a friend, and wifi blips no longer kick you out."],
        ["🧱", "Easier building", "See where a block lands, Ctrl+Z to undo, Q to pick a block, a searchable bag, and pictures of your builds."],
        ["📜", "Hideout goals", "A goals book with daily jobs, a journal, block sets to collect and 15 hidden treasure caches."],
        ["🤝", "Better trading", "Wanted orders, buying part of a stack, deal tags, mail, and cash in trivia gems for coins."],
        ["🌲", "A prettier world", "Forests, pine hills, lakes with beaches, deep blue water, sky-tinted fog, and smoother frame rates."],
      ],
    },
    {
      id: "2026-12-15-glint-rewards",
      version: "2.4",
      title: "More reasons to dig every day",
      items: [
        ["📜", "Daily quests", "Three small goals a day. Each pays Hideout gems, and clearing all three opens a chest."],
        ["⭐", "Dig levels", "Every metre you dig fills your level bar, from Newcomer to Living legend."],
        ["🏅", "Badges", "22 milestones to collect, from your first find to Gold in Ranked."],
        ["💾", "Take your save with you", "Copy a save code in Your Glint to back up or move to another computer."],
      ],
    },
    {
      id: "2026-12-14-bigger-hideout",
      version: "2.3",
      title: "The Hideout got bigger!",
      items: [
        ["🗺", "A much bigger world", "Almost three times the land, with more hills, caves and forests to explore."],
        ["🏡", "Twice the plots", "48 plots around town instead of 24, so everyone gets a spot. Your plot build came with you."],
        ["🏗", "Builds never get lost", "If the world restarts, your wild builds are saved. Place them back anywhere from Builds."],
      ],
    },
    {
      id: "2026-12-11-polish",
      version: "2.2",
      title: "Today's big glow-up!",
      items: [
        ["☀", "A better Today's Seven", "Seven friendly questions a day, each with thousands of answers. Nicknames, typos and plurals count too."],
        ["🙋", "It should count", "Think a Daily answer was right? Tap one button and we'll teach the game."],
        ["🤖", "An AI answer checker", "Real answers the list missed get checked by AI and learned, so the game gets smarter every time you play."],
        ["💎", "A huge word bank", "Over 5.4 million answers across 7,700+ questions. Your weirdest deep cuts count."],
        ["⬢", "Ranked digs", "Climb from Pebble to Mythic, on your own or in a Ranked room."],
        ["💬", "Suggest a change", "Ideas, bugs or a missing answer? Tap Suggest a change on the home screen."],
        ["👥", "Smoother rooms", "The room code stays on screen, tap it to copy the invite, and the host can't rush the reveal."],
        ["🌅", "A prettier Hideout", "Sunrises, starry nights, lamplight, water sheen and waving flowers."],
      ],
    },
    {
      id: "2026-12-11-ranked",
      version: "2.1",
      title: "Ranked is here!",
      items: [
        ["⬢", "Ranked digs", "10 questions, fixed clock. Climb from Pebble to Mythic on your average over many digs."],
        ["🏆", "Ranked board", "See who's ranked highest, not just who got lucky once."],
        ["👥", "Ranked rooms", "Flip a room to Ranked and the game counts for everyone."],
        ["💬", "Suggest a change", "Ideas, bugs or a missing answer? Tap Suggest a change on the home screen."],
      ],
    },
    {
      id: "2026-12-11",
      version: "2.0",
      title: "Big update!",
      items: [
        ["💎", "Over 5.4 million answers", "Way more of your deep cuts count now."],
        ["🔥", "Hot Seat rooms", "Take turns on one prompt. No repeats, and freezing costs a heart."],
        ["😂", "Reactions and open rooms", "Send emojis mid-game, or list your room so anyone can join."],
        ["🧱", "The Hideout is now 3D", "Build, trade and explore with day, night, water and flowers."],
        ["🏆", "Leaderboards that stick", "Today's board plus an all-time board of top diggers."],
        ["☀", "Numbered days", "Plus a countdown to the next one and past digs to replay."],
        ["👥", "Smoother rooms", "Join games already running. The room code stays on screen, and the host can't rush you."],
      ],
    },
  ];
  const KEY = "rarefy.seenRelease";
  const AUTO_MS = 28000; // a longer list needs a little longer to read

  function show() {
    const rel = RELEASES[0];
    let seen = null;
    try { seen = localStorage.getItem(KEY); } catch (_) {}
    if (!rel || seen === rel.id) return;
    // First visit ever (never played anything): skip the announcement.
    let isNew = false;
    try { isNew = !Object.keys(localStorage).some((k) => /^rarefy\.(daily\.|streak|profile|name|seenTopics|blox|level|cats|soloTime|roomSettings)/.test(k)); } catch (_) {}
    try { localStorage.setItem(KEY, rel.id); } catch (_) {}
    if (isNew) return;

    const wrap = document.createElement("div");
    wrap.className = "wn-wrap";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-label", "What's new");
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    wrap.innerHTML = `<div class="wn-card">
      <div class="wn-kicker">What's new</div>
      <h2 class="wn-title">${esc(rel.title)}</h2>
      <ul class="wn-list">${rel.items.map(([i, h, d], k) => `<li style="animation-delay:${0.08 + k * 0.06}s"><span class="wn-i">${i}</span><span><b>${esc(h)}</b><small>${esc(d)}</small></span></li>`).join("")}</ul>
      <button type="button" class="primary wn-ok">Let's dig<i class="wn-bar"></i></button>
    </div>`;
    document.body.appendChild(wrap);
    const bar = wrap.querySelector(".wn-bar");
    bar.style.animationDuration = AUTO_MS + "ms";
    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey, true);
      wrap.classList.add("out");
      setTimeout(() => wrap.remove(), 350);
    }
    const onKey = (e) => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); close(); } };
    let timer = setTimeout(close, AUTO_MS);
    // Hovering or touching the card pauses the countdown so people can read.
    const card = wrap.querySelector(".wn-card");
    card.addEventListener("mouseenter", () => { clearTimeout(timer); bar.style.animationPlayState = "paused"; });
    card.addEventListener("mouseleave", () => { if (!closed) { timer = setTimeout(close, 5000); bar.style.animationPlayState = "running"; } });
    wrap.addEventListener("click", (e) => { if (e.target === wrap || e.target.closest(".wn-ok")) close(); });
    document.addEventListener("keydown", onKey, true);
  }
  window.RarefyRelease = RELEASES[0];
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(show, 600));
  else setTimeout(show, 600);
})();
