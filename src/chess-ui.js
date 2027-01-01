/* =====================================================================================================
   FELT Chess Lounge + Give Me Money Please: the screens (inserted into ui.js by build.sh).
   Chess: sit at a 3D board, a calm setup card (time limit + chip wager + Lock & Start), click or drag to move
   (on the 3D board or the flat 2D board), V cycles Over-the-Table / Tactical / Flat 2D, F flips the spectator side,
   Esc steps away. Spectators get a White / Black / Draw side-bet bar until move 5. Post-game card: rematch, double, PGN.
   Give Me Money Please: browse pleas, tip 50/250/1,000/custom, laugh/heart, pin your own card.
   The server decides everything; this file only shows it. 3D lives in src/chess3d.js (window.FELT_CL3).
   ===================================================================================================== */
var CHS = { open:false, id:0, st:null, list:{}, top:[], bet:null, view:'table', sel:null, dots:[], drag:null, pre:null, promo:null, mute:false, side:true, rx:0, wager:null, emote:null, pill:false, hc:false, specFlip:false, tick:null };
var CHCFG = window.FELT_LOUNGE || {};
function chAid(){ return Math.random().toString(36).slice(2) + Date.now().toString(36); }
function chMe(){ return CP && CP.me && CP.me.player ? CP.me.player : null; }
function chMyColor(st){ var me = chMe(); st = st || CHS.st; if(!me || !st) return null; if(st.seats.w && st.seats.w.pid===me.id) return 'w'; if(st.seats.b && st.seats.b.pid===me.id) return 'b'; return null; }
function chTC(id){ return (CHCFG.TIME_CONTROLS||[]).find(function(t){ return t.id===id; }) || {label:''}; }
function chFmtClock(ms){ if(ms==null) return ''; var s = Math.max(0, ms/1000); if(s < 10) return s.toFixed(1); s = Math.ceil(s); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); }
function chClock(st, c){ if(!st || !st.clock) return null; var v = st.clock[c]; if(st.phase==='active' && st.clock.run===c) v -= (Date.now() - CHS.rx); return Math.max(0, v); }
function chEl(){ var el = document.getElementById('chUI'); if(!el){ el = document.createElement('div'); el.id = 'chUI'; document.body.appendChild(el); } return el; }
var CH_GLYPH = { k:'♚', q:'♛', r:'♜', b:'♝', n:'♞', p:'♟' };
var CH_NAME = { k:'King', q:'Queen', r:'Rook', b:'Bishop', n:'Knight', p:'Pawn' };

/* ---------- sound: soft, synthesized, never harsh ---------- */
var CHA = null;
function chSfx(kind, p){
  if(CHS.mute) return; try{ if(typeof PREF!=='undefined' && PREF && PREF.mute) return; }catch(e){}
  try{ CHA = CHA || new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; }
  var a = CHA, t = a.currentTime;
  function tone(f, d, v, type, at){ var o = a.createOscillator(), g = a.createGain(); o.type = type||'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t+(at||0)); g.gain.exponentialRampToValueAtTime(v, t+(at||0)+0.008); g.gain.exponentialRampToValueAtTime(0.0001, t+(at||0)+d); o.connect(g); g.connect(a.destination); o.start(t+(at||0)); o.stop(t+(at||0)+d+0.05); }
  function knock(f, v, at){ var n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate*0.06, a.sampleRate), d = b.getChannelData(0); for(var i=0;i<d.length;i++) d[i] = (Math.random()*2-1)*Math.pow(1-i/d.length, 6); n.buffer = b; var bp = a.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value = f; bp.Q.value = 3; var g = a.createGain(); g.gain.value = v; n.connect(bp); bp.connect(g); g.connect(a.destination); n.start(t+(at||0)); }
  var heavy = p && /[qrkQRK]/.test(p);
  if(kind==='move'){ knock(heavy?700:1300, heavy?0.9:0.7); tone(heavy?180:260, 0.08, 0.05, 'triangle'); }
  else if(kind==='capture'){ knock(1500, 0.8); knock(900, 0.7, 0.05); tone(320, 0.1, 0.05, 'triangle'); }
  else if(kind==='castle'){ knock(800, 0.8); knock(1000, 0.7, 0.13); }
  else if(kind==='check'){ tone(220, 0.6, 0.06); tone(329.6, 0.7, 0.05, 'sine', 0.08); }
  else if(kind==='tok'){ knock(2600, 0.35); }
  else if(kind==='low'){ knock(1800, 0.2); }
  else if(kind==='win'){ [261.6, 329.6, 392, 523.3].forEach(function(f,i){ tone(f, 1.1, 0.05, 'triangle', i*0.06); }); }
  else if(kind==='coin'){ tone(1568, 0.25, 0.05, 'triangle'); tone(2093, 0.3, 0.04, 'triangle', 0.06); }
  else if(kind==='pin'){ knock(3000, 0.4); tone(900, 0.06, 0.03); }
  else if(kind==='stamp'){ knock(400, 1); tone(110, 0.25, 0.08, 'triangle'); [1046, 1318, 1568].forEach(function(f,i){ tone(f, 0.4, 0.03, 'sine', 0.15+i*0.07); }); }
  else if(kind==='lift'){ knock(4000, 0.12); }
}
window.__clThud = function(){};

/* ---------- live state ---------- */
function chGot(st, quiet){
  if(!st) return; var prev = CHS.list[st.id]; CHS.list[st.id] = st;
  var C3 = window.FELT_CL3; if(C3 && C3.ready) C3.setState(st, !quiet);
  if(CHS.open && CHS.id===st.id){
    var was = CHS.st; CHS.st = st; CHS.rx = Date.now();
    if(was && st.moves.length === was.moves.length+1){ var mv = st.moves[st.moves.length-1][2]; chSfx(/O-O/.test(mv)?'castle':/x/.test(mv)?'capture':'move', mv[0]); if(/\+|#/.test(mv)) setTimeout(function(){ chSfx('check'); }, 120); CHS.sel = null; CHS.dots = []; }
    if(was && was.phase==='active' && st.phase==='over') chSfx('win');
    if(was && was.setup && st.setup.rev !== was.setup.rev && was.ready && was.ready[chMyColor()] && !st.ready[chMyColor()] && st.phase==='setup') toast('Stakes updated — tap Lock & Start again to confirm.');
    if(st.phase==='active' && chMyColor() === st.fen.split(' ')[1] && CHS.pre){ var pr = CHS.pre; CHS.pre = null; chTry(pr.from, pr.to, pr.promo); }
    chPaint3D(); chRender();
  } else if(prev && st.phase==='active'){ /* someone else's board */ }
  chPillPaint();
}
if(window.FELT_NET){
  window.FELT_NET.on('chess.state', function(st){ chGot(st); });
  window.FELT_NET.on('chess.top', function(t){ CHS.top = t||[]; if(window.FELT_CL3) window.FELT_CL3.setTop(CHS.top); });
  window.FELT_NET.on('chess.emote', function(d){ if(!d || !d.emote) return; if(CHS.open && CHS.id===d.boardId){ CHS.emote = d.emote; chRender(); setTimeout(function(){ if(CHS.emote===d.emote){ CHS.emote=null; chRender(); } }, 3200); } var C = window.FELT_CASINO; if(C && C.peerSay && d.emote.kind==='say') try{ C.peerSay(d.emote.name, d.emote.text); }catch(e){} });
  window.FELT_NET.on('chess.ping', function(d){ toast(d.text || 'Your chess opponent is claiming the game.'); chSfx('check'); if(!CHS.open || CHS.id!==d.boardId) chOpen(d.boardId); });   // your own game is being claimed: take you there
  window.FELT_NET.on('chess.note', function(d){ if(d && d.text) toast(d.text); });
  window.FELT_NET.on('beg.update', function(d){ if(!d) return; var C3 = window.FELT_CL3; if(d.card || d.removed){ BEG.cards = BEG.cards.filter(function(c){ return c.id!==d.removed && (!d.card || c.id!==d.card.id); }); if(d.card) BEG.cards.unshift(d.card); if(C3) C3.begCard(d.card, d.removed); }
    if(d.hearts) BEG.hearts = d.hearts; if(d.week!=null) BEG.week = d.week; if(C3) C3.setBeg({ hearts: BEG.hearts, week: BEG.week }); if(BEG.open) begRender(); });
  window.FELT_NET.on('beg.spark', function(d){ var C3 = window.FELT_CL3; if(C3) C3.spark(d.cardId); if(d.funded) chSfx('stamp'); });
  window.FELT_NET.on('beg.tipped', function(d){ chSfx(d.funded?'stamp':'coin'); BEG.thx = { to: d.fromPid, name: d.from, t: Date.now() }; toast(d.from+' saw your Give Me Money plea and sent '+fmt(d.amount)+' chips!'+(d.funded?' Your goal is FUNDED!':'')); begThanksPill(); });
  window.FELT_NET.on('beg.thanks', function(d){ toast((d.from||'Someone')+' says: Thank you so much!! 🙏'); });
  window.FELT_NET.on('connect', function(){ setTimeout(chSync, 400); });
}
// fetch everything once the 3D lounge is built (and again after any reconnect)
function chSync(){
  cCall('chess.list').then(function(r){ if(!r || !r.boards) return; CHS.top = r.top||[]; r.boards.forEach(function(st){ chGot(st, true); }); if(window.FELT_CL3) window.FELT_CL3.setTop(CHS.top);
    // mid-game reload: put you straight back at your board
    var me = chMe(); if(me && !CHS.open) r.boards.forEach(function(st){ if(st.phase==='active' && chMyColor(st)) chOpen(st.id); });
  }).catch(function(){});
  cCall('beg.list').then(function(r){ if(!r || !r.cards) return; BEG.cards = r.cards; BEG.hearts = r.hearts||[]; BEG.week = r.week||0; if(window.FELT_CL3) window.FELT_CL3.setBeg({ cards: BEG.cards, hearts: BEG.hearts, week: BEG.week }); }).catch(function(){});
}
(function wait(){ var C3 = window.FELT_CL3; if(C3){ C3.onBuilt = chSync; if(C3.ready) chSync(); return; } setTimeout(wait, 500); })();
// sign-in finishes after the lounge is built on a reload: sync again once we know who you are
(function(){ var was = null; setInterval(function(){ var me = chMe(), id = me ? me.id : null, C3 = window.FELT_CL3; if(id && id!==was && C3 && C3.ready){ was = id; chSync(); } else if(!id) was = null; }, 1000); })();

/* ---------- opening a board ---------- */
function chOpen(id){
  var C = window.FELT_CASINO; CHS.open = true; CHS.id = +id; CHS.st = CHS.list[id] || null; CHS.rx = Date.now(); CHS.sel = null; CHS.dots = []; CHS.pre = null; CHS.promo = null; CHS.bet = null; CHS.err = '';
  var narrow = innerWidth < 640 || (innerHeight < 500 && innerWidth > innerHeight);
  CHS.view = narrow ? 'flat' : (CHS.view==='flat' && !CHS.flatPicked ? 'table' : CHS.view);
  if(typeof CZ!=='undefined'){ CZ.sheet = null; }
  var want = CHS.id; cCall('chess.get', { boardId: CHS.id }).then(function(r){ if(r && r.state && CHS.open && CHS.id===want && r.state.id===want && !(CHS.st && CHS.st.id===want && (CHS.st.rev||0) > (r.state.rev||0))){ CHS.bet = r.bet; chGot(r.state, true); CHS.st = r.state; CHS.rx = Date.now(); chFocus(); chRender(); } }).catch(function(){});
  chFocus(); chRender();
  clearInterval(CHS.tick); CHS.tick = setInterval(chTick, 200);
  try{ if(C && C.hold) C.hold(); }catch(e){}
}
function chFocus(){ var C3 = window.FELT_CL3; if(!C3) return; var c = chMyColor(); var side = c || (CHS.specFlip ? 'b' : 'spec'); C3.focus(CHS.id, side, CHS.view==='flat' ? 'tactical' : CHS.view); chPaint3D(); }
function chClose(){
  if(!CHS.open) return; CHS.open = false; clearInterval(CHS.tick);
  var st = CHS.st, c = chMyColor(st);
  if(c && st && st.phase!=='active') cCall('chess.leave', { boardId: CHS.id }).catch(function(){});
  var C3 = window.FELT_CL3; if(C3){ C3.highlight(CHS.id, { sel:null, dots:[], rings:[], pre:null, flip:false }); C3.focus(null); }
  chEl().className = ''; chEl().innerHTML = ''; chPillPaint();
}
function chPillPaint(){
  var el = document.getElementById('chPill'); var me = chMe(), mine = null;
  if(me && !CHS.open) for(var k in CHS.list){ var s = CHS.list[k]; if(s.phase==='active' && chMyColor(s)) mine = s; }
  if(!mine){ if(el) el.remove(); return; }
  if(!el){ el = document.createElement('button'); el.id = 'chPill'; el.className = 'chpill'; document.body.appendChild(el); el.onclick = function(){ chOpen(+el.dataset.id); }; }
  el.dataset.id = mine.id; el.textContent = '♞ Your chess game on Board '+mine.id+' — back to the board';
}

/* ---------- moves ---------- */
function chLegalFrom(sqn){ var st = CHS.st, CH = window.FELT_CHESS; if(!st || !CH) return []; var s = CH.parseFEN(st.fen), f = CH.sqOf(sqn); return CH.legal(s).filter(function(m){ return m.from===f; }); }
function chPieceAt(sqn){ var st = CHS.st; if(!st) return null; var CH = window.FELT_CHESS; return CH.parseFEN(st.fen).b[CH.sqOf(sqn)]; }
function chClickSq(sqn){
  var st = CHS.st, c = chMyColor(); if(!st || !c || st.phase!=='active' || !sqn) return;
  var CH = window.FELT_CHESS, turn = st.fen.split(' ')[1], p = chPieceAt(sqn), mineP = p && CH.colorOf(p)===c;
  if(CHS.sel && CHS.sel!==sqn && !mineP){ chTry(CHS.sel, sqn); return; }
  if(mineP){ CHS.sel = sqn; var ms = turn===c ? chLegalFrom(sqn) : []; CHS.dots = ms.map(function(m){ return CH.sqName(m.to); }); chSfx('lift'); }
  else { CHS.sel = null; CHS.dots = []; }
  chPaint3D(); chRender();
}
function chTry(from, to, promo){
  var st = CHS.st, c = chMyColor(), CH = window.FELT_CHESS; if(!st || !c) return;
  var turn = st.fen.split(' ')[1];
  if(turn !== c){   // one premove in timed games; right-click or Esc cancels
    if(st.clock){ CHS.pre = { from: from, to: to, promo: promo||'q' }; CHS.sel = null; CHS.dots = []; chPaint3D(); chRender(); }
    return;
  }
  var ms = chLegalFrom(from).filter(function(m){ return CH.sqName(m.to)===to; });
  if(!ms.length){ CHS.sel = null; CHS.dots = []; chPaint3D(); chRender(); return; }
  if(ms.length > 1 && !promo){ CHS.promo = { from: from, to: to }; chRender(); return; }
  CHS.sel = null; CHS.dots = []; CHS.promo = null;
  // show it straight away; the server confirms (or puts it back)
  cCall('chess.move', { boardId: CHS.id, from: from, to: to, promo: promo, ply: st.moves.length, actionId: chAid() }).then(function(r){ if(r && r.error){ toast(r.error); cCall('chess.get', { boardId: CHS.id }).then(function(x){ if(x && x.state) chGot(x.state, true); }); } }).catch(function(){ toast('Connection hiccup — try that move again.'); });
  chPaint3D(); chRender();
}
function chPaint3D(){
  var C3 = window.FELT_CL3, st = CHS.st; if(!C3 || !st) return; var CH = window.FELT_CHESS;
  var b = CH.parseFEN(st.fen).b, rings = [], dots = [];
  CHS.dots.forEach(function(n){ var i = CH.sqOf(n); if(b[i]) rings.push(i); else dots.push(i); });
  C3.highlight(CHS.id, { sel: CHS.sel ? CH.sqOf(CHS.sel) : null, dots: dots, rings: rings, pre: CHS.pre ? [CH.sqOf(CHS.pre.from), CH.sqOf(CHS.pre.to)] : null, flip: false });
}
// clicks and drags on the 3D board (capture phase, so the casino doesn't also treat them as a walk or a pick)
(function(){
  var down = null;
  function onCanvas(e){ return CHS.open && CHS.view!=='flat' && e.target && e.target.tagName==='CANVAS' && chMyColor(); }
  addEventListener('pointerdown', function(e){ if(!onCanvas(e)) return; e.__tb = true; if(e.button===2){ CHS.pre = null; chPaint3D(); return; } var C3 = window.FELT_CL3; var sq = C3 && C3.squareAt(e.clientX, e.clientY); down = sq ? { sq: sq, x: e.clientX, y: e.clientY } : null; if(sq) chClickSq(sq); }, true);
  addEventListener('pointerup', function(e){ if(!down || !CHS.open) return; var d = down; down = null; if(Math.abs(e.clientX-d.x)+Math.abs(e.clientY-d.y) < 8) return; var C3 = window.FELT_CL3, sq = C3 && C3.squareAt(e.clientX, e.clientY); if(sq && sq!==d.sq && CHS.sel===d.sq) chTry(d.sq, sq); }, true);
  addEventListener('contextmenu', function(e){ if(CHS.open && e.target && e.target.tagName==='CANVAS'){ e.preventDefault(); CHS.pre = null; chPaint3D(); chRender(); } }, true);
  addEventListener('keydown', function(e){
    if(!CHS.open) { if(BEG.open && e.key==='Escape'){ begClose(); e.preventDefault(); } return; }
    var tg = e.target && e.target.tagName; if(tg==='INPUT' || tg==='TEXTAREA' || tg==='SELECT') return;
    var k = (e.key||'').toLowerCase();
    if(k.length===1 || /^arrow/.test(k)){ e.stopImmediatePropagation(); }   // the lounge owns the keyboard while a board is open (V would also fire your celebration)
    if(k==='escape'){ e.preventDefault(); e.stopImmediatePropagation(); if(CHS.promo){ CHS.promo = null; chRender(); return; } if(CHS.pre || CHS.sel){ CHS.pre = null; CHS.sel = null; CHS.dots = []; chPaint3D(); chRender(); return; } chClose(); }
    else if(k==='v'){ chView(); }
    else if(k==='f' && !chMyColor()){ CHS.specFlip = !CHS.specFlip; chFocus(); chRender(); }
  }, true);
})();
function chView(){ var i = ['table','tactical','flat'].indexOf(CHS.view); CHS.view = ['table','tactical','flat'][(i+1)%3]; CHS.flatPicked = CHS.view==='flat'; chFocus(); chRender(); }
// 2D board: click or drag
(function(){
  var drag = null;
  document.addEventListener('pointerdown', function(e){ var sqEl = e.target.closest && e.target.closest('#chUI .ch2d [data-sq]'); if(!sqEl) return; e.preventDefault(); var sq = sqEl.dataset.sq; var p = chPieceAt(sq), c = chMyColor();
    if(p && c && window.FELT_CHESS.colorOf(p)===c){ drag = { sq: sq, el: null, x: e.clientX, y: e.clientY }; }
    chClickSq(sq); });
  document.addEventListener('pointermove', function(e){ if(!drag) return; if(!drag.el && Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y) > 6){ var src = document.querySelector('#chUI .ch2d [data-sq="'+drag.sq+'"] .pc'); if(src){ drag.el = src.cloneNode(true); drag.el.className += ' ghost'; document.body.appendChild(drag.el); src.style.opacity = '.25'; } }
    if(drag.el){ drag.el.style.left = e.clientX+'px'; drag.el.style.top = e.clientY+'px'; } });
  document.addEventListener('pointerup', function(e){ if(!drag) return; var d = drag; drag = null; if(d.el){ d.el.remove(); var t = document.elementFromPoint(e.clientX, e.clientY), s = t && t.closest && t.closest('#chUI .ch2d [data-sq]'); if(s && s.dataset.sq!==d.sq) chTry(d.sq, s.dataset.sq); else chRender(); } });
  document.addEventListener('contextmenu', function(e){ if(e.target.closest && e.target.closest('#chUI .ch2d')){ e.preventDefault(); CHS.pre = null; chPaint3D(); chRender(); } });
})();

/* ---------- rendering ---------- */
function chTick(){
  if(!CHS.open || !CHS.st) return; var st = CHS.st;
  ['w','b'].forEach(function(c){ var el = document.querySelector('#chUI [data-clock="'+c+'"]'); if(el){ var v = chClock(st, c); el.textContent = st.clock ? chFmtClock(v) : '∞'; el.classList.toggle('low', st.clock && v < 10000 && st.clock.run===c); el.classList.toggle('run', st.phase==='active' && st.clock && st.clock.run===c); } });
  var my = chMyColor(); if(my && st.clock && st.clock.run===my && st.phase==='active'){ var v = chClock(st, my), sec = Math.ceil(v/1000); if(v < 10000 && sec !== CHS.lastSec){ CHS.lastSec = sec; chSfx('low'); } }
  var ab = document.querySelector('#chUI [data-abort]'); if(ab && st.abortAt){ ab.textContent = Math.max(0, Math.ceil((st.abortAt - st.now - (Date.now()-CHS.rx))/1000)); }
  var lk = document.querySelector('#chUI [data-lock]'); if(lk && st.spec && st.spec.lockAt){ var left = Math.ceil((st.spec.lockAt - st.now - (Date.now()-CHS.rx))/1000); if(left <= 0 && st.spec.open){ st.spec.open = false; chRender(); } else lk.textContent = left; }
}
function chPlate(st, c, mine){
  var s = st.seats[c], CH = window.FELT_CHESS, mat = CH.material(CH.parseFEN(st.fen)), diff = c==='w' ? mat.diff : -mat.diff, took = c==='w' ? mat.tookW : mat.tookB;
  var name = s ? s.name : 'Open seat', av = s ? (s.bot ? '♞' : esc(s.name.slice(0,1).toUpperCase())) : '·';
  var h = '<div class="chplate'+(mine?' me':'')+(st.fen.split(' ')[1]===c && st.phase==='active'?' turn':'')+'">';
  h += '<span class="chav '+(c==='w'?'cw':'cb')+'">'+av+'</span><span class="chnm"><b>'+esc(name)+'</b><small>'+(s ? (s.bot ? 'Practice bot · '+s.elo : 'Elo '+s.elo) : (st.phase!=='active' ? '<button class="chlink" data-ch="sit" data-c="'+c+'">Sit here</button>' : ''))+(s && s.away ? ' · away' : '')+'</small></span>';
  h += '<span class="chcap" aria-label="captured">'+took.map(function(t){ return '<i>'+CH_GLYPH[t]+'</i>'; }).join('')+(diff>0?' <b>+'+diff+'</b>':'')+'</span>';
  h += '<span class="chclk" data-clock="'+c+'" role="timer" aria-label="'+(c==='w'?'White':'Black')+' clock">'+(st.clock ? chFmtClock(chClock(st,c)) : '∞')+'</span></div>';
  return h;
}
function ch2D(st, flip){
  var CH = window.FELT_CHESS, b = CH.parseFEN(st.fen).b, last = st.last ? [CH.sqOf(st.last[0]), CH.sqOf(st.last[1])] : [], sel = CHS.sel ? CH.sqOf(CHS.sel) : -1, dots = CHS.dots.map(CH.sqOf), pre = CHS.pre ? [CH.sqOf(CHS.pre.from), CH.sqOf(CHS.pre.to)] : [];
  var chk = st.check ? b.indexOf(st.check==='w'?'K':'k') : -1, th = (CHCFG.BOARD_THEMES||{})[st.theme] || {};
  var h = '<div class="ch2d'+(CHS.hc?' hc':'')+'" style="--l:'+(th.light||'#e9e1cf')+';--d:'+(th.dark||'#2a3040')+'" role="grid" aria-label="Chess board">';
  for(var row=0; row<8; row++) for(var col=0; col<8; col++){
    var r = flip ? row : 7-row, f = flip ? 7-col : col, sq = r*8+f, p = b[sq], n = CH.sqName(sq), light = (r+f)%2===1;
    var cls = 'sq '+(light?'l':'d')+(last.indexOf(sq)>=0?' last':'')+(sq===sel?' sel':'')+(pre.indexOf(sq)>=0?' pre':'')+(sq===chk?' chk':'');
    var lab = p ? ((p===p.toUpperCase()?'White ':'Black ')+CH_NAME[p.toLowerCase()]+' on '+n) : n+' empty square';
    h += '<button class="'+cls+'" data-sq="'+n+'" aria-label="'+lab+'" tabindex="'+(sq===sel||(!CHS.sel&&sq===(flip?63:0))?0:-1)+'">';
    if(p) h += '<span class="pc '+(p===p.toUpperCase()?'w':'b')+'">'+CH_GLYPH[p.toLowerCase()]+'</span>';
    if(dots.indexOf(sq)>=0) h += p ? '<i class="ring"></i>' : '<i class="dot"></i>';
    if(col===0) h += '<em class="rk">'+(r+1)+'</em>'; if(row===7) h += '<em class="fl">'+'abcdefgh'[f]+'</em>';
    h += '</button>';
  }
  return h+'</div>';
}
function chRender(){
  var el = chEl(); if(!CHS.open){ el.className=''; el.innerHTML=''; return; }
  var st = CHS.st; el.className = 'on v-'+CHS.view;
  if(!st){ el.innerHTML = '<div class="chdock"><div class="chhd"><b>Board '+CHS.id+'</b><button class="chx" data-ch="close" aria-label="Close">✕</button></div><p class="chdim">Loading…</p></div>'; return; }
  var c = chMyColor(st), me = chMe(), tc = chTC(st.setup.tc), flip = c==='b' || (!c && CHS.specFlip), CH = window.FELT_CHESS;
  var top = flip ? 'w' : 'b', bot = flip ? 'b' : 'w';
  var h = '';
  // nameplates (and the flat board between them)
  h += '<div class="chplates"><div class="chpt">'+chPlate(st, top, c===top)+'</div>';
  if(CHS.view==='flat') h += '<div class="chboardwrap">'+ch2D(st, flip)+(CHS.promo ? chPromo() : '')+'</div>';
  else if(CHS.promo) h += '<div class="chboardwrap nob">'+chPromo()+'</div>';
  h += '<div class="chpb">'+chPlate(st, bot, c===bot)+'</div>';
  if(CHS.emote) h += '<div class="chbubble">'+esc(CHS.emote.kind==='clap' ? '👏 '+CHS.emote.name : CHS.emote.name+': '+CHS.emote.text)+'</div>';
  h += '</div>';
  // the side dock
  h += '<div class="chdock" role="dialog" aria-label="Chess board '+st.id+'">';
  h += '<div class="chhd"><div><b>Board '+st.id+(st.vip?' · VIP':'')+'</b><small>'+esc(tc.label)+(st.setup.rated?' · Rated':' · Unrated')+'</small></div>';
  h += '<div class="chtools"><button data-ch="view" title="Camera (V)" aria-label="Change view">'+({table:'3D',tactical:'Top',flat:'2D'}[CHS.view])+'</button>'+(c?'':'<button data-ch="flip" title="Flip side (F)" aria-label="Flip side">⇅</button>')+'<button data-ch="mute" aria-label="Sound">'+(CHS.mute?ICO.mute:ICO.sound)+'</button><button class="chx" data-ch="close" aria-label="Close">✕</button></div></div>';
  if(st.pot && st.phase==='active') h += '<div class="chpot">POT: '+fmt(st.pot)+' CHIPS</div>';
  if(CHS.err) h += '<div class="cherr">'+esc(CHS.err)+'</div>';
  if(st.phase==='open' || st.phase==='setup') h += chSetupCard(st, c);
  if(st.phase==='active') h += chActive(st, c);
  if(st.phase==='over') h += chOver(st, c);
  if(!c && st.seats.w && st.seats.b && st.phase!=='over') h += chSpecBar(st);
  if(st.moves.length) h += chMoveList(st);
  var foe = c && st.seats[c==='w'?'b':'w'];
  if(c){ if(foe && !foe.bot) h += '<div class="chemo">'+(CHCFG.EMOTES||[]).map(function(t,i){ return '<button data-ch="emote" data-i="'+i+'">'+esc(t)+'</button>'; }).join('')+'</div>'; }   // a robot doesn't read chat
  else if(st.phase==='active') h += '<div class="chemo"><button data-ch="clap">👏 Clap</button></div>';
  h += '<div class="chfoot"><button class="chlink" data-ch="hc">'+(CHS.hc?'Classic colors':'High-contrast board')+'</button>'+(st.result && st.result.pgn ? ' · <button class="chlink" data-ch="pgn">Copy PGN</button>' : '')+'</div>';
  h += '</div>';
  el.innerHTML = h;
}
function chPromo(){ var c = chMyColor()||'w'; return '<div class="chpromo" role="dialog" aria-label="Promote to">'+['q','r','b','n'].map(function(t){ return '<button data-ch="promo" data-p="'+t+'" aria-label="'+CH_NAME[t]+'"><span class="pc '+c+'">'+CH_GLYPH[t]+'</span></button>'; }).join('')+'</div>'; }
function chSetupCard(st, c){
  var h = '<div class="chcard">';
  if(!c){
    var open = !st.seats.w || !st.seats.b || (st.seats.w && st.seats.w.bot) || (st.seats.b && st.seats.b.bot);
    if(open) h += '<p>'+(st.seats.w||st.seats.b ? esc((st.seats.w||st.seats.b).name)+' is looking for a game.' : 'This board is open.')+'</p><button class="chgo" data-ch="sit">'+(st.seats.w&&st.seats.w.bot||st.seats.b&&st.seats.b.bot?'Challenge Seat':'Sit down and play')+'</button>';
    else h += '<p>'+esc(st.seats.w.name)+' vs '+esc(st.seats.b.name)+' are setting up: '+esc(chTC(st.setup.tc).label)+(st.setup.wager?' for '+fmt(st.setup.wager)+' chips each':' (free)')+'.</p>';
    return h+'</div>';
  }
  var o = st.seats[c==='w'?'b':'w'], bot = o && o.bot;
  h += '<div class="chrow"><span>Time limit</span><div class="chpills">'+(CHCFG.TIME_CONTROLS||[]).map(function(t){ return '<button class="'+(st.setup.tc===t.id?'on':'')+'" data-ch="tc" data-v="'+t.id+'">'+esc(t.label.replace(' Bullet','').replace(' Blitz','').replace(' Rapid',''))+'</button>'; }).join('')+'</div></div>';
  if(!bot && !window.FELT_DEMO){
    h += '<div class="chrow"><span>Chip wager <small>each</small></span><div class="chpills">'+(CHCFG.WAGER_PRESETS||[]).map(function(w){ return '<button class="'+(st.setup.wager===w?'on':'')+'" data-ch="wager" data-v="'+w+'">'+(w?fmt(w):'Free')+'</button>'; }).join('')+'<input id="chCustom" inputmode="numeric" placeholder="Custom" aria-label="Custom wager" value="'+(CHCFG.WAGER_PRESETS.indexOf(st.setup.wager)<0?st.setup.wager:'')+'"></div></div>';
    h += '<label class="chchk"><input type="checkbox" data-ch="rated" '+(st.setup.rated?'checked':'')+'> Rated (counts for your chess Elo)</label>';
    if(st.setup.wager) h += '<p class="chdim">Winner takes '+fmt(st.setup.wager*2)+' chips. A draw gives everyone their chips back. Zero house cut.</p>';
  }
  if(!o){
    h += '<p class="chdim">'+(window.FELT_DEMO ? 'Pick your opponent:' : 'Waiting for an opponent. Share the board, or practice for free:')+'</p><div class="chpills">'+(CHCFG.BOT_LEVELS||[]).map(function(l){ return '<button data-ch="bot" data-v="'+l.id+'">'+esc(l.label)+' · '+l.elo+'</button>'; }).join('')+'</div>';
  } else {
    var mine = st.ready[c], theirs = st.ready[c==='w'?'b':'w'];
    h += '<button class="chgo'+(mine?' wait':'')+'" data-ch="ready">'+(mine ? 'Waiting for '+esc(o.name)+(st.setup.wager?' to accept '+fmt(st.setup.wager)+' Chips…':'…') : 'Lock & Start'+(st.setup.wager?' · '+fmt(st.setup.wager):''))+'</button>';
    if(theirs && !mine) h += '<p class="chdim">'+esc(o.name)+' is ready.</p>';
  }
  h += '<div class="chrow2"><button class="chlink" data-ch="swap">Swap colors</button><button class="chlink" data-ch="leave">Stand up</button></div>';
  return h+'</div>';
}
function chActive(st, c){
  var h = '';
  if(st.abortAt && st.moves.length < 2) h += '<div class="chnote">'+(st.moves.length===0?'White':'Black')+' has <b data-abort>'+Math.max(0, Math.ceil((st.abortAt-st.now)/1000))+'</b>s to make a first move, or the game is cancelled and refunded.</div>';
  if(st.drawOffer && c && st.drawOffer!==c) h += '<div class="chnote">'+esc(st.seats[st.drawOffer].name)+' offers a draw. <button class="chgo sm" data-ch="drawyes">Accept</button> <button class="chlink" data-ch="drawno">Decline</button></div>';
  else if(st.drawOffer && c===st.drawOffer) h += '<div class="chnote">Draw offered. Waiting…</div>';
  if(st.abandon) h += '<div class="chnote">'+(c===st.abandon.by?'Claim made. If they don’t move within the grace minute, the game is yours.':'Your opponent is claiming the game: make a move to keep playing.')+'</div>';
  if(c){
    var untimed = !st.clock, waiting = untimed && st.fen.split(' ')[1]!==c && (st.now - 0) ;
    h += '<div class="chacts"><button data-ch="draw">Offer Draw</button><button data-ch="resign">Resign</button>'+(untimed && st.fen.split(' ')[1]!==c ? '<button data-ch="abandon">Claim Abandonment</button>' : '')+'</div>';
    if(CHS.pre) h += '<p class="chdim">Premove queued: '+CHS.pre.from+'–'+CHS.pre.to+' (right-click to cancel)</p>';
    void waiting;
  }
  return h;
}
function chOver(st, c){
  var r = st.result || {}, W = st.seats.w, B = st.seats.b, h = '<div class="chcard over">';
  var why = { checkmate:'Checkmate', resign:'Resignation', timeout:'Time Out', 'timeout-insufficient':'Time’s up, but insufficient material — it’s a Draw!', stalemate:'Stalemate', insufficient:'Insufficient material', threefold:'Threefold repetition', fifty:'50-move rule', agreement:'Draw agreed', abandoned:'Abandoned', aborted:'Cancelled before it started — everyone refunded' }[r.reason] || r.reason;
  var head = r.result==='w' ? (W?W.name:'White')+' wins' : r.result==='b' ? (B?B.name:'Black')+' wins' : r.result==='d' ? 'Draw — Split Pot' : 'Match cancelled';
  h += '<h3>'+esc(head)+'</h3><p>'+esc(why)+'</p>';
  if(c && r.xfer && r.result!=='refund'){ var x = r.xfer[c]; if(r.pot) h += '<p class="chbig '+(x>0?'up':x<0?'dn':'')+'">'+(x>0?'+':'')+fmt(x)+' Chips</p>'; if(r.elo && r.elo[c]) h += '<p class="chdim">Elo '+(r.elo[c]>0?'+':'')+r.elo[c]+'</p>'; }
  if(r.result==='d' && r.pot) h += '<p class="chdim">Draw! Both players get '+fmt(r.pot/2)+' Chips back.</p>';
  if(c && W && B) h += '<div class="chacts"><button class="chgo sm" data-ch="rematch">Rematch (Swap Colours)</button>'+(st.setup.wager?'<button data-ch="double">Double Stakes Rematch</button>':'')+'<button data-ch="leave">Stand Up</button></div>';
  else if(!c) h += '<div class="chacts"><button class="chgo sm" data-ch="sit">Play next</button></div>';
  if(st.streak && st.streak.n>=2) h += '<p class="chdim">'+esc(st.streak.name)+' · '+st.streak.n+' win streak!</p>';
  return h+'</div>';
}
function chSpecBar(st){
  var sp = st.spec || {}, x = sp.x || {};
  if(CHS.bet) return '<div class="chspec"><p>Your side bet: <b>'+fmt(CHS.bet.amount)+'</b> on '+({w:'White',b:'Black',d:'Draw'}[CHS.bet.side])+'. Pool '+fmt(sp.total||0)+'.</p></div>';
  if(!sp.open) return '<div class="chspec"><p class="chdim">Betting locked after Move 5 — enjoy the match!</p></div>';
  var lab = function(s){ return x[s] ? x[s].toFixed(2)+'x' : 'Open'; };
  var h = '<div class="chspec"><p>Side bet <small title="Share the pot with everyone who picked the winning result — zero house cut!">· everyone who picks the result shares the pool, zero house cut'+(sp.lockAt?' · closes in <b data-lock></b>s':'')+'</small></p>';
  h += '<div class="chbet"><input id="chBetAmt" inputmode="numeric" value="'+(CHS.betAmt||100)+'" aria-label="Side bet amount"></div>';
  h += '<div class="chpills three"><button data-ch="bet" data-v="w">White · '+lab('w')+'</button><button data-ch="bet" data-v="b">Black · '+lab('b')+'</button><button data-ch="bet" data-v="d">Draw · '+lab('d')+'</button></div>';
  return h+'<p class="chdim">Pool '+fmt(sp.total||0)+' · '+(sp.count||0)+' bets</p></div>';
}
function chMoveList(st){
  var h = '<ol class="chmoves" aria-label="Moves">'; for(var i=0;i<st.moves.length;i+=2) h += '<li><span>'+(i/2+1)+'.</span><b>'+esc(st.moves[i][2])+'</b><b>'+(st.moves[i+1]?esc(st.moves[i+1][2]):'')+'</b></li>';
  return h+'</ol>';
}
function chAct(a, d){
  var id = CHS.id, st = CHS.st; CHS.err = '';
  var call = function(ev, arg){ return cCall(ev, Object.assign({ boardId: id }, arg||{})).then(function(r){ if(r && r.error){ CHS.err = r.error; toast(r.error); chRender(); } else { CHS.err=''; } return r; }).catch(function(){ toast('Connection hiccup, try again.'); }); };
  if(a==='close'){ chClose(); return; }
  if(a==='view'){ chView(); return; }
  if(a==='flip'){ CHS.specFlip = !CHS.specFlip; chFocus(); chRender(); return; }
  if(a==='mute'){ CHS.mute = !CHS.mute; chRender(); return; }
  if(a==='hc'){ CHS.hc = !CHS.hc; if(CHS.view!=='flat'){ CHS.view='flat'; chFocus(); } chRender(); return; }
  if(!chMe()){ if(typeof CZ!=='undefined'){ chClose(); CZ.sheet='auth'; CP.err=''; czRender(); } return; }
  if(a==='sit') return call('chess.sit', { color: d.c }).then(function(r){ if(r && r.ok){ chFocus(); } });
  if(a==='leave') return call('chess.leave').then(function(r){ if(r && r.ok){ CHS.sel=null; chFocus(); } });
  if(a==='tc') return call('chess.setup', { tc: d.v });
  if(a==='wager') return call('chess.setup', { wager: +d.v });
  if(a==='rated') return call('chess.setup', { rated: !!d.checked });
  if(a==='bot') return call('chess.bot', { level: d.v }).then(function(r){   // playing alone: the robot is always ready, so picking it starts the game
    if(window.FELT_DEMO && r && !r.error) setTimeout(function(){ var q = CHS.st, me = chMyColor(q); if(CHS.open && CHS.id===id && q && me && q.phase!=='active' && !q.ready[me] && q.seats.w && q.seats.b) call('chess.ready', { rev: q.setup.rev, ready: true }); }, 350); return r; });
  if(a==='swap') return call('chess.swap').then(function(){ chFocus(); });
  if(a==='ready') return call('chess.ready', { rev: st.setup.rev, ready: !(st.ready[chMyColor()]) });
  if(a==='draw') return call('chess.offerDraw').then(function(r){ if(r && r.ok && !r.accepted) toast('Draw offered.'); });
  if(a==='drawyes') return call('chess.respondDraw', { accept: true });
  if(a==='drawno') return call('chess.respondDraw', { accept: false });
  if(a==='resign'){ if(!CHS.confirmResign){ CHS.confirmResign = true; toast('Tap Resign again to confirm.'); setTimeout(function(){ CHS.confirmResign=false; }, 3000); return; } CHS.confirmResign = false; return call('chess.resign', { actionId: chAid() }); }
  if(a==='abandon') return call('chess.claimAbandon', { actionId: chAid() }).then(function(r){ if(r && r.ok) toast('Claim sent. They have a minute to come back.'); });
  if(a==='rematch' || a==='double') return call('chess.rematch', { double: a==='double' }).then(function(){ chFocus(); });
  if(a==='promo'){ var p = CHS.promo; if(p) chTry(p.from, p.to, d.p); return; }
  if(a==='emote') return call('chess.emote', { i: +d.i });
  if(a==='clap') return call('chess.emote', { clap: true });
  if(a==='pgn'){ try{ navigator.clipboard.writeText(st.result.pgn); toast('PGN copied — paste it into any analysis board.'); }catch(e){ toast('Couldn’t copy.'); } return; }
  if(a==='bet'){ var amt = Math.round(+((document.getElementById('chBetAmt')||{}).value||0)); CHS.betAmt = amt;
    return call('chess.specBet', { side: d.v, amount: amt, actionId: chAid() }).then(function(r){ if(r && r.ok){ CHS.bet = r.bet; if(CP.me) CP.me.player.bank = r.bank; chSfx('coin'); toast('Side bet placed: '+fmt(amt)+' on '+({w:'White',b:'Black',d:'Draw'}[d.v])+'.'); chRender(); } }); }
}
document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('#chUI [data-ch]'); if(!b || b.tagName==='INPUT') return; e.preventDefault(); chAct(b.dataset.ch, b.dataset); });
document.addEventListener('change', function(e){ var t = e.target; if(!t || !t.closest) return; if(t.closest('#chUI') && t.dataset.ch==='rated') chAct('rated', { checked: t.checked }); if(t.id==='chCustom'){ var v = Math.round(+t.value||0); if(v>=0) chAct('wager', { v: v }); } });

/* ======================================== Give Me Money Please ======================================== */
var BEG = { open:false, cards:[], hearts:[], week:0, filter:'new', sel:null, post:false, tag:'broke', mute:{}, thx:null, promptI:0, err:'' };
try{ BEG.mute = JSON.parse(localStorage.getItem('felt.begMute')||'{}')||{}; }catch(e){}
var BEG_PROMPTS = ['Rivered on the last card again…', 'One bad crash away from a comeback', 'Funding my Golden Duck addiction', 'Will trade bad poker advice for 200 chips', 'Crashed at 1.00x right after I talked trash', 'My bishop is homeless, please help'];
function begOpen(){ BEG.open = true; BEG.sel = null; BEG.post = false; BEG.err = ''; begRender(); cCall('beg.list').then(function(r){ if(r && r.cards){ BEG.cards = r.cards; BEG.hearts = r.hearts||[]; BEG.week = r.week||0; begRender(); } }).catch(function(){}); var C = window.FELT_CASINO; try{ if(C && C.hold) C.hold(); }catch(e){} }
function begClose(){ BEG.open = false; var el = document.getElementById('begUI'); if(el) el.remove(); var C = window.FELT_CASINO; try{ if(C && C.goHome) C.goHome(); }catch(e){} }
function begList(){
  var t = Date.now(), me = chMe(), L = BEG.cards.filter(function(c){ return !BEG.mute[c.pid]; });
  if(BEG.filter==='funded') return L.filter(function(c){ return c.funded; }).sort(function(a,b){ return b.fundedAt-a.fundedAt; });
  L = L.filter(function(c){ return !c.archived; });
  if(BEG.filter==='almost') return L.filter(function(c){ return c.goal && !c.funded; }).sort(function(a,b){ return b.raised/b.goal - a.raised/a.goal; });
  if(BEG.filter==='funny') return L.slice().sort(function(a,b){ return (b.laughs*2+b.hearts) - (a.laughs*2+a.hearts); });
  return L.slice().sort(function(a,b){ return (a.funded?1:0)-(b.funded?1:0) || b.at-a.at; });
  void t; void me;
}
function begCardHTML(c){
  var me = chMe(), mine = me && c.pid===me.id, tag = ((CHCFG.BEG_TAGS||[]).find(function(x){ return x.id===c.tag; })||{}).label||'';
  var h = '<div class="begcard t-'+esc(c.tag)+(c.funded?' funded':'')+(BEG.sel===c.id?' open':'')+'" data-card="'+esc(c.id)+'">';
  h += '<div class="begtop"><span class="begtag">'+esc(tag.toUpperCase())+'</span><button class="begmore" data-beg="more" data-id="'+esc(c.id)+'" aria-label="More">⋯</button></div>';
  h += '<b class="begname">'+esc(c.name)+'</b><p class="begmsg">'+esc(c.msg)+'</p>';
  if(c.goal) h += '<div class="begbar" role="progressbar" aria-valuemin="0" aria-valuemax="'+c.goal+'" aria-valuenow="'+c.raised+'"><i style="width:'+Math.min(100, c.raised/c.goal*100)+'%"></i></div><small>'+fmt(c.raised)+' / '+fmt(c.goal)+'</small>';
  else h += '<small>'+fmt(c.raised)+' chips tipped</small>';
  if(c.funded) h += '<span class="begstamp">FUNDED!</span>';
  h += '<div class="begre"><button data-beg="laugh" data-id="'+esc(c.id)+'" aria-label="Laugh">😂 '+c.laughs+'</button><button data-beg="heart" data-id="'+esc(c.id)+'" aria-label="Heart">❤️ '+c.hearts+'</button>'+(c.top?'<small>Top tip: '+esc(c.top.name)+'</small>':'')+'</div>';
  if(mine) h += '<div class="begtips"><button data-beg="delete" data-id="'+esc(c.id)+'">Take it down</button></div>';
  else if(!c.funded) h += '<div class="begtips">'+[50,250,1000].map(function(a){ return '<button data-beg="tip" data-id="'+esc(c.id)+'" data-a="'+a+'" aria-label="Tip '+fmt(a)+' chips to '+esc(c.name)+'">Tip '+fmt(a)+'</button>'; }).join('')+'<button data-beg="custom" data-id="'+esc(c.id)+'">Custom</button></div>';
  if(BEG.menu===c.id) h += '<div class="begmenu"><button data-beg="report" data-id="'+esc(c.id)+'">Report this plea</button><button data-beg="mute" data-id="'+esc(c.id)+'">Hide '+esc(c.name)+'</button></div>';
  return h+'</div>';
}
function begRender(){
  var el = document.getElementById('begUI'); if(!BEG.open){ if(el) el.remove(); return; }
  if(!el){ el = document.createElement('div'); el.id = 'begUI'; el.className = 'begui'; document.body.appendChild(el); }
  var h = '<div class="begbox" role="dialog" aria-label="Give Me Money Please board"><div class="beghd"><div><h2>Give Me Money Please</h2><small>Free-Play Chips · Tip a Regular · Have a Laugh · '+fmt(BEG.week)+' chips gifted this week</small></div><button class="chx" data-beg="close" aria-label="Close">✕</button></div>';
  if(BEG.post) h += begPostForm();
  else {
    h += '<div class="begfil">'+[['new','Newest'],['almost','Almost Funded'],['funny','Funniest'],['funded','Funded']].map(function(f){ return '<button class="'+(BEG.filter===f[0]?'on':'')+'" data-beg="filter" data-v="'+f[0]+'">'+f[1]+'</button>'; }).join('')+'<button class="beggo" data-beg="post">+ Post a Plea</button></div>';
    if(BEG.err) h += '<div class="cherr">'+esc(BEG.err)+'</div>';
    var L = begList(); h += '<div class="beggrid">'+(L.length ? L.map(begCardHTML).join('') : '<p class="chdim">No pleas here yet. Be the first to ask nicely.</p>')+'</div>';
    if(BEG.hearts.length) h += '<div class="beghearts"><b>Big Hearts this week</b> '+BEG.hearts.map(function(x,i){ return (i+1)+'. '+esc(x.name)+' · '+fmt(x.n)+' given'; }).join(' &nbsp; ')+'</div>';
  }
  el.innerHTML = h+'</div>';
}
function begPostForm(){
  var h = '<div class="begpost"><p>Pick a tag</p><div class="chpills">'+(CHCFG.BEG_TAGS||[]).map(function(t){ return '<button class="'+(BEG.tag===t.id?'on':'')+'" data-beg="tag" data-v="'+t.id+'">'+esc(t.label)+'</button>'; }).join('')+'</div>';
  h += '<p>Your plea <small>(up to '+(CHCFG.BEG_MAX_MSG_LEN||80)+' characters, keep it friendly, no links)</small></p><div class="begin"><input id="begMsg" maxlength="'+(CHCFG.BEG_MAX_MSG_LEN||80)+'" placeholder="'+esc(BEG_PROMPTS[BEG.promptI%BEG_PROMPTS.length])+'" value="'+esc(BEG.draft||'')+'"><button data-beg="prompt" title="Funny prompt">🎲 Funny Prompt</button></div>';
  h += '<p>Goal <small>(optional)</small></p><div class="begin"><input id="begGoal" inputmode="numeric" placeholder="No goal, just tips ('+fmt(CHCFG.BEG_MIN_GOAL)+'–'+fmt(CHCFG.BEG_MAX_GOAL)+')" value="'+(BEG.goal||'')+'"></div>';
  if(BEG.err) h += '<div class="cherr">'+esc(BEG.err)+'</div>';
  return h+'<div class="chacts"><button class="chgo sm" data-beg="pin">Pin My Card</button><button data-beg="cancel">Cancel</button></div><p class="chdim">One card at a time, up for 24 hours or until it’s funded. You can pin a new one every 2 hours.</p></div>';
}
function begThanksPill(){
  var t = BEG.thx; if(!t) return; var el = document.getElementById('begThx'); if(!el){ el = document.createElement('button'); el.id = 'begThx'; el.className = 'chpill thx'; document.body.appendChild(el); }
  el.textContent = 'Say Thanks to '+t.name+' 🙏'; el.onclick = function(){ cCall('beg.thanks', { to: t.to }).catch(function(){}); el.remove(); toast('Thanks sent!'); };
  clearTimeout(begThanksPill.t); begThanksPill.t = setTimeout(function(){ if(el) el.remove(); }, 20000);
}
function begAct(a, d){
  BEG.err = '';
  if(a==='close'){ begClose(); return; }
  if(a==='filter'){ BEG.filter = d.v; begRender(); return; }
  if(a==='more'){ BEG.menu = BEG.menu===d.id ? null : d.id; begRender(); return; }
  if(a==='mute'){ var c0 = BEG.cards.find(function(c){ return c.id===d.id; }); if(c0){ BEG.mute[c0.pid] = 1; try{ localStorage.setItem('felt.begMute', JSON.stringify(BEG.mute)); }catch(e){} toast('You won’t see '+c0.name+'’s pleas.'); } BEG.menu = null; begRender(); return; }
  if(!chMe()){ begClose(); if(typeof CZ!=='undefined'){ CZ.sheet='auth'; CP.err=''; czRender(); } return; }
  var fail = function(r){ if(r && r.error){ BEG.err = r.error; toast(r.error); begRender(); return true; } return false; };
  if(a==='report'){ cCall('beg.report', { cardId: d.id }).then(function(r){ if(!fail(r)) toast('Thanks — we’ll take a look.'); }); BEG.menu = null; begRender(); return; }
  if(a==='laugh' || a==='heart'){ cCall('beg.react', { cardId: d.id, emoji: a }).then(function(r){ if(r && r.error) toast(r.error); }); return; }
  if(a==='tip' || a==='custom'){
    var amt = a==='tip' ? +d.a : Math.round(+prompt('How many chips? ('+fmt(CHCFG.BEG_MIN_TIP)+'–'+fmt(CHCFG.BEG_MAX_TIP)+')', '100')||0); if(!amt) return;
    var card = BEG.cards.find(function(c){ return c.id===d.id; });
    if(CP.me && CP.me.player.bank < amt){ toast('Not enough chips in your bank.'); return; }
    cCall('beg.tip', { cardId: d.id, amount: amt, actionId: chAid() }).then(function(r){ if(fail(r)) return; if(CP.me) CP.me.player.bank = r.bank; chSfx(r.funded?'stamp':'coin'); toast('You tossed '+(card?card.name:r.to)+' '+fmt(r.given)+' chips! Good karma ✨'); }).catch(function(){ toast('Connection hiccup, try again.'); });
    return;
  }
  if(a==='delete'){ cCall('beg.delete', { cardId: d.id }).then(function(r){ if(!fail(r)){ BEG.cards = BEG.cards.filter(function(c){ return c.id!==d.id; }); begRender(); } }); return; }
  if(a==='post'){ BEG.post = true; begRender(); return; }
  if(a==='cancel'){ BEG.post = false; begRender(); return; }
  if(a==='tag'){ BEG.draft = (document.getElementById('begMsg')||{}).value||''; BEG.goal = (document.getElementById('begGoal')||{}).value||''; BEG.tag = d.v; begRender(); return; }
  if(a==='prompt'){ BEG.promptI++; BEG.draft = BEG_PROMPTS[BEG.promptI % BEG_PROMPTS.length]; BEG.goal = (document.getElementById('begGoal')||{}).value||''; begRender(); return; }
  if(a==='pin'){
    var msg = (document.getElementById('begMsg')||{}).value||'', g = Math.round(+((document.getElementById('begGoal')||{}).value||0));
    cCall('beg.post', { message: msg, tag: BEG.tag, goal: g||0, actionId: chAid() }).then(function(r){ if(fail(r)) return; BEG.post = false; BEG.draft = ''; BEG.goal = ''; chSfx('pin'); toast('Your plea is pinned! Good luck on the Give Me Money board.'); BEG.cards = [r.card].concat(BEG.cards.filter(function(c){ return c.id!==r.card.id; })); begRender(); });
  }
}
document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('#begUI [data-beg]'); if(b){ e.preventDefault(); begAct(b.dataset.beg, b.dataset); return; } var card = e.target.closest && e.target.closest('#begUI [data-card]'); if(card){ BEG.sel = BEG.sel===card.dataset.card ? null : card.dataset.card; begRender(); return; } if(e.target.id==='begUI') begClose(); });
window.__chess = { me: function(){ return chMe(); }, CHS: CHS, BEG: BEG, open: chOpen, close: chClose, act: chAct, click: chClickSq, beg: begOpen, begAct: begAct, sync: chSync };
