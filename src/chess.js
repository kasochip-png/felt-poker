/* FELT chess rules (shared by the server and the browser, no DOM).
   Full FIDE rules: legal moves with pins and checks, castling, en passant, promotion, SAN with disambiguation,
   FEN, checkmate / stalemate / threefold / fifty-move / insufficient material, the timeout-vs-insufficient-material
   draw rule, Elo, and the spectator pari-mutuel payout. Board squares are 0..63, a1 = 0, h8 = 63.
   Pieces: 'PNBRQK' white, 'pnbrqk' black, null empty. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.FELT_CHESS = f(); })(this, function () {
  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const FILES = 'abcdefgh';
  const sqName = s => FILES[s & 7] + ((s >> 3) + 1);
  const sqOf = n => (typeof n === 'string' && /^[a-h][1-8]$/.test(n)) ? (FILES.indexOf(n[0]) + (+n[1] - 1) * 8) : -1;
  const colorOf = p => p ? (p === p.toUpperCase() ? 'w' : 'b') : null;
  const opp = c => c === 'w' ? 'b' : 'w';
  const N_OFF = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const K_OFF = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const at = (f, r) => (f < 0 || f > 7 || r < 0 || r > 7) ? -1 : r * 8 + f;

  function parseFEN(fen) {
    const parts = String(fen || START).trim().split(/\s+/), b = new Array(64).fill(null);
    const rows = parts[0].split('/'); if (rows.length !== 8) throw new Error('bad fen');
    for (let i = 0; i < 8; i++) { let f = 0; const r = 7 - i; for (const ch of rows[i]) { if (/\d/.test(ch)) f += +ch; else { b[r * 8 + f] = ch; f++; } } }
    return { b, turn: parts[1] === 'b' ? 'b' : 'w', castle: parts[2] && parts[2] !== '-' ? parts[2] : '', ep: parts[3] && parts[3] !== '-' ? sqOf(parts[3]) : -1, half: +parts[4] || 0, full: +parts[5] || 1 };
  }
  function placement(s) {
    let out = '';
    for (let r = 7; r >= 0; r--) { let e = 0; for (let f = 0; f < 8; f++) { const p = s.b[r * 8 + f]; if (!p) e++; else { if (e) out += e; e = 0; out += p; } } if (e) out += e; if (r) out += '/'; }
    return out;
  }
  const toFEN = s => placement(s) + ' ' + s.turn + ' ' + (s.castle || '-') + ' ' + (s.ep >= 0 ? sqName(s.ep) : '-') + ' ' + s.half + ' ' + s.full;
  const kingSq = (s, c) => s.b.indexOf(c === 'w' ? 'K' : 'k');

  // is square sq attacked by color c?
  function attacked(s, sq, c) {
    const f = sq & 7, r = sq >> 3, b = s.b, up = c === 'w' ? -1 : 1;   // a white pawn attacks from the rank below
    const P = c === 'w' ? 'P' : 'p', N = c === 'w' ? 'N' : 'n', K = c === 'w' ? 'K' : 'k', B = c === 'w' ? 'B' : 'b', R = c === 'w' ? 'R' : 'r', Q = c === 'w' ? 'Q' : 'q';
    for (const df of [-1, 1]) { const t = at(f + df, r + up); if (t >= 0 && b[t] === P) return true; }
    for (const [df, dr] of N_OFF) { const t = at(f + df, r + dr); if (t >= 0 && b[t] === N) return true; }
    for (const [df, dr] of K_OFF) { const t = at(f + df, r + dr); if (t >= 0 && b[t] === K) return true; }
    for (const [df, dr] of DIAG) { let ff = f + df, rr = r + dr; while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) { const p = b[rr * 8 + ff]; if (p) { if (p === B || p === Q) return true; break; } ff += df; rr += dr; } }
    for (const [df, dr] of ORTH) { let ff = f + df, rr = r + dr; while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) { const p = b[rr * 8 + ff]; if (p) { if (p === R || p === Q) return true; break; } ff += df; rr += dr; } }
    return false;
  }
  const inCheck = (s, c) => { const k = kingSq(s, c || s.turn); return k >= 0 && attacked(s, k, opp(c || s.turn)); };

  function pseudo(s) {
    const out = [], c = s.turn, b = s.b, dir = c === 'w' ? 1 : -1, home = c === 'w' ? 1 : 6, last = c === 'w' ? 7 : 0;
    const mine = p => p && colorOf(p) === c, theirs = p => p && colorOf(p) !== c;
    const pushP = (from, to, cap, extra) => { if ((to >> 3) === last) for (const pr of 'qrbn') out.push(Object.assign({ from, to, promo: pr, cap: cap || null }, extra)); else out.push(Object.assign({ from, to, cap: cap || null }, extra)); };
    for (let sq = 0; sq < 64; sq++) {
      const p = b[sq]; if (!mine(p)) continue;
      const f = sq & 7, r = sq >> 3, t = p.toLowerCase();
      if (t === 'p') {
        const one = at(f, r + dir);
        if (one >= 0 && !b[one]) { pushP(sq, one); const two = at(f, r + 2 * dir); if (r === home && !b[two]) out.push({ from: sq, to: two, cap: null, dbl: true }); }
        for (const df of [-1, 1]) { const x = at(f + df, r + dir); if (x < 0) continue; if (theirs(b[x])) pushP(sq, x, b[x]); else if (x === s.ep) out.push({ from: sq, to: x, cap: c === 'w' ? 'p' : 'P', ep: true }); }
      } else if (t === 'n' || t === 'k') {
        for (const [df, dr] of (t === 'n' ? N_OFF : K_OFF)) { const x = at(f + df, r + dr); if (x >= 0 && !mine(b[x])) out.push({ from: sq, to: x, cap: b[x] || null }); }
        if (t === 'k') {
          const rk = c === 'w' ? 0 : 7, ks = c === 'w' ? 'K' : 'k', qs = c === 'w' ? 'Q' : 'q', R = c === 'w' ? 'R' : 'r', o = opp(c);
          if (sq === rk * 8 + 4 && !attacked(s, sq, o)) {
            if (s.castle.includes(ks) && b[rk * 8 + 7] === R && !b[rk * 8 + 5] && !b[rk * 8 + 6] && !attacked(s, rk * 8 + 5, o) && !attacked(s, rk * 8 + 6, o)) out.push({ from: sq, to: rk * 8 + 6, cap: null, castle: 'K' });
            if (s.castle.includes(qs) && b[rk * 8] === R && !b[rk * 8 + 1] && !b[rk * 8 + 2] && !b[rk * 8 + 3] && !attacked(s, rk * 8 + 3, o) && !attacked(s, rk * 8 + 2, o)) out.push({ from: sq, to: rk * 8 + 2, cap: null, castle: 'Q' });
          }
        }
      } else {
        const dirs = t === 'b' ? DIAG : t === 'r' ? ORTH : DIAG.concat(ORTH);
        for (const [df, dr] of dirs) { let ff = f + df, rr = r + dr; while (ff >= 0 && ff < 8 && rr >= 0 && rr < 8) { const x = rr * 8 + ff; if (mine(b[x])) break; out.push({ from: sq, to: x, cap: b[x] || null }); if (b[x]) break; ff += df; rr += dr; } }
      }
    }
    return out;
  }
  function make(s, m) {
    const b = s.b.slice(), c = s.turn, p = b[m.from];
    b[m.to] = m.promo ? (c === 'w' ? m.promo.toUpperCase() : m.promo.toLowerCase()) : p; b[m.from] = null;
    if (m.ep) b[m.to + (c === 'w' ? -8 : 8)] = null;   // the captured pawn leaves before anything else is checked
    if (m.castle) { const rk = c === 'w' ? 0 : 7; if (m.castle === 'K') { b[rk * 8 + 5] = b[rk * 8 + 7]; b[rk * 8 + 7] = null; } else { b[rk * 8 + 3] = b[rk * 8]; b[rk * 8] = null; } }
    let castle = s.castle;
    const strip = chars => { for (const ch of chars) castle = castle.replace(ch, ''); };
    if (p === 'K') strip('KQ'); if (p === 'k') strip('kq');
    for (const [sq, ch] of [[0, 'Q'], [7, 'K'], [56, 'q'], [63, 'k']]) if (m.from === sq || m.to === sq) strip(ch);
    const pawn = p.toLowerCase() === 'p';
    return { b, turn: opp(c), castle, ep: m.dbl ? (m.from + m.to) / 2 : -1, half: (pawn || m.cap) ? 0 : s.half + 1, full: s.full + (c === 'b' ? 1 : 0) };
  }
  function legal(s) { const out = []; for (const m of pseudo(s)) { const n = make(s, m); if (!inCheck(n, s.turn)) out.push(m); } return out; }
  // en passant square only counts for repetition when an en passant capture is actually legal
  function posKey(s) {
    let ep = '-';
    if (s.ep >= 0 && legal(s).some(m => m.ep)) ep = sqName(s.ep);
    return placement(s) + ' ' + s.turn + ' ' + (s.castle || '-') + ' ' + ep;
  }
  function san(s, m, all) {
    all = all || legal(s);
    const p = s.b[m.from], t = p.toLowerCase();
    let out;
    if (m.castle) out = m.castle === 'K' ? 'O-O' : 'O-O-O';
    else if (t === 'p') out = (m.cap ? FILES[m.from & 7] + 'x' : '') + sqName(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '');
    else {
      const rivals = all.filter(o => o.to === m.to && o.from !== m.from && s.b[o.from] === p);
      let dis = '';
      if (rivals.length) {
        const sameFile = rivals.some(o => (o.from & 7) === (m.from & 7)), sameRank = rivals.some(o => (o.from >> 3) === (m.from >> 3));
        if (!sameFile) dis = FILES[m.from & 7]; else if (!sameRank) dis = String((m.from >> 3) + 1); else dis = sqName(m.from);
      }
      out = t.toUpperCase() + dis + (m.cap ? 'x' : '') + sqName(m.to);
    }
    const n = make(s, m);
    if (inCheck(n, n.turn)) out += legal(n).length ? '+' : '#';
    return out;
  }
  // can color c still possibly mate? (FIDE timeout rule, as the lounge uses it: a lone king, or king + one knight or one bishop, cannot)
  function canMate(s, c) {
    const mine = s.b.filter(p => p && colorOf(p) === c && p.toLowerCase() !== 'k').map(p => p.toLowerCase());
    if (!mine.length) return false;
    if (mine.length === 1 && (mine[0] === 'n' || mine[0] === 'b')) return false;
    return true;
  }
  // dead positions: K v K, K+B v K, K+N v K, and kings with bishops that all stand on one square colour
  function insufficient(s) {
    const pcs = []; s.b.forEach((p, sq) => { if (p && p.toLowerCase() !== 'k') pcs.push({ t: p.toLowerCase(), sq }); });
    if (!pcs.length) return true;
    if (pcs.length === 1 && (pcs[0].t === 'b' || pcs[0].t === 'n')) return true;
    if (pcs.every(x => x.t === 'b')) { const col = x => ((x.sq & 7) + (x.sq >> 3)) & 1; return pcs.every(x => col(x) === col(pcs[0])); }
    return false;
  }

  // ---- a whole game: positions, history, results ----
  function newGame(fen) { const s = parseFEN(fen || START); return { s, start: toFEN(s), hist: [], keys: [posKey(s)], over: null }; }
  // apply a move given as {from:'e2', to:'e4', promo:'q'}; returns {ok, san, mv} or {error}
  function play(g, from, to, promo) {
    if (g.over) return { error: 'The game is over.' };
    const f = typeof from === 'number' ? from : sqOf(from), t = typeof to === 'number' ? to : sqOf(to);
    if (f < 0 || t < 0) return { error: 'Bad square.' };
    const all = legal(g.s), cands = all.filter(m => m.from === f && m.to === t);
    if (!cands.length) return { error: 'Illegal move.' };
    let m = cands[0];
    if (cands.length > 1) { const pr = String(promo || '').toLowerCase(); m = cands.find(x => x.promo === pr); if (!m) return { error: 'Pick a promotion piece.' }; }
    const piece = g.s.b[m.from], sn = san(g.s, m, all);
    g.s = make(g.s, m);
    g.hist.push({ from: sqName(m.from), to: sqName(m.to), san: sn, cap: m.cap || null, promo: m.promo || null, castle: m.castle || null, ep: !!m.ep, piece });
    g.keys.push(posKey(g.s));
    g.over = statusOf(g);
    return { ok: true, san: sn, mv: g.hist[g.hist.length - 1] };
  }
  function statusOf(g) {
    const s = g.s, moves = legal(s);
    if (!moves.length) return inCheck(s, s.turn) ? { result: s.turn === 'w' ? 'b' : 'w', reason: 'checkmate' } : { result: 'd', reason: 'stalemate' };
    if (insufficient(s)) return { result: 'd', reason: 'insufficient' };
    if (s.half >= 100) return { result: 'd', reason: 'fifty' };
    const k = g.keys[g.keys.length - 1]; if (g.keys.filter(x => x === k).length >= 3) return { result: 'd', reason: 'threefold' };
    return null;
  }
  function fromMoves(list, fen) { const g = newGame(fen); for (const m of list || []) { const r = play(g, m.from, m.to, m.promo); if (r.error) throw new Error(r.error + ' ' + JSON.stringify(m)); } return g; }
  // captured material: what each side has taken, and the point balance (+n for whoever is ahead)
  const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  function material(s) {
    const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, have = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
    for (const p of s.b) if (p && p.toLowerCase() !== 'k') have[colorOf(p)][p.toLowerCase()]++;
    const lost = c => { const o = []; for (const t of ['q', 'r', 'b', 'n', 'p']) for (let i = have[c][t]; i < start[t]; i++) o.push(t); return o; };
    const pts = c => Object.keys(have[c]).reduce((a, t) => a + have[c][t] * VAL[t], 0);
    return { tookW: lost('b'), tookB: lost('w'), diff: pts('w') - pts('b') };
  }
  function pgn(g, tags) {
    tags = tags || {}; let out = '';
    for (const k of ['Event', 'Site', 'Date', 'White', 'Black', 'TimeControl', 'Result']) if (tags[k] != null) out += '[' + k + ' "' + String(tags[k]).replace(/"/g, "'") + '"]\n';
    out += '\n'; g.hist.forEach((h, i) => { if (i % 2 === 0) out += (i / 2 + 1) + '. '; out += h.san + ' '; });
    return (out + (tags.Result || '*')).trim() + '\n';
  }

  // ---- Elo ----
  function elo(ra, rb, score, gamesA) { const k = (gamesA || 0) < 20 ? 32 : 16, exp = 1 / (1 + Math.pow(10, (rb - ra) / 400)); return Math.round(k * (score - exp)); }

  // ---- spectator pool: everyone who picked the result shares the whole pool; nobody picked it = everyone gets their chips back ----
  function poolOdds(bets) { const p = { w: 0, b: 0, d: 0 }; for (const t of bets || []) p[t.side] += t.amount; const tot = p.w + p.b + p.d; return { pools: p, total: tot, x: { w: p.w ? tot / p.w : 0, b: p.b ? tot / p.b : 0, d: p.d ? tot / p.d : 0 } }; }
  function poolPay(bets, outcome) {
    bets = bets || []; const tot = bets.reduce((a, t) => a + t.amount, 0);
    if (outcome === 'refund') return bets.map(t => t.amount);
    const win = bets.reduce((a, t) => a + (t.side === outcome ? t.amount : 0), 0);
    if (!win) return bets.map(t => t.amount);
    const pay = bets.map(t => t.side === outcome ? Math.floor(t.amount * tot / win) : 0);
    let left = tot - pay.reduce((a, b) => a + b, 0);
    for (let i = 0; i < bets.length && left > 0; i++) if (bets[i].side === outcome) { pay[i]++; left--; }   // odd chips go to the earliest winning tickets
    return pay;
  }

  // ---- practice bot: alpha-beta on material + piece-square tables ----
  const PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, -20, -20, 10, 10, 5, 5, -5, -10, 0, 0, -10, -5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, 5, 10, 25, 25, 10, 5, 5, 10, 10, 20, 30, 30, 20, 10, 10, 50, 50, 50, 50, 50, 50, 50, 50, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 5, 5, 0, -20, -40, -30, 5, 10, 15, 15, 10, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 10, 15, 15, 10, 0, -30, -40, -20, 0, 0, 0, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 5, 0, 0, 0, 0, 5, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 0, 0, 0, 0, 0, 0, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 5, 5, 0, 0, 0, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 5, 10, 10, 10, 10, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 5, 0, 0, 0, 0, -10, -10, 5, 5, 5, 5, 5, 0, -10, 0, 0, 5, 5, 5, 5, 0, -5, -5, 0, 5, 5, 5, 5, 0, -5, -10, 0, 5, 5, 5, 5, 0, -10, -10, 0, 0, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [20, 30, 10, 0, 0, 10, 30, 20, 20, 20, 0, 0, 0, 0, 20, 20, -10, -20, -20, -20, -20, -20, -20, -10, -20, -30, -30, -40, -40, -30, -30, -20, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30]
  };
  const PV = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  function evalW(s) { let v = 0; for (let sq = 0; sq < 64; sq++) { const p = s.b[sq]; if (!p) continue; const t = p.toLowerCase(); if (p === t) v -= PV[t] + PST[t][(7 - (sq >> 3)) * 8 + (sq & 7)]; else v += PV[t] + PST[t][sq]; } return v; }
  function botMove(g, level, rnd) {
    rnd = rnd || Math.random;
    const depth = { easy: 1, club: 2, sharp: 3, master: 3 }[level] || 2, noise = { easy: 220, club: 60, sharp: 15, master: 0 }[level] || 40;
    const s0 = g.s, sign = s0.turn === 'w' ? 1 : -1; let nodes = 0;
    const order = ms => ms.sort((a, b) => (b.cap ? PV[b.cap.toLowerCase()] : 0) - (a.cap ? PV[a.cap.toLowerCase()] : 0) + (b.promo ? 800 : 0) - (a.promo ? 800 : 0));
    function search(s, d, a, b) {
      nodes++;
      const ms = legal(s);
      if (!ms.length) return inCheck(s, s.turn) ? -100000 - d : 0;
      if (d === 0 || nodes > 60000) return (s.turn === 'w' ? 1 : -1) * evalW(s);
      for (const m of order(ms)) { const v = -search(make(s, m), d - 1, -b, -a); if (v >= b) return v; if (v > a) a = v; }
      return a;
    }
    let best = null, bestV = -Infinity;
    const ms = order(legal(s0));
    for (const m of ms) {
      const n = make(s0, m); let v;
      const reps = g.keys.filter(k => k === posKey(n)).length; if (reps >= 2) v = 0; else v = -search(n, depth - 1, -Infinity, Infinity);
      v += (rnd() - 0.5) * noise;
      if (v > bestV) { bestV = v; best = m; }
    }
    void sign;
    return best && { from: sqName(best.from), to: sqName(best.to), promo: best.promo || undefined };
  }

  function perft(s, d) { if (d === 0) return 1; const ms = legal(s); if (d === 1) return ms.length; let n = 0; for (const m of ms) n += perft(make(s, m), d - 1); return n; }

  return { START, parseFEN, toFEN, legal, make, inCheck, attacked, san, posKey, insufficient, canMate, newGame, play, statusOf, fromMoves, material, pgn, elo, poolOdds, poolPay, botMove, perft, sqName, sqOf, colorOf, opp };
});
