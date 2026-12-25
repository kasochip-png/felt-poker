/* ---------------- The opening (Dec 25): a dim casino that lights up as a new player plays ----------------
   open6('skill')  a quiet room upstairs, one lit dartboard
   open6('hilo')   the balcony over the round hall; the lit card table is a few steps along
   open6('pick')   the hall below is dark except for the rocket, a roulette table and the go-kart doors
   open6(1), (2)   one or two of those are played: the lights come up in steps
   open6(0)        everything is lit, as it always is for everyone else
   Only this player's screen is dimmed. src/first-ui.js decides the stage; the shaders are in casino.js (uNight, uStar). */
const NIGHT6 = { k: { value: 0 }, star: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, -99, 0, 1)) }, mat: { value: new THREE.Matrix4() }, me: { value: new THREE.Vector4(0, -99, 0, 1) }, to: 0, stage: 0, at: 0 };
function night6(s) { s.uniforms.uNight = NIGHT6.k; s.uniforms.uStar = NIGHT6.mat; s.uniforms.uStarMe = NIGHT6.me; }
function openSpots6() {
  const pos = o => { const v = new THREE.Vector3(); o.getWorldPosition(v); v.ud = o.userData; v.o = o; return v; }, find = f => { const o = picks.find(p => f(p.userData)); return o ? pos(o) : null; };
  return { skill: picks.filter(o => o.userData.kind === 'darts' && o.userData.lvl === 1).map(pos)[1] || null, hilo: find(u => u.kind === 'ng' && u.game === 'hilo' && u.lvl === 2), rocket: find(u => u.kind === 'ng' && u.game === 'crash'), table: find(u => u.kind === 'table' && u.game === 'roulette'), kart: SR6.on ? new THREE.Vector3(46, 0, SR6.zc) : find(u => u.kind === 'kart') };
}
function open6(stage, go) {   // go: take the player there; the answer is where everything is, or null when this casino has no such places
  if (!scene || !G5ON) return null; const N = NIGHT6, P = openSpots6(), S = N.star.value, put = (i, v, r) => { if (v) S[i].set(v.x, v.y + 1, v.z, r); else S[i].set(0, -99, 0, 1); };
  put(0, P[stage === 'skill' ? 'skill' : 'hilo'], 8); put(1, P.rocket, 17); put(2, P.table, 9); put(3, P.kart, 11);
  N.to = stage === 1 ? 0.6 : stage === 2 ? 0.3 : stage ? 1 : 0; if (!N.at) N.k.value = N.to; N.stage = stage; N.at = performance.now(); if (!anim.includes(nightStep6)) anim.push(nightStep6);
  if (go && me && !bd) {
    let q, to; if (stage !== 'skill') { q = at6(118 * D6, RING6.r0 + 2, 0); to = new THREE.Vector3(R6.x, 0, R6.z); } else { to = P.skill; if (!to) return null; q = goStand(to.o); }
    meY = stage === 'skill' ? UP5 : UP5 * 2; mePos.set(q.x, 0, q.z); me.position.set(q.x, meY, q.z); unstick(); roamYaw = Math.atan2(-(to.x - mePos.x), -(to.z - mePos.z)); walk = null;
  }
  needs = true; return P;
}
function nightStep6(t) {
  const N = NIGHT6, d = N.to - N.k.value; { const S = N.star.value, E = N.mat.value.elements; for (let i = 0; i < 4; i++) { E[i] = S[i].x; E[4 + i] = S[i].y; E[8 + i] = S[i].z; E[12 + i] = S[i].w; } } N.me.value.set(mePos.x, meY + 1, mePos.z, 6);
  if (Math.abs(d) < 0.002) { N.k.value = N.to; return; } N.k.value += Math.sign(d) * Math.min(Math.abs(d), 0.006); needs = true;   // the lights come up over two or three seconds
}
