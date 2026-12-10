// Measures each signature bot's style stats (VPIP, PFR, aggression factor, bet size, results).
var FE=require('./engine.js'); var t=0; function now(){return t+=1000;}
function run(H, lineup){
  var st=FE.freshRoom('poker','PRO','x',null,{startingStack:1000,smallBlind:5,bigBlind:10,botRebuy:true,botLevel:'regular'},now()); st.seats[0]=null;
  lineup.forEach((k,j)=>{ st.seats[j]= FE.PROS.some(p=>p.key===k) ? FE.makeBot(st,now(),null,k) : FE.makeBot(st,now(),k); });
  var S={}, illegal=0; function g(k){ return S[k]||(S[k]={h:0,vp:0,pf:0,ag:0,pc:0,net:0,open:0,openN:0,bs:0,bsN:0,wtsd:0,sawF:0}); }
  for(var h=0;h<H;h++){ st=FE.pokerStart(st,now()).state; var ss=st.seats.map(s=>s?s.stack+s.contributed:0); var vpd={}, pfd={}, saw={};
    var n=0; while(st.phase==='hand'&&n++<400){ if(st.runout){st=FE.runoutStep(st,now());continue;} var i=st.turnSeat, s=st.seats[i], k=s.pro||s.skill, G=g(k); var L=FE.legal(st,i); var d=FE.botDecide(st,i);
      var agg = d.type==='raise'||d.type==='bet'||d.type==='allin', call = d.type==='call'&&!L.canCheck;
      if(st.bettingRound==='preflop'){ if(agg||call) vpd[i]=k; if(agg) pfd[i]=k; if(agg && st.currentBet<=10 && d.type!=='allin'){ G.open+=d.amount/10; G.openN++; } }
      else { saw[i]=k; if(agg){ G.ag++; if(d.type!=='allin'){ G.bs+=(d.amount-st.currentBet)/Math.max(1,st.pot); G.bsN++; } } else if(call) G.pc++; }
      var r=FE.pokerAct(st,i,d.type,d.amount,now()); if(r.error){illegal++; r=FE.pokerAct(st,i,L.canCheck?'check':'fold',0,now());} st=r.state; }
    Object.values(vpd).forEach(k=>g(k).vp++); Object.values(pfd).forEach(k=>g(k).pf++);
    Object.keys(saw).forEach(i=>{ var k=saw[i]; g(k).sawF++; if(st.result && st.result.revealed.some(r=>r.seat==+i)) g(k).wtsd++; });
    st.seats.forEach((s,j)=>{ if(s){ var G=g(s.pro||s.skill); G.net+=s.stack-ss[j]; G.h++; } }); }
  var out={}; Object.keys(S).forEach(k=>{ var G=S[k]; out[k]={vpip:Math.round(G.vp/G.h*100), pfr:Math.round(G.pf/G.h*100), af:+(G.ag/Math.max(1,G.pc)).toFixed(1), openX:+(G.open/Math.max(1,G.openN)).toFixed(1), betPot:Math.round(G.bs/Math.max(1,G.bsN)*100), wtsd:Math.round(G.wtsd/Math.max(1,G.sawF)*100), bb100:Math.round(G.net/G.h*10)}; });
  out.illegal=illegal; return out;
}
var lineups = {pros:['showman','grinder','maniac','professor','trapper','sheriff'], mix:['professor','showman','sheriff','regular','regular','beginner'], ch:['mason','arthur','wizard','bully','regular','expert'], ch2:['mason','arthur','grinder','professor','highroller','beginner'], hr:['highroller','grinder','professor','regular','expert','beginner'], hr2:['highroller','showman','sheriff','trapper','regular','regular'], mix2:['grinder','maniac','trapper','regular','expert','beginner']};
console.log(JSON.stringify(run(+process.argv[3]||3000, lineups[process.argv[2]||'pros'])));
