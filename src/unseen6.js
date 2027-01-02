// ---- too small to see: something far off and only a few dots across is not drawn (part of src/casino.js, see build.sh). A slow machine (Q.near over 1)
// draws the line a bit higher. Holding boxes against the picture's depth to find what is hidden behind walls was tried on Dec 24: it saved 1 to 24 of
// 300 pieces and cost 7, so it is not here. Compare pictures with e2e/unseen.js; ?allseen turns this off.
const UN6 = { on: false, S: new THREE.Sphere(), px: 0, off: /[?&]allseen\b/.test(location.search) };
{ const P = THREE0.Frustum.prototype, was = P.intersectsObject; P.intersectsObject = function (o) {
  if (!was.call(this, o)) return false; if (!UN6.on || o.userData.page6) return true;
  const b = o.boundingSphere || o.geometry.boundingSphere; if (!b || !(b.radius > 0) || b.radius > 1e3) return true;
  const S = UN6.S.copy(b).applyMatrix4(o.matrixWorld), c = cam.position, d = Math.hypot(S.center.x - c.x, S.center.y - c.y, S.center.z - c.z);
  return d < 35 || S.radius > d * UN6.px;
}; }
// the one place the hall itself is drawn from
function drawHall6() { UN6.px = (Q.near > 1 ? 0.012 : 0.005) * Math.tan(cam.fov * Math.PI / 360) * 2; UN6.on = !R.shadowMap.needsUpdate && !PAGE6.all && !UN6.off; try { R.render(scene, cam); } finally { UN6.on = false; } }
