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

## Found and shared (Jan 2, 2027)
Each site has a search title and description, canonical address, share picture, game facts for search engines (JSON-LD), questions, links to the other games, robots.txt and sitemap.xml. Words are in games.mjs (`title`, `desc`, `faq`): keep them true when a game changes.
