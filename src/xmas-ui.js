/* ---------- Christmas (5.30): Santa's presents on the floor, and a "Crash is still here" welcome card ---------- */
var XMS = { cur: null, applied: null };
window.__xmas = XMS;   // test hook
function xmApply(){
  var C = window.FELT_CASINO; if(!C || !C.santa || !czIsOn()) return;
  if(C.xmasOn && XMS.applied === XMS.cur && !(XMS.cur && XMS.cur.fresh && !XMS.flew)) return;
  if(C.santa(XMS.cur)){ XMS.applied = XMS.cur; if(XMS.cur && XMS.cur.fresh) XMS.flew = true; }
}
function xmGrab(k){
  var C = window.FELT_CASINO, d = XMS.cur; if(!C) return;
  if(!CP.me || !d){ C.presentTaken(k, 'retry'); return; }
  cCall('xmas.grab', {id:d.id, k:k}).then(function(r){
    C.presentTaken(k, 'ok'); sound('win'); if(CP.me){ CP.me.player.bank = r.bank; czTop(); }
    toast('A present from Santa! +'+fmt(r.pay)+' chips');
  }).catch(function(e){ var m = (e && e.message) || ''; if(m==='gone'){ C.presentTaken(k, 'gone'); return; }
    C.presentTaken(k, 'gone'); if(m && m!=='signed_out') toast(m); });
}
(function xmHook(){
  if(!(window.FELT_NET && FELT_NET.on)){ setTimeout(xmHook, 500); return; }
  FELT_NET.on('xmas.santa', function(d){ XMS.cur = d; XMS.flew = false; XMS.applied = undefined; xmApply();
    if(d && d.fresh && czIsOn() && !CP.modal) toast('Ho ho ho! Santa is flying over the floor. Grab a present!'); });
  FELT_NET.on('xmas.taken', function(d){ if(!d || !XMS.cur || d.id !== XMS.cur.id) return; XMS.cur.taken = XMS.cur.taken || {}; XMS.cur.taken[d.k] = d.name;
    var C = window.FELT_CASINO; if(C && C.presentTaken) C.presentTaken(d.k, 'gone'); });
  setInterval(xmApply, 2500);
})();
/* the welcome card: Blast Off (the crash game everyone loves) is still here, with a button that takes you straight there.
   Shown once a day, after you're on the floor and nothing else is open. */
function crashNoteDue(){
  if(window.FELT_DEMO || navigator.webdriver && !/[?&]crashnote=1/.test(location.search)) return false;
  try{ return localStorage.getItem('felt.crashnote535') !== new Date().toDateString(); }catch(_){ return false; }
}
function crashNote(){
  if(document.getElementById('crashNote')) return;
  try{ localStorage.setItem('felt.crashnote535', new Date().toDateString()); }catch(_){}
  var el = document.createElement('div'); el.id = 'crashNote'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Blast Off is still here');
  el.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:860;width:min(470px,92vw);padding:22px 22px 18px;border-radius:16px;background:linear-gradient(180deg,#171a20,#0f1115);border:1px solid #c9a45c;color:#f4ecd8;font:500 14px Inter,system-ui;box-shadow:0 24px 60px rgba(0,0,0,.6);text-align:center';
  var mail = (typeof mailWants==='function' && mailWants());
  el.innerHTML = '<div style="font:700 11px Inter,system-ui;letter-spacing:.16em;color:#c9a45c;text-transform:uppercase">Big update · v'+(typeof CZ_VER!=='undefined'?CZ_VER:'')+'</div>'+
    '<h3 style="margin:6px 0 8px;font:600 26px \'Cormorant Garamond\',Georgia,serif;color:#fff">A calmer, merrier casino</h3>'+
    '<ul style="margin:0 0 12px;padding-left:18px;color:#cfc6b4;line-height:1.45;text-align:left">'+
      '<li>We cleaned up the floor so it feels like a real casino: a quieter ceiling, fewer screens and signs, rich holiday carpet.</li>'+
      '<li>Christmas is here: garlands and twinkling lights on the balconies, arches and doors, wreaths on the columns, snow and Santa\u2019s presents.</li>'+
      '<li><b style="color:#fff">Blast Off</b> is back by the front doors, on your left, with a bigger rocket that now stays in sight the whole flight. The Grand Wheel is back in the center.</li>'+
    '</ul>'+
    (mail ? '<div style="margin:0 0 14px;padding:10px 12px;border-radius:10px;background:#1f2a1f;border:1px solid #3ddc84;color:#e6f7ec;text-align:left"><b>Free 25,000 chips:</b> add your email so we can reach you if FELT ever moves. One time per account.</div>' : '')+
    '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'+
      (mail ? '<button data-crash="mail" style="padding:10px 16px;border-radius:10px;border:0;background:#3ddc84;color:#06140c;font:700 14px Inter,system-ui;cursor:pointer">Get 25,000 chips</button>' : '')+
      '<button data-crash="go" style="padding:10px 16px;border-radius:10px;border:0;background:#c9a45c;color:#111;font:700 14px Inter,system-ui;cursor:pointer">Take me to Blast Off</button>'+
      '<button data-crash="x" style="padding:10px 14px;border-radius:10px;border:1px solid #3a3f48;background:transparent;color:#f4ecd8;font:600 14px Inter,system-ui;cursor:pointer">Later</button></div>';
  document.body.appendChild(el);
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-crash]'); if(!b) return;
  var el = document.getElementById('crashNote'); if(el) el.remove();
  if(b.getAttribute('data-crash')==='go' && typeof czGoTo==='function') czGoTo('blastoff');
  if(b.getAttribute('data-crash')==='mail' && typeof mailOpen==='function') mailOpen();
});
setInterval(function(){
  if(!crashNoteDue() || !CP.me || !czIsOn() || CP.modal || CZ.sheet || document.getElementById('czGrand') || document.querySelector('.grand.on')) return;
  var C = window.FELT_CASINO; if(!C || !C.myPose || C.myPose.sit) return;
  if(!XMS.seenAt) { XMS.seenAt = Date.now(); return; } if(Date.now() - XMS.seenAt < 4000) return;   // let the floor settle first
  crashNote();
}, 1500);
