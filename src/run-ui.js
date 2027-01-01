/* =====================================================================================================
   Mines, Tower Climb and Dice: the panels (Dec 24). The pieces are in src/mines6.js; the rules in src/games.js.
   Everything a player can do is a button here first, and the 3D piece presses the same button.
   ===================================================================================================== */
Object.assign(NG, { mi: { bet: 100, m: 3, run: null, res: null }, tw: { bet: 100, lv: 'medium', run: null, res: null, seen: {} }, di: { bet: 100, cut: 50, over: true, res: null, last: [] }, dt: { bets: {}, res: null, n: 0, shown: 0, road: [] }, ms: { bet: 100, run: null, res: null, n: 0 } });
NG3_ON.dragontiger = function(k){ return /^(dragon|tiger|tie|suited)$/.test(k); };
Object.assign(NG_NAMES, { mines: 'Mines', tower: 'Tower Climb', dice: 'Dice', dragontiger: 'Dragon Tiger', mstud: 'Mississippi Stud' });
Object.assign(NG_BLURB, { dragontiger: 'One card each \u00b7 high card wins', mstud: 'Two cards, three streets \u00b7 a pair of jacks pays', mines: 'Turn tiles for gems \u00b7 one bomb ends it \u00b7 cash out any time', dice: 'Four ten-sided dice, one number \u00b7 pick your odds', tower: 'Eight floors of doors \u00b7 pick a good one on each \u00b7 cash out any time' });
Object.assign(NG3M, { vslot: {k:'vs', max:50000}, mines: {k:'mi', max:GM.MINES.MAX}, tower: {k:'tw', max:GM.TOWER.MAX}, dice: {k:'di', max:GM.DICE.MAX}, mstud: {k:'ms', max:GM.MS.MAX} });
Object.assign(NG3_HINT, { vslot: 'Drag chips onto BET, then press SPIN', dragontiger: 'Drag chips onto the cloth, then press DEAL on the table', mstud: 'Drag chips onto ANTE, press DEAL, then bet or fold', mines: 'Drag chips onto BET, press START, then tap the tiles', dice: 'Drag chips onto BET, slide the gold arrow, then press ROLL', tower: 'Drag chips onto BET, press START, then tap a gold door' });
var NG_HTML2 = {}, NG_CLICK2 = {}, NG_PEEK2 = {}, NG_LIVE2 = {}, NG_BETS2 = {}, NG_CARDS2 = {};
function runVal(R){ return '<div class="hlval"><div><small>STAKE</small><b>'+fmt(R.bet)+'</b></div><div><small>MULTIPLIER</small><b class="cgold">'+R.mult.toFixed(2)+'×</b></div><div><small>'+(R.next ? 'NEXT' : 'TOP')+'</small><b>'+(R.next ? R.next.toFixed(2)+'×' : '–')+'</b></div></div>'; }
function runCash(R, key, any){ var v = Math.floor(R.bet*R.mult); return '<button class="btn gold" data-ng="'+key+'"'+(NG.busy||!any?' disabled':'')+'>Cash out · '+fmt(v)+'</button>'; }
// one call of a game you can stop at any time: start, pick, cash
function runCall(g, api, arg, title){
  var o = NG[NG3M[g].k], bet = o.run ? o.run.bet : ngBet(NG3M[g].k); if(NG.busy) return Promise.resolve(); NG.busy = true; NG.err = ''; ngR();
  return cCall(api, arg).then(function(r){
    NG.busy = false; if(r.bank!=null) ngSetBank(r.bank);
    if(arg.act==='start'){ o.run = r.run; o.res = null; sound('chip'); }
    else if(r.run){ o.run = r.run; o.last = r; sound('chip'); if(r.run.mult > 1) winPop(r.run.mult.toFixed(2)+'×', 350); }
    else { r.bet = bet; o.run = null; o.res = r; var back = r.back||0; ng3End(g, back); if(back){ ngCelebrate(back - bet, title, r.mult.toFixed(2)+'× · +'+fmt(back - bet)); } ngRefresh(); }
    ngR();
  }).catch(ngFail);
}

/* ---------------- Mines ---------------- */
var MI_N = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 20, 22, 24];
NG_HTML2.mines = function(){
  var S = NG.mi, R = S.run, E = S.res, m = R ? R.mines : S.m, h = '<div class="migrid">', pk = R ? R.picked : E ? E.picked||[] : [];
  for(var i=0;i<25;i++){ var gem = pk.indexOf(i)>=0, bomb = E && E.lay && E.lay.indexOf(i)>=0; h += '<button class="mit'+(gem?' g':'')+(bomb?' b':'')+(E && E.tile===i && E.boom?' x':'')+'" data-ngmi="'+i+'"'+(!R||NG.busy||gem?' disabled':'')+' aria-label="Tile '+(i+1)+'"></button>'; }
  h += '</div>';
  if(R) h += runVal(R)+'<div class="hint">'+(R.picked.length ? R.picked.length+' gem'+(R.picked.length>1?'s':'')+' in the cart. '+(25-m-R.picked.length)+' left.' : m+' bomb'+(m>1?'s are':' is')+' under the tiles. Turn one over.')+'</div><div class="cbtns">'+runCash(R, 'micash', R.picked.length)+'</div>';
  else {
    if(E) h += E.boom ? '<div class="ngloss">Boom. '+(E.picked.length ? E.picked.length+' gem'+(E.picked.length>1?'s':'')+' lost' : 'First tile')+netTag(-E.bet)+'</div>' : ngWinLine(E.back, E.bet, E.picked.length+' gem'+(E.picked.length>1?'s':'')+' at '+E.mult.toFixed(2)+'×');
    h += ngStake('mi')+'<div class="cbtns"><button class="btn ghost" data-ng="miless"'+(NG.busy||S.m<=1?' disabled':'')+'>Fewer · bombs</button><button class="btn gold" data-ng="mistart"'+(NG.busy||ngShort(ngBet('mi'))?' disabled':'')+'>'+(ngBet('mi')?'Start · '+m+' bomb'+(m>1?'s':''):'Put chips on BET')+'</button><button class="btn ghost" data-ng="mimore"'+(NG.busy||S.m>=24?' disabled':'')+'>More · bombs</button></div>';
  }
  return h+'<p class="fine">25 tiles, 1 to 24 bombs. First gem with '+m+' bomb'+(m>1?'s':'')+' pays '+GM.minesMult(m, 1).toFixed(2)+'×. More bombs pay more. Returns 97% over time.</p>';
};
NG_PEEK2.mines = function(){ return cCall('g.mines', {act:'peek'}).then(function(r){ NG.mi.run = r.run; NG.mi.res = null; ngR(); }); };
NG_LIVE2.mines = function(){ return !!NG.mi.run; };
NG_CLICK2.mines = function(c, t){
  var S = NG.mi, i = MI_N.indexOf(S.m);
  if(t.hasAttribute('data-ngmi')) runCall('mines', 'g.mines', {act:'pick', tile:+t.getAttribute('data-ngmi')}, 'Mines');
  else if(c==='mistart') runCall('mines', 'g.mines', {act:'start', bet:ngBet('mi'), mines:S.m}, 'Mines');
  else if(c==='micash') runCall('mines', 'g.mines', {act:'cash'}, 'Mines');
  else if(c==='miless' || c==='mimore'){ S.m = MI_N[Math.max(0, Math.min(MI_N.length-1, i+(c==='mimore'?1:-1)))]; S.res = null; sound('chip'); ngR(); }
};

/* ---------------- Tower Climb ---------------- */
var TW_LV = ['easy', 'medium', 'hard', 'expert'];
function twOdds(lv){ var L = GM.TOWER.LV[lv]; return L[0]+' doors, '+L[1]+' trap'+(L[1]>1?'s':''); }
NG_HTML2.tower = function(){
  var S = NG.tw, R = S.run, E = S.res, lv = R ? R.lv : S.lv, n = GM.TOWER.LV[lv][0], path = R ? R.path : E ? E.path||[] : [], h = '<div class="twlist">';
  for(var f=7;f>=0;f--) h += '<div class="twf'+(R && f===path.length?' on':'')+(f<path.length?' done':'')+(E && E.trap && f===path.length?' bad':'')+'"><span>Floor '+(f+1)+'</span><b>'+GM.towerMult(lv, f+1).toFixed(2)+'×</b></div>';
  h += '</div>';
  if(R){ h += '<div class="twdoors">'; for(var d=0;d<n;d++) h += '<button data-ngtw="'+d+'"'+(NG.busy?' disabled':'')+'>Door '+(d+1)+'</button>'; h += '</div>'+runVal(R)+'<div class="cbtns">'+runCash(R, 'twcash', R.floor)+'</div>'; }
  else {
    if(E) h += E.trap ? '<div class="ngloss">Bonk. The glove got you on floor '+(path.length+1)+netTag(-E.bet)+'</div>' : ngWinLine(E.back, E.bet, (E.top ? 'You reached the top' : 'Floor '+path.length)+' at '+E.mult.toFixed(2)+'×');
    h += ngStake('tw')+'<div class="cbtns"><button class="btn gold" data-ng="twstart"'+(NG.busy||ngShort(ngBet('tw'))?' disabled':'')+'>'+(ngBet('tw')?'Start · '+fmt(ngBet('tw')):'Put chips on BET')+'</button><button class="btn ghost" data-ng="twlv"'+(NG.busy?' disabled':'')+'>'+lv.charAt(0).toUpperCase()+lv.slice(1)+' · '+twOdds(lv)+'</button></div>';
  }
  return h+'<p class="fine">'+twOdds(lv)+' on every floor. Each good door raises the multiplier. Returns 97% over time.</p>';
};
NG_PEEK2.tower = function(){ return cCall('g.tower', {act:'peek'}).then(function(r){ NG.tw.run = r.run; NG.tw.res = null; NG.tw.seen = {}; if(r.run) NG.tw.lv = r.run.lv; ngR(); }); };
NG_LIVE2.tower = function(){ return !!NG.tw.run; };
NG_CLICK2.tower = function(c, t){
  var S = NG.tw;
  if(t.hasAttribute('data-ngtw')){ var f = S.run ? S.run.floor : 0; S.last = null; runCall('tower', 'g.tower', {act:'pick', door:+t.getAttribute('data-ngtw')}, 'Tower Climb').then(function(){ if(S.run && S.last && S.last.traps) S.seen[f] = S.last.traps; }); }
  else if(c==='twstart'){ S.seen = {}; runCall('tower', 'g.tower', {act:'start', bet:ngBet('tw'), lv:S.lv}, 'Tower Climb'); }
  else if(c==='twcash') runCall('tower', 'g.tower', {act:'cash'}, 'Tower Climb');
  else if(c==='twlv'){ S.lv = TW_LV[(TW_LV.indexOf(S.lv)+1)%4]; S.res = null; S.seen = {}; sound('chip'); ngR(); }
};

/* ---------------- Dice ---------------- */
// the cut is a whole number: "over" wins from it up, "under" wins below it, so the chance is always a round percent
function diT(){ var S = NG.di; return S.over ? Math.round((S.cut-0.01)*100)/100 : S.cut; }
function diSay(){ return NG.di.over ? NG.di.cut+' or higher' : 'under '+NG.di.cut; }
window.diAim = function(v){ var S = NG.di, n = Math.max(2, Math.min(98, Math.round(v))); if(NG.busy || CP.modal!=='ng' || NG.game!=='dice') return false; if(n!==S.cut){ S.cut = n; S.res = null; sound('chip'); ngR(); } return true; };
NG_HTML2.dice = function(){
  var S = NG.di, E = S.res, show = E && !NG.busy, ch = S.over ? 100-S.cut : S.cut, m = GM.diceMult(diT(), S.over), h = '<div class="dinum'+(show ? (E.win?' w':' l') : '')+'">'+(show ? (E.roll<10?'0':'')+E.roll.toFixed(2) : NG.busy ? '\u2022\u2022.\u2022\u2022' : '00.00')+'</div>';
  h += '<div class="dirow"><input id="diCut" type="range" min="2" max="98" step="1" value="'+S.cut+'"'+(NG.busy?' disabled':'')+' class="'+(S.over?'o':'u')+'" style="--c:'+S.cut+'%" aria-label="Winning line"></div>';
  h += '<div class="hlval"><div><small>YOU WIN ON</small><b>'+diSay()+'</b></div><div><small>CHANCE</small><b>'+ch+'%</b></div><div><small>PAYS</small><b class="cgold">'+m.toFixed(2)+'×</b></div></div>';
  if(show) h += ngWinLine(E.back, E.bet, E.win ? 'Rolled '+E.roll.toFixed(2) : 'Rolled '+E.roll.toFixed(2)+'. Not this time');
  if(S.last.length) h += '<div class="dilast">'+S.last.map(function(x){ return '<i class="'+(x[1]?'w':'')+'">'+x[0].toFixed(2)+'</i>'; }).join('')+'</div>';
  h += ngStake('di')+'<div class="cbtns"><button class="btn gold" data-ng="diroll"'+(NG.busy||ngShort(ngBet('di'))?' disabled':'')+'>'+(ngBet('di')?'Roll · '+fmt(ngBet('di')):'Put chips on BET')+'</button><button class="btn ghost" data-ng="diflip"'+(NG.busy?' disabled':'')+'>'+(S.over?'Over':'Under')+' · '+diSay()+'</button></div>';
  return h+'<p class="fine">The four dice are the tens, ones, tenths and hundredths of one number from 0.00 to 99.99. Every setting returns 99% over time.</p>';
};
function diRoll(){
  var S = NG.di, bet = S.bet = ngBet('di'); if(NG.busy || ngShort(bet)) return; ng3Feed('dice'); NG.busy = true; NG.err = ''; S.res = null; ngR();
  cCall('g.dice', {bet:bet, target:diT(), over:S.over}).then(function(r){ ngSetBank(r.bank - r.back); r.bet = bet; S.res = r; sound('chip');
    setTimeout(function(){ NG.busy = false; ngSetBank(r.bank); S.last.unshift([r.roll, r.win]); S.last.length = Math.min(8, S.last.length); if(CP.modal!=='ng' || NG.game!=='dice') return; ng3Won('dice', r.back); if(r.win) ngCelebrate(r.back - bet, 'Dice', r.mult.toFixed(2)+'× · +'+fmt(r.back - bet)); else sound('lose'); ngR(); ngRefresh(); }, 1950);
  }).catch(ngFail);
}
NG_LIVE2.vslot = function(){ return NG.busy; };   // the themed slots: reels in src/vslot6.js, the rest in src/games-ui.js
NG_LIVE2.dice = function(){ return NG.busy; };
NG_CLICK2.dice = function(c){ var S = NG.di; if(c==='diroll') diRoll(); else if(c==='diflip'){ S.over = !S.over; S.cut = 100 - S.cut; S.res = null; sound('chip'); ngR(); } };
document.addEventListener('input', function(e){ if(e.target && e.target.id==='diCut' && CP.modal==='ng' && !NG.busy){ var S = NG.di; S.cut = +e.target.value; S.res = null; e.target.style.setProperty('--c', S.cut+'%'); } });
document.addEventListener('change', function(e){ if(e.target && e.target.id==='diCut' && CP.modal==='ng') ngR(); });
document.addEventListener('keydown', function(e){ if(e.code==='Space' && CP.modal==='ng' && NG.game==='dice' && !(e.target && /INPUT|TEXTAREA|BUTTON/.test(e.target.tagName))) diRoll(); });

/* ---------------- Dragon Tiger ---------------- */
function dtLines(on, d){ var L = []; for(var k in on){ var b = {}; b[k] = on[k]; L.push({k:k, back:GM.dtSettle(b, d).back}); } return {lines:L}; }
function dtSpot(k, label, pays, cls){ var a = NG.dt.bets[k]||0; return '<button class="bacx '+cls+'" data-ngdt="'+k+'"'+(NG.busy?' disabled':'')+'><b>'+label+'</b><small>'+pays+'</small>'+(a?rlChip(a):'')+'</button>'; }
NG_HTML2.dragontiger = function(){
  var S = NG.dt, r = S.res, d = r && r.deal, done = d && !NG.busy, t = ngTotal(S.bets), side = function(k, n, c){ return '<div class="bachand '+(k==='dragon'?'b':'p')+(done && r.win===k?' win':'')+'"><div class="bacname">'+n+'</div><div class="baccards">'+(c ? card(c, {size:'lg', cls:' ngdeal'}) : ghost('lg'))+'</div></div>'; };
  var h = '<div class="bactable">'+side('dragon', 'DRAGON', d && S.shown>0 && d.dragon)+'<div class="bacmid">'+(done ? '<b class="'+(r.win==='tie'?'t':r.win==='dragon'?'b':'p')+'">'+(r.win==='tie'?'TIE':r.win.toUpperCase()+' WINS')+'</b>' : '<span>'+(NG.busy?'Dealing…':'Place your bets')+'</span>')+'</div>'+side('tiger', 'TIGER', d && S.shown>1 && d.tiger)+'</div>';
  if(done) h += ngWinLine(r.back, r.bet, r.back>r.bet ? 'paid '+fmt(r.back) : r.back ? 'Tie: half back, '+fmt(r.back) : '');
  h += '<div class="bacbets dtb">'+dtSpot('dragon','DRAGON','1 to 1','bk')+dtSpot('tie','TIE','11 to 1','ti')+dtSpot('suited','SUITED TIE','50 to 1','pp')+dtSpot('tiger','TIGER','1 to 1','pl')+'</div>'+ngChips();
  h += '<div class="cbtns"><button class="btn gold" data-ng="dtdeal"'+(NG.busy||!t||t>ngBank()?' disabled':'')+'>'+(t?'Deal · '+fmt(t):'Place a bet')+'</button><button class="btn ghost" data-ng="dtclear"'+(NG.busy||!t?' disabled':'')+'>Clear</button></div>';
  h += '<div class="bead">'+S.road.slice(-60).map(function(x){ return '<i class="'+(x==='d'?'b':x==='t'?'p':'t')+'">'+x.toUpperCase()+'</i>'; }).join('')+'</div>';
  return h+'<p class="fine">One card each from eight decks. Aces are low. On a tie, Dragon and Tiger bets get half back. Bets start at 10.</p>';
};
function dtDeal(){
  var S = NG.dt, bets = {}, k; for(k in S.bets) if(S.bets[k]) bets[k] = S.bets[k]; if(NG.busy || !ngTotal(bets)) return;
  NG.busy = true; NG.err = ''; S.res = null; S.shown = 0; sound('chips'); ngR();
  cCall('g.dragontiger', {bets:bets}).then(function(r){ ngSetBank(r.bank - r.back); S.res = r; r.bet = ngTotal(bets); S.n++;
    [250, 850].forEach(function(ms, i){ setTimeout(function(){ S.shown = i+1; sound('chip'); ngR(); }, ms); });
    setTimeout(function(){ NG.busy = false; ngSetBank(r.bank); if(ngTotal(S.bets) > r.bank) S.bets = {}; S.road.push(r.win==='dragon'?'d':r.win==='tiger'?'t':'='); if(S.road.length>120) S.road.shift(); ngCelebrate(r.back - r.bet, 'Dragon Tiger', (r.win==='tie'?'Tie':r.win==='dragon'?'Dragon':'Tiger')+' · +'+fmt(r.back - r.bet)); if(r.back<=r.bet) sound('lose'); ngR(); ngRefresh(); }, 1650);
  }).catch(ngFail);
}
NG_CARDS2.dragontiger = function(){ var S = NG.dt, d = S.res && S.res.deal, L = []; if(d){ if(S.shown>0) L.push({id:'dg'+S.n, c:d.dragon, x:-0.46, z:0.62, up:true, deal:true, s:1.45}); if(S.shown>1) L.push({id:'tg'+S.n, c:d.tiger, x:0.46, z:0.62, up:true, deal:true, s:1.45}); } return L; };
NG_CLICK2.dragontiger = function(c, t){ var S = NG.dt;
  if(t.hasAttribute('data-ngdt')){ var k = t.getAttribute('data-ngdt'); if((k==='dragon' && S.bets.tiger) || (k==='tiger' && S.bets.dragon)){ NG.err = 'Pick Dragon or Tiger, not both.'; ngR(); return; } if(ngTotal(S.bets) + NG.chip > ngBank()){ NG.err = 'Not enough chips for that.'; ngR(); return; } S.bets[k] = (S.bets[k]||0) + NG.chip; sound('chip'); ngR(); }
  else if(c==='dtdeal') dtDeal(); else if(c==='dtclear'){ S.bets = {}; ngR(); } };

/* ---------------- Mississippi Stud ---------------- */
var MS_ST = ['first', 'second', 'third'];
NG_HTML2.mstud = function(){
  var S = NG.ms, R = S.run, E = S.res, all = E && E.cards, hand = R ? R.hand : all ? all.slice(0,2) : [], com = R ? R.shown : all ? all.slice(2) : [], h = '<div class="mshand">', i;
  for(i=0;i<3;i++) h += com[i] ? card(com[i], {size:'lg', cls:' ngdeal'}) : R ? card(null, {size:'lg'}) : ghost('lg'); h += '</div><div class="mshand me">'; for(i=0;i<2;i++) h += hand[i] ? card(hand[i], {size:'lg', cls:' ngdeal'}) : ghost('lg'); h += '</div>';
  if(R){ var n = R.raises.length; h += '<div class="hlval"><div><small>ANTE</small><b>'+fmt(R.ante)+'</b></div><div><small>ON THE TABLE</small><b class="cgold">'+fmt(R.wager)+'</b></div></div><div class="hint">Bet to see the '+MS_ST[n]+' shared card, or fold.</div><div class="cbtns ms4"><button class="btn ghost" data-ng="msfold"'+(NG.busy?' disabled':'')+'>Fold</button>'+[1,2,3].map(function(x){ return '<button class="btn gold" data-ng="msr'+x+'"'+(NG.busy||R.ante*x>ngBank()?' disabled':'')+'>Bet '+x+'× · '+fmt(R.ante*x)+'</button>'; }).join('')+'</div>'; }
  else {
    if(E) h += E.folded ? '<div class="ngloss">Folded.'+netTag(-E.lost)+'</div>' : ngWinLine(E.back, E.wager, E.name);
    h += ngStake('ms')+'<div class="cbtns"><button class="btn gold" data-ng="msdeal"'+(NG.busy||ngShort(ngBet('ms'))?' disabled':'')+'>'+(ngBet('ms')?'Deal · '+fmt(ngBet('ms')):'Put chips on ANTE')+'</button></div>';
  }
  h += '<div class="kpay mspay">'+GM.MS.PAY.map(function(p, k){ return '<div class="'+(E && !E.folded && E.rank===k?'hot':'')+'"><span>'+p[0]+'</span><b>'+(p[1]?p[1]+' to 1':'push')+'</b></div>'; }).join('')+'</div>';
  return h+'<p class="fine">Two cards are yours and three are shared. Before each shared card, bet 1 to 3 times the ante or fold. A pair of jacks or better pays every bet you made.</p>';
};
function msSpots(w, E){ var o = {bet:w.ante}; w.raises.forEach(function(x, i){ o['r'+i] = x; }); if(E) for(var k in o) o[k] = E.back ? Math.round(o[k] * E.back / E.wager) : 0; return o; }
function msCall(arg){
  var S = NG.ms, R = S.run; if(NG.busy) return; NG.busy = true; NG.err = ''; if(arg.act==='deal') S.bet = arg.ante; ngR();
  cCall('g.mstud', arg).then(function(r){
    if(r.run){ NG.busy = false; ngSetBank(r.bank); if(arg.act==='deal'){ S.n++; S.res = null; } S.run = r.run; sound('chip'); ngR(); return; }
    if(r.folded){ NG.busy = false; ngSetBank(r.bank); r.back = 0; r.wager = r.lost; S.run = null; S.res = r; sound('lose'); ng3End('mstud', 0, msSpots(R, r)); ngR(); ngRefresh(); return; }
    // the last bet is in: show the third card first, then pay
    var last = R.ante * arg.x; ngSetBank(r.bank - r.back); S.run = Object.assign({}, R, {raises:R.raises.concat([last]), shown:r.cards.slice(2), wager:R.wager+last}); sound('chip'); ngR(); var full = S.run;
    setTimeout(function(){ NG.busy = false; ngSetBank(r.bank); S.run = null; S.res = r; ng3End('mstud', r.back, msSpots(full, r)); if(r.back>r.wager) ngCelebrate(r.back - r.wager, 'Mississippi Stud', r.name+' · +'+fmt(r.back - r.wager)); else sound(r.back?'chip':'lose'); ngR(); ngRefresh(); }, 1300);
  }).catch(ngFail);
}
NG_PEEK2.mstud = function(){ return cCall('g.mstud', {act:'peek'}).then(function(r){ NG.ms.run = r.run; NG.ms.res = null; if(r.run) NG.ms.bet = r.run.ante; ngR(); }); };
NG_LIVE2.mstud = function(){ return !!NG.ms.run; };
NG_BETS2.mstud = function(R){ return msSpots(R); };
NG_CARDS2.mstud = function(){ var S = NG.ms, R = S.run, E = S.res, all = E && E.cards, hand = R ? R.hand : all ? all.slice(0,2) : [], com = R ? R.shown : all ? all.slice(2) : [], L = [];
  hand.forEach(function(c, i){ L.push({id:'mh'+S.n+i, c:c, x:(i-0.5)*0.32, z:0.95, up:true, deal:true, d:i*160, s:1.25}); }); if(R || all) for(var i=0;i<3;i++) L.push({id:'mc'+S.n+i, c:com[i]||null, x:(i-1)*0.32, z:0.46, up:!!com[i], deal:true, d:340+i*140, s:1.15}); return L; };
NG_CLICK2.mstud = function(c){ if(c==='msdeal') msCall({act:'deal', ante:ngBet('ms')}); else if(c==='msfold') msCall({act:'fold'}); else if(/^msr[123]$/.test(c)) msCall({act:'raise', x:+c[3]}); };

/* ---------------- The Trophy Case (the piece is src/trophy6.js, the list is GM.TROPHIES) ---------------- */
NG.tp = { sel: 0, seen: null };
function tpState(){ return (CP.me && CP.me.trophies) || {v: [], got: []}; }
function tpReady(st){ return GM.TROPHIES.filter(function(t, i){ return st.v[i] >= t.need && st.got.indexOf(t.id) < 0; }); }
window.tpCount = function(st){ var r = tpReady(st).length; return st.got.length+' of '+GM.TROPHIES.length+(r ? ' \u00b7 <b class="cgold">'+r+' to collect</b>' : ''); };
// called whenever your account refreshes: the case shows what you have, and a new one is announced once
window.tpNews = function(st){ var C = window.FELT_CASINO, T = NG.tp; if(C && C.setTrophies) C.setTrophies(st || null); if(!st){ T.seen = null; return; }
  var r = tpReady(st), nw = T.seen && r.filter(function(t){ return !T.seen[t.id]; }); T.seen = T.seen || {}; r.forEach(function(t){ T.seen[t.id] = 1; }); if(nw && nw.length) toast('Trophy earned: '+nw[0].name+'! '+fmt(nw[0].pay)+' chips are waiting at the Trophy Case.'); };
NG_HTML2.trophy = function(){
  var S = NG.tp, st = tpState(), t = GM.TROPHIES[S.sel], v = st.v[S.sel]||0, got = st.got.indexOf(t.id) >= 0, ok = v >= t.need, h = '<p class="ngline"><b class="cgold">'+esc(t.name)+'</b><br>'+esc(t.how)+'. '+(got ? 'It paid you ' : ok ? '<b class="g">Done!</b> Collect your ' : 'Pays ')+fmt(t.pay)+' chips.</p>';
  if(!got && !ok) h += '<div class="tpbar"><i style="width:'+Math.round(v/t.need*100)+'%"></i></div>'+(t.need > 1 ? '<p class="fine tpn">'+fmt(v)+' of '+fmt(t.need)+'</p>' : '');
  h += '<div class="cbtns">'+(ok && !got ? '<button class="btn gold" data-ng="tpget"'+(NG.busy?' disabled':'')+'>Collect \u00b7 '+fmt(t.pay)+'</button>' : '')+'</div>';
  h += '<div class="tpgrid">'+GM.TROPHIES.map(function(q, i){ var g = st.got.indexOf(q.id) >= 0, r = !g && st.v[i] >= q.need; return '<button data-ngtp="'+i+'" class="'+(g?'g':r?'r':'')+(i===S.sel?' on':'')+'">'+esc(q.name)+'</button>'; }).join('')+'</div>';
  return h+'<p class="fine tpn">'+st.got.length+' of '+GM.TROPHIES.length+' collected. Tap a trophy to see how to earn it.</p>';
};
NG_CLICK2.trophy = function(c, t){ var S = NG.tp;
  if(t.hasAttribute('data-ngtp')){ S.sel = +t.getAttribute('data-ngtp'); sound('chip'); ngR(); return; }
  if(c==='tpget' && !NG.busy){ var id = GM.TROPHIES[S.sel].id, C = window.FELT_CASINO; NG.busy = true; ngR(); cCall('comp.trophy', {id: id}).then(function(r){ NG.busy = false; cGotMe(r.me); sound('win'); if(C && C.trophyPop) C.trophyPop(id); toast('+'+fmt(r.pay)+' chips for '+GM.TROPHIES[S.sel].name+'.');
    var next = tpReady(tpState())[0]; ngR(); if(next) setTimeout(function(){ if(NG3.d3==='trophy' && !NG.busy){ S.sel = GM.TROPHIES.indexOf(next); ngR(); } }, 1800); }).catch(ngFail); }
};
NG_PEEK2.trophy = function(){ var r = tpReady(tpState())[0]; if(r) NG.tp.sel = GM.TROPHIES.indexOf(r); return cCall('comp.me').then(function(q){ cGotMe(q); r = tpReady(tpState())[0]; if(r) NG.tp.sel = GM.TROPHIES.indexOf(r); ngR(); }); };
