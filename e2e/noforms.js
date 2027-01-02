// node e2e/noforms.js URL: typed names still work inside a frame that blocks form submits (Bounty Board does)
const { chromium } = require('playwright'), http = require('http'); const U = process.argv[2];
(async () => { const s = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end('<iframe sandbox="allow-scripts allow-same-origin" style="width:900px;height:560px" src="' + U + '"></iframe>'); }).listen(0);
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 920, height: 600 } })).newPage(); const errs = []; p.on('console', m => /Blocked form|form submission/i.test(m.text()) && errs.push(m.text().slice(0, 140)));
  await p.goto('http://localhost:' + s.address().port + '/', { waitUntil: 'commit' }); let f; for (let i = 0; i < 60 && !(f = p.frames().find(x => x.url().startsWith(U.split('?')[0]))); i++) await p.waitForTimeout(200);
  await f.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await p.waitForTimeout(1500);
  const r = await f.evaluate(async () => { const out = {}; for (const kind of ['click', 'enter']) { const d = document.createElement('form'); d.innerHTML = '<input id="nfI"><button>Go</button>'; document.body.appendChild(d); let n = 0; d.onsubmit = e => { e.preventDefault(); n++; };
      if (kind === 'click') d.querySelector('button').click(); else d.querySelector('input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await new Promise(r => setTimeout(r, 200)); out[kind] = n; d.remove(); } return out; });
  const ok = r.click === 1 && r.enter === 1 && !errs.length; console.log(ok ? 'all good' : 'FAILED', JSON.stringify(r), errs.join(' | ')); await b.close(); s.close(); process.exit(ok ? 0 : 1); })();
