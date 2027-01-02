/* =====================================================================================================
   FELT Speedway: the menus, the in-race HUD and the network (inserted into ui.js by build.sh).
   The 3D track, karts and camera live in src/kart3d.js (window.FELT_KART); the rules in src/karts.js;
   the server in server/karts.js. Three ways to drive: Race bots (Rookie / Club / Pro, small prizes),
   Race friends (a lobby with an optional chip wager, winner takes the pot) and Time trial (lap records).
   ===================================================================================================== */
var KTS = window.KTS = { open:false, view:'home', races:[], top:[], me:null, race:null, err:'', busy:false, form:{ laps:3, bots:5, level:'normal', wager:0, priv:false }, friends:null, hud:null, lastLapNote:0, done:null };
function ktEl(id){ var el = document.getElementById(id); if(!el){ el = document.createElement('div'); el.id = id; document.body.appendChild(el); } return el; }
function ktMe(){ return CP && CP.me && CP.me.player ? CP.me.player : null; }
function ktT(ms){ return window.FELT_KARTS ? window.FELT_KARTS.fmtTime(ms) : ''; }
(function(){
  var css = ''+
  '#ktUI{position:fixed;z-index:60;left:18px;top:calc(18px + env(safe-area-inset-top,0px));width:min(380px,calc(100% - 36px));max-height:calc(100% - 36px);overflow:auto;padding:20px 20px 18px;border-radius:22px;background:linear-gradient(180deg,#191410f2,#0e0c0af6);border:1px solid #e9bd5555;box-shadow:0 30px 80px #000c,inset 0 1px 0 #ffffff14;color:#eef2f8;font:500 14px/1.4 Inter,system-ui,sans-serif;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}'+
  '#ktUI:empty{display:none}'+
  '#ktUI h2{margin:0 0 2px;font:700 26px/1.1 Cinzel,Georgia,serif;letter-spacing:.14em;background:linear-gradient(180deg,#fff3c4,#e9bd55);-webkit-background-clip:text;background-clip:text;color:transparent}'+
  '#ktUI .sub{color:#b9ad94;font-size:12.5px;margin-bottom:14px}'+
  '#ktUI .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 14px}'+
  '#ktUI .stats div{background:#ffffff0d;border:1px solid #ffffff14;border-radius:12px;padding:8px 6px;text-align:center}#ktUI .stats b{display:block;font:800 16px Inter;color:#fff}#ktUI .stats small{color:#b9ad94;font-size:11px}'+
  '#ktUI .big{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 9px;padding:12px 14px;border-radius:14px;border:1px solid #ffffff1c;background:#ffffff0c;color:#fff;font:700 15px Inter;text-align:left;cursor:pointer;transition:background .2s,transform .15s}'+
  '#ktUI .big:hover{background:#e9bd551f;transform:translateY(-1px)}#ktUI .big i{font-style:normal;font-size:22px;width:30px;text-align:center;color:#e9bd55}#ktUI .big .ico{width:24px;height:24px;display:block;margin:auto}#ktInv .ico{width:20px;height:20px;color:#e9bd55;flex:none}#ktUI .big span{display:block;font:500 12px Inter;color:#b9ad94;margin-top:2px}'+
  '#ktUI .go{width:100%;padding:13px;border:0;border-radius:14px;background:linear-gradient(180deg,#f3d98d,#c9a24e);color:#1b1203;font:900 16px Inter;letter-spacing:.06em;cursor:pointer;box-shadow:0 8px 24px #0008;margin-top:6px}'+
  '#ktUI .go:disabled{opacity:.5;cursor:default}'+
  '#ktUI .ghost{background:none;border:0;color:#b9ad94;font:600 13px Inter;cursor:pointer;padding:8px 0;margin-top:4px}#ktUI .ghost+.ghost{margin-left:22px}#ktUI .ghost:hover{color:#ffe7b0}'+
  '#ktUI .row{display:flex;gap:6px;margin:6px 0 12px;flex-wrap:wrap}#ktUI label.l{display:block;color:#b9ad94;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-top:6px}'+
  '#ktUI .seg{flex:1;min-width:52px;padding:9px 6px;border-radius:10px;border:1px solid #ffffff1c;background:#ffffff0a;color:#efe6d2;font:700 13px Inter;cursor:pointer}#ktUI .seg.on{background:#e8cd85;border-color:#e8cd85;color:#1b1203}'+
  '#ktUI input.num{width:100%;padding:10px 12px;border-radius:10px;border:1px solid #ffffff22;background:#110f0c;color:#fff;font:700 15px Inter;box-sizing:border-box}'+
  '#ktUI .list>div{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:12px;background:#ffffff0a;margin-bottom:6px}#ktUI .list .dot{width:12px;height:12px;border-radius:50%;flex:none}#ktUI .list .nm{flex:1;font-weight:700}#ktUI .list button{padding:6px 12px;border-radius:9px;border:0;background:#e8cd85;color:#1b1203;font:800 12px Inter;cursor:pointer}'+
  '#ktUI .err{color:#ff9a8f;font-weight:700;margin:6px 0}#ktUI .fine{color:#a09580;font-size:12px;margin-top:10px}'+
  '#ktUI table{width:100%;border-collapse:collapse;margin:8px 0}#ktUI td{padding:7px 4px;border-bottom:1px solid #ffffff12}#ktUI td.p{font:900 16px Inter;width:34px}#ktUI tr.ktmine td{color:#ffd24a}'+
  '#ktHud{position:fixed;inset:0;z-index:55;pointer-events:none;font-family:Inter,system-ui,sans-serif;color:#fff}'+
  '#ktHud .tl{position:absolute;left:18px;top:calc(16px + env(safe-area-inset-top,0px));background:#0e0c0acc;border:1px solid #ffffff1c;border-radius:16px;padding:10px 16px;min-width:170px}'+
  '#ktHud .pos{font:900 42px/1 Inter}#ktHud .pos small{font:800 18px Inter;color:#b9ad94}#ktHud .lap{font:800 15px Inter;margin-top:4px}#ktHud .tm{font:700 14px/1.5 ui-monospace,Menlo,monospace;color:#efe6d2}'+
  '#ktHud .tr{position:absolute;right:18px;top:calc(16px + env(safe-area-inset-top,0px));display:flex;gap:8px;pointer-events:auto}#ktHud .tr button{padding:9px 14px;border-radius:12px;border:1px solid #ffffff2a;background:#0e0c0acc;color:#fff;font:800 13px Inter;cursor:pointer}'+
  '#ktHud .spd{position:absolute;right:22px;bottom:calc(22px + env(safe-area-inset-bottom,0px));text-align:right}#ktHud .spd b{font:900 64px/0.9 Inter;letter-spacing:-.02em;text-shadow:0 4px 18px #000a}#ktHud .spd small{display:block;font:800 13px Inter;color:#b9ad94;letter-spacing:.2em}'+
  '#ktHud .ord{position:absolute;left:18px;top:calc(150px + env(safe-area-inset-top,0px));font:700 13px Inter}#ktHud .ord div{display:flex;align-items:center;gap:8px;background:#0e0c0aaa;margin-bottom:3px;padding:4px 10px 4px 6px;border-radius:8px;min-width:150px}#ktHud .ord i{width:4px;height:16px;border-radius:2px}#ktHud .ord .ktme{background:#ff4a3dcc}'+
  '#ktHud .msg{position:absolute;left:50%;top:26%;transform:translateX(-50%);font:900 44px Inter;letter-spacing:.04em;text-shadow:0 6px 24px #000c;white-space:nowrap;text-align:center}#ktHud .msg small{display:block;font:800 18px Inter;color:#ffd24a}'+
  '#ktHud .warn{color:#ff6a4d}#ktHud .note{position:absolute;left:50%;bottom:calc(30px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);font:800 14px Inter;background:#0e0c0acc;padding:8px 14px;border-radius:12px;white-space:nowrap}'+
  '#ktHud .lights{position:absolute;left:50%;top:14%;transform:translateX(-50%);display:flex;gap:12px;background:#0a0a0acc;padding:12px 16px;border-radius:16px}#ktHud .lights i{width:40px;height:40px;border-radius:50%;background:#2a0606;box-shadow:inset 0 -4px 8px #0008}#ktHud .lights i.r{background:#ff2a1a;box-shadow:0 0 22px #ff2a1a}#ktHud .lights.g i{background:#2bff6a;box-shadow:0 0 22px #2bff6a}'+
  '#ktHud .touch{position:absolute;left:0;right:0;bottom:0;height:46%;pointer-events:none}#ktHud .touch button{position:absolute;bottom:calc(26px + env(safe-area-inset-bottom,0px));width:84px;height:84px;border-radius:50%;border:2px solid #ffffff44;background:#0e0c0a88;color:#fff;font:900 26px Inter;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none}'+
  '#ktHud .mini{position:absolute;right:18px;top:calc(70px + env(safe-area-inset-top,0px));width:170px;height:140px;background:#0e0c0aaa;border-radius:14px;border:1px solid #ffffff1c}'+
  '#ktFade{position:fixed;inset:0;z-index:80;background:#000;opacity:0;pointer-events:none;transition:opacity .45s}#ktFade.on{opacity:1}#ktFade div{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:700 22px Cinzel,Georgia,serif;letter-spacing:.2em;color:#f0d79c}'+
  'body.ktOn #cz>*:not(#czc):not(#toast):not(#fx){display:none!important}body.ktOn #mailBtn,body.ktDrive #fbBtn{display:none!important}'+
  '#ktInv{position:fixed;z-index:90;left:50%;top:16px;transform:translateX(-50%);background:#14110df4;border:1px solid #e9bd5588;border-radius:16px;padding:12px 16px;color:#fff;font:600 14px Inter;box-shadow:0 20px 50px #000a;display:flex;gap:10px;align-items:center}#ktInv button{padding:8px 14px;border-radius:10px;border:0;background:#e8cd85;color:#1b1203;font:800 13px Inter;cursor:pointer}#ktInv .x{background:#ffffff1a}'+
  '#ktHud.tch:has(.lights) .spd{opacity:0}'+
  '#ktHud.tch .spd{right:auto;left:50%;transform:translateX(-50%);bottom:auto;top:calc(70px + env(safe-area-inset-top,0px));text-align:center}#ktHud.tch .spd b{font-size:38px}#ktHud.tch .spd small{font-size:10px}'+
  '@media (max-width:640px){#ktHud .tl{padding:8px 12px;min-width:0}#ktHud .pos{font-size:32px}#ktHud .tr{top:auto;bottom:calc(122px + env(safe-area-inset-bottom,0px));left:14px;right:auto;flex-direction:column;gap:6px}#ktHud .tr button{padding:7px 10px;font-size:11px}#ktUI{left:10px;right:10px;top:auto;bottom:calc(10px + env(safe-area-inset-bottom,0px));width:auto;max-height:66%}#ktHud .spd b{font-size:44px}#ktHud .ord{display:none}#ktHud .mini{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();

/* ---------------- network ---------------- */
if(window.FELT_NET){
  window.FELT_NET.on('kart.list', function(d){ KTS.races = (d && d.races) || []; KTS.live = (d && d.live) || []; if(KTS.open && KTS.view==='home') ktRender(); });
  window.FELT_NET.on('kart.ghost', function(g){ KTS.ghost = g; var K = window.FELT_KART; if(K) K.ghost = g; });
  window.FELT_NET.on('kart.top', function(t){ KTS.top = t || []; var K = window.FELT_KART; if(K) K.board(KTS.top); });
  window.FELT_NET.on('kart.state', function(st){ ktGotRace(st); });
  window.FELT_NET.on('kart.pos', function(d){ var K = window.FELT_KART; if(K && K.on) K.pos(d); });
  window.FELT_NET.on('kart.lap', function(d){ var me = ktMe(); if(!me || d.pid!==me.id) return; KTS.lapNote = { ms:d.ms, pb:d.pb, rec:d.rec, t:Date.now() }; if(d.rec){ sound && sound('win'); ktSendGhost(d.ms); } });
  window.FELT_NET.on('kart.record', function(d){ if(!KTS.open) toast(d.name+' set a new Speedway lap record: '+ktT(d.ms)+'!'); });
  window.FELT_NET.on('kart.closed', function(d){ if(KTS.watchId && d.id===KTS.watchId){ ktStopWatch(); toast(d.why||'That race closed.'); return; } if(KTS.race && d.id===KTS.race.id){ KTS.race = null; KTS.view='home'; toast(d.why||'The race closed.'); ktRender(); } });
  window.FELT_NET.on('kart.invited', function(d){ ktInvite(d); });
}
function ktHello(){ return cCall('kart.hello').then(function(r){ KTS.races = r.races||[]; KTS.live = r.live||[]; KTS.top = r.top||[]; if(r.ghost!==undefined){ KTS.ghost = r.ghost; if(window.FELT_KART) window.FELT_KART.ghost = r.ghost; } KTS.me = r.me; var K = window.FELT_KART; if(K) K.board(KTS.top); if(r.race && r.race.state!=='done'){ ktGotRace(r.race); } ktRender(); }).catch(function(){}); }
function ktGotRace(st){
  if(!st) return; var K = window.FELT_KART, me = ktMe(); if(!me) return;
  var mine = st.members.some(function(m){ return m.pid===me.id; });
  if(!mine && KTS.watchId===st.id){
    if(K) K.off = (st.now||Date.now()) - Date.now();
    if(st.state==='count' || st.state==='run'){ if(K && K.on) K.watch(st); if(KTS.view!=='watch'){ KTS.view='watch'; ktRender(); } return; }
    if(st.state==='done'){ KTS.done = st; KTS.doneWatch = true; KTS.watchId = null; clearInterval(KTS.watchT); KTS.watchT = null; if(K) K.unwatch(); cCall('kart.unspec').catch(function(){}); KTS.view='results'; ktRender(); ktHello(); }
    return;
  }
  if(!mine){ if(KTS.race && KTS.race.id===st.id){ KTS.race = null; KTS.view='home'; ktRender(); } return; }
  if(K) K.off = (st.now||Date.now()) - Date.now();
  var was = KTS.race; KTS.race = st;
  if(st.state==='lobby'){ KTS.view='lobby'; ktRender(); return; }
  if(st.state==='count' || st.state==='run'){
    if(!KTS.open) ktOpen(true);
    if(K && K.on) K.race(st, me.id, null);
    var mm = st.members.find(function(m){ return m.pid===me.id; }); if(mm && mm.fin!=null && K) K.finish(mm.fin);
    KTS.view='drive'; ktRender(); ktHudStart(); return;
  }
  if(st.state==='done'){ KTS.done = st; KTS.doneWatch = false; KTS.view='results'; ktHudStop(); if(K) K.stopDriving(); ktRender(); ktHello(); if(was && was.state!=='done') sound && sound('win'); }
}
// my kart crossed checkpoint c (the n-th since the start)
var KTUI = window.KTUI = {
  cp: function(c, n){ cCall('kart.cp', { cp:c }).then(function(r){ if(r && r.fin!=null){ var K = window.FELT_KART; if(K) K.finish(r.fin); } if(r && r.ok===false && r.why==='fast') KTS.note = 'Lap not counted (missed a section)'; }).catch(function(){}); },
  pos: function(p){ if(window.FELT_NET) window.FELT_NET.emit('kart.pos', p); },
  esc: function(){ if(KTS.view==='drive'){ ktLeaveRace(); } else if(KTS.view==='watch'){ ktStopWatch(); } else ktClose(); }
};

/* ---------------- open / close ---------------- */
function ktOpen(quiet){
  var K = window.FELT_KART; if(!K || !K.ready || !window.FELT_KARTS){ toast('The Speedway is still loading. Try again in a second.'); return; }
  if(KTS.open) return;
  if(K.room && K.near){ KTS.open = true; document.body.classList.add('ktOn'); K.enter(); if(KTS.view!=='drive') KTS.view = 'home'; KTS.err=''; ktHello(); setTimeout(ktRender, quiet ? 0 : 650); return; }   // you are in the pit hall: just get in
  var f = ktEl('ktFade'); f.innerHTML = '<div>FELT SPEEDWAY</div>'; f.classList.add('on');
  setTimeout(function(){
    KTS.open = true; document.body.classList.add('ktOn'); K.enter(); KTS.view = KTS.view==='drive' ? 'drive' : 'home'; KTS.err='';
    ktRender(); ktHello(); setTimeout(function(){ f.classList.remove('on'); }, 250);
  }, quiet ? 0 : 420);
}
function ktClose(){
  if(!KTS.open) return; var K = window.FELT_KART, f = ktEl('ktFade'); f.innerHTML = '<div>BACK TO THE CASINO</div>'; f.classList.add('on');
  if(KTS.race && KTS.race.state!=='done') cCall('kart.leave').catch(function(){});
  cCall('kart.bye').catch(function(){});
  if(KTS.watchId){ cCall('kart.unspec').catch(function(){}); KTS.watchId = null; clearInterval(KTS.watchT); KTS.watchT = null; }
  if(K && K.room) f.classList.remove('on');
  setTimeout(function(){ KTS.open = false; KTS.race = null; KTS.view='home'; ktHudStop(); document.body.classList.remove('ktOn'); if(K) K.exit(); ktEl('ktUI').innerHTML=''; ktEl('ktUI')._h=''; var C = window.FELT_CASINO; if(typeof CZ!=='undefined'){ CZ.sel = null; } if(typeof czRender==='function') czRender(); setTimeout(function(){ f.classList.remove('on'); }, 250); }, K && K.room ? 0 : 420);
}
function ktLeaveRace(){
  var st = KTS.race, K = window.FELT_KART;
  var warn = st && st.mode==='race' && st.wager>0 && (st.state==='run' || st.state==='count');
  if(warn && !confirmLeave()) return;
  cCall('kart.leave').then(function(){ KTS.race = null; KTS.view='home'; ktHudStop(); if(K) K.stopDriving(); ktRender(); ktHello(); }).catch(function(){});
  function confirmLeave(){ KTS.leaveAsk = (KTS.leaveAsk||0) + 1; if(KTS.leaveAsk < 2){ KTS.note = 'Press Esc again to quit. You lose your '+fmt(st.wager)+' chip stake.'; setTimeout(function(){ KTS.leaveAsk = 0; }, 3000); return false; } KTS.leaveAsk = 0; return true; }
}

/* ---------------- watching from the stands ---------------- */
function ktWatchRace(id){
  var K = window.FELT_KART; if(!K) return; KTS.err='';
  cCall('kart.spec', { id:id }).then(function(r){ if(!r || !r.race) return; KTS.watchId = id; K.off = (r.race.now||Date.now()) - Date.now(); K.watch(r.race); KTS.view='watch'; ktRender();
    clearInterval(KTS.watchT); KTS.watchT = setInterval(function(){ if(KTS.view==='watch') ktRender(); }, 400); }).catch(function(e){ KTS.err = e.message; ktRender(); });
}
function ktStopWatch(){ var K = window.FELT_KART; KTS.watchId = null; clearInterval(KTS.watchT); KTS.watchT = null; if(K && K.watching) K.unwatch(); cCall('kart.unspec').catch(function(){}); KTS.view='home'; ktRender(); ktHello(); }
// the record holder's browser hands the record lap to the server, so everyone can chase it as a ghost
function ktSendGhost(ms){ var K = window.FELT_KART, tr = K && K.lastTrace; if(!tr || !tr.pts || Math.abs(tr.ms - ms) > 600) return; cCall('kart.ghost', { ms:ms, pts:tr.pts }).catch(function(){}); }
// the screen at the Speedway gate on the casino floor asks for the live races and records now and then
window.ktPeek = function(){ var n = Date.now(); if(KTS.open || n - (KTS.peekT||0) < 20000 || !window.FELT_NET) return; KTS.peekT = n; cCall('kart.hello').then(function(r){ KTS.races = r.races||[]; KTS.live = r.live||[]; KTS.top = r.top||[]; if(r.ghost!==undefined) KTS.ghost = r.ghost; }).catch(function(){}); };

/* ---------------- actions ---------------- */
function ktNeedSign(){ if(ktMe()) return false; KTS.err = 'Sign in to race (your laps and chips save to your account).'; ktRender(); return true; }
function ktCreate(mode){
  if(ktNeedSign() || KTS.busy) return; KTS.busy = true; KTS.err='';
  var F = KTS.form, arg = mode==='tt' ? { mode:'tt' } : mode==='bots' ? { laps:F.laps, bots:F.bots, level:F.level, wager:0 } : { laps:F.laps, bots:F.fbots||0, level:F.level, wager:F.wager||0, priv:F.priv };
  cCall('kart.create', arg).then(function(r){
    KTS.busy = false; if(!r || !r.race) return;
    if(mode==='bots') return cCall('kart.start').then(function(s){ if(s && s.race) ktGotRace(s.race); });
    ktGotRace(r.race);
    if(mode==='friends') ktLoadFriends();
  }).catch(function(e){ KTS.busy = false; KTS.err = (e && e.message) || 'Could not start.'; ktRender(); });
}
function ktJoin(id){ if(ktNeedSign()) return; cCall('kart.join', { id:id }).then(function(r){ if(r && r.race) ktGotRace(r.race); }).catch(function(e){ KTS.err = e.message; ktRender(); }); }
function ktStart(){ KTS.err=''; cCall('kart.start').then(function(r){ if(r && r.race) ktGotRace(r.race); }).catch(function(e){ KTS.err = e.message; ktRender(); }); }
function ktSet(p){ cCall('kart.set', p).then(function(r){ if(r && r.race) ktGotRace(r.race); }).catch(function(e){ KTS.err = e.message; ktRender(); }); }
function ktLoadFriends(){ cCall('comp.friends').then(function(r){ KTS.friends = (r && r.friends) || []; ktRender(); }).catch(function(){}); }
function ktInviteF(pid){ cCall('kart.invite', { pid:pid }).then(function(){ toast('Invite sent.'); }).catch(function(e){ toast(e.message); }); }
function ktInvite(d){
  var el = ktEl('ktInv'); el.innerHTML = ICO.flag+' <span><b>'+esc(d.from)+'</b> invited you to a '+d.laps+'-lap kart race'+(d.wager? ' ('+fmt(d.wager)+' chips to enter)':'')+'</span><button data-k="y">Join</button><button class="x" data-k="n">Later</button>';
  el.style.display='flex'; el.onclick = function(e){ var k = e.target && e.target.getAttribute('data-k'); if(!k) return; el.style.display='none'; if(k==='y'){ if(!KTS.open) ktOpen(); setTimeout(function(){ ktJoin(d.id); }, 700); } };
  clearTimeout(KTS.invT); KTS.invT = setTimeout(function(){ el.style.display='none'; }, 20000);
}

/* ---------------- the menu card ---------------- */
function ktSeg(key, val, label, on){ return '<button class="seg'+(on?' on':'')+'" data-f="'+key+'" data-v="'+val+'">'+label+'</button>'; }
function ktRender(){
  var el = ktEl('ktUI'); if(!KTS.open){ el.innerHTML=''; el._h=''; return; }
  var h = '', me = ktMe(), M = KTS.me || {}, F = KTS.form, RC = window.FELT_KARTS.RACE;
  var err = KTS.err ? '<div class="err">'+esc(KTS.err)+'</div>' : '';
  if(KTS.view==='drive'){ el.innerHTML=''; el._h=''; return; }
  if(KTS.view==='home'){
    var tch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    h += '<h2>SPEEDWAY</h2><div class="sub">A 612 m kart circuit with five corners. '+(tch && innerWidth < 900 ? 'Steer with ◀ ▶, gas ▲, brake ■, and hold DRIFT to slide.' : 'W / ↑ gas, S / ↓ brake, A D / ← → steer, Space drifts, C changes the camera, R puts you back on track.')+'</div>';
    if(me) h += '<div class="stats"><div><b>'+(M.best? ktT(M.best):'—')+'</b><small>Best lap</small></div><div><b>'+(M.wins||0)+'</b><small>Wins</small></div><div><b>'+(M.races||0)+'</b><small>Races</small></div></div>';
    h += '<button class="big" data-a="v:bots"><i>'+ICO.kart+'</i><div>Race the bots<span>Rookie, Club or Pro drivers. Podium finishes pay chips.</span></div></button>';
    if(!window.FELT_DEMO) h += '<button class="big" data-a="v:friends"><i>'+ICO.flag+'</i><div>Race your friends<span>Make a race, invite friends, put chips on it.</span></div></button>';
    h += '<button class="big" data-a="tt"><i>'+ICO.clock+'</i><div>Time trial<span>Just you and the clock. Chase the lap record.</span></div></button>';
    var live = KTS.live || [];
    if(live.length){ h += '<label class="l">Live now</label><div class="list">'; live.forEach(function(r){ h += '<div><i class="dot" style="background:#ff2a1f"></i><span class="nm">'+esc(r.hostName)+'’s race</span><small>'+r.n+(r.n===1?' driver':' drivers')+(r.bots? ' + '+r.bots+' bots':'')+' · '+r.laps+(r.laps===1?' lap':' laps')+'</small><button data-w="'+r.id+'">Watch</button></div>'; }); h += '</div>'; }
    if(KTS.races.length){ h += '<label class="l">Open races</label><div class="list">'; KTS.races.forEach(function(r){ h += '<div><span class="nm">'+esc(r.hostName)+'’s race</span><small>'+r.n+' in · '+r.laps+' laps'+(r.wager? ' · '+fmt(r.wager)+' chips':'')+'</small><button data-j="'+r.id+'">Join</button></div>'; }); h += '</div>'; }
    h += err+'<button class="ghost" data-a="exit">← Back to the casino</button>';
    if(KTS.top && KTS.top[0]) h += '<div class="fine">Lap record: '+esc(KTS.top[0].name)+' '+ktT(KTS.top[0].ms)+'. Beat it for '+fmt(RC.RECORD_BONUS)+' chips (once a day).</div>';
  }
  else if(KTS.view==='bots'){
    var L = RC.LEVELS[F.level];
    h += '<h2>RACE BOTS</h2><div class="sub">Line up on the grid against computer drivers.</div>';
    h += '<label class="l">Drivers</label><div class="row">'+ktSeg('level','easy','Rookie',F.level==='easy')+ktSeg('level','normal','Club',F.level==='normal')+ktSeg('level','hard','Pro',F.level==='hard')+'</div>';
    h += '<label class="l">Laps</label><div class="row">'+RC.LAPS.map(function(n){ return ktSeg('laps',n,n,F.laps===n); }).join('')+'</div>';
    h += '<label class="l">Bots on the grid</label><div class="row">'+[1,3,5,7].map(function(n){ return ktSeg('bots',n,n,F.bots===n); }).join('')+'</div>';
    h += '<div class="fine">Prizes ('+L.name+'): 1st '+fmt(L.prize[0])+', 2nd '+fmt(L.prize[1])+', 3rd '+fmt(L.prize[2])+' chips with 3 or more bots, on your first '+RC.PRIZE_RACES_DAY+' bot races each day'+(KTS.me? ' ('+Math.max(0,KTS.me.prizeLeft)+' left today)':'')+'.</div>';
    h += err+'<button class="go" data-a="bots"'+(KTS.busy?' disabled':'')+'>START YOUR ENGINES</button><button class="ghost" data-a="v:home">← Back</button>';
  }
  else if(KTS.view==='friends'){
    h += '<h2>RACE FRIENDS</h2><div class="sub">Make a race, then invite friends or share it in Open races. Everyone puts in the same wager; the first real player over the line takes the whole pot.</div>';
    h += '<label class="l">Laps</label><div class="row">'+RC.LAPS.map(function(n){ return ktSeg('laps',n,n,F.laps===n); }).join('')+'</div>';
    h += '<label class="l">Wager per driver (chips, 0 = for fun)</label><input class="num" id="ktWager" type="number" min="0" step="100" value="'+(F.wager||0)+'">';
    h += '<label class="l">Fill the grid with bots</label><div class="row">'+[0,2,4].map(function(n){ return ktSeg('fbots',n,n?n+' bots':'No bots',(F.fbots||0)===n); }).join('')+'</div>';
    h += '<div class="row">'+ktSeg('priv',F.priv?0:1,F.priv?'Invite only':'Anyone can join',true)+'</div>';
    h += err+'<button class="go" data-a="friends"'+(KTS.busy?' disabled':'')+'>MAKE THE RACE</button><button class="ghost" data-a="v:home">← Back</button>';
    h += '<div class="fine">Bots never take chips. A wager needs two or more real players on different devices.</div>';
  }
  else if(KTS.view==='lobby' && KTS.race){
    var r = KTS.race, host = me && r.host===me.id;
    h += '<h2>THE GRID</h2><div class="sub">'+r.laps+' laps'+(r.wager? ' · '+fmt(r.wager)+' chips each · pot '+fmt(r.wager*r.members.length):' · for fun')+(r.bots? ' · '+r.bots+' bots':'')+'</div>';
    h += '<div class="list">'; r.members.forEach(function(m){ h += '<div><i class="dot" style="background:'+m.color+'"></i><span class="nm">'+esc(m.name)+(m.pid===r.host?' (host)':'')+'</span></div>'; }); h += '</div>';
    if(host){
      h += '<label class="l">Invite friends</label>';
      var fr = (KTS.friends||[]).filter(function(f){ return f.online && !r.members.some(function(m){ return m.pid===f.id; }); });
      if(KTS.friends==null) h += '<div class="fine">Loading friends…</div>'; else if(!fr.length) h += '<div class="fine">No friends online right now. Others can join from Open races'+(r.priv?' once you make it public':'')+'.</div>';
      else { h += '<div class="list">'; fr.forEach(function(f){ h += '<div><span class="nm">'+esc(f.name)+'</span><button data-inv="'+f.id+'">Invite</button></div>'; }); h += '</div>'; }
      h += err+'<button class="go" data-a="start">START THE RACE</button>';
    } else h += err+'<div class="fine">Waiting for '+esc(r.hostName)+' to start the race…</div>';
    h += '<button class="ghost" data-a="leave">Leave the grid</button>';
  }
  else if(KTS.view==='watch'){
    var K = window.FELT_KART, wi = K && K.watchInfo;
    h += '<h2>WATCHING</h2><div class="sub">From the stands'+(wi? ' · following <b style="color:'+wi.color+'">'+esc(wi.name)+'</b> (P'+wi.pos+' of '+wi.of+')':'')+'</div>';
    if(wi && wi.order.length){ h += '<div class="list">'; wi.order.forEach(function(r, i){ h += '<div><i class="dot" style="background:'+r.color+'"></i><span class="nm">'+(i+1)+'. '+esc(r.name)+(r.bot?' <small style="color:#8394ad">bot</small>':'')+'</span></div>'; }); h += '</div>'; }
    h += '<div class="row"><button class="seg" data-a="wprev">◀ Driver</button><button class="seg" data-a="wnext">Driver ▶</button><button class="seg on" data-a="wcam">'+(wi && wi.mode==='chase'?'Chase cam':'TV cameras')+'</button></div>';
    h += err+'<button class="ghost" data-a="wstop">Stop watching</button>';
  }
  else if(KTS.view==='results' && KTS.done){
    var d = KTS.done, mid = me && me.id, mine = (d.results||[]).find(function(x){ return x.pid===mid; });
    h += '<h2>'+(mine && mine.place===1 ? 'YOU WON!' : 'RESULTS')+'</h2><div class="sub">'+(d.mode==='tt'?'Time trial':d.laps+(d.laps===1?' lap':' laps'))+(d.wager && d.members.length>1? ' · pot '+fmt(d.wager*d.members.length):'')+'</div>';
    h += '<table>'; (d.results||[]).forEach(function(x){ h += '<tr'+(x.pid && x.pid===mid?' class="ktmine"':'')+'><td class="p">'+(x.place||'—')+'</td><td><i class="dot" style="display:inline-block;width:10px;height:10px;border-radius:50%;background:'+x.color+';margin-right:6px"></i>'+esc(x.name)+(x.human?'':' <small style="color:#8394ad">bot</small>')+'</td><td style="text-align:right">'+(x.dnf?'DNF':ktT(x.fin))+(x.won? '<br><small style="color:#2bd17e">+'+fmt(x.won)+' pot</small>':'')+(x.prize? '<br><small style="color:#2bd17e">+'+fmt(x.prize)+' prize</small>':'')+(x.capped? '<br><small>daily prizes used</small>':'')+'</td></tr>'; }); h += '</table>';
    if(mine && mine.best) h += '<div class="fine">Your best lap: '+ktT(mine.best)+'</div>';
    h += (KTS.doneWatch ? '' : '<button class="go" data-a="again">RACE AGAIN</button>')+'<button class="ghost" data-a="exit">Back to the casino</button><button class="ghost" data-a="v:home">Speedway menu</button>';
  }
  if(el._h !== h){ el._h = h; el.innerHTML = h; }
}
ktEl('ktUI').addEventListener('click', function(e){
  var t = e.target.closest ? e.target.closest('button') : null; if(!t) return;
  var F = KTS.form, a = t.getAttribute('data-a'), f = t.getAttribute('data-f');
  if(f){ var v = t.getAttribute('data-v'); F[f] = f==='level' ? v : f==='priv' ? v==='1' : +v; ktRender(); return; }
  if(t.getAttribute('data-j')){ ktJoin(+t.getAttribute('data-j')); return; }
  if(t.getAttribute('data-w')){ ktWatchRace(+t.getAttribute('data-w')); return; }
  var K = window.FELT_KART;
  if(a==='wprev' && K){ K.watchNext(-1); ktRender(); return; } if(a==='wnext' && K){ K.watchNext(1); ktRender(); return; } if(a==='wcam' && K){ K.watchMode(); ktRender(); return; } if(a==='wstop'){ ktStopWatch(); return; }
  if(t.getAttribute('data-inv')){ ktInviteF(t.getAttribute('data-inv')); return; }
  if(!a) return; KTS.err='';
  if(a.indexOf('v:')===0){ KTS.view = a.slice(2); ktRender(); return; }
  if(a==='exit') return ktClose();
  if(a==='tt') return ktCreate('tt');
  if(a==='bots') return ktCreate('bots');
  if(a==='friends'){ var w = document.getElementById('ktWager'); F.wager = Math.max(0, Math.floor(+(w && w.value) || 0)); return ktCreate('friends'); }
  if(a==='start') return ktStart();
  if(a==='leave') return cCall('kart.leave').then(function(){ KTS.race=null; KTS.view='home'; ktRender(); ktHello(); });
  if(a==='again'){ var d = KTS.done; KTS.done = null; if(d && d.mode==='tt') return ktCreate('tt'); if(d && d.members.length>1){ KTS.view='friends'; ktRender(); return; } KTS.form.laps = d ? d.laps : F.laps; KTS.form.level = d ? d.level : F.level; return ktCreate('bots'); }
});
ktEl('ktUI').addEventListener('input', function(e){ if(e.target && e.target.id==='ktWager') KTS.form.wager = Math.max(0, Math.floor(+e.target.value||0)); });

/* ---------------- the in-race HUD ---------------- */
function ktHudStart(){
  if(KTS.hudT) return; var el = ktEl('ktHud');
  var touch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  el.innerHTML = '<div class="tl"></div><div class="ord"></div><div class="tr"><button data-h="cam">Camera</button><button data-h="reset">Reset</button><button data-h="quit">Quit</button></div><canvas class="mini" width="340" height="280"></canvas><div class="spd"><b>0</b><small>MPH</small></div><div class="msgw"></div><div class="lightsw"></div><div class="notew"></div>'+
    (touch ? '<div class="touch"><button data-t="left" style="left:18px">◀</button><button data-t="right" style="left:110px">▶</button><button data-t="drift" style="right:62px;bottom:calc(122px + env(safe-area-inset-bottom,0px));width:64px;height:64px;font-size:12px">DRIFT</button><button data-t="brake" style="right:110px">■</button><button data-t="gas" style="right:18px;background:#e0261bcc">▲</button></div>' : '');
  el.style.display = 'block'; el.className = touch ? 'tch' : '';
  el.querySelector('.tr').onclick = function(e){ var k = e.target.getAttribute('data-h'), K = window.FELT_KART; if(k==='cam' && K) K.camMode(); if(k==='reset' && K) K.reset(); if(k==='quit') ktLeaveRace(); };
  Array.prototype.forEach.call(el.querySelectorAll('[data-t]'), function(b){ var k = b.getAttribute('data-t'), K = window.FELT_KART;
    b.addEventListener('pointerdown', function(e){ e.preventDefault(); K.touch(k, true); }); ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ b.addEventListener(ev, function(){ K.touch(k, false); }); }); });
  KTS.hudT = setInterval(ktHudPaint, 100); document.body.classList.add('ktDrive');
}
function ktHudStop(){ clearInterval(KTS.hudT); KTS.hudT = null; document.body.classList.remove('ktDrive'); var el = document.getElementById('ktHud'); if(el){ el.innerHTML=''; el.style.display='none'; } }
function ktHudPaint(){
  var K = window.FELT_KART, el = document.getElementById('ktHud'); if(!K || !el) return; var H = K.hud, st = KTS.race; if(!H || !st) return;
  var now = Date.now() + ((st.now||Date.now()) - (st._rx||Date.now())), left = st.t0 - (Date.now() + (K.off||0));
  var q = function(s){ return el.querySelector(s); };
  q('.tl').innerHTML = H.tt ? '<div class="lap">TIME TRIAL</div><div class="tm">Lap '+ktT(H.cur)+'<br>Last '+(H.last?ktT(H.last):'—')+'<br>Best '+(H.best?ktT(H.best):'—')+'</div>'
    : '<div class="pos">'+H.pos+'<small>/'+H.of+'</small></div><div class="lap">LAP '+H.lap+' / '+H.laps+'</div><div class="tm">'+ktT(H.cur)+'<br>Best '+(H.best?ktT(H.best):'—')+'</div>';
  q('.ord').innerHTML = H.tt ? '' : H.order.map(function(r, i){ return '<div class="'+(r.me?'ktme':'')+'"><i style="background:'+r.color+'"></i>'+(i+1)+'. '+esc(String(r.name))+'</div>'; }).join('');
  q('.spd b').textContent = Math.round(Math.abs(H.v) * 2.237);
  // start lights
  var lw = q('.lightsw');
  if(left > 0){ var n = Math.max(0, Math.min(5, Math.ceil(5 - left / (window.FELT_KARTS.RACE.COUNT_MS / 5.25)))); var s = '<div class="lights">'; for(var i=0;i<5;i++) s += '<i class="'+(i<n?'r':'')+'"></i>'; lw.innerHTML = s+'</div>'; }
  else if(left > -1200) lw.innerHTML = '<div class="lights g"><i></i><i></i><i></i><i></i><i></i></div>'; else lw.innerHTML = '';
  // big messages
  var msg = '';
  if(H.done) msg = (H.pos===1 && !H.tt ? 'WINNER!' : 'FINISHED')+'<small>'+ktT(H.done)+' · P'+H.pos+'</small>';
  else if(left > -1200 && left <= 0) msg = 'GO!';
  else if(H.wrong) msg = '<span class="warn">WRONG WAY</span>';
  else if(KTS.lapNote && Date.now() - KTS.lapNote.t < 2600) msg = (KTS.lapNote.rec ? 'NEW TRACK RECORD!' : KTS.lapNote.pb ? 'PERSONAL BEST' : 'LAP')+'<small>'+ktT(KTS.lapNote.ms)+'</small>';
  else if(!H.tt && H.lap===H.laps && H.n > 1 && H.cur < 2500 && H.laps>1) msg = 'FINAL LAP';
  q('.msgw').innerHTML = msg ? '<div class="msg">'+msg+'</div>' : '';
  var note = KTS.note || (H.slip ? 'Slipstream' : H.grass ? 'Off the track: get back on the tarmac' : '');
  q('.notew').innerHTML = note ? '<div class="note">'+esc(note)+'</div>' : ''; if(KTS.note && !KTS.noteT){ KTS.noteT = setTimeout(function(){ KTS.note=''; KTS.noteT=null; }, 2500); }
  ktMini(q('.mini'), H);
}
function ktMini(cv, H){
  if(!cv || !cv.getContext) return; var g = cv.getContext('2d'), TR = window.FELT_KARTS.TR, W = cv.width, Hh = cv.height;
  if(!KTS.miniB){ var x0=1e9,x1=-1e9,z0=1e9,z1=-1e9; for(var i=0;i<TR.N;i++){ x0=Math.min(x0,TR.X[i]); x1=Math.max(x1,TR.X[i]); z0=Math.min(z0,TR.Z[i]); z1=Math.max(z1,TR.Z[i]); } var s = Math.min((W-30)/(x1-x0),(Hh-30)/(z1-z0)); KTS.miniB = { s:s, ox:(W-(x1-x0)*s)/2 - x0*s, oz:(Hh-(z1-z0)*s)/2 - z0*s }; }
  var B = KTS.miniB, P = function(x,z){ return [x*B.s+B.ox, z*B.s+B.oz]; };
  g.clearRect(0,0,W,Hh); g.lineWidth = 9; g.strokeStyle = '#3b3e44'; g.lineJoin='round'; g.beginPath(); for(var k=0;k<=TR.N;k+=3){ var p = P(TR.X[k%TR.N], TR.Z[k%TR.N]); k? g.lineTo(p[0],p[1]) : g.moveTo(p[0],p[1]); } g.closePath(); g.stroke();
  g.lineWidth = 2; g.strokeStyle = '#ffffff55'; g.stroke();
  var s0 = P(TR.X[0], TR.Z[0]); g.fillStyle='#fff'; g.fillRect(s0[0]-1, s0[1]-6, 3, 12);
  var bots = window.FELT_KART.bots || [];
  (H.order||[]).forEach(function(){});
  // others from the 3D module
  var list = window.FELT_KART.dots ? window.FELT_KART.dots() : [];
  list.forEach(function(d){ var p = P(d.x, d.z); g.fillStyle = d.c; g.beginPath(); g.arc(p[0], p[1], d.me?6:4.5, 0, 7); g.fill(); if(d.me){ g.strokeStyle='#fff'; g.lineWidth=2; g.stroke(); } });
}
