// Heavy simulation: full games of poker (2 humans + 5 bots of mixed skill) and blackjack, with invariants.
var FE = require('./engine.js');
var assert = require('assert');
var checks = 0; function ok(c, m){ if(!c){ console.error('FAIL', m); process.exitCode=1; throw new Error(m); } checks++; }
// independent reference evaluator
function ref5(cards){
  var rs = cards.map(c=>c.r).sort((a,b)=>b-a), fl = cards.every(c=>c.s===cards[0].s), cnt={};
  rs.forEach(r=>cnt[r]=(cnt[r]||0)+1);
  var g = Object.keys(cnt).map(r=>[cnt[r],+r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]), u=[...new Set(rs)], sh=0;
  if(u.length===5){ if(u[0]-u[4]===4) sh=u[0]; else if(u.join()==='14,5,4,3,2') sh=5; }
  var k;
  if(fl&&sh) k=[8,sh]; else if(g[0][0]===4) k=[7,g[0][1],g[1][1]]; else if(g[0][0]===3&&g[1][0]===2) k=[6,g[0][1],g[1][1]];
  else if(fl) k=[5].concat(rs); else if(sh) k=[4,sh]; else if(g[0][0]===3) k=[3].concat(g.map(x=>x[1]));
  else if(g[0][0]===2&&g[1][0]===2) k=[2].concat(g.map(x=>x[1])); else if(g[0][0]===2) k=[1].concat(g.map(x=>x[1])); else k=[0].concat(rs);
  return k.reduce((a,x)=>a*16+x,0)*Math.pow(16,6-k.length);
}
function ref7(c){ var b=-1; for(var a=0;a<7;a++)for(var d=a+1;d<7;d++){ var f=c.filter((_,i)=>i!==a&&i!==d); b=Math.max(b,ref5(f)); } return b; }

var t = 0; function now(){ return t += 1000; }
function chips(st){ return st.seats.reduce((a,s)=>a+(s?s.stack+(st.phase==='hand'?s.bet:0):0),0) + (st.phase==='hand' ? st.pot - st.seats.reduce((a,s)=>a+(s&&st.phase==='hand'?s.bet:0),0) : 0); }
function totalChips(st){ // stacks + everything committed this hand
  return st.seats.reduce((a,s)=>a+(s?s.stack+(st.phase==='hand'?s.contributed:0):0),0);
}
var skillWins = {beginner:0, regular:0, expert:0}, skillHands = {beginner:0, regular:0, expert:0};
var stats = {games:0, hands:0, actions:0, showdowns:0, sidePots:0, splitPots:0, allIns:0, takeovers:0, leaves:0, timeouts:0, illegalRejected:0, blindChanges:0, finishedToOne:0};

function chaos(st, i){
  var L = FE.legal(st, i), r = Math.random();
  if(r<0.03) return {timeout:true};
  if(r<0.06) return {type:'raise', amount: L.minTo-1};             // illegal on purpose
  if(r<0.08) return {type:'check'};                                // maybe illegal
  if(r<0.25) return {type:'fold'};
  if(r<0.6) return {type: L.canCheck?'check':'call'};
  if(L.canRaise){ if(r<0.9) return {type:L.isBet?'bet':'raise', amount:L.minTo+Math.floor(Math.random()*(L.maxTo-L.minTo+1))}; return {type:'allin'}; }
  return {type:'call'};
}

function playPokerGame(gi){
  var skills = [['beginner','beginner','regular','expert','expert'],['beginner','regular','regular','expert','beginner'],['expert','expert','expert','beginner','regular']][gi%3];
  var st = FE.freshRoom('poker','G'+gi,'h0',null,{startingStack:1000, smallBlind:5, bigBlind:10, turnSeconds:30, autoDeal:true, botLevel:'mixed', botRebuy:false}, now());
  st.seats[1] = FE.newSeat({id:'h1', stack:1000, now:now()});
  for(var k=0;k<5;k++) st.seats[2+k] = FE.makeBot(st, now(), skills[k]);
  ok(st.seats.slice(2,7).every(s=>s.skill===skills[st.seats.indexOf(s)-2]), 'skills set');
  var TOTAL = totalChips(st);
  var hand = 0;
  while(hand < 600){
    var r0 = FE.pokerStart(st, now());
    if(r0.error){ ok(/at least 2/.test(r0.error), 'start error: '+r0.error); stats.finishedToOne++; break; }
    st = r0.state; hand++; stats.hands++;
    ok(totalChips(st)===TOTAL, 'conserve at start g'+gi+' h'+hand);
    // deck integrity
    var seen = {}; st.seats.forEach(s=>{ if(s&&s.inHand){ ok(s.cards&&s.cards.length===2,'2 hole cards'); s.cards.forEach(c=>{ var key=c.r+c.s; ok(!seen[key],'dup card'); seen[key]=1; }); }});
    st.deck.forEach(c=>{ var key=c.r+c.s; ok(!seen[key],'dup in deck'); seen[key]=1; });
    ok(Object.keys(seen).length===52, 'full deck');
    var stepCount = 0;
    while(st.phase==='hand'){
      ok(stepCount++ < 400, 'hand terminates');
      if(st.runout){ st = FE.runoutStep(st, now()); continue; }
      var i = st.turnSeat, s = st.seats[i];
      ok(s && s.inHand && !s.folded && !s.allIn, 'turn seat can act');
      var L = FE.legal(st, i); ok(L, 'legal exists');
      ok(L.minTo<=L.maxTo || !L.canRaise, 'raise bounds');
      var d;
      if(s.bot || s.id==='h0') d = FE.botDecide(st, i);
      else d = chaos(st, i);
      if(d.timeout){ var nx = FE.pokerTimeout(st, now()); ok(nx, 'timeout ok'); st = nx; stats.timeouts++; if(st.seats[i] && st.seats[i].away){ st.seats[i].away=false; st.seats[i].timeouts=0; } continue; }
      if(d.type==='allin') stats.allIns++;
      var rr = FE.pokerAct(st, i, d.type, d.amount, now());
      if(rr.error){ ok(!s.bot && s.id!=='h0', 'bot made illegal move: '+rr.error+' '+JSON.stringify(d)); stats.illegalRejected++; rr = FE.pokerAct(st, i, L.canCheck?'check':'fold', 0, now()); ok(!rr.error,'fallback'); }
      st = rr.state; stats.actions++;
      st.seats.forEach(x=>{ if(x) ok(x.stack>=0, 'no negative stack'); });
      ok(totalChips(st)===TOTAL || st.phase!=='hand', 'conserve mid-hand');
    }
    ok(st.phase==='between', 'hand ends between, got '+st.phase);
    ok(totalChips(st)===TOTAL, 'conserve after hand g'+gi+' h'+hand+' '+totalChips(st)+' vs '+TOTAL);
    var R = st.result; ok(R, 'result');
    var potSum = R.pots.reduce((a,p)=>a+p.amount,0); ok(potSum===R.potTotal, 'pots add up');
    var wonSum = R.winners.reduce((a,w)=>a+w.amount,0); ok(wonSum===R.potTotal, 'all chips awarded');
    if(R.revealed && R.revealed.length>1){
      stats.showdowns++;
      var sc = {}; R.revealed.forEach(rv=>{ sc[rv.seat] = ref7(rv.cards.concat(st.community)); });
      R.pots.forEach(p=>{
        if(p.label==='Returned') return;
        if(p.label.indexOf('Side')===0) stats.sidePots++;
        if(p.winners.length>1) stats.splitPots++;
        var best = Math.max.apply(null, p.winners.map(w=>sc[w]));
        p.winners.forEach(w=>ok(sc[w]===best, 'split winners equal'));
      });
      // main pot winner must be the best of all revealed hands that were eligible: verify vs ref
      var mainW = R.pots[0].winners;
      var eligMax = Math.max.apply(null, R.revealed.map(rv=>sc[rv.seat]));
      if(R.pots.length===1) ok(sc[mainW[0]]===eligMax, 'single pot goes to best hand (independent evaluator)');
    }
    // skill tracking (net vs start of hand isn't stored; use winners)
    // scenario events
    if(hand===15 && st.seats[1] && !st.seats[1].bot){ st.seats[1].leaveAfter='bot'; stats.leaves++; }
    if(hand===30){ var bi = st.seats.findIndex(x=>x&&x.bot); if(bi>=0 && FE.findSeatOf(st,'h1')<0){ st.seats[bi].claimBy='h1'; stats.takeovers++; } }
    if(hand===45){ st.settings.smallBlind=10; st.settings.bigBlind=20; stats.blindChanges++; }
    if(hand===90){ st.settings.smallBlind=25; st.settings.bigBlind=50; stats.blindChanges++; }
  }
  // final: record stacks by skill
  st.seats.forEach(s=>{ if(s && s.bot && s.skill){ skillHands[s.skill]++; skillWins[s.skill]+= s.stack; } });
  stats.games++;
}

var G = +process.argv[2] || 150;
var t0 = Date.now();
for(var g=0; g<G; g++) playPokerGame(g);
console.log('POKER', JSON.stringify(stats), 'checks', checks, ((Date.now()-t0)/1000).toFixed(1)+'s');
var avg = {}; Object.keys(skillWins).forEach(k=>avg[k] = skillHands[k] ? Math.round(skillWins[k]/skillHands[k]) : 0);
console.log('avg final stack of a bot by skill (started 1000, winner-take-all games):', JSON.stringify(avg));

// ---- skill ladder: long cash game with rebuys, 2 of each skill + 1 regular, measure net chips/100 hands
function ladder(H){
  var st = FE.freshRoom('poker','LAD','x',null,{startingStack:1000, smallBlind:5, bigBlind:10, botRebuy:true, botLevel:'regular'}, now());
  st.seats[0] = null;
  var sk = ['beginner','beginner','regular','regular','expert','expert'];
  sk.forEach((k,j)=>{ st.seats[j] = FE.makeBot(st, now(), k); });
  var net = {beginner:0, regular:0, expert:0};
  for(var h=0; h<H; h++){
    var before = st.seats.map(s=>s? s.stack : 0);
    var r = FE.pokerStart(st, now()); st = r.state;
    var re = st.seats.map((s,j)=> s ? s.buyIn : 0);
    var startStacks = st.seats.map(s=> s? s.stack + s.contributed : 0);
    var n=0; while(st.phase==='hand' && n++<400){ if(st.runout){ st=FE.runoutStep(st,now()); continue; } var d=FE.botDecide(st, st.turnSeat); var x=FE.pokerAct(st, st.turnSeat, d.type, d.amount, now()); ok(!x.error, 'ladder legal'); st=x.state; }
    st.seats.forEach((s,j)=>{ if(s) net[s.skill] += s.stack - startStacks[j]; });
  }
  Object.keys(net).forEach(k=> net[k] = +(net[k]/2/(H/100)/10).toFixed(1));
  return net; // big blinds per 100 hands per bot
}
var t1=Date.now();
var lad = ladder(+process.argv[3] || 6000);
console.log('SKILL LADDER (big blinds won per 100 hands, per bot):', JSON.stringify(lad), ((Date.now()-t1)/1000).toFixed(1)+'s');
ok(lad.expert > lad.beginner, 'experts beat beginners');

// ---- blackjack: 100 sessions, 2 humans + 3 bots mixed skill
var bj = {sessions:0, rounds:0, hands:0, splits:0, doubles:0, bjs:0, busts:0, shuffles:0};
var bjNet = {beginner:0, regular:0, expert:0}, bjWag = {beginner:0, regular:0, expert:0};
for(var sgi=0; sgi<100; sgi++){
  var bst = FE.freshRoom('blackjack','B'+sgi,'h0',null,{startingStack:5000, minBet:10, maxBet:500, decks:6, botRebuy:true, botLevel:'mixed'}, now());
  bst.seats[1] = FE.newSeat({id:'h1', stack:5000});
  ['beginner','regular','expert'].forEach((k,j)=>{ bst.seats[2+j] = FE.makeBot(bst, now(), k); });
  for(var rd=0; rd<150; rd++){
    var sh0 = bst.shuffledRound;
    bst = FE.bjStartBetting(bst, now()).state; bj.rounds++;
    if(bst.shuffledRound!==sh0) bj.shuffles++;
    [0,1].forEach(j=>{ var s=bst.seats[j]; if(s.stack<10){ s.stack+=5000; s.buyIn+=5000; } var amt = Math.min(s.stack, 10*(1+Math.floor(Math.random()*20))); var e=FE.bjBet(bst,j,amt); ok(!e.error,'bet '+e.error); FE.bjReady(bst,j); });
    ok(FE.bjAllReady(bst), 'bj all ready');
    var c0 = bst.seats.reduce((a,s)=>a+(s?s.stack:0),0);
    var wag = bst.seats.map(s=>s?s.bjBet:0);
    bst = FE.bjDeal(bst, now()).state;
    if(bst.phase==='insure') bst = FE.bjInsureEnd(bst, now()).state;
    var n=0;
    while(bst.phase==='playing' && n++<200){
      var si = bst.turn.seat, s = bst.seats[si];
      var mv = s.bot ? FE.bjBotMove(bst, si) : (si===0 ? FE.bjBasic(s.hands[bst.turn.hand].cards, bst.dealer.cards[0], FE.bjLegal(bst,si).double, FE.bjLegal(bst,si).split) : ['hit','stand','double','split'][Math.floor(Math.random()*4)]);
      if(mv==='split') bj.splits++; if(mv==='double') bj.doubles++;
      var x = FE.bjAct(bst, si, mv, now());
      if(x.error){ ok(!s.bot && si===1, 'bj bot illegal '+x.error+' '+mv); x = FE.bjAct(bst, si, 'stand', now()); ok(!x.error, 'stand ok'); }
      bst = x.state;
    }
    while(bst.phase==='dealer' && n++<300) bst = FE.bjDealerStep(bst, now());
    ok(bst.phase==='settled', 'bj settled, got '+bst.phase);
    var dv = FE.bjValue(bst.dealer.cards);
    bst.seats.forEach((s,j)=>{ if(!s) return; s.hands.forEach(h=>{ bj.hands++; if(h.result==='bj') bj.bjs++; if(h.result==='bust') bj.busts++;
      var pv = FE.bjValue(h.cards).total;
      if(h.result==='win' && !h.doubled) ok(h.payout===h.bet*2, 'win 1:1');
      if(h.result==='bust') ok(pv>21 && h.payout===0, 'bust pays 0');
      if(h.result==='push') ok(h.payout===h.bet, 'push');
      if(h.result==='bj') ok(h.payout===h.bet*2.5 || h.payout===Math.floor(h.bet*2.5), '3:2');
    }); });
    var c1 = bst.seats.reduce((a,s)=>a+(s?s.stack:0),0);
    bst.seats.forEach((s,j)=>{ if(s && s.bot && s.skill){ var w=s.hands.reduce((a,h)=>a+h.bet,0), p=s.hands.reduce((a,h)=>a+(h.payout||0),0); bjNet[s.skill]+=p-w; bjWag[s.skill]+=wag[j]; } });
  }
  bj.sessions++;
}
var bjEdge = {}; Object.keys(bjNet).forEach(k=>bjEdge[k] = (bjNet[k]/bjWag[k]*100).toFixed(2)+'%');
console.log('BLACKJACK', JSON.stringify(bj), 'player return by bot skill:', JSON.stringify(bjEdge));
// crypto shuffle uniformity: position of the ace of spades over many shuffles
var pos = new Array(52).fill(0), N=104000;
for(var q=0;q<N;q++){ var d = FE.shuffle(FE.buildDeck(1)); pos[d.findIndex(c=>c.r===14&&c.s===FE.SUITS[0])]++; }
var chi = pos.reduce((a,o)=>a+Math.pow(o-N/52,2)/(N/52),0);
console.log('shuffle chi-square over 52 positions (df=51, ~51 expected, <90 is fine):', chi.toFixed(1));
ok(chi < 90, 'shuffle uniform');
console.log('ALL SIM CHECKS PASSED:', checks);
