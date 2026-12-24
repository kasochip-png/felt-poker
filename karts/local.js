/* FELT Speedway on its own: the race rules the game server normally runs, for one driver in one browser. No chips, wagers or accounts. */
var CP = { me: { player: { id: 'me', name: 'You' } } };
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return '&#' + c.charCodeAt(0) + ';'; }); }
function fmt(n){ return Number(n).toLocaleString('en-US'); }
function toast(){}
function sound(){}
var KS = (function(){
  var K = window.FELT_KARTS, R = K.RACE, S, race = null, nid = 1, ghost = null, tm = null;
  try { S = JSON.parse(localStorage.getItem('speedway.me')); } catch(e){} S = S || { best: 0, wins: 0, races: 0 };
  try { ghost = JSON.parse(localStorage.getItem('speedway.ghost')); } catch(e){}
  function save(){ try { localStorage.setItem('speedway.me', JSON.stringify(S)); } catch(e){} }
  function pub(){ var r = race; return { id: r.id, mode: r.mode, laps: r.laps, level: r.level, state: r.state, t0: r.t0, now: Date.now(), _rx: Date.now(), wager: 0, host: 'me', hostName: 'You', members: [{ pid: 'me', name: 'You', color: R.COLORS[0], slot: r.slot, fin: r.fin, best: r.best }], bots: r.bots.length, botList: r.bots, results: r.results, last: r.last }; }
  function create(a){
    var last = a.mode === 'last', tt = a.mode === 'tt', L = R.LEVELS[a.level] || R.LEVELS.normal, n = tt ? 0 : last ? 19 : Math.max(1, Math.min(7, a.bots | 0)), names = R.BOT_NAMES.slice(), i;
    clearTimeout(tm); race = { id: nid++, mode: tt ? 'tt' : 'race', last: last, laps: tt ? R.TT_LAPS : last ? 5 : a.laps, level: a.level || 'normal', state: 'lobby', slot: last ? n : 0, bots: [], t0: 0, cp: 0, lapT: 0, best: 0, fin: null, results: null };
    for(i = 0; i < n; i++){ var slot = last ? i : i + 1, fac = +(L.lo + (L.hi - L.lo) * Math.random()).toFixed(3), react = 120 + Math.floor(Math.random() * 380);
      race.bots.push({ name: names.length ? names.splice(Math.floor(Math.random() * names.length), 1)[0] : 'Driver ' + (slot + 1), color: R.COLORS[1 + i % (R.COLORS.length - 1)], fac: fac, react: react, slot: slot, lane: +((Math.random() - 0.5) * 5).toFixed(2), fin: Math.round(K.simDrive(fac, race.laps, K.gridSlot(slot).s, react).t) }); }
    if(tt) start();
  }
  function start(){ race.state = 'count'; race.t0 = Date.now() + R.COUNT_MS; }
  function finish(ms){
    race.fin = ms; var rows = race.bots.map(function(b){ return { name: b.name, color: b.color, fin: b.fin }; }).concat([{ pid: 'me', human: true, name: 'You', color: R.COLORS[0], fin: ms, best: race.best }]).sort(function(a, b){ return a.fin - b.fin; });
    rows.forEach(function(x, i){ x.place = i + 1; }); race.results = rows; S.races++; if(rows[0].pid) S.wins++; save();
    var r = race; tm = setTimeout(function(){ if(race === r){ r.state = 'done'; ktGotRace(pub()); } }, 3200);
  }
  function cp(){
    var r = race, now = Date.now(); if(!r || r.fin != null) return { ok: false };
    if(r.cp++ === 0){ r.lapT = now; return { ok: true }; }
    if((r.cp - 1) % K.CP_N) return { ok: true };
    var ms = now - r.lapT, pb = !S.best || ms < S.best; r.lapT = now; if(ms < K.LAP_MIN) return { ok: false, why: 'fast' };
    if(!r.best || ms < r.best) r.best = ms;
    if(pb){ S.best = ms; save(); var tr = window.FELT_KART.lastTrace; setTimeout(function(){ tr = window.FELT_KART.lastTrace; if(tr && tr.pts && Math.abs(tr.ms - ms) < 600){ ghost = { name: 'Your best lap', ms: ms, pts: tr.pts }; window.FELT_KART.ghost = ghost; try { localStorage.setItem('speedway.ghost', JSON.stringify(ghost)); } catch(e){} } }, 0); }
    KTS.lapNote = { ms: ms, pb: pb, t: now };
    if((r.cp - 1) / K.CP_N >= r.laps){ var fin = now - r.t0; finish(fin); return { ok: true, fin: fin }; }
    return { ok: true };
  }
  return { call: function(ev, a){
    if(ev === 'kart.hello') return { races: [], live: [], top: S.best ? [{ name: 'You', ms: S.best }] : [], ghost: ghost, me: { best: S.best, wins: S.wins, races: S.races } };
    if(ev === 'kart.create'){ create(a); return { race: pub() }; }
    if(ev === 'kart.start'){ start(); return { race: pub() }; }
    if(ev === 'kart.cp') return cp();
    if(ev === 'kart.leave'){ clearTimeout(tm); race = null; }
    return { ok: true };
  } };
})();
function cCall(ev, a){ return new Promise(function(ok){ ok(KS.call(ev, a || {})); }); }
