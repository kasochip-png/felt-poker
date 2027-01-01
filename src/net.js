/* FELT web: provides the same small db/user API the game used inside Claude, backed by our Socket.IO server. */
(function(){
  window.FELT_WEB = true;
  // installable app + fast repeat loads (see /sw.js; ?nosw skips it)
  if('serviceWorker' in navigator && location.protocol!=='file:' && !/[?&]nosw\b/.test(location.search)) window.addEventListener('load', function(){ navigator.serviceWorker.register('/sw.js').catch(function(){}); });
  // ?as=2 lets a second player share this device (separate identity + name), handy for testing
  var asP = (location.search.match(/[?&]as=([A-Za-z0-9]{1,8})/)||[])[1];
  var base = window.localStorage, sfx = asP ? '.'+asP : '';
  var LS = { getItem:function(k){ return base.getItem(k+sfx); }, setItem:function(k,v){ return base.setItem(k+sfx, v); } };
  function rid(){ var a = new Uint8Array(12); crypto.getRandomValues(a); return 'u_'+Array.from(a, function(b){ return ('0'+b.toString(36)).slice(-2); }).join('').slice(0,18); }
  var uid = LS.getItem('felt.uid'); if(!uid || !/^[A-Za-z0-9_-]{4,64}$/.test(uid)){ uid = rid(); LS.setItem('felt.uid', uid); }
  // reconnect fast: retry within ~0.5-2s instead of backing off for up to 5s
  var socket = io({ transports:['websocket','polling'], reconnectionDelay:400, reconnectionDelayMax:2000, randomizationFactor:0.3 });
  // a laptop waking up or a phone switching networks: try right away instead of waiting for the next retry
  function poke(){ if(!socket.connected){ try{ socket.connect(); }catch(e){} } }
  window.addEventListener('online', poke);
  document.addEventListener('visibilitychange', function(){ if(!document.hidden) poke(); });
  // ping: measured every 8s while visible; a small note appears only when the connection is slow or shaky
  // A busy page (slow machine, big render) delays our callbacks too, which would look like lag; samples taken while
  // the page itself was stalling are thrown away so only the network shows up here.
  var rtt = 0, rtts = [], lastBeat = performance.now(), stall = 0;
  setInterval(function(){ var n = performance.now(); stall = Math.max(stall, n - lastBeat - 200); lastBeat = n; }, 200);
  function probe(){
    if(window.FELT_DEMO || document.hidden || !socket.connected) return;   // the demo has no connection to measure
    var t0 = performance.now(), done = false; stall = 0;
    setTimeout(function(){ if(!done){ done = true; if(stall < 400 && socket.connected) note(9999); } }, 6000);
    socket.emit('rtt', 0, function(){ if(done) return; done = true; var ms = Math.round(performance.now()-t0); if(stall < 150 || ms < 280) note(ms); });
  }
  function note(ms){
    rtts.push(ms); if(rtts.length>4) rtts.shift(); rtt = ms;
    var worst = Math.max.apply(null, rtts), med = rtts.slice().sort(function(a,b){ return a-b; })[rtts.length>>1];
    var el = document.getElementById('netSlow'), bad = rtts.length >= 3 && (med > 450 || worst > 3000);
    if(bad && !el){ el = document.createElement('div'); el.id = 'netSlow'; el.className = 'net-slow'; document.body.appendChild(el); }
    if(el){ if(!bad) el.remove(); else el.textContent = 'Slow connection · '+(med>=9999?'no reply':med+' ms'); }
  }
  setInterval(probe, 8000); setTimeout(probe, 2500);
  // battery saver: unplugged and under 20%, or the browser asks to save data -> the 3D casino starts in light mode
  window.FELT_SAVER = !!(navigator.connection && navigator.connection.saveData);
  try{ if(navigator.getBattery) navigator.getBattery().then(function(b){ var f = function(){ window.FELT_SAVER = window.FELT_SAVER || (!b.charging && b.level <= 0.2); }; f(); b.addEventListener('levelchange', f); b.addEventListener('chargingchange', f); }); }catch(e){}
  var docSubs = {}, colSubs = {}, ready = null, readyRes;
  function newReady(){ ready = new Promise(function(r){ readyRes = r; }); }
  newReady();
  var helloed = false;
  // subscriptions go out only after the server knows who we are (hello acked), on every (re)connect
  function hello(resub){ socket.emit('hello', {id:uid, name:LS.getItem('felt.name')||''}, function(){
    helloed = true;
    if(resub){ Object.keys(docSubs).forEach(function(p){ socket.emit('sub', p); }); Object.keys(colSubs).forEach(function(p){ socket.emit('sub', p); }); }
    readyRes();
  }); }
  // forced update: if the server comes back with a different build, reload so everyone is on the new version
  socket.on('ver', function(v){
    if(!window.FELT_VER){ window.FELT_VER = v; return; }
    if(v===window.FELT_VER || window.FELT_RELOADING) return;
    window.FELT_RELOADING = true;
    var d = document.createElement('div'); d.className = 'felt-upd'; d.innerHTML = '<div><b>FELT just updated</b><span>Loading the new version…</span></div>'; document.body.appendChild(d);
    setTimeout(function(){ location.reload(); }, 2500);
  });
  var everConnected = false, reconnAt = 0;
  socket.on('connect', function(){
    if(everConnected) reconnAt = Date.now(); everConnected = true;
    hello(true);
    var b = document.getElementById('netbar'); if(b) b.remove();
  });
  socket.on('disconnect', function(){
    helloed = false; newReady();
    if(!document.getElementById('netbar')){ var d=document.createElement('div'); d.id='netbar'; d.textContent='Reconnecting…'; document.body.appendChild(d); }
  });
  function call(ev, arg){
    return ready.then(function(){ return new Promise(function(res, rej){
      var done = false, late = function(){ if(!done){ done=true; var e=new Error('timeout'); e.code='unavailable'; rej(e); } },
          t = setTimeout(function(){ t = setTimeout(late, 4000); }, 4000);   // in two halves: after a long freeze the answer that is already waiting gets read first
      socket.emit(ev, arg, function(r){ if(done) return; done=true; clearTimeout(t); if(r && r.error){ var e=new Error(r.message||r.error); e.code=r.error; e.data=r.data; rej(e); } else res(r); });
    }); });
  }
  function snap(path, d){ return {id:path.split('/').pop(), exists:d!=null, data:function(){ return d==null?undefined:JSON.parse(JSON.stringify(d)); }, metadata:{fromCache:false, hasPendingWrites:false}}; }
  socket.on('doc', function(m){ var l = docSubs[m.path]; if(l) l.slice().forEach(function(f){ f(snap(m.path, m.data)); }); });
  socket.on('col', function(m){ var l = colSubs[m.path]; if(l){ var qs = {docs:m.docs.map(function(x){ return snap(x.path, x.data); }), size:m.docs.length, empty:!m.docs.length, metadata:{fromCache:false}}; l.slice().forEach(function(f){ f(qs); }); } });
  function listen(map, path, fn){
    (map[path] = map[path] || []).push(fn);
    // first listener subscribes; if we're offline or mid-handshake, the (re)connect handler subscribes everything
    if(map[path].length===1 && socket.connected && helloed) socket.emit('sub', path);
    return function(){ var l = map[path]; if(!l) return; var i = l.indexOf(fn); if(i>=0) l.splice(i,1); if(!l.length){ delete map[path]; socket.emit('unsub', path); } };
  }
  function docRef(path){
    return {
      path:path, id:path.split('/').pop(),
      get:function(){ return call('get', path).then(function(r){ return snap(path, r.data); }); },
      set:function(d){ return call('set', {path:path, data:d}).then(function(){}); },
      cas:function(d, expect){ return call('cas', {path:path, data:d, expect:expect}); },
      delete:function(){ return call('del', path).then(function(){}); },
      acquire:function(o){ return call('acquire', {path:path, holder:o.holder, ttlMs:o.ttlMs}); },
      onSnapshot:function(next){ return listen(docSubs, path, next); },
      collection:function(p){ return colRef(path+'/'+p); }
    };
  }
  function colRef(path){ return {path:path, doc:function(id){ return docRef(path+'/'+id); }, onSnapshot:function(next){ return listen(colSubs, path, next); }}; }
  var db = {doc:docRef, collection:colRef};
  // competitive mode (saved chips): direct server calls + bank updates
  window.FELT_NET = { ping:function(){ return rtt; }, reconnectedAt:function(){ return reconnAt; }, call:call, emit:function(ev, d){ if(socket.connected) socket.volatile.emit(ev, d); }, on:function(ev, fn){
    // the single-player demo stays calm: no news, reminders or announcements, and bonus notes don't pop up (the numbers still update)
    if(window.FELT_DEMO){ if(/^(comp\.(friendsat|friends|challenge|mission|reset)|felt\.(notice|jackpot|mailpush|announce)|live\.(hot|record|milestone)|beg\.|kart\.record|xmas\.)/.test(ev)) return;
      if(ev==='comp.bank' || ev==='comp.xp' || ev==='felt.lucky' || ev==='live.goal'){ var f0 = fn; fn = function(d){ d = Object.assign({}, d); delete d.note; delete d.change; delete d.up; delete d.hit; d.quiet = true; f0(d); }; } }
    socket.on(ev, fn); }, onConnect:function(fn){ socket.on('connect', fn); } };
  var user = {
    id:function(){ return Promise.resolve(uid); },
    can:function(){ return Promise.resolve(true); },
    profiles:function(ids){ return call('profiles', ids); },
    name:function(){ return LS.getItem('felt.name')||''; },
    setName:function(n){ n = String(n||'').trim().slice(0,20); if(!n) return; LS.setItem('felt.name', n); hello(); }
  };
  var askP = null;
  function askName(force){
    if(askP) return askP;   // already asking: everyone waits on the same answer
    return new Promise(function(res){
      if(LS.getItem('felt.name')) return res();
      // the 3D casino opens straight away; we ask for a name later, only if they go to a casual table
      if(!force && !/#room-/.test(location.hash) && !/[?&]classic\b/.test(location.search) && !/[?&]as=/.test(location.search)) return res();
      var w = document.createElement('div'); w.className='modal namegate';
      w.innerHTML = '<form class="box" id="nameForm"><h3>What should we call you?</h3><p class="fine" style="margin:0 0 12px">Your name shows at the table. No account needed.</p><div class="fld"><input id="nameIn" maxlength="20" placeholder="Your name" autocomplete="nickname" required></div><button class="btn gold wide" style="margin-top:12px">Let’s play</button></form>';
      document.body.appendChild(w);
      var i = w.querySelector('#nameIn'); setTimeout(function(){ i.focus(); }, 50);
      askP = new Promise(function(r2){ w.querySelector('#nameForm').addEventListener('submit', function(e){ e.preventDefault(); var v=i.value.trim(); if(!v) return; user.setName(v); w.remove(); askP = null; r2(); }); });
      askP.then(res);
    });
  }
  var gate = null;
  window.FELT_ASKNAME = function(){ return askName(true); };
  window.claude = { use:function(n){ gate = gate || askName(); return gate.then(function(){ return n==='db'?db:n==='user'?user:null; }); } };
})();
