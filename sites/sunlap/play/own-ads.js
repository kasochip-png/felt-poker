// One small Playgama ad on a game's menu and results screens. Only on our own links: make.mjs adds this file to the copied build.
// Rules: never during play, never beside a button, no pop-up or full-screen ad, hidden until an ad has really loaded.
(() => {
  const CLID = 'p_a1c7cbf2-a0cd-4609-b06f-7ed05a5ce4e4', KEEP = 60000, GAP = 40;
  const $ = s => document.querySelector(s), shown = s => { const e = $(s); return e && !e.hidden; };
  // Each game says which screen is open and where the ad may go: fixed {left, top} on the window, or {after} a screen's last line.
  const right = (edge, w, h) => innerWidth - edge >= w + 2 * GAP && innerHeight >= h + 2 * GAP
    && { w, h, left: Math.round(edge + (innerWidth - edge - w) / 2), top: Math.round((innerHeight - h - 20) / 2) };
  // No room beside the game (phones, small windows): a thin bar along the bottom edge, in view without scrolling. The page scrolls clear of it.
  const bar = () => innerHeight >= 320 && { ...(innerWidth >= 760 && innerHeight >= 700 ? { w: 728, h: 90 } : { w: 320, h: 50 }), bar: true };
  const games = {
    rarefy() {
      const s = $('#screen-home[data-active],#screen-over[data-active],#screen-final[data-active]');
      // Wide home screen: two columns, so the ad goes under the title, far from the menu, and the robot makes room.
      if (s && s.id === 'screen-home' && getComputedStyle(s).display === 'grid') return { key: 'home-wide', w: 300, h: 250, after: s.querySelector('.brand') };
      if (!s) return null;
      const side = right(s.getBoundingClientRect().right, 300, 250); if (side) return { key: s.id, ...side };
      // A results screen whose buttons reach the bottom edge: the ad goes after the last one instead.
      const b = bar(), low = Math.max(...[...s.querySelectorAll('button,a')].map(e => e.getBoundingClientRect().bottom)) + scrollY;
      return s.id !== 'screen-home' && (!b || low > innerHeight - b.h - 46) ? { key: s.id, w: 300, h: 250, after: s } : b && { key: s.id, ...b };
    },
    sunlap() {
      if (shown('#load') || shown('#menu')) return null;
      if (shown('#finish')) {
        const c = $('#finish .card').getBoundingClientRect(), side = right(c.right, 300, 250);
        if (side) return { key: 'finish', ...side };
        for (const [w, h] of [[320, 100], [320, 50]]) if (innerWidth >= w) {
          const left = Math.round((innerWidth - w) / 2);
          if (innerHeight >= 460 && c.top >= h + 20 + 16 + 12) return { key: 'finish', w, h, left, top: 12 };
          if (innerHeight - c.bottom >= h + 20 + 16 + 12) return { key: 'finish', w, h, left, top: innerHeight - h - 32 };
        }
      } else if (shown('#home')) {
        if (innerWidth >= 880 && innerHeight >= 460) return { key: 'home', w: 300, h: 250, left: innerWidth - 326, top: innerHeight - 296 };
        // Upright phone: on the empty road between the track's name and the paints.
        const from = $('#goal').getBoundingClientRect().bottom, to = $('#paint-note').getBoundingClientRect().top;
        if (innerWidth >= 320 && innerWidth < 700 && to - from >= 70 + 2 * GAP) return { key: 'home', w: 320, h: 50, left: Math.round((innerWidth - 320) / 2), top: Math.round(to - 70 - GAP) };
      }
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
      ad.addEventListener('rendered', () => on(true)); ad.addEventListener('empty', () => { on(false); again(b); }); ad.addEventListener('closed', () => on(false));
      if (ad.state === 'showing') on(true);
    } catch { b.ready = false; draw(b); }
  }
  // No ad to send right now: ask again a minute later, three times at most, and only while the player is still looking at that screen.
  const again = b => {
    if (b.tries > 2) return;
    b.tries = (b.tries || 0) + 1;
    setTimeout(() => { if (!b.open || b.ready || document.hidden || !b.box.isConnected) return; b.slot.replaceChildren(); b.born = Date.now(); ask(b); }, KEEP);
  };
  const draw = b => {
    const on = !!(b.ready && b.open);
    if (on === b.box.classList.contains('on')) return;
    b.box.classList.toggle('on', on);
    if (b.at.bar) document.body.style.paddingBottom = on ? b.at.h + 40 + 'px' : '';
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
      box.className = 'own-ad' + (at.after ? ' flow' : at.bar ? ' bar' : ''); label.textContent = 'Advertisement'; slot.id = 'own-ad-' + ++n;
      slot.style.cssText = `width:${at.w}px;height:${at.h}px`; box.append(label, slot); (at.after || document.body).append(box);
      b = boxes[id] = { box, slot, born: Date.now() }; b.at = at; ask(b);
    }
    b.open = true; if (!at.after && !at.bar) b.box.style.cssText = `left:${at.left}px;top:${at.top}px`; draw(b);
  }
  // Leaving a screen hides the ad at once; a new screen gets a moment to settle first.
  const soon = () => { const at = where(); for (const k in boxes) if (!at || !k.startsWith(at.key + ',')) { boxes[k].open = false; draw(boxes[k]); } clearTimeout(timer); timer = setTimeout(update, 700); };
  const css = document.createElement('style');
  css.textContent = '.own-ad{position:fixed;z-index:5;text-align:center;visibility:hidden;pointer-events:none}.own-ad.on{visibility:visible;pointer-events:auto}.own-ad small{display:block;height:20px;font:12px/16px system-ui,sans-serif;color:#fff;opacity:.8;text-shadow:0 1px 2px #000}.own-ad>div{margin:auto;overflow:hidden}.own-ad.flow{position:static;margin:110px auto 30px}.own-ad.flow:not(.on){height:0;margin:0;overflow:hidden}.own-ad.bar{left:0;right:0;bottom:0;padding:4px 0 calc(6px + env(safe-area-inset-bottom));background:#0d0920;border-top:1px solid #ffffff26}.brand>.own-ad.flow.on{width:300px;margin:24px auto 0}#screen-home .brand:has(>.own-ad.on) #home-mascot{height:clamp(60px,calc(100vh - 495px),440px);min-height:0}#screen-home>.brand:has(>.own-ad.on){align-self:start!important}@media(min-width:1000px) and (max-width:1480px){#app:has(#screen-over[data-active]),#app:has(#screen-final[data-active]){max-width:500px}}';
  document.head.append(css);
  new MutationObserver(soon).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'data-active'] });
  addEventListener('resize', soon); soon();
})();
