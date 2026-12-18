// Chess Lounge + Give Me Money Please: rules, chip conservation and abuse tests.
// Rules only:          node scripts/chess_beg_sim.js
// Against a server:    node scripts/chess_beg_sim.js http://localhost:3392 [matches]
// Start the server for it with:
//   PORT=3392 BANK_FILE=/tmp/chess-bank.json NEW_BANK=100000 TIP_MIN_HANDS=0 TIP_MIN_AGE_MS=0 CHESS_ABORT_MS=1500 \
//   CHESS_ABANDON_MS=1200 CHESS_GRACE_MS=1200 CHESS_BOT_MS=30 CHESS_TC_SCALE=0.02 QUIET_LOUNGE=1 node server/index.js
const C = require('../src/chess.js');
const CFG = require('../src/lounge-config.js');
let fails = 0, passes = 0; const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FAIL ' + m); } if (process.env.VERBOSE || !c) return; };
const say = m => console.log('ok   ' + m);
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------------- 1. rules ---------------- */
function rules() {
  const P = [[C.START, [20, 400, 8902, 197281]], ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862]],
    ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238]], ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467]],
    ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379]]];
  for (const [f, exp] of P) exp.forEach((n, i) => ok(C.perft(C.parseFEN(f), i + 1) === n, 'perft ' + f + ' d' + (i + 1)));
  say('perft: start, Kiwipete, endgame, promotions and position 5 all match');
  const L = (fen) => C.legal(C.parseFEN(fen)).map(m => C.sqName(m.from) + C.sqName(m.to) + (m.promo || '') + (m.castle ? 'c' : ''));
  // castling through check is refused; castling out of check is refused
  ok(!L('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1').length === false && L('r3k2r/8/8/8/8/5r2/8/R3K2R w KQkq - 0 1').filter(x => x.endsWith('c')).join() === 'e1c1c', 'castling through an attacked f1 refused, queenside allowed');
  ok(!L('4k3/8/8/8/8/8/4r3/R3K2R w KQ - 0 1').some(x => x.endsWith('c')), 'no castling out of check');
  ok(!L('4k3/8/8/8/8/8/8/RN2K2R w KQ - 0 1').some(x => x === 'e1c1c') && L('4k3/8/8/8/8/8/8/RN2K2R w KQ - 0 1').includes('e1g1c'), 'queenside blocked by a piece on b1');
  // en passant, and its expiry
  let g = C.fromMoves([{ from: 'e2', to: 'e4' }, { from: 'a7', to: 'a6' }, { from: 'e4', to: 'e5' }, { from: 'd7', to: 'd5' }]);
  ok(C.legal(g.s).some(m => m.ep), 'en passant available right after d7-d5');
  C.play(g, 'a2', 'a3'); C.play(g, 'h7', 'h6');
  ok(!C.legal(g.s).some(m => m.ep), 'en passant gone a move later');
  // the rank-5 en passant discovered check
  ok(!L('8/8/8/KPp4r/8/8/8/7k w - c6 0 1').includes('b5c6'), 'en passant that exposes the king along the rank is illegal');
  // pins and double check
  ok(!L('4k3/4r3/8/8/8/8/4B3/4K3 w - - 0 1').some(x => x.startsWith('e2')), 'pinned bishop cannot leave the file');
  ok(L('4k3/8/8/8/8/5n2/8/r3K3 w - - 0 1').every(x => x.startsWith('e1')), 'double check: only king moves');
  // promotion to every piece, SAN
  g = C.newGame('8/P6k/8/8/8/8/8/K7 w - - 0 1');
  ok(C.legal(g.s).filter(m => m.promo).length === 4, 'four promotion choices');
  ok(C.play(g, 'a7', 'a8').error, 'promotion without a choice is refused');
  ok(C.play(g, 'a7', 'a8', 'n').san === 'a8=N', 'underpromotion to a knight');
  ok(C.fromMoves([{ from: 'f2', to: 'f3' }, { from: 'e7', to: 'e5' }, { from: 'g2', to: 'g4' }, { from: 'd8', to: 'h4' }]).over.reason === 'checkmate', "fool's mate is checkmate");
  ok(C.statusOf(C.newGame('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')).reason === 'stalemate', 'stalemate is a draw');
  ok(C.statusOf(C.newGame('8/8/8/8/8/8/8/k1K5 w - - 0 1')).reason === 'insufficient', 'K v K');
  ok(C.insufficient(C.parseFEN('8/8/8/8/8/8/2b5/k1K1B3 w - - 0 1')) === false && C.insufficient(C.parseFEN('8/8/8/8/8/8/1b6/k1K1B3 w - - 0 1')) === true, 'opposite vs same coloured bishops');
  ok(!C.canMate(C.parseFEN('8/8/8/8/8/8/1n6/k1K1Q3 w - - 0 1'), 'b') && C.canMate(C.parseFEN('8/8/8/8/8/8/1n6/k1K1Q3 w - - 0 1'), 'w'), 'K+N cannot mate (timeout draw rule)');
  g = C.newGame(); for (let i = 0; i < 2; i++) { C.play(g, 'g1', 'f3'); C.play(g, 'g8', 'f6'); C.play(g, 'f3', 'g1'); C.play(g, 'f6', 'g8'); }
  ok(g.over && g.over.reason === 'threefold', 'threefold repetition');
  g = C.newGame('4k3/8/8/8/8/8/8/R3K3 w Q - 99 80'); C.play(g, 'a1', 'a2'); ok(g.over && g.over.reason === 'fifty', 'fifty-move rule at 100 half-moves');
  g = C.newGame('4k3/8/8/8/8/8/P7/R3K3 w Q - 99 80'); C.play(g, 'a2', 'a3'); ok(!g.over && g.s.half === 0, 'pawn move resets the fifty-move count');
  // repetition keys: castling rights make positions different
  ok(C.posKey(C.parseFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1')) !== C.posKey(C.parseFEN('r3k2r/8/8/8/8/8/8/R3K2R w Kkq - 0 1')), 'castling rights are part of the repetition key');
  ok(C.posKey(C.parseFEN('4k3/8/8/8/4P3/8/8/4K3 b - e3 0 1')) === C.posKey(C.parseFEN('4k3/8/8/8/4P3/8/8/4K3 b - - 0 1')), 'an en passant square nobody can use is ignored');
  // SAN disambiguation
  g = C.newGame('4k3/8/8/8/8/8/8/1N1NK3 w - - 0 1'); ok(C.play(g, 'b1', 'c3').san === 'Nbc3', 'Nbc3 file disambiguation');
  g = C.newGame('R7/8/7k/8/8/8/8/R3K3 w - - 0 1'); ok(C.play(g, 'a1', 'a4').san === 'R1a4', 'R1a4 rank disambiguation');
  g = C.newGame('r3k3/8/8/8/8/8/8/4K2R w K - 0 1'); ok(C.play(g, 'e1', 'g1').san === 'O-O', 'O-O');
  say('rules: castling, en passant (and its expiry and the rank pin), pins, double check, promotion, mate, stalemate, insufficient, threefold, fifty, SAN');
  // pool math: chips conserved to the chip, earliest winners get the odd chips, nobody right = refund
  const bets = [{ side: 'w', amount: 333 }, { side: 'b', amount: 100 }, { side: 'w', amount: 334 }, { side: 'd', amount: 1 }];
  for (const o of ['w', 'b', 'd']) { const p = C.poolPay(bets, o); ok(p.reduce((a, b) => a + b, 0) === 768, 'pool conserves chips (' + o + ')'); }
  ok(C.poolPay([{ side: 'w', amount: 50 }, { side: 'b', amount: 70 }], 'd').join() === '50,70', 'nobody on the result: refund');
  ok(C.poolPay([{ side: 'w', amount: 1 }, { side: 'w', amount: 1 }, { side: 'b', amount: 1 }], 'w').join() === '2,1,0', 'odd chip to the earliest winner');
  ok(C.elo(1200, 1200, 1, 0) === 16 && C.elo(1200, 1200, 1, 30) === 8, 'Elo K-factor 32 then 16');
  say('pari-mutuel pool and Elo');
  // the bot finds mate in one and plays legal moves
  const bm = C.botMove(C.newGame('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1'), 'club'); ok(bm && bm.from === 'a1' && bm.to === 'a8', 'bot finds back-rank mate');
  say('bot');
}

/* ---------------- 2+. server ---------------- */
async function server(URL0, matches) {
  const { io } = require('socket.io-client');
  const client = () => new Promise(r => { const s = io(URL0, { transports: ['websocket'], forceNew: true }); s.call = (ev, a) => new Promise(res => s.emit(ev, a, x => res(x || {}))); s.on('connect', () => r(s)); });
  const sig = Math.random().toString(36).slice(2, 6);
  const mk = async (n) => { const s = await client(); const r = await s.call('comp.signup', { name: 'Ch' + sig + n, pin: '1234' }); if (r.error) throw new Error(r.error); s.pid = r.player.id; s.name = r.player.name; return s; };
  const players = []; for (let i = 0; i < 10; i++) players.push(await mk('p' + i));
  const specs = []; for (let i = 0; i < 25; i++) specs.push(await mk('s' + i));
  const all = players.concat(specs);
  const bankOf = async s => (await s.call('comp.me')).player.bank;
  const total = async () => { let t = 0; for (const s of all) t += await bankOf(s); return t; };
  const t0 = await total(); say('35 accounts, ' + t0.toLocaleString() + ' chips in all');
  const states = new Map(); players[0].on('chess.state', st => states.set(st.id, st));
  let L = await players[0].call('chess.list'); const NB = L.boards.length; ok(NB >= 3 && NB <= 5, NB + ' boards');
  // clear any leftovers
  const st = id => states.get(id) || L.boards.find(b => b.id === id);

  /* --- edge 1: stakes change resets the other player's ready --- */
  const [A, B] = players;
  ok((await A.call('chess.sit', { boardId: 1, color: 'w' })).ok, 'A sits white on board 1');
  ok((await B.call('chess.sit', { boardId: 1, color: 'b' })).ok, 'B sits black');
  await A.call('chess.setup', { boardId: 1, tc: 'blitz_3_2', wager: 500 });
  let g = await B.call('chess.get', { boardId: 1 }); const rev = g.state.setup.rev;
  ok((await B.call('chess.ready', { boardId: 1, rev })).ok, 'B locks 500');
  await A.call('chess.setup', { boardId: 1, wager: 2500 });
  g = await B.call('chess.get', { boardId: 1 }); ok(!g.state.ready.b && g.state.setup.wager === 2500, 'raising the stakes clears B’s ready');
  ok((await B.call('chess.ready', { boardId: 1, rev })).error, 'B’s old confirmation (rev ' + rev + ') is refused');
  // bad wagers
  for (const w of [-5, 1.5, 'x', '500', 5, CFG.CHESS_MAX_WAGER_STANDARD + 1]) ok((await A.call('chess.setup', { boardId: 1, wager: w })).error, 'wager ' + w + ' refused');
  say('stakes reset ready; NaN/negative/float/huge wagers refused');
  await A.call('chess.setup', { boardId: 1, wager: 1000, tc: 'blitz_3_2' });
  /* --- spectator bets before the start, player can't bet, bettor can't sit --- */
  const S0 = specs[0], S1 = specs[1], S2 = specs[2];
  ok((await A.call('chess.specBet', { boardId: 1, side: 'w', amount: 100 })).error, 'a player can’t side-bet on their own match');
  ok((await S0.call('chess.specBet', { boardId: 1, side: 'w', amount: 300, actionId: 'x1' })).ok, 'spectator bets White');
  const dup = await S0.call('chess.specBet', { boardId: 1, side: 'w', amount: 300, actionId: 'x1' }); ok(dup.ok, 'same actionId replays the first answer');
  ok((await S0.call('chess.specBet', { boardId: 1, side: 'b', amount: 300, actionId: 'x2' })).error, 'one bet per spectator');
  ok((await S0.call('chess.sit', { boardId: 1 })).error, 'a spectator with a bet on this match can’t take a seat in it');
  ok((await S0.call('chess.sit', { boardId: 2 })).ok, 'a bettor can still sit at another board');
  await S0.call('chess.leave', { boardId: 2 });
  ok((await S1.call('chess.specBet', { boardId: 1, side: 'b', amount: 200 })).ok && (await S2.call('chess.specBet', { boardId: 1, side: 'd', amount: 10 })).ok, 'two more bets');
  g = await A.call('chess.get', { boardId: 1 }); ok(g.state.spec.total === 510, 'pool 510');
  /* --- start, abort if nobody moves (refund all) --- */
  g = await A.call('chess.get', { boardId: 1 });
  await A.call('chess.ready', { boardId: 1, rev: g.state.setup.rev }); const go = await B.call('chess.ready', { boardId: 1, rev: g.state.setup.rev }); ok(go.ok && go.started, 'both locked: match on');
  g = await A.call('chess.get', { boardId: 1 }); ok(g.state.pot === 2000 && g.state.phase === 'active', 'pot 2,000 in escrow');
  await sleep(2600); g = await A.call('chess.get', { boardId: 1 }); ok(g.state.phase === 'over' && g.state.result.reason === 'aborted', 'unplayed match cancelled after the move-1 timer');
  ok(await total() === t0, 'abort refunded everyone to the chip');
  say('side bets, abort refund');
  /* --- full match with moves, lock after move 5, resign race, payout --- */
  g = await A.call('chess.get', { boardId: 1 });
  ok((await A.call('chess.rematch', { boardId: 1 })).ok, 'rematch (swap colours)'); g = await A.call('chess.get', { boardId: 1 });
  ok(g.state.seats.w.name === B.name, 'colours swapped');
  await B.call('chess.ready', { boardId: 1, rev: g.state.setup.rev });
  g = await A.call('chess.get', { boardId: 1 }); ok(g.state.phase === 'active', 'rematch started');
  const Wp = B, Bp = A;
  ok((await S0.call('chess.specBet', { boardId: 1, side: 'b', amount: 500 })).ok, 'bet during the opening');
  ok((await Bp.call('chess.move', { boardId: 1, from: 'e7', to: 'e5' })).error, 'moving on the opponent’s turn refused');
  ok((await Wp.call('chess.move', { boardId: 1, from: 'e2', to: 'e5' })).error, 'illegal move refused');
  const seq = [['e2', 'e4'], ['e7', 'e5'], ['g1', 'f3'], ['b8', 'c6'], ['f1', 'c4'], ['g8', 'f6'], ['d2', 'd3'], ['f8', 'c5'], ['c2', 'c3']];
  for (let i = 0; i < seq.length; i++) { const p = i % 2 ? Bp : Wp; const r = await p.call('chess.move', { boardId: 1, from: seq[i][0], to: seq[i][1], actionId: 'm' + i }); ok(r.ok, 'move ' + seq[i].join('')); }
  ok((await S1.call('chess.specBet', { boardId: 1, side: 'w', amount: 50 })).error === 'Betting locked for this match — enjoy the game!', 'bet after move 5 refused');
  // same-ms race: resign + move
  const [r1, r2] = await Promise.all([Bp.call('chess.resign', { boardId: 1, actionId: 'rs1' }), Bp.call('chess.move', { boardId: 1, from: 'd7', to: 'd6' })]);
  // the two packets can reach the board queue in either order: move-then-resign is fine, a move after the resign must be refused
  { const gs = (await Bp.call('chess.get', { boardId: 1 })).state; ok(r1.ok && gs.result && gs.result.reason === 'resign' && gs.moves.length === (r2.ok ? 10 : 9), 'resign and a move at once: the game ends once, by resignation (move ' + (r2.ok ? 'landed first' : 'refused') + ')'); }
  const r3 = await Bp.call('chess.resign', { boardId: 1, actionId: 'rs1' }); ok(r3.ok, 'duplicate resign actionId replays');
  g = await A.call('chess.get', { boardId: 1 }); ok(g.state.result.result === 'w' && g.state.result.xfer.w === 1000, 'White wins 1,000');
  ok(await total() === t0, 'conserved after a paid match + side bet');
  say('move legality, turn order, lock after move 5, resign/move race, payout');
  /* --- timeout, abandonment claim, bot practice --- */
  await A.call('chess.leave', { boardId: 1 }); await B.call('chess.leave', { boardId: 1 });
  {
    const [P, Q] = [players[8], players[9]];
    await P.call('chess.sit', { boardId: 2, color: 'w' }); await Q.call('chess.sit', { boardId: 2, color: 'b' });
    await P.call('chess.setup', { boardId: 2, tc: 'bullet_1', wager: 100 }); let s = (await P.call('chess.get', { boardId: 2 })).state;
    await P.call('chess.ready', { boardId: 2, rev: s.setup.rev }); await Q.call('chess.ready', { boardId: 2, rev: s.setup.rev });
    await P.call('chess.move', { boardId: 2, from: 'e2', to: 'e4' }); await Q.call('chess.move', { boardId: 2, from: 'e7', to: 'e5' });
    await sleep(+process.env.TC_WAIT || 2200); s = (await P.call('chess.get', { boardId: 2 })).state;
    ok(s.phase === 'over' && s.result.reason === 'timeout' && s.result.result === 'b', 'White flagged on the server clock: Black wins (' + (s.result && s.result.reason) + ')');
    // untimed: silent opponent, claim, grace, win
    await P.call('chess.rematch', { boardId: 2 }); s = (await P.call('chess.get', { boardId: 2 })).state;
    await Q.call('chess.setup', { boardId: 2, tc: 'untimed', wager: 200 }); s = (await P.call('chess.get', { boardId: 2 })).state;
    await P.call('chess.ready', { boardId: 2, rev: s.setup.rev }); await Q.call('chess.ready', { boardId: 2, rev: s.setup.rev });
    s = (await P.call('chess.get', { boardId: 2 })).state; const Wq = s.seats.w.name === P.name ? P : Q, Bq = Wq === P ? Q : P;
    await Wq.call('chess.move', { boardId: 2, from: 'd2', to: 'd4' }); await Bq.call('chess.move', { boardId: 2, from: 'd7', to: 'd5' });
    ok((await Bq.call('chess.claimAbandon', { boardId: 2 })).error, 'can’t claim before the silence limit');
    await sleep(1400); const cl = await Bq.call('chess.claimAbandon', { boardId: 2, actionId: 'ab1' }); ok(cl.ok, 'claim after the silence limit');
    await Wq.call('chess.move', { boardId: 2, from: 'c2', to: 'c4' }); s = (await P.call('chess.get', { boardId: 2 })).state; ok(s.phase === 'active' && !s.abandon, 'a move during the grace ping cancels the claim');
    await sleep(1400); await Bq.call('chess.claimAbandon', { boardId: 2 }).then(r => ok(r.error, 'can’t claim on your own move'));
    await Bq.call('chess.move', { boardId: 2, from: 'e7', to: 'e6' }); await sleep(1400); await Bq.call('chess.claimAbandon', { boardId: 2 }); await sleep(1600);
    s = (await P.call('chess.get', { boardId: 2 })).state; ok(s.phase === 'over' && s.result.reason === 'abandoned' && s.result.result === 'b', 'abandonment awarded after the grace period');
    await P.call('chess.leave', { boardId: 2 }); await Q.call('chess.leave', { boardId: 2 });
    // bot practice game
    await P.call('chess.sit', { boardId: 2 }); ok((await P.call('chess.bot', { boardId: 2, level: 'easy' })).ok, 'bot sits across');
    ok((await P.call('chess.setup', { boardId: 2, wager: 100 })).error, 'no wagers against bots');
    s = (await P.call('chess.get', { boardId: 2 })).state; const pc = s.seats.w.bot ? 'b' : 'w'; await P.call('chess.ready', { boardId: 2, rev: s.setup.rev });
    const G2 = C.newGame(); let n = 0;
    while (n < 30) { s = (await P.call('chess.get', { boardId: 2 })).state; if (s.phase !== 'active') break; const fen = s.fen; if (fen.split(' ')[1] === pc) { const ms = C.legal(C.parseFEN(fen)); const m = ms[0]; await P.call('chess.move', { boardId: 2, from: C.sqName(m.from), to: C.sqName(m.to), promo: m.promo }); n++; } else await sleep(40); }
    s = (await P.call('chess.get', { boardId: 2 })).state; ok(s.moves.length >= 20 || s.phase === 'over', 'bot answered ' + s.moves.length + ' plies');
    if (s.phase === 'active') await P.call('chess.resign', { boardId: 2 }); await P.call('chess.leave', { boardId: 2 }); void G2;
  }
  ok(await total() === t0, 'conserved after timeout, abandonment and bot games');
  say('server clock timeout, abandonment claim + grace, bot practice');
  /* --- concurrent boards: random legal games, resigns, draws, timeouts --- */
  const nMatch = matches || 60;
  let done = 0, reasons = {};
  async function runBoard(id, pa, pb) {
    while (done < nMatch) {
      const n = done++;
      await pa.call('chess.leave', { boardId: id }); await pb.call('chess.leave', { boardId: id });
      let a = await pa.call('chess.sit', { boardId: id, color: 'w' }), b = await pb.call('chess.sit', { boardId: id, color: 'b' });
      if (a.error || b.error) { ok(false, 'sit ' + id + ' ' + (a.error || b.error)); return; }
      const tcs = ['bullet_1', 'blitz_3_2', 'rapid_10', 'untimed'];
      await pa.call('chess.setup', { boardId: id, tc: tcs[n % 4], wager: [0, 100, 500, 1000, 2500][n % 5], rated: n % 3 !== 0 });
      let s = (await pa.call('chess.get', { boardId: id })).state;
      // spectators pile in
      for (let k = 0; k < 4; k++) { const sp = specs[(n * 4 + k) % specs.length]; await sp.call('chess.specBet', { boardId: id, side: 'wbd'[(n + k) % 3], amount: 10 + ((n * 37 + k * 11) % 400), actionId: 'b' + n + '-' + k }); }
      await pa.call('chess.ready', { boardId: id, rev: s.setup.rev }); const go = await pb.call('chess.ready', { boardId: id, rev: s.setup.rev });
      if (!go.started) { if (/daily limit/.test(go.error || '')) { reasons.pairCap = (reasons.pairCap || 0) + 1; await pa.call('chess.leave', { boardId: id }); continue; } ok(false, 'start ' + id + ' ' + JSON.stringify(go)); return; }
      const G = C.newGame(); let ply = 0, end = null;
      const plan = n % 6;   // 0 resign, 1 draw offer, 2 play to the end, 3 abort, 4 duplicate moves, 5 random until ply 40 then resign
      if (plan === 3) { await sleep(1700); } else {
        while (!G.over && ply < 120) {
          const P = G.s.turn === 'w' ? pa : pb, ms = C.legal(G.s), m = ms[Math.floor(Math.random() * ms.length)];
          const mv = { boardId: id, from: C.sqName(m.from), to: C.sqName(m.to), promo: m.promo, actionId: 'g' + n + '-' + ply };
          const r = await P.call('chess.move', mv); if (r.error) { const ss = (await pa.call('chess.get', { boardId: id })).state; if (ss.phase === 'over') { end = ss.result; break; } ok(false, 'move refused: ' + r.error); break; }
          if (plan === 4) { const r2 = await P.call('chess.move', mv); ok(r2.ok, 'duplicate move actionId replayed'); }
          C.play(G, m.from, m.to, m.promo); ply++;
          if (plan === 0 && ply === 12) { await P.call('chess.resign', { boardId: id }); break; }
          if (plan === 1 && ply === 10) { await pa.call('chess.offerDraw', { boardId: id }); await pa.call('chess.offerDraw', { boardId: id }); await pb.call('chess.respondDraw', { boardId: id, accept: true }); break; }
          if (plan === 5 && ply === 40) { await P.call('chess.resign', { boardId: id }); break; }
        }
        if (!G.over && !end) { s = (await pa.call('chess.get', { boardId: id })).state; if (s.phase === 'active') await pa.call('chess.resign', { boardId: id }); }
      }
      await sleep(30);
      s = (await pa.call('chess.get', { boardId: id })).state;
      if (s.phase !== 'over') { ok(false, 'board ' + id + ' stuck in ' + s.phase); return; }
      reasons[s.result.reason] = (reasons[s.result.reason] || 0) + 1;
    }
  }
  const tasks = []; for (let id = 1; id <= NB; id++) tasks.push(runBoard(id, players[(id * 2) % 10], players[(id * 2 + 1) % 10]));
  await Promise.all(tasks);
  await sleep(500);
  const t1 = await total(); ok(t1 === t0, 'chip conservation over ' + nMatch + ' matches on ' + NB + ' boards: ' + t0 + ' -> ' + t1);
  say(nMatch + ' concurrent matches: ' + JSON.stringify(reasons));
  /* --- Give Me Money Please --- */
  const [U, V, X] = [specs[10], specs[11], specs[12]];
  ok((await U.call('beg.post', { message: '<script>alert(1)</script>Rivered again lol', tag: 'badbeat', goal: 1000 })).card.msg.indexOf('<') < 0, 'HTML stripped from pleas');
  for (const bad of ['send to venmo pls', 'visit http://x.co', 'add me @bob', 'call 555 123 4567', 'need $5', 'x'.repeat(81), '', 'fuck this']) ok((await V.call('beg.post', { message: bad, tag: 'broke' })).error, 'blocked plea: ' + bad.slice(0, 20));
  ok((await U.call('beg.post', { message: 'again', tag: 'broke' })).error, 'post cooldown');
  ok((await V.call('beg.post', { message: 'Need 400 for the Golden Duck', tag: 'saving', goal: 400 })).ok, 'V posts');
  let list = await X.call('beg.list'); const cu = list.cards.find(c => c.name === U.name), cv = list.cards.find(c => c.name === V.name);
  ok((await U.call('beg.tip', { cardId: cu.id, amount: 50 })).error, 'self-tip refused');
  for (const a of [NaN, -10, 9, 5001, 12.5, '50', Infinity]) ok((await X.call('beg.tip', { cardId: cv.id, amount: a })).error, 'tip ' + a + ' refused');
  const tb = await total();
  const tips = []; for (let i = 0; i < 40; i++) tips.push(specs[13 + (i % 10)].call('beg.tip', { cardId: cv.id, amount: 50, actionId: 'tp' + (i % 20) }));
  const tr = await Promise.all(tips);
  list = await X.call('beg.list'); const cv2 = list.cards.find(c => c.id === cv.id);
  ok(cv2.raised === 400 && cv2.funded, 'concurrent tips fund exactly to the goal (' + cv2.raised + ')');
  ok(tr.filter((r, i) => r.ok && i < 20).reduce((a, r) => a + r.given, 0) === 400 && tr.every((r, i) => i < 20 || JSON.stringify(r) === JSON.stringify(tr[i - 20])), 'tips that went through add to 400');
  ok(await total() === tb, 'tips conserve chips');
  ok((await X.call('beg.tip', { cardId: cv.id, amount: 50 })).error, 'funded card takes no more');
  // receive cap
  for (let i = 0; i < 3; i++) await specs[14 + i].call('beg.tip', { cardId: cu.id, amount: 5000 });
  list = await X.call('beg.list'); ok(list.cards.find(c => c.id === cu.id).raised <= 1000, 'goal clamps tips');
  ok((await X.call('beg.react', { cardId: cu.id, emoji: 'laugh' })).ok && (await X.call('beg.react', { cardId: cu.id, emoji: 'laugh' })).error, 'one laugh per card');
  ok(list.hearts.length > 0, 'Big Hearts plaque has givers');
  say('Give Me Money: sanitising, cooldown, self-tip, bad amounts, 40 racing tips, goal stamp, conservation, reactions');
  // daily loss limit covers chess side bets (and locking in a wagered board)
  { const Z = specs[23]; await Z.call('comp.limit', { set: 100 });
    await specs[22].call('beg.post', { message: 'Saving up for a chess rematch', tag: 'saving' });
    const cz = (await Z.call('beg.list')).cards.find(c => c.name === specs[22].name && !c.funded);
    const tz = cz ? await Z.call('beg.tip', { cardId: cz.id, amount: 100 }) : { error: 'no open plea' }; const lz = await Z.call('comp.limit', {}); if (process.env.DBG) console.log('tip', JSON.stringify(tz), 'limit', JSON.stringify(lz));
    const r = await Z.call('chess.specBet', { boardId: 1, side: 'w', amount: 10 });
    ok(r.limit === true, 'a player past their daily loss limit can’t place a chess side bet (' + (r.error || 'no error') + ')');
    const r2 = await Z.call('chess.sit', { boardId: 1 }); ok(!r2.limit, 'sitting down is not a wager'); if (r2.ok) await Z.call('chess.leave', { boardId: 1 }); }
  // one account, two boards, same instant: only one seat
  { const Y = specs[24]; const rs = await Promise.all([2, 3, 4].map(id => Y.call('chess.sit', { boardId: id })));
    ok(rs.filter(r => r.ok).length <= 1, 'simultaneous sits on several boards seat the account once (' + rs.map(r => r.ok ? 'ok' : r.error).join(' / ') + ')');
    for (const id of [2, 3, 4]) await Y.call('chess.leave', { boardId: id }); }
  say('loss limit covers side bets; no double seats');
  const tEnd = await total(); ok(tEnd === t0, 'final conservation ' + t0 + ' -> ' + tEnd);
  for (const s of all) s.close();
}

(async () => {
  const t = Date.now();
  rules();
  if (process.argv[2]) await server(process.argv[2], +process.argv[3] || 60);
  console.log((fails ? fails + ' FAILED, ' : 'ALL PASSED, ') + passes + ' checks, ' + ((Date.now() - t) / 1000).toFixed(1) + ' s');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
