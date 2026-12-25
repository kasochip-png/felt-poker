// Plays each Render copy from two local servers (site + files) and counts what the site itself sends.
//   node e2e/render-copy.js <folder made by make.mjs>...   (each made with its own http://127.0.0.1:<port>)
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const { chromium } = require('playwright');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const send = (root, req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]), f = path.join(root, p === '/' ? 'index.html' : p);
  if (!f.startsWith(path.resolve(root)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream', 'Access-Control-Allow-Origin': '*', 'Content-Encoding': 'gzip' });
  res.end(zlib.gzipSync(fs.readFileSync(f)));
};
async function one(browser, dir, i) {
  dir = path.resolve(dir);
  const routes = JSON.parse(fs.readFileSync(path.join(dir, 'routes.json')));
  let sent = 0; const socks = new Set();
  const site = http.createServer((req, res) => {
    const u = req.url, p = u.split('?')[0], q = u.slice(p.length);
    const r = routes.find(r => r.source.endsWith('/*') ? p.startsWith(r.source.slice(0, -1)) : p === r.source);
    if (r) { const to = r.source.endsWith('/*') ? r.destination.slice(0, -1) + p.slice(r.source.length - 1) : r.destination; res.writeHead(302, { Location: to + q, 'Access-Control-Allow-Origin': '*' }); return res.end(); }
    send(path.join(dir, 'render'), req, res);
  }).on('connection', s => socks.add(s)).listen(9001 + i);
  const files = http.createServer((req, res) => send(path.join(dir, 'files'), req, res)).listen(+new URL(routes[0].destination).port);
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const bad = [];
  page.on('pageerror', e => bad.push('error: ' + e.message.slice(0, 160)));
  page.on('console', m => { if (/TypeError|SyntaxError|Failed to|CORS/.test(m.text())) bad.push('console: ' + m.text().slice(0, 160)); });
  page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) bad.push(r.status() + ' ' + r.url()); });
  page.on('requestfailed', r => { if (r.url().includes('127.0.0.1')) bad.push('failed ' + r.url()); });
  await page.goto(`http://127.0.0.1:${9001 + i}/`, { timeout: 60000, waitUntil: 'commit' });
  await page.waitForTimeout(25000);
  await page.screenshot({ path: path.join(dir, 'shot.png'), timeout: 60000 }).catch(e => bad.push('no picture: ' + e.message.slice(0, 80)));
  for (const s of socks) sent += s.bytesWritten;
  site.closeAllConnections(); files.closeAllConnections(); site.close(); files.close();
  console.log(JSON.stringify({ game: path.basename(dir), siteKB: +(sent / 1000).toFixed(1), loadsIn5GB: Math.floor(5e9 / sent), problems: bad }));
  return !bad.length;
}
(async () => {
  const b = await chromium.launch(); let ok;
  ok = (await Promise.all(process.argv.slice(2).map((d, i) => one(b, d, i)))).every(Boolean);
  await b.close(); process.exit(ok ? 0 : 1);
})();
