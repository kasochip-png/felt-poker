// The coach (src/coach-ui.js): opens games, follows its steps and prints what it says. node e2e/coach.js mines,war OUT 1 [URL]; PHONE=1 for a phone
const {chromium}=require('playwright'),fs=require('fs');const list=process.argv[2].split(','),OUT=process.argv[3];fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:process.env.PHONE?{width:390,height:844}:{width:1200,height:720}});p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,200)));
await p.addInitScript(()=>{try{localStorage.setItem('felt.firstHide','1')}catch(e){}});
await p.goto(process.argv[5]||'http://localhost:3403/felt-poker/',{waitUntil:'commit'});await p.waitForSelector('#czLoad.gone',{state:'attached',timeout:90000});await p.waitForTimeout(1500);
const S=()=>p.evaluate(()=>{const C=FELT_CASINO.chips,b=document.getElementById('coBar');return {g:FELT_COACH.st.g,s:FELT_COACH.st.stage,bar:b&&b.innerText.replace(/\n/g,' | '),at:C.coached,cells:C.on?C.cellKeys.slice(0,8).join(' '):'-',acts:C.actList.join(' '),bets:C.info&&JSON.stringify(C.info.bets)}});
for(const g of list){try{await p.evaluate(g=>{let u;FELT_CASINO._dbg.scene.traverse(o=>{const d=o.userData;if(!u&&(d.game===g||d.kind===g)&&d.kind)u=d});if(!u)throw new Error('no piece');__felt.pick(u)},g);await p.waitForTimeout(2600);
let s=await S();console.log(g,'OPEN',JSON.stringify(s));if(process.argv[4])await p.screenshot({path:OUT+'/'+g+'-1.jpg',type:'jpeg',quality:70});
if(s.at){if(s.s==='bet')await p.evaluate(k=>FELT_CASINO.chips.place(k,100),s.at);await p.waitForTimeout(1200);s=await S();console.log('   BET ',JSON.stringify(s));if(process.argv[4])await p.screenshot({path:OUT+'/'+g+'-2.jpg',type:'jpeg',quality:70});
const k=s.at;if(k&&s.s==='go'){await p.evaluate(k=>FELT_CASINO.chips.press(k),k);for(let i=0;i<4;i++){await p.waitForTimeout(1500);const q=await S();console.log('   PLAY',q.s,q.bar,'|',q.acts)}}}
}catch(e){console.log(g,'ERR',e.message.slice(0,140))}
await p.evaluate(()=>{const x=document.querySelector('#cmodal [data-c="close"]');if(x)x.click()});await p.waitForTimeout(500)}
await b.close()})()
