/* ================= FELT UI ================= */
(function(){
"use strict";
var RL = FE.RANK_LABEL, SS = FE.SUIT_SYMBOL, fmt = FE.fmt;
function $(id){ return document.getElementById(id); }
function esc(s){ s=(s==null)?'':String(s); return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function clone(o){ return JSON.parse(JSON.stringify(o)); }
function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
function now(){ return Date.now(); }
function pnow(){ return performance.now(); }
function chipsOf(room, s){ return (s.stack||0) + (room.phase==='hand' && s.inHand ? (s.contributed||0) : 0); }
function chipLeader(room){
  if(!room || room.game!=='poker') return -1;
  var best=-1, bi=-1, tie=false;
  room.seats.forEach(function(s,i){ if(!s) return; var c=chipsOf(room,s); if(c>best){ best=c; bi=i; tie=false; } else if(c===best) tie=true; });
  return tie ? -1 : bi;
}
function applySide(){ document.documentElement.classList.toggle('sideoff', !!PREF.sideOff); }
var ICO = (function(){
  function svg(p){ return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'; }
  return {
    bolt: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
    cards: svg('<rect x="3" y="5" width="11" height="15" rx="2"/><path d="M9 3.5 18.5 5a2 2 0 0 1 1.6 2.3l-2 11.5"/>'),
    trophy: svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a4 4 0 0 1-3 3.9M7 5H4v2a4 4 0 0 0 3 3.9"/>'),
    wheel: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7M5.6 5.6l5 5M13.4 13.4l5 5M18.4 5.6l-5 5M10.6 13.4l-5 5"/>'),
    list: svg('<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>'),
    eye: svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    book: svg('<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M19 19v2H6"/><path d="M9 7h6M9 11h6"/>'),
    chip: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'),
    crown: svg('<path d="m3 8 4 4 5-7 5 7 4-4-2 11H5z"/>'),
    lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    gift: svg('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3 8 3.5 7 8 12 8zM12 8s1.5-5 4-4.5S17 8 12 8z"/>'),
    dice: svg('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.3"/><circle cx="16" cy="16" r="1.3"/><circle cx="12" cy="12" r="1.3"/>'),
    seven: svg('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 9h6l-3.5 7"/>'),
    brush: svg('<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16" cy="10" r="1.2"/><path d="M12 21a2.5 2.5 0 0 1 0-5h1.5a2 2 0 0 0 2-2"/>'),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    users: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3.2-6 6.5-6s6 2 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2 .6 3.3 2.6 3.5 6"/>'),
    hanger: svg('<path d="M12 7a2 2 0 1 1 2-2c0 1-2 1.5-2 3l9 6.5a1 1 0 0 1-.6 1.8H3.6a1 1 0 0 1-.6-1.8L12 8"/>'),
    building: svg('<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>'),
    kart: svg('<path d="M3 15h3l2-5h5l2 3h6v4h-2"/><circle cx="6.5" cy="17" r="2.5"/><circle cx="17" cy="17" r="2.5"/><path d="M9 17h5.5M8 10 7 7"/>'),
    flag: svg('<path d="M5 21V4"/><path d="M5 4h14v10H5zM5 9h14M9.7 4v10M14.3 4v10"/>'),
    clock: svg('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 3h5M12 3v3M18 6.5l1.5 1.5"/>'),
    globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
    sound: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
    mute: svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>'),
    football: svg('<path d="M4 20C3 10 10 3 20 4c1 10-6 17-16 16z"/><path d="m9 15 6-6M10.5 11l2.5 2.5M13 8.5l2.5 2.5"/>'),
    hoop: svg('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6c4 3.5 4 9.3 0 12.8M18.4 5.6c-4 3.5-4 9.3 0 12.8"/>'),
    soccer: svg('<circle cx="12" cy="12" r="9"/><path d="m12 8 3.8 2.8-1.4 4.4H9.6l-1.4-4.4zM12 8V3.2M15.8 10.8l4.6-1.5M14.4 15.2l2.8 4M9.6 15.2l-2.8 4M8.2 10.8 3.6 9.3"/>'),
    s_hat: svg('<path d="M3 17h18M6 17c0-6 2.5-10 6-10s6 4 6 10"/>'),
    s_ears: svg('<circle cx="12" cy="14" r="6"/><circle cx="6.5" cy="7" r="2.5"/><circle cx="17.5" cy="7" r="2.5"/>'),
    s_face: svg('<circle cx="7" cy="12" r="3.5"/><circle cx="17" cy="12" r="3.5"/><path d="M10.5 12h3"/>'),
    s_hand: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>'),
    s_extra: svg('<path d="M4 8l8 4-8 4zM20 8l-8 4 8 4z"/>')
  };
})();
function mono(name, key){
  var parts = String(name||'?').replace(/[“”"’']/g,'').split(/\s+/).filter(Boolean), ini = (parts[0]||'?')[0] + (parts.length>1 ? parts[parts.length-1][0] : '');
  var hue = 0; String(key||name).split('').forEach(function(c){ hue = (hue*31 + c.charCodeAt(0)) % 360; });
  return '<span class="mono" style="--h:'+hue+'">'+esc(ini.toUpperCase())+'</span>';
}
// some game sites run us in a frame where forms can't submit, so a press of the button or Enter is handed to our own code instead
function formGo(f, e){ e.preventDefault(); f.dispatchEvent(new Event('submit', {bubbles:true, cancelable:true})); }
document.addEventListener('click', function(e){ var b = !e.defaultPrevented && e.target.closest && e.target.closest('button,input'); if(b && b.form && b.type==='submit' && !b.disabled) formGo(b.form, e); });
document.addEventListener('keydown', function(e){ var i = e.target; if(e.key==='Enter' && !e.defaultPrevented && !e.isComposing && i && i.tagName==='INPUT' && i.form) formGo(i.form, e); });
window.__felt = { get L(){ return L; }, call:function(ev, a){ return cCall(ev, a); }, got:function(r){ cGotMe(r); if(typeof czTop==="function") czTop(); }, get me(){ return MY_ID; }, get player(){ return typeof CP!=="undefined" && CP.me ? CP.me.player : null; }, cinema:function(a,b,c){ cinema(a,b,c); }, pick:function(u){ czPick(u); }, get cp(){ return CP; }, get cz(){ return typeof CZ!=="undefined" ? CZ : null; }, render:function(){ czRender(); }, home:function(){ CZ.sheet=null; czRender(); var C=window.FELT_CASINO; if(C) C.goHome(); },
  // house-game internals for e2e/games-audit.js (checks the reels, wheel and dice you SEE match the server)
  get games(){ return {SL:SL, RLT:RLT, CRP:CRP, slotPull:slotPull, rlSpin:rlSpin, crRoll:crRoll, crState:crState, SL_SYM:SL_SYM, slPay:slPay, rlWin:rlWin, RL_ORDER:RL_ORDER, render:cRenderModal}; } };   // read-only hook for the automated tests
function isComp(r){ return !!(r && r.settings && r.settings.comp); }
function genCode(){ var ch='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s=''; for(var i=0;i<4;i++) s+=ch[Math.floor(Math.random()*ch.length)]; return s; }

/* ---------- prefs (this browser only) ---------- */
var PREF = {sound:true, odds:true, hints:false, count:false, game:'poker', sideOff:true};
try{ var sp = JSON.parse(localStorage.getItem('felt-prefs')||'{}'); for(var k in sp) PREF[k]=sp[k]; }catch(e){}
function savePref(){ try{ localStorage.setItem('felt-prefs', JSON.stringify(PREF)); }catch(e){} applyLook(); }
/* ---------- personal look (this device only; never synced to others) ---------- */
var LOOKS = {
  felt:[['classic','Casino green','#0f6a48'],['royal','Royal blue','#1a4f9c'],['crimson','Crimson','#8e1f2c'],['violet','Midnight violet','#4b2a86'],['charcoal','Charcoal','#2c3138'],['teal','Ocean teal','#0f6b72'],['gold','Black & gold','#1b1608'],['neon','Neon night','#140a2e'],['rose','Rose','#8a3a5c'],['olive','Olive','#4f5a1e'],['sky','Sky','#2d7fb8']],
  rail:[['walnut','Walnut','#6a4026'],['ebony','Ebony','#1d1d22'],['cream','Leather cream','#c9b48e'],['gold','Brass','#b8892f'],['red','Oxblood','#5e1414']],
  back:[['red','Classic red','#8d1f1f'],['blue','Navy','#1d3f8d'],['black','Onyx','#1a1a1f'],['green','Emerald','#11663f'],['purple','Amethyst','#5b2a9a'],['gold','Gilded','#b8892f']],
  deck:[['classic','Classic'],['four','Four-color'],['jumbo','Jumbo index'],['dark','Dark cards']],
  chips:[['casino','Casino'],['pastel','Pastel'],['mono','Monochrome'],['neon','Neon']],
  bg:[['night','Night'],['lounge','Lounge'],['vegas','Vegas'],['penthouse','Penthouse'],['sunset','Beach sunset'],['space','Deep space'],['forest','Forest cabin'],['arcade','Neon arcade'],['plain','Plain'],['oled','Pure black (OLED)']]
};
var LOOK_DEF = {felt:'classic', rail:'walnut', back:'red', deck:'classic', chips:'casino', bg:'night', mark:'FELT'};
function look(k){ return (PREF.look && PREF.look[k]) || LOOK_DEF[k]; }
function applyLook(){
  var d = document.documentElement; ['felt','rail','back','deck','chips','bg'].forEach(function(k){ d.setAttribute('data-'+k, look(k)); });
  d.classList.toggle('lite', PREF.smooth===true || (PREF.smooth!==false && AUTO_LITE));
  d.classList.toggle('lefty', !!PREF.lefty);   // idea #239: mirror the action bar for left thumbs
  d.classList.toggle('legible', !!PREF.legible);   // idea #234: easier-to-read font
  d.classList.toggle('cs-fast', PREF.cardSpeed==='fast'); d.classList.toggle('cs-drama', PREF.cardSpeed==='drama');
  d.classList.toggle('hidecards', !!(typeof L!=='undefined' && L && L.hideCards));   // idea #334: X hides my cards
  var zs = +PREF.uiScale || 100; d.style.zoom = zs===100 ? '' : String(zs/100);   // idea #233: make everything bigger or smaller
}
var AUTO_LITE = !!(window.matchMedia && matchMedia("(pointer:coarse)").matches);   // phones start in smooth mode
// watch the frame rate; if this device is struggling, switch to smooth mode automatically (can be turned off in ⚙)
(function(){
  var frames = 0, slow = 0, t0 = performance.now();
  function f(t){
    frames++;
    if(t - t0 >= 3000){
      var fps = frames*1000/(t - t0); frames = 0; t0 = t;
      if(document.visibilityState==='visible' && L && L.screen==='room'){
        slow = fps < 38 ? slow+1 : 0;
        if(slow>=2 && !AUTO_LITE && PREF.smooth===undefined){ AUTO_LITE = true; applyLook(); try{ if(!window.FELT_DEMO) toast('Switched on smooth mode so the game runs faster on this device.'); }catch(e){} }
      }
    }
    requestAnimationFrame(f);
  }
  requestAnimationFrame(f);
})();
applyLook();
// idea #236: a short code for the whole look, to share with friends: FELT-<one digit per setting>-<name on the felt>
var LOOK_KEYS = ['felt','rail','back','deck','chips','bg'];
function lookCode(){
  var dg = LOOK_KEYS.map(function(k){ var i = LOOKS[k].map(function(o){ return o[0]; }).indexOf(look(k)); return Math.max(0,i).toString(36); }).join('');
  var mk = String(look('mark')).replace(/[^A-Za-z0-9 ]/g,'').trim().replace(/ /g,'_').slice(0,14);
  return 'FELT-'+dg+(mk && mk!=='FELT' ? '-'+mk : '');
}
function lookFromCode(str){
  var m = /^\s*FELT-([0-9a-z]{6})(?:-([A-Za-z0-9_]{1,14}))?\s*$/i.exec(String(str||'')); if(!m) return null;
  var o = {}, dg = m[1].toLowerCase();
  for(var i=0;i<LOOK_KEYS.length;i++){ var n = parseInt(dg[i],36), opt = LOOKS[LOOK_KEYS[i]][n]; if(!opt) return null; o[LOOK_KEYS[i]] = opt[0]; }
  o.mark = m[2] ? m[2].replace(/_/g,' ') : 'FELT';
  return o;
}
function lookModal(){
  var h = '<div class="modal" data-a="close"><div class="box look" data-stop="1"><h3>Make it yours</h3><p class="fine" style="margin:-6px 0 12px">Only you see this look. Your friends keep their own.</p>';
  h += '<div class="lookprev"><div class="lp-felt"><div class="lp-mark">'+esc(look('mark'))+'</div>'+card({r:14,s:'s'},{size:'md'})+card({r:13,s:'h'},{size:'md'})+card({r:12,s:'d'},{size:'md'})+card({r:11,s:'c'},{size:'md'})+card(null,{size:'md',down:true})+'<div class="lp-chips">'+chipsHTML(1260, 30, 4)+'</div></div></div>';
  function row(k, label, sw){ return '<div class="lrow"><div class="ll">'+label+'</div><div class="lsw">'+LOOKS[k].map(function(o){ return '<button class="sw'+(look(k)===o[0]?' on':'')+'" data-look="'+k+'" data-v="'+o[0]+'" title="'+esc(o[1])+'">'+(sw&&o[2]?'<i style="background:'+o[2]+'"></i>':'')+'<span>'+esc(o[1])+'</span></button>'; }).join('')+'</div></div>'; }
  h += row('felt','Table felt',true) + row('rail','Table rail',true) + row('back','Card backs',true) + row('deck','Card faces') + row('chips','Chips') + row('bg','Room');
  h += '<div class="lrow"><div class="ll">Name on the felt</div><input id="lookMark" maxlength="14" value="'+esc(look('mark'))+'" style="width:100%"></div>';
  h += '<div class="lrow"><div class="ll">Share this look</div><div class="lookcode"><input readonly value="'+esc(lookCode())+'" aria-label="Your look code"><button class="btn ghost sm" data-a="lookcopy">Copy</button></div><div class="lookcode"><input id="lookPaste" placeholder="Paste a friend’s code" maxlength="40"><button class="btn ghost sm" data-a="lookapply">Use it</button></div></div>';
  h += '<div style="display:flex;gap:8px;margin-top:12px"><button class="btn ghost" data-a="lookreset">Reset</button><button class="btn gold" style="flex:1" data-a="close">Done</button></div></div></div>';
  return h;
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-look]');
  if(b){ PREF.look = PREF.look || {}; PREF.look[b.getAttribute('data-look')] = b.getAttribute('data-v'); savePref(); sound('chip'); rerenderLook(); return; }
  var r = e.target.closest && e.target.closest('[data-a="lookreset"]');
  if(r){ PREF.look = {}; savePref(); rerenderLook(); return; }
  var lc = e.target.closest && e.target.closest('[data-a="lookcopy"]');
  if(lc){ var code = lookCode(); try{ navigator.clipboard.writeText(code).then(function(){ toast('Look code copied: '+code); }, function(){ toast(code); }); }catch(x){ toast(code); } return; }
  var la = e.target.closest && e.target.closest('[data-a="lookapply"]');
  if(la){ var inp = document.getElementById('lookPaste'), lk = lookFromCode(inp && inp.value); if(!lk){ toast('That isn’t a look code. It starts with FELT-.'); return; } PREF.look = lk; savePref(); sound('chips'); rerenderLook(); toast('Look applied.'); return; }
  var o = e.target.closest && e.target.closest('[data-a="look"]');
  if(o){ e.preventDefault(); L.modal='look'; if(L.screen==='room' && L.room) renderModal(L.room); else { var m=document.getElementById('lookmodal')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'lookmodal'})); m.innerHTML=lookModal(); } }
});
document.addEventListener('change', function(e){ if(e.target && e.target.hasAttribute && e.target.hasAttribute('data-cspeed')){ PREF.cardSpeed = e.target.value; savePref(); applyLook(); } });
document.addEventListener('change', function(e){ if(e.target && e.target.hasAttribute && e.target.hasAttribute('data-uiscale')){ PREF.uiScale = +e.target.value || 100; savePref(); applyLook(); } });
document.addEventListener('change', function(e){ if(e.target && e.target.hasAttribute && e.target.hasAttribute('data-spack')){ PREF.spack = e.target.value; savePref(); sound('chips'); sound('win', 350); } });
document.addEventListener('input', function(e){ if(e.target && e.target.id==='lookMark'){ PREF.look = PREF.look || {}; PREF.look.mark = e.target.value.slice(0,14) || 'FELT'; savePref(); var m=document.querySelector('.lp-mark'); if(m) m.textContent=PREF.look.mark; document.querySelectorAll('.felt:not(.bj) .mark').forEach(function(x){ x.textContent=PREF.look.mark; }); } });
document.addEventListener('click', function(e){ var lm=document.getElementById('lookmodal'); if(lm && lm.innerHTML && e.target.closest && e.target.closest('#lookmodal [data-a="close"]') && (e.target.tagName==='BUTTON' || e.target.classList.contains('modal'))){ lm.innerHTML=''; L.modal=null; } });
function rerenderLook(){
  var lm = document.getElementById('lookmodal');
  if(lm && lm.innerHTML){ lm.innerHTML = lookModal(); return; }
  if(L.screen==='room' && L.room){ renderModal(L.room); }
}

/* ---------- platform ---------- */
var DB=null, USER=null, MY_ID=null, HOLDER='', LOCK_OK=true, CAN_WRITE=true;
var PROF = {};
var L = {view:(/[?&]ref=/.test(location.search) && !/#room-/.test(location.hash) ? 'comp' : 'home'), screen:'boot', code:'', room:null, unsub:null, punsub:null, presence:{}, err:'', toast:null, tab:'players',
  modal:null, raise:0, pre:null, preKey:'', preDone:-1, joining:false, createGame:PREF.game||'poker', autoSeatTried:false, loadTimer:null, stale:false};
var FORM = {welcome:'', code:'', stack:1000, sb:5, bb:10, minBet:10, maxBet:500, ante:10, bots:3, skill:'mixed', listed:true, rebuys:true, h17:false, charlie:false, rsa:false, prog:false, multiBox:false, bustBonus:false, mercy:false, doubleUp:false, anteUp:false, bomb:false, anteOnly:false, capBB:false, aof:false, sevenDeuce:false, survival:false};

function nameOf(id){ var p=PROF[id]; return (p && p.name) || 'Player'; }
function seatLabel(s){ return !s ? 'A player who left' : (s.bot ? s.botName : nameOf(s.id)); }
function detok(text){ return String(text||'').replace(/⁣([^⁣]+)⁣/g, function(_, id){ return nameOf(id); }); }
var profPending = false, profQueue = [];
function wantProfiles(ids){
  if(!USER) return;
  var need = ids.filter(function(id){ return id && !PROF[id]; });
  // a request is already out: remember these ids and ask for them as soon as it comes back
  if(profPending){ need.forEach(function(id){ if(profQueue.indexOf(id)<0) profQueue.push(id); }); return; }
  if(!need.length) return;
  profPending = true;
  var again = function(){ profPending = false; var q = profQueue; profQueue = []; if(q.length) wantProfiles(q); };
  USER.profiles(ids).then(function(ps){
    var changed = false;
    for(var id in ps){ if(!PROF[id] || PROF[id].name!==ps[id].name || !!PROF[id].mod!==!!ps[id].mod){ PROF[id]=ps[id]; changed=true; } }
    if(changed) render();
    again();
  }).catch(function(){ setTimeout(again, 2000); });
}
function hue(id){ var h=0; id=String(id||''); for(var i=0;i<id.length;i++) h=(h*31+id.charCodeAt(i))%360; return h; }
// a casual bot's body-language tell, for a few seconds after it bets (see botTell in the engine)
function tellCls(s){ return s && s.bot && s.tell && !s.folded && Math.abs(Date.now()-s.tell.t) < 12000 ? (s.tell.k==='bluff' ? 'tellb' : 'tells') : ''; }
function avatar(s, extra){
  if(!s) return '';
  var h = hue(s.bot ? s.botName : s.id);
  var img = (!s.bot && PROF[s.id] && PROF[s.id].avatarUrl && /^(data:|https:|\/)/.test(PROF[s.id].avatarUrl)) ? PROF[s.id].avatarUrl : null;
  var label = seatLabel(s);
  var inner = img ? '<img src="'+esc(img)+'" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover">' : esc((label||'?').slice(0,1).toUpperCase());
  return '<div class="av'+(s.bot?' bot':'')+' '+(extra||'')+'" style="--a1:hsl('+h+' 55% 46%);--a2:hsl('+h+' 60% 20%)">'+inner+'</div>';
}

/* ---------- db helpers ---------- */
function roomRef(code){ return DB.doc('rooms/'+code); }
function data(snap){ return snap && snap.exists ? snap.data() : null; }
async function acquire(code){
  if(!LOCK_OK) return;
  for(var i=0;i<14;i++){
    try{
      var r = await DB.doc('locks/'+code).acquire({holder:HOLDER, ttlMs:1000});
      if(r && r.acquired) return;
      var w = r && r.expiresAt ? Date.parse(r.expiresAt)-Date.now()+40 : 250;
      await sleep(Math.max(60, Math.min(1000, w)) + Math.random()*60);
    }catch(e){
      if(e && (e.code==='capability_removed' || e.code==='invalid_argument' || e.code==='capability_disabled')) LOCK_OK=false;
      return;
    }
  }
}
var mq = Promise.resolve();
function mutate(fn){
  var p = mq.then(function(){ return doMutate(fn); });
  mq = p.catch(function(){});
  return p;
}
async function casMutate(code, fn){
  var ref = roomRef(code);
  var cur = (L.srv && L.srv.code===code) ? L.srv : data(await ref.get());
  for(var attempt=0; attempt<8; attempt++){
    if(!cur) return {ok:false, error:'This table no longer exists.'};
    var res = fn(clone(cur), now());
    if(!res) return {ok:false};
    if(res.error) return {ok:false, error:res.error};
    var next = res.state || res;
    next.updatedAt = now(); next.rev = (cur.rev||0)+1;
    var r;
    try{ r = await ref.cas(next, cur.rev||0); }
    catch(e){ if(e && e.code==='refused'){ var kf = PEND.indexOf(fn); if(kf>=0) PEND.splice(kf,1); if(e.data) gotServer(code, e.data); return {ok:false, error:e.message}; } throw e; }
    if(r && r.ok){ var k = PEND.indexOf(fn); if(k>=0) PEND.splice(k,1); gotServer(code, next); return {ok:true, state:next}; }
    cur = r ? r.data : null; if(cur) gotServer(code, cur);
  }
  return {ok:false, error:'The table is busy — try again.'};
}
async function doMutate(fn){
  var code = L.code; if(!code || !DB) return {ok:false};
  if(window.FELT_WEB && roomRef(code).cas){
    try{ return await casMutate(code, fn); }
    catch(e){ console.error('mutate', e); return {ok:false, error:'Connection hiccup — try again.'}; }
  }
  try{
    await acquire(code);
    var cur = data(await roomRef(code).get());
    if(!cur) return {ok:false, error:'This table no longer exists.'};
    cur = clone(cur);
    var res = fn(cur, now());
    if(!res) return {ok:false};
    if(res.error) return {ok:false, error:res.error};
    var next = res.state || res;
    next.updatedAt = now(); next.rev = (cur.rev||0)+1;
    await roomRef(code).set(next);
    if(L.code===code){ L.room = next; render(); }
    return {ok:true, state:next};
  }catch(e){
    console.error('mutate', e);
    if(e && e.code==='invalid_argument'){ if(window.FELT_WEB) return {ok:false, error:'The table didn’t accept that move. Try again.'}; CAN_WRITE=false; return {ok:false, error:'You can watch this table, but you don’t have permission to play. Ask the owner to share it with you as a Contributor or Editor.'}; }
    if(e && e.code==='quota_exceeded') return {ok:false, error:'Storage is full for this game. Ask the owner to clear old tables.'};
    return {ok:false, error:'Connection hiccup — try again.'};
  }
}
// a card the server hid from us (the deck, other hands, the dealer's hole card) shows up as null; a guess built on it is no good
function hiddenCardsUsed(st){
  var bad = function(a){ return a && a.some(function(c){ return !c; }); };
  if(bad(st.community)) return true;
  if(st.dealer && st.dealer.cards && st.dealer.cards.some(function(c, k){ return !c && !(k===1 && st.dealer.hole); })) return true;
  if(st.ib && st.ib.mid===null && st.ib.outcome) return true;
  return (st.seats||[]).some(function(s){ return s && s.hands && s.hands.some(function(h){ return bad(h.cards); }); });
}
function act(fn, mv){
  // competitive tables: the server runs the move (mv = [name, args]); we still show the obvious result right away when we can
  if(mv && L.room && isComp(L.room) && window.FELT_WEB){
    try{ var o = fn(clone(L.room), now()), nx0 = o && !o.error ? (o.state || o) : null; if(nx0 && nx0.seats && !hiddenCardsUsed(nx0)){ L.room = nx0; render(); } }catch(e){}
    var code = L.code;
    return cCall('comp.move', {code:code, mv:mv[0], a:mv[1]||{}}).then(function(r){ if(r && r.error){ toast(r.error); refetch(); return {ok:false, error:r.error}; } return {ok:true}; },
      function(e){ toast((e && e.message) || 'Connection hiccup — try again.'); refetch(); return {ok:false}; });
  }
  // show the result instantly on this screen; the shared write follows (and wins if anything differs)
  try{
    if(L.room && L.code){ var opt = fn(clone(L.room), now()); var nx = opt && !opt.error ? (opt.state || opt) : null; if(nx && nx.seats){ L.room = nx; render(); } }
  }catch(e){}
  PEND.push(fn);
  var done = function(){ var k = PEND.indexOf(fn); if(k>=0) PEND.splice(k,1); };
  return mutate(fn).then(function(r){ done(); if(r && r.error){ toast(r.error); refetch(); } return r; }, function(e){ done(); throw e; });
}
var PEND = [];
// newest server copy of the table; older snapshots that arrive late are ignored so the screen never jumps back
function gotServer(code, d){
  if(!d || L.code!==code) return false;
  if(L.srv && L.srv.code===code && (d.rev||0) < (L.srv.rev||0)) return false;
  L.srv = d;
  // keep showing my own moves that are still on their way to the server
  var view = d;
  PEND.forEach(function(f){ try{ var o = f(clone(view), now()); var nx = o && !o.error ? (o.state||o) : null; if(nx && nx.seats) view = nx; }catch(e){} });
  L.room = view; render();
  return true;
}
function refetch(){ if(!DB || !L.code) return; var c=L.code; roomRef(c).get().then(function(sn){ var d=data(sn); if(d && L.code===c){ L.srv=null; gotServer(c, d); } }).catch(function(){}); }

/* ---------- animation clock ---------- */
var SEEN = {}, SEEN_N = 0, SFX_ON_SEEN = {};
function since(key, sfx, sfxDelay){
  var t = SEEN[key];
  if(t===undefined){ t = SEEN[key] = pnow(); SEEN_N++; if(sfx) sound(sfx, sfxDelay||0); if(SEEN_N>1500){ var cut = t - 60000, keep = {}, k2, c2 = 0; for(k2 in SEEN) if(SEEN[k2] > cut){ keep[k2] = SEEN[k2]; c2++; } SEEN = keep; SEEN_N = c2; } }   // prune old keys only, so nothing on screen replays
  return pnow()-t;
}
var animLive = false;
var CSPD = {fast:.35, normal:1, drama:1.7};   // idea #280: card dealing speed
function anim(key, cls, delay, dur, sfx){
  if(/a-deal|a-flip/.test(cls)){ var cf = CSPD[PREF.cardSpeed]||1; delay*=cf; dur*=cf; }
  var el = since(key, sfx, delay);
  if(el > delay+dur+80) return {c:'', s:''};
  animLive = true;
  return {c:' '+cls, s:'animation-delay:'+Math.round(delay-el)+'ms;'};
}

/* ---------- sound (synthesized, no files) ---------- */
var AC = null;
function audio(){ if(!AC){ try{ AC = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ AC=false; } } if(AC && AC.state==='suspended') AC.resume().catch(function(){}); return AC; }
document.addEventListener('pointerdown', function(e){ audio(); if(e.target && e.target.closest && e.target.closest('button:not([disabled]),[role=button]')) sound('ui'); }, {once:false, passive:true});
// every game sound goes through one place: a little of the big room's echo, and a limiter so a pile of sounds never crackles
var SOUT = null;
function soundOut(ac){
  if(SOUT && SOUT.context===ac) return SOUT;
  var g = ac.createGain(), c = ac.createDynamicsCompressor(), v = ac.createConvolver(), w = ac.createGain(), n = Math.floor(ac.sampleRate*0.9), b = ac.createBuffer(2, n, ac.sampleRate);
  for(var ch=0;ch<2;ch++){ var d = b.getChannelData(ch), l = 0; for(var i=0;i<n;i++){ l += ((Math.random()*2-1) - l)*0.45; d[i] = l*Math.pow(1-i/n, 3.2); } }
  g.gain.value = 2.1; v.buffer = b; w.gain.value = 0.16; c.threshold.value = -14; c.ratio.value = 5; c.attack.value = 0.002; c.release.value = 0.18;
  g.connect(c); if(!document.documentElement.classList.contains('lite')){ g.connect(v); v.connect(w); w.connect(c); } c.connect(ac.destination); return SOUT = g;
}
function sound(type, delay){
  if(!PREF.sound) return;
  var ac = AC; if(!ac || ac.state!=='running') return;
  var out = soundOut(ac), t0 = ac.currentTime + Math.max(0,(delay||0))/1000, pk = PREF.spack || 'classic';   // idea #237: sound packs
  function noise(dur, freq, gain, q){
    if(pk==='arcade'){ tone(Math.max(220, Math.min(1400, freq/3)), dur*1.2, gain*0.1, 0, 'square'); return; }
    if(pk==='wood'){ freq *= 0.32; dur *= 1.5; q = Math.max(0.6, (q||1)*0.5); }
    if(pk==='minimal'){ gain *= 0.3; dur *= 0.6; }
    var len = Math.floor(ac.sampleRate*dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for(var i=0;i<len;i++) d[i] = (Math.random()*2-1)*Math.pow(1-i/len, 3);
    var src = ac.createBufferSource(); src.buffer = buf;
    var f = ac.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=q||1;
    var g = ac.createGain(); g.gain.value=gain;
    src.connect(f); f.connect(g); g.connect(out); src.start(t0);
  }
  function tone(freq, dur, gain, at, type2){
    if(pk==='arcade'){ type2 = 'square'; gain *= 0.55; } else if(pk==='wood'){ type2 = 'sine'; freq *= 0.75; } else if(pk==='minimal'){ gain *= 0.45; dur *= 0.7; }
    var o = ac.createOscillator(), g = ac.createGain(); o.type=type2||'sine'; o.frequency.value=freq;
    g.gain.setValueAtTime(0.0001, t0+at); g.gain.exponentialRampToValueAtTime(gain, t0+at+0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0+at+dur);
    o.connect(g); g.connect(out); o.start(t0+at); o.stop(t0+at+dur+0.05);
  }
  if(type==='card') noise(0.07, 2400, 0.35, 0.8);
  else if(type==='flip') noise(0.05, 3200, 0.25, 1.2);
  else if(type==='chip'){ noise(0.035, 5200, 1.1, 4); tone(2600,0.05,0.05,0.03,'triangle'); noise(0.03, 4600, 0.8, 5); }
  else if(type==='chips' && pk!=='classic'){ for(var ci=0;ci<(pk==='minimal'?2:5);ci++) (function(k){ var t1 = t0; t0 = t1 + k*0.045; noise(0.03, 4200+k*300, 0.4, 4); t0 = t1; })(ci); }
  else if(type==='chips'){ for(var i=0;i<5;i++){ (function(k){ var o=t0+k*0.045; var len=Math.floor(ac.sampleRate*0.03), b=ac.createBuffer(1,len,ac.sampleRate), dd=b.getChannelData(0); for(var j=0;j<len;j++) dd[j]=(Math.random()*2-1)*Math.pow(1-j/len,4); var s=ac.createBufferSource(); s.buffer=b; var f=ac.createBiquadFilter(); f.type='bandpass'; f.frequency.value=4200+k*300; f.Q.value=4; var g=ac.createGain(); g.gain.value=0.4; s.connect(f); f.connect(g); g.connect(out); s.start(o); })(i); } }
  else if(type==='splat'){ setTimeout(function(){ if(AC) { noise(0.12, 600, 0.6, 0.7); } }, 1500); }
  else if(type==='knock'){ tone(180,0.09,0.25,0,'sine'); tone(140,0.09,0.2,0.11,'sine'); }
  else if(type==='turn'){ tone(880,0.18,0.08,0); tone(1320,0.22,0.06,0.09); }
  else if(type==='win'){ [523,659,784,1047].forEach(function(f,i){ tone(f,0.42,0.08,i*0.085,'triangle'); tone(f*2,0.3,0.022,i*0.085,'sine'); tone(f*2.76,0.12,0.012,i*0.085,'sine'); }); }
  // a win of 1,000 or more: the same tune climbs an octave higher over a soft low note, and ends in a shimmer
  else if(type==='bigwin'){ tone(131,1.1,0.1,0,'sine'); tone(196,0.9,0.05,0.05,'sine'); [523,659,784,1047,1319,1568,2093].forEach(function(f,i){ tone(f,0.55,0.075,i*0.075,'triangle'); tone(f*2,0.4,0.022,i*0.075,'sine'); }); for(var wi=0;wi<9;wi++) tone([2093,2637,3136,4186][wi%4],0.22,0.016,0.58+wi*0.055,'sine'); }
  else if(type==='ui'){ noise(0.016, 2300, 0.16, 1.4); }
  else if(type==='step'){ noise(0.07, 210+Math.random()*70, 0.4, 0.8); noise(0.02, 1500, 0.05, 1); }
  else if(type==='lose'){ tone(330,0.3,0.06,0,'triangle'); tone(247,0.4,0.06,0.15,'triangle'); }
  // themed slot wins (5.22): each machine theme rings its own way
  else if(type==='slwin:bells'){ for(var bi=0;bi<10;bi++){ tone(bi%2?2093:1568,0.16,0.07,bi*0.085,'sine'); tone(bi%2?4186:3136,0.08,0.02,bi*0.085,'sine'); } }
  else if(type==='slwin:sweep'){ [392,494,587,740,880,1175,1480,1760].forEach(function(f,i){ tone(f,0.4,0.06,i*0.06,'sine'); tone(f*1.5,0.3,0.02,i*0.06+0.03,'sine'); }); }
  else if(type==='slwin:chime'){ [784,988,1175,1568,1976,2349].forEach(function(f,i){ tone(f,0.6,0.07,i*0.08,'triangle'); }); [2637,3136,3520].forEach(function(f,i){ tone(f,0.25,0.03,0.55+i*0.07,'sine'); }); }
  else if(type==='slwin:arcade'){ [523,659,784,1047,784,1047,1319].forEach(function(f,i){ tone(f,0.11,0.05,i*0.08,'square'); }); }
  else if(type==='slwin:bubbles'){ for(var bb=0;bb<9;bb++) tone(500+Math.random()*900,0.09,0.07,bb*0.07+Math.random()*0.03,'sine'); [659,880,1175].forEach(function(f,i){ tone(f,0.5,0.06,0.7+i*0.1,'triangle'); }); }
  // Blast Off (5.22)
  else if(type==='launch'){ noise(1.6, 180, 0.5, 0.6); noise(1.1, 420, 0.25, 0.8); tone(90,1.2,0.08,0,'sawtooth'); }
  else if(type==='boom'){ noise(0.9, 120, 0.9, 0.5); noise(0.5, 700, 0.5, 0.7); tone(60,0.6,0.15,0,'sine'); }
  else if(type==='cashout'){ [1319,1568,2093].forEach(function(f,i){ tone(f,0.2,0.07,i*0.06,'triangle'); }); noise(0.04, 5200, 0.4, 4); }
  else if(type==='tick'){ tone(1200,0.04,0.04,0,'square'); }
}

/* ---------- toast & confetti ---------- */
var toastT = null;
// idea #197: the host's welcome note, shown once per table per visit to anyone who isn't the host
var WELCOMED = {};
function welcomeNote(room){
  var w = room && room.settings && room.settings.welcome; if(!w || room.hostId===MY_ID || WELCOMED[room.code]===w) return;
  WELCOMED[room.code] = w; var host = room.seats.filter(function(z){ return z && z.id===room.hostId; })[0];
  L.toast = (host ? seatLabel(host)+': ' : 'Host: ')+w; paintToast(); clearTimeout(toastT); toastT = setTimeout(function(){ L.toast=null; paintToast(); }, 6000);
}
function toast(msg){ L.toast = msg; paintToast(); clearTimeout(toastT); toastT = setTimeout(function(){ L.toast=null; paintToast(); }, 2800); }
function paintToast(){ var el = $('toast'); if(!el) return; el.innerHTML = L.toast ? '<div class="toast">'+esc(L.toast)+'</div>' : ''; }
function confetti(){
  var el = $('fx'); if(!el) return;
  var cols = ['#e9bd55','#ffdf8a','#66f0a8','#ff6b5b','#5aa9ff','#fff'], h='';
  for(var i=0;i<70;i++){
    h += '<i style="left:'+(Math.random()*100)+'%;background:'+cols[i%cols.length]+';--dx:'+((Math.random()-.5)*300)+'px;--rot:'+(Math.random()*900-450)+'deg;animation-delay:'+(Math.random()*400)+'ms;animation-duration:'+(1800+Math.random()*1400)+'ms"></i>';
  }
  el.innerHTML = '<div class="confetti">'+h+'</div>';
  clearTimeout(confetti.t); confetti.t = setTimeout(function(){ el.innerHTML=''; }, 3600);
}

/* ---------- cards & chips ---------- */
// blackjack chip buttons sized to the table: the smallest chip is always the minimum bet (10 min: 10, 25, 100, 500)
function bjChips(mn){
  var cols = [{c:'var(--chip-r)',e:'#8c1f18'},{c:'var(--chip-g)',e:'#0f5c32'},{c:'var(--chip-k)',e:'#000'},{c:'var(--chip-p)',e:'#4a2280'}];
  return [1, 2.5, 10, 50].map(function(m, i){ return {v:Math.round(mn*m), c:cols[i].c, e:cols[i].e}; });
}
function card(c, o){
  o = o || {};
  var red = c && (c.s==='h'||c.s==='d');
  var face = c ? '<div class="f"><div class="r">'+RL[c.r]+'</div><div class="s">'+SS[c.s]+'</div><div class="big">'+SS[c.s]+'</div></div>' : '<div class="f bk"></div>';
  return '<div class="card '+(o.size||'')+(red?' red':'')+(c?' s-'+c.s:'')+((o.down||!c)?' down':'')+(o.cls||'')+'" style="'+(o.style||'')+'">'+face+'<div class="b"></div></div>';
}
function ghost(size){ return '<div class="card ghost '+(size||'')+'"></div>'; }
var DENOMS = [{v:100000,c:'v'},{v:25000,c:'x'},{v:5000,c:'y'},{v:1000,c:'o'},{v:500,c:'p'},{v:100,c:'k'},{v:25,c:'g'},{v:10,c:'b'},{v:5,c:'r'},{v:1,c:'w'}];   // real casino colour tiers up to 100K plaques
var DPREV = {}, SHOEMAX = {};   // last dealer-button spot per room, for the slide
function chipsHTML(amount, cw, maxStacks){
  amount = Math.round(amount||0); if(amount<=0) return '';
  var cols = [], left = amount;
  DENOMS.forEach(function(d){ var n = Math.floor(left/d.v); if(n>0){ cols.push({c:d.c, n:n}); left -= n*d.v; } });
  cols = cols.slice(0, maxStacks||3);
  return '<div class="chips" style="--cw:'+(cw||26)+'px">'+cols.map(function(col){
    var n = Math.min(col.n, 7), h='';
    for(var i=0;i<n;i++) h += '<div class="chip '+col.c+'" style="--i:'+i+'"></div>';
    return '<div class="stack" style="--n:'+n+'">'+h+'</div>';
  }).join('')+'</div>';
}

/* ---------- geometry ---------- */
function isTall(){ return window.innerWidth < 640; }
function pokerSeatPos(v, n){
  var tall = isTall();
  var a = Math.PI/2 + v*2*Math.PI/n;
  var rx = tall ? 40 : 45, ry = tall ? 39 : 38;
  return {x: 50 + rx*Math.cos(a), y: 53 + ry*Math.sin(a)};
}
var BJ_POS = [{x:13,y:54},{x:31,y:73},{x:50,y:80},{x:69,y:73},{x:87,y:54}];
var BJ_POS_TALL = [{x:17,y:45},{x:27,y:68},{x:50,y:88},{x:73,y:68},{x:83,y:45}];
// blackjack seats on screen: you always sit in the middle spot right in front of the camera (where the 3D view puts you),
// the others keep their order around the half-moon
function bjSeatPos(i, room){ var me = room ? mySeat(room) : -1, N = BJ_SEATS_N; var v = me>=0 ? (i - me + 2 + N*2) % N : i; return (isTall()?BJ_POS_TALL:BJ_POS)[v]; }
var BJ_SEATS_N = 5;
// stage % -> plane % (plane inset differs wide/tall)
function toPlane(p){
  var t = isTall();
  var ix = t?5:7, iy = t?7:6, w = t?90:86, h = t?84:85;
  return {x:(p.x-ix)/w*100, y:(p.y-iy)/h*100};
}
function toward(p, c, f){ return {x:p.x+(c.x-p.x)*f, y:p.y+(c.y-p.y)*f}; }

/* ---------- presence ---------- */
var hbT = null;
function presentIds(){
  var out = [], t = now();
  for(var id in L.presence){ var p = L.presence[id]; if(p && t - (p.at||0) < 65000) out.push(id); }
  if(MY_ID && out.indexOf(MY_ID)<0) out.push(MY_ID);
  return out;
}
function isPresent(id){ return presentIds().indexOf(id)>=0; }
function beat(){
  if(!DB || !L.code || !MY_ID || !CAN_WRITE) return;
  DB.doc('rooms/'+L.code+'/presence/'+MY_ID).set({at:now(), id:MY_ID, vis:document.visibilityState!=='hidden'}).catch(function(){});
}
// a phone that switches apps or a background tab runs timers slowly; hand the dealer job to someone who is looking
document.addEventListener('visibilitychange', function(){ beat(); });
function driverId(){
  var room = L.room; if(!room) return null;
  var all = presentIds().filter(function(id){ return CAN_WRITE || id!==MY_ID; });
  var vis = all.filter(function(id){ if(id===MY_ID) return document.visibilityState!=='hidden'; var p = L.presence[id]; return !p || p.vis!==false; });
  var ids = vis.length ? vis : all;
  if(ids.indexOf(room.hostId)>=0) return room.hostId;
  var seatedHumans = room.seats.filter(function(s){ return s && !s.bot; }).map(function(s){ return s.id; });
  var seated = ids.filter(function(id){ return seatedHumans.indexOf(id)>=0; }).sort();
  if(seated.length) return seated[0];
  return ids.sort()[0];
}
function amDriver(){ if(L.room && L.room.settings && L.room.settings.srvDrive) return false; return CAN_WRITE && driverId()===MY_ID; }   // competitive tables are dealt by the server
function humansAround(room){
  // someone real is seated, here, and not away: keeps bots from playing forever to an empty room
  return room.seats.some(function(s){ return s && !s.bot && !s.away && !s.sittingOut && isPresent(s.id); });
}

/* ---------- entering & leaving ---------- */
function parseHash(){ var m = /^#room-([A-Za-z0-9]{3,8})$/.exec(location.hash||''); return m ? m[1].toUpperCase() : null; }

// remember the table you're at, so closing the tab by accident offers "Rejoin" next time (for 3 hours)
function lastRoomSet(code){ try{ if(code) localStorage.setItem('felt.lastRoom', JSON.stringify({code:code, at:Date.now()})); else localStorage.removeItem('felt.lastRoom'); }catch(e){} }
function lastRoomGet(){ try{ var o = JSON.parse(localStorage.getItem('felt.lastRoom')||'null'); return o && o.code && Date.now()-o.at < 3*3600e3 ? o.code : null; }catch(e){ return null; } }
function offerRejoin(){
  var code = lastRoomGet(); if(!code || !DB || L.screen==='room') return;
  roomRef(code).get().then(function(sn){
    var d = data(sn); if(!d || L.screen==='room' || $('rejoinBar')) return;
    if(isComp(d) && FE.findSeatOf(d, MY_ID)<0) { lastRoomSet(null); return; }
    var b = document.createElement('div'); b.id = 'rejoinBar'; b.className = 'rejoin-bar';
    b.innerHTML = '<span>You were at table <b>'+esc(code)+'</b></span><button class="btn gold" data-rj="go">Rejoin</button><button class="rj-x" data-rj="x" aria-label="Dismiss">×</button>';
    b.addEventListener('click', function(e){ var a = e.target.getAttribute('data-rj'); if(!a) return; b.remove(); if(a==='go') enterRoom(code); else lastRoomSet(null); });
    document.body.appendChild(b); setTimeout(function(){ if(b.parentNode) b.remove(); }, 20000);
  }).catch(function(){});
}
function enterRoom(code){
  leaveSubs(); lastRoomSet(code); var rb = $('rejoinBar'); if(rb) rb.remove();
  L.code = code; L.screen='room'; L.room=null; L.srv=null; L.err=''; L.autoSeatTried=false; L.presence={}; L.stale=false;
  try{ history.replaceState(null,'','#room-'+code); }catch(e){}
  buildShell(); render();
  clearTimeout(L.loadTimer);
  L.loadTimer = setTimeout(function(){ if(!L.room){ L.stale=true; render(); } }, 10000);
  L.unsub = roomRef(code).onSnapshot(function(snap){
    clearTimeout(L.loadTimer); L.stale=false;
    var d = data(snap);
    if(!d){
      // the server restarted (deploy / idle wake-up) and lost the table: whoever still has it puts it back
      if(isComp(L.room) && L.code===code){ L.err='This competitive table closed. Any chips you had there went back to your bank.'; goLanding(); return; }
      var restarted = window.FELT_WEB && window.FELT_NET && FELT_NET.reconnectedAt && Date.now() - FELT_NET.reconnectedAt() < 20000;
      if(restarted && L.room && L.room.code===code && L.code===code && !L.room.closed){ var keep = clone(L.srv && L.srv.code===code ? L.srv : L.room); keep.rev=(keep.rev||0)+1; roomRef(code).set(keep).catch(function(){}); beat(); return; }
      if(!snap.metadata || !snap.metadata.fromCache){ L.err='No table with code '+code+'.'; goLanding(); } return;
    }
    if(L.srv && L.srv.code===code && (d.rev||0) < (L.srv.rev||0)) return;
    L.srv = d;
    var view = d;
    PEND.forEach(function(f){ try{ var o = f(clone(view), now()); var nx = o && !o.error ? (o.state||o) : null; if(nx && nx.seats) view = nx; }catch(e){} });
    L.room = view;
    onRoom();
    render();
    welcomeNote(view);
  }, function(e){ console.error(e); L.stale=true; render(); });
  L.punsub = DB.collection('rooms/'+code+'/presence').onSnapshot(function(qs){
    var p = {};
    qs.docs.forEach(function(d){ var v=d.data(); if(v) p[d.id]=v; });
    L.presence = p; render();
  }, function(){});
  beat(); clearInterval(hbT); hbT = setInterval(beat, 20000);
}
function leaveSubs(){
  clearTimeout(L.loadTimer); L.stale = false;
  if(DB && L.code && MY_ID){ try{ DB.doc('rooms/'+L.code+'/presence/'+MY_ID).delete().catch(function(){}); }catch(e){} }
  if(L.unsub){ try{ L.unsub(); }catch(e){} L.unsub=null; }
  if(L.punsub){ try{ L.punsub(); }catch(e){} L.punsub=null; }
  clearInterval(hbT);
}
function goLanding(){
  leaveSubs(); lastRoomSet(null);
  L.screen='landing'; L.room=null; L.code=''; L.modal=null;
  try{ history.replaceState(null,'', location.pathname+location.search); }catch(e){}
  render();
}
function onRoom(){
  var room = L.room;
  var ids = room.seats.filter(function(s){ return s && !s.bot; }).map(function(s){ return s.id; }).concat(presentIds());
  room.seats.forEach(function(s){ if(s && s.claimBy) ids.push(s.claimBy); });
  wantProfiles(ids.filter(function(v,i,a){ return a.indexOf(v)===i; }));
  var mine = FE.findSeatOf(room, MY_ID);
  if(mine>=0 && room.seats[mine].away && !L.backSent){
    L.backSent = true;
    act(function(cur){ var i=FE.findSeatOf(cur, MY_ID); if(i<0 || !cur.seats[i].away) return null; cur.seats[i].away=false; cur.seats[i].timeouts=0; FE.logMsg(cur, '⁣'+MY_ID+'⁣ is back.'); return cur; }, ['back'])
      .then(function(){ L.backSent=false; }, function(){ L.backSent=false; });
  }
  if(!L.autoSeatTried && CAN_WRITE){
    L.autoSeatTried = true;
    var claimed = room.seats.some(function(s){ return s && s.claimBy===MY_ID; });
    if(mine<0 && !claimed && !isComp(room)) autoSeat();
  }
}
function autoSeat(){
  act(function(cur, t){
    if(FE.findSeatOf(cur, MY_ID)>=0 || cur.seats.some(function(s){ return s && s.claimBy===MY_ID; })) return null;
    var e = FE.firstEmpty(cur);
    if(e>=0){ sitAt(cur, e, t); return cur; }
    var bots = cur.seats.map(function(s,i){ return s && s.bot && !s.claimBy ? i : -1; }).filter(function(i){ return i>=0; });
    var free = bots.filter(function(i){ return !FE.seatBusy(cur,i); });
    var pick = free.length ? free[0] : bots[0];
    if(pick===undefined) return null;
    claim(cur, pick);
    return cur;
  }).then(function(r){ if(r && r.ok){ var room=r.state; var i=FE.findSeatOf(room, MY_ID); toast(i>=0 ? 'You’re seated. Welcome to the table!' : 'You’ll take over a bot’s seat after this hand.'); } });
}
function sitAt(cur, i, t){
  var s = FE.newSeat({id:MY_ID, stack:cur.settings.startingStack, now:t});
  cur.seats[i] = s;
  FE.logMsg(cur, '⁣'+MY_ID+'⁣ sat down.');
}
function claim(cur, i){
  var s = cur.seats[i]; if(!s || !s.bot) return;
  if(FE.seatBusy(cur, i)){ s.claimBy = MY_ID; FE.logMsg(cur, '⁣'+MY_ID+'⁣ will take over '+s.botName+'’s seat after this hand.'); }
  else { var was = s.botName; FE.toHuman(s, MY_ID, null); FE.logMsg(cur, '⁣'+MY_ID+'⁣ took over '+was+'’s seat.'); }
}

var SKILL_TXT = {beginner:'Beginner', regular:'Regular', expert:'Expert', mixed:'Mixed (a bit of everything)', pros:'Signature pros (Hold’em)'};
function skillOpts(v){ v = FE.normLevel(v||'mixed'); return ['beginner','regular','expert','mixed','pros'].map(function(k){ return '<option value="'+k+'"'+(v===k?' selected':'')+'>'+SKILL_TXT[k]+(k==='beginner'?' (makes real mistakes)':k==='expert'?' (tough)':'')+'</option>'; }).join(''); }
function skillBadge(room, s, i){
  if(!s.bot) return '';
  var PR = FE.proOf(s);
  if(PR) return '<button class="sk sk-pro'+(PR.group==='character'?' sk-char':'')+'" data-a="proinfo" data-i="'+i+'" title="'+esc(PR.how)+'">'+(PR.group==='character' ? ({mason:'BLUFFER', arthur:'ROOKIE', shaun:'FIGHTER'}[PR.key]||'CHARACTER') : 'PRO')+'</button>';
  var k = FE.skillOf(room, s), host = canHost(room, MY_ID) && mySeat(room)>=0 && !isComp(room);
  var lbl = k==='beginner'?'Beginner':k==='expert'?'Expert':'Regular';
  return '<button class="sk sk-'+k+'"'+(host?' data-a="skill" data-i="'+i+'" title="Tap to change this bot’s skill"':' tabindex="-1" disabled')+'>'+lbl+'</button>';
}
function setSkill(i){
  act(function(cur){
    if(!canHost(cur, MY_ID)) return {error:'Only the host can change bot skill.'};
    var s = cur.seats[i]; if(!s || !s.bot) return null;
    if(!s.skill) s.skill = FE.skillOf(cur, s);
    FE.cycleSkill(s);
    FE.logMsg(cur, s.botName+' now plays at '+s.skill+' level.');
    return cur;
  });
}
function setAllSkill(level){
  act(function(cur){
    if(!canHost(cur, MY_ID)) return {error:'Only the host can change bot skill.'};
    cur.settings.botLevel = level;
    cur.seats.forEach(function(s){ if(s && s.bot) s.skill = FE.pickSkill(cur); });
    FE.logMsg(cur, 'All bots set to '+(level==='mixed'?'mixed skill':level)+'.');
    return cur;
  }).then(function(r){ if(r && r.ok) toast('Bots updated.'); });
}

/* ---------- public lobby (open-invite tables, web only) ---------- */
var PUB = {list:null, t:null, filter:'all'};
function lobbyHTML(){
  var h = '<div class="pl-head"><h3>Open tables</h3><div class="seg mini">'+['all','poker','blackjack'].map(function(f){ return '<button data-pf="'+f+'" class="'+(PUB.filter===f?'on':'')+'">'+(f==='all'?'All':f==='poker'?'Hold’em':'Blackjack')+'</button>'; }).join('')+'</div></div>';
  if(PUB.list===null) return h + '<div class="pl-empty">Looking for tables…</div>';
  var L2 = PUB.list.filter(function(t){ return (PUB.filter==='all' || t.game===PUB.filter) && !(t.comp && czWanted()); });
  if(!PUB.list.length) return '<div class="pl-none">No public tables right now. Host one with Open invite on.</div>';
  if(!L2.length) return h + '<div class="pl-empty">No '+(PUB.filter==='poker'?'Hold’em':'Blackjack')+' tables right now.</div>';
  L2 = L2.slice(0, 6);
  h += '<div class="pl-list">';
  L2.forEach(function(t){
    h += '<div class="pl-row"><div class="pl-ic">'+(t.game==='poker'?'♠':t.game==='inbetween'?'⇿':'♣')+'</div><div class="pl-info"><b>'+(t.comp?'<span class="cbadge">🏆 Competitive</span> ':'')+esc(t.host||'Someone')+'’s table</b><span>'+(t.game==='poker'?'Hold’em '+fmt(t.sb)+'/'+fmt(t.bb):'Blackjack '+fmt(t.minBet)+(t.maxBet>=1e9?'+ · no max':'–'+fmt(t.maxBet)))+' · '+t.humans+' player'+(t.humans===1?'':'s')+(t.bots?' + '+t.bots+' bot'+(t.bots>1?'s':''):'')+(t.comp?' · buy-in '+fmt(t.minBuy)+'–'+fmt(t.maxBuy):(t.rebuys===false?' · no re-buys':''))+' · '+(t.phase==='lobby'?'waiting':'playing')+'</span></div><button class="btn gold" data-join="'+esc(t.code)+'">'+(t.open>0||(!t.comp&&t.bots>0)?'Join':'Watch')+'</button></div>';
  });
  return h + '</div>';
}
function pollLobby(){
  clearTimeout(PUB.t);
  if(!window.FELT_WEB || L.screen!=='landing') return;
  fetch('/api/tables').then(function(r){ return r.json(); }).then(function(d){ PUB.list = d.tables||[]; var el=$('pubLobby'); if(el) el.innerHTML = lobbyHTML(); }).catch(function(){});
  PUB.t = setTimeout(pollLobby, 5000);
}
document.addEventListener('click', function(e){
  var j = e.target.closest && e.target.closest('[data-join]'); if(j){ joinRoom(j.getAttribute('data-join')); return; }
  var f = e.target.closest && e.target.closest('[data-pf]'); if(f){ PUB.filter = f.getAttribute('data-pf'); var el=$('pubLobby'); if(el) el.innerHTML = lobbyHTML(); }
});

/* ---------- landing actions ---------- */
function needName(fn){ if(!window.FELT_ASKNAME || !USER || !USER.name || USER.name()) return false; window.FELT_ASKNAME().then(fn); return true; }
function createRoom(tries){
  tries = tries||0;
  if(tries>=6){ L.joining=false; L.err='Couldn’t find a free table code. Try again.'; render(); return; }
  if(needName(createRoom)) return;
  if(!DB){ toast('Multiplayer isn’t available in this view.'); return; }
  var g = L.createGame, t = now();
  var stack = FE.clamp(parseInt(FORM.stack,10)||1000, 50, 1000000);
  var settings;
  if(g==='poker'){
    var sb = FE.clamp(parseInt(FORM.sb,10)||5, 1, 100000), bb = FE.clamp(parseInt(FORM.bb,10)||10, sb, 200000);
    settings = {startingStack:stack, smallBlind:sb, bigBlind:bb, turnSeconds:30, autoDeal:true, botLevel:FORM.skill||'mixed', botRebuy:FORM.rebuys!==false, rebuys:FORM.rebuys!==false, listed:!!FORM.listed, sevenDeuce:!!FORM.sevenDeuce, bombEvery:FORM.bomb?10:0, anteOnly:!!FORM.anteOnly, capBB:FORM.capBB?30:0, aof:!!FORM.aof, welcome:String(FORM.welcome||'').trim().slice(0,120)};
  } else if(g==='inbetween'){
    var an = FE.clamp(parseInt(FORM.ante,10)||10, 1, 100000);
    settings = {startingStack:stack, ante:an, turnSeconds:30, autoDeal:true, botLevel:FORM.skill||'mixed', botRebuy:FORM.rebuys!==false, rebuys:FORM.rebuys!==false, listed:!!FORM.listed, mercy:!!FORM.mercy, doubleUp:!!FORM.doubleUp, anteUp:!!FORM.anteUp, survival:!!FORM.survival, welcome:String(FORM.welcome||'').trim().slice(0,120)};
    if(FORM.survival){ settings.startingStack = 500; settings.rebuys = false; settings.botRebuy = false; settings.anteUp = true; }   // idea #80: everyone starts on 500, no re-buys, last one standing takes the jackpot
  } else {
    var mn = FE.clamp(parseInt(FORM.minBet,10)||10, 1, 100000), mx = FE.clamp(parseInt(FORM.maxBet,10)||500, mn, 1000000);
    settings = {startingStack:stack, minBet:mn, maxBet:mx, decks:6, turnSeconds:30, autoDeal:true, botLevel:FORM.skill||'mixed', botRebuy:FORM.rebuys!==false, rebuys:FORM.rebuys!==false, listed:!!FORM.listed, h17:!!FORM.h17, charlie:!!FORM.charlie, rsa:!!FORM.rsa, prog:!!FORM.prog, multiBox:!!FORM.multiBox, bustBonus:!!FORM.bustBonus, welcome:String(FORM.welcome||'').trim().slice(0,120)};
  }
  var code = genCode();
  // on the web the server deals, runs bots and timers, so a table keeps going when the host's phone locks
  if(window.FELT_WEB && !/[?&]clientdrive\b/.test(location.search)) settings.srvDrive = true;
  var room = FE.freshRoom(g, code, MY_ID, null, settings, t);
  var nb = FE.clamp(parseInt(FORM.bots,10)||0, 0, room.seats.length-1);
  for(var i=0;i<nb;i++){ var e = FE.spreadEmpty(room); room.seats[e] = FE.makeBot(room, t); }
  room.log.push('⁣'+MY_ID+'⁣ opened the table'+(nb?' with '+nb+' bot'+(nb>1?'s':''):'')+'.');
  L.joining = true; render();
  roomRef(code).get().then(function(snap){
    if(snap.exists){ L.joining=false; createRoom(tries+1); return; }
    return roomRef(code).set(room).then(function(){ L.joining=false; L.autoSeatTried=true; enterRoom(code); });
  }).catch(function(e){ console.error(e); L.joining=false; L.err = (e && e.code==='invalid_argument') ? 'You don’t have permission to start tables here. Ask the owner to share this page with you as a Contributor or Editor.' : 'Couldn’t create the table. Try again.'; render(); });
}
function joinRoom(raw){
  if(needName(function(){ joinRoom(raw); })) return;
  var code = String(raw||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length<3){ L.err='Enter the 4-letter room code.'; render(); return; }
  L.err=''; L.joining=true; render();
  roomRef(code).get().then(function(snap){
    L.joining=false;
    if(!snap.exists){ L.err='No table with code '+code+'. Check the code and try again.'; render(); return; }
    enterRoom(code);
  }).catch(function(){ L.joining=false; L.err='Connection problem. Try again.'; render(); });
}

/* ---------- in-room actions ---------- */
function mySeat(room){ return room ? FE.findSeatOf(room, MY_ID) : -1; }
function doStart(){
  act(function(cur, t){
    if(cur.game==='poker') return FE.pokerStart(cur, t);
    if(cur.game==='inbetween') return cur.phase==='lobby' ? FE.ibStart(cur, t) : null;
    if(cur.phase==='lobby' || cur.phase==='settled') return FE.bjStartBetting(cur, t);
    return null;
  }, ['start']);
}
function pokerDo(type, amount){
  var room = L.room, i = mySeat(room); if(i<0) return;
  var tid = room.turnId;
  act(function(cur, t){ if(cur.turnId!==tid) return null; return FE.pokerAct(cur, i, type, amount, t); }, ['poker', {tid:tid, type:type, amount:amount}]);
}
function bjDo(type){
  var room = L.room, i = mySeat(room); if(i<0) return;
  var tid = room.turnId;
  act(function(cur, t){ if(cur.turnId!==tid) return null; return FE.bjAct(cur, i, type, t); }, ['bj', {tid:tid, type:type}]);
}
// idea #196: the host can make trusted friends co-hosts, who can change settings and manage bots like the host
function canHost(room, id){ return !!room && (room.hostId===id || (!isComp(room) && (room.cohosts||[]).indexOf(id)>=0)); }
function bjIns(yes){ var room = L.room, i = mySeat(room), tid = room.turnId; if(i<0 || !FE.bjCanInsure(room, i)) return;
  act(function(cur, t){ return cur.turnId!==tid ? null : FE.bjInsure(cur, i, yes, t); }, ['bjins', {tid:tid, yes:!!yes}]); }
var BD = {round:-1, amt:0, pp:0, p3:0, t:null};
// your side bets this round: Perfect Pairs (pp) and 21+3 (p3)
function mySides(room){ var s = room.seats[mySeat(room)]; return BD.round===room.round && BD.t ? {pp:BD.pp, p3:BD.p3} : {pp:s && s.pp || 0, p3:s && s.p3 || 0}; }
function bdPut(room, amt, pp, p3){ BD.round = room.round; BD.amt = amt; BD.pp = amt ? pp : 0; BD.p3 = amt ? p3 : 0; clearTimeout(BD.t); BD.t = setTimeout(function(){ BD.t = null; bjSetBet(BD.amt, false, BD); }, 350); }
function bjRoom(room, s){ var x = mySides(room); return Math.min(room.settings.maxBet, Math.floor((s.stack - x.pp - x.p3 - (s.bjSide||0))/FE.boxesOf(room, s))); }
function bjSideAdd(k, v){   // v 0 takes the side bet back
  var room = L.room, s = room.seats[mySeat(room)]; if(!s || room.phase!=='betting' || s.ready) return false;
  var x = mySides(room), base = myBet(room); if(!base){ toast('Put chips on your main bet first.'); return false; }
  var nx = v ? x[k]+v : 0; if(nx<0) return false;
  if(v>0 && base*FE.boxesOf(room, s) + (s.bjSide||0) + x.pp + x.p3 + v > s.stack){ toast('Not enough chips at the table.'); return false; }
  x[k] = nx; bdPut(room, base, x.pp, x.p3); return true;
}
function myBet(room){ var s = room.seats[mySeat(room)]; return (BD.round===room.round && BD.t) ? BD.amt : (s ? s.bjBet||0 : 0); }
function bjChip(v){
  var room = L.room, s = room.seats[mySeat(room)]; if(!s || room.phase!=='betting') return;   // audit #22
  var mx = bjRoom(room, s), base = myBet(room), xs = mySides(room);
  if(mx < room.settings.minBet){ toast('Not enough chips at the table for the '+fmt(room.settings.minBet)+' minimum.'); return; }
  var amt = Math.min(mx, base + v);
  bdPut(room, amt, xs.pp, xs.p3);
  renderDock(room); renderStage();
}
// blackjack with 3D chips (seated in the casino): your stack sits in front of you, drag chips into your circle
var BJ3 = {on:false, code:null, from3d:false};
function bj3dBet(key, v){
  var room = L.room, i = mySeat(room), s = room && room.seats[i]; if(!s || room.phase!=='betting' || s.ready) return false;
  if(key==='ins') return false;
  if(key!=='bet'){ if(!bjSideAdd(key, v)) return false; BJ3.from3d = true; renderDock(room); renderStage(); BJ3.from3d = false; return true; }
  var mx = bjRoom(room, s), nx = myBet(room) + v, xs = mySides(room);
  if(nx < 0) return false;
  if(v>0 && nx > mx){ toast(mx < room.settings.minBet ? 'Not enough chips at the table.' : 'Table max is '+fmt(mx)+'.'); return false; }
  bdPut(room, nx, xs.pp, xs.p3);
  BJ3.from3d = true; renderDock(room); renderStage(); BJ3.from3d = false; return true;
}
function bj3dSync(room){
  var C = window.FELT_CASINO; if(!C || !C.bjChips || !C.chips) return;
  var me = room ? mySeat(room) : -1, want = room && room.game==='blackjack' && me>=0 && !!C.inBoard;
  if(!want){ if(BJ3.on && C.chips.on && C.chips.game==='blackjack') C.chips.close(); BJ3.on = false; return; }
  if(!C.chips.on || C.chips.game!=='blackjack' || BJ3.code!==room.code){ BJ3.on = C.bjChips({onBet: bj3dBet, onAct: bj3dAct, sound: sound}); BJ3.code = room.code; BJ3.side = BJ3.done = room.phase==='settled' ? room.round : null; if(room.phase!=='betting') BJ3.side = room.round; }
  if(!BJ3.on) return;
  C.chips.acts(bj3dActs(room, me));
  if(C.chips.busy) return;
  var s = room.seats[me], P = room.phase, B = {}, x = P==='betting' ? mySides(room) : {pp:0, p3:0}, held = 0, sd = s.side || {}, again = function(){ if(L.room && L.room.code===room.code) bj3dSync(L.room); };
  if(P==='betting') B.bet = myBet(room)*FE.boxesOf(room, s);
  else if(P!=='settled' || BJ3.done!==room.round) B.bet = (s.hands||[]).reduce(function(a,hh){ return a+hh.bet; },0);
  if(P==='betting'){ B.pp = x.pp; B.p3 = x.p3; }
  else if(BJ3.side!==room.round){ ['pp','p3'].forEach(function(k){ if(sd[k]){ B[k] = sd[k].bet; held += sd[k].pay; } }); }
  if(P==='insure' && s.ins) B.ins = s.ins.bet;
  if(P==='settled' && BJ3.done!==room.round) held += (s.hands||[]).reduce(function(a,hh){ return a+hh.payout; },0);
  C.chips.stacks(Math.max(0, s.stack - held - (P==='betting' ? B.bet+x.pp+x.p3 : 0)));
  for(var k in B) if(!B[k]) delete B[k];
  if(!BJ3.from3d) C.chips.bets(B);
  // the dealer pays the side bets once the first cards are down, and the main bet when the round is over
  if(P!=='betting' && P!=='lobby' && BJ3.side!==room.round){
    if(!B.pp && !B.p3) BJ3.side = room.round;
    else { var wait = 1900 - since('bjsd-'+room.code+'-'+room.round); if(wait>0){ clearTimeout(BJ3.t); BJ3.t = setTimeout(again, wait+30); return; }
      BJ3.side = room.round; var pay = {}; if(B.pp) pay.pp = sd.pp.pay; if(B.p3) pay.p3 = sd.p3.pay; C.chips.resolve(pay, 0, true).then(again); return; } }
  if(C.bjBets) C.bjBets(room.seats.map(function(z, k){ if(!z || k===me) return null; var n = P==='betting' ? z.bjBet*FE.boxesOf(room, z) : P==='settled' ? 0 : (z.hands||[]).reduce(function(t,hh){ return t+hh.bet; },0), q = bjSpot(room, k, 1); return n ? {x:+(Math.cos(q.a)*1.887).toFixed(3), z:+(Math.sin(q.a)*1.887).toFixed(3), n:n} : null; }).filter(Boolean));
  if(P==='settled' && BJ3.done!==room.round){ BJ3.done = room.round; if(B.bet) C.chips.resolve({bet:(s.hands||[]).reduce(function(a,hh){ return a+hh.payout; },0)}).then(again); }
}
// your choices as engraved plates on the cloth beside your cards
function bj3dActs(room, me){
  var s = room.seats[me], Lg = FE.bjLegal(room, me); if(!s || s.away) return [];
  if(Lg){ var a = []; if(Lg.hit) a.push({key:'hit', label:'Hit', gold:true, k:0}); a.push({key:'stand', label:'Stand', k:1}); if(Lg.double) a.push({key:'double', label:'Double', k:2}); if(Lg.split) a.push({key:'split', label:'Split', k:3}); if(Lg.surr) a.push({key:'surrender', label:'Give up half', k:Lg.split ? 4 : 3}); return a.map(bjPlate); }
  if(FE.bjCanInsure(room, me)) return [{key:'insyes', label:'Insure', sub:fmt(Math.floor(FE.insBase(s)/2)), gold:true, k:0}, {key:'insno', label:'No thanks', k:1}].map(bjPlate);
  if(room.phase==='betting' && !s.ready){ var b = myBet(room); if(b>=room.settings.minBet) return [bjPlate({key:'bjready', label:'Deal me in', gold:true, k:0})]; if(s.lastBet && s.lastBet<=bjRoom(room, s)) return [bjPlate({key:'bjrebet', label:'Bet again', sub:fmt(s.lastBet), gold:true, k:0})]; }
  return [];
}
function bjPlate(a){ var k = a.k; delete a.k; a.side = k%2 ? -1 : 1; a.row = k>>1; return a; }
function bj3dAct(key){ if(key==='insyes' || key==='insno') bjIns(key==='insyes'); else if(key==='bjready') bjSetBet(myBet(L.room), true); else if(key==='bjrebet') bjRebet(); else bjDo(key); sound('chip'); }
function bjRebet(){ var room = L.room, s = room.seats[mySeat(room)]; if(!s || !s.lastBet || s.lastBet>Math.min(room.settings.maxBet, s.stack)) return;
  var a = s.lastPp||0, b = s.lastP3||0; if(s.lastBet*FE.boxesOf(room, s)+a+b>s.stack) a = b = 0; bjSetBet(s.lastBet, true, {pp:a, p3:b}); }
// where a player's cards lie on the cloth: a = the seat's direction, R0 = how far out, sc = card size, off(k) = sideways shift of hand k
function bjSpot(room, i, nh){ var me = mySeat(room), N = BJ_SEATS_N, v = me>=0 ? (i-me+2+N*2)%N : i, a = (N-v-0.5)/N*Math.PI, mine = i===me, sc = (mine ? 1.45 : 1.05)*(nh>2 ? 0.62 : nh>1 ? 0.78 : 1);
  return {a:a, sc:sc, R0:mine ? 1.17 : 1.3, ux:Math.sin(a), uz:-Math.cos(a), off:function(hi){ return (hi-(nh-1)/2)*0.55*sc; }}; }
/* Blackjack cards on the real felt: the dealer's row across the middle, every player's hands in front of their chair. */
function bj3dCards(room){
  var C = window.FELT_CASINO; if(!C || !C.bjCards) return;
  var on = room && room.game==='blackjack' && C.inBoard, list = [], drawn = false;
  if(on && room.phase!=='betting' && room.phase!=='lobby'){
    var me = mySeat(room), rd = room.round, N = BJ_SEATS_N, pl = room.seats.map(function(s,i){ return s && s.hands && s.hands.length ? i : -1; }).filter(function(i){ return i>=0; }), np = pl.length;
    var dc = (room.dealer && room.dealer.cards) || [], dn = dc.length, ds = 1.35, gap = Math.min(0.36, 1.5/Math.max(1, dn));
    dc.forEach(function(c, k){ var up = !(k===1 && room.dealer.hole); list.push({id:'d'+rd+'-'+k, c:up ? c : null, x:(k-(dn-1)/2)*gap, z:0.42, y:k*0.004, up:up, s:ds, deal:true, d:k<2 ? (k*(np+1)+np)*170 : 0}); });
    pl.forEach(function(i, pi){
      var hs = room.seats[i].hands, seen = {}, q = bjSpot(room, i, hs.length), a = q.a, sc = q.sc, R0 = q.R0, ux = q.ux, uz = q.uz, step = 0.135*sc;
      hs.forEach(function(h, hi){ var off = q.off(hi), n = h.cards.length;
        h.cards.forEach(function(c, k){ if(!c || !c.r) return; var id = c.r+c.s; seen[id] = (seen[id]||0)+1; var t = off + (k-(n-1)/2)*step, r = R0 - (k-(n-1)/2)*0.03*sc;
          list.push({id:'p'+rd+'-'+i+'-'+id+'#'+seen[id], c:c, x:Math.cos(a)*r + ux*t, z:Math.sin(a)*r + uz*t, y:k*0.004, ry:Math.PI/2 - a, up:true, s:sc, deal:true, d:(hi===0 && !h.split && k<2) ? (k*(np+1)+pi)*170 : 0}); }); });
    });
  }
  try{ drawn = C.bjCards(on ? list : null) === true; }catch(e){ drawn = false; }
  document.documentElement.classList.toggle('bjcards3d', !!(drawn && list.length));
}
// a quick-bet button puts that many chips on the felt in front of you (the 3D table follows the buttons)
function chips3dShow(amt, S){
  var C = window.FELT_CASINO, room = L.room; if(!S || !S.on || !C || !C.chips || !C.chips.on || !room) return;
  var s = room.seats[mySeat(room)]; if(!s) return;
  S.amt = Math.max(0, amt|0); S.tid = room.turnId; C.chips.bets(S.amt ? {bet:S.amt} : {}); C.chips.stacks(Math.max(0, s.stack - S.amt));
}
function chips3dClass(){ document.documentElement.classList.toggle('bjslim', (bjSlim() && L.room.game==='blackjack') || (ibSlim() && L.room && L.room.game==='inbetween') || pkSlim(L.room)); document.documentElement.classList.toggle('chips3d', !!(P3.on || I3.on)); }
/* Hold'em cards on the real felt (3D): board in the middle, two cards in front of every player in the hand.
   Your own cards face up unless you hide them; others stay face down until they're shown. */
function pk3dCards(room){
  var C = window.FELT_CASINO; if(!C || !C.pkCards) return;
  if(!room || room.game!=='poker' || !C.inBoard || room.phase==='lobby'){ C.pkCards(null); document.documentElement.classList.remove('cards3d'); return; }
  var slim = pkSlim(room), me = mySeat(room), N = room.seats.length, hn = room.handNumber, R = room.result, list = [], fresh = room.phase==='hand';
  for(var c=0;c<5;c++){ var bc = room.community && room.community[c]; if(bc && (room.phase==='hand' || R)) list.push({id:'b'+hn+'-'+c, c:bc, x:-1.0+c*0.5, z:slim ? -0.22 : -0.06, up:true, s:1.45, deal:fresh, d:(c<3?c*130:0)}); }
  var order = 0;
  for(var v=0; v<N; v++){
    var i = me>=0 ? (me+v)%N : v, s = room.seats[i]; if(!s) continue;
    if(!(s.cards && s.inHand && !s.folded && (room.phase==='hand' || room.phase==='between'))) continue;
    if(i===me){   // your own cards lie big in front of you; with the buttons showing they're in the hand box instead
      if(slim) s.cards.forEach(function(cc, k){ var m4 = s.cards.length>2; list.push({id:'h'+hn+'-'+i+'-'+k, c:cc && cc.r ? cc : null, x:(k-(s.cards.length-1)/2)*(m4 ? 0.3 : 0.45), z:0.74, y:k*0.003, up:!PREF.hidecards, s:m4 ? 1.5 : 1.7, deal:fresh, d:order*110+k*160}); });
      order++; continue; }
    var a = Math.PI/2 + v*2*Math.PI/N, isMe = i===me, rx = isMe ? 0 : 2.0, rz = isMe ? 0.74 : 0.9;
    var cx = Math.cos(a)*rx, cz = Math.sin(a)*rz, tx = -Math.sin(a), tz = Math.cos(a), sp = isMe ? 0.17 : 0.12;
    var up = isMe ? !PREF.hidecards : !!s.shown || !!(R && room.phase==='between' && (R.revealed||[]).some(function(x){ return x.seat===i; }));
    var nc = s.cards.length; for(var k=0;k<nc;k++){ var o = nc>2 ? (k-(nc-1)/2)*0.95 : k ? 1 : -1, cc = s.cards[k] && s.cards[k].r ? s.cards[k] : null;
      list.push({id:'h'+hn+'-'+i+'-'+k, c:(isMe||up)?cc:null, x:cx+tx*sp*o, z:cz+tz*sp*o, ry:Math.PI/2 - a + o*0.06, up:up && !!cc, s:isMe?1.25:1, deal:fresh, d:(order*nc+k)*110/(nc/2)}); }
    order++;
  }
  // only hide the flat cards once the 3D ones are really on the table (5.42: if the 3D table isn't there, e.g. a table the
  // seated view can't find, players must still see their cards)
  var drawn = false; try{ drawn = C.pkCards(list) === true; }catch(e){ drawn = false; }
  document.documentElement.classList.toggle('cards3d', drawn && list.length > 0);
  if(!drawn && slim){ P3.bad = true; renderDock(room); }
  if(C.pkCloth){ var D = slim && drawn ? pkClothOf(room, me) : null;
    // the winning five get a gold frame
    if(D && R && !R.uncontested && room.phase==='between') D.hl = list.filter(function(q){ return q.up && q.c && bestHas(R, q.c); }).map(function(q){ return [+q.x.toFixed(2), +q.z.toFixed(2), +(q.ry||0).toFixed(2), q.s]; });
    C.pkCloth(D); }
}
// what lies on the cloth besides the cards: bets, the pot and the dealer button
function pkClothOf(room, me){
  var N = room.seats.length, live = room.phase==='hand', out = 0, bets = [], btn = null;
  for(var v=0; v<N; v++){ var i = (me+v)%N, s = room.seats[i], a = Math.PI/2 + v*2*Math.PI/N, ca = Math.cos(a), sa = Math.sin(a), far = v && Math.abs(ca)<0.3;
    if(i===room.dealerSeat) btn = v ? {x:+(ca*1.72 + (far ? -0.5 : 0)).toFixed(2), z:+(sa*0.74 + (far ? 0 : 0.2)).toFixed(2)} : {x:0.56, z:0.2};
    if(!live || !s || !(s.bet>0)) continue; out += s.bet;
    var near = v && sa>0.2, flat = v && Math.abs(sa)<=0.2;   // the neighbours' bets stay clear of your Fold and Call plates
    bets.push({x:+(!v ? -0.56 : near ? (ca<0 ? -1.43 : 1.43) : ca*1.5 + (far ? 0.78 : 0)).toFixed(2), z:+(!v ? 0.2 : near ? 0.24 : flat ? -0.14 : sa*0.62).toFixed(2), n:s.bet, all:!!s.allIn}); }
  return {bets:bets, pot:live ? room.pot : 0, pile:live ? Math.max(0, room.pot-out) : 0, word:room.bomb ? 'BOMB POT' : room.runout ? 'ALL IN · POT' : String(room.bettingRound||'').toUpperCase()+' · POT', btn:btn};
}
// true when Hold'em is played on the cloth; "Show buttons" brings the hand box and the button bar back
function pkSlim(room){ if(!room || room.game!=='poker' || !P3.on || P3.bad || room.phase==='lobby' || typeof cpSlim!=='function' || !cpSlim()) return false; var s = room.seats[mySeat(room)]; return !!s && !s.away && !(room.sng && s.out && !(room.phase==='hand' && s.inHand && !s.folded)); }
function pk3dActs(room, me){
  var s = room.seats[me], a = [], Lg; if(!pkSlim(room)) return a;
  if(room.phase==='between' && room.result){ if(!(room.sng && room.sng.done)) a.push({key:'start', label:'Next hand', gold:true, k:0}); if(s.cards && !s.shown && s.inHand) a.push({key:'show', label:'Show cards', k:1}); return a.map(bjPlate); }
  if(room.phase!=='hand' || room.runout) return a;
  if(room.turnSeat===me && (Lg = FE.legal(room, me))){
    if(!L.raise || L.raise<Lg.minTo || L.raise>Lg.maxTo || L.raiseTurn!==room.turnId){ L.raise = Lg.minTo; L.raiseTurn = room.turnId; }
    var big = P3.amt>0 && P3.tid===room.turnId;
    if(Lg.canCheck) a.push({key:'check', label:'Check', gold:!big, k:0}); else if(!Lg.aof || Lg.canCall) a.push({key:'call', label:Lg.toCall>=s.stack ? 'All in' : 'Call', sub:fmt(Math.min(Lg.toCall, s.stack)), gold:!big, k:0});
    a.push({key:'fold', label:'Fold', k:1});
    if(Lg.canRaise){ if(Lg.aof) a.push({key:'aofshove', label:'All in', sub:fmt(Lg.maxTo), k:2});
      else { var t = raiseLabel(room, Lg).match(/^(.*?)\s*([\d.,]+\S*)$/); a.push({key:'raise', label:t ? t[1] : raiseLabel(room, Lg), sub:t ? t[2] : '', gold:big, k:2}); if(Lg.maxTo>=s.bet+s.stack && L.raise<Lg.maxTo) a.push({key:'pushall', label:'Push it all', k:3}); } }
  } else if(s.inHand && !s.folded && !s.allIn){ var Lp = room.currentBet - s.bet, on = function(v){ return L.pre===v; };
    a.push({key:'pre:call', label:Lp>0 ? 'Call '+fmt(Math.min(Lp, s.stack)) : 'Call any', sub:on('call') ? 'ready' : 'when it’s my turn', gold:on('call'), k:0}, {key:'pre:cf', label:Lp>0 ? 'Fold' : 'Check / Fold', sub:on('cf') ? 'ready' : 'when it’s my turn', gold:on('cf'), k:1});
    if(Lp<=0) a.push({key:'pre:check', label:'Check', sub:on('check') ? 'ready' : 'when it’s my turn', gold:on('check'), k:2}); }
  return a.map(bjPlate);
}
function pk3dAct(key){
  var room = L.room, me = mySeat(room), C = window.FELT_CASINO; sound('chip');
  if(key.slice(0,4)==='pre:'){ var v = key.slice(4); L.pre = L.pre===v ? null : v; C.chips.acts(pk3dActs(room, me)); return; }
  if(key==='pushall'){ var s = room.seats[me], n = s.stack; if(!FE.legal(room, me)) return; if(pk3dBet('bet', n - P3.amt)) C.chips.bets({bet:n}); return; }
  if(key==='raise'){ var Lg = FE.legal(room, me); if(Lg) pokerDo(L.raise>=Lg.maxTo ? 'allin' : Lg.isBet ? 'bet' : 'raise', L.raise); return; }
  if(key==='aofshove') return pokerDo('allin');
  if(key==='start' || key==='show'){ var b = document.createElement('button'); b.setAttribute('data-a', key); b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); return; }
  pokerDo(key);
}
function pkWinFx(room, R, me){
  var won = pkWon(R).some(function(w){ return w.seat===me; }), ck = 'cele-'+room.code+'-'+room.handNumber; if(me<0 || SEEN[ck]!==undefined) return; since(ck); if(!won) return;
  var n = pkWon(R).reduce(function(a,w){ return a+(w.seat===me ? w.amount||0 : 0); }, 0); sound(n>=1000 ? 'bigwin' : 'win', 700); winPop('+'+fmt(n), 700); if(!R.uncontested || R.potTotal>=room.settings.bigBlind*20) setTimeout(confetti, 600);
}
function pkBar(room, me){
  var s = room.seats[me], R = room.result, t, sub = [], btn = '', clock = '';
  if(s.cards && s.inHand && !s.folded && room.phase!=='lobby'){
    if(PREF.hidecards) sub.push('Cards hidden');
    else { sub.push('<b>'+esc((room.community||[]).length ? FE.handName(FE.handVal(s.cards, room.community)) : preflopName(s.cards))+'</b>');
      if(PREF.odds && room.phase==='hand'){ var eq = myEquity(room, me), oh = myOuts(room, me); if(eq!=null) sub.push(Math.round(eq*100)+'% to win'); if(oh) sub.push(oh.outs+' outs to '+oh.kind); } }
    btn = '<button class="sbet" data-a="peek">'+(PREF.hidecards ? 'Show cards' : 'Hide cards')+'</button>'; }
  if(room.phase==='between' && R){ t = esc(pkWinText(room, R)); if(room.settings.autoDeal!==false && humansAround(room) && !(room.sng && room.sng.done)) clock = '<span class="bjck">next in <span data-key="res-'+esc(room.code)+'-'+room.handNumber+'" data-until="6500">6</span>s</span>'; if(R.why) sub = [esc(R.why)]; pkWinFx(room, R, me); }
  else if(room.runout) t = 'All in! Running out the board…';
  else if(room.turnSeat===me){ var Lg = FE.legal(room, me); anim('myturn-'+room.code+'-'+room.turnId, 'x', 0, 10, 'turn'); t = 'Your turn'+(Lg && Lg.toCall>0 ? ' · <b>'+fmt(Math.min(Lg.toCall, s.stack))+'</b> to call' : ''); if(Lg && Lg.canRaise && !Lg.aof) sub.push('push chips to raise');
    if((s.tbank==null?40:s.tbank) >= 10 && !(room.turnExtra && room.turnExtra.id===room.turnId)) btn += '<button class="sbet" data-a="tbank" id="tbkBtn" hidden>+'+Math.min(20, s.tbank==null?40:s.tbank)+'s</button>'; }
  else if(!s.inHand) t = 'You’re in from the next hand';
  else { var who = room.seats[room.turnSeat]; t = (s.folded ? 'You folded · ' : '')+(who ? 'Waiting on '+esc(seatLabel(who))+'…' : 'Dealing…'); }
  var tot = turnTotal(room), bar = room.phase==='hand' && room.turnSeat===me && !room.runout ? '<span class="pktb"><i style="animation-duration:'+tot+'ms;animation-delay:'+Math.round(-turnElapsed(room))+'ms"></i></span>' : '';
  return '<div class="bjbar"><span>'+t+clock+(sub.length ? '<i>'+sub.join(' · ')+'</i>' : '')+'</span>'+btn+'<button class="sbet" data-a="bjbtns">Show buttons</button>'+bar+'</div>';
}
/* Hold'em with 3D chips: drag chips over your betting line on your turn; that sets the Bet / Raise amount. */
var P3 = {on:false, code:null, tid:null, amt:0, base:0};
function pk3dRaiseUI(room, Lg){
  var sl=$('raiseSl'); if(sl) sl.value=L.raise;
  var v=$('raiseV'); if(v) v.textContent=fmt(L.raise);
  var b=$('raiseBtn'); if(b) b.innerHTML = raiseLabel(room, Lg)+'<span class="kbd">R</span>';
}
function pk3dBet(key, v){
  var room = L.room, i = mySeat(room), s = room && room.seats[i], Lg = room && FE.legal(room, i);
  if(!s || !Lg){ toast('Wait for your turn to bet.'); return false; }
  if(!Lg.canRaise){ toast(Lg.toCall ? 'You can call or fold this one.' : 'No more raises this round.'); return false; }
  var nx = P3.amt + v, mx = Lg.maxTo - s.bet;
  if(nx < 0) return false;
  if(v>0 && nx > mx){ toast(mx < s.stack ? 'That’s the most you can bet: the pot.' : 'That’s all your chips.'); return false; }
  P3.amt = nx; P3.tid = room.turnId;
  L.raise = FE.clamp(s.bet + nx, Lg.minTo, Lg.maxTo); L.raiseTurn = room.turnId;
  pk3dRaiseUI(room, Lg);
  var C = window.FELT_CASINO; if(C && C.chips){ C.chips.stacks(Math.max(0, s.stack - nx)); setTimeout(function(){ if(L.room===room) C.chips.acts(pk3dActs(room, i)); }, 0); }
  return true;
}
function pk3dSync(room){
  var C = window.FELT_CASINO; if(!C || !C.pkChips || !C.chips) return;
  var me = room ? mySeat(room) : -1, want = room && room.game==='poker' && me>=0 && !!C.inBoard;
  if(!want){ if(P3.on && C.chips.on && C.chips.game==='poker') C.chips.close(); P3.on = false; return; }
  if(!C.chips.on || C.chips.game!=='poker' || P3.code!==room.code){ P3.on = C.pkChips({onBet: pk3dBet, onAct: pk3dAct, sound: sound, cards: pvOf(room)==='omaha' ? 4 : 2}); P3.bad = false; P3.code = room.code; P3.tid = null; P3.amt = 0; }
  if(!P3.on) return;
  C.chips.acts(pk3dActs(room, me));
  var s = room.seats[me], mine = room.phase==='hand' && room.turnSeat===me;
  if(P3.amt && (!mine || room.turnId!==P3.tid)){
    // the action went through: chips you pushed out slide into the pot; otherwise they come back
    var pushed = (s.bet||0) > P3.base || room.phase!=='hand';
    P3.amt = 0; P3.tid = null;
    if(pushed) C.chips.resolve({}); else C.chips.bets({});
  }
  if(mine && P3.tid!==room.turnId && !P3.amt){ P3.base = s.bet||0; }
  if(!P3.amt && !C.chips.busy) C.chips.stacks(Math.max(0, s.stack));
}
/* In-Between with 3D chips: on your turn push chips toward the cards; that sets the bet. */
var I3 = {on:false, code:null, tid:null, amt:0};
function ib3dBet(key, v){
  var room = L.room, i = mySeat(room), Lg = room && FE.ibLegal(room, i);
  if(!Lg || !Lg.canBet){ toast('Wait for your turn to bet.'); return false; }
  var nx = I3.amt + v; if(nx < 0) return false;
  if(v>0 && nx > Lg.max){ toast('That’s all your chips.'); return false; }
  I3.amt = nx; I3.tid = room.turnId;
  ibSetAmt(Math.max(Lg.min, Math.min(Lg.max, nx)));
  var C = window.FELT_CASINO; if(C && C.chips) { C.chips.stacks(Math.max(0, room.seats[i].stack - nx)); setTimeout(function(){ if(L.room===room) C.chips.acts(ib3dActs(room, i)); }, 0); }
  return true;
}
function ib3dSync(room){
  var C = window.FELT_CASINO; if(!C || !C.ibChips || !C.chips) return;
  var me = room ? mySeat(room) : -1, want = room && room.game==='inbetween' && me>=0 && !!C.inBoard;
  if(!want){ if(I3.on && C.chips.on && C.chips.game==='inbetween') C.chips.close(); I3.on = false; return; }
  if(!C.chips.on || C.chips.game!=='inbetween' || I3.code!==room.code){ I3.on = C.ibChips({onBet: ib3dBet, onAct: ib3dAct, sound: sound}); I3.code = room.code; I3.tid = null; I3.amt = 0; }
  if(!I3.on) return;
  C.chips.acts(ib3dActs(room, me));
  var s = room.seats[me];
  if(I3.amt && room.turnId!==I3.tid || I3.amt && room.phase!=='turn'){
    var ib = room.ib || {}, out = ib.outcome;
    if(!out || room.phase==='turn' && room.turnId!==I3.tid && ib.seat!==me) out = 'pass';
    I3.amt = 0; I3.tid = null;
    if(out==='win') C.chips.resolve({bet: Math.max(0, IBB.amt + (ib.paid||0))}); else if(out==='pass') C.chips.bets({}); else C.chips.resolve({});
  }
  if(!I3.amt && !C.chips.busy) C.chips.stacks(Math.max(0, s.stack));
}
// your choices on the cloth, the same plates as blackjack
function ib3dActs(room, me){
  var Lg = FE.ibLegal(room, me), ib = room.ib;
  if(Lg){ var a = []; if(Lg.canBet && I3.amt && I3.tid===room.turnId) a.push({key:'ibbet', label:'Bet '+fmt(IBB.amt), sub:'win '+fmt(Math.floor(IBB.amt*Lg.pays)), gold:true, k:0}); a.push({key:'ibpass', label:'Pass', k:1}); return a.map(bjPlate); }
  if(room.phase==='reveal' && FE.ibDoubleOk(room, me)) return [{key:'ibred', label:'Red', sub:'double '+fmt(ib.paid), k:0}, {key:'ibblack', label:'Black', sub:'double '+fmt(ib.paid), k:1}, {key:'ibkeep', label:'Keep '+fmt(ib.paid), gold:true, k:2}].map(bjPlate);
  return [];
}
function ib3dAct(key){ sound('chip'); if(key==='ibbet') ibDo('bet'); else if(key==='ibpass') ibDo('pass'); else ibDbl(key==='ibred' ? 'red' : key==='ibblack' ? 'black' : 'keep'); }
function ib3dCards(room){
  var C = window.FELT_CASINO; if(!C || !C.ibCards) return;
  var ib = room && room.game==='inbetween' && C.inBoard && room.phase!=='lobby' ? room.ib : null, ok = false;
  try{ ok = C.ibCards(ib ? {id:'ib'+room.code+room.handNumber+'-', lo:ib.lo, hi:ib.hi, mid:ib.mid, gap:Math.max(0, Math.abs(ib.hi.r-ib.lo.r)-1), jackpot:room.pot, out:room.phase==='reveal' ? ib.outcome : ''} : null); }catch(e){ ok = false; }
  document.documentElement.classList.toggle('ibcards3d', !!ok);
}
function ibSlim(){ return I3.on && typeof cpSlim==='function' && cpSlim(); }
function ibBar(room, me){
  var Lg = FE.ibLegal(room, me), ib = room.ib, t;
  if(Lg){ var o = FE.ibOdds(room); anim('myturn-'+room.code+'-'+room.turnId, 'x', 0, 10, 'turn');
    t = 'Your turn: will the next card land between <b>'+FE.RANK_LABEL[ib.lo.r]+'</b> and <b>'+FE.RANK_LABEL[ib.hi.r]+'</b>?<i>'+(Lg.canBet ? 'Push chips to the cards · pays '+o.pays+' to 1 · '+Math.round(o.win*100)+'% chance' : 'Not enough chips to bet')+'</i>'; }
  else if(room.phase==='turn') t = room.seats[ib.seat] ? 'Waiting on '+esc(seatLabel(room.seats[ib.seat]))+'…' : 'Dealing…';
  else t = esc(ibOutcomeText(room)) + (FE.ibDoubleOk(room, me) ? '<i>Double or nothing? Pick a color, or keep it</i>' : '');
  return '<div class="bjbar"><span>'+t+'</span><button class="sbet" data-a="bjbtns">Show buttons</button></div>';
}
function bjSetBet(amount, ready, ex){
  var xs = ex ? {pp:ex.pp||0, p3:ex.p3||0} : amount ? mySides(L.room) : {pp:0, p3:0};
  clearTimeout(BD.t); BD.t = null;
  var i = mySeat(L.room); if(i<0) return;
  act(function(cur){
    if(cur.phase!=='betting') return {error:'Betting is closed for this round.'};
    var r = FE.bjBet(cur, i, amount); if(r.error) return r;
    r = FE.bjExtras(cur, i, xs.pp, xs.p3); if(r.error) return r;
    if(ready) return FE.bjReady(cur, i);
    cur.seats[i].ready = false;
    return cur;
  }, ['bjbet', {amount:amount, ready:!!ready, pp:xs.pp, p3:xs.p3}]);
}
var BOT_ICON = {showman:'🎩', grinder:'🧱', maniac:'🔥', professor:'🎓', trapper:'🪤', sheriff:'⭐', highroller:'💎', wizard:'🧙', bully:'🦍', mason:'🃏', arthur:'🐣', beginner:'🙂', regular:'😐', expert:'😎', random:'🎲'};
var BOT_LVL = {showman:4, grinder:3, maniac:3, professor:5, trapper:4, sheriff:3, highroller:3, wizard:5, bully:4, mason:3, arthur:1, beginner:1, regular:2, expert:4, random:0};
var BASIC = [
  {key:'beginner', name:'Beginner', tag:'Makes real mistakes', how:'Plays loose, sizes bets randomly and sometimes folds good hands. Good for learning.'},
  {key:'regular', name:'Regular', tag:'Solid, plays the odds', how:'Plays a sensible range, bets good hands and folds bad ones. A fair, friendly game.'},
  {key:'expert', name:'Expert', tag:'Tough, adapts to you', how:'Tracks how everyone plays, bluffs at the right times and value-bets thin. Never sees your cards.'},
  {key:'random', name:'Surprise me', tag:'Any style', how:'A random bot with a random personality.'}];
function pips(n){ if(!n) return ''; var h='<span class="pips" title="Difficulty '+n+' of 5">'; for(var k=1;k<=5;k++) h+='<i'+(k<=n?' class="on"':'')+'></i>'; return h+'</span>'; }
// Build your own bot: a name and three dials, remembered for next time
function customBotDefaults(){ try{ var c = JSON.parse(localStorage.getItem('felt.custombot')||'null'); if(c) return c; }catch(e){} return {name:'', tight:50, aggr:50, bluff:30, skill:'regular', banter:'chatty'}; }
function customBotForm(){
  var c = customBotDefaults(), dial = function(k, label, lo, hi){ return '<label class="cbdial"><span>'+label+'</span><input type="range" min="0" max="100" step="5" id="cb_'+k+'" value="'+(+c[k]||0)+'"><em><i>'+lo+'</i><i>'+hi+'</i></em></label>'; };
  var opt = function(id, cur, list){ return '<select id="'+id+'">'+list.map(function(o){ return '<option value="'+o[0]+'"'+(o[0]===cur?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select>'; };
  return '<div class="cbform"><label class="cbname"><span>Name</span><input id="cb_name" maxlength="18" placeholder="e.g. Uncle Ray" value="'+esc(c.name||'')+'"></label>'+
    dial('tight','Hands it plays','Plays lots','Only good ones')+dial('aggr','Betting','Checks and calls','Bets and raises')+dial('bluff','Bluffing','Never','All the time')+
    '<div class="cbrow"><label><span>Skill</span>'+opt('cb_skill', c.skill, [['beginner','Beginner'],['regular','Regular'],['expert','Expert']])+'</label><label><span>Table talk</span>'+opt('cb_banter', c.banter, [['chatty','Friendly'],['spicy','Trash talk'],['quiet','Silent']])+'</label></div>'+
    '<button class="btn gold wide" data-pick="custom">Seat this bot</button></div>';
}
function botPicker(room){
  var poker = room.game==='poker';
  var tab = poker ? (L.pickTab || 'pros') : 'basic';
  var list = tab==='custom' ? [] : tab==='basic' ? BASIC : FE.PROS.filter(function(p){ return tab==='chars' ? p.group==='character' : p.group!=='character'; });
  var sel = list.filter(function(p){ return p.key===L.pickSel; })[0] || list[0];
  var h = '<div class="modal" data-a="close"><div class="box botpick" data-stop="1"><h3>Who sits down?</h3>';
  if(poker) h += '<div class="ptabs">'+[['pros','Pro parodies'],['chars','Characters'],['basic','Basic bots'],['custom','Build your own']].map(function(t){ return '<button class="ptab'+(tab===t[0]?' on':'')+'" data-ptab="'+t[0]+'">'+t[1]+'</button>'; }).join('')+'</div>';
  if(tab==='custom') return h + customBotForm() + '<button class="btn ghost wide" style="margin-top:10px" data-a="close">Cancel</button></div></div>';
  h += '<div class="pgrid">';
  list.forEach(function(p){
    var seated = room.seats.some(function(x){ return x && x.pro===p.key; });
    h += '<button class="pcell'+(p===sel?' on':'')+(seated?' seated':'')+'" data-psel="'+p.key+'"><span class="pic">'+(p.key in {beginner:1,regular:1,expert:1,random:1} ? '<span class="mono basic">'+({beginner:'B',regular:'R',expert:'E',random:'?'}[p.key])+'</span>' : mono(p.name, p.key))+'</span><b>'+esc(p.name)+'</b><small>'+esc(p.tag)+'</small>'+pips(BOT_LVL[p.key])+'</button>';
  });
  h += '</div>';
  if(sel){
    var pick = tab==='basic' ? sel.key : 'pro:'+sel.key;
    var seatedSel = tab!=='basic' && room.seats.some(function(x){ return x && x.pro===sel.key; });
    h += '<div class="pdetail"><div class="pdh"><span class="pic big">'+(sel.key in {beginner:1,regular:1,expert:1,random:1} ? '<span class="mono basic">'+({beginner:'B',regular:'R',expert:'E',random:'?'}[sel.key])+'</span>' : mono(sel.name, sel.key))+'</span><div><b>'+esc(sel.name)+'</b><i class="protag">'+esc(sel.tag)+'</i></div>'+pips(BOT_LVL[sel.key])+'</div>';
    if(sel.stats) h += '<em class="prostats">'+esc(sel.stats)+'</em>';
    h += '<p>'+esc(sel.how)+'</p>';
    h += '<button class="btn gold wide" data-pick="'+pick+'">Seat '+esc(sel.name)+(seatedSel?' (another one)':'')+'</button></div>';
  }
  if(tab!=='basic') h += '<p class="fine" style="margin:8px 0 0">Parody characters for fun, not the real people and not endorsed by them. Their styles are based on public descriptions of how famous players play.</p>';
  h += '<button class="btn ghost wide" style="margin-top:10px" data-a="close">Cancel</button></div></div>';
  return h;
}
document.addEventListener('click', function(e){
  var t = e.target.closest && (e.target.closest('[data-ptab]') || e.target.closest('[data-psel]')); if(!t || L.modal!=='botpick') return;
  if(t.hasAttribute('data-ptab')){ L.pickTab = t.getAttribute('data-ptab'); L.pickSel = null; } else { L.pickSel = t.getAttribute('data-psel'); }
  sound('chip'); renderModal(L.room);
});
function proInfo(room, i){
  var s = room.seats[i], p = FE.proOf(s); if(!p) return '';
  return '<div class="modal" data-a="close"><div class="box" data-stop="1"><h3>'+esc(s.botName)+'</h3><p class="protag">'+esc(p.tag)+'</p><p class="prostats">'+esc(p.stats)+'</p><p style="margin:0 0 14px;line-height:1.5">'+esc(p.how)+'</p><p class="fine">'+(p.group==='character' ? 'An original character, not a real person. Never sees your cards.' : 'A parody character, not the real person and not endorsed by them. Plays at Expert strength and never sees your cards.')+'</p><button class="btn gold wide" data-a="close">Got it</button></div></div>';
}
document.addEventListener('click', function(e){
  var pk = e.target.closest && e.target.closest('[data-pick]'); if(!pk) return;
  var v = pk.getAttribute('data-pick');
  if(v==='custom'){ var g = function(k){ var el = $('cb_'+k); return el ? el.value : null; }, c = {name:g('name'), tight:+g('tight'), aggr:+g('aggr'), bluff:+g('bluff'), skill:g('skill'), banter:g('banter')};
    try{ localStorage.setItem('felt.custombot', JSON.stringify(c)); }catch(e){}
    L.modal=null; renderModal(L.room); var at = L.pickAt;
    act(function(cur, t){ var e = (at!=null && !cur.seats[at]) ? at : FE.spreadEmpty(cur); if(e<0) return {error:'The table is full.'}; cur.seats[e] = FE.makeCustomBot(cur, t, c); FE.logMsg(cur, cur.seats[e].botName+' (custom bot) sat down.'); return cur; });
    return; }
  L.modal=null; renderModal(L.room);
  if(v.indexOf('pro:')===0) addBot(L.pickAt, null, v.slice(4)); else addBot(L.pickAt, v==='random'?null:v);
});
function addBot(at, skill, pro){
  act(function(cur, t){
    var e = (at!=null && !cur.seats[at]) ? at : FE.spreadEmpty(cur);
    if(e<0) return {error:'The table is full.'};
    cur.seats[e] = FE.makeBot(cur, t, skill||null, pro||null);
    FE.logMsg(cur, 'Bot '+cur.seats[e].botName+' sat down.');
    return cur;
  });
}
function fillBots(){
  act(function(cur, t){
    var target = cur.game==='poker' ? 5 : cur.game==='inbetween' ? 4 : 3, n = cur.seats.filter(Boolean).length, added=0;
    while(n < target){ var e = FE.spreadEmpty(cur); if(e<0) break; cur.seats[e] = FE.makeBot(cur, t); n++; added++; }
    if(!added) return {error:'Already plenty of players!'};
    FE.logMsg(cur, added+' bot'+(added>1?'s':'')+' joined.');
    return cur;
  });
}
function removeBot(i){
  act(function(cur){
    var s = cur.seats[i]; if(!s || !s.bot) return null;
    if(FE.seatBusy(cur, i)){ s.leaveAfter='remove'; FE.logMsg(cur, s.botName+' will leave after this hand.'); }
    else { FE.logMsg(cur, s.botName+' left.'); cur.seats[i]=null; }
    return cur;
  });
}
function sitHere(i){ act(function(cur, t){ if(FE.findSeatOf(cur, MY_ID)>=0) return {error:'You already have a seat.'}; if(cur.seats[i]) return {error:'That seat was just taken.'}; sitAt(cur, i, t); return cur; }); }
function takeBot(i){ act(function(cur){ if(FE.findSeatOf(cur, MY_ID)>=0) return {error:'You already have a seat.'}; if(!cur.seats[i] || !cur.seats[i].bot) return {error:'That seat changed.'}; cur.seats.forEach(function(s){ if(s && s.claimBy===MY_ID) s.claimBy=null; }); claim(cur, i); return cur; }); }
function toggleSitOut(){ act(function(cur){ var i=FE.findSeatOf(cur, MY_ID); if(i<0) return null; var s=cur.seats[i]; s.sittingOut=!s.sittingOut; s.away=false; FE.logMsg(cur, '⁣'+MY_ID+'⁣ '+(s.sittingOut?'is sitting out.':'is back in.')); return cur; }, ['sitout']); }
function imBack(){ act(function(cur){ var i=FE.findSeatOf(cur, MY_ID); if(i<0) return null; cur.seats[i].away=false; cur.seats[i].timeouts=0; cur.seats[i].leaveAfter=null; FE.logMsg(cur, '⁣'+MY_ID+'⁣ is back.'); return cur; }, ['back']); }
function rebuy(){
  if(L.room && L.room.settings.rebuys===false){ toast('Re-buys are off at this table.'); return; }
  act(function(cur){
    if(cur.settings.rebuys===false) return {error:'Re-buys are off at this table.'};
    var i=FE.findSeatOf(cur, MY_ID); if(i<0) return null; var s=cur.seats[i];
    var low = cur.game==='poker' ? s.stack < cur.settings.bigBlind : cur.game==='inbetween' ? s.stack < cur.settings.ante : s.stack < cur.settings.minBet;
    if(!low) return {error:'You still have chips to play.'};
    s.stack += cur.settings.startingStack; s.buyIn += cur.settings.startingStack; s.sittingOut=false;
    FE.logMsg(cur, '⁣'+MY_ID+'⁣ re-buys for '+fmt(cur.settings.startingStack)+'.');
    return cur;
  });
}
function showCards(){
  act(function(cur){
    var i=FE.findSeatOf(cur, MY_ID); if(i<0 || cur.game!=='poker' || cur.phase!=='between') return null;
    var s=cur.seats[i]; if(!s.cards || s.shown) return null;
    s.shown = true; FE.markAction(cur, i, 'Shows '+s.cards.map(FE.cardStr).join(' '), now());
    FE.logMsg(cur, '⁣'+MY_ID+'⁣ shows '+s.cards.map(FE.cardStr).join(' ')+'.');
    return cur;
  }, ['show']);
}
function leave(mode){
  var code = L.code;
  act(function(cur){
    var i = FE.findSeatOf(cur, MY_ID);
    cur.seats.forEach(function(s){ if(s && s.claimBy===MY_ID) s.claimBy=null; });
    if(i<0) return cur;
    var s = cur.seats[i];
    if(FE.seatBusy(cur, i)){
      if(mode==='bot'){ var prev=FE.toBot(cur, s); FE.logMsg(cur, 'Bot '+s.botName+' takes over for '+prev+'.'); }
      else { s.leaveAfter='remove'; s.away=true; FE.logMsg(cur, '⁣'+MY_ID+'⁣ is leaving after this hand.'); }
    } else {
      if(mode==='bot'){ var p2=FE.toBot(cur, s); FE.logMsg(cur, 'Bot '+s.botName+' takes over for '+p2+'.'); }
      else { FE.logMsg(cur, '⁣'+MY_ID+'⁣ left the table.'); cur.seats[i]=null; }
    }
    if(cur.hostId===MY_ID){
      var co = (cur.cohosts||[]).filter(function(id){ return id!==MY_ID && cur.seats.some(function(x){ return x && !x.bot && x.id===id; }); })[0];
      var h = co ? {id:co} : cur.seats.filter(function(x){ return x && !x.bot && x.id!==MY_ID; })[0];
      if(h){ cur.hostId=h.id; cur.cohosts = (cur.cohosts||[]).filter(function(id){ return id!==h.id; }); }
      else { var spec = Object.keys(L.presence||{}).filter(function(id){ return id!==MY_ID; })[0]; cur.hostId = spec || null; }
    }
    return cur;
  }, mode==='bot' ? null : ['leave']).then(function(){
    if(DB && MY_ID) DB.doc('rooms/'+code+'/presence/'+MY_ID).delete().catch(function(){});
    L.modal=null; goLanding(); if(typeof adBreak==='function') adBreak('left-table');
  });
}
function say(text){
  text = String(text||'').trim().slice(0,80); if(!text) return;
  act(function(cur, t){
    cur.chat = cur.chat || [];
    cur.chat.push({id:MY_ID, text:text, at:t});
    if(cur.chat.length>40) cur.chat = cur.chat.slice(-40);
    var i = FE.findSeatOf(cur, MY_ID);
    if(i>=0) cur.seats[i].say = {text:text, at:t, n:(cur.actionSeq=(cur.actionSeq||0)+1)};
    return cur;
  }, ['say', {text:text}]);
}
function saveSettings(vals){
  act(function(cur){
    if(!canHost(cur, MY_ID)) return {error:'Only the host or a co-host can change table settings.'};
    var NUM = {startingStack:[50,1000000], smallBlind:[1,100000], bigBlind:[1,200000], ante:[1,100000], minBet:[1,100000], maxBet:[1,1000000], turnSeconds:[10,600], decks:[1,8], bombEvery:[0,50], capBB:[0,500]},
        BOOL = {autoDeal:1, listed:1, rebuys:1, botRebuy:1, h17:1, charlie:1, rsa:1, prog:1, multiBox:1, bustBonus:1, mercy:1, doubleUp:1, anteUp:1, anteOnly:1, aof:1, sevenDeuce:1}, LEVELS = ['beginner','regular','expert','mixed','pros'];
    for(var k in vals){
      var v = vals[k];
      if(NUM[k]){ v = parseInt(v,10); if(!isFinite(v)) continue; cur.settings[k] = FE.clamp(v, NUM[k][0], NUM[k][1]); }
      else if(BOOL[k]) cur.settings[k] = !!v;
      else if(k==='botLevel'){ if(LEVELS.indexOf(v)>=0) cur.settings[k] = v; }
      else if(k==='welcome') cur.settings.welcome = String(v||'').replace(/\s+/g,' ').trim().slice(0,120);
    }
    if('rebuys' in vals) cur.settings.botRebuy = vals.rebuys;
    if(cur.game==='poker' && cur.settings.bigBlind < cur.settings.smallBlind) cur.settings.bigBlind = cur.settings.smallBlind*2;
    if(cur.game==='blackjack' && cur.settings.maxBet < cur.settings.minBet) cur.settings.maxBet = cur.settings.minBet*10;
    FE.logMsg(cur, 'Table settings updated.');
    return cur;
  }).then(function(r){ if(r && r.ok){ toast('Settings saved. They apply from the next hand.'); L.modal=null; render(); } });
}

/* ---------- driver: bots, dealer, timers (one client runs it) ---------- */
var busy = false;
function tick(){
  var room = L.room; if(!room || L.screen!=='room') return;
  myPreAction(room);
  updateCountdowns();
  if(busy || !amDriver()) return;
  var t = pnow();
  if(room.phase==='lobby' && isComp(room)){
    if(since('lobby-'+room.code) > 1500 && room.seats.filter(function(x){ return x && !x.sittingOut; }).length >= 2) run(function(cur, t){ if(cur.phase!=='lobby') return null; var r = cur.game==='poker' ? FE.pokerStart(cur, t) : cur.game==='inbetween' ? FE.ibStart(cur, t) : FE.bjStartBetting(cur, t); return r && r.error ? null : r; });
    return;
  }
  if(room.game==='poker') pokerDriver(room);
  else if(room.game==='inbetween') ibDriver(room);
  else bjDriver(room);
}
function run(fn){ busy = true; mutate(fn).then(function(){ busy=false; }, function(){ busy=false; }); }
function turnTotal(room){ var x = room.turnExtra; return (room.settings.turnSeconds||30)*1000 + (x && x.id===room.turnId ? x.ms : 0); }
function turnElapsed(room){ return since('turn-'+room.code+'-'+room.turnId); }
function pokerDriver(room){
  var ts = room.settings.turnSeconds||30;
  if(room.phase==='hand'){
    if(room.runout){
      var k = 'ro-'+room.handNumber+'-'+room.bettingRound;
      if(since(k) > 1900){ var br = room.bettingRound; run(function(cur, t){ if(!cur.runout || cur.bettingRound!==br || cur.handNumber!==room.handNumber) return null; return FE.runoutStep(cur, t); }); }
      return;
    }
    var s = room.seats[room.turnSeat]; if(!s) return;
    var el = turnElapsed(room), tid = room.turnId;
    // human-like timing: quick snap decisions preflop, longer tanks on big bets and rivers (same on every client)
    var hsh = (tid*7919 + room.handNumber*104729) % 1000, Lt = FE.legal(room, room.turnSeat);
    var think = 550 + hsh*0.7 + (room.bettingRound==='river'?700:room.bettingRound==='preflop'?0:300) + (Lt && Lt.toCall > room.pot*0.45 ? 900 : 0) + (hsh>930 ? 1800 : 0);
    if(s.away && !s.bot && isComp(room)){
      if(el > 1500){ run(function(cur, t){ if(cur.turnId!==tid) return null; var x=cur.seats[cur.turnSeat]; if(!x || x.bot || !x.away) return null; var Lc=FE.legal(cur, cur.turnSeat); var r=FE.pokerAct(cur, cur.turnSeat, Lc&&Lc.canCheck?'check':'fold', 0, t); return r.error?null:r; }); }
      return;
    }
    if(s.bot || s.away){
      if(el > think){ run(function(cur, t){ if(cur.turnId!==tid) return null; var who = cur.turnSeat, d = FE.botDecide(cur, who); if(!d) return null; var before = cur.seats.map(function(x){ return x ? x.stack + (x.contributed||0) : null; }); var r = FE.pokerAct(cur, who, d.type, d.amount, t); if(r.error){ var L2=FE.legal(cur, who); d = {type: L2&&L2.canCheck?'check':'fold'}; r = FE.pokerAct(cur, who, d.type, 0, t); } if(!r.error && cur.seats[who] && cur.seats[who].bot){ try{ FE.botBanter(r.state||r, who, d.type, before, t); }catch(e){} } return r; }); }
      return;
    }
    if(!isPresent(s.id) && el > 8000){ run(function(cur){ if(cur.turnId!==tid) return null; var x=cur.seats[cur.turnSeat]; if(!x || x.bot) return null; x.away=true; FE.logMsg(cur, '⁣'+x.id+'⁣ disconnected — a bot is covering their seat.'); return cur; }); return; }
    if(el > turnTotal(room)){ run(function(cur, t){ if(cur.turnId!==tid) return null; return FE.pokerTimeout(cur, t); }); }
    return;
  }
  if(room.phase==='between' && room.settings.autoDeal!==false && humansAround(room)){
    var kk = 'res-'+room.code+'-'+room.handNumber;
    if(since(kk) > 6500){ var hn = room.handNumber; run(function(cur, t){ if(cur.phase!=='between' || cur.handNumber!==hn) return null; var r = FE.pokerStart(cur, t); return r.error ? null : r; }); }
  }
}
function bjDriver(room){
  var ts = room.settings.turnSeconds||30;
  if(room.phase==='betting'){
    var el = since('bet-'+room.code+'-'+room.round), rd = room.round;
    var anyReady = room.seats.some(function(s){ return s && s.ready; });
    if((FE.bjAllReady(room) && el>900) || (anyReady && el > 20000)){
      run(function(cur, t){ if(cur.phase!=='betting' || cur.round!==rd) return null; return FE.bjDeal(cur, t); });
    }
    return;
  }
  if(room.phase==='insure'){ var ri = room.round; if(since('ins-'+room.code+'-'+ri) > 11000) run(function(cur, t){ return cur.phase!=='insure' || cur.round!==ri ? null : FE.bjInsureEnd(cur, t); }); return; }
  if(room.phase==='playing'){
    var s = room.seats[room.turn.seat]; if(!s) return;
    var e2 = turnElapsed(room), tid = room.turnId;
    var dealDelay = room.turnId && since('deal-'+room.code+'-'+room.round) < 1600;
    if(dealDelay) return;
    if(s.away && !s.bot && isComp(room)){ if(e2 > 1500){ run(function(cur, t){ if(cur.turnId!==tid) return null; return FE.bjTimeout(cur, t); }); } return; }
    if(s.bot || s.away){
      if(e2 > 800 + (tid*7919%500)){ run(function(cur, t){ if(cur.turnId!==tid) return null; var i=cur.turn.seat, h=cur.seats[i].hands[cur.turn.hand], Lg=FE.bjLegal(cur,i); if(!Lg) return null; return FE.bjAct(cur, i, (cur.seats[i].bot ? FE.bjBotMove(cur, i) : FE.bjBasic(h.cards, cur.dealer.cards[0], Lg.double, Lg.split)) || 'stand', t); }); }
      return;
    }
    if(!isPresent(s.id) && e2 > 8000){ run(function(cur){ if(cur.turnId!==tid) return null; var x=cur.seats[cur.turn.seat]; if(!x||x.bot) return null; x.away=true; FE.logMsg(cur, '⁣'+x.id+'⁣ disconnected — a bot is covering their seat.'); return cur; }); return; }
    if(e2 > ts*1000){ run(function(cur, t){ if(cur.turnId!==tid) return null; return FE.bjTimeout(cur, t); }); }
    return;
  }
  if(room.phase==='dealer'){
    var k = 'dl-'+room.code+'-'+room.round+'-'+room.dealer.cards.length;
    if(since(k) > 950){ var n = room.dealer.cards.length, r2 = room.round; run(function(cur, t){ if(cur.phase!=='dealer' || cur.round!==r2 || cur.dealer.cards.length!==n) return null; return FE.bjDealerStep(cur, t); }); }
    return;
  }
  if(room.phase==='settled' && room.settings.autoDeal!==false && humansAround(room)){
    if(since('set-'+room.code+'-'+room.round) > 5500){ var r3=room.round; run(function(cur, t){ if(cur.phase!=='settled' || cur.round!==r3) return null; return FE.bjStartBetting(cur, t); }); }
  }
}
function myPreAction(room){
  if(room.game!=='poker' || room.phase!=='hand' || !L.pre) return;
  var i = mySeat(room); if(i<0 || room.turnSeat!==i || L.preDone===room.turnId) return;
  var Lg = FE.legal(room, i); if(!Lg) return;
  L.preDone = room.turnId;
  var p = L.pre; L.pre = null;
  if(p==='cf') pokerDo(Lg.canCheck?'check':'fold', 0);
  else if(p==='check' && Lg.canCheck) pokerDo('check',0);
  else if(p==='call') pokerDo('call', 0);
}
function useTimeBank(){
  var room = L.room, i = mySeat(room); if(i<0) return; var tid = room.turnId;
  act(function(cur){ if(cur.turnId!==tid || cur.turnSeat!==i) return null; var s=cur.seats[i], have = s.tbank==null?40:s.tbank, add = Math.min(20, have); if(add<10 || (cur.turnExtra && cur.turnExtra.id===tid)) return null; s.tbank = have-add; cur.turnExtra = {id:tid, ms:add*1000}; FE.logMsg(cur, FE.seatName(cur,i)+' uses the time bank (+'+add+'s).'); return cur; }, ['tbank', {tid:tid}]);
}
function updateCountdowns(){
  var tb = $('tbkBtn'); if(tb && L.room && L.room.game==='poker'){ var left = turnTotal(L.room) - turnElapsed(L.room); tb.hidden = left > 12000; }
  document.querySelectorAll('[data-until]').forEach(function(el){
    var key = el.getAttribute('data-key'), total = +el.getAttribute('data-until');
    var left = Math.max(0, Math.ceil((total - since(key))/1000));
    el.textContent = left;
  });
}
setInterval(tick, 300);

/* ================= RENDER ================= */
function setHTML(id, html){ var el=$(id); if(el && el._h!==html){ el._h=html; el.innerHTML=html; } }
function render(){
  var app = $('app'); if(!app) return;
  if(L.screen==='boot'){ app.innerHTML = '<div class="loading"><div class="spin"></div><div>Shuffling up…</div></div>'; return; }
  if(L.screen==='landing'){ renderLanding(); return; }
  if(!$('stage')) buildShell();
  renderRoom();
}

/* ---------- landing ---------- */
function renderLanding(){
  room3dOff();
  if(!CZ.inited){ CZ.inited = true; if(czWanted() && !/[?&]classic\b/.test(location.search)) L.view = 'casino'; }
  if(L.view==='casino'){ if(czWanted()){ czRender(); return; } L.view = 'home'; }
  var g = L.createGame, v = L.view || 'home';
  if(v==='comp' && !window.FELT_WEB) v = 'home';
  // with the 3D casino available, Classic FELT is casual only: competitive play (your bank) lives in the casino
  var casualOnly = czWanted();
  if(v==='comp' && casualOnly){ L.view = 'casino'; czRender(); return; }
  var nm = (USER && USER.name) ? USER.name() : '';
  var h = '<div class="lp">';
  // top bar: who you are + your look
  h += '<header class="lp-top"><div class="lp-logo">FELT</div><div class="sp"></div>';
  if(czWanted()) h += '<button class="lp-cz" data-v="casino">'+ICO.building+'Casino</button>';
  if(CP.me && !casualOnly) h += '<button class="cpill" data-v="comp">'+ICO.chip+fmt(CP.me.player.bank)+'</button>';
  if(window.FELT_WEB) h += '<button class="lp-me" data-a="rename" title="Change name">'+esc(nm||'Player')+' ✎</button>';
  h += '<button class="lp-ic" data-a="look" title="Customize my table" aria-label="Customize my table">'+ICO.brush+'</button></header>';
  if(L.err) h += '<div class="err lp-err">'+esc(L.err)+'</div>';
  if(v==='home'){
    var fan = [{r:14,s:'s'},{r:13,s:'h'},{r:12,s:'d'}].map(function(c,i){ return card(c,{size:'md', style:'transform:translateX('+((i-1)*26)+'px) rotate('+((i-1)*10)+'deg)'}); }).join('');
    h += '<section class="lp-hero"><div class="lp-fan">'+fan+'</div><h1>Poker night,<br>anywhere.</h1><p>Hold’em and Blackjack with friends and bots. Chips only, never real money.</p></section>';
    h += '<form class="codebox lp-code" id="joinForm"><input id="codeIn" maxlength="4" placeholder="CODE" autocomplete="off" autocapitalize="characters" spellcheck="false" value="'+esc(FORM.code)+'" aria-label="Room code"><button class="btn gold" '+(L.joining?'disabled':'')+'>Join</button></form>';
    h += '<div class="tiles">';
    h += '<button class="tile t-quick" data-v="quick"><span class="ti">'+ICO.bolt+'</span><b>Quick game</b><small>Hold’em against bots, right now</small></button>';
    h += '<button class="tile t-host" data-v="host"><span class="ti">'+ICO.cards+'</span><b>Host a table</b><small>Invite friends with a 4-letter code</small></button>';
    if(window.FELT_WEB && !casualOnly) h += '<button class="tile t-comp" data-v="comp"><span class="ti">'+ICO.trophy+'</span><b>Competitive</b><small>'+(CP.me ? 'Bank '+fmt(CP.me.player.bank)+' · chips stay with you' : 'Chips stay with you, table to table')+'</small></button>';
    h += '</div>';
    h += '<div class="lp-side"><button class="tile mini" data-c="funroulette"><span class="ti">'+ICO.wheel+'</span><b>Roulette</b><small>Fun chips</small></button><button class="tile mini" data-c="funcraps"><span class="ti">'+ICO.dice+'</span><b>Craps</b><small>Fun chips</small></button><button class="tile mini" data-c="funslots"><span class="ti">'+ICO.seven+'</span><b>Slots</b><small>Fun chips</small></button></div>';
    if(window.FELT_WEB) h += '<div id="pubLobby" class="publobby">'+lobbyHTML()+'</div>';
  } else {
    h += '<div class="lp-sheet"><button class="lp-back" data-v="home">‹ Back</button>';
    if(v==='comp') h += compPanelHTML();
    else {
      h += '<h2>Host a table</h2>';
      h += '<div class="seg" role="tablist"><button data-g="poker" class="'+(g==='poker'?'on':'')+'">Texas Hold’em</button><button data-g="blackjack" class="'+(g==='blackjack'?'on':'')+'">Blackjack</button><button data-g="inbetween" class="'+(g==='inbetween'?'on':'')+'">In-Between</button></div>';
      h += '<div class="grid3" style="grid-template-columns:1fr 1fr">';
      h += '<div class="fld"><label for="botsIn">Bots</label><select id="botsIn">';
      var maxB = g==='poker' ? 7 : g==='inbetween' ? 5 : 4;
      for(var b=0;b<=maxB;b++) h += '<option value="'+b+'"'+(+FORM.bots===b?' selected':'')+'>'+(b===0?'Just friends':b+' bot'+(b>1?'s':''))+'</option>';
      h += '</select></div>';
      h += '<div class="fld"><label for="skillIn">Bot skill</label><select id="skillIn">'+skillOpts(FORM.skill)+'</select></div></div>';
      if(window.FELT_WEB) h += '<div class="togs"><label><input type="checkbox" id="listedIn"'+(FORM.listed?' checked':'')+'> <b>Open invite</b><span>List it so anyone can join</span></label></div>';
      h += '<details class="more"'+(L.moreOpen?' open':'')+'><summary>Chips, blinds and re-buys</summary><div class="grid3">';
      h += fld('Buy-in','stack',FORM.stack);
      if(g==='poker'){ h += fld('Small blind','sb',FORM.sb) + fld('Big blind','bb',FORM.bb); }
      else if(g==='inbetween'){ h += fld('Minimum bet','ante',FORM.ante||10); }
      else { h += fld('Min bet','minBet',FORM.minBet) + fld('Max bet','maxBet',FORM.maxBet); }
      h += '</div>';
      if(window.FELT_WEB) h += '<div class="togs"><label><input type="checkbox" id="rebuysIn"'+(FORM.rebuys?' checked':'')+'> <b>Allow re-buys</b><span>Off = last one standing wins</span></label></div>';
      if(g==='blackjack') h += '<div class="togs"><label><input type="checkbox" data-tog="h17"'+(FORM.h17?' checked':'')+'> <b>Dealer hits soft 17</b><span>Vegas Strip rule. Off = dealer stands on all 17s</span></label><label><input type="checkbox" data-tog="charlie"'+(FORM.charlie?' checked':'')+'> <b>6-Card Charlie</b><span>Six cards without busting wins</span></label><label><input type="checkbox" data-tog="rsa"'+(FORM.rsa?' checked':'')+'> <b>Resplit aces</b><span>A split ace that catches another ace can split again, up to 4 hands</span></label><label><input type="checkbox" data-tog="bustBonus"'+(FORM.bustBonus?' checked':'')+'> <b>Bust bonus side bet</b><span>Bet that the dealer busts. More dealer cards pay more, up to 250 to 1</span></label><label><input type="checkbox" data-tog="prog"'+(FORM.prog?' checked':'')+'> <b>Table progressive</b><span>A growing jackpot for A♠ J♠, paid on your first two cards</span></label><label><input type="checkbox" data-tog="multiBox"'+(FORM.multiBox?' checked':'')+'> <b>Play up to 3 boxes</b><span>Each player can bet on 1, 2 or 3 hands a round</span></label></div>';
      if(g==='poker') h += '<div class="togs"><label><input type="checkbox" data-tog="sevenDeuce"'+(FORM.sevenDeuce?' checked':'')+'> <b>7-2 game</b><span>Win a pot with 7-2 offsuit and everyone else in the hand pays you one big blind</span></label><label><input type="checkbox" data-tog="bomb"'+(FORM.bomb?' checked':'')+'> <b>Bomb pots</b><span>Every 10th hand everyone puts in 5 big blinds and play starts on the flop</span></label><label><input type="checkbox" data-tog="anteOnly"'+(FORM.anteOnly?' checked':'')+'> <b>Antes, no blinds</b><span>Everyone antes the small blind each hand instead of posting blinds</span></label><label><input type="checkbox" data-tog="capBB"'+(FORM.capBB?' checked':'')+'> <b>Cap at 30 big blinds</b><span>Nobody can put in more than 30 big blinds in one hand</span></label><label><input type="checkbox" data-tog="aof"'+(FORM.aof?' checked':'')+'> <b>All-in or fold</b><span>The only moves are shove or fold. Fast and wild</span></label></div>';
      if(g==='inbetween') h += '<div class="togs"><label><input type="checkbox" data-tog="survival"'+(FORM.survival?' checked':'')+'> <b>Survival</b><span>Everyone starts with 500, no re-buys, the ante climbs, and the last one standing takes the jackpot</span></label><label><input type="checkbox" data-tog="mercy"'+(FORM.mercy?' checked':'')+'> <b>Mercy rule</b><span>Hitting a post costs your bet, not double</span></label><label><input type="checkbox" data-tog="doubleUp"'+(FORM.doubleUp?' checked':'')+'> <b>Double or nothing</b><span>After a win, risk it on a red or black flip</span></label><label><input type="checkbox" data-tog="anteUp"'+(FORM.anteUp?' checked':'')+'> <b>Rising ante</b><span>The ante doubles every 10 rounds, up to 8×</span></label></div>';
      h += '<div class="fld"><label for="f_welcome">Welcome note (optional)</label><input id="f_welcome" data-f="welcome" maxlength="120" placeholder="Friendly game, no slow rolls" value="'+esc(FORM.welcome||'')+'"></div>';
      h += '</details>';
      h += '<button class="btn gold wide" id="createBtn" '+(L.joining?'disabled':'')+'>'+(L.joining?'Opening…':'Open the table')+'</button>';
    }
    h += '</div>';
  }
  h += '</div>';
  h += '<div id="toast"></div><div id="fx"></div>';
  $('app').innerHTML = h; paintToast();
  function fld(lbl, key, v2){ return '<div class="fld"><label for="f_'+key+'">'+lbl+'</label><input id="f_'+key+'" data-f="'+key+'" type="number" inputmode="numeric" value="'+esc(v2)+'"></div>'; }
  document.querySelectorAll('[data-v]').forEach(function(el){ el.addEventListener('click', function(e){
    e.preventDefault(); var to = el.getAttribute('data-v'); L.err=''; CP.err='';
    if(to==='quick'){ L.createGame='poker'; FORM.bots=5; FORM.skill=FORM.skill||'mixed'; FORM.listed=false; createRoom(); return; }
    L.view = to; if(to==='casino') CZ.sheet = null; renderLanding(); window.scrollTo(0,0);
  }); });
  var ci = $('codeIn');
  if(ci){
    ci.addEventListener('input', function(){ ci.value = ci.value.toUpperCase().replace(/[^A-Z0-9]/g,''); FORM.code = ci.value; });
    $('joinForm').addEventListener('submit', function(e){ e.preventDefault(); joinRoom(FORM.code); });
  }
  if(v==='comp'){ compBindLanding(); }
  if(v==='host'){
    document.querySelectorAll('[data-f]').forEach(function(el){ el.addEventListener('input', function(){ FORM[el.getAttribute('data-f')] = el.value; }); });
    $('botsIn').addEventListener('change', function(e){ FORM.bots = e.target.value; });
    $('skillIn').addEventListener('change', function(e){ FORM.skill = e.target.value; });
    if($('listedIn')) $('listedIn').addEventListener('change', function(e){ FORM.listed = e.target.checked; });
    if($('rebuysIn')) $('rebuysIn').addEventListener('change', function(e){ FORM.rebuys = e.target.checked; });
    document.querySelectorAll('[data-tog]').forEach(function(el){ el.addEventListener('change', function(){ FORM[el.getAttribute('data-tog')] = el.checked; }); });
    var md = document.querySelector('details.more'); if(md) md.addEventListener('toggle', function(){ L.moreOpen = md.open; });
    document.querySelectorAll('[data-g]').forEach(function(el){ el.addEventListener('click', function(){ L.createGame = el.getAttribute('data-g'); PREF.game=L.createGame; savePref(); if(L.createGame==='blackjack' && +FORM.bots>4) FORM.bots=2; if(L.createGame==='inbetween' && +FORM.bots>5) FORM.bots=3; renderLanding(); }); });
    $('createBtn').addEventListener('click', createRoom);
  }
  pollLobby();
}

/* ---------- room shell ---------- */
var ro = null;
function buildShell(){
  $('app').innerHTML =
    '<header class="hdr" id="hdr"></header>'+
    '<div class="room"><div class="main"><div class="stage" id="stage"></div><div class="dock" id="dock"></div><div class="toys" id="toys"></div><div class="tray" id="tray"></div></div>'+
    '<aside class="side" id="side"></aside></div><div id="modal"></div><div id="toast"></div><div id="fx"></div>';
  trayInit($('tray'));
  applySide();
  var st = $('stage');
  if(ro) ro.disconnect();
  ro = new ResizeObserver(function(){
    var w = st.clientWidth, h = st.clientHeight, tall = isTall();
    st.classList.toggle('tall', tall);
    st.style.setProperty('--tw', w+'px'); st.style.setProperty('--th', h+'px');
    st.style.setProperty('--pw', (w*(tall?.90:.86))+'px'); st.style.setProperty('--ph', (h*(tall?.84:.85))+'px');
    if(st._wasTall!==tall){ st._wasTall=tall; st._h=null; renderStage(); }
  });
  ro.observe(st);
  // subtle 3D parallax + moving table light that follows the pointer (desktop, motion allowed)
  if(window.matchMedia && matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    var pmE = null, pmRaf = 0, pmLast = '';
    st.addEventListener('pointermove', function(e){
      pmE = e; if(pmRaf) return;
      // at most one update per frame, and only when the tilt actually changes
      pmRaf = requestAnimationFrame(function(){
        pmRaf = 0; var ev = pmE; if(!ev || isTall() || document.documentElement.classList.contains('lite')) return;
        var r = st.getBoundingClientRect(), nx = Math.round(((ev.clientX-r.left)/r.width-0.5)*20)/20, ny = Math.round(((ev.clientY-r.top)/r.height-0.5)*20)/20;
        var key = nx+','+ny; if(key===pmLast) return; pmLast = key;
        st.style.setProperty('--ty', (nx*3.2).toFixed(2)+'deg'); st.style.setProperty('--tx', (-ny*2.4).toFixed(2)+'deg');
        st.style.setProperty('--lx', (50+nx*60).toFixed(1)+'%'); st.style.setProperty('--ly', (30+ny*50).toFixed(1)+'%');
      });
    }, {passive:true});
    st.addEventListener('pointerleave', function(){ ['--tx','--ty','--lx','--ly'].forEach(function(k){ st.style.removeProperty(k); }); });
  }
  st.addEventListener('click', onClick); $('dock').addEventListener('click', onClick); $('hdr').addEventListener('click', onClick);
  $('side').addEventListener('click', onClick); $('modal').addEventListener('click', onClick);
  $('dock').addEventListener('input', onInput);
  $('side').addEventListener('submit', function(e){ e.preventDefault(); var i=$('chatIn'); if(i){ say(i.value); i.value=''; } });
}

function renderRoom(){
  var room = L.room;
  renderHeader(room);
  if(!room){
    setHTML('stage', '<div class="loading" style="position:absolute;inset:0"><div class="spin"></div><div>'+(L.stale?'Still connecting to table '+esc(L.code)+'… check your connection.':'Finding table '+esc(L.code)+'…')+'</div></div>');
    setHTML('dock',''); setHTML('side','');
    return;
  }
  renderStage(); renderDock(room); renderToys(room); renderSide(room); renderModal(room); paintToast();
  room3d(room);
  // looking around? come back to the table when it's your turn
  if(L.look3d && room.phase==='playing' && room.turn && room.turn.seat===mySeat(room)){ look3d(false); renderHeader(room); }
}

// the table menu closes when you click anywhere else
document.addEventListener('pointerdown', function(e){ if(L.more && !(e.target.closest && e.target.closest('.hmore'))){ L.more=false; if(L.room) renderHeader(L.room); } });
function renderHeader(room){
  var ids = presentIds();
  var faces = ids.slice(0,5).map(function(id){ return avatar({id:id}); }).join('');
  var h = '<div class="logo">FELT</div>';
  h += '<button class="code" data-a="copy" title="Copy invite link">#'+esc(L.code)+'</button>';
  if(room && isComp(room)) h += compHeaderPill(room);
  var tnum = room && window.FELT_CASINO && FELT_CASINO.tableNum ? FELT_CASINO.tableNum(room.code) : null;
  if(room) h += '<span class="game">'+(tnum ? '<b class="tnum">Table '+tnum+'</b> · ' : '')+(room.game==='poker'?({omaha:'Omaha', sng:'Tournament'}[pvOf(room)]||'Hold’em')+' · '+fmt(room.settings.smallBlind)+'/'+fmt(room.settings.bigBlind)+(room.settings.capBB && !isComp(room) ? ' · cap '+room.settings.capBB+' BB' : '')+(room.settings.anteOnly && !isComp(room) && !room.settings.aof ? ' · antes' : '')+(room.settings.aof && !isComp(room) ? ' · all-in or fold' : ''):room.game==='inbetween'?'In-Between · bets '+fmt(room.settings.ante)+'–'+fmt(room.settings.ante*50)+(room.settings.anteUp && !isComp(room) ? ' · ante '+fmt(FE.ibAnteNow(room))+', round '+(room.round||1) : '')+(room.settings.survival && !isComp(room) ? ' · survival' : ''):'Blackjack · '+fmt(room.settings.minBet)+(room.settings.maxBet>=1e9?'+ · no max':'–'+fmt(room.settings.maxBet)))+'</span>';
  h += '<div class="sp"></div>';
  h += '<div class="faces" title="'+ids.length+' here now">'+faces+(ids.length>5?'<span class="more">+'+(ids.length-5)+'</span>':'')+'</div>';
  if(document.documentElement.classList.contains('in3d')) h += '<button class="ibtn'+(L.look3d?' on':'')+'" data-a="look3d" title="Look around the casino with your mouse (Esc to come back)">'+ICO.eye+'<span>'+(L.look3d?'Back to table':'Look around')+'</span></button>';
  h += '<div class="hmore'+(L.more?' open':'')+'"><button class="ibtn hmore-b'+(L.more?' on':'')+'" data-a="more" aria-label="Table menu" aria-expanded="'+(L.more?'true':'false')+'">'+ICO.menu+'<span>Menu</span></button>';
  if(L.more){
    var it = function(a, ico, t, v){ return '<button class="hm-i" data-a="'+a+'"><span class="hm-ic">'+ico+'</span><span class="hm-t">'+t+'</span>'+(v||'')+'</button>'; };
    h += '<div class="hm-pop" role="menu">';
    h += it('copy', ICO.users, 'Invite to this table', '<small class="hm-v">#'+esc(L.code)+'</small>');
    h += it('side', ICO.list, 'Players, history and chat', '<i class="lx-sw'+(PREF.sideOff?'':' on')+'"></i>');
    h += it('sound', ICO.bolt, 'Sound', '<i class="lx-sw'+(PREF.sound?' on':'')+'"></i>');
    if(room && room.game==='poker') h += it('ranks', ICO.crown, 'Hand rankings');
    if(room && room.game!=='poker') h += it('rules', ICO.book, 'Rules and strategy');
    h += it('look', ICO.brush, 'Customize my table');
    h += it('settings', ICO.eye, 'Settings');
    h += '</div>';
  }
  h += '</div>';
  h += '<button class="ibtn hleave" data-a="leave">Leave</button>';
  setHTML('hdr', h);
}


/* ---------- cinematic moments: big hands, all-in spotlight, rolling chip counts ---------- */
var CINE_T = null;
function lite(){ return document.documentElement.classList.contains('lite'); }
function cinema(title, sub, tier){
  var host = $('cine'); if(!host){ host = document.createElement('div'); host.id='cine'; document.body.appendChild(host); }
  clearTimeout(CINE_T);
  host.innerHTML = '<div class="cine t'+tier+'"><div class="cv"></div><div class="rays"></div><canvas id="cineCv"></canvas><div class="ct"><div class="cl">'+esc(title)+'</div>'+(sub?'<div class="cs">'+esc(sub)+'</div>':'')+'</div></div>';
  if(!lite()) sparks($('cineCv'), tier);
  if(tier>=3) setTimeout(confetti, 350);
  if(window.__feltCheer) try{ window.__feltCheer(tier); }catch(e){}   // guests nearby cheer too
  sound('win', 120);
  CINE_T = setTimeout(function(){ host.innerHTML=''; }, tier>=3 ? 3600 : 2700);
}
function sparks(cv, tier){
  if(!cv || !cv.getContext) return;
  var dpr = Math.min(2, window.devicePixelRatio||1), W = cv.width = innerWidth*dpr, H = cv.height = innerHeight*dpr, g = cv.getContext('2d');
  var n = tier>=3 ? 220 : tier===2 ? 140 : 80, P = [], cx = W/2, cy = H*0.45;
  var cols = ['#ffe29a','#e9bd55','#fff6d8','#ffb347', tier>=3?'#7ef7c1':'#ffd36b'];
  for(var i=0;i<n;i++){ var a = Math.random()*Math.PI*2, v = (4+Math.random()*(tier>=3?16:11))*dpr; P.push({x:cx, y:cy, vx:Math.cos(a)*v, vy:Math.sin(a)*v - 2*dpr, r:(1+Math.random()*2.6)*dpr, c:cols[i%cols.length], life:1}); }
  var t0 = performance.now();
  (function fr(t){
    var dt = Math.min(2, (t - (fr.l||t))/16.7); fr.l = t;
    g.clearRect(0,0,W,H); g.globalCompositeOperation='lighter';
    var alive = 0;
    P.forEach(function(p){ if(p.life<=0) return; alive++; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vx*=Math.pow(0.975,dt); p.vy=p.vy*Math.pow(0.975,dt)+0.22*dpr*dt; p.life-=0.011*dt;
      g.globalAlpha=Math.max(0,p.life); g.fillStyle=p.c; g.beginPath(); g.arc(p.x,p.y,p.r,0,7); g.fill();
      g.globalAlpha=Math.max(0,p.life)*0.35; g.beginPath(); g.arc(p.x-p.vx*1.5,p.y-p.vy*1.5,p.r*0.8,0,7); g.fill(); });
    if(alive && t-t0 < 3200 && cv.isConnected) requestAnimationFrame(fr);
  })(t0);
}
function handTier(name){
  name = String(name||'');
  var k = -1; FE.CATS.forEach(function(c, i){ if(name.indexOf(c)===0) k = i; });
  if(/^Royal/.test(name)) k = 9;
  return k>=8 ? 3 : k>=6 ? 2 : k>=4 ? 1 : 0;
}
// idea #181: lifetime head-to-head records against the people you play, kept on this device
var RIVALS_LAST = '', RIVALS = (function(){ try{ return JSON.parse(localStorage.getItem('felt.rivals')||'{}')||{}; }catch(e){ return {}; } })();
function rivalTrack(room){
  if(room.game!=='poker' || room.phase!=='between' || !room.result) return;
  var me = mySeat(room); if(me<0) return;
  var ck = room.code+'-'+room.result.id; if(RIVALS_LAST===ck) return; RIVALS_LAST = ck;
  var d = FE.h2hDelta(room, me); if(!d) return;
  Object.keys(d).forEach(function(id){ var r = RIVALS[id] || (RIVALS[id] = {h:0, net:0}); r.h++; r.net += d[id].net; r.n = d[id].name; r.t = Date.now(); });
  var ids = Object.keys(RIVALS); if(ids.length>200){ ids.sort(function(a,b){ return (RIVALS[a].t||0)-(RIVALS[b].t||0); }); ids.slice(0, ids.length-200).forEach(function(id){ delete RIVALS[id]; }); }
  try{ localStorage.setItem('felt.rivals', JSON.stringify(RIVALS)); }catch(e){}
}
function rivalLine(id){
  var r = RIVALS[id]; if(!r || !r.h) return '';
  return '<span class="rival" title="Your all-time record against them, on this device">You vs them: <b class="'+(r.net>0?'up':r.net<0?'dn':'')+'">'+(r.net>0?'+':r.net<0?'−':'')+fmt(Math.abs(r.net))+'</b> over '+fmt(r.h)+' hand'+(r.h===1?'':'s')+'</span>';
}
function bigMoments(room){
  if(room.game!=='poker' || room.phase!=='between' || !room.result || room.result.uncontested) return;
  var R = room.result, ck = 'cine-'+room.code+'-'+R.id; if(SEEN[ck]!==undefined) return;
  since(ck);
  var w = pkWon(R)[0]; if(!w) return;
  var tier = handTier(w.handName), bb = room.settings.bigBlind||10, big = !room.sng && R.potTotal >= bb*60;
  if(!tier && !big) return;
  var who = room.seats[w.seat], nm = w.seat===mySeat(room) ? 'You' : (who ? seatLabel(who) : '');
  var title = tier ? String(w.handName).split(',')[0] : 'Monster pot';
  setTimeout(function(){ cinema(title, nm+' · +'+fmt(w.amount), Math.max(tier, big?1:0) + (big&&tier?1:0)); }, 900);
}
var ROLL = {};
function rollStacks(){
  var room = L.room; if(!room) return;
  document.querySelectorAll('#stage .seat[data-si] .stk').forEach(function(el){
    var i = el.closest('.seat').getAttribute('data-si'), s = room.seats[i]; if(!s) return;
    var k = room.code+'-'+s.id, target = s.stack, r = ROLL[k];
    if(!r){ ROLL[k] = {shown:target, target:target}; return; }
    if(r.target !== target){ r.from = r.shown; r.target = target; r.t0 = performance.now(); r.up = target > r.from;
      var pod = el.closest('.pod'); if(pod){ pod.classList.remove('gain','loss'); void pod.offsetWidth; pod.classList.add(r.up?'gain':'loss'); } }
    if(r.shown !== r.target){
      var p = Math.min(1, (performance.now()-r.t0)/900), e = 1-Math.pow(1-p,3);
      r.shown = p>=1 ? r.target : Math.round(r.from + (r.target-r.from)*e);
      el.textContent = fmt(r.shown);
      if(p<1) requestAnimationFrame(rollStacks);
    } else el.textContent = fmt(r.shown);
  });
}

/* ---------- the stage ---------- */
function renderStage(){
  var room = L.room; if(!room || !$('stage')) return;
  animLive = false;
  var html = (room.game==='poker' ? pokerStage(room) : room.game==='inbetween' ? ibStage(room) : bjStage(room)) + fxLayer(room);
  setHTML('stage', html);
  var stg = $('stage'); if(stg) stg.classList.toggle('spot', room.game==='poker' && room.phase==='hand' && !!room.runout);
  rollStacks(); bigMoments(room); rivalTrack(room); try{ bj3dSync(room); pk3dSync(room); ib3dSync(room); chips3dClass(); pk3dCards(room); bj3dCards(room); ib3dCards(room); }catch(e3){}
  if(typeof hud3d==='function') hud3d();
}

var REACTS = ['🔥','😂','😮','👏','😭','😤','🤑','🫡'];
var THROWS = [['rose','🌹'],['tomato','🍅'],['chip','🪙'],['beer','🍺'],['party','🎉'],['ice','🧊']];
function seatScreen(room, i){
  var me = mySeat(room), N = room.seats.length;
  if(room.game!=='blackjack'){ var v = me>=0 ? (i-me+N)%N : i; return pokerSeatPos(v, N); }
  return bjSeatPos(i, room);
}
// idea #187: players you mute (just for you, saved on this device): their chat, speech bubbles, reactions and throws are hidden
/* idea #54: private colour tags on other players, kept on this device only */
var PTAGS = [['station','Calling station','#2f7fd1'],['maniac','Maniac','#d64545'],['nit','Nit','#6f7680'],['shark','Shark','#8a4fd6'],['fish','Fish','#22a06b']];
function pTagOf(id){ var k = id && PREF.ptags && PREF.ptags[id]; return k ? PTAGS.filter(function(t){ return t[0]===k; })[0] || null : null; }
// MOD / OWNER over a moderator's name (Kason, Dec 17); the server only marks a device signed in to a moderator account
function modTagHTML(s){ return s && !s.bot && PROF[s.id] && PROF[s.id].mod ? '<i class="modtag">MOD / OWNER</i>' : ''; }
function pTagHTML(s){ if(!s || s.bot || s.id===MY_ID) return ''; var t = pTagOf(s.id); return t ? '<i class="ptag" style="background:'+t[2]+'" title="Your private note">'+t[1]+'</i>' : ''; }
document.addEventListener('change', function(e){
  var el = e.target; if(!el || !el.getAttribute || !el.hasAttribute('data-ptag')) return;
  var id = el.getAttribute('data-ptag'), v = el.value; PREF.ptags = PREF.ptags || {};
  if(v) PREF.ptags[id] = v; else delete PREF.ptags[id]; savePref(); render();
});
function isMuted(id){ return !!(id && PREF.muted && PREF.muted[id]); }
function fxLayer(room){
  var fx = room.fx||[], h = '', t = now();
  fx.forEach(function(f){
    if(Math.abs(t - f.at) > 20000) return;
    var fs = room.seats[f.from]; if(fs && isMuted(fs.id)) return;
    var from = seatScreen(room, f.from); if(!from) return;
    if(f.kind==='prop'){
      var ap = anim('fx-'+room.code+'-'+f.n, 'a-prop', 0, 2600);
      var pit = window.FELT_SHOP && FELT_SHOP.BY[f.p];
      if(ap.c && pit) h += '<div class="propfly'+ap.c+'" style="left:'+from.x+'%;top:'+from.y+'%;'+ap.s+'"><i>'+ICO.s_hand+'</i><b>'+esc(f.r || pit.name)+'</b></div>';
    } else if(f.kind==='rx'){
      var a = anim('fx-'+room.code+'-'+f.n, 'a-rx', 0, 2200);
      if(a.c) h += '<div class="rxfly'+a.c+'" style="left:'+from.x+'%;top:'+from.y+'%;'+a.s+'">'+esc(f.e)+'</div>';
    } else {
      var to = seatScreen(room, f.to); if(!to) return;
      var b = anim('fx-'+room.code+'-'+f.n, 'a-throw', 0, 2400, f.e==='🍅'?'splat':'chip');
      if(b.c) h += '<div class="throw'+b.c+'" style="left:'+from.x+'%;top:'+from.y+'%;--dx:'+((to.x-from.x)/100)+';--dy:'+((to.y-from.y)/100)+';'+b.s+'"><i>'+esc(f.e)+'</i></div>';
    }
  });
  return h ? '<div class="fxl">'+h+'</div>' : '';
}
function pushFx(f){
  act(function(cur, t){
    var i = FE.findSeatOf(cur, MY_ID); if(i<0) return {error:'Sit down to join the fun.'};
    f.from = i; f.at = t; f.n = (cur.actionSeq = (cur.actionSeq||0)+1);
    cur.fx = (cur.fx||[]).filter(function(x){ return t - x.at < 20000; }).slice(-10); cur.fx.push(f);
    return cur;
  }, ['fx', {f:{kind:f.kind, e:f.e, p:f.p, to:f.to}}]);
}
var lastFx = 0;
// what a prop does at a table, shown in a bubble over your seat for everyone
function propResult(id){
  var r = function(n){ return crypto.getRandomValues(new Uint32Array(1))[0] % n; };
  if(id==='p_coin') return 'Coin flip: '+(r(2)?'Tails':'Heads');
  if(id==='p_dice') { var a = 1+r(6), b = 1+r(6); return 'Rolled '+(a+b)+' ('+a+' and '+b+')'; }
  return {p_balloon:'Pop!', p_popper:'Pop! Party time', p_fan:'Fans the cards', p_sparkler:'Sparkle', p_trophy:'Champion!', p_rose:'A rose for you', p_foam:'We’re number one!', p_chicken:'SQUEEEAK', p_horn:'HONK!', p_bubbles:'Bubbles!', p_wand:'Abracadabra!', p_boombox:'Drop the beat!', p_rocket:'Boom!', p_moneygun:'Making it rain!', p_confetti:'Confetti!', p_umbrella:'Feeling lucky', p_globe:'Let it snow!', p_camera:'Say chips!', p_cake:'Make a wish!'}[id] || '';
}
function fxOk(){ var t = Date.now(); if(t-lastFx < 1200){ toast('Easy there!'); return false; } lastFx = t; return true; }
document.addEventListener('click', function(e){
  var rx = e.target.closest && e.target.closest('[data-rx]'); if(rx){ if(fxOk()) pushFx({kind:'rx', e:rx.getAttribute('data-rx')}); if(L.rxOpen && L.room){ L.rxOpen=false; renderDock(L.room); } return; }
  var pr = e.target.closest && e.target.closest('[data-prop]'); if(pr){ if(fxOk()) pushFx({kind:'prop', p:pr.getAttribute('data-prop'), r:propResult(pr.getAttribute('data-prop'))}); return; }
  var th = e.target.closest && e.target.closest('[data-throw]'); if(th){ var tgt=+th.getAttribute('data-to'); closeThrow(); if(fxOk()) pushFx({kind:'throw', e:th.getAttribute('data-throw'), to:tgt}); return; }
  var av = e.target.closest && e.target.closest('.overlay .seat .av');
  if(av && L.room && mySeat(L.room)>=0){
    var seat = av.closest('.seat'), idx = +seat.getAttribute('data-si');
    if(!isNaN(idx) && idx!==mySeat(L.room)){ openThrow(seat, idx); return; }
  }
  if(!(e.target.closest && e.target.closest('.throwmenu'))) closeThrow();
});
function openThrow(seat, idx){
  closeThrow();
  var m = document.createElement('div'); m.className='throwmenu'; m.id='throwmenu';
  m.innerHTML = THROWS.map(function(t){ return '<button data-throw="'+t[1]+'" data-to="'+idx+'" title="Throw a '+t[0]+'">'+t[1]+'</button>'; }).join('');
  var r = seat.getBoundingClientRect(); m.style.left = (r.left + r.width/2 + window.scrollX)+'px'; m.style.top = (r.top + window.scrollY - 8)+'px';
  document.body.appendChild(m);
}
function closeThrow(){ var m=document.getElementById('throwmenu'); if(m) m.remove(); }
function seatBubbles(room, s, idx){
  var h='';
  var la = s.lastAction;
  if(la && Math.abs(now()-la.at) < 30000){
    var a = anim('act-'+room.code+'-'+la.n, 'x', 0, 2600);
    if(a.c) h += '<div class="bubble" style="'+a.s+'">'+esc(la.text)+'</div>';
  }
  var sy = s.say;
  if(sy && Math.abs(now()-sy.at) < 30000 && !isMuted(s.id)){
    var b = anim('say-'+room.code+'-'+sy.n, 'x', 0, 2600);
    if(b.c) h += '<div class="bubble say" style="'+b.s+'">'+esc(sy.text)+'</div>';
  }
  return h;
}

function pokerStage(room){
  var N = room.seats.length, me = mySeat(room), handNo = room.handNumber, R = room.result;
  var center = {x:50, y:40};
  var h = '<div class="plane"><div class="rail"></div><div class="felt"><div class="mark">'+esc(look('mark'))+'</div></div>';
  // pot (collected chips)
  var betsOut = room.seats.reduce(function(a,s){ return a+(s?s.bet:0); },0);
  var collected = room.phase==='hand' ? room.pot - betsOut : 0;
  var potP = {x:50, y:24};
  if(room.phase==='hand' && room.pot>0){
    h += '<div class="pot'+(room.bomb?' bomb':'')+'">'+chipsHTML(collected, 32, 4)+'<div class="lbl">'+(room.bomb?'💣 Bomb pot ':'Pot ')+fmt(room.pot)+'</div></div>';
  }
  // board
  h += '<div class="board">';
  for(var c=0;c<5;c++){
    var bc = room.community && room.community[c];
    if(bc && room.phase!=='lobby' && (room.phase==='hand' || R)){
      var delay = c<3 ? c*140 : 0;
      var a = anim('bd-'+room.code+'-'+handNo+'-'+c, 'a-board', delay, 700, 'flip');
      var hl='', inBest = R && R.revealed && R.revealed.length && R.winners.length && bestHas(R, bc);
      if(R && R.revealed && R.revealed.length && !R.uncontested) hl = inBest ? ' hl' : ' dim';
      h += card(bc, {size:'md', cls:a.c+hl, style:a.s});
    } else h += ghost('md');
  }
  h += '</div>';
  if(room.phase==='hand' && !room.runout) h += '<div class="street">'+esc(room.bettingRound)+'</div>';
  if(room.phase==='hand' && room.runout) h += '<div class="street">All-in · running it out</div>';
  if(R && room.phase==='between'){
    var txt = pkWinText(room, R);
    h += '<div class="banner pkwin">'+esc(txt)+(R.why?'<small class="why">'+esc(R.why)+'</small>':'')+'</div>';
  }
  // bets, dealer button, flying chips (all on the plane)
  var dPos = null;
  for(var v=0; v<N; v++){
    var idx = me>=0 ? (me+v)%N : v, s = room.seats[idx];
    var sp = toPlane(pokerSeatPos(v,N)), bp = toward(sp, {x:50,y:45}, 0.42);
    if(s && s.bet>0 && room.phase==='hand'){
      var key = 'bet-'+room.code+'-'+handNo+'-'+room.bettingRound+'-'+idx+'-'+s.bet;
      var aa = anim(key, 'a-chipin', 0, 450, 'chip');
      var fx = (sp.x-bp.x)/100, fy = (sp.y-bp.y)/100;
      if(s.allIn && aa.c) aa.c = ' a-push';   // all-in: the whole tower slides across the line
      h += '<div class="betspot'+aa.c+(s.allIn?' allin':'')+'" style="left:'+bp.x+'%;top:'+bp.y+'%;--fx:'+fx+';--fy:'+fy+';'+aa.s+'">'+chipsHTML(s.bet, 30, s.allIn?4:3)+'<div class="amt">'+(s.allIn?'ALL IN · ':'')+fmt(s.bet)+'</div></div>';
    }
    if(idx===room.dealerSeat && room.phase!=='lobby'){ dPos = toward(sp, {x:50,y:45}, 0.24); dPos.x += 6; }
    // chips collected into the pot
    if(room.collect && room.collect.from && room.collect.from[idx] && handNo){
      var ck = 'col-'+room.code+'-'+handNo+'-'+room.collect.id;
      var el = since(ck, Object.keys(room.collect.from)[0]==String(idx)?'chips':null);
      if(el < 800){ animLive = true;
        h += '<div class="fly" style="left:'+potP.x+'%;top:'+potP.y+'%;--fx:'+((bp.x-potP.x)/100)+';--fy:'+((bp.y-potP.y)/100)+';animation-delay:'+Math.round(-el)+'ms">'+chipsHTML(room.collect.from[idx], 30, 2)+'</div>';
      }
    }
    // winnings fly to the winner
    if(R && room.phase==='between'){
      var win = R.winners.filter(function(w){ return w.seat===idx; })[0];
      if(win){
        var wk = 'win-'+room.code+'-'+handNo+'-'+idx;
        var we = since(wk, v===0||me<0?'chips':null, 600);
        var wd = 650;
        if(we < wd+900){ animLive = true;
          h += '<div class="flyw" style="left:'+bp.x+'%;top:'+bp.y+'%;--fx:'+((potP.x-bp.x)/100)+';--fy:'+((potP.y-bp.y)/100)+';animation-delay:'+Math.round(wd-we)+'ms;animation-duration:.85s">'+chipsHTML(win.amount, 32, 3)+'</div>';
        }
      }
    }
  }
  if(dPos){
    // the button glides from last hand's dealer to this one (spins in only on the first hand we see)
    var dp = DPREV[room.code]; if(!dp || dp.hand!==room.handNumber){ DPREV[room.code] = {hand:room.handNumber, pos:{x:dPos.x,y:dPos.y}, from: dp && dp.pos}; dp = DPREV[room.code]; }
    var slide = dp.from && (Math.abs(dp.from.x-dPos.x)+Math.abs(dp.from.y-dPos.y))>0.5;
    var da = anim('dbtn-'+room.code+'-'+room.handNumber, slide?'a-dslide':'a-dspin', 0, 900);
    h += '<div class="dbtn'+da.c+'" style="left:'+dPos.x+'%;top:'+dPos.y+'%;'+(slide?'--fx:'+((dp.from.x-dPos.x)/100)+';--fy:'+((dp.from.y-dPos.y)/100)+';':'')+da.s+'">D</div>';
  }
  h += '</div>'; // plane

  // seats (flat overlay)
  h += '<div class="overlay">';
  var dealOrder = [];
  if(room.phase!=='lobby'){ for(var k=1;k<=N;k++){ var ii=(room.dealerSeat+k)%N; if(room.seats[ii] && room.seats[ii].cards) dealOrder.push(ii); } }
  for(var v2=0; v2<N; v2++){
    var i2 = me>=0 ? (me+v2)%N : v2, s2 = room.seats[i2], p = pokerSeatPos(v2, N);
    if(!s2){
      h += '<div class="seat" style="left:'+p.x+'%;top:'+p.y+'%">';
      if(me<0 && CAN_WRITE) h += '<div class="empty" data-a="sit" data-i="'+i2+'">Sit here</div>';
      else if(me>=0 && !isComp(room)) h += '<div class="empty" data-a="addbot" data-i="'+i2+'">+ Bot</div>';
      else if(me>=0) h += '<div class="empty" style="cursor:default">Open seat</div>';
      else h += '<div class="empty" style="cursor:default">Open</div>';
      h += '</div>'; continue;
    }
    var isMe = i2===me, turn = room.phase==='hand' && !room.runout && room.turnSeat===i2;
    var isWin = R && room.phase==='between' && pkWon(R).some(function(w){ return w.seat===i2; });
    var out = (room.phase==='hand' && (!s2.inHand || s2.folded)) || s2.sittingOut;
    h += '<div data-si="'+i2+'" class="seat'+(isMe?' myseat':'')+(room.runout && !out ? ' live' : '')+(turn?' turn':'')+(out?' out':'')+(isWin?' win':'')+(s2.allIn&&room.phase==='hand'&&!s2.folded?' allin':'')+'" style="left:'+p.x+'%;top:'+p.y+'%">';
    h += seatBubbles(room, s2, i2);
    // hole cards
    var showHole = s2.cards && s2.inHand && !s2.folded && room.phase!=='lobby' && (room.phase==='hand' || room.phase==='between');
    h += '<div class="hole">';
    if(showHole){
      var faceUp = s2.shown || (isMe && !!R && room.phase==='between' && R.revealed && R.revealed.length);
      var di = dealOrder.indexOf(i2), np = dealOrder.length || 1;
      for(var ci=0; ci<2; ci++){
        var dk = 'deal-'+room.code+'-'+handNo+'-'+i2+'-'+ci, dl = (di + ci*np)*120;
        var fxv = (center.x-p.x)/100, fyv = (center.y-p.y)/100;
        var dealt = since(dk, 'card', dl) < dl+600;
        var cls='', sty='--fx:'+fxv+';--fy:'+fyv+';';
        if(dealt){ var a1 = anim(dk, faceUp?'a-deal':'a-dealdown', dl, 550); cls=a1.c; sty+=a1.s; }
        else if(faceUp && !isMe){ var a2 = anim('rev-'+room.code+'-'+handNo+'-'+i2, 'a-flip', ci*120, 600, ci===0?'flip':null); cls=a2.c; sty+=a2.s; }
        if(R && R.revealed && R.revealed.length && faceUp && !R.uncontested) cls += bestHas(R, s2.cards[ci]) && isWin ? ' hl' : (isWin?'':' dim');
        h += card(faceUp ? s2.cards[ci] : null, {down:!faceUp, cls:cls, style:sty});
      }
    } else if(s2.cards && s2.folded && room.phase==='hand'){
      // folded cards slide and spin into the muck instead of vanishing
      var mk = anim('muck-'+room.code+'-'+handNo+'-'+i2, 'a-muck', 0, 650);
      if(mk.c) for(var mc=0; mc<2; mc++) h += card(null, {down:true, cls:mk.c, style:'--fx:'+((center.x-p.x)/100)+';--fy:'+((center.y-p.y)/100)+';--mr:'+(mc?150:-130)+'deg;'+mk.s});
    }
    h += '</div>';
    h += '<div class="pod">'+(i2===chipLeader(room)?'<span class="crown" title="Chip leader">'+ICO.crown+'</span>':'')+avatar(s2, tellCls(s2))+'<div class="who">'+modTagHTML(s2)+'<div class="nm">'+(isMe?'You':esc(seatLabel(s2)))+'</div><div class="stk">'+fmt(s2.stack)+'</div></div>'+skillBadge(room, s2, i2);
    if(turn){ var te = turnElapsed(room), tot=turnTotal(room); if(!(s2.bot||s2.away)) h += '<div class="tbar"><i style="animation-duration:'+tot+'ms;animation-delay:'+Math.round(-te)+'ms"></i></div>'; }
    h += '</div>';
    if(isWin){ var wnA = pkWon(R).filter(function(w){ return w.seat===i2; }).reduce(function(a,w){ return a+(w.amount||0); }, 0), dl8 = anim('delta-'+room.code+'-'+handNo+'-'+i2, 'a-delta', 700, 2000); if(dl8.c && wnA>0) h += '<div class="delta'+dl8.c+'" style="'+dl8.s+'">+'+fmt(wnA)+'</div>'; }
    var tag = seatTag(room, s2, i2);
    if(tag) h += '<div class="tag">'+esc(tag)+'</div>';
    if(room.runout && room.runoutEq && room.runoutEq[i2]!=null) h += '<div class="eq"><i style="width:'+room.runoutEq[i2]+'%"></i><b>'+room.runoutEq[i2]+'%</b></div>';
    if(s2.bot && me<0 && CAN_WRITE && !isComp(room) && !s2.claimBy && !room.seats.some(function(x){ return x && x.claimBy===MY_ID; })) h += '<button class="claim" data-a="take" data-i="'+i2+'">Take this seat</button>';
    if(s2.bot && me>=0 && canHost(room, MY_ID) && room.phase!=='hand' && !isComp(room)) h += '<button class="claim" data-a="rmbot" data-i="'+i2+'" style="opacity:.75">Remove</button>';
    h += '</div>';
  }
  h += '</div>';
  return h;
}
function bestHas(R, c){
  var w = pkWon(R).map(function(x){ return x.seat; });
  return (R.revealed||[]).some(function(r){ return w.indexOf(r.seat)>=0 && r.best && r.best.some(function(b){ return FE.sameCard(b,c); }); });
}
function seatTag(room, s, i){
  if(s.claimBy) return 'Swapping in';
  if(s.leaveAfter) return 'Leaving';
  if(s.away) return 'Bot covering';
  if(s.sittingOut) return 'Sitting out';
  if(room.game==='poker'){
    if(room.phase==='hand' && !s.inHand) return 'Next hand';
    if(s.allIn && room.phase==='hand' && !s.folded) return 'All-in';
    if(room.phase==='hand' && s.folded) return 'Folded';
    if(s.stack<=0 && !s.inHand) return 'Busted';
    if(room.phase==='hand' && room.sbSeat===i) return 'SB';
    if(room.phase==='hand' && room.bbSeat===i) return 'BB';
    if(room.phase==='hand'){ var ps = posLabel(room, i); if(ps) return ps; }
  } else {
    if((room.phase==='playing'||room.phase==='dealer'||room.phase==='insure') && !(s.hands&&s.hands.length)) return 'Next round';
    if(room.phase==='insure' && s.ins) return s.ins.bet ? 'Insured' : 'No insurance';
    if(room.phase==='betting' && s.ready) return 'Ready';
  }
  if(room.hostId===s.id && !s.bot) return 'Host';
  return '';
}

// idea #58: stack-to-pot ratio after the flop, for you only: your effective stack (smaller of yours and the biggest live opponent's) over the pot
// side bets that just hit: yours first, else anyone's at the table
function bjSideWins(room, me){ var out = ''; room.seats.forEach(function(s, i){ if(!s || !s.side) return; ['pp','p3'].forEach(function(k){ var b = s.side[k]; if(b && b.pay && (i===me || !out)) out = (i===me ? '' : seatLabel(s)+': ')+FE.SIDE_NAME[b.kind]+' pays '+b.mult+' to 1'+(i===me ? ' · +'+fmt(b.pay-b.bet) : ''); }); }); return out; }
function sprTag(room){
  var me = mySeat(room), s = me>=0 && room.seats[me];
  if(!s || !s.inHand || s.folded || s.allIn || room.bettingRound==='preflop' || !(room.pot>0)) return '';
  var opp = 0; room.seats.forEach(function(z, j){ if(z && j!==me && z.inHand && !z.folded) opp = Math.max(opp, z.stack); });
  if(!opp) return '';
  var r = Math.min(s.stack, opp) / room.pot;
  return ' <span class="spr" title="Stack-to-pot ratio: your effective stack divided by the pot">· SPR '+(r>=10?Math.round(r):r.toFixed(1))+'</span>';
}
// table position for the current hand (idea #60): UTG, UTG+1, MP, HJ, CO, BTN. SB and BB are labelled above.
function posLabel(room, i){
  var n = room.seats.length, order = [];
  if(!(room.dealerSeat>=0)) return '';
  for(var k=1; k<=n; k++){ var j = (room.dealerSeat+k)%n, z = room.seats[j]; if(z && z.inHand) order.push(j); }   // SB, BB, UTG … BTN last
  var m = order.length, idx = order.indexOf(i);
  if(idx<0 || m<3) return '';
  if(idx===m-1) return 'BTN';
  if(idx<2) return '';
  var fromBtn = m-1-idx;
  if(fromBtn===1) return 'CO';
  if(fromBtn===2 && m>=6) return 'HJ';
  if(idx===2) return 'UTG';
  if(idx===3 && m>=8) return 'UTG+1';
  return 'MP';
}
function bjStage(room){
  var me = mySeat(room), rd = room.round, R = room.result;
  var h = '<div class="plane"><div class="rail"></div><div class="felt bj"><div class="bjarc"></div><div class="mark">BLACKJACK PAYS 3 TO 2 · DEALER STANDS ON ALL 17s</div></div>';
  // bets on the felt
  room.seats.forEach(function(s, i){
    if(!s) return;
    var sp = toPlane(bjSeatPos(i, room)), bp = toward(sp, {x:50,y:30}, 0.33);
    var amt = room.phase==='betting' ? (s.id===MY_ID && !s.bot ? myBet(room) : s.bjBet)*FE.boxesOf(room, s) : (s.hands||[]).reduce(function(a,hh){ return a + (room.phase==='settled'?0:hh.bet); },0);
    amt += room.phase==='betting' ? (s.bjSide||0) : (s.bust && room.phase!=='settled' ? s.bust.bet : 0);
    if(amt>0 && !(BJ3.on && i===me)){
      var aa = anim('bjbet-'+room.code+'-'+rd+'-'+i+'-'+amt, 'a-chipin', 0, 450, 'chip');
      h += '<div class="betspot'+aa.c+'" style="left:'+bp.x+'%;top:'+bp.y+'%;--fx:'+((sp.x-bp.x)/100)+';--fy:'+((sp.y-bp.y)/100)+';'+aa.s+'">'+chipsHTML(amt, 32, 3)+'<div class="amt">'+fmt(amt)+'</div></div>';
    }
    if(room.phase==='settled' && s.hands && s.hands.length){
      var pay = s.hands.reduce(function(a,hh){ return a+hh.payout; },0);
      if(pay>0){
        var we = since('bjwin-'+room.code+'-'+rd+'-'+i, 'chips', 300);
        if(we<1100){ animLive = true; } if(we<1100) h += '<div class="flyw" style="left:'+bp.x+'%;top:'+bp.y+'%;--fx:'+((50-bp.x)/100)+';--fy:'+((8-bp.y)/100)+';animation-delay:'+Math.round(300-we)+'ms;animation-duration:.85s">'+chipsHTML(pay, 32, 3)+'</div>';
      }
    }
  });
  h += '</div>';
  h += '<div class="overlay">';
  // shoe
  var shoeN = room.shoe?room.shoe.length:0; SHOEMAX[room.code] = Math.max(SHOEMAX[room.code]||0, shoeN);
  h += '<div class="shoe" title="Cards left in the shoe"><i style="--f:'+(SHOEMAX[room.code]?shoeN/SHOEMAX[room.code]:1).toFixed(2)+'"></i><b>'+shoeN+'</b></div>';
  // discard tray: the used cards pile up as the shoe empties
  h += '<div class="discard" title="Discard tray"><i style="--f:'+(SHOEMAX[room.code]?1-shoeN/SHOEMAX[room.code]:0).toFixed(2)+'"></i></div>';
  // dealer
  var players = room.seats.map(function(s,i){ return s && s.hands && s.hands.length ? i : -1; }).filter(function(i){ return i>=0; });
  var np = players.length;
  h += '<div class="dealer"><div class="hand" style="--w:56px">';
  if(room.dealer && room.dealer.cards.length && room.phase!=='betting' && room.phase!=='lobby'){
    room.dealer.cards.forEach(function(c, ci){
      var down = ci===1 && room.dealer.hole;
      var dl = ci<2 ? (ci*(np+1)+np)*170 : 0;
      var dk = 'bjd-'+room.code+'-'+rd+'-'+ci, cls='', sty='--fx:0.3;--fy:0;';
      var dealing = since(dk, 'card', dl) < dl+600;
      if(dealing){ var a = anim(dk, down?'a-dealdown':'a-deal', dl, 550); cls=a.c; sty+=a.s; }
      else if(ci===1 && !room.dealer.hole){ var a2 = anim('hole-'+room.code+'-'+rd, 'a-flip', 0, 600, 'flip'); cls=a2.c; sty+=a2.s; }
      h += card(down?null:c, {size:'md', down:down, cls:cls, style:sty});
    });
  } else { h += ghost('md') + ghost('md'); }
  h += '</div>';
  if(room.dealer && room.dealer.cards.length && room.phase!=='betting' && room.phase!=='lobby'){
    var dv = room.dealer.hole ? FE.bjValue([room.dealer.cards[0]]) : FE.bjValue(room.dealer.cards);
    var cls2 = !room.dealer.hole && dv.total>21 ? ' bust' : (!room.dealer.hole && FE.isBJ(room.dealer.cards) ? ' bj' : '');
    h += '<div class="total'+cls2+'">Dealer '+(cls2===' bj'?'Blackjack':dv.total>21?'busts '+dv.total:(dv.soft&&dv.total<21?(dv.total-10)+'/'+dv.total:dv.total))+'</div>';
  } else h += '<div class="total">Dealer</div>';
  h += '</div>';
  if(room.phase==='betting'){ h += '<div class="banner" style="top:38%;animation:none">Place your bets</div>'; }
  if(room.phase==='insure') h += '<div class="banner" style="top:38%;animation:none">The dealer shows an ace. Insurance?</div>';
  if(room.phase==='playing' && room.dealtAt){ var sw = since('bjsw-'+room.code+'-'+rd); if(sw>1700 && sw<5200){ var hit = bjSideWins(room, me); if(hit){ animLive = true; h += '<div class="banner" style="top:38%">'+esc(hit)+'</div>'; } } else if(sw<1700) animLive = true; }
  if(room.phase==='settled' && R){
    var mine = R.summary.filter(function(x){ return x.seat===me; })[0];
    var bt = R.dealerBJ ? 'Dealer has Blackjack' : (R.dealer>21 ? 'Dealer busts!' : 'Dealer stands on '+R.dealer);
    if(mine) bt += mine.net>0 ? ' · You win '+fmt(mine.net) : mine.net<0 ? ' · You lose '+fmt(-mine.net) : ' · Push';
    h += '<div class="banner" style="top:38%">'+esc(bt)+'</div>';
  }
  // seats
  var tags = '';   // each hand's total, pinned right beside its cards on the cloth (3D)
  room.seats.forEach(function(s, i){
    var p = bjSeatPos(i, room);
    if(!s){
      h += '<div class="seat" style="left:'+p.x+'%;top:'+p.y+'%">';
      if(me<0 && CAN_WRITE) h += '<div class="empty" data-a="sit" data-i="'+i+'">Sit here</div>';
      else if(me>=0 && !isComp(room)) h += '<div class="empty" data-a="addbot" data-i="'+i+'">+ Bot</div>';
      else if(me>=0) h += '<div class="empty" style="cursor:default">Open seat</div>';
      else h += '<div class="empty" style="cursor:default">Open</div>';
      h += '</div>'; return;
    }
    var isMe = i===me, turn = room.phase==='playing' && room.turn.seat===i;
    var won = room.phase==='settled' && R && R.summary.some(function(x){ return x.seat===i && x.net>0; });
    var hot = s.stats && s.stats.streak>=3;   // idea #92: gold flame after 3 winning rounds in a row
    h += '<div data-si="'+i+'" class="seat'+(turn?' turn':'')+(won?' win':'')+(hot?' hot':'')+(s.sittingOut?' out':'')+(isMe?' mine':'')+'" style="left:'+p.x+'%;top:'+p.y+'%"'+(hot?' title="'+s.stats.streak+' wins in a row"':'')+'>';
    h += seatBubbles(room, s, i);
    if(hot) h += '<div class="hotbadge">🔥 '+s.stats.streak+'</div>';
    if(s.hands && s.hands.length && room.phase!=='betting'){
      var pi = players.indexOf(i);
      h += '<div class="bjhands">';
      s.hands.forEach(function(hd, hi){
        var cur = turn && room.turn.hand===hi;
        h += '<div class="bjhand'+(cur?' cur':'')+'"><div class="hand" style="--w:'+(isTall()?30:40)+'px">';
        hd.cards.forEach(function(c, ci){
          var dl = (ci<2 && hi===0 && !hd.split) ? (ci*(np+1)+pi)*170 : 0;
          var a = anim('bjc-'+room.code+'-'+rd+'-'+i+'-'+hi+'-'+ci+'-'+c.r+c.s, 'a-deal', dl, 550, 'card');
          var fxv=(50-p.x)/100, fyv=(13-p.y)/100;
          h += card(c, {cls:a.c, style:'--w:'+(isTall()?30:40)+'px;--fx:'+fxv+';--fy:'+fyv+';'+a.s});
        });
        h += '</div>';
        var v = FE.bjValue(hd.cards), lab = v.soft && v.total<21 ? (v.total-10)+'/'+v.total : String(v.total), tcls='';
        if(hd.result==='bust'){ lab='Bust '+v.total; tcls=' bust'; }
        else if(hd.result==='surr'){ lab='Gave up half'; tcls=' bust'; }
        else if(hd.bj && !hd.split){ lab='Blackjack'; tcls=' bj'; }
        if(room.phase==='settled'){
          if(hd.result==='win'){ lab += ' · Win'; tcls=' win'; }
          else if(hd.result==='bj'){ lab='Blackjack · 3:2'; tcls=' bj'; }
          else if(hd.result==='push') lab += ' · Push';
          else if(hd.result==='lose'){ lab += ' · Lose'; tcls=' bust'; }
        }
        if(hd.doubled) lab += ' ×2';
        var q3 = bjSpot(room, i, s.hands.length), r3 = q3.R0-0.2*q3.sc-0.09, of3 = q3.off(hi);
        tags += '<div class="total bjtag'+tcls+(cur?' cur':'')+(isMe?' me':'')+'" data-lx="'+(Math.cos(q3.a)*r3+q3.ux*of3).toFixed(3)+'" data-lz="'+(Math.sin(q3.a)*r3+q3.uz*of3).toFixed(3)+'">'+esc(lab)+'</div>';
        h += '<div class="total'+tcls+'">'+esc(lab)+'</div></div>';
      });
      h += '</div>';
    }
    h += '<div class="pod">'+avatar(s)+'<div class="who">'+modTagHTML(s)+'<div class="nm">'+(isMe?'You':esc(seatLabel(s)))+'</div>'+pTagHTML(s)+'<div class="stk">'+fmt(s.stack)+'</div></div>'+skillBadge(room, s, i);
    if(turn && !(s.bot||s.away)){ var te=turnElapsed(room), tot=(room.settings.turnSeconds||30)*1000; h += '<div class="tbar"><i style="animation-duration:'+tot+'ms;animation-delay:'+Math.round(-te)+'ms"></i></div>'; }
    h += '</div>';
    var tag = seatTag(room, s, i); if(tag) h += '<div class="tag">'+esc(tag)+'</div>';
    if(s.bot && me<0 && CAN_WRITE && !isComp(room) && !s.claimBy && !room.seats.some(function(x){ return x && x.claimBy===MY_ID; })) h += '<button class="claim" data-a="take" data-i="'+i+'">Take this seat</button>';
    if(s.bot && me>=0 && canHost(room, MY_ID) && !isComp(room) && (room.phase==='betting'||room.phase==='settled'||room.phase==='lobby')) h += '<button class="claim" data-a="rmbot" data-i="'+i+'" style="opacity:.75">Remove</button>';
    h += '</div>';
  });
  h += tags;
  h += '</div>';
  return h;
}

/* ---------- dock ---------- */
var eqCache = {key:'', val:null};
// stack-to-pot ratio after the flop (idea #58): effective stack over the pot, one decimal under 10
function mySPR(room, i){ var s=room.seats[i]; if(!s || !(room.community||[]).length || !(room.pot>0)) return null;
  var big=0; FE.liveIdx(room).forEach(function(j){ if(j!==i && room.seats[j]) big=Math.max(big, room.seats[j].stack||0); });
  var eff=Math.min(s.stack||0, big); if(eff<=0) return null; var r=eff/room.pot; return r<10 ? (Math.round(r*10)/10).toFixed(1) : String(Math.round(r)); }
var outsCache = {key:'', val:null};
function myOuts(room, i){ var s = room.seats[i]; if(!s.cards || !FE.outsHelp) return null; var key = room.handNumber+'|'+room.community.map(FE.cardStr).join()+'|'+s.cards.map(FE.cardStr).join(); if(outsCache.key!==key) outsCache = {key:key, val:FE.outsHelp(s.cards, room.community)}; return outsCache.val; }
function myEquity(room, i){
  var s = room.seats[i]; if(!s.cards) return null;
  var nOpp = FE.liveIdx(room).length - 1; if(nOpp<1) return null;
  var key = room.handNumber+'|'+room.community.length+'|'+nOpp+'|'+s.cards.map(FE.cardStr).join();
  if(eqCache.key!==key){ eqCache = {key:key, val:FE.equityVsRandom(s.cards, room.community, Math.min(nOpp,6), 1500)}; }
  return eqCache.val;
}
/* ---------- things to do while you wait (all local to this device) ---------- */
var TOY = PREF.toy || {streak:0, best:0, hits:0, tries:0, riffles:0};
var GUESS = null, RABBIT = null;
function saveToy(){ PREF.toy = TOY; try{ localStorage.setItem('felt-prefs', JSON.stringify(PREF)); }catch(e){} }
function judgeGuess(win){
  TOY.tries++; if(win){ TOY.hits++; TOY.streak++; TOY.best = Math.max(TOY.best, TOY.streak); sound('chip'); toast((TOY.streak>=3?'🔥 ':'✅ ')+'Called it! Streak '+TOY.streak); }
  else { if(TOY.streak>=2) toast('❌ Streak of '+TOY.streak+' ends. Best: '+TOY.best); else toast('❌ Not this time'); TOY.streak = 0; }
  saveToy(); GUESS = null;
}
function rabbitCards(room){
  if(!room.deck || !room.community) return [];
  var d = room.deck.slice(), c = room.community.slice(), out = [];
  while(c.length<5 && d.length>1){ d.pop(); if(!c.length){ var a=[d.pop(),d.pop(),d.pop()]; c=c.concat(a); out=out.concat(a); } else { var x=d.pop(); c.push(x); out.push(x); } }
  return out;
}
function renderToys(room){
  var el = $('toys'); if(!el) return;
  if(!room){ setHTML('toys',''); return; }
  var me = mySeat(room), s = me>=0 ? room.seats[me] : null, h = '';
  // settle a pending guess
  if(GUESS && GUESS.code===room.code){
    if(GUESS.kind==='color'){
      if(room.handNumber!==GUESS.hand || room.phase!=='hand'){ GUESS = null; }
      else if(room.community.length>GUESS.n){ var c = room.community[GUESS.n]; judgeGuess((c.s==='h'||c.s==='d') === (GUESS.pick==='red')); }
    } else if(GUESS.kind==='bust'){
      if(room.round!==GUESS.round) GUESS = null;
      else if(room.phase==='settled'){ judgeGuess((FE.bjValue(room.dealer.cards).total>21) === (GUESS.pick==='yes')); }
    }
  }
  if(RABBIT && (RABBIT.code!==room.code || RABBIT.hand!==room.handNumber || room.phase!=='between')) RABBIT = null;
  // chip stack you can riffle

  if(room.game==='poker'){
    var waiting = room.phase==='hand' && (!s || !s.inHand || s.folded) && !room.runout && room.community.length<5;
    if(waiting){
      var pend = GUESS && GUESS.kind==='color' && GUESS.hand===room.handNumber;
      h += '<div class="toy guess"><b>Next card?</b>'+(pend ? '<span class="gpick">You said '+(GUESS.pick==='red'?'♥♦ red':'♠♣ black')+'…</span>' : '<button data-toy="g-red" class="gred">♥♦ Red</button><button data-toy="g-black" class="gblack">♠♣ Black</button>')+'<small>Streak '+TOY.streak+' · best '+TOY.best+'</small></div>';
    }
    if(room.phase==='between' && room.community && room.community.length<5 && room.deck && room.deck.length>5){
      if(RABBIT) h += '<div class="toy rabbit"><b>Would have come</b><span class="rcards">'+rabbitCards(room).map(function(c){ return card(c,{size:'sm'}); }).join('')+'</span></div>';
      else h += '<button class="toy rabbitbtn" data-toy="rabbit">'+ICO.eye+' Rabbit hunt<small>See the cards that didn’t come</small></button>';
    }
  } else {
    var bjWait = room.phase==='playing' && (!s || !room.turn || room.turn.seat!==me);
    if(bjWait){
      var pb = GUESS && GUESS.kind==='bust' && GUESS.round===room.round;
      h += '<div class="toy guess"><b>Dealer busts?</b>'+(pb ? '<span class="gpick">You said '+(GUESS.pick==='yes'?'bust':'no bust')+'…</span>' : '<button data-toy="b-yes" class="gred">Bust</button><button data-toy="b-no" class="gblack">No bust</button>')+'<small>Streak '+TOY.streak+' · best '+TOY.best+'</small></div>';
    }
  }
  setHTML('toys', h);
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-toy]'); if(!t) return;
  var k = t.getAttribute('data-toy'), room = L.room; if(!room) return;
  if(k==='riffle'){
    var st = t.querySelector('.fstack'); st.classList.remove('go'); void st.offsetWidth; st.classList.add('go');
    sound('chip'); setTimeout(function(){ sound('chip'); }, 160); setTimeout(function(){ sound('chip'); }, 320);
    TOY.riffles++; if(TOY.riffles===25 || TOY.riffles===100) toast('🎰 '+TOY.riffles+' riffles. Smooth hands!'); saveToy(); return;
  }
  if(k==='g-red' || k==='g-black'){ GUESS = {kind:'color', code:room.code, hand:room.handNumber, n:room.community.length, pick:k==='g-red'?'red':'black'}; sound('chip'); renderToys(room); return; }
  if(k==='b-yes' || k==='b-no'){ GUESS = {kind:'bust', code:room.code, round:room.round, pick:k==='b-yes'?'yes':'no'}; sound('chip'); renderToys(room); return; }
  if(k==='rabbit'){ RABBIT = {code:room.code, hand:room.handNumber}; sound('flip'); renderToys(room); return; }
});
function renderDock(room){
  setHTML('dock', room.game==='poker' ? pokerDock(room) : room.game==='inbetween' ? ibDock(room) : bjDock(room));
  var sl = $('raiseSl'); if(sl) sl.value = L.raise;
}
function lobbyPanel(room, me){
  if(isComp(room)){
    if(me>=0) return '<div class="wait">Shuffling up… the first hand deals in a moment.</div>';
    var hc = '<div class="resbox"><h3>Shuffling up…</h3><div class="wait">The first hand deals in a moment.</div>';
    if(me<0 && CAN_WRITE) hc += '<button class="btn gold wide" data-a="compsit">Buy in and sit down</button>';
    return hc + '</div>';
  }
  var h = '<div class="resbox"><h3>Table #'+esc(room.code)+' is open</h3>';
  h += '<div class="wait" style="justify-content:flex-start;text-align:left">Send friends the code <b style="color:var(--gold2);letter-spacing:.2em">'+esc(room.code)+'</b> or the link. They’ll land right at this table'+(isComp(room)?' and buy in from their bank.':', and can take over a bot’s seat any time.')+'</div>';
  h += '<div class="row" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">';
  h += '<button class="btn ghost" data-a="copy">Copy invite link</button>';
  if(me<0 && CAN_WRITE && isComp(room)) h += '<button class="btn gold" style="flex:1" data-a="compsit">Buy in and sit down</button>';
  if(me>=0 && !isComp(room)) h += '<button class="btn ghost" data-a="fill">Fill with bots</button>';
  var n = room.seats.filter(Boolean).length;
  if(me>=0) h += '<button class="btn gold" style="flex:1" data-a="start" '+(n<2&&room.game!=='blackjack'?'disabled':'')+'>'+(room.game==='poker'?'Deal the first hand':room.game==='inbetween'?'Collect antes and deal':'Start dealing')+'</button>';
  h += '</div>';
  if(n<2 && room.game!=='blackjack') h += '<div class="wait">Add a bot or wait for a friend: this game needs two players.</div>';
  h += '</div>';
  return h;
}
/* a sit-and-go: blinds, who is left and the prizes, and where you finished */
function sngRow(room, me){
  var G = room.sng, s = room.seats[me], pz = function(p){ return fmt(FE.sngPrize(room, p)); };
  if(!G.n) return '<div class="pre"><span class="sngline">'+room.seats.filter(Boolean).length+' of '+FE.SNG.seats+' seated. Starts when it fills up.</span></div>';
  if(s.out && !(room.phase==='hand' && s.inHand && !s.folded)){
    var pr = FE.sngPrize(room, s.out), nth = ['','1st','2nd','3rd'][s.out] || s.out+'th';
    if(s.out===1){ var ck = 'sng-'+room.code; if(SEEN[ck]===undefined){ since(ck); sound('win', 300); setTimeout(confetti, 300); } }
    return '<div class="resbox sngend"><h3>'+(s.out===1 ? '🏆 You won the tournament!' : 'You finished '+nth+' of '+G.n)+'</h3><div class="wait" style="justify-content:flex-start">'+(pr ? '+'+fmt(pr)+' chips, already in your bank.' : 'Top two get paid. '+(G.done?'':'You can stay and watch.'))+'</div>'+(typeof prkHTML==='function' && CP.me && CP.prk ? prkHTML(CP.prk.prk-CP.prk.was) : '')+'<button class="btn gold wide" data-a="leavefree">Back to the casino</button></div>';
  }
  var up = FE.SNG.every - ((room.handNumber||1)-1)%FE.SNG.every - (room.phase==='hand'?0:1), left = FE.sngAlive(room).length;
  return '<div class="pre"><span class="sngline"><b>'+left+'</b> of '+G.n+' left · blinds go up '+(up<=0?'next hand':'in '+up+' hand'+(up>1?'s':''))+' · 1st <b>'+pz(1)+'</b>, 2nd <b>'+pz(2)+'</b></span></div>';
}
function utilRow(room, me){
  if(me<0) return '';
  if(room.sng) return sngRow(room, me);
  var s = room.seats[me], h = '<div class="pre">';
  var low = room.game==='poker' ? s.stack < room.settings.bigBlind : room.game==='inbetween' ? s.stack < room.settings.ante : s.stack < room.settings.minBet;
  if(low && !(room.game==='poker' && room.phase==='hand' && s.inHand && !s.folded)){
    if(isComp(room)){ var ob = Math.min(room.settings.maxBuy, s.orig || room.settings.maxBuy); h += '<button class="btn gold" data-a="comprebuy">Re-buy '+fmt(ob)+'</button><button class="btn ghost" data-a="topup">Other amount</button><button class="btn ghost" data-c="slots">Slots</button>'; }
    else if(room.settings.rebuys===false) h += '<span class="outmsg">You’re out of chips. Re-buys are off, so you’re watching now.</span>';
    else h += '<button class="btn gold" data-a="rebuy">Re-buy '+fmt(room.settings.startingStack)+'</button>';
  }
  var alive = room.seats.filter(function(x){ return x && x.stack >= (room.game==='poker'?1:room.game==='inbetween'?FE.ibAnteNow(room):room.settings.minBet); });
  var seated = room.seats.filter(function(x){ return x; }).length;
  if(room.settings.rebuys===false && !isComp(room) && seated>=2 && alive.length===1 && ['hand','playing','dealer','turn','reveal'].indexOf(room.phase)<0){
    h += '<span class="outmsg win">🏆 '+esc(alive[0].id===MY_ID?'You win the table!':seatLabel(alive[0])+' wins the table!')+(room.survivor && room.survivor.id===alive[0].id ? ' +'+fmt(room.survivor.won)+' jackpot' : '')+'</span>';
    if(canHost(room, MY_ID) && !isComp(room)) h += '<button class="btn gold" data-a="restack">New game</button>';
  }
  if(isComp(room) && !low && s.stack < room.settings.maxBuy && !(room.game==='poker' && room.phase==='hand' && s.inHand)) h += '<button class="ibtn" data-a="topup">+ Chips</button>';
  h += '<button class="ibtn" data-a="sitout">'+(s.sittingOut?'Sit back in':'Sit out')+'</button>';
  if(!isComp(room)){   // idea #188: table votes
    var pl = FE.pollOpen(room, now()), humans = room.seats.filter(function(x){ return x && !x.bot; }).length;
    if(pl){ var mine = pl.yes.indexOf(MY_ID)>=0 ? 'y' : pl.no.indexOf(MY_ID)>=0 ? 'n' : '';
      h += '<span class="pollrow"><b>'+esc(pl.q)+'</b> '+pl.yes.length+' yes · '+pl.no.length+' no of '+humans+' <button class="ibtn'+(mine==='y'?' on':'')+'" data-a="pollyes">Yes</button><button class="ibtn'+(mine==='n'?' on':'')+'" data-a="pollno">No</button></span>'; }
    else if(humans>=2) h += '<button class="ibtn" data-a="pollmenu">Start a vote</button>';
  }
  var hp = typeof CP!=='undefined' && CP.me && CP.me.look && CP.me.look.hand, hit = hp && window.FELT_SHOP && FELT_SHOP.BY[hp];
  h += '<div class="reacts'+(L.rxOpen?' open':'')+'"><button class="rx rxtog" data-a="rxtog" aria-expanded="'+(L.rxOpen?'true':'false')+'">'+(L.rxOpen?'Close':'React')+'</button>'+(hit?'<button class="rx rxprop" data-prop="'+esc(hp)+'" title="'+esc(hit.verb||hit.name)+'" aria-label="'+esc(hit.verb||hit.name)+'">'+ICO.s_hand+'</button>':'')+REACTS.map(function(r){ return '<button class="rx" data-rx="'+r+'" aria-label="React '+r+'">'+r+'</button>'; }).join('')+'</div>';
  h += '</div>';
  return h;
}
function pokerDock(room){
  var me = mySeat(room), h = '';
  var claimed = room.seats.filter(function(s){ return s && s.claimBy===MY_ID; })[0];
  if(room.phase==='lobby') return lobbyPanel(room, me) + utilRow(room, me);
  if(me<0){
    if(claimed) return '<div class="wait">You’re taking over '+esc(claimed.botName)+'’s seat as soon as this hand ends.</div>';
    var hasEmpty = FE.firstEmpty(room)>=0, hasBot = room.seats.some(function(s){ return s && s.bot; });
    h += '<div class="wait">You’re watching. '+(hasEmpty?'Tap an open seat to sit down':'')+(hasEmpty&&hasBot?', or ':'')+(hasBot?'take over a bot’s seat':'')+(!hasEmpty&&!hasBot?'The table is full of players right now.':'')+'.</div>';
    if(CAN_WRITE && isComp(room) && (hasEmpty||hasBot)) h += '<button class="btn gold" data-a="compsit" style="align-self:center">Buy in and sit down</button>';
    else if(CAN_WRITE && !isComp(room) && (hasEmpty||hasBot)) h += '<button class="btn gold" data-a="autoseat" style="align-self:center">Join the game</button>';
    return h;
  }
  var s = room.seats[me];
  if(s.away){
    return '<div class="resbox"><h3>A bot is playing your seat</h3><div class="wait" style="justify-content:flex-start">We stepped in after you went quiet. Your chips are safe.</div><button class="btn gold wide" data-a="back">I’m back</button></div>';
  }
  if(room.sng && s.out && !(room.phase==='hand' && s.inHand && !s.folded)) return sngRow(room, me);   // out: one clear box, the table goes on behind it
  if(pkSlim(room)) return pkBar(room, me) + utilRow(room, me);
  // my cards & odds
  var inHand = room.phase!=='lobby' && s.cards && s.inHand && (room.phase==='hand' || room.phase==='between');
  if(inHand){
    var hid = !!PREF.hidecards;
    h += '<div class="me"><div class="myhand'+(s.cards.length>2?' n4':'')+(hid?' hidden':'')+'" data-a="peek" title="'+(hid?'Show my cards':'Hide my cards')+'">';
    s.cards.forEach(function(c, ci){
      var a = anim('my-'+room.code+'-'+room.handNumber+'-'+ci, 'a-flip', 500+ci*160, 600);
      h += card(c, {size:'lg', down:hid, cls:a.c+(s.folded?' dim':''), style:a.s});
    });
    h += '<button class="peekbtn" data-a="peek" type="button">'+(hid?'Show cards':'Hide cards')+'</button></div>';
    if(hid){ h += '<div class="meter hidden-note"><div class="row"><span>Cards hidden</span><b>Tap them to look</b></div></div>'; }
    else if(!s.folded){
      var sc = FE.handVal(s.cards, room.community||[]);
      var nm = (room.community||[]).length ? FE.handName(sc) : preflopName(s.cards);
      h += '<div class="meter"><div class="row mystk"><span>Your stack</span><b>'+fmt(s.stack)+'</b></div><div class="row"><span>Your hand</span><b>'+esc(nm)+'</b></div>';
      if(PREF.odds && room.phase==='hand'){
        var eq = myEquity(room, me);
        if(eq!=null){
          var nOpp = FE.liveIdx(room).length-1;
          h += '<div class="bar" title="Chance to win against '+nOpp+' random hand'+(nOpp>1?'s':'')+'"><i style="width:'+Math.round(eq*100)+'%"></i></div><div class="row" style="margin-top:4px"><span>Win odds vs '+nOpp+' opponent'+(nOpp>1?'s':'')+'</span><b>'+Math.round(eq*100)+'%</b></div>';
          var oh = myOuts(room, me); if(oh) h += '<div class="row" title="Cards left that give you '+oh.kind+' (not counting ones that only help the board)"><span>Outs to '+oh.kind+': '+oh.outs+'</span><b>'+Math.round(oh.pct*100)+'% by the river</b></div>';
          if(room.turnSeat===me){ var Lg=FE.legal(room, me); if(Lg && Lg.toCall>0){ var po = Lg.toCall/(room.pot+Lg.toCall); h += '<div class="row"><span>Pot odds to call</span><b>'+Math.round(po*100)+'%</b></div>'; } }
          var sp = mySPR(room, me); if(sp) h += '<div class="row" title="Effective stack (the smaller of yours and the biggest live opponent\'s) divided by the pot. Under 3, top pair is usually worth all your chips; over 10, play more carefully."><span>Stack to pot (SPR)</span><b>'+sp+'</b></div>';
        }
      }
      h += '</div>';
    } else h += '<div class="meter"><div class="row"><span>You folded</span><b>Next hand soon</b></div></div>';
    h += '</div>';
  }
  if(room.phase==='hand'){
    if(room.turnSeat===me && !room.runout){
      h += actionBar(room, me);
    } else if(s.inHand && !s.folded && !s.allIn && !room.runout){
      var who = room.seats[room.turnSeat];
      h += '<div class="wait">Waiting on '+esc(seatLabel(who))+'…</div>';
      var Lp = room.currentBet - s.bet;
      h += '<div class="pre">';
      h += preBox('cf', Lp>0 ? 'Fold' : 'Check / Fold');
      if(Lp<=0) h += preBox('check', 'Check');
      h += preBox('call', Lp>0 ? 'Call '+fmt(Math.min(Lp, s.stack)) : 'Call any');
      h += '</div>';
    } else if(room.runout){
      h += '<div class="wait">All-in! Running out the board…</div>';
    } else if(!s.inHand){
      h += '<div class="wait">You’re in from the next hand.</div>';
    }
  } else if(room.phase==='between' && room.result){
    h += resultBox(room, me);
  }
  var u = utilRow(room, me), hb = P3.on && !P3.bad ? '<button class="btn ghost" data-a="bjbtns">Hide buttons</button>' : '';
  h += u.slice(-6)==='</div>' ? u.slice(0, -6) + hb + '</div>' : u + hb;
  return h;
}
function preflopName(c){
  if(c.length>2) return preflopName(FE.bestPair(c));
  var a=c[0], b=c[1], hi=Math.max(a.r,b.r), lo=Math.min(a.r,b.r);
  if(a.r===b.r) return 'Pocket '+FE.handName(FE.eval7(c)).replace('Pair of ','');
  return RL[hi]+RL[lo]+(a.s===b.s?' suited':' offsuit');
}
function preBox(v, label){ return '<label><input type="checkbox" data-pre="'+v+'"'+(L.pre===v?' checked':'')+'> '+esc(label)+'</label>'; }
function actionBar(room, me){
  var Lg = FE.legal(room, me); if(!Lg) return '';
  var s = room.seats[me];
  if(!L.raise || L.raise<Lg.minTo || L.raise>Lg.maxTo || L.raiseTurn!==room.turnId){ L.raise = Lg.minTo; L.raiseTurn = room.turnId; }
  var a = anim('myturn-'+room.code+'-'+room.turnId, 'x', 0, 10, 'turn');
  var h = '<div class="acts"><div class="row">';
  if(Lg.aof){   // idea #11: all-in or fold table
    h += '<button class="btn b-fold" data-a="fold">Fold<span class="kbd">F</span></button>';
    if(Lg.canCheck) h += '<button class="btn b-check" data-a="check">Check<span class="kbd">C</span></button>';
    else if(Lg.canCall) h += '<button class="btn b-call" data-a="call">'+(Lg.toCall>=s.stack?'Call all-in ':'Call ')+fmt(Lg.toCall)+'<span class="kbd">C</span></button>';
    if(Lg.canRaise) h += '<button class="btn b-raise" data-a="aofshove">All-in '+fmt(Lg.maxTo)+'<span class="kbd">R</span></button>';
    return h + '</div><div class="wait" style="min-height:0;font-size:12px">All-in or fold table</div></div>';
  }
  h += '<button class="btn b-fold" data-a="fold">Fold<span class="kbd">F</span></button>';
  h += Lg.canCheck ? '<button class="btn b-check" data-a="check">Check<span class="kbd">C</span></button>' : '<button class="btn b-call" data-a="call">'+(Lg.toCall>=s.stack?'All-in ':'Call ')+fmt(Lg.toCall)+'<span class="kbd">C</span></button>';
  if(Lg.canRaise) h += '<button class="btn b-raise" data-a="raise" id="raiseBtn">'+raiseLabel(room, Lg)+'<span class="kbd">R</span></button>';
  h += '</div>';
  if((s.tbank==null?40:s.tbank) >= 10 && !(room.turnExtra && room.turnExtra.id===room.turnId)) h += '<button class="tbk" data-a="tbank" id="tbkBtn" hidden>+'+Math.min(20, s.tbank==null?40:s.tbank)+'s time bank</button>';
  if(Lg.canRaise && Lg.maxTo>Lg.minTo){
    h += '<div class="slider"><input type="range" id="raiseSl" min="'+Lg.minTo+'" max="'+Lg.maxTo+'" step="1" value="'+L.raise+'" aria-label="Raise amount"><div class="v" id="raiseV">'+fmt(L.raise)+'</div>'+grabHTML('raise')+'</div>';
    h += '<div class="quick"><button data-q="min">Min</button><button data-q="half">½ Pot</button><button data-q="3q">¾ Pot</button><button data-q="pot">Pot</button>'+(Lg.maxTo >= s.bet+s.stack ? '<button data-q="max">All-in</button>' : '')+'</div>';
  }
  h += '</div>';
  return h;
}
function raiseLabel(room, Lg){ var me = mySeat(room), all = me<0 || Lg.maxTo >= room.seats[me].bet+room.seats[me].stack; return L.raise>=Lg.maxTo ? (all ? 'All-in ' : 'Pot ')+fmt(Lg.maxTo) : (Lg.isBet?'Bet ':'Raise to ')+fmt(L.raise); }
// who really won: a bet nobody called comes back to its owner, and that isn't a win
function pkWon(R){
  if(R.uncontested || !R.pots) return R.winners;
  var back = {}, real = {}; R.pots.forEach(function(p){ p.winners.forEach(function(i){ if(p.label==='Returned') back[i] = (back[i]||0)+p.amount; else real[i] = 1; }); });
  var W = R.winners.filter(function(w){ return real[w.seat]; }).map(function(w){ return {seat:w.seat, handName:w.handName, amount:w.amount-(back[w.seat]||0)}; });
  return W.length ? W : R.winners;
}
function pkWinText(room, R){
  var W = pkWon(R), me = mySeat(room), nm = function(w){ return w.seat===me ? 'You' : seatLabel(room.seats[w.seat]); }, won = function(w){ return nm(w)+(w.seat===me ? ' win ' : ' wins ')+fmt(w.amount); };
  if(W.length>1) return (R.pots||[]).some(function(p){ return p.label!=='Returned' && p.winners.length>1; }) ? 'Split pot · '+W.map(nm).join(' & ') : W.map(won).join(' · ');
  return won(W[0])+(R.uncontested?'':' · '+W[0].handName);
}
function resultBox(room, me){
  // the winner line leads the box (seated 3D view hides the floating banner, which sat on top of this box)
  var R = room.result, h = '<div class="resbox"><div class="rshand">Hand #'+room.handNumber+'</div><h3>'+esc(pkWinText(room, R))+'</h3>';
  (R.pots||[]).forEach(function(p){
    if(p.label==='Returned') return;
    h += '<div class="resrow"><span>'+esc(p.label)+' · '+fmt(p.amount)+'<br><span style="color:var(--dim);font-size:12px">'+esc(p.handName)+'</span></span><span class="plus">'+esc(p.winners.map(function(w){ return seatLabel(room.seats[w]); }).join(' & '))+'</span></div>';
  });
  if(R.revealed && R.revealed.length>1){
    R.revealed.forEach(function(r){
      var s = room.seats[r.seat]; if(!s) return;
      h += '<div class="resrow"><span style="display:flex;gap:4px;align-items:center">'+r.cards.map(function(c){ return card(c,{size:'sm'}); }).join('')+' <span style="margin-left:6px">'+esc(seatLabel(s))+'</span></span><span style="color:var(--dim);font-size:12.5px;text-align:right">'+esc(r.handName)+'</span></div>';
    });
  }
  var auto = room.settings.autoDeal!==false && humansAround(room);
  h += '<div class="row" style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">';
  var s = me>=0 ? room.seats[me] : null;
  if(s && s.cards && !s.shown && s.inHand) h += '<button class="btn ghost" data-a="show">Show my cards</button>';
  if(!(room.sng && room.sng.done)) h += '<button class="btn gold" style="flex:1" data-a="start">Deal next hand'+(auto?' · <span data-key="res-'+esc(room.code)+'-'+room.handNumber+'" data-until="6500">6</span>s':'')+'</button>';
  h += '</div></div>';
  // celebrate
  pkWinFx(room, R, me);
  return h;
}
// sitting at the real table: the plates and chips on the cloth are the controls, so the dock is one line (Show buttons brings the panel back)
function bjSlim(){ var q = L.room && L.room.settings || {}; return BJ3.on && !q.bustBonus && !q.multiBox && !q.prog && typeof cpSlim==='function' && cpSlim(); }
function bjBar(room, me){
  var s = room.seats[me], P = room.phase, xs = mySides(room), b = myBet(room), t = '', btn = '', clock = function(k, ms){ return '<span class="bjck"><span data-key="'+k+'-'+esc(room.code)+'-'+room.round+'" data-until="'+ms+'">'+Math.round(ms/1000)+'</span>s</span>'; };
  if(P==='betting'){ t = !b && !s.ready ? 'Put chips in your circle · <b>'+fmt(s.stack)+'</b> at the table' : s.ready ? 'You’re in for <b>'+fmt(s.bjBet+(s.pp||0)+(s.p3||0))+'</b>' : b ? 'Your bet <b>'+fmt(b)+'</b>'+(xs.pp ? ' · Pair <b>'+fmt(xs.pp)+'</b>' : '')+(xs.p3 ? ' · 21+3 <b>'+fmt(xs.p3)+'</b>' : '') : '';
    if(room.seats.some(function(x){ return x && x.ready; })) t += clock('bet', 20000); if(s.ready) btn = '<button class="sbet" data-a="bjunready">Change bet</button>'; else if(b) btn = '<button class="sbet" data-a="bjclear">Clear</button>'; }
  else if(P==='insure') t = FE.bjCanInsure(room, me) ? 'Insurance pays 2 to 1 if the dealer has blackjack'+clock('ins', 11000) : 'The dealer checks for blackjack…';
  else if(P==='playing'){ var Lg = FE.bjLegal(room, me), who = room.seats[room.turn.seat];
    if(Lg){ anim('myturn-'+room.code+'-'+room.turnId, 'x', 0, 10, 'turn'); var hd = s.hands[room.turn.hand], up = room.dealer.cards[0]; t = 'Your turn'+(s.hands.length>1 ? ', hand '+(room.turn.hand+1)+' of '+s.hands.length : '')+(PREF.hints ? ' · best play: <b>'+(Lg.surr && FE.bjGiveUp(hd.cards, up) ? 'give up half' : FE.bjBasic(hd.cards, up, Lg.double, Lg.split))+'</b>' : ''); }
    else t = who ? 'Waiting on '+esc(seatLabel(who))+'…' : 'Dealing…'; }
  else if(P==='dealer') t = 'Dealer plays…';
  else if(P==='settled' && room.result){ var mine = room.result.summary.filter(function(x){ return x.seat===me; })[0], ck = 'cele-'+room.code+'-bj'+room.round;
    t = (room.result.dealerBJ ? 'Dealer has blackjack' : room.result.dealer>21 ? 'Dealer busts with '+room.result.dealer : 'Dealer has '+room.result.dealer)+' · ';
    t += !mine ? 'round over' : mine.net>0 ? 'You win <b>+'+fmt(mine.net)+'</b>' : mine.net<0 ? 'You lose <b>'+fmt(-mine.net)+'</b>' : 'Push, you keep your bet';
    if(mine && SEEN[ck]===undefined){ since(ck); if(mine.net>0){ sound('win', 300); winPop('+'+fmt(mine.net), 300); if(s.hands.some(function(x){ return x.result==='bj'; })) setTimeout(confetti, 300); } else if(mine.net<0) sound('lose', 300); }
    if(room.settings.autoDeal===false) btn = '<button class="sbet on" data-a="start">Next round</button>'; }
  if(PREF.count && room.shoe) t += ' · count '+(room.rc>0?'+':'')+room.rc+' (true '+(room.rc/Math.max(0.5, room.shoe.length/52)).toFixed(1)+')';
  if(b || s.ready || P!=='betting') t += '<i>'+fmt(s.stack-(P==='betting' ? b*FE.boxesOf(room, s)+xs.pp+xs.p3 : 0))+' left at the table</i>';
  return '<div class="bjbar"><span>'+t+'</span>'+btn+'<button class="sbet" data-a="bjbtns">Show buttons</button></div>';
}
function bjDock(room){
  var me = mySeat(room), h = '';
  var claimed = room.seats.filter(function(s){ return s && s.claimBy===MY_ID; })[0];
  if(room.phase==='lobby') return lobbyPanel(room, me) + utilRow(room, me);
  if(me<0){
    if(claimed) return '<div class="wait">You’re taking over '+esc(claimed.botName)+'’s seat when this round ends.</div>';
    var hasEmpty = FE.firstEmpty(room)>=0, hasBot = room.seats.some(function(s){ return s && s.bot; });
    h += '<div class="wait">You’re watching. Tap an open seat, or take over a bot.</div>';
    if(CAN_WRITE && isComp(room) && (hasEmpty||hasBot)) h += '<button class="btn gold" data-a="compsit" style="align-self:center">Buy in and sit down</button>';
    else if(CAN_WRITE && !isComp(room) && (hasEmpty||hasBot)) h += '<button class="btn gold" data-a="autoseat" style="align-self:center">Join the game</button>';
    return h;
  }
  var s = room.seats[me];
  if(s.away) return '<div class="resbox"><h3>A bot is playing your seat</h3><button class="btn gold wide" data-a="back">I’m back</button></div>';
  if(bjSlim()) return bjBar(room, me) + utilRow(room, me);
  if(PREF.count && room.shoe){ var decksLeft = Math.max(0.5, room.shoe.length/52); h += '<div class="wait" style="min-height:0;font-size:12.5px">Running count <b style="color:var(--gold2);margin:0 4px">'+(room.rc>0?'+':'')+room.rc+'</b> · true count <b style="color:var(--gold2);margin-left:4px">'+(room.rc/decksLeft).toFixed(1)+'</b></div>'; }
  if(room.phase==='betting'){
    var nbx = FE.boxesOf(room, s), bet = myBet(room), mn = room.settings.minBet, mx = bjRoom(room, s), xs = mySides(room);
    h += '<div class="acts">';
    h += '<div class="wait" style="min-height:0">'+(s.ready ? 'Bet locked in. Waiting for the others…' : 'Your bet: <b style="color:var(--gold2);margin-left:6px;font-size:18px">'+fmt(bet)+'</b>')+(room.seats.some(function(x){ return x && x.ready; }) ? '<span style="margin-left:8px;color:var(--mute)">Dealing in <span data-key="bet-'+esc(room.code)+'-'+room.round+'" data-until="20000">20</span>s</span>' : '<span style="margin-left:8px;color:var(--mute)">The dealer waits for the first bet</span>')+'</div>';
    if(!s.ready){
      h += '<div class="chipbar">'+bjChips(mn).map(function(cb){
        return '<button class="chipbtn" style="--c:'+cb.c+';--edge:'+cb.e+'" data-chip="'+cb.v+'" '+(bet+cb.v>mx?'disabled':'')+'>'+cb.v+'</button>'; }).join('')+'</div>';
      h += '<div class="row"><button class="btn ghost" data-a="bjclear">Clear</button>';
      if(s.lastBet && s.lastBet<=mx) h += '<button class="btn ghost" data-a="bjrebet">Rebet '+fmt(s.lastBet)+'</button>';
      if(mx>=mn && bet<mx) h += '<button class="btn ghost" data-a="bjmax">Max '+fmt(mx)+'</button>';
      h += '<button class="btn gold" data-a="bjready" '+(bet<mn?'disabled':'')+'>Deal me in</button></div>';
      if(bet<mn) h += '<div class="wait" style="min-height:0;font-size:12.5px">Minimum bet '+fmt(mn)+'</div>';
      if(bet>=mn) h += '<div class="bustrow bjx">'+[['pp','Perfect Pairs','Your two cards make a pair: 6, 12 or 25 to 1'],['p3','21+3','Your two cards and the dealer’s make a flush 5, straight 10, three of a kind 30, straight flush 40 or suited trips 100 to 1']].map(function(q){ return '<span title="'+q[2]+'">'+q[1]+(xs[q[0]] ? ' <b>'+fmt(xs[q[0]])+'</b>' : '')+'</span><button class="sbet" data-bjx="'+q[0]+'" data-v="'+mn+'"'+(bet*nbx+xs.pp+xs.p3+(s.bjSide||0)+mn>s.stack ? ' disabled' : '')+'>+'+fmt(mn)+'</button>'+(xs[q[0]] ? '<button class="sbet" data-bjx="'+q[0]+'" data-v="0">Off</button>' : ''); }).join('')+'</div>';
      if(room.settings.bustBonus && !isComp(room)){ var sd = s.bjSide||0;
        h += '<div class="bustrow"><span>Bust bonus</span>'+[0, mn, mn*2, mn*5].map(function(v){ return '<button class="sbet'+(sd===v?' on':'')+'" data-bjside="'+v+'"'+(v && (v>bet || bet+v>s.stack) ? ' disabled':'')+'>'+(v?fmt(v):'Off')+'</button>'; }).join('')+'</div>';
        h += '<div class="wait" style="min-height:0;font-size:12px">Pays if the dealer busts: '+[3,4,5,6,7,8].map(function(n){ return (n===8?'8+':n)+' cards '+FE.bustMult(room,n)+' to 1'; }).join(' · ')+'. Up to your main bet.</div>'; }
      if(room.settings.multiBox && !isComp(room)) h += '<div class="bustrow"><span>Boxes</span>'+[1,2,3].map(function(n){ return '<button class="sbet'+(nbx===n?' on':'')+'" data-bjbox="'+n+'"'+(n>1 && bet*n>s.stack ? ' disabled':'')+'>'+n+'</button>'; }).join('')+'</div>'+(nbx>1?'<div class="wait" style="min-height:0;font-size:12px">'+fmt(bet)+' on each of '+nbx+' boxes, '+fmt(bet*nbx)+' in all</div>':'');
      if(room.settings.prog && !isComp(room)){ var pon = !!s.progOn, pp = FE.progPrice(room);
        h += '<div class="bustrow progrow"><span>Progressive <b>'+fmt(Math.max(room.progPot||0, pp*FE.PROG_SEED))+'</b></span><button class="sbet'+(pon?'':' on')+'" data-bjprog="0">Off</button><button class="sbet'+(pon?' on':'')+'" data-bjprog="1"'+(s.stack<bet+pp?' disabled':'')+'>'+fmt(pp)+' a round</button></div>';
        h += '<div class="wait" style="min-height:0;font-size:12px">First two cards: A♠ J♠ wins it all, two 7♠ win a quarter, any other suited A-J wins a tenth.</div>'; }
    } else h += '<div class="row"><button class="btn ghost" data-a="bjunready">Change bet</button></div>';
    h += '</div>';
  } else if(room.phase==='insure'){
    if(FE.bjCanInsure(room, me)){ var ia = Math.floor(FE.insBase(s)/2);
      h += '<div class="acts"><div class="wait" style="min-height:0">Insurance pays 2 to 1 if the dealer has blackjack.<span style="margin-left:8px;color:var(--mute)"><span data-key="ins-'+esc(room.code)+'-'+room.round+'" data-until="11000">11</span>s</span></div><div class="row"><button class="btn gold" data-a="insyes">Insure for '+fmt(ia)+'</button><button class="btn ghost" data-a="insno">No thanks</button></div></div>'; }
    else h += '<div class="wait">'+(s.ins && s.ins.bet ? 'Insured for '+fmt(s.ins.bet)+'. ' : '')+'The dealer checks for blackjack…</div>';
  } else if(room.phase==='playing'){
    var Lg = FE.bjLegal(room, me);
    if(Lg){
      var hd = s.hands[room.turn.hand], up = room.dealer.cards[0];
      var tip = Lg.surr && FE.bjGiveUp(hd.cards, up) ? 'surrender' : FE.bjBasic(hd.cards, up, Lg.double, Lg.split);
      anim('myturn-'+room.code+'-'+room.turnId, 'x', 0, 10, 'turn');
      h += '<div class="acts">';
      if(s.hands.length>1) h += '<div class="wait" style="min-height:0">Playing hand '+(room.turn.hand+1)+' of '+s.hands.length+(FE.boxesOf(room, s)>1 ? ' (box '+((hd.box||0)+1)+')' : '')+'</div>';
      h += '<div class="row">';
      if(Lg.hit) h += '<button class="btn b-call" data-a="hit">Hit<span class="kbd">H</span></button>';
      else h += '<div class="wait" style="min-height:0">Another ace: split again or stand</div>';
      h += '<button class="btn b-check" data-a="stand">Stand<span class="kbd">S</span></button>';
      h += '<button class="btn b-raise" data-a="double" '+(Lg.double?'':'disabled')+'>Double<span class="kbd">D</span></button>';
      h += '<button class="btn ghost" data-a="split" '+(Lg.split?'':'disabled')+'>Split<span class="kbd">P</span></button>';
      if(Lg.surr) h += '<button class="btn ghost" data-a="surrender" title="Stop now and get half your bet back">Surrender<span class="kbd">U</span></button>';
      h += '</div>';
      if(PREF.hints) h += '<div class="wait" style="min-height:0;font-size:13px">Basic strategy says: <b style="color:var(--gold2);margin-left:6px;text-transform:capitalize">'+tip+'</b></div>';
      h += '</div>';
    } else {
      var who = room.seats[room.turn.seat];
      h += '<div class="wait">'+(who?'Waiting on '+esc(seatLabel(who))+'…':'Dealing…')+'</div>';
    }
  } else if(room.phase==='dealer'){
    h += '<div class="wait">Dealer plays…</div>';
  } else if(room.phase==='settled' && room.result){
    var mine = room.result.summary.filter(function(x){ return x.seat===me; })[0];
    h += '<div class="resbox rcompact"><h3>Round '+room.round+'</h3>';
    room.result.summary.forEach(function(x){ var ss=room.seats[x.seat]; if(!ss) return; h += '<div class="resrow"><span>'+esc(seatLabel(ss))+'</span><span class="'+(x.net>0?'plus':x.net<0?'minus':'')+'">'+(x.net>0?'+'+fmt(x.net):x.net<0?'−'+fmt(-x.net):'Push')+'</span></div>'; });
    var sx = s.side || {}; [['Perfect Pairs', sx.pp], ['21+3', sx.p3], ['Insurance', s.ins && s.ins.bet ? s.ins : null]].forEach(function(q){ var b = q[1]; if(b) h += '<div class="wait" style="min-height:0;font-size:13px">'+q[0]+': '+(b.pay ? (b.kind ? FE.SIDE_NAME[b.kind]+' ' : '')+'+'+fmt(b.pay-b.bet) : '−'+fmt(b.bet))+'</div>'; });
    if(s.prog && s.prog.bet) h += '<div class="wait" style="min-height:0;font-size:13px">'+(s.prog.pay ? 'Progressive: '+esc(s.prog.kind)+' wins '+fmt(s.prog.pay)+'!' : 'Progressive: no hit this round. −'+fmt(s.prog.bet)+'.')+'</div>';
    if(s.bust && s.bust.bet) h += '<div class="wait" style="min-height:0;font-size:13px">'+(s.bust.mult ? 'Bust bonus: the dealer busted with '+s.bust.cards+' cards. Paid '+s.bust.mult+' to 1, +'+fmt(s.bust.pay - s.bust.bet)+'.' : 'Bust bonus: the dealer didn’t bust. −'+fmt(s.bust.bet)+'.')+'</div>';
    var auto = room.settings.autoDeal!==false && humansAround(room);
    h += '<button class="btn gold wide" style="margin-top:10px" data-a="start">Next round'+(auto?' · <span data-key="set-'+esc(room.code)+'-'+room.round+'" data-until="5500">5</span>s':'')+'</button></div>';
    var ck = 'cele-'+room.code+'-bj'+room.round;
    if(mine && SEEN[ck]===undefined){ since(ck); if(mine.net>0){ sound('win', 300); winPop('+'+fmt(mine.net), 300); if(s.hands.some(function(x){ return x.result==='bj'; })) setTimeout(confetti, 300); } else if(mine.net<0) sound('lose', 300); }
  }
  var u = utilRow(room, me), hb = BJ3.on ? '<button class="btn ghost" data-a="bjbtns">Hide buttons</button>' : '';
  h += u.slice(-6)==='</div>' ? u.slice(0, -6) + hb + '</div>' : u + hb;
  return h;
}

/* ---------- In-Between ---------- */
function ibOutcomeText(room){
  var ib = room.ib; if(!ib) return '';
  var who = room.seats[ib.seat], nm = who ? (ib.seat===mySeat(room) ? 'You' : seatLabel(who)) : 'Player';
  if(ib.outcome==='jackpot') return 'JACKPOT! '+nm+(nm==='You'?' win ':' wins ')+fmt(ib.paid);
  if(ib.outcome==='pair') return 'Pair · no three of a kind, no jackpot';
  if(ib.outcome==='close') return 'No gap · turn passes';
  if(ib.outcome==='pass') return nm+(nm==='You'?' pass':' passes');
  if(ib.outcome==='win' && ib.dbl && ib.dbl.card) return 'Flipped '+FE.cardStr(ib.dbl.card)+' on '+ib.dbl.pick+': '+(ib.dbl.won ? nm+(nm==='You'?' double to ':' doubles to ')+fmt(ib.paid)+'!' : nm+(nm==='You'?' lose ':' loses ')+'the '+fmt(ib.dbl.amt));
  if(ib.outcome==='win') return nm+(nm==='You'?' win ':' wins ')+fmt(ib.paid)+'!';
  if(ib.outcome==='post') return 'Hit the post! '+nm+(nm==='You'?' lose ':' loses ')+fmt(-ib.paid)+' (half to the jackpot)';
  if(ib.outcome==='lose') return nm+(nm==='You'?' lose ':' loses ')+fmt(-ib.paid);
  return '';
}
function ibStage(room){
  var N = room.seats.length, me = mySeat(room), ib = room.ib, hn = room.handNumber;
  var h = '<div class="plane"><div class="rail"></div><div class="felt ibfelt"><div class="mark">IN-BETWEEN</div></div>';
  if(room.pot>0 || room.phase!=='lobby') h += '<div class="pot" style="top:22%">'+chipsHTML(room.pot, 32, 4)+'<div class="lbl">Jackpot '+fmt(room.pot)+'</div></div>';
  if(ib && ib.bet>0){
    var sp = toPlane(pokerSeatPos(me>=0 ? (ib.seat-me+N)%N : ib.seat, N)), bp = toward(sp, {x:50,y:45}, 0.42);
    var aa = anim('ibbet-'+room.code+'-'+hn, 'a-chipin', 0, 450, 'chip');
    h += '<div class="betspot'+aa.c+'" style="left:'+bp.x+'%;top:'+bp.y+'%;--fx:'+((sp.x-bp.x)/100)+';--fy:'+((sp.y-bp.y)/100)+';'+aa.s+'">'+chipsHTML(ib.bet, 30, 3)+'<div class="amt">'+fmt(ib.bet)+'</div></div>';
  }
  h += '</div><div class="overlay">';
  if(ib && room.phase!=='lobby'){
    var who = room.seats[ib.seat];
    h += '<div class="ibrow">';
    var a1 = anim('ibl-'+room.code+'-'+hn, 'a-deal', 0, 550, 'card'), a2 = anim('ibh-'+room.code+'-'+hn, 'a-deal', 180, 550);
    h += '<div class="ibpost">'+card(ib.lo, {size:'md', cls:a1.c, style:'--fx:0;--fy:-0.2;'+a1.s})+'</div>';
    if(ib.mid){ var a3 = anim('ibm-'+room.code+'-'+hn, 'a-flip', 0, 600, 'flip'); h += '<div class="ibmid '+(ib.outcome||'')+'">'+card(ib.mid, {size:'md', cls:a3.c, style:a3.s})+'</div>'; }
    else { var gap = Math.max(0, Math.abs(ib.hi.r - ib.lo.r) - 1); h += '<div class="ibmid">'+ghost('md')+'<span class="ibgap'+(gap===0?' none':'')+'">'+(gap===0?'NO GAP':'GAP '+gap)+'</span></div>'; }
    h += '<div class="ibpost">'+card(ib.hi, {size:'md', cls:a2.c, style:'--fx:0;--fy:-0.2;'+a2.s})+'</div>';
    h += '</div>';
    if(room.phase==='reveal') h += '<div class="banner ib '+(ib.outcome||'')+'" style="top:66%">'+esc(ibOutcomeText(room))+'</div>';
    else if(who) h += '<div class="street" style="top:66%">'+(ib.seat===me ? 'Your call' : esc(seatLabel(who))+' is deciding')+'</div>';
    var ck = 'ibcele-'+room.code+'-'+hn;
    if(room.phase==='reveal' && ib.seat===me && SEEN[ck]===undefined){ since(ck); if(ib.outcome==='win' || ib.outcome==='jackpot'){ sound(ib.paid>=1000 ? 'bigwin' : 'win', 200); winPop('+'+fmt(ib.paid), 700); if(ib.outcome==='jackpot') setTimeout(confetti, 250); if(ib.paid >= room.settings.ante*10) setTimeout(confetti, 250); } else if(ib.outcome==='post' || ib.outcome==='lose') sound('lose', 200); }
  }
  for(var v=0; v<N; v++){
    var i = me>=0 ? (me+v)%N : v, s = room.seats[i], p = pokerSeatPos(v, N);
    if(!s){
      h += '<div class="seat" style="left:'+p.x+'%;top:'+p.y+'%">';
      if(me<0 && CAN_WRITE) h += '<div class="empty" data-a="sit" data-i="'+i+'">Sit here</div>';
      else if(me>=0 && !isComp(room)) h += '<div class="empty" data-a="addbot" data-i="'+i+'">+ Bot</div>';
      else h += '<div class="empty" style="cursor:default">Open seat</div>';
      h += '</div>'; continue;
    }
    var turn = ib && ib.seat===i && room.phase==='turn', won = ib && ib.seat===i && room.phase==='reveal' && (ib.outcome==='win'||ib.outcome==='jackpot');
    h += '<div data-si="'+i+'" class="seat'+(turn?' turn':'')+(won?' win':'')+(s.sittingOut?' out':'')+(i===me?' mine':'')+'" style="left:'+p.x+'%;top:'+p.y+'%">';
    h += seatBubbles(room, s, i);
    h += '<div class="pod">'+avatar(s)+'<div class="who">'+modTagHTML(s)+'<div class="nm">'+(i===me?'You':esc(seatLabel(s)))+'</div>'+pTagHTML(s)+'<div class="stk">'+fmt(s.stack)+'</div></div>'+skillBadge(room, s, i);
    if(turn && !(s.bot||s.away)){ var te=turnElapsed(room), tot=(room.settings.turnSeconds||30)*1000; h += '<div class="tbar"><i style="animation-duration:'+tot+'ms;animation-delay:'+Math.round(-te)+'ms"></i></div>'; }
    h += '</div>';
    var tag = seatTag(room, s, i); if(tag) h += '<div class="tag">'+esc(tag)+'</div>';
    if(s.bot && me<0 && CAN_WRITE && !isComp(room) && !s.claimBy && !room.seats.some(function(x){ return x && x.claimBy===MY_ID; })) h += '<button class="claim" data-a="take" data-i="'+i+'">Take this seat</button>';
    if(s.bot && me>=0 && canHost(room, MY_ID) && !isComp(room) && room.phase!=='turn') h += '<button class="claim" data-a="rmbot" data-i="'+i+'" style="opacity:.75">Remove</button>';
    h += '</div>';
  }
  h += '</div>';
  return h;
}
var IBB = {turn:-1, amt:0};
function ibDock(room){
  var me = mySeat(room), h = '';
  if(room.phase==='lobby') return lobbyPanel(room, me) + utilRow(room, me);
  if(me<0){
    var claimed = room.seats.filter(function(s){ return s && s.claimBy===MY_ID; })[0];
    if(claimed) return '<div class="wait">You’re taking over '+esc(claimed.botName)+'’s seat after this turn.</div>';
    var hasEmpty = FE.firstEmpty(room)>=0, hasBot = room.seats.some(function(s){ return s && s.bot; });
    h += '<div class="wait">You’re watching. Tap an open seat to play.</div>';
    if(CAN_WRITE && isComp(room) && (hasEmpty||hasBot)) h += '<button class="btn gold" data-a="compsit" style="align-self:center">Buy in and sit down</button>';
    else if(CAN_WRITE && !isComp(room) && (hasEmpty||hasBot)) h += '<button class="btn gold" data-a="autoseat" style="align-self:center">Join the game</button>';
    return h;
  }
  var s = room.seats[me];
  if(s.away) return '<div class="resbox"><h3>You’re marked away</h3><button class="btn gold wide" data-a="back">I’m back</button></div>';
  if(ibSlim()) return ibBar(room, me) + utilRow(room, me);
  var Lg = FE.ibLegal(room, me);
  if(Lg){
    var o = FE.ibOdds(room), ib = room.ib;
    if(IBB.turn!==room.turnId){ IBB.turn = room.turnId; IBB.amt = Lg.min; }
    IBB.amt = Math.max(Lg.min, Math.min(Lg.max, IBB.amt));
    anim('myturn-'+room.code+'-'+room.turnId, 'x', 0, 10, 'turn');
    h += '<div class="acts">';
    h += '<div class="wait" style="min-height:0">Between <b class="ibk">'+FE.RANK_LABEL[ib.lo.r]+'</b> and <b class="ibk">'+FE.RANK_LABEL[ib.hi.r]+'</b> · pays <b class="ibk">'+o.pays+' to 1</b> · win '+Math.round(o.win*100)+'% · post '+Math.round(o.post*100)+'%</div>';
    if(Lg.canBet){
      h += '<div class="ibslide"><input id="ibAmt" type="range" min="'+Lg.min+'" max="'+Lg.max+'" step="'+Math.max(1, Math.round(room.settings.ante/2))+'" value="'+IBB.amt+'"><b id="ibAmtV">'+fmt(IBB.amt)+'</b>'+grabHTML('ib')+'</div>';
      h += '<div class="row"><button class="btn ghost" data-ibq="min">Min '+fmt(Lg.min)+'</button><button class="btn ghost" data-ibq="x5">'+fmt(Math.min(Lg.max, room.settings.ante*5))+'</button><button class="btn ghost" data-ibq="x20">'+fmt(Math.min(Lg.max, room.settings.ante*20))+'</button><button class="btn ghost" data-ibq="max">Max '+fmt(Lg.max)+'</button></div>';
    }
    h += '<div class="row"><button class="btn b-fold" data-a="ibpass">Pass<span class="kbd">P</span></button>'+(Lg.canBet?'<button class="btn gold" data-a="ibbet">Bet <span id="ibBetV">'+fmt(IBB.amt)+'</span> · win <span id="ibWinV">'+fmt(Math.floor(IBB.amt*Lg.pays))+'</span><span class="kbd">B</span></button>':'')+'</div>';
    h += '</div>';
  } else if(room.phase==='turn'){
    var who = room.seats[room.ib.seat];
    h += '<div class="wait">'+(who?'Waiting on '+esc(seatLabel(who))+'…':'Dealing…')+'</div>';
  } else {
    h += '<div class="wait">'+esc(ibOutcomeText(room))+'</div>';
    if(FE.ibDoubleOk(room, me)) h += '<div class="acts ibdbl"><div class="wait" style="min-height:0">Double or nothing on <b class="ibk">'+fmt(room.ib.paid)+'</b>? Pick a color, 50/50.</div><div class="row"><button class="btn red" data-a="ibred">Red</button><button class="btn blk" data-a="ibblack">Black</button><button class="btn ghost" data-a="ibkeep">Keep '+fmt(room.ib.paid)+'</button></div></div>';
  }
  var u = utilRow(room, me), hb = I3.on ? '<button class="btn ghost" data-a="bjbtns">Hide buttons</button>' : '';
  h += u.slice(-6)==='</div>' ? u.slice(0, -6) + hb + '</div>' : u + hb;
  return h;
}
function ibDbl(pick){ var room = L.room, i = mySeat(room); if(i<0) return; var tid = room.turnId; act(function(cur, t){ if(cur.turnId!==tid) return null; return FE.ibDouble(cur, i, pick, t); }); }
function ibDo(type){
  var room = L.room, i = mySeat(room); if(i<0) return;
  var tid = room.turnId, amt = IBB.amt;
  act(function(cur, t){ if(cur.turnId!==tid) return null; return FE.ibAct(cur, i, type, amt, t); }, ['ib', {tid:tid, type:type, amount:amt}]);
}
function ibSetAmt(v){ IBB.amt = v; var a=$('ibAmt'), b=$('ibAmtV'), c=$('ibBetV'), w=$('ibWinV'), Li = L.room && FE.ibLegal(L.room, mySeat(L.room)); if(a) a.value=v; if(b) b.textContent=fmt(v); if(c) c.textContent=fmt(v); if(w && Li) w.textContent=fmt(Math.floor(v*Li.pays)); }
function ibDriver(room){
  var ts = room.settings.turnSeconds||30;
  if(room.phase==='turn' && room.ib){
    var s = room.seats[room.ib.seat]; if(!s) { run(function(cur, t){ if(cur.phase!=='turn') return null; cur.phase='reveal'; cur.ib.outcome='pass'; return cur; }); return; }
    var el = turnElapsed(room), tid = room.turnId;
    if(el < 1100) return;
    if(s.away && !s.bot && isComp(room)){ run(function(cur, t){ if(cur.turnId!==tid) return null; return FE.ibTimeout(cur, t); }); return; }
    if(s.bot || s.away){
      if(el > 1500 + (tid*7919 % 900)){ run(function(cur, t){ if(cur.turnId!==tid) return null; var i=cur.ib.seat, d=FE.ibBotDecide(cur, i); return FE.ibAct(cur, i, d.type, d.amount, t); }); }
      return;
    }
    if(!isPresent(s.id) && el > 8000){ run(function(cur){ if(cur.turnId!==tid) return null; var x=cur.seats[cur.ib.seat]; if(!x||x.bot) return null; x.away=true; FE.logMsg(cur, '⁣'+x.id+'⁣ disconnected.'); return cur; }); return; }
    if(el > ts*1000){ run(function(cur, t){ if(cur.turnId!==tid) return null; return FE.ibTimeout(cur, t); }); }
    return;
  }
  if(room.phase==='reveal' && humansAround(room)){
    var wait = room.ib && (room.ib.outcome==='close' || room.ib.outcome==='pass') ? 1700 : 2900, wsx = room.ib && room.seats[room.ib.seat];
    if(room.ib && FE.ibDoubleOk(room, room.ib.seat) && wsx && !wsx.bot && !wsx.away) wait = 8000;   // time to pick red or black (#81)
    if(since('ibr-'+room.code+'-'+room.turnId+(room.ib && room.ib.dbl ? 'd' : '')) > wait){ var tid2 = room.turnId; run(function(cur, t){ if(cur.phase!=='reveal' || cur.turnId!==tid2) return null; return FE.ibNext(cur, t); }); }
  }
}

/* ---------- side drawer ---------- */
function renderSide(room){
  var t = L.tab, h = '<div class="tabs"><button data-tab="players" class="'+(t==='players'?'on':'')+'">Players</button>'+(room.game==='poker'?'<button data-tab="lead" class="'+(t==='lead'?'on':'')+'">Leaders</button>':'')+'<button data-tab="log" class="'+(t==='log'?'on':'')+'">History</button><button data-tab="chat" class="'+(t==='chat'?'on':'')+'">Chat</button><button class="sidex" data-a="side" title="Hide panel" aria-label="Hide panel">✕</button></div>';
  h += '<div class="tabbody">';
  if(t==='players'){
    var seated = room.seats.map(function(s,i){ return s?{s:s,i:i}:null; }).filter(Boolean);
    seated.sort(function(a,b){ return (b.s.stack-b.s.buyIn)-(a.s.stack-a.s.buyIn); });
    h += '<div class="plist">';
    seated.forEach(function(o){
      var s=o.s, net=s.stack-s.buyIn, here = s.bot || isPresent(s.id);
      h += '<div class="p'+(s.id===MY_ID?' you':'')+'">'+avatar(s)+'<div class="info">'+modTagHTML(s)+'<div class="nm">'+esc(seatLabel(s))+(s.id===MY_ID?' (you)':'')+(room.hostId===s.id&&!s.bot?' · host':(room.cohosts||[]).indexOf(s.id)>=0&&!isComp(room)?' · co-host':'')+'</div><div class="sub">'+(s.bot&&FE.proOf(s)?'Signature pro':s.bot?({beginner:'Beginner',regular:'Regular',expert:'Expert'}[FE.skillOf(room,s)])+' · '+(FE.BOT_STYLES.filter(function(x){return x.key===s.style;})[0]||{label:'Bot'}).label.toLowerCase()+' bot':(here?'Here now':'Away'))+' · '+fmt(s.stack)+' chips · won '+s.stats.won+'/'+s.stats.hands+'</div></div>';
      if(!s.bot && s.id!==MY_ID && room.game==='poker') h += rivalLine(s.id);
      if(!s.bot && s.id!==MY_ID){ var pt = pTagOf(s.id); h += '<select class="ptagsel" data-ptag="'+esc(s.id)+'" title="Private note, only you see it"><option value="">Note…</option>'+PTAGS.map(function(t){ return '<option value="'+t[0]+'"'+(pt&&pt[0]===t[0]?' selected':'')+'>'+t[1]+'</option>'; }).join('')+'</select>'; }
      if(!s.bot && s.id!==MY_ID && room.hostId===MY_ID && !isComp(room)) h += '<button class="ibtn mutebtn" data-a="cohost" data-id="'+esc(s.id)+'" title="Co-hosts can change settings and manage bots">'+((room.cohosts||[]).indexOf(s.id)>=0?'Remove co-host':'Make co-host')+'</button>';
      if(!s.bot && s.id!==MY_ID) h += '<button class="ibtn mutebtn" data-a="mute" data-id="'+esc(s.id)+'" title="'+(isMuted(s.id)?'Show their chat and throws again':'Hide their chat, reactions and throws (just for you)')+'">'+(isMuted(s.id)?'Unmute':'Mute')+'</button>';
      h += '<span class="dot'+(here?'':' off')+'"></span><span class="net '+(net>0?'up':net<0?'dn':'')+'">'+(net>0?'+':net<0?'−':'')+fmt(Math.abs(net))+'</span></div>';
    });
    var watchers = presentIds().filter(function(id){ return FE.findSeatOf(room, id)<0; });
    if(watchers.length){ h += '<div style="font-size:12px;color:var(--dim);margin:12px 0 6px">Watching</div>'; watchers.forEach(function(id){ h += '<div class="p">'+avatar({id:id})+'<div class="info"><div class="nm">'+esc(nameOf(id))+(id===MY_ID?' (you)':'')+'</div><div class="sub">Spectating</div></div><span class="dot"></span></div>'; }); }
    h += '</div>';
    h += '<div class="fine">Bots keep empty seats busy. Anyone who opens the link can take over a bot between hands, and if a player leaves or goes quiet, a bot covers their seat until they’re back.</div>';
  } else if(t==='lead'){
    h += leadersTab(room);
  } else if(t==='log'){
    var LH = room.lastHand;
    if(LH && room.game==='poker'){
      h += '<div class="recap"><div class="rch">Last hand · #'+LH.n+' · pot '+fmt(LH.pot)+'</div>';
      if(LH.board && LH.board.length) h += '<div class="rcb">'+LH.board.map(function(c){ return card(c, {style:'--w:30px'}); }).join('')+'</div>';
      (LH.shown||[]).forEach(function(x){ h += '<div class="rcr"><span class="rcc">'+x.cards.map(function(c){ return card(c, {style:'--w:24px'}); }).join('')+'</span><span>'+esc(detok(x.name))+'</span><small>'+esc(x.hand)+'</small></div>'; });
      (LH.won||[]).forEach(function(w){ h += '<div class="rcw">'+esc(detok(w.name))+' won '+fmt(w.amount)+(w.hand?' · '+esc(w.hand):'')+'</div>'; });
      h += '<button class="ibtn" data-a="copyhand" style="margin-top:6px">Copy hand as text</button>';
      h += '</div>';
    }
    h += '<div class="log">';
    (room.log||[]).slice().reverse().forEach(function(line){ var d = detok(line); h += '<div class="'+(d.indexOf('— Hand')===0||d.indexOf('Round ')===0?'h':'')+'">'+esc(d)+'</div>'; });
    h += '</div>';
  } else {
    h += '<div class="log">';
    (room.chat||[]).slice().reverse().forEach(function(m){ if(isMuted(m.id)) return; h += '<div><b style="color:var(--ink)">'+esc(m.name||nameOf(m.id))+':</b> '+esc(m.text)+'</div>'; });
    if(!(room.chat||[]).length) h += '<div>No messages yet. Say hi!</div>';
    h += '</div>';
  }
  h += '</div>';
  if(t==='chat'){
    h += '<div class="reacts">'+['Nice hand!','GG','Wow','Bluff?','Ship it','😂','🔥'].map(function(r){ return '<button data-say="'+esc(r)+'">'+esc(r)+'</button>'; }).join('')+'</div>';
    h += '<form class="chatin"><input id="chatIn" maxlength="80" placeholder="Say something…" autocomplete="off"><button class="ibtn">Send</button></form>';
  }
  var keep = $('chatIn') && document.activeElement===$('chatIn') ? $('chatIn').value : null;
  setHTML('side', h);
  if(keep!==null && $('chatIn')){ $('chatIn').value = keep; $('chatIn').focus(); }
}

/* ---------- modals ---------- */
function renderModal(room){
  var m = L.modal, h = '';
  if(m==='ranks'){
    var ex = [
      ['Royal Flush','A K Q J 10, same suit','As Ks Qs Js Ts'],['Straight Flush','Five in a row, same suit','9h 8h 7h 6h 5h'],
      ['Four of a Kind','Four cards of one rank','Qc Qd Qh Qs 7d'],['Full House','Three of a kind plus a pair','Kc Kd Kh 4s 4c'],
      ['Flush','Any five of one suit','Ad Jd 8d 6d 2d'],['Straight','Five in a row (A can be low)','5c 4d 3h 2s Ac'],
      ['Three of a Kind','Three cards of one rank','7s 7d 7c Kh 2d'],['Two Pair','Two different pairs','Js Jd 4c 4h As'],
      ['Pair','Two cards of one rank','8s 8d Ac Kh 9s'],['High Card','Nothing else: highest card plays','As Jd 9c 7h 3s']];
    h = '<div class="modal" data-a="close"><div class="box" data-stop="1"><h3>Hand rankings</h3>';
    ex.forEach(function(e,i){ h += '<div class="rk"><div class="n">'+(i+1)+'</div><div class="t"><b>'+e[0]+'</b><span>'+e[1]+'</span></div><div class="cs">'+parseCards(e[2]).map(function(c){ return card(c,{size:'sm'}); }).join('')+'</div></div>'; });
    h += '<p class="fine">Best five cards from your two plus the five on the board. Suits never break ties; identical hands split the pot, and the odd chip goes to the first winner left of the button. Side pots form automatically when someone is all-in.</p><button class="btn ghost wide" data-a="close">Close</button></div></div>';
  } else if(m==='rules' && room.game==='inbetween'){
    h = '<div class="modal" data-a="close"><div class="box" data-stop="1"><h3>How In-Between works</h3><ol class="ibrules">';
    h += '<li>On your turn you get two face-up cards, the <b>posts</b>. Bet anything from '+fmt(room.settings.ante)+' up to your whole stack that the next card lands <b>strictly between</b> them, or pass for free.</li>';
    h += '<li>The house pays the <b>odds shown</b>: a tight gap like 7 and 9 pays big, a wide gap like 2 and King pays small. Odds count the cards already used from this deck and are fair odds less 5%, up to 15 to 1.</li>';
    h += '<li>Card outside the posts: you lose your bet. Card <b>matches a post</b>: you lose your bet and pay the same again into the jackpot.</li>';
    h += '<li><b>Jackpot:</b> a pair of posts deals a free third card. Make three of a kind and the whole jackpot is yours. Everyone antes '+fmt(room.settings.ante)+' into it once a round, and the house tops it up to at least '+fmt(room.settings.ante*20)+'.'+(room.settings.anteUp && !isComp(room) ? ' On this table the ante doubles every '+FE.IB_ANTE_EVERY+' rounds, up to '+fmt(room.settings.ante*8)+'.' : '')+'</li>';
    h += '<li>Posts right next to each other (like 6 and 7) mean no card can win, so the turn passes. Aces are always high.</li></ol>';
    h += '<button class="btn ghost wide" data-a="close">Close</button></div></div>';
  } else if(m==='rules'){
    h = '<div class="modal" data-a="close"><div class="box" data-stop="1"><h3>Blackjack rules at this table</h3>';
    h += '<div class="fine" style="color:var(--dim);font-size:14px;margin:0">Six-deck shoe, reshuffled when three quarters are used. Blackjack pays 3 to 2. '+(room.settings.h17?'Dealer hits soft 17 and stands on hard 17.':'Dealer stands on all 17s.')+' Dealer peeks for blackjack with an Ace or ten showing.'+(room.settings.charlie?' 6-Card Charlie: six cards without busting wins, unless the dealer has blackjack.':'')+' Double on any first two cards, including after a split. Split up to four hands; split Aces get one card each. A 21 after a split is not a blackjack.</div>';
    h += '<p class="fine">Turn on strategy hints in settings to see what perfect basic strategy would do on every hand, and the card counter to practise the Hi-Lo count.</p><button class="btn ghost wide" data-a="close">Close</button></div></div>';
  } else if(m==='leave'){
    var i = mySeat(room);
    h = '<div class="modal" data-a="close"><div class="box" data-stop="1"><h3>Leave the table?</h3>';
    if(i>=0 && isComp(room)){
      h += '<p class="hint">Your '+fmt(room.seats[i].stack)+' chips go back to your bank'+(FE.seatBusy(room,i)?' when this hand ends':'')+'.</p>';
      h += '<div style="display:flex;flex-direction:column;gap:8px"><button class="btn gold" data-a="leavefree">Cash out and leave</button><button class="btn ghost" data-a="close">Stay</button></div>';
    } else if(i>=0){
      h += '<p class="hint">A bot can keep your seat warm with your '+fmt(room.seats[i].stack)+' chips so the game keeps going for everyone else.</p>';
      h += '<div style="display:flex;flex-direction:column;gap:8px"><button class="btn gold" data-a="leavebot">Leave · a bot takes my seat</button><button class="btn ghost" data-a="leavefree">Leave and free the seat</button><button class="btn ghost" data-a="close">Stay</button></div>';
    } else h += '<div style="display:flex;flex-direction:column;gap:8px"><button class="btn gold" data-a="leavefree">Leave</button><button class="btn ghost" data-a="close">Stay</button></div>';
    h += '</div></div>';
  } else if(m==='poll'){
    h = '<div class="modal" data-a="close"><div class="box" data-stop="1"><h3>Start a vote</h3><p class="fine">Everyone seated gets '+FE.POLL_SECS+' seconds. More than half saying yes makes it happen.</p><div class="cbtns" style="flex-direction:column">';
    Object.keys(FE.POLLS).forEach(function(k){ var P = FE.POLLS[k]; if(P.games.indexOf(room.game)<0) return; if(k==='bomb' && room.settings.bombEvery) return; if(k==='rebuys' && room.settings.rebuys===false) return; h += '<button class="btn ghost" data-a="pollgo" data-k="'+k+'">'+esc(P.q)+'</button>'; });
    h += '<button class="btn ghost" data-a="close">Cancel</button></div></div></div>';
  } else if(m==='botpick'){
    h = botPicker(room);
  } else if(m==='proinfo'){
    h = proInfo(room, L.proI);
  } else if(m==='look'){
    h = lookModal();
  } else if(m==='settings'){
    var st = room.settings, host = canHost(room, MY_ID);
    h = '<div class="modal" data-a="close"><div class="box" data-stop="1"><h3>Settings</h3>';
    h += '<div class="pre" style="justify-content:flex-start;margin-bottom:12px">';
    h += prefBox('sound','Sound effects') + (room.game==='poker' ? prefBox('odds','Show my win odds') : prefBox('hints','Strategy hints') + prefBox('count','Card counter')) + '<label><input type="checkbox" data-pref="smooth"'+((PREF.smooth===true || (PREF.smooth!==false && AUTO_LITE))?' checked':'')+'> Smooth mode (lighter effects, faster)</label>' + prefBox('lefty','Left-handed (flip the action buttons)') + prefBox('legible','Easy-read font') + '<label>Sounds <select data-spack>'+[['classic','Classic card room'],['arcade','Arcade synth'],['minimal','Minimal clicks'],['wood','Wood and clay']].map(function(o){ return '<option value="'+o[0]+'"'+((PREF.spack||'classic')===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select></label>'+'<label>Card dealing <select data-cspeed>'+[['fast','Crisp (fast)'],['normal','Standard'],['drama','Dramatic (slow)']].map(function(o){ return '<option value="'+o[0]+'"'+((PREF.cardSpeed||'normal')===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select></label>'+'<label>Size <select data-uiscale>'+[[85,'Smaller'],[100,'Normal'],[115,'Bigger'],[130,'Biggest']].map(function(o){ return '<option value="'+o[0]+'"'+((+PREF.uiScale||100)===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select></label>';
    h += '</div>';
    if(window.FELT_WEB) h += '<p class="fine" style="margin:-4px 0 12px">Playing as <b>'+esc(nameOf(MY_ID))+'</b> · <a href="#" data-a="rename" style="color:var(--gold2)">change name</a></p>';
    if(host && isComp(room)){
      h += '<p class="fine">Competitive table: the stakes are fixed so everyone’s saved chips stay fair.</p>';
    } else if(host){
      h += '<div style="font-size:13px;color:var(--dim);margin:6px 0 8px">Table settings (you’re the host). Changes apply from the next hand.</div><div class="grid3">';
      h += sfld('Starting chips','startingStack',st.startingStack);
      if(room.game==='poker'){ h += sfld('Small blind','smallBlind',st.smallBlind) + sfld('Big blind','bigBlind',st.bigBlind); }
      else if(room.game==='inbetween'){ h += sfld('Minimum bet','ante',st.ante); }
      else { h += sfld('Min bet','minBet',st.minBet) + sfld('Max bet','maxBet',st.maxBet); }
      h += sfld('Turn timer (s)','turnSeconds',st.turnSeconds||30);
      h += '<div class="fld"><label for="s_botLevel">New bots’ skill</label><select id="s_botLevel" data-s="botLevel">'+skillOpts(st.botLevel)+'</select></div>';
      if(window.FELT_WEB) h += '<div class="fld"><label for="s_listed">Open invite</label><select id="s_listed" data-s="listed"><option value="1"'+(st.listed?' selected':'')+'>On: in public lobby</option><option value="0"'+(!st.listed?' selected':'')+'>Off: code only</option></select></div>';
      h += '<div class="fld"><label for="s_rebuys">Re-buys</label><select id="s_rebuys" data-s="rebuys"><option value="1"'+(st.rebuys!==false?' selected':'')+'>Allowed</option><option value="0"'+(st.rebuys===false?' selected':'')+'>Off (last one standing)</option></select></div>';
      h += '<div class="fld"><label for="s_autoDeal">Auto-deal</label><select id="s_autoDeal" data-s="autoDeal"><option value="1"'+(st.autoDeal!==false?' selected':'')+'>On</option><option value="0"'+(st.autoDeal===false?' selected':'')+'>Off</option></select></div>';
      function onoff(k, label, on, off){ return '<div class="fld"><label for="s_'+k+'">'+label+'</label><select id="s_'+k+'" data-s="'+k+'"><option value="1"'+(st[k]?' selected':'')+'>'+on+'</option><option value="0"'+(!st[k]?' selected':'')+'>'+off+'</option></select></div>'; }
      if(room.game==='blackjack') h += onoff('h17','Soft 17','Dealer hits','Dealer stands') + onoff('charlie','6-Card Charlie','On','Off') + (isComp(room)?'':onoff('rsa','Resplit aces','Allowed','Not allowed')+onoff('prog','Table progressive','On','Off')+onoff('multiBox','Boxes per player','Up to 3','One')) + (isComp(room)?'':onoff('bustBonus','Bust bonus','On','Off'));
      if(room.game==='poker'){ h += onoff('sevenDeuce','7-2 game','On','Off'); if(!isComp(room)){ var be = +st.bombEvery||0; h += '<div class="fld"><label for="s_bombEvery">Bomb pots</label><select id="s_bombEvery" data-s="bombEvery">'+[[0,'Off'],[5,'Every 5th hand'],[10,'Every 10th hand'],[20,'Every 20th hand']].map(function(o){ return '<option value="'+o[0]+'"'+(be===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select></div>' + onoff('anteOnly','Blinds','Antes only','Small and big blind') + onoff('aof','All-in or fold','On','Off'); var cb = +st.capBB||0; h += '<div class="fld"><label for="s_capBB">Most in one hand</label><select id="s_capBB" data-s="capBB">'+[[0,'No cap'],[20,'20 big blinds'],[30,'30 big blinds'],[50,'50 big blinds']].map(function(o){ return '<option value="'+o[0]+'"'+(cb===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select></div>'; } }
      if(room.game==='inbetween'){ h += onoff('mercy','Hitting a post','Costs your bet','Costs double'); if(!isComp(room)) h += onoff('doubleUp','Double or nothing after a win','On','Off') + onoff('anteUp','Ante doubles every 10 rounds','On','Off'); }
      h += '<div class="fld" style="grid-column:1/-1"><label for="s_welcome">Welcome note</label><input id="s_welcome" data-s="welcome" maxlength="120" placeholder="Shown to friends when they join" value="'+esc(st.welcome||'')+'"></div>';
      h += '</div><button class="btn gold wide" data-a="savesettings">Save table settings</button>';
      h += '<div style="font-size:13px;color:var(--dim);margin:12px 0 6px">Set every bot at the table to one level now (or tap a bot’s skill badge to change just that bot):</div><div class="skrow">'+['beginner','regular','expert','mixed'].map(function(k){ return '<button class="btn ghost" data-a="allskill" data-k="'+k+'">'+(k==='mixed'?'Mixed':SKILL_TXT[k])+'</button>'; }).join('')+'</div>';
    } else h += '<p class="fine">Only the host can change blinds and table settings.</p>';
    h += '<button class="btn ghost wide" style="margin-top:8px" data-a="close">Done</button></div></div>';
  }
  setHTML('modal', h);
  var mb = document.querySelector('#modal .box'); if(mb && !mb.querySelector('.mx')) mb.insertAdjacentHTML('afterbegin', '<button class="mx" data-a="close" aria-label="Close">✕</button>');
  function prefBox(k, label){ return '<label><input type="checkbox" data-pref="'+k+'"'+(PREF[k]?' checked':'')+'> '+label+'</label>'; }
  function sfld(label, k, v){ return '<div class="fld"><label for="s_'+k+'">'+label+'</label><input id="s_'+k+'" data-s="'+k+'" type="number" inputmode="numeric" value="'+esc(v)+'"></div>'; }
}
function parseCards(s){ var map={A:14,K:13,Q:12,J:11,T:10}; return s.split(' ').map(function(t){ var su=t.slice(-1), r=t.slice(0,-1); return {r:map[r]||+r, s:su}; }); }

/* ---------- events ---------- */
function onClick(e){
  var t = e.target;
  if(t.closest('[data-stop]') && !t.closest('[data-a]')) return;
  var pre = t.closest('[data-pre]');
  if(pre){ var v = pre.getAttribute('data-pre'); L.pre = pre.checked ? v : null; renderDock(L.room); return; }
  var pref = t.closest('[data-pref]');
  if(pref){ PREF[pref.getAttribute('data-pref')] = pref.checked; savePref(); render(); return; }
  var tab = t.closest('[data-tab]'); if(tab){ L.tab = tab.getAttribute('data-tab'); renderSide(L.room); return; }
  var sy = t.closest('[data-say]'); if(sy){ say(sy.getAttribute('data-say')); return; }
  var chip = t.closest('[data-chip]'); if(chip){ bjChip(+chip.getAttribute('data-chip')); sound('chip'); return; }
  var bxb = t.closest('[data-bjbox]'); if(bxb && L.room){ var bxi = mySeat(L.room), bxn = +bxb.getAttribute('data-bjbox'); if(bxi>=0){ if(BD.t) bjSetBet(BD.amt, false); act(function(cur){ var r = FE.bjBoxes(cur, bxi, bxn); return r.error ? r : cur; }); sound('chip'); } return; }
  var pg = t.closest('[data-bjprog]'); if(pg && L.room){ var pi = mySeat(L.room), pv = pg.getAttribute('data-bjprog')==='1'; if(pi>=0){ if(BD.t) bjSetBet(BD.amt, false); act(function(cur){ var r = FE.bjProg(cur, pi, pv); return r.error ? r : cur; }); sound('chip'); } return; }
  var side = t.closest('[data-bjside]'); if(side && L.room){ var si = mySeat(L.room), sv = +side.getAttribute('data-bjside'); if(si>=0){ if(BD.t) bjSetBet(BD.amt, false); act(function(cur){ var r = FE.bjSide(cur, si, sv); return r.error ? r : cur; }); sound('chip'); } return; }
  var bx = t.closest('[data-bjx]'); if(bx && L.room){ if(bjSideAdd(bx.getAttribute('data-bjx'), +bx.getAttribute('data-v'))){ sound('chip'); renderDock(L.room); renderStage(); } return; }
  var q = t.closest('[data-q]'); if(q){ quickRaise(q.getAttribute('data-q')); return; }
  var iq = t.closest('[data-ibq]'); if(iq && L.room){ var Li = FE.ibLegal(L.room, mySeat(L.room)); if(Li){ var k2=iq.getAttribute('data-ibq'); var an2 = L.room.settings.ante||10; ibSetAmt(k2==='min'?Li.min:k2==='max'?Li.max:Math.max(Li.min, Math.min(Li.max, an2*(k2==='x5'?5:20)))); chips3dShow(IBB.amt, I3); } return; }
  var el = t.closest('[data-a]'); if(!el) return;
  var a = el.getAttribute('data-a'), i = +el.getAttribute('data-i');
  var room = L.room;
  if(L.more && a!=='more' && a!=='side' && a!=='sound' && room){ L.more=false; renderHeader(room); }
  switch(a){
    case 'more': L.more = !L.more; renderHeader(room); return;
    case 'rxtog': L.rxOpen = !L.rxOpen; renderDock(room); return;
    case 'copy': L.more = false; renderHeader(room); copyLink(); break;
    case 'side': PREF.sideOff = !PREF.sideOff; savePref(); applySide(); renderHeader(room); return;
    case 'copyhand': copyHand(); break;
    case 'mute': { var mid = el.getAttribute('data-id'); if(!mid) break; PREF.muted = PREF.muted || {}; if(PREF.muted[mid]) delete PREF.muted[mid]; else PREF.muted[mid] = 1; savePref(); toast(PREF.muted[mid] ? 'Muted. You won’t see their chat or throws.' : 'Unmuted.'); render(); break; }
    case 'start': doStart(); break;
    case 'fill': fillBots(); break;
    case 'addbot': L.pickAt = i; L.modal='botpick'; renderModal(room); break;
    case 'proinfo': L.proI = i; L.modal='proinfo'; renderModal(room); break;
    case 'rmbot': removeBot(i); break;
    case 'skill': setSkill(i); break;
    case 'allskill': setAllSkill(el.getAttribute('data-k')); L.modal=null; renderModal(room); break;
    case 'sit': if(isComp(room)) compOpenBuyin(i); else sitHere(i); break;
    case 'compsit': compOpenBuyin(-1); break;
    case 'topup': compOpenTopup(); break;
    case 'comprebuy': (function(){ var r=L.room, me=mySeat(r); if(me<0) return; var amt = Math.min(r.settings.maxBuy, r.seats[me].orig || r.settings.maxBuy) - r.seats[me].stack;
      window.FELT_NET.call('comp.topup', {code:r.code, amount:amt}).then(function(){ toast('Re-bought for '+fmt(amt)+'.'); sound('chip'); window.FELT_NET.call('comp.me').then(function(x){ if(typeof cGotMe==='function') cGotMe(x); }).catch(function(){}); })
        .catch(function(e){ toast((e&&e.message)||'Couldn’t re-buy.'); if(e && /bank/.test(e.message||'')) compOpenTopup(); }); })(); break;
    case 'take': takeBot(i); break;
    case 'autoseat': autoSeat(); break;
    case 'peek': PREF.hidecards = !PREF.hidecards; savePref(); sound('flip'); render(); break;
    case 'fold': pokerDo('fold'); break;
    case 'check': pokerDo('check'); break;
    case 'call': pokerDo('call'); break;
    case 'aofshove': pokerDo('allin'); break;
    case 'pollmenu': L.modal='poll'; renderModal(room); break;
    case 'pollyes': case 'pollno': { var yv = a==='pollyes'; act(function(cur, t){ return FE.pollVote(cur, MY_ID, yv, t); }); break; }
    case 'pollgo': { var pk = el.getAttribute('data-k'); L.modal=null; renderModal(room); act(function(cur, t){ return FE.pollStart(cur, MY_ID, pk, t); }); break; }
    case 'cohost': { var cid = el.getAttribute('data-id'); act(function(cur){ if(cur.hostId!==MY_ID || isComp(cur)) return {error:'Only the host can pick co-hosts.'}; var C2 = (cur.cohosts||[]).slice(), ci = C2.indexOf(cid);
      if(ci>=0) C2.splice(ci,1); else { if(C2.length>=3) return {error:'Up to 3 co-hosts.'}; C2.push(cid); }
      cur.cohosts = C2; FE.logMsg(cur, '⁣'+cid+'⁣ '+(ci>=0?'is no longer a co-host.':'is now a co-host.')); return cur; }); break; }
    case 'raise': { var Lg = FE.legal(room, mySeat(room)); if(Lg) pokerDo(L.raise>=Lg.maxTo?'allin':(Lg.isBet?'bet':'raise'), L.raise); break; }
    case 'hit': case 'stand': case 'double': case 'split': case 'surrender': bjDo(a); break;
    case 'insyes': case 'insno': bjIns(a==='insyes'); break;
    case 'ibpass': ibDo('pass'); break;
    case 'ibred': ibDbl('red'); break;
    case 'ibblack': ibDbl('black'); break;
    case 'ibkeep': ibDbl('keep'); break;
    case 'tbank': useTimeBank(); break;
    case 'ibbet': ibDo('bet'); break;
    case 'bjclear': bjSetBet(0, false); break;
    case 'bjrebet': bjRebet(); break;
    case 'bjbtns': try{ localStorage.setItem('felt.cpbtns', cpSlim() ? '1' : '0'); }catch(e2){} render(); break;   // audit #23
    case 'bjmax': { var s2=room.seats[mySeat(room)]; if(!s2 || room.phase!=='betting') break; var mx2 = bjRoom(room, s2); if(mx2>=room.settings.minBet){ bjSetBet(mx2, false); renderDock(room); renderStage(); } break; }
    case 'bjready': { bjSetBet(myBet(room), true); break; }
    case 'bjunready': { bjSetBet(myBet(room), false); break; }
    case 'sitout': toggleSitOut(); break;
    case 'back': imBack(); break;
    case 'rebuy': rebuy(); break;
    case 'restack': act(function(cur){ if(!canHost(cur, MY_ID)) return null; cur.seats.forEach(function(x){ if(x){ x.stack = cur.settings.startingStack; x.buyIn = x.stack; x.sittingOut=false; } }); FE.logMsg(cur, 'New game: everyone is back to '+fmt(cur.settings.startingStack)+'.'); return cur; }); break;
    case 'show': showCards(); break;
    case 'look3d': look3d(!L.look3d); renderHeader(room); break;
    case 'sound': PREF.sound=!PREF.sound; savePref(); if(PREF.sound){ audio(); sound('chip'); } renderHeader(room); break;
    case 'ranks': case 'rules': case 'settings': case 'leave': if(L.more){ L.more=false; renderHeader(room); } L.modal=a; renderModal(room); break;
    case 'close': if(e.target===el || el.tagName==='BUTTON'){ L.modal=null; renderModal(room); } break;
    case 'leavebot': leave('bot'); break;
    case 'leavefree': leave('free'); break;
    case 'savesettings': {
      var vals = {};
      document.querySelectorAll('[data-s]').forEach(function(x){ var k=x.getAttribute('data-s'); if(k==='botLevel'||k==='welcome') vals[k]=x.value; else if(k==='autoDeal'||k==='listed'||k==='rebuys'||k==='h17'||k==='charlie'||k==='rsa'||k==='prog'||k==='multiBox'||k==='bustBonus'||k==='mercy'||k==='doubleUp'||k==='anteUp'||k==='anteOnly'||k==='aof'||k==='sevenDeuce') vals[k]=x.value==='1'; else if(String(x.value).trim()!=='') vals[k]=parseInt(x.value,10); });   // an empty box keeps the old value
      saveSettings(vals); break;
    }
  }
}
function onInput(e){
  if(e.target.id==='ibAmt'){ ibSetAmt(+e.target.value); return; }
  if(e.target.id==='raiseSl'){
    L.raise = +e.target.value;
    var room=L.room, Lg=FE.legal(room, mySeat(room));
    var v=$('raiseV'); if(v) v.textContent=fmt(L.raise);
    var b=$('raiseBtn'); if(b && Lg) b.innerHTML = raiseLabel(room, Lg)+'<span class="kbd">R</span>';
  }
}
function quickRaise(kind){
  var room=L.room, me=mySeat(room), Lg=FE.legal(room, me); if(!Lg) return;
  var s=room.seats[me], potAfter = room.pot + Lg.toCall, val;
  if(kind==='min') val=Lg.minTo; else if(kind==='max') val=Lg.maxTo;
  else { var f = kind==='half'?0.5:kind==='3q'?0.75:1; val = room.currentBet + Math.round(potAfter*f); }
  L.raise = FE.clamp(val, Lg.minTo, Lg.maxTo);
  var sl=$('raiseSl'); if(sl) sl.value=L.raise;
  var v=$('raiseV'); if(v) v.textContent=fmt(L.raise);
  var b=$('raiseBtn'); if(b) b.innerHTML = raiseLabel(room, Lg)+'<span class="kbd">R</span>';
  chips3dShow(L.raise - (s.bet||0), P3);
}
document.addEventListener('click', function(e){
  var r = e.target.closest && e.target.closest('[data-a="rename"]'); if(!r || !USER || !USER.setName) return;
  e.preventDefault();
  var n = window.prompt('Your name at the table:', USER.name()||''); if(n && n.trim()){ USER.setName(n); PROF[MY_ID]=null; wantProfiles([MY_ID]); setTimeout(render, 300); }
});
// idea #67: the last hand as plain text to paste anywhere
function handText(room){
  var LH = room && room.lastHand; if(!LH) return '';
  function cs(cs0){ return (cs0||[]).map(function(c){ return ({14:'A',13:'K',12:'Q',11:'J',10:'T'}[c.r]||c.r)+c.s; }).join(' '); }
  var out = ['FELT Hold’em · Hand #'+LH.n+' · blinds '+fmt(room.settings.smallBlind)+'/'+fmt(room.settings.bigBlind)+' · pot '+fmt(LH.pot)];
  if(LH.board && LH.board.length) out.push('Board: ['+cs(LH.board)+']');
  (LH.shown||[]).forEach(function(x){ out.push(detok(x.name)+' shows ['+cs(x.cards)+'] '+x.hand); });
  (LH.won||[]).forEach(function(w){ out.push(detok(w.name)+' won '+fmt(w.amount)+(w.hand?' with '+w.hand:'')); });
  return out.join('\n');
}
function copyHand(){
  var txt = handText(L.room); if(!txt) return;
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function(){ toast('Hand copied.'); }, function(){ toast('Couldn’t copy. Your browser blocked it.'); });
  else toast('Copying isn’t available in this browser.');
}
function copyLink(){
  var url = location.origin+location.pathname+'#room-'+L.code;
  if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(url).then(function(){ toast('Invite link copied. Code: '+L.code); }, function(){ toast('Room code: '+L.code); }); }
  else toast('Room code: '+L.code);
}
document.addEventListener('keydown', function(e){
  if(e.key==='Escape'){ if(L.modal){ L.modal=null; render(); return; } if(typeof CP!=='undefined' && CP.modal && !(CP.spin && CP.spin.going) && !(typeof SL!=='undefined' && SL.spinning)){ CP.modal=null; cRenderModal(); return; } }
  if(L.screen!=='room' || !L.room || L.modal) return;
  // table hotkeys only when nothing is open on top of the table, and never on Ctrl/Cmd/Alt combos (Ctrl+C must not Call)
  if(e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if(typeof CP!=='undefined' && CP.modal) return;
  var tg = e.target.tagName; if(tg==='INPUT' || tg==='TEXTAREA' || tg==='SELECT') { if(e.target.type!=='range') return; }
  var room=L.room, me=mySeat(room), k=e.key.toLowerCase();
  if(k==='x'){ L.hideCards = !L.hideCards; applyLook(); toast(L.hideCards ? 'Your cards are hidden. Press X to show them.' : 'Your cards are showing again.'); return; }   // idea #334: panic-hide for streamers
  if(room.game==='poker' && room.phase==='hand' && room.turnSeat===me){
    var Lg=FE.legal(room, me); if(!Lg) return;
    if(k==='f') pokerDo('fold'); else if(k==='c') pokerDo(Lg.canCheck?'check':'call'); else if(k==='r' && Lg.canRaise) pokerDo(L.raise>=Lg.maxTo?'allin':(Lg.isBet?'bet':'raise'), L.raise);
  } else if(room.game==='inbetween' && room.phase==='turn' && room.ib && room.ib.seat===me){
    if(k==='p') ibDo('pass'); else if(k==='b') ibDo('bet');
  } else if(room.game==='blackjack' && room.phase==='playing' && room.turn.seat===me){
    var B=FE.bjLegal(room, me); if(!B) return;
    if(k==='h' && B.hit) bjDo('hit'); else if(k==='s') bjDo('stand'); else if(k==='d' && B.double) bjDo('double'); else if(k==='p' && B.split) bjDo('split'); else if(k==='u' && B.surr) bjDo('surrender');
  }
});
// sliders always reach their top value, even when the range isn't a whole number of steps
document.addEventListener('input', function(e){ var el = e.target; if(!el || el.type!=='range') return;
  var st = +(el.getAttribute('data-step') || el.step) || 1, mx = +el.max, v = +el.value;
  if(v + st > mx){ if(v !== mx){ if(!el.getAttribute('data-step')) el.setAttribute('data-step', el.step); el.step = 'any'; el.value = mx; } }
  else if(el.getAttribute('data-step')){ el.step = el.getAttribute('data-step'); el.removeAttribute('data-step'); el.value = Math.round(v); }
}, true);
// keep animations honest: re-render the stage a few times a second while something is moving
setInterval(function(){ if(animLive && L.screen==='room' && L.room && document.visibilityState==='visible') renderStage(); }, 1200);

/*@COMP@*/
/* ---------- boot ---------- */
window.addEventListener('hashchange', function(){ var c=parseHash(); if(c && DB && c!==L.code) enterRoom(c); else if(!c && L.screen==='room' && L.code && !/#/.test(location.hash||'')) goLanding(); });
async function boot(){
  render();
  try{
    USER = await claude.use('user');
    DB = await claude.use('db');
  }catch(e){ console.error(e); }
  if(!DB || !USER){
    $('app').innerHTML = '<div class="land"><section class="hero"><h1>FELT</h1><p>'+(window.FELT_WEB?'Couldn’t reach the game server. Check your connection and refresh.':'Sign in to Claude, and make sure this page has been shared with you, to play with friends.')+'</p></section></div>';
    return;
  }
  MY_ID = await USER.id();
  if(!MY_ID){ $('app').innerHTML = '<div class="land"><section class="hero"><h1>FELT</h1><p>We couldn’t identify you on this page. Sign in to Claude and open the link again.</p></section></div>'; return; }
  HOLDER = MY_ID+':'+Math.random().toString(36).slice(2,8);
  try{ var cw = await USER.can('data.write'); if(cw===false) CAN_WRITE=false; }catch(e){}
  wantProfiles([MY_ID]);
  var c = parseHash();
  if(c){ FORM.code = c; enterRoom(c); }
  else { L.screen='landing'; render(); setTimeout(offerRejoin, 1500); }
  // back on the network (Wi-Fi to 5G, laptop wakes): pull the latest table at once instead of waiting for the next change
  if(window.FELT_NET) FELT_NET.onConnect(function(){ if(L.screen==='room' && L.code) refetch(); });
}
window.addEventListener('beforeunload', function(){ if(DB && L.code && MY_ID) try{ DB.doc('rooms/'+L.code+'/presence/'+MY_ID).delete(); }catch(e){} });
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', boot); else boot();
/* ---------- hands-on chips: drag chips onto the table instead of pressing buttons ----------
   Blackjack: drag any chip from the chip bar up onto the felt to add it to your bet (a tap still works).
   Hold'em raise and In-Between bet: grab your stack and push it up onto the table; how far you push sets the amount,
   let go over the table to bet it, drop it back on the controls to change your mind. */
function grabHTML(kind){ return '<div class="chipgrab" data-grab="'+kind+'" title="Drag your chips up onto the table"><i></i><i></i><i></i><i></i><span>Drag</span></div>'; }
var GRAB = null;
function grabGhost(n){ var g = document.createElement('div'); g.className = 'chipghost'; for(var k=0;k<n;k++){ var c = document.createElement('i'); c.style.setProperty('--k', k); g.appendChild(c); } var b = document.createElement('b'); g.appendChild(b); document.body.appendChild(g); return g; }
function grabSet(n){ var g = GRAB && GRAB.ghost; if(!g) return; var have = g.querySelectorAll('i').length; while(have < n){ var c = document.createElement('i'); c.style.setProperty('--k', have); g.insertBefore(c, g.querySelector('b')); have++; } while(have > n){ g.removeChild(g.querySelectorAll('i')[have-1]); have--; } }
document.addEventListener('pointerdown', function(e){
  var t = e.target.closest && e.target.closest('[data-grab], .chipbtn[data-chip]'); if(!t || t.disabled || e.button > 0) return;
  var kind = t.getAttribute('data-grab') || 'chip', box = (t.closest('.acts') || t).getBoundingClientRect();
  GRAB = { kind: kind, el: t, x0: e.clientX, y0: e.clientY, top: box.top, moved: false, ghost: null, col: kind==='chip' ? getComputedStyle(t).getPropertyValue('--c') : '' };
  if(kind !== 'chip') e.preventDefault();
}, true);
document.addEventListener('pointermove', function(e){
  var G = GRAB; if(!G) return;
  if(!G.moved){ if(Math.hypot(e.clientX-G.x0, e.clientY-G.y0) < 8) return; G.moved = true; G.ghost = grabGhost(G.kind==='chip' ? 1 : 2); if(G.col) G.ghost.style.setProperty('--c', G.col); document.documentElement.classList.add('grabbing'); try{ sound('chip'); }catch(er){} }
  e.preventDefault();
  G.ghost.style.transform = 'translate('+(e.clientX-28)+'px,'+(e.clientY-40)+'px)';
  var over = e.clientY < G.top - 30; G.ghost.classList.toggle('over', over);
  var lab = G.ghost.querySelector('b');
  if(G.kind === 'chip'){ lab.textContent = over ? '+'+fmt(+G.el.getAttribute('data-chip')) : ''; return; }
  var sl = $(G.kind==='raise' ? 'raiseSl' : 'ibAmt'); if(!sl) return;
  var mn = +sl.min, mx = +sl.max, st = +sl.step || 1, f = Math.max(0, Math.min(1, (G.y0 - e.clientY - 20) / Math.max(200, innerHeight*0.42)));
  var v = Math.round((mn + (mx-mn)*Math.pow(f, 1.6)) / st) * st; v = Math.max(mn, Math.min(mx, v));
  if(+sl.value !== v){ sl.value = v; sl.dispatchEvent(new Event('input', {bubbles:true})); if(Math.random() < 0.35) try{ sound('chip'); }catch(er){} }
  grabSet(2 + Math.round(f*8)); lab.textContent = (v >= mx ? 'ALL-IN ' : '')+fmt(v);
}, {passive:false});
function grabEnd(e){
  var G = GRAB; GRAB = null; document.documentElement.classList.remove('grabbing'); if(!G || !G.moved) return;
  var over = e && e.clientY < G.top - 30, g = G.ghost;
  if(over){
    g.classList.add('drop');
    if(G.kind === 'chip'){ if(!G.el.disabled && document.body.contains(G.el)) G.el.click(); else { var same = document.querySelector('.chipbtn[data-chip="'+G.el.getAttribute('data-chip')+'"]'); if(same && !same.disabled) same.click(); } }
    else { var b = G.kind==='raise' ? $('raiseBtn') : document.querySelector('[data-a="ibbet"]'); if(b && !b.disabled) b.click(); }
  } else g.classList.add('back');
  setTimeout(function(){ g.remove(); }, 420);
}
document.addEventListener('pointerup', grabEnd, true);
document.addEventListener('pointercancel', function(){ grabEnd(null); }, true);
})();

