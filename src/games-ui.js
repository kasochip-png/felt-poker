/* =====================================================================================================
   FELT new casino games: the screens. One modal ('ng') hosts every game; NG.game picks which.
   Results always come from the server (src/games.js rules, server/games.js); this file only shows them.
   ===================================================================================================== */
var GM = window.FELT_GAMES;
var NG = { game: null, busy: false, chip: 100, stake: 100, err: '',
  bac: { bets: {}, res: null, road: [], shown: 0 },
  sb: { bets: {}, res: null, d: [1, 3, 5], spin: 0, last: [] },
  vp: { hand: null, hold: [0, 0, 0, 0, 0], bet: 25, phase: 'bet', res: null, pre: -1 },
  keno: { picks: [], res: null, shown: 0, bet: 100 },
  hilo: { run: null, res: null, bet: 100, flip: 0 },
  cw: { bet: 100, on: false, kind: 1, msg: '', last: [] },
  pu: { bet: 100, n: 0, last: [] },
  pl: { rows: 12, risk: 'medium', bet: 100, balls: [], last: [] },
  six: { bets: {}, res: null, deg: 0 },
  sc: { id: 'lucky', t: null, left: 9, done: false },
  cr: { st: null, off: 0, amt: 100, auto: 2, mine: null, paid: null } };
Object.defineProperty(NG.cr, 'bet', { get: function(){ return this.amt; }, set: function(v){ this.amt = v; } });   // the chip desk calls every bet `bet`
window.NG = NG;   // read-only test hook
var NG_NAMES = { trophy: 'Trophy Case', rain: 'Make It Rain', sky: 'Fireworks', card: 'The Card Room', statue: 'Hall of Gold', cars: 'The Showroom', pets: 'The Pet Shop', air: 'Air Hockey', pool: 'Pool', light: 'Stop the Light', sign: 'The Sign Shop', tour: 'Slot Tournament', duel: 'Darts Duel', show: 'The Big Spin', pent: 'The Penthouse', decor: 'Furniture', studio: 'Sky Studio', hoops: 'Hoops', roller: 'Ring Roll', shoot: 'Target Shootout', liar: 'Liar\u2019s Dice', moles: 'Mole Mania', auction: 'Auction House', pusher: 'Coin Falls', claw: 'The Claw', bingo: 'Bingo Hall', baccarat: 'Baccarat', sicbo: 'Sic Bo', vpoker: 'Draw Poker', keno: 'Keno', hilo: 'Hi-Lo', plinko: 'Plinko', six: 'Money Wheel', scratch: 'Scratch-Offs', crash: 'Blast Off', vslot: 'Video Slots', race: 'Horse Racing', stacker: 'Chip Tower', toss: 'Chip Shuffle' };
var NG_BLURB = { trophy: 'Every gold one is something you did', sky: 'Light up the whole city', rain: 'Fire your chips over the whole casino', card: 'Silver, Gold and Black, engraved with your name', statue: 'Raise a gold statue of yourself', sign: 'Put your name on a real table', tour: 'Fifteen spins in 45 seconds', duel: 'You against one rival', show: 'Up to two spins of the big wheel', pent: 'Your own suite over the city', decor: 'Furnish it, or throw a party', air: 'One minute against the robot', pool: 'Eight-ball against the robot', light: 'Skill game \u00b7 free \u00b7 ten lights, one red button', pets: 'A friend who follows you everywhere', cars: 'Buy a supercar and drive it around the casino', studio: 'Take over every big screen in the casino', roller: 'Skill game \u00b7 free \u00b7 nine balls, one ramp', liar: 'Skill game \u00b7 free \u00b7 bluff Ozzy and Nova', shoot: 'Skill game \u00b7 free \u00b7 45 seconds, combos to x5', hoops: 'Skill game \u00b7 free \u00b7 40 seconds, five balls', moles: 'Skill game \u00b7 free \u00b7 30 seconds, one mallet', auction: 'One treasure at a time, top bid takes it', pusher: 'Drop a coin, keep what goes over the edge', claw: 'Pick a toy and see if the grip holds', bingo: 'Up to three cards, one draw for the whole casino', baccarat: 'Player, Banker or Tie · 8 decks', sicbo: 'Three dice · Big, Small, totals and triples', vpoker: 'Jacks or Better · full-pay 9/6', keno: 'Pick up to 10 of 80 · 20 balls drawn', hilo: 'Higher or lower · cash out any time', plinko: 'Drop chips down the pegs', six: 'Pay to spin · Big Six wheel', scratch: 'Instant scratch tickets', crash: 'Ride the rocket · cash out before it blows · everyone rides the same one', vslot: '5 reels · 20 lines · free spins · casino-wide megapot', race: 'Six runners · one race for the whole casino · every minute', stacker: 'Skill game · free · stack as high as you can', toss: 'Skill game · free · slide chips into the rings' };
function ngBank(){ return CP.me ? CP.me.player.bank : 0; }
function ngSetBank(b){ if(CP.me && b!=null){ CP.me.player.bank = b; if(typeof czTop==='function') czTop(); } }
function ngRefresh(){ cCall('comp.me').then(cGotMe).catch(function(){}); }
function ngK(v){ return v>=1e9 ? (v/1e9).toFixed(v%1e9?1:0)+'B' : v>=1e6 ? (v/1e6).toFixed(v%1e6?1:0)+'M' : v>=1000 ? (v/1000)+'K' : String(v); }
function ngOpen(game, theme, ud){
  var RM = window.FELT_CASINO && FELT_CASINO.room; if((game==='sky') !== (RM==='roof') || (game==='decor') !== !!(RM && RM!=='roof')) return;   // the furniture shelves are upstairs, everything else is not
  if(!CP.me){ if(typeof CZ!=='undefined'){ CZ.sheet='auth'; CP.err=''; czRender(); } return; }
  if(CP.modal==='ng' && NG.game && NG.game!==game) ngClosed();   // straight from one game to the next: leave the first one properly, or its camera stays
  NG.game = game; NG.err = ''; if(game==='vslot' && theme && VS_THEMES[theme]) NG.vs.theme = theme; NG.busy = false; CP.err=''; CP.modal = 'ng';
  if(typeof CZ!=='undefined') CZ.sheet = null;
  cRenderModal(); if(typeof czHint==='function') czHint();
  if(game==='vpoker') cCall('g.vpoker', {act:'peek'}).then(function(r){ if(r.hand){ NG.vp.hand = r.hand; NG.vp.bet = r.bet; NG.vp.phase = 'draw'; NG.vp.hold=[0,0,0,0,0]; NG.vp.res=null; ngR(); } }).catch(function(){});
  if(game==='hilo') cCall('g.hilo', {act:'peek'}).then(function(r){ NG.hilo.run = r.run; NG.hilo.res = null; ngR(); }).catch(function(){});
  if(NG_PEEK2[game]) NG_PEEK2[game]().catch(function(){});
  if(game==='crash'){ NG.cr.dock = !!(window.FELT_BO && FELT_BO.ready && FELT_BO.focus(true, ud)); ngCrashWatch(true); if(NG.cr.dock) ngR(); }
  if(game==='race') rcWatch(true);
  if(typeof mkIsMine==='function' && mkIsMine(game)) mkOpen(game);
  if((game==='race' || game==='bank' || game==='stocks' || game==='sports' || (ud && ud.kind==='ng')) && ng3Open(game, ud)) ngR();
}
function ngR(){ if(CP.modal==='ng') cRenderModal(); }
function ngClosed(){ ng3Close(); if(typeof mkClosed==='function') mkClosed(); if(NG.watching && NG.game==='race') rcWatch(false); if(NG.cr.dock){ NG.cr.dock = false; if(window.FELT_BO) FELT_BO.focus(false); } NG.busy = false; adBreak('game-closed'); }
function ngFail(e){ NG.busy = false; NG.err = (e && e.message) || 'Something went wrong. Try again.'; ngR(); }
var NG_CHIPS = [10, 100, 1000, 10000, 100000, 1000000];
function ngChips(){ var b = ngBank(); return '<div class="ngchips">'+NG_CHIPS.map(function(v){ return '<button class="ngchip c'+String(v).length+(NG.chip===v?' on':'')+'" data-ngchip="'+v+'"'+(v>b?' disabled':'')+'><span>'+ngK(v)+'</span></button>'; }).join('')+'</div>'; }
// one stake for games with a single bet; no table maximum (your bank is the limit)
function ngStake(key, min){
  var v = NG[key].bet, b = ngBank();
  return '<div class="ngstake"><label>Bet</label><button data-ngst="half" data-k="'+key+'">½</button><input id="ngStake" data-k="'+key+'" inputmode="numeric" value="'+fmt(v)+'"><button data-ngst="dbl" data-k="'+key+'">2×</button><button data-ngst="max" data-k="'+key+'">Max</button></div>';
}
function ngBet(key, min){ if(ng3Key()===key) return Math.max(0, Math.round(NG[key].bet||0)); var v = Math.max(min||10, Math.round(NG[key].bet||0)); return v; }
function ngTotal(bets){ var t = 0; for(var k in bets) t += bets[k]||0; return t; }
function ngWinLine(back, bet, extra){
  if(back > bet) return '<div class="ngwin">+'+fmt(back-bet)+'<small>'+(extra||'')+'</small></div>';
  if(back === bet && bet) return '<div class="ngpush">Push · '+fmt(back)+' back</div>';
  return '<div class="ngloss">'+(extra||'No win')+(bet ? netTag((back||0) - bet) : '')+'</div>';
}
// what a round came to, in one look everywhere: gold for a win, quiet for a loss
function netTag(net){ return '<b class="nt '+(net > 0 ? 'up">+'+fmt(net) : net < 0 ? 'dn">\u2212'+fmt(-net) : 'ev">Even')+'</b>'; }
// every win says how much, big, over the table, for a second and a half (the biggest ones get cinema() instead)
function winPop(t, wait){
  var C = window.FELT_CASINO, T = C && C.chips;   // at a table or a machine: gold letters in the room; anywhere else: on the screen
  if(wait){ if(T && T.on) T.say(t, true); setTimeout(function(){ winPop(t); }, wait); return; }
  if(T && T.on && T.say(t)) return;
  var old = $('winPop'); if(old) old.remove();
  var d = document.createElement('div'); d.id = 'winPop'; d.textContent = t; d.setAttribute('role', 'status'); if(!document.querySelector('#cmodal .cpdock')) d.style.left = '50%';
  document.body.appendChild(d); setTimeout(function(){ d.remove(); }, 1700);
}
// a big win: the chips in big gold, what won them underneath ("7 · +5,805" and "Roulette" become "+5,805" over "Roulette · 7")
function winCine(title, sub, tier){ var m = /^(.*?)(?: · )?(\+[\d,.]+)(?: chips)?$/.exec(sub||''); if(!m || /^Welcome/.test(title)) cinema(title, sub, tier); else cinema(m[2], title+(m[1] ? ' · '+m[1] : ''), tier); }
function ngCelebrate(net, title, sub){ if(net <= 0) return; sound(net >= 1000 ? 'bigwin' : 'win'); sound('chips', 420); if(net >= 5000 && typeof cinema==='function') winCine(title, sub, net >= 50000 ? 3 : 2); else winPop('+'+fmt(net)); if(net >= 1000 && net < 5000){ try{ confetti(); }catch(e){} } }

function ngHTML(err){
  var g = NG.game, h = (NG3.d3 && NG3.d3===g ? (setTimeout(function(){ ng3Sync(g); }, 0), cpDockTag()) : '')+'<div class="ngtop"><div><h3>'+NG_NAMES[g]+'</h3><div class="ngsub">'+(NG3.d3===g ? NG3_HINT[g] || NG_BLURB[g] : NG_BLURB[g])+'</div></div><div class="ngbank"><small>BANK</small><b>'+fmt(ngBank())+'</b></div></div>';
  if(NG.err) h += (typeof czErrHTML==='function' ? czErrHTML(NG.err) : '<div class="err">'+esc(NG.err)+'</div>'); else if(err) h += err;
  h += (({ baccarat: bacHTML, sicbo: sbHTML, vpoker: vpHTML, keno: kenoHTML, hilo: hiloHTML, plinko: plHTML, six: sixHTML, scratch: scHTML, crash: crHTML2, vslot: vsHTML, race: rcHTML, rain: rnHTML, sky: skHTML6, card: cdHTML, statue: stHTML, sign: siHTML, tour: trHTML, duel: duHTML, show: shHTML, pent: phHTML, decor: phHTML, cars: crsHTML, pets: peHTML, studio: suHTML, hoops: function(){ return arHTML('hoops'); }, roller: function(){ return arHTML('roller'); }, shoot: function(){ return arHTML('shoot'); }, liar: function(){ return arHTML('liar'); }, moles: function(){ return arHTML('moles'); }, air: function(){ return arHTML('air'); }, pool: function(){ return arHTML('pool'); }, light: function(){ return arHTML('light'); }, auction: auHTML, pusher: puHTML, claw: cwHTML, bingo: bgHTML, stacker: function(){ return skHTML('stacker'); }, toss: function(){ return skHTML('toss'); }, bank: mkBankHTML, stocks: mkStHTML, sports: mkSbHTML })[g] || NG_HTML2[g])();
  return NG3.d3===g ? cpRules(h) : h;
}

/* ---------------- Baccarat ---------------- */
function bacSpot(k, label, pays, cls){ var a = NG.bac.bets[k]||0; return '<button class="bacx '+cls+'" data-ngb="'+k+'"'+(NG.busy?' disabled':'')+'><b>'+label+'</b><small>'+pays+'</small>'+(a?rlChip(a):'')+'</button>'; }
function bacHand(cards, who, total, win){
  var h = '<div class="bachand '+who+(win?' win':'')+'"><div class="bacname">'+(who==='p'?'PLAYER':'BANKER')+'<i>'+(total==null?'':total)+'</i></div><div class="baccards">';
  for(var i=0;i<3;i++){ var c = cards && cards[i]; h += c ? card(c, {size:'lg', cls:' ngdeal', style:'--d:'+i}) : (i<2 ? ghost('lg') : ''); }
  return h+'</div></div>';
}
function bacHTML(){
  var B = NG.bac, r = B.res, d = r && r.deal, n = B.shown, P = d ? d.P.slice(0, n>=5?3:Math.min(2, Math.ceil(n/2))) : null, Bk = d ? d.B.slice(0, n>=6?3:Math.min(2, Math.floor(n/2))) : null;
  if(d && n<4){ P = d.P.slice(0, [0,1,1,2][n]); Bk = d.B.slice(0, [0,0,1,1][n]); }
  var done = d && n >= 9;
  var h = '<div class="bactable">'+bacHand(P, 'p', done?d.pt:(P&&P.length?GM.bacTotal(P):null), done && d.win==='player')+'<div class="bacmid">'+(done ? (d.win==='tie'?'<b class="t">TIE</b>':'<b class="'+(d.win==='player'?'p':'b')+'">'+(d.win==='player'?'PLAYER':'BANKER')+' WINS</b>') : NG.busy ? '<span>Dealing…</span>' : '<span>Place your bets</span>')+'</div>'+bacHand(Bk, 'b', done?d.bt:(Bk&&Bk.length?GM.bacTotal(Bk):null), done && d.win==='banker')+'</div>';
  if(done) h += ngWinLine(r.back, r.bet, (d.ppair?'Player pair · ':'')+(d.bpair?'Banker pair · ':'')+(r.back>r.bet?'paid '+fmt(r.back):''));
  h += '<div class="bacbets">'+bacSpot('ppair','P PAIR','11 to 1','pp')+bacSpot('player','PLAYER','1 to 1','pl')+bacSpot('tie','TIE','8 to 1','ti')+bacSpot('banker','BANKER','0.95 to 1','bk')+bacSpot('bpair','B PAIR','11 to 1','bp')+'</div>';
  h += ngChips() + oddsBar(ODDS.bac, ['1.1%','banker']);
  var t = ngTotal(B.bets);
  h += '<div class="cbtns"><button class="btn gold" data-ng="bacdeal"'+(NG.busy||!t||t>ngBank()?' disabled':'')+'>'+(t?'Deal · '+fmt(t):'Place a bet')+'</button><button class="btn ghost" data-ng="bacclear"'+(NG.busy||!t?' disabled':'')+'>Clear</button></div>';
  h += '<div class="bead">'+B.road.slice(-60).map(function(x){ return '<i class="'+x+'">'+(x==='p'?'P':x==='b'?'B':'T')+'</i>'; }).join('')+'</div>';
  h += '<p class="fine">Closest to 9 wins. Tens and faces count 0, Aces 1. Banker wins pay 0.95 to 1 (5% commission). On a tie, Player and Banker bets come back. Pairs: the first two cards on that side match. Bets start at 10, no table maximum.</p>';
  return h;
}
function bacDeal(){
  var B = NG.bac, bets = {}; for(var k in B.bets) if(B.bets[k]) bets[k] = B.bets[k];
  NG.busy = true; NG.err = ''; B.res = null; B.shown = 0; sound('chips'); ngR();
  cCall('g.baccarat', {bets:bets}).then(function(r){
    ngSetBank(r.bank - r.back); B.res = r; B.n = (B.n||0) + 1; var d = r.deal, steps = [1,2,3,4], t = 0;
    if(d.P.length>2) steps.push(5); if(d.B.length>2) steps.push(6);
    steps.forEach(function(s, i){ setTimeout(function(){ B.shown = s===6 && d.P.length<3 ? 6 : s; sound('chip'); ngR(); }, 300 + i*440 + (s>=5?350:0)); t = 300 + i*440 + (s>=5?350:0); });
    setTimeout(function(){ B.shown = 9; NG.busy = false; ngSetBank(r.bank); if(ngTotal(B.bets) > r.bank) B.bets = {}; B.road.push(d.win==='player'?'p':d.win==='banker'?'b':'t'); if(B.road.length>120) B.road.shift();
      ngCelebrate(r.back - r.bet, 'Baccarat', (d.win==='tie'?'Tie':d.win==='player'?'Player':'Banker')+' · +'+fmt(r.back-r.bet)); if(r.back<=r.bet) sound('lose'); ngR(); ngRefresh(); }, t + 700);
  }).catch(ngFail);
}

/* ---------------- Sic Bo ---------------- */
var SB_SP = 0;
function sbTf(v, i){ var r = CR_FACE[v], k = SB_SP*360; return 'rotateX('+(r[0]+k*(i%2?1:-1))+'deg) rotateY('+(r[1]+k)+'deg)'; }
function sbDie(v, i){
  var f = function(n, tr){ var h = '<i class="crf" style="transform:'+tr+' translateZ(var(--dh))">'; for(var p=0;p<9;p++) h += CR_PIPS[n].indexOf(p)>=0 ? '<b></b>' : '<s></s>'; return h+'</i>'; };
  return '<div class="crdie" id="sbDie'+i+'"><div class="crcube" style="transform:'+sbTf(v,i)+'">'+f(1,'')+f(6,'rotateY(180deg)')+f(3,'rotateY(90deg)')+f(4,'rotateY(-90deg)')+f(2,'rotateX(90deg)')+f(5,'rotateX(-90deg)')+'</div></div>';
}
var SB_PIP = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
function sbX(k, label, sub, cls){ var a = NG.sb.bets[k]||0, r = NG.sb.res, hit = r && !NG.busy && GM.sbWins(k, r.dice) > 0; return '<button class="sbx '+(cls||'')+(hit?' hit':'')+'" data-ngs="'+k+'"'+(NG.busy?' disabled':'')+'><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+(a?rlChip(a):'')+'</button>'; }
function sbHTML(){
  var S = NG.sb, r = S.res, h = '<div class="sbtop"><div class="crtray sbtray'+(NG.busy?' rolling':'')+'">'+S.d.map(sbDie).join('')+'</div><div class="sbinfo">';
  if(r && !NG.busy){ var s = r.dice[0]+r.dice[1]+r.dice[2], tri = r.dice[0]===r.dice[1]&&r.dice[1]===r.dice[2]; h += '<div class="crsum">'+s+'</div><div class="crmsg">'+(tri?'Triple '+r.dice[0]+'!':(s<=10?'Small':'Big')+' · '+(s%2?'Odd':'Even'))+'</div>'+ngWinLine(r.back, r.bet, r.back>r.bet?'paid '+fmt(r.back):''); }
  else h += '<div class="crsum dim">'+(NG.busy?'…':'?')+'</div><div class="hint">'+(NG.busy?'Shaking the dice':'Bet on the three dice')+'</div>';
  if(S.last.length) h += '<div class="rllast">'+S.last.slice(0,10).map(function(n){ return '<i class="'+(n>=11?'c-r':'c-k')+'">'+n+'</i>'; }).join('')+'</div>';
  h += '</div></div><div class="sbboard">';
  h += '<div class="sbrow two">'+sbX('small','SMALL','4–10 · 1 to 1','big')+sbX('odd','ODD','1 to 1')+sbX('anytriple','ANY TRIPLE','30 to 1','gold')+sbX('even','EVEN','1 to 1')+sbX('big','BIG','11–17 · 1 to 1','big')+'</div>';
  h += '<div class="sbrow tot">'; for(var t=4;t<=17;t++) h += sbX('t'+t, String(t), GM.SICBO.TOTAL[t]+':1'); h += '</div>';
  h += '<div class="sbrow six"><span class="sblbl">Doubles · 11 to 1</span>'; for(var i=1;i<=6;i++) h += sbX('d'+i, '<i class="pp">'+SB_PIP[i]+SB_PIP[i]+'</i>', ''); h += '</div>';
  h += '<div class="sbrow six"><span class="sblbl">Triples · 180 to 1</span>'; for(i=1;i<=6;i++) h += sbX('r'+i, '<i class="pp">'+SB_PIP[i]+SB_PIP[i]+SB_PIP[i]+'</i>', ''); h += '</div>';
  h += '<div class="sbrow six"><span class="sblbl">Single number · 1 to 1 per die (3 to 1 for all three)</span>'; for(i=1;i<=6;i++) h += sbX('n'+i, '<i class="pp big">'+SB_PIP[i]+'</i>', ''); h += '</div>';
  h += '</div>'+ngChips() + oddsBar(ODDS.sicbo, ['2.8%','small · big']);
  var tt = ngTotal(S.bets);
  h += '<div class="cbtns"><button class="btn gold" data-ng="sbroll"'+(NG.busy||!tt||tt>ngBank()?' disabled':'')+'>'+(tt?'Roll · '+fmt(tt):'Place a bet')+'</button><button class="btn ghost" data-ng="sbclear"'+(NG.busy||!tt?' disabled':'')+'>Clear</button></div>';
  h += '<p class="fine">Small and Big, Odd and Even lose on any triple. Bets start at 10, no table maximum. Your bets stay on the board for the next roll.</p>';
  return h;
}
function sbRoll(){
  var S = NG.sb, bets = {}; for(var k in S.bets) if(S.bets[k]) bets[k] = S.bets[k];
  NG.busy = true; NG.err=''; S.res = null; sound('chips'); ngR();
  cCall('g.sicbo', {bets:bets}).then(function(r){
    ngSetBank(r.bank - r.back); SB_SP += 2; S.d = r.dice; if(NG3.d3==='sicbo' && FELT_CASINO.sbDice) FELT_CASINO.sbDice.roll(r.dice);
    var dur = document.documentElement.classList.contains('lite') ? 700 : 1200;
    [0,1,2].forEach(function(i){ var c = document.querySelector('#sbDie'+i+' .crcube'); if(c){ c.style.transition = 'transform '+dur+'ms cubic-bezier(.2,.7,.25,1)'; c.style.transform = sbTf(r.dice[i], i); } });
    var tr = document.querySelector('.sbtray'); if(tr){ tr.classList.remove('toss'); void tr.offsetWidth; tr.style.setProperty('--dur', dur+'ms'); tr.classList.add('toss'); }
    sound('chip'); setTimeout(function(){ sound('chip'); }, dur*0.45);
    setTimeout(function(){ NG.busy = false; S.res = r; S.last.unshift(r.dice[0]+r.dice[1]+r.dice[2]); if(S.last.length>14) S.last.pop(); ngSetBank(r.bank);
      if(ngTotal(S.bets) > r.bank) S.bets = {};
      ngCelebrate(r.back - r.bet, 'Sic Bo', r.dice.join(' · ')+' · +'+fmt(r.back-r.bet)); if(!r.back) sound('lose'); ngR(); ngRefresh(); }, dur + 80);
  }).catch(ngFail);
}

/* ---------------- Video poker ---------------- */
function vpHTML(){
  var V = NG.vp, r = V.res, h = '<div class="vpmach"><div class="vppay">';
  GM.VP.PAY.forEach(function(p, i){ var hot = (r && r.win===i) || (V.phase==='draw' && V.pre===i); h += '<div class="'+(hot?'hot':'')+'"><span>'+p[0]+'</span><b>'+fmt(p[1]*V.bet)+'</b></div>'; });
  h += '</div><div class="vpcards">';
  for(var i=0;i<5;i++){ var c = V.hand && V.hand[i], held = V.hold[i]; h += '<button class="vpc'+(held?' held':'')+'" data-ngh="'+i+'"'+(V.phase!=='draw'||NG.busy?' disabled':'')+'>'+(c ? card(c, {size:'xl', cls:' ngdeal', style:'--d:'+i}) : card(null, {size:'xl'}))+'<span>'+(held?'HELD':V.phase==='draw'?'HOLD':'')+'</span></button>'; }
  h += '</div><div class="vpmsg">'+(r ? (r.name ? '<b class="cgold">'+esc(r.name)+'</b>'+netTag(r.back - r.bet) : 'No win'+netTag(-r.bet)) : V.phase==='draw' ? (V.pre>=0 ? 'You have <b>'+GM.VP.PAY[V.pre][0]+'</b>. Hold cards, then Draw.' : 'Tap cards to hold, then Draw') : 'Pick a bet and Deal')+'</div></div>';
  h += '<div class="vpbets">'+GM.VP.BETS.map(function(b){ return '<button class="sbet'+(V.bet===b?' on':'')+'" data-ngvb="'+b+'"'+(b>ngBank()||V.phase==='draw'||NG.busy?' disabled':'')+'>'+ngK(b)+'</button>'; }).join('')+'</div>';
  h += '<div class="cbtns">'+(V.phase==='draw' ? '<button class="btn gold" data-ng="vpdraw"'+(NG.busy?' disabled':'')+'>Draw</button>' : '<button class="btn gold" data-ng="vpdeal"'+(NG.busy||ngShort(V.bet, 5)?' disabled':'')+'>'+(V.bet?'Deal · '+fmt(V.bet):'Put chips on BET')+'</button>')+'</div>';
  h += '<p class="fine">Full-pay Jacks or Better: returns 99.5% with perfect play. Pays shown are what your bet wins (including the bet). Press Space to deal or draw, 1 to 5 to hold.</p>';
  return h;
}
function vpDeal(){
  var V = NG.vp; if(ngShort(V.bet, 5)) return; ng3Feed('vpoker'); NG.busy = true; NG.err=''; V.res = null; V.hand = null; V.hold = [0,0,0,0,0]; ngR(); sound('chips');
  cCall('g.vpoker', {act:'deal', bet:V.bet}).then(function(r){ V.hand = r.hand; V.bet = r.bet; V.pre = r.pre==null?-1:r.pre; V.phase = 'draw'; NG.busy = false; ngSetBank(r.bank);
    // hold the paying cards for you (a pair or better), like real machines' auto-hold
    if(V.pre>=0) V.hold = vpAutoHold(r.hand, V.pre);
    sound('chip'); ngR(); }).catch(ngFail);
}
function vpAutoHold(h, i){
  var cnt = {}; h.forEach(function(c){ cnt[c.r] = (cnt[c.r]||0)+1; });
  if(i <= 5 || i === 3) return [1,1,1,1,1];   // made hands of 5 cards
  return h.map(function(c){ return cnt[c.r] >= 2 ? 1 : 0; });
}
function vpDraw(){
  var V = NG.vp; NG.busy = true; NG.err=''; var keep = V.hand.slice();
  cCall('g.vpoker', {act:'draw', hold:V.hold}).then(function(r){
    V.hand = r.hand.map(function(c, i){ return V.hold[i] ? keep[i] : c; }); V.res = r; V.phase = 'bet'; V.hold = [0,0,0,0,0]; NG.busy = false; ngSetBank(r.bank); ng3Won('vpoker', r.back);
    ngCelebrate(r.back - r.bet, 'Draw Poker', r.name+' · +'+fmt(r.back - r.bet)); if(!r.back) sound('lose'); else if(r.back - r.bet <= 0) sound('chip');
    ngR(); ngRefresh(); }).catch(ngFail);
}

/* ---------------- Keno ---------------- */
function kenoHTML(){
  var K = NG.keno, r = K.res, balls = r ? r.balls.slice(0, K.shown) : [], h = '<div class="kgrid">';
  for(var n=1;n<=80;n++){ var p = K.picks.indexOf(n)>=0, b = balls.indexOf(n)>=0; h += '<button class="kn'+(p?' p':'')+(b?' b':'')+(p&&b?' hit':'')+'" data-ngk="'+n+'"'+(NG.busy?' disabled':'')+'>'+n+'</button>'; }
  h += '</div><div class="kside"><div class="kballs">'+balls.map(function(n){ return '<i class="'+(K.picks.indexOf(n)>=0?'hit':'')+'">'+n+'</i>'; }).join('')+'</div>';
  var s = K.picks.length, pay = s ? GM.KENO.PAY[s] : null;
  h += '<div class="kpay"><div class="kph">'+(s?s+' spot'+(s>1?'s':'')+' · hits pay':'Pick 1 to 10 numbers')+'</div>';
  if(pay) for(var k=pay.length-1;k>=0;k--) if(pay[k]) h += '<div class="'+(r && K.shown>=20 && r.hits===k?'hot':'')+'"><span>'+k+' hit'+(k===1?'':'s')+'</span><b>'+(pay[k]>=1000?ngK(pay[k]):pay[k])+'×</b></div>';
  h += '</div>';
  if(r && K.shown>=20) h += ngWinLine(r.back, r.bet, r.hits+' of '+s+' hit'+(r.back>r.bet?' · paid '+fmt(r.back):''));
  else if(r) h += '<div class="hint">'+ (balls.filter(function(n){ return K.picks.indexOf(n)>=0; }).length) +' of your numbers so far…</div>';
  h += '</div>'+ngStake('keno');
  h += '<div class="cbtns"><button class="btn gold" data-ng="kplay"'+(NG.busy||!s||ngShort(K.bet)?' disabled':'')+'>'+(!s?'Pick numbers':K.bet?'Play · '+fmt(K.bet):'Put chips on BET')+'</button><button class="btn ghost" data-ng="kquick"'+(NG.busy?' disabled':'')+'>Quick pick</button><button class="btn ghost" data-ng="kclear"'+(NG.busy||!s?' disabled':'')+'>Clear</button></div>';
  h += '<p class="fine">20 of 80 balls are drawn each game. Your numbers stay picked for the next game. Every spot count returns 92-96% over time.</p>';
  return h;
}
function kenoPlay(){
  var K = NG.keno; K.bet = ngBet('keno'); if(ngShort(K.bet)) return; ng3Feed('keno'); NG.busy = true; NG.err=''; K.res = null; K.shown = 0; ngR();
  cCall('g.keno', {picks:K.picks, bet:K.bet}).then(function(r){ ngSetBank(r.bank - r.back); K.res = r;
    var step = document.documentElement.classList.contains('lite') ? 60 : 110;
    (function next(){ if(CP.modal!=='ng'){ NG.busy=false; ngSetBank(r.bank); return; } K.shown++; if(K.picks.indexOf(r.balls[K.shown-1])>=0) sound('chip'); ngR();
      if(K.shown < 20) setTimeout(next, step); else { NG.busy = false; ngSetBank(r.bank); ng3Won('keno', r.back); ngCelebrate(r.back - r.bet, 'Keno', r.hits+' of '+K.picks.length+' · +'+fmt(r.back - r.bet)); ngR(); ngRefresh(); } })();
  }).catch(ngFail);
}

/* ---------------- Hi-Lo ---------------- */
function hiloHTML(){
  var H = NG.hilo, run = H.run, res = H.res, h = '<div class="hlo">';
  h += '<div class="hltrail">'+(run ? run.trail.map(function(c){ return card(c, {size:'sm'}); }).join('') : '')+'</div>';
  var cur = run ? run.card : res && res.next;
  h += '<div class="hlmain"><div class="hlcard'+(res && !res.won ? ' bust' : '')+'">'+(cur ? card(cur, {size:'xl', cls:' ngflip'}) : card(null, {size:'xl'}))+'</div>';
  if(run){
    var r = run.card.r, ph = GM.hiloP(r, 'hi'), pl = GM.hiloP(r, 'lo'), mh = GM.hiloMult(r, 'hi'), ml = GM.hiloMult(r, 'lo');
    h += '<div class="hlbtns"><button class="hlb hi" data-ng="hlhi"'+(NG.busy||ph>=1?' disabled':'')+'><b>Higher or same</b><small>'+Math.round(ph*100)+'% · '+mh.toFixed(2)+'×</small></button><button class="hlb lo" data-ng="hllo"'+(NG.busy||pl>=1||pl<=0?' disabled':'')+'><b>Lower or same</b><small>'+Math.round(pl*100)+'% · '+(pl>0?ml.toFixed(2):'–')+'×</small></button>';
    if(r===14||r===2) h += '<button class="hlb sk" data-ng="hlskip"'+(NG.busy?' disabled':'')+'><b>Skip card</b><small>free</small></button>';
    h += '</div></div><div class="hlval"><div><small>STAKE</small><b>'+fmt(run.bet)+'</b></div><div><small>MULTIPLIER</small><b class="cgold">'+run.mult.toFixed(2)+'×</b></div><div><small>CASH OUT</small><b>'+fmt(Math.floor(run.bet*run.mult))+'</b></div></div>';
    h += '<div class="cbtns"><button class="btn gold" data-ng="hlcash"'+(NG.busy||!run.steps?' disabled':'')+'>Cash out '+fmt(Math.floor(run.bet*run.mult))+'</button></div>';
  } else {
    h += '<div class="hlbtns"><div class="'+(res ? 'warmsg' : 'hint')+'">'+(res ? (res.won===false ? 'It was a '+cardStr2(res.next)+'. The streak is over.'+(res.bet ? netTag(-res.bet) : '') : res.back ? 'Cashed out '+fmt(res.back)+' at '+res.mult.toFixed(2)+'×'+(res.bet ? netTag(res.back - res.bet) : '') : '') : 'Guess whether each next card is higher or lower. Every right guess grows your multiplier.')+'</div></div></div>';
    h += ngStake('hilo')+'<div class="cbtns"><button class="btn gold" data-ng="hlstart"'+(NG.busy||ngShort(ngBet('hilo'))?' disabled':'')+'>'+(ngBet('hilo')?'Start · '+fmt(ngBet('hilo')):'Put chips on BET')+'</button></div>';
  }
  h += '</div><p class="fine">Aces are high, 2s are low, and a card of the same rank counts for both guesses. Every card comes from a fresh deck. Each guess pays 97% of fair odds. Up to 25 guesses a run.</p>';
  return h;
}
function cardStr2(c){ return ({14:'A',13:'K',12:'Q',11:'J'})[c.r] || String(c.r); }
function hiloCall(arg){
  var H = NG.hilo; NG.busy = true; NG.err=''; ngR();
  if(arg.act==='start') H.bet = ngBet('hilo');
  cCall('g.hilo', arg).then(function(r){
    NG.busy = false; if(r.bank!=null) ngSetBank(r.bank);
    if(arg.act==='start'){ H.run = r.run; H.res = null; sound('chip'); }
    else if(arg.act==='guess'){ r.bet = H.run ? H.run.bet : 0; H.run = r.run; H.res = r.won ? null : r; if(r.won){ sound('chip'); if(r.run) winPop(r.run.mult.toFixed(2)+'×', 500); } else { sound('lose'); ng3End('hilo', 0); } }
    else if(arg.act==='skip'){ H.run = r.run; sound('chip'); }
    else if(arg.act==='cash'){ var bet = r.bet = H.run ? H.run.bet : 0; H.res = r; H.run = null; ng3End('hilo', r.back); ngCelebrate(r.back - bet, 'Hi-Lo', r.mult.toFixed(2)+'× · +'+fmt(r.back - bet)); ngRefresh(); }
    ngR();
  }).catch(ngFail);
}

/* ---------------- Plinko ---------------- */
function plColors(m){ return m>=100 ? '#ff3d6e' : m>=10 ? '#ff6b3d' : m>=3 ? '#ff9f3d' : m>=1.2 ? '#f4c74a' : m>=1 ? '#c9d24a' : '#4ab0d2'; }
function plHTML(){
  var P = NG.pl, M = GM.PLINKO.M[P.rows][P.risk], d3 = NG3.d3==='plinko', h = d3 ? '<div>' : '<div class="plwrap"><canvas id="plCv" width="720" height="430"></canvas><div class="plslots">';
  if(!d3) M.forEach(function(m, i){ h += '<i id="pls'+i+'" style="--c:'+plColors(m)+'">'+(m>=1000?ngK(m):m)+'×</i>'; });
  h += (d3 ? '</div>' : '</div></div>')+'<div class="pllast">'+P.last.slice(0,12).map(function(x){ return '<i style="--c:'+plColors(x)+'">'+x+'×</i>'; }).join('')+'</div>';
  h += '<div class="plopts"><div class="seg">'+GM.PLINKO.ROWS.map(function(r){ return '<button class="'+(P.rows===r?'on':'')+'" data-ngpr="'+r+'"'+(P.balls.length?' disabled':'')+'>'+r+' rows</button>'; }).join('')+'</div><div class="seg">'+GM.PLINKO.RISK.map(function(r){ return '<button class="'+(P.risk===r?'on':'')+'" data-ngpk="'+r+'"'+(P.balls.length?' disabled':'')+'>'+r[0].toUpperCase()+r.slice(1)+'</button>'; }).join('')+'</div></div>';
  h += ngStake('pl')+'<div class="cbtns"><button class="btn gold" data-ng="pldrop"'+(ngShort(ngBet('pl'))?' disabled':'')+'>'+(ngBet('pl')?'Drop · '+fmt(ngBet('pl')):'Put chips on BET')+'</button>'+(d3 ? '<button class="btn ghost" data-ng="plrows"'+(P.balls.length?' disabled':'')+'>'+P.rows+' rows · change</button><button class="btn ghost" data-ng="plrisk"'+(P.balls.length?' disabled':'')+'>'+P.risk.charAt(0).toUpperCase()+P.risk.slice(1)+' risk · change</button>' : '')+'</div>';
  h += '<p class="fine">Every peg is a 50/50 bounce. Edges pay the most and land the least. All boards return about 99%. Drop as many chips as you like at once (Space drops one).</p>';
  return h;
}
function plGeom(cv){ var rows = NG.pl.rows, W = cv.width, H = cv.height, top = 40, gap = (H - top - 30) / rows, sx = Math.min(W / (rows + 2), gap * 1.15); return { rows: rows, W: W, H: H, top: top, gap: gap, sx: sx, x0: W / 2 }; }
function plPeg(g, row, k){ return [g.x0 + (k - row / 2) * g.sx, g.top + row * g.gap]; }
function plDraw(){
  var c3 = ng3Chips('plinko');
  if(c3) return;   // the peg wall draws itself (src/pieces6.js)
  var cv = document.getElementById('plCv'); if(!cv) return; plPaint(cv.getContext('2d'), plGeom(cv));
}
function plPaint(c, g){
  c.clearRect(0, 0, g.W, g.H);
  for(var r=2;r<g.rows+2;r++) for(var k=0;k<=r;k++){ var p = plPeg(g, r, k); c.beginPath(); c.arc(p[0], p[1] - 2*g.gap, g.big ? 7 : 4, 0, 7); c.fillStyle = '#e8e0cc'; c.fill(); }
  var now = performance.now();
  NG.pl.balls.forEach(function(b){
    var t = (now - b.t0) / b.dur, n = b.path.length; if(t < 0) return; t = Math.min(1, t);
    var f = t * (n + 1), i = Math.floor(f), u = f - i, pos = 0, k;
    for(k=0;k<Math.min(i, n);k++) pos += b.path[k];
    var row = Math.min(i, n), a = plPeg(g, row, pos), nb = i < n ? pos + b.path[i] : pos, z = plPeg(g, Math.min(row + 1, n), nb);
    var x = a[0] + (z[0] - a[0]) * u, y = a[1] + (z[1] - a[1]) * u - Math.sin(u * Math.PI) * g.gap * 0.45 - 2*g.gap + 8;
    if(i >= n){ x = a[0]; y = Math.min(g.H - 8, a[1] - 2*g.gap + 8 + u * g.gap); }
    c.beginPath(); c.arc(x, y, g.big ? 19 : 8, 0, 7); var gr = c.createRadialGradient(x-2, y-3, 1, x, y, g.big ? 20 : 9); gr.addColorStop(0, '#fff6d6'); gr.addColorStop(1, '#d9a43a'); c.fillStyle = gr; c.fill();
    if(i !== b.lastI){ b.lastI = i; if(i>0 && i<=n && !document.documentElement.classList.contains('lite')) sound('chip'); }
  });
}
function plDrop(){
  var P = NG.pl, bet = ngBet('pl'); NG.err='';
  if(ngShort(bet)){ NG.err = bet > ngBank() ? 'Not enough chips for that.' : 'Bets start at 10.'; ngR(); return; }
  ng3Feed('plinko'); ngSetBank(ngBank() - bet); var el = document.querySelector('.ngbank b'); if(el) el.textContent = fmt(ngBank()); ng3Sync('plinko');
  cCall('g.plinko', {bet:bet, rows:P.rows, risk:P.risk}).then(function(r){
    var dur = 420 * (r.rows + 1) * 0.32 + 400, b = { path: r.path, t0: performance.now(), dur: dur, lastI: -1 }; P.balls.push(b);
    if(P.balls.length===1){ var d = document.querySelectorAll('[data-ngpr],[data-ngpk]'); d.forEach(function(x){ x.disabled = true; }); }
    setTimeout(function(){
      P.balls.splice(P.balls.indexOf(b), 1); ngSetBank(ngBank() + r.back); ng3Sync('plinko'); ng3Won('plinko', r.back); P.last.unshift(r.mult); if(P.last.length>20) P.last.pop();
      var s = document.getElementById('pls'+r.slot); if(s){ s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
      if(r.mult >= 2) ngCelebrate(r.back - r.bet, 'Plinko', r.mult+'× · +'+fmt(r.back - r.bet)); else if(r.mult >= 1) sound('chip');
      if(!P.balls.length){ ngR(); ngRefresh(); } else { var el = document.querySelector('.ngbank b'); if(el) el.textContent = fmt(ngBank()); var l = document.querySelector('.pllast'); if(l) l.innerHTML = P.last.slice(0,12).map(function(x){ return '<i style="--c:'+plColors(x)+'">'+x+'×</i>'; }).join(''); }
    }, dur + 40);
  }).catch(function(e){ ngSetBank(ngBank() + bet); ngFail(e); });
}

/* ---------------- Bingo Hall (src/bingo6.js) ---------------- */
NG.bg = { st: null, cards: [null,null,null], won: 0 };
window.NG_BUSY = function(){ return NG.busy; };
window.NG_BG = function(){ return NG.bg; };
function bgGot(r){ var U = NG.bg, C = window.FELT_CASINO; if(r.cards) U.cards = r.cards; if(r.bank!=null) ngSetBank(r.bank); if(r.st) bgState(r.st); else if(NG3.d3==='bingo') ngR(); if(C && C.bgSet6 && U.st) C.bgSet6(U.st); }
function bgState(st){ var U = NG.bg, C = window.FELT_CASINO, was = U.st; if(was && st.id!==was.id) U.cards = [null,null,null]; U.st = st; if(C && C.bgSet6) C.bgSet6(st); if(NG3.d3==='bingo'){ if(st.balls.length && (!was || st.balls.length > was.balls.length)) sound('chip'); ngR(); } }
function bg3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('bingo', true)) return false;
  if(!C.cpChips('bingo', {onBet: function(k, v){ return bgBuy(+k.slice(1), v); }, onAct: function(){}, sound: sound})){ C.cpFocus('bingo', false); return false; }
  NG3.d3 = 'bingo'; cCall('g.bingo.watch', {on:true}).then(bgGot).catch(function(){}); return true;
}
function bgBuy(i, v){ var U = NG.bg, ph = U.st && U.st.phase; if(NG.busy) return false; if(ph==='draw' || ph==='end'){ toast('This game has started. Buy in when it ends.'); return false; } if(v > ngBank()){ toast('Not enough chips for that.'); return false; }
  if(v < 0 && !U.cards[i]) return false; NG.busy = true; cCall('g.bingo.buy', v < 0 ? {i: i, back: 1} : {i: i, amt: v}).then(function(r){ NG.busy = false; bgGot(r); }).catch(function(e){ NG.busy = false; toast((e && e.message)||'Try again.'); ngR(); }); return v > 0; }
function bg3Sync(){ var C = window.FELT_CASINO, U = NG.bg, on = {}; if(NG3.d3!=='bingo' || C.chips.busy || NG.busy) return; U.cards.forEach(function(c, i){ if(c && !(U.st && (U.st.phase==='end' || c.at))) on['c'+i] = c.bet; }); C.chips.bets(on); C.chips.stacks(ngBank()); C.chips.acts([]); if(U.won){ var w = U.won; U.won = 0; C.chips.pay(w); } }
function bgHTML(){ var U = NG.bg, S = U.st, n = U.cards.filter(Boolean).length, ph = S ? S.phase : 'idle', b = S ? S.balls : [], last = b[b.length-1];
  var h = '<p class="ngline">'+(ph==='draw' ? (last ? 'Ball '+b.length+' of '+GM.BINGO.CALLS+': <b>'+'BINGO'[Math.floor((last-1)/15)]+' '+last+'</b>' : 'Here we go\u2026') : ph==='end' ? 'That is the game. New cards in a few seconds.' : ph==='buy' ? (n ? 'You are in with '+n+(n===1?' card':' cards')+'. The first ball drops in a moment.' : 'A game is about to start. Drop chips to buy a card.') : 'Drop chips under a stand to buy a card. The draw starts 15 seconds after the first card is sold.')+'</p>';
  if(!cpSlim() && (ph==='idle' || ph==='buy')) h += '<div class="cbtns">'+[0,1,2].map(function(i){ return '<button class="btn'+(U.cards[i]?'':' gold')+'" data-ng="bgbuy" data-k="'+i+'"'+(NG.busy||ngBank()<100?' disabled':'')+'>'+(U.cards[i] ? 'Add 100 to card '+(i+1) : 'Buy card '+(i+1)+' \u00b7 100')+'</button>'; }).join('')+'</div>';
  return h+'<p class="fine">Your numbers are marked for you. Five in a row, column or corner to corner is a bingo, and the sooner it comes the more it pays: by ball 12 pays 50 times, by 20 pays 9, by 27 pays 3, by 34 pays 1.5, by 40 pays your chips back. Returns about 92%.</p>'; }

/* ---------------- The Claw (src/claw6.js) ---------------- */
window.cwAim = function(k){ NG.cw.kind = k; NG.cw.msg = ''; if(NG3.d3==='claw' && !NG.cw.on) ngR(); };
function cwHTML(){ var U = NG.cw, b = ngBet('cw'), T = GM.CLAW.TOYS[U.kind];
  return '<p class="ngline">'+(U.on ? 'Going for the <b>'+T[0]+'</b>\u2026' : U.msg || 'Aiming at the <b>'+T[0]+'</b>. It pays '+T[1]+' times your bet.')+'</p>'+ngStake('cw')+'<div class="cbtns"><button class="btn gold" data-ng="cwgrab"'+(U.on||ngShort(b)?' disabled':'')+'>'+(b?'Grab \u00b7 '+fmt(b):'Put chips on BET')+'</button></div><p class="fine">Tap a toy or use the arrow keys to aim. Ducks pay 2, bears 4, robots 10, diamonds 50. The better the toy, the more it slips. Returns about 93% on every toy.</p>'; }
function cwGrab(){
  var U = NG.cw, bet = ngBet('cw'), C = window.FELT_CASINO; if(U.on) return; NG.err = ''; if(ngShort(bet)){ NG.err = bet > ngBank() ? 'Not enough chips for that.' : 'Bets start at 10.'; ngR(); return; }
  var k = C && C.claw6 ? C.claw6.kind : U.kind, T = GM.CLAW.TOYS[k]; U.kind = k; U.on = true; U.msg = ''; ng3Feed('claw'); ngSetBank(ngBank() - bet); ngR();
  cCall('g.claw', {bet: bet, kind: k}).then(function(r){
    var done = false, fin = function(){ if(done) return; done = true; U.on = false; ngSetBank(ngBank() + r.back); U.msg = r.win ? 'You got the <b>'+T[0]+'</b>! +'+fmt(r.back) : 'It slipped. So close.'; ngR(); ng3Won('claw', r.back); if(r.win) ngCelebrate(r.back - r.bet, 'The Claw', 'A '+T[0].toLowerCase()+' \u00b7 +'+fmt(r.back - r.bet)); ngRefresh(); };
    if(C && C.clawGo6) C.clawGo6(r.win, fin, sound); setTimeout(fin, C && C.clawGo6 ? 14000 : 0);
  }).catch(function(e){ U.on = false; ngSetBank(ngBank() + bet); ngFail(e); });
}

/* ---------------- Coin Falls, the coin pusher (src/pusher6.js) ---------------- */
function puHTML(){ var U = NG.pu, b = ngBet('pu');
  return '<div class="pllast">'+U.last.slice(0,12).map(function(x){ return '<i style="--c:'+plColors(x||0.5)+'">'+(x||0)+'\u00d7</i>'; }).join('')+'</div>'+ngStake('pu')+'<div class="cbtns"><button class="btn gold" data-ng="pudrop"'+(ngShort(b)?' disabled':'')+'>'+(b?'Drop \u00b7 '+fmt(b):'Put chips on BET')+'</button></div><p class="fine">Every coin that goes over the edge pays your bet back once. The gold bar pays 20. Coins that slip down the sides are the house\u2019s. Returns about 93% (Space drops one).</p>'; }
window.NG_PU = function(){ return NG.pu; };
function puDrop(){
  var U = NG.pu, bet = ngBet('pu'), C = window.FELT_CASINO; NG.err = ''; if(ngShort(bet)){ NG.err = bet > ngBank() ? 'Not enough chips for that.' : 'Coins start at 10.'; ngR(); return; } if(Date.now() - (U.at||0) < 480) return; U.at = Date.now();
  var paint = function(){ var el = document.querySelector('.ngbank b'); if(el) el.textContent = fmt(ngBank()); ng3Sync('pusher'); };
  ng3Feed('pusher'); ngSetBank(ngBank() - bet); U.n++; paint();
  cCall('g.pusher', {bet: bet}).then(function(r){
    var done = false, fin = function(){ if(done) return; done = true; U.n--; ngSetBank(ngBank() + r.back); paint(); ng3Won('pusher', r.back); U.last.unshift(r.mult); if(U.last.length > 20) U.last.pop(); if(r.mult >= 4) ngCelebrate(r.back - r.bet, 'Coin Falls', (r.bar ? 'The gold bar' : r.n+' coins')+' \u00b7 +'+fmt(r.back - r.bet)); if(!U.n){ ngR(); ngRefresh(); } };
    if(C && C.puDrop6) C.puDrop6(r.n, r.bar, fin, sound); setTimeout(fin, C && C.puDrop6 ? 9000 : 0);
  }).catch(function(e){ U.n--; ngSetBank(ngBank() + bet); ngFail(e); });
}

/* ---------------- Money wheel (Big Six) ---------------- */
var SIX_COL = { '1': '#e9e3d6', '2': '#f2c94c', '5': '#56b4e9', '10': '#c38cff', '20': '#3ddc84', felt: '#e9483f', star: '#1c1e24' };
function sixLabel(s){ return s==='felt' ? 'FELT' : s==='star' ? '★' : s; }
function sixSVG(){
  var n = 54, R = 150, h = '<svg viewBox="-160 -160 320 320">';
  for(var i=0;i<n;i++){ var a0 = (i/n)*Math.PI*2 - Math.PI/2, a1 = ((i+1)/n)*Math.PI*2 - Math.PI/2, s = GM.SIX.STOPS[i];
    h += '<path d="M0 0 L'+(Math.cos(a0)*R).toFixed(2)+' '+(Math.sin(a0)*R).toFixed(2)+' A'+R+' '+R+' 0 0 1 '+(Math.cos(a1)*R).toFixed(2)+' '+(Math.sin(a1)*R).toFixed(2)+' Z" fill="'+SIX_COL[s]+'" stroke="#7a5a22" stroke-width="1"/>';
    var am = (i+0.5)/n*360; h += '<text transform="rotate('+am.toFixed(2)+') translate(0 -'+(R-16)+') rotate(90)" text-anchor="middle" dominant-baseline="middle" font-size="'+(s.length>2?8:11)+'" font-weight="900" fill="'+(s==='star'?'#ffd75e':s==='felt'?'#fff':'#15171b')+'" font-family="Inter,Arial">'+sixLabel(s)+'</text>'; }
  h += '<circle r="'+(R*0.62)+'" fill="#1a1205" stroke="#e9bd55" stroke-width="4"/><circle r="'+(R*0.18)+'" fill="#e9bd55"/><text y="4" text-anchor="middle" font-size="24" font-weight="700" fill="#e9bd55" font-family="Cinzel,Georgia">FELT</text><text y="36" text-anchor="middle" font-size="9" letter-spacing="2" fill="#9b7329" font-family="Inter,Arial">MONEY WHEEL</text>';
  return h+'</svg>';
}
function sixHTML(){
  var X = NG.six, r = X.res, h = NG3.d3==='six' ? '' : '<div class="sixwrap"><div class="sixptr"></div><div class="sixdisc" id="sixDisc" style="transform:rotate('+X.deg+'deg)">'+sixSVG()+'</div></div>';
  h += '<div class="sixres">'+(r && !NG.busy ? '<b style="color:'+SIX_COL[r.sym]+'">'+sixLabel(r.sym)+'</b>'+ngWinLine(r.back, r.bet, r.back>r.bet?'paid '+fmt(r.back):'') : NG.busy ? '<span class="hint">Spinning…</span>' : '<span class="hint">Pay to spin: put chips on a symbol</span>')+'</div>';
  h += '<div class="sixbets">'+GM.SIX.SYMS.map(function(s){ var a = X.bets[s]||0; return '<button class="sixx" data-ngw="'+s+'" style="--c:'+(s==='star'?'#ffd76a':SIX_COL[s])+'"'+(NG.busy?' disabled':'')+'><b>'+sixLabel(s)+'</b><small>'+GM.SIX.PAY[s]+' to 1 · '+GM.SIX.COUNT[s]+'/54</small>'+(a?rlChip(a):'')+'</button>'; }).join('')+'</div>'+ngChips();
  var t = ngTotal(X.bets);
  h += '<div class="cbtns"><button class="btn gold" data-ng="sixspin"'+(NG.busy||!t||t>ngBank()?' disabled':'')+'>'+(t?'Spin · '+fmt(t):'Place a bet')+'</button><button class="btn ghost" data-ng="sixclear"'+(NG.busy||!t?' disabled':'')+'>Clear</button></div>';
  var sp = (CP.me && CP.me.pass && CP.me.pass.spins) || 0;
  h += '<div class="ngbuy"><div><b>Grand Wheel spins</b><small>Skip the 4-hour wait. You have '+sp+' spin'+(sp===1?'':'s')+'.</small></div><div class="ngbuyb">'+[[1,400],[5,1950],[20,7600]].map(function(p){ return '<button class="btn ghost sm" data-ngbuy="'+p[0]+'"'+(p[1]>ngBank()||NG.busy?' disabled':'')+'>'+p[0]+' · '+fmt(p[1])+'</button>'; }).join('')+(sp?'<button class="btn gold sm" data-ng="sixgrand">Spin it</button>':'')+'</div></div>';
  h += '<p class="fine">The classic Big Six wheel: 54 stops, and the chance of each symbol is shown on its bet. Bets start at 10, no table maximum. Bought Grand Wheel spins pay the same prizes as free ones.</p>';
  return h;
}
function sixSpin(){
  var X = NG.six, bets = {}; for(var k in X.bets) if(X.bets[k]) bets[k] = X.bets[k];
  NG.busy = true; NG.err=''; X.res = null; sound('chips'); ngR();
  cCall('g.six', {bets:bets}).then(function(r){ ngSetBank(r.bank - r.back);
    var seg = 360/54, target = -((r.stop+0.5)*seg) + (Math.random()-0.5)*seg*0.6, base = X.deg - (X.deg % 360) + 360*5;
    X.deg = base + ((target % 360) + 360) % 360;
    if(NG3.d3==='six' && FELT_CASINO.sixSpin) FELT_CASINO.sixSpin(r.stop, 5200);
    var d = document.getElementById('sixDisc'); if(d){ d.style.transition = 'transform 5.2s cubic-bezier(.12,.72,.08,1)'; d.style.transform = 'rotate('+X.deg+'deg)'; }
    var ticks = 0, tk = setInterval(function(){ if(++ticks>22){ clearInterval(tk); return; } sound('chip'); }, 200);
    setTimeout(function(){ NG.busy = false; X.res = r; ngSetBank(r.bank); if(ngTotal(X.bets) > r.bank) X.bets = {};
      ngCelebrate(r.back - r.bet, 'Money Wheel', sixLabel(r.sym)+' · +'+fmt(r.back - r.bet)); if(!r.back) sound('lose'); ngR(); ngRefresh(); }, 5350);
  }).catch(ngFail);
}
function sixBuy(n){ NG.busy = true; NG.err=''; ngR(); cCall('g.buyspins', {n:n}).then(function(r){ NG.busy = false; cGotMe(r); sound('chips'); toast(n+' Grand Wheel spin'+(n>1?'s':'')+' added'); ngR(); }).catch(ngFail); }

/* ---------------- Scratch-offs ---------------- */
function scHTML(){
  var S = NG.sc, t = S.t, h = '<div class="sctix">'+GM.SCRATCH.TICKETS.map(function(x){ var top = x.odds[x.odds.length-1][0]; return '<button class="sct t-'+x.id+(S.id===x.id?' on':'')+'" data-ngsc="'+x.id+'"'+(t&&!S.done?' disabled':'')+'><b>'+x.name+'</b><small>'+fmt(x.price)+' · top prize '+ngK(top)+'</small></button>'; }).join('')+'</div>';
  var T = GM.SCRATCH.BY[S.id];
  if(NG3.d3==='scratch'){}   // the ticket itself lies on the counter (src/pieces6.js)
  else { h += '<div class="scard t-'+S.id+'"><div class="schead"><b>'+T.name+'</b><small>Match 3 amounts to win that prize</small></div><div class="scgrid" id="scGrid">';
  for(var i=0;i<9;i++){ var v = t ? t.cells[i] : 0, win = t && S.done && t.prize && v===t.prize; h += '<div class="scc'+(win?' win':'')+'"><span>'+(t?ngK(v):'')+'</span>'+(t && !S.done ? '<canvas class="scfoil" data-i="'+i+'" width="120" height="84"></canvas>' : !t ? '<div class="scfoil0"></div>' : '')+'</div>'; }
  h += '</div></div>'; }
  if(t && S.done) h += ngWinLine(t.prize, T.price, t.prize ? 'Three '+ngK(t.prize)+'s · paid '+fmt(t.prize) : 'No match this time');
  h += '<div class="cbtns">'+(t && !S.done ? '<button class="btn gold" data-ng="screveal">Reveal all</button>' : '<button class="btn gold" data-ng="scbuy"'+(NG.busy||T.price>ngBank()||ng3Off()?' disabled':'')+'>'+(ng3Off()?'Put chips on a ticket':'Buy ticket · '+fmt(T.price))+'</button>')+'</div>';
  h += '<p class="fine">Rub the foil off with your mouse or finger. About 1 in 2.5 tickets wins something, and each ticket returns 92% of its price over time.</p>';
  return h;
}
function scBuy(){
  var S = NG.sc; if(ng3Off()) return; ng3Feed('scratch'); NG.busy = true; NG.err=''; ngR();
  cCall('g.scratch', {id:S.id}).then(function(r){ NG.busy = false; S.t = r; S.done = false; S.left = 9; ngSetBank(r.bank - r.back); sound('chip'); ngR(); scFoils(); }).catch(ngFail);
}
function scFoils(){
  var S = NG.sc;
  document.querySelectorAll('.scfoil').forEach(function(cv){
    var c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, cv.width, cv.height); g.addColorStop(0, '#b9bec7'); g.addColorStop(0.45, '#eef1f5'); g.addColorStop(0.55, '#c9ced6'); g.addColorStop(1, '#8e949e');
    c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.font = '900 22px Cinzel, Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FELT', cv.width/2, cv.height/2);
    for(var k=0;k<160;k++){ c.fillStyle = 'rgba(255,255,255,'+(Math.random()*0.35)+')'; c.fillRect(Math.random()*cv.width, Math.random()*cv.height, 2, 2); }
    c.globalCompositeOperation = 'destination-out'; cv._gone = false;
    var down = false;
    function at(e){ var b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * cv.width / b.width, (e.clientY - b.top) * cv.height / b.height]; }
    function scr(e){ if(!down) return; var p = at(e); c.beginPath(); c.arc(p[0], p[1], 15, 0, 7); c.fill(); if(Math.random()<0.15) sound('chip');
      if(Math.random() < 0.2){ var d = c.getImageData(0, 0, cv.width, cv.height).data, n = 0; for(var q=3;q<d.length;q+=32) if(d[q]===0) n++; if(n / (d.length/32) > 0.55 && !cv._gone){ cv._gone = true; cv.style.transition='opacity .3s'; cv.style.opacity = '0'; S.left--; if(S.left<=0) scDone(); } } }
    cv.addEventListener('pointerdown', function(e){ down = true; cv.setPointerCapture(e.pointerId); scr(e); });
    cv.addEventListener('pointermove', scr); cv.addEventListener('pointerup', function(){ down = false; });
  });
}
window.scFoilGone = function(){ var S = NG.sc; if(!S.t || S.done) return; S.left--; sound('chip'); if(S.left<=0) scDone(); };   // a foil patch rubbed off the real ticket
function scDone(){ var S = NG.sc, t = S.t; if(!t || S.done) return; S.done = true; ngSetBank(t.bank); ng3Won('scratch', t.prize); var T = GM.SCRATCH.BY[t.id];
  ngCelebrate(t.prize - T.price, 'Scratch-Off', T.name+' · +'+fmt(t.prize - T.price)); if(!t.prize) sound('lose'); ngR(); ngRefresh(); }

/* ---------------- Blast Off (the crash game: one shared rocket for everyone) ----------------
   The round is watched all the time (not just while the sheet is open) so the rocket on the casino floor
   (src/blastoff3d.js, via window.FELT_CRASH) always flies the real round. */
function ngCrashWatch(on){ cCall('g.crash.watch', {on:true}).then(function(st){ ngCrashState(st); }).catch(function(){}); }
window.FELT_CRASH = NG.cr; window.plColors = plColors; window.__ng = { get NG(){ return NG; }, get NG3(){ return NG3; } };   // __ng: hook for the automated tests
function ngCrashState(st){ var C = NG.cr, was = C.st; C.st = st; C.off = st.now - Date.now();
  if(was && was.id !== st.id){ C.mine = null; C.paid = null; }
  if(st.phase === 'end' && was && was.phase === 'run' && C.mine && !C.paid) ng3End('crash', 0);   // the rocket takes the chips with it
  if(st.phase === 'end' && was && was.phase === 'run' && C.mine && !C.paid) sound(C.dock ? 'lose' : 'boom');
  if(st.phase === 'run' && was && was.phase === 'bet' && CP.modal==='ng' && NG.game==='crash' && !C.dock) sound('launch');
  if(CP.modal==='ng' && NG.game==='crash'){ if(!was || was.phase !== st.phase || was.id !== st.id) ngR(); else crList(); } }
function crNow(){ var C = NG.cr, st = C.st; if(!st) return 1; if(st.phase==='end') return st.point; if(st.phase!=='run') return 1; return GM.crashAt(Date.now() + C.off - st.t0); }
function crList(){ var el = document.getElementById('crList'); if(!el || !NG.cr.st) return; el.innerHTML = crListHTML(); }
function crListHTML(){ var st = NG.cr.st; return st.players.map(function(p){ return '<div class="'+(p.out?'out':st.phase==='end'?'bust':'')+'"><span>'+esc(p.name)+'</span><span>'+fmt(p.amt)+'</span><b>'+(p.out?p.out.toFixed(2)+'× · +'+fmt(Math.floor(p.amt*p.out)-p.amt):st.phase==='end'?'bust':'…')+'</b></div>'; }).join('') || '<div class="dim">Nobody in yet this round</div>'; }
function crHTML2(){
  var C = NG.cr, st = C.st, desk = NG3.d3==='crash', slim = desk && cpSlim(), h = slim ? '' : C.dock ? (desk ? '' : '<i class="bodock"></i>')+'<div class="crg crdock"><div class="crx2" id="crX"></div><div class="crph" id="crPh"></div></div>' : '<div class="crg"><canvas id="crCv" width="720" height="380"></canvas><div class="crx2" id="crX"></div><div class="crph" id="crPh"></div></div>';
  if(st) h += '<div class="crhist">'+st.hist.map(function(x){ return '<i class="'+(x>=10?'hi':x>=2?'md':'lo')+'">'+x.toFixed(2)+'×</i>'; }).join('')+'</div>';
  var inR = C.mine && st && C.mine.id === st.id, out = C.paid && st && C.paid.id === st.id;
  if(!slim) h += '<div class="crctl"><div class="ngstake"><label>Bet</label><button data-ngst="half" data-k="cr">½</button><input id="ngStake" data-k="cr" inputmode="numeric" value="'+fmt(C.amt)+'"><button data-ngst="dbl" data-k="cr">2×</button></div><div class="ngstake"><label>Auto cash-out</label><input id="crAuto" inputmode="decimal" value="'+(C.auto?C.auto.toFixed(2):'')+'" placeholder="off"><span class="dim">×</span></div></div>';
  var btn;
  if(st && st.phase==='run' && inR && !out) btn = '<button class="btn gold crbig" data-ng="crout" id="crOut" data-plate="Cash out">Cash out</button>';
  else if(st && st.phase==='bet' && !inR) btn = '<button class="btn gold crbig" data-ng="crbet"'+(NG.busy||C.amt>ngBank()?' disabled':'')+'>Get on board · '+fmt(C.amt)+'</button>'+(slim ? '<button class="btn ghost" data-ng="crauto" data-plate="Auto cash-out · '+(C.auto ? 'at '+C.auto.toFixed(1)+'×' : 'off')+'">Auto cash-out</button>' : '');
  else btn = '<button class="btn ghost crbig" disabled>'+(out?'Cashed out at '+C.paid.at.toFixed(2)+'× · +'+fmt(C.paid.back - C.mine.amt):inR?(st.phase==='bet'?'You’re on board · launching soon':'Boom! The rocket blew up'):'Next launch soon')+'</button>';
  h += '<div class="cbtns">'+btn+'</div><div class="crlist" id="crList">'+(st?crListHTML():'')+'</div>';
  h += '<p class="fine">Everyone in the casino rides the same rocket. Bet before launch, then cash out any time while it climbs. Where it blows up is set before launch, and about 1 launch in 50 blows up right on the pad. Cashing out at 2× works 49.5% of the time, at 10× about 9.9% (99% return).</p>';
  return h;
}
// the rocket view for the sheet (phones and the 2D table view): sky darkens and stars stream past as it climbs
var CRV = { stars: null };
function crDraw(){
  var C = NG.cr, st = C.st; if(!st) return;
  if(st.phase==='run' && NG3.d3==='crash' && crAboard() && Date.now() - (C.grew||0) > 700){ C.grew = Date.now(); ng3SyncChips('crash'); }
  var x = crNow(), ms = st.phase==='run' ? Date.now() + C.off - st.t0 : st.phase==='end' ? GM.crashMs(st.point) : 0, dead = st.phase==='end';
  var xe = document.getElementById('crX'), pe = document.getElementById('crPh');
  if(xe){ xe.textContent = st.phase==='bet' ? '' : x.toFixed(2)+'×'; xe.className = 'crx2'+(dead?' dead':''); }
  if(pe){ pe.textContent = st.phase==='bet' ? 'Launch in '+Math.max(0, (st.betMs - (Date.now() + C.off - st.t0))/1000).toFixed(1)+'s' : dead ? (st.point <= 1.0001 ? 'Blew up on the pad!' : 'Boom at '+st.point.toFixed(2)+'×') : ''; }
  var ob = document.getElementById('crOut'); if(ob && C.mine) ob.textContent = 'Cash out · '+fmt(Math.floor(C.mine.amt * x));
  var cv = document.getElementById('crCv'); if(!cv) return;
  var c = cv.getContext('2d'), W = cv.width, H = cv.height, alt = st.phase==='bet' ? 0 : Math.max(0, (ms - 700)/1000), k = Math.min(1, alt / 25), now = Date.now();
  if(!CRV.stars){ CRV.stars = []; for(var i=0;i<90;i++) CRV.stars.push([Math.random()*W, Math.random()*H, 0.5+Math.random()*1.6]); }
  var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgb('+Math.round(40*(1-k))+','+Math.round(70*(1-k)+8)+','+Math.round(130*(1-k)+30)+')'); g.addColorStop(1, 'rgb('+Math.round(255*(1-k)*0.5+14)+','+Math.round(120*(1-k)+10)+','+Math.round(90*(1-k)+40)+')'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  var sp = st.phase==='run' ? Math.min(14, 1 + alt * 0.7) : 0.2;
  CRV.stars.forEach(function(s){ s[1] += sp * s[2] * 0.6; if(s[1] > H){ s[1] -= H; s[0] = Math.random()*W; } c.fillStyle = 'rgba(255,255,255,'+(0.25 + 0.55*k + 0.2*(s[2]-0.5))+')'; c.fillRect(s[0], s[1], s[2]*1.6, s[2]*(1.6 + sp*0.6)); });
  // the launch pad slides away as you climb
  var padY = H - 46 + Math.min(H, alt * alt * 9);
  if(padY < H + 40){ c.fillStyle = '#2a2e36'; c.fillRect(W/2 - 120, padY, 240, 20); c.fillStyle = '#f2c21b'; for(var j=0;j<12;j++) if(j%2) c.fillRect(W/2 - 120 + j*20, padY, 20, 6); c.fillStyle = '#b82a22'; c.fillRect(W/2 + 80, padY - 150, 10, 150); }
  var ry = st.phase==='bet' ? padY - 4 : Math.max(H*0.45, padY - 4 - Math.min(H*0.5, alt*alt*30)), rx = W/2 + (st.phase==='run' && ms < 1400 ? (Math.random()-0.5)*4 : Math.sin(now/600)*2);
  if(!(dead && st.point > 0)){ crRocket(c, rx, ry, st.phase==='run' ? 1 : (st.phase==='bet' && st.betMs - (now + C.off - st.t0) < 1200 ? 0.35 : 0), now); }
  if(dead){ var since = now - (st.t0 - C.off), r = Math.min(1, since/450); c.save(); c.globalCompositeOperation = 'lighter'; var fb = c.createRadialGradient(rx, ry - 60, 0, rx, ry - 60, 40 + 120*r); fb.addColorStop(0, 'rgba(255,250,220,'+(1 - r*0.6)+')'); fb.addColorStop(0.4, 'rgba(255,150,40,'+(0.9 - r*0.5)+')'); fb.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = fb; c.beginPath(); c.arc(rx, ry - 60, 40 + 120*r, 0, 7); c.fill(); c.restore();
    for(var d=0; d<14; d++){ var a = d*0.45, dd = r*140 + d*4; c.fillStyle = d%2 ? '#d8202c' : '#eeeeee'; c.fillRect(rx + Math.cos(a)*dd, ry - 60 + Math.sin(a)*dd + r*r*60, 8, 5); } }
}
function crRocket(c, x, y, fire, t){
  c.save(); c.translate(x, y);
  if(fire > 0){ var fl = (60 + Math.random()*24) * fire; c.globalCompositeOperation = 'lighter'; var fg = c.createLinearGradient(0, 0, 0, fl); fg.addColorStop(0, '#fff6d8'); fg.addColorStop(0.35, '#ffb03a'); fg.addColorStop(1, 'rgba(255,60,0,0)'); c.fillStyle = fg; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, fl*1.2, 14, 0); c.fill(); c.globalCompositeOperation = 'source-over'; }
  c.fillStyle = '#d8202c'; c.beginPath(); c.moveTo(-18, -8); c.lineTo(-34, 8); c.lineTo(-34, -22); c.lineTo(-18, -46); c.fill(); c.beginPath(); c.moveTo(18, -8); c.lineTo(34, 8); c.lineTo(34, -22); c.lineTo(18, -46); c.fill();
  var bg = c.createLinearGradient(-20, 0, 20, 0); bg.addColorStop(0, '#c9c6c0'); bg.addColorStop(0.45, '#ffffff'); bg.addColorStop(1, '#b8b4ad'); c.fillStyle = bg; c.beginPath(); c.moveTo(-20, 0); c.lineTo(-20, -96); c.quadraticCurveTo(-18, -128, 0, -150); c.quadraticCurveTo(18, -128, 20, -96); c.lineTo(20, 0); c.closePath(); c.fill();
  c.fillStyle = '#d8202c'; c.beginPath(); c.moveTo(-17, -118); c.quadraticCurveTo(-12, -136, 0, -150); c.quadraticCurveTo(12, -136, 17, -118); c.closePath(); c.fill(); c.fillRect(-20, -20, 40, 8);
  c.fillStyle = '#7fd8ff'; c.beginPath(); c.arc(0, -84, 9, 0, 7); c.fill(); c.strokeStyle = '#888'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#c3101c'; c.font = '900 12px Inter, Arial'; c.textAlign = 'center'; c.fillText('FELT', 0, -50);
  c.restore();
}
function crBet(){
  var C = NG.cr, a = document.getElementById('crAuto'), av = a ? parseFloat(a.value) : 0; if(a) C.auto = av >= 1.01 ? av : 0;
  if(!C.amt) return; NG.busy = true; NG.err=''; ngR();
  cCall('g.crash.bet', {amt:C.amt, auto:C.auto}).then(function(r){ NG.busy = false; C.mine = { id: r.id, amt: C.amt }; ngSetBank(r.bank); sound('chips'); ngR(); }).catch(ngFail);
}
function crOut(){ var C = NG.cr; cCall('g.crash.out', {}).then(function(r){ crPaid(r); }).catch(function(e){ if(!/crash|running/i.test(e.message)) NG.err = e.message; ngR(); }); }   // too late by a blink: the boom says it already
function crPaid(r){ var C = NG.cr; if(C.paid && C.paid.id === (C.st && C.st.id)) return; C.paid = { id: C.st ? C.st.id : 0, at: r.at, back: r.back }; ngSetBank(r.bank);
  var c3 = ng3Chips('crash'); if(c3 && C.mine){ c3.bets({bet:C.mine.amt}); ng3End('crash', r.back); }
  var net = r.back - (C.mine ? C.mine.amt : 0); ngCelebrate(net, 'Blast Off', r.at.toFixed(2)+'× · +'+fmt(net)); sound('win'); ngR(); ngRefresh(); }
(function ngNetHooks(){
  var tries = 0; (function hook(){ var N = window.FELT_NET; if(!N || !N.on){ if(++tries < 200) setTimeout(hook, 250); return; }
    N.on('g.crash', ngCrashState); N.on('g.crash.paid', function(r){ if(NG.cr.mine && r.id === NG.cr.mine.id) crPaid(r); });
    ngCrashWatch(true); if(N.onConnect) N.onConnect(function(){ setTimeout(function(){ ngCrashWatch(true); }, 400); }); })();
})();

/* ---------------- Video slots (4 themes, same fair maths) + casino-wide MEGAPOT ---------------- */
var VS_THEMES = {
  pharaoh: { name: 'Golden Pharaoh', sym: { H1: ['☥','Ankh','#f4c95d','#7a4b0c'], H2: ['▲','Pyramid','#e7b562','#6b3d10'], H3: ['☼','Sun Disc','#ffd27a','#8a5208'], H4: ['✶','Scarab','#4fd1b5','#0d4f45'], W: ['WILD','Pharaoh','#ffe39a','#8b6510'], B: ['BONUS','Tomb','#c6a1ff','#3f2477'] } },
  neon: { name: 'Neon Nights', sym: { H1: ['♛','Crown','#ff7ad9','#5d0f4a'], H2: ['◆','Diamond','#7af0ff','#0b4a5a'], H3: ['★','Star','#ffe66b','#5c4a08'], H4: ['●','Disco','#9b8cff','#2c2470'], W: ['WILD','Neon','#ff4fb3','#4d0835'], B: ['BONUS','Club','#57ffa6','#0c4f2b'] } },
  pirate: { name: "Pirate's Felt", sym: { H1: ['⚓','Anchor','#ffd36b','#5a3a0a'], H2: ['✦','Compass','#7fd6ff','#0e3d5c'], H3: ['⛵','Ship','#f1e3c0','#5a4a2a'], H4: ['◈','Doubloon','#f6b04a','#5c3305'], W: ['WILD','Captain','#ff8f6b','#5a1d0c'], B: ['BONUS','Map','#e8d39a','#5c4a18'] } },
  classic: { name: 'Diamond Classic', sym: { H1: ['◆','Diamond','#9fe7ff','#123f5a'], H2: ['BAR','Triple','#ff6b6b','#5a1010'], H3: ['♣','Club','#7dff9e','#0f4a22'], H4: ['♥','Heart','#ff8fb1','#5a1030'], W: ['WILD','Wild','#ffd86b','#6b4a08'], B: ['BONUS','Bell','#ffbf5e','#5c3405'] } } };
var VS_ROYAL = { '10': '#7aa7ff', J: '#7affc8', Q: '#ff9ad5', K: '#ffd36b', A: '#ff8a6b' };
window.VS_THEMES = VS_THEMES; window.VS_ROYAL = VS_ROYAL;   // the real reels (src/vslot6.js) paint their tiles from these
NG.vs = { theme: 'pharaoh', bet: 100, res: null, i: 0, stopped: 5, total: 0, pot: 0, potShow: 0, last: null, timers: [] };
function vsTile(s, cls){ var T = VS_THEMES[NG.vs.theme].sym;
  if(s==='7') return '<div class="vst s7 '+(cls||'')+'"><b>7</b><small>MEGA</small></div>';
  if(VS_ROYAL[s]) return '<div class="vst roy '+(cls||'')+'" style="--c:'+VS_ROYAL[s]+'"><b>'+s+'</b></div>';
  var d = T[s]; return '<div class="vst hi s'+s+' '+(cls||'')+'" style="--c:'+d[2]+';--d:'+d[3]+'"><b'+(d[0].length>2?' class="word"':'')+'>'+d[0]+'</b><small>'+d[1]+'</small></div>'; }
function vsRand(){ var S = GM.VS.SYMS; return S[Math.floor(Math.random()*S.length)]; }
function vsHTML(){
  var V = NG.vs, sp = V.res ? V.res.spins[V.i] : null, h = '';
  h += '<div class="vstabs">'+Object.keys(VS_THEMES).map(function(k){ return '<button class="'+(V.theme===k?'on':'')+'" data-ngvt="'+k+'"'+(NG.busy?' disabled':'')+'>'+VS_THEMES[k].name+'</button>'; }).join('')+'</div>';
  var d3 = NG3.d3==='vslot'; if(!d3) h += '<div class="vsmega"><small>CASINO-WIDE MEGAPOT</small><b id="vsPot">'+fmt(Math.floor(V.potShow||V.pot))+'</b><span>Five 7s on a line wins it · bet '+fmt(GM.VS.FULL)+'+ for the whole pot</span></div>';
  if(!d3){ var hits = {}; if(sp && V.stopped>=5) sp.lines.forEach(function(l){ var L = GM.VS.LINES[l.i]; for(var r=0;r<l.n;r++) hits[r+'_'+L[r]] = 1; });
  h += '<div class="vsreels th-'+V.theme+(sp&&sp.free?' free':'')+'">';
  for(var r=0;r<5;r++){ h += '<div class="vsr'+(r>=V.stopped?' spin':'')+'">';
    if(r>=V.stopped){ h += '<div class="vsstrip">'; for(var k=0;k<9;k++) h += vsTile(vsRand()); h += '</div>'; }
    else for(var w=0;w<3;w++){ var s = sp ? sp.grid[r][w] : ['A','H1','K','W','Q'][(r+w)%5]; h += vsTile(s, hits[r+'_'+w]?'hit':(sp&&V.stopped>=5&&sp.lines.length?'dim':'')); }
    h += '</div>'; }
  if(sp && V.stopped>=5 && sp.lines.length){ h += '<svg class="vslines" viewBox="0 0 500 300" preserveAspectRatio="none">'+sp.lines.map(function(l, n){ var L = GM.VS.LINES[l.i]; return '<polyline style="animation-delay:'+(n*0.35)+'s" points="'+L.slice(0, l.n).map(function(row, c){ return (c*100+50)+','+(row*100+50); }).join(' ')+'"/>'; }).join('')+'</svg>'; }
  h += '</div>'; }
  var msg = '';
  if(V.res){ var R = V.res, nf = R.spins.length - 1;
    if(V.stopped<5) msg = sp.free ? 'Free spin '+V.i+' of '+nf : 'Spinning…';
    else if(V.i < R.spins.length-1) msg = sp.add ? '<b class="g">'+sp.scat+' BONUS · '+sp.add+' free spins!</b>' : (sp.win ? '+'+fmt(sp.win) : '&nbsp;');
    else { var net = R.back + R.mega - R.bet;
      msg = R.mega ? '<b class="g">MEGAPOT! +'+fmt(R.mega)+'</b>' : R.back ? '<b class="g">Won '+fmt(R.back)+'</b>'+(nf?' · '+nf+' free spins':'')+(R.boost?' · Lucky 10 ×'+R.boost:'') : 'No win. Spin again.'; } }
  h += '<div class="vsmsg">'+(msg||'20 lines · 3+ BONUS anywhere = free spins · WILD on reels 1-3')+'</div>';
  if(d3) h += ngStake('vs')+'<p class="fine">20 to '+fmt(NG3M.vslot.max)+' a spin. Five 7s on a line win the MEGAPOT, bet '+fmt(GM.VS.FULL)+'+ for all of it.</p>'; else h += '<div class="vsbets">'+GM.VS.BETS.map(function(b){ return '<button class="'+(V.bet===b?'on':'')+'" data-ngvsb="'+b+'"'+(NG.busy||b>ngBank()?' disabled':'')+'>'+ngK(b)+'</button>'; }).join('')+'</div>';
  h += '<div class="cbtns"><button class="btn gold" data-ng="vsspin"'+(NG.busy||ngShort(V.bet, 20)?' disabled':'')+'>'+(d3 && V.bet<20 ? 'Put 20 or more on BET' : 'Spin · '+fmt(V.bet))+'</button><button class="btn ghost" data-ng="vspay"'+(NG.busy?' disabled':'')+'>Pays</button></div>';
  if(V.pays) h += vsPays();
  if(V.last) h += '<div class="fine">Last MEGAPOT: '+esc(V.last.name)+' won '+fmt(V.last.win)+'</div>';
  return h;
}
function vsPays(){ var P = GM.VS.PAY, lb = NG.vs.bet/20, row = function(s){ return '<div class="vsprow">'+vsTile(s,'sm')+'<span>'+P[s].map(function(x, i){ return (i+3)+'× '+fmt(Math.floor(x*lb)); }).join(' · ')+'</span></div>'; };
  return '<div class="vspays">'+['W','H1','H2','H3','H4','A','K','Q','J','10'].map(row).join('')+'<div class="vsprow">'+vsTile('B','sm')+'<span>3 = '+fmt(NG.vs.bet*2)+' + 8 free · 4 = '+fmt(NG.vs.bet*10)+' + 12 free · 5 = '+fmt(NG.vs.bet*50)+' + 20 free</span></div><div class="vsprow">'+vsTile('7','sm')+'<span>3× '+fmt(Math.floor(P['7'][0]*lb))+' · 4× '+fmt(Math.floor(P['7'][1]*lb))+' · 5× = the MEGAPOT ('+Math.round(GM.vsMegaShare(NG.vs.bet)*100)+'% at this bet)</span></div><div class="fine">Wins pay left to right on 20 lines. Line wins are per line bet ('+fmt(lb)+'). About 93% back plus the megapot.</div></div>'; }
function vsSpin(){ var V = NG.vs; if(NG.busy || ngShort(V.bet, 20)) return; ng3Feed('vslot'); NG.busy = true; NG.err = ''; V.res = null; V.i = 0; V.stopped = 0; V.pays = false; ngR(); sound('chips');
  cCall('g.vslot', {bet:V.bet}).then(function(r){ V.res = r; V.pot = r.pot; ngSetBank(r.bank - r.back - r.mega); vsRun(0); }).catch(function(e){ V.stopped = 5; ngFail(e); }); }
function vsRun(i){ var V = NG.vs, R = V.res; V.i = i; V.stopped = 0; ngR();
  var delay = i ? 320 : 520; for(var r=0;r<5;r++) (function(r){ setTimeout(function(){ if(V.res!==R) return; V.stopped = r+1; sound('turn'); ngR(); if(r===4){ if(NG3.d3==='vslot') setTimeout(function(){ if(V.res===R) vsLanded(i); }, 400); else vsLanded(i); } }, delay + r*(i?150:230)); })(r); }
function vsLanded(i){ var V = NG.vs, R = V.res, sp = R.spins[i];
  if(sp.win) sound(sp.win >= R.bet*5 ? 'win' : 'chip');
  if(i < R.spins.length-1){ setTimeout(function(){ if(V.res===R) vsRun(i+1); }, sp.add ? 1900 : sp.win ? 1100 : 600); return; }
  NG.busy = false; ngSetBank(R.bank); if(CP.modal!=='ng' || NG.game!=='vslot'){ ngRefresh(); return; } ng3Won('vslot', R.back + R.mega); ngR(); ngRefresh();
  if(R.mega) ngCelebrate(R.mega, 'MEGAPOT', '+'+fmt(R.mega)); else ngCelebrate(R.back - R.bet, VS_THEMES[V.theme].name, '+'+fmt(R.back - R.bet)); }
(function vsTicker(){ var V = NG.vs; if(V.potShow < V.pot) V.potShow = Math.min(V.pot, V.potShow + Math.max(1, (V.pot - V.potShow)/20)); else V.potShow = V.pot;
  var el = document.getElementById('vsPot'); if(el) el.textContent = fmt(Math.floor(V.potShow)); setTimeout(vsTicker, 60); })();
(function vsHook(){ var tries = 0; (function hook(){ var N = window.FELT_NET; if(!N || !N.on){ if(++tries < 200) setTimeout(hook, 250); return; }
  N.on('g.megapot', function(m){ if(!m) return; NG.vs.pot = m.pot; if(!NG.vs.potShow) NG.vs.potShow = m.pot; if(m.hit) NG.vs.last = m.hit; window.FELT_MEGAPOT = NG.vs.pot; });
  var get = function(){ cCall('g.megapot').then(function(m){ NG.vs.pot = m.pot; NG.vs.potShow = NG.vs.potShow || m.pot; NG.vs.last = m.last; window.FELT_MEGAPOT = m.pot; }).catch(function(){}); };
  if(N.onConnect) N.onConnect(function(){ setTimeout(get, 300); }); setTimeout(get, 1500); })(); })();

/* ---------------- Horse racing (one shared race for the whole casino) ---------------- */
// The Auction House (src/auction6.js, server/auction.js)
NG.au = { a: null, amt: 0, end: 0, mine: {}, on: null, items: [] };
function auMe(){ return CP.me && CP.me.player && CP.me.player.name; }
function auTop(){ var a = NG.au.a; return !!(a && a.phase==='open' && a.by && a.by===auMe()); }
function auOwn(){ var U = NG.au; return !!(U.a && U.mine[U.a.item]); }
window.NG_AUC = function(){ return {amt: NG.au.amt, top: auTop()}; };
function auSet(a){ if(!a) return; var U = NG.au, C = window.FELT_CASINO; if(U.a && U.a.n !== a.n) U.amt = 0; U.a = a; U.end = Date.now() + a.left; if(C && C.aucSet6) C.aucSet6(a); if(NG3.d3==='auction') ngR(); }
function au3Open(){
  var C = window.FELT_CASINO, U = NG.au; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('auction', true)) return false; U.amt = 0;
  if(!C.cpChips('auction', {onBet: function(k, v){ if(auTop()){ if(v > 0) toast('You already have the top bid.'); return false; } if(v > 0 && U.amt + v > ngBank()){ toast('Not enough chips for that.'); return false; } U.amt = Math.max(0, U.amt + v); setTimeout(ngR, 0); return true; }, onAct: auBid, sound: sound})){ C.cpFocus('auction', false); return false; }
  NG3.d3 = 'auction'; auLoad(); return true;
}
function auLoad(arg){ return cCall('comp.auc', arg||{}).then(function(r){ var U = NG.au; if(r.mine){ U.mine = r.mine; U.on = r.on; U.items = r.items; if(CP.me && CP.me.tro !== r.on){ CP.me.tro = r.on; if(typeof czMe==='function') czMe(true); } } auSet(r.a); ngR(); }).catch(function(){}); }
function auFill(){ var U = NG.au; if(!U.a) return; if(U.a.min > ngBank()){ toast('That takes '+fmt(U.a.min)+' chips.'); return; } U.amt = U.a.min; sound('chip'); ngR(); }
function auBid(){ var U = NG.au; if(NG.busy || !U.a || U.amt < U.a.min) return; NG.busy = true; ngR(); cCall('comp.auc', {bid: U.amt, n: U.a.n}).then(function(r){ NG.busy = false; U.amt = 0; ngSetBank(r.bank); sound('chips'); auSet(r.a); ngR(); }).catch(function(e){ U.amt = 0; ngFail(e); auLoad(); }); }
function auWear(k){ auLoad({wear: NG.au.on===k ? null : k}); }
function au3Sync(){ var C = window.FELT_CASINO, U = NG.au, a = U.a; if(NG3.d3!=='auction' || C.chips.busy) return; C.chips.bets(U.amt ? {bid: U.amt} : auTop() ? {bid: a.bid} : {}); C.chips.stacks(ngBank() - U.amt); C.chips.acts(a && a.phase==='open' && !auTop() && !auOwn() && U.amt >= a.min && !NG.busy ? [{key:'bid', label:'BID', sub:fmt(U.amt), gold:true}] : []); }
function auHTML(){ var U = NG.au, a = U.a, own = Object.keys(U.mine); if(!a) return '<p class="ngline">Opening the doors\u2026</p>';
  var h = '<p class="ngline">'+(a.phase==='done' ? (a.by ? 'Sold! <b>'+esc(a.by)+'</b> won the '+esc(a.name)+' for '+fmt(a.bid)+'.' : 'No bids. The next treasure is coming out.') : auOwn() ? 'You already own the '+esc(a.name)+'. Another treasure is up next.' : auTop() ? 'You have the top bid: <b>'+fmt(a.bid)+'</b>. It is yours if nobody tops it.' : 'Up now: <b>'+esc(a.name)+'</b>. '+(a.bid ? esc(a.by)+' bid '+fmt(a.bid)+'. ' : '')+'Drop at least <b>'+fmt(a.min)+'</b> on the plate.')+'</p>';
  if(!cpSlim()){ if(a.phase==='open' && !auTop() && !auOwn()) h += '<div class="cbtns">'+(U.amt >= a.min ? '<button class="btn gold" data-ng="aubid"'+(NG.busy?' disabled':'')+'>Bid '+fmt(U.amt)+'</button>' : '<button class="btn" data-ng="aufill">Put down '+fmt(a.min)+'</button>')+'</div>';
    if(own.length) h += '<p class="fine">Your treasures (tap to wear one)</p><div class="cbtns">'+own.map(function(k){ var q = U.items.filter(function(x){ return x.id===k; })[0]; return '<button class="btn'+(U.on===k?' gold':'')+'" data-ng="auwear" data-k="'+k+'">'+esc(q ? q.name : k)+' \u00b7 No. '+U.mine[k]+'</button>'; }).join('')+'</div>'; }
  return h+'<p class="fine">If someone tops your bid, you get your chips back right away. The winner keeps the treasure for good, and it floats over their head for everyone to see. Treasures never change the odds.</p>'; }
if(window.FELT_NET){ window.FELT_NET.on('felt.auc', auSet);
  window.FELT_NET.on('felt.aucOut', function(d){ if(!d) return; if(d.bank!=null) ngSetBank(d.bank); toast(d.by+' topped your bid on the '+d.item+'. Your '+fmt(d.back)+' chips are back.'); ngR(); });
  window.FELT_NET.on('felt.aucWon', function(d){ if(!d) return; NG.au.mine[d.item] = d.no; sound('win'); toast('Sold! The '+d.name+' No. '+d.no+' is yours.'); auLoad(); }); }
// The Pet Shop (src/pets6.js): buy a pet with chips on its plate, and it follows you around
var PE_PETS = [['cat','Mittens','cat',75000],['dog','Biscuit','puppy',600000],['peng','Tux','penguin',3000000],['dragon','Ember','dragon',40000000]];
NG.pe = { sel: -1, amt: 0 };
function peOwn(k){ return ((CP.me && CP.me.pets)||[]).indexOf(k + 1) >= 0; }
window.NG_PETS = function(){ var D = NG.pe; return {sel: D.sel, amt: D.amt, own: [0,1,2,3].map(peOwn)}; };
function peShow(){ var C = window.FELT_CASINO, k = (CP.me && CP.me.pet)||0; if(C && C.setPet6 && C.pet6.my !== k) C.setPet6(k); }
function pePut(i, v){ var D = NG.pe, c = PE_PETS[i]; if(peOwn(i)){ if(v > 0) toast(c[1]+' is already yours.'); return false; }
  if(v > 0 && fnSave('pets', i)) return false;   // can't afford it yet: the chip comes back and it becomes the goal
  if(D.sel !== i){ if(v <= 0) return false; D.sel = i; D.amt = 0; } if(v > 0 && Math.min(D.amt + v, c[3]) > ngBank()){ toast('Not enough chips for that.'); return false; } D.amt = Math.max(0, Math.min(c[3], D.amt + v)); if(!D.amt) D.sel = -1; setTimeout(ngR, 0); return true; }
function peFill(i){ var D = NG.pe, c = PE_PETS[i]; if(ngBank() < c[3]){ fnSave('pets', i); return; } D.sel = i; D.amt = c[3]; sound('chip'); ngR(); }
function pe3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('pets', true)) return false; NG.pe.amt = 0; NG.pe.sel = -1;
  if(!C.cpChips('pets', {onBet: function(k, v){ return pePut(['cat','dog','peng','dragon'].indexOf(k), v); }, onAct: function(k){ if(k==='buy') peBuy(); else peWalk(+k.slice(1)); }, sound: sound})){ C.cpFocus('pets', false); return false; }
  NG3.d3 = 'pets'; return true;
}
function peReady(){ var D = NG.pe, c = PE_PETS[D.sel]; return !!c && D.amt >= c[3]; }
function peGot(r){ if(CP.me){ CP.me.pets = r.pets; CP.me.pet = r.pet; } peShow(); }
function peBuy(){ var D = NG.pe, i = D.sel, C = window.FELT_CASINO; if(NG.busy || !peReady()) return; NG.busy = true; ngR();
  cCall('comp.pet', {buy: i + 1}).then(function(r){ NG.busy = false; D.amt = 0; D.sel = -1; peGot(r); ngSetBank(r.bank); if(C && C.petBuy6) C.petBuy6(i); sound('win'); toast(PE_PETS[i][1]+' is yours and will follow you everywhere.'); ngR(); }).catch(ngFail); }
function peWalk(k){ if(!CP.me) return; cCall('comp.pet', {walk: k}).then(function(r){ peGot(r); if(CP.modal==='ng' && NG.game==='pets') ngR(); }).catch(function(e){ toast(e && e.message || 'Try again in a moment.'); }); }
function pe3Sync(){ var C = window.FELT_CASINO, D = NG.pe, b = {}, on = (CP.me && CP.me.pet)||0; if(NG3.d3!=='pets' || C.chips.busy) return; if(D.sel >= 0) b[PE_PETS[D.sel][0]] = D.amt; C.chips.bets(b); C.chips.stacks(ngBank() - D.amt);
  var mine = [0,1,2,3].filter(function(k){ return peOwn(k) && on !== k+1; }).slice(0, 2).map(function(k){ return {key:'w'+(k+1), label:'WALK', sub:PE_PETS[k][1]}; }); if(on) mine.push({key:'w0', label:'STAY', sub:PE_PETS[on-1][1]}); C.chips.acts(NG.busy ? [] : peReady() ? [{key:'buy', label:'ADOPT', sub:PE_PETS[D.sel][1], gold:true}] : mine); }
function peHTML(){ var D = NG.pe, c = PE_PETS[D.sel], on = (CP.me && CP.me.pet)||0, h = '<p class="ngline">'+(c ? (peReady() ? c[1]+' is paid for. Press <b>ADOPT</b>.' : c[1]+': <b>'+fmt(D.amt)+'</b> of '+fmt(c[3])+' chips down.') : 'Drop chips on a plate until the price is covered. Can\u2019t afford it yet? One chip makes it your goal.')+'</p>';
  if(!cpSlim()){ h += '<div class="cbtns">'; PE_PETS.forEach(function(q, k){ h += peOwn(k) ? '<button class="btn'+(on===k+1?' gold':'')+'" data-ng="pewalk" data-k="'+(on===k+1 ? 0 : k+1)+'">'+(on===k+1 ? q[1]+', stay here' : 'Walk '+q[1])+'</button>' : '<button class="btn" data-ng="pefill" data-k="'+k+'">'+q[1]+' \u00b7 '+fmt(q[3])+'</button>'; }); h += '</div>'; if(peReady()) h += '<div class="cbtns"><button class="btn gold" data-ng="pebuy"'+(NG.busy?' disabled':'')+'>Adopt '+c[1]+'</button></div>'; }
  return h+'<p class="fine">A cat, a puppy, a penguin and a tiny dragon. A pet is yours for good and everyone on the floor sees it. Pets never change the odds.</p>'; }
if(window.FELT_NET) window.FELT_NET.on('felt.pet', function(d){ if(!d || !d.name) return; var me = CP.me && CP.me.player && CP.me.player.name, q = PE_PETS[(d.pet||1)-1]; if(q && d.name!==me) toast(d.name+' just adopted '+q[1]+' the '+q[2]+'.'); });
setInterval(function(){ if(CP.me && window.FELT_CASINO && FELT_CASINO.setPet6 && czIsOn()) peShow(); }, 1500);
// The Sky Studio (src/studio6.js): pay for a show and your character is on every big screen
var SU_SHOWS = [['hello','Hello',50000,20],['gold','Gold',250000,40],['night','Big Night',1000000,60]];
NG.su = { sel: -1, amt: 0, next: 0, until: 0, who: '' };
window.NG_STU = function(){ var D = NG.su; return {sel: D.sel, amt: D.amt}; };
function suTake(r, wait){ var D = NG.su, C = window.FELT_CASINO, q = r.show; D.next = Date.now() + (r.wait||0); D.until = q ? Date.now() + q.left : 0; D.who = q ? q.name : ''; if(q && C && C.studio6 && !(C.stu6 && C.stu6.live)) C.studio6(q); if(NG3.d3==='studio') ngR(); }
function suLoad(){ return cCall('comp.screen', {}).then(suTake).catch(function(){}); }
function suPut(i, v){ var D = NG.su, c = SU_SHOWS[i]; if(D.sel !== i){ if(v <= 0) return false; D.sel = i; D.amt = 0; } if(v > 0 && Math.min(D.amt + v, c[2]) > ngBank()){ toast('Not enough chips for that.'); return false; } D.amt = Math.max(0, Math.min(c[2], D.amt + v)); if(!D.amt) D.sel = -1; setTimeout(ngR, 0); return true; }
function suFill(i){ var D = NG.su, c = SU_SHOWS[i]; if(ngBank() < c[2]){ toast('The '+c[1]+' show is '+fmt(c[2])+' chips.'); return; } D.sel = i; D.amt = c[2]; sound('chip'); ngR(); }
function su3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('studio', true)) return false; NG.su.amt = 0; NG.su.sel = -1;
  if(!C.cpChips('studio', {onBet: function(k, v){ return suPut(k==='hello' ? 0 : k==='gold' ? 1 : 2, v); }, onAct: suGo, sound: sound})){ C.cpFocus('studio', false); return false; }
  NG3.d3 = 'studio'; suLoad(); suTick(); return true;
}
function suTick(){ clearTimeout(NG.su.t); if(NG3.d3!=='studio') return; if(NG.su.next > Date.now() - 1500) ngR(); NG.su.t = setTimeout(suTick, 1000); }   // counts down to the next free slot
function suReady(){ var D = NG.su, c = SU_SHOWS[D.sel]; return !!c && D.amt >= c[2] && Date.now() >= D.next; }
function suGo(){ var D = NG.su, i = D.sel; if(NG.busy || !suReady()) return; NG.busy = true; ngR();
  cCall('comp.screen', {k: i + 1}).then(function(r){ NG.busy = false; D.amt = 0; D.sel = -1; ngSetBank(r.bank); suTake(r); sound('win'); toast('You are live on every big screen in the casino.'); ngR(); }).catch(function(e){ ngFail(e); suLoad(); }); }
function su3Sync(){ var C = window.FELT_CASINO, D = NG.su, b = {}; if(NG3.d3!=='studio' || C.chips.busy) return; if(D.sel >= 0) b[SU_SHOWS[D.sel][0]] = D.amt; C.chips.bets(b); C.chips.stacks(ngBank() - D.amt); C.chips.acts(suReady() && !NG.busy ? [{key:'go', label:'GO LIVE', sub:SU_SHOWS[D.sel][3]+' seconds', gold:true}] : []); }
function suHTML(){ var D = NG.su, i = D.sel, c = SU_SHOWS[i], now = Date.now(), h = '<p class="ngline">'+(D.until > now ? '<b>'+esc(D.who)+'</b> is live right now.' : D.next > now ? 'The studio is resetting. Ready in <b>'+Math.ceil((D.next - now)/1000)+'</b> seconds.' : c ? (suReady() ? 'The '+c[1]+' show is paid for. Press <b>GO LIVE</b>.' : c[1]+': <b>'+fmt(D.amt)+'</b> of '+fmt(c[2])+' chips down.') : 'Drop chips on a plate until the show is paid for.')+'</p>';
  if(!cpSlim()){ h += '<div class="cbtns">'; SU_SHOWS.forEach(function(q, k){ h += '<button class="btn'+(i===k?' gold':'')+'" data-ng="sufill" data-k="'+k+'">'+q[1]+' \u00b7 '+q[3]+'s \u00b7 '+fmt(q[2])+'</button>'; }); h += '</div>'; if(suReady()) h += '<div class="cbtns"><button class="btn gold" data-ng="sugo"'+(NG.busy?' disabled':'')+'>Go live</button></div>'; }
  return h+'<p class="fine">Your character and your name play on every big screen in the casino, and everyone sees it. One show at a time, with a short break after each one. The chips are spent for good.</p>'; }
(function first(n){ setTimeout(function(){ var C = window.FELT_CASINO; if(C && C.studio6 && typeof CP!=='undefined' && CP.me) return suLoad(); if(n < 300) first(n+1); }, 2500); })(0);   // walking in while a show is on
if(window.FELT_NET) window.FELT_NET.on('felt.screen', function(d){ if(!d || !d.name) return; var C = window.FELT_CASINO, me = CP.me && CP.me.player && CP.me.player.name; if(C && C.studio6) C.studio6(d); if(d.name!==me) toast(d.name+' just took over the big screens.'); if(NG3.d3==='studio') suLoad(); });
// The Showroom (src/cars6.js): buy a car with chips on its plate, then drive it on the floor. X gets you in and out.
var CR_CARS = [['comet','Comet',750000],['midnight','Midnight',7500000],['aurora','Aurora',75000000]];
NG.show = { sel: -1, amt: 0, test: 0, last: 0, t: null };
function crOwn(k){ return ((CP.me && CP.me.cars)||[]).indexOf(k + 1) >= 0; }
function crOn(){ return NG.show.test || (CP.me && CP.me.car) || 0; }
window.NG_CARS = function(){ var D = NG.show; return {sel: D.sel, amt: D.amt, own: [0,1,2].map(crOwn)}; };
function crShow(){ var C = window.FELT_CASINO; if(C && C.setCar6 && C.car6.my !== crOn()) C.setCar6(crOn()); }
function crPut(i, v){ var D = NG.show, c = CR_CARS[i]; if(crOwn(i)){ if(v > 0) toast('The '+c[1]+' is already yours.'); return false; }
  if(v > 0 && fnSave('cars', i)) return false;   // can't afford it yet: the chip comes back and it becomes the goal
  if(D.sel !== i){ if(v <= 0) return false; D.sel = i; D.amt = 0; } if(v > 0 && Math.min(D.amt + v, c[2]) > ngBank()){ toast('Not enough chips for that.'); return false; } D.amt = Math.max(0, Math.min(c[2], D.amt + v)); if(!D.amt) D.sel = -1; setTimeout(ngR, 0); return true; }
function crFill(i){ var D = NG.show, c = CR_CARS[i]; if(ngBank() < c[2]){ fnSave('cars', i); return; } D.sel = i; D.amt = c[2]; sound('chip'); ngR(); }
function cr3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('cars', true)) return false; NG.show.amt = 0; NG.show.sel = -1;
  if(!C.cpChips('cars', {onBet: function(k, v){ return crPut(k==='comet' ? 0 : k==='midnight' ? 1 : 2, v); }, onAct: function(k){ if(k==='buy') crBuy(); else crTest(+k.slice(1)); }, sound: sound})){ C.cpFocus('cars', false); return false; }
  NG3.d3 = 'cars'; return true;
}
function crReady(){ var D = NG.show, c = CR_CARS[D.sel]; return !!c && D.amt >= c[2]; }
function crGot(r){ if(CP.me){ if(r.cars) CP.me.cars = r.cars; if(r.car != null) CP.me.car = r.car; } crShow(); }
function crBuy(){ var D = NG.show, i = D.sel, C = window.FELT_CASINO; if(NG.busy || !crReady()) return; NG.busy = true; ngR();
  cCall('comp.car', {buy: i + 1}).then(function(r){ NG.busy = false; D.amt = 0; D.sel = -1; crEnd(); crGot(r); ngSetBank(r.bank); if(C && C.carBuy6) C.carBuy6(i); sound('win'); toast('The '+CR_CARS[i][1]+' is yours. Step away and drive it. X gets you in and out.'); ngR(); }).catch(ngFail); }
function crDrive(k){ if(!CP.me) return; crEnd(); cCall('comp.car', {drive: k}).then(function(r){ crGot(r); if(k) NG.show.last = k; if(CP.modal==='ng' && NG.game==='cars') ngR(); }).catch(function(e){ toast(e && e.message || 'Try again in a moment.'); }); }
function crEnd(){ var D = NG.show; clearTimeout(D.t); D.test = 0; }
function crTest(i){ cCall('comp.car', {test: i + 1}).then(function(r){ var D = NG.show; clearTimeout(D.t); D.test = i + 1; crShow(); D.t = setTimeout(function(){ if(!D.test) return; D.test = 0; crShow(); toast('Test drive over. The '+CR_CARS[i][1]+' is waiting at the Showroom.'); }, r.ms); if(CP.modal==='ng'){ CP.modal = null; cRenderModal(); } toast('One minute in the '+CR_CARS[i][1]+(matchMedia('(pointer: coarse)').matches ? '. Drive with the stick.' : '. Drive with W A S D. X gets you out.')); }).catch(function(e){ toast(e && e.message || 'Try again in a moment.'); }); }
document.addEventListener('keydown', function(e){ if((e.key!=='x' && e.key!=='X') || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !CP.me || CP.modal || !czIsOn() || CZ.sheet || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return; var own = CP.me.cars||[];
  if(crOn()){ NG.show.last = CP.me.car || NG.show.last; crDrive(0); } else if(own.length) crDrive(own.indexOf(NG.show.last) >= 0 ? NG.show.last : own[own.length-1]); });
function cr3Sync(){ var C = window.FELT_CASINO, D = NG.show, b = {}; if(NG3.d3!=='cars' || C.chips.busy) return; if(D.sel >= 0) b[CR_CARS[D.sel][0]] = D.amt; C.chips.bets(b); C.chips.stacks(ngBank() - D.amt); C.chips.acts(NG.busy ? [] : crReady() ? [{key:'buy', label:'BUY', sub:CR_CARS[D.sel][1], gold:true}] : [0,1,2].map(function(k){ return {key:'t'+k, label:'TEST DRIVE', sub:CR_CARS[k][1]+', free'}; })); }
function crsHTML(){ var D = NG.show, i = D.sel, c = CR_CARS[i], on = crOn(), h = '<p class="ngline">'+(c ? (crReady() ? 'The '+c[1]+' is paid for. Press <b>BUY</b>.' : c[1]+': <b>'+fmt(D.amt)+'</b> of '+fmt(c[2])+' chips down.') : 'Drop chips on a plate until the price is covered, or take a <b>free test drive</b>. Can\u2019t afford it yet? One chip makes it your goal.')+'</p>';
  if(!cpSlim()){ h += '<div class="cbtns">'; CR_CARS.forEach(function(q, k){ h += crOwn(k) ? '<button class="btn'+(on===k+1?' gold':'')+'" data-ng="crdrive" data-k="'+(on===k+1 ? 0 : k+1)+'">'+(on===k+1 ? 'Park the ' : 'Drive the ')+q[1]+'</button>' : '<button class="btn" data-ng="crfill" data-k="'+k+'">'+q[1]+' \u00b7 '+fmt(q[2])+'</button><button class="btn" data-ng="crtest" data-k="'+k+'">Test drive</button>'; }); h += '</div>'; if(crReady()) h += '<div class="cbtns"><button class="btn gold" data-ng="crbuy"'+(NG.busy?' disabled':'')+'>Buy the '+c[1]+'</button></div>'; }
  return h+'<p class="fine">A car is yours for good, and it is faster than walking. Everyone on the floor sees you in it. Press X to get in and out. Cars never change the odds.</p>'; }
if(window.FELT_NET) window.FELT_NET.on('felt.car', function(d){ if(!d || !d.name) return; var me = CP.me && CP.me.player && CP.me.player.name; if(d.name!==me) toast(d.name+' just drove a new '+CR_CARS[(d.car||1)-1][1]+' out of the Showroom!'); });
setInterval(function(){ if(CP.me && window.FELT_CASINO && FELT_CASINO.setCar6 && czIsOn()) crShow(); }, 1500);   // your own car is there when you walk in
// Hoops and Mole Mania (src/arcade6.js): free skill games; the machine keeps the time and the score, this saves your best
var AR = { on: false, score: 0, best: {}, msg: '' };
window.__ar = AR;   // read-only test hook
function arBest(g){ var s = (CP.me && CP.me.stats)||{}; return Math.max(AR.best[g]||0, (g==='roller' ? s.rollBest : g==='shoot' ? s.shootBest : g==='liar' ? s.liarBest : g==='hoops' ? s.hoopBest : g==='pool' ? s.poolBest : g==='air' ? s.airBest : g==='light' ? s.lightBest : s.moleBest)||0); }
function arStart(){ var C = window.FELT_CASINO, g = NG.game; if(AR.on || !C || !C.arc6) return; AR.score = 0; AR.msg = '';
  if(!C.arc6(g, function(ev, n, pts){ AR.score = n; if(ev==='end'){ AR.on = false; if(g==='pool' || g==='liar') AR.pre = pts; AR.msg = (g==='pool' || g==='liar' ? '<b>'+pts+'</b> ' : g==='roller' ? '<b>That is nine.</b> ' : '<b>Time.</b> ')+n+' points'; arSave(g, n); } else { AR.msg = ev==='say' ? pts : g==='roller' ? (pts >= 100 ? 'One hundred!' : pts===50 ? 'Fifty! Great roll.' : '+'+pts) : pts < 0 ? (g==='air' ? 'The robot scored.' : 'Oops, that was the bunny.') : g==='air' ? 'Goal!' : g==='shoot' ? (pts >= 15 ? 'Wow! +'+pts : '+'+pts) : g==='light' ? (pts===5 ? 'Dead on! +5' : pts ? 'Close. +'+pts : 'Missed it.') : '+'+pts; var m = document.getElementById('arMsg'), s = document.getElementById('arNow'); if(m) m.textContent = AR.msg; if(s) s.textContent = n; return; } if(CP.modal==='ng' && NG.game===g) ngR(); }, sound)) return; AR.on = true; ngR(); }
document.addEventListener('keydown', function(e){ if(e.key===' ' && AR.on && NG.game==='light' && CP.modal==='ng'){ e.preventDefault(); e.stopPropagation(); if(!e.repeat) FELT_CASINO.arcs6.lightHit(); } }, true);   // Stop the Light: Space is the button too
// the score to beat today (FELT_GAMES.DAYTOP): on the machine's own board, and one line in its panel
window.topShow = function(){ var C = window.FELT_CASINO; if(C && C.setTops) C.setTops(rdTops()||{}); };
function topLine(g){ var B = typeof rdOn==='function' && rdOn() && rdBoss(); if(B && B.game===g && B.need) return '<p class="ngline">Beat <b>'+esc(B.name)+'</b>: '+B.need+' \u00b7 <b class="cgold">+'+fmt(B.pay)+'</b></p>';   // up against a boss: that is the score that counts
  var t = CP.me && CP.me.tops && CP.me.tops[g]; if(!t) return ''; return t[2] ? '<p class="ngline">Today\u2019s best is <b>you</b>: '+t[1]+'</p>' : '<p class="ngline">Beat <b>'+esc(t[0])+'</b>: '+t[1]+(window.FELT_GAMES && !t[3] ? ' \u00b7 <b class="cgold">+'+fmt(FELT_GAMES.DAYTOP.pay)+'</b>' : '')+'</p>'; }
function topBeat(g, r){ if(!r || !r.beat) return; sound('win'); if(typeof confetti==='function') confetti(); toast('You beat '+(r.beat.who||'your own best')+'! Today\u2019s best is yours'+(r.beat.pay ? ' \u00b7 +'+fmt(r.beat.pay)+' chips' : '')); }
if(window.FELT_NET) FELT_NET.on('comp.tops', function(d){ var T = CP.me && CP.me.tops; if(!d || !T || !T[d.game]) return; T[d.game] = [d.name, d.score, CP.me.player && CP.me.player.name===d.name ? 1 : 0, T[d.game][3]]; topShow(); });
function arSave(g, n){ if(!CP.me) return; cCall('comp.darts', {game: g, score: n}).then(function(r){ AR.best[g] = r.best; topBeat(g, r); AR.msg = ((g==='pool' || g==='liar') && AR.pre ? AR.pre+' ' : '')+'<b>'+n+' points.</b> '+(r.newBest ? 'New best! ' : '')+'+'+r.xp+' XP'; if(typeof cGotMe==='function') cGotMe(r); if(CP.modal==='ng' && NG.game===g) ngR(); }).catch(function(){}); }
function arHTML(g){ var h = '<p class="ngline" id="arMsg">'+(AR.msg || (g==='roller' ? 'Press the ball, flick it up the lane and let go.' : g==='liar' ? 'How many dice show that number, on the whole table? Bid, or call the liar.' : g==='shoot' ? 'Point and click. Hit targets in a row for a bigger combo.' : g==='hoops' ? 'Press a ball, flick it up at the hoop and let go.' : g==='pool' ? 'Point to aim, pull back, let go.' : g==='air' ? 'Move your red mallet and knock the puck past the robot.' : g==='light' ? 'Hit the red button when the light is at the gold gate.' : 'Bop the moles before they duck.'))+'</p><p class="ngline">Score <b id="arNow">'+AR.score+'</b> \u00b7 Best <b>'+arBest(g)+'</b></p>'+topLine(g);
  h += '<div class="cbtns"><button class="btn gold" data-ng="arstart"'+(AR.on?' disabled':'')+'>'+(AR.on ? 'Playing' : 'Start')+'</button></div>';
  return h+'<p class="fine">'+(g==='liar' ? 'Three players, three dice each. A bid is for the whole table: \u201cthree 4s\u201d means at least three dice show a 4, hidden ones too. Each bid must be higher: more dice, or as many of a bigger number. Call LIAR and every cup comes up. If the dice are there you lose a die, if not the bidder does. Each die they lose is 10 points, a win is 100 and 20 more for every die you have left.' : g==='shoot' ? 'Ducks are 1 point, bullseyes are 2, or 3 in the red middle, and gold stars are 5. Every four hits in a row raise your combo, up to x5. A miss puts it back to x1. Three waves, each faster than the last.' : g==='roller' ? 'The farther you pull, the harder it rolls, and the lights on the rail show how hard. Pull sideways to aim, or bank it off the side. The rings are 20, 30 and 40, the top cup is 50, the corner cups are 100, and anything that misses is 10.' : g==='pool' ? 'Eight-ball: sink all your solids or stripes, then the 8. The line shows where the balls go. Pull back farther to hit harder, and tap the big white ball to hit high or low. Each ball is 10 points, a win is 100 and 10 more for every ball the robot has left. It gets sharper each time you win.' : g==='air' ? 'The mallet follows your mouse or your finger. A goal is 3 points, and you lose 1 when the robot scores. It gets sharper every time you score.' : g==='light' ? 'Click anywhere, tap, or press Space to stop the light. Dead on is 5 points, one bulb off is 2, two off is 1. Every light is faster than the last.' : g==='hoops' ? 'The farther you pull, the harder it flies, and the dots show the arc. Baskets are 2 points, 3 in the last ten seconds, and one more once you hit three in a row. The hoop starts moving halfway.' : 'Moles are 1 point, gold moles are 3, and the bunny costs you 2. They get faster.')+' Free to play. Your best score earns Pass XP.</p>'; }
// The Hall of Gold (src/statue6.js): pay a plinth's price and your statue rises on it
var ST_KEY = ['left','mid','right'], ST_NAME = ['left plinth','center plinth','right plinth'];
NG.st = { sel: -1, amt: 0, spots: [] };
window.NG_STAT = function(){ var D = NG.st; return {sel: D.sel, amt: D.amt, spots: D.spots.map(function(q){ return {price: q.price, mine: q.mine}; })}; };
function stTake(spots){ NG.st.spots = spots; var C = window.FELT_CASINO; if(C && C.statues6) C.statues6(spots.map(function(q){ return q.who; })); }
function stLoad(){ return cCall('comp.statue', {}).then(function(r){ stTake(r.spots); if(NG3.d3==='statue') ngR(); }).catch(function(){}); }
function stPut(i, v){ var D = NG.st, q = D.spots[i]; if(!q) return false; if(q.mine){ if(v > 0) toast('That statue is already you.'); return false; }
  if(D.sel !== i){ if(v <= 0) return false; D.sel = i; D.amt = 0; } if(v > 0 && Math.min(D.amt + v, q.price) > ngBank()){ toast('Not enough chips for that.'); return false; } D.amt = Math.max(0, Math.min(q.price, D.amt + v)); if(!D.amt) D.sel = -1; setTimeout(ngR, 0); return true; }
function stFill(i){ var D = NG.st, q = D.spots[i]; if(!q || q.mine) return; if(ngBank() < q.price){ toast('The '+ST_NAME[i]+' is '+fmt(q.price)+' chips.'); return; } D.sel = i; D.amt = q.price; sound('chip'); ngR(); }
function st3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('statue', true)) return false; NG.st.amt = 0; NG.st.sel = -1;
  if(!C.cpChips('statue', {onBet: function(k, v){ return stPut(ST_KEY.indexOf(k), v); }, onAct: stBuy, sound: sound})){ C.cpFocus('statue', false); return false; }
  NG3.d3 = 'statue'; stLoad(); return true;
}
function stReady(){ var D = NG.st, q = D.spots[D.sel]; return !!q && D.amt >= q.price; }
function stBuy(){ var D = NG.st, i = D.sel; if(NG.busy || !stReady()) return; NG.busy = true; ngR();
  cCall('comp.statue', {i: i, most: D.amt}).then(function(r){ NG.busy = false; D.amt = 0; D.sel = -1; D.spots = r.spots; ngSetBank(r.bank); sound('win'); toast('Your statue is up. Everyone who walks in will see it.'); ngR(); }).catch(function(e){ D.amt = 0; D.sel = -1; ngFail(e); stLoad(); }); }
function st3Sync(){ var C = window.FELT_CASINO, D = NG.st, b = {}; if(NG3.d3!=='statue' || C.chips.busy) return; if(D.sel >= 0) b[ST_KEY[D.sel]] = D.amt; C.chips.bets(b); C.chips.stacks(ngBank() - D.amt); C.chips.acts(stReady() && !NG.busy ? [{key:'raise', label:'RAISE IT', sub:ST_NAME[D.sel], gold:true}] : []); }
function stHTML(){ var D = NG.st, i = D.sel, q = D.spots[i], h = '<p class="ngline">'+(q ? (stReady() ? 'The '+ST_NAME[i]+' is paid for. Press <b>RAISE IT</b>.' : 'The '+ST_NAME[i]+': <b>'+fmt(D.amt)+'</b> of '+fmt(q.price)+' chips down.') : 'Drop chips on a plate until the plinth\u2019s price is covered.')+'</p>';
  if(!cpSlim()){ h += '<div class="cbtns">'; D.spots.forEach(function(p, k){ if(!p.mine) h += '<button class="btn'+(i===k?' gold':'')+'" data-ng="stfill" data-k="'+k+'">'+['Left','Center','Right'][k]+' \u00b7 '+fmt(p.price)+'</button>'; }); h += '</div>'; if(stReady()) h += '<div class="cbtns"><button class="btn gold" data-ng="stbuy"'+(NG.busy?' disabled':'')+'>Raise my statue</button></div>'; }
  return h+'<p class="fine">Your statue is your character as you look right now, in gold, with your name on it. It stays until someone pays more for that plinth, and you do not get chips back when that happens. A taken plinth costs a quarter more than its owner paid, and the price slides back down over a week.</p>'; }
(function first(n){ setTimeout(function(){ var C = window.FELT_CASINO; if(C && C.statues6 && typeof CP!=='undefined' && CP.me) return stLoad(); if(n < 300) first(n+1); }, 2000); })(0);   // the statues already standing
if(window.FELT_NET) window.FELT_NET.on('felt.statue', function(d){ if(!d || !d.spots) return; var C = window.FELT_CASINO; if(C && C.statues6) C.statues6(d.spots, true); var me = CP.me && CP.me.player && CP.me.player.name; if(d.name!==me) toast(d.over && d.over===me ? d.name+' took your plinth in the Hall of Gold.' : d.name+' just raised a gold statue in the Hall of Gold.'); if(NG3.d3==='statue') stLoad(); });
// The Sign Shop (src/sign6.js): pay a table's price and your name hangs on it
NG.si = { sel: 1, amt: 0, list: [] };
function siQ(){ var D = NG.si; return D.list.find(function(q){ return q.n === D.sel; }); }
window.NG_SIGN = function(){ var D = NG.si, q = siQ() || {}; return {sel: D.sel, amt: D.amt, price: q.price || 0, mine: !!q.mine}; };
window.siPick = function(n){ var D = NG.si, C = window.FELT_CASINO; if(NG.busy) return; if(D.sel !== n){ D.sel = n; D.amt = 0; } if(C && C.signPick) C.signPick(n); sound('chip'); ngR(); };
function siStep(d){ var L = NG.si.list, i = L.findIndex(function(q){ return q.n === NG.si.sel; }); if(L.length) window.siPick(L[(i + d + L.length) % L.length].n); }
function siTake(list){ NG.si.list = list; var C = window.FELT_CASINO; if(C && C.signs6) C.signs6(list); }
function siLoad(){ return cCall('comp.sign', {}).then(function(r){ siTake(r.tables); if(NG3.d3==='sign') ngR(); }).catch(function(){}); }
function siPut(v){ var D = NG.si, q = siQ(); if(!q || NG.busy) return false; if(q.mine){ if(v > 0) toast('That table already has your name on it.'); return false; }
  if(v > 0 && Math.min(D.amt + v, q.price) > ngBank()){ toast('Not enough chips for that.'); return false; } if(v <= 0 && !D.amt) return false; D.amt = Math.max(0, Math.min(q.price, D.amt + v)); setTimeout(ngR, 0); return true; }
function siFill(){ var q = siQ(); if(!q || q.mine || NG.busy) return; if(ngBank() < q.price){ toast('Table '+q.n+' is '+fmt(q.price)+' chips.'); return; } NG.si.amt = q.price; sound('chip'); ngR(); }
function si3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('sign', true)) return false; NG.si.amt = 0;
  if(!C.cpChips('sign', {onBet: function(k, v){ return siPut(v); }, onAct: siBuy, sound: sound})){ C.cpFocus('sign', false); return false; }
  NG3.d3 = 'sign'; siLoad(); return true;
}
function siReady(){ var q = siQ(); return !!q && !q.mine && NG.si.amt >= q.price; }
function siBuy(){ var D = NG.si, C = window.FELT_CASINO, n = D.sel; if(NG.busy || !siReady()) return; NG.busy = true; ngR();
  cCall('comp.sign', {n: n, most: D.amt}).then(function(r){ D.amt = 0; ngSetBank(r.bank); sound('chip'); var done = function(){ NG.busy = false; siTake(r.tables); sound('win'); toast('Your name is on table '+n+'. Everyone who walks by will see it.'); if(NG3.d3==='sign'){ ngR(); setTimeout(function(){ if(NG3.d3==='sign' && C.signLook) C.signLook(n); }, 900); } };
    if(C && C.signCut) C.signCut(CP.me && CP.me.player && CP.me.player.name || '', done); else done(); ngR(); }).catch(function(e){ D.amt = 0; ngFail(e); siLoad(); }); }
function si3Sync(){ var C = window.FELT_CASINO, D = NG.si; if(NG3.d3!=='sign' || C.chips.busy) return; C.chips.bets(D.amt ? {sign: D.amt} : {}); C.chips.stacks(ngBank() - D.amt); C.chips.acts(siReady() && !NG.busy ? [{key:'cut', label:'ENGRAVE IT', sub:'table '+D.sel, gold:true}] : []); }
function siHTML(){ var D = NG.si, q = siQ(), h = '<p class="ngline">'+(!q ? 'Opening the shop\u2026' : q.mine ? 'Table '+q.n+' has <b>your name</b> on it. Tap another plate to name one more.' : siReady() ? 'Table '+q.n+' is paid for. Press <b>ENGRAVE IT</b>.' : (q.name ? 'Table '+q.n+' is '+esc(q.name)+'\u2019s. Take it over for ' : 'Table '+q.n+' is open for ')+'<b>'+fmt(q.price)+'</b>. '+(D.amt ? fmt(D.amt)+' down.' : 'Drop chips on the counter.'))+'</p>';
  if(!cpSlim()){ h += '<div class="cbtns"><button class="btn" data-ng="sistep" data-k="-1">\u2039 Table</button>'+'<button class="btn" data-ng="sistep" data-k="1">Table \u203a</button></div>'; if(q && !q.mine && !siReady()) h += '<div class="cbtns"><button class="btn" data-ng="sifill">Put down '+fmt(q.price)+'</button></div>'; if(siReady()) h += '<div class="cbtns"><button class="btn gold" data-ng="sibuy"'+(NG.busy?' disabled':'')+'>Engrave my name</button></div>'; }
  return h+'<p class="fine">Tap any plate on the wall to pick a table. Your plate hangs over that table\u2019s number for everyone to see. It stays until someone pays more for it, and you do not get chips back when that happens. A named table costs a quarter more than its owner paid, and the price slides back down over a week.</p>'; }
(function first(n){ setTimeout(function(){ var C = window.FELT_CASINO; if(C && C.signs6 && typeof CP!=='undefined' && CP.me) return siLoad(); if(n < 300) first(n+1); }, 2300); })(0);   // the names already on tables
if(window.FELT_NET) window.FELT_NET.on('felt.sign', function(d){ if(!d || !d.n) return; var me = CP.me && CP.me.player && CP.me.player.name; if(d.name===me) return; siTake(NG.si.list.map(function(q){ return q.n===d.n ? {n: q.n, price: d.price, mine: false, name: d.name} : q; })); if(d.over && d.over===me) toast(d.name+' put their name on your table '+d.n+'.'); if(NG3.d3==='sign' && !NG.busy) ngR(); });
/* ---------------- The Big Spin (src/show6.js) ----------------
   The server decides every spin; this plays them back one at a time on the wheel, then hands the turn to you. */
NG.bigspin = { run: null, rows: null, bet: 0, turn: -1, end: null, won: 0, playing: false, win: null, off: null, hold: null };
window.NG_SHOW = function(){ var H = NG.bigspin; return {live: !!H.run || H.playing, msg: shMsg()}; };
function shMine(){ var H = NG.bigspin; return H.rows && H.run ? H.rows[H.run.me].v : []; }
function shTurn(){ var H = NG.bigspin; return !!(H.run && !H.playing && H.turn===H.run.me); }
function shMsg(){ var H = NG.bigspin, v = shMine(), t = GM.showTotal(v); if(H.end && !H.playing) return H.end.won ? 'YOU WIN THE ROUND' : H.end.hundred ? '100 ON THE NOSE' : (H.rows[H.end.win].n + ' takes it').toUpperCase(); if(!H.rows) return 'CLOSEST TO 100 WITHOUT GOING OVER'; if(shTurn()) return v.length ? 'YOU HAVE ' + t + '. SPIN AGAIN OR STAY?' : 'YOUR TURN AT THE WHEEL'; return H.turn >= 0 ? (H.run && H.turn===H.run.me ? 'ROUND SHE GOES' : (H.rows[H.turn].n + ' is spinning').toUpperCase()) : 'HERE WE GO'; }
function shPaint(){ var H = NG.bigspin, C = window.FELT_CASINO; if(C && C.swSet6) C.swSet6(H.rows ? {rows: H.rows.map(function(r, i){ return {n: r.n, v: r.v.slice(), me: i===H.me}; }), turn: H.turn, win: H.win, off: H.off} : null); if(NG3.d3==='show') ngR(); }
// play a list of spins [row, value, isSpinOff]; walking off the table skips straight to the end
function shPlay(list, then){ var H = NG.bigspin, C = window.FELT_CASINO; H.playing = true; var next = function(){ var q = list.shift(); if(!q){ H.playing = false; then(); shPaint(); return; } H.turn = q[0]; if(q[2] && !H.off) H.off = {}; shPaint();
    var land = function(){ if(q[2]) H.off[q[0]] = q[1]; else H.rows[q[0]].v.push(q[1]); var t = GM.showTotal(H.rows[q[0]].v); if(NG3.d3==='show') sound(!q[2] && q[1] && t===0 ? 'lose' : t===100 ? 'win' : 'chip'); shPaint(); setTimeout(next, NG3.d3==='show' ? 650 : 0); };
    if(NG3.d3!=='show' || !C || !C.swSpin6){ land(); return; } var hit = false, one = function(){ if(!hit){ hit = true; land(); } }, ms = q[0]===H.me ? 4200 : 2300; C.swSpin6(q[1], ms, one, function(){ if(NG3.d3==='show') sound('tick'); }); setTimeout(one, ms + 2500); }; next(); }
function shList(rows, from, to){ var l = []; for(var i = from; i < to; i++) rows[i].v.forEach(function(v){ l.push([i, v]); }); return l; }
function shBegin(r, quick){ var H = NG.bigspin, R = r.run; H.run = R; H.me = R.me; H.bet = R.bet; H.end = null; H.win = null; H.off = null; H.turn = -1; if(r.bank!=null) ngSetBank(r.bank); if(quick){ H.rows = R.rows; H.turn = R.me; shPaint(); return; } H.rows = R.rows.map(function(q){ return {n: q.n, v: []}; }); shPlay(shList(R.rows, 0, R.me), function(){ H.turn = R.me; }); }
function shDo(k){ var H = NG.bigspin; if(NG.busy || H.playing) return;
  if(k==='start'){ if(H.run) return; if(!H.bet) return toast('Put chips on the bet first.'); if(H.bet > ngBank()) return toast('Not enough chips for that.'); NG.busy = true; cCall('g.show', {act:'start', bet: H.bet}).then(function(r){ NG.busy = false; shBegin(r, r.resumed); }).catch(function(e){ NG.busy = false; toast(e && e.message || 'Try again.'); ngR(); }); return; }
  if(!shTurn()) return; NG.busy = true; cCall('g.show', {act: k==='stay' ? 'stay' : 'spin'}).then(function(r){ NG.busy = false; var mine = r.run.rows[H.me].v, l = k==='spin' ? [[H.me, mine[mine.length-1]]] : []; H.run = r.run;
    if(!r.end){ shPlay(l, function(){ H.turn = H.me; }); return; } l = l.concat(shList(r.run.rows, H.me + 1, 3)); r.end.off.forEach(function(o, i){ o.forEach(function(q){ l.push([q[0], q[1], i + 1]); }); });
    shPlay(l, function(){ H.end = r.end; H.win = r.end.win; H.turn = -1; H.run = null; ngSetBank(r.bank); if(r.end.back){ H.won = r.end.back; if(r.end.back > H.bet) ngCelebrate(r.end.back - H.bet, r.end.won ? 'Winner' : '100', '+' + fmt(r.end.back - H.bet)); else sound('win'); } else if(NG3.d3==='show') sound('lose'); }); })
  .catch(function(e){ NG.busy = false; toast(e && e.message || 'Try again.'); ngR(); }); }
function shBet(cell, v){ var H = NG.bigspin; if(NG.busy || H.playing || H.run){ if(v > 0) toast('This round is already on.'); return false; } var b = Math.max(0, H.bet + v); if(v > 0 && b > ngBank()){ toast('Not enough chips for that.'); return false; } H.bet = b; if(H.end){ H.end = null; H.rows = null; H.win = null; H.off = null; H.turn = -1; shPaint(); } setTimeout(ngR, 0); return true; }
function sh3Open(){ var C = window.FELT_CASINO, H = NG.bigspin; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('show', true)) return false; if(!C.cpChips('show', {onBet: shBet, onAct: shDo, sound: sound})){ C.cpFocus('show', false); return false; }
  NG3.d3 = 'show'; if(!H.playing) cCall('g.show', {act:'peek'}).then(function(r){ if(r.run && !H.playing) shBegin(r, true); else if(!r.run && !H.playing && H.run){ H.run = null; H.rows = null; shPaint(); } ngR(); }).catch(function(){}); return true; }
function shActs(){ var H = NG.bigspin; if(H.playing || NG.busy) return []; if(shTurn()) return shMine().length ? [['spin','SPIN AGAIN','over 100 is out',1],['stay','STAY','on ' + GM.showTotal(shMine())]] : [['spin','SPIN','give it a pull',1]]; return !H.run && H.bet && H.bet <= ngBank() ? [['start', H.end ? 'PLAY AGAIN' : 'START', fmt(H.bet) + ' chips',1]] : []; }
function sh3Sync(){ var C = window.FELT_CASINO, H = NG.bigspin; if(NG3.d3!=='show' || C.chips.busy) return; var live = !!H.run || H.playing; C.chips.bets(H.bet ? {bet: H.bet} : {}); C.chips.stacks(ngBank() - (live ? 0 : H.bet)); C.chips.acts(shActs().map(function(a){ return {key: a[0], label: a[1], sub: a[2], gold: !!a[3]}; })); if(H.won){ var w = H.won; H.won = 0; C.chips.pay(w); } }
function shHTML(){ var H = NG.bigspin, h = '<p class="ngline">'+esc(shMsg().charAt(0) + shMsg().slice(1).toLowerCase())+(H.end && !H.playing ? H.end.back ? '. <b class="cgold">'+fmt(H.end.back)+' back</b>' : '' : '')+'</p>';
  if(!cpSlim()) h += '<div class="cbtns">'+shActs().map(function(a){ return '<button class="btn'+(a[3]?' gold':'')+'" data-ng="shdo" data-k="'+a[0]+'">'+a[1].charAt(0)+a[1].slice(1).toLowerCase()+' \u00b7 '+esc(a[2])+'</button>'; }).join('')+'</div>';
  return h+'<p class="fine">Take one spin or two and add them up. The closest to 100 wins 2.6 times the bet, going over is out, and ties go to a spin-off. Hit exactly 100 and you get 1 times your bet on top, win or lose. Going later in the round helps, and the order is drawn at random. Played well it returns about 95%.</p>'; }
/* ---------------- Darts Duel (src/duel6.js) ---------------- */
NG.duel = { run: null, who: 1, me: [], op: [], bet: 0, id: 0, end: null, won: 0, playing: false, hold: null };
window.NG_DUEL = function(){ var H = NG.duel; return {live: !!H.run || H.playing, msg: duMsg()}; };
function duTurn(){ var H = NG.duel; return !!(H.run && !H.playing && !NG.busy); }
function duMsg(){ var H = NG.duel, R = GM.DUEL.RIVALS[H.who], n = GM.DUEL.DARTS; if(H.end && !H.playing) return H.end.tie ? 'ALL SQUARE, YOUR BET COMES BACK' : H.end.won ? 'YOU BEAT ' + R.n.toUpperCase() : R.n.toUpperCase() + ' TAKES IT'; if(!H.run && !H.playing) return H.bet ? 'PICK YOUR RIVAL' : 'FIVE DARTS EACH, HIGHEST TOTAL WINS'; if(H.me.length > H.op.length) return R.n.toUpperCase() + ' IS THROWING'; return H.me.length===n-1 ? 'LAST DART, MAKE IT COUNT' : 'YOUR THROW, DART ' + Math.min(n, H.me.length + 1) + ' OF ' + n; }
function duPaint(){ var H = NG.duel, C = window.FELT_CASINO, live = !!(H.run || H.playing); if(C && C.duSet6) C.duSet6(live || H.end ? {id: H.id, who: H.who, me: H.me.slice(), op: H.op.slice(), turn: !!(H.run && !H.playing), busy: H.playing, live: live, over: !!(H.end && !H.playing), won: !!(H.end && H.end.won), tie: !!(H.end && H.end.tie), toss: duToss} : null); if(NG3.d3==='duel') ngR(); }
function duBegin(r){ var H = NG.duel, R = r.run; H.run = R; H.who = R.who; H.bet = R.bet; H.me = R.me.slice(); H.op = R.op.slice(); H.end = null; H.playing = false; H.id++; if(r.bank!=null) ngSetBank(r.bank); duPaint(); }
// your dart flies, then theirs; walking off skips to the result
function duToss(x, y){ var H = NG.duel, C = window.FELT_CASINO; if(!duTurn()) return false; H.playing = true; NG.busy = true;
  cCall('g.duel', {act:'throw', x: x, y: y}).then(function(r){ NG.busy = false; var fly = function(by, hit, then){ var hit1 = false, one = function(){ if(hit1) return; hit1 = true; (by==='me' ? H.me : H.op).push(hit); if(NG3.d3==='duel') sound(hit.s >= 40 ? 'win' : 'chip'); duPaint(); then(); }; if(NG3.d3!=='duel' || !C || !C.duThrow6){ one(); return; } C.duThrow6(by, hit, one); setTimeout(one, 2600); };
    fly('me', r.hit, function(){ setTimeout(function(){ fly(H.who, r.op, function(){ setTimeout(function(){ H.playing = false; if(!r.end){ H.run = r.run; duPaint(); return; }
      H.run = null; H.end = r.end; ngSetBank(r.bank); if(r.end.back) H.won = r.end.back; if(r.end.won) ngCelebrate(r.end.back - H.bet, 'You beat ' + GM.DUEL.RIVALS[H.who].n, '+' + fmt(r.end.back - H.bet)); else if(NG3.d3==='duel') sound(r.end.tie ? 'chip' : 'lose'); duPaint(); }, r.end && NG3.d3==='duel' ? 900 : 350); }); }, NG3.d3==='duel' ? 500 : 0); }); })
  .catch(function(e){ NG.busy = false; H.playing = false; toast(e && e.message || 'Try again.'); H.id++; duPaint(); }); return true; }
function duDo(k){ var H = NG.duel; if(NG.busy || H.playing || H.run) return; if(!H.bet) return toast('Put chips on the bet first.'); if(H.bet > ngBank()) return toast('Not enough chips for that.'); NG.busy = true; cCall('g.duel', {act:'start', bet: H.bet, who: +k.slice(1)}).then(function(r){ NG.busy = false; duBegin(r); }).catch(function(e){ NG.busy = false; toast(e && e.message || 'Try again.'); ngR(); }); }
function duBet(cell, v){ var H = NG.duel; if(NG.busy || H.playing || H.run){ if(v > 0) toast('This match is already on.'); return false; } var b = Math.max(0, H.bet + v); if(v > 0 && b > ngBank()){ toast('Not enough chips for that.'); return false; } H.bet = b; if(H.end){ H.end = null; duPaint(); } setTimeout(ngR, 0); return true; }
document.addEventListener('keydown', function(e){ if(e.key===' ' && !e.repeat && NG3.d3==='duel' && CP.modal==='ng' && duTurn()){ e.preventDefault(); e.stopPropagation(); window.FELT_CASINO.duToss6(); } }, true);
function du3Open(){ var C = window.FELT_CASINO, H = NG.duel; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('duel', true)) return false; if(!C.cpChips('duel', {onBet: duBet, onAct: duDo, sound: sound})){ C.cpFocus('duel', false); return false; }
  NG3.d3 = 'duel'; if(H.end){ H.end = null; duPaint(); } if(!H.playing) cCall('g.duel', {act:'peek'}).then(function(r){ if(r.run && !H.playing) duBegin(r); else if(!r.run && !H.playing && H.run){ H.run = null; duPaint(); } ngR(); }).catch(function(){}); return true; }
function duActs(){ var H = NG.duel; return H.run || H.playing || NG.busy || !H.bet || H.bet > ngBank() ? [] : GM.DUEL.RIVALS.map(function(r, i){ return ['r' + i, r.n.toUpperCase(), r.t + ' \u00b7 ' + r.pay + 'x', i===H.who]; }); }
function du3Sync(){ var C = window.FELT_CASINO, H = NG.duel; if(NG3.d3!=='duel' || C.chips.busy) return; var live = !!H.run || H.playing; C.chips.bets(H.bet ? {bet: H.bet} : {}); C.chips.stacks(ngBank() - (live ? 0 : H.bet)); C.chips.acts(duActs().map(function(a){ return {key: a[0], label: a[1], sub: a[2], gold: !!a[3]}; })); if(H.won){ var w = H.won; H.won = 0; C.chips.pay(w); } }
function duHTML(){ var H = NG.duel, m = duMsg(), h = '<p class="ngline">'+esc(m.charAt(0) + m.slice(1).toLowerCase())+(H.end && !H.playing && H.end.back ? '. <b class="cgold">'+fmt(H.end.back)+' back</b>' : '')+'</p>';
  if(!cpSlim()) h += '<div class="cbtns">'+duActs().map(function(a){ return '<button class="btn'+(a[3]?' gold':'')+'" data-ng="dudo" data-k="'+a[0]+'">'+a[1].charAt(0)+a[1].slice(1).toLowerCase()+' \u00b7 '+esc(a[2])+'</button>'; }).join('')+'</div>';
  return h+'<p class="fine">Move the mouse to aim, click to throw (on a phone, drag and let go). Five darts each, highest total wins. The thin inner ring counts three times, the outside ring twice, the bullseye is 50. Beating Pip pays 1.15 times the bet, Ozzy 1.4, Nova 2.6, and a tie gives it back. The better you aim, the closer you get to a 95% return.</p>'; }
/* ---------------- The Slot Tournament (src/tour6.js) ---------------- */
NG.tour = { st: null, bet: 0, end: 0, won: 0, reel: false, msg: '', hold: null };
window.NG_TOUR = function(){ return {live: trLive(), msg: trMsg()}; };
function trLive(){ var S = NG.tour.st; return !!S && S.phase!=='end'; }
function trMe(){ var S = NG.tour.st; return S && S.seats.filter(function(s){ return s.me; })[0]; }
function trMsg(){ var T = NG.tour, S = T.st, me = trMe(); if(!S || !me) return 'SIX PLAYERS, HIGHEST SCORE WINS'; if(S.phase==='join') return 'WAITING FOR PLAYERS'; if(S.phase==='end') return ['','YOU WON THE TOURNAMENT','YOU CAME SECOND','YOU CAME THIRD'][me.place] || 'YOU CAME ' + me.place + 'TH'; return me.k >= GM.TOUR.SPINS ? 'ALL DONE. WAITING FOR THE REST' : T.msg || 'PULL AS FAST AS YOU CAN'; }
function trPaint(){ var T = NG.tour, C = window.FELT_CASINO, S = T.st; if(C && C.trSet6) C.trSet6(S ? {phase: S.phase, seats: S.seats, end: T.end, n: GM.TOUR.SPINS, msg: trMsg(), pull: function(){ if(NG3.d3!=='tour' || S.phase!=='play') return false; trDo('spin'); return true; }} : null); if(NG3.d3==='tour') ngR(); }
// while the reels turn, your own score waits for them to stop
function trGot(st){ var T = NG.tour; if(!st) return; if(T.reel){ T.next = st; var me = trMe(); if(T.st && st.phase==='play' && st.id===T.st.id){ T.st = st; T.st.seats.forEach(function(s){ if(s.me && me){ s.s = me.s; s.k = me.k; } }); T.end = performance.now() + st.left; trPaint(); } return; } if(T.st && T.st.phase==='join' && st.phase==='play'){ T.msg = ''; if(NG3.d3==='tour') sound('win'); } T.st = st; T.end = performance.now() + st.left; trPaint(); }
function trDo(k){ var T = NG.tour, C = window.FELT_CASINO, me = trMe(); if(NG.busy) return;
  if(k==='join'){ if(trLive()) return; if(!T.bet) return toast('Put your entry down first.'); if(T.bet > ngBank()) return toast('Not enough chips for that.'); NG.busy = true; cCall('g.tour', {act:'join', bet: T.bet}).then(function(r){ NG.busy = false; T.msg = ''; T.reel = false; ngSetBank(r.bank); trGot(r.st); }).catch(function(e){ NG.busy = false; toast(e && e.message || 'Try again.'); ngR(); }); return; }
  if(k!=='spin' || T.reel || !me || T.st.phase!=='play' || me.k >= GM.TOUR.SPINS) return; T.reel = true; sound('chip');
  cCall('g.tour', {act:'spin'}).then(function(r){ var fin = function(){ if(!T.reel) return; T.reel = false; var st = T.next || T.st; T.next = null; T.msg = r.pts >= 300 ? '+' + fmt(r.pts) + '! BIG ONE' : '+' + fmt(r.pts); if(st) st.seats.forEach(function(s){ if(s.me && st.phase==='play'){ s.s = Math.max(s.s, r.s); s.k = Math.max(s.k, r.k); } }); if(NG3.d3==='tour') sound(r.pts >= 100 ? 'win' : 'chip'); trGot(st); if(T.paid){ var p = T.paid; T.paid = null; trPaid(p); } }; if(!C || !C.trSpin6 || NG3.d3!=='tour'){ fin(); return; } C.trSpin6(r.r, fin, function(){ if(NG3.d3==='tour') sound('tick'); }); setTimeout(fin, 2500); })
  .catch(function(){ T.reel = false; if(T.next){ var n = T.next; T.next = null; trGot(n); } }); }
document.addEventListener('keydown', function(e){ if(e.key===' ' && NG3.d3==='tour' && CP.modal==='ng' && NG.tour.st && NG.tour.st.phase==='play'){ e.preventDefault(); e.stopPropagation(); trDo('spin'); } }, true);
function trPaid(r){ var T = NG.tour; if(T.reel){ T.paid = r; return; } ngSetBank(r.bank); if(r.back){ T.won = r.back; if(r.back > r.bet) ngCelebrate(r.back - r.bet, r.place===1 ? 'Tournament winner' : 'Second place', '+' + fmt(r.back - r.bet)); } if(NG3.d3==='tour'){ if(r.back <= r.bet) sound(r.back ? 'chip' : 'lose'); ngR(); } else toast('Slot tournament: you came ' + (['','first','second','third'][r.place] || r.place + 'th') + (r.back ? ', ' + fmt(r.back) + ' back.' : '.')); }
function trBet(cell, v){ var T = NG.tour; if(NG.busy || trLive()){ if(v > 0) toast('You are already in this one.'); return false; } var b = Math.max(0, T.bet + v); if(v > 0 && b > ngBank()){ toast('Not enough chips for that.'); return false; } T.bet = b; setTimeout(ngR, 0); return true; }
function tr3Open(){ var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('tour', true)) return false; if(!C.cpChips('tour', {onBet: trBet, onAct: trDo, sound: sound})){ C.cpFocus('tour', false); return false; } NG3.d3 = 'tour'; NG.tour.reel = false; cCall('g.tour', {}).then(function(r){ if(r.st) trGot(r.st); else if(NG.tour.st){ NG.tour.st = null; trPaint(); } }).catch(function(){}); return true; }
function trActs(){ var T = NG.tour, me = trMe(); if(trLive()) return T.st.phase==='play' && me && me.k < GM.TOUR.SPINS ? [['spin','PULL', (GM.TOUR.SPINS - me.k) + ' left \u00b7 Space',1]] : []; return T.bet && T.bet <= ngBank() && !NG.busy ? [['join', T.st ? 'PLAY AGAIN' : 'ENTER', fmt(T.bet) + ' chips',1]] : []; }
function tr3Sync(){ var C = window.FELT_CASINO, T = NG.tour; if(NG3.d3!=='tour' || C.chips.busy) return; C.chips.bets(T.bet ? {bet: T.bet} : {}); C.chips.stacks(ngBank() - (trLive() ? 0 : T.bet)); C.chips.acts(trActs().map(function(a){ return {key: a[0], label: a[1], sub: a[2], gold: !!a[3]}; })); if(T.won){ var w = T.won; T.won = 0; C.chips.pay(w); } }
function trHTML(){ var T = NG.tour, S = T.st, m = trMsg(), h = '<p class="ngline">'+esc(m.charAt(0) + m.slice(1).toLowerCase())+'</p>';
  if(S) h += '<p class="ngline">'+S.seats.slice().sort(function(a, b){ return (a.place||9) - (b.place||9) || b.s - a.s; }).map(function(s, i){ return (i+1)+'. '+(s.me ? '<b class="cgold">You</b>' : esc(s.n))+' '+fmt(s.s); }).join(' \u00b7 ')+'</p>';
  if(!cpSlim()) h += '<div class="cbtns">'+trActs().map(function(a){ return '<button class="btn'+(a[3]?' gold':'')+'" data-ng="trdo" data-k="'+a[0]+'">'+a[1].charAt(0)+a[1].slice(1).toLowerCase()+' \u00b7 '+esc(a[2])+'</button>'; }).join('')+'</div>';
  return h+'<p class="fine">Everyone gets 15 free spins and 45 seconds. Three sevens are 3,000 points, three stars 800, three bells 300. First gets 3 times the entry back, second 1.7 times, third gets the entry back. Spins you do not use are played for you at the end, so every seat has the same chance. Returns 95%.</p>'; }
// The Penthouse (src/pent6.js, server/penthouse.js): the private lift ('pent') and the furniture shelves upstairs ('decor')
var PH_NAME = ['fireplace','pool table','aquarium','grand piano','hot tub','dance floor'];
NG.pent = { st: null, amt: 0, cell: '', sel: -1, name: null, room: null, to: null };
function phMine(){ return !!(NG.pent.room && CP.me && NG.pent.room === CP.me.player.id); }
window.NG_PENT = function(){ var D = NG.pent, s = D.st || {}; return {own: !!s.own, price: s.price||0, items: s.items||[], sel: D.sel, mine: phMine(), name: D.name, partyPrice: s.partyPrice||0, party: !!(D.pend > Date.now())}; };
function phLoad(){ return cCall('comp.pent', {}).then(function(r){ NG.pent.st = r; if(r.party > 0) NG.pent.pend = Date.now()+r.party; if(NG3.d3==='pent' || NG3.d3==='decor') ngR(); }).catch(function(){}); }
function phCost(cell){ var D = NG.pent, s = D.st; if(!s) return 0; if(cell==='key') return s.own ? 0 : s.price; if(!phMine()) return 0; if(cell==='item') return D.sel < 0 || s.items.indexOf(D.sel) >= 0 ? 0 : s.prices[D.sel]; return cell==='party' && !(D.pend > Date.now()) ? s.partyPrice : 0; }
window.phPick = function(k){ var D = NG.pent; if(NG.busy) return; if(D.sel !== k){ D.sel = k; if(D.cell==='item') D.amt = 0; } sound('chip'); ngR(); };
function phPut(cell, v){ var D = NG.pent, cost = phCost(cell); if(NG.busy) return false; if(!cost){ if(v > 0) toast(cell==='key' ? 'The penthouse is already yours.' : !phMine() ? 'Only the owner can do that here.' : cell==='item' ? (D.sel < 0 ? 'Tap something on the shelves first.' : 'You already have that.') : 'Your party is still going.'); return false; }
  if(v > 0 && cell==='key' && fnSave('pent', 0)) return false; if(D.cell !== cell){ if(v <= 0) return false; D.cell = cell; D.amt = 0; } if(v > 0 && Math.min(D.amt + v, cost) > ngBank()){ toast('Not enough chips for that.'); return false; } D.amt = Math.max(0, Math.min(cost, D.amt + v)); if(!D.amt) D.cell = ''; setTimeout(ngR, 0); return true; }
function phReady(){ var D = NG.pent, c = D.cell && phCost(D.cell); return !!c && D.amt >= c; }
function ph3Open(g){
  var C = window.FELT_CASINO, D = NG.pent; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus(g, true)) return false; D.amt = 0; D.cell = ''; D.sel = g==='decor' && D.sel < 0 ? 0 : D.sel;
  if(!C.cpChips(g, {onBet: phPut, onAct: phDo, sound: sound})){ C.cpFocus(g, false); return false; }
  NG3.d3 = g; phLoad(); return true;
}
function phActs(){ var D = NG.pent, s = D.st; if(!s || NG.busy) return []; if(NG3.d3==='pent' || NG.game==='pent'){ if(phReady()) return [['buy','BUY IT','the penthouse',1]]; var L = [s.own ? ['me','RIDE UP','your penthouse',1] : ['show','LOOK AROUND','the model suite',1]]; s.doors.slice(0, 2).forEach(function(d){ L.push([d.id, d.party?'JOIN PARTY':'VISIT', d.name, d.party]); }); L.splice(1, 0, ['roof','ROOFTOP','pool and fireworks',1]); if(s.own && L.length < 5) L.push(['show','LOOK AROUND','the model suite']); return L; }
  if(!phMine()) return []; if(phReady()) return D.cell==='party' ? [['party','PARTY TIME','everyone is invited',1]] : [['item','BUY IT',PH_NAME[D.sel],1]]; return [['invite','INVITE','your friends online']]; }
function phDo(k){ var D = NG.pent, C = window.FELT_CASINO; if(NG.busy) return;
  if(k==='fill' || k==='fillp'){ var cell = k==='fillp' ? 'party' : NG.game==='pent' ? 'key' : 'item', c = phCost(cell); if(!c) return phPut(cell, 1); if(ngBank() < c){ if(cell!=='key' || !fnSave('pent', 0)) toast('That is '+fmt(c)+' chips.'); return; } D.cell = cell; D.amt = c; sound('chip'); ngR(); return; }
  if(k==='invite'){ cCall('comp.pent', {invite: 1}).then(function(){ toast('Your friends online got an invite.'); }).catch(function(e){ toast(e && e.message || 'Try again in a moment.'); }); return; }
  if(k==='buy' || k==='item' || k==='party'){ if(!phReady()) return; NG.busy = true; ngR(); cCall('comp.pent', k==='buy' ? {buy: 1} : k==='item' ? {item: D.sel} : {party: 1}).then(function(r){ NG.busy = false; D.amt = 0; D.cell = ''; ngSetBank(r.bank); if(r.items){ D.st.items = r.items; D.st.own = true; } if(r.party) D.pend = Date.now() + r.party; sound('win'); if(k==='buy') toast('The penthouse is yours. Ride up and take a look.'); phLoad(); ngR(); }).catch(function(e){ D.amt = 0; D.cell = ''; ngFail(e); }); return; }
  phGo(k); }
// through the golden doors, a moment of dark, and you are upstairs
function phVeil(on){ var v = document.getElementById('phVeil'); if(!v){ v = document.createElement('div'); v.id = 'phVeil'; v.className = 'phveil'; document.body.appendChild(v); } v.offsetWidth; v.classList.toggle('on', on); }
function phGo(to){ var D = NG.pent, C = window.FELT_CASINO; if(D.riding || !C || !C.pentIn) return; D.riding = true; NG.busy = true; if(CP.modal==='ng') ngR();
  cCall('comp.pent', {go: to}).then(function(r){ C.pentDoors(true); sound('turn'); setTimeout(function(){ phVeil(true); }, 700); setTimeout(function(){ NG.busy = false; if(CP.modal==='ng'){ CP.modal = null; cRenderModal(); } setTimeout(function(){ D.riding = false; if(!czIsOn() || !C.pentIn(r)){ phVeil(false); return; } D.room = r.room; D.name = r.name; D.to = to; D.sel = 0; if(r.party > 0) phBeat(r.party); setTimeout(function(){ phVeil(false); toast(r.room==='roof' ? 'The Rooftop. Float in the pool, sit by the fire, or launch some fireworks.' : r.room==='show' ? 'The model suite, with everything in it. Take the lift by the door back down.' : phMine() ? 'Welcome home. The shelves on the left are where you furnish it.' : 'You are at '+r.name+'\u2019s penthouse.'); }, 350); }, 60); }, 1150); })
  .catch(function(e){ D.riding = false; NG.busy = false; toast(e && e.message || 'Try again in a moment.'); if(CP.modal==='ng') phLoad(); }); }
function phDown(){ var C = window.FELT_CASINO; sound('turn'); phVeil(true); setTimeout(function(){ if(C) C.pentOut(); setTimeout(function(){ phVeil(false); }, 250); }, 420); }
window.phLeft = function(){ NG.pent.room = null; NG.pent.name = null; clearInterval(NG.pent.beat); NG.pent.beat = null; cCall('comp.pent', {leave: 1}).catch(function(){}); };
function phBeat(ms){ var D = NG.pent, end = Date.now() + ms; clearInterval(D.beat); var go = function(){ if(Date.now() > end || !D.room){ clearInterval(D.beat); D.beat = null; return; } if(!document.hidden && window.feltSfx) feltSfx('beat', 0); }; go(); D.beat = setInterval(go, 3200); }
// the piano: a short tune of our own, the keys go down as it plays
function phPiano(){ var C = window.FELT_CASINO, ch = [[0,4,7,11,14,11,7,4],[5,9,12,16,19,16,12,9],[2,5,9,12,17,12,9,5],[7,11,14,17,21,17,14,11],[0,4,7,12,16,12,7,4]], n = [], t = 0; ch.forEach(function(c, i){ c.forEach(function(k){ n.push([t, k]); t += i===4 ? 0.26 : 0.2; }); }); n.push([t, 24]); if(C && C.pentTune) C.pentTune({t0: performance.now(), n: n, len: t + 0.6});
  if(!PREF.sound || !AC || AC.state!=='running') return; var t0 = AC.currentTime + 0.03; n.forEach(function(q){ [1, 2, 3].forEach(function(h){ var o = AC.createOscillator(), g = AC.createGain(); o.type = h===1 ? 'triangle' : 'sine'; o.frequency.value = 261.63 * Math.pow(2, q[1]/12) * h; g.gain.setValueAtTime(0.0001, t0+q[0]); g.gain.exponentialRampToValueAtTime([0.09, 0.03, 0.012][h-1], t0+q[0]+0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0+q[0]+1.1/h); o.connect(g); g.connect(AC.destination); o.start(t0+q[0]); o.stop(t0+q[0]+1.2); }); }); }
window.phUse = function(ph){ if(ph==='lift') phDown(); else if(ph==='piano') phPiano(); };
function ph3Sync(){ var C = window.FELT_CASINO, D = NG.pent, b = {}; if((NG3.d3!=='pent' && NG3.d3!=='decor') || C.chips.busy) return; if(D.cell) b[D.cell] = D.amt; C.chips.bets(b); C.chips.stacks(ngBank() - D.amt); C.chips.acts(phActs().map(function(a){ return {key: a[0], label: a[1], sub: a[2], gold: !!a[3]}; })); }
function phHTML(){ var D = NG.pent, s = D.st, up = NG.game==='decor', h; if(!s) return '<p class="ngline">Calling the lift\u2026</p>';
  if(!up) h = s.own ? 'Your penthouse is upstairs. Press <b>RIDE UP</b>.' : phReady() ? 'Paid for. Press <b>BUY IT</b>.' : 'Your own suite for <b>'+fmt(s.price)+'</b>. '+(D.amt ? fmt(D.amt)+' down.' : 'Or look around the model suite for free.');
  else if(!phMine()) h = D.name ? 'This is '+esc(D.name)+'\u2019s place. Get your own at the private lift downstairs.' : 'Everything on these shelves can go in a penthouse of your own.';
  else h = phReady() ? (D.cell==='party' ? 'Press <b>PARTY TIME</b> and the doors open to everyone.' : 'Press <b>BUY IT</b> and it goes in its place.') : s.items.indexOf(D.sel) >= 0 ? 'The '+PH_NAME[D.sel]+' is yours. Tap something else, or drop '+fmt(s.partyPrice)+' on the party plate.' : 'The '+PH_NAME[D.sel]+': <b>'+fmt(s.prices[D.sel])+'</b>.'+(D.amt ? ' '+fmt(D.amt)+' down.' : ' Drop chips on its plate.');
  h = '<p class="ngline">'+h+'</p>';
  if(!cpSlim()){ if(up && phMine()) h += '<div class="cbtns">'+PH_NAME.map(function(n, i){ return '<button class="btn'+(D.sel===i?' gold':'')+'" data-ng="phsel" data-k="'+i+'">'+n.charAt(0).toUpperCase()+n.slice(1)+(s.items.indexOf(i) >= 0 ? ' \u2713' : '')+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns">'+phActs().map(function(a){ return '<button class="btn'+(a[3]?' gold':'')+'" data-ng="phdo" data-k="'+esc(a[0])+'">'+a[1].charAt(0)+a[1].slice(1).toLowerCase()+' \u00b7 '+esc(a[2])+'</button>'; }).join('')+(!phReady() && phCost(up?'item':'key') ? '<button class="btn" data-ng="phdo" data-k="fill">Put down '+fmt(phCost(up?'item':'key'))+'</button>' : '')+(up && !phReady() && phCost('party') ? '<button class="btn" data-ng="phdo" data-k="fillp">Party \u00b7 '+fmt(phCost('party'))+'</button>' : '')+'</div>'; }
  return h+'<p class="fine">'+(up ? 'Furnishings are yours for good. A party lasts five minutes and anyone in the casino can come up. Friends can visit whenever you are in.' : 'The penthouse is yours for good. Friends can come up while you are in it. It is for show and hanging out, and never changes the odds.')+'</p>'; }
if(window.FELT_NET){ (function(N){
  N.on('felt.pentitem', function(d){ var C = window.FELT_CASINO; if(d && C && C.room===d.room) C.pentItem(d.k); });
  N.on('felt.pentinv', function(d){ if(!d || !d.id || (window.FELT_CASINO && FELT_CASINO.room===d.id)) return; phAsk(d, d.party ? 'is throwing a party' : 'is upstairs', 'In the penthouse \u00b7 come on up'); });
  N.on('felt.party', function(d){ if(!d || !d.id) return; var C = window.FELT_CASINO; if(C && C.room===d.id){ C.pentParty(d.ms); phBeat(d.ms); return; } phAsk(d, 'is throwing a party', 'In the penthouse \u00b7 everyone is invited'); });
  N.on('felt.pent', function(d){ var me = CP.me && CP.me.player && CP.me.player.name; if(d && d.name && d.name!==me) toast(d.name+' just bought a penthouse.'); });
  if(N.onConnect) N.onConnect(function(){ var D = NG.pent, C = window.FELT_CASINO; if(D.room && C && C.room) setTimeout(function(){ cCall('comp.pent', {go: D.to}).catch(function(){ if(C.room) phDown(); }); }, 1500); });   // the line dropped and came back: tell the server which suite we are in
})(window.FELT_NET); }
function phAsk(d, what, where){ if(typeof CZFN==='undefined' || !czIsOn() || !$('czFn') || CP.modal){ toast(d.name+' '+what+' in the penthouse. Find The Penthouse on the map to go up.'); return; } sound('chip'); CZFN = {d: d, what: what, where: where, go: function(){ var C = window.FELT_CASINO; if(C && C.room) C.pentOut(); phGo(d.id); }}; czFnPaint(); clearTimeout(czFnT); czFnT = setTimeout(function(){ CZFN = null; czFnPaint(); }, 16000); }
// The Card Room (src/card6.js): pay for a metal card with real chips on its plate
var CD_CARDS = [['silver','Silver Card',75000],['gold','Gold Card',2500000],['black','Black Card',100000000]];
NG.cd = { sel: -1, amt: 0 };
function cdHave(){ return (CP.me && CP.me.card)||0; }
window.NG_CARD = function(){ var D = NG.cd; return {have: cdHave(), sel: D.sel, amt: D.amt, name: (CP.me && CP.me.player && CP.me.player.name)||'YOU'}; };
function cdPut(i, v){ var D = NG.cd, c = CD_CARDS[i]; if(cdHave() > i){ if(v > 0) toast('You already carry the '+c[1]+(cdHave() > i+1 ? ' and better.' : '.')); return false; }
  if(v > 0 && fnSave('card', i)) return false;   // can't afford it yet: the chip comes back and it becomes the goal
  if(D.sel !== i){ if(v <= 0) return false; D.sel = i; D.amt = 0; } if(v > 0 && Math.min(D.amt + v, c[2]) > ngBank()){ toast('Not enough chips for that.'); return false; } D.amt = Math.max(0, Math.min(c[2], D.amt + v)); if(!D.amt) D.sel = -1; setTimeout(ngR, 0); return true; }
function cdFill(i){ var D = NG.cd, p = CD_CARDS[i][2]; if(ngBank() < p){ fnSave('card', i); return; } D.sel = i; D.amt = p; sound('chip'); ngR(); }
function cd3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('card', true)) return false; NG.cd.amt = 0; NG.cd.sel = -1;
  if(!C.cpChips('card', {onBet: function(k, v){ return cdPut(k==='silver' ? 0 : k==='gold' ? 1 : 2, v); }, onAct: cdBuy, sound: sound})){ C.cpFocus('card', false); return false; }
  NG3.d3 = 'card'; return true;
}
function cdBuy(){ var D = NG.cd, i = D.sel, C = window.FELT_CASINO; if(NG.busy || i < 0 || D.amt < CD_CARDS[i][2]) return; NG.busy = true; ngR();
  cCall('comp.card', {tier: i + 1}).then(function(r){ NG.busy = false; D.amt = 0; D.sel = -1; if(C && C.cardBuy6) C.cardBuy6(i, CP.me.player.name); CP.me.card = r.card; ngSetBank(r.bank); sound('win'); setTimeout(function(){ if(typeof czMe==='function') czMe(true); }, 2600); toast('The '+CD_CARDS[i][1]+' is yours. Everyone can see it by your name.'); ngR(); }).catch(ngFail); }
function cd3Sync(){ var C = window.FELT_CASINO, D = NG.cd, b = {}; if(NG3.d3!=='card' || C.chips.busy) return; if(D.sel >= 0) b[CD_CARDS[D.sel][0]] = D.amt; C.chips.bets(b); C.chips.stacks(ngBank() - D.amt); C.chips.acts(D.sel >= 0 && D.amt >= CD_CARDS[D.sel][2] && !NG.busy ? [{key:'buy', label:'BUY', sub:CD_CARDS[D.sel][1], gold:true}] : []); }
function cdHTML(){ var D = NG.cd, i = D.sel, c = CD_CARDS[i], h = '<p class="ngline">'+(c ? (D.amt >= c[2] ? 'The '+c[1]+' is paid for. Press <b>BUY</b>.' : c[1]+': <b>'+fmt(D.amt)+'</b> of '+fmt(c[2])+' chips down.') : cdHave() ? 'You carry the <b>'+CD_CARDS[cdHave()-1][1]+'</b>.' : 'Drop chips on a card\u2019s plate until its price is covered. Can\u2019t afford it yet? One chip makes it your goal.')+'</p>';
  if(!cpSlim()){ h += '<div class="cbtns">'; CD_CARDS.forEach(function(q, k){ if(cdHave() <= k) h += '<button class="btn'+(i===k?' gold':'')+'" data-ng="cdfill" data-k="'+k+'">'+q[1]+' \u00b7 '+fmt(q[2])+'</button>'; }); h += '</div>'; if(c && D.amt >= c[2]) h += '<div class="cbtns"><button class="btn gold" data-ng="cdbuy"'+(NG.busy?' disabled':'')+'>Buy the '+c[1]+'</button></div>'; }
  return h+'<p class="fine">A card is engraved with your name and shows beside it for everyone, for good. The Black Card also gets you announced when you walk in. Cards are for show: they never change the odds.</p>'; }
if(window.FELT_NET) window.FELT_NET.on('felt.card', function(d){ if(!d || !d.name) return; var me = CP.me && CP.me.player && CP.me.player.name; if(d.name===me) return; toast(d.arrive ? 'Black Card member '+d.name+' just walked in.' : d.name+' just bought the '+CD_CARDS[(d.card||1)-1][1]+'!'); });
// Fireworks (src/roof6.js): drop chips on the launch desk up on the Rooftop, press LAUNCH, and everyone up there watches
NG.sk = { amt: 0, top: [], until: 0, min: 1000 };
function sk6Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('sky', true)) return false; NG.sk.amt = 0;
  if(!C.cpChips('sky', {onBet: function(k, v){ var R = NG.sk; if(v > 0 && R.amt + v > ngBank()){ toast('Not enough chips for that.'); return false; } R.amt = Math.max(0, R.amt + v); setTimeout(ngR, 0); return true; }, onAct: sk6Fire, sound: sound})){ C.cpFocus('sky', false); return false; }
  NG3.d3 = 'sky'; cCall('comp.sky', {}).then(sk6Got).catch(function(){}); return true;
}
function sk6Got(r){ var R = NG.sk; if(r.min) R.min = r.min; R.top = r.top || R.top; R.until = Date.now() + (r.left || 0); var C = window.FELT_CASINO; if(C && C.skyTop6) C.skyTop6(R.top); ngR(); }
function sk6Fire(){ var R = NG.sk; if(NG.busy || R.amt < R.min) return; if(R.until > Date.now()){ toast('A show is on right now. Watch this one first.'); return; } NG.busy = true; ngR();
  cCall('comp.sky', {amt: R.amt}).then(function(r){ NG.busy = false; R.amt = 0; ngSetBank(r.bank); sk6Got(r); }).catch(ngFail); }
function sk6Sync(){ var C = window.FELT_CASINO, R = NG.sk; if(NG3.d3!=='sky' || C.chips.busy) return; C.chips.bets(R.amt ? {hop: R.amt} : {}); C.chips.stacks(ngBank() - R.amt); C.chips.acts(R.amt >= R.min && !NG.busy ? [{key:'sky', label:'LAUNCH', sub:fmt(R.amt), gold:true}] : []); }
function skHTML6(){ var R = NG.sk, h = '<p class="ngline">'+(R.amt >= R.min ? 'Loaded: <b>'+fmt(R.amt)+'</b>. Press <b>LAUNCH</b>.' : 'Drop at least <b>'+fmt(R.min)+'</b> chips on the plate'+(R.amt ? ' ('+fmt(R.amt)+' so far)' : '')+'.')+'</p>';
  if(!cpSlim()) h += '<div class="cbtns"><button class="btn gold" data-ng="sk6fire"'+(NG.busy||R.amt<R.min?' disabled':'')+'>Launch \u00b7 '+fmt(R.amt)+'</button></div>';
  return h+'<p class="fine">More chips make a longer, bigger show. From 25,000 you get hearts and letters too. Everyone on the roof sees it, with your name. The chips are spent for good; nobody gets them back.</p>'; }
window.__rf = { go: function(k){ phGo(k); }, open: ngOpen, down: function(){ phDown(); }, fire: sk6Fire, r: ngR, NG: NG, close: function(){ CP.modal = null; cRenderModal(); } };   // for e2e/roof.js
if(window.FELT_NET) window.FELT_NET.on('felt.sky', function(d){ var C = window.FELT_CASINO; if(!C || !C.sky6 || !d) return; var up = C.room==='roof'; NG.sk.top = d.top || NG.sk.top; NG.sk.until = Date.now() + d.ms; if(C.skyTop6 && d.top) C.skyTop6(d.top); if(up){ C.sky6(d); sound('win'); } toast(d.name+' is lighting up the sky'+(up ? '!' : ' from the Rooftop.')); });
// Make It Rain (src/rain6.js): drop chips in the hopper, press FIRE, and they are gone for good
NG.rn = { amt: 0, top: [], until: 0, min: 10000 };
function rn3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('rain', true)) return false; NG.rn.amt = 0;
  if(!C.cpChips('rain', {onBet: function(k, v){ var R = NG.rn; if(v > 0 && R.amt + v > ngBank()){ toast('Not enough chips for that.'); return false; } R.amt = Math.max(0, R.amt + v); setTimeout(ngR, 0); return true; }, onAct: rnFire, sound: sound})){ C.cpFocus('rain', false); return false; }
  NG3.d3 = 'rain'; cCall('comp.rain', {}).then(rnGot).catch(function(){}); return true;
}
function rnGot(r){ var R = NG.rn; if(r.min) R.min = r.min; R.top = r.top || R.top; R.until = Date.now() + (r.left || 0); var C = window.FELT_CASINO; if(C && C.rainTop6) C.rainTop6(R.top); ngR(); }
function rnFire(){ var R = NG.rn; if(NG.busy || R.amt < R.min) return; if(R.until > Date.now()){ toast('It is already raining. Give it a few seconds.'); return; } NG.busy = true; ngR();
  cCall('comp.rain', {amt: R.amt}).then(function(r){ NG.busy = false; R.amt = 0; ngSetBank(r.bank); rnGot(r); }).catch(ngFail); }
function rn3Sync(){ var C = window.FELT_CASINO, R = NG.rn; if(NG3.d3!=='rain' || C.chips.busy) return; C.chips.bets(R.amt ? {hop: R.amt} : {}); C.chips.stacks(ngBank() - R.amt); C.chips.acts(R.amt >= R.min && !NG.busy ? [{key:'rain', label:'FIRE', sub:fmt(R.amt), gold:true}] : []); }
function rnHTML(){ var R = NG.rn, h = '<p class="ngline">'+(R.amt >= R.min ? 'Loaded: <b>'+fmt(R.amt)+'</b>. Press <b>FIRE</b>.' : 'Drop at least <b>'+fmt(R.min)+'</b> chips into the hopper'+(R.amt ? ' ('+fmt(R.amt)+' so far)' : '')+'.')+'</p>';
  if(!cpSlim()) h += '<div class="cbtns"><button class="btn gold" data-ng="rnfire"'+(NG.busy||R.amt<R.min?' disabled':'')+'>Fire · '+fmt(R.amt)+'</button></div>';
  return h+'<p class="fine">Everyone in the casino sees it, with your name. A bigger shot rains harder and longer. The chips are spent for good; nobody gets them back.</p>'; }
if(window.FELT_NET) window.FELT_NET.on('felt.rain', function(d){ var C = window.FELT_CASINO; if(!C || !C.rain6 || !d) return; C.rain6(d); if(C.rainTop6 && d.top) C.rainTop6(d.top); NG.rn.top = d.top || NG.rn.top; NG.rn.until = Date.now() + d.ms; sound('win'); toast(d.name+' made it rain '+fmt(d.amt)+' chips!'); });
NG.rc = { st: null, off: 0, mine: null, paid: null, q: [], sending: false, won: 0 };
// out on the real track (src/race6.js): chips go on a horse's square on the counter, then the camera follows the race
function rc3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.g6 || !C.cpFocus('race', true)) return false;
  if(!C.cpChips('race', {onBet: rc3Bet, onAct: tbPlatePress, sound: sound})){ C.cpFocus('race', false); return false; }
  C.g6('race', NG.rc); NG3.d3 = 'race'; return true;
}
function rcOpenNow(){ var R = NG.rc, st = R.st; return !!st && st.phase==='bet' && st.betMs - (Date.now() + R.off - st.t0) > 350; }
function rc3Bet(k, v){
  var R = NG.rc, h = +String(k).slice(1); if(!R.st || !R.st.field[h]) return false;
  if(v < 0){ toast('Bets stay down once they are placed.'); return false; }
  if(!rcOpenNow()){ toast('Betting is closed. Next race soon.'); return false; }
  if(v > ngBank()){ toast('Not enough chips for that.'); return false; }
  R.mine = Object.assign({}, R.mine); R.mine[h] = (R.mine[h]||0) + v; ngSetBank(ngBank() - v);   // shown right away; the bets go to the server one by one
  var l = R.q[R.q.length-1]; if(l && l.h===h && R.q.length > (R.sending ? 1 : 0)) l.amt += v; else R.q.push({h:h, amt:v, id:R.st.id}); rcSend(); setTimeout(ngR, 0); return true;
}
function rcSend(){
  var R = NG.rc, b = R.q[0]; if(R.sending || !b) return; R.sending = true;
  cCall('g.race.bet', {h:b.h, amt:b.amt}).then(function(r){ R.sending = false; R.q.shift(); var p = 0; R.q.forEach(function(x){ p += x.amt; }); ngSetBank(r.bank - p); rcSend(); })
    .catch(function(e){ R.sending = false; R.q.shift(); ngSetBank(ngBank() + b.amt); if(R.st && R.st.id===b.id && R.mine){ R.mine[b.h] -= b.amt; if(!(R.mine[b.h] > 0)) delete R.mine[b.h]; } toast((e && e.message) || 'That bet did not go in.'); ngR(); rcSend(); });
}
function rc3Sync(){
  var C = window.FELT_CASINO, R = NG.rc, st = R.st; if(NG3.d3!=='race' || !st || C.chips.busy) return;
  var on = {}, m = R.mine || {}, k; if(st.phase==='bet') for(k in m) if(m[k] > 0) on['h'+k] = m[k];
  C.chips.bets(on); C.chips.stacks(ngBank()); if(C.chips.acts) C.chips.acts([]);
  if(st.phase==='bet' && R.won){ var w = R.won; R.won = 0; C.chips.pay(w); }   // last race's winnings, poured out on the counter
}
function rcState(st){ var R = NG.rc, was = R.st; R.st = st; R.off = st.now - Date.now(); window.FELT_RACE = { st: st, off: R.off };
  if(st.mine !== undefined && !R.q.length) R.mine = st.mine;
  if(was && was.id !== st.id){ R.mine = null; R.paid = null; }
  if(CP.modal==='ng' && NG.game==='race'){ if(!was || was.phase !== st.phase || was.id !== st.id) ngR(); else rcList(); } }
function rcWatch(on){ NG.watching = on; cCall(on ? 'g.race.state' : 'g.race.watch', {on:on}).then(function(st){ if(on){ rcState(st); cCall('g.race.watch', {on:true}).catch(function(){}); } }).catch(function(){}); }
function rcMs(){ var R = NG.rc, st = R.st; if(!st) return 0; return st.phase==='bet' ? 0 : st.phase==='end' ? st.ms + 900 : Date.now() + R.off - st.t0; }
function rcOrder(st, ms){ if(st.order) return st.order.slice(); return st.field.map(function(h, i){ return i; }).sort(function(a, b){ return GM.raceAt(st.plan[b], ms) - GM.raceAt(st.plan[a], ms); }); }
// the race picture, shared with the big screen in the casino (window.ngRaceDraw)
function ngRaceDraw(c, W, H, st, ms){
  var N = st.field.length, top = 34, lane = (H - top - 18) / N, live = st.phase !== 'bet' && st.plan;
  var pos = st.field.map(function(h, i){ return live ? GM.raceAt(st.plan[i], ms) : 0; }), lead = Math.max.apply(null, pos);
  var span = 0.34, camC = Math.min(1.06 - span/2, Math.max(span*0.42, lead - span*0.18)), X = function(p){ return W/2 + (p - camC) * W / span; };
  var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d2a17'); g.addColorStop(1, '#174a25'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#081a0e'; c.fillRect(0, 0, W, top - 6);
  for(var k=Math.floor((camC - span)*40); k<=Math.ceil((camC + span)*40); k++){ var x = X(k/40); c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x, top, 2, H - top - 14); if(k%4===0 && k>0 && k<40){ c.fillStyle = 'rgba(255,255,255,.55)'; c.font = '700 11px Inter, Arial'; c.textAlign = 'center'; c.fillText((40-k)/4+'f', x, top - 12); } }
  c.fillStyle = '#e9e2cf'; c.fillRect(0, top - 6, W, 4); c.fillRect(0, H - 14, W, 4);
  for(var i=1;i<N;i++){ c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, top + i*lane, W, 1); }
  var fx = X(1); for(var y=top; y<H-14; y+=8) for(var q=0;q<2;q++){ c.fillStyle = ((y-top)/8 + q) % 2 ? '#111' : '#fff'; c.fillRect(fx + q*6, y, 6, 8); }
  var gx = X(0); c.fillStyle = 'rgba(200,200,210,.5)'; c.fillRect(gx - 14, top, 6, H - top - 14);
  var t = (live ? ms : 0) / 1000;
  for(i=0;i<N;i++){ var h = st.field[i], x = X(pos[i]) - 10, y = top + lane*(i + 0.62), s = lane/36, ph = t*11 + i*1.7, run = live && pos[i] < 1.12;
    c.save(); c.translate(x, y); c.scale(s, s);
    c.strokeStyle = '#3a2112'; c.lineWidth = 3; c.lineCap = 'round';
    for(var l=0;l<4;l++){ var a = run ? Math.sin(ph + l*1.6)*0.6 : 0.1, lx = l<2 ? 12 : -10; c.beginPath(); c.moveTo(lx + (l%2)*3, 2); c.lineTo(lx + (l%2)*3 + Math.sin(a)*10, 14 + Math.cos(a)*2); c.stroke(); }
    c.fillStyle = '#6b3d1f'; c.beginPath(); c.ellipse(0, -2 + (run ? Math.sin(ph*2)*1.2 : 0), 17, 8, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(12, -6); c.lineTo(22, -16); c.lineTo(29, -13); c.lineTo(20, -2); c.closePath(); c.fill();
    c.strokeStyle = '#2a160b'; c.lineWidth = 2; c.beginPath(); c.moveTo(-16, -4); c.quadraticCurveTo(-26, -2 + (run ? Math.sin(ph)*3 : 0), -24, 6); c.stroke();
    c.fillStyle = h.silk; c.beginPath(); c.ellipse(2, -14, 6, 7, -0.3, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(5, -23, 3.6, 0, 7); c.fill(); c.fillStyle = h.silk; c.fillRect(1.5, -27, 7, 3);
    c.restore();
    c.fillStyle = h.silk; c.beginPath(); c.arc(x - 30*s, y - 4*s, 9, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '800 11px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i+1, x - 30*s, y - 4*s); c.textBaseline = 'alphabetic'; }
  if(st.phase==='end' && st.order){ c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(W/2 - 190, H/2 - 36, 380, 72); c.fillStyle = '#ffd86b'; c.font = '900 24px Georgia'; c.textAlign = 'center'; c.fillText('WINNER  ·  '+st.field[st.order[0]].name, W/2, H/2 - 4); c.fillStyle = '#fff'; c.font = '700 13px Inter, Arial'; c.fillText('paid '+st.field[st.order[0]].odds+'× · 2nd '+st.field[st.order[1]].name+' · 3rd '+st.field[st.order[2]].name, W/2, H/2 + 22); }
  else if(st.phase==='run' && ms < 0){ c.fillStyle = '#ffd86b'; c.font = '900 30px Georgia'; c.textAlign = 'center'; c.fillText('AND THEY’RE OFF!', W/2, H/2); }
  else if(st.phase==='bet'){ c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(W/2 - 150, H/2 - 24, 300, 48); c.fillStyle = '#fff'; c.font = '800 18px Inter, Arial'; c.textAlign = 'center'; c.fillText('BETTING OPEN', W/2, H/2 + 6); }
}
window.ngRaceDraw = ngRaceDraw;
function rcDraw(){ var cv = document.getElementById('rcCv'), R = NG.rc, st = R.st; if(!st) return; var ms = rcMs(); if(cv) ngRaceDraw(cv.getContext('2d'), cv.width, cv.height, st, ms);
  var pe = document.getElementById('rcPh'); if(pe) pe.innerHTML = st.phase==='bet' ? 'Betting closes in <b>'+Math.max(0, Math.ceil((st.betMs - (Date.now() + R.off - st.t0))/1000))+'s</b>' : st.phase==='end' ? 'Next race in '+Math.max(0, Math.ceil((st.endMs - (Date.now() + R.off - st.t0))/1000))+'s' : rcOrder(st, ms).slice(0, 3).map(function(h, k){ return '<span style="color:'+st.field[h].silk+'">'+(k+1)+'. '+esc(st.field[h].name)+'</span>'; }).join(' &nbsp; '); }
function rcList(){ var el = document.getElementById('rcList'); if(el && NG.rc.st) el.innerHTML = rcListHTML(); }
function rcListHTML(){ var st = NG.rc.st; return st.players.slice(0, 12).map(function(p){ return '<div class="'+(st.phase==='end'?(p.h===st.order[0]?'out':'bust'):'')+'"><span>'+esc(p.name)+'</span><span style="color:'+st.field[p.h].silk+'">'+esc(st.field[p.h].name)+'</span><b>'+fmt(p.amt)+'</b></div>'; }).join('') || '<div class="dim one"><span>No bets yet this race</span></div>'; }
function rcHTML(){
  var R = NG.rc, st = R.st, d3 = NG3.d3==='race', h = d3 ? '<div class="rcg"><div class="rcph" id="rcPh"></div></div>' : '<div class="rcg"><canvas id="rcCv" width="720" height="300"></canvas><div class="rcph" id="rcPh"></div></div>';
  if(!st) return h + '<p class="fine">Loading the race…</p>';
  if(st.hist.length) h += '<div class="crhist">'+st.hist.map(function(x){ return '<i class="md" style="border-color:'+x.silk+'">'+esc(x.name)+' '+x.odds+'×</i>'; }).join('')+'</div>';
  var open = st.phase==='bet', mine = R.mine || {};
  h += '<div class="rcfield">'+st.field.map(function(f, i){ var my = mine[i]||0, won = st.phase==='end' && st.order && st.order[0]===i;
    if(d3) return '<div class="rch'+(won?' win':'')+(my?' mine':'')+'"><i style="background:'+f.silk+'">'+(i+1)+'</i><span>'+esc(f.name)+'</span><b>'+f.odds.toFixed(1)+'×</b><small>'+(my?'You '+fmt(my):st.pool[i]?fmt(st.pool[i])+' bet':'')+'</small></div>';
    return '<button class="rch'+(won?' win':'')+(my?' mine':'')+'" data-ngrh="'+i+'"'+(!open||NG.busy||NG.chip>ngBank()?' disabled':'')+'><i style="background:'+f.silk+'">'+(i+1)+'</i><span>'+esc(f.name)+'</span><b>'+f.odds.toFixed(1)+'×</b><small>'+(my?'You '+fmt(my):st.pool[i]?fmt(st.pool[i])+' bet':'')+'</small></button>'; }).join('')+'</div>';
  if(open && d3) h += '<div class="fine" style="text-align:center">Drop chips on a horse’s square on the counter. The camera follows the race.</div>';
  else if(open) h += ngChips()+'<div class="fine" style="text-align:center">Pick a chip, then tap a horse to bet it. Tap again to add more.</div>';
  if(R.paid && R.paid.id === st.id) h += '<div class="vsmsg">'+(R.paid.back ? '<b class="g">You won '+fmt(R.paid.back)+'</b>'+(R.paid.boost?' · Lucky 10 ×'+R.paid.boost:'') : 'Your horse didn’t win this time.')+'</div>';
  h += '<div class="crlist" id="rcList">'+rcListHTML()+'</div>';
  h += '<p class="fine">Everyone in the casino bets on the same race. Each race has new chances; the odds shown pay on a win (about 92% back on average). The result is drawn when betting closes, with exactly those chances.</p>';
  return h;
}
function rcBet(i){ var R = NG.rc; NG.busy = true; NG.err = ''; ngR();
  cCall('g.race.bet', {h:i, amt:NG.chip}).then(function(r){ NG.busy = false; R.mine = r.mine; ngSetBank(r.bank); sound('chip'); ngR(); }).catch(ngFail); }
(function rcHook(){ var tries = 0; (function hook(){ var N = window.FELT_NET; if(!N || !N.on){ if(++tries < 200) setTimeout(hook, 250); return; }
  N.on('g.tour', trGot); N.on('g.tour.paid', trPaid); N.on('g.race', rcState); N.on('g.bingo', bgState); N.on('g.bingo.win', function(d){ if(NG3.d3==='bingo' && d.name!==(CP.me && CP.me.player.name)) toast('Bingo! '+d.name+' on ball '+d.at+'.'); });
  N.on('g.bingo.paid', function(r){ NG.bg.cards = r.cards; ngSetBank(r.bank); if(NG3.d3==='bingo'){ NG.bg.won += r.pay; if(r.pay > r.bet) ngCelebrate(r.pay - r.bet, 'Bingo', 'Ball '+r.at+' \u00b7 +'+fmt(r.pay - r.bet)); else sound('win'); ngR(); } });
  N.on('g.race.paid', function(r){ var R = NG.rc; R.paid = { id: r.id, back: r.back, boost: r.boost }; if(r.back && NG3.d3==='race') R.won = r.back; if(r.bank != null) ngSetBank(r.bank);
    if(r.back) ngCelebrate(r.back - r.stake, 'Horse Racing', '+'+fmt(r.back - r.stake)); else sound('lose'); if(CP.modal==='ng' && NG.game==='race') ngR(); ngRefresh(); });
  if(N.onConnect) N.onConnect(function(){ setTimeout(function(){ cCall('g.race.state').then(rcState).catch(function(){}); if(NG.watching && NG.game==='race') cCall('g.race.watch', {on:true}).catch(function(){}); }, 500); }); })(); })();

/* ---------------- one animation loop for the canvas games ---------------- */
(function ngLoop(){ try{ if(CP.modal==='ng'){ if(NG.game==='plinko') plDraw(); else if(NG.game==='crash') crDraw(); else if(NG.game==='race') rcDraw(); } }catch(e){} requestAnimationFrame(ngLoop); })();

/* ---------------- input ---------------- */
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-ng],[data-ngchip],[data-ngb],[data-ngs],[data-ngh],[data-ngvb],[data-ngk],[data-ngpr],[data-ngpk],[data-ngw],[data-ngsc],[data-ngbuy],[data-ngst],[data-ngvt],[data-ngvsb],[data-ngrh],[data-ngmi],[data-ngtw],[data-ngdt],[data-ngtp]'); if(!t || CP.modal!=='ng' || t.disabled) return;
  e.preventDefault(); NG.err = '';
  var a = function(n){ return t.getAttribute(n); };
  if(t.hasAttribute('data-ngchip')){ NG.chip = +a('data-ngchip'); ngR(); return; }
  if(t.hasAttribute('data-ngst')){ var k = a('data-k'), o = NG[k], v = k==='cr' ? o.amt : o.bet, w = a('data-ngst'); v = w==='half' ? Math.max(10, Math.floor(v/2)) : w==='dbl' ? v*2 : ngBank(); v = Math.max(10, Math.min(v, Math.max(10, ngBank()))); if(k==='cr') o.amt = v; else o.bet = v; ngR(); return; }
  function addBet(obj, key){ if(ngTotal(obj) + NG.chip > ngBank()){ NG.err = 'Not enough chips for that.'; ngR(); return; } obj[key] = (obj[key]||0) + NG.chip; sound('chip'); ngR(); }
  if(t.hasAttribute('data-ngb')){ var bk = a('data-ngb'), B = NG.bac.bets; if(bk==='player' && B.banker){ NG.err = 'Pick Player or Banker, not both.'; ngR(); return; } if(bk==='banker' && B.player){ NG.err = 'Pick Player or Banker, not both.'; ngR(); return; } addBet(B, bk); return; }
  if(t.hasAttribute('data-ngs')){ addBet(NG.sb.bets, a('data-ngs')); return; }
  if(t.hasAttribute('data-ngw')){ addBet(NG.six.bets, a('data-ngw')); return; }
  if(t.hasAttribute('data-ngh')){ var i = +a('data-ngh'); NG.vp.hold[i] = NG.vp.hold[i] ? 0 : 1; sound('chip'); ngR(); return; }
  if(t.hasAttribute('data-ngvb')){ NG.vp.bet = +a('data-ngvb'); NG.vp.res = null; ngR(); return; }
  if(t.hasAttribute('data-ngk')){ var n = +a('data-ngk'), P = NG.keno.picks, j = P.indexOf(n); if(j>=0) P.splice(j,1); else if(P.length<10) P.push(n); else { NG.err = 'Up to 10 numbers.'; } NG.keno.res = null; ngR(); return; }
  if(t.hasAttribute('data-ngpr')){ NG.pl.rows = +a('data-ngpr'); ngR(); return; }
  if(t.hasAttribute('data-ngpk')){ NG.pl.risk = a('data-ngpk'); ngR(); return; }
  if(t.hasAttribute('data-ngsc')){ NG.sc.id = a('data-ngsc'); NG.sc.off = false; NG.sc.t = null; NG.sc.done = false; ngR(); return; }
  if(t.hasAttribute('data-ngrh')){ rcBet(+a('data-ngrh')); return; }
  if(t.hasAttribute('data-ngvt')){ NG.vs.theme = a('data-ngvt'); sound('chip'); ngR(); return; }
  if(t.hasAttribute('data-ngvsb')){ NG.vs.bet = +a('data-ngvsb'); ngR(); return; }
  if(t.hasAttribute('data-ngbuy')){ sixBuy(+a('data-ngbuy')); return; }
  var c = a('data-ng');
  if(NG_CLICK2[NG.game]) NG_CLICK2[NG.game](c, t);   // Mines, Tower Climb, Dice and the new tables: src/run-ui.js
  else if(c==='bacdeal') bacDeal(); else if(c==='bacclear'){ NG.bac.bets = {}; ngR(); }
  else if(c==='sbroll') sbRoll(); else if(c==='sbclear'){ NG.sb.bets = {}; ngR(); }
  else if(c==='vpdeal') vpDeal(); else if(c==='vpdraw') vpDraw();
  else if(c==='kplay') kenoPlay(); else if(c==='kclear'){ NG.keno.picks = []; NG.keno.res = null; ngR(); }
  else if(c==='kquick'){ var q = []; while(q.length < (NG.keno.picks.length||8)){ var x = 1 + Math.floor(Math.random()*80); if(q.indexOf(x)<0) q.push(x); } NG.keno.picks = q; NG.keno.res = null; sound('chip'); ngR(); }
  else if(c==='hlstart') hiloCall({act:'start', bet:ngBet('hilo')}); else if(c==='hlhi') hiloCall({act:'guess', dir:'hi'}); else if(c==='hllo') hiloCall({act:'guess', dir:'lo'}); else if(c==='hlskip') hiloCall({act:'skip'}); else if(c==='hlcash') hiloCall({act:'cash'});
  else if(c==='pldrop') plDrop();
  else if(c==='plrows' || c==='plrisk'){ var PO = c==='plrows' ? GM.PLINKO.ROWS : GM.PLINKO.RISK, pk = c==='plrows' ? 'rows' : 'risk'; if(!NG.pl.balls.length){ NG.pl[pk] = PO[(PO.indexOf(NG.pl[pk])+1) % PO.length]; sound('chip'); ngR(); } }
  else if(c==='sixspin') sixSpin(); else if(c==='sixclear'){ NG.six.bets = {}; ngR(); }
  else if(c==='sixgrand'){ CP.modal = null; cRenderModal(); if(typeof czPick==='function' && typeof CZ!=='undefined'){ CZ.sheet='wheel'; CP.spin=null; czRender(); } else { CP.modal='wheel'; CP.spin=null; cRenderModal(); } }
  else if(c==='rnfire') rnFire(); else if(c==='sk6fire') sk6Fire(); else if(c==='pudrop') puDrop(); else if(c==='cwgrab') cwGrab(); else if(c==='bgbuy') bgBuy(+a('data-k'), 100); else if(c==='cdbuy') cdBuy(); else if(c==='arstart') arStart(); else if(c==='stbuy') stBuy(); else if(c==='sibuy') siBuy(); else if(c==='trdo') trDo(a('data-k')); else if(c==='dudo') duDo(a('data-k')); else if(c==='shdo') shDo(a('data-k')); else if(c==='phdo') phDo(a('data-k')); else if(c==='phsel') phPick(+a('data-k')); else if(c==='sifill') siFill(); else if(c==='sistep') siStep(+a('data-k')); else if(c==='crbuy') crBuy(); else if(c==='pebuy') peBuy(); else if(c==='pefill') peFill(+a('data-k')); else if(c==='pewalk') peWalk(+a('data-k')); else if(c==='sugo') suGo(); else if(c==='sufill') suFill(+a('data-k')); else if(c==='crfill') crFill(+a('data-k')); else if(c==='crtest') crTest(+a('data-k')); else if(c==='crdrive') crDrive(+a('data-k')); else if(c==='stfill') stFill(+a('data-k')); else if(c==='aubid') auBid(); else if(c==='aufill') auFill(); else if(c==='auwear') auWear(a('data-k')); else if(c==='cdfill') cdFill(+a('data-k'));
  else if(c==='scbuy') scBuy(); else if(c==='screveal'){ document.querySelectorAll('.scfoil').forEach(function(cv){ cv.style.transition='opacity .4s'; cv.style.opacity='0'; }); setTimeout(scDone, 420); }
  else if(c==='vsspin') vsSpin(); else if(c==='vspay'){ NG.vs.pays = !NG.vs.pays; ngR(); }
  else if(c==='crbet') crBet(); else if(c==='crout') crOut(); else if(c==='crauto'){ var AU = [0, 1.5, 2, 3, 5, 10], ai = AU.indexOf(NG.cr.auto); NG.cr.auto = AU[(ai+1) % AU.length]; ngR(); }
});
document.addEventListener('change', function(e){ var t = e.target; if(!t || CP.modal!=='ng') return;
  if(t.id==='ngStake'){ var k = t.getAttribute('data-k'), v = Math.max(10, Math.round(+String(t.value).replace(/[^0-9.]/g,'') || 0)); if(k==='cr') NG.cr.amt = v; else NG[k].bet = v; ngR(); }
  if(t.id==='crAuto'){ var av = parseFloat(t.value); NG.cr.auto = av >= 1.01 ? av : 0; } });
document.addEventListener('keydown', function(e){
  if(CP.modal!=='ng' || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return;
  var g = NG.game;
  if(g==='claw' && /^Arrow/.test(e.code)){ e.preventDefault(); var Cc = window.FELT_CASINO; if(Cc && Cc.clawNudge6) Cc.clawNudge6(e.code==='ArrowLeft' ? -0.12 : e.code==='ArrowRight' ? 0.12 : 0, e.code==='ArrowUp' ? -0.12 : e.code==='ArrowDown' ? 0.12 : 0); return; }
  if(e.code==='Space'){ e.preventDefault();
    if(g==='vpoker'){ if(NG.busy) return; if(NG.vp.phase==='draw') vpDraw(); else vpDeal(); }
    else if(g==='plinko') plDrop();
    else if(g==='pusher') puDrop();
    else if(g==='claw') cwGrab();
    else if(g==='vslot'){ vsSpin(); }
    else if(g==='crash'){ var b = document.querySelector('[data-ng="crout"],[data-ng="crbet"]'); if(b && !b.disabled) b.click(); } }
  if(g==='vpoker' && NG.vp.phase==='draw' && !NG.busy && /^Digit[1-5]$/.test(e.code)){ var i = +e.code.slice(5) - 1; NG.vp.hold[i] = NG.vp.hold[i]?0:1; sound('chip'); ngR(); }
});

/* ---------------- Baccarat, Sic Bo, the Money Wheel and the arcade machines with real chips (Dec 22) ----------------
   Clicking the 3D table sits you at it: chips on the rail, drag them onto the cloth's spots. The panel docks to the side
   and its own buttons still work (bets that aren't printed on the cloth, like the pairs or odd/even, stay in the panel). */
var NG3 = { d3: null, paid: null, resolving: false };
var NG3_ON = { six: function(k){ return GM.SIX.SYMS.indexOf(k)>=0; }, baccarat: function(k){ return /^(player|banker|tie|ppair|bpair)$/.test(k); }, sicbo: function(k){ return GM.sbValid(k); } };
// machines take one bet from a chip tray; it goes into the machine when you play and a win pours back out
var NG3M = { claw: {k:'cw', max:GM.CLAW.MAX}, pusher: {k:'pu', max:GM.PUSHER.MAX}, plinko: {k:'pl', max:GM.PLINKO.MAX}, hilo: {k:'hilo', max:GM.HILO.MAX}, keno: {k:'keno', max:GM.KENO.MAX}, vpoker: {k:'vp', max:GM.VP.BETS[GM.VP.BETS.length-1]}, scratch: {k:'sc'}, crash: {k:'cr', max:GM.CRASH.MAX} };
var NG3_HINT = { crash: 'Drag chips onto BET, get on board, then cash out before it blows', claw: 'Drag chips onto BET, tap a toy, then press GRAB', pusher: 'Drag chips onto BET. Each coin costs that much', baccarat: 'Drag chips onto the cloth, then press DEAL on the table', sicbo: 'Drag chips onto any box, then press ROLL on the table', six: 'Drag chips onto a symbol, then spin', plinko: 'Drag chips onto BET. Each drop costs that much', hilo: 'Drag chips onto BET. They grow with every right guess', keno: 'Drag chips onto BET, then pick your numbers', vpoker: 'Drag chips onto BET, then deal', scratch: 'Drop a chip on a ticket and its price is counted out' };
function ng3Bets(g){ return g==='dragontiger' ? NG.dt.bets : g==='baccarat' ? NG.bac.bets : g==='six' ? NG.six.bets : NG.sb.bets; }
function ng3Res(g){ return g==='dragontiger' ? NG.dt.res : g==='baccarat' ? NG.bac.res : g==='six' ? NG.six.res : NG.sb.res; }
function ng3Key(){ return NG3.d3 && NG3M[NG3.d3] ? NG3M[NG3.d3].k : null; }
function ng3Off(){ return NG3.d3==='scratch' && !!NG.sc.off; }
function ngShort(v, min){ return v < (min||10) || v > ngBank(); }
function ng3Chips(g){ var C = window.FELT_CASINO; return NG3.d3===g && C && C.chips && C.chips.on ? C.chips : null; }
function ng3Feed(g){ var c = ng3Chips(g); if(c) c.feed(); }
function ng3Won(g, n){ var c = ng3Chips(g); if(c && n > 0) c.pay(n); }
// a bet that stayed out on the felt (Hi-Lo) is paid or swept
function ng3End(g, back, spots){ var c = ng3Chips(g); if(!c || c.busy) return; NG3.resolving = true; var fin = function(){ NG3.resolving = false; ng3Sync(g); }; c.resolve(spots || {bet: back}).then(fin, fin); }
function ng3Live(g){ return g==='crash' ? crAboard() : NG_LIVE2[g] ? NG_LIVE2[g]() : g==='vpoker' ? NG.vp.phase==='draw' : g==='hilo' ? !!NG.hilo.run : g==='keno' ? NG.busy : g==='scratch' ? !!(NG.sc.t && !NG.sc.done) : false; }
// what's lying on the tray for the next game (nothing if you can't afford it)
function ng3Laid(g){ var v = g==='scratch' ? (NG.sc.off ? 0 : GM.SCRATCH.BY[NG.sc.id].price) : Math.round(NG[NG3M[g].k].bet||0); return v > ngBank() ? 0 : v; }
function crAboard(){ var C = NG.cr; return !!(C.mine && C.st && C.mine.id === C.st.id && C.st.phase !== 'end' && !(C.paid && C.paid.id === C.st.id)); }
function ng3MBet(g, k, v){
  if(ng3Live(g)) return false;
  var o = NG[NG3M[g].k];
  if(g==='scratch'){
    if(v < 0) o.off = true;
    else { if(GM.SCRATCH.BY[k].price > ngBank()){ toast('Not enough chips for that ticket.'); return false; } o.id = k; o.off = false; o.t = null; o.done = false; }
  } else {
    var nx = Math.max(0, ng3Laid(g) + v);
    if(v > 0 && nx > ngBank()){ toast('Not enough chips for that.'); return false; }
    if(v > 0 && nx > NG3M[g].max){ toast('The most you can bet here is '+fmt(NG3M[g].max)+'.'); return false; }
    o.bet = nx; if(g!=='plinko' && g!=='pusher' && g!=='claw') o.res = null;
  }
  NG.err = ''; sound('chip'); ngR(); return true;
}
function ng3MSync(g, c){
  if(g==='crash' && crAboard()){ c.bets({bet: Math.max(NG.cr.mine.amt, Math.floor(NG.cr.mine.amt * crNow()))}); if(!NG.busy) c.stacks(ngBank()); return; }   // your chips grow with the rocket
  if(ng3Live(g)){ var R = NG[NG3M[g].k].run; c.bets(NG_BETS2[g] ? NG_BETS2[g](R) : R && R.mult ? {bet: Math.floor(R.bet*R.mult)} : {}); if(!NG.busy) c.stacks(ngBank()); return; }
  if(NG.busy) return;   // the bet just went in; wait for the answer
  var v = ng3Laid(g), on = {}; if(v) on[g==='scratch' ? NG.sc.id : 'bet'] = v;
  c.bets(on); c.stacks(ngBank() - v);
}
function ng3Open(g, ud){
  if(g==='race') return rc3Open(); if(g==='rain') return rn3Open(); if(g==='sky') return sk6Open(); if(g==='card') return cd3Open(); if(g==='statue') return st3Open(); if(g==='sign') return si3Open(); if(g==='show') return sh3Open(); if(g==='tour') return tr3Open(); if(g==='duel') return du3Open(); if(g==='pent'||g==='decor') return ph3Open(g); if(g==='cars') return cr3Open(); if(g==='pets') return pe3Open(); if(g==='studio') return su3Open(); if(g==='auction') return au3Open(); if(g==='bingo') return bg3Open(); if(g==='bank') return bk3Open(); if(g==='stocks') return ex3Open(); if(g==='sports') return sp3Open();
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.paid = null; NG3.resolving = false;
  var free = g==='trophy' || g==='stacker' || g==='toss' || g==='hoops' || g==='roller' || g==='shoot' || g==='liar' || g==='moles' || g==='air' || g==='pool' || g==='light'; if(g==='shoot' || g==='liar' || g==='roller' || g==='hoops' || g==='moles' || g==='air' || g==='pool' || g==='light'){ AR.on = false; AR.msg = ''; }
  if(g==='crash'){ if(!NG.cr.dock || !C || !C.boDesk || !C.chips || !C.boDesk({onBet: function(k, v){ return ng3Bet(g, k, v); }, onAct: tbPlatePress, onTap: ng3Tap, sound: sound})) return false; NG3.d3 = g; return true; }
  if(!(NG3_ON[g] || NG3M[g] || free) || !C || !C.cpFocus || !C.cpChips || !C.chips) return false;
  if(!C.cpFocus(g, true, ud)) return false;
  if(!C.cpChips(g, {onBet: function(k, v){ return ng3Bet(g, k, v); }, onAct: tbPlatePress, onTap: ng3Tap, sound: sound})){ C.cpFocus(g, false); return false; }
  if(g==='sicbo' && C.sbDice) C.sbDice.hold = true;
  if(free && C.g6) C.g6(g, SK);
  if(C.g6 && NG3M[g]) C.g6(g, NG[NG3M[g].k]);
  NG3.d3 = g; NG3.paid = NG3M[g] ? null : ng3Res(g);   // a finished round from before stays paid
  return true;
}
function ng3Close(){ if(!NG3.d3) return; var C = window.FELT_CASINO; if(C && C.g6) C.g6(NG3.d3, null); if(C && C.sbDice) C.sbDice.hold = false; if(C && C.chips) C.chips.close(); if(C && C.cpFocus) C.cpFocus(null, false); NG3.d3 = null; }
function ng3Bet(g, k, v){
  if(NG.busy || NG3.resolving) return false;
  if(NG3M[g]) return ng3MBet(g, k, v);
  var B = ng3Bets(g), nx = Math.max(0, (B[k]||0) + v);
  if(g==='baccarat' && v > 0 && ((k==='player' && B.banker) || (k==='banker' && B.player))){ toast('Pick Player or Banker, not both.'); return false; }
  if(g==='dragontiger' && v > 0 && ((k==='dragon' && B.tiger) || (k==='tiger' && B.dragon))){ toast('Pick Dragon or Tiger, not both.'); return false; }
  if(v > 0 && ngTotal(B) + v > ngBank()){ toast('Not enough chips for that.'); return false; }
  if(nx) B[k] = nx; else delete B[k];
  NG.err = ''; sound('chip'); ngR(); return true;
}
// baccarat's cards on the cloth: Player's box on the left, Banker's on the right, in the order they were dealt
function ng3Cards(C){
  var B = NG.bac, d = B.res && B.res.deal, n = B.shown, L = []; if(!C.cpCards) return;
  if(d){ var np = n>=5 ? 3 : [0,1,1,2,2][n], nb = n>=6 ? 3 : [0,0,1,1,2,2][n];
    d.P.slice(0, np).forEach(function(c, i){ L.push({id:'bp'+B.n+'_'+i, c:c, x:-0.8+(i-1)*0.26, z:-0.33, up:true, deal:true}); });
    d.B.slice(0, nb).forEach(function(c, i){ L.push({id:'bb'+B.n+'_'+i, c:c, x:0.8+(i-1)*0.26, z:-0.33, up:true, deal:true}); }); }
  C.cpCards(L);
}
// Hi-Lo and Draw Poker: the cards lie on the felt in front of you
function ng3Table(g, C){
  if(!C.cpCards) return; var L = [], i;
  if(g==='hilo'){ var H = NG.hilo, run = H.run, res = H.res, n = run ? run.steps||0 : -1;
    if(run){ var tr = (run.trail||[]).slice(-8); tr.forEach(function(c, j){ var last = j===tr.length-1 && c.r===run.card.r && c.s===run.card.s; if(!last) L.push({id:'ht'+run.trail.length+'_'+(run.trail.length-tr.length+j), c:c, x:-1.0+j*0.17, z:0.3, up:true, s:0.7}); }); L.push({id:'hc'+run.trail.length+'_'+run.card.r+run.card.s, c:run.card, x:0, z:0.62, up:true, deal:true, s:1.5}); L.push({id:'hn', c:null, x:0.62, z:0.62, up:false, s:1.5}); }
    else if(res && res.next) L.push({id:'hl'+res.next.r+res.next.s, c:res.next, x:0, z:0.62, up:true, deal:true, s:1.5});
  } else { var V = NG.vp; if(V.hand) for(i=0;i<5;i++) L.push({id:'v'+i+'_'+V.hand[i].r+V.hand[i].s, c:V.hand[i], x:(i-2)*0.29, z:V.hold[i] ? 0.66 : 0.56, up:true, deal:true, d:i*90, s:1.15}); }
  C.cpCards(L.length ? L : []);
}
// a tap on a real piece (a Keno tile, a card) presses the matching button; test = only ask whether there's something there
function ng3Tap(sel, test){ var b = document.querySelector('#cmodal '+sel+':not([disabled])'); if(!b) return false; if(!test) b.click(); return true; }
function ng3Sync(g){
  var C0 = window.FELT_CASINO; if(NG3.d3!==g || !C0 || !C0.chips || !C0.chips.on) return;
  if(g==='race'){ rc3Sync(); return; } if(g==='rain'){ rn3Sync(); return; } if(g==='sky'){ sk6Sync(); return; } if(g==='card'){ cd3Sync(); return; } if(g==='statue'){ st3Sync(); return; } if(g==='sign'){ si3Sync(); return; } if(g==='show'){ sh3Sync(); return; } if(g==='tour'){ tr3Sync(); return; } if(g==='duel'){ du3Sync(); return; } if(g==='pent'||g==='decor'){ ph3Sync(); return; } if(g==='cars'){ cr3Sync(); return; } if(g==='pets'){ pe3Sync(); return; } if(g==='studio'){ su3Sync(); return; } if(g==='auction'){ au3Sync(); return; } if(g==='bingo'){ bg3Sync(); return; } if(g==='bank'){ bk3Sync(); return; } if(g==='stocks'){ ex3Sync(); return; } if(g==='sports'){ sp3Sync(); return; }
  if(g==='baccarat') ng3Cards(C0); else if(NG_CARDS2[g]) C0.cpCards && C0.cpCards(NG_CARDS2[g]()); else if(g==='hilo' || g==='vpoker') ng3Table(g, C0);
  ng3SyncChips(g);
  if(C0.chips.acts) C0.chips.acts(NG3.resolving || C0.chips.busy ? [] : tbPlatesFor());
}
function ng3SyncChips(g){
  var C = window.FELT_CASINO; if(NG3.d3!==g || !C || !C.chips || !C.chips.on || C.chips.busy || NG3.resolving) return;
  if(g==='trophy' || g==='stacker' || g==='toss' || g==='shoot' || g==='liar' || g==='roller' || g==='hoops' || g==='moles' || g==='air' || g==='pool' || g==='light') return;
  if(NG3M[g]) return ng3MSync(g, C.chips);
  var B = ng3Bets(g), on = {}, k; for(k in B) if(B[k] > 0 && NG3_ON[g](k)) on[k] = B[k];
  var res = ng3Res(g), done = res && !NG.busy && (g!=='baccarat' || NG.bac.shown >= 9);
  if(done && res!==NG3.paid){
    // the round is over: each spot gets what it paid (from the same rules the server uses), the rest is swept
    NG3.paid = res; NG3.resolving = true;
    var st = g==='dragontiger' ? dtLines(on, res.deal) : g==='six' ? {lines: on[res.sym] ? [{k:res.sym, back:res.back}] : []} : GM && (g==='baccarat' ? GM.bacSettle(on, res.deal) : GM.sbSettle(on, res.dice)), pay = {};
    for(k in on) pay[k] = 0; if(st && st.lines) st.lines.forEach(function(l){ pay[l.k] = l.back; });
    var fin = function(){ NG3.resolving = false; ng3Sync(g); };
    C.chips.resolve(pay).then(fin, fin); return;
  }
  if(NG.busy){ C.chips.stacks(ngBank()); return; }
  C.chips.bets(on); C.chips.stacks(Math.max(0, ngBank() - ngTotal(B)));
}
