/* ---------- Moderator panel (only for moderator accounts; the server checks every action) ---------- */
var MOD = { open: false, fly: false };
function modPaint(){
  var el = document.getElementById('modPanel');
  if(!MOD.open){ if(el) el.remove(); return; }
  if(!el){ el = document.createElement('div'); el.id = 'modPanel'; document.body.appendChild(el); }
  el.innerHTML = '<div class="mod-in"><div class="mod-h"><b>Moderator</b><button data-mod="x" aria-label="Close">×</button></div>'+
    '<label><b>Community note</b> (pops up for everyone online)<input id="modMsg" maxlength="160" autocomplete="off" placeholder="Type a note to the whole server"></label>'+
    '<div class="mod-row"><button data-mod="announce">Send community note</button></div>'+
    '<label>Player name<input id="modName" maxlength="16" autocomplete="off" spellcheck="false"></label>'+
    '<label>Chips<input id="modAmt" inputmode="numeric" placeholder="1000"></label>'+
    '<div class="mod-row">'+[500,1000,2500,5000].map(function(v){ return '<button data-mod="amt:'+v+'">'+fmt(v)+'</button>'; }).join('')+'</div>'+
    '<label>Reason (optional)<input id="modWhy" maxlength="120"></label>'+
    '<div class="mod-row"><button data-mod="giveall">Give everyone online</button></div>'+
    '<div class="mod-row"><button data-mod="look">Look up</button><button data-mod="give">Give chips</button><button data-mod="take">Take chips</button></div>'+
    '<div class="mod-row"><button data-mod="ban" class="mod-red">Ban</button><button data-mod="unban">Unban</button><button data-mod="remove" class="mod-red">Remove account</button></div>'+
    '<div class="mod-row"><button data-mod="reports">Reports &amp; ideas</button><button data-mod="online">Who’s online</button><button data-mod="fly" class="'+(MOD.fly?'mod-on':'')+'">Fly: '+(MOD.fly?'on':'off')+'</button></div>'+
    '<div class="mod-row"><button data-mod="santa">Send Santa now</button><button data-mod="crash11" title="Owner only">Blast Off: 11x</button></div>'+
    '<div class="mod-row"><button data-mod="mails">Email list (download)</button><button data-mod="banreview">Ban review</button></div>'+
    '<div class="mod-out" id="modOut">Fly: Space goes up, Shift goes down, and you pass through walls.</div></div>';
}
function modReports(r){
  var o = document.getElementById('modOut'); if(!o) return; var L = (r && r.reports) || [];
  if(!L.length){ o.textContent = 'No reports yet.'; return; }
  o.innerHTML = L.map(function(x){ return '<div class="mod-rep mod-'+x.status+'"><div><b>'+(x.kind==='idea'?'Idea':'Bug')+'</b> · '+esc(x.name||'guest')+' · '+new Date(x.at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })+' · <i>'+x.status+'</i></div><div>'+esc(x.text)+'</div><div class="mod-row">'+
    (x.nimg ? '<button data-mod="see:'+x.id+'">Screenshot'+(x.nimg>1?'s':'')+'</button>' : '')+'<button data-mod="rv:'+x.id+':approved">Approve</button><button data-mod="rv:'+x.id+':rejected">Reject</button><button data-mod="rv:'+x.id+':done">Done</button></div></div>'; }).join('');
}
function modOut(t){ var o = document.getElementById('modOut'); if(o) o.textContent = t; }
function modAct(a){
  if(a==='x'){ MOD.open = false; modPaint(); return; }
  if(a==='mails'){ modOut('…'); cCall('mail.export').then(function(r){
    var blob = new Blob([r.csv], { type: 'text/csv' }), u = URL.createObjectURL(blob), l = document.createElement('a'), d = new Date();
    l.href = u; l.download = 'felt-emails-'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'.csv'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 5000);
    modOut(r.count+' email'+(r.count===1?'':'s')+' on the list. Saved as '+l.download+'.'); }).catch(function(e){ modOut((e && e.message) || String(e)); }); return; }
  if(a==='reports'){ modOut('…'); cCall('mod', { act: 'reports' }).then(modReports).catch(function(e){ modOut((e && e.message) || String(e)); }); return; }
  if(a.indexOf('rv:')===0){ var q = a.split(':'); cCall('mod', { act: 'review', id: q[1], status: q[2] }).then(function(){ return cCall('mod', { act: 'reports' }); }).then(modReports).catch(function(e){ modOut(String(e && e.message || e)); }); return; }
  if(a.indexOf('see:')===0){ cCall('mod', { act: 'report', id: a.slice(4) }).then(function(r){ var w = document.createElement('div'); w.id = 'modShot'; w.setAttribute('data-mod', 'shotx');
    w.innerHTML = '<div>'+(r.report.imgs||[]).map(function(d){ return '<img src="'+d+'" alt="">'; }).join('')+'<p>'+esc(r.report.text)+'</p><small>'+esc(r.report.where||'')+' · click to close</small></div>'; document.body.appendChild(w); }).catch(function(){}); return; }
  if(a==='shotx'){ var w = document.getElementById('modShot'); if(w) w.remove(); return; }
  if(a.indexOf('amt:')===0){ var ae = document.getElementById('modAmt'); if(ae) ae.value = a.slice(4); return; }
  if(a==='announce'){ var me2 = document.getElementById('modMsg'), tx = me2 ? me2.value.trim() : ''; if(!tx){ modOut('Type a message first.'); return; }
    modOut('…'); cCall('mod', { act: 'announce', text: tx }).then(function(r){ if(me2) me2.value = ''; modOut('Community note sent to everyone online.'); }).catch(function(e){ modOut((e && e.message) || String(e)); }); return; }
  if(a==='giveall'){ var ae2 = document.getElementById('modAmt'), n2 = ae2 ? +ae2.value.replace(/[^\d]/g,'') : 0;
    if(!(n2 > 0)){ modOut('Type an amount in Chips first (or tap 500, 1,000, 2,500 or 5,000).'); return; }
    if(!window.confirm('Give '+fmt(n2)+' chips to EVERY player online right now?')) return;
    modOut('…'); cCall('mod', { act: 'giveall', amount: n2 }).then(function(r){ modOut((r && r.msg) || 'Done.'); }).catch(function(e){ modOut((e && e.message) || String(e)); }); return; }
  if(a==='banreview'){ modOut('…'); cCall('mod', { act: 'banreview' }).then(function(r){ var v = (r && r.review) || {}, o = document.getElementById('modOut'); if(!o) return;
    var t = function(ms){ return new Date(ms).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); };
    var row = function(x){ return '<div>'+esc(x.name)+' · '+t(x.at)+' · by '+esc(x.by||'?')+(x.why?' · '+esc(x.why):'')+'</div>'; };
    var L = v.lifted || [], S = v.stillBanned || [], I = v.ownerSignInsToday || [];
    o.innerHTML = '<div><b>Bans from Dec 18, now lifted ('+L.length+')</b></div>'+(L.length ? L.map(row).join('') : '<div>None.</div>')+
      '<div style="margin-top:8px"><b>Still banned ('+S.length+')</b></div>'+(S.length ? S.map(row).join('') : '<div>None.</div>')+
      '<div style="margin-top:8px"><b>Your sign-ins today: '+I.length+'</b>'+(I.length ? ' ('+I.map(t).join(', ')+')' : '')+'</div>';
  }).catch(function(e){ modOut((e && e.message) || String(e)); }); return; }
  if(a==='crash11'){ modOut('…'); cCall('mod', { act: 'crash11' }).then(function(r){ modOut((r && r.msg) || 'Done.'); }).catch(function(e){ modOut((e && e.message) || String(e)); }); return; }
  if(a==='santa'){ modOut('…'); cCall('xmas.call').then(function(r){ modOut((r && r.msg) || 'Done.'); }).catch(function(e){ modOut((e && e.message) || String(e)); }); return; }
  if(a==='fly'){ MOD.fly = !MOD.fly; if(window.FELT_CASINO) window.FELT_CASINO.fly = MOD.fly; modPaint(); return; }
  var v = function(id){ var e = document.getElementById(id); return e ? e.value.trim() : ''; };
  var arg = { act: a, name: v('modName'), amount: +v('modAmt').replace(/[^\d]/g,'') || 0, why: v('modWhy') };
  if(a!=='online' && !arg.name){ modOut('Type a player name first.'); return; }
  if((a==='remove' || a==='ban') && !window.confirm((a==='remove' ? 'Remove the account ' : 'Ban ')+arg.name+'?')) return;
  modOut('…');
  cCall('mod', arg).then(function(r){
    if(r && r.list) modOut(r.list.length ? r.list.map(function(p){ return p.name+' ('+fmt(p.bank)+(p.banned?', banned':'')+')'; }).join(', ') : 'Nobody else online.');
    else if(r && r.p) modOut(r.p.name+': '+fmt(r.p.bank)+' chips in the bank, '+fmt(r.p.onTables)+' on tables, '+r.p.hands+' hands'+(r.p.banned?', BANNED':'')+'.');
    else modOut((r && r.msg) || 'Done.');
  }).catch(function(e){ modOut((e && e.message) || String(e)); });
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-mod]'); if(!t) return;
  e.preventDefault(); e.stopPropagation();
  var a = t.getAttribute('data-mod');
  if(a==='open'){ if(!(CP.me && CP.me.admin)) return; MOD.open = true; CZ.sheet = null; if(typeof czRender==='function') czRender(); modPaint(); return; }
  modAct(a);
}, true);
document.addEventListener('keydown', function(e){ var p = document.getElementById('modPanel'); if(p && p.contains(e.target)) e.stopPropagation(); }, true);
if(window.FELT_NET) window.FELT_NET.on('comp.banned', function(d){
  cSetTok(null); try{ localStorage.removeItem('felt.snap'+(C_SFX?'.'+C_SFX:'')); }catch(e){}
  CP.me = null; toast((d && d.msg) || 'Signed out.'); setTimeout(function(){ location.reload(); }, 2500);
});
(function(){ var s = document.createElement('style'); s.textContent =
  '#modPanel{position:fixed;right:18px;top:70px;z-index:900;width:360px;background:rgba(14,16,20,.96);color:#eee;border:1px solid rgba(212,175,95,.5);border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.5);font:14px/1.35 system-ui,sans-serif}'+
  '#modPanel .mod-in{padding:14px}#modPanel .mod-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;color:#d4af5f;font-size:15px}'+
  '#modPanel .mod-h button{background:none;border:0;color:#aaa;font-size:20px;cursor:pointer}#modPanel label{display:block;font-size:12px;color:#aaa;margin:6px 0}'+
  '#modPanel input{display:block;width:100%;box-sizing:border-box;margin-top:3px;padding:7px 9px;border-radius:7px;border:1px solid #333;background:#1b1e24;color:#fff;font:inherit}'+
  '#modPanel .mod-row{display:flex;gap:6px;margin-top:8px}#modPanel .mod-row button{flex:1;padding:8px 4px;border-radius:7px;border:1px solid #3a3f48;background:#232730;color:#eee;cursor:pointer;font:600 12px system-ui}'+
  '#modPanel .mod-row button:hover{background:#2d323c}#modPanel .mod-red{border-color:#7a3030!important;color:#ff9b9b!important}#modPanel .mod-on{background:#5a4a20!important;border-color:#d4af5f!important}'+
  '#modPanel .mod-out{margin-top:10px;font-size:12px;color:#cfcfcf;min-height:2.6em;max-height:46vh;overflow:auto}'+
  '#modPanel .mod-rep{border-top:1px solid #2a2e36;padding:8px 0}#modPanel .mod-rep .mod-row{margin-top:5px}#modPanel .mod-approved i{color:#8fd18f}#modPanel .mod-rejected i{color:#ff9b9b}#modPanel .mod-done i{color:#9bb7ff}'+
  '#modShot{position:fixed;inset:0;z-index:950;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;cursor:pointer}#modShot>div{max-width:90vw;max-height:90vh;overflow:auto;color:#eee;font:14px system-ui;text-align:center}#modShot img{max-width:88vw;max-height:70vh;display:block;margin:0 auto 10px;border-radius:8px}';
  document.head.appendChild(s); })();

/* the owner's typed messages reach everyone as a banner across the top (5.30) */
function feltAnnounce(d){
  if(!d || !d.text) return; var el = document.getElementById('feltAnn');
  if(!el){ el = document.createElement('div'); el.id = 'feltAnn'; el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:900;max-width:min(680px,92vw);padding:12px 18px;border-radius:12px;background:rgba(16,18,22,.94);border:1px solid #c9a45c;color:#f4ecd8;font:600 15px Inter,system-ui;box-shadow:0 10px 30px rgba(0,0,0,.45);text-align:center;transition:opacity .4s;cursor:pointer';
    el.onclick = function(){ el.style.opacity = '0'; }; document.body.appendChild(el); }
  el.innerHTML = '<small style="display:block;color:#c9a45c;font-size:11px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:3px">'+esc(d.name||'Moderator')+'</small>'+esc(d.text);
  el.style.fontSize = d.big ? '30px' : '15px'; el.style.padding = d.big ? '26px 34px' : '12px 18px'; el.style.top = d.big ? '30%' : '64px'; el.style.borderWidth = d.big ? '2px' : '1px';
  if(d.big && typeof cinema==='function') try{ cinema(d.text, 'Check your bank', 3); }catch(_){}
  el.style.opacity = '1'; clearTimeout(el._t); el._t = setTimeout(function(){ el.style.opacity = '0'; }, 12000);
  if(typeof sound==='function') try{ sound('chip'); }catch(_){}
}
(function annHook(){ if(window.FELT_NET && FELT_NET.on){ FELT_NET.on('felt.announce', feltAnnounce); } else setTimeout(annHook, 500); })();
document.addEventListener('keydown', function(e){ var t = e.target; if(!t || (t.id!=='meetSay' && t.id!=='meetAmt')) return; e.stopPropagation(); if(e.key==='Enter'){ var b = document.querySelector(t.id==='meetSay' ? '[data-meet="sayt"]' : '[data-meet="givec"]'); if(b) b.click(); } }, true);
