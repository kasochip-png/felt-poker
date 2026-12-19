// FELT Sportsbook, real games: real teams and real schedules from ESPN's public scoreboard feed (no key needed),
// play chips only. Odds come from the feed's sportsbook lines (vig removed, then our own 6% edge); bets lock at kickoff
// and settle when the game goes final. Postponed / cancelled games and exact pushes give the stake back.
// Slips are saved in felt_kv 'sbreal' (survive restarts and deploys). Every bank change runs inside withP(pid).
// stats.sbOpen = the stakes of your open slips (counts as held chips, like the vault, so a big slip can't fake "broke").
// Turn off with SPORTS_REAL=0. Pure helpers (parse, odds, grading) are exported for tests: node e2e/sports-real-test.js
const crypto = require('crypto');

const BASE = 'https://site.api.espn.com/apis/site/v2/sports/';
const LEAGUES = [
  { id: 'nfl', path: 'football/nfl', name: 'NFL', sport: 'football', icon: '🏈', sd: 13.5 },
  { id: 'nba', path: 'basketball/nba', name: 'NBA', sport: 'hoops', icon: '🏀', sd: 12 },
  { id: 'nhl', path: 'hockey/nhl', name: 'NHL', sport: 'hockey', icon: '🏒', sd: 0 },
  { id: 'cfb', path: 'football/college-football', name: 'College Football', sport: 'football', icon: '🏈', sd: 15 },
  { id: 'cbb', path: 'basketball/mens-college-basketball', name: 'College Hoops', sport: 'hoops', icon: '🏀', sd: 11 },
  { id: 'epl', path: 'soccer/eng.1', name: 'Premier League', sport: 'soccer', icon: '⚽', sd: 0, draw: true },
  { id: 'ucl', path: 'soccer/uefa.champions', name: 'Champions League', sport: 'soccer', icon: '⚽', sd: 0, draw: true },
  { id: 'mlb', path: 'baseball/mlb', name: 'MLB', sport: 'baseball', icon: '⚾', sd: 0 }
];
const LG = {}; LEAGUES.forEach(l => { LG[l.id] = l; });
const R = { EDGE: 0.06, MIN: 10, LOCK_MS: 60e3, PER_LEAGUE: 16, MAX_SLIPS: 40, DONE_KEEP: 20 };

/* ---------------- pure helpers ---------------- */
const num = v => { if (v == null || v === '') return null; if (typeof v === 'number') return isFinite(v) ? v : null; const s = String(v).trim().replace(/^[ou]/i, ''); if (/^even$/i.test(s)) return 100; const n = parseFloat(s); return isFinite(n) ? n : null; };
// American odds -> implied probability (with the book's vig still in)
const amProb = a => a == null || a === 0 ? null : a > 0 ? 100 / (a + 100) : -a / (-a + 100);
const decOf = p => !(p > 0 && p < 1) ? 0 : Math.max(1.05, Math.floor((1 - R.EDGE) / p * 100) / 100);
const phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
function erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
const hex = c => /^[0-9a-f]{6}$/i.test(c || '') ? '#' + c : null;

// one ESPN event -> our event (or null if it's not usable)
function parseEvent(e, lg) {
  try {
    const c = (e.competitions || [])[0]; if (!c) return null;
    const side = w => (c.competitors || []).find(x => x.homeAway === w);
    const H = side('home'), A = side('away'); if (!H || !A || !H.team || !A.team) return null;
    const st = (e.status || c.status || {}).type || {};
    const team = x => ({ name: x.team.displayName || x.team.name || '?', short: x.team.shortDisplayName || x.team.name || x.team.abbreviation || '?', abbr: x.team.abbreviation || '', col: hex(x.team.color) || '#33415c', alt: hex(x.team.alternateColor) || '#ffffff', sc: num(x.score), rec: ((x.records || [])[0] || {}).summary || '' });
    const ev = { id: String(e.id), lg: lg.id, t: Date.parse(e.date || c.date), name: e.shortName || e.name || '', home: team(H), away: team(A),
      state: st.state || 'pre', done: !!st.completed, stName: st.name || '', detail: st.shortDetail || st.detail || '', odds: null };
    ev.cancel = /POSTPONED|CANCELED|CANCELLED|SUSPENDED|FORFEIT/.test(ev.stName) && !ev.done;
    if (!isFinite(ev.t)) return null;
    ev.odds = parseOdds((c.odds || [])[0], ev, lg);
    return ev;
  } catch (err) { return null; }
}
// the feed's line -> our decimal odds for moneyline (home/away/draw), spread (sh/sa at line) and total (over/under at line)
function parseOdds(o, ev, lg) {
  if (!o) return null;
  const ml = (k, side) => { const a = o[k] && num(o[k].moneyLine); if (a != null) return a; const m = o.moneyline && o.moneyline[side]; return m ? num((m.close || m.current || m.open || {}).odds) : null; };
  let mh = ml('homeTeamOdds', 'home'), ma = ml('awayTeamOdds', 'away'), md = o.drawOdds ? num(o.drawOdds.moneyLine) : (o.moneyline && o.moneyline.draw ? num((o.moneyline.draw.close || o.moneyline.draw.open || {}).odds) : null);
  // home spread: from "details" like "PHI -3.5" (the favorite and its line), else the pointSpread block
  let sp = null; const d = String(o.details || '').trim(), m = d.match(/^([A-Za-z0-9&.' -]+?)\s+([+-]?\d+(\.\d+)?)$/);
  if (/^even$|^pk$|^pick/i.test(d)) sp = 0;
  else if (m) { const ab = m[1].trim().toUpperCase(), v = parseFloat(m[2]); if (ab === ev.home.abbr.toUpperCase()) sp = v; else if (ab === ev.away.abbr.toUpperCase()) sp = -v; }
  if (sp == null && o.pointSpread && o.pointSpread.home) sp = num((o.pointSpread.home.close || o.pointSpread.home.open || {}).line);
  let tot = num(o.overUnder); if (tot == null && o.total && o.total.over) tot = num((o.total.over.close || o.total.over.open || {}).line);
  const out = {};
  let ph = amProb(mh), pa = amProb(ma), pd = lg.draw ? amProb(md) : 0;
  if (ph && pa && (!lg.draw || pd)) { const s = ph + pa + (pd || 0); ph /= s; pa /= s; pd = (pd || 0) / s; }
  else if (sp != null && lg.sd && !lg.draw) { ph = phi(-sp / lg.sd); pa = 1 - ph; pd = 0; }   // no moneyline: estimate from the spread
  else { ph = pa = null; }
  if (ph) { out.home = decOf(ph); out.away = decOf(pa); if (lg.draw) out.draw = decOf(pd); }
  if (sp != null && isFinite(sp) && Math.abs(sp) < 80) { out.spread = sp; out.sh = decOf(0.5); out.sa = decOf(0.5); }
  if (tot != null && tot > 0 && tot < 500) { out.total = tot; out.over = decOf(0.5); out.under = decOf(0.5); }
  out.src = (o.provider && o.provider.name) || 'line';
  return Object.keys(out).length > 1 ? out : null;
}
// grade a slip against a final game: 'win' | 'lose' | 'push'
function grade(slip, ev) {
  if (ev.cancel) return 'push';
  const h = ev.home.sc, a = ev.away.sc; if (h == null || a == null) return null;
  const p = slip.pick;
  if (p === 'home') return h > a ? 'win' : h === a && !LG[ev.lg].draw ? 'push' : 'lose';
  if (p === 'away') return a > h ? 'win' : h === a && !LG[ev.lg].draw ? 'push' : 'lose';
  if (p === 'draw') return h === a ? 'win' : 'lose';
  if (p === 'sh' || p === 'sa') { const m = (h - a) + slip.line; if (m === 0) return 'push'; return (p === 'sh') === (m > 0) ? 'win' : 'lose'; }   // line = home spread
  if (p === 'over' || p === 'under') { const t = h + a; if (t === slip.line) return 'push'; return (p === 'over') === (t > slip.line) ? 'win' : 'lose'; }
  return null;
}
const ymd = t => { const d = new Date(t); return d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, '0') + String(d.getUTCDate()).padStart(2, '0'); };

/* ---------------- the live service ---------------- */
function service({ io, store, withP, addXP, jackpot }) {
  const ON = process.env.SPORTS_REAL !== '0' && typeof fetch === 'function';
  const S = { ev: {}, at: 0, ok: false, err: '', slips: [], done: {}, ready: null, busy: false, paying: 0 };
  const fmt = n => Math.round(n).toLocaleString('en-US');
  S.ready = (store.kvGet ? store.kvGet('sbreal') : Promise.resolve(null)).then(v => { if (v) { S.slips = v.slips || []; S.done = v.done || {}; } }).catch(e => console.error('sbreal load', e.message));
  const save = () => store.kvSet ? store.kvSet('sbreal', { slips: S.slips, done: S.done }).catch(e => console.error('sbreal save', e.message)) : Promise.resolve();
  async function getJSON(url) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 12e3);
    try { const r = await fetch(url, { signal: ac.signal, headers: { 'user-agent': 'felt-sportsbook/1.0' } }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    finally { clearTimeout(to); }
  }
  async function pullLeague(lg, dates) {
    const j = await getJSON(BASE + lg.path + '/scoreboard?limit=100' + (dates ? '&dates=' + dates : '') + (lg.id === 'cbb' ? '&groups=50' : ''));
    return (j.events || []).map(e => parseEvent(e, lg)).filter(Boolean);
  }
  async function refresh() {
    if (!ON || S.busy) return; S.busy = true;
    try {
      const now = Date.now(), win = ymd(now - 12 * 3600e3) + '-' + ymd(now + 4 * 24 * 3600e3), seen = {}; let good = 0, lastErr = '';
      for (const lg of LEAGUES) {
        try { const list = await pullLeague(lg, win); good++; for (const e of list) { S.ev[e.id] = e; seen[e.id] = 1; } }
        catch (e) { lastErr = lg.name + ': ' + e.message; }
      }
      // games with open slips that fell out of the window: look them up on their own day
      const need = {}; for (const s of S.slips) if (!seen[s.ev]) need[s.lg + '|' + ymd(s.t)] = 1;
      for (const k of Object.keys(need)) { const [lgId, d] = k.split('|'); try { for (const e of await pullLeague(LG[lgId], d)) S.ev[e.id] = e; } catch (e) { lastErr = e.message; } }
      // forget old games nobody bet on
      for (const id of Object.keys(S.ev)) { const e = S.ev[id]; if (e.t < now - 2 * 24 * 3600e3 && !S.slips.some(s => s.ev === id)) delete S.ev[id]; }
      S.ok = good > 0; S.err = good ? '' : lastErr; S.at = now;
      await settle();
      io.to('sbr').emit('sbr.board', board(null));
    } catch (e) { console.error('sbreal refresh', e.message); S.err = e.message; }
    finally { S.busy = false; }
  }
  async function settle() {
    const byPid = {};
    for (const s of S.slips) { const e = S.ev[s.ev]; if (!e || !(e.done || e.cancel)) continue; const g = grade(s, e); if (!g) continue; (byPid[s.pid] = byPid[s.pid] || []).push([s, g, e]); }
    for (const pid of Object.keys(byPid)) {
      S.paying++;
      try {
        await withP(pid, async () => {
          let back = 0, stake = 0; const lines = [];
          for (const [s, g, e] of byPid[pid]) {
            const i = S.slips.indexOf(s); if (i < 0) continue;
            const pay = g === 'win' ? Math.floor(s.amt * s.odds) : g === 'push' ? s.amt : 0;
            back += pay; stake += s.amt; S.slips.splice(i, 1);
            const r = Object.assign({}, s, { res: g, pay, score: e.away.abbr + ' ' + e.away.sc + ' – ' + e.home.abbr + ' ' + e.home.sc, at2: Date.now() });
            lines.push(r); (S.done[pid] = S.done[pid] || []).unshift(r); S.done[pid].length = Math.min(S.done[pid].length, R.DONE_KEEP);
          }
          if (!lines.length) return;
          let bank = null; if (back) bank = await store.add(pid, back);
          await syncOpen(pid);
          await save();
          if (addXP) addXP(pid, 3 * lines.length, true);
          const name = lines[0].name;
          if (back - stake >= 10000 && jackpot) jackpot(null, { name, game: 'sports', what: 'the Sportsbook (' + lines[0].title + ')', win: back - stake });
          io.to('p:' + pid).emit('sbr.paid', { back, stake, bank, list: lines });
        });
      } catch (e) { console.error('sbreal settle', e.message); }
      finally { S.paying--; }
    }
  }
  // stats.sbOpen = open stakes; held = everything parked (the caller passes heldOf)
  let heldOf = null;
  async function syncOpen(pid) {
    const open = S.slips.filter(s => s.pid === pid).reduce((a, s) => a + s.amt, 0), p = await store.get(pid); if (!p) return;
    const st = Object.assign({}, p.stats || {}, { sbOpen: open });
    await store.stat(pid, { sbOpen: open, held: heldOf ? heldOf(st) : (p.stats || {}).held });
  }
  // what the screen shows: games from now back 12 h and ahead 4 days, soonest first, per league
  function board(pid) {
    const now = Date.now(), out = [];
    for (const lg of LEAGUES) {
      const L = Object.values(S.ev).filter(e => e.lg === lg.id && (e.state !== 'post' || now - e.t < 18 * 3600e3)).sort((a, b) => (a.state === 'in' ? -1 : 0) - (b.state === 'in' ? -1 : 0) || a.t - b.t).slice(0, R.PER_LEAGUE);
      for (const e of L) out.push(Object.assign({}, e, { open: canBet(e, now) }));
    }
    const mine = pid ? S.slips.filter(s => s.pid === pid) : null;
    return { on: ON || process.env.FAIRPLAY_TEST === '1', ok: S.ok || Object.keys(S.ev).length > 0, err: S.err, at: S.at, now, leagues: LEAGUES.map(l => ({ id: l.id, name: l.name, icon: l.icon, draw: !!l.draw })), events: out, mine, done: pid ? (S.done[pid] || []).slice(0, 10) : null };
  }
  const canBet = (e, now) => !!(e && e.state === 'pre' && !e.cancel && e.odds && e.t - (now || Date.now()) > R.LOCK_MS);
  function lineOf(e, pick) { const o = e.odds || {}; if (pick === 'sh' || pick === 'sa') return o.spread; if (pick === 'over' || pick === 'under') return o.total; return null; }
  function titleOf(e, pick, line) {
    const L = LG[e.lg], sg = v => (v > 0 ? '+' : '') + v;
    if (pick === 'home') return e.home.name + ' to win'; if (pick === 'away') return e.away.name + ' to win'; if (pick === 'draw') return e.away.short + ' vs ' + e.home.short + ' draw';
    if (pick === 'sh') return e.home.name + ' ' + sg(line); if (pick === 'sa') return e.away.name + ' ' + sg(-line);
    return (pick === 'over' ? 'Over ' : 'Under ') + line + ' · ' + e.away.short + ' @ ' + e.home.short + (L ? '' : '');
  }
  function attach(socket) {
    const fail = (cb, msg) => cb && cb({ error: msg });
    // test only: put made-up ESPN-shaped events on the board, then settle (FAIRPLAY_TEST=1 servers)
    if (process.env.FAIRPLAY_TEST === '1') socket.on('test.sbr', async (m, cb) => { await S.ready; for (const r of (m.raw || [])) { const e = parseEvent(r, LG[m.lg || 'nfl']); if (e) S.ev[e.id] = e; } await settle(); cb && cb(board(socket.pid)); });
    socket.on('sbr.watch', async (m, cb) => {
      await S.ready; if (m && m.on === false) socket.leave('sbr'); else socket.join('sbr');
      if (ON && Date.now() - S.at > 90e3) refresh();
      cb && cb(board(socket.pid));
    });
    socket.on('sbr.peek', async (m, cb) => { await S.ready; if (ON && Date.now() - S.at > 90e3) refresh(); cb && cb(board(null)); });
    socket.on('sbr.bet', async (m, cb) => {
      try {
        if (!socket.pid) return fail(cb, 'signed_out'); await S.ready;
        const pid = socket.pid, e = S.ev[String(m && m.ev)];
        if (!e) return fail(cb, 'That game is not on the board.');
        if (!canBet(e)) return fail(cb, 'Betting on this game is closed.');
        const pick = m.pick, o = e.odds, odds = o[pick];
        if (!['home', 'away', 'draw', 'sh', 'sa', 'over', 'under'].includes(pick) || !(odds > 1)) return fail(cb, 'Pick a side.');
        const line = lineOf(e, pick);
        if ((m.odds && Math.abs(m.odds - odds) > 0.001) || (m.line != null && line != null && m.line !== line)) return cb && cb({ error: 'The line moved. Check the new odds.', board: board(pid) });
        const amt = Math.floor(+m.amt || 0); if (!(amt >= R.MIN && amt < 1e13)) return fail(cb, 'Bets start at ' + R.MIN + '.');
        await withP(pid, async () => {
          if (S.slips.filter(s => s.pid === pid).length >= R.MAX_SLIPS) return fail(cb, 'You have ' + R.MAX_SLIPS + ' open bets. Wait for some to finish.');
          const p = await store.get(pid); if (!p) return fail(cb, 'signed_out');
          const bank = await store.add(pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
          const slip = { id: crypto.randomBytes(5).toString('hex'), pid, name: p.name, ev: e.id, lg: e.lg, t: e.t, pick, line, odds, amt, at: Date.now(), title: titleOf(e, pick, line), match: e.away.short + ' @ ' + e.home.short };
          S.slips.push(slip); await save(); await syncOpen(pid);
          cb && cb({ ok: true, bank, slip, mine: S.slips.filter(s => s.pid === pid) });
        });
      } catch (err) { console.error('sbr.bet', err); fail(cb, 'Server problem, try again.'); }
    });
  }
  // poll: every 2 minutes, every 45 s while any game on the board is live
  if (ON) {
    setTimeout(refresh, 3000).unref();
    let last = 0;
    setInterval(() => { const live = Object.values(S.ev).some(e => e.state === 'in'); if (Date.now() - last >= (live ? 45e3 : 120e3)) { last = Date.now(); refresh(); } }, 15e3).unref();
  }
  // on deploy: wait for payouts in flight (slips themselves are saved and settle after the restart)
  (global.feltStop = global.feltStop || []).push(async () => { for (let i = 0; i < 50 && S.paying; i++) await new Promise(r => setTimeout(r, 100)); await save(); });
  return { attach, board, refresh, setHeld: f => { heldOf = f; }, S, _inject: list => { for (const e of list) S.ev[e.id] = e; }, settle };
}

module.exports = { service, parseEvent, parseOdds, grade, LEAGUES, R, decOf, amProb };
