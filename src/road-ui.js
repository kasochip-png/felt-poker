/* The Road: what the nine bosses say, and the score as you play them. The 3D part is src/road6.js, the score is kept by the server (comp.road). */
function rdI(){ return CP.me && CP.me.road ? CP.me.road.i|0 : 0; }
function rdBoss(){ return CP.me && window.FELT_GAMES && FELT_GAMES.ROAD[rdI()] || null; }
function rdOn(){ return !!(CP.me && CP.me.road && CP.me.road.on); }
function rdSay(t, ms){ FN.say = t; FN.sayT = Date.now() + (ms||5000); fnPaint(); setTimeout(fnPaint, (ms||5000) + 50); }
// against a boss the machine shows the boss's score to beat, not the day's best
function rdTops(){ var t = CP.me && CP.me.tops, B = rdOn() && rdBoss(), o; if(!B || !B.need) return t; o = Object.assign({}, t); o[B.game] = [B.name, B.need]; return o; }
function rdSet(r){ var C = window.FELT_CASINO; if(!C) return; C.setRoad(r); if(C.setTops) C.setTops(rdTops()); }
function rdGo(){ var C = window.FELT_CASINO; if(C && rdBoss()) C.goTo('boss'); }
function rdPlinth(){ if(rdBoss()) rdGo(); else { toast('You beat the House. Nobody else can say that lightly.'); sound('win'); } }
function rdPress(){
  var C = window.FELT_CASINO, B = rdBoss(); if(!C || !B || RD_BUSY) return; RD_BUSY = 1;
  cCall('comp.road', {}).then(function(r){ CP.me.road = r.road; rdSet(r.road); rdSay('<b class="cgold">'+esc(B.name)+':</b> '+esc(B.hi), 5200); sound('chip');
    setTimeout(function(){ RD_BUSY = 0; if(!CP.modal && !CZ.sheet) C.roadPlay(); }, 1900);
  }).catch(function(e){ RD_BUSY = 0; toast(e && e.message || 'Try again.'); });
}
var RD_BUSY = 0, RD_Q = [];
// a result waits for the reels, cards or dice to finish, so the score never gives the ending away
function rdShow(){
  if(!RD_Q.length) return; var q = RD_Q[0]; if(Date.now() < q.t || (typeof NG!=='undefined' && NG.busy && Date.now() < q.t + 12000)){ setTimeout(rdShow, 250); return; } RD_Q.shift();
  var d = q.d, B = FELT_GAMES.ROAD[d.boss], C = window.FELT_CASINO, me = CP.me; if(!B || !me) return; me.road = d.road; if(C){ C.roadReact(d); rdSet(d.road); }
  if(d.won){ me.player.bank = Math.max(me.player.bank, d.bank||0); cCall('comp.me', {}).then(cGotMe).catch(function(){}); var N = FELT_GAMES.ROAD[d.boss+1]; rdSay('<b class="cgold">'+esc(B.name)+' is beaten! +'+fmt(d.pay)+'</b> '+(N ? 'Next: '+esc(N.name)+' at '+N.at+'. <button data-rd="next">Go</button>' : 'Your statue is up by the entrance. <button data-rd="next">See it</button>'), 15000); ngCelebrate(d.pay, N ? 'Boss beaten' : 'You beat the House', '+'+fmt(d.pay)+' chips'); sound('win', 200); }
  else if(d.lost) rdSay('<b>'+esc(B.name)+'</b> takes this one'+(B.need ? '. You got '+d.v+', it takes '+B.need : '')+'. <button data-rd="again">Rematch</button>', 9000);
  else rdSay('You <b class="cgold">'+d.road.w+'</b> \u00b7 '+esc(B.name)+' <b>'+d.road.l+'</b> \u00b7 '+(d.road.f ? 'you need ' : 'first to ')+FELT_GAMES.roadNeed(B, d.road), 6000);
  if(RD_Q.length) setTimeout(rdShow, 400);
}
if(window.FELT_NET) FELT_NET.on('comp.road', function(d){ if(!d) return; RD_Q.push({d:d, t:Date.now()+900}); setTimeout(rdShow, 950); });
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-rd]'); if(!b) return; e.stopPropagation(); e.preventDefault(); sound('chip');
  if(b.getAttribute('data-rd')==='again'){ cCall('comp.road', {}).then(function(r){ CP.me.road = r.road; rdSet(r.road); rdSay('<b class="cgold">'+esc(rdBoss().name)+':</b> '+(rdBoss().match && r.road.f && r.road.f <= rdBoss().match-2 ? 'I\u2019ll spot you one. You need '+FELT_GAMES.roadNeed(rdBoss(), r.road)+'.' : 'Again? Good.'), 4500); }).catch(function(){}); return; }
  FN.sayT = 0; if(CP.modal || CZ.sheet) fnShut(); fnPaint(); FELT_CASINO.roadNext(); if(rdBoss()) rdGo(); else FELT_CASINO.goTo('road');   // out of this game and on to the next one
}, true);
window.FELT_ROAD = { get i(){ return rdI(); }, get on(){ return rdOn(); }, get bank(){ return CP.me.player.bank; }, get sheet(){ return CZ.sheet; }, get modal(){ return CP.modal; }, press: rdPress, back: function(){ czBack(); }, call: function(e, d){ return cCall(e, d); }, show: function(r){ CP.me.road = r; FELT_CASINO.setRoad(r); }, get st(){ return CP.me.road; } };   // test hook (e2e/road.js)
