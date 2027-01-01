/* =====================================================================================================
   FELT money district screens: Chip Bank (daily interest), FELT Exchange (play-money stocks), Sportsbook.
   They live in the shared 'ng' modal (games-ui.js). Rules: src/markets.js. Server: server/markets.js.
   Live parts (prices, scores, clocks) are patched in place so typing in a box never gets wiped by an update.
   ===================================================================================================== */
var MKR = window.FELT_MARKETS;
var MK = { amt: '', bank: null, st: null, sel: 'FELT', n: '10', sb: null, off: 0, pick: null, stake: '500', paid: null, tmr: 0 };
window.MK = MK; window.mkClock = function(k, f){ return mkClock(k, f); };   // read-only test hook
NG_NAMES.bank = 'Chip Bank'; NG_NAMES.stocks = 'FELT Exchange'; NG_NAMES.sports = 'Sportsbook';
NG_BLURB.bank = 'Park chips in the vault · earn interest every day'; NG_BLURB.stocks = '16 made-up companies · live prices, earnings, news, limit orders'; NG_BLURB.sports = window.FELT_DEMO ? 'Made-up teams, quick games every 3 minutes' : 'Real NFL, NBA, NHL, college and soccer games · plus quick FELT League games every 3 minutes';
function mkIsMine(g){ return g==='bank' || g==='stocks' || g==='sports'; }
function mkOpen(g){
  clearInterval(MK.tmr); MK.tmr = setInterval(mkLive, 250);
  if(g==='bank') cCall('bank.peek').then(function(r){ if(r.plan){ MKR.bankPlan(r.plan); if(r.monthCap) MKR.BANK.MONTH_CAP = r.monthCap; } MK.bank = r; MK.bankAt = Date.now(); if(r.paid) mkPaidToast(r.paid, r.days); ngSetBank(r.bank); ngR(); }).catch(ngFail);
  if(g==='stocks') cCall('st.watch', {on:true}).then(function(r){ MK.st = r; MK.off = r.t - Date.now(); ngSetBank(r.bank); ngR(); }).catch(ngFail);
  if(g==='sports'){ cCall('sb.watch', {on:true}).then(mkSbState).catch(ngFail); cCall('sbr.watch', {on:true}).then(mkRealBoard).catch(function(){}); }
}
function mkClosed(){ if(!MK.tmr) return; clearInterval(MK.tmr); MK.tmr = 0; if(MK.st) cCall('st.watch', {on:false}).catch(function(){}); if(MK.sb) cCall('sb.watch', {on:false}).catch(function(){}); if(MK.sbr) cCall('sbr.watch', {on:false}).catch(function(){}); }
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
    (V.earned ? '<span class="mkearned">Earned so far: +'+fmt(V.earned)+'</span>' : '')+(V.monthCap && V.bal ? '<span class="mkearned">'+(V.monthLeft>0 ? 'Can still earn '+fmt(V.monthLeft)+' this month' : 'Monthly limit reached: interest starts again next month')+'</span>' : '')+'</div></div>';
  if(MKR.BANK.TIERS) h += '<div class="mkrates">'+MKR.BANK.TIERS.map(function(t, i){ var lo = i ? MKR.BANK.TIERS[i-1][0] : 0; return '<div><b>'+Math.round(t[1]*100)+'%</b><small>'+(i ? 'next '+mkK(t[0]-lo) : 'first '+mkK(t[0]))+'</small></div>'; }).join('')+'<div><b>'+mkK(V.max)+'</b><small>max a day</small></div></div>';
  else { var r7 = MKR.vaultProject(100000, 7), base = V.bal || 100000;
    h += '<div class="mkrates"><div><b>'+(MKR.BANK.RATE*100).toFixed(MKR.BANK.RATE<0.05?2:0)+'%</b><small>every day</small></div><div><b>+'+Math.round((r7/100000-1)*100)+'%</b><small>a week, compounded</small></div><div><b>'+(MKR.BANK.CAP?mkK(MKR.BANK.CAP):MKR.BANK.MONTH_CAP?mkK(MKR.BANK.MONTH_CAP):'No')+'</b><small>'+(MKR.BANK.CAP?'max a day':MKR.BANK.MONTH_CAP?'max a month':'limit')+'</small></div><div><b>'+mkK((function(v){ var p = Math.pow(10, Math.max(0, String(Math.round(v)).length - 3)); return Math.round(v/p)*p; })(V.in30 || MKR.vaultProject(base, 30)))+'</b><small>'+(V.bal?'yours':'100K')+' in 30 days</small></div></div>'; }
  var d3 = NG3.d3==='bank';
  if(d3) h += '<p class="fine" style="text-align:center;color:#e9bd55">Drop chips on the vault plate to save them. Drag chips back off it to take them out.</p>';
  if(!d3 || !cpSlim()) h += '<div class="ngstake mkamt"><label>Chips</label><input id="mkAmt" inputmode="numeric" placeholder="Amount" value="'+esc(MK.amt)+'"><button data-mk="q" data-v="1000">1K</button><button data-mk="q" data-v="10000">10K</button><button data-mk="q" data-v="all-in">All bank</button><button data-mk="q" data-v="all-out">All vault</button></div>';
  var a = mkAmt(MK.amt);
  h += '<div class="cbtns"><button class="btn gold" data-mk="dep"'+(NG.busy||!a||a>ngBank()?' disabled':'')+'>Deposit'+(a?' '+fmt(a):'')+'</button><button class="btn" data-mk="wd"'+(NG.busy||!a||a>V.bal?' disabled':'')+'>Withdraw'+(a?' '+fmt(a):'')+'</button></div>';
  h += '<p class="fine">Interest pays every 24 hours on the smallest amount your vault held that day, so new deposits start earning at the next payout. '+(MKR.BANK.TIERS?'':'Interest compounds: each payout earns interest too. ')+'You get it when you visit the bank or sign in, and up to '+MKR.BANK.KEEP_DAYS+' missed days are kept for you.'+(MKR.BANK.MONTH_CAP?' Each player can earn at most '+fmt(MKR.BANK.MONTH_CAP)+' in interest a calendar month.':'')+' Withdraw any time, no fee. Vault chips still count on the leaderboard.</p>';
  return h;
}
// at the real vault (src/bank6.js): chips dropped on the vault plate go in, chips dragged off it come out
MK.q = []; MK.sending = false;
function bk3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('bank', true)) return false;
  if(!C.cpChips('bank', {onBet: function(k, v){ return bk3Move(v); }, onAct: function(k){ var B = MK.bank; if(B) bk3Move(k==='mk:in' ? ngBank() : -B.bal); }, sound: sound})){ C.cpFocus('bank', false); return false; }
  NG3.d3 = 'bank'; return true;
}
function bk3Move(v){
  var B = MK.bank; v = v < 0 ? -Math.min(-v, B ? B.bal : 0) : Math.min(v, ngBank()); if(!B || !v) return false;
  if(Math.abs(v) < MKR.BANK.MIN){ toast('The bank takes '+MKR.BANK.MIN+' chips or more at a time.'); return false; }
  B.bal += v; ngSetBank(ngBank() - v); var l = MK.q[MK.q.length-1];
  if(l && (l > 0) === (v > 0) && MK.q.length > (MK.sending ? 1 : 0)) MK.q[MK.q.length-1] += v; else MK.q.push(v);
  bk3Send(); setTimeout(ngR, 0); return true;
}
function bk3Send(){
  var v = MK.q[0]; if(MK.sending || !v) return; MK.sending = true;
  cCall('bank.move', {dir: v > 0 ? 'in' : 'out', amt: Math.abs(v)}).then(function(r){ var p = 0; MK.sending = false; MK.q.shift(); MK.q.forEach(function(x){ p += x; });
    MK.bank = r; MK.bankAt = Date.now(); r.bal += p; ngSetBank(r.bank - p); if(r.paid) mkPaidToast(r.paid, r.days); ngR(); if(!MK.q.length) ngRefresh(); bk3Send(); })
    .catch(function(e){ MK.sending = false; MK.q = []; toast((e && e.message) || 'The bank could not do that.'); cCall('bank.peek').then(function(r){ MK.bank = r; MK.bankAt = Date.now(); ngSetBank(r.bank); ngR(); }).catch(function(){}); });
}
function bk3Sync(){
  var C = window.FELT_CASINO, B = MK.bank; if(NG3.d3!=='bank' || !B || C.chips.busy) return;
  C.chips.bets(B.bal ? {vault: B.bal} : {}); C.chips.stacks(ngBank());
  if(C.chips.acts) C.chips.acts([ngBank() >= MKR.BANK.MIN ? {key:'mk:in', label:'DEPOSIT ALL', sub:fmt(ngBank()), gold:true} : null, B.bal >= MKR.BANK.MIN ? {key:'mk:out', label:'WITHDRAW ALL', sub:fmt(B.bal)} : null].filter(Boolean));
}
function mkBankMove(dir){
  var a = mkAmt(MK.amt); if(!a) return; NG.busy = true; NG.err = ''; ngR();
  cCall('bank.move', {dir:dir, amt:a}).then(function(r){ NG.busy = false; MK.bank = r; MK.bankAt = Date.now(); MK.amt = ''; ngSetBank(r.bank); sound(dir==='in'?'chips':'chip'); if(r.paid) mkPaidToast(r.paid, r.days); ngR(); ngRefresh(); }).catch(ngFail);
}

/* ---------------- FELT Exchange ---------------- */
function mkStock(sym){ for(var i=0;i<MKR.STOCKS.length;i++) if(MKR.STOCKS[i].sym===sym) return MKR.STOCKS[i]; return null; }
function mkChg(sym){ var S = MK.st, p = S.P[sym], o = S.open[sym] || p; return o ? (p - o) / o * 100 : 0; }
function mkChgHTML(sym){ var c = mkChg(sym); return '<span class="'+(c>=0?'up':'dn')+'">'+(c>=0?'▲ +':'▼ ')+c.toFixed(2)+'%</span>'; }
var MK_OT = { mkt: 'Market', buy: 'Limit buy', sell: 'Limit sell', stop: 'Stop-loss' };
function mkIdxHTML(){ var S = MK.st, o = S.idx0 || S.idx; return '<span class="mkidx">FELT 500 <b id="mkIdx">'+(S.idx||0).toFixed(2)+'</b></span>'; }
function mkStHTML(){
  var S = MK.st; if(!S) return '<div class="mkload">Opening the trading floor…</div>';
  var me = S.me || {hold:{}, value:0, cost:0}, sel = MK.sel, s = mkStock(sel), H = me.hold[sel], SEC = MKR.SECTORS;
  var h = '<div class="mkex'+(NG3.d3==='stocks'?' d3':'')+'"><div class="mklist"><div class="mksecs">'+['all'].concat(Object.keys(SEC)).map(function(k){ return '<button class="'+((MK.sec||'all')===k?'on':'')+'" data-mk="sec" data-v="'+k+'"'+(k!=='all'?' style="--c:'+SEC[k].col+'"':'')+'>'+(k==='all'?'All':SEC[k].name)+'</button>'; }).join('')+'</div>';
  MKR.STOCKS.forEach(function(x){ if(MK.sec && MK.sec!=='all' && x.sec!==MK.sec && x.sym!==sel) return; var o = me.hold[x.sym];
    h += '<button class="mkrow'+(x.sym===sel?' on':'')+'" data-mk="sel" data-v="'+x.sym+'"><i style="background:'+x.col+'"></i><b>'+x.sym+'</b><small>'+esc(x.name)+(o?' · you own '+fmt(o.n):'')+'</small><em id="mkP_'+x.sym+'">'+mkPx(S.P[x.sym])+'</em><span id="mkC_'+x.sym+'">'+mkChgHTML(x.sym)+'</span></button>'; });
  var er = S.earn && S.earn[sel] ? S.earn[sel] - (Date.now() + (MK.off||0)) : 0;
  h += '</div><div class="mkpane"><div class="mkhead"><div><b style="color:'+s.col+'">'+sel+'</b> '+esc(s.name)+' <i class="mksec" style="--c:'+SEC[s.sec].col+'">'+SEC[s.sec].name+'</i></div><div class="mkbig" id="mkBig">'+mkPx(S.P[sel])+' '+mkChgHTML(sel)+'</div></div>';
  h += '<div class="mksub2">'+mkIdxHTML()+'<span id="mkEarn">'+(er>0?'Earnings in <b>'+mkDur(er)+'</b>'+(er<1800e3?' · expect big swings':''):'')+'</span><span class="mktf"><button class="'+(MK.tf!=='15m'?'on':'')+'" data-mk="tf" data-v="1m">4H</button><button class="'+(MK.tf==='15m'?'on':'')+'" data-mk="tf" data-v="15m">2D</button></span></div>';
  var d3 = NG3.d3==='stocks'; if(d3) h += '<p class="fine" style="text-align:center;color:#e9bd55">Tap a column to pick a company. Drop chips on the plate to buy, drag them off to sell.</p>'; else h += '<canvas id="mkChart" width="560" height="200"></canvas>';
  var ot = MK.ot || 'mkt', n = Math.max(0, Math.floor(+MK.n||0)), cost = n ? MKR.buyCost(S.P[sel], n) : 0, back = n ? MKR.sellBack(S.P[sel], n) : 0;
  if(!d3 || !cpSlim()){ h += '<div class="mkot">'+Object.keys(MK_OT).map(function(k){ return '<button class="'+(ot===k?'on':'')+'" data-mk="ot" data-v="'+k+'">'+MK_OT[k]+'</button>'; }).join('')+'</div>';
  h += '<div class="ngstake"><label>Shares</label><button data-mk="n" data-v="1">1</button><button data-mk="n" data-v="10">10</button><button data-mk="n" data-v="100">100</button><input id="mkN" inputmode="numeric" value="'+esc(MK.n)+'"><button data-mk="n" data-v="max">Max</button></div>';
  if(ot==='mkt') h += '<div class="cbtns"><button class="btn gold" data-mk="buy"'+(NG.busy||!n||cost>ngBank()?' disabled':'')+' id="mkBuy">Buy · '+fmt(cost)+'</button><button class="btn" data-mk="sell"'+(NG.busy||!n||!H||n>H.n?' disabled':'')+' id="mkSell">Sell · '+fmt(back)+'</button></div>';
  else { var px = +MK.px || 0, hint = ot==='buy' ? 'Buys when the price falls to' : ot==='sell' ? 'Sells when the price rises to' : 'Sells if the price falls to';
    h += '<div class="ngstake mkpx"><label>'+hint+'</label><input id="mkPx" inputmode="decimal" placeholder="'+mkPx(S.P[sel])+'" value="'+esc(MK.px||'')+'"></div>';
    h += '<div class="cbtns"><button class="btn gold" data-mk="order" id="mkOrd"'+(NG.busy||!n||!px?' disabled':'')+'>Place '+MK_OT[ot].toLowerCase()+(n&&px?' · '+fmt(n)+' @ '+px:'')+'</button></div>'; } }
  if(H){ var val = MKR.sellBack(S.P[sel], H.n), pl = val - H.cost; h += '<div class="mkpos" id="mkPos">You own <b>'+fmt(H.n)+' '+sel+'</b> · paid '+fmt(H.cost)+' · worth <b>'+fmt(val)+'</b> <span class="'+(pl>=0?'up':'dn')+'">'+(pl>=0?'+':'')+fmt(pl)+'</span></div>'; }
  var O = S.orders || [];
  if(O.length) h += '<div class="mkords"><small>OPEN ORDERS</small>'+O.map(function(o){ return '<div><b>'+MK_OT[o.type]+'</b> '+fmt(o.n)+' '+o.sym+' @ '+o.px+(o.type==='buy'?' <span>(holds '+fmt(o.esc)+')</span>':'')+'<button data-mk="cancel" data-v="'+o.id+'">Cancel</button></div>'; }).join('')+'</div>';
  h += '</div></div>';
  var tv = 0, tc = 0; for(var k in me.hold){ tv += MKR.sellBack(S.P[k], me.hold[k].n); tc += me.hold[k].cost; }
  h += '<div class="mkfoot"><div class="mknews" id="mkNews">'+mkNewsHTML()+'</div><div class="mkport">PORTFOLIO <b id="mkPort">'+fmt(tv)+'</b> <span id="mkPortPl" class="'+(tv-tc>=0?'up':'dn')+'">'+(tc?(tv-tc>=0?'+':'')+fmt(tv-tc):'')+'</span></div></div>';
  h += '<p class="fine">Made-up companies, play chips only. Prices move like a real market: the whole market, each sector and each company swing together or alone, calm stretches turn wild, and earnings and news make big jumps. It stays fair: your trades never move the price, and on average a share keeps its value. Buying and selling each cost 0.5%. Shares and chips waiting in buy orders count on the leaderboard at what you paid.</p>';
  return h;
}
function mkNewsTag(n){ return n.sym || (n.sec ? MKR.SECTORS[n.sec].name.toUpperCase() : 'MARKET'); }
function mkNewsHTML(){ var N = (MK.st && MK.st.news) || []; if(!N.length) return '<i>Market news shows up here.</i>'; return N.slice(0, 3).map(function(n){ return '<div class="'+(n.up?'up':'dn')+'"><b>'+(n.kind==='earn'?'EARNINGS · ':'')+mkNewsTag(n)+' '+(n.pct>=0?'+':'')+n.pct+'%</b> '+esc(n.text)+'</div>'; }).join(''); }
function mkLoadChart(){ var sym = MK.sel, tf = MK.tf || '1m'; cCall('st.chart', {sym:sym, tf:tf}).then(function(r){ if(r && r.c){ MK.cnd = { sym: sym, tf: tf, c: r.c }; mkChart(); } }).catch(function(){}); }
function mkChart(){
  var cv = document.getElementById('mkChart'); if(!cv || !MK.st) return; var c = cv.getContext('2d'), W = cv.width, H = cv.height, S = MK.st, tf = MK.tf || '1m';
  var C = MK.cnd && MK.cnd.sym === MK.sel && MK.cnd.tf === tf ? MK.cnd.c.slice() : null;
  c.clearRect(0, 0, W, H); c.fillStyle = '#0a0e16'; c.fillRect(0, 0, W, H);
  if(!C || !C.length){ if(!MK.cndBusy){ MK.cndBusy = 1; setTimeout(function(){ MK.cndBusy = 0; }, 3000); mkLoadChart(); } c.fillStyle = '#ffffff55'; c.font = '700 12px Inter, Arial'; c.textAlign = 'center'; c.fillText('Loading chart…', W/2, H/2); return; }
  // live price into the last candle
  var p = S.P[MK.sel], step = tf==='15m' ? 900e3 : 60e3, now = Date.now() + (MK.off||0), t0 = Math.floor(now/step)*step, L = C[C.length-1];
  if(L[0] === t0){ L = L.slice(); L[2] = Math.max(L[2], p); L[3] = Math.min(L[3], p); L[4] = p; C[C.length-1] = L; } else if(t0 > L[0]) C.push([t0, L[4], Math.max(L[4], p), Math.min(L[4], p), p, 0]);
  var show = C.slice(-Math.min(C.length, tf==='15m' ? 96 : 90)), lo = Infinity, hi = -Infinity, vmax = 1;
  show.forEach(function(k){ lo = Math.min(lo, k[3]); hi = Math.max(hi, k[2]); vmax = Math.max(vmax, k[5]); });
  if(hi - lo < lo * 0.004){ hi += lo * 0.002; lo -= lo * 0.002; }
  var VH = 34, PH = H - VH - 18, cw = (W - 60) / show.length, Y = function(v){ return 10 + (hi - v) / (hi - lo) * (PH - 10); };
  c.strokeStyle = '#ffffff10'; c.lineWidth = 1; for(var i=1;i<4;i++){ c.beginPath(); c.moveTo(0, 10 + (PH-10)*i/4); c.lineTo(W-52, 10 + (PH-10)*i/4); c.stroke(); }
  show.forEach(function(k, i){ var x = 6 + i * cw + cw/2, up = k[4] >= k[1], col = up ? '#3ddc84' : '#ff6b6b';
    c.strokeStyle = col; c.beginPath(); c.moveTo(x, Y(k[2])); c.lineTo(x, Y(k[3])); c.stroke();
    var y1 = Y(Math.max(k[1], k[4])), y2 = Y(Math.min(k[1], k[4])); c.fillStyle = col; c.fillRect(x - Math.max(1, cw*0.35), y1, Math.max(2, cw*0.7), Math.max(1, y2 - y1));
    c.fillStyle = col + '55'; var vh = k[5] / vmax * VH; c.fillRect(x - Math.max(1, cw*0.35), H - 4 - vh, Math.max(2, cw*0.7), vh); });
  var ly = Y(p); c.setLineDash([4, 4]); c.strokeStyle = '#ffffff55'; c.beginPath(); c.moveTo(0, ly); c.lineTo(W - 52, ly); c.stroke(); c.setLineDash([]);
  c.fillStyle = (show[show.length-1][4] >= show[0][1]) ? '#3ddc84' : '#ff6b6b'; c.fillRect(W - 52, ly - 9, 52, 18); c.fillStyle = '#04140a'; c.font = '900 11px Inter, Arial'; c.textAlign = 'center'; c.fillText(mkPx(p), W - 26, ly + 4);
  (S.orders || []).forEach(function(o){ if(o.sym !== MK.sel || o.px < lo || o.px > hi) return; var y = Y(o.px); c.strokeStyle = o.type==='stop' ? '#ff6b6b' : '#ffcf4a'; c.setLineDash([2, 3]); c.beginPath(); c.moveTo(0, y); c.lineTo(W - 52, y); c.stroke(); c.setLineDash([]); c.fillStyle = c.strokeStyle; c.font = '800 10px Inter, Arial'; c.textAlign = 'left'; c.fillText(MK_OT[o.type].toUpperCase()+' '+o.px, 6, y - 3); });
  c.fillStyle = '#ffffff66'; c.font = '700 10px Inter, Arial'; c.textAlign = 'right'; c.fillText(mkPx(hi), W - 4, 14); c.fillText(mkPx(lo), W - 4, PH);
  c.textAlign = 'left'; c.fillText(tf==='15m' ? 'LAST 24 HOURS · 15 MIN CANDLES' : 'LAST 90 MINUTES · 1 MIN CANDLES', 8, 14);
}
function mkTick(d){
  var S = MK.st; if(!S || !d || !d.P) return; S.P = d.P; S.open = d.open || S.open; if(d.news) S.news = d.news; if(d.idx) S.idx = d.idx; if(d.earn) S.earn = d.earn; if(MK.cnd && Date.now() - (MK.cndAt||0) > 60000){ MK.cndAt = Date.now(); mkLoadChart(); }
  var now = Date.now(); if(!S._h || now - S._h > 30000){ S._h = now; for(var k in S.P){ var hh = (S.hist[k] = S.hist[k] || []); hh.push(S.P[k]); if(hh.length > 240) hh.shift(); } }
  if(CP.modal!=='ng' || NG.game!=='stocks') return;
  MKR.STOCKS.forEach(function(x){ var p = document.getElementById('mkP_'+x.sym), c = document.getElementById('mkC_'+x.sym); if(p){ var old = p.textContent; p.textContent = mkPx(S.P[x.sym]); if(old !== p.textContent){ p.classList.remove('fu','fd'); void p.offsetWidth; p.classList.add(+old < S.P[x.sym] ? 'fu' : 'fd'); } } if(c) c.innerHTML = mkChgHTML(x.sym); });
  var b = document.getElementById('mkBig'); if(b) b.innerHTML = mkPx(S.P[MK.sel])+' '+mkChgHTML(MK.sel);
  var nw = document.getElementById('mkNews'); if(nw) nw.innerHTML = mkNewsHTML();
  var ix = document.getElementById('mkIdx'); if(ix) ix.textContent = (S.idx||0).toFixed(2);
  var er = document.getElementById('mkEarn'), el = S.earn && S.earn[MK.sel] ? S.earn[MK.sel] - (Date.now() + (MK.off||0)) : 0; if(er) er.innerHTML = el > 0 ? 'Earnings in <b>'+mkDur(el)+'</b>'+(el<1800e3?' · expect big swings':'') : '';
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

// in the real pit (src/exchange6.js): tap a column to pick the company, chips dropped on the plate buy, chips dragged off sell
function ex3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.cpFocus('stocks', true)) return false;
  if(!C.cpChips('stocks', {onBet: function(k, v){ return ex3Trade(v); }, onAct: function(){ var H = ex3Hold(); if(H) ex3Send('sell', H.n); }, onTap: function(s, test){ if(!mkStock(s)) return false; if(!test && MK.sel!==s){ MK.sel = s; MK.px = ''; sound('chip'); ngR(); mkLoadChart(); } return true; }, sound: sound})){ C.cpFocus('stocks', false); return false; }
  NG3.d3 = 'stocks'; mkLoadChart(); return true;
}
function ex3Hold(){ var S = MK.st; return S && S.me && S.me.hold[MK.sel]; }
function ex3Trade(v){
  var S = MK.st, p = S && S.P[MK.sel], H = ex3Hold(), n; if(!p || NG.busy) return false;
  if(v > 0){ v = Math.min(v, ngBank()); n = Math.floor(v / p); while(n > 0 && MKR.buyCost(p, n) > v) n--; if(n < 1){ toast('One '+MK.sel+' share costs '+fmt(MKR.buyCost(p, 1))+'. Drop a bigger chip.'); return false; } ex3Send('buy', n); return false; }
  if(!H) return false; ex3Send('sell', Math.min(H.n, Math.max(1, Math.round(-v / p)))); return false;   // the plate is redrawn from what you really own
}
function ex3Send(act, n){
  var sym = MK.sel; NG.busy = true; NG.err = ''; ngR();
  cCall('st.trade', {sym:sym, act:act, n:n}).then(function(r){ var C = window.FELT_CASINO; NG.busy = false; MK.st.me = r.me; MK.exSig = ''; ngSetBank(r.bank); sound(act==='buy'?'chips':'win'); toast((act==='buy'?'Bought ':'Sold ')+fmt(n)+' '+sym+' at '+mkPx(r.price)); if(act==='sell' && NG3.d3==='stocks' && C.chips.on) C.chips.pay(r.chips); ngR(); }).catch(ngFail);
}
function ex3Sync(){
  var C = window.FELT_CASINO, S = MK.st; if(NG3.d3!=='stocks' || !S || C.chips.busy) return;
  var H = ex3Hold(), val = H ? MKR.sellBack(S.P[MK.sel], H.n) : 0; C.chips.bets(val >= 10 ? {pos: val} : {}); C.chips.stacks(ngBank());
  if(C.chips.acts) C.chips.acts(H && !NG.busy ? [{key:'mk:sell', label:'SELL ALL', sub:fmt(val), gold:true}] : []);
}
function mkOrder(){
  var n = Math.max(0, Math.floor(+MK.n||0)), px = +MK.px || 0; if(!n || !px) return; NG.busy = true; NG.err = ''; ngR();
  cCall('st.order', {sym:MK.sel, type:MK.ot, n:n, px:px}).then(function(r){ NG.busy = false; MK.st.orders = r.orders; ngSetBank(r.bank); MK.px = ''; sound('chip'); if(typeof toast==='function') toast(MK_OT[MK.ot]+' placed: '+fmt(n)+' '+MK.sel+' @ '+px); ngR(); }).catch(ngFail);
}
function mkCancel(id){ NG.busy = true; ngR(); cCall('st.cancel', {id:id}).then(function(r){ NG.busy = false; MK.st.orders = r.orders; ngSetBank(r.bank); ngR(); }).catch(ngFail); }

/* ---------------- Sportsbook ---------------- */
var MK_ICON = { football: ICO.football, hoops: ICO.hoop, soccer: ICO.soccer };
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
function mkSbQuickHTML(){
  var S = MK.sb; if(!S) return '<div class="mkload">Opening the sportsbook…</div>';
  var bet = S.phase==='bet', d3 = NG3.d3==='sports', slim = d3 && cpSlim(), h = '<div id="mkSb"'+(d3?' class="d3"':'')+'><div class="mksbbar" id="mkSbBar">'+mkSbBar()+'</div><div class="mkgames">';
  S.games.forEach(function(g, i){ var SP = MKR.SPORTS[g.kind];
    h += '<div class="mkgame"><div class="mkg1"><span>'+MK_ICON[g.kind]+' '+SP.league+'</span><em id="mkClk'+i+'"></em></div>';
    h += '<div class="mkteams"><div><b>'+esc(g.home)+'</b><small>HOME</small></div><div class="mksc" id="mkSc'+i+'">'+(bet?'vs':(MK.scWas&&MK.scWas[i])||'0–0')+'</div><div><b>'+esc(g.away)+'</b><small>AWAY</small></div></div>';
    if(bet && !slim){ var btn = function(p){ var lab = p==='home'?esc(g.home.split(' ').pop()):p==='away'?esc(g.away.split(' ').pop()):p==='over'?(g.line>=100?'O ':'Over ')+g.line:p==='under'?(g.line>=100?'U ':'Under ')+g.line:'Draw';
        var on = MK.pick && MK.pick.g===i && MK.pick.p===p; return '<button class="mkodd'+(on?' on':'')+'" data-mk="pick" data-g="'+i+'" data-v="'+p+'"><small>'+lab+'</small><b>'+g.odds[p].toFixed(2)+'</b></button>'; };
      var win = g.odds.draw ? ['home','draw','away'] : ['home','away'];
      h += '<div class="mkodds mkw'+win.length+'">'+win.map(btn).join('')+'</div><div class="mkodds mkou">'+['over','under'].map(btn).join('')+'</div>'; }
    h += '</div>'; });
  h += '</div>';
  if(bet && MK.pick && !slim){ var g = S.games[MK.pick.g], o = g.odds[MK.pick.p], a = mkAmt(MK.stake), nm = MK.pick.p==='home'?g.home:MK.pick.p==='away'?g.away:MK_PICK[MK.pick.p]+(MK.pick.p==='draw'?'':' '+g.line);
    h += '<div class="mkslip"><div><small>YOUR PICK</small><b>'+esc(nm)+'</b> <em>@ '+o.toFixed(2)+'</em></div><div class="ngstake"><label>Bet</label><input id="mkStake" inputmode="numeric" value="'+esc(MK.stake)+'"><button data-mk="sq" data-v="100">100</button><button data-mk="sq" data-v="1000">1K</button><button data-mk="sq" data-v="10000">10K</button></div>'+
      '<div class="cbtns"><button class="btn gold" data-mk="bet" id="mkBetBtn"'+(NG.busy||a<10||a>ngBank()?' disabled':'')+'>Bet '+fmt(a)+' · pays '+fmt(Math.floor(a*o))+'</button></div></div>'; }
  else if(bet) h += '<div class="mkhint">'+(d3 ? 'Drop chips on a team, or on over / under for total points. The games play out in the stadiums.' : 'Tap the odds to pick a winner, or over/under on total points.')+'</div>';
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
  if(S.phase==='live' || S.phase==='settling') return '<b class="live">● LIVE</b> next bets in <em>'+mkDur(Math.max(0, S.liveMs - (S.phase==='live' ? ms : S.liveMs)) + S.endMs)+'</em>';
  return '<b>FINAL</b> next games open in <em>'+mkDur(S.endMs - ms)+'</em>'; }
function mkSbLive(){
  var S = MK.sb; if(!S) return; var bar = document.getElementById('mkSbBar'); if(bar) bar.innerHTML = mkSbBar();
  if(S.phase==='bet' && mkSbMs() > S.betMs + 3000) cCall('sb.watch', {on:true}).then(mkSbState).catch(function(){});
  var ms = mkSbMs();
  S.games.forEach(function(g, i){ var sc = document.getElementById('mkSc'+i), ck = document.getElementById('mkClk'+i); if(!g.res){ if(ck) ck.textContent = 'starts in '+mkDur(S.betMs - ms); return; }
    var f = S.phase==='live' ? Math.min(1.2, ms / S.liveMs * (g.res.ot ? 1.1 : 1)) : 9, s = MKR.sbScoreAt(g.res, f), t = s.h + '–' + s.a;
    if(sc && sc.textContent !== t){ var fresh = MK.scWas && MK.scWas[i] === t; (MK.scWas = MK.scWas || {})[i] = t; sc.textContent = t; if(g.kind!=='hoops' && !fresh){ sc.classList.remove('pop'); void sc.offsetWidth; sc.classList.add('pop'); } }
    if(ck) ck.textContent = f >= 9 ? 'FINAL'+(g.res.ot?' (OT)':'') : f >= 1 ? 'OVERTIME' : mkClock(g.kind, f); });
}
function mkSbBet(){
  var a = mkAmt(MK.stake), P = MK.pick; if(!P || a < 10) return; NG.busy = true; NG.err = ''; ngR();
  cCall('sb.bet', {g:P.g, pick:P.p, amt:a}).then(function(r){ NG.busy = false; MK.mine = r.mine; MK.pick = null; ngSetBank(r.bank); sound('chips'); ngR(); }).catch(ngFail);
}

// ---- at the real counter (src/sports6.js): chips go on a square; League bets go in at once, a real game's bets wait for PLACE BET
var SP3 = window.SP3 = { q: [], sending: false, pend: {}, won: 0 };
function sp3Open(){
  var C = window.FELT_CASINO; NG3.d3 = null; NG3.resolving = false; if(!C || !C.cpFocus || !C.cpChips || !C.chips || !C.sp6Bet || !C.cpFocus('sports', true)) return false;
  if(window.FELT_DEMO) MK.sbt = 'quick'; SP3.pend = {};
  if(!C.cpChips('sports', {onBet: sp3Bet, onAct: sp3Place, sound: sound})){ C.cpFocus('sports', false); return false; }
  NG3.d3 = 'sports'; return true;
}
function sp3Bet(key, v){
  var a = String(key).split(':'), B = window.FELT_CASINO.sp6Bet(+a[0], a[1]), S = MK.sb; if(!B) return false;
  if(MK.sbt !== 'quick'){ var P = SP3.pend, had = P[key] ? P[key].amt : 0, tot = v; for(var k in P) tot += P[k].amt; if(v > 0 && tot > ngBank()){ toast('Not enough chips for that.'); return false; }
    if(had + v > 0) P[key] = {ev:B.ev, pick:B.pick, odds:B.odds, line:B.line, amt:had + v}; else delete P[key]; setTimeout(ngR, 0); return true; }
  if(v < 0){ toast('Bets stay down once they are placed.'); return false; }
  if(S.phase !== 'bet' || S.betMs - mkSbMs() < 900){ toast('Betting is closed. The next games open soon.'); return false; }
  if(v > ngBank()){ toast('Not enough chips for that.'); return false; }
  ngSetBank(ngBank() - v); var l = SP3.q[SP3.q.length-1]; if(l && l.key===key && SP3.q.length > (SP3.sending ? 1 : 0)) l.amt += v; else SP3.q.push({key:key, g:B.g, pick:B.pick, amt:v, id:S.id}); sp3Send(); setTimeout(ngR, 0); return true;
}
function sp3Send(){
  var b = SP3.q[0]; if(SP3.sending || !b) return; SP3.sending = true;
  cCall('sb.bet', {g:b.g, pick:b.pick, amt:b.amt}).then(function(r){ SP3.sending = false; SP3.q.shift(); if(MK.sb && MK.sb.id===r.id) MK.mine = r.mine; var p = 0; SP3.q.forEach(function(x){ p += x.amt; }); ngSetBank(r.bank - p); ngR(); sp3Send(); })
    .catch(function(e){ SP3.sending = false; SP3.q.shift(); ngSetBank(ngBank() + b.amt); toast((e && e.message) || 'That bet did not go in.'); ngR(); sp3Send(); });
}
function sp3Place(){   // the real game's chips: one bet for each square, then the counter clears
  var ks = Object.keys(SP3.pend); if(!ks.length || SP3.sending) return; SP3.sending = true; ngR();
  (function go(){ var k = ks.shift(); if(!k){ SP3.sending = false; sound('chips'); toast('Bets are in. You get paid when the game ends.'); ngR(); return; } var b = SP3.pend[k];
    cCall('sbr.bet', {ev:b.ev, pick:b.pick, amt:b.amt, odds:b.odds, line:b.line}).then(function(r){ delete SP3.pend[k]; if(MK.sbr) MK.sbr.mine = r.mine; ngSetBank(r.bank); go(); }).catch(function(e){ SP3.sending = false; SP3.pend = {}; toast((e && e.message) || 'That bet did not go in.'); cCall('sbr.watch', {on:true}).then(mkRealBoard).catch(function(){}); ngR(); }); })();
}
function sp3Sync(){
  var C = window.FELT_CASINO, S = MK.sb; if(NG3.d3!=='sports' || !S || C.chips.busy) return; var on = {}, tot = 0, k;
  if(MK.sbt !== 'quick'){ var ev = C.sp6Ev(); for(k in SP3.pend){ if(!ev || SP3.pend[k].ev !== ev.id){ delete SP3.pend[k]; continue; } on[k] = SP3.pend[k].amt; tot += on[k]; } }
  else if(S.phase==='bet'){ (MK.mine || S.mine || []).forEach(function(x){ var q = x.g+':'+x.pick; on[q] = (on[q]||0) + x.amt; }); SP3.q.forEach(function(x){ if(x.id===S.id) on[x.key] = (on[x.key]||0) + x.amt; }); }
  C.chips.bets(on); C.chips.stacks(ngBank() - tot); if(C.chips.acts) C.chips.acts(tot && !SP3.sending ? [{key:'sp:place', label:'PLACE BET', sub:fmt(tot), gold:true}] : []);
  if(S.phase==='bet' && SP3.won){ var w = SP3.won; SP3.won = 0; C.chips.pay(w); }   // last round's winnings, poured out on the counter
}

/* ---------------- Sportsbook: real games ---------------- */
var MKR_PICK = { home: 1, away: 1, draw: 1, sh: 1, sa: 1, over: 1, under: 1 };
function mkSbHTML(){
  if(window.FELT_DEMO) MK.sbt = 'quick';   // the demo has no live scores to show
  var R = MK.sbr, real = MK.sbt !== 'quick';
  var h = '<div class="mksbt">'+(window.FELT_DEMO ? '' : '<button class="'+(real?'on':'')+'" data-mk="sbt" data-v="real">Real games</button>')+'<button class="'+(!real?'on':'')+'" data-mk="sbt" data-v="quick">FELT League</button>'+(NG_NAMES.race?'<button data-mk="sbt" data-v="race">Horse races</button>':'')+'</div>';
  if(real && NG3.d3==='sports') return '<div id="mkSb" class="d3">'+h+'<p class="fine" style="text-align:center;color:#e9bd55">Tap a game’s odds to put that game on the counter, then drop your chips.</p>'+mkRealHTML()+'</div>';
  return h + (real ? mkRealHTML() : mkSbQuickHTML());
}
function mkTime(t){ var d = new Date(t), now = new Date(), tm = d.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'}); if(d.toDateString()===now.toDateString()) return 'Today '+tm; var tmr = new Date(now.getTime()+864e5); if(d.toDateString()===tmr.toDateString()) return 'Tomorrow '+tm; return d.toLocaleDateString([], {weekday:'short', month:'short', day:'numeric'})+' '+tm; }
function mkSg(v){ return (v>0?'+':'')+v; }
function mkRealPickName(e, p){ var o = e.odds || {}; return p==='home'?e.home.name:p==='away'?e.away.name:p==='draw'?'Draw':p==='sh'?e.home.short+' '+mkSg(o.spread):p==='sa'?e.away.short+' '+mkSg(-o.spread):(p==='over'?'Over ':'Under ')+o.total; }
function mkRealHTML(){
  var R = MK.sbr; if(!R) return '<div class="mkload">Loading today’s games…</div>';
  if(!R.on) return '<div class="mkload">Real games are switched off right now. Try the FELT League tab.</div>';
  if(!R.events.length) return '<div class="mkload">'+(R.ok ? 'No games on the schedule right now. Check back soon, or play the FELT League tab.' : 'Can’t reach the game feed right now. Try again in a minute, or play the FELT League tab.')+'</div>';
  var have = {}; R.events.forEach(function(e){ have[e.lg] = 1; });
  var lg = MK.lg && have[MK.lg] ? MK.lg : 'all';
  var h = '<div class="mksecs mklg"><button class="'+(lg==='all'?'on':'')+'" data-mk="lg" data-v="all">All</button>'+R.leagues.filter(function(l){ return have[l.id]; }).map(function(l){ return '<button class="'+(lg===l.id?'on':'')+'" data-mk="lg" data-v="'+l.id+'">'+l.icon+' '+esc(l.name)+'</button>'; }).join('')+'</div>';
  var L = {}; R.leagues.forEach(function(l){ L[l.id] = l; });
  h += '<div class="mkreal">';
  R.events.filter(function(e){ return lg==='all' || e.lg===lg; }).slice(0, 40).forEach(function(e){
    var o = e.odds || {}, live = e.state==='in', fin = e.state==='post', sc = live || fin;
    var stat = e.cancel ? '<em class="dn">'+esc(e.detail||'Postponed')+'</em>' : live ? '<em class="live">● '+esc(e.detail||'LIVE')+'</em>' : fin ? '<em>'+esc(e.detail||'Final')+'</em>' : '<em>'+mkTime(e.t)+'</em>';
    var btn = function(p, lab){ if(!(o[p] > 1)) return '<span class="mkodd off"><small>'+lab+'</small><b>–</b></span>'; var on = MK.rp && MK.rp.ev===e.id && MK.rp.p===p;
      return e.open ? '<button class="mkodd'+(on?' on':'')+'" data-mk="rpick" data-g="'+e.id+'" data-v="'+p+'"><small>'+lab+'</small><b>'+o[p].toFixed(2)+'</b></button>' : '<span class="mkodd off"><small>'+lab+'</small><b>'+o[p].toFixed(2)+'</b></span>'; };
    var team = function(t, side){ return '<div class="mkrt"><i style="background:'+t.col+';box-shadow:inset 0 0 0 2px '+t.alt+'55"></i><b>'+esc(t.name)+'</b><small>'+esc(t.rec||'')+'</small>'+(sc?'<span class="mkrsc">'+(t.sc==null?'':t.sc)+'</span>':'')+'</div>'; };
    h += '<div class="mkrg'+(live?' islive':'')+'"><div class="mkg1"><span>'+L[e.lg].icon+' '+esc(L[e.lg].name)+'</span>'+stat+'</div>';
    h += '<div class="mkrgb"><div class="mkrteams">'+team(e.away,'away')+team(e.home,'home')+'</div>';
    if(e.odds) h += '<div class="mkrodds"><div><small>WIN</small>'+btn('away', esc(e.away.abbr||'Away'))+(L[e.lg].draw?btn('draw','Draw'):'')+btn('home', esc(e.home.abbr||'Home'))+'</div>'+
      (o.spread!=null?'<div><small>SPREAD</small>'+btn('sa', esc(e.away.abbr)+' '+mkSg(-o.spread))+btn('sh', esc(e.home.abbr)+' '+mkSg(o.spread))+'</div>':'')+
      (o.total!=null?'<div><small>TOTAL</small>'+btn('over','O '+o.total)+btn('under','U '+o.total)+'</div>':'')+'</div>';
    else h += '<div class="mkrodds mknol">Odds not posted yet</div>';
    h += '</div>';
    if(MK.rp && MK.rp.ev===e.id && e.open && !(NG3.d3==='sports' && cpSlim())){ var od = o[MK.rp.p], a = mkAmt(MK.stake);
      h += '<div class="mkslip"><div><small>YOUR PICK</small><b>'+esc(mkRealPickName(e, MK.rp.p))+'</b> <em>@ '+od.toFixed(2)+'</em></div><div class="ngstake"><label>Bet</label><input id="mkStake" inputmode="numeric" value="'+esc(MK.stake)+'"><button data-mk="sq" data-v="100">100</button><button data-mk="sq" data-v="1000">1K</button><button data-mk="sq" data-v="10000">10K</button></div>'+
        '<div class="cbtns"><button class="btn gold" data-mk="rbet" id="mkBetBtn"'+(NG.busy||a<10||a>ngBank()?' disabled':'')+'>Bet '+fmt(a)+' · pays '+fmt(Math.floor(a*od))+'</button></div></div>'; }
    h += '</div>'; });
  h += '</div>';
  var mine = R.mine || [];
  if(mine.length) h += '<div class="mkmine"><small>YOUR OPEN BETS</small>'+mine.map(function(x){ return '<div>'+esc(x.title)+' <span>· '+esc(x.match)+' · '+fmt(x.amt)+' @ '+x.odds.toFixed(2)+' · pays '+fmt(Math.floor(x.amt*x.odds))+'</span></div>'; }).join('')+'</div>';
  var done = R.done || [];
  if(done.length) h += '<div class="mkmine"><small>SETTLED</small>'+done.slice(0, 5).map(function(x){ return '<div>'+esc(x.title)+' <span>· '+esc(x.score)+' · </span>'+(x.res==='win'?'<b class="up">won '+fmt(x.pay)+'</b>':x.res==='push'?'<b>push, '+fmt(x.pay)+' back</b>':'<b class="dn">lost '+fmt(x.amt)+'</b>')+'</div>'; }).join('')+'</div>';
  h += '<p class="fine">Real teams and real schedules, play chips only. Odds follow the real sportsbook lines with a 6% house edge. Betting on a game closes a minute before it starts, and bets pay when the game goes final (usually a few minutes after). Spread and total bets that land exactly on the line, and postponed games, give your chips back. Open bets count on the leaderboard.</p>';
  return h;
}
function mkRealBoard(r){ if(!r || !r.events) return; MK.sbr = r; if(CP.modal==='ng' && NG.game==='sports' && MK.sbt!=='quick') ngR(); }
function mkRealBet(){
  var P = MK.rp, a = mkAmt(MK.stake), R = MK.sbr; if(!P || a < 10 || !R) return; var e = R.events.filter(function(x){ return x.id===P.ev; })[0]; if(!e) return;
  var line = P.p==='sh'||P.p==='sa' ? e.odds.spread : P.p==='over'||P.p==='under' ? e.odds.total : null;
  NG.busy = true; NG.err = ''; ngR();
  cCall('sbr.bet', {ev:P.ev, pick:P.p, amt:a, odds:e.odds[P.p], line:line}).then(function(r){ NG.busy = false; if(r.board){ MK.sbr = r.board; NG.err = r.error; ngR(); return; } R.mine = r.mine; MK.rp = null; ngSetBank(r.bank); sound('chips'); if(typeof toast==='function') toast('Bet placed: '+r.slip.title); ngR(); }).catch(ngFail);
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
  else if(k==='sel'){ MK.sel = v; MK.px = ''; ngR(); mkLoadChart(); }
  else if(k==='sec'){ MK.sec = v; ngR(); }
  else if(k==='tf'){ MK.tf = v; ngR(); mkLoadChart(); }
  else if(k==='ot'){ MK.ot = v; ngR(); }
  else if(k==='order') mkOrder(); else if(k==='cancel') mkCancel(v);
  else if(k==='n'){ if(v==='max'){ var S = MK.st, mx = Math.floor(ngBank() / (S.P[MK.sel] * (1 + MKR.EX.FEE))); while(mx > 0 && MKR.buyCost(S.P[MK.sel], mx) > ngBank()) mx--; MK.n = String(Math.max(1, mx)); } else MK.n = v; ngR(); }
  else if(k==='buy') mkTrade('buy'); else if(k==='sell') mkTrade('sell');
  else if(k==='pick'){ MK.pick = { g: +t.getAttribute('data-g'), p: v }; sound('chip'); ngR(); }
  else if(k==='sq'){ MK.stake = v; ngR(); }
  else if(k==='bet') mkSbBet();
  else if(k==='sbt'){ if(v==='race'){ CP.modal = null; __felt.pick({ kind: 'ng', game: 'race' }); return; } MK.sbt = v; ngR(); }
  else if(k==='lg'){ MK.lg = v; ngR(); }
  else if(k==='rpick'){ MK.rp = { ev: t.getAttribute('data-g'), p: v }; MK.rev = MK.rp.ev; sound('chip'); ngR(); }
  else if(k==='rbet') mkRealBet();
});
document.addEventListener('input', function(e){
  var t = e.target; if(!t || CP.modal!=='ng') return;
  if(t.id==='mkAmt'){ MK.amt = t.value; var a = mkAmt(t.value), d = document.querySelector('[data-mk="dep"]'), w = document.querySelector('[data-mk="wd"]');
    if(d){ d.disabled = NG.busy || !a || a > ngBank(); d.textContent = 'Deposit'+(a?' '+fmt(a):''); } if(w){ w.disabled = NG.busy || !a || !MK.bank || a > MK.bank.bal; w.textContent = 'Withdraw'+(a?' '+fmt(a):''); } }
  if(t.id==='mkN'){ MK.n = t.value; mkStPatch(); }
  if(t.id==='mkPx'){ MK.px = t.value; var ob = document.getElementById('mkOrd'), nn = Math.max(0, Math.floor(+MK.n||0)), pp = +t.value || 0; if(ob){ ob.disabled = NG.busy || !nn || !pp; ob.textContent = 'Place '+MK_OT[MK.ot||'mkt'].toLowerCase()+(nn&&pp?' · '+fmt(nn)+' @ '+pp:''); } }
  if(t.id==='mkStake' && MK.sbt!=='quick' && MK.rp && MK.sbr){ MK.stake = t.value; var rb = document.getElementById('mkBetBtn'), re = MK.sbr.events.filter(function(x){ return x.id===MK.rp.ev; })[0], ra = mkAmt(t.value); if(rb && re){ var ro = re.odds[MK.rp.p]; rb.disabled = NG.busy || ra < 10 || ra > ngBank(); rb.textContent = 'Bet '+fmt(ra)+' · pays '+fmt(Math.floor(ra*ro)); } }
  else if(t.id==='mkStake'){ MK.stake = t.value; var b = document.getElementById('mkBetBtn'), S = MK.sb, P = MK.pick; if(b && S && P){ var o = S.games[P.g].odds[P.p], a2 = mkAmt(t.value); b.disabled = NG.busy || a2 < 10 || a2 > ngBank(); b.textContent = 'Bet '+fmt(a2)+' · pays '+fmt(Math.floor(a2*o)); } }
});
(function mkHook(){ var tries = 0; (function hook(){ var N = window.FELT_NET; if(!N || !N.on){ if(++tries < 200) setTimeout(hook, 250); return; }
  N.on('st.tick', mkTick);
  N.on('st.news', function(n){ if(MK.st){ MK.st.news = [n].concat(MK.st.news || []).slice(0, 6); } });
  N.on('st.filled', function(r){ if(MK.st){ MK.st.me = r.me; MK.st.orders = r.orders; } if(r.bank != null) ngSetBank(r.bank); (r.msgs || []).forEach(function(m){ if(typeof toast==='function') toast('FELT Exchange: '+m); }); sound('win'); if(CP.modal==='ng' && NG.game==='stocks') ngR(); });
  N.on('sb.state', mkSbState);
  N.on('sbr.board', function(b){ if(MK.sbr){ b.mine = MK.sbr.mine; b.done = MK.sbr.done; } mkRealBoard(b); });
  N.on('sbr.paid', function(r){ if(r.bank != null) ngSetBank(r.bank); var net = r.back - r.stake; if(MK.sbr){ var ids = {}; r.list.forEach(function(x){ ids[x.id] = 1; }); MK.sbr.mine = (MK.sbr.mine||[]).filter(function(x){ return !ids[x.id]; }); MK.sbr.done = r.list.concat(MK.sbr.done||[]).slice(0, 10); }
    if(net > 0) ngCelebrate(net, 'Sportsbook', '+'+fmt(net)); if(typeof toast==='function') r.list.forEach(function(x){ toast('Sportsbook: '+x.title+' '+(x.res==='win'?'won '+fmt(x.pay)+'!':x.res==='push'?'push, chips back':'lost')+' ('+x.score+')'); });
    if(CP.modal==='ng' && NG.game==='sports') ngR(); ngRefresh(); });
  N.on('sb.paid', function(r){ MK.paid = r; MK.mine = r.list; if(r.back) SP3.won = r.back; if(r.bank != null) ngSetBank(r.bank); var net = r.back - r.stake;
    if(r.back) ngCelebrate(net, 'Sportsbook', (net>=0?'+':'')+fmt(net)); else sound('lose');
    if(CP.modal==='ng' && NG.game==='sports') ngR(); else if(typeof toast==='function') toast(r.back ? 'Sportsbook: you won '+fmt(r.back)+'!' : 'Sportsbook: no luck this round'); ngRefresh(); });
  N.on('bank.paid', function(r){ mkPaidToast(r.paid, r.days); });
})(); })();
