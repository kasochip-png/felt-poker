/* ================= FELT ENGINE (pure, no DOM) ================= */
var FE = (function(){
"use strict";

var SUITS = ['s','h','d','c'];
var SUIT_SYMBOL = {s:'♠', h:'♥', d:'♦', c:'♣'};
var RANK_LABEL = {14:'A',13:'K',12:'Q',11:'J',10:'10',9:'9',8:'8',7:'7',6:'6',5:'5',4:'4',3:'3',2:'2'};
var RANK_WORD = {14:'Ace',13:'King',12:'Queen',11:'Jack',10:'Ten',9:'Nine',8:'Eight',7:'Seven',6:'Six',5:'Five',4:'Four',3:'Three',2:'Two'};
var RANK_PL = {14:'Aces',13:'Kings',12:'Queens',11:'Jacks',10:'Tens',9:'Nines',8:'Eights',7:'Sevens',6:'Sixes',5:'Fives',4:'Fours',3:'Threes',2:'Twos'};
var CATS = ['High Card','Pair','Two Pair','Three of a Kind','Straight','Flush','Full House','Four of a Kind','Straight Flush','Royal Flush'];
var POKER_SEATS = 8, BJ_SEATS = 5, RAISE_CAP = 4;
var BOT_NAMES = ['Ace','Belle','Chip','Deuce','Echo','Flo','Grit','Hex','Ivy','Jett','Kit','Lux'];
var BOT_STYLES = [
  {key:'rock',   label:'Tight',      loose:-0.06, aggr:0.35, bluff:0.03},
  {key:'shark',  label:'Sharp',      loose: 0.00, aggr:0.65, bluff:0.08},
  {key:'maniac', label:'Wild',       loose: 0.08, aggr:0.85, bluff:0.18},
  {key:'station',label:'Sticky',     loose: 0.10, aggr:0.20, bluff:0.02}
];

var SKILLS = [
  {key:'beginner', label:'Beginner', short:'Beginner'},
  {key:'regular',  label:'Regular',  short:'Regular'},
  {key:'expert',   label:'Expert',   short:'Expert'}
];
/* table default: settings.botLevel = beginner|regular|expert|mixed (legacy easy/normal/hard accepted) */
function normLevel(v){ return v==='easy'?'beginner':v==='hard'?'expert':v==='normal'?'regular':(v||'regular'); }
function pickSkill(st){
  var lv = normLevel(st.settings && st.settings.botLevel);
  if(lv==='mixed') return ['beginner','regular','expert'][randInt(3)];
  return SKILLS.some(function(k){ return k.key===lv; }) ? lv : 'regular';
}
function skillOf(st, s){
  if(s && s.skill) return s.skill;
  var lv = normLevel(st.settings && st.settings.botLevel);
  return lv==='pros' ? 'expert' : lv==='mixed' ? 'regular' : (SKILLS.some(function(k){ return k.key===lv; }) ? lv : 'regular');
}
function clamp(n,a,b){ return Math.max(a, Math.min(b, n)); }
function fmt(n){ n = Math.round(n||0); return n.toLocaleString('en-US'); }
function cardStr(c){ return RANK_LABEL[c.r]+SUIT_SYMBOL[c.s]; }
function buildDeck(n){
  var d=[]; n = n||1;
  for(var k=0;k<n;k++) for(var si=0;si<4;si++) for(var r=2;r<=14;r++) d.push({r:r, s:SUITS[si]});
  return d;
}
/* Cryptographically secure, unbiased RNG (Web Crypto). Falls back to Math.random only if crypto is missing. */
var _cr = (typeof globalThis!=='undefined' && globalThis.crypto && globalThis.crypto.getRandomValues) ? globalThis.crypto : null;
var _rb = new Uint32Array(128), _ri = 128;
function _u32(){ if(_ri>=128){ _cr.getRandomValues(_rb); _ri=0; } return _rb[_ri++]; }
function randInt(n){
  n = Math.floor(n); if(!(n > 1)) return 0;   // randInt(0), randInt(1), negatives or NaN: nothing to pick from (audit #2)
  if(!_cr) return Math.floor(Math.random()*n);
  var lim = 4294967296 - (4294967296 % n), x;
  do { x = _u32(); } while(x >= lim);   // rejection sampling: no modulo bias
  return x % n;
}
function rand(){ return _cr ? _u32()/4294967296 : Math.random(); }
function shuffle(a, rnd){
  for(var i=a.length-1;i>0;i--){ var j = rnd ? Math.floor(rnd()*(i+1)) : randInt(i+1); var t=a[i]; a[i]=a[j]; a[j]=t; }
  return a;
}
function logMsg(st, text){
  st.log = st.log || [];
  st.log.push(text);
  if(st.log.length>60) st.log = st.log.slice(-60);
}
function seatName(st, i){
  var s = st.seats[i]; if(!s) return 'Seat '+(i+1);
  return s.bot ? (s.botName||'Bot') : ('\u2063'+s.id+'\u2063');
}
function markAction(st, i, text, now){
  var s = st.seats[i]; if(!s) return;
  s.lastAction = {text:text, at:now||Date.now(), n:(st.actionSeq=(st.actionSeq||0)+1)};
}

/* ================= HAND EVALUATION ================= */
/* score = cat*15^5 + k1*15^4 + ... ; higher is better. cat 0..8 */
var P15 = [759375, 50625, 3375, 225, 15, 1];
function enc(cat, ks){
  var v = cat*P15[0];
  for(var i=0;i<5;i++) v += (ks[i]||0)*P15[i+1];
  return v;
}
function straightHigh(mask){
  // mask bit r set for rank r (2..14). Ace also counts as 1.
  if(mask & (1<<14)) mask |= 2; // ace low
  for(var h=14; h>=5; h--){
    var need = (31 << (h-4));
    if((mask & need) === need) return h;
  }
  return 0;
}
function topBits(mask, n){
  var out=[];
  for(var r=14; r>=2 && out.length<n; r--) if(mask & (1<<r)) out.push(r);
  return out;
}
function eval7(cards){
  var cnt = [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
  var sm = {s:0,h:0,d:0,c:0}, sc = {s:0,h:0,d:0,c:0};
  var all = 0, i, c;
  for(i=0;i<cards.length;i++){
    c = cards[i]; cnt[c.r]++; sm[c.s] |= (1<<c.r); sc[c.s]++; all |= (1<<c.r);
  }
  var fs = null;
  for(var k in sc){ if(sc[k]>=5){ fs=k; break; } }
  if(fs){
    var sf = straightHigh(sm[fs]);
    if(sf) return enc(8,[sf]);
  }
  var quads=[], trips=[], pairs=[], singles=[];
  for(var r=14;r>=2;r--){
    if(cnt[r]===4) quads.push(r);
    else if(cnt[r]===3) trips.push(r);
    else if(cnt[r]===2) pairs.push(r);
    else if(cnt[r]===1) singles.push(r);
  }
  if(quads.length){
    var q = quads[0];
    var kick = topBits(all & ~(1<<q), 1);
    return enc(7,[q, kick[0]||0]);
  }
  if(trips.length && (trips.length>1 || pairs.length)){
    var t = trips[0];
    var p = Math.max(trips.length>1?trips[1]:0, pairs.length?pairs[0]:0);
    return enc(6,[t,p]);
  }
  if(fs) return enc(5, topBits(sm[fs],5));
  var st = straightHigh(all);
  if(st) return enc(4,[st]);
  if(trips.length){
    var t2 = trips[0];
    return enc(3,[t2].concat(topBits(all & ~(1<<t2),2)));
  }
  if(pairs.length>=2){
    var a=pairs[0], b=pairs[1];
    return enc(2,[a,b].concat(topBits(all & ~(1<<a) & ~(1<<b),1)));
  }
  if(pairs.length===1){
    var pp = pairs[0];
    return enc(1,[pp].concat(topBits(all & ~(1<<pp),3)));
  }
  return enc(0, topBits(all,5));
}
function decode(score){
  var cat = Math.floor(score/P15[0]), rest = score - cat*P15[0], ks=[];
  for(var i=1;i<6;i++){ ks.push(Math.floor(rest/P15[i])); rest -= ks[i-1]*P15[i]; }
  return {cat:cat, ks:ks};
}
function handCategory(score){ var d=decode(score); return (d.cat===8 && d.ks[0]===14) ? 9 : d.cat; }
function handName(score){
  var d = decode(score), k = d.ks;
  switch(d.cat){
    case 8: return k[0]===14 ? 'Royal Flush' : 'Straight Flush, '+RANK_WORD[k[0]]+'-high';
    case 7: return 'Four of a Kind, '+RANK_PL[k[0]];
    case 6: return 'Full House, '+RANK_PL[k[0]]+' full of '+RANK_PL[k[1]];
    case 5: return 'Flush, '+RANK_WORD[k[0]]+'-high';
    case 4: return 'Straight, '+RANK_WORD[k[0]]+'-high';
    case 3: return 'Three of a Kind, '+RANK_PL[k[0]];
    case 2: return 'Two Pair, '+RANK_PL[k[0]]+' and '+RANK_PL[k[1]];
    case 1: return 'Pair of '+RANK_PL[k[0]];
    default: return RANK_WORD[k[0]]+'-high';
  }
}
/* idea #59: one plain line on why the winning hand beat the best losing hand */
var CAT_NAME = ['High card','Pair','Two Pair','Three of a Kind','Straight','Flush','Full House','Four of a Kind','Straight Flush'];
function whyWins(w, l){
  if(!(w>l)) return '';
  var a = decode(w), b = decode(l), A = a.ks, B = b.ks, i = 0;
  if(a.cat!==b.cat) return (handCategory(w)===9?'Royal Flush':CAT_NAME[a.cat])+' beats '+(handCategory(l)===9?'Royal Flush':CAT_NAME[b.cat]);
  while(i<5 && A[i]===B[i]) i++;
  if(i>=5) return '';
  var c = a.cat, wd = RANK_WORD[A[i]], ld = RANK_WORD[B[i]], wp = RANK_PL[A[i]], lp = RANK_PL[B[i]];
  if(c===8 || c===4 || c===5) return wd+'-high '+CAT_NAME[c]+' beats '+ld+'-high '+CAT_NAME[c];
  if(c===6) return i===0 ? wp+' full beats '+lp+' full' : 'Both '+RANK_PL[A[0]]+' full: '+wp+' beat '+lp;
  if(i===0 && c>0) return CAT_NAME[c]+': '+wp+' beat '+lp;
  if(c===2 && i===1) return 'Both have '+RANK_PL[A[0]]+' up: second pair '+wp+' beat '+lp;
  if(c===0) return i===0 ? wd+'-high beats '+ld+'-high' : 'Same high cards until '+wd+' beats '+ld;
  return 'Same '+CAT_NAME[c].toLowerCase()+': '+wd+' kicker beats '+ld;
}
/* Omaha: four cards of your own, and a hand is always exactly two of them with exactly three from the board */
var OM2 = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
function omahaBest(hole, board, five){
  var best = -1, pick = null, n = board.length, q = [null,null,null,null,null];
  for(var k=0;k<6;k++){ q[0]=hole[OM2[k][0]]; q[1]=hole[OM2[k][1]];
    for(var a=0;a<n-2;a++) for(var b=a+1;b<n-1;b++) for(var c=b+1;c<n;c++){ q[2]=board[a]; q[3]=board[b]; q[4]=board[c]; var v = eval7(q); if(v>best){ best=v; if(five) pick=q.slice(); } } }
  return five ? pick : best;
}
function handVal(hole, board){ return hole.length>2 && board.length>=3 ? omahaBest(hole, board) : eval7(hole.length>2 ? bestPair(hole) : hole.concat(board)); }
function handFive(hole, board){ return hole.length>2 && board.length>=3 ? omahaBest(hole, board, true) : best5(hole.concat(board)); }
function bestPair(hole){ var b = null, v = -1; OM2.forEach(function(k){ var p=[hole[k[0]],hole[k[1]]], e=eval7(p); if(e>v){ v=e; b=p; } }); return b; }
/* the five cards that make the best hand (for highlighting) */
function best5(cards){
  var target = eval7(cards), n=cards.length;
  if(n<=5) return cards.slice();
  for(var a=0;a<n;a++) for(var b=a+1;b<n;b++) for(var c=b+1;c<n;c++) for(var d=c+1;d<n;d++) for(var e=d+1;e<n;e++){
    var five=[cards[a],cards[b],cards[c],cards[d],cards[e]];
    if(eval7(five)===target) return five;
  }
  return cards.slice(0,5);
}
function sameCard(a,b){ return a && b && a.r===b.r && a.s===b.s; }

/* ================= EQUITY ================= */
function remainingDeck(known){
  var d = buildDeck(1);
  return d.filter(function(c){ return !known.some(function(k){ return sameCard(k,c); }); });
}
/* my win share vs nOpp random hands, Monte Carlo */
function equityVsRandom(hole, board, nOpp, iters){
  if(!hole || hole.length<2 || nOpp<1) return null;
  iters = iters || 600; var H = hole.length; if(H>2) iters = Math.max(60, Math.round(iters/5));
  var deck = remainingDeck(hole.concat(board));
  var need = 5 - board.length, total = 0;
  for(var it=0; it<iters; it++){
    // partial Fisher-Yates
    var take = need + nOpp*H;
    for(var i=0;i<take;i++){ var j=i+Math.floor(Math.random()*(deck.length-i)); var t=deck[i]; deck[i]=deck[j]; deck[j]=t; }
    var full = board.concat(deck.slice(0,need));
    var mine = handVal(hole, full);
    var best = mine, tie = 1, beaten=false;
    for(var o=0;o<nOpp;o++){
      var os = handVal(deck.slice(need+o*H, need+o*H+H), full);
      if(os>best){ beaten=true; break; }
      if(os===mine) tie++;
    }
    if(!beaten) total += 1/tie;
  }
  return total/iters;
}
/* my equity when each opponent's cards are drawn from their estimated range (top `w` share of hands, Chen-ranked).
   Uses only public info: my cards, the board, and each opponent's observed tendencies. */
function equityVsRanges(hole, board, widths, iters){
  if(!hole || hole.length<2 || !widths.length) return null;
  if(hole.length>2) return equityOmaha(hole, board, widths, iters);
  iters = iters || 600;
  var deck = remainingDeck(hole.concat(board)), need = 5-board.length, total = 0, n = deck.length;
  for(var it=0; it<iters; it++){
    for(var i=0;i<need;i++){ var j=i+Math.floor(Math.random()*(n-i)); var t=deck[i]; deck[i]=deck[j]; deck[j]=t; }
    var full = board.concat(deck.slice(0,need)), used = need, opp = [];
    for(var o=0;o<widths.length;o++){
      var w = widths[o], pick = null;
      for(var tries=0; tries<40; tries++){
        var a = used+Math.floor(Math.random()*(n-used)), b = used+Math.floor(Math.random()*(n-used));
        if(a===b) continue;
        var h = [deck[a], deck[b]];
        if(tries===39 || prePct(h) <= w){ pick=[a,b]; break; }
      }
      if(!pick) { pick=[used, used+1]; }
      // move picked cards into the used zone
      var x = deck[pick[0]], y = deck[pick[1]];
      deck[pick[0]] = deck[used]; deck[used] = x; if(pick[1]===used) pick[1]=pick[0]; 
      deck[pick[1]] = deck[used+1]; deck[used+1] = y;
      opp.push([deck[used], deck[used+1]]); used += 2;
    }
    var mine = eval7(hole.concat(full)), tie = 1, beaten = false;
    for(var q=0;q<opp.length;q++){ var os = eval7(opp[q].concat(full)); if(os>mine){ beaten=true; break; } if(os===mine) tie++; }
    if(!beaten) total += 1/tie;
  }
  return total/iters;
}
function equityOmaha(hole, board, widths, iters){
  iters = Math.max(60, Math.round((iters||600)/6)); var deck = remainingDeck(hole.concat(board)), need = 5-board.length, n = deck.length, total = 0;
  function pull(u){ var j=u+Math.floor(Math.random()*(n-u)), t=deck[u]; deck[u]=deck[j]; deck[j]=t; }
  for(var it=0; it<iters; it++){
    for(var i=0;i<need;i++) pull(i);
    var full = board.concat(deck.slice(0,need)), used = need, mine = handVal(hole, full), tie = 1, lost = false;
    for(var o=0;o<widths.length && !lost;o++){ var h; for(var tr=0;tr<12;tr++){ for(var c=0;c<4;c++) pull(used+c); h = deck.slice(used, used+4); if(prePct(h) <= widths[o]) break; } used += 4; var v = handVal(h, full); if(v>mine) lost = true; else if(v===mine) tie++; }
    if(!lost) total += 1/tie;
  }
  return total/iters;
}
/* draws: outs that improve to a likely-best hand (flush / straight) */
function drawOuts(hole, board){
  if(hole.length>2) return Math.max.apply(null, OM2.map(function(k){ return drawOuts([hole[k[0]],hole[k[1]]], board); }));
  if(board.length>=5) return 0;
  var all = hole.concat(board), outs = 0;
  var sc = {}; all.forEach(function(c){ sc[c.s]=(sc[c.s]||0)+1; });
  var fd = Object.keys(sc).some(function(k){ return sc[k]===4 && hole.some(function(c){ return c.s===k; }); });
  if(fd) outs += 9;
  var rs = {}; all.forEach(function(c){ rs[c.r]=1; if(c.r===14) rs[1]=1; });
  var best = 0;
  for(var lo=1; lo<=10; lo++){ var have=0, miss=0; for(var r=lo;r<lo+5;r++){ if(rs[r]) have++; else miss++; } if(have===4 && miss===1) best = Math.max(best, (rs[lo]&&rs[lo+4])?4:8); }
  // open-ended counts both ends: a 4-run with both ends open shows up as two windows
  var oe = 0; for(var lo2=1; lo2<=10; lo2++){ var run=true; for(var r2=lo2;r2<lo2+4;r2++) if(!rs[r2]) run=false; if(run && lo2>1 && lo2+4<=14) oe=8; }
  outs += Math.max(best===8?8:best, oe) * (fd?0.75:1);
  return outs;
}

/* idea #57: exact outs to a straight or better on the flop or turn, counting only cards that improve your hand
   (not ones that make the same hand for everyone on the board), with the chance to hit by the river */
function outsHelp(hole, board){
  if(!hole || hole.length!==2 || (board.length!==3 && board.length!==4)) return null;
  var mine = hole.concat(board); if(decode(eval7(mine)).cat >= 4) return null;
  var left = remainingDeck(mine), outs = 0, fl = 0, st = 0;
  left.forEach(function(c){
    var cat = decode(eval7(mine.concat([c]))).cat; if(cat < 4) return;
    var bc = board.length + 1 >= 5 ? decode(eval7(board.concat([c]))).cat : -1; if(bc >= cat) return;
    outs++; if(cat===5 || cat===8) fl++; else st++;
  });
  if(!outs) return null;
  var n = left.length, pct = board.length===3 ? 1 - ((n-outs)*(n-outs-1))/(n*(n-1)) : outs/n;
  return { outs:outs, flush:fl, straight:st, pct:pct, kind: fl && st ? 'a straight or flush' : fl ? 'a flush' : st ? 'a straight' : 'a big hand' };
}

/* exact (or sampled preflop) equity for known hands — used for all-in runouts */
function equityKnown(hands, board){
  var known = board.slice(); hands.forEach(function(h){ known = known.concat(h); });
  var deck = remainingDeck(known), need = 5-board.length;
  var eq = hands.map(function(){ return 0; }), runs = 0;
  function score(full){
    var sc = hands.map(function(h){ return handVal(h, full); });
    var mx = Math.max.apply(null, sc), w = sc.filter(function(v){ return v===mx; }).length;
    sc.forEach(function(v,i){ if(v===mx) eq[i] += 1/w; });
    runs++;
  }
  if(need===0) score(board);
  else if(need===1){ deck.forEach(function(c){ score(board.concat([c])); }); }
  else if(need===2 && hands[0].length===2){ for(var a=0;a<deck.length;a++) for(var b=a+1;b<deck.length;b++) score(board.concat([deck[a],deck[b]])); }
  else {
    for(var it=0; it<(hands[0].length>2 ? 500 : 2500); it++){
      for(var i=0;i<need;i++){ var j=i+Math.floor(Math.random()*(deck.length-i)); var t=deck[i]; deck[i]=deck[j]; deck[j]=t; }
      score(board.concat(deck.slice(0,need)));
    }
  }
  return eq.map(function(v){ return v/runs; });
}

/* ================= SEATS (shared) ================= */
function newSeat(o){
  return {
    id:o.id, name:o.name||null, bot:!!o.bot, botName:o.botName||null, style:o.style||null, skill:o.skill||null, pro:o.pro||null,
    stack:o.stack||0, buyIn:o.stack||0, sittingOut:false, away:false, timeouts:0,
    claimBy:null, claimName:null, leaveAfter:null,
    joinedAt:o.now||Date.now(), stats:{hands:0, won:0, best:0},
    // poker
    inHand:false, folded:false, allIn:false, bet:0, contributed:0, acted:false, raiseLocked:false, cards:null,
    // blackjack
    bjBet:0, lastBet:0, hands:[]
  };
}
function rotateBot(st, now){
  var seated = st.seats.filter(Boolean).map(function(x){ return x.pro; });
  var pool = PROS.filter(function(p){ return p.key!=='arthur' && seated.indexOf(p.key)<0; });
  if(!pool.length) return null;
  var p = pool[randInt(pool.length)];
  var b = makeBot(st, now, null, p.key); b.skill = 'expert'; return b;
}
function makeBot(st, now, skill, pro){
  if(!pro && !skill && normLevel(st.settings && st.settings.botLevel)==='pros'){
    var used0 = st.seats.filter(Boolean).map(function(x){ return x.pro; });
    var pros0 = PROS.filter(function(x){ return x.group!=='character'; });
    var free0 = pros0.filter(function(x){ return used0.indexOf(x.key)<0; });
    pro = (free0.length ? free0 : pros0)[randInt(free0.length || pros0.length)].key;
  }
  if(pro){
    var P0 = PROS.filter(function(x){ return x.key===pro; })[0];
    if(P0){
      var taken = st.seats.some(function(x){ return x && x.bot && x.botName===P0.name; });
      return newSeat({id:'bot_'+rand().toString(36).slice(2,9), bot:true, botName:taken?P0.name+' II':P0.name, style:P0.style, skill:P0.skill||'expert', pro:P0.key, stack:st.settings.startingStack, now:now});
    }
  }
  var used = st.seats.filter(Boolean).map(function(s){ return s.botName; });
  var free = BOT_NAMES.filter(function(n){ return used.indexOf(n)<0; });
  var name = free.length ? free[randInt(free.length)] : ('Bot '+(10+randInt(90)));
  var style = BOT_STYLES[randInt(BOT_STYLES.length)].key;
  return newSeat({id:'bot_'+rand().toString(36).slice(2,9), bot:true, botName:name, style:style, skill:skill||pickSkill(st), stack:st.settings.startingStack, now:now});
}
/* a bot the host built: tight 0-100 (100 = plays only good hands), aggr 0-100, bluff 0-100, banter quiet|chatty|spicy */
function customStyle(c){ var n = function(v){ v = +v; return isFinite(v) ? Math.max(0, Math.min(100, v)) / 100 : 0.5; };
  return { key:'custom', label:'Custom', loose: 0.12 - n(c.tight)*0.22, aggr: 0.1 + n(c.aggr)*0.85, bluff: n(c.bluff)*0.25 }; }
function makeCustomBot(st, now, c){
  c = c || {}; var name = String(c.name||'').replace(/[^\w '’.\-]/g,'').trim().slice(0,18) || 'Custom bot';
  var taken = st.seats.some(function(x){ return x && x.bot && x.botName===name; });
  var skill = {beginner:1, regular:1, expert:1}[c.skill] ? c.skill : 'regular';
  var cst = customStyle(c), style = cst.aggr > 0.7 ? 'maniac' : cst.loose < -0.04 ? 'rock' : cst.loose > 0.06 ? 'station' : 'shark';
  var b = newSeat({id:'bot_'+rand().toString(36).slice(2,9), bot:true, botName: taken ? name+' II' : name, style:style, skill:skill, stack:st.settings.startingStack, now:now});
  b.custom = { tight:+c.tight||50, aggr:+c.aggr||50, bluff:+c.bluff||30, banter: {quiet:1, chatty:1, spicy:1}[c.banter] ? c.banter : 'chatty' };
  return b;
}
function cycleSkill(s){
  var order = ['beginner','regular','expert'], k = order.indexOf(s.skill||'regular');
  s.skill = order[(k+1)%3]; return s.skill;
}
function firstEmpty(st){ for(var i=0;i<st.seats.length;i++) if(!st.seats[i]) return i; return -1; }
// the empty seat farthest (around the table) from everyone already sitting, so players spread out like at a real table
function spreadEmpty(st){
  var n = st.seats.length, best = -1, bd = -1, taken = [];
  for(var i=0;i<n;i++) if(st.seats[i]) taken.push(i);
  if(!taken.length) return firstEmpty(st);
  for(var j=0;j<n;j++){ if(st.seats[j]) continue; var d = n; for(var k=0;k<taken.length;k++){ var a = Math.abs(j-taken[k]); d = Math.min(d, a, n-a); } if(d>bd){ bd = d; best = j; } }
  return best;
}
function findSeatOf(st, id){ for(var i=0;i<st.seats.length;i++) if(st.seats[i] && st.seats[i].id===id && !st.seats[i].bot) return i; return -1; }
function seatBusy(st, i){
  // true if the seat is mid-round and can't be swapped this instant
  var s = st.seats[i]; if(!s) return false;
  if(st.game==='blackjack') return (st.phase==='playing'||st.phase==='dealer'||st.phase==='insure') && s.hands && s.hands.length>0;
  if(st.game==='inbetween') return !!(st.ib && st.ib.seat===i && st.phase==='turn');
  return st.phase==='hand' && s.inHand && !s.folded;
}
function toHuman(s, id, name){
  s.id = id; s.name = null; s.bot = false; s.botName = null; s.style = null; s.skill = null; s.pro = null; s.custom = null; delete s.tell;
  s.away = false; s.timeouts = 0; s.claimBy = null; s.claimName = null; s.sittingOut = false;
  s.stats = {hands:0, won:0, best:0}; s.buyIn = s.stack;
}
function toBot(st, s){
  var b = makeBot(st);
  var prev = '\u2063'+s.id+'\u2063';
  s.bot = true; s.botName = b.botName; s.style = b.style; s.skill = b.skill; s.pro = null; s.custom = null; delete s.tell; s.id = b.id; s.away=false; s.timeouts=0; s.sittingOut=false;
  return prev;
}
/* applied between hands/rounds */
function applySeatChanges(st, now){
  for(var i=0;i<st.seats.length;i++){
    var s = st.seats[i]; if(!s) continue;
    if(s.leaveAfter==='remove'){ sngLeave(st, i); logMsg(st, seatName(st,i)+' left the table.'); st.seats[i]=null; continue; }
    if(st.sng) continue;   // a tournament: nobody sits out, swaps in or buys more
    if(st.settings.comp && !s.bot){
      // competitive: nobody plays your saved chips for you. Away players sit out, and after 15 minutes their chips go home.
      if(s.away){ if(!s.awaySince) s.awaySince = now||0; if(!s.sittingOut){ s.sittingOut = true; s.autoOut = true; }
        if(now && now - s.awaySince > 15*60e3){ logMsg(st, seatName(st,i)+' was away too long; their chips went back to their bank.'); st.seats[i]=null; continue; } }
      else { s.awaySince = null; if(s.autoOut){ s.sittingOut = false; s.autoOut = false; } }
    }
    if(s.leaveAfter==='bot'){ s.leaveAfter=null; var prev=toBot(st, s); logMsg(st, 'Bot '+s.botName+' took over for '+(prev||'a player')+'.'); }
    if(s.claimBy){
      var nm = '\u2063'+s.claimBy+'\u2063', was = s.botName;
      toHuman(s, s.claimBy, nm);
      logMsg(st, nm+' took over '+(was||'a bot')+'’s seat.');
    }
    if(s.bot && st.settings.comp && st.game==='poker'){
      // competitive: the cast rotates. Busted bots leave, and every so often a new character sits in.
      var broke = s.stack < (st.settings.bigBlind||10)*10, due = (st.handNumber||0) > 0 && (st.handNumber % 12 === 0) && i === (Math.floor((st.handNumber||0)/12) % st.seats.length);
      if(broke || due){ var was = s.botName, nb = rotateBot(st, now); if(nb){ st.seats[i] = nb; logMsg(st, was+' leaves. '+nb.botName+' sits down.'); continue; } }
    }
    if(s.bot && st.settings.botRebuy!==false){
      var low = st.game==='blackjack' ? (s.stack < (st.settings.minBet||10)) : st.game==='inbetween' ? (s.stack < (st.settings.ante||10)*3) : (s.stack<=0);
      if(low){ s.stack += st.settings.startingStack; s.buyIn += st.settings.startingStack; logMsg(st, s.botName+' re-buys.'); }
    }
  }
  var humans = st.seats.filter(function(s){ return s && !s.bot; });
  if(!humans.some(function(s){ return s.id===st.hostId; })){
    var co = (st.cohosts||[]).filter(function(id){ return humans.some(function(s){ return s.id===id; }); })[0];   // a co-host takes over first (#196)
    st.hostId = co || (humans.length ? humans[0].id : st.hostId);
  }
  if(st.cohosts) st.cohosts = st.cohosts.filter(function(id){ return id!==st.hostId; });
}

/* ================= ROOMS ================= */
// idea #188: table votes. Any seated player can put a house rule to a vote; more than half of the seated people saying yes applies it.
var POLL_SECS = 60, POLLS = {
  blinds: {q:'Double the blinds?', games:['poker']},
  bomb:   {q:'Turn bomb pots on (every 10th hand)?', games:['poker']},
  bot:    {q:'Add a bot?', games:['poker','blackjack','inbetween']},
  rebuys: {q:'Turn re-buys off (last one standing wins)?', games:['poker','blackjack','inbetween']}
};
function pollVoters(st){ return st.seats.filter(function(z){ return z && !z.bot; }).map(function(z){ return z.id; }); }
function pollOpen(st, now){ return st.poll && !st.poll.done && (now - st.poll.at) < POLL_SECS*1000 ? st.poll : null; }
function pollStart(st, id, kind, now){
  if(st.settings.comp) return {error:'Votes are for casual tables.'};
  var P = POLLS[kind]; if(!P || P.games.indexOf(st.game)<0) return {error:'That vote isn’t available here.'};
  if(pollVoters(st).indexOf(id)<0) return {error:'Take a seat to start a vote.'};
  if(pollOpen(st, now)) return {error:'A vote is already running.'};
  if(kind==='bot' && firstEmpty(st)<0) return {error:'The table is full.'};
  st.poll = {id:(st.poll ? st.poll.id : 0)+1, kind:kind, q:P.q, by:id, at:now, yes:[], no:[], done:false};
  logMsg(st, seatName(st, findSeatOf(st, id))+' starts a vote: '+P.q);
  return pollVote(st, id, true, now);
}
function pollVote(st, id, yes, now){
  var p = pollOpen(st, now); if(!p) return {error:'No vote is running.'};
  var V = pollVoters(st); if(V.indexOf(id)<0) return {error:'Only seated players vote.'};
  p.yes = p.yes.filter(function(x){ return x!==id; }); p.no = p.no.filter(function(x){ return x!==id; });
  (yes ? p.yes : p.no).push(id);
  var need = Math.floor(V.length/2)+1;
  if(p.yes.length >= need){ p.done = true; p.passed = true; pollApply(st, p.kind, now); logMsg(st, 'Vote passed ('+p.yes.length+' of '+V.length+'): '+p.q.replace(/\?$/,'')+'.'); }
  else if(p.no.length > V.length - need){ p.done = true; p.passed = false; logMsg(st, 'Vote failed: '+p.q); }
  return {state:st};
}
function pollApply(st, kind, now){
  var S = st.settings;
  if(kind==='blinds'){ S.smallBlind = Math.min(100000, (S.smallBlind||1)*2); S.bigBlind = Math.min(200000, (S.bigBlind||2)*2); }
  else if(kind==='bomb') S.bombEvery = 10;
  else if(kind==='rebuys'){ S.rebuys = false; S.botRebuy = false; }
  else if(kind==='bot'){ var e = firstEmpty(st); if(e>=0){ var b = makeBot(st, now); if(st.game!=='poker') b.stack = S.startingStack||b.stack; st.seats[e] = b; } }
}
function freshRoom(game, code, host, hostName, settings, now){
  var st = {
    v:2, game:game, code:code, createdAt:now, updatedAt:now, hostId:host, phase:'lobby',
    settings:settings, seats:new Array(game==='blackjack'?BJ_SEATS:game==='inbetween'?IB_SEATS:POKER_SEATS).fill(null),
    handNumber:0, log:['Table created.'], actionSeq:0
  };
  if(game==='poker'){
    st.dealerSeat=-1; st.turnSeat=-1; st.turnId=0; st.bettingRound='preflop'; st.currentBet=0; st.minRaise=settings.bigBlind;
    st.pot=0; st.community=[]; st.deck=[]; st.result=null; st.runout=false;
  } else if(game==='inbetween'){
    st.pot=0; st.deck=[]; st.ib=null; st.turnId=0; st.round=0;
  } else {
    st.shoe=[]; st.cutAt=0; st.rc=0; st.dealer={cards:[], hole:true}; st.turn={seat:-1, hand:0}; st.turnId=0; st.round=0;
  }
  var s = newSeat({id:host, stack:settings.startingStack, now:now});
  st.seats[0] = s;
  return st;
}

/* ================= POKER ================= */
function idxs(st){ var a=[]; for(var i=0;i<st.seats.length;i++) a.push(i); return a; }
function after(st, from, pred){
  var n=st.seats.length, out=[];
  for(var k=1;k<=n;k++){ var i=((from+k)%n+n)%n; if(pred(i)) out.push(i); }
  return out;
}
function canAct(st,i){ var s=st.seats[i]; return !!(s && s.inHand && !s.folded && !s.allIn); }
function live(st,i){ var s=st.seats[i]; return !!(s && s.inHand && !s.folded); }
function liveIdx(st){ return idxs(st).filter(function(i){ return live(st,i); }); }
function actIdx(st){ return idxs(st).filter(function(i){ return canAct(st,i); }); }
function playable(st,i){ var s=st.seats[i]; if(st.sng) return !!(s && !s.out && s.stack>0 && !s.leaveAfter); return !!(s && !s.sittingOut && s.stack>0 && !s.leaveAfter); }

/* Tournament (a sit and go): everyone pays the same, gets the same 1,500 tournament chips, the blinds go up every four hands,
   and the last two standing are paid from the prize pool. st.sng = {fee, n, lvl, out, done}; a seat that is finished has s.out = its place. */
var SNG = {stack:1500, seats:6, every:4, rake:0.05, pay:[0.65, 0.35], levels:[[10,20],[15,30],[25,50],[50,100],[75,150],[100,200],[150,300],[200,400],[300,600],[500,1000],[1000,2000],[2000,4000]]};
// poker rank: tournament places move it, and a rank once reached is never lost. [name, points, chips the first time, colour]
var RANKS = [['Bronze',0,0,'#c98b5a'],['Silver',60,2500,'#cfd6de'],['Gold',160,5000,'#ffd257'],['Platinum',320,10000,'#8fe3dc'],['Diamond',560,25000,'#8fc4ff'],['Master',900,50000,'#c79bff'],['Grandmaster',1400,100000,'#ff7a8a']];
function rankAt(p){ var k=0; RANKS.forEach(function(r,i){ if(p>=r[1]) k=i; }); return k; }
function rankMove(p, place){ p = p||0; return Math.max(RANKS[rankAt(p)][1], p + ([0,40,20,5,-5,-10,-15][place]||0)); }
function sngPool(st){ return Math.floor(st.sng.fee*(st.sng.n||SNG.seats)*(1-SNG.rake)); }
function sngPrize(st, place){ return Math.round(sngPool(st)*(SNG.pay[place-1]||0)); }
function sngAlive(st){ return idxs(st).filter(function(i){ var s=st.seats[i]; return s && !s.out && s.stack>0; }); }
function sngOut(st, i, place){ var s=st.seats[i]; s.out=place; st.sng.out.push({id:s.id, name:s.bot?s.botName:null, place:place, prize:sngPrize(st, place)}); logMsg(st, seatName(st,i)+(place===1?' wins the tournament':' is out in place '+place)+(sngPrize(st,place)?' and gets '+fmt(sngPrize(st,place)):'')+'.'); }
function sngCheck(st){   // after a hand, or when somebody leaves: who is out, and is it over
  if(!st.sng || !st.sng.n || st.sng.done) return;
  var b = idxs(st).filter(function(i){ var s=st.seats[i]; return s && !s.out && s.stack<=0; }).sort(function(x,y){ return (st.seats[x].h0||0)-(st.seats[y].h0||0); }), al = sngAlive(st);
  b.forEach(function(i,k){ sngOut(st, i, al.length + b.length - k); });
  if(al.length===1){ st.sng.done = true; sngOut(st, al[0], 1); } else if(!al.length) st.sng.done = true;
}
function sngLeave(st, i){ var s=st.seats[i]; if(!st.sng || !st.sng.n || st.sng.done || !s || s.out) return; var p = sngAlive(st).length; s.stack = 0; sngOut(st, i, p); var a = sngAlive(st); if(a.length===1){ st.sng.done = true; sngOut(st, a[0], 1); } }
function pokerStart(st, now){
  if(st.phase==='hand') return {error:'A hand is already running.'};
  if(st.sng && st.sng.done) return {error:'This tournament is over.'};
  applySeatChanges(st, now); if(st.sng && st.sng.done) return {state:st};
  if(st.sng){ if(!st.sng.n){ st.sng.n = st.seats.filter(Boolean).length; logMsg(st, 'The tournament starts: '+st.sng.n+' players, prize pool '+fmt(sngPool(st))+'.'); }
    var lv0 = Math.min(SNG.levels.length-1, Math.floor((st.handNumber||0)/SNG.every)); if(lv0!==st.sng.lvl){ st.sng.lvl = lv0; st.settings.smallBlind = SNG.levels[lv0][0]; st.settings.bigBlind = SNG.levels[lv0][1]; if(lv0) logMsg(st, 'Blinds go up to '+fmt(SNG.levels[lv0][0])+'/'+fmt(SNG.levels[lv0][1])+'.'); }
    st.seats.forEach(function(s){ if(s) s.h0 = s.stack; }); }
  var ready = idxs(st).filter(function(i){ return playable(st,i); });
  if(ready.length<2) return {error:'Need at least 2 players with chips. Add a bot!'};
  st.seats.forEach(function(s,i){
    if(!s) return;
    s._seenPre=false; s._vp=false; s._pf=false;
    s.inHand = playable(st,i); s.folded=false; s.allIn=false; s.bet=0; s.contributed=0; s.acted=false; s.raiseLocked=false; s.raisedSt=false; s.cards=null; s.shown=false;
    if(s.inHand) s.stats.hands++;
    s.tbank = Math.min(40, (s.tbank==null ? 35 : s.tbank) + 5);   // time bank: refills 5s a hand, up to 40s
  });
  st.turnExtra = null;
  var order0 = after(st, st.dealerSeat>=0?st.dealerSeat:-1, function(i){ return st.seats[i] && st.seats[i].inHand; });
  st.dealerSeat = order0[0];
  var deck = shuffle(buildDeck(1));
  var inHand = after(st, st.dealerSeat, function(i){ return st.seats[i] && st.seats[i].inHand; });
  // deal one card at a time starting left of the dealer, like a real dealer
  inHand.forEach(function(i){ st.seats[i].cards=[deck.pop()]; });
  for(var nc=omahaOn(st)?3:1; nc>0; nc--) inHand.forEach(function(i){ st.seats[i].cards.push(deck.pop()); });
  st.deck = deck; st.community=[]; st.bettingRound='preflop'; st.pot=0; st.currentBet=0;
  st.minRaise = st.settings.bigBlind; st.raises = 0; st.result=null; st.runout=false; st.runoutEq=null; st.pfAggr=-1; st.cbetOn=false; st.aggrSeat=-1; st.aggrRound=null;
  st.handNumber=(st.handNumber||0)+1; st.phase='hand'; st.collect=null;
  var sb, bb;
  if(inHand.length===2){ sb = st.dealerSeat; bb = inHand[0]===st.dealerSeat ? inHand[1] : inHand[0]; }
  else { sb = inHand[0]; bb = inHand[1]; }
  st.sbSeat=sb; st.bbSeat=bb; st.bomb = false;
  logMsg(st, '— Hand #'+st.handNumber+' — '+seatName(st,st.dealerSeat)+' has the button.');
  var casualRule = !st.settings.comp;
  if(aofOn(st)) casualRule = false;   // all-in or fold always plays with blinds
  if(casualRule && isBomb(st)){
    // idea #5: bomb pot. Everyone puts in BOMB_X big blinds, there is no preflop betting, and action starts on the flop.
    var bx = st.settings.bigBlind*BOMB_X; st.bomb = true;
    inHand.forEach(function(i){ post(st, i, bx, 'Bomb', now); });
    logMsg(st, 'BOMB POT! Everyone puts in '+fmt(bx)+' and the flop comes right away.');
    st.currentBet = bx;
    return {state:progress(st, now)};
  }
  if(casualRule && st.settings.anteOnly){
    // idea #16: ante-only. Everyone antes the small blind as dead money, no blinds, and the player left of the button acts first.
    var an = st.settings.smallBlind||1;
    inHand.forEach(function(i){ var z = st.seats[i], a = Math.min(z.stack, an); z.stack -= a; z.contributed += a; st.pot += a; if(z.stack===0) z.allIn = true; markAction(st, i, 'Ante '+fmt(a), now); });
    logMsg(st, 'Everyone antes '+fmt(an)+'.');
    st.currentBet = 0;
    var firstA = after(st, st.dealerSeat, function(i){ return canAct(st,i); });
    setTurn(st, firstA.length?firstA[0]:-1, now);
    if(actIdx(st).length<=1) return {state:progress(st, now)};
    return {state:st};
  }
  post(st, sb, st.settings.smallBlind, 'SB', now);
  post(st, bb, st.settings.bigBlind, 'BB', now);
  st.currentBet = st.settings.bigBlind;
  var first = after(st, bb, function(i){ return canAct(st,i); });
  setTurn(st, first.length?first[0]:-1, now);
  if(actIdx(st).length===0 || (actIdx(st).length===1 && st.seats[actIdx(st)[0]].bet>=st.currentBet)) return {state:progress(st, now)};
  return {state:st};
}
var BOMB_X = 5;
function isBomb(st){ var n = +st.settings.bombEvery||0; return n>=2 && !st.settings.comp && (st.handNumber||0) % n === 0; }
function post(st, i, amt, label, now){
  var s = st.seats[i], a = Math.min(s.stack, amt);
  s.stack-=a; s.bet+=a; s.contributed+=a; st.pot+=a;
  if(s.stack===0) s.allIn=true;
  markAction(st, i, label+' '+fmt(a), now);
}
// idea #13: cap-limit hold'em. capBB big blinds is the most anyone can put in during one hand; reaching it is like being all-in.
function capOf(st){ var c = +st.settings.capBB||0; return (c>0 && !st.settings.comp && !aofOn(st)) ? c*(st.settings.bigBlind||1) : Infinity; }
function aofOn(st){ return !!(st.settings && st.settings.aof && !st.settings.comp && !st.settings.omaha); }
function omahaOn(st){ return !!(st.settings && st.settings.omaha); }
function capLeft(st, s){ return Math.max(0, capOf(st) - (s.contributed||0)); }
function capped(st, s){ return capOf(st)!==Infinity && (s.contributed||0) >= capOf(st); }
function setTurn(st, i, now){ st.turnSeat=i; st.turnStartedAt=now; st.turnId=(st.turnId||0)+1; }

function legal(st, i){
  var s = st.seats[i];
  if(!s || st.phase!=='hand' || st.turnSeat!==i || !canAct(st,i)) return null;
  var room = capLeft(st, s);   // cap-limit tables (idea #13): nobody puts in more than the cap in one hand
  var toCall = Math.min(Math.max(0, st.currentBet - s.bet), room);
  var maxTo = s.bet + Math.min(s.stack, room);
  if(omahaOn(st)) maxTo = Math.min(maxTo, st.currentBet + st.pot + toCall);   // pot limit: call, then raise by what is in the middle
  var others = idxs(st).filter(function(j){ return j!==i && canAct(st,j); }).length;
  // one raise per player per street, and at most RAISE_CAP bets/raises per street, so betting can't circle forever
  var canRaise = !s.raiseLocked && !s.raisedSt && (st.raises||0) < RAISE_CAP && maxTo > st.currentBet && (others>0 || toCall===0 && false);
  // if everyone else is all-in, raising is pointless; allow only call/fold
  if(others===0) canRaise = false;
  var minTo = Math.min(maxTo, st.currentBet + st.minRaise);
  if(aofOn(st)){
    // idea #11: all-in or fold. The only bet is all-in; a call is allowed only against a shove (never a limp).
    var shoved = st.bettingRound!=='preflop' || st.currentBet > (st.settings.bigBlind||0);
    return {toCall:Math.min(toCall, s.stack), canCheck:toCall===0, canCall:toCall>0 && shoved, canRaise:canRaise, minTo:maxTo, maxTo:maxTo, isBet:st.currentBet===0, aof:true};
  }
  return {toCall:Math.min(toCall, s.stack), canCheck:toCall===0, canCall:toCall>0, canRaise:canRaise, minTo:minTo, maxTo:maxTo, isBet:st.currentBet===0};
}

function readOf(st, s){
  st.reads = st.reads || {};
  var k = s.bot ? s.botName : s.id;
  return st.reads[k] || (st.reads[k] = {h:0, vp:0, pf:0, ag:0, pc:0, pfold:0, cbF:0, cbN:0});
}
function noteAction(st, i, type, L){
  var s = st.seats[i], R = readOf(st, s), pre = st.bettingRound==='preflop';
  var aggr = type==='raise'||type==='bet'||type==='allin';
  if(pre){
    if(!s._seenPre){ s._seenPre = true; R.h++; }
    if((aggr || (type==='call' && !L.canCheck)) && !s._vp){ s._vp = true; R.vp++; }
    if(aggr && !s._pf){ s._pf = true; R.pf++; }
    if(aggr) st.pfAggr = i;
  } else {
    if(aggr) R.ag++; else if(type==='call' && !L.canCheck) R.pc++; else if(type==='fold') R.pfold++;
    if(st.bettingRound==='flop' && st.cbetOn){ if(type==='fold'){ R.cbF++; R.cbN++; } else if(type!=='check'){ R.cbN++; } }
    if(aggr && st.bettingRound==='flop' && st.pfAggr===i && st.currentBet===0) st.cbetOn = true;
  }
  if(aggr){ st.aggrSeat = i; st.aggrRound = st.bettingRound; }
}
function pokerAct(st, i, type, amount, now){
  var L = legal(st, i);
  if(!L) return {error:'Not your turn.'};
  var s = st.seats[i];
  if((type==='raise'||type==='bet'||type==='allin') && !L.canRaise) return {error:'You can only call or fold here.'};
  if(type==='check' && !L.canCheck) return {error:'There is a bet to call.'};
  if(L.aof){ if(type==='raise' || type==='bet') type = 'allin'; if(type==='call' && !L.canCheck && !L.canCall) return {error:'All-in or fold only at this table.'}; }
  noteAction(st, i, type, L);
  if(type==='fold'){
    s.folded=true; s.acted=true; markAction(st,i,'Fold',now); logMsg(st, seatName(st,i)+' folds.');
  } else if(type==='check'){
    if(!L.canCheck) return {error:'There is a bet to call.'};
    s.acted=true; markAction(st,i,'Check',now); logMsg(st, seatName(st,i)+' checks.');
  } else if(type==='call'){
    if(L.canCheck){ s.acted=true; markAction(st,i,'Check',now); logMsg(st, seatName(st,i)+' checks.'); }
    else {
      var c = L.toCall;
      s.stack-=c; s.bet+=c; s.contributed+=c; st.pot+=c; if(s.stack===0) s.allIn=true; var cp = !s.allIn && capped(st, s); if(cp) s.allIn=true; s.acted=true;
      markAction(st,i,(cp?'Capped ':s.allIn?'All-in ':'Call ')+fmt(c),now); logMsg(st, seatName(st,i)+' calls '+fmt(c)+(cp?' (capped)':s.allIn?' (all-in)':'')+'.');
    }
  } else if(type==='raise' || type==='bet' || type==='allin'){
    if(!L.canRaise) return {error:'You can only call or fold here.'};
    var target = type==='allin' ? L.maxTo : Math.round(+amount);
    if(!isFinite(target)) return {error:'Enter an amount.'};   // NaN/Infinity used to slip through every check (audit #1)
    if(target>L.maxTo) target = L.maxTo;
    var isAll = target===L.maxTo;
    if(target<=st.currentBet) return {error:'Raise must be more than the current bet.'};
    if(target < st.currentBet+st.minRaise && !isAll) return {error:'Minimum is '+fmt(st.currentBet+st.minRaise)+'.'};
    var delta = target - s.bet, size = target - st.currentBet, full = size >= st.minRaise;
    var wasBet = st.currentBet===0;
    s.stack-=delta; s.bet=target; s.contributed+=delta; st.pot+=delta; if(s.stack===0) s.allIn=true; var cpR = !s.allIn && capped(st, s); if(cpR) s.allIn=true;
    if(full){
      st.minRaise = size;
      idxs(st).forEach(function(j){ if(j!==i && canAct(st,j)){ st.seats[j].acted=false; st.seats[j].raiseLocked=false; } });
    } else {
      // incomplete all-in raise: players who already acted may only call or fold
      idxs(st).forEach(function(j){ if(j!==i && canAct(st,j) && st.seats[j].acted){ st.seats[j].acted=false; st.seats[j].raiseLocked=true; } });
    }
    st.currentBet = target; s.acted=true; s.raisedSt=true; st.raises=(st.raises||0)+1;
    var word = cpR ? 'Capped at ' : s.allIn ? 'All-in ' : (wasBet ? 'Bet ' : 'Raise to ');
    markAction(st,i,word+fmt(target),now);
    logMsg(st, seatName(st,i)+(cpR?' raises to the cap, ':s.allIn?' goes all-in for ':(wasBet?' bets ':' raises to '))+fmt(target)+'.');
  } else return {error:'Unknown action.'};
  s.timeouts = 0;

  var lv = liveIdx(st);
  if(lv.length<=1) return {state:winByFold(st, lv[0], now)};
  var ta = actIdx(st);
  var done = ta.every(function(j){ return st.seats[j].acted && st.seats[j].bet===st.currentBet; });
  if(done) return {state:progress(st, now)};
  var nx = after(st, i, function(j){ return canAct(st,j) && !(st.seats[j].acted && st.seats[j].bet===st.currentBet); });
  setTurn(st, nx.length?nx[0]:-1, now);
  return {state:st};
}

function collectBets(st){
  var c = {};
  st.seats.forEach(function(s,i){ if(s && s.bet>0){ c[i]=s.bet; } if(s) s.bet=0; });
  st.collect = {id:(st.collect?st.collect.id:0)+1, from:c};
}

// idea #17: host's "7-2 game" rule. Win a pot holding 7-2 offsuit and everyone else dealt in pays you one big blind.
function is72(c){ return c && c.length===2 && c[0].s!==c[1].s && ((c[0].r===7 && c[1].r===2) || (c[0].r===2 && c[1].r===7)); }
function sevenDeuce(st, w, now){
  if(!st.settings.sevenDeuce) return 0;
  var s = st.seats[w]; if(!s || !is72(s.cards)) return 0;
  var bb = st.settings.bigBlind||10, got = 0;
  st.seats.forEach(function(o, j){ if(!o || j===w || !o.inHand) return; var a = Math.min(bb, Math.max(0, o.stack)); if(a>0){ o.stack -= a; got += a; } });
  if(!got) return 0;
  s.stack += got; s.shown = true;
  if(st.result) st.result.sevenDeuce = {seat:w, amount:got};
  markAction(st, w, '7-2 bounty +'+fmt(got), now);
  logMsg(st, seatName(st,w)+' wins with 7-2 offsuit and collects a '+fmt(got)+' bounty from the table!');
  return got;
}
function winByFold(st, w, now){
  collectBets(st);
  var s = st.seats[w], amt = st.pot;
  st.lastHand = {n:st.handNumber, board:st.community.slice(), pot:amt, shown:[], won:[{name:seatName(st,w), amount:amt, hand:'Everyone folded'}]};
  s.stack += amt; s.stats.won++; s.stats.best = Math.max(s.stats.best, amt);
  st.result = {id:st.handNumber, winners:[{seat:w, amount:amt, handName:'Everyone folded'}], revealed:[], pots:[{amount:amt, winners:[w], label:'Pot', handName:'Uncontested'}], potTotal:amt, uncontested:true};
  logMsg(st, seatName(st,w)+' wins '+fmt(amt)+' uncontested.');
  sevenDeuce(st, w, now);
  finishHand(st, now);
  return st;
}
function finishHand(st, now){
  st.phase='between'; st.bettingRound='done'; st.turnSeat=-1; st.pot=0; st.runout=false; st.resultAt=now;
  st.seats.forEach(function(s){ if(s){ s.bet=0; } });
  sngCheck(st);
}

function dealStreet(st){
  st.deck.pop(); // burn
  if(st.bettingRound==='preflop'){ st.community = [st.deck.pop(), st.deck.pop(), st.deck.pop()]; st.bettingRound='flop'; }
  else if(st.bettingRound==='flop'){ st.community.push(st.deck.pop()); st.bettingRound='turn'; }
  else if(st.bettingRound==='turn'){ st.community.push(st.deck.pop()); st.bettingRound='river'; }
  st.currentBet=0; st.minRaise=st.settings.bigBlind; st.cbetOn=false; st.raises=0;
  st.seats.forEach(function(s){ if(s && s.inHand && !s.folded){ s.acted = s.allIn; s.raiseLocked=false; s.raisedSt=false; } });
  logMsg(st, st.bettingRound.charAt(0).toUpperCase()+st.bettingRound.slice(1)+': '+st.community.map(cardStr).join(' '));
}

function progress(st, now){
  var lv = liveIdx(st);
  if(lv.length<=1) return winByFold(st, lv[0], now);
  collectBets(st);
  if(st.bettingRound==='river') return showdown(st, now);
  if(actIdx(st).length<=1){
    // nobody left to bet against: reveal and run it out street by street
    st.runout = true; st.turnSeat=-1; st.turnId=(st.turnId||0)+1; st.runoutAt = now;
    lv.forEach(function(i){ st.seats[i].shown = true; });
    computeRunoutEq(st);
    return st;
  }
  dealStreet(st);
  var order = after(st, st.dealerSeat, function(i){ return canAct(st,i); });
  setTurn(st, order.length?order[0]:-1, now);
  return st;
}
function computeRunoutEq(st){
  var lv = liveIdx(st);
  var eq = equityKnown(lv.map(function(i){ return st.seats[i].cards; }), st.community);
  st.runoutEq = {}; lv.forEach(function(i,k){ st.runoutEq[i] = Math.round(eq[k]*1000)/10; });
}
function runoutStep(st, now){
  if(!st.runout || st.phase!=='hand') return null;
  if(st.bettingRound==='river') return showdown(st, now);
  dealStreet(st); st.turnSeat=-1; st.runoutAt=now;
  computeRunoutEq(st);
  return st;
}

function buildPots(st){
  var layers = idxs(st).filter(function(i){ return st.seats[i] && st.seats[i].contributed>0; })
    .map(function(i){ return {i:i, amt:st.seats[i].contributed, folded:!!st.seats[i].folded || !st.seats[i].inHand}; });
  var pots = [];
  while(layers.some(function(p){ return p.amt>0; })){
    var pos = layers.filter(function(p){ return p.amt>0; });
    var lvl = Math.min.apply(null, pos.map(function(p){ return p.amt; }));
    var elig = pos.filter(function(p){ return !p.folded; }).map(function(p){ return p.i; });
    var amount = lvl*pos.length;
    if(pots.length && sameSet(pots[pots.length-1].eligible, elig)) pots[pots.length-1].amount += amount;
    else pots.push({amount:amount, eligible:elig, contributors:pos.map(function(p){return p.i;})});
    pos.forEach(function(p){ p.amt -= lvl; });
  }
  return pots;
}
function sameSet(a,b){ if(a.length!==b.length) return false; return a.every(function(x){ return b.indexOf(x)>=0; }); }

function showdown(st, now){
  if(st.community.length<5){ while(st.community.length<5){ st.deck.pop(); st.community.push(st.deck.pop()); } }
  st.bettingRound='showdown';
  var lv = liveIdx(st), scores = {};
  lv.forEach(function(i){ scores[i] = handVal(st.seats[i].cards, st.community); st.seats[i].shown=true; });
  var pots = buildPots(st), win = {}, out = [];
  var dealerOrder = after(st, st.dealerSeat, function(){ return true; });
  var sideN = 0;
  pots.forEach(function(p, pi){
    var elig = p.eligible.length ? p.eligible : lv;
    var best = -1, ws = [];
    elig.forEach(function(i){ if(scores[i]>best){ best=scores[i]; ws=[i]; } else if(scores[i]===best) ws.push(i); });
    var share = Math.floor(p.amount/ws.length), rem = p.amount - share*ws.length;
    dealerOrder.filter(function(i){ return ws.indexOf(i)>=0; }).forEach(function(i,k){
      var a = share + (k<rem?1:0); win[i]=(win[i]||0)+a; st.seats[i].stack += a;
    });
    var returned = p.contributors.length===1;
    var label = returned ? 'Returned' : (pi===0 ? 'Main pot' : 'Side pot '+(++sideN));
    out.push({amount:p.amount, winners:ws, label:label, handName: returned ? 'Uncalled bet' : handName(best)});
  });
  var revealed = lv.map(function(i){
    return {seat:i, cards:st.seats[i].cards, handName:handName(scores[i]), best:handFive(st.seats[i].cards, st.community), score:scores[i]};
  });
  var winners = Object.keys(win).map(function(k){
    var i=+k; var r = revealed.filter(function(x){ return x.seat===i; })[0];
    // net won excludes own returned uncalled chips for stats
    return {seat:i, amount:win[i], handName:r?r.handName:''};
  });
  winners.forEach(function(w){
    var s = st.seats[w.seat];
    var real = out.filter(function(p){ return p.label!=='Returned' && p.winners.indexOf(w.seat)>=0; }).length;
    if(real){ s.stats.won++; s.stats.best=Math.max(s.stats.best, w.amount); }
    logMsg(st, seatName(st,w.seat)+(real ? ' wins '+fmt(w.amount)+' with '+w.handName+'.' : ' gets '+fmt(w.amount)+' back (nobody called it).'));
  });
  var why = '', took = {}; out.forEach(function(p){ if(p.label!=='Returned') p.winners.forEach(function(i){ took[i] = 1; }); }); took = Object.keys(took);   // an uncalled bet coming back isn't a win
  if(took.length===1 && revealed.length>1){
    var ws0 = scores[took[0]], next = -1;
    revealed.forEach(function(r){ if(r.seat!==+took[0] && r.score>next) next = r.score; });
    if(next>=0) why = whyWins(ws0, next);
  }
  st.result = {id:st.handNumber, winners:winners, revealed:revealed, pots:out, potTotal:st.pot, why:why};
  st.lastHand = {n:st.handNumber, board:st.community.slice(), pot:st.pot,
    shown:revealed.map(function(r){ return {name:seatName(st,r.seat), cards:r.cards, hand:r.handName}; }),
    won:winners.map(function(w){ return {name:seatName(st,w.seat), amount:w.amount, hand:w.handName}; })};
  winners.forEach(function(w){ if(out.some(function(p){ return p.label!=='Returned' && p.winners.indexOf(w.seat)>=0; })) sevenDeuce(st, w.seat, now); });
  finishHand(st, now);
  return st;
}

/* timeout / leave helpers */
function pokerTimeout(st, now){
  var i = st.turnSeat, s = st.seats[i]; if(!s) return null;
  var L = legal(st,i); if(!L) return null;
  s.timeouts = (s.timeouts||0)+1;
  var tcount = s.timeouts;
  var r = pokerAct(st, i, L.canCheck?'check':'fold', 0, now);
  if(r.error) return null;
  if(tcount>=2 && !s.bot){ s.away = true; logMsg(r.state, seatName(r.state,i)+' looks away — a bot is playing for them.'); }
  else s.timeouts = tcount;
  return r.state;
}

/* ================= POKER BOT ================= */
/* Preflop hand percentile (0 = best, 1 = worst) via the Chen formula over all 1326 combos */
function chen(a, b){
  var hi = Math.max(a.r,b.r), lo = Math.min(a.r,b.r);
  var base = hi===14?10:hi===13?8:hi===12?7:hi===11?6:hi/2;
  var sc;
  if(hi===lo) sc = Math.max(5, base*2);
  else {
    sc = base; if(a.s===b.s) sc += 2;
    var gap = hi-lo-1; sc -= gap===0?0:gap===1?1:gap===2?2:gap===3?4:5;
    if(gap<=1 && hi<12) sc += 1;
  }
  return Math.ceil(sc);
}
var PRE_PCT = (function(){
  var d = buildDeck(1), scores = [];
  for(var i=0;i<52;i++) for(var j=i+1;j<52;j++) scores.push(chen(d[i],d[j]));
  scores.sort(function(x,y){ return y-x; });
  var map = {}; // chen score -> percentile of hands strictly better + half of ties
  for(var k=0;k<scores.length;k++){ var v=scores[k]; if(!(v in map)){ var last = scores.lastIndexOf(v); map[v] = ((k + last)/2)/scores.length; } }
  return map;
})();
function prePct(cards){ return cards.length>2 ? omahaPct(cards) : PRE_PCT[chen(cards[0], cards[1])]; }
/* Omaha: how good four cards are together. The pairs of two in them, suits that match, a wrap of neighbours; three of a kind or three of a suit hurt */
function omahaScore(c){
  var v = 0, rk = {}, su = {}; OM2.forEach(function(k){ v += Math.max(0, chen(c[k[0]], c[k[1]])); }); c.forEach(function(x){ rk[x.r]=(rk[x.r]||0)+1; su[x.s]=(su[x.s]||0)+1; });
  Object.keys(rk).forEach(function(r){ if(rk[r]===2) v += (+r)*0.7; if(rk[r]>2) v -= 22; }); Object.keys(su).forEach(function(s){ if(su[s]===2) v += 4; if(su[s]===4) v -= 6; });
  return v;
}
var OM_CUT = null;
function omahaPct(c){
  if(!OM_CUT){ var d = buildDeck(1); OM_CUT = []; for(var i=0;i<4000;i++){ for(var k=0;k<4;k++){ var j=k+Math.floor(Math.random()*(52-k)), t=d[k]; d[k]=d[j]; d[j]=t; } OM_CUT.push(omahaScore(d.slice(0,4))); } OM_CUT.sort(function(a,b){ return b-a; }); }
  var s = omahaScore(c), lo = 0, hi = OM_CUT.length; while(lo<hi){ var m=(lo+hi)>>1; if(OM_CUT[m]>s) lo=m+1; else hi=m; } return lo/OM_CUT.length;
}
/* how wide each style / skill plays preflop (share of hands it voluntarily plays) */
var STYLE_VPIP = {rock:0.17, shark:0.24, maniac:0.40, station:0.42};
/* Signature pro-style bots: original characters built on well-known professional playing styles.
   x = multipliers on the expert engine: bluff (bluff rate), cbet, size (bet sizing), trap (slow-play),
   call (calling down vs bets), raise (raising for value), threeb (preflop re-raise width). */
var PROS = [
  // Inspired by the publicly documented "high-stakes TV LAG" style: wide in position, leads into raisers,
  // builds big pots early, fires multiple barrels and uses big overbets/all-ins on the river.
  {key:'showman',  name:'Tom “Durrr” Swan',   style:'maniac', vpip:0.40, aggr:0.85, x:{pfr:1.0, bluff:1.7, cbet:1.25, size:1.5, trap:0.3, call:1.0, raise:1.25, threeb:1.4, open:1.15, barrel:1.8, lead:1.6},
   tag:'High-stakes pressure (LAG)', stats:'Plays ~30% of hands · raises ~23% · bets ~95% of the pot · aggression ~2',
   how:'Parody of a famous online-turned-TV high-stakes pro. Plays lots of hands, builds huge pots fast, fires two and three barrels and loves a giant river overbet with monsters and air alike. Call down lighter and trap him.'},
  // The classic tight-aggressive grinder / "patient nit" style: tight preflop, value-heavy, avoids marginal big pots.
  {key:'grinder',  name:'Phil Hellmood',   style:'rock',   vpip:0.20, aggr:0.6,  x:{pfr:1.0, bluff:0.4, cbet:0.9, size:0.9, trap:0.5, call:0.8, raise:1.05, threeb:0.8, open:1.0, barrel:0.6, lead:0.3},
   tag:'Tight tournament legend', stats:'Plays ~15% of hands · raises ~11% · rarely bluffs past the flop',
   how:'Parody of poker’s most famous “brat”. Waits for big hands, makes huge laydowns because he trusts his reads, and moans loudly about bad beats. When he finally bets big, believe it. Steal his blinds.'},
  // Inspired by the documented 2000s "loose, aggressive, unpredictable" TV-tournament maniac style:
  // plays almost any two suited/connected cards, re-raises constantly, puts relentless pressure on.
  {key:'maniac',   name:'Gus Handsome', style:'maniac', vpip:0.55, aggr:0.95, x:{pfr:1.0, bluff:2.2, cbet:1.6, size:1.2, trap:0.2, call:1.1, raise:1.4, threeb:2.0, open:1.0, barrel:1.5, lead:1.3},
   tag:'The Great Danish maniac', stats:'Plays ~45% of hands · raises ~36% · re-raises constantly',
   how:'Parody of a legendary fearless TV pro. Plays almost any two cards, re-raises constantly and bets nearly every flop. Swingy: he can bust you or spew it all. Tighten up and re-raise him with good hands.'},
  // Inspired by the documented "small ball" approach: plays many hands but with small raises (~2-2.5x) and small bets,
  // controls pot size, avoids marginal re-raises vs good players, and makes decisions after the flop using reads.
  {key:'professor',name:'Danny Negreano', style:'shark',  vpip:0.37, aggr:0.65, x:{pfr:0.9, bluff:1.0, cbet:1.1, size:0.7, trap:1.1, call:1.05, raise:1.0, threeb:0.85, open:0.8, barrel:1.0, lead:0.8},
   tag:'Small ball, reads your hand', stats:'Plays ~30% of hands · opens 2.1x · bets ~45% of the pot · adapts to you',
   how:'Parody of poker’s chattiest superstar. Plays lots of hands with small raises and small bets, keeps pots small, and tracks how you play to bluff the timid and value-bet the stubborn. Hard to push around.'},
  // Slow-play specialist: checks strong hands, induces bluffs, check-raises.
  {key:'trapper',  name:'Johnny Chance',   style:'shark',  vpip:0.28, aggr:0.5,  x:{pfr:0.6, bluff:0.7, cbet:0.7, size:0.85, trap:3.0, call:1.15, raise:0.75, threeb:0.9, open:1.0, barrel:0.6, lead:0.4},
   tag:'The slow-play trapper', stats:'Plays ~21% of hands · raises only ~6% · checks big hands to check-raise',
   how:'Parody of a back-to-back world champion famous for one legendary final-table trap. Checks his monsters, lets you bet into him, then springs the check-raise. When he suddenly wakes up, slow down.'},
  // Hero-caller: calls down light, hard to bluff, rarely bluffs back (thin value beats it).
  {key:'sheriff',  name:'Mike “The Mouth” Matuslow',   style:'station',vpip:0.42, aggr:0.4,  x:{pfr:0.45, bluff:0.3, cbet:0.85, size:0.95, trap:0.8, call:1.5, raise:0.85, threeb:0.85, open:1.0, barrel:0.6, lead:0.5},
   tag:'Talks nonstop, calls everything', stats:'Plays ~33% of hands · raises only ~6% · goes to showdown ~58%',
   how:'Parody of poker’s loudest talker. Hates being bluffed, calls down with one pair and rarely bluffs back, then tells the whole table about it. Don’t bluff him; bet your good hands big.'},
  // Inspired by public coverage of high-stakes private-game "gambler" personalities (big-game regulars known for
  // playing for fun and action, huge pots, sticky calls and occasional giant bluffs). Original character, not a real person.
  {key:'highroller',name:'Mikki Mace', style:'maniac', vpip:0.62, aggr:0.7, x:{pfr:0.7, bluff:1.8, cbet:1.2, size:1.7, trap:0.6, call:1.45, raise:1.1, threeb:1.3, open:1.6, barrel:1.4, lead:1.2},
   tag:'Big-game gambler', stats:'Plays ~55% of hands · opens ~4x · bets ~full pot · calls down light',
   how:'Parody of a flashy private-game high roller. Here for the action: plays a huge share of hands, opens big, calls with any sliver of a chance and fires giant bluffs. Value-bet him relentlessly.'},
  // Modern solver-trained online style: balanced ranges, mixed bet sizes, light 3-bets, rarely exploitable.
  {key:'wizard', name:'Phil Ivory', style:'shark', vpip:0.32, aggr:0.75, x:{pfr:1.05, bluff:1.15, cbet:1.0, size:1.0, trap:1.25, call:1.05, raise:1.05, threeb:1.3, open:0.85, barrel:1.1, lead:0.7},
   tag:'Balanced and silent', stats:'Plays ~25% of hands · opens 2.2x · mixes bet sizes',
   how:'Parody of the player many call the best all-rounder ever. Balanced ranges, mixed bet sizes, light 3-bets, and a stare that says nothing. Rarely makes a mistake; play solid and skip the fancy bluffs.'},
  // Big-stack bully: uses chip lead and position to pound the table with raises and re-raises.
  {key:'bully', name:'Doyle Brunchson', style:'maniac', vpip:0.44, aggr:0.85, x:{pfr:1.1, bluff:1.5, cbet:1.45, size:1.3, trap:0.4, call:0.9, raise:1.25, threeb:1.6, open:1.3, barrel:1.3, lead:1.0},
   tag:'Old-school Texas aggression', stats:'Plays ~35% of hands · raises ~29% · re-raises a lot',
   how:'Parody of the godfather of poker. Raises and re-raises to push the table around, and never folds his favorite hand, ten-deuce. Folds to real pushback more than he lets on.'},
  // ---- characters (not pro styles) ----
  {key:'mason', group:'character', name:'Mason', style:'maniac', vpip:0.46, aggr:0.9, x:{pfr:1.1, bluff:3.2, cbet:1.7, size:1.25, trap:0.2, call:0.95, raise:1.2, threeb:1.6, open:1.1, barrel:2.2, lead:1.6},
   tag:'Bluffs a LOT', stats:'Plays ~35% of hands · raises ~30% · aggression ~3.5 (most at the table)',
   how:'Mason can’t help himself: he bets and raises with nothing all the time, and fires again on the turn and river. Sometimes he really has it. Call him down with any decent pair and let him bluff off his chips.'},
  {key:'shaun', group:'character', name:'“Suga” Shaun O’Mallet', style:'maniac', vpip:0.5, aggr:0.95, x:{pfr:1.2, bluff:2.4, cbet:1.5, size:1.7, trap:0.3, call:0.9, raise:1.4, threeb:1.8, open:1.3, barrel:1.8, lead:2.0},
   tag:'Fearless, flashy, all in', stats:'',
   how:'A comedy parody of a flashy, fearless fighter. Swings for the knockout every hand: big raises, huge bluffs and lots of all-ins, with trash talk to match. Wait for a real hand and let him run into it.'},
  {key:'arthur', group:'character', skill:'beginner', name:'Arthur', style:'station', vpip:0.75, aggr:0.2, x:{pfr:0.35, oops:3.0, bluff:1.0, cbet:1.0, size:1.0, trap:1.0, call:1.0, raise:1.0, threeb:0.6, open:1.0, barrel:1.0, lead:1.0},
   tag:'Still learning the rules', stats:'Plays ~55% of hands · almost never raises · loses ~3 big blinds a hand',
   how:'Arthur is new. He plays almost every hand, calls with anything, forgets what beats what, and folds good hands by mistake. He usually loses his chips. Bet your good hands and he’ll pay you.'}
];
/* table talk for the parody/character bots: short, original lines in each character's voice */
var BANTER = {
  // lines for bots hosts build themselves (Build your own): friendly table talk, or cheeky trash talk that stays clean
  _chatty:{big:['Feeling good about this one.','Let’s see who’s brave.','I’ll put a few more in.'], call:['I’ll take a look.','Sure, why not.'], fold:['Not this time.','You can have it.'], win:['Ooh, that’s nice!','My lucky night.'], lose:['Well played!','Good hand, friend.']},
  _spicy:{big:['You sure you want to keep going?','Pay up or go home.','I can smell fear.'], call:['I don’t believe you.','Nice try.'], fold:['Enjoy your tiny pot.','Saving my chips for a real hand.'], win:['Thanks for the donation!','Too easy.','Ship it!'], lose:['Lucky river…','Enjoy it while it lasts.']},
  showman:{big:['Let’s make it interesting.','I have a feeling about this one.','Big pot, big fun.'], win:['Thanks for the chips.','Variance is my friend.'], lose:['Nice hand. I’ll get it back.']},
  grinder:{big:['I can dodge bullets all day.'], fold:['I know you have it. Great laydown by me.'], win:['White magic, baby.','I read you like a book.'], lose:['How do you even call there?!','If there were no luck in poker, I’d win every hand.','Unbelievable. UN-BE-LIEVABLE.']},
  maniac:{big:['Any two cards can win!','Raise. Obviously.','Seven-deuce is a monster.'], win:['Told you.'], lose:['Worth it.']},
  professor:{big:['I put you on a pair of nines.','Small ball, small risk.','Let me guess… ace-jack?'], win:['Called it!'], lose:['Okay, didn’t see that coming.']},
  trapper:{big:['Surprise.','Did you think I was weak?'], win:['Patience pays.']},
  sheriff:{call:['I call. I always call.','I don’t believe you!'], win:['See?! I KNEW it!'], lose:['Unreal. Worst run of my life.']},
  highroller:{big:['Let’s gamble!','Run it up.'], win:['Just another day at the office.'], lose:['Pocket change.']},
  wizard:{big:['😐'], win:['…'], lose:['Hm.']},
  bully:{big:['Back in Texas we play every pot.','Ten-deuce, partner.'], win:['Never fold the ten-deuce.'], lose:['Well, I’ll be.']},
  mason:{big:['You don’t have it.','I definitely have it this time.','Fold. Trust me.'], win:['Bluff? Me? Never.'], lose:['…it was a good bluff though.']},
  shaun:{big:['Lights out. All in.','Too fast, too smooth.','Nobody sees these shots coming.'], win:['Sugaaa! Easy work.'], lose:['Lucky punch, bro.']},
  arthur:{big:['I’ll bet, I like these cards!'], call:['Wait, does a flush beat a straight?','Is it my turn? I call!'], win:['Oh! I won? I WON!'], lose:['Is that bad?']}
};
function botSay(st, i, kind, now, rnd){
  rnd = rnd || Math.random;
  var s = st.seats[i]; if(!s || !s.bot || (!s.pro && !s.custom)) return false;
  var B = BANTER[s.pro] || (s.custom && s.custom.banter && s.custom.banter!=='quiet' ? BANTER['_'+s.custom.banter] : null), lines = B && B[kind]; if(!lines || !lines.length) return false;
  if(s.saidHand && (st.handNumber||0) - s.saidHand < 2) return false;
  var chance = kind==='win' || kind==='lose' ? 0.55 : 0.3;
  if(rnd() > chance) return false;
  var text = lines[Math.floor(rnd()*lines.length)];
  s.saidHand = st.handNumber||0;
  s.say = {text:text, at:now||0, n:(st.actionSeq=(st.actionSeq||0)+1)};
  st.chat = st.chat || []; st.chat.push({id:s.id, name:s.botName, text:text, at:now||0}); if(st.chat.length>40) st.chat = st.chat.slice(-40);
  return true;
}
/* after a bot acts: maybe say something about it, or about how the hand ended */
/* tells (casual tables only): beginner bots, and now and then regular ones, give away a bluff or a monster with
   body language at the 3D table: fidgeting and tapping chips on a bluff, sitting up and leaning in with a big hand.
   Not every time, so it's a read, not a sure thing. Expert bots (and every competitive table) never give tells. */
function botTell(st, i, type, now, rnd){
  rnd = rnd || Math.random; var s = st.seats[i]; if(!s || !s.bot || !s.cards || st.game==='blackjack' || st.game==='inbetween') return;
  if(st.comp || (st.settings && st.settings.comp)) return;
  var sk = skillOf(st, s), p = sk==='beginner' ? 0.75 : sk==='regular' ? 0.3 : 0; if(!p || rnd() > p) return;
  if(type!=='raise' && type!=='bet' && type!=='allin' && type!=='call') return;
  var nOpp = Math.max(1, Math.min(4, liveIdx(st).length-1)), eq = equityVsRandom(s.cards, st.community || [], nOpp, 120);
  var k = (type!=='call' && eq < 0.32) ? 'bluff' : eq > 0.72 ? 'strong' : null;
  if(k) s.tell = { k: k, t: now || Date.now() }; else delete s.tell;
}
function botBanter(st, i, type, before, now, rnd){
  var bb = (st.settings && st.settings.bigBlind) || 10;
  try{ botTell(st, i, type, now, rnd); }catch(e){}
  if(type==='raise' || type==='bet' || type==='allin') botSay(st, i, 'big', now, rnd);
  else if(type==='call') botSay(st, i, 'call', now, rnd);
  else if(type==='fold') botSay(st, i, 'fold', now, rnd);
  if(st.phase==='between' && st.result && before){
    st.seats.forEach(function(s, k){
      if(!s || !s.bot || before[k]==null) return;
      var d = s.stack - before[k];
      if(d >= bb*15) botSay(st, k, 'win', now, rnd); else if(d <= -bb*15) botSay(st, k, 'lose', now, rnd);
    });
  }
}
function proOf(s){ if(!s || !s.pro) return null; for(var k=0;k<PROS.length;k++) if(PROS[k].key===s.pro) return PROS[k]; return null; }

var SKILL_P = {
  // noise: equity misread; iters: Monte Carlo depth; margin: extra equity demanded over pot odds
  // multi: how much it accounts for extra opponents; read: how much it respects big bets; aggrX: aggression scale
  beginner:{noise:0.20, iters:140, margin:-0.10, multi:0.0, read:0.0,  aggrX:0.55, bluff:0.07, sizing:'wild',  pos:0,    oops:0.08, vpipAdd:0.22, posVpip:0,    defend:0.85, shoveCall:0.45, noLimp:false},
  regular: {noise:0.06, iters:350, margin: 0.03, multi:1.0, read:0.08, aggrX:1.0,  bluff:0,    sizing:'std',   pos:0.015, oops:0,   vpipAdd:0.0,  posVpip:0.04, defend:0.55, shoveCall:0.22, noLimp:false},
  expert:  {noise:0.015,iters:800, margin: 0.02, multi:1.0, read:0.10, aggrX:1.25, bluff:0.02, sizing:'value', pos:0.035, oops:0,   vpipAdd:-0.02,posVpip:0.08, defend:0.5,  shoveCall:0.16, noLimp:true}
};
function oppWidth(st, j, pre){
  // estimated share of hands an opponent is holding, from what they've shown (Bayesian prior 30% VPIP over 8 hands)
  var o = st.seats[j], R = readOf(st, o);
  var vpip = (R.vp + 0.30*8) / (R.h + 8), pfr = (R.pf + 0.15*8) / (R.h + 8);
  var w = vpip;
  if(o._pf) w = Math.max(0.06, pfr);            // they raised preflop: narrower
  if(st.aggrSeat===j && !pre) w *= 0.8;          // they bet this street
  return clamp(w, 0.04, 1);
}
function expertDecide(st, i, rnd){
  var s = st.seats[i], L = legal(st,i), bb = st.settings.bigBlind;
  var opps = liveIdx(st).filter(function(j){ return j!==i; });
  var widths = opps.map(function(j){ return oppWidth(st, j, false); });
  var eq = equityVsRanges(s.cards, st.community, widths, 700);
  var pot = st.pot, river = st.bettingRound==='river', flop = st.bettingRound==='flop';
  var outs = drawOuts(s.cards, st.community);
  var draw = outs >= 8 && !river;
  var order = after(st, st.dealerSeat, function(k){ return canAct(st,k); });
  var ip = order.length && order[order.length-1]===i;            // last to act = in position
  // how loose / sticky the field is (stations get fewer bluffs, thinner value)
  var sticky = opps.reduce(function(a,j){ var R=readOf(st, st.seats[j]); return a + (R.pc+1)/(R.pc+R.pfold+R.ag+3); }, 0)/Math.max(1,opps.length);
  var foldy = opps.reduce(function(a,j){ var R=readOf(st, st.seats[j]); return a + (R.cbF+1)/(R.cbN+3); }, 0)/Math.max(1,opps.length);
  function size(f){ var t = st.currentBet + Math.max(st.minRaise, Math.round((pot + L.toCall)*f)); var q = bb>=10?5:1; return clamp(Math.round(t/q)*q, L.minTo, L.maxTo); }
  var multi = opps.length;
  var X = (proOf(s)||{x:{}}).x, xb = X.bluff||1, xc = X.cbet||1, xs = X.size||1, xt = X.trap||1, xk = X.call||1, xr = X.raise||1, xbar = X.barrel||1, xl = X.lead||1;
  var size0 = size; size = function(f){ return size0(f*xs); };
  if(L.canCheck){
    // value: bet strong hands, sometimes slow-play monsters in position vs aggressive players
    if(eq > 0.72){
      if(eq > 0.85 && rnd()<Math.min(0.75, 0.18*xt*(ip?1:0.8)) && !river) return {type:'check'};
      return {type:L.isBet?'bet':'raise', amount:size(river ? 0.7+rnd()*0.3 : 0.55+rnd()*0.2)};
    }
    if(eq > 0.56 - sticky*0.08 && rnd()<0.75) return {type:L.isBet?'bet':'raise', amount:size(0.45+rnd()*0.15)};
    // continuation bet as the preflop raiser, more on dry boards and heads-up, more vs players who fold to c-bets
    if(flop && st.pfAggr===i && L.isBet){
      var freq = (multi===1 ? 0.62 : multi===2 ? 0.38 : 0.18) + (foldy-0.4)*0.6 - sticky*0.2;
      if(rnd() < freq*xc) return {type:'bet', amount:size(0.33+rnd()*0.15)};
    }
    // keep firing as the aggressor from the last street (barrels), more with equity, sized up on later streets
    if(st.aggrSeat===i && st.aggrRound && st.aggrRound!==st.bettingRound && st.aggrRound!=='preflop' && L.isBet && multi<=2){
      if(rnd() < clamp((eq>0.45?0.55:0.18)*xbar*(1-sticky*0.5), 0, 0.92)) return {type:'bet', amount:size(river?0.75:0.6)};
    }
    // lead out into the preflop raiser on the flop
    if(flop && st.pfAggr>=0 && st.pfAggr!==i && L.isBet && (eq>0.5||draw) && rnd() < 0.12*xl) return {type:'bet', amount:size(0.5)};
    // semi-bluff draws
    if(draw && rnd() < Math.min(0.9,(ip?0.6:0.45)*Math.sqrt(xb))) return {type:L.isBet?'bet':'raise', amount:size(0.5+rnd()*0.2)};
    // river bluffs at a balanced rate: bluff:value ~ size/(pot+2*size), fewer vs calling stations, only when checked to
    if(river && eq < 0.2 && L.isBet && multi<=2){
      var b = 0.66, bluffShare = b/(1+2*b);
      if(rnd() < bluffShare*0.9*(1-sticky)*xb) return {type:'bet', amount:size(b)};
    }
    // probe in position when everyone checked
    if(ip && L.isBet && multi===1 && rnd() < 0.3*(1-sticky)*xb) return {type:'bet', amount:size(0.4)};
    return {type:'check'};
  }
  // facing a bet
  var potOdds = L.toCall/(pot + L.toCall);
  var bettor = st.aggrSeat>=0 ? st.seats[st.aggrSeat] : null;
  var bR = bettor ? readOf(st, bettor) : null;
  var bAgg = bR ? (bR.ag+1)/(bR.ag+bR.pc+3) : 0.35;                     // how often they're the aggressor postflop
  var big = L.toCall/Math.max(1,pot - L.toCall);                          // bet size relative to the pot before it
  var eqAdj = eq - Math.max(0, (0.5 - bAgg))*0.18*Math.min(1.5, big);    // passive players betting big usually have it
  var implied = draw ? Math.min(0.12, (outs/47) * Math.min(1, (s.stack - L.toCall)/Math.max(1,pot)) * 0.6) : 0;
  var allIn = L.toCall >= s.stack;
  if(eqAdj > 0.78 && L.canRaise && !allIn && rnd()<Math.min(0.95, 0.7*xr*(xt>1.5?1.2:1))) return {type:'raise', amount: size(river?0.9:0.75)};
  if(draw && L.canRaise && !allIn && !river && big < 0.8 && rnd() < 0.22) return {type:'raise', amount:size(0.8)};
  if(flop && st.pfAggr!==i && L.canRaise && !allIn && multi===1 && big < 0.5 && eq > 0.3 && rnd() < 0.06*(1+foldy)*xb) return {type:'raise', amount:size(0.9)}; // occasional check-raise bluff
  if(eqAdj*(0.85+0.15*xk) + implied + (xk-1)*0.08 >= potOdds + 0.01) return {type:'call'};
  // don't over-fold to small bets (minimum defense against bluffs)
  if(big <= 0.4 && eqAdj + implied >= potOdds - 0.06 && !allIn) return {type:'call'};
  return {type:'fold'};
}
function botDecide(st, i, rnd){
  var d = botDecide0(st, i, rnd), L = legal(st, i);
  if(!d || !L || !L.aof) return d;
  var s = st.seats[i], pc = s.cards ? prePct(s.cards) : 0.5, pre = st.bettingRound==='preflop';
  if(d.type==='raise' || d.type==='bet' || d.type==='allin') return L.canRaise ? {type:'allin'} : (L.canCall ? {type:'call'} : {type: L.canCheck ? 'check' : 'fold'});
  if(d.type==='call' && !L.canCheck && !L.canCall) return (pre && pc < 0.22 && L.canRaise) ? {type:'allin'} : {type:'fold'};
  if(d.type==='call' && L.canCall && pre && pc > 0.3) return {type:'fold'};   // calling a shove needs a real hand
  if(d.type==='check' && pre && L.canRaise && pc < 0.12) return {type:'allin'};
  return d;
}
function botDecide0(st, i, rnd){
  rnd = rnd || Math.random;
  var s = st.seats[i], L = legal(st,i); if(!L) return null;
  if(skillOf(st, s)==='expert' && st.bettingRound!=='preflop' && s.cards){
    // the expert's checked-to branch can pick a bet even when raising is closed (everyone else all-in, raise cap): check instead
    var xd = expertDecide(st, i, rnd);
    if(xd && (xd.type==='bet'||xd.type==='raise'||xd.type==='allin') && !L.canRaise) xd = {type: L.canCheck ? 'check' : 'call'};
    return xd;
  }
  var style = s.custom ? customStyle(s.custom) : BOT_STYLES.filter(function(x){ return x.key===s.style; })[0] || BOT_STYLES[1];
  var sk = skillOf(st, s), P = SKILL_P[sk] || SKILL_P.regular;
  var nLive = Math.max(1, liveIdx(st).length-1);
  // beginners think every pot is heads-up; others count the whole field
  var nOpp = Math.max(1, Math.round(1 + (nLive-1)*P.multi));
  var eq = equityVsRandom(s.cards, st.community, Math.min(nOpp,5), P.iters);
  var pre = st.bettingRound==='preflop';
  eq = eq + (rnd()-0.5)*P.noise*2 + style.loose*(pre?1:0.5);
  // position: acting last (button / cutoff) is worth a little for skilled players
  var order = after(st, st.dealerSeat, function(k){ return canAct(st,k); });
  var posLate = order.length && (order[order.length-1]===i || (order.length>2 && order[order.length-2]===i));
  if(posLate) eq += P.pos;
  var pot = st.pot + L.toCall;
  // respect big bets: an opponent's real range is stronger than "random"
  if(L.toCall>0) eq -= P.read * Math.min(1.2, L.toCall/Math.max(1, st.pot));
  eq = clamp(eq, 0, 1);
  var fair = 1/(nOpp+1);
  var potOdds = L.toCall>0 ? L.toCall/(pot) : 0;
  var bb = st.settings.bigBlind;
  var strong = eq > Math.max(fair*1.75, 0.62);
  var good = eq > fair*1.25;
  var aggr = clamp(style.aggr*P.aggrX, 0, 0.95), bluff = style.bluff + P.bluff;
  function round5(v){ var q = bb>=10?5:1; return Math.round(v/q)*q; }
  function sizeTo(frac){
    if(P.sizing==='wild'){
      var r = rnd();   // beginners: min-raise, random pot-ish, or a panicky shove
      if(r<0.35) return L.minTo;
      if(r<0.45 && strong) return L.maxTo;
      frac = 0.3 + rnd()*1.4;
    }
    if(P.sizing==='value') frac = strong ? Math.max(frac, 0.7) : frac;
    var base = st.currentBet + Math.max(st.minRaise, Math.round((st.pot + L.toCall)*frac));
    var PRo = proOf(s);
    if(pre && st.currentBet<=bb) base = PRo ? Math.round(bb*(2.2+rnd()*0.8)*PRo.x.open) : Math.max(base, Math.round(bb*(2.5+rnd()*1.0)));
    return clamp(round5(base), L.minTo, L.maxTo);
  }
  // beginners sometimes just make a mistake: fold a fine hand, or call something silly
  var PRx = proOf(s);
  if(P.oops && rnd()<P.oops*(PRx && PRx.x.oops || 1)){
    if(L.canCheck) return {type:'check'};
    if(rnd()<0.5 && L.toCall < s.stack) return {type:'call'};
    return {type:'fold'};
  }
  if(pre && s.cards && s.pro==='bully' && L.canRaise){
    var tr = s.cards.map(function(c){ return c.r; }).sort(function(a,b){ return a-b; });
    if(tr[0]===2 && tr[1]===10) return {type:'raise', amount:Math.min(L.maxTo, Math.max(L.minTo, st.currentBet*3))};
  }
  if(pre && s.cards){
    var pct = prePct(s.cards);
    var PR = proOf(s);
    var vpip = (PR ? PR.vpip : (STYLE_VPIP[s.style] || 0.25)) + (PR ? 0 : P.vpipAdd) + (posLate ? P.posVpip : 0);
    if(PR) aggr = PR.aggr;
    var nAct = st.seats.filter(function(x){ return x && x.inHand; }).length;
    vpip = clamp(vpip * (nAct<=3 ? 1.6 : nAct<=5 ? 1.2 : 1), 0.05, 0.95);   // short tables play wider
    var raised = st.currentBet > bb;
    var facing = raised ? (st.currentBet / bb) : 1;
    var cont = raised ? vpip * clamp(P.defend * (PR ? Math.sqrt(PR.x.threeb) : 1) / Math.sqrt(Math.max(1, facing/3)), 0.05, 1) : vpip;
    var allInFace = L.toCall >= s.stack;
    if(allInFace) cont = vpip * P.shoveCall;
    var jitter = (rnd()-0.5) * P.noise;
    var p2 = clamp(pct + jitter, 0, 1);
    if(p2 > cont){ return L.canCheck ? {type:'check'} : {type:'fold'}; }
    if(allInFace) return {type:'call'};
    var raiseTop = (raised ? cont*0.3*(PR?PR.x.threeb:1) : vpip*0.55) * (0.6 + aggr*0.8) * (PR?PR.x.pfr:1);
    if(L.canRaise && p2 < raiseTop && rnd() < 0.85) return {type:'raise', amount:sizeTo(raised?0.9:0.6)};
    if(P.noLimp && !(PR && PR.x.pfr<1) && !raised && L.canRaise && !L.canCheck && rnd()<0.8) return p2 < vpip*0.8 ? {type:'raise', amount:sizeTo(0.6)} : {type:'fold'};
    return L.canCheck ? {type:'check'} : {type:'call'};
  }
  if(L.canCheck){
    if(L.canRaise && strong && rnd()<aggr+0.15) return {type:L.isBet?'bet':'raise', amount:sizeTo(0.55+rnd()*0.4)};
    if(L.canRaise && good && rnd()<aggr*0.45) return {type:L.isBet?'bet':'raise', amount:sizeTo(0.4+rnd()*0.3)};
    if(L.canRaise && rnd()<bluff) return {type:L.isBet?'bet':'raise', amount:sizeTo(0.5)};
    return {type:'check'};
  }
  var allInCall = L.toCall >= s.stack;
  if(eq < potOdds + P.margin && !(L.toCall<=bb && eq>fair*0.8 && pre)){
    if(L.canRaise && rnd()<bluff*0.5 && !allInCall && st.bettingRound!=='river') return {type:'raise', amount:sizeTo(0.7)};
    return {type:'fold'};
  }
  if(allInCall) return {type: eq > potOdds + (sk==='beginner'?-0.05:0.04) ? 'call':'fold'};
  if(L.canRaise && strong && rnd()<aggr){
    var big = eq>0.8 && rnd()<0.25;
    return {type:'raise', amount: big ? L.maxTo : sizeTo(0.6+rnd()*0.5)};
  }
  return {type:'call'};
}

/* ================= BLACKJACK ================= */
function bjValue(cards){
  var t=0, aces=0;
  cards.forEach(function(c){ if(c.r===14){ aces++; t+=11; } else t += c.r>=10?10:c.r; });
  while(t>21 && aces){ t-=10; aces--; }
  return {total:t, soft:aces>0 && t<=21};
}
function isBJ(cards){ return cards.length===2 && bjValue(cards).total===21; }
function cardVal(c){ return c.r===14?11:(c.r>=10?10:c.r); }
function hiLo(c){ var v=cardVal(c); return v<=6 ? 1 : (v>=10 ? -1 : 0); }

function bjShuffle(st){
  var n = st.settings.decks||6;
  st.shoe = shuffle(buildDeck(n));
  st.cutAt = Math.floor(st.shoe.length*0.25);
  st.rc = 0; st.shuffledRound = (st.round||0)+1;
  logMsg(st, 'Dealer shuffles a fresh '+n+'-deck shoe.');
}
// cards on the table right now (dealer + every hand), so a mid-round reshuffle leaves them out
function bjInPlay(st){ var out=[]; (st.dealer && st.dealer.cards || []).forEach(function(c){ out.push(c); }); st.seats.forEach(function(s){ if(s && s.hands) s.hands.forEach(function(h){ (h.cards||[]).forEach(function(c){ out.push(c); }); }); }); return out; }
function bjDraw(st, faceUp){
  if(!st.shoe.length){ bjShuffle(st); var used = bjInPlay(st); used.forEach(function(c){ for(var k=0;k<st.shoe.length;k++){ if(st.shoe[k].r===c.r && st.shoe[k].s===c.s){ st.shoe.splice(k,1); break; } } }); }
  var c = st.shoe.pop(); if(faceUp!==false) st.rc += hiLo(c); return c;
}
function bjStartBetting(st, now){
  applySeatChanges(st, now);
  if(!st.shoe || st.shoe.length <= st.cutAt) bjShuffle(st);
  st.phase='betting'; st.bettingStartedAt=now; st.round=(st.round||0)+1; st.turnId=(st.turnId||0)+1;
  st.dealer={cards:[], hole:true}; st.turn={seat:-1,hand:0}; st.result=null;
  st.seats.forEach(function(s){
    if(!s) return;
    s.hands=[]; s.bjBet=0; s.ready=false; s.bjSide=0; s.bust=null; s.pp=0; s.p3=0; s.side=null; s.ins=null;
    if(s.bot && !s.sittingOut) bjBotBet(st, s);
  });
  return {state:st};
}
// a bot's bet for this round (also used when a bot sits down while bets are open, so it doesn't sit there doing nothing)
function bjBotBet(st, s){
  var mb = st.settings.minBet, opts=[1,1,2,2,3,4,5];
  var b = Math.min(mb*opts[randInt(opts.length)], st.settings.maxBet, s.stack);
  if(b>=mb){ s.bjBet=b; s.ready=true; }
}
function bjBet(st, i, amount){
  if(st.phase!=='betting') return {error:'Betting is closed.'};
  var s = st.seats[i]; if(!s) return {error:'No seat.'};
  amount = Math.round(+amount);
  if(!isFinite(amount) || amount<0) return {error:'Enter a bet.'};   // audit #17
  if(amount===0){ s.bjBet=0; s.pp=0; s.p3=0; s.ready=false; return {state:st}; }
  if(amount!==s.bjBet && !s.bot) s.ready=false;   // a changed bet needs Ready again (audit #18)
  if(amount<st.settings.minBet) return {error:'Minimum bet is '+fmt(st.settings.minBet)+'.'};
  if(amount>st.settings.maxBet) return {error:'Maximum bet is '+fmt(st.settings.maxBet)+'.'};
  if(amount*boxesOf(st, s)>s.stack) return {error:'Not enough chips'+(boxesOf(st, s)>1?' for '+boxesOf(st, s)+' boxes':'')+'.'};
  s.bjBet = amount; return {state:st};
}
// Two side bets on your own first cards, on every table: Perfect Pairs (your two cards) and 21+3 (your two and the dealer's
// up card as a three card poker hand). Six decks: the house keeps about 6% and 4.6%. Paid the moment the cards are out.
var PP_PAY = {perfect:25, colored:12, mixed:6}, P3_PAY = {strips:100, sflush:40, trips:30, straight:10, flush:5};
var SIDE_NAME = {perfect:'Perfect pair', colored:'Colored pair', mixed:'Mixed pair', strips:'Suited trips', sflush:'Straight flush', trips:'Three of a kind', straight:'Straight', flush:'Flush'};
function redCard(c){ return c.s==='h' || c.s==='d'; }
function ppHit(a, b){ if(a.r!==b.r) return null; return a.s===b.s ? 'perfect' : redCard(a)===redCard(b) ? 'colored' : 'mixed'; }
function p3Hit(a, b, c){
  var r = [a.r,b.r,c.r].sort(function(x,y){ return x-y; }), fl = a.s===b.s && b.s===c.s;
  if(r[0]===r[2]) return fl ? 'strips' : 'trips';
  var str = (r[1]===r[0]+1 && r[2]===r[1]+1) || (r[0]===2 && r[1]===3 && r[2]===14);
  return str ? (fl ? 'sflush' : 'straight') : fl ? 'flush' : null;
}
function bjExtras(st, i, pp, p3){
  if(st.phase!=='betting') return {error:'Betting is closed.'};
  var s = st.seats[i]; if(!s) return {error:'No seat.'};
  pp = Math.round(+pp||0); p3 = Math.round(+p3||0);
  if(!isFinite(pp) || !isFinite(p3) || pp<0 || p3<0) return {error:'Enter a bet.'};
  if((pp || p3) && !(s.bjBet>0)) return {error:'Put chips on your main bet first.'};
  if((pp && pp<10) || (p3 && p3<10)) return {error:'Side bets start at 10.'};
  if(s.bjBet*boxesOf(st, s) + (s.bjSide||0) + pp + p3 > s.stack) return {error:'Not enough chips.'};
  if((pp!==(s.pp||0) || p3!==(s.p3||0)) && !s.bot) s.ready = false;
  s.pp = pp; s.p3 = p3; return {state:st};
}
// idea #72: play up to 3 boxes at once (host rule multiBox, casual tables only). bjBet is the bet on each box.
function boxesOf(st, s){ return (st.settings && st.settings.multiBox && !st.settings.comp && s && !s.bot) ? Math.max(1, Math.min(3, Math.floor(+s.boxes||1))) : 1; }
function bjBoxes(st, i, n){
  if(st.phase!=='betting') return {error:'Betting is closed.'};
  if(!st.settings.multiBox || st.settings.comp) return {error:'This table plays one box each.'};
  var s = st.seats[i]; if(!s) return {error:'No seat.'};
  n = Math.floor(+n); if(!(n>=1 && n<=3)) return {error:'Pick 1 to 3 boxes.'};
  if(s.bjBet && s.bjBet*n + (s.bjSide||0) > s.stack) return {error:'Not enough chips for '+n+' boxes.'};
  s.boxes = n; if(!s.bot) s.ready = false; return {state:st};
}
// idea #91, Bust bonus: a side bet that the dealer busts, paid by how many cards the dealer's bust hand has.
// Host option on casual tables only. A dealer Blackjack loses it. With a side bet down, the dealer always plays out.
var BUST_PAY_S17 = {3:1, 4:2, 5:9, 6:50, 7:100, 8:250}, BUST_PAY_H17 = {3:1, 4:2, 5:8, 6:40, 7:100, 8:250};
function bustPays(st){ return st.settings && st.settings.h17 ? BUST_PAY_H17 : BUST_PAY_S17; }
function bustMult(st, n){ var P = bustPays(st); return P[Math.min(8, n)] || 0; }
function bjSide(st, i, amount){
  if(st.phase!=='betting') return {error:'Betting is closed.'};
  if(!st.settings.bustBonus || st.settings.comp) return {error:'This table has no Bust bonus.'};
  var s = st.seats[i]; if(!s) return {error:'No seat.'};
  amount = Math.round(+amount);
  if(!isFinite(amount) || amount<0) return {error:'Enter a bet.'};
  if(amount===0){ s.bjSide=0; return {state:st}; }
  if(amount<st.settings.minBet) return {error:'The Bust bonus starts at '+fmt(st.settings.minBet)+'.'};
  if(amount>s.bjBet) return {error:'The Bust bonus can’t be more than your main bet.'};
  if(s.bjBet*boxesOf(st, s)+amount>s.stack) return {error:'Not enough chips.'};
  s.bjSide = amount; return {state:st};
}
// idea #73: table progressive. Host rule prog (casual tables only). Players opt in for a fixed price each round (the table minimum).
// 80% of each price grows the jackpot, which the house seeds at PROG_SEED prices. Judged on your first two cards:
// A♠ J♠ takes the whole jackpot, two 7♠ take a quarter, any other suited A-J takes a tenth.
var PROG_CUT = 0.8, PROG_SEED = 100;
function progPrice(st){ return st.settings.minBet||10; }
function progOk(st){ return !!(st.settings && st.settings.prog && !st.settings.comp); }
function progSeed(st){ var m = progPrice(st)*PROG_SEED; if((st.progPot||0) < m){ st.house = (st.house||0) - (m - (st.progPot||0)); st.progPot = m; } }
function progHit(cards){
  var a = cards[0], b = cards[1]; if(!a || !b) return null;
  var rs = [a.r, b.r].sort(function(x,y){ return x-y; }).join();
  if(rs==='11,14' && a.s===b.s) return a.s==='s' ? {kind:'A♠ J♠', share:1} : {kind:'Suited A-J', share:0.1};
  if(rs==='7,7' && a.s==='s' && b.s==='s') return {kind:'Two 7♠', share:0.25};
  return null;
}
function bjProg(st, i, on){
  if(st.phase!=='betting') return {error:'Betting is closed.'};
  if(!progOk(st)) return {error:'This table has no progressive.'};
  var s = st.seats[i]; if(!s) return {error:'No seat.'};
  s.progOn = !!on; return {state:st};
}
function bjReady(st, i){
  var s=st.seats[i]; if(!s || st.phase!=='betting') return {error:'Betting is closed.'};
  if(s.bjBet<st.settings.minBet) return {error:'Place a bet first.'};
  s.ready = true; s.timeouts=0; return {state:st};
}
function bjAllReady(st){
  var players = st.seats.filter(function(s){ return s && !s.sittingOut && !s.away && s.stack>=st.settings.minBet; });
  var anyBet = st.seats.some(function(s){ return s && s.ready && s.bjBet>0; });
  return anyBet && players.every(function(s){ return s.ready; });
}
function bjDeal(st, now){
  if(st.phase!=='betting') return {error:'Not betting.'};
  // chips on the box count as a bet even if Ready wasn't pressed before the timer ran out (audit #21)
  var players = idxs(st).filter(function(i){ var s=st.seats[i]; return s && !s.sittingOut && s.bjBet>=st.settings.minBet && s.bjBet*boxesOf(st, s)<=s.stack && s.bjBet<=st.settings.maxBet; });
  if(!players.length) return {error:'Nobody has bet yet.'};
  // enough cards for a long round (splits and hits) so the shoe never runs dry mid-round (audit #16)
  if(!st.shoe || st.shoe.length < players.length*8 + 8) bjShuffle(st);
  st.seats.forEach(function(s,i){
    if(!s) return;
    if(players.indexOf(i)<0){ s.hands=[]; return; }
    var nb = boxesOf(st, s); s.stack -= s.bjBet*nb; s.lastBet = s.bjBet; s.stats.hands++;
    s.bust = null;
    if(s.bjSide>0 && st.settings.bustBonus && !st.settings.comp && s.bjSide<=s.bjBet && s.bjSide<=s.stack){ s.stack -= s.bjSide; s.bust = {bet:s.bjSide}; }
    s.bjSide = 0;
    var x1 = Math.max(0, s.pp||0), x2 = Math.max(0, s.p3||0); s.ins = null; s.side = null; s.lastPp = x1; s.lastP3 = x2;
    if((x1 || x2) && x1+x2<=s.stack){ s.stack -= x1+x2; s.side = {pp:x1 ? {bet:x1, pay:0} : null, p3:x2 ? {bet:x2, pay:0} : null}; }
    s.pp = 0; s.p3 = 0;
    s.prog = null;
    if(s.progOn && progOk(st) && s.stack>=progPrice(st)){ var pp = progPrice(st); s.stack -= pp; progSeed(st); var add = Math.floor(pp*PROG_CUT); st.progPot += add; st.house = (st.house||0) + (pp - add); s.prog = {bet:pp, pay:0}; }
    s.hands=[]; for(var bx=0; bx<nb; bx++) s.hands.push({cards:[], bet:s.bjBet, done:false, doubled:false, split:false, result:null, payout:0, box:bx});
  });
  st.dealer={cards:[], hole:true};
  for(var r=0;r<2;r++){
    players.forEach(function(i){ st.seats[i].hands.forEach(function(hb){ hb.cards.push(bjDraw(st)); }); });
    st.dealer.cards.push(bjDraw(st, r===0));
  }
  players.forEach(function(i){ st.seats[i].hands.forEach(function(h){ if(isBJ(h.cards)){ h.done=true; h.bj=true; } }); });
  players.forEach(function(i){ var z = st.seats[i]; if(!z.prog) return; var hit = progHit(z.hands[0].cards); if(!hit) return;
    var pay = Math.floor((st.progPot||0)*hit.share); st.progPot -= pay; z.stack += pay; z.prog.pay = pay; z.prog.kind = hit.kind; z.stats.best = Math.max(z.stats.best, pay);
    st.lastProg = {round:st.round, seat:i, amount:pay, kind:hit.kind, at:now};
    logMsg(st, seatName(st,i)+' hits the progressive with '+hit.kind+' and wins '+fmt(pay)+'!'); progSeed(st); });
  players.forEach(function(i){ var z = st.seats[i]; if(!z.side) return; var c = z.hands[0].cards;
    [['pp', ppHit(c[0], c[1]), PP_PAY], ['p3', p3Hit(c[0], c[1], st.dealer.cards[0]), P3_PAY]].forEach(function(q){ var b = z.side[q[0]]; if(!b || !q[1]) return;
      b.kind = q[1]; b.mult = q[2][q[1]]; b.pay = b.bet*(1+b.mult); z.stack += b.pay; z.stats.best = Math.max(z.stats.best, b.pay-b.bet);
      logMsg(st, seatName(st,i)+' hits '+(q[0]==='pp'?'Perfect Pairs':'21+3')+': '+SIDE_NAME[q[1]]+' pays '+b.mult+' to 1.'); }); });
  st.phase='playing'; st.dealtAt=now;
  logMsg(st, 'Round '+st.round+': dealer shows '+cardStr(st.dealer.cards[0])+'.');
  var up = cardVal(st.dealer.cards[0]);
  // the dealer shows an ace: anyone at the table may insure before the dealer looks at the other card
  if(up===11 && players.some(function(i){ var z = st.seats[i]; return !z.bot && !z.away && z.stack>=Math.floor(insBase(z)/2); })){
    st.phase='insure'; st.insureAt=now; st.turnId=(st.turnId||0)+1; st.turn={seat:-1,hand:0};
    return {state:st};
  }
  return bjPeek(st, now);
}
function insBase(s){ return (s.hands||[]).reduce(function(a,h){ return a+h.bet; }, 0); }
function bjCanInsure(st, i){ var s = st.seats[i]; return !!(st.phase==='insure' && s && s.hands && s.hands.length && !s.ins && !s.away && s.stack>=Math.floor(insBase(s)/2)); }
function bjInsure(st, i, yes, now){
  if(!bjCanInsure(st, i)) return {error:'No insurance right now.'};
  var s = st.seats[i], amt = yes ? Math.floor(insBase(s)/2) : 0;
  s.stack -= amt; s.ins = {bet:amt, pay:0}; s.timeouts = 0;
  if(amt) markAction(st,i,'Insurance',now);
  return st.seats.some(function(z, k){ return z && !z.bot && bjCanInsure(st, k); }) ? {state:st} : bjInsureEnd(st, now);
}
function bjInsureEnd(st, now){
  if(st.phase!=='insure') return {error:'No insurance right now.'};
  var bj = isBJ(st.dealer.cards);
  st.seats.forEach(function(s, i){ if(!s || !s.ins || !s.ins.bet) return; if(!bj){ logMsg(st, seatName(st,i)+' loses the insurance.'); return; } s.ins.pay = s.ins.bet*3; s.stack += s.ins.pay; logMsg(st, seatName(st,i)+'’s insurance pays 2 to 1.'); });
  st.phase='playing'; return bjPeek(st, now);
}
function bjPeek(st, now){
  var up = cardVal(st.dealer.cards[0]);
  if((up===11 || up===10) && isBJ(st.dealer.cards)){
    st.dealer.hole=false; st.rc += hiLo(st.dealer.cards[1]);
    logMsg(st, 'Dealer has Blackjack.');
    return {state:bjSettle(st, now)};
  }
  bjNextTurn(st, -1, now);
  return {state:st};
}
function bjNextTurn(st, fromSeat, now){
  // stay on the current seat if it has an unfinished hand
  for(var i=Math.max(0,fromSeat); i<st.seats.length; i++){
    var s = st.seats[i]; if(!s || !s.hands) continue;
    for(var h=0; h<s.hands.length; h++){
      if(!s.hands[h].done){ st.turn={seat:i, hand:h}; st.turnStartedAt=now; st.turnId=(st.turnId||0)+1; return; }
    }
  }
  st.turn={seat:-1,hand:0}; st.turnId=(st.turnId||0)+1;
  st.phase='dealer'; st.dealer.hole=false; st.rc += hiLo(st.dealer.cards[1]); st.dealerStepAt=now;
  logMsg(st, 'Dealer turns over '+cardStr(st.dealer.cards[1])+' ('+bjValue(st.dealer.cards).total+').');
}
function boxHands(s, h){ var b = h.box||0; return s.hands.filter(function(x){ return (x.box||0)===b; }).length; }
function bjLegal(st, i){
  if(st.phase!=='playing' || st.turn.seat!==i) return null;
  var s = st.seats[i], h = s.hands[st.turn.hand]; if(!h || h.done) return null;
  var two = h.cards.length===2;
  // idea #90: with the host's resplit-aces rule, a split ace that catches another ace may split again (up to 4 hands); it can't be hit
  if(h.rsaOpen) return {hit:false, stand:true, double:false, split: boxHands(s, h)<4 && s.stack>=h.bet};
  return {
    hit:true, stand:true, surr: two && !h.split && s.hands.length===1,
    double: two && s.stack>=h.bet && !h.splitAces,
    split: two && cardVal(h.cards[0])===cardVal(h.cards[1]) && boxHands(s, h)<4 && s.stack>=h.bet && !h.splitAces
  };
}
function bjAct(st, i, type, now){
  var L = bjLegal(st, i); if(!L) return {error:'Not your turn.'};
  var s = st.seats[i], hi = st.turn.hand, h = s.hands[hi];
  if(h.rsaOpen && type!=='split'){ h.rsaOpen=false; h.done=true; markAction(st,i,'Stand '+bjValue(h.cards).total,now); s.timeouts=0; bjNextTurn(st, i, now); return {state:st}; }
  if(type==='hit'){
    h.cards.push(bjDraw(st));
    var v = bjValue(h.cards).total;
    markAction(st,i,'Hit',now);
    if(v>21){ h.done=true; h.result='bust'; markAction(st,i,'Bust',now); logMsg(st, seatName(st,i)+' busts with '+v+'.'); }
    else if(st.settings.charlie && h.cards.length>=6){ h.done=true; h.charlie=true; markAction(st,i,'6-Card Charlie',now); logMsg(st, seatName(st,i)+' has a 6-Card Charlie ('+v+').'); }
    else if(v===21) h.done=true;
  } else if(type==='stand'){
    h.done=true; markAction(st,i,'Stand '+bjValue(h.cards).total,now);
  } else if(type==='double'){
    if(!L.double) return {error:'Can’t double now.'};
    s.stack -= h.bet; h.bet*=2; h.doubled=true; h.cards.push(bjDraw(st)); h.done=true;
    var dv = bjValue(h.cards).total; if(dv>21) h.result='bust';
    markAction(st,i,'Double → '+dv,now); logMsg(st, seatName(st,i)+' doubles to '+fmt(h.bet)+' and gets '+dv+'.');
  } else if(type==='surrender'){
    if(!L.surr) return {error:'You can only give up your first two cards.'};
    h.done=true; h.result='surr'; markAction(st,i,'Surrender',now); logMsg(st, seatName(st,i)+' surrenders and keeps half.');
  } else if(type==='split'){
    if(!L.split) return {error:'Can’t split now.'};
    s.stack -= h.bet;
    var aces = h.cards[0].r===14;
    var nh = {cards:[h.cards.pop()], bet:h.bet, done:false, doubled:false, split:true, result:null, payout:0, box:h.box||0};
    h.split = true;
    h.cards.push(bjDraw(st)); nh.cards.push(bjDraw(st));
    s.hands.splice(hi+1, 0, nh);
    if(h.rsaOpen){ h.rsaOpen=false; }
    if(aces){ h.splitAces=nh.splitAces=true; h.done=nh.done=true;
      if(st.settings.rsa && !st.settings.comp) [h,nh].forEach(function(x){ if(x.cards[1].r===14 && boxHands(s, x)<4){ x.done=false; x.rsaOpen=true; } }); }
    [h,nh].forEach(function(x){ if(!x.done && bjValue(x.cards).total===21) x.done=true; });
    markAction(st,i,'Split',now); logMsg(st, seatName(st,i)+' splits.');
  } else return {error:'Unknown action.'};
  s.timeouts=0;
  bjNextTurn(st, i, now);
  return {state:st};
}
function bjDealerStep(st, now){
  if(st.phase!=='dealer') return null;
  var anyLive = st.seats.some(function(s){ return s && ((s.hands && s.hands.some(function(h){ return h.result!=='bust' && h.result!=='surr' && !(h.bj); })) || (s.bust && s.bust.bet>0)); });
  var v = bjValue(st.dealer.cards);
  if(anyLive && (v.total<17 || (st.settings.h17 && v.total===17 && v.soft))){
    st.dealer.cards.push(bjDraw(st)); st.dealerStepAt=now;
    return st;
  }
  return bjSettle(st, now);
}
function bjSettle(st, now){
  var d = bjValue(st.dealer.cards).total, dbj = isBJ(st.dealer.cards) && st.dealer.cards.length===2;
  var summary = [];
  st.seats.forEach(function(s,i){
    if(!s || !s.hands || !s.hands.length) return;
    var net = 0;
    s.hands.forEach(function(h){
      var v = bjValue(h.cards).total, pbj = h.bj && !h.split;
      if(h.result==='bust'){ h.payout=0; }
      else if(h.result==='surr'){ h.payout=Math.floor(h.bet/2); }
      else if(pbj && !dbj){ h.result='bj'; h.payout = h.bet + Math.floor(h.bet*1.5); }
      else if(pbj && dbj){ h.result='push'; h.payout=h.bet; }
      else if(dbj){ h.result='lose'; h.payout=0; }
      else if(h.charlie){ h.result='win'; h.payout=h.bet*2; }
      else if(d>21 || v>d){ h.result='win'; h.payout=h.bet*2; }
      else if(v===d){ h.result='push'; h.payout=h.bet; }
      else { h.result='lose'; h.payout=0; }
      s.stack += h.payout; net += h.payout - h.bet;
    });
    if(s.bust && s.bust.bet>0){
      var bn = st.dealer.cards.length, bm = (!dbj && d>21) ? bustMult(st, bn) : 0, bp = bm ? s.bust.bet*(1+bm) : 0;
      s.bust.cards = bn; s.bust.mult = bm; s.bust.pay = bp; s.stack += bp; net += bp - s.bust.bet;
      if(bm) logMsg(st, seatName(st,i)+'’s Bust bonus pays '+bm+' to 1 (dealer busts with '+bn+' cards).');
    }
    [s.side && s.side.pp, s.side && s.side.p3, s.ins].forEach(function(b){ if(b) net += b.pay - b.bet; });   // already paid, still part of the round
    if(net>0){ s.stats.won++; s.stats.best=Math.max(s.stats.best, net); }
    // idea #92: winning rounds in a row (a push keeps the streak, a loss ends it)
    s.stats.streak = net>0 ? (s.stats.streak||0)+1 : net<0 ? 0 : (s.stats.streak||0);
    summary.push({seat:i, net:net});
    logMsg(st, seatName(st,i)+(net>0?' wins '+fmt(net):net<0?' loses '+fmt(-net):' pushes')+'.');
  });
  st.result = {id:st.round, dealer:d, dealerBJ:dbj, summary:summary};
  st.phase='settled'; st.resultAt=now; st.turn={seat:-1,hand:0}; st.dealer.hole=false;
  return st;
}
function bjTimeout(st, now){
  if(st.phase!=='playing') return null;
  var i = st.turn.seat, s = st.seats[i]; if(!s) return null;
  s.timeouts=(s.timeouts||0)+1; var tc=s.timeouts;
  var r = bjAct(st, i, 'stand', now); if(r.error) return null;
  if(tc>=2 && !s.bot){ s.away=true; logMsg(st, seatName(st,i)+' looks away — a bot is playing for them.'); } else s.timeouts=tc;
  return r.state;
}
/* basic strategy, multi-deck, dealer stands soft 17, double after split */
function bjBasic(cards, up, canDouble, canSplit){
  var u = cardVal(up); if(u===11) u = 11;
  var v = bjValue(cards), t = v.total;
  function D(alt){ return canDouble ? 'double' : alt; }
  if(canSplit && cards.length===2 && cardVal(cards[0])===cardVal(cards[1])){
    var p = cardVal(cards[0]);
    if(p===11 || p===8) return 'split';
    if(p===9 && [7,10,11].indexOf(u)<0) return 'split';
    if((p===7 || p===3 || p===2) && u<=7) return 'split';
    if(p===6 && u<=6) return 'split';
    if(p===4 && (u===5||u===6)) return 'split';
  }
  if(v.soft && cards.length>=2){
    if(t>=20) return 'stand';
    if(t===19) return u===6 ? D('stand') : 'stand';
    if(t===18){ if(u<=6) return D('stand'); if(u<=8) return 'stand'; return 'hit'; }
    if(t===17) return (u>=3&&u<=6) ? D('hit') : 'hit';
    if(t===16||t===15) return (u>=4&&u<=6) ? D('hit') : 'hit';
    if(t===14||t===13) return (u>=5&&u<=6) ? D('hit') : 'hit';
  }
  if(t>=17) return 'stand';
  if(t>=13) return u<=6 ? 'stand' : 'hit';
  if(t===12) return (u>=4&&u<=6) ? 'stand' : 'hit';
  if(t===11) return u<=10 ? D('hit') : 'hit';
  if(t===10) return u<=9 ? D('hit') : 'hit';
  if(t===9) return (u>=3&&u<=6) ? D('hit') : 'hit';
  return 'hit';
}

// late surrender, six decks, dealer stands on soft 17: hard 16 against 9, 10, ace and hard 15 against 10
function bjGiveUp(cards, up){ var v = bjValue(cards), u = cardVal(up); return cards.length===2 && !v.soft && cardVal(cards[0])!==8 && ((v.total===16 && u>=9) || (v.total===15 && u===10)); }
/* bot move at blackjack: experts play perfect basic strategy, regulars slip now and then, beginners play "never bust" */
function bjBotMove(st, i, rnd){
  rnd = rnd || Math.random;
  var s = st.seats[i], Lg = bjLegal(st, i); if(!Lg) return null;
  var h = s.hands[st.turn.hand], up = st.dealer.cards[0];
  var best = bjBasic(h.cards, up, Lg.double, Lg.split), sk = skillOf(st, s);
  if(sk==='expert') return Lg.surr && bjGiveUp(h.cards, up) ? 'surrender' : best;
  var v = bjValue(h.cards);
  if(sk==='regular') return rnd()<0.06 ? (v.total>=12 && v.total<=16 ? (best==='hit'?'stand':'hit') : best) : best;
  // beginner: never doubles soft hands, rarely splits, stands on any 12+ when scared, hits soft 18 vs anything
  if(rnd()<0.75){
    if(Lg.split && h.cards.length===2 && cardVal(h.cards[0])===cardVal(h.cards[1])) return (cardVal(h.cards[0])===11 && rnd()<0.6) ? 'split' : (v.total>=12?'stand':'hit');
    if(v.soft) return v.total>=19 ? 'stand' : 'hit';
    if(v.total===11 && Lg.double && rnd()<0.5) return 'double';
    return v.total>=12 ? 'stand' : 'hit';
  }
  return best;
}

/* ================= IN-BETWEEN (Acey Deucey), house-backed =================
   On your turn you get two face-up "posts". Bet anything from the table minimum up to your whole stack that the next card lands
   strictly between them. The house pays the odds shown, worked out from the cards left in the deck (fair odds less 5%,
   at most 15 to 1), so a tight gap pays big and a wide gap pays small. Outside: you lose the bet.
   Hit a post: you lose the bet and pay the same again into the JACKPOT.
   A pair of posts deals a free third card: make three of a kind and you win the whole jackpot.
   Posts right next to each other (like 6-7) can't win, so the turn passes. Everyone antes into the jackpot once a round.
   Aces are high. One deck, reshuffled only before the posts are dealt. */
var IB_SEATS = 6, IB_EDGE = 0.05, IB_CAP = 15, IB_MAXX = 50, IB_SEEDX = 20;
function ibActive(st){ return idxs(st).filter(function(i){ var s=st.seats[i]; return s && !s.sittingOut && !s.away && s.stack>0; }); }
function ibFresh(st){ st.deck = shuffle(buildDeck(1)); logMsg(st, 'Fresh deck shuffled.'); }
// the deck is only ever reshuffled before the two posts are dealt, so the middle card always comes from the same deck the odds were shown for
function ibDraw(st){ if(!st.deck || !st.deck.length) ibFresh(st); return st.deck.pop(); }
function ibSeed(st){ var a = st.settings.ante||10; if((st.pot||0) < a*IB_SEEDX){ st.house = (st.house||0) - (a*IB_SEEDX - (st.pot||0)); st.pot = a*IB_SEEDX; } }
// idea #83: host rule anteUp doubles the ante every 10 rounds, up to 8 times the starting ante (casual tables only)
var IB_ANTE_EVERY = 10, IB_ANTE_CAPX = 8;
function ibAnteNow(st){ var a = st.settings.ante||10; if(!st.settings.anteUp || st.settings.comp) return a; return a*Math.min(IB_ANTE_CAPX, Math.pow(2, Math.floor(Math.max(0,(st.round||1)-1)/IB_ANTE_EVERY))); }
function ibAnte(st){
  var a = ibAnteNow(st), n=0, paid=[];
  if(a !== (st.ibAnteWas||st.settings.ante||10) && st.settings.anteUp) logMsg(st, 'Round '+(st.round||1)+': the ante goes up to '+fmt(a)+'.');
  st.ibAnteWas = a;
  st.seats.forEach(function(s, i){
    if(!s || s.sittingOut) return;
    if(s.stack < a){ if(!s.bot){ s.sittingOut = true; logMsg(st, seatName(st,i)+' is out of chips for the ante.'); } return; }
    s.stack -= a; st.pot += a; n++; paid.push(i); markAction(st, i, 'Ante '+fmt(a));
  });
  st.ibAnteBy = paid;
  st.anteRound = (st.anteRound||0)+1;
  logMsg(st, 'Everyone antes '+fmt(a)+' into the jackpot. Jackpot '+fmt(st.pot)+'.');
  return n;
}
// hand the pot back to whoever is still in (used when an ante leaves fewer than two players)
function ibRefund(st){ var act = (st.ibAnteBy||[]).filter(function(i){ return st.seats[i]; }); if(!act.length) act = ibActive(st); if(!act.length || !(st.pot>0)) return; var each = Math.floor(st.pot/act.length), rest = st.pot - each*act.length; act.forEach(function(i, k){ st.seats[i].stack += each + (k===0?rest:0); }); st.pot = 0; }
function ibStart(st, now){
  if(st.phase!=='lobby') return {error:'Already started.'};
  applySeatChanges(st, now);
  if(ibActive(st).length<2) return {error:'In-Between needs at least two players.'};
  // #28 #29: only start when two players can actually cover the ante, so the first turn never goes to nobody
  if(ibActive(st).filter(function(i){ return st.seats[i].stack >= ibAnteNow(st); }).length<2) return {error:'In-Between needs at least two players who can cover the ante.'};
  st.pot = st.pot||0; st.round = 1; st.handNumber = 0; st.dealerSeat = -1; st.ibAnteWas = 0; st.survivor = null;
  ibSeed(st); ibAnte(st);
  ibTurn(st, ibActive(st)[0], now);
  return {state:st};
}
function ibTurn(st, i, now){
  var s = st.seats[i];
  if(!st.deck || st.deck.length<3) ibFresh(st);
  var a = ibDraw(st), b = ibDraw(st);
  if(a.r > b.r){ var t=a; a=b; b=t; }
  st.handNumber = (st.handNumber||0)+1; st.turnId = (st.turnId||0)+1; st.turnStartedAt = now;
  st.ib = {seat:i, lo:a, hi:b, mid:null, bet:0, outcome:null, paid:0, at:now};
  st.phase = 'turn';
  s.stats.hands++;
  if(a.r===b.r){
    // free shot at the jackpot: the third card has to make three of a kind
    var c = ibDraw(st); st.ib.mid = c; st.phase='reveal';
    if(c.r===a.r){
      var jp = st.pot; s.stack += jp; st.pot = 0; st.ib.outcome='jackpot'; st.ib.paid=jp; s.stats.won++; s.stats.best=Math.max(s.stats.best, jp);
      st.lastJackpot = {n:st.handNumber, seat:i, amount:jp, at:now};
      markAction(st, i, 'JACKPOT +'+fmt(jp), now); logMsg(st, seatName(st,i)+' makes three '+RANK_LABEL[a.r]+'s and wins the '+fmt(jp)+' JACKPOT!');
      ibSeed(st);
    } else { st.ib.outcome='pair'; markAction(st, i, 'Pair', now); logMsg(st, seatName(st,i)+' gets a pair of '+RANK_LABEL[a.r]+'s, draws '+cardStr(c)+': no jackpot this time.'); }
  } else if(b.r - a.r === 1){
    st.ib.outcome='close'; st.phase='reveal';
    markAction(st, i, 'No gap', now); logMsg(st, seatName(st,i)+' gets '+cardStr(a)+' and '+cardStr(b)+': no card fits between, turn passes.');
  }
}
function ibOdds(st){
  // chances for the third card given what is left in the deck (a player could count it, so this is fair), and what a win pays
  var ib = st.ib; if(!ib) return null;
  var left = (st.deck||[]).filter(function(c){ return c && c.r; }), n = left.length, win=0, post=0;
  left.forEach(function(c){ if(c.r>ib.lo.r && c.r<ib.hi.r) win++; else if(c.r===ib.lo.r || c.r===ib.hi.r) post++; });
  if(!n){ var gap = ib.hi.r-ib.lo.r-1; win = gap*4; post = 6; n = 50; }
  var mercy = !!(st.settings && st.settings.mercy);   // host's mercy rule: a post costs the bet once, so the odds are a little lower
  var fair = win ? (n - win + (mercy ? 0 : post))/win : 0;   // pays this many to 1 for an even game (a post costs double unless mercy)
  var pays = win ? Math.max(0.1, Math.min(IB_CAP, Math.floor(fair*(1-IB_EDGE)*20)/20)) : 0;
  return {win:win/n, post:post/n, lose:(n-win-post)/n, pays:pays};
}
function ibLegal(st, i){
  if(st.phase!=='turn' || !st.ib || st.ib.seat!==i) return null;
  var s = st.seats[i], a = st.settings.ante||10, o = ibOdds(st);
  var max = s.stack;   // no table maximum (Kason: no max bets); the house edge is priced into every bet
  return {min:Math.min(a, max), max:max, canBet:max>0 && o.pays>0, pays:o.pays};
}
function ibAct(st, i, type, amount, now){
  var Lg = ibLegal(st, i); if(!Lg) return {error:'Not your turn.'};
  var s = st.seats[i], ib = st.ib;
  s.timeouts = 0;
  if(type==='pass' || !Lg.canBet){
    ib.outcome='pass'; st.phase='reveal'; ib.at=now; markAction(st, i, 'Pass', now); logMsg(st, seatName(st,i)+' passes.');
    return {state:st};
  }
  amount = Math.round(+amount||0); if(!isFinite(amount)) amount = 0;
  if(amount < Lg.min) return {error:'Minimum bet is '+fmt(Lg.min)+'.'};
  if(amount > Lg.max) return {error:'You can bet up to '+fmt(Lg.max)+'.'};
  ib.bet = amount; ib.pays = Lg.pays; s.stack -= amount;
  var c = ibDraw(st); ib.mid = c; ib.at = now; st.phase='reveal';
  if(c.r>ib.lo.r && c.r<ib.hi.r){
    var w = Math.floor(amount*Lg.pays);
    s.stack += amount + w; st.house = (st.house||0) - w; ib.outcome='win'; ib.paid=w;
    s.stats.won++; s.stats.best=Math.max(s.stats.best, w);
    markAction(st, i, 'Win +'+fmt(w), now); logMsg(st, seatName(st,i)+' bets '+fmt(amount)+' at '+Lg.pays+' to 1, draws '+cardStr(c)+' and wins '+fmt(w)+'.');
  } else if(c.r===ib.lo.r || c.r===ib.hi.r){
    var extra = (st.settings && st.settings.mercy) ? 0 : Math.min(amount, s.stack); s.stack -= extra; st.house = (st.house||0) + amount; st.pot += extra; ib.outcome='post'; ib.paid=-(amount+extra);
    markAction(st, i, 'Post −'+fmt(amount+extra), now); logMsg(st, seatName(st,i)+' bets '+fmt(amount)+', hits the post with '+cardStr(c)+(extra ? ' and pays '+fmt(extra)+' more into the jackpot.' : ' (mercy rule: no extra).'));
  } else {
    st.house = (st.house||0) + amount; ib.outcome='lose'; ib.paid=-amount;
    markAction(st, i, 'Lose −'+fmt(amount), now); logMsg(st, seatName(st,i)+' bets '+fmt(amount)+', draws '+cardStr(c)+' and loses.');
  }
  return {state:st};
}
// idea #81: after a between-card win, the winner may risk the winnings on a red/black flip from a fresh deck (exactly 50/50).
// Host rule doubleUp, casual tables only. pick is 'red', 'black' or 'keep'. One flip per win.
function ibDoubleOk(st, i){
  var ib = st.ib; if(st.phase!=='reveal' || !ib || ib.seat!==i || ib.outcome!=='win' || ib.dbl) return false;
  if(!st.settings || !st.settings.doubleUp || st.settings.comp) return false;
  var s = st.seats[i]; return !!(s && ib.paid>0 && s.stack>=ib.paid);
}
function ibDouble(st, i, pick, now, rnd){
  if(!ibDoubleOk(st, i)) return {error:'Double or nothing is not open right now.'};
  if(pick!=='red' && pick!=='black' && pick!=='keep') return {error:'Pick red or black.'};
  var ib = st.ib, s = st.seats[i], w = ib.paid;
  if(pick==='keep'){ ib.dbl = {pick:'keep'}; logMsg(st, seatName(st,i)+' keeps the '+fmt(w)+'.'); return {state:st}; }
  rnd = rnd || Math.random;
  var c = {r:2+Math.floor(rnd()*13), s:SUITS[Math.floor(rnd()*4)]}, red = (c.s==='h' || c.s==='d'), won = (pick==='red')===red;
  if(won){ s.stack += w; st.house = (st.house||0) - w; ib.paid = w*2; s.stats.best = Math.max(s.stats.best, ib.paid); markAction(st, i, 'Double +'+fmt(w*2), now); }
  else { s.stack -= w; st.house = (st.house||0) + w; ib.paid = 0; markAction(st, i, 'Double lost', now); }
  ib.dbl = {pick:pick, card:c, won:won, amt:w, at:now};
  logMsg(st, seatName(st,i)+' risks '+fmt(w)+' on '+pick+', flips '+cardStr(c)+(won ? ' and doubles it to '+fmt(w*2)+'.' : ' and loses it.'));
  return {state:st};
}
// idea #181: head-to-head. From a finished Hold'em hand, how many chips 'me' won from or lost to each other human who was dealt in.
// Each winner is taken to have won a fair share of every player's money in the pot, so the deltas add up to my own result.
function h2hDelta(st, me){
  var R = st.result, M = st.seats[me]; if(st.game!=='poker' || !R || !M) return null;
  var pot = 0, won = {};
  st.seats.forEach(function(s){ if(s) pot += s.contributed||0; });
  (R.winners||[]).forEach(function(w){ won[w.seat] = (won[w.seat]||0) + (w.amount||0); });
  if(!(pot>0) || !((M.contributed||0)>0)) return null;
  var out = {};
  st.seats.forEach(function(s, j){
    if(!s || j===me || s.bot || !((s.contributed||0)>0)) return;
    var d = (s.contributed*(won[me]||0) - M.contributed*(won[j]||0))/pot;
    out[s.id] = {name:s.name, net:Math.round(d)};
  });
  return out;
}
// idea #80: survival. With re-buys off, the last player who can still ante takes whatever is left in the jackpot.
function ibSurvive(st){
  if(st.settings.rebuys!==false || st.settings.comp || !(st.pot>0)) return null;
  var a = ibAnteNow(st), seated = idxs(st).filter(function(i){ return st.seats[i]; });
  var alive = seated.filter(function(i){ return st.seats[i].stack >= a; });
  if(seated.length<2 || alive.length>1) return null;
  if(!alive.length){   // the ante went up and nobody can cover it: the biggest stack is the last one standing
    var top = Math.max.apply(null, seated.map(function(i){ return st.seats[i].stack; }));
    alive = seated.filter(function(i){ return st.seats[i].stack===top; });
    if(alive.length>1){   // a dead heat: the tied players split it
      var pot = st.pot, each = Math.floor(pot/alive.length);
      alive.forEach(function(i, k){ st.seats[i].stack += each + (k===0 ? pot - each*alive.length : 0); });
      st.pot = 0; st.survivor = {seat:alive[0], id:st.seats[alive[0]].id, ids:alive.map(function(i){ return st.seats[i].id; }), won:each, round:st.round||1};
      logMsg(st, 'Nobody can cover the ante. '+alive.map(function(i){ return seatName(st,i); }).join(' and ')+' tie on chips and split the '+fmt(pot)+' jackpot.');
      return st.survivor;
    }
  }
  var w = alive[0], won = st.pot;
  st.seats[w].stack += won; st.pot = 0; st.survivor = {seat:w, id:st.seats[w].id, ids:[st.seats[w].id], won:won, round:st.round||1};
  logMsg(st, seatName(st,w)+' is the last one standing and takes the '+fmt(won)+' jackpot.');
  return st.survivor;
}
function ibNext(st, now){
  if(st.phase!=='reveal') return null;
  var from = st.ib ? st.ib.seat : -1;
  applySeatChanges(st, now);
  var act = ibActive(st);
  if(act.length<2){ st.phase='lobby'; st.ib=null; if(!ibSurvive(st)) logMsg(st, 'Waiting for more players.'); return st; }
  var nxt = act.filter(function(i){ return i>from; })[0];
  if(nxt==null){ nxt = act[0]; st.round = (st.round||0)+1; ibAnte(st); act = ibActive(st); if(act.indexOf(nxt)<0 || act.length<2){ if(act.length<2){ st.phase='lobby'; st.ib=null; ibSurvive(st); return st; } nxt = act[0]; } }
  ibSeed(st);
  ibTurn(st, nxt, now);
  return st;
}
function ibTimeout(st, now){
  if(st.phase!=='turn' || !st.ib) return null;
  var i = st.ib.seat, s = st.seats[i]; if(!s) return null;
  s.timeouts = (s.timeouts||0)+1; var tc = s.timeouts;
  ibAct(st, i, 'pass', 0, now);
  if(tc>=2 && !s.bot){ s.away=true; logMsg(st, seatName(st,i)+' looks away.'); } else s.timeouts = tc;
  return st;
}
/* bots: the house has a small edge on every bet, so bots play like people do: they like wide gaps and the odd long shot,
   size up when they feel good, and pass most tight gaps. Gamblers take more long shots. */
function ibBotDecide(st, i, rnd){
  rnd = rnd || Math.random;
  var Lg = ibLegal(st, i); if(!Lg || !Lg.canBet) return {type:'pass'};
  var s = st.seats[i], P = proOf(s), sk = skillOf(st, s), o = ibOdds(st);
  var wild = P ? ((P.x && P.x.bluff) || 1) : 1, unit = Math.max(1, st.settings.ante||10);
  var r = function(x){ return Math.max(Lg.min, Math.min(Lg.max, Math.round(x/unit)*unit || Lg.min)); };
  if(o.win >= 0.6) return {type:'bet', amount:r(unit*(2 + rnd()*6*(sk==='expert'?1.5:1)))};
  if(o.win >= 0.4) return rnd() < 0.75 ? {type:'bet', amount:r(unit*(1 + rnd()*3))} : {type:'pass'};
  if(rnd() < 0.12*wild + (sk==='beginner'?0.1:0)) return {type:'bet', amount:r(unit*(1 + rnd()*2))};   // a long shot for fun
  return {type:'pass'};
}

return {
  RAISE_CAP:RAISE_CAP, IB_SEATS:IB_SEATS, ibStart:ibStart, ibTurn:ibTurn, ibOdds:ibOdds, ibLegal:ibLegal, ibAct:ibAct, ibNext:ibNext, ibTimeout:ibTimeout, ibDouble:ibDouble, pollStart:pollStart, pollVote:pollVote, pollOpen:pollOpen, POLLS:POLLS, POLL_SECS:POLL_SECS, isBomb:isBomb, capOf:capOf, aofOn:aofOn, BOMB_X:BOMB_X, ibDoubleOk:ibDoubleOk, ibAnteNow:ibAnteNow, ibAnte:ibAnte, ibSurvive:ibSurvive, h2hDelta:h2hDelta, IB_ANTE_EVERY:IB_ANTE_EVERY, ibBotDecide:ibBotDecide, ibActive:ibActive,
  PROS:PROS, proOf:proOf, SKILLS:SKILLS, SKILL_P:SKILL_P, prePct:prePct, equityVsRanges:equityVsRanges, drawOuts:drawOuts, outsHelp:outsHelp, readOf:readOf, skillOf:skillOf, pickSkill:pickSkill, cycleSkill:cycleSkill, normLevel:normLevel, randInt:randInt, rand:rand, bjBotMove:bjBotMove,
  SUITS:SUITS, SUIT_SYMBOL:SUIT_SYMBOL, RANK_LABEL:RANK_LABEL, CATS:CATS, BOT_STYLES:BOT_STYLES,
  POKER_SEATS:POKER_SEATS, BJ_SEATS:BJ_SEATS,
  clamp:clamp, fmt:fmt, cardStr:cardStr, buildDeck:buildDeck, shuffle:shuffle, logMsg:logMsg, seatName:seatName,
  SNG:SNG, RANKS:RANKS, rankAt:rankAt, rankMove:rankMove, sngPool:sngPool, sngPrize:sngPrize, sngLeave:sngLeave, sngAlive:sngAlive, eval7:eval7, handVal:handVal, bestPair:bestPair, handFive:handFive, omahaPct:omahaPct, omahaOn:omahaOn, decode:decode, handName:handName, whyWins:whyWins, handCategory:handCategory, best5:best5, sameCard:sameCard,
  equityVsRandom:equityVsRandom, equityKnown:equityKnown,
  newSeat:newSeat, makeBot:makeBot, firstEmpty:firstEmpty, spreadEmpty:spreadEmpty, findSeatOf:findSeatOf, seatBusy:seatBusy,
  toHuman:toHuman, toBot:toBot, applySeatChanges:applySeatChanges, freshRoom:freshRoom,
  pokerStart:pokerStart, pokerAct:pokerAct, legal:legal, liveIdx:liveIdx, actIdx:actIdx, buildPots:buildPots,
  runoutStep:runoutStep, makeCustomBot:makeCustomBot, customStyle:customStyle, pokerTimeout:pokerTimeout, botDecide:botDecide, markAction:markAction,
  botBanter:botBanter, botSay:botSay, rotateBot:rotateBot, bjValue:bjValue, isBJ:isBJ, cardVal:cardVal, bjStartBetting:bjStartBetting, bjBet:bjBet, bjReady:bjReady,
  bjAllReady:bjAllReady, bjDeal:bjDeal, bjAct:bjAct, bjLegal:bjLegal, bjDealerStep:bjDealerStep,
  bjSettle:bjSettle, bjExtras:bjExtras, bjInsure:bjInsure, bjInsureEnd:bjInsureEnd, bjCanInsure:bjCanInsure, insBase:insBase, bjGiveUp:bjGiveUp, ppHit:ppHit, p3Hit:p3Hit, PP_PAY:PP_PAY, P3_PAY:P3_PAY, SIDE_NAME:SIDE_NAME, bjSide:bjSide, bjProg:bjProg, bjBoxes:bjBoxes, boxesOf:boxesOf, progHit:progHit, progPrice:progPrice, PROG_SEED:PROG_SEED, PROG_CUT:PROG_CUT, bustMult:bustMult, BUST_PAY_S17:BUST_PAY_S17, BUST_PAY_H17:BUST_PAY_H17, bjTimeout:bjTimeout, bjBotBet:bjBotBet, bjBasic:bjBasic, bjShuffle:bjShuffle
};
})();
if(typeof module!=='undefined') module.exports = FE;
