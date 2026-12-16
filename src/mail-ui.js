/* ---------- "If FELT moves" email list: optional, never needed to play ----------
   If FELT gets blocked (school networks) or moves to a new address, players who left an email get the new link.
   While the reminder runs (server felt.mailpush.until): a card pops up at most twice a day (closing it hides it for that visit)
   and a "Get the new link" button stays on screen. Anyone already on the list is never asked again.
   Menu → "If FELT moves, email me" stays after the reminder ends. */
var MAIL = { open: false, view: 'join', busy: false, msg: '', until: 0, off: 0, pop: false, email: '' };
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
  var b = document.getElementById('mailBtn'), showB = mailPushOn() && !mailJoined() && mailInGame() && !MAIL.open;
  if(showB && !b){ b = document.createElement('button'); b.id = 'mailBtn'; b.setAttribute('data-mail', 'open'); b.innerHTML = MAIL_ICO + '<span>Get the new link</span>'; b.title = 'If FELT gets blocked or moves, we’ll email you the new link'; document.body.appendChild(b); }
  if(!showB && b) b.remove();
  var el = document.getElementById('mailCard');
  if(!MAIL.open){ if(el) el.remove(); return; }
  if(!el){ el = document.createElement('div'); el.id = 'mailCard'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Email me the new link'); document.body.appendChild(el); }
  var keepE = document.getElementById('mailEmail'), keepN = document.getElementById('mailName');
  var ev = keepE ? keepE.value : MAIL.email, nv = keepN ? keepN.value : '';
  var me = mailName(), h = '<div class="mail-in"><button class="mail-x" data-mail="x" aria-label="Close">×</button>';
  if(MAIL.view === 'done'){
    h += '<div class="mail-kick">You’re on the list</div><h3>We’ll find you.</h3>'+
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
    h += '<div class="mail-kick">Optional · takes 5 seconds</div><h3>If FELT gets blocked, how do we find you?</h3>'+
      '<p class="mail-why">If FELT gets blocked or moves, we’ll email you the new link. <b>That’s all we’ll use it for.</b></p>'+
      '<input id="mailEmail" type="email" inputmode="email" autocomplete="email" maxlength="120" placeholder="Your email">'+
      '<div class="mail-tip">Use a personal email (like Gmail). School email often blocks outside mail, and it’s the one that would be blocked too.</div>'+
      (me ? '' : '<input id="mailName" maxlength="20" autocomplete="nickname" placeholder="Your name in FELT (optional)">')+
      (MAIL.msg ? '<div class="mail-msg">'+esc(MAIL.msg)+'</div>' : '')+
      '<button class="mail-go" data-mail="send"'+(MAIL.busy?' disabled':'')+'>'+(MAIL.busy?'Saving…':'Email me the new link')+'</button>'+
      '<div class="mail-row"><button class="mail-link" data-mail="x">Not now</button><button class="mail-link" data-mail="rm">Remove my email</button></div>'+
      '<div class="mail-fine">You never need this to play. We don’t show your email to other players or share it, and you can remove it any time (Menu → If FELT moves, email me).</div>';
  }
  el.innerHTML = h + '</div>';
  var e2 = document.getElementById('mailEmail'); if(e2) e2.value = ev || '';
  var n2 = document.getElementById('mailName'); if(n2) n2.value = nv || '';
}
function mailOpen(view, popped){
  MAIL.open = true; MAIL.view = view || (mailJoined() ? 'done' : 'join'); MAIL.msg = ''; MAIL.pop = !!popped;
  if(!MAIL.email) MAIL.email = mailLS('felt.mail.on') || '';
  if(typeof CZ !== 'undefined' && CZ.sheet === 'menu'){ CZ.sheet = null; if(typeof czRender === 'function') czRender(); }
  mailPaint(); setTimeout(function(){ var t = document.getElementById('mailEmail'); if(t && !popped) t.focus(); }, 30);
}
function mailClose(){
  if(MAIL.open && MAIL.pop && !mailJoined()) mailSS('felt.mail.x', '1');   // closed the pop-up: not again this visit
  MAIL.open = false; MAIL.msg = ''; mailPaint();
}
function mailSend(remove){
  var e = document.getElementById('mailEmail'), email = e ? e.value.trim() : '', n = document.getElementById('mailName');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ MAIL.msg = remove ? 'Type the email you signed up with.' : 'Type your email address first.'; mailPaint(); return; }
  MAIL.busy = true; MAIL.msg = ''; MAIL.email = email; mailPaint();
  cCall(remove ? 'mail.remove' : 'mail.add', { email: email, name: n ? n.value.trim() : '' }).then(function(){
    MAIL.busy = false;
    if(remove){ if((mailLS('felt.mail.on')||'').toLowerCase() === email.toLowerCase()) mailLS('felt.mail.on', null); MAIL.view = 'rmdone'; }
    else { mailLS('felt.mail.on', email); MAIL.view = 'done'; if(typeof sound === 'function') sound('chip'); }
    mailPaint();
  }).catch(function(er){ MAIL.busy = false; MAIL.msg = (er && er.message) || 'Could not save that. Try again.'; mailPaint(); });
}
// the pop-up: at most twice a day, at least 4 hours apart, never mid-sheet, never once closed this visit, never for someone on the list
function mailMaybePop(){
  if(MAIL.open || !mailPushOn() || mailJoined() || mailSS('felt.mail.x') || !mailInGame()) return;
  if(navigator.webdriver && !/[?&]mail=1/.test(location.search)) return;   // automated tests opt in
  if((typeof CZ !== 'undefined' && CZ.sheet) || (typeof CP !== 'undefined' && CP.modal)) return; if(document.getElementById('fbPanel') || document.getElementById('czBig')) return;
  var day = new Date().toDateString(), log = {}; try{ log = JSON.parse(mailLS('felt.mail.pop') || '{}'); }catch(e){}
  if(log.d !== day) log = { d: day, n: 0, t: 0 };
  if(log.n >= 2 || Date.now() - (log.t || 0) < 4 * 3600e3) return;
  log.n++; log.t = Date.now(); mailLS('felt.mail.pop', JSON.stringify(log));
  mailOpen('join', true);
}
if(window.FELT_NET){
  window.FELT_NET.on('felt.mailpush', function(m){ if(!m) return; MAIL.until = +m.until || 0; MAIL.off = (+m.now || Date.now()) - Date.now(); mailPaint(); });
}
// a signed-in player who joined on another device: don't ask again here
function mailCheck(){ if(typeof CP === 'undefined' || !CP.me || mailJoined() || mailCheck.done === CP.me.player.id) return; mailCheck.done = CP.me.player.id;
  cCall('mail.status').then(function(r){ if(r && r.on){ mailLS('felt.mail.on', mailLS('felt.mail.on') || '1'); if(MAIL.open && MAIL.view === 'join'){ MAIL.open = false; } mailPaint(); } }).catch(function(){}); }
setInterval(function(){ mailCheck(); mailPaint(); }, 3000);
setTimeout(function tick(){ mailMaybePop(); setTimeout(tick, 15000); }, 25000);   // first look 25 s after load, then every 15 s
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-mail]'); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  var a = b.getAttribute('data-mail');
  if(a === 'open'){ mailOpen(); return; }
  if(a === 'x'){ mailClose(); return; }
  if(a === 'rm'){ MAIL.view = 'rm'; MAIL.msg = ''; mailPaint(); return; }
  if(a === 'back'){ MAIL.view = mailJoined() ? 'done' : 'join'; MAIL.msg = ''; mailPaint(); return; }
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
  '#mailCard .mail-tip{font-size:12px;color:#b9b9b9;margin:-2px 0 10px}'+
  '#mailCard .mail-msg{color:#ff9b9b;font-size:12.5px;margin:0 0 8px}'+
  '#mailCard .mail-go{width:100%;padding:11px;border-radius:9px;border:0;background:#e9bd55;color:#1a1408;font:800 15px Inter,system-ui;cursor:pointer}#mailCard .mail-go[disabled]{opacity:.6}'+
  '#mailCard .mail-row{display:flex;justify-content:space-between;margin-top:6px}#mailCard .mail-link{background:none;border:0;color:#bbb;font:600 12.5px Inter,system-ui;cursor:pointer;padding:8px 2px;text-decoration:underline;text-underline-offset:3px}#mailCard .mail-go+.mail-link{display:block;margin:6px auto 0}'+
  '#mailCard .mail-fine{margin-top:6px;font-size:11.5px;color:#8f8f8f;line-height:1.35}'+
  '@media (max-width:520px){#mailCard{left:12px;right:12px;bottom:12px;width:auto}#mailBtn{left:auto;right:12px;bottom:12px}}';
  document.head.appendChild(s); })();
window.__feltMail = { get s(){ return MAIL; }, open: function(v){ mailOpen(v); }, close: function(){ mailClose(); }, pop: function(){ mailMaybePop(); } };   // test hook
