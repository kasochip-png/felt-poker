/* =====================================================================================================
   Mines, Tower Climb and Dice: the panels (Dec 24). The pieces are in src/mines6.js; the rules in src/games.js.
   Everything a player can do is a button here first, and the 3D piece presses the same button.
   ===================================================================================================== */
Object.assign(NG, { mi: { bet: 100, m: 3, run: null, res: null }, tw: { bet: 100, lv: 'medium', run: null, res: null, seen: {} } });
Object.assign(NG_NAMES, { mines: 'Mines', tower: 'Tower Climb' });
Object.assign(NG_BLURB, { mines: 'Turn tiles for gems \u00b7 one bomb ends it \u00b7 cash out any time', tower: 'Eight floors of doors \u00b7 pick a good one on each \u00b7 cash out any time' });
Object.assign(NG3M, { mines: {k:'mi', max:GM.MINES.MAX}, tower: {k:'tw', max:GM.TOWER.MAX} });
Object.assign(NG3_HINT, { mines: 'Drag chips onto BET, press START, then tap the tiles', tower: 'Drag chips onto BET, press START, then tap a gold door' });
var NG_HTML2 = {}, NG_CLICK2 = {}, NG_PEEK2 = {}, NG_LIVE2 = {};
function runVal(R){ return '<div class="hlval"><div><small>STAKE</small><b>'+fmt(R.bet)+'</b></div><div><small>MULTIPLIER</small><b class="cgold">'+R.mult.toFixed(2)+'×</b></div><div><small>'+(R.next ? 'NEXT' : 'TOP')+'</small><b>'+(R.next ? R.next.toFixed(2)+'×' : '–')+'</b></div></div>'; }
function runCash(R, key, any){ var v = Math.floor(R.bet*R.mult); return '<button class="btn gold" data-ng="'+key+'"'+(NG.busy||!any?' disabled':'')+'>Cash out · '+fmt(v)+'</button>'; }
// one call of a game you can stop at any time: start, pick, cash
function runCall(g, api, arg, title){
  var o = NG[NG3M[g].k], bet = o.run ? o.run.bet : ngBet(NG3M[g].k); if(NG.busy) return Promise.resolve(); NG.busy = true; NG.err = ''; ngR();
  return cCall(api, arg).then(function(r){
    NG.busy = false; if(r.bank!=null) ngSetBank(r.bank);
    if(arg.act==='start'){ o.run = r.run; o.res = null; sound('chip'); }
    else if(r.run){ o.run = r.run; o.last = r; sound('chip'); }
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
    if(E) h += E.boom ? '<div class="ngloss">Boom. '+(E.picked.length ? E.picked.length+' gem'+(E.picked.length>1?'s':'')+' lost' : 'First tile')+'</div>' : ngWinLine(E.back, E.bet, E.picked.length+' gem'+(E.picked.length>1?'s':'')+' at '+E.mult.toFixed(2)+'×');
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
    if(E) h += E.trap ? '<div class="ngloss">Bonk. The glove got you on floor '+(path.length+1)+'</div>' : ngWinLine(E.back, E.bet, (E.top ? 'You reached the top' : 'Floor '+path.length)+' at '+E.mult.toFixed(2)+'×');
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
