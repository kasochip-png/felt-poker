
// ---------- props everyone sees, trails, and pranks (the 3D side lives in casino-fun.js) ----------
var FUN = { sel:null, pend:null, busy:false };
try{ FUN.sel = localStorage.getItem('felt.prank'); }catch(e){}
var PRANK_DESC = {
  k_snow:'A quick snowball to the head. Everyone starts with 5 free.', k_water:'Splash! They drip for a few seconds.',
  k_pie:'A cream pie right in the face. It slides off after a bit.', k_whoopee:'Slides under their feet. Pffft.',
  k_stink:'A little green cloud and some flies follow them around.', k_glitter:'They sparkle for 25 seconds.',
  k_clown:'Red nose, rainbow wig, big smile. Lasts 40 seconds.', k_shrink:'Zap! They walk around tiny for 20 seconds.',
  k_chicken:'Comb, beak, wings and a lot of clucking for 30 seconds.',
  k_slime:'Hits their SCREEN: it goes green and slimy for 6 seconds.', k_ink:'Hits their SCREEN: big black ink splats for 5 seconds.',
  k_dizzy:'Hits their SCREEN: everything wobbles and swirls for 6 seconds.', k_party:'Hits their SCREEN: a burst of confetti for 5 seconds.'
};
// screen pranks: what the person who got hit sees (click to wipe it off early)
function funScreenFx(kind, secs, from){
  var old = document.getElementById('fxScreen'); if(old) old.remove();
  var host = document.querySelector('#czHost canvas, canvas'); var el = document.createElement('div'); el.id = 'fxScreen'; el.className = 'fx-'+kind; el.title = 'Click to wipe it off';
  var h = '';
  if(kind==='slime'){ for(var i=0;i<14;i++) h += '<i style="left:'+(Math.random()*100).toFixed(1)+'%;width:'+(30+Math.random()*70|0)+'px;animation-delay:'+(Math.random()*0.8).toFixed(2)+'s;animation-duration:'+(2.5+Math.random()*3).toFixed(2)+'s"></i>'; }
  if(kind==='ink'){ for(var j=0;j<6;j++) h += '<b style="left:'+(5+Math.random()*80).toFixed(1)+'%;top:'+(5+Math.random()*75).toFixed(1)+'%;width:'+(120+Math.random()*220|0)+'px;transform:rotate('+(Math.random()*360|0)+'deg)"></b>'; }
  if(kind==='party'){ var cs=['#ff4d6d','#ffd23f','#3ec1ff','#7cf06b','#c86bff']; for(var k=0;k<90;k++) h += '<u style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+cs[k%5]+';animation-delay:'+(Math.random()*1.5).toFixed(2)+'s;animation-duration:'+(2+Math.random()*2.5).toFixed(2)+'s"></u>'; }
  el.innerHTML = h+'<span class="fx-who">'+esc(from||'Someone')+' got you!</span>';
  document.body.appendChild(el);
  if(kind==='dizzy' && host){ host.classList.add('fx-dizzy'); }
  var end = function(){ el.classList.add('out'); if(host) host.classList.remove('fx-dizzy'); setTimeout(function(){ el.remove(); }, 600); };
  var t = setTimeout(end, (secs||5)*1000); el.addEventListener('click', function(){ clearTimeout(t); end(); });
  sound(kind==='party' ? 'win' : 'chip');
}
(function(){ var s = document.createElement('style'); s.textContent =
  '#fxScreen{position:fixed;inset:0;z-index:860;pointer-events:auto;overflow:hidden;cursor:pointer;transition:opacity .6s}#fxScreen.out{opacity:0}'+
  '#fxScreen .fx-who{position:absolute;left:50%;top:18%;transform:translateX(-50%);font:800 22px system-ui;color:#fff;text-shadow:0 2px 8px #000;letter-spacing:.5px}'+
  '.fx-slime{background:radial-gradient(ellipse at 50% 0%,rgba(120,255,80,.72),rgba(40,170,30,.55) 60%,rgba(20,110,20,.62));backdrop-filter:blur(2px)}'+
  '.fx-slime i{position:absolute;top:-30px;height:70vh;border-radius:0 0 50px 50px;background:linear-gradient(#6dff4a,#2fbf1a);box-shadow:inset -6px 0 10px rgba(0,0,0,.2),0 0 12px rgba(120,255,80,.6);animation:fxdrip ease-in forwards}'+
  '@keyframes fxdrip{from{transform:translateY(-70vh)}to{transform:translateY(40vh)}}'+
  '.fx-ink b{position:absolute;height:0;padding-bottom:0;aspect-ratio:1;border-radius:46% 54% 41% 59%/55% 43% 57% 45%;background:radial-gradient(circle at 40% 40%,#1a1a22,#000 70%);box-shadow:30px 20px 0 -18px #000,-40px 30px 0 -24px #000,10px -46px 0 -26px #000;animation:fxink .25s ease-out both}'+
  '@keyframes fxink{from{transform:scale(.2)}}'+
  '.fx-party{background:rgba(255,255,255,.05)}.fx-party u{position:absolute;top:-20px;width:10px;height:16px;border-radius:2px;animation:fxconf linear forwards}'+
  '@keyframes fxconf{from{transform:translateY(0) rotate(0)}to{transform:translateY(110vh) rotate(720deg)}}'+
  '.fx-dizzy{animation:fxdizzy 1.6s ease-in-out infinite;filter:hue-rotate(90deg) saturate(1.8) blur(1.5px)}'+
  '@keyframes fxdizzy{0%,100%{transform:rotate(-4deg) scale(1.06)}50%{transform:rotate(4deg) scale(1.1) skewX(4deg)}}'+
  '.fx-dizzy-fs{background:radial-gradient(circle,rgba(200,100,255,.15),rgba(80,0,140,.3))}';
  document.head.appendChild(s); })();
function funAmmo(){ return (CP.me && CP.me.ammo) || {}; }
function funSel(){
  var a = funAmmo(), SH = window.FELT_SHOP; if(!SH) return null;
  if(FUN.sel && SH.BY[FUN.sel] && a[FUN.sel]>0) return FUN.sel;
  var C = window.FELT_CASINO, xm = !C || C.xmasOn;   // after Christmas the free snowballs stop showing on the HUD (still in the prank menu)
  var ids = SH.ITEMS.filter(function(it){ return it.slot==='prank' && a[it.id]>0 && (xm || it.id!=='k_snow'); });
  return ids.length ? ids[0].id : null;
}
function funVerb(id, n){ var it = window.FELT_SHOP.BY[id]; return ((it && it.verb) || 'pranked {n}').replace('{n}', n); }
// prop use goes through the server so everyone nearby sees the same coin flip
function funPlayMine(id, r){ var C = window.FELT_CASINO; if(!C) return; var x = C.playProp('me', id, r); if(x && x.text) setTimeout(function(){ toast(x.text); }, x.delay||0); }
function funPropUse(id){
  if(!CP.me || !window.FELT_NET) return false;
  if(FUN.pend) return true;
  FUN.pend = { id:id, t:setTimeout(function(){ var p = FUN.pend; FUN.pend = null; if(p) funPlayMine(p.id, null); }, 1500) };
  cCall('lobby.act', {kind:'prop', id:id}).catch(function(){ var p = FUN.pend; if(!p) return; clearTimeout(p.t); FUN.pend = null; funPlayMine(p.id, null); });
  return true;
}
function funEmote(d){
  var C = window.FELT_CASINO, myId = CP.me && CP.me.player && CP.me.player.id, mine = d.id === myId; if(!C) return;
  if(d.kind==='prop'){
    if(mine){ if(FUN.pend){ clearTimeout(FUN.pend.t); FUN.pend = null; } funPlayMine(d.prop, d.r); return; }
    var r = C.playProp(d.id, d.prop, d.r); if(r && r.text) setTimeout(function(){ C.peerSay(d.id, r.text); }, r.delay||0);
    return;
  }
  if(d.kind==='cele'){ var x = C.playCele(mine ? 'me' : d.id, d.cele); if(x && !mine) C.peerSay(d.id, x); else if(x) toast(x); return; }
  if(d.kind==='prank'){
    var toMe = d.to === myId;
    C.prankHit(mine ? 'me' : d.id, toMe ? 'me' : d.to, d.prank);
    var PI = window.FELT_SHOP && FELT_SHOP.BY ? FELT_SHOP.BY[d.prank] : null;
    if(toMe && PI && PI.screen) funScreenFx(PI.screen, PI.secs, d.name);
    if(toMe) toast(d.name+' '+funVerb(d.prank, 'you')+'!');
  }
}
// throwing: G, the Throw button, or Prank in the meet bar
function funThrow(){
  if(!CP.me) return; var C = window.FELT_CASINO; if(!C) return;
  var sel = funSel(); if(!sel){ CZ.shopTab='prank'; czShop(); return; }
  var tg = C.prankTarget(); if(!tg){ toast('Nobody close enough. Walk up to someone first.'); return; }
  funThrowAt(sel, tg);
}
function funThrowAt(sel, tg){
  if(FUN.busy || !sel || !tg) return; FUN.busy = true;
  cCall('lobby.act', {kind:'prank', prank:sel, to:tg.to||null, guest:tg.guest||null}).then(function(r){
    FUN.busy = false; if(CP.me && r && r.ammo) CP.me.ammo = r.ammo;
    var C = window.FELT_CASINO, left = (r && r.ammo && r.ammo[sel]) || 0;
    if(tg.guest && C) C.prankHit('me', {guest:tg.guest}, sel);
    toast('You '+funVerb(sel, tg.name)+'! '+(left ? left+' left' : 'That was your last one'));
    czPropPaint(); if(MEET.id) czMeetPaint();
  }).catch(function(err){ FUN.busy = false; toast((err&&err.message)||'Couldn’t do that.'); });
}
function funMeetBtn(){ return funSel() ? '<button data-fun="meet">Prank</button>' : ''; }
function funCele(){
  var id = CP.me && CP.me.look && CP.me.look.cele; if(!id){ if(CP.me){ CZ.shopTab='cele'; czShop(); } return; }
  cCall('lobby.act', {kind:'cele', id:id}).catch(function(err){ var m = (err&&err.message)||''; if(/first/.test(m)){ var C = window.FELT_CASINO, x = C && C.playCele('me', id); if(x) toast(x); } else toast(m||'Couldn’t do that.'); });
}
function funCelePaint(){
  var el = $('czCele'); if(!el) return; var id = CP.me && CP.me.look && CP.me.look.cele, it = id && window.FELT_SHOP.BY[id];
  if(!it || CZ.sheet || CP.modal){ el.className = 'czprop czcele'; return; }
  var h = (czTouch()?'':'<kbd>V</kbd>')+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(PROP_SVG[id]||'')+'</svg><span>'+esc(it.verb||it.name)+'</span>';
  if(el._h!==h){ el._h = h; el.innerHTML = h; } el.className = 'czprop czcele on';
}
function funPrankPaint(){
  funCelePaint();
  var el = $('czPrank'); if(!el) return;
  var sel = CP.me && funSel(), it = sel && window.FELT_SHOP.BY[sel];
  if(!it || CZ.sheet || CP.modal){ el.className = 'czprop czprank'; return; }
  var h = (czTouch()?'':'<kbd>G</kbd>')+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(PROP_SVG[sel]||'')+'</svg><span>'+esc(it.name)+' · '+funAmmo()[sel]+'</span>';
  if(el._h!==h){ el._h = h; el.innerHTML = h; } el.className = 'czprop czprank on';
}
function funPrankShop(){
  var SH = window.FELT_SHOP, a = funAmmo(), me = CP.me, sel = FUN.sel && SH.BY[FUN.sel] ? FUN.sel : (funSel() || 'k_snow'), it = SH.BY[sel];
  var h = '<div class="czitems">';
  SH.ITEMS.filter(function(x){ return x.slot==='prank'; }).forEach(function(x){
    h += '<button class="czit'+(sel===x.id?' on':'')+'" data-czi="'+x.id+'">'+czSwatch(x)+'<b>'+esc(x.name)+'</b><small>'+(a[x.id] ? 'You have '+a[x.id] : x.pack+' for '+ICO.chip+fmt(x.price))+'</small></button>';
  });
  h += '</div><p class="fine"><b>'+esc(it.name)+'.</b> '+esc(PRANK_DESC[sel]||'')+' Walk up to someone and press G or tap Throw. Floor guests count too.</p>';
  h += '<div class="cbtns czshopbar"><button class="btn gold" data-fun="buy" data-id="'+sel+'"'+(me.player.bank<it.price||CP.busy?' disabled':'')+'>Buy '+it.pack+' · '+fmt(it.price)+'</button><button class="btn ghost" data-cz="back">Done</button></div>';
  h += '<label class="czpk"><input type="checkbox" data-fun="optin"'+(me.pranksOff?'':' checked')+'> Let other players prank me</label>';
  h += '<p class="fine">Bank '+fmt(me.player.bank)+'. Pranks are harmless and wear off in seconds.</p>';
  return h;
}
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-fun]'); if(!t) return;
  var k = t.getAttribute('data-fun');
  if(k==='throw'){ e.preventDefault(); funThrow(); return; }
  if(k==='cele'){ e.preventDefault(); funCele(); return; }
  if(k==='meet'){ e.preventDefault(); if(MEET.id) funThrowAt(funSel(), {to:MEET.id, name:MEET.name}); return; }
  if(k==='buy'){ e.preventDefault(); var id = t.getAttribute('data-id'); CP.busy = true; CP.err = ''; czSheet();
    cCall('comp.buy', {id:id}).then(function(r){ CP.busy = false; cGotMe(r); FUN.sel = id; try{ localStorage.setItem('felt.prank', id); }catch(e2){} sound('win'); var it = window.FELT_SHOP.BY[id]; toast('+'+it.pack+' '+it.name.toLowerCase()+'. Press G near someone!'); czSheet(); czPropPaint(); })
      .catch(function(err){ CP.busy = false; CP.err = (err&&err.message)||'Couldn’t buy that.'; czSheet(); });
    return; }
});
document.addEventListener('change', function(e){
  var t = e.target; if(!t || t.getAttribute('data-fun')!=='optin') return;
  cCall('lobby.act', {kind:'pranks', off:!t.checked}).then(function(r){ cGotMe(r); toast(t.checked ? 'Pranks are on. Have fun!' : 'Nobody can prank you now.'); })
    .catch(function(err){ t.checked = !t.checked; toast((err&&err.message)||'Walk into the casino first.'); });
});
// remember which prank you picked in the Boutique
var _funSelSave = setInterval(function(){ if(FUN.sel){ try{ if(localStorage.getItem('felt.prank')!==FUN.sel) localStorage.setItem('felt.prank', FUN.sel); }catch(e){} } }, 2000);
// sounds for props and pranks, quieter the further away they happen
window.feltSfx = function(type, dist){
  if(!PREF.sound) return; var ac = AC; if(!ac || ac.state!=='running') return;
  var vol = Math.max(0.15, 1 - (dist||0)/20), t0 = ac.currentTime;
  function env(g, at, a, peak, dur){ g.gain.setValueAtTime(0.0001, t0+at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak*vol), t0+at+a); g.gain.exponentialRampToValueAtTime(0.0001, t0+at+dur); }
  function osc(type2, f0, f1, at, dur, peak, a){ var o = ac.createOscillator(), g = ac.createGain(); o.type = type2; o.frequency.setValueAtTime(f0, t0+at); if(f1) o.frequency.exponentialRampToValueAtTime(f1, t0+at+dur); env(g, at, a||0.01, peak, dur); o.connect(g); g.connect(ac.destination); o.start(t0+at); o.stop(t0+at+dur+0.05); return o; }
  function nz(at, dur, f, q, peak, f1, type2){ var len = Math.floor(ac.sampleRate*dur), b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0); for(var i=0;i<len;i++) d[i] = Math.random()*2-1; var s = ac.createBufferSource(); s.buffer = b; var fl = ac.createBiquadFilter(); fl.type = type2||'bandpass'; fl.frequency.setValueAtTime(f, t0+at); if(f1) fl.frequency.exponentialRampToValueAtTime(f1, t0+at+dur); fl.Q.value = q||1; var g = ac.createGain(); env(g, at, 0.01, peak, dur); s.connect(fl); fl.connect(g); g.connect(ac.destination); s.start(t0+at); }
  if(type==='whoosh') nz(0, 0.35, 600, 1.2, 0.25, 2600);
  else if(type==='squeak'){ osc('square', 900, 1700, 0, 0.12, 0.05); osc('square', 1600, 800, 0.13, 0.25, 0.05); }
  else if(type==='honk'){ osc('sawtooth', 233, 0, 0, 0.55, 0.12, 0.02); osc('sawtooth', 311, 0, 0, 0.55, 0.09, 0.02); osc('sawtooth', 466, 0, 0, 0.55, 0.05, 0.02); }
  else if(type==='pop'){ osc('sine', 700, 1400, 0, 0.06, 0.12); osc('sine', 900, 1800, 0.25, 0.06, 0.1); osc('sine', 600, 1200, 0.5, 0.06, 0.1); }
  else if(type==='magic'){ [1319,1568,1760,2093,2637].forEach(function(f,i){ osc('triangle', f, 0, i*0.07, 0.4, 0.05); }); }
  else if(type==='beat'){ for(var i=0;i<8;i++){ osc('sine', 120, 45, i*0.4, 0.2, 0.25); if(i%2) nz(i*0.4, 0.12, 2500, 0.8, 0.15); nz(i*0.4+0.2, 0.04, 8000, 1, 0.06, 0, 'highpass'); } }
  else if(type==='boom'){ nz(0, 1.2, 300, 0.6, 0.5, 60, 'lowpass'); osc('sine', 90, 30, 0, 0.8, 0.3); for(var j=0;j<10;j++) nz(0.3+Math.random()*0.8, 0.05, 5000, 2, 0.08); }
  else if(type==='cash'){ for(var c=0;c<14;c++) nz(c*0.16, 0.04, 4200+Math.random()*1200, 4, 0.18); osc('triangle', 2093, 0, 0, 0.3, 0.05); osc('triangle', 2637, 0, 0.08, 0.4, 0.05); }
  else if(type==='cheer') nz(0, 1.0, 1200, 0.4, 0.15, 800);
  else if(type==='splat'){ nz(0, 0.25, 500, 0.7, 0.45, 150); osc('sine', 160, 60, 0, 0.2, 0.15); }
  else if(type==='splash'){ nz(0, 0.5, 1800, 0.6, 0.35, 500); }
  else if(type==='puff') nz(0, 0.3, 900, 0.5, 0.25, 300);
  else if(type==='pfft'){ var o = osc('sawtooth', 95, 70, 0.05, 0.9, 0.12, 0.03); var l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 23; lg.gain.value = 30; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0+1); nz(0.05, 0.9, 200, 0.8, 0.15); }
  else if(type==='zap'){ osc('sawtooth', 2000, 200, 0, 0.35, 0.07); osc('square', 1200, 300, 0, 0.35, 0.03); }
  else if(type==='shrink'){ osc('sine', 1200, 2400, 0, 0.5, 0.08); osc('triangle', 600, 1200, 0.05, 0.45, 0.05); }
  else if(type==='cluck'){ for(var q=0;q<3;q++){ osc('square', 520, 380, q*0.16, 0.09, 0.06); nz(q*0.16, 0.07, 1400, 3, 0.08); } }
};
// icons for the new props, pranks, trails and looks
Object.assign(PROP_SVG, {
  k_slime:'<path d="M5 4h14l-2 6c0 2 1 3 1 5a6 6 0 0 1-12 0c0-2 1-3 1-5z"/><path d="M9 15v3M14 14v5"/>',
  k_ink:'<path d="M12 3c3 0 4 3 6 4s3 4 1 6-1 5-4 6-5 1-7-1-4-3-3-6 2-4 3-6 2-3 4-3z"/>',
  k_dizzy:'<path d="M9 3h6M10 3v5l-4 9a3 3 0 0 0 3 4h6a3 3 0 0 0 3-4l-4-9V3"/><path d="M8 15h8"/>',
  k_party:'<path d="M4 20l5-14 9 9z"/><path d="M14 4l1-2M18 8l2-1M16 5l2-2"/>',
  p_rose:'<path d="M12 22V11"/><path d="M12 11c-3 0-5-2-5-5 2 0 3 1 3 1s0-3 2-4c2 1 2 4 2 4s1-1 3-1c0 3-2 5-5 5z"/><path d="M12 17c-2 0-4-1-4-3 2 0 4 1 4 3z"/>',
  p_foam:'<path d="M9 21v-6l-2-2V9h8v4l-2 2v6zM11 9V3h2v6"/>',
  p_chicken:'<path d="M6 20c4-2 6-6 6-10 0-3 1-6 4-6 1 0 2 1 2 2l2 1-2 1c0 4-3 6-6 8l-6 4z"/><path d="M16 3l1-1"/>',
  p_horn:'<rect x="4" y="10" width="6" height="10" rx="2"/><path d="M10 13l9-6v12l-9-6"/><path d="M6 10V7h2v3"/>',
  p_bubbles:'<circle cx="15" cy="7" r="4"/><circle cx="7" cy="9" r="2"/><circle cx="18" cy="15" r="2"/><path d="M13 10L5 21"/>',
  p_wand:'<path d="M4 20L15 9"/><path d="M17 3l1 2.5L20.5 6 18 7l-1 2.5L16 7l-2.5-1L16 5z"/>',
  p_boombox:'<rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="8" cy="14" r="3"/><circle cx="16" cy="14" r="3"/><path d="M7 8V5h10v3"/>',
  p_rocket:'<path d="M12 2c3 3 3 8 0 13-3-5-3-10 0-13z"/><path d="M9 12l-2 3h3M15 12l2 3h-3M12 15v7"/>',
  p_confetti:'<path d="M4 20l5-12 7 7z"/><path d="M14 4v2M18 6l-1 1M20 10h-2M15 9l3-3"/>',
  p_umbrella:'<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v7a2 2 0 0 1-4 0"/>',
  p_globe:'<circle cx="12" cy="10" r="7"/><path d="M7 21h10l-1-4H8z"/><path d="M10 8h.01M14 7h.01M12 11h.01"/>',
  p_camera:'<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13" r="4"/><path d="M8 7l2-3h4l2 3"/>',
  p_cake:'<rect x="4" y="12" width="16" height="8" rx="1"/><path d="M4 15h16M8 12V9M12 12V9M16 12V9"/>',
  p_moneygun:'<path d="M3 8h14v5H9l-1 6H5l1-6H3z"/><path d="M17 9h4M19 6l2-2M19 12l2 2"/>',
  t_sparkle:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  t_hearts:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  t_bubbles:'<circle cx="9" cy="14" r="5"/><circle cx="17" cy="7" r="3"/><circle cx="18" cy="17" r="2"/>',
  t_fire:'<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-4 9-2-1-3-3-3-3s-2 2-2 6c0 4 3 7 7 7z"/>',
  t_chips:'<ellipse cx="12" cy="8" rx="7" ry="3"/><path d="M5 8v4c0 1.7 3 3 7 3s7-1.3 7-3V8M5 12v4c0 1.7 3 3 7 3s7-1.3 7-3v-4"/>',
  t_rainbow:'<path d="M3 18a9 9 0 0 1 18 0"/><path d="M6.5 18a5.5 5.5 0 0 1 11 0"/><path d="M10 18a2 2 0 0 1 4 0"/>',
  k_snow:'<circle cx="12" cy="12" r="7"/><path d="M9 10h.01M14 9h.01M12 14h.01"/>',
  k_water:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
  k_pie:'<path d="M3 13h18l-2 5H5z"/><path d="M4 13c1-4 4-6 8-6s7 2 8 6"/><circle cx="12" cy="6" r="1.5"/>',
  k_whoopee:'<ellipse cx="11" cy="14" rx="8" ry="4"/><path d="M19 14h3M20 11l2-1M20 17l2 1"/>',
  k_stink:'<path d="M8 20h8l-1-9H9z"/><path d="M10 11V8h4v3"/><path d="M7 6c1-2 3-2 3-4M14 5c1-2 3-2 3-3"/>',
  k_glitter:'<path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/><path d="M5 16l.6 1.4L7 18l-1.4.6L5 20l-.6-1.4L3 18l1.4-.6z"/>',
  k_clown:'<circle cx="12" cy="13" r="2.5"/><path d="M5 9a4 4 0 0 1 4-5 4 4 0 0 1 6 0 4 4 0 0 1 4 5"/><path d="M8 17c2 2 6 2 8 0"/>',
  k_shrink:'<path d="M3 12h9"/><path d="M12 8l4 4-4 4"/><circle cx="19" cy="12" r="2"/>',
  k_chicken:'<path d="M8 20c-3-2-4-5-3-8 1-4 4-6 7-6 0-2 2-3 3-2 1 0 1 2 0 2l3 2-3 1c1 3 0 7-3 10z"/><path d="M13 4l1-2 1 2"/>'
});
window.__feltFun = { get sel(){ return FUN.sel; }, set sel(v){ FUN.sel = v; czPropPaint(); }, throwAt: funThrowAt, call: function(n, a){ return cCall(n, a); } };   // read-only-ish hook for the automated tests
// ---------- Boutique extras: Featured shelf, outfits, Surprise me, titles, wish list, gifting ----------
var FUNW = new Set(); try{ (JSON.parse(localStorage.getItem('felt.wish')||'[]')||[]).forEach(function(id){ FUNW.add(id); }); }catch(e){}
function funWishSave(){ try{ localStorage.setItem('felt.wish', JSON.stringify(Array.from(FUNW))); }catch(e){} }
function funLeft(ms){ var h = Math.max(0, Math.floor(ms/3600000)), d = Math.floor(h/24); return d ? d+'d '+(h%24)+'h' : h ? h+'h '+Math.floor(ms/60000)%60+'m' : Math.max(1, Math.floor(ms/60000))+'m'; }
function funWeekHead(WK){ return '<p class="czweek"><b>This week:</b> '+WK.off+'% off five looks, plus a limited drop that vaults when the shelf changes. New shelf in '+funLeft(WK.ends-Date.now())+'.</p>'; }
function funWantBtns(it){
  var h = '<button class="btn ghost czstar'+(FUNW.has(it.id)?' on':'')+'" data-fun="wish" data-id="'+it.id+'" title="Wish list">'+(FUNW.has(it.id)?'★':'☆')+'</button>';
  var fr = (CZ.friends && CZ.friends.friends) || [];
  if(!it.pack){
    if(FUN.giftFor===it.id && fr.length) h += '</div><div class="cbtns czgiftto"><span>Gift to</span>'+fr.slice(0,8).map(function(f){ return '<button class="btn ghost" data-fun="giftto" data-id="'+it.id+'" data-to="'+esc(f.id)+'">'+esc(f.name)+'</button>'; }).join('');
    else h += '<button class="btn ghost" data-fun="giftpick" data-id="'+it.id+'">Gift</button>';
  }
  return h;
}
function funMineTools(){
  var me = CP.me, SH = window.FELT_SHOP, outs = me.outfits || [], h = '<div class="czmine">';
  h += '<div class="czrow"><span class="czlbl">Outfits</span>';
  for(var i=0;i<3;i++){ var o = outs[i]; h += '<span class="czout">'+(o?'<button class="btn ghost" data-fun="owear" data-i="'+i+'">'+esc(o.name)+'</button>':'<i>Empty</i>')+'<button class="btn ghost sm" data-fun="osave" data-i="'+i+'" title="Save the look you have on here">Save</button></span>'; }
  h += '</div>';
  var ts = me.titles || [], n = (me.owned||[]).length, total = SH.ITEMS.filter(function(it){ return !it.pack && (it.price>0 || it.gift); }).length;
  h += '<div class="czrow czttl"><span>Title</span><button class="czchip'+(!me.title?' on':'')+'" data-fun="title" data-t="">None</button>'+SH.TITLES.map(function(t){ var got = ts.indexOf(t.id)>=0; return '<button class="czchip'+(me.title===t.id?' on':'')+(got?'':' lock')+'" data-fun="title" data-t="'+t.id+'"'+(got?'':' disabled title="'+esc(funNeed(t))+'"')+'>'+esc(t.name)+'</button>'; }).join('')+'</div>';
  h += '<p class="fine">Collection '+n+' / '+total+' ('+Math.round(n*100/Math.max(1,total))+'%). Titles show under your name on the floor.</p></div>';
  return h;
}
function funNeed(t){ var w = {hands:'Play '+t.n+' hands', pranks:'Pull '+t.n+' pranks', owned:'Own '+t.n+' items', spent:'Spend '+fmt(t.n)+' chips in the Boutique', refCount:'Bring '+t.n+' friends', streak:t.n+'-day streak'}; return w[t.k]||''; }
function funStyle(arg, msg){ CP.busy = true; czSheet(); return cCall('comp.style', arg).then(function(r){ CP.busy = false; cGotMe(r); if(arg.act==='wear'){ CZ.preview = JSON.parse(JSON.stringify(r.look)); czMe(true); } if(msg) toast(msg); czSheet(); }).catch(function(err){ CP.busy = false; toast((err&&err.message)||'Couldn’t do that.'); czSheet(); }); }
document.addEventListener('click', function(e){
  var t = e.target.closest && e.target.closest('[data-fun]'); if(!t) return;
  var k = t.getAttribute('data-fun'), id = t.getAttribute('data-id'), SH = window.FELT_SHOP;
  if(k==='wish'){ e.preventDefault(); if(FUNW.has(id)) FUNW.delete(id); else { FUNW.add(id); toast('Added to your wish list. We’ll tell you when you can afford it.'); } funWishSave(); czSheet(); return; }
  if(k==='giftpick'){ e.preventDefault(); FUN.giftFor = id; cCall('comp.friends').then(function(r){ CZ.friends = r; if(!(r.friends||[]).length) toast('Add a friend first, then you can send them presents.'); czSheet(); }).catch(function(){}); return; }
  if(k==='giftto'){ e.preventDefault(); var to = t.getAttribute('data-to'), it = SH.BY[id], fn = t.textContent; FUN.giftFor = null; funStyle({act:'gift', id:id, to:to}, 'You sent '+fn+' a '+it.name+'!'); return; }
  if(k==='surprise'){ e.preventDefault(); var own = {}; (CP.me.owned||[]).forEach(function(x){ own[x]=1; }); var pv = {};
    SH.SLOTS.forEach(function(sl){ var c = SH.ITEMS.filter(function(it){ return it.slot===sl.key && ((!it.price && !it.gift) || own[it.id]); }); pv[sl.key] = c.length && (sl.key==='body' || Math.random()<0.75) ? c[Math.floor(Math.random()*c.length)].id : (sl.key==='body' ? CP.me.look.body : null); });
    CZ.preview = pv; sound('flip'); czSheet(); czMe(); return; }
  if(k==='osave'){ e.preventDefault(); var i = +t.getAttribute('data-i'); funStyle({act:'save', slot:i, look:CZ.preview||CP.me.look, name:'Outfit '+(i+1)}, 'Outfit '+(i+1)+' saved.'); return; }
  if(k==='owear'){ e.preventDefault(); funStyle({act:'wear', slot:+t.getAttribute('data-i')}, 'Outfit on.'); return; }
  if(k==='title'){ e.preventDefault(); funStyle({act:'title', title:t.getAttribute('data-t')||null}, 'Title updated.'); return; }
});
// gift needs your friends list; load it when the Boutique opens
var _funShopWas = false;
setInterval(function(){
  var open = typeof CZ!=='undefined' && CZ.sheet==='shop'; if(open && !_funShopWas && CP.me && typeof czFriendsLoad==='function') czFriendsLoad(); _funShopWas = open;
  if(!CP.me || !window.FELT_SHOP || window.FELT_DEMO) return; var bank = CP.me.player.bank, own = {}; (CP.me.owned||[]).forEach(function(x){ own[x]=1; });
  // wish list: a nudge once when you can afford something you starred
  FUNW.forEach(function(id){ var it = FELT_SHOP.BY[id]; if(!it || own[id]){ FUNW.delete(id); funWishSave(); return; } var k = 'felt.wishOk.'+id; if(bank >= FELT_SHOP.priceOf(it) && !sessionStorage.getItem(k)){ sessionStorage.setItem(k, '1'); toast('You can afford '+it.name+' from your wish list!'); } });
  // prestige gear you just earned
  (CP.me.earned||[]).forEach(function(id){ var k = 'felt.earned.'+id; try{ if(localStorage.getItem(k)) return; localStorage.setItem(k, '1'); }catch(e){ return; } var it = FELT_SHOP.BY[id]; if(it) toast('Unlocked: '+it.name+'! It’s in your Boutique.'); });
}, 3000);
(function(){ var face = '<circle cx="12" cy="12" r="9"/>', ic = {
  ex_smirk: face+'<path d="M9 10h.01M15 10h.01M9 15c2 1 4 1 6-1"/>', ex_cool: face+'<path d="M7 9h4v2H7zM13 9h4v2h-4zM9 15h6"/>', ex_sleepy: face+'<path d="M8 10h3M13 10h3M11 15h2"/>',
  ex_wink: face+'<path d="M9 10h.01M14 10h3M9 15c2 2 4 2 6 0"/>', ex_hyped: face+'<path d="M9 9h.01M15 9h.01M8 13h8a4 4 0 0 1-8 0z"/>', ex_stars: face+'<path d="M9 8l.7 1.5 1.5.3-1.1 1 .3 1.6L9 11.6l-1.4.8.3-1.6-1.1-1 1.5-.3zM15 8l.7 1.5 1.5.3-1.1 1 .3 1.6-1.4-.8-1.4.8.3-1.6-1.1-1 1.5-.3zM9 15c2 2 4 2 6 0"/>',
  ex_grumpy: face+'<path d="M7 8l3 1.5M17 8l-3 1.5M9 16c2-1.5 4-1.5 6 0"/>',
  c_dance: '<circle cx="12" cy="5" r="2"/><path d="M12 7v6l-3 7M12 13l4 7M8 10l4-1 4-3"/>', c_flip: '<path d="M4 12a8 8 0 1 1 8 8"/><path d="M12 20l-3-2 3-2"/>', c_mic: '<rect x="9" y="3" width="6" height="10" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6"/>', c_rain: '<ellipse cx="12" cy="6" rx="6" ry="2.5"/><path d="M7 12v.01M12 14v.01M17 12v.01M9 18v.01M15 19v.01"/>'
}; var suit = '<path d="M8 3l4 3 4-3 4 4-3 3v11H7V10L4 7z"/>';
window.FELT_SHOP.ITEMS.forEach(function(it){ if(it.slot==='suit') ic[it.id] = suit; }); Object.assign(PROP_SVG, ic); })();
