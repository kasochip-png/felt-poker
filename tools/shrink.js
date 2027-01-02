// Makes the page files about a quarter smaller: comments and spacing out, short inner names. Names shared between scripts
// stay as they are. Needs esbuild (free: npm i --no-save esbuild); without it the files are left alone.
// The demo build uses it. For a live release run it last: sh build.sh && node tools/shrink.js public
const fs = require('fs'), path = require('path');
module.exports = dir => {
  if (process.env.NOSHRINK) return false;   // readable names for e2e/load-profile.js
  let es = null; for (const m of ['esbuild', path.join(__dirname, '../node_modules/esbuild'), '/tmp/mini/node_modules/esbuild']) try { es = require(m); break; } catch (e) {}
  if (!es) { console.warn('shrink: esbuild not found (npm i --no-save esbuild), files are not made smaller'); return false; }
  const min = (c, o) => es.transformSync(c, Object.assign({ minify: true, charset: 'utf8', legalComments: 'none' }, o)).code;
  const at = f => path.join(dir, f), red = f => fs.readFileSync(at(f), 'utf8');
  fs.writeFileSync(at('casino.js'), min(red('casino.js'), { format: 'esm' }));
  if (fs.existsSync(at('demo-server.js'))) fs.writeFileSync(at('demo-server.js'), min(red('demo-server.js')));
  fs.writeFileSync(at('index.html'), red('index.html').replace(/<script>([\s\S]*?)<\/script>/g, (m, c) => '<script>' + min(c).trim() + '</script>').replace(/<style>([\s\S]*?)<\/style>/g, (m, c) => '<style>' + min(c, { loader: 'css' }).trim() + '</style>'));
  return true;
};
if (require.main === module) { const d = process.argv[2]; if (!d) { console.error('usage: node tools/shrink.js DIR'); process.exit(1); } if (module.exports(path.resolve(d))) console.log('made smaller: ' + d); }
