/* ---------- Feedback: report a bug or suggest a change from anywhere, with screenshots ---------- */
var FB = { open: false, kind: 'bug', shot: null, pic: null, busy: false, msg: '' };
function fbShrink(src, max, cb){   // any image -> JPEG data URL no wider/taller than max
  var im = new Image(); im.onload = function(){ var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); var q = 0.7, d = c.toDataURL('image/jpeg', q); while(d.length > 220000 && q > 0.3){ q -= 0.15; d = c.toDataURL('image/jpeg', q); } cb(d.length < 235000 ? d : null); };
  im.onerror = function(){ cb(null); }; im.src = src;
}
function fbGrab(cb){   // the 3D game view as it is right now
  try{ var C = window.FELT_CASINO, D = C && C._dbg; if(!D || !D.R) return cb(null); D.R.render(D.scene, D.cam); fbShrink(D.R.domElement.toDataURL('image/jpeg', 0.85), 1100, cb); }catch(e){ cb(null); }
}
// phones held upright: the 3D tables are wide, so ask for a turn (CSS shows this only at a table on an upright phone)
(function(){ var t = document.createElement('div'); t.id = 'turnPhone'; t.innerHTML = '<div><i aria-hidden="true"></i><b>Turn your phone sideways</b><span>The table fits the screen that way.</span><button class="btn ghost">Keep it upright</button></div>';
  t.querySelector('button').onclick = function(){ document.body.classList.add('upright'); }; document.body.appendChild(t); })();
// the demo's label: what this is, and a walk past every screen an ad can go on
function demoBar(){
  var el = document.createElement('div'), at = -1; el.id = 'demoBar'; document.body.appendChild(el);
  function paint(){
    var C = window.FELT_CASINO, P = C && C.adPlaces || [];
    el.className = at<0 ? '' : 'tour';
    el.innerHTML = at<0 ? '<span><b>Advertiser preview</b><i>Single-player demo, not the full game</i></span><button data-tour="0">See the ad spots</button>'
      : '<button data-tour="'+((at+P.length-1)%P.length)+'" aria-label="Previous ad spot">‹</button><span><b>Ad spot '+(at+1)+' of '+P.length+'</b><i>'+esc(P[at]||'')+'</i></span><button data-tour="'+((at+1)%P.length)+'" aria-label="Next ad spot">›</button><button data-tour="x">Back to the floor</button>';
  }
  el.addEventListener('click', function(e){ var b = e.target.closest('[data-tour]'), C = window.FELT_CASINO; if(!b || !C || !C.adTour) return; var k = b.getAttribute('data-tour'); if(k==='x'){ at = -1; C.adTour(null); } else { at = +k; if(CZ.sheet){ CZ.sheet = null; czRender(); } C.adTour(at); } paint(); });
  // walking off or opening a game ends the tour
  setInterval(function(){ if(at<0) return; var C = window.FELT_CASINO; if(CP.modal || CZ.sheet || !czIsOn() || (C && C.pos && C.pos.roam)){ at = -1; paint(); } }, 400);
  paint();
}
function fbPaint(){
  if(window.FELT_DEMO){   // nobody reads feedback sent from the demo, so its corner holds the house rules instead
    if(!document.getElementById('demoRules')){ var dr = document.createElement('div'); dr.id = 'demoRules'; dr.className = 'czrules'; dr.innerHTML = czRules(); document.body.appendChild(dr); if(!window.FELT_SOLO) demoBar(); }
    return;
  }
  var btn = document.getElementById('fbBtn');
  if(!btn){ btn = document.createElement('button'); btn.id = 'fbBtn'; btn.setAttribute('data-fb', 'open'); btn.textContent = 'Feedback'; btn.title = 'Report a bug or suggest a change'; document.body.appendChild(btn); }
  var el = document.getElementById('fbPanel');
  if(!FB.open){ if(el) el.remove(); return; }
  if(!el){ el = document.createElement('div'); el.id = 'fbPanel'; document.body.appendChild(el); }
  var txt = document.getElementById('fbText'), keep = txt ? txt.value : (FB.text || '');
  el.innerHTML = '<div class="fb-in"><div class="fb-h"><b>Feedback</b><button data-fb="x" aria-label="Close">×</button></div>'+
    '<div class="fb-tabs"><button data-fb="bug" class="'+(FB.kind==='bug'?'on':'')+'">Report a bug</button><button data-fb="idea" class="'+(FB.kind==='idea'?'on':'')+'">Suggest a change</button></div>'+
    '<textarea id="fbText" maxlength="1500" rows="5" placeholder="'+(FB.kind==='bug' ? 'What went wrong, and what were you doing? Example: at blackjack table 3 my cards never showed up.' : 'What would make FELT better? Example: a bigger chip button at roulette.')+'"></textarea>'+
    '<div class="fb-pics">'+(FB.shot ? '<span class="fb-pic"><img src="'+FB.shot+'" alt=""><button data-fb="noshot" title="Remove">×</button><small>Game screenshot</small></span>' : '<button data-fb="shot" class="fb-add">+ Game screenshot</button>')+
    (FB.pic ? '<span class="fb-pic"><img src="'+FB.pic+'" alt=""><button data-fb="nopic" title="Remove">×</button><small>Your picture</small></span>' : '<label class="fb-add">+ Your own picture<input type="file" id="fbFile" accept="image/*" hidden></label>')+'</div>'+
    (FB.msg ? '<div class="fb-msg">'+esc(FB.msg)+'</div>' : '')+
    '<button class="fb-send" data-fb="send"'+(FB.busy?' disabled':'')+'>'+(FB.busy?'Sending…':(FB.kind==='bug'?'Send report':'Send suggestion'))+'</button>'+
    '<div class="fb-note">Every report and suggestion is read. Screenshots help a lot.</div></div>';
  var t2 = document.getElementById('fbText'); if(t2){ t2.value = keep; }
  var f = document.getElementById('fbFile'); if(f) f.onchange = function(){ var x = f.files && f.files[0]; if(!x) return; var r = new FileReader(); r.onload = function(){ fbShrink(r.result, 1100, function(d){ FB.pic = d; FB.msg = d ? '' : 'That picture could not be used. Try a PNG or JPEG.'; fbPaint(); }); }; r.readAsDataURL(x); };
}
function fbOpen(kind){
  if(kind) FB.kind = kind;
  FB.msg = ''; if(!FB.open){ FB.open = true; fbGrab(function(d){ FB.shot = d; fbPaint(); }); }   // the view right before the panel opened
  fbPaint(); setTimeout(function(){ var t = document.getElementById('fbText'); if(t) t.focus(); }, 30);
}
function fbSend(){
  var t = document.getElementById('fbText'), txt = t ? t.value.trim() : ''; FB.text = txt;
  if(txt.length < 5){ FB.msg = 'Tell us a little more first.'; fbPaint(); return; }
  FB.busy = true; FB.msg = ''; fbPaint();
  var where = (location.search||'')+' '+innerWidth+'x'+innerHeight+(window.CP && CP.modal ? ' modal:'+CP.modal : '')+(window.CZ && CZ.sheet ? ' sheet:'+CZ.sheet : '');
  try{ var P = window.FELT_CASINO && window.FELT_CASINO.pos; if(P) where += ' at '+P.x+','+P.y+','+P.z+(P.bd?' seated':''); }catch(e){}
  cCall('comp.bug', { kind: FB.kind, text: txt, where: where, name: window.CP && CP.me && CP.me.player ? CP.me.player.name : '', imgs: [FB.shot, FB.pic].filter(Boolean) })
    .then(function(){ FB.busy = false; FB.open = false; FB.text = ''; FB.shot = FB.pic = null; fbPaint(); toast(FB.kind==='bug' ? 'Thanks! Your report was sent.' : 'Thanks! Your suggestion was sent.'); })
    .catch(function(er){ FB.busy = false; FB.msg = (er && er.message) || 'Could not send. Try again.'; fbPaint(); });
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-fb]'); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  var a = b.getAttribute('data-fb'), t = document.getElementById('fbText'); if(t) FB.text = t.value;
  if(a==='open'){ if(FB.open){ FB.open = false; fbPaint(); } else { if(window.CZ && CZ.sheet==='menu'){ CZ.sheet = null; if(typeof czRender==='function') czRender(); } fbOpen(b.getAttribute('data-k')); } return; }
  if(a==='x'){ FB.open = false; fbPaint(); return; }
  if(a==='bug' || a==='idea'){ FB.kind = a; fbPaint(); return; }
  if(a==='noshot'){ FB.shot = null; fbPaint(); return; }
  if(a==='nopic'){ FB.pic = null; fbPaint(); return; }
  if(a==='shot'){ var p = document.getElementById('fbPanel'); if(p) p.style.visibility = 'hidden'; fbGrab(function(d){ FB.shot = d; if(p) p.style.visibility = ''; fbPaint(); }); return; }
  if(a==='send'){ fbSend(); return; }
}, true);
document.addEventListener('keydown', function(e){ var p = document.getElementById('fbPanel'); if(p && p.contains(e.target)){ e.stopPropagation(); if(e.key==='Escape'){ FB.open = false; fbPaint(); } } }, true);
document.addEventListener('paste', function(e){   // paste a screenshot straight in
  var p = document.getElementById('fbPanel'); if(!p || !e.clipboardData) return;
  var it = [].slice.call(e.clipboardData.items || []).find(function(x){ return /^image\//.test(x.type); }); if(!it) return;
  var f = it.getAsFile(), r = new FileReader(); r.onload = function(){ fbShrink(r.result, 1100, function(d){ if(d){ FB.pic = d; fbPaint(); } }); }; r.readAsDataURL(f); e.preventDefault();
});
(function(){ var s = document.createElement('style'); s.textContent =
  '#fbBtn{position:fixed;left:12px;bottom:12px;z-index:880;padding:6px 12px;border-radius:999px;border:1px solid rgba(212,175,95,.45);background:rgba(12,14,18,.72);color:#e9dcc0;font:600 12px system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px)}'+
  '#fbBtn:hover{background:rgba(30,32,38,.9);color:#fff}'+
  '#fbPanel{position:fixed;left:12px;bottom:50px;z-index:890;width:360px;max-width:calc(100vw - 24px);background:rgba(14,16,20,.97);color:#eee;border:1px solid rgba(212,175,95,.5);border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.5);font:14px/1.35 system-ui,sans-serif}'+
  '#fbPanel .fb-in{padding:14px}#fbPanel .fb-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;color:#d4af5f;font-size:15px}#fbPanel .fb-h button{background:none;border:0;color:#aaa;font-size:20px;cursor:pointer}'+
  '#fbPanel .fb-tabs{display:flex;gap:6px;margin-bottom:10px}#fbPanel .fb-tabs button{flex:1;padding:8px;border-radius:8px;border:1px solid #3a3f48;background:#1b1e24;color:#bbb;font:600 13px system-ui;cursor:pointer}#fbPanel .fb-tabs button.on{background:#3a3220;border-color:#d4af5f;color:#fff}'+
  '#fbPanel textarea{width:100%;box-sizing:border-box;padding:9px;border-radius:8px;border:1px solid #333;background:#1b1e24;color:#fff;font:inherit;resize:vertical}'+
  '#fbPanel .fb-pics{display:flex;gap:8px;margin:10px 0;flex-wrap:wrap}#fbPanel .fb-add{flex:1;min-width:130px;padding:9px;border-radius:8px;border:1px dashed #555;background:none;color:#ccc;font:600 12px system-ui;cursor:pointer;text-align:center}'+
  '#fbPanel .fb-pic{position:relative;flex:1;min-width:130px}#fbPanel .fb-pic img{width:100%;height:74px;object-fit:cover;border-radius:6px;display:block}#fbPanel .fb-pic small{color:#999;font-size:11px}'+
  '#fbPanel .fb-pic button{position:absolute;top:3px;right:3px;width:22px;height:22px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff;cursor:pointer}'+
  '#fbPanel .fb-msg{color:#ff9b9b;font-size:12px;margin-bottom:8px}#fbPanel .fb-send{width:100%;padding:10px;border-radius:8px;border:0;background:#d4af5f;color:#1a1408;font:700 14px system-ui;cursor:pointer}#fbPanel .fb-send[disabled]{opacity:.6}'+
  '#fbPanel .fb-note{margin-top:8px;font-size:11px;color:#888;text-align:center}';
  document.head.appendChild(s); })();
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fbPaint); else setTimeout(fbPaint, 0);
