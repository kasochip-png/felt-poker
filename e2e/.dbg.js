const { chromium } = require('playwright');const W=+process.argv[2]||1000,H=+process.argv[3]||600;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await(await b.newContext({viewport:{width:W,height:H}})).newPage();p.setDefaultTimeout(90000);
p.on('pageerror',e=>console.log('ERR',e.message));await p.addInitScript(()=>Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false}));
await p.goto('http://localhost:8123/',{waitUntil:'commit'});await p.waitForSelector('#czLoad.gone',{state:'attached',timeout:300000});await p.waitForSelector('#fnBar',{state:'attached'});await p.waitForTimeout(3000);
await p.screenshot({path:`/tmp/first/a${W}.jpg`,type:'jpeg',quality:75});
console.log(JSON.stringify(await p.evaluate(()=>{const s=FELT_CASINO._dbg.scene;const r=[];s.traverse(o=>{if(o.geometry&&o.geometry.type==='ConeGeometry'&&o.material.toneMapped===false&&o.parent.userData.dyn)r.push([o.getWorldPosition(new o.position.constructor()),o.visible,o.parent.children.length])});return{r,me:FELT_CASINO._dbg.mePos}})));
await p.evaluate(()=>document.querySelector('[data-fn=go]').click());await p.waitForSelector('[data-ng=crbet],[data-ng=crout]');await p.waitForTimeout(900);
console.log(await p.evaluate(()=>{let e=document.querySelector('[data-ng=crbet],[data-ng=crout]'),o=[];while(e&&e!==document.body){const r=e.getBoundingClientRect();o.push(e.tagName+'#'+e.id+'.'+e.className+' '+[r.x,r.y,r.width,r.height].map(Math.round));e=e.parentElement}return o.join('\n')}));
await p.screenshot({path:`/tmp/first/b${W}.jpg`,type:'jpeg',quality:75});await b.close()})()
