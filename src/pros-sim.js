var FE=require('/home/user/felt-web/src/engine.js'); var t=0; function now(){return t+=1000;}
function run(H, lineup){
  var st=FE.freshRoom('poker','PRO','x',null,{startingStack:1000,smallBlind:5,bigBlind:10,botRebuy:true,botLevel:'regular'},now()); st.seats[0]=null;
  lineup.forEach((k,j)=>{ st.seats[j]= FE.PROS.some(p=>p.key===k) ? FE.makeBot(st,now(),null,k) : FE.makeBot(st,now(),k); });
  var net={}, vp={}, hands={}, ag={}, pas={}, bl={}, illegal=0;
  for(var h=0;h<H;h++){ st=FE.pokerStart(st,now()).state; var ss=st.seats.map(s=>s?s.stack+s.contributed:0); var vpd={};
    var n=0; while(st.phase==='hand'&&n++<400){ if(st.runout){st=FE.runoutStep(st,now());continue;} var i=st.turnSeat, s=st.seats[i], k=s.pro||s.skill; var L=FE.legal(st,i); var d=FE.botDecide(st,i);
      if(st.bettingRound==='preflop' && (d.type==='call'&&!L.canCheck || d.type==='raise'||d.type==='bet'||d.type==='allin')) vpd[k+i]=k;
      if(st.bettingRound!=='preflop'){ if(d.type==='raise'||d.type==='bet'||d.type==='allin') ag[k]=(ag[k]||0)+1; else if(d.type==='call'&&!L.canCheck) pas[k]=(pas[k]||0)+1; }
      var r=FE.pokerAct(st,i,d.type,d.amount,now()); if(r.error){illegal++; r=FE.pokerAct(st,i,L.canCheck?'check':'fold',0,now());} st=r.state; }
    Object.values(vpd).forEach(k=>vp[k]=(vp[k]||0)+1);
    st.seats.forEach((s,j)=>{ if(s){ var k=s.pro||s.skill; net[k]=(net[k]||0)+s.stack-ss[j]; hands[k]=(hands[k]||0)+1; } }); }
  var out={}; Object.keys(net).forEach(k=>out[k]={bb100:+(net[k]/hands[k]*100/10).toFixed(0), vpip:Math.round((vp[k]||0)/hands[k]*100)+'%', af:((ag[k]||0)/Math.max(1,pas[k]||0)).toFixed(1)});
  out.illegal=illegal; return out;
}
var which=process.argv[2];
if(which==='pros') console.log(JSON.stringify(run(+process.argv[3]||3000, ['showman','grinder','maniac','professor','trapper','sheriff'])));
else console.log(JSON.stringify(run(+process.argv[3]||3000, ['professor','showman','sheriff','regular','regular','beginner'])));
