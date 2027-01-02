// FELT money district on the real bank: the Chip Bank (daily interest), the FELT Exchange (play-money stocks) and the
// Sportsbook (simulated games). Rules live in src/markets.js (shared with the browser).
// Every bank/stats change runs inside withP(pid) so two tabs can never double-spend or double-collect.
// stats.held = chips parked in the vault + what you paid for the shares you hold. It counts toward the leaderboard and
// toward "broke" checks (free broke spins, the comeback quest), so parking chips here can't be used to farm free chips.
const crypto = require('crypto');
const M = require('../src/markets.js');
const rnd = n => crypto.randomInt(n);
const fmt = n => Math.round(n).toLocaleString('en-US');

module.exports = function markets({ io, store, withP, addXP, jackpot }) {
  // test-only speedups (never set on the live server)
  if (process.env.MARKETS_FAST === '1') { M.EX.TICK = 1000; M.SB.BET_MS = 15000; M.SB.LIVE_MS = 5000; M.SB.END_MS = 2000; M.BANK.DAY = 4000; }
  const xp = (pid, n) => addXP ? addXP(pid, n, true, 'market') : null;
  // everything parked: vault + what you paid for shares + chips waiting in buy orders + open real-sports slips
  const heldOf = st => { st = st || {}; let h = M.vaultClean(st.vault).bal + Math.max(0, +st.ordEsc || 0) + Math.max(0, +st.sbOpen || 0); for (const k in (st.stocks || {})) h += Math.max(0, Math.round(+st.stocks[k].cost || 0)); return h; };
  M.bankPlan(process.env.BANK_PLAN || 'day10month');   // Kason, Dec 22: 10% a day, but at most 2M earned a month
  if (+process.env.BANK_MONTH_CAP > 0 && M.BANK.MONTH_CAP) M.BANK.MONTH_CAP = Math.floor(+process.env.BANK_MONTH_CAP);

  /* ---------------- Chip Bank ---------------- */
  // bring the vault up to date and save any interest (call inside withP)
  async function vaultNow(pid) {
    const p = await store.get(pid); if (!p) return null;
    const st = p.stats || {}, r = M.vaultAccrue(st.vault, Date.now());
    if (r.paid) await store.stat(pid, { vault: r.v, held: heldOf(Object.assign({}, st, { vault: r.v })) });
    return { p, st, v: r.v, paid: r.paid, days: r.days };
  }
  function vaultView(v, bank) {
    const now = Date.now(), next = v.bal && v.t ? Math.max(0, v.t + M.BANK.DAY - now) : 0;
    return { bal: v.bal, low: v.low, earned: v.earned, next, nextPay: v.bal ? Math.min(M.interestOn(Math.min(v.low, v.bal)), M.monthLeft(v, now + (next || M.BANK.DAY))) : 0, rate: M.BANK.TIERS, plan: M.BANK.PLAN, max: M.MAX_DAILY, monthCap: M.BANK.MONTH_CAP || 0, monthLeft: M.BANK.MONTH_CAP ? M.monthLeft(v, now + (next || M.BANK.DAY)) : 0, in30: v.bal ? M.vaultProject(v.bal, 30, M.BANK.MONTH_CAP ? M.monthLeft(v, now) : null) : 0, bank };
  }

  /* ---------------- FELT Exchange ---------------- */
  // the whole market (prices, volatility, candles, earnings calendar) lives in EX.S; saved to felt_kv 'stocks2' every few minutes
  const EX = { S: M.exInit(null, Date.now(), rnd), lastHist: 0, dirty: false, ord: {}, ordDirty: false };
  // a market that has never opened starts with four hours already traded, so there are candles and movers to see
  function exWarm() { const t1 = Date.now(), S = M.exInit(null, t1 - 4 * 3600e3, rnd); for (let t = t1 - 4 * 3600e3, h = 0; t < t1; t += M.EX.TICK) { M.exStep(S, rnd, t); M.exCandles(S, t); if (t - h >= M.EX.HIST_MS) { h = t; for (const s of M.STOCKS) { const q = S.hist[s.sym]; q.push(S.P[s.sym]); if (q.length > M.EX.HIST) q.shift(); } } } EX.S = S; }
  const exReady = (store.kvGet ? Promise.all([store.kvGet('stocks2'), store.kvGet('stocks'), store.kvGet('storders')]).then(([v2, v1, od]) => {
    if (v2 && v2.P) EX.S = M.exInit(v2, Date.now(), rnd);
    else if (v1 && v1.P) EX.S = M.exInit({ P: v1.P, open: v1.open, hist: v1.hist, news: [] }, Date.now(), rnd);   // carry the old 8 prices over
    if (!(v2 && v2.P) && !(v1 && v1.P)) exWarm();
    if (od && typeof od === 'object') EX.ord = od;
  }) : Promise.resolve().then(exWarm)).catch(e => console.error('stocks load', e.message));
  const chiDay = t => new Date(t).toLocaleDateString('en-US', { timeZone: 'America/Chicago' });
  const exPublic = full => ({ bank: M.BANK.PLAN, P: EX.S.P, open: EX.S.open, news: EX.S.news.slice(0, 8), t: Date.now(), idx: M.exIndex(EX.S), earn: EX.S.earn, hist: full ? EX.S.hist : undefined });
  // limit orders: kept in EX.ord[pid] = [{ id, sym, type: buy|sell|stop, n, px, esc, at }], escrow for buys is out of the bank already
  const ordEsc = list => (list || []).reduce((a, o) => a + (o.type === 'buy' ? o.esc : 0), 0);
  async function fillOrders() {
    for (const pid of Object.keys(EX.ord)) {
      const list = EX.ord[pid]; if (!list || !list.length) { delete EX.ord[pid]; continue; }
      const hits = list.filter(o => orderHitsNow(o)); if (!hits.length) continue;
      await withP(pid, async () => {
        const p = await store.get(pid); if (!p) { delete EX.ord[pid]; return; }
        const st = p.stats || {}, stocks = Object.assign({}, st.stocks || {}); let bank = p.bank, msgs = [];
        for (const o of hits) {
          const cur = EX.ord[pid] || []; const i = cur.indexOf(o); if (i < 0) continue; cur.splice(i, 1);
          const price = EX.S.P[o.sym], h = Object.assign({ n: 0, cost: 0 }, stocks[o.sym] || {});
          if (o.type === 'buy') {
            const cost = M.buyCost(price, o.n), back = o.esc - cost; h.n += o.n; h.cost += cost; stocks[o.sym] = h;
            if (back) bank = await store.add(pid, back); msgs.push('Bought ' + o.n + ' ' + o.sym + ' at ' + price);
          } else {
            const n = Math.min(o.n, h.n); if (!n) { msgs.push('Order to sell ' + o.sym + ' cancelled (no shares left)'); continue; }
            const chips = M.sellBack(price, n), part = Math.round(h.cost * n / h.n); h.cost -= part; h.n -= n; if (h.n > 0) stocks[o.sym] = h; else delete stocks[o.sym];
            bank = await store.add(pid, chips); msgs.push((o.type === 'stop' ? 'Stop-loss sold ' : 'Sold ') + n + ' ' + o.sym + ' at ' + price);
          }
        }
        if (!EX.ord[pid] || !EX.ord[pid].length) delete EX.ord[pid];
        await store.stat(pid, { stocks, ordEsc: ordEsc(EX.ord[pid]), held: heldOf(Object.assign({}, st, { stocks, ordEsc: ordEsc(EX.ord[pid]) })) });
        await saveOrders();   // save right away: a restart must never bring a filled order (and its escrow) back
        io.to('p:' + pid).emit('st.filled', { msgs, bank, me: portfolio({ stocks }), orders: EX.ord[pid] || [] });
      }).catch(e => console.error('order fill', e.message));
    }
  }
  const orderHitsNow = o => EX.S.P[o.sym] > 0 && M.orderHits(o, EX.S.P[o.sym]);
  let filling = false;
  setInterval(() => {
    const t = Date.now(), S = EX.S, news = M.exStep(S, rnd, t);
    M.exCandles(S, t);
    for (const n of news) {
      io.to('st').emit('st.news', n);
      if (Math.abs(n.pct) >= 6 && io.emit) io.to('stfloor').emit('st.flash', n);   // big moves also flash in the Exchange room
    }
    if (t - EX.lastHist >= M.EX.HIST_MS) { EX.lastHist = t; for (const s of M.STOCKS) { const h = S.hist[s.sym]; h.push(S.P[s.sym]); if (h.length > M.EX.HIST) h.shift(); } EX.dirty = true; }
    const d = chiDay(t); if (d !== S.day) { S.day = d; for (const s of M.STOCKS) S.open[s.sym] = S.P[s.sym]; }   // "today" % change resets at midnight Chicago time
    io.to('st').emit('st.tick', exPublic(false));
    if (!filling && Object.keys(EX.ord).length) { filling = true; fillOrders().finally(() => { filling = false; }); }
  }, M.EX.TICK).unref();
  setInterval(() => {
    if (!store.kvSet) return;
    if (EX.dirty) { EX.dirty = false; const S = EX.S; store.kvSet('stocks2', { P: S.P, open: S.open, hist: S.hist, news: S.news, hm: S.hm, hs: S.hs, ho: S.ho, c1: S.c1, c15: S.c15, earn: S.earn, idx0: S.idx0, day: S.day }).catch(e => console.error('stocks save', e.message)); }
    if (EX.ordDirty) { EX.ordDirty = false; store.kvSet('storders', EX.ord).catch(e => console.error('orders save', e.message)); }
  }, 120e3).unref();
  async function saveOrders() { EX.ordDirty = false; if (store.kvSet) await store.kvSet('storders', EX.ord).catch(e => console.error('orders save', e.message)); }
  // on deploy/shutdown: wait for a fill in progress, then save the orders (and the market) one last time
  (global.feltStop = global.feltStop || []).push(async () => {
    for (let i = 0; i < 50 && filling; i++) await new Promise(r => setTimeout(r, 100));
    await saveOrders();
    if (store.kvSet) { const S = EX.S; await store.kvSet('stocks2', { P: S.P, open: S.open, hist: S.hist, news: S.news, hm: S.hm, hs: S.hs, ho: S.ho, c1: S.c1, c15: S.c15, earn: S.earn, idx0: S.idx0, day: S.day }).catch(e => console.error('stocks save', e.message)); }
  });
  function portfolio(st) {
    const out = {}; let value = 0, cost = 0;
    for (const k in (st.stocks || {})) { const h = st.stocks[k]; if (!h || !(h.n > 0) || !EX.S.P[k]) continue; const val = M.sellBack(EX.S.P[k], h.n); out[k] = { n: h.n, cost: h.cost, value: val }; value += val; cost += h.cost; }
    return { hold: out, value, cost };
  }

  /* ---------------- Sportsbook: real games (server/sports-real.js) ---------------- */
  const REAL = require('./sports-real.js').service({ io, store, withP, addXP, jackpot }); REAL.setHeld(heldOf);

  /* ---------------- Sportsbook: quick FELT League games ---------------- */
  const SBK = { id: 1, phase: 'bet', t0: Date.now(), slate: M.sbSlate(rnd), res: null, bets: new Map(), hist: [] };
  // bets live in memory while a slate runs. When the server is told to stop (a deploy), it refunds every open slip first.
  let closing = false;
  (global.feltStop = global.feltStop || []).push(async () => {
    closing = true; const jobs = [];
    for (const [pid, b] of SBK.bets) { const amt = b.list.reduce((a, x) => a + (x.won == null ? x.amt : 0), 0); if (amt > 0) jobs.push(withP(pid, () => store.add(pid, amt)).catch(() => {})); }
    SBK.bets.clear(); await Promise.all(jobs); if (jobs.length) console.log('sportsbook: refunded ' + jobs.length + ' open slips before shutdown');
  });
  function sbPublic(pid) {
    const live = SBK.phase !== 'bet', now = Date.now();
    const games = SBK.slate.map((g, i) => ({ kind: g.kind, home: g.home, away: g.away, line: g.line, odds: g.odds, res: live ? SBK.res[i] : null }));
    let n = 0, pool = 0; for (const [, b] of SBK.bets) { n++; for (const x of b.list) pool += x.amt; }
    const b = pid ? SBK.bets.get(pid) : null;
    return { id: SBK.id, phase: SBK.phase, now, t0: SBK.t0, betMs: M.SB.BET_MS, liveMs: M.SB.LIVE_MS, endMs: M.SB.END_MS, games, count: n, pool, hist: SBK.hist.slice(0, 8), mine: b ? b.list : null };
  }
  const sbSend = () => io.to('sb').emit('sb.state', sbPublic());
  async function sbSettle() {
    for (const [pid, b] of Array.from(SBK.bets)) {
      if (closing) return;
      let back = 0, stake = 0; const lines = [];
      for (const x of b.list) { const g = SBK.slate[x.g], won = M.sbWins(x.pick, g, SBK.res[x.g]), pay = won ? Math.floor(x.amt * x.odds) : 0; stake += x.amt; back += pay; x.won = pay; lines.push(x); }
      let bank = null;
      if (back) bank = await withP(pid, () => store.add(pid, back));
      xp(pid, 3);
      if (back - stake >= 10000 && jackpot) jackpot(null, { name: b.name, game: 'sports', what: 'the Sportsbook', win: back - stake });
      SBK.bets.delete(pid);
      io.to('p:' + pid).emit('sb.paid', { id: SBK.id, back, stake, bank, list: lines });
    }
  }
  setInterval(() => {
    const t = Date.now();
    if (SBK.phase === 'bet' && t - SBK.t0 >= M.SB.BET_MS) {
      SBK.res = SBK.slate.map(g => M.playGame(g.kind, g.rh, g.ra, rnd)); SBK.phase = 'live'; SBK.t0 = t; sbSend(); return;
    }
    if (SBK.phase === 'live' && t - SBK.t0 >= M.SB.LIVE_MS + 1500) {
      SBK.phase = 'settling';
      SBK.hist.unshift({ id: SBK.id, games: SBK.slate.map((g, i) => ({ kind: g.kind, home: g.home, away: g.away, h: SBK.res[i].h, a: SBK.res[i].a, ot: SBK.res[i].ot })) }); SBK.hist.length = Math.min(SBK.hist.length, 10);
      sbSettle().catch(e => console.error('sb settle', e)).then(() => { SBK.phase = 'final'; SBK.t0 = Date.now(); sbSend(); });
      return;
    }
    if (SBK.phase === 'final' && t - SBK.t0 >= M.SB.END_MS) { SBK.id++; SBK.phase = 'bet'; SBK.t0 = t; SBK.slate = M.sbSlate(rnd); SBK.res = null; SBK.bets = new Map(); sbSend(); }
  }, 250).unref();

  function attach(socket) {
    REAL.attach(socket);
    const fail = (cb, msg) => cb && cb({ error: msg });
    const wrapP = fn => async (m, cb) => {
      try { if (!socket.pid) return fail(cb, 'signed_out'); const pid = socket.pid; await withP(pid, () => fn(m || {}, cb, pid)); }
      catch (e) { console.error('markets', e); fail(cb, 'Server problem, try again.'); }
    };
    const amtOf = v => { v = Math.floor(+v || 0); return v > 0 && v < 1e13 ? v : 0; };

    // ---- Chip Bank ----
    socket.on('bank.peek', wrapP(async (m, cb, pid) => {
      const r = await vaultNow(pid); if (!r) return fail(cb, 'signed_out');
      cb && cb(Object.assign(vaultView(r.v, r.p.bank), { paid: r.paid, days: r.days }));
    }));
    socket.on('bank.move', wrapP(async (m, cb, pid) => {
      const amt = amtOf(m.amt); if (!amt) return fail(cb, 'Enter an amount.');
      const r = await vaultNow(pid); if (!r) return fail(cb, 'signed_out');
      let v = r.v, bank;
      if (m.dir === 'in') {
        if (amt < M.BANK.MIN) return fail(cb, 'Deposit at least ' + M.BANK.MIN + ' chips.');
        bank = await store.add(pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        v = M.vaultDeposit(v, amt, Date.now());
      } else {
        if (amt > v.bal) return fail(cb, 'You only have ' + fmt(v.bal) + ' in the vault.');
        v = M.vaultWithdraw(v, amt); bank = await store.add(pid, amt);
      }
      await store.stat(pid, { vault: v, held: heldOf(Object.assign({}, r.st, { vault: v })) });
      cb && cb(Object.assign(vaultView(v, bank), { paid: r.paid, days: r.days, ok: true }));
    }));

    // ---- FELT Exchange ----
    socket.on('st.watch', wrapP(async (m, cb, pid) => {
      await exReady;
      if (m.on === false) { socket.leave('st'); return cb && cb({ ok: true }); }
      socket.join('st'); const p = await store.get(pid);
      cb && cb(Object.assign(exPublic(true), { me: portfolio((p && p.stats) || {}), orders: EX.ord[pid] || [], bank: p ? p.bank : 0 }));
    }));
    socket.on('st.trade', wrapP(async (m, cb, pid) => {
      await exReady;
      const s = M.BY_SYM[m.sym], n = Math.floor(+m.n || 0); if (!s) return fail(cb, 'Pick a stock.');
      if (!(n > 0 && n < 1e9)) return fail(cb, 'Enter how many shares.');
      const p = await store.get(pid); if (!p) return fail(cb, 'signed_out');
      const st = p.stats || {}, stocks = Object.assign({}, st.stocks || {}), price = EX.S.P[s.sym], h = Object.assign({ n: 0, cost: 0 }, stocks[s.sym] || {});
      let bank, chips;
      if (m.act === 'buy') {
        chips = M.buyCost(price, n); bank = await store.add(pid, -chips); if (bank == null) return fail(cb, 'Not enough chips: ' + n + ' ' + s.sym + ' costs ' + fmt(chips) + '.');
        h.n += n; h.cost += chips;
      } else if (m.act === 'sell') {
        if (n > h.n) return fail(cb, 'You only own ' + h.n + ' ' + s.sym + '.');
        chips = M.sellBack(price, n); const part = Math.round(h.cost * n / h.n); h.cost -= part; h.n -= n; bank = await store.add(pid, chips);
        const gain = chips - part; if (gain >= 10000 && jackpot) jackpot(socket, { name: p.name, game: 'stocks', what: 'the FELT Exchange · ' + s.sym, win: gain });
      } else return fail(cb, 'Buy or sell?');
      if (h.n > 0) stocks[s.sym] = h; else delete stocks[s.sym];
      await store.stat(pid, { stocks, held: heldOf(Object.assign({}, st, { stocks })) });
      xp(pid, 2);
      cb && cb({ ok: true, price, chips, bank, me: portfolio({ stocks }) });
    }));

    // candles for one stock: tf '1m' (last 4 hours) or '15m' (last 2 days)
    socket.on('st.chart', (m, cb) => { exReady.then(() => { const s = M.BY_SYM[m && m.sym]; if (!s) return cb && cb({ error: 'Pick a stock.' }); cb && cb({ sym: s.sym, tf: m.tf === '15m' ? '15m' : '1m', c: (m.tf === '15m' ? EX.S.c15 : EX.S.c1)[s.sym] }); }); });
    // limit orders: buy when it drops to a price, sell when it rises to a price, or a stop-loss that sells if it falls to a price
    socket.on('st.order', wrapP(async (m, cb, pid) => {
      await exReady;
      const s = M.BY_SYM[m.sym], n = Math.floor(+m.n || 0), px = Math.round(+m.px * 100) / 100, type = m.type; if (!s) return fail(cb, 'Pick a stock.');
      if (!['buy', 'sell', 'stop'].includes(type)) return fail(cb, 'Pick an order type.');
      if (!(n > 0 && n < 1e9)) return fail(cb, 'Enter how many shares.');
      if (!(px >= M.EX.MIN_PRICE && px < 1e9)) return fail(cb, 'Enter a price.');
      const list = EX.ord[pid] = EX.ord[pid] || []; if (list.length >= M.EX.ORDERS) return fail(cb, 'You can have ' + M.EX.ORDERS + ' open orders at once.');
      const now = EX.S.P[s.sym];
      if (type === 'buy' && px >= now) return fail(cb, 'A limit buy needs a price below now (' + now + '). Just buy instead.');
      if (type === 'sell' && px <= now) return fail(cb, 'A limit sell needs a price above now (' + now + '). Just sell instead.');
      if (type === 'stop' && px >= now) return fail(cb, 'A stop-loss needs a price below now (' + now + ').');
      const p = await store.get(pid); if (!p) return fail(cb, 'signed_out');
      const st = p.stats || {}; let bank = p.bank, esc = 0;
      if (type !== 'buy') { const h = (st.stocks || {})[s.sym]; const already = list.filter(o => o.sym === s.sym && o.type !== 'buy').reduce((a, o) => a + o.n, 0); if (!h || h.n < n + already) return fail(cb, 'You own ' + (h ? h.n : 0) + ' ' + s.sym + (already ? ' (' + already + ' already in orders)' : '') + '.'); }
      else { esc = M.buyCost(px, n); bank = await store.add(pid, -esc); if (bank == null) { if (!list.length) delete EX.ord[pid]; return fail(cb, 'Not enough chips: that order holds ' + fmt(esc) + '.'); } }
      list.push({ id: crypto.randomBytes(4).toString('hex'), sym: s.sym, type, n, px, esc, at: Date.now() });
      await store.stat(pid, { ordEsc: ordEsc(list), held: heldOf(Object.assign({}, st, { ordEsc: ordEsc(list) })) }); await saveOrders();
      cb && cb({ ok: true, bank, orders: list });
    }));
    socket.on('st.cancel', wrapP(async (m, cb, pid) => {
      const list = EX.ord[pid] || [], i = list.findIndex(o => o.id === m.id); if (i < 0) return fail(cb, 'That order already filled or was cancelled.');
      const o = list.splice(i, 1)[0]; const p = await store.get(pid); let bank = p ? p.bank : 0;
      if (o.type === 'buy' && o.esc) bank = await store.add(pid, o.esc);
      if (!list.length) delete EX.ord[pid];
      const st = (p && p.stats) || {}; await store.stat(pid, { ordEsc: ordEsc(list), held: heldOf(Object.assign({}, st, { ordEsc: ordEsc(list) })) }); await saveOrders();
      cb && cb({ ok: true, bank, orders: list });
    }));
    // test only: nudge a price so orders can be checked (FAIRPLAY_TEST=1 servers)
    if (process.env.FAIRPLAY_TEST === '1') socket.on('test.px', (m, cb) => { if (M.BY_SYM[m.sym]) EX.S.P[m.sym] = +m.px; cb && cb({ ok: true, P: EX.S.P[m.sym] }); });
    socket.on('st.floor', (m, cb) => { if (m && m.on === false) socket.leave('stfloor'); else socket.join('stfloor'); cb && cb({ ok: true }); });

    // ---- the big screens on the casino floor poll these (no sign-in, no subscription) ----
    socket.on('sb.peek', (m, cb) => { cb && cb(sbPublic()); });
    socket.on('st.peek', (m, cb) => { exReady.then(() => cb && cb(exPublic(false))); });
    // ---- Sportsbook ----
    socket.on('sb.watch', (m, cb) => { if (m && m.on === false) socket.leave('sb'); else socket.join('sb'); cb && cb(sbPublic(socket.pid)); });
    socket.on('sb.bet', wrapP(async (m, cb, pid) => {
      if (closing || SBK.phase !== 'bet' || Date.now() - SBK.t0 > M.SB.BET_MS - 500) return fail(cb, 'Betting is closed. The next games open soon.');
      const gi = Math.floor(+m.g), g = SBK.slate[gi]; if (!g) return fail(cb, 'Pick a game.');
      if (!M.sbPicks(g).includes(m.pick)) return fail(cb, 'Pick a side.');
      const amt = amtOf(m.amt); if (amt < M.SB.MIN) return fail(cb, 'Bets start at ' + M.SB.MIN + '.');
      const id = SBK.id, bank = await store.add(pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      if (SBK.phase !== 'bet' || SBK.id !== id) { await store.add(pid, amt); return fail(cb, 'Too late, the games started.'); }
      let b = SBK.bets.get(pid); if (!b) { const p = await store.get(pid); b = { name: p ? p.name : 'Player', list: [] }; SBK.bets.set(pid, b); }
      if (b.list.length >= 30) { await store.add(pid, amt); return fail(cb, 'That’s a full bet slip for these games.'); }
      b.list.push({ g: gi, pick: m.pick, amt, odds: g.odds[m.pick] });
      cb && cb({ ok: true, bank, mine: b.list, id });
    }));
  }
  // on sign-in: collect any interest the vault earned while you were away (the UI shows a toast)
  async function onSignIn(pid) {
    const r = await withP(pid, () => vaultNow(pid)); if (r && r.paid) io.to('p:' + pid).emit('bank.paid', { paid: r.paid, days: r.days, bal: r.v.bal });
  }
  return { attach, onSignIn, sbState: () => sbPublic(), exState: () => exPublic(false), real: REAL };
};
