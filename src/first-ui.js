/* ---------- The opening (Dec 25): what a brand-new player sees ----------
   One thing at a time, learned by doing it: three darts in a quiet room, one card game on the balcony, then a pick of three lit games in a dark hall.
   Each game played turns more of the casino's lights on (src/open6.js), and from then on the same line shows what the player is saving for.
   The server checks every step and pays for it once (firstTick in server/comp.js, on when FIRST_NIGHT=1).
   Rules: at most about eight words at a time, always one tap to skip, no pop-ups, the odds are the same as everyone's. */
var FN_PICK = [['rocket', 'blastoff', 'Blast Off'], ['table', 'roulette', 'Roulette'], ['kart', 'speedway', 'Go-karts']];
var FN = { sig: '', st: null, spots: null, say: '', sayT: 0, guide: null, laid: 0 };   // st: 'skill' | 'hilo' | 'pick' while the opening runs
function fnData(){ return CP.me && CP.me.first; }
function fnHas(k){ var F = fnData(); return !!F && F.done.indexOf(k) >= 0; }
function fnLeft(){ return FN_PICK.filter(function(p){ return !fnHas(p[0]); }); }
function fnHidden(){ if(/[?&]open=0/.test(location.search)) return true; try{ return !!localStorage.getItem('felt.firstHide'); }catch(e){ return false; } }
function fnBarOff(){ if(/[?&]open=0/.test(location.search)) return true; try{ return localStorage.getItem('felt.firstHide')==='2'; }catch(e){ return false; } }   // 1 = skipped the opening (the goal bar stays), 2 = closed the goal bar too
function fnFirstStage(){ var F = fnData(); if(!F || fnHidden() || fnHas('wheel') || fnHas('pet') || !fnLeft().length) return null; return !F.done.length ? 'skill' : F.done.join()==='skill' ? 'hilo' : 'pick'; }
// after the opening: the next big thing to save for, dearest last
function fnDream(){
  var M = CP.me; if(!M) return null;
  var L = [[75000, 'card', 'the Silver Card', (M.card||0)>=1], [600000, 'pets', 'Biscuit the puppy', (M.pets||[]).length>1], [2500000, 'card', 'the Gold Card', (M.card||0)>=2], [10000000, 'pent', 'your own Penthouse', !!M.pent], [100000000, 'card', 'the Black Card', (M.card||0)>=3]];
  for(var i=0;i<L.length;i++) if(!L[i][3]) return L[i]; return null;
}
// what the player picked to save for (a car, a pet, a card or the penthouse); kept in this browser
function fnSaveList(){ return [].concat(CR_CARS.map(function(c, i){ return [c[2], 'cars', 'the '+c[1], crOwn(i), 'cars', i]; }), PE_PETS.map(function(c, i){ return [c[3], 'pets', c[1]+' the '+c[2], peOwn(i), 'pets', i]; }), CD_CARDS.map(function(c, i){ return [c[2], 'card', 'the '+c[1], cdHave() > i, 'card', i]; }), [[10000000, 'pent', 'your own Penthouse', !!CP.me.pent, 'pent', 0]]); }
function fnGoal(){ var k = FN.goal; if(k===undefined){ try{ k = localStorage.getItem('felt.goal') || ''; }catch(e){ k = ''; } FN.goal = k; } if(!k || !CP.me) return null; var D = fnSaveList().filter(function(d){ return d[4]+d[5]===k; })[0]; if(!D || D[3]){ fnSave(null); return null; } return D; }
function fnSave(kind, i){   // false when that one can be paid for right now
  var D = kind && fnSaveList().filter(function(d){ return d[4]===kind && d[5]===i; })[0]; if(D && (D[3] || ngBank() >= D[0])) return false;
  var was = FN.goal; FN.goal = D ? kind+i : ''; try{ D ? localStorage.setItem('felt.goal', FN.goal) : localStorage.removeItem('felt.goal'); }catch(e){}
  if(D){ if(was!==FN.goal) sound('chip'); toast((was===FN.goal ? 'Saving for ' : 'Now saving for ')+D[2]+'. '+fmt(D[0]-ngBank())+' chips to go.'); } fnSave3(); fnPaint(); return true;
}
function fnSave3(){ var C = window.FELT_CASINO, D = C && C.setSave && fnGoal(); if(C && C.setSave) C.setSave(D ? {kind: D[4], i: D[5], f: ngBank()/D[0]} : null); }
function fnStage(st){   // go to a part of the opening; null ends it with every light on
  var C = window.FELT_CASINO; FN.st = st; FN.sig = ''; FN.thrown = null; if(!C || !C.open6) return;
  var n = 3 - fnLeft().length; if(CP.modal || CZ.sheet) fnShut();
  FN.spots = C.open6(st==='pick' && n ? n : st || 0, st && !(st==='pick' && n)); if(st && !FN.spots) { FN.st = null; C.open6(0); }
  document.documentElement.classList.toggle('fnon', !!FN.st && !(FN.st==='pick' && n)); document.documentElement.classList.toggle('fnbare', FN.st==='skill' || FN.st==='hilo'); document.documentElement.classList.toggle('fnst', !!FN.st);
  if(FN.st==='skill') czDarts('darts');
  fnPaint();
}
function fnShut(){ var x = CP.modal && document.querySelector('#cmodal [data-c="close"]'); if(x) x.click(); else if(CP.modal){ if(CP.modal==='ng') ngClosed(); CP.modal = null; cRenderModal(); } if(CZ.sheet) czBack(); }
function fnFlash(){ var f = $('czFlash'); if(!f){ f = document.createElement('div'); f.id='czFlash'; f.className='czflash'; document.body.appendChild(f); } f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
function fnLine(){   // [words, buttons]
  var st = FN.st, H, T, k, b = function(a, t, ghost, v){ return '<button data-fn="'+a+'"'+(v ? ' data-k="'+v+'"' : '')+(ghost ? ' class="gh"' : '')+'>'+t+'</button>'; };
  if(st==='skill'){
    var n = DARTS.darts.length, L = DARTS.last;
    if(CZ.sheet!=='darts') return ['Three darts. Your aim.', b('darts', 'Throw')];
    if(n>=3 && L && !DARTS.busy) return ['<b>'+L.score+' points.</b> '+(L.score>=100 ? 'What an arm!' : L.score>=50 ? 'Nice throwing!' : 'You’re warmed up.')+(FN.paid ? ' <b class="cgold">+'+fmt(FN.paid)+' chips</b>' : ''), b('again', 'Beat it', 1)+b('next', 'Next')];
    if(n>=3) return ['', ''];
    if(DARTS.score===0 && !n) return [(czTouch() ? 'Tap' : 'Click')+' to throw. Hit the middle!', ''];
    return ['<b>'+DARTS.score+'</b> · '+(3-n===1 ? 'one dart left' : (3-n)+' darts left'), ''];
  }
  if(st==='hilo'){
    if(!(CP.modal==='ng' && NG.game==='hilo')) return ['Welcome to FELT. Learn one quick game?', b('cards', 'Sit down')];
    H = NG.hilo; T = window.FELT_CASINO && FELT_CASINO.chips; var bets = T && T.info && T.info.bets, laid = false; for(k in bets) if(bets[k]) laid = true;
    if(H.run) return [H.run.steps ? 'Worth <b class="cgold">'+fmt(Math.floor(H.run.bet*H.run.mult))+'</b> now. Cash out, or go on?' : 'Next card: higher or lower?', ''];
    if(H.res && H.res.back) return ['<b class="cgold">'+fmt(H.res.back)+' chips.</b> You called it, and got out in time.', b('next', 'See the casino')];
    if(H.res) return ['Wrong call. That one’s gone. Go again?', b('next', 'Move on', 1)];
    return [laid ? 'Press the gold button' : 'Put chips on the glowing circle', ''];
  }
  var F = fnLeft(), n3 = 3 - F.length;
  return [n3===0 ? 'Pick your first game.' : n3===1 ? 'More lights are on. What’s next?' : 'One more, and it’s all lit.', F.map(function(p){ return b('pick', p[2], 0, p[0]); }).join('')+(n3 ? b('x', 'Skip', 1) : '')+(CP.me.pent ? '' : '<small>The goal: your own penthouse at the top</small>')];
}
function fnCoach(){   // at one of the three: what to press
  if(CP.modal==='ng' && NG.game==='crash' && !fnHas('rocket')){
    var C = NG.cr, st = C.st, on = st && C.mine && C.mine.id===st.id; if(!st) return '';
    if(C.auto && !FN.manual){ FN.manual = 1; C.auto = 0; ngR(); }   // the first flight is flown by hand
    if(on && st.phase==='run' && !C.paid) return 'Press <b>Cash out</b> before it blows!';
    if(on && st.phase==='bet') return 'You’re on board. Hold on…';
    if(st.phase==='bet') return 'Press <b>Get on board</b>'; return 'Next launch in a few seconds';
  }
  if(CP.modal==='roulette' && !fnHas('table')) return 'Drag a chip onto <b>red</b>, then press <b>Spin</b>';
  return '';
}
function fnReady(){ return czIsOn() && $('czLoad') && $('czLoad').classList.contains('gone') && !(window.FELT_KART && FELT_KART.on) && !document.querySelector('#chUI.on') && !(window.FELT_CASINO && FELT_CASINO.room); }
// out of chips with nothing still in play: the Grand Wheel spins free right away, so say so (the server decides who is broke; bets in flight don't count as lost)
function fnBroke(){
  var M = CP.me, now = Date.now(), ng = CP.modal==='ng', busy = CP.busy || (CP.spin && CP.spin.going) || FN.st || CZ.sheet || (ng ? NG.busy || (NG.cr.mine && NG.game==='crash') || NG.vp.phase!=='bet' || Object.keys(NG).some(function(k){ return NG[k] && typeof NG[k]==='object' && NG[k].run; }) : CP.modal==='roulette' ? RLT.spinning || RLT.fun : CP.modal);
  if(!M || !M.player || M.player.bank >= 200 || busy){ FN.b0 = 0; return false; }
  if(!FN.b0) FN.b0 = now; if(now-FN.b0 < 2200) return false;
  if(!M.broke && now-(FN.bAsk||0) > 8000){ FN.bAsk = now; cCall('comp.me').then(cGotMe).catch(function(){}); }
  return !!M.broke;
}
// back on another day: today's chest first, then the usual goal (closing the line puts it away until the next visit)
function fnDay(){ var M = CP.me, D = M && M.days; return !!(D && D.ready && (M.streak > 1 || D.n) && !FN.st && !FN.dayX && !CP.modal && !CZ.sheet && !CZ.dayOn && Date.now()-(FN.dayGo||0) > 1300 && !/[?&]open=0/.test(location.search)); }
// after the day's chest: today's first unfinished challenge, until all three are paid or the player puts it away
var FN_CHGO = {darts: 'darts', skill: 'darts', axe: 'axe', archery: 'archery', pwin: 'holdem', hand: 'holdem', bj: 'blackjack', ib: 'inbetween', sky: 'skyrun'};
function fnChal(){ var M = CP.me, D = M && M.days, H = M && M.challenges; if(!H || !D || D.ready || !(M.streak > 1 || D.n > 1) || FN.chX || FN.st) return null;
  var id = H.ids.filter(function(x){ return H.done.indexOf(x) < 0; })[0], C = id && FELT_SHOP.CHALLENGES.filter(function(x){ return x.id===id; })[0]; return C ? {c: C, n: (H.prog||{})[id]||0} : null; }
function fnEarly(){ var M = CP.me; return !!(M && M.early && !FN.st && !CP.modal && !CZ.sheet && !CZ.dayOn && Date.now()-(FN.dayGo||0) > 1300 && !/[?&]open=0/.test(location.search)); }   // played before the big update
function fnPaint(){
  fnSave3(); var el = $('fnBar'), F = fnData(), h = '', big = false, busy = CP.modal || CZ.sheet || CZ.dayOn || Date.now()-(FN.dayGo||0) < 1300;
  if(F && !FN.on && czIsOn() && window.FELT_CASINO && FELT_CASINO.open6 && FELT_CASINO.settled){ FN.on = 1; var s0 = fnFirstStage(); if(s0) return fnStage(s0); }
  var bs = !FN.st && CP.modal && rdOn() && rdBoss(); if(bs && !(bs.match && (CP.modal===bs.game || CP.modal==='ng' && NG.game===bs.game))) bs = null;   // first to three: the score stays up while you play
  var br = fnBroke(), dy = fnDay(), er = fnEarly(); document.documentElement.classList.toggle('fnbroke', br);
  if(fnReady() && (Date.now() < FN.sayT || bs || br || er || dy || (F && !(fnBarOff() && !FN.st && !fnGoal())))){
    if(Date.now() < FN.sayT) h = '<span>'+FN.say+'</span>';
    else if(br) h = '<span>Out of chips? You get a <b class="cgold">free spin</b>.</span><button data-fn="wheel">Spin the wheel</button>';
    else if(er) h = '<span>Thank you for playing early! <b class="cgold">'+fmt(CP.me.early)+'</b> chips for you</span><button data-fn="early">Take them</button>';
    else if(dy) h = '<span>'+(CP.me.streak > 1 ? 'Day <b class="cgold">'+CP.me.streak+'</b> in a row! ' : 'Welcome back! ')+'Your chest has <b class="cgold">'+fmt(CP.me.days.pay[CP.me.days.n % 7])+'</b> chips</span><button data-fn="days">Open it</button><button data-fn="dayx" aria-label="Hide">\u00d7</button>';
    else if(bs) h = '<span>You <b class="cgold">'+(CP.me.road.w|0)+'</b> \u00b7 '+esc(bs.name)+' <b>'+(CP.me.road.l|0)+'</b> \u00b7 '+(CP.me.road.f ? 'you need ' : 'first to ')+FELT_GAMES.roadNeed(bs, CP.me.road)+'</span>';
    else if(FN.st && (!busy || FN.st!=='pick')){ var l = fnLine(); big = !!FN.st; if(l[0]) h = '<span>'+l[0]+'</span><em>'+l[1]+'</em>'; }
    else if(FN.st){ var c = fnCoach(); if(c) h = '<span>'+c+'</span>'; }
    else if(!busy && fnChal()){ var T = fnChal(), W = FN_CHGO[T.c.kind]; h = '<span>Today: '+esc(T.c.text)+(T.c.n > 1 ? ' <b>'+T.n+'/'+T.c.n+'</b>' : '')+' for <b class="cgold">'+fmt(T.c.chips)+'</b> chips</span>'+(W ? '<button data-fn="chal" data-k="'+W+'">Go</button>' : '')+'<button data-fn="chx" aria-label="Hide">\u00d7</button>'; }
    else if(!busy && !fnGoal() && rdBoss()) h = '<span>'+(rdOn() ? 'You\u2019re up against ' : rdI() ? 'Next boss: ' : 'Beat nine bosses, win a gold statue of you. First: ')+'<b>'+esc(rdBoss().name)+'</b> at '+rdBoss().at+'</span><button data-rd="go">Go</button><button data-fn="x" aria-label="Hide">\u00d7</button>';
    else if(!busy){ var D = fnGoal() || fnDream(); if(D){ var p = Math.min(1, CP.me.player.bank / D[0]);
      h = '<span>'+(p>=1 ? 'You can afford ' : 'Saving for ')+esc(D[2])+' <b class="cgold">'+(p>=1 ? '' : Math.floor(p*100)+'%')+'</b></span><u><s style="width:'+Math.round(p*100)+'%"></s></u><button data-fn="dream" data-k="'+D[1]+'">See it</button><button data-fn="x" aria-label="Hide">×</button>'; } }
  }
  var sk = $('fnSkip'), skip = big && document.documentElement.classList.contains('fnon'); if(!skip && sk) sk.remove(); if(skip && !sk){ sk = document.createElement('button'); sk.id = 'fnSkip'; sk.setAttribute('data-fn', 'x'); sk.textContent = 'Skip'; document.body.appendChild(sk); }
  if(!h){ if(el) el.remove(); FN.sig = ''; return; }
  if(!el){ el = document.createElement('div'); el.id = 'fnBar'; el.setAttribute('role', 'status'); document.body.appendChild(el); FN.sig = ''; }
  el.className = big ? 'big' : '';
  // beside a game's side panel, never under it
  var bx = !big && (CP.modal ? document.querySelector('#cmodal .box') : CZ.sheet && $('czSheet')), r = bx && bx.getBoundingClientRect(), side = r && r.left > 220;
  el.style.left = side ? Math.round(r.left/2)+'px' : ''; el.style.maxWidth = side ? Math.round(r.left-24)+'px' : '';
  if(h!==FN.sig){ FN.sig = h; el.innerHTML = h; }
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-fn]'); if(!b) return; var a = b.getAttribute('data-fn'), k = b.getAttribute('data-k'), C = window.FELT_CASINO; e.stopPropagation(); e.preventDefault();
  if(a==='x'){ if(!FN.st && fnGoal()) fnSave(null); try{ localStorage.setItem('felt.firstHide', FN.st ? '1' : '2'); }catch(x){} if(FN.st){ fnFlash(); fnStage(null); if(C) C.goTo('level1'); } fnPaint(); return; }
  if(!C) return; sound('chip');
  if(a==='replay'){ try{ localStorage.removeItem('felt.firstHide'); }catch(x){} fnShut(); fnFlash(); FN.paid = 0; return fnStage('skill'); }
  if(a==='early'){ cCall('comp.early').then(function(r){ cGotMe(r.me); czTop(); ngCelebrate(r.pay, 'Early Player', '+'+fmt(r.pay)+' chips'); toast('You wear the title Early Player now.'); fnPaint(); }).catch(function(e){ if(CP.me) CP.me.early = 0; toast(e && e.message || 'Try again in a moment.'); fnPaint(); }); return; }
  if(a==='dayx'){ FN.dayX = 1; return fnPaint(); }
  if(a==='days'){ C.goTo('days'); FN.dayGo = Date.now(); setTimeout(function(){ var n = $('czNear'); if(n && n.classList.contains('on')) n.click(); else czDays(); }, 1100); return fnPaint(); }   // the same press a player makes, so the camera moves in on the chest
  if(a==='chx'){ FN.chX = 1; return fnPaint(); }
  if(a==='chal') fnShut();
  if(a==='dream' || a==='chal') return void C.goTo(k);
  if(a==='wheel'){ fnShut(); CP.spin = null; C.goHome(); CZ.sel = {kind:'wheel'}; CZ.sheet = 'wheel'; czRender(); return fnPaint(); }
  if(a==='darts' || a==='again') return czDarts('darts');
  if(a==='next'){ fnFlash(); return fnStage(FN.st==='skill' ? 'hilo' : fnLeft().length ? 'pick' : null); }
  if(a==='cards'){ if(!NG.hilo.run) NG.hilo.bet = 0; czPick(FN.spots.hilo.ud); return fnPaint(); }
  if(a==='pick'){ fnFlash(); C.goTo(FN_PICK.filter(function(p){ return p[0]===k; })[0][1]); var ud = FN.spots && FN.spots[k] && FN.spots[k].ud; setTimeout(function(){ if(!CP.modal && !CZ.sheet){ if(k==='kart'){ ktOpen(); setTimeout(function(){ if(KTS.open && KTS.view==='home'){ KTS.form.level = 'easy'; KTS.form.laps = 1; KTS.form.bots = 3; ktCreate('bots'); } }, 900); } else if(ud) czPick(ud); } fnPaint(); }, 500); }
}, true);
if(window.FELT_NET) FELT_NET.on('felt.first', function(d){
  if(!CP.me) return; CP.me.first = d.first; var pick = FN.st==='pick', left = fnLeft().length, last = pick && !left, quiet = d.step==='skill' || d.step==='hilo';
  if(d.step==='skill') FN.paid = d.chips;
  setTimeout(function(){ cCall('comp.me', {}).then(cGotMe).catch(function(){});   // after the game's own answer, which still has the old bank
    if(FN.st && quiet) return fnPaint();
    FN.say = last ? 'Every light is on. The casino is yours.' : '<b class="cgold">+'+fmt(d.chips)+' chips</b>'+(pick ? '. More lights are coming on.' : ''); FN.sayT = Date.now() + (last ? 7000 : 4000);
    if(last){ FN.st = null; document.documentElement.classList.remove('fnon', 'fnbare', 'fnst'); if(window.FELT_CASINO) FELT_CASINO.open6(0); ngCelebrate(d.chips, 'Welcome to FELT', '+'+fmt(d.chips)+' chips'); }
    else { if(pick){ document.documentElement.classList.remove('fnon'); FELT_CASINO.open6(3 - left); } sound('win'); }
    fnPaint(); }, d.step==='wheel' ? 5500 : d.step==='table' ? 8000 : 900);   // once the wheel has stopped
});
setInterval(fnPaint, 250);
