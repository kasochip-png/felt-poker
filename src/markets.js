// FELT money district: shared, pure rules for the Chip Bank (daily interest), the FELT Exchange (play-money stocks)
// and the Sportsbook (simulated games between made-up teams). Used by the server (real chips) and the browser (display).
// Every random draw takes rnd(n) -> a uniform whole number from 0 to n-1 (crypto on the server).
(function (root) {
  /* ===================== CHIP BANK =====================
     Interest pays once every 24 hours on the LOWEST balance the vault had during that day, so money has to sit a full day
     to earn (no depositing a minute before payday). Tiered so it can't snowball the economy:
       10% on the first 10,000 · 5% on the next 40,000 · 1% on the next 450,000 · nothing above 500,000  => at most 7,500 a day.
     Interest is added when you visit the bank (or sign in) and keeps up to 3 missed days, so you have to come back for it. */
  var DAY = 24 * 3600e3;
  var BANK = { DAY: DAY, TIERS: [[10000, 0.10], [50000, 0.05], [500000, 0.01]], KEEP_DAYS: 3, MIN: 10 };
  function interestOn(bal) {
    var i = 0, lo = 0;
    for (var k = 0; k < BANK.TIERS.length; k++) { var hi = BANK.TIERS[k][0]; if (bal > lo) i += (Math.min(bal, hi) - lo) * BANK.TIERS[k][1]; lo = hi; }
    return Math.floor(i);
  }
  var MAX_DAILY = interestOn(1e15);
  function vaultClean(v) { v = v || {}; return { bal: Math.max(0, Math.floor(+v.bal || 0)), low: Math.max(0, Math.floor(+v.low || 0)), t: +v.t || 0, earned: Math.max(0, Math.floor(+v.earned || 0)), last: v.last || null }; }
  // bring a vault up to date: pays every full day since v.t (at most KEEP_DAYS of them). Returns { v, paid, days }
  function vaultAccrue(v, now) {
    v = vaultClean(v); var paid = 0, days = 0;
    if (!v.bal || !v.t) return { v: v, paid: 0, days: 0 };
    while (now - v.t >= BANK.DAY) {
      if (days < BANK.KEEP_DAYS) { var i = interestOn(Math.min(v.low, v.bal)); v.bal += i; paid += i; days++; }
      v.t += BANK.DAY; v.low = v.bal;
      if (now - v.t > BANK.DAY * 30) { v.t = now; break; }   // long gone: just restart the clock
    }
    if (paid) { v.earned += paid; v.last = { amt: paid, at: now, days: days }; }
    return { v: v, paid: paid, days: days };
  }
  function vaultDeposit(v, amt, now) { v = vaultClean(v); if (!v.bal) { v.t = now; v.low = amt; } v.bal += amt; return v; }
  function vaultWithdraw(v, amt) { v = vaultClean(v); v.bal -= amt; v.low = Math.min(v.low, v.bal); if (!v.bal) { v.t = 0; v.low = 0; } return v; }

  /* ===================== FELT EXCHANGE (play-money stocks) =====================
     Made-up companies. Prices move every TICK ms as a fair random walk (no drift: on average a share is worth what you paid),
     with surprise news that jumps one stock up or down. Your trades never move the price. Buying and selling each cost a 0.5% fee. */
  var STOCKS = [
    { sym: 'FELT', name: 'FELT Casino Corp', base: 250, vol: 0.0015, col: '#e9bd55' },
    { sym: 'ROKT', name: 'Blast Off Rocketry', base: 120, vol: 0.003, col: '#ff7a3d' },
    { sym: 'MOON', name: 'Moonshot Memes', base: 15, vol: 0.005, col: '#c38cff' },
    { sym: 'TACO', name: 'Taco Tuesday Inc', base: 60, vol: 0.002, col: '#ffcf4a' },
    { sym: 'PIXL', name: 'Pixel Arcade Holdings', base: 90, vol: 0.002, col: '#5fb0ff' },
    { sym: 'SNOW', name: 'Snow Day Industries', base: 40, vol: 0.0025, col: '#bfe9ff' },
    { sym: 'SLCE', name: 'Slice Pizza Co', base: 75, vol: 0.002, col: '#ff6b6b' },
    { sym: 'BVLT', name: 'Big Vault Bank', base: 500, vol: 0.0008, col: '#3ddc84' }
  ];
  var EX = { TICK: 5000, FEE: 0.005, HIST: 240, HIST_MS: 30000, MIN_PRICE: 1 };
  var BY_SYM = {}; STOCKS.forEach(function (s) { BY_SYM[s.sym] = s; });
  function gauss(rnd) { var u = (rnd(1e9) + 1) / (1e9 + 1), v = (rnd(1e9) + 1) / (1e9 + 1); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  // one tick for one price (prices are kept to the cent; martingale: E[next] = price)
  function stockStep(p, s, rnd) {
    var z = gauss(rnd), n = p * Math.exp(s.vol * z - s.vol * s.vol / 2);
    if (n > s.base * 20) n = p;   // runaway guard
    return Math.max(EX.MIN_PRICE, Math.round(n * 100) / 100);
  }
  // headline news: one stock jumps up or down by the same factor either way on average (u and 2-u)
  var NEWS_UP = ['{n} smashes its earnings', '{n} signs a mystery deal', 'Kids everywhere want {n}', '{n} goes viral', '{n} beats every forecast'];
  var NEWS_DN = ['{n} misses its earnings', '{n} recalls a product', '{n} CEO caught napping', 'Analysts downgrade {n}', '{n} warehouse floods'];
  function stockNews(rnd) {
    var s = STOCKS[rnd(STOCKS.length)], big = 0.04 + rnd(13) / 100, up = rnd(2) === 1, f = up ? 1 + big : 1 - big;
    var L = up ? NEWS_UP : NEWS_DN; return { sym: s.sym, f: f, up: up, text: L[rnd(L.length)].replace('{n}', s.name) };
  }
  function buyCost(price, n) { var c = price * n; return Math.ceil(c + Math.max(1, c * EX.FEE)); }
  function sellBack(price, n) { var c = price * n; return Math.max(0, Math.floor(c - Math.max(1, c * EX.FEE))); }

  /* ===================== SPORTSBOOK (simulated games) =====================
     Every slate has one football, one basketball and one soccer game between made-up teams. Odds come from simulating
     the same game model thousands of times; the payout keeps a 6% house edge (like a real book's vig).
     Bets: either team to win (soccer can also end in a draw), or total points over / under the line. */
  var SPORTS = {
    football: { name: 'Football', league: 'FFL', teams: ['Iron Bison', 'Lake Loons', 'Desert Coyotes', 'Harbor Krakens', 'Thunder Moose', 'Metro Pigeons', 'Polar Penguins', 'Canyon Rattlers', 'Prairie Dogs', 'Storm Yetis'], draw: false },
    hoops: { name: 'Basketball', league: 'FBA', teams: ['Sky Hawks', 'Neon Llamas', 'Frost Giants', 'Road Runners', 'Velvet Foxes', 'Rocket Raccoons', 'Night Owls', 'Lava Lizards', 'Cosmic Comets', 'Disco Dolphins'], draw: false },
    soccer: { name: 'Soccer', league: 'FELT Cup', teams: ['FC Felt', 'Dynamo Dice', 'Real Royal Flush', 'Athletic Aces', 'Sporting Chips', 'Inter Jackpot', 'United Rollers', 'Club Bluff', 'Racing Reds', 'Olympic Blinds'], draw: true }
  };
  var SB = { KINDS: ['football', 'hoops', 'soccer'], BET_MS: 90000, LIVE_MS: 60000, END_MS: 12000, EDGE: 0.06, MIN: 10, MAX: 1e12, SIMS: 8000 };
  function poisson(lam, rnd) { var L = Math.exp(-lam), k = 0, p = 1; do { k++; p *= (rnd(1e9) + 0.5) / 1e9; } while (p > L && k < 60); return k - 1; }
  // play one game: returns { h, a, ot, ev: [[t, side(0 home / 1 away), pts], ...] } with t in 0..1 (overtime goes past 1)
  function playGame(kind, rh, ra, rnd, lite) {
    var ev = [], h = 0, a = 0, ot = false, i;
    function put(side, pts, t) { if (side) a += pts; else h += pts; if (!lite) ev.push([t, side, pts]); }
    var T = function () { return rnd(10000) / 10000; };
    if (kind === 'football') {
      for (var side = 0; side < 2; side++) { var r = side ? ra : rh, n = poisson(Math.max(0.6, 3.4 + r * 0.9 + (side ? 0 : 0.2)), rnd); for (i = 0; i < n; i++) put(side, rnd(100) < 58 ? 7 : 3, T()); }
      if (h === a) { ot = true; var ph = 1 / (1 + Math.exp(-(rh - ra) * 0.9)); put(rnd(1000) < ph * 1000 ? 0 : 1, rnd(2) ? 3 : 6, 1.05); }
    } else if (kind === 'hoops') {
      for (var s2 = 0; s2 < 2; s2++) { var r2 = s2 ? ra : rh, tot = Math.max(70, Math.round(104 + r2 * 6 + (s2 ? 0 : 1.5) + gauss(rnd) * 10)), got = 0;
        while (got < tot) { var pts = Math.min(tot - got, [2, 2, 2, 3, 3, 1][rnd(6)]); got += pts; put(s2, pts, T()); } }
      while (h === a) { ot = true; var ph2 = 1 / (1 + Math.exp(-(rh - ra) * 0.6)), w = rnd(1000) < ph2 * 1000 ? 0 : 1, extra = 6 + rnd(8); put(w, extra + 1 + rnd(5), 1.02 + rnd(8) / 100); put(1 - w, extra, 1.01 + rnd(8) / 100); }
    } else {
      var gh = poisson(Math.max(0.3, 1.45 + rh * 0.35), rnd), ga = poisson(Math.max(0.3, 1.2 + ra * 0.35), rnd);
      for (i = 0; i < gh; i++) put(0, 1, T()); for (i = 0; i < ga; i++) put(1, 1, T());
    }
    if (!lite) ev.sort(function (x, y) { return x[0] - y[0]; });
    return { h: h, a: a, ot: ot, ev: ev };
  }
  // the odds only need a fast generator for the thousands of practice games (the real game always uses rnd)
  function fast(n) { return Math.floor(Math.random() * n); }
  function oddsOf(p) { if (!(p > 0)) return 0; return Math.max(1.05, Math.floor((1 - SB.EDGE) / p * 100) / 100); }
  // a new game: random matchup and form, probabilities by simulation, the line, and the odds
  function sbGame(kind, rnd) {
    var S = SPORTS[kind], i = rnd(S.teams.length), j = rnd(S.teams.length - 1); if (j >= i) j++;
    var rh = (rnd(2001) - 1000) / 1000, ra = (rnd(2001) - 1000) / 1000, wh = 0, wa = 0, dr = 0, tots = [];
    for (var k = 0; k < SB.SIMS; k++) { var g = playGame(kind, rh, ra, fast, true); if (g.h > g.a) wh++; else if (g.a > g.h) wa++; else dr++; tots.push(g.h + g.a); }
    tots.sort(function (x, y) { return x - y; });
    var line = tots[Math.floor(tots.length / 2)] + 0.5, over = 0; for (k = 0; k < tots.length; k++) if (tots[k] > line) over++;
    var po = over / SB.SIMS, odds = { home: oddsOf(wh / SB.SIMS), away: oddsOf(wa / SB.SIMS), over: oddsOf(po), under: oddsOf(1 - po) };
    if (S.draw) odds.draw = oddsOf(dr / SB.SIMS);
    return { kind: kind, home: S.teams[i], away: S.teams[j], rh: rh, ra: ra, line: line, odds: odds };
  }
  function sbSlate(rnd) { return SB.KINDS.map(function (k) { return sbGame(k, rnd); }); }
  function sbPicks(g) { return g.kind === 'soccer' ? ['home', 'draw', 'away', 'over', 'under'] : ['home', 'away', 'over', 'under']; }
  function sbWins(pick, g, res) {
    var t = res.h + res.a;
    if (pick === 'home') return res.h > res.a; if (pick === 'away') return res.a > res.h; if (pick === 'draw') return res.h === res.a;
    if (pick === 'over') return t > g.line; if (pick === 'under') return t < g.line; return false;
  }
  // score at time fraction f (0..1, overtime events show once f reaches 1)
  function sbScoreAt(res, f) { var h = 0, a = 0; for (var i = 0; i < res.ev.length; i++) { var e = res.ev[i]; if (e[0] <= f) { if (e[1]) a += e[2]; else h += e[2]; } } return { h: h, a: a }; }

  var api = { BANK: BANK, interestOn: interestOn, MAX_DAILY: MAX_DAILY, vaultClean: vaultClean, vaultAccrue: vaultAccrue, vaultDeposit: vaultDeposit, vaultWithdraw: vaultWithdraw,
    STOCKS: STOCKS, BY_SYM: BY_SYM, EX: EX, stockStep: stockStep, stockNews: stockNews, buyCost: buyCost, sellBack: sellBack, gauss: gauss,
    SPORTS: SPORTS, SB: SB, playGame: playGame, sbGame: sbGame, sbSlate: sbSlate, sbPicks: sbPicks, sbWins: sbWins, sbScoreAt: sbScoreAt, oddsOf: oddsOf };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_MARKETS = api;
})(this);
