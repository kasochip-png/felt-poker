// ---- when the graphics card starts over. A driver hiccup, a laptop waking up or a full graphics memory can make the browser throw away everything
// the card knew, in the middle of a game. three.js sends pictures and shapes again by itself, but not what we freed from memory (the merged floor)
// or what was made on the card itself (the reflections that light the room): FELT came back black. So a copy of the merged floor is kept as a Blob
// (the browser stores it outside the page's own memory) and everything is put back behind a small note, with the game, the seat and the bets as they were.
const LOST6 = { on: 0, n: 0, el: null, t: 0, why: '', ms: 0 };
function lost6Note(txt, btn) {
  if (!txt) { if (LOST6.el) LOST6.el.remove(); LOST6.el = null; return; }
  if (!LOST6.el) { const e = LOST6.el = document.createElement('div'); e.id = 'lost6'; e.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center;background:#14161d;color:#fff;font:600 20px system-ui,sans-serif;text-align:center;padding:20px'; document.body.appendChild(e); }
  LOST6.el.textContent = txt; if (btn) { const b = document.createElement('button'); b.textContent = 'Reload'; b.style.cssText = 'font:700 17px system-ui;padding:12px 26px;border:0;border-radius:12px;background:#f2c14e;color:#1b1406;cursor:pointer'; b.onclick = () => location.reload(); LOST6.el.appendChild(b); }
}
function lost6Init() {
  const c = R.domElement;
  c.addEventListener('webglcontextlost', e => { LOST6.on = 1; LOST6.n++; LOST6.at = performance.now(); LOST6.why = e.statusMessage || ''; console.warn('graphics card started over', LOST6.why); lost6Note('One moment, turning the lights back on…'); clearTimeout(LOST6.t); LOST6.t = setTimeout(() => { if (LOST6.on === 1) lost6Note('Your graphics card stopped. Your chips are safe.', true); }, 9000); });
  c.addEventListener('webglcontextrestored', () => { const n = LOST6.n; lost6Back().catch(e => console.warn('lights', e)).then(() => { if (LOST6.n !== n || LOST6.on !== 1) return; lost6Note('One moment, turning the lights back on…'); LOST6.on = 2; LEAN.warm = { at: 0, t0: performance.now() }; hurry6(); }); });
}
async function lost6Back() {
  PAGE6.ext = R.getContext().getExtension('WEBGL_multi_draw');
  const L = []; for (const w of KEPT6) { const a = w.deref(); if (a && a.keep6) L.push(a); } KEPT6.length = 0;
  await Promise.all(L.map(async a => { a.array = new a.array.constructor(await a.keep6.arrayBuffer()); a.updateRanges.length = 0; KEPT6.push(new WeakRef(a)); }));
  for (const p of ATLAS6.pages) if (p.redo) p.redo();   // the sheets of signs are drawn again from the small pictures
  pmrem = new THREE.PMREMGenerator(R); envRT5 = null; envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = envTex;   // the casino's own reflections follow in warmStep6
  if (typeof KT3 !== 'undefined' && KT3 && KT3.root && KT3.root.background && KT3.root.background.isTexture) ktEnv6(KT3.root, KT3.root.background);
  for (const G of [SR6.gate, typeof KT3 !== 'undefined' && KT3 && KT3.gate]) if (G) G.shot = false; MIR6.n = 0; shadowDirty = 3;
}
// called at the top of every frame: true while there is nothing to draw with
function lost6Hold() {
  if (!LOST6.on) return false; if (LOST6.on === 2 && warmStep6()) { LOST6.on = 0; LOST6.ms = performance.now() - LOST6.at | 0; lastT = 0; clearTimeout(LOST6.t); setTimeout(lost6Note, 150); needs = true; return false; }
  return true;
}
