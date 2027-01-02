// The copy for Rarefy's own link (playrarefy.onrender.com), for demo/portal.js: no site's SDK,
// and the only single-player copy with portals to Kason's other games. Each has a portal back.
(function () {
  window.PortalSite = {
    start: async () => navigator.language,
    ready() {},
    playing() {},
    breakAd: async () => {},
  };

  const GAMES = {
    felt: ["FELT", "https://playfelt.onrender.com/play/?from=rarefy"],
    sunlap: ["Sunlap", "https://playsunlap.onrender.com/play/?from=rarefy"],
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".portal-btn"), game = b && GAMES[b.dataset.action];
    if (!game) return;
    const v = document.createElement("div");
    v.className = "portal-flash " + b.dataset.action;
    document.body.appendChild(v);
    setTimeout(() => { location.href = game[1]; }, 600);
  });
  // Coming back with the browser's Back button: the page can be as we left it, flash and all.
  addEventListener("pageshow", () => document.querySelectorAll(".portal-flash").forEach((v) => v.remove()));

  const from = GAMES[new URLSearchParams(location.search).get("from")];
  if (!from) return;
  history.replaceState(null, "", location.pathname + location.hash);
  setTimeout(() => {
    const t = document.getElementById("toast");
    t.textContent = `Welcome from ${from[0]}!`;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 3600);
  }, 1200);
})();
