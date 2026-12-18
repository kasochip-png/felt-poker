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
  if (process.env.MARKETS_FAST === '1') { M.SB.BET_MS = 15000; M.SB.LIVE_MS = 5000; M.SB.END_MS = 2000; M.BANK.DAY = 4000; }
  const xp = (pid, n) => addXP ? addXP(pid, n, true) : null;
  const heldOf = (vault, stocks) => { let h = M.vaultClean(vault).bal; for (const k in (stocks || {})) h += Math.max(0, Math.round(+stocks[k].cost || 0)); return h; };

  /* ---------------- Chip Bank ---------------- */
  // bring the vault up to date and save any interest (call inside withP)
  async function vaultNow(pid) {
    const p = await store.get(pid); if (!p) return null;
    const st = p.stats || {}, r = M.vaultAccrue(st.vault, Date.now());
    if (r.paid) await store.stat(pid, { vault: r.v, held: heldOf(r.v, st.stocks) });
    return { p, st, v: r.v, paid: r.paid, days: r.days };
  }
  function vaultView(v, bank) {
    const now = Date.now(), next = v.bal && v.t ? Math.max(0, v.t + M.BANK.DAY - now) : 0;
    return { bal: v.bal, low: v.low, earned: v.earned, next, nextPay: v.bal ? M.interestOn(Math.min(v.low, v.bal)) : 0, rate: M.BANK.TIERS, max: M.MAX_DAILY, bank };
  }

  /* ---------------- FELT Exchange ---------------- */
  const EX = { P: {}, open: {}, hist: {}, news: [], lastHist: 0, dirty: false };
  M.STOCKS.forEach(s => { EX.P[s.sym] = s.base; EX.open[s.sym] = s.base; EX.hist[s.sym] = []; });
  const exReady = (store.kvGet ? store.kvGet('stocks').then(v => {
    if (!v || !v.P) return;
    for (const s of M.STOCKS) if (v.P[s.sym] > 0) { EX.P[s.sym] = v.P[s.sym]; EX.open[s.sym] = (v.open || {})[s.sym] || v.P[s.sym]; EX.hist[s.sym] = ((v.hist || {})[s.sym] || []).slice(-M.EX.HIST); }
    EX.news = (v.news || []).slice(0, 8);
  }) : Promise.resolve()).catch(e => console.error('stocks load', e.message));
  const exPublic = full => ({ P: EX.P, open: EX.open, news: EX.news.slice(0, 6), t: Date.now(), hist: full ? EX.hist : undefined });
  let nextNews = Date.now() + 120e3 + rnd(180e3), exDay = new Date().getUTCDate();
  setInterval(() => {
    const t = Date.now();
    for (const s of M.STOCKS) EX.P[s.sym] = M.stockStep(EX.P[s.sym], s, rnd);
    if (t >= nextNews) {   // surprise headline: the jump and the headline land at the same moment (nobody can trade ahead of it)
      nextNews = t + 150e3 + rnd(240e3);
      const n = M.stockNews(rnd); EX.P[n.sym] = Math.max(M.EX.MIN_PRICE, Math.round(EX.P[n.sym] * n.f * 100) / 100);
      EX.news.unshift({ sym: n.sym, up: n.up, pct: Math.round((n.f - 1) * 100), text: n.text, at: t }); EX.news.length = Math.min(EX.news.length, 8);
      io.to('st').emit('st.news', EX.news[0]);
    }
    if (t - EX.lastHist >= M.EX.HIST_MS) { EX.lastHist = t; for (const s of M.STOCKS) { const h = EX.hist[s.sym]; h.push(EX.P[s.sym]); if (h.length > M.EX.HIST) h.shift(); } EX.dirty = true; }
    const d = new Date(t).getUTCDate(); if (d !== exDay) { exDay = d; for (const s of M.STOCKS) EX.open[s.sym] = EX.P[s.sym]; }   // "today" % change resets daily
    io.to('st').emit('st.tick', exPublic(false));
  }, M.EX.TICK).unref();
  setInterval(() => { if (!EX.dirty || !store.kvSet) return; EX.dirty = false; store.kvSet('stocks', { P: EX.P, open: EX.open, hist: EX.hist, news: EX.news }).catch(e => console.error('stocks save', e.message)); }, 60e3).unref();
  function portfolio(st) {
    const out = {}; let value = 0, cost = 0;
    for (const k in (st.stocks || {})) { const h = st.stocks[k]; if (!h || !(h.n > 0) || !EX.P[k]) continue; const val = M.sellBack(EX.P[k], h.n); out[k] = { n: h.n, cost: h.cost, value: val }; value += val; cost += h.cost; }
    return { hold: out, value, cost };
  }

  /* ---------------- Sportsbook ---------------- */
  const SBK = { id: 1, phase: 'bet', t0: Date.now(), slate: M.sbSlate(rnd), res: null, bets: new Map(), hist: [] };
  // bets live in memory while a slate runs. When the server is told to stop (a deploy), it refunds every open slip first.
  let closing = false;
  process.once('SIGTERM', () => {
    closing = true; const jobs = [];
    for (const [pid, b] of SBK.bets) { const amt = b.list.reduce((a, x) => a + (x.won == null ? x.amt : 0), 0); if (amt > 0) jobs.push(withP(pid, () => store.add(pid, amt)).catch(() => {})); }
    SBK.bets.clear();
    Promise.race([Promise.all(jobs), new Promise(r => setTimeout(r, 8000))]).then(() => { if (jobs.length) console.log('sportsbook: refunded ' + jobs.length + ' open slips before shutdown'); process.exit(0); });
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
      await store.stat(pid, { vault: v, held: heldOf(v, r.st.stocks) });
      cb && cb(Object.assign(vaultView(v, bank), { paid: r.paid, days: r.days, ok: true }));
    }));

    // ---- FELT Exchange ----
    socket.on('st.watch', wrapP(async (m, cb, pid) => {
      await exReady;
      if (m.on === false) { socket.leave('st'); return cb && cb({ ok: true }); }
      socket.join('st'); const p = await store.get(pid);
      cb && cb(Object.assign(exPublic(true), { stocks: M.STOCKS, me: portfolio((p && p.stats) || {}), bank: p ? p.bank : 0 }));
    }));
    socket.on('st.trade', wrapP(async (m, cb, pid) => {
      await exReady;
      const s = M.BY_SYM[m.sym], n = Math.floor(+m.n || 0); if (!s) return fail(cb, 'Pick a stock.');
      if (!(n > 0 && n < 1e9)) return fail(cb, 'Enter how many shares.');
      const p = await store.get(pid); if (!p) return fail(cb, 'signed_out');
      const st = p.stats || {}, stocks = Object.assign({}, st.stocks || {}), price = EX.P[s.sym], h = Object.assign({ n: 0, cost: 0 }, stocks[s.sym] || {});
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
      const vault = st.vault; await store.stat(pid, { stocks, held: heldOf(vault, stocks) });
      xp(pid, 2);
      cb && cb({ ok: true, price, chips, bank, me: portfolio({ stocks }) });
    }));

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
  return { attach, onSignIn, sbState: () => sbPublic(), exState: () => exPublic(false) };
};
