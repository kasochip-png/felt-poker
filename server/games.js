// FELT new casino games on the real bank (Lucky 10 pays +25% on wins; big wins announced casino-wide): baccarat, Sic Bo, video poker, keno, Hi-Lo, Plinko, money wheel,
// scratch-offs, crash, plus buying Grand Wheel spins. Rules and payout tables live in src/games.js (shared with the browser).
// Every result is drawn here with crypto randomness; the browser only animates what the server decided.
const crypto = require('crypto');
const G = require('../src/games.js');
const rnd = n => crypto.randomInt(n);
const BIG_WIN = 10000;            // net wins this big are announced to the whole casino ('felt.jackpot')
const SPIN_PRICE = 400;           // one Grand Wheel spin (the wheel averages 391.5 chips a spin)
const SPIN_PACKS = [[1, 400], [5, 1950], [20, 7600]];   // [spins, chips]

module.exports = function games({ io, store, addXP, meOf, PASS, jackpot, luckyAt, firstTick, gold }) {
  // Lucky 10 (the casino's lucky minutes each hour): winnings on these games pay 25% more while it's on
  const LUCKY_X = 1.25;
  const boost = game => (luckyAt && luckyAt(Date.now()).on ? LUCKY_X : 1);
  const xp = (pid, n) => addXP ? addXP(pid, n, true, 'game').catch(() => {}) : null;
  async function stat(pid, key, net, extra) {
    const p = await store.get(pid), st = (p && p.stats) || {}, gs = Object.assign({}, st.games || {});
    const g = Object.assign({ n: 0, best: 0 }, gs[key] || {}); g.n++; g.best = Math.max(g.best, net); gs[key] = g;
    await store.stat(pid, Object.assign({ games: gs }, extra || {})); if (gold) gold(pid, key, net);
  }
  // big wins go out to the whole casino the same way slot and roulette jackpots do ('felt.jackpot')
  const GAME_NAME = { baccarat: 'Baccarat', sicbo: 'Sic Bo', vpoker: 'Video Poker', keno: 'Keno', hilo: 'Hi-Lo', plinko: 'Plinko', six: 'Money Wheel', scratch: 'Scratch-Offs', crash: 'Blast Off', vslot: 'Video Slots', race: 'Horse Racing', pusher: 'Coin Falls', claw: 'The Claw', bingo: 'Bingo', show: 'The Big Spin', tour: 'Slot Tournament', duel: 'Darts Duel',
    mines: 'Mines', tower: 'Tower Climb', dice: 'Dice', dragontiger: 'Dragon Tiger', mstud: 'Mississippi Stud' };
  async function announce(socket, pid, game, net, text) {
    if (net < BIG_WIN) return;
    const p = await store.get(pid); if (!p) return;
    const j = { name: p.name, game, what: GAME_NAME[game] + (text ? ' · ' + text : ''), win: net };
    if (jackpot && socket) jackpot(socket, j); else io.emit('felt.jackpot', j);
  }
  // take the stake, run the game, pay back (with any luck boost on the winnings), record it
  async function play(socket, cb, game, stake, run) {
    const pid = socket.pid;
    if (!(stake > 0)) return cb && cb({ error: 'Place a bet first.' });
    const b0 = await store.add(pid, -stake); if (b0 == null) return cb && cb({ error: 'Not enough chips in your bank.' });
    let r; try { r = run(); } catch (e) { await store.add(pid, stake); throw e; }
    let back = r.back || 0; const bx = boost(game);
    if (bx > 1 && back > stake) back = stake + Math.floor((back - stake) * bx);
    const bank = back ? await store.add(pid, back) : b0;
    await stat(pid, game, back - stake); xp(pid, 3);
    announce(socket, pid, game, back - stake, r.text).catch(() => {});
    return cb && cb(Object.assign({}, r, { back, bet: stake, bank, boost: bx > 1 ? bx : 0 }));
  }
  const limiter = () => { const last = {}; return (k, ms) => { const t = Date.now(); if (t - (last[k] || 0) < ms) return false; last[k] = t; return true; }; };

  /* ---------------- crash: one shared round for the whole casino ---------------- */
  const CR = { id: 0, phase: 'bet', t0: Date.now(), point: 0, bets: new Map(), hist: [] };
  let watchers = 0;
  function crashPublic() {
    const t = Date.now(), list = [];
    for (const [pid, b] of CR.bets) list.push({ id: pid, name: b.name, amt: b.amt, out: b.out || 0, auto: b.auto || 0 });
    list.sort((a, b) => b.amt - a.amt);
    return { id: CR.id, phase: CR.phase, now: t, t0: CR.t0, betMs: G.CRASH.BET_MS, point: CR.phase === 'end' ? CR.point : 0, players: list.slice(0, 30), count: list.length, hist: CR.hist.slice(0, 12) };
  }
  const crashSend = () => io.to('g:crash').emit('g.crash', crashPublic());
  function crashNew() { CR.id++; CR.phase = 'bet'; CR.t0 = Date.now(); CR.point = CR.forceNext || G.crashPoint(rnd); CR.forceNext = 0; CR.bets = new Map(); crashSend(); }
  async function crashCash(pid, at) {
    const b = CR.bets.get(pid); if (!b || b.out) return null;
    b.out = at; const back = Math.floor(b.amt * at), bx = boost('crash'), pay = bx > 1 ? b.amt + Math.floor((back - b.amt) * bx) : back;
    b.paid = pay; const bank = await store.add(pid, pay);
    await stat(pid, 'crash', pay - b.amt); if (firstTick) firstTick(pid, 'cr'); xp(pid, 3); announce(b.socket, pid, 'crash', pay - b.amt, at.toFixed(2) + 'x').catch(() => {});
    io.to('p:' + pid).emit('g.crash.paid', { id: CR.id, at, back: pay, bank });
    return { at, back: pay, bank };
  }
  CR.point = G.crashPoint(rnd);
  // the owner's secret button (Kason, Dec 18): this round (if still taking bets) or the next one runs to exactly x
  function crashForce(x) { x = Math.max(1.01, Math.min(1000, +x || 11)); if (CR.phase === 'bet') { CR.point = x; return 'now'; } CR.forceNext = x; return 'next'; }
  // a deploy (SIGTERM): give back every crash bet still riding and every race ticket not yet paid
  (global.feltStop = global.feltStop || []).push(async () => {
    const jobs = [];
    if (CR.phase === 'bet' || CR.phase === 'run') { for (const [pid, b] of CR.bets) if (!b.out && b.amt > 0) { b.out = -1; jobs.push(store.add(pid, b.amt).catch(() => {})); } }
    if (RC.phase !== 'end') for (const [pid, b] of RC.bets) if (b.won == null) { const stake = Object.values(b.bets).reduce((a, x) => a + x, 0); b.won = stake; if (stake > 0) jobs.push(store.add(pid, stake).catch(() => {})); }
    await Promise.all(jobs); if (jobs.length) console.log('crash/race: refunded ' + jobs.length + ' open bets before shutdown');
    if (store.kvSet) await store.kvSet('megapot', { pot: MP.pot, last: MP.last }).catch(() => {});
  });
  setInterval(() => {
    const t = Date.now();
    if (CR.phase === 'bet') {
      if (t - CR.t0 < G.CRASH.BET_MS) return;
      if (!CR.bets.size && !watchers) { CR.t0 = t; return; }   // nobody around: hold the betting window open
      CR.phase = 'run'; CR.t0 = t; crashSend(); return;
    }
    if (CR.phase === 'run') {
      const ms = t - CR.t0, cur = G.crashAt(ms);
      for (const [pid, b] of CR.bets) if (!b.out && b.auto && b.auto <= CR.point && G.crashMs(b.auto) <= ms) crashCash(pid, b.auto).then(crashSend).catch(e => console.error('crash', e));
      if (ms >= G.crashMs(CR.point) || cur >= CR.point) {
        CR.phase = 'end'; CR.t0 = t; CR.hist.unshift(CR.point); if (CR.hist.length > 30) CR.hist.pop();
        for (const [pid, b] of CR.bets) if (!b.out) { stat(pid, 'crash', -b.amt).catch(() => {}); }
        crashSend();
      }
      return;
    }
    if (CR.phase === 'end' && t - CR.t0 > 3500) crashNew();
  }, 50).unref();


  /* ---------------- bingo: one shared draw for the whole casino (src/bingo6.js) ---------------- */
  // idle until someone buys a card, then 15 seconds to buy, one ball about every second, and a card is paid the moment it has a line
  const BG = { id: 1, phase: 'idle', t0: 0, balls: [], n: 0, cards: new Map(), busy: false };
  const bingoPublic = () => ({ id: BG.id, phase: BG.phase, balls: BG.phase === 'draw' || BG.phase === 'end' ? BG.balls.slice(0, BG.n) : [], left: BG.phase === 'buy' ? Math.max(0, G.BINGO.BUY_MS - (Date.now() - BG.t0)) : 0, players: BG.cards.size });
  const bingoSend = () => io.to('g:bingo').emit('g.bingo', bingoPublic());
  const bingoMine = pid => { const b = BG.cards.get(pid); return [0, 1, 2].map(i => (b && b.c[i]) || null); };
  async function bingoBall() {
    BG.n++; BG.t0 = Date.now(); const called = BG.balls.slice(0, BG.n); bingoSend(); let open = 0;
    for (const [pid, b] of BG.cards) for (const c of b.c) if (c && !c.at) {
      const line = G.bingoLine(c.n, called); if (!line) { open++; continue; }
      c.at = BG.n; c.line = line; let pay = Math.floor(c.bet * G.bingoPays(BG.n)); const bx = boost('bingo'); if (bx > 1 && pay > c.bet) pay = c.bet + Math.floor((pay - c.bet) * bx); c.pay = pay;
      const bank = await store.add(pid, pay); await stat(pid, 'bingo', pay - c.bet).catch(() => {}); xp(pid, 3); announce(b.socket, pid, 'bingo', pay - c.bet, BG.n + ' balls').catch(() => {});
      io.to('p:' + pid).emit('g.bingo.paid', { id: BG.id, cards: bingoMine(pid), bank, pay, at: BG.n, bet: c.bet });
      if (BG.cards.size > 1) io.to('g:bingo').emit('g.bingo.win', { name: b.name, at: BG.n, pay });
    }
    if (!open || BG.n >= G.BINGO.CALLS) { for (const [pid, b] of BG.cards) for (const c of b.c) if (c && !c.at) stat(pid, 'bingo', -c.bet).catch(() => {}); BG.phase = 'end'; BG.t0 = Date.now(); bingoSend(); }
  }
  setInterval(() => {
    const t = Date.now(); if (BG.busy || BG.phase === 'idle' || global.feltStopping) return;
    if (BG.phase === 'buy' && t - BG.t0 >= G.BINGO.BUY_MS) { BG.phase = 'draw'; BG.balls = G.bingoBalls(rnd); BG.n = 0; BG.t0 = t; bingoSend(); }
    else if (BG.phase === 'draw' && t - BG.t0 >= G.BINGO.BALL_MS) { BG.busy = true; bingoBall().catch(e => console.error('bingo', e)).then(() => { BG.busy = false; }); }
    else if (BG.phase === 'end' && t - BG.t0 >= G.BINGO.END_MS) { BG.id++; BG.phase = 'idle'; BG.balls = []; BG.n = 0; BG.cards = new Map(); bingoSend(); }
  }, 100).unref();
  (global.feltStop = global.feltStop || []).push(async () => { if (BG.phase !== 'buy' && BG.phase !== 'draw') return; const jobs = []; for (const [pid, b] of BG.cards) for (const c of b.c) if (c && !c.at) { c.at = -1; jobs.push(store.add(pid, c.bet).catch(() => {})); } await Promise.all(jobs); if (jobs.length) console.log('bingo: refunded ' + jobs.length + ' cards before shutdown'); });

  /* ---------------- slot tournaments: heats of six; real players take the seats, the regulars fill what is left (src/tour6.js) ---------------- */
  const HEAT = new Map(), TR = G.TOUR; let heatN = 1; const heatOf = pid => { for (const h of HEAT.values()) if (h.seats.some(s => s.pid === pid)) return h; return null; };
  const heatEnd = h => h.t0 + (h.phase === 'join' ? TR.JOIN_MS : h.phase === 'play' ? TR.PLAY_MS : TR.END_MS);
  const heatPub = (h, pid) => ({ id: h.id, phase: h.phase, left: Math.max(0, heatEnd(h) - Date.now()), seats: h.seats.map(s => ({ n: s.n, s: s.s, k: s.k, place: s.place || 0, me: !!pid && s.pid === pid })) });
  const heatSend = h => { for (const s of h.seats) if (s.pid) io.to('p:' + s.pid).emit('g.tour', heatPub(h, s.pid)); };
  const heatPull = s => { const r = G.tourSpin(rnd), pts = G.tourPts(r); s.k++; s.s += pts; s.best = Math.max(s.best, pts); return { r, pts }; };
  const seat = (n, pid, bet, socket) => ({ n, pid, bet, socket, s: 0, k: 0, best: 0, lot: rnd(1e9) });
  async function heatDone(h) {
    h.phase = 'end'; h.t0 = Date.now(); for (const s of h.seats) while (s.k < TR.SPINS) heatPull(s); h.seats.slice().sort((a, b) => b.s - a.s || b.best - a.best || b.lot - a.lot).forEach((s, i) => { s.place = i + 1; });
    for (const s of h.seats) if (s.pid) { let back = Math.floor(s.bet * (TR.PAY[s.place - 1] || 0)); const bx = boost('tour'); if (bx > 1 && back > s.bet) back = s.bet + Math.floor((back - s.bet) * bx); s.paid = true; const bank = back ? await store.add(s.pid, back) : (await store.get(s.pid) || {}).bank; await stat(s.pid, 'tour', back - s.bet).catch(() => {}); xp(s.pid, 6); if (s.place === 1) announce(s.socket, s.pid, 'tour', back - s.bet, 'won a slot tournament').catch(() => {}); io.to('p:' + s.pid).emit('g.tour.paid', { id: h.id, bank, back, bet: s.bet, place: s.place, score: s.s }); }
    heatSend(h);
  }
  setInterval(() => {
    if (global.feltStopping) return; const t = Date.now();
    for (const h of HEAT.values()) {
      if (h.busy) continue; const u = t - h.t0;
      if (h.phase === 'join' && u >= TR.JOIN_MS) { const free = TR.NAMES.filter(n => !h.seats.some(s => s.n === n)); while (h.seats.length < TR.SEATS) h.seats.splice(rnd(h.seats.length + 1), 0, seat(free.splice(rnd(free.length), 1)[0], null, 0)); for (const s of h.seats) if (!s.pid) { s.pace = TR.PLAY_MS * (0.5 + rnd(1000) / 1000 * 0.42) / TR.SPINS; s.next = 700 + rnd(1500); } h.phase = 'play'; h.t0 = t; heatSend(h); }
      else if (h.phase === 'play') { let moved = false; for (const s of h.seats) if (!s.pid && s.k < TR.SPINS && u >= s.next) { heatPull(s); s.next += s.pace * (0.6 + rnd(1000) / 1250); moved = true; } if (u >= TR.PLAY_MS || h.seats.every(s => s.k >= TR.SPINS)) { if (h.seats.some(s => s.pid && t - (s.last || 0) < 1400) && u < TR.PLAY_MS + 1500) { if (moved) heatSend(h); continue; } h.busy = true; heatDone(h).catch(e => console.error('tour', e)).then(() => { h.busy = false; }); } else if (moved) heatSend(h); }
      else if (h.phase === 'end' && u >= TR.END_MS) HEAT.delete(h.id);
    }
  }, 200).unref();
  (global.feltStop = global.feltStop || []).push(async () => { const jobs = []; for (const h of HEAT.values()) if (h.phase !== 'end') for (const s of h.seats) if (s.pid && !s.paid) { s.paid = true; jobs.push(store.add(s.pid, s.bet).catch(() => {})); } await Promise.all(jobs); if (jobs.length) console.log('slot tournament: refunded ' + jobs.length + ' entries before shutdown'); });

  /* ---------------- horse racing: one shared race for the whole casino (everyone sees the same race) ---------------- */
  const RC = { id: 1, phase: 'bet', t0: Date.now(), field: G.raceField(rnd), run: null, bets: new Map(), hist: [] };
  let rcWatch = 0;
  function racePublic() {
    const list = []; let pool = [0, 0, 0, 0, 0, 0];
    for (const [pid, b] of RC.bets) for (const h in b.bets) { list.push({ name: b.name, h: +h, amt: b.bets[h], won: b.won || 0 }); pool[h] += b.bets[h]; }
    list.sort((a, b) => b.amt - a.amt);
    const live = RC.phase !== 'bet';
    return { id: RC.id, phase: RC.phase, now: Date.now(), t0: RC.t0, betMs: G.RACE.BET_MS, endMs: G.RACE.END_MS,
      field: RC.field.map(h => ({ name: h.name, silk: h.silk, odds: h.odds })), plan: live ? RC.run.plan : null, ms: live ? RC.run.ms : 0,
      order: RC.phase === 'end' ? RC.run.order : null, players: list.slice(0, 30), count: RC.bets.size, pool, hist: RC.hist.slice(0, 10) };
  }
  let rcSent = 0;
  const raceSend = all => { rcSent = Date.now(); (all ? io : io.to('g:race')).emit('g.race', racePublic()); };
  async function raceSettleAll() {
    const order = RC.run.order, w = order[0];
    RC.hist.unshift({ id: RC.id, name: RC.field[w].name, silk: RC.field[w].silk, odds: RC.field[w].odds }); if (RC.hist.length > 20) RC.hist.pop();
    for (const [pid, b] of RC.bets) {
      const stake = Object.values(b.bets).reduce((a, x) => a + x, 0);
      let back = G.raceSettle(b.bets, RC.field, order); const bx = boost('race'); if (bx > 1 && back > stake) back = stake + Math.floor((back - stake) * bx);
      b.won = back; let bank = null; if (back) bank = await store.add(pid, back);
      await stat(pid, 'race', back - stake).catch(() => {}); xp(pid, 3);
      announce(b.socket, pid, 'race', back - stake, RC.field[w].name + ' at ' + RC.field[w].odds + 'x').catch(() => {});
      io.to('p:' + pid).emit('g.race.paid', { id: RC.id, back, stake, bank, boost: bx > 1 ? bx : 0 });
    }
  }
  setInterval(() => {
    const t = Date.now();
    if (RC.phase === 'bet') {
      if (t - RC.t0 < G.RACE.BET_MS) return;
      if (!RC.bets.size && !rcWatch) { RC.t0 = t; return; }   // nobody around: keep the betting window open
      RC.run = G.raceRun(RC.field, rnd); RC.phase = 'run'; RC.t0 = t + 1500; raceSend(true); return;   // 1.5 s "and they're off" lead-in
    }
    if (RC.phase === 'run') {
      if (t - RC.t0 < RC.run.ms + 800) return;
      RC.phase = 'settling'; raceSettleAll().catch(e => console.error('race', e)).then(() => { RC.phase = 'end'; RC.t0 = Date.now(); raceSend(true); });
      return;
    }
    if (RC.phase === 'end' && t - RC.t0 > G.RACE.END_MS) { RC.id++; RC.phase = 'bet'; RC.t0 = t; RC.field = G.raceField(rnd); RC.run = null; RC.bets = new Map(); raceSend(true); }
  }, 100).unref();

  /* ---------------- 5-reel slots and the casino-wide megapot ---------------- */
  const MP = { pot: G.VS.SEED, frac: 0, dirty: false, last: null };
  if (store.kvGet) store.kvGet('megapot').then(v => { if (v && v.pot >= G.VS.SEED) { MP.pot = v.pot; MP.last = v.last || null; } }).catch(() => {});
  let mpSent = 0;
  setInterval(() => {
    if (!MP.dirty) return; MP.dirty = false;
    if (store.kvSet) store.kvSet('megapot', { pot: MP.pot, last: MP.last }).catch(e => console.error('megapot save', e.message));
    if (Date.now() - mpSent > 2500) { mpSent = Date.now(); io.emit('g.megapot', { pot: MP.pot }); }
  }, 3000).unref();

  function attach(socket) {
    const fail = (cb, msg) => cb && cb({ error: msg });
    const wrap = fn => async (m, cb) => { try { if (!socket.pid) return fail(cb, 'signed_out'); await fn(m || {}, cb); } catch (e) { console.error('games', e); fail(cb, 'Server problem, try again.'); } };
    const ok = limiter();
    const busy = new Set();
    const once = fn => async (m, cb) => { const pid = socket.pid; if (busy.has(pid)) return fail(cb, 'One thing at a time.'); busy.add(pid); try { await fn(m, cb); } finally { busy.delete(pid); } };

    socket.on('g.baccarat', wrap(once(async (m, cb) => {
      if (!ok('bac', 1500)) return fail(cb, 'The cards are still out.');
      const bets = {}; let total = 0;
      for (const k of G.BAC.KINDS) { const a = G.clampBet((m.bets || {})[k], G.BAC.MIN, G.BAC.MAX); if (a < 0) return fail(cb, 'Bets start at ' + G.BAC.MIN + '.'); bets[k] = a; total += a; }
      if (bets.player && bets.banker) return fail(cb, 'Pick Player or Banker, not both.');
      await play(socket, cb, 'baccarat', total, () => { const d = G.bacDeal(rnd), s = G.bacSettle(bets, d); return Object.assign({ deal: d, lines: s.lines, back: s.back }, { text: d.win === 'tie' ? 'Tie ' + d.pt : d.win + ' ' + Math.max(d.pt, d.bt) }); });
    })));

    socket.on('g.sicbo', wrap(once(async (m, cb) => {
      if (!ok('sb', 1500)) return fail(cb, 'The dice are still shaking.');
      const bets = {}; let total = 0, n = 0;
      for (const k in (m.bets || {})) { if (++n > 60) return fail(cb, 'Too many bets.'); if (!G.sbValid(k)) return fail(cb, 'Unknown bet.'); const a = G.clampBet(m.bets[k], G.SICBO.MIN, G.SICBO.MAX); if (a < 0) return fail(cb, 'Bets start at ' + G.SICBO.MIN + '.'); if (a) { bets[k] = a; total += a; } }
      await play(socket, cb, 'sicbo', total, () => { const d = G.sbRoll(rnd), s = G.sbSettle(bets, d); return { dice: d, lines: s.lines, back: s.back, text: d.join(' · ') }; });
    })));

    // video poker keeps the hand on the player record between Deal and Draw, so a refresh never loses a bet
    socket.on('g.vpoker', wrap(once(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), st = (p && p.stats) || {}, cur = st.vp;
      if (m.act === 'peek') return cb && cb({ hand: cur ? cur.deck.slice(0, 5) : null, bet: cur ? cur.bet : 0, bank: p.bank });
      if (m.act === 'deal') {
        if (cur) return cb && cb({ hand: cur.deck.slice(0, 5), bet: cur.bet, bank: p.bank, resumed: true });
        const bet = G.clampBet(m.bet, G.VP.BETS[0], G.VP.BETS[G.VP.BETS.length - 1]); if (bet <= 0) return fail(cb, 'Bets go from ' + G.VP.BETS[0] + ' to ' + G.VP.BETS[G.VP.BETS.length - 1].toLocaleString('en-US') + '.');   // any whole amount: chips can make totals like 35
        const deck = G.vpDeck(rnd), bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        await store.stat(pid, { vp: { deck, bet } });
        const pre = G.vpPays(deck.slice(0, 5), bet);
        return cb && cb({ hand: deck.slice(0, 5), bet, bank, pre: pre.i });
      }
      if (m.act === 'draw') {
        if (!cur) return fail(cb, 'Deal first.');
        const hold = [0, 1, 2, 3, 4].map(i => !!(m.hold || [])[i]), h = G.vpDraw(cur.deck, hold), r = G.vpPays(h, cur.bet);
        await store.stat(pid, { vp: null });
        let back = r.back; const bx = boost('vpoker'); if (bx > 1 && back > cur.bet) back = cur.bet + Math.floor((back - cur.bet) * bx);
        const bank = back ? await store.add(pid, back) : (await store.get(pid)).bank;
        await stat(pid, 'vpoker', back - cur.bet); xp(pid, 3); announce(socket, pid, 'vpoker', back - cur.bet, r.name).catch(() => {});
        return cb && cb({ hand: h, win: r.i, name: r.name, back, bet: cur.bet, bank, boost: bx > 1 ? bx : 0 });
      }
      return fail(cb, 'Unknown.');
    })));

    socket.on('g.keno', wrap(once(async (m, cb) => {
      if (!ok('keno', 2500)) return fail(cb, 'The balls are still drawing.');
      const picks = (m.picks || []).map(Number); if (!G.kenoValid(picks)) return fail(cb, 'Pick 1 to 10 numbers.');
      const bet = G.clampBet(m.bet, G.KENO.MIN, G.KENO.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.KENO.MIN + '.');
      await play(socket, cb, 'keno', bet, () => { const balls = G.kenoDraw(rnd), r = G.kenoPays(picks, balls, bet); return { balls, hits: r.hits, mult: r.mult, back: r.back, text: r.hits + ' of ' + picks.length }; });
    })));

    // slot tournament: pay in, wait for the start, then fifteen spins as fast as you like
    socket.on('g.tour', wrap(once(async (m, cb) => {
      const pid = socket.pid, h = heatOf(pid);
      if (m.act === 'join') {
        if (h && h.phase !== 'end') return fail(cb, 'You are already in this one.'); if (h) for (const s of h.seats) if (s.pid === pid) s.pid = null;
        const bet = G.clampBet(m.bet, TR.MIN, TR.MAX); if (bet <= 0) return fail(cb, 'Entries start at ' + TR.MIN + '.'); const bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const p = await store.get(pid); let q = [...HEAT.values()].find(x => x.phase === 'join' && x.seats.length < TR.SEATS && TR.JOIN_MS - (Date.now() - x.t0) > 1500); if (!q) { q = { id: heatN++, phase: 'join', t0: Date.now(), seats: [] }; HEAT.set(q.id, q); } q.seats.push(seat(p.name, pid, bet, socket)); heatSend(q); return cb && cb({ bank, st: heatPub(q, pid) });
      }
      if (m.act === 'spin') {
        const s = h && h.seats.find(x => x.pid === pid), t = Date.now(); if (!s || h.phase !== 'play' || h.busy) return fail(cb, 'The heat is not running.'); if (s.k >= TR.SPINS) return fail(cb, 'That was your last spin.'); if (t - h.t0 > TR.PLAY_MS) return fail(cb, 'Time is up.'); if (t - (s.last || 0) < TR.GAP) return fail(cb, 'The reels are still turning.');
        s.last = t; s.socket = socket; const x = heatPull(s); return cb && cb({ r: x.r, pts: x.pts, s: s.s, k: s.k });
      }
      return cb && cb({ st: h ? heatPub(h, pid) : null });
    })));

    // Darts Duel: like the Big Spin, the match lives on the player record until the last dart. The client only says where you aimed.
    socket.on('g.duel', wrap(once(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), cur = ((p && p.stats) || {}).duel, D = G.DUEL;
      if (m.act === 'peek') return cb && cb({ run: cur || null, bank: p.bank });
      if (m.act === 'start') {
        if (cur) return cb && cb({ run: cur, bank: p.bank, resumed: true });
        const who = Number(m.who); if (!Number.isInteger(who) || !D.RIVALS[who]) return fail(cb, 'Pick a rival.');
        const bet = G.clampBet(m.bet, D.MIN, D.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + D.MIN + '.');
        const bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const run = { bet, who, me: [], op: [] }; await store.stat(pid, { duel: run }); return cb && cb({ run, bank });
      }
      if (m.act !== 'throw' || !cur) return fail(cb, 'Start a match first.');
      if (typeof m.x !== 'number' || typeof m.y !== 'number' || !isFinite(m.x) || !isFinite(m.y)) return fail(cb, 'Aim at the board.');
      const cl = v => Math.max(-1.4, Math.min(1.4, v)), rival = D.RIVALS[cur.who], hit = G.duelDart(cl(m.x), cl(m.y), D.SD, rnd), op = G.duelDart(0, -0.61, rival.sd, rnd), run = { bet: cur.bet, who: cur.who, me: cur.me.concat(hit), op: cur.op.concat(op) };
      if (run.me.length < D.DARTS) { await store.stat(pid, { duel: run }); return cb && cb({ run, hit, op, bank: p.bank }); }
      const a = G.duelSum(run.me), b = G.duelSum(run.op), won = a > b, tie = a === b; let back = won ? Math.floor(run.bet * rival.pay + 1e-6) : tie ? run.bet : 0; const bx = boost('duel'); if (bx > 1 && back > run.bet) back = run.bet + Math.floor((back - run.bet) * bx);
      await store.stat(pid, { duel: null }); const bank = back ? await store.add(pid, back) : (await store.get(pid)).bank; await stat(pid, 'duel', back - run.bet); xp(pid, 5); if (won) announce(socket, pid, 'duel', back - run.bet, 'beat ' + rival.n + ' at darts').catch(() => {});
      return cb && cb({ run, hit, op, end: { won, tie, back, a, b }, bank });
    })));

    // the Big Spin: your round lives on the player record until it is decided, so a dropped line or a restart never costs the stake
    socket.on('g.show', wrap(once(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), cur = ((p && p.stats) || {}).show;
      if (m.act === 'peek') return cb && cb({ run: cur || null, bank: p.bank });
      if (m.act === 'start') {
        if (cur) return cb && cb({ run: cur, bank: p.bank, resumed: true });
        const bet = G.clampBet(m.bet, G.SHOW.MIN, G.SHOW.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.SHOW.MIN + '.');
        const bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const n = G.SHOW.NAMES.slice(), a = n.splice(rnd(n.length), 1)[0], b = n[rnd(n.length)], me = rnd(3), rows = [0, 1, 2].map(i => ({ n: i === me ? p.name : i < me && i === 0 || (me === 0 && i === 1) ? a : b, v: [] }));
        for (let k = 0; k < me; k++) rows[k].v = G.showHouse(k, rows, rnd); const run = { bet, me, rows }; await store.stat(pid, { show: run }); return cb && cb({ run, bank });
      }
      if (!cur) return fail(cb, 'Start a round first.'); const rows = cur.rows.map(r => ({ n: r.n, v: r.v.slice() })), mine = rows[cur.me].v;
      if (m.act === 'spin') { if (mine.length > 1) return fail(cb, 'Two spins is the most.'); mine.push(G.showSpin(rnd)); }
      else if (m.act !== 'stay' || !mine.length) return fail(cb, 'Spin the wheel first.');
      const run = { bet: cur.bet, me: cur.me, rows }, tot = G.showTotal(mine);
      if (m.act === 'spin' && mine.length < 2 && tot !== 100) { await store.stat(pid, { show: run }); return cb && cb({ run, bank: p.bank }); }
      const k0 = run.me + 1; for (let k = k0; k < 3; k++) rows[k].v = G.showHouse(k, rows, rnd); const end = G.showOff(rows, rnd), won = end.win === run.me; let back = G.showPay(run.bet, won, tot); const bx = boost('show'); if (bx > 1 && back > run.bet) back = run.bet + Math.floor((back - run.bet) * bx);
      await store.stat(pid, { show: null }); const bank = back ? await store.add(pid, back) : (await store.get(pid)).bank; await stat(pid, 'show', back - run.bet); xp(pid, 3); announce(socket, pid, 'show', back - run.bet, won ? 'won the Big Spin' : 'spun 100').catch(() => {});
      return cb && cb({ run, end: Object.assign(end, { won, back, hundred: tot === 100 }), bank });
    })));

    // hi-lo: the run lives on the player record (stake, current card, multiplier) until you cash out or miss
    socket.on('g.hilo', wrap(once(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), st = (p && p.stats) || {}, cur = st.hilo;
      if (m.act === 'peek') return cb && cb({ run: cur || null, bank: p.bank });
      if (m.act === 'start') {
        if (cur) return cb && cb({ run: cur, bank: p.bank, resumed: true });
        const bet = G.clampBet(m.bet, G.HILO.MIN, G.HILO.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.HILO.MIN + '.');
        const bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const run = { bet, card: G.hiloCard(rnd), mult: 1, steps: 0, trail: [] }; await store.stat(pid, { hilo: run });
        return cb && cb({ run, bank });
      }
      if (!cur) return fail(cb, 'Start a run first.');
      if (m.act === 'guess') {
        const dir = m.dir === 'lo' ? 'lo' : 'hi', pr = G.hiloP(cur.card.r, dir);
        if (pr >= 1 || pr <= 0) return fail(cb, 'That guess can’t lose or can’t win. Pick the other one.');
        if (cur.steps >= G.HILO.MAXSTEPS) return fail(cb, 'Max streak reached. Cash out!');
        const next = G.hiloCard(rnd), won = G.hiloOk(cur.card, next, dir);
        if (!won) { await store.stat(pid, { hilo: null }); await stat(pid, 'hilo', -cur.bet); xp(pid, 2); return cb && cb({ next, won: false, run: null, lost: cur.bet, bank: (await store.get(pid)).bank }); }
        const run = { bet: cur.bet, card: next, mult: Math.floor(cur.mult * G.hiloMult(cur.card.r, dir) * 100) / 100, steps: cur.steps + 1, trail: cur.trail.concat([cur.card]).slice(-12) };
        await store.stat(pid, { hilo: run }); return cb && cb({ next, won: true, run, bank: p.bank });
      }
      if (m.act === 'skip') {   // swap the card for a fresh one (free, once per step) when it's an Ace or a 2
        if (cur.card.r !== 14 && cur.card.r !== 2) return fail(cb, 'You can only skip an Ace or a 2.');
        const run = Object.assign({}, cur, { card: G.hiloCard(rnd), trail: cur.trail.concat([cur.card]).slice(-12) }); await store.stat(pid, { hilo: run }); return cb && cb({ run, bank: p.bank });
      }
      if (m.act === 'cash') {
        if (!cur.steps) return fail(cb, 'Make at least one guess first.');
        await store.stat(pid, { hilo: null });
        let back = Math.floor(cur.bet * cur.mult); const bx = boost('hilo'); if (bx > 1 && back > cur.bet) back = cur.bet + Math.floor((back - cur.bet) * bx);
        const bank = await store.add(pid, back); await stat(pid, 'hilo', back - cur.bet); xp(pid, 3); if (firstTick) firstTick(pid, 'hl'); announce(socket, pid, 'hilo', back - cur.bet, cur.mult + 'x').catch(() => {});
        return cb && cb({ back, bank, mult: cur.mult, run: null });
      }
      return fail(cb, 'Unknown.');
    })));

    socket.on('g.plinko', wrap(async (m, cb) => {
      if (!ok('pl', 220)) return fail(cb, 'One chip at a time.');
      const rows = G.PLINKO.ROWS.includes(+m.rows) ? +m.rows : 12, risk = G.PLINKO.RISK.includes(m.risk) ? m.risk : 'medium';
      const bet = G.clampBet(m.bet, G.PLINKO.MIN, G.PLINKO.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.PLINKO.MIN + '.');
      await play(socket, cb, 'plinko', bet, () => { const d = G.plinkoDrop(rows, rnd), x = G.PLINKO.M[rows][risk][d.slot]; return { path: d.path, slot: d.slot, mult: x, rows, risk, back: Math.floor(bet * x), text: x + 'x' }; });
    }));

    // bingo cards: chips on a stand buy that card for the next draw; before the first ball you can hand it back
    socket.on('g.bingo.watch', (m, cb) => { if (m && m.on) socket.join('g:bingo'); else socket.leave('g:bingo'); cb && cb({ st: bingoPublic(), cards: bingoMine(socket.pid) }); });
    socket.on('g.bingo.buy', wrap(once(async (m, cb) => {
      if (BG.phase !== 'idle' && BG.phase !== 'buy') return fail(cb, 'This game has started. Buy in when it ends.');
      const pid = socket.pid, i = Math.floor(+m.i); if (!(i >= 0 && i < 3)) return fail(cb, 'Pick a card.'); const b = BG.cards.get(pid), c = b && b.c[i];
      if (m.back) { if (!c) return fail(cb, 'No card there.'); b.c[i] = null; const bank = await store.add(pid, c.bet); return cb && cb({ bank, cards: bingoMine(pid), st: bingoPublic() }); }
      const amt = G.clampBet(m.amt, G.BINGO.MIN, G.BINGO.MAX); if (amt <= 0) return fail(cb, 'Cards start at ' + G.BINGO.MIN + '.'); if (c && c.bet + amt > G.BINGO.MAX) return fail(cb, 'The most on one card is ' + G.BINGO.MAX.toLocaleString('en-US') + '.');
      const id = BG.id, bank = await store.add(pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      if (BG.id !== id || (BG.phase !== 'idle' && BG.phase !== 'buy')) { await store.add(pid, amt); return fail(cb, 'This game has started. Buy in when it ends.'); }   // the draw began while the chips were moving
      const p = await store.get(pid), B = BG.cards.get(pid) || { name: p.name, c: [null, null, null] }; B.socket = socket; const now = B.c[i]; if (now) now.bet += amt; else B.c[i] = { n: G.bingoCard(rnd), bet: amt, at: 0, pay: 0 }; BG.cards.set(pid, B);
      if (BG.phase === 'idle') { BG.phase = 'buy'; BG.t0 = Date.now(); } bingoSend(); cb && cb({ bank, cards: bingoMine(pid), st: bingoPublic() });
    })));

    // The Claw (src/claw6.js)
    socket.on('g.claw', wrap(async (m, cb) => {
      if (!ok('cw', 2500)) return fail(cb, 'The claw is still moving.');
      const k = Math.floor(+m.kind), toy = G.CLAW.TOYS[k]; if (!toy) return fail(cb, 'Pick a toy.');
      const bet = G.clampBet(m.bet, G.CLAW.MIN, G.CLAW.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.CLAW.MIN + '.');
      await play(socket, cb, 'claw', bet, () => { const d = G.clawGrab(k, rnd); return { win: d.win, kind: k, mult: d.mult, back: bet * d.mult, text: 'a ' + toy[0].toLowerCase() }; });
    }));
    // Coin Falls, the coin pusher (src/pusher6.js)
    socket.on('g.pusher', wrap(async (m, cb) => {
      if (!ok('pu', 450)) return fail(cb, 'One coin at a time.');
      const bet = G.clampBet(m.bet, G.PUSHER.MIN, G.PUSHER.MAX); if (bet <= 0) return fail(cb, 'Coins start at ' + G.PUSHER.MIN + '.');
      await play(socket, cb, 'pusher', bet, () => { const d = G.pusherDrop(rnd); return { n: d.n, bar: d.bar, mult: d.mult, back: bet * d.mult, text: d.bar ? 'the gold bar' : d.n + ' coins' }; });
    }));

    socket.on('g.six', wrap(once(async (m, cb) => {
      if (!ok('six', 3000)) return fail(cb, 'The wheel is still turning.');
      const bets = {}; let total = 0;
      for (const k of G.SIX.SYMS) { const a = G.clampBet((m.bets || {})[k], G.SIX.MIN, G.SIX.MAX); if (a < 0) return fail(cb, 'Bets start at ' + G.SIX.MIN + '.'); if (a) { bets[k] = a; total += a; } }
      await play(socket, cb, 'six', total, () => { const stop = G.sixSpin(rnd), sym = G.SIX.STOPS[stop], a = bets[sym] || 0; return { stop, sym, back: a ? a * (G.SIX.PAY[sym] + 1) : 0, text: sym === 'felt' || sym === 'star' ? 'the ' + sym.toUpperCase() + ' (40 to 1)' : sym + ' to 1' }; });
    })));

    socket.on('g.scratch', wrap(async (m, cb) => {
      if (!ok('sc', 600)) return fail(cb, 'Finish this ticket first.');
      const t = G.SCRATCH.BY[m.id]; if (!t) return fail(cb, 'Pick a ticket.');
      await play(socket, cb, 'scratch', t.price, () => { const r = G.scratchBuy(t, rnd); return { cells: r.cells, prize: r.prize, back: r.prize, id: t.id, text: t.name }; });
    }));

    // buy Grand Wheel spins at about what they pay on average (they're used with the wheel's own "free spin" button)
    socket.on('g.buyspins', wrap(once(async (m, cb) => {
      const pack = SPIN_PACKS.find(x => x[0] === (m.n | 0)); if (!pack) return fail(cb, 'Pick a pack.');
      const bank = await store.add(socket.pid, -pack[1]); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { freeSpins: (st.freeSpins || 0) + pack[0], boughtSpins: (st.boughtSpins || 0) + pack[0] });
      cb && cb(Object.assign({ spins: (st.freeSpins || 0) + pack[0], bank }, meOf ? await meOf(socket.pid) : {}));
    })));


    /* ---------------- batch 4: Mines, Tower Climb, Dice, Dragon Tiger, Mississippi Stud ---------------- */
    // pay out a finished run: clear the saved run first (so a retry can never pay twice), then pay with any luck boost
    async function payRun(pid, game, key, stake, back, text) {
      await store.stat(pid, { [key]: null });
      const bx = boost(game); if (bx > 1 && back > stake) back = stake + Math.floor((back - stake) * bx);
      const bank = back ? await store.add(pid, back) : (await store.get(pid)).bank;
      await stat(pid, game, back - stake); xp(pid, 3); announce(socket, pid, game, back - stake, text).catch(() => {});
      return { back, bank, boost: bx > 1 ? bx : 0 };
    }
    async function lostRun(pid, game, key, stake) { await store.stat(pid, { [key]: null }); await stat(pid, game, -stake); xp(pid, 2); return (await store.get(pid)).bank; }

    // Mines: the board is laid when you start and lives on the player record (never sent until the run ends)
    const minesPub = r => r && { bet: r.bet, mines: r.m, picked: r.picked, mult: G.minesMult(r.m, r.picked.length), next: r.picked.length < G.MINES.N - r.m ? G.minesMult(r.m, r.picked.length + 1) : 0 };
    socket.on('g.mines', wrap(once(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), cur = ((p && p.stats) || {}).mines;
      if (m.act === 'peek') return cb && cb({ run: minesPub(cur) || null, bank: p.bank });
      if (m.act === 'start') {
        if (cur) return cb && cb({ run: minesPub(cur), bank: p.bank, resumed: true });
        const n = Math.floor(+m.mines); if (!(n >= 1 && n <= G.MINES.N - 1)) return fail(cb, 'Pick 1 to ' + (G.MINES.N - 1) + ' mines.');
        const bet = G.clampBet(m.bet, G.MINES.MIN, G.MINES.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.MINES.MIN + '.');
        const run = { bet, m: n, lay: G.minesLay(n, rnd), picked: [] };
        const bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        await store.stat(pid, { mines: run });
        return cb && cb({ run: minesPub(run), bank });
      }
      if (!cur) return fail(cb, 'Start a game first.');
      if (m.act === 'pick') {
        const t = Math.floor(+m.tile); if (!(t >= 0 && t < G.MINES.N)) return fail(cb, 'Pick a tile.');
        if (cur.picked.includes(t)) return fail(cb, 'You already turned that one.');
        if (cur.lay.includes(t)) { const bank = await lostRun(pid, 'mines', 'mines', cur.bet); return cb && cb({ tile: t, boom: true, lay: cur.lay, picked: cur.picked, lost: cur.bet, run: null, bank }); }
        const run = Object.assign({}, cur, { picked: cur.picked.concat([t]) });
        if (run.picked.length >= G.MINES.N - run.m) {   // every safe tile found: cash out for them
          const mult = G.minesMult(run.m, run.picked.length), r = await payRun(pid, 'mines', 'mines', run.bet, Math.floor(run.bet * mult), mult + 'x');
          return cb && cb(Object.assign({ tile: t, boom: false, cleared: true, mult, lay: run.lay, picked: run.picked, run: null }, r));
        }
        await store.stat(pid, { mines: run }); return cb && cb({ tile: t, boom: false, run: minesPub(run), bank: p.bank });
      }
      if (m.act === 'cash') {
        if (!cur.picked.length) return fail(cb, 'Turn at least one tile first.');
        const mult = G.minesMult(cur.m, cur.picked.length), r = await payRun(pid, 'mines', 'mines', cur.bet, Math.floor(cur.bet * mult), mult + 'x');
        return cb && cb(Object.assign({ mult, lay: cur.lay, picked: cur.picked, run: null }, r));
      }
      return fail(cb, 'Unknown.');
    })));

    // Tower Climb: every floor's traps are set when you start; pick a door per floor, cash out any time after floor 1
    const towerPub = r => r && { bet: r.bet, lv: r.lv, floor: r.floor, doors: G.TOWER.LV[r.lv][0], path: r.path, mult: G.towerMult(r.lv, r.floor), next: r.floor < G.TOWER.FLOORS ? G.towerMult(r.lv, r.floor + 1) : 0 };
    socket.on('g.tower', wrap(once(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), cur = ((p && p.stats) || {}).tower;
      if (m.act === 'peek') return cb && cb({ run: towerPub(cur) || null, bank: p.bank });
      if (m.act === 'start') {
        if (cur) return cb && cb({ run: towerPub(cur), bank: p.bank, resumed: true });
        const lv = Object.prototype.hasOwnProperty.call(G.TOWER.LV, m.lv) ? m.lv : null; if (!lv) return fail(cb, 'Pick a difficulty.');
        const bet = G.clampBet(m.bet, G.TOWER.MIN, G.TOWER.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.TOWER.MIN + '.');
        const run = { bet, lv, lay: G.towerLay(lv, rnd), floor: 0, path: [] };
        const bank = await store.add(pid, -bet); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        await store.stat(pid, { tower: run });
        return cb && cb({ run: towerPub(run), bank });
      }
      if (!cur) return fail(cb, 'Start a climb first.');
      if (m.act === 'pick') {
        const d = Math.floor(+m.door); if (!(d >= 0 && d < G.TOWER.LV[cur.lv][0])) return fail(cb, 'Pick a door.');
        const traps = cur.lay[cur.floor];
        if (traps.includes(d)) { const bank = await lostRun(pid, 'tower', 'tower', cur.bet); return cb && cb({ door: d, trap: true, traps, lay: cur.lay, path: cur.path, lost: cur.bet, run: null, bank }); }
        const run = Object.assign({}, cur, { floor: cur.floor + 1, path: cur.path.concat([d]) });
        if (run.floor >= G.TOWER.FLOORS) {   // reached the top: paid automatically
          const mult = G.towerMult(run.lv, run.floor), r = await payRun(pid, 'tower', 'tower', run.bet, Math.floor(run.bet * mult), 'the top, ' + mult + 'x');
          return cb && cb(Object.assign({ door: d, trap: false, top: true, mult, lay: run.lay, path: run.path, run: null }, r));
        }
        await store.stat(pid, { tower: run }); return cb && cb({ door: d, trap: false, traps, run: towerPub(run), bank: p.bank });
      }
      if (m.act === 'cash') {
        if (!cur.floor) return fail(cb, 'Climb at least one floor first.');
        const mult = G.towerMult(cur.lv, cur.floor), r = await payRun(pid, 'tower', 'tower', cur.bet, Math.floor(cur.bet * mult), 'floor ' + cur.floor + ', ' + mult + 'x');
        return cb && cb(Object.assign({ mult, lay: cur.lay, path: cur.path, run: null }, r));
      }
      return fail(cb, 'Unknown.');
    })));

    // Dice: one roll from 0.00 to 99.99, over or under your target
    socket.on('g.dice', wrap(async (m, cb) => {
      if (!ok('dice', 250)) return fail(cb, 'The dice are still rolling.');
      const over = !!m.over, t = Math.round(+m.target * 100) / 100;
      if (!isFinite(t) || !G.diceOk(t, over)) return fail(cb, 'Pick a target with a 2% to 98% chance.');
      const bet = G.clampBet(m.bet, G.DICE.MIN, G.DICE.MAX); if (bet <= 0) return fail(cb, 'Bets start at ' + G.DICE.MIN + '.');
      const mult = G.diceMult(t, over), tH = Math.round(t * 100);
      await play(socket, cb, 'dice', bet, () => { const rH = rnd(10000), win = over ? rH > tH : rH < tH; return { roll: rH / 100, target: t, over, win, mult, back: win ? Math.floor(bet * mult) : 0, text: (over ? 'over ' : 'under ') + t.toFixed(2) + ' at ' + mult + 'x' }; });
    }));

    // Dragon Tiger: one card each, high card wins
    socket.on('g.dragontiger', wrap(once(async (m, cb) => {
      if (!ok('dt', 1500)) return fail(cb, 'The cards are still out.');
      const bets = {}; let total = 0;
      for (const k of ['dragon', 'tiger', 'tie', 'suited']) { const a = G.clampBet((m.bets || {})[k], G.DT.MIN, G.DT.MAX); if (a < 0) return fail(cb, 'Bets start at ' + G.DT.MIN + '.'); if (a) { bets[k] = a; total += a; } }
      if (bets.dragon && bets.tiger) return fail(cb, 'Pick Dragon or Tiger, not both.');
      await play(socket, cb, 'dragontiger', total, () => { const d = G.dtDeal(rnd), s = G.dtSettle(bets, d); return { deal: d, win: s.win, back: s.back, text: s.win === 'tie' ? 'a tie' : s.win }; });
    })));

    // Mississippi Stud: all five cards are dealt at the start and saved; the shared ones are shown one by one
    const msPub = r => r && { ante: r.ante, raises: r.raises, hand: r.cards.slice(0, 2), shown: r.cards.slice(2, 2 + r.raises.length), wager: r.ante + r.raises.reduce((a, x) => a + x, 0) };
    socket.on('g.mstud', wrap(once(async (m, cb) => {
      const pid = socket.pid, p = await store.get(pid), cur = ((p && p.stats) || {}).mstud;
      if (m.act === 'peek') return cb && cb({ run: msPub(cur) || null, bank: p.bank });
      if (m.act === 'deal') {
        if (cur) return cb && cb({ run: msPub(cur), bank: p.bank, resumed: true });
        const ante = G.clampBet(m.ante, G.MS.MIN, G.MS.MAX); if (ante <= 0) return fail(cb, 'The ante starts at ' + G.MS.MIN + '.');
        const run = { ante, cards: G.msDeal(rnd), raises: [] };
        const bank = await store.add(pid, -ante); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        await store.stat(pid, { mstud: run });
        return cb && cb({ run: msPub(run), bank });
      }
      if (!cur) return fail(cb, 'Deal first.');
      const wager = cur.ante + cur.raises.reduce((a, x) => a + x, 0);
      if (m.act === 'fold') { const bank = await lostRun(pid, 'mstud', 'mstud', wager); return cb && cb({ folded: true, cards: cur.cards, lost: wager, run: null, bank }); }
      if (m.act === 'raise') {
        const x = Math.floor(+m.x); if (!(x >= 1 && x <= 3)) return fail(cb, 'Bet 1x, 2x or 3x the ante.');
        const amt = cur.ante * x, bank = await store.add(pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank. You can fold.');
        const run = Object.assign({}, cur, { raises: cur.raises.concat([amt]) });
        if (run.raises.length < 3) { await store.stat(pid, { mstud: run }); return cb && cb({ run: msPub(run), bank }); }
        const s = G.msSettle(run.ante, run.raises, run.cards), r = await payRun(pid, 'mstud', 'mstud', s.wager, s.back, s.name);
        return cb && cb(Object.assign({ cards: run.cards, rank: s.rank, name: s.name, wager: s.wager, run: null }, r));
      }
      return fail(cb, 'Unknown.');
    })));

    socket.on('g.megapot', (m, cb) => { cb && cb({ pot: MP.pot, last: MP.last }); });
    socket.on('g.vslot', wrap(async (m, cb) => {
      if (!ok('vs', 900)) return fail(cb, 'The reels are still spinning.');
      const bet = +m.bet; if (!Number.isInteger(bet) || bet < 20 || bet > 50000) return fail(cb, 'Bet 20 to 50,000.');
      const pid = socket.pid, b0 = await store.add(pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      MP.frac += bet * G.VS.CUT; const inc = Math.floor(MP.frac); MP.frac -= inc; MP.pot += inc; MP.dirty = true;
      const r = G.vsPlay(bet, rnd);
      let back = r.back; const bx = boost('vslot'); if (bx > 1 && back > bet) back = bet + Math.floor((back - bet) * bx);
      let mega = 0;
      if (r.mega) { mega = Math.floor(MP.pot * G.vsMegaShare(bet)); MP.pot = Math.max(G.VS.SEED, MP.pot - mega); MP.dirty = true; }
      const p = await store.get(pid);
      if (mega) { MP.last = { name: p ? p.name : 'Player', win: mega, at: Date.now() }; io.emit('g.megapot', { pot: MP.pot, hit: MP.last }); mpSent = Date.now();
        const j = { name: MP.last.name, game: 'megapot', what: 'the MEGAPOT', win: mega }; if (jackpot) jackpot(socket, j); }
      const bank = back + mega ? await store.add(pid, back + mega) : b0;
      await stat(pid, 'vslot', back + mega - bet); xp(pid, 3);
      if (!mega) announce(socket, pid, 'vslot', back - bet, r.spins.length > 1 ? (r.spins.length - 1) + ' free spins' : '').catch(() => {});
      cb && cb({ spins: r.spins, back, mega, bet, bank, pot: MP.pot, boost: bx > 1 ? bx : 0 });
    }));

    socket.on('g.race.watch', (m, cb) => { const on = !!(m && m.on); if (on && !socket._rcw) { socket._rcw = true; rcWatch++; socket.join('g:race'); } if (!on && socket._rcw) { socket._rcw = false; rcWatch--; socket.leave('g:race'); } cb && cb(racePublic()); });
    socket.on('disconnect', () => { if (socket._rcw) { socket._rcw = false; rcWatch--; } });
    socket.on('g.race.bet', wrap(once(async (m, cb) => {
      if (RC.phase !== 'bet' || Date.now() - RC.t0 > G.RACE.BET_MS - 300) return fail(cb, 'Betting is closed. Next race soon.');
      const h = Math.floor(+m.h); if (!(h >= 0 && h < G.RACE.N)) return fail(cb, 'Pick a horse.');
      const amt = G.clampBet(m.amt, G.RACE.MIN, G.RACE.MAX); if (amt <= 0) return fail(cb, 'Bets start at ' + G.RACE.MIN + '.');
      const id = RC.id, bank = await store.add(socket.pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      if (RC.phase !== 'bet' || RC.id !== id) { await store.add(socket.pid, amt); return fail(cb, 'Too late, they’re off.'); }
      let b = RC.bets.get(socket.pid); if (!b) { const p = await store.get(socket.pid); b = { name: p ? p.name : 'Player', bets: {}, socket }; RC.bets.set(socket.pid, b); }
      b.bets[h] = (b.bets[h] || 0) + amt; b.socket = socket;
      if (Date.now() - rcSent > 400) raceSend(); cb && cb({ ok: true, bank, id: RC.id, mine: b.bets });
    })));
    socket.on('g.race.state', (m, cb) => { const b = RC.bets.get(socket.pid); cb && cb(Object.assign(racePublic(), { mine: b ? b.bets : null })); });
    socket.on('g.crash.watch', (m, cb) => { const on = !!(m && m.on); if (on && !socket._crw) { socket._crw = true; watchers++; socket.join('g:crash'); } if (!on && socket._crw) { socket._crw = false; watchers--; socket.leave('g:crash'); } cb && cb(crashPublic()); });
    socket.on('disconnect', () => { if (socket._crw) { socket._crw = false; watchers--; } });
    socket.on('g.crash.bet', wrap(once(async (m, cb) => {
      if (CR.phase !== 'bet') return fail(cb, 'Wait for the next round.');
      if (CR.bets.has(socket.pid)) return fail(cb, 'You’re already in this round.');
      const amt = G.clampBet(m.amt, G.CRASH.MIN, G.CRASH.MAX); if (amt <= 0) return fail(cb, 'Bets start at ' + G.CRASH.MIN + '.');
      const auto = +m.auto >= 1.01 ? Math.min(G.CRASH.MAXX, Math.floor(+m.auto * 100) / 100) : 0;
      const bank = await store.add(socket.pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      if (CR.phase !== 'bet') { await store.add(socket.pid, amt); return fail(cb, 'Too late, the round started.'); }
      const p = await store.get(socket.pid); CR.bets.set(socket.pid, { amt, auto, name: p ? p.name : 'Player', socket });
      crashSend(); cb && cb({ ok: true, bank, id: CR.id });
    })));
    socket.on('g.crash.out', wrap(async (m, cb) => {
      if (CR.phase !== 'run') return fail(cb, 'Not running.');
      const at = G.crashAt(Date.now() - CR.t0); if (at >= CR.point) return fail(cb, 'Crashed!');
      const r = await crashCash(socket.pid, at); if (!r) return fail(cb, 'You’re not in this round.');
      crashSend(); cb && cb(r);
    }));
  }
  return { attach, SPIN_PACKS, SPIN_PRICE, crashForce, crashState: crashPublic, raceState: racePublic };
};
