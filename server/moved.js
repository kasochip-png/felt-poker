// The game's page now lives at the play link (HOME); this server only runs the live part for it. Visitors to this old address are
// sent on with their browser save (moved.html). Off everywhere except on the real server, so a copy on your own computer works as always.
const fs = require("fs"), path = require("path");
const HOME = process.env.PLAY_HOME || (process.env.RENDER_EXTERNAL_HOSTNAME === "felt-poker-zej5.onrender.com" ? "https://playfelt.onrender.com/online/" : "");
const ORIGIN = HOME && new URL(HOME).origin;

function attach(app) {
  if (!HOME) return;
  const page = fs.readFileSync(path.join(__dirname, "moved.html"), "utf8").replace("__HOME__", HOME);
  app.use((req, res, next) => {
    if (req.path === "/" || req.path === "/index.html") return res.set("Cache-Control", "no-cache").type("html").send(page);
    if (req.path === "/healthz" || req.path.startsWith("/api/")) {
      res.set({ "Access-Control-Allow-Origin": ORIGIN, Vary: "Origin" });
      if (req.method === "OPTIONS") return res.set({ "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" }).sendStatus(204);
    }
    next();
  });
}
module.exports = { attach, cors: HOME ? { origin: ORIGIN } : undefined };
