// FELT money district: shared, pure rules for the Chip Bank (daily interest), the FELT Exchange (play-money stocks)
// and the Sportsbook (simulated games between made-up teams). Used by the server (real chips) and the browser (display).
// Every random draw takes rnd(n) -> a uniform whole number from 0 to n-1 (crypto on the server).
(function (root) {
  /* ===================== CHIP BANK =====================
     Interest pays once every 24 hours on the LOWEST balance the vault had during that day, so money has to sit a full day
     to earn (no depositing a minute before payday). The rate comes from one of the PLANS below (server env BANK_PLAN):
       tiered  10% on the first 10K, 5% on the next 40K, 1% on the next 450K (max 7,500 a day; the Dec 18 Money Row rule)
       week10  10% a week, compounding every day (1.37% a day, no limit)
       day10   10% a day, compounding, no limit (the default: Kason's pick, Dec 19)
       day10cap 10% a day, compounding, at most 25,000 a day
       day10month 10% a day, compounding, but at most MONTH_CAP (2,000,000) earned per calendar month, Central time
         (the default: Kason's pick, Dec 22, "10 percent a day but they can only earn 1.5-2.5 million a month"). Server env
         BANK_MONTH_CAP changes the cap.
     Interest is added when you visit the bank (or sign in); up to KEEP_DAYS missed days are paid (compounded) when you come back. */
  var DAY = 24 * 3600e3;
  var PLANS = {
    tiered: { TIERS: [[10000, 0.10], [50000, 0.05], [500000, 0.01]], KEEP_DAYS: 3, label: 'Up to 10% a day' },
    week10: { RATE: Math.pow(1.1, 1 / 7) - 1, KEEP_DAYS: 30, label: '10% a week, paid daily' },
    day10: { RATE: 0.10, KEEP_DAYS: 30, label: '10% a day' },
    day10cap: { RATE: 0.10, CAP: 25000, KEEP_DAYS: 7, label: '10% a day' },
    day10month: { RATE: 0.10, MONTH_CAP: 2000000, KEEP_DAYS: 30, label: '10% a day, up to 2M a month' }
  };
  var BANK = { DAY: DAY, MIN: 10, PLAN: 'day10month', PLANS: PLANS };
  function bankPlan(name) {
    var P = PLANS[name] || PLANS.day10month; BANK.PLAN = PLANS[name] ? name : 'day10month';
    BANK.TIERS = P.TIERS || null; BANK.RATE = P.RATE || 0; BANK.CAP = P.CAP || 0; BANK.MONTH_CAP = P.MONTH_CAP || 0; BANK.KEEP_DAYS = P.KEEP_DAYS; BANK.LABEL = P.label;
    api.MAX_DAILY = MAX_DAILY = BANK.TIERS ? interestOn(1e15) : BANK.CAP || 0;
    return BANK;
  }
  function interestOn(bal) {
    if (!BANK.TIERS) { var x = Math.floor(bal * BANK.RATE); return BANK.CAP ? Math.min(BANK.CAP, x) : x; }
    var i = 0, lo = 0;
    for (var k = 0; k < BANK.TIERS.length; k++) { var hi = BANK.TIERS[k][0]; if (bal > lo) i += (Math.min(bal, hi) - lo) * BANK.TIERS[k][1]; lo = hi; }
    return Math.floor(i);
  }
  var MAX_DAILY = 0;
  function vaultClean(v) { v = v || {}; return { bal: Math.max(0, Math.floor(+v.bal || 0)), low: Math.max(0, Math.floor(+v.low || 0)), t: +v.t || 0, earned: Math.max(0, Math.floor(+v.earned || 0)), last: v.last || null, mo: typeof v.mo === 'string' ? v.mo : '', moPaid: Math.max(0, Math.floor(+v.moPaid || 0)) }; }
  // the calendar month a payout lands in, Central time (UTC-6, close enough for a monthly limit), e.g. '2027-01'
  function monthOf(ms) { var d = new Date(ms - 6 * 3600e3); return d.getUTCFullYear() + '-' + (d.getUTCMonth() < 9 ? '0' : '') + (d.getUTCMonth() + 1); }
  // how much more interest this vault can earn in the month of `ms` (Infinity when the plan has no monthly limit)
  function monthLeft(v, ms) { if (!BANK.MONTH_CAP) return Infinity; v = vaultClean(v); return Math.max(0, BANK.MONTH_CAP - (v.mo === monthOf(ms) ? v.moPaid : 0)); }
  // bring a vault up to date: pays every full day since v.t (at most KEEP_DAYS of them, each on the balance after the last). Returns { v, paid, days }
  function vaultAccrue(v, now) {
    v = vaultClean(v); var paid = 0, days = 0;
    if (!v.bal || !v.t) return { v: v, paid: 0, days: 0 };
    while (now - v.t >= BANK.DAY) {
      if (days < BANK.KEEP_DAYS) {
        var i = interestOn(Math.min(v.low, v.bal));
        if (BANK.MONTH_CAP) { var pay = v.t + BANK.DAY, mo = monthOf(pay); if (v.mo !== mo) { v.mo = mo; v.moPaid = 0; } i = Math.min(i, Math.max(0, BANK.MONTH_CAP - v.moPaid)); v.moPaid += i; }
        v.bal += i; paid += i; days++;
      }
      v.t += BANK.DAY; v.low = v.bal;
      if (now - v.t > BANK.DAY * 60) { v.t = now; break; }   // long gone: just restart the clock
    }
    if (paid) { v.earned += paid; v.last = { amt: paid, at: now, days: days }; }
    return { v: v, paid: paid, days: days };
  }
  function vaultDeposit(v, amt, now) { v = vaultClean(v); if (!v.bal) { v.t = now; v.low = amt; } v.bal += amt; return v; }
  function vaultWithdraw(v, amt) { v = vaultClean(v); v.bal -= amt; v.low = Math.min(v.low, v.bal); if (!v.bal) { v.t = 0; v.low = 0; } return v; }
  // what a balance grows to after n days of compounding (for the bank's "in 30 days" line)
  function vaultProject(bal, n, left) { var cap = left == null ? (BANK.MONTH_CAP || Infinity) : left; for (var d = 0; d < n; d++) { var i = Math.min(interestOn(bal), cap); bal += i; cap -= i; } return bal; }

  /* ===================== FELT EXCHANGE (play-money stocks) =====================
     Made-up companies in sectors. Prices move every TICK like real markets do, but stay fair (a martingale: on average a
     share keeps its value, so nobody can farm it):
       return = beta x MARKET + SECTOR + own move, each with its own volatility that clusters (calm stretches, then wild ones,
       GARCH style), busier near each hourly session's open and close, and fat-tailed overall.
       Scheduled earnings (announced ahead, the stock gets jumpy before), sector news and market-wide news jump prices.
       Every jump is mean-neutral (lognormal with the -s^2/2 correction), so up and down are equally likely in value.
     Your trades never move the price. Buying and selling each cost a 0.5% fee. */
  var SECTORS = {
    tech: { name: 'Tech', col: '#5fb0ff' }, space: { name: 'Space', col: '#ff7a3d' }, food: { name: 'Food', col: '#ffcf4a' },
    fun: { name: 'Media & Fun', col: '#c38cff' }, money: { name: 'Finance', col: '#3ddc84' }, power: { name: 'Energy', col: '#7fe3d6' }, shop: { name: 'Retail', col: '#ff8ab3' }
  };
  // dvol = typical daily move (one real day), beta = how much it follows the market, sh = shares out (millions, index weight)
  var STOCKS = [
    { sym: 'FELT', name: 'FELT Casino Corp', sec: 'money', base: 250, dvol: 0.04, beta: 1.0, sh: 40, col: '#e9bd55' },
    { sym: 'BVLT', name: 'Big Vault Bank', sec: 'money', base: 500, dvol: 0.025, beta: 0.9, sh: 30, col: '#3ddc84' },
    { sym: 'ROKT', name: 'Blast Off Rocketry', sec: 'space', base: 120, dvol: 0.09, beta: 1.4, sh: 25, col: '#ff7a3d' },
    { sym: 'ORBT', name: 'Orbit Taxi', sec: 'space', base: 35, dvol: 0.09, beta: 1.6, sh: 60, col: '#ffa36b' },
    { sym: 'PIXL', name: 'Pixel Arcade Holdings', sec: 'tech', base: 90, dvol: 0.05, beta: 1.2, sh: 50, col: '#5fb0ff' },
    { sym: 'BYTE', name: 'Byte Bros Software', sec: 'tech', base: 180, dvol: 0.045, beta: 1.15, sh: 70, col: '#7cc4ff' },
    { sym: 'CHPZ', name: 'Chipz Semiconductors', sec: 'tech', base: 140, dvol: 0.06, beta: 1.35, sh: 60, col: '#9ad8ff' },
    { sym: 'MOON', name: 'Moonshot Memes', sec: 'fun', base: 15, dvol: 0.12, beta: 1.8, sh: 120, col: '#c38cff' },
    { sym: 'GGEZ', name: 'GG Games Studio', sec: 'fun', base: 64, dvol: 0.06, beta: 1.1, sh: 45, col: '#a77bff' },
    { sym: 'TUNE', name: 'TuneCloud Music', sec: 'fun', base: 28, dvol: 0.07, beta: 1.0, sh: 80, col: '#e19cff' },
    { sym: 'TACO', name: 'Taco Tuesday Inc', sec: 'food', base: 60, dvol: 0.035, beta: 0.7, sh: 40, col: '#ffcf4a' },
    { sym: 'SLCE', name: 'Slice Pizza Co', sec: 'food', base: 75, dvol: 0.035, beta: 0.7, sh: 35, col: '#ff6b6b' },
    { sym: 'BRGR', name: 'Burger Barn', sec: 'food', base: 48, dvol: 0.03, beta: 0.6, sh: 55, col: '#ffb14a' },
    { sym: 'SNOW', name: 'Snow Day Industries', sec: 'power', base: 40, dvol: 0.06, beta: 0.8, sh: 30, col: '#bfe9ff' },
    { sym: 'VOLT', name: 'Volt Battery Works', sec: 'power', base: 110, dvol: 0.07, beta: 1.3, sh: 40, col: '#7fe3d6' },
    { sym: 'KICK', name: 'Kickstep Sneakers', sec: 'shop', base: 95, dvol: 0.045, beta: 1.0, sh: 35, col: '#ff8ab3' }
  ];
  var EX = { TICK: 5000, FEE: 0.005, HIST: 240, HIST_MS: 30000, MIN_PRICE: 1, SESSION: 3600e3, C1: 240, C15: 192, INDEX0: 5000, ORDERS: 10 };
  var TPD = 24 * 3600e3 / EX.TICK;   // ticks per day
  var BY_SYM = {}; STOCKS.forEach(function (s) { BY_SYM[s.sym] = s; s.vol = 0.55 * s.dvol / Math.sqrt(TPD); });   // the rest of the daily move comes from news and earnings
  function gauss(rnd) { var u = (rnd(1e9) + 1) / (1e9 + 1), v = (rnd(1e9) + 1) / (1e9 + 1); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  // share of each stock's variance: market / sector / its own
  var MIX = { mkt: 0.35, sec: 0.25, own: 0.40 };
  // a fresh (or saved) market: prices, volatility states, candles, the earnings calendar
  function exInit(saved, now, rnd) {
    var S = { P: {}, open: {}, hist: {}, news: [], hm: 1, hs: {}, ho: {}, c1: {}, c15: {}, vol: {}, earn: {}, nextSec: 0, nextMac: 0, day: null, idx0: null };
    saved = saved || {};
    for (var k in SECTORS) S.hs[k] = (saved.hs || {})[k] || 1;
    STOCKS.forEach(function (s) {
      var p = (saved.P || {})[s.sym]; S.P[s.sym] = p > 0 ? p : s.base; S.open[s.sym] = (saved.open || {})[s.sym] || S.P[s.sym];
      S.hist[s.sym] = ((saved.hist || {})[s.sym] || []).slice(-EX.HIST); S.ho[s.sym] = (saved.ho || {})[s.sym] || 1;
      S.c1[s.sym] = ((saved.c1 || {})[s.sym] || []).slice(-EX.C1); S.c15[s.sym] = ((saved.c15 || {})[s.sym] || []).slice(-EX.C15); S.vol[s.sym] = 0;
      var e = (saved.earn || {})[s.sym]; S.earn[s.sym] = e > now ? e : now + 600e3 + rnd(6 * 3600e3);   // first earnings: 10 min to 6 h out
    });
    S.hm = saved.hm || 1; S.news = (saved.news || []).slice(0, 12); S.idx0 = saved.idx0 || null; S.day = saved.day || null;
    S.nextSec = now + 300e3 + rnd(900e3); S.nextMac = now + 900e3 + rnd(1800e3);
    if (!S.idx0) S.idx0 = exCap(S) / EX.INDEX0;
    return S;
  }
  function exCap(S) { var c = 0; STOCKS.forEach(function (s) { c += S.P[s.sym] * s.sh; }); return c; }
  function exIndex(S) { return Math.round(exCap(S) / S.idx0 * 100) / 100; }
  // busier near a session's open and close (U shape, averages about 1)
  function sessionMul(now) { var f = (now % EX.SESSION) / EX.SESSION, x = 2 * f - 1; return 0.75 + 1.25 * x * x * x * x; }
  function clampH(h, lo, hi) { return h < lo ? lo : h > hi ? hi : h; }
  function jump(p, sig, rnd) { return p * Math.exp(sig * gauss(rnd) - sig * sig / 2); }   // mean-neutral jump
  var EARN_UP = ['{n} crushes earnings', '{n} beats every forecast', '{n} raises its outlook', 'Record quarter for {n}', '{n} profits double'];
  var EARN_DN = ['{n} misses earnings', '{n} cuts its outlook', 'Weak quarter for {n}', '{n} sales slump', '{n} warns on profits'];
  var CO_UP = ['{n} signs a mystery deal', 'Kids everywhere want {n}', '{n} goes viral', 'Analysts upgrade {n}', '{n} unveils a hit product'];
  var CO_DN = ['{n} recalls a product', '{n} CEO caught napping', 'Analysts downgrade {n}', '{n} warehouse floods', '{n} app crashes for hours'];
  var SEC_UP = ['{s} stocks rally on big demand', 'Investors pile into {s}', '{s} sector hits a record'];
  var SEC_DN = ['{s} stocks slide on new rules', 'Investors dump {s} shares', '{s} sector cools off'];
  var MAC_UP = ['Markets cheer strong jobs report', 'Interest rates cut, stocks jump', 'Holiday spending beats hopes'];
  var MAC_DN = ['Recession worries hit markets', 'Rates rise, stocks wobble', 'Global markets in a sell-off'];
  function pickT(L, rnd) { return L[rnd(L.length)]; }
  // one tick of the whole market. Mutates S, returns the news that happened (each { sym|sec|mkt, up, pct, text, at, kind })
  function exStep(S, rnd, now) {
    var out = [], sm = sessionMul(now), zm = gauss(rnd), zs = {}, k;
    for (k in SECTORS) zs[k] = gauss(rnd);
    STOCKS.forEach(function (s) {
      var p = S.P[s.sym], pre = S.earn[s.sym] - now < 1800e3 ? 1.6 : 1;   // jumpy in the half hour before earnings
      var vm = s.vol * Math.sqrt(MIX.mkt * S.hm) * sm, vs = s.vol * Math.sqrt(MIX.sec * S.hs[s.sec]) * sm, vo = s.vol * Math.sqrt(MIX.own * S.ho[s.sym]) * sm * pre;
      var bm = s.beta, zo = gauss(rnd), r = bm * vm * zm + vs * zs[s.sec] + vo * zo, v2 = bm * bm * vm * vm + vs * vs + vo * vo;
      var n = p * Math.exp(r - v2 / 2);
      if (n > s.base * 40) n = p;   // runaway guard
      S.P[s.sym] = Math.max(EX.MIN_PRICE, Math.round(n * 100) / 100);
      // own volatility clusters (GARCH(1,1) on its own shock)
      S.ho[s.sym] = clampH(0.004 + 0.012 * zo * zo * S.ho[s.sym] + 0.984 * S.ho[s.sym], 0.35, 5);
      S.vol[s.sym] = Math.round((S.vol[s.sym] || 0) + s.sh * 40 * (0.4 + Math.abs(r) / Math.sqrt(v2 || 1e-9)) * sm * (0.5 + rnd(100) / 100));
    });
    S.hm = clampH(0.004 + 0.012 * zm * zm * S.hm + 0.984 * S.hm, 0.35, 6);
    for (k in SECTORS) S.hs[k] = clampH(0.004 + 0.012 * zs[k] * zs[k] * S.hs[k] + 0.984 * S.hs[k], 0.35, 5);
    // scheduled earnings
    STOCKS.forEach(function (s) {
      if (now < S.earn[s.sym]) return;
      S.earn[s.sym] = now + 6 * 3600e3 + rnd(6 * 3600e3);
      var p = S.P[s.sym], n = jump(p, Math.min(0.08, s.dvol * 0.45), rnd), up = n >= p;
      S.P[s.sym] = Math.max(EX.MIN_PRICE, Math.round(n * 100) / 100); S.ho[s.sym] = Math.min(5, S.ho[s.sym] * 2.2);
      out.push({ kind: 'earn', sym: s.sym, up: up, pct: Math.round((n / p - 1) * 1000) / 10, text: pickT(up ? EARN_UP : EARN_DN, rnd).replace('{n}', s.name), at: now });
    });
    // company or sector news
    if (now >= S.nextSec) {
      S.nextSec = now + 1200e3 + rnd(1800e3);
      if (rnd(2)) {
        var s1 = STOCKS[rnd(STOCKS.length)], p1 = S.P[s1.sym], n1 = jump(p1, s1.dvol * 0.4, rnd), u1 = n1 >= p1;
        S.P[s1.sym] = Math.max(EX.MIN_PRICE, Math.round(n1 * 100) / 100); S.ho[s1.sym] = Math.min(5, S.ho[s1.sym] * 1.6);
        out.push({ kind: 'co', sym: s1.sym, up: u1, pct: Math.round((n1 / p1 - 1) * 1000) / 10, text: pickT(u1 ? CO_UP : CO_DN, rnd).replace('{n}', s1.name), at: now });
      } else {
        var keys = Object.keys(SECTORS), sk = keys[rnd(keys.length)], z = gauss(rnd), sig = 0.025;
        STOCKS.forEach(function (s) { if (s.sec !== sk) return; var f = Math.exp(sig * z - sig * sig / 2); S.P[s.sym] = Math.max(EX.MIN_PRICE, Math.round(S.P[s.sym] * f * 100) / 100); });
        S.hs[sk] = Math.min(5, S.hs[sk] * 1.8);
        out.push({ kind: 'sec', sec: sk, up: z >= 0, pct: Math.round((Math.exp(sig * z - sig * sig / 2) - 1) * 1000) / 10, text: pickT(z >= 0 ? SEC_UP : SEC_DN, rnd).replace('{s}', SECTORS[sk].name), at: now });
      }
    }
    // market-wide news
    if (now >= S.nextMac) {
      S.nextMac = now + 3600e3 + rnd(5400e3);
      var zz = gauss(rnd), sg = 0.015, bf = 0;
      STOCKS.forEach(function (s) { var sb = sg * s.beta, f = Math.exp(sb * zz - sb * sb / 2); S.P[s.sym] = Math.max(EX.MIN_PRICE, Math.round(S.P[s.sym] * f * 100) / 100); });
      S.hm = Math.min(6, S.hm * 2);
      bf = Math.exp(sg * zz - sg * sg / 2);
      out.push({ kind: 'mkt', up: zz >= 0, pct: Math.round((bf - 1) * 1000) / 10, text: pickT(zz >= 0 ? MAC_UP : MAC_DN, rnd), at: now });
    }
    out.forEach(function (n) { S.news.unshift(n); }); if (S.news.length > 12) S.news.length = 12;
    return out;
  }
  // candles: [t, open, high, low, close, volume] per minute (c1) and per 15 minutes (c15)
  function exCandles(S, now) {
    var m1 = Math.floor(now / 60e3) * 60e3, m15 = Math.floor(now / 900e3) * 900e3;
    STOCKS.forEach(function (s) {
      var p = S.P[s.sym], v = S.vol[s.sym] || 0;
      [[S.c1[s.sym], m1, EX.C1], [S.c15[s.sym], m15, EX.C15]].forEach(function (x) {
        var L = x[0], c = L[L.length - 1];
        if (!c || c[0] !== x[1]) { L.push([x[1], c ? c[4] : p, Math.max(p, c ? c[4] : p), Math.min(p, c ? c[4] : p), p, v]); if (L.length > x[2]) L.shift(); }
        else { if (p > c[2]) c[2] = p; if (p < c[3]) c[3] = p; c[4] = p; c[5] += v; }
      });
      S.vol[s.sym] = 0;
    });
  }
  function buyCost(price, n) { var c = price * n; return Math.ceil(c + Math.max(1, c * EX.FEE)); }
  function sellBack(price, n) { var c = price * n; return Math.max(0, Math.floor(c - Math.max(1, c * EX.FEE))); }
  // old single-stock step, kept for the fairness test
  function stockStep(p, s, rnd) { var z = gauss(rnd), n = p * Math.exp(s.vol * z - s.vol * s.vol / 2); return Math.max(EX.MIN_PRICE, Math.round(n * 100) / 100); }
  // limit orders: does this order fill at price p? (buy fills when the price falls to the limit, sell at or above, stop when it falls to the stop)
  function orderHits(o, p) { return o.type === 'buy' ? p <= o.px : o.type === 'sell' ? p >= o.px : o.type === 'stop' ? p <= o.px : false; }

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

  var api = { BANK: BANK, PLANS: PLANS, bankPlan: bankPlan, interestOn: interestOn, MAX_DAILY: 0, vaultClean: vaultClean, monthOf: monthOf, monthLeft: monthLeft, vaultAccrue: vaultAccrue, vaultDeposit: vaultDeposit, vaultWithdraw: vaultWithdraw, vaultProject: vaultProject,
    STOCKS: STOCKS, SECTORS: SECTORS, BY_SYM: BY_SYM, EX: EX, exInit: exInit, exStep: exStep, exCandles: exCandles, exIndex: exIndex, sessionMul: sessionMul, stockStep: stockStep, orderHits: orderHits, buyCost: buyCost, sellBack: sellBack, gauss: gauss,
    SPORTS: SPORTS, SB: SB, playGame: playGame, sbGame: sbGame, sbSlate: sbSlate, sbPicks: sbPicks, sbWins: sbWins, sbScoreAt: sbScoreAt, oddsOf: oddsOf };
  bankPlan('day10month');   // Kason, Dec 22: 10% a day, at most 2M earned a month
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_MARKETS = api;
})(this);
