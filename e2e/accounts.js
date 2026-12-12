const { chromium } = require('playwright'); const { spawn } = require('child_process');
const GL=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m); if(!c) process.exitCode=1;};
function srv(port,file){ return spawn('node',['server/index.js'],{cwd:require('path').join(__dirname,'..'),env:Object.assign({},process.env,{PORT:port,BANK_FILE:file,SNAP_SECRET:'t1'}),stdio:'inherit'}); }
(async()=>{
 const f1='/tmp/acct1-'+Date.now()+'.json', f2='/tmp/acct2-'+Date.now()+'.json';
 let s=srv(3371,f1); await sleep(1500);
 const b=await chromium.launch({args:GL}); const ctx=await b.newContext({viewport:{width:1408,height:759}}); const p=await ctx.newPage();
 p.on('pageerror',e=>console.log('PAGEERROR',e.message)); p.on('console',m=>{ if(!/GL Driver/.test(m.text())) console.log('C',m.text().slice(0,200)); });
 await p.goto('http://localhost:3371/'); await p.waitForSelector('#czLoad.gone',{state:'attached',timeout:90000});
 const wn=await p.$('#cmodal [data-c="close"]'); if(wn){await wn.click();}
 await p.waitForSelector('#cName',{timeout:8000}); ok(true,'name sheet opens by itself');
 ok(!(await p.$('#czSheet .czx')),'it cannot be closed without a name');
 await p.keyboard.press('Escape'); await sleep(300); ok(!!(await p.$('#cName')),'still asking after Escape');
 await p.screenshot({path:'/tmp/pf/a0.png'}); console.log('cls', await p.evaluate(()=>document.querySelector('#czSheet').className));p.on('framenavigated',f=>{ if(f===p.mainFrame()) console.log('NAV',f.url()); }); await p.fill('#cName','Kayla'); await p.fill('#cPin','4321'); await p.click('[data-cz="signup"]'); await sleep(1500);
 const c2=await p.$('#cmodal [data-c="close"]'); if(c2){await c2.click(); await sleep(300);}
 await p.screenshot({path:'/tmp/pf/a1.png'}); console.log('dbg:', await p.evaluate(()=>JSON.stringify(Object.keys(localStorage))+' '+document.body.innerText.slice(0,200))); let me=await p.evaluate(()=>__felt.player); ok(me&&me.name==='Kayla','created Kayla ('+(me&&me.bank)+')');
 await p.reload(); await p.waitForSelector('#czLoad.gone',{state:'attached',timeout:90000}); await sleep(2000);
 me=await p.evaluate(()=>__felt.player); ok(me&&me.name==='Kayla','remembered after reload, no sign-in');
 const bank=me.bank;
 // server wiped
 s.kill(); await sleep(800); s=srv(3371,f2); await sleep(1500);
 await p.reload(); await p.waitForSelector('#czLoad.gone',{state:'attached',timeout:90000}); await sleep(2500);
 me=await p.evaluate(()=>__felt.player); ok(me&&me.name==='Kayla'&&me.bank===bank,'account restored after a server wipe ('+(me&&me.bank)+')');
 // another device: forgot the exact name
 const p2=await (await b.newContext({viewport:{width:1408,height:759}})).newPage();
 await p2.goto('http://localhost:3371/'); await p2.waitForSelector('#czLoad.gone',{state:'attached',timeout:90000});
 await sleep(2500); const w2=await p2.$('#cmodal [data-c="close"]'); if(w2){await w2.click(); await sleep(1500);}
 await p2.waitForSelector('#cName'); await p2.click('[data-cz="amode"][data-m="back"]'); await sleep(600); await p2.screenshot({path:'/tmp/pf/a2.png'});
 await p2.fill('#cName','ka'); await sleep(1500); console.log('names', await p2.evaluate(()=>FELT_NET.call('comp.names',{q:'ka'}).then(r=>JSON.stringify(r),e=>'ERR '+e.message)), await p2.evaluate(()=>{const e=document.getElementById('cNames'); return e?e.outerHTML:'none'}), await p2.evaluate(()=>document.getElementById('cName')&&document.getElementById('cName').value)); const nb=await p2.$('[data-cz="pickname"][data-n="Kayla"]'); ok(!!nb,'typing "ka" lists Kayla');
 if(nb){ await nb.click(); await p2.fill('#cPin','4321'); await p2.click('[data-cz="login"]'); await sleep(1500); }
 const m2=await p2.evaluate(()=>__felt.player); ok(m2&&m2.name==='Kayla','signed in on a second device');
 await b.close(); s.kill();
})();
