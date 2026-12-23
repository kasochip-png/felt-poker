// The ad layer (src/ads.js): every ending of an ad gives the game back once, with its sound as it was. Usage: node e2e/ads-unit.js
const fs = require('fs'), vm = require('vm'), src = fs.readFileSync(__dirname + '/../src/ads.js', 'utf8'); let bad = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) bad++; };
const el = () => ({ style: {}, btn: {}, remove() { this.gone = true; }, querySelector() { return this.btn; } });
function world(cfg, quiet) {
  const S = { log: [], store: { 'felt.ads.age': '1' }, els: [], now: Date.now() }; const W = { FELT_ADS: cfg };
  const ctx = { window: W, document: { createElement: () => { const e = el(); S.els.push(e); return e; }, body: { appendChild() {} }, pointerLockElement: null }, localStorage: { getItem: k => S.store[k] || null, setItem: (k, v) => { S.store[k] = v; } }, setTimeout, clearTimeout, Promise, console: { warn() {} }, Object, Error, Date: class extends Date { static now() { return S.now; } } };
  vm.runInNewContext(src, ctx); S.A = W.FeltAds; S.ready = S.A.init({ quiet: () => S.quiet !== false, mute: on => { S.log.push(on ? 'mute' : 'unmute'); return S.sound !== false; }, pause: on => S.log.push(on ? 'pause' : 'go') }); return S;
}
(async () => {
  let S = world(undefined); await S.ready; ok(!S.A.on() && !S.A.can('reward') && !S.A.can('break') && (await S.A.show('break')).status === 'off' && !S.A.banner({}, 'side') && !S.log.length, 'switched off: every call answers at once and touches nothing');
  const base = { provider: 'fake', startIn: 60, maxLen: 200, fakeLen: 30 };
  for (const [fake, want, froze] of [['complete', 'complete', 1], ['hang', 'timeout', 0], ['crash', 'error', 0]]) { S = world({ ...base, fake }); await S.ready; const r = await S.A.show('reward', 'x'); ok(r.status === want && S.log.join() === (froze ? 'mute,pause,unmute,go' : ''), fake + ' -> ' + r.status + ' [' + S.log.join() + ']'); ok(S.A.can('reward'), fake + ': the next ad can still run'); }
  S = world({ ...base, fake: 'nofill' }); await S.ready; ok(!S.A.can('reward'), 'no ad to show: the button stays hidden');
  S = world({ ...base, fake: 'complete', fakeLen: 5000 }); await S.ready; let p = S.A.show('reward', 'x'); S.els[0].btn.onclick(); S.els[0].btn.onclick(); ok((await p).status === 'dismissed' && S.els[0].gone, 'closed early -> dismissed, no reward');
  p = S.A.show('reward', 'x'); ok((await S.A.show('reward', 'y')).status === 'cooldown', 'only one ad at a time'); ok((await p).status === 'timeout', 'an ad that never ends is stopped');
  S = world(base); S.sound = false; await S.ready; await S.A.show('reward'); ok(S.log.join() === 'mute,pause,go', 'a player who had sound off still has it off');
  S = world(base); await S.ready; S.now += 7e4; S.quiet = false; ok(!S.A.can('break') && !S.A.can('reward') && (await S.A.show('break')).status === 'cooldown', 'a live hand or bet: nothing can start'); S.quiet = true;
  ok((await S.A.show('break')).status === 'complete' && !S.A.can('break'), 'a break, then none for three minutes'); S.now += 181e3; ok(S.A.can('break'), 'after three minutes the next may run');
  S = world(base); S.store = {}; await S.ready; const N = (() => { const T = world(base); return T; })(); ok(!S.A.can('break'), 'none in the first minute of a visit');
  process.exit(bad ? 1 : 0);
})();
