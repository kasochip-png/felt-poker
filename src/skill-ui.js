/* ================= SKILL GAMES: free to play, no chips at stake. Your best score is saved and earns Pass XP. =================
   Chip Stacker: a chip slides back and forth over the stack; drop it (click, tap or Space) so it lands on the one below.
   Whatever hangs over the edge is cut off, so the chips get narrower. Land it dead on for a PERFECT (no cut, and a streak
   of them grows the chip back). One miss and the tower is done.
   Chip Shuffle: slide a chip down a long felt lane into the scoring rings at the far end (drag back and let go, like a
   slingshot). The lane has a drift that changes every throw. Five chips a game; chips that fall off the end score nothing. */
var SK = { raf: 0, best: {}, st: null, tos: null, sent: false };
var SK_W = 400, SK_H = 500;
function skBestOf(g){ var s = CP.me && CP.me.stats || {}; return Math.max(SK.best[g]||0, g==='stacker' ? s.stackBest||0 : s.tossBest||0); }
function skReport(g, score){ SK.msgG = g;
  if(SK.sent || !CP.me) return; SK.sent = true;
  cCall('comp.darts', {game:g, score:score}).then(function(r){ SK.best[g] = r.best; if(window.topShow) topBeat(g, r); SK.note = (r.newBest ? 'New best! ' : '')+'+'+r.xp+' XP'; if(typeof cGotMe==='function') cGotMe(r); skPaint(); }).catch(function(){});
}
function skHTML(g){
  if(SK.g !== g){ SK.g = g; SK.msg = ''; }
  var best = skBestOf(g);
  var d3 = typeof NG3!=='undefined' && NG3.d3===g, h = '<div class="skwrap'+(d3?' sk3':'')+'"><canvas id="skCv" width="'+SK_W+'" height="'+SK_H+'" class="skcv'+(g==='toss'?' toss':'')+'"></canvas>';
  h += '<div class="skside"><div class="skstat"><small>BEST</small><b id="skBest">'+best+'</b></div><div class="skstat"><small>'+(g==='stacker'?'HEIGHT':'SCORE')+'</small><b id="skNow">'+(g==='stacker' ? (SK.st ? SK.st.n : 0) : (SK.tos ? SK.tos.score : 0))+'</b></div><div id="skMsg" class="skmsg">'+(SK.msg||'')+'</div>'+topLine(g);
  h += '<div class="cbtns"><button class="btn gold" data-sk="start" data-ng="skstart">'+(g==='stacker'?'Stack':'Shuffle')+'</button></div>';
  h += '<p class="fine">'+(g==='stacker' ? 'Click, tap or press Space to drop the chip. Overhang gets cut off. Dead-on drops are PERFECT, and three in a row grow your chip back.' : 'Drag back from the chip and let go to slide it. Watch the drift arrow. 5 chips: inner ring 100, then 50, 25, 10. Off the end scores nothing.')+'</p>';
  h += '<p class="fine dim">Free to play. Your best score earns Pass XP.</p></div></div>';
  setTimeout(function(){ skLoop(g); }, 0);
  return h;
}
function skPaint(){ var b = document.getElementById('skBest'); if(b) b.textContent = skBestOf(NG.game); }
function skMsg(t){ SK.msg = t||''; var m = document.getElementById('skMsg'); if(m) m.innerHTML = t||''; }
function skLoop(g){
  cancelAnimationFrame(SK.raf);
  var last = performance.now();
  var step = function(t){
    if(CP.modal!=='ng' || NG.game!==g){ SK.raf = 0; return; }
    var cv = document.getElementById('skCv'); if(!cv){ SK.raf = requestAnimationFrame(step); return; }
    var dt = Math.min(0.05, (t-last)/1000); last = t;
    if(g==='stacker') stkStep(cv, dt, t); else tosStep(cv, dt, t);
    SK.raf = requestAnimationFrame(step);
  };
  SK.raf = requestAnimationFrame(step);
}

/* ---------- Chip Stacker ---------- */
var STK_COL = ['#b3202c','#1d58b8','#11663f','#141414','#6a2aa0','#c99a2e','#e8e1d0','#d2543a'];
function stkNew(){ SK.sent = false; SK.note = ''; SK.st = { stack:[{x:SK_W/2, w:150, c:0}], cur:null, falls:[], perf:0, over:false, cam:0, n:0, flash:0 }; stkNext(); skMsg(''); }
function stkNext(){ var S = SK.st, top = S.stack[S.stack.length-1], sp = Math.min(520, 150 + S.n*14); S.cur = { x: S.n%2 ? SK_W+top.w/2 : -top.w/2, w: top.w, dir: S.n%2 ? -1 : 1, v: sp, c: (S.n+1)%STK_COL.length }; }
function stkDrop(){
  var S = SK.st; if(!S || S.over || !S.cur) return;
  var top = S.stack[S.stack.length-1], c = S.cur, d = c.x - top.x, ad = Math.abs(d);
  if(ad >= top.w){ S.falls.push({x:c.x, w:c.w, y:S.stack.length, vy:0, c:c.c, rot:0}); S.cur = null; S.over = true; skMsg('<b>Tower done.</b> '+S.n+' chips'); sound('lose'); skReport('stacker', S.n); return; }
  var w = c.w, x = c.x;
  if(ad <= 4){ x = top.x; S.perf++; S.flash = 1; if(S.perf>=3){ w = Math.min(150, w + 10); } sound('win'); skMsg('<b class="cgold">PERFECT'+(S.perf>1?' ×'+S.perf:'')+'</b>'); }
  else { S.perf = 0; var cut = ad; w = c.w - cut; x = top.x + d/2; S.falls.push({x: d>0 ? x + w/2 + cut/2 : x - w/2 - cut/2, w:cut, y:S.stack.length, vy:0, c:c.c, rot:0}); sound('chip'); skMsg(''); }
  S.stack.push({x:x, w:w, c:c.c}); S.n++;
  var nn = document.getElementById('skNow'); if(nn) nn.textContent = S.n;
  stkNext();
}
function stkChip(g, x, y, w, col, a){
  var th = 12, ry = Math.max(4, w*0.16);
  g.globalAlpha = a==null ? 1 : a;
  g.fillStyle = shade(col, -0.35); g.beginPath(); g.ellipse(x, y+th, w/2, ry, 0, 0, Math.PI); g.lineTo(x-w/2, y); g.ellipse(x, y, w/2, ry, 0, Math.PI, 0, true); g.closePath(); g.fill();
  // edge stripes like a real chip
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; for(var k=-2;k<=2;k++){ var sx = x + k*w/5.2; g.beginPath(); g.moveTo(sx, y + ry*Math.sqrt(Math.max(0,1-Math.pow((sx-x)/(w/2),2))) + 2); g.lineTo(sx, y + th + ry*Math.sqrt(Math.max(0,1-Math.pow((sx-x)/(w/2),2))) - 1); g.stroke(); }
  g.fillStyle = col; g.beginPath(); g.ellipse(x, y, w/2, ry, 0, 0, Math.PI*2); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, w/2*0.72, ry*0.72, 0, 0, Math.PI*2); g.stroke();
  g.globalAlpha = 1;
}
function shade(hex, k){ var n = parseInt(hex.slice(1),16), r = n>>16, gg = n>>8&255, b = n&255, f = function(v){ return Math.max(0, Math.min(255, Math.round(v*(1+k)))); }; return 'rgb('+f(r)+','+f(gg)+','+f(b)+')'; }
function stkStep(cv, dt){
  var g = cv.getContext('2d'), S = SK.st;
  var bg = g.createLinearGradient(0,0,0,SK_H); bg.addColorStop(0,'#0d1326'); bg.addColorStop(1,'#1a0f0a'); g.fillStyle = bg; g.fillRect(0,0,SK_W,SK_H);
  if(!S){ g.fillStyle = '#e9c98a'; g.font = '800 30px Inter, Arial'; g.textAlign = 'center'; g.fillText('CHIP STACKER', SK_W/2, SK_H/2 - 20); g.fillStyle = '#cfc8b8'; g.font = '500 16px Inter, Arial'; g.fillText('How high can you stack?', SK_W/2, SK_H/2 + 14); return; }
  var LH = 13, base = SK_H - 60, want = Math.max(0, (S.stack.length - 18) * LH); S.cam += (want - S.cam) * Math.min(1, dt*5);
  var yOf = function(i){ return base - i*LH + S.cam; };
  // felt table under the stack
  g.fillStyle = '#0f5a43'; g.beginPath(); g.ellipse(SK_W/2, base + 22 + S.cam, 190, 34, 0, 0, Math.PI*2); g.fill();
  for(var i=0;i<S.stack.length;i++){ var y = yOf(i); if(y < -20 || y > SK_H + 20) continue; var s = S.stack[i]; stkChip(g, s.x, y, s.w, STK_COL[s.c]); }
  if(S.flash > 0){ var tp = S.stack[S.stack.length-1]; g.strokeStyle = 'rgba(255,214,107,'+S.flash+')'; g.lineWidth = 3; g.beginPath(); g.ellipse(tp.x, yOf(S.stack.length-1), tp.w/2+8, Math.max(4,tp.w*0.16)+6, 0, 0, Math.PI*2); g.stroke(); S.flash = Math.max(0, S.flash - dt*2.5); }
  S.falls = S.falls.filter(function(f){ f.vy += 900*dt; f.y -= f.vy*dt/LH; return yOf(f.y) < SK_H + 40; });
  S.falls.forEach(function(f){ stkChip(g, f.x, yOf(f.y), f.w, STK_COL[f.c], 0.9); });
  if(S.cur && !S.over){ var c = S.cur; c.x += c.dir*c.v*dt; if(c.x > SK_W - c.w/2 + 30){ c.dir = -1; } if(c.x < c.w/2 - 30){ c.dir = 1; } stkChip(g, c.x, yOf(S.stack.length) - 26, c.w, STK_COL[c.c]); }
  g.fillStyle = '#f4efe6'; g.font = '900 44px Inter, Arial'; g.textAlign = 'center'; g.fillText(S.n, SK_W/2, 54);
  if(S.over){ g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, SK_H/2 - 50, SK_W, 100); g.fillStyle = '#ffd66b'; g.font = '900 30px Inter, Arial'; g.fillText('TOWER: '+S.n+' CHIPS', SK_W/2, SK_H/2 - 6); g.fillStyle = '#cfc8b8'; g.font = '600 16px Inter, Arial'; g.fillText(SK.note || 'Press Stack to go again', SK_W/2, SK_H/2 + 26); }
}

/* ---------- Chip Shuffle ---------- */
var TOS_RINGS = [[26,100],[52,50],[80,25],[110,10]], TOS_C = {x:SK_W/2, y:142}, TOS_END = 20;
function tosNew(){ SK.sent = false; SK.note = ''; SK.tos = { left:5, score:0, chips:[], cur:null, drag:null, drift:0, over:false, pop:[] }; tosNext(); skMsg(''); }
function tosNext(){ var T = SK.tos; if(T.left<=0){ T.over = true; T.cur = null; skMsg('<b>Game over.</b> '+T.score+' points'); skReport('toss', T.score); return; } T.left--; T.drift = (Math.random()*2-1) * (40 + (4-T.left)*12); T.cur = {x:SK_W/2, y:SK_H-70, vx:0, vy:0, moving:false, done:false}; }
function tosScore(c){ var d = Math.hypot(c.x - TOS_C.x, c.y - TOS_C.y); for(var i=0;i<TOS_RINGS.length;i++) if(d <= TOS_RINGS[i][0]) return TOS_RINGS[i][1]; return 0; }
function tosStep(cv, dt){
  var g = cv.getContext('2d'), T = SK.tos;
  // the lane: a long felt runway with a wood rail, rings at the far end
  g.fillStyle = '#2a1608'; g.fillRect(0,0,SK_W,SK_H);
  g.fillStyle = '#0f5a43'; g.fillRect(40, TOS_END, SK_W-80, SK_H-TOS_END-10);
  g.fillStyle = 'rgba(255,255,255,.04)'; for(var yy=TOS_END; yy<SK_H; yy+=24) g.fillRect(40, yy, SK_W-80, 12);
  g.fillStyle = '#05070c'; g.fillRect(40, 0, SK_W-80, TOS_END);
  var ringCol = ['#c99a2e','#b3202c','#1d58b8','#e8e1d0'];
  for(var i=TOS_RINGS.length-1;i>=0;i--){ g.fillStyle = ringCol[i]; g.globalAlpha = 0.85; g.beginPath(); g.arc(TOS_C.x, TOS_C.y, TOS_RINGS[i][0], 0, Math.PI*2); g.fill(); g.globalAlpha = 1; }
  g.fillStyle = '#0a0a10'; g.font = '900 15px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('100', TOS_C.x, TOS_C.y); g.fillStyle = '#fff'; g.fillText('50', TOS_C.x, TOS_C.y - 39); g.fillText('25', TOS_C.x, TOS_C.y - 66); g.fillStyle = '#222'; g.fillText('10', TOS_C.x, TOS_C.y - 96);
  if(!T){ g.fillStyle = '#e9c98a'; g.font = '800 30px Inter, Arial'; g.fillText('CHIP SHUFFLE', SK_W/2, SK_H/2 + 30); g.fillStyle = '#cfc8b8'; g.font = '500 16px Inter, Arial'; g.fillText('Slide it into the rings', SK_W/2, SK_H/2 + 62); return; }
  var chip = function(c, col){ g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(c.x+2, c.y+3, 14, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(c.x, c.y, 14, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.setLineDash([5,5]); g.beginPath(); g.arc(c.x, c.y, 11, 0, 7); g.stroke(); g.setLineDash([]); };
  T.chips.forEach(function(c){ if(!c.gone) chip(c, '#6a2aa0'); });
  // drift arrow
  g.fillStyle = '#cfc8b8'; g.font = '700 13px Inter, Arial'; g.fillText('DRIFT', SK_W/2, SK_H-22); var ax = T.drift/2; g.strokeStyle = '#5fe6d6'; g.lineWidth = 4; g.beginPath(); g.moveTo(SK_W/2 - ax, SK_H-38); g.lineTo(SK_W/2 + ax, SK_H-38); g.stroke(); if(Math.abs(ax) > 2){ g.beginPath(); g.moveTo(SK_W/2 + ax, SK_H-38); g.lineTo(SK_W/2 + ax - Math.sign(ax)*9, SK_H-45); g.lineTo(SK_W/2 + ax - Math.sign(ax)*9, SK_H-31); g.closePath(); g.fillStyle = '#5fe6d6'; g.fill(); }
  var c = T.cur;
  if(c){
    if(c.moving){
      c.vx += T.drift*dt; var sp = Math.hypot(c.vx, c.vy), fr = 260*dt; if(sp <= fr){ c.vx = c.vy = 0; } else { c.vx -= c.vx/sp*fr; c.vy -= c.vy/sp*fr; }
      c.x += c.vx*dt; c.y += c.vy*dt;
      // bump off the side rails
      if(c.x < 54){ c.x = 54; c.vx = Math.abs(c.vx)*0.5; } if(c.x > SK_W-54){ c.x = SK_W-54; c.vx = -Math.abs(c.vx)*0.5; }
      // knock earlier chips along
      T.chips.forEach(function(o){ if(o.gone) return; var dx = o.x - c.x, dy = o.y - c.y, d = Math.hypot(dx, dy); if(d < 28 && d > 0){ var nx = dx/d, ny = dy/d, p = (c.vx*nx + c.vy*ny); if(p > 0){ o.vx = (o.vx||0) + nx*p*0.9; o.vy = (o.vy||0) + ny*p*0.9; c.vx -= nx*p*0.9; c.vy -= ny*p*0.9; } o.x = c.x + nx*28; o.y = c.y + ny*28; } });
      var off = c.y < TOS_END;
      if(off){ c.done = true; T.pop.push({x:c.x, y:TOS_END+16, t:1, s:'OFF'}); sound('lose'); }
      else if(!c.vx && !c.vy){ c.done = true; T.chips.push(c); sound('chip'); }
      if(c.done){ T.cur = null; setTimeout(function(){ tosTally(); tosNext(); }, 500); }
    }
    if(T.cur) chip(c, '#b3202c');
    if(c.drag){ g.strokeStyle = 'rgba(255,214,107,.8)'; g.lineWidth = 3; g.setLineDash([6,6]); g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + (c.x - c.drag.x)*2.2, c.y + (c.y - c.drag.y)*2.2); g.stroke(); g.setLineDash([]); }
  }
  // earlier chips that got knocked keep sliding
  T.chips.forEach(function(o){ if(o.gone || (!o.vx && !o.vy)) return; var sp = Math.hypot(o.vx, o.vy), fr = 260*dt; if(sp <= fr){ o.vx = o.vy = 0; } else { o.vx -= o.vx/sp*fr; o.vy -= o.vy/sp*fr; } o.x += o.vx*dt; o.y += o.vy*dt; if(o.y < TOS_END){ o.gone = true; } });
  T.pop = T.pop.filter(function(p){ p.t -= dt*0.8; g.globalAlpha = Math.max(0,p.t); g.fillStyle = '#ffd66b'; g.font = '900 22px Inter, Arial'; g.fillText(p.s, p.x, p.y - (1-p.t)*30); g.globalAlpha = 1; return p.t > 0; });
  g.fillStyle = '#f4efe6'; g.font = '900 15px Inter, Arial'; g.textAlign = 'left'; g.fillText('CHIPS LEFT '+(T.left + (T.cur?1:0)), 48, SK_H - 22); g.textAlign = 'center';
  if(T.over){ g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, SK_H/2 - 50, SK_W, 100); g.fillStyle = '#ffd66b'; g.font = '900 30px Inter, Arial'; g.fillText(T.score+' POINTS', SK_W/2, SK_H/2 - 6); g.fillStyle = '#cfc8b8'; g.font = '600 16px Inter, Arial'; g.fillText(SK.note || 'Press Shuffle to go again', SK_W/2, SK_H/2 + 26); }
}
// the score is what's lying in the rings once everything has stopped (chips can knock each other in or out)
function tosTally(){ var T = SK.tos; if(!T) return; T.score = T.chips.reduce(function(s, c){ return s + (c.gone ? 0 : tosScore(c)); }, 0); var n = document.getElementById('skNow'); if(n) n.textContent = T.score; }
function tosPt(e, cv){ var r = cv.getBoundingClientRect(); return { x:(e.clientX - r.left) * SK_W / r.width, y:(e.clientY - r.top) * SK_H / r.height }; }
document.addEventListener('pointerdown', function(e){
  var cv = e.target && e.target.id==='skCv' ? e.target : null; if(!cv || CP.modal!=='ng') return;
  if(NG.game==='stacker'){ e.preventDefault(); if(!SK.st || SK.st.over) return; stkDrop(); return; }
  if(NG.game==='toss'){ var T = SK.tos; if(!T || !T.cur || T.cur.moving) return; var p = tosPt(e, cv); if(Math.hypot(p.x - T.cur.x, p.y - T.cur.y) > 60) return; e.preventDefault(); T.cur.drag = p; try{ cv.setPointerCapture(e.pointerId); }catch(x){} }
});
// the real lane on the floor (src/pieces6.js): the same pull, in the lane's own points
window.skGrab = function(p){ var T = SK.tos; if(!p || !T || !T.cur || T.cur.moving || Math.hypot(p.x - T.cur.x, p.y - T.cur.y) > 60) return false; T.cur.drag = {x:p.x, y:p.y}; return true; };
window.skPull = function(p){ var T = SK.tos, c = T && T.cur; if(!p || !c || !c.drag) return; var dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy), mx = 90; if(d > mx){ dx *= mx/d; dy *= mx/d; } c.drag = {x:c.x + dx, y:c.y + dy}; };
window.skLet = function(){ skRelease(); };
function skRelease(){ var T = SK.tos; if(!T || !T.cur || !T.cur.drag) return; var c = T.cur, dx = c.x - c.drag.x, dy = c.y - c.drag.y, d = Math.hypot(dx, dy); c.drag = null; if(d < 8) return; c.vx = dx * 7.2; c.vy = dy * 7.2; c.moving = true; sound('chips'); }
document.addEventListener('pointermove', function(e){ var T = SK.tos; if(!T || !T.cur || !T.cur.drag || NG.game!=='toss') return; var cv = document.getElementById('skCv'); if(!cv || !cv.offsetWidth) return; /* hidden while the real lane is in use: that one sends its own pull (skPull) */ var p = tosPt(e, cv), c = T.cur, dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy), mx = 90; if(d > mx){ dx *= mx/d; dy *= mx/d; } c.drag = {x:c.x + dx, y:c.y + dy}; });
document.addEventListener('pointerup', function(e){ if(e.target && e.target.id==='skCv' && NG.game==='toss') skRelease(); });
document.addEventListener('keydown', function(e){ if(e.code==='Space' && CP.modal==='ng' && NG.game==='stacker' && SK.st && !SK.st.over && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))){ e.preventDefault(); e.stopPropagation(); stkDrop(); } }, true);
document.addEventListener('click', function(e){ var t = e.target.closest && e.target.closest('[data-sk]'); if(!t) return; if(NG.game==='stacker') stkNew(); else { tosNew(); var n = document.getElementById('skNow'); if(n) n.textContent = 0; } var nn = document.getElementById('skNow'); if(nn && NG.game==='stacker') nn.textContent = 0; t.blur(); });
window.__sk = { get st(){ return SK.st; }, get tos(){ return SK.tos; }, get best(){ return SK.best; }, drop: function(){ stkDrop(); } };   // read-only test hook
