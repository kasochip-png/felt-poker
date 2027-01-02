/* One file for two ad networks, all three games. Made for a game by make.sh, which fills in the three words below.
   gm = GameMonetize (gamemonetize.com/sdk), gd = GameDistribution (github.com/GameDistribution/GD-HTML5/wiki), both read Jan 1, 2027.
   Ads only at breaks the player asked for (play again, leave the end screen). Without the kit, or with an ad blocker, the game still plays. */
(function (w) {
  var NET = '__NET__', GAME = '__GAME__', ID = '__ID__';
  var up = false, now = null, t = 0, last = -1e9, quiet = function () {}, REST = 180000;   // at most one ask every 3 minutes, so a network with no ad never makes players wait twice
  function kit() { return NET === 'gd' ? (w.gdsdk && typeof w.gdsdk.showAd === 'function' ? w.gdsdk : null) : (w.sdk && typeof w.sdk.showBanner === 'function' ? w.sdk : null); }
  function onEvent(e) {
    if (e.name === 'SDK_READY') up = true;
    if (!now) { if (e.name === 'SDK_GAME_PAUSE') quiet(true); if (e.name === 'SDK_GAME_START') quiet(false); return; }   // an ad that came late still gets a silent game
    if (e.name === 'SDK_GAME_PAUSE') now.start();
    if (e.name === 'SDK_GAME_START' || e.name === 'SDK_ERROR' || e.name === 'AD_ERROR') now.end();
  }
  w[NET === 'gd' ? 'GD_OPTIONS' : 'SDK_OPTIONS'] = { gameId: ID, onEvent: onEvent };
  var s = document.createElement('script'); s.async = true; s.id = NET === 'gd' ? 'gamedistribution-jssdk' : 'gamemonetize-sdk';
  s.src = NET === 'gd' ? 'https://html5.api.gamedistribution.com/main.min.js' : 'https://api.gamemonetize.com/sdk.js';
  document.head.appendChild(s);
  function ready() { return up && !now && performance.now() - last > REST && !!kit(); }
  // start() once when the ad appears, end() exactly once whatever happens: no answer in 4 s, or an ad that never says it is over
  function ask(start, end) {
    var k = kit(); if (!k || now) return end();
    var began = false; last = performance.now();
    var me = now = {
      start: function () { if (began) return; began = true; clearTimeout(t); t = setTimeout(me.end, 90000); start(); },
      end: function () { if (now !== me) return; now = null; clearTimeout(t); end(); }
    };
    t = setTimeout(me.end, 4000);
    try { var p = NET === 'gd' ? k.showAd() : k.showBanner(); if (p && p.catch) p.catch(me.end); } catch (e) { console.warn('ads', e); me.end(); }
  }

  if (GAME === 'felt') {
    w.FELT_DEMO = w.FELT_SOLO = true;
    w.FELT_ADS = { provider: 'net', startIn: 6000 };
    w.FELT_ADS_READY = function () {
      w.FeltAds.add('net', {
        load: function () { return Promise.resolve(); },
        can: function (kind) { return kind === 'break' && ready(); },   // no "watch for chips": these kits can't promise the ad was watched
        show: function (kind, spot, o) { ask(o.start, function () { o.end('complete'); }); }
      });
    };
  }
  if (GAME === 'rarefy') {
    var on = null, set = function (v) { if (on) { on.hold(v); on.mute(v); } }; quiet = set;
    w.PortalSite = {
      start: function (hooks) { on = hooks; return Promise.resolve(navigator.language); }, ready: function () {}, playing: function () {},
      breakAd: function () { return new Promise(function (go) { if (!ready()) return go(); ask(function () { set(true); }, function () { set(false); go(); }); }); }
    };
  }
  if (GAME === 'sunlap') {
    // the game reads `breaks` only when "race again" is pressed. ready() says yes only inside that press, so the "watch an ad for a paint" button never shows
    var asked = false, hush = function (v) { w.dispatchEvent(new CustomEvent('sunlap-hush', { detail: v })); }; quiet = hush;
    w.SUNLAP_ADS = {
      get breaks() { asked = true; Promise.resolve().then(function () { asked = false; }); return true; },
      ready: function () { return asked && ready(); },
      show: function () { return new Promise(function (go) { ask(function () { hush(true); }, function () { hush(false); go(false); }); }); }
    };
  }
})(window);
