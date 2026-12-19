// Unit check for the competitive-table chip guard (server/comp.js check()): a player calling a bet bigger than the
// table's max buy-in, where the bot wins the pot, must not be refused. Found by the QA fleet (Dec 19):
// "move refused poker: That chip count doesn't add up" on a call, so the player couldn't call and the hand hung.
process.env.BANK_FILE = '/tmp/felt-bigcall-bank.json'; process.env.QUIET_LOUNGE = '1'; process.env.NOTICE = 'off'; delete process.env.DATABASE_URL;
const FE = require('../../src/engine.js');
const noop = () => {}, room = { emit: noop, volatile: { emit: noop } };
const io = { to: () => room, emit: noop, in: () => ({ fetchSockets: async () => [] }), sockets: { adapter: { rooms: new Map() }, sockets: new Map() }, engine: { clientsCount: 0 } };
const docs = new Map();
const COMP = require('../../server/comp.js')({ io, docs, pushDoc: noop, store: require('../../server/store.js')(), profiles: new Map() });
let fails = 0, tried = 0, botWon = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL ' + m); } };
for (let seed = 0; seed < 400 && botWon < 25; seed++) {
  const S = COMP.stakesOf('poker', 0);
  const st0 = FE.freshRoom('poker', 'BIGC', 'h1', null, Object.assign({ comp: true, solo: true, stakes: 0, startingStack: S.botStack, turnSeconds: 30, autoDeal: true, srvDrive: true, botLevel: 'pros', botRebuy: true, rebuys: false }, S, { botStack: undefined, label: undefined }), 0);
  st0.seats[0] = FE.newSeat({ id: 'h1', name: 'Hu', stack: 6000 }); st0.seats[3] = FE.makeBot(st0, 0); st0.seats[3].skill = 'expert'; st0.seats[3].stack = 6000;
  let r = FE.pokerStart(st0, 1); let st = r.state || r; if (st.error) { console.log(st.error); break; }
  // everyone checks/calls to the river, then the bot bets 4,000 and the human calls
  let guard = 0, t = 2;
  while (st.phase === 'hand' && guard++ < 40) {
    const i = st.turnSeat, L = FE.legal(st, i), s = st.seats[i];
    let type = L.canCheck ? 'check' : 'call', amount = 0;
    if (st.bettingRound === 'river' && s.bot && L.canRaise && st.currentBet === 0) { type = 'bet'; amount = 4000; }
    const prev = JSON.parse(JSON.stringify(st)); const res = FE.pokerAct(JSON.parse(JSON.stringify(st)), i, type, amount, t++); if (res.error) { console.log('act', res.error); break; }
    const next = res.state || res;
    if (!s.bot && st.bettingRound === 'river' && type === 'call') {
      tried++; const bot1 = next.seats[3].stack, bot0 = prev.seats[3].stack; if (bot1 > bot0) botWon++;
      const bad = COMP.check('rooms/BIGC', prev, next);
      ok(!bad, 'call of 4,000 at a ' + S.maxBuy + ' max-buy table refused (' + bad + '), bot ' + bot0 + ' -> ' + bot1 + ', pot ' + prev.pot);
    }
    st = next;
  }
}
console.log('river calls ' + tried + ', bot won ' + botWon + (fails ? ', ' + fails + ' REFUSED' : ', none refused')); process.exit(fails ? 1 : 0);
