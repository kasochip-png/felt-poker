// Go-to views check: travel to every "Go to" stop and look for a blocked view (the camera inside or right behind a wall,
// pillar or machine), which is what players see when a stop drops them facing a wall. Screenshots go to OUTDIR.
// Usage: node e2e/fleet/views.js URL [stops,comma,separated] [OUTDIR]     (LOCAL server; FAIRPLAY_TEST not needed)
const { chromium } = require('playwright'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:1280,height:760}}); await ctx.addInitScript(()=>{Element.prototype.requestPointerLock=function(){};}); const p=await ctx.newPage();
 await p.goto(process.argv[2]||'http://localhost:3411/'); await p.waitForSelector('#czLoad.gone',{timeout:120000,state:'attached'}); await sleep(1500);
 if(!(await p.$('#cName'))) await p.evaluate(()=>{const x=document.querySelector('[data-cz="signin"]'); if(x) x.click();});
 await p.waitForSelector('#cName'); await p.fill('#cName','Qaview'+Math.random().toString(36).replace(/[^a-z]/g,'').slice(0,5)); await p.fill('#cPin','2468'); await p.click('[data-cz="signup"]'); await sleep(2500);
 for(let i=0;i<5;i++){const x=await p.$('[data-grand="go"], #cmodal [data-c="close"], .czx, [data-upd="go"], [data-cz="noticex"]'); if(!x) break; await x.click().catch(()=>{}); await sleep(500);}
 const blocked=[]; const stops=(process.argv[3]||'blastoff,sports,stocks,bank,race,chess,beg,holdem,blackjack,inbetween,highlimit,slots,roulette,craps,wheel,bar,chill,arcade,darts,axe,archery,shop,lounge,tree,track').split(',');
 for(const k of stops){ await p.evaluate(k=>FELT_CASINO.goTo(k),k); await sleep(1500);
  const r=await p.evaluate(()=>{const {scene,cam,THREE}=FELT_CASINO._dbg; const rc=new THREE.Raycaster(); const out=[];
   for(const [sx,sy] of [[0,0],[-.5,0],[.5,0],[0,.4]]){ rc.setFromCamera(new THREE.Vector2(sx,sy),cam); const hits=rc.intersectObjects(scene.children,true).filter(h=>{let o=h.object,v=true;while(o){if(!o.visible)v=false;o=o.parent;} return v && !h.object.isSprite;}); const h=hits[0]; if(!h){out.push('none');continue;} let o=h.object,top=o; while(top.parent&&top.parent!==scene) top=top.parent; out.push(h.distance.toFixed(1)+'m '+(top.userData.kind||top.userData.game||top.name||h.object.name||top.type)); }
   const pos=FELT_CASINO.pos; return {cam:cam.position.toArray().map(v=>+v.toFixed(1)), me:pos&&[+pos.x.toFixed(1),+pos.y.toFixed(1),+pos.z.toFixed(1)], hits:out};});
  const TGT = { holdem: 'table', highlimit: 'table', blackjack: 'table', inbetween: 'table', roulette: 'table', craps: 'table', slots: 'table', chess: 'chess', beg: 'beg', wheel: 'wheel', bar: 'bar', shop: 'shop', tree: 'gifts', axe: 'axe', archery: 'archery', darts: 'darts', arcade: 'ng', blastoff: 'ng', sports: 'ng', stocks: 'ng', bank: 'ng', race: 'ng' }[k] || '-';
  const hs = r.hits.filter(h => /^\d/.test(h)).map(h => ({ d: parseFloat(h), what: h.split(' ')[1] }));
  const near = hs.filter(h => (h.d < 2.2 && h.what !== TGT) || h.d < 1.0).length + (hs.length === 4 && hs.every(h => h.d < 5 && h.what !== TGT) ? 1 : 0);
  if (near >= 1) blocked.push(k);
  console.log((near ? 'BLOCKED ' : 'ok      ') + k.padEnd(10), JSON.stringify(r));
  if(process.argv[4]) await p.screenshot({path:process.argv[4]+'/'+k+'.png'});
 }
 await b.close(); console.log(blocked.length ? blocked.length + ' blocked: ' + blocked.join(', ') : 'all views clear'); process.exit(blocked.length ? 1 : 0); })();
