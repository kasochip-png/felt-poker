/* =====================================================================================================
   FELT ADS: the one door every ad company comes through.
   The game only ever calls FeltAds. Each company gets one small adapter below that translates. To switch one on:
     1. write or fill in its adapter (copy `fake`, it shows every ending)
     2. set the provider: window.FELT_ADS = { provider: 'name', ... } (build switch: FELT_ADS_JSON='{"provider":"name"}' sh build.sh)
     3. put the line it gives you in public/ads.txt, and its name in public/privacy.html
   With no provider every call answers "off" at once and nothing about the game changes.
   Full-screen ads and "watch for chips" go through here. The wall TVs are separate: see public/ads.json and src/adtv5.js.
   ===================================================================================================== */
(function(w){
  var CFG = Object.assign({ provider:'off', breakEvery:180000, firstBreak:300000, startIn:4000, maxLen:95000, consent:true }, w.FELT_ADS || {});
  var t0 = Date.now(), lastBreak = 0, busy = false, ready = null, A = null, muted = null, H = {}, seen = 0;
  try{ seen = +localStorage.getItem('felt.ads.age') || 0; if(!seen){ seen = t0; if(CFG.provider!=='off') localStorage.setItem('felt.ads.age', String(t0)); } }catch(e){}

  /* An adapter: { load(cfg) -> Promise, can(kind) -> bool, show(kind, spot, on), banner(el, spot), clear(el), play(on) }.
     In show(): call on.start() the moment the ad appears and on.end(status) when it is over. Calling either twice is harmless. */
  var ADAPTERS = {
    off: null,
    // for testing only: a plain 5-second card. FELT_ADS.fake = 'complete' | 'dismissed' | 'nofill' | 'hang' | 'crash' picks how it ends
    fake: {
      load: function(){ return Promise.resolve(); },
      can: function(){ return CFG.fake!=='nofill'; },
      show: function(kind, spot, on){
        var how = CFG.fake || 'complete'; if(how==='nofill') return on.end('nofill'); if(how==='hang') return; if(how==='crash') throw new Error('test crash');
        var d = document.createElement('div'); d.id = 'feltFakeAd'; d.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#0b101a;color:#fff;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;font:800 26px Inter,system-ui,sans-serif';
        d.innerHTML = '<div>TEST AD</div><small style="font-weight:600;opacity:.7">'+(kind==='reward'?'watch to the end for the reward':'a short break')+'</small><button style="padding:10px 18px;border-radius:10px;border:0;font:700 14px Inter">Close</button>'; document.body.appendChild(d); on.start();
        var end = function(s){ clearTimeout(tm); d.remove(); on.end(s); }, tm = setTimeout(function(){ end('complete'); }, CFG.fakeLen || 5000); d.querySelector('button').onclick = function(){ end(kind==='reward' ? 'dismissed' : 'complete'); };
      },
      banner: function(el){ el.innerHTML = '<div style="height:90px;display:flex;align-items:center;justify-content:center;border:1px dashed #888;border-radius:10px;font:700 13px Inter;color:#aaa">TEST BANNER</div>'; return true; }, clear: function(el){ el.innerHTML = ''; }
    }
  };

  function hook(k){ try{ return H[k] ? H[k].apply(null, [].slice.call(arguments, 1)) : undefined; }catch(e){ console.warn('ads: '+k, e); } }
  // the game stands still for the ad: sound off, walking keys let go, mouse handed back. Everything returns exactly as it was.
  function freeze(){ if(muted!==null) return; muted = !!hook('mute', true); try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){} hook('pause', true); }
  function thaw(){ if(muted===null) return; if(muted) hook('mute', false); muted = null; hook('pause', false); }

  function can(kind){
    if(!A || !ready || busy || !CFG.consent) return false; var now = Date.now();
    if(kind==='break' && (now - seen < CFG.firstBreak || now - t0 < 60000 || now - lastBreak < CFG.breakEvery)) return false;
    if(hook('quiet')===false) return false;                 // a live hand, bet or race: never now
    try{ return A.can ? !!A.can(kind) : true; }catch(e){ return false; }
  }
  // always answers, exactly once, whatever the company's code does
  function show(kind, spot){
    return new Promise(function(res){
      if(!A) return res({ status:'off' }); if(!CFG.consent) return res({ status:'noconsent' }); if(!ready) return res({ status:'nofill' }); if(busy) return res({ status:'cooldown' });
      if(!can(kind)) return res({ status:'cooldown' });
      var over = false, started = false, timer = null; busy = true;
      var end = function(s){ if(over) return; over = true; clearTimeout(timer); busy = false; if(started && kind==='break') lastBreak = Date.now(); thaw(); res({ status:s || 'error', kind:kind, spot:spot }); };
      var start = function(){ if(over || started) return !over;   // false: too late, the game moved on, do not cover it
        started = true; clearTimeout(timer); timer = setTimeout(function(){ end('timeout'); }, CFG.maxLen); freeze(); return true; };
      timer = setTimeout(function(){ end('timeout'); }, CFG.startIn);
      try{ var p = A.show(kind, spot, { start:start, end:end }); if(p && p.catch) p.catch(function(e){ console.warn('ads', e); end('error'); }); }catch(e){ console.warn('ads', e); end('error'); }
    });
  }
  w.FeltAds = {
    // hooks the game hands over: mute(on) -> true if there was sound to mute, pause(on), quiet() -> false while something is at stake
    init: function(hooks){ H = hooks || H; A = ADAPTERS[CFG.provider] || null; ready = false; if(!A) return Promise.resolve(false); return Promise.resolve().then(function(){ return CFG.consent ? A.load(CFG) : null; }).then(function(){ ready = true; return true; }).catch(function(e){ console.warn('ads: could not load', e); A = null; return false; }); },
    on: function(){ return !!(A && ready); }, can: can, show: show,
    banner: function(el, spot){ try{ return !!(A && ready && CFG.consent && A.banner && A.banner(el, spot)); }catch(e){ return false; } },
    clear: function(el){ try{ if(A && A.clear) A.clear(el); }catch(e){} },
    play: function(on){ try{ if(A && A.play) A.play(on); }catch(e){} },      // tells game sites when someone is really playing
    consent: function(v){ CFG.consent = !!v; }, add: function(name, a){ ADAPTERS[name] = a; }, cfg: CFG
  };
})(window);
