/* ---------- "If FELT moves" email list: optional, never needed to play ----------
   If FELT gets blocked (school networks) or moves to a new address, players who left an email get the new link.
   While the reminder runs (server felt.mailpush.until): a card pops up at most twice a day (closing it hides it for that visit)
   and a "Get the new link" button stays on screen. Anyone already on the list is never asked again.
   Menu → "If FELT moves, email me" stays after the reminder ends.
   Dec 17 (Kason): pushed again with a one-time reward of 10,000 to 25,000 chips for signed-in players, paid by the server
   (mail.add for new sign-ups, mail.status for players who joined before). The pop-up counters start over (…2 keys). */
var MAIL = { open: false, view: 'join', busy: false, msg: '', until: 0, off: 0, pop: false, email: '', chk: null, bonus: 0, got: 0, taken: false };
function mailMe(){ return typeof CP !== 'undefined' && CP.me && CP.me.player ? CP.me.player.id : null; }
// does this player still have something to gain from the card? signed in: until the server says the reward is paid; guests: until they join
function mailWants(){ if(window.FELT_DEMO) return false; var id = mailMe(); if(id) return MAIL.chk === id && !MAIL.bonus; return !mailJoined(); }
var MAIL_ICO = '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
function mailLS(k, v){ try{ if(v === undefined) return localStorage.getItem(k); if(v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); }catch(e){ return null; } }
function mailSS(k, v){ try{ if(v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); }catch(e){ return null; } }
function mailJoined(){ return !!mailLS('felt.mail.on'); }
function mailPushOn(){ return MAIL.until > 0 && Date.now() + MAIL.off < MAIL.until; }
function mailInGame(){
  if(typeof L === 'undefined' || L.screen !== 'landing') return false;
  if(L.view === 'home') return true;   // classic FELT front page (browsers without 3D)
  return typeof czIsOn === 'function' && czIsOn() && typeof CZ !== 'undefined' && CZ.ready && CZ.sheet !== 'auth' && typeof CP !== 'undefined' && !!CP.me;   // signed in and on the casino floor
}
function mailName(){ return typeof CP !== 'undefined' && CP.me && CP.me.player ? CP.me.player.name : ''; }
function mailPaint(){
  // the reminder button, next to Feedback, while the reminder runs and this player isn't on the list
  var b = document.getElementById('mailBtn'), showB = mailPushOn() && mailWants() && mailInGame() && !MAIL.open;
  if(showB && !b){ b = document.createElement('button'); b.id = 'mailBtn'; b.setAttribute('data-mail', 'open'); b.innerHTML = MAIL_ICO + '<span>Free chips: add your email</span>'; b.title = 'Add your email once and get 25,000 free chips'; document.body.appendChild(b); }
  if(!showB && b) b.remove();
  var el = document.getElementById('mailCard');
  if(!MAIL.open){ if(el) el.remove(); return; }
  if(!el){ el = document.createElement('div'); el.id = 'mailCard'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Email me the new link'); document.body.appendChild(el); }
  var keepE = document.getElementById('mailEmail'), keepN = document.getElementById('mailName');
  var ev = keepE ? keepE.value : MAIL.email, nv = keepN ? keepN.value : '';
  var me = mailName(), h = '<div class="mail-in"><button class="mail-x" data-mail="x" aria-label="Close">×</button>';
  if(MAIL.view === 'done'){
    h += '<div class="mail-kick">You’re on the list</div>'+
      (MAIL.got ? '<div class="mail-won">+'+fmtMail(MAIL.got)+' chips</div><h3>Added to your bank. Thanks for joining!</h3>' :
       MAIL.taken ? '<h3>We’ll find you.</h3><p class="mail-why">That email or this device already got its chips on another account, so no chips this time.</p>' :
       MAIL.bonus > 0 ? '<h3>We’ll find you.</h3><p class="mail-why">You already got your <b>'+fmtMail(MAIL.bonus)+' chips</b> for joining.</p>' :
       false ? '<h3>We’ll find you.</h3><p class="mail-why">That email or this device already got its chips on another account, so no chips this time.</p>' :
       !mailMe() ? '<h3>We’ll find you.</h3><p class="mail-why">Sign in to the casino and add your email there to get <b>25,000 free chips</b>.</p>' : '<h3>We’ll find you.</h3>')+
      '<p>If FELT gets blocked or moves, the new link goes to '+(/@/.test(MAIL.email) ? '<b>'+esc(MAIL.email)+'</b>' : 'the email you gave us')+'. That’s the only email you’ll get from us.</p>'+
      '<button class="mail-go" data-mail="x">Back to the game</button>'+
      '<button class="mail-link" data-mail="rm">Remove my email</button>';
  } else if(MAIL.view === 'rm'){
    h += '<div class="mail-kick">Remove my email</div><h3>Take me off the list</h3>'+
      '<p>Type the email you signed up with and it’s deleted from the list.</p>'+
      '<input id="mailEmail" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="you@gmail.com">'+
      (MAIL.msg ? '<div class="mail-msg">'+esc(MAIL.msg)+'</div>' : '')+
      '<button class="mail-go" data-mail="rmsend"'+(MAIL.busy?' disabled':'')+'>'+(MAIL.busy?'Removing…':'Remove my email')+'</button>'+
      '<button class="mail-link" data-mail="back">Back</button>';
  } else if(MAIL.view === 'rmdone'){
    h += '<div class="mail-kick">Removed</div><h3>You’re off the list.</h3><p>If that email was on it, it’s gone now. You can sign up again any time from the menu.</p>'+
      '<button class="mail-go" data-mail="x">Back to the game</button>';
  } else {
    h += '<div class="mail-kick">Free chips · takes 5 seconds</div><h3>Add your email, get 25,000 free chips</h3>'+
      '<div class="mail-prize">'+(me ? 'One time per account. The chips go straight into your bank.' : 'Sign in to the casino first: the chips go to your account (one time per account).')+'</div>'+
      '<p class="mail-why">If FELT gets blocked or moves, we’ll email you the new link. <b>That’s all we’ll use it for.</b></p>'+
      '<input id="mailEmail" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="Your email">'+
      '<div class="mail-tip">Use a personal email (like Gmail). School email often blocks outside mail, and it’s the one that would be blocked too.</div>'+
      (me ? '' : '<input id="mailName" maxlength="20" autocomplete="nickname" placeholder="Your name in FELT (optional)">')+
      (MAIL.msg ? '<div class="mail-msg">'+esc(MAIL.msg)+'</div>' : '')+
      '<button class="mail-go" data-mail="send"'+(MAIL.busy?' disabled':'')+'>'+(MAIL.busy?'Saving…':(me?'Add my email and get my chips':'Email me the new link'))+'</button>'+
      '<div class="mail-row"><button class="mail-link" data-mail="x">Not now</button><button class="mail-link" data-mail="rm">Remove my email</button></div>'+
      '<div class="mail-fine">You never need this to play. We don’t show your email to other players or share it, and you can remove it any time (Menu → If FELT moves, email me).</div>';
  }
  el.innerHTML = h + '</div>';
  var e2 = document.getElementById('mailEmail'); if(e2) e2.value = ev || '';
  var n2 = document.getElementById('mailName'); if(n2) n2.value = nv || '';
}
function fmtMail(n){ return Number(n||0).toLocaleString('en-US'); }
function mailOpen(view, popped){
  MAIL.open = true; MAIL.view = view || (mailWants() ? 'join' : 'done'); if(MAIL.view === 'join') MAIL.got = 0; MAIL.msg = ''; MAIL.pop = !!popped;
  if(!MAIL.email) MAIL.email = mailLS('felt.mail.on') || '';
  if(typeof CZ !== 'undefined' && CZ.sheet === 'menu'){ CZ.sheet = null; if(typeof czRender === 'function') czRender(); }
  mailPaint(); setTimeout(function(){ var t = document.getElementById('mailEmail'); if(t && !popped) t.focus(); }, 30);
}
function mailClose(){
  if(MAIL.open && MAIL.pop && mailWants()) mailSS('felt.mail.x2', '1');   // closed the pop-up: not again this visit
  MAIL.open = false; MAIL.msg = ''; mailPaint();
}
function mailSend(remove){
  var e = document.getElementById('mailEmail'), email = e ? e.value.trim() : '', n = document.getElementById('mailName');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ MAIL.msg = remove ? 'Type the email you signed up with.' : 'Type your email address first.'; mailPaint(); return; }
  MAIL.busy = true; MAIL.msg = ''; MAIL.email = email; mailPaint();
  cCall(remove ? 'mail.remove' : 'mail.add', { email: email, name: n ? n.value.trim() : '' }).then(function(r){
    MAIL.busy = false; r = r || {};
    if(remove){ if((mailLS('felt.mail.on')||'').toLowerCase() === email.toLowerCase()) mailLS('felt.mail.on', null); MAIL.view = 'rmdone'; }
    else { mailLS('felt.mail.on', email); MAIL.view = 'done'; MAIL.got = r.got || 0; MAIL.taken = !!r.taken; if(r.bonus) MAIL.bonus = r.bonus; else if(r.signedIn) MAIL.bonus = MAIL.bonus || (r.taken ? -1 : 0);
      if(typeof sound === 'function') sound(MAIL.got ? 'chips' : 'chip'); if(MAIL.got && window.FELT_CASINO && FELT_CASINO.coinShower) try{ FELT_CASINO.coinShower(); }catch(e){} }
    mailPaint();
  }).catch(function(er){ MAIL.busy = false; MAIL.msg = (er && er.message) || 'Could not save that. Try again.'; mailPaint(); });
}
// the pop-up: at most twice a day, at least 4 hours apart, never mid-sheet, never once closed this visit, never for someone on the list
function mailMaybePop(){
  if(MAIL.open || !mailPushOn() || !mailWants() || mailSS('felt.mail.x2') || !mailInGame()) return;
  if(navigator.webdriver && !/[?&]mail=1/.test(location.search)) return;   // automated tests opt in
  if((typeof CZ !== 'undefined' && CZ.sheet) || (typeof CP !== 'undefined' && CP.modal)) return; if(document.getElementById('fbPanel') || document.getElementById('czBig')) return;
  var day = new Date().toDateString(), log = {}; try{ log = JSON.parse(mailLS('felt.mail.pop2') || '{}'); }catch(e){}
  if(log.d !== day) log = { d: day, n: 0, t: 0 };
  if(log.n >= 2 || Date.now() - (log.t || 0) < 4 * 3600e3) return;
  log.n++; log.t = Date.now(); mailLS('felt.mail.pop2', JSON.stringify(log));
  mailOpen('join', true);
}
if(window.FELT_NET){
  window.FELT_NET.on('felt.mailpush', function(m){ if(!m) return; MAIL.until = +m.until || 0; MAIL.off = (+m.now || Date.now()) - Date.now(); mailPaint(); });
}
// signed in: ask the server once whether this account is on the list and got its chips. Joined before the reward
// (or on another device)? The server pays the chips now and we show it.
function mailCheck(){ var id = mailMe(); if(!id || mailCheck.done === id) return; mailCheck.done = id;
  cCall('mail.status').then(function(r){ if(!r || mailMe() !== id) return; MAIL.chk = id; MAIL.bonus = r.bonus || 0;
    if(r.on) mailLS('felt.mail.on', mailLS('felt.mail.on') || '1');
    if(r.got){ MAIL.got = r.got; MAIL.taken = false; MAIL.open = true; MAIL.view = 'done'; MAIL.pop = false; if(typeof sound === 'function') sound('chips'); }
    else if(r.on && MAIL.open && MAIL.view === 'join') MAIL.open = false;
    mailPaint(); }).catch(function(){ mailCheck.done = null; }); }
setInterval(function(){ mailCheck(); mailPaint(); }, 3000);
setTimeout(function tick(){ mailMaybePop(); setTimeout(tick, 15000); }, 25000);   // first look 25 s after load, then every 15 s
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-mail]'); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  var a = b.getAttribute('data-mail');
  if(a === 'open'){ mailOpen(); return; }
  if(a === 'x'){ mailClose(); return; }
  if(a === 'rm'){ MAIL.view = 'rm'; MAIL.msg = ''; mailPaint(); return; }
  if(a === 'back'){ MAIL.view = mailJoined() && !mailWants() ? 'done' : 'join'; MAIL.msg = ''; mailPaint(); return; }
  if(a === 'send'){ mailSend(false); return; }
  if(a === 'rmsend'){ mailSend(true); return; }
}, true);
document.addEventListener('keydown', function(e){ var p = document.getElementById('mailCard'); if(p && p.contains(e.target)){ e.stopPropagation(); if(e.key === 'Escape') mailClose(); if(e.key === 'Enter' && e.target.tagName === 'INPUT'){ e.preventDefault(); mailSend(MAIL.view === 'rm'); } } }, true);
(function(){ var s = document.createElement('style'); s.textContent =
  '#mailBtn{position:fixed;left:102px;bottom:12px;z-index:880;display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;border:1px solid rgba(233,189,85,.8);background:linear-gradient(180deg,#3a2e12,#221a09);color:#ffe7a8;font:700 12px system-ui,sans-serif;cursor:pointer;box-shadow:0 0 0 0 rgba(233,189,85,.6);animation:mailPulse 2.6s ease-out infinite}'+
  '#mailBtn .ico{width:15px;height:15px}#mailBtn:hover{background:#4a3a16;color:#fff}'+
  '@keyframes mailPulse{0%{box-shadow:0 0 0 0 rgba(233,189,85,.55)}70%{box-shadow:0 0 0 10px rgba(233,189,85,0)}100%{box-shadow:0 0 0 0 rgba(233,189,85,0)}}'+
  '#mailCard{position:fixed;right:16px;bottom:16px;z-index:895;width:380px;max-width:calc(100vw - 24px);background:rgba(14,16,20,.97);color:#eee;border:1px solid rgba(233,189,85,.7);border-radius:14px;box-shadow:0 16px 50px rgba(0,0,0,.6);font:14px/1.4 Inter,system-ui,sans-serif;animation:mailIn .35s ease-out}'+
  '@keyframes mailIn{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}'+
  '#mailCard .mail-in{position:relative;padding:18px}#mailCard .mail-x{position:absolute;top:8px;right:10px;background:none;border:0;color:#aaa;font-size:22px;cursor:pointer;line-height:1}'+
  '#mailCard .mail-kick{color:#e9bd55;font:800 11px Inter,system-ui;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}'+
  '#mailCard h3{margin:0 0 8px;font:700 19px/1.25 Inter,system-ui;color:#fff;padding-right:18px}#mailCard p{margin:0 0 10px;color:#d8d8d8}#mailCard .mail-why b{color:#ffe7a8}'+
  '#mailCard input{width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px 11px;border-radius:9px;border:1px solid #3a3f48;background:#1b1e24;color:#fff;font:15px Inter,system-ui}#mailCard input:focus{outline:none;border-color:#e9bd55}'+
  '#mailCard .mail-prize{margin:0 0 10px;padding:8px 10px;border-radius:9px;background:rgba(233,189,85,.14);border:1px solid rgba(233,189,85,.45);color:#ffe7a8;font:700 13px/1.35 Inter,system-ui}'+
  '#mailCard .mail-won{font:900 34px/1.1 Inter,system-ui;color:#ffd34a;text-shadow:0 0 18px rgba(255,211,74,.5);margin:2px 0 6px}'+
  '#mailCard .mail-tip{font-size:12px;color:#b9b9b9;margin:-2px 0 10px}'+
  '#mailCard .mail-msg{color:#ff9b9b;font-size:12.5px;margin:0 0 8px}'+
  '#mailCard .mail-go{width:100%;padding:11px;border-radius:9px;border:0;background:#e9bd55;color:#1a1408;font:800 15px Inter,system-ui;cursor:pointer}#mailCard .mail-go[disabled]{opacity:.6}'+
  '#mailCard .mail-row{display:flex;justify-content:space-between;margin-top:6px}#mailCard .mail-link{background:none;border:0;color:#bbb;font:600 12.5px Inter,system-ui;cursor:pointer;padding:8px 2px;text-decoration:underline;text-underline-offset:3px}#mailCard .mail-go+.mail-link{display:block;margin:6px auto 0}'+
  '#mailCard .mail-fine{margin-top:6px;font-size:11.5px;color:#8f8f8f;line-height:1.35}'+
  '@media (max-width:520px){#mailCard{left:12px;right:12px;bottom:12px;width:auto}#mailBtn{left:auto;right:12px;bottom:12px}}';
  document.head.appendChild(s); })();
window.__feltMail = { get s(){ return MAIL; }, open: function(v){ mailOpen(v); }, close: function(){ mailClose(); }, pop: function(){ mailMaybePop(); } };   // test hook
window.__feltOwnerT = { get CP(){ return CP; }, get PROF(){ return PROF; }, get MEET(){ return MEET; }, meetPaint: function(){ czMeetPaint(); }, modTagHTML: function(s){ return modTagHTML(s); } };   // test hook (5.22)
