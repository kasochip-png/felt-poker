/* FELT on Wavedash (https://docs.wavedash.com/getting-started/quickstart, read Dec 25, 2026). No ads there: it pays from a monthly fund by time played.
   Their page stays on its own loading screen until init() is called. Without their SDK the game still plays. */
(function(w){
  w.FELT_DEMO = w.FELT_SOLO = true;
  var t0 = Date.now(), done = false;
  (function look(){
    var W = w.Wavedash, l = document.getElementById('czLoad'), open = l && l.classList.contains('gone');
    if(W) try{
      if(open || Date.now() - t0 > 60000){ done = true; W.updateLoadProgressZeroToOne && W.updateLoadProgressZeroToOne(1); Promise.resolve(W.init()).catch(function(e){ console.warn('wavedash', e); }); }
      else if(W.updateLoadProgressZeroToOne) W.updateLoadProgressZeroToOne(0.95 * (1 - Math.exp((t0 - Date.now()) / 12000)));
    }catch(e){ console.warn('wavedash', e); }
    if(!done && Date.now() - t0 < 180000) setTimeout(look, 400);
  })();
})(window);
