// Server-side dealer for competitive tables and (since Dec 15) casual tables made with settings.srvDrive: runs bots, deals, timeouts and the next hand,
// so a table never stalls because a player's phone went to sleep or a tab is in the background.
// Same rules as the in-browser driver in src/ui.js (tick / pokerDriver / bjDriver / ibDriver).
const FE = require('../src/engine.js');

module.exports = function ({ docs, pushDoc, COMP, children }) {
  const SEEN = new Map(), FX = +process.env.TABLE_PACE || 1;   // tests run the tables faster
  const since = k => { let t = SEEN.get(k); if (t === undefined) { t = Date.now(); SEEN.set(k, t); } return Date.now() - t; };
  const busy = new Set();

  function present(code) {
    const t = Date.now(), out = new Set();
    for (const c of children('rooms/' + code + '/presence')) { const e = docs.get(c.path); if (e && t - e.at < 65000 && c.data && c.data.id) out.add(c.data.id); }
    return out;
  }
  function humansAround(room, pres) { return room.seats.some(s => s && !s.bot && !s.away && !s.sittingOut && pres.has(s.id)); }

  // apply one move the same way a client's compare-and-set would
  function run(path, fn) {
    const e = docs.get(path); if (!e || !e.data) return;
    const cur = e.data, t = Date.now();
    let res; try { res = fn(JSON.parse(JSON.stringify(cur)), t); } catch (err) { console.log('driver error', path, err && err.message); return; }
    if (!res || res.error) return;
    const next = res.state || res; next.updatedAt = t; next.rev = (cur.rev || 0) + 1;
    const bad = COMP.check(path, cur, next);
    if (bad) { console.log('driver refused', path, bad); return; }
    docs.set(path, { data: next, at: t });
    COMP.after(path, cur, next);
    pushDoc(path);
  }

  function turnTotal(room) { const x = room.turnExtra; return (room.settings.turnSeconds || 30) * 1000 + (x && x.id === room.turnId ? x.ms : 0); }

  function poker(path, room, pres) {
    const code = room.code;
    if (room.phase === 'hand') {
      if (room.runout) {
        const k = code + '-ro-' + room.handNumber + '-' + room.bettingRound, br = room.bettingRound, hn = room.handNumber;
        if (since(k) > 1900 * FX) run(path, (cur, t) => (!cur.runout || cur.bettingRound !== br || cur.handNumber !== hn) ? null : FE.runoutStep(cur, t));
        return;
      }
      const s = room.seats[room.turnSeat]; if (!s) return;
      const tid = room.turnId, el = since(code + '-turn-' + tid);
      const hsh = (tid * 7919 + room.handNumber * 104729) % 1000, Lt = FE.legal(room, room.turnSeat);
      const think = FX * (550 + hsh * 0.7 + (room.bettingRound === 'river' ? 700 : room.bettingRound === 'preflop' ? 0 : 300) + (Lt && Lt.toCall > room.pot * 0.45 ? 900 : 0) + (hsh > 930 ? 1800 : 0));
      if (s.away && !s.bot && COMP.isComp(room)) {
        if (el > 1500) run(path, (cur, t) => { if (cur.turnId !== tid) return null; const x = cur.seats[cur.turnSeat]; if (!x || x.bot || !x.away) return null; const Lc = FE.legal(cur, cur.turnSeat); const r = FE.pokerAct(cur, cur.turnSeat, Lc && Lc.canCheck ? 'check' : 'fold', 0, t); return r.error ? null : r; });
        return;
      }
      if (s.bot || s.away) {   // casual tables: a bot covers an away player's seat
        if (el > think) run(path, (cur, t) => {
          if (cur.turnId !== tid) return null;
          const who = cur.turnSeat; let d = FE.botDecide(cur, who); if (!d) return null;
          const before = cur.seats.map(x => x ? x.stack + (x.contributed || 0) : null);
          let r = FE.pokerAct(cur, who, d.type, d.amount, t);
          if (r.error) { const L2 = FE.legal(cur, who); d = { type: L2 && L2.canCheck ? 'check' : 'fold' }; r = FE.pokerAct(cur, who, d.type, 0, t); }
          if (!r.error && cur.seats[who] && cur.seats[who].bot) { try { FE.botBanter(r.state || r, who, d.type, before, t); } catch (e) {} }
          return r;
        });
        // safety net: if the bot's move was refused or it couldn't decide, time the turn out instead of freezing the table
        if (el > think + 6000) run(path, (cur, t) => cur.turnId !== tid ? null : FE.pokerTimeout(cur, t));
        return;
      }
      if (!pres.has(s.id) && el > 8000) { run(path, cur => { if (cur.turnId !== tid) return null; const x = cur.seats[cur.turnSeat]; if (!x || x.bot) return null; x.away = true; FE.logMsg(cur, '⁣' + x.id + '⁣ disconnected. A bot is covering their seat.'); return cur; }); return; }
      if (el > turnTotal(room)) run(path, (cur, t) => cur.turnId !== tid ? null : FE.pokerTimeout(cur, t));
      return;
    }
    if (room.phase === 'between' && !(room.sng && room.sng.done) && room.settings.autoDeal !== false && humansAround(room, pres)) {
      const hn = room.handNumber;
      if (since(code + '-res-' + hn) > (room.sng && !room.seats.some(x => x && !x.bot && !x.out) ? 2500 : 6500) * FX) run(path, (cur, t) => { if (cur.phase !== 'between' || cur.handNumber !== hn) return null; const r = FE.pokerStart(cur, t); return r.error ? null : r; });
    }
  }

  function bj(path, room, pres) {
    const code = room.code, ts = room.settings.turnSeconds || 30;
    if (room.phase === 'betting') {
      const rd = room.round, el = since(code + '-bet-' + rd), anyReady = room.seats.some(s => s && s.ready);
      if ((FE.bjAllReady(room) && el > 900) || (anyReady && el > 20000)) run(path, (cur, t) => (cur.phase !== 'betting' || cur.round !== rd) ? null : FE.bjDeal(cur, t));
      return;
    }
    if (room.phase === 'insure') { const rd = room.round; if (since(code + '-ins-' + rd) > 11000) run(path, (cur, t) => (cur.phase !== 'insure' || cur.round !== rd) ? null : FE.bjInsureEnd(cur, t)); return; }
    if (room.phase === 'playing') {
      const s = room.seats[room.turn.seat]; if (!s) return;
      const tid = room.turnId, e2 = since(code + '-turn-' + tid);
      if (since(code + '-deal-' + room.round) < 1600) return;
      if (s.away && !s.bot && COMP.isComp(room)) { if (e2 > 1500) run(path, (cur, t) => cur.turnId !== tid ? null : FE.bjTimeout(cur, t)); return; }
      if (s.bot || s.away) {
        if (e2 > 800 + (tid * 7919 % 500)) run(path, (cur, t) => { if (cur.turnId !== tid) return null; const i = cur.turn.seat, Lg = FE.bjLegal(cur, i); if (!Lg) return null; const x = cur.seats[i], h = x.hands[cur.turn.hand]; return FE.bjAct(cur, i, (x.bot ? FE.bjBotMove(cur, i) : FE.bjBasic(h.cards, cur.dealer.cards[0], Lg.double, Lg.split)) || 'stand', t); });
        if (e2 > 7000) run(path, (cur, t) => cur.turnId !== tid ? null : FE.bjTimeout(cur, t));   // safety net: never let a bot freeze the table
        return;
      }
      if (!pres.has(s.id) && e2 > 8000) { run(path, cur => { if (cur.turnId !== tid) return null; const x = cur.seats[cur.turn.seat]; if (!x || x.bot) return null; x.away = true; FE.logMsg(cur, '⁣' + x.id + '⁣ disconnected. A bot is covering their seat.'); return cur; }); return; }
      if (e2 > ts * 1000) run(path, (cur, t) => cur.turnId !== tid ? null : FE.bjTimeout(cur, t));
      return;
    }
    if (room.phase === 'dealer') {
      const n = room.dealer.cards.length, r2 = room.round;
      if (since(code + '-dl-' + r2 + '-' + n) > 950) run(path, (cur, t) => (cur.phase !== 'dealer' || cur.round !== r2 || cur.dealer.cards.length !== n) ? null : FE.bjDealerStep(cur, t));
      return;
    }
    if (room.phase === 'settled' && room.settings.autoDeal !== false && humansAround(room, pres)) {
      const r3 = room.round;
      if (since(code + '-set-' + r3) > 5500) run(path, (cur, t) => (cur.phase !== 'settled' || cur.round !== r3) ? null : FE.bjStartBetting(cur, t));
    }
  }

  function ib(path, room, pres) {
    const code = room.code, ts = room.settings.turnSeconds || 30;
    if (room.phase === 'turn' && room.ib) {
      const s = room.seats[room.ib.seat];
      if (!s) { run(path, cur => { if (cur.phase !== 'turn') return null; cur.phase = 'reveal'; cur.ib.outcome = 'pass'; return cur; }); return; }
      const tid = room.turnId, el = since(code + '-turn-' + tid);
      if (el < 1100) return;
      if (s.away && !s.bot && COMP.isComp(room)) { run(path, (cur, t) => cur.turnId !== tid ? null : FE.ibTimeout(cur, t)); return; }
      if ((s.bot || s.away) && el > 9000) { run(path, (cur, t) => cur.turnId !== tid ? null : FE.ibTimeout(cur, t)); return; }   // safety net
      if (s.bot || s.away) { if (el > 1500 + (tid * 7919 % 900)) run(path, (cur, t) => { if (cur.turnId !== tid) return null; const i = cur.ib.seat, d = FE.ibBotDecide(cur, i); return FE.ibAct(cur, i, d.type, d.amount, t); }); return; }
      if (!pres.has(s.id) && el > 8000) { run(path, cur => { if (cur.turnId !== tid) return null; const x = cur.seats[cur.ib.seat]; if (!x || x.bot) return null; x.away = true; FE.logMsg(cur, '⁣' + x.id + '⁣ disconnected.'); return cur; }); return; }
      if (el > ts * 1000) run(path, (cur, t) => cur.turnId !== tid ? null : FE.ibTimeout(cur, t));
      return;
    }
    if (room.phase === 'reveal' && humansAround(room, pres)) {
      const wait = room.ib && (room.ib.outcome === 'close' || room.ib.outcome === 'pass') ? 1700 : 2900, tid2 = room.turnId;
      if (since(code + '-ibr-' + tid2) > wait) run(path, (cur, t) => (cur.phase !== 'reveal' || cur.turnId !== tid2) ? null : FE.ibNext(cur, t));
    }
  }

  // Players drift in and out like a real casino: a table starts almost empty, and every minute or two someone from the
  // floor sits down, up to a comfortable number for that game. Now and then one of them cashes out and leaves.
  const WALK = new Map();
  const WS = +process.env.WALK_SCALE || 1; // tests speed the walk-ins up
  function walkIns(path, room, pres) {
    const code = room.code;
    if (!humansAround(room, pres)) { const w0 = WALK.get(code); if (w0) w0.hum = false; return; }
    const w = WALK.get(code) || WALK.set(code, { next: Date.now() + (12000 + Math.random() * 18000) * WS, leave: Date.now() + (240000 + Math.random() * 300000) * WS, hum: true }).get(code);
    // a real player just sat down: someone from the floor wanders over soon
    if (!w.hum) { w.hum = true; w.next = Math.min(w.next, Date.now() + (12000 + Math.random() * 18000) * WS); }
    const h = [...code].reduce((a, c) => a + c.charCodeAt(0), 0), target = room.game === 'poker' ? 4 + h % 2 : room.game === 'blackjack' ? 2 + h % 2 : 3;
    const seated = room.seats.filter(Boolean).length, now = Date.now();
    if (now >= w.next) {
      w.next = now + (30000 + Math.random() * 45000) * WS;
      if (seated < target && room.seats.some(x => !x)) run(path, (cur, t) => { const i = FE.spreadEmpty(cur); if (i < 0) return null; const b = (cur.game === 'poker' && FE.rotateBot(cur, t)) || FE.makeBot(cur, t); b.skill = 'expert'; cur.seats[i] = b; if (cur.game === 'blackjack' && cur.phase === 'betting') FE.bjBotBet(cur, b); FE.logMsg(cur, b.botName + ' sits down.'); return cur; });
    }
    const calm = room.phase === 'lobby' || room.phase === 'between' || room.phase === 'settled' || room.phase === 'betting' || (room.game === 'inbetween' && room.phase === 'reveal');
    if (now >= w.leave && calm) {
      w.leave = now + (240000 + Math.random() * 360000) * WS;
      const bots = room.seats.map((x, i) => (x && x.bot && !FE.seatBusy(room, i)) ? i : -1).filter(i => i >= 0), minBots = room.game === 'blackjack' ? 0 : 1;
      if (bots.length > minBots) { const i = bots[Math.floor(Math.random() * bots.length)]; run(path, cur => { const x = cur.seats[i]; if (!x || !x.bot || FE.seatBusy(cur, i) || cur.phase !== room.phase) return null; FE.logMsg(cur, x.botName + ' cashes out and leaves.'); cur.seats[i] = null; w.next = Math.min(w.next, Date.now() + 40000); return cur; }); }
    }
    if (WALK.size > 500) WALK.clear();
  }
  function step() {
    for (const [path, e] of docs) {
      if (!/^rooms\/[A-Z0-9]{3,8}$/.test(path)) continue;
      const room = e.data; if (!room || !room.settings || !room.settings.srvDrive) continue;
      const comp = COMP.isComp(room);
      try {
        const pres = present(room.code);
        // players who left mid-hand: take their seat away (and their chips back to the bank) once the hand is over
        if (room.seats.some((x, i) => x && x.leaveAfter === 'remove' && !FE.seatBusy(room, i))) {
          run(path, cur => { let n = 0; cur.seats.forEach((x, i) => { if (x && x.leaveAfter === 'remove' && !FE.seatBusy(cur, i)) { FE.logMsg(cur, '\u2063' + x.id + '\u2063 left the table.'); FE.sngLeave(cur, i); cur.seats[i] = null; n++; } }); return n ? cur : null; });
          continue;
        }
        if (comp && !room.sng) walkIns(path, room, pres);
        if (room.phase === 'lobby') {
          if (!comp) continue;   // casual tables start when the host presses Start
          if (room.sng) {   // a tournament: when the wait is over, house players take the empty seats and the first hand is dealt
            if (Date.now() >= room.sng.at && humansAround(room, pres)) run(path, (cur, t) => { if (cur.phase !== 'lobby') return null; while (cur.seats.filter(Boolean).length < FE.SNG.seats) { const i = FE.spreadEmpty(cur), b = FE.rotateBot(cur, t); if (i < 0 || !b) break; b.skill = 'expert'; b.stack = b.buyIn = FE.SNG.stack; cur.seats[i] = b; } const r = FE.pokerStart(cur, t); return r.error ? null : r; });
            continue;
          }
          if (since(room.code + '-lobby') > 1500 && room.seats.filter(x => x && !x.sittingOut).length >= (room.game === 'blackjack' ? 1 : 2) && humansAround(room, pres))
            run(path, (cur, t) => { if (cur.phase !== 'lobby') return null; const r = cur.game === 'poker' ? FE.pokerStart(cur, t) : cur.game === 'inbetween' ? FE.ibStart(cur, t) : FE.bjStartBetting(cur, t); return r && r.error ? null : r; });
          continue;
        }
        if (room.game === 'poker') poker(path, room, pres); else if (room.game === 'inbetween') ib(path, room, pres); else bj(path, room, pres);
      } catch (err) { console.log('driver step', path, err && err.message); }
    }
    if (SEEN.size > 5000) SEEN.clear();
  }
  const iv = setInterval(step, 250); if (iv.unref) iv.unref();
  return { step };
};
