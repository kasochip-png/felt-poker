# Render copies that use little data

`node publish/render/make.mjs <unpacked game> <out> <files address>` splits a packed game:

- `out/render`: small page and `ads.txt`, for a free Render static site
- `out/files`: everything else, for a free file host (Cloudflare Workers static assets: free and unlimited)
- `out/routes.json`: redirects to add to that Render static site

Test: `node e2e/render-copy.js <out>...`. Measured Dec 25, 2026, first load from Render: FELT 89 KB, Rarefy 13 KB, Sunlap 4 KB.
Nothing is deployed. Turning Render on needs Kason's yes. Ads need the ad company's approval of each address.
Not tested on Render itself yet: its redirects are imitated by the test server.
