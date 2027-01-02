// FELT Chess Lounge (3-5 real chess boards with chip wagers and spectator side bets) and the
// "Give Me Money Please" tip board. Everything that touches chips runs here: the browser only shows it.
// Rules live in src/chess.js, numbers in src/lounge-config.js.
//
// Chips are never minted or lost:
//  - a wagered match takes both stakes together when it starts (if the second take fails the first is put back),
//    pays out exactly once (bd.settled guard) and every escrowed chip is journaled in felt_kv 'lounge.escrow' so a
//    restart or redeploy refunds every open stake on boot;
//  - spectator bets are a pari-mutuel pool (no house cut); if nobody picked the result everyone is refunded;
//  - tips move chips from donor to author with daily caps, no self-tips, and an actionId so a double click only pays once.
const crypto = require('crypto');
const CH = require('../src/chess.js');
const CFG = require('../src/lounge-config.js');
const { explicitName } = (() => { try { return require('./names.js'); } catch (e) { return {}; } })();

const DAY = 86400000;
const dayNo = t => Math.floor(t / DAY);
const weekNo = t => Math.floor((t - 4 * DAY) / (7 * DAY));   // weeks start Monday (UTC)
const fmt = n => Math.round(n || 0).toLocaleString('en-US');
const TC_SCALE = +process.env.CHESS_TC_SCALE || 1;   // tests only: shrink the clocks
const TC = id => { const t = CFG.TIME_CONTROLS.find(x => x.id === id); return t && TC_SCALE !== 1 && t.baseSec ? Object.assign({}, t, { baseSec: t.baseSec * TC_SCALE }) : t; };
const isInt = n => typeof n === 'number' && Number.isInteger(n);

module.exports = function lounge({ io, store, withP, sameDevice, isAdmin, addXP, onlineP, lookOf, ready }) {
  const N = Math.max(3, Math.min(5, +process.env.CHESS_BOARDS || CFG.CHESS_BOARDS_COUNT));
  const ABANDON_MS = +process.env.CHESS_ABANDON_MS || CFG.CHESS_UNTIMED_ABANDON_MIN * 60000;
  const GRACE_MS = +process.env.CHESS_GRACE_MS || CFG.CHESS_ABANDON_GRACE_SEC * 1000;
  const ABORT_MS = +process.env.CHESS_ABORT_MS || CFG.CHESS_MOVE1_ABORT_SEC * 1000;
  const TIP_AGE = process.env.TIP_MIN_AGE_MS != null ? +process.env.TIP_MIN_AGE_MS : DAY;
  const TIP_HANDS = process.env.TIP_MIN_HANDS != null ? +process.env.TIP_MIN_HANDS : 25;
  const BOT_DELAY = process.env.CHESS_BOT_MS != null ? +process.env.CHESS_BOT_MS : 700;
  const log = (...a) => { if (!process.env.QUIET_LOUNGE) console.log('[lounge]', ...a); };

  /* ======================================================= chess ======================================================= */
  const boards = [];
  for (let i = 0; i < N; i++) boards.push(fresh(i + 1));
  function fresh(id) {
    const theme = CFG.BOARD_THEME_ORDER[(id - 1) % 5], vip = id === 5;
    return { id, theme, vip, seats: { w: null, b: null }, setup: { tc: CFG.CHESS_DEFAULT_TIME, wager: 0, rated: true, rev: 1 }, ready: { w: false, b: false },
      phase: 'open', g: CH.newGame(), clock: null, turnAt: 0, firstAt: 0, abortAt: 0, pot: 0, stakes: null, spec: [], settled: false, result: null,
      drawOffer: null, drawAt: { w: 0, b: 0 }, abandon: null, rev: 0, streak: null, q: Promise.resolve(), botT: null, away: {}, emote: null };
  }
  const maxWager = bd => bd.vip ? CFG.CHESS_MAX_WAGER_VIP : CFG.CHESS_MAX_WAGER_STANDARD;
  // every change to one board runs one at a time, in order (moves, resigns, flags, bets can't race each other)
  function bq(bd, fn) { const job = bd.q.then(fn); bd.q = job.catch(() => {}); return job; }
  const colorOfPid = (bd, pid) => bd.seats.w && bd.seats.w.pid === pid ? 'w' : bd.seats.b && bd.seats.b.pid === pid ? 'b' : null;
  const plies = bd => bd.g.hist.length;
  function specOpen(bd, t) {
    if (bd.seats.w && bd.seats.w.bot || bd.seats.b && bd.seats.b.bot) return false;
    if (bd.phase === 'setup') return true;
    if (bd.phase !== 'active') return false;
    if (plies(bd) >= CFG.CHESS_SPEC_LOCK_MOVE * 2 - 1) return false;
    if (!TC(bd.setup.tc).baseSec && bd.firstAt && t - bd.firstAt > CFG.CHESS_SPEC_LOCK_UNTIMED_SEC * 1000) return false;
    return true;
  }
  function clockNow(bd, t) {
    if (!bd.clock) return null;
    const c = { w: bd.clock.w, b: bd.clock.b, run: bd.clock.run };
    if (c.run && bd.phase === 'active') c[c.run] = Math.max(0, c[c.run] - (t - bd.turnAt));
    return c;
  }
  function pub(bd) {
    const t = Date.now(), od = CH.poolOdds(bd.spec), last = bd.g.hist[bd.g.hist.length - 1];
    const seat = s => s && { pid: s.bot ? null : s.pid, name: s.name, elo: s.elo, bot: !!s.bot, level: s.level || null, look: s.bot ? null : (lookOf && lookOf(s.pid)) || null, away: !!bd.away[s.pid] };
    return { id: bd.id, theme: bd.theme, vip: bd.vip, phase: bd.phase, seats: { w: seat(bd.seats.w), b: seat(bd.seats.b) }, setup: bd.setup, ready: bd.ready,
      fen: CH.toFEN(bd.g.s), moves: bd.g.hist.map(h => [h.from, h.to, h.san]), last: last ? [last.from, last.to] : null, check: CH.inCheck(bd.g.s) ? bd.g.s.turn : null,
      clock: clockNow(bd, t), now: t, pot: bd.pot, abortAt: bd.abortAt || 0, drawOffer: bd.drawOffer, abandon: bd.abandon, result: bd.result, streak: bd.streak,
      spec: { open: specOpen(bd, t), pools: od.pools, total: od.total, count: bd.spec.length, x: od.x, lockAt: !TC(bd.setup.tc).baseSec && bd.firstAt ? bd.firstAt + CFG.CHESS_SPEC_LOCK_UNTIMED_SEC * 1000 : 0 },
      rev: bd.rev, emote: bd.emote };
  }
  function send(bd) { bd.rev++; io.to('lounge').emit('chess.state', pub(bd)); }
  const toPid = (pid, ev, d) => { if (pid) io.to('p:' + pid).emit(ev, d); };

  // ---- escrow journal: everything currently held by the lounge, so a restart can give it all back ----
  let journalT = null;
  function journal() {
    clearTimeout(journalT);
    journalT = setTimeout(() => {
      const J = {}; for (const bd of boards) { const e = []; if (bd.stakes) for (const c of ['w', 'b']) if (bd.stakes[c]) e.push([bd.stakes[c].pid, bd.stakes[c].amt]); for (const s of bd.spec) e.push([s.pid, s.amount]); for (const o of bd.owed || []) e.push([o[0], o[1]]); if (e.length) J[bd.id] = e; }
      store.kvSet('lounge.escrow', J).catch(e => console.error('lounge journal', e));
    }, 50);
  }
  async function journalNow() { clearTimeout(journalT); const J = {}; for (const bd of boards) { const e = []; if (bd.stakes) for (const c of ['w', 'b']) if (bd.stakes[c]) e.push([bd.stakes[c].pid, bd.stakes[c].amt]); for (const s of bd.spec) e.push([s.pid, s.amount]); for (const o of bd.owed || []) e.push([o[0], o[1]]); if (e.length) J[bd.id] = e; } await store.kvSet('lounge.escrow', J); }
  const booted = (async () => {
    await ready;
    const J = (await store.kvGet('lounge.escrow')) || {};
    let n = 0, chips = 0;
    for (const id of Object.keys(J)) for (const [pid, amt] of J[id]) { if (amt > 0 && await withP(pid, () => store.add(pid, amt)) != null) { n++; chips += amt; } }
    await store.kvSet('lounge.escrow', {});
    if (n) log('restart recovery: refunded ' + n + ' open chess stakes / side bets (' + fmt(chips) + ' chips)');
  })().catch(e => console.error('lounge boot', e));

  async function seatOf(pid) {
    const p = await store.get(pid); if (!p) return null; const c = ((p.stats || {}).chess) || {};
    return { pid, name: p.name, elo: c.elo || CFG.CHESS_ELO_START, games: c.games || 0 };
  }
  function resetToOpen(bd) {
    const keepStreak = bd.streak, keepSeats = bd.seats;
    Object.assign(bd, fresh(bd.id), { streak: keepStreak, q: bd.q, seats: keepSeats, rev: bd.rev });
    bd.phase = (bd.seats.w || bd.seats.b) ? 'setup' : 'open';
  }
  async function refundSpec(bd, why) {
    const list = bd.spec; bd.spec = [];
    for (const s of list) { const bank = await withP(s.pid, () => store.add(s.pid, s.amount)); toPid(s.pid, 'comp.bank', { bank, note: 'Side bet refunded (' + fmt(s.amount) + ' chips)' + (why ? ': ' + why : '') + '.' }); }
    journal();
  }

  // ---- start: both stakes are checked together, then taken; never one without the other ----
  async function tryStart(bd) {
    const W = bd.seats.w, B = bd.seats.b; if (!W || !B || !bd.ready.w || !bd.ready.b || bd.phase !== 'setup') return null;
    const amt = bd.setup.wager | 0, bot = W.bot || B.bot;
    if (amt > 0) {
      if (bot) return 'Bot games are free play.';
      const pw = await store.get(W.pid), pb = await store.get(B.pid);
      if (!pw || !pb) return 'A player left.';
      const short = [pw, pb].filter(p => p.bank < amt).map(p => p.name);
      if (short.length) { bd.ready = { w: false, b: false }; return short.join(' and ') + (short.length > 1 ? ' don’t' : ' doesn’t') + ' have ' + fmt(amt) + ' chips in the bank.'; }
      const sd = sameDevice ? await sameDevice(W.pid, B.pid) : null;
      if (sd && sd.strong) { bd.ready = { w: false, b: false }; return 'Wagered games need two different devices. Play this one for free.'; }
      const day = dayNo(Date.now()), key = [W.pid, B.pid].sort().join('|'), used = (pairDay.d === day ? pairDay.m.get(key) : 0) || 0;
      if (used + amt > CFG.CHESS_DAILY_SAME_PAIR_CAP) { bd.ready = { w: false, b: false }; return 'You two have wagered ' + fmt(used) + ' today. The daily limit for the same two players is ' + fmt(CFG.CHESS_DAILY_SAME_PAIR_CAP) + '.'; }
      // reserve the pair's allowance now (no await between the check and this), give it back if the start fails
      if (pairDay.d !== day) { pairDay.d = day; pairDay.m = new Map(); } pairDay.m.set(key, used + amt);
      const unreserve = () => { if (pairDay.d === day) pairDay.m.set(key, Math.max(0, (pairDay.m.get(key) || 0) - amt)); };
      const a = await withP(W.pid, () => store.add(W.pid, -amt));
      if (a == null) { unreserve(); bd.ready = { w: false, b: false }; return W.name + ' doesn’t have enough chips.'; }
      const b = await withP(B.pid, () => store.add(B.pid, -amt));
      if (b == null) { unreserve(); const back = await withP(W.pid, () => store.add(W.pid, amt)); toPid(W.pid, 'comp.bank', { bank: back }); bd.ready = { w: false, b: false }; return B.name + ' doesn’t have enough chips.'; }
      bd.stakes = { w: { pid: W.pid, amt }, b: { pid: B.pid, amt } }; bd.pot = amt * 2;
      toPid(W.pid, 'comp.bank', { bank: a }); toPid(B.pid, 'comp.bank', { bank: b });
      await journalNow();
    } else { bd.stakes = null; bd.pot = 0; }
    const tc = TC(bd.setup.tc);
    bd.phase = 'active'; bd.settled = false; bd.result = null; bd.g = CH.newGame(); bd.drawOffer = null; bd.abandon = null;
    bd.clock = tc.baseSec ? { w: tc.baseSec * 1000, b: tc.baseSec * 1000, run: null } : null;
    bd.turnAt = Date.now(); bd.firstAt = 0; bd.abortAt = bot ? 0 : Date.now() + ABORT_MS;
    log('board ' + bd.id + ' started: ' + W.name + ' v ' + B.name + ' · ' + tc.label + ' · ' + fmt(bd.pot) + ' pot');
    botTurn(bd);
    return null;
  }
  const pairDay = { d: -1, m: new Map() }, sitting = new Map(), recvPend = new Map();
  const unpend = (pid, n) => { const v = (recvPend.get(pid) || 0) - n; if (v > 0) recvPend.set(pid, v); else recvPend.delete(pid); };

  // ---- the one and only payout. result: 'w' | 'b' | 'd' | 'refund' ----
  async function settle(bd, result, reason) {
    if (bd.settled || bd.phase !== 'active') return;
    bd.settled = true; bd.phase = 'over'; clearTimeout(bd.botT);
    const t = Date.now(), W = bd.seats.w, B = bd.seats.b, st = bd.stakes, amt = st ? st.w.amt : 0, xfer = { w: 0, b: 0 };
    if (bd.clock) { const c = clockNow(bd, t); bd.clock = { w: c.w, b: c.b, run: null }; }
    // work out every payout first, then journal exactly those (replacing the stakes) before any chips move:
    // a restart mid-payout pays what's still owed, never the old stakes on top of what was already paid
    const pay = st ? (result === 'w' ? { w: bd.pot, b: 0 } : result === 'b' ? { w: 0, b: bd.pot } : { w: amt, b: amt }) : null;
    const tickets = bd.spec; bd.spec = [];
    const out = CH.poolPay(tickets, result === 'refund' ? 'refund' : result);
    const won = result !== 'refund' && tickets.some(x => x.side === result);
    const owed = [];
    if (st) for (const c of ['w', 'b']) { xfer[c] = pay[c] - amt; if (pay[c]) owed.push([st[c].pid, pay[c]]); }
    tickets.forEach((s, i) => { if (out[i]) owed.push([s.pid, out[i]]); });
    bd.stakes = null; bd.owed = owed;
    await journalNow();
    const paid = async (pid, n) => { const bank = await withP(pid, () => store.add(pid, n)); const k = bd.owed.findIndex(e => e[0] === pid && e[1] === n); if (k >= 0) bd.owed.splice(k, 1); journal(); return bank; };
    // players
    if (st) for (const c of ['w', 'b']) if (pay[c]) { const bank = await paid(st[c].pid, pay[c]); toPid(st[c].pid, 'comp.bank', { bank }); }
    // spectators
    for (let i = 0; i < tickets.length; i++) {
      const s = tickets[i], p = out[i]; if (!p) { toPid(s.pid, 'chess.note', { text: 'Your side bet on board ' + bd.id + ' lost. Better luck next match!' }); continue; }
      const bank = await paid(s.pid, p);
      toPid(s.pid, 'comp.bank', { bank, note: won ? (p > s.amount ? 'Side bet won: +' + fmt(p - s.amount) + ' chips on board ' + bd.id + '!' : 'Side bet paid back ' + fmt(p) + ' chips.') : 'Nobody picked that result, so your ' + fmt(s.amount) + ' chips came back.' });
    }
    await journalNow();
    // ratings, records, streaks
    const human = W && B && !W.bot && !B.bot, elo = { w: 0, b: 0 };
    if (human && result !== 'refund') {
      const sc = result === 'w' ? 1 : result === 'b' ? 0 : 0.5;
      if (bd.setup.rated) { elo.w = CH.elo(W.elo, B.elo, sc, W.games); elo.b = CH.elo(B.elo, W.elo, 1 - sc, B.games); }
      for (const c of ['w', 'b']) {
        const S = bd.seats[c], O = bd.seats[c === 'w' ? 'b' : 'w'], mine = c === 'w' ? sc : 1 - sc;
        await withP(S.pid, async () => {
          const p = await store.get(S.pid); if (!p) return; const ch = Object.assign({ elo: CFG.CHESS_ELO_START, games: 0, w: 0, l: 0, d: 0, log: [] }, (p.stats || {}).chess || {});
          if (bd.setup.rated) { ch.elo = Math.max(100, ch.elo + elo[c]); ch.games++; }
          if (mine === 1) ch.w++; else if (mine === 0) ch.l++; else ch.d++;
          ch.log = [{ t, vs: O.name, r: mine === 1 ? 'W' : mine === 0 ? 'L' : 'D', why: reason, tc: bd.setup.tc, chips: xfer[c], elo: elo[c] }].concat(ch.log || []).slice(0, 50);
          await store.stat(S.pid, { chess: ch }); S.elo = ch.elo; S.games = ch.games;
        });
        if (bd.setup.rated && addXP) addXP(S.pid, CFG.CHESS_RATED_XP, true, 'chess');
      }
      if (result === 'w' || result === 'b') {
        const wp = bd.seats[result];
        if (amt > 0) bd.streak = bd.streak && bd.streak.pid === wp.pid ? { pid: wp.pid, name: wp.name, n: bd.streak.n + 1 } : { pid: wp.pid, name: wp.name, n: 1 };
      }
      saveTop();
    }
    const tags = { Event: 'FELT Chess Lounge', Site: 'FELT Casino', Date: new Date(t).toISOString().slice(0, 10).replace(/-/g, '.'), White: W ? W.name : '?', Black: B ? B.name : '?', TimeControl: TC(bd.setup.tc).baseSec ? TC(bd.setup.tc).baseSec + '+' + TC(bd.setup.tc).incSec : '-', Result: result === 'w' ? '1-0' : result === 'b' ? '0-1' : result === 'd' ? '1/2-1/2' : '*' };
    bd.result = { result, reason, pot: amt * 2, xfer, elo, pgn: CH.pgn(bd.g, tags), at: t };
    bd.drawOffer = null; bd.abandon = null; bd.ready = { w: false, b: false };
    log('board ' + bd.id + ' over: ' + result + ' (' + reason + ')');
    send(bd);
  }

  // ---- bots (practice only, free) ----
  function botTurn(bd) {
    clearTimeout(bd.botT);
    if (bd.phase !== 'active' || bd.g.over) return;
    const S = bd.seats[bd.g.s.turn]; if (!S || !S.bot) return;
    bd.botT = setTimeout(() => bq(bd, async () => {
      if (bd.phase !== 'active') return; const S2 = bd.seats[bd.g.s.turn]; if (!S2 || !S2.bot) return;
      const m = CH.botMove(bd.g, S2.level); if (!m) return;
      await doMove(bd, bd.g.s.turn, m.from, m.to, m.promo);
    }).catch(e => console.error('bot', e)), BOT_DELAY + Math.random() * BOT_DELAY);
  }
  async function doMove(bd, c, from, to, promo) {
    const t = Date.now(), tc = TC(bd.setup.tc);
    if (bd.clock && bd.clock.run) {
      const used = Math.max(0, t - bd.turnAt - CFG.CHESS_LAG_MS);
      if (bd.clock[c] - used <= 0) { await flag(bd, c); return { error: 'Time’s up.' }; }
    }
    const r = CH.play(bd.g, from, to, promo); if (r.error) return r;
    const n = plies(bd);
    if (bd.clock) {
      if (bd.clock.run) bd.clock[c] = Math.max(0, bd.clock[c] - Math.max(0, t - bd.turnAt - CFG.CHESS_LAG_MS)) + tc.incSec * 1000;
      if (n >= 2) bd.clock.run = bd.g.s.turn;   // clocks start once both players have moved
    }
    if (n === 1) bd.firstAt = t;
    bd.abortAt = n === 1 && !bd.seats.b.bot ? t + ABORT_MS : 0;
    bd.turnAt = t; bd.drawOffer = null; bd.abandon = null;
    if (bd.g.over) { await settle(bd, bd.g.over.result, bd.g.over.reason); return { ok: true, san: r.san }; }
    send(bd); botTurn(bd);
    return { ok: true, san: r.san };
  }
  async function flag(bd, c) {
    const o = c === 'w' ? 'b' : 'w';
    // FIDE: you only win on time if you could still possibly mate
    if (CH.canMate(bd.g.s, o)) await settle(bd, o, 'timeout'); else await settle(bd, 'd', 'timeout-insufficient');
  }
  // the clock watcher: flags, unplayed games, abandonment claims, seats left empty
  setInterval(() => {
    const t = Date.now();
    for (const bd of boards) {
      if (bd.phase === 'active') {
        if (bd.abortAt && t > bd.abortAt) { bq(bd, () => bd.phase === 'active' && bd.abortAt && Date.now() > bd.abortAt ? settle(bd, 'refund', 'aborted') : null); continue; }
        if (bd.clock && bd.clock.run) { const c = bd.clock.run; if (bd.clock[c] - (t - bd.turnAt) < -CFG.CHESS_LAG_MS) bq(bd, () => { if (bd.phase === 'active' && bd.clock && bd.clock.run === c && bd.clock[c] - (Date.now() - bd.turnAt) < -CFG.CHESS_LAG_MS) return flag(bd, c); }); }
        if (bd.abandon && t > bd.abandon.until) bq(bd, () => { if (bd.phase === 'active' && bd.abandon && Date.now() > bd.abandon.until) return settle(bd, bd.abandon.by, 'abandoned'); });
      } else if (bd.phase === 'setup' || bd.phase === 'over') {
        // someone who closed the game while waiting gives the seat back after 3 minutes
        for (const c of ['w', 'b']) { const S = bd.seats[c]; if (S && !S.bot && bd.away[S.pid] && t - bd.away[S.pid] > 180000) bq(bd, () => leaveSeat(bd, c, 'left')); }
      }
    }
  }, 200).unref();
  async function leaveSeat(bd, c) {
    if (bd.phase === 'active') return;
    const S = bd.seats[c]; if (!S) return; bd.seats[c] = null; delete bd.away[S.pid];
    const o = c === 'w' ? 'b' : 'w'; if (bd.seats[o] && bd.seats[o].bot) bd.seats[o] = null;
    if (bd.spec.length) await refundSpec(bd, 'the match didn’t start');
    resetToOpen(bd); bd.ready = { w: false, b: false }; send(bd);
  }

  /* ================================================== Give Me Money Please ================================================== */
  const cards = new Map();   // id -> card
  let week = { w: weekNo(Date.now()), total: 0, given: {} };
  const saveCards = (() => { let t = null; return () => { clearTimeout(t); t = setTimeout(() => { store.kvSet('beg.cards', [...cards.values()].map(c => Object.assign({}, c, { laughs: [...c.laughs], hearts: [...c.hearts], reports: [...c.reports] }))).catch(e => console.error('beg save', e)); store.kvSet('beg.week', week).catch(() => {}); }, 300); }; })();
  booted.then(async () => {
    const list = (await store.kvGet('beg.cards')) || [];
    for (const c of list) cards.set(c.id, Object.assign({}, c, { laughs: new Set(c.laughs || []), hearts: new Set(c.hearts || []), reports: new Set(c.reports || []) }));
    if (ALONE && ![...cards.values()].some(c => Date.now() - c.at < TTL)) await houseCards();
    const wk = await store.kvGet('beg.week'); if (wk && wk.w === weekNo(Date.now())) week = wk;
    const top = await store.kvGet('chess.top'); if (Array.isArray(top)) chessTop = top;
  }).catch(e => console.error('beg boot', e));
  const TTL = CFG.BEG_CARD_TTL_HOURS * 3600e3;
  function cardPub(c, t) {
    return { id: c.id, pid: c.pid, name: c.name, msg: c.msg, tag: c.tag, goal: c.goal, raised: c.raised, at: c.at, funded: !!c.fundedAt, fundedAt: c.fundedAt || 0, tips: c.tips || 0,
      laughs: c.laughs.size, hearts: c.hearts.size, exp: c.at + TTL, archived: !!(c.fundedAt && t - c.fundedAt > CFG.BEG_FUNDED_ARCHIVE_MIN * 60000), top: c.top || null };
  }
  function sweep(t) { for (const [id, c] of cards) if (t - c.at > TTL && (!c.fundedAt || t - c.fundedAt > TTL)) cards.delete(id); if (week.w !== weekNo(t)) week = { w: weekNo(t), total: 0, given: {} }; }
  function visible(t, pid) { sweep(t); return [...cards.values()].filter(c => c.reports.size < CFG.BEG_REPORTS_TO_HIDE && !(pid && c.reports.has(pid))); }
  function bigHearts() { return Object.entries(week.given).map(([pid, g]) => ({ pid, name: g.name, n: g.n })).sort((a, b) => b.n - a.n).slice(0, 3); }
  const begSend = c => io.to('lounge').emit('beg.update', { card: c ? cardPub(c, Date.now()) : null, hearts: bigHearts(), week: week.total });
  async function giveTip(pid, c, amt) {
    const t = Date.now(), day = dayNo(t);
    if (!c || t - c.at > TTL) return { error: 'That plea came down.' };
    if (c.pid === pid) return { error: 'You can’t tip your own plea (nice try).' };
    if (c.fundedAt) return { error: 'That plea is already funded!' };
    const res = await withP(pid, async () => {
      const p = await store.get(pid); if (!p) return 'Sign in first.'; const st = p.stats || {};
      const owner = isAdmin(p);
      if (!owner && (t - (p.createdAt || 0) < TIP_AGE || (st.hands || 0) < TIP_HANDS)) return 'You can tip once your account is a day old and you’ve played ' + TIP_HANDS + ' hands.';
      const sd = sameDevice ? await sameDevice(pid, c.pid) : null; if (sd && sd.strong) return 'You can’t tip an account on the same device.';
      const gave = st.begGiftDay === day ? (st.begGift || 0) : 0;
      if (!owner && gave + amt > CFG.BEG_DAILY_GIFT_CAP) return 'Daily tip limit reached — come back tomorrow to spread more love!';
      const q = await store.get(c.pid); if (!q) return 'That plea came down.'; const qs = q.stats || {};
      const got = (qs.begRecvDay === day ? (qs.begRecv || 0) : 0) + (recvPend.get(c.pid) || 0);   // tips still landing count too
      let give = amt; if (c.goal) give = Math.min(give, c.goal - c.raised);
      if (!owner) give = Math.min(give, CFG.BEG_DAILY_RECEIVE_CAP - got);
      if (give <= 0) return c.goal && c.raised >= c.goal ? 'That plea is already funded!' : q.name + ' has had all the tips they can take today.';
      if (c.fundedAt || !cards.has(c.id)) return 'That plea is already funded!';
      // reserve the goal room and the author's daily room right here, with no await since they were read,
      // so tips from two different donors at the same moment can't both use the same room
      c.raised += give; c.tips = (c.tips || 0) + 1; if (c.goal && c.raised >= c.goal) c.fundedAt = t;
      recvPend.set(c.pid, (recvPend.get(c.pid) || 0) + give);
      const undo = () => { c.raised -= give; c.tips--; if (c.fundedAt === t) c.fundedAt = 0; unpend(c.pid, give); };
      const b = await store.add(pid, -give); if (b == null) { undo(); return 'Not enough chips in your bank.'; }
      const b2 = await store.add(c.pid, give);
      if (b2 == null) { undo(); await store.add(pid, give); return 'That plea came down.'; }
      await store.stat(pid, { begGiftDay: day, begGift: gave + give, begGiven: (st.begGiven || 0) + give, begBiggest: Math.max(st.begBiggest || 0, give) });
      return { b, b2, give, donor: p.name };
    });
    if (typeof res === 'string') return { error: res };
    await withP(c.pid, async () => { const q = await store.get(c.pid); const qs = (q && q.stats) || {}; const got = qs.begRecvDay === day ? (qs.begRecv || 0) : 0;
      await store.stat(c.pid, Object.assign({ begRecvDay: day, begRecv: got + res.give }, c.fundedAt === t ? { begFunded: (qs.begFunded || 0) + 1 } : {})); }).finally(() => unpend(c.pid, res.give));
    if (!c.top || res.give > c.top.n) c.top = { name: res.donor, n: res.give };
    if (week.w !== weekNo(t)) week = { w: weekNo(t), total: 0, given: {} };
    week.total += res.give; const g = week.given[pid] || { name: res.donor, n: 0 }; g.n += res.give; g.name = res.donor; week.given[pid] = g;
    saveCards(); begSend(c);
    io.to('p:' + c.pid).emit('comp.bank', { bank: res.b2 });
    io.to('p:' + c.pid).emit('beg.tipped', { from: res.donor, fromPid: pid, amount: res.give, funded: c.fundedAt === t, cardId: c.id });
    io.to('lounge').emit('beg.spark', { cardId: c.id, amount: res.give, funded: c.fundedAt === t });
    return { ok: true, bank: res.b, given: res.give, to: c.name, funded: c.fundedAt === t, card: cardPub(c, t) };
  }
  // playing alone (the demo and game sites): the house regulars pin pleas of their own, and a few of them answer yours from their own chips
  const ALONE = process.env.FELT_DEMO === '1';
  async function regulars() { const out = []; for (const n of await store.names('Bot ', 9)) { const p = await store.byName(n); if (p) out.push(p); } return out.sort(() => Math.random() - 0.5); }
  async function houseCards() {
    const P = (await regulars()).slice(0, 4), t = Date.now(), M = [['broke', 'I said one last spin. That was 40 spins ago.', 800], ['saving', 'So close to the gold car. Well, closer than yesterday.', 2000], ['badbeat', 'Full house. They had a bigger full house. Of course.', 500], ['dare', 'Tip me and I put it all on green. All of it.', 1000]];
    P.forEach((p, i) => { const c = { id: crypto.randomBytes(6).toString('hex'), pid: p.id, name: p.name, msg: M[i][1], tag: M[i][0], goal: M[i][2], raised: 0, tips: 0, at: t - (i + 1) * 17 * 60000, fundedAt: 0, laughs: new Set(P.slice(0, i % 3).map(x => x.id)), hearts: new Set(), reports: new Set(), top: null }; cards.set(c.id, c); });
    if (P.length) saveCards();
  }
  async function houseTips(c) {
    const P = (await regulars()).slice(0, 3); let wait = 5000;
    P.forEach((p, i) => { const amt = Math.max(CFG.BEG_MIN_TIP, Math.round(Math.min(c.goal || 600, 900) * [0.5, 0.3, 0.2][i] / 50) * 50); setTimeout(() => { if (cards.has(c.id) && !c.fundedAt) giveTip(p.id, c, amt).catch(() => {}); }, wait); wait += 4000 + crypto.randomInt(5000); });
  }
  // plea text: plain words only. No links, emails, phone numbers, @handles, payment apps or swearing.
  const BLOCK = /(https?:|www\.|\.(com|net|org|gg|io|me|ly|tv|xyz|co)\b|@\w|\b(discord|venmo|cash\s*app|cashapp|paypal|zelle|snap(chat)?|insta(gram)?|tiktok|telegram|whatsapp|gift\s*card|robux|v-?bucks|bitcoin|btc|crypto|real money|dollars?|usd)\b|\$|[\w.+-]+@[\w-]+\.\w+)/i;
  const PHONE = /(\d[\s().-]?){7,}/;
  function cleanMsg(raw) {
    let s = String(raw == null ? '' : raw).replace(/<[^>]*>/g, ' ').replace(/[<>]/g, '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return { error: 'Write a short plea first.' };
    if (s.length > CFG.BEG_MAX_MSG_LEN) return { error: 'Keep it to ' + CFG.BEG_MAX_MSG_LEN + ' characters.' };
    if (BLOCK.test(s) || PHONE.test(s)) return { error: 'Please keep plea messages friendly and free of links.' };
    if (explicitName && s.split(/[\s,.!?;:]+/).some(w => w && !/^(whoever|whoa|shoes?|hoes?down|cocktails?|scunthorpe|classes)$/i.test(w) && explicitName(w))) return { error: 'Please keep plea messages friendly and free of links.' };
    return { msg: s };
  }

  /* ================================================== sockets ================================================== */
  const acts = new Map();   // pid|actionId -> result (a double click or a retry gets the first answer, never a second payout)
  function once(pid, aid, fn) {
    if (!aid) return fn();
    const k = pid + '|' + String(aid).slice(0, 64); if (acts.has(k)) return acts.get(k).p;
    const p = Promise.resolve().then(fn); acts.set(k, { p, t: Date.now() });
    if (acts.size > 5000) { const t = Date.now(); for (const [kk, v] of acts) if (t - v.t > 600000) acts.delete(kk); }
    return p;
  }
  let chessTop = [];
  const saveTop = (() => { let tm = null; return () => { clearTimeout(tm); tm = setTimeout(async () => { try {
    // the wall's Top 10: refreshed from everyone who has played a rated game recently
    const seen = new Set(chessTop.map(x => x.pid)); for (const bd of boards) for (const c of ['w', 'b']) { const S = bd.seats[c]; if (S && !S.bot) seen.add(S.pid); }
    const out = []; for (const pid of seen) { const p = await store.get(pid); const ch = p && (p.stats || {}).chess; if (ch && ch.games) out.push({ pid, name: p.name, elo: ch.elo, w: ch.w || 0, games: ch.games }); }
    chessTop = out.sort((a, b) => b.elo - a.elo).slice(0, 10); await store.kvSet('chess.top', chessTop); io.to('lounge').emit('chess.top', chessTop);
  } catch (e) { console.error('chess top', e); } }, 500); }; })();

  function attach(socket) {
    const fail = (cb, msg) => { if (typeof cb === 'function') cb({ error: msg }); };
    const wrap = fn => async (m, cb) => { try { await booted; await fn(m && typeof m === 'object' ? m : {}, typeof cb === 'function' ? cb : () => {}); } catch (e) { console.error('lounge', e); fail(cb, 'Server problem, try again.'); } };
    const signed = fn => wrap(async (m, cb) => { if (!socket.pid) return cb({ error: 'Sign in first.' }); return fn(m, cb, socket.pid); });
    const boardOf = m => boards.find(b => b.id === (+m.boardId | 0));
    socket.join('lounge');
    const here = () => { for (const bd of boards) if (socket.pid && bd.away[socket.pid] && colorOfPid(bd, socket.pid)) { delete bd.away[socket.pid]; } };
    socket.on('disconnect', () => setTimeout(() => { const pid = socket.pid; if (!pid || (onlineP && (onlineP.get(pid) || 0) > 0)) return; for (const bd of boards) if (colorOfPid(bd, pid)) { bd.away[pid] = Date.now(); send(bd); } }, 0));

    socket.on('chess.list', wrap(async (m, cb) => { here(); cb({ boards: boards.map(pub), top: chessTop, cfg: { n: N } }); }));
    socket.on('chess.get', wrap(async (m, cb) => { const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' }); here(); const mine = socket.pid ? bd.spec.find(s => s.pid === socket.pid) : null; cb({ state: pub(bd), bet: mine ? { side: mine.side, amount: mine.amount } : null }); }));
    socket.on('chess.here', signed(async (m, cb, pid) => { for (const bd of boards) if (bd.abandon && colorOfPid(bd, pid) && colorOfPid(bd, pid) !== bd.abandon.by) { bd.abandon = null; bd.turnAt = Date.now(); send(bd); } here(); cb({ ok: true }); }));

    socket.on('chess.sit', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const r = await bq(bd, async () => {
        if (boards.some(b => b !== bd && colorOfPid(b, pid)) || (sitting.has(pid) && sitting.get(pid) !== bd.id)) return { error: 'You’re already sitting at another board.' };
        if (colorOfPid(bd, pid)) { delete bd.away[pid]; return { ok: true }; }
        if (bd.spec.some(s => s.pid === pid)) return { error: 'You have a side bet on this match, so you can’t play in it.' };
        if (bd.phase === 'active') return { error: 'A match is on. Watch, or wait for the next one.' };
        const free = x => !bd.seats[x] || bd.seats[x].bot;
        let c = (m.color === 'w' || m.color === 'b') && free(m.color) ? m.color : free('w') ? 'w' : free('b') ? 'b' : null;
        if (!c) return { error: 'Both seats are taken.' };
        if (bd.phase === 'over') resetToOpen(bd);
        const was = bd.seats[c]; bd.seats[c] = null;   // challenging a bot: the bot gets up
        sitting.set(pid, bd.id);   // claimed now (before the await) so a second board can't seat this account at the same time
        const S = await seatOf(pid).finally(() => sitting.delete(pid)); if (!S) { bd.seats[c] = was; return { error: 'Sign in first.' }; }
        bd.seats[c] = S; bd.phase = 'setup'; bd.ready = { w: false, b: false }; bd.setup.rev++;
        send(bd); return { ok: true, color: c };
      });
      cb(r);
    }));
    socket.on('chess.leave', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const r = await bq(bd, async () => { const c = colorOfPid(bd, pid); if (!c) return { ok: true }; if (bd.phase === 'active') return { error: 'Resign or finish the game first.' }; await leaveSeat(bd, c); return { ok: true }; });
      cb(r);
    }));
    socket.on('chess.setup', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const r = await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c) return { error: 'Sit down first.' }; if (bd.phase !== 'setup') return { error: 'The match already started.' };
        const s = Object.assign({}, bd.setup), bot = (bd.seats.w && bd.seats.w.bot) || (bd.seats.b && bd.seats.b.bot);
        if (m.tc != null) { if (!TC(m.tc)) return { error: 'Pick a time limit.' }; s.tc = m.tc; }
        if (m.wager != null) { const w = m.wager; if (!isInt(w) || w < 0 || w > maxWager(bd)) return { error: 'Wagers are whole chips from 0 to ' + fmt(maxWager(bd)) + '.' }; if (w > 0 && w < 10) return { error: 'The smallest wager is 10 chips.' }; if (bot && w > 0) return { error: 'Bot games are free play.' }; s.wager = w; }
        if (m.rated != null) s.rated = !!m.rated && !bot;
        const changed = s.tc !== bd.setup.tc || s.wager !== bd.setup.wager || s.rated !== bd.setup.rated;
        if (changed) { s.rev = bd.setup.rev + 1; bd.setup = s; bd.ready = { w: false, b: false }; send(bd); }   // stakes changed: both must confirm again
        return { ok: true, setup: bd.setup };
      });
      cb(r);
    }));
    socket.on('chess.ready', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const r = await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c) return { error: 'Sit down first.' }; if (bd.phase !== 'setup') return { error: 'The match already started.' };
        if (m.rev != null && +m.rev !== bd.setup.rev) return { error: 'Stakes updated — tap Lock & Start again to confirm.', setup: bd.setup };
        if (m.ready === false) { bd.ready[c] = false; send(bd); return { ok: true }; }
        if (bd.setup.wager > 0) { const p = await store.get(pid); if (!p || p.bank < bd.setup.wager) return { error: 'You need ' + fmt(bd.setup.wager) + ' chips in your bank for this wager.' }; }
        bd.ready[c] = true; const o = bd.seats[c === 'w' ? 'b' : 'w']; if (o && o.bot) bd.ready[c === 'w' ? 'b' : 'w'] = true;
        const err = await tryStart(bd); send(bd);
        return err ? { error: err } : { ok: true, started: bd.phase === 'active' };
      });
      cb(r);
    }));
    socket.on('chess.bot', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const lv = CFG.BOT_LEVELS.find(l => l.id === m.level); if (!lv) return cb({ error: 'Pick a bot.' });
      const r = await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c) return { error: 'Sit down first.' }; if (bd.phase !== 'setup') return { error: 'Not right now.' };
        const o = c === 'w' ? 'b' : 'w'; if (bd.seats[o] && !bd.seats[o].bot) return { error: 'Someone is already sitting across from you.' };
        bd.seats[o] = { pid: 'bot:' + lv.id, bot: true, level: lv.id, name: 'FELT Bot · ' + lv.label, elo: lv.elo, games: 99 };
        bd.setup = Object.assign({}, bd.setup, { wager: 0, rated: false, rev: bd.setup.rev + 1 }); bd.ready = { w: false, b: false };
        if (bd.spec.length) await refundSpec(bd, 'bot games have no side bets');
        send(bd); return { ok: true };
      });
      cb(r);
    }));
    socket.on('chess.swap', signed(async (m, cb, pid) => {   // trade colours before the start (only while the other seat is empty or a bot)
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await bq(bd, async () => { const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'setup') return { error: 'Not right now.' }; const S = bd.seats.w; bd.seats.w = bd.seats.b; bd.seats.b = S; bd.ready = { w: false, b: false }; bd.setup.rev++; send(bd); return { ok: true }; }));
    }));
    socket.on('chess.move', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const r = await once(pid, m.actionId, () => bq(bd, async () => {
        if (bd.phase !== 'active') return { error: 'No game in progress.' };
        const c = colorOfPid(bd, pid); if (!c) return { error: 'You’re not playing this game.' };
        if (bd.g.s.turn !== c) return { error: 'It’s not your turn.' };
        if (m.ply != null && +m.ply !== plies(bd)) return { error: 'The board moved on — try again.' };
        return doMove(bd, c, String(m.from || ''), String(m.to || ''), m.promo ? String(m.promo).toLowerCase() : null);
      }));
      cb(r);
    }));
    socket.on('chess.resign', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await once(pid, m.actionId, () => bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'active') return { error: 'No game to resign.' };
        if (plies(bd) < 2) { await settle(bd, 'refund', 'aborted'); return { ok: true, aborted: true }; }   // before both have moved: cancelled, everyone refunded
        await settle(bd, c === 'w' ? 'b' : 'w', 'resign'); return { ok: true };
      })));
    }));
    socket.on('chess.offerDraw', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'active') return { error: 'No game in progress.' };
        const o = bd.seats[c === 'w' ? 'b' : 'w'];
        if (o && o.bot) { if (Math.abs(CH.material(bd.g.s).diff) <= 1 && plies(bd) > 40) { await settle(bd, 'd', 'agreement'); return { ok: true, accepted: true }; } return { error: 'The bot wants to play on.' }; }
        const t = Date.now(); if (t - bd.drawAt[c] < CFG.CHESS_DRAW_OFFER_COOLDOWN_SEC * 1000) return { error: 'You just offered a draw. Give it a few moves.' };
        if (bd.drawOffer === (c === 'w' ? 'b' : 'w')) { await settle(bd, 'd', 'agreement'); return { ok: true, accepted: true }; }
        bd.drawAt[c] = t; bd.drawOffer = c; send(bd); return { ok: true };
      }));
    }));
    socket.on('chess.respondDraw', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'active' || !bd.drawOffer || bd.drawOffer === c) return { error: 'No draw offer to answer.' };
        if (m.accept) { await settle(bd, 'd', 'agreement'); return { ok: true }; }
        bd.drawOffer = null; send(bd); return { ok: true };
      }));
    }));
    socket.on('chess.claimAbandon', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await once(pid, m.actionId, () => bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'active') return { error: 'No game in progress.' };
        if (bd.clock) return { error: 'On a timed game the clock decides.' };
        if (bd.g.s.turn === c) return { error: 'It’s your move.' };
        if (Date.now() - bd.turnAt < ABANDON_MS) return { error: 'You can claim after ' + Math.round(ABANDON_MS / 60000) + ' minutes without a move.' };
        if (bd.abandon) return { ok: true, until: bd.abandon.until };
        bd.abandon = { by: c, until: Date.now() + GRACE_MS };
        toPid(bd.seats[c === 'w' ? 'b' : 'w'].pid, 'chess.ping', { boardId: bd.id, until: bd.abandon.until, text: 'Your chess opponent is claiming the game. Make a move in the next ' + Math.round(GRACE_MS / 1000) + ' seconds to keep playing.' });
        send(bd); return { ok: true, until: bd.abandon.until };
      })));
    }));
    socket.on('chess.rematch', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await bq(bd, async () => {
        const c = colorOfPid(bd, pid); if (!c || bd.phase !== 'over') return { error: 'Not right now.' };
        const W = bd.seats.w, B = bd.seats.b; if (!W || !B) return { error: 'Your opponent left.' };
        const wager = Math.min(maxWager(bd), (bd.setup.wager | 0) * (m.double ? 2 : 1));
        const keep = { tc: bd.setup.tc, rated: bd.setup.rated, rev: bd.setup.rev + 1, wager };
        resetToOpen(bd); bd.seats = { w: B, b: W }; bd.setup = keep; bd.phase = 'setup';
        const mine = c === 'w' ? 'b' : 'w'; bd.ready = { w: false, b: false }; bd.ready[mine] = true;
        const o = bd.seats[mine === 'w' ? 'b' : 'w']; if (o && o.bot) bd.ready[mine === 'w' ? 'b' : 'w'] = true;
        if (wager > 0) { const p = await store.get(pid); if (!p || p.bank < wager) { bd.ready[mine] = false; send(bd); return { error: 'You need ' + fmt(wager) + ' chips for that rematch.' }; } }
        const err = await tryStart(bd); send(bd); return err ? { error: err } : { ok: true };
      }));
    }));
    socket.on('chess.specBet', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      cb(await once(pid, m.actionId, () => bq(bd, async () => {
        const side = m.side, amt = m.amount;
        if (!['w', 'b', 'd'].includes(side)) return { error: 'Pick White, Black or Draw.' };
        if (!isInt(amt) || amt < 10 || amt > CFG.CHESS_MAX_SPEC_BET) return { error: 'Side bets are whole chips from 10 to ' + fmt(CFG.CHESS_MAX_SPEC_BET) + '.' };
        if (colorOfPid(bd, pid)) return { error: 'Players can’t bet on their own match.' };
        if (!bd.seats.w || !bd.seats.b) return { error: 'Wait for two players.' };
        if (!specOpen(bd, Date.now())) return { error: 'Betting locked for this match — enjoy the game!' };
        if (bd.spec.some(s => s.pid === pid)) return { error: 'You already have a bet on this match.' };
        const bank = await withP(pid, () => store.add(pid, -amt)); if (bank == null) return { error: 'Not enough chips in your bank.' };
        const p = await store.get(pid); bd.spec.push({ pid, name: p ? p.name : 'Player', side, amount: amt, at: Date.now() }); journal();
        bd.emote = { kind: 'bet', side, t: Date.now() }; send(bd);
        return { ok: true, bank, bet: { side, amount: amt } };
      })));
    }));
    socket.on('chess.emote', signed(async (m, cb, pid) => {
      const bd = boardOf(m); if (!bd) return cb({ error: 'No such board.' });
      const i = +m.i | 0, clap = m.clap === true; if (!clap && !(i >= 0 && i < CFG.EMOTES.length)) return cb({ error: 'Pick an emote.' });
      const k = pid + '|e', t = Date.now(); if (t - (emoteAt.get(k) || 0) < 2500) return cb({ error: 'Easy there.' }); emoteAt.set(k, t);
      const p = await store.get(pid); bd.emote = { kind: clap ? 'clap' : 'say', text: clap ? '' : CFG.EMOTES[i], name: p ? p.name : '', color: colorOfPid(bd, pid), t };
      io.to('lounge').emit('chess.emote', { boardId: bd.id, emote: bd.emote }); cb({ ok: true });
    }));
    const emoteAt = new Map();

    /* ---- Give Me Money Please ---- */
    socket.on('beg.list', wrap(async (m, cb) => {
      const t = Date.now(), list = visible(t, socket.pid).map(c => cardPub(c, t));
      cb({ cards: list, hearts: bigHearts(), week: week.total, mine: socket.pid ? (list.find(c => c.pid === socket.pid) || null) : null });
    }));
    socket.on('beg.post', signed(async (m, cb, pid) => {
      cb(await once(pid, m.actionId, () => withP(pid, async () => {
        const c = cleanMsg(m.message); if (c.error) return c;
        const tag = CFG.BEG_TAGS.find(x => x.id === m.tag) ? m.tag : null; if (!tag) return { error: 'Pick a tag.' };
        const goal = m.goal == null || m.goal === 0 ? 0 : m.goal; if (goal && (!isInt(goal) || goal < CFG.BEG_MIN_GOAL || goal > CFG.BEG_MAX_GOAL)) return { error: 'Goals are ' + fmt(CFG.BEG_MIN_GOAL) + ' to ' + fmt(CFG.BEG_MAX_GOAL) + ' chips, or no goal.' };
        const p = await store.get(pid); if (!p) return { error: 'Sign in first.' };
        const st = p.stats || {}, t = Date.now(), cd = CFG.BEG_POST_COOLDOWN_HOURS * 3600e3;
        if (st.begPostAt && t - st.begPostAt < cd) { const mins = Math.ceil((cd - (t - st.begPostAt)) / 60000); return { error: 'You can pin a new plea in ' + (mins >= 60 ? Math.ceil(mins / 60) + ' h' : mins + ' min') + '.' }; }
        for (const [id, old] of cards) if (old.pid === pid && !old.fundedAt) cards.delete(id);   // one live card each: the new one replaces the old
        const card = { id: crypto.randomBytes(6).toString('hex'), pid, name: p.name, msg: c.msg, tag, goal, raised: 0, tips: 0, at: t, fundedAt: 0, laughs: new Set(), hearts: new Set(), reports: new Set(), top: null };
        cards.set(card.id, card); await store.stat(pid, { begPostAt: t }); saveCards(); begSend(card); if (ALONE) houseTips(card);
        return { ok: true, card: cardPub(card, t) };
      })));
    }));
    socket.on('beg.delete', signed(async (m, cb, pid) => {
      const c = cards.get(String(m.cardId || '')); if (!c || (c.pid !== pid && !isAdmin(await store.get(pid)))) return cb({ error: 'That card is gone.' });
      cards.delete(c.id); saveCards(); io.to('lounge').emit('beg.update', { removed: c.id, hearts: bigHearts(), week: week.total }); cb({ ok: true });
    }));
    socket.on('beg.tip', signed(async (m, cb, pid) => {
      cb(await once(pid, m.actionId, async () => {
        const amt = m.amount, c = cards.get(String(m.cardId || ''));
        if (!isInt(amt) || amt < CFG.BEG_MIN_TIP || amt > CFG.BEG_MAX_TIP) return { error: 'Tips are whole chips from ' + fmt(CFG.BEG_MIN_TIP) + ' to ' + fmt(CFG.BEG_MAX_TIP) + '.' };
        return giveTip(pid, c, amt);
      }));
    }));
    socket.on('beg.react', signed(async (m, cb, pid) => {
      const c = cards.get(String(m.cardId || '')); if (!c) return cb({ error: 'That plea came down.' });
      const set = m.emoji === 'laugh' ? c.laughs : m.emoji === 'heart' ? c.hearts : null; if (!set) return cb({ error: 'Pick a reaction.' });
      if (set.has(pid)) return cb({ error: 'You already reacted.' });
      set.add(pid); saveCards(); begSend(c); cb({ ok: true });
    }));
    socket.on('beg.report', signed(async (m, cb, pid) => {
      const c = cards.get(String(m.cardId || '')); if (!c) return cb({ ok: true });
      if (c.pid === pid) return cb({ error: 'That’s your own card.' });
      c.reports.add(pid); saveCards(); log('plea reported: ' + c.name + ': ' + c.msg + ' (' + c.reports.size + ')');
      if (c.reports.size >= CFG.BEG_REPORTS_TO_HIDE) io.to('lounge').emit('beg.update', { removed: c.id, hearts: bigHearts(), week: week.total });
      cb({ ok: true });
    }));
    socket.on('beg.thanks', signed(async (m, cb, pid) => {
      const to = String(m.to || ''); if (!to || to === pid) return cb({ error: 'Nobody to thank.' });
      const k = pid + '|thx|' + to, t = Date.now(); if (t - (emoteAt.get(k) || 0) < 60000) return cb({ ok: true }); emoteAt.set(k, t);
      const p = await store.get(pid); io.to('p:' + to).emit('beg.thanks', { from: p ? p.name : 'Someone' }); cb({ ok: true });
    }));
    socket.on('beg.stats', signed(async (m, cb, pid) => {
      const p = await store.get(pid), st = (p && p.stats) || {}, ch = st.chess || {};
      cb({ given: st.begGiven || 0, biggest: st.begBiggest || 0, funded: st.begFunded || 0, chess: { elo: ch.elo || CFG.CHESS_ELO_START, w: ch.w || 0, l: ch.l || 0, d: ch.d || 0, games: ch.games || 0, log: (ch.log || []).slice(0, 10) } });
    }));
  }

  // test hooks for the stress suite
  const debug = { boards, cards, settle, pub, escrowTotal: () => boards.reduce((a, b) => a + (b.stakes ? b.stakes.w.amt + b.stakes.b.amt : 0) + b.spec.reduce((x, s) => x + s.amount, 0), 0) };
  return { attach, booted, debug, wagerOf: id => { const bd = boards.find(b => b.id === +id); return bd ? (bd.setup.wager | 0) : 0; }, where: pid => { for (const bd of boards) { const c = colorOfPid(bd, pid); if (c) { const o = bd.seats[c === 'w' ? 'b' : 'w']; return { board: bd.id, tc: TC(bd.setup.tc).label, vs: o ? o.name : null, phase: bd.phase }; } } return null; } };
};
