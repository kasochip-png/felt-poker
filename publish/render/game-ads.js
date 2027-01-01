// One small Playgama ad on a game's menu and results screens. Only on our own links: make.mjs adds this file to the copied build.
// Rules: never during play, never beside a button, no pop-up or full-screen ad, hidden until an ad has really loaded.
(() => {
  const CLID = 'p_a1c7cbf2-a0cd-4609-b06f-7ed05a5ce4e4', KEEP = 60000, GAP = 40;
  const $ = s => document.querySelector(s), shown = s => { const e = $(s); return e && !e.hidden; };
  // Each game says which screen is open and where the ad may go: fixed {left, top} on the window, or {after} a screen's last line.
  const right = (edge, w, h) => innerWidth - edge >= w + 2 * GAP && innerHeight >= h + 2 * GAP
    && { w, h, left: Math.round(edge + (innerWidth - edge - w) / 2), top: Math.round((innerHeight - h - 20) / 2) };
  // No room beside the game (phones, small windows): a thin bar along the bottom edge, in view without scrolling. The page scrolls clear of it.
  const bar = () => { const [w, h] = innerWidth >= 760 ? [728, 90] : [320, 50]; return innerHeight >= 320 && { w, h: innerHeight < 560 ? 50 : h, ...(innerHeight < 560 && { w: 320 }), bar: true }; };
  const games = {
    rarefy() {
      const s = $('#screen-home[data-active],#screen-over[data-active],#screen-final[data-active]');
      // Wide home screen: two columns, so the ad goes under the title, far from the menu, and the robot makes room.
      if (s && s.id === 'screen-home' && getComputedStyle(s).display === 'grid') return { key: 'home-wide', w: 300, h: 250, after: s.querySelector('.brand') };
      return s && { key: s.id, ...(right(s.getBoundingClientRect().right, 300, 250) || bar()) };
    },
    sunlap() {
      if (shown('#load') || shown('#menu')) return null;
      if (shown('#finish')) {
        const c = $('#finish .card').getBoundingClientRect(), side = right(c.right, 300, 250);
        if (side) return { key: 'finish', ...side };
        for (const [w, h] of [[320, 100], [320, 50]]) if (innerWidth >= w && c.top >= h + 20 + 16 + 12) return { key: 'finish', w, h, left: Math.round((innerWidth - w) / 2), top: 12 };
      } else if (shown('#home') && innerWidth >= 1240 && innerHeight >= 560) return { key: 'home', w: 300, h: 250, left: innerWidth - 326, top: innerHeight - 296 };
      return null;
    }
  };
  const where = games[document.currentScript.dataset.game], boxes = {};
  let n = 0, timer, sdk;
  const load = () => sdk ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = 'https://playgama.com/ads/v0.3.js?clid=' + CLID; s.async = true; s.onerror = no;
    (window.pgAdsCallbacks ||= []).push(() => pgAds.init().then(ok, no)); document.head.append(s);
  });
  async function ask(b) {
    try {
      await load();
      const ad = await pgAds.requestPageAd({ el: b.slot.id, type: 'banner_2', sizes: [[b.at.w, b.at.h]] });
      const on = v => { b.ready = v; draw(b); };
      ad.addEventListener('rendered', () => on(true)); ad.addEventListener('empty', () => on(false)); ad.addEventListener('closed', () => on(false));
      if (ad.state === 'showing') on(true);
    } catch { b.ready = false; draw(b); }
  }
  const draw = b => {
    const on = !!(b.ready && b.open);
    if (on === b.box.classList.contains('on')) return;
    b.box.classList.toggle('on', on);
    if (b.at.key === 'home-wide') dispatchEvent(new Event('resize')); // the robot redraws at its new size
  };
  function update() {
    const at = where(), id = at && [at.key, at.w, at.h, !!at.after].join();
    for (const k in boxes) if (k !== id) { boxes[k].open = false; draw(boxes[k]); }
    if (!at) return;
    let b = boxes[id];
    if (b && !b.open && Date.now() - b.born > KEEP) { b.box.remove(); b = null; } // back after a minute: a new ad
    if (!b) {
      const box = document.createElement('aside'), label = document.createElement('small'), slot = document.createElement('div');
      box.className = 'own-ad' + (at.after ? ' flow' : ''); label.textContent = 'Advertisement'; slot.id = 'own-ad-' + ++n;
      slot.style.cssText = `width:${at.w}px;height:${at.h}px`; box.append(label, slot); (at.after || document.body).append(box);
      b = boxes[id] = { box, slot, born: Date.now() }; b.at = at; ask(b);
    }
    b.open = true; if (!at.after) b.box.style.cssText = `left:${at.left}px;top:${at.top}px`; draw(b);
  }
  // Leaving a screen hides the ad at once; a new screen gets a moment to settle first.
  const soon = () => { const at = where(); for (const k in boxes) if (!at || !k.startsWith(at.key + ',')) { boxes[k].open = false; draw(boxes[k]); } clearTimeout(timer); timer = setTimeout(update, 700); };
  const css = document.createElement('style');
  css.textContent = '.own-ad{position:fixed;z-index:5;text-align:center;visibility:hidden;pointer-events:none}.own-ad.on{visibility:visible;pointer-events:auto}.own-ad small{display:block;height:20px;font:12px/16px system-ui,sans-serif;color:#fff;opacity:.8;text-shadow:0 1px 2px #000}.own-ad>div{margin:auto;overflow:hidden}.own-ad.flow{position:static;margin:110px auto 30px}.own-ad.flow:not(.on){height:0;margin:0;overflow:hidden}.brand>.own-ad.flow.on{width:300px;margin:24px auto 0}#screen-home .brand:has(>.own-ad.on) #home-mascot{height:clamp(110px,calc(100vh - 560px),440px);min-height:0}@media(min-width:1000px) and (max-width:1480px){#app:has(#screen-over[data-active]),#app:has(#screen-final[data-active]){max-width:560px}}';
  document.head.append(css);
  new MutationObserver(soon).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'data-active'] });
  addEventListener('resize', soon); soon();
})();
