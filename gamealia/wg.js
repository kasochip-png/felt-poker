/* FELT on WGPlayground: the only file that talks to their ad tag (https://www.wgplayground.com/developers, JavaScript / HTML5 guide, read Dec 24, 2026).
   Their tag knows the game by its address, so there is no game id. Loaded right after the tag and before the game. Without the tag the game still plays. */
(function(w){
  w.FELT_DEMO = w.FELT_SOLO = true;
  w.FELT_ADS = { provider:'wgplayground', maxLen:45000 };   // if their callback never comes, the game goes on after 45 seconds
  // breaks only. Their watch-for-a-reward ads show test ads until they switch the game over, so no button promises chips yet
  function sdk(){ try{ var s = w[w.preroll.config.loaderObjectName]; return s && typeof s.refetchAd==='function' ? s : null; }catch(e){ return null; } }
  w.FELT_ADS_READY = function(){
    w.FeltAds.add('wgplayground', {
      load: function(){ return Promise.resolve(); },
      can: function(kind){ return kind==='break' && !!sdk(); },
      show: function(kind, spot, o){ var s = sdk(); if(!s) return o.end('nofill'); if(o.start()) s.refetchAd(function(){ o.end('complete'); }); }   // the game is paused and silent before the ad is asked for: their rule
    });
  };
})(window);
