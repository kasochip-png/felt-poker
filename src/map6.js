/* ---------------- The map is a photo of the building (Dec 23) ----------------
   Each level is photographed from straight above by the game's own camera, with everything over that level's ceiling line cut away,
   so the map always shows the real floor. The pictures are taken once, when the map is first opened, and kept.
   The plan lies on its side: the front doors are on the right, the back wall on the left. */
const MAP6 = { x0: -49, x1: 49, z0: -42, z1: 159, w: 1608, h: 784, cut: 4.55, pics: [] };
// The photos of the four floors are taken ahead of time (public/img/map1.jpg to map4.jpg, by tools/bake-map.js). Taking one on the spot froze the page:
// drawing the hall straight to the screen needs its own copy of every shader. That is only the fallback now, if a picture can't be fetched.
function mapPic6(l, done) {
  if (MAP6.pics[l]) return done(); const i = new Image(); i.onload = () => { MAP6.pics[l] = i; done(); }; i.onerror = () => { mapShot6(l); done(); }; i.src = new URL('img/map' + (l + 1) + '.jpg' + new URL(import.meta.url).search, document.baseURI).href;
}
function mapShot6(l) {
  if (MAP6.pics[l]) return MAP6.pics[l]; if (!R || !scene) return null;
  const c = new THREE.OrthographicCamera((MAP6.z0 - MAP6.z1) / 2, (MAP6.z1 - MAP6.z0) / 2, (MAP6.x1 - MAP6.x0) / 2, (MAP6.x0 - MAP6.x1) / 2, 0.01, UP5 * l + 6), y = UP5 * l + (l ? MAP6.cut : 3.7), mx = (MAP6.x0 + MAP6.x1) / 2, mz = (MAP6.z0 + MAP6.z1) / 2;
  c.layers.enable(6);   // also what src/batch6.js hides for being far from you
  c.position.set(mx, y, mz); c.up.set(-1, 0, 0); c.lookAt(mx, y - 10, mz); c.updateMatrixWorld();
  const size = R.getSize(new THREE.Vector2()), pr = R.getPixelRatio(), fog = scene.fog, bg = scene.background, sh = R.shadowMap.autoUpdate, was = me && me.visible, hid = [], exp = R.toneMappingExposure;
  const flat = new Set(); scene.traverse(o => { if (o.isSprite && o.visible) { o.visible = false; hid.push(o); } for (const m of [].concat(o.material || [])) if (m.polygonOffset) { m.polygonOffset = false; flat.add(m); } }); if (me) me.visible = false; scene.fog = null; scene.background = new THREE.Color(0x0a0f18); R.shadowMap.autoUpdate = false; R.toneMappingExposure = exp * 0.62;
  const cv = document.createElement('canvas'); cv.width = MAP6.w; cv.height = MAP6.h;
  try { R.setPixelRatio(1); R.setSize(MAP6.w, MAP6.h, false); R.render(scene, c); cv.getContext('2d').drawImage(R.domElement, 0, 0); MAP6.pics[l] = cv; } catch (e) { console.warn('map', e); }
  for (const o of hid) o.visible = true; for (const m of flat) m.polygonOffset = true; if (me) me.visible = was; scene.fog = fog; scene.background = bg; R.shadowMap.autoUpdate = sh; R.toneMappingExposure = exp; R.setPixelRatio(pr); R.setSize(size.x, size.y, false); needs = true; R.render(scene, cam);
  // upstairs: the floors below are dimmed, so the level you're looking at stands out
  if (l && MAP6.pics[l]) { const k = 4, W = MAP6.w / k, H = MAP6.h / k, m = document.createElement('canvas'); m.width = W; m.height = H; const g = m.getContext('2d'), im = g.createImageData(W, H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const z = MAP6.z1 - (i + 0.5) / W * (MAP6.z1 - MAP6.z0), x = MAP6.x0 + (j + 0.5) / H * (MAP6.x1 - MAP6.x0); im.data[(j * W + i) * 4 + 3] = mapOn6(l, x, z) ? 0 : 185; im.data[(j * W + i) * 4 + 2] = 14; } g.putImageData(im, 0, 0); cv.getContext('2d').drawImage(m, 0, 0, MAP6.w, MAP6.h); }
  return MAP6.pics[l] || null;
}
const mapOn6 = (l, x, z) => l === 0 ? Math.abs(x) < WALL_X - 0.8 && z > WALL_Z + 0.8 && z < FRONT_Z - 0.6 : ring6In(l, x, z) || (l === 1 && inMezz5(x, z));
// everything you can go to, where it really stands: { i, l, x, z, u }
function mapPins6() { const v = new THREE.Vector3(); return picks.map((o, i) => { o.getWorldPosition(v); return { i, l: Math.max(0, Math.min(3, Math.round(v.y / UP5))), x: v.x, z: v.z, u: o.userData }; }); }
function mapGo6(i) {   // stand in front of one particular thing
  const o = picks[i]; if (!o || !me || bd) return false; const d = goStand(o), w = new THREE.Vector3(); meY = d.y; d.y = 0; mePos.copy(d); me.position.set(d.x, meY, d.z); unstick(); o.getWorldPosition(w); w.x += o.userData.face || 0; roamYaw = Math.atan2(-(w.x - mePos.x), -(w.z - mePos.z)); walk = null; needs = true; return true;
}
function mapSpot6(l, x, z) { if (!me || bd || !mapOn6(l, x, z)) return false; const [rx, rz] = resolve(x, z, l); meY = UP5 * l; mePos.set(rx, 0, rz); me.position.set(rx, meY, rz); unstick(); walk = null; needs = true; return true; }
