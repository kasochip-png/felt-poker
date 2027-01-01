
/* ================= 3D CASINO LOBBY (first screen) =================
   The casino scene itself is an ES module (/casino.js, three.js) loaded on demand.
   Everything in the casino is competitive: chips come from your saved bank.
   Classic FELT (casual tables, room codes) is a door in the back of the casino. */
var CZ = { online:0, friends:null, ready:false, failed:false, loading:false, sheet:null, sel:null, liveT:null, preview:null, shopTab:'week', meKey:'', tickAt:0, inited:false, intro:false };
var CZ_THEMES = [['lux','Modern Luxury','Dark marble, walnut and warm light'],['vegas','Vegas Floor','Red carpet, gold and chandeliers'],['lounge','Modern Lounge','Bright marble, clean and calm'],['roller','High-Roller Room','Dark wood and brass'],['neon','Neon Night','Glowing lights after dark'],['resort','Sunset Rooftop','Open air, palms and sunset']];
var CZ_PV = {omaha:'Omaha', sng:'Poker tournament'};
function pvOf(r){ return r && r.sng ? 'sng' : r && r.settings && r.settings.omaha ? 'omaha' : ''; }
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

// the house rules in one line: on the loading screen, the sign-in sheet and the menu (and always in the corner of the demo)
function czRules(){ if(window.FELT_SOLO) return 'Free chips only, nothing to buy or cash out'; return 'Ages 13+ · Free chips only, nothing to buy or cash out · <a href="/privacy.html" target="_blank" rel="noopener">Privacy</a>'; }
function czRender(){
  var app = $('app'); if(!app) return;
  if(!$('cz')){
    app.innerHTML = '<div class="cz" id="cz"><div class="czc" id="czc"></div>'+
      '<div class="czload" id="czLoad" style="--t:-'+(performance.now()/1000).toFixed(2)+'s"><div class="czlogo big">FELT</div><div class="czbar"><i></i></div><small>Opening the casino doors…</small><p class="czrules">'+czRules()+'</p></div>'+
      '<header class="czt" id="czTop"></header><div class="cznotice" id="czNotice" style="display:none"></div><div class="czhov" id="czHov"></div><div class="czhint" id="czHint"></div><div class="czfn" id="czFn"></div><button class="cznear" id="czNear" data-cz="near"></button><button class="czprop" id="czProp" data-cz="prop"></button><button class="czprop czprank" id="czPrank" data-fun="throw"></button><button class="czprop czcele" id="czCele" data-fun="cele"></button><button class="czgo" id="czGo" data-cz="go"><kbd>T</kbd><span>Go to</span></button><button class="czgo czrace" id="czRace" data-cz="race">'+ICO.horse+'<span>Bet on horse racing</span></button><div class="czgomenu" id="czGoMenu"></div><div class="czmeet" id="czMeet"></div>'+(czTouch()?'<div class="czstick" id="czStick"><i></i></div>':'')+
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
    try{ C.mount(el, { theme: czTheme(), lite: czLite(), aa: !czLite(), onLookEnd: function(){ if(L.look3d){ look3d(false); if(L.room) renderHeader(L.room); } } }); C.backdrop(room.game, room.code, pvOf(room)); el._game = room.game+room.code; room3dPeople(C, room); room3dLive(room); }catch(e){ console.error(e); room3dOff(); } };
  if(CZ.ready) go();
  else if(!CZ.loading){ CZ.loading = true; import('/casino.js?v=__CZV__').then(function(){ CZ.ready = true; CZ.loading = false; go(); }).catch(function(){ CZ.loading = false; CZ.failed = true; room3dOff(); }); }
}
// Which numbered table did you join? Ask the server for the live tables, then sit at that exact table.
function room3dLive(room){
  var code = room.code;
  fetch('/api/tables').then(function(r){ return r.json(); }).then(function(d){
    var C = window.FELT_CASINO; if(!C || !L.room || L.room.code!==code) return;
    var tables = (d.tables||[]).filter(function(t){ return t.comp && !t.solo; }).map(function(t){ return {comp:true, game:t.game, code:t.code, stakes:t.stakes||0, pv:t.pv||'', on:!!t.on, host:t.host, people:t.people||[], label:cStakes(t.game, t.stakes||0, t.pv).label}; });
    var before = C.tableNum(code); C.setLive({tables:tables, rooms:[]});
    var now = C.tableNum(code);
    if(now && now!==before){ C.backdrop(L.room.game, code, pvOf(L.room)); room3dPeople(C, L.room); }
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
  var side = document.querySelector('.room > .side'), sw = side && side.offsetParent && !isTall() ? side.getBoundingClientRect().width : 0; if(!sw && innerHeight<=520 && innerWidth>innerHeight) sw = 316; if(C.setInset) C.setInset(sw);
  if(C.setLift) C.setLift(!sw && C.chips && C.chips.on && typeof cpSlim==='function' && !cpSlim());
  var box = C.tableBox(); if(!box) return;
  var tall = isTall(), cx = room.game==='poker'?0:box.cx, cz = room.game==='poker'?0:box.cz;
  var cv = document.querySelector('#bg3d canvas'), cr = cv && cv.getBoundingClientRect(); if(!cr || !cr.width) return;
  var prc = {}, els = document.querySelectorAll('#stage .plane > *, #stage .overlay > *');
  var slim = !tall && room.game==='poker' && document.documentElement.classList.contains('bjslim');   // the line with your hand sits bottom left
  for(var k=0;k<els.length;k++){
    var el = els[k], d = el.dataset;
    if(d.lx!=null && d.sx==null){ d.sx = d.sy = 0; d.hy = 1.1; }   // a label that names its own spot on the table
    if(d.sx==null){
      var l = parseFloat(el.style.left), t = parseFloat(el.style.top), inPlane = el.parentNode.classList.contains('plane'), cl = el.classList;
      if(isNaN(l)||isNaN(t)){ if(cl.contains('board')){ l=50; t=47; } else if(cl.contains('pot')){ l=50; t=room.game==='poker'?63:23; } else if(cl.contains('street')){ l=50; t=room.game==='poker'?74:64; } else if(cl.contains('banner')){ l=50; t=66; } else { d.sx='x'; continue; } }
      // seat spots are laid out in table-plane %; overlay items are in stage %, so turn those into plane % first
      var sp = inPlane ? {x:l, y:t} : {x:(l-(tall?5:7))*100/(tall?90:86), y:(t-(tall?7:6))*100/(tall?84:85)};
      d.sx = sp.x; d.sy = sp.y; d.hy = inPlane ? 1.0 : 1.05; d.seat = cl.contains('seat') ? 1 : 0;
    }
    if(d.sx==='x') continue;
    var lc = d.lx!=null ? {x:+d.lx, z:+d.lz} : hud3dLocal(room, box, +d.sx, +d.sy);
    if(+d.seat){ lc.x = cx+(lc.x-cx)*0.74; lc.z = cz+(lc.z-cz)*0.74; }   // name plates sit on the rail in front of each player
    var q = C.tableToScreen(lc.x, +d.hy, lc.z); if(!q) continue;
    // tableToScreen gives % of the 3D view; turn that into % of this element's own box
    var par = el.parentNode, pk = par.className, pr = prc[pk] || (prc[pk] = par.getBoundingClientRect()); if(!pr.width || !pr.height) continue;
    var px = cr.left + q.x*cr.width/100, py = cr.top + q.y*cr.height/100;
    if(+d.seat && q.on && q.x>-20 && q.x<120){ var hw = tall ? 52 : 74; px = Math.max(cr.left+hw, Math.min(cr.right-hw, px)); py = Math.max(cr.top+(tall ? 84 : innerHeight<=520 ? 74 : 96), py); if(slim && px<cr.left+330) py = Math.min(py, cr.bottom-190); }   // a player at the edge keeps their name on the screen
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
  // you, in your own chair (the camera sits just behind it)
  if(mi>=0 && list.length && list[0].sx!=null) list.push({ name: seatLabel(room.seats[mi]), me: true, look: (CP.me && CP.me.look) || null, sx: 0, sz: 0 });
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
    C.mount(host, { theme: czTheme(), lite: czLite(), aa: !czLite(), thirdPerson: true, onStep: function(){ sound('step'); }, onPick: czPick, onTreasure: czTreasure, onPresent: function(k){ if(typeof xmGrab==='function') xmGrab(k); }, onCeleKey: funCele, onHover: czHover, onTick: czTick, onNear: czNear, onRoam: czRoam, onLock: function(on){ CZ.locked = on; czHint(); }, onProp: function(r){ if(r && r.text) setTimeout(function(){ toast(r.text); }, r.delay||0); }, onParkour: czParkour, onPropUse: funPropUse, onPrankKey: funThrow });
    czStickInit();
  }catch(e){ console.error(e); czFail(); return; }
  CZ.meKey = ''; czMe(); czPoll(true); czLobbyInit(); setTimeout(czPkTop, 1500); if(CP.authDone && !CP.me) setTimeout(czNeedName, 300);
  // the doors open once the floor has finished setting itself up (src/batch6.js), so its first second isn't jerky
  var up0 = Date.now(); (function open(){ var l = $('czLoad'); if(!l) return; if(Date.now()-up0 > 60000 || (C.settled && Date.now()-up0 > 250)){ if(typeof fnPaint==='function') fnPaint(); setTimeout(function(){ l.classList.add('gone'); }, typeof FN==='object' && FN.st ? 950 : 0); } else setTimeout(open, 100); })();
  if(!CZ.intro){ CZ.intro = true; var seen = null; try{ seen = localStorage.getItem('felt.czTheme'); }catch(e){}
    if(czGrandDue()) setTimeout(czGrand, 600);
    else if(!seen && !window.FELT_DEMO) setTimeout(function(){ if(czIsOn() && !CP.modal && CP.me){ CZ.sheet = null; CP.modal = 'whatsnew'; cRenderModal(); } }, 700);
    else if(cRef() && !CP.me) setTimeout(function(){ if(czIsOn() && !CZ.sheet){ CZ.sheet='auth'; czSheet(); } }, 700); }
}
// ---------- other players: send where you are, draw where they are ----------
var LOBBYP = {last:'', at:0, on:false};
function czLobbyInit(){
  if(LOBBYP.on || !window.FELT_NET) return; LOBBYP.on = true;
  // who is here comes once and then as changes; where they walk comes as small rows (see server/comp.js)
  var ros = LOBBYP.ros = {}, shown = '', tell = function(){
    var C = window.FELT_CASINO; if(!C || !C.setPeers) return;
    var myId = CP.me && CP.me.player && CP.me.player.id, on = czIsOn();
    shown = on + '|' + (C.room||'') + '|' + myId; LOBBYP.told = Date.now();
    C.setPeers(on ? Object.keys(ros).map(function(i){ return ros[i]; }).filter(function(p){ return p.id !== myId && (p.room||null) === (C.room||null); }) : []);
  };
  FELT_NET.on('lobby.peers', function(list){ Object.keys(ros).forEach(function(i){ delete ros[i]; }); (list||[]).forEach(function(p){ ros[p.i] = p; }); tell(); });
  FELT_NET.on('lobby.who', function(d){ (d.gone||[]).forEach(function(i){ delete ros[i]; }); (d.up||[]).forEach(function(p){ ros[p.i] = p; }); tell(); });
  FELT_NET.on('lobby.mv', function(m){
    var C = window.FELT_CASINO, go = C && C.movePeer && czIsOn();
    [m[1], m[2]||[]].forEach(function(r, far){ for(var j=0;j<r.length;j+=6){ var p = ros[r[j]]; if(!p) continue;
      p.x = r[j+2]/100; p.y = r[j+3]/100; p.z = r[j+4]/100; p.yaw = r[j+5]/100; if(go) C.movePeer(p, m[0]-r[j+1], m[0], !!far); } });
  });
  setInterval(function(){ var C = window.FELT_CASINO, id = CP.me && CP.me.player && CP.me.player.id; if(C && (shown !== czIsOn()+'|'+(C.room||'')+'|'+id || Date.now()-LOBBYP.told > 4000)) tell(); }, 300);
  FELT_NET.on('lobby.emote', function(d){
    var C = window.FELT_CASINO; if(!C || !d || !czIsOn()) return;
    if(d.kind==='drink'){ C.drinkOn6(d.id === (CP.me && CP.me.player && CP.me.player.id) ? 'me' : d.id, d.d); return; }
    if(d.kind==='prop' || d.kind==='prank' || d.kind==='cele'){ funEmote(d); return; }
    var myId = CP.me && CP.me.player && CP.me.player.id, mine = d.id === myId;
    if(!mine && window.FELT_LIVE && FELT_LIVE.blocked(d.id)) return;   // blocked players' waves, words and gifts stay hidden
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
  if(!me.sit && !CZ.sheet && !CP.modal && !PREF.dnd) (C.peers||[]).forEach(function(p){ if(!p.vis || Math.abs((p.y||0)-(me.y||0)) > 1.5) return; var d = Math.hypot(p.x-me.x, p.z-me.z); if(d < bd){ bd = d; best = p; } });
  // stay on the person you walked up to while they're still close (moving players used to flip the bar between people);
  // the moderator's bar holds on longer so a gift reaches someone who keeps walking
  if(MEET.id && !me.sit && !CZ.sheet && !CP.modal && !PREF.dnd){ var cur = (C.peers||[]).filter(function(p){ return p.id===MEET.id && p.vis; })[0];
    if(cur && Math.hypot(cur.x-me.x, cur.z-me.z) < ((CP.me && CP.me.admin) ? 12 : (MEET.open ? 8 : 6)) && Math.abs((cur.y||0)-(me.y||0)) < 2.5) return; }
  var id = best ? best.id : null;
  if(id === MEET.id) return;
  MEET.id = id; MEET.name = best ? best.name : ''; MEET.open = null; czMeetPaint();
}
function czMeetPaint(){
  var el = $('czMeet'); if(!el) return;
  if(!MEET.id){ el.className = 'czmeet'; el.innerHTML = ''; return; }
  var h = '<b>'+esc(MEET.name)+'</b>';
  if(MEET.open==='say') h += ((CP.me && CP.me.admin) ? '<input id="meetSay" maxlength="120" placeholder="Type a message" autocomplete="off" style="width:200px;padding:6px 8px;border-radius:8px;border:1px solid #3a3f48;background:#1b1e24;color:#fff;font:600 13px Inter,system-ui"><button data-meet="sayt">Send</button>' : '')+MEET_SAYS.map(function(x){ return '<button data-meet="say" data-v="'+x[0]+'">'+esc(x[1])+'</button>'; }).join('')+'<button class="ghost" data-meet="back">Back</button>';
  else if(MEET.open==='give'){ var own = CP.me && CP.me.admin;   // the owner gives any amount, no daily cap (server checks it too)
    h += (own ? [500,1000,2500,5000] : [100,1000,10000,50000]).map(function(v){ return '<button data-meet="give" data-v="'+v+'"'+(v>cBank()?' disabled':'')+'>'+fmt(v)+'</button>'; }).join('')+
      (own ? '<input id="meetAmt" type="number" min="10" step="1" inputmode="numeric" placeholder="Any amount" style="width:110px;padding:6px 8px;border-radius:8px;border:1px solid #3a3f48;background:#1b1e24;color:#fff;font:600 13px Inter,system-ui"><button data-meet="givec">Give</button>' : '')+
      '<button class="ghost" data-meet="back">Back</button>'; }
  else if(CP.me && CP.me.admin){   // the owner: one tap gives chips right from the bar (Kason, Dec 18)
    h += [500,1000,2500,5000].map(function(v){ return '<button class="meetgift" data-meet="give" data-v="'+v+'"'+(v>cBank()?' disabled':'')+'>+'+fmt(v)+'</button>'; }).join('')+
      '<button data-meet="giveo">Other…</button><button data-meet="sayo">Say…</button>'; }
  else h += '<button data-meet="wave">Wave</button><button data-meet="sayo">Say…</button><button data-meet="giveo">Give chips</button>'+funMeetBtn();
  el.innerHTML = h; el.className = 'czmeet on';
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-meet]'); if(!b || !MEET.id) return;
  var k = b.getAttribute('data-meet'), v = b.getAttribute('data-v');
  if(k==='sayo'){ MEET.open='say'; czMeetPaint(); return; } if(k==='giveo'){ MEET.open='give'; czMeetPaint(); return; } if(k==='back'){ MEET.open=null; czMeetPaint(); return; }
  if(k==='givec'){ var ai = $('meetAmt'); v = ai ? String(Math.round(+ai.value||0)) : '0'; if(!(+v >= 10)){ toast('Type how many chips to give.'); return; } if(+v > cBank()){ toast('Not enough chips in your bank.'); return; } k = 'give'; }
  var txt = null; if(k==='sayt'){ var si = $('meetSay'); txt = si ? si.value.trim() : ''; if(!txt){ toast('Type a message first.'); return; } k = 'say'; v = ''; }
  if(MEET.busy) return; MEET.busy = true;
  var arg = k==='wave' ? {kind:'wave', to:MEET.id} : k==='say' ? {kind:'say', say:v, text:txt, to:MEET.id} : {kind:'give', to:MEET.id, amount:+v};
  cCall('lobby.act', arg).then(function(r){ MEET.busy=false; MEET.open=null; czMeetPaint(); if(k==='give'){ sound('chips'); toast('You gave '+MEET.name+' '+fmt(+v)+' chips'); if(r && r.bank!=null && CP.me){ CP.me.player.bank = r.bank; czTop(); } } })
    .catch(function(err){ MEET.busy=false; toast((err&&err.message)||'Couldn’t do that.'); });
});
// your own character: the look you wear (or a preview while shopping)
function czMe(force){
  var C = window.FELT_CASINO; if(!C || !CZ.ready) return;
  var look = CZ.sheet==='shop' && CZ.preview ? CZ.preview : (CP.me && CP.me.look) || (window.FELT_SHOP ? FELT_SHOP.defaultLook(MY_ID||'me') : null);
  var name = CP.me ? CP.me.player.name : ((USER && USER.name && USER.name()) || 'You');
  var mod = !!(CP.me && CP.me.admin), key = JSON.stringify(look)+'|'+name+'|'+C.theme+'|'+mod+'|'+((CP.me && CP.me.card)||0)+'|'+((CP.me && CP.me.tro)||'');
  var G = CP.me && CP.me.gifts; if(C.setGifts) C.setGifts({opened: G ? G.opened : [], today: G ? !G.canOpen : true, live: !!(G && G.day>=0)});
  if(C.setDays) C.setDays(CP.me && CP.me.days); if(C.setGold) C.setGold(CP.me && CP.me.gold ? CP.me.gold.n : 0); if(C.setWeek) C.setWeek(CP.me && CP.me.week || 0); if(C.setRoad && CP.me) C.setRoad(CP.me.road||{i:0}); if(window.tpNews) tpNews(CP.me && CP.me.trophies);
  if(C.setTreasure) C.setTreasure(CP.me && CP.me.treasure);
  if(C.setWins && CP.me && CP.me.wins) C.setWins(CP.me.wins);
  if(!force && key===CZ.meKey) return; CZ.meKey = key; C.setMe(look, name, mod, (CP.me && CP.me.card)||0, CP.me && CP.me.tro);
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
    var tables = list.filter(function(t){ return t.comp && !t.solo; }).map(function(t){ var S = cStakes(t.game, t.stakes||0, t.pv); return {comp:true, game:t.game, code:t.code, stakes:t.stakes||0, pv:t.pv||'', on:!!t.on, host:t.host, people:t.people||[], label:S.label}; });
    if(window.FELT_CASINO && czIsOn()) window.FELT_CASINO.setLive({tables:tables, rooms:rooms});
  }).catch(function(){});
  CZ.liveT = setTimeout(czPoll, 7000);
  return pr;
}
// a friend just sat down at a competitive table: show who and where, with a button to go sit with them
var CZFN = null, czFnT = null;
if(window.FELT_NET) window.FELT_NET.on('comp.prk', function(d){ if(!d || !CP.me) return; CP.me.prk = d.prk; CP.prk = d; if(L.room) renderDock(L.room); if(d.up){ setTimeout(function(){ toast('New poker rank: '+FE.RANKS[d.rank][0]+'! +'+fmt(d.up)+' chips'); sound('win', 100); confetti(); }, 1200); } });
// your poker rank as a medal with a bar to the next one
function prkHTML(move){
  var p = (CP.me && CP.me.prk) || 0, k = FE.rankAt(p), R = FE.RANKS[k], N = FE.RANKS[k+1], pc = N ? Math.round((p-R[1])/(N[1]-R[1])*100) : 100;
  return '<div class="prk" style="--rk:'+R[3]+'"><i>'+R[0].charAt(0)+'</i><div><b>'+R[0]+(move ? ' <em class="'+(move>0?'up':'')+'">'+(move>0?'+':'')+move+'</em>' : '')+'</b><div class="bar"><i style="width:'+pc+'%"></i></div><small>'+(N ? (N[1]-p)+' points to '+N[0]+', +'+fmt(N[2])+' chips' : 'The top rank')+'</small></div></div>';
}
// the wishing well (src/wish6.js): the chip flies first, the answer comes when it hits the water
function czWish(){
  var C = window.FELT_CASINO, r = null, hit = false; if(!C || !C.wish || !CP.me) return; if(ngBank() < 100){ toast('You need 100 chips to make a wish.'); return; }
  function done(){ if(!r || !hit) return; CP.me.player.bank = r.bank; czTop(); if(r.win || r.box){ C.wishWon(); sound('win', 150); } if(r.box && CP.me.pass) CP.me.pass.boxes = r.boxes; toast(r.box ? 'Your wish came true: a Lucky Box!' : r.win ? 'Your wish came true! +'+fmt(r.win) : ['Splash. Maybe next time.','The Lady smiles. Try again?','Plop. Keep wishing.'][r.n%3]); }
  if(!C.wish(function(){ hit = true; sound('chip'); done(); })) return;
  cCall('comp.wish', {}).then(function(x){ r = x; done(); }).catch(function(e){ toast(e && e.message || 'Try again.'); });
}
// the chip shower (src/shower6.js): what it says while you run for the chips, and the claim at the end
window.czShower = function(k, n, left, id){
  if(k==='catch') sound('chip'); if(k==='start') sound('win', 50);
  if(k!=='end'){ FN.say = n ? 'Caught <b class="cgold">'+n+'</b> \u00b7 +'+fmt(n*FELT_GAMES.SHOWER.pay) : 'Chip shower! Walk into the chips'; FN.sayT = Date.now() + Math.max(2500, n ? 2500 : 6000); fnPaint(); return; }
  if(!n) return; cCall('comp.shower', {id:id, n:n}).then(function(r){ if(CP.me) CP.me.player.bank = r.bank; toast('You caught '+r.n+' chip'+(r.n===1?'':'s')+': +'+fmt(r.pay)); sound('win', 100); czTop(); }).catch(function(e){ toast(e && e.message || 'The shower is over.'); });
};
// the Game of the Week: double XP all week, chips for the 25th round (server: weekTick)
if(window.FELT_NET) window.FELT_NET.on('comp.week', function(d){
  if(!d || !CP.me) return; CP.me.week = d.n; var C = window.FELT_CASINO; if(C && C.setWeek) C.setWeek(d.n); var nm = FELT_GAMES.WEEKGAME.name[d.game];
  if(d.won){ toast('Game of the Week done: +'+fmt(d.pay)+' chips! Double XP goes on until Monday.', 6000); sound('win', 200); cCall('comp.me').then(cGotMe).then(czTop).catch(function(){}); }
  else if(d.n===1) toast(nm+' is the Game of the Week: double XP. Play '+d.need+' rounds for '+fmt(d.pay)+' chips.', 5000); else if(d.n%5===0) toast('Game of the Week: '+d.n+' of '+d.need);
});
// the golden game of the hour: a round there counts, the fifth earns a Lucky Box (server: goldTick)
if(window.FELT_NET) window.FELT_NET.on('comp.gold', function(d){
  if(!d || !CP.me) return; CP.me.gold = {h:d.h, n:d.n}; if(d.won && CP.me.pass && d.boxes) CP.me.pass.boxes = d.boxes;
  var C = window.FELT_CASINO; if(C && C.setGold) C.setGold(d.n);
  if(d.won){ toast('Golden game done! You won a Lucky Box. Open it in your FELT Pass.'); sound('win', 200); } else if(d.n===1) toast('Golden game: 1 of '+d.need+'. Finish '+d.need+' rounds for a Lucky Box.');
});
function goldTip(ud){ var C = window.FELT_CASINO; if(!C || !C.goldIs || !C.goldIs(ud)) return ''; var n = C.goldAt ? C.goldAt.n : 0; return n>=5 ? '' : ' · Golden game: '+(5-n)+' more round'+(n===4?'':'s')+' for a Lucky Box'; }
if(window.FELT_NET) window.FELT_NET.on('comp.friendsat', function(d){
  if(!d || !d.name || !d.code) return;
  var game = CZ_PV[d.pv]||CZ_NAMES[d.game]||'a table';
  if(!czIsOn() || L.screen==='room' || !$('czFn')){ toast(d.name+' just sat down at '+game+'. Open the casino to join.'); return; }
  // the table shows up in the live list once your friend's screen has loaded it, so look again for its number a few times
  var tries = 0, show = function(){
    var C = window.FELT_CASINO, n = C && C.tableNum ? C.tableNum(d.code) : null;
    CZFN = {d:d, where:(n?'Table '+n+' · ':'')+game+' · '+cStakes(d.game, d.stakes||0, d.pv).label}; czFnPaint();
    if(!n && ++tries < 4) setTimeout(function(){ if(CZFN && CZFN.d===d) czPoll().then(show); }, 2000);
  };
  sound('chip'); czPoll().then(show);
  clearTimeout(czFnT); czFnT = setTimeout(function(){ CZFN = null; czFnPaint(); }, 16000);
});
function czFnPaint(){
  var el = $('czFn'); if(!el) return;
  if(!CZFN){ el.className = 'czfn'; return; }
  el.innerHTML = '<span class="czfn-av">'+esc(CZFN.d.name.charAt(0).toUpperCase())+'</span><div class="czfn-t"><span><b>'+esc(CZFN.d.name)+'</b> '+esc(CZFN.what||'sat down')+'</span><small>'+esc(CZFN.where)+'</small></div><button class="btn gold" data-cz="fnjoin">Join</button><button class="czfn-x" data-cz="fnx" aria-label="Dismiss">✕</button>';
  el.className = 'czfn on';
}
function czFnJoin(){
  if(!CZFN) return; var d = CZFN.d, go = CZFN.go; CZFN = null; czFnPaint(); if(go){ go(); return; }
  czPick({kind:'table', game:d.game, code:d.code, stakes:d.stakes||0, host:d.name});
}
function czTick(){ var t = Date.now(); if(t - CZ.tickAt > 55){ CZ.tickAt = t; sound('chip'); } }
function czHover(ud){
  var el = $('czHov'); if(!el) return;
  if(!ud || CZ.sheet || CZ.near){ el.className='czhov'; el.innerHTML=''; return; }   // one prompt at a time: the near card wins
  el.innerHTML = esc(czWhat(ud)); el.className='czhov on';
}
function czWhat(ud){ var w = czWhat0(ud), g = ud ? goldTip(ud) : ''; return g ? w.replace(/( · tap to (join|play))?$/, g+'$1') : w; }
function czWhat0(ud){
  if(ud.kind==='invite') return 'Invite friends · +'+fmt(((CP.me&&CP.me.refer)||{}).bonus||2500)+' chips each';
  if(ud.kind==='wheel') return 'Grand Wheel · free chips every 4 hours';
  if(ud.kind==='shop') return 'Boutique · characters, hats and props';
  if(ud.kind==='classic' && ud.portal) return 'Portal to '+PORTALS[ud.portal].name+' · '+PORTALS[ud.portal].what;
  if(ud.kind==='classic') return 'Classic FELT · casual tables and room codes';
  if(ud.kind==='lift6') return 'Glass lift \u00b7 pick a level';
  if(ud.kind==='wish') return 'Wishing well \u00b7 100 chips';
  if(ud.kind==='juke') return 'Jukebox · next song';
  if(ud.kind==='private') return 'Private room · play with friends';
  if(ud.kind==='door') return 'Join this private room';
  if(ud.kind==='axe') return 'Axe throwing · free, earns Pass XP';
  if(ud.kind==='archery') return 'Archery · free, earns Pass XP';
  if(ud.kind==='darts') return 'Darts · free, earns Pass XP';
  if(ud.kind==='leaders') return 'Top players this season';
  if(ud.kind==='days') return CP.me && CP.me.days && !CP.me.days.ready ? 'Daily chests \u00b7 the next one opens at midnight Central' : 'Daily chests \u00b7 open today\u2019s, free';
  if(ud.kind==='goal') return window.FELT_DEMO ? 'Weekly goal \u00b7 every table hand adds chips' : 'Community goal \u00b7 what everyone is playing for';
  if(ud.kind==='bar') return ud.roof ? 'The roof bar · drinks that do something' : 'The bar · drinks that do something';
  if(ud.kind==='ph') return ud.ph==='lift' ? 'The lift \u00b7 back down to the casino' : 'Grand piano \u00b7 play a tune';
  if(ud.tub) return 'Hot tub \u00b7 hop in';
  if(ud.kind==='seat') return 'Sofa · sit down and hang out';
  if(ud.kind==='tree'||ud.kind==='gifts') return 'Holiday tree · open today’s present';
  if(ud.kind==='lounge') return 'The lounge';
  if(ud.kind==='pass') return 'FELT Pass';
  if(ud.game==='slots') return 'Slots';
  if(ud.game==='roulette') return 'Roulette';
  if(ud.game==='craps') return 'Craps';
  if(ud.kind==='cardgame'){ var cg = CG_LIST.filter(function(g){ return g[0]===ud.game; })[0]; return cg ? cg[1]+' · '+cg[2] : 'Card game'; }
  if(ud.kind==='ng' && typeof NG_NAMES!=='undefined') return NG_NAMES[ud.game]+' · '+NG_BLURB[ud.game];
  var n = CZ_PV[ud.pv]||CZ_NAMES[ud.game]||'Table', t = (ud.num ? 'Table '+ud.num+' · ' : '')+(ud.hi ? 'High Limit ' : '')+n;
  // a live table: its stakes, how full it is and which friends are sitting there
  if(ud.code){
    var S = ud.stakes!=null && (ud.game==='poker'||ud.game==='blackjack'||ud.game==='inbetween') ? cStakes(ud.game, ud.stakes, ud.pv).label : '';
    var fr = ((CZ.friends && CZ.friends.friends) || []).filter(function(f){ return f.at && f.at.code===ud.code; }).map(function(f){ return f.name; });
    return t+(S?' · '+S:'')+(ud.nseat ? ' · '+(ud.taken||0)+' of '+ud.nseat+' seated' : '')+(fr.length ? ' · '+fr.slice(0,2).join(' & ')+(fr.length>2?' +'+(fr.length-2):'')+' here' : '')+' · tap to join';
  }
  return t+(ud.hi ? (ud.game==='blackjack' ? ' · 5K min bet and up' : ' · blinds 2.5K/5K and 5K/10K') : '')+' · tap to play';
}
// open-world walking: the casino tells us when we start walking and what we're standing next to
function czRoam(on){ if(on===false){ CZ.roam=false; czHint(); return; } if(CZ.sheet && CZ.sheet!=='auth'){ czBack(); } CZ.roam = true; czHint(); }
function czNear(ud){
  CZ.near = ud; if(ud) czHover(null); var el = $('czNear'); if(!el) return;
  if(!ud || CZ.sheet || CP.modal){ el.className='cznear'; return; }
  var GG = CP.me && CP.me.gifts, what = ud.kind==='wish' ? 'Make a wish' : ud.kind==='juke' ? 'Next song' : ud.kind==='ph' ? (ud.ph==='lift' ? 'Ride down to the casino' : 'Play the piano') : ud.kind==='seat' ? (ud.tub===2 ? 'Float in the pool' : ud.label==='LOUNGER' ? 'Lie back' : ud.tub ? 'Hop in the hot tub' : 'Sit down') : ud.kind==='invite' ? 'Invite friends · +'+fmt(((CP.me&&CP.me.refer)||{}).bonus||2500)+' each' : ud.kind==='gifts' ? (GG && GG.day<0 ? 'Holiday gifts unlock Monday' : 'Open a holiday gift') : ud.kind==='wheel' ? 'Spin the Grand Wheel' : ud.kind==='shop' ? 'Open the Shop' : ud.kind==='classic' ? (ud.portal ? 'Step through to '+PORTALS[ud.portal].name : 'Go to Classic FELT') : ud.kind==='door'||ud.kind==='private' ? 'Enter '+(ud.label||'the room') : ud.kind==='ng' && ud.game==='bank' ? 'Open the Chip Bank' : ud.kind==='ng' && ud.game==='stocks' ? 'Trade stocks' : ud.kind==='ng' && ud.game==='sports' ? 'Bet on sports' : ud.kind==='ng' && typeof NG_NAMES!=='undefined' ? (/^(card|auction|statue|cars|pets|studio)$/.test(ud.game) ? 'Visit '+NG_NAMES[ud.game].replace(/^The /, 'the ').replace(/^(Hall|Auction|Pet|Sky)/, 'the $1') : ud.game==='rain' ? 'Make it rain' : ud.game==='trophy' ? 'Open your Trophy Case' : 'Play '+NG_NAMES[ud.game]) : 'Play '+(CZ_NAMES[ud.game]||(ud.game==='roulette'?'Roulette':ud.game==='slots'?'Slots':ud.game==='craps'?'Craps':ud.kind==='axe'?'Axe Throwing':ud.kind==='archery'?'Archery':ud.kind==='darts'?'Darts':ud.kind==='chess'?'Chess':''));
  if(ud.kind==='days') what = CP.me && CP.me.days && !CP.me.days.ready ? 'When is the next chest?' : 'Open your Daily Chest'; else if(ud.kind==='cardgame') what = 'Play '+(CG_LIST.filter(function(g){ return g[0]===ud.game; })[0]||[0,'cards'])[1]; else if(ud.kind==='kart') what = 'Race go-karts'; else if(ud.kind==='leaders') what = 'See the top players'; else if(ud.kind==='bar') what = 'Get a free drink'; else if(ud.kind==='boss') what = rdOn() ? 'Play '+rdBoss().name : 'Take on '+rdBoss().name; else if(ud.kind==='road') what = rdBoss() ? (rdI() ? 'Find the next boss' : 'Meet the first boss') : 'Your statue'; else if(ud.kind==='beg') what = 'Ask for chips'; else if(what==='Play ') what = 'Take a look'; what = what.replace(/^Play The (Penthouse|Sign Shop)$/, 'Visit the $1').replace('Play The ', 'Play the ').replace('Play Slot T', 'Join the Slot T').replace('CHILL ROOM', 'Chill Room');
  // Quick Sit card: at a card table, show the table, its stakes and open seats right in the prompt
  if(ud.kind==='table' && /^(poker|blackjack|inbetween)$/.test(ud.game||'')){
    var parts = czWhat(ud).replace(/ · tap to (join|play)$/, '').split(' · '), title = parts.slice(0, 2).join(' · '), sub = parts.slice(2);
    if(ud.nseat){ var open = Math.max(0, ud.nseat - (ud.taken||0)); sub.push(open ? open+' open seat'+(open>1?'s':'') : 'Full · watch or try another'); }
    el.innerHTML = '<span class="qs"><b>'+esc(title)+'</b>'+(sub.length?'<small>'+esc(sub.join(' · '))+'</small>':'')+'</span><span class="qsgo">'+(czTouch()?'':'<kbd>E</kbd>')+'Sit down</span>'; el.className='cznear on qscard'; return;
  }
  el.innerHTML = (czTouch()?'':'<kbd>E</kbd>')+esc(what.replace('Play Bingo Hall', 'Play Bingo')+goldTip(ud)); el.className='cznear on';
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
// golden chips hidden around the casino: walking into one picks it up
function czTreasure(i){
  var C = window.FELT_CASINO; if(!CP.me){ if(C) C.treasureTaken(i, false); return; }
  cCall('comp.treasure', {i:i}).then(function(r){
    if(C) C.treasureTaken(i, true); sound('win');
    if(CP.me){ CP.me.player.bank = r.bank; var T = CP.me.treasure; if(T){ T.found = (T.found||[]).concat(i); } }
    toast('Golden chip! +'+fmt(r.pay)+' chips · '+r.found+' of '+r.of+' found today'); czTop();
  }).catch(function(){ if(C) C.treasureTaken(i, true); });
}
/* ---------- earning chips: one place that lists every free way to get chips (Kason: make it clearer) ---------- */
ICO.plus = ICO.plus || '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
ICO.horse = ICO.horse || '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 21v-5l-2-3 3-5 4-1 2-4 1 3 4 2 2 4-2 1-3-2-1 3 2 4v3"/><path d="M14 8h.01"/></svg>';
function czErrHTML(msg){ return '<div class="err">'+esc(msg)+(CP.me && /enough chips/i.test(msg) ? ' <button class="lnk" data-cz="earn">Earn free chips</button>' : '')+'</div>'; }
/* ---------- ads (src/ads.js): off unless a company is switched on ---------- */
function adQuiet(){   // nothing at stake: not in a seat, no bet down, no spin or race running
  if(L.room || (typeof NG!=='undefined' && (NG.busy || (NG.cr.mine && NG.cr.st && NG.cr.mine.id===NG.cr.st.id && !NG.cr.paid && NG.cr.st.phase!=='end'))) || CP.busy) return false;
  return !(window.FELT_KART && FELT_KART.on);
}
function adBreak(spot){ if(typeof FN==='object' && FN.st) return; if(window.FeltAds && FeltAds.can('break')) setTimeout(function(){ if(FeltAds.can('break')) FeltAds.show('break', spot); }, 900); }
function adReward(){
  if(!FeltAds.can('reward')) return; var tok;
  cCall('comp.adstart', {}).then(function(r){ tok = r.token; return FeltAds.show('reward', 'free-chips'); }).then(function(r){
    if(r.status!=='complete') return toast(r.status==='dismissed' ? 'The ad was closed early, so no chips this time.' : 'No ad right now. Try again later.');
    return cCall('comp.adclaim', { token:tok }).then(function(q){ toast('+'+fmt(q.pay)+' chips. Thanks for watching!'); return cCall('comp.me').then(cGotMe); });
  }).catch(function(e){ toast((e && e.message) || 'No ad right now.'); }).then(function(){ czRender(); });
}
if(window.FeltAds) FeltAds.init({
  quiet: adQuiet,
  mute: function(on){ if(on){ if(!(AC && AC.state==='running')) return false; AC.suspend(); return true; } if(AC && AC.resume) AC.resume(); },
  pause: function(on){ CZ.adOn = on; if(on) window.dispatchEvent(new Event('blur')); }
});
function czEarn(){
  if(CP.modal){ CP.modal = null; cRenderModal(); }
  if(!CP.me){ CZ.sel=null; CZ.sheet='auth'; CP.err=''; czRender(); return; }
  var C = window.FELT_CASINO; if(CZ.sheet==='shop' && C) C.focusShop(false);
  CZ.sheet='earn'; CP.err=''; czRender();
}
function czRaceOpen(){
  if(CZ.sheet){ CZ.sheet=null; czRender(); }
  if(CP.modal){ CP.modal = null; if(typeof cRenderModal==='function') cRenderModal(); }
  if(!CP.me){ CZ.sheet='auth'; czRender(); return; }
  if(typeof ngOpen==='function') ngOpen('race');
}
function czEarnHTML(){
  var M = CP.me, h = '<div class="czkick">Free chips</div><h3>Ways to earn chips</h3>';
  h += '<p class="hint">Chips are never sold. Every one of these is free, and you can do them any time you’re low.</p>';
  var rows = '', CH = M.challenges, left = CH ? CH.ids.length - CH.done.length : 0;
  rows += lxRow('data-cz="chal"', ICO.bolt, 'Daily challenges', left ? left+' left today · up to <b class="cgold">'+fmt(czChalLeft())+'</b> chips' : 'All done today · 3 new ones at midnight', null, left?'lx-hot':null);
  if(M.trophies && window.tpCount) rows += lxRow('data-cz="trophies"', ICO.trophy, 'Trophy Case', tpCount(M.trophies));
  if(M.days) rows += lxRow('data-cz="days"', ICO.gift, 'Daily chest', M.days.ready ? '<b class="cgold">'+fmt(M.days.pay[M.days.n % 7])+' chips</b> waiting by the entrance' : 'Opened today · the next one holds '+fmt(M.days.pay[M.days.n % 7]), null, M.days.ready?'lx-hot':null);
  var ns = cNextSpin(), fsp = (M.pass && M.pass.spins) || 0;
  rows += lxRow('data-cz="wheel"', ICO.wheel, 'Grand Wheel', ns<=0 ? '<b class="cgold">Free spin ready now</b>' : 'Free spin every 4 hours · next in '+cDur(ns)+(fsp?' · '+fsp+' Pass spin'+(fsp>1?'s':'')+' ready':''), null, ns<=0||fsp?'lx-hot':null);
  var CB = M.comeback || {};
  rows += lxRow('data-cz="darts" data-m="darts"', ICO.trophy, 'Comeback quest', CB.active ? 'Play '+Math.max(0,(CB.need||3)-(CB.n||0))+' more round'+((CB.need||3)-(CB.n||0)===1?'':'s')+' of darts, axes or archery for <b class="cgold">'+fmt(CB.chips||2500)+'</b>' : 'Running low? 3 rounds of darts, axes or archery pay '+fmt(CB.chips||2500), null, CB.active?'lx-hot':null);
  var TR = M.treasure, tf = TR ? (TR.found||[]).length : 0, tn = TR ? (TR.spots||[]).length : 3;
  rows += lxRow('data-cz="back"', ICO.chip, 'Golden chips', tf>=tn ? 'You found all '+tn+' today · new ones hide at midnight' : (tn-tf)+' still hidden on the floor today · '+fmt((TR&&TR.pay)||250)+' each. Walk around and click the glowing chips.');
  var PS = M.pass, claim = 0; if(PS){ for(var k=0;k<PS.level;k++) if(PS.claimed.indexOf(k)<0) claim++; }
  if(M.adPay && window.FeltAds && FeltAds.can('reward')) rows += lxRow('data-cz="adwatch"', ICO.bolt, 'Watch a short ad', '+'+fmt(M.adPay)+' chips when it finishes');
  rows += lxRow('data-cz="pass"', ICO.crown, 'FELT Pass rewards', claim ? '<b class="cgold">'+claim+' reward'+(claim>1?'s':'')+' to claim</b> · chips, free spins and lucky boxes' : 'Level up just by playing · tiers pay chips, free spins and lucky boxes', null, claim?'lx-hot':null);
  rows += lxRow('data-c="invite"', ICO.gift, 'Invite friends', '+'+fmt(((M.refer||{}).bonus)||2500)+' chips for each friend who joins with your code');
  if(M.first) rows += lxRow('data-fn="replay"', ICO.chip, 'Replay the opening', 'Three darts, one card game, then the lights come on');
  rows += lxRow('data-cz="goto" data-k="arcade"', ICO.dice, 'Free arcade games', 'Darts, axes, archery, Chip Tower and Chip Shuffle · free to play, earn Pass XP');
  rows += lxRow('data-cz="race"', ICO.horse, 'Horse racing', 'A new race every minute · pick a horse and grow your stack');
  return h + '<div class="lx-list">'+rows+'</div><div class="cbtns"><button class="btn ghost" data-cz="back">Back to the floor</button></div>';
}
// quick travel: a short list of places; picking one puts you right there
var CZ_GO = [['boss','Next boss'],['golden','Golden game'],['week','Game of the Week'],['dance','Dance floor'],['wish','Wishing well'],['roof','The Rooftop'],['level1','Level 1 \u00b7 Casino floor'],['level2','Level 2 \u00b7 Table games'],['level3','Level 3 \u00b7 Game gallery'],['level4','Level 4 \u00b7 Sky Lounge'],['blastoff','Blast Off'],['days','Daily Chests'],['trophy','Trophy Case'],['leaders','Leaderboard podium'],['cards','Card Pit'],['speedway','Go-kart Speedway'],['skyrun','Sky Run terrace'],['sports','Sportsbook'],['stocks','Stock market'],['bank','Chip Bank'],['race','Horse racing'],['rain','Make It Rain'],['card','The Card Room'],['auction','Auction House'],['statue','Hall of Gold'],['sign','The Sign Shop'],['pent','The Penthouse'],['show','The Big Spin'],['tour','Slot Tournament'],['duel','Darts Duel'],['cars','The Showroom'],['pets','The Pet Shop'],['studio','Sky Studio'],['air','Air Hockey'],['pool','Pool'],['light','Stop the Light'],['hoops','Hoops'],['roller','Ring Roll'],['shoot','Target Shootout'],['liar','Liar\u2019s Dice'],['moles','Mole Mania'],['pusher','Coin Falls'],['claw','The Claw'],['bingo','Bingo Hall'],['plinko','Plinko'],['keno','Keno'],['mines','Mines'],['tower','Tower Climb'],['dice','Dice'],['dragontiger','Dragon Tiger'],['mstud','Mississippi Stud'],['six','Money Wheel'],['hilo','Hi-Lo'],['vpoker','Draw Poker'],['scratch','Scratch-Offs'],['toss','Chip Shuffle'],['chess','Chess Lounge'],['beg','Give Me Money board'],['holdem',"Hold'em"],['omaha','Omaha'],['sng','Poker tournament'],['blackjack','Blackjack'],['inbetween','In-Between'],['highlimit','High Limit'],['slots','Slots'],['roulette','Roulette'],['craps','Craps'],['wheel','Grand Wheel'],['bar','The bar'],['chill','Chill Rooms'],['arcade','Chip Tower'],['darts','Darts'],['axe','Axe throwing'],['archery','Archery'],['shop','Shop'],['lounge','Lounge'],['track','Race track window']];
function czGoMenu(open){
  var m = $('czGoMenu'), C = window.FELT_CASINO; if(!m) return; var on = open==null ? !m.classList.contains('on') : open;
  if(on){
    CZ.mapL = (C && C.level6) || 0;
    m.innerHTML = '<div class="czmaptop"><b>Map</b><div class="czmaplv">'+(C && C.levelNames || []).map(function(n, i){ return '<button data-l="'+i+'"><i>'+(i+1)+'</i>'+esc(n)+'</button>'; }).join('')+'</div></div><div class="czmapbox" id="czMapBox"><canvas id="czMapCv"></canvas><div id="czMapPins"></div></div><div class="czmapkey"><i class="me"></i>You<i class="fr"></i>Friends<i class="pl"></i>Players<span>Tap a name, or any spot on the floor, to go there</span></div><details><summary>All places</summary><div class="czgolist">'+CZ_GO.concat(!window.FELT_SOLO || window.FELT_LINKS ? Object.keys(PORTALS).map(function(k){ return [k, 'Portal to '+PORTALS[k].name]; }) : []).map(function(g){ return '<button data-cz="goto" data-k="'+g[0]+'">'+esc(g[1])+'</button>'; }).join('')+'</div></details>';
    m.className = 'czgomenu on'; clearInterval(CZ.mapT); czMapLevel(CZ.mapL); CZ.mapT = setInterval(czMapDraw, 600);
    m.querySelector('.czmaplv').addEventListener('click', function(e){ var b = e.target.closest('button'); if(b){ sound('chip'); czMapLevel(+b.dataset.l); } });
    $('czMapBox').addEventListener('click', function(e){ var p = e.target.closest('[data-pin]'); if(p){ if(p.dataset.key==='speedway') czGoTo('speedway'); else czMapGone(C.mapGo(+p.dataset.pin)); return; }
      var r = $('czMapCv').getBoundingClientRect(), q = czMapInv((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if(C.mapSpot(CZ.mapL, q[0], q[1])) czMapGone(true); }); return; }
  clearInterval(CZ.mapT); m.className = 'czgomenu';
}
function czMapGone(ok){ czGoMenu(false); if(!ok) return; var f = $('czFlash'); if(!f){ f = document.createElement('div'); f.id='czFlash'; f.className='czflash'; document.body.appendChild(f); } f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); sound('flip'); czHint(); }
// the plan (a photo, src/map6.js) lies on its side on a wide screen, doors on the left, and stands up on a phone, doors at the bottom
function czMapTall(){ return innerWidth < 700 && innerHeight > innerWidth; }
function czMapAt(x, z){ var M = window.FELT_CASINO.MAP6, a = (x - M.x0) / (M.x1 - M.x0), b = (z - M.z0) / (M.z1 - M.z0); return czMapTall() ? [a, b] : [1 - b, a]; }
function czMapInv(u, v){ var M = window.FELT_CASINO.MAP6, a = czMapTall() ? u : v, b = czMapTall() ? v : 1 - u; return [M.x0 + a * (M.x1 - M.x0), M.z0 + b * (M.z1 - M.z0)]; }
function czMapName(u){
  var g = u.game, k = u.kind; if(k==='table') return (u.hi ? 'High Limit ' : '')+({poker:"Hold'em", blackjack:'Blackjack', inbetween:'In-Between', craps:'Craps', roulette:'Roulette', slots:'Slots'}[g]||'');
  if(k==='ng') return {crash:'Blast Off', stocks:'Stock Exchange', sports:'Sportsbook', bank:'Chip Bank', race:'Horse Racing', vslot:'Themed Slots', six:'Money Wheel'}[g] || NG_NAMES[g] || '';
  if(k==='cardgame') return 'Card Pit'; if(u.portal) return PORTALS[u.portal].name; return {wheel:'Grand Wheel', bar:'The Bar', darts:'Darts', axe:'Axe Throwing', archery:'Archery', leaders:'Leaderboard', days:'Daily Chests', goal:window.FELT_DEMO ? 'Weekly Goal' : 'Community Goal', shop:'Boutique', chess:'Chess Lounge', lift6:'Lift', 'private':'Chill Rooms', beg:'Give Me Money'}[k] || '';
}
var CZ_PIN1 = ['Blast Off','Grand Wheel','Chip Bank','Stock Exchange','Sportsbook','Slots','Card Pit',"Hold'em",'Blackjack','Horse Racing','Speedway','Boutique','Roulette','Craps','Leaderboard','Chess Lounge','Rarefy','Sunlap'];
function czMapLevel(l){
  var C = window.FELT_CASINO, box = $('czMapBox'), cv = $('czMapCv'); if(!C || !box) return; CZ.mapL = l;
  document.querySelectorAll('.czmaplv button').forEach(function(b){ b.className = +b.dataset.l===l ? 'on' : ''; });
  var tall = czMapTall(), M = C.MAP6; cv.width = tall ? M.h : M.w; cv.height = tall ? M.w : M.h; box.classList.toggle('tall', tall); box.classList.add('load'); $('czMapPins').innerHTML = '';
  C.mapShot(l, function(){ if($('czMapBox')!==box || CZ.mapL!==l) return; box.classList.remove('load'); czMapDraw(); czMapPins(); });
}
function czMapPins(){
  var C = window.FELT_CASINO, box = $('czMapPins'), cv = $('czMapCv'); if(!box) return; var W = cv.clientWidth, H = cv.clientHeight, G = [];
  C.mapPins().forEach(function(p){ if(p.l !== CZ.mapL || Math.abs(p.x) > 49 || p.z > 159) return; var n = czMapName(p.u); if(!n) return; var c = G.filter(function(q){ return q.n===n && Math.hypot(q.x/q.c - p.x, q.z/q.c - p.z) < (/^(Slots|Chill Rooms|Chip Bank|Sportsbook)$/.test(n)?30:14); })[0];
    if(c){ c.x += p.x; c.z += p.z; c.c++; } else G.push({n:n, x:p.x, z:p.z, c:1, i:p.i}); });   // neighbours of the same kind share one name
  if(CZ.mapL===0) G.push({n:'Speedway', x:46, z:60.5, c:1, i:0, key:'speedway'});
  var pr = function(q){ var k = CZ_PIN1.indexOf(q.n); return k<0 ? 50 : k; }; G.sort(function(a, b){ return pr(a) - pr(b); });
  var used = [], h = ''; G.forEach(function(q){ var a = czMapAt(q.x/q.c, q.z/q.c), x = a[0]*W, y = a[1]*H, w = q.n.length*(W<500?5.6:6.4)+14, hh = 19, at = null;
    [[0,0],[0,-20],[0,20],[w*.5+8,0],[-w*.5-8,0],[0,-38],[0,38]].some(function(o){ var X = Math.max(w/2+2, Math.min(W-w/2-2, x+o[0])), Y = Math.max(hh/2+2, Math.min(H-hh/2-2, y+o[1])); if(used.every(function(u){ return Math.abs(u[0]-X) > (u[2]+w)/2+2 || Math.abs(u[1]-Y) > hh+1; })){ at = [X, Y]; return true; } return false; });
    if(at) used.push([at[0], at[1], w]);
    h += '<button class="'+(at ? (pr(q)<7?'big':'') : 'dot')+'" data-pin="'+q.i+'"'+(q.key?' data-key="'+q.key+'"':'')+' title="'+esc(q.n)+'" style="left:'+(at?at[0]:x).toFixed(0)+'px;top:'+(at?at[1]:y).toFixed(0)+'px">'+(at?esc(q.n):'')+'</button>'; });
  box.innerHTML = h;
}
function czMapDraw(){
  var cv = $('czMapCv'), C = window.FELT_CASINO; if(!cv || !C){ clearInterval(CZ.mapT); return; } var pic = C.MAP6.pics[CZ.mapL]; if(!pic) return;
  var g = cv.getContext('2d'), W = cv.width, H = cv.height, u = W / (cv.clientWidth || W); g.setTransform(1,0,0,1,0,0); if(czMapTall()){ g.translate(0, H); g.rotate(-Math.PI/2); } g.drawImage(pic, 0, 0); g.setTransform(1,0,0,1,0,0);
  var fr = {}; ((CZ.friends && CZ.friends.friends) || []).forEach(function(f){ fr[f.name] = 1; }); (C.friends || []).forEach(function(n){ fr[n] = 1; });
  var dot = function(x, z, r, col){ var a = czMapAt(x, z); g.beginPath(); g.arc(a[0]*W, a[1]*H, r*u, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 1.5*u; g.strokeStyle = '#000a'; g.stroke(); return a; };
  (C.peers||[]).forEach(function(p){ if(!p.vis || Math.round((p.y||0)/6)!==CZ.mapL) return; var f = fr[p.name], a = dot(p.x, p.z, f ? 5 : 3.5, f ? '#5fe6d6' : '#fff'); if(f){ g.fillStyle = '#5fe6d6'; g.font = '800 '+11*u+'px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(p.name, a[0]*W, a[1]*H-9*u); } });
  var me = C.pos; if(me && (C.level6||0)===CZ.mapL){ var a = dot(me.x, me.z, 6, '#ffd34a'); g.strokeStyle = '#ffd34a'; g.lineWidth = 2*u; g.globalAlpha = .5 + .5*Math.sin(Date.now()/300); g.beginPath(); g.arc(a[0]*W, a[1]*H, 12*u, 0, 7); g.stroke(); g.globalAlpha = 1; }
}
// the glass lift: four buttons, then the ride (src/gallery6.js)
function czLift(ud){
  var C = window.FELT_CASINO, d = $('czLift'); if(C && C.goHome) C.goHome(); if(!d){ d = document.createElement('div'); d.id = 'czLift'; d.className = 'czlift'; document.body.appendChild(d);
    d.addEventListener('click', function(e){ var b = e.target.closest('button'); d.classList.remove('on'); if(b && b.dataset.l) setTimeout(function(){ window.FELT_CASINO.ride6(+d.dataset.car, +b.dataset.l); }, 30); }); }
  d.dataset.car = ud.car || 0; d.innerHTML = C.levelNames.map(function(n, i){ return '<button data-l="'+i+'"'+(i===(ud.lvl||0)?' disabled':'')+'><b>'+(i+1)+'</b>'+esc(n)+'</button>'; }).reverse().join('')+'<button class="x">Stay here</button>'; d.classList.add('on');
}
function czGoTo(k){
  var C = window.FELT_CASINO; czGoMenu(false); if(!C || !C.goTo) return;
  if(k==='roof'){ if(C.room!=='roof'){ if(!CP.me) toast('One moment, still loading.'); else phGo('roof'); } return; }   // a lift ride, not a walk (src/roof6.js)
  if(C.goTo(k)){ var f = $('czFlash'); if(!f){ f = document.createElement('div'); f.id='czFlash'; f.className='czflash'; document.body.appendChild(f); } f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); sound('flip'); czHint(); }
}
function czGoPaint(){ var el = $('czGo'); if(!el) return; var on = !(CZ.sheet || CP.modal) && !!(window.FELT_CASINO && window.FELT_CASINO.v5); el.className = 'czgo'+(on?' on':''); if(!on) czGoMenu(false); var rb = $('czRace'); if(rb) rb.className = 'czgo czrace'+(on && CP.me?' on':''); }
function czPropPaint(){
  czGoPaint();
  var el = $('czProp'); if(!el) return;
  var id = CP.me && CP.me.look && CP.me.look.hand, it = id && window.FELT_SHOP.BY[id];
  funPrankPaint();
  if(CZ.sheet || CP.modal || !CP.me){ el.className = 'czprop'; return; }
  if(!it){ var g = ICO.s_hand+'<span>Get props</span>'; if(el._h!==g){ el._h = g; el.innerHTML = g; } el.className = 'czprop on get'; return; }
  var h = (czTouch()?'':'<kbd>F</kbd>')+ICO.s_hand+'<span>'+esc(it.verb||'Use')+'</span>';
  if(el._h!==h){ el._h = h; el.innerHTML = h; } el.className = 'czprop on';
}
// take a glass off the bar: the server says yes, then the whole room sees what it does
function czDrink(k){
  if(CZ.pour) return; CZ.pour = true; var C = window.FELT_CASINO, d = C.drinks6.filter(function(x){ return x.k===k; })[0];
  cCall('lobby.act', {kind:'drink', d:k}).then(function(r){ CZ.pour = false; if(r && r.bank!=null && CP.me){ CP.me.player.bank = r.bank; czTop(); } sound(d.cost ? 'chips' : 'chip'); toast(d.name+': '+d.does+' for '+(d.ms>100000 ? '3 minutes' : '90 seconds')); setTimeout(function(){ if(CZ.sheet==='bar'){ CZ.sheet = null; czRender(); C.goHome(); } }, 900); })
    .catch(function(e){ CZ.pour = false; CP.err = (e&&e.message)||'Try again.'; czRender(); });
}
function czHint(){
  czPropPaint();
  var el = $('czHint'); if(!el) return;
  if(CZ.sheet || CP.modal || CZ.dayOn){ el.className='czhint'; return; }
  el.className='czhint on';
  if(CZ.roam){ if(czTouch() || !CP.me){ el.className='czhint'; return; } if(!CZ.hint0) CZ.hint0 = Date.now(); if(Date.now() - CZ.hint0 > 20000){ el.className='czhint'; return; } if(!CZ.hintT) CZ.hintT = setTimeout(function(){ czHint(); }, 20500); el.innerHTML = CZ.locked ? '<b>W A S D</b> move · <b>Space</b> jump · mouse looks · <b>E</b> or click to play · <b>Esc</b> frees the mouse' : 'Click the floor to look around with the mouse · <b>W A S D</b> to move · <b>Space</b> jumps'; el.className='czhint on'+(CZ.locked?' dim':''); return; }
  el.innerHTML = CP.me ? (czTouch()?'Tap a table or use the stick to walk':'Tap a table, or walk with <b>W A S D</b>') : 'Tap anywhere to play · earn chips with daily challenges and free mini-games';
}
var CZ_MAP_ICO = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>';
function czTop(){
  czPropPaint(); czNoticePaint();
  var el = $('czTop'); if(!el) return;
  var fr = CP.me ? (CP.me.freq||0) : 0;
  var h = '<div class="czlogo">FELT</div><button class="czlive" data-cz="friends" title="Players online and your friends"><i class="livedot"></i><b id="czOnline">'+(CZ.online?fmt(CZ.online):'–')+'</b><span>online</span><span class="czsep"></span>'+ICO.users+(fr?'<i class="czbadge">'+fr+'</i>':'')+'</button><div class="sp"></div>';
  if(CP.me){
    // calm HUD (Kason's spec): who you are and your chips on the left, at most a few quiet icons on the right.
    // Invite, Shop and the rest live in the Menu; a gold dot on the Menu says something is waiting there.
    var ns = cNextSpin(), PS = CP.me.pass, claimable = 0, bank = CP.me.player.bank;
    if(PS) for(var k=0;k<PS.level;k++) if(PS.claimed.indexOf(k)<0) claimable++;
    h = '<div class="czlogo">FELT</div><button class="czpill" data-cz="wheel" title="Your bank">'+ICO.chip+'<b>'+fmt(bank)+'</b>'+(ns<=0?'<i class="czdot" title="Free spin ready"></i>':'')+'</button>';
    var CB = CP.me.comeback;
    if(CB && CB.active) h += '<button class="czbtn ic earn" data-cz="earn" title="Earn free chips" aria-label="Earn free chips">'+ICO.plus+'</button>';
    else if(bank < 5000) h += '<button class="czbtn earn" data-cz="earn" title="Ways to earn free chips">'+ICO.plus+'<span>Earn chips</span></button>';
    else h += '<button class="czbtn ic earn" data-cz="earn" title="Earn free chips" aria-label="Earn free chips">'+ICO.plus+'</button>';
    if(PS){ var pc = PS.pct||0; h += '<button class="czbtn pass" data-cz="pass" title="FELT Pass: play to level up and unlock rewards"><span class="pslv">'+(PS.level>=(PS.tiers||50)?'MAX':'Lv '+(PS.level+1))+'</span><i class="psbar"><i style="width:'+(PS.level>=(PS.tiers||50)?100:pc)+'%"></i></i>'+((claimable||PS.boxes||PS.spins||PS.bonus)?'<i class="czdot"></i>':'')+'</button>'; }
    h += '<div class="sp"></div>';
    if(CB && CB.active) h += '<button class="czbtn cmb" data-cz="darts" data-m="darts" title="Out of chips? Play '+CB.need+' free rounds of darts, axes or archery for '+fmt(CB.chips)+' chips">'+ICO.chip+'<span>Comeback '+CB.n+'/'+CB.need+'</span></button>';
    if(!window.FELT_SOLO) h += '<button class="czbtn lbl" data-cz="friends" title="Players online and your friends" aria-label="Players online">'+ICO.users+'<span><b id="czOnline">'+fmt(CZ.online||1)+'</b> online</span>'+(fr?'<i class="czdot"></i>':'')+'</button>';
    if(window.FELT_CASINO && window.FELT_CASINO.v5) h += '<button class="czbtn lbl" id="czMap" data-cz="go" title="Map: go anywhere (T)" aria-label="Map">'+CZ_MAP_ICO+'<span>Map</span></button>';
  } else h += '<button class="czbtn gold" data-cz="signin">Sign in</button>';
  var menuDot = czUpdNew() || (CP.me && ((CP.me.freq||0) > 0));
  h += '<button class="czbtn lbl" data-cz="menu" aria-label="Menu">'+ICO.menu+'<span>Menu</span>'+(menuDot?'<i class="czdot"></i>':'')+'</button>';
  if(el._h!==h){ el._h = h; el.innerHTML = h; }
}

/* ---------- picking things in the casino ---------- */
// guests walking the floor: lots when it's quiet, fewer as real players come in
// guests on the floor: a busy casino when only a few friends are on, thinning out as real players fill it (about 120 down to 30)
function czCrowdFor(n){ n = Math.max(1, n||1); var c = Math.max(10, Math.min(60, 64 - n*3)); return czLite() ? Math.min(c, 35) : c; }   // calmer floor (Kason: a little chaotic): 1 online 60 guests, 10: 34, 18+: 10
// one panel at a time: going straight from one game to another puts the first one away
function czPick(ud){
  var was = CP.modal; if(ud.kind!=='chess' && ud.kind!=='seat' && typeof CHS!=='undefined' && CHS.open) chClose();
  czPickOpen(ud);
  if(CZ.sheet && was && CP.modal===was){ var sh = CZ.sheet; CP.modal = null; cRenderModal(); CZ.sheet = sh; CZ.sel = ud; czRender(); }   // closing the old one clears the panel, so put the new one back
  if(ud.kind==='chess' && CP.modal){ CP.modal = null; cRenderModal(); chFocus(); }
  if(!CZ.sheet) czSheet();
}
// today's chest: the server says what was in it, the chest opens in front of you, then you are back on your feet
function czDays(){
  CZ.sheet=null; czHint(); var C = window.FELT_CASINO, back = function(){ CZ.dayOn=false; if(C && C.goHome) C.goHome(); };
  if(CZ.dayOn) return; CZ.dayOn = true; czHint();
  if(!CP.me){ toast('Sign in first. Your chest will wait here.'); CZ.sheet='auth'; CP.err=''; czRender(); CZ.dayOn=false; return; }
  if(CP.me.days && !CP.me.days.ready){ toast('You opened today\u2019s chest. The next one opens at midnight Central.'); setTimeout(back, 2200); return; }
  cCall('comp.days', {}).then(function(r){
    var fin = function(){ cGotMe(r.me); toast('+'+fmt(r.pay)+' chips!'+(r.extra ? ' And +'+fmt(r.extra)+' for '+r.n+' chests opened!' : '')+' Tomorrow\u2019s chest holds '+fmt(r.me.days.pay[r.n % 7])+'.'); setTimeout(back, 900); };
    setTimeout(function(){ sound('win'); }, 600); if(C && C.openDay) C.openDay(r.i, fin); else fin();
  }).catch(function(e){ toast((e && e.message) || 'The chest is stuck. Try again.'); back(); });
}
// nothing opened, so give the walking keys back (after ms, if there is something to watch first)
function czFree(ms){ czHint(); setTimeout(function(){ var C = window.FELT_CASINO; if(C && C.goHome && !CZ.sheet && !CP.modal && czIsOn()) C.goHome(); }, ms); }
function czPickOpen(ud){
  if(ud.kind==='seat'){ czHover(null); czHint(); return; }   // sitting on a sofa: nothing to open, move to get up
  if(ud.kind==='ph'){ czHover(null); czHint(); var CP6 = window.FELT_CASINO; if(CP6 && CP6.goHome && ud.ph!=='lift') CP6.goHome(); phUse(ud.ph); return; }
  CZ.sel = ud; czHover(null);
  var C = window.FELT_CASINO; if(C) C.hold();
  if(ud.kind==='classic' && ud.portal){ czPortal(ud.portal); return; }
  if(ud.kind==='classic'){ czClassic(); return; }
  if(ud.kind==='door'){ joinRoom(ud.code); return; }
  if((ud.kind==='private' || ud.kind==='invite') && window.FELT_DEMO){ czClassic(); return; }
  if(ud.kind==='private'){ L.view='host'; L.createGame = L.createGame||'poker'; FORM.listed=false; renderLanding(); return; }
  if(ud.kind==='kart'){ CZ.sheet=null; czHint(); ktOpen(); return; }
  if(ud.kind==='lift6'){ czLift(ud); return; }
  if(ud.kind==='hrlift'){ CZ.sheet=null; czHint(); if(C && C.goHome) C.goHome(); setTimeout(function(){ czGoTo('highlimit'); }, 60); return; }   // the High Roller lift: straight up to the High Limit salon   // the Speedway doors (src/kart-ui.js)
  if(ud.kind==='juke'){ jukePress(); czFree(0); return; }
  if(ud.kind==='wish'){ czWish(); czFree(2600); return; }
  if(ud.kind==='boss'){ rdPress(); return; }
  if(ud.kind==='road'){ rdPlinth(); return; }
  if(ud.kind==='days'){ czDays(); return; }   // seven real chests by the entrance (src/days6.js)
  if(ud.kind==='goal'){ CZ.sheet=null; czHint(); if(window.FELT_LIVE) FELT_LIVE.open(); return; }   // the glass tower by the entrance (src/goal6.js)
  if(ud.kind==='leaders'){ CZ.sheet=null; CP.modal='leaders'; CP.leaders=null; cRenderModal(); czHint(); cCall('comp.leaders').then(function(r){ CP.leaders=r.leaders||[]; cRenderModal(); czLeadScreen(CP.leaders); }).catch(function(){ CP.leaders=[]; cRenderModal(); }); return; }
  if(!CP.me){ CZ.sheet='auth'; CP.err=''; czRender(); return; }
  if(ud.kind==='invite'){ CP.modal='invite'; CP.err=''; cRenderModal(); czHint(); return; }
  if(ud.kind==='gifts' && C && C.v5){ CZ.gift = null; CP.err=''; C.treeFocus(true); czGiftArt(); CZ.sheet='tree'; czRender(); return; }
  if(ud.kind==='gift'){ czTreeGift(ud.i); return; }
  if(ud.kind==='board'){ czBoard(); return; }
  if(ud.kind==='bar'){ CZ.sheet='bar'; CP.err=''; czRender(); return; }
  if(ud.kind==='drink'){ if(CZ.sheet==='bar') czDrink(ud.d); else if(window.FELT_CASINO) FELT_CASINO.goTo('bar'); return; }
  if(ud.kind==='darts'||ud.kind==='axe'||ud.kind==='archery'){ czDarts(ud.kind); return; }
  if(ud.kind==='gifts'){ CZ.gift = null; CP.err=''; CP.modal='gifts'; cRenderModal(); czHint(); czGiftArt(); return; }
  if(ud.kind==='wheel'){ CZ.sheet='wheel'; CP.spin=null; czRender(); return; }
  if(ud.kind==='shop'){ czShop(); return; }
  if(ud.game==='slots'){ CZ.sheet=null; SL.fun=false; SL.res=null; var Cs = window.FELT_CASINO; SL.d3 = !!(Cs && Cs.slotFocus && Cs.slotFocus(ud)); if(SL.d3 && Cs.slotTheme) SL.theme = Cs.slotTheme(ud) || SL.theme; if(!SL.bet) SL.bet = 10; if(SL.d3 && Cs.slotChips) Cs.slotChips({onBet:slChipBet, onAct:tbPlatePress, sound:sound}); CP.modal='slots'; CP.err=''; cRenderModal(); czHint(); return; }
  if(ud.game==='craps'){ CZ.sheet=null; crOpen(false); czHint(); return; }
  if(ud.kind==='cardgame'){ CZ.sheet=null; czHint(); var cb = document.createElement('button'); cb.setAttribute('data-c', ud.game); cb.style.display='none'; document.body.appendChild(cb); cb.click(); cb.remove(); if(CP.me && CP.modal===ud.game && cp3dOpen(ud.game)) cRenderModal(); return; }
  if(ud.kind==='ng'){ ngOpen(ud.game, ud.theme, ud); return; }
  if(ud.kind==='chess'){ CZ.sheet=null; czHint(); chOpen(ud.board); return; }
  if(ud.kind==='beg'){ CZ.sheet=null; czHint(); begOpen(); return; }
  if(ud.game==='roulette'){ CZ.sheet=null; RLT.fun=false; RLT.res=null; var C3 = window.FELT_CASINO; RLT.dock = !!(C3 && C3.rlReady && C3.rlFocus(true)); RLT.d3 = !!(RLT.dock && C3.chips && C3.chips.open('roulette', {onBet: rl3dBet, onAct: tbPlatePress, sound: sound}, {acts: function(i){ return { x: i ? 2.3 : 1.72, z: 1.08, w: 0.54, d: 0.24 }; }})); RLT.board = false; CP.modal='roulette'; CP.err=''; cRenderModal(); czHint(); return; }
  if(ud.pv==='sng' && ud.on){ ud = Object.assign({}, ud, {code:null}); CZ.sel = ud; }   // that one is already running: open a new one
  CF.game = ud.game; CF.buyin = 0; if(ud.code && ud.stakes!=null) CF.stakes = ud.stakes; else if(CF.stakes==null) CF.stakes = 0;
  CZ.sheet = 'game'; CP.err=''; czRender();
}
function czBack(){
  if(CZ.gate && !CP.me && CZ.sheet==='auth') return;
  var wasShop = CZ.sheet==='shop'; CZ.roam = false;
  CZ.sheet = null; CZ.sel = null; CZ.preview = null; CP.err=''; CP.spin = (CP.spin && CP.spin.going) ? CP.spin : null;
  var C = window.FELT_CASINO; if(C) C.goHome();
  czRender();
}
// cRenderModal calls this when a modal closes while the casino is showing
function czModalClosed(){ cp3dClose(); if(SL.d3){ var Csl = window.FELT_CASINO; if(Csl && Csl.chips && Csl.chips.game==='slots') Csl.chips.close(); if(Csl && Csl.slotFocus) Csl.slotFocus(null); SL.d3 = false; } if(CRP.d3){ var Cr = window.FELT_CASINO; if(Cr && Cr.crFocus) Cr.crFocus(false); CRP.d3 = false; } if(RLT.d3){ var Cx = window.FELT_CASINO; if(Cx && Cx.chips) Cx.chips.close(); if(Cx && Cx.rlFocus) Cx.rlFocus(false); } RLT.d3 = false; RLT.dock = false; if(czIsOn() && !CZ.sheet){ var C = window.FELT_CASINO; if(C) C.goHome(); czHint(); } }
// Dec 18 and 25: the portals to Kason's other games. Same tab, so it feels like walking through; both games have a portal back.
var PORTALS = { rarefy: { name: 'Rarefy', what: 'the rare-answer trivia game', url: 'https://playrarefy.onrender.com/play/?from=felt' }, sunlap: { name: 'Sunlap', what: 'a new race track every day', url: 'https://playsunlap.onrender.com/play/?from=felt' } };
function czPortal(id){ if(window.FELT_DEMO && !window.FELT_LINKS) return toast('This portal opens in the full multiplayer game.'); var C = window.FELT_CASINO; try{ if(C) C.hold(); }catch(e){} var v = document.createElement('div'); v.className='czportal '+id; document.body.appendChild(v); setTimeout(function(){ location.href = PORTALS[id].url; }, 650); }
function czClassic(){ if(window.FELT_DEMO){ toast(window.FELT_SOLO ? 'Private tables open here when multiplayer arrives.' : 'Private tables and room codes are part of the full multiplayer game.'); var Cd = window.FELT_CASINO; if(Cd && Cd.goHome) Cd.goHome(); return; } CZ.sheet=null; L.view='home'; var C = window.FELT_CASINO; if(C) C.unmount(); clearTimeout(CZ.liveT); renderLanding(); window.scrollTo(0,0); }
function czShop(){ CZ.sheet='shop'; CZ.preview = JSON.parse(JSON.stringify(CP.me.look||{})); var C = window.FELT_CASINO; if(C) C.focusShop(true); czRender(); }

/* ---------- the side sheet ---------- */
function czSheet(){
  if(CZ.sheet==='auth' && typeof demoWait==='function' && demoWait()) CZ.sheet = null;
  var el = $('czSheet'); if(!el) return;
  var s = CZ.sheet; if(window.FELT_CASINO && window.FELT_CASINO.wheelFocus && !!CZ.whF !== (s==='wheel')){ CZ.whF = s==='wheel'; window.FELT_CASINO.wheelFocus(CZ.whF); }
  if(s!=='darts' && window.FELT_CASINO && window.FELT_CASINO.throwing) window.FELT_CASINO.throwAt(null);
  var czr = $('cz'); if(czr) czr.classList.toggle('sheet-open', !!s);
  if(!s){ el.className='czsheet'; el.innerHTML=''; el._h=''; czHint(); return; }
  var err = CP.err ? czErrHTML(CP.err) : '';
  var h = '<button class="czx" data-cz="back" aria-label="Close">✕</button>';
  if(s==='auth'){
    var back = czAuthMode()==='back'; if(CZ.gate) h = '';
    if(CZ.gate) h += '<div class="gate-logo">FELT</div><div class="gate-kick">New accounts · Season 1</div><div class="gate-new"><b>Accounts are rebuilt from the ground up.</b> Players are now saved for good, this device signs you in by itself, and your name plus 4-digit code works on any device.</div>';
    h += '<h3>'+(back?'Welcome back':'Who’s playing?')+'</h3>';
    h += '<div class="cztabs" role="tablist"><button type="button" class="'+(back?'':'on')+'" data-cz="amode" data-m="new">New player</button><button type="button" class="'+(back?'on':'')+'" data-cz="amode" data-m="back">I have a player</button></div>';
    h += '<p class="hint">'+(back?'Start typing your name and tap it, then enter your 4-digit code. This device remembers you after that.':'Pick a name everyone at the table will see, and a 4-digit code for signing in on another device. This device remembers you, so you only do this once. You start with 0 chips and earn your stack: daily challenges, free mini-games upstairs and golden chips all pay.')+'</p>'+err;
    if(cRef()) h += '<div class="cinv">'+ICO.gift+'<span><b>'+esc(cRef())+'</b> invited you. Play 10 hands to get a <b>+500</b> chip bonus.</span></div>';
    h += '<form id="czAuth" class="cauth"><div class="fld"><label for="cName">Player name</label><input id="cName" maxlength="16" autocomplete="'+(back?'off':'username')+'" autocapitalize="off" value="'+esc(czLastName()||(back?'':(USER&&USER.name&&USER.name())||''))+'">'+(back?'<div class="cnames" id="cNames"></div>':'')+'</div>';
    h += '<div class="fld"><label for="cPin">4-digit code</label><input id="cPin" type="password" '+'inputmode="numeric" maxlength="32"'+' autocomplete="'+(back?'current-password':'new-password')+'"></div>';
    if(!back && !cRef()) h += '<details class="lx-refd"><summary class="lx-ref">Got an invite code from a friend? <b>Add it</b></summary><div class="fld"><label for="cRef">Invite code (your friend’s player name)</label><input id="cRef" maxlength="16" autocomplete="off" autocapitalize="off" placeholder="Optional"></div></details>';
    h += '<div class="cbtns"><button class="btn gold" data-cz="'+(back?'login':'signup')+'" type="submit"'+(CP.busy?' disabled':'')+'>'+(CP.busy?'One sec…':back?'Sign in':'Create player')+'</button></div></form>';
    h += '<p class="fine">Don’t reuse a code from anything important.</p><p class="czrules">'+czRules()+'</p>';
  } else if(s==='earn'){
    h += czEarnHTML();
  } else if(s==='chal'){
    h += czChalHTML(true);
    h += '<div class="cbtns"><button class="btn ghost" data-cz="back">Done</button></div>';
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
    h += '<h3>Tap a glass</h3>'+err+'<p class="hint">Every drink does something to you. All free, except Liquid Gold.</p><details class="barmenu"><summary>Show buttons</summary>';
    (window.FELT_CASINO ? FELT_CASINO.drinks6 : []).forEach(function(d){ h += '<button class="btn ghost" data-cz="drink" data-d="'+d.k+'">'+d.name+' <small>'+(d.cost ? fmt(d.cost)+' chips' : d.does)+'</small></button>'; });
    h += '</details>';
  } else if(s==='game'){
    var ud = CZ.sel||{}, g = CF.game, p = CP.me.player, pv = CF.pv = g==='poker' ? ud.pv||'' : '', sg = pv==='sng', n = sg ? C_SNG.length : g==='poker' ? C_POKER.length : g==='inbetween' ? C_IB.length : C_BJ.length; if(CF.stakes>=n) CF.stakes=0;
    // the High Limit salon upstairs plays poker at 100/200 and up and blackjack at 250 and up; the floor tables play below that
    var HIK = (g==='poker'||g==='blackjack') && window.FELT_CASINO && window.FELT_CASINO.v5 && !sg ? 7 : 0, k0 = 0, k1 = n;
    if(HIK && !ud.code){ if(ud.hi){ k0 = Math.min(HIK, n-1); } else { k1 = Math.min(HIK, n); } if(CF.stakes<k0) CF.stakes=k0; if(CF.stakes>=k1) CF.stakes=k1-1; }
    var S = cStakes(g, CF.stakes, pv);
    if(!CF.buyin || CF.buyin<S.minBuy || CF.buyin>S.maxBuy) CF.buyin = Math.min(S.def, Math.max(S.minBuy, Math.min(S.maxBuy, p.bank)));
    h += (ud.code ? '<div class="czkick"><span class="livedot"></span> Live table</div>' : '')+'<h3>'+(CZ_PV[pv]||CZ_NAMES[g])+'</h3>'+err;
    if(pv==='omaha') h += '<p class="hint">Four cards each. Your hand is always <b>two of yours plus three from the table</b>. The most you can bet is the pot.</p>';
    if(sg) h += '<p class="hint">Six players, one entry, 1,500 tournament chips each. Blinds go up every 4 hands. Last one standing wins <b class="cgold">'+fmt(FE.sngPrize({sng:{fee:S.minBuy,n:6}},1))+'</b>, second gets <b class="cgold">'+fmt(FE.sngPrize({sng:{fee:S.minBuy,n:6}},2))+'</b>.</p>'+prkHTML(0);
    if(ud.code && sg) h += '<p class="hint">Join '+esc(ud.host||'the players')+'. It starts when the seats fill up.</p>';
    else if(ud.code) h += '<p class="hint">Sit with '+esc(ud.host||'the players')+' at <b>'+esc(S.label)+'</b>. Whatever you have when you leave goes back to your bank.</p>';
    else {
      h += '<div class="fld"><label for="czStakes">'+(sg?'Entry':'Stakes')+'</label><select id="czStakes">';
      for(var k=k0;k<k1;k++){ var Sk = cStakes(g,k,pv); h += '<option value="'+k+'"'+(k===CF.stakes?' selected':'')+(Sk.minBuy>p.bank?' disabled':'')+'>'+Sk.label+'</option>'; }
      h += '</select></div>';
      if(HIK && !pv) h += '<p class="hint">'+(ud.hi ? 'High Limit salon: executive tables for the biggest stakes in the house.' : 'Want bigger stakes? Press Map, then High Limit.')+'</p>';
    }
    var can = p.bank >= S.minBuy;
    if(!sg) h += '<div class="fld"><label for="czBuy">Bring <b class="cgold" id="czBuyV">'+fmt(CF.buyin)+'</b> <span class="dim">of '+fmt(S.minBuy)+'–'+fmt(S.maxBuy)+'</span></label><input id="czBuy" type="range" min="'+S.minBuy+'" max="'+Math.max(S.minBuy, Math.min(S.maxBuy, p.bank))+'" step="'+(S.minBuy/20)+'" value="'+CF.buyin+'"'+(can?'':' disabled')+'></div>';
    if(!can) h += '<p class="hint">You need '+fmt(S.minBuy)+' chips for '+(sg?'this entry. Pick a smaller one':'these stakes. Pick lower stakes')+', or <button class="lnk" data-cz="earn">earn free chips</button>.</p>';
    h += '<div class="cbtns"><button class="btn gold" data-cz="'+(ud.code?'sit':'play')+'"'+(can&&!CP.busy?'':' disabled')+'>'+(CP.busy?'Finding a seat…':sg?'Enter for '+fmt(S.minBuy):ud.code?'Sit down':'Play now')+'</button>'+(ud.code||window.FELT_DEMO?'':'<button class="btn ghost" data-cz="solo"'+(can&&!CP.busy?'':' disabled')+'>Solo vs bots</button>')+'</div>';
    if(!ud.code) h += (window.FELT_DEMO ? '<p class="fine">'+(window.FELT_SOLO ? 'The other seats are house players.' : 'This is the single-player demo, so the other seats are house players.')+'</p>' : '<p class="fine">Play now seats you with other players at these stakes, or opens a table they can join.</p>');
  } else if(s==='wheel'){
    var ns = cNextSpin(), sp = CP.spin;
    h += '<h3>Grand Wheel</h3>'+err;
    if(sp && sp.done) h += (sp.sup>1?'<div class="czsuper">Super Spin ×'+sp.sup+'! '+fmt(sp.base)+' became '+fmt(sp.prize)+'.</div>':'')+'<div class="cbig cgold">+'+fmt(sp.prize)+' chips!</div><p class="hint" style="text-align:center">Bank: '+fmt(cBank())+'</p>';
    else if(sp && sp.going) h += '<p class="hint czspin">Spinning…</p>';
    else if(ns>0) h += '<p class="hint">Next free spin in <b>'+cDur(ns)+'</b>. If you ever go broke, the wheel is ready right away.</p>';
    else h += '<p class="hint">Your free spin is ready. One every 4 hours, and a daily bonus that grows with your streak'+(CP.me.streak>1?' (you’re on a <b>'+CP.me.streak+'-day</b> streak)':'')+'.</p>';
    if(!(sp && sp.going) && CP.me.superIn) h += '<p class="hint">'+(CP.me.superIn===1?'Your next timed spin is a <b>Super Spin</b>: the prize is multiplied 2x to 5x.':'Every 5th timed spin is a Super Spin (2x to 5x). '+CP.me.superIn+' to go.')+'</p>';
    var fsp = (CP.me.pass && CP.me.pass.spins) || 0;
    if(fsp && !(sp && sp.going)) h += '<p class="hint">You have <b>'+fsp+' free spin'+(fsp>1?'s':'')+'</b> from the FELT Pass. Use them any time.</p>';
    h += '<div class="cbtns">'+(!(sp && (sp.going||sp.done)) && ns<=0 ? '<button class="btn gold" data-cz="spin">Spin the wheel</button>' : '')+(!(sp && sp.going) && fsp && (ns>0 || (sp && sp.done)) ? '<button class="btn gold" data-cz="fspin">Use a free spin ('+fsp+')</button>' : '')+(sp && sp.done ? '<button class="btn ghost" data-cz="back">Nice!</button>' : '')+'</div>';
  } else if(s==='shop'){
    h += czShopHTML(err);
  } else if(s==='menu'){
    h += czMenuHTML();
  } else if(s==='friends'){
    h += czFriendsHTML(err);
  } else if(s==='board'){
    h += czBoardHTML();
  } else if(s==='updates'){
    h += czUpdatesHTML()+'<div class="cbtns"><button class="btn ghost" data-cz="menu">Back to menu</button></div>';
  } else if(s==='bug'){
    h += '<h3>Report a bug</h3><p class="hint">What happened, and what were you doing? We read every report.</p>'+err;
    h += '<textarea id="czBug" class="czbug" maxlength="1500" rows="6" placeholder="Example: I sat at blackjack table 3 and my cards never showed up."></textarea>';
    h += '<div class="cbtns"><button class="btn gold" data-cz="bugsend"'+(CZ.bugBusy?' disabled':'')+'>'+(CZ.bugBusy?'Sending…':'Send report')+'</button><button class="btn ghost" data-cz="menu">Back to menu</button></div>';
  } else if(s==='limit'){   // idea #208: self-set daily loss limit (server enforced)
    var LM = CZ.lim || {}, pendTxt = LM.pend ? (LM.pend.n ? 'Changes to '+fmt(LM.pend.n) : 'Turns off')+' on '+new Date(LM.pend.at).toLocaleString([], {weekday:'short', hour:'numeric', minute:'2-digit'})+'.' : '';
    h += '<h3>Daily loss limit</h3><p class="hint">Stop yourself from losing more than this many chips in one day (midnight to midnight, Central time). Lowering it works right away. Raising it or turning it off takes 24 hours, so a bad night can’t talk you out of it.</p>'+err;
    if(LM.n) h += '<p class="czlimnow">Your limit: <b>'+fmt(LM.n)+'</b> · down today: <b>'+fmt(LM.down||0)+'</b> · left today: <b>'+fmt(LM.left==null?LM.n:LM.left)+'</b></p>';
    else if(CZ.lim) h += '<p class="czlimnow">No limit set.</p>';
    if(pendTxt) h += '<p class="hint">'+esc(pendTxt)+'</p>';
    h += '<div class="czlimrow"><input id="czLim" type="number" min="100" step="100" inputmode="numeric" placeholder="e.g. 5000" value="'+(LM.n||'')+'"><button class="btn gold" data-cz="limitsave">Save</button></div>';
    h += '<div class="cbtns">'+(LM.n?'<button class="btn ghost" data-cz="limitoff">Turn off</button>':'')+'<button class="btn ghost" data-cz="menu">Back to menu</button></div>';
  } else if(s==='acct'){   // Dec 20: change your own name or code (both need the current one)
    var own = !!(CP.me && CP.me.admin), word = own ? 'password' : 'PIN', kb = own ? 'maxlength="32"' : 'inputmode="numeric" maxlength="6"';
    h += '<h3>'+(own?'Change password':'Name and PIN')+'</h3>'+err;
    if(!own){
      h += '<div class="ltitle">Your name</div><p class="hint">Right now you’re <b>'+esc(CP.me ? CP.me.player.name : '')+'</b>. Your chips, rank and friends stay with you. You can change your name once a day, and your invite code changes to the new name.</p>';
      h += '<div class="fld"><label for="czNewName">New name</label><input id="czNewName" maxlength="16" autocomplete="off" autocapitalize="off"></div>';
      h += '<div class="fld"><label for="czCur1">Your current PIN</label><input id="czCur1" type="password" '+kb+' autocomplete="current-password"></div>';
      h += '<div class="cbtns"><button class="btn gold" data-cz="acctname"'+(CZ.acctBusy?' disabled':'')+'>'+(CZ.acctBusy==='name'?'Saving…':'Save name')+'</button></div>';
      h += '<div class="ltitle">Your PIN</div>';
    } else h += '<p class="hint">The owner account keeps the name Kason. A new password signs you out on every other device.</p>';
    if(!own) h += '<p class="hint">A new PIN signs you out on every other device.</p>';
    h += '<div class="fld"><label for="czCur2">Current '+word+'</label><input id="czCur2" type="password" '+kb+' autocomplete="current-password"></div>';
    h += '<div class="fld"><label for="czNewPin">New '+word+(own?' (8 to 32 characters)':' (4 to 6 digits)')+'</label><input id="czNewPin" type="password" '+kb+' autocomplete="new-password"></div>';
    h += '<div class="fld"><label for="czNewPin2">New '+word+' again</label><input id="czNewPin2" type="password" '+kb+' autocomplete="new-password"></div>';
    h += '<div class="cbtns"><button class="btn gold" data-cz="acctpin"'+(CZ.acctBusy?' disabled':'')+'>'+(CZ.acctBusy==='pin'?'Saving…':'Save new '+word)+'</button><button class="btn ghost" data-cz="menu">Back to menu</button></div>';
  } else if(s==='theme'){
    h += '<h3>Casino theme</h3><p class="hint">Only changes how the casino looks for you.</p>'+czThemeGrid();
  }
  var cls = 'czsheet on czs-'+s+(s==='auth' && CZ.gate ? ' gate' : '');
  if(el._h===h && el.className===cls) return;   // nothing changed: keep what the person is typing
  var keep = {}; ['czFriend','cName','cPin','cRef','czNewName','czCur1','czCur2','czNewPin','czNewPin2'].forEach(function(id){ var x=$(id); if(x) keep[id] = {v:x.value, f:document.activeElement===x}; });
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
var LX_CHEV = '<svg class="lx-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
function lxRow(attr, ico, title, sub, right, cls){ return '<button class="lx-row'+(cls?' '+cls:'')+'" '+attr+'><span class="lx-ic">'+(ico||'')+'</span><span class="lx-t"><b>'+title+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span>'+(right==null?LX_CHEV:right)+'</button>'; }
function czCode(){ return CP.me ? CP.me.player.name : ''; }
function czMenuHTML(){
  var h = '<div class="czkick">FELT</div><h3>Menu</h3>';
  if(CP.me){
    var P = CP.me.player, PS = CP.me.pass||{}, lv = Math.min(PS.tiers||50, (PS.level||0)+1), pc = PS.level>=(PS.tiers||50) ? 100 : PS.pct||0, R = CP.me.refer||{};
    h += '<div class="lx-prof"><span class="lx-av">'+esc(P.name.slice(0,1).toUpperCase())+'</span><span style="min-width:0"><div class="lx-pname">'+esc(P.name)+'</div><div class="lx-pmeta"><span><b>'+fmt(P.bank)+'</b> chips</span><span>Pass <b>'+lv+'</b></span>'+(CP.me.streak>1?'<span><b>'+CP.me.streak+'</b>-day streak</span>':'')+'</div></span><i class="lx-pbar"><i style="width:'+pc+'%"></i></i></div>';
    // Kason: few buttons. The rows people use most stay in view in three short groups; settings fold away under More.
    h += '<div class="lx-sec">Play</div><div class="lx-list">';
    h += lxRow('data-cz="earn"', ICO.chip, 'Earn free chips', 'Challenges, spins and more', null, 'lx-hot');
    var CHm = CP.me.challenges; if(CHm){ var left = CHm.ids.length - CHm.done.length; h += lxRow('data-cz="chal"', ICO.bolt, 'Daily challenges', left ? left+' left today · up to '+fmt(czChalLeft())+' chips' : 'All done today · new ones at midnight', left?'<span class="lx-val"><i class="czdot in"></i>'+LX_CHEV+'</span>':null, left?'lx-hot':null); }
    h += lxRow('data-cz="pass"', ICO.trophy, 'FELT Pass', 'Level '+Math.min(PS.tiers||50,(PS.level||0)+1)+' of '+(PS.tiers||50));
    h += lxRow('data-c="leaders"', ICO.crown, 'Leaderboard', CP.me.rank ? 'You’re #'+CP.me.rank+(CP.me.rank<=10?' on the board':' · top 10 get colored name tags') : 'Top 10 get colored name tags, #1 wears the crown');
    h += lxRow('data-cz="race"', ICO.horse, 'Bet on horse racing', 'A new race every minute');
    h += lxRow('data-c="cardgames"', ICO.cards, 'More casino games', 'Casino War, Red Dog, Pai Gow…');
    if(rdBoss()) h += lxRow('data-rd="go"', ICO.trophy, 'The Road: boss '+(rdI()+1)+' of '+FELT_GAMES.ROAD.length, esc(rdBoss().name)+' at '+rdBoss().at+' \u00b7 <b class="cgold">+'+fmt(rdBoss().pay)+'</b>', null, 'lx-hot');
    h += '</div><div class="lx-sec">'+(window.FELT_SOLO ? 'You' : 'You and friends')+'</div><div class="lx-list">';
    if(!window.FELT_DEMO) h += lxRow('data-c="invite"', ICO.gift, 'Invite friends', 'Your code <b class="cgold">'+esc(czCode())+'</b> · +'+fmt(R.bonus||2500)+' chips each', null, 'lx-hot');
    if(!window.FELT_SOLO) h += lxRow('data-cz="friends"', ICO.users, 'Players online', fmt(CZ.online||1)+' in the casino now'+((CP.me.freq||0)?' · '+CP.me.freq+' friend request'+(CP.me.freq>1?'s':''):''));
    h += lxRow('data-cz="cc"', ICO.brush, 'Your character', 'Skin, hair, eyes, clothes · all free');
    h += lxRow('data-cz="shop"', ICO.hanger, 'Shop', 'Props, outfits, hats and pranks');
    h += lxRow('data-pho="open"', ICO.brush, 'Photo mode', 'Pose and take a picture');
    if(CP.me.look && CP.me.look.hand) h += lxRow('data-cz="prop"', ICO.s_hand, 'Props', (CP.me.look && CP.me.look.hand) ? 'Use what you’re holding (F)' : 'Get something fun to hold and use');
    h += lxRow('data-lv="open"', ICO.trophy, window.FELT_DEMO ? 'Weekly goal' : 'Community goal', window.FELT_DEMO ? 'Your table hands this week fill the tower for a prize' : 'Everyone’s hands this week add up to a shared prize');
    if(CP.me.admin) h += lxRow('data-mod="open"', ICO.crown, 'Moderator', 'Chips, bans, accounts, fly');
    h += '</div>';
    if(!window.FELT_SOLO || window.FELT_LINKS) h += '<div class="lx-sec">Our other games</div><div class="lx-list">'+lxRow('data-cz="portal" data-k="sunlap"', ICO.flag, 'Sunlap', 'A new race track every day')+lxRow('data-cz="portal" data-k="rarefy"', ICO.bolt, 'Rarefy', 'The rare-answer trivia game')+'</div>';
  }
  h += '<details class="lx-more"'+(CZ.moreOpen?' open':'')+'><summary class="lx-sec">Settings and more'+LX_CHEV+'</summary><div class="lx-list">';
  h += lxRow('data-cz="sound"', ICO.bolt, 'Sound', 'Game sounds and the casino around you', '<span class="lx-val"><i class="lx-sw'+(PREF.sound?' on':'')+'"></i></span>');
  h += lxRow('data-cz="dnd"', ICO.lock, 'Do not disturb', 'Hide the wave / say / give bar when players walk by', '<span class="lx-val"><i class="lx-sw'+(PREF.dnd?' on':'')+'"></i></span>');
  h += lxRow('data-cz="board"', ICO.book, 'Notice board', 'v'+CZ_VER+' · '+esc((CZ_V5?CZ_UPDATES[0]:CZ_UPDATES[1])[2]), czUpdNew()?'<span class="lx-val"><i class="czdot in"></i>'+LX_CHEV+'</span>':null);
  if(CP.me) h += lxRow('data-cz="limit"', ICO.lock, 'Daily loss limit', CZ.lim && CZ.lim.n ? fmt(CZ.lim.n)+' chips a day' : 'Stop yourself after losing a set amount');
  h += lxRow('data-c="train"', ICO.cards, 'Practice', 'Card counting, who wins, opening chart · free');
  if(!window.FELT_DEMO) h += lxRow('data-cz="classic"', ICO.cards, 'Classic FELT', 'Casual tables with free chips and room codes');
  if(!window.FELT_DEMO) h += lxRow('data-fb="open"', ICO.book, 'Report a bug or suggest a change', 'Add a screenshot so we can see it');
  if(!window.FELT_DEMO) h += lxRow('data-mail="open"', MAIL_ICO, 'If FELT moves, email me', (typeof mailWants==='function' && !mailWants()) ? 'You’re on the list · tap to remove your email' : 'Free 25,000 chips for adding your email');
  h += '</div>';
  if(CP.me && !window.FELT_DEMO) h += '<div class="lx-list">'+lxRow('data-cz="acct"', ICO.lock, CP.me.admin ? 'Change password' : 'Change name or PIN', CP.me.admin ? 'The owner account’s sign-in password' : 'Your player name and 4 to 6 digit code')+'</div>';
  h += '</details>';
  if(!window.FELT_DEMO) h += '<div class="lx-list">'+(CP.me ? lxRow('data-cz="logout"', ICO.lock, 'Sign out', null, '', 'lx-quiet') : lxRow('data-cz="signin"', ICO.lock, 'Sign in', 'Save your chips'))+'</div>';
  h += '<p class="czrules">'+czRules()+'</p>';
  return h;
}
document.addEventListener('toggle', function(e){ var t = e.target; if(t && t.classList && t.classList.contains('lx-more')) CZ.moreOpen = t.open; }, true);
/* ---------- player card: click any name to see who they are ---------- */
function czProfile(id){ if(!CP.me) return; CZ.prof = null; CZ.profId = id; CP.err=''; CP.modal='profile'; cRenderModal(); czHint();
  cCall('comp.profile', {id:id}).then(function(r){ if(CZ.profId!==id) return; CZ.prof = r; if(CP.modal==='profile') cRenderModal(); }).catch(function(e){ CP.err=(e&&e.message)||'Couldn’t load that player.'; if(CP.modal==='profile') cRenderModal(); }); }
function czProfileHTML(err){
  var P = CZ.prof; if(!P) return err || '<div class="loading" style="padding:30px"><div class="spin"></div></div>';
  var since = P.since ? new Date(P.since).toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'}) : '', where = czWhere(P.at) || (P.online ? 'In the casino' : 'Offline');
  var h = '<div class="pf-head">'+mono(P.name, P.id).replace('class="mono"','class="mono pf-av'+(P.online?' on':'')+'"')+'<div class="pf-id"><div class="czkick">'+(P.me?'Your card':P.friend?'Friend':'Player')+'</div><h3>'+esc(P.name)+'</h3><small class="'+(P.online?'pf-on':'')+'">'+esc(where)+'</small></div></div>'+err;
  var st = [['Total chips', fmt(P.total)], ['Pass level', P.level], ['Hands played', fmt(P.hands)], ['Login streak', P.streak ? P.streak+(P.streak>1?' days':' day') : '–'], ['Friends invited', P.invited], ['Best darts', P.darts || '–']];
  h += '<div class="pf-stats">'+st.map(function(x){ return '<div><b>'+x[1]+'</b><small>'+x[0]+'</small></div>'; }).join('')+'</div>';
  if(since) h += '<p class="fine" style="text-align:center;margin:4px 0 0">Playing since '+esc(since)+'</p>';
  var b = '';
  if(!P.me){
    if(P.at && !P.at.solo) b += '<button class="btn gold" data-cz="pjoin">Join their table</button>';
    if(P.friend) b += '<button class="btn ghost" disabled>Friends</button>';
    else if(P.wants) b += '<button class="btn gold" data-cz="padd">Accept friend request</button>';
    else if(P.asked) b += '<button class="btn ghost" disabled>Request sent</button>';
    else b += '<button class="btn '+(P.at && !P.at.solo?'ghost':'gold')+'" data-cz="padd">Add friend</button>';
  } else b += '<button class="btn gold" data-c="invite">Invite friends</button>';
  return h + '<div class="cbtns">'+b+'</div>';
}
/* ---------- notice board: latest update, top players, community news (menu row, or a kiosk with kind 'board') ---------- */
function czBoard(){ if(!CP.me){ CZ.sheet='auth'; czRender(); return; } CZ.sheet='board'; CP.err=''; czUpdSeen(); czRender();
  cCall('comp.leaders').then(function(r){ CZ.boardLead = (r.leaders||[]).slice(0,5); if(CZ.sheet==='board') czSheet(); }).catch(function(){}); }
function czBoardHTML(){
  var u = CZ_UPDATES.filter(function(x){ return CZ_V5 || x[0]!=='5.0'; })[0], h = '<div class="czkick">The lobby board</div><h3>Notice board</h3>';
  if(CZN && (CZN.text || CZN.title)) h += '<div class="nb-news"><i class="livedot"></i><span>'+esc(CZN.title || CZN.text)+'</span></div>';
  if(u){ h += '<div class="ltitle">Latest update · v'+esc(u[0])+'</div><section class="czupv cur"><div class="czuph"><b>'+esc(u[2])+'</b><small>'+esc(u[1])+'</small></div><ul>'+u[3].slice(0,4).map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul></section>';
    h += '<button class="nb-more" data-cz="updates">Full patch notes'+LX_CHEV+'</button>'; }
  h += '<div class="ltitle">Top players</div>';
  var Lb = CZ.boardLead;
  if(!Lb) h += '<div class="loading" style="padding:14px"><div class="spin"></div></div>';
  else if(!Lb.length) h += '<div class="lx-empty">No one on the board yet.</div>';
  else { h += '<ol class="lead">'; Lb.forEach(function(x, i){ var me = CP.me && CP.me.player.id===x.id; h += '<li class="'+(me?'me':'')+'" data-cz="prof" data-id="'+esc(x.id)+'" role="button"><span class="lr">'+(i===0?ICO.crown:(i+1))+'</span><span class="ln">'+esc(x.name)+'</span><span class="lt">'+fmt(x.total)+'</span></li>'; }); h += '</ol>'; }
  h += '<div class="ltitle">Bring your friends</div>'+czCodeCard(false);
  return h;
}
function czThemeGrid(){
  var cur = czTheme(), h = '<div class="czthemes">';
  CZ_THEMES.forEach(function(t){ var ok = czReady(t[0]); h += '<button class="czth'+(t[0]===cur?' on':'')+(ok?'':' soon')+'"'+(ok?' data-czt="'+t[0]+'"':' disabled')+'><img src="/img/casino-'+t[0]+'.jpg" alt="" loading="lazy"><b>'+t[1]+'</b><small>'+(ok?t[2]:'Coming soon')+'</small></button>'; });
  return h + '</div>';
}
// nobody plays without a name: if this device isn't signed in, ask who's playing before anything else
function czNeedName(){
  if(CP.me || !czIsOn()) return;
  // the demo never asks who you are: on a slow computer the first sign-in can time out, so just try the guest again
  if(window.FELT_DEMO){ if(!czNeedName.busy){ czNeedName.busy = setTimeout(function(){ czNeedName.busy = 0; if(!CP.me) compAuth(); }, 1500); } return; }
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
  var name = n.value, pin = p.value, rf = $('cRef'), typed = rf ? rf.value.trim() : ''; CP.busy=true; CP.err=''; czSheet();
  cCall(kind==='login'?'comp.login':'comp.signup', {name:name, pin:pin, ref:typed||cRef(), refTyped:!!typed}).then(function(r){
    CP.busy=false; cGotMe(r); try{ localStorage.setItem('felt.player', r.player.name); }catch(e){}
    if(kind==='signup'){ if(r.player.bank>0){ CZ.sheet=null; CP.modal='stimulus'; CP.stim={amount:r.player.bank, welcome:true}; cRenderModal(); czRender(); return; } CZ.sheet='chal'; CP.err=''; czRender(); return; }
    toast('Welcome back, '+r.player.name+'!');
    var sel = CZ.sel; CZ.sheet=null; if(sel) czPick(sel); else czRender();
  }).catch(function(e){ CP.busy=false; var m=(e&&e.message)||'Something went wrong.';
    if(kind==='signup' && /taken/.test(m)){ CZ.authMode='back'; m='That name already has a player. If it’s yours, enter your PIN to sign in.'; }
    CP.err=m; czSheet(); var n2=$('cName'); if(n2) n2.value=name; var r2=$('cRef'); if(r2 && typed){ r2.value=typed; var d2=r2.closest('details'); if(d2) d2.open=true; } });
}
function czSpin(free){
  if(!CP.me || (CP.spin && CP.spin.going)) return;
  CP.spin = {going:true}; CP.err=''; czSheet(); sound('chip');
  var C = window.FELT_CASINO;
  if(C && CZ.sel && CZ.sel.kind!=='wheel'){ /* opened from the bank pill: walk over to the wheel first */ }
  cCall('comp.spin', free ? {free:true} : {}).then(function(r){
    var finish = function(){ CP.spin = {done:true, prize:r.prize, sup:r.super||1, base:r.base}; cGotMe(r); sound('win'); confetti(); if(r.prize>=1000 && typeof cinema==='function') winCine('Grand Wheel', '+'+fmt(r.prize)+' chips', r.prize>=2500?3:2); czSheet(); };
    if(C && czIsOn()) C.spinWheel(r.wedge, finish); else setTimeout(finish, 600);
  }).catch(function(e){ CP.spin=null; CP.err=(e&&e.message)||'The wheel is stuck. Try again.'; czSheet(); });
}
function czSit(){
  var ud = CZ.sel||{}; if(!ud.code) return;
  CP.busy=true; CP.err=''; czSheet();
  cCall('comp.buyin', {code:ud.code, amount:CF.buyin}).then(function(){ CP.busy=false; CZ.sheet=null; cCall('comp.me').then(cGotMe).catch(function(){}); enterRoom(ud.code); toast(CF.pv==='sng' ? 'You’re in. Good luck!' : 'You’re in with '+fmt(CF.buyin)+' chips. Good luck!'); })
    .catch(function(e){ CP.busy=false; var m=(e&&e.message)||'Couldn’t sit down.'; if(/gone|full|mid-hand|has started/.test(m)){ CZ.sel = Object.assign({}, ud, {code:null}); CP.err = m+' Here’s a fresh table instead.'; } else CP.err = m; czSheet(); });
}

/* ---------- boutique ---------- */
// the free character creator: every option is free, changes preview on your character right away
function czCreatorHTML(pv){
  var C = FELT_SHOP.CC, cc = pv.cc || {}, me = CP.me;
  var sw = function(k, list){ return '<div class="ccsw">'+list.map(function(col, i){ return '<button class="ccc'+((cc[k]||0)===i?' on':'')+'" data-cc="'+k+'" data-v="'+i+'" style="--c:'+col+'" aria-label="Color '+(i+1)+'"></button>'; }).join('')+'</div>'; };
  var ch = function(k, list){ return '<div class="ccch">'+list.map(function(n, i){ return '<button class="'+((cc[k]||0)===i?'on':'')+'" data-cc="'+k+'" data-v="'+i+'">'+esc(n)+'</button>'; }).join('')+'</div>'; };
  var it = FELT_SHOP.BY[pv.body] || {}, fancy = it.price || it.gift;
  var h = '<div class="ccwrap">';
  h += '<div class="ccrow"><b>Skin</b>'+sw('c', C.colors)+(fancy?'<small>Your '+esc(it.name)+' finish is on. Pick a color here to switch back to a plain color.</small>':'')+'</div>';
  h += '<div class="ccrow"><b>Shape</b>'+ch('s', C.shapes)+'</div>';
  h += '<div class="ccrow"><b>Hair</b>'+ch('hr', C.hair)+sw('hc', C.hairCol)+(pv.hat?'<small>Your hat covers most of your hair.</small>':'')+'</div>';
  h += '<div class="ccrow"><b>Eyes</b>'+ch('ey', C.eyes)+'</div>';
  h += '<div class="ccrow"><b>Brows</b>'+ch('br', C.brows)+'</div>';
  h += '<div class="ccrow"><b>Top</b>'+ch('tp', C.tops)+sw('tc', C.topCol)+(pv.suit?'<small>Your suit is on top of this.</small>':'')+'</div>';
  h += '<div class="ccrow"><b>Pants</b>'+sw('p', C.pants)+'</div>';
  h += '<div class="ccrow"><b>Shoes</b>'+sw('sh', C.shoes)+'</div>';
  h += '</div>';
  var changed = JSON.stringify(FELT_SHOP.cleanLook(pv, me.owned, me.player.id)) !== JSON.stringify(me.look);
  h += '<div class="cbtns czshopbar">'+(changed?'<button class="btn gold" data-cz="wear"'+(CP.busy?' disabled':'')+'>Save my character</button>':'')+'<button class="btn ghost" data-cz="ccrand">'+ICO.dice+'Random</button><button class="btn ghost" data-cz="back">Done</button></div>';
  h += '<p class="fine">Everything here is free. Hats, glasses, suits and special finishes are in the other tabs.</p>';
  return h;
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-cc]'); if(!t || !CZ.preview) return;
  var k = t.getAttribute('data-cc'), v = +t.getAttribute('data-v'); CZ.preview.cc = Object.assign({}, CZ.preview.cc||{}); CZ.preview.cc[k] = v;
  // picking a skin color takes off a paid finish so the color shows
  if(k==='c'){ var it = FELT_SHOP.BY[CZ.preview.body] || {}; if(it.price || it.gift) CZ.preview.body = 'b_sky'; }
  sound('flip'); czMe(); czSheet();
});
function czShopHTML(err){
  var SH = window.FELT_SHOP, me = CP.me, owned = {}, tab = CZ.shopTab, pv = CZ.preview||{};
  (me.owned||[]).forEach(function(id){ owned[id]=1; });
  var h = '<div class="czkick">Boutique</div><h3>Your character</h3>'+err;
  var mine = SH.ITEMS.filter(function(it){ return owned[it.id]; });
  h += '<div class="seg czshoptabs"><button data-czs="cc" class="'+(tab==='cc'?'on':'')+'">Create</button><button data-czs="week" class="'+(tab==='week'?'on':'')+'">Featured</button>'+(mine.length?'<button data-czs="mine" class="'+(tab==='mine'?'on':'')+'">Mine · '+mine.length+'</button>':'')+SH.SLOTS.map(function(sl){ return '<button data-czs="'+sl.key+'" class="'+(tab===sl.key?'on':'')+'">'+sl.name+'</button>'; }).join('')+'<button data-czs="prank" class="'+(tab==='prank'?'on':'')+'">Pranks</button></div>';
  if(tab==='prank') return h + funPrankShop();
  if(tab==='cc') return h + czCreatorHTML(pv);
  var WK = SH.weekly(), wkIds = WK.sale.concat(WK.drop ? [WK.drop] : []);
  if(tab==='week') h += funWeekHead(WK);
  if(tab==='mine') h += funMineTools();
  h += '<div class="czitems">';
  if(tab!=='body' && tab!=='mine' && tab!=='week') h += '<button class="czit'+(!pv[tab]?' on':'')+'" data-czi=""><i class="czsw none"></i><b>None</b><small>&nbsp;</small></button>';
  if(tab==='mine' && !mine.length) h += '<p class="hint">Things you buy or get from gifts show up here.</p>';
  SH.ITEMS.filter(function(it){ return tab==='mine' ? owned[it.id] : tab==='week' ? wkIds.indexOf(it.id)>=0 : it.slot===tab && (!it.gift || owned[it.id] || it.ach) && (!it.drop || owned[it.id]); }).forEach(function(it){
    var sl = it.slot, have = (!it.price && !it.gift) || owned[it.id], wearing = me.look && me.look[sl]===it.id, pr = SH.priceOf(it);
    h += '<button class="czit'+(pv[sl]===it.id?' on':'')+(have?'':' lock')+(FUNW.has(it.id)?' wish':'')+'" data-czi="'+it.id+'">'+czSwatch(it)+(it.drop&&!have?'<em class="czdrop">Limited</em>':pr<it.price&&!have?'<em class="czsale">-'+WK.off+'%</em>':'')+'<b>'+esc(it.name)+'</b><small>'+(wearing?(sl==='hand'?'In hand':'Wearing'):it.ach?(have?'Earned':esc(it.ach.label)):it.gift?'Holiday gift':have?(it.price?'Owned':'Free'):ICO.chip+(pr<it.price?'<s>'+fmt(it.price)+'</s> ':'')+fmt(pr))+'</small></button>';
  });
  h += '</div>';
  if(tab==='hand') h += '<p class="fine">Hold a prop and use it in the casino with F or the button at the bottom, or at a table with the spark button. Everyone nearby sees it.</p>';
  if(tab==='trail') h += '<p class="fine">A trail follows you while you walk the casino floor. Everyone sees it.</p>';
  // what the main button does depends on what you're previewing
  var want = null; SH.SLOTS.forEach(function(sl){ var id = pv[sl.key]; if(id && SH.BY[id] && SH.BY[id].price && !owned[id]) want = SH.BY[id]; });
  var changed = JSON.stringify(SH.cleanLook(pv, me.owned, me.player.id)) !== JSON.stringify(me.look);
  h += '<div class="cbtns czshopbar">';
  if(want && !SH.forSale(want)) want = null;
  if(want) h += '<button class="btn gold" data-cz="buy" data-id="'+want.id+'"'+(me.player.bank<SH.priceOf(want)||CP.busy?' disabled':'')+'>Buy '+esc(want.name)+' · '+fmt(SH.priceOf(want))+'</button>'+funWantBtns(want);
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
function czSwatch(it){
  if(it.slot==='body') return '<i class="czsw" style="background:'+it.col+(it.metal?';background:linear-gradient(135deg,#fff3c4,#e9bd55 45%,#8a6420)':'')+(it.glow?';box-shadow:0 0 12px '+it.col:'')+'"></i>';
  if(PROP_SVG[it.id]) return '<i class="czsw ic-hand"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+PROP_SVG[it.id]+'</svg></i>';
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
  if(t.hasAttribute('data-czi')){ var id = t.getAttribute('data-czi') || null; if(id && (window.FELT_SHOP.BY[id]||{}).slot==='prank'){ FUN.sel = id; sound('flip'); czSheet(); return; } if(!CZ.preview) CZ.preview = {}; var slot = id ? (window.FELT_SHOP.BY[id]||{}).slot : CZ.shopTab; if(CZ.shopTab==='mine' && id && CZ.preview[slot]===id && slot!=='body'){ CZ.preview[slot] = null; sound('flip'); czSheet(); czMe(); return; } CZ.preview[slot] = id; if(slot==='body' && !id) return; sound('flip'); czSheet(); czMe(); return; }
  var c = t.getAttribute('data-cz'); e.preventDefault();
  if(c==='back'){ czBack(); return; }
  if(c==='drink'){ czDrink(t.getAttribute('data-d')); return; }
  if(c==='near'){ var C0 = window.FELT_CASINO; if(C0) C0.useNear(); return; }
  if(c==='fnjoin'){ czFnJoin(); return; }
  if(c==='go'){ czGoMenu(); return; }
  if(c==='earn'){ czEarn(); return; }
  if(c==='adwatch'){ adReward(); return; }
  if(c==='portal'){ czPortal(t.getAttribute('data-k')); return; }
  if(c==='race'){ czRaceOpen(); return; }
  if(c==='goto'){ czGoTo(t.getAttribute('data-k')); return; }
  if(c==='prop'){ var Cp = window.FELT_CASINO; if(!(CP.me && CP.me.look && CP.me.look.hand)){ if(CP.me){ CZ.shopTab='hand'; czShop(); } return; } if(Cp && Cp.useProp) Cp.useProp(); return; }
  if(c==='fnx'){ CZFN = null; czFnPaint(); return; }
  if(c==='menu'){ if(CZ.sheet==='shop') czBack(); CZ.sheet = CZ.sheet==='menu' ? null : 'menu'; czRender(); return; }
  if(c==='theme'){ CZ.sheet='theme'; czRender(); return; }
  if(c==='acct'){ if(!CP.me) return; CZ.sheet='acct'; CP.err=''; CZ.acctBusy=null; czRender(); return; }
  if(c==='acctname' || c==='acctpin'){ if(CZ.acctBusy || !CP.me) return; var own2 = !!CP.me.admin, vv = function(id){ var x=$(id); return x ? x.value : ''; }, msg = null, q;
    if(c==='acctname'){ q = {act:'name', name: vv('czNewName').trim(), cur: vv('czCur1')}; if(!q.name) msg = 'Type the new name you want.'; else if(!q.cur) msg = 'Type your current PIN.'; }
    else { q = {act:'pin', cur: vv('czCur2'), pin: vv('czNewPin').trim()}; var w2 = own2 ? 'password' : 'PIN';
      if(!q.cur) msg = 'Type your current '+w2+'.'; else if(!q.pin) msg = 'Type your new '+w2+'.'; else if(q.pin !== vv('czNewPin2').trim()) msg = 'The two new '+w2+'s don’t match.'; }
    if(msg){ CP.err = msg; czSheet(); return; }
    CZ.acctBusy = q.act; CP.err=''; czSheet();
    cCall('comp.account', q).then(function(r){ CZ.acctBusy=null; cGotMe(r); ['czNewName','czCur1','czCur2','czNewPin','czNewPin2'].forEach(function(id){ var x=$(id); if(x) x.value=''; });
      CP.err=''; czSheet(); toast(q.act==='name' ? 'Your name is now '+r.player.name+'.' : (own2 ? 'Password changed. Other devices were signed out.' : 'PIN changed. Other devices were signed out.')); })
      .catch(function(er){ CZ.acctBusy=null; CP.err = (er && er.message) || 'Couldn’t save that. Try again.'; czSheet(); });
    return; }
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
  if(c==='dnd'){ PREF.dnd=!PREF.dnd; savePref(); czSheet(); return; }
  if(c==='logout'){ cCall('comp.logout').catch(function(){}); cSetTok(null); try{ localStorage.removeItem('felt.snap'+(C_SFX?'.'+C_SFX:'')); }catch(e){} CP.me=null; CZ.sheet=null; czRender(); czMe(true); czNeedName(); return; }
  if(c==='signin'){ CZ.sel=null; CZ.sheet='auth'; CP.err=''; czRender(); return; }
  if(c==='signup' || c==='login'){ czAuth(c); return; }
  if(c==='pickname'){ var nn=$('cName'); if(nn) nn.value = t.getAttribute('data-n'); var nl2=$('cNames'); if(nl2) nl2.innerHTML=''; var pn2=$('cPin'); if(pn2) pn2.focus(); return; }
  if(c==='amode'){ CZ.authMode = t.getAttribute('data-m'); CP.err=''; czSheet(); var pn=$('cPin'); if(pn) pn.value=''; return; }
  if(c==='wheel'){ var C = window.FELT_CASINO; if(CZ.sheet==='shop' && C) C.focusShop(false); CP.spin=null; if(C) C.goHome(); CZ.sel={kind:'wheel'}; CZ.sheet='wheel'; czRender(); return; }
  if(c==='cc'){ if(!CP.me){ CZ.sheet='auth'; czRender(); return; } CZ.shopTab='cc'; czShop(); return; }
  if(c==='shop'){ if(!CP.me){ CZ.sel={kind:'shop'}; CZ.sheet='auth'; czRender(); return; } czShop(); return; }
  if(c==='spin'){ czSpin(); return; }
  if(c==='fspin'){ czSpin(true); return; }
  if(c==='trophies'){ CZ.sheet=null; CZ.sel=null; czRender(); czGoTo('trophy'); return; }
  if(c==='days'){ CZ.sheet=null; CZ.sel=null; czRender(); czGoTo('days'); return; }
  if(c==='chal'){ if(!CP.me){ CZ.sheet='auth'; czRender(); return; } CZ.sheet='chal'; CP.err=''; czRender(); return; }
  if(c==='pass'){ if(!CP.me){ CZ.sheet='auth'; czRender(); return; } CZ.sheet='pass'; CP.err=''; czRender(); return; }
  if(c==='pclaim'){ czPassAct({act:'claim', tier:+t.getAttribute('data-k')}); return; }
  if(c==='pbox'){ czPassAct({act:'box'}); return; }
  if(c==='pall'){ czPassAct({act:'all'}); return; }
  if(c==='pbonus'){ czPassAct({act:'bonus'}); return; }
  if(c==='pold'){ czPassAct({act:'old'}); return; }
  if(c==='preroll'){ czPassAct({act:'reroll', id:t.getAttribute('data-id')}); return; }
  if(c==='pwheel'){ CZ.sheet='wheel'; CP.spin=null; czRender(); return; }
  if(c==='darts'){ czDarts(t.getAttribute('data-m')); return; }
  if(c==='friends'){ CZ.onPop = false; var op=$('czOnPop'); if(op) op.style.display='none'; if(CZ.sheet==='shop') czBack(); if(!CP.me){ CZ.sel=null; CZ.sheet='auth'; CP.err=''; czRender(); return; } CZ.sheet = CZ.sheet==='friends' ? null : 'friends'; CP.err=''; czRender(); if(CZ.sheet){ czFriendsLoad(); czOnlineLoad(); } return; }
  if(c==='fonadd'){ czFriendAct({act:'add', name:t.getAttribute('data-n')}); return; }
  if(c==='fadd'){ var fi=$('czFriend'); if(fi && fi.value.trim()) czFriendAct({act:'add', name:fi.value.trim()}); return; }
  if(c==='facc' || c==='fdec' || c==='frem'){ czFriendAct({act:c==='facc'?'accept':c==='fdec'?'decline':'remove', id:t.getAttribute('data-id')}); return; }
  if(c==='fjoin'){ var f = (CZ.friends && CZ.friends.friends || []).filter(function(x){ return x.id===t.getAttribute('data-id'); })[0]; if(f && f.at){ CF.game=f.at.game; CF.stakes=f.at.stakes; CF.buyin=0; CZ.sel={kind:'table', game:f.at.game, code:f.at.code, stakes:f.at.stakes, pv:f.at.pv, host:f.name}; CZ.sheet='game'; CP.err=''; czRender(); } return; }
  if(c==='finvite'){ CP.modal='invite'; cRenderModal(); return; }
  if(c==='prof'){ var pid = t.getAttribute('data-id'); if(window.FELT_LIVE && FELT_LIVE.profile){ if(CP.modal==='leaders'){ CP.modal=null; cRenderModal(); } FELT_LIVE.profile(pid); } else czProfile(pid); return; }   // one player card: live-ui's when it's loaded
  if(c==='padd'){ var P0 = CZ.prof; if(!P0) return; cCall('comp.friend', P0.wants ? {act:'accept', id:P0.id} : {act:'add', name:P0.name}).then(function(r){ if(r.note) toast(r.note); CZ.friends = r; czProfile(P0.id); }).catch(function(e){ CP.err=(e&&e.message)||'Couldn’t do that.'; cRenderModal(); }); return; }
  if(c==='pjoin'){ var P1 = CZ.prof; if(!P1 || !P1.at) return; CP.modal=null; cRenderModal(); CF.game=P1.at.game; CF.stakes=P1.at.stakes; CF.buyin=0; CZ.sel={kind:'table', game:P1.at.game, code:P1.at.code, stakes:P1.at.stakes, pv:P1.at.pv, host:P1.name}; CZ.sheet='game'; CP.err=''; czRender(); return; }
  if(c==='board'){ czBoard(); return; }
  if(c==='ptab'){ CZ.ptab = t.getAttribute('data-t'); CP.err=''; czSheet(); if(CZ.ptab==='online') czOnlineLoad(); else czFriendsLoad(); return; }
  if(c==='oadd'){ czFriendAct({act:'add', name:t.getAttribute('data-n')}); setTimeout(czOnlineLoad, 600); return; }
  if(c==='ojoin'){ var o = (CZ.onlineList && CZ.onlineList.players || []).filter(function(x){ return x.id===t.getAttribute('data-id'); })[0]; if(o && o.at){ CF.game=o.at.game; CF.stakes=o.at.stakes; CF.buyin=0; CZ.sel={kind:'table', game:o.at.game, code:o.at.code, stakes:o.at.stakes, pv:o.at.pv, host:o.name}; CZ.sheet='game'; CP.err=''; czRender(); } return; }
  if(c==='play'){ if(CF.pv==='sng' && window.FELT_DEMO) cCreate(true); else cQuick(); return; }
  if(c==='solo'){ cCreate(true); return; }
  if(c==='sit'){ czSit(); return; }
  if(c==='buy'){ czBuy(t.getAttribute('data-id')); return; }
  if(c==='wear'){ czWear(); return; }
  if(c==='ccrand'){ var CC = FELT_SHOP.CC, R = function(n){ return Math.floor(Math.random()*n); }; CZ.preview.cc = {c:R(CC.colors.length), s:R(CC.shapes.length), hr:R(CC.hair.length), hc:R(CC.hairCol.length), ey:R(CC.eyes.length), br:R(CC.brows.length), tp:R(CC.tops.length), tc:R(CC.topCol.length), p:R(CC.pants.length), sh:R(CC.shoes.length)}; sound('flip'); czMe(); czSheet(); return; }
  if(c==='shuffle'){ CZ.preview = czRandomLook(); sound('chip'); czSheet(); return; }
});
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && czIsOn() && CZ.sheet && !CP.modal) czBack(); });
document.addEventListener('keydown', function(e){
  if(!czIsOn() || CZ.sheet || CP.modal || e.ctrlKey || e.metaKey || e.altKey) return; var tg = e.target && e.target.tagName; if(tg==='INPUT' || tg==='TEXTAREA' || tg==='SELECT') return;
  var m = $('czGoMenu'); if((e.key==='t'||e.key==='T'||e.key==='m'||e.key==='M') && window.FELT_CASINO && window.FELT_CASINO.v5){ czGoMenu(); e.preventDefault(); return; }
  if(m && m.classList.contains('on') && e.key==='Escape') czGoMenu(false);
});
setInterval(function(){ if(czIsOn() && CP.me){ czTop(); if(CZ.sheet==='wheel' && !(CP.spin && CP.spin.going)) czSheet(); } }, 30000);

/* ================= ROULETTE (single zero) =================
   In the casino it uses your saved bank (the server spins). From classic FELT it uses free fun chips on this device. */
var RLT = {chip:25, bets:{}, spinning:false, res:null, fun:false, deg:0, ball:0, last:[], mode:'classic', lit:null, dock:false, heat:false};
// what every bet pays and how often it hits (single zero: 37 pockets)
function rlOdds(k){ var LT = RLT.mode==='lightning';
  if(k.indexOf('n:')===0) return [LT?'29 to 1':'35 to 1', 1];
  return [FELT_RL.pays(k)+' to 1', FELT_RL.covers(k).length]; }
// a strip under each table game: what every bet pays and how often it wins. rows: [name, pays, chance %]
function oddsBar(rows, edge){ return '<div class="oddsbar">'+rows.map(function(r){ return '<span><b>'+r[0]+'</b><i>'+r[1]+'</i><em>'+(typeof r[2]==='number'?r[2].toFixed(1)+'%':r[2])+'</em></span>'; }).join('')+(edge?'<span class="edge"><b>House edge</b><i>'+edge[0]+'</i><em>'+edge[1]+'</em></span>':'')+'</div>'; }
var ODDS = {
  craps: [['Pass line','1:1',49.3],['Don’t pass','1:1',47.9],['Come','1:1',49.3],['Odds 4 · 10','2:1',33.3],['Odds 5 · 9','3:2',40],['Odds 6 · 8','6:5',45.5],['Place 6 · 8','7:6',45.5],['Place 5 · 9','7:5',40],['Field','1:1 · 2×/3×',44.4],['Any 7','4:1',16.7],['Any craps','7:1',11.1],['Yo 11','15:1',5.6],['Hard 6 · 8','9:1',9.1],['Hard 4 · 10','7:1',11.1]],
  bac: [['Player','1:1',44.6],['Banker','0.95:1',45.9],['Tie','8:1',9.5],['Either pair','11:1',7.5]],
  sicbo: [['Small · Big','1:1',48.6],['Odd · Even','1:1',48.6],['Any triple','30:1',2.8],['Double','11:1',7.4],['Exact triple','180:1',0.5],['One number','1:1 per die',42.1]]
};
function rlOddsBar(){
  var LT = RLT.mode==='lightning', rows = [['Number', LT?'29:1':'35:1', 1], ['Dozen · Column', '2:1', 12], ['Red · Black', '1:1', 18], ['Odd · Even', '1:1', 18], ['1–18 · 19–36', '1:1', 18]];
  if(LT) rows.splice(1,0,['Struck number','50–500×',1]);
  return '<div class="oddsbar">'+rows.map(function(r){ return '<span><b>'+r[0]+'</b><i>'+r[1]+'</i><em>'+(r[2]/37*100).toFixed(1)+'%</em></span>'; }).join('')+'<span class="edge"><b>House edge</b><i>2.7%</i><em>green 0</em></span></div>';
}
// Lightning mode, same odds as the server: 1-5 numbers struck at 50x-500x, straight-ups pay 29 to 1 otherwise
var LT_K = [[1,30],[2,30],[3,20],[4,12],[5,8]], LT_M = [[50,40],[100,25],[150,15],[200,10],[300,6],[500,4]];
function ltPick(t){ var tot=0; t.forEach(function(x){ tot+=x[1]; }); var r = crypto.getRandomValues(new Uint32Array(1))[0] % tot; for(var i=0;i<t.length;i++){ if(r<t[i][1]) return t[i][0]; r-=t[i][1]; } return t[0][0]; }
function ltStrike(){ var k = ltPick(LT_K), out = [], used = {}; while(out.length<k){ var n = crypto.getRandomValues(new Uint32Array(1))[0] % 37; if(used[n]) continue; used[n]=1; out.push({n:n, x:ltPick(LT_M)}); } return out; }
var RL_ORDER = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var RL_RED = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
var RL_OUT = [['d1','1st 12'],['d2','2nd 12'],['d3','3rd 12'],['low','1–18'],['even','Even'],['red','Red'],['black','Black'],['odd','Odd'],['high','19–36']];
function funBank(v){ try{ if(v!=null){ localStorage.setItem('felt.fun', String(v)); return v; } var x = localStorage.getItem('felt.fun'); return x==null ? 5000 : +x; }catch(e){ return 5000; } }
function rlBank(){ return RLT.fun ? funBank() : cBank(); }
function rlTotal(){ var t=0; for(var k in RLT.bets) t+=RLT.bets[k]; return t; }
function rlWin(k, n){ return FELT_RL.wins(k, n); }
function rlCol(n){ return n===0 ? 'g' : RL_RED.indexOf(n)>=0 ? 'r' : 'k'; }
function rlWheelSVG(){
  var n = 37, R = 100, h = '<svg viewBox="-104 -104 208 208">';
  h += '<circle r="103" fill="#4a2a12"/><circle r="99" fill="#2a1608"/>';
  for(var i=0;i<n;i++){
    var a0 = (i/n)*2*Math.PI - Math.PI/2 - Math.PI/n, a1 = ((i+1)/n)*2*Math.PI - Math.PI/2 - Math.PI/n, num = RL_ORDER[i];
    var p = function(r,a){ return (r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2); };
    h += '<path d="M'+p(58,a0)+' L'+p(96,a0)+' A96 96 0 0 1 '+p(96,a1)+' L'+p(58,a1)+' A58 58 0 0 0 '+p(58,a0)+' Z" fill="'+(num===0?'#0a8a4a':rlCol(num)==='r'?'#b3121f':'#151515')+'" stroke="#d9b35a" stroke-width=".8"/>';
    h += '<text transform="rotate('+(i*360/n)+') translate(0 -86)" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="8.5" font-weight="800" font-family="Inter,sans-serif">'+num+'</text>';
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
function rlCell(k, label, cls){ var st = ''; if(RLT.heat && k.indexOf('n:')===0){ var HT = rlHeat(); if(HT.n) st = rlHeatStyle(+k.slice(2), HT); } var b = RLT.bets[k], lt = RLT.lit && k.indexOf('n:')===0 ? RLT.lit.filter(function(q){ return 'n:'+q.n===k; })[0] : null; var od = rlOdds(k); return '<button class="rlx '+(cls||'')+(lt?' lit':'')+'" data-rl="'+k+'" title="Pays '+od[0]+' · hits '+(od[1]/37*100).toFixed(1)+'% of spins"'+st+(RLT.spinning?' disabled':'')+'>'+label+(lt?'<i class="rlx-x">'+lt.x+'×</i>':'')+(b?rlChip(b):'')+'</button>'; }
// roulette at the 3D table: the chips in front of you are the bet controls (drag them onto the layout)
function rl3dBet(key, v){
  if(RLT.spinning) return false;
  if(key.indexOf('call:')===0){ if(!(v>0)) return false; var CB = FELT_RL.CALLS[key.slice(5)], need = CB.chips*v;   // one chip of this size on every spot of the called bet
    if(rlTotal()+need > rlBank()){ toast(CB.name+' takes '+CB.chips+' chips of '+fmt(v)+', '+fmt(need)+' in all.'); return false; }
    for(var q in CB.b) RLT.bets[q] = (RLT.bets[q]||0) + CB.b[q]*v; RLT.res = null; CP.err=''; sound('chips'); toast(CB.name+': '+CB.what+', '+fmt(need)+' down.'); cRenderModal(); return false; }
  if(v>0 && rlTotal()+v > rlBank()){ toast('Not enough chips for that.'); return false; }
  var nx = (RLT.bets[key]||0) + v; if(nx<=0) delete RLT.bets[key]; else RLT.bets[key] = nx;
  RLT.res = null; CP.err=''; sound('chip'); RLT.from3d = true; cRenderModal(); RLT.from3d = false; return true;
}
function rl3dSync(){
  var C = window.FELT_CASINO; if(!RLT.d3 || !C || !C.chips || !C.chips.on) return;
  C.chips.stacks(Math.max(0, rlBank() - rlTotal()));
  if(!RLT.from3d && !RLT.spinning) C.chips.bets(RLT.bets);
  C.chips.acts(RLT.spinning ? [] : tbPlatesFor());
}
function rl3dHTML(err){
  var res = RLT.res, tot = rlTotal(), bank = rlBank();
  var h = '<i class="rldock rl3d"></i>'+cpDockTag()+'<div class="rl3top"><h3>Roulette</h3><span class="dim">Numbers pay 35 to 1</span></div>'+err;
  h += '<div class="rl3info">';
  if(RLT.spinning) h += '<div class="rlnum">…</div><div class="hint">Ball’s rolling. Watch the wheel.</div>';
  else if(res) h += '<div class="rlnum c-'+rlCol(res.n)+'">'+res.n+'</div><div class="dim">'+(res.win?'Paid '+fmt(res.win):'No win this time')+(res.bet?netTag(res.win - res.bet):'')+'</div>';
  else h += '<div class="hint"><b>Drag chips</b> from your stacks onto the table. Or tap a stack to pick a chip, then tap a spot. Grab a chip off the layout to take it back.<br><b>On a line</b> covers two numbers (17 to 1), <b>on a corner</b> four (8 to 1), <b>at the bottom of a row</b> three (11 to 1).</div>';
  if(RLT.last.length) h += '<div class="rllast">'+RLT.last.slice(0,8).map(function(n){ return '<i class="c-'+rlCol(n)+'">'+n+'</i>'; }).join('')+'</div>';
  h += '</div>';
  h += '<div class="rl3bet"><span>On the table <b>'+fmt(tot)+'</b></span><span>Bank <b>'+fmt(RLT.spinning && RLT.b0!=null ? RLT.b0 : bank - tot)+'</b></span></div>';
  h += '<div class="cbtns"><button class="btn gold" data-c="rlspin"'+(RLT.spinning||!tot||tot>bank?' disabled':'')+'>'+(tot?'Spin · '+fmt(tot):'Place a bet')+'</button><button class="btn ghost" data-c="rlclear"'+(RLT.spinning||!tot?' disabled':'')+'>Clear</button></div>';
  h += rlFavHTML(tot, bank);
  h += '<button class="rl3board" data-c="rlboard">'+(RLT.board?'Hide the bet board':'Bet board and odds')+'</button>';
  if(RLT.board) h += rlBoardHTML();
  return h;
}
function rlBoardHTML(){
  var h = '<div class="rlboard">'+rlCell('n:0','0','z');
  for(var r=0;r<3;r++) for(var c=0;c<12;c++){ var n = c*3 + 3 - r; h += rlCell('n:'+n, n, 'c-'+rlCol(n)+' r'+(r+1)); }
  for(var q=0;q<3;q++) h += rlCell('c'+(3-q), '2:1', 'col r'+(q+1));
  h += '</div><div class="rlout">'+RL_OUT.map(function(o,i){ return rlCell(o[0], o[1], (i<3?'dz':'em')+(o[0]==='red'?' c-r':o[0]==='black'?' c-k':'')); }).join('')+'</div>';
  var bank = rlBank();
  h += '<div class="rlchips">'+[10,25,100,500,1000,5000,25000].map(function(v){ return '<button class="rlpick'+(RLT.chip===v?' on':'')+'" data-rlchip="'+v+'"'+(v>bank?' disabled':'')+'>'+rlChip(v)+'</button>'; }).join('')+'</div>';
  var HT = rlHeat(); if(HT.n) h += '<div class="rlheatbar"><button class="sbet'+(RLT.heat?' on':'')+'" data-c="rlheat">'+(RLT.heat?'Hide hot and cold':'Show hot and cold')+'</button></div>';
  return h + rlOddsBar();
}
function rlHTML(err){
  if(RLT.d3){ setTimeout(rl3dSync, 0); return rl3dHTML(err); }
  var h = '<h3>Roulette'+(RLT.fun?' <small class="dim">· fun chips</small>':'')+'</h3>'+err;
  h += '<div class="rlmode">'+[['classic','Classic'],['lightning','Lightning']].map(function(m){ return '<button data-rlmode="'+m[0]+'" class="'+(RLT.mode===m[0]?'on':'')+'"'+(RLT.spinning?' disabled':'')+'>'+m[1]+'</button>'; }).join('')+'<span class="dim">'+(RLT.mode==='lightning'?'1 to 5 numbers get struck with 50× to 500× before each spin. Other straight-up numbers pay 29 to 1.':'Single zero. Numbers pay 35 to 1.')+'</span></div>';
  var res = RLT.res;
  if(RLT.dock) h += '<i class="rldock"></i>';
  h += '<div class="rltop">'+(RLT.dock ? '' : '<div class="rlwheel"><div class="rldisc" style="transform:rotate('+RLT.deg+'deg)">'+rlWheelSVG()+'</div><div class="rlballw" style="transform:rotate('+RLT.ball+'deg)"><i class="rlball"></i></div><i class="rlptr"></i></div>');
  h += '<div class="rlinfo">';
  if(RLT.spinning) h += '<div class="rlnum">…</div><div class="hint">'+(RLT.dock?'Ball’s rolling. Watch the wheel.':'No more bets')+'</div>';
  else if(res) h += (res.lightning && res.lightning.some(function(q){ return q.n===res.n; }) ? '<div class="rlbolt">Struck '+res.lightning.filter(function(q){ return q.n===res.n; })[0].x+'×</div>' : '')+'<div class="rlnum c-'+rlCol(res.n)+'">'+res.n+'</div><div class="dim">'+(res.n===0?'Green zero':rlCol(res.n)==='r'?'Red':'Black')+(res.n?' · '+(res.n%2?'Odd':'Even'):'')+'</div><div class="'+(res.win?'cgold':'dim')+'"><b>'+(res.win?'You win '+fmt(res.win):'No win this time')+'</b></div>';
  else h += '<div class="rlnum dim">?</div><div class="hint">Tap the board to bet</div>';
  if(RLT.last.length) h += '<div class="rllast">'+RLT.last.slice(0,8).map(function(n){ return '<i class="c-'+rlCol(n)+'">'+n+'</i>'; }).join('')+'</div>';
  h += '</div></div>';
  // the board: zero, 12 columns x 3 rows, column bets, then dozens and even-money bets
  h += '<div class="rlboard">'+rlCell('n:0','0','z');
  for(var r=0;r<3;r++) for(var c=0;c<12;c++){ var n = c*3 + 3 - r; h += rlCell('n:'+n, n, 'c-'+rlCol(n)+' r'+(r+1)); }
  for(var q=0;q<3;q++) h += rlCell('c'+(3-q), '2:1', 'col r'+(q+1));
  h += '</div><div class="rlout">'+RL_OUT.map(function(o,i){ return rlCell(o[0], o[1], (i<3?'dz':'em')+(o[0]==='red'?' c-r':o[0]==='black'?' c-k':'')); }).join('')+'</div>';
  var bank = rlBank(), tot = rlTotal();
  h += '<div class="rlchips">'+[10,25,100,500,1000,5000,25000].map(function(v){ return '<button class="rlpick'+(RLT.chip===v?' on':'')+'" data-rlchip="'+v+'"'+(v>bank?' disabled':'')+'>'+rlChip(v)+'</button>'; }).join('')+'</div>';
  h += rlOddsBar();
  h += '<div class="cbtns"><button class="btn gold" data-c="rlspin"'+(RLT.spinning||!tot||tot>bank?' disabled':'')+'>'+(tot?'Spin · '+fmt(tot):'Place a bet')+'</button><button class="btn ghost" data-c="rlclear"'+(RLT.spinning||!tot?' disabled':'')+'>Clear</button></div>';
  var HT = rlHeat(); h += '<div class="rlheatbar"><button class="sbet'+(RLT.heat?' on':'')+'" data-c="rlheat"'+(HT.n?'':' disabled')+'>'+(RLT.heat?'Hide hot and cold':'Show hot and cold')+'</button><small class="dim">'+(HT.n ? (RLT.heat ? 'Red came up more than usual and blue less, over your last '+HT.n+' spin'+(HT.n===1?'':'s')+'. Every spin is still fresh, so this is for fun.' : 'From your last '+HT.n+' spin'+(HT.n===1?'':'s')+' on this device') : 'Spin a few times to see hot and cold numbers')+'</small></div>';
  h += rlFavHTML(tot, bank);
  h += '<p class="fine">'+(RLT.fun?'Fun chips: '+fmt(bank)+(bank<10?' · <a href="#" data-c="funrefill">get 5,000 more</a>':'')+'. Nothing to win or lose for real.':'Bank '+fmt(bank)+'. Single zero. Numbers pay '+(RLT.mode==='lightning'?'29 to 1 (struck numbers pay their multiplier)':'35 to 1')+', dozens and columns 2 to 1, the rest 1 to 1. No table limit.')+'</p>';
  return h;
}
/* idea #98: save up to 4 bet layouts on this device and put one down with a click */
function rlFavs(){ return Array.isArray(PREF.rlFav) ? PREF.rlFav.slice(0,4) : []; }
function rlFavTotal(b){ var t=0; for(var k in b) t += b[k]; return t; }
function rlFavHTML(tot, bank){
  var F = rlFavs(), h = '<div class="rlfavs">';
  F.forEach(function(f, i){ var ft = rlFavTotal(f.bets); h += '<span class="rlfav"><button class="sbet" data-c="rlfav" data-i="'+i+'"'+(RLT.spinning||tot||ft>bank?' disabled':'')+'>'+esc(f.name)+' · '+fmt(ft)+'</button><button class="rlfavx" data-c="rlfavdel" data-i="'+i+'" aria-label="Delete '+esc(f.name)+'">×</button></span>'; });
  if(tot && F.length < 4) h += '<button class="sbet" data-c="rlfavsave"'+(RLT.spinning?' disabled':'')+'>Save this layout</button>';
  return h + '</div>';
}
function rlFavSave(){ var F = rlFavs(), tot = rlTotal(); if(!tot || F.length>=4) return; var n = 1, names = F.map(function(f){ return f.name; }); while(names.indexOf('Favorite '+n)>=0) n++; F.push({name:'Favorite '+n, bets:JSON.parse(JSON.stringify(RLT.bets))}); PREF.rlFav = F; savePref(); toast('Saved as Favorite '+n+'.'); cRenderModal(); }
function rlFavUse(i){ var f = rlFavs()[i]; if(!f || RLT.spinning || rlTotal()) return; var ft = rlFavTotal(f.bets); if(ft > rlBank()){ CP.err='Not enough chips for that layout.'; cRenderModal(); return; } RLT.bets = JSON.parse(JSON.stringify(f.bets)); RLT.res = null; CP.err=''; sound('chips'); cRenderModal(); }
function rlFavDel(i){ var F = rlFavs(); if(!F[i]) return; F.splice(i,1); PREF.rlFav = F; savePref(); cRenderModal(); }
function rlSpin(){
  if(RLT.spinning) return;
  var tot = rlTotal(), bank = rlBank(); if(!tot) return;
  if(tot>bank){ CP.err='Not enough chips for those bets.'; cRenderModal(); return; }
  var bets = Object.keys(RLT.bets).map(function(k){ return k.indexOf('n:')===0 ? {k:'n', n:+k.slice(2), amt:RLT.bets[k]} : k.indexOf('m:')===0 ? {k:'m', ns:FELT_RL.covers(k), amt:RLT.bets[k]} : {k:k, amt:RLT.bets[k]}; });
  RLT.b0 = RLT.fun ? null : cBank() - rlTotal(); RLT.spinning = true; RLT.res = null; CP.err=''; cRenderModal(); sound('chips');
  var LT = RLT.mode==='lightning'; RLT.lit = null;
  var go = RLT.fun ? Promise.resolve((function(){ var lt = LT ? ltStrike() : null, n = (crypto.getRandomValues(new Uint32Array(1))[0]) % 37, back = 0; for(var k in RLT.bets){ var x = rlWin(k, n); if(lt && k.indexOf('n:')===0 && x>0){ var hit = lt.filter(function(q){ return q.n===n; })[0]; x = hit ? hit.x : 29; } if(x>0) back += RLT.bets[k]*(x+1); } funBank(funBank() - tot + back); return {n:n, win:back, bet:tot, bank:funBank(), lightning:lt}; })())
    : cCall('comp.roulette', {bets:bets, lightning:LT});
  go.then(function(res){
    if(!RLT.fun && CP.me) CP.me.player.bank = res.bank - res.win;
    if(res.lightning){ RLT.lit = res.lightning; cRenderModal(); sound('chip'); }   // the struck numbers light up on the board while the ball rolls
    var idx = RL_ORDER.indexOf(res.n), step = 360/37;
    // the wheel stops with the winning pocket at the top, under the marker, and the ball drops into that same pocket
    var base = Math.ceil(RLT.deg/360)*360, want = ((-idx*step) % 360 + 360) % 360;
    RLT.deg = base + 360*3 + want;
    RLT.ball = Math.floor(RLT.ball/360)*360 - 360*8;
    var disc = document.querySelector('.rldisc'), bw = document.querySelector('.rlballw');
    var lite = document.documentElement.classList.contains('lite'), dur = lite ? 2600 : 4200;
    if(disc){ disc.style.transition='transform '+dur+'ms cubic-bezier(.12,.6,.15,1)'; disc.style.transform='rotate('+RLT.deg+'deg)'; }
    if(bw){ bw.style.transition='transform '+dur+'ms cubic-bezier(.2,.55,.2,1)'; bw.style.transform='rotate('+RLT.ball+'deg)'; }
    var C3 = window.FELT_CASINO, d3 = RLT.dock && C3 && C3.rlSpin; if(d3) dur = lite ? 5200 : 7400;
    var tk = 0, ti = setInterval(function(){ if(++tk>(d3?8:12)){ clearInterval(ti); return; } sound('chip'); }, d3 ? 700 : 260);
    var done = function(){
      if(RLT.d3 && C3 && C3.chips && C3.chips.on && !done.swept){
        // sweep the losers and pay the winners in 3D first, then show the result
        var pay = {}; for(var k in RLT.bets){ var x = rlWin(k, res.n); if(LT && k.indexOf('n:')===0 && x>0){ var hit = (res.lightning||[]).filter(function(q){ return q.n===res.n; })[0]; x = hit ? hit.x : 29; } pay[k] = x>0 ? RLT.bets[k]*(x+1) : 0; }
        done.swept = true; C3.chips.resolve(pay).then(done, done); return;
      }
      RLT.spinning = false; RLT.res = res; RLT.last.unshift(res.n); if(RLT.last.length>12) RLT.last.pop(); if(!RLT.fun){ var H = rlHist(); H.unshift(res.n); PREF.rlHist = H.slice(0,100); savePref(); }
      if(!RLT.fun && CP.me) CP.me.player.bank = res.bank;
      if(!RLT.fun && rlTotal() > res.bank) RLT.bets = {};   // the same bet again only stays down while you can pay for it
      if(res.win > res.bet){ sound('win'); if(res.win - res.bet >= 3500 && typeof cinema==='function') winCine('Roulette', res.n+' · +'+fmt(res.win - res.bet), res.win - res.bet >= 10000 ? 3 : 2); else winPop('+'+fmt(res.win - res.bet)); } else sound(res.win ? 'chip' : 'lose');
      cRenderModal(); if(!RLT.fun) cCall('comp.me').then(cGotMe).catch(function(){});
    };
    if(d3) C3.rlSpin(res.n, dur).then(function(){ setTimeout(done, 350); }); else setTimeout(done, dur + 120);
  }).catch(function(e){ RLT.spinning=false; CP.err=(e&&e.message)||'Couldn’t spin.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-rl],[data-rlchip],[data-rlmode]'); if(!t || RLT.spinning) return;
  if(t.hasAttribute('data-rlmode')){ RLT.mode = t.getAttribute('data-rlmode'); RLT.lit = null; cRenderModal(); return; }
  if(t.hasAttribute('data-rlchip')){ RLT.chip = +t.getAttribute('data-rlchip'); cRenderModal(); return; }
  var k = t.getAttribute('data-rl'), nx = (RLT.bets[k]||0) + RLT.chip;
  if(rlTotal() + RLT.chip > rlBank()){ CP.err = 'Not enough chips for that.'; cRenderModal(); return; }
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
var CR3_KEYS = ['pass','dont','field','place6','place8','any7','craps','hard4','hard6','hard8','hard10','yo','horn','ce','buy4','buy10','lay4','lay10','place5','place9','podds','dodds','come','come4','come5','come6','come8','come9','come10'];
function cr3dBet(key, v){
  if(CRP.rolling || CRP.resolving) return false;
  var st = crState();
  if(/^come\d/.test(key)){ if(v>0) toast('Drop chips on COME. They move to their own number by themselves.'); return false; }
  if(v>0){ var nb = JSON.parse(JSON.stringify(CRP.bets)); nb[key] = (nb[key]||0) + v; var no = FELT_CRAPS.refuse(st, nb); if(no){ toast(no); return false; } }
  if(v>0 && crPending() + v > crBank()){ toast('Not enough chips for that.'); return false; }
  var nx = (CRP.bets[key]||0) + v;
  if(nx < 0){ toast('That bet stays up until it wins or loses.'); return false; }
  if(nx) CRP.bets[key] = nx; else delete CRP.bets[key];
  CRP.res = null; CP.err=''; sound('chip'); CRP.from3d = true; cRenderModal(); CRP.from3d = false; return true;
}
function cr3dSync(){
  var C = window.FELT_CASINO; if(!CRP.d3 || !C || !C.chips || !C.chips.on || C.chips.game!=='craps') return;
  if(!C.chips.busy) C.chips.stacks(Math.max(0, crBank() - crPending()));
  if(!CRP.from3d && !CRP.rolling && !CRP.resolving){ var b = {}; CR3_KEYS.forEach(function(k){ var a = crAmt(k); if(a) b[k] = a; }); C.chips.bets(b); }
  C.chips.acts(CRP.rolling || CRP.resolving ? [] : tbPlatesFor());
}
function cr3dHTML(err){
  var st = crState(), res = CRP.res, bank = crBank(), pend = crPending(), up = FELT_CRAPS.onTable(st);
  var h = '<i class="rldock rl3d"></i>'+cpDockTag()+'<div class="rl3top"><h3>Craps</h3><span class="dim">'+(st.p?'The point is <b>'+st.p+'</b>':'Come-out roll')+'</span></div>'+err;
  h += '<div class="crtop"><div class="crtray'+(CRP.rolling?' rolling':'')+'">'+crDie(CRP.d[0],0)+crDie(CRP.d[1],1)+'</div><div class="crinfo">';
  if(CRP.rolling) h += '<div class="hint">Dice are out</div>';
  else if(res) h += '<div class="crsum">'+res.sum+'</div><div class="dim">'+esc(res.msg)+(res.back?'<b class="nt up">Paid '+fmt(res.back)+'</b>':'')+'</div>';
  else h += '<div class="hint"><b>Drag chips</b> onto the Pass Line, the Field, a number or the center bets. Tap a stack to pick a chip, then tap a spot.</div>';
  if(!CRP.rolling && st.p && st.pass && !st.podds && !CRP.bets.podds) h += '<div class="hint"><b>Tip:</b> put chips on <b>PASS ODDS</b>. It pays the true odds, so the house keeps nothing.</div>';
  h += '</div></div>';
  if(CRP.last.length) h += '<div class="rllast crlast">'+CRP.last.slice(0,8).map(function(n){ return '<i class="'+(n===7?'c-r':'c-k')+'">'+n+'</i>'; }).join('')+'</div>';
  h += '<div class="rl3bet"><span>'+(pend||!up?'New bets <b>'+fmt(pend)+'</b>':'')+(up?(pend?' · riding':'Riding')+' <b>'+fmt(up)+'</b>':'')+'</span><span>Bank <b>'+fmt(bank - pend)+'</b></span></div>';
  h += '<div class="cbtns"><button class="btn gold" data-c="crroll"'+(CRP.rolling||CRP.resolving||(!pend&&!up)||pend>bank?' disabled':'')+'>'+(pend?'Roll · '+fmt(pend):up?'Roll':'Place a bet')+'</button><button class="btn ghost" data-c="crclear"'+(CRP.rolling||!pend?' disabled':'')+'>Clear</button></div>';
  if(res && !CRP.rolling){ var pr = crPresses(); if(pr.length || crSameOk()) h += '<div class="cbtns crquick">'+pr.map(function(k){ return '<button class="btn ghost" data-c="crpress" data-k="'+k+'">Press '+(k.indexOf('hard')===0?'hard ':'')+k.replace(/\D/g,'')+' · +'+fmt(st[k])+'</button>'; }).join('')+(crSameOk()?'<button class="btn ghost" data-c="crsame">Same bets · '+fmt(crLastTotal())+'</button>':'')+'</div>'; }
  h += '<button class="rl3board" data-c="crboard">'+(CRP.board?'Hide the odds':'What each bet pays')+'</button>';
  if(CRP.board) h += '<p class="fine">C & E pays 3 to 1 on 2, 3 or 12 and 7 to 1 on 11. Buy pays 2 to 1 less 5%. Lay wins when a 7 comes first, 1 to 2 less 5%.</p>'+oddsBar(ODDS.craps, ['1.4%','pass line']);
  return h;
}
function crHTML(err){
  if(CRP.d3){ setTimeout(cr3dSync, 0); return cr3dHTML(err); }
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
    return n===6||n===8 ? '<button class="crx crn" data-cr="place'+n+'"'+(CRP.rolling?' disabled':'')+'><b>'+(n===6?'SIX':'EIGHT')+'</b><small>place · 7 to 6</small>'+on+(crAmt('place'+n)?rlChip(crAmt('place'+n)):'')+'</button>' : n===4||n===10 ? '<button class="crx crn" data-cr="buy'+n+'"'+(CRP.rolling?' disabled':'')+'><b>'+(n===4?'FOUR':'TEN')+'</b><small>buy · 2 to 1 less 5%</small>'+on+(crAmt('buy'+n)?rlChip(crAmt('buy'+n)):'')+'</button>' : '<button class="crx crn" data-cr="place'+n+'"'+(CRP.rolling?' disabled':'')+'><b>'+(n===5?'FIVE':'NINE')+'</b><small>place · 7 to 5</small>'+on+(crAmt('place'+n)?rlChip(crAmt('place'+n)):'')+'</button>';
  }).join('')+'</div>';
  h += crSpot('field','FIELD','3 · 4 · 9 · 10 · 11 pay 1 to 1 · 2 pays 2 to 1 · 12 pays 3 to 1','crfield');
  h += '<div class="crprops">'+crSpot('any7','ANY 7','4 to 1','crprop')+crSpot('craps','ANY CRAPS','2 · 3 · 12 · 7 to 1','crprop')+crSpot('yo','YO 11','15 to 1','crprop')+crSpot('horn','HORN','2 · 3 · 11 · 12','crprop')+crSpot('ce','C & E','craps 3:1 · 11 7:1','crprop')+'</div>';
  h += '<div class="crprops crhard">'+[[4,'7'],[6,'9'],[8,'9'],[10,'7']].map(function(x){ return crSpot('hard'+x[0],'HARD '+x[0],'as a pair · '+x[1]+' to 1','crprop'); }).join('')+'</div>';
  h += '<div class="crprops crlay">'+crSpot('lay4','LAY 4','wins on a 7 · 1 to 2 less 5%','crprop')+crSpot('lay10','LAY 10','wins on a 7 · 1 to 2 less 5%','crprop')+'</div>';
  h += crSpot('come','COME','a new pass line of its own, once there is a point','crfield')+'<div class="crprops crlay">'+crSpot('podds','PASS ODDS','true odds, up to 10 times','crprop')+crSpot('dodds','DON’T ODDS','true odds, up to 10 times','crprop')+'</div>';
  h += crSpot('dont','DON’T PASS BAR','12 is a push','crdont')+crSpot('pass','PASS LINE','1 to 1','crpass')+'</div>';
  var bank = crBank(), pend = crPending(), up = FELT_CRAPS.onTable(st);
  // idea #120: Press doubles a place or hard bet that just hit; Same Bets puts last roll's chips back down
  if(res && !CRP.rolling){ var pr = crPresses(); if(pr.length || crSameOk()) h += '<div class="cbtns crquick">'+pr.map(function(k){ return '<button class="btn ghost" data-c="crpress" data-k="'+k+'">Press '+(k.indexOf('hard')===0?'hard ':'')+k.replace(/\D/g,'')+' · +'+fmt(st[k])+'</button>'; }).join('')+(crSameOk()?'<button class="btn ghost" data-c="crsame">Same bets · '+fmt(crLastTotal())+'</button>':'')+'</div>'; }
  h += '<div class="rlchips">'+[10,25,100,500,1000,5000,25000].map(function(v){ return '<button class="rlpick'+(CRP.chip===v?' on':'')+'" data-crchip="'+v+'"'+(v>bank?' disabled':'')+'>'+rlChip(v)+'</button>'; }).join('')+'</div>';
  h += oddsBar(ODDS.craps, ['1.4%','pass line']);
  h += '<div class="cbtns"><button class="btn gold" data-c="crroll"'+(CRP.rolling||(!pend&&!up)||pend>bank?' disabled':'')+'>'+(pend?'Roll · '+fmt(pend):up?'Roll':'Place a bet')+'</button><button class="btn ghost" data-c="crclear"'+(CRP.rolling||!pend?' disabled':'')+'>Clear</button></div>';
  h += '<p class="fine">'+(CRP.fun?'Fun chips: '+fmt(bank)+(bank<10?' · <a href="#" data-c="funrefill">get 5,000 more</a>':'')+'. Nothing to win or lose for real.':'Bank '+fmt(bank)+(up?' · '+fmt(up)+' riding on the table':'')+'. Pass, Don’t Pass, Place, Buy, Lay and Hardway bets stay up until they win or lose (hardways lose on a 7 or the easy way). Field and the center bets are for one roll and stay on the board for the next one. Buy and Lay pay true odds less a 5% commission. No table limit.')+'</p>';
  return h;
}
function crPresses(){
  var res = CRP.res, st = crState(); if(!res || !res.d) return [];
  return ['place5','place6','place8','place9','hard4','hard6','hard8','hard10'].filter(function(k){
    var n = +k.replace(/\D/g,''); if(res.sum!==n || !st[k] || CRP.bets[k]) return false;
    return k.indexOf('hard')===0 ? res.d[0]===res.d[1] : true; });
}
function crLastTotal(){ var t=0, L = CRP.lastBets||{}, st = crState(); for(var k in L) if(!crNo(k, st)) t += L[k]; return t; }
function crNo(k, st){ return st.p ? k==='pass' || k==='dont' : k==='come' || k==='podds' || k==='dodds'; }   // can't go down at this moment
function crSameOk(){ return !crPending() && crLastTotal() > 0 && crLastTotal() <= crBank(); }
function crAddBets(add){
  var st = crState(), t = 0; for(var k in add) t += add[k];
  if(crPending() + t > crBank()){ CP.err='Not enough chips for that.'; cRenderModal(); return; }
  var all = JSON.parse(JSON.stringify(CRP.bets)); for(k in add) all[k] = (all[k]||0) + add[k]; var no = FELT_CRAPS.refuse(st, all); if(no){ CP.err = no; cRenderModal(); return; }
  if(crPending() + FELT_CRAPS.onTable(st) + t > FELT_CRAPS.MAX){ CP.err='That is over the table limit.'; cRenderModal(); return; }
  for(var k in add) CRP.bets[k] = (CRP.bets[k]||0) + add[k]; CP.err=''; sound('chip'); cRenderModal();
}
function crPress(k){ if(CRP.rolling || crPresses().indexOf(k)<0) return; var o = {}; o[k] = crState()[k]; crAddBets(o); }
function crSame(){ if(CRP.rolling || !crSameOk()) return; var o = {}, L = CRP.lastBets, st = crState(); for(var k in L) if(!crNo(k, st)) o[k] = L[k]; crAddBets(o); }
function crOpen(fun){
  CRP.fun = !!fun; CRP.res = null; CRP.bets = {}; CRP.rolling = false; CRP.board = false; CP.err='';
  var C3 = window.FELT_CASINO; CRP.d3 = !fun && !!(C3 && C3.crFocus && C3.crFocus(true) && C3.crChips({onBet: cr3dBet, onAct: tbPlatePress, sound: sound}));
  CP.modal='craps'; cRenderModal();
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
    var bets = {}; for(var k in CRP.bets) if(CRP.bets[k]) bets[k] = CRP.bets[k];
  CRP.lastBets = JSON.parse(JSON.stringify(bets));   // for Same Bets (idea #120)
  before = JSON.parse(JSON.stringify(before));
  CRP.rolling = true; CRP.res = null; CP.err=''; sound('chips'); cRenderModal();
  var go;
  if(CRP.fun){
    var st = FELT_CRAPS.clean(before); FELT_CRAPS.LINE.forEach(function(k){ st[k] += bets[k]||0; });
    var rnd = crypto.getRandomValues(new Uint32Array(2)), d = [1 + rnd[0]%6, 1 + rnd[1]%6];
    var one = {}; FELT_CRAPS.ONE.forEach(function(k){ one[k] = bets[k]||0; }); var r = FELT_CRAPS.roll(st, one, d);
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
      var keep = {}; FELT_CRAPS.AGAIN.forEach(function(k){ if(bets[k]) keep[k] = bets[k]; });
      var kt = 0; for(var k in keep) kt += keep[k]; CRP.bets = kt <= (CRP.fun ? funBank() : res.bank) ? keep : {};
      if(!CRP.fun && CP.me) CP.me.player.bank = res.bank;
      if(res.back){ sound('win'); if(res.back - res.bet >= 3500 && typeof cinema==='function') winCine('Craps', res.sum+' · +'+fmt(res.back - res.bet), res.back - res.bet >= 10000 ? 3 : 2); else winPop('Paid '+fmt(res.back)); } else if(res.sum===7 && before.p) sound('lose');
      var C3 = window.FELT_CASINO;
      if(CRP.d3 && C3 && C3.chips && C3.chips.on){
        // sweep the losers and pay the winners on the real layout, then redraw what rides
        var st0 = FELT_CRAPS.clean(before); FELT_CRAPS.LINE.forEach(function(k){ st0[k] += bets[k]||0; });
        var one0 = {}; FELT_CRAPS.ONE.forEach(function(k){ one0[k] = bets[k]||0; });
        var pay = {}; (FELT_CRAPS.roll(st0, one0, res.d).lines||[]).forEach(function(l){ if(l.stay || CR3_KEYS.indexOf(l.k)<0) return; pay[l.k] = l.won >= 0 ? l.amt + l.won : 0; });
        if(Object.keys(pay).length){ CRP.resolving = true; var fin = function(){ CRP.resolving = false; cRenderModal(); }; C3.chips.resolve(pay, 0, true).then(fin, fin); }
      }
      cRenderModal(); if(!CRP.fun) cCall('comp.me').then(cGotMe).catch(function(){});
    }, dur + 80);
  }).catch(function(e){ CRP.rolling=false; CP.err=(e&&e.message)||'Couldn’t roll.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-cr],[data-crchip]'); if(!t || CRP.rolling) return;
  if(t.hasAttribute('data-crchip')){ CRP.chip = +t.getAttribute('data-crchip'); cRenderModal(); return; }
  var k = t.getAttribute('data-cr'), st = crState();
  var nb = JSON.parse(JSON.stringify(CRP.bets)); nb[k] = (nb[k]||0) + CRP.chip; var no = FELT_CRAPS.refuse(st, nb); if(no){ CP.err = no; cRenderModal(); return; }
  if(crPending() + CRP.chip > crBank()){ CP.err='Not enough chips for that.'; cRenderModal(); return; }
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
  h += '<ul class="wn"><li><b>Walk the floor.</b> Tap any table and your character walks over and sits down.</li><li><b>Earn your stack.</b> New players start at 0. Daily challenges pay 6,000 to 10,000 chips each, and darts, axes, archery, golden chips and the Grand Wheel are free.</li><li><b>Grand Wheel.</b> Free spins every 4 hours, plus a daily bonus.</li><li><b>Boutique.</b> Spend winnings on hats, glasses and funny props.</li></ul>';
  if(CZ_READY.length>1) h += '<p class="hint"><b>Pick your casino.</b> You can change it any time in the menu.</p>'+czThemeGrid();
  else h += '<p class="hint">More casino looks are on the way. Check <b>Menu → Update log</b> to see what’s new.</p><div class="cbtns"><button class="btn gold" data-c="close">Let’s go</button></div>';
  return h;
}

/* ---------- update log ("update book") ---------- */
// 5.0 lands with the Grand Update at midnight CT (06:00 UTC, Monday Dec 14); before that the log still shows 4.11
var CZ_V5 = Date.now() >= Date.parse('2026-12-14T06:00:00Z') || /[?&]v5=1/.test(location.search);
var CZ_VER = CZ_V5 ? '6.0' : '4.11';
var CZ_UPDATES = [
  ['6.0','January 2027','The biggest update yet',['Game of the Week: one game pays double XP from Monday to Sunday, and 25 rounds there pay 10,000 chips. Look for the big purple sign.','Daily challenges now really change every day.','Played FELT before this update? 10,000 chips and the title Early Player are waiting for you.','Drinks that do something: tap a glass at either bar to run faster, grow huge, shrink, trail confetti or turn to gold.','A brand new casino: a round hall under a glass dome, four levels of balconies looking down on Blast Off, rivers, fountains, marble and gold statues and a grand chandelier.','Everything looks new up close: polished wood, padded leather, real glass, glowing signs and soft light. And it runs smoother.','No more menu games. Every game is a real thing on the floor you play with real chips: horse racing, darts, axe throwing, archery, Plinko, keno, pull tabs, the stock exchange and the sportsbook.','The Chip Bank has a huge round steel vault door that swings open when you walk up. Drop chips on the counter to save them and earn interest every day.','FELT Speedway is a room of the casino now: walk straight in from the floor, watch the track and race karts against friends or bots.','Five new games you play on real pieces: Mines (flip stone tiles, fill the cart with gems, miss the bombs), Tower Climb (eight floors of doors and one brave duck), Dice (four ten-sided dice and an arrow you slide), Dragon Tiger and Mississippi Stud.','New to a game? The first time you sit down, a gold arrow points at the real table and shows you how to play in three short steps. Press How to play to see it again.','Roulette and craps have SPIN and ROLL plates right on the table.','The themed slots in the Slot Hall have five real reels that roll behind the glass. Bet with chips, press SPIN, and winning tiles jump out along the line.','Open the Grand Wheel from anywhere and you go right up to it to watch your spin.','The Trophy Case: 24 gold trophies to earn all over the casino, each with its own chip reward.','Daily Chests: seven treasure chests by the entrance. Open one a day. Miss a day and you keep your place.','Make It Rain: load the gold cannon and rain your chips over the whole casino.','The Card Room: Silver, Gold and Black metal cards, engraved with your name and shown beside it. When the Black Card walks in, everyone hears about it.','The Auction House: bid on treasures that float over your head. Get topped and your chips come right back.','The Hall of Gold: raise a gold statue of your own character by the front doors.','The Sign Shop: put your name on a real table. The machine engraves a brass plate and it hangs over that table for everyone to see.','The Penthouse. Buy your own suite over the city, furnish it with a fireplace, pool table, aquarium, grand piano, hot tub and dance floor, have friends up or throw a party for everyone. Anyone can look around the model suite.','The Big Spin: a game show on its own stage by the entrance. You and two regulars spin the giant drum wheel, one spin or two, closest to 100 without going over.','Slot tournaments: six players, fifteen spins each, 45 seconds. Everyone rides a column that climbs with their score, and the top three get paid.','Darts Duel: step up to one big board against Pip, Ozzy or Nova. You aim with the mouse, five darts each, highest total wins.','Ring Roll: a full-size arcade ramp. Nine balls, flick them up the lane and off the hop into the rings.','New real 3D machines: Coin Falls, The Claw and the Bingo Hall, where one draw plays for the whole casino. Plus four free skill games: Hoops, Mole Mania, Stop the Light and Air Hockey against a robot.','The Rooftop: take the private lift up to a pool under the open sky, fire pits, a bar and the whole city. Launch fireworks with your chips and everyone up there watches.','Liar\u2019s Dice: sit down with Ozzy and Nova. Three cups, three dice each, bid on what is hidden and call the liar. Free to play.','A score to beat, every day, at every free skill game. Beat it and your name goes up on the machine, with 1,000 chips once a day for each game.','Target Shootout: a 3D shooting gallery by the Speedway. Ducks, bullseyes and gold stars, 45 seconds, and a combo that climbs to x5. Free to play.','The Showroom: three supercars you can buy with chips and drive around the casino. Test drives are free, and X gets you in and out.','The Pet Shop: a cat, a dog, a penguin or a tiny dragon that follows you around the casino for good.','The Sky Studio: get filmed on level 4 and take over every big screen in the casino.','A new map with real overhead pictures of every level. Tap anywhere to go there.','Craps has the full table now: Come bets, odds behind the line, buy and lay bets, Yo, Horn and C & E.','Blackjack grew up: Perfect Pairs and 21+3 side bets, insurance, and giving up half a bad hand, all with chips on the cloth.','Roulette takes every real bet: splits, corners, streets, dozens, columns and called bets.','Omaha: four cards each, pot limit, on its own tables.','Poker tournaments: six players, one entry, blinds that climb. The last one standing takes most of the pool. Climb the poker ranks from Bronze to Grandmaster.','The golden game: every hour another game turns gold. Play five rounds there for a Lucky Box.','A real pool table with a robot to beat: aim, pull back, put spin on it.','The dance floor: chase the gold tile with your feet, and pick the music on the jukebox.','A wishing well: throw a real chip in the Lady of Luck\u2019s pool. One in twelve wishes comes true.','Everyone is dressed for the casino now: vest, bow tie and a gold chip on the back.','The Road: nine bosses wait at nine games, from Penny at the dartboard to Mr. House himself. Beat them all and a gold statue of you goes up by the entrance.','At every game the camera now steps to the side, so you see the game and not your own back.','The sky follows your own clock: blue days, orange sunsets and city lights at night.','A new look every day of the week: its own carpet, silk banners and big shapes drifting over the round hall. Sapphire Monday has crowns, Lucky Tuesday has clovers, and five more to see.','Photo mode in the Menu: pose, turn the camera and save your picture.','Chip shower: twice an hour it rains gold chips. Run into them to catch them.','Saving for something big? Put one chip on a car, pet, card or the penthouse and watch the gold ring fill.','The Sky Run is on its own open-air terrace now, with a timed course to the summit.','The casino runs smoother: the floor is much lighter to draw, and slower computers adjust by themselves.','The map lists every place in the casino, and one tap takes you there.','Fixed: your character could vanish for a moment when you started walking, and the camera could get stuck when you went straight from one game to another.']],
  ['5.47','Dec 20, 2026','Change your name or PIN',['You can now change your player name or your PIN yourself: Menu → Change name or PIN. Both need your current PIN.','Your chips, rank, friends and everything else stay with you when you rename. You can change your name once a day.','A new PIN signs you out on every other device, so only you can get back in.']],
  ['5.46','Dec 20, 2026','Blast Off: watch the whole flight',['The rocket now climbs slower and stays on screen for the whole flight, so you can watch it all the way up.','A big live multiplier floats right next to the rocket, with the countdown before launch and BOOM when it blows.','When you sit at a Blast Off screen, the camera rises with the rocket and keeps it framed.']],
  ['5.45','Dec 19, 2026','A brighter Blast Off launch pad',['The Blast Off pad has a bright polished launch floor with glowing rings and spotlights on the rocket, instead of the dark rug.','The red tower next to the rocket is gone, so nothing blocks your view of the launch from the seats.']],
  ['5.44','Dec 19, 2026','Economy reset and what’s next',['Everyone’s chips are now half of what they were before the break-in on the moderator account (bank, Chip Bank, stocks and craps bets), to rebalance the economy. Your place on the leaderboard stays the same.','The moderator account is locked with a new code, and chips the intruder gave out were taken back where they could be.','FELT is being heavily developed: big things are coming, and it stays free to play.']],
  ['5.43','Dec 18, 2026','Account security',['Everyone was signed out once for safety. Sign back in with your name and code.','Moderator actions are now recorded, and moderator gifts have a limit.']],
  ['5.42','Dec 18, 2026','Cards fix',['Fixed: at some tables your cards and the board could disappear. Cards now always show; the 3D cards on the felt only replace them when they are really on the table.']],
  ['5.41','Dec 18, 2026','A bigger casino with a grand entrance',['The casino floor is 12 meters bigger. You now arrive in a grand entrance hall, the way the big Vegas resorts greet you: a marble walk lined by two botanical garden beds full of red and white flowers and lit Christmas trees.','Everything you know is still in the same place, just with more room to breathe.']],
  ['5.40','Dec 18, 2026','Gifts for everyone',['The owner can now send chips to every player online at once. Keep an eye on your bank!']],
  ['5.39','Dec 18, 2026','Every area has its place',['The Chess Lounge, Money Row, the Race Book and the Blast Off corner each sit on their own bordered rug with brass posts at the corners, so the floor reads as clear areas instead of things scattered on the carpet.']],
  ['5.38','Dec 18, 2026','Portal to Rarefy, and safer updates',['A glowing portal to Rarefy now stands by the Classic FELT door.','Updates never cost you chips: when the casino restarts, any Blast Off bet, race ticket or sportsbook slip still open is given back first.']],
  ['5.37','Dec 18, 2026','Easier gifts from the owner',['Walk up to anyone and the owner’s bar now has one-tap gift buttons (+500, +1,000, +2,500, +5,000), with Other… for any amount. The bar stays on that player while you stand near them.']],
  ['5.36','Dec 18, 2026','A brand-new rocket',['Blast Off has a new rocket: a sleek pearl body with a long red nose, gold bands, three portholes and two strap-on boosters with their own flames.','The Watch horse races (R) pop-up is gone. The race still runs live outside the Turf Club window.']],
  ['5.35','Dec 18, 2026','A calmer, merrier casino',['The floor got a big clean-up so it feels like a real casino: a darker, quieter ceiling with half the lights, a plain warm dome over Blast Off, and the second giant screen is gone so the Blast Off board stands alone.','New holiday carpet: deep crimson in the center and forest green around it.','Blast Off is back by the front doors on the left, and the rocket now stays in sight for the whole flight instead of vanishing into the ceiling. The Grand Wheel is back on the center stage.','Christmas everywhere: garlands with twinkling lights along the balconies, every archway and the front doors, and wreaths on the columns.','Name tags over tables now show only when you are close, so the room is less busy.','Haven\'t added your email yet? Menu → If FELT moves, email me gets you 25,000 free chips.']],
  ['5.34','Dec 18, 2026','Sky Run start moved',['The Sky Run START is now just behind the Blast Off pad, so it no longer sits in front of the Money Row screens.']],
  ['5.33','Dec 18, 2026','Money Row',['Money Row is open, right next to Blast Off.','Sportsbook: bet on live football, basketball and soccer games between made-up teams every few minutes, and watch the scores on the big board.','FELT Exchange: buy and sell shares in 8 made-up companies whose prices move live. Watch for breaking news!','Chip Bank: park chips in the vault and earn interest every day, 10% on your first 10,000 (up to 7,500 a day). Chips in the bank and in stocks still count on the leaderboard.']],
  ['5.32','Dec 18, 2026','A cleaner front door',['Walking in is cleaner: the plants that blocked the view at the doors moved aside, and the orange ribbon that ran across the ceiling and floor is gone.','The Sky Run START moved to the right side of the Blast Off pad, out of the walkway from the doors.']],
  ['5.31','Dec 18, 2026','Merry Christmas from FELT',['Snow is falling inside the casino. Every few minutes Santa’s sleigh flies over the floor and drops presents: walk into one to open it for 100 chips (one per flight, so leave some for everyone).','Blast Off is still here! A card on your first visit of the day takes you straight to the launch pad.','Add your email for a one-time 25,000 chips (once per email and once per device).','The community goal keeps going: when one is reached, a bigger one starts right away.','Moderator tools: smaller gift amounts, the bar stays on the person you walked up to, and only the owner can type messages to everyone.']],
  ['5.30','Dec 18, 2026','Blast Off takes center stage',['Blast Off is now the centerpiece of the casino: walk in the front doors and the rocket is straight ahead under the big dome, with a bigger rocket and its live board hanging right behind the pad.','The Grand Wheel moved to the front left, by the doors.','Horse racing is easier to find: a green HORSE RACES sign by the doors points to the Turf Club window, and Blast Off and Horse racing are now at the top of the map\'s Go-to list.']],
  ['5.29','Dec 17, 2026','The Chess Lounge',['A chess lounge left of the Grand Wheel: four walnut and marble boards plus a VIP board on a raised dais. Walk up, sit, pick a time control (Bullet to Classical, or No Time Limit) and a wager, and both players press Lock. Both stakes go into the pot; the winner takes it all, a draw splits it.','Play on the 3D board over the table, or press V for a top-down view and a flat 2D board. Click or drag to move, right-click to cancel a premove, F flips the board when you watch.','Watching a game? Bet on White, Black or a draw until move 5. Everyone who backed the result splits the pool. If nobody did, or the game is called off, every bet comes back.','No opponent? Play a house bot (Easy, Club, Sharp or Master) for free. Rated games change your chess rating; the wall board shows the top players and live games.','Give Me Money Please: a board next to the lounge where you can pin a short, funny plea with a chip goal. Other players tip chips, laugh or heart it, and you can say thanks. Plea text is filtered and you can’t tip yourself.','Map and Go to (T) have Chess Lounge and Give Me Money board stops.']],
  ['5.28','Dec 17, 2026','Find your friends',['Friends on the casino floor now get a teal halo at their feet and a FRIEND tag, so you can spot them from across the room. They show up in teal on the map too (M).','A pit boss now walks the Table Games aisle, stopping to watch each game.']],
  ['5.27','Dec 17, 2026','See the whole floor',['Busy tables glow: a warm pool of light under any table with players, and a small light behind every chair, green for an open seat and amber for a taken one.','The map (M, T or the map icon) is a floor plan now. It shows where you are, where your friends are and everyone else on the floor. Tap a room to jump there.','The casino sounds alive: a quiet crowd murmur that changes room by room, soft chimes by the slots, chip clicks in the table pit, and a hush around the poker tables. Menus muffle it. Turn it off with Sound in the menu.','New in the menu: Do not disturb hides the wave / say / give bar when players walk past.']],
  ['5.26','Dec 17, 2026','A calmer casino floor',['The screen is mostly casino now. Your chips and level sit top left. Top right has four small icons: friends, the map (or press T), the shop and the menu.','Props, horse racing, the community goal, feedback and the rest live in the menu. A gold dot on the menu means something new is waiting.','Walk up to a card table and a small card shows the table, its stakes and how many seats are open, with a Sit down button.','Table labels only show up close, so the floor isn’t a wall of name tags. Brass arrows set into the marble at the entrance point to every room.']],
  ['5.25','Dec 17, 2026','Real cards on the felt',['Hold’em cards are real 3D cards now. The dealer slides two to each player, the flop, turn and river land on the felt and flip over, and folded hands slide into the muck.','Your two cards sit face up in front of you. Hide cards turns them face down on the table; other players’ cards flip over when they’re shown.','Fixes: fun-chip slots no longer change your real chip count on screen, pressing Space without enough chips now says so, and craps ignores bad dice or bet amounts.']],
  ['5.24','Dec 17, 2026','Easier to get around',['High Limit has its own glass lift now. It\'s in the Table Games room: step on and it carries you up to the High Limit balcony, and it brings you back down the same way.','Go to (T) has a new Race track window stop that drops you right at the Turf Club glass.','The "watch from the rail" button now shows while bets are open too, so you can see the horses at the gate from anywhere. Press R.']],
  ['5.23','Dec 17, 2026','Blast Off and themed slot machines',['Blast Off: a real 3D rocket on a launch pad by the front doors, with five betting screens in a ring around it. Everyone rides the same rocket. Bet before launch, watch the multiplier climb as it flies, and cash out before it blows up. About 1 launch in 50 blows up right on the pad. Sit at a screen and the camera follows the rocket up through the sky window in the ceiling. It replaces the old Crash game (same fair odds, 99% return).','Every bank of slot machines has a theme now: Vegas Classic with real cherries, bells and BARs, Galaxy, Rainbow Riches, Lucky Sevens, Neon Nights and Ocean Treasure. Each has its own reels, marquee, symbol names and win sound. Payouts did not change.','The MEGAPOT video slots moved to the wall beside the launch pad. Go to (T) now has Blast Off.']],
  ['5.22','Dec 17, 2026','Free chips for your email, and a tag for the owner',['Add your email (Menu → If FELT moves, email me) and get 25,000 free chips, one time per account. Already on the list? Your chips are added the next time you sign in.','The email is only used to send you the new link if FELT gets blocked or moves. You can remove it any time.','Kason, the owner, now has a rainbow MOD / OWNER tag over his name.']],
  ['5.21','Dec 16, 2026','More craps bets, roulette helpers and a daily limit',['Craps: Buy 4 and Buy 10 pay true odds less 5%, and Lay 4 and Lay 10 win on a 7. At the 3D table they are under More bets. After a hit, Press doubles that bet with one tap, and Same bets puts last roll’s chips back down.','Roulette: save up to 4 bet layouts and put one down with a tap. Show hot and cold shades the numbers that came up more or less than usual in your last 100 spins (just for fun, every spin is still random).','Grand Wheel: every 5th timed spin is a Super Spin that multiplies the prize 2x to 5x.','Menu → Daily loss limit: pick how many chips you can lose in a day. Lowering it works at once, raising it or turning it off takes 24 hours.','Classic FELT look settings now give you a look code to share, and you can paste a friend’s code to wear their look.']],
  ['5.20','Dec 16, 2026','Seven new casino games',['Open the Menu and tap More casino games: Casino War, Red Dog, Three Card Poker, Let It Ride, Ultimate Texas Hold’em, Pai Gow Poker and Pull Tabs.','Each one plays with chips from your bank and shows what every bet pays before you place it. The payouts are the real casino ones.','Three Card Poker, Let It Ride and Ultimate Hold’em tell you what most players would do with your hand, so you can learn as you play.']],
  ['5.19','Dec 16, 2026','New table rules and a Practice room',['Hosts of friends’ tables (Classic FELT) get new rules in table settings. Hold’em: bomb pots, antes only, a cap on bets, all-in or fold, the 7-2 game. Blackjack: Bust bonus side bet, resplit aces, a table progressive, up to 3 boxes. In-Between: the mercy rule now really works, plus double or nothing after a win, a rising ante and a Survival mode.','At showdown a short line now says why the winning hand won, poker tables show your SPR, and you can copy the last hand as text.','Hosts can leave a welcome note, add co-hosts and start table votes. Anyone can mute a player for themselves, keep private notes on players and see head-to-head records.','Practice in the Menu: a card-counting trainer, a who-wins quiz and an opening-hands chart. Free, no chips.','Table settings also have sound packs, card dealing speed, a size setting, an easy-read font, a left-handed layout and a pure black room. Press X at a table to hide your cards.']],
  ['5.17','Dec 16, 2026','Free chips and horse racing, one tap away',['A new Earn chips button sits next to your bank. It lists every free way to get chips in one place: daily challenges, the Grand Wheel, the comeback quest, golden chips, FELT Pass rewards, inviting friends, the free arcade games and horse racing. Tap any of them to go straight there.','Bet on horse racing from anywhere: a Bet on horse racing button sits above Go to, and it is in the menu too. A new race runs every minute.','Go to (T) now also takes you to the Race Book, the arcade, axe throwing and archery.','When you don’t have enough chips for something, the message now links to the ways to earn more.','Tapping your chip count opens the Grand Wheel again (it used to close right away), and the top bar fits on phones.']],
  ['5.16','Dec 16, 2026','See the whole roulette wheel',['Your own character no longer stands in front of the roulette wheel. When you play roulette, craps or slots at the table, your character and anyone standing in the way step out of the shot.','The roulette camera sits higher and further back, so the whole wheel, the whole layout and your chips are all in view, centered next to the bet panel. Your chip stacks are shorter so they no longer cover the outside bets.']],
  ['5.15','Dec 16, 2026','Slots at the real machine',['Walk up to a slot machine and you sit down right at it. The reels on the cabinet are the game now: your spin lands on the real 3D reels.','Grab the red lever to spin (or press Space). The bet card is small and tucked in the corner.','Table name tags hide while you play a game so they don’t hang over the view.']],
  ['5.14','Dec 16, 2026','More natural walking',['Characters now shift their weight from foot to foot as they walk and lean into turns, so walking, backing up and strafing look smoother.','Arms and legs are a little sturdier.','Hold’em and In-Between drop the bet slider: push chips onto the felt, or tap a quick bet like Half pot and watch those chips slide out in front of you.']],
  ['5.13','Dec 16, 2026','A casino that makes sense',['The floor is laid out like a real resort casino now: the poker pit sits around the bar in the middle, blackjack, roulette and craps share the Table Games room on the left, slots fill the right side, and baccarat and sic bo are in the Luck Room.','Wooden archways name every room, and a glowing amber river runs overhead along the main walkway, so you can follow it around the floor.','The race track is rebuilt and closer to the window: galloping horses with jockeys, a packed grandstand, a FELT DOWNS flower garden, a starting gate and a winner\'s circle. Press R (or the button) during a race to watch from the rail.','The Sky Run is rebuilt: climb chip towers, cross a bridge of sliding cards, ride spinning roulette wheels and floating dice to the summit. A gold marker shows your next jump, and the summit sets off fireworks.']],
  ['5.12','Dec 16, 2026','Every table game with real chips',['At a blackjack table your chips now sit in front of you as 3D stacks. Drag a chip into your betting circle to bet, or tap a stack and then tap the circle. Grab a chip out of the circle to take it back.','In Hold’em your stack sits along the rail. On your turn, push chips forward onto the felt to size your bet or raise, then press Bet or Raise and they slide into the pot.','In-Between works the same way: push chips toward the cards to size your bet. Win and the dealer pays you right beside it. Side seats now face the table properly.','Craps too: walk up to the craps table and the camera leans over the layout. Your stacks sit on the rail. Drag chips onto the Pass Line, the Field, Six, Eight, the hardways or the center bets, roll, and watch the dealer sweep or pay each bet. Yo, Horn and C & E are under More bets.','Your bet stays on the felt in front of you while the hand plays out.']],
  ['5.11','Dec 16, 2026','Roulette with real chips',['Roulette is played on the table now, not in a menu. Sit down and your chips are stacked in front of you by value. Grab a chip and drag it onto a number or a box on the felt, or tap a stack and then tap a spot. Grab a chip off the felt to take it back.','When the ball lands, the dealer sweeps the losing chips away, pays the winners right next to your bet, and slides everything back to your stacks.','Dozens, columns and the odds are one tap away under More bets.']],
  ['5.10','Dec 16, 2026','Make your character',['A free character creator: Menu → Your character (or the Create tab in the Boutique). Pick a skin color, body shape, hairstyle and hair color, eyes, brows, a top, pants and shoes. Everything there is free.','Your character turns and faces the way you walk, backwards and sideways too, instead of sliding backwards while facing forward.']],
  ['5.9','Dec 16, 2026','Earn your stack',['New accounts now start with 0 chips. Everyone earns their first stack, so making a new account gets you nothing.','How to get chips with none: daily challenges (6,000 to 10,000 each, Menu → Daily challenges), the comeback quest (3 rounds of darts, axes or archery upstairs pay 2,500), golden chips hidden on the floor, and the free Grand Wheel spin. Then take your stack to the tables.','Players who already have an account keep their chips.']],
  ['5.8','Dec 16, 2026','A real roulette wheel',['Roulette has a real 3D wheel now. Open it and the camera moves to the wheel, the ball rolls the track, rattles and drops into the winning pocket. When nobody is playing, the wheel spins on its own and guests sit down to watch.','Odds and payouts on every bet for roulette, craps, baccarat and sic bo, so you always know what a bet pays and how likely it is.','A giant stadium jumbotron over the floor: live tables, big wins and who is hot right now.','Two new free arcade games: Chip Stacker and Chip Shuffle. Your best scores are saved and earn Pass XP.','The Sky Run course stays out of the way until you walk up to its START pad.']],
  ['5.7','Dec 16, 2026','Daily challenges',['Daily challenges: three a day, the same for everyone, paid in chips. One skill game (darts, axes or archery), one table game, and one big one (the Sky Run or golden chips). 6,000 to 10,000 chips each, plus 5,000 for clearing all three. Menu → Daily challenges.','The leaderboard matters now: the top 10 wear a colored name tag on the casino floor. #1 gets a gold crown tag that says #1 RICHEST, #2 silver, #3 bronze. Ranks update every minute.','Screen pranks in the Boutique: Slime bucket turns their whole screen green, Ink splat blacks it out, Dizzy potion spins it, Confetti cannon fills it. Press G near someone. They can click to wipe it off.','To stop alt accounts, chips can’t move between accounts on the same device: no gifts, no item gifts, no invite bonus, and no sitting at the same table.','Poker and blackjack: your own character no longer blocks the cards, the camera keeps your cards above the buttons, and blackjack results take less room. Bots can never freeze a table now: a stuck bot turn is played for it after a few seconds.']],
  ['5.6','Dec 15, 2026','Real high stakes',['High Limit now has 2,500/5,000 and 5,000/10,000 poker, and blackjack at 5,000 and 10,000. The biggest tables are only in the High Limit salon upstairs.','A luck corner in High Limit with the money wheel, crash, plinko, keno and scratch-offs.','A calmer floor: fewer guests wandering around, and table labels only show up close.']],
  ['5.5','Dec 15, 2026','Fits every screen',['Every table game now fits on shorter screens like Chromebooks and laptops, so the bet buttons are always visible.','Fair play: a new account made in another browser or a private window on the same device, while your other account is low on chips, starts at 0. Finish the comeback quest upstairs to earn a fresh stack.']],
  ['5.4','Dec 15, 2026','Tell us anything',['A Feedback button sits in the corner everywhere in the game. Report a bug or suggest a change, and a screenshot of the game is attached for you. You can add your own picture or paste one too.','Drag your chips onto the table to bet and raise.']],
  ['5.3','Dec 15, 2026','The Turf Club',['A giant window on the right wall looks out on a floodlit horse track. Races run for everyone at once, and you can bet on them at the Race Book.','VIP Overlook balcony above the track, past the Chill Rooms.','A four-sided jumbotron over the pit shows the race, who is hot and the top players. A Big Wins marquee shows jackpots live.','Five-reel video slots in four themes, and a casino-wide MEGAPOT that grows with every slot spin.','Eight themed slot banks.','New in the Boutique: expressions, suits and celebrations (press V).','Seated view: the camera sits just behind your chair and you see yourself at the table.','Characters walk naturally, with no foot sliding.','Slots fixed: spins could fail after the bet was taken.','Clean usernames only.']],
  ['5.2','Dec 15, 2026','A real casino floor',['Poker moved to the center of the floor. Blackjack and In-Between have their own Table Games room.','Upstairs: the High Limit salon (big-stakes poker and blackjack) and three Chill Rooms with sofas, pool, darts and a private card table.','Press T to Go to any game in one step.','Golden chips: three are hidden around the casino every day. Find them for bonus chips.','New games: baccarat, sic bo, video poker, keno, hi-lo, plinko, crash, scratch-offs and a money wheel, plus Grand Wheel spin packs.','Lightning roulette, craps prop bets, and no max bets at the tables.','FELT Pass season 2: 50 tiers, daily and weekly missions, and double XP on weekends.','Fair play: gifts and invite bonuses only count between real players on different devices, and competitive tables are dealt by the server.','The Boutique has a weekly Featured shelf, titles, saved outfits, gifts for friends and harmless pranks (press G).','Jackpots shower coins over the winner for the whole casino to see.','Smoother walking and turning, nicer tables, chips and lighting, and a cleaner menu with profiles and a notice board.']],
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
  CZ_UPDATES.filter(function(u, i){ return window.FELT_DEMO ? !i : (CZ_V5 || u[0]!=='5.0'); }).forEach(function(u, i){
    h += '<section class="czupv'+(i?'':' cur')+'"><div class="czuph"><b>v'+u[0]+' · '+esc(u[2])+'</b><small>'+esc(u[1])+'</small></div><ul>';
    u[3].forEach(function(x){ h += '<li>'+esc(x)+'</li>'; });
    h += '</ul></section>';
  });
  return h + '</div>';
}
function czUpdNew(){ try{ return localStorage.getItem('felt.seenVer')!==CZ_VER; }catch(e){ return false; } }
function czUpdSeen(){ try{ localStorage.setItem('felt.seenVer', CZ_VER); }catch(e){} }

/* ---------- the Grand Update splash (shown once per player when 5.0 lands) ---------- */
var GRAND = { ver:'6.0', title:'The Biggest Update Yet', date:'January 2027',
  items: [
    ['building','A brand new casino','A round hall under a glass dome, with four levels of balconies, rivers, fountains and statues.'],
    ['chip','Real tables, real chips','No more menu games. Every game is a real 3D thing on the floor that you play with your chips.'],
    ['trophy','The Auction House','Bid on treasures that float over your head. If someone tops you, your chips come right back.'],
    ['crown','The Card Room','Silver, Gold and Black metal cards, engraved with your name and shown beside it.'],
    ['gift','Make It Rain','Load the gold cannon and rain your chips over the whole casino, with your name in lights.'],
    ['users','A map you can tap','Real overhead pictures of every level. Tap any spot and you are there.']
  ] };
function czGrandDue(){ if(window.FELT_DEMO) return false; if(/[?&]grand=1/.test(location.search)) return true; if(navigator.webdriver) return false; if(String(CZ_VER).split('.')[0] < '5' && Date.now() < Date.parse('2026-12-14T06:00:00Z')) return false; try{ return localStorage.getItem('felt.grand')!==GRAND.ver; }catch(e){ return false; } }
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
function czFriendsLoad(){ cCall('comp.friends').then(function(r){ CZ.friends = r; var Cf = window.FELT_CASINO; if(Cf && Cf.setFriends) Cf.setFriends(((r && r.friends) || []).map(function(f){ return f.name; })); if(CZ.sheet==='friends') czSheet(); }).catch(function(){}); czOnlineLoad(); }
// who's online right now (everyone, not just friends): in the Friends sheet and when you hover the "N online" pill
CZ.onl = null; CZ.onlAt = 0;
function czOnPopPaint(){ var el = $('czOnPop'); if(!el || !CZ.onPop) return;
  var O = CZ.onl, h = '<b>'+fmt(CZ.online||0)+' online</b>';
  if(!CP.me) h += '<small>Sign in to see who’s on</small>';
  else if(!O) h += '<small>Loading…</small>';
  else if(!O.players.length) h += '<small>Just you right now</small>';
  else { h += O.players.slice(0, 12).map(function(p){ return '<span><i class="livedot"></i>'+esc(p.name)+'<em>'+esc(czWhere(p.at) || (p.lobby ? 'In the casino' : 'Online'))+'</em></span>'; }).join(''); if(O.players.length>12) h += '<small>+'+(O.players.length-12)+' more · click to see everyone</small>'; else h += '<small>Click to see everyone</small>'; }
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
function czOnlineLoad(){ if(!CP.me) return Promise.resolve(null); CZ.onlAt = Date.now();
  return cCall('comp.online').then(function(r){ CZ.onlineList = CZ.onl = r; if(r && r.total) CZ.online = r.total; if(CZ.sheet==='friends') czSheet(); czOnPopPaint(); return r; }).catch(function(){ return null; }); }
function czWhere(at){ if(!at) return null; if(at.solo) return 'Playing solo'; var tn = window.FELT_CASINO && FELT_CASINO.tableNum ? FELT_CASINO.tableNum(at.code) : null; return (tn ? 'Table '+tn+' · ' : 'Playing ')+(CZ_NAMES[at.game]||at.game)+(cStakes(at.game, at.stakes)?' · '+cStakes(at.game, at.stakes).label:''); }
function czCodeCard(big){ var R = (CP.me && CP.me.refer) || {bonus:2500, welcome:1500, hands:5};
  return '<div class="lx-code'+(big?' big':'')+'"><div style="min-width:0;position:relative;z-index:1"><small>Your invite code</small><div class="lx-cv">'+esc(czCode())+'</div></div><button class="btn gold sm" data-c="copyinv">'+(navigator.share?'Share':'Copy link')+'</button><div class="lx-cs">Friends type it when they sign up, or use your link. You get <b>+'+fmt(R.bonus)+'</b>, they get <b>+'+fmt(R.welcome)+'</b> after '+R.hands+' hands.</div></div>'; }
function czFriendsHTML(err){
  var F = CZ.friends, O = CZ.onlineList, tab = CZ.ptab || 'online', nfr = F ? F.friends.length : 0, req = F ? F.requests.length : 0;
  var h = '<div class="czkick"><span class="livedot"></span> Live now</div><h3>Players</h3>'+err;
  h += czCodeCard(false);
  h += '<div class="cztabs lx-seg" role="tablist"><button type="button" class="'+(tab==='online'?'on':'')+'" data-cz="ptab" data-t="online">Online · '+fmt((O&&O.total)||CZ.online||1)+'</button><button type="button" class="'+(tab==='friends'?'on':'')+'" data-cz="ptab" data-t="friends">Friends'+(nfr?' · '+nfr:'')+(req?' <i class="czdot in"></i>':'')+'</button></div>';
  if(tab==='online'){
    if(!O) return h + '<div class="loading" style="padding:18px"><div class="spin"></div></div>';
    if(!O.players.length) return h + '<div class="lx-empty">You’re the only one here right now.<br>Share your code and bring a friend in.</div>';
    h += '<div class="czfl">';
    O.players.forEach(function(p){
      var st = czWhere(p.at) || (p.lobby ? 'Walking the casino floor' : 'In the casino');
      h += '<div class="czfr on"><button class="czpf" data-cz="prof" data-id="'+esc(p.id)+'" aria-label="View '+esc(p.name)+'">'+mono(p.name, p.id)+'<div class="czfi"><b>'+esc(p.name)+'</b><small>'+esc(st)+'</small></div></button>';
      if(p.at && !p.at.solo) h += '<button class="btn gold sm" data-cz="ojoin" data-id="'+esc(p.id)+'">Join</button>';
      if(p.friend) h += '<span class="lx-tag fr">Friend</span>';
      else if(p.wants) h += '<button class="btn gold sm" data-cz="facc" data-id="'+esc(p.id)+'">Accept</button>';
      else if(p.asked) h += '<span class="lx-tag">Requested</span>';
      else h += '<button class="btn ghost sm" data-cz="oadd" data-n="'+esc(p.name)+'">Add</button>';
      h += '</div>';
    });
    h += '</div>';
    if(O.total > O.players.length + 1) h += '<p class="fine" style="text-align:center">Showing '+O.players.length+' of '+fmt(O.total-1)+' players.</p>';
    return h;
  }
  h += '<form class="czfadd" onsubmit="return false"><input id="czFriend" maxlength="16" placeholder="Add a friend by player name" autocomplete="off" autocapitalize="off"><button class="btn gold" data-cz="fadd"'+(CP.busy?' disabled':'')+'>Add</button></form>';
  if(!F) return h + '<div class="loading" style="padding:18px"><div class="spin"></div></div>';
  if(F.requests.length){
    h += '<div class="ltitle">Requests</div><div class="czfl">';
    F.requests.forEach(function(r){ h += '<div class="czfr">'+mono(r.name, r.id)+'<div class="czfi"><b>'+esc(r.name)+'</b><small>wants to be friends</small></div><button class="btn gold sm" data-cz="facc" data-id="'+esc(r.id)+'">Accept</button><button class="czfx" data-cz="fdec" data-id="'+esc(r.id)+'" aria-label="Decline">✕</button></div>'; });
    h += '</div>';
  }
  h += '<div class="ltitle">Your friends'+(F.friends.length?' · '+F.friends.filter(function(f){ return f.online; }).length+' online':'')+'</div>';
  if(!F.friends.length) h += '<div class="lx-empty">No friends yet. Add someone by name, or find them in the Online tab.</div>';
  else {
    h += '<div class="czfl">';
    F.friends.forEach(function(f){
      var st = czWhere(f.at) || (f.online ? 'In the casino' : 'Offline');
      h += '<div class="czfr'+(f.online?' on':'')+'"><button class="czpf" data-cz="prof" data-id="'+esc(f.id)+'" aria-label="View '+esc(f.name)+'">'+mono(f.name, f.id)+'<div class="czfi"><b>'+esc(f.name)+'</b><small>'+esc(st)+'</small></div></button>';
      if(f.at && !f.at.solo) h += '<button class="btn gold sm" data-cz="fjoin" data-id="'+esc(f.id)+'">Join</button>';
      h += '<button class="czfx" data-cz="frem" data-id="'+esc(f.id)+'" title="Remove friend" aria-label="Remove '+esc(f.name)+'">✕</button></div>';
    });
    h += '</div>';
  }
  return h;
}
// community notice from the server: a slim strip under the top bar, dismissible per notice
var CZN = null;
function czNoticePaint(){ var el = $('czNotice'); if(!el || window.FELT_DEMO) return; if(!CZN && CP.me && !czNoticePaint.ask){ czNoticePaint.ask = 1; cCall('felt.getnotice').then(function(n){ if(n && n.id){ CZN = n; czNoticePaint(); } }).catch(function(){}); } var seen = (CZN&&CZN.session?sessionStorage:localStorage).getItem('felt.notice')===(CZN&&CZN.id);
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
document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[data-cz="noticex"]'); if(t && CZN){ try{ (CZN.session?sessionStorage:localStorage).setItem('felt.notice', CZN.id); }catch(_){} var bg=$('czBig'); if(bg) bg.remove(); czNoticePaint(); } });
// someone else hit something big: tell the room
if(window.FELT_NET) window.FELT_NET.on('felt.wins', function(l){ var C = window.FELT_CASINO; if(C && C.setWins) C.setWins(l); });
if(window.FELT_NET) window.FELT_NET.on('felt.jackpot', function(j){ if(!j || !j.name) return; czJackpot(j); });
// a jackpot moment the whole casino sees: a gold banner across the top and a coin shower over the winner
function czJackpot(j){
  var mine = CP.me && CP.me.player && CP.me.player.name===j.name;
  var C = window.FELT_CASINO; if(C && C.coinShower && czIsOn()) try{ C.coinShower(j.name); }catch(e){}
  var old = document.getElementById('czJack'); if(old) old.remove();
  var d = document.createElement('div'); d.id='czJack'; d.className='czjack';
  d.innerHTML = '<div class="czjack-in"><small>'+(mine?'You hit it!':'Jackpot')+'</small><b>'+esc(j.name)+' won '+fmt(j.win)+'</b><span>'+esc(j.what||j.game||'')+'</span></div>';
  document.body.appendChild(d); try{ if(typeof sound==='function') sound('win'); }catch(e){}
  setTimeout(function(){ d.classList.add('out'); setTimeout(function(){ d.remove(); }, 700); }, 5200);
}
if(window.FELT_NET) window.FELT_NET.on('comp.friends', function(d){ if(d && d.note) toast(d.note); cCall('comp.me').then(cGotMe).catch(function(){}); if(CZ.sheet==='friends') czFriendsLoad(); });
setInterval(function(){ if(czIsOn() && CZ.sheet==='friends'){ czFriendsLoad(); czOnlineLoad(); } }, 10000);

/* ---------- FELT Pass ---------- */
function czPrizeLabel(p){ if(!p) return ''; if(p.multi){ var bits=[]; if(p.chips) bits.push(fmt(p.chips)+' chips'); if(p.dupChips) bits.push(fmt(p.dupChips)+' chips for repeats'); if(p.spin) bits.push(p.spin+' free spin'+(p.spin>1?'s':'')); if(p.box) bits.push(p.box+' lucky box'+(p.box>1?'es':'')); (p.items||[]).forEach(function(id){ var it=FELT_SHOP.BY[id]; if(it) bits.push(it.name); }); return bits.join(' · '); }
  if(p.item && (p.chips||p.spin||p.box)){ var bi=FELT_SHOP.BY[p.item], b2=[bi?bi.name:'']; if(p.chips) b2.push(fmt(p.chips)+' chips'); if(p.spin) b2.push(p.spin+' spin'+(p.spin>1?'s':'')); return b2.join(' + '); }
  if(p.chips) return fmt(p.chips)+' chips'; if(p.spin) return p.spin+' free spin'+(p.spin>1?'s':''); if(p.box) return p.box+' lucky box'+(p.box>1?'es':''); var it = FELT_SHOP.BY[p.item]; return it ? it.name+(p.also&&FELT_SHOP.BY[p.also]?' + '+FELT_SHOP.BY[p.also].name:'')+(p.dupChips?' (already yours: +'+fmt(p.dupChips)+' chips)':'') : ''; }
function czPrizeIcon(p){ if(!p) return ''; if(p.multi){ var id=(p.items||[])[0]; if(id && FELT_SHOP.BY[id]) return czSwatch(FELT_SHOP.BY[id]); if(p.box) return '<i class="ps-ic box"></i>'; if(p.spin) return '<i class="ps-ic spin"></i>'; return '<i class="gp-chip">'+ICO.chip+'</i>'; }
  if(p.item && FELT_SHOP.BY[p.item]) return czSwatch(FELT_SHOP.BY[p.item]);
  if(p.chips) return '<i class="gp-chip">'+ICO.chip+'</i>'; if(p.spin) return '<i class="ps-ic spin"></i>'; if(p.box) return '<i class="ps-ic box"></i>'; var it = FELT_SHOP.BY[p.item]; return it ? czSwatch(it) : ''; }
// Daily challenges: three a day, the same for everyone, paid in chips (not XP) the moment you finish
function czChalLeft(){ var CH = CP.me && CP.me.challenges; if(!CH) return 0; var t = 0; CH.ids.forEach(function(id){ var C = FELT_SHOP.CHALLENGES.filter(function(x){ return x.id===id; })[0]; if(C && CH.done.indexOf(id)<0) t += C.chips; }); return t + (CH.sweep ? 0 : (CH.bonus||0)); }
var CZ_CH_WHERE = {darts:'Level 1, next to the slots', axe:'Level 2, back left', archery:'Level 2, back right', skill:'Darts on level 1, axes and bows on level 2', pwin:'Poker, in the middle', hand:'Poker, in the middle', bj:'Table Games, level 1', ib:'Table Games, level 1', sky:'The terrace (Space jumps)', gold:'Hidden around the floor, 3 a day'};
function czChalHTML(full){
  var CH = CP.me && CP.me.challenges; if(!CH || !window.FELT_SHOP || !FELT_SHOP.CHALLENGES) return '';
  var h = '<div class="psh2 chh"><b>'+(full ? 'Today' : 'Daily challenges')+'</b><small>New ones in '+cDur(Math.max(0, CH.resetIn - (Date.now()-CP.at)))+'</small></div>';
  if(full) h = '<div class="czkick">Paid in chips</div><h3>Daily challenges</h3>'+(CP.me && CP.me.player.bank<200 ? '<p class="chstart"><b>New players start at 0 chips.</b> Earn your first stack here: the skill and big challenges are free to play. Low on chips? 3 rounds of darts, axes or archery upstairs pay a 2,500 comeback bonus, and the Grand Wheel spin is free.</p>' : '')+'<p class="hint">Three new challenges every day, the same for everyone. Each one pays chips the moment you finish it. Clear all three for a '+fmt(CH.bonus||0)+' chip bonus.</p>' + h;
  h += '<div class="psms">';
  CH.ids.forEach(function(id){ var C = FELT_SHOP.CHALLENGES.filter(function(x){ return x.id===id; })[0]; if(!C) return; var d = CH.done.indexOf(id)>=0, n = Math.min(C.n, (CH.prog||{})[id]||0);
    h += '<div class="psm ch'+(d?' done':'')+'"><div class="psmt"><b>'+esc(C.text)+'</b><span>'+(d?'Paid':n+' / '+C.n)+'</span></div><div class="psmb"><i style="width:'+Math.round((d?1:n/C.n)*100)+'%"></i></div><div class="psmx"><em class="chpay">'+fmt(C.chips)+' chips</em><small>'+esc(CZ_CH_WHERE[C.kind]||'')+'</small></div></div>'; });
  h += '<div class="psm ch sweep'+(CH.sweep?' done':'')+'"><div class="psmt"><b>Clear all three</b><span>'+(CH.sweep?'Paid':CH.done.length+' / '+CH.ids.length)+'</span></div><div class="psmx"><em class="chpay">+'+fmt(CH.bonus||0)+' bonus</em></div></div>';
  var W = FELT_GAMES.WEEKGAME, wn = Math.min(W.need, CP.me.week|0);
  h += '<button type="button" class="psm ch'+(wn>=W.need?' done':'')+'" data-fn="chal" data-k="week"><div class="psmt"><b>Game of the Week: '+W.name[W.at(Date.now()).game]+'</b><span>'+(wn>=W.need?'Paid':wn+' / '+W.need)+'</span></div><div class="psmb"><i style="width:'+Math.round(wn/W.need*100)+'%"></i></div><div class="psmx"><em class="chpay">'+fmt(W.pay)+' chips</em><small>Double XP until Monday. Tap to go there</small></div></button>';
  return h + '</div>';
}
if(window.FELT_NET) window.FELT_NET.on('comp.challenge', function(d){
  if(!d || !d.done) return; var C = window.FELT_CASINO;
  toast('Challenge complete: '+d.done[0]+' · +'+fmt(d.chips)+' chips'+(d.sweep?' (and +'+fmt(d.sweep)+' for clearing all three!)':''), 6000); sound('win');
  if(C && C.coinShower && czIsOn() && CP.me) try{ C.coinShower(CP.me.player.name); }catch(e){}
  cCall('comp.me').then(cGotMe).then(function(){ czTop(); if(CZ.sheet==='pass' || CZ.sheet==='chal' || CZ.sheet==='menu') czSheet(); }).catch(function(){});
});
// playing through midnight or the start of a season: fetch the new challenges and the new pass once the old ones have run out
setInterval(function(){
  var P = CP.me && CP.me.pass, C = CP.me && CP.me.challenges, el = Date.now() - (CP.at||Date.now()); if(!P || !czIsOn() || document.hidden) return;
  if(!(P.endsIn > 0 && el > P.endsIn + 1500) && !(C && C.resetIn > 0 && el > C.resetIn + 1500)) return;
  CP.at = Date.now(); cCall('comp.me').then(cGotMe).then(function(){ czTop(); if(CZ.sheet==='pass' || CZ.sheet==='chal' || CZ.sheet==='menu') czSheet(); }).catch(function(){});
}, 5000);
// FELT Pass screen: level ring, season clock, missions (daily + weekly), the tier track (big tiers glow), bonus boxes after the end
function czPassHTML(err){
  var PS = CP.me.pass || {xp:0, level:0, claimed:[], spins:0, boxes:0, per:500}, D = FELT_SHOP.passDef(PS.season), T = D.tiers, N = T.length, lv = PS.level, done = lv>=N, BP = PS.bonusPer||D.bonusPer;
  var el = Date.now()-(CP.at||Date.now()), left = function(ms){ ms = Math.max(0, (ms||0) - el); return ms > 172800e3 ? Math.floor(ms/86400e3)+' days' : cDur(ms); };
  var claimable = 0; for(var k=0;k<lv;k++) if(PS.claimed.indexOf(k)<0) claimable++; claimable += PS.bonus||0;
  var pct = PS.pct!=null ? PS.pct : 0, s2 = !!D.id;
  var h = '<div class="pshero'+(s2?' s2':'')+'"><div class="psring" style="--p:'+pct+'"><b>'+(done?'★':lv+1)+'</b><small>'+(done?'bonus':'tier')+'</small></div><div class="pshtx"><div class="czkick">'+esc(PS.name||D.name)+(PS.double?' <span class="ps2x">2× XP weekend</span>':'')+'</div><h3>FELT Pass</h3>';
  h += '<div class="psxp"><i style="width:'+pct+'%"></i></div><p class="hint">'+fmt(PS.xp)+' XP · '+(done?fmt((PS.need||BP)-(PS.into||0))+' XP to the next bonus box':fmt((PS.need||0)-(PS.into||0))+' XP to tier '+Math.min(N, lv+2))+(PS.endsIn>0?' · <b>'+(s2?'Season ends in ':'Season 1 ends in ')+left(PS.endsIn)+'</b>':'')+'</p></div></div>'+err;
  if(PS.nextIn>0 && PS.nextIn < 21*86400e3) h += '<div class="psnext"><b>Season 2 · High Roller starts Jan 1 at midnight.</b> 100 tiers, a new exclusive look every 10, bigger missions and a clear-all streak bonus. Claim your Season 1 rewards before then: new season, fresh start.</div>';
  if(PS.old) h += '<div class="psnext old"><b>You left '+PS.old+' reward'+(PS.old>1?'s':'')+' in last season’s pass.</b><button class="btn gold sm" data-cz="pold"'+(CP.busy?' disabled':'')+'>Collect them</button></div>';
  h += '<div class="psinv">'+(claimable?'<button class="btn gold" data-cz="pall"'+(CP.busy?' disabled':'')+'>Claim all ('+claimable+')</button>':'')+(PS.boxes?'<button class="btn ghost" data-cz="pbox"'+(CP.busy?' disabled':'')+'>Open a lucky box ('+PS.boxes+')</button>':'')+(PS.spins?'<button class="btn ghost" data-cz="pwheel">Free wheel spins ('+PS.spins+')</button>':'')+'</div>';
  h += czChalHTML(false);
  var MI = PS.missions, mult = PS.double?2:1;
  if(MI){
    var row = function(M, prog, isDone, canSwap, cls){ var n = Math.min(M.n, prog||0); return '<div class="psm'+(isDone?' done':'')+(cls||'')+'"><div class="psmt"><b>'+esc(M.text)+'</b><span>'+(isDone?'Done':n+' / '+M.n)+'</span></div><div class="psmb"><i style="width:'+Math.round(n/M.n*100)+'%"></i></div><div class="psmx"><em>+'+fmt(M.xp*mult)+' XP</em>'+(canSwap?'<button class="lnk" data-cz="preroll" data-id="'+M.id+'">Swap</button>':'')+'</div></div>'; };
    var find = function(L, id){ return L.filter(function(x){ return x.id===id; })[0]; };
    h += '<div class="psh2"><b>Today’s missions</b><small>New ones in '+left(MI.resetIn)+'</small></div><div class="psms">';
    MI.ids.forEach(function(id){ var M = find(FELT_SHOP.MISSIONS, id); if(M) h += row(M, MI.prog[id], MI.done.indexOf(id)>=0, !MI.rr && MI.done.indexOf(id)<0); });
    h += '</div>';
    var SW = PS.sweep; if(SW) h += '<div class="pssweep'+(SW.done?' done':'')+'"><b>'+(SW.done?'All cleared today':'Clear all '+MI.ids.length+' for +'+fmt(SW.xp*mult)+' XP')+'</b><span>'+(SW.streak?SW.streak+'-day clear streak'+(SW.done?'':' · keep it going'):'Clear every day to grow the bonus (up to +'+fmt((D.sweepXP+6*D.sweepStep)*mult)+')')+'</span></div>';
    var WK = MI.weeks; if(WK && WK.ids.length){
      h += '<div class="psh2"><b>This week</b><small>New ones in '+left(MI.weekIn)+'</small></div><div class="psms">';
      WK.ids.forEach(function(id){ var W = find(FELT_SHOP.WEEKLY, id); if(W) h += row(W, WK.prog[id], WK.done.indexOf(id)>=0, false, ' wk'); });
      h += '</div>';
    }
  }
  if(PS.cap) h += '<p class="hint pscap">Fast XP today: '+fmt(Math.min(PS.capUsed, PS.cap))+' / '+fmt(PS.cap)+(PS.capUsed>=PS.cap?' · fast XP now earns a quarter until midnight. Missions still pay in full.':' at full speed. Missions and your daily bonus always pay in full.')+'</p>';
  h += '<div class="psh2"><b>Rewards</b><small>'+(lv>=N?'All '+N+' tiers unlocked':'Tier '+(lv+1)+' of '+N)+'</small></div><div class="pstrack" id="psTrack">';
  for(var k=0;k<N;k++){
    var got = PS.claimed.indexOf(k)>=0, can = k<lv && !got, lock = k>=lv, big = (k+1)%(D.big||5)===0, epic = s2 && (k+1)%10===0;
    h += '<div class="pst'+(got?' got':'')+(can?' can':'')+(lock?' lock':'')+(k===lv?' next':'')+(big?' big':'')+(epic?' epic':'')+'"><span class="pstn">'+(k+1)+'</span><span class="pstp">'+czPrizeIcon(T[k])+'</span><small>'+esc(czPrizeLabel(T[k]))+'</small>'+(can?'<button class="btn gold sm" data-cz="pclaim" data-k="'+k+'"'+(CP.busy?' disabled':'')+'>Claim</button>':got?'<em>Claimed</em>':lock?'<em class="lk">'+fmt(FELT_SHOP.tierStart(D, k+1))+' XP</em>':'')+'</div>';
  }
  h += '<div class="pst bonus'+(PS.bonus?' can':'')+'"><span class="pstn">'+N+'+</span><span class="pstp"><i class="ps-ic box"></i></span><small>A lucky box every '+fmt(BP)+' XP after tier '+N+'</small>'+(PS.bonus?'<button class="btn gold sm" data-cz="pbonus"'+(CP.busy?' disabled':'')+'>Claim '+PS.bonus+'</button>':'')+'</div>';
  h += '</div>';
  var R = PS.rates || FELT_SHOP.PASS.xp;
  h += '<details class="psrates"><summary>How to earn XP</summary><p>Hold’em hand +'+R.hand+' (win +'+R.win+' more) · blackjack or In-Between round +'+R.round+' · slot spin +'+R.slot+' · roulette spin +'+R.spin+' · craps roll +'+R.roll+' · arcade games, chess, Sky Run and golden chips · Grand Wheel +'+(R.wheel||20)+' · darts, axes, archery up to +35 · daily login +'+R.daily+' · missions +100 to +2,000'+(PS.sweep?' · clear-all streak bonus':'')+'. Weekends earn double.</p></details>';
  return h;
}
function czPassAct(m){
  if(CP.busy) return; CP.busy = true; CP.err=''; czSheet();
  cCall('comp.pass', m).then(function(r){ CP.busy=false; cGotMe(r); if(r.prize) czReveal(r.prize, m.act==='box' ? 'Lucky box' : m.act==='all' ? (r.prize.multi>1 ? r.prize.multi+' rewards' : 'Pass reward') : m.act==='bonus' ? 'Bonus box' : m.act==='old' ? 'Last season' : 'Tier '+(m.tier+1)+' reward'); czSheet(); czTop(); })
    .catch(function(e){ CP.busy=false; CP.err=(e&&e.message)||'Couldn’t do that.'; czSheet(); });
}
// the same burst-and-reveal show as the holiday gifts, for pass rewards and lucky boxes
function czReveal(p, title){
  if(!p) return;
  var r = p.multi ? ((p.items||[]).length || p.chips>=10000 ? 'legendary' : 'epic') : p.chips ? (p.chips>=5000?'legendary':p.chips>=2000?'epic':'rare') : p.item ? 'epic' : 'rare';
  var fx = document.createElement('div'); fx.id = 'gfx'; fx.className = 'gfx s-drop r-'+r;
  var sparks = ''; for(var k=0;k<28;k++){ var an = (k/28)*360 + Math.random()*10, d = 140+Math.random()*220; sparks += '<i style="--a:'+an.toFixed(0)+'deg;--d:'+d.toFixed(0)+'px;--t:'+(0.5+Math.random()*0.5).toFixed(2)+'s"></i>'; }
  fx.innerHTML = '<div class="gfx-bg"></div><div class="gfx-rays"></div><div class="gfx-glow"></div><div class="gfx-beam"></div><div class="gfx-box"><span class="gfb css" style="--w:#1a1330;--r:#e9c98a"></span><span class="gfl css" style="--w:#1a1330;--r:#e9c98a"></span><span class="gfx-sh"></span></div><div class="gfx-sparks">'+sparks+'</div><div class="gfx-flash"></div><div class="gfx-card"></div>';
  document.body.appendChild(fx);
  var timers = [], at = function(ms,f){ timers.push(setTimeout(f, ms)); };
  var it = p.item && FELT_SHOP.BY[p.item];
  function show(){ fx.classList.add('s-reveal'); fx.querySelector('.gfx-card').innerHTML = '<div class="gfx-rar">'+esc(title)+'</div><div class="gfx-icon">'+czPrizeIcon(p)+'</div><b class="gfx-name">'+esc(czPrizeLabel(p))+'</b><small>'+(p.multi?'All yours':p.chips?'Added to your bank':p.spin?'Use it at the Grand Wheel':it?'Wear it from the Shop':'')+'</small><div class="cbtns gfx-btns"><button class="btn gold" data-gfx="ok">Nice!</button></div>'; }
  at(300, function(){ fx.classList.add('s-shake'); sound('flip'); }); at(1000, function(){ fx.classList.add('s-hard'); });
  at(1700, function(){ fx.classList.add('s-burst'); sound('win'); try{ confetti(); }catch(x){} }); at(2100, show); at(3000, function(){ fx.classList.add('s-done'); });
  fx.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-gfx]'); if(b){ timers.forEach(clearTimeout); fx.classList.add('s-out'); setTimeout(function(){ fx.remove(); }, 300); return; } timers.forEach(clearTimeout); fx.classList.add('s-burst'); show(); fx.classList.add('s-done'); });
}
if(window.FELT_NET) window.FELT_NET.on('comp.mission', function(d){ if(!d || !d.done) return; toast((d.sweep?'All daily missions cleared! ':'Mission complete: '+d.done[0]+' · ')+'+'+fmt(d.xp)+' XP', d.sweep?6000:undefined); sound('win'); cCall('comp.me').then(cGotMe).then(function(){ if(CZ.sheet==='pass') czSheet(); }).catch(function(){}); });
if(window.FELT_NET) window.FELT_NET.on('comp.xp', function(d){
  if(!CP.me || !d) return; var PS = CP.me.pass = CP.me.pass || {claimed:[], spins:0, boxes:0, per:500}; PS.xp = d.xp; PS.level = d.level; if(d.pct!=null) PS.pct = d.pct; czTop();
  if(d.up) { toast(d.level>=(PS.tiers||50) ? 'Bonus lucky box unlocked in the FELT Pass!' : 'FELT Pass level '+(d.level+1)+'! A reward is waiting.'); sound('win'); cCall('comp.me').then(cGotMe).catch(function(){}); }
  else if(!d.quiet) toast('+'+d.gain+' XP');
  if(CZ.sheet==='pass') czSheet();
});

/* ---------- darts: a free skill game (no chips). Your aim drifts; click when it's on target. Three darts a round. ---------- */
var DARTS = { darts:[], score:0, t0:0, raf:0, busy:false, last:null, mode:'darts' };
var DART_ORD = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
function czDarts(mode){ if(!CP.me){ CZ.sheet='auth'; czRender(); return; } DARTS.mode = mode||DARTS.mode||'darts'; DARTS.darts=[]; DARTS.score=0; DARTS.last=null; CP.err=''; CZ.sheet='darts'; var C6 = window.FELT_CASINO; DARTS.d3 = !!(C6 && C6.v5 && C6.throwAt); czRender(); setTimeout(czDartsInit, 30); }
function czDartsHTML(err){
  var md = DARTS.mode, P = (CP.me.pass||{}), best = (md==='axe' ? P.bestAxe : md==='archery' ? P.bestArch : P.best) || 0;
  var T = { darts:['Darts','Your aim drifts around the board. Click when it’s where you want it. Three darts; bullseye is 50, the thin outer ring doubles, the inner ring triples.','Throw again'],
    axe:['Axe throwing','Your swing rises and falls. Click at the top of the board’s bullseye line. Three axes; the blue bull is 10, then 6, 4, 2 and 1.','Throw again'],
    archery:['Archery','Hold steady: the sight sways and the wind pushes your arrow (watch the flag). Three arrows; gold is 10 and 9, red 8 and 7, blue 6 and 5.','Shoot again'] }[md];
  var T3 = { darts:'Click when the sight is where you want it. The middle is 50, the outer ring doubles, the inner ring triples.',
    axe:'Click as the sight crosses the blue bull. It pays 10, then 6, 4, 2 and 1.',
    archery:'Click to shoot. The wind pushes your arrow the way the flag flies. Gold is worth the most.' };
  var h = '<div class="czkick">Free game · earns Pass XP</div><h3>'+T[0]+'</h3>'+err;
  h += '<p class="hint">'+T[1]+'</p>';
  if(!DARTS.d3) h += '<canvas id="dCan" width="560" height="560" class="dcan"></canvas>';
  if(DARTS.d3){   // at the real board: the same panel as every other game on the floor
    var on = md==='axe'?'Axes':md==='archery'?'Arrows':'Darts', tile = function(n, id, v){ return '<div class="skstat"><small>'+n+'</small><b'+(id?' id="'+id+'"':'')+'>'+v+'</b></div>'; };
    h = '<i class="thdock"></i><div class="ngtop"><div><h3>'+T[0]+'</h3><div class="ngsub">Skill game · free · three '+on.toLowerCase()+', best score counts</div></div></div>'+err
      +'<p class="hint">'+(matchMedia('(pointer:coarse)').matches ? T3[md].replace('Click', 'Tap') : T3[md])+'</p>'+(md==='archery' ? '<p class="hint" id="dWind">'+dWind()+'</p>' : '')
      +'<div class="dtiles">'+tile(on, 'dLeft', 3-DARTS.darts.length)+tile('Score', 'dScore', DARTS.score)+tile('Best', '', best)+'</div>';
  } else
  h += '<div class="dscore"><span>'+(md==='axe'?'Axes':md==='archery'?'Arrows':'Darts')+' <b id="dLeft">'+(3-DARTS.darts.length)+'</b></span><span>Score <b id="dScore">'+DARTS.score+'</b></span><span>Best <b>'+best+'</b></span></div>';
  h += topLine(DARTS.mode||'darts'); if(DARTS.last) h += '<p class="hint" style="text-align:center"><b>'+DARTS.last.score+'</b> this round'+(DARTS.last.newBest?' · <b>new best!</b>':'')+' · +'+DARTS.last.xp+' XP</p>';
  h += '<div class="cbtns">'+(DARTS.darts.length>=3?'<button class="btn gold" data-cz="darts" data-m="'+md+'">'+T[2]+'</button>':'')+''+(DARTS.d3?'':'<button class="btn ghost" data-cz="back">Back to the floor</button>')+'</div>';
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
function dWind(){ var w = DARTS.wind||0; return Math.abs(w) < 0.05 ? 'No wind' : (Math.abs(w) < 0.4 ? 'Light' : Math.abs(w) < 0.75 ? 'Fresh' : 'Strong')+' wind to the '+(w > 0 ? 'right' : 'left'); }
function dAim(t){ var k = (t - DARTS.t0)/1000, s = 0.55 + DARTS.darts.length*0.06;
  if(DARTS.mode==='axe') return { x: Math.sin(k*0.9)*0.12, y: Math.sin(k*2.2)*0.95 };
  if(DARTS.mode==='archery') return { x: Math.sin(k*1.1)*0.42 + Math.sin(k*2.9)*0.12, y: Math.cos(k*0.9+0.4)*0.36 + Math.sin(k*2.3)*0.1 };
  return { x: Math.sin(k*1.7)*s*0.7 + Math.sin(k*3.1+1)*s*0.3, y: Math.cos(k*1.3+0.5)*s*0.6 + Math.sin(k*2.6)*s*0.35 }; }
// where the one you just let go lands, and what it scores
function dThrow(){ if(DARTS.darts.length>=3 || DARTS.busy) return null;
  var a = dAim(performance.now()), x = a.x + (Math.random()-0.5)*0.05 + (DARTS.mode==='archery' ? (DARTS.wind||0)*0.18 : 0), y = a.y + (Math.random()-0.5)*0.05, k = DARTS.mode==='darts' ? 1 : 1.1, d = { x:x, y:y, s:dartScore(x/k, y/k) };
  DARTS.darts.push(d); return d; }
function dLanded(d){ DARTS.score += d.s; sound('chip'); var l = $('dLeft'), sEl = $('dScore'); if(l) l.textContent = 3-DARTS.darts.length; if(sEl) sEl.textContent = DARTS.score;
  if(DARTS.darts.length===3 && !DARTS.busy) dFinish(); }
function dFinish(){ DARTS.busy = true; var redo = function(){ if(CZ.sheet!=='darts') return; czSheet(); if(!DARTS.d3) setTimeout(czDartsInit, 30); };
  cCall('comp.darts', {score:DARTS.score, game:DARTS.mode}).then(function(r){ DARTS.busy=false; DARTS.last = {score:r.score, newBest:r.newBest, xp:r.xp || (Math.min(30, Math.round(r.score/6))+5)}; cGotMe(r); topBeat(DARTS.mode, r); if(r.quest){ if(r.quest.paid){ sound('win'); confetti(); } else toast('Comeback quest: '+r.quest.n+' of '+r.quest.need+' rounds done'); } if(r.newBest) { sound('win'); confetti(); } redo(); })
    .catch(function(e){ DARTS.busy=false; CP.err=(e&&e.message)||'Couldn’t score that.'; redo(); });
}
// 3D: the board on the floor, with real darts, axes and arrows (src/throw6.js)
function czDarts3D(){ var C = window.FELT_CASINO; DARTS.t0 = performance.now(); DARTS.wind = Math.round((Math.random()*2-1)*10)/10; var w = $('dWind'); if(w) w.textContent = dWind();
  return !!(C && C.throwAt && C.throwAt(DARTS.mode, { aim:dAim, wind:DARTS.wind, throwNow:function(){ var d = dThrow(); if(d) sound('fold'); return d; }, landed:dLanded })); }
function czDartsInit(){
  if(DARTS.d3 && CZ.sheet==='darts'){ if(DARTS.darts.length || czDarts3D()) return; DARTS.d3 = false; czSheet(); }   // no board to walk up to (the light floor): the old drawn board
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
  var aim = dAim;
  function draw(t){
    if(!$('dCan')) return; board();
    DARTS.darts.forEach(function(d){ var px = cx+d.x*R, py = cy+d.y*R; g.fillStyle='#e9c98a'; g.beginPath(); g.arc(px,py,6,0,Math.PI*2); g.fill(); g.strokeStyle='#111'; g.lineWidth=2; g.stroke(); g.fillStyle='#fff'; g.font='800 18px Inter'; g.fillText(d.s, px, py-16); });
    if(DARTS.darts.length<3){ var a = aim(t), px = cx+a.x*R, py = cy+a.y*R; g.strokeStyle='#7fe0d6'; g.lineWidth=3; g.beginPath(); g.arc(px,py,14,0,Math.PI*2); g.moveTo(px-22,py); g.lineTo(px+22,py); g.moveTo(px,py-22); g.lineTo(px,py+22); g.stroke(); DARTS.raf = requestAnimationFrame(draw); }
  }
  DARTS.raf = requestAnimationFrame(draw);
  c.onclick = function(){ var d = dThrow(); if(d) dLanded(d); };
}

/* players' lounge screen: refresh the top-players board while the new floor is showing */
function czLeadScreen(list){ var C = window.FELT_CASINO; if(C && C.v5 && C.setLeaders) C.setLeaders(list); }
function czLeadTick(){ var C = window.FELT_CASINO; if(!C || !C.v5 || typeof cCall!=='function' || document.hidden) return; cCall('comp.leaders').then(function(r){ czLeadScreen(r.leaders||[]); }).catch(function(){}); }
setInterval(czLeadTick, 60000); setTimeout(czLeadTick, 4000); setTimeout(czLeadTick, 12000);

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

/* ---------- Casino War (idea #85): one card each, high card wins; a tie means war or surrender ---------- */
var WR = { bet:10, res:null, busy:false, tie:false };
var WR_BETS = [10,25,50,100,250,500,1000];
function wrCard(r, salt){ if(!r) return card(null, {size:'lg'}); var su = 'shdc'[(r*7 + (salt||0)) % 4]; return card({r:r, s:su}, {size:'lg'}); }
/* ---------- Card games hub: the quick bank-chip card games ported from the Dec 15 batch ---------- */
var CG_LIST = [['war','Casino War','Your card against the dealer’s. High card wins'],['reddog','Red Dog','Will the third card land between the first two?'],['tcp','Three Card Poker','Beat the dealer’s three cards, plus the Pair Plus side bet'],['lir','Let It Ride','Three bets on one poker hand. Pull two back or let them ride'],['uth','Ultimate Texas Hold’em','Hold’em against the dealer, with the Trips side bet'],['paigow','Pai Gow Poker','Split seven cards into a High and a Low hand'],['pulltab','Pull Tabs','Tear five tabs open. Three in a row wins']];
function cardGamesHTML(err){
  var h = '<h3>More casino games</h3><p class="hint">Quick games against the dealer with chips from your bank. Each one shows what it pays before you bet.</p>'+(err||'');
  h += '<div class="lx-list">'+CG_LIST.map(function(g){ return lxRow('data-c="'+g[0]+'"', ICO.cards, g[1], g[2]); }).join('')+'</div>';
  return h;
}
function warHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, R = WR.res;
  var h = '<h3>Casino War</h3><p class="hint">Your card against the dealer’s. Higher card wins even money; aces are high.</p>'+err;
  h += '<div class="warrow"><div><small>You</small>'+wrCard(R && R.you, 1)+(R && R.you2 ? wrCard(R.you2, 3) : '')+'</div><div><small>Dealer</small>'+wrCard(R && R.dealer, 2)+(R && R.dealer2 ? wrCard(R.dealer2, 4) : '')+'</div></div>';
  if(R) h += '<div class="warmsg">'+esc(R.msg).replace(/[+\u2212][\d,]+$/, '')+(R.outcome==='tie' || R.outcome==='surrender' ? '' : netTag(R.outcome==='win' || R.outcome==='warwin' ? R.bet : R.outcome==='warlose' ? -2*R.bet : -R.bet))+'</div>';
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
    cpDealt(act); WR.busy = false;
    if(act!=='deal' && prev){ r.you = prev.you; r.dealer = prev.dealer; }
    r.msg = warMsg(r); WR.res = r; WR.tie = r.outcome==='tie';
    if(CP.me) CP.me.player.bank = r.bank;
    if(r.outcome==='win' || r.outcome==='warwin'){ sound('win'); winPop('+'+fmt(r.bet), 600); } else sound('chip');
    cRenderModal();
  }).catch(function(e){ WR.busy=false; CP.err=(e&&e.message)||'Couldn’t deal.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-warbet]'); if(!t || WR.busy || WR.tie) return;
  WR.bet = +t.getAttribute('data-warbet'); cRenderModal();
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
  if(S) h += '<div class="warmsg">'+esc(rdMsg(S)).replace(/[:.]? [+\u2212][\d,]+$/, '.')+(S.done ? netTag(S.back - S.stake) : '')+'</div>';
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
    cpDealt(act); RD.busy = false; RD.st = r;
    if(r.bank!=null && CP.me) CP.me.player.bank = r.bank;
    if(!r.done) sound('chip'); else if(r.outcome==='win' || r.outcome==='trips'){ sound('win'); winPop('+'+fmt(r.back - r.stake), 600); } else if(r.outcome==='lose') sound('lose'); else sound('chip');
    cRenderModal();
  }).catch(function(e){ RD.busy=false; CP.err=(e&&e.message)||'Couldn’t do that.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-rdbet]'); if(!t || RD.busy || (RD.st && !RD.st.done)) return;
  RD.bet = +t.getAttribute('data-rdbet'); cRenderModal();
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
    h += '<div class="warmsg">'+M[R.outcome]+(R.bonus?' Ante bonus +'+fmt(R.bonus)+'.':'')+(R.pp?(R.ppWin?' Pair Plus pays '+fmt(R.ppWin)+'.':' Pair Plus loses.'):'')+' '+netTag(net)+'</div>'; }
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
    cpDealt(act); TC.busy = false; if(CP.me) CP.me.player.bank = r.bank;
    if(act==='deal'){ TC.hand = r; TC.res = null; sound('chip'); }
    else { TC.hand = null; TC.res = r; sound(r.back > r.staked ? 'win' : 'chip'); if(r.back > r.staked) winPop('+'+fmt(r.back - r.staked), 600); }
    cRenderModal();
  }).catch(function(e){ TC.busy=false; CP.err=(e&&e.message)||'Couldn’t deal.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(!e.target.closest || TC.busy) return;
  var t = e.target.closest('[data-tcante]'); if(t){ TC.ante = +t.getAttribute('data-tcante'); cRenderModal(); return; }
  t = e.target.closest('[data-tcpp]'); if(t){ TC.pp = +t.getAttribute('data-tcpp'); cRenderModal(); }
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
    h += '<div class="warmsg">'+M[H.outcome]+(H.trips?(H.tripsWin?' Trips pays '+fmt(H.tripsWin)+'.':' Trips loses.'):'')+' '+netTag(net)+'</div>'; }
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
    cpDealt(act); UT.busy = false; UT.h = r; if(CP.me) CP.me.player.bank = r.bank;
    sound(r.done ? (r.back > r.staked ? 'win' : 'chip') : 'chip'); if(r.done && r.back > r.staked) winPop('+'+fmt(r.back - r.staked), 600); cRenderModal();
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
  if(H && H.done){ h += '<div class="warmsg">'+(H.mult ? esc(H.name)+' pays '+H.mult+' to 1 on '+H.riding+' bet'+(H.riding===1?'':'s')+'.'+netTag(H.mult*H.riding*H.bet) : 'No pair of tens or better. The '+H.riding+' riding bet'+(H.riding===1?' loses':'s lose')+'.'+netTag(-H.riding*H.bet))+'</div>'; }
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
    cpDealt(act); LR.busy = false; LR.h = r; if(CP.me) CP.me.player.bank = r.bank;
    sound(r.done ? (r.mult ? 'win' : 'chip') : 'chip'); if(r.done && r.mult) winPop('+'+fmt(r.mult * r.riding * r.bet), 600); cRenderModal();
  }).catch(function(e){ LR.busy=false; CP.err=(e&&e.message)||'Couldn’t deal.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(!e.target.closest || LR.busy) return;
  var t = e.target.closest('[data-lrbet]'); if(t){ LR.bet = +t.getAttribute('data-lrbet'); cRenderModal(); }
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
    h += '<div class="warmsg">'+M[R.outcome]+' '+netTag(net)+'</div>';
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
    cpDealt(act); PG.busy = false; if(CP.me) CP.me.player.bank = r.bank;
    if(act==='deal'){ PG.hand = r; PG.low = []; PG.res = null; sound('chip'); }
    else { PG.hand = null; PG.low = []; PG.res = r; sound(r.outcome==='win' ? 'win' : 'chip'); if(r.back > r.staked) winPop('+'+fmt(r.back - r.staked), 600); }
    cRenderModal();
  }).catch(function(e){ PG.busy=false; CP.err=(e&&e.message)||'Couldn’t deal.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  if(!e.target.closest || PG.busy) return;
  var t = e.target.closest('[data-pgbet]'); if(t){ PG.bet = +t.getAttribute('data-pgbet'); cRenderModal(); return; }
  t = e.target.closest('[data-pgi]'); if(t && PG.hand){ var i = +t.getAttribute('data-pgi'), k = PG.low.indexOf(i);
    if(k>=0) PG.low.splice(k,1); else { if(PG.low.length>=2) PG.low.shift(); PG.low.push(i); } cRenderModal(); }
});

/* ---------- Card Pit with real chips (Dec 21): walk up to a dealer table and the camera sits you at it; your chips
   wait on the rail and you drag them onto the printed spots. The buttons in the panel still work and move the chips too. ---------- */
var CPT = { d3: null, paidFor: null, resolving: false, n: 0 };
function cpDealt(act){ if(act==='deal') CPT.n++; }   // a new hand: its cards are new objects on the felt
/* The choices are engraved plates on the table itself. They mirror whatever the panel's buttons say right now, so the
   rules for what you may press live in one place; tapping a plate presses that button. */
function tbPlatesFor(){
  var L = [].slice.call(document.querySelectorAll('#cmodal .cbtns button:not([disabled]), #cmodal .hlbtns button:not([disabled])'));
  return L.filter(function(b){ var c = b.getAttribute('data-c'); return (c && c!=='close') || b.hasAttribute('data-ng'); }).map(function(b){
    var big = b.querySelector('b'), sm = b.querySelector('small'), t = (b.getAttribute('data-plate') || b.textContent).trim().split(' \u00b7 ');
    return { key: b.hasAttribute('data-ng') ? 'ng:'+b.getAttribute('data-ng') : 'c:'+b.getAttribute('data-c'), label: big ? big.textContent : t[0], sub: sm ? sm.textContent.split(' \u00b7 ').pop() : t.slice(1).join(' '), gold: b.classList.contains('gold') };
  });
}
function tbPlatePress(key){
  var m = /^(ng|c|pgi):(.+)$/.exec(key), b = m && document.querySelector('#cmodal [data-'+m[1]+'="'+m[2]+'"]:not([disabled])'); if(b){ sound('chip'); b.click(); }
}
// the side panel keeps only what the table doesn't show; "Show buttons" brings every button back (saved on this device)
function cpSlim(){ try{ return localStorage.getItem('felt.cpbtns')!=='1'; }catch(e){ return true; } }
function cpRulesOn(){ return document.documentElement.classList.contains('cprules'); }
function czHowTag(cp){ return '<button class="cpbtns cphow" data-how="1">'+(cp && cpRulesOn()?'Hide rules':'How to play')+'</button>'; }
// the long small print of a table game waits behind "How to play" (lux.css: .rules)
function cpRules(h){ return h.replace(/<p class="fine">(?=[^<]{70})/g, '<p class="fine rules">'); }
function cpBtnsTag(){ return '<button class="cpbtns" data-cpbtns="1">'+(cpSlim()?'Show buttons':'Hide buttons')+'</button>'+czHowTag(cpSlim()); }
function cpDockTag(){ return '<i class="cpdock'+(cpSlim()?' slim':'')+'"></i>'+cpBtnsTag(); }
document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[data-cpbtns]'); if(!t) return; try{ localStorage.setItem('felt.cpbtns', cpSlim() ? '1' : '0'); }catch(e2){} cRenderModal(); });
function cpBetsOf(L){ return L && L.length ? [L[0], L[L.length-1]] : [10, 1000]; }
var CPG = {
  war:    { lim: function(){ return cpBetsOf(window.FELT_WAR && FELT_WAR.BETS); }, get: function(){ return {bet:WR.bet}; }, set: function(k,v){ WR.bet = v; },
            cost: function(b){ return b.bet||0; }, idle: function(){ return !WR.busy && !WR.tie; }, done: function(){ return WR.res && !WR.tie ? WR.res : null; } },
  reddog: { lim: function(){ return cpBetsOf(WR_BETS); }, get: function(){ return {bet:RD.bet}; }, set: function(k,v){ RD.bet = v; },
            cost: function(b){ return b.bet||0; }, idle: function(){ return !RD.busy && !(RD.st && !RD.st.done); }, done: function(){ return RD.st && RD.st.done ? RD.st : null; } },
  tcp:    { lim: function(){ return cpBetsOf(window.FELT_TCP && FELT_TCP.BETS); }, get: function(){ return {ante:TC.ante, pp:TC.pp}; }, set: function(k,v){ if(k==='pp') TC.pp = v; else TC.ante = v; },
            cost: function(b){ return (b.ante||0)*2 + (b.pp||0); }, idle: function(){ return !TC.busy && !TC.hand; }, done: function(){ return TC.res; } },
  lir:    { lim: function(){ return cpBetsOf(window.FELT_LIR && FELT_LIR.BETS); }, get: function(){ return {bet:LR.bet, b2:LR.bet, b1:LR.bet}; }, alias: {b2:'bet', b1:'bet'}, set: function(k,v){ LR.bet = v; },
            cost: function(b){ return (b.bet||0)*3; }, idle: function(){ return !LR.busy && !(LR.h && !LR.h.done); }, done: function(){ return LR.h && LR.h.done ? LR.h : null; } },
  uth:    { lim: function(){ return cpBetsOf(window.FELT_UTH && FELT_UTH.BETS); }, get: function(){ return {ante:UT.ante, blind:UT.ante, trips:UT.trips}; }, alias: {blind:'ante'}, set: function(k,v){ if(k==='trips') UT.trips = v; else UT.ante = v; },
            cost: function(b){ return (b.ante||0)*2 + (b.trips||0); }, idle: function(){ return !UT.busy && !(UT.h && !UT.h.done); }, done: function(){ return UT.h && UT.h.done ? UT.h : null; } },
  paigow: { lim: function(){ return cpBetsOf(window.FELT_PAIGOW && FELT_PAIGOW.BETS); }, get: function(){ return {bet:PG.bet}; }, set: function(k,v){ PG.bet = v; },
            cost: function(b){ return b.bet||0; }, idle: function(){ return !PG.busy && !PG.hand; }, done: function(){ return PG.res; } }
};
// what is lying on the felt while a hand is running or just finished: the bets plus raises, wars and Play bets
var CP_FELT = {
  war: function(){ var R = WR.res; return R ? {bet:R.bet, raise:/^war/.test(R.outcome||'') ? R.bet : 0} : null; },
  reddog: function(){ var S = RD.st; return S ? {bet:S.bet, raise:Math.max(0, (S.stake||S.bet)-S.bet)} : null; },
  tcp: function(){ var H = TC.hand, R = TC.res; return H ? {ante:H.ante, pp:H.pp||TC.pp} : R ? {ante:TC.ante, pp:TC.pp, play:R.outcome==='fold' ? 0 : Math.max(0, R.staked-TC.ante-TC.pp)} : null; },
  lir: function(){ var H = LR.h; return H ? {b1:H.up[0]?H.bet:0, b2:H.up[1]?H.bet:0, bet:H.up[2]?H.bet:0} : null; },
  uth: function(){ var H = UT.h; return H ? {ante:H.ante, blind:H.ante, trips:UT.trips, play:H.done ? Math.max(0, H.staked-2*H.ante-UT.trips) : 0} : null; },
  paigow: function(){ return PG.hand || PG.res ? {bet:(PG.hand||PG.res).bet||PG.bet} : null; }
};
// spots that lost for sure while the rest of the hand may have won
function cpLostSpots(game, d){ return game==='tcp' && d.pp && !d.ppWin ? ['pp'] : game==='uth' && d.trips && !d.tripsWin ? ['trips'] : []; }
// split what came back over the spots: stakes first, the winnings on the main bet
function cpPays(game, d, on){
  var pay = {}, lost = cpLostSpots(game, d), main = CP_MAIN[game], left = d.back||0, k;
  for(k in on) pay[k] = 0;
  [main].concat(Object.keys(on)).forEach(function(q){ if(pay[q] || !on[q] || lost.indexOf(q)>=0) return; var x = Math.min(left, on[q]); pay[q] = x; left -= x; });
  if(left > 0) pay[main] += left;
  return pay;
}
// the dealt cards, in the table's own space (x across, z towards you); d: ms before each one leaves the shoe
function cpSuit(r, salt){ return r ? {r:r, s:'shdc'[(r*7 + (salt||0)) % 4]} : null; }
function cpHandCards(game){
  var L = [], n = CPT.n, at = function(id, c, x, z, d, s){ L.push({id:game+n+id, c:c||null, x:x, z:z, up:!!c, deal:true, d:(d||0)*130, s:s||1}); };
  var row = function(id, cs, cnt, z, gap, d, s){ for(var i=0;i<cnt;i++) at(id+i, cs && cs[i], (i-(cnt-1)/2)*gap, z, d+i, s); };
  if(game==='war'){ var W = WR.res; if(!W) return L; var two = W.you2 ? 0.14 : 0; at('y', cpSuit(W.you,1), -two, 0.95, 0); at('d', cpSuit(W.dealer,2), -two, 0.4, 2); if(W.you2){ at('y2', cpSuit(W.you2,3), 0.14, 0.95, 1); at('d2', cpSuit(W.dealer2,4), 0.14, 0.4, 3); } }
  else if(game==='reddog'){ var S = RD.st; if(!S) return L; at('a', cpSuit(S.c1,1), -0.42, 0.62, 0); at('b', cpSuit(S.c2,2), 0.42, 0.62, 2); if(S.c3) at('c', cpSuit(S.c3,3), 0, 0.62, 1); }
  else if(game==='tcp'){ var H = TC.hand || TC.res; if(!H) return L; row('y', H.you, 3, 0.78, 0.27, 0); row('d', TC.res && TC.res.dealer, 3, 0.33, 0.27, 3); }
  else if(game==='lir'){ var R = LR.h; if(!R) return L; row('y', R.you, 3, 0.8, 0.27, 0); row('b', R.board, 2, 0.36, 0.27, 3); }
  else if(game==='uth'){ var U = UT.h; if(!U) return L; row('y', U.you, 2, 0.8, 0.25, 0, 0.88); row('b', U.board, 5, 0.47, 0.23, 2, 0.88); row('d', U.done ? U.dealer : null, 2, 0.15, 0.23, 7, 0.88); }
  else if(game==='paigow'){
    if(PG.hand) PG.hand.you.forEach(function(c, i){ at('y'+i, c, (i-3)*0.215, PG.low.indexOf(i)>=0 ? 0.52 : 0.66, i, 0.88); });
    else if(PG.res){ var two7 = function(id, p, z, d){ p.lo.concat(p.hi).forEach(function(c, i){ at(id+i, c, (i-3)*0.215+(i<2?-0.09:0.05), z, d, 0.88); }); }; two7('ry', PG.res.you, 0.66, 0); two7('rd', PG.res.dealer, 0.2, 2); }
  }
  return L;
}
window.FELT_CPT = { get st(){ return { war:WR, reddog:RD, tcp:TC, lir:LR, uth:UT, paigow:PG, cpt:CPT }; } };   // read-only test hook
var CP_MAIN = { war:'bet', reddog:'bet', tcp:'ante', lir:'bet', uth:'ante', paigow:'bet' };
function cpBank(){ return CP.me ? CP.me.player.bank : 0; }
// open the table in 3D: called when you click a Card Pit dealer table on the floor
function cp3dOpen(game){
  var C = window.FELT_CASINO; CPT.d3 = null; CPT.paidFor = null; CPT.resolving = false;
  if(game==='pulltab') return ptOpen3D(C);
  if(!CPG[game] || !C || !C.cpFocus || !C.cpChips || !C.chips) return false;
  if(!C.cpFocus(game, true)) return false;
  if(!C.cpChips(game, {onBet: function(k, v){ return cp3dBet(game, k, v); }, onAct: tbPlatePress, sound: sound})){ C.cpFocus(game, false); return false; }
  CPT.d3 = game; var d = CPG[game].done(); CPT.paidFor = d;   // a finished hand from before stays paid
  return true;
}
function cp3dClose(){ if(!CPT.d3) return; var C = window.FELT_CASINO; if(CPT.d3==='pulltab') ptClose3D(C); if(C && C.chips) C.chips.close(); if(C && C.cpFocus) C.cpFocus(null, false); CPT.d3 = null; }
// mid-hand moves made with chips: drop one on RAISE or PLAY to raise, take a Let It Ride bet back off its circle
function cp3dMid(game, k, v){
  var c = null;
  if(CPT.resolving) return false;
  if(v > 0 && k==='raise') c = game==='war' && WR.tie ? 'warwar' : game==='reddog' && RD.st && !RD.st.done ? 'rdraise' : null;
  else if(v > 0 && k==='play') c = game==='tcp' && TC.hand ? 'tcplay' : game==='uth' && UT.h && !UT.h.done ? ['utp4','utp2','utp1'][UT.h.step] : null;
  else if(v < 0 && game==='lir' && LR.h && !LR.h.done && k==='b'+LR.h.step) c = 'lrpull';
  var b = c && document.querySelector('#cmodal [data-c="'+c+'"]:not([disabled])'); if(!b) return false;
  setTimeout(function(){ b.click(); }, 0); return true;
}
// a chip dropped on (v > 0) or taken off (v < 0) a spot
function cp3dBet(game, k, v){
  if(cp3dMid(game, k, v)) return true;
  var G = CPG[game]; if(!G || !G.idle() || CPT.resolving) return false;
  if(G.alias && G.alias[k]) k = G.alias[k];   // Let It Ride's three bets and the UTH Blind always match the main bet
  var b = G.get(), lim = G.lim(), nx = Math.max(0, (b[k]||0) + v);
  if(nx > lim[1]){ toast('The most you can bet there is '+fmt(lim[1])+'.'); return false; }
  b[k] = nx; if(v > 0 && G.cost(b) > cpBank()){ toast('Not enough chips for that.'); return false; }
  G.set(k, nx); CP.err=''; cpFresh(game); cRenderModal(); return true;
}
// a new bet clears the last hand off the panel so the table reads as ready
function cpFresh(game){ if(game==='war'){ WR.res = null; } else if(game==='reddog'){ RD.st = null; } else if(game==='tcp'){ TC.res = null; } else if(game==='lir'){ LR.h = null; } else if(game==='uth'){ UT.h = null; } else if(game==='paigow'){ PG.res = null; } CPT.paidFor = null; }
function cp3dSync(game){
  if(game==='pulltab'){ ptSync3D(); return; }
  var C = window.FELT_CASINO, G = CPG[game]; if(CPT.d3!==game || !G || !C || !C.chips || !C.chips.on) return;
  if(C.cpCards) C.cpCards(cpHandCards(game));
  if(C.chips.busy || CPT.resolving){ if(C.chips.acts) C.chips.acts([]); return; }
  var d = G.done(), b = G.get(), felt = !G.idle() || (d && d!==CPT.paidFor) ? CP_FELT[game]() : null, on = {}, k;
  for(k in felt || {}) if(felt[k] > 0) on[k] = felt[k];
  if(d && d!==CPT.paidFor){
    // the hand is over: once the last cards have turned, winning spots are paid, the rest is swept, and the same bet is set up again
    CPT.paidFor = d; CPT.resolving = true; C.chips.bets(on); C.chips.stacks(Math.max(0, cpBank() - (d.back||0))); if(C.chips.acts) C.chips.acts([]);
    var fin = function(){ CPT.resolving = false; cp3dSync(game); };
    setTimeout(function(){ if(CPT.d3!==game || !C.chips.on){ CPT.resolving = false; return; } C.chips.resolve(cpPays(game, d, on)).then(fin, fin); }, game==='uth' || game==='paigow' ? 2000 : 1250); return;
  }
  if(G.idle()){ var bets = {}; for(k in b) if(b[k] > 0) bets[k] = b[k]; C.chips.bets(bets); C.chips.stacks(Math.max(0, cpBank() - G.cost(b))); }
  else { if(felt) C.chips.bets(on); C.chips.stacks(cpBank()); }
  if(C.chips.acts) C.chips.acts(tbPlatesFor().concat(game==='paigow' && PG.hand && !PG.busy ? PG.hand.you.map(function(c, i){ return { bare:true, key:'pgi:'+i, x:(i-3)*0.215, z:PG.low.indexOf(i)>=0 ? 0.52 : 0.66, w:0.205, d:0.29 }; }) : []));
}
// the panel docks to the right while the table is in 3D
function cpDock(h, game){ if(CPT.d3 && CPT.d3!==game) cp3dClose(); if(CPT.d3!==game) return h; setTimeout(function(){ cp3dSync(game); }, 0); return cpDockTag()+cpRules(h).replace('</h3>', '</h3><p class="fine cphint">'+(CP_HOW[game]||'')+'</p>'); }
var CP_HOW = { war:'Drag chips onto BET and press DEAL on the table. On a tie, drop a chip on RAISE to go to war.', reddog:'Drag chips onto BET and press DEAL on the table. Drop a chip on RAISE to double up.', tcp:'Drag chips onto ANTE and PAIR+, then DEAL. Drop a chip on PLAY to stay in.', lir:'Drag chips onto a circle: all three match. Drag a bet back off its circle to pull it.', uth:'Drag chips onto ANTE and TRIPS, then DEAL. Drop a chip on PLAY to raise.', pulltab:'Drop a chip on a bin, buy a ticket, then pull each tab across to tear it off.', paigow:'Drag chips onto BET and press DEAL. Tap two of your cards for the Low hand.' };

/* ---------- Pull tabs: five perforated windows, tear each tab to see three symbols ---------- */
var PT = { price:10, t:null, open:[], busy:false, hold:0, off:false };
// the real ticket (src/ticket6.js): chips pick a bin on the tray, the ticket comes out of it, and you tear the tabs
function ptOpen3D(C){
  CPT.d3 = null; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.g6 || !C.cpFocus('pulltab', true)) return false;
  if(!C.cpChips('pulltab', {onBet: ptBet3D, onAct: tbPlatePress, sound: sound})){ C.cpFocus('pulltab', false); return false; }
  CPT.d3 = 'pulltab'; C.g6('pulltab', PT); return true;
}
function ptSettle(){ var n = PT.hold; PT.hold = 0; if(n && CP.me) CP.me.player.bank += n; return n; }
function ptClose3D(C){ PT.wait = false; ptSettle(); if(C && C.g6) C.g6('pulltab', null); }
function ptBet3D(k, v){
  if(PT.busy || (PT.t && !ptDone())) return false;
  if(v < 0) PT.off = true; else { if(+k > cpBank()){ toast('Not enough chips for that ticket.'); return false; } PT.price = +k; PT.off = false; }
  sound('chip'); cRenderModal(); return true;
}
function ptSync3D(){
  var C = window.FELT_CASINO; if(CPT.d3!=='pulltab' || !C.chips.on) return;
  if(C.chips.busy || PT.busy){ if(C.chips.acts) C.chips.acts([]); return; }
  var live = PT.t && !ptDone(), on = {}, v = live || PT.off || PT.price > cpBank() ? 0 : PT.price; if(v) on[PT.price] = v;
  C.chips.bets(on); C.chips.stacks(cpBank() - v); if(C.chips.acts) C.chips.acts(tbPlatesFor());
}
window.ptTorn = function(i){ ptTear(i); }; window.ptShown = function(){ if(PT.shown){ var f = PT.shown; PT.shown = null; f(); } }; window.__pt = PT;
var PT_SYM = { clover:'🍀', lemon:'🍋', cherry:'🍒', bell:'🔔', star:'⭐', gem:'💎', seven:'<b class="pt7">7</b>' };
function ptDone(){ return PT.t && PT.open.every(function(o){ return o; }) && !PT.wait; }   // PT.wait: the last tabs are still coming off the real ticket
function ptSym(k){ var P = window.FELT_PULLTAB; return P ? PT_SYM[P.SYMS[k]] : '?'; }
function pulltabHTML(err){
  var bank = CP.me ? CP.me.player.bank : 0, T = PT.t, done = ptDone(), P = window.FELT_PULLTAB;
  var h = '<h3>Pull Tabs</h3><p class="hint">Tear open all five tabs. Three of a kind across one window wins that prize.</p>'+err;
  var d3 = CPT.d3==='pulltab';
  if(T && d3){
    h += '<div class="warmsg">'+(done ? (T.win ? 'Winner! Paid '+fmt(T.win)+'.' : 'No winner this time.') : 'Pull a tab across, or tap it, to tear it off.')+'</div>';
  } else if(T){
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
    h += '<div class="cbtns"><button class="btn gold" data-c="ptall"'+(PT.wait?' disabled':'')+'>Open all</button></div>';
  } else {
    var PR = P ? P.PRICES : [10,25,100,500];
    if(d3 && P) h += '<div class="ptpay">'+P.SYMS.map(function(s,k){ return '<span>'+PT_SYM[s]+PT_SYM[s]+PT_SYM[s]+' '+fmt(P.MULTS[k]*PT.price)+'</span>'; }).reverse().join('')+'</div>';
    if(!d3) h += '<div class="sbets">'+PR.map(function(b){ return '<button class="sbet'+(PT.price===b?' on':'')+'" data-ptprice="'+b+'"'+(b>bank||PT.busy?' disabled':'')+'>'+fmt(b)+'</button>'; }).join('')+'</div>';
    h += '<div class="cbtns"><button class="btn gold" data-c="ptbuy"'+(PT.busy||PT.price>bank||(d3&&PT.off)?' disabled':'')+'>Buy a ticket · '+fmt(PT.price)+'</button><button class="btn ghost" data-c="close">Close</button></div>';
  }
  h += '<p class="fine">Bank '+fmt(bank)+'. The ticket is drawn and any win is paid the moment you buy it, so closing the window loses nothing. About 1 ticket in 3 wins something, and about 91 chips of every 100 come back over time.</p>';
  return h;
}
function ptTear(i){
  if(!PT.t) return;
  var all = i==null;
  PT.t.rows.forEach(function(r,k){ if(all || k===i){ if(!PT.open[k]){ var el = document.querySelector('[data-pt="'+k+'"]'); if(el) el.classList.add('torn'); } PT.open[k] = true; } });
  sound('chip');
  if(!PT.t || !PT.open.every(function(o){ return o; }) || PT.fin===PT.t) return; var T0 = PT.t, d30 = CPT.d3==='pulltab'; PT.fin = T0;
  var fin = function(){ if(PT.t!==T0 || !PT.fin || PT.told===T0) return; PT.told = T0; PT.wait = false; var d3 = CPT.d3==='pulltab', won = ptSettle(), C = window.FELT_CASINO; sound(PT.t && PT.t.win ? 'win' : 'lose'); if(PT.t && PT.t.win) winPop('Paid '+fmt(PT.t.win)); if(d3 && won && C && C.chips && C.chips.on) C.chips.pay(won); cRenderModal(); };
  if(d30){ PT.wait = true; PT.shown = fin; setTimeout(fin, 5000); cRenderModal(); } else setTimeout(fin, 650);
}
function ptBuy(){
  if(PT.busy || (PT.t && !ptDone())) return; var C3 = CPT.d3==='pulltab' ? window.FELT_CASINO : null; if(C3 && C3.chips && C3.chips.on) C3.chips.feed(); ptSettle();
  PT.busy = true; CP.err=''; cRenderModal();
  cCall('comp.pulltab', {price:PT.price}).then(function(r){
    PT.busy = false; PT.t = r; PT.open = r.rows.map(function(){ return false; });
    if(r.bank!=null && CP.me){ PT.hold = CPT.d3==='pulltab' ? r.win||0 : 0; CP.me.player.bank = r.bank - PT.hold; }   // the win shows once you have torn the tabs
    sound('chip'); cRenderModal();
  }).catch(function(e){ PT.busy=false; CP.err=(e&&e.message)||'Couldn’t buy a ticket.'; cRenderModal(); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-pt]'); if(t){ if(!t.classList.contains('torn')) ptTear(+t.getAttribute('data-pt')); return; }
  t = e.target.closest && e.target.closest('[data-ptprice]'); if(!t || PT.busy || (PT.t && !ptDone())) return;
  PT.price = +t.getAttribute('data-ptprice'); cRenderModal();
});


/* ---------- room sound (Dec 17 spec): a quiet ambient bed that changes as you walk ----------
   murmur everywhere (louder in the table pit and by the track window, a hush in the poker pit), soft slot chimes
   near the slots, chip clicks in the pit. Ducks and muffles while a menu or game is open; silent when Sound is off. */
var AMB = { on: false };
function ambZone(p){
  if(!p) return 'none'; if(p.y > 3) return 'up';
  if(p.x > 24.5) return p.z > 12 ? 'races' : 'slots';
  if(p.x < -24.5) return p.z > 2 ? 'luck' : 'pit';
  if(Math.abs(p.x) < 16 && p.z > -22 && p.z < 4) return 'poker';
  return 'atrium';
}
var AMB_MIX = { atrium:[0.05,0,0.2], pit:[0.06,0,1], luck:[0.04,0,0.4], poker:[0.022,0,0.25], slots:[0.035,1,0.1], races:[0.07,0.15,0.1], up:[0.03,0,0.2], none:[0,0,0] };   // [murmur, chimes, chip clicks]
function ambStart(){
  var ac = AC; if(!ac || ac.state!=='running' || AMB.on) return; AMB.on = true;
  var len = ac.sampleRate*4, buf = ac.createBuffer(2, len, ac.sampleRate);
  for(var ch=0; ch<2; ch++){ var d = buf.getChannelData(ch), last = 0; for(var i=0;i<len;i++){ last = (last + 0.02*(Math.random()*2-1))/1.02; d[i] = last*3.2; } }
  var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.6;
  AMB.mur = ac.createGain(); AMB.mur.gain.value = 0; AMB.lp = ac.createBiquadFilter(); AMB.lp.type = 'lowpass'; AMB.lp.frequency.value = 18000;
  AMB.out = ac.createGain(); AMB.out.gain.value = 1;
  src.connect(bp); bp.connect(AMB.mur); AMB.mur.connect(AMB.lp); AMB.lp.connect(AMB.out); AMB.out.connect(ac.destination); src.start();
  AMB.fx = ac.createGain(); AMB.fx.gain.value = 1; AMB.fx.connect(AMB.lp); AMB.mix = [0,0,0];
}
function ambPing(f, g, dur){ var ac = AC, t = ac.currentTime, o = ac.createOscillator(), a = ac.createGain(); o.type = 'sine'; o.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t+0.01); a.gain.exponentialRampToValueAtTime(0.0001, t+dur); o.connect(a); a.connect(AMB.fx); o.start(t); o.stop(t+dur+0.05); }
function ambClick(g){ var ac = AC, t = ac.currentTime, n = Math.floor(ac.sampleRate*0.03), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for(var i=0;i<n;i++) d[i] = (Math.random()*2-1)*Math.pow(1-i/n, 6); var s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 3200 + Math.random()*1800; f.Q.value = 4; a.gain.value = g; s.connect(f); f.connect(a); a.connect(AMB.fx); s.start(t); }
setInterval(function(){
  var C = window.FELT_CASINO, live = PREF.sound && czIsOn() && C && C.v5 && AC && AC.state==='running' && !document.hidden;
  if(!live){ if(AMB.on){ AMB.mur.gain.setTargetAtTime(0, AC.currentTime, 0.3); AMB.mix = [0,0,0]; } return; }
  ambStart(); if(!AMB.on) return;
  var p = C.pos, z = p && !p.seated ? ambZone(p) : 'none', m = AMB_MIX[z] || AMB_MIX.none, ac = AC, now = ac.currentTime, busy = !!(CZ.sheet || CP.modal);
  AMB.mix = m; AMB.mur.gain.setTargetAtTime(m[0], now, 0.3);
  AMB.out.gain.setTargetAtTime(busy ? 0.5 : 1, now, 0.15); AMB.lp.frequency.setTargetAtTime(busy ? 1200 : 18000, now, 0.15);   // -6 dB and a muffle under menus
  if(m[1] && Math.random() < 0.35*m[1]){ var sc = [523.25, 587.33, 659.25, 783.99, 880, 1046.5]; ambPing(sc[Math.floor(Math.random()*sc.length)], 0.012*m[1], 0.9); if(Math.random()<0.4) setTimeout(function(){ if(AMB.on) ambPing(sc[Math.floor(Math.random()*sc.length)], 0.009*m[1], 0.7); }, 140); }
  if(m[2] && Math.random() < 0.3*m[2]){ var k = 1 + Math.floor(Math.random()*3); for(var j=0;j<k;j++) setTimeout(function(){ if(AMB.on) ambClick(0.05*m[2]); }, j*55); }
}, 300);
// keep the friends list fresh while you're on the floor, so friends get their teal halo and show on the map
setInterval(function(){ if(czIsOn() && CP.me && Date.now() - (CZ.frAt||0) > 60000){ CZ.frAt = Date.now(); czFriendsLoad(); } }, 5000);
// coming through a portal from another of Kason's games
(function(){ try{ var m = /[?&]from=(rarefy|sunlap)\b/.exec(location.search); if(m){ (function hi(){ var l = document.getElementById('czLoad'); if(l && l.classList.contains('gone')) return toast('Welcome from '+PORTALS[m[1]].name+'!'); setTimeout(hi, 400); })(); history.replaceState(null,'',location.pathname+location.hash); } }catch(e){} })();

/* the owner account (Kason) signs in with a longer password, so its code box gets the full keyboard; everyone else keeps the number pad */
(function(){
  function fitPin(){ var n = document.getElementById('cName'), p = document.getElementById('cPin'); if(!n || !p) return;
    if(String(n.value||'').trim().toLowerCase()==='kason') p.removeAttribute('inputmode'); else p.setAttribute('inputmode','numeric'); }
  document.addEventListener('input', function(e){ if(e.target && e.target.id==='cName') fitPin(); }, true);
  ['pointerdown','touchstart','focusin'].forEach(function(ev){ document.addEventListener(ev, function(e){ if(e.target && e.target.id==='cPin') fitPin(); }, true); });
  new MutationObserver(function(){ if(document.getElementById('cPin')) fitPin(); }).observe(document.documentElement, { childList: true, subtree: true });
})();
