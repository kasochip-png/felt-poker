/* FELT on Y8: the only file that talks to their SDK (https://docs.y8.com/sdk/intro/ and /sdk/advertising/, read Dec 25, 2026).
   Loaded before the game. Without the SDK, or with an ad blocker, the game still plays. */
(function(w){
  var ID = { app:'__Y8_APP_ID__', game:'__Y8_GAME_ID__' };   // from the game's "SDK Initialization" tab; publish/y8/make.sh fills them in
  w.FELT_DEMO = w.FELT_SOLO = true;
  w.FELT_ADS = { provider:'y8', startIn:12000 };
  var sdk = null, up = false, paused = false, why = {};

  // sound: every AudioContext the game opens is tracked, so "mute" is silence and "unmute" brings back only what was playing
  var AC = w.AudioContext || w.webkitAudioContext, all = [], muted = false;
  if(AC){
    w.AudioContext = w.webkitAudioContext = class extends AC {
      constructor(o){ super(o); this._want = true; all.push(this); if(muted) super.suspend(); }
      resume(){ this._want = true; return muted ? Promise.resolve() : super.resume(); }
      suspend(){ this._want = false; return super.suspend(); }
      _mute(m){ if(m) super.suspend(); else if(this._want) super.resume(); }
    };
  }
  function mute(m){ muted = m; all.forEach(function(a){ if(a.state !== 'closed') a._mute(m); }); }

  // pause: hold back the next frame of everything that draws, and hand it over again afterwards
  var raf = w.requestAnimationFrame.bind(w), caf = w.cancelAnimationFrame.bind(w), held = new Map(), hid = -1;
  w.requestAnimationFrame = function(f){ if(!paused) return raf(f); held.set(--hid, f); return hid; };
  w.cancelAnimationFrame = function(id){ if(id < 0) held.delete(id); else caf(id); };
  function hold(reason, on){
    why[reason] = on; var p = !!(why.ad || why.away); if(p === paused) return;
    paused = p; mute(p);
    if(p) w.dispatchEvent(new Event('blur')); else { var h = held; held = new Map(); h.forEach(function(f){ raf(f); }); }
  }
  // their rule: stand still and silent when the player leaves the tab or clicks outside the game
  function loaded(){ var l = document.getElementById('czLoad'); return !!(l && l.classList.contains('gone')); }
  function away(){ hold('away', loaded() && (document.hidden || !document.hasFocus())); }
  document.addEventListener('visibilitychange', away);
  w.addEventListener('blur', function(e){ if(e.isTrusted) setTimeout(away, 0); });
  w.addEventListener('focus', function(){ hold('away', false); });
  w.addEventListener('pointerdown', function(){ hold('away', false); }, true);
  // arrows and Space must not scroll their page
  w.addEventListener('keydown', function(e){ var t = e.target; if(/^(Arrow|Space$)/.test(e.code) && !(t && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))) e.preventDefault(); });

  function start(){
    if(sdk || !w.y8 || !w.y8.sdk) return;
    try{
      sdk = w.y8.sdk();
      sdk.onAuth(function(){});   // signing in is optional: guests play everything
      Promise.resolve(sdk.init({ appId:ID.app, autoLogin:true }, { gameId:ID.game, preloadAdBreaks:'auto', sound:'on', onReady:function(){ up = true; } })).catch(function(e){ console.warn('y8: init', e); });
    }catch(e){ sdk = null; console.warn('y8: init', e); }
  }
  w.addEventListener('y8sdk.ready', start); document.addEventListener('y8sdk.ready', start);
  w.addEventListener('load', function(){ if(!sdk && w.y8 && w.y8.emitReadyEvent) w.y8.emitReadyEvent(); });

  // ads: through the game's one ad door (src/ads.js), only after the player closes a game or leaves a table
  w.FELT_ADS_READY = function(){
    w.FeltAds.add('y8', {
      load: function(){ return Promise.resolve(); },
      can: function(){ return !!(sdk && up); },
      show: function(kind, spot, o){
        var got = false, shown = false, over = false;
        function end(s){ if(over) return; over = true; hold('ad', false); o.end(s); }
        var q = { type: kind === 'reward' ? 'reward' : 'next', name: spot,
          beforeAd: function(){ shown = true; hold('ad', true); o.start(); },
          afterAd: function(){ hold('ad', false); },
          adBreakDone: function(i){ end(got || (kind !== 'reward' && shown) ? 'complete' : shown ? 'dismissed' : 'nofill'); } };
        if(kind === 'reward'){ q.beforeReward = function(go){ if(!over) go(); }; q.adViewed = function(){ got = true; }; q.adDismissed = function(){}; }
        return Promise.resolve(sdk.showAd(q)).catch(function(e){ console.warn('y8: ad', e); end('error'); });
      }
    });
  };
})(window);
