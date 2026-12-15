// FELT 5 floor flows: tree gifts, bar, pass, darts. Usage: node e2e/v5flows.js "URL?v5=1" OUTDIR (server with GIFT_START_MS=1)
const { chromium } = require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const URL0=process.argv[2], OUT=process.argv[3]; require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:1280,height:760}})).newPage(); const errs=[]; p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message)}); p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,200))});
await p.goto(URL0); await p.waitForSelector('#czLoad.gone',{timeout:90000,state:'attached'});
const close=async()=>{for(let i=0;i<4;i++){const x=await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx'); if(!x)break; await x.click().catch(()=>{}); await sleep(600);}};
await close();
await sleep(1500); if(!(await p.$('#cName'))) await p.evaluate(()=>{const b=document.querySelector('[data-cz="signin"]'); if(b) b.click();}); await p.waitForSelector('#cName'); await sleep(300);
await p.fill('#cName','Flow'+Math.floor(Math.random()*999)); await p.fill('#cPin','1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(1500);
const use=async(kind)=>{ await p.evaluate(k=>FELT_CASINO.standAt(k),kind); await p.keyboard.down('ArrowLeft'); await sleep(40); await p.keyboard.up('ArrowLeft'); await sleep(500); console.log('near/pos',JSON.stringify(await p.evaluate(()=>FELT_CASINO.pos))); await p.keyboard.press('e'); await sleep(4000); };
const ok=(c,m)=>{console.log((c?'OK  ':'FAIL')+' '+m); if(!c) process.exitCode=1;};
// tree
await use('gifts'); await p.screenshot({path:OUT+'/tree.png'});
ok(await p.$('#czSheet') && (await p.textContent('#czSheet')).length>10, 'tree sheet: '+(await p.textContent('#czSheet')).slice(0,90).replace(/\s+/g,' '));
await p.evaluate(()=>__felt.pick({kind:'gift',i:0})); await sleep(5000); await p.screenshot({path:OUT+'/gift.png'});
console.log('after gift: ', (await p.evaluate(()=>document.body.innerText)).slice(0,0));
await sleep(2500); await p.screenshot({path:OUT+'/gift2.png'}); await p.locator('#gfx button', {hasText:'Nice'}).click().catch(e=>console.log('nice?',e.message.slice(0,80))); await sleep(1200); ok(!(await p.$('#gfx.s-done')), 'reveal dismissed');
const me1=await p.evaluate(()=>__felt.cp.me&&__felt.cp.me.pass); console.log('pass after gift', JSON.stringify(me1));
await close(); await p.evaluate(()=>__felt.home()); await sleep(1500);
// bar
await use('bar'); await p.screenshot({path:OUT+'/barsheet.png'});
ok(await p.$('[data-cz="drink"]'), 'bar menu has drinks');
await p.click('[data-cz="drink"]'); await sleep(2500); await p.screenshot({path:OUT+'/drink.png'});
// pass
await p.click('[data-cz="pass"]'); await sleep(900); await p.screenshot({path:OUT+'/pass.png'});
ok(await p.$('.pstrack'), 'pass sheet renders track');
const cl=await p.$('[data-cz="pclaim"]'); if(cl){ await cl.click(); await sleep(1500); await p.screenshot({path:OUT+'/pclaim.png'}); ok(true,'claimed a tier'); } else console.log('no claimable tier');
await p.evaluate(()=>__felt.home());
// darts
await use('darts'); ok(await p.$('#dCan'),'darts canvas');
for(let i=0;i<3;i++){ await p.click('#dCan'); await sleep(700);} await sleep(1500); await p.screenshot({path:OUT+'/darts.png'});
const dtxt=await p.textContent('#czSheet'); ok(/this round/.test(dtxt),'darts round scored: '+dtxt.replace(/\s+/g,' ').slice(0,200));
const me2=await p.evaluate(()=>__felt.cp.me.pass); console.log('pass after darts', JSON.stringify(me2));
ok(errs.length===0,'no page errors');
await b.close();})();
