/* ---------- The coach (Dec 25): how to play, taught at the real table ----------
   The first time a player opens a game, one short line says what to do next and a gold arrow (tbCoach in src/chips3d.js) points at the real bet box or plate.
   Three steps: put chips down, press the button, how you win. It moves on by itself as the player plays, and never comes back once finished.
   "How to play" in the side panel starts it again.
   A game's entry: cell = the bet box to point at, bet = first line, pre = a bet is down but something else is needed, go = the button line,
   mid = lines while a round waits for a choice, win = how you win. steps = plain lines for games without a chip tray. */
var HOW = {
  roulette: { cell:'red', bet:'Drag a chip onto <b>RED</b>, or onto any number', go:'Press <b>SPIN</b> to roll the ball', win:'Red, black, odd and even pay <b>1 to 1</b>. A single number pays <b>35 to 1</b>.' },
  slots: { bet:'Drag chips onto <b>BET</b>', go:'Pull the lever or press <b>SPIN</b>', win:'Matching symbols across the middle pay. The rarer the symbol, the bigger the win.' },
  craps: { cell:'pass', bet:'Drag a chip onto the <b>PASS LINE</b>', go:'Press <b>ROLL</b>', win:'First roll: <b>7 or 11</b> wins, <b>2, 3 or 12</b> loses. Any other number is the point: roll it again before a 7 to win.' },
  war: { cell:'bet', bet:'Drag chips onto <b>BET</b>', go:'Press <b>DEAL</b>. You and the dealer get one card each', mid:'It’s a tie! <b>Go to war</b> by matching your bet, or give up half', win:'The higher card wins and pays <b>1 to 1</b>. Aces are high.' },
  reddog: { cell:'bet', bet:'Drag chips onto <b>BET</b>', go:'Press <b>DEAL</b> to get two cards', mid:'You win if the next card lands <b>between</b> these two. Raise on a wide gap, or stand', win:'A third card <b>between</b> the first two wins. Smaller gaps pay more, up to 5 to 1.' },
  tcp: { cell:'ante', bet:'Drag chips onto <b>ANTE</b>. PAIR PLUS is an extra bet on your own cards', go:'Press <b>DEAL</b> to get three cards', mid:'Good hand? Press <b>PLAY</b>. With less than Queen-6-4, press <b>FOLD</b>', win:'Beat the dealer’s three cards to win. The dealer needs a <b>Queen or better</b> to play.' },
  lir: { cell:'bet', bet:'Drag chips onto a bet circle. All three get the same', go:'Press <b>DEAL</b> to get three cards', mid:'Strong? <b>Let it ride</b>. Weak? <b>Pull back</b> one bet. Two more cards are coming', win:'Your three cards and the two shared ones make your hand. A pair of <b>tens or better</b> pays.' },
  uth: { cell:'ante', bet:'Drag chips onto <b>ANTE</b>. The Blind matches it', go:'Press <b>DEAL</b> to get two cards', mid:'Good cards? Bet now, because early bets are bigger. Not sure? <b>Check</b> and see more cards', win:'Best five cards out of seven beats the dealer. The Blind pays extra from a <b>straight</b> up.' },
  paigow: { cell:'bet', bet:'Drag chips onto <b>BET</b>', go:'Press <b>DEAL</b> to get seven cards', mid:'Tap <b>two cards</b> for the low hand, or let the house set it. The five-card hand has to be the stronger one', win:'Beat the dealer with <b>both</b> hands to win. Win only one and your bet comes back.' },
  pulltab: { cell:'10', bet:'Drop a chip on a ticket color to buy tabs', go:'Press <b>BUY</b>, then tear the tabs open', win:'Three of the same symbol in one window win the prize printed on the ticket.' },
  baccarat: { cell:'player', bet:'Drag chips onto <b>PLAYER</b>, <b>BANKER</b> or <b>TIE</b>', go:'Press <b>DEAL</b>. The cards play themselves', win:'The side closest to <b>9</b> wins. Tens and faces count 0. When a total passes 9, only its last digit counts.' },
  dragontiger: { cell:'dragon', bet:'Drag chips onto <b>DRAGON</b> or <b>TIGER</b>', go:'Press <b>DEAL</b>. Each side gets one card', win:'The higher card wins and pays <b>1 to 1</b>. Aces are low. On a tie you get half back.' },
  mstud: { cell:'bet', bet:'Drag chips onto <b>ANTE</b>', go:'Press <b>DEAL</b> to get two cards', mid:'Three shared cards come one at a time. Before each one, bet <b>1 to 3 times</b> your ante, or fold', win:'A pair of <b>jacks or better</b> pays on every bet you made. There is no dealer to beat.' },
  sicbo: { cell:'big', bet:'Drag chips onto <b>BIG</b>, <b>SMALL</b> or any box', go:'Press <b>ROLL</b> to shake the three dice', win:'Small is a total of <b>4 to 10</b>, Big is <b>11 to 17</b>. Both lose when all three dice match.' },
  six: { cell:'1', bet:'Drag chips onto a symbol', go:'Press <b>SPIN</b> and watch the wheel', win:'If the wheel stops on your symbol you win what it says. Rare symbols pay more.' },
  plinko: { cell:'bet', bet:'Drag chips onto <b>BET</b>', go:'Press <b>DROP</b> and watch it bounce', win:'Where the chip lands is what it pays. The <b>edges</b> pay the most and are the hardest to hit.' },
  keno: { cell:'bet', key:'ng:kplay', bet:'Drag chips onto <b>BET</b>', pre:'Now tap up to <b>10 numbers</b>, or press Quick pick', go:'Press <b>PLAY</b> to draw 20 balls', win:'The more of your numbers come up, the more you win.' },
  hilo: { cell:'bet', live:function(){ return !!NG.hilo.run; }, bet:'Drag chips onto <b>BET</b>', go:'Press the button to turn the first card', mid:'Will the next card be <b>higher or lower</b>? Every right guess grows your chips. <b>Cash out</b> any time', win:'One wrong guess ends the run, so cash out while you’re ahead.' },
  vpoker: { cell:'bet', bet:'Drag chips onto <b>BET</b>', go:'Press <b>DEAL</b> to get five cards', mid:'Tap the cards you want to <b>keep</b>, then press <b>DRAW</b> to swap the rest', win:'A pair of <b>jacks or better</b> wins. Better hands pay more, as the pay table shows.' },
  scratch: { cell:'lucky', bet:'Drop a chip on a ticket to buy it', go:'Press <b>BUY</b>, then rub the foil off with your mouse or finger', win:'Find the same prize <b>three times</b> to win it. About <b>1 ticket in 2.5</b> wins something.' },
  mines: { cell:'bet', live:function(){ return !!NG.mi.run; }, bet:'Drag chips onto <b>BET</b>', go:'Press <b>START</b>', mid:'Tap a stone tile. Each <b>gem</b> grows your chips and a <b>bomb</b> ends it. <b>Cash out</b> any time', win:'More bombs on the board means bigger pay for every gem.' },
  tower: { cell:'bet', live:function(){ return !!NG.tw.run; }, bet:'Drag chips onto <b>BET</b>', go:'Press <b>START</b>', mid:'Tap a <b>gold door</b> to climb a floor. A bad door ends it. <b>Cash out</b> any time', win:'Eight floors to the top, and every floor is worth more than the last.' },
  dice: { cell:'bet', bet:'Drag chips onto <b>BET</b>', go:'Slide the <b>gold arrow</b> to pick your odds, then press <b>ROLL</b>', win:'You win when the four dice land on your side of the arrow. Harder rolls pay more.' },
  claw: { cell:'bet', bet:'Drag chips onto <b>BET</b>', go:'Tap a toy to aim, then press <b>GRAB</b>', win:'Ducks pay 2, bears 4, robots 10, diamonds 50. Better toys slip more often.' },
  pusher: { cell:'bet', bet:'Drag chips onto <b>BET</b>. Each coin costs that much', go:'Press <b>DROP</b> to send a coin in', win:'Every coin that goes over the edge pays your bet back. The <b>gold bar</b> pays 20.' },
  bingo: { cell:'c0', bet:'Drop chips on a card to buy it. You can have three', win:'Your numbers get marked for you. <b>Five in a row</b> wins, and the sooner it comes, the more it pays.' },
  race: { quiet:function(){ return !NG.rc.st || NG.rc.st.phase!=='bet'; }, bet:'Drop a chip on the runner you like', win:'If your runner wins, you get paid the odds shown beside it. A new race starts every minute.' },
  crash: { steps:['Put chips on <b>BET</b> and press <b>Get on board</b> before launch', 'The number climbs with the rocket. Press <b>Cash out</b> to win your bet times that number', 'Wait too long and it <b>blows up</b> with your chips. Nobody knows when.'] },
  vslot: { bet:'Drag chips onto <b>BET</b>', go:'Press <b>SPIN</b>', steps:['Press <b>SPIN</b> to turn the five reels', 'Matching symbols from the <b>left</b> pay on 20 lines. Three scatters start free spins'] },
  show: { cell:'bet', bet:'Drag chips onto <b>BET</b> to take a seat', go:'Press the button to spin', mid:'Keep your number, or spin <b>once more</b> and add it on. Over 100 and you’re out', win:'The closest to <b>100</b> without going over wins 2.6 times the bet.' },
  duel: { cell:'bet', bet:'Drag chips onto <b>BET</b>', go:'Pick who to beat and start', win:'Move to aim, click to throw. Five darts each, highest total wins. The bullseye is <b>50</b>.' },
  tour: { cell:'bet', bet:'Drag chips onto <b>BET</b> to enter', go:'Press the button to take your seat', win:'Everyone gets <b>15 spins</b> and 45 seconds. The highest score wins 3 times the entry.' },
  liar: { steps:['Your three dice are open. Pick a number, then press <b>BID</b>: that many are on the whole table', 'Don\u2019t believe a bid? Press <b>LIAR</b>. Whoever is wrong loses a die'] },
  shoot: { steps:['Point at a target and click to shoot it', 'Hit <b>four in a row</b> and every hit counts double. Gold stars are worth <b>5</b>'] },
  roller: { steps:['Pull a ball back and let go to roll it up the ramp', 'The harder you pull, the farther it goes. The corner cups are worth <b>100</b>'] },
  hoops: { steps:['Pull a ball back and let go to shoot', 'You have <b>40 seconds</b>. Free to play, and your best score earns Pass XP'] },
  moles: { steps:['Hit every mole that pops up, as fast as you can', 'You have <b>30 seconds</b>. Free to play, and your best score earns Pass XP'] },
  pool: { steps:['Press <b>START</b> to rack the balls', '<b>Point</b> to aim, <b>pull back</b>, let go. The line shows the shot', 'Sink all your solids or stripes, then the <b>8</b>'],
    now: function(){ var P = window.FELT_CASINO && FELT_CASINO.arcs6 && FELT_CASINO.arcs6.pool, R = P && P.run; return !R ? 0 : R.g.shots < 1 && P.st==='aim' ? 1 : R.g.shots < 4 ? 2 : 3; } },
  air: { steps:['Move your mouse or finger to move the mallet', 'Knock the puck into the robot’s goal. Most goals in <b>one minute</b> wins'] },
  light: { steps:['Watch the light run around the ring', 'Press the button when it’s on the <b>gold</b> one. Ten rounds, and it gets faster'] },
  trophy: { steps:['Tap a trophy to see how to earn it', 'Gold ones are done. A <b>green ring</b> means chips are waiting: press <b>COLLECT</b>'] },
  stacker: { steps:['Click, tap or press Space to drop the chip', 'What hangs over gets cut off. <b>Three perfect drops</b> in a row grow it back'] },
  toss: { steps:['Drag back from the chip and let go to slide it', 'Watch the drift arrow. The inner ring is worth <b>100</b>'] },
  auction: { cell:'bid', bet:'Drop chips on the block to build your bid', go:'Press <b>BID</b>', win:'The top bid when the hammer falls keeps the treasure. If someone tops you, your chips come right back.' },
  bank: { steps:['Drop chips in the vault to save them', 'They earn interest <b>every day</b>, and you can take them out any time'] },
  stocks: { steps:['Tap a company, then drop chips to buy shares', 'If the price goes up, sell for more than you paid. Prices can go down too'] },
  sports: { wait:function(){ return MK.sb && MK.sb.phase!=='bet' && 'These games are playing now. You can bet on the <b>next ones</b> soon'; }, steps:['Drop chips on the team you think will win', 'Press <b>PLACE BET</b>. You get paid the odds shown if you’re right'] },
  blackjack: { steps:['Put chips in your circle, then wait for the deal', 'Get closer to <b>21</b> than the dealer without going over. Faces are 10, aces 1 or 11', '<b>Hit</b> takes a card, <b>Stand</b> keeps your hand. The dealer draws to 17', 'The small circles are extra bets on your first cards: <b>Pair</b> pays up to 25 to 1, <b>21+3</b> up to 100 to 1'] },
  poker: { steps:['You get two cards of your own. Five shared cards come out on the table', '<b>Check</b> or <b>call</b> to stay in, <b>raise</b> to bet more, <b>fold</b> to give up the hand', 'Best five cards wins the pot, or make everyone else fold'] },
  omaha: { steps:['You get <b>four</b> cards. Five shared cards come out on the table', 'Your hand is always <b>two of yours and three from the table</b>, never one or three', 'The biggest bet allowed is the size of the pot. Everyone hits more in Omaha, so wait for strong hands'] },
  sng: { steps:['Six players start with 1,500 tournament chips. They are only for this game', 'Blinds go up <b>every 4 hands</b>, so you can’t wait forever', 'Out of chips means out. <b>First and second get paid</b>, right into your bank'] },
  inbetween: { steps:['Two cards are turned over', 'Bet that the next card lands <b>between</b> them. The wider the gap, the safer the bet', 'Land on the same card as one of them and you lose <b>double</b>'] }
};
var CO = { g: null, stage: '', i: 0, on: false, go: null, had: false, sig: '', t: 0, force: false };
function coSeen(g){ try{ return localStorage.getItem('felt.how.'+g)==='1'; }catch(e){ return true; } }
function coDone(){ try{ localStorage.setItem('felt.how.'+CO.g, '1'); }catch(e){} CO.on = CO.force = false; coPaint(); }
function coGame(){   // the game on screen right now
  if(CP.modal) return CP.modal==='ng' ? NG.game : CP.modal;
  if(L && L.room && L.screen==='room' && mySeat(L.room) >= 0) return pvOf(L.room) || L.room.game;
  return null;
}
function coStart(g, force){ CO.g = g; CO.stage = 'bet'; CO.i = 0; CO.go = null; CO.had = CO.pressed = CO.ready = false; CO.t = 0; CO.force = !!force; CO.on = !!HOW[g] && (!!force || !coSeen(g)); }
function coTable(){ var C = window.FELT_CASINO; return CP.modal && C && C.chips && C.chips.on ? C.chips : null; }
// what to say and where to point; null while a round is playing out
function coStep(){
  var H = HOW[CO.g], T = coTable();
  if(H.quiet && CO.stage==='bet' && H.quiet()) return null;   // nothing to press right now: just watch
  if(H.wait && H.wait()) return { n: 1, of: H.steps.length, say: H.wait() };
  if(!T || !H.bet) { var S = H.steps || [H.bet, H.go, H.win].filter(Boolean); if(H.now){ var nw = H.now(); if(nw > CO.i) CO.i = nw; if(CO.i >= S.length){ coDone(); return null; } }
    else if(!CO.force && !document.hidden){ if(CO.ti !== CO.g+CO.i){ CO.ti = CO.g+CO.i; CO.tk = 0; } else if(++CO.tk > 40){ if(++CO.i >= S.length){ coDone(); return null; } } }   // about ten seconds each, then it moves on and gets out of the way
    return { n: CO.i+1, of: S.length, say: S[CO.i], next: CO.i < S.length-1 ? 'Next' : 'Got it' }; }
  var bets = T.info && T.info.bets, laid = false, k; for(k in bets) if(bets[k]) laid = true;
  var acts = T.actList, go = H.key ? (acts.indexOf(H.key) >= 0 ? H.key : null) : T.goKey, of = H.go ? 3 : 2;
  if(CO.stage==='bet' && laid){ CO.stage = H.go ? 'go' : 'win'; CO.ready = !CO.had; }
  CO.had = true;
  if(CO.stage==='go'){
    if(go && !CO.go && laid) CO.go = go;
    if(!laid && !acts.length && !CO.pressed && !NG.busy && !T.busy){ if(++CO.t > 6){ CO.stage = 'bet'; CO.go = null; CO.t = 0; } } else CO.t = 0;
    if(CO.pressed || (CO.go && acts.indexOf(CO.go) < 0 && (acts.length || CO.go.indexOf(':') < 0))) { CO.stage = 'play'; CO.t = 0; }
  }
  if(CO.stage==='play' || CO.stage==='win'){
    if(H.mid && !NG.busy && (H.live ? H.live() : acts.length && acts.indexOf(CO.go) < 0 && CO.go)){ CO.t = 0; CO.stage = 'play'; return { n: 2, of: of, say: H.mid }; }
    if(CO.stage==='play') if(T.busy || NG.busy || ++CO.t < 3) return null;
    CO.stage = 'win';
  }
  if(CO.stage==='bet') return { n: 1, of: of, say: H.bet, at: H.cell && T.cellKeys.indexOf(H.cell) >= 0 ? H.cell : T.cellKeys[0] };
  if(CO.stage==='go') return H.pre && !go ? { n: 1, of: of, say: H.pre } : { n: 2, of: of, say: (CO.ready ? 'Your bet is down already. ' : '')+H.go, at: go };
  if(!CO.force && !document.hidden){ if(CO.ti !== CO.g+'win'){ CO.ti = CO.g+'win'; CO.tk = 0; } else if(++CO.tk > 48){ coDone(); return null; } }
  return { n: of, of: of, say: H.win, next: 'Got it' };
}
function coPaint(){
  var el = $('coBar'), g = coGame(), T = coTable();
  if(g!==CO.g || (!g && CO.on)) { if(el) el.remove(); el = null; CO.sig = ''; coStart(g, false); document.documentElement.classList.remove('cprules'); }
  var first = document.getElementById('fnBar'),   /* the first-night guide is talking: the arrow still points, the line waits */
     st = CO.on && !(CP.modal && !document.querySelector('#cmodal .box')) ? coStep() : null;
  if(T && T.coach) T.coach(st && st.at || null);
  document.documentElement.classList.toggle('coteach', !!(st && T && (st.at || st.n < st.of)));   // one teacher at a time: the long explanation in the panel waits until you have made your first bet
  if(!st || !st.say || (first && !CO.force)){ if(el) el.remove(); CO.sig = ''; return; }
  var h = '<i>'+st.n+'/'+st.of+'</i><span>'+st.say+'</span>'+(st.next ? '<button data-co="next">'+st.next+'</button>' : '<button data-co="x" aria-label="Skip how to play">×</button>');
  if(!el){ el = document.createElement('div'); el.id = 'coBar'; el.setAttribute('role', 'status'); document.body.appendChild(el); CO.sig = ''; }
  var bx = CP.modal && document.querySelector('#cmodal .box'), r = bx && bx.getBoundingClientRect(), side = r && r.left > 220;   // beside the side panel, never under it
  var gx = side && window.FELT_CASINO && FELT_CASINO.midX ? FELT_CASINO.midX() : 0, hw = el.offsetWidth/2 || 200;   // over the middle of the game, but never under the panel
  el.style.left = side ? Math.round(Math.max(r.left/2, Math.min(gx, r.left - 12 - hw)))+'px' : ''; el.style.maxWidth = side ? Math.min(560, Math.round(r.left-24))+'px' : '';
  if(h!==CO.sig){ CO.sig = h; el.innerHTML = h; }
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-co],[data-how],#cmodal [data-ng],#cmodal [data-c]'); if(!t) return;
  if(t.hasAttribute('data-how')){ e.stopPropagation(); var open = document.documentElement.classList.toggle('cprules'); if(open) coStart(coGame(), true); else if(CO.force) coDone(); coPaint(); if(coTable()) cRenderModal(); return; }
  if(t.hasAttribute('data-co')){ e.stopPropagation(); if(t.getAttribute('data-co')==='x') return coDone(); var H = HOW[CO.g], S = H.steps || [H.bet, H.go, H.win].filter(Boolean); if((!coTable() || !H.bet) && CO.i < S.length-1){ CO.i++; coPaint(); } else coDone(); return; }
  var k = t.hasAttribute('data-ng') ? 'ng:'+t.getAttribute('data-ng') : 'c:'+t.getAttribute('data-c'); if(CO.on && CO.stage==='go' && k===CO.go) CO.pressed = true;
}, true);
window.FELT_COACH = { get st(){ return { g: CO.g, on: CO.on, stage: CO.stage, go: CO.go }; }, HOW: HOW };   // read-only test hook
setInterval(coPaint, 250);
