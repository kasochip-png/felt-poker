// QA fleet: 20+ socket bots play every FELT server game for hours against a LOCAL server and log every bug they find.
// Never point this at the live site.
//   node e2e/fleet/fleet.js [--bots 24] [--minutes 60] [--port 3411] [--out /tmp/fleet]
// It starts its own server (FAIRPLAY_TEST=1 so bots can grant themselves chips, file bank in --out), then each bot loops
// through a weighted list of activities: every house game, poker/blackjack/In-Between tables, chess, markets, shop, social,
// lobby, plus "racer" bots that fire the same request from two tabs at once and "fuzz" bots that send garbage.
// Findings (deduplicated, with repro payloads) go to OUT/findings.json and OUT/report.md, refreshed every minute.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { io } = require('socket.io-client');
const FE = require('../../src/engine.js');
const CH = require('../../src/chess.js');
const G = require('../../src/games.js');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const NBOTS = +arg('bots', 24), MINUTES = +arg('minutes', 60), PORT = +arg('port', 3411);
const OUT = arg('out', '/tmp/fleet'); fs.mkdirSync(OUT, { recursive: true });
const URL0 = arg('url', 'http://localhost:' + PORT);
const ROOT = path.join(__dirname, '..', '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pick = a => a[Math.floor(Math.random() * a.length)];
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const T0 = Date.now();

/* ---------------- findings ---------------- */
const findings = new Map();   // key -> {key, area, title, count, first, last, repro}
const counts = {};            // activity -> {runs, calls, errs}
function bug(area, title, repro) {
  const key = area + '|' + title;
  let f = findings.get(key);
  if (!f) { f = { key, area, title, count: 0, first: new Date().toISOString(), repro: repro || null }; findings.set(key, f); console.log('BUG [' + area + '] ' + title); }
  f.count++; f.last = new Date().toISOString();
}
const tally = (act, k) => { const c = counts[act] = counts[act] || { runs: 0, calls: 0, errs: 0, ms: 0, slow: 0 }; c[k]++; return c; };

/* ---------------- server ---------------- */
let srv = null; const srvLog = fs.createWriteStream(path.join(OUT, 'server.log'));
let rssPeak = 0, rss0 = 0;
function startServer() {
  if (arg('url')) return Promise.resolve();
  const env = Object.assign({}, process.env, { PORT: String(PORT), FAIRPLAY_TEST: '1', SCREEN_GAP_MS: '500', BANK_FILE: path.join(OUT, 'bank.json'), GIFT_START_MS: '1',
    QUIET_LOUNGE: '1', NOTICE: 'off', DATABASE_URL: '', CHESS_BOT_MS: '150', MAIL_PUSH_UNTIL: 'off' });
  try { fs.unlinkSync(env.BANK_FILE); } catch (e) {}
  srv = spawn(process.execPath, ['server/index.js'], { cwd: ROOT, env });
  const scan = (buf) => {
    const txt = buf.toString(); srvLog.write(txt);
    for (const line of txt.split('\n')) {
      if (!line.trim()) continue;
      if (/^\s+at /.test(line)) continue;
      // things the server logs when something went wrong
      if (/TypeError|ReferenceError|RangeError|SyntaxError|Unhandled|uncaught|Cannot read|is not a function|is not defined/i.test(line)) bug('server', 'Server exception: ' + line.trim().replace(/\d{3,}/g, 'N').slice(0, 160), { line: line.slice(0, 400) });
      else if (/^(comp|games|lounge|markets|ch|daily|dev|megapot save|race|stop hook|chess top)\s/.test(line) && /error|Error|problem/.test(line)) bug('server', 'Server error log: ' + line.trim().replace(/\d{3,}/g, 'N').slice(0, 160), { line: line.slice(0, 400) });
      else if (/^move error/.test(line)) bug('tables', 'Server move threw: ' + line.trim().replace(/\d{3,}/g, 'N').slice(0, 160), { line });
      else if (/^(comp refused|move refused)/.test(line)) bug('tables', 'Server refused its own table write: ' + line.replace(/rooms\/[A-Z0-9]+/, 'rooms/CODE').replace(/\d{3,}/g, 'N').slice(0, 160), { line });
    }
  };
  srv.stdout.on('data', scan); srv.stderr.on('data', scan);
  srv.on('exit', (c, s) => { if (!stopping) bug('server', 'Server process died (code ' + c + ', signal ' + s + ')'); });
  return new Promise((res, rej) => { const t = setInterval(async () => { try { const r = await fetch(URL0 + '/healthz'); if (r.ok) { clearInterval(t); res(); } } catch (e) {} }, 300); setTimeout(() => rej(new Error('server did not start')), 20000); });
}
function memWatch() {
  if (!srv) return;
  try { const s = fs.readFileSync('/proc/' + srv.pid + '/status', 'utf8'); const kb = +(/VmRSS:\s+(\d+)/.exec(s) || [])[1]; if (kb) { if (!rss0) rss0 = kb; rssPeak = Math.max(rssPeak, kb); } } catch (e) {}
}

/* ---------------- a bot's connection ---------------- */
const TIMEOUT = 15000;
function connect() {
  return new Promise((res, rej) => {
    const s = io(URL0, { transports: ['websocket'], reconnection: false, timeout: 10000 });
    s.on('connect', () => res(s)); s.on('connect_error', e => rej(e));
  });
}
class Bot {
  constructor(n, role) { this.n = n; this.role = role; this.name = 'Qa' + role.slice(0, 3) + letters(n) + letters(Date.now() % 9999); this.pin = '2468'; this.uid = 'qa' + n + 'x' + Math.random().toString(36).slice(2, 10); this.pushes = 0; this.act = '-'; }
  async open() {
    this.s = await connect(); this.wire(this.s);
    await this.call('hello', { id: this.uid, name: this.name });
    const me = await this.call('comp.signup', { name: this.name, pin: this.pin });
    if (me.error) throw new Error('signup ' + me.error);
    this.token = me.token; this.pid0 = me.player && me.player.id; await this.grant();
    return this;
  }
  wire(s) {
    s.on('comp.bank', () => this.pushes++); s.on('g.crash.paid', () => this.pushes++); s.on('g.race.paid', () => this.pushes++); s.on('sb.paid', () => this.pushes++); s.on('st.filled', () => this.pushes++); s.on('g.bingo.paid', () => this.pushes++);
    s.on('disconnect', r => { if (!stopping && !this.closing && r !== 'io client disconnect') bug('server', 'Bot socket dropped by the server: ' + r, { bot: this.name, during: this.act }); });
  }
  async grant(n) { await this.call('test.grant', { chips: n || 2000000 }); }
  call(ev, a, sock) {
    const s = sock || this.s, t = Date.now(), act = this.act;
    const c = tally(act, 'calls');
    return new Promise(res => {
      let done = false;
      const to = setTimeout(() => { if (done) return; done = true; c.errs++; bug('timeout', 'No answer within ' + TIMEOUT / 1000 + 's: ' + ev, { ev, payload: a, during: act }); res({ error: 'timeout' }); }, TIMEOUT);
      s.emit(ev, a, r => {
        if (done) return; done = true; clearTimeout(to); const ms = Date.now() - t; c.ms += ms; if (ms > 2000) { c.slow++; if (ms > 5000) bug('perf', 'Slow answer (>5 s): ' + ev, { ev, ms, during: act }); }
        r = r || {};
        if (r.error === 'Server problem, try again.') bug('server', 'Server threw on ' + ev, { ev, payload: a, during: act });
        if (r.error) c.errs++;
        if ('bank' in r && r.bank != null && (!Number.isFinite(r.bank) || r.bank < 0 || Math.round(r.bank) !== r.bank)) bug('economy', 'Bad bank value from ' + ev + ': ' + r.bank, { ev, payload: a, r });
        res(r);
      });
    });
  }
  async bank() { const r = await this.call('comp.me'); return r.player ? r.player.bank : null; }
  async second() {   // the same account in a second tab
    const s = await connect(); s.on('comp.bank', () => this.pushes++);
    await new Promise(r => s.emit('hello', { id: this.uid + 'b', name: this.name }, r));
    await new Promise(r => s.emit('comp.auth', { token: this.token }, r)); return s;
  }
}
const letters = n => { let s = '', x = Math.abs(n | 0) + 1; while (x > 0) { s += String.fromCharCode(97 + x % 26); x = Math.floor(x / 26); } return s; };

// house-game accounting: bank after = bank before - stake + payout (skipped if a push from elsewhere landed meanwhile)
async function house(b, ev, a, stakeOf, backOf) {
  const p0 = b.pushes, before = await b.bank(); const r = await b.call(ev, a);
  if (r.error) return r;
  const want = before - stakeOf(r) + backOf(r);
  if (b.pushes === p0 && r.bank !== want) bug('economy', ev + ': bank in the answer is off (before - bet + payout)', { ev, payload: a, before, stake: stakeOf(r), back: backOf(r), got: r.bank });
  const after = await b.bank(); if (b.pushes === p0 && after !== r.bank) bug('economy', ev + ': saved bank differs from the bank the answer showed', { ev, payload: a, shown: r.bank, saved: after });
  return r;
}

/* ---------------- activities ---------------- */
const A = {};
A.slots = async b => { for (let k = 0; k < 4; k++) { const bet = pick([10, 100, 1000]); await house(b, 'comp.slot', { bet }, () => bet, r => r.win); await sleep(700); } };
A.roulette = async b => { for (let k = 0; k < 3; k++) { const bets = [{ k: 'red', amt: 50 }, { k: 'n', n: rint(0, 36), amt: 10 }, { k: pick(['d1', 'c2', 'odd', 'high']), amt: 20 }]; await house(b, 'comp.roulette', { bets, lightning: Math.random() < .3 }, r => r.bet, r => r.win); await sleep(1600); } };
A.craps = async b => { await house(b, 'comp.craps', { bets: { pass: 50, field: 10 } }, r => r.bet, r => r.back); for (let k = 0; k < 6; k++) { await sleep(1150); const r = await house(b, 'comp.craps', { bets: Math.random() < .5 ? { place6: 12 } : {} }, r => r.bet, r => r.back); if (r.error && !/still rolling|Place a bet/.test(r.error)) bug('games', 'craps refused a normal roll: ' + r.error); if (r.state && !r.state.p && !r.state.pass) break; } };
A.baccarat = async b => { await house(b, 'g.baccarat', { bets: Math.random() < .5 ? { banker: 100, tie: 10 } : { player: 50, ppair: 10, bpair: 10 } }, r => r.bet, r => r.back); };
A.sicbo = async b => { await house(b, 'g.sicbo', { bets: { small: 50, t10: 10, n3: 10 } }, r => r.bet, r => r.back); };
A.vpoker = async b => {
  const before = await b.bank(), p0 = b.pushes; const d = await b.call('g.vpoker', { act: 'deal', bet: pick([5, 25, 100]) }); if (d.error) return;
  if (!d.hand || d.hand.length !== 5 || new Set(d.hand.map(c => c.r + '' + c.s)).size !== 5) bug('games', 'video poker dealt a bad hand', { hand: d.hand });
  const w = await b.call('g.vpoker', { act: 'draw', hold: d.hand.map(() => Math.random() < .5) });
  if (!w.error && b.pushes === p0 && w.bank !== before - (d.resumed ? 0 : d.bet) + w.back) bug('economy', 'video poker bank off after draw', { before, d, w });
};
A.keno = async b => { const picks = [...new Set(Array.from({ length: rint(1, 10) }, () => rint(1, 80)))]; await house(b, 'g.keno', { picks, bet: 20 }, r => r.bet, r => r.back); };
A.hilo = async b => {
  const st = await b.call('g.hilo', { act: 'start', bet: 50 }); if (st.error) return; let run = st.run;
  for (let i = 0; i < 4 && run; i++) { if (run.card.r === 14 || run.card.r === 2) { run = (await b.call('g.hilo', { act: 'skip' })).run; continue; } const g = await b.call('g.hilo', { act: 'guess', dir: run.card.r <= 8 ? 'hi' : 'lo' }); run = g.run; if (g.error) break; }
  if (run && run.steps) await b.call('g.hilo', { act: 'cash' });
  const pk = await b.call('g.hilo', { act: 'peek' }); if (pk.run && pk.run.steps) await b.call('g.hilo', { act: 'cash' });
};
A.bingo = async b => { for (let k = 0; k < 3; k++) await b.call('g.bingo.buy', { i: k, amt: 50 }); if (Math.random() < 0.3) await b.call('g.bingo.buy', { i: 1, back: 1 }); };
A.claw = async b => { for (let k = 0; k < 2; k++) { await house(b, 'g.claw', { bet: 20, kind: rint(0, 3) }, r => r.bet, r => r.back); await sleep(2600); } };
A.pusher = async b => { for (let k = 0; k < 6; k++) { await house(b, 'g.pusher', { bet: 20 }, r => r.bet, r => r.back); await sleep(480); } };
// the chip sinks: every purchase must take exactly its price, once
A.spend = async b => {
  const k = rint(1, 3), what = pick(['car', 'car2', 'card', 'rain', 'screen', 'statue', 'pet']);
  if (what === 'car') await house(b, 'comp.car', { buy: k }, () => [0, 750000, 7500000, 75000000][k], () => 0);
  if (what === 'car2') { const t = await b.call('comp.car', { test: k }); if (t.error) bug('games', 'test drive refused', { t }); await b.call('comp.car', { drive: k }); await b.call('comp.car', { drive: 0 }); }
  if (what === 'card') await house(b, 'comp.card', { tier: k }, () => [0, 75000, 2500000, 100000000][k], () => 0);
  if (what === 'rain') await house(b, 'comp.rain', { amt: 10000 }, () => 10000, () => 0);
  if (what === 'screen') await house(b, 'comp.screen', { k }, () => [0, 50000, 250000, 1000000][k], () => 0);
  if (what === 'pet') await house(b, 'comp.pet', { buy: k }, () => [0, 75000, 600000, 3000000][k], () => 0);
  if (what === 'statue') await house(b, 'comp.statue', { i: k - 1, most: 1500000 }, r => r.cost, () => 0);
};
A.plinko = async b => { for (let k = 0; k < 5; k++) { await house(b, 'g.plinko', { bet: 20, rows: pick(G.PLINKO.ROWS), risk: pick(G.PLINKO.RISK) }, r => r.bet, r => r.back); await sleep(260); } };
A.six = async b => { await house(b, 'g.six', { bets: { 1: 20, 5: 10, star: 10 } }, r => r.bet, r => r.back); };
A.scratch = async b => { await house(b, 'g.scratch', { id: pick(Object.keys(G.SCRATCH.BY)) }, r => r.bet, r => r.back); };
A.vslot = async b => { for (let k = 0; k < 3; k++) { await house(b, 'g.vslot', { bet: pick([20, 100, 500]) }, r => r.bet, r => r.back + r.mega); await sleep(950); } };
A.war = async b => { const r = await house(b, 'comp.war', { act: 'deal', bet: 25 }, r => r.bet, r => r.back); if (r.outcome === 'tie') await b.call('comp.war', { act: Math.random() < .5 ? 'war' : 'surrender' }); };
A.reddog = async b => { const r = await b.call('comp.reddog', { act: 'deal', bet: 25 }); if (!r.error && !r.done) { await sleep(420); await b.call('comp.reddog', { act: pick(['raise', 'stand']) }); } };
A.tcp = async b => { const r = await b.call('comp.tcp', { act: 'deal', ante: 25, pp: 10 }); if (!r.error) { await sleep(420); await b.call('comp.tcp', { act: pick(['play', 'fold']) }); } };
A.lir = async b => { const r = await b.call('comp.lir', { act: 'deal', bet: 25 }); if (!r.error) { await sleep(420); await b.call('comp.lir', { act: pick(['pull', 'ride']) }); await sleep(420); await b.call('comp.lir', { act: pick(['pull', 'ride']) }); } };
A.uth = async b => { const r = await b.call('comp.uth', { act: 'deal', ante: 10, trips: 10 }); if (r.error) return; await sleep(420); const x = await b.call('comp.uth', { act: pick(['check', 'play4']) }); if (x.done) return; await sleep(420); const y = await b.call('comp.uth', { act: pick(['check', 'play2']) }); if (y.done) return; await sleep(420); await b.call('comp.uth', { act: pick(['play1', 'fold']) }); };
A.paigow = async b => { const r = await b.call('comp.paigow', { act: 'deal', bet: 20 }); if (r.error) return; await sleep(420); const low = Math.random() < .7 ? r.house : [0, 1]; const s = await b.call('comp.paigow', { act: 'set', low }); if (s.error) { await sleep(420); await b.call('comp.paigow', { act: 'set', low: r.house }); } };
A.pulltab = async b => { await house(b, 'comp.pulltab', { price: pick([10, 25, 100]) }, r => r.price, r => r.win); };
A.spins = async b => { await b.call('g.buyspins', { n: 1 }); const sp = await b.call('comp.spin', { free: true }); if (sp.error && !/spin/i.test(sp.error)) bug('games', 'grand wheel free spin refused: ' + sp.error); await b.call('comp.spin', {}); };
A.crash = async b => {
  let st = await b.call('g.crash.watch', { on: true }); let last = st; const on = x => { last = x; }; b.s.on('g.crash', on);
  try {
    for (let i = 0; i < 300 && last.phase !== 'bet'; i++) await sleep(100);
    const auto = Math.random() < .5 ? +(1.1 + Math.random() * 2).toFixed(2) : 0;
    const bt = await b.call('g.crash.bet', { amt: 100, auto }); if (bt.error) return;
    if (!auto) { for (let i = 0; i < 200 && last.phase !== 'run'; i++) await sleep(100); await sleep(rint(200, 3000)); await b.call('g.crash.out', {}); }
    for (let i = 0; i < 400 && last.phase === 'run'; i++) await sleep(100);
  } finally { b.s.off('g.crash', on); await b.call('g.crash.watch', { on: false }); }
};
A.race = async b => {
  let st = await b.call('g.race.watch', { on: true });
  try {
    if (st.phase === 'bet') { const r = await b.call('g.race.bet', { h: rint(0, 5), amt: 50 }); if (r.error && !/closed|late/.test(r.error)) bug('games', 'race bet refused: ' + r.error); }
    for (let i = 0; i < 60; i++) { await sleep(1000); st = await b.call('g.race.state', {}); if (st.phase === 'end' || st.phase === 'bet' && i > 3) break; }
  } finally { await b.call('g.race.watch', { on: false }); }
};
A.bankvault = async b => {
  const v0 = await b.call('bank.peek', {}); const before = await b.bank();
  const amt = rint(100, 5000); const v = await b.call('bank.move', { dir: 'in', amt });
  if (v.ok && v.bank !== before - amt) bug('economy', 'vault deposit bank off', { before, amt, v });
  const w = await b.call('bank.move', { dir: 'out', amt: Math.min(amt, v.bal || amt) });
  if (w.ok && v.ok && w.bal !== v.bal - Math.min(amt, v.bal)) bug('economy', 'vault withdraw balance off', { v, w });
};
A.stocks = async b => {
  const w = await b.call('st.watch', { on: true }); const sym = pick(Object.keys(w.P || { FELT: 1 }));
  const n = rint(1, 20), bu = await b.call('st.trade', { sym, act: 'buy', n }); if (bu.error) return;
  await sleep(rint(500, 4000)); const sl = await b.call('st.trade', { sym, act: 'sell', n }); if (sl.error) bug('markets', 'could not sell shares just bought: ' + sl.error, { sym, n });
  await b.call('st.watch', { on: false });
};
A.sports = async b => {
  const st = await b.call('sb.watch', { on: true }); if (!st.games) return;
  if (st.phase === 'bet') { const g = rint(0, st.games.length - 1), gm = st.games[g]; const picks = Object.keys(gm.odds || {}); const r = await b.call('sb.bet', { g, pick: pick(picks), amt: 50 }); if (r.error && !/closed|locked|started|already/i.test(r.error)) bug('markets', 'sportsbook bet refused: ' + r.error, { g, odds: gm.odds }); }
  await b.call('sb.watch', { on: false });
};
/* ---------------- go-karts (Speedway) ---------------- */
const KT = require('../../src/karts.js');
const KSC = +process.env.KART_TIME_SCALE || 1;
const KPACE = (() => { let t = 0; for (let i = 0; i < KT.CP_N; i++) t += KT.minSegMs(i, (i + 1) % KT.CP_N); return Math.max(1, KT.LAP_REF * 1.03 / t); })();   // real karts lap near LAP_REF, not at the anti-cheat floor
// wait for a kart.state that passes test(), on one socket
function kartWait(s, test, ms) { return new Promise(res => { const f = st => { if (test(st)) { s.off('kart.state', f); clearTimeout(t); res(st); } }; const t = setTimeout(() => { s.off('kart.state', f); res(null); }, ms); s.on('kart.state', f); }); }
// drive laps by sending checkpoints at a legal pace (with a little slack); cheat = send some too fast
async function kartDrive(b, sock, race, laps, opt) {
  opt = opt || {};
  const wait = race.t0 - race.now; if (wait > 0) await sleep(wait + 60);
  let r = await b.call('kart.cp', { cp: 0 }, sock); if (!r.ok) { bug('karts', 'first checkpoint after the green light refused', { r, mode: race.mode }); return null; }
  let cp = 0, sent = 0;
  for (let lap = 0; lap < laps; lap++) for (let i = 1; i <= KT.CP_N; i++) {
    const nx = i % KT.CP_N, min = KT.minSegMs(cp, nx) * KSC * (opt.floor ? 1 : KPACE);
    if (opt.quitAt && sent >= opt.quitAt) return 'quit';
    await sleep(Math.ceil(min) + rint(25, 120));
    r = await b.call('kart.cp', { cp: nx }, sock); sent++;
    if (!r.ok) { if (r.error === 'No race.') { bug('karts', 'kicked out of a running race (No race.) after a few checkpoints', { mode: race.mode, sent, cp: nx }); return 'gone'; } bug('karts', 'legal-pace checkpoint refused (' + (r.why || r.next) + ')', { cp: nx, r, mode: race.mode }); return null; }
    if (r.next !== (nx + 1) % KT.CP_N) bug('karts', 'checkpoint answer has the wrong next checkpoint', { nx, r });
    cp = nx;
  }
  return r;
}
A.karts = async b => {
  const hi = await b.call('kart.hello', {}); if (hi.error) return bug('karts', 'kart.hello refused: ' + hi.error);
  if (hi.race) await b.call('kart.leave', {});
  const v = Math.random();
  if (v < 0.25) {   // time trial: one clean lap must count as a lap
    const c = await b.call('kart.create', { mode: 'tt' }); if (c.error) return bug('karts', 'time trial refused: ' + c.error);
    const st0 = c.race; const r = await kartDrive(b, b.s, st0, 1); if (!r) return;
    if (r.lap !== 1) bug('karts', 'time trial lap did not count', { r });
    const h2 = await b.call('kart.hello', {}); if (h2.me && !(h2.me.best > 0)) bug('karts', 'time trial lap did not set a personal best', { me: h2.me });
    await b.call('kart.leave', {}); return;
  }
  if (v < 0.4) {   // cheats: wrong order, jump start, too fast (3 strikes = DNF)
    const c = await b.call('kart.create', { mode: 'race', laps: 1, bots: 2, level: 'easy' }); if (c.error) return bug('karts', 'race create refused: ' + c.error);
    const s = await b.call('kart.start', {}); if (s.error) return bug('karts', 'race start refused: ' + s.error);
    const j = await b.call('kart.cp', { cp: 0 }); if (j.ok && s.race.t0 - s.race.now > 400) bug('karts', 'jump start before the green light was accepted', { j });
    await sleep(Math.max(0, s.race.t0 - s.race.now) + 60); await b.call('kart.cp', { cp: 0 });
    const w = await b.call('kart.cp', { cp: 5 }); if (w.ok) bug('karts', 'skipping checkpoints was accepted (cp 0 -> 5)', { w });
    const dq = kartWait(b.s, x => x && x.members && x.members.some(m => m.pid === b.pid0 && m.dnf), 2500);
    let last; for (let k = 0; k < 4; k++) last = await b.call('kart.cp', { cp: 1 });
    const st = await dq;
    if (!st) bug('karts', 'three too-fast checkpoints did not DNF the kart', { last });
    await b.call('kart.leave', {}); return;
  }
  if (v < 0.7) {   // a bot race for the small house prize: bank moves only by the prize
    const level = pick(['easy', 'normal', 'hard']), before = await b.bank(), p0 = b.pushes; let rec = 0; const onLap = x => { if (x && x.pid === b.pid0 && x.rec) rec = KT.RACE.RECORD_BONUS; };   // paid once a day, so a second record adds nothing b.s.on('kart.lap', onLap);
    const c = await b.call('kart.create', { mode: 'race', laps: 1, bots: rint(0, 5), level, wager: 0 }); if (c.error) return bug('karts', 'race create refused: ' + c.error);
    const s = await b.call('kart.start', {}); if (s.error) return bug('karts', 'race start refused: ' + s.error);
    const done = kartWait(b.s, x => x && x.id === s.race.id && x.state === 'done', 200000);
    const leave = Math.random() < 0.15;
    const r = await kartDrive(b, b.s, s.race, 1, leave ? { quitAt: rint(2, 12) } : null);
    if (leave) { const l = await b.call('kart.leave', {}); if (!l.dnf) bug('karts', 'leaving mid-race did not mark a DNF', { l }); return; }
    if (!r) return;
    const st = await done; if (!st) return bug('karts', 'bot race never finished (no done state within 200 s)', { race: s.race.id, bots: s.race.bots });
    const me = (st.results || []).find(x => x.pid === b.pid0); if (!me) return bug('karts', 'finished race results are missing the player', { results: st.results });
    if (me.dnf) bug('karts', 'player who finished every lap is listed as DNF', { me, r });
    await sleep(300); const after = await b.bank(); b.s.off('kart.lap', onLap);
    if (b.pushes - p0 <= (me.prize ? 1 : 0) + 1 && after - before !== (me.prize || 0) + rec && after - before !== (me.prize || 0)) bug('economy', 'bot race: bank change is not the prize', { before, after, prize: me.prize, place: me.place, bots: st.botList.length });
    const L = KT.RACE.LEVELS[level]; if (me.prize && st.botList.length < KT.RACE.PRIZE_MIN_BOTS) bug('karts', 'prize paid with fewer than ' + KT.RACE.PRIZE_MIN_BOTS + ' bots', { me });
    if (me.prize && me.prize !== L.prize[me.place - 1]) bug('karts', 'wrong prize for the place', { me, level });
    await b.call('kart.leave', {}); return;
  }
  // a wager race against a second account: chips only move between the two players
  if (!b.kp) { try { b.kp = await new Bot(b.n + 1000, 'kartmate').open(); } catch (e) { return bug('karts', 'kart partner signup failed: ' + e.message); } }
  const p = b.kp; await p.call('kart.hello', {}); await p.call('kart.leave', {});
  const wager = pick([10, 100, 2500]); const b0 = await b.bank(), q0 = await p.bank(); let recs = 0; const onRec = x => { if (x && x.rec) recs += KT.RACE.RECORD_BONUS; }; b.s.on('kart.lap', onRec);
  const c = await b.call('kart.create', { mode: 'race', laps: 1, bots: 0, wager }); if (c.error) return bug('karts', 'wager race create refused: ' + c.error);
  const j = await p.call('kart.join', { id: c.race.id }); if (j.error) { await b.call('kart.leave', {}); return bug('karts', 'join of an open wager race refused: ' + j.error); }
  const s = await b.call('kart.start', {}); if (s.error) { await b.call('kart.leave', {}); await p.call('kart.leave', {}); if (/same device/.test(s.error)) return; return bug('karts', 'wager race start refused: ' + s.error); }
  const mid = await b.bank(); if (mid !== b0 - wager) bug('economy', 'wager race: stake not taken at the start', { b0, mid, wager });
  const quit = Math.random() < 0.3 ? pick(['host', 'mate']) : null;
  const done = kartWait(quit === 'host' ? p.s : b.s, x => x && x.id === s.race.id && x.state === 'done', 200000);   // whoever stays hears the result
  await Promise.all([kartDrive(b, b.s, s.race, 1, quit === 'host' ? { quitAt: 3 } : null), kartDrive(p, p.s, s.race, 1, quit === 'mate' ? { quitAt: 3 } : null)]);
  if (quit === 'host') await b.call('kart.leave', {}); if (quit === 'mate') await p.call('kart.leave', {});
  const st = await done; if (!st) return bug('karts', 'wager race never finished', { id: s.race.id, quit });
  await sleep(400); b.s.off('kart.lap', onRec); const b1 = await b.bank(), q1 = await p.bank();
  const made = b1 + q1 - b0 - q0; if (made < 0 || made > recs) bug('economy', 'wager race created or lost chips (two players, no bots)', { made, recs, wager, quit, b0, q0, b1, q1, results: st.results });
  const w = (st.results || []).find(x => x.won > 0); if (!w) bug('karts', 'wager race paid nobody although someone finished', { results: st.results, quit });
  else if (w.won !== wager * 2) bug('karts', 'winner got a pot that is not both stakes', { w, wager });
  await b.call('kart.leave', {}); await p.call('kart.leave', {});
};

/* ---------------- stock limit orders ---------------- */
A.orders = async b => {
  const w = await b.call('st.watch', { on: true }); if (!w.P) return; const sym = pick(Object.keys(w.P)), now = w.P[sym];
  const n = rint(1, 30), px = Math.max(0.05, Math.round(now * 0.9 * 100) / 100);
  const before = await b.bank(), p0 = b.pushes;
  const o = await b.call('st.order', { sym, n, px, type: 'buy' }); if (o.error) { if (!/below now|open orders/.test(o.error)) bug('markets', 'limit buy refused: ' + o.error, { sym, n, px, now }); return; }
  const esc = require('../../src/markets.js').buyCost(px, n);
  if (b.pushes === p0 && o.bank !== before - esc) bug('economy', 'limit buy escrow is off', { before, esc, got: o.bank });
  const id = o.orders[o.orders.length - 1].id;
  if (Math.random() < 0.5) {   // cancel, twice at once from two tabs: refund once
    const t2 = await b.second();
    const [c1, c2] = await Promise.all([b.call('st.cancel', { id }), b.call('st.cancel', { id }, t2)]); t2.close();
    const oks = [c1, c2].filter(x => x.ok).length; if (oks !== 1) bug('economy', 'one order cancelled ' + oks + ' times', { c1, c2 });
    await sleep(200); const after = await b.bank(); if (b.pushes === p0 && after !== before) bug('economy', 'cancelled order did not refund the escrow exactly', { before, after, esc });
  } else {   // let it fill (test price nudge), then sell what it bought
    const filled = new Promise(res => { const f = m => { b.s.off('st.filled', f); res(m); }; b.s.on('st.filled', f); setTimeout(() => { b.s.off('st.filled', f); res(null); }, 20000); });
    await b.call('test.px', { sym, px: Math.max(0.05, Math.round(px * 95) / 100) });   // well below: the next tick may move it back up a little
    const f = await filled; if (!f) { await b.call('st.cancel', { id }); return bug('markets', 'limit buy did not fill after the price dropped below it', { sym, px }); }
    const h = (f.me && (f.me.stocks || f.me.pos || f.me)) || {};
    const s = await b.call('st.trade', { sym, act: 'sell', n }); if (s.error) bug('markets', 'could not sell shares a limit order bought: ' + s.error, { sym, n, me: h });
  }
  await b.call('st.watch', { on: false });
};
A.shop = async b => {
  const me = await b.call('comp.me'); await b.call('comp.buy', { id: pick(['hat_top', 'cig', 'shades', 'crown', 'x']) });
  await b.call('comp.equip', { look: (me.player && me.player.stats && me.player.stats.look) || {} });
  await b.call('comp.style', { act: 'save', slot: rint(0, 2), name: 'Fit' }); await b.call('comp.style', { act: 'wear', slot: rint(0, 2) });
  await b.call('comp.gift', { i: rint(0, 30) });
};
A.social = async b => {
  const on = await b.call('comp.online', {}); const other = on.players && on.players.length ? pick(on.players) : null;
  if (other) { await b.call('comp.friend', { act: 'add', name: other.name }); await b.call('comp.profile', { id: other.id }); await b.call('social.profile', { id: other.id }); }
  await b.call('comp.friends', {}); await b.call('comp.leaders', {}); await b.call('social.recent', {}); await b.call('live.state', {});
  await b.call('comp.pass', {}); await b.call('comp.limit', {}); await b.call('felt.getnotice', {}); await b.call('g.megapot', {});
};
A.lobby = async b => {
  let x = rint(-30, 30), z = rint(-30, 30);
  for (let i = 0; i < 25; i++) { x += Math.random() * 2 - 1; z += Math.random() * 2 - 1; b.s.emit('lobby.pos', { x, y: 0, z, yaw: Math.random() * 6 }); await sleep(120); }
  await b.call('lobby.act', { kind: pick(['wave', 'say']), say: pick(['hi', 'gg', 'gl']) });
  b.s.emit('lobby.watch'); await sleep(300);
};
A.skill = async b => { for (const game of ['stacker', 'toss', 'hoops', 'moles', 'air', 'darts', 'axe', 'archery']) { await b.call('comp.darts', { score: rint(0, 300), game }); await sleep(150); } await b.call('comp.parkour', { act: 'top' }); await b.call('comp.parkour', { act: 'start' }); await sleep(8200); const r = await b.call('comp.parkour', { act: 'finish', ms: 8000 }); if (r.error && !/timed/.test(r.error)) bug('games', 'Sky Run finish refused: ' + r.error); };
A.beg = async b => { const l = await b.call('beg.list', {}); await b.call('beg.post', { message: 'need chips for a bigger bet please', goal: 500, tag: 'other' }); const cards = (l.cards || l.list || []); const c = cards.find(x => x && x.name !== b.name); if (c) { await b.call('beg.react', { cardId: c.id, emoji: pick(['❤️', '😂', '🔥']) }); await b.call('beg.tip', { cardId: c.id, amount: 10, actionId: 'a' + Math.random() }); } await b.call('beg.stats', {}); };
A.xmas = async b => { await b.call('xmas.grab', { id: rint(0, 30) }); };

// tables: poker / blackjack / In-Between played with server-run moves, with integrity checks on every update
async function table(b, game, opts) {
  opts = opts || {}; const pv = opts.pv || '', sng = pv === 'sng';
  let code = null, doc = null, rev = 0, lastChange = Date.now(); const seen = new Set();
  const q = await b.call('comp.quick', { game, pv, stakes: 0, buyin: game === 'poker' ? 1000 : 500 });
  if (q.error) { bug('tables', game + ' Play now refused: ' + q.error); return; }
  if (q.create) { const c = await b.call('comp.create', { game, pv, stakes: 0, buyin: game === 'poker' ? 1000 : 500, listed: true }); if (c.error) { bug('tables', game + ' create refused: ' + c.error); return; } code = c.code; } else code = q.code;
  const path0 = 'rooms/' + code; const onDoc = m => { if (m.path !== path0 || !m.data) return; if ((m.data.rev || 0) > rev) { rev = m.data.rev; doc = m.data; lastChange = Date.now(); check(doc); } };
  b.s.on('doc', onDoc); b.s.emit('sub', path0);
  const check = r => {
    const i = r.seats.findIndex(s => s && s.id === b.uid);
    for (const s of r.seats) if (s && (!(s.stack >= 0) || Math.round(s.stack) !== s.stack)) bug('tables', game + ': a seat has a bad stack ' + s.stack, { code, phase: r.phase });
    if (game === 'poker' && r.phase === 'hand') {
      const mine = i >= 0 ? (r.seats[i].cards || []) : [], cards = (r.community || []).concat(mine).filter(Boolean).map(c => c.r + c.s);
      if (new Set(cards).size !== cards.length) bug('tables', 'poker: the same card shows twice (board + my hand)', { code, board: r.community, mine });
      const others = r.seats.filter((s, k) => s && k !== i && s.cards && s.cards.some(Boolean) && !s.shown);
      if (others.length) bug('tables', 'poker: other players\' hidden cards are visible to me', { code });
      if (!(r.pot >= 0)) bug('tables', 'poker: bad pot ' + r.pot, { code });
      const hk = r.handNumber + '|' + r.bettingRound; if (!seen.has(hk)) { seen.add(hk); const want = { preflop: 0, flop: 3, turn: 4, river: 5 }[r.bettingRound]; if (want != null && (r.community || []).filter(Boolean).length !== want) bug('tables', 'poker: board has the wrong number of cards for ' + r.bettingRound, { code, board: r.community }); }
    }
    if (game === 'blackjack' && r.shoe && r.shoe.some(Boolean)) bug('tables', 'blackjack: shoe cards visible to players', { code });
  };
  const deadline = Date.now() + (opts.ms || rint(60e3, 180e3));
  let acted = 0, presAt = 0;
  const pres = () => b.call('set', { path: path0 + '/presence/' + b.uid, data: { at: Date.now(), id: b.uid, vis: true } });   // the page writes this every few seconds
  try {
    while (Date.now() < deadline && !stopping) {
      await sleep(rint(300, 900));
      if (Date.now() - presAt > 15000) { presAt = Date.now(); await pres(); }
      if (!doc) { const g = await b.call('get', path0); if (g.data) { doc = g.data; rev = doc.rev || 0; } continue; }
      const r = doc, i = r.seats.findIndex(s => s && s.id === b.uid);
      if (i < 0) { bug('tables', game + ': I was dropped from my seat without leaving', { code, phase: r.phase }); break; }
      if (Date.now() - lastChange > 90e3) { bug('tables', game + ': table stuck, no update for 90 s', { code, phase: r.phase, turn: r.turnSeat, ib: r.ib && r.ib.seat }); lastChange = Date.now(); }
      const mv = (name, a) => b.call('comp.move', { code, mv: name, a }).then(x => { if (x.error && !/Not your turn|Slow down|closed/.test(x.error)) bug('tables', game + ' move "' + name + (a && a.type ? ' ' + a.type : '') + '" refused: ' + x.error, { code, phase: r.phase, a }); acted++; return x; });
      if (Math.random() < .02) await mv('say', { text: pick(['nice hand', 'gl all', 'wow']) });
      if (game === 'poker') {
        if (sng && (r.sng.done || r.seats[i].out)) { await sleep(3000); break; }
        if (!sng && (r.phase === 'lobby') || r.phase === 'between' && Date.now() - (r.updatedAt || 0) > 8000) await mv('start');
        const L = FE.legal(r, i);
        if (L && r.turnId) {
          let type = 'fold', amount = 0; const x = Math.random();
          if (L.canCheck && x < .6) type = 'check'; else if (L.canCall && x < .7) type = 'call'; else if (L.canRaise && x < .85) { type = L.isBet ? 'bet' : 'raise'; amount = rint(L.minTo, Math.min(L.maxTo, L.minTo * 3)); } else if (L.canRaise && x < .88) type = 'allin'; else if (L.canCheck) type = 'check';
          await mv('poker', { tid: r.turnId, type, amount });
        }
        if (r.phase === 'between' && Math.random() < .2) await mv('show');
        if (!sng && r.seats[i].stack === 0 && r.phase !== 'hand') { const t = await b.call('comp.topup', { code, amount: 1000 }); if (t.error && !/between hands/.test(t.error)) bug('tables', 'poker top-up refused: ' + t.error, { code }); }
      } else if (game === 'blackjack') {
        if (r.phase === 'lobby' || r.phase === 'settled') await mv('start');
        else if (r.phase === 'betting' && !r.seats[i].ready) await mv('bjbet', { amount: pick([10, 20, 50]), ready: true });
        else if (r.phase === 'playing' && r.turn && r.turn.seat === i) { const h = r.seats[i].hands[r.turn.hand], v = h ? FE.bjValue(h.cards).total : 21, BL = FE.bjLegal(r, i) || {}; await mv('bj', { tid: r.turnId, type: BL.split && Math.random() < .3 ? 'split' : v < 12 ? 'hit' : v < 17 && Math.random() < .5 ? 'hit' : BL.double && Math.random() < .2 ? 'double' : 'stand' }); }
        if (r.seats[i].stack < 10 && (r.phase === 'settled' || r.phase === 'betting')) await b.call('comp.topup', { code, amount: 500 });
      } else {
        if (r.phase === 'lobby') await mv('start');
        const Lg = FE.ibLegal(r, i);
        if (Lg && r.turnId) await mv('ib', { tid: r.turnId, type: Lg.canBet && Math.random() < .6 ? 'bet' : 'pass', amount: Lg.min });
        if (r.seats[i].stack < 10 && r.phase !== 'turn') await b.call('comp.topup', { code, amount: 500 });
      }
    }
  } finally {
    // leaving sends the stack home: bank after = bank before + whatever was on the table
    const stackNow = doc ? ((doc.seats.find(s => s && s.id === b.uid) || {}).stack || 0) : 0;
    const before = await b.bank(); const p0 = b.pushes;
    await b.call('comp.move', { code, mv: 'leave' });
    let after = before; for (let k = 0; k < 40; k++) { await sleep(500); after = await b.bank(); const d = doc && doc.seats.find(s => s && s.id === b.uid); if (!d) break; }
    const d = doc && doc.seats.find(s => s && s.id === b.uid);
    if (d && !d.leaveAfter) bug('tables', game + ': still seated 20 s after Leave', { code, phase: doc.phase });
    if (!d && b.pushes === p0 && after < before) bug('economy', game + ': bank went down after leaving the table', { code, before, after, stackNow });
    b.s.off('doc', onDoc); b.s.emit('unsub', path0); await b.call('del', path0 + '/presence/' + b.uid);
    tally('table-' + game, 'runs'); counts['table-' + game].moves = (counts['table-' + game].moves || 0) + acted;
  }
}
A.poker = b => table(b, 'poker'); A.omaha = b => table(b, 'poker', { pv: 'omaha' }); A.sng = b => table(b, 'poker', { pv: 'sng', ms: 240e3 }); A.blackjack = b => table(b, 'blackjack'); A.inbetween = b => table(b, 'inbetween');

// chess: sit, play a bot (free) with random legal moves to the end
A.chess = async b => {
  const l = await b.call('chess.list', {}); if (!l.boards) return;
  const bd = l.boards.find(x => x.phase !== 'active' && (!x.seats.w || x.seats.w.bot || !x.seats.b || x.seats.b.bot)); if (!bd) return;
  const s = await b.call('chess.sit', { boardId: bd.id }); if (s.error) { if (!/already|taken|match is on/.test(s.error)) bug('chess', 'could not sit: ' + s.error); return; }
  let st = (await b.call('chess.get', { boardId: bd.id })).state;
  if (!st.seats.w || !st.seats.b || !(st.seats.w.bot || st.seats.b.bot)) { const r = await b.call('chess.bot', { boardId: bd.id, level: pick(['easy', 'club', 'sharp', 'master']) }); if (r.error) { if (!/already sitting/.test(r.error)) bug('chess', 'could not pick a bot opponent: ' + r.error); await b.call('chess.leave', { boardId: bd.id }); return; } }
  st = (await b.call('chess.get', { boardId: bd.id })).state;
  const rd = await b.call('chess.ready', { boardId: bd.id, ready: true, rev: st.setup.rev });
  if (rd.error) { await b.call('chess.leave', { boardId: bd.id }); return; }
  const t0 = Date.now(); let moves = 0;
  while (Date.now() - t0 < 240e3 && !stopping) {
    await sleep(300); st = (await b.call('chess.get', { boardId: bd.id })).state; if (!st) break;
    if (st.phase !== 'active') break;
    const me = st.seats.w && st.seats.w.pid === b.pid0 ? 'w' : st.seats.b && st.seats.b.pid === b.pid0 ? 'b' : null; if (!me) { bug('chess', 'I lost my seat during a game', { board: bd.id }); break; }
    const pos = CH.parseFEN(st.fen); if (pos.turn !== me) continue;
    const L = CH.legal(pos); if (!L.length) break;
    const m = pick(L); const sq = x => typeof x === 'number' ? CH.sqName(x) : x;
    const r = await b.call('chess.move', { boardId: bd.id, from: sq(m.from), to: sq(m.to), promo: m.promo || null, ply: st.moves.length, actionId: 'm' + Math.random() });
    if (r.error && !/moved on|not your turn/i.test(r.error)) { bug('chess', 'a legal move was refused: ' + r.error, { fen: st.fen, m }); break; } moves++;
    if (moves > 120) { await b.call('chess.resign', { boardId: bd.id, actionId: 'r' + Math.random() }); break; }
  }
  if (st && st.phase === 'active' && Date.now() - t0 >= 240e3) bug('chess', 'bot game did not finish in 4 minutes', { board: bd.id, moves });
  await sleep(500); await b.call('chess.leave', { boardId: bd.id });
};

// racer: the same request from two tabs at once must not pay twice
A.race2 = async b => {
  const s2 = await b.second(); const two = (ev, a) => Promise.all([b.call(ev, a), b.call(ev, a, s2)]);
  try {
    const kinds = ['hilo', 'vpoker', 'vault', 'stock', 'war', 'spec', 'buy', 'pulltab'];
    const k = pick(kinds); const p0 = b.pushes; const before = await b.bank(); let expect = null;
    if (k === 'hilo') {
      const st = await b.call('g.hilo', { act: 'start', bet: 100 }); if (st.error) return; let run = st.run;
      while (run && (run.card.r === 14 || run.card.r === 2)) run = (await b.call('g.hilo', { act: 'skip' })).run;
      const g = await b.call('g.hilo', { act: 'guess', dir: run.card.r <= 8 ? 'hi' : 'lo' }); if (!g.won) return;
      const [x, y] = await two('g.hilo', { act: 'cash' }); const paid = [x, y].filter(r => r.back > 0);
      if (paid.length > 1) bug('exploit', 'Hi-Lo cash-out pays twice when two tabs cash at the same moment', { first: x, second: y, before });
      expect = before - 100 + (paid.length ? paid[0].back : 0);
    } else if (k === 'vpoker') {
      const d = await b.call('g.vpoker', { act: 'deal', bet: 100 }); if (d.error || d.resumed) return;
      const [x, y] = await two('g.vpoker', { act: 'draw', hold: [1, 1, 1, 1, 1] }); const ok2 = [x, y].filter(r => !r.error);
      if (ok2.length > 1) bug('exploit', 'Video poker Draw settles twice from two tabs (double payout on a winning hand)', { x, y });
      expect = before - 100 + ok2.reduce((a, r) => a + r.back, 0) - (ok2.length > 1 ? ok2[1].back : 0);
    } else if (k === 'vault') {
      const v = await b.call('bank.move', { dir: 'in', amt: 1000 }); if (!v.ok) return;
      const [x, y] = await two('bank.move', { dir: 'out', amt: v.bal }); if (x.ok && y.ok) bug('exploit', 'Chip Bank: double withdraw from two tabs succeeds', { x, y });
    } else if (k === 'stock') {
      const bu = await b.call('st.trade', { sym: 'FELT', act: 'buy', n: 5 }); if (bu.error) return;
      const [x, y] = await two('st.trade', { sym: 'FELT', act: 'sell', n: 5 }); if (x.ok && y.ok) bug('exploit', 'Stocks: the same shares sell twice from two tabs', { x, y });
    } else if (k === 'war') {
      const [x, y] = await two('comp.war', { act: 'deal', bet: 10 }); // both may deal (per-tab hands) - just make sure the bank adds up
      const st = [x, y].filter(r => !r.error).reduce((a, r) => a + r.bet - r.back, 0); if (!x.error && !y.error && x.outcome !== 'tie' && y.outcome !== 'tie') expect = before - st;
    } else if (k === 'buy') {
      const [x, y] = await two('comp.buy', { id: 'shades' }); if (!x.error && !y.error) bug('exploit', 'Shop: the same item bought twice from two tabs', { x: !!x.player, y: !!y.player });
    } else if (k === 'pulltab') {
      const [x, y] = await two('comp.pulltab', { price: 10 }); const ok2 = [x, y].filter(r => !r.error); expect = before - ok2.reduce((a, r) => a + r.price - r.win, 0);
    } else if (k === 'spec') {
      const l = await b.call('chess.list', {}); const bd = (l.boards || []).find(x => x.spec && x.spec.open); if (!bd) return;
      const id = 'sp' + Math.random(); const [x, y] = await Promise.all([b.call('chess.specBet', { boardId: bd.id, side: 'w', amount: 10, actionId: id }), b.call('chess.specBet', { boardId: bd.id, side: 'w', amount: 10, actionId: id + 'x' }, s2)]);
      if (x.ok && y.ok) bug('exploit', 'Chess side bet placed twice on one match from two tabs', { x, y });
    }
    await sleep(400); const after = await b.bank();
    if (expect != null && b.pushes === p0 && after !== expect) bug('exploit', 'Two-tab race (' + k + '): bank ends at ' + (after - expect > 0 ? 'MORE' : 'less') + ' than it should', { k, before, expect, after });
  } finally { s2.close(); }
};

// fuzz: garbage arguments must never crash a handler, pay chips, or take chips without a game
const FUZZ_EV = ['comp.car', 'comp.car', 'comp.screen', 'comp.statue', 'comp.card', 'comp.rain', 'comp.auc', 'kart.create', 'kart.join', 'kart.set', 'kart.start', 'kart.cp', 'kart.leave', 'kart.spec', 'kart.invite', 'st.order', 'st.cancel', 'st.chart', 'comp.slot', 'comp.roulette', 'comp.craps', 'comp.war', 'comp.reddog', 'comp.tcp', 'comp.lir', 'comp.uth', 'comp.paigow', 'comp.pulltab', 'comp.buy', 'comp.gift', 'comp.style', 'comp.equip', 'comp.treasure', 'comp.darts', 'comp.parkour', 'comp.limit', 'comp.friend', 'comp.profile', 'comp.topup', 'comp.buyin', 'comp.move', 'comp.create', 'comp.quick', 'comp.spin', 'comp.pass', 'comp.bug',
  'g.baccarat', 'g.sicbo', 'g.vpoker', 'g.keno', 'g.hilo', 'g.plinko', 'g.six', 'g.scratch', 'g.buyspins', 'g.vslot', 'g.race.bet', 'g.crash.bet', 'g.crash.out',
  'bank.move', 'st.trade', 'sb.bet', 'chess.sit', 'chess.setup', 'chess.move', 'chess.specBet', 'chess.emote', 'beg.post', 'beg.tip', 'beg.react', 'beg.report', 'beg.delete', 'lobby.act', 'social.profile', 'social.block', 'xmas.grab', 'mod', 'xmas.call'];
const junk = () => pick([null, undefined, 0, -1, -1e12, 1e308, NaN, 'x', '', [], {}, { bet: -100 }, { bet: 1e15 }, { bet: '100' }, { bet: 0.5 }, { amt: -500, dir: 'out' }, { amt: -500, dir: 'in' }, { amount: -1000, side: 'w', boardId: 0 },
  { bets: { red: -100 } }, { bets: [{ k: 'red', amt: -50 }, { k: 'black', amt: 100 }] }, { bets: [{ k: 'n', n: 37, amt: 10 }] }, { bets: { player: -100, banker: 200 } }, { bets: { small: 1e9 } }, { bets: { '__proto__': 10 } },
  { act: 'cash' }, { act: 'draw', hold: 'xxxxx' }, { act: 'deal', bet: -10 }, { act: 'set', low: [9, 9] }, { picks: [0, 81, 81], bet: 10 }, { picks: Array(50).fill(1), bet: 10 }, { n: -5 }, { n: 1e9 }, { sym: 'FELT', act: 'sell', n: -10 }, { sym: 'FELT', act: 'buy', n: -10 },
  { sym: 'FELT', act: 'buy', n: 0.5 }, { g: 0, pick: 'home', amt: -50 }, { g: 99, pick: 'home', amt: 50 }, { h: 9, amt: 10 }, { h: -1, amt: 10 }, { amt: 10, auto: -5 }, { amt: 10, auto: 1e9 }, { id: '__proto__' }, { id: 'constructor' }, { i: -1 }, { i: 1e6 },
  { code: 'ZZZZ', mv: 'leave' }, { code: '../x', amount: 100 }, { cardId: 'x', amount: -100, actionId: 'z' }, { message: 'x'.repeat(5000) }, { kind: 'give', amt: -100, to: 'x' }, { score: 1e12, game: 'toss' }, { act: 'finish', ms: 1 },
  { look: { hat: 'crown', __proto__: { x: 1 } } }, { set: -5 }, { act: 'add', name: '<script>' }, { text: 'x'.repeat(10000) }, { game: 'poker', stakes: 99, buyin: -100 }, { game: 'poker', stakes: -3, buyin: 1e12 }, { free: true }]);
A.fuzz = async b => {
  for (let k = 0; k < 15; k++) {
    const ev = pick(FUZZ_EV), a = junk(); const p0 = b.pushes, before = await b.bank();
    const r = await b.call(ev, a); await sleep(120);
    const after = await b.bank();
    if (b.pushes === p0 && after > before && ev !== 'comp.spin' && ev !== 'comp.gift' && ev !== 'g.crash.out' && ev !== 'comp.treasure' && ev !== 'comp.darts' && ev !== 'comp.parkour' && ev !== 'g.hilo' && ev !== 'st.cancel' && ev !== 'kart.leave' && !(r && (r.win != null || r.back != null || r.prize != null))) bug('exploit', 'Garbage request to ' + ev + ' added chips', { ev, payload: a, r, before, after });
    if (r && r.error && b.pushes === p0 && after < before) bug('economy', ev + ' refused a request but still took chips', { ev, payload: a, r, before, after });
    const neg = a && typeof a === 'object' && ['bet', 'amt', 'amount', 'n', 'price'].some(k => typeof a[k] === 'number' && a[k] < 0);
    if (r && !r.error && neg && after > before && r.win == null && r.back == null && r.prize == null && !r.reels) bug('exploit', ev + ' accepted a negative amount and the bank went up', { ev, payload: a, r });
  }
};

/* ---------------- roles ---------------- */
const ROLES = {
  gambler: { spend: 2, slots: 4, roulette: 3, craps: 2, baccarat: 2, sicbo: 2, vpoker: 2, pusher: 2, claw: 2, bingo: 2, keno: 2, hilo: 2, plinko: 2, six: 2, scratch: 2, vslot: 3, war: 1, reddog: 1, tcp: 1, lir: 1, uth: 1, paigow: 1, pulltab: 2, spins: 1, crash: 2, race: 1, skill: 1, lobby: 1 },
  tables: { poker: 3, omaha: 2, sng: 2, blackjack: 3, inbetween: 2, lobby: 1, social: 1 },
  social: { spend: 3, lobby: 4, social: 3, shop: 3, beg: 2, skill: 2, xmas: 1, crash: 1, chess: 2 },
  markets: { bankvault: 3, stocks: 4, orders: 3, sports: 3, crash: 1, race: 1, slots: 1 },
  chess: { chess: 6, social: 1, lobby: 1 },
  racer: { race2: 6, hilo: 1, vpoker: 1 },
  fuzz: { fuzz: 6, social: 1 },
  kart: { karts: 6, orders: 1, lobby: 1 },
};
const MIX = ['tables', 'tables', 'tables', 'tables', 'tables', 'tables', 'gambler', 'gambler', 'gambler', 'gambler', 'gambler', 'social', 'social', 'markets', 'markets', 'chess', 'chess', 'racer', 'racer', 'fuzz', 'fuzz', 'gambler', 'tables', 'social', 'kart', 'kart', 'kart'];
function weighted(w) { const ks = Object.keys(w), tot = ks.reduce((a, k) => a + w[k], 0); let x = Math.random() * tot; for (const k of ks) { x -= w[k]; if (x < 0) return k; } return ks[0]; }

let stopping = false;
async function runBot(n) {
  const role = MIX[n % MIX.length]; let b;
  for (let tries = 0; ; tries++) { try { b = await new Bot(n, role).open(); break; } catch (e) { if (tries > 3) { bug('accounts', 'bot could not sign up: ' + e.message); return; } await sleep(2000); } }
  while (!stopping && Date.now() - T0 < MINUTES * 60e3) {
    const act = weighted(ROLES[role]); b.act = act; tally(act, 'runs');
    try { if ((await b.bank()) < 50000) await b.grant(); await A[act](b); }
    catch (e) { bug('fleet', 'bot crashed in ' + act + ': ' + e.message, { stack: String(e.stack).slice(0, 600) }); }
    if (!b.s.connected) { try { b.s.close(); b.s = await connect(); b.wire(b.s); await b.call('hello', { id: b.uid, name: b.name }); await b.call('comp.auth', { token: b.token }); } catch (e) { await sleep(3000); } }
    await sleep(rint(200, 1500));
  }
  b.closing = true; b.s.close();
}

// watcher: endpoints and event-loop health every 10 s
async function watch() {
  const s = await connect(); let worst = 0;
  while (!stopping) {
    const t = Date.now(); await new Promise(r => { const to = setTimeout(r, 10000); s.emit('rtt', 0, () => { clearTimeout(to); r(); }); }); const ms = Date.now() - t; worst = Math.max(worst, ms);
    if (ms > 1500) bug('perf', 'Server took over 1.5 s to answer a ping (event loop blocked)', { ms, at: Math.round((Date.now() - T0) / 1000) + 's' });
    for (const p of ['/healthz', '/stats', '/api/tables']) { try { const r = await fetch(URL0 + p); if (!r.ok) bug('server', p + ' returned ' + r.status); } catch (e) { bug('server', p + ' failed: ' + e.message); } }
    memWatch(); watch.worst = worst; await sleep(10000);
  }
  s.close();
}

function report(final) {
  const list = [...findings.values()].sort((a, b) => (a.area === 'exploit' ? -1 : 0) - (b.area === 'exploit' ? -1 : 0) || b.count - a.count);
  fs.writeFileSync(path.join(OUT, 'findings.json'), JSON.stringify({ at: new Date().toISOString(), minutes: (Date.now() - T0) / 60e3, bots: NBOTS, rssMB: [rss0 >> 10, rssPeak >> 10], pingWorstMs: watch.worst, counts, findings: list }, null, 1));
  const md = ['# FELT QA fleet ' + (final ? 'final' : 'running') + ' report', '', 'Bots: ' + NBOTS + ' · ran ' + ((Date.now() - T0) / 60e3).toFixed(1) + ' min · server memory ' + (rss0 >> 10) + ' → peak ' + (rssPeak >> 10) + ' MB · worst ping ' + (watch.worst || 0) + ' ms', '',
    '## Findings (' + list.length + ')', ''].concat(list.map(f => '- **[' + f.area + ']** ' + f.title + ' — seen ' + f.count + 'x' + (f.repro ? '\n  - repro: `' + JSON.stringify(f.repro).slice(0, 400) + '`' : ''))).concat(['', '## Coverage', '', '| activity | runs | calls | refused | avg ms | slow |', '|---|---|---|---|---|---|'])
    .concat(Object.keys(counts).sort().map(k => { const c = counts[k]; return '| ' + k + ' | ' + c.runs + ' | ' + c.calls + ' | ' + c.errs + ' | ' + (c.calls ? Math.round(c.ms / c.calls) : 0) + ' | ' + c.slow + ' |'; }));
  fs.writeFileSync(path.join(OUT, 'report.md'), md.join('\n'));
}

(async () => {
  await startServer(); console.log('server up at ' + URL0 + ', ' + NBOTS + ' bots for ' + MINUTES + ' min, out ' + OUT);
  watch().catch(e => bug('fleet', 'watcher died: ' + e.message));
  const rep = setInterval(() => { report(false); const n = Object.values(counts).reduce((a, c) => a + c.calls, 0); console.log('[' + ((Date.now() - T0) / 60e3).toFixed(1) + ' min] calls ' + n + ', findings ' + findings.size + ', rss ' + (rssPeak >> 10) + ' MB'); }, 60e3);
  const bots = []; for (let n = 0; n < NBOTS; n++) { bots.push(runBot(n)); await sleep(250); }
  await Promise.all(bots); stopping = true; clearInterval(rep);
  memWatch(); report(true);
  if (srv) { srv.kill('SIGTERM'); await sleep(3000); }
  console.log('done: ' + findings.size + ' findings, see ' + path.join(OUT, 'report.md')); process.exit(0);
})().catch(e => { console.error(e); report(true); if (srv) srv.kill(); process.exit(1); });
process.on('SIGINT', () => { stopping = true; report(true); if (srv) srv.kill('SIGTERM'); setTimeout(() => process.exit(0), 3000); });
