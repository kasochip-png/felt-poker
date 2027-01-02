/* ---------------- Live ops in the casino: community goal, Hot Seat, Hall of Records, milestones, fireworks ----------------
   Self-contained: its own styles and overlay, so it doesn't touch the shared menus. */
var LV = { state:null, at:0, el:null, open:false, fwHour:-1 };
function lvN(n){ return Math.round(n||0).toLocaleString('en-US'); }
function lvTime(ms){ var s = ms/1000, m = Math.floor(s/60); return (m ? m+':'+String(Math.floor(s%60)).padStart(2,'0') : Math.floor(s))+'.'+String(Math.floor(ms%1000/10)).padStart(2,'0'); }
(function(){
  var css = ''+
  '.lvgoal{position:fixed;left:14px;top:calc(66px + env(safe-area-inset-top,0px));z-index:12;display:none;align-items:center;gap:10px;padding:7px 12px 7px 10px;border-radius:12px;border:1px solid #e8c46a44;background:linear-gradient(180deg,#15110bf0,#0b0906f0);color:#f3e6c4;font:600 12px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 24px #0008;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}'+
  '.lvgoal.on{display:flex}.lvgoal:hover{border-color:#e8c46aaa}'+
  '.lvgoal b{display:block;font-size:10px;letter-spacing:.14em;color:#e8c46a;font-weight:800}'+
  '.lvbar{width:120px;height:6px;border-radius:4px;background:#ffffff14;overflow:hidden;margin-top:4px}.lvbar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#e8c46a,#ffe9a8);transition:width .6s}'+
  '.lvgoal.done .lvbar i{background:linear-gradient(90deg,#3ddc84,#a8ffcf)}'+
  '.lvov{position:fixed;inset:0;z-index:430;display:flex;align-items:center;justify-content:center;background:#000a;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:Inter,system-ui,sans-serif}'+
  '.lvcard{width:min(560px,calc(100% - 24px));max-height:calc(100% - 40px);overflow:auto;border-radius:20px;border:1px solid #e8c46a44;background:linear-gradient(180deg,#17130c,#0c0a07);color:#f3e6c4;box-shadow:0 30px 80px #000c;padding:22px 22px 18px}'+
  '.lvcard h2{margin:0 0 4px;font:500 25px/1.2 var(--serif,Cormorant Garamond),Georgia,serif;color:#f6efe2;letter-spacing:0}.lvcard h3{margin:18px 0 8px;font-size:11px;letter-spacing:.16em;color:#e8c46a}'+
  '.lvcard .sub{color:#c9bb98;font-size:13px}.lvcard .big{font-size:28px;font-weight:900;color:#fff}'+
  '.lvrow{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;background:#ffffff08;margin-bottom:5px;font-size:13px}.lvrow span{flex:1;color:#c9bb98}.lvrow b{color:#fff}.lvrow i{font-style:normal;color:#e8c46a;font-weight:800;font-variant-numeric:tabular-nums}'+
  '.lvrow.none b{color:#8a7f66;font-weight:600}'+
  '.lvx{float:right;height:32px;padding:0 14px;border-radius:9px;border:1px solid #e8c46a66;background:#e8c46a1a;color:#f3e6c4;font:700 13px Inter,sans-serif;cursor:pointer}'+
  '.lvbig{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:440;text-align:center;pointer-events:none;font-family:Inter,system-ui,sans-serif;animation:lvpop 4.2s ease forwards}'+
  '.lvbig small{display:block;font-size:12px;font-weight:800;letter-spacing:.22em;color:#e8c46a}.lvbig b{display:block;font:700 54px Cinzel,Georgia,serif;color:#ffe9a8;text-shadow:0 0 30px #e8c46a99,0 4px 0 #0008}.lvbig span{display:block;margin-top:6px;font-size:17px;font-weight:700;color:#fff;text-shadow:0 2px 8px #000}'+
  '@keyframes lvpop{0%{opacity:0;transform:translate(-50%,-40%) scale(.6)}10%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}16%{transform:translate(-50%,-50%) scale(1)}85%{opacity:1}100%{opacity:0;transform:translate(-50%,-56%)}}'+
  '.lvpf{display:flex;align-items:center;gap:14px;margin:4px 0 6px}.lvav{flex:none;width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 24px Inter,sans-serif;color:#fff;box-shadow:inset 0 -4px 0 #0004,0 0 0 2px #e8c46a66}'+
  '.lvpf h2{margin:0}.lvon{display:inline-block;width:8px;height:8px;border-radius:50%;background:#3ddc84;margin-left:8px;box-shadow:0 0 0 3px #3ddc8433;vertical-align:middle}'+
  '.lvgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.lvstat{padding:9px 10px;border-radius:10px;background:#ffffff08}.lvstat b{display:block;font-size:17px;color:#fff;font-variant-numeric:tabular-nums}.lvstat small{color:#a89a78;font-size:11px}'+
  '.lvtags{display:flex;flex-wrap:wrap;gap:6px}.lvtag{padding:4px 9px;border-radius:20px;border:1px solid #e8c46a55;background:#e8c46a14;color:#ffe2a0;font-size:12px;font-weight:700}'+
  '.lvbtns{display:flex;gap:8px;margin-top:16px;flex-wrap:wrap}.lvbtn{height:36px;padding:0 16px;border-radius:10px;border:1px solid #e8c46a66;background:linear-gradient(180deg,#e8c46a,#c9a24a);color:#1a1206;font:800 13px Inter,sans-serif;cursor:pointer}.lvbtn.ghost{background:#ffffff0a;color:#f3e6c4}.lvbtn.warn{background:#ffffff0a;color:#ff9a8a;border-color:#ff9a8a55}.lvbtn:disabled{opacity:.55;cursor:default}'+
  '.lvrow[data-lv-p]{cursor:pointer}.lvrow[data-lv-p]:hover{background:#ffffff12}.lvname{cursor:pointer;text-decoration:underline dotted #e8c46a88;text-underline-offset:3px}'+
  '.lvfind{display:flex;gap:8px;margin-bottom:8px}.lvfind input{flex:1;height:36px;border-radius:10px;border:1px solid #e8c46a44;background:#0008;color:#fff;padding:0 12px;font:600 14px Inter,sans-serif}'+
  'body.lvstream .cinvlink,body.lvstream .inv-link,body.lvstream .code,body.lvstream .lvfriendname{filter:blur(7px);transition:filter .2s}body.lvstream .cinvlink:hover,body.lvstream .inv-link:hover,body.lvstream .code:hover{filter:none}'+
  '.lvstreamtag{position:fixed;right:14px;bottom:14px;z-index:12;padding:5px 10px;border-radius:8px;background:#b3202ccc;color:#fff;font:800 11px Inter,sans-serif;letter-spacing:.12em;pointer-events:none;display:none}body.lvstream .lvstreamtag{display:block}'+
  '@media (max-width:640px){.lvgoal{top:calc(60px + env(safe-area-inset-top,0px));left:8px;padding:6px 9px}.lvbar{width:84px}.lvbig b{font-size:38px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
function lvShown(){ var C = window.FELT_CASINO; return typeof czIsOn==='function' && czIsOn() && CP.me && !(C && C.pos && (C.pos.bd || C.pos.seated)) && !CP.modal; }
function lvPaint(){
  var el = LV.el; if(!el){ el = LV.el = document.createElement('div'); el.className = 'lvgoal'; el.setAttribute('data-lv','open'); document.body.appendChild(el); }
  var g = LV.state && LV.state.goal; if(!g || window.FELT_DEMO || !lvShown()){ el.classList.remove('on'); return; }
  var pct = Math.min(100, g.n / g.target * 100);
  var h = '<div><b>'+(g.done ? 'COMMUNITY GOAL REACHED' : 'COMMUNITY GOAL'+(g.stage>1?' '+g.stage:''))+'</b>'+lvN(g.n)+' / '+lvN(g.target)+' hands this week<div class="lvbar"><i style="width:'+pct.toFixed(1)+'%"></i></div></div>';
  if(el._h !== h){ el._h = h; el.innerHTML = h; }
  el.classList.add('on'); el.classList.toggle('done', !!g.done);
}
function lvLoad(){ if(!window.FELT_NET) return; cCall('live.state').then(function(r){ LV.state = r; LV.at = Date.now(); lvPaint(); if(LV.open && !LV.prof) lvOpen(); }).catch(function(){}); }
function lvOpen(){
  var s = LV.state; LV.open = true; var ov = document.getElementById('lvOv');
  if(!ov){ ov = document.createElement('div'); ov.id = 'lvOv'; ov.className = 'lvov'; ov.addEventListener('click', function(e){ if(e.target===ov || (e.target.closest && e.target.closest('[data-lv="close"]'))) lvClose(); }); document.body.appendChild(ov); }
  if(!s){ ov.innerHTML = '<div class="lvcard"><h2>Casino live</h2><div class="sub">Loading…</div></div>'; return; }
  var g = s.goal, h = '<div class="lvcard"><button class="czx lvq" data-lv="close" aria-label="Close">✕</button><h2>'+(window.FELT_DEMO ? 'Weekly goal' : 'Casino live')+'</h2><div class="sub">'+(window.FELT_DEMO ? 'Your goal, records and firsts.' : 'Things the whole casino does together.')+'</div>';
  if(g){ var days = Math.max(0, Math.ceil((g.ends - Date.now())/86400e3));
    h += '<h3>'+(window.FELT_DEMO ? 'WEEKLY GOAL' : 'COMMUNITY GOAL')+(g.stage>1?' '+g.stage:'')+'</h3><div class="big">'+lvN(g.n)+' <span class="sub">/ '+lvN(g.target)+' hands</span></div><div class="lvbar" style="width:100%;height:10px"><i style="width:'+Math.min(100,g.n/g.target*100).toFixed(1)+'%"></i></div>'+
      '<div class="sub" style="margin-top:6px">'+(window.FELT_DEMO ? 'Every hand you play at a table adds to it. Fill it for a free Grand Wheel spin and a Lucky Box. Resets in '+days+' day'+(days===1?'':'s')+'.</div>' : (g.done ? 'Reached! Everyone who played 5+ competitive hands this week got a free Grand Wheel spin and a Lucky Box.' : 'Every competitive hand anyone plays counts. Hit it together and everyone who played 5+ hands gets a free Grand Wheel spin and a Lucky Box.')+' '+g.players+' players so far · resets in '+days+' day'+(days===1?'':'s')+'.</div>'); }
  var mins = Math.max(1, Math.round((s.next||0)/60000));
  if(!window.FELT_DEMO) h += '<h3>HOT SEAT</h3><div class="sub">Every '+Math.round((s.hotEvery||1800000)/60000)+' minutes, one player sitting at a competitive table wins a Lucky Box. Next draw in about '+mins+' min.</div>'+(s.hot ? '<div class="lvrow"><span>Last winner</span><b>'+esc(s.hot.name)+'</b></div>' : '');
  h += '<h3>HALL OF RECORDS</h3>';
  (s.records.best||[]).forEach(function(r){ var v = r.v==null ? '' : r.key==='skyrun' ? lvTime(r.v) : r.key==='darts' ? lvN(r.v) : lvN(r.v)+' chips';
    h += '<div class="lvrow'+(r.name?'':' none')+'"><span>'+esc(r.label)+'</span><b>'+(r.name ? esc(r.name) : 'Up for grabs')+'</b>'+(r.name?'<i>'+v+'</i>':'')+'</div>'; });
  h += '<h3>SERVER FIRSTS</h3>';
  (s.records.firsts||[]).forEach(function(r){ h += '<div class="lvrow'+(r.name?'':' none')+'"><span>'+esc(r.label)+'</span><b>'+(r.name ? esc(r.name) : 'Nobody yet')+'</b>'+(r.at?'<i>'+new Date(r.at).toLocaleDateString()+'</i>':'')+'</div>'; });
  if(!window.FELT_DEMO) h += '<h3>PLAYERS</h3><div class="lvfind"><input id="lvFind" maxlength="16" placeholder="Look up a player by name"><button class="lvbtn ghost" data-lv="find">Look up</button></div>';
  var rc = LV.social && LV.social.recent;
  if(rc && rc.length){ h += '<div class="sub" style="margin-bottom:6px">Recently played with</div>'; rc.forEach(function(r){ h += '<div class="lvrow" data-lv-p="'+esc(r.name)+'"><span>'+esc(r.name)+(r.online?'<i class="lvon"></i>':'')+'</span><b>'+lvN(r.hands)+' hands</b><i>'+(r.friend?'Friend':'View')+'</i></div>'; }); }
  else if(CP.me && !window.FELT_DEMO) h += '<div class="sub">Play a competitive table with other people and they’ll show up here, with your head-to-head record.</div>';
  ov.innerHTML = h + '</div>';
}
/* ---------- player profile cards ---------- */
var LV_COLS = ['#c0392b','#1d58b8','#11663f','#6a2aa0','#b8892f','#2fa3a3','#c0397b','#4a4a52'];
function lvColor(name){ var h = 0; for(var i=0;i<name.length;i++) h = (h*31 + name.charCodeAt(i))>>>0; return LV_COLS[h % LV_COLS.length]; }
function lvBlocked(id){ return !!(LV.social && LV.social.blocked && LV.social.blocked.some(function(b){ return b.id===id; })); }
function lvSocial(){ if(!CP.me) return Promise.resolve(); return cCall('social.recent').then(function(r){ LV.social = r; if(LV.open && !LV.prof) lvOpen(); }).catch(function(){}); }
function lvProfile(who){
  LV.open = true; LV.prof = who; var ov = document.getElementById('lvOv');
  if(!ov){ lvOpen(); ov = document.getElementById('lvOv'); }
  ov.innerHTML = '<div class="lvcard"><div class="sub">Loading '+esc(who)+'…</div></div>';
  cCall('social.profile', /^p_/.test(who) ? {id:who} : {name:who}).then(function(p){ LV.pdata = p; lvPaintProfile(); }).catch(function(e){ ov.innerHTML = '<div class="lvcard"><button class="lvx" data-lv="back">Back</button><h2>Not found</h2><div class="sub">'+esc(e.message||'')+'</div></div>'; });
}
function lvPaintProfile(){
  var p = LV.pdata, ov = document.getElementById('lvOv'); if(!p || !ov) return;
  var days = Math.max(0, Math.floor((Date.now() - (p.joined||Date.now()))/86400e3));
  var h = '<div class="lvcard"><button class="lvx" data-lv="back">Back</button><div class="lvpf"><div class="lvav" style="background:'+lvColor(p.name)+'">'+esc(p.name.charAt(0).toUpperCase())+'</div><div><h2>'+esc(p.name)+(p.online?'<i class="lvon" title="Online"></i>':'')+'</h2><div class="sub">'+(p.me?'This is you · ':'')+(days ? 'Joined '+days+' day'+(days===1?'':'s')+' ago' : 'Joined today')+(p.streak>1 ? ' · '+p.streak+'-day streak' : '')+'</div></div></div>';
  h += '<div class="lvgrid"><div class="lvstat"><b>'+lvN(p.hands)+'</b><small>hands played</small></div><div class="lvstat"><b>'+(p.best.skyrun ? lvTime(p.best.skyrun) : '—')+'</b><small>Sky Run best</small></div><div class="lvstat"><b>'+(p.best.darts||'—')+'</b><small>darts best</small></div>'+
       '<div class="lvstat"><b>'+(p.best.slot ? lvN(p.best.slot) : '—')+'</b><small>biggest slot win</small></div><div class="lvstat"><b>'+(p.best.roulette>0 ? lvN(p.best.roulette) : '—')+'</b><small>best roulette win</small></div><div class="lvstat"><b>'+(p.records.length||'—')+'</b><small>records held</small></div></div>';
  if(p.h2h && !p.me) h += '<h3>YOU VS '+esc(p.name.toUpperCase())+'</h3><div class="lvrow"><span>'+lvN(p.h2h.hands)+' hands together</span><b>You won '+lvN(p.h2h.mine)+' pots</b><i>they won '+lvN(p.h2h.theirs)+'</i></div>';
  if(p.records.length) h += '<h3>RECORDS</h3><div class="lvtags">'+p.records.map(function(r){ return '<span class="lvtag">'+esc(r)+'</span>'; }).join('')+'</div>';
  if(p.milestones.length) h += '<h3>MILESTONES</h3><div class="lvtags">'+p.milestones.map(function(r){ return '<span class="lvtag">'+esc(r)+'</span>'; }).join('')+'</div>';
  if(!p.me && CP.me){
    h += '<div class="lvbtns">';
    if(p.blocked) h += '<button class="lvbtn ghost" data-lv="unblock">Unblock</button>';
    else { h += p.friend ? '<button class="lvbtn ghost" disabled>Friends</button>' : p.sent ? '<button class="lvbtn ghost" disabled>Request sent</button>' : '<button class="lvbtn" data-lv="addf">Add friend</button>';
      h += '<button class="lvbtn warn" data-lv="block">Block</button>'; }
    h += '</div>';
  }
  if(p.me) h += '<div class="lvbtns"><button class="lvbtn" data-lv="card">Save player card</button><button class="lvbtn ghost" data-lv="stream">'+(document.body.classList.contains('lvstream')?'Streamer mode: on':'Streamer mode: off')+'</button></div><div class="sub" style="margin-top:8px">Streamer mode blurs invite links and room codes. Press H at a table to hide or show your cards.</div>';
  if(p.me && LV.social && LV.social.blocked && LV.social.blocked.length){ h += '<h3>BLOCKED</h3>'; LV.social.blocked.forEach(function(b){ h += '<div class="lvrow" data-lv-p="'+esc(b.id)+'"><span>'+esc(b.name)+'</span><i>View</i></div>'; }); }
  ov.innerHTML = h + '</div>';
}
function lvAct(kind){
  var p = LV.pdata; if(!p) return;
  if(kind==='addf') cCall('comp.friend', {act:'add', name:p.name}).then(function(r){ toast(r.note||'Request sent.'); p.sent = true; lvPaintProfile(); }).catch(function(e){ toast(e.message); });
  if(kind==='block' || kind==='unblock') cCall('social.block', {id:p.id, on:kind==='block'}).then(function(r){ toast(r.note); p.blocked = kind==='block'; if(p.blocked){ p.friend=false; } lvSocial(); lvPaintProfile(); }).catch(function(e){ toast(e.message); });
}
function lvClose(){ LV.open = false; LV.prof = null; LV.pdata = null; var ov = document.getElementById('lvOv'); if(ov) ov.remove(); }
function lvBig(kicker, title, sub){
  if(window.FELT_DEMO) return;
  var d = document.createElement('div'); d.className = 'lvbig'; d.innerHTML = '<small>'+esc(kicker)+'</small><b>'+esc(title)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':''); document.body.appendChild(d);
  setTimeout(function(){ d.remove(); }, 4300);
  try{ confetti(); sound('win'); }catch(e){}
  var C = window.FELT_CASINO; if(C && C.fireworks) C.fireworks(6);
}
document.addEventListener('click', function(e){
  if(!e.target.closest) return;
  var t = e.target.closest('[data-lv]'), pr = e.target.closest('[data-lv-p]'), k = t && t.getAttribute('data-lv');
  if(pr){ lvProfile(pr.getAttribute('data-lv-p')); return; }
  if(k==='open'){ LV.prof = null; lvOpen(); lvLoad(); lvSocial(); }
  else if(k==='back'){ LV.prof = null; LV.pdata = null; lvOpen(); }
  else if(k==='find'){ var v = (document.getElementById('lvFind')||{}).value; if(v && v.trim()) lvProfile(v.trim()); }
  else if(k==='addf' || k==='block' || k==='unblock') lvAct(k);
});
document.addEventListener('keydown', function(e){ if(e.key==='Enter' && e.target && e.target.id==='lvFind' && e.target.value.trim()) lvProfile(e.target.value.trim()); });
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && LV.open) lvClose(); });
if(window.FELT_NET){
  FELT_NET.on('live.goal', function(g){ if(!LV.state) LV.state = {records:{best:[],firsts:[]}}; LV.state.goal = g; lvPaint(); if(g.hit) lvBig(window.FELT_DEMO ? 'WEEKLY GOAL' : 'COMMUNITY GOAL', 'Goal reached!', (window.FELT_DEMO ? 'You get' : 'Everyone who helped gets')+' a free spin and a Lucky Box. The next, bigger goal starts now.'); });
  FELT_NET.on('live.hot', function(d){ if(LV.state) LV.state.hot = {name:d.name, at:Date.now()}; if(d.you) lvBig('HOT SEAT', 'You won!', 'A Lucky Box is in your FELT Pass.'); else if(lvShown()) toast('Hot Seat: '+d.name+' just won a Lucky Box!'); });
  FELT_NET.on('live.record', function(d){ toast(d.first ? 'Server first! '+d.name+': '+d.label : 'New record: '+d.name+' · '+d.label); LV.at = 0; });
  FELT_NET.on('live.milestone', function(d){ lvBig('MILESTONE', d.title, d.sub); });
}
// every second: show/hide the goal pill; refresh the numbers every 2 minutes; fireworks on the hour in the holiday season
setInterval(function(){
  lvPaint();
  if(CP.me && !LV.social && !LV.socReq){ LV.socReq = true; lvSocial(); }
  if(CP.me && Date.now() - LV.at > 120000 && typeof czIsOn==='function' && czIsOn()){ LV.at = Date.now(); lvLoad(); }
  var d = new Date(), holiday = (d.getMonth()===11) || (d.getMonth()===0 && d.getDate()<=2) || /[?&]fw=1/.test(location.search);
  if(holiday && d.getMinutes()===0 && d.getSeconds()<5 && LV.fwHour!==d.getHours()){ LV.fwHour = d.getHours(); var C = window.FELT_CASINO; if(C && C.fireworks && czIsOn()){ C.fireworks(24); if(!window.FELT_DEMO) toast('It’s '+(d.getHours()%12||12)+' o’clock: fireworks over the Grand Wheel!'); } }
}, 1000);
window.FELT_LIVE = { load: function(){ LV.at = 0; lvLoad(); }, big: lvBig, open: lvOpen, profile: lvProfile, blocked: lvBlocked, social: lvSocial, get state(){ return LV.state; } };

/* ---------- creators: streamer mode, H hides your cards, a shareable player card ---------- */
function lvStream(on){ try{ if(on==null) on = localStorage.getItem('felt.stream')==='1'; else localStorage.setItem('felt.stream', on?'1':'0'); }catch(e){}
  document.body.classList.toggle('lvstream', !!on);
  if(!document.querySelector('.lvstreamtag')){ var t = document.createElement('div'); t.className = 'lvstreamtag'; t.textContent = 'STREAMER MODE'; document.body.appendChild(t); }
  return !!on; }
setTimeout(function(){ lvStream(); }, 0);
document.addEventListener('keydown', function(e){
  var tg = e.target; if(tg && (tg.tagName==='INPUT' || tg.tagName==='TEXTAREA' || tg.isContentEditable)) return;
  if((e.key==='h' || e.key==='H') && !e.repeat){ var b = document.querySelector('[data-a="peek"]'); if(b){ b.click(); e.preventDefault(); } }
});
function lvCard(p){
  var c = document.createElement('canvas'); c.width = 1200; c.height = 630; var g = c.getContext('2d');
  var bg = g.createLinearGradient(0,0,1200,630); bg.addColorStop(0,'#1d150b'); bg.addColorStop(1,'#07060a'); g.fillStyle = bg; g.fillRect(0,0,1200,630);
  g.strokeStyle = '#e8c46a'; g.lineWidth = 6; g.strokeRect(24,24,1152,582); g.globalAlpha = .35; g.lineWidth = 2; g.strokeRect(40,40,1120,550); g.globalAlpha = 1;
  g.fillStyle = lvColor(p.name); g.beginPath(); g.arc(180,200,92,0,Math.PI*2); g.fill(); g.fillStyle = '#fff'; g.font = '800 96px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.name.charAt(0).toUpperCase(),180,206);
  g.textAlign = 'left'; g.fillStyle = '#e8c46a'; g.font = '800 26px Inter, Arial'; g.fillText('F E L T   ·   P L A Y E R   C A R D', 310, 140);
  g.fillStyle = '#ffe9a8'; g.font = '700 84px Georgia, serif'; g.fillText(p.name, 306, 222);
  var stats = [[lvN(p.hands),'hands played'],[p.best.skyrun?lvTime(p.best.skyrun):'—','Sky Run best'],[p.best.darts||'—','darts best'],[p.best.slot?lvN(p.best.slot):'—','biggest slot win']];
  stats.forEach(function(s2,i){ var x = 80 + i*270; g.fillStyle = '#ffffff10'; g.fillRect(x,330,250,120); g.fillStyle = '#fff'; g.font = '800 46px Inter, Arial'; g.fillText(String(s2[0]),x+20,378); g.fillStyle = '#c9bb98'; g.font = '600 22px Inter, Arial'; g.fillText(s2[1],x+20,424); });
  var tags = (p.records||[]).concat(p.milestones||[]).slice(0,4); g.font = '700 22px Inter, Arial'; var tx = 80;
  tags.forEach(function(t){ var w = g.measureText(t).width + 30; if(tx + w > 1120) return; g.strokeStyle = '#e8c46a88'; g.lineWidth = 2; g.strokeRect(tx,488,w,44); g.fillStyle = '#ffe2a0'; g.fillText(t, tx+15, 518); tx += w + 12; });
  g.fillStyle = '#8a7f66'; g.font = '600 20px Inter, Arial'; g.textAlign = 'right'; g.fillText(location.host, 1140, 580);
  return c;
}
function lvSaveCard(){ var p = LV.pdata; if(!p) return; var c = lvCard(p), a = document.createElement('a'); a.download = 'felt-' + p.name.replace(/[^A-Za-z0-9_-]/g,'') + '.png'; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); a.remove(); toast('Player card saved. Share it anywhere!'); }
document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[data-lv]'); if(!t) return; var k = t.getAttribute('data-lv');
  if(k==='card') lvSaveCard(); if(k==='stream'){ var on = lvStream(!document.body.classList.contains('lvstream')); toast(on ? 'Streamer mode on: invite links and codes are blurred (hover to see), H hides your cards.' : 'Streamer mode off.'); if(LV.pdata) lvPaintProfile(); } });
window.FELT_LIVE.stream = lvStream; window.FELT_LIVE.card = function(){ return LV.pdata ? lvCard(LV.pdata).toDataURL('image/png').length : 0; };
