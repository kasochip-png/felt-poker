# Three free Render sites

Kason's plan (Dec 25, 2026): one onrender.com link per game, single-player, everything served by Render, no Cloudflare.

- Make one: `node publish/render/make.mjs felt|rarefy|sunlap <unpacked game folder>`
- The games here need their own builds, or the portals between them vanish. FELT: `sh build.sh`, then `LINKS=1 PLAYER=1 node demo/build.js`. Rarefy: `node scripts/build-demo.js`, then `node scripts/build-portals.js links`. Sunlap: `npm run build:links`.
- Check all three: `node publish/render/check.js [picture folder]`
- Words on the front pages: `publish/render/games.mjs`. Looks: `looks.mjs`, with pictures in `pics/<game>/` (kept 30 days by browsers, so give a changed picture a new name).
- Render settings: `sites/render.yaml` (Blueprint path). A push to this branch goes live by itself.
- Ads: one AdSense spot per front page, in the text, away from the Play button, hidden until Google fills it. Playgama: one on the Rarefy and Sunlap front pages, and `game-ads.js` adds one on their menu and results screens (never in play, never near a button, never full-screen). FELT gets a Spreadiom spot instead. AdSense inside the games needs Google's separate H5 Games Ads approval.
- FELT's big screens: pictures in `screens/` (1280x720) and the list in make.mjs. To run a paid sponsor, add its picture and a line without `house`, with "from" and "to" dates.
- Live since Dec 25, 2026: playfelt, playrarefy and playsunlap at onrender.com
- The old services felt-poker and rarefy are not in it and stay off.

Render's free 5 GB a month covers all sites together. Measured first visits: FELT 3.47 MB, Rarefy 0.54 MB, Sunlap 1.40 MB. Coming back within 30 days costs almost nothing.
Past 5 GB with no card on file, every site stops until the next month.

## Multiplayer (built Jan 1, 2027; live only after Kason's yes)

- `/online/` on playfelt and playrarefy is the full game. The page comes from the static site, the live part from the OLD services (felt-poker-zej5, rarefy). Those keep their database and settings, so chips never move. Never delete them.
- Solo at `/play/` stays as it was. Online saves are kept apart in the browser, under `online.`.
- The old addresses send everyone to kasongamestudios.onrender.com. A browser save goes along to the play link first (`online/move.html`); the old copy is never deleted. Old invite links open the online game. Code: `server/moved.js` in both repos, on only at the real addresses.
- Make it: after `make.mjs`, from the SAME build: `sh build.sh`, then `node publish/render/online.mjs felt public`; and `node publish/render/online.mjs rarefy ../rarefy/public`. `make.mjs` empties the folder, so run it every time. Needs `npm i --no-save esbuild`.
- Check it: `node publish/render/online-check.js ../rarefy` (ONLY=felt or ONLY=rarefy for one).
- Going live, in this order: 1) push the sites, 2) put the server code on main in both repos, 3) resume the two old services on Render (free plan, nothing else changed).
- Free plan: 750 server hours a month for all servers together, asleep after 15 quiet minutes, about a minute to wake. 5 GB of data a month for everything: FELT online uses about 3.6 MB per player per hour. Pages rest after 10 hidden or 30 untouched minutes to save both.
- Two versions of online Rarefy, one line each: `ON` in rarefy `server/allages.js` and `RAREFY_ONLINE` in `games.mjs` here. They must match. To try the all-ages one without changing either: `ALL_AGES=1 RAREFY_ONLINE=all` in front of make.mjs, online.mjs and online-check.js.

## Found and shared (Jan 2, 2027)
Each site has a search title and description, canonical address, share picture, game facts for search engines (JSON-LD), questions, links to the other games, robots.txt and sitemap.xml. Words are in games.mjs (`title`, `desc`, `faq`): keep them true when a game changes.
