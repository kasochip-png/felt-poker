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
  '.lvcard h2{margin:0 0 4px;font:700 24px Cinzel,Georgia,serif;color:#ffe2a0;letter-spacing:.04em}.lvcard h3{margin:18px 0 8px;font-size:11px;letter-spacing:.16em;color:#e8c46a}'+
  '.lvcard .sub{color:#c9bb98;font-size:13px}.lvcard .big{font-size:28px;font-weight:900;color:#fff}'+
  '.lvrow{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;background:#ffffff08;margin-bottom:5px;font-size:13px}.lvrow span{flex:1;color:#c9bb98}.lvrow b{color:#fff}.lvrow i{font-style:normal;color:#e8c46a;font-weight:800;font-variant-numeric:tabular-nums}'+
  '.lvrow.none b{color:#8a7f66;font-weight:600}'+
  '.lvx{float:right;height:32px;padding:0 14px;border-radius:9px;border:1px solid #e8c46a66;background:#e8c46a1a;color:#f3e6c4;font:700 13px Inter,sans-serif;cursor:pointer}'+
  '.lvbig{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:440;text-align:center;pointer-events:none;font-family:Inter,system-ui,sans-serif;animation:lvpop 4.2s ease forwards}'+
  '.lvbig small{display:block;font-size:12px;font-weight:800;letter-spacing:.22em;color:#e8c46a}.lvbig b{display:block;font:700 54px Cinzel,Georgia,serif;color:#ffe9a8;text-shadow:0 0 30px #e8c46a99,0 4px 0 #0008}.lvbig span{display:block;margin-top:6px;font-size:17px;font-weight:700;color:#fff;text-shadow:0 2px 8px #000}'+
  '@keyframes lvpop{0%{opacity:0;transform:translate(-50%,-40%) scale(.6)}10%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}16%{transform:translate(-50%,-50%) scale(1)}85%{opacity:1}100%{opacity:0;transform:translate(-50%,-56%)}}'+
  '@media (max-width:640px){.lvgoal{top:calc(60px + env(safe-area-inset-top,0px));left:8px;padding:6px 9px}.lvbar{width:84px}.lvbig b{font-size:38px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
function lvShown(){ var C = window.FELT_CASINO; return typeof czIsOn==='function' && czIsOn() && CP.me && !(C && C.pos && (C.pos.bd || C.pos.seated)) && !CP.modal; }
function lvPaint(){
  var el = LV.el; if(!el){ el = LV.el = document.createElement('div'); el.className = 'lvgoal'; el.setAttribute('data-lv','open'); document.body.appendChild(el); }
  var g = LV.state && LV.state.goal; if(!g || !lvShown()){ el.classList.remove('on'); return; }
  var pct = Math.min(100, g.n / g.target * 100);
  var h = '<div><b>'+(g.done ? 'COMMUNITY GOAL REACHED' : 'COMMUNITY GOAL')+'</b>'+lvN(g.n)+' / '+lvN(g.target)+' hands this week<div class="lvbar"><i style="width:'+pct.toFixed(1)+'%"></i></div></div>';
  if(el._h !== h){ el._h = h; el.innerHTML = h; }
  el.classList.add('on'); el.classList.toggle('done', !!g.done);
}
function lvLoad(){ if(!window.FELT_NET) return; cCall('live.state').then(function(r){ LV.state = r; LV.at = Date.now(); lvPaint(); if(LV.open) lvOpen(); }).catch(function(){}); }
function lvOpen(){
  var s = LV.state; LV.open = true; var ov = document.getElementById('lvOv');
  if(!ov){ ov = document.createElement('div'); ov.id = 'lvOv'; ov.className = 'lvov'; ov.addEventListener('click', function(e){ if(e.target===ov || (e.target.closest && e.target.closest('[data-lv="close"]'))) lvClose(); }); document.body.appendChild(ov); }
  if(!s){ ov.innerHTML = '<div class="lvcard"><h2>Casino live</h2><div class="sub">Loading…</div></div>'; return; }
  var g = s.goal, h = '<div class="lvcard"><button class="lvx" data-lv="close">Close</button><h2>Casino live</h2><div class="sub">Things the whole casino does together.</div>';
  if(g){ var days = Math.max(0, Math.ceil((g.ends - Date.now())/86400e3));
    h += '<h3>COMMUNITY GOAL</h3><div class="big">'+lvN(g.n)+' <span class="sub">/ '+lvN(g.target)+' hands</span></div><div class="lvbar" style="width:100%;height:10px"><i style="width:'+Math.min(100,g.n/g.target*100).toFixed(1)+'%"></i></div>'+
      '<div class="sub" style="margin-top:6px">'+(g.done ? 'Reached! Everyone who played 5+ competitive hands this week got a free Grand Wheel spin and a Lucky Box.' : 'Every competitive hand anyone plays counts. Hit it together and everyone who played 5+ hands gets a free Grand Wheel spin and a Lucky Box.')+' '+g.players+' players so far · resets in '+days+' day'+(days===1?'':'s')+'.</div>'; }
  var mins = Math.max(1, Math.round((s.next||0)/60000));
  h += '<h3>HOT SEAT</h3><div class="sub">Every '+Math.round((s.hotEvery||1800000)/60000)+' minutes, one player sitting at a competitive table wins a Lucky Box. Next draw in about '+mins+' min.</div>'+(s.hot ? '<div class="lvrow"><span>Last winner</span><b>'+esc(s.hot.name)+'</b></div>' : '');
  h += '<h3>HALL OF RECORDS</h3>';
  (s.records.best||[]).forEach(function(r){ var v = r.v==null ? '' : r.key==='skyrun' ? lvTime(r.v) : r.key==='darts' ? lvN(r.v) : lvN(r.v)+' chips';
    h += '<div class="lvrow'+(r.name?'':' none')+'"><span>'+esc(r.label)+'</span><b>'+(r.name ? esc(r.name) : 'Up for grabs')+'</b>'+(r.name?'<i>'+v+'</i>':'')+'</div>'; });
  h += '<h3>SERVER FIRSTS</h3>';
  (s.records.firsts||[]).forEach(function(r){ h += '<div class="lvrow'+(r.name?'':' none')+'"><span>'+esc(r.label)+'</span><b>'+(r.name ? esc(r.name) : 'Nobody yet')+'</b>'+(r.at?'<i>'+new Date(r.at).toLocaleDateString()+'</i>':'')+'</div>'; });
  ov.innerHTML = h + '</div>';
}
function lvClose(){ LV.open = false; var ov = document.getElementById('lvOv'); if(ov) ov.remove(); }
function lvBig(kicker, title, sub){
  var d = document.createElement('div'); d.className = 'lvbig'; d.innerHTML = '<small>'+esc(kicker)+'</small><b>'+esc(title)+'</b>'+(sub?'<span>'+esc(sub)+'</span>':''); document.body.appendChild(d);
  setTimeout(function(){ d.remove(); }, 4300);
  try{ confetti(); sound('win'); }catch(e){}
  var C = window.FELT_CASINO; if(C && C.fireworks) C.fireworks(6);
}
document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[data-lv="open"]'); if(t){ lvOpen(); lvLoad(); } });
document.addEventListener('keydown', function(e){ if(e.key==='Escape' && LV.open) lvClose(); });
if(window.FELT_NET){
  FELT_NET.on('live.goal', function(g){ if(!LV.state) LV.state = {records:{best:[],firsts:[]}}; LV.state.goal = g; lvPaint(); if(g.hit) lvBig('COMMUNITY GOAL', 'Goal reached!', 'Everyone who played this week gets a free spin and a Lucky Box.'); });
  FELT_NET.on('live.hot', function(d){ if(LV.state) LV.state.hot = {name:d.name, at:Date.now()}; if(d.you) lvBig('HOT SEAT', 'You won!', 'A Lucky Box is in your FELT Pass.'); else if(lvShown()) toast('Hot Seat: '+d.name+' just won a Lucky Box!'); });
  FELT_NET.on('live.record', function(d){ toast(d.first ? 'Server first! '+d.name+': '+d.label : 'New record: '+d.name+' · '+d.label); LV.at = 0; });
  FELT_NET.on('live.milestone', function(d){ lvBig('MILESTONE', d.title, d.sub); });
}
// every second: show/hide the goal pill; refresh the numbers every 2 minutes; fireworks on the hour in the holiday season
setInterval(function(){
  lvPaint();
  if(CP.me && Date.now() - LV.at > 120000 && typeof czIsOn==='function' && czIsOn()){ LV.at = Date.now(); lvLoad(); }
  var d = new Date(), holiday = (d.getMonth()===11) || (d.getMonth()===0 && d.getDate()<=2) || /[?&]fw=1/.test(location.search);
  if(holiday && d.getMinutes()===0 && d.getSeconds()<5 && LV.fwHour!==d.getHours()){ LV.fwHour = d.getHours(); var C = window.FELT_CASINO; if(C && C.fireworks && czIsOn()){ C.fireworks(24); toast('It’s '+(d.getHours()%12||12)+' o’clock: fireworks over the Grand Wheel!'); } }
}, 1000);
window.FELT_LIVE = { load: function(){ LV.at = 0; lvLoad(); }, big: lvBig, open: lvOpen, get state(){ return LV.state; } };
