/* ---------- the jukebox: four songs made right here with the sound chip (no files to load). They play from the dance floor:
   louder as you walk up, gone across the hall, and never over a game or a menu. ---------- */
var JUKE = { i: 0, on: false, step: 0, next: 0, out: null };
var JUKE_SONGS = [   // [name, beats a minute, bass notes, chords, lead steps, feel]
  ['High Roller Disco', 116, [33,33,45,33, 36,36,48,36, 38,38,50,38, 31,31,43,31], [[57,60,64],[60,64,67],[62,65,69],[55,59,62]], [76,0,0,79,0,0,81,0,79,0,76,0,74,0,72,0], 'saw'],
  ['Midnight Marble', 104, [29,0,29,41, 32,0,32,44, 34,0,34,46, 27,0,27,39], [[56,60,63],[56,60,63],[58,61,65],[55,58,62]], [72,0,75,0,0,77,0,75,0,72,0,0,70,0,68,0], 'tri'],
  ['Lucky Sevens', 126, [36,36,36,48, 31,31,31,43, 33,33,33,45, 29,29,29,41], [[60,64,67],[55,59,62],[57,60,64],[53,57,60]], [84,0,79,0,76,0,79,0,84,0,86,0,88,0,86,84], 'sq'],
  ['Chandelier', 96, [26,0,38,0, 31,0,43,0, 24,0,36,0, 33,0,45,0], [[62,65,69,72],[59,62,65,69],[60,64,67,71],[57,61,64,67]], [0,77,0,0,76,0,74,0,0,72,0,0,71,0,69,0], 'soft']];
function jukeHz(n){ return 440*Math.pow(2, (n-69)/12); }
function jukeNote(type, n, t, dur, g, cut){ var ac = AC, o = ac.createOscillator(), a = ac.createGain(), f = ac.createBiquadFilter(); o.type = type; o.frequency.value = jukeHz(n); f.type = 'lowpass'; f.frequency.value = cut; a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t+0.012); a.gain.exponentialRampToValueAtTime(0.0001, t+dur); o.connect(f); f.connect(a); a.connect(JUKE.out); o.start(t); o.stop(t+dur+0.02); }
function jukeKick(t){ var ac = AC, o = ac.createOscillator(), a = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t+0.12); a.gain.setValueAtTime(0.5, t); a.gain.exponentialRampToValueAtTime(0.0001, t+0.22); o.connect(a); a.connect(JUKE.out); o.start(t); o.stop(t+0.24); }
function jukeNoise(t, dur, freq, g){ var ac = AC, s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); if(!JUKE.buf){ JUKE.buf = ac.createBuffer(1, ac.sampleRate*0.3, ac.sampleRate); var d = JUKE.buf.getChannelData(0); for(var i=0;i<d.length;i++) d[i] = Math.random()*2-1; } s.buffer = JUKE.buf; f.type = 'highpass'; f.frequency.value = freq; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t+dur); s.connect(f); f.connect(a); a.connect(JUKE.out); s.start(t); s.stop(t+dur); }
function jukeStep(S, k, t){   // one sixteenth note
  var q = k%16, bar = Math.floor(k/16)%4, ty = {saw:'sawtooth', tri:'triangle', sq:'square', soft:'sine'}[S[5]], soft = S[5]==='soft';
  if(q%4===0 && !(soft && q%8)) jukeKick(t); if(q%8===4) jukeNoise(t, 0.14, 1800, soft?0.06:0.13); if(q%4===2) jukeNoise(t, 0.05, 7000, 0.07);
  if(q%2===0){ var b = S[2][bar*4 + (q/2)%4]; if(b) jukeNote('triangle', b+12, t, 0.2, 0.3, 700); }
  if(soft ? q===0 : q%4===2) S[3][bar].forEach(function(n){ jukeNote(soft?'triangle':ty, n, t, soft?1.9:0.13, soft?0.05:0.045, 1900); });
  var l = S[4][(k + (Math.floor(k/64)%2 ? 5 : 0))%16]; if(l && Math.floor(k/32)%2) jukeNote(ty==='sawtooth'?'square':ty, l, t, 0.18, soft?0.09:0.045, 2600);
}
function jukeTell(){ var C = window.FELT_CASINO, S = JUKE_SONGS[JUKE.i]; if(C && C.danceSet) C.danceSet({song: JUKE.i, name: JUKE.on ? S[0] : '', bpm: S[1], best: (CP.me && CP.me.stats && CP.me.stats.danceBest) || JUKE.best || 0}); }
function jukePress(){ if(JUKE.on && JUKE.i===JUKE_SONGS.length-1){ JUKE.on = false; JUKE.i = 0; toast('Music off'); } else { if(JUKE.on) JUKE.i++; JUKE.on = true; JUKE.step = 0; JUKE.next = 0; toast('♪ '+JUKE_SONGS[JUKE.i][0]+(PREF.sound?'':' (your sound is off)')); } sound('chip'); jukeTell(); }
window.danceScore = function(n){ JUKE.best = Math.max(JUKE.best||0, n); if(!CP.me) return; cCall('comp.darts', {game:'dance', score:n}).then(function(r){ if(typeof cGotMe==='function') cGotMe(r); JUKE.best = r.best; toast(n+' steps'+(r.newBest?', your best yet':'')+' · +'+r.xp+' XP'); }).catch(function(){}); };
setInterval(function(){
  var C = window.FELT_CASINO, ac = AC, p = C && C.pos, D = C && C.danceAt, d = p && D ? Math.hypot(p.x-D.x, p.z-D.z) + Math.abs(p.y||0)*2 : 99;
  if(!JUKE.on && !JUKE.met && d < 9 && czIsOn()){ JUKE.met = true; JUKE.on = true; jukeTell(); }   // it starts by itself the first time you walk up
  var live = JUKE.on && PREF.sound && ac && ac.state==='running' && !document.hidden && czIsOn() && p && !p.seated && !CP.modal && d < 24;
  if(!live){ if(JUKE.out) JUKE.out.gain.setTargetAtTime(0, ac.currentTime, 0.15); JUKE.next = 0; return; }
  if(!JUKE.out){ JUKE.out = ac.createGain(); JUKE.out.gain.value = 0; JUKE.out.connect(ac.destination); }
  JUKE.out.gain.setTargetAtTime(0.5*Math.pow(1 - d/24, 1.6)*(CZ.sheet?0.35:1), ac.currentTime, 0.2);
  var S = JUKE_SONGS[JUKE.i], len = 15/S[1]; if(!JUKE.next || JUKE.next < ac.currentTime) JUKE.next = ac.currentTime + 0.05;
  while(JUKE.next < ac.currentTime + 0.4){ jukeStep(S, JUKE.step++, JUKE.next); JUKE.next += len; }
}, 150);
