// Checks multiplayer on the made sites, with the real servers running here: old links, saves, invites, two players, a sleeping server.
//   node publish/render/online-check.js <rarefy folder> [picture folder]     (after make.mjs and online.mjs; ONLY=felt or ONLY=rarefy for one)
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process'), { chromium } = require('playwright');
const root = path.resolve(__dirname, '../..'), rare = path.resolve(process.argv[2] || '../rarefy'), shots = process.argv[3], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'online-'));
const U = n => 'http://127.0.0.1:' + n, SITE = { felt: 9401, rarefy: 9402 }, BACK = { felt: 9411, rarefy: 9412 }, HUB = 9403, kids = [], sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
const local = s => s.replaceAll('https://felt-poker-zej5.onrender.com', U(BACK.felt)).replaceAll('https://rarefy.onrender.com', U(BACK.rarefy)).replaceAll('https://kasongamestudios.onrender.com', U(HUB));
const site = id => http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, 'sites', id, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.setHeader('Content-Type', TYPE[path.extname(f)] || 'application/octet-stream'); r.end(/online\.js$|move\.html$/.test(f) ? local(fs.readFileSync(f, 'utf8')) : fs.readFileSync(f)); }).listen(SITE[id]);
const back = async id => {
  const dir = id === 'felt' ? root : rare, k = spawn(process.execPath, [...(id === 'felt' ? [] : ['--experimental-sqlite', '--max-old-space-size=320']), 'server/index.js'], { cwd: dir, env: { ...process.env, PORT: BACK[id], PLAY_HOME: U(SITE[id]) + '/online/', BANK_FILE: path.join(tmp, 'bank.json'), DB_PATH: path.join(tmp, 'r.sqlite'), DATABASE_URL: '', NOTICE: 'off' } });
  // the real server's old page points to the real game website; here to a stand-in
  kids.push(k); k.stderr.on('data', d => { if (/Error/.test(d)) console.log(id, String(d).slice(0, 300)); });
  for (let i = 0; i < 300; i++) { if (await fetch(U(BACK[id]) + '/healthz').then(r => r.ok, () => 0)) return k; await sleep(100); } throw new Error(id + ' did not start');
};
let bad = 0; const ok = (n, v, more) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + n + (v ? '' : ' ' + JSON.stringify(more ?? ''))); };
const pic = (p, n) => shots && p.screenshot({ path: path.join(shots, n + '.png'), timeout: 30000 }).catch(e => console.log('no picture', n));
(async () => {
  site('felt'); site('rarefy'); http.createServer((q, r) => r.end('<title>hub</title>hub')).listen(HUB);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), ctx = async () => { const c = await b.newContext({ viewport: { width: 1100, height: 620 } }); await c.route(u => !/^(127\.0\.0\.1)$/.test(u.hostname), r => r.abort()); await c.route(/:94(11|12)\/($|\?|#)/, async r => { const a = await r.fetch(); r.fulfill({ response: a, body: local(await a.text()) }); }); return c; };
  const open = async (c, u) => { const p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('FAIL page error', u, e.message.slice(0, 200)); }); p.on('console', m => { if (/CORS|TypeError/.test(m.text())) { bad++; console.log('FAIL console', m.text().slice(0, 200)); } }); await p.goto(u, { waitUntil: 'commit' }); return p; };
  const hub = p => p.waitForURL(U(HUB) + '/**', { timeout: 15000 }).then(() => true, () => p.url());
  const R = async () => {
    const A = await ctx(), old = U(BACK.rarefy);
    // the server is asleep at first
    let p = await open(A, U(SITE.rarefy) + '/online/'); await p.waitForSelector('#online-note', { timeout: 15000 }).then(() => ok('rarefy: says the server is waking up', true), () => ok('rarefy: says the server is waking up', false)); await pic(p, 'waking');
    await back('rarefy'); await p.waitForFunction(() => !document.querySelector('#online-note') && document.querySelector('#screen-home,.menu-btn'), null, { timeout: 30000 }).then(() => ok('rarefy: opens by itself once awake', true), () => ok('rarefy: opens by itself once awake', false)); await p.close();
    // old link with a save, and with none
    const N = await ctx(); let q = await open(N, old + '/'); let h = await hub(q); ok('rarefy: old link goes to the game website', h === true, h); await N.close();
    const set = m => `localStorage.setItem('rarefy.profile', ${JSON.stringify(JSON.stringify({ metres: m }))});localStorage.setItem('rarefy.name','"Old Sam"');localStorage.setItem('rarefy.blox','{"test":"${'é'.repeat(50)}"}')`;
    const S = await ctx(); q = await S.newPage(); await q.goto(old + '/healthz'); await q.evaluate(set(777)); await q.goto(old + '/', { waitUntil: 'commit' }).catch(() => {}); h = await hub(q); ok('rarefy: old link with a save goes to the game website', h === true, h);
    await q.goto(U(SITE.rarefy) + '/privacy.html'); let v = await q.evaluate(() => [localStorage.getItem('online.rarefy.profile'), localStorage.getItem('online.rarefy.blox')]); ok('rarefy: the save moved whole', /777/.test(v[0]) && v[1] && v[1].includes('é'.repeat(50)), v);
    await q.goto(old + '/healthz'); ok('rarefy: the old copy is still there', /777/.test(await q.evaluate(() => localStorage.getItem('rarefy.profile'))));
    // the same link again changes nothing, even after playing on
    await q.goto(U(SITE.rarefy) + '/privacy.html'); await q.evaluate(() => localStorage.setItem('online.rarefy.profile', '{"metres":900}')); await q.goto(old + '/', { waitUntil: 'commit' }).catch(() => {}); h = await hub(q); await q.goto(U(SITE.rarefy) + '/privacy.html'); ok('rarefy: coming back does not undo newer play', h === true && /900/.test(await q.evaluate(() => localStorage.getItem('online.rarefy.profile'))));
    // two different saves: the player picks, and the other is kept
    await q.goto(old + '/healthz'); await q.evaluate(set(1234)); await q.goto(old + '/', { waitUntil: 'commit' }).catch(() => {}); await q.waitForSelector('button:has-text("Old: 1234 m")', { timeout: 15000 }); await pic(q, 'pick'); await q.click('button:has-text("Old: 1234 m")'); h = await hub(q);
    await q.goto(U(SITE.rarefy) + '/privacy.html'); v = await q.evaluate(() => JSON.stringify(localStorage)); ok('rarefy: picking a save keeps the other one', h === true && /backup\.rarefy/.test(v) && v.includes('900') && /1234/.test(v), v.slice(0, 300)); await S.close();
    // a room: one makes it, a friend comes through an old invite
    const mk = async (c, name, u) => { const x = await c.newPage(); await x.goto(U(SITE.rarefy) + '/privacy.html'); await x.evaluate(n => { localStorage.setItem('online.rarefy.name', JSON.stringify(n)); localStorage.setItem('online.rarefy.intro', '"done"'); localStorage.setItem('rarefy.solo-marker', '1'); }, name); await x.close(); return open(c, u); };
    const a = await mk(A, 'Ann', U(SITE.rarefy) + '/online/'); await a.waitForFunction(() => window.io); const made = await a.evaluate(() => new Promise(r => { const s = io({ transports: ['polling', 'websocket'] }); s.emit('room:create', { name: 'Ann', token: 'tok-ann-123456', settings: {} }, x => r(x)); setTimeout(() => r('no answer'), 8000); window.__s = s; s.on('room:state', z => { window.__st = z; }); }));
    ok('rarefy: makes a room across the two addresses', made.ok, made);
    const B = await ctx(), f = await mk(B, 'Ben', old + '/?join=' + made.code); await f.waitForURL('**/online/**', { timeout: 15000 }); ok('rarefy: an old invite opens the online game', true);
    await f.waitForFunction(c => { const e = document.querySelector('#join-code'); return e && e.value === c; }, made.code, { timeout: 15000 }); await f.click('#screen-join button.primary, #screen-join [data-action="join-go"], #join-go, #join-btn').catch(e => console.log(e.message.slice(0, 300)));
    await a.waitForFunction(() => window.__st && window.__st.players && window.__st.players.length >= 2, null, { timeout: 15000 }).then(() => ok('rarefy: both players are in the room', true), async () => ok('rarefy: both players are in the room', false, await a.evaluate(() => window.__st))); await pic(f, 'rarefy-room');
    const inv = await f.evaluate(async () => (await (await fetch('app.js')).text()).match(/\$\{location\.origin\}\/[^?]*\?join=/g)); ok('rarefy: new invites point at the online game', inv && inv.every(x => x.includes('/online/')), inv);
    await A.close(); await B.close();
  };
  const F = async () => {
    await back('felt'); const A = await ctx(), old = U(BACK.felt);
    const p = await open(A, U(SITE.felt) + '/online/'); await p.waitForFunction(() => window.FELT_NET, null, { timeout: 30000 });
    const made = await p.evaluate(() => FELT_NET.call('comp.signup', { name: 'OldMax', pin: '4821', dev: 'abcdefghij0123456789' }).then(r => r, e => ({ error: String(e.message || e) }))); ok('felt: an account can be made', made.token, made); const bank = made.player && made.player.bank;
    const S = await ctx(), q = await S.newPage(); await q.goto(old + '/healthz'); await q.evaluate(t => { localStorage.setItem('felt.compToken', t); localStorage.setItem('felt.player', 'OldMax'); }, made.token); await q.goto(old + '/', { waitUntil: 'commit' }).catch(() => {}); const h = await hub(q); ok('felt: old link goes to the game website', h === true, h);
    const g = await open(S, U(SITE.felt) + '/online/'); await g.waitForFunction(() => window.__felt && __felt.player, null, { timeout: 30000 }).catch(() => {}); const me = await g.evaluate(() => window.__felt && __felt.player); ok('felt: still signed in, same chips', me && me.name === 'OldMax' && me.bank >= bank, me);
    const t = await (await fetch(old + '/api/tables')).json(); ok('felt: both players are online', t.online >= 2, t);
    const u = await g.evaluate(() => [/location\.pathname ?\+ ?"\?ref="/.test(document.documentElement.innerHTML), typeof FELT_DEMO]); ok('felt: invites point at the online game', u[0] && u[1] === 'undefined', u);
    await g.waitForFunction(() => window.FELT_CASINO && FELT_CASINO.ready !== false && !document.querySelector('#czLoad:not(.gone)'), null, { timeout: 60000 }).then(() => ok('felt: the casino opens', true), () => ok('felt: the casino opens', false)); await pic(g, 'felt-online');
    await A.close(); await S.close();
  };
  const only = process.env.ONLY; for (const r of await Promise.allSettled([only === 'felt' || R(), only === 'rarefy' || F()])) if (r.status === 'rejected') { bad++; console.log('FAIL', r.reason.message.slice(0, 600)); }
  await b.close(); kids.forEach(k => k.kill('SIGKILL')); fs.rmSync(tmp, { recursive: true, force: true }); console.log(bad ? bad + ' problems' : 'all good'); process.exit(bad ? 1 : 0);
})();
