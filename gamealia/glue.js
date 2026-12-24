/* FELT on Gamealia: the only file that talks to their SDK (https://gamealia.app/docs/sdk-reference).
   Loaded right after sdk/v1.js and before the game, by gamealia/build.js. Without the SDK the game still plays. */
(function(w){
  w.FELT_DEMO = true;    // the game server runs inside the page (demo/shims.js)
  w.FELT_SOLO = true;    // ...and this is a released single-player game, not the advertiser preview
  w.FELT_ADS = { provider:'gamealia', startIn:20000 };
  var G = w.Gamealia, up = false, inAd = false, paused = false, muted = false, played = false, on = null;

  // sound: every AudioContext the game opens is tracked, so "mute" really is silence and "unmute" brings back only what was playing
  var AC = w.AudioContext || w.webkitAudioContext, all = [];
  if(AC){
    var Tracked = class extends AC {
      constructor(o){ super(o); this._want = true; all.push(this); if(muted) super.suspend(); }
      resume(){ this._want = true; return muted ? Promise.resolve() : super.resume(); }
      suspend(){ this._want = false; return super.suspend(); }
      _mute(m){ if(m) super.suspend(); else if(this._want) super.resume(); }
    };
    w.AudioContext = w.webkitAudioContext = Tracked;
  }
  function mute(m){ muted = m; all.forEach(function(a){ if(a.state !== 'closed') a._mute(m); }); }

  // pause: hold back the next frame of everything that draws, and hand it over again on resume
  var raf = w.requestAnimationFrame.bind(w), caf = w.cancelAnimationFrame.bind(w), held = new Map(), hid = -1;
  w.requestAnimationFrame = function(f){ if(!paused) return raf(f); held.set(--hid, f); return hid; };
  w.cancelAnimationFrame = function(id){ if(id < 0) held.delete(id); else caf(id); };
  function pause(p){ if(paused === p) return; paused = p; if(p) w.dispatchEvent(new Event('blur')); else { held.forEach(function(f){ raf(f); }); held.clear(); } }

  if(!G) return;
  // the first call to the SDK has to be init(), so everything else waits for it
  G.init().then(function(r){
    up = true; var lang = r && r.locale;   // FELT is in English; numbers are written the way the player's language writes them
    w.FELT_LOCALE = lang || 'en'; G.on('localeChange', function(l){ w.FELT_LOCALE = l; });
    G.on('mute', function(){ mute(true); }); G.on('unmute', function(){ mute(false); });
    G.on('pause', function(){ pause(true); tell(); }); G.on('resume', function(){ pause(false); tell(); });
    G.onAdStart(function(){ inAd = true; if(adOn) adOn.start(); }); G.onAdEnd(function(){ inAd = false; });
    loading();
  }).catch(function(e){ console.warn('gamealia: init', e); });

  // loading: tell them how far it is until the casino doors open
  function loading(){
    var t0 = Date.now();
    (function look(){
      var l = document.getElementById('czLoad');
      if(l && l.classList.contains('gone')){ up = 'ready'; G.game.loadingStop(); return tell(); }
      G.game.loadingProgress(Math.round(95 * (1 - Math.exp((t0 - Date.now()) / 12000)))); setTimeout(look, 500);
    })();
  }
  // playing: from the first step or click on, except in the menu and lists, behind another tab, or during an ad
  var LISTS = { updates:1, shop:1, acct:1, auth:1, theme:1, menu:1, earn:1, pass:1, chal:1 };
  function tell(){
    if(up !== 'ready' || inAd) return;
    var z = w.CZ, now = played && !paused && !document.hidden && !(z && LISTS[z.sheet]);
    if(now === !!on) return; on = now; if(now) G.game.gameplayStart(); else G.game.gameplayStop();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function(e){ w.addEventListener(e, function(){ if(up === 'ready'){ played = true; setTimeout(tell, 0); } }, { capture:true, passive:true }); });
  document.addEventListener('visibilitychange', tell); setInterval(tell, 400);

  // ads: through the game's one ad door (src/ads.js). Rewarded ads stay off until Gamealia's ads are live, so no button promises chips it can't pay.
  var adOn = null, REWARDS = false;
  w.FELT_ADS_READY = function(){
    w.FeltAds.add('gamealia', {
      load: function(){ return Promise.resolve(); },
      can: function(kind){ return up === 'ready' && !paused && (kind === 'break' || REWARDS); },
      show: function(kind, spot, o){
        if(on){ on = false; G.game.gameplayStop(); }
        adOn = o;
        return (kind === 'reward' ? G.ad.requestRewarded(spot) : G.ad.requestMidgame()).then(function(r){
          adOn = null; inAd = false; o.end(r && (kind === 'reward' ? r.rewarded : r.shown) ? 'complete' : r && r.shown ? 'dismissed' : 'nofill'); tell();
        });
      }
    });
  };
})(window);
