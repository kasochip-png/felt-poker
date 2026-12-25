/* ---------- The first night (Dec 24): what a brand-new player sees ----------
   One clear next step at a time, shown by a gold light in the room (src/guide6.js) and one line at the top. The server checks every step and pays for it
   (firstTick in server/comp.js, on when FIRST_NIGHT=1). Afterwards the same line shows what the player is saving for. */
var FN_STEPS = [
  ['rocket', 'blastoff', 'Ride the rocket'],
  ['wheel', 'wheel', 'Spin the free Grand Wheel'],
  ['table', 'roulette', 'Play a spin of roulette'],
  ['skill', 'darts', 'Play a round of darts'],
  ['pet', 'pets', 'Bring home a pet']
];
var FN = { sig: '', guide: null, say: '', sayT: 0 };
function fnData(){ return CP.me && CP.me.first; }
function fnNext(){ var F = fnData(); if(!F) return null; for(var i=0;i<FN_STEPS.length;i++) if(F.done.indexOf(FN_STEPS[i][0])<0) return FN_STEPS[i]; return null; }
function fnHidden(){ try{ return localStorage.getItem('felt.firstHide')==='1'; }catch(e){ return false; } }
// after the five steps: the next big thing to save for, dearest last
function fnDream(){
  var M = CP.me; if(!M) return null;
  var L = [[75000, 'card', 'the Silver Card', (M.card||0)>=1], [600000, 'pets', 'Biscuit the puppy', (M.pets||[]).length>1], [2500000, 'card', 'the Gold Card', (M.card||0)>=2], [10000000, 'pent', 'your own Penthouse', !!M.pent], [100000000, 'card', 'the Black Card', (M.card||0)>=3]];
  for(var i=0;i<L.length;i++) if(!L[i][3]) return L[i]; return null;
}
function fnCoach(k){   // what to press, once the player is at the game
  if(k==='rocket' && CP.modal==='ng' && NG.game==='crash'){
    var C = NG.cr, st = C.st, on = st && C.mine && C.mine.id===st.id; if(!st) return '';
    if(C.auto && !FN.manual){ FN.manual = 1; C.auto = 0; ngR(); }   // the first flight is flown by hand
    if(on && st.phase==='run' && !C.paid) return 'Press <b>Cash out</b> before it blows!';
    if(on && st.phase==='bet') return 'You’re on board. Hold on…';
    if(st.phase==='bet') return 'Press <b>Get on board</b>'; return 'Next launch in a few seconds';
  }
  if(k==='wheel' && CZ.sheet==='wheel') return 'Press <b>Spin</b>';
  if(k==='table' && CP.modal) return 'Drag a chip onto <b>red</b>, then press <b>Spin</b>';
  if(k==='pet' && CP.modal==='ng') return 'Pick a pet and take it home. Mittens the cat is 75,000';
  return '';
}
function fnPaint(){
  var el = $('fnBar'), F = fnData(), n = F && fnNext(), show = F && !document.querySelector('#chUI.on') && czIsOn() && !fnHidden() && $('czLoad') && $('czLoad').classList.contains('gone') && !(window.FELT_KART && FELT_KART.on);
  if(window.FELT_GUIDE){ var want = show && n && !CP.modal && !CZ.sheet ? n[1] : null; if(want!==FN.guide){ var gu = FELT_GUIDE(want); if(gu) FN.ud = gu; if(gu || !want) FN.guide = want; } }
  if(!show){ if(el) el.remove(); FN.sig = ''; return; }
  var h = '', say = Date.now() < FN.sayT ? FN.say : '';
  if(say) h = '<span>'+say+'</span>';
  else if(n){ var c = fnCoach(n[0]), i = FN_STEPS.indexOf(n)+1;
    if((CP.modal || CZ.sheet) && !c) { if(el) el.remove(); FN.sig = ''; return; }
    h = '<i>'+i+'/'+FN_STEPS.length+'</i><span>'+(c || esc(n[2])+' <b class="cgold">+'+fmt(F.pay[n[0]]||0)+'</b>')+'</span>'+(c ? '' : '<button data-fn="go">Take me there</button><button data-fn="x" aria-label="Skip the guide">×</button>');
  } else { var D = fnDream(); if(!D || CP.modal || CZ.sheet){ if(el) el.remove(); FN.sig = ''; return; }
    var p = Math.min(1, CP.me.player.bank / D[0]); h = '<span>'+(p>=1 ? 'You can afford ' : 'Saving for ')+esc(D[2])+' <b class="cgold">'+(p>=1 ? '' : Math.floor(p*100)+'%')+'</b></span><u><s style="width:'+Math.round(p*100)+'%"></s></u><button data-fn="dream" data-k="'+D[1]+'">See it</button><button data-fn="x" aria-label="Hide">×</button>'; }
  if(!el){ el = document.createElement('div'); el.id = 'fnBar'; document.body.appendChild(el); FN.sig = ''; }
  // beside a game's side panel, never under it
  var bx = CP.modal && document.querySelector('#cmodal .box'), r = bx && bx.getBoundingClientRect(), side = r && r.left > 220;
  el.style.left = side ? Math.round(r.left/2)+'px' : ''; el.style.maxWidth = side ? Math.round(r.left-24)+'px' : '';
  if(h!==FN.sig){ FN.sig = h; el.innerHTML = h; }
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-fn]'); if(!b) return; var a = b.getAttribute('data-fn'), C = window.FELT_CASINO, n = fnNext(); e.stopPropagation();
  if(a==='x'){ try{ localStorage.setItem('felt.firstHide','1'); }catch(x){} fnPaint(); return; }
  if(!C) return;
  if(a==='dream'){ C.goTo(b.getAttribute('data-k')); sound('chip'); return; }
  if(a==='go' && n){ var ud = FN.ud; C.goTo(n[1]); sound('chip'); setTimeout(function(){ if(ud && !CP.modal && !CZ.sheet) czPick(ud); fnPaint(); }, 500); }
}, true);
if(window.FELT_NET) FELT_NET.on('felt.first', function(d){
  if(!CP.me) return;
  if(d.saved){ CP.me.player.bank = d.bank; czTop(); FN.say = 'It blew up, but your first flights are on the house: <b class="cgold">'+fmt(d.saved)+'</b> back. Try again!'; FN.sayT = Date.now()+4500; return fnPaint(); }
  CP.me.first = d.first; var last = !fnNext();
  FN.say = last ? 'You know your way around now. Come back tomorrow for 3 new challenges and free wheel spins.' : 'Done! <b class="cgold">+'+fmt(d.chips)+'</b> chips'; FN.sayT = Date.now() + (last ? 9000 : 3500);
  setTimeout(function(){ cCall('comp.me', {}).then(cGotMe).catch(function(){}); ngCelebrate(d.chips, last ? 'Welcome to FELT' : 'Goal complete', '+'+fmt(d.chips)+' chips'); fnPaint(); }, d.step==='wheel' ? 5500 : d.step==='table' ? 8000 : 900);   // once the wheel has stopped, and after the game's own answer, which still has the old bank
});
setInterval(fnPaint, 300);
