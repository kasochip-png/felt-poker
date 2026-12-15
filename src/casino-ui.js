
/* ================= 3D CASINO LOBBY (first screen) =================
   The casino scene itself is an ES module (/casino.js, three.js) loaded on demand.
   Everything in the casino is competitive: chips come from your saved bank.
   Classic FELT (casual tables, room codes) is a door in the back of the casino. */
var CZ = { online:0, friends:null, ready:false, failed:false, loading:false, sheet:null, sel:null, liveT:null, preview:null, shopTab:'hat', meKey:'', tickAt:0, inited:false, intro:false };
var CZ_THEMES = [['lux','Modern Luxury','Dark marble, walnut and warm light'],['vegas','Vegas Floor','Red carpet, gold and chandeliers'],['lounge','Modern Lounge','Bright marble, clean and calm'],['roller','High-Roller Room','Dark wood and brass'],['neon','Neon Night','Glowing lights after dark'],['resort','Sunset Rooftop','Open air, palms and sunset']];
var CZ_NAMES = {poker:'Texas Hold’em', blackjack:'Blackjack', inbetween:'In-Between'};
var _czGL = null;
function czGL(){ if(_czGL===null){ try{ var c=document.createElement('canvas'); _czGL = !!(c.getContext('webgl2')||c.getContext('webgl')); }catch(e){ _czGL=false; } } return _czGL; }
function czWanted(){ return !!window.FELT_WEB && !CZ.failed && !/[?&]classic\b/.test(location.search) && czGL() && 'noModule' in HTMLScriptElement.prototype; }
function czTouch(){ return !!(window.matchMedia && matchMedia('(pointer:coarse)').matches); }
// Chromebooks and other low-power laptops get the light version automatically (?full forces the full look, ?lite forces light)
function czWeak(){ if(/[?&]full\b/.test(location.search)) return false; var n = navigator, ua = n.userAgent||''; return /CrOS/.test(ua) || (n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4); }
function czLite(){ return document.documentElement.classList.contains('lite') || (!!window.FELT_SAVER && !/[?&]full\b/.test(location.search)) || czTouch() || czWeak() || /[?&]lite\b/.test(location.search); }
// Themes are released one at a time: only these are open, the rest show as Coming soon (?themes=all previews them)
var CZ_READY = /[?&]themes=all\b/.test(location.search) ? ['lux','vegas','lounge','roller','neon','resort'] : ['lux'];
function czReady(k){ return CZ_READY.indexOf(k)>=0; }
function czTheme(){ var k='lux'; try{ k = localStorage.getItem('felt.czTheme') || 'lux'; }catch(e){} return czReady(k) ? k : 'lux'; }
function czSetTheme(k){ try{ localStorage.setItem('felt.czTheme', k); }catch(e){} if(window.FELT_CASINO) window.FELT_CASINO.setTheme(k); czMe(true); }
function czIsOn(){ return L.screen==='landing' && L.view==='casino'; }

function czRender(){
  var app = $('app'); if(!app) return;
  if(!$('cz')){
    app.innerHTML = '<div class="cz" id="cz"><div class="czc" id="czc"></div>'+
      '<div class="czload" id="czLoad"><div class="czlogo big">FELT</div><div class="czbar"><i></i></div><small>Opening the casino doors…</small></div>'+
      '<header class="czt" id="czTop"></header><div class="cznotice" id="czNotice" style="display:none"></div><div class="czhov" id="czHov"></div><div class="czhint" id="czHint"></div><div class="czfn" id="czFn"></div><button class="cznear" id="czNear" data-cz="near"></button><button class="czprop" id="czProp" data-cz="prop"></button><div class="czmeet" id="czMeet"></div>'+(czTouch()?'<div class="czstick" id="czStick"><i></i></div>':'')+
      '<aside class="czsheet" id="czSheet"></aside><div id="toast"></div><div id="fx"></div></div>';
    czBoot();
  }
  czTop(); czSheet(); czHint(); czMe(); paintToast(); czNoticePaint();
  if(L.err){ var m = L.err; L.err=''; toast(m); }
}
function czBoot(){
  if(CZ.ready){ czMount(); return; }
  if(CZ.loading) return; CZ.loading = true;
  var t0 = Date.now();
  import('/casino.js?v=__CZV__').then(function(){ CZ.ready = true; CZ.loading = false; if(czIsOn()) czMount(); })
    .catch(function(e){ console.error('casino', e); CZ.loading=false; czFail(); });
  setTimeout(function(){ if(!CZ.ready && !CZ.failed && czIsOn()){ var s = document.querySelector('#czLoad small'); if(s) s.textContent = 'Still loading… the first visit takes a moment.'; } }, 7000);
}
// The casino keeps running behind any table you play at, so you're still in the room.
function room3dWanted(){ return !!window.FELT_WEB && !CZ.failed && !/[?&]flat\b/.test(location.search) && czGL() && 'noModule' in HTMLScriptElement.prototype; }
function room3d(room){
  if(!room || !room3dWanted()) return;
  var el = document.getElementById('bg3d');
  if(!el){ el = document.createElement('div'); el.id = 'bg3d'; el.className = 'bg3d'; document.body.insertBefore(el, document.body.firstChild); }
  document.documentElement.classList.add('in3d');
  var go = function(){ var C = window.FELT_CASINO; if(!C || !document.getElementById('bg3d')) return;
    if(C.mountedOn===el && el._game===room.game+room.code){ room3dPeople(C, room); return; }
    try{ C.mount(el, { theme: czTheme(), lite: czLite(), aa: !czLite(), onLookEnd: function(){ if(L.look3d){ look3d(false); if(L.room) renderHeader(L.room); } } }); C.backdrop(room.game, room.code); el._game = room.game+room.code; room3dPeople(C, room); room3dLive(room); }catch(e){ console.error(e); room3dOff(); } };
  if(CZ.ready) go();
  else if(!CZ.loading){ CZ.loading = true; import('/casino.js?v=__CZV__').then(function(){ CZ.ready = true; CZ.loading = false; go(); }).catch(function(){ CZ.loading = false; CZ.failed = true; room3dOff(); }); }
}
// Which numbered table did you join? Ask the server for the live tables, then sit at that exact table.
function room3dLive(room){
  var code = room.code;
  fetch('/api/tables').then(function(r){ return r.json(); }).then(function(d){
    var C = window.FELT_CASINO; if(!C || !L.room || L.room.code!==code) return;
    var tables = (d.tables||[]).filter(function(t){ return t.comp && !t.solo; }).map(function(t){ return {comp:true, game:t.game, code:t.code, stakes:t.stakes||0, host:t.host, people:t.people||[], label:cStakes(t.game, t.stakes||0).label}; });
    var before = C.tableNum(code); C.setLive({tables:tables, rooms:[]});
    var now = C.tableNum(code);
    if(now && now!==before){ C.backdrop(L.room.game, code); room3dPeople(C, L.room); }
    if(now){ try{ renderHeader(L.room); }catch(e){} }
  }).catch(function(){});
}
// Look around: hide the table and drag to look around the casino from your seat.
function look3d(on){ L.look3d = !!on; document.documentElement.classList.toggle('look3d', !!on); var C = window.FELT_CASINO; if(C && C.lookAround) C.lookAround(!!on); }
// Playing on the real 3D table: every card, chip and name plate is pinned to its spot on the table you sit at.
function hud3dLocal(room, box, x, y){
  var tall = isTall(), u, w;
  if(room.game==='blackjack'){ u = (x-50)/40; w = (y-50)/36; } else { u = (x-50)/(tall?40:45); w = (y-53)/(tall?39:38); }
  if(room.game==='poker') return {x:u*3.25, z:w*2.1};
  return {x:box.cx+u*(box.rx-0.5), z:box.cz+w*(box.rz-0.5)};
}
function hud3d(){
  var C = window.FELT_CASINO, room = L.room;
  if(!C || !C.tableToScreen || !room || !document.documentElement.classList.contains('in3d')) return;
  var side = document.querySelector('.room > .side'), sw = side && side.offsetParent && !isTall() ? side.getBoundingClientRect().width : 0; if(C.setInset) C.setInset(sw);
  var box = C.tableBox(); if(!box) return;
  var tall = isTall(), cx = room.game==='poker'?0:box.cx, cz = room.game==='poker'?0:box.cz;
  var cv = document.querySelector('#bg3d canvas'), cr = cv && cv.getBoundingClientRect(); if(!cr || !cr.width) return;
  var prc = {}, els = document.querySelectorAll('#stage .plane > *, #stage .overlay > *');
  for(var k=0;k<els.length;k++){
    var el = els[k], d = el.dataset;
    if(d.sx==null){
      var l = parseFloat(el.style.left), t = parseFloat(el.style.top), inPlane = el.parentNode.classList.contains('plane'), cl = el.classList;
      if(isNaN(l)||isNaN(t)){ if(cl.contains('board')){ l=50; t=47; } else if(cl.contains('pot')){ l=50; t=23; } else if(cl.contains('street')){ l=50; t=64; } else if(cl.contains('banner')){ l=50; t=66; } else { d.sx='x'; continue; } }
      // seat spots are laid out in table-plane %; overlay items are in stage %, so turn those into plane % first
      var sp = inPlane ? {x:l, y:t} : {x:(l-(tall?5:7))*100/(tall?90:86), y:(t-(tall?7:6))*100/(tall?84:85)};
      d.sx = sp.x; d.sy = sp.y; d.hy = inPlane ? 1.0 : 1.05; d.seat = cl.contains('seat') ? 1 : 0;
    }
    if(d.sx==='x') continue;
    var lc = hud3dLocal(room, box, +d.sx, +d.sy);
    if(+d.seat){ lc.x = cx+(lc.x-cx)*0.74; lc.z = cz+(lc.z-cz)*0.74; }   // name plates sit on the rail in front of each player
    var q = C.tableToScreen(lc.x, +d.hy, lc.z); if(!q) continue;
    // tableToScreen gives % of the 3D view; turn that into % of this element's own box
    var par = el.parentNode, pk = par.className, pr = prc[pk] || (prc[pk] = par.getBoundingClientRect()); if(!pr.width || !pr.height) continue;
    var px = cr.left + q.x*cr.width/100, py = cr.top + q.y*cr.height/100;
    el.style.left = ((px-pr.left)*100/pr.width).toFixed(2)+'%'; el.style.top = ((py-pr.top)*100/pr.height).toFixed(2)+'%'; el.style.visibility = q.on ? '' : 'hidden';
  }
}
window.__feltOnCam = hud3d;
function room3dPeople(C, room){
  if(!C.seatPeople) return; var me = MY_ID, list = [];
  var box = C.tableBox && C.tableBox(), mi = mySeat(room), N = room.seats.length;
  (room.seats||[]).forEach(function(s, i){ if(!s || s.id===me) return;
    var o = { name: seatLabel(s), look: s.bot ? null : ((CP.looks||{})[s.id] || null) };
    if(s.bot && s.tell && Math.abs(Date.now() - s.tell.t) < 12000 && !s.folded) o.tell = s.tell.k;   // body-language tells (casual bots only)
    if(box){ var v = mi>=0 ? (i-mi+N)%N : i, p = room.game==='blackjack' ? bjSeatPos(i, room) : pokerSeatPos(v, N), lc = hud3dLocal(room, box, p.x, p.y);
      if(room.game!=='poker'){ var cx = box.cx, cz = box.cz; lc.x = cx+(lc.x-cx)*1.15; lc.z = cz+(lc.z-cz)*1.15; }
      o.sx = lc.x; o.sz = lc.z; }
    list.push(o); });
  C.seatPeople(list);
}
function room3dOff(){
  if(L.look3d) look3d(false);
  var el = document.getElementById('bg3d'); if(el) el.remove();
  document.documentElement.classList.remove('in3d');
}
/* Sky Run (parkour): the server keeps best times and the top 10 */
function czPkTop(){ var C = window.FELT_CASINO; if(!C || !C.pkSet) return; cCall('comp.parkour', {act:'top'}).then(function(r){ var mine = CP.me && CP.me.stats ? CP.me.stats.pkBest || 0 : 0; C.pkSet(mine, r.top || []); }).catch(function(){}); }
function czParkour(e){
  var C = window.FELT_CASINO; if(!e || !CP.me) return;
  if(e.act === 'start'){ cCall('comp.parkour', {act:'start'}).catch(function(){}); return; }
  if(e.act !== 'finish') return;
  cCall('comp.parkour', {act:'finish', ms:e.ms}).then(function(r){
    cGotMe(r); if(C && C.pkSet) C.pkSet(r.best, r.top || []);
    var rank = (r.top || []).findIndex(function(x){ return x.me; });
    if(r.newBest){ sound('win'); confetti(); }
    toast((r.newBest ? 'New best! ' : 'Finished! ') + (rank >= 0 ? '#' + (rank+1) + ' on the Sky Run board · ' : '') + '+' + r.xp + ' XP');
  }).catch(function(err){ toast('Sky Run time not saved: ' + ((err && err.message) || 'offline')); });
}
function czFail(){ CZ.failed = true; if(czIsOn()){ L.view = 'home'; renderLanding(); toast('The 3D casino can’t run on this browser, so here’s classic FELT.'); } }
function czMount(){
  var host = $('czc'), C = window.FELT_CASINO; if(!host || !C) return;
  try{
    C.mount(host, { theme: czTheme(), lite: czLite(), aa: !czLite(), thirdPerson: true, onPick: czPick, onHover: czHover, onTick: czTick, onNear: czNear, onRoam: czRoam, onLock: function(on){ CZ.locked = on; czHint(); }, onProp: function(r){ if(r && r.text) setTimeout(function(){ toast(r.text); }, r.delay||0); }, onParkour: czParkour });
    setTimeout(czGiftArt, 4000);
    czStickInit();
  }catch(e){ console.error(e); czFail(); return; }
  CZ.meKey = ''; czMe(); czPoll(true); czLobbyInit(); setTimeout(czPkTop, 1500); if(CP.authDone && !CP.me) setTimeout(czNeedName, 300);
  setTimeout(function(){ var l = $('czLoad'); if(l) l.classList.add('gone'); }, 250);
  if(!CZ.intro){ CZ.intro = true; var seen = null; try{ seen = localStorage.getItem('felt.czTheme'); }catch(e){}
    if(czGrandDue()) setTimeout(czGrand, 600);
    else if(!seen) setTimeout(function(){ if(czIsOn() && !CP.modal && CP.me){ CZ.sheet = null; CP.modal = 'whatsnew'; cRenderModal(); } }, 700);
    else if(cRef() && !CP.me) setTimeout(function(){ if(czIsOn() && !CZ.sheet){ CZ.sheet='auth'; czSheet(); } }, 700); }
}
// ---------- other players: send where you are, draw where they are ----------
var LOBBYP = {last:'', at:0, on:false};
function czLobbyInit(){
  if(LOBBYP.on || !window.FELT_NET) return; LOBBYP.on = true;
  FELT_NET.on('lobby.peers', function(list){
    var C = window.FELT_CASINO; if(!C || !C.setPeers) return;
    var myId = CP.me && CP.me.player && CP.me.player.id;
    C.setPeers(czIsOn() ? (list||[]).filter(function(p){ return p.id !== myId; }) : []);
  });
  FELT_NET.on('lobby.emote', function(d){
    var C = window.FELT_CASINO; if(!C || !d || !czIsOn()) return;
    var myId = CP.me && CP.me.player && CP.me.player.id, mine = d.id === myId;
    C.peerSay(mine ? 'me' : d.id, d.kind==='wave' ? '\u{1F44B} '+(mine?'You wave':d.name+' waves') : d.text, d.kind==='wave');
    if(!mine && d.to === myId && d.kind !== 'give') toast(d.name+(d.kind==='wave'?' waved at you':': '+d.text));
  });
  FELT_NET.onConnect(function(){ LOBBYP.last=''; FELT_NET.emit('lobby.watch'); });
  FELT_NET.emit('lobby.watch');
  setInterval(function(){
    var C = window.FELT_CASINO; if(!C || !CP.me || document.hidden) return;
    if(!czIsOn()){ if(LOBBYP.last){ FELT_NET.emit('lobby.leave'); LOBBYP.last=''; } return; }
    var p = C.myPose; if(!p) return; czMeetTick(C, p);
    var k = JSON.stringify(p), t = Date.now();
    if(k===LOBBYP.last && t - LOBBYP.at < 4000) return;
    LOBBYP.last = k; LOBBYP.at = t; FELT_NET.emit('lobby.pos', p);
  }, 100);
}
// meeting someone: walk up to a real player and a small bar offers a wave, a few friendly words, or a chip gift
var MEET = {id:null, name:'', open:null, busy:false};
var MEET_SAYS = [['hi','Hi!'],['gl','Good luck!'],['gg','Good game!'],['nice','Nice!'],['ty','Thanks!'],['join','Want to play?']];
function czMeetTick(C, me){
  var best = null, bd = 4.2;
  if(!me.sit && !CZ.sheet && !CP.modal) (C.peers||[]).forEach(function(p){ if(!p.vis || Math.abs((p.y||0)-(me.y||0)) > 1.5) return; var d = Math.hypot(p.x-me.x, p.z-me.z); if(d < bd){ bd = d; best = p; } });
  var id = best ? best.id : null;
  if(id === MEET.id) return;
  MEET.id = id; MEET.name = best ? best.name : ''; MEET.open = null; czMeetPaint();
}
function czMeetPaint(){
  var el = $('czMeet'); if(!el) return;
  if(!MEET.id){ el.className = 'czmeet'; el.innerHTML = ''; return; }
  var h = '<b>'+esc(MEET.name)+'</b>';
  if(MEET.open==='say') h += MEET_SAYS.map(function(x){ return '<button data-meet="say" data-v="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'<button class="ghost" data-meet="back">Back</button>';
  else if(MEET.open==='give') h += [100,1000,10000,50000].map(function(v){ return '<button data-meet="give" data-v="'+v+'"'+(v>cBank()?' disabled':'')+'>'+fmt(v)+'</button>'; }).join('')+'<button class="ghost" data-meet="back">Back</button>';
  else h += '<button data-meet="wave">Wave</button><button data-meet="sayo">Say…</button><button data-meet="giveo">Give chips</button>';
  el.innerHTML = h; el.className = 'czmeet on';
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-meet]'); if(!b || !MEET.id) return;
  var k = b.getAttribute('data-meet'), v = b.getAttribute('data-v');
  if(k==='sayo'){ MEET.open='say'; czMeetPaint(); return; } if(k==='giveo'){ MEET.open='give'; czMeetPaint(); return; } if(k==='back'){ MEET.open=null; czMeetPaint(); return; }
  if(MEET.busy) return; MEET.busy = true;
  var arg = k==='wave' ? {kind:'wave', to:MEET.id} : k==='say' ? {kind:'say', say:v, to:MEET.id} : {kind:'give', to:MEET.id, amount:+v};
  cCall('lobby.act', arg).then(function(r){ MEET.busy=false; MEET.open=null; czMeetPaint(); if(k==='give'){ sound('chips'); toast('You gave '+MEET.name+' '+fmt(+v)+' chips'); if(r && r.bank!=null && CP.me){ CP.me.player.bank = r.bank; czTop(); } } })
    .catch(function(err){ MEET.busy=false; toast((err&&err.message)||'Couldn’t do that.'); });
});
// your own character: the look you wear (or a preview while shopping)
function czMe(force){
  var C = window.FELT_CASINO; if(!C || !CZ.ready) return;
  var look = CZ.sheet==='shop' && CZ.preview ? CZ.preview : (CP.me && CP.me.look) || (window.FELT_SHOP ? FELT_SHOP.defaultLook(MY_ID||'me') : null);
  var name = CP.me ? CP.me.player.name : ((USER && USER.name && USER.name()) || 'You');
  var key = JSON.stringify(look)+'|'+name+'|'+C.theme;
  var G = CP.me && CP.me.gifts; if(C.setGifts) C.setGifts({opened: G ? G.opened : [], today: G ? !G.canOpen : true, live: !!(G && G.day>=0)});
  if(!force && key===CZ.meKey) return; CZ.meKey = key; C.setMe(look, name);
}
// live tables: real players sitting at competitive tables right now, and private rooms
function czPoll(now){
  clearTimeout(CZ.liveT);
  if(!czIsOn()) return Promise.resolve();
  var pr = fetch('/api/tables').then(function(r){ return r.json(); }).then(function(d){
    if(d.online!=null && d.online!==CZ.online){ CZ.online = d.online; var oc = $('czOnline'); if(oc) oc.textContent = fmt(CZ.online); }
    if(d.online!=null){ var Cc = window.FELT_CASINO; if(Cc && Cc.setCrowd) Cc.setCrowd(czCrowdFor(d.online)); }
    var list = d.tables||[], rooms = [];
    list.forEach(function(t){ if(!t.comp && t.humans>0) rooms.push({code:t.code, host:t.host, people:t.humans, label:t.game==='poker'?'Hold’em':t.game==='blackjack'?'Blackjack':'In-Between'}); });
    var tables = list.filter(function(t){ return t.comp && !t.solo; }).map(function(t){ var S = cStakes(t.game, t.stakes||0); return {comp:true, game:t.game, code:t.code, stakes:t.stakes||0, host:t.host, people:t.people||[], label:S.label}; });
    if(window.FELT_CASINO && czIsOn()) window.FELT_CASINO.setLive({tables:tables, rooms:rooms});
  }).catch(function(){});
  CZ.liveT = setTimeout(czPoll, 7000);
  return pr;
}
// a friend just sat down at a competitive table: show who and where, with a button to go sit with them
var CZFN = null, czFnT = null;
if(window.FELT_NET) window.FELT_NET.on('comp.friendsat', function(d){
  if(!d || !d.name || !d.code) return;
  var game = CZ_NAMES[d.game]||'a table';
  if(!czIsOn() || L.screen==='room' || !$('czFn')){ toast(d.name+' just sat down at '+game+'. Open the casino to join.'); return; }
  // the table shows up in the live list once your friend's screen has loaded it, so look again for its number a few times
  var tries = 0, show = function(){
    var C = window.FELT_CASINO, n = C && C.tableNum ? C.tableNum(d.code) : null;
    CZFN = {d:d, where:(n?'Table '+n+' · ':'')+game+' · '+cStakes(d.game, d.stakes||0).label}; czFnPaint();
    if(!n && ++tries < 4) setTimeout(function(){ if(CZFN && CZFN.d===d) czPoll().then(show); }, 2000);
  };
  sound('chip'); czPoll().then(show);
  clearTimeout(czFnT); czFnT = setTimeout(function(){ CZFN = null; czFnPaint(); }, 16000);
});
function czFnPaint(){
  var el = $('czFn'); if(!el) return;
  if(!CZFN){ el.className = 'czfn'; return; }
  el.innerHTML = '<span class="czfn-av">'+esc(CZFN.d.name.charAt(0).toUpperCase())+'</span><div class="czfn-t"><span><b>'+esc(CZFN.d.name)+'</b> sat down</span><small>'+esc(CZFN.where)+'</small></div><button class="btn gold" data-cz="fnjoin">Join</button><button class="czfn-x" data-cz="fnx" aria-label="Dismiss">✕</button>';
  el.className = 'czfn on';
}
function czFnJoin(){
  if(!CZFN) return; var d = CZFN.d; CZFN = null; czFnPaint();
  czPick({kind:'table', game:d.game, code:d.code, stakes:d.stakes||0, host:d.name});
}
function czTick(){ var t = Date.now(); if(t - CZ.tickAt > 55){ CZ.tickAt = t; sound('chip'); } }
function czHover(ud){
  var el = $('czHov'); if(!el) return;
  if(!ud || CZ.sheet){ el.className='czhov'; el.innerHTML=''; return; }
  el.innerHTML = esc(czWhat(ud)); el.className='czhov on';
}
function czWhat(ud){
  if(ud.kind==='invite') return 'Invite friends · +'+fmt(((CP.me&&CP.me.refer)||{}).bonus||2500)+' chips each';
  if(ud.kind==='wheel') return 'Grand Wheel · free chips every 4 hours';
  if(ud.kind==='shop') return 'Boutique · characters, hats and props';
  if(ud.kind==='classic') return 'Classic FELT · casual tables and room codes';
  if(ud.kind==='private') return 'Private room · play with friends';
  if(ud.kind==='door') return 'Join this private room';
  if(ud.kind==='axe') return 'Axe throwing · free, earns Pass XP';
  if(ud.kind==='archery') return 'Archery · free, earns Pass XP';
  if(ud.kind==='darts') return 'Darts · free, earns Pass XP';
  if(ud.kind==='leaders') return 'Top players this season';
  if(ud.kind==='bar') return 'The bar · drinks on the house';
  if(ud.kind==='tree'||ud.kind==='gifts') return 'Holiday tree · open today’s present';
  if(ud.kind==='lounge') return 'The lounge';
  if(ud.kind==='pass') return 'FELT Pass';
  if(ud.game==='slots') return 'Slots';
  if(ud.game==='roulette') return 'Roulette';
  if(ud.game==='craps') return 'Craps';
  var n = CZ_NAMES[ud.game]||'Table';
  return ud.code ? n+' · live table · tap to join' : n+' · tap to play';
}
// open-world walking: the casino tells us when we start walking and what we're standing next to
function czRoam(on){ if(on===false){ CZ.roam=false; czHint(); return; } if(CZ.sheet && CZ.sheet!=='auth'){ czBack(); } CZ.roam = true; czHint(); }
function czNear(ud){
  CZ.near = ud; var el = $('czNear'); if(!el) return;
  if(!ud || CZ.sheet || CP.modal){ el.className='cznear'; return; }
  var GG = CP.me && CP.me.gifts, what = ud.kind==='invite' ? 'Invite friends · +'+fmt(((CP.me&&CP.me.refer)||{}).bonus||2500)+' each' : ud.kind==='gifts' ? (GG && GG.day<0 ? 'Holiday gifts unlock Monday' : 'Open a holiday gift') : ud.kind==='wheel' ? 'Spin the Grand Wheel' : ud.kind==='shop' ? 'Open the Shop' : ud.kind==='classic' ? 'Go to Classic FELT' : ud.kind==='door'||ud.kind==='private' ? 'Enter '+(ud.label||'the room') : 'Play '+(CZ_NAMES[ud.game]||(ud.game==='roulette'?'Roulette':ud.game==='slots'?'Slots':'here'));
  el.innerHTML = (czTouch()?'':'<kbd>E</kbd>')+esc(what); el.className='cznear on';
}
function czStickInit(){
  var el = $('czStick'), C = window.FELT_CASINO; if(!el || !C || el._on) return; el._on = true;
  var knob = el.querySelector('i'), id = null, cx = 0, cy = 0, R = 46;
  function set(x, y){ var l = Math.hypot(x, y); if(l > R){ x = x/l*R; y = y/l*R; } knob.style.transform = 'translate('+x+'px,'+y+'px)'; C.setStick(x/R, y/R); }
  el.addEventListener('pointerdown', function(e){ id = e.pointerId; var r = el.getBoundingClientRect(); cx = r.left + r.width/2; cy = r.top + r.height/2; el.setPointerCapture(id); set(e.clientX-cx, e.clientY-cy); e.preventDefault(); });
  el.addEventListener('pointermove', function(e){ if(e.pointerId===id) set(e.clientX-cx, e.clientY-cy); });
  function up(e){ if(e.pointerId!==id) return; id = null; knob.style.transform = ''; C.setStick(0, 0); }
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
function czPropPaint(){
  var el = $('czProp'); if(!el) return;
  var id = CP.me && CP.me.look && CP.me.look.hand, it = id && window.FELT_SHOP.BY[id];
  if(CZ.sheet || CP.modal || !CP.me){ el.className = 'czprop'; return; }
  if(!it){ var g = ICO.s_hand+'<span>Get props</span>'; if(el._h!==g){ el._h = g; el.innerHTML = g; } el.className = 'czprop on get'; return; }
  var h = (czTouch()?'':'<kbd>F</kbd>')+ICO.s_hand+'<span>'+esc(it.verb||'Use')+'</span>';
  if(el._h!==h){ el._h = h; el.innerHTML = h; } el.className = 'czprop on';
}
function czHint(){
  czPropPaint();
  var el = $('czHint'); if(!el) return;
  if(CZ.sheet || CP.modal){ el.className='czhint'; return; }
  el.className='czhint on';
  if(CZ.roam){ if(czTouch() || !CP.me){ el.className='czhint'; return; } el.innerHTML = CZ.locked ? '<b>W A S D</b> move · <b>Space</b> jump · mouse looks · <b>E</b> or click to play · <b>Esc</b> frees the mouse' : 'Click the floor to look around with the mouse · <b>W A S D</b> to move · <b>Space</b> jumps'; el.className='czhint on'+(CZ.locked?' dim':''); return; }
  el.innerHTML = CP.me ? (czTouch()?'Tap a table or use the stick to walk':'Tap a table, or walk with <b>W A S D</b>') : 'Tap anywhere to play · new players start with <b>10,000</b> chips';
}
function czTop(){
  czPropPaint(); czNoticePaint();
  var el = $('czTop'); if(!el) return;
  var fr = CP.me ? (CP.me.freq||0) : 0;
  var h = '<div class="czlogo">FELT</div><button class="czlive" data-cz="friends" title="Players online and your friends"><i class="livedot"></i><b id="czOnline">'+(CZ.online?fmt(CZ.online):'–')+'</b><span>online</span><span class="czsep"></span>'+ICO.users+(fr?'<i class="czbadge">'+fr+'</i>':'')+'</button><div class="sp"></div>';
  if(CP.me){
    var ns = cNextSpin();
    h += '<button class="czpill" data-cz="wheel" title="Your bank">'+ICO.chip+'<b>'+fmt(CP.me.player.bank)+'</b>'+(ns<=0?'<i class="czdot" title="Free spin ready"></i>':'')+'</button>';
    h += '<button class="czbtn inv" data-c="invite" title="Invite friends for bonus chips">'+ICO.gift+'<span>+'+fmt(((CP.me.refer||{}).bonus)||2500)+'</span></button>';
    var PS = CP.me.pass; if(PS){ var claimable = 0; for(var k=0;k<PS.level;k++) if(PS.claimed.indexOf(k)<0) claimable++; var pc = Math.round(((PS.xp % PS.per)/PS.per)*100);
      h += '<button class="czbtn pass" data-cz="pass" title="FELT Pass: play to level up and unlock rewards"><span class="pslv">'+(PS.level>=30?'MAX':'Lv '+(PS.level+1))+'</span><i class="psbar"><i style="width:'+(PS.level>=30?100:pc)+'%"></i></i>'+((claimable||PS.boxes||PS.spins)?'<i class="czdot"></i>':'')+'</button>'; }
    h += '<button class="czbtn" data-cz="shop" title="Shop: props, outfits and hats">'+ICO.hanger+'<span>Shop</span></button>';
  } else h += '<button class="czbtn gold" data-cz="signin">Sign in</button>';
  h += '<button class="czbtn ic" data-cz="menu" aria-label="Menu">'+ICO.menu+(czUpdNew()?'<i class="czdot"></i>':'')+'</button>';
  if(el._h!==h){ el._h = h; el.innerHTML = h; }
}

/* ---------- picking things in the casino ---------- */
// guests walking the floor: lots when it's quiet, fewer as real players come in
// guests on the floor: a busy casino when only a few friends are on, thinning out as real players fill it (about 120 down to 30)
function czCrowdFor(n){ n = Math.max(1, n||1); var c = Math.max(10, Math.min(110, 115 - n*5)); return czLite() ? Math.min(c, 35) : c; }   // 1 online: 110 guests, 10: 65, 20: 15, 21+: 10
function czPick(ud){
  CZ.sel = ud; czHover(null);
  var C = window.FELT_CASINO; if(C) C.hold();
  if(ud.kind==='classic'){ czClassic(); return; }
  if(ud.kind==='door'){ joinRoom(ud.code); return; }
  if(ud.kind==='private'){ L.view='host'; L.createGame = L.createGame||'poker'; FORM.listed=false; renderLanding(); return; }
  if(ud.kind==='leaders'){ CZ.sheet=null; CP.modal='leaders'; CP.leaders=null; cRenderModal(); czHint(); cCall('comp.leaders').then(function(r){ CP.leaders=r.leaders||[]; cRenderModal(); czLeadScreen(CP.leaders); }).catch(function(){ CP.leaders=[]; cRenderModal(); }); return; }
  if(!CP.me){ CZ.sheet='auth'; CP.err=''; czRender(); return; }
  if(ud.kind==='invite'){ CP.modal='invite'; CP.err=''; cRenderModal(); czHint(); return; }
  if(ud.kind==='gifts' && C && C.v5){ CZ.gift = null; CP.err=''; C.treeFocus(true); czGiftArt(); CZ.sheet='tree'; czRender(); return; }
  if(ud.kind==='gift'){ czTreeGift(ud.i); return; }
  if(ud.kind==='bar'){ CZ.sheet='bar'; CP.err=''; czRender(); return; }
  if(ud.kind==='darts'||ud.kind==='axe'||ud.kind==='archery'){ czDarts(ud.kind); return; }
  if(ud.kind==='gifts'){ CZ.gift = null; CP.err=''; CP.modal='gifts'; cRenderModal(); czHint(); czGiftArt(); return; }
  if(ud.kind==='wheel'){ CZ.sheet='wheel'; CP.spin=null; czRender(); return; }
  if(ud.kind==='shop'){ czShop(); return; }
  if(ud.game==='slots'){ CZ.sheet=null; SL.fun=false; SL.res=null; CP.modal='slots'; CP.err=''; cRenderModal(); czHint(); return; }
  if(ud.game==='craps'){ CZ.sheet=null; crOpen(false); czHint(); return; }
  if(ud.game==='roulette'){ CZ.sheet=null; RLT.fun=false; RLT.res=null; CP.modal='roulette'; CP.err=''; cRenderModal(); czHint(); return; }
  CF.game = ud.game; CF.buyin = 0; if(ud.code && ud.stakes!=null) CF.stakes = ud.stakes; else if(CF.stakes==null) CF.stakes = 0;
  CZ.sheet = 'game'; CP.err=''; czRender();
}
function czBack(){
  if(CZ.gate && !CP.me && CZ.sheet==='auth') return;
  var wasShop = CZ.sheet==='shop'; CZ.roam = false;
  CZ.sheet = null; CZ.sel = null; CZ.preview = null; CP.err=''; CP.spin = (CP.spin && CP.spin.going) ? CP.spin : null;
  var C = window.FELT_CASINO; if(C){ if(wasShop) C.focusShop(false); else C.goHome(); }
  czRender();
}
// cRenderModal calls this when a modal closes while the casino is showing
function czModalClosed(){ if(czIsOn() && !CZ.sheet){ var C = window.FELT_CASINO; if(C) C.goHome(); czHint(); } }
function czClassic(){ CZ.sheet=null; L.view='home'; var C = window.FELT_CASINO; if(C) C.unmount(); clearTimeout(CZ.liveT); renderLanding(); window.scrollTo(0,0); }
function czShop(){ CZ.sheet='shop'; CZ.preview = JSON.parse(JSON.stringify(CP.me.look||{})); var C = window.FELT_CASINO; if(C) C.focusShop(true); czRender(); }

/* ---------- the side sheet ---------- */
function czSheet(){
  var el = $('czSheet'); if(!el) return;
  var s = CZ.sheet;
  if(!s){ el.className='czsheet'; el.innerHTML=''; el._h=''; czHint(); return; }
  var err = CP.err ? '<div class="err">'+esc(CP.err)+'</div>' : '';
  var h = '<button class="czx" data-cz="back" aria-label="Close">✕</button>';
  if(s==='auth'){
    var back = czAuthMode()==='back'; if(CZ.gate) h = '';
    if(CZ.gate) h += '<div class="gate-logo">FELT</div><div class="gate-kick">New accounts · Season 1</div><div class="gate-new"><b>Accounts are rebuilt from the ground up.</b> Players are now saved for good, this device signs you in by itself, and your name plus 4-digit code works on any device.</div>';
    h += '<h3>'+(back?'Welcome back':'Who’s playing?')+'</h3>';
    h += '<div class="cztabs" role="tablist"><button type="button" class="'+(back?'':'on')+'" data-cz="amode" data-m="new">New player</button><button type="button" class="'+(back?'on':'')+'" data-cz="amode" data-m="back">I have a player</button></div>';
    h += '<p class="hint">'+(back?'Start typing your name and tap it, then enter your 4-digit code. This device remembers you after that.':'Pick a name everyone at the table will see, and a 4-digit code for signing in on another device. This device remembers you, so you only do this once. You start with <b class="cgold">10,000 chips</b>.')+'</p>'+err;
    if(cRef()) h += '<div class="cinv">'+ICO.gift+'<span><b>'+esc(cRef())+'</b> invited you. Play 10 hands to get a <b>+500</b> chip bonus.</span></div>';
    h += '<form id="czAuth" class="cauth"><div class="fld"><label for="cName">Player name</label><input id="cName" maxlength="16" autocomplete="'+(back?'off':'username')+'" autocapitalize="off" value="'+esc(czLastName()||(back?'':(USER&&USER.name&&USER.name())||''))+'">'+(back?'<div class="cnames" id="cNames"></div>':'')+'</div>';
    h += '<div class="fld"><label for="cPin">4-digit code</label><input id="cPin" type="password" inputmode="numeric" maxlength="6" autocomplete="'+(back?'current-password':'new-password')+'"></div>';
    h += '<div class="cbtns"><button class="btn gold" data-cz="'+(back?'login':'signup')+'" type="submit"'+(CP.busy?' disabled':'')+'>'+(CP.busy?'One sec…':back?'Sign in':'Create player')+'</button></div></form>';
    h += '<p class="fine">Just for fun: chips can’t be bought, sold or cashed out. Don’t reuse a code from anything important.</p>';
  } else if(s==='pass'){
    h += czPassHTML(err);
  } else if(s==='darts'){
    h += czDartsHTML(err);
  } else if(s==='tree'){
    var G = (CP.me && CP.me.gifts) || {opened:[], got:{}, day:-1};
    h += '<div class="czkick">Conservatory</div><h3>Holiday gifts</h3>'+err;
    if(G.day<0) h += '<div class="gcount"><small>Presents unlock in</small><b id="gCount">'+gDur((G.start||0)-Date.now())+'</b><small>Monday, Dec 14 · one present a day</small></div>';
    else if(G.canOpen) h += '<p class="hint"><b>Click a present under the tree</b> to open today’s gift. Everyone gets the same nine.</p>';
    else h += '<p class="hint">You opened today’s gift. Next one in <b>'+cDur(G.next)+'</b>.</p>';
    if(G.opened && G.opened.length){ h += '<div class="ltitle">Opened ('+G.opened.length+' of 9)</div><div class="gotlist">'; G.opened.forEach(function(i){ h += '<span>'+giftPrizeIcon(G.got[i])+'<small>'+esc(giftPrizeName(G.got[i]))+'</small></span>'; }); h += '</div>'; }
    h += '<div class="cbtns"><button class="btn ghost" data-cz="back">Back to the floor</button></div>';
  } else if(s==='bar'){
    h += '<div class="czkick">The Felt Bar</div><h3>What’ll it be?</h3>'+err+'<p class="hint">Drinks are on the house. Your character holds it while you walk around.</p><div class="barmenu">';
    [['soda','Cola'],['mojito','Virgin mojito'],['martini','Sparkling cider'],['cocoa','Hot cocoa']].forEach(function(d){ h += '<button class="btn ghost" data-cz="drink" data-d="'+d[0]+'">'+d[1]+'</button>'; });
    h += '</div><div class="cbtns"><button class="btn ghost" data-cz="back">Back to the floor</button></div>';
  } else if(s==='game'){
    var ud = CZ.sel||{}, g = CF.game, p = CP.me.player, n = g==='poker' ? C_POKER.length : g==='inbetween' ? C_IB.length : C_BJ.length; if(CF.stakes>=n) CF.stakes=0;
    var S = cStakes(g, CF.stakes);
    if(!CF.buyin || CF.buyin<S.minBuy || CF.buyin>S.maxBuy) CF.buyin = Math.min(S.def, Math.max(S.minBuy, Math.min(S.maxBuy, p.bank)));
    h += '<div class="czkick">'+(ud.code?'<span class="livedot"></span> Live table':'Competitive')+'</div><h3>'+CZ_NAMES[g]+'</h3>'+err;
    if(ud.code) h += '<p class="hint">Sit with '+esc(ud.host||'the players')+' at <b>'+esc(S.label)+'</b>. Whatever you have when you leave goes back to your bank.</p>';
    else {
      h += '<div class="fld"><label for="czStakes">Stakes</label><select id="czStakes">';
      for(var k=0;k<n;k++){ var Sk = cStakes(g,k); h += '<option value="'+k+'"'+(k===CF.stakes?' selected':'')+(Sk.minBuy>p.bank?' disabled':'')+'>'+Sk.label+'</option>'; }
      h += '</select></div>';
    }
    var can = p.bank >= S.minBuy;
    h += '<div class="fld"><label for="czBuy">Bring <b class="cgold" id="czBuyV">'+fmt(CF.buyin)+'</b> <span class="dim">of '+fmt(S.minBuy)+'–'+fmt(S.maxBuy)+'</span></label><input id="czBuy" type="range" min="'+S.minBuy+'" max="'+Math.max(S.minBuy, Math.min(S.maxBuy, p.bank))+'" step="'+(S.minBuy/20)+'" value="'+CF.buyin+'"'+(can?'':' disabled')+'></div>';
    if(!can) h += '<p class="hint">You need '+fmt(S.minBuy)+' chips for these stakes. Spin the Grand Wheel or pick lower stakes.</p>';
    h += '<div class="cbtns"><button class="btn gold" data-cz="'+(ud.code?'sit':'play')+'"'+(can&&!CP.busy?'':' disabled')+'>'+(CP.busy?'Finding a seat…':ud.code?'Sit down':'Play now')+'</button>'+(ud.code?'':'<button class="btn ghost" data-cz="solo"'+(can&&!CP.busy?'':' disabled')+'>Solo vs bots</button>')+'</div>';
    if(!ud.code) h += '<p class="fine">Play now seats you with other players at these stakes, or opens a table they can join.</p>';
  } else if(s==='wheel'){
    var ns = cNextSpin(), sp = CP.spin;
    h += '<div class="czkick">Daily bonus</div><h3>Grand Wheel</h3>'+err;
    if(sp && sp.done) h += (sp.sup>1?'<div class="czsuper">Super Spin ×'+sp.sup+'! '+fmt(sp.base)+' became '+fmt(sp.prize)+'.</div>':'')+'<div class="cbig cgold">+'+fmt(sp.prize)+' chips!</div><p class="hint" style="text-align:center">Bank: '+fmt(cBank())+'</p>';
    else if(sp && sp.going) h += '<p class="hint czspin">Spinning…</p>';
    else if(ns>0) h += '<p class="hint">Next free spin in <b>'+cDur(ns)+'</b>. If you ever go broke, the wheel is ready right away.</p>';
    else h += '<p class="hint">Free spin ready. One spin every 4 hours, plus a daily login bonus that grows with your streak'+(CP.me.streak>1?' (you’re on a <b>'+CP.me.streak+'-day</b> streak)':'')+'.</p>';
    if(!(sp && sp.going) && CP.me.superIn) h += '<p class="hint">'+(CP.me.superIn===1?'Your next timed spin is a <b>Super Spin</b>: the prize is multiplied 2x to 5x.':'Every 5th timed spin is a Super Spin (2x to 5x). '+CP.me.superIn+' to go.')+'</p>';
    var fsp = (CP.me.pass && CP.me.pass.spins) || 0;
    if(fsp && !(sp && sp.going)) h += '<p class="hint">You have <b>'+fsp+' free spin'+(fsp>1?'s':'')+'</b> from the FELT Pass. Use them any time.</p>';
    h += '<div class="cbtns">'+(!(sp && (sp.going||sp.done)) && ns<=0 ? '<button class="btn gold" data-cz="spin">Spin the wheel</button>' : '')+(!(sp && sp.going) && fsp && (ns>0 || (sp && sp.done)) ? '<button class="btn gold" data-cz="fspin">Use a free spin ('+fsp+')</button>' : '')+(sp && sp.going ? '' : '<button class="btn ghost" data-cz="back">'+(sp && sp.done ? 'Nice!' : 'Close')+'</button>')+'</div>';
  } else if(s==='shop'){
    h += czShopHTML(err);
  } else if(s==='menu'){
    h += '<h3>Menu</h3>';
    if(CP.me){ var PSm = (CP.me.pass||{}), lv = Math.min(30, (PSm.level||0)+1); h += '<div class="czprof"><span class="czav">'+esc(CP.me.player.name.slice(0,1).toUpperCase())+'</span><span><b>'+esc(CP.me.player.name)+'</b><small>'+fmt(CP.me.player.bank)+' chips · Pass level '+lv+'</small></span><button class="btn ghost sm" data-cz="pass">Pass</button></div>'; }
    h += '<div class="czmenu tiles">';
    h += '<button data-cz="theme">'+ICO.brush+'<b>Casino theme</b><small>'+esc((CZ_THEMES.filter(function(t){ return t[0]===czTheme(); })[0]||CZ_THEMES[0])[1])+'</small></button>';
    if(CP.me){ h += '<button data-c="leaders">'+ICO.list+'<b>Leaderboard</b><small>Top players</small></button>';
      h += '<button data-c="invite">'+ICO.gift+'<b>Invite friends</b><small>+'+fmt((CP.me.refer||{}).bonus||1000)+' chips each</small></button>'; }
    h += '<button data-cz="classic">'+ICO.cards+'<b>Classic FELT</b><small>Casual tables, free chips, room codes</small></button>';
    h += '<button data-cz="updates">'+ICO.book+'<b>Update log</b><small>v'+CZ_VER+' · '+esc((CZ_V5?CZ_UPDATES[0]:CZ_UPDATES[1])[2])+(czUpdNew()?' <i class="czdot in"></i>':'')+'</small></button>';
    h += '<button data-cz="sound">'+ICO.bolt+'<b>Sound</b><small>'+(PREF.sound?'On':'Off')+'</small></button>';
    if(CP.me) h += '<button data-c="games">'+ICO.cards+'<b>More games</b><small>Baccarat, video poker, Hi-Lo, Plinko and more</small></button>';
    h += '<button data-c="train">'+ICO.book+'<b>Practice</b><small>Card counting · who wins?</small></button>';
    h += '<button data-cz="odds">'+ICO.list+'<b>Game odds</b><small>How much each game pays back</small></button>';
    if(CP.me) h += '<button data-cz="limit">'+ICO.lock+'<b>Daily limit</b><small>'+(CZ.lim && CZ.lim.n ? fmt(CZ.lim.n)+' chips a day' : 'Set a loss limit')+'</small></button>';
    h += '<button data-cz="bug">'+ICO.book+'<b>Report a bug</b><small>Tell us what broke</small></button>';
    if(CP.me) h += '<button data-cz="logout">'+ICO.lock+'<b>Sign out</b><small>'+esc(CP.me.player.name)+'</small></button>';
    else h += '<button data-cz="signin">'+ICO.lock+'<b>Sign in</b><small>Save your chips</small></button>';
    h += '</div>';
  } else if(s==='friends'){
    h += czFriendsHTML(err);
  } else if(s==='updates'){
    h += czUpdatesHTML()+'<div class="cbtns"><button class="btn ghost" data-cz="menu">Back to menu</button></div>';
  } else if(s==='bug'){
    h += '<h3>Report a bug</h3><p class="hint">What happened, and what were you doing? We read every report.</p>'+err;
    h += '<textarea id="czBug" class="czbug" maxlength="1500" rows="6" placeholder="Example: I sat at blackjack table 3 and my cards never showed up."></textarea>';
    h += '<div class="cbtns"><button class="btn gold" data-cz="bugsend"'+(CZ.bugBusy?' disabled':'')+'>'+(CZ.bugBusy?'Sending…':'Send report')+'</button><button class="btn ghost" data-cz="menu">Back to menu</button></div>';
  } else if(s==='odds'){   // idea #306: what every game pays back, from the odds audit (src/odds-audit.js)
    h += '<h3>Game odds</h3><p class="hint">How many chips of every 100 bet come back over time. The rest is the house edge. Results swing a lot in the short run.</p>';
    h += '<div class="czodds">'+CZ_ODDS.map(function(g){ return '<div class="czoddrow"><b>'+esc(g[0])+'</b><span>'+esc(g[1])+'</span><em>'+esc(g[2])+'</em></div>'; }).join('')+'</div>';
    h += '<p class="fine">Poker pots are between players, so there is no house edge there. Checked by FELT’s odds audit, which plays millions of simulated hands. Chips only, never real money.</p>';
    h += '<div class="cbtns"><button class="btn ghost" data-cz="menu">Back to menu</button></div>';
  } else if(s==='limit'){   // idea #208: self-set daily loss limit (server enforced)
    var LM = CZ.lim || {}, pendTxt = LM.pend ? (LM.pend.n ? 'Changes to '+fmt(LM.pend.n) : 'Turns off')+' on '+new Date(LM.pend.at).toLocaleString([], {weekday:'short', hour:'numeric', minute:'2-digit'})+'.' : '';
    h += '<h3>Daily loss limit</h3><p class="hint">Stop yourself from losing more than this many chips in one day (midnight to midnight, Central time). Lowering it works right away. Raising it or turning it off takes 24 hours, so a bad night can’t talk you out of it.</p>'+err;
    if(LM.n) h += '<p class="czlimnow">Your limit: <b>'+fmt(LM.n)+'</b> · down today: <b>'+fmt(LM.down||0)+'</b> · left today: <b>'+fmt(LM.left==null?LM.n:LM.left)+'</b></p>';
    else if(CZ.lim) h += '<p class="czlimnow">No limit set.</p>';
    if(pendTxt) h += '<p class="hint">'+esc(pendTxt)+'</p>';
    h += '<div class="czlimrow"><input id="czLim" type="number" min="100" step="100" inputmode="numeric" placeholder="e.g. 5000" value="'+(LM.n||'')+'"><button class="btn gold" data-cz="limitsave">Save</button></div>';
    h += '<div class="cbtns">'+(LM.n?'<button class="btn ghost" data-cz="limitoff">Turn off</button>':'')+'<button class="btn ghost" data-cz="menu">Back to menu</button></div>';
  } else if(s==='theme'){
    h += '<h3>Casino theme</h3><p class="hint">Only changes how the casino looks for you.</p>'+czThemeGrid();
  }
  var cls = 'czsheet on czs-'+s+(s==='auth' && CZ.gate ? ' gate' : '');
  if(el._h===h && el.className===cls) return;   // nothing changed: keep what the person is typing
  var keep = {}; ['czFriend','cName','cPin'].forEach(function(id){ var x=$(id); if(x) keep[id] = {v:x.value, f:document.activeElement===x}; });
  el._h = h; el.innerHTML = h; el.className = cls;
  Object.keys(keep).forEach(function(id){ var x=$(id); if(x && keep[id].v){ x.value = keep[id].v; } if(x && keep[id].f) x.focus(); });
  czHint(); czHover(null);
  var f = $('czAuth'); if(f) f.addEventListener('submit', function(e){ e.preventDefault(); czAuth(czAuthMode()==='back'?'login':'signup'); });
  var nm = $('cName'), nl = $('cNames');
  if(nm && nl){ var nt = 0, look = function(){ clearTimeout(nt); nt = setTimeout(function(){ var nm2 = $('cName'), q = nm2 ? nm2.value.trim() : ''; if(!q){ var e0 = $('cNames'); if(e0) e0.innerHTML=''; return; }
      cCall('comp.names', {q:q}).then(function(r){ var ns = (r&&r.names)||[], nl2 = $('cNames'); if(!nl2) return; nl2.innerHTML = ns.filter(function(x){ return x.toLowerCase()!==q.toLowerCase(); }).map(function(x){ return '<button type="button" data-cz="pickname" data-n="'+esc(x)+'">'+esc(x)+'</button>'; }).join(''); }).catch(function(){}); }, 160); };
    nm.addEventListener('input', look); look(); }
  var st = $('czStakes'); if(st) st.addEventListener('change', function(){ CF.stakes = +st.value; CF.buyin = 0; czSheet(); });
  var by = $('czBuy'); if(by) by.addEventListener('input', function(){ CF.buyin = +by.value; var v=$('czBuyV'); if(v) v.textContent = fmt(CF.buyin); });
}
function czThemeGrid(){
  var cur = czTheme(), h = '<div class="czthemes">';
  CZ_THEMES.forEach(function(t){ var ok = czReady(t[0]); h += '<button class="czth'+(t[0]===cur?' on':'')+(ok?'':' soon')+'"'+(ok?' data-czt="'+t[0]+'"':' disabled')+'><img src="/img/casino-'+t[0]+'.jpg" alt="" loading="lazy"><b>'+t[1]+'</b><small>'+(ok?t[2]:'Coming soon')+'</small></button>'; });
  return h + '</div>';
}
// nobody plays without a name: if this device isn't signed in, ask who's playing before anything else
function czNeedName(){
  if(CP.me || !czIsOn()) return;
  if(CP.modal){ setTimeout(czNeedName, 800); return; }
  CZ.gate = true; CZ.sel = null; CZ.sheet = 'auth'; CP.err=''; czRender();
}
window.czNeedName = czNeedName;
// keep asking: if another window (like What's new) closed the name sheet, bring it back once that window is gone
setInterval(function(){ if(CP.authDone && !CP.me && czIsOn() && !CP.modal && CZ.sheet!=='auth' && !L.modal) czNeedName(); }, 1000);
function czLastName(){ try{ return localStorage.getItem('felt.player')||''; }catch(e){ return ''; } }
function czAuthMode(){ return CZ.authMode || (czLastName() ? 'back' : 'new'); }
function czAuth(kind){
  var n=$('cName'), p=$('cPin'); if(!n||!p) return;
  var name = n.value, pin = p.value; CP.busy=true; CP.err=''; czSheet();
  cCall(kind==='login'?'comp.login':'comp.signup', {name:name, pin:pin, ref:cRef()}).then(function(r){
    CP.busy=false; cGotMe(r); try{ localStorage.setItem('felt.player', r.player.name); }catch(e){}
    if(kind==='signup'){ CZ.sheet=null; CP.modal='stimulus'; CP.stim={amount:r.player.bank, welcome:true}; cRenderModal(); czRender(); return; }
    toast('Welcome back, '+r.player.name+'!');
    var sel = CZ.sel; CZ.sheet=null; if(sel) czPick(sel); else czRender();
  }).catch(function(e){ CP.busy=false; var m=(e&&e.message)||'Something went wrong.';
    if(kind==='signup' && /taken/.test(m)){ CZ.authMode='back'; m='That name already has a player. If it’s yours, enter your PIN to sign in.'; }
    CP.err=m; czSheet(); var n2=$('cName'); if(n2) n2.value=name; });
}
function czSpin(free){
  if(!CP.me || (CP.spin && CP.spin.going)) return;
  CP.spin = {going:true}; CP.err=''; czSheet(); sound('chip');
  var C = window.FELT_CASINO;
  if(C && CZ.sel && CZ.sel.kind!=='wheel'){ /* opened from the bank pill: walk over to the wheel first */ }
  cCall('comp.spin', free ? {free:true} : {}).then(function(r){
    var finish = function(){ CP.spin = {done:true, prize:r.prize, sup:r.super||1, base:r.base}; cGotMe(r); sound('win'); confetti(); if(r.prize>=1000 && typeof cinema==='function') cinema('Grand Wheel', '+'+fmt(r.prize)+' chips', r.prize>=2500?3:2); czSheet(); };
    if(C && czIsOn()) C.spinWheel(r.wedge, finish); else setTimeout(finish, 600);
  }).catch(function(e){ CP.spin=null; CP.err=(e&&e.message)||'The wheel is stuck. Try again.'; czSheet(); });
}
function czSit(){
  var ud = CZ.sel||{}; if(!ud.code) return;
  CP.busy=true; CP.err=''; czSheet();
  cCall('comp.buyin', {code:ud.code, amount:CF.buyin}).then(function(){ CP.busy=false; CZ.sheet=null; cCall('comp.me').then(cGotMe).catch(function(){}); enterRoom(ud.code); toast('You’re in with '+fmt(CF.buyin)+' chips. Good luck!'); })
    .catch(function(e){ CP.busy=false; var m=(e&&e.message)||'Couldn’t sit down.'; if(/gone|full|mid-hand/.test(m)){ CZ.sel = Object.assign({}, ud, {code:null}); CP.err = m+' Here’s a fresh table instead.'; } else CP.err = m; czSheet(); });
}

/* ---------- boutique ---------- */
function czShopHTML(err){
  var SH = window.FELT_SHOP, me = CP.me, owned = {}, tab = CZ.shopTab, pv = CZ.preview||{};
  (me.owned||[]).forEach(function(id){ owned[id]=1; });
  var h = '<div class="czkick">Boutique</div><h3>Your character</h3>'+err;
  var mine = SH.ITEMS.filter(function(it){ return owned[it.id]; });
  h += '<div class="seg czshoptabs">'+(mine.length?'<button data-czs="mine" class="'+(tab==='mine'?'on':'')+'">Mine · '+mine.length+'</button>':'')+SH.SLOTS.map(function(sl){ return '<button data-czs="'+sl.key+'" class="'+(tab===sl.key?'on':'')+'">'+sl.name+'</button>'; }).join('')+'</div>';
  // idea #151: saved outfits (kept with your account)
  var LK = me.looks || [], pvClean = JSON.stringify(SH.cleanLook(pv, me.owned, me.player.id));
  h += '<div class="czlooks"><span>Outfits</span>'+LK.map(function(o, i){ var on = JSON.stringify(o.look)===pvClean; return '<span class="czlook"><button class="sbet'+(on?' on':'')+'" data-cz="lookuse" data-i="'+i+'">'+esc(o.name)+'</button><button class="rlfavx" data-cz="lookdel" data-i="'+i+'" aria-label="Delete '+esc(o.name)+'">×</button></span>'; }).join('')+
    (LK.length<5 ? '<button class="sbet" data-cz="looksave"'+(CP.busy?' disabled':'')+' title="Save what you are previewing as an outfit">+ Save this look</button>' : '')+'</div>';
  h += '<div class="czitems">';
  if(tab!=='body' && tab!=='mine') h += '<button class="czit'+(!pv[tab]?' on':'')+'" data-czi=""><i class="czsw none"></i><b>None</b><small>&nbsp;</small></button>';
  if(tab==='mine' && !mine.length) h += '<p class="hint">Things you buy or get from gifts show up here.</p>';
  SH.ITEMS.filter(function(it){ return tab==='mine' ? owned[it.id] : it.slot===tab && (!it.gift || owned[it.id]); }).forEach(function(it){
    var sl = it.slot, have = (!it.price && !it.gift) || owned[it.id], wearing = me.look && me.look[sl]===it.id;
    h += '<button class="czit'+(pv[sl]===it.id?' on':'')+(have?'':' lock')+'" data-czi="'+it.id+'">'+czSwatch(it)+'<b>'+esc(it.name)+'</b><small>'+(wearing?(sl==='hand'?'In hand':'Wearing'):it.gift?'Holiday gift':have?(it.price?'Owned':'Free'):(czWish().indexOf(it.id)>=0?'★ ':'')+ICO.chip+fmt(it.price))+'</small></button>';
  });
  h += '</div>';
  if(tab==='hand') h += '<p class="fine">Hold a prop and use it in the casino with F or the button at the bottom, or at a table with the spark button.</p>';
  // what the main button does depends on what you're previewing
  var want = null; SH.SLOTS.forEach(function(sl){ var id = pv[sl.key]; if(id && SH.BY[id] && SH.BY[id].price && !owned[id]) want = SH.BY[id]; });
  var changed = JSON.stringify(SH.cleanLook(pv, me.owned, me.player.id)) !== JSON.stringify(me.look);
  h += '<div class="cbtns czshopbar">';
  if(want) h += '<button class="btn gold" data-cz="buy" data-id="'+want.id+'"'+(me.player.bank<want.price||CP.busy?' disabled':'')+'>Buy '+esc(want.name)+' · '+fmt(want.price)+'</button>';
  if(want) h += '<button class="btn ghost" data-cz="wish" data-id="'+want.id+'">'+(czWish().indexOf(want.id)>=0?'★ On wish list':'☆ Wish list')+'</button>';
  else if(changed) h += '<button class="btn gold" data-cz="wear"'+(CP.busy?' disabled':'')+'>Wear this look</button>';
  h += '<button class="btn ghost" data-cz="shuffle" title="Mix things you own into a random look">'+ICO.dice+'Surprise me</button>';
  h += '<button class="btn ghost" data-cz="back">Done</button></div>';
  h += '<p class="fine">Bank '+fmt(me.player.bank)+'. Paid with chips you win, never real money.</p>';
  return h;
}
var PROP_SVG = {
  p_coin:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="5"/>',
  p_dice:'<rect x="3" y="7" width="11" height="11" rx="2"/><path d="M10 7l3-4h8v8l-4 3"/><circle cx="6.5" cy="10.5" r=".8"/><circle cx="10.5" cy="14.5" r=".8"/>',
  p_balloon:'<ellipse cx="12" cy="9" rx="6" ry="7"/><path d="M12 16l-1 2h2zM12 18c0 2-2 2-1 4"/>',
  p_popper:'<path d="M5 20l5-12 6 6z"/><path d="M14 6l1-2M18 9l2-1M17 4l1 1M20 13h1"/>',
  p_fan:'<rect x="9" y="4" width="7" height="11" rx="1" transform="rotate(15 12 15)"/><rect x="8" y="4" width="7" height="11" rx="1" transform="rotate(-15 12 15)"/>',
  p_sparkler:'<path d="M6 20L15 9"/><path d="M17 3v3M20 7h-3M19 4l-2 2M14 5l1 2M21 10l-2-1"/>',
  p_trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/>'
};
/* idea #175: a wish list of Boutique items, with a heads-up once your bank covers one */
function czWish(){ return Array.isArray(PREF.wish) ? PREF.wish.filter(function(id){ return window.FELT_SHOP && FELT_SHOP.BY[id]; }) : []; }
function czWishCheck(me){
  if(!me || !window.FELT_SHOP) return; var owned = {}, told = PREF.wishTold || {}, hit = null, ch = false;
  (me.owned||[]).forEach(function(id){ owned[id]=1; });
  czWish().forEach(function(id){ var it = FELT_SHOP.BY[id]; if(owned[id]) return; if(me.player.bank >= it.price){ if(!told[id] && !hit){ hit = it; told[id] = 1; ch = true; } } else if(told[id]){ delete told[id]; ch = true; } });
  if(ch){ PREF.wishTold = told; savePref(); }
  if(hit) setTimeout(function(){ toast('You have enough chips for '+hit.name+' from your wish list.'); }, 1200);
}
function czSwatch(it){
  if(it.slot==='body') return '<i class="czsw" style="background:'+it.col+(it.metal?';background:linear-gradient(135deg,#fff3c4,#e9bd55 45%,#8a6420)':'')+(it.glow?';box-shadow:0 0 12px '+it.col:'')+'"></i>';
  if(it.slot==='hand' && PROP_SVG[it.id]) return '<i class="czsw ic-hand"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+PROP_SVG[it.id]+'</svg></i>';
  return '<i class="czsw ic-'+it.slot+'">'+(ICO['s_'+it.slot]||'')+'</i>';
}
function czBuy(id){
  CP.busy=true; CP.err=''; czSheet();
  cCall('comp.buy', {id:id}).then(function(r){ CP.busy=false; cGotMe(r); CZ.preview = JSON.parse(JSON.stringify(r.look)); sound('win'); toast('It’s yours. Looking good!'); czSheet(); czMe(true); })
    .catch(function(e){ CP.busy=false; CP.err=(e&&e.message)||'Couldn’t buy that.'; czSheet(); });
}
// idea #152: "Surprise me" shuffles things you already own (and free items) into a random look to preview; Wear saves it
function czRandomLook(){
  var SH = window.FELT_SHOP, me = CP.me || {}, owned = {}, out = {};
  (me.owned||[]).forEach(function(id){ owned[id]=1; });
  SH.SLOTS.forEach(function(sl){
    var pool = SH.ITEMS.filter(function(it){ return it.slot===sl.key && (owned[it.id] || (!it.price && !it.gift)); }).map(function(it){ return it.id; });
    if(sl.key!=='body' && Math.random()<0.3) { out[sl.key] = null; return; }
    out[sl.key] = pool.length ? pool[Math.floor(Math.random()*pool.length)] : (sl.key==='body' ? (me.look||{}).body : null);
  });
  return out;
}
function czWear(){
  CP.busy=true; CP.err=''; czSheet();
  cCall('comp.equip', {look:CZ.preview}).then(function(r){ CP.busy=false; cGotMe(r); CZ.preview = JSON.parse(JSON.stringify(r.look)); toast('New look saved.'); czSheet(); })
    .catch(function(e){ CP.busy=false; CP.err=(e&&e.message)||'Couldn’t save that.'; czSheet(); });
}

document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-cz],[data-czt],[data-czs],[data-czi]'); if(!t) return;
  if(t.hasAttribute('data-czt')){ var k = t.getAttribute('data-czt'); czSetTheme(k); if(CP.modal==='whatsnew'){ CP.modal=null; cRenderModal(); toast(CZ_THEMES.filter(function(x){ return x[0]===k; })[0][1]+'. You can change it in the menu.'); } else czSheet(); return; }
  if(t.hasAttribute('data-czs')){ CZ.shopTab = t.getAttribute('data-czs'); czSheet(); return; }
  if(t.hasAttribute('data-czi')){ var id = t.getAttribute('data-czi') || null; if(!CZ.preview) CZ.preview = {}; var slot = id ? (window.FELT_SHOP.BY[id]||{}).slot : CZ.shopTab; if(CZ.shopTab==='mine' && id && CZ.preview[slot]===id && slot!=='body'){ CZ.preview[slot] = null; sound('flip'); czSheet(); czMe(); return; } CZ.preview[slot] = id; if(slot==='body' && !id) return; sound('flip'); czSheet(); czMe(); return; }
  var c = t.getAttribute('data-cz'); e.preventDefault();
  if(c==='back'){ czBack(); return; }
  if(c==='drink'){ var Cd = window.FELT_CASINO, nm = Cd && Cd.orderDrink(t.getAttribute('data-d')); if(nm){ toast('Cheers! One '+nm+', on the house.'); sound('chip'); } CZ.sheet=null; czRender(); var Cg = window.FELT_CASINO; if(Cg) Cg.goHome(); return; }
  if(c==='near'){ var C0 = window.FELT_CASINO; if(C0) C0.useNear(); return; }
  if(c==='fnjoin'){ czFnJoin(); return; }
  if(c==='prop'){ var Cp = window.FELT_CASINO; if(!(CP.me && CP.me.look && CP.me.look.hand)){ if(CP.me){ CZ.shopTab='hand'; czShop(); } return; } if(Cp && Cp.useProp) Cp.useProp(); return; }
  if(c==='fnx'){ CZFN = null; czFnPaint(); return; }
  if(c==='menu'){ if(CZ.sheet==='shop') czBack(); CZ.sheet = CZ.sheet==='menu' ? null : 'menu'; czRender(); return; }
  if(c==='theme'){ CZ.sheet='theme'; czRender(); return; }
  if(c==='lookuse' || c==='lookdel' || c==='looksave'){ var li = +(t.getAttribute('data-i')||-1), LK2 = (CP.me && CP.me.looks) || [];
    if(c==='lookuse'){ if(LK2[li]){ CZ.preview = JSON.parse(JSON.stringify(LK2[li].look)); sound('flip'); czSheet(); czMe(); } return; }
    CP.busy = true; czSheet();
    cCall('comp.looks', c==='lookdel' ? {act:'del', i:li} : {act:'save', look:CZ.preview}).then(function(r){ CP.busy=false; cGotMe(r); if(c==='looksave') toast('Saved as '+((r.looks||[]).slice(-1)[0]||{}).name+'.'); czSheet(); })
      .catch(function(e){ CP.busy=false; CP.err=(e&&e.message)||'Couldn’t save that.'; czSheet(); });
    return; }
  if(c==='odds'){ CZ.sheet='odds'; CP.err=''; czRender(); return; }
  if(c==='limit'){ CZ.sheet='limit'; CP.err=''; czRender(); cCall('comp.limit', {}).then(function(r){ CZ.lim = r; czSheet(); }).catch(function(){}); return; }
  if(c==='limitsave' || c==='limitoff'){ var lv = c==='limitoff' ? 0 : Math.round(+(($('czLim')||{}).value||0)); if(c==='limitsave' && !lv){ CP.err='Type a number of chips, or press Turn off.'; czSheet(); return; }
    cCall('comp.limit', {set:lv}).then(function(r){ var was = CZ.lim; CZ.lim = r; CP.err=''; czSheet(); toast(r.pend ? 'Saved. That change starts in 24 hours.' : (r.n ? 'Daily limit set to '+fmt(r.n)+' chips.' : 'No daily limit.')); }).catch(function(er){ CP.err = (er && er.message) || 'Could not save. Try again.'; czSheet(); }); return; }
  if(c==='bug'){ CZ.sheet='bug'; CP.err=''; CZ.bugText=''; czRender(); var bt=$('czBug'); if(bt) bt.focus(); return; }
  if(c==='bugsend'){ var bx=$('czBug'), txt = bx ? bx.value : ''; CZ.bugText = txt; if(CZ.bugBusy) return; CZ.bugBusy = true; CP.err=''; czSheet(); var b2=$('czBug'); if(b2) b2.value = txt;
    cCall('comp.bug', { text: txt, where: (location.search||'')+' '+innerWidth+'x'+innerHeight+(CP.modal?' modal:'+CP.modal:''), name: CP.me && CP.me.player ? CP.me.player.name : '' }).then(function(){ CZ.bugBusy=false; CZ.bugText=''; CZ.sheet=null; czRender(); toast('Thanks! Your report was sent.'); })
      .catch(function(er){ CZ.bugBusy=false; CP.err = (er && er.message) || 'Could not send. Try again.'; czSheet(); var b3=$('czBug'); if(b3) b3.value = CZ.bugText; }); return; }
  if(c==='updates'){ CZ.sheet='updates'; czUpdSeen(); czRender(); return; }
  if(c==='classic'){ czClassic(); return; }
  if(c==='sound'){ PREF.sound=!PREF.sound; savePref(); czSheet(); return; }
  if(c==='logout'){ cCall('comp.logout').catch(function(){}); cSetTok(null); try{ localStorage.removeItem('felt.snap'+(C_SFX?'.'+C_SFX:'')); }catch(e){} CP.me=null; CZ.sheet=null; czRender(); czMe(true); czNeedName(); return; }
  if(c==='signin'){ CZ.sel=null; CZ.sheet='auth'; CP.err=''; czRender(); return; }
  if(c==='signup' || c==='login'){ czAuth(c); return; }
  if(c==='pickname'){ var nn=$('cName'); if(nn) nn.value = t.getAttribute('data-n'); var nl2=$('cNames'); if(nl2) nl2.innerHTML=''; var pn2=$('cPin'); if(pn2) pn2.focus(); return; }
  if(c==='amode'){ CZ.authMode = t.getAttribute('data-m'); CP.err=''; czSheet(); var pn=$('cPin'); if(pn) pn.value=''; return; }
  if(c==='wheel'){ var C = window.FELT_CASINO; if(CZ.sheet==='shop' && C) C.focusShop(false); CZ.sel={kind:'wheel'}; CZ.sheet='wheel'; CP.spin=null; if(C) C.goHome(); czRender(); return; }
  if(c==='shop'){ if(!CP.me){ CZ.sel={kind:'shop'}; CZ.sheet='auth'; czRender(); return; } czShop(); return; }
  if(c==='spin'){ czSpin(); return; }
  if(c==='fspin'){ czSpin(true); return; }
  if(c==='pass'){ if(!CP.me){ CZ.sheet='auth'; czRender(); return; } CZ.sheet='pass'; CP.err=''; czRender(); return; }
  if(c==='pclaim'){ czPassAct({act:'claim', tier:+t.getAttribute('data-k')}); return; }
  if(c==='pbox'){ czPassAct({act:'box'}); return; }
  if(c==='pwheel'){ CZ.sheet='wheel'; CP.spin=null; czRender(); return; }
  if(c==='darts'){ czDarts(t.getAttribute('data-m')); return; }
  if(c==='friends'){ CZ.onPop = false; var op=$('czOnPop'); if(op) op.style.display='none'; if(CZ.sheet==='shop') czBack(); if(!CP.me){ CZ.sel=null; CZ.sheet='auth'; CP.err=''; czRender(); return; } CZ.sheet = CZ.sheet==='friends' ? null : 'friends'; CP.err=''; czRender(); if(CZ.sheet) czFriendsLoad(); return; }
  if(c==='fonadd'){ czFriendAct({act:'add', name:t.getAttribute('data-n')}); return; }
  if(c==='fadd'){ var fi=$('czFriend'); if(fi && fi.value.trim()) czFriendAct({act:'add', name:fi.value.trim()}); return; }
  if(c==='facc' || c==='fdec' || c==='frem'){ czFriendAct({act:c==='facc'?'accept':c==='fdec'?'decline':'remove', id:t.getAttribute('data-id')}); return; }
  if(c==='fjoin'){ var f = (CZ.friends && CZ.friends.friends || []).filter(function(x){ return x.id===t.getAttribute('data-id'); })[0]; if(f && f.at){ CF.game=f.at.game; CF.stakes=f.at.stakes; CF.buyin=0; CZ.sel={kind:'table', game:f.at.game, code:f.at.code, stakes:f.at.stakes, host:f.name}; CZ.sheet='game'; CP.err=''; czRender(); } return; }
  if(c==='finvite'){ CP.modal='invite'; cRenderModal(); return; }
  if(c==='play'){ cQuick(); return; }
  if(c==='solo'){ cCreate(true); return; }
  if(c==='sit'){ czSit(); return; }
  if(c==='buy'){ czBuy(t.getAttribute('data-id')); return; }
  if(c==='wear'){ czWear(); return; }
  if(c==='shuffle'){ CZ.preview = czRandomLook(); sound('chip'); czSheet(); return; }
  if(c==='wish'){ var wid = t.getAttribute('data-id'), W = czWish(), wi = W.indexOf(wid); if(wi>=0) W.splice(wi,1); else { W.push(wid); toast('Added to your wish list. I’ll tell you when you have enough chips.'); } PREF.wish = W; PREF.wishTold = PREF.wishTold||{}; delete PREF.wishTold[wid]; savePref(); czSheet(); return; }
});
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && czIsOn() && CZ.sheet && !CP.modal) czBack(); });
setInterval(function(){ if(czIsOn() && CP.me){ czTop(); if(CZ.sheet==='wheel' && !(CP.spin && CP.spin.going)) czSheet(); } }, 30000);

/* ================= ROULETTE (single zero) =================
   In the casino it uses your saved bank (the server spins). From classic FELT it uses free fun chips on this device. */
var RLT = {chip:25, bets:{}, spinning:false, res:null, fun:false, deg:0, ball:0, last:[], heat:false, mode:null};
function rlMode(){ if(!RLT.mode) RLT.mode = (window.FELT_RL ? FELT_RL.mode(PREF.rlMode) : 'eu'); return RLT.mode; }
function rlLab(n){ return n===37 ? '00' : String(n); }
var RL_ORDER = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var RL_RED = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
var RL_OUT = [['d1','1st 12'],['d2','2nd 12'],['d3','3rd 12'],['low','1–18'],['even','Even'],['red','Red'],['black','Black'],['odd','Odd'],['high','19–36']];
function funBank(v){ try{ if(v!=null){ localStorage.setItem('felt.fun', String(v)); return v; } var x = localStorage.getItem('felt.fun'); return x==null ? 5000 : +x; }catch(e){ return 5000; } }
function rlBank(){ return RLT.fun ? funBank() : cBank(); }
function rlTotal(){ var t=0; for(var k in RLT.bets) t+=RLT.bets[k]; return t; }
function rlWin(k, n){
  if(k.indexOf('n:')===0) return +k.slice(2)===n ? 35 : -1;
  if(n===0) return -1; var red = RL_RED.indexOf(n)>=0;
  switch(k){ case 'red': return red?1:-1; case 'black': return red?-1:1; case 'odd': return n%2?1:-1; case 'even': return n%2?-1:1; case 'low': return n<=18?1:-1; case 'high': return n>=19?1:-1;
    case 'd1': case 'd2': case 'd3': return Math.ceil(n/12)===+k[1]?2:-1; case 'c1': case 'c2': case 'c3': return ((n-1)%3)+1===+k[1]?2:-1; }
  return -1;
}
function rlCol(n){ return n===0 || n===37 ? 'g' : RL_RED.indexOf(n)>=0 ? 'r' : 'k'; }
function rlWheelSVG(){
  var ORD = window.FELT_RL ? FELT_RL.order(rlMode()) : RL_ORDER, n = ORD.length, R = 100, h = '<svg viewBox="-104 -104 208 208">';
  h += '<circle r="103" fill="#4a2a12"/><circle r="99" fill="#2a1608"/>';
  for(var i=0;i<n;i++){
    var a0 = (i/n)*2*Math.PI - Math.PI/2 - Math.PI/n, a1 = ((i+1)/n)*2*Math.PI - Math.PI/2 - Math.PI/n, num = ORD[i];
    var p = function(r,a){ return (r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2); };
    h += '<path d="M'+p(58,a0)+' L'+p(96,a0)+' A96 96 0 0 1 '+p(96,a1)+' L'+p(58,a1)+' A58 58 0 0 0 '+p(58,a0)+' Z" fill="'+(rlCol(num)==='g'?'#0a8a4a':rlCol(num)==='r'?'#b3121f':'#151515')+'" stroke="#d9b35a" stroke-width=".8"/>';
    h += '<text transform="rotate('+(i*360/n)+') translate(0 -86)" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="8.5" font-weight="800" font-family="Inter,sans-serif">'+rlLab(num)+'</text>';
  }
  h += '<circle r="58" fill="#5a3216"/><circle r="50" fill="#7a4a22" stroke="#d9b35a" stroke-width="2"/><circle r="14" fill="#d9b35a"/>';
  h += '<path d="M0 -44V44M-44 0H44" stroke="#d9b35a" stroke-width="4" stroke-linecap="round"/><circle r="7" fill="#f6d77e"/></svg>';
  return h;
}
function rlChip(v){ return '<span class="rlc">'+(v>=1000?(v/1000)+'K':v)+'</span>'; }
/* idea #119: hot and cold numbers from your last 100 real-bank spins on this device */
function rlHist(){ return Array.isArray(PREF.rlHist) ? PREF.rlHist.filter(function(n){ return n>=0 && n<=36; }).slice(0,100) : []; }
function rlHeat(){ var H = rlHist(), c = {}; H.forEach(function(n){ c[n] = (c[n]||0)+1; }); return {n:H.length, c:c}; }
function rlHeatStyle(n, HT){ var k = HT.c[n]||0, exp = HT.n/37, d = exp ? Math.max(-1, Math.min(1, (k-exp)/Math.max(1.5, exp))) : 0;
  var col = d>=0 ? '232,70,50' : '60,130,235'; return ' style="box-shadow:inset 0 0 0 40px rgba('+col+','+(0.12+Math.abs(d)*0.55).toFixed(2)+')" title="'+n+' came up '+k+' time'+(k===1?'':'s')+' in your last '+HT.n+' spins"'; }
function rlCell(k, label, cls){ var b = RLT.bets[k], st = '';
  if(RLT.res && RLT.res.lit && k.indexOf('n:')===0){ var L1 = RLT.res.lit.filter(function(x){ return x.n===+k.slice(2); })[0]; if(L1){ cls = (cls||'')+' lit'; label = label+'<em class="rlm">'+L1.m+'×</em>'; } }
  if(RLT.heat && k.indexOf('n:')===0){ var HT = rlHeat(); if(HT.n) st = rlHeatStyle(+k.slice(2), HT); }
  return '<button class="rlx '+(cls||'')+'" data-rl="'+k+'"'+st+(RLT.spinning?' disabled':'')+'>'+label+(b?rlChip(b):'')+'</button>'; }
function rlHTML(err){
  var h = '<h3>Roulette'+(RLT.fun?' <small class="dim">· fun chips</small>':'')+'</h3>'+err;
  var res = RLT.res, MODE = rlMode(), FR = window.FELT_RL;
  if(FR) h += '<div class="rlmodes">'+FR.MODES.map(function(m){ return '<button class="sbet'+(MODE===m?' on':'')+'" data-rlmode="'+m+'"'+(RLT.spinning?' disabled':'')+'>'+(m==='lightning'?'⚡ ':'')+FR.NAMES[m]+'</button>'; }).join('')+'</div>';
  h += '<div class="rltop"><div class="rlwheel"><div class="rldisc" style="transform:rotate('+RLT.deg+'deg)">'+rlWheelSVG()+'</div><div class="rlballw" style="transform:rotate('+RLT.ball+'deg)"><i class="rlball"></i></div><i class="rlptr"></i></div>';
  h += '<div class="rlinfo">';
  if(RLT.spinning) h += '<div class="rlnum">…</div><div class="hint">No more bets</div>';
  else if(res) h += '<div class="rlnum c-'+rlCol(res.n)+'">'+rlLab(res.n)+'</div><div class="dim">'+(res.n===37?'Double zero':res.n===0?'Green zero':rlCol(res.n)==='r'?'Red':'Black')+(res.n && res.n!==37?' · '+(res.n%2?'Odd':'Even'):'')+'</div><div class="'+(res.win?'cgold':'dim')+'"><b>'+(res.win?'You win '+fmt(res.win):'No win this time')+'</b></div>';
  else h += '<div class="rlnum dim">?</div><div class="hint">Tap the board to bet</div>';
  if(RLT.last.length) h += '<div class="rllast">'+RLT.last.slice(0,8).map(function(n){ return '<i class="c-'+rlCol(n)+'">'+rlLab(n)+'</i>'; }).join('')+'</div>';
  if(MODE==='lightning') h += '<div class="rllit">'+(res && res.lit ? '⚡ '+res.lit.map(function(x){ return rlLab(x.n)+' ×'+x.m; }).join(' · ') : '⚡ 1 to 5 numbers get struck each spin')+'</div>';
  h += '</div></div>';
  // the board: zero (and double zero), 12 columns x 3 rows, column bets, then dozens and even-money bets
  h += '<div class="rlboard'+(MODE==='us'?' us':'')+'">'+(MODE==='us' ? rlCell('n:0','0','z z0')+rlCell('n:37','00','z z00') : rlCell('n:0','0','z'));
  for(var r=0;r<3;r++) for(var c=0;c<12;c++){ var n = c*3 + 3 - r; h += rlCell('n:'+n, n, 'c-'+rlCol(n)+' r'+(r+1)); }
  for(var q=0;q<3;q++) h += rlCell('c'+(3-q), '2:1', 'col r'+(q+1));
  h += '</div><div class="rlout">'+RL_OUT.map(function(o,i){ return rlCell(o[0], o[1], (i<3?'dz':'em')+(o[0]==='red'?' c-r':o[0]==='black'?' c-k':'')); }).join('')+'</div>';
  var bank = rlBank(), tot = rlTotal();
  h += '<div class="rlchips">'+[10,25,100,500,1000].map(function(v){ return '<button class="rlpick'+(RLT.chip===v?' on':'')+'" data-rlchip="'+v+'"'+(v>bank?' disabled':'')+'>'+rlChip(v)+'</button>'; }).join('')+'</div>';
  h += '<div class="cbtns"><button class="btn gold" data-c="rlspin"'+(RLT.spinning||!tot||tot>bank?' disabled':'')+'>'+(tot?'Spin · '+fmt(tot):'Place a bet')+'</button><button class="btn ghost" data-c="rlclear"'+(RLT.spinning||!tot?' disabled':'')+'>Clear</button></div>';
  var HT = rlHeat(); h += '<div class="rlheatbar"><button class="sbet'+(RLT.heat?' on':'')+'" data-c="rlheat"'+(HT.n?'':' disabled')+'>'+(RLT.heat?'Hide hot and cold':'Show hot and cold')+'</button><small class="dim">'+(HT.n ? (RLT.heat ? 'Red came up more than usual and blue less, over your last '+HT.n+' spin'+(HT.n===1?'':'s')+'. Every spin is still fresh, so this is for fun.' : 'From your last '+HT.n+' spin'+(HT.n===1?'':'s')+' on this device') : 'Spin a few times to see hot and cold numbers')+'</small></div>';
  h += rlFavHTML(tot, bank);
  h += '<p class="fine">'+(RLT.fun?'Fun chips: '+fmt(bank)+(bank<10?' · <a href="#" data-c="funrefill">get 5,000 more</a>':'')+'. Nothing to win or lose for real.':'Bank '+fmt(bank)+'. ')+({eu:'European: single zero. Numbers pay 35 to 1, dozens and columns 2 to 1, the rest 1 to 1. About 97.3 of every 100 comes back.', fr:'French: single zero, La Partage. If the ball lands on 0, even-money bets get half back. About 98.6 of every 100 comes back on those bets.', us:'American: 0 and 00. Same pays, so about 94.7 of every 100 comes back. Some players like the extra number.', lightning:'Lightning: 1 to 5 numbers get struck with 50× to 500× each spin. A straight bet on a struck number pays that; any other straight win pays 29 to 1. Outside bets pay as usual. Up to 1,000 on each number.'})[MODE]+(RLT.fun?'':' Table limit 10,000 a spin.')+'</p>';
  return h;
}
/* idea #98: save up to 4 bet layouts on this device and put one down with a click */
function rlFavs(){ return Array.isArray(PREF.rlFav) ? PREF.rlFav.slice(0,4) : []; }
function rlFavTotal(b){ var t=0; for(var k in b) t += b[k]; return t; }
function rlFavHTML(tot, bank){
  var F = rlFavs(), h = '<div class="rlfavs">';
  F.forEach(function(f, i){ var ft = rlFavTotal(f.bets); h += '<span class="rlfav"><button class="sbet" data-c="rlfav" data-i="'+i+'"'+(RLT.spinning||tot||ft>Math.min(10000,bank)?' disabled':'')+'>'+esc(f.name)+' · '+fmt(ft)+'</button><button class="rlfavx" data-c="rlfavdel" data-i="'+i+'" aria-label="Delete '+esc(f.name)+'">×</button></span>'; });
  if(tot && F.length < 4) h += '<button class="sbet" data-c="rlfavsave"'+(RLT.spinning?' disabled':'')+'>Save this layout</button>';
  return h + '</div>';
}
function rlFavSave(){ var F = rlFavs(), tot = rlTotal(); if(!tot || F.length>=4) return; var n = 1, names = F.map(function(f){ return f.name; }); while(names.indexOf('Favorite '+n)>=0) n++; F.push({name:'Favorite '+n, bets:JSON.parse(JSON.stringify(RLT.bets))}); PREF.rlFav = F; savePref(); toast('Saved as Favorite '+n+'.'); cRenderModal(); }
function rlFavUse(i){ var f = rlFavs()[i]; if(!f || RLT.spinning || rlTotal()) return; var ft = rlFavTotal(f.bets); if(ft > rlBank()){ CP.err='Not enough chips for that layout.'; cRenderModal(); return; } if(ft > 10000){ CP.err='The table limit is 10,000 a spin.'; cRenderModal(); return; } RLT.bets = JSON.parse(JSON.stringify(f.bets)); RLT.res = null; CP.err=''; sound('chips'); cRenderModal(); }
function rlFavDel(i){ var F = rlFavs(); if(!F[i]) return; F.splice(i,1); PREF.rlFav = F; savePref(); cRenderModal(); }
function rlSpin(){
  if(RLT.spinning) return;
  var tot = rlTotal(), bank = rlBank(); if(!tot) return;
  if(tot>bank){ CP.err='Not enough chips for those bets.'; cRenderModal(); return; }
  if(tot>10000){ CP.err='The table limit is 10,000 a spin.'; cRenderModal(); return; }
  var bets = Object.keys(RLT.bets).map(function(k){ return k.indexOf('n:')===0 ? {k:'n', n:+k.slice(2), amt:RLT.bets[k]} : {k:k, amt:RLT.bets[k]}; }), MODE = rlMode(), FR = window.FELT_RL;
  if(MODE==='lightning' && bets.some(function(b){ return b.k==='n' && b.amt>1000; })){ CP.err='Lightning takes up to 1,000 on each number.'; cRenderModal(); return; }
  RLT.spinning = true; RLT.res = null; CP.err=''; cRenderModal(); sound('chips');
  var rr = function(k){ return (crypto.getRandomValues(new Uint32Array(1))[0]) % k; };
  var go = RLT.fun ? Promise.resolve((function(){ var lit = MODE==='lightning' ? FR.strike(rr) : null, n = rr(FR.pockets(MODE)), back = FR.settle(bets, n, MODE, lit); funBank(funBank() - tot + back); return {n:n, win:back, bet:tot, bank:funBank(), wheel:MODE, lit:lit}; })())
    : cCall('comp.roulette', {bets:bets, wheel:MODE});
  go.then(function(res){
    if(!RLT.fun && CP.me) CP.me.player.bank = res.bank - res.win;
    var ORD = FR ? FR.order(MODE) : RL_ORDER, idx = ORD.indexOf(res.n), step = 360/ORD.length;
    if(res.lit){ var lt = document.querySelector('.rllit'); if(lt) lt.innerHTML = '⚡ '+res.lit.map(function(x){ return rlLab(x.n)+' ×'+x.m; }).join(' · '); }
    // the wheel stops with the winning pocket at the top, under the marker, and the ball drops into that same pocket
    var base = Math.ceil(RLT.deg/360)*360, want = ((-idx*step) % 360 + 360) % 360;
    RLT.deg = base + 360*3 + want;
    RLT.ball = Math.floor(RLT.ball/360)*360 - 360*8;
    var disc = document.querySelector('.rldisc'), bw = document.querySelector('.rlballw');
    var lite = document.documentElement.classList.contains('lite'), dur = lite ? 2600 : 4200;
    if(disc){ disc.style.transition='transform '+dur+'ms cubic-bezier(.12,.6,.15,1)'; disc.style.transform='rotate('+RLT.deg+'deg)'; }
    if(bw){ bw.style.transition='transform '+dur+'ms cubic-bezier(.2,.55,.2,1)'; bw.style.transform='rotate('+RLT.ball+'deg)'; }
    var tk = 0, ti = setInterval(function(){ if(++tk>12){ clearInterval(ti); return; } sound('chip'); }, 260);
    setTimeout(function(){
      RLT.spinning = false; RLT.res = res; RLT.last.unshift(res.n); if(RLT.last.length>12) RLT.last.pop(); if(!RLT.fun){ var H = rlHist(); H.unshift(res.n); PREF.rlHist = H.slice(0,100); savePref(); }
      if(!RLT.fun && CP.me) CP.me.player.bank = res.bank;
      if(res.win){ sound('win'); if(res.win - res.bet >= 3500 && typeof cinema==='function') cinema('Roulette', res.n+' · +'+fmt(res.win), res.win - res.bet >= 10000 ? 3 : 2); } else sound('lose');
      cRenderModal(); if(!RLT.fun) cCall('comp.me').then(cGotMe).catch(function(){});
    }, dur + 120);
  }).catch(function(e){ RLT.spinning=false; CP.err=(e&&e.message)||'Couldn’t spin.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-rl],[data-rlchip],[data-rlmode]'); if(!t || RLT.spinning) return;
  if(t.hasAttribute('data-rlmode')){ var nm = t.getAttribute('data-rlmode'); if(nm!==rlMode()){ RLT.mode = nm; PREF.rlMode = nm; savePref(); RLT.bets = {}; RLT.res = null; RLT.last = []; RLT.deg = 0; CP.err=''; } cRenderModal(); return; }
  if(t.hasAttribute('data-rlchip')){ RLT.chip = +t.getAttribute('data-rlchip'); cRenderModal(); return; }
  var k = t.getAttribute('data-rl'), nx = (RLT.bets[k]||0) + RLT.chip;
  if(rlTotal() + RLT.chip > Math.min(10000, rlBank())){ CP.err = rlBank() < rlTotal()+RLT.chip ? 'Not enough chips for that.' : 'The table limit is 10,000 a spin.'; cRenderModal(); return; }
  RLT.bets[k] = nx; CP.err=''; sound('chip'); cRenderModal();
});
/* ---------- craps ---------- */
var CRP = {chip:25, bets:{}, st:null, fst:null, rolling:false, res:null, fun:false, last:[], spin:0, d:[3,4]};
var CR_FACE = {1:[0,0], 2:[-90,0], 3:[0,-90], 4:[0,90], 5:[90,0], 6:[0,180]};
var CR_PIPS = {1:[4], 2:[0,8], 3:[0,4,8], 4:[0,2,6,8], 5:[0,2,4,6,8], 6:[0,2,3,5,6,8]};
function crState(){ return CRP.fun ? (CRP.fst || (CRP.fst = FELT_CRAPS.blank())) : (CRP.st || FELT_CRAPS.blank()); }
function crBank(){ return CRP.fun ? funBank() : cBank(); }
function crPending(){ var t=0; for(var k in CRP.bets) t += CRP.bets[k]||0; return t; }
function crTf(v, i){ var r = CR_FACE[v], k = CRP.spin*360; return 'rotateX('+(r[0]+k*(i?1:-1))+'deg) rotateY('+(r[1]+k)+'deg)'; }
function crDie(v, i){
  var f = function(n, tr){ var h = '<i class="crf" style="transform:'+tr+' translateZ(var(--dh))">'; for(var p=0;p<9;p++) h += CR_PIPS[n].indexOf(p)>=0 ? '<b></b>' : '<s></s>'; return h+'</i>'; };
  return '<div class="crdie" id="crDie'+i+'"><div class="crcube" style="transform:'+crTf(v,i)+'">'+
    f(1,'')+f(6,'rotateY(180deg)')+f(3,'rotateY(90deg)')+f(4,'rotateY(-90deg)')+f(2,'rotateX(90deg)')+f(5,'rotateX(-90deg)')+'</div></div>';
}
function crAmt(k){ var st = crState(); return ((FELT_CRAPS.LINE.indexOf(k)>=0 ? st[k] : 0)||0) + (CRP.bets[k]||0); }
function crSpot(k, label, sub, cls){
  var a = crAmt(k), st = crState(), lock = (k==='pass'||k==='dont') && st.p;
  return '<button class="crx '+(cls||'')+(lock?' lock':'')+'" data-cr="'+k+'"'+(CRP.rolling||lock?' disabled':'')+'><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+(a?rlChip(a):'')+'</button>';
}
function crHTML(err){
  var st = crState(), res = CRP.res;
  var h = '<h3>Craps'+(CRP.fun?' <small class="dim">· fun chips</small>':'')+'</h3>'+err;
  h += '<div class="crtop"><div class="crtray'+(CRP.rolling?' rolling':'')+'">'+crDie(CRP.d[0],0)+crDie(CRP.d[1],1)+'</div><div class="crinfo">';
  if(CRP.rolling) h += '<div class="crsum">…</div><div class="hint">Dice are out</div>';
  else if(res) h += '<div class="crsum">'+res.sum+'</div><div class="crmsg">'+esc(res.msg)+'</div>'+(res.back?'<div class="cgold"><b>Paid '+fmt(res.back)+'</b></div>':'');
  else h += '<div class="crsum dim">?</div><div class="hint">'+(st.p?'The point is '+st.p:'Put chips on the Pass Line, then roll')+'</div>';
  h += '<div class="crpuck '+(st.p?'on':'')+'">'+(st.p?'ON · '+st.p:'OFF')+'</div>';
  if(CRP.last.length) h += '<div class="rllast crlast">'+CRP.last.slice(0,10).map(function(n){ return '<i class="'+(n===7?'c-r':'c-k')+'">'+n+'</i>'; }).join('')+'</div>';
  h += '</div></div>';
  h += '<div class="crboard"><div class="crnums">'+[4,5,6,8,9,10].map(function(n){
    var on = st.p===n ? '<i class="crpk">ON</i>' : '';
    return n===6||n===8 ? '<button class="crx crn" data-cr="place'+n+'"'+(CRP.rolling?' disabled':'')+'><b>'+(n===6?'SIX':'EIGHT')+'</b><small>place · 7 to 6</small>'+on+(crAmt('place'+n)?rlChip(crAmt('place'+n)):'')+'</button>' : n===4||n===10 ? '<button class="crx crn" data-cr="buy'+n+'"'+(CRP.rolling?' disabled':'')+'><b>'+(n===4?'FOUR':'TEN')+'</b><small>buy · 2 to 1 less 5%</small>'+on+(crAmt('buy'+n)?rlChip(crAmt('buy'+n)):'')+'</button>' : '<div class="crx crn off"><b>'+n+'</b>'+on+'</div>';
  }).join('')+'</div>';
  h += crSpot('field','FIELD','3 · 4 · 9 · 10 · 11 pay 1 to 1 · 2 pays 2 to 1 · 12 pays 3 to 1','crfield');
  h += '<div class="crprops">'+crSpot('any7','ANY 7','4 to 1','crprop')+crSpot('craps','ANY CRAPS','2 · 3 · 12 · 7 to 1','crprop')+crSpot('horn','HORN','2 · 3 · 11 · 12 · one roll','crprop')+'</div>';
  h += '<div class="crprops crhard">'+[4,6,8,10].map(function(x){ return crSpot('hard'+x, 'HARD '+x, (x/2)+' + '+(x/2)+' · '+(x===4||x===10?'7':'9')+' to 1', 'crprop'); }).join('')+'</div>';
  h += '<div class="crprops crlay">'+crSpot('lay4','LAY 4','wins on a 7 · 1 to 2 less 5%','crprop')+crSpot('lay10','LAY 10','wins on a 7 · 1 to 2 less 5%','crprop')+'</div>';
  h += crSpot('dont','DON’T PASS BAR','12 is a push','crdont')+crSpot('pass','PASS LINE','1 to 1','crpass')+'</div>';
  var bank = crBank(), pend = crPending(), up = FELT_CRAPS.onTable(st);
  // idea #120: Press doubles a place or hard bet that just hit; Same Bets puts last roll's chips back down
  if(res && !CRP.rolling){ var pr = crPresses(); if(pr.length || crSameOk()) h += '<div class="cbtns crquick">'+pr.map(function(k){ return '<button class="btn ghost" data-c="crpress" data-k="'+k+'">Press '+(k.indexOf('hard')===0?'hard ':'')+k.replace(/\D/g,'')+' · +'+fmt(st[k])+'</button>'; }).join('')+(crSameOk()?'<button class="btn ghost" data-c="crsame">Same bets · '+fmt(crLastTotal())+'</button>':'')+'</div>'; }
  h += '<div class="rlchips">'+[10,25,100,500,1000].map(function(v){ return '<button class="rlpick'+(CRP.chip===v?' on':'')+'" data-crchip="'+v+'"'+(v>bank?' disabled':'')+'>'+rlChip(v)+'</button>'; }).join('')+'</div>';
  h += '<div class="cbtns"><button class="btn gold" data-c="crroll"'+(CRP.rolling||(!pend&&!up)||pend>bank?' disabled':'')+'>'+(pend?'Roll · '+fmt(pend):up?'Roll':'Place a bet')+'</button><button class="btn ghost" data-c="crclear"'+(CRP.rolling||!pend?' disabled':'')+'>Clear</button></div>';
  h += '<p class="fine">'+(CRP.fun?'Fun chips: '+fmt(bank)+(bank<10?' · <a href="#" data-c="funrefill">get 5,000 more</a>':'')+'. Nothing to win or lose for real.':'Bank '+fmt(bank)+(up?' · '+fmt(up)+' riding on the table':'')+'. Pass, Don’t Pass, Place, Buy, Lay and Hard bets stay up until they win or lose. Buy and Lay pay true odds less a 5% commission. Field, Any 7, Any Craps and Horn are for one roll and stay on the board for the next one. Table limit 10,000.')+'</p>';
  return h;
}
function crPresses(){
  var res = CRP.res, st = crState(); if(!res || !res.d) return [];
  return ['place6','place8','hard4','hard6','hard8','hard10'].filter(function(k){
    var n = +k.replace(/\D/g,''); if(res.sum!==n || !st[k] || CRP.bets[k]) return false;
    return k.indexOf('hard')===0 ? res.d[0]===res.d[1] : true; });
}
function crLastTotal(){ var t=0, L = CRP.lastBets||{}, st = crState(); for(var k in L) if(!((k==='pass'||k==='dont') && st.p)) t += L[k]; return t; }
function crSameOk(){ return !crPending() && crLastTotal() > 0 && crLastTotal() <= crBank(); }
function crAddBets(add){
  var st = crState(), t = 0; for(var k in add) t += add[k];
  if(crPending() + t > crBank()){ CP.err='Not enough chips for that.'; cRenderModal(); return; }
  if(crPending() + FELT_CRAPS.onTable(st) + t > FELT_CRAPS.MAX){ CP.err='The table limit is 10,000 in bets.'; cRenderModal(); return; }
  for(var k in add) CRP.bets[k] = (CRP.bets[k]||0) + add[k]; CP.err=''; sound('chip'); cRenderModal();
}
function crPress(k){ if(CRP.rolling || crPresses().indexOf(k)<0) return; var o = {}; o[k] = crState()[k]; crAddBets(o); }
function crSame(){ if(CRP.rolling || !crSameOk()) return; var o = {}, L = CRP.lastBets, st = crState(); for(var k in L) if(!((k==='pass'||k==='dont') && st.p)) o[k] = L[k]; crAddBets(o); }
function crOpen(fun){
  CRP.fun = !!fun; CRP.res = null; CRP.bets = {}; CRP.rolling = false; CP.err=''; CP.modal='craps'; cRenderModal();
  if(!fun) cCall('comp.craps', {peek:true}).then(function(r){ if(r && r.state){ CRP.st = r.state; if(CP.modal==='craps') cRenderModal(); } }).catch(function(){});
}
function crMsg(before, r){
  var s = r.sum;
  if(before.p){ if(s===before.p) return 'Winner! The point '+s+' is made.'; if(s===7) return 'Seven out.'; return 'Rolled '+s+'. The point is still '+before.p+'.'; }
  if(s===7||s===11) return 'Natural '+s+'!'; if(s===2||s===3||s===12) return 'Craps '+s+'.';
  return r.state.p ? 'The point is '+s+'.' : 'Rolled '+s+'.';
}
function crRoll(){
  if(CRP.rolling) return;
  var pend = crPending(), bank = crBank(), before = crState(), up = FELT_CRAPS.onTable(before);
  if(!pend && !up) return;
  if(pend > bank){ CP.err='Not enough chips for those bets.'; cRenderModal(); return; }
  if(pend + up > FELT_CRAPS.MAX){ CP.err='The table limit is 10,000 in bets.'; cRenderModal(); return; }
  var bets = {}; for(var k in CRP.bets) if(CRP.bets[k]) bets[k] = CRP.bets[k];
  CRP.lastBets = JSON.parse(JSON.stringify(bets));   // for Same Bets (idea #120)
  before = JSON.parse(JSON.stringify(before));
  CRP.rolling = true; CRP.res = null; CP.err=''; sound('chips'); cRenderModal();
  var go;
  if(CRP.fun){
    var st = FELT_CRAPS.clean(before); FELT_CRAPS.LINE.forEach(function(k){ st[k] += bets[k]||0; });
    var rnd = crypto.getRandomValues(new Uint32Array(2)), d = [1 + rnd[0]%6, 1 + rnd[1]%6];
    var r = FELT_CRAPS.roll(st, {field:bets.field||0, any7:bets.any7||0, craps:bets.craps||0, horn:bets.horn||0}, d);
    funBank(funBank() - pend + r.back); CRP.fst = r.st;
    go = Promise.resolve({d:d, sum:r.sum, back:r.back, bet:pend, bank:funBank(), state:r.st});
  } else go = cCall('comp.craps', {bets:bets});
  go.then(function(res){
    if(!CRP.fun && CP.me) CP.me.player.bank = res.bank - res.back;
    CRP.spin += 2; CRP.d = res.d;
    var lite = document.documentElement.classList.contains('lite'), dur = lite ? 700 : 1150;
    [0,1].forEach(function(i){ var c = document.querySelector('#crDie'+i+' .crcube'); if(c){ c.style.transition = 'transform '+dur+'ms cubic-bezier(.2,.7,.25,1)'; c.style.transform = crTf(res.d[i], i); } });
    var tr = document.querySelector('.crtray'); if(tr){ tr.classList.remove('toss'); void tr.offsetWidth; tr.style.setProperty('--dur', dur+'ms'); tr.classList.add('toss'); }
    sound('chip'); setTimeout(function(){ sound('chip'); }, dur*0.45);
    setTimeout(function(){
      CRP.rolling = false; if(!CRP.fun) CRP.st = res.state;
      res.msg = crMsg(before, res); CRP.res = res; CRP.last.unshift(res.sum); if(CRP.last.length>14) CRP.last.pop();
      // line chips are now on the table; one-roll bets stay on the board for the next roll if you can still cover them
      var keep = {}; ['field','any7','craps','horn'].forEach(function(k){ if(bets[k]) keep[k] = bets[k]; });
      var kt = 0; for(var k in keep) kt += keep[k]; CRP.bets = kt <= (CRP.fun ? funBank() : res.bank) ? keep : {};
      if(!CRP.fun && CP.me) CP.me.player.bank = res.bank;
      if(res.back){ sound('win'); if(res.back - res.bet >= 3500 && typeof cinema==='function') cinema('Craps', res.sum+' · +'+fmt(res.back), res.back - res.bet >= 10000 ? 3 : 2); } else if(res.sum===7 && before.p) sound('lose');
      cRenderModal(); if(!CRP.fun) cCall('comp.me').then(cGotMe).catch(function(){});
    }, dur + 80);
  }).catch(function(e){ CRP.rolling=false; CP.err=(e&&e.message)||'Couldn’t roll.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-cr],[data-crchip]'); if(!t || CRP.rolling) return;
  if(t.hasAttribute('data-crchip')){ CRP.chip = +t.getAttribute('data-crchip'); cRenderModal(); return; }
  var k = t.getAttribute('data-cr'), st = crState();
  if((k==='pass'||k==='dont') && st.p){ CP.err='Pass and Don’t Pass go down before the point is set.'; cRenderModal(); return; }
  if(crPending() + CRP.chip > crBank()){ CP.err='Not enough chips for that.'; cRenderModal(); return; }
  if(crPending() + FELT_CRAPS.onTable(st) + CRP.chip > FELT_CRAPS.MAX){ CP.err='The table limit is 10,000 in bets.'; cRenderModal(); return; }
  CRP.bets[k] = (CRP.bets[k]||0) + CRP.chip; CP.err=''; sound('chip'); cRenderModal();
});
function stimHTML(){
  var s = CP.stim || {amount:10000}, name = CP.me ? CP.me.player.name : 'You';
  var h = '<div class="stim"><div class="stim-top"><span>FELT CASINO TREASURY</span><span>No. '+(1000+Math.floor(Math.random()*8999))+'</span></div>';
  h += '<div class="stim-pay">Pay to the order of <b>'+esc(name)+'</b></div><div class="stim-amt">'+fmt(s.amount)+' <small>chips</small></div>';
  h += '<div class="stim-memo">'+(s.welcome?'Welcome to the casino':'Stimulus check · the new casino is open')+'</div><div class="stim-sig">The House</div></div>';
  h += '<p class="hint" style="text-align:center">'+(s.welcome?'Your bank is ready. Walk up to any table, spin the Grand Wheel, or dress up at the Boutique.':'Everyone gets a big stack to celebrate the new casino. Spend it at the tables or on a new look at the Boutique.')+'</p>';
  h += '<div class="cbtns"><button class="btn gold" data-c="close">Deposit '+fmt(s.amount)+'</button><button class="btn ghost" data-c="invite">'+ICO.gift+'Invite friends · +'+fmt(((CP.me&&CP.me.refer)||{}).bonus||1000)+'</button></div>';
  return h;
}
function whatsNewHTML(){
  var h = '<div class="czkick">What’s new</div><h3>Welcome to the FELT casino</h3>';
  h += '<ul class="wn"><li><b>Walk the floor.</b> Tap any table and your character walks over and sits down.</li><li><b>Everyone starts rich.</b> '+(CP.me?'Your stimulus check: <b class="cgold">+10,000 chips</b>.':'New players start with <b class="cgold">10,000 chips</b>.')+'</li><li><b>Grand Wheel.</b> Free spins every 4 hours, plus a daily bonus.</li><li><b>Boutique.</b> Spend winnings on hats, glasses and funny props.</li></ul>';
  if(CZ_READY.length>1) h += '<p class="hint"><b>Pick your casino.</b> You can change it any time in the menu.</p>'+czThemeGrid();
  else h += '<p class="hint">More casino looks are on the way. Check <b>Menu → Update log</b> to see what’s new.</p><div class="cbtns"><button class="btn gold" data-c="close">Let’s go</button></div>';
  return h;
}

/* ---------- update log ("update book") ---------- */
// 5.0 lands with the Grand Update at midnight CT (06:00 UTC, Monday Dec 14); before that the log still shows 4.11
var CZ_V5 = Date.now() >= Date.parse('2026-12-14T06:00:00Z') || /[?&]v5=1/.test(location.search);
// idea #306: chips back per 100 bet over time, rounded from src/odds-audit.js (best or simple strategy where it matters)
var CZ_ODDS = [
  ['Blackjack', '99.5', 'basic strategy · Bust bonus 93 to 94'],
  ['Baccarat', '98.9', 'Banker · Player 98.8 · Tie 85.6'],
  ['Craps', '98.6', 'Pass and Don’t Pass · place 6 and 8 98.5 · props 83 to 91'],
  ['Ultimate Hold’em', '97.8', 'best play · Trips 98.1'],
  ['Plinko', '97.5', 'every row count and risk'],
  ['Pai Gow Poker', '97.3', 'house way'],
  ['Roulette', '97.3', 'European · French 98.6 on even money · Lightning 96.8 on numbers · American 94.7'],
  ['Video Poker', '97.3', 'Jacks or Better 8/5, best play'],
  ['Red Dog', '97.2', 'raise on a spread of 7 or more'],
  ['Sic Bo', '97.2', 'Small and Big · others 83 to 92'],
  ['Casino War', '97.1', 'go to war on a tie'],
  ['Hi-Lo', '97', 'each guess'],
  ['Three Card Poker', '96.6', 'Ante and Play · Pair Plus 97.7'],
  ['Let It Ride', '96.5', 'best play'],
  ['Crash', '96.5', 'any cash-out target'],
  ['Slots', '93.4', 'all reels'],
  ['In-Between', '93', 'the 5% priced into the odds, plus rounding'],
  ['Scratch-offs', '93', 'any ticket'],
  ['Keno', '90 to 93', 'depends on how many numbers you pick'],
  ['Pull Tabs', '91', 'any ticket']
];
var CZ_VER = CZ_V5 ? '5.1' : '4.11';
var CZ_UPDATES = [
  ['5.1','Dec 14, 2026','Jump, climb and play together',['Press Space to jump. The new Sky Run spirals up around the Grand Wheel: climb giant cards, chips, dice and gold bars to the summit trophy. Two checkpoints (C takes you back), a timer and a top-10 board.','The stairs work: both staircases end on a landing that walks straight onto the balcony.','Guests have arms and legs now, really sit at poker, blackjack, roulette and the slots, and play their hands. The poker room stays busy, and when a bot joins your table a guest walks over and takes the seat.','Lucky 10: the first 10 minutes of every hour, sevens land more often on the slots.','Big wins are announced to the whole casino.','Report a bug from the menu. Every report reaches us.','Look around from your seat and scroll to pull back over the whole floor.','Much smoother on Chromebooks, faster reconnects, and a Rejoin bar if you close the tab mid-game.','Games checked end to end: In-Between bets from the minimum up to 50x with posted odds and a jackpot, blackjack chips start at the table minimum, clearer slot payouts.']],
  ['5.0.1','Dec 14, 2026','Roulette, made clearer',['The roulette wheel now stops with the winning number right under the marker, with the ball in that pocket. Before, the marker pointed at a random pocket, which made results look wrong.','The result now says Red or Black and Odd or Even under the number.','We checked the odds over a million spins: red and black each land about 48.6% of the time and green zero about 2.7%, exactly like a real single-zero wheel.','Fewer guests wander the floor when lots of players are online, so a busy night feels busy with real people.']],
  ['5.0','Dec 14, 2026','The Grand Update',['Accounts are rebuilt from the ground up: a new sign-in page, players saved for good on a real database, and your name plus 4-digit code works on any device.','A whole new two-story casino, laid out like the big resort floors: a marble walkway loops the main pit, a walled poker room on the left, slot pods on the right, and the Grand Wheel facing the doors.','Upstairs: a balcony around the room with two grand staircases, an overlook bridge in front of the water wall, axe throwing and archery.','The FELT Pass: earn XP from hands, spins, rolls, darts, axes, arrows, gifts and daily logins. 30 tiers of chips, hats, badges, free wheel spins and lucky boxes. Win a big hand and the next wheel spin is free.','A working bar (sit on a stool and order a drink), the Lounge with a live Top Players screen, and darts.','Tables come alive: start a table and other players drift over and sit down over the next few minutes, one at a time.','Nine holiday presents under a giant tree in the conservatory. Walk up and click one.','A fresh start: everyone begins the new season with 10,000 chips.']],
  ['4.11','Dec 13, 2026','Invite friends, way bigger',['You now get +2,500 chips for every friend you bring, and they get +1,500 once they play 5 hands.','A reward track: bring 3 friends for +5,000 and the Ruby look, 5 for +10,000 and Platinum, 10 for +25,000 and Diamond. You can only get these by inviting.','A new invite screen with your progress, and an invite kiosk by the casino doors.']],
  ['4.10','Dec 12, 2026','A living casino',['Guests now walk the floor, stop at the slots, the bar and the wheel. There are more of them when it is quiet and fewer as real players join.','At a table, press Look around to look across the casino with your mouse. Esc or a click brings you back to your cards.','Bots now sit spread around the table instead of bunched up next to each other.']],
  ['4.9','Dec 12, 2026','The casino floor, rebuilt',['Real casino carpet across the floor, with polished marble walkways leading in from the doors.','A lower coffered ceiling full of downlights, crystal chandeliers over the poker room and the pit, and a lit dome over the Grand Wheel.','The poker room has its own walls, a lit entrance and a host stand listing tables 1 to 4.','Every table has a lit number sign, from 1 to 10. Craps is table 9 and roulette is table 10.','More slot machines by the entrance, a pit podium in the middle of the table games, and signs pointing the way.']],
  ['4.8','Dec 12, 2026','Bigger present openings',['Opening a holiday present is now a full-screen show: it drops in, shakes harder and harder, glows in its rarity color, then bursts open.','Prizes are Rare, Epic or Legendary.','Before Monday the presents show a live countdown and a lock, so you know exactly when they open.','Walk up to the tree or the wheel and the prompt picks the one you are facing.']],
  ['4.7','Dec 12, 2026','Walk and look like a real game',['Click the floor to look around with your mouse. W A S D moves you, A and D step sideways. Press Esc to get your mouse back.','Fixed getting stuck after leaving slots, craps or the wheel. You can always walk away now.','Walkways between tables and machines are wider, so you can squeeze through gaps.','The Boutique is now the Shop. A Get props button at the bottom left takes you straight to props.']],
  ['4.6','Dec 12, 2026','Cleaner table screen on computers',['At a table, your cards and the action buttons now sit side by side along the bottom, so nothing gets cut off on laptop screens.','The table is bigger and the camera keeps every seat above the controls.','Name plates are a little smaller so they overlap less.']],
  ['4.5','Dec 12, 2026','Props you can use',['New Props in the Boutique: a lucky coin, pocket dice, a balloon, a party popper, a card fan, a sparkler and a mini trophy.','Hold one and use it in the casino with F or the button at the bottom left. Flip the coin, roll the dice, pop the popper.','At a table, the spark button shows your prop to everyone at the table, like a coin flip or a dice roll.','The Boutique has a new Mine tab with everything you own.']],
  ['4.4','Dec 12, 2026','Know when friends sit down',['When a friend sits down at a casino table, you get a card at the top of the screen with their table number and a Join button.','Your friends list shows the table number your friends are playing at.']],
  ['4.3','Dec 12, 2026','New slot machines',['Every slot machine on the floor is new: dark cabinets with brass trim, a lit marquee, and real reels that spin on their own now and then.','The slots screen is cleaner: a proper reel window, bank, bet and win meters, and the win counts up instead of flashing. Press Space to spin.','Classic FELT is now just for casual games with free chips. Your bank and competitive play live in the casino.']],
  ['4.2','Dec 12, 2026','Craps is open',['A full craps table is now in the Table Games pit, next to roulette, with dice tumbling down the layout.','Bet the Pass Line or Don’t Pass, Place the 6 and 8, the Field, Any 7 and Any Craps. Line bets ride until they win or lose, just like a real table.','The dice are rolled on the server, so nobody can load them.','Classic FELT has a fun-chip craps table too.']],
  ['4.1','Dec 12, 2026','Better tables, better views',['Blackjack tables now have a real printed layout: betting circles, Blackjack pays 3 to 2, the dealer rule and the insurance line.','Poker and In-Between cloths have a gold betting line, a woven look and the casino emblem. Tables get a gold inlay, brass cup holders and a soft glow under the rail.','The windows look out on a deeper night city with snow falling, and each window shows a different part of the skyline.']],
  ['4.0','Dec 12, 2026','A real casino floor',['The casino is much bigger and laid out like a real one: a Poker Room with tables 1 to 4 on the left and a Table Games pit with tables 5 to 8 on the right.','Every table has a number, so you can tell friends “I’m at Table 3”. Your table number shows at the top while you play, and you sit at that exact table.','New: a glowing water wall behind the Grand Wheel, a lounge with a bar, a cashier cage, a carpeted entrance walk with planters and lamps, and five slot banks.','Patterned casino carpet in each area, more windows looking out on the city, and softer reflections on the floor.']],
  ['3.9','Dec 12, 2026','Accounts that just work',['Pick a name once and this device remembers you. No more signing in every visit.','Everyone picks a name before playing, so the tables always know who you are.','Forgot your exact name? Choose I have a player, type the first letters, and tap yours.','Your device keeps a locked backup of your player, so even if the server restarts you come back with the same name, chips and outfit.']],
  ['3.8','Dec 12, 2026','Smoother walking',['Walking no longer redraws every shadow in the casino each frame, so moving around is much lighter on your computer.','The room’s fixed parts are drawn in fewer, bigger pieces.','Sharpness is tuned for laptops so the game stays crisp without wasting power.']],
  ['3.7','Dec 12, 2026','Play on the real table',['Sitting down now looks down at the actual 3D table you walked to. Cards, chips and name plates sit right on it, next to each player in their chair.','Drag to look around the casino from your seat; the view settles back on the table when you let go.','The view fits the whole table above your controls on any screen size, and keeps it centered beside the side panel.']],
  ['3.6','Dec 12, 2026','Turn, look and zoom',['A and D (or the arrow keys, or the joystick sideways) now turn you around. W and S walk forward and back.','Drag anywhere to swing the camera around you and tilt it up or down. Scroll to zoom in and out.','The camera follows you more smoothly, and the casino draws fewer pieces each frame so it runs lighter.']],
  ['3.5','Dec 11, 2026','A real tree and nine real presents',['A brand new Christmas tree: layered branches, a gold garland, glass ornaments, warm twinkling lights and a glowing star, in a brass planter.','All nine gifts are now different 3D presents: a candy cane tower, a polka dot tin, a plaid box, a two box stack and more, each with its own bow.','Opening a gift: the present jumps to the middle, the lid flies off and your prize rises out.','Competitive tables are now dealt by the server, so a table never freezes when someone closes their tab, and you always get your chips back when you leave mid-hand.']],
  ['3.4','Dec 12, 2026','First person at the table',['When you sit down you now see the casino from your own seat at the real 3D table, with the other players and bots sitting across from you.','New Look around button at the table: hide the cards and drag to look around the room. It snaps back when it is your turn.','Every bot now has its own outfit, so you can tell them apart.','Fixed the chairs, which were facing away from the tables.']],
  ['3.3','Dec 12, 2026','Modern luxury and holiday gifts',['A brand new map: dark marble floors, walnut walls, warm lights and a snowy city skyline.','You now start in third person, right behind your character. Walk with W A S D or the joystick, Q and R or a drag to turn.','A Christmas tree with nine wrapped gifts. Starting Monday, Dec 14, open one gift a day: everyone gets the same nine, you choose the order.','New holiday items you can only get from gifts: Santa hat, elf hat, antlers, frosty body, scarf and a penguin pal.']],
  ['3.2.1','Dec 11, 2026','Sharper and fresher',['Fixed blurry graphics: the game no longer lowers its resolution on browsers that limit the frame rate.','Updates now always load the newest files, so walking works right after an update.']],
  ['3.2','Dec 11, 2026','Open world, part 1',['Walk anywhere in the casino with W A S D or the arrow keys (a joystick on phones). Walk up to a table and press E to play.','Drag to turn the camera while you walk. Esc takes you back to the overview.','Every table now sits inside the live 3D casino, so you can see the room and the Grand Wheel while you play.','Your cards lie face down on the felt. Use Hide cards / Show cards under your hand, or tap your cards.']],
  ['3.1','Dec 11, 2026','Smoother and easier',['The casino now tunes its graphics to your device to stay smooth, and phones are no longer capped at 30fps.','Shadows are drawn only when something moves, so tables and the wheel stay fast.','Phones start in smooth mode at the tables.','Sign-in remembers your player name and has a clear New player / I have a player switch. Enter signs you in.','Invite friends from the gold button at the top: you get +1,000 chips for each friend who plays 10 hands, and they get +500.']],
  ['3.0','Dec 11, 2026','The Casino',['A full 3D casino is now the main game. Tap a table and your character walks over and sits down.','Everyone gets a 10,000-chip stimulus check, and new players start with 10,000.','The Grand Wheel sits in the middle of the floor: free spins every 4 hours plus a daily login bonus.','The Boutique: spend chips on hats, ears, glasses, capes and pets for your character.','Roulette joins Hold’em, Blackjack, In-Between and Slots.','Live player counter and friends: send requests, see where friends are playing, and join their table in one tap.','Vegas is the first casino look. Modern Lounge, High-Roller Room, Neon Night and Sunset Rooftop are coming next.','The original FELT is still here behind the Classic door, with free chips and room codes.']],
  ['2.9','Dec 11, 2026','Fairer competitive tables',['Play now finds you a seat automatically.','Tables start with a few bots that real players replace.','Raises are capped per street, and a re-buy is the full buy-in.','Calmer chip animations.']],
  ['2.8','Dec 11, 2026','Big moments',['Big-hand cinematics and an all-in spotlight.','Time bank, last-hand recap and daily streaks.','Slots, paid from your saved bank.']],
  ['2.7','Dec 10, 2026','In-Between',['A third game: In-Between (Acey Deucey), casual and competitive.']],
  ['2.6','Dec 10, 2026','Competitive mode',['Saved chip banks, the lucky wheel, buy-in and cash-out tables, solo vs bots and a leaderboard.','Refer a friend for bonus chips.','Parody pro bots with pun names.']],
  ['2.5','Dec 10, 2026','Smoother play',['Much less lag, plus new character bots and a clearer bot picker.','While-you-wait toys, 5 new rooms and 3 new felts.']],
  ['2.3','Dec 7, 2026','Public lobby',['Open tables anyone can join, reactions and throwables, instant blackjack betting.']],
  ['2.0','Dec 6, 2026','FELT launches',['Multiplayer Hold’em and Blackjack with room codes, expert bots and a 3D table.']]
];
function czUpdatesHTML(){
  var h = '<div class="czkick">Update log</div><h3>What’s new in FELT</h3><div class="czup">';
  CZ_UPDATES.filter(function(u){ return CZ_V5 || u[0]!=='5.0'; }).forEach(function(u, i){
    h += '<section class="czupv'+(i?'':' cur')+'"><div class="czuph"><b>v'+u[0]+' · '+esc(u[2])+'</b><small>'+esc(u[1])+'</small></div><ul>';
    u[3].forEach(function(x){ h += '<li>'+esc(x)+'</li>'; });
    h += '</ul></section>';
  });
  return h + '</div>';
}
function czUpdNew(){ try{ return localStorage.getItem('felt.seenVer')!==CZ_VER; }catch(e){ return false; } }
function czUpdSeen(){ try{ localStorage.setItem('felt.seenVer', CZ_VER); }catch(e){} }

/* ---------- the Grand Update splash (shown once per player when 5.0 lands) ---------- */
var GRAND = { ver:'5.0', title:'The Grand Update', date:'Monday, Dec 14',
  items: [
    ['lock','Accounts, rebuilt','A brand new sign-in, saved for good. This device remembers you, and your name plus 4-digit code works anywhere.'],
    ['building','A whole new casino','A resort-style floor: a walkway around the main pit, a walled poker room, slot pods, a bar, a lounge and a conservatory.'],
    ['trophy','The FELT Pass','Play to earn XP and unlock 30 tiers of chips, hats, badges, free wheel spins and lucky boxes. Win big, spin free.'],
    ['gift','Nine holiday presents','Walk up to the tree and pick a present. One a day, starting today.'],
    ['users','Tables come alive','Sit down and other players drift over and join you over the next few minutes. Darts and the bar are free.'],
    ['chip','A fresh start','Everyone starts again at 10,000 chips. The leaderboard in the lounge is wide open.']
  ] };
function czGrandDue(){ if(/[?&]grand=1/.test(location.search)) return true; if(String(CZ_VER).split('.')[0] < '5' && Date.now() < Date.parse('2026-12-14T06:00:00Z')) return false; try{ return localStorage.getItem('felt.grand')!==GRAND.ver; }catch(e){ return false; } }
function czGrand(){
  if($('czGrand')) return;
  // signed-out visitors see the new sign-in page first; the splash waits until they're in and any welcome modal is closed
  if(!CP.me || CP.modal || CZ.sheet==='auth'){ setTimeout(czGrand, 1200); return; }
  var el = document.createElement('div'); el.id = 'czGrand'; el.className = 'grand';
  var h = '<div class="grand-bg"></div><div class="grand-in"><div class="grand-kick">FELT '+GRAND.ver+' · '+esc(GRAND.date)+'</div><h1>'+esc(GRAND.title)+'</h1><div class="grand-grid">';
  GRAND.items.forEach(function(x, i){ h += '<div class="grand-card" style="--d:'+(0.5+i*0.12).toFixed(2)+'s"><span class="grand-ic">'+(ICO[x[0]]||'')+'</span><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></div>'; });
  h += '</div><div class="cbtns"><button class="btn gold" data-grand="go">Enter the casino</button><button class="btn ghost" data-grand="log">Full patch notes</button></div></div>';
  el.innerHTML = h; document.body.appendChild(el); sound('win');
  el.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-grand]'); if(!b) return; try{ localStorage.setItem('felt.grand', GRAND.ver); localStorage.setItem('felt.czTheme', localStorage.getItem('felt.czTheme')||'lux'); }catch(x){}
    el.classList.add('out'); setTimeout(function(){ el.remove(); }, 400); if(b.getAttribute('data-grand')==='log'){ CZ.sheet='updates'; czUpdSeen(); czRender(); } });
}
/* ---------- holiday gifts ---------- */
var GIFT_WRAP = [['#0f6f6a','#e9c98a'],['#b3243a','#f4efe6'],['#e9e4da','#c8a062'],['#1f3b73','#e9c98a'],['#c8a062','#0f6f6a'],['#2b2420','#e9c98a'],['#6a3fa0','#f4efe6'],['#2f8a4a','#f4efe6'],['#d86a2c','#f4efe6']];
function giftPrizeName(p){ if(!p) return ''; if(p.chips) return fmt(p.chips)+' chips'; var it = window.FELT_SHOP && FELT_SHOP.BY[p.item]; return it ? it.name : 'A surprise'; }
function giftPrizeIcon(p){ if(!p) return ''; if(p.chips) return '<i class="gp-chip">'+ICO.chip+'</i>'; var it = window.FELT_SHOP && FELT_SHOP.BY[p.item]; return it ? czSwatch(it) : ''; }
function giftsHTML(){
  var G = (CP.me && CP.me.gifts) || {opened:[], got:{}, day:-1}, g = CZ.gift, err = CP.err ? '<div class="err">'+esc(CP.err)+'</div>' : '';
  var h = '<button class="czx" data-c="close" aria-label="Close">✕</button><div class="czkick">Holiday gifts</div><h3>'+(G.day<0?'Nine gifts under the tree':G.canOpen?'Pick today’s gift':'You opened today’s gift')+'</h3>'+err;
  if(G.day<0) h += '<div class="gcount"><small>Presents unlock in</small><b id="gCount">'+gDur((G.start||0)-Date.now())+'</b><small>Monday, Dec 14 · one present a day after that</small></div>';
  h += '<p class="hint">'+(G.day<0 ? 'Everyone gets the same nine: hats, pets, an outfit and chips. Come back Monday to open your first.' : G.canOpen ? 'Everyone gets the same nine. Choose one: hats, pets, chips and more.' : 'Next gift in <b>'+cDur(G.next)+'</b>. '+(9-G.opened.length)+' left to open.')+'</p>';
  h += '<div class="gifts'+(g?' busy':'')+'">';
  for(var i=0;i<9;i++){
    var op = G.opened.indexOf(i)>=0, w = GIFT_WRAP[i], cls = 'gbox'+(G.day<0?' locked':'')+(op?' opened':'')+(g&&g.i===i?' '+g.phase:'')+(!op&&G.canOpen&&!g?' can':'');
    h += '<button class="'+cls+'" data-c="gopen" data-i="'+i+'" style="--w:'+w[0]+';--r:'+w[1]+'"'+(op||!G.canOpen||g?' disabled':'')+'>'+(CZ.giftArt ? '<img class="gimg gb" alt="" src="'+CZ.giftArt.body[i]+'"><img class="gimg gl" alt="" src="'+CZ.giftArt.lid[i]+'"><span class="gshadow"></span>' : '<span class="glid"></span><span class="gbody"></span>');
    if(G.day<0) h += '<span class="glock">'+ICO.lock+'</span>';
    if(op) h += '<span class="gprize">'+giftPrizeIcon(G.got[i])+'<small>'+esc(giftPrizeName(G.got[i]))+'</small></span>';
    h += '</button>';
  }
  h += '</div>';
  if(g && g.phase==='done' && g.prize && !$('gfx')){
    var it = g.prize.item && FELT_SHOP.BY[g.prize.item];
    h += '<div class="greveal'+(g.phase==='done'?' still':'')+'"><div class="rays"></div>'+(CZ.giftArt?'<div class="gstage"><img class="gsb" alt="" src="'+CZ.giftArt.body[g.i]+'"><img class="gsl" alt="" src="'+CZ.giftArt.lid[g.i]+'"><span class="gbeam"></span></div>':'')+'<div class="gcard">'+giftPrizeIcon(g.prize)+'<b>'+esc(giftPrizeName(g.prize))+'</b><small>'+(g.prize.chips?'Added to your bank':'New '+(it?FELT_SHOP.SLOTS.filter(function(s){ return s.key===it.slot; })[0].name.toLowerCase().replace(/s$/,''):'item')+' for your character')+'</small>';
    if(g.phase==='done') h += '<div class="cbtns">'+(it?'<button class="btn gold" data-c="gwear">Wear it</button>':'')+'<button class="btn ghost" data-c="gdone">Nice!</button></div>';
    h += '</div></div>';
  }
  return h;
}
// render the nine presents once (3D pictures), then show them in the picker
function czGiftArt(){
  var C = window.FELT_CASINO; if(CZ.giftArt || !C || !C.giftArt) return;
  C.giftArt().then(function(a){ if(a && a.body && a.body.length===9){ CZ.giftArt = a; if(CP.modal==='gifts') cRenderModal(); } });
}
// how special a prize is: sets the color of the glow and beam in the reveal
function gDur(ms){ ms = Math.max(0, ms); var t = Math.floor(ms/1000), d = Math.floor(t/86400), h = Math.floor(t%86400/3600), m = Math.floor(t%3600/60), sec = t%60, p = function(n){ return (n<10?'0':'')+n; }; return (d?d+'d ':'')+p(h)+'h '+p(m)+'m '+p(sec)+'s'; }
setInterval(function(){ var el = $('gCount'); if(!el) return; var G = CP.me && CP.me.gifts; if(!G) return; var left = (G.start||0)-Date.now(); if(left<=0){ czMe(true); el.textContent = 'Now!'; return; } el.textContent = gDur(left); }, 1000);
var GIFT_RAR = { h_santa:'epic', e_antlers:'rare', b_frost:'epic', x_penguin:'legendary', x_xscarf:'rare', h_elf:'rare' };
function giftRarity(p){ if(!p) return 'rare'; if(p.chips) return p.chips>=10000?'legendary':p.chips>=5000?'epic':'rare'; return GIFT_RAR[p.item]||'rare'; }
var GIFT_RNAME = { rare:'Rare', epic:'Epic', legendary:'Legendary' };
// Opening a present is a little show: it drops in, shakes harder and harder while the glow takes the prize's color,
// then bursts open with a flash and a beam, and the prize rises out. Click to skip ahead.
function giftOpen(i){
  if(CZ.gift) return;
  CZ.gift = {i:i, phase:'shake'}; CP.err=''; cRenderModal();
  var old = $('gfx'); if(old) old.remove();
  var fx = document.createElement('div'); fx.id = 'gfx'; fx.className = 'gfx s-drop';
  var w = GIFT_WRAP[i], art = CZ.giftArt;
  var box = art ? '<img class="gfb" alt="" src="'+art.body[i]+'"><img class="gfl" alt="" src="'+art.lid[i]+'">' : '<span class="gfb css" style="--w:'+w[0]+';--r:'+w[1]+'"></span><span class="gfl css" style="--w:'+w[0]+';--r:'+w[1]+'"></span>';
  var sparks = ''; for(var k=0;k<28;k++){ var an = (k/28)*360 + Math.random()*10, d = 140+Math.random()*220; sparks += '<i style="--a:'+an.toFixed(0)+'deg;--d:'+d.toFixed(0)+'px;--t:'+(0.5+Math.random()*0.5).toFixed(2)+'s"></i>'; }
  fx.innerHTML = '<div class="gfx-bg"></div><div class="gfx-rays"></div><div class="gfx-glow"></div><div class="gfx-beam"></div><div class="gfx-box">'+box+'<span class="gfx-sh"></span></div><div class="gfx-sparks">'+sparks+'</div><div class="gfx-flash"></div><div class="gfx-card"></div><div class="gfx-skip">Click to skip</div>';
  document.body.appendChild(fx);
  var res = null, t0 = Date.now(), stage = 0, timers = [];
  function at(ms, f){ timers.push(setTimeout(f, ms)); }
  function card(){
    var p = res.prize, it = p.item && FELT_SHOP.BY[p.item], r = giftRarity(p);
    var sub = p.chips ? 'Added to your bank' : 'New '+(it?FELT_SHOP.SLOTS.filter(function(s){ return s.key===it.slot; })[0].name.toLowerCase().replace(/s$/,''):'item')+' for your character';
    var c = fx.querySelector('.gfx-card');
    c.innerHTML = '<div class="gfx-rar">'+GIFT_RNAME[r]+'</div><div class="gfx-icon">'+giftPrizeIcon(p)+'</div><b class="gfx-name">'+(p.chips?'<span id="gfxN">0</span> chips':esc(giftPrizeName(p)))+'</b><small>'+sub+'</small><div class="cbtns gfx-btns">'+(it?'<button class="btn gold" data-gfx="wear">Wear it</button>':'')+'<button class="btn '+(it?'ghost':'gold')+'" data-gfx="done">Nice!</button></div>';
    if(p.chips){ var n = $('gfxN'), st = performance.now(); (function tick(){ var k = Math.min(1,(performance.now()-st)/900); if(n) n.textContent = fmt(Math.round(p.chips*(1-Math.pow(1-k,3)))); if(k<1) requestAnimationFrame(tick); })(); }
  }
  function go(s){
    if(s<=stage) return; stage = s;
    if(s===2 && res){ fx.classList.add('r-'+giftRarity(res.prize)); }
    if(s===3){ fx.classList.add('s-burst'); sound('win'); try{ confetti(); }catch(x){} }
    if(s===4){ fx.classList.add('s-reveal'); card(); }
    if(s===5){ fx.classList.add('s-done'); cGotMe(res); CZ.gift = {i:i, phase:'done', prize:res.prize}; cRenderModal(); czMe(true); if(CZ.sheet==='tree') czSheet(); }
  }
  function run(){
    var d = Math.max(0, 900-(Date.now()-t0));
    at(d, function(){ fx.classList.add('s-shake'); sound('flip'); });
    at(d+700, function(){ go(2); sound('flip'); });
    at(d+1400, function(){ fx.classList.add('s-hard'); sound('flip'); });
    at(d+2300, function(){ go(3); });
    at(d+2750, function(){ go(4); });
    at(d+3900, function(){ go(5); });
  }
  fx.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-gfx]');
    if(b){ var what = b.getAttribute('data-gfx'); timers.forEach(clearTimeout); fx.classList.add('s-out'); setTimeout(function(){ fx.remove(); }, 300); if(what==='wear') giftWear(); else { CZ.gift=null; cRenderModal(); } return; }
    if(!res) return; timers.forEach(clearTimeout); timers = []; go(2); go(3); at(250, function(){ go(4); }); at(900, function(){ go(5); });
  });
  cCall('comp.gift', {i:i}).then(function(r){ res = r; run(); })
    .catch(function(e){ fx.remove(); CZ.gift = null; CP.err = (e&&e.message)||'Couldn’t open that.'; cRenderModal(); });
}
// clicking a present under the tree
function czTreeGift(i){
  var G = (CP.me && CP.me.gifts) || {opened:[], got:{}, day:-1};
  if(G.opened.indexOf(i)>=0){ toast('You got '+giftPrizeName(G.got[i])+' from this one.'); return; }
  if(G.day<0){ toast('Presents unlock Monday. '+gDur((G.start||0)-Date.now())+' to go!'); return; }
  if(!G.canOpen){ toast('You opened today’s gift. Next one in '+cDur(G.next)+'.'); return; }
  giftOpen(i);
}
function giftWear(){
  var g = CZ.gift; if(!g || !g.prize || !g.prize.item) return;
  var it = FELT_SHOP.BY[g.prize.item], look = Object.assign({}, CP.me.look); look[it.slot] = it.id;
  cCall('comp.equip', {look:look}).then(function(r){ cGotMe(r); CZ.gift=null; CP.modal=null; cRenderModal(); czMe(true); toast('Looking festive!'); }).catch(function(e){ toast((e&&e.message)||'Couldn’t wear that.'); });
}
// read-only hooks for the automated tests
window.CP_bank = function(){ return cBank(); };
window.__czState = function(){ return CP.me ? {bank:CP.me.player.bank, look:CP.me.look, owned:CP.me.owned||[], sheet:CZ.sheet} : {sheet:CZ.sheet}; };

/* ---------- friends ---------- */
function czFriendsLoad(){ cCall('comp.friends').then(function(r){ CZ.friends = r; if(CZ.sheet==='friends') czSheet(); }).catch(function(){}); czOnlineLoad(); }
// who's online right now (everyone, not just friends): in the Friends sheet and when you hover the "N online" pill
CZ.onl = null; CZ.onlAt = 0;
function czOnlineLoad(){ if(!CP.me) return Promise.resolve(null); CZ.onlAt = Date.now();
  return cCall('comp.online').then(function(r){ CZ.onl = r; if(CZ.sheet==='friends') czSheet(); czOnPopPaint(); return r; }).catch(function(){ return null; }); }
function czWhere(p){ if(p.at) return p.at.solo ? 'Playing solo' : 'At a '+(CZ_NAMES[p.at.game]||p.at.game)+' table'; return p.lobby ? 'In the casino' : 'Online'; }
function czOnlineHTML(){
  var O = CZ.onl; if(!O) return '';
  var h = '<div class="ltitle">Online now · '+fmt(O.total||0)+'</div>';
  if(!O.players.length) return h + '<p class="hint">Nobody else is on right now. Send an invite link and play together.</p>';
  h += '<div class="czfl">';
  O.players.forEach(function(p){
    h += '<div class="czfr on">'+mono(p.name, p.id)+'<div class="czfi"><b>'+esc(p.name)+(p.friend?' <small class="cgold">friend</small>':'')+'</b><small>'+esc(czWhere(p))+'</small></div>';
    if(!p.friend) h += p.wants ? '<button class="btn gold sm" data-cz="facc" data-id="'+esc(p.id)+'">Accept</button>' : p.asked ? '<small class="hint">Asked</small>' : '<button class="btn ghost sm" data-cz="fonadd" data-n="'+esc(p.name)+'">Add</button>';
    h += '</div>';
  });
  return h + '</div>';
}
function czOnPopPaint(){ var el = $('czOnPop'); if(!el || !CZ.onPop) return;
  var O = CZ.onl, h = '<b>'+fmt(CZ.online||0)+' online</b>';
  if(!CP.me) h += '<small>Sign in to see who’s on</small>';
  else if(!O) h += '<small>Loading…</small>';
  else if(!O.players.length) h += '<small>Just you right now</small>';
  else { h += O.players.slice(0, 12).map(function(p){ return '<span><i class="livedot"></i>'+esc(p.name)+'<em>'+esc(czWhere(p))+'</em></span>'; }).join(''); if(O.players.length>12) h += '<small>+'+(O.players.length-12)+' more · click to see everyone</small>'; else h += '<small>Click to see everyone</small>'; }
  el.innerHTML = h; }
document.addEventListener('mouseover', function(e){ var t = e.target.closest && e.target.closest('.czlive'); if(!t || CZ.onPop) return;
  CZ.onPop = true; var el = $('czOnPop'); if(!el){ el = document.createElement('div'); el.id = 'czOnPop'; el.className = 'czonpop'; document.body.appendChild(el); }
  var r = t.getBoundingClientRect(); el.style.left = Math.round(r.left)+'px'; el.style.top = Math.round(r.bottom+8)+'px'; el.style.display = '';
  czOnPopPaint(); if(Date.now()-CZ.onlAt > 5000) czOnlineLoad(); });
document.addEventListener('mouseout', function(e){ var t = e.target.closest && e.target.closest('.czlive'); if(!t || (e.relatedTarget && t.contains(e.relatedTarget))) return; CZ.onPop = false; var el = $('czOnPop'); if(el) el.style.display = 'none'; });
function czFriendAct(m){
  CP.busy=true; CP.err=''; czSheet();
  cCall('comp.friend', m).then(function(r){ CP.busy=false; CZ.friends = r; if(r.note) toast(r.note); if(m.act==='add'){ var fi=$('czFriend'); if(fi) fi.value=''; } czSheet(); cCall('comp.me').then(cGotMe).catch(function(){}); })
    .catch(function(e){ CP.busy=false; CP.err=(e&&e.message)||'Couldn’t do that.'; czSheet(); });
}
function czFriendsHTML(err){
  var F = CZ.friends, h = '<div class="czkick"><span class="livedot"></span> '+fmt(CZ.online||0)+' online now</div><h3>Friends</h3>'+err;
  h += '<form class="czfadd" onsubmit="return false"><input id="czFriend" maxlength="16" placeholder="Add a friend by player name" autocomplete="off" autocapitalize="off"><button class="btn gold" data-cz="fadd"'+(CP.busy?' disabled':'')+'>Add</button></form>';
  if(!F) return h + '<div class="loading" style="padding:18px"><div class="spin"></div></div>';
  if(F.requests.length){
    h += '<div class="ltitle">Requests</div><div class="czfl">';
    F.requests.forEach(function(r){ h += '<div class="czfr">'+mono(r.name, r.id)+'<div class="czfi"><b>'+esc(r.name)+'</b><small>wants to be friends</small></div><button class="btn gold sm" data-cz="facc" data-id="'+esc(r.id)+'">Accept</button><button class="btn ghost sm" data-cz="fdec" data-id="'+esc(r.id)+'" aria-label="Decline">✕</button></div>'; });
    h += '</div>';
  }
  h += '<div class="ltitle">Your friends'+(F.friends.length?' · '+F.friends.filter(function(f){ return f.online; }).length+' online':'')+'</div>';
  if(!F.friends.length) h += '<p class="hint">No friends yet. Add someone by their player name, or send an invite link: you both get bonus chips when they play.</p>';
  else {
    h += '<div class="czfl">';
    F.friends.forEach(function(f){
      var tn = f.at && !f.at.solo && window.FELT_CASINO && FELT_CASINO.tableNum ? FELT_CASINO.tableNum(f.at.code) : null;
      var st = f.at ? (f.at.solo ? 'Playing solo' : (tn ? 'Table '+tn+' · ' : 'Playing ')+(CZ_NAMES[f.at.game]||f.at.game)+' · '+cStakes(f.at.game, f.at.stakes).label) : f.online ? 'In the casino' : 'Offline';
      h += '<div class="czfr'+(f.online?' on':'')+'">'+mono(f.name, f.id)+'<div class="czfi"><b>'+esc(f.name)+'</b><small>'+esc(st)+'</small></div>';
      if(f.at && !f.at.solo) h += '<button class="btn gold sm" data-cz="fjoin" data-id="'+esc(f.id)+'">Join</button>';
      h += '<button class="czfx" data-cz="frem" data-id="'+esc(f.id)+'" title="Remove friend" aria-label="Remove '+esc(f.name)+'">✕</button></div>';
    });
    h += '</div>';
  }
  h += czOnlineHTML();
  h += '<div class="cbtns"><button class="btn ghost" data-cz="finvite">'+ICO.gift+'Invite a friend</button></div>';
  return h;
}
// community notice from the server: a slim strip under the top bar, dismissible per notice
var CZN = null;
function czNoticePaint(){ var el = $('czNotice'); if(!el) return; if(!CZN && CP.me && !czNoticePaint.ask){ czNoticePaint.ask = 1; cCall('felt.getnotice').then(function(n){ if(n && n.id){ CZN = n; czNoticePaint(); } }).catch(function(){}); } var seen = localStorage.getItem('felt.notice')===(CZN&&CZN.id);
  var show = CZN && CP.me && czIsOn() && !seen;
  if(CZN && CZN.big && navigator.webdriver && !/[?&]notice=1/.test(location.search)) return;   // automated tests skip the big card
  if(CZN && CZN.big){ el.style.display='none'; var bg = $('czBig');
    var can = show && !CP.modal && !document.querySelector('.grand') && !CZ.sheet;
    if(!can){ if(bg && (!show)) bg.remove(); if(show && !bg) setTimeout(czNoticePaint, 1500); return; }
    if(bg) return; bg = document.createElement('div'); bg.id='czBig'; bg.className='czbig';
    var R = (CP.me && CP.me.refer) || {bonus:2500, welcome:1500};
    var h = '<div class="czbigcard">'+(CZN.img?'<div class="czbigimg" style="background-image:url('+esc(CZN.img)+')"><span>'+esc(CZN.kick||'Update')+'</span></div>':'')+'<div class="czbigbody"><h2>'+esc(CZN.title||'News')+'</h2><p>'+esc(CZN.text||'')+'</p>';
    if(CZN.fixed||CZN.next){ h += '<div class="czbigcols">';
      if(CZN.fixed) h += '<div><b>Fixed and live</b><ul>'+CZN.fixed.map(function(x){ return '<li class="ok">'+esc(x)+'</li>'; }).join('')+'</ul></div>';
      if(CZN.next) h += '<div><b>Landing next</b><ul>'+CZN.next.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></div>';
      h += '</div>'; }
    h += '<div class="czbigshare"><div><b>Share FELT, get chips</b><small>Every friend who joins with your link: you get +'+fmt(R.bonus)+', they get +'+fmt(R.welcome)+'.</small></div><button class="btn gold" data-c="copyinv">'+(navigator.share?'Share my link':'Copy my invite link')+'</button></div>';
    h += '<div class="cbtns"><button class="btn ghost" data-cz="noticex">Let’s play</button></div></div></div>';
    bg.innerHTML = h; document.body.appendChild(bg); return; }
  el.style.display = show ? '' : 'none'; if(show) el.innerHTML = '<i class="livedot"></i><span>'+esc(CZN.text)+'</span><button data-cz="noticex" aria-label="Dismiss">Got it</button>'; }
if(window.FELT_NET) window.FELT_NET.on('felt.notice', function(n){ CZN = n; czNoticePaint(); });
document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[data-cz="noticex"]'); if(t && CZN){ try{ localStorage.setItem('felt.notice', CZN.id); }catch(_){} var bg=$('czBig'); if(bg) bg.remove(); czNoticePaint(); } });
// someone else hit something big: tell the room
if(window.FELT_NET) window.FELT_NET.on('felt.jackpot', function(j){ if(!j || !j.name) return; if(CP.me && CP.me.player && CP.me.player.name===j.name) return; toast(j.name+' just hit '+j.what+' for '+fmt(j.win)+' chips!'); });
if(window.FELT_NET) window.FELT_NET.on('comp.friends', function(d){ if(d && d.note) toast(d.note); cCall('comp.me').then(cGotMe).catch(function(){}); if(CZ.sheet==='friends') czFriendsLoad(); });
setInterval(function(){ if(czIsOn() && CZ.sheet==='friends') czFriendsLoad(); }, 10000);

/* ---------- FELT Pass ---------- */
function czPrizeLabel(p){ if(!p) return ''; if(p.chips) return fmt(p.chips)+' chips'; if(p.spin) return p.spin+' free spin'+(p.spin>1?'s':''); if(p.box) return p.box+' lucky box'+(p.box>1?'es':''); var it = FELT_SHOP.BY[p.item]; return it ? it.name+(p.also&&FELT_SHOP.BY[p.also]?' + '+FELT_SHOP.BY[p.also].name:'') : ''; }
function czPrizeIcon(p){ if(!p) return ''; if(p.chips) return '<i class="gp-chip">'+ICO.chip+'</i>'; if(p.spin) return '<i class="ps-ic spin"></i>'; if(p.box) return '<i class="ps-ic box"></i>'; var it = FELT_SHOP.BY[p.item]; return it ? czSwatch(it) : ''; }
function czPassHTML(err){
  var PS = CP.me.pass || {xp:0, level:0, claimed:[], spins:0, boxes:0, per:400}, T = FELT_SHOP.PASS.tiers, lv = PS.level, into = PS.xp % PS.per;
  var h = '<div class="czkick">Season 1 · Grand Update</div><h3>FELT Pass</h3>'+err;
  h += '<div class="pshead"><b>'+(lv>=T.length?'Max level':'Level '+(lv+1))+'</b><span>'+fmt(PS.xp)+' XP</span></div>';
  h += '<div class="psxp"><i style="width:'+(lv>=T.length?100:Math.round(into/PS.per*100))+'%"></i></div>';
  h += '<p class="hint">'+(lv>=T.length?'You finished the pass. Every '+fmt(PS.bonusXp||1000)+' XP now drops a bonus lucky box'+(PS.bonusIn?' (next in '+fmt(PS.bonusIn)+' XP)':'')+'.':fmt(PS.per-into)+' XP to the next reward.')+' Play hands, spin, roll, throw darts and log in daily to earn XP.</p>';
  if(PS.xp2) h += '<div class="psx2">2× XP weekend: everything you do earns double XP until Sunday midnight Central time.</div>';
  if(PS.boxes || PS.spins){ h += '<div class="psinv">';
    if(PS.boxes) h += '<button class="btn gold" data-cz="pbox"'+(CP.busy?' disabled':'')+'>Open a lucky box ('+PS.boxes+')</button>';
    if(PS.boxes && PS.pity) h += '<small class="dim pspity">'+(PS.pity===1 ? 'Your next box is a guaranteed new item.' : 'A new item is guaranteed within '+PS.pity+' boxes.')+'</small>';
    if(PS.spins) h += '<button class="btn ghost" data-cz="pwheel">Free wheel spins ('+PS.spins+')</button>';
    h += '</div>'; }
  h += '<div class="pstrack">';
  for(var k=0;k<T.length;k++){
    var got = PS.claimed.indexOf(k)>=0, can = k<lv && !got, lock = k>=lv;
    h += '<div class="pst'+(got?' got':'')+(can?' can':'')+(lock?' lock':'')+(k===lv?' next':'')+'"><span class="pstn">'+(k+1)+'</span><span class="pstp">'+czPrizeIcon(T[k])+'</span><small>'+esc(czPrizeLabel(T[k]))+'</small>'+(can?'<button class="btn gold sm" data-cz="pclaim" data-k="'+k+'"'+(CP.busy?' disabled':'')+'>Claim</button>':got?'<em>Claimed</em>':'')+'</div>';
  }
  h += '</div>';
  return h;
}
function czPassAct(m){
  if(CP.busy) return; CP.busy = true; CP.err=''; czSheet();
  cCall('comp.pass', m).then(function(r){ CP.busy=false; cGotMe(r); czReveal(r.prize, m.act==='box' ? 'Lucky box' : 'Tier '+(m.tier+1)+' reward'); czSheet(); czTop(); })
    .catch(function(e){ CP.busy=false; CP.err=(e&&e.message)||'Couldn’t do that.'; czSheet(); });
}
// the same burst-and-reveal show as the holiday gifts, for pass rewards and lucky boxes
function czReveal(p, title){
  if(!p) return;
  var r = p.chips ? (p.chips>=5000?'legendary':p.chips>=2000?'epic':'rare') : p.item ? 'epic' : 'rare';
  var fx = document.createElement('div'); fx.id = 'gfx'; fx.className = 'gfx s-drop r-'+r;
  var sparks = ''; for(var k=0;k<28;k++){ var an = (k/28)*360 + Math.random()*10, d = 140+Math.random()*220; sparks += '<i style="--a:'+an.toFixed(0)+'deg;--d:'+d.toFixed(0)+'px;--t:'+(0.5+Math.random()*0.5).toFixed(2)+'s"></i>'; }
  fx.innerHTML = '<div class="gfx-bg"></div><div class="gfx-rays"></div><div class="gfx-glow"></div><div class="gfx-beam"></div><div class="gfx-box"><span class="gfb css" style="--w:#1a1330;--r:#e9c98a"></span><span class="gfl css" style="--w:#1a1330;--r:#e9c98a"></span><span class="gfx-sh"></span></div><div class="gfx-sparks">'+sparks+'</div><div class="gfx-flash"></div><div class="gfx-card"></div>';
  document.body.appendChild(fx);
  var timers = [], at = function(ms,f){ timers.push(setTimeout(f, ms)); };
  var it = p.item && FELT_SHOP.BY[p.item];
  function show(){ fx.classList.add('s-reveal'); fx.querySelector('.gfx-card').innerHTML = '<div class="gfx-rar">'+esc(title)+'</div><div class="gfx-icon">'+czPrizeIcon(p)+'</div><b class="gfx-name">'+esc(czPrizeLabel(p))+'</b><small>'+(p.chips?'Added to your bank':p.spin?'Use it at the Grand Wheel':it?'Wear it from the Shop':'')+'</small><div class="cbtns gfx-btns"><button class="btn gold" data-gfx="ok">Nice!</button></div>'; }
  at(300, function(){ fx.classList.add('s-shake'); sound('flip'); }); at(1000, function(){ fx.classList.add('s-hard'); });
  at(1700, function(){ fx.classList.add('s-burst'); sound('win'); try{ confetti(); }catch(x){} }); at(2100, show); at(3000, function(){ fx.classList.add('s-done'); });
  fx.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-gfx]'); if(b){ timers.forEach(clearTimeout); fx.classList.add('s-out'); setTimeout(function(){ fx.remove(); }, 300); return; } timers.forEach(clearTimeout); fx.classList.add('s-burst'); show(); fx.classList.add('s-done'); });
}
if(window.FELT_NET) window.FELT_NET.on('comp.xp', function(d){
  if(!CP.me || !d) return; var PS = CP.me.pass = CP.me.pass || {claimed:[], spins:0, boxes:0, per:400}; PS.xp = d.xp; PS.level = d.level; czTop();
  if(d.up) { toast('FELT Pass level '+(d.level+1)+'! A reward is waiting.'); sound('win'); }
  else if(!d.quiet) toast('+'+d.gain+' XP'+(d.mult>1?' (2× weekend)':''));
  if(d.bonusBox){ PS.boxes = (PS.boxes||0) + d.bonusBox; toast('Bonus lucky box for '+fmt(1000)+' more XP past the last tier!'); sound('win'); }
  if(CZ.sheet==='pass') czSheet();
});

/* ---------- darts: a free skill game (no chips). Your aim drifts; click when it's on target. Three darts a round. ---------- */
var DARTS = { darts:[], score:0, t0:0, raf:0, busy:false, last:null, mode:'darts' };
var DART_ORD = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
function czDarts(mode){ if(!CP.me){ CZ.sheet='auth'; czRender(); return; } DARTS.mode = mode||DARTS.mode||'darts'; DARTS.darts=[]; DARTS.score=0; DARTS.last=null; CP.err=''; CZ.sheet='darts'; czRender(); setTimeout(czDartsInit, 30); }
function czDartsHTML(err){
  var md = DARTS.mode, P = (CP.me.pass||{}), best = (md==='axe' ? P.bestAxe : md==='archery' ? P.bestArch : P.best) || 0;
  var T = { darts:['Darts','Your aim drifts around the board. Click when it’s where you want it. Three darts; bullseye is 50, the thin outer ring doubles, the inner ring triples.','Throw again'],
    axe:['Axe throwing','Your swing rises and falls. Click at the top of the board’s bullseye line. Three axes; the blue bull is 10, then 6, 4, 2 and 1.','Throw again'],
    archery:['Archery','Hold steady: the sight sways and the wind pushes your arrow (watch the flag). Three arrows; gold is 10 and 9, red 8 and 7, blue 6 and 5.','Shoot again'] }[md];
  var h = '<div class="czkick">Free game · earns Pass XP</div><h3>'+T[0]+'</h3>'+err;
  h += '<p class="hint">'+T[1]+'</p>';
  h += '<canvas id="dCan" width="560" height="560" class="dcan"></canvas>';
  h += '<div class="dscore"><span>'+(md==='axe'?'Axes':md==='archery'?'Arrows':'Darts')+' <b id="dLeft">'+(3-DARTS.darts.length)+'</b></span><span>Score <b id="dScore">'+DARTS.score+'</b></span><span>Best <b>'+best+'</b></span></div>';
  if(DARTS.last) h += '<p class="hint" style="text-align:center"><b>'+DARTS.last.score+'</b> this round'+(DARTS.last.newBest?' · <b>new best!</b>':'')+' · +'+DARTS.last.xp+' XP</p>';
  h += '<div class="cbtns">'+(DARTS.darts.length>=3?'<button class="btn gold" data-cz="darts" data-m="'+md+'">'+T[2]+'</button>':'')+'<button class="btn ghost" data-cz="back">Back to the floor</button></div>';
  return h;
}
function ringScore(x, y){ var md = DARTS.mode, r = Math.hypot(x, y); if(r > 1) return 0;
  if(md==='archery') return 10 - Math.min(9, Math.floor(r * 10));
  return r < 0.2 ? 10 : r < 0.4 ? 6 : r < 0.6 ? 4 : r < 0.8 ? 2 : 1; }
function dartScore(x, y){ if(DARTS.mode!=='darts') return ringScore(x, y); // x, y in board units (-1..1 is the double ring's outer edge)
  var r = Math.hypot(x, y); if(r < 0.045) return 50; if(r < 0.1) return 25; if(r > 0.98) return 0;
  var a = (Math.atan2(y, x) + Math.PI/2 + Math.PI*2 + Math.PI/20) % (Math.PI*2), n = DART_ORD[Math.floor(a / (Math.PI*2) * 20)];
  return r > 0.92 ? n*2 : (r > 0.6 && r < 0.66) ? n*3 : n;
}
function czDartsInit(){
  var c = $('dCan'); if(!c) return; if(DARTS.darts.length===0) DARTS.wind = Math.round((Math.random()*2-1)*10)/10; var g = c.getContext('2d'), W = c.width, R = W*0.4, cx = W/2, cy = W/2;
  DARTS.t0 = performance.now(); cancelAnimationFrame(DARTS.raf);
  function board(){
    g.fillStyle = '#0d0f14'; g.fillRect(0,0,W,W);
    if(DARTS.mode!=='darts' && window.FELT_TARGET){ window.FELT_TARGET(g, cx, cy, R*1.1, DARTS.mode); if(DARTS.mode==='archery'){ var wd = DARTS.wind||0; g.save(); g.translate(W-70, 70); g.fillStyle='#cfc8b8'; g.fillRect(-2,-30,4,60); g.fillStyle='#d8342c'; g.beginPath(); g.moveTo(0,-30); g.lineTo(wd*36,-22); g.lineTo(0,-14); g.fill(); g.font='700 16px Inter'; g.textAlign='center'; g.fillText('wind', 0, 48); g.restore(); } return; }
    g.beginPath(); g.arc(cx, cy, R*1.12, 0, Math.PI*2); g.fillStyle = '#16120e'; g.fill();
    var ring = function(r0, r1, cA, cB){ for(var k=0;k<20;k++){ var a0 = (k-0.5)/20*Math.PI*2-Math.PI/2, a1 = (k+0.5)/20*Math.PI*2-Math.PI/2; g.beginPath(); g.arc(cx,cy,R*r1,a0,a1); g.arc(cx,cy,R*r0,a1,a0,true); g.closePath(); g.fillStyle = k%2?cA:cB; g.fill(); } };
    ring(0.1,0.6,'#efe2c2','#1a1a1a'); ring(0.6,0.66,'#1f8a46','#c8202f'); ring(0.66,0.92,'#efe2c2','#1a1a1a'); ring(0.92,0.98,'#1f8a46','#c8202f');
    g.beginPath(); g.arc(cx,cy,R*0.1,0,Math.PI*2); g.fillStyle='#1f8a46'; g.fill(); g.beginPath(); g.arc(cx,cy,R*0.045,0,Math.PI*2); g.fillStyle='#c8202f'; g.fill();
    g.fillStyle='#f4efe6'; g.font='700 20px Inter, Arial'; g.textAlign='center'; g.textBaseline='middle';
    DART_ORD.forEach(function(n,k){ var a = k/20*Math.PI*2-Math.PI/2; g.fillText(n, cx+Math.cos(a)*R*1.06, cy+Math.sin(a)*R*1.06); });
  }
  function aim(t){ var k = (t - DARTS.t0)/1000, s = 0.55 + DARTS.darts.length*0.06;
    if(DARTS.mode==='axe') return { x: Math.sin(k*0.9)*0.12, y: Math.sin(k*2.2)*0.95 };
    if(DARTS.mode==='archery') return { x: Math.sin(k*1.1)*0.42 + Math.sin(k*2.9)*0.12, y: Math.cos(k*0.9+0.4)*0.36 + Math.sin(k*2.3)*0.1 };
    return { x: Math.sin(k*1.7)*s*0.7 + Math.sin(k*3.1+1)*s*0.3, y: Math.cos(k*1.3+0.5)*s*0.6 + Math.sin(k*2.6)*s*0.35 }; }
  function draw(t){
    if(!$('dCan')) return; board();
    DARTS.darts.forEach(function(d){ var px = cx+d.x*R, py = cy+d.y*R; g.fillStyle='#e9c98a'; g.beginPath(); g.arc(px,py,6,0,Math.PI*2); g.fill(); g.strokeStyle='#111'; g.lineWidth=2; g.stroke(); g.fillStyle='#fff'; g.font='800 18px Inter'; g.fillText(d.s, px, py-16); });
    if(DARTS.darts.length<3){ var a = aim(t), px = cx+a.x*R, py = cy+a.y*R; g.strokeStyle='#7fe0d6'; g.lineWidth=3; g.beginPath(); g.arc(px,py,14,0,Math.PI*2); g.moveTo(px-22,py); g.lineTo(px+22,py); g.moveTo(px,py-22); g.lineTo(px,py+22); g.stroke(); DARTS.raf = requestAnimationFrame(draw); }
  }
  DARTS.raf = requestAnimationFrame(draw);
  c.onclick = function(){
    if(DARTS.darts.length>=3 || DARTS.busy) return;
    var a = aim(performance.now()), jx = (Math.random()-0.5)*0.05, jy = (Math.random()-0.5)*0.05, x = a.x+jx + (DARTS.mode==='archery' ? (DARTS.wind||0)*0.18 : 0), y = a.y+jy, sc = dartScore(DARTS.mode==='darts'?x:x/1.1, DARTS.mode==='darts'?y:y/1.1);
    DARTS.darts.push({x:x, y:y, s:sc}); DARTS.score += sc; sound('chip');
    var l = $('dLeft'), sEl = $('dScore'); if(l) l.textContent = 3-DARTS.darts.length; if(sEl) sEl.textContent = DARTS.score;
    if(DARTS.darts.length===3){ DARTS.busy = true;
      cCall('comp.darts', {score:DARTS.score, game:DARTS.mode}).then(function(r){ DARTS.busy=false; DARTS.last = {score:r.score, newBest:r.newBest, xp:r.xp || (Math.min(30, Math.round(r.score/6))+5)}; cGotMe(r); if(r.newBest) { sound('win'); confetti(); } czSheet(); setTimeout(czDartsInit, 30); })
        .catch(function(e){ DARTS.busy=false; CP.err=(e&&e.message)||'Couldn’t score that.'; czSheet(); setTimeout(czDartsInit, 30); });
    }
  };
}

/* players' lounge screen: refresh the top-players board while the new floor is showing */
function czLeadScreen(list){ var C = window.FELT_CASINO; if(C && C.v5 && C.setLeaders) C.setLeaders(list); }
function czLeadTick(){ var C = window.FELT_CASINO; if(!C || !C.v5 || typeof cCall!=='function' || document.hidden) return; cCall('comp.leaders').then(function(r){ czLeadScreen(r.leaders||[]); }).catch(function(){}); }
setInterval(czLeadTick, 60000); setTimeout(czLeadTick, 4000); setTimeout(czLeadTick, 12000);

/* ---------- Casino War (idea #85): one card each, high card wins; a tie means war or surrender ---------- */
var WR = { bet:10, res:null, busy:false, tie:false };
var WR_BETS = [10,25,50,100,250,500,1000];
function wrCard(r, salt){ if(!r) return card(null, {size:'lg'}); var su = 'shdc'[(r*7 + (salt||0)) % 4]; return card({r:r, s:su}, {size:'lg'}); }
function warHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, R = WR.res;
  var h = '<h3>Casino War</h3><p class="hint">Your card against the dealer’s. Higher card wins even money; aces are high.</p>'+err;
  h += '<div class="warrow"><div><small>You</small>'+wrCard(R && R.you, 1)+(R && R.you2 ? wrCard(R.you2, 3) : '')+'</div><div><small>Dealer</small>'+wrCard(R && R.dealer, 2)+(R && R.dealer2 ? wrCard(R.dealer2, 4) : '')+'</div></div>';
  if(R) h += '<div class="warmsg">'+esc(R.msg)+'</div>';
  if(WR.tie){
    h += '<div class="cbtns"><button class="btn gold" data-c="warwar"'+(WR.busy||bank<WR.res.bet?' disabled':'')+'>Go to war · '+fmt(WR.res.bet)+' more</button><button class="btn ghost" data-c="warsur"'+(WR.busy?' disabled':'')+'>Surrender · get '+fmt(Math.floor(WR.res.bet/2))+' back</button></div>';
  } else {
    h += '<div class="sbets">'+WR_BETS.map(function(b){ return '<button class="sbet'+(WR.bet===b?' on':'')+'" data-warbet="'+b+'"'+(b>bank||WR.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="wardeal"'+(WR.busy||WR.bet>bank?' disabled':'')+'>Deal · '+fmt(WR.bet)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. On a tie you can go to war: add the same bet, three cards are burned and you each get one more. Win or tie the war and your first bet pays even money; lose it and both bets go. Surrender gives back half.</p>';
  return h;
}
function warMsg(r){
  var RW = {14:'Ace',13:'King',12:'Queen',11:'Jack'}; function nm(x){ return RW[x] || String(x); }
  if(r.outcome==='win') return 'Your '+nm(r.you)+' beats the '+nm(r.dealer)+'. +'+fmt(r.bet);
  if(r.outcome==='lose') return 'The dealer’s '+nm(r.dealer)+' beats your '+nm(r.you)+'.';
  if(r.outcome==='tie') return 'Tie on '+nm(r.you)+'s! Go to war or surrender.';
  if(r.outcome==='warwin') return 'War won: '+nm(r.you2)+' against '+nm(r.dealer2)+'. +'+fmt(r.bet);
  if(r.outcome==='warlose') return 'War lost: '+nm(r.you2)+' against '+nm(r.dealer2)+'. −'+fmt(r.bet*2);
  if(r.outcome==='surrender') return 'You surrendered and got '+fmt(r.back)+' back.';
  return '';
}
function warGo(act){
  if(WR.busy) return; WR.busy = true; CP.err=''; cRenderModal();
  var prev = WR.res;
  cCall('comp.war', act==='deal' ? {act:'deal', bet:WR.bet} : {act:act}).then(function(r){
    WR.busy = false;
    if(act!=='deal' && prev){ r.you = prev.you; r.dealer = prev.dealer; }
    r.msg = warMsg(r); WR.res = r; WR.tie = r.outcome==='tie';
    if(CP.me) CP.me.player.bank = r.bank;
    if(r.outcome==='win' || r.outcome==='warwin') sound('win'); else sound('chip');
    cRenderModal();
  }).catch(function(e){ WR.busy=false; CP.err=(e&&e.message)||'Couldn’t deal.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-warbet]'); if(!t || WR.busy || WR.tie) return;
  WR.bet = +t.getAttribute('data-warbet'); cRenderModal();
});

/* ---------- Hi-Lo (idea #114): guess higher or lower, the multiplier grows with each right guess ---------- */
var HL = { bet:10, st:null, busy:false, msg:'' };
function hlX(x){ return (Math.round(x*100)/100).toFixed(2)+'×'; }
function hiloHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, S = HL.st, live = S && !S.done;
  var h = '<h3>Hi-Lo</h3><p class="hint">Higher or lower than this card? Each right guess grows what you hold. The same rank loses. Aces are high.</p>'+err;
  h += '<div class="warrow"><div><small>'+(live?'Now':'Card')+'</small>'+wrCard(S && S.card, S ? S.steps : 0)+'</div>'+(S && S.prev ? '<div><small>Before</small>'+wrCard(S.prev, (S.steps||0)+5)+'</div>' : '')+'</div>';
  if(live) h += '<div class="warmsg">Holding '+fmt(S.value)+' · '+hlX(S.x)+(S.steps?' · '+S.steps+' right':'')+'</div>';
  else if(HL.msg) h += '<div class="warmsg">'+esc(HL.msg)+'</div>';
  if(live){
    h += '<div class="cbtns"><button class="btn gold" data-c="hlhi"'+(HL.busy||!S.hiX?' disabled':'')+'>Higher'+(S.hiX?' · '+hlX(S.hiX):'')+'</button><button class="btn gold" data-c="hllo"'+(HL.busy||!S.loX?' disabled':'')+'>Lower'+(S.loX?' · '+hlX(S.loX):'')+'</button></div>';
    h += '<div class="cbtns"><button class="btn ghost" data-c="hlcash"'+(HL.busy||!S.steps?' disabled':'')+'>Cash out '+fmt(S.value)+'</button></div>';
  } else {
    h += '<div class="sbets">'+WR_BETS.map(function(b){ return '<button class="sbet'+(HL.bet===b?' on':'')+'" data-hlbet="'+b+'"'+(b>bank||HL.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="hlstart"'+(HL.busy||HL.bet>bank?' disabled':'')+'>Start · '+fmt(HL.bet)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. The multiplier shown on each button is what that guess pays if it’s right. Ten right guesses or 100× cashes out for you. Closing the game keeps your streak; leaving the casino cashes it out.</p>';
  return h;
}
function hiloGo(act){
  if(HL.busy) return; HL.busy = true; CP.err=''; cRenderModal();
  cCall('comp.hilo', act==='start' ? {act:'start', bet:HL.bet} : {act:act}).then(function(r){
    HL.busy = false; HL.st = r;
    if(r.bank!=null && CP.me) CP.me.player.bank = r.bank;
    if(act==='cash') { HL.msg = 'Cashed out '+fmt(r.cashed)+'.'; sound('win'); }
    else if(r.right===false){ HL.msg = (r.card===r.prev ? 'Same rank. ' : 'Wrong way. ')+'The streak is over.'; sound('lose'); }
    else if(r.cashed){ HL.msg = 'Streak complete! Paid '+fmt(r.cashed)+'.'; sound('win'); }
    else { HL.msg = ''; sound('chip'); }
    cRenderModal();
  }).catch(function(e){ HL.busy=false; CP.err=(e&&e.message)||'Couldn’t do that.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-hlbet]'); if(!t || HL.busy || (HL.st && !HL.st.done)) return;
  HL.bet = +t.getAttribute('data-hlbet'); cRenderModal();
});

/* ---------- Red Dog (idea #86): casino In-Between with a raise and spread-based payouts ---------- */
var RD = { bet:10, st:null, busy:false };
function rdName(x){ return ({14:'Ace',13:'King',12:'Queen',11:'Jack'})[x] || String(x); }
function rdMsg(r){
  if(!r) return '';
  if(!r.done) return 'Spread of '+r.spread+': pays '+(r.spread===1?'5':r.spread===2?'4':r.spread===3?'2':'1')+' to 1. Raise or stand?';
  if(r.outcome==='trips') return 'Three '+rdName(r.c1)+'s! Paid 11 to 1: +'+fmt(r.back-r.stake);
  if(r.outcome==='push') return r.c3 ? 'A pair, then a '+rdName(r.c3)+'. Push, your bet comes back.' : 'Cards next to each other. Push, your bet comes back.';
  if(r.outcome==='win') return 'The '+rdName(r.c3)+' lands in between! Paid '+r.pay+' to 1: +'+fmt(r.back-r.stake);
  return 'The '+rdName(r.c3)+' misses. −'+fmt(r.stake);
}
function rdHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, S = RD.st, live = S && !S.done;
  var h = '<h3>Red Dog</h3><p class="hint">Two cards are dealt. Bet that the third lands between them. The smaller the gap, the bigger the pay.</p>'+err;
  h += '<div class="warrow"><div><small>Low / High</small><div class="rdpair">'+wrCard(S && S.c1, 1)+wrCard(S && S.c2, 2)+'</div></div><div><small>Third card</small>'+wrCard(S && S.c3, 3)+'</div></div>';
  if(S) h += '<div class="warmsg">'+esc(rdMsg(S))+'</div>';
  if(live){
    h += '<div class="cbtns"><button class="btn gold" data-c="rdraise"'+(RD.busy||bank<S.bet?' disabled':'')+'>Raise · '+fmt(S.bet)+' more</button><button class="btn ghost" data-c="rdstand"'+(RD.busy?' disabled':'')+'>Stand</button></div>';
  } else {
    h += '<div class="sbets">'+WR_BETS.map(function(b){ return '<button class="sbet'+(RD.bet===b?' on':'')+'" data-rdbet="'+b+'"'+(b>bank||RD.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="rddeal"'+(RD.busy||RD.bet>bank?' disabled':'')+'>Deal · '+fmt(RD.bet)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. Gap of 1 pays 5 to 1, 2 pays 4 to 1, 3 pays 2 to 1, 4 or more pays even money. Cards next to each other push. A pair deals a third card: three of a kind pays 11 to 1. Raising doubles your bet; it’s worth it on a gap of 7 or more. Leaving mid-hand stands for you.</p>';
  return h;
}
function rdGo(act){
  if(RD.busy) return; RD.busy = true; CP.err=''; cRenderModal();
  cCall('comp.reddog', act==='deal' ? {act:'deal', bet:RD.bet} : {act:act}).then(function(r){
    RD.busy = false; RD.st = r;
    if(r.bank!=null && CP.me) CP.me.player.bank = r.bank;
    if(!r.done) sound('chip'); else if(r.outcome==='win' || r.outcome==='trips') sound('win'); else if(r.outcome==='lose') sound('lose'); else sound('chip');
    cRenderModal();
  }).catch(function(e){ RD.busy=false; CP.err=(e&&e.message)||'Couldn’t do that.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-rdbet]'); if(!t || RD.busy || (RD.st && !RD.st.done)) return;
  RD.bet = +t.getAttribute('data-rdbet'); cRenderModal();
});

/* ---------- Plinko (idea #115): drop a chip through the pegs; pick rows and risk ---------- */
var PL = { bet:10, rows:8, risk:'low', busy:false, last:null, step:-1, msg:'' };
function plX(m){ return (m>=10 ? Math.round(m) : m) + '×'; }
function plGeom(){ var n = PL.rows, W = 300, dx = W/(n+2), dy = Math.min(22, 230/(n+1)); return {n:n, W:W, dx:dx, dy:dy, cx:W/2, H:(n+1)*dy+34}; }
function plBallPos(){
  var g = plGeom(), L = PL.last; if(!L || PL.step<0) return {x:g.cx, y:-4};
  var i = Math.min(PL.step, L.path.length), s = 0; for(var k=0;k<i;k++) s += L.path[k];
  return {x: g.cx + (s - i/2)*g.dx, y: i*g.dy + (i>=L.path.length ? 14 : 0)};
}
function plBoardHTML(){
  var g = plGeom(), T = window.FELT_PLINKO ? FELT_PLINKO.TABLE[g.n][PL.risk] : [], h = '<div class="plboard" style="width:'+g.W+'px;height:'+g.H+'px">';
  for(var i=0;i<g.n;i++) for(var j=0;j<=i+1;j++) h += '<i class="plpeg" style="left:'+(g.cx + (j - (i+1)/2)*g.dx)+'px;top:'+((i+0.5)*g.dy)+'px"></i>';
  for(var k=0;k<=g.n;k++){ var m = T[k], hot = PL.last && PL.step>=PL.last.path.length && PL.last.slot===k;
    h += '<b class="plslot'+(m>=1?' up':'')+(hot?' hot':'')+'" style="left:'+(g.cx + (k - g.n/2)*g.dx)+'px;top:'+(g.n*g.dy+4)+'px;width:'+(g.dx-2)+'px">'+plX(m)+'</b>'; }
  var b = plBallPos(); h += '<i class="plball" id="plBall" style="left:'+b.x+'px;top:'+b.y+'px"></i></div>';
  return h;
}
function plinkoHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0;
  var h = '<h3>Plinko</h3><p class="hint">Drop a chip. It bounces left or right at every peg and pays the slot it lands in.</p>'+err;
  h += '<div class="plopts">'+[8,12,16].map(function(n){ return '<button class="sbet'+(PL.rows===n?' on':'')+'" data-plrows="'+n+'"'+(PL.busy?' disabled':'')+'>'+n+' rows</button>'; }).join('')+'</div>';
  h += '<div class="plopts">'+['low','medium','high'].map(function(r){ return '<button class="sbet'+(PL.risk===r?' on':'')+'" data-plrisk="'+r+'"'+(PL.busy?' disabled':'')+'>'+r.charAt(0).toUpperCase()+r.slice(1)+' risk</button>'; }).join('')+'</div>';
  h += plBoardHTML();
  h += '<div class="warmsg">'+esc(PL.msg || ' ')+'</div>';
  h += '<div class="sbets">'+WR_BETS.map(function(b){ return '<button class="sbet'+(PL.bet===b?' on':'')+'" data-plbet="'+b+'"'+(b>bank||PL.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
  h += '<div class="cbtns"><button class="btn gold" data-c="pldrop"'+(PL.busy||PL.bet>bank?' disabled':'')+'>Drop · '+fmt(PL.bet)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  h += '<p class="fine">Bank '+fmt(bank)+'. Every bounce is a coin flip, so the middle slots come up most. Higher risk makes the edges pay more and the middle pay less. About 97 chips of every 100 come back over time. The result is decided the moment you drop.</p>';
  return h;
}
function plDrop(){
  if(PL.busy) return; PL.busy = true; PL.msg=''; CP.err=''; cRenderModal();
  cCall('comp.plinko', {bet:PL.bet, rows:PL.rows, risk:PL.risk}).then(function(r){
    PL.last = r; PL.step = 0; cRenderModal();
    var tick = setInterval(function(){
      PL.step++; var el = document.getElementById('plBall'), b = plBallPos();
      if(el){ el.style.left = b.x+'px'; el.style.top = b.y+'px'; } sound('chip');
      if(PL.step >= r.path.length){
        clearInterval(tick); PL.busy = false;
        if(r.bank!=null && CP.me) CP.me.player.bank = r.bank;
        PL.msg = plX(r.mult)+(r.win ? ' · paid '+fmt(r.win) : ' · nothing back'); if(r.win > r.bet) sound('win');
        if(CP.modal==='plinko') cRenderModal();
      }
    }, 110);
  }).catch(function(e){ PL.busy=false; CP.err=(e&&e.message)||'Couldn’t drop.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(PL.busy || !e.target.closest) return;
  var t = e.target.closest('[data-plbet]'); if(t){ PL.bet = +t.getAttribute('data-plbet'); cRenderModal(); return; }
  t = e.target.closest('[data-plrows]'); if(t){ PL.rows = +t.getAttribute('data-plrows'); PL.last=null; PL.step=-1; PL.msg=''; cRenderModal(); return; }
  t = e.target.closest('[data-plrisk]'); if(t){ PL.risk = t.getAttribute('data-plrisk'); PL.last=null; PL.step=-1; PL.msg=''; cRenderModal(); return; }
});

/* ---------- Video Poker, Jacks or Better 8/5 (idea #87) ---------- */
var VP = { bet:10, st:null, holds:[false,false,false,false,false], busy:false };
var VP_PAY = [['Royal Flush',800],['Straight Flush',50],['Four of a Kind',25],['Full House',8],['Flush',5],['Straight',4],['Three of a Kind',3],['Two Pair',2],['Jacks or Better',1]];
function vpHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, S = VP.st, live = S && !S.done, res = S && S.result;
  var h = '<h3>Video Poker</h3><p class="hint">Jacks or Better. Hold the cards you want to keep, then draw once.</p>'+err;
  h += '<div class="vppay">'+VP_PAY.map(function(p){ var on = res && res.name===p[0] && (S.done || res.mult); return '<div class="'+(on?'on':'')+'"><span>'+p[0]+'</span><b>'+fmt(p[1]*(S?S.bet:VP.bet))+'</b></div>'; }).join('')+'</div>';
  h += '<div class="vprow">'+[0,1,2,3,4].map(function(i){ var c = S ? S.hand[i] : null;
    return '<button class="vpcard'+(VP.holds[i]&&live?' held':'')+'" data-vphold="'+i+'"'+(live&&!VP.busy?'':' disabled')+'>'+card(c, {size:'lg'})+'<small>'+(live ? (VP.holds[i]?'HELD':'tap to hold') : ' ')+'</small></button>'; }).join('')+'</div>';
  if(S) h += '<div class="warmsg">'+(live ? (res.mult ? 'You have '+esc(res.name)+'.' : 'Pick the cards to hold.') : (S.back ? esc(res.name)+'! Paid '+fmt(S.back)+'.' : 'No win this time.'))+'</div>';
  if(live) h += '<div class="cbtns"><button class="btn gold" data-c="vpdraw"'+(VP.busy?' disabled':'')+'>Draw</button></div>';
  else {
    h += '<div class="sbets">'+WR_BETS.map(function(b){ return '<button class="sbet'+(VP.bet===b?' on':'')+'" data-vpbet="'+b+'"'+(b>bank||VP.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="vpdeal"'+(VP.busy||VP.bet>bank?' disabled':'')+'>Deal · '+fmt(VP.bet)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. Wins are shown for your bet, bet included. A pair must be Jacks or higher. With perfect play about 97 chips of every 100 come back. Leaving mid-hand keeps the five cards you were dealt.</p>';
  return h;
}
function vpGo(act){
  if(VP.busy) return; VP.busy = true; CP.err=''; cRenderModal();
  cCall('comp.vpoker', act==='deal' ? {act:'deal', bet:VP.bet} : {act:'draw', holds:VP.holds}).then(function(r){
    VP.busy = false; VP.st = r; if(act==='deal') VP.holds = [false,false,false,false,false];
    if(r.bank!=null && CP.me) CP.me.player.bank = r.bank;
    if(act==='draw') sound(r.back ? 'win' : 'lose'); else sound('flip');
    cRenderModal();
  }).catch(function(e){ VP.busy=false; CP.err=(e&&e.message)||'Couldn’t do that.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(!e.target.closest) return;
  var t = e.target.closest('[data-vphold]'); if(t){ if(VP.busy || !VP.st || VP.st.done) return; var i = +t.getAttribute('data-vphold'); VP.holds[i] = !VP.holds[i]; sound('chip'); cRenderModal(); return; }
  t = e.target.closest('[data-vpbet]'); if(!t || VP.busy || (VP.st && !VP.st.done)) return;
  VP.bet = +t.getAttribute('data-vpbet'); cRenderModal();
});

/* ---------- Baccarat, Punto Banco (idea #77) ---------- */
var BA = { chip:25, bets:{}, res:null, busy:false, shown:0, road:[] };
function baTotal(){ var t=0; for(var k in BA.bets) t += BA.bets[k]||0; return t; }
function baSpot(k, label, sub){ var a = BA.bets[k]||0, win = BA.res && BA.shown>=9 && BA.res.win===k; return '<button class="baspot ba-'+k+(win?' win':'')+'" data-ba="'+k+'"'+(BA.busy?' disabled':'')+'><b>'+label+'</b><small>'+sub+'</small>'+(a?rlChip(a):'')+'</button>'; }
function baHand(cards, n){ var h = '<div class="rdpair">'; for(var i=0;i<3;i++){ if(i<cards.length && i<n) h += card(cards[i]); else if(i<2) h += card(null); } return h+'</div>'; }
function baccaratHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, R = BA.res, tot = baTotal();
  var h = '<h3>Baccarat</h3><p class="hint">Bet on the hand that ends closest to 9: Player, Banker, or a Tie. The dealer follows the drawing rules for you.</p>'+err;
  if(R){
    var pn = Math.min(R.player.length, BA.shown<=4 ? Math.ceil(BA.shown/2) : 2 + (BA.shown>=5 && R.player.length>2 ? 1 : 0));
    var bn = Math.min(R.banker.length, BA.shown<=4 ? Math.floor(BA.shown/2) : 2 + (BA.shown>=6 && R.banker.length>2 ? 1 : 0));
    h += '<div class="warrow"><div><small>Player'+(BA.shown>=9?' · '+R.pt:'')+'</small>'+baHand(R.player, pn)+'</div><div><small>Banker'+(BA.shown>=9?' · '+R.bt:'')+'</small>'+baHand(R.banker, bn)+'</div></div>';
    if(BA.shown>=9) h += '<div class="warmsg">'+(R.win==='tie' ? 'Tie, '+R.pt+' all.' : (R.win==='player'?'Player':'Banker')+' wins, '+Math.max(R.pt,R.bt)+' to '+Math.min(R.pt,R.bt)+'.')+' '+(R.back ? 'Paid '+fmt(R.back)+'.' : 'No win.')+'</div>';
  }
  h += '<div class="baspots">'+baSpot('player','PLAYER','1 to 1')+baSpot('tie','TIE','8 to 1')+baSpot('banker','BANKER','0.95 to 1')+'</div>';
  if(BA.road.length) h += '<div class="rllast baroad">'+BA.road.slice(0,24).map(function(w){ return '<i class="br-'+w+'">'+w.charAt(0).toUpperCase()+'</i>'; }).join('')+'</div>';
  h += '<div class="rlchips">'+[10,25,100,500,1000].map(function(v){ return '<button class="rlpick'+(BA.chip===v?' on':'')+'" data-bachip="'+v+'"'+(v>bank?' disabled':'')+'>'+rlChip(v)+'</button>'; }).join('')+'</div>';
  h += '<div class="cbtns"><button class="btn gold" data-c="badeal"'+(BA.busy||tot<10||tot>bank?' disabled':'')+'>'+(tot?'Deal · '+fmt(tot):'Place a bet')+'</button><button class="btn ghost" data-c="baclear"'+(BA.busy||!tot?' disabled':'')+'>Clear</button><button class="btn ghost" data-c="close">Close</button></div>';
  h += '<p class="fine">Bank '+fmt(bank)+'. Fresh 8-deck shoe each hand. Banker wins pay 5% commission. On a tie, Player and Banker bets come back. Your bets stay down for the next hand. Table limit 10,000.</p>';
  return h;
}
function baDeal(){
  var tot = baTotal(); if(BA.busy || tot < 10) return;
  BA.busy = true; BA.res = null; BA.shown = 0; CP.err=''; cRenderModal();
  cCall('comp.baccarat', {bets:BA.bets}).then(function(r){
    if(CP.me) CP.me.player.bank = r.bank - r.back; BA.res = r;
    var steps = [1,2,3,4]; if(r.player.length>2) steps.push(5); if(r.banker.length>2) steps.push(6); steps.push(9);
    var i = 0; (function nx(){ BA.shown = steps[i++]; sound(BA.shown>=9 ? (r.back>r.bet ? 'win' : r.back ? 'chip' : 'lose') : 'flip');
      if(BA.shown>=9){ BA.busy = false; if(CP.me) CP.me.player.bank = r.bank; BA.road.unshift(r.win); if(BA.road.length>60) BA.road.pop(); if(baTotal() > r.bank) BA.bets = {}; }
      if(CP.modal==='baccarat') cRenderModal(); if(i < steps.length) setTimeout(nx, 420); })();
  }).catch(function(e){ BA.busy=false; CP.err=(e&&e.message)||'Couldn’t deal.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(!e.target.closest || BA.busy) return;
  var t = e.target.closest('[data-bachip]'); if(t){ BA.chip = +t.getAttribute('data-bachip'); cRenderModal(); return; }
  t = e.target.closest('[data-ba]'); if(!t) return;
  var k = t.getAttribute('data-ba'), bank = CP.me ? CP.me.player.bank : 0;
  if(baTotal() + BA.chip > bank){ CP.err='Not enough chips for that.'; cRenderModal(); return; }
  if(baTotal() + BA.chip > 10000){ CP.err='The table limit is 10,000 a hand.'; cRenderModal(); return; }
  BA.bets[k] = (BA.bets[k]||0) + BA.chip; CP.err=''; sound('chip'); cRenderModal();
});

/* ---------- Sic Bo (idea #84): three dice; bets stay down between rolls ---------- */
var SB = { chip:25, bets:{}, res:null, busy:false, last:[] };
var SB_FACE = ['','⚀','⚁','⚂','⚃','⚄','⚅'];
function sbTotal(){ var t=0; for(var k in SB.bets) t += SB.bets[k]||0; return t; }
function sbCell(k, label, sub, cls){ var a = SB.bets[k]||0, win = SB.res && !SB.busy && window.FELT_SICBO && FELT_SICBO.mult(k, SB.res.d) >= 0; return '<button class="sbx '+(cls||'')+(win?' win':'')+'" data-sb="'+k+'"'+(SB.busy?' disabled':'')+'><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+(a?rlChip(a):'')+'</button>'; }
function sicboHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, R = SB.res, tot = sbTotal(), T = window.FELT_SICBO ? FELT_SICBO.TOT : {};
  var h = '<h3>Sic Bo</h3><p class="hint">Bet on what three dice will show. Big and Small lose on any triple.</p>'+err;
  h += '<div class="sbdice'+(SB.busy?' rolling':'')+'">'+(R ? R.d : [1,2,3]).map(function(v){ return '<span>'+SB_FACE[v]+'</span>'; }).join('')+(R && !SB.busy ? '<b>'+R.sum+'</b>' : '')+'</div>';
  if(R && !SB.busy) h += '<div class="warmsg">'+(R.back ? 'Paid '+fmt(R.back)+'.' : 'No win this roll.')+'</div>';
  h += '<div class="sbboard"><div class="sbrow3">'+sbCell('small','SMALL','4 to 10 · 1 to 1')+sbCell('triple','ANY TRIPLE','30 to 1','sbtri')+sbCell('big','BIG','11 to 17 · 1 to 1')+'</div>';
  h += '<div class="sbrow7">'; for(var t=4;t<=17;t++) h += sbCell('t'+t, String(t), T[t]+' to 1', 'sbt'); h += '</div>';
  h += '<div class="sbrow6">'; for(var n=1;n<=6;n++) h += sbCell('n'+n, SB_FACE[n], '1 to 3', 'sbn'); h += '</div></div>';
  if(SB.last.length) h += '<div class="rllast">'+SB.last.slice(0,12).map(function(x){ return '<i class="c-k">'+x+'</i>'; }).join('')+'</div>';
  h += '<div class="rlchips">'+[10,25,100,500,1000].map(function(v){ return '<button class="rlpick'+(SB.chip===v?' on':'')+'" data-sbchip="'+v+'"'+(v>bank?' disabled':'')+'>'+rlChip(v)+'</button>'; }).join('')+'</div>';
  h += '<div class="cbtns"><button class="btn gold" data-c="sbroll"'+(SB.busy||tot<10||tot>bank?' disabled':'')+'>'+(tot?'Roll · '+fmt(tot):'Place a bet')+'</button><button class="btn ghost" data-c="sbclear"'+(SB.busy||!tot?' disabled':'')+'>Clear</button><button class="btn ghost" data-c="close">Close</button></div>';
  h += '<p class="fine">Bank '+fmt(bank)+'. A number bet pays 1 to 1 for each die that shows it. Your bets stay down for the next roll. Table limit 10,000.</p>';
  return h;
}
function sbRoll(){
  var tot = sbTotal(); if(SB.busy || tot < 10) return;
  SB.busy = true; CP.err=''; cRenderModal(); sound('chips');
  var spin = setInterval(function(){ var el = document.querySelector('.sbdice'); if(!el) return; el.querySelectorAll('span').forEach(function(x){ x.textContent = SB_FACE[1+Math.floor(Math.random()*6)]; }); }, 90);
  cCall('comp.sicbo', {bets:SB.bets}).then(function(r){
    if(CP.me) CP.me.player.bank = r.bank - r.back;
    setTimeout(function(){ clearInterval(spin); SB.busy = false; SB.res = r; SB.last.unshift(r.sum); if(SB.last.length>30) SB.last.pop();
      if(CP.me) CP.me.player.bank = r.bank; if(sbTotal() > r.bank) SB.bets = {};
      sound(r.back > r.bet ? 'win' : r.back ? 'chip' : 'lose'); if(CP.modal==='sicbo') cRenderModal(); }, 900);
  }).catch(function(e){ clearInterval(spin); SB.busy=false; CP.err=(e&&e.message)||'Couldn’t roll.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(!e.target.closest || SB.busy) return;
  var t = e.target.closest('[data-sbchip]'); if(t){ SB.chip = +t.getAttribute('data-sbchip'); cRenderModal(); return; }
  t = e.target.closest('[data-sb]'); if(!t) return;
  var k = t.getAttribute('data-sb'), bank = CP.me ? CP.me.player.bank : 0;
  if(sbTotal() + SB.chip > bank){ CP.err='Not enough chips for that.'; cRenderModal(); return; }
  if(sbTotal() + SB.chip > 10000){ CP.err='The table limit is 10,000 a roll.'; cRenderModal(); return; }
  SB.bets[k] = (SB.bets[k]||0) + SB.chip; CP.err=''; sound('chip'); cRenderModal();
});

/* ---------- Three Card Poker (idea #8): ante and Pair Plus, then play or fold ---------- */
var TC = { ante:10, pp:0, hand:null, res:null, busy:false };
function tcCards(cs, down){ var h = ''; for(var i=0;i<3;i++) h += (cs && cs[i] && !down) ? card(cs[i], {size:'md'}) : card(null, {size:'md', down:true}); return '<div class="tccards">'+h+'</div>'; }
function tcpHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, H = TC.hand, R = TC.res, BETS = window.FELT_TCP ? FELT_TCP.BETS : [10,25,50,100,250,500];
  var h = '<h3>Three Card Poker</h3><p class="hint">Three cards each. Play if you think you beat the dealer, who needs Queen-high or better to qualify.</p>'+err;
  h += '<div class="tcrow"><div><small>Dealer'+(R?' · '+esc(R.dealerHand)+(R.qualified?'':' (doesn’t qualify)'):'')+'</small>'+tcCards(R && R.dealer, !R)+'</div>';
  h += '<div><small>You'+(H||R?' · '+esc((R||H).yourHand):'')+'</small>'+tcCards((R||H) && (R||H).you, !(R||H))+'</div></div>';
  if(R){ var net = R.back - R.staked, M = {win:'You beat the dealer.', lose:'The dealer wins.', push:'Same hand. Ante and Play push.', noqual:'The dealer doesn’t qualify. Your Ante wins and Play pushes.', fold:'You folded.'};
    h += '<div class="warmsg">'+M[R.outcome]+(R.bonus?' Ante bonus +'+fmt(R.bonus)+'.':'')+(R.pp?(R.ppWin?' Pair Plus pays '+fmt(R.ppWin)+'.':' Pair Plus loses.'):'')+' '+(net>0?'+'+fmt(net):net<0?'−'+fmt(-net):'Even.')+'</div>'; }
  if(H){
    h += '<div class="cbtns"><button class="btn gold" data-c="tcplay"'+(TC.busy||bank<H.ante?' disabled':'')+'>Play · '+fmt(H.ante)+' more</button><button class="btn ghost" data-c="tcfold"'+(TC.busy?' disabled':'')+'>Fold</button></div>';
    if(window.FELT_TCP) h += '<p class="fine">'+(FELT_TCP.shouldPlay(H.you)?'Most players would play this hand.':'Most players fold below Queen-6-4.')+'</p>';
  } else {
    h += '<div class="tclbl">Ante</div><div class="sbets">'+BETS.map(function(b){ return '<button class="sbet'+(TC.ante===b?' on':'')+'" data-tcante="'+b+'"'+(b*2+TC.pp>bank||TC.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="tclbl">Pair Plus</div><div class="sbets"><button class="sbet'+(!TC.pp?' on':'')+'" data-tcpp="0">None</button>'+BETS.map(function(b){ return '<button class="sbet'+(TC.pp===b?' on':'')+'" data-tcpp="'+b+'"'+(TC.ante*2+b>bank||TC.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="tcdeal"'+(TC.busy||TC.ante+TC.pp>bank?' disabled':'')+'>Deal · '+fmt(TC.ante+TC.pp)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. Ante bonus: straight 1, three of a kind 4, straight flush 5 to 1. Pair Plus: pair 1, flush 4, straight 6, three of a kind 30, straight flush 40 to 1, paid even if you fold. If you close mid-hand, it plays for you when your bank covers it.</p>';
  return h;
}
function tcGo(act){
  if(TC.busy) return; TC.busy = true; CP.err=''; cRenderModal();
  cCall('comp.tcp', act==='deal' ? {act:'deal', ante:TC.ante, pp:TC.pp} : {act:act}).then(function(r){
    TC.busy = false; if(CP.me) CP.me.player.bank = r.bank;
    if(act==='deal'){ TC.hand = r; TC.res = null; sound('chip'); }
    else { TC.hand = null; TC.res = r; sound(r.back > r.staked ? 'win' : 'chip'); }
    cRenderModal();
  }).catch(function(e){ TC.busy=false; CP.err=(e&&e.message)||'Couldn’t deal.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(!e.target.closest || TC.busy) return;
  var t = e.target.closest('[data-tcante]'); if(t){ TC.ante = +t.getAttribute('data-tcante'); cRenderModal(); return; }
  t = e.target.closest('[data-tcpp]'); if(t){ TC.pp = +t.getAttribute('data-tcpp'); cRenderModal(); }
});

/* ---------- Pai Gow Poker (idea #78, solo): split seven cards into High (5) and Low (2) ---------- */
var PG = { bet:20, hand:null, low:[], res:null, busy:false };
function pgCard(c, o){
  o = o || {};
  if(c && c.r === 0) return '<div class="card '+(o.size||'md')+' s-j pgjoker'+(o.cls||'')+'"><div class="f"><div class="r">★</div><div class="s">JOKER</div><div class="big">★</div></div><div class="b"></div></div>';
  return card(c, o);
}
function pgRow(cs){ return '<div class="pgcards">'+(cs||[]).map(function(c){ return pgCard(c, {size:'md'}); }).join('')+'</div>'; }
function paigowHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, H = PG.hand, R = PG.res, P = window.FELT_PAIGOW, BETS = P ? P.BETS : [20,40,100,200,500,1000];
  var h = '<h3>Pai Gow Poker</h3><p class="hint">Split seven cards into a five-card High hand and a two-card Low hand. Beat the dealer with both to win.</p>'+err;
  if(R){
    h += '<div class="pgsplit"><small>Dealer · High: '+esc(R.dealer.hiName)+'</small>'+pgRow(R.dealer.hi)+'<small>Dealer · Low: '+esc(R.dealer.loName)+'</small>'+pgRow(R.dealer.lo)+'</div>';
    h += '<div class="pgsplit"><small>You · High: '+esc(R.you.hiName)+(R.high==='you'?' ✓':'')+'</small>'+pgRow(R.you.hi)+'<small>You · Low: '+esc(R.you.loName)+(R.low==='you'?' ✓':'')+'</small>'+pgRow(R.you.lo)+'</div>';
    var net = R.back - R.bet, M = {win:'You won both hands.', push:'You won one hand each. Push.', lose:'The dealer won both hands.'};
    h += '<div class="warmsg">'+M[R.outcome]+' '+(net>0?'+'+fmt(net):net<0?'−'+fmt(-net):'Even.')+'</div>';
  }
  if(H){
    var lowSet = PG.low.length===2, ok = true, hiN = '', loN = '';
    if(P && lowSet){ var s = P.split(H.you, PG.low.slice().sort(function(a,b){return a-b;})); ok = s.ok; hiN = P.name5(s.hv); loN = P.name2(s.lv); }
    h += '<small>Your seven cards. Tap two for your Low hand.</small><div class="pgcards pgpick">'+H.you.map(function(c,i){ var on = PG.low.indexOf(i)>=0; return '<button class="pgc'+(on?' on':'')+'" data-pgi="'+i+'">'+pgCard(c, {size:'md'})+'</button>'; }).join('')+'</div>';
    h += '<p class="fine">'+(lowSet ? 'High: '+esc(hiN)+' · Low: '+esc(loN)+(ok?'':' · High has to beat Low') : 'Pick '+(2-PG.low.length)+' more for Low.')+'</p>';
    h += '<div class="cbtns"><button class="btn gold" data-c="pgplay"'+(PG.busy||!lowSet||!ok?' disabled':'')+'>Play</button><button class="btn ghost" data-c="pghouse"'+(PG.busy?' disabled':'')+'>House way</button></div>';
  } else {
    h += '<div class="tclbl">Bet</div><div class="sbets">'+BETS.map(function(b){ return '<button class="sbet'+(PG.bet===b?' on':'')+'" data-pgbet="'+b+'"'+(b>bank||PG.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="pgdeal"'+(PG.busy||PG.bet>bank?' disabled':'')+'>Deal · '+fmt(PG.bet)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. Win both hands: paid 1 to 1 less 5%. Win one: push. Ties go to the dealer. The joker is an Ace, or fills a straight or flush. If you close mid-hand, it sets your hand the house way.</p>';
  return h;
}
function pgGo(act){
  if(PG.busy) return;
  if(act==='house'){ if(PG.hand){ PG.low = PG.hand.house.slice(); cRenderModal(); } return; }
  PG.busy = true; CP.err=''; cRenderModal();
  cCall('comp.paigow', act==='deal' ? {act:'deal', bet:PG.bet} : {act:'set', low:PG.low}).then(function(r){
    PG.busy = false; if(CP.me) CP.me.player.bank = r.bank;
    if(act==='deal'){ PG.hand = r; PG.low = []; PG.res = null; sound('chip'); }
    else { PG.hand = null; PG.low = []; PG.res = r; sound(r.outcome==='win' ? 'win' : 'chip'); }
    cRenderModal();
  }).catch(function(e){ PG.busy=false; CP.err=(e&&e.message)||'Couldn’t deal.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(!e.target.closest || PG.busy) return;
  var t = e.target.closest('[data-pgbet]'); if(t){ PG.bet = +t.getAttribute('data-pgbet'); cRenderModal(); return; }
  t = e.target.closest('[data-pgi]'); if(t && PG.hand){ var i = +t.getAttribute('data-pgi'), k = PG.low.indexOf(i);
    if(k>=0) PG.low.splice(k,1); else { if(PG.low.length>=2) PG.low.shift(); PG.low.push(i); } cRenderModal(); }
});

/* ---------- Crash (idea #116, solo): cash out before the multiplier crashes ---------- */
var CH = { bet:10, auto:0, run:null, res:null, busy:false, tick:null, poll:null, hist:[] };
function chM(){ if(!CH.run) return 1; return window.FELT_CRASH ? FELT_CRASH.multAt(Date.now() - CH.run.at) : 1; }
function crashHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, R = CH.res, run = CH.run, C = window.FELT_CRASH;
  var h = '<h3>Crash</h3><p class="hint">The multiplier climbs until the rocket crashes. Cash out first to win your bet times the multiplier.</p>'+err;
  var m = run ? chM() : R ? R.m : 1, cls = run ? 'fly' : R ? (R.state==='crashed' ? 'boom' : 'won') : '';
  h += '<div class="chbox '+cls+'"><div class="chm" id="chM">'+m.toFixed(2)+'x</div><div class="chsub">'+(run ? (run.auto ? 'Auto cash-out at '+run.auto+'x' : 'Flying') : R ? (R.state==='crashed' ? 'Crashed at '+R.x.toFixed(2)+'x' : 'Cashed out at '+R.m.toFixed(2)+'x · +'+fmt(R.win)) : 'Ready')+'</div></div>';
  if(CH.hist.length) h += '<div class="rllast">'+CH.hist.slice(0,10).map(function(x){ return '<i class="'+(x>=2?'c-k':'c-r')+'">'+x.toFixed(2)+'</i>'; }).join('')+'</div>';
  if(run) h += '<div class="cbtns"><button class="btn gold" data-c="chcash"'+(CH.busy?' disabled':'')+'>Cash out · '+fmt(Math.floor(run.bet*m))+'</button></div>';
  else {
    h += '<div class="tclbl">Bet</div><div class="sbets">'+(C?C.BETS:[10]).map(function(b){ return '<button class="sbet'+(CH.bet===b?' on':'')+'" data-chbet="'+b+'"'+(b>bank||CH.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="tclbl">Auto cash-out</div><div class="sbets">'+(C?C.AUTOS:[0]).map(function(a){ return '<button class="sbet'+(CH.auto===a?' on':'')+'" data-chauto="'+a+'">'+(a?a+'x':'Off')+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="chgo"'+(CH.busy||CH.bet>bank?' disabled':'')+'>Launch · '+fmt(CH.bet)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. The crash point is set when you launch; the chance it reaches x or more is 97 in 100 divided by x, so about 3 rounds in 100 crash at 1.00x. If you close this window or leave mid-flight, you’re cashed out at that moment.</p>';
  return h;
}
function chStop(){ clearInterval(CH.tick); clearInterval(CH.poll); CH.tick = CH.poll = null; }
function chDone(r){ chStop(); CH.run = null; CH.busy = false; CH.res = r; CH.hist.unshift(r.x || r.m); if(CH.hist.length>20) CH.hist.pop(); if(CP.me) CP.me.player.bank = r.bank; sound(r.state==='crashed' ? 'lose' : 'win'); if(CP.modal==='crash') cRenderModal(); }
function chGo(){
  if(CH.busy || CH.run) return; CH.busy = true; CH.res = null; CP.err=''; cRenderModal();
  cCall('comp.crash', {act:'start', bet:CH.bet, auto:CH.auto}).then(function(r){
    CH.busy = false; if(CP.me) CP.me.player.bank = r.bank; CH.run = {bet:r.bet, auto:r.auto, at:Date.now()}; sound('chip'); cRenderModal();
    CH.tick = setInterval(function(){ var el = document.getElementById('chM'); if(el && CH.run) el.textContent = chM().toFixed(2)+'x'; var b = document.querySelector('[data-c="chcash"]'); if(b && CH.run) b.textContent = 'Cash out · '+fmt(Math.floor(CH.run.bet*chM())); }, 60);
    CH.poll = setInterval(function(){ if(!CH.run || CH.busy) return; cCall('comp.crash', {act:'state'}).then(function(s){ if(s.state!=='flight') chDone(s); else if(CH.run && s.el!=null) CH.run.at = Date.now() - s.el; }).catch(function(){}); }, 450);
  }).catch(function(e){ CH.busy=false; CP.err=(e&&e.message)||'Couldn’t launch.'; cRenderModal(); });
}
function chCash(){
  if(!CH.run || CH.busy) return; CH.busy = true;
  cCall('comp.crash', {act:'cash'}).then(function(r){ if(r.state==='flight'){ CH.busy=false; return; } chDone(r); })
    .catch(function(e){ CH.busy=false; CP.err=(e&&e.message)||'Couldn’t cash out.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(!e.target.closest || CH.busy || CH.run) return;
  var t = e.target.closest('[data-chbet]'); if(t){ CH.bet = +t.getAttribute('data-chbet'); cRenderModal(); return; }
  t = e.target.closest('[data-chauto]'); if(t){ CH.auto = +t.getAttribute('data-chauto'); cRenderModal(); }
});

/* ---------- Ultimate Texas Hold'em (idea #9) ---------- */
var UT = { ante:10, trips:0, h:null, busy:false };
function utRow(cs, n){ var h = ''; for(var i=0;i<n;i++) h += cs && cs[i] ? card(cs[i],{size:'md'}) : card(null,{size:'md',down:true}); return '<div class="tccards">'+h+'</div>'; }
function uthHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, H = UT.h, BETS = window.FELT_UTH ? FELT_UTH.BETS : [10,25,50,100,250];
  var h = '<h3>Ultimate Texas Hold’em</h3><p class="hint">Your two cards against the dealer’s, five shared. Play big early, or check and wait.</p>'+err;
  h += '<div class="tcrow"><div><small>Dealer'+(H&&H.done?' · '+esc(H.dealerHand)+(H.opens?'':' (doesn’t open)'):'')+'</small>'+utRow(H&&H.done?H.dealer:null,2)+'</div>';
  h += '<div><small>Board</small>'+utRow(H?H.board:null,5)+'</div>';
  h += '<div><small>You'+(H&&H.done?' · '+esc(H.yourHand):'')+'</small>'+utRow(H?H.you:null,2)+'</div></div>';
  if(H && H.done){ var net = H.back - H.staked, M = {win:'You beat the dealer.', lose:'The dealer wins.', push:'Same hand. Everything pushes.', fold:'You folded.'};
    h += '<div class="warmsg">'+M[H.outcome]+(H.trips?(H.tripsWin?' Trips pays '+fmt(H.tripsWin)+'.':' Trips loses.'):'')+' '+(net>0?'+'+fmt(net):net<0?'−'+fmt(-net):'Even.')+'</div>'; }
  if(H && !H.done){
    var a = H.ante, b = UT.busy, sug = window.FELT_UTH ? FELT_UTH.hint(H.you, H.board) : 0;
    h += '<div class="cbtns">';
    if(H.step===0) h += '<button class="btn gold" data-c="utp4"'+(b||bank<4*a?' disabled':'')+'>Play 4x · '+fmt(4*a)+'</button><button class="btn ghost" data-c="utp3"'+(b||bank<3*a?' disabled':'')+'>Play 3x</button><button class="btn ghost" data-c="utck"'+(b?' disabled':'')+'>Check</button>';
    else if(H.step===1) h += '<button class="btn gold" data-c="utp2"'+(b||bank<2*a?' disabled':'')+'>Play 2x · '+fmt(2*a)+'</button><button class="btn ghost" data-c="utck"'+(b?' disabled':'')+'>Check</button>';
    else h += '<button class="btn gold" data-c="utp1"'+(b||bank<a?' disabled':'')+'>Play 1x · '+fmt(a)+'</button><button class="btn ghost" data-c="utfold"'+(b?' disabled':'')+'>Fold</button>';
    h += '</div><p class="fine">'+(sug?'Most players would play here.':H.step<2?'Most players would check here.':'Most players would fold here.')+'</p>';
  } else {
    h += '<div class="tclbl">Ante (the Blind matches it)</div><div class="sbets">'+BETS.map(function(v){ return '<button class="sbet'+(UT.ante===v?' on':'')+'" data-utante="'+v+'"'+(v*6+UT.trips>bank||UT.busy?' disabled':'')+'>'+fmt(v)+'</button>'; }).join('')+'</div>';
    h += '<div class="tclbl">Trips</div><div class="sbets"><button class="sbet'+(!UT.trips?' on':'')+'" data-uttrips="0">None</button>'+BETS.map(function(v){ return '<button class="sbet'+(UT.trips===v?' on':'')+'" data-uttrips="'+v+'"'+(UT.ante*2+v>bank||UT.busy?' disabled':'')+'>'+fmt(v)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="utdeal"'+(UT.busy||UT.ante*2+UT.trips>bank?' disabled':'')+'>Deal · '+fmt(UT.ante*2+UT.trips)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. The dealer needs a pair to open, or your Ante pushes. The Blind pays on a winning straight 1, flush 3 to 2, full house 3, quads 10, straight flush 50, royal 500 to 1. Trips: three of a kind 3, straight 5, flush 6, full house 8, quads 30, straight flush 40, royal 50 to 1. If you close mid-hand, it plays 1x on the river for you when your bank covers it.</p>';
  return h;
}
function utGo(act){
  if(UT.busy) return; UT.busy = true; CP.err=''; cRenderModal();
  cCall('comp.uth', act==='deal' ? {act:'deal', ante:UT.ante, trips:UT.trips} : {act:act}).then(function(r){
    UT.busy = false; UT.h = r; if(CP.me) CP.me.player.bank = r.bank;
    sound(r.done ? (r.back > r.staked ? 'win' : 'chip') : 'chip'); cRenderModal();
  }).catch(function(e){ UT.busy=false; CP.err=(e&&e.message)||'Couldn’t deal.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(!e.target.closest || UT.busy) return;
  var t = e.target.closest('[data-utante]'); if(t){ UT.ante = +t.getAttribute('data-utante'); cRenderModal(); return; }
  t = e.target.closest('[data-uttrips]'); if(t){ UT.trips = +t.getAttribute('data-uttrips'); cRenderModal(); }
});

/* ---------- Let It Ride (idea #79): three bets, pull back two of them or let them ride ---------- */
var LR = { bet:10, h:null, busy:false };
function lirHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, H = LR.h, BETS = window.FELT_LIR ? FELT_LIR.BETS : [10,25,50,100,250,500];
  var h = '<h3>Let It Ride</h3><p class="hint">Three equal bets and three cards. Pull back up to two bets as the two shared cards turn over, or let them ride.</p>'+err;
  var you = H ? H.you.map(function(c){ return card(c,{size:'md'}); }).join('') : card(null,{size:'md',down:true})+card(null,{size:'md',down:true})+card(null,{size:'md',down:true});
  var bd = ''; for(var i=0;i<2;i++) bd += H && H.board[i] ? card(H.board[i],{size:'md'}) : card(null,{size:'md',down:true});
  h += '<div class="tcrow"><div><small>Your cards</small><div class="tccards">'+you+'</div></div><div><small>Shared cards</small><div class="tccards">'+bd+'</div></div></div>';
  if(H){ h += '<div class="lrbets">'+['1','2','$'].map(function(l,i){ return '<span class="lrb'+(H.up[i]?' up':'')+'"><b>'+l+'</b>'+(H.up[i]?fmt(H.bet):'pulled')+'</span>'; }).join('')+'</div>'; }
  if(H && H.done){ h += '<div class="warmsg">'+(H.mult ? esc(H.name)+' pays '+H.mult+' to 1 on '+H.riding+' bet'+(H.riding===1?'':'s')+': '+fmt(H.back)+' back.' : 'No pair of tens or better. The '+H.riding+' riding bet'+(H.riding===1?' loses':'s lose')+'.')+'</div>'; }
  if(H && !H.done){
    var all = H.you.concat(H.board), ride = window.FELT_LIR && FELT_LIR.hint(all);
    h += '<div class="cbtns"><button class="btn gold" data-c="lrride"'+(LR.busy?' disabled':'')+'>Let it ride</button><button class="btn ghost" data-c="lrpull"'+(LR.busy?' disabled':'')+'>Pull back bet '+H.step+' · '+fmt(H.bet)+'</button></div>';
    if(window.FELT_LIR) h += '<p class="fine">'+(ride?'Most players would let this ride.':'Most players would pull this bet back.')+'</p>';
  } else {
    h += '<div class="tclbl">Each bet</div><div class="sbets">'+BETS.map(function(b){ return '<button class="sbet'+(LR.bet===b?' on':'')+'" data-lrbet="'+b+'"'+(b*3>bank||LR.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="lrdeal"'+(LR.busy||LR.bet*3>bank?' disabled':'')+'>Deal · '+fmt(LR.bet*3)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. Pays on every bet still up: tens or better 1, two pair 2, three of a kind 3, straight 5, flush 8, full house 11, four of a kind 50, straight flush 200, royal flush 1,000 to 1. If you close mid-hand, the bets you can still pull come back to you.</p>';
  return h;
}
function lrGo(act){
  if(LR.busy) return; LR.busy = true; CP.err=''; cRenderModal();
  cCall('comp.lir', act==='deal' ? {act:'deal', bet:LR.bet} : {act:act}).then(function(r){
    LR.busy = false; LR.h = r; if(CP.me) CP.me.player.bank = r.bank;
    sound(r.done ? (r.mult ? 'win' : 'chip') : 'chip'); cRenderModal();
  }).catch(function(e){ LR.busy=false; CP.err=(e&&e.message)||'Couldn’t deal.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(!e.target.closest || LR.busy) return;
  var t = e.target.closest('[data-lrbet]'); if(t){ LR.bet = +t.getAttribute('data-lrbet'); cRenderModal(); }
});

/* ---------- Keno (idea #88): pick up to 10 numbers, 20 are drawn ---------- */
var KN = { bet:10, picks:[], res:null, busy:false, shown:0 };
function knPay(){ return window.FELT_KENO ? (FELT_KENO.PAY[KN.picks.length] || {}) : {}; }
function kenoHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, R = KN.res, drawn = R ? R.drawn.slice(0, KN.shown) : [];
  var h = '<h3>Keno</h3><p class="hint">Pick 1 to 10 numbers. Twenty balls are drawn; the more of yours come up, the more you win.</p>'+err;
  h += '<div class="kngrid">'; for(var n=1;n<=80;n++){ var mine = KN.picks.indexOf(n)>=0, hit = drawn.indexOf(n)>=0;
    h += '<button class="knn'+(mine?' mine':'')+(hit?' drawn':'')+(mine&&hit?' hit':'')+'" data-kn="'+n+'"'+(KN.busy?' disabled':'')+'>'+n+'</button>'; } h += '</div>';
  var P = knPay(), ks = Object.keys(P).sort(function(a,b){ return b-a; });
  if(KN.picks.length) h += '<div class="knpay"><b>'+KN.picks.length+' picked</b>'+ks.map(function(k){ var on = R && KN.shown>=20 && R.hits.length===+k && R.picks.length===KN.picks.length; return '<span class="'+(on?'on':'')+'">'+k+' hit'+(k==='1'?'':'s')+' · '+fmt(Math.floor(P[k]*KN.bet))+'</span>'; }).join('')+'</div>';
  if(R && KN.shown>=20) h += '<div class="warmsg">'+R.hits.length+' of '+R.picks.length+' hit. '+(R.win ? 'Paid '+fmt(R.win)+'.' : 'No win this draw.')+'</div>';
  h += '<div class="sbets">'+(window.FELT_KENO?FELT_KENO.BETS:[10,25,50,100]).map(function(b){ return '<button class="sbet'+(KN.bet===b?' on':'')+'" data-knbet="'+b+'"'+(b>bank||KN.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
  h += '<div class="cbtns"><button class="btn gold" data-c="knplay"'+(KN.busy||!KN.picks.length||KN.bet>bank?' disabled':'')+'>'+(KN.picks.length?'Play · '+fmt(KN.bet):'Pick numbers')+'</button><button class="btn ghost" data-c="knquick"'+(KN.busy?' disabled':'')+'>Quick pick</button><button class="btn ghost" data-c="knclear"'+(KN.busy||!KN.picks.length?' disabled':'')+'>Clear</button><button class="btn ghost" data-c="close">Close</button></div>';
  h += '<p class="fine">Bank '+fmt(bank)+'. Your numbers stay picked for the next draw. Each pay table returns about 90 to 93 chips of every 100 over time.</p>';
  return h;
}
function knPlay(){
  if(KN.busy || !KN.picks.length) return; KN.busy = true; KN.res = null; KN.shown = 0; CP.err=''; cRenderModal();
  cCall('comp.keno', {bet:KN.bet, picks:KN.picks}).then(function(r){
    if(CP.me) CP.me.player.bank = r.bank - r.win; KN.res = r;
    var tick = setInterval(function(){ KN.shown++; if(KN.shown>=20){ clearInterval(tick); KN.busy = false; if(CP.me) CP.me.player.bank = r.bank; sound(r.win > r.bet ? 'win' : r.win ? 'chip' : 'lose'); } else sound(r.picks.indexOf(r.drawn[KN.shown-1])>=0 ? 'chips' : 'chip'); if(CP.modal==='keno') cRenderModal(); }, 140);
  }).catch(function(e){ KN.busy=false; CP.err=(e&&e.message)||'Couldn’t draw.'; cRenderModal(); });
}
function knQuick(){ if(KN.busy) return; var n = KN.picks.length || 6, a = []; while(a.length < n){ var x = 1 + Math.floor(Math.random()*80); if(a.indexOf(x)<0) a.push(x); } KN.picks = a.sort(function(x,y){ return x-y; }); KN.res = null; sound('chip'); cRenderModal(); }
document.addEventListener('click', function(e){
  if(!e.target.closest || KN.busy) return;
  var t = e.target.closest('[data-knbet]'); if(t){ KN.bet = +t.getAttribute('data-knbet'); cRenderModal(); return; }
  t = e.target.closest('[data-kn]'); if(!t) return;
  var n = +t.getAttribute('data-kn'), i = KN.picks.indexOf(n);
  if(i>=0) KN.picks.splice(i,1); else if(KN.picks.length >= 10){ CP.err='Ten numbers at most.'; cRenderModal(); return; } else KN.picks.push(n);
  KN.picks.sort(function(x,y){ return x-y; }); KN.res = null; CP.err=''; sound('chip'); cRenderModal();
});

/* ---------- More games: one menu tile for the quick bank games, so the Menu stays short ---------- */
/* idea #194: the games you played last show first */
function gmTiles(){ return [
  ['hilo', '<button data-c="hilo">'+ICO.cards+'<b>Hi-Lo</b><small>Higher or lower · cash out any time</small></button>'],
  ['baccarat', '<button data-c="baccarat">'+ICO.cards+'<b>Baccarat</b><small>Player, Banker or Tie</small></button>'],
  ['vpoker', '<button data-c="vpoker">'+ICO.cards+'<b>Video Poker</b><small>Jacks or Better · hold and draw</small></button>'],
  ['reddog', '<button data-c="reddog">'+ICO.cards+'<b>Red Dog</b><small>Will the next card land in between?</small></button>'],
  ['plinko', '<button data-c="plinko">'+ICO.cards+'<b>Plinko</b><small>Drop a chip · up to 290×</small></button>'],
  ['pulltab', '<button data-c="pulltab">'+ICO.cards+'<b>Pull Tabs</b><small>Tear five tabs · up to 500×</small></button>'],
  ['scratch', '<button data-c="scratch">'+ICO.cards+'<b>Scratch-offs</b><small>Match three · up to 500×</small></button>'],
  ['sicbo', '<button data-c="sicbo">'+ICO.cards+'<b>Sic Bo</b><small>Three dice · Big, Small, totals</small></button>'],
  ['paigow', '<button data-c="paigow">'+ICO.cards+'<b>Pai Gow Poker</b><small>Split seven cards into High and Low</small></button>'],
  ['tcp', '<button data-c="tcp">'+ICO.cards+'<b>Three Card Poker</b><small>Beat the dealer’s three cards · Pair Plus</small></button>'],
  ['crash', '<button data-c="crash">'+ICO.cards+'<b>Crash</b><small>Cash out before the rocket crashes</small></button>'],
  ['uth', '<button data-c="uth">'+ICO.cards+'<b>Ultimate Hold’em</b><small>Hold’em against the dealer · Trips</small></button>'],
  ['lir', '<button data-c="lir">'+ICO.cards+'<b>Let It Ride</b><small>Three bets · pull two back or ride</small></button>'],
  ['keno', '<button data-c="keno">'+ICO.cards+'<b>Keno</b><small>Pick up to 10 of 80 · 20 drawn</small></button>'],
  ['war', '<button data-c="war">'+ICO.cards+'<b>Casino War</b><small>High card wins · chips from your bank</small></button>']
]; }
function gamesHTML(){
  var rec = (PREF.recentGames||[]).filter(function(c){ return gmTiles().some(function(t){ return t[0]===c; }); }).slice(0,3);
  var order = rec.map(function(c){ return gmTiles().filter(function(t){ return t[0]===c; })[0]; }).concat(gmTiles().filter(function(t){ return rec.indexOf(t[0])<0; }));
  var h = '<h3>More games</h3><p class="hint">Quick games against the house, played with chips from your bank.'+(rec.length?' Your recent games are first.':'')+'</p><div class="czmenu tiles">';
  order.forEach(function(t, k){ h += k<rec.length ? t[1].replace('<button ', '<button class="gmrecent" ') : t[1]; });
  return h + '</div><div class="cbtns"><button class="btn ghost" data-c="close">Close</button></div>';
}
document.addEventListener('click', function(e){
  var b = e.target && e.target.closest && e.target.closest('.czmenu.tiles button[data-c]'); if(!b) return;
  var c = b.getAttribute('data-c'); if(!gmTiles().some(function(t){ return t[0]===c; })) return;
  PREF.recentGames = [c].concat((PREF.recentGames||[]).filter(function(x){ return x!==c; })).slice(0,5); savePref();
}, true);

/* ---------- Practice (ideas #76 and #70): card-counting trainer and a "who wins?" quiz. Free, no chips, this device only ---------- */
/* idea #56: a starting-hand chart for opening raises at a 6-handed table, by seat */
var TR_RK = 'AKQJT98765432';
var TR_OPEN = {
  UTG:'77+ ATs+ A5s KTs+ QTs+ JTs T9s AJo+ KQo',
  HJ:'66+ A8s+ A5s A4s KTs+ QTs+ JTs T9s 98s ATo+ KJo+ QJo',
  CO:'44+ A2s+ K8s+ Q9s+ J9s+ T8s+ 98s 87s 76s A9o+ KTo+ QTo+ JTo',
  BTN:'22+ A2s+ K2s+ Q5s+ J7s+ T7s+ 96s+ 86s+ 75s+ 65s 54s A2o+ K8o+ Q9o+ J9o+ T9o 98o',
  SB:'22+ A2s+ K5s+ Q8s+ J8s+ T8s+ 97s+ 86s+ 76s 65s A5o+ K9o+ QTo+ JTo'
};
function trRange(str){
  var set = {}, R = TR_RK;
  str.split(' ').forEach(function(t){
    var a = t[0], b = t[1], plus = t[t.length-1]==='+', ia = R.indexOf(a), ib = R.indexOf(b);
    if(a===b){ for(var i=plus?0:ia; i<=ia; i++) set[R[i]+R[i]] = 1; return; }
    var k = t[2]; for(var j = plus ? ia+1 : ib; j<=ib; j++) set[a+R[j]+k] = 1;
  });
  return set;
}
function trChartHTML(){
  var pos = TR.pos || 'BTN', set = trRange(TR_OPEN[pos]), n = 0, h = '';
  h += '<p class="hint">Hands worth opening with a raise when everyone before you folded. Top right is suited, bottom left is offsuit, the diagonal is pairs.</p>';
  h += '<div class="plopts">'+Object.keys(TR_OPEN).map(function(p){ return '<button class="sbet'+(p===pos?' on':'')+'" data-trpos="'+p+'">'+p+'</button>'; }).join('')+'</div>';
  h += '<div class="trchart">';
  for(var i=0;i<13;i++) for(var j=0;j<13;j++){
    var hi = TR_RK[Math.min(i,j)], lo = TR_RK[Math.max(i,j)], key = i===j ? hi+lo : hi+lo+(j>i?'s':'o'), on = !!set[key];
    if(on) n += i===j ? 6 : j>i ? 4 : 12;
    h += '<span class="trc'+(on?' on':'')+(i===j?' pr':'')+'">'+(i===j?hi+lo:hi+lo+(j>i?'s':'o'))+'</span>';
  }
  h += '</div><p class="fine">'+pos+' opens about '+Math.round(n/1326*100)+'% of hands. UTG is first to act, then HJ (hijack), CO (cutoff), BTN (button) and SB (small blind). A common starting point, not the only right answer.</p>';
  return h;
}
document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[data-trpos]'); if(t){ TR.pos = t.getAttribute('data-trpos'); cRenderModal(); } });
var TR = { mode:'count', shoe:[], cur:null, rc:0, n:0, ask:false, msg:'', q:null, pick:'' };
function trStats(){ PREF.train = PREF.train || {cRight:0, cTries:0, qRight:0, qTries:0, qStreak:0, qBest:0}; return PREF.train; }
function trNewShoe(){ var d = FE.buildDeck(6); FE.shuffle(d); TR.shoe = d; TR.rc = 0; TR.n = 0; TR.cur = null; TR.ask = false; TR.msg = ''; }
function trHiLo(c){ return c.r<=6 ? 1 : c.r>=10 ? -1 : 0; }
function trDecksLeft(){ return Math.max(0.5, Math.round(TR.shoe.length/26)/2); }
function trNext(){
  if(TR.ask) return; if(TR.shoe.length < 20) trNewShoe();
  TR.cur = TR.shoe.pop(); TR.rc += trHiLo(TR.cur); TR.n++; TR.msg = '';
  if(TR.n % 10 === 0) TR.ask = true; sound('flip'); cRenderModal();
  if(TR.ask) setTimeout(function(){ var el = $('trRc'); if(el) el.focus(); }, 30);
}
function trCheck(){
  var a = $('trRc'), b = $('trTc'); if(!a) return; var g = parseInt(a.value, 10), gt = b && b.value!=='' ? parseInt(b.value, 10) : null;
  if(isNaN(g)){ CP.err='Type the running count first.'; cRenderModal(); return; }
  var S = trStats(), tc = TR.rc / trDecksLeft(), tcOk = gt===null || gt===Math.round(tc) || gt===Math.trunc(tc);
  S.cTries++; var ok = g===TR.rc && tcOk; if(ok) S.cRight++; savePref();
  TR.msg = (ok ? 'Right! ' : 'Not quite. ')+'Running count '+(TR.rc>0?'+':'')+TR.rc+', about '+trDecksLeft()+' decks left, true count '+(tc>=0?'+':'')+(Math.round(tc*10)/10)+'.';
  TR.ask = false; CP.err=''; sound(ok?'win':'lose'); cRenderModal();
}
function trQuiz(){
  var d = FE.buildDeck(1); FE.shuffle(d);
  var a = [d.pop(), d.pop()], b = [d.pop(), d.pop()], board = [d.pop(), d.pop(), d.pop(), d.pop(), d.pop()];
  var x = FE.eval7(a.concat(board)), y = FE.eval7(b.concat(board));
  TR.q = {a:a, b:b, board:board, x:x, y:y, ans: x>y ? 'a' : y>x ? 'b' : 'split'}; TR.pick = ''; cRenderModal();
}
function trAnswer(p){
  var Q = TR.q; if(!Q || TR.pick) return; TR.pick = p; var S = trStats(); S.qTries++;
  if(p===Q.ans){ S.qRight++; S.qStreak++; S.qBest = Math.max(S.qBest, S.qStreak); sound('win'); } else { S.qStreak = 0; sound('lose'); }
  savePref(); cRenderModal();
}
function trainHTML(err){
  var S = trStats(), h = '<h3>Practice</h3><div class="plopts"><button class="sbet'+(TR.mode==='count'?' on':'')+'" data-c="trcount">Card counting</button><button class="sbet'+(TR.mode==='quiz'?' on':'')+'" data-c="trquiz">Who wins?</button><button class="sbet'+(TR.mode==='chart'?' on':'')+'" data-c="trchart">Opening chart</button></div>'+err;
  if(TR.mode==='count'){
    if(!TR.shoe.length) trNewShoe();
    h += '<p class="hint">Keep the Hi-Lo running count: 2 to 6 is +1, 7 to 9 is 0, tens, faces and aces are −1. Every 10 cards you’ll be asked for the count. Six decks.</p>';
    h += '<div class="warrow"><div><small>Card '+TR.n+'</small>'+card(TR.cur, {size:'lg'})+'</div></div>';
    if(TR.ask){
      h += '<div class="trask"><label>Running count <input id="trRc" type="number" inputmode="numeric" step="1"></label><label>True count <small>(optional)</small> <input id="trTc" type="number" inputmode="numeric" step="1"></label></div>';
      h += '<div class="cbtns"><button class="btn gold" data-c="trcheck">Check</button></div>';
    } else {
      if(TR.msg) h += '<div class="warmsg">'+esc(TR.msg)+'</div>';
      h += '<div class="cbtns"><button class="btn gold" data-c="trnext">'+(TR.n?'Next card':'Deal')+'</button><button class="btn ghost" data-c="trshoe">New shoe</button></div>';
    }
    h += '<p class="fine">Checks right: '+S.cRight+' of '+S.cTries+'. True count = running count ÷ decks left; we accept it rounded or cut to a whole number.</p>';
  } else if(TR.mode==='chart'){
    h += trChartHTML();
  } else {
    if(!TR.q) trQuiz();
    var Q = TR.q, show = !!TR.pick;
    h += '<p class="hint">Same board, two hands. Who wins at showdown?</p>';
    h += '<div class="trboard">'+Q.board.map(function(c){ return card(c, {size:'sm'}); }).join('')+'</div>';
    h += '<div class="warrow"><div><small>Player A</small><div class="rdpair">'+card(Q.a[0])+card(Q.a[1])+'</div>'+(show?'<small>'+esc(FE.handName(Q.x))+'</small>':'')+'</div><div><small>Player B</small><div class="rdpair">'+card(Q.b[0])+card(Q.b[1])+'</div>'+(show?'<small>'+esc(FE.handName(Q.y))+'</small>':'')+'</div></div>';
    if(!show) h += '<div class="cbtns"><button class="btn gold" data-c="tra">Player A</button><button class="btn gold" data-c="trb">Player B</button><button class="btn ghost" data-c="trsplit">Split pot</button></div>';
    else {
      var why = Q.ans==='split' ? 'Same best five cards, so they split.' : (FE.whyWins(Math.max(Q.x,Q.y), Math.min(Q.x,Q.y)) || 'Player '+Q.ans.toUpperCase()+' has the better five cards.');
      h += '<div class="warmsg">'+(TR.pick===Q.ans?'Right! ':'Not this time. ')+esc(Q.ans==='split'?'Split pot.':'Player '+Q.ans.toUpperCase()+' wins.')+' '+esc(why)+'</div>';
      h += '<div class="cbtns"><button class="btn gold" data-c="trnew">Next hand</button></div>';
    }
    h += '<p class="fine">Right: '+S.qRight+' of '+S.qTries+' · streak '+S.qStreak+' · best '+S.qBest+'.</p>';
  }
  return h + '<div class="cbtns"><button class="btn ghost" data-c="close">Close</button></div>';
}
document.addEventListener('keydown', function(e){ if(e.key==='Enter' && CP.modal==='train' && TR.ask && e.target && (e.target.id==='trRc' || e.target.id==='trTc')){ e.preventDefault(); trCheck(); } });

/* ---------- Pull tabs: five perforated windows, tear each tab to see three symbols ---------- */
var PT = { price:10, t:null, open:[], busy:false };
var PT_SYM = { clover:'🍀', lemon:'🍋', cherry:'🍒', bell:'🔔', star:'⭐', gem:'💎', seven:'<b class="pt7">7</b>' };
function ptDone(){ return PT.t && PT.open.every(function(o){ return o; }); }
function ptSym(k){ var P = window.FELT_PULLTAB; return P ? PT_SYM[P.SYMS[k]] : '?'; }
function pulltabHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, T = PT.t, done = ptDone(), P = window.FELT_PULLTAB;
  var h = '<h3>Pull Tabs</h3><p class="hint">Tear open all five tabs. Three of a kind across one window wins that prize.</p>'+err;
  if(T){
    h += '<div class="ptticket"><div class="pthead">FELT <span>PULL TABS</span><i>'+fmt(T.price)+'</i></div><div class="ptwins">';
    h += T.rows.map(function(r,i){
      var won = done && T.line===i;
      return '<div class="ptwin'+(won?' win':'')+'"><div class="ptsyms">'+r.map(function(k){ return '<span>'+ptSym(k)+'</span>'; }).join('')+'</div>'+
        (PT.open[i] ? '' : '<button class="ptflap" data-pt="'+i+'" aria-label="Tear tab '+(i+1)+'"><span class="ptperf"></span><em>PULL</em></button>')+'</div>';
    }).join('');
    h += '</div>';
    if(P) h += '<div class="ptpay">'+P.SYMS.map(function(s,k){ return '<span>'+PT_SYM[s]+PT_SYM[s]+PT_SYM[s]+' '+fmt(P.MULTS[k]*T.price)+'</span>'; }).reverse().join('')+'</div>';
    h += '</div>';
    h += '<div class="warmsg">'+(done ? (T.win ? 'Winner! Paid '+fmt(T.win)+'.' : 'No winner this time.') : 'Tap a tab to tear it open.')+'</div>';
  }
  if(T && !done){
    h += '<div class="cbtns"><button class="btn gold" data-c="ptall">Open all</button></div>';
  } else {
    var PR = P ? P.PRICES : [10,25,100,500];
    h += '<div class="sbets">'+PR.map(function(b){ return '<button class="sbet'+(PT.price===b?' on':'')+'" data-ptprice="'+b+'"'+(b>bank||PT.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="ptbuy"'+(PT.busy||PT.price>bank?' disabled':'')+'>Buy a ticket · '+fmt(PT.price)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. The ticket is drawn and any win is paid the moment you buy it, so closing the window loses nothing. About 1 ticket in 3 wins something, and about 91 chips of every 100 come back over time.</p>';
  return h;
}
function ptTear(i){
  if(!PT.t) return;
  var all = i==null;
  PT.t.rows.forEach(function(r,k){ if(all || k===i){ if(!PT.open[k]){ var el = document.querySelector('[data-pt="'+k+'"]'); if(el) el.classList.add('torn'); } PT.open[k] = true; } });
  sound('chip');
  if(ptDone()) setTimeout(function(){ sound(PT.t && PT.t.win ? 'win' : 'lose'); cRenderModal(); }, 650);
}
function ptBuy(){
  if(PT.busy) return; PT.busy = true; CP.err=''; cRenderModal();
  cCall('comp.pulltab', {price:PT.price}).then(function(r){
    PT.busy = false; PT.t = r; PT.open = r.rows.map(function(){ return false; });
    if(r.bank!=null && CP.me) CP.me.player.bank = r.bank;
    sound('chip'); cRenderModal();
  }).catch(function(e){ PT.busy=false; CP.err=(e&&e.message)||'Couldn’t buy a ticket.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-pt]'); if(t){ if(!t.classList.contains('torn')) ptTear(+t.getAttribute('data-pt')); return; }
  t = e.target.closest && e.target.closest('[data-ptprice]'); if(!t || PT.busy || (PT.t && !ptDone())) return;
  PT.price = +t.getAttribute('data-ptprice'); cRenderModal();
});

/* ---------- Scratch-offs (idea #113): nine panels, match three amounts to win that amount ---------- */
var SC_PRICES = [100,500,1000];
var SC = { price:100, t:null, open:[], busy:false };
function scDone(){ return SC.t && SC.open.every(function(o){ return o; }); }
function scratchHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, T = SC.t, done = scDone();
  var h = '<h3>Scratch-offs</h3><p class="hint">Scratch all nine panels. Three of the same amount wins that amount. Top prize is 500 times the ticket.</p>'+err;
  if(T){
    h += '<div class="scgrid">'+T.cells.map(function(v,i){
      var win = done && T.win && v===T.win;
      return SC.open[i] ? '<div class="sccell open'+(win?' win':'')+'">'+fmt(v)+'</div>' : '<button class="sccell" data-scr="'+i+'" aria-label="Scratch panel '+(i+1)+'">?</button>';
    }).join('')+'</div>';
    h += '<div class="warmsg">'+(done ? (T.win ? 'Winner! Paid '+fmt(T.win)+'.' : 'No match this time.') : 'Tap a panel to scratch it.')+'</div>';
  }
  if(T && !done){
    h += '<div class="cbtns"><button class="btn gold" data-c="scall">Scratch all</button></div>';
  } else {
    h += '<div class="sbets">'+SC_PRICES.map(function(b){ return '<button class="sbet'+(SC.price===b?' on':'')+'" data-scprice="'+b+'"'+(b>bank||SC.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="scbuy"'+(SC.busy||SC.price>bank?' disabled':'')+'>Buy a ticket · '+fmt(SC.price)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. The ticket is drawn and any win is paid the moment you buy it, so closing the window loses nothing. About 93 chips of every 100 come back over time.</p>';
  return h;
}
function scReveal(i){
  if(!SC.t) return;
  if(i==null) SC.open = SC.open.map(function(){ return true; }); else SC.open[i] = true;
  if(scDone()) sound(SC.t.win ? 'win' : 'lose'); else sound('chip');
  cRenderModal();
}
function scBuy(){
  if(SC.busy) return; SC.busy = true; CP.err=''; cRenderModal();
  cCall('comp.scratch', {price:SC.price}).then(function(r){
    SC.busy = false; SC.t = r; SC.open = r.cells.map(function(){ return false; });
    if(r.bank!=null && CP.me) CP.me.player.bank = r.bank;
    sound('chip'); cRenderModal();
  }).catch(function(e){ SC.busy=false; CP.err=(e&&e.message)||'Couldn’t buy a ticket.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-scr]'); if(t){ scReveal(+t.getAttribute('data-scr')); return; }
  t = e.target.closest && e.target.closest('[data-scprice]'); if(!t || SC.busy || (SC.t && !scDone())) return;
  SC.price = +t.getAttribute('data-scprice'); cRenderModal();
});
