// Runs the 3D behind the page: picks the world for the section on screen and flies the camera with the scroll.
import * as THREE from 'three';
import { RoomEnvironment } from './post/RoomEnvironment.js';
import { load, glint, guest, car, LOW } from './kit.js';
import { hero, casino, mine, track, stage, clamp } from './worlds.js';

const root = document.documentElement, $ = s => document.querySelector(s), low = LOW;
const gl = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: LOW, powerPreference: 'high-performance' }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, .1, 900), look = new THREE.Vector3(), mouse = { x: 0, y: 0, tx: 0, ty: 0 };
gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1; gl.shadowMap.enabled = !low; gl.shadowMap.type = THREE.PCFSoftShadowMap;
const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture; scene.environmentIntensity = .42; scene.background = new THREE.Color('#17132a');
await Promise.all([load(), document.fonts.load('900 40px Anybody'), document.fonts.load('700 40px Fredoka')]);
const cast = { guest: guest(), glint: glint(), car: car() };
const film = [...document.querySelectorAll('.film')], screens = {};
// The poster is on the screen until the clip is really playing.
for (const v of film) { if (low) v.src = v.src.replace('-hd', '-phone'); const prep = t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, mat = screens[v.closest('[data-world]').dataset.world] = new THREE.MeshBasicMaterial({ map: prep(new THREE.TextureLoader().load(v.poster)), toneMapped: false }); v.addEventListener('playing', () => { mat.map = prep(new THREE.VideoTexture(v)); }, { once: true }); }
// Worlds are built the first time they are close, so the opening starts fast.
const places = { hero, track: (c, l) => track(c, l, screens.track), casino: (c, l) => casino(c, l, screens.casino), mine, stage }, secs = [...document.querySelectorAll('[data-world]')], names = secs.map(s => s.dataset.world), make = names.map(n => () => places[n](cast, low)), worlds = [], veil = $('#veil');
const world = i => { for (let k = 0; k < i; k++) world(k); if (!worlds[i] && make[i]) { const w = worlds[i] = make[i](); w.g.visible = false; scene.add(w.g); } return worlds[i]; };

// Build the next worlds quietly once the opening is over, so the cut to them doesn't stutter.
let warming = false;
const prepare = () => { if (composer) gl.setRenderTarget(composer.renderTarget1); const p = gl.compileAsync(scene, cam); gl.setRenderTarget(null); return p; };
function warm(i) {
  const w = world(i), show = on => { now.g.visible = !on; w.g.visible = on; }; warming = true; show(true); const ready = prepare(); show(false);
  // One hidden drawing, a few dots big, sends the pictures and shapes to the graphics card before anyone gets there.
  ready.then(() => { if (w !== now) { const v = cam.clone(), l = new THREE.Vector3(); cast2(w); w.update(t, .4, .016); w.view(.4, t, v, l, mouse, .016); v.lookAt(l); show(true); gl.setRenderTarget(tiny); gl.render(scene, v); gl.setRenderTarget(null); show(false); cast2(now); w.enter?.(); } }).finally(() => setTimeout(() => { warming = false; }, 500));
}
const tiny = new THREE.WebGLRenderTarget(32, 18, { type: THREE.HalfFloatType }), cast2 = w => { for (const k in cast) w.cast.includes(k) ? w.g.add(cast[k]) : cast[k].removeFromParent(); };

let composer, bloom, W, H, dpr = Math.min(devicePixelRatio, low ? 1.25 : 1), best = Math.min(devicePixelRatio, low ? 1.75 : 1.5), spans = [];
if (!low) {
  const [a, b, c, d] = await Promise.all(['EffectComposer', 'RenderPass', 'UnrealBloomPass', 'OutputPass'].map(f => import(`./post/${f}.js`)));
  composer = new a.EffectComposer(gl, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 })); composer.addPass(new b.RenderPass(scene, cam)); composer.addPass(bloom = new c.UnrealBloomPass(new THREE.Vector2(1, 1), .34, .5, 1.35)); composer.addPass(new d.OutputPass());
}
function size() {
  W = root.clientWidth; H = $('#gl').clientHeight; gl.setPixelRatio(dpr); gl.setSize(W, H, false); if (composer) { composer.setPixelRatio(dpr); composer.setSize(W, H); bloom.setSize(W * dpr / 2, H * dpr / 2); }
  cam.aspect = W / H; cam.updateProjectionMatrix(); spans = secs.map(s => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.height]; });
}
new ResizeObserver(size).observe(document.body); addEventListener('resize', size); size();
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { mouse.tx = e.clientX / W * 2 - 1; mouse.ty = 1 - e.clientY / H * 2; } });
const ray = new THREE.Raycaster();
addEventListener('click', e => { if (e.target.closest('a,button') || !now?.hit) return; ray.setFromCamera(new THREE.Vector2(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2), cam); now.hit(ray); });

let y = scrollY, now, cur = -1, t = 0, speed = 0, slow = 0, good = 0, last = 0;
function frame(dt, draw = true) {
  const to = scrollY, before = y; y += (to - y) * (1 - Math.exp(-8 * dt)); if (Math.abs(to - y) > H * 3) y = to; speed += (clamp(Math.abs(y - before) / dt / 3500) - speed) * .1; t += dt;
  mouse.x += (mouse.tx - mouse.x) * .06; mouse.y += (mouse.ty - mouse.y) * .06;
  // The cut from one world to the next is when the next section has risen half way.
  let i = 0; spans.forEach(([s], k) => { if (y + H * .5 >= s) i = k; });
  if (i !== cur) { cur = i; now && (now.g.visible = false); now = world(i); now.g.visible = true; cast2(now); now.enter?.(); $('#shade').classList.toggle('on', secs[i].classList.contains('game')); film.forEach(v => secs[i].contains(v) ? v.play().catch(() => {}) : v.pause()); secs.forEach((s, k) => s.classList.toggle('on', k === i)); }
  const [s, h] = spans[i], first = i ? H * .5 : 0, u = clamp((y + first - s) / (h - (i < spans.length - 1 ? 0 : H * .5) - (i ? 0 : H * .5))), edge = Math.min(...spans.slice(1).map(([a]) => Math.abs(y + H * .5 - a))) / H;
  if (!warming && (t > 4.5 && speed < .02 || u > .35) && worlds.length < make.length && (worlds.length === i + 1 || t > 5)) warm(worlds.length);
  veil.style.opacity = 1 - clamp(edge / .22 - .12); veil.style.background = names[i] === 'casino' || names[i] === 'mine' && names[i - 1] === 'casino' && u < .5 ? '#1c060c' : '#0d0a18';
  secs[i].style.setProperty('--u', u.toFixed(4)); $('#bar').style.transform = `scaleX(${clamp(y / (root.scrollHeight - H))})`;
  now.update(t, u, dt); scene.background.set(now.sky); cam.fov = 36 + speed * 16 + (now.fast ? 12 : 0); cam.updateProjectionMatrix(); now.view(u, t, cam, look, mouse, dt); cam.lookAt(look);
  const [ax, ay, px, py] = now.shift(u), [ox, oy] = cam.aspect > 1 ? [ax, ay] : [px, py]; cam.setViewOffset(W, H, ox * W, oy * H, W, H);
  if (draw && !covered()) composer ? composer.render() : gl.render(scene, cam);
}
const solid = [...document.querySelectorAll('.solid')], covered = () => solid.some(e => { const r = e.getBoundingClientRect(); return r.top <= 0 && r.bottom >= H; });
function loop(ms) {
  requestAnimationFrame(loop); const raw = (ms - last) / 1000; last = ms; if (document.hidden) return; frame(clamp(raw, .001, .05));
  // Start light. Smooth for a second: sharper picture. Slow for a while: fewer pixels, then no glow, and stay there.
  // Many laptops hold Chrome at 30 frames a second, so 30 counts as smooth.
  if (raw > 2 || t < 4 || warming) return;
  // A phone should feel like 60, so it gives up extra sharpness sooner.
  if (raw > (low && dpr > 1 ? .028 : .042)) { good = 0; slow += raw > .15 ? 5 : 1; } else { good = raw < (low ? .02 : .042) ? good + 1 : 0; slow = Math.max(0, slow - .5); }
  if (slow > 20) { slow = 0; best = dpr; if (dpr > 1) best = dpr = 1; else if (composer) composer = null; else if (dpr > .7) best = dpr = .7; else return; size(); }
  else if (good > 40 && dpr < best) { good = 0; dpr = Math.min(best, dpr + .25); size(); }
}
world(0).g.visible = true; for (const k in cast) worlds[0].g.add(cast[k]); await prepare(); root.classList.add('live'); size();
if (new URLSearchParams(location.search).has('check')) window.studio = { frame, get t() { return t; }, worlds, size };
else requestAnimationFrame(ms => { last = ms; loop(ms); });
