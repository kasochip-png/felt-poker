/* ================= COMPETITIVE MODE (saved chips) =================
   Chips live in your player bank on the server and follow you from table to table.
   You bring a buy-in to a table, and whatever you have when you leave goes back to the bank. */
var CP = { me:null, at:0, err:'', busy:false, modal:null, leaders:null, buyAt:-1, amt:0, spin:null };
var CF = { game:'poker', stakes:0, bots:0, listed:true, buyin:0 };
var C_POKER = [[5,10],[10,20],[25,50],[50,100],[100,200],[250,500],[1000,2000],[2500,5000],[5000,10000]];
var C_BJ = [10,25,50,100,250,500,2000,5000,10000];
var C_IB = [5,10,25,50,100,250];
var C_WHEEL = [100,150,200,250,300,400,500,750,1000,2500];
var C_WHEEL_COL = ['#c0392b','#1d4f9c','#11663f','#b8892f','#5b2a9a','#c0392b','#1d4f9c','#11663f','#e67e22','#e9bd55'];
var C_SFX = (location.search.match(/[?&]as=([A-Za-z0-9]{1,8})/)||[])[1];
function cTokKey(){ return 'felt.compToken'+(C_SFX?'.'+C_SFX:''); }
function cTok(){ try{ return localStorage.getItem(cTokKey()); }catch(e){ return null; } }
function cSetTok(t){ try{ if(t) localStorage.setItem(cTokKey(), t); else localStorage.removeItem(cTokKey()); }catch(e){} }
// the server signs a backup of your account; this device keeps it so a server wipe can't lose your player
function cSnap(){ try{ return localStorage.getItem('felt.snap'+(C_SFX?'.'+C_SFX:'')); }catch(e){ return null; } }
function cSetSnap(v){ try{ if(v) localStorage.setItem('felt.snap'+(C_SFX?'.'+C_SFX:''), v); }catch(e){} }
var C_SNG = [1000,5000,25000,100000,500000,2500000];   // tournament entries (the server's SNG_FEES)
function cStakes(game, k, pv){
  if(pv==='sng'){ var fe = C_SNG[k]||C_SNG[0]; return {label:fmt(fe)+' entry', minBuy:fe, maxBuy:fe, def:fe}; }
  if(game==='inbetween'){ var an = C_IB[k]||C_IB[0]; return {label:'Ante '+fmt(an), minBuy:an*20, maxBuy:an*100, def:an*100}; }
  if(game==='blackjack'){ var mn = C_BJ[k]||C_BJ[0]; return {label:fmt(mn)+' min bet', minBuy:mn*10, maxBuy:mn*100, def:mn*100}; }
  var s = C_POKER[k]||C_POKER[0]; return {label:fmt(s[0])+'/'+fmt(s[1])+' blinds', minBuy:s[1]*20, maxBuy:s[1]*100, def:s[1]*100};
}
(function(){ var m = location.search.match(/[?&]ref=([^&#]{2,40})/); if(m){ try{ localStorage.setItem('felt.ref', decodeURIComponent(m[1]).replace(/\+/g,' ')); }catch(e){} } })();
function cRef(){ try{ return localStorage.getItem('felt.ref')||''; }catch(e){ return ''; } }
function cInviteLink(){ return location.origin + (window.FELT_DEMO ? location.pathname : '/') + '?ref=' + encodeURIComponent(CP.me ? CP.me.player.name : ''); }
function cBank(){ return CP.me ? CP.me.player.bank : 0; }
// this browser's own id (fair play: lets the server spot several accounts made on one device). Not personal: just random letters.
function cDev(){
  var k='felt.dev', v=null; try{ v=localStorage.getItem(k); if(!v || !/^[A-Za-z0-9_-]{16,40}$/.test(v)){ var a=new Uint8Array(15); crypto.getRandomValues(a); v=Array.prototype.map.call(a,function(x){ return 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_'[x&63]; }).join(''); localStorage.setItem(k,v); } }catch(e){}
  return v;
}
// a rough device shape (screen, time zone, language, graphics chip). Many identical school laptops share one, so the server only uses it as a weak hint.
function cFp(){
  if(cFp.v) return cFp.v; var parts=[navigator.userAgent, navigator.language, screen.width+'x'+screen.height+'x'+screen.colorDepth, (window.devicePixelRatio||1), navigator.hardwareConcurrency||0, (Intl.DateTimeFormat().resolvedOptions().timeZone||'')];
  try{ var c=document.createElement('canvas'), g=c.getContext('webgl'); var ex=g&&g.getExtension('WEBGL_debug_renderer_info'); if(ex) parts.push(g.getParameter(ex.UNMASKED_RENDERER_WEBGL)); }catch(e){}
  var s=parts.join('|'), h=2166136261; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return (cFp.v = h.toString(36));
}
function cCall(ev, arg){
  if(/^comp\.(signup|login|auth)$/.test(ev) && arg && typeof arg==='object'){ arg.dev = cDev(); arg.fp = cFp(); }
  return window.FELT_NET ? window.FELT_NET.call(ev, arg) : Promise.reject(new Error('offline'));
}
// Lucky 10 (server-run): the first 10 minutes of each hour, 7s land more often on the slots
var LUCKY = { on:false, endAt:0, nextAt:0 };
function luckySet(lk){ if(!lk) return; var off = Date.now() - (lk.now||Date.now()); LUCKY = { on:!!lk.on, endAt:(lk.ends||0)+off, nextAt:(lk.next||0)+off }; }
function luckyOn(){ return LUCKY.on && Date.now() < LUCKY.endAt; }
function luckyLeft(){ var m = Math.max(1, Math.ceil((LUCKY.endAt - Date.now())/60000)); return m+' min left'; }
if(window.FELT_NET) window.FELT_NET.on('felt.lucky', function(lk){ luckySet(lk); if(lk && lk.change && lk.on && CP.me) toast('Lucky 10 is on! 7s land more often on the slots for the next 10 minutes.'); if(CP.modal==='slots' && !SL.spinning) cRenderModal(); });
function cGotMe(r){
  if(!r || !r.player) return;
  CP.me = r; CP.at = Date.now(); if(window.topShow) topShow(); if(typeof CZ!=='undefined') CZ.gate = false;
  if(r.token) cSetTok(r.token); if(r.snap) cSetSnap(r.snap);
  if(r.note && !window.FELT_DEMO) setTimeout(function(){ toast(r.note); clearTimeout(toastT); toastT = setTimeout(function(){ L.toast=null; paintToast(); }, 9000); }, 900);
  try{ localStorage.setItem('felt.player', r.player.name); }catch(e){}
  try{ if(USER && USER.setName && USER.name()!==r.player.name){ USER.setName(r.player.name); if(MY_ID){ PROF[MY_ID]=null; wantProfiles([MY_ID]); } } }catch(e){}
  cRefresh();
}
function cRefresh(){
  if(L.screen==='landing') renderLanding();
  else if(L.screen==='room'){ renderHeader(L.room); if(L.room){ renderDock(L.room); } }
  if(CP.modal) cRenderModal();
}
function compAuth(){
  var t = cTok(), sn = cSnap(); if(!window.FELT_NET) return;
  if(!t && !sn){ CP.authDone = true; if(window.czNeedName) czNeedName(); return; }
  cCall('comp.auth', {token:t, snap:sn}).then(function(r){ CP.authDone = true; cGotMe(r); if(r && r.restored){ try{ toast('Welcome back, '+r.player.name+'! Your player was restored.'); }catch(x){} } })
    .catch(function(e){
      // a slow computer or a waking server can miss the first answer: ask again before showing anyone a sign-in form
      if(!(e && e.code==='signed_out') && !CP.me && (compAuth.n = (compAuth.n||0) + 1) < 6){ setTimeout(function(){ if(!CP.me) compAuth(); }, 1500); return; }
      if(!(e && e.code==='signed_out') && !CP.me && (t || sn)) setTimeout(function(){ if(!CP.me && CP.authDone) compAuth(); }, 5000);   // there is a player saved here: keep asking in the background
      CP.authDone = true; if(e && e.code==='signed_out'){ cSetTok(null); CP.me=null; cRefresh(); if(window.czNeedName) czNeedName(); } });
}
if(window.FELT_NET){
  window.FELT_NET.onConnect(function(){ setTimeout(compAuth, 50); });
  window.FELT_NET.on('comp.bank', function(d){ if(CP.me && d && d.bank!=null){ CP.me.player.bank = d.bank; } if(d && d.stimulus){ CP.stim = {amount:d.stimulus}; CP.modal='stimulus'; cRenderModal(); } else if(d && d.note) toast(d.note); cCall('comp.me').then(cGotMe).catch(function(){}); });
  window.FELT_NET.on('comp.reset', function(){ toast('The Grand Update is here. Everyone starts fresh at 10,000 chips. Back in a moment…'); });
}
function cNextSpin(){ if(!CP.me) return 0; if(CP.me.broke) return 0; return Math.max(0, CP.me.nextSpin - (Date.now()-CP.at)); }
function czSwatchSafe(it){ try{ return typeof czSwatch==='function' ? czSwatch(it) : ''; }catch(e){ return ''; } }
function cDur(ms){ var m = Math.ceil(ms/60000), h = Math.floor(m/60); return h ? h+'h '+(m%60)+'m' : m+'m'; }

/* ---------- landing: the competitive panel ---------- */
function compPanelHTML(){
  var h = '';
  if(!window.FELT_WEB) return '<p class="hint">Competitive mode needs the online version.</p>';
  if(CP.err) h += (typeof czErrHTML==='function' ? czErrHTML(CP.err) : '<div class="err">'+esc(CP.err)+'</div>');
  if(!CP.me){
    h += '<h2>Competitive</h2><p class="hint">Chips you win stay with you from table to table, so every pot counts. Make a player with a name and PIN to sign in on any device. You start at 0 and earn your stack from daily challenges, free mini-games and the Grand Wheel.</p>';
    if(cRef()) h += '<div class="cinv">'+ICO.gift+'<span><b>'+esc(cRef())+'</b> invited you. Create a player and play 10 hands to get a <b>+500</b> chip bonus.</span></div>';
    h += '<form id="cAuth" class="cauth"><div class="fld"><label for="cName">Player name</label><input id="cName" maxlength="16" autocomplete="username" value="'+esc((USER&&USER.name&&USER.name())||'')+'"></div>';
    h += '<div class="fld"><label for="cPin">PIN (4–6 digits)</label><input id="cPin" type="password" inputmode="numeric" maxlength="32" autocomplete="current-password"></div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="signup" type="submit"'+(CP.busy?' disabled':'')+'>Create player</button><button class="btn ghost" data-c="login" type="button"'+(CP.busy?' disabled':'')+'>Sign in</button></div></form>';
    h += '<p class="fine">Just for fun: chips can’t be bought, sold or cashed out. Don’t reuse a PIN from anything important.</p>';
    return h;
  }
  var p = CP.me.player, ns = cNextSpin(), R = CP.me.refer || {};
  h += '<div class="cbank"><div><small>Bank</small><b class="cgold">'+fmt(p.bank)+'</b></div><div><small>On tables</small><b>'+fmt(CP.me.onTables||0)+'</b></div>';
  h += '<a href="#" class="cwho" data-c="logout" title="Sign out">'+esc(p.name)+'<small>sign out</small></a></div>';
  if(R.invitedBy) h += '<div class="cinv">'+ICO.gift+'<span>Play '+(R.hands-R.myHands)+' more hand'+(R.hands-R.myHands===1?'':'s')+' to get your <b>+'+fmt(R.welcome)+'</b> invite bonus from '+esc(R.invitedBy)+'.</span></div>';
  h += '<div class="cacts"><button class="cact'+(ns>0?'':' hot')+'" data-c="wheel">'+ICO.wheel+'<b>Wheel</b><small>'+(ns>0?cDur(ns):'Ready')+'</small></button>';
  h += '<button class="cact" data-c="slots">'+ICO.seven+'<b>Slots</b><small>Side game</small></button>';
  h += '<button class="cact" data-c="leaders">'+ICO.list+'<b>Leaders</b><small>'+(CP.me.streak>1?CP.me.streak+'-day streak':'Top players')+'</small></button>';
  h += '<button class="cact" data-c="invite">'+ICO.gift+'<b>Invite</b><small>+'+fmt(R.bonus||1000)+' each</small></button></div>';
  var g = CF.game, n = g==='poker' ? C_POKER.length : g==='inbetween' ? C_IB.length : C_BJ.length; if(CF.stakes>=n) CF.stakes=0;
  var S = cStakes(g, CF.stakes);
  if(!CF.buyin || CF.buyin<S.minBuy || CF.buyin>S.maxBuy) CF.buyin = Math.min(S.def, Math.max(S.minBuy, Math.min(S.maxBuy, p.bank)));
  h += '<div class="seg" role="tablist"><button data-cg="poker" class="'+(g==='poker'?'on':'')+'">Hold’em</button><button data-cg="blackjack" class="'+(g==='blackjack'?'on':'')+'">Blackjack</button><button data-cg="inbetween" class="'+(g==='inbetween'?'on':'')+'">In-Between</button></div>';
  h += '<div class="fld"><label for="cStakes">Stakes</label><select id="cStakes">';
  for(var k=0;k<n;k++){ var Sk = cStakes(g,k); h += '<option value="'+k+'"'+(k===CF.stakes?' selected':'')+(Sk.minBuy>p.bank?' disabled':'')+'>'+Sk.label+'</option>'; }
  h += '</select></div>';
  var can = p.bank >= S.minBuy;
  h += '<div class="fld"><label for="cBuy">Bring <b class="cgold" id="cBuyV">'+fmt(CF.buyin)+'</b> <span class="dim">of '+fmt(S.minBuy)+'–'+fmt(S.maxBuy)+'</span></label><input id="cBuy" type="range" min="'+S.minBuy+'" max="'+Math.max(S.minBuy, Math.min(S.maxBuy, p.bank))+'" step="'+(S.minBuy/20)+'" value="'+CF.buyin+'"'+(can?'':' disabled')+'></div>';
  if(!can) h += '<p class="hint">You need '+fmt(S.minBuy)+' chips for these stakes. Spin the wheel or pick lower stakes.</p>';
  h += '<div class="cbtns"><button class="btn gold" data-c="quick"'+(can&&!CP.busy?'':' disabled')+'>Play now</button><button class="btn ghost" data-c="solo"'+(can&&!CP.busy?'':' disabled')+'>Solo vs bots</button></div>';
  h += '<p class="fine">Play now seats you at an open table with these stakes, or starts one others can join. Whatever you have when you leave goes back to your bank.</p>';
  return h;
}
function compBindLanding(){
  var f = $('cAuth');
  if(f) f.addEventListener('submit', function(e){ e.preventDefault(); cAuthGo('signup'); });
  var st = $('cStakes'); if(st) st.addEventListener('change', function(){ CF.stakes = +st.value; CF.buyin = 0; renderLanding(); });
  var by = $('cBuy'); if(by) by.addEventListener('input', function(){ CF.buyin = +by.value; var v=$('cBuyV'); if(v) v.textContent = fmt(CF.buyin); });
  var li = $('cListed'); if(li) li.addEventListener('change', function(){ CF.listed = li.checked; });
}
function cAuthGo(kind){
  var n = $('cName'), p = $('cPin'); if(!n || !p) return;
  CP.err=''; CP.busy=true; renderLanding();
  var name = n.value, pin = p.value;
  cCall(kind==='login'?'comp.login':'comp.signup', {name:name, pin:pin, ref:cRef()}).then(function(r){ CP.busy=false; cGotMe(r); toast(kind==='login' ? 'Welcome back, '+r.player.name+'!' : 'Player created. You have '+fmt(r.player.bank)+' chips!'); })
    .catch(function(e){ CP.busy=false; CP.err = (e && e.message) || 'Something went wrong.'; renderLanding(); var n2=$('cName'), p2=$('cPin'); if(n2) n2.value=name; if(p2) p2.value=''; });
}
function cQuick(){
  CP.busy=true; CP.err=''; renderLanding();
  cCall('comp.quick', {game:CF.game, pv:CF.pv||'', stakes:CF.stakes, buyin:CF.buyin}).then(function(r){
    if(r.create){ CP.busy=false; cCreate(false); return; }
    CP.busy=false; cCall('comp.me').then(cGotMe).catch(function(){}); enterRoom(r.code); if(r.joined) toast(CF.pv==='sng' ? 'Found a tournament. You’re in.' : 'Found a table. You’re in with '+fmt(CF.buyin)+'.');
  }).catch(function(e){ CP.busy=false; CP.err=(e && e.message)||'Couldn’t find a table.'; renderLanding(); });
}
function cCreate(solo){
  CP.busy=true; CP.err=''; renderLanding();
  cCall('comp.create', {game:CF.game, pv:CF.pv||'', stakes:CF.stakes, listed:!solo, solo:solo, buyin:CF.buyin, skill:'mixed'})
    .then(function(r){ CP.busy=false; cCall('comp.me').then(cGotMe).catch(function(){}); enterRoom(r.code); })
    .catch(function(e){ CP.busy=false; CP.err=(e && e.message)||'Couldn’t open the table.'; renderLanding(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-c],[data-cg]'); if(!t) return;
  if(t.hasAttribute('data-cg')){ CF.game = t.getAttribute('data-cg'); CF.pv = ''; CF.stakes = 0; CF.buyin = 0; if(CF.game==='blackjack' && CF.bots>4) CF.bots=2; renderLanding(); return; }
  var c = t.getAttribute('data-c');
  if(c==='signup' || c==='login'){ e.preventDefault(); if(t.closest('#cmodal')) cModalAuth(c); else cAuthGo(c); return; }
  e.preventDefault();
  if(c==='logout'){ cCall('comp.logout').catch(function(){}); cSetTok(null); try{ localStorage.removeItem('felt.snap'+(C_SFX?'.'+C_SFX:'')); }catch(e){} CP.me=null; renderLanding(); return; }
  if(c==='train'){ CZ.sheet=null; CP.err=''; CP.modal='train'; cRenderModal(); return; }
  if(c==='trcount'){ TR.mode='count'; CP.err=''; cRenderModal(); return; }
  if(c==='trchart'){ TR.mode='chart'; CP.err=''; cRenderModal(); return; }
  if(c==='trquiz'){ TR.mode='quiz'; CP.err=''; cRenderModal(); return; }
  if(c==='trnext'){ trNext(); return; }
  if(c==='trshoe'){ trNewShoe(); cRenderModal(); return; }
  if(c==='trcheck'){ trCheck(); return; }
  if(c==='tra'||c==='trb'||c==='trsplit'){ trAnswer(c==='tra'?'a':c==='trb'?'b':'split'); return; }
  if(c==='trnew'){ trQuiz(); return; }
  if(c==='cardgames'){ CZ.sheet=null; CP.err=''; CP.modal='cardgames'; cRenderModal(); return; }
  if(c==='tcp'){ if(!CP.me){ CP.modal='auth'; cRenderModal(); return; } CZ.sheet=null; CP.err=''; CP.modal='tcp'; cRenderModal(); return; }
  if(c==='tcdeal'){ tcGo('deal'); return; }
  if(c==='tcplay'){ tcGo('play'); return; }
  if(c==='tcfold'){ tcGo('fold'); return; }
  if(c==='paigow'){ if(!CP.me){ CP.modal='auth'; cRenderModal(); return; } CZ.sheet=null; CP.err=''; CP.modal='paigow'; cRenderModal(); return; }
  if(c==='pgdeal'){ pgGo('deal'); return; }
  if(c==='pgplay'){ pgGo('set'); return; }
  if(c==='pghouse'){ pgGo('house'); return; }
  if(c==='pulltab'){ if(!CP.me){ CP.modal='auth'; cRenderModal(); return; } CZ.sheet=null; CP.err=''; CP.modal='pulltab'; cRenderModal(); return; }
  if(c==='ptbuy'){ ptBuy(); return; }
  if(c==='ptall'){ ptTear(null); return; }
  if(c==='pgplay'){ pgGo('set'); return; }
  if(c==='pghouse'){ pgGo('house'); return; }
  if(c==='tcfold'){ tcGo('fold'); return; }
  if(c==='uth'){ if(!CP.me){ CP.modal='auth'; cRenderModal(); return; } CZ.sheet=null; CP.err=''; if(UT.h && UT.h.done) UT.h=null; CP.modal='uth'; cRenderModal(); return; }
  if(c==='utdeal'){ utGo('deal'); return; }
  if(c==='utp4'){ utGo('play4'); return; }
  if(c==='utp3'){ utGo('play3'); return; }
  if(c==='utp2'){ utGo('play2'); return; }
  if(c==='utp1'){ utGo('play1'); return; }
  if(c==='utck'){ utGo('check'); return; }
  if(c==='utfold'){ utGo('fold'); return; }
  if(c==='lir'){ if(!CP.me){ CP.modal='auth'; cRenderModal(); return; } CZ.sheet=null; CP.err=''; if(LR.h && LR.h.done) LR.h=null; CP.modal='lir'; cRenderModal(); return; }
  if(c==='lrdeal'){ lrGo('deal'); return; }
  if(c==='lrride'){ lrGo('ride'); return; }
  if(c==='lrpull'){ lrGo('pull'); return; }
  if(c==='war'){ if(!CP.me){ CP.modal='auth'; cRenderModal(); return; } CZ.sheet=null; if(!WR.tie) WR.res=null; CP.err=''; CP.modal='war'; cRenderModal(); return; }
  if(c==='wardeal'){ warGo('deal'); return; }
  if(c==='reddog'){ if(!CP.me){ CP.modal='auth'; cRenderModal(); return; } CZ.sheet=null; if(!(RD.st && !RD.st.done)) RD.st=null; CP.err=''; CP.modal='reddog'; cRenderModal(); return; }
  if(c==='rddeal'){ rdGo('deal'); return; }
  if(c==='rdraise'){ rdGo('raise'); return; }
  if(c==='rdstand'){ rdGo('stand'); return; }
  if(c==='warwar'){ warGo('war'); return; }
  if(c==='warsur'){ warGo('surrender'); return; }
  if(c==='wheel'){ CP.modal='wheel'; CP.spin=null; cRenderModal(); return; }
  if(c==='leaders'){ CP.modal='leaders'; CP.leaders=null; cRenderModal(); cCall('comp.leaders').then(function(r){ CP.leaders=r.leaders||[]; cRenderModal(); }).catch(function(){ CP.leaders=[]; cRenderModal(); }); return; }
  if(c==='host'){ cCreate(false); return; }
  if(c==='quick'){ cQuick(); return; }
  if(c==='invite'){ CP.modal='invite'; cRenderModal(); return; }
  if(c==='slots'){ SL.fun=false; if(!CP.me){ CP.modal='auth'; CP.next='slots'; cRenderModal(); return; } CP.modal='slots'; CP.err=''; cRenderModal(); return; }
  if(c==='pull'){ slotPull(); return; }
  if(c==='copyinv'){ var lk=cInviteLink(); (navigator.share ? navigator.share({title:'FELT', text:'Play poker with me on FELT (chips only, just for fun)', url:lk}) : navigator.clipboard.writeText(lk)).then(function(){ if(!navigator.share) toast('Invite link copied'); }).catch(function(){ var i=$('cInvLink'); if(i){ i.select(); } }); return; }
  if(c==='solo'){ cCreate(true); return; }
  if(c==='close'){ CP.modal=null; cRenderModal(); return; }
  if(c==='spin'){ cSpin(); return; }
  if(c==='rlspin'){ rlSpin(); return; }
  if(c==='crroll'){ crRoll(); return; }
  if(c==='crboard'){ CRP.board = !CRP.board; cRenderModal(); return; }
  if(c==='crpress'){ crPress(t.getAttribute('data-k')); return; }
  if(c==='crsame'){ crSame(); return; }
  if(c==='crclear'){ CRP.bets={}; CP.err=''; cRenderModal(); return; }
  if(c==='funcraps'){ crOpen(true); return; }
  if(c==='gopen'){ giftOpen(+t.getAttribute('data-i')); return; }
  if(c==='gwear'){ giftWear(); return; }
  if(c==='gdone'){ CZ.gift=null; cRenderModal(); return; }
  if(c==='rlfavsave'){ rlFavSave(); return; }
  if(c==='rlfav'){ rlFavUse(+t.getAttribute('data-i')); return; }
  if(c==='rlfavdel'){ rlFavDel(+t.getAttribute('data-i')); return; }
  if(c==='rlheat'){ RLT.heat = !RLT.heat; cRenderModal(); return; }
  if(c==='rlclear'){ RLT.bets={}; RLT.res=null; CP.err=''; cRenderModal(); return; }
  if(c==='rlboard'){ RLT.board = !RLT.board; cRenderModal(); return; }
  if(c==='funrefill'){ funBank(funBank()+5000); cRenderModal(); toast('+5,000 fun chips'); return; }
  if(c==='funslots'){ SL.fun=true; SL.res=null; CP.err=''; CP.modal='slots'; cRenderModal(); return; }
  if(c==='funroulette'){ RLT.fun=true; RLT.res=null; RLT.bets={}; CP.err=''; CP.modal='roulette'; cRenderModal(); return; }
  if(c==='buy'){ cBuyGo(); return; }
  if(c==='top'){ cTopGo(); return; }
});

/* ---------- in the room ---------- */
function compHeaderPill(room){
  var S = cStakes(room.game, room.settings.stakes||0);
  return '<button class="cpill" data-c="'+(CP.me?'wheel':'signin')+'" title="Competitive table: chips come from your bank">'+ICO.chip+(CP.me?fmt(cBank()):'Sign in')+'</button>';
}
document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[data-c="signin"]'); if(t){ e.preventDefault(); CP.modal='auth'; CP.next=null; cRenderModal(); } });
function compOpenBuyin(i){
  var room = L.room; if(!room) return;
  if(mySeat(room)>=0){ toast('You already have a seat.'); return; }
  CP.buyAt = i; CP.amt = 0; CP.err='';
  CP.modal = CP.me ? 'buyin' : 'auth'; CP.next = 'buyin'; cRenderModal();
}
function compOpenTopup(){ CP.err=''; CP.amt=0; CP.modal = CP.me ? 'topup' : 'auth'; CP.next='topup'; cRenderModal(); }
function cModalAuth(kind){
  var n=$('cName'), p=$('cPin'); if(!n||!p) return; CP.busy=true; CP.err=''; var name=n.value, pin=p.value; cRenderModal();
  cCall(kind==='login'?'comp.login':'comp.signup', {name:name, pin:pin, ref:cRef()}).then(function(r){ CP.busy=false; cGotMe(r); CP.modal = CP.next || null; cRenderModal(); })
    .catch(function(e){ CP.busy=false; CP.err=(e&&e.message)||'Something went wrong.'; cRenderModal(); var n2=$('cName'); if(n2) n2.value=name; });
}
function cBuyGo(){
  var room = L.room; if(!room) return;
  CP.busy=true; cRenderModal();
  cCall('comp.buyin', {code:room.code, seat:CP.buyAt, amount:CP.amt}).then(function(r){ CP.busy=false; CP.modal=null; cRenderModal(); toast('You’re in with '+fmt(CP.amt)+' chips. Good luck!'); sound('chip'); cCall('comp.me').then(cGotMe).catch(function(){}); })
    .catch(function(e){ CP.busy=false; CP.err=(e&&e.message)||'Couldn’t buy in.'; cRenderModal(); });
}
function cTopGo(){
  var room = L.room; if(!room) return;
  CP.busy=true; cRenderModal();
  cCall('comp.topup', {code:room.code, amount:CP.amt}).then(function(){ CP.busy=false; CP.modal=null; cRenderModal(); toast('Added '+fmt(CP.amt)+' chips.'); sound('chip'); cCall('comp.me').then(cGotMe).catch(function(){}); })
    .catch(function(e){ CP.busy=false; CP.err=(e&&e.message)||'Couldn’t add chips.'; cRenderModal(); });
}

/* ---------- the lucky wheel ---------- */
function wheelSVG(){
  var n = C_WHEEL.length, R = 100, h = '<svg viewBox="-104 -104 208 208" class="wsvg">';
  for(var i=0;i<n;i++){
    var a0 = (i/n)*2*Math.PI - Math.PI/2, a1 = ((i+1)/n)*2*Math.PI - Math.PI/2;
    var x0 = (R*Math.cos(a0)).toFixed(2), y0 = (R*Math.sin(a0)).toFixed(2), x1 = (R*Math.cos(a1)).toFixed(2), y1 = (R*Math.sin(a1)).toFixed(2);
    h += '<path d="M0 0 L'+x0+' '+y0+' A'+R+' '+R+' 0 0 1 '+x1+' '+y1+' Z" fill="'+C_WHEEL_COL[i]+'" stroke="#0007" stroke-width="1"/>';
    var am = ((i+0.5)/n)*360;
    h += '<text transform="rotate('+am+') translate(0 -66) rotate(90)" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="13" font-weight="800" font-family="Inter,sans-serif" transform-origin="0 0">'+(C_WHEEL[i]>=1000?(C_WHEEL[i]/1000)+'K':C_WHEEL[i])+'</text>';
  }
  h += '<circle r="16" fill="#1a1205" stroke="#e9bd55" stroke-width="3"/><text text-anchor="middle" dominant-baseline="central" fill="#e9bd55" font-size="12" font-weight="900">FELT</text></svg>';
  return h;
}
function cSpin(){
  if(!CP.me || (CP.spin && CP.spin.going)) return;
  CP.spin = {going:true}; CP.err=''; cRenderModal(); sound('chip');
  cCall('comp.spin').then(function(r){
    var n = C_WHEEL.length, base = 360*6, jitter = (Math.random()-0.5)*(360/n)*0.6;
    var deg = base - ((r.wedge+0.5)*(360/n)) + jitter;
    var disc = document.querySelector('.wdisc'); if(disc){ disc.style.transition='transform 4.6s cubic-bezier(.12,.72,.1,1)'; disc.style.transform='rotate('+deg+'deg)'; }
    var ticks = 0, tk = setInterval(function(){ if(++ticks>18){ clearInterval(tk); return; } sound('chip'); }, 230);
    setTimeout(function(){
      CP.spin = {done:true, prize:r.prize, deg:deg, sup:r.super||1, base:r.base}; cGotMe(r);
      sound('win'); try{ confetti(); }catch(e){}
    }, 4800);
  }).catch(function(e){ CP.spin=null; CP.err=(e&&e.message)||'The wheel is stuck. Try again.'; cRenderModal(); });
}

/* ---------- modals ---------- */
function demoWait(){ if(!window.FELT_DEMO || CP.me || !cTok()) return false; toast('One moment, getting your chips ready.'); if(window.czNeedName) czNeedName(); return true; }   // the demo has no sign-in form
function cRenderModal(){
  if(CP.modal==='auth' && demoWait()) CP.modal = null;
  var host = document.getElementById('cmodal');
  if(!host){ host = document.createElement('div'); host.id='cmodal'; document.body.appendChild(host); }
  var m = CP.modal; if(m!=='ng' && typeof ngClosed==='function') ngClosed(); if(!m){ host.innerHTML=''; host._key = null; if(typeof czModalClosed==='function') czModalClosed(); return; }
  var h = '<div class="modal cmod m-'+m+'" data-cbg="1"><div class="box">';
  var err = CP.err ? (typeof czErrHTML==='function' ? czErrHTML(CP.err) : '<div class="err">'+esc(CP.err)+'</div>') : '';
  if(m==='auth'){
    h += '<h3>Sign in to play for keeps</h3><p class="hint">Competitive tables use chips from your saved bank. New players start at 0 and earn chips from daily challenges and free mini-games.</p>'+err;
    h += '<form id="cAuthM" class="cauth"><div class="fld"><label for="cName">Player name</label><input id="cName" maxlength="16" value="'+esc((USER&&USER.name&&USER.name())||'')+'"></div><div class="fld"><label for="cPin">PIN (4–6 digits)</label><input id="cPin" type="password" inputmode="numeric" maxlength="32"></div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="signup"'+(CP.busy?' disabled':'')+'>Create player</button><button class="btn ghost" data-c="login" type="button"'+(CP.busy?' disabled':'')+'>Sign in</button></div></form>';
  } else if(m==='buyin' || m==='topup'){
    var room = L.room, S = room ? room.settings : null; if(!S){ CP.modal=null; host.innerHTML=''; return; }
    var bank = cBank(), mine = room.seats[mySeat(room)], have = mine ? mine.stack : 0;
    var lo = m==='buyin' ? S.minBuy : Math.max(1, Math.min(S.minBuy/10, S.maxBuy-have)), hi = Math.min(bank, m==='buyin' ? S.maxBuy : S.maxBuy-have);
    if(!CP.amt) CP.amt = m==='buyin' ? Math.min(hi, S.maxBuy) : Math.min(hi, (mine && mine.orig) || hi);
    CP.amt = Math.max(lo, Math.min(hi, CP.amt));
    h += '<h3>'+(m==='buyin'?'Buy in':'Add chips')+'</h3>'+err;
    if(hi < lo){
      h += '<p class="hint">'+(m==='buyin' ? 'You need at least '+fmt(S.minBuy)+' chips in your bank for this table. You have '+fmt(bank)+'.' : (have>=S.maxBuy ? 'You already have the most chips allowed here.' : 'Your bank is empty.'))+'</p>';
      h += '<div class="cbtns"><button class="btn gold" data-c="wheel">'+ICO.wheel+'Lucky wheel</button><button class="btn ghost" data-c="close">Close</button></div>';
    } else {
      h += '<p class="hint">Bank: <b>'+fmt(bank)+'</b>. '+(m==='buyin'?'This table allows '+fmt(S.minBuy)+' to '+fmt(S.maxBuy)+'.':'You can top up to '+fmt(S.maxBuy)+' at this table.')+'</p>';
      h += '<div class="cbig cgold" id="cAmtV">'+fmt(CP.amt)+'</div><input id="cAmt" type="range" min="'+lo+'" max="'+hi+'" step="'+Math.max(1, Math.round((hi-lo)/50))+'" value="'+CP.amt+'" style="width:100%">';
      h += '<div class="cbtns"><button class="btn gold" data-c="'+(m==='buyin'?'buy':'top')+'"'+(CP.busy?' disabled':'')+'>'+(m==='buyin'?'Sit down':'Add chips')+'</button><button class="btn ghost" data-c="close">Cancel</button></div>';
    }
  } else if(m==='wheel'){
    var ns = cNextSpin(), sp = CP.spin;
    h += '<h3>Lucky wheel</h3>'+err;
    h += '<div class="wheel"><div class="wptr"></div><div class="wdisc" style="'+(sp && sp.deg ? 'transform:rotate('+sp.deg+'deg)' : '')+'">'+wheelSVG()+'</div></div>';
    if(sp && sp.done) h += (sp.sup>1?'<div class="czsuper">Super Spin ×'+sp.sup+'! '+fmt(sp.base)+' became '+fmt(sp.prize)+'.</div>':'')+'<div class="cbig cgold">+'+fmt(sp.prize)+' chips!</div><p class="hint" style="text-align:center">Bank: '+fmt(cBank())+'</p>';
    else if(sp && sp.going) h += '<p class="hint" style="text-align:center">Spinning…</p>';
    else if(ns>0) h += '<p class="hint" style="text-align:center">Next free spin in <b>'+cDur(ns)+'</b>. If you ever go broke, the wheel is ready right away.</p>';
    else h += '<p class="hint" style="text-align:center">One free spin every 4 hours, and any time you’re broke.</p>';
    h += '<div class="cbtns">'+(!(sp && sp.going) && !(sp && sp.done) && ns<=0 ? '<button class="btn gold" data-c="spin">Spin!</button>' : '')+'<button class="btn ghost" data-c="close">'+(sp && sp.done ? 'Nice' : 'Close')+'</button></div>';
  } else if(m==='slots'){
    var slT = slTh();
    h += '<h3>'+(slT ? esc(slT.title)+' <small class="dim">'+esc(slT.sub)+'</small>' : 'Felt Slots')+(SL.fun?' <small class="dim">· fun chips</small>':'')+'</h3>'+err;
    if(!SL.d3 && slT && window.FELT_SLOTSKINS) h += '<div class="sthemes">'+window.FELT_SLOTSKINS.THEMES.map(function(t){ return '<button class="sthm'+(t.key===slT.key?' on':'')+'" data-sltheme="'+t.key+'"'+(SL.spinning?' disabled':'')+'>'+window.FELT_SLOTSKINS.img(t,'7')+esc(t.title)+'</button>'; }).join('')+'</div>';
    if(!SL.fun && luckyOn()) h += '<div class="slucky"><b>LUCKY 10</b> 7s land more often right now · '+luckyLeft()+'</div>';
    else if(!SL.fun && LUCKY.nextAt > Date.now()) h += '<div class="slucky off" title="7s land more often for 10 minutes every hour">Lucky 10 in '+Math.max(1, Math.ceil((LUCKY.nextAt - Date.now())/60000))+' min: more 7s</div>';
    var won = SL.res && SL.res.mult>1;   // a single 7 only gives your bet back, so it doesn't light up like a win
    if(SL.d3){
      // sitting at the real machine: the reels on the cabinet are the game, this is just the bet card
      var slSlim = slChips() && cpSlim(); setTimeout(slSync, 0);
      h += '<i class="rldock rl3d'+(slSlim?' slim':'')+'"></i>'+(slChips() ? cpBtnsTag() : '');
      h += '<div class="rl3bet"><span>Bet <b>'+fmt(SL.bet)+'</b></span><span class="'+(won?'cgold':'')+'">Win <b id="swin">'+(SL.res&&SL.res.win?fmt(SL.res.win):'0')+'</b></span><span>Bank <b>'+fmt(slBank())+'</b></span></div>';
      h += '<div class="sres" id="sres">'+(SL.spinning ? 'Good luck' : SL.res ? (SL.res.mult>1 ? '<b class="cgold">'+esc(slName(SL.res))+'</b> pays '+SL.res.mult+'× your bet' : SL.res.mult===1 ? '<b>'+esc(slName(SL.res))+'</b> · your bet back' : 'No win. Pull again?') : (slChips()?'':'Pull the lever or press Space. ')+'Line up 7s and matching symbols on the center line.')+'</div>';
      h += '<div class="sbets">'+[10,50,100,500,1000,5000,10000].map(function(b){ return '<button class="sbet'+(SL.bet===b?' on':'')+'" data-sbet="'+b+'"'+(b>slBank()||SL.spinning?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
      h += '<div class="cbtns"><button class="btn gold" data-c="pull"'+(SL.spinning||!SL.bet||slBank()<SL.bet?' disabled':'')+'>'+(SL.bet?'Spin · '+fmt(SL.bet):'Put chips on BET')+'</button><button class="btn ghost" data-c="close">Done</button></div>';
      h += slPayHTML();
    } else {
    h += '<div class="slot'+(SL.spinning?' spinning':'')+(won?' won':'')+(slT&&slT.dark?' dark':'')+'"'+(slT?' style="--sbg1:'+slT.bg[0]+';--sbg2:'+slT.bg[1]+';--sink:'+slT.ink+';--sr1:'+slT.reel[0]+';--sr2:'+slT.reel[1]+'"':'')+'><div class="smarq">'+(slT ? esc(slT.name).split(' ').join(' <i>·</i> ') : 'FELT <i>·</i> CLASSIC <i>·</i> 777')+'</div><div class="sreels">';
    for(var r=0;r<3;r++) h += '<div class="sreel" id="sreel'+r+'"><div class="sstrip">'+slotStrip(r)+'</div><i class="sglass"></i></div>';
    h += '<i class="sline"></i></div>';
    h += '<div class="smeters"><div><small>BANK</small><b>'+fmt(slBank())+'</b></div><div><small>BET</small><b>'+fmt(SL.bet)+'</b></div><div class="'+(won?'hot':'')+'"><small>WIN</small><b id="swin">'+(SL.res&&SL.res.win?fmt(SL.res.win):'0')+'</b></div></div></div>';
    h += '<div class="sres" id="sres">'+(SL.spinning ? 'Good luck' : SL.res ? (SL.res.mult>1 ? '<b class="cgold">'+esc(slName(SL.res))+'</b> pays '+SL.res.mult+'× your bet' : SL.res.mult===1 ? '<b>'+esc(slName(SL.res))+'</b> · your bet back' : 'No win. Spin again?') : 'Line up 7s and matching symbols on the center line.')+'</div>';
    h += '<div class="sbets">'+[10,50,100,500,1000,5000,10000].map(function(b){ return '<button class="sbet'+(SL.bet===b?' on':'')+'" data-sbet="'+b+'"'+(b>slBank()||SL.spinning?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="pull"'+(SL.spinning||slBank()<SL.bet?' disabled':'')+'>Spin · '+fmt(SL.bet)+'</button><button class="btn ghost" data-c="close">Done</button></div>';
    h += slPayHTML();
    h += '<p class="fine">'+(SL.fun?'Fun chips '+fmt(slBank())+(slBank()<10?' · <a href="#" data-c="funrefill">get 5,000 more</a>':'')+'. Nothing real to win or lose.':'Chips only, just for fun. Press Space to spin.')+'</p>';
    }
  } else if(m==='invite'){
    var R = (CP.me && CP.me.refer) || {bonus:2500, welcome:1500, hands:5, count:0, earned:0, max:50};
    var MI = (window.FELT_SHOP && FELT_SHOP.REF_MILES) || [], nx = MI.filter(function(x){ return x.n > R.count; })[0];
    h += '<div class="inv-hero"><div class="czkick">Invite friends</div><h3>You get <b class="cgold">+'+fmt(R.bonus)+'</b> for every friend</h3><p class="hint">Your friend gets <b class="cgold">+'+fmt(R.welcome)+'</b> too, once they play '+R.hands+' hands. Bring more friends to unlock rewards nobody can buy.</p></div>'+(typeof czCodeCard==='function' && CP.me ? czCodeCard(true) : '');
    // the reward track
    var top = MI.length ? MI[MI.length-1].n : 10, pct = Math.min(100, R.count/top*100);
    h += '<div class="inv-track"><div class="inv-bar"><i style="width:'+pct.toFixed(1)+'%"></i></div>';
    MI.forEach(function(x){ var got = R.count >= x.n, it = x.item && FELT_SHOP.BY[x.item];
      h += '<div class="inv-node'+(got?' got':'')+'" style="left:'+(x.n/top*100).toFixed(1)+'%"><span class="inv-dot">'+(it ? czSwatchSafe(it) : '<i class="gp-chip">'+ICO.chip+'</i>')+'</span><b>'+x.n+' friend'+(x.n>1?'s':'')+'</b><small>'+(x.chips?'+'+fmt(x.chips):'+'+fmt(R.bonus))+(it?' · '+esc(it.name):'')+'</small></div>'; });
    h += '</div>';
    h += '<div class="cstat"><div><b>'+R.count+'</b><small>friends joined</small></div><div><b class="cgold">'+fmt(R.earned)+'</b><small>chips earned</small></div><div><b>'+(nx ? (nx.n - R.count) : 0)+'</b><small>'+(nx ? 'to the next reward' : 'all rewards unlocked')+'</small></div></div>';
    h += '<div class="inv-link"><input id="cInvLink" class="cinvlink" readonly value="'+esc(cInviteLink())+'" onfocus="this.select()"></div>';
    h += '<p class="fine">Up to '+R.max+' friends. Chips only, nothing to buy or cash out.</p>';
  } else if(m==='profile'){
    h += (typeof czProfileHTML==='function' ? czProfileHTML(err) : '');
  } else if(m==='roulette'){
    h += rlHTML(err);
  } else if(m==='craps'){
    h += crHTML(err);
  } else if(m==='ng'){
    h += ngHTML(err);
  } else if(m==='train'){
    h += trainHTML(err);
  } else if(m==='cardgames'){
    h += cardGamesHTML(err);
  } else if(m==='tcp'){
    h += cpDock(tcpHTML(err), 'tcp');
  } else if(m==='uth'){
    h += cpDock(uthHTML(err), 'uth');
  } else if(m==='lir'){
    h += cpDock(lirHTML(err), 'lir');
  } else if(m==='paigow'){
    h += cpDock(paigowHTML(err), 'paigow');
  } else if(m==='pulltab'){
    h += cpDock(pulltabHTML(err), 'pulltab');
  } else if(m==='war'){
    h += cpDock(warHTML(err), 'war');
  } else if(m==='reddog'){
    h += cpDock(rdHTML(err), 'reddog');
  } else if(m==='gifts'){
    h += giftsHTML();
  } else if(m==='stimulus'){
    h += stimHTML();
  } else if(m==='whatsnew'){
    h += whatsNewHTML();
  } else if(m==='leaders'){
    h += '<h3>Leaderboard</h3><p class="hint">Total chips, bank plus chips on tables. The top 10 wear a colored name tag on the casino floor that everyone sees: gold crown for #1, silver for #2, bronze for #3. Ranks update every minute.</p>';
    if(CP.leaders && CP.me){ var mi = -1; CP.leaders.forEach(function(x, i){ if(x.id===CP.me.player.id) mi = i; }); var t10 = CP.leaders[9];
      h += '<div class="leadme">'+(mi>=0 ? 'You’re <b>#'+(mi+1)+'</b>.'+(mi>0 ? ' '+fmt(CP.leaders[mi-1].total - CP.leaders[mi].total + 1)+' chips to pass '+esc(CP.leaders[mi-1].name)+'.' : ' You wear the crown.') : t10 ? 'You need '+fmt(Math.max(1, t10.total - ((CP.me.player.bank||0)) + 1))+' more chips to make the top 10.' : 'Get to 5,000 chips to show up here.')+'</div>'; }
    if(!CP.leaders) h += '<div class="loading" style="padding:20px"><div class="spin"></div></div>';
    else if(!CP.leaders.length) h += '<p class="hint">No players yet. Be the first!</p>';
    else { h += '<ol class="lead">'; CP.leaders.forEach(function(x, i){ var me = CP.me && CP.me.player.id===x.id; var rc = i===0?'r1':i===1?'r2':i===2?'r3':i<10?'rt':'', tg = i===0?'#1 RICHEST':i<3?'#'+(i+1):i<10?'TOP 10':''; h += '<li class="'+(me?'me ':'')+rc+'" data-cz="prof" data-id="'+esc(x.id)+'" role="button"><span class="lr">'+(i===0?ICO.crown:(i+1))+'</span><span class="ln">'+esc(x.name)+(tg?'<span class="ltag">'+tg+'</span>':'')+'</span><span class="lt">'+fmt(x.total)+'</span></li>'; }); h += '</ol>'; }
    h += '<div class="cbtns"><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '</div></div>';
  // the same panel again (a chip dropped, a number came in): swap what it says without fading it in from nothing
  var key = m+'|'+(m==='ng' && window.NG ? NG.game : ''), old = host._key===key && host.querySelector('.box'), top = old ? old.scrollTop : 0;
  host._key = key; host.innerHTML = h; if(old){ host.firstChild.classList.add('again'); var nb = host.querySelector('.box'); if(nb && top) nb.scrollTop = top; }
  var bx = host.querySelector('.box'); if(bx && !(CP.spin && CP.spin.going)) bx.insertAdjacentHTML('afterbegin', '<button class="mx" data-c="close" aria-label="Close">✕</button>');
  var a = $('cAmt'); if(a) a.addEventListener('input', function(){ CP.amt = +a.value; var v=$('cAmtV'); if(v) v.textContent = fmt(CP.amt); });
  var f = $('cAuthM'); if(f) f.addEventListener('submit', function(e){ e.preventDefault(); cModalAuth('signup'); });
  cFitModal();
}
// Games are laid out for a tall screen: on a short one (Chromebooks, laptops with the browser bars) shrink the whole
// game box to fit instead of hiding the bet buttons below a scroll.
function cFitModal(){
  var bx = document.querySelector('#cmodal .m-ng .box'); if(!bx) return;
  bx.style.zoom = ''; bx.style.maxHeight = 'none'; bx.style.overflow = 'visible';
  var h = bx.scrollHeight, room = innerHeight - 24, w = innerWidth;
  var z = Math.max(0.55, Math.min(1, room / h));
  if(z < 1){ bx.style.zoom = z.toFixed(3); } else { bx.style.maxHeight = ''; bx.style.overflow = ''; }
  if(w < 560){ bx.style.zoom = ''; bx.style.maxHeight = ''; bx.style.overflow = ''; }   // phones keep scrolling
}
window.addEventListener('resize', function(){ if(CP && CP.modal==='ng') cFitModal(); });
document.addEventListener('click', function(e){ if(e.target && e.target.getAttribute && e.target.getAttribute('data-cbg') && !(CP.spin && CP.spin.going) && !RLT.spinning && !SL.spinning && !(CP.modal==='ng' && NG.busy)){ CP.modal=null; cRenderModal(); } });
setInterval(function(){ if(CP.me && CP.modal==='wheel' && !(CP.spin && CP.spin.going)) cRenderModal(); }, 30000);

/* ---------- live chip leaders ---------- */
var LIVE = {list:null, at:0, busy:false};
function pollLeaders(force){
  if(LIVE.busy || !window.FELT_NET) return;
  if(!force && Date.now()-LIVE.at < 8000) return;
  LIVE.busy = true;
  cCall('comp.leaders').then(function(r){ LIVE.list = r.leaders||[]; LIVE.at = Date.now(); LIVE.busy=false; cLiveRefresh(); }).catch(function(){ LIVE.busy=false; });
}
function cLiveRefresh(){
  if(L.screen==='landing' && L.view==='comp'){ var el=$('cLive'); if(el) el.innerHTML = liveListHTML(5); }
  if(L.screen==='room' && L.tab==='lead' && L.room){ var el2=$('cLiveRoom'); if(el2) el2.innerHTML = liveListHTML(10); }
}
setInterval(function(){ if(document.hidden) return; if((L.screen==='landing' && L.view==='comp') || (L.screen==='room' && L.tab==='lead')) pollLeaders(); }, 3000);
function liveListHTML(n){
  if(!LIVE.list){ pollLeaders(true); return '<div class="pl-none">Loading…</div>'; }
  if(!LIVE.list.length) return '<div class="pl-none">No players yet.</div>';
  var h = '<ol class="lead">';
  LIVE.list.slice(0,n).forEach(function(x,i){ var me = CP.me && CP.me.player.id===x.id; h += '<li class="'+(me?'me':'')+'"><span class="lr">'+(i===0?ICO.crown:(i+1))+'</span><span class="ln">'+esc(x.name)+'</span><span class="lt">'+fmt(x.total)+'</span></li>'; });
  return h + '</ol>';
}
function leadersTab(room){
  var rows = room.seats.map(function(s,i){ return s ? {s:s, i:i, c:chipsOf(room, s)} : null; }).filter(Boolean).sort(function(a,b){ return b.c-a.c; });
  var h = '<div class="ltitle">At this table <span class="livedot"></span> live</div><ol class="lead">';
  rows.forEach(function(o,k){ var me = o.s.id===MY_ID && !o.s.bot; h += '<li class="'+(me?'me':'')+'"><span class="lr">'+(k===0?ICO.crown:(k+1))+'</span><span class="ln">'+esc(me?'You':seatLabel(o.s))+(o.s.bot?' <small class="dim">bot</small>':'')+'</span><span class="lt">'+fmt(o.c)+'</span></li>'; });
  h += '</ol>';
  if(window.FELT_WEB){ h += '<div class="ltitle" style="margin-top:14px">All competitive players <span class="livedot"></span> live</div><div id="cLiveRoom">'+liveListHTML(10)+'</div><p class="fine">Bank plus chips on tables, updated every few seconds.</p>'; pollLeaders(); }
  return h;
}

/* ---------- chip tray: chips to play with while you wait (this device only) ---------- */
var TRAY = { stacks:null, el:null, drag:null, lastTap:{i:-1,t:0} };
var TRAY_COL = ['w','r','b','g','k','p'];
function trayInit(el){
  if(!el) return; TRAY.el = el;
  if(!TRAY.stacks){ try{ TRAY.stacks = JSON.parse(localStorage.getItem('felt-tray')||'null'); }catch(e){} }
  if(!TRAY.stacks || TRAY.stacks.length!==6) TRAY.stacks = TRAY_COL.map(function(c){ var a=[]; for(var k=0;k<7;k++) a.push(c); return a; });
  trayDraw();
  el.addEventListener('pointerdown', trayDown);
}
function traySave(){ try{ localStorage.setItem('felt-tray', JSON.stringify(TRAY.stacks)); }catch(e){} }
function trayChip(c, k){ return '<i class="tc tc-'+c+'" style="--k:'+k+'"></i>'; }
function trayDraw(){
  if(!TRAY.el) return;
  var h = '<div class="tray-in">';
  TRAY.stacks.forEach(function(st, i){ h += '<div class="tstack" data-ts="'+i+'">'+st.map(trayChip).join('')+'</div>'; });
  h += '</div><div class="tray-tip">Drag chips between stacks · tap to riffle · double-tap to spin · <a href="#" data-tray="sort">sort</a></div>';
  TRAY.el.innerHTML = h;
}
function trayStackAt(x, y){
  var els = TRAY.el.querySelectorAll('.tstack'), best=-1, bd=1e9;
  els.forEach(function(e){ var r=e.getBoundingClientRect(); var cx=r.left+r.width/2, cy=r.bottom-10; var d=Math.hypot(x-cx, (y-cy)*0.6); if(d<bd){ bd=d; best=+e.getAttribute('data-ts'); } });
  return bd < 90 ? best : -1;
}
function trayDown(e){
  var sEl = e.target.closest('.tstack'); if(!sEl) return;
  var i = +sEl.getAttribute('data-ts'), st = TRAY.stacks[i]; if(!st.length) return;
  e.preventDefault();
  var top = sEl.lastElementChild, r = top.getBoundingClientRect();
  TRAY.drag = {i:i, x0:e.clientX, y0:e.clientY, moved:false, ghost:null, ox:e.clientX-r.left, oy:e.clientY-r.top, c:st[st.length-1], w:r.width, id:e.pointerId};
  try{ TRAY.el.setPointerCapture(e.pointerId); }catch(er){}
  TRAY.el.addEventListener('pointermove', trayMove);
  TRAY.el.addEventListener('pointerup', trayUp);
  TRAY.el.addEventListener('pointercancel', trayUp);
}
function trayMove(e){
  var d = TRAY.drag; if(!d) return;
  if(!d.moved && Math.hypot(e.clientX-d.x0, e.clientY-d.y0) > 6){
    d.moved = true;
    TRAY.stacks[d.i].pop(); trayDraw();
    var g = document.createElement('i'); g.className = 'tc tc-'+d.c+' tghost'; g.style.width = d.w+'px'; document.body.appendChild(g); d.ghost = g;
    sound('chip');
  }
  if(d.ghost){ d.ghost.style.left = (e.clientX-d.ox)+'px'; d.ghost.style.top = (e.clientY-d.oy)+'px';
    var t = trayStackAt(e.clientX, e.clientY); TRAY.el.querySelectorAll('.tstack').forEach(function(x){ x.classList.toggle('hot', +x.getAttribute('data-ts')===t); }); }
}
function trayUp(e){
  var d = TRAY.drag; TRAY.drag = null; if(!d) return;
  TRAY.el.removeEventListener('pointermove', trayMove); TRAY.el.removeEventListener('pointerup', trayUp); TRAY.el.removeEventListener('pointercancel', trayUp);
  if(d.moved){
    var t = trayStackAt(e.clientX, e.clientY); if(t<0 || TRAY.stacks[t].length>=14) t = d.i;
    TRAY.stacks[t].push(d.c); if(d.ghost) d.ghost.remove();
    trayDraw(); traySave(); sound('chip');
    var tEl = TRAY.el.querySelector('[data-ts="'+t+'"]'); if(tEl && tEl.lastElementChild) tEl.lastElementChild.classList.add('drop');
    return;
  }
  // a tap: riffle, or spin on double-tap
  var now2 = Date.now(), el = TRAY.el.querySelector('[data-ts="'+d.i+'"]');
  if(TRAY.lastTap.i===d.i && now2-TRAY.lastTap.t < 320){
    TRAY.lastTap = {i:-1,t:0};
    var top = el && el.lastElementChild; if(top){ top.classList.remove('spin'); void top.offsetWidth; top.classList.add('spin'); }
    sound('chip'); setTimeout(function(){ sound('chip'); }, 500);
  } else {
    TRAY.lastTap = {i:d.i, t:now2};
    if(el){ el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }
    sound('chip'); setTimeout(function(){ sound('chip'); }, 150); setTimeout(function(){ sound('chip'); }, 300);
  }
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-tray]'); if(!t) return; e.preventDefault();
  var all = [].concat.apply([], TRAY.stacks);
  TRAY.stacks = TRAY_COL.map(function(c){ return all.filter(function(x){ return x===c; }); });
  trayDraw(); traySave(); sound('chip');
  TRAY.el.querySelectorAll('.tstack').forEach(function(x){ x.classList.add('go'); });
});

/* ---------- slots ---------- */
var SL = {bet:10, spinning:false, res:null, cur:['7','B','S'], fun:false, theme:'vegas'};
// themed machines (5.22): same symbols and payouts, each theme just draws and names them its own way
function slTh(){ var K = window.FELT_SLOTSKINS; return K ? K.theme(SL.theme) : null; }
function slSym(s){ var K = window.FELT_SLOTSKINS, T = slTh(); return T ? K.img(T, s) : SL_SYM[s]; }
function slName(res){ var K = window.FELT_SLOTSKINS, T = slTh(); return (T && res && res.mult && K.winName(T, res.reels, res.mult)) || (res && res.name) || ''; }
function slPayHTML(){ var T = slTh(), S = T ? T.sym : null, n = function(k,i){ return S ? S[k][i] : (k==='7'?'7':'BAR'); };
  return '<details class="spay"><summary>Payouts (times your bet)</summary><div class="spgrid">'+
    '<span>'+slSym('7')+slSym('7')+slSym('7')+'</span><b>200×</b><span>'+slSym('B')+slSym('B')+slSym('B')+'</span><b>50×</b>'+
    '<span>Any two '+slSym('7')+'</span><b>12×</b><span>Three of a kind: '+['S','H','D','C'].map(slSym).join('')+'</span><b>8×</b>'+
    '<span>Any two '+slSym('B')+'</span><b>3×</b><span>'+(T ? esc(T.red)+' '+slSym('H')+slSym('D')+' or '+esc(T.black)+' '+slSym('S')+slSym('C') : 'All red or all black')+'</span><b>2×</b>'+
    '<span>One '+slSym('7')+'</span><b>Bet back</b></div></details>'; }
function slWinSound(){ var T = slTh(); if(typeof sound==='function') sound('slwin:'+((T&&T.win)||'bells')); }
function slBank(){ return SL.fun ? funBank() : cBank(); }
// same reels and payouts as the server, for fun chips in classic FELT
var SL_W = {S:4,H:4,D:4,C:4,B:2,'7':1};
function slReel(){ var t=19, x=(crypto.getRandomValues(new Uint32Array(1))[0])%t; for(var k in SL_W){ if(x<SL_W[k]) return k; x-=SL_W[k]; } return 'S'; }
function slPay(a){ var n7=a.filter(function(x){return x==='7';}).length, nB=a.filter(function(x){return x==='B';}).length;
  if(n7===3) return [200,'Triple 7s']; if(nB===3) return [50,'Triple BAR']; if(n7===2) return [12,'Two 7s']; if(a[0]===a[1]&&a[1]===a[2]) return [8,'Three of a suit'];
  if(a.every(function(x){return x==='H'||x==='D';})) return [2,'All red']; if(a.every(function(x){return x==='S'||x==='C';})) return [2,'All black']; if(nB===2) return [3,'Two BARs']; if(n7===1) return [1,'Lucky 7']; return [0,'']; }
var SL_SYM = (function(){
  function suit(d, c){ return '<svg class="sy" viewBox="0 0 40 40"><path d="'+d+'" fill="'+c+'"/></svg>'; }
  var SP='M20 4C14 12 6 16 6 23a7 7 0 0 0 12 5l-2 8h8l-2-8a7 7 0 0 0 12-5c0-7-8-11-14-19z', HE='M20 35C9 26 5 21 5 14.5A7.5 7.5 0 0 1 20 10a7.5 7.5 0 0 1 15 4.5C35 21 31 26 20 35z',
      DI='M20 3l13 17-13 17L7 20z', CL='M20 4a7 7 0 0 0-5.8 10.9A7 7 0 1 0 17 27l-2 9h10l-2-9a7 7 0 1 0 2.8-12.1A7 7 0 0 0 20 4z';
  return {S:suit(SP,'url(#sgk)'), C:suit(CL,'url(#sgk)'), H:suit(HE,'url(#sgr)'), D:suit(DI,'url(#sgr)'),
    B:'<svg class="sy" viewBox="0 0 60 30"><rect x="2" y="3" width="56" height="24" rx="4" fill="url(#sgb)" stroke="#2a2a2a" stroke-width="1.5"/><text x="30" y="21" text-anchor="middle" font-family="Inter,sans-serif" font-weight="900" font-size="15" letter-spacing="2" fill="#f4f4f4">BAR</text></svg>',
    '7':'<svg class="sy" viewBox="0 0 40 44"><path d="M7 5h27v6L19 40h-8l14-27H7z" fill="url(#sg7)" stroke="#e9bd55" stroke-width="2.2" stroke-linejoin="round"/></svg>'};
})();
// gradients used by the reel symbols, added to the page once
(function(){ var d = document.createElement('div'); d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML = '<svg><defs><linearGradient id="sgk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f48"/><stop offset="1" stop-color="#07080a"/></linearGradient><linearGradient id="sgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8323f"/><stop offset="1" stop-color="#8e0b16"/></linearGradient><linearGradient id="sg7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4d4d"/><stop offset=".55" stop-color="#c3101c"/><stop offset="1" stop-color="#7a0610"/></linearGradient><linearGradient id="sgb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b4f57"/><stop offset=".5" stop-color="#16181c"/><stop offset="1" stop-color="#2c2f35"/></linearGradient></defs></svg>';
  (document.body ? document.body.appendChild(d) : document.addEventListener('DOMContentLoaded', function(){ document.body.appendChild(d); })); })();
var SL_ORDER = ['S','H','7','C','D','B','H','S','D','C'];
function slotStrip(r){ var h=''; for(var k=0;k<3;k++) h += '<div class="scell">'+slSym(k===1 ? SL.cur[r] : SL_ORDER[(r*3+k)%SL_ORDER.length])+'</div>'; return h; }
document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-sltheme]'); if(b && !SL.spinning){ SL.theme = b.getAttribute('data-sltheme'); SL.res = null; try{ localStorage.setItem('felt.sltheme', SL.theme); }catch(_){} cRenderModal(); } });
try{ var _slt = localStorage.getItem('felt.sltheme'); if(_slt) SL.theme = _slt; }catch(_){}
document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-sbet]'); if(b && !SL.spinning){ SL.bet = +b.getAttribute('data-sbet'); cRenderModal(); } });
function slCount(v){
  var el = $('swin'); if(!el) return; var t0 = performance.now(), d = Math.min(1600, 500 + v/4);
  (function f(t){ var k = Math.min(1, (t-t0)/d); el.textContent = fmt(Math.round(v*(1-Math.pow(1-k,3)))); if(k<1 && document.body.contains(el)) requestAnimationFrame(f); })(t0);
}
document.addEventListener('keydown', function(e){ if(e.code==='Space' && CP.modal==='slots' && !SL.spinning && !/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')){ e.preventDefault(); slotPull(); } });
addEventListener('felt:lever', function(){ if(CP.modal==='slots' && SL.d3 && !SL.spinning) slotPull(); });
// real chips at the machine: your bet sits on the tray, drops in when you spin, and wins pour back out
function slChips(){ var C = window.FELT_CASINO; return SL.d3 && C && C.chips && C.chips.on && C.chips.game==='slots' ? C.chips : null; }
function slChipBet(k, v){
  if(SL.spinning) return false; var laid = SL.bet > slBank() ? 0 : SL.bet, nx = Math.max(0, laid + v);
  if(v > 0 && nx > slBank()){ toast('Not enough chips for that.'); return false; }
  if(nx > 10000){ toast('The most you can bet here is 10,000.'); return false; }
  SL.bet = nx; SL.res = null; CP.err = ''; cRenderModal(); return true;
}
function slSync(){
  var c = slChips(); if(!c) return;
  if(SL.spinning){ c.stacks(slBank()); c.acts([]); return; }
  var laid = SL.bet > slBank() ? 0 : SL.bet; c.bets(laid ? {bet:laid} : {}); c.stacks(slBank() - laid); c.acts(tbPlatesFor());
}
function slotPull(){
  if(SL.spinning) return;
  if(slBank()<SL.bet){ CP.err = SL.fun ? 'Not enough fun chips for this bet.' : 'Not enough chips for this bet. Pick a smaller one.'; cRenderModal(); return; }
  if(!SL.bet) return;
  SL.spinning = true; SL.res = null; CP.err=''; if(slChips()) slChips().feed(); cRenderModal();
  var lite = document.documentElement.classList.contains('lite');
  // build long strips that will roll and land on the result
  var strips = [0,1,2].map(function(r){ var el = document.querySelector('#sreel'+r+' .sstrip'); return el; });
  sound('chip');
  (SL.fun ? Promise.resolve((function(){ if(funBank()<SL.bet) throw new Error('Not enough fun chips.'); var reels=[slReel(),slReel(),slReel()], pr=slPay(reels), win=SL.bet*pr[0]; funBank(funBank()-SL.bet+win); return {reels:reels, win:win, mult:pr[0], name:pr[1], bank:funBank()}; })()) : cCall('comp.slot', {bet:SL.bet})).then(function(res){
    if(CP.me && !SL.fun) CP.me.player.bank = res.bank - res.win;
    var fin = function(){
      SL.spinning = false; SL.cur = res.reels; SL.res = res; if(res.lucky) luckySet(res.lucky);
      if(CP.me && !SL.fun) CP.me.player.bank = res.bank;
      cRenderModal(); if(res.win && slChips()) slChips().pay(res.win);
      if(res.mult>1){ slWinSound(); slCount(res.win); if(window.FELT_CASINO && SL.d3 && FELT_CASINO.slotWin) FELT_CASINO.slotWin(res.mult); if(res.mult>=50 && typeof cinema==='function') winCine(slName(res), '+'+fmt(res.win)+' chips', 3); }
      if(!SL.fun) cCall('comp.me').then(cGotMe).catch(function(){});
    };
    var C3 = window.FELT_CASINO;
    if(SL.d3 && C3 && C3.slotSpin){ var tk = 0, ti = setInterval(function(){ sound('card'); if(++tk>=3) clearInterval(ti); }, 700); C3.slotSpin(res.reels).then(fin, fin); return; }
    strips.forEach(function(el, r){
      if(!el) return;
      var n = (lite ? 8 : 18) + r*(lite ? 3 : 7), h = '';
      for(var k=0;k<n;k++) h += '<div class="scell">'+slSym(SL_ORDER[(k*7+r*3)%SL_ORDER.length])+'</div>';
      h += '<div class="scell">'+slSym(SL_ORDER[(r+5)%SL_ORDER.length])+'</div><div class="scell">'+slSym(res.reels[r])+'</div><div class="scell">'+slSym(SL_ORDER[(r+2)%SL_ORDER.length])+'</div>';
      el.innerHTML = h; el.style.transition='none'; el.style.transform='translateY(0)';
      void el.offsetHeight;
      var cell = el.firstChild ? el.firstChild.offsetHeight : 60;
      el.style.transition = 'transform '+(900+r*450)+'ms cubic-bezier(.3,.05,.2,1.06)';
      el.style.transform = 'translateY(-'+(n*cell)+'px)';
      el.parentNode.classList.add('blur');
      setTimeout(function(){ el.parentNode.classList.remove('blur'); el.parentNode.classList.add('stop'); sound('card'); }, 820+r*450);
    });
    setTimeout(function(){
      SL.spinning = false; SL.cur = res.reels; SL.res = res; if(res.lucky) luckySet(res.lucky);
      if(CP.me && !SL.fun) CP.me.player.bank = res.bank;
      cRenderModal();
      if(res.mult>1){ slWinSound(); slCount(res.win); if(window.FELT_CASINO && SL.d3 && FELT_CASINO.slotWin) FELT_CASINO.slotWin(res.mult); if(res.mult>=50 && typeof cinema==='function') winCine(slName(res), '+'+fmt(res.win)+' chips', 3); }
      if(!SL.fun) cCall('comp.me').then(cGotMe).catch(function(){});
    }, 900+2*450+120);
  }).catch(function(e){ SL.spinning=false; CP.err=(e&&e.message)||'Couldn’t spin.'; cRenderModal(); });
}
