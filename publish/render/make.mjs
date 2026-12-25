// Makes a Render copy of a packed game that uses very little of Render's free data.
//   node publish/render/make.mjs <unpacked game folder> <out folder> <files address>
// out/render = index.html, ads.txt and the redirect list: this is the onrender.com site.
// out/files  = everything else: goes to a free file host that sends "Access-Control-Allow-Origin: *".
// Nothing in the game changes: Render answers each file request with a short redirect.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [src, out, filesUrl] = process.argv.slice(2);
if (!src || !out || !/^https?:\/\//.test(filesUrl || '')) {
  console.error('usage: make.mjs <game folder> <out folder> <files address>');
  process.exit(1);
}
if (fs.existsSync(out)) { console.error(out + ' already exists; pick a new folder'); process.exit(1); }
const base = filesUrl.replace(/\/+$/, '');
const site = path.join(out, 'render'), files = path.join(out, 'files');
fs.mkdirSync(site, { recursive: true });
fs.cpSync(src, files, { recursive: true });
fs.rmSync(path.join(files, 'index.html'));

// Big inline scripts become files, in the same order, so index.html stays small.
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
html = html.replace(/<script>([\s\S]*?)<\/script>/g, (all, code) => {
  if (code.length < 20000) return all;
  const name = 'page-' + crypto.createHash('sha256').update(code).digest('hex').slice(0, 10) + '.js';
  fs.writeFileSync(path.join(files, name), code);
  return `<script crossorigin src="${name}"></script>`;   // crossorigin: without it, import() inside the file fails on another host
});
fs.writeFileSync(path.join(site, 'index.html'), html);
// The ad company's own line replaces this comment once it approves the site.
fs.writeFileSync(path.join(site, 'ads.txt'), '# No ad company switched on yet\n');

const routes = fs.readdirSync(files, { withFileTypes: true }).map(e => e.isDirectory()
  ? { type: 'redirect', source: `/${e.name}/*`, destination: `${base}/${e.name}/*` }
  : { type: 'redirect', source: `/${e.name}`, destination: `${base}/${e.name}` });
fs.writeFileSync(path.join(out, 'routes.json'), JSON.stringify(routes, null, 1) + '\n');
fs.writeFileSync(path.join(files, '_headers'), '/*\n  Access-Control-Allow-Origin: *\n');
console.log(`${path.basename(src)}: index.html ${html.length} characters, ${routes.length} redirects`);
