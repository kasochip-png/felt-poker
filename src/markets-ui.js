/* =====================================================================================================
   FELT money district screens: Chip Bank (daily interest), FELT Exchange (play-money stocks), Sportsbook.
   They live in the shared 'ng' modal (games-ui.js). Rules: src/markets.js. Server: server/markets.js.
   Live parts (prices, scores, clocks) are patched in place so typing in a box never gets wiped by an update.
   ===================================================================================================== */
var MKR = window.FELT_MARKETS;
var MK = { amt: '', bank: null, st: null, sel: 'FELT', n: '10', sb: null, off: 0, pick: null, stake: '500', paid: null, tmr: 0 };
window.MK = MK;   // read-only test hook
NG_NAMES.bank = 'Chip Bank'; NG_NAMES.stocks = 'FELT Exchange'; NG_NAMES.sports = 'Sportsbook';
NG_BLURB.bank = 'Park chips in the vault · earn interest every day'; NG_BLURB.stocks = 'Play-money stock market · prices move live'; NG_BLURB.sports = 'Football, basketball and soccer · new games every 3 minutes';
function mkIsMine(g){ return g==='bank' || g==='stocks' || g==='sports'; }
function mkOpen(g){
  clearInterval(MK.tmr); MK.tmr = setInterval(mkLive, 250);
  if(g==='bank') cCall('bank.peek').then(function(r){ MK.bank = r; MK.bankAt = Date.now(); if(r.paid) mkPaidToast(r.paid, r.days); ngSetBank(r.bank); ngR(); }).catch(ngFail);
  if(g==='stocks') cCall('st.watch', {on:true}).then(function(r){ MK.st = r; MK.off = r.t - Date.now(); ngSetBank(r.bank); ngR(); }).catch(ngFail);
  if(g==='sports') cCall('sb.watch', {on:true}).then(mkSbState).catch(ngFail);
}
function mkClosed(){ if(!MK.tmr) return; clearInterval(MK.tmr); MK.tmr = 0; if(MK.st) cCall('st.watch', {on:false}).catch(function(){}); if(MK.sb) cCall('sb.watch', {on:false}).catch(function(){}); }
function mkPaidToast(paid, days){ if(typeof toast==='function') toast('Chip Bank paid you +'+fmt(paid)+' interest'+(days>1?' ('+days+' days)':'')); sound('win'); }
function mkK(v){ return typeof ngK==='function' ? ngK(v) : fmt(v); }
function mkPx(v){ return v >= 100 ? v.toFixed(0) : v.toFixed(2); }
function mkDur(ms){ ms = Math.max(0, ms); var h = Math.floor(ms/3600e3), m = Math.floor(ms%3600e3/60e3), s = Math.floor(ms%60e3/1000); return h ? h+'h '+(m<10?'0':'')+m+'m' : m+':'+(s<10?'0':'')+s; }
function mkAmt(v){ var n = Math.floor(+String(v||'').replace(/[^0-9]/g,'')); return n > 0 ? n : 0; }

/* ---------------- Chip Bank ---------------- */
function mkBankHTML(){
  var V = MK.bank; if(!V) return '<div class="mkload">Opening the vault…</div>';
  var h = '<div class="mkvault"><div class="mkvdoor"><i></i><i></i><i></i></div><div><small>IN THE VAULT</small><b id="mkVal">'+fmt(V.bal)+'</b>'+
    '<span>'+(V.bal ? 'Next payout <em>+'+fmt(V.nextPay)+'</em> in <em id="mkNext">'+mkDur(V.next - (Date.now() - MK.bankAt))+'</em>' : 'Deposit chips and they earn interest every 24 hours')+'</span>'+
    (V.earned ? '<span class="mkearned">Earned so far: +'+fmt(V.earned)+'</span>' : '')+'</div></div>';
  h += '<div class="mkrates">'+MKR.BANK.TIERS.map(function(t, i){ var lo = i ? MKR.BANK.TIERS[i-1][0] : 0; return '<div><b>'+Math.round(t[1]*100)+'%</b><small>'+(i ? 'next '+mkK(t[0]-lo) : 'first '+mkK(t[0]))+'</small></div>'; }).join('')+'<div><b>'+mkK(V.max)+'</b><small>max a day</small></div></div>';
  h += '<div class="ngstake mkamt"><label>Chips</label><input id="mkAmt" inputmode="numeric" placeholder="Amount" value="'+esc(MK.amt)+'"><button data-mk="q" data-v="1000">1K</button><button data-mk="q" data-v="10000">10K</button><button data-mk="q" data-v="all-in">All bank</button><button data-mk="q" data-v="all-out">All vault</button></div>';
  var a = mkAmt(MK.amt);
  h += '<div class="cbtns"><button class="btn gold" data-mk="dep"'+(NG.busy||!a||a>ngBank()?' disabled':'')+'>Deposit'+(a?' '+fmt(a):'')+'</button><button class="btn" data-mk="wd"'+(NG.busy||!a||a>V.bal?' disabled':'')+'>Withdraw'+(a?' '+fmt(a):'')+'</button></div>';
  h += '<p class="fine">Interest pays every 24 hours on the smallest amount your vault held that day, so new deposits start earning at the next payout. You get it when you visit the bank or sign in, and up to 3 missed days are kept for you. Withdraw any time, no fee. Vault chips still count on the leaderboard.</p>';
  return h;
}
function mkBankMove(dir){
  var a = mkAmt(MK.amt); if(!a) return; NG.busy = true; NG.err = ''; ngR();
  cCall('bank.move', {dir:dir, amt:a}).then(function(r){ NG.busy = false; MK.bank = r; MK.bankAt = Date.now(); MK.amt = ''; ngSetBank(r.bank); sound(dir==='in'?'chips':'chip'); if(r.paid) mkPaidToast(r.paid, r.days); ngR(); ngRefresh(); }).catch(ngFail);
}

/* ---------------- FELT Exchange ---------------- */
function mkStock(sym){ for(var i=0;i<MKR.STOCKS.length;i++) if(MKR.STOCKS[i].sym===sym) return MKR.STOCKS[i]; return null; }
function mkChg(sym){ var S = MK.st, p = S.P[sym], o = S.open[sym] || p; return o ? (p - o) / o * 100 : 0; }
function mkChgHTML(sym){ var c = mkChg(sym); return '<span class="'+(c>=0?'up':'dn')+'">'+(c>=0?'▲ +':'▼ ')+c.toFixed(2)+'%</span>'; }
function mkStHTML(){
  var S = MK.st; if(!S) return '<div class="mkload">Opening the trading floor…</div>';
  var me = S.me || {hold:{}, value:0, cost:0}, sel = MK.sel, s = mkStock(sel), H = me.hold[sel];
  var h = '<div class="mkex"><div class="mklist">';
  MKR.STOCKS.forEach(function(x){ var o = me.hold[x.sym];
    h += '<button class="mkrow'+(x.sym===sel?' on':'')+'" data-mk="sel" data-v="'+x.sym+'"><i style="background:'+x.col+'"></i><b>'+x.sym+'</b><small>'+esc(x.name)+(o?' · you own '+fmt(o.n):'')+'</small><em id="mkP_'+x.sym+'">'+mkPx(S.P[x.sym])+'</em><span id="mkC_'+x.sym+'">'+mkChgHTML(x.sym)+'</span></button>'; });
  h += '</div><div class="mkpane"><div class="mkhead"><div><b style="color:'+s.col+'">'+sel+'</b> '+esc(s.name)+'</div><div class="mkbig" id="mkBig">'+mkPx(S.P[sel])+' '+mkChgHTML(sel)+'</div></div>';
  h += '<canvas id="mkChart" width="560" height="190"></canvas>';
  var n = Math.max(0, Math.floor(+MK.n||0)), cost = n ? MKR.buyCost(S.P[sel], n) : 0, back = n ? MKR.sellBack(S.P[sel], n) : 0;
  h += '<div class="ngstake"><label>Shares</label><button data-mk="n" data-v="1">1</button><button data-mk="n" data-v="10">10</button><button data-mk="n" data-v="100">100</button><input id="mkN" inputmode="numeric" value="'+esc(MK.n)+'"><button data-mk="n" data-v="max">Max</button></div>';
  h += '<div class="cbtns"><button class="btn gold" data-mk="buy"'+(NG.busy||!n||cost>ngBank()?' disabled':'')+' id="mkBuy">Buy · '+fmt(cost)+'</button><button class="btn" data-mk="sell"'+(NG.busy||!n||!H||n>H.n?' disabled':'')+' id="mkSell">Sell · '+fmt(back)+'</button></div>';
  if(H){ var val = MKR.sellBack(S.P[sel], H.n), pl = val - H.cost; h += '<div class="mkpos" id="mkPos">You own <b>'+fmt(H.n)+' '+sel+'</b> · paid '+fmt(H.cost)+' · worth <b>'+fmt(val)+'</b> <span class="'+(pl>=0?'up':'dn')+'">'+(pl>=0?'+':'')+fmt(pl)+'</span></div>'; }
  h += '</div></div>';
  var tv = 0, tc = 0; for(var k in me.hold){ tv += MKR.sellBack(S.P[k], me.hold[k].n); tc += me.hold[k].cost; }
  h += '<div class="mkfoot"><div class="mknews" id="mkNews">'+mkNewsHTML()+'</div><div class="mkport">PORTFOLIO <b id="mkPort">'+fmt(tv)+'</b> <span id="mkPortPl" class="'+(tv-tc>=0?'up':'dn')+'">'+(tc?(tv-tc>=0?'+':'')+fmt(tv-tc):'')+'</span></div></div>';
  h += '<p class="fine">Made-up companies, play chips only. Prices move every 5 seconds and on surprise news; your trades never move the price, and on average a share keeps its value. Buying and selling each cost 0.5%. Shares you hold count on the leaderboard at what you paid.</p>';
  return h;
}
function mkNewsHTML(){ var N = (MK.st && MK.st.news) || []; if(!N.length) return '<i>Market news shows up here.</i>'; return N.slice(0, 3).map(function(n){ return '<div class="'+(n.up?'up':'dn')+'"><b>'+n.sym+' '+(n.up?'+':'')+n.pct+'%</b> '+esc(n.text)+'</div>'; }).join(''); }
function mkChart(){
  var cv = document.getElementById('mkChart'); if(!cv || !MK.st) return; var c = cv.getContext('2d'), W = cv.width, H = cv.height, S = MK.st, s = mkStock(MK.sel);
  var pts = ((S.hist && S.hist[MK.sel]) || []).concat([S.P[MK.sel]]); if(pts.length < 2) pts = [S.P[MK.sel], S.P[MK.sel]];
  var lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts); if(hi - lo < lo * 0.01){ hi += lo * 0.005; lo -= lo * 0.005; }
  c.clearRect(0, 0, W, H); c.fillStyle = '#0a0e16'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#ffffff10'; c.lineWidth = 1; for(var i=1;i<4;i++){ c.beginPath(); c.moveTo(0, H*i/4); c.lineTo(W, H*i/4); c.stroke(); }
  var X = function(i){ return 8 + i * (W - 60) / (pts.length - 1); }, Y = function(v){ return 10 + (hi - v) / (hi - lo) * (H - 20); };
  var up = pts[pts.length-1] >= pts[0], col = up ? '#3ddc84' : '#ff6b6b';
  var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, col + '55'); g.addColorStop(1, col + '00');
  c.beginPath(); c.moveTo(X(0), H); pts.forEach(function(v, i){ c.lineTo(X(i), Y(v)); }); c.lineTo(X(pts.length-1), H); c.closePath(); c.fillStyle = g; c.fill();
  c.beginPath(); pts.forEach(function(v, i){ if(i) c.lineTo(X(i), Y(v)); else c.moveTo(X(i), Y(v)); }); c.strokeStyle = col; c.lineWidth = 2.5; c.stroke();
  var lx = X(pts.length-1), ly = Y(pts[pts.length-1]); c.fillStyle = col; c.beginPath(); c.arc(lx, ly, 4.5, 0, 7); c.fill();
  c.fillStyle = '#fff'; c.font = '800 12px Inter, Arial'; c.textAlign = 'left'; c.fillText(mkPx(pts[pts.length-1]), lx + 8, ly + 4);
  c.fillStyle = '#ffffff66'; c.font = '700 10px Inter, Arial'; c.fillText(mkPx(hi), W - 50, 14); c.fillText(mkPx(lo), W - 50, H - 6); c.fillText('LAST 2 HOURS', 10, 14);
}
function mkTick(d){
  var S = MK.st; if(!S || !d || !d.P) return; S.P = d.P; S.open = d.open || S.open; if(d.news) S.news = d.news;
  var now = Date.now(); if(!S._h || now - S._h > 30000){ S._h = now; for(var k in S.P){ var hh = (S.hist[k] = S.hist[k] || []); hh.push(S.P[k]); if(hh.length > 240) hh.shift(); } }
  if(CP.modal!=='ng' || NG.game!=='stocks') return;
  MKR.STOCKS.forEach(function(x){ var p = document.getElementById('mkP_'+x.sym), c = document.getElementById('mkC_'+x.sym); if(p){ var old = p.textContent; p.textContent = mkPx(S.P[x.sym]); if(old !== p.textContent){ p.classList.remove('fu','fd'); void p.offsetWidth; p.classList.add(+old < S.P[x.sym] ? 'fu' : 'fd'); } } if(c) c.innerHTML = mkChgHTML(x.sym); });
  var b = document.getElementById('mkBig'); if(b) b.innerHTML = mkPx(S.P[MK.sel])+' '+mkChgHTML(MK.sel);
  var nw = document.getElementById('mkNews'); if(nw) nw.innerHTML = mkNewsHTML();
  mkStPatch(); mkChart();
}
// the parts of the trade panel that depend on the price
function mkStPatch(){
  var S = MK.st; if(!S) return; var me = S.me || {hold:{}}, H = me.hold[MK.sel], n = Math.max(0, Math.floor(+MK.n||0)), cost = n ? MKR.buyCost(S.P[MK.sel], n) : 0, back = n ? MKR.sellBack(S.P[MK.sel], n) : 0;
  var bb = document.getElementById('mkBuy'), sb = document.getElementById('mkSell');
  if(bb){ bb.textContent = 'Buy · '+fmt(cost); bb.disabled = NG.busy || !n || cost > ngBank(); }
  if(sb){ sb.textContent = 'Sell · '+fmt(back); sb.disabled = NG.busy || !n || !H || n > H.n; }
  var pos = document.getElementById('mkPos'); if(pos && H){ var val = MKR.sellBack(S.P[MK.sel], H.n), pl = val - H.cost; pos.innerHTML = 'You own <b>'+fmt(H.n)+' '+MK.sel+'</b> · paid '+fmt(H.cost)+' · worth <b>'+fmt(val)+'</b> <span class="'+(pl>=0?'up':'dn')+'">'+(pl>=0?'+':'')+fmt(pl)+'</span>'; }
  var tv = 0, tc = 0; for(var k in me.hold){ tv += MKR.sellBack(S.P[k], me.hold[k].n); tc += me.hold[k].cost; }
  var pe = document.getElementById('mkPort'), pp = document.getElementById('mkPortPl'); if(pe) pe.textContent = fmt(tv); if(pp){ pp.className = tv-tc>=0?'up':'dn'; pp.textContent = tc ? (tv-tc>=0?'+':'')+fmt(tv-tc) : ''; }
}
function mkTrade(act){
  var n = Math.max(0, Math.floor(+MK.n||0)); if(!n) return; NG.busy = true; NG.err = ''; ngR();
  cCall('st.trade', {sym:MK.sel, act:act, n:n}).then(function(r){ NG.busy = false; MK.st.me = r.me; ngSetBank(r.bank); sound(act==='buy'?'chips':'win'); if(typeof toast==='function') toast((act==='buy'?'Bought ':'Sold ')+fmt(n)+' '+MK.sel+' at '+mkPx(r.price)); ngR(); }).catch(ngFail);
}

/* ---------------- Sportsbook ---------------- */
var MK_ICON = { football: '🏈', hoops: '🏀', soccer: '⚽' };
var MK_PICK = { home: 'home', away: 'away', draw: 'Draw', over: 'Over', under: 'Under' };
function mkSbState(st){ if(!st) return; var was = MK.sb && MK.sb.phase, wasId = MK.sb && MK.sb.id; MK.sb = st; MK.off = st.now - Date.now();
  if(st.id !== wasId){ MK.pick = null; MK.mine = null; } if(st.mine) MK.mine = st.mine;
  if(CP.modal==='ng' && NG.game==='sports' && (was !== st.phase || !document.getElementById('mkSb'))) ngR(); }
function mkSbMs(){ var S = MK.sb; return S ? Date.now() + MK.off - S.t0 : 0; }
function mkClock(kind, f){
  if(kind==='soccer') return Math.floor(f*90)+1+"'";
  var Q = 4, per = kind==='football' ? 15 : 12, q = Math.min(Q-1, Math.floor(f*Q)), left = per*60*(1 - (f*Q - q));
  return 'Q'+(q+1)+' '+Math.floor(left/60)+':'+('0'+Math.floor(left%60)).slice(-2);
}
function mkSbHTML(){
  var S = MK.sb; if(!S) return '<div class="mkload">Opening the sportsbook…</div>';
  var bet = S.phase==='bet', h = '<div id="mkSb"><div class="mksbbar" id="mkSbBar">'+mkSbBar()+'</div><div class="mkgames">';
  S.games.forEach(function(g, i){ var SP = MKR.SPORTS[g.kind];
    h += '<div class="mkgame"><div class="mkg1"><span>'+MK_ICON[g.kind]+' '+SP.league+'</span><em id="mkClk'+i+'"></em></div>';
    h += '<div class="mkteams"><div><b>'+esc(g.home)+'</b><small>HOME</small></div><div class="mksc" id="mkSc'+i+'">'+(bet?'vs':'0 – 0')+'</div><div><b>'+esc(g.away)+'</b><small>AWAY</small></div></div>';
    if(bet){ var btn = function(p){ var lab = p==='home'?esc(g.home.split(' ').pop()):p==='away'?esc(g.away.split(' ').pop()):p==='over'?(g.line>=100?'O ':'Over ')+g.line:p==='under'?(g.line>=100?'U ':'Under ')+g.line:'Draw';
        var on = MK.pick && MK.pick.g===i && MK.pick.p===p; return '<button class="mkodd'+(on?' on':'')+'" data-mk="pick" data-g="'+i+'" data-v="'+p+'"><small>'+lab+'</small><b>'+g.odds[p].toFixed(2)+'</b></button>'; };
      var win = g.odds.draw ? ['home','draw','away'] : ['home','away'];
      h += '<div class="mkodds mkw'+win.length+'">'+win.map(btn).join('')+'</div><div class="mkodds mkou">'+['over','under'].map(btn).join('')+'</div>'; }
    h += '</div>'; });
  h += '</div>';
  if(bet && MK.pick){ var g = S.games[MK.pick.g], o = g.odds[MK.pick.p], a = mkAmt(MK.stake), nm = MK.pick.p==='home'?g.home:MK.pick.p==='away'?g.away:MK_PICK[MK.pick.p]+(MK.pick.p==='draw'?'':' '+g.line);
    h += '<div class="mkslip"><div><small>YOUR PICK</small><b>'+esc(nm)+'</b> <em>@ '+o.toFixed(2)+'</em></div><div class="ngstake"><label>Bet</label><input id="mkStake" inputmode="numeric" value="'+esc(MK.stake)+'"><button data-mk="sq" data-v="100">100</button><button data-mk="sq" data-v="1000">1K</button><button data-mk="sq" data-v="10000">10K</button></div>'+
      '<div class="cbtns"><button class="btn gold" data-mk="bet" id="mkBetBtn"'+(NG.busy||a<10||a>ngBank()?' disabled':'')+'>Bet '+fmt(a)+' · pays '+fmt(Math.floor(a*o))+'</button></div></div>'; }
  else if(bet) h += '<div class="mkhint">Tap the odds to pick a winner, or over/under on total points.</div>';
  var mine = MK.mine || S.mine;
  if(mine && mine.length) h += '<div class="mkmine"><small>YOUR BETS THIS ROUND</small>'+mine.map(function(x){ var g = S.games[x.g]; return '<div>'+MK_ICON[g.kind]+' '+esc(x.pick==='home'?g.home:x.pick==='away'?g.away:MK_PICK[x.pick]+(x.pick==='draw'?'':' '+g.line))+' · '+fmt(x.amt)+' @ '+x.odds.toFixed(2)+(x.won!=null?(x.won?' <b class="up">won '+fmt(x.won)+'</b>':' <b class="dn">lost</b>'):' <span>to win '+fmt(Math.floor(x.amt*x.odds))+'</span>')+'</div>'; }).join('')+'</div>';
  if(MK.paid && MK.paid.id === S.id - 1 && S.phase==='bet') h += '<div class="mklast">Last round: '+(MK.paid.back > MK.paid.stake ? '<b class="up">won '+fmt(MK.paid.back - MK.paid.stake)+'</b>' : MK.paid.back ? 'got '+fmt(MK.paid.back)+' back' : '<b class="dn">lost '+fmt(MK.paid.stake)+'</b>')+'</div>';
  if(MK.paid && MK.paid.id === S.id && S.phase==='final') h += ngWinLine(MK.paid.back, MK.paid.stake, MK.paid.back ? 'paid '+fmt(MK.paid.back) : 'No winners this time');
  if(S.hist && S.hist.length) h += '<div class="mkhist"><small>LATEST FINALS</small>'+S.hist.slice(0, 2).map(function(r){ return r.games.map(function(g){ return '<span>'+MK_ICON[g.kind]+' '+esc(g.home.split(' ').pop())+' '+g.h+'–'+g.a+' '+esc(g.away.split(' ').pop())+(g.ot?' (OT)':'')+'</span>'; }).join(''); }).join('')+'</div>';
  h += '<p class="fine">Simulated games between made-up teams, play chips only. Odds come from simulating each matchup thousands of times, with a 6% house edge like a real sportsbook. Betting closes when the games start; winners are paid at the final whistle.</p></div>';
  return h;
}
function mkSbBar(){ var S = MK.sb, ms = mkSbMs();
  if(S.phase==='bet') return '<b>BETTING OPEN</b> closes in <em>'+mkDur(S.betMs - ms)+'</em>'+(S.count?' · '+S.count+' player'+(S.count>1?'s':'')+' in · '+fmt(S.pool)+' wagered':'');
  if(S.phase==='live' || S.phase==='settling') return '<b class="live">● LIVE</b> games in progress';
  return '<b>FINAL</b> next games open in <em>'+mkDur(S.endMs - ms)+'</em>'; }
function mkSbLive(){
  var S = MK.sb; if(!S) return; var bar = document.getElementById('mkSbBar'); if(bar) bar.innerHTML = mkSbBar();
  if(S.phase==='bet' && mkSbMs() > S.betMs + 3000) cCall('sb.watch', {on:true}).then(mkSbState).catch(function(){});
  var ms = mkSbMs();
  S.games.forEach(function(g, i){ var sc = document.getElementById('mkSc'+i), ck = document.getElementById('mkClk'+i); if(!g.res){ if(ck) ck.textContent = 'starts in '+mkDur(S.betMs - ms); return; }
    var f = S.phase==='live' ? Math.min(1.2, ms / S.liveMs * (g.res.ot ? 1.1 : 1)) : 9, s = MKR.sbScoreAt(g.res, f), t = s.h + '–' + s.a;
    if(sc && sc.textContent !== t){ sc.textContent = t; if(g.kind!=='hoops'){ sc.classList.remove('pop'); void sc.offsetWidth; sc.classList.add('pop'); } }
    if(ck) ck.textContent = f >= 9 ? 'FINAL'+(g.res.ot?' (OT)':'') : f >= 1 ? 'OVERTIME' : mkClock(g.kind, f); });
}
function mkSbBet(){
  var a = mkAmt(MK.stake), P = MK.pick; if(!P || a < 10) return; NG.busy = true; NG.err = ''; ngR();
  cCall('sb.bet', {g:P.g, pick:P.p, amt:a}).then(function(r){ NG.busy = false; MK.mine = r.mine; MK.pick = null; ngSetBank(r.bank); sound('chips'); ngR(); }).catch(ngFail);
}

function mkLive(){
  if(CP.modal!=='ng' || !mkIsMine(NG.game)) return;
  if(NG.game==='sports') mkSbLive();
  if(NG.game==='bank' && MK.bank && MK.bank.bal){ var el = document.getElementById('mkNext'), left = MK.bank.next - (Date.now() - MK.bankAt); if(el) el.textContent = mkDur(left); if(left < -1500 && !MK.bankRe){ MK.bankRe = 1; cCall('bank.peek').then(function(r){ MK.bankRe = 0; MK.bank = r; MK.bankAt = Date.now(); if(r.paid) mkPaidToast(r.paid, r.days); ngSetBank(r.bank); ngR(); }).catch(function(){ MK.bankRe = 0; }); } }
  if(NG.game==='stocks'){ var cv = document.getElementById('mkChart'); if(cv && !cv._d){ cv._d = 1; mkChart(); } }
}

document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-mk]'); if(!t || CP.modal!=='ng' || t.disabled) return;
  var k = t.getAttribute('data-mk'), v = t.getAttribute('data-v');
  if(k==='q'){ MK.amt = String(v==='all-in' ? ngBank() : v==='all-out' ? (MK.bank ? MK.bank.bal : 0) : v); ngR(); }
  else if(k==='dep') mkBankMove('in'); else if(k==='wd') mkBankMove('out');
  else if(k==='sel'){ MK.sel = v; ngR(); }
  else if(k==='n'){ if(v==='max'){ var S = MK.st, mx = Math.floor(ngBank() / (S.P[MK.sel] * (1 + MKR.EX.FEE))); while(mx > 0 && MKR.buyCost(S.P[MK.sel], mx) > ngBank()) mx--; MK.n = String(Math.max(1, mx)); } else MK.n = v; ngR(); }
  else if(k==='buy') mkTrade('buy'); else if(k==='sell') mkTrade('sell');
  else if(k==='pick'){ MK.pick = { g: +t.getAttribute('data-g'), p: v }; sound('chip'); ngR(); }
  else if(k==='sq'){ MK.stake = v; ngR(); }
  else if(k==='bet') mkSbBet();
});
document.addEventListener('input', function(e){
  var t = e.target; if(!t || CP.modal!=='ng') return;
  if(t.id==='mkAmt'){ MK.amt = t.value; var a = mkAmt(t.value), d = document.querySelector('[data-mk="dep"]'), w = document.querySelector('[data-mk="wd"]');
    if(d){ d.disabled = NG.busy || !a || a > ngBank(); d.textContent = 'Deposit'+(a?' '+fmt(a):''); } if(w){ w.disabled = NG.busy || !a || !MK.bank || a > MK.bank.bal; w.textContent = 'Withdraw'+(a?' '+fmt(a):''); } }
  if(t.id==='mkN'){ MK.n = t.value; mkStPatch(); }
  if(t.id==='mkStake'){ MK.stake = t.value; var b = document.getElementById('mkBetBtn'), S = MK.sb, P = MK.pick; if(b && S && P){ var o = S.games[P.g].odds[P.p], a2 = mkAmt(t.value); b.disabled = NG.busy || a2 < 10 || a2 > ngBank(); b.textContent = 'Bet '+fmt(a2)+' · pays '+fmt(Math.floor(a2*o)); } }
});
(function mkHook(){ var tries = 0; (function hook(){ var N = window.FELT_NET; if(!N || !N.on){ if(++tries < 200) setTimeout(hook, 250); return; }
  N.on('st.tick', mkTick);
  N.on('st.news', function(n){ if(MK.st){ MK.st.news = [n].concat(MK.st.news || []).slice(0, 6); } });
  N.on('sb.state', mkSbState);
  N.on('sb.paid', function(r){ MK.paid = r; MK.mine = r.list; if(r.bank != null) ngSetBank(r.bank); var net = r.back - r.stake;
    if(r.back) ngCelebrate(net, 'Sportsbook', (net>=0?'+':'')+fmt(net)); else sound('lose');
    if(CP.modal==='ng' && NG.game==='sports') ngR(); else if(typeof toast==='function') toast(r.back ? 'Sportsbook: you won '+fmt(r.back)+'!' : 'Sportsbook: no luck this round'); ngRefresh(); });
  N.on('bank.paid', function(r){ mkPaidToast(r.paid, r.days); });
})(); })();
