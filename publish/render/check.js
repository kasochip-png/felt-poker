// Opens each made site, presses Play, and checks the game starts. Also counts the data of a first and a second visit.
//   node publish/render/check.js [picture folder]
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '../../sites'), shots = process.argv[2];
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const LONG = /^\/(front\.jpg|play\/(models|art|img|vendor|fonts|assets)\/)/;
async function one(browser, id, i) {
  const dir = path.join(root, id); let sent = 0; const socks = new Set(), bad = [];
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(dir, p); if (!f.startsWith(dir + path.sep) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    const st = fs.statSync(f), etag = `"${st.size}-${st.mtimeMs}"`, h = { ETag: etag, 'Cache-Control': LONG.test(p) ? 'public, max-age=2592000' : 'public, max-age=0, must-revalidate' };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, h); return res.end(); }
    let b = fs.readFileSync(f); h['Content-Type'] = TYPE[path.extname(f)] || 'application/octet-stream';
    if (/^\.(html|js|css|json|svg)$/.test(path.extname(f))) { b = zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); h['Content-Encoding'] = 'br'; }
    res.writeHead(200, h); res.end(b);
  }).on('connection', s => socks.add(s)).listen(9300 + i);
  const total = () => { let n = 0; for (const s of socks) n += s.bytesWritten; const d = n - sent; sent = n; return +(d / 1e6).toFixed(3); };
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } }), page = await ctx.newPage(), url = `http://127.0.0.1:${9300 + i}/`;
  page.on('pageerror', e => bad.push(e.message.slice(0, 160)));
  page.on('console', m => { if (/TypeError|SyntaxError|Failed to|CORS/.test(m.text())) bad.push(m.text().slice(0, 160)); });
  page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(url)) bad.push(r.status() + ' ' + r.url()); });
  const visit = async (n, wait) => { await page.goto(url); if (n === 1 && shots) await page.screenshot({ path: `${shots}/${id}-front.png`, fullPage: true }); await page.click('.play', { noWaitAfter: true }); await page.waitForTimeout(wait); };
  await visit(1, 30000); const first = total();
  if (shots) await page.screenshot({ path: `${shots}/${id}-play.png`, timeout: 60000 }).catch(() => bad.push('no picture of the game'));
  await page.goto(url + 'privacy.html', { waitUntil: 'commit' }); total(); await visit(2, 15000); const again = total();
  console.log(JSON.stringify({ id, firstMB: first, againMB: again, firstVisitsIn5GB: Math.floor(5000 / first), bad }));
  await ctx.close(); srv.closeAllConnections(); srv.close(); return !bad.length;
}
(async () => { const b = await chromium.launch(); const r = await Promise.all(['felt', 'rarefy', 'sunlap'].map((g, i) => one(b, g, i))); await b.close(); process.exit(r.every(Boolean) ? 0 : 1); })();
