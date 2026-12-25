# Three free Render sites

Kason's plan (Dec 25, 2026): one onrender.com link per game, single-player, everything served by Render, no Cloudflare.

- Make one: `node publish/render/make.mjs felt|rarefy|sunlap <unpacked game folder>`
- Check all three: `node publish/render/check.js [picture folder]`
- Words on the front pages: `publish/render/games.mjs`. Looks: `looks.mjs`, with pictures in `pics/<game>/` (kept 30 days by browsers, so give a changed picture a new name).
- Render settings: `sites/render.yaml` (Blueprint path). A push to this branch goes live by itself.
- Ads: one AdSense spot per front page, in the text, away from the Play button. Hidden until Google fills it. Ads inside the games need Google's separate H5 Games Ads approval.
- Live since Dec 25, 2026: playfelt, playrarefy and playsunlap at onrender.com
- The old services felt-poker and rarefy are not in it and stay off.

Render's free 5 GB a month covers all sites together. Measured first visits: FELT 3.47 MB, Rarefy 0.54 MB, Sunlap 1.40 MB. Coming back within 30 days costs almost nothing.
Past 5 GB with no card on file, every site stops until the next month.
