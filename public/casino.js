// FELT 3D casino lobby. Loaded on demand as an ES module; talks to the page through window.FELT_CASINO.
// Left half = casual, right half = competitive. Tap a table and the camera glides over to it.
import * as THREE0 from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry as RoundedBoxGeometry0 } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ---------- quality tiers ----------
// GD = geometry detail (1 = full, 0.5 = light mode): every curved shape below is built with fewer segments on
// Chromebooks and other weak machines. LAMB = light mode shades non-metal surfaces with the cheaper Lambert model.
// Both are read when the floor is built, so a tier change takes a rebuild (mount does that when lite flips).
let GD = 1, LAMB = false, LITE_FILL = 2.5;
const sg = (v, d, lo) => GD >= 1 ? (v === undefined ? d : v) : Math.max(lo, Math.round((v === undefined ? d : v) * GD));
const PHYS_KEYS = ['clearcoat', 'clearcoatRoughness', 'clearcoatMap', 'clearcoatNormalMap', 'transmission', 'transmissionMap', 'thickness', 'ior', 'sheen', 'sheenColor', 'sheenRoughness', 'iridescence', 'specularIntensity', 'specularColor', 'reflectivity', 'attenuationColor', 'attenuationDistance', 'dispersion', 'anisotropy'];
const STD_ONLY = ['roughness', 'metalness', 'roughnessMap', 'metalnessMap', 'envMapIntensity', 'flatShading'];
function liteMat(p, phys) {
  p = Object.assign({}, p || {});
  if (!LAMB) { if (phys) for (const k of PHYS_KEYS) delete p[k]; return new THREE0.MeshStandardMaterial(p); }
  if ((p.metalness || 0) >= 0.5 || p.transmission) { for (const k of PHYS_KEYS) delete p[k]; return new THREE0.MeshStandardMaterial(p); }
  for (const k of PHYS_KEYS.concat(STD_ONLY)) delete p[k];
  return new THREE0.MeshLambertMaterial(p);
}
const THREE = Object.assign({}, THREE0, {
  SphereGeometry: class extends THREE0.SphereGeometry { constructor(r, w, h, ...a) { super(r, sg(w, 32, 6), sg(h, 16, 4), ...a); } },
  CylinderGeometry: class extends THREE0.CylinderGeometry { constructor(a, b, h, rs, hs, ...x) { super(a, b, h, sg(rs, 32, 6), hs, ...x); } },
  ConeGeometry: class extends THREE0.ConeGeometry { constructor(r, h, rs, hs, ...x) { super(r, h, sg(rs, 32, 6), hs, ...x); } },
  TorusGeometry: class extends THREE0.TorusGeometry { constructor(r, t, rs, ts, ...x) { super(r, t, sg(rs, 12, 3), sg(ts, 48, 8), ...x); } },
  CircleGeometry: class extends THREE0.CircleGeometry { constructor(r, n, ...x) { super(r, sg(n, 32, 8), ...x); } },
  RingGeometry: class extends THREE0.RingGeometry { constructor(a, b, n, ...x) { super(a, b, sg(n, 32, 8), ...x); } },
  LatheGeometry: class extends THREE0.LatheGeometry { constructor(pts, n, ...x) { super(pts, sg(n, 12, 8), ...x); } },
  TubeGeometry: class extends THREE0.TubeGeometry { constructor(c, n, r, rs, cl) { super(c, sg(n, 64, 12), r, sg(rs, 8, 4), cl); } },
  CapsuleGeometry: class extends THREE0.CapsuleGeometry { constructor(r, l, cs, rs) { super(r, l, sg(cs, 4, 2), sg(rs, 8, 6)); } },
  ExtrudeGeometry: class extends THREE0.ExtrudeGeometry { constructor(sh, o) { o = Object.assign({}, o); if (GD < 1) { o.curveSegments = sg(o.curveSegments, 12, 6); if (o.bevelSegments) o.bevelSegments = 1; } super(sh, o); } },
  ShapeGeometry: class extends THREE0.ShapeGeometry { constructor(sh, n) { super(sh, sg(n, 12, 6)); } },
  MeshStandardMaterial: function (p) { return GD >= 1 && !LAMB ? new THREE0.MeshStandardMaterial(p) : liteMat(p, false); },
  MeshPhysicalMaterial: function (p) { return GD >= 1 && !LAMB ? new THREE0.MeshPhysicalMaterial(p) : liteMat(p, true); },
});
class RoundedBoxGeometry extends RoundedBoxGeometry0 { constructor(w, h, d, n, r) { super(w, h, d, GD >= 1 ? n : Math.max(1, Math.round((n || 2) * GD)), r); } }

const THEMES = {
  lux:    { name: 'Modern Luxury', bg: 0x0d0f14, fog: [0x0d0f14, 60, 140], floor: 'darkmarble', fA: '#16181d', fB: '#2a2d34', wall: '#3a2618', walls: 'walnut', trim: 0xc8a062, ceil: 0x0b0c10,
    felt: 0x0f6f6a, leather: 0x1a1410, wood: 0x4a2c18, chair: 0x2b2420, metal: 0xc8a062, env: 0.6, hemi: [0xfff2e0, 0x1a1c24, 1.0], key: [0xffe6c4, 1.7], exp: 1.15, bloom: [0.32, 0.5, 0.9],
    pool: 0xffd9a8, sign: ['#e9c98a', '#7fe0d6', '#f4efe6', '#e9c98a'], columns: 'bronze', windows: 'night', cove: true, xmas: true, grand: true },
  vegas:  { name: 'Vegas Floor', bg: 0x3a1016, fog: [0x3a1016, 45, 110], floor: 'carpet', fA: '#6a0f1c', fB: '#b9924a', fC: '#5a0c18', wall: '#6d1622', trim: 0xd9b35a, ceil: 0x2a0c0a,
    felt: 0x138a4f, leather: 0x2a1208, wood: 0x7a3e14, chair: 0x5a0a16, metal: 0xd9b35a, env: 0.55, hemi: [0xfff0d8, 0x502020, 1.25], key: [0xffe2b0, 2.4], exp: 1.25, bloom: [0.36, 0.45, 0.93],
    pool: 0xffd59a, sign: ['#ffd75e', '#ff5c8a', '#5fe0ff', '#ffd75e'], chand: true, columns: 'gold' },
  lounge: { name: 'Modern Lounge', bg: 0xeef2f5, fog: [0xeef2f5, 90, 200], floor: 'marble', fA: '#e9e4dc', fB: '#a8a297', wall: '#ebe7e0', trim: 0xc9a45a, ceil: 0xffffff,
    felt: 0x1e8f8f, leather: 0x24282e, wood: 0xd8c7a8, chair: 0xf4f1ea, metal: 0xb9bec6, env: 0.7, hemi: [0xfff8ee, 0x6f7680, 0.8], key: [0xfff2dc, 1.9], exp: 0.78, bloom: [0.12, 0.3, 0.97],
    pool: 0xfff6e2, sign: ['#167a7a', '#2b2f36', '#c48a2c', '#167a7a'], windows: true, columns: 'white', dark: true },
  roller: { name: 'High-Roller Room', bg: 0x2a1a10, fog: [0x2a1a10, 40, 100], floor: 'wood', fA: '#7a4d27', fB: '#5c381b', wall: '#4a2c18', trim: 0xc9a45a, ceil: 0x2a190e,
    felt: 0x0e7a43, leather: 0x1e0f07, wood: 0x5a3216, chair: 0x7c1a14, metal: 0xc9a45a, env: 0.5, hemi: [0xffe9c8, 0x3a2414, 1.15], key: [0xffd9a0, 2.1], exp: 1.3, bloom: [0.4, 0.5, 0.92],
    pool: 0xffc77a, sign: ['#f0cf7a', '#f0cf7a', '#f0cf7a', '#f0cf7a'], chand: true, columns: 'wood' },
  neon:   { name: 'Neon Night', bg: 0x0a0722, fog: [0x0a0722, 35, 95], floor: 'gloss', fA: '#0e0a26', fB: '#2a1a70', wall: '#120e30', trim: 0x4fe8ff, ceil: 0x07051a,
    felt: 0x2547c4, leather: 0x0c0c16, wood: 0x16162a, chair: 0x2a2060, metal: 0x9aa4ff, env: 0.45, hemi: [0xc8b8ff, 0x201040, 1.2], key: [0xd8c8ff, 1.4], exp: 1.1, bloom: [0.55, 0.45, 0.8], spot: 0.35,
    pool: 0xff5fd8, sign: ['#ff4fd8', '#4fe8ff', '#b6ff4f', '#ffd75e'], neon: true, columns: 'neon' },
  resort: { name: 'Sunset Rooftop', bg: 0xffb27a, fog: [0xffc29a, 90, 220], floor: 'tile', fA: '#efdcbc', fB: '#dcc39a', wall: '#efe3cf', trim: 0xc9a45a, ceil: null,
    felt: 0x14a060, leather: 0x5a3416, wood: 0xa06a36, chair: 0xf7f2e8, metal: 0xd9b35a, env: 0.65, hemi: [0xfff3e0, 0xb89a72, 1.0], key: [0xffc080, 2.3], exp: 0.88, bloom: [0.15, 0.35, 0.97],
    pool: 0xfff1c0, sign: ['#ff7a3d', '#0e7c86', '#e0457b', '#ff7a3d'], sky: true }
};


let R, scene, cam, composer, bloom, pmrem, envTex, raf = 0, mounted = null, opts = {}, T = THEMES.lux, themeKey = 'lux';
let bd = null; let picks = [], hoverObj = null, liveGroup = null, anim = [], camAnim = null, home = null, panX = 0, panTarget = 0, needs = true, lite = false, lastT = 0;
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
const lookNow = new THREE.Vector3(), lookTo = new THREE.Vector3();

/* ---------------- textures ---------------- */
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = lite ? 2 : 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
// grain: tiny light and dark specks. Drawn once per size/density into pixel memory (tens of thousands of fillRects
// used to cost ~0.5s of the load), then stamped onto each texture that asks for the same grain.
const NOISE = new Map();
const noise = (g, w, h, n, a) => {
  const key = w + 'x' + h + ':' + n + ':' + a; let c = NOISE.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = w; c.height = h; const cx = c.getContext('2d'), im = cx.createImageData(w, h), d = im.data;
    for (let i = 0; i < n; i++) {
      const x0 = Math.random() * w | 0, y0 = Math.random() * h | 0, sw = 1 + Math.random() * 2 | 0, sh = 1 + Math.random() * 2 | 0, v = Math.random() < .5 ? 0 : 255, al = Math.random() * a * 255;
      for (let y = y0; y < Math.min(h, y0 + sh); y++) for (let x = x0; x < Math.min(w, x0 + sw); x++) { const o = (y * w + x) * 4; d[o] = d[o + 1] = d[o + 2] = v; d[o + 3] = Math.min(255, d[o + 3] + al); }
    }
    cx.putImageData(im, 0, 0); NOISE.set(key, c);
  }
  g.drawImage(c, 0, 0);
};
function floorTex() {
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = T.fA; g.fillRect(0, 0, w, h);
    if (T.floor === 'carpet') {
      g.globalAlpha = 0.7;
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
        const x = i * 128 + 64, y = j * 128 + 64;
        g.strokeStyle = T.fB; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - 50); g.lineTo(x + 50, y); g.lineTo(x, y + 50); g.lineTo(x - 50, y); g.closePath(); g.stroke();
        g.fillStyle = T.fC; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 30, y); g.lineTo(x, y + 30); g.lineTo(x - 30, y); g.closePath(); g.fill();
        g.fillStyle = T.fB; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
        for (const [dx, dy] of [[-64, -64], [64, -64], [-64, 64], [64, 64]]) { g.beginPath(); g.arc(x + dx, y + dy, 5, 0, 7); g.fill(); }
      }
      g.globalAlpha = 1; noise(g, w, h, 40000, 0.07);
    } else if (T.floor === 'darkmarble') {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, T.fA); gr.addColorStop(1, T.fB); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { g.strokeStyle = Math.random() < 0.25 ? `rgba(214,178,110,${0.08 + Math.random() * 0.14})` : `rgba(210,214,224,${0.03 + Math.random() * 0.07})`; g.lineWidth = 0.5 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += (Math.random() - .5) * 170; y += Math.random() * 110; g.lineTo(x, y); } g.stroke(); }
      g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 512, 0); g.lineTo(i * 512, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 512); g.lineTo(w, i * 512); g.stroke(); }
      noise(g, w, h, 20000, 0.03);
    } else if (T.floor === 'marble') {
      for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(130,140,155,${0.05 + Math.random() * 0.12})`; g.lineWidth = 0.6 + Math.random() * 2.4; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (Math.random() - .5) * 160; y += Math.random() * 120; g.lineTo(x, y); } g.stroke(); }
      g.strokeStyle = 'rgba(180,188,198,.9)'; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 512, 0); g.lineTo(i * 512, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 512); g.lineTo(w, i * 512); g.stroke(); }
    } else if (T.floor === 'wood') {
      for (let i = 0; i < 16; i++) { const y0 = i * 64; g.fillStyle = i % 2 ? T.fA : T.fB; g.fillRect(0, y0, w, 64);
        for (let k = 0; k < 18; k++) { g.strokeStyle = `rgba(30,15,5,${0.06 + Math.random() * .1})`; g.lineWidth = 1; g.beginPath(); const y = y0 + Math.random() * 64; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + (Math.random() - .5) * 10, 2 * w / 3, y + (Math.random() - .5) * 10, w, y); g.stroke(); }
        g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, y0, w, 2); const off = (i * 397) % w; g.fillRect(off, y0, 2, 64); g.fillRect((off + 512) % w, y0, 2, 64); }
      noise(g, w, h, 20000, 0.05);
    } else if (T.floor === 'gloss') {
      g.strokeStyle = T.fB; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
    } else {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? T.fA : T.fB; g.fillRect(i * 256, j * 256, 256, 256); }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); }
      noise(g, w, h, 20000, 0.05);
    }
  }, T.floor === 'carpet' ? [16, 16] : T.floor === 'wood' ? [8, 8] : [6, 6]);
}
function feltTex(label) {
  const c = new THREE.Color(T.felt);
  return canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 1.5); gr.addColorStop(0, '#' + c.clone().offsetHSL(0, 0.02, 0.07).getHexString()); gr.addColorStop(0.7, '#' + c.getHexString()); gr.addColorStop(1, '#' + c.clone().offsetHSL(0, 0, -0.12).getHexString());
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // woven cloth: fine diagonal threads
    g.globalAlpha = 0.05; g.strokeStyle = '#000'; g.lineWidth = 1; for (let k = -h; k < w; k += 4) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); } g.globalAlpha = 1;
    noise(g, w, h, 26000, 0.045);
    // gold double betting line
    g.strokeStyle = 'rgba(233,201,138,.75)'; g.lineWidth = 3; g.beginPath(); g.roundRect(120, 84, w - 240, h - 168, 160); g.stroke();
    g.strokeStyle = 'rgba(233,201,138,.35)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(134, 98, w - 268, h - 196, 148); g.stroke();
    // emblem: a gold diamond with the four suits
    g.save(); g.translate(w / 2, h / 2 - 38); g.strokeStyle = 'rgba(233,201,138,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -30); g.lineTo(30, 0); g.lineTo(0, 30); g.lineTo(-30, 0); g.closePath(); g.stroke();
    g.fillStyle = 'rgba(233,201,138,.55)'; g.font = '20px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♠', 0, -12); g.fillText('♥', 12, 0); g.fillText('♦', 0, 12); g.fillText('♣', -12, 0); g.restore();
    g.fillStyle = 'rgba(233,201,138,.42)'; g.font = '700 46px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label || 'FELT', w / 2, h / 2 + 30);
  });
}
function chipFaceTex(col) {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = col; g.beginPath(); g.arc(64, 64, 64, 0, 7); g.fill();
    g.fillStyle = '#fff'; for (let k = 0; k < 8; k++) { g.save(); g.translate(64, 64); g.rotate(k * Math.PI / 4); g.fillRect(-7, -64, 14, 18); g.restore(); }
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(64, 64, 38, 0, 7); g.stroke();
  });
}
function chipSideTex(col) { return canvasTex(256, 16, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let k = 0; k < 8; k++) g.fillRect(k * 32 + 10, 0, 12, h); }); }
function cardFace(g, rank, suit, w = 128, h = 180) {
  g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); const red = suit === '♥' || suit === '♦';
  g.fillStyle = red ? '#c8102e' : '#141414'; g.font = '700 40px Georgia'; g.textAlign = 'left'; g.fillText(rank, 10, 44); g.font = '34px Georgia'; g.fillText(suit, 12, 80);
  g.font = '86px Georgia'; g.textAlign = 'center'; g.fillText(suit, 74, 150);
}
function cardTex(rank, suit) { return canvasTex(128, 180, (g, w, h) => cardFace(g, rank, suit, w, h)); }
function signTex(text, col, sub) {
  return canvasTex(1024, 256, (g, w, h) => {
    g.font = '700 118px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const y = h / 2 - (sub ? 22 : 0);
    if (T.neon) { g.shadowColor = col; g.shadowBlur = 30; g.fillStyle = '#fff'; g.fillText(text, w / 2, y); g.shadowBlur = 12; g.fillStyle = col; g.fillText(text, w / 2, y); }
    else { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(text, w / 2 + 3, y + 4); const gr = g.createLinearGradient(0, y - 60, 0, y + 60); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(0.5, col); gr.addColorStop(1, col); g.fillStyle = gr; g.fillText(text, w / 2, y); }
    if (sub) { g.shadowBlur = 0; g.font = '600 44px Inter, Arial, sans-serif'; g.fillStyle = T.dark ? '#4a535d' : '#fff3d6'; g.fillText(sub, w / 2, h - 34); }
  });
}
function radialTex(inner, outer) { return canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
function tagTex(text, col, sub) {
  return canvasTex(512, sub ? 150 : 112, (g, w, h) => {
    g.fillStyle = 'rgba(8,10,16,.86)'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 40); g.fill(); g.strokeStyle = col; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#fff'; g.font = '700 50px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, sub ? 52 : h / 2 + 2);
    if (sub) { g.fillStyle = col; g.font = '600 34px Inter, Arial'; g.fillText(sub, w / 2, 110); }
  });
}

/* ---------------- materials & helpers ---------------- */
let M = {}, INST = new Map(), cardCache = new Map();
function mats() {
  M = {
    felt: new THREE.MeshStandardMaterial({ map: feltTex('FELT'), roughness: 0.95 }),
    leather: new THREE.MeshPhysicalMaterial({ color: T.leather, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.4 }),
    wood: new THREE.MeshPhysicalMaterial({ color: T.wood, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    metal: new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.22 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe9bd55, metalness: 1, roughness: 0.2 }),
    chair: new THREE.MeshPhysicalMaterial({ color: T.chair, roughness: 0.5, sheen: 0.35, sheenColor: new THREE.Color(T.chair).offsetHSL(0, 0, 0.25), clearcoat: 0.3 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1, roughness: 0.15 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.6 }),
    white: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }),
    contact: new THREE.MeshBasicMaterial({ map: radialTex('rgba(0,0,0,.5)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false }),
    pool: new THREE.MeshBasicMaterial({ map: radialTex('rgba(255,255,255,.5)', 'rgba(255,255,255,0)'), color: T.pool, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    bulb: new THREE.MeshBasicMaterial({ color: 0xfff1c4, toneMapped: false }),
    bulb2: new THREE.MeshBasicMaterial({ color: 0x8a6a30, toneMapped: false })
  };
  M.ring = new THREE.MeshBasicMaterial({ color: 0xffd76e, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const cc = ['#c0392b', '#1d4f9c', '#11663f', '#111111', '#6a2aa0', '#e9bd55'];
  M.chips = cc.map(c => [new THREE.MeshStandardMaterial({ map: chipSideTex(c), roughness: 0.45 }), new THREE.MeshStandardMaterial({ map: chipFaceTex(c), roughness: 0.4 }), new THREE.MeshStandardMaterial({ map: chipFaceTex(c), roughness: 0.4 })]);
  M.cardBack = new THREE.MeshStandardMaterial({ map: canvasTex(128, 180, (g, w, h) => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#8e1b22'; g.fillRect(8, 8, w - 16, h - 16); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let i = -h; i < w + h; i += 10) { g.beginPath(); g.moveTo(i, 8); g.lineTo(i + h, h); g.stroke(); } }), roughness: 0.5 });
  M.cardGeo = new RoundedBoxGeometry(0.25, 0.006, 0.35, 2, 0.02);
  furnish5(M);   // graphics pass: leather grain, cloth weave, wood grain
}
const add = (o, parent) => { (parent || scene).add(o); return o; };
function shadowy(o) { if (!lite) o.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; }
function decal(mat, x, z, sx, sz, y) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.position.set(x, (y || 0) + 0.015, z); m.renderOrder = 1; return add(m); }
// Instancing: many identical small things (chips, chair parts, bulbs) drawn in one go so phones stay fast.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function M4(x, y, z, rx, ry, rz, sx, sy, sz) { _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); return new THREE.Matrix4().compose(_v.set(x, y, z), _q, _s.set(sx || 1, sy || sx || 1, sz || sx || 1)); }
function inst(key, geo, mat, matrix, opt) {
  let e = INST.get(key); if (!e) { e = { geo: geo(), mat, list: [], opt: opt || {} }; INST.set(key, e); }
  e.list.push(matrix); return e.list.length - 1;
}
function flushInst() {
  for (const [k, e] of INST) {
    const im = new THREE.InstancedMesh(e.geo, e.mat, e.list.length);
    e.list.forEach((m, i) => im.setMatrixAt(i, m));
    if (!lite && !e.opt.noShadow) { im.castShadow = true; im.receiveShadow = true; }
    im.userData.inst = k; if (e.opt.ceil) im.userData.ceil = true; add(im); e.mesh = im;
  }
}
// decorative chips are instanced, so each table remembers which instances are its own and the table you sit at can hide them
let curTG = null;
function tableChips(t, show) { const L = t && t.userData.chipIx; if (!L) return; const z = new THREE.Matrix4().makeScale(0, 0, 0), keys = new Set();
  for (const [k, i, m] of L) { const e = INST.get(k); if (!e || !e.mesh) continue; e.mesh.setMatrixAt(i, show ? m : z); keys.add(e); } for (const e of keys) e.mesh.instanceMatrix.needsUpdate = true; }
function chipStack(P, x, z, n, ci, y0) {
  for (let i = 0; i < n; i++) { const k = 'chip' + ci, mx = P.clone().multiply(M4(x + (Math.random() - .5) * 0.012, (y0 || 1.0) + 0.017 + i * 0.035, z + (Math.random() - .5) * 0.012, 0, Math.random() * 6, 0)), ix = inst(k, () => new THREE.CylinderGeometry(0.115, 0.115, 0.034, 24), M.chips[ci % M.chips.length], mx, { noShadow: true });
    if (curTG) (curTG.userData.chipIx || (curTG.userData.chipIx = [])).push([k, ix, mx]); }
}
const SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'];
// decorative cards on the empty tables come off one shuffled deck, so the same card never shows twice on a table
let propDeck = [], PROPG = new WeakMap();
function propCard() { if (!propDeck.length) { for (const r of RANKS) for (const s of SUITS) propDeck.push(r + s); for (let i = propDeck.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [propDeck[i], propDeck[j]] = [propDeck[j], propDeck[i]]; } } return propDeck.pop(); }
function card(parent, x, z, ry, faceUp, y) {
  // Decorative cards stay cheap (perf): the body is one mesh in the card-back material, and a face-up card adds a top face
  // that samples one shared atlas of all 52 faces, so every face-up card on the floor is one material. Faces are dealt from
  // a shuffled deck per table (games audit: no duplicate cards on one table). Each table's prop cards live in their own
  // group (marked prop + dyn) so the table merge skips them, they fold into a few meshes of their own, and the table you
  // sit at can hide them.
  if (!M.cardBody) {
    const base = M.cardGeo, ix = base.index ? base.index.array : Array.from({ length: base.attributes.position.count }, (_, i) => i), top = [], rest = [];
    for (const gr of base.groups) for (let i = gr.start; i < gr.start + gr.count; i++) (gr.materialIndex === 2 ? top : rest).push(ix[i]);
    M.cardBody = base.clone(); M.cardBody.setIndex(rest); M.cardBody.clearGroups();
    const faces = []; for (const r of RANKS) for (const su of SUITS) faces.push(r + su);
    const atlas = canvasTex(1664, 720, (g) => faces.forEach((k, i) => { g.save(); g.translate((i % 13) * 128, ((i / 13) | 0) * 180); cardFace(g, k.slice(0, -1), k.slice(-1)); g.restore(); }));
    M.cardFaceMat = new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.5 });
    M.cardTopIx = new Map();
    M.cardTops = faces.map((k, i) => { M.cardTopIx.set(k, i); const t = base.clone(); t.setIndex(top); t.clearGroups(); const uv = t.attributes.uv = t.attributes.uv.clone(), col = i % 13, row = (i / 13) | 0;
      for (let q = 0; q < uv.count; q++) uv.setXY(q, (col + uv.getX(q)) / 13, 1 - (row + 1) / 4 + uv.getY(q) / 4); return t; });
  }
  let pg = PROPG.get(parent);
  if (!pg) { pg = new THREE.Group(); pg.userData.prop = true; pg.userData.dyn = true; pg.userData.propCards = true; parent.add(pg); PROPG.set(parent, pg); }
  const c = new THREE.Mesh(M.cardBody, M.cardBack);
  if (faceUp) c.add(new THREE.Mesh(M.cardTops[M.cardTopIx.get(propCard())], M.cardFaceMat));
  c.position.set(x, (y || 1.0) + 0.006, z); c.rotation.y = ry; c.userData.prop = true; pg.add(c); return c;
}
function chair(P, x, z, ry) {
  return chair5(P, x, z, ry);   // graphics pass: the detailed swivel chair (instanced, so it costs about the same)
  const C = P.clone().multiply(M4(x, 0, z, 0, ry, 0));
  const part = (k, geo, mat, m) => inst(k, geo, mat, C.clone().multiply(m));
  part('chSeat', () => new THREE.CylinderGeometry(0.42, 0.38, 0.2, 28), M.chair, M4(0, 0.82, 0));
  part('chCush', () => new THREE.SphereGeometry(0.42, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.chair, M4(0, 0.92, 0, 0, 0, 0, 1, 0.22, 1));
  part('chBack', () => new RoundedBoxGeometry(0.82, 0.78, 0.16, 3, 0.07), M.chair, M4(0, 1.36, -0.36, 0.12));
  part('chStem', () => new THREE.CylinderGeometry(0.05, 0.05, 0.7, 10), M.metal, M4(0, 0.38, 0));
  part('chFoot', () => new THREE.CylinderGeometry(0.3, 0.34, 0.05, 24), M.metal, M4(0, 0.03, 0));
}
function stadium(w, d) {   // rounded-rectangle table outline (straight sides, round ends)
  const r = d / 2, s = new THREE.Shape(), hw = w / 2 - r;
  s.moveTo(-hw, -r); s.lineTo(hw, -r); s.absarc(hw, 0, r, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-hw, r); s.absarc(-hw, 0, r, Math.PI / 2, Math.PI * 1.5, false); return s;
}
function lamp(parent, x, z, w) {
  return;   // pendant lamps read as clutter from the lobby camera; light pools on the floor do the job
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.35, w || 1.3, 0.55, 40, 1, true), new THREE.MeshStandardMaterial({ color: T.neon ? 0x111122 : T.metal, metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }));
  shade.position.set(x, 4.9, z);
  const glow = new THREE.Mesh(new THREE.CircleGeometry((w || 1.3) * 0.96, 40), new THREE.MeshBasicMaterial({ color: T.pool, toneMapped: false }));
  glow.rotation.x = Math.PI / 2; glow.position.set(x, 4.63, z);
  parent.add(shade, glow);
}

/* ---------------- characters (cute bean people with props) ---------------- */
const SHOP = window.FELT_SHOP || { BY: {}, defaultLook: () => ({ body: 'b_sky' }) };
const avMats = new Map();
function avMat(key, make) { if (!avMats.has(key)) avMats.set(key, make()); return avMats.get(key); }
const std = (c, r, extra) => avMat('s' + c + r + (extra ? JSON.stringify(extra) : ''), () => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r == null ? 0.5 : r }, extra || {})));
/* ---------------- props you hold (Boutique → Props) ---------------- */
let dieMats = null, cardDS = null, pfx = [];
function propModel(id, hand) {
  const P = (geo, mat, x, y, z, rx, ry, rz, par) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); (par || hand).add(m); return m; };
  const gold = M.gold || std('#e9bd55', 0.2, { metalness: 1 });
  if (id === 'p_coin') P(new THREE.CylinderGeometry(0.085, 0.085, 0.018, 28), gold, 0, 0.18, 0.04, Math.PI / 2).name = 'coin';
  if (id === 'p_dice') { if (!dieMats) dieMats = dieTex(); [-0.055, 0.055].forEach((dx, i) => { P(new RoundedBoxGeometry(0.09, 0.09, 0.09, 2, 0.014), [dieMats[2], dieMats[3], dieMats[4], dieMats[1], dieMats[0], dieMats[5]], dx, 0.12, 0.04, 0, i ? 0.6 : -0.4, 0); }); hand.children.slice(-2).forEach((d, i) => { d.name = 'die' + i; d.rotation.order = 'YXZ'; }); }
  if (id === 'p_popper') { P(new THREE.ConeGeometry(0.075, 0.26, 20), std('#ff4fa3', 0.45), 0, 0.17, 0.02, Math.PI); P(new THREE.TorusGeometry(0.068, 0.012, 6, 20), gold, 0, 0.29, 0.02, Math.PI / 2); P(new THREE.TorusGeometry(0.045, 0.01, 6, 16), std('#ffd84f', 0.4), 0, 0.2, 0.02, Math.PI / 2); }
  if (id === 'p_sparkler') { P(new THREE.CylinderGeometry(0.008, 0.008, 0.46, 6), std('#8a8f99', 0.4, { metalness: 0.6 }), 0, 0.27, 0.03, 0.15); P(new THREE.SphereGeometry(0.03, 10, 8), avMat('spark', () => new THREE.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false })), 0, 0.49, 0.065).name = 'tip'; }
  if (id === 'p_balloon') { P(new THREE.CylinderGeometry(0.004, 0.004, 0.62, 4), std('#f4f4f4', 0.6), 0, 0.33, 0); const b = P(new THREE.SphereGeometry(0.17, 24, 16), avMat('balloon', () => new THREE.MeshPhysicalMaterial({ color: 0xe0303f, roughness: 0.25, clearcoat: 1 })), 0, 0.78, 0); b.scale.y = 1.15; b.name = 'balloon'; }
  if (id === 'p_fan') {
    if (!cardDS) { cardDS = M.cardBack.clone(); cardDS.side = THREE.DoubleSide; }
    for (let k = 0; k < 5; k++) { const pv = new THREE.Group(); pv.position.set(0, 0.06, 0.06 + k * 0.004); pv.rotation.z = (2 - k) * 0.2; pv.name = 'fan' + k; pv.userData.k = k; hand.add(pv); P(new THREE.PlaneGeometry(0.15, 0.21), cardDS, 0, 0.11, 0, 0, 0, 0, pv); }
  }
  if (id === 'p_trophy') {
    const cup = new THREE.Group(); cup.name = 'trophy'; cup.position.set(0, 0.06, 0.03); hand.add(cup);
    P(new THREE.LatheGeometry([[0, 0], [0.07, 0], [0.07, 0.03], [0.025, 0.05], [0.02, 0.12], [0.05, 0.14], [0.09, 0.2], [0.1, 0.29], [0.095, 0.3]].map(p => new THREE.Vector2(p[0], p[1])), 24), gold, 0, 0, 0, 0, 0, 0, cup);
    for (const sx of [-1, 1]) P(new THREE.TorusGeometry(0.045, 0.01, 6, 14, Math.PI), gold, sx * 0.1, 0.23, 0, 0, 0, sx * -Math.PI / 2, cup);
  }
  funProp(id, hand, P, gold);
}
// small confetti / spark bursts, drawn as one instanced mesh each and removed when they settle
function burst(pos, n, colors, speed, life, grav, size, glow, floorY) {
  const fl = floorY != null ? floorY + 0.03 : 0.03;
  const geo = new THREE.PlaneGeometry(size, size * (glow ? 1 : 0.6)), mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: !glow, transparent: true, depthWrite: false, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending });
  const im = new THREE.InstancedMesh(geo, mat, n), col = new THREE.Color(), ps = []; im.frustumCulled = false; im.userData.dyn = true;
  for (let i = 0; i < n; i++) {
    col.set(colors[i % colors.length]); im.setColorAt(i, col);
    const a = Math.random() * Math.PI * 2, sp = speed * (0.35 + Math.random() * 0.65);
    ps.push({ p: pos.clone(), v: new THREE.Vector3(Math.cos(a) * sp * 0.6, speed * (0.5 + Math.random() * 0.7), Math.sin(a) * sp * 0.6), r: new THREE.Euler(Math.random() * 6, Math.random() * 6, 0), w: (Math.random() - 0.5) * 18 });
  }
  scene.add(im);
  pfx.push({ t0: performance.now(), dur: life, f: (k, dt) => {
    for (let i = 0; i < n; i++) { const q = ps[i]; q.v.y -= grav * dt; q.v.multiplyScalar(glow ? 0.96 : 0.985); q.p.addScaledVector(q.v, dt); if (q.p.y < fl) { q.p.y = fl; q.v.multiplyScalar(0.3); } q.r.x += q.w * dt; q.r.y += q.w * 0.7 * dt;
      _m.compose(q.p, _q.setFromEuler(q.r), _s.setScalar(glow ? 1 - k * 0.8 : 1)); im.setMatrixAt(i, _m); }
    im.instanceMatrix.needsUpdate = true; mat.opacity = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
  }, end: () => { scene.remove(im); geo.dispose(); mat.dispose(); im.dispose(); } });
}
// a jackpot: coins and bills rain down over the winner (you, or another player on the floor) for a couple of seconds
function coinShower(name) {
  let at = null;
  if (me && myName === name) at = new THREE.Vector3(me.position.x, meY, me.position.z);
  else for (const e of peers.values()) if (e.name === name && e.av.visible) { at = e.av.position.clone(); break; }
  if (!at) return false;
  const n = lite ? 50 : 120;
  for (let k = 0; k < 5; k++) setTimeout(() => {
    burst(at.clone().add(new THREE.Vector3(0, 3.0, 0)), n, ['#ffd34a', '#f5c542', '#ffe9a0', '#d9a520'], 2.2, 2600, 7, 0.16);
    if (k % 2 === 0) burst(at.clone().add(new THREE.Vector3(0, 3.4, 0)), Math.round(n / 3), ['#3ddc84', '#2fae6a', '#8ff0b8'], 1.6, 3000, 4, 0.26);
    if (k === 0) burst(at.clone().add(new THREE.Vector3(0, 1.2, 0)), lite ? 30 : 70, ['#ffd34a', '#fff3c4'], 5, 1400, 2, 0.12, true);
    needs = true;
  }, k * 380);
  return true;
}
const CONFETTI = ['#e9483f', '#ffd84f', '#3ddc84', '#5aa9ff', '#ff4fa3', '#ffffff'];
// using the prop in your hand: the game asks the server first (so everyone nearby sees the same coin flip), then plays it
function useProp() {
  if (!me || !me.userData.hand || seated || bd) return null;
  if (pfx.some(f => f.av === me)) return null;   // one at a time
  const id = me.userData.prop;
  if (opts.onPropUse && opts.onPropUse(id)) return { id, pending: true };
  return playProp('me', id, null);
}
// play a prop on anyone: 'me' or a real player's id. r = the server's dice (coin/dice results) or null for a local roll
function playProp(who, id, r) {
  const av = who === 'me' ? me : (peers.get(who) || {}).av;
  if (!av || !av.userData.hand || av.userData.prop !== id || !av.visible) return null;
  if (pfx.some(f => f.av === av)) return null;
  const hand = av.userData.hand, t0 = performance.now(), wp = () => hand.getWorldPosition(new THREE.Vector3());
  let ri = 0; const rnd = n => (r && r[ri] != null ? (id === 'p_dice' ? r[ri++] - 1 : r[ri++]) : crypto.getRandomValues(new Uint32Array(1))[0]) % n, run = (dur, f, end) => pfx.push({ av, mine: av === me, t0, dur, f, end });
  let text = '';
  if (id === 'p_coin') {
    const heads = rnd(2) === 0, c = hand.getObjectByName('coin'); text = heads ? 'Heads!' : 'Tails!';
    run(1300, k => { c.position.y = 0.18 + Math.sin(k * Math.PI) * 1.1; c.rotation.x = Math.PI / 2 + k * Math.PI * 10 + (heads ? 0 : Math.PI); }, () => { c.position.y = 0.18; });
  } else if (id === 'p_dice') {
    const a = 1 + rnd(6), b = 1 + rnd(6), ds = [hand.getObjectByName('die0'), hand.getObjectByName('die1')];
    // the die material order puts 5 on top by default: [+x 3, -x 4, +y 5, -y 2, +z 1, -z 6]; turn so the rolled face points up
    const up = { 5: [0, 0, 0], 2: [Math.PI, 0, 0], 1: [-Math.PI / 2, 0, 0], 6: [Math.PI / 2, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2] };
    text = 'Rolled ' + (a + b) + ' (' + a + ' and ' + b + ')';
    run(1400, k => ds.forEach((d, i) => { const e = 1 - Math.pow(1 - k, 2); d.position.set((i ? 0.07 : -0.07) + e * (i ? 0.2 : 0.02), 0.12 - e * 0.575 + Math.abs(Math.sin(k * Math.PI * 2.5)) * (1 - k) * 0.6, 0.04 + e * 0.6); const r = up[i ? b : a]; d.rotation.set(r[0] + (1 - e) * 14, (1 - e) * 9 + (i ? 0.4 : -0.3), r[2] + (1 - e) * 11); }),
      () => setTimeout(() => ds.forEach((d, i) => { d.position.set(i ? 0.055 : -0.055, 0.12, 0.04); }), 1600));
  } else if (id === 'p_popper') {
    text = 'Pop!'; const p = wp(); p.y += 0.3; burst(p, 70, CONFETTI, 3.2, 2600, 3.2, 0.06); run(500, k => { hand.rotation.x = -Math.sin(k * Math.PI) * 0.5; }, () => { hand.rotation.x = 0; });
  } else if (id === 'p_sparkler') {
    text = 'Sparkle'; const tip = hand.getObjectByName('tip');
    run(2600, k => { if (rnd(3) === 0) { const p = tip.getWorldPosition(new THREE.Vector3()); burst(p, 6, ['#ffe7a8', '#ffd27a', '#ffffff'], 1.6, 500, 0.5, 0.035, true); } tip.scale.setScalar(1 + Math.random() * 1.4); }, () => tip.scale.setScalar(1));
  } else if (id === 'p_balloon') {
    text = 'Pop!'; const bl = hand.getObjectByName('balloon'), p = bl.getWorldPosition(new THREE.Vector3());
    run(260, k => { bl.scale.set(1 + k * 0.25, 1.15 + k * 0.3, 1 + k * 0.25); }, () => { bl.visible = false; burst(p, 30, ['#e0303f', '#ff6b6b'], 1.8, 1200, 2.5, 0.05); setTimeout(() => { bl.visible = true; bl.scale.set(0.01, 0.01, 0.01); const t1 = performance.now(); pfx.push({ t0: t1, dur: 600, f: k => bl.scale.set(k, 1.15 * k, k) }); }, 2400); });
  } else if (id === 'p_fan') {
    text = 'Nice cards'; const pv = [0, 1, 2, 3, 4].map(k => hand.getObjectByName('fan' + k));
    run(1500, k => { const s = Math.sin(k * Math.PI); pv.forEach(o => { o.rotation.z = (2 - o.userData.k) * (0.2 + s * 0.35); }); hand.rotation.z = Math.sin(k * Math.PI * 2) * 0.2; }, () => { hand.rotation.z = 0; });
  } else if (id === 'p_trophy') {
    text = 'Champion!'; const cup = hand.getObjectByName('trophy');
    run(1800, k => { const s = Math.sin(Math.min(1, k * 1.4) * Math.PI); cup.position.y = 0.06 + s * 0.55; cup.rotation.y = k * Math.PI * 2; if (k > 0.25 && k < 0.3) { const p = cup.getWorldPosition(new THREE.Vector3()); p.y += 0.3; burst(p, 24, ['#ffe7a8', '#ffffff', '#e9bd55'], 1.4, 900, 0.4, 0.04, true); } }, () => { cup.position.y = 0.06; cup.rotation.y = 0; });
  } else text = funUse(id, av, hand, run, wp, rnd);
  needs = true; return { id, text, delay: { p_coin: 1300, p_dice: 1450, p_trophy: 700, p_rocket: 1300 }[id] || 0 };
}
function stepProps() {
  if (!pfx.length) return;
  const now = performance.now();
  pfx = pfx.filter(f => { const k = Math.min(1, (now - f.t0) / f.dur), dt = Math.min(0.05, (now - (f.last || f.t0)) / 1000); f.last = now; f.f && f.f(k, dt); if (k >= 1) { f.end && f.end(); return false; } return true; });
}
function avatar(look, opt) {
  opt = opt || {};
  look = look || SHOP.defaultLook(opt.seed || 'x');
  // the bean (body + face + everything you wear) rides on legs, with arms at its sides: see people.js
  const cc = look.cc || null, CCs = SHOP.CC;
  let it = SHOP.BY[look.body] || { col: '#5aa9ff' };
  // the free character creator picks any plain body color (paid finishes like gold or neon keep their own)
  if (cc && cc.c != null && CCs && !it.price && !it.gift && !it.metal && !it.glow) it = Object.assign({}, it, { col: CCs.colors[cc.c] });
  const root = new THREE.Group(), g = new THREE.Group(); root.userData.look = look; g.scale.setScalar(RIG.up); g.position.y = RIG.legH; root.add(g);
  const bodyM = it.rainbow ? rainbowMat() : it.metal ? std(it.col, 0.18, { metalness: 1 }) : it.glow ? std(it.col, 0.3, { emissive: it.col, emissiveIntensity: 0.7 }) : avMat('body' + it.col, () => new THREE.MeshPhysicalMaterial({ color: it.col, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 }));
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.5, 8, 20), bodyM); body.position.y = 0.72; body.scale.set(1, 1, 0.92); g.add(body);
  if (look.body === 'b_tux') { const shirt = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), std('#ffffff', 0.4)); shirt.scale.set(0.9, 1.25, 0.5); shirt.position.set(0, 0.6, 0.3); g.add(shirt); }
  const white = std('#ffffff', 0.25), black = std('#121212', 0.2);
  for (const sx of [-0.16, 0.16]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), white); eye.position.set(sx, 0.98, 0.36); eye.scale.z = 0.6; eye.name = 'eye'; g.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), black); pup.position.set(sx, 0.97, 0.43); pup.name = 'pup'; g.add(pup);
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), avMat('blush', () => new THREE.MeshBasicMaterial({ color: 0xff8fa0, transparent: true, opacity: 0.55 }))); blush.position.set(sx * 1.7, 0.84, 0.41); blush.rotation.y = sx * 1.2; g.add(blush);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 16, Math.PI), black); smile.position.set(0, 0.84, 0.43); smile.rotation.z = Math.PI; smile.name = 'smile'; g.add(smile);
  const top = 1.38;   // top of the head
  // ears / horns
  const ears = look.ears;
  if (ears === 'e_bear') for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), bodyM); e.position.set(sx * 0.3, top - 0.08, 0); g.add(e); }
  if (ears === 'e_cat') for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 4), bodyM); e.position.set(sx * 0.27, top - 0.02, 0); e.rotation.z = -sx * 0.35; g.add(e); }
  if (ears === 'e_bunny') for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.42, 4, 10), bodyM); e.position.set(sx * 0.17, top + 0.22, 0); e.rotation.z = -sx * 0.2; g.add(e); const inr = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.32, 4, 8), std('#ffb3c4', 0.5)); inr.position.set(sx * 0.17, top + 0.22, 0.05); inr.rotation.z = -sx * 0.2; g.add(inr); }
  if (ears === 'e_antenna') { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.38, 6), std('#333', 0.4)); s.position.set(0, top + 0.17, 0); const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), avMat('ant', () => new THREE.MeshBasicMaterial({ color: 0xff4f6a, toneMapped: false }))); b.position.set(0, top + 0.38, 0); g.add(s, b); }
  if (ears === 'e_horns') for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 10), std('#d3202f', 0.35)); e.position.set(sx * 0.2, top + 0.04, 0.05); e.rotation.z = -sx * 0.4; g.add(e); }
  // hats
  const hat = look.hat;
  const H = (geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) m.scale.set(sx, sy || sx, sz || sx); g.add(m); return m; };
  if (hat === 'h_cap') { H(new THREE.SphereGeometry(0.43, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#d62839', 0.6), 0, top - 0.2, 0); H(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 20, 1, false, -Math.PI / 2, Math.PI), std('#d62839', 0.6), 0, top - 0.2, 0.25, 0, 0, 0, 1, 1, 1.2); }
  if (hat === 'h_beanie') { H(new THREE.SphereGeometry(0.45, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#2f6df6', 0.9), 0, top - 0.22, 0); H(new THREE.TorusGeometry(0.43, 0.06, 8, 28), std('#2f6df6', 0.9), 0, top - 0.2, 0, Math.PI / 2); H(new THREE.SphereGeometry(0.1, 12, 10), std('#ffffff', 0.9), 0, top + 0.25, 0); }
  if (hat === 'h_party') { const c = H(new THREE.ConeGeometry(0.22, 0.55, 20), std('#ff4fa3', 0.5), 0, top + 0.2, 0, 0, 0, 0.12); H(new THREE.SphereGeometry(0.07, 10, 8), std('#ffd84f', 0.5), -0.07, top + 0.48, 0); c.userData = 1; }
  if (hat === 'h_cowboy') { H(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 28), std('#8a5a2b', 0.7), 0, top - 0.1, 0, 0, 0, 0, 1, 1, 0.85); H(new THREE.CylinderGeometry(0.28, 0.33, 0.32, 20), std('#8a5a2b', 0.7), 0, top + 0.06, 0); H(new THREE.TorusGeometry(0.33, 0.03, 6, 24), std('#3b2410', 0.7), 0, top - 0.06, 0, Math.PI / 2); }
  if (hat === 'h_visor') { H(new THREE.TorusGeometry(0.42, 0.03, 6, 28), std('#222', 0.5), 0, top - 0.25, 0, Math.PI / 2); H(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 24, 1, false, -Math.PI / 2, Math.PI), avMat('visor', () => new THREE.MeshPhysicalMaterial({ color: 0x18c27a, transparent: true, opacity: 0.6, roughness: 0.1 })), 0, top - 0.26, 0.2, 0.25, 0, 0, 1, 1, 1.1); }
  if (hat === 'h_top') { H(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 28), std('#111', 0.35), 0, top - 0.08, 0); H(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 24), std('#111', 0.35), 0, top + 0.18, 0); H(new THREE.CylinderGeometry(0.305, 0.305, 0.09, 24), std('#b3121f', 0.5), 0, top + 0.0, 0); }
  if (hat === 'h_viking') { H(new THREE.SphereGeometry(0.45, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#a3a7ae', 0.3, { metalness: 0.8 }), 0, top - 0.22, 0); for (const sx of [-1, 1]) H(new THREE.ConeGeometry(0.08, 0.4, 12), std('#f3ead8', 0.5), sx * 0.45, top + 0.05, 0, 0, 0, -sx * 0.9); }
  if (hat === 'h_crown') { const gm = M.gold || std('#e9bd55', 0.2, { metalness: 1 }); H(new THREE.CylinderGeometry(0.28, 0.3, 0.16, 20, 1, true), gm, 0, top + 0.02, 0); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; H(new THREE.ConeGeometry(0.06, 0.16, 8), gm, Math.cos(a) * 0.27, top + 0.17, Math.sin(a) * 0.27); H(new THREE.SphereGeometry(0.035, 8, 6), std(['#e0115f', '#1f75fe', '#2ecc71'][k % 3], 0.1), Math.cos(a) * 0.29, top + 0.03, Math.sin(a) * 0.29); } }
  // face
  const face = look.face;
  if (face === 'f_shades') { for (const sx of [-0.16, 0.16]) H(new RoundedBoxGeometry(0.22, 0.13, 0.05, 2, 0.03), std('#0a0a0a', 0.1), sx, 0.99, 0.45); H(new THREE.BoxGeometry(0.12, 0.025, 0.03), std('#0a0a0a', 0.1), 0, 1.01, 0.46); }
  if (face === 'f_stache') { for (const sx of [-1, 1]) H(new THREE.CapsuleGeometry(0.04, 0.12, 4, 8), std('#3b2410', 0.8), sx * 0.08, 0.9, 0.44, 0, 0, sx * 1.2); }
  if (face === 'f_star') { const sh = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.05 : 0.12, a = k / 10 * Math.PI * 2 + Math.PI / 2; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }); for (const sx of [-0.16, 0.16]) H(sg, std('#ff4fa3', 0.3), sx, 0.99, 0.43); }
  if (face === 'f_monocle') { H(new THREE.TorusGeometry(0.1, 0.018, 8, 20), M.gold || std('#e9bd55', 0.2, { metalness: 1 }), 0.16, 0.98, 0.45); }
  // extras
  const ex = look.extra;
  if (ex === 'x_bow') for (const sx of [-1, 1]) H(new THREE.ConeGeometry(0.09, 0.16, 4), std('#c0182c', 0.5), sx * 0.08, 0.6, 0.45, 0, 0, sx * Math.PI / 2);
  if (ex === 'x_scarf') { H(new THREE.TorusGeometry(0.4, 0.08, 10, 28), std('#e63946', 0.9), 0, 0.62, 0, Math.PI / 2, 0, 0, 1, 1, 0.9); H(new THREE.BoxGeometry(0.14, 0.4, 0.06), std('#e63946', 0.9), 0.18, 0.42, 0.38, 0.1, 0, 0.15); }
  if (ex === 'x_chain') { H(new THREE.TorusGeometry(0.34, 0.025, 8, 32), M.gold || std('#e9bd55', 0.2, { metalness: 1 }), 0, 0.6, 0.06, 1.25); H(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16), M.gold || std('#e9bd55', 0.2, { metalness: 1 }), 0, 0.42, 0.42, Math.PI / 2); }
  if (ex === 'x_cape') { const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.68, 1.0, 20, 1, true, Math.PI * 0.6, Math.PI * 0.8), avMat('cape', () => new THREE.MeshStandardMaterial({ color: 0xc81d25, roughness: 0.6, side: THREE.DoubleSide }))); cp.position.set(0, 0.55, -0.02); g.add(cp); }
  if (ex === 'x_duck') { H(new THREE.TorusGeometry(0.52, 0.14, 12, 28), std('#ffd23f', 0.4), 0, 0.38, 0, Math.PI / 2); H(new THREE.SphereGeometry(0.15, 14, 10), std('#ffd23f', 0.4), 0, 0.6, 0.55); H(new THREE.ConeGeometry(0.06, 0.14, 8), std('#ff8c1a', 0.4), 0, 0.58, 0.72, Math.PI / 2); }
  if (ex === 'x_parrot') { const pb = std('#1fbf4a', 0.5); H(new THREE.CapsuleGeometry(0.09, 0.14, 4, 10), pb, 0.42, 1.12, -0.02, 0, 0, -0.2); H(new THREE.SphereGeometry(0.09, 12, 10), std('#e63946', 0.5), 0.44, 1.3, 0.02); H(new THREE.ConeGeometry(0.035, 0.09, 8), std('#ffd23f', 0.4), 0.44, 1.29, 0.12, Math.PI / 2); H(new THREE.BoxGeometry(0.05, 0.2, 0.05), std('#2f6df6', 0.5), 0.44, 0.95, -0.08, 0.3); }
  // holiday gifts
  if (hat === 'h_santa') { H(new THREE.ConeGeometry(0.4, 0.62, 24), std('#c8202f', 0.7), 0, top + 0.18, -0.02, -0.25, 0, 0.18); H(new THREE.TorusGeometry(0.4, 0.09, 10, 28), std('#f6f3ee', 0.95), 0, top - 0.1, 0, Math.PI / 2); H(new THREE.SphereGeometry(0.1, 12, 10), std('#f6f3ee', 0.95), -0.14, top + 0.44, -0.16); }
  if (hat === 'h_elf') { H(new THREE.ConeGeometry(0.36, 0.7, 20), std('#2f8a4a', 0.7), 0, top + 0.22, -0.05, -0.35, 0, 0); H(new THREE.TorusGeometry(0.37, 0.07, 8, 24), std('#c8202f', 0.7), 0, top - 0.08, 0, Math.PI / 2); H(new THREE.SphereGeometry(0.07, 10, 8), std('#ffd84f', 0.4), 0, top + 0.5, -0.3); }
  if (ears === 'e_antlers') { const am = std('#7a5232', 0.7); for (const sx of [-1, 1]) { H(new THREE.CylinderGeometry(0.035, 0.045, 0.46, 8), am, sx * 0.24, top + 0.14, 0, 0, 0, -sx * 0.35); H(new THREE.CylinderGeometry(0.03, 0.035, 0.22, 8), am, sx * 0.4, top + 0.27, 0, 0, 0, -sx * 1.1); H(new THREE.CylinderGeometry(0.03, 0.035, 0.2, 8), am, sx * 0.2, top + 0.4, 0, 0, 0, sx * 0.4); } H(new THREE.SphereGeometry(0.07, 12, 10), std('#e0182c', 0.3), 0, 0.9, 0.46); }
  if (ex === 'x_xscarf') { H(new THREE.TorusGeometry(0.4, 0.08, 10, 28), std('#f4efe6', 0.8), 0, 0.62, 0, Math.PI / 2, 0, 0, 1, 1, 0.9); for (let k = 0; k < 6; k++) H(new THREE.TorusGeometry(0.4, 0.083, 6, 6, 0.35), std('#c8202f', 0.8), 0, 0.62, 0, Math.PI / 2, 0, k * 1.05, 1, 1, 0.9); H(new THREE.BoxGeometry(0.14, 0.4, 0.06), std('#c8202f', 0.8), 0.2, 0.42, 0.38, 0.2); }
  if (ex === 'x_penguin') { const pm = std('#16181d', 0.5), wm2 = std('#f4f4f4', 0.5); H(new THREE.CapsuleGeometry(0.13, 0.16, 4, 12), pm, 0.62, 0.25, 0.2); H(new THREE.SphereGeometry(0.1, 12, 10), wm2, 0.62, 0.24, 0.29, 0, 0, 0, 1, 1.3, 0.6); H(new THREE.ConeGeometry(0.035, 0.09, 8), std('#ff9a1a', 0.4), 0.62, 0.38, 0.33, Math.PI / 2); for (const sx of [-0.05, 0.05]) H(new THREE.SphereGeometry(0.02, 8, 6), std('#111', 0.2), 0.62 + sx, 0.44, 0.3); }
  if (cc && CCs) ccLook(g, look, cc, H, top, bodyM);   // the free character creator: hair, brows, eyes, top
  funLook(g, look, bodyM, H, top);   // newer shop looks live in casino-fun.js
  root.userData.fun = g.userData.fun; if (g.userData.trail) root.userData.trail = g.userData.trail; root.userData.cele = look.cele || null; root.userData.bean = g;
  // a prop in a little floating hand on your right
  const palm = rigBuild(root, g, bodyM, look, opt);
  // a prop in your right hand
  if (look.hand && SHOP.BY[look.hand]) { const hold = new THREE.Group(), hand = new THREE.Group(); hold.rotation.x = 1.55; hold.position.y = -0.05; hand.scale.setScalar(RIG.up); hold.add(hand); palm.add(hold); root.userData.hand = hand; root.userData.prop = look.hand; propModel(look.hand, hand); }
  if (opt.dealer) { H(new THREE.TorusGeometry(0.42, 0.03, 6, 28), std('#222', 0.5), 0, top - 0.25, 0, Math.PI / 2); for (const sx of [-1, 1]) H(new THREE.ConeGeometry(0.08, 0.14, 4), std('#111', 0.5), sx * 0.07, 0.6, 0.45, 0, 0, sx * Math.PI / 2); }
  // creator body shape: taller, shorter, rounder or broader (arms and shoulders follow)
  const SH = cc && cc.s ? [null, [0.97, 1.13], [1.06, 0.88], [1.16, 0.96], [1.13, 1.0]][cc.s] : null;
  if (SH) { g.scale.set(RIG.up * SH[0], RIG.up * SH[1], RIG.up * SH[0]); const r = root.userData.rig; if (r) { r.shape = SH; for (const A of r.arms) A.sh.position.x = A.sx * RIG.shX * RIG.up * SH[0]; rigApply(root, r.P); } }
  shadowy(root);
  return root;
}
// Character creator parts. Everything sits on the bean in its own units (head top at y 1.38, face toward +z).
const CC_GEO = {};
const ccG = (k, f) => CC_GEO[k] || (CC_GEO[k] = f());
function ccLook(g, look, cc, H, top, bodyM) {
  const C = SHOP.CC, hc = C.hairCol[cc.hc || 0];
  const hm = avMat('hair' + hc, () => new THREE.MeshStandardMaterial({ color: hc, roughness: 0.62 }));
  // eyes: size and lids (expressions from the Boutique can still change them later)
  const ey = cc.ey || 0;
  if (ey) g.children.forEach(o => {
    if (o.name !== 'eye' && o.name !== 'pup') return;
    if (ey === 1) o.scale.multiplyScalar(1.22); else if (ey === 2) o.scale.multiplyScalar(0.78);
    else if (ey === 4 && o.name === 'eye') o.scale.y *= 0.55;
  });
  if (ey === 3) for (const sx of [-0.16, 0.16]) for (let k = -1; k <= 1; k++) H(ccG('lash', () => new THREE.CapsuleGeometry(0.009, 0.05, 2, 4)), std('#121212', 0.3), sx + k * 0.045 + (sx > 0 ? 0.03 : -0.03), 1.08, 0.4, 0.4, 0, -k * 0.45 + (sx > 0 ? -0.35 : 0.35));
  if (ey === 4) for (const sx of [-0.16, 0.16]) H(ccG('lid', () => new THREE.SphereGeometry(0.102, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)), bodyM, sx, 0.985, 0.37, 0.25, 0, 0, 1, 1, 0.62);
  // brows
  const br = cc.br || 0;
  if (br) for (const sx of [-1, 1]) {
    const tilt = br === 3 ? -0.35 : br === 4 ? 0.32 : 0.06, thick = br === 2 ? 0.026 : 0.017;
    H(ccG('brow' + br, () => new THREE.CapsuleGeometry(thick, 0.11, 3, 6)), hm, sx * 0.16, 1.115 + (br === 4 ? 0.01 : 0), 0.4, 0.35, 0, Math.PI / 2 + sx * tilt);
  }
  // hair (a hat covers it, so only the parts that would show under a hat are drawn then)
  const hr = cc.hr || 0, hat = !!look.hat || !!look.suit;
  const cap = (a) => H(ccG('cap' + a, () => new THREE.SphereGeometry(0.478, 28, 14, 0, Math.PI * 2, 0, Math.PI * a)), hm, 0, 0.97, -0.01, -0.22, 0, 0, 1, 1, 0.93);
  if (hr && !hat) {
    if (hr === 8) cap(0.33);                                  // buzz
    else cap(hr === 3 ? 0.47 : 0.4);
    if (hr === 2) for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, r = k % 2 ? 0.22 : 0.12; H(ccG('spike', () => new THREE.ConeGeometry(0.07, 0.2, 8)), hm, Math.cos(a) * r, top + 0.02, Math.sin(a) * r - 0.03, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); }
    if (hr === 3) H(ccG('long', () => new THREE.CylinderGeometry(0.49, 0.5, 0.55, 26, 1, true, Math.PI * 0.42, Math.PI * 1.16)), hm, 0, 0.8, -0.01, 0, 0, 0, 1, 1, 0.94);
    if (hr === 4) for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; H(ccG('curl', () => new THREE.SphereGeometry(0.11, 10, 8)), hm, Math.cos(a) * 0.36, 1.18 + (k % 2) * 0.05, Math.sin(a) * 0.33 - 0.03); }
    if (hr === 4) H(ccG('curlT', () => new THREE.SphereGeometry(0.3, 16, 10)), hm, 0, top - 0.04, -0.03, 0, 0, 0, 1, 0.55, 1);
    if (hr === 5) for (let k = 0; k < 6; k++) H(ccG('mo', () => new THREE.BoxGeometry(0.07, 0.2, 0.1)), hm, 0, top + 0.02 - Math.abs(k - 2.5) * 0.02, 0.3 - k * 0.13, -0.25 + k * 0.1);
    if (hr === 6) H(ccG('bun', () => new THREE.SphereGeometry(0.15, 14, 10)), hm, 0, top + 0.06, -0.18);
    if (hr === 7) H(ccG('swoop', () => new THREE.CapsuleGeometry(0.1, 0.4, 4, 10)), hm, 0.05, 1.27, 0.25, 0, 0.2, Math.PI / 2 - 0.35, 1, 1, 0.8);
  } else if (hr === 3 && hat) H(ccG('long', () => new THREE.CylinderGeometry(0.49, 0.5, 0.55, 26, 1, true, Math.PI * 0.42, Math.PI * 1.16)), hm, 0, 0.8, -0.01, 0, 0, 0, 1, 1, 0.94);
  // a top over the lower body (a Boutique suit or the tuxedo replaces it)
  const tp = cc.tp || 0;
  if (tp && !look.suit && look.body !== 'b_tux' && typeof bodyShell === 'function') {
    const tc = C.topCol[cc.tc || 0], tm = avMat('top' + tc, () => new THREE.MeshStandardMaterial({ color: tc, roughness: 0.8, side: THREE.DoubleSide }));
    const y1 = tp === 3 ? 0.7 : 0.76;
    H(ccG('top' + y1, () => bodyShell(0.1, y1, 1.035)), tm, 0, 0, 0, 0, 0, 0, 1, 1, 0.92);
    if (tp === 4) { H(ccG('band', () => new THREE.TorusGeometry(0.47, 0.035, 8, 32)), tm, 0, 0.16, 0, Math.PI / 2, 0, 0, 1, 1, 0.92); H(ccG('band2', () => new THREE.TorusGeometry(0.47, 0.03, 8, 32)), tm, 0, y1, 0, Math.PI / 2, 0, 0, 1, 1, 0.92); }
    if (tp === 5) for (const sx of [-1, 1]) H(ccG('collar', () => new THREE.BoxGeometry(0.16, 0.035, 0.1)), tm, sx * 0.1, y1 - 0.02, 0.4, 0.4, sx * 0.5, sx * 0.4);
    if (tp === 3) for (const sx of [-1, 1]) H(ccG('strap', () => new THREE.BoxGeometry(0.08, 0.12, 0.03)), tm, sx * 0.22, y1 + 0.03, 0.36, -0.3);
    g.userData.sleeve = tp === 3 ? null : tm; g.userData.longSleeve = tp === 2 || tp === 4;
  }
}
// MOD / OWNER: a rainbow badge that floats just above a moderator's name tag (Kason, Dec 17). It is a child of the
// name tag, so it moves, hides and goes away with it; its scale undoes the tag's own scale.
let modTex = null;
function modBadgeTex() {
  return modTex || (modTex = canvasTex(512, 104, (g, w, h) => {
    const rb = g.createLinearGradient(20, 0, w - 20, 0); ['#ff3b3b', '#ff9a1f', '#ffe14a', '#3ddc84', '#38b6ff', '#7a5cff', '#e04dff'].forEach((c, i, a) => rb.addColorStop(i / (a.length - 1), c));
    g.fillStyle = 'rgba(8,10,16,.9)'; g.beginPath(); g.roundRect(5, 5, w - 10, h - 10, 46); g.fill(); g.strokeStyle = rb; g.lineWidth = 7; g.stroke();
    g.font = '900 56px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,255,255,.55)'; g.shadowBlur = 14; g.fillStyle = rb; g.fillText('MOD / OWNER', w / 2, h / 2 + 3);
  }));
}
function addModBadge(tag) {
  if (!tag || tag.userData.mod) return;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: modBadgeTex(), depthTest: false, toneMapped: false, transparent: true }));
  const sx = tag.scale.x || 1, sy = tag.scale.y || 1, bw = 1.75, bh = bw * 104 / 512;
  sp.scale.set(bw / sx, bh / sy, 1); sp.position.set(0, (sy / 2 + bh / 2 + 0.05) / sy, 0); sp.renderOrder = 6; sp.userData.keepMap = true;
  tag.add(sp); tag.userData.mod = sp; return sp;
}
// busy tables you can read from across the room (Dec 17 spec): a warm pool of light on the floor under a table with
// people at it, a dim one under an empty table, and a small light behind every chair: emerald = open seat, amber = taken
function occupancy5(list) {
  const poolGeo = new THREE.CircleGeometry(1, 48), pipGeo = new THREE.CircleGeometry(0.16, 20), n = list.reduce((a, [o]) => a + o.userData.seats.length, 0);
  const pm = new THREE.MeshBasicMaterial({ transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, vertexColors: false });
  const pools = new THREE.InstancedMesh(poolGeo, pm, list.length), pips = new THREE.InstancedMesh(pipGeo, new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false }), n);
  pools.userData.dyn = pips.userData.dyn = true; pools.renderOrder = pips.renderOrder = 1;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), c = new THREE.Color(), warm = new THREE.Color(0x9a6a22), dim = new THREE.Color(0x0a0c0e), open = new THREE.Color(0x3ddc84), taken = new THREE.Color(0xffb547);
  let k = 0;
  list.forEach(([o, busy], i) => {
    const P = o.userData.P, ctr = new THREE.Vector3().setFromMatrixPosition(P), seats = o.userData.seats; let r = 0;
    seats.forEach(([sx, sz], j) => { const d = Math.hypot(sx, sz); r = Math.max(r, d); const w = new THREE.Vector3(sx * (1 + 0.55 / (d || 1)), 0, sz * (1 + 0.55 / (d || 1))).applyMatrix4(P);
      m.compose(new THREE.Vector3(w.x, ctr.y + 0.045, w.z), q, new THREE.Vector3(1, 1, 1)); pips.setMatrixAt(k, m); pips.setColorAt(k++, j < busy ? taken : open); });
    m.compose(new THREE.Vector3(ctr.x, ctr.y + 0.04, ctr.z), q, new THREE.Vector3(r + 0.7, r + 0.7, 1)); pools.setMatrixAt(i, m); pools.setColorAt(i, busy ? warm : dim);
  });
  pools.instanceMatrix.needsUpdate = pips.instanceMatrix.needsUpdate = true; liveGroup.add(pools, pips);
}
// calm floor (Dec 17 spec): table pills and seated players' names only show up close, no wall of labels across the room
let tagFadeN = 0;
function tagFade5() { const c = cam.position; for (const o of liveGroup.children) if (o.isSprite) { const d = Math.hypot(o.position.x - c.x, o.position.z - c.z); o.visible = d < 11; } }
function nameTag(parent, text, x, y, z, col, sub) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex(text, col || '#3ddc84', sub), depthTest: false, toneMapped: false, transparent: true }));
  sp.scale.set(2.1, sub ? 0.62 : 0.46, 1); sp.position.set(x, y, z); sp.renderOrder = 5; parent.add(sp); return sp;
}

/* ---------------- tables ---------------- */
function tableGroup(x, z, info) { propDeck = []; const g = new THREE.Group(); curTG = g; g.position.set(x, (info && info.y) || 0, z); g.userData = info; add(g); picks.push(g); g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone(); return g; }
function hoverRing(g, sx, sz) { const r = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 72), M.ring.clone()); r.rotation.x = -Math.PI / 2; r.scale.set(sx, sz, 1); r.position.y = 0.03; g.add(r); g.userData.ring = r; }
function sign(text, x, y, z, col, w, ry) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(w || 4.2, (w || 4.2) / 4), new THREE.MeshBasicMaterial({ map: signTex(text, col), transparent: true, toneMapped: false, depthWrite: false })); sg.position.set(x, y, z); if (ry) sg.rotation.y = ry; add(sg); return sg; }
// premium trim shared by the tables: a gold inlay line, brass cup holders, and a soft light strip under the rail
// stretch the cloth picture over the whole table top once (extruded shapes otherwise tile it in shape units)
function fitUV(geo, x0, x1, y0, y1) { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0)); uv.needsUpdate = true; }
function trimAlong(g, pts, closed, cups, y, ls) {
  const curve = new THREE.CatmullRomCurve3(pts, closed);
  if (!M.inlay) { M.inlay = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.25 }); M.led = new THREE.MeshBasicMaterial({ color: 0xffc98a, toneMapped: false }); }
  const inl = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.018, 6, closed), M.inlay); inl.position.y = y; g.add(inl);
  const led = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.022, 6, closed), M.led); led.position.y = ls ? ls[2] : 0.6; led.scale.set(ls ? ls[0] : 1.02, 1, ls ? ls[1] : 1.02); g.add(led);
  for (const [cx, cz] of cups) {
    inst('cupR', () => new THREE.TorusGeometry(0.085, 0.014, 6, 20), M.inlay, M4(g.position.x + cx, y + 0.02, g.position.z + cz, Math.PI / 2), { noShadow: true });
    inst('cupB', () => new THREE.CircleGeometry(0.08, 18), M.dark, M4(g.position.x + cx, y + 0.012, g.position.z + cz, -Math.PI / 2), { noShadow: true });
  }
}
function pokerTable(x, z, info) {
  const g = tableGroup(x, z, info), P = g.userData.P, W = 4.6, D = 2.5;
  decal(M.contact, x, z, W + 2.6, D + 2.6);
  const fm = M.felt.clone(); fm.map = feltTex(info.label || 'FELT');
  const top = new THREE.Mesh(new THREE.ExtrudeGeometry(stadium(W, D), { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 32 }), fm);
  fitUV(top.geometry, -W / 2, W / 2, -D / 2, D / 2);
  top.rotation.x = -Math.PI / 2; top.position.y = 0.92; g.add(top);
  const pts = stadium(W + 0.18, D + 0.18).getSpacedPoints(120).map(p => new THREE.Vector3(p.x, 0, -p.y));
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.16, 14, true), M.leather); rail.position.y = 1.08; g.add(rail);
  const race = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const s = stadium(W + 0.95, D + 0.95); s.holes.push(stadium(W + 0.42, D + 0.42)); return s; })(), { depth: 0.08, bevelEnabled: false, curveSegments: 32 }), M.wood);
  race.rotation.x = -Math.PI / 2; race.position.y = 0.94; g.add(race);
  const skirt = new THREE.Mesh(new THREE.ExtrudeGeometry(stadium(W + 0.9, D + 0.9), { depth: 0.22, bevelEnabled: false, curveSegments: 32 }), M.wood); skirt.rotation.x = -Math.PI / 2; skirt.position.y = 0.72; g.add(skirt);
  const ped = new THREE.Mesh(new THREE.LatheGeometry([[0.9, 0], [0.95, 0.06], [0.42, 0.18], [0.32, 0.6], [0.5, 0.72]].map(p => new THREE.Vector2(p[0], p[1])), 40), M.leather); g.add(ped);
  g.userData.seats = [];
  for (let i = 0; i < 8; i++) { const a = Math.PI / 2 + i / 8 * Math.PI * 2; const cx = Math.cos(a) * (W / 2 + 0.95), cz = Math.sin(a) * (D / 2 + 0.85); chair(P, cx, cz, Math.atan2(cx, cz) + Math.PI); g.userData.seats.push([cx, cz]); }
  for (let k = 0; k < 5; k++) card(g, -0.75 + k * 0.37, -0.05, 0, k < 3, 0.98);
  chipStack(P, 0.1, 0.45, 9, 0, 0.98); chipStack(P, 0.38, 0.5, 6, 1, 0.98); chipStack(P, -0.25, 0.5, 4, 3, 0.98);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 24), M.white); btn.position.set(1.2, 1.0, 0.55); g.add(btn);
  { const p2 = stadium(W + 0.62, D + 0.62).getSpacedPoints(120).map(p => new THREE.Vector3(p.x, 0, -p.y)), cups = [];
    for (let i = 0; i < 8; i++) { const a = Math.PI / 2 + i / 8 * Math.PI * 2 + 0.22; cups.push([Math.cos(a) * (W / 2 + 0.38), Math.sin(a) * (D / 2 + 0.36)]); }
    trimAlong(g, p2, true, cups, 0.985, [(W + 1.0) / (W + 0.62), (D + 1.0) / (D + 0.62), 0.66]); }
  hoverRing(g, W / 2 + 2.0, D / 2 + 1.9); lamp(g, 0, 0, 1.5); decal(M.pool, x, z, 9, 6.5, 0.005);
  shadowy(g); return g;
}
// blackjack cloth: the half-moon layout with five betting circles and the payout arcs, like a real table
function bjFeltTex() {
  const c = new THREE.Color(T.felt);
  return canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, 0, 60, w / 2, 0, w / 1.6); gr.addColorStop(0, '#' + c.clone().offsetHSL(0, 0.02, 0.06).getHexString()); gr.addColorStop(1, '#' + c.clone().offsetHSL(0, 0, -0.1).getHexString());
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.05; g.strokeStyle = '#000'; for (let k = -h; k < w; k += 4) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); } g.globalAlpha = 1; noise(g, w, h, 20000, 0.045);
    const cx = w / 2, cy = 0, gold = 'rgba(233,201,138,';
    const arcText = (txt, r, size, alpha) => { g.save(); g.fillStyle = gold + alpha + ')'; g.font = '700 ' + size + 'px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const n = txt.length, span = Math.min(Math.PI * 0.7, n * size * 0.62 / r); for (let k = 0; k < n; k++) { const a = Math.PI / 2 + span / 2 - (k + 0.5) * span / n; g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a - Math.PI / 2); g.fillText(txt[k], 0, 0); g.restore(); } g.restore(); };
    arcText('BLACKJACK PAYS 3 TO 2', 200, 30, 0.8);
    arcText('DEALER MUST DRAW TO 16 AND STAND ON ALL 17s', 262, 17, 0.55);
    g.strokeStyle = gold + '.5)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 300, 0, Math.PI); g.stroke();
    arcText('SIX DECK SHOE  ·  DOUBLE AFTER SPLIT', 328, 17, 0.55);   // FELT has no insurance bet, so the cloth doesn't offer it
    g.beginPath(); g.arc(cx, cy, 352, 0, Math.PI); g.stroke();
    // five betting circles
    for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * Math.PI, r = 420; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      g.strokeStyle = gold + '.8)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 34, 0, Math.PI * 2); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 27, 0, Math.PI * 2); g.stroke(); }
  });
}
function bjTable(x, z, info) {
  const g = tableGroup(x, z, info), P = g.userData.P, R0 = 2.3;
  decal(M.contact, x, z, 7, 5);
  const s = new THREE.Shape(); s.absarc(0, 0, R0, 0, Math.PI, false); s.lineTo(R0, 0);
  const fm = M.felt.clone(); fm.map = bjFeltTex();
  const top = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 48 }), fm); fitUV(top.geometry, R0, -R0, R0, 0); top.rotation.x = -Math.PI / 2; top.position.y = 0.92; top.rotation.z = Math.PI; g.add(top);
  const arc = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI; arc.push(new THREE.Vector3(Math.cos(a) * (R0 + 0.1), 0, Math.sin(a) * (R0 + 0.1))); }
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc), 120, 0.16, 14, false), M.leather); rail.position.y = 1.08; g.add(rail);
  const body = new THREE.Mesh(new RoundedBoxGeometry(2 * R0 + 0.3, 0.75, 1.2, 4, 0.08), M.wood); body.position.set(0, 0.42, 0.3); g.add(body);
  const tray = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.08, 0.4, 3, 0.03), M.dark); tray.position.set(0, 1.0, -0.15); g.add(tray);
  for (let k = 0; k < 6; k++) chipStack(P, -0.55 + k * 0.22, -0.15, 8, k, 1.0);
  const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.22, 0.6, 3, 0.04), M.dark); shoe.position.set(1.4, 1.08, -0.1); g.add(shoe);
  g.userData.seats = []; g.userData.dealer = [0, -0.9];
  for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * Math.PI; const cx = Math.cos(a) * (R0 + 0.95), cz = Math.sin(a) * (R0 + 0.95); chair(P, cx, cz, Math.atan2(cx, cz) + Math.PI); g.userData.seats.push([cx, cz]);
    card(g, Math.cos(a) * 1.45 - 0.07, Math.sin(a) * 1.3, a, true, 0.98); card(g, Math.cos(a) * 1.45 + 0.07, Math.sin(a) * 1.3 + 0.04, a + 0.1, true, 0.985); }   // (no decorative chips in the betting circles: real bets go there)
  { const pts = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * (R0 - 0.08), 0, Math.sin(a) * (R0 - 0.08))); }
    trimAlong(g, pts, false, [], 1.02); }
  hoverRing(g, R0 + 1.7, R0 + 1.6); lamp(g, 0, 0.6, 1.4); decal(M.pool, x, z + 0.5, 8, 6, 0.005);
  shadowy(g); return g;
}
function ibTable(x, z, info) {
  const g = tableGroup(x, z, info), P = g.userData.P, R0 = 1.7;
  decal(M.contact, x, z, 6, 6);
  const fm = M.felt.clone(); fm.map = feltTex('IN-BETWEEN');
  const top = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 0.12, 64), fm); top.position.y = 0.96; g.add(top);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.08, 0.16, 14, 80), M.leather); rail.rotation.x = Math.PI / 2; rail.position.y = 1.07; g.add(rail);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(R0 + 0.25, R0 + 0.2, 0.25, 64), M.wood); skirt.position.y = 0.8; g.add(skirt);
  const ped = new THREE.Mesh(new THREE.LatheGeometry([[0.8, 0], [0.85, 0.06], [0.36, 0.18], [0.28, 0.62], [0.45, 0.7]].map(p => new THREE.Vector2(p[0], p[1])), 36), M.leather); g.add(ped);
  g.userData.seats = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 2 + Math.PI / 6; const cx = Math.cos(a) * (R0 + 0.95), cz = Math.sin(a) * (R0 + 0.95); chair(P, cx, cz, Math.atan2(cx, cz) + Math.PI); g.userData.seats.push([cx, cz]); }
  card(g, -0.42, 0, 0, true, 1.02); card(g, 0.42, 0, 0, true, 1.02); card(g, 0, -0.05, 0.15, false, 1.03);
  chipStack(P, 0, 0.62, 12, 5, 1.02); chipStack(P, 0.28, 0.6, 7, 0, 1.02);
  // a brass race around the cloth, a dealer chip rack, cup holders and a light strip under the rail
  const race = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.36, 0.07, 8, 80), M.wood); race.rotation.x = Math.PI / 2; race.position.y = 0.95; race.scale.z = 0.4; g.add(race);
  { const pts = []; for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * (R0 + 0.3), 0, Math.sin(a) * (R0 + 0.3))); }
    const cups = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 2 + Math.PI / 6 + 0.32; cups.push([Math.cos(a) * (R0 + 0.32), Math.sin(a) * (R0 + 0.32)]); }
    trimAlong(g, pts, true, cups, 1.0); }
  const rack = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.07, 0.32, 3, 0.03), M.dark); rack.position.set(0, 1.05, -R0 + 0.35); g.add(rack);
  for (let k = 0; k < 5; k++) chipStack(P, -0.4 + k * 0.2, -R0 + 0.35, 7, k, 1.06);
  hoverRing(g, R0 + 1.6, R0 + 1.6); lamp(g, 0, 0, 1.3); decal(M.pool, x, z, 7, 7, 0.005);
  shadowy(g); return g;
}
function rouletteTable(x, z, info) {
  const g = tableGroup(x, z, info), P = g.userData.P;
  decal(M.contact, x, z, 8, 4.5);
  const body = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.8, 2.6, 4, 0.1), M.wood); body.position.y = 0.5; g.add(body);
  const lay = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(1024, 512, (gg, w, h) => {
    gg.fillStyle = '#' + new THREE.Color(T.felt).getHexString(); gg.fillRect(0, 0, w, h);
    const red = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
    for (let c = 0; c < 12; c++) for (let r = 0; r < 3; r++) { const n = c * 3 + 3 - r; gg.fillStyle = red.includes(n) ? '#b3121f' : '#151515'; gg.fillRect(84 + c * 76, 16 + r * 118, 72, 112); gg.fillStyle = '#fff'; gg.font = 'bold 40px Georgia'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText(n, 120 + c * 76, 72 + r * 118); }
    gg.fillStyle = '#0a8a4a'; gg.fillRect(8, 16, 72, 348); gg.fillStyle = '#fff'; gg.fillText('0', 44, 190);
    ['1-18', 'EVEN', 'RED', 'BLACK', 'ODD', '19-36'].forEach((t, k) => { gg.fillStyle = t === 'RED' ? '#b3121f' : t === 'BLACK' ? '#151515' : 'rgba(255,255,255,.08)'; gg.fillRect(84 + k * 152, 380, 148, 110); gg.fillStyle = '#fff'; gg.font = 'bold 36px Georgia'; gg.fillText(t, 158 + k * 152, 436); });
    gg.strokeStyle = 'rgba(255,255,255,.7)'; gg.lineWidth = 3; gg.strokeRect(84, 16, 912, 354); }) }));
  lay.rotation.x = -Math.PI / 2; lay.position.set(0.85, 0.915, 0); g.add(lay);
  RLW = rouletteWheel3D(g, -1.9, 0);
  g.userData.seats = []; g.userData.dealer = [-1.9, -1.75];
  for (let i = 0; i < 5; i++) { chair(P, -0.6 + i * 0.95, 2.05, Math.PI); g.userData.seats.push([-0.6 + i * 0.95, 2.05]); }
  chipStack(P, 0.2, -1.08, 6, 0, 0.92); chipStack(P, 0.5, -1.1, 4, 3, 0.92); chipStack(P, 0.8, -1.07, 5, 1, 0.92);   // the dealer's float, off the layout
  hoverRing(g, 3.9, 2.6); lamp(g, -0.4, 0, 1.6); decal(M.pool, x, z, 9, 6, 0.005);
  shadowy(g); return g;
}

// ---------- a real roulette wheel: wooden bowl, sloped ball track with diamonds, a spinning rotor with 37 numbered pockets
// and frets, and a ball that rides the track, drops, bounces off the diamonds, hops pocket to pocket and settles on the result ----------
let RLW = null;
const RLW_ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RLW_RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
function rouletteWheel3D(g, cx, cz) {
  const N = 37, step = Math.PI * 2 / N, R_TRACK = 0.875, R_POCKET = 0.63, Y_TRACK = 1.085, Y_POCKET = 1.0;
  const woodDark = new THREE.MeshPhysicalMaterial({ color: 0x3a1f0e, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 });
  const trackM = new THREE.MeshPhysicalMaterial({ color: 0x5a3418, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 });
  // the bowl and its sloped ball track (lathe profiles: [radius, height])
  const lathe = (pts, mat, seg) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg || 72), mat); m.position.set(cx, 0, cz); g.add(m); return m; };
  lathe([[1.06, 0.9], [1.07, 1.1], [1.03, 1.135], [0.97, 1.13], [0.95, 1.12]], woodDark);
  lathe([[0.95, 1.12], [0.9, 1.095], [0.86, 1.08], [0.8, 1.05], [0.775, 1.015], [0.77, 0.99]], trackM);
  // eight brass diamonds (deflectors) on the slope
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.2, d = new THREE.Mesh(new THREE.OctahedronGeometry(0.03), M.gold); d.scale.set(1, 0.45, 2.2); d.position.set(cx + Math.cos(a) * 0.81, 1.062, cz + Math.sin(a) * 0.81); d.rotation.y = -a; g.add(d); }
  // the rotor: the numbered pocket ring, brass frets, a polished cone and the turret, all turning together
  const rotor = new THREE.Group(); rotor.position.set(cx, 0, cz); rotor.userData.dyn = true; g.add(rotor);
  const tex = canvasTex(1024, 1024, (c, w, h) => {
    const cxp = w / 2, cyp = h / 2, ro = w / 2, ri = ro * 0.5 / 0.765;
    c.fillStyle = '#2a170a'; c.fillRect(0, 0, w, h);
    for (let k = 0; k < N; k++) { const a0 = (k - 0.5) * step, a1 = (k + 0.5) * step, n = RLW_ORDER[k];
      c.beginPath(); c.arc(cxp, cyp, ro, a0, a1); c.arc(cxp, cyp, ri, a1, a0, true); c.closePath(); c.fillStyle = n === 0 ? '#0b8a4c' : RLW_RED.includes(n) ? '#b3121f' : '#141414'; c.fill();
      // the number on the outer band, reading outward
      c.save(); c.translate(cxp + Math.cos(k * step) * ro * 0.9, cyp + Math.sin(k * step) * ro * 0.9); c.rotate(k * step + Math.PI / 2); c.fillStyle = '#fff'; c.font = '800 38px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 0, 0); c.restore(); }
    // a gold band between the numbers and the pockets
    c.strokeStyle = '#d9b35a'; c.lineWidth = 5; c.beginPath(); c.arc(cxp, cyp, ro * 0.8, 0, 7); c.stroke(); c.beginPath(); c.arc(cxp, cyp, ri + 2, 0, 7); c.stroke();
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.765, 111, 1), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.1 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = Y_POCKET - 0.01; rotor.add(ring);
  // RingGeometry's uv is planar, so canvas angle a lands at local angle a (atan2(z, x)) once the ring is laid flat
  const fretGeo = mergeGeo5(Array.from({ length: N }, (_, k) => { const a = (k + 0.5) * step; return [new THREE.BoxGeometry(0.13, 0.022, 0.006), new THREE.Matrix4().makeRotationY(-a).setPosition(Math.cos(a) * 0.585, Y_POCKET + 0.01, Math.sin(a) * 0.6)]; }));
  rotor.add(new THREE.Mesh(fretGeo, M.gold));
  const sep = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.006, 6, 111), M.gold); sep.rotation.x = Math.PI / 2; sep.position.y = Y_POCKET + 0.02; rotor.add(sep);
  const cone = new THREE.Mesh(new THREE.LatheGeometry([[0.5, Y_POCKET], [0.46, Y_POCKET + 0.02], [0.3, Y_POCKET + 0.06], [0.14, Y_POCKET + 0.1], [0.06, Y_POCKET + 0.12], [0, Y_POCKET + 0.125]].map(([r, y]) => new THREE.Vector2(r, y)), 64), woodDark); rotor.add(cone);
  const tur = new THREE.Group(); tur.position.y = Y_POCKET + 0.12; rotor.add(tur);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.14, 20), M.gold); knob.position.y = 0.07; tur.add(knob);
  for (let k = 0; k < 4; k++) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 10), M.gold); arm.rotation.z = Math.PI / 2; arm.rotation.y = k * Math.PI / 2; arm.position.y = 0.05; tur.add(arm);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), M.gold); tip.position.set(Math.cos(k * Math.PI / 2) * 0.18, 0.05, -Math.sin(k * Math.PI / 2) * 0.18); tur.add(tip); }
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xfaf8f2, roughness: 0.15, clearcoat: 1 })); ball.userData.dyn = true; g.add(ball);
  const W = { rotor, ball, ang: 0, w: 0.55, spin: null, rest: null, cx, cz, step, N };
  // where the ball sits when it's resting in pocket k (follows the rotor)
  const place = (beta, r, y) => ball.position.set(cx + Math.cos(beta) * r, y, cz + Math.sin(beta) * r);
  W.rest = { psi: Math.floor(Math.random() * N) * step, track: false }; W.nextAuto = 0;
  let last = 0;
  anim.push(t => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    // the dealer keeps the game going for the guests at the table: a spin every half minute or so when you're not playing it
    if (!W.spin && !rlFocusOn) { if (!W.nextAuto) W.nextAuto = t + 8000 + Math.random() * 20000; else if (t > W.nextAuto) { W.nextAuto = t + 26000 + Math.random() * 22000; W.spinTo(RLW_ORDER[Math.floor(Math.random() * N)], 7000); } }
    const S = W.spin;
    if (S) { const u = Math.min(1, (t - S.t0) / S.dur); W.w = 0.9 + (S.w0 - 0.9) * Math.pow(1 - u, 1.4); }
    else W.w += (0.55 - W.w) * Math.min(1, dt * 0.5);
    W.ang += W.w * dt; rotor.rotation.y = W.ang;
    if (S) {
      const u = Math.min(1, (t - S.t0) / S.dur), f = Math.pow(1 - u, 2.6);
      let psi = S.psiT - S.K * f, r = R_TRACK, y = Y_TRACK + 0.022;
      if (u > 0.55) { const k = Math.min(1, (u - 0.55) / 0.13), e = k * k * (3 - 2 * k); r = R_TRACK + (R_POCKET - R_TRACK) * e; y = Y_TRACK + 0.022 + (Y_POCKET + 0.022 - Y_TRACK - 0.022) * e;
        if (u > 0.58 && u < 0.64) y += Math.sin((u - 0.58) / 0.06 * Math.PI) * 0.06; }                 // clips a diamond and pops up
      if (u > 0.68) { const k = (u - 0.68) / 0.32, dec = Math.exp(-k * 4.5); psi += S.hop * step * 1.6 * dec * Math.sin(k * Math.PI * 5); y += Math.abs(Math.sin(k * Math.PI * 5)) * 0.045 * dec; }   // rattles pocket to pocket
      place(psi - W.ang, r, y);
      if (!S.ticked && u > 0.68) { S.ticked = true; if (typeof window.__rlTick === 'function') window.__rlTick(); }
      if (u >= 1) { W.spin = null; W.rest = { psi: S.psiT, track: false }; S.done && S.done(); }
    } else if (W.rest.track) { W.rest.psi += (2.4 + W.w) * dt; place(W.rest.psi - W.ang, R_TRACK, Y_TRACK + 0.022); }
    else place(W.rest.psi - W.ang, R_POCKET, Y_POCKET + 0.022);
  });
  W.spinTo = (n, ms) => new Promise(res => { const k = RLW_ORDER.indexOf(n); if (k < 0) return res();
    W.spin = { t0: performance.now(), dur: ms || 7000, w0: 3.0, psiT: k * step, K: Math.PI * 2 * (9 + Math.floor(Math.random() * 3)) + Math.random() * 0.5, hop: Math.random() < 0.5 ? 1 : -1, done: res };
    needs = true; });
  return W;
}
function rlWorld(lx, ly, lz) { const o = picks.find(p => p.userData.kind === 'table' && p.userData.game === 'roulette'); return o ? new THREE.Vector3(lx, ly, lz).applyMatrix4(o.userData.P) : null; }
// sit the camera at the roulette table, looking down over the wheel and the layout (the betting panel docks on the right)
let rlFocusOn = false, rlMine = [];
function rlFocus(on) {
  if (!cam || !RLW) return false; on = !!on;
  if (!on) { rlMine.forEach(q => { if (q.by === 'me') q.by = null; }); rlMine = []; if (rlFocusOn) { rlFocusOn = false; tbClose(); focusTags(false); focusView(null); goHome(); } return true; }
  rlFocusOn = true; focusTags(true); if (roam) endRoam(); treeFocus(false); camHeld = true;
  // standing over the rail, a little back and high: the whole wheel on the left, the whole layout beside it, your
  // chips along the near edge. The picture is centred in the space left of the bet panel, and your own character
  // (and anyone standing between you and the table) steps out of the shot.
  const p = rlWorld(-0.7, 4.75, 3.3), l = rlWorld(-0.5, 0.9, 0.15); if (!p) return false;
  focusView(p, [rlWorld(-1.9, 1, 0), rlWorld(-2.6, 1, 0.4), rlWorld(0.85, 1, 0), rlWorld(0.5, 1, 1.1), rlWorld(2.4, 1, 0), rlWorld(2.4, 1, 1.0)]);
  camAnim = { t0: performance.now(), dur: 1000, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: 46, done: null };
  // keep the three chairs right in front of the camera for you: a guest sitting there would block the view
  if (typeof C5 !== 'undefined' && C5) { const me0 = rlWorld(-0.2, 0, 2.05); C5.acts.filter(q => q.kind === 'chair' && q.o && q.o.userData.game === 'roulette').sort((u, v) => Math.hypot(u.x - me0.x, u.z - me0.z) - Math.hypot(v.x - me0.x, v.z - me0.z)).slice(0, 3).forEach(q => { const gst = q.by && q.by !== 'me' ? q.by : null; q.by = 'me'; rlMine.push(q); if (gst) { gst.act = null; gst.wait = 0; gst.x += 1.2; } }); }
  if (typeof crowd5FillTable === 'function') crowd5FillTable('roulette', 3);
  return true;
}
// table name tags float over the floor; hide them while you're sat at a game so they don't hang over the view
function focusTags(on) { if (liveGroup) liveGroup.visible = !on && !bd; needs = true; }
// While you play roulette, craps or slots from the rail the camera stands where your character is, so your character
// (and its name tag) would sit right in front of the game. Hide it, hide anyone else standing in the shot, and keep the
// picture centred in the space left of the docked bet panel. focusView(null) puts everything back.
let FV = null;
function focusView(camP, targets) {
  if (!camP) { if (FV) { FV = null; if (me) me.visible = !bd; if (meTag) meTag.visible = !bd; applyInset(); } needs = true; return; }
  FV = { p: camP.clone(), t: (targets || []).filter(Boolean).map(v => v.clone()) };
  if (me) me.visible = false; if (meTag) meTag.visible = false; applyInset(); needs = true;
  // the bet panel renders right after this call: centre the picture once it's there
  setTimeout(() => { if (FV) { applyInset(); needs = true; } }, 60); setTimeout(() => { if (FV) { applyInset(); needs = true; } }, 450);
}
// is a point on the floor between the focus camera and what it looks at?
function fvBlocks(x, z) {
  if (!FV) return false;
  for (const t of FV.t) { const ax = FV.p.x, az = FV.p.z, bx = t.x - ax, bz = t.z - az, L = bx * bx + bz * bz || 1, u = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / L)), dx = x - (ax + bx * u), dz = z - (az + bz * u); if (dx * dx + dz * dz < 1.0) return true; }
  return false;
}
// the docked panel on the right takes this many pixels; the 3D picture is centred in what's left
function fvInset(w) { const el = document.querySelector('.modal.m-roulette .box, .modal.m-craps .box, .modal:has(.cpdock) .box, #chUI.on .chdock'); if (!el || w < 700) return 0; const r = el.getBoundingClientRect(); return r.width > 0 && r.left > w * 0.45 ? Math.round(w - r.left) : 0; }
// Slots: the camera sits you down at the machine you walked up to; your spin lands on the real 3D reels.
let SLF = null;
const SL_K = { S: [1], H: [3], D: [6], C: [4], B: [2, 7], '7': [0, 5] };
function slotFocus(ud) {
  if (!cam) return false;
  if (!ud) { if (SLF) { SLF.g.userData.slot3d.hold(SLF.i, false); SLF = null; focusTags(false); focusView(null); goHome(); } return true; }
  const g = picks.find(p => p.userData === ud && p.userData.slot3d) || picks.find(p => p.userData.slot3d && p.userData.game === 'slots'); if (!g) return false;
  const S3 = g.userData.slot3d, from = (me && me.visible ? me.position : cam.position);
  let best = 0, bd2 = 1e9; for (let i = 0; i < S3.n; i++) { const w = g.localToWorld(new THREE.Vector3(S3.x0 + i * 1.45, 0, 0)), d = w.distanceToSquared(from); if (d < bd2) { bd2 = d; best = i; } }
  if (SLF && SLF.g !== g) SLF.g.userData.slot3d.hold(SLF.i, false);
  SLF = { g, i: best }; S3.hold(best, true); focusTags(true);
  const mx = S3.x0 + best * 1.45, p = g.localToWorld(new THREE.Vector3(mx, 2.05, 2.6)), l = g.localToWorld(new THREE.Vector3(mx + 0.25, 1.85, 0.1));
  if (roam) endRoam(); treeFocus(false); camHeld = true; focusView(p, [l]);
  camAnim = { t0: performance.now(), dur: 900, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: 44, done: null };
  return true;
}
function slotWin3D(mult) { if (!SLF) return; const TH = SLF.g.userData.slotTH; if (TH && mult > 1) { TH.hot = performance.now() + Math.min(6000, 1500 + mult * 40); needs = true; } }
function slotThemeOf(ud) { const g = (SLF && SLF.g) || (ud && picks.find(p => p.userData === ud)); return g && g.userData.slotTH ? g.userData.slotTH.key : (SLOT_THEMES[0] || {}).key; }
function slotSpin3D(reels) {
  return new Promise(res => {
    if (!SLF) return res(false);
    const ks = reels.map(x => { const o = SL_K[x] || [1]; return o[Math.floor(Math.random() * o.length)]; });
    SLF.g.userData.slot3d.pull(SLF.i); SLF.g.userData.slot3d.spin(SLF.i, ks, () => res(true)); needs = true;
  });
}
// Craps at the rail: the camera leans over the near half of the real layout, your chips sit along the front edge and
// you drag them onto the printed boxes (2048x920 canvas on a 5.9 x 2.8 floor).
function crWorld(lx, ly, lz) { const o = picks.find(p => p.userData.kind === 'table' && p.userData.game === 'craps'); return o ? new THREE.Vector3(lx, ly, lz).applyMatrix4(o.userData.P) : null; }
let crFocusOn = false;
function crFocus(on) {
  if (!cam) return false; on = !!on;
  if (!on) { if (crFocusOn) { crFocusOn = false; tbClose(); focusTags(false); focusView(null); goHome(); } return true; }
  const p = crWorld(1.9, 4.7, 3.4), l = crWorld(1.9, 0.8, 0.1); if (!p) return false;
  crFocusOn = true; focusTags(true); if (roam) endRoam(); treeFocus(false); camHeld = true;
  focusView(p, [crWorld(0.5, 1, 0), crWorld(1.9, 1, 0), crWorld(3.3, 1, 0)]);
  camAnim = { t0: performance.now(), dur: 1000, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: 50, done: null };
  if (typeof crowd5FillTable === 'function') crowd5FillTable('craps', 3);
  return true;
}
function crChips3D(cb) {
  const o = picks.find(p => p.userData.kind === 'table' && p.userData.game === 'craps'); if (!o) return false;
  const X = px => -2.95 + px / 2048 * 5.9, Z = py => -1.4 + py / 920 * 2.8, cells = [];
  const cell = (key, px0, py0, pw, ph) => cells.push({ key, x0: X(px0), x1: X(px0 + pw), z0: Z(py0), z1: Z(py0 + ph), cx: X(px0 + pw / 2), cz: Z(py0 + ph / 2) });
  const h0 = 2048 - 36 - 828;   // the near (right) half of the layout
  cell('place6', h0 + 276, 40, 138, 170); cell('place8', h0 + 414, 40, 138, 170);
  cell('field', h0, 384, 828, 160); cell('dont', h0, 556, 828, 110); cell('pass', h0, 678, 828, 200);
  const cx = 900, cw = 248;
  cell('any7', cx + 14, 74, cw - 28, 130); cell('craps', cx + 14, 640, cw - 28, 200);
  ['hard6', 'hard10', 'hard8', 'hard4'].forEach((k, i) => cell(k, cx + 20 + (i % 2) * (cw / 2 - 14), 230 + Math.floor(i / 2) * 190, cw / 2 - 26, 170));
  return tbOpen('craps', cb, { obj: o, y: 0.925, dealer: new THREE.Vector3(0, 0.95, -0.9), cells, home: { x: 0.5, z: 1.54, y: 1.31, dx: 0.32 } });   // stacks sit on the padded rail, in the chip groove
}
// blackjack in the seated view: your table stack in front of you, drag chips into your betting circle
function bjChips3D(cb) {
  if (!bd || !bd.table || !bdMySeat || bd.table.userData.game !== 'blackjack') return false;
  const t = bd.table, Pi = t.userData.P.clone().invert(), my = bdMySeat.clone().applyMatrix4(Pi), a = Math.atan2(my.z, my.x);
  const cx = Math.cos(a) * 1.887, cz = Math.sin(a) * 1.887, r = 0.2;
  const ok = tbOpen('blackjack', cb, { obj: t, y: 1.052, dealer: new THREE.Vector3(0, 1.0, -0.6),
    cells: [{ key: 'bet', x0: cx - r, x1: cx + r, z0: cz - r, z1: cz + r, cx, cz }],
    home: { at: (i, n) => { const b = a + (i % 2 ? 1 : -1) * (0.17 + Math.floor(i / 2) * 0.1); return { x: Math.cos(b) * 1.98, z: Math.sin(b) * 1.98 }; } } });
  return ok;
}
// Hold'em: your stack sits along the rail in front of you; push chips over the betting line to set your bet or raise.
// Chips you commit slide into the pot when the action is made.
// Hold'em cards on the real felt: dealt from the dealer's spot, sliding to each seat and onto the board, flipping over
// when they're turned up. ui.js sends the full list every render (id, card, table-local spot, face up or down).
const PKC = { g: null, t: null, map: new Map(), animRef: null };
const PKC_SU = { s: '♠', h: '♥', d: '♦', c: '♣' }, PKC_RK = { 14: 'A', 13: 'K', 12: 'Q', 11: 'J' };
function pkcMesh(c) {
  if (!M.cardBody) card(new THREE.Group(), 0, 0, 0, false);   // builds the shared card body, faces atlas and materials
  const key = c ? (PKC_RK[c.r] || String(c.r)) + PKC_SU[c.s] : 'A♠';
  const m = new THREE.Mesh(M.cardBody, M.cardBack); m.add(new THREE.Mesh(M.cardTops[M.cardTopIx.get(key) || 0], M.cardFaceMat)); return m;
}
function pkCards(list) {
  if (!list || !bd || !bd.table) { if (PKC.g) { scene.remove(PKC.g); PKC.g = null; PKC.map.clear(); needs = true; } return false; }
  const t = bd.table;
  if (PKC.t !== t || !PKC.g) { if (PKC.g) scene.remove(PKC.g); PKC.map.clear(); PKC.t = t; PKC.g = new THREE.Group(); PKC.g.userData.dyn = true; PKC.g.matrixAutoUpdate = false; PKC.g.matrix.copy(t.userData.P); scene.add(PKC.g); }
  if (PKC.animRef !== anim) { PKC.animRef = anim; anim.push(pkcTick); }
  const now = performance.now(), seen = new Set(), Y = 1.058;
  for (const q of list) {
    seen.add(q.id); let e = PKC.map.get(q.id);
    if (e && q.c && !e.c) { PKC.g.remove(e.m); PKC.map.delete(q.id); e = null; }   // the card's face became known: swap in the real one
    if (!e) {
      const m = pkcMesh(q.c); m.scale.setScalar(q.s || 1); PKC.g.add(m);
      e = { m, c: q.c, up: false, x: q.x, z: q.z, ry: q.ry || 0, t0: now + (q.d || 0), fx: 0, fz: -1.0, dealt: !q.deal };
      if (!q.deal) { e.t0 = now - 1000; e.up = !!q.up; }
      m.position.set(e.dealt ? q.x : e.fx, Y + (e.dealt ? 0 : 0.12), e.dealt ? q.z : e.fz); m.rotation.set(0, e.ry, e.up ? 0 : Math.PI); m.visible = e.dealt || now >= e.t0;
      e.flip0 = e.up ? -1 : 0; PKC.map.set(q.id, e);
    }
    e.x = q.x; e.z = q.z; e.ry = q.ry || 0;
    if (!!q.up !== e.up) { e.up = !!q.up; e.flipT = Math.max(now, e.t0 + 460); }
  }
  for (const [id, e] of PKC.map) if (!seen.has(id) && !e.gone) { e.gone = now; }   // folded or swept: slide to the muck and fade
  needs = true;  return true;
}
function pkcTick(t) {
  if (!PKC.g) return; let busy = false; const Y = 1.058;
  for (const [id, e] of PKC.map) {
    const m = e.m;
    if (e.gone) { const u = Math.min(1, (t - e.gone) / 420); m.position.x += (0 - m.position.x) * u * 0.3; m.position.z += (-0.6 - m.position.z) * u * 0.3; m.position.y = Y + 0.03; if (u >= 1) { PKC.g.remove(m); PKC.map.delete(id); } busy = true; continue; }
    if (t < e.t0) { m.visible = false; busy = true; continue; } m.visible = true;
    const u = Math.min(1, (t - e.t0) / 450), k = 1 - Math.pow(1 - u, 3);
    m.position.x = e.fx + (e.x - e.fx) * k; m.position.z = e.fz + (e.z - e.fz) * k; m.position.y = Y + Math.sin(u * Math.PI) * 0.12;
    let rz = e.up ? 0 : Math.PI;
    if (e.flipT) { const f = Math.min(1, (t - e.flipT) / 380); if (f >= 0) { rz = e.up ? Math.PI * (1 - f) : Math.PI * f; m.position.y += Math.sin(Math.max(0, f) * Math.PI) * 0.09; if (f >= 1) e.flipT = 0; } else rz = e.up ? Math.PI : 0; busy = true; }
    m.rotation.set(0, e.ry * k + (e.ry0 || 0) * (1 - k), rz);
    if (u < 1) busy = true; else { e.fx = e.x; e.fz = e.z; }
  }
  if (busy) needs = true;
}
function pokerChips3D(cb) {
  if (!bd || !bd.table || !bdMySeat || bd.table.userData.game !== 'poker') return false;
  const t = bd.table, Pi = t.userData.P.clone().invert(), my = bdMySeat.clone().applyMatrix4(Pi), a = Math.atan2(my.z / 2.1, my.x / 3.25);
  const cx = Math.cos(a) * 1.05, cz = Math.sin(a) * 0.36, hw = 0.4, hd = 0.17;
  return tbOpen('poker', cb, { obj: t, y: 1.052, dealer: new THREE.Vector3(0, 1.0, 0.15),
    cells: [{ key: 'bet', x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, cx, cz }],
    home: { at: (i, n) => { const b = a + (i % 2 ? 1 : -1) * (0.25 + Math.floor(i / 2) * 0.12); return { x: Math.cos(b) * 2.0, z: Math.sin(b) * 1.0 }; } } });
}
// In-Between: your chips sit by the rail; push chips toward the cards to size your bet.
function ibChips3D(cb) {
  if (!bd || !bd.table || !bdMySeat || bd.table.userData.game !== 'inbetween') return false;
  const t = bd.table, Pi = t.userData.P.clone().invert(), my = bdMySeat.clone().applyMatrix4(Pi), a = Math.atan2(my.z, my.x);
  const cx = Math.cos(a) * 0.95, cz = Math.sin(a) * 0.95, r = 0.24;
  return tbOpen('inbetween', cb, { obj: t, y: 1.022, dealer: new THREE.Vector3(0, 1.0, -0.9),
    cells: [{ key: 'bet', x0: cx - r, x1: cx + r, z0: cz - r, z1: cz + r, cx, cz }],
    home: { at: (i, n) => { const b = a + (i % 2 ? 1 : -1) * (0.17 + Math.floor(i / 2) * 0.13); return { x: Math.cos(b) * 1.42, z: Math.sin(b) * 1.42 }; } } });
}
function rlSpin3D(n, ms) { return RLW ? RLW.spinTo(n, ms) : Promise.resolve(); }
function rrShape(W, D, r) { const s = new THREE.Shape(), x = -W / 2, y = -D / 2; s.moveTo(x + r, y); s.lineTo(x + W - r, y); s.quadraticCurveTo(x + W, y, x + W, y + r); s.lineTo(x + W, y + D - r); s.quadraticCurveTo(x + W, y + D, x + W - r, y + D); s.lineTo(x + r, y + D); s.quadraticCurveTo(x, y + D, x, y + D - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function crapsLayoutTex() {
  return canvasTex(2048, 920, (g, w, h) => {
    g.fillStyle = '#' + new THREE.Color(T.felt).getHexString(); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5; g.textAlign = 'center'; g.textBaseline = 'middle';
    const box = (x, y, bw, bh, txt, font, col) => { g.strokeRect(x, y, bw, bh); if (txt) { g.fillStyle = col || '#fff'; g.font = font || 'bold 44px Georgia'; g.fillText(txt, x + bw / 2, y + bh / 2); } };
    const half = x0 => {
      const nums = ['4', '5', 'SIX', '8', 'NINE', '10'];
      nums.forEach((t, k) => box(x0 + k * 138, 40, 138, 170, t, 'bold 50px Georgia', '#ffe08a'));
      box(x0, 222, 828, 150, 'COME', 'bold 92px Georgia', '#e9483f');
      g.strokeRect(x0, 384, 828, 160); g.fillStyle = '#ffe08a'; g.font = 'bold 58px Georgia'; g.fillText('FIELD', x0 + 414, 430);
      g.fillStyle = '#fff'; g.font = 'bold 40px Georgia'; g.fillText('2 · 3 · 4 · 9 · 10 · 11 · 12', x0 + 414, 500);
      box(x0, 556, 828, 110, 'DON’T PASS BAR', 'bold 52px Georgia');
      box(x0, 678, 828, 200, 'PASS LINE', 'bold 96px Georgia');
    };
    half(36); half(w - 36 - 828);
    // the center: proposition bets in red
    const cx = 900, cw = w - 1800;
    g.strokeStyle = '#e9bd55'; g.lineWidth = 6; g.strokeRect(cx, 60, cw, 800);
    g.fillStyle = '#7a121b'; g.fillRect(cx + 14, 74, cw - 28, 130); g.fillStyle = '#fff'; g.font = 'bold 50px Georgia'; g.fillText('SEVEN', w / 2, 120); g.font = 'bold 30px Georgia'; g.fillText('4 TO 1', w / 2, 172);
    for (let k = 0; k < 4; k++) { const bx = cx + 20 + (k % 2) * (cw / 2 - 14), by = 230 + Math.floor(k / 2) * 190; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4; g.strokeRect(bx, by, cw / 2 - 26, 170);
      const v = [3, 5, 4, 2][k]; for (const dx of [-40, 40]) { g.fillStyle = '#fff'; g.fillRect(bx + (cw / 2 - 26) / 2 + dx - 30, by + 40, 60, 60); g.fillStyle = '#b3121f'; g.font = 'bold 40px Georgia'; g.fillText(v * 2 === 10 ? '5' : String(v), bx + (cw / 2 - 26) / 2 + dx, by + 72); }
      g.fillStyle = '#ffe08a'; g.font = 'bold 26px Georgia'; g.fillText(v === 3 || v === 4 ? '9 TO 1' : '7 TO 1', bx + (cw / 2 - 26) / 2, by + 138); }
    g.fillStyle = '#7a121b'; g.fillRect(cx + 14, 640, cw - 28, 200); g.fillStyle = '#fff'; g.font = 'bold 46px Georgia'; g.fillText('ANY CRAPS', w / 2, 715); g.font = 'bold 30px Georgia'; g.fillText('7 TO 1', w / 2, 775);
  });
}
function dieTex() {
  // six faces in a row: 1..6 with red pips on ivory
  const P = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  return [1, 2, 3, 4, 5, 6].map(n => new THREE.MeshStandardMaterial({ roughness: 0.25, map: canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3121f';
    for (const p of P[n]) { g.beginPath(); g.arc(28 + (p % 3) * 36, 28 + Math.floor(p / 3) * 36, 12, 0, 7); g.fill(); }
  }) }));
}
function crapsTable(x, z, info) {
  const g = tableGroup(x, z, info), P = g.userData.P, W = 6.2, D = 3.1;
  decal(M.contact, x, z, W + 2.4, D + 2.4);
  // pedestal and the tub
  const base = new THREE.Mesh(new RoundedBoxGeometry(W - 1.0, 0.7, D - 0.9, 4, 0.12), M.wood); base.position.y = 0.35; g.add(base);
  const floor = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(W - 0.3, D - 0.3, 0.5), { depth: 0.1, bevelEnabled: false, curveSegments: 16 }), new THREE.MeshStandardMaterial({ roughness: 0.95, map: crapsLayoutTex() }));
  fitUV(floor.geometry, -(W - 0.3) / 2, (W - 0.3) / 2, -(D - 0.3) / 2, (D - 0.3) / 2);
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.82; g.add(floor);
  const wallS = rrShape(W, D, 0.62); wallS.holes.push(rrShape(W - 0.3, D - 0.3, 0.5));
  const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(wallS, { depth: 0.42, bevelEnabled: false, curveSegments: 16 }), M.wood); wall.rotation.x = -Math.PI / 2; wall.position.y = 0.7; g.add(wall);
  // padded rail on top of the wall, with a chip groove in front of the players
  const pts = rrShape(W - 0.02, D - 0.02, 0.62).getSpacedPoints(140).map(p => new THREE.Vector3(p.x, 0, -p.y));
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 180, 0.13, 12, true), M.leather); rail.position.y = 1.2; g.add(rail);
  const groove = new THREE.Mesh(new THREE.BoxGeometry(W - 1.4, 0.05, 0.16), M.dark); groove.position.set(0, 1.3, D / 2 - 0.02); g.add(groove);
  trimAlong(g, rrShape(W + 0.05, D + 0.05, 0.64).getSpacedPoints(120).map(p => new THREE.Vector3(p.x, 0, -p.y)), true, [], 1.08, [0.96, 0.93, 0.66]);
  // a stick on the dealer side and chips on the layout
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 6), new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.5 })); stick.rotation.z = Math.PI / 2; stick.rotation.y = 0.3; stick.position.set(0.2, 0.92, -0.9); g.add(stick);
  chipStack(P, -1.8, 0.95, 5, 0, 0.88); chipStack(P, 1.9, 0.98, 4, 2, 0.88); chipStack(P, -2.25, -0.7, 3, 1, 0.88); chipStack(P, 2.3, -0.75, 6, 5, 0.88); chipStack(P, 0.0, 0.4, 3, 3, 0.88);
  // two dice that get thrown down the table every few seconds
  const dm = dieTex(), dice = [0, 1].map(() => { const d = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.11, 0.11, 2, 0.015), [dm[2], dm[3], dm[4], dm[1], dm[0], dm[5]]); d.userData.dyn = true; d.castShadow = !lite; g.add(d); return d; });
  let t0 = -1, from = -2.5, side = 1;
  anim.push(t => {
    if (t0 < 0 || t - t0 > 7000) { t0 = t; side = -side; from = side * 2.4; dice.forEach((d, i) => { d.userData.ry = Math.random() * 6; d.userData.end = [Math.floor(Math.random() * 4), Math.floor(Math.random() * 4)]; d.userData.dz = (i ? 0.16 : -0.12) + (Math.random() - 0.5) * 0.3; }); }
    const k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
    dice.forEach((d, i) => {
      const bounce = Math.abs(Math.sin(k * Math.PI * 3)) * (1 - k) * 0.35;
      d.position.set(from - side * e * (3.6 + i * 0.18), 0.98 + bounce, d.userData.dz);
      const spin = (1 - e) * 14; d.rotation.set(d.userData.end[0] * Math.PI / 2 + spin, d.userData.ry + spin * 0.6, d.userData.end[1] * Math.PI / 2);
    });
  });
  // players stand along the front, the crew behind
  g.userData.seats = []; g.userData.dealer = [0, -2.0];
  hoverRing(g, W / 2 + 0.9, D / 2 + 1.0); lamp(g, 0, 0, 2.4); decal(M.pool, x, z, 10, 6.5, 0.005);
  shadowy(g); return g;
}
// slot machines: graphite cabinets with brass trim, real spinning reels behind a brass frame, and a lit marquee
let slotMats = null;
function slotMaterials() {
  if (slotMats) return slotMats;
  const sym = ['7', '♠', 'BAR', '♥', '♣', '7', '♦', 'BAR'];
  // reel strip: symbols around the drum (u runs around the cylinder)
  const reel = canvasTex(1024, 192, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#e9e3d6'); grd.addColorStop(0.5, '#fffdf8'); grd.addColorStop(1, '#e9e3d6'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const cw = w / sym.length;
    sym.forEach((s, k) => {
      g.save(); g.translate(cw * k + cw / 2, h / 2); g.rotate(Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle';
      if (s === 'BAR') { g.fillStyle = '#1c1e22'; g.beginPath(); g.roundRect(-58, -26, 116, 52, 8); g.fill(); g.fillStyle = '#f2f2f2'; g.font = '900 34px Inter, sans-serif'; g.fillText('BAR', 0, 2); }
      else if (s === '7') { g.font = '900 104px Georgia'; g.lineWidth = 7; g.strokeStyle = '#d9b35a'; g.strokeText('7', 0, 6); g.fillStyle = '#c3101c'; g.fillText('7', 0, 6); }
      else { g.font = '900 96px Georgia'; g.fillStyle = s === '♥' || s === '♦' ? '#c3101c' : '#15171b'; g.fillText(s, 0, 6); }
      g.restore();
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(cw * (k + 1) - 2, 0, 4, h);
    });
  });
  const marquee = ['FELT 777', 'DOUBLE BAR', 'LUCKY SEVENS', 'DIAMOND DELUXE'].map((t, i) => new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(512, 200, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#1a1410'); grd.addColorStop(1, '#070605'); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d9b35a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 1.5; g.strokeRect(22, 22, w - 44, h - 44);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ffcf6e'; g.shadowBlur = 18; g.fillStyle = '#ffe3a1';
    g.font = '700 ' + (t.length > 10 ? 50 : 64) + 'px Cinzel, Georgia, serif'; g.fillText(t, w / 2, h / 2 + 4);
    g.shadowBlur = 0; g.fillStyle = ['#e9483f', '#5fb0ff', '#3ddc84', '#c38cff'][i]; g.fillRect(w / 2 - 60, h - 40, 120, 4);
  }) }));
  slotMats = {
    reelOf: {},
    cab: new THREE.MeshPhysicalMaterial({ color: T.dark ? 0x1b1d22 : 0x17181c, roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.18 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xc9a45a, metalness: 1, roughness: 0.28 }),
    well: new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.8 }),
    reel: new THREE.MeshStandardMaterial({ map: reel, roughness: 0.4 }),
    btn: new THREE.MeshBasicMaterial({ color: 0xffc25a, toneMapped: false }),
    btn2: new THREE.MeshBasicMaterial({ color: 0xe9483f, toneMapped: false }),
    knob: new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.15, clearcoat: 1 }),
    knobR: new THREE.MeshPhysicalMaterial({ color: 0xc3101c, roughness: 0.18, clearcoat: 1, emissive: 0x3a0306 }),
    marquee
  };
  return slotMats;
}
// themed banks: every pod of slots has its own theme (src/slotskins.js): reel art, cabinet finish, trim, light colour and marquee
const SLOT_THEMES = (window.FELT_SLOTSKINS && window.FELT_SLOTSKINS.THEMES) || [{ key: 'vegas', name: 'FELT 777', sub: 'Classic reels', cab: 0x17181c, trim: 0xc9a45a, glow: 0xffc25a, bg: ['#1a1410', '#070605'], ink: '#ffe3a1', art: 'sevens' }];
const SL_STRIP = ['7', 'S', 'B', 'H', 'C', '7', 'D', 'B'];   // the 8 stops around every reel drum (SL_K maps results onto these)
function slotReelMat(th) {
  const S0 = slotMaterials(); if (!window.FELT_SLOTSKINS || !th.sym) return S0.reel; if (S0.reelOf[th.key]) return S0.reelOf[th.key];
  const SK = window.FELT_SLOTSKINS;
  const tex = canvasTex(1536, 256, (g, w, h) => {
    const cw = w / SL_STRIP.length, grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, th.reel[1]); grd.addColorStop(0.5, th.reel[0]); grd.addColorStop(1, th.reel[1]); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    if (th.dark) { let s2 = th.i * 977 + 3; const r = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.25 + r() * 0.6) + ')'; g.beginPath(); g.arc(r() * w, r() * h, r() * 1.8 + 0.3, 0, 7); g.fill(); } }
    SL_STRIP.forEach((s, k) => { g.save(); g.translate(cw * k + cw / 2, h / 2); g.rotate(Math.PI / 2); SK.draw(g, th, s, 0, 0, Math.min(cw, h) * 0.95); g.restore(); g.fillStyle = th.dark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; g.fillRect(cw * (k + 1) - 2, 0, 4, h); });
  });
  tex.anisotropy = 4;
  return (S0.reelOf[th.key] = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, emissive: th.dark ? 0xffffff : 0x000000, emissiveMap: th.dark ? tex : null, emissiveIntensity: th.dark ? 0.55 : 0 }));
}
const slotThemeCache = new Map();
function slotTheme(k) {
  k = ((k % SLOT_THEMES.length) + SLOT_THEMES.length) % SLOT_THEMES.length; if (slotThemeCache.has(k)) return slotThemeCache.get(k);
  const th = SLOT_THEMES[k], gl = '#' + th.glow.toString(16).padStart(6, '0'), tr = '#' + th.trim.toString(16).padStart(6, '0');
  const mq = canvasTex(512, 200, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, th.bg[0]); grd.addColorStop(1, th.bg[1]); g.fillStyle = grd; g.fillRect(0, 0, w, h);
    const r = (() => { let s2 = k * 99 + 7; return () => (s2 = (s2 * 16807) % 2147483647) / 2147483647; })();
    g.save(); g.globalAlpha = 0.35;
    if (th.art === 'neon' || th.art === 'stars') { for (let i = 0; i < 60; i++) { g.fillStyle = i % 3 ? gl : '#ffffff'; g.beginPath(); g.arc(r() * w, r() * h, r() * 2.4 + 0.6, 0, 7); g.fill(); } }
    if (th.art === 'neon') { g.strokeStyle = gl; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, 40 + i * 32); g.lineTo(w, 20 + i * 32); g.stroke(); } }
    if (th.art === 'scales') { g.strokeStyle = gl; g.lineWidth = 2; for (let y = 10; y < h; y += 22) for (let x = (y / 22 % 2) * 14; x < w; x += 28) { g.beginPath(); g.arc(x, y, 14, 0, Math.PI); g.stroke(); } }
    if (th.art === 'waves') { g.strokeStyle = gl; g.lineWidth = 3; for (let y = 20; y < h; y += 26) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 6); g.stroke(); } }
    if (th.art === 'horse') { g.fillStyle = gl; for (let i = 0; i < 6; i++) { const x = 40 + i * 86, y = h - 40; g.beginPath(); g.ellipse(x, y, 26, 10, 0, 0, 7); g.fill(); g.fillRect(x + 16, y - 22, 8, 22); g.beginPath(); g.ellipse(x + 26, y - 24, 12, 6, -0.5, 0, 7); g.fill(); for (const lx of [-18, -8, 10, 20]) g.fillRect(x + lx, y + 4, 3, 16); } }
    if (th.art === 'gems' || th.art === 'nuggets') { for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, s2 = 6 + r() * 10; g.fillStyle = th.art === 'gems' ? (i % 2 ? gl : '#ffffff') : tr; g.beginPath(); g.moveTo(x, y - s2); g.lineTo(x + s2, y); g.lineTo(x, y + s2); g.lineTo(x - s2, y); g.closePath(); g.fill(); } }
    if (th.art === 'sevens') { g.fillStyle = '#ff3a48'; g.font = '900 60px Georgia'; for (let i = 0; i < 8; i++) g.fillText('7', 20 + i * 64, 180); }
    if (th.art === 'galaxy') { g.globalAlpha = 0.8; const neb = g.createRadialGradient(w * 0.7, h * 0.4, 4, w * 0.7, h * 0.4, w * 0.5); neb.addColorStop(0, 'rgba(255,90,220,.55)'); neb.addColorStop(1, 'rgba(60,40,200,0)'); g.fillStyle = neb; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) { g.fillStyle = i % 4 ? '#ffffff' : gl; g.beginPath(); g.arc(r() * w, r() * h, r() * 2 + 0.4, 0, 7); g.fill(); }
      g.fillStyle = '#ffb46b'; g.beginPath(); g.arc(70, 150, 26, 0, 7); g.fill(); g.strokeStyle = '#ffe0b0'; g.lineWidth = 4; g.beginPath(); g.ellipse(70, 150, 44, 10, -0.3, 0, 7); g.stroke(); }
    if (th.art === 'rainbow') { g.globalAlpha = 0.6; ['#ff3b3b', '#ff9f1f', '#ffe14a', '#3ddc84', '#3fa8ff', '#8a5cff'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, h + 70, 250 - i * 10, Math.PI, 0); g.stroke(); });
      g.globalAlpha = 0.9; for (let i = 0; i < 14; i++) { const x = r() * w, y = h - 20 - r() * 40; g.fillStyle = '#ffd040'; g.beginPath(); g.ellipse(x, y, 11, 8, 0, 0, 7); g.fill(); g.strokeStyle = '#a87a10'; g.lineWidth = 2; g.stroke(); } }
    if (th.art === 'bulbs') { g.globalAlpha = 1; for (let i = 0; i < 22; i++) for (const y of [14, h - 14]) { g.fillStyle = (i % 2) ? '#fff2b0' : '#ffb020'; g.beginPath(); g.arc(18 + i * 22.6, y, 5.5, 0, 7); g.fill(); }
      for (let i = 0; i < 7; i++) for (const x of [14, w - 14]) { g.fillStyle = (i % 2) ? '#fff2b0' : '#ffb020'; g.beginPath(); g.arc(x, 34 + i * 22, 5.5, 0, 7); g.fill(); } }
    g.restore();
    g.strokeStyle = tr; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 1.5; g.strokeRect(22, 22, w - 44, h - 44);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = gl; g.shadowBlur = 22; g.fillStyle = th.ink;
    let fz = 58; do { g.font = '700 ' + fz + 'px Cinzel, Georgia, serif'; fz -= 2; } while (fz > 20 && g.measureText(th.name).width > w - 230); g.fillText(th.name, w / 2, h / 2 - 8);
    g.shadowBlur = 0; g.font = '700 22px Inter, Arial'; g.fillStyle = gl; g.fillText(th.sub.toUpperCase(), w / 2, h / 2 + 46, w - 120);
    if (window.FELT_SLOTSKINS && th.sym) { window.FELT_SLOTSKINS.draw(g, th, '7', 58, h / 2 - 4, 74); window.FELT_SLOTSKINS.draw(g, th, 'B', w - 58, h / 2 - 4, 74); }
  });
  const out = {
    cab: new THREE.MeshPhysicalMaterial({ color: th.cab, roughness: 0.3, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 }),
    trim: new THREE.MeshStandardMaterial({ color: th.trim, metalness: 1, roughness: 0.28 }),
    glow: new THREE.MeshBasicMaterial({ color: th.glow, toneMapped: false }),
    mq: new THREE.MeshBasicMaterial({ toneMapped: false, map: mq }), name: th.name, key: th.key, th,
    reel: slotReelMat(th),
    // chasing lights around each cabinet: two sets of bulbs that swap on and off
    bulbA: new THREE.MeshBasicMaterial({ color: th.glow, toneMapped: false }), bulbB: new THREE.MeshBasicMaterial({ color: 0x2a2a2a, toneMapped: false })
  };
  slotThemeCache.set(k, out); return out;
}
function slotBank(x, z, n, info, ry) {
  const g = tableGroup(x, z, info); g.rotation.y = ry || 0; g.updateMatrixWorld(); const P = g.matrixWorld.clone();
  const S0 = slotMaterials(), TH = slotTheme(G5ON ? Math.floor((info.slot || 0) / 2) : (info.slot || 0)), S = Object.assign({}, S0, { cab: TH.cab, trim: TH.trim, btn: TH.glow, reel: TH.reel }), x0 = -(n - 1) * 1.45 / 2, box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r || 0.04);
  const reels = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.27, 40, 1, true), S.reel, n * 3); reels.userData.dyn = true; g.add(reels);
  const levers = [], pt = new Float64Array(n), bulbs = [];
  const ang = new Float32Array(n * 3), from = new Float32Array(n * 3), to = new Float32Array(n * 3), t0 = new Float32Array(n), next = new Float32Array(n);
  const step = Math.PI * 2 / 8, setReel = (k, a) => { const m = Math.floor(k / 3), r = k % 3; reels.setMatrixAt(k, M4(x0 + m * 1.45 + (r - 1) * 0.31, 1.69, 0.13, a, 0, Math.PI / 2)); };
  for (let i = 0; i < n; i++) {
    const m = new THREE.Group(); m.position.x = x0 + i * 1.45; g.add(m);
    const part = (geo, mat, px, py, pz, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); if (rx) o.rotation.x = rx; m.add(o); return o; };
    part(box(1.26, 0.22, 1.0, 0.05), S.well, 0, 0.11, 0);            // plinth
    part(box(1.2, 1.08, 0.9), S.cab, 0, 0.76, 0);                   // lower cabinet
    part(box(1.12, 0.09, 0.36, 0.03), S.cab, 0, 1.33, 0.4, 0.28);     // button deck
    for (let b = 0; b < 4; b++) part(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16), b === 3 ? S.btn2 : S.btn, -0.36 + b * 0.24, 1.385, 0.43, 0.28);
    part(box(1.2, 0.78, 0.6), S.cab, 0, 1.69, -0.15);                // behind the reels
    part(new THREE.BoxGeometry(1.0, 0.72, 0.02), S.well, 0, 1.69, 0.155);  // dark reel well
    for (const sx of [-1, 1]) part(box(0.08, 0.8, 0.9, 0.02), S.cab, sx * 0.56, 1.69, 0);  // cheeks
    part(new THREE.BoxGeometry(1.0, 0.05, 0.05), S.trim, 0, 2.06, 0.44); part(new THREE.BoxGeometry(1.0, 0.05, 0.05), S.trim, 0, 1.32, 0.44);
    for (const sx of [-1, 1]) part(new THREE.BoxGeometry(0.05, 0.79, 0.05), S.trim, sx * 0.495, 1.69, 0.44);
    for (const sx of [-1, 1]) part(new THREE.BoxGeometry(0.025, 2.1, 0.025), S.trim, sx * 0.61, 1.17, 0.45); // brass edge lines
    part(box(1.2, 0.26, 0.9), S.cab, 0, 2.21, 0);                   // header
    part(box(1.16, 0.52, 0.4, 0.05), S.cab, 0, 2.62, -0.12);          // topper
    const mq = part(new THREE.PlaneGeometry(1.06, 0.42), TH.mq, 0, 2.62, 0.085); mq.renderOrder = 0;
    part(new THREE.CircleGeometry(0.3, 24, 0, Math.PI), TH.glow, 0, 2.86, -0.1);   // lit crown on top, in the theme's colour
    part(new THREE.BoxGeometry(1.1, 0.03, 0.03), S.btn, 0, 2.355, 0.08);  // warm light line under the marquee
    for (let b = 0; b < 14; b++) { const u = b / 14, bx = u < 0.5 ? -0.55 + u * 2 * 1.1 : 0.55 - (u - 0.5) * 2 * 1.1, by = u < 0.5 ? 2.87 : 2.37; bulbs.push([i, bx, by, b % 2]); }
    // the lever pivots at its brass boss, so a pull swings the knob down toward you
    const lv = new THREE.Group(); lv.userData.dyn = true; lv.position.set(0.68, 1.55, 0.05); m.add(lv); levers.push(lv);
    { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.62, 10), S.trim); a.position.y = 0.3; lv.add(a); const k = new THREE.Mesh(new THREE.SphereGeometry(0.08, 18, 12), S.knobR); k.position.y = 0.63; lv.add(k); }
    part(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 14), S.trim, 0.66, 1.55, 0.05);
    for (let r = 0; r < 3; r++) { const k = i * 3 + r; ang[k] = to[k] = Math.floor(Math.random() * 8) * step; setReel(k, ang[k]); }
    t0[i] = -1; next[i] = 2000 + Math.random() * 9000;
    chair(P, x0 + i * 1.45, 1.25, Math.PI);
  }
  reels.instanceMatrix.needsUpdate = true;
  { const bg = new THREE.SphereGeometry(0.028, 8, 6), A = bulbs.filter(b => !b[3]), B = bulbs.filter(b => b[3]);
    [[A, TH.bulbA], [B, TH.bulbB]].forEach(([L, mt]) => { const im = new THREE.InstancedMesh(bg, mt, L.length); L.forEach((b, k) => im.setMatrixAt(k, M4(x0 + b[0] * 1.45 + b[1], b[2], 0.1))); g.add(im); }); }
  if (!TH.chase) { TH.chase = true; const on = new THREE.Color(TH.th.glow), off = new THREE.Color(0x3a3530); let ph = -1;
    anim.push(t => { const fast = TH.hot && t < TH.hot, p = Math.floor(t / (fast ? 120 : 520)) % 2; if (p === ph) return; ph = p; TH.bulbA.color.copy(p ? on : off); TH.bulbB.color.copy(p ? off : on); needs = true; }); }
  // the player's own spin: land each reel on a given strip symbol (k centred at (k + .5) * step), then call back
  const held = new Uint8Array(n), cbs = [];
  g.userData.slotTH = TH;
  g.userData.slot3d = { n, x0, step,
    hold(i, on) { held[i] = on ? 1 : 0; if (!on) next[i] = performance.now() + 6000; },
    lever(i) { return levers[i]; },
    pull(i) { if (levers[i]) { pt[i] = performance.now(); needs = true; } },
    spin(i, ks, cb, ms) { const t = performance.now(); t0[i] = t; cbs[i] = cb; for (let r = 0; r < 3; r++) { const k = i * 3 + r; from[k] = ang[k]; to[k] = Math.floor(ang[k] / (Math.PI * 2)) * Math.PI * 2 + Math.PI * 2 * (4 + r * 2) + (ks[r] + 0.5) * step; } } };
  // attract mode: now and then a machine spins its reels and they stop one after another
  anim.push(t => {
    let dirty = false;
    for (let i = 0; i < n; i++) {
      if (pt[i]) { const u = Math.min(1, (t - pt[i]) / 650); levers[i].rotation.x = Math.sin(Math.min(1, u * 2.2) * Math.PI / 2) * 1.05 * (u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55); if (u >= 1) { pt[i] = 0; levers[i].rotation.x = 0; } needs = true; }
      if (t0[i] < 0 && t > next[i] && !held[i]) { t0[i] = t; for (let r = 0; r < 3; r++) { const k = i * 3 + r; from[k] = ang[k]; to[k] = ang[k] + Math.PI * 2 * (3 + r) + Math.floor(Math.random() * 8) * step; } }
      if (t0[i] < 0) continue;
      let done = true;
      for (let r = 0; r < 3; r++) { const k = i * 3 + r, d = 900 + r * 380, u = Math.min(1, (t - t0[i]) / d), e = 1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * 0.015; ang[k] = from[k] + (to[k] - from[k]) * Math.min(1.004, e); setReel(k, ang[k]); if (u < 1) done = false; }
      if (done) { for (let r = 0; r < 3; r++) { const k = i * 3 + r; ang[k] = to[k] % (Math.PI * 2); setReel(k, ang[k]); } t0[i] = -1; next[i] = t + 7000 + Math.random() * 14000; if (cbs[i]) { const f = cbs[i]; cbs[i] = null; f(); } }
      dirty = true;
    }
    if (dirty) { reels.instanceMatrix.needsUpdate = true; needs = true; }
  });
  hoverRing(g, n * 0.85 + 0.4, 2.4); g.userData.ring.position.z = 0.6;
  const c = decal(M.contact, x, z, n * 1.45 + 1, 3.5); c.rotation.z = ry || 0;
  shadowy(g); return g;
}

/* ---------------- the grand wheel (daily bonus) ---------------- */
const WHEEL_VALS = [100, 150, 200, 250, 300, 400, 500, 750, 1000, 2500];
const WHEEL_COL = ['#c0392b', '#1d4f9c', '#11663f', '#b8892f', '#5b2a9a', '#c0392b', '#1d4f9c', '#11663f', '#e67e22', '#e9bd55'];
let wheelDisc = null, wheelSpin = null, bulbsA = null, bulbsB = null;
function grandWheel(x, z, ry) {
  const g = tableGroup(x, z, { kind: 'wheel' }), R0 = 3.4, cy = 5.6;
  if (ry) { g.rotation.y = ry; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone(); const s = STAND.wheel, c = Math.cos(ry), n = Math.sin(ry); g.userData.stand = [s[0] * c + s[1] * n, -s[0] * n + s[1] * c]; }
  // round stage with two steps and a glowing edge
  const st1 = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.7, 0.3, 72), M.wood); st1.position.y = 0.15;
  const st2 = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.8, 0.3, 72), new THREE.MeshPhysicalMaterial({ color: T.dark ? 0x2b2f36 : 0x1a1208, roughness: 0.2, clearcoat: 1 })); st2.position.y = 0.45;
  const edge = new THREE.Mesh(new THREE.TorusGeometry(4.62, 0.04, 6, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.sign[0]), toneMapped: false })); edge.rotation.x = Math.PI / 2; edge.position.y = 0.31;
  const edge2 = new THREE.Mesh(new THREE.TorusGeometry(3.72, 0.035, 6, 96), M.gold); edge2.rotation.x = Math.PI / 2; edge2.position.y = 0.61;
  g.add(st1, st2, edge, edge2);
  // frame: two gold legs and a base
  for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, cy + 0.1, 20), M.gold); leg.position.set(sx * 1.35, 0.6 + cy / 2 - 0.4, -0.55); leg.rotation.z = sx * 0.2; g.add(leg); }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.3, 20), M.gold); axle.rotation.x = Math.PI / 2; axle.position.set(0, cy, -0.3); g.add(axle);
  // the wheel itself
  const disc = new THREE.Group(); disc.position.set(0, cy, 0); g.add(disc); wheelDisc = disc;
  const face = new THREE.Mesh(new THREE.CircleGeometry(R0, 96), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.05, map: canvasTex(1024, 1024, (c, w, h) => {
    const n = WHEEL_VALS.length, cx = w / 2, r = w / 2;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2 - Math.PI / 2, a1 = (i + 1) / n * Math.PI * 2 - Math.PI / 2;
      const gr = c.createRadialGradient(cx, cx, r * 0.2, cx, cx, r); gr.addColorStop(0, WHEEL_COL[i]); gr.addColorStop(1, '#' + new THREE.Color(WHEEL_COL[i]).offsetHSL(0, 0, -0.12).getHexString());
      c.beginPath(); c.moveTo(cx, cx); c.arc(cx, cx, r, a0, a1); c.closePath(); c.fillStyle = gr; c.fill(); c.strokeStyle = '#f6d77e'; c.lineWidth = 8; c.stroke();
      c.save(); c.translate(cx, cx); c.rotate((i + 0.5) / n * Math.PI * 2); c.fillStyle = '#fff'; c.font = '900 84px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 8; const v = WHEEL_VALS[i]; c.fillText(v >= 1000 ? (v / 1000) + 'K' : v, 0, -r * 0.68); c.restore();
    }
    c.beginPath(); c.arc(cx, cx, r * 0.2, 0, 7); c.fillStyle = '#1a1205'; c.fill(); c.lineWidth = 10; c.strokeStyle = '#e9bd55'; c.stroke();
    c.fillStyle = '#e9bd55'; c.font = '900 64px Cinzel, Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FELT', cx, cx + 4);
  }) }));
  face.position.z = 0.13; disc.add(face);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 0.24, 96), M.wood); back.rotation.x = Math.PI / 2; disc.add(back);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.1, 0.16, 16, 120), M.gold); disc.add(rim);
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16), M.gold); hub.position.z = 0.2; hub.scale.z = 0.5; disc.add(hub);
  const pegs = WHEEL_VALS.length; for (let i = 0; i < pegs; i++) { const a = i / pegs * Math.PI * 2 + Math.PI / 2; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), M.gold); p.rotation.x = Math.PI / 2; p.position.set(Math.cos(a) * (R0 - 0.06), Math.sin(a) * (R0 - 0.06), 0.22); disc.add(p); }
  // chasing bulbs around the rim (two alternating sets)
  const nb = lite ? 24 : 40, gA = new THREE.SphereGeometry(0.09, 10, 8);
  bulbsA = new THREE.InstancedMesh(gA, M.bulb.clone(), nb / 2); bulbsB = new THREE.InstancedMesh(gA, M.bulb.clone(), nb / 2);
  for (let i = 0; i < nb; i++) { const a = i / nb * Math.PI * 2; (i % 2 ? bulbsB : bulbsA).setMatrixAt(i >> 1, M4(Math.cos(a) * (R0 + 0.32), Math.sin(a) * (R0 + 0.32), 0.12)); }
  disc.add(bulbsA, bulbsB);
  // pointer at the top
  const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 4), new THREE.MeshStandardMaterial({ color: 0xff3b4f, roughness: 0.3, metalness: 0.3 })); ptr.rotation.z = Math.PI; ptr.position.set(0, cy + R0 + 0.35, 0.35); ptr.scale.z = 0.4; g.add(ptr);
  const ptrCap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), M.gold); ptrCap.position.set(0, cy + R0 + 0.72, 0.35); g.add(ptrCap); g.userData.ptr = ptr;
  // marquee sign above
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshBasicMaterial({ map: signTex('GRAND WHEEL', T.neon ? '#ffd75e' : '#ffd75e', 'Free spin every 4 hours'), transparent: true, toneMapped: false, depthWrite: false }));
  sg.position.set(0, cy + R0 + 1.7, 0.2); g.add(sg);
  hoverRing(g, 5.1, 5.1);
  decal(M.pool, x, z, 13, 13, 0.004); decal(M.contact, x, z, 11, 11);
  anim.push(t => {
    const on = Math.floor(t / (wheelSpin ? 90 : 420)) % 2 === 0;
    bulbsA.material.color.set(on ? 0xfff1c4 : 0x8a6a30); bulbsB.material.color.set(on ? 0x8a6a30 : 0xfff1c4);
    if (wheelSpin) {
      const k = Math.min(1, (t - wheelSpin.t0) / wheelSpin.dur), e = 1 - Math.pow(1 - k, 4);
      const prev = disc.rotation.z; disc.rotation.z = wheelSpin.from + (wheelSpin.to - wheelSpin.from) * e;
      // the pointer flicks when a peg passes it
      const step = Math.PI * 2 / WHEEL_VALS.length; if (Math.floor(prev / step) !== Math.floor(disc.rotation.z / step)) { ptr.rotation.x = 0.5; if (opts.onTick) opts.onTick(); }
      if (k >= 1) { const d = wheelSpin.done; wheelSpin = null; d && d(); }
    } else if (!lite) disc.rotation.z += 0.0008;
    ptr.rotation.x *= 0.82;
  });
  shadowy(g); return g;
}
function spinWheel(wedge, done) {
  if (!wheelDisc) { done && done(); return; }
  const n = WHEEL_VALS.length, cur = wheelDisc.rotation.z, base = Math.ceil(cur / (Math.PI * 2)) * Math.PI * 2;
  const target = base + Math.PI * 2 * 6 + (wedge + 0.5) / n * Math.PI * 2 + (Math.random() - 0.5) * (Math.PI * 2 / n) * 0.5;
  wheelSpin = { t0: performance.now(), dur: 5200, from: cur, to: target, done };
}

/* ---------------- shop boutique, doors ---------------- */
function boutique(x, z) {
  const g = tableGroup(x, z, { kind: 'shop' });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(4.3, 64), new THREE.MeshPhysicalMaterial({ color: T.dark ? 0xe7d9c6 : 0x2a1e12, roughness: 0.25, clearcoat: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.012; g.add(floor);
  const counter = new THREE.Mesh(new RoundedBoxGeometry(5.2, 1.05, 0.9, 4, 0.12), M.wood); counter.position.set(0, 0.53, 1.0); g.add(counter);
  const glass = new THREE.Mesh(new RoundedBoxGeometry(5.0, 0.05, 0.8, 2, 0.02), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.35 })); glass.position.set(0, 1.08, 1.0); g.add(glass);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.sign[1]), toneMapped: false })); strip.position.set(0, 0.1, 1.47); g.add(strip);
  // a little display on the counter: hats on stands
  const looks = [{ body: 'b_gold', hat: 'h_crown', face: 'f_shades' }, { body: 'b_coral', hat: 'h_top', face: 'f_monocle', extra: 'x_bow' }, { body: 'b_neon', hat: 'h_party', ears: 'e_bunny', extra: 'x_chain' }];
  looks.forEach((lk, k) => { const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.4, 32), M.gold); ped.position.set(-1.9 + k * 1.9, 0.2, -0.6); g.add(ped);
    const a = avatar(lk, {}); a.userData.dyn = true; a.position.set(-1.9 + k * 1.9, 0.4, -0.6); a.scale.setScalar(1.1); g.add(a); const sp = k; anim.push(t => { a.rotation.y = Math.sin(t * 0.0006 + sp * 2) * 0.6; }); });
  const backW = new THREE.Mesh(new RoundedBoxGeometry(6.4, 3.6, 0.3, 3, 0.1), new THREE.MeshPhysicalMaterial({ color: T.dark ? 0xf7f1e8 : 0x3a1a10, roughness: 0.4, clearcoat: 0.6 })); backW.position.set(0, 1.8, -1.9); g.add(backW);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.09, 10, 64, Math.PI), M.gold); arch.position.set(0, 3.4, -1.7); g.add(arch);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshBasicMaterial({ map: signTex("SHOP", T.sign[1], "Props · outfits · hats"), transparent: true, toneMapped: false, depthWrite: false })); sg.position.set(0, 4.3, -1.6); g.add(sg);
  hoverRing(g, 4.4, 3.4); g.userData.ring.position.z = 0.4; decal(M.pool, x, z + 0.5, 9, 7, 0.005);
  shadowy(g); return g;
}
function doorway(parent, x, z, info, title, sub, col, style) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = info; parent.add(g); picks.push(g);
  const frameM = style === 'classic' ? M.gold : M.metal;
  const frame = new THREE.Mesh(new RoundedBoxGeometry(2.9, 4.4, 0.4, 3, 0.1), frameM); frame.position.y = 2.2; g.add(frame);
  const leafM = style === 'portal' ? new THREE.MeshPhysicalMaterial({ color: 0x241046, roughness: 0.3, clearcoat: 0.9, emissive: 0x2a0f5c, emissiveIntensity: 0.6 }) : style === 'classic' ? new THREE.MeshPhysicalMaterial({ color: 0x0f6b3a, roughness: 0.4, clearcoat: 0.8 }) : new THREE.MeshPhysicalMaterial({ color: T.dark ? 0x2b2f36 : 0x3a1a0c, roughness: 0.35, clearcoat: 0.8 });
  for (const sx of [-1, 1]) { const leaf = new THREE.Mesh(new RoundedBoxGeometry(1.15, 3.9, 0.22, 3, 0.04), leafM); leaf.position.set(sx * 0.6, 2.0, 0.14); g.add(leaf);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), M.gold); knob.position.set(sx * 0.16, 2.0, 0.3); g.add(knob);
    const panel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 6, 4), M.gold); panel.rotation.z = Math.PI / 4; panel.scale.set(1, 2.6, 1); panel.position.set(sx * 0.6, 2.2, 0.26); g.add(panel); }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.06), new THREE.MeshBasicMaterial({ color: new THREE.Color(col), toneMapped: false })); glow.position.set(0, 0.06, 0.32); g.add(glow);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), new THREE.MeshBasicMaterial({ map: signTex(title, col, sub), transparent: true, toneMapped: false, depthWrite: false })); sg.position.set(0, 5.0, 0.3); g.add(sg);
  hoverRing(g, 2.0, 1.5); g.userData.ring.position.z = 1.3;
  shadowy(g); return g;
}

/* ---------------- room ---------------- */

/* ---------------- modern luxury details ---------------- */
function nightWindows() {
  // one wide night panorama (sky glow, moon, far towers, near towers with lit windows); each window shows its own slice
  const city = canvasTex(2048, 900, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#03060f'); gr.addColorStop(0.45, '#0b1630'); gr.addColorStop(0.78, '#24345a'); gr.addColorStop(1, '#4a3a52'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.7})`; const r = Math.random() < 0.08 ? 2 : 1.2; g.fillRect(Math.random() * w, Math.random() * h * 0.5, r, r); }
    // moon with a soft halo
    const mx = w * 0.62, my = h * 0.16, halo = g.createRadialGradient(mx, my, 10, mx, my, 120); halo.addColorStop(0, 'rgba(255,248,225,.45)'); halo.addColorStop(1, 'rgba(255,248,225,0)'); g.fillStyle = halo; g.fillRect(mx - 130, my - 130, 260, 260);
    g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(mx, my, 26, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(200,190,170,.35)'; g.beginPath(); g.arc(mx - 7, my - 4, 6, 0, Math.PI * 2); g.arc(mx + 8, my + 7, 4, 0, Math.PI * 2); g.fill();
    // city glow on the horizon
    const hg = g.createLinearGradient(0, h * 0.55, 0, h); hg.addColorStop(0, 'rgba(255,170,90,0)'); hg.addColorStop(1, 'rgba(255,170,90,.28)'); g.fillStyle = hg; g.fillRect(0, h * 0.55, w, h * 0.45);
    // far towers (hazy blue)
    let x = 0; while (x < w) { const bw = 30 + Math.random() * 60, bh = 160 + Math.random() * 300; g.fillStyle = '#16223e'; g.fillRect(x, h - bh, bw, bh);
      for (let yy = h - bh + 8; yy < h; yy += 11) for (let xx = x + 4; xx < x + bw - 4; xx += 8) if (Math.random() < 0.18) { g.fillStyle = 'rgba(255,214,150,.35)'; g.fillRect(xx, yy, 3, 4); } x += bw + 2; }
    // near towers with lit windows, a few spires and red beacons
    x = 0; while (x < w) { const bw = 50 + Math.random() * 90, bh = 260 + Math.random() * 460; g.fillStyle = '#060a13'; g.fillRect(x, h - bh, bw, bh);
      if (Math.random() < 0.3) { g.fillRect(x + bw / 2 - 3, h - bh - 60, 6, 60); g.fillStyle = '#ff3b3b'; g.beginPath(); g.arc(x + bw / 2, h - bh - 62, 3, 0, Math.PI * 2); g.fill(); }
      const warm = Math.random() < 0.7;
      for (let yy = h - bh + 12; yy < h - 8; yy += 15) for (let xx = x + 6; xx < x + bw - 8; xx += 11) if (Math.random() < 0.36) { g.fillStyle = warm ? `rgba(255,${190 + Math.random() * 40},${120 + Math.random() * 50},.9)` : 'rgba(170,210,255,.75)'; g.fillRect(xx, yy, 5, 7); }
      x += bw + 3; }
    g.fillStyle = 'rgba(235,242,255,.9)'; g.fillRect(0, h - 22, w, 22);   // snow on the ledge
  });
  const glassM = new THREE.MeshBasicMaterial({ map: canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(255,255,255,.07)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.04)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, toneMapped: false });
  let slice = 0;
  const frameM = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.4, metalness: 0.5 });
  const flakes = [];
  for (const z of [-11, -1.5, 8, 17.5]) for (const sx of [-1, 1]) {
    const x = sx * (WALL_X - 0.08);
    const view = city.clone(); view.repeat.set(0.25, 1); view.offset.x = (slice++ * 0.37) % 0.75; view.needsUpdate = true;
    const WH = T.grand ? 6.8 : 9, WY = T.grand ? 5.4 : 7.2;
    const wdw = new THREE.Mesh(new THREE.PlaneGeometry(4.6, WH), new THREE.MeshBasicMaterial({ map: view, toneMapped: false, fog: false })); wdw.position.set(x, WY, z); wdw.rotation.y = -sx * Math.PI / 2; add(wdw);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, WH), glassM); gl.position.set(x - sx * 0.02, WY, z); gl.rotation.y = -sx * Math.PI / 2; gl.renderOrder = 2; add(gl);
    for (const [w2, h2, dy, dz] of [[0.25, WH + 0.4, 0, -2.4], [0.25, WH + 0.4, 0, 2.4], [5.05, 0.25, WH / 2 + 0.1, 0], [5.05, 0.25, -WH / 2 - 0.1, 0], [0.12, WH, 0, 0]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.2, h2, w2), frameM); f.position.set(x - sx * 0.05, WY + dy, z + dz); add(f); }
    flakes.push({ x: x - sx * 0.12, z });
  }
  // falling snow seen through the windows
  const N = lite ? 60 : 140, pos = new Float32Array(flakes.length * N * 3), speed = new Float32Array(flakes.length * N);
  flakes.forEach((f, k) => { for (let i = 0; i < N; i++) { const j = (k * N + i); pos[j * 3] = f.x; pos[j * 3 + 1] = 2.2 + Math.random() * 6.4; pos[j * 3 + 2] = f.z + (Math.random() - 0.5) * 4.4; speed[j] = 0.4 + Math.random() * 0.7; } });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0.9, depthWrite: false })); add(snow);
  let last = 0;
  anim.push(t => { const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; const a = geo.attributes.position.array;
    for (let j = 0; j < speed.length; j++) { a[j * 3 + 1] -= speed[j] * dt; a[j * 3 + 2] += Math.sin(t * 0.001 + j) * 0.002; if (a[j * 3 + 1] < 2.2) a[j * 3 + 1] = T.grand ? 8.6 : 11.6; }
    geo.attributes.position.needsUpdate = true; });
}
function ceilingCove() {
  // warm light lines around the ceiling and brass ring pendants over the main tables
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false });
  for (const [x, z, w, d] of [[0, WALL_Z + 0.6, WALL_X * 2 - 2, 0.12], [-WALL_X + 0.6, 3.5, 0.12, 41], [WALL_X - 0.6, 3.5, 0.12, 41]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), glow); b.position.set(x, ceilH() - 0.6, z); add(b); }
  const ringM = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.25 }), lightM = new THREE.MeshBasicMaterial({ color: 0xffe3b8, toneMapped: false });
  for (const [x, z, r] of [[0, -6, 3.2]].concat(LAYOUT.filter(L => L.game !== 'slots').map(L => [L.x, L.z, L.game === 'poker' ? 2.2 : 1.7]))) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 10, 72), ringM); ring.rotation.x = Math.PI / 2; ring.position.set(x, z === -6 ? 10.5 : 7.4, z); add(ring);
    const lit = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 6, 72), lightM); lit.rotation.x = Math.PI / 2; lit.position.set(x, (z === -6 ? 10.5 : 7.4) - 0.07, z); add(lit);
    const top = ceilH(); for (const a of [0, 2.1, 4.2]) { const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, Math.max(0.1, top - (z === -6 ? 10.5 : 7.4)), 4), ringM); wire.position.set(x + Math.cos(a) * r, (top + (z === -6 ? 10.5 : 7.4)) / 2, z + Math.sin(a) * r); add(wire); }
  }
}
/* ---------------- Christmas ---------------- */
const TREE = { x: 7.4, z: -9.8 };
let xtags = [], giftObjs = [], giftState = { opened: [], today: false, live: false };
function xmas() {
  const g = new THREE.Group(); g.position.set(TREE.x, 0, TREE.z); add(g);
  const fir = firTree(); fir.scale.setScalar(1.3); g.add(fir);
  // nine presents in front of the tree, every one a different design
  giftObjs = [];
  const spots = [[-2.2, 1.3], [-1.1, 2.1], [0.2, 2.5], [1.4, 2.1], [2.4, 1.2], [-1.7, 3.1], [-0.4, 3.5], [0.9, 3.4], [2.1, 2.9]];
  for (let i = 0; i < 9; i++) {
    const box = giftModel(i, 0.78); box.position.set(spots[i][0] * 1.25, 0, spots[i][1] * 1.25); box.rotation.y = ((i * 53) % 7 - 3) * 0.12;
    box.userData.i = i; g.add(shadowy(box)); giftObjs.push(box);
  }
  g.userData = { kind: 'gifts', label: 'HOLIDAY GIFTS' }; picks.push(g);
  xtags.push(nameTag(scene, 'HOLIDAY GIFTS', TREE.x, T.grand ? 9.6 : 11, TREE.z, '#e9c98a', 'Open one a day'));
  // string lights along the back wall and the side walls
  const sm = new THREE.MeshBasicMaterial({ color: 0xffe6b0, toneMapped: false });
  for (let k = 0; k < 66; k++) { const x = -32.5 + k; const y = ceilH() - 2.8 - Math.abs(Math.sin(k / 66 * Math.PI * 11)) * 0.8; inst('xl', () => new THREE.SphereGeometry(0.07, 6, 5), sm, M4(x, y, WALL_Z + 0.3), { noShadow: true }); }
  for (const sx of [-1, 1]) for (let k = 0; k < 40; k++) { const z = -15 + k; const y = ceilH() - 2.8 - Math.abs(Math.sin(k / 40 * Math.PI * 7)) * 0.8; inst('xl', () => new THREE.SphereGeometry(0.07, 6, 5), sm, M4(sx * (WALL_X - 0.3), y, z), { noShadow: true }); }
  // wreaths on the columns
  const wreathM = new THREE.MeshStandardMaterial({ color: 0x1d5a3a, roughness: 0.8 }), bowM = new THREE.MeshStandardMaterial({ color: 0xb3243a, roughness: 0.5 });
  for (const sx of [-1, 1]) for (const z of [-15.5, -6.2, 3.2, 12.7, 22]) { const x = sx * (WALL_X - 1.9); const wr = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.16, 10, 28), wreathM); wr.position.set(x, 5.2, z); wr.rotation.y = Math.PI / 2; add(wr); const bw = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), bowM); bw.position.set(x - sx * 0.1, 4.75, z); add(bw); }
  setGifts(giftState);
  anim.push(t => { if (!giftState.live || giftState.today) return; giftObjs.forEach((b, i) => { if (!b.userData.open) b.userData.lid.position.y = b.userData.h + Math.max(0, Math.sin(t * 0.004 + i)) * 0.04; }); });
}
// A full fir: layered branches with ragged drooping tips, needle tufts, a gold garland, glass baubles, warm lights and a star.
function firTree() {
  const g = new THREE.Group(), rnd = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(42);
  const dark = new THREE.Color('#0b2a1c'), mid = new THREE.Color('#1c5236'), tip = new THREE.Color('#3f7d52'), frost = new THREE.Color('#dfe9e2');
  const tiers = 10, base = 1.05, top = 7.6, step = (top - base) / tiers;
  const needles = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 }), innerM = new THREE.MeshStandardMaterial({ color: dark, roughness: 1 });
  const surf = [];   // [y, radius] samples on the outside of the tree, for decorations
  for (let k = 0; k < tiers; k++) {
    const f = k / (tiers - 1), r = 2.55 * (1 - f * 0.86) + 0.12, h = 1.55 - f * 0.55, y = base + k * step + h * 0.5;
    const geo = new THREE.ConeGeometry(r, h, 56, 5, true), pos = geo.attributes.position, col = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), yy = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x), down = (h / 2 - yy) / h;   // 0 at tip, 1 at rim
      const jag = 1 + (0.13 * Math.sin(a * 14 + k * 1.7) + 0.07 * Math.sin(a * 31 + k)) * down * down;
      pos.setXYZ(i, x * jag, yy - 0.22 * down * down * jag, z * jag);
      const c = dark.clone().lerp(mid, Math.min(1, down * 1.3)).lerp(tip, Math.max(0, down - 0.6) * 1.6);
      if (down > 0.8 && Math.sin(a * 9 + k * 3) > 0.8) c.lerp(frost, 0.16);
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, needles); m.position.y = y; m.rotation.y = k * 0.7; g.add(shadowy(m));
    const inner = new THREE.Mesh(new THREE.ConeGeometry(r * 0.8, h * 0.9, 24, 1), innerM); inner.position.y = y - 0.05; g.add(inner);
    surf.push([y - h * 0.5, r, y + h * 0.5]);
  }
  // needle tufts poking out of every tier edge
  const tuftN = surf.reduce((n, [, r]) => n + Math.round(14 + r * 14), 0);
  const tufts = new THREE.InstancedMesh(new THREE.ConeGeometry(0.11, 0.55, 6, 1), new THREE.MeshStandardMaterial({ roughness: 0.85 }), tuftN); let ti = 0;
  surf.forEach(([y0, r], k) => { const n = Math.round(14 + r * 14); for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2 + rnd() * 0.3, rr = r * (0.92 + rnd() * 0.12);
    // point the tuft outward and a little down
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a), -0.35, Math.sin(a)).normalize());
    tufts.setMatrixAt(ti, new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * rr, y0 + 0.02 + rnd() * 0.1, Math.sin(a) * rr), q, new THREE.Vector3(1, 1 + rnd() * 0.4, 1)));
    tufts.setColorAt(ti, tip.clone().lerp(mid, rnd() * 0.7)); ti++; } });
  g.add(tufts);
  const onTree = (f, a, out) => { const y = base + f * (top - base); const k = Math.min(tiers - 1, Math.max(0, Math.floor((y - base) / step))); const [y0, r, y1] = surf[k]; const rr = r * (0.35 + 0.65 * (y1 - y) / (y1 - y0)) + (out || 0); return new THREE.Vector3(Math.cos(a) * rr, y - 0.05, Math.sin(a) * rr); };
  // gold garland spiralling up
  const pts = []; for (let i = 0; i <= 160; i++) { const f = 0.04 + i / 160 * 0.86; pts.push(onTree(f, f * Math.PI * 9, 0.08)); }
  const garland = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.035, 6), new THREE.MeshStandardMaterial({ color: 0xd9b35a, metalness: 1, roughness: 0.25 })); g.add(garland);
  // glass and metal baubles
  const pal = ['#c9a24a', '#a51f33', '#e9e1d2', '#1f8a80', '#c9a24a', '#7a1426', '#d8c7a0'];
  const bn = 70, baubles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshPhysicalMaterial({ metalness: 0.85, roughness: 0.12, clearcoat: 1 }), bn);
  for (let i = 0; i < bn; i++) { const f = 0.03 + rnd() * 0.85, a = rnd() * Math.PI * 2, p = onTree(f, a, 0.02), sc = 0.1 + rnd() * 0.08 * (1 - f * 0.5);
    baubles.setMatrixAt(i, new THREE.Matrix4().compose(p.setY(p.y - 0.08), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc))); baubles.setColorAt(i, new THREE.Color(pal[i % pal.length])); }
  g.add(baubles);
  // warm fairy lights, two sets twinkling against each other
  const ga = new THREE.SphereGeometry(0.045, 8, 6), bulbA = new THREE.MeshBasicMaterial({ color: 0xffe2a8, toneMapped: false }), bulbB = bulbA.clone(), nb = 220, la = new THREE.InstancedMesh(ga, bulbA, nb / 2), lb = new THREE.InstancedMesh(ga, bulbB, nb / 2);
  for (let i = 0; i < nb; i++) { const f = 0.02 + (i / nb) * 0.9, p = onTree(f, f * Math.PI * 23 + rnd(), 0.06); (i % 2 ? lb : la).setMatrixAt(i >> 1, M4(p.x, p.y, p.z)); }
  g.add(la, lb);
  anim.push(t => { const k = 0.6 + 0.4 * Math.sin(t * 0.0025); bulbA.color.setRGB(1, 0.88 * k + 0.1, 0.62 * k); bulbB.color.setRGB(1, 0.88 * (1.1 - k * 0.5), 0.62 * (1.1 - k * 0.5)); });
  // star with a soft glow
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? 0.17 : 0.42; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 3 }); sg.center();
  const star = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ color: 0xf3cf72, metalness: 1, roughness: 0.2, emissive: 0xffc560, emissiveIntensity: 0.9 })); star.position.y = top + 0.45; g.add(star);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,214,140,.9)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, w); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  glow.scale.set(2.2, 2.2, 1); glow.position.y = top + 0.45; g.add(glow);
  anim.push(t => { star.rotation.y = Math.sin(t * 0.0006) * 0.5; glow.material.opacity = 0.75 + 0.25 * Math.sin(t * 0.002); });
  // brass planter and trunk
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.28 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, 0.95, 40), brass); pot.position.y = 0.48; g.add(shadowy(pot));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.05, 10, 40), brass); rim.rotation.x = Math.PI / 2; rim.position.y = 0.95; g.add(rim);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.6, 12), new THREE.MeshStandardMaterial({ color: 0x3b2414, roughness: 0.9 })); trunk.position.y = 1.15; g.add(trunk);
  return mergeStatic(g, [star]);
}
// Fewer draw calls: fold the still parts of a group into one mesh per material (phones and laptops thank us).
function mergeStatic(root, keep) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), byMat = new Map(), m = new THREE.Matrix4(), nm = new THREE.Matrix3();
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material)) return;
    for (let p = o; p && p !== root; p = p.parent) if ((keep && keep.includes(p)) || p.userData.dyn) return;
    // meshes whose materials look the same merge together even if each was given its own material object (far fewer draw calls)
    const m0 = o.material, h = c => c ? c.getHexString() : '', k = m0.transparent || m0.userData.live ? m0.uuid : [m0.type, h(m0.color), m0.roughness, m0.metalness, h(m0.emissive), m0.emissiveIntensity, m0.side, m0.map && m0.map.uuid, m0.normalMap && m0.normalMap.uuid, m0.roughnessMap && m0.roughnessMap.uuid, m0.toneMapped, m0.depthWrite, m0.depthTest, m0.clearcoat, m0.transmission, m0.vertexColors, m0.flatShading, m0.alphaTest].join('|');
    let e = byMat.get(k); if (!e) byMat.set(k, e = { mat: m0, list: [] }); e.list.push(o);
  });
  for (const { mat, list } of byMat.values()) {
    if (list.length < 2) continue;
    const pos = [], nor = [], uv = [], col = [], hasCol = list.some(o => o.geometry.attributes.color); let cast = false;
    for (const o of list) {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, a = g.attributes;
      m.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m);
      const v = new THREE.Vector3(), n = new THREE.Vector3();
      for (let i = 0; i < a.position.count; i++) {
        v.fromBufferAttribute(a.position, i).applyMatrix4(m); pos.push(v.x, v.y, v.z);
        if (a.normal) { n.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); nor.push(n.x, n.y, n.z); } else nor.push(0, 1, 0);
        if (a.uv) uv.push(a.uv.getX(i), a.uv.getY(i)); else uv.push(0, 0);
        if (hasCol) { if (a.color) col.push(a.color.getX(i), a.color.getY(i), a.color.getZ(i)); else col.push(1, 1, 1); }
      }
      if (g !== o.geometry) g.dispose();
      cast = cast || o.castShadow; o.parent.remove(o);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    if (hasCol) geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = cast && !lite; mesh.receiveShadow = !lite; root.add(mesh);
  }
  return root;
}
// The nine presents: different shapes, papers, ribbons and bows. Lid (with the bow) is its own group so it can fly off.
const GIFT_DESIGNS = [
  { shape: 'cube', paper: 'snow', a: '#0d5f5b', b: '#e9cf8f', ribbon: '#d9b35a', bow: 'big' },
  { shape: 'tall', paper: 'cane', a: '#b3243a', b: '#f6f1e7', ribbon: '#1d6b45', bow: 'big' },
  { shape: 'tin', paper: 'dots', a: '#f3eee4', b: '#c0283c', ribbon: '#c0283c', bow: 'rosette' },
  { shape: 'wide', paper: 'stars', a: '#18305f', b: '#dfe6f2', ribbon: '#cfd6e2', bow: 'big' },
  { shape: 'cube', paper: 'kraft', a: '#b98d5c', b: '#8c6440', ribbon: '#efe6d4', bow: 'holly' },
  { shape: 'cube', paper: 'zig', a: '#17181c', b: '#d9b35a', ribbon: '#d9b35a', bow: 'rosette' },
  { shape: 'hex', paper: 'glitter', a: '#6b3fa6', b: '#f2b8e6', ribbon: '#f2b8e6', bow: 'big' },
  { shape: 'cube', paper: 'plaid', a: '#1f6b3f', b: '#b3243a', ribbon: '#b3243a', bow: 'big' },
  { shape: 'stack', paper: 'stripe', a: '#e0682a', b: '#fff4e6', ribbon: '#fff4e6', bow: 'rosette' }
];
const paperCache = {};
function giftPaper(d) {
  const key = d.paper + d.a + d.b; if (paperCache[key]) return paperCache[key];
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = d.a; g.fillRect(0, 0, w, h); g.fillStyle = d.b; g.strokeStyle = d.b;
    if (d.paper === 'snow') { g.lineWidth = 3; g.lineCap = 'round'; for (const [x, y, r] of [[64, 64, 26], [192, 160, 30], [180, 40, 14], [50, 190, 16], [120, 120, 10], [230, 230, 12]]) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); const mx = x + Math.cos(a) * r * 0.6, my = y + Math.sin(a) * r * 0.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a + s * 0.7) * r * 0.3, my + Math.sin(a + s * 0.7) * r * 0.3); g.stroke(); } } }
    else if (d.paper === 'cane') { for (let i = -8; i < 8; i++) { g.beginPath(); g.moveTo(i * 40, 0); g.lineTo(i * 40 + 18, 0); g.lineTo(i * 40 + 18 + h, h); g.lineTo(i * 40 + h, h); g.fill(); } }
    else if (d.paper === 'dots') { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 64 + (y % 2) * 32 + 16, y * 64 + 32, 12, 0, 7); g.fill(); } }
    else if (d.paper === 'stars') { const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }; for (const [x, y, r] of [[50, 50, 18], [170, 80, 12], [110, 160, 22], [220, 200, 14], [30, 210, 10], [210, 20, 9]]) star(x, y, r); }
    else if (d.paper === 'kraft') { noise(g, w, h, 3000, 0.08); g.globalAlpha = 0.15; for (let i = 0; i < 30; i++) { g.fillRect(0, Math.random() * h, w, 1); } g.globalAlpha = 1; }
    else if (d.paper === 'zig') { g.lineWidth = 6; for (let y = 32; y < h; y += 64) { g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + ((x / 32) % 2 ? -14 : 14)); g.stroke(); } }
    else if (d.paper === 'glitter') { for (let i = 0; i < 900; i++) { g.globalAlpha = 0.25 + Math.random() * 0.6; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.globalAlpha = 1; }
    else if (d.paper === 'plaid') { g.globalAlpha = 0.55; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 20, 0, 22, h); g.fillRect(0, i * 64 + 20, w, 22); } g.globalAlpha = 0.5; g.fillStyle = '#0d2a1a'; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 52, 0, 4, h); g.fillRect(0, i * 64 + 52, w, 4); } g.globalAlpha = 1; }
    else if (d.paper === 'stripe') { for (let x = 0; x < w; x += 42) g.fillRect(x, 0, 14, h); }
  });
  return (paperCache[key] = t);
}
function giftModel(i, s) {
  const d = GIFT_DESIGNS[i % GIFT_DESIGNS.length], g = new THREE.Group(), lid = new THREE.Group();
  const paper = new THREE.MeshPhysicalMaterial({ map: giftPaper(d), roughness: d.paper === 'kraft' ? 0.85 : 0.4, clearcoat: d.paper === 'kraft' ? 0 : 0.6, clearcoatRoughness: 0.3, metalness: d.paper === 'glitter' ? 0.3 : 0 });
  const rib = new THREE.MeshStandardMaterial({ color: d.ribbon, roughness: 0.3, metalness: d.ribbon === '#d9b35a' || d.ribbon === '#cfd6e2' ? 0.8 : 0.15 });
  const W = s * (d.shape === 'wide' ? 1.45 : d.shape === 'tall' ? 0.78 : 1), H = s * (d.shape === 'tall' ? 1.45 : d.shape === 'wide' ? 0.55 : d.shape === 'stack' ? 0.62 : 0.85), D = s * (d.shape === 'wide' ? 1.05 : d.shape === 'tall' ? 0.78 : 1);
  const lidH = Math.min(H, s) * 0.2;
  if (d.shape === 'tin' || d.shape === 'hex') {
    const seg = d.shape === 'hex' ? 6 : 40, r = W * 0.55;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, H - lidH * 0.5, seg), paper); body.position.y = (H - lidH * 0.5) / 2; g.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, H * 0.14, seg, 1, true), rib); band.position.y = H * 0.45; g.add(band);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.06, lidH, seg), paper); lid.add(cap);
  } else {
    const body = new THREE.Mesh(new RoundedBoxGeometry(W, H - lidH * 0.5, D, 3, 0.025 * s), paper); body.position.y = (H - lidH * 0.5) / 2; g.add(body);
    for (const ry of [0, Math.PI / 2]) { const band = new THREE.Mesh(new THREE.BoxGeometry((ry ? D : W) * 1.012, H - lidH * 0.5, s * 0.11), rib); band.position.y = (H - lidH * 0.5) / 2; band.rotation.y = ry; g.add(band); }
    const cap = new THREE.Mesh(new RoundedBoxGeometry(W * 1.05, lidH, D * 1.05, 3, 0.02 * s), paper); lid.add(cap);
    for (const ry of [0, Math.PI / 2]) { const band = new THREE.Mesh(new THREE.BoxGeometry((ry ? D : W) * 1.06, lidH * 1.03, s * 0.11), rib); band.rotation.y = ry; lid.add(band); }
    if (d.shape === 'stack') { const s2 = s * 0.6, top = new THREE.Mesh(new RoundedBoxGeometry(s2, s2 * 0.75, s2, 3, 0.02 * s), paper); top.position.y = lidH / 2 + s2 * 0.375; top.rotation.y = 0.5; lid.add(top);
      for (const ry of [0.5, 0.5 + Math.PI / 2]) { const band = new THREE.Mesh(new THREE.BoxGeometry(s2 * 1.012, s2 * 0.75, s * 0.08), rib); band.position.y = top.position.y; band.rotation.y = ry; lid.add(band); } }
  }
  const bowY = lidH / 2 + (d.shape === 'stack' ? s * 0.45 : 0);
  const bow = new THREE.Group(); bow.position.y = bowY; bow.scale.setScalar(d.bow === 'holly' ? 1.5 : 1.45); lid.add(bow);
  if (d.bow === 'big') {
    for (const sx of [-1, 1]) { const loop = new THREE.Mesh(new THREE.TorusGeometry(s * 0.17, s * 0.045, 10, 24), rib); loop.scale.set(1, 0.75, 0.55); loop.position.set(sx * s * 0.16, s * 0.1, 0); loop.rotation.set(0, sx * 0.35, sx * 0.45); bow.add(loop);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(s * 0.09, s * 0.012, s * 0.32), rib); tail.position.set(sx * s * 0.08, 0.01, s * 0.16); tail.rotation.y = sx * 0.4; bow.add(tail); }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(s * 0.07, 12, 10), rib); knot.position.y = s * 0.06; bow.add(knot);
  } else if (d.bow === 'rosette') {
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, loop = new THREE.Mesh(new THREE.TorusGeometry(s * 0.1, s * 0.028, 8, 18), rib); loop.scale.set(1, 0.6, 1); loop.position.set(Math.cos(a) * s * 0.1, s * 0.07 + (k % 2) * s * 0.04, Math.sin(a) * s * 0.1); loop.rotation.set(Math.PI / 2 - 0.6, 0, 0); loop.rotation.y = -a; loop.rotateX(0.9); bow.add(loop); }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(s * 0.06, 12, 10), rib); knot.position.y = s * 0.12; bow.add(knot);
  } else {   // holly sprig with berries
    const leaf = new THREE.MeshStandardMaterial({ color: '#1f6b3a', roughness: 0.5 }), berry = new THREE.MeshStandardMaterial({ color: '#c41e2f', roughness: 0.25 });
    for (const a of [0.4, 2.6, 4.4]) { const l = new THREE.Mesh(new THREE.SphereGeometry(s * 0.12, 10, 8), leaf); l.scale.set(1, 0.15, 0.45); l.position.set(Math.cos(a) * s * 0.11, s * 0.03, Math.sin(a) * s * 0.11); l.rotation.y = -a; bow.add(l); }
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(s * 0.045, 10, 8), berry); b.position.set((k - 1) * s * 0.05, s * 0.07, (k % 2) * s * 0.04); bow.add(b); }
    const twine = new THREE.Mesh(new THREE.TorusGeometry(s * 0.08, s * 0.012, 6, 16), rib); twine.rotation.x = Math.PI / 2; twine.position.y = s * 0.01; bow.add(twine);
  }
  const h = H - lidH * 0.5 + lidH / 2; lid.position.y = h; g.add(lid);
  mergeStatic(lid); mergeStatic(g, [lid]);
  g.userData.lid = lid; g.userData.h = h; g.userData.s = s;
  return g;
}
// Pictures of the nine presents for the gift picker: the box and its lid as separate images so the lid can fly off.
let giftArtP = null;
function giftArt() {
  if (giftArtP) return giftArtP;
  giftArtP = new Promise(res => {
    const out = { body: [], lid: [] };
    try {
      const S = 360, rr = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      rr.setPixelRatio(1); rr.setSize(S, S, false); rr.toneMapping = THREE.ACESFilmicToneMapping; rr.toneMappingExposure = 1.0; rr.outputColorSpace = THREE.SRGBColorSpace;
      const sc = new THREE.Scene(), pm = new THREE.PMREMGenerator(rr); sc.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      const key = new THREE.DirectionalLight(0xfff1dc, 2.2); key.position.set(2.5, 4, 3); sc.add(key); sc.add(new THREE.HemisphereLight(0xffffff, 0x223344, 0.5));
      const cam2 = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
      let i = 0;
      const one = () => {
        if (i >= GIFT_DESIGNS.length) { pm.dispose(); rr.dispose(); try { rr.forceContextLoss(); } catch (e) {} res(out); return; }
        const m = giftModel(i, 1); m.rotation.y = -0.55; sc.add(m);
        const bb = new THREE.Box3().setFromObject(m), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()), r = Math.max(sz.x, sz.y * 1.25, sz.z) * 0.5 + 0.25;
        const dist = r / Math.sin(cam2.fov * Math.PI / 360) * 0.95; cam2.position.set(c.x, c.y + dist * 0.42, c.z + dist * 0.9); cam2.lookAt(c.x, c.y - 0.04, c.z);
        const lid = m.userData.lid;
        lid.visible = false; rr.render(sc, cam2); out.body.push(rr.domElement.toDataURL('image/png'));
        lid.visible = true; m.children.forEach(o => { if (o !== lid) o.visible = false; }); rr.render(sc, cam2); out.lid.push(rr.domElement.toDataURL('image/png'));
        sc.remove(m); i++; setTimeout(one, 0);
      };
      one();
    } catch (e) { console.warn('gift art', e); res(null); }
  });
  return giftArtP;
}
// opened gifts lose their lid and sit lower; gifts you can open today gently bob
function setGifts(st) {
  giftState = st || giftState;
  giftObjs.forEach((b, i) => { const op = (giftState.opened || []).indexOf(i) >= 0; b.userData.lid.visible = !op; b.userData.open = op; b.scale.setScalar(op ? 0.85 : 1); });
}
const ceilH = () => (T.grand ? (G5ON ? 15 : 11) : 19);
function room() {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(140, 110), new THREE.MeshPhysicalMaterial({ map: floorTex(), roughness: T.floor === 'gloss' ? 0.32 : T.floor === 'darkmarble' ? 0.22 : T.floor === 'marble' ? 0.18 : T.floor === 'tile' ? 0.5 : 0.85, metalness: T.floor === 'gloss' ? 0.3 : 0, clearcoat: (T.floor === 'marble' || T.floor === 'darkmarble' || T.floor === 'gloss' || T.floor === 'wood') ? 0.6 : 0, clearcoatRoughness: T.floor === 'marble' || T.floor === 'darkmarble' ? 0.18 : 0.45 }));
  floor.material.envMapIntensity = 0.45; if (T.floor === 'darkmarble') { floor.material.clearcoat = 0.35; floor.material.clearcoatRoughness = 0.42; floor.material.roughness = 0.3; }   // keeps the studio-light reflections from flaring on the glossy floor
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = !lite; add(floor);
  // a big inlaid medallion around the wheel
  const med = new THREE.Mesh(new THREE.RingGeometry(5.4, 5.7, 96), new THREE.MeshBasicMaterial({ color: T.trim || 0xd9b35a, transparent: true, opacity: 0.8 })); med.rotation.x = -Math.PI / 2; med.position.set(0, 0.01, -6); add(med);
  const med2 = new THREE.Mesh(new THREE.RingGeometry(6.2, 6.3, 96), new THREE.MeshBasicMaterial({ color: T.trim || 0xd9b35a, transparent: true, opacity: 0.6 })); med2.rotation.x = -Math.PI / 2; med2.position.set(0, 0.01, -6); add(med2);
  const wallCol = T.wall || '#efe3cf';
  const wallTex = T.walls === 'walnut' ? canvasTex(1024, 512, (g, w, h) => {
    for (let i = 0; i < 32; i++) { const x = i * 32, c = new THREE.Color(wallCol).offsetHSL(0, 0, (Math.random() - 0.5) * 0.04); g.fillStyle = '#' + c.getHexString(); g.fillRect(x, 0, 32, h);
      for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(20,10,4,${0.08 + Math.random() * 0.1})`; g.lineWidth = 1; g.beginPath(); const xx = x + Math.random() * 30; g.moveTo(xx, 0); g.bezierCurveTo(xx + 4, h / 3, xx - 4, 2 * h / 3, xx + 2, h); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 30, 0, 2, h); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h * 0.74, w, h * 0.26);
    g.fillStyle = '#' + new THREE.Color(T.trim).getHexString(); g.fillRect(0, h * 0.735, w, 5); g.globalAlpha = 0.5; g.fillRect(0, h * 0.08, w, 3); g.globalAlpha = 1;
  }, [6, 1]) : canvasTex(1024, 512, (g, w, h) => { g.fillStyle = wallCol; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, h * 0.62, w, h * 0.38);
    g.strokeStyle = '#' + new THREE.Color(T.trim || 0xd9b35a).getHexString(); g.lineWidth = 6; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(0, h * 0.62); g.lineTo(w, h * 0.62); g.stroke();
    g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.strokeRect(i * 256 + 26, h * 0.68, 204, h * 0.26); g.strokeRect(i * 256 + 26, h * 0.1, 204, h * 0.44); } g.globalAlpha = 1; noise(g, w, h, 8000, 0.04); }, [6, 1]);
  const wm = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.8 });
  const wallH = T.sky ? 6.5 : ceilH(), CH = ceilH();
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2, wallH), wm); bw.position.set(0, wallH / 2, WALL_Z); add(bw);
  if (T.sky) { const cap = new THREE.Mesh(new THREE.BoxGeometry(WALL_X * 2, 0.3, 0.6), M.metal); cap.position.set(0, wallH, WALL_Z); add(cap); }
  if (!T.sky) {
    for (const [x, ry] of [[-WALL_X, Math.PI / 2], [WALL_X, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(50, CH), wm); m.position.set(x, CH / 2, 8); m.rotation.y = ry; add(m); }
    const fw = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2, CH), wm); fw.position.set(0, CH / 2, 29); fw.rotation.y = Math.PI; add(fw); entrance();   // the entrance wall behind you (see-through from outside, so the camera never gets stuck behind it)
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2, 60), new THREE.MeshStandardMaterial({ color: T.ceil, roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, CH, 8); add(ceil); if (T.grand) grandCeiling(CH);
    if (T.windows === 'night') nightWindows();
    else if (T.windows) for (let i = 0; i < 3; i++) { const z = -11 + i * 9; for (const sx of [-1, 1]) { const wdw = new THREE.Mesh(new THREE.PlaneGeometry(5, 9), new THREE.MeshBasicMaterial({ color: 0xe6f6ff, toneMapped: false })); wdw.position.set(sx * (WALL_X - 0.1), 7.5, z); wdw.rotation.y = -sx * Math.PI / 2; add(wdw); } }
    if (T.cove) ceilingCove();
    // columns along the side walls
    const colM = T.columns === 'bronze' ? new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.45, metalness: 0.3 }) : T.columns === 'gold' ? M.metal : T.columns === 'wood' ? M.wood : T.columns === 'neon' ? new THREE.MeshStandardMaterial({ color: 0x120e30, roughness: 0.3 }) : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
    for (const sx of [-1, 1]) for (const z of [-15.5, -6.2, 3.2, 12.7, 22]) { const x = sx * (WALL_X - 1.2);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, CH, 32), colM); c.position.set(x, CH / 2, z); add(shadowy(c));
      for (const y of [0.3, CH - 0.4]) { const cap = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.6, 1.6, 3, 0.1), colM); cap.position.set(x, y, z); add(cap); }
      if (T.neon) for (const y of [2.5, 8, 12.5]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(T.sign[(z > 0 ? 1 : 0)]), toneMapped: false })); r.rotation.x = Math.PI / 2; r.position.set(x, y, z); add(r); }
    }
  }
  if (T.sky) {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3d63b0'); gr.addColorStop(0.32, '#a48ad8'); gr.addColorStop(0.47, '#ffb27a'); gr.addColorStop(0.52, '#ffe0a8'); gr.addColorStop(1, '#ffe0a8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
    add(sky);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(10, 48), new THREE.MeshBasicMaterial({ color: 0xfff1c4, fog: false, toneMapped: false })); sun.position.set(-60, 14, -150); add(sun);
    for (const sx of [-1, 1]) { const glass = new THREE.Mesh(new THREE.PlaneGeometry(40, 1.3), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.3 })); glass.position.set(sx * WALL_X, 0.65, 3); glass.rotation.y = Math.PI / 2; add(glass); const rail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 40), M.metal); rail.position.set(sx * WALL_X, 1.32, 3); add(rail); }
    const leafM = new THREE.MeshStandardMaterial({ color: 0x2f8a4a, roughness: 0.7, side: THREE.DoubleSide }), trunkM = new THREE.MeshStandardMaterial({ color: 0x8a6a44, roughness: 0.9 });
    for (const [x, z] of [[-22.5, -15], [22.5, -15], [-22.5, 14], [22.5, 14], [-22.5, -1], [22.5, -1]]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, 1.2, 24), new THREE.MeshStandardMaterial({ color: 0xeee4d2, roughness: 0.6 })); pot.position.set(x, 0.6, z); add(pot);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.24, 6.5, 10), trunkM); tr.position.set(x, 4.1, z); tr.rotation.z = 0.05; add(tr);
      for (let k = 0; k < 9; k++) { const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 3.6, 1, 6), leafM); const pos = leaf.geometry.attributes.position; for (let v = 0; v < pos.count; v++) { const y = pos.getY(v); pos.setZ(v, -0.12 * (y + 1.8) * (y + 1.8)); } leaf.geometry.computeVertexNormals();
        leaf.position.set(x, 7.3, z); leaf.rotation.order = 'YXZ'; leaf.rotation.y = k * Math.PI * 2 / 9; leaf.rotation.x = -1.0; leaf.translateY(1.7); add(leaf); }
    }
    for (let i = 0; i < 3; i++) { const z = -12 + i * 9; for (let k = 0; k < (lite ? 12 : 24); k++) { const kk = lite ? k * 2 : k; const x = -23 + kk * 2, y = 10 - Math.sin(kk / 23 * Math.PI) * 1.4; inst('bulbS', () => new THREE.SphereGeometry(0.11, 8, 6), M.bulb, M4(x, y, z), { noShadow: true }); } }
  }
  if (T.chand) for (const x of [-11, 11]) {
    const crystal = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, clearcoat: 1, emissive: 0xfff3d0, emissiveIntensity: 0.6 });
    for (let r = 0; r < 4; r++) { const rad = 2.1 - r * 0.45, n = 22 - r * 5; const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.05, 8, 64), M.metal); ring.rotation.x = Math.PI / 2; ring.position.set(x, 15.5 - r * 0.55, -8); add(ring);
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2;
        inst('chB', () => new THREE.SphereGeometry(0.09, 10, 8), M.bulb, M4(x + Math.cos(a) * rad, 15.6 - r * 0.55, -8 + Math.sin(a) * rad), { noShadow: true });
        inst('chC' + x, () => new THREE.OctahedronGeometry(0.08), crystal, M4(x + Math.cos(a) * rad, 15.22 - r * 0.55, -8 + Math.sin(a) * rad, 0, 0, 0, 1, 2.2, 1), { noShadow: true }); } }
  }
  if (T.neon) for (const [col, z] of [[T.sign[0], -11.2], [T.sign[1], 11]]) { const st = new THREE.Mesh(new THREE.BoxGeometry(60, 0.03, 0.1), new THREE.MeshBasicMaterial({ color: new THREE.Color(col), toneMapped: false })); st.position.set(0, 0.02, z); add(st); }
  if (T.xmas) xmas();
  // front aisle runner
  if (!T.grand) { const rt = carpetTex('#121318', '#c8a062', '#262832'); rt.repeat.set(2, 5); const runner = new THREE.Mesh(new THREE.PlaneGeometry(8, 21), new THREE.MeshStandardMaterial({ map: rt, roughness: 1 })); runner.rotation.x = -Math.PI / 2; runner.position.set(0, 0.007, 13.5); runner.receiveShadow = !lite; add(runner);
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 21), new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 })); e.position.set(sx * 4, 0.02, 13.5); add(e); } }
}


/* ---------------- grand casino dressing (Modern Luxury): carpet, marble aisles, coffered ceiling, poker room walls, pit podium, table signs ---------------- */
// ornate casino carpet: scrolls, medallions and little flowers in gold, teal and wine on deep navy, the way real casino floors look
function grandCarpetTex() {
  return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#0d1324'; g.fillRect(0, 0, w, h);
    const C = ['#c8a062', '#1f6f6a', '#7a1e2c', '#2c3b6e', '#e9c98a'];
    const tile = 256;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const cx = i * tile + tile / 2, cy = j * tile + tile / 2;
      // big medallion
      g.save(); g.translate(cx, cy);
      for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillStyle = k % 2 ? C[1] : C[2]; g.beginPath(); g.ellipse(0, -46, 15, 40, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = C[0]; g.lineWidth = 3; g.stroke(); }
      g.fillStyle = C[4]; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.fillStyle = C[2]; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill();
      g.strokeStyle = C[0]; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 98, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 106, 0, 7); g.stroke();
      // scrolls around the ring
      for (let k = 0; k < 12; k++) { g.save(); g.rotate(k * Math.PI / 6); g.strokeStyle = k % 2 ? C[1] : C[0]; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -106); g.bezierCurveTo(24, -120, 30, -96, 14, -90); g.stroke(); g.restore(); }
      g.restore();
      // small flowers in the corners between medallions
      g.save(); g.translate(i * tile, j * tile);
      for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.fillStyle = C[3]; g.beginPath(); g.ellipse(0, -16, 8, 16, 0, 0, 7); g.fill(); g.strokeStyle = C[0]; g.lineWidth = 2; g.stroke(); }
      g.fillStyle = C[4]; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.restore();
    }
    // vines linking everything
    g.strokeStyle = 'rgba(200,160,98,.45)'; g.lineWidth = 3;
    for (let j = 0; j < 4; j++) { g.beginPath(); for (let x = 0; x <= w; x += 16) { const y = j * tile + Math.sin(x / tile * Math.PI * 2) * 22; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    noise(g, w, h, 60000, 0.08);
  }, [16, 11]);
}
function grandFloor() {
  // carpet over the whole floor
  const cm = new THREE.MeshStandardMaterial({ map: grandCarpetTex(), roughness: 0.95 });
  const c = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2, FRONT_Z - WALL_Z + 6), cm); c.rotation.x = -Math.PI / 2; c.position.set(0, 0.003, (FRONT_Z + WALL_Z) / 2 + 2); c.receiveShadow = !lite; add(c);
  // polished marble walkways (the "racetrack"): the way in, a cross aisle, the back promenade and a ring around the wheel
  const mt = canvasTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#7d7468'); gr.addColorStop(1, '#5e574d'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.strokeStyle = Math.random() < 0.3 ? `rgba(214,178,110,${0.15 + Math.random() * 0.2})` : `rgba(230,224,210,${0.05 + Math.random() * 0.12})`; g.lineWidth = 0.5 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.3) * 90; y += (Math.random() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(90,80,64,.5)'; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); }
    noise(g, w, h, 12000, 0.03); });
  const mm = (rx, rz) => { const t = mt.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, rz); return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.32, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.35 }); };
  const brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  const walk = (x, z, w, d) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mm(w / 4, d / 4)); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.009, z); m.receiveShadow = !lite; add(m);
    for (const [ex, ez, ew, ed] of [[x, z - d / 2, w, 0.1], [x, z + d / 2, w, 0.1], [x - w / 2, z, 0.1, d], [x + w / 2, z, 0.1, d]]) inst('wedge', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(ex, 0.015, ez, 0, 0, 0, ew, 0.03, ed), { noShadow: true });
  };
  walk(0, 15.4, 9, 16.2);              // the way in
  walk(0, 15.3, WALL_X * 2 - 6, 3.2);  // cross aisle in front of the poker room and the pit
  walk(0, -11.7, 22, 3.0);             // back promenade by the water wall
  walk(-5.6, 2.6, 2.6, 27.4); walk(5.6, 2.6, 2.6, 27.4);  // side walks along the wheel
  const ring = new THREE.Mesh(new THREE.RingGeometry(6.4, 7.4, 96), mm(4, 1)); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.011, -6); add(ring);
}
// a low coffered ceiling with a grid of downlights and warm cove light: what makes a casino floor feel like a casino
function grandCeiling(CH) {
  const beam = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.6 }), brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  const lightM = new THREE.MeshBasicMaterial({ color: 0xffe2b5, toneMapped: false }), glow = new THREE.MeshBasicMaterial({ color: 0xffc98a, toneMapped: false, transparent: true, opacity: 0.55 });
  const step = 4;
  for (let x = -WALL_X + step; x < WALL_X; x += step) inst('cbeamx', () => new THREE.BoxGeometry(1, 1, 1), beam, M4(x, CH - 0.3, 3.2, 0, 0, 0, 0.35, 0.6, FRONT_Z - WALL_Z + 6), { noShadow: true, ceil: true });
  for (let z = WALL_Z + step; z < FRONT_Z + 5; z += step) inst('cbeamz', () => new THREE.BoxGeometry(1, 1, 1), beam, M4(0, CH - 0.3, z, 0, 0, 0, WALL_X * 2, 0.6, 0.35), { noShadow: true, ceil: true });
  for (let x = -WALL_X + step / 2; x < WALL_X; x += step) for (let z = WALL_Z + step / 2; z < FRONT_Z + 5; z += step) {
    if (Math.hypot(x, z + 6) < 7.5) continue;   // the dome over the wheel
    inst('cdl', () => new THREE.CylinderGeometry(0.22, 0.22, 0.04, 16), lightM, M4(x, CH - 0.03, z), { noShadow: true, ceil: true });
    inst('cdlr', () => new THREE.TorusGeometry(0.27, 0.035, 6, 20), brass, M4(x, CH - 0.04, z, Math.PI / 2), { noShadow: true, ceil: true });
  }
  // a lit dome over the Grand Wheel
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 0.5, 64, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd59a, toneMapped: false, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })); dome.position.set(0, CH - 0.25, -6); dome.userData.ceil = true; add(dome);
  const domeRing = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.08, 8, 96), brass); domeRing.rotation.x = Math.PI / 2; domeRing.position.set(0, CH - 0.52, -6); domeRing.userData.ceil = true; add(domeRing);
  // crystal chandeliers over the poker room and the pit
  const crystal = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, clearcoat: 1, emissive: 0xfff3d0, emissiveIntensity: 0.7 });
  for (const [x, z] of [[-18.5, 4], [18, 4]]) {
    for (let r = 0; r < 4; r++) { const rad = 2.4 - r * 0.5, n = 24 - r * 5, y = CH - 0.9 - r * 0.45;
      const rg = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.045, 8, 64), brass); rg.rotation.x = Math.PI / 2; rg.position.set(x, y, z); add(rg);
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2;
        inst('gchB', () => new THREE.SphereGeometry(0.08, 10, 8), M.bulb, M4(x + Math.cos(a) * rad, y + 0.05, z + Math.sin(a) * rad), { noShadow: true });
        inst('gchC', () => new THREE.OctahedronGeometry(0.075), crystal, M4(x + Math.cos(a) * rad, y - 0.3, z + Math.sin(a) * rad, 0, 0, 0, 1, 2.4, 1), { noShadow: true }); } }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), brass); rod.position.set(x, CH - 0.45, z); add(rod);
  }
  void glow;
}
// the poker room: low walnut walls with glass above, a lit header over the way in, and a host stand
function pokerRoomWalls() {
  const x0 = -30.5, x1 = -6.9, z0 = -5.9, z1 = 13.75, gapA = 1.2, gapB = 7.2;   // way in on the aisle side, between gapA and gapB
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.28 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfd8e0, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const seg = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az), cx = (ax + bx) / 2, cz = (az + bz) / 2, ry = Math.atan2(bx - ax, bz - az);
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, len), wood); w.position.set(cx, 0.55, cz); w.rotation.y = ry; add(shadowy(w));
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, len + 0.02), brass); cap.position.set(cx, 1.13, cz); cap.rotation.y = ry; add(cap);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.1), glass); gl.position.set(cx, 1.72, cz); gl.rotation.y = ry + Math.PI / 2; gl.renderOrder = 3; add(gl);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, len), brass); top.position.set(cx, 2.29, cz); top.rotation.y = ry; add(top);
    const n = Math.max(1, Math.round(len / 2.4)); for (let k = 0; k <= n; k++) { const t = k / n; inst('pwpost', () => new THREE.BoxGeometry(0.07, 1.2, 0.07), brass, M4(ax + (bx - ax) * t, 1.72, az + (bz - az) * t), { noShadow: true }); }
    solids.push({ x: cx, z: cz, rx: Math.abs(bx - ax) / 2 + 0.16, rz: Math.abs(bz - az) / 2 + 0.16 });
  };
  seg(x1, z0, x1, gapA); seg(x1, gapB, x1, z1); seg(x0 + 4.6, z1, x1, z1);
  // lit header over the way in
  const hx = x1, hz = (gapA + gapB) / 2;
  for (const z of [gapA, gapB]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.4, 0.32), wood); p.position.set(hx, 1.7, z); add(shadowy(p)); const pc = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.36), brass); pc.position.set(hx, 3.42, z); add(pc); }
  const hb = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.7, gapB - gapA + 0.4), wood); hb.position.set(hx, 3.75, hz); add(hb);
  const hs = new THREE.Mesh(new THREE.PlaneGeometry(gapB - gapA, (gapB - gapA) / 4), new THREE.MeshBasicMaterial({ map: signTex('POKER ROOM', '#7fe0d6', "Texas Hold'em · tables 1–4"), transparent: true, toneMapped: false, depthWrite: false }));
  hs.position.set(hx + 0.2, 3.75, hz); hs.rotation.y = Math.PI / 2; add(hs);
  // host stand just inside
  const stand = new THREE.Mesh(new RoundedBoxGeometry(1.0, 1.15, 1.6, 3, 0.08), wood); stand.position.set(hx - 1.6, 0.58, gapA + 0.9); add(shadowy(stand));
  const st2 = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.05, 1.66), brass); st2.position.set(hx - 1.6, 1.17, gapA + 0.9); add(st2);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), new THREE.MeshBasicMaterial({ map: boardTex('POKER', ['Table 1  Hold’em', 'Table 2  Hold’em', 'Table 3  Hold’em', 'Table 4  Hold’em'], '#7fe0d6'), toneMapped: false }));
  scr.position.set(hx - 1.6, 1.85, gapA + 0.9); scr.rotation.y = Math.PI / 2; add(scr);
  solids.push({ x: hx - 1.6, z: gapA + 0.9, rx: 0.6, rz: 0.9 });
}
// a small screen with a title and lines (waiting list, pit board)
function boardTex(title, lines, col) {
  return canvasTex(512, 300, (g, w, h) => { g.fillStyle = '#05080e'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = col; g.font = '800 46px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.fillText(title, w / 2, 62);
    g.font = '600 30px Inter, Arial, sans-serif'; g.fillStyle = '#f4efe6'; g.textAlign = 'left'; lines.forEach((l, i) => g.fillText(l, 40, 118 + i * 44)); });
}
// the pit podium in the middle of the table games, where the pit boss watches every table
function pitPodium(x, z) {
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.28 }), top = new THREE.MeshPhysicalMaterial({ color: 0x1a1612, roughness: 0.2, clearcoat: 1 });
  const desk = new THREE.Mesh(new RoundedBoxGeometry(3.4, 1.05, 1.6, 3, 0.12), wood); desk.position.set(x, 0.53, z); add(shadowy(desk));
  const dt = new THREE.Mesh(new RoundedBoxGeometry(3.5, 0.06, 1.7, 2, 0.03), top); dt.position.set(x, 1.08, z); add(dt);
  for (const sx of [-1, 1]) { const mon = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.05), new THREE.MeshStandardMaterial({ color: 0x111, roughness: 0.3 })); mon.position.set(x + sx * 0.8, 1.45, z); add(mon);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.5), new THREE.MeshBasicMaterial({ map: boardTex('PIT', ['BJ 5 · 6', 'In-Between 7 · 8', 'Craps 9', 'Roulette 10'], '#e9c98a'), toneMapped: false })); scr.position.set(x + sx * 0.8, 1.45, z + 0.03); add(scr); }
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 8), brass); lamp.position.set(x, 2.3, z); add(lamp);
  solids.push({ x, z, rx: 1.8, rz: 0.9 });
  solids.push({ x, z: z - 5.1, rx: 1.3, rz: 4.3 });   // behind the dealers, inside the pit
}
// every table gets a lit number sign on a brass post, like a real casino's table limit signs
function tableSign(o, num, game) {
  if (!num) return;
  const nm = { poker: "HOLD'EM", blackjack: 'BLACKJACK', inbetween: 'IN-BETWEEN', craps: 'CRAPS', roulette: 'ROULETTE' }[game] || '';
  const tex = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#06090f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a062'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8);
    g.textAlign = 'center'; g.fillStyle = '#ffe2a0'; g.font = '900 92px Inter, Arial, sans-serif'; g.fillText(String(num), w / 2, 104); g.fillStyle = '#7fe0d6'; g.font = '700 26px Inter, Arial, sans-serif'; g.fillText(nm, w / 2, 152); });
  const P = o.userData.P || o.matrixWorld, seats = o.userData.seats || [], d = o.userData.dealer;
  // put it at the dealer's right, a little behind the table
  const lx = d ? d[0] + 1.6 : 1.8, lz = d ? d[1] - 0.2 : -1.6, w = new THREE.Vector3(lx, 0, lz).applyMatrix4(P);
  void seats;
  const brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  inst('tsPost', () => new THREE.CylinderGeometry(0.035, 0.05, 1.7, 10), brass, M4(w.x, w.y + 0.85, w.z), { noShadow: true });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.1), new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.4 })); box.position.set(w.x, w.y + 1.9, w.z); add(box);
  const ry = Math.atan2(-(w.x - (P.elements[12])), -(w.z - (P.elements[14]))) + Math.PI;
  box.rotation.y = ry;
  for (const sd of [1, -1]) { const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(w.x + Math.sin(ry) * 0.052 * sd, w.y + 1.9, w.z + Math.cos(ry) * 0.052 * sd); face.rotation.y = ry + (sd < 0 ? Math.PI : 0); add(face); }
}
// an invite kiosk by the doors: a lit screen that says what you get for bringing friends
function inviteKiosk(x, z) {
  const g = tableGroup(x, z, { kind: 'invite', label: 'INVITE FRIENDS' }); g.rotation.y = -Math.PI / 2;
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.0, 0.8, 3, 0.08), wood); base.position.y = 0.5; g.add(base);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.6, 0.16), brass); post.position.set(0, 1.8, -0.2); g.add(post);
  const frame = new THREE.Mesh(new RoundedBoxGeometry(2.3, 1.45, 0.14, 3, 0.05), new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.4 })); frame.position.set(0, 2.85, -0.12); g.add(frame);
  const tex = canvasTex(512, 320, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a1330'); gr.addColorStop(1, '#0a0d18'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e9c98a'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.textAlign = 'center';
    c.fillStyle = '#7fe0d6'; c.font = '800 34px Inter, Arial, sans-serif'; c.fillText('INVITE A FRIEND', w / 2, 70);
    c.fillStyle = '#ffe2a0'; c.font = '900 96px Inter, Arial, sans-serif'; c.fillText('+2,500', w / 2, 178);
    c.fillStyle = '#f4efe6'; c.font = '600 28px Inter, Arial, sans-serif'; c.fillText('chips for every friend who plays', w / 2, 232); c.fillText('Tap here for your link', w / 2, 278); });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.32), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.set(0, 2.85, -0.04); g.add(scr);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.05, 0.86), brass); top.position.y = 1.02; g.add(top);
  hoverRing(g, 1.4, 1.4); g.userData.ring.position.z = 0.9;
  shadowy(g); return g;
}
// big lit signs over the aisles pointing the way
function wayfinding() {
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  for (const [x, z, a, col] of [[-9.6, 14.0, '← POKER ROOM', '#7fe0d6'], [9.6, 14.0, 'TABLE GAMES →', '#e9c98a']]) {
    const W = 5.4, Y = 6.6;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.9, 0.25), wood); bar.position.set(x, Y, z); add(bar);
    for (const sx of [-1, 1]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, ceilH() - Y - 0.4, 6), brass); rod.position.set(x + sx * (W / 2 - 0.3), (ceilH() + Y + 0.4) / 2, z); add(rod); }
    const t = canvasTex(640, 96, (g, w, h) => { g.fillStyle = '#0a0d14'; g.fillRect(0, 0, w, h); g.font = '700 56px Inter, Arial, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = col; g.fillText(a, w / 2, h / 2 + 2); });
    for (const sd of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.86), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(x, Y, z + 0.13 * sd); if (sd < 0) f.rotation.y = Math.PI; add(f); }
  }
}

/* ---------------- floor zones, water wall, lounge ---------------- */
// patterned casino carpet: a poker room on the left, a table-games pit on the right
function carpetTex(base, a, b) {
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    noise(g, w, h, 9000, 0.05);
    g.strokeStyle = a; g.lineWidth = 6; g.globalAlpha = 0.55;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const cx = i * 256 + 128, cy = j * 256 + 128;
      g.beginPath(); g.moveTo(cx, cy - 92); g.lineTo(cx + 92, cy); g.lineTo(cx, cy + 92); g.lineTo(cx - 92, cy); g.closePath(); g.stroke();
      g.beginPath(); g.arc(cx, cy, 34, 0, Math.PI * 2); g.stroke(); }
    g.strokeStyle = b; g.lineWidth = 3; g.globalAlpha = 0.5;
    for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); }
    g.fillStyle = b; g.globalAlpha = 0.8; for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) { g.beginPath(); g.arc(i * 256, j * 256, 9, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
  }, [5, 4]);
}
function floorZones() {
  const zones = [
    { x: -18.5, z: 4, w: 23, d: 19.5, tex: carpetTex('#0b2a2c', '#c8a062', '#1f5a56'), title: 'POKER ROOM', col: '#7fe0d6' },
    { x: 18, z: 4, w: 22, d: 19.5, tex: carpetTex('#2c0f14', '#c8a062', '#5a1f28'), title: 'TABLE GAMES', col: '#e9c98a' }
  ];
  const brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.28 });
  for (const zn of zones) {
    const cm = new THREE.MeshStandardMaterial({ map: zn.tex, roughness: 0.95 });
    const c = new THREE.Mesh(new THREE.PlaneGeometry(zn.w, zn.d), cm); c.rotation.x = -Math.PI / 2; c.position.set(zn.x, 0.006, zn.z); c.receiveShadow = !lite; add(c);
    // a brass edge around the carpet
    for (const [x, z, w, d] of [[zn.x, zn.z - zn.d / 2, zn.w, 0.12], [zn.x, zn.z + zn.d / 2, zn.w, 0.12], [zn.x - zn.w / 2, zn.z, 0.12, zn.d], [zn.x + zn.w / 2, zn.z, 0.12, zn.d]]) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), brass); e.position.set(x, 0.02, z); add(e); }
    // a low brass rail along the back and the outer side, open toward the middle and the front aisle (like a real pit)
    const outer = zn.x < 0 ? zn.x - zn.w / 2 + 0.4 : zn.x + zn.w / 2 - 0.4, back = zn.z - zn.d / 2 + 0.4;
    const rails = [[zn.x, back, zn.w - 0.8, 0.08]];
    for (const [x, z, w, d] of rails) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, w, 12), brass); r.rotation.z = Math.PI / 2; r.position.set(x, 1.0, z); add(r);
      const n = Math.round(w / 2.2); for (let k = 0; k <= n; k++) inst('rpost', () => new THREE.CylinderGeometry(0.05, 0.07, 1.0, 10), brass, M4(x - w / 2 + k * w / n, 0.5, z));
      solids.push({ x, z, rx: w / 2, rz: 0.25 });
    }
    // hanging zone sign
    if (T.grand && zn.title === 'POKER ROOM') continue;
    const sg = sign(zn.title, zn.x, T.grand ? 7.4 : 9.2, zn.z - zn.d / 2 + 0.6, zn.col, 8); sg.userData.zone = true;
    void outer;
  }
}
// a lit water wall on the back wall behind the Grand Wheel, with a stone basin
function waterWall() {
  const W = 23, H = T.grand ? 8.2 : 10.5, y0 = 1.0, z = WALL_Z + 0.12;
  const water = canvasTex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c3b45'); gr.addColorStop(1, '#0a2a33'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { const x = Math.random() * w, y = Math.random() * h, l = 30 + Math.random() * 140; g.strokeStyle = `rgba(${190 + Math.random() * 60},240,255,${0.14 + Math.random() * 0.32})`; g.lineWidth = 0.6 + Math.random() * 1.6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 2, y + l / 3, x - 2, y + 2 * l / 3, x + 1, y + l); g.stroke(); }
  }, [3, 1.4]);
  const wm = new THREE.MeshStandardMaterial({ color: 0x9fe3ea, map: water, emissiveMap: water, emissive: 0x3fb4c4, emissiveIntensity: 1.35, roughness: 0.15, metalness: 0.1 });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(W, H), wm); sheet.position.set(0, y0 + H / 2, z); add(sheet);
  // dark stone frame and brass trim
  const stone = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.35, metalness: 0.1 }), brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  for (const [x, y, w, h] of [[-W / 2 - 0.45, y0 + H / 2, 0.9, H + 1.2], [W / 2 + 0.45, y0 + H / 2, 0.9, H + 1.2], [0, y0 + H + 0.35, W + 1.8, 0.7]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.7), stone); b.position.set(x, y, z + 0.2); add(b);
    const t = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.05), brass); t.position.set(x, y, z + 0.57); t.scale.set(w < 1 ? 0.12 : 1, w < 1 ? 1 : 0.12, 1); add(t);
  }
  // basin
  const basin = new THREE.Mesh(new RoundedBoxGeometry(W + 1.8, 0.9, 2.2, 3, 0.12), stone); basin.position.set(0, 0.45, z + 1.1); add(shadowy(basin));
  const lip = new THREE.Mesh(new THREE.BoxGeometry(W + 1.84, 0.05, 2.24), brass); lip.position.set(0, 0.92, z + 1.1); add(lip);
  const ripple = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#0b3a44'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(190,245,255,${0.08 + Math.random() * 0.18})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 3 + Math.random() * 8, 0, 0, Math.PI * 2); g.stroke(); } }, [6, 1]);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.2, 1.7), new THREE.MeshStandardMaterial({ map: ripple, emissiveMap: ripple, emissive: 0x1f7b88, emissiveIntensity: 0.8, roughness: 0.08, metalness: 0.2 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.88, z + 1.1); add(pool);
  // little uplights along the basin
  const up = new THREE.MeshBasicMaterial({ color: 0xbff6ff, toneMapped: false });
  for (let k = 0; k < 14; k++) inst('wlite', () => new THREE.SphereGeometry(0.07, 8, 6), up, M4(-W / 2 + 0.6 + k * (W - 1.2) / 13, 0.9, z + 0.25), { noShadow: true });
  solids.push({ x: 0, z: z + 1.1, rx: W / 2 + 1.1, rz: 1.3 });
  let last = 0; anim.push(t => { const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; water.offset.y += dt * 0.32; ripple.offset.x += dt * 0.03; ripple.offset.y += dt * 0.05; });
}
// a lounge by the entrance: a curved bar with stools, back shelves of glowing bottles and two sofas
function lounge(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); add(g);
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 }), top = new THREE.MeshPhysicalMaterial({ color: 0x2a2622, roughness: 0.25, clearcoat: 1, metalness: 0.1 });
  const bm = wood.clone(); bm.side = THREE.DoubleSide; const bar = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 1.1, 48, 1, true, -Math.PI * 0.42, Math.PI * 0.84), bm); bar.position.y = 0.55; g.add(shadowy(bar));
  const counter = new THREE.Mesh(new THREE.RingGeometry(3.85, 4.55, 48, 1, -Math.PI / 2 - Math.PI * 0.42, Math.PI * 0.84), top); counter.rotation.x = -Math.PI / 2; counter.position.y = 1.12; g.add(counter);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(4.45, 0.04, 8, 48, Math.PI * 0.84), brass); rail.rotation.x = Math.PI / 2; rail.rotation.z = Math.PI / 2 - Math.PI * 0.42; rail.position.y = 0.3; g.add(rail);
  for (let k = 0; k < 6; k++) { const a = -Math.PI * 0.36 + k * Math.PI * 0.72 / 5, r = 5.1;
    const sx = Math.sin(a) * r, sz = Math.cos(a) * r;
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 20), M.leather); seat.position.set(sx, 0.85, sz); g.add(seat);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), brass); post.position.set(sx, 0.42, sz); g.add(post);
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 16), brass); ft.position.set(sx, 0.02, sz); g.add(ft); }
  // shelves of bottles behind the bar (lit from below)
  const shelfM = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.5 }), glow = new THREE.MeshBasicMaterial({ color: 0xffcf8a, toneMapped: false });
  const back = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 0.4), shelfM); back.position.set(0, 1.8, -0.2); g.add(back);
  const cols = [0x2f8a4a, 0x9a3b1c, 0xd9b35a, 0x3a5fa8, 0xe8e2d4, 0x7a1e2c];
  for (let r = 0; r < 3; r++) { const sh = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.05, 0.35), glow); sh.position.set(0, 0.9 + r * 0.95, 0.05); g.add(sh);
    for (let k = 0; k < 14; k++) { const c = cols[(k * 7 + r * 3) % cols.length];
      inst('bottle' + c, () => new THREE.CylinderGeometry(0.07, 0.08, 0.42, 10), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.1, transmission: 0, transparent: true, opacity: 0.85, emissive: c, emissiveIntensity: 0.25 }), M4(x - 2.4 + k * 0.37, 1.15 + r * 0.95, z + 0.06)); } }
  // two sofas facing each other in front of the bar
  const sofaM = new THREE.MeshStandardMaterial({ color: 0x1f3f44, roughness: 0.8 });
  for (const sx of [-1, 1]) { const s = new THREE.Group(); s.position.set(sx * 6.4, 0, 1.2); s.rotation.y = -sx * Math.PI / 2;
    const base = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.5, 1.1, 3, 0.15), sofaM); base.position.y = 0.4; s.add(base);
    const bk = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.9, 0.3, 3, 0.12), sofaM); bk.position.set(0, 0.85, -0.45); s.add(bk);
    g.add(shadowy(s)); solids.push({ x: x + sx * 6.4, z: z + 1.2, rx: 0.7, rz: 1.7 }); }
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.06, 32), top); tbl.position.set(0, 0.5, 1.2); tbl.position.x = 0; g.add(tbl);
  const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 0.48, 16), brass); tl.position.set(0, 0.24, 1.2); g.add(tl);
  sign(T.grand ? 'THE FELT BAR' : 'LOUNGE', x, 5.2, z - 0.5, '#e9c98a', 4.4);
  barStools = [];
  for (let k = 0; k < 6; k++) { const a = -Math.PI * 0.36 + k * Math.PI * 0.72 / 5; barStools.push({ x: x + Math.sin(a) * 5.1, z: z + Math.cos(a) * 5.1, a, by: null }); }
  if (T.grand) {
    // a bartender behind the counter, glasses on the bar top and warm pendants hanging over it
    const bt = avatar({ body: 'b_tux' }, { dealer: true }); bt.position.set(x, 0, z + 2.4); bt.scale.setScalar(1.05); add(bt); bartender = bt;
    const glassM = new THREE.MeshPhysicalMaterial({ color: 0xdfe8ee, roughness: 0.05, transparent: true, opacity: 0.45, metalness: 0 });
    for (let k = 0; k < 9; k++) { const a = -Math.PI * 0.33 + k * Math.PI * 0.66 / 8 + (k % 2 ? 0.03 : -0.02), r = 4.2 + (k % 3 - 1) * 0.12;
      inst('bglass', () => new THREE.CylinderGeometry(0.06, 0.045, 0.16, 10), glassM, M4(x + Math.sin(a) * r, 1.24, z + Math.cos(a) * r), { noShadow: true }); }
    const top = ceilH(), shade = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.35 }), bulb = new THREE.MeshBasicMaterial({ color: 0xffd79a, toneMapped: false });
    for (const a of [-0.55, -0.18, 0.18, 0.55]) { const px = x + Math.sin(a) * 4.2, pz = z + Math.cos(a) * 4.2, py = 3.3;
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, top - py, 4), shade); wire.position.set(px, (top + py) / 2, pz); add(wire);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.42, 20, 1, true), shade); cone.position.set(px, py, pz); add(cone);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), bulb); b.position.set(px, py - 0.18, pz); add(b); }
  }
  solids.push({ x, z: z + 2.2, rx: 4.6, rz: 2.4 });
}

// the cashier cage by the entrance (where a real casino changes chips): brass bars, windows and a lit sign
function cashier(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI; add(g);
  const wood = M.wood, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 }), stone = new THREE.MeshPhysicalMaterial({ color: 0x2a2622, roughness: 0.25, clearcoat: 1 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(9, 1.15, 1.2), wood); base.position.y = 0.58; g.add(shadowy(base));
  const top = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.08, 1.4), stone); top.position.y = 1.19; g.add(top);
  const back = new THREE.Mesh(new THREE.BoxGeometry(9, 4.2, 0.3), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.6 })); back.position.set(0, 2.1, -2.2); g.add(back);
  for (let k = 0; k <= 36; k++) inst('cbar', () => new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6), brass, M4(x - 4.4 + k * 8.8 / 36, 2.35, z + 0.35), { noShadow: true });
  const head = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.5, 0.5), wood); head.position.set(0, 3.6, -0.35); g.add(head);
  for (const wx of [-3, 0, 3]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), new THREE.MeshBasicMaterial({ color: 0xffe3b8, toneMapped: false, transparent: true, opacity: 0.25 })); win.position.set(wx, 1.8, -0.33); g.add(win); }
  sign('CASHIER', x, 4.6, z + 0.2, '#e9c98a', 4.2);
  solids.push({ x, z: z + 0.9, rx: 4.8, rz: 1.6 });
}
// planters and lamp posts along the main aisle, so the walk in feels like a casino promenade
function aisleDecor() {
  const pot = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 }), leaf = new THREE.MeshStandardMaterial({ color: 0x2f6e45, roughness: 0.8 }), brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 }), glow = new THREE.MeshBasicMaterial({ color: 0xffe3b8, toneMapped: false });
  for (const sx of [-1, 1]) for (const z of (T.grand ? [9.6, 20.6] : [4.5, 12])) {
    const x = sx * (T.grand ? 3.7 : 7);
    inst('apot', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(x, 0.55, z));
    inst('aring', () => new THREE.TorusGeometry(0.76, 0.04, 6, 32), brass, M4(x, 1.1, z, Math.PI / 2), { noShadow: true });
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; inst('aleaf', () => new THREE.IcosahedronGeometry(0.5, 0), leaf, M4(x + Math.cos(a) * 0.35, 1.5 + (k % 3) * 0.28, z + Math.sin(a) * 0.35, k, k * 2, 0, 1, 1.4, 1)); }
    inst('aleaf', () => new THREE.IcosahedronGeometry(0.5, 0), leaf, M4(x, 2.2, z, 0, 0, 0, 1.1, 1.5, 1.1));
    solids.push({ x, z, rx: 0.8, rz: 0.8 });
  }
  for (const sx of [-1, 1]) for (const z of (T.grand ? [12.4, 17.8] : [0.5, 8.2, 16])) {
    const x = sx * (T.grand ? 3.9 : 7);
    inst('lpost', () => new THREE.CylinderGeometry(0.06, 0.1, 3.4, 10), brass, M4(x, 1.7, z));
    inst('lglobe', () => new THREE.SphereGeometry(0.26, 16, 12), glow, M4(x, 3.55, z), { noShadow: true });
    solids.push({ x, z, rx: 0.25, rz: 0.25 });
  }
}
// the way in: tall glass doors with warm light behind them and the casino's name above
function entrance() {
  const z = 28.9, brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 }), glass = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false, transparent: true, opacity: 0.55 });
  for (const x of [-3.3, -1.1, 1.1, 3.3]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2, 5.6), glass); pane.position.set(x, 2.9, z); pane.rotation.y = Math.PI; add(pane);
    for (const [dx, w, h, dy] of [[-1, 0.1, 5.8, 0], [1, 0.1, 5.8, 0]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), brass); f.position.set(x + dx, 2.9 + dy, z - 0.05); add(f); }
  }
  const head = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.35, 0.3), brass); head.position.set(0, 5.9, z - 0.05); add(head);
  sign('FELT', 0, 8.4, z - 0.1, '#e9c98a', 11, Math.PI);
}
/* ---------------- layout ---------------- */
// Everything here is competitive (chips from your bank). Poker has two tables at most, with the real players who are there right now.
// Laid out like a real casino floor: a poker room on the left, a table-games pit on the right, the Grand Wheel
// as the centerpiece, slot banks along the side walls, and a lounge by the entrance. Every table has a number.
const LAYOUT_OLD = [
  { kind: 'table', game: 'poker', slot: 0, num: 1, x: -13, z: -1, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 1, num: 2, x: -24, z: -1, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 2, num: 3, x: -13, z: 9, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 3, num: 4, x: -24, z: 9, label: "HOLD'EM" },
  { kind: 'table', game: 'blackjack', slot: 0, num: 5, x: 13, z: -1, label: 'BLACKJACK' },
  { kind: 'table', game: 'blackjack', slot: 1, num: 6, x: 23, z: -1, label: 'BLACKJACK' },
  { kind: 'table', game: 'inbetween', slot: 0, num: 7, x: 13, z: 9, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'inbetween', slot: 1, num: 8, x: 23, z: 9, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'craps', slot: 0, num: 9, x: 16, z: -10.4, label: 'CRAPS' },
  { kind: 'table', game: 'roulette', slot: 0, num: 10, x: 25.4, z: -10.5, label: 'ROULETTE' },
  { kind: 'table', game: 'slots', slot: 0, x: 10.8, z: 19.5, ry: -Math.PI / 2, label: 'SLOTS' },
  { kind: 'table', game: 'slots', slot: 1, x: -10.8, z: 19.5, ry: Math.PI / 2, label: 'SLOTS' },
  { kind: 'table', game: 'slots', slot: 2, x: -30.6, z: -6, ry: Math.PI / 2, label: 'SLOTS' },
  { kind: 'table', game: 'slots', slot: 3, x: 30.6, z: 3.5, ry: -Math.PI / 2, label: 'SLOTS' },
  { kind: 'table', game: 'slots', slot: 4, x: 30.6, z: 13, ry: -Math.PI / 2, label: 'SLOTS' },
  { kind: 'table', game: 'slots', slot: 5, x: -15.6, z: 19.8, ry: Math.PI / 2, label: 'SLOTS', grand: true },
  { kind: 'table', game: 'slots', slot: 6, x: -16.6, z: 19.8, ry: -Math.PI / 2, label: 'SLOTS', grand: true },
  { kind: 'table', game: 'slots', slot: 7, x: 15.6, z: 19.8, ry: -Math.PI / 2, label: 'SLOTS', grand: true },
  { kind: 'table', game: 'slots', slot: 8, x: 16.6, z: 19.8, ry: Math.PI / 2, label: 'SLOTS', grand: true }
];
const STAND = { poker: [0, 3.6], blackjack: [0, 4.2], roulette: [0.4, 3.6], craps: [0, 3.0], inbetween: [0, 3.6], slots: [0, 3.0], wheel: [3.4, 4.4], shop: [0, 3.7], door: [0, 2.6], private: [0, 2.6], classic: [0, 2.6], gifts: [-3.4, 4.8], invite: [-2.3, 0], bar: [0, 6.0], darts: [-6.8, 0], leaders: [-2.6, 0], axe: [0, 3.4], archery: [0, 3.4] };
let LAYOUT = LAYOUT_OLD, DOOR_X = [13.2, 16.8, 20.4], CLASSIC_X = -27, SHOP_X = -15.5, BACK_Z = -16.6, WALL_Z = -17, WALL_X = 34, FRONT_Z = 23.5;
const AISLE = 4.8, BACKWAY = -11.2, WALK_Z = 15.6;
let tableObjs = {}, me = null, meTag = null, mePos = new THREE.Vector3(0, 0, 18), walk = null, myLook = null, myName = 'You', shopFocus = false;
let pendingLive = null, liveData = null;
// high stakes: poker 100/200 and up, blackjack 250 and up (indexes into the server's stake lists)
const HI_STAKES = { poker: 7, blackjack: 7 };   // High Limit salon: 2.5K/5K and 5K/10K blinds, 5K and 10K blackjack
function isHi(game, k) { return HI_STAKES[game] != null && (k | 0) >= HI_STAKES[game]; }
function setLive(data) {
  shadowDirty = 2;
  liveData = data || {};
  if (!scene) { pendingLive = liveData; return; }
  if (liveGroup) { scene.remove(liveGroup); liveGroup.traverse(o => { if (o.material && o.material.map && o.isSprite && !o.userData.keepMap) { o.material.map.dispose(); o.material.dispose(); } }); picks = picks.filter(p => !p.userData.live); }
  liveGroup = new THREE.Group(); add(liveGroup); if (bd || SLF || rlFocusOn || crFocusOn) liveGroup.visible = false;
  const tables = (liveData.tables || []).filter(t => t.comp), occ5 = [];
  // tables at high stakes (100/200 poker, 250 blackjack and up) sit in the High Limit salon upstairs; the rest on the floor
  const byGame = {}; tables.forEach(t => { const k = t.game + (isHi(t.game, t.stakes) && LAYOUT.some(l => l.hi && l.game === t.game) ? '+hi' : ''); (byGame[k] = byGame[k] || []).push(t); });
  for (const L of LAYOUT) {
    const o = tableObjs[L.game + L.slot]; if (!o) continue;
    const t = L.game === 'slots' || L.game === 'roulette' || L.game === 'craps' ? null : L.hi ? (byGame[L.game + '+hi'] || [])[L.hslot] || null : (byGame[L.game] || [])[L.slot] || null, ly = L.y || 0;
    o.userData.taken = 0; o.userData.code = t ? t.code : null; o.userData.stakes = t ? t.stakes : null; o.userData.host = t ? t.host : null;
    if (G5ON && o.userData.seats && o.userData.P) occ5.push([o, t ? Math.min((t.people || []).length, o.userData.seats.length) : 0]);
    if (!t && (L.notag || (L.grand && (L.slot === 6 || L.slot === 8)))) continue;
    if (!t) { const pill = nameTag(liveGroup, L.num ? 'TABLE ' + L.num : L.label, L.tx != null ? L.tx : L.grand ? Math.sign(L.x) * 16.1 : L.x, (L.game === 'slots' ? 4.3 : 3.4) + ly, (L.tz != null ? L.tz : L.z) - 0.3, T.sign[LAYOUT.indexOf(L) % 4] || '#e9bd55', L.num ? L.label.charAt(0) + L.label.slice(1).toLowerCase() + ' · tap to play' : 'Tap to play'); pill.scale.set(3.1, 0.92, 1); continue; }
    const people = (t.people || []).slice(0, o.userData.seats.length), P = o.userData.P; o.userData.taken = people.length;
    people.forEach((p, k) => {
      const [sx, sz] = o.userData.seats[k], a = avatar(p.look, { seed: p.name });
      const w = new THREE.Vector3(sx, 0, sz).applyMatrix4(P); a.position.set(w.x, w.y + 0.98, w.z); a.rotation.y = Math.atan2(-sx, -sz); a.scale.setScalar(0.95); rigSet(a, 'cards'); liveGroup.add(a);
      const nt = nameTag(liveGroup, p.name, w.x, w.y + 2.55, w.z, '#3ddc84'); if (p.mod) addModBadge(nt);
    });
    const b = nameTag(liveGroup, (L.num ? 'TABLE ' + L.num : L.label) + '  ● LIVE', L.x, 3.6 + ly, L.z - 0.3, '#3ddc84', L.label.charAt(0) + L.label.slice(1).toLowerCase() + ' · ' + (t.people || []).length + ' playing'); b.scale.set(3.5, 1.03, 1);
  }
  if (occ5.length) occupancy5(occ5);
  // private rooms people are playing in right now, as doors on the back wall
  const rooms = (liveData.rooms || []).slice(0, 2);
  rooms.forEach((r, k) => doorway(liveGroup, DOOR_X[k], BACK_Z, { kind: 'door', code: r.code, live: true }, (r.host || 'Private') + '’s room', (r.people || 1) + ' playing · ' + (r.label || ''), '#3ddc84'));
  doorway(liveGroup, DOOR_X[rooms.length], BACK_Z, { kind: 'private', live: true }, 'PRIVATE ROOM', 'Play with friends', '#e9bd55');
  needs = true;
}
/* ---------------- other real players walking the floor ---------------- */
const peers = new Map();
let peerRingM = null;
function dropPeer(e) { for (const o of [e.av, e.tag, e.ring]) if (o && o.parent) o.parent.remove(o); e.tag.material.map.dispose(); }
const RANK_RING = {};
function rankRingM(c) { return RANK_RING[c] || (RANK_RING[c] = new THREE.MeshBasicMaterial({ color: new THREE.Color(c), toneMapped: false, transparent: true, opacity: 0.9 })); }
// a name tag for a ranked player: filled with their rank color, so the top of the board is easy to spot across the floor
function rankTag(text, col, sub, rk) {
  const tex = canvasTex(512, 150, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, rk === 1 ? 'rgba(60,40,6,.95)' : 'rgba(14,12,24,.92)'); gr.addColorStop(1, 'rgba(8,8,14,.92)');
    g.fillStyle = gr; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 40); g.fill(); g.strokeStyle = col; g.lineWidth = rk === 1 ? 9 : 6; g.stroke();
    g.fillStyle = rk === 1 ? col : '#fff'; g.font = '800 50px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, 52);
    g.fillStyle = col; g.font = '700 32px Inter, Arial'; g.fillText(sub, w / 2, 110);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, toneMapped: false, transparent: true })); sp.renderOrder = 5; return sp;
}
let friendNames = new Set(), friendRingM = null;
function setPeers(list) {
  if (!scene) return;
  const seen = new Set();
  for (const p of list || []) {
    seen.add(p.id); let e = peers.get(p.id); const lk = p.look === undefined && e ? e.lk : JSON.stringify(p.look || null);
    if (!e || e.lk !== lk || e.name !== p.name || e.title !== (p.title || null) || e.rk !== (p.rk | 0) || e.mod !== !!p.mod || e.fr !== friendNames.has(p.name) || e.av.parent !== scene) {
      if (e) dropPeer(e);
      const av = avatar(p.look, { seed: p.name }); av.scale.setScalar(1.25); av.position.set(p.x, p.y || 0, p.z); av.rotation.y = p.yaw || 0; av.traverse(o => { o.castShadow = false; }); scene.add(av);
      // real players stand out from the floor guests: a gold name tag that says PLAYER and a glowing ring at their feet
      if (!peerRingM) peerRingM = new THREE.MeshBasicMaterial({ color: 0xffd34a, toneMapped: false, transparent: true, opacity: 0.85 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 8, 40), peerRingM); ring.rotation.x = Math.PI / 2; ring.position.set(p.x, (p.y || 0) + 0.04, p.z); scene.add(ring);
      // leaderboard ranks: #1 wears a gold crown tag, #2 silver, #3 bronze, the rest of the top 10 violet
      const rk = p.rk | 0, RC = rk === 1 ? '#ffcf3a' : rk === 2 ? '#dfe7f2' : rk === 3 ? '#e0915a' : rk ? '#b48cff' : '#ffd34a';
      const isFr = friendNames.has(p.name), sub = rk === 1 ? '\u265B #1 RICHEST' : rk ? '#' + rk + ' ON THE BOARD' : isFr ? 'FRIEND' : p.title ? String(p.title).toUpperCase() : 'PLAYER';
      const tag = rk ? rankTag(p.name, RC, sub, rk) : nameTag(scene, p.name, p.x, 2.6 + (p.y || 0), p.z, '#ffd34a', sub);
      if (rk) { tag.position.set(p.x, 2.6 + (p.y || 0), p.z); scene.add(tag); ring.material = rankRingM(RC); }
      tag.scale.set(rk === 1 ? 2.9 : 2.4, rk === 1 ? 0.85 : 0.7, 1); if (p.mod) addModBadge(tag);
      if (isFr && !rk) { if (!friendRingM) friendRingM = new THREE.MeshBasicMaterial({ color: 0x5fe6d6, toneMapped: false, transparent: true, opacity: 0.9 }); ring.material = friendRingM; ring.scale.setScalar(1.25); }   // friends: a bigger teal halo you can spot across the floor
      e = { av, tag, ring, lk, name: p.name, title: p.title || null, rk, mod: !!p.mod, fr: isFr }; peers.set(p.id, e);
    }
    e.tx = p.x; e.ty = p.y || 0; e.tz = p.z; e.tyaw = p.yaw || 0; e.sit = p.sit;
    // timestamped poses: keep a short history and play it back a little behind real time (see stepPeers)
    if (p.t && p.n) {
      const d = Date.now() - p.n; PEER_CLK.off = PEER_CLK.off === null ? d : Math.min(d, PEER_CLK.off + 2);
      if (!e.buf) e.buf = []; const last = e.buf[e.buf.length - 1];
      // after a pause the player stood still until just before this pose, not drifting slowly since the last one
      if (last && p.t - last.t > 300) e.buf.push(Object.assign({}, last, { t: p.t - 110 }));
      if (!last || p.t > last.t) { e.buf.push({ t: p.t, x: p.x, y: p.y || 0, z: p.z, yaw: p.yaw || 0 }); if (e.buf.length > 12) e.buf.shift(); }
    }
  }
  for (const [id, e] of peers) if (!seen.has(id)) { dropPeer(e); peers.delete(id); }
}
// Other players are drawn PEER_DELAY ms behind the server clock, between two poses we already have, so they glide at
// an even speed instead of lurching each time an update lands. If updates stall we coast on their last speed briefly.
const PEER_CLK = { off: null }, PEER_DELAY = 230;
const angLerp = (a, b, k) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * k; };
function peerPose(e, rt) {
  const b = e.buf; if (!b || b.length < 2) return null;
  if (rt <= b[0].t) return b[0];
  for (let i = b.length - 1; i > 0; i--) {
    const p0 = b[i - 1], p1 = b[i];
    if (rt >= p0.t && rt <= p1.t) {
      if ((p1.x - p0.x) ** 2 + (p1.z - p0.z) ** 2 > 64) return p1;   // a teleport (stand up, sit, respawn): jump
      const k = (rt - p0.t) / Math.max(1, p1.t - p0.t);
      return { x: p0.x + (p1.x - p0.x) * k, y: p0.y + (p1.y - p0.y) * k, z: p0.z + (p1.z - p0.z) * k, yaw: angLerp(p0.yaw, p1.yaw, k) };
    }
  }
  // newer than anything we have: coast along the last movement for up to 200ms, then hold still
  const p0 = b[b.length - 2], p1 = b[b.length - 1], span = Math.max(1, p1.t - p0.t), over = Math.min(rt - p1.t, 200);
  if (span > 600 || (p1.x - p0.x) ** 2 + (p1.z - p0.z) ** 2 > 64) return p1;
  const k = over / span; return { x: p1.x + (p1.x - p0.x) * k, y: p1.y, z: p1.z + (p1.z - p0.z) * k, yaw: p1.yaw };
}
function stepPeers(dt) {
  if (!peers.size) return;
  const k = 1 - Math.exp(-dt / 120), kq = 1 - Math.exp(-dt / 45), rt = PEER_CLK.off === null ? 0 : Date.now() - PEER_CLK.off - PEER_DELAY;
  for (const e of peers.values()) {
    const v = !e.sit, hid = v && FV && fvBlocks(e.av.position.x, e.av.position.z); e.av.visible = v && !hid; e.tag.visible = v && !bd && !hid; e.ring.visible = v && !hid; if (!v) continue;
    const a = e.av.position, q = rt && peerPose(e, rt);
    if (q) {
      // a short smoothing on top hides the small jumps when the clock estimate shifts
      if ((q.x - a.x) ** 2 + (q.z - a.z) ** 2 > 64) a.set(q.x, q.y, q.z); else { a.x += (q.x - a.x) * kq; a.z += (q.z - a.z) * kq; a.y += (q.y - a.y) * kq; }
      e.av.rotation.y = angLerp(e.av.rotation.y, q.yaw, kq);
      e.tag.position.set(a.x, 2.6 + a.y, a.z); e.ring.position.set(a.x, a.y + 0.04, a.z); continue;
    }
    const dx = e.tx - a.x, dz = e.tz - a.z;
    if (dx * dx + dz * dz > 64) a.set(e.tx, e.ty, e.tz); else { a.x += dx * k; a.z += dz * k; a.y += (e.ty - a.y) * k; }
    let dy = e.tyaw - e.av.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); e.av.rotation.y += dy * k;
    e.tag.position.set(a.x, 2.6 + a.y, a.z); e.ring.position.set(a.x, a.y + 0.04, a.z);
  }
}
// speech bubbles and waves over a player's head (peers by id, or 'me' for you)
const bubbles = [];
function peerSay(id, text, wave) {
  if (!scene) return;
  const e = id === 'me' ? (me ? { av: me } : null) : peers.get(id); if (!e) return;
  for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].av === e.av) { const b = bubbles[i]; b.sp.parent && b.sp.parent.remove(b.sp); b.sp.material.map.dispose(); bubbles.splice(i, 1); }
  const sp = nameTag(scene, text, e.av.position.x, 3.25 + e.av.position.y, e.av.position.z, '#ffffff'); sp.scale.set(2.3, 0.5, 1);
  bubbles.push({ av: e.av, sp, t0: performance.now(), wave: !!wave }); if (wave) e.av.userData.waveUntil = performance.now() + 1900;
}
function stepBubbles() {
  const now = performance.now();
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i], k = (now - b.t0) / 3500;
    if (k >= 1 || !b.av.parent) { b.sp.parent && b.sp.parent.remove(b.sp); b.sp.material.map.dispose(); bubbles.splice(i, 1); continue; }
    const p = b.av.position; b.sp.position.set(p.x, 3.25 + p.y + k * 0.3, p.z); b.sp.material.opacity = k > 0.8 ? (1 - k) / 0.2 : 1;
    
  }
}
function myPose() { if (!me) return null; return { x: +mePos.x.toFixed(2), y: +meY.toFixed(2), z: +mePos.z.toFixed(2), yaw: +me.rotation.y.toFixed(3), sit: seated || bd ? 'table' : null }; }
let meBlob = null;
function placeMe() {
  shadowDirty = 2;
  if (!scene) return;
  if (me) { scene.remove(me); me = null; } if (meTag) { scene.remove(meTag); meTag.material.map.dispose(); meTag = null; }
  me = avatar(myLook, { seed: myName }); me.scale.setScalar(1.25); me.position.copy(mePos); me.rotation.y = 0; add(me); seated = false;
  // you move every frame, so you get a soft blob shadow instead of redrawing the whole shadow map while you walk
  me.traverse(o => { o.castShadow = false; }); if (meBlob) scene.remove(meBlob); meBlob = decal(M.contact, mePos.x, mePos.z, 1.7, 1.7);
  meTag = nameTag(scene, myName, mePos.x, 2.5, mePos.z, '#e9bd55'); if (myMod) addModBadge(meTag);
}
let myMod = false;
function setMe(look, name, mod) { myLook = look || null; myName = name || 'You'; myMod = !!mod; placeMe(); needs = true; }

/* ---------------- build / camera ---------------- */
function homePose() {
  const a = innerWidth / Math.max(1, innerHeight);
  if (shopFocus && me) { const p = me.position; return a < 0.8 ? { pos: new THREE.Vector3(p.x, 2.6, p.z + 5.6), look: new THREE.Vector3(p.x, 1.15, p.z), fov: 46 } : { pos: new THREE.Vector3(p.x - 1.0, 2.4, p.z + 4.6), look: new THREE.Vector3(p.x - 1.2, 1.2, p.z), fov: 42 }; }
  if (G5ON) return a < 0.8 ? { pos: new THREE.Vector3(panX, 10, 35), look: new THREE.Vector3(panX, 1.2, 8), fov: 72 } : { pos: new THREE.Vector3(panX * 0.6, 9.5, 35), look: new THREE.Vector3(panX * 0.6, 1.5, 6), fov: 60 };
  if (a < 0.8) return { pos: new THREE.Vector3(panX, 22, 30), look: new THREE.Vector3(panX * 1.05, 0.5, -2), fov: 72 };
  return { pos: new THREE.Vector3(panX * 0.6, 19, 33), look: new THREE.Vector3(panX * 0.6, 1.2, -2.5), fov: 58 };
}
function build() {
  const tb0 = performance.now();
  G5ON = !!T.grand && v5Wanted(); setBounds5(G5ON); NAV = null; NAV1 = null; meY = 0; for (const e of peers.values()) dropPeer(e); peers.clear(); C5 = null; mat5.m = null; barSeats5 = [];
  shadowDirty = 3; ceilHidden = false; crowd = []; crowdGroup = null; obst = null; roam = null; nearObj = null; xtags = []; solids = [];
  if (scene) scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
  if (typeof TB !== 'undefined') { TB.on = false; TB.g = null; TB.tw = []; }
  picks = []; anim = []; RLW = null; rlFocusOn = false; FV = null; liveGroup = null; INST = new Map(); cardCache = new Map(); avMats.clear(); slotThemeCache.clear(); tableObjs = {}; me = null; meTag = null; wheelSpin = null; slotMats = null; dieMats = null; cardDS = null; pfx = [];
  // the big update: a brighter, cleaner, less orange look on the FELT 5 floor (Kason: "looks kinda warm/down/sad")
  if (G5ON && T.grand && !T.bright5) Object.assign(T, { bright5: true, exp: 1.42, env: 0.9, hemi: [0xf4f7ff, 0x2c2e38, 1.45], key: [0xfff8f0, 2.2], pool: 0xfff3e2 });
  scene = new THREE.Scene(); scene.background = new THREE.Color(T.bg); scene.fog = new THREE.Fog(T.fog[0], T.fog[1], T.fog[2]);
  if (!envTex) { pmrem = new THREE.PMREMGenerator(R); envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; }
  scene.environment = envTex; scene.environmentIntensity = T.env;
  R.toneMappingExposure = T.exp * 0.82 * (LAMB ? 1.25 : 1);
  scene.add(new THREE.HemisphereLight(T.hemi[0], T.hemi[1], T.hemi[2] * (lite ? 1.0 : 0.72)));
  // Lambert surfaces ignore the reflection map that lights the full look, so light mode adds that light back as a soft fill
  if (LAMB) scene.add(new THREE.AmbientLight(0xfff4e6, LITE_FILL * T.env));
  if (!lite) {
    // warm spotlights over the wheel and the poker tables: pools of light with darker floor between, like a real casino
    if (!G5ON) for (const [x, z, h, ang, pw] of [[0, -6, 15, 0.42, 900], [-18.5, 4, 17, 0.62, 1100], [18, 4, 17, 0.62, 1100], [20.7, -10.4, 15, 0.52, 700], [SHOP_X, -14.2, 12, 0.4, 320], [-24, 19, 12, 0.5, 200]]) {
      const sp = new THREE.SpotLight(T.pool, pw * (T.spot || 1) * (T.grand ? 0.55 : 1), 0, ang * (T.grand ? 1.25 : 1), 0.6, 2); sp.position.set(x, Math.min(h, ceilH() - 0.4), z + 1.5); sp.target.position.set(x, 0, z); scene.add(sp, sp.target);
    }
  }
  const key = new THREE.DirectionalLight(T.key[0], T.key[1]); key.position.set(T.sky ? -30 : 5, 40, T.sky ? -30 : 4);
  if (!lite) { key.castShadow = true; const sz = innerWidth < 700 ? 1024 : 2048, E = G5ON ? 56 : 44; key.shadow.mapSize.set(sz, sz); Object.assign(key.shadow.camera, { left: -E, right: E, top: E * 0.8, bottom: -E * 0.8, near: 1, far: 130 }); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; }
  scene.add(key);
  mats();
  if (G5ON) { build5(); mePos.set(0, 0, FRONT_Z - 4.4); roamYaw = 0; }
  else { room();
  for (const L of LAYOUT) {
    if (L.grand && !T.grand) continue;
    const info = { kind: 'table', game: L.game, slot: L.slot, label: L.label, num: L.num };
    const o = L.game === 'poker' ? pokerTable(L.x, L.z, Object.assign(info, { label: 'FELT  ·  ' + L.num })) : L.game === 'blackjack' ? bjTable(L.x, L.z, info) : L.game === 'inbetween' ? ibTable(L.x, L.z, info) : L.game === 'roulette' ? rouletteTable(L.x, L.z, info) : L.game === 'craps' ? crapsTable(L.x, L.z, info) : slotBank(L.x, L.z, 4, info, L.ry || 0);
    o.userData.label = L.label; tableObjs[L.game + L.slot] = o;
    // a dealer behind each table
    if (o.userData.dealer) { const [dx, dz] = o.userData.dealer, w = new THREE.Vector3(dx, 0, dz).applyMatrix4(o.userData.P), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.set(w.x, 0, w.z); d.scale.setScalar(1.05); add(d); }
  }
  grandWheel(0, -6);
  if (T.grand) grandFloor();
  floorZones(); waterWall(); lounge(T.grand ? -25.5 : -24, 19); cashier(T.grand ? 26.5 : 24, 20.5); aisleDecor();
  if (T.grand) { pokerRoomWalls(); pitPodium(18, 4); wayfinding(); inviteKiosk(8.6, 21.2); for (const L of LAYOUT) if (L.num && tableObjs[L.game + L.slot]) tableSign(tableObjs[L.game + L.slot], L.num, L.game); }
  boutique(SHOP_X, -14.2);
  doorway(scene, CLASSIC_X, BACK_Z, { kind: 'classic' }, 'CLASSIC FELT', 'Casual · free chips · room codes', '#4fe08a', 'classic');
  }
  flushInst();
  for (const o of picks) if (['table', 'shop', 'classic', 'bar', 'darts', 'leaders', 'axe', 'archery', 'private', 'seat'].includes(o.userData.kind)) mergeStatic(o);
  { const pgs = []; for (const o of picks) o.traverse(c => { if (c.userData.propCards) pgs.push(c); }); for (const g of pgs) mergeStatic(g); }
  // the room itself (walls, floor trim, pillars, lamps, decals) never moves: fold its loose parts into a few big meshes
  { const st = new THREE.Group(); st.userData.statics = true; const loose = scene.children.filter(o => o.isMesh && !o.isInstancedMesh && !o.userData.dyn && !o.renderOrder && o !== me && !Array.isArray(o.material) && !picks.includes(o));
    for (const o of loose) { scene.remove(o); st.add(o); } scene.add(st); mergeStatic(st); }
  if (G5ON) envCapture5();   // the casino reflects itself (graphics pass)
  home = homePose(); cam.fov = home.fov; cam.updateProjectionMatrix(); cam.position.copy(home.pos); lookNow.copy(home.look); cam.lookAt(lookNow);
  if (!lite) { composer = new EffectComposer(R); composer.addPass(new RenderPass(scene, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), T.bloom[0], T.bloom[1], T.bloom[2]); composer.addPass(bloom); composer.addPass(new OutputPass()); }
  else composer = null;
  setLive(pendingLive || liveData || {}); placeMe(); if (G5ON) { crowd5Init(); setCrowd5(crowdWant5); } else syncCrowd(); needs = true;
  // compile every shader the floor uses now (in the background where the browser can), instead of hitching the first
  // time you turn toward something new
  PF.build = Math.round(performance.now() - tb0);
  try { const sc = scene; if (R.compileAsync) R.compileAsync(scene, cam).catch(() => {}); else if (sc) R.compile(scene, cam); } catch (e) {}
}

/* ---------------- interaction ---------------- */
function pickAt(cx, cy) {
  const r = R.domElement.getBoundingClientRect();
  ptr.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, cam);
  const hits = ray.intersectObjects(picks, true);
  for (const h of hits) { let o = h.object; while (o && !picks.includes(o)) o = o.parent; if (o) return o; }
  return null;
}
function setHover(o) {
  if (hoverObj === o) return;
  if (hoverObj && hoverObj.userData.ring) hoverObj.userData.ring.material.opacity = 0;
  hoverObj = o; if (o && o.userData.ring) o.userData.ring.material.opacity = 0.85;
  R.domElement.style.cursor = o ? 'pointer' : 'grab';
  if (opts.onHover) opts.onHover(o ? pub(o.userData) : null);
  needs = true;
}
const pub = ud => { const o = {}; for (const k of ['kind', 'game', 'slot', 'code', 'stakes', 'host', 'label', 'i', 'hi', 'num', 'taken', 'lvl', 'boA', 'term', 'portal']) if (ud[k] !== undefined) o[k] = ud[k]; if (ud.seats) o.nseat = ud.seats.length; return o; };
// where your character stands to use something, and the path there (along the aisles so it doesn't walk through tables)
// quick travel: the usual standing spot, unless it (or the camera 4 m behind it) is boxed in; then try the other three sides
function goStand(o) {
  const d0 = standPoint(o); if (!G5ON) return d0;
  const p = new THREE.Vector3(); o.getWorldPosition(p); const lv = d0.y > 1 ? 1 : 0, ox = d0.x - p.x, oz = d0.z - p.z, L = Math.hypot(ox, oz) || 1;
  const clear = (x, z) => { const [rx, rz] = resolve(x, z, lv); return Math.hypot(rx - x, rz - z) < 0.02 && x > -WALL_X + 0.8 && x < WALL_X - 0.8 && z > WALL_Z + 0.8 && z < FRONT_Z - 0.6; };
  const rc = new THREE.Raycaster(), a = new THREE.Vector3(), b = new THREE.Vector3(), mine = o2 => { while (o2) { if (o2 === me || o2 === o) return true; o2 = o2.parent; } return false; };
  const seen = (x, z, ux, uz) => { // nothing between your head and where the camera will sit, nor right in front of the camera
    for (const [sd, hy] of [[-0.7, 1.6], [0, 1.6], [0.7, 1.6], [0, 0.9], [-1.2, 2.2], [1.2, 2.2]]) { a.set(x, d0.y + hy, z); b.set(x + ux * 4.1 + uz * sd, d0.y + 3, z + uz * 4.1 - ux * sd); const dir = b.clone().sub(a), len = dir.length() + 1.0; rc.set(a, dir.normalize()); rc.far = len;
      const hs = []; scene.traverseVisible(q => { if (q.isMesh && !q.isSprite) try { rc.intersectObject(q, false, hs); } catch (e) {} }); const h = hs.find(h => { let q = h.object, v = true; while (q) { if (!q.visible) v = false; q = q.parent; } return v && !h.object.isSprite && !h.object.isPoints && !mine(h.object); }); if (h) return false; }
    return true; };
  const cands = []; for (const k of [1, 1.35, 0.8, 1.7]) for (const [cx, cz] of [[ox, oz], [-oz, ox], [oz, -ox], [-ox, -oz]]) cands.push([cx * k, cz * k]);
  for (const [cx, cz] of cands) { const x = p.x + cx, z = p.z + cz; if (clear(x, z) && seen(x, z, cx / Math.hypot(cx, cz), cz / Math.hypot(cx, cz))) return new THREE.Vector3(x, d0.y, z); }
  for (const [cx, cz] of cands) { const x = p.x + cx, z = p.z + cz; if (clear(x, z)) return new THREE.Vector3(x, d0.y, z); }
  return d0;
}
function standPoint(o) {
  const ud = o.userData, p = new THREE.Vector3(); o.getWorldPosition(p);
  const k = ud.kind === 'table' ? ud.game : ud.kind, s = ud.stand || STAND[k] || [0, 3];
  if (ud.game === 'slots' && o.rotation.y) { const a = o.rotation.y; return new THREE.Vector3(p.x + s[0] * Math.cos(a) + s[1] * Math.sin(a), 0, p.z - s[0] * Math.sin(a) + s[1] * Math.cos(a)); }
  return new THREE.Vector3(p.x + s[0], ud.lvl ? UP5 : 0, p.z + s[1]);
}
function pathFrom(cur, dst) {
  const pts = [cur.clone()], aisleZ = WALK_Z;
  if (dst.z < 13 && Math.abs(cur.x - dst.x) > 0.5) {
    const ax = dst.x < 0 ? -AISLE : AISLE, back = dst.z < -9 ? BACKWAY : dst.z;
    if (cur.z < 13) pts.push(new THREE.Vector3(cur.x, 0, aisleZ));
    pts.push(new THREE.Vector3(ax, 0, aisleZ));
    pts.push(new THREE.Vector3(ax, 0, back)); pts.push(new THREE.Vector3(dst.x, 0, back));
  } else if (cur.z < 13 && dst.z >= 13) { pts.push(new THREE.Vector3(cur.x, 0, aisleZ)); }
  pts.push(dst.clone());
  return pts;
}
// the poker room has walls: walks in and out go through its doorway
const inPokerRoom = p => T.grand && p.x < -6.9 && p.x > -30.5 && p.z > -5.9 && p.z < 13.75;
function pathTo(dst) {
  if (G5ON) { const from = new THREE.Vector3(mePos.x, meY, mePos.z), p = navPath2(from, dst); if (p && p.length > 1) return p; return [from, dst.clone()]; }
  const V = (x, z) => new THREE.Vector3(x, 0, z), IN = -8.4, OUT = -5.0, DZ = 4.2;
  let pts;
  const a = inPokerRoom(mePos), b = inPokerRoom(dst);
  if (a && b) pts = [mePos.clone(), V(IN, mePos.z), V(IN, dst.z), dst.clone()];
  else if (a) pts = [mePos.clone(), V(IN, mePos.z), V(IN, DZ)].concat(pathFrom(V(OUT, DZ), dst));
  else if (b) pts = pathFrom(mePos, V(OUT, DZ)).concat([V(IN, DZ), V(IN, dst.z), dst.clone()]);
  else pts = pathFrom(mePos, dst);
  // drop tiny steps (always keep a start and an end)
  const out = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 0.05);
  if (out.length < 2) out.push(dst.clone());
  return out;
}
function travel(o) {
  unlockMouse(); if (roam) endRoam(); if (G5ON) pkDrop();
  const ud = o.userData, dst = standPoint(o), path = pathTo(dst);
  let len = 0; for (let i = 1; i < path.length; i++) len += path[i].distanceTo(path[i - 1]);
  const dur = lite ? Math.min(1100, 400 + len * 18) : Math.min(2000, 700 + len * 28);
  const p = new THREE.Vector3(); o.getWorldPosition(p);
  const isDoor = ud.kind === 'door' || ud.kind === 'private' || ud.kind === 'classic';
  const lookAt = ud.kind === 'wheel' ? new THREE.Vector3(p.x, 5.2, p.z) : isDoor ? new THREE.Vector3(p.x, 2.4, p.z) : new THREE.Vector3(p.x, ud.kind === 'shop' ? 1.8 : 1.0, p.z + 0.2);
  const toPos = ud.kind === 'wheel' ? new THREE.Vector3(p.x + 14 * Math.sin(o.rotation.y), 5.0, p.z + 14 * Math.cos(o.rotation.y)) : isDoor ? new THREE.Vector3(p.x, 3.2, p.z + 8.5) : new THREE.Vector3(lookAt.x, ud.game === 'slots' ? 3.6 : 4.6, lookAt.z + (ud.game === 'slots' ? 7.5 : 7.2));
  if (ud.kind === 'shop' && ud.store) { lookAt.set(p.x + 3, 2.6, p.z); toPos.set(p.x + 15.5, 3.6, p.z + 1.2); }   // the Boutique storefront faces +x
  if (ud.kind === 'kart') { const ry = (typeof KT_DOOR !== 'undefined') ? KT_DOOR.ry : Math.PI / 2, fx = Math.sin(ry), fz = Math.cos(ry); lookAt.set(p.x, 3.6, p.z); toPos.set(p.x + fx * 13 - fz * 1.5, 3.2, p.z + fz * 13 + fx * 1.5); }   // the Speedway gate, from the floor in front of it
  if (ud.kind === 'hrlift') { lookAt.set(p.x, 2.4, p.z); toPos.set(p.x - 9 * (Math.sign(p.x) || 1), 3.4, p.z + 1.5); }   // the High Roller lift doors on the left wall: the camera stands in the room
  if (G5ON && ud.kind === 'gifts') { toPos.set(TREE5.x + 10.5, 4.4, TREE5.z + 1.2); lookAt.set(TREE5.x + 2.8, 2.0, TREE5.z); }
  if (G5ON && (ud.kind === 'axe' || ud.kind === 'archery')) { const lx = p.x + (ud.kind === 'axe' ? -4.75 : 4.75); lookAt.set(lx, UP5 + 1.6, p.z); toPos.set(lx, UP5 + 2.8, p.z + 8.8); }
  if (G5ON && ud.kind === 'leaders') { lookAt.set(LOUNGE5.x - 0.2, 4.1, LOUNGE5.z); toPos.set(LOUNGE5.x - 11.5, 3.4, LOUNGE5.z); }
  if (G5ON && ud.kind === 'darts' && !ud.lvl) { lookAt.set(DARTS5.x - 0.2, 1.7, DARTS5.z); toPos.set(DARTS5.x - 9.4, 3.7, DARTS5.z + 0.4); }
  if (ud.kind === 'seat') { const f = new THREE.Vector3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)); lookAt.set(p.x + f.x * 3, 1.1, p.z + f.z * 3); toPos.set(p.x - f.x * 2.6, 3.0, p.z - f.z * 2.6); }
  // upstairs things: the camera rises with them (the ranges already count the balcony height)
  if (ud.lvl && ud.kind !== 'axe' && ud.kind !== 'archery') { lookAt.y += UP5; toPos.y += UP5; }
  if (G5ON && ud.kind === 'bar') { const st = barSeatFor(dst); if (st) { lookAt.set(BAR5.x, 1.6, BAR5.z); toPos.set(st.x + (st.x - BAR5.x) * 0.55, 2.9, st.z + (st.z - BAR5.z) * 0.55); } }
  let sit = null;
  if (G5ON && ud.kind === 'bar') { const st = barSeatFor(dst); if (st) sit = { bar: st }; }
  if (ud.kind === 'seat' && ud.spots) { const sp = ud.spots.slice().sort((a, b) => Math.hypot(a.x - dst.x, a.z - dst.z) - Math.hypot(b.x - dst.x, b.z - dst.z)); sit = { sofa: sp[Math.floor(Math.random() * Math.min(2, sp.length))], y: ud.lvl ? UP5 : 0 }; }
  if (ud.kind === 'table' && ud.seats) {
    const taken = ud.taken || 0, P = ud.P, free = ud.seats.slice(taken).map(([sx, sz]) => ({ sx, sz, w: new THREE.Vector3(sx, 0, sz).applyMatrix4(P) }));
    free.sort((a, b) => a.w.z - b.w.z); sit = free[0] || null;
  }
  standUp(); lastStand = dst.clone();
  walk = { t0: performance.now(), dur, path, len, sit };
  camAnim = { t0: performance.now(), dur: dur + 150, fromP: cam.position.clone(), toP: toPos, fromL: lookNow.clone(), toL: lookAt, fromF: cam.fov, toF: ud.kind === 'wheel' ? 52 : 50, done: () => { if (opts.onPick) opts.onPick(pub(ud)); } };
}
let seated = false, lastStand = null, meY = 0;
function sitDown(s) {
  if (!me) return; seated = true;
  if (s.bar) { const st = s.bar; me.position.set(st.x, 0.86, st.z); me.scale.setScalar(1.1); me.rotation.y = st.ry; rigState(me, 'bar'); mePos.set(st.x, 0, st.z); if (meTag) meTag.position.set(st.x, 2.6, st.z); barSit5(st); return; }
  if (s.sofa) { const sp = s.sofa; me.position.set(sp.x, s.y + 0.8, sp.z); me.scale.setScalar(1.1); me.rotation.y = sp.face; rigState(me, 'cards'); mePos.set(sp.x, 0, sp.z); meY = s.y; if (meTag) meTag.position.set(sp.x, s.y + 2.6, sp.z); if (typeof sofaSit5 === 'function') sofaSit5(sp); return; }
  me.position.set(s.w.x, s.w.y + 0.98, s.w.z); me.scale.setScalar(0.95); me.rotation.y = Math.atan2(-s.sx, -s.sz); rigState(me, 'cards');
  mePos.set(s.w.x, 0, s.w.z); if (meTag) meTag.position.set(s.w.x, 2.55, s.w.z);
}
function standUp() {
  if (!me || !seated) return; seated = false;
  me.scale.setScalar(1.25); me.position.y = meY; rigState(me, 'stand');
}
/* ---------------- open-world walking (WASD / arrows / touch stick) ---------------- */
const keys = {}, stick = { x: 0, y: 0 };
let flyOn = false;   // moderators only (the UI turns it on for admin accounts): no walls, Space up, Shift down
let solids = [], roam = null, roamYaw = 0, roamPitch = 0, roamZoom = 1, obst = null, nearObj = null;
function obstacles() {
  // a box (or a circle for round things) per thing you can bump into, sized tight to its footprint
  if (obst) return obst; obst = [];
  const b = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
  for (const o of picks) { b.setFromObject(o); b.getCenter(c); b.getSize(sz); const k = o.userData.kind; if (k === 'door' || k === 'private' || k === 'classic' || k === 'kart' || o.userData.store) continue;   // the Boutique storefront brings its own solids
    if (k === 'gifts' || k === 'darts' || k === 'leaders' || k === 'axe' || k === 'archery' || k === 'seat') continue;
    if (k === 'bar') { obst.push({ x: c.x, z: c.z, r: BAR5.r + 1.15 }); continue; }
    if (k === 'wheel') obst.push({ x: c.x, z: c.z, r: Math.min(5.2, Math.max(sz.x, sz.z) * 0.42) + 0.2 });
    else obst.push({ x: c.x, z: c.z, rx: Math.max(0.3, sz.x / 2 - 0.15), rz: Math.max(0.3, sz.z / 2 - 0.15), box: true, lvl: o.userData.lvl || 0 }); }
  for (const b of solids) obst.push(b.r ? Object.assign({}, b) : Object.assign({ box: true }, b));
  return obst;
}
const ME_R = 0.38;
// push a point out of everything it overlaps (also gets you out if you somehow ended up inside)
function resolve(nx, nz, lv, mine) {
  lv = lv || 0;
  // on a staircase: stay between the balustrades, so you never reach the top pressed into a rail post
  if (lv === 's' && G5ON) { const st = stairAt5(nx, nz); if (st) nz = Math.max(st.z0 + ME_R, Math.min(st.z1 - ME_R, nz)); }
  for (let pass = 0; pass < 3; pass++) for (const o of obstacles()) {
    const ol = o.lvl || 0; if (lv === 's' || (ol !== lv && ol !== 2) || (mine && o.pk)) continue;   // (the parkour course handles its own sides for you)
    if (o.box) {
      const px = Math.max(o.x - o.rx, Math.min(o.x + o.rx, nx)), pz = Math.max(o.z - o.rz, Math.min(o.z + o.rz, nz)), dx = nx - px, dz = nz - pz, dd = Math.hypot(dx, dz);
      if (dd >= ME_R) continue;
      if (dd > 1e-4) { nx = px + dx / dd * ME_R; nz = pz + dz / dd * ME_R; continue; }
      // inside the box: leave by the nearest side
      const l = nx - (o.x - o.rx), r = (o.x + o.rx) - nx, f = nz - (o.z - o.rz), bk = (o.z + o.rz) - nz, m = Math.min(l, r, f, bk);
      if (m === l) nx = o.x - o.rx - ME_R; else if (m === r) nx = o.x + o.rx + ME_R; else if (m === f) nz = o.z - o.rz - ME_R; else nz = o.z + o.rz + ME_R;
    } else { const dx = nx - o.x, dz = nz - o.z, dd = Math.hypot(dx, dz), rr = o.r + ME_R - 0.2; if (dd < rr) { nx = o.x + dx / (dd || 1) * rr; nz = o.z + (dd ? dz / dd : 1) * rr; } }
  }
  return clampU(nx, nz);
}
// walkable areas outside the main hall (G5: the Sky Run terrace and its doorway); a point is pulled into whichever area is nearest
const ANNEX = [];
function clampU(x, z) {
  let bx = Math.max(-WALL_X + 1, Math.min(WALL_X - 1, x)), bz = Math.max(WALL_Z + 1.2, Math.min(FRONT_Z - 1, z)), bd = (bx - x) ** 2 + (bz - z) ** 2;
  if (bd > 0) for (const a of ANNEX) { const cx = Math.max(a.x0, Math.min(a.x1, x)), cz = Math.max(a.z0, Math.min(a.z1, z)), d = (cx - x) ** 2 + (cz - z) ** 2; if (d < bd) { bd = d; bx = cx; bz = cz; } }
  return [bx, bz];
}
function inputDir() {
  let x = (keys.d ? 1 : 0) - (keys.a ? 1 : 0), z = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0), tx = (keys.arrowright ? 1 : 0) - (keys.arrowleft ? 1 : 0);
  // the touch stick turns with sideways motion and walks with up / down
  if (Math.abs(stick.x) + Math.abs(stick.y) > 0.08) { tx = stick.x; z = stick.y; x = 0; }
  const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
  return { x, z, tx, l: Math.min(1, l) };
}
function roamStep(t, dt) {
  const d = inputDir();
  if (d.l < 0.01 && Math.abs(d.tx) < 0.01 && !roam && !pkJump && !(flyOn && (keys[' '] || keys.shift))) return false;
  if (!me || bd || shopFocus || (camAnim && !camAnim.home) || walk || wheelSpin || camHeld) return false;
  if (!roam) { roam = { cam: cam.position.clone(), look: lookNow.clone() }; MV.cy = null; MV.vx = MV.vz = 0; if (seated) { standUp(); if (lastStand) { mePos.copy(lastStand); } } camAnim = null; unstick(); }
  const sec = Math.min(0.05, dt / 1000);
  if (flyOn) { const up = (keys[' '] ? 1 : 0) - (keys.shift ? 1 : 0); if (up) meY = Math.max(0, Math.min(14, meY + up * 6 * sec)); me.position.y = meY; }
  // W / S walk, A / D step sideways, the mouse (or arrow keys) turns you.
  // Speed eases in (~0.1s) and out (~0.08s) instead of snapping, so starts, stops and direction changes feel smooth.
  MV.turn += (d.tx * 2.4 - MV.turn) * (1 - Math.exp(-dt / (Math.abs(d.tx) > 0.01 ? 90 : 60)));
  if (Math.abs(MV.turn) > 0.001) roamYaw -= MV.turn * sec;
  { const cy = Math.cos(roamYaw), sy = Math.sin(roamYaw), tvx = (d.z * sy + d.x * cy) * 7.5, tvz = (d.z * cy - d.x * sy) * 7.5;
    const k = 1 - Math.exp(-dt / (d.l > 0.01 ? 105 : 80)); MV.vx += (tvx - MV.vx) * k; MV.vz += (tvz - MV.vz) * k;
    if (d.l < 0.01 && MV.vx * MV.vx + MV.vz * MV.vz < 0.01) MV.vx = MV.vz = 0; }
  const spd = Math.hypot(MV.vx, MV.vz);
  if (spd > 0.05) {
    const vx = MV.vx * sec, vz = MV.vz * sec;
    let [nx, nz] = flyOn ? [mePos.x + vx * 2, mePos.z + vz * 2] : resolve(mePos.x + vx, mePos.z + vz, lvl5(meY), true);
    if (flyOn) {}
    else if (G5ON && pkWant(nx, nz)) [nx, nz] = pkMove(nx, nz, sec);   // jumping, falling, or on the Sky Run
    else if (G5ON) {   // stairs and the balcony: only move where there's a floor within a step of where you are
      let y = surf5(nx, nz, meY);
      if (y == null) { y = surf5(nx, mePos.z, meY); if (y != null) nz = mePos.z; else { y = surf5(mePos.x, nz, meY); if (y != null) nx = mePos.x; else { nx = mePos.x; nz = mePos.z; y = meY; } } }
      meY = y;
    }
    // blocked by a wall or table: drop the speed into it so you don't keep pushing at full speed when it ends
    if (Math.abs(nx - mePos.x) < Math.abs(vx) * 0.3) MV.vx *= 0.5; if (Math.abs(nz - mePos.z) < Math.abs(vz) * 0.3) MV.vz *= 0.5;
    const moved = Math.hypot(nx - mePos.x, nz - mePos.z); mePos.set(nx, 0, nz);
    void moved; me.position.set(mePos.x, meY, mePos.z);   // the walk cycle in people.js does the bobbing
    roam.face = d.l < 0.01 && spd < 2 ? null : Math.atan2(MV.vx, MV.vz);   // face where you walk, backwards and sideways too (Kason: backpedaling looked wrong)
  } else if (!flyOn && G5ON && pkWant(mePos.x, mePos.z)) { pkMove(mePos.x, mePos.z, sec); me.position.set(mePos.x, meY, mePos.z); roam.face = null; }
  else { me.position.y = meY + (me.position.y - meY) * 0.8; roam.face = null; }
  { let dr = (roam && roam.face != null ? roam.face : roamYaw + Math.PI) - me.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; me.rotation.y += dr * (1 - Math.exp(-dt / 60)); }
  if (meTag) meTag.position.set(mePos.x, 2.5 + me.position.y, mePos.z);
  // follow camera: behind and above, turned by roamYaw
  // drag to orbit and tilt, scroll or pinch to zoom
  // close over-the-shoulder framing (Kason: the old 6.6m follow view was way too zoomed out); scroll still pulls back
  const tall = innerWidth / Math.max(1, innerHeight) < 0.8, dist = (tall ? 5.4 : 4.4) * roamZoom, fov = tall ? 68 : 58;
  const el = 0.36 + roamPitch, hgt = 1.4 + Math.sin(el) * dist, flat = Math.cos(el) * dist;
  // the camera swings around a smoothed point at your feet with a smoothed yaw: turning orbits cleanly instead of the
  // camera cutting across the circle, and walking doesn't jolt it
  if (MV.cy == null) { MV.cy = roamYaw; MV.px = mePos.x; MV.pz = mePos.z; MV.py = meY; }
  { let dy = roamYaw - MV.cy; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); MV.cy += dy * (1 - Math.exp(-dt / (locked() ? 22 : 45)));
    const kp = 1 - Math.exp(-dt / 70); MV.px += (mePos.x - MV.px) * kp; MV.pz += (mePos.z - MV.pz) * kp; MV.py += (meY - MV.py) * (1 - Math.exp(-dt / 120));
    if ((mePos.x - MV.px) ** 2 + (mePos.z - MV.pz) ** 2 > 36) { MV.px = mePos.x; MV.pz = mePos.z; MV.py = meY; } }
  const cyaw = MV.cy, off = new THREE.Vector3(Math.sin(cyaw) * flat, hgt + MV.py, Math.cos(cyaw) * flat), want = new THREE.Vector3(MV.px, 0, MV.pz).add(off);
  // never let the follow camera leave the room (that's how you'd see through a wall)
  const ann = (MV.px < -WALL_X + 0.3 || MV.px > WALL_X - 0.3) && ANNEX.find(a => a.cam && MV.px >= a.x0 - 0.8 && MV.px <= a.x1 + 0.8 && MV.pz >= a.z0 - 0.8 && MV.pz <= a.z1 + 0.8);
  if (ann) { const c = ann.cam; want.x = Math.max(c.x0, Math.min(c.x1, want.x)); want.z = Math.max(c.z0, Math.min(c.z1, want.z)); want.y = Math.min(c.ceil, want.y); }
  else { want.x = Math.max(-WALL_X + 0.5, Math.min(WALL_X - 0.5, want.x)); want.z = Math.max(WALL_Z + 0.5, Math.min(FRONT_Z + 0.2, want.z)); want.y = Math.min(ceilH() - 1.1, want.y); }
  if (G5ON && inMezz5(want.x, want.z)) { if (meY < UP5 - 0.6) want.y = Math.min(want.y, UP5 - 0.9); else want.y = Math.max(want.y, UP5 + 1.0); }
  const kc = 1 - Math.exp(-dt / 55), kw = 1 - Math.exp(-dt / 30);   // walls/ceiling clamps can jump, so keep a light smoothing on top
  cam.position.lerp(want, kw); lookNow.set(MV.px - Math.sin(cyaw) * 4, MV.py + 1.6 + roamPitch * 1.5, MV.pz - Math.cos(cyaw) * 4);
  if (Math.abs(cam.fov - fov) > 0.1) { cam.fov += (fov - cam.fov) * kc; cam.updateProjectionMatrix(); }
  cam.lookAt(lookNow);
  // what's close enough to play?
  let best = null, bdist = 1e9; const v = new THREE.Vector3();
  const bb = new THREE.Box3(), cc = new THREE.Vector3(), ss = new THREE.Vector3();
  for (const o of picks) {
    if (!o.userData._fp) { bb.setFromObject(o); bb.getCenter(cc); bb.getSize(ss); o.userData._fp = { x: cc.x, z: cc.z, rx: ss.x / 2, rz: ss.z / 2 }; }
    if (G5ON && (o.userData.lvl || 0) !== (meY > UP5 - 0.6 ? 1 : 0)) continue;
    const f = o.userData._fp, ex = Math.max(0, Math.abs(mePos.x - f.x) - f.rx), ez = Math.max(0, Math.abs(mePos.z - f.z) - f.rz), dd = Math.hypot(ex, ez);
    // prefer what you're facing when two things are close
    const tx = f.x - mePos.x, tz = f.z - mePos.z, tl = Math.hypot(tx, tz) || 1, face = (-Math.sin(roamYaw) * tx - Math.cos(roamYaw) * tz) / tl, sc = dd + (1 - face) * 0.6;
    if (dd < 1.8 && sc < bdist) { bdist = sc; best = o; }
  }
  const nb = best;
  if (nb !== nearObj) { nearObj = nb; setHover(nb); if (opts.onNear) opts.onNear(nb ? pub(nb.userData) : null); }
  return true;
}
function unstick() { if (!me) return; if (G5ON && pkHold()) return; if (G5ON && surf5(mePos.x, mePos.z, meY) == null) meY = 0; let [x, z] = resolve(mePos.x, mePos.z, lvl5(meY)); if (G5ON && surf5(x, z, meY) == null) { meY = 0; [x, z] = resolve(mePos.x, mePos.z, 0); } if (G5ON) meY = surf5(x, z, meY) || 0; mePos.set(x, 0, z); me.position.x = x; me.position.z = z; me.position.y = meY; }
const MV = { vx: 0, vz: 0, turn: 0, stride: 0, cy: null, px: 0, pz: 0, py: 0 };   // smoothed walking and camera state
function startRoam() { if (roam || !me) return; MV.vx = MV.vz = MV.turn = 0; MV.cy = null; roam = { t: performance.now() }; unstick(); me.rotation.y = roamYaw + Math.PI; if (opts.onRoam) opts.onRoam(true); }
function useNear() { if (roam && nearObj && !walk && !camAnim) { const o = nearObj; endRoam(); travel(o); return true; } return false; }
function endRoam() { unlockMouse(); const was = !!roam; roam = null; if (nearObj) { nearObj = null; if (opts.onNear) opts.onNear(null); } if (was && opts.onRoam) opts.onRoam(false); }
function onKey(e) {
  if (!mounted || !mounted.isConnected || bd) return;
  const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable)) return;
  const k = (e.key || '').toLowerCase(); const down = e.type === 'keydown';
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys[k] = down; if (down && opts.onRoam && !roam) opts.onRoam(true); e.preventDefault(); }
  if (down && (k === 'e' || k === 'enter') && roam) { if (useNear()) e.preventDefault(); }
  if (flyOn && (k === ' ' || k === 'shift')) { keys[k] = down; if (down && opts.onRoam && !roam) opts.onRoam(true); e.preventDefault(); return; }
  if (k === ' ' && G5ON && me && !e.repeat) { if (down) { pkJumpNow(); if (opts.onRoam && !roam) opts.onRoam(true); } e.preventDefault(); }   // Space jumps
  if (k === ' ' && !G5ON && down && roam) { if (useNear()) e.preventDefault(); }
  if (down && k === 'c' && G5ON && !e.repeat) pkBack();
  if (down && k === 'f' && !e.repeat) { const r = useProp(); if (r && opts.onProp) opts.onProp(r); }
  if (down && k === 'g' && !e.repeat && opts.onPrankKey) opts.onPrankKey();
  if (down && k === 'v' && !e.repeat && opts.onCeleKey) opts.onCeleKey();
  if (down && k === 'q') roamYaw += 0.35; if (down && k === 'r') roamYaw -= 0.35;
  if (down && k === 'escape' && roam && performance.now() - unlockedAt > 400) { endRoam(); goHome(); }
}
function setStick(x, y) { stick.x = x; stick.y = y; if ((x || y) && opts.onRoam && !roam) opts.onRoam(true); }

/* ---------------- the crowd: guests who walk the floor (more when few real players are on) ---------------- */
const GUEST_NAMES = ['Ace', 'Belle', 'Chip', 'Deuce', 'Echo', 'Flo', 'Grit', 'Hex', 'Ivy', 'Jett', 'Kit', 'Lux', 'Max', 'Nova', 'Ozzy', 'Pip'];
let crowd = [], crowdWant = 0, crowdGroup = null, barStools = [], bartender = null;
function crowdSpots() {
  // places a guest might stroll to: in front of slots, the wheel, the bar, the cashier, the tree, the poker room host, the pit rail
  const sp = [[0, 2.2], [-3.2, -1.5], [3.2, -1.5], [0, 19], [-4.5, 15.3], [4.5, 15.3], [-14, 15.3], [14, 15.3], [-24, 15.2], [24, 15.2], [0, -11.7], [-8, -11.7], [8, -11.7], [-25.5, 15.8], [26.5, 17.6], [-8.4, 2.2], [-8.4, 11], [9, 10.5], [27, 10.5], [-29, 4], [29, 6]];
  for (const o of picks) if (o.userData.game === 'slots') { const d = standPoint(o); sp.push([d.x, d.z]); }
  return sp.filter(([x, z]) => { const [rx, rz] = resolve(x, z); return Math.hypot(rx - x, rz - z) < 0.05; });
}
function crowdPath(a, b) {
  const save = mePos.clone(); mePos.copy(a); const p = pathTo(b); mePos.copy(save); return p;
}
let crowdWant5 = 60;
function setCrowd(n) { if (G5ON) { crowdWant5 = Math.max(0, Math.min(C5_MAX, n | 0)); setCrowd5(crowdWant5); return; } crowdWant = Math.max(0, Math.min(14, n | 0)); syncCrowd(); }
function syncCrowd() {
  if (!scene || !T.grand) return;
  if (!crowdGroup || crowdGroup.parent !== scene) { crowdGroup = new THREE.Group(); add(crowdGroup); crowd = []; }
  const spots = crowd.spots || (crowd.spots = crowdSpots());
  while (crowd.length < crowdWant) {
    const used = crowd.map(c => c.name), name = GUEST_NAMES.find(n => !used.includes(n)) || ('Guest' + crowd.length);
    const av = avatar(dressFor(name), { seed: name }); av.scale.setScalar(1.15);
    const s0 = spots[(crowd.length * 7 + 3) % spots.length], pos = new THREE.Vector3(s0[0], 0, s0[1]);
    av.position.copy(pos); crowdGroup.add(av);
    const tag = nameTag(crowdGroup, name, pos.x, 2.4, pos.z, '#c9c3b4'); tag.scale.multiplyScalar(0.7);
    crowd.push({ name, av, tag, pos, path: null, k: 1, wait: 1000 + Math.random() * 5000, face: null, ph: Math.random() * 6 });
  }
  while (crowd.length > crowdWant) { const c = crowd.pop(); if (c.sit) c.sit.by = null; if (c.bar) c.bar.by = null; crowdGroup.remove(c.av); crowdGroup.remove(c.tag); }
  crowd.spots = spots; shadowDirty = 2; needs = true;
}
function stepCrowd(t, dt) {
  if (!crowd.length) return;
  const sec = Math.min(0.05, dt / 1000), spots = crowd.spots;
  for (const c of crowd) {
    if (!c.path) {
      c.wait -= dt;
      if (c.sit) { if (c.wait <= 0) { c.sit.by = null; c.sit = null; c.av.position.set(c.pos.x, 0, c.pos.z); rigState(c.av, 'stand'); c.wait = 1500; } continue; }
      c.av.position.y *= 0.8;
      if (c.face != null) { let dr = c.face - c.av.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; c.av.rotation.y += dr * 0.08; }
      if (c.wait <= 0 && T.grand && Math.random() < 0.3) {
        const st = barStools.filter(b => !b.by)[Math.floor(Math.random() * 6)];
        if (st) { const [rx, rz] = resolve(st.x, Math.min(st.z, FRONT_Z - 0.3)), to = new THREE.Vector3(rx, 0, rz);
          if (to.distanceTo(c.pos) > 0.5) { c.path = crowdPath(c.pos, to); c.k = 1; c.bar = st; st.by = c; continue; } }
      }
      if (c.wait <= 0) { const s = spots[Math.floor(Math.random() * spots.length)], to = new THREE.Vector3(s[0], 0, s[1]); if (to.distanceTo(c.pos) > 2) { c.path = crowdPath(c.pos, to); c.k = 1; } else c.wait = 2000; }
      continue;
    }
    const tgt = c.path[c.k];
    if (!tgt && c.bar) { const st = c.bar; c.bar = null; c.path = null; c.sit = st; c.av.position.set(st.x, 0.86, st.z); rigState(c.av, 'bar'); c.av.rotation.y = st.a + Math.PI; c.wait = 9000 + Math.random() * 15000; c.tag.position.set(st.x, 2.75, st.z); continue; }
    if (!tgt) { c.path = null; c.wait = 3000 + Math.random() * 9000; c.face = c.av.rotation.y + (Math.random() - 0.5); continue; }
    const dx = tgt.x - c.pos.x, dz = tgt.z - c.pos.z, d = Math.hypot(dx, dz), sp = 1.6 * sec;
    if (d < sp + 0.05) { c.pos.set(tgt.x, 0, tgt.z); c.k++; }
    else {
      let nx = c.pos.x + dx / d * sp, nz = c.pos.z + dz / d * sp;
      // keep a little space from the player and the other guests
      if (me) { const ex = nx - mePos.x, ez = nz - mePos.z, ed = Math.hypot(ex, ez); if (ed < 0.9 && ed > 1e-3) { nx += ex / ed * (0.9 - ed) * 0.5; nz += ez / ed * (0.9 - ed) * 0.5; } }
      c.pos.set(nx, 0, nz);
      const want = Math.atan2(dx, dz); let dr = want - c.av.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; c.av.rotation.y += dr * 0.15;
    }
    c.av.position.set(c.pos.x, Math.abs(Math.sin(t * 0.012 + c.ph)) * 0.1, c.pos.z);
  }
  for (const c of crowd) if (!c.sit) c.tag.position.set(c.pos.x, 2.45 + c.av.position.y, c.pos.z);
  if (bartender) { bartender.rotation.y = Math.sin(t * 0.0006) * 0.5; }
  needs = true;
}
/* ---------------- seated: the casino behind a table you're playing at ---------------- */
// bd declared at top;   // { o, hidden: [...] }
function backdropOff() {
  pkCards(null);
  if (typeof TB !== 'undefined' && TB.on && (TB.game === 'blackjack' || TB.game === 'poker' || TB.game === 'inbetween')) tbClose();
  bdNames = null; if (!bd) return; for (const x of bd.hidden) x.visible = true; tableChips(bd.table, true); bd = null; if (cam) { cam.clearViewOffset(); cam.updateProjectionMatrix(); } if (liveGroup) liveGroup.visible = true; if (bdPeople) { scene.remove(bdPeople); bdPeople = null; } bdKey = ''; if (me) me.visible = true; if (meTag) meTag.visible = true;
}
function backdrop(game, code) {
  backdropOff(); if (roam) endRoam(); down = null;
  if (!game || !cam) { camHeld = false; return; }
  // First person: you sit at the front seat of the real table for this game and look across it into the room.
  if (me) me.visible = false; if (meTag) meTag.visible = false;
  const tall = innerWidth / Math.max(1, innerHeight) < 0.8;
  // the table you actually joined (by its room code), else the first table for that game
  const t = (code && picks.find(o => o.userData.kind === 'table' && o.userData.code === code)) || picks.find(o => o.userData.kind === 'table' && o.userData.game === game && !o.userData.slot) || picks.find(o => o.userData.kind === 'table' && o.userData.game === game);
  const c = new THREE.Vector3(); if (t) t.getWorldPosition(c);
  if (t && !t.userData._fp) { const bb = new THREE.Box3().setFromObject(t), cc = bb.getCenter(new THREE.Vector3()), ss = bb.getSize(new THREE.Vector3()); t.userData._fp = { x: cc.x, z: cc.z, rx: ss.x / 2, rz: ss.z / 2 }; }
  // frame the table by its chairs (plus the dealer side), not by everything hung off the table group
  const ss = (t && t.userData.seats) || [], xs = ss.map(q => q[0]).concat([0]), zs = ss.map(q => q[1]).concat([t && t.userData.dealer ? t.userData.dealer[1] - 0.6 : 0]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const fp = t ? { x: c.x + (x0 + x1) / 2, z: c.z + (z0 + z1) / 2, rx: (x1 - x0) / 2 + 0.5, rz: (z1 - z0) / 2 + 0.5 } : { x: 0, z: 0, rx: 3, rz: 2 };
  // you sit at the front of the real table and look down at it; the cards and chips are drawn right on it
  const ty = t ? c.y : 0;   // tables upstairs sit on the balcony floor
  // Seated view: just behind and above your own chair (your character sits in it, lower middle of the screen),
  // looking across the table, instead of the old high camera that backed far off over the table.
  let pos = t ? new THREE.Vector3(fp.x, ty + (tall ? 7 : 4.4), fp.z + fp.rz + (tall ? 3 : 1.3)) : new THREE.Vector3(0, 3.6, 14.2);
  let aim = new THREE.Vector3(fp.x, ty + 0.4, fp.z + (tall ? 0.6 : 0.45));
  if (t && (t.userData.seats || []).length) {
    const sw = t.userData.seats.map(([sx, sz]) => new THREE.Vector3(sx, 0, sz).applyMatrix4(t.userData.P)), my = sw.reduce((a, b) => (b.z > a.z ? b : a), sw[0]);
    const out = new THREE.Vector3(my.x - fp.x, 0, my.z - fp.z).normalize();
    // just behind and above your chair, looking toward the far side: your character's head and shoulders sit at the
    // bottom of the view and the board stays clear
    const bk = tall ? 1.8 : 1.3;
    pos = new THREE.Vector3(my.x + out.x * bk, my.y + (tall ? 4.2 : 3.5), my.z + out.z * bk);
    aim = new THREE.Vector3(fp.x - out.x * 0.35, my.y + 0.3, fp.z - out.z * 0.35);   // aimed a little nearer so your own cards sit above the controls
    bdMySeat = my;
  } else bdMySeat = null;
  const dir = aim.clone().sub(pos);
  const base = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
  if (liveGroup) liveGroup.visible = false;
  const y0 = Math.atan2(-dir.x, -dir.z);   // face the table even from a side seat
  bd = { hidden: [], table: t, fp, pos, yaw: y0, pitch: base, ty: y0, y0, tp: base, base, rel: 0 };
  // the real game's cards are drawn on this table now, so the decorative cards come off it (no fake cards next to your real ones)
  if (t) { t.traverse(o => { if (o.userData.prop && o.visible) { o.visible = false; bd.hidden.push(o); } }); tableChips(t, false); }
  camAnim = null; cam.position.copy(pos); cam.fov = tall ? 66 : (bdMySeat ? 52 : 46); applyInset(); bdAim(1);
  // back the camera off until the whole table (chairs included) fits above the controls at the bottom
  if (t) { const back = pos.clone().sub(aim).normalize().multiplyScalar(0.2), v = new THREE.Vector3(), pts = (t.userData.seats || []).map(([sx, sz]) => { const w = new THREE.Vector3(sx, 0, sz).applyMatrix4(t.userData.P); return [w.x, w.z]; }).sort((a, b) => a[1] - b[1]).slice(0, -1);   // your own seat (the nearest) may sit under the controls; framing it pushed the camera far back
    // keep every seat above the controls docked at the bottom (about 300px on a desktop screen)
    const lim = tall ? 56 : Math.max(48, Math.min(64, 100 * (1 - 250 / Math.max(500, innerHeight)) - 2));
    for (let k = 0; k < 70; k++) { cam.updateMatrixWorld(); let ok = true;
      for (const [x, z] of pts) { v.set(x, ty + 1, z).project(cam); const sx = (v.x + 1) * 50, sy = (1 - v.y) * 50; if (sx < (tall ? 1 : 3) || sx > (tall ? 99 : 97) || sy < 13 || sy > lim) ok = false; }
      if (ok || k > (bdMySeat ? 6 : 24)) break; pos.add(back); bdAim(1); } }   // the seat view backs off at most ~1.2m   // at most ~5m back, so you stay at your seat
  camHeld = true; shadowDirty = 2;
}
// the other players at your table, as 3D characters in the seats around you (you're the front seat)
let bdPeople = null, bdKey = '', bdMySeat = null;
let bdNames = null;
function seatPeople(list) {
  // tells change often; they're applied to the people already seated instead of rebuilding everyone
  const tells = {}; (list || []).forEach(p => { if (p.tell) tells[p.name] = p.tell; });
  const key = JSON.stringify((list || []).map(p => Object.assign({}, p, { tell: undefined }))); if (key === bdKey && bdPeople) { bdPeople.children.forEach(a => tellOn(a, tells[a.userData.who])); return; } bdKey = key;
  if (bdPeople) { scene.remove(bdPeople); bdPeople = null; }
  if (!bd || !bd.table || !list || !list.length) return;
  const o = bd.table, P = o.userData.P || o.matrixWorld, seats = o.userData.seats || [];
  if (list[0] && list[0].sx != null) {   // the table screen told us exactly where each player sits
    bdPeople = new THREE.Group(); add(bdPeople);
    const prev = bdNames, center = new THREE.Vector3().setFromMatrixPosition(P); bdNames = new Set(list.map(p => p.name));
    list.forEach(p => { const a = avatar(p.look || dressFor(p.name), { seed: p.name }), w = p.me && bdMySeat ? bdMySeat.clone() : new THREE.Vector3(p.sx, 0, p.sz).applyMatrix4(P);
      if (p.me) { a.visible = false; a.position.set(w.x, w.y + 0.98, w.z); a.rotation.y = Math.atan2(center.x - w.x, center.z - w.z); a.scale.setScalar(0.95); rigSet(a, 'cards'); a.userData.who = p.name; a.userData.me = true; bdPeople.add(a); return; } a.position.set(w.x, w.y + 0.98, w.z); a.rotation.y = Math.atan2(-p.sx, -p.sz) + (p.ry || 0); a.scale.setScalar(0.95); rigSet(a, 'cards'); a.userData.who = p.name; tellOn(a, p.tell); bdPeople.add(a);
      if ((prev && !prev.has(p.name)) || (C5 && C5.joining.has(p.name))) joinIn(p.name, a, w, center); });
    shadowDirty = 2; needs = true; return;
  }
  const w = seats.map(([sx, sz], i) => ({ i, sx, sz, v: new THREE.Vector3(sx, 0, sz).applyMatrix4(P) }));
  const mine = w.reduce((a, b) => (b.v.distanceTo(bd.pos) < a.v.distanceTo(bd.pos) ? b : a), w[0]);
  const ang = x => { let a = Math.atan2(x.sx, x.sz) - Math.atan2(mine.sx, mine.sz); while (a <= 0) a += Math.PI * 2; return a; };
  const free = w.filter(x => x !== mine).sort((a, b) => ang(a) - ang(b));
  // spread players around the table instead of bunching them next to you
  const n = Math.min(list.length, free.length);
  const pick = free.slice().sort((a, b) => b.v.distanceTo(bd.pos) - a.v.distanceTo(bd.pos)).slice(0, Math.min(n, free.length - 2)).sort((a, b) => ang(a) - ang(b));
  bdPeople = new THREE.Group(); add(bdPeople);
  const prev = bdNames, center = new THREE.Vector3().setFromMatrixPosition(P); bdNames = new Set(list.map(p => p.name));
  pick.forEach((x, k) => { const p = list[k], a = avatar(p.look || dressFor(p.name), { seed: p.name }); a.position.set(x.v.x, x.v.y + 0.98, x.v.z); a.rotation.y = Math.atan2(-x.sx, -x.sz); a.scale.setScalar(0.95); rigSet(a, 'cards'); a.userData.who = p.name; tellOn(a, p.tell); bdPeople.add(a);
    // someone new at the table walks over from the casino floor and sits down, instead of popping in
    if ((prev && !prev.has(p.name)) || (C5 && C5.joining.has(p.name))) joinIn(p.name, a, x.v, center);
  });
  shadowDirty = 2; needs = true;
}
// a bot joining your table: a guest from the floor walks over and takes the chair (or, on the old floor, they walk in from nearby)
function joinIn(name, a, seat, center) {
  if (C5 && crowd5Join(name, a, seat, a.rotation.y)) return;
  const out = new THREE.Vector3(seat.x - center.x, 0, seat.z - center.z).normalize(), sy = seat.y || 0, from = new THREE.Vector3(seat.x + out.x * 6, sy, seat.z + out.z * 6), to = new THREE.Vector3(seat.x, sy + 0.98, seat.z), ry = a.rotation.y, t0 = performance.now(), grp = bdPeople;
  a.position.copy(from); rigSet(a, 'stand');
  anim.push(function walkIn(t) { if (bdPeople !== grp || t - t0 > 4000) { const ix = anim.indexOf(walkIn); if (ix >= 0) anim.splice(ix, 1); if (a.position.y < sy + 0.9) { a.position.copy(to); a.rotation.y = ry; rigState(a, 'cards'); } return; } const k2 = Math.min(1, (t - t0) / 2600); a.position.lerpVectors(from, to, k2); a.position.y = 0.98 * Math.max(0, (k2 - 0.88) / 0.12); a.rotation.y = k2 < 0.85 ? Math.atan2(to.x - from.x, to.z - from.z) : ry; if (k2 >= 1) rigState(a, 'cards'); needs = true; shadowDirty = 1; });
}
// a fixed outfit per name, so a bot always looks the same (players without a look get one too)
function dressFor(name) {
  let h = 7; for (const ch of String(name || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const of = slot => SHOP.ITEMS.filter(it => it.slot === slot && !it.gift);
  const pickOf = (slot, n, chance) => { const l = of(slot); return l.length && (h >>> n) % 100 < chance ? l[(h >>> (n + 3)) % l.length].id : null; };
  const b = of('body'); return { body: b[h % b.length].id, hat: pickOf('hat', 2, 45), face: pickOf('face', 5, 30), ears: null, extra: pickOf('extra', 9, 25) };
}
// point the seated camera where you're looking (yaw 0 = across your table)
function bdAim(k) {
  if (!bd) return; bd.yaw += (bd.ty - bd.yaw) * k; bd.pitch += (bd.tp - bd.pitch) * k;
  bd.z = (bd.z || 0) + ((bd.look ? bd.tz || 0 : 0) - (bd.z || 0)) * k;
  const cp = Math.cos(bd.pitch); lookNow.set(bd.pos.x - Math.sin(bd.yaw) * cp * 10, bd.pos.y + Math.sin(bd.pitch) * 10, bd.pos.z - Math.cos(bd.yaw) * cp * 10);
  cam.position.copy(bd.pos);
  // looking around: scroll pulls the camera up and back from your seat so you can take in the whole floor
  if (bd.z > 0.001) { const d = bd.z * 16; cam.position.x += Math.sin(bd.yaw) * d; cam.position.z += Math.cos(bd.yaw) * d; cam.position.y += bd.z * 5;
    cam.position.x = Math.max(-WALL_X + 0.6, Math.min(WALL_X - 0.6, cam.position.x)); cam.position.z = Math.max(WALL_Z + 0.6, Math.min(FRONT_Z + 0.2, cam.position.z)); cam.position.y = Math.min(ceilH() - 0.6, cam.position.y);
    lookNow.set(cam.position.x - Math.sin(bd.yaw) * cp * 10, cam.position.y + Math.sin(bd.pitch) * 10, cam.position.z - Math.cos(bd.yaw) * cp * 10); }
  cam.lookAt(lookNow); needs = true;
  if (window.__feltOnCam) try { window.__feltOnCam(); } catch (e) {}
}
// keep the table centred in the part of the screen the side panel doesn't cover
let viewInset = 0;
function setInset(px) { px = Math.max(0, Math.round(px || 0)); if (px === viewInset || !cam || !R) return; viewInset = px; applyInset(); if (bd) bdAim(1); }
function applyInset() { if (!cam || !R) return; const w = R.domElement.clientWidth || innerWidth, h = R.domElement.clientHeight || innerHeight, fi = FV && !bd ? (FV.inset = fvInset(w)) : 0; if (bd && viewInset > 0) cam.setViewOffset(w + viewInset, h, viewInset, 0, w, h); else if (fi > 0) cam.setViewOffset(w + fi, h, fi, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
// where a point on your table (table-local coords) is on screen, in % of the view
const _tp = new THREE.Vector3();
function tableToScreen(lx, ly, lz) {
  if (!bd || !bd.table || !cam) return null;
  _tp.set(lx, ly, lz).applyMatrix4(bd.table.userData.P).project(cam);
  return { x: (_tp.x + 1) * 50, y: (1 - _tp.y) * 50, on: _tp.z < 1 };
}
function tableBox() { if (!bd || !bd.table) return null; const P = bd.table.userData.P, fp = bd.fp; const o = new THREE.Vector3().setFromMatrixPosition(P); return { cx: fp.x - o.x, cz: fp.z - o.z, rx: fp.rx, rz: fp.rz }; }
// look around from your seat (drag), or snap back to the table
function lookAround(on) { if (!bd) return; bd.look = !!on; if (!on) { bd.ty = bd.y0 || 0; bd.tp = bd.base; bd.tz = 0; unlockMouse(); } else if (R && R.domElement.requestPointerLock && matchMedia('(pointer:fine)').matches) { try { const p = R.domElement.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } }
function walkStep(t) {
  if (!walk || !me) return;
  const k = Math.min(1, (t - walk.t0) / walk.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  if (!(walk.len > 0.01)) { walk = null; return; }
  let d = e * walk.len, i = 1;
  while (i < walk.path.length - 1 && d > walk.path[i].distanceTo(walk.path[i - 1])) { d -= walk.path[i].distanceTo(walk.path[i - 1]); i++; }
  const a = walk.path[i - 1], b = walk.path[i], seg = a.distanceTo(b) || 1;
  mePos.copy(a).lerp(b, Math.min(1, d / seg)); meY = mePos.y; mePos.y = 0;
  me.position.set(mePos.x, meY + Math.abs(Math.sin(t * 0.02)) * 0.18 * (k < 1 ? 1 : 0), mePos.z);
  const dir = Math.atan2(b.x - a.x, b.z - a.z); let dr = dir - me.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; me.rotation.y += dr * 0.25;
  if (meTag) meTag.position.set(mePos.x, 2.5 + me.position.y, mePos.z);
  if (k >= 1) { const s = walk.sit; walk = null; me.position.y = meY; if (s) sitDown(s); }
}
let down = null, moved = 0;
// mouse look: click the floor while walking and the mouse turns you (Esc gives the mouse back)
const locked = () => !!(R && document.pointerLockElement === R.domElement);
function lockMouse() { if (!R || locked() || !roam || bd || !R.domElement.requestPointerLock) return; try { const p = R.domElement.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
function unlockMouse() { if (locked()) try { document.exitPointerLock(); } catch (e) {} }
let unlockedAt = 0;
document.addEventListener('pointerlockchange', () => { if (!locked()) { unlockedAt = performance.now(); if (bd && bd.look && opts.onLookEnd) opts.onLookEnd(); } if (opts && opts.onLock) opts.onLock(locked()); if (!locked()) for (const k in keys) keys[k] = keys[k] && document.hasFocus(); });
function leverHit(e) {
  if (!SLF || !R) return false; const lv = SLF.g.userData.slot3d.lever(SLF.i); if (!lv) return false;
  const r = R.domElement.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ptr, cam);
  return ray.intersectObject(lv, true).length > 0;
}
function onDown(e) { if (e.__tb) { down = null; return; } if (leverHit(e)) { down = null; dispatchEvent(new Event('felt:lever')); return; } if (locked()) { down = null; if (bd) { unlockMouse(); return; } if (e.button === 0) useNear(); return; } down = { x: e.clientX, y: e.clientY, pan: panTarget, yaw: roamYaw, pitch: roamPitch, by: bd ? bd.ty : 0, bp: bd ? bd.tp : 0 }; moved = 0; }
function onMove(e) {
  if (e.__tb) return;
  if (locked() && bd) { bd.ty -= (e.movementX || 0) * 0.0026; bd.tp = Math.max(-1.35, Math.min(0.75, bd.tp - (e.movementY || 0) * 0.0022)); bd.rel = 0; return; }
  if (locked()) { if (roam) { roamYaw -= (e.movementX || 0) * 0.0026; roamPitch = Math.max(-0.42, Math.min(0.7, roamPitch + (e.movementY || 0) * 0.0022)); } return; }
  if (bd) { if (down) { const dx = e.clientX - down.x, dy = e.clientY - down.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy)); bd.ty = down.by - dx * 0.005; bd.tp = Math.max(-1.2, Math.min(0.45, down.bp + dy * 0.004)); } return; }
  if (down && roam) { const dx = e.clientX - down.x, dy = e.clientY - down.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy)); if (moved > 6) { roamYaw = down.yaw - dx * 0.006; roamPitch = Math.max(-0.42, Math.min(0.7, down.pitch + dy * 0.004)); } return; }
  if (down) { const dx = e.clientX - down.x; moved = Math.max(moved, Math.abs(dx) + Math.abs(e.clientY - down.y)); if (moved > 6 && !camAnim && !shopFocus) { panTarget = Math.max(-16, Math.min(16, down.pan - dx * (34 / innerWidth))); R.domElement.style.cursor = 'grabbing'; needs = true; } return; }
  if (camAnim || e.pointerType === 'touch' || shopFocus || !mounted) return;
  if (e.target !== R.domElement) { if (hoverObj) setHover(null); return; }
  setHover(pickAt(e.clientX, e.clientY));
}
function onUp(e) {
  if (locked()) return;
  if (e.__tb) return;
  if (bd) { down = null; bd.rel = performance.now(); return; }
  const wasTap = down && moved < 8; down = null; if (!R) return; R.domElement.style.cursor = hoverObj ? 'pointer' : 'grab';
  // a tap still works while the camera glides home; only a walk or the boutique close-up blocks it
  if (!wasTap || (camAnim && !camAnim.home) || walk || shopFocus || !mounted || e.target !== R.domElement) return;
  let o = pickAt(e.clientX, e.clientY);
  // fingers are wide: if the exact point missed, try a small ring around it
  if (!o && e.pointerType !== 'mouse') for (const [dx, dy] of [[0, -14], [0, 14], [-14, 0], [14, 0], [-10, -10], [10, -10], [-10, 10], [10, 10]]) { o = pickAt(e.clientX + dx, e.clientY + dy); if (o) break; }
  if (o && (o.userData.kind === 'gift' || o.userData.kind === 'barseat')) { if (opts.onPick) opts.onPick(pub(o.userData)); }
  else if (o) { setHover(o); travel(o); }
  else if (roam && e.pointerType === 'mouse') lockMouse();
}
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function frame(t) {
  raf = requestAnimationFrame(frame);
  if (!mounted || document.hidden) return;
  const tf = performance.now();
  if (!mounted.isConnected) { unmount(); return; }   // the page moved on to a table
  const dt = lastT ? t - lastT : 16; lastT = t; tune(dt);
  if (typeof KT3 !== 'undefined' && KT3 && KT3.on) { stepPeople(t, dt); ktFrame(t); ktRender(); return; }   // at the Speedway: only the track scene runs (src/kart3d.js)
  walkStep(t);
  if (roamStep(t, dt)) { /* the follow camera is handled in roamStep */ }
  else if (camAnim) {
    const k = Math.min(1, (t - camAnim.t0) / camAnim.dur), e = ease(k);
    cam.position.lerpVectors(camAnim.fromP, camAnim.toP, e); lookNow.lerpVectors(camAnim.fromL, camAnim.toL, e);
    cam.fov = camAnim.fromF + (camAnim.toF - camAnim.fromF) * e; cam.updateProjectionMatrix(); cam.lookAt(lookNow);
    if (k >= 1) { const d = camAnim.done; camAnim = null; d && d(); }
  } else if (bd) {
    if (!down && !bd.look && bd.rel && performance.now() - bd.rel > 2600) { bd.ty = bd.y0 || 0; bd.tp = bd.base; bd.rel = 0; }
    if (Math.abs(bd.ty - bd.yaw) + Math.abs(bd.tp - bd.pitch) + Math.abs((bd.look ? bd.tz || 0 : 0) - (bd.z || 0)) > 0.0005) bdAim(1 - Math.exp(-dt / 90));
  } else if (camHeld) {
    // stay where the last trip ended (a game sheet is open)
  } else if (Math.abs(panX - panTarget) > 0.01) {
    panX += (panTarget - panX) * 0.12; const h = homePose(); cam.position.copy(h.pos); lookNow.copy(h.look); cam.lookAt(lookNow);
  } else if (!lite && !shopFocus) {
    const h = homePose(); cam.position.set(h.pos.x + Math.sin(t * 0.00012) * 0.8, h.pos.y + Math.sin(t * 0.0002) * 0.25, h.pos.z); cam.lookAt(lookNow);
  }
  if (me && !walk && !seated && !roam) me.rotation.y += ((shopFocus ? 0.35 : 0) - me.rotation.y) * 0.08;
  if (T.grand) { const over = cam.position.y > ceilH() - 0.2; if (over !== ceilHidden) { ceilHidden = over; scene.traverse(o => { if (o.userData.ceil) o.visible = !over; }); } }
  if (C5) stepCrowd5(t, dt); else stepCrowd(t, dt);
  stepPeers(dt); if (bubbles.length) stepBubbles(); stepPeople(t, dt); if (G5ON) stepPk(t); if (G5ON && liveGroup && (++tagFadeN % 8 === 0)) tagFade5();
  for (const f of anim) f(t);
  stepProps(); stepFun(t, dt);
  fadeTags();
  if (meBlob && me) { meBlob.position.x = me.position.x; meBlob.position.z = me.position.z; meBlob.visible = me.visible; }
  if (R.shadowMap.enabled && shadowDirty > 0) { R.shadowMap.needsUpdate = true; if (shadowDirty > 0) shadowDirty--; }
  const tr = performance.now();
  if (composer && Q.bloom) composer.render(); else R.render(scene, cam);
  const te = performance.now(); PF.js += tr - tf; PF.gl += te - tr; PF.n++;
}
// running totals of script time and render-submit time per frame (FELT_CASINO.perf reads and resets them)
const PF = { js: 0, gl: 0, n: 0 };
// Adaptive quality: watch real frame times and step quality down until the casino holds ~60fps on this device.
const Q = { dpr: 1, n: 0, sum: 0, warm: 0, bloom: true, step: 0, prev: 0, undo: null, done: false };
let shadowDirty = 3;
// Only lower quality when it actually makes frames faster. A browser that caps the frame rate
// (battery saver, 30Hz screens) gets the same frame time at any quality, so we put quality back and stop.
function tune(dt) {
  if (Q.done || document.hidden || dt > 250) return;
  if (Q.warm < 40) { Q.warm++; return; }
  Q.sum += dt; Q.n++;
  if (Q.n < 60) return;
  const avg = Q.sum / Q.n; Q.n = 0; Q.sum = 0;
  if (Q.undo) { if (avg > Q.prev * 0.9) { Q.undo(); Q.done = true; return; } Q.undo = null; }
  if (avg < 19) return;
  // a slow machine (over ~28ms a frame) may go a bit below 1x; otherwise stay sharp
  const floor = avg > 28 ? 0.75 : Math.min(devicePixelRatio || 1, lite ? 1 : 1.25);
  Q.prev = avg; Q.step++;
  if (Q.bloom && composer) { Q.bloom = false; Q.undo = () => { Q.bloom = true; }; }
  else if (R.shadowMap.enabled) { const flip = v => { R.shadowMap.enabled = v; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); shadowDirty = 2; }; flip(false); Q.undo = () => flip(true); }
  else if (Q.dpr > floor + 0.01) { const was = Q.dpr; Q.dpr = Math.max(floor, Q.dpr - 0.25); R.setPixelRatio(Q.dpr); resize(); Q.undo = () => { Q.dpr = was; R.setPixelRatio(was); resize(); }; }
  else Q.done = true;
}
let camHeld = false, ceilHidden = false;
const _cp = new THREE.Vector3();
function fadeTags() {
  // name tags and table labels are big enough to read from the lobby, so fade them out up close
  const list = xtags.slice(); if (liveGroup) liveGroup.children.forEach(o => { if (o.isSprite) list.push(o); }); if (meTag) list.push(meTag); for (const c of crowd) list.push(c.tag);
  if (bd) { for (const sp of list) sp.visible = false; return; }
  // tags draw over everything, so on the two-story floor only show the ones on the level you're on
  const vl = G5ON ? (me && !camHeld ? (meY > UP5 - 0.6 ? 1 : 0) : (cam.position.y > UP5 + 1.2 ? 1 : 0)) : 0;
  for (const sp of list) { const d = sp.position.distanceTo(cam.position), a = Math.max(0, Math.min(1, (d - 9.5) / 5, roam ? (19 - d) / 4 : 1)); sp.material.opacity = sp === meTag ? Math.max(a, 0) : a; sp.visible = a > 0.02 && (!G5ON || sp === meTag || (sp.position.y > UP5 + 1 ? 1 : 0) === vl); }
}
function resize() {
  if (!R || !mounted) return;
  const w = mounted.clientWidth || innerWidth, h = mounted.clientHeight || innerHeight;
  R.setSize(w, h, false); cam.aspect = w / h; if (!camAnim && !camHeld) { const hp = homePose(); cam.fov = hp.fov; cam.position.copy(hp.pos); lookNow.copy(hp.look); cam.lookAt(lookNow); } applyInset();
  if (composer) composer.setSize(w, h);
  needs = true;
}
function mount(el, o) {
  opts = o || {}; lite = !!opts.lite;
  const tk = THEMES[opts.theme] ? opts.theme : 'lux';
  if (!R) {
    R = new THREE.WebGLRenderer({ antialias: opts.aa !== false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.shots });
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NeutralToneMapping;
    R.shadowMap.enabled = !lite; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false;
    cam = new THREE.PerspectiveCamera(50, 1, 0.25, 260);
    R.domElement.addEventListener('pointerdown', onDown); addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('keydown', onKey); addEventListener('keyup', onKey); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
    R.domElement.addEventListener('wheel', e => { if (bd && bd.look) { e.preventDefault(); bd.tz = Math.max(0, Math.min(1, (bd.tz || 0) + e.deltaY * 0.0011)); return; } if (!roam) return; e.preventDefault(); roamZoom = Math.max(0.5, Math.min(1.9, roamZoom * Math.exp(e.deltaY * 0.0012))); }, { passive: false });
    R.domElement.addEventListener('pointerleave', () => { if (!down) setHover(null); });
    addEventListener('resize', resize);
    R.domElement.style.touchAction = 'none'; R.domElement.className = 'c3d';
  }
  // sharp on a Retina laptop (with AA) at well under half the pixels of 2x; light mode starts at 1x
  Q.dpr = Math.min(devicePixelRatio || 1, lite ? 1 : 1.25); Q.n = 0; Q.sum = 0; Q.warm = 0; Q.done = false; Q.undo = null; Q.step = 0; Q.bloom = true; R.setPixelRatio(Q.dpr);
  GD = lite ? 0.5 : 1; LAMB = lite;
  mounted = el; el.appendChild(R.domElement);
  backdropOff(); camAnim = null; camHeld = false; walk = null; panX = panTarget = 0; shopFocus = false; if (roam) endRoam();
  if (!scene || scene.userData.theme !== tk || scene.userData.lite !== lite) { themeKey = tk; T = THEMES[tk]; build(); scene.userData.theme = tk; scene.userData.lite = lite; }
  resize(); setHover(null);
  if (opts.thirdPerson) { roamYaw = 0; startRoam(); const off = new THREE.Vector3(0, 3.0, 4.2); cam.position.copy(mePos).add(off); lookNow.set(mePos.x, 1.9, mePos.z - 5); cam.lookAt(lookNow); }
  if (!raf) raf = requestAnimationFrame(frame);
}
function unmount() { unlockMouse(); mounted = null; walk = null; camAnim = null; if (R && R.domElement.parentNode) R.domElement.parentNode.removeChild(R.domElement); if (raf) { cancelAnimationFrame(raf); raf = 0; } }
function setTheme(k) { if (!THEMES[k] || !R) return; themeKey = k; T = THEMES[k]; build(); scene.userData.theme = k; scene.userData.lite = lite; resize(); }
function goHome(cb) {
  if (!cam) return; treeFocus(false); barLeave(); if (roam) endRoam(); if (!opts.thirdPerson) roamYaw = 0; camHeld = false; shopFocus = false; if (seated) { standUp(); if (me && lastStand) { mePos.copy(lastStand); me.position.set(mePos.x, 0, mePos.z); if (meTag) meTag.position.set(mePos.x, 2.5, mePos.z); } } const h = homePose();
  camAnim = { t0: performance.now(), dur: 900, fromP: cam.position.clone(), toP: h.pos, fromL: lookNow.clone(), toL: h.look, fromF: cam.fov, toF: h.fov, done: cb || null, home: !cb };
  if (opts.thirdPerson && !cb && !bd) { camAnim = null; startRoam(); }
}
function hold() { camHeld = true; }
function focusShop(on) {
  if (!cam) return; if (roam) endRoam(); if (on && seated) standUp(); shopFocus = !!on; camHeld = false; const h = homePose();
  camAnim = { t0: performance.now(), dur: 900, fromP: cam.position.clone(), toP: h.pos, fromL: lookNow.clone(), toL: h.look, fromF: cam.fov, toF: h.fov, done: null };
}
// for automated tests: where something is on screen, so a test can click it like a person would
function screenOf(kind, game) {
  const o = picks.find(p => p.userData.kind === kind && (!game || p.userData.game === game)); if (!o || !R) return null;
  const v = new THREE.Vector3(); o.getWorldPosition(v); v.y += kind === 'wheel' ? 5 : kind === 'door' || kind === 'private' || kind === 'classic' ? 2 : 1;
  v.project(cam); const r = R.domElement.getBoundingClientRect();
  return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, on: v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 };
}
function snapshot() { if (composer) composer.render(); else R.render(scene, cam); return R.domElement.toDataURL('image/jpeg', 0.85); }

/* ---------------- people: arms, legs and body language for every character ----------------
   Players, guests, dealers and bartenders share one simple rig: the bean (head + body, with all its hats and faces)
   rides on two legs, with two arms at its sides. A pose is a short list of joint angles, so the same poses drive the
   full avatars (real meshes) and the big floor crowd (instanced meshes), and blending between two poses is a lerp. */
const RIG = { up: 0.86, legH: 0.5, hipY: 0.16, hipX: 0.16, thigh: 0.3, shin: 0.28, legR: 0.095, shY: 0.6, shX: 0.43, upper: 0.24, fore: 0.22, armR: 0.076, handR: 0.085 };
// pose slots: 0 body height, 1 body tilt, 2 hips forward, 3/4 left hip/knee, 5/6 right hip/knee, 7/8 left shoulder/elbow, 9/10 right shoulder/elbow, 11/12 left/right arm out
const PN = 13;
const PANTS = ['#26324a', '#1d1e23', '#3d3126', '#bfa77c', '#34443a', '#545a66', '#2b2b45', '#6b2e2e'];
const SHOES = ['#121212', '#3a2416', '#eeeeee', '#121212', '#5b3a22', '#20232b'];
function hashStr(s) { let h = 7; for (const ch of String(s || 'x')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
// a rhythm per person: an event window that comes round every `every` seconds and lasts `len` seconds
const win = (t, ph, every, len) => { const c = ((t * 0.001 + ph * 17.3) % every + every) % every; return c < len ? c / len : -1; };
function poseOf(kind, t, ph, o, spd) {
  o = o || new Float32Array(PN);
  const br = Math.sin(t * 0.0021 + ph) * 0.03;   // breathing
  // standing defaults
  o[0] = RIG.legH; o[1] = 0; o[2] = 0; o[3] = o[5] = 0; o[4] = o[6] = 0.04; o[7] = o[9] = 0.06 + br; o[8] = o[10] = -0.18; o[11] = o[12] = 0.13;
  const sit = () => { o[0] = 0.04; o[1] = -0.06; o[2] = 0.2; o[3] = -1.5 + br * 0.3; o[5] = -1.46; o[4] = 1.38 + Math.sin(t * 0.003 + ph) * 0.12; o[6] = 1.3 + Math.sin(t * 0.0026 + ph * 2) * 0.12; };
  if (kind === 'walk') {
    // t is the stride phase in radians (advanced by distance travelled, so feet don't slide); spd 0 = stroll, 1 = run
    const r = Math.max(0, Math.min(1, spd || 0)), w = t, s = Math.sin(w), c = Math.cos(w), A = 0.42 + 0.5 * r;
    // the body dips as each foot takes the weight and rises over it; leans into the run
    o[0] = RIG.legH - 0.03 - 0.05 * r + Math.abs(c) * (0.035 + 0.07 * r); o[1] = 0.05 + 0.2 * r;
    // hips swing; the knee folds while that leg swings forward and straightens as the foot plants
    o[3] = A * s; o[5] = -A * s;
    o[4] = 0.08 + Math.max(0, c) * (0.75 + 0.9 * r) + 0.1 * r; o[6] = 0.08 + Math.max(0, -c) * (0.75 + 0.9 * r) + 0.1 * r;
    // arms swing opposite the legs, elbows bend more when running
    o[7] = -(0.38 + 0.45 * r) * s - 0.1 * r; o[9] = (0.38 + 0.45 * r) * s - 0.1 * r; o[8] = o[10] = -0.3 - 0.9 * r; o[11] = o[12] = 0.1 + 0.04 * Math.abs(s);
  } else if (kind === 'look') {   // hands behind the back, taking it all in
    o[7] = o[9] = 0.42; o[8] = o[10] = -0.95; o[11] = o[12] = -0.12; o[1] = -0.03;
  } else if (kind === 'lean') {   // forearms on a rail
    o[1] = 0.1; o[7] = o[9] = -1.15 + br; o[8] = o[10] = -0.75; o[11] = o[12] = 0.12;
  } else if (kind === 'rail') {   // standing at roulette or craps: hands on the rail, reaching in to bet, now and then a throw
    o[1] = 0.08; o[7] = o[9] = -0.85; o[8] = o[10] = -0.55; o[11] = o[12] = 0.1;
    const bet = win(t, ph, 9, 1.4), thr = win(t, ph + 0.4, 23, 1.1), cheer = win(t, ph + 0.7, 31, 1.6);
    if (bet >= 0) { const k = Math.sin(bet * Math.PI); o[9] = -0.85 - 0.75 * k; o[10] = -0.55 + 0.5 * k; o[1] = 0.08 + 0.12 * k; }
    else if (thr >= 0) { o[9] = thr < 0.45 ? 0.2 + thr * 1.2 : 0.74 - (thr - 0.45) / 0.55 * 2.4; o[10] = -0.3; }
    else if (cheer >= 0) { const k = Math.sin(cheer * Math.PI); o[7] = o[9] = -0.85 - 2.0 * k; o[8] = o[10] = -0.55 * (1 - k); o[11] = o[12] = 0.1 + 0.3 * k + Math.sin(t * 0.03) * 0.1 * k; }
  } else if (kind === 'cards') {   // seated at a card table: hands at the felt, peeking at cards, pushing chips
    sit(); o[1] = 0.1; o[7] = o[9] = -1.1; o[8] = o[10] = -0.6; o[11] = o[12] = 0.08;
    const peek = win(t, ph, 13, 1.6), bet = win(t, ph + 0.3, 11, 1.3), think = win(t, ph + 0.6, 19, 3.5);
    if (peek >= 0) { const k = Math.sin(peek * Math.PI); o[7] = o[9] = -1.1 - 0.25 * k; o[8] = o[10] = -0.6 - 0.9 * k; o[1] = 0.1 + 0.1 * k; }
    else if (bet >= 0) { const k = Math.sin(bet * Math.PI); o[9] = -1.1 - 0.4 * k; o[10] = -0.6 + 0.55 * k; o[1] = 0.1 + 0.12 * k; }
    else if (think >= 0) { o[9] = -0.55; o[10] = -2.2; o[12] = 0.25; o[1] = 0.04; }   // chin in hand
  } else if (kind === 'slot') {   // on a stool at a machine: tapping spin, now and then a win
    sit(); o[1] = 0.06; o[7] = -0.55; o[8] = -0.95; o[11] = 0.1;
    o[9] = -1.25; o[10] = -0.5 - Math.max(0, Math.sin(t * 0.009 + ph * 5)) * 0.35; o[12] = 0.05;
    const yay = win(t, ph, 37, 2.2);
    if (yay >= 0) { const k = Math.min(1, Math.sin(yay * Math.PI) * 1.6); o[7] = o[9] = -0.6 - 2.3 * k; o[8] = o[10] = -0.4 * (1 - k); o[11] = o[12] = 0.15 + 0.25 * k + Math.sin(t * 0.035) * 0.12 * k; o[1] = -0.1 * k; }
  } else if (kind === 'bar') {   // on a bar stool: one arm on the bar, sipping now and then
    sit(); o[7] = -0.95; o[8] = -0.7; o[9] = -0.95; o[10] = -0.75; o[11] = o[12] = 0.1;
    const sip = win(t, ph, 8, 1.8);
    if (sip >= 0) { const k = Math.sin(sip * Math.PI); o[9] = -0.95 + 0.35 * k; o[10] = -0.75 - 1.45 * k; o[12] = 0.1 + 0.15 * k; }
  } else if (kind === 'sit') { sit(); o[7] = o[9] = -0.5; o[8] = o[10] = -0.9; o[11] = o[12] = 0.1; }
  else if (kind === 'deal') {   // dealers and bartenders: hands busy over the table
    o[1] = 0.06; o[7] = o[9] = -0.8; o[8] = o[10] = -0.7; o[11] = o[12] = 0.1;
    const d = win(t, ph, 5, 1.2); if (d >= 0) { const k = Math.sin(d * Math.PI); o[9] = -0.8 - 0.5 * k; o[10] = -0.7 + 0.5 * k; o[12] = 0.1 - 0.3 * k; }
    const fl = win(t, ph + 0.5, 17, 2.4); if (fl >= 0) { const k = Math.sin(fl * Math.PI); o[7] = -1.05 - 0.4 * k; o[8] = -0.9; o[11] = 0.1 + 0.2 * k; o[9] = -1.0; o[10] = -0.9 + Math.sin(t * 0.02) * 0.25 * k; }   // card fan and chip roll
  } else if (kind === 'wave') { o[9] = -2.75; o[10] = -0.3 + Math.sin(t * 0.02) * 0.45; o[12] = 0.35; }
  else if (kind === 'cheer' || kind === 'cheerSit') {   // a big win nearby: arms up, bouncing
    if (kind === 'cheerSit') sit(); else o[0] = RIG.legH + Math.abs(Math.sin(t * 0.016 + ph)) * 0.08;
    o[7] = o[9] = -2.85 + Math.sin(t * 0.03 + ph) * 0.15; o[8] = o[10] = -0.25; o[11] = o[12] = 0.3 + Math.sin(t * 0.025) * 0.12; o[1] = -0.08;
  } else if (kind === 'clap' || kind === 'clapSit') {   // applause: hands meet in front
    if (kind === 'clapSit') sit(); const c = Math.abs(Math.sin(t * 0.022 + ph));
    o[7] = o[9] = -1.25; o[8] = o[10] = -0.9; o[11] = o[12] = -0.25 + c * 0.45; o[1] = 0.04;
  } else if (kind === 'slump') {   // lost the hand: shoulders down, a little head shake
    sit(); o[1] = 0.22 + Math.sin(t * 0.008 + ph) * 0.04; o[7] = o[9] = -0.4; o[8] = o[10] = -0.5; o[11] = o[12] = 0.06;
  }
  else if (kind === 'tellBluff') {   // nervous: fidgeting, tapping chips fast, glancing down
    sit(); o[1] = 0.12 + Math.sin(t * 0.013 + ph) * 0.05; o[7] = -1.05; o[8] = -0.75; o[11] = 0.05;
    o[9] = -1.15; o[10] = -0.55 - Math.abs(Math.sin(t * 0.028)) * 0.4; o[12] = 0.06; o[4] = 1.38 + Math.sin(t * 0.05) * 0.18;   // knee bouncing
  } else if (kind === 'tellStrong') {   // too pleased: sitting up tall, hands guarding the chips, a little bounce
    sit(); o[0] += Math.abs(Math.sin(t * 0.009 + ph)) * 0.025; o[1] = -0.1; o[7] = o[9] = -1.3; o[8] = o[10] = -0.95; o[11] = o[12] = -0.15;
  }
  else if (kind === 'hold') { o[9] = -0.35; o[10] = -1.2; }   // holding a prop out in front
  return o;
}
function poseMix(a, b, k, o) { for (let i = 0; i < PN; i++) o[i] = a[i] + (b[i] - a[i]) * k; return o; }

/* ---- full avatars: real meshes in a little hierarchy ---- */
function rigBuild(root, g, bodyM, look, opt) {
  const h = hashStr(opt.seed || JSON.stringify(look || {})), tux = look && look.body === 'b_tux';
  const it = (look && SHOP.BY[look.body]) || {}, robot = it.metal || it.glow;
  const cc = look && look.cc, CCs = typeof SHOP !== 'undefined' && SHOP.CC;
  const pc = tux ? '#141418' : cc && cc.p != null && CCs ? CCs.pants[cc.p] : PANTS[h % PANTS.length];
  const scol = tux ? '#0b0b0b' : cc && cc.sh != null && CCs ? CCs.shoes[cc.sh] : SHOES[(h >>> 4) % SHOES.length];
  const legM = robot ? bodyM : avMat('pants' + pc, () => new THREE.MeshPhysicalMaterial({ color: pc, roughness: 0.72, sheen: 0.6, sheenRoughness: 0.6 }));
  const shoeM = avMat('shoe' + scol, () => new THREE.MeshPhysicalMaterial({ color: scol, roughness: 0.35, clearcoat: 0.6 }));
  // a creator top puts sleeves on the upper arms (long sleeves and sweaters cover the forearms too)
  const sleeveM = g.userData.sleeve || bodyM, foreM = g.userData.longSleeve ? sleeveM : bodyM;
  const handM = opt.dealer ? avMat('glove', () => new THREE.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.6 })) : bodyM;
  const G = RIGG();
  const mk = (geo, mat, y, parent) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; parent.add(m); return m; };
  // hips: a pair of shorts joining the legs to the body, so the legs don't look stuck on
  const pelvis = new THREE.Mesh(G.pelvis, legM); root.add(pelvis);
  const legs = [-1, 1].map(sx => {
    const hip = new THREE.Group(); hip.position.x = sx * RIG.hipX; root.add(hip);
    mk(G.thigh, legM, -RIG.thigh / 2, hip);
    const knee = new THREE.Group(); knee.position.y = -RIG.thigh; hip.add(knee);
    mk(G.shin, legM, -RIG.shin / 2, knee);
    const foot = new THREE.Group(); foot.position.y = -RIG.shin; knee.add(foot);
    const shoe = mk(G.shoe, shoeM, -0.03, foot); shoe.position.z = 0.05;
    return { hip, knee, foot };
  });
  const arms = [-1, 1].map(sx => {
    const sh = new THREE.Group(); sh.position.x = sx * RIG.shX * RIG.up; root.add(sh);
    mk(G.upper, sleeveM, -RIG.upper / 2, sh);
    const el = new THREE.Group(); el.position.y = -RIG.upper; sh.add(el);
    mk(G.fore, foreM, -RIG.fore / 2, el);
    const hand = new THREE.Group(); hand.position.y = -RIG.fore - 0.02; el.add(hand);
    mk(G.hand, handM, 0, hand);
    return { sh, el, hand, sx };
  });
  // dealers show off between hands: a fan of cards in the left hand, a chip rolling over the right knuckles
  let fan = null, chip = null;
  if (opt.dealer) {
    fan = new THREE.Group(); fan.rotation.x = 1.4; arms[0].hand.add(fan); fan.visible = false;
    for (let k = 0; k < 5; k++) { const c = new THREE.Mesh(RIGG().card, k === 2 ? avMat('dfan2', () => new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.5 })) : avMat('dfan', () => new THREE.MeshStandardMaterial({ color: 0x9b1c2c, roughness: 0.45 }))); c.position.set(0, 0.12, 0); c.rotation.z = (k - 2) * 0.32; c.userData.k = k; c.material.side = THREE.DoubleSide; fan.add(c); }
    chip = new THREE.Mesh(RIGG().chip, avMat('dchip', () => new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.35 }))); chip.position.set(0, -0.06, 0.06); arms[1].hand.add(chip); chip.visible = false;
  }
  root.userData.rig = { g, legs, arms, fan, chip, pelvis, P: new Float32Array(PN), Q: new Float32Array(PN), ph: (h % 1000) / 160, state: opt.dealer ? 'deal' : 'stand', k: 1, from: null, last: null, dist: 0, miss: 0 };
  RIGGED.add(root);
  rigApply(root, poseOf(root.userData.rig.state, 0, root.userData.rig.ph, root.userData.rig.P));
  return arms[1].hand;
}
let RIGG_ = null;
function RIGG() {
  if (RIGG_) return RIGG_;
  const shoe = new THREE.SphereGeometry(0.1, 14, 10); shoe.scale(1, 0.62, 1.55);
  return (RIGG_ = { thigh: new THREE.CapsuleGeometry(RIG.legR, RIG.thigh - 0.04, 4, 12), shin: new THREE.CapsuleGeometry(RIG.legR * 0.92, RIG.shin - 0.05, 4, 12), shoe,
    upper: new THREE.CapsuleGeometry(RIG.armR, RIG.upper - 0.05, 4, 12), fore: new THREE.CapsuleGeometry(RIG.armR * 0.9, RIG.fore - 0.05, 4, 12), hand: new THREE.SphereGeometry(RIG.handR, 12, 9), pelvis: new THREE.CapsuleGeometry(0.15, 0.2, 4, 12).rotateZ(Math.PI / 2).scale(1, 0.85, 0.95), card: new THREE.PlaneGeometry(0.16, 0.23).translate(0, 0.1, 0), chip: new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16).rotateX(Math.PI / 2) });
}
function rigApply(av, P) {
  const r = av.userData.rig; if (!r) return;
  r.g.position.set(0, P[0], P[2] * 0.8); r.g.rotation.x = P[1];
  const hy = P[0] + RIG.hipY * RIG.up, sy = P[0] + RIG.shY * RIG.up * (r.shape ? r.shape[1] : 1);
  if (r.pelvis) { r.pelvis.position.set(0, hy + 0.02, P[2] * 1.2); r.pelvis.rotation.x = P[1] * 0.5; }
  for (let i = 0; i < 2; i++) {
    const L = r.legs[i]; L.hip.position.y = hy; L.hip.position.z = P[2] * 1.5; L.hip.rotation.x = P[3 + i * 2]; L.knee.rotation.x = P[4 + i * 2]; L.foot.rotation.x = -(P[3 + i * 2] + P[4 + i * 2]);
    const A = r.arms[i]; A.sh.position.y = sy; A.sh.position.z = P[2] * 0.8 + P[1] * 0.5; A.sh.rotation.set(P[7 + i * 2], 0, A.sx * P[11 + i]); A.el.rotation.x = P[8 + i * 2];
  }
}
// set what someone is doing; the change blends over a moment instead of snapping
function rigState(av, state) {
  const r = av && av.userData.rig; if (!r || r.state === state) return;
  r.from = Float32Array.from(r.P); r.k = 0; r.state = state;
}
const RIGGED = new Set(), _rw = new Float32Array(PN);
// stride length grows with speed (long strides when running), and the phase moves with the ground covered, so feet stay planted
function strideOf(v, sc) { return sc * Math.min(2.7, 1.0 + 0.24 * v / sc); }
function runOf(v, sc) { return Math.max(0, Math.min(1, (v / sc - 1.8) / 3.2)); }
function gaitStep(r, d, sc) { r.phase = ((r.phase || 0) + d / strideOf(r.v || 0, sc) * Math.PI * 2) % (Math.PI * 200); }
const _rq = new Float32Array(PN);
function stepPeople(t, dt) {
  for (const av of RIGGED) {
    const r = av.userData.rig;
    if (!av.parent) { if (++r.miss > 300) RIGGED.delete(av); continue; } r.miss = 0;
    if (!av.visible) continue;
    // anyone moving across the floor (you, other players, bartenders) walks; standing still they go back to what they were doing
    const p = av.position; let st = r.state;
    const sc = av.scale.x || 1;
    if (r.last) { const d = Math.hypot(p.x - r.last.x, p.z - r.last.z), v = d / Math.max(1, dt) * 1000; r.v = (r.v || 0) * 0.75 + Math.min(v, 30) * 0.25; gaitStep(r, d, sc); }
    r.last = r.last || new THREE.Vector3(); r.last.copy(p);
    const canWalk = st !== 'cards' && st !== 'slot' && st !== 'bar' && st !== 'sit', walking = r.v > 0.3 && canWalk;
    if (av.userData.waveUntil > t) st = 'wave';
    else if (av.userData.tell && st === 'cards') st = av.userData.tell === 'bluff' ? 'tellBluff' : 'tellStrong';
    else if (st === 'stand' && av.userData.hand) st = 'hold';
    const P = poseOf(st, t, r.ph, _rq);
    // ease in and out of walking instead of snapping between poses
    r.gw = (r.gw || 0) + ((walking ? 1 : 0) - (r.gw || 0)) * Math.min(1, dt / 140);
    if (r.gw > 0.01 && canWalk) { poseOf('walk', r.phase, r.ph, _rw, runOf(r.v, sc)); if (st === 'hold') { _rw[9] = P[9]; _rw[10] = P[10]; } poseMix(P, _rw, r.gw, P); }
    if (r.k < 1) { r.k = Math.min(1, r.k + dt / 450); poseMix(r.from, P, r.k * r.k * (3 - 2 * r.k), r.P); } else r.P.set(P);
    rigApply(av, r.P);
    // weight shifts side to side over each planted foot, and the body leans into turns like a real walker
    { let dy = av.rotation.y - (r.lyaw == null ? av.rotation.y : r.lyaw); while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; r.lyaw = av.rotation.y;
      const rate = dy / Math.max(1, dt) * 1000; r.bk = (r.bk || 0) + (Math.max(-0.16, Math.min(0.16, -rate * 0.05)) - (r.bk || 0)) * Math.min(1, dt / 120);
      const w = canWalk ? r.gw : 0, sw = Math.sin(r.phase || 0) * 0.05 * w;
      r.g.rotation.z = r.bk * w + sw; r.g.position.x = sw * 0.3; if (r.pelvis) { r.pelvis.rotation.z = -sw * 0.6; r.pelvis.position.x = sw * 0.25; } }
    if (av.userData.sweat && av.userData.sweat.visible) av.userData.sweat.position.y = 1.16 - ((t * 0.00045 + r.ph) % 1) * 0.32;
    if (r.fan) { const fl = st === 'deal' ? win(t, r.ph + 0.5, 17, 2.4) : -1, on = fl >= 0; r.fan.visible = r.chip.visible = on; if (on) { const k = Math.sin(fl * Math.PI); r.fan.children.forEach(c => { c.rotation.z = (c.userData.k - 2) * 0.34 * k; }); r.chip.rotation.z = t * 0.02; } }
  }
}

/* ---- the crowd version: the same rig, written straight into instanced meshes ---- */
const _rm = [0, 1, 2, 3, 4, 5].map(() => new THREE.Matrix4()), _rr = new THREE.Matrix4(), _rt = new THREE.Matrix4();
const tr = (m, x, y, z) => m.multiply(_rt.makeTranslation(x, y, z));
const rx = (m, a) => m.multiply(_rt.makeRotationX(a));
const rz = (m, a) => m.multiply(_rt.makeRotationZ(a));
// root: world matrix of the person (position, facing, scale). Writes legs, shoes, arms and hands at index i.
function rigInstances(root, P, i, M) {
  const hy = P[0] + RIG.hipY * RIG.up, sy = P[0] + RIG.shY * RIG.up;
  for (let s = 0; s < 2; s++) {
    const sx = s ? 1 : -1, j = i * 2 + s;
    const hip = _rm[0].copy(root); tr(hip, sx * RIG.hipX, hy, P[2] * 1.5); rx(hip, P[3 + s * 2]);
    _rm[1].copy(hip); tr(_rm[1], 0, -RIG.thigh / 2, 0); M.thigh.setMatrixAt(j, _rm[1]);
    const knee = _rm[2].copy(hip); tr(knee, 0, -RIG.thigh, 0); rx(knee, P[4 + s * 2]);
    _rm[1].copy(knee); tr(_rm[1], 0, -RIG.shin / 2, 0); M.shin.setMatrixAt(j, _rm[1]);
    tr(knee, 0, -RIG.shin, 0); rx(knee, -(P[3 + s * 2] + P[4 + s * 2])); tr(knee, 0, -0.03, 0.05); M.shoe.setMatrixAt(j, knee);
    const sh = _rm[3].copy(root); tr(sh, sx * RIG.shX * RIG.up, sy, P[2] * 0.8 + P[1] * 0.5); rx(sh, P[7 + s * 2]); rz(sh, sx * P[11 + s]);
    _rm[1].copy(sh); tr(_rm[1], 0, -RIG.upper / 2, 0); M.upper.setMatrixAt(j, _rm[1]);
    tr(sh, 0, -RIG.upper, 0); rx(sh, P[8 + s * 2]);
    _rm[1].copy(sh); tr(_rm[1], 0, -RIG.fore / 2, 0); M.fore.setMatrixAt(j, _rm[1]);
    tr(sh, 0, -RIG.fore - 0.02, 0); M.hand.setMatrixAt(j, sh);
  }
  if (M.pelvis) { _rm[1].copy(root); tr(_rm[1], 0, hy + 0.02, P[2] * 1.2); rx(_rm[1], P[1] * 0.5); M.pelvis.setMatrixAt(i, _rm[1]); }
  // the bean itself: returns the matrix of the body group (hats, eyes etc hang off this)
  const up = _rm[4].copy(root); tr(up, 0, P[0], P[2] * 0.8); rx(up, P[1]); up.multiply(_rt.makeScale(RIG.up, RIG.up, RIG.up));
  return up;
}
function rigSet(av, state) { const r = av && av.userData.rig; if (!r) return; r.state = state; r.k = 1; rigApply(av, poseOf(state, performance.now(), r.ph, r.P)); }
// show or clear a bot's tell (and a bead of sweat on a nervous bluffer)
function tellOn(av, k) {
  const u = av.userData; if ((u.tell || null) === (k || null)) return; u.tell = k || null;
  if (!u.sweat) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), avMat('sweat', () => new THREE.MeshPhysicalMaterial({ color: 0x9fd8ff, roughness: 0.05, transmission: 0.3, transparent: true, opacity: 0.85 }))); d.scale.set(0.8, 1.25, 0.8); d.position.set(0.34, 1.12, 0.28); (u.rig ? u.rig.g : av).add(d); u.sweat = d; }
  u.sweat.visible = k === 'bluff';
}

/* =====================================================================================================
   FELT 5: a full-size casino floor, laid out the way Bellagio-style Las Vegas floors are.
   - You walk in the front doors onto a marble "racetrack" aisle that loops the whole floor.
   - Inside the loop: the table-games pit, the Grand Wheel facing the doors and a round bar in the middle.
   - Off the loop: the poker room (left wing), slot pods of back-to-back banks (right wing),
     the conservatory with the Christmas tree (front left), cashier, shop and darts (front right),
     and a back promenade with the water wall and the doors to Classic FELT and private rooms.
   Everything walkable is on one navigation grid, so you and the guests path around things.
   ===================================================================================================== */
// The new floor goes live with the Grand Update (midnight CT, Monday Dec 14). Before that, ?v5=1 previews it.
let G5ON = false;
function v5Wanted() { try { return /[?&]v5=1/.test(location.search) || Date.now() >= Date.parse('2026-12-14T06:00:00Z'); } catch (e) { return false; } }
const LOOP = { x0: -22, x1: 22, z0: -30, z1: 24, w: 5 };
const TREE5 = { x: -36, z: 19 };
const BAR5 = { x: 0, z: -6, r: 3.9 };
const DARTS5 = { x: 47.2, z: -12 };   // under the right wing (the wall further along is the Turf Club window)
const PR5 = { x0: -48, x1: -24.5, z0: -30, z1: 2, door0: -14, door1: -6 };   // poker room walls and its doorway
const LAYOUT5 = [
  // Hold'em is the heart of the house: tables 1-4 sit in the center pit around the bar, where everyone walks past
  { kind: 'table', game: 'poker', slot: 0, num: 1, x: -12.2, z: -1.5, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 1, num: 2, x: 12.2, z: -1.5, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 2, num: 3, x: -12.2, z: -13.5, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 3, num: 4, x: 12.2, z: -13.5, label: "HOLD'EM" },
  // blackjack and In-Between have the walled table-games room on the left
  { kind: 'table', game: 'blackjack', slot: 0, num: 5, x: -30.4, z: -3, label: 'BLACKJACK' },
  { kind: 'table', game: 'blackjack', slot: 1, num: 6, x: -30.4, z: -25, label: 'BLACKJACK' },
  { kind: 'table', game: 'inbetween', slot: 0, num: 7, x: -41, z: -3, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'inbetween', slot: 1, num: 8, x: -41, z: -25, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'craps', slot: 0, num: 9, x: -41, z: -14, label: 'CRAPS' },
  { kind: 'table', game: 'roulette', slot: 0, num: 10, x: -30.4, z: -14, label: 'ROULETTE' },
  // upstairs in the High Limit salon: executive tables for 100/200 blinds and up (the server's high stakes land here)
  { kind: 'table', game: 'poker', slot: 4, hslot: 0, hi: true, num: 11, x: -42.5, z: -27.5, y: 6, lvl: 1, label: "HIGH LIMIT HOLD'EM" },
  { kind: 'table', game: 'blackjack', slot: 2, hslot: 0, hi: true, num: 13, x: -42.5, z: -6.5, y: 6, lvl: 1, label: 'HIGH LIMIT BLACKJACK' }
];
// slot pods: two banks back to back, machines facing out on both sides (how real floors cluster slots)
for (const [c, z] of [[30.5, -21], [41.5, -21], [30.5, -7], [30.5, 6.5], [41.5, 6.5], [30.5, -14], [30.5, 0], [41.5, 0]]) {
  const k = LAYOUT5.filter(l => l.game === 'slots').length;
  LAYOUT5.push({ kind: 'table', game: 'slots', slot: k, x: c + 0.5, z, ry: Math.PI / 2, label: 'SLOTS', tx: c, tz: z });
  LAYOUT5.push({ kind: 'table', game: 'slots', slot: k + 1, x: c - 0.5, z, ry: -Math.PI / 2, label: 'SLOTS', notag: true });
}



// ---------- materials ----------
function mat5() {
  if (mat5.m && mat5.m.T === T) return mat5.m;
  const brass = new THREE.MeshStandardMaterial({ color: T.metal, metalness: 1, roughness: 0.3 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.35, metalness: 0.1 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xcfe4ea, roughness: 0.04, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide });
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false });
  return (mat5.m = { T, brass, stone, glass, glow });
}
const floorTexs = [];
function floorTexOf(draw, rep, size) { const t = canvasTex(size || 512, size || 512, draw, rep); t.anisotropy = lite ? 4 : 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; floorTexs.push(t); return t; }
// ---------- procedural surfaces (graphics pass): tileable noise, real veined marble, woven carpet, wood grain, normal maps ----------
// Full detail on capable machines; light mode (Chromebooks) gets half-size maps and no normal maps, so it costs the same as before.
const GFX5 = { cache: new Map(), aux: new WeakMap() };   // aux: texture -> { normal, rough } (kept off userData: clone() deep-copies that as JSON)
const aux5 = t => { let a = GFX5.aux.get(t); if (!a) GFX5.aux.set(t, a = {}); return a; };
function rng5(seed) { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
// tileable value noise on an N x N lattice; returns f(u, v) for u, v in [0, 1)
function vnoise5(N, seed) {
  const r = rng5(seed), g = new Float32Array(N * N); for (let i = 0; i < g.length; i++) g[i] = r();
  return (u, v) => {
    const x = u * N, y = v * N, xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x0 = ((xi % N) + N) % N, y0 = ((yi % N) + N) % N, x1 = (x0 + 1) % N, y1 = (y0 + 1) % N;
    const a = g[y0 * N + x0], b = g[y0 * N + x1], c = g[y1 * N + x0], d = g[y1 * N + x1];
    return a + (b - a) * fx + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy;
  };
}
function fbm5(seed, base, oct) { const ns = []; for (let o = 0; o < oct; o++) ns.push(vnoise5(base << o, seed + o * 977)); return (u, v) => { let s = 0, a = 0.5, t = 0; for (const n of ns) { s += n(u, v) * a; t += a; a *= 0.5; } return s / t; }; }
const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
const hexRGB = h => { const n = typeof h === 'number' ? h : parseInt(String(h).replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };   // sRGB bytes, as drawn on a canvas
// turn a height field into a tangent-space normal map (wraps at the edges so it tiles)
function normalTex5(H, w, h, strength) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const l = H[y * w + (x - 1 + w) % w], r = H[y * w + (x + 1) % w], u = H[((y - 1 + h) % h) * w + x], dn = H[((y + 1) % h) * w + x];
    let nx = (l - r) * strength, ny = (u - dn) * strength, nz = 1; const k = 1 / Math.hypot(nx, ny, nz); nx *= k; ny *= k; nz *= k;
    const i = (y * w + x) * 4; d[i] = (nx * 0.5 + 0.5) * 255; d[i + 1] = (ny * 0.5 + 0.5) * 255; d[i + 2] = (nz * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function greyTex5(V, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let i = 0; i < w * h; i++) { const v = clamp01(V[i]) * 255; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function finishTex5(t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = lite ? 4 : 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; floorTexs.push(t); return t; }
// draw a motif at (x, y) and at its wrapped copies so the pattern tiles seamlessly
function wrapAt5(w, h, x, y, fn) { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) fn(x + dx, y + dy); }

// a woven casino carpet: scrolling vines, layered rosettes and a fine lattice on a mottled ground, with tufted pile
function carpetPro5(base, a, b, seed) {
  const key = 'c' + base + a + b + lite; if (GFX5.cache.has(key)) return GFX5.cache.get(key);
  const S = lite ? 512 : 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const ca = new THREE.Color(a), cb = new THREE.Color(b), cbase = new THREE.Color(base);
  const mix = (p, q, t) => '#' + p.clone().lerp(q, t).getHexString();
  const dark = '#' + cbase.clone().multiplyScalar(0.62).getHexString(), mid = mix(cbase, cb, 0.55), gold = '#' + ca.getHexString(), goldDim = mix(ca, cbase, 0.45), soft = mix(cb, ca, 0.3);
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  const u = S / 1024;
  // background lattice of small diamonds
  g.fillStyle = mix(cbase, cb, 0.35); for (let y = 0; y < S; y += 32 * u) for (let x = (y / (32 * u)) % 2 ? 16 * u : 0; x < S; x += 32 * u) { g.beginPath(); g.moveTo(x, y - 4 * u); g.lineTo(x + 4 * u, y); g.lineTo(x, y + 4 * u); g.lineTo(x - 4 * u, y); g.fill(); }
  // big ogee frame: curved diamonds linking the rosettes
  g.lineCap = 'round';
  const ogee = (x, y, R, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y - R); g.bezierCurveTo(x + R * 0.15, y - R * 0.45, x + R * 0.55, y - R * 0.15, x + R, y); g.bezierCurveTo(x + R * 0.55, y + R * 0.15, x + R * 0.15, y + R * 0.45, x, y + R); g.bezierCurveTo(x - R * 0.15, y + R * 0.45, x - R * 0.55, y + R * 0.15, x - R, y); g.bezierCurveTo(x - R * 0.55, y - R * 0.15, x - R * 0.15, y - R * 0.45, x, y - R); g.stroke(); };
  wrapAt5(S, S, S / 2, S / 2, (x, y) => { ogee(x, y, S / 2, dark, 26 * u); ogee(x, y, S / 2, goldDim, 5 * u); });
  // acanthus leaves: a curled leaf shape, filled then veined
  const leaf = (x, y, ang, L, col, vein) => { g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.25, -L * 0.32, L * 0.75, -L * 0.36, L, -L * 0.05); g.bezierCurveTo(L * 0.8, L * 0.02, L * 0.92, L * 0.18, L * 0.7, L * 0.16); g.bezierCurveTo(L * 0.5, L * 0.22, L * 0.25, L * 0.16, 0, 0); g.fill(); g.strokeStyle = vein; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(L * 0.05, -L * 0.02); g.quadraticCurveTo(L * 0.5, -L * 0.16, L * 0.95, -L * 0.06); g.stroke(); g.restore(); };
  const rosette = (x, y, R) => {
    for (let k = 0; k < 8; k++) leaf(x, y, k / 8 * Math.PI * 2 + 0.2, R * 1.5, mid, goldDim);
    for (let ring = 0; ring < 3; ring++) { const rr = R * (0.85 - ring * 0.25), n = 10 - ring * 2; g.fillStyle = ring === 1 ? soft : ring === 2 ? gold : goldDim;
      for (let k = 0; k < n; k++) { const an = (k + ring * 0.5) / n * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(an) * rr * 0.55, y + Math.sin(an) * rr * 0.55, rr * 0.42, rr * 0.2, an, 0, Math.PI * 2); g.fill(); } }
    g.fillStyle = dark; g.beginPath(); g.arc(x, y, R * 0.18, 0, Math.PI * 2); g.fill(); g.fillStyle = gold; g.beginPath(); g.arc(x, y, R * 0.1, 0, Math.PI * 2); g.fill();
  };
  // tone-on-tone damask under everything: big soft leaves radiating from each medallion
  const tone = mix(cbase, cb, 0.3), tone2 = mix(cbase, cb, 0.18);
  for (const [cx, cy, L] of [[0, 0, 250], [S / 2, S / 2, 210]]) wrapAt5(S, S, cx, cy, (x, y) => { for (let k = 0; k < 8; k++) leaf(x, y, k / 8 * Math.PI * 2 + Math.PI / 8, L * u, k % 2 ? tone : tone2, tone); });
  for (const [cx, cy] of [[S / 2, 0], [0, S / 2]]) wrapAt5(S, S, cx, cy, (x, y) => { for (let k = 0; k < 4; k++) leaf(x, y, k * Math.PI / 2, 120 * u, tone2, tone); });
  wrapAt5(S, S, S / 2, S / 2, (x, y) => { ogee(x, y, S / 2, dark, 22 * u); ogee(x, y, S / 2, goldDim, 5 * u); });
  wrapAt5(S, S, 0, 0, (x, y) => rosette(x, y, 120 * u)); wrapAt5(S, S, S / 2, S / 2, (x, y) => rosette(x, y, 92 * u));
  // scrolling vines with small blossoms between the rosettes
  const r = rng5(seed || 7);
  for (const [cx, cy] of [[S / 2, 0], [0, S / 2]]) wrapAt5(S, S, cx, cy, (x, y) => {
    g.strokeStyle = goldDim; g.lineWidth = 4 * u;
    for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.moveTo(x, y); const ex = x + Math.cos(an) * 150 * u, ey = y + Math.sin(an) * 150 * u; g.bezierCurveTo(x + Math.cos(an + 0.9) * 80 * u, y + Math.sin(an + 0.9) * 80 * u, ex + Math.cos(an - 1.4) * 60 * u, ey + Math.sin(an - 1.4) * 60 * u, ex, ey); g.stroke();
      leaf(ex, ey, an + 2.2, 46 * u, mid, gold); leaf(x + Math.cos(an) * 70 * u, y + Math.sin(an) * 70 * u, an - 1.1, 38 * u, mid, goldDim);
      g.fillStyle = gold; for (let j = 0; j < 5; j++) { const t = j / 5 * Math.PI * 2; g.beginPath(); g.arc(ex + Math.cos(t) * 9 * u, ey + Math.sin(t) * 9 * u, 5 * u, 0, Math.PI * 2); g.fill(); } }
    g.fillStyle = soft; g.beginPath(); g.arc(x, y, 18 * u, 0, Math.PI * 2); g.fill(); g.fillStyle = dark; g.beginPath(); g.arc(x, y, 8 * u, 0, Math.PI * 2); g.fill();
  });
  void r;
  // mottle and tufted pile, per pixel; the pile also becomes a soft normal map
  const im = g.getImageData(0, 0, S, S), d = im.data, mot = fbm5(seed || 3, 4, 4), H = lite ? null : new Float32Array(S * S), rr = rng5((seed || 3) * 31);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, m = 0.97 + mot(x / S, y / S) * 0.26, tuft = ((x >> 1) + (y >> 1)) & 1 ? 1.0 : 0.94, f = m * tuft * (0.93 + rr() * 0.14), o = i * 4;
    const lum = (d[o] + d[o + 1] + d[o + 2]) / 765;
    d[o] = Math.min(255, d[o] * f); d[o + 1] = Math.min(255, d[o + 1] * f); d[o + 2] = Math.min(255, d[o + 2] * f);
    if (H) H[i] = tuft * 0.6 + rr() * 0.4 + lum * 0.8;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; finishTex5(t);
  if (H) aux5(t).normal = normalTex5(H, S, S, 1.2);
  aux5(t).tile = 0.62;   // a real casino carpet repeats about every 2 m
  GFX5.cache.set(key, t); return t;
}

// polished marble tiles: cloudy stone with sparse branching veins (ridged noise), every tile cut from a different part of the block, fine grout
// kind: 'crema' (warm cream, the racetrack), 'calacatta' (bright white, gold-grey veins), 'nero' (black, white veins)
function marblePro5(kind, tiles) {
  const key = 'm' + kind + tiles + lite; if (GFX5.cache.has(key)) return GFX5.cache.get(key);
  const S = lite ? 512 : 1024, N = tiles || 2, ts = S / N, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data;
  const P = { crema: { a: '#c9b494', b: '#e4d6bd', v: '#9c7f58', v2: '#f7efe0' }, calacatta: { a: '#e6e1d8', b: '#f7f4ee', v: '#8d8376', v2: '#c9a66a' }, nero: { a: '#141416', b: '#25252b', v: '#e8e4dc', v2: '#8a7a5a' } }[kind] || {};
  const A = hexRGB(P.a), B = hexRGB(P.b), V = hexRGB(P.v), V2 = hexRGB(P.v2);
  const warp = fbm5(11, 3, 4), ridge = fbm5(17, 2, 5), ridge2 = fbm5(29, 3, 5), cloud = fbm5(23, 3, 5), mask = fbm5(37, 2, 3), mask2 = fbm5(43, 2, 3);
  const H = lite ? null : new Float32Array(S * S), Rg = lite ? null : new Float32Array(S * S), grout = Math.max(1.5, S / 512 * 1.6);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const tx = Math.floor(x / ts), ty = Math.floor(y / ts), lx = (x - tx * ts) / ts, ly = (y - ty * ts) / ts, ti = tx * 7 + ty * 13;
    // each tile samples its own window of the block, stretched along a vein direction
    let u = (lx * 0.42 + ti * 0.173) % 1, v = (ly * 0.42 + ti * 0.311) % 1;
    const w = warp(u, v); u = (u + w * 0.18) % 1; v = (v + w * 0.12) % 1;
    const r1 = 1 - Math.abs(ridge(u, v * 0.6) * 2 - 1), r2 = 1 - Math.abs(ridge2(v, u) * 2 - 1);
    const m = mask(u, v), vein = Math.pow(r1, 22) * clamp01((m - 0.3) * 3), vein2 = Math.pow(r2, 45) * clamp01((mask2(u, v) - 0.38) * 3) * 0.6;
    const base = cloud(u, v), o = (y * S + x) * 4;
    let rr = A[0] + (B[0] - A[0]) * base, gg = A[1] + (B[1] - A[1]) * base, bb = A[2] + (B[2] - A[2]) * base;
    const k1 = clamp01(vein * 0.85), k2 = clamp01(vein2);
    rr += (V[0] - rr) * k1; gg += (V[1] - gg) * k1; bb += (V[2] - bb) * k1; rr += (V2[0] - rr) * k2; gg += (V2[1] - gg) * k2; bb += (V2[2] - bb) * k2;
    const ex = Math.min(x - tx * ts, (tx + 1) * ts - 1 - x, y - ty * ts, (ty + 1) * ts - 1 - y), inG = ex < grout;
    if (inG) { rr *= 0.6; gg *= 0.58; bb *= 0.55; }
    d[o] = rr; d[o + 1] = gg; d[o + 2] = bb; d[o + 3] = 255;
    if (H) { const i = y * S + x; H[i] = inG ? 0 : Math.min(1, ex / (grout * 2)); Rg[i] = inG ? 0.9 : 0.1 + (1 - base) * 0.1 + k1 * 0.08; }
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; finishTex5(t);
  if (H) { aux5(t).normal = normalTex5(H, S, S, 2.5); aux5(t).rough = greyTex5(Rg, S, S); }
  GFX5.cache.set(key, t); return t;
}

// walnut wall panels: book-matched grain in raised panels with a moulded frame, dado rail and dark base
function wallPro5(col, trim) {
  const key = 'w' + col + trim + lite; if (GFX5.cache.has(key)) return GFX5.cache.get(key);
  const W = lite ? 512 : 1024, Hh = W / 2, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'), im = g.createImageData(W, Hh), d = im.data;
  const C = hexRGB(col), T2 = hexRGB('#' + new THREE.Color(trim).getHexString()), grain = fbm5(5, 4, 5), ring = fbm5(9, 8, 3);
  const H = lite ? null : new Float32Array(W * Hh), pw = W / 4;   // four panels across
  const dado = 0.8, base = 0.86, top = 0.06;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const fy = y / Hh, px = Math.floor(x / pw), lx = (x - px * pw) / pw, mx = px % 2 ? 1 - lx : lx;   // mirrored (book-matched)
    const gr = grain(mx * 0.25, fy * 0.06 + px * 0.21), rg = Math.sin((mx * 30 + gr * 18 + ring(mx * 0.3, fy * 0.3) * 6) * Math.PI);
    let f = 0.78 + gr * 0.35 + rg * 0.06; let h = 0.5;
    // panel frame: inset rectangle with a bevel
    const inP = fy > top + 0.04 && fy < dado - 0.05, ex = Math.min(lx - 0.07, 0.93 - lx) * pw, ey = Math.min((fy - top - 0.06) * Hh, (dado - 0.07 - fy) * Hh), e = Math.min(ex, ey);
    if (inP && e > 0) { h = 0.5 + Math.min(1, e / 10) * 0.35; if (e < 3) f *= 1.18; }
    else if (inP && e > -5) { h = 0.3; f *= 0.6; }
    if (lx < 0.008 || lx > 0.992) { f *= 0.45; h = 0.1; }
    let rr = C[0] * f, gg = C[1] * f, bb = C[2] * f;
    if (fy > base) { rr *= 0.42; gg *= 0.42; bb *= 0.42; h = 0.6; }
    if (Math.abs(fy - base) < 0.008 || Math.abs(fy - dado) < 0.006 || Math.abs(fy - top) < 0.005) { rr = T2[0] * 0.9; gg = T2[1] * 0.9; bb = T2[2] * 0.9; h = 0.9; }
    const o = (y * W + x) * 4; d[o] = Math.min(255, rr); d[o + 1] = Math.min(255, gg); d[o + 2] = Math.min(255, bb); d[o + 3] = 255; if (H) H[y * W + x] = h + gr * 0.04;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = lite ? 2 : 8;
  if (H) { aux5(t).normal = normalTex5(H, W, Hh, 3); aux5(t).normal.wrapT = THREE.ClampToEdgeWrapping; }
  GFX5.cache.set(key, t); return t;
}
// material from a library texture, carrying its normal and roughness maps at the same tiling (Standard unless clearcoat is asked for)
function surfMat5(tex, w, d, tile, opt) {
  tile *= (GFX5.aux.get(tex) || {}).tile || 1;
  const rep = (src) => { if (!src) return null; const t = src.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / tile, d / tile); return t; };
  const o = Object.assign({ map: rep(tex), roughness: 0.9 }, opt || {}), a = GFX5.aux.get(tex) || {}, nm = rep(a.normal), rm = rep(a.rough);
  if (nm) { o.normalMap = nm; o.normalScale = new THREE.Vector2(o.nScale || 0.6, o.nScale || 0.6); }
  if (rm) { o.roughnessMap = rm; o.roughness = 1; }
  delete o.nScale;
  return (o.clearcoat && !lite) ? new THREE.MeshPhysicalMaterial(o) : (delete o.clearcoat, delete o.clearcoatRoughness, new THREE.MeshStandardMaterial(o));
}

// shared fine-surface maps for furniture: leather grain, wood grain, cloth weave (normal maps only on full detail)
function leatherNormal5() {
  if (lite) return null; if (GFX5.leather) return GFX5.leather;
  const S = 512, H = new Float32Array(S * S), n1 = vnoise5(96, 3), n2 = fbm5(5, 24, 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S, a = n1(u, v); H[y * S + x] = Math.pow(a, 0.6) * 0.7 + n2(u, v) * 0.3; }
  return (GFX5.leather = normalTex5(H, S, S, 1.6));
}
function clothNormal5() {
  if (lite) return null; if (GFX5.cloth) return GFX5.cloth;
  const S = 256, H = new Float32Array(S * S), n = vnoise5(64, 8);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const wv = ((x >> 1) + (y >> 1)) & 1 ? Math.sin(x * 0.785) : Math.sin(y * 0.785); H[y * S + x] = wv * 0.25 + n(x / S, y / S) * 0.5; }
  return (GFX5.cloth = normalTex5(H, S, S, 0.9));
}
// light-grey grain that multiplies a material's own colour, so every theme keeps its wood tone
function woodGrain5() {
  if (GFX5.wood) return GFX5.wood;
  const S = lite ? 256 : 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data;
  const gr = fbm5(13, 4, 5), rg = fbm5(19, 6, 3), H = lite ? null : new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, w = gr(u * 0.5, v * 2) , ring = Math.sin((u * 24 + w * 10 + rg(u, v) * 3) * Math.PI);
    const f = 0.72 + w * 0.3 + ring * 0.08, o = (y * S + x) * 4, val = Math.min(255, f * 255); d[o] = val; d[o + 1] = val * 0.97; d[o + 2] = val * 0.93; d[o + 3] = 255; if (H) H[y * S + x] = ring * 0.15 + w * 0.2;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = lite ? 2 : 8;
  if (H) aux5(t).normal = normalTex5(H, S, S, 1.2);
  return (GFX5.wood = t);
}
// upgrade the shared furniture materials in place: grain, weave and stitching detail without new draw calls
function furnish5(M) {
  try {
    const ln = leatherNormal5(), cn = clothNormal5(), wg = woodGrain5(), wn = (GFX5.aux.get(wg) || {}).normal;
    const set = (m, o) => { if (m) { Object.assign(m, o); m.needsUpdate = true; } };
    const rep = (t, n) => { if (!t) return null; const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(n, n); return c; };
    if (ln) { set(M.leather, { normalMap: rep(ln, 3), normalScale: new THREE.Vector2(0.35, 0.35) }); set(M.chair, { normalMap: rep(ln, 2), normalScale: new THREE.Vector2(0.45, 0.45) }); }
    if (cn && M.felt) set(M.felt, { normalMap: rep(cn, 18), normalScale: new THREE.Vector2(0.25, 0.25) });
    set(M.wood, Object.assign({ map: rep(wg, 1.5) }, wn ? { normalMap: rep(wn, 1.5), normalScale: new THREE.Vector2(0.2, 0.2) } : {}));
  } catch (e) { console.warn('furnish', e); }
}
// merge several geometries (each with its own placement) into one, so a many-part model is still one instanced draw
function mergeGeo5(parts) {
  const pos = [], nor = [], uv = [];
  for (const [g0, m] of parts) {
    const g = (g0.index ? g0.toNonIndexed() : g0.clone()); if (m) g.applyMatrix4(m);
    const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv ? g.attributes.uv.array : new Float32Array(P.length / 3 * 2);
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); } for (let i = 0; i < U.length; i++) uv.push(U[i]);
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return out;
}
// a real casino swivel chair: padded seat on a wooden frame, curved tufted back with a wood cap, armrests, a five-star base on casters
const CHAIR5 = {
  seat: () => new RoundedBoxGeometry(0.66, 0.16, 0.6, 2, 0.075),
  frame: () => mergeGeo5([[new RoundedBoxGeometry(0.7, 0.07, 0.64, 1, 0.025), M4(0, 0, 0)], [new THREE.BoxGeometry(0.07, 0.06, 0.52), M4(-0.36, 0.25, -0.02)], [new THREE.BoxGeometry(0.07, 0.06, 0.52), M4(0.36, 0.25, -0.02)],
    [new THREE.CylinderGeometry(0.022, 0.022, 0.25, 6, 1, true), M4(-0.36, 0.13, 0.18)], [new THREE.CylinderGeometry(0.022, 0.022, 0.25, 6, 1, true), M4(0.36, 0.13, 0.18)]]),
  back: () => { const s = new THREE.Shape(), r0 = 0.44, r1 = 0.52, a = 0.95; s.absarc(0, 0, r1, -Math.PI / 2 - a, -Math.PI / 2 + a, false); s.absarc(0, 0, r0, -Math.PI / 2 + a, -Math.PI / 2 - a, true);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 2, curveSegments: 12 }); g.rotateX(Math.PI / 2); g.translate(0, 0.25, 0.1); return g; },
  cap: () => { const g = new THREE.TorusGeometry(0.48, 0.045, 6, 16, 1.9); g.rotateZ(-Math.PI / 2 - 0.95); g.rotateX(Math.PI / 2); g.translate(0, 0, 0.1); return g; },
  stem: () => new THREE.CylinderGeometry(0.045, 0.06, 0.62, 12),
  star: () => { const parts = []; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; if (lite) return new THREE.CylinderGeometry(0.3, 0.34, 0.05, 16).translate(0, 0.03, 0); parts.push([new THREE.BoxGeometry(0.34, 0.045, 0.07), M4(Math.cos(a) * 0.17, 0.09, Math.sin(a) * 0.17, 0, -a, -0.12)], [new THREE.SphereGeometry(0.035, 6, 4), M4(Math.cos(a) * 0.33, 0.035, Math.sin(a) * 0.33)]); } return mergeGeo5(parts); },
};
function chair5(P, x, z, ry) {
  const C = P.clone().multiply(M4(x, 0, z, 0, ry, 0)), part = (k, geo, mat, m) => inst(k, geo, mat, C.clone().multiply(m));
  part('ch5Seat', CHAIR5.seat, M.chair, M4(0, 0.86, 0.02));
  part('ch5Frame', CHAIR5.frame, M.wood, M4(0, 0.75, 0.02));
  part('ch5Back', CHAIR5.back, M.chair, M4(0, 1.27, 0, 0.08));
  part('ch5Cap', CHAIR5.cap, M.wood, M4(0, 1.54, 0, 0.08));
  part('ch5Stem', CHAIR5.stem, M.metal, M4(0, 0.42, 0));
  part('ch5Star', CHAIR5.star, M.metal, M4(0, 0, 0));
}

// reflections of the casino itself: after the floor is built, photograph it once from the middle of the room (a cube map) and use that
// as the light every shiny surface reflects (brass, marble, glass, lacquer). One-time cost at load; nothing extra per frame.
let envRT5 = null;
function envCapture5() {
  try {
    const size = lite ? 128 : 256, rt = new THREE.WebGLCubeRenderTarget(size, { type: THREE.HalfFloatType, generateMipmaps: false });
    const cc = new THREE.CubeCamera(0.3, 160, rt); cc.position.set(0, 3.0, 9); scene.add(cc);
    const keepE = scene.environment, keepI = scene.environmentIntensity; scene.environment = envTex; scene.environmentIntensity = T.env;
    const bg = scene.background; cc.update(R, scene); scene.background = bg; scene.remove(cc);
    if (!pmrem) pmrem = new THREE.PMREMGenerator(R);
    const pm = pmrem.fromCubemap(rt.texture); rt.dispose();
    if (envRT5) envRT5.dispose(); envRT5 = pm;
    scene.environment = pm.texture; scene.environmentIntensity = keepI * 1.25; void keepE;
  } catch (e) { console.warn('env capture', e); }
}

// finishing touches after the floor is built (graphics pass): a lit coffered ceiling and soft light shafts over the tables
function cofferTex5() {
  const S = lite ? 256 : 512;
  return canvasTex(S, S, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, w * 0.05, w / 2, h / 2, w * 0.62); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(0.6, '#efe6d6'); gr.addColorStop(1, '#b9ab94'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const u = w / 512;
    // stepped frame of the recess: dark shadow line, then gilded mouldings
    const frame = (inset, col, lw) => { g.strokeStyle = col; g.lineWidth = lw * u; g.strokeRect(inset * u, inset * u, w - inset * 2 * u, h - inset * 2 * u); };
    frame(10, 'rgba(70,60,48,.5)', 20); frame(26, '#e2bf72', 5); frame(36, 'rgba(120,104,84,.3)', 6); frame(48, '#f0d08a', 3);
    noise(g, w, h, 4000 * u, 0.04);
  });
}
function gfxPost5() {
  try {
    const CH = ceilH();
    // the ceiling slab's underside becomes a gilded coffer grid, one coffer per 4 m bay between the beams
    for (const o of scene.children) {
      if (!o.isMesh || !o.userData.ceil || !o.geometry || o.geometry.type !== 'BoxGeometry' || o.geometry.parameters.width < 40) continue;
      const t = cofferTex5(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.geometry.parameters.width / 4, o.geometry.parameters.depth / 4); t.offset.set(-0.125, -0.125);
      const under = new THREE.MeshStandardMaterial({ map: t, color: 0xe2dacb, emissiveMap: t, emissive: 0xfff8ee, emissiveIntensity: 0.2, roughness: 0.6, metalness: 0.1 });   // bright, plain ivory coffers with thin gold edges (calm but not dark)
      o.material = [o.material, o.material, o.material, under, o.material, o.material];
    }
    // the cove light around the top of the walls slowly cycles through soft casino colours (one material, redrawn a few times a second)
    { const glow = mat5().glow, cove = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); let n = 0;
      for (const o of scene.children) if (o.isMesh && o.material === glow && o.userData.ceil && o.geometry.type === 'BoxGeometry' && o.geometry.parameters.height < 0.1) { o.material = cove; n++; }
      if (n) { const C = [new THREE.Color(0xfff1dc), new THREE.Color(0xff5fb4), new THREE.Color(0x52e3ff), new THREE.Color(0xb98cff), new THREE.Color(0xffd35a)]; let last = 0;
        anim.push(t => { if (t - last < 120) return; last = t; const u = (t / 9000) % C.length, i = Math.floor(u), f = u - i, k = f < 0.7 ? 0 : (f - 0.7) / 0.3; cove.color.copy(C[i]).lerp(C[(i + 1) % C.length], k * k * (3 - 2 * k)); needs = true; }); } }
    // soft shafts of light falling onto every live table (the card-room look); full detail only
    if (!lite) {
      const shaft = new THREE.MeshBasicMaterial({ map: canvasTex(4, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(0.85, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
        color: 0xffd9a0, transparent: true, opacity: 0.045, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false });
      for (const L of LAYOUT) { if (L.game === 'slots') continue; const top = inMezz5(L.x, L.z) ? UP5 - 0.3 : Math.min(CH - 1, 9);
        inst('shaft5', () => new THREE.CylinderGeometry(0.45, 1, 1, 24, 1, true), shaft, M4(L.x, (top + 1.0) / 2, L.z, 0, 0, 0, L.game === 'poker' ? 2.4 : 2.0, top - 1.0, L.game === 'poker' ? 1.6 : 1.5), { noShadow: true }); }
    }
  } catch (e) { console.warn('gfxPost5', e); }
}

// casino carpet: the woven pattern above, keyed by its three colours
function carpet5(base, a, b) { return carpetPro5(base, a, b, (parseInt(base.slice(1), 16) % 97) + 1); }
// marble: the racetrack gets warm Crema, the 'light' stone is Calacatta
function marble5(rep, light) { return marblePro5(light ? 'calacatta' : 'crema', 2); }
// a flat floor piece; layers stack at clearly separate heights so nothing flickers
function slab(x, z, w, d, material, y) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = !lite; add(m); return m; }
const repMat = (tex, w, d, tile, opt) => surfMat5(tex, w, d, tile, opt);

// ---------- the room ----------
function shell5() {
  const { brass, stone } = mat5(), CH = ceilH(), W = WALL_X, Z0 = WALL_Z, Z1 = FRONT_Z + 0.6;
  const D = Z1 - Z0, cz = (Z0 + Z1) / 2;
  // floor layers: 0 = base carpet, 0.01 = zone carpets / stone, 0.02 = marble aisles, 0.03 = brass inlays
  const baseC = carpet5('#0e2318', '#c99a52', '#1b3a28');   // 5.35: holiday forest green (was midnight blue)
  slab(0, cz, W * 2, D, repMat(baseC, W * 2, D, 3.2), 0);
  const pitC = carpet5('#2a0c10', '#d1a55c', '#46161c');   // 5.35: deep crimson under the center floor
  slab(0, (LOOP.z0 + LOOP.w + LOOP.z1 - LOOP.w) / 2, (LOOP.x1 - LOOP.w) * 2, (LOOP.z1 - LOOP.z0) - LOOP.w * 2, repMat(pitC, (LOOP.x1 - LOOP.w) * 2, (LOOP.z1 - LOOP.z0) - LOOP.w * 2, 3.6), 0.01);
  const pokC = carpet5('#0d2a2c', '#c8a062', '#14444a');
  slab((PR5.x0 + PR5.x1) / 2, (PR5.z0 + PR5.z1) / 2, PR5.x1 - PR5.x0, PR5.z1 - PR5.z0, repMat(pokC, PR5.x1 - PR5.x0, PR5.z1 - PR5.z0, 3.4), 0.01);
  const stoneT = marble5(null, true);
  slab(-36, 21, 24, 30, repMat(stoneT, 24, 30, 2.4, { roughness: 0.4, clearcoat: 0.3 }), 0.01);   // conservatory stone
  // the racetrack and the foyer: polished marble with brass edges
  const mt = marble5();
  const mm = (w, d) => repMat(mt, w, d, 2.5, { roughness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.5 });
  const L = LOOP, w = L.w;
  const strips = [[0, L.z1 - w / 2, L.x1 - L.x0, w], [0, L.z0 + w / 2, L.x1 - L.x0, w], [L.x0 + w / 2, (L.z0 + L.z1) / 2, w, L.z1 - L.z0 - w * 2], [L.x1 - w / 2, (L.z0 + L.z1) / 2, w, L.z1 - L.z0 - w * 2],
    [0, (L.z1 + FRONT_Z + 0.6) / 2, 12, FRONT_Z + 0.6 - L.z1],          // the foyer from the doors
    [0, L.z0 - 5, 30, 10]];                                             // back promenade to the water wall
  for (const [x, z, sw, sd] of strips) {
    slab(x, z, sw, sd, mm(sw, sd), 0.02);
    for (const [ex, ez, ew, ed] of [[x, z - sd / 2, sw, 0.12], [x, z + sd / 2, sw, 0.12], [x - sw / 2, z, 0.12, sd], [x + sw / 2, z, 0.12, sd]]) inst('w5edge', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(ex, 0.03, ez, 0, 0, 0, ew, 0.02, ed), { noShadow: true });
  }
  // a brass compass medallion in the foyer
  const med = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.8, 96), new THREE.MeshBasicMaterial({ color: T.trim })); med.rotation.x = -Math.PI / 2; med.position.set(0, 0.03, FRONT_Z - 5.9); add(med);
  const star = new THREE.Shape(); for (let k = 0; k < 16; k++) { const r = k % 2 ? 0.6 : 2.4, a = k / 16 * Math.PI * 2; k ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const st = new THREE.Mesh(new THREE.ShapeGeometry(star), new THREE.MeshBasicMaterial({ color: T.trim, transparent: true, opacity: 0.55 })); st.rotation.x = -Math.PI / 2; st.position.set(0, 0.031, FRONT_Z - 5.9); add(st);
  // brass wayfinding inlays around the medallion, readable from where you arrive (Dec 17 spec: floor medallions with arrows)
  { const inlay = (txt, x, z, w) => { const t = canvasTex(1024, 160, (g, W, H) => { g.clearRect(0, 0, W, H); g.font = '800 80px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#3a240a'; g.strokeText(txt, W / 2, H / 2); g.fillStyle = '#9c6a22'; g.fillText(txt, W / 2, H / 2); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 160 / 1024), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 1, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.034, z); add(m); };
    inlay('\u25B2  CHIP BANK \u00B7 CASINO FLOOR', 0, FRONT_Z - 10.8, 5.6);
    inlay('\u25C0  EXCHANGE \u00B7 CARD PIT', -4.3, FRONT_Z - 7.8, 4.6);
    inlay('SPORTSBOOK \u00B7 RACES  \u25B6', 4.3, FRONT_Z - 7.8, 4.4); }
  // walls: walnut panels with a dark base; the front wall has the glass doors
  const wallTex = wallPro5(T.bright5 ? '#d6c6a8' : T.wall, T.trim);   // bright floor: light limed-oak panels instead of dark walnut
  // two panel heights per wall (one per story), and a warm wash of light from the cove that fades down the wall (no extra lights)
  const washT = canvasTex(4, 256, (g, ww, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.12, '#b8b8b8'); gr.addColorStop(0.45, '#3a3a3a'); gr.addColorStop(1, '#141414'); g.fillStyle = gr; g.fillRect(0, 0, ww, hh); });
  const wm = (len) => { const vy = Math.max(1, Math.round(CH / 7.5)), rp = (src, ry) => { const t = src.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(ry ? 1 : len / 12, ry || vy); return t; }, nm = (GFX5.aux.get(wallTex) || {}).normal;
    return new THREE.MeshStandardMaterial(Object.assign({ map: rp(wallTex), roughness: 0.55, metalness: 0.05, emissive: 0xc8bca8, emissiveIntensity: 0.6, emissiveMap: rp(washT, vy) }, nm ? { normalMap: rp(nm), normalScale: new THREE.Vector2(0.8, 0.8) } : {})); };
  // walls are boxes (not planes) so the camera never sees through them, even pressed right up against one
  const wall = (x, z, lx, lz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(lx, CH, lz), wm(Math.max(lx, lz))); b.position.set(x, CH / 2, z); add(b); };
  wall(0, Z0 - 0.3, W * 2 + 1.2, 0.6);
  if (SKY5.on()) { const d0 = SKY5.door - SKY5.dw / 2, d1 = SKY5.door + SKY5.dw / 2; wall(-W - 0.3, (Z0 - 0.6 + d0) / 2, 0.6, d0 - Z0 + 0.6); wall(-W - 0.3, (d1 + Z1 + 0.6) / 2, 0.6, Z1 + 0.6 - d1);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.6, CH - SKY5.dh, SKY5.dw + 0.2), wm(4)); hd.position.set(-W - 0.3, SKY5.dh + (CH - SKY5.dh) / 2, SKY5.door); add(hd); }
  else wall(-W - 0.3, cz, 0.6, D + 1.2);   // (the right wall has the Turf Club window: turfWall5)
  wall(-W / 2 - 4, Z1 + 0.3, W - 8, 0.6); wall(W / 2 + 4, Z1 + 0.3, W - 8, 0.6);
  { const hd = new THREE.Mesh(new THREE.BoxGeometry(16, CH - 6.3, 0.6), wm(16)); hd.position.set(0, 6.3 + (CH - 6.3) / 2, Z1 + 0.3); add(hd); }
  entrance5(Z1);
  // ceiling: a coffered grid with downlights, taller domes over the pit and the conservatory skylight
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(W * 2 + 1, 0.2, D + 1), new THREE.MeshStandardMaterial({ color: T.ceil, roughness: 1 })); ceil.position.set(0, CH + 0.1, cz); ceil.userData.ceil = true; add(ceil);
  ceiling5(CH);
  // columns around the room and along the racetrack
  const colM = T.bright5 ? surfMat5(marblePro5('calacatta', 2), 1, 6, 1, { roughness: 0.3 }) : new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.45, metalness: 0.3 });   // bright floor: polished white marble columns
  const cols = [];
  for (const z of [-30, -18, -6, 6, 18, 30]) { cols.push([-W + 0.9, z], [W - 0.9, z]); }
  for (const x of [-24, -12, 12, 24]) cols.push([x, Z0 + 0.9]);   // (±36 left out: the axe and archery ranges and their signs sit there)
  for (const [x, z] of [[LOOP.x0 - 0.9, LOOP.z1 + 0.9], [LOOP.x1 + 0.9, LOOP.z1 + 0.9]]) cols.push([x, z]);   // (the back two made way for the staircases)
  for (const [x, z] of cols) {
    // inside the upstairs wings the rooms have their own walls, so the side-wall columns stop under the balcony
    const inWing = Math.abs(x) > 40 && z < 2 && z > -34, top = inWing ? UP5 : CH;
    inst('c5', () => new THREE.CylinderGeometry(0.55, 0.6, 1, 32), colM, M4(x, top / 2, z, 0, 0, 0, 1, top, 1));
    for (const y of [0.3, top - 0.4]) inst('c5cap', () => new RoundedBoxGeometry(1.6, 0.6, 1.6, 3, 0.1), colM, M4(x, y, z));
    inst('c5ring', () => new THREE.TorusGeometry(0.62, 0.04, 8, 32), brass, M4(x, 2.2, z, Math.PI / 2), { noShadow: true });
    solids.push({ x, z, rx: 0.75, rz: 0.75, lvl: inWing ? 0 : inMezz5(x, z) ? 2 : 0 });
  }
  // a warm cove light line around the top of the walls
  for (const [x, z, ww, dd] of [[0, Z0 + 0.15, W * 2, 0.1], [-W + 0.15, cz, 0.1, D], [W - 0.15, cz, 0.1, D]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.06, dd), mat5().glow); b.position.set(x, CH - 0.7, z); b.userData.ceil = true; add(b); }
  void stone;
}
function entrance5(z) {
  const glass = new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false, transparent: true, opacity: 0.5 }), { brass } = mat5();
  for (const x of [-5.4, -2.7, 0, 2.7, 5.4]) {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(2.5, 6, 0.08), glass); pane.position.set(x, 3, z + 0.1); add(pane);
    for (const dx of [-1.27, 1.27]) inst('e5f', () => new THREE.BoxGeometry(0.1, 6.2, 0.16), brass, M4(x + dx, 3.1, z + 0.05), { noShadow: true });
  }
  const head = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 0.3), brass); head.position.set(0, 6.2, z); add(head);
  sign('FELT', 0, 8.4, z - 0.4, '#e9c98a', 9, Math.PI);
  solids.push({ x: 0, z: z + 0.3, rx: 8.2, rz: 0.5 });
}
function ceiling5(CH) {
  const beam = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.6 }), { brass } = mat5();   // ivory painted beams
  const lightM = new THREE.MeshBasicMaterial({ color: 0xfff6e6, toneMapped: false });
  const step = 4, W = WALL_X, Z0 = WALL_Z, Z1 = FRONT_Z + 0.6;
  const holes = [[0, 11, 7.5], [BAR5.x, BAR5.z, 6.5]];
  const inSky = (x, z) => x < -24.5 && z > 6.5;   // conservatory skylight
  for (let x = -W + step; x < W; x += step) inst('cb5x', () => new THREE.BoxGeometry(1, 1, 1), beam, M4(x, CH - 0.3, (Z0 + Z1) / 2, 0, 0, 0, 0.35, 0.6, Z1 - Z0), { noShadow: true, ceil: true });
  for (let z = Z0 + step; z < Z1; z += step) inst('cb5z', () => new THREE.BoxGeometry(1, 1, 1), beam, M4(0, CH - 0.3, z, 0, 0, 0, W * 2, 0.6, 0.35), { noShadow: true, ceil: true });
  for (let x = -W + step / 2; x < W; x += step) for (let z = Z0 + step / 2; z < Z1; z += step) {
    if (holes.some(([hx, hz, r]) => Math.hypot(x - hx, z - hz) < r) || inSky(x, z)) continue;
    inst('cdl5', () => new THREE.CylinderGeometry(0.22, 0.22, 0.04, 16), lightM, M4(x, CH - 0.03, z), { noShadow: true, ceil: true });
    inst('cdlr5', () => new THREE.TorusGeometry(0.27, 0.035, 6, 20), brass, M4(x, CH - 0.04, z, Math.PI / 2), { noShadow: true, ceil: true });
  }
  // a backlit glass-blossom ceiling inside the dome over the Grand Wheel
  {
    const [hx, hz, hr] = holes[0];
    const tex = canvasTex(1024, 1024, (g, w, h) => {
      const bg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); bg.addColorStop(0, '#fff1cf'); bg.addColorStop(0.6, '#e8c486'); bg.addColorStop(1, '#6b4a22'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      const cols = ['#ff8a3d', '#ffcf4a', '#e0457b', '#3fa8d8', '#7fe0a0', '#c06bff', '#ff5e5e', '#2fc4b2'];
      let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (let i = 0; i < 0; i++) {   // 5.35: the glass blossoms are gone; a plain warm glow reads calmer
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * w * 0.47, x = w / 2 + Math.cos(a) * rr, y = h / 2 + Math.sin(a) * rr, R = 26 + rnd() * 46, c = cols[i % cols.length], n = 5 + Math.floor(rnd() * 4), rot = rnd() * 6.28;
        g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = 0.62;
        for (let k = 0; k < n; k++) { g.rotate(Math.PI * 2 / n); const gr = g.createLinearGradient(0, 0, R, 0); gr.addColorStop(0, '#fff6d8'); gr.addColorStop(0.35, c); gr.addColorStop(1, c + '55'); g.fillStyle = gr; g.beginPath(); g.ellipse(R * 0.5, 0, R * 0.5, R * 0.2, 0, 0, Math.PI * 2); g.fill(); }
        g.globalAlpha = 1; g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(0, 0, R * 0.1, 0, Math.PI * 2); g.fill(); g.restore();
      }
    });
    const glassC = new THREE.Mesh(new THREE.CircleGeometry(hr - 0.3, 72), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: 0xcfc4b0 }));
    glassC.rotation.x = Math.PI / 2; glassC.position.set(hx, CH - 0.63, hz); glassC.userData.ceil = true; add(glassC);
  }
  // lit domes over the Grand Wheel and the bar
  for (const [x, z, r] of holes) {
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.3, r - 0.3, 0.5, 64, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd59a, toneMapped: false, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })); dome.position.set(x, CH - 0.25, z); dome.userData.ceil = true; add(dome);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r - 0.3, 0.08, 8, 96), brass); ring.rotation.x = Math.PI / 2; ring.position.set(x, CH - 0.52, z); ring.userData.ceil = true; add(ring);
  }
  // crystal chandeliers over the pit and the poker room
  const crystal = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, clearcoat: 1, emissive: 0xfff3d0, emissiveIntensity: 0.7 });
  for (const [x, z] of [[-12.2, -4.5], [12.2, -4.5], [-30.2, -14]]) {   // (the jumbotron hangs where the pit chandelier was)
    for (let r = 0; r < 4; r++) { const rad = 2.4 - r * 0.5, n = 24 - r * 5, y = CH - 0.9 - r * 0.45;
      const rg = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.045, 8, 64), brass); rg.rotation.x = Math.PI / 2; rg.position.set(x, y, z); add(rg);
      for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2;
        inst('gchB', () => new THREE.SphereGeometry(0.08, 10, 8), M.bulb, M4(x + Math.cos(a) * rad, y + 0.05, z + Math.sin(a) * rad), { noShadow: true });
        inst('gchC', () => new THREE.OctahedronGeometry(0.075), crystal, M4(x + Math.cos(a) * rad, y - 0.3, z + Math.sin(a) * rad, 0, 0, 0, 1, 2.4, 1), { noShadow: true }); } }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), brass); rod.position.set(x, CH - 0.45, z); add(rod);
  }
}

// ---------- poker room ----------
function pokerRoom5() {
  const { brass, glass } = mat5(), wood = M.wood, P = PR5;
  // low walnut walls with glass above (you can see the action from the racetrack) and a lit header over the way in
  const run = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ry = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2;
    const lo = new THREE.Mesh(new THREE.BoxGeometry(len, 1.1, 0.3), wood); lo.position.set(cx, 0.55, cz); lo.rotation.y = ry; add(shadowy(lo));
    const cap = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.06, 0.36), brass); cap.position.set(cx, 1.13, cz); cap.rotation.y = ry; add(cap);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(len, 1.6, 0.04), glass); gl.position.set(cx, 1.96, cz); gl.rotation.y = ry; gl.renderOrder = 1; add(gl);
    const top = new THREE.Mesh(new THREE.BoxGeometry(len + 0.04, 0.08, 0.12), brass); top.position.set(cx, 2.8, cz); top.rotation.y = ry; add(top);
    solids.push({ x: cx, z: cz, rx: Math.abs(x1 - x0) / 2 + 0.15, rz: Math.abs(z1 - z0) / 2 + 0.15 });
  };
  run(P.x1, P.z0, P.x1, P.door0); run(P.x1, P.door1, P.x1, P.z1);   // the side on the racetrack, with the doorway
  run(P.x0, P.z1, P.x1, P.z1);                                        // the front wall
  run(P.x0, P.z0, P.x1, P.z0);                                        // the back wall
  // header over the doorway
  const dz = (P.door0 + P.door1) / 2;
  sign('TABLE GAMES', P.x1 + 0.25, 4.1, dz, '#7fe0d6', 5.6, Math.PI / 2);
  for (const z of [P.door0, P.door1]) inst('prPost', () => new THREE.CylinderGeometry(0.12, 0.12, 3.6, 16), brass, M4(P.x1, 1.8, z));
  // host stand outside the doorway, with a board of the live tables
  const host = new THREE.Mesh(new RoundedBoxGeometry(0.9, 1.15, 1.6, 3, 0.08), wood); host.position.set(P.x1 + 1.2, 0.58, P.door0 - 1.4); add(shadowy(host));
  const lampG = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), mat5().glow); lampG.position.set(P.x1 + 1.2, 1.3, P.door0 - 1.4); add(lampG);
  solids.push({ x: P.x1 + 1.2, z: P.door0 - 1.4, rx: 0.55, rz: 0.9 });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), new THREE.MeshBasicMaterial({ map: boardTex('TABLE GAMES', ['BLACKJACK 5–6 · IN-BETWEEN 7–8', 'Real players replace the house bots', 'Pick a table and sit down'], '#7fe0d6'), toneMapped: false }));
  board.position.set(P.x0 + 0.42, 4.2, (P.z0 + P.z1) / 2); board.rotation.y = Math.PI / 2; add(board);
}

// ---------- the round bar in the middle of the floor ----------
let barSeats5 = [];
function bar5(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = { kind: 'bar', label: 'THE FELT BAR' }; add(g); picks.push(g);
  const { brass } = mat5(), wood = M.wood, R0 = BAR5.r;
  const top = new THREE.MeshPhysicalMaterial({ color: 0x2a2622, roughness: 0.2, clearcoat: 1, metalness: 0.1 });
  const front = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 1.1, 64, 1, true), Object.assign(wood.clone(), { side: THREE.DoubleSide })); front.position.y = 0.55; g.add(front);
  const counter = new THREE.Mesh(new THREE.RingGeometry(R0 - 0.75, R0 + 0.25, 64), top); counter.rotation.x = -Math.PI / 2; counter.position.y = 1.12; g.add(counter);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.12, 0.04, 8, 64), brass); rail.rotation.x = Math.PI / 2; rail.position.y = 0.28; g.add(rail);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.25, 0.03, 6, 64), brass); lip.rotation.x = Math.PI / 2; lip.position.y = 1.14; g.add(lip);
  // a glowing tower of bottles in the middle
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 3.4, 40), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.5 })); tower.position.y = 1.7; g.add(tower);
  const glowM = new THREE.MeshBasicMaterial({ color: 0xffcf8a, toneMapped: false });
  const cols = [0x2f8a4a, 0x9a3b1c, 0xd9b35a, 0x3a5fa8, 0xe8e2d4, 0x7a1e2c];
  for (let r = 0; r < 3; r++) {
    const sh = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.05, 6, 48), glowM); sh.rotation.x = Math.PI / 2; sh.position.y = 1.2 + r * 0.8; g.add(sh);
    for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2, c = cols[(k * 7 + r * 3) % cols.length];
      inst('b5' + c, () => new THREE.CylinderGeometry(0.07, 0.08, 0.42, 10), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.1, transparent: true, opacity: 0.85, emissive: c, emissiveIntensity: 0.3 }), M4(x + Math.cos(a) * 1.7, 1.45 + r * 0.8, z + Math.sin(a) * 1.7), { noShadow: true }); }
  }
  // a brass canopy ring with pendants over the bar
  const CH = ceilH();
  const canopy = new THREE.Mesh(new THREE.TorusGeometry(R0 - 0.2, 0.09, 8, 96), brass); canopy.rotation.x = Math.PI / 2; canopy.position.y = 4.4; g.add(canopy);
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.4; const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, CH - 4.4, 6), brass); rod.position.set(Math.cos(a) * (R0 - 0.2), (CH + 4.4) / 2, Math.sin(a) * (R0 - 0.2)); g.add(rod); }
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, px = Math.cos(a) * (R0 - 0.2), pz = Math.sin(a) * (R0 - 0.2);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.3, 16, 1, true), brass); cone.position.set(px, 4.0, pz); g.add(cone);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), glowM); b.position.set(px, 3.86, pz); g.add(b);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 4), brass); wire.position.set(px, 4.2, pz); g.add(wire); }
  // glasses on the bar top
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xdfe8ee, roughness: 0.05, transparent: true, opacity: 0.45 });
  for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2 + 0.2, r = R0 - 0.3 + (k % 3 - 1) * 0.1; inst('bg5', () => new THREE.CylinderGeometry(0.06, 0.045, 0.16, 10), glassM, M4(x + Math.cos(a) * r, 1.21, z + Math.sin(a) * r), { noShadow: true }); }
  // two bartenders working the bar
  for (const a of [0.6, 3.6]) { const bt = avatar({ body: 'b_tux' }, { dealer: true }); bt.position.set(Math.cos(a) * 2.45, 0, Math.sin(a) * 2.45); bt.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); bt.userData.dyn = true; g.add(bt);
    const a0 = a; anim.push(t => { const aa = a0 + Math.sin(t * 0.00025 + a0) * 0.9; bt.position.set(Math.cos(aa) * 2.45, 0, Math.sin(aa) * 2.45); bt.rotation.y = Math.atan2(Math.cos(aa), Math.sin(aa)); }); }
  // twelve stools all the way round; guests and players sit on them
  barSeats5 = [];
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2 + Math.PI / 12, sx = Math.cos(a) * (R0 + 0.75), sz = Math.sin(a) * (R0 + 0.75);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 20), M.leather); seat.position.set(sx, 0.82, sz); g.add(seat);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.78, 8), brass); post.position.set(sx, 0.41, sz); g.add(post);
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 16), brass); ft.position.set(sx, 0.02, sz); g.add(ft);
    barSeats5.push({ x: x + sx, z: z + sz, ry: Math.atan2(-Math.cos(a), -Math.sin(a)), by: null }); }
  sign('THE FELT BAR', x, 5.4, z + R0 + 0.2, '#e9c98a', 4.6);
  hoverRing(g, R0 + 1.4, R0 + 1.4);
  shadowy(g); return g;
}

// ---------- the conservatory: a glass-roofed winter garden with the big tree ----------
let snow5 = null;
// Christmas decor (garland, bulbs, snow, the little garden trees) comes down by itself after Boxing Day (Dec 27, midnight Central). ?xmas=1 / ?xmas=0 to preview.
const XMAS5_ON = (() => { const q = /[?&]xmas=([01])/.exec(location.search); return q ? q[1] === '1' : Date.now() < Date.UTC(2026, 11, 27, 6); })();
function conservatory5() {
  const { brass } = mat5(), CH = ceilH();
  // skylight: a night sky through glass panes, held by brass ribs
  const x0 = -48, x1 = -24.5, z0 = 6.5, z1 = 48, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshBasicMaterial({ color: 0x0b1530, toneMapped: false, fog: false, map: canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#1d2f5a'); gr.addColorStop(1, '#070b18'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.8})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } }) }));
  sky.rotation.x = Math.PI / 2; sky.position.set(cx, CH + 3.4, cz); sky.userData.ceil = true; add(sky);
  for (let x = x0 + 2.35; x < x1; x += 2.35) inst('skyRib', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(x, CH + 3.2, cz, 0, 0, 0, 0.08, 0.12, z1 - z0), { noShadow: true, ceil: true });
  for (let z = z0 + 2.4; z < z1; z += 2.4) inst('skyRib', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(cx, CH + 3.2, z, 0, 0, 0, x1 - x0, 0.12, 0.08), { noShadow: true, ceil: true });
  // the light well walls up to the skylight
  for (const [x, z, w, d] of [[cx, z0, x1 - x0, 0.2], [x1, cz, 0.2, z1 - z0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 3.6, d), new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.6 })); b.position.set(x, CH + 1.6, z); b.userData.ceil = true; add(b); }
  // the tree, much bigger than before, on a round planter with presents
  TREE.x = TREE5.x; TREE.z = TREE5.z;
  const g = new THREE.Group(); g.position.set(TREE5.x, 0, TREE5.z); add(g);
  const bed = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.5, 64), new THREE.MeshStandardMaterial({ color: 0x23302a, roughness: 0.8 })); bed.position.y = 0.25; g.add(shadowy(bed));
  const bedRim = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.08, 8, 72), brass); bedRim.rotation.x = Math.PI / 2; bedRim.position.y = 0.5; g.add(bedRim);
  const snowM = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.9 });
  const sn = new THREE.Mesh(new THREE.CircleGeometry(4.15, 64), snowM); sn.rotation.x = -Math.PI / 2; sn.position.y = 0.51; g.add(sn);
  const fir = firTree(); fir.scale.setScalar(1.75); fir.position.y = 0.5; g.add(fir);
  // the presents: big, spread in an arc in front of the tree (facing the racetrack); you click them right here
  giftObjs = [];
  for (let i = 0; i < 9; i++) {
    const a = -0.95 + i * (1.9 / 8), r = i % 2 ? 5.6 : 4.9;
    const box = giftModel(i, 1.05); box.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); box.rotation.y = -a + ((i * 53) % 7 - 3) * 0.1;
    box.userData.i = i; box.userData.kind = 'gift'; g.add(shadowy(box)); giftObjs.push(box);
  }
  g.userData = { kind: 'gifts', label: 'HOLIDAY GIFTS' }; picks.push(g);
  xtags.push(nameTag(scene, 'HOLIDAY GIFTS', TREE5.x, 14.8, TREE5.z, '#e9c98a', 'Open one a day'));
  solids.push({ x: TREE5.x, z: TREE5.z, r: 4.6 });
  // flower beds and hedges around the edge, lanterns and benches
  const leaf = new THREE.MeshStandardMaterial({ color: 0x2f6e45, roughness: 0.8 }), pot = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 });
  const flowers = [0xc8202f, 0xf4efe6, 0xe0457b, 0xffc94a];
  const bedAt = (x, z, w, d, k) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(w, 0.6, d, 3, 0.1), pot); b.position.set(x, 0.3, z); add(shadowy(b));
    const hedge = new THREE.Mesh(new RoundedBoxGeometry(w - 0.16, 0.42, d - 0.16, 4, 0.18), new THREE.MeshStandardMaterial({ color: 0x2a6340, roughness: 0.9 })); hedge.position.set(x, 0.72, z); add(shadowy(hedge));
    for (let i = 0; i < Math.round(w * d * 3); i++) { const fx = x + (Math.random() - 0.5) * (w - 0.45), fz = z + (Math.random() - 0.5) * (d - 0.45), c = (i + k) % 4;
      inst('cvF' + c, () => new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshStandardMaterial({ color: flowers[c], roughness: 0.55 }), M4(fx, 0.94 + Math.random() * 0.04, fz), { noShadow: true }); }
    solids.push({ x, z, rx: w / 2 + 0.05, rz: d / 2 + 0.05 });
  };
  // the long beds stop 3 m off the left wall so the aisle along it stays open; the wall bed stops short of the High Roller doors
  bedAt(-35, 34.6, 20, 1.6, 1); bedAt(-34, 8, 18, 1.4, 2);
  // poinsettia urns along the racetrack side, with gaps to walk in
  for (const z of [9.5, 16, 26, 32.5]) { inst('cvUrn', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(-24.8, 0.55, z)); poinsettia5(-24.8, 1.05, z, z); solids.push({ x: -24.8, z, rx: 0.8, rz: 0.8 }); }
  // lantern posts
  for (const [x, z] of [[-29, 12], [-29, 29], [-43, 12], [-43, 29]]) { inst('cvLp', () => new THREE.CylinderGeometry(0.06, 0.1, 3.2, 10), brass, M4(x, 1.6, z)); inst('cvLg', () => new THREE.SphereGeometry(0.28, 16, 12), mat5().glow, M4(x, 3.35, z), { noShadow: true }); solids.push({ x, z, rx: 0.25, rz: 0.25 }); }
  sign('CONSERVATORY', -24.4, 7.4, 21, '#e9c98a', 6.4, Math.PI / 2);
  // snow drifting down through the skylight (Christmas only)
  if (!lite && XMAS5_ON) {
    const N = 900, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = x0 + Math.random() * (x1 - x0); pos[i * 3 + 1] = Math.random() * (CH + 3); pos[i * 3 + 2] = z0 + Math.random() * (z1 - z0); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    snow5 = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false })); snow5.userData.dyn = true; add(snow5);
    let last = 0; anim.push(t => { const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; const p = geo.attributes.position.array; for (let i = 0; i < N; i++) { p[i * 3 + 1] -= dt * (0.5 + (i % 5) * 0.12); p[i * 3] += Math.sin(t * 0.0007 + i) * dt * 0.15; if (p[i * 3 + 1] < 0.6) p[i * 3 + 1] = CH + 3; } geo.attributes.position.needsUpdate = true; });
  }
  // warm light on the tree
  if (!lite) { const sp = new THREE.SpotLight(0xffe0b0, 520, 0, 0.55, 0.5, 2); sp.position.set(TREE5.x + 8, CH - 0.5, TREE5.z + 6); sp.target.position.set(TREE5.x, 4, TREE5.z); scene.add(sp, sp.target); }
  setGifts(giftState);
  anim.push(t => { if (!giftState.live || giftState.today) return; giftObjs.forEach((b, i) => { if (!b.userData.open) b.userData.lid.position.y = b.userData.h + Math.max(0, Math.sin(t * 0.004 + i)) * 0.05; }); });
}

// ---------- darts (a free skill game: no chips are bet) ----------
function boardTex5() {
  return canvasTex(512, 512, (g, w, h) => {
    const cx = w / 2, cy = h / 2, R = w * 0.46; g.fillStyle = '#111'; g.fillRect(0, 0, w, h);
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = '#16120e'; g.fill();
    const ord = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
    const ring = (r0, r1, cA, cB) => { for (let k = 0; k < 20; k++) { const a0 = (k - 0.5) / 20 * Math.PI * 2 - Math.PI / 2, a1 = (k + 0.5) / 20 * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.arc(cx, cy, R * r1, a0, a1); g.arc(cx, cy, R * r0, a1, a0, true); g.closePath(); g.fillStyle = k % 2 ? cA : cB; g.fill(); } };
    ring(0.1, 0.6, '#efe2c2', '#1a1a1a'); ring(0.6, 0.66, '#1f8a46', '#c8202f'); ring(0.66, 0.92, '#efe2c2', '#1a1a1a'); ring(0.92, 0.98, '#1f8a46', '#c8202f');
    g.beginPath(); g.arc(cx, cy, R * 0.1, 0, Math.PI * 2); g.fillStyle = '#1f8a46'; g.fill(); g.beginPath(); g.arc(cx, cy, R * 0.045, 0, Math.PI * 2); g.fillStyle = '#c8202f'; g.fill();
    g.fillStyle = '#f4efe6'; g.font = '700 26px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    ord.forEach((n, k) => { const a = k / 20 * Math.PI * 2 - Math.PI / 2; g.fillText(String(n), cx + Math.cos(a) * R * 1.04, cy + Math.sin(a) * R * 1.04); });
  });
}
function darts5() {
  const { brass } = mat5(), x = DARTS5.x, z = DARTS5.z;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = { kind: 'darts', label: 'DARTS' }; add(g); picks.push(g);
  const tex = boardTex5();
  for (const dz of [-2.6, 2.6]) {
    const cab = new THREE.Mesh(new RoundedBoxGeometry(0.3, 2.4, 2.1, 3, 0.06), M.wood); cab.position.set(0.1, 2.0, dz); g.add(cab);
    const bd = new THREE.Mesh(new THREE.CircleGeometry(0.85, 64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); bd.position.set(-0.07, 2.0, dz); bd.rotation.y = -Math.PI / 2; g.add(bd);
    const lampA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.25, 0.3, 16, 1, true), brass); lampA.position.set(-0.6, 3.5, dz); g.add(lampA);
    const oche = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 1.2), brass); oche.position.set(-7.0, 0.04, dz); g.add(oche);
  }
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 9), new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.9 })); mat.rotation.x = -Math.PI / 2; mat.position.set(-3.6, 0.035, 0); g.add(mat);
  sign('DARTS', x - 0.3, 4.6, z, '#7fe0d6', 3.4, -Math.PI / 2);
  hoverRing(g, 2.2, 4.4);
  solids.push({ x: x, z, rx: 0.4, rz: 4 });
  shadowy(g); return g;
}

// ---------- players' lounge: sofas facing a live leaderboard screen ----------
const LOUNGE5 = { x: 47.55, z: 25 };
let leadScr = null;
function leadersDraw(list) {
  if (list) { J5.leaders = list; if (J5.faces.length) jumboDraw5(); }
  if (!leadScr) return; const c = leadScr.c, g = c.getContext('2d'), W = c.width, H = c.height;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0e1422'); bg.addColorStop(1, '#06080e'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#e9c98a'; g.font = '700 54px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TOP PLAYERS', W / 2, 62);
  g.fillStyle = '#7fe0d6'; g.font = '600 22px Inter, Arial'; g.fillText('This season · chips in the bank and on tables', W / 2, 108);
  g.strokeStyle = '#e9c98a55'; g.lineWidth = 2; g.beginPath(); g.moveTo(80, 132); g.lineTo(W - 80, 132); g.stroke();
  const L = (list || []).slice(0, 10);
  if (!L.length) { g.fillStyle = '#cfc8b8'; g.font = '600 30px Inter, Arial'; g.fillText('Play a hand to get on the board', W / 2, H / 2 + 40); }
  L.forEach((r, i) => {
    const col = i < 5 ? 0 : 1, row = i % 5, x0 = 90 + col * (W / 2 - 40), y = 182 + row * 76;
    g.textAlign = 'left'; g.fillStyle = i === 0 ? '#ffd66b' : i === 1 ? '#dfe6ee' : i === 2 ? '#e0a36a' : '#8f98a8'; g.font = '800 36px Inter, Arial'; g.fillText(String(i + 1), x0, y);
    g.fillStyle = '#f4efe6'; g.font = '700 34px Inter, Arial'; const nm = String(r.name || '').slice(0, 14); g.fillText(nm, x0 + 56, y);
    g.textAlign = 'right'; g.fillStyle = '#e9c98a'; g.font = '700 30px Inter, Arial'; g.fillText(Number(r.total || 0).toLocaleString('en-US'), x0 + W / 2 - 150, y);
  });
  leadScr.t.needsUpdate = true; needs = true;
}
function lounge5() {
  const { brass } = mat5(), x = LOUNGE5.x, z = LOUNGE5.z;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = { kind: 'leaders', label: 'LEADERBOARD' }; add(g); picks.push(g);
  const c = document.createElement('canvas'); c.width = 1280; c.height = 576; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; leadScr = { c, t };
  if (0) { const frame = new THREE.Mesh(new RoundedBoxGeometry(0.25, 4.6, 8.4, 3, 0.08), M.wood); frame.position.set(0.05, 4.3, 0); g.add(frame);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.75, 8.55), brass); trim.position.set(0.12, 4.3, 0); g.add(trim);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.9, 3.55), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.set(-0.09, 4.3, 0); scr.rotation.y = -Math.PI / 2; g.add(scr); }
  leadersDraw(null);
  // two sofas and a low table facing the screen
  const fab = new THREE.MeshStandardMaterial({ color: 0x1d3a3a, roughness: 0.85 }), legM = M.wood;
  for (const [sx, sz, ry] of [[-7.4, -2.2, Math.PI / 2], [-7.4, 2.2, Math.PI / 2], [-4.6, -5.0, 0], [-4.6, 5.0, Math.PI]]) {
    const so = new THREE.Group(); so.position.set(sx, 0, sz); so.rotation.y = ry; g.add(so);
    const seat = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.45, 1.1, 3, 0.12), fab); seat.position.set(0, 0.5, 0); so.add(seat);
    const back = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.85, 0.3, 3, 0.12), fab); back.position.set(0, 0.95, -0.5); so.add(back);
    for (const ax of [-1.75, 1.75]) { const arm = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.7, 1.1, 3, 0.1), fab); arm.position.set(ax, 0.7, 0); so.add(arm); }
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.18, 1.0), legM); base.position.y = 0.2; so.add(base);
    const w = new THREE.Vector3(); so.getWorldPosition(w);
    solids.push(Math.abs(Math.sin(ry)) > 0.5 ? { x: x + sx, z: z + sz, rx: 0.7, rz: 1.85 } : { x: x + sx, z: z + sz, rx: 1.85, rz: 0.7 });
  }
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.08, 40), new THREE.MeshStandardMaterial({ color: 0x2b2420, roughness: 0.25, metalness: 0.2 })); tbl.position.set(-4.9, 0.48, 0); g.add(tbl);
  const tleg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.3, 0.45, 16), brass); tleg.position.set(-4.9, 0.22, 0); g.add(tleg);
  solids.push({ x: x - 4.9, z, r: 1.15 });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(4.6, 64), new THREE.MeshStandardMaterial({ color: 0x1a1f2a, roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-5.2, 0.036, 0); g.add(rug);
  const rugRing = new THREE.Mesh(new THREE.RingGeometry(4.35, 4.5, 64), brass); rugRing.rotation.x = -Math.PI / 2; rugRing.position.set(-5.2, 0.04, 0); g.add(rugRing);
  sign('THE LOUNGE', x - 7.2, 4.9, z - 5.4, '#e9c98a', 4.2, -Math.PI / 2);
  hoverRing(g, 1.4, 4.4);
  solids.push({ x: x, z, rx: 0.35, rz: 4.3 });
  shadowy(g); return g;
}



// a poinsettia: a ring of green leaves under red bracts
function poinsettia5(x, y, z, seed) {
  for (let ring = 0; ring < 3; ring++) {
    const N = ring === 0 ? 9 : ring === 1 ? 10 : 7, red = ring > 0;
    for (let k = 0; k < N; k++) {
      const a = (k + ring * 0.5) / N * Math.PI * 2 + seed, t = ring === 0 ? 1.25 : ring === 1 ? 1.0 : 0.55, len = ring === 0 ? 0.62 : ring === 1 ? 0.5 : 0.36;
      inst(red ? 'cvPr' : 'cvPg', () => new THREE.SphereGeometry(0.5, 10, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: red ? 0xc8202f : 0x2f6e45, roughness: 0.6 }), M4(x, y + ring * 0.09, z, 0, -a, -t, 0.05, len, 0.24));
    }
  }
  inst('cvPc', () => new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffd34a, roughness: 0.5 }), M4(x, y + 0.3, z), { noShadow: true });
}
// a potted plant: long arching blades instead of lumpy balls
const LEAF5 = [0x2f6e45, 0x3d8452, 0x25583a];
function plant5(x, y, z, seed) {
  const r = n => { const v = Math.sin((seed + 1) * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
  const N = 13;
  for (let k = 0; k < N; k++) {
    const a = k / N * Math.PI * 2 + r(k) * 0.4, inner = k % 3 === 0, t = inner ? 0.15 + r(k + 9) * 0.2 : 0.45 + r(k + 5) * 0.5, len = inner ? 1.5 + r(k + 3) * 0.4 : 1.1 + r(k + 7) * 0.5;
    inst('plb5' + (k % 3), () => new THREE.SphereGeometry(0.5, 10, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: LEAF5[k % 3], roughness: 0.7 }), M4(x + Math.cos(a) * 0.12, y, z + Math.sin(a) * 0.12, 0, -a, -t, 0.07, len, 0.3));
  }
}
// ---------- back promenade: benches and planters ----------
function promenade5() {
  const pot = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 }), leaf = new THREE.MeshStandardMaterial({ color: 0x2f6e45, roughness: 0.8 }), { brass } = mat5();
  for (const [x, z] of [[-13, -33], [13, -33], [-5.2, FRONT_Z - 1.8], [5.2, FRONT_Z - 1.8], [-20.6, 24.6], [17.5, 26.5]]) {
    inst('apot', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(x, 0.55, z));
    inst('aring', () => new THREE.TorusGeometry(0.76, 0.04, 6, 32), brass, M4(x, 1.1, z, Math.PI / 2), { noShadow: true });
    plant5(x, 1.0, z, x * 7 + z);
    solids.push({ x, z, rx: 0.8, rz: 0.8 });
  }
  // benches facing the water wall
  for (const x of [-6, 6]) { const b = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.5, 0.9, 3, 0.12), new THREE.MeshStandardMaterial({ color: 0x1f3f44, roughness: 0.8 })); b.position.set(x, 0.4, -34.5); add(shadowy(b)); solids.push({ x, z: -34.5, rx: 1.7, rz: 0.55 }); }
}

// ---------- wayfinding signs hanging over the racetrack ----------
// ---------- Rarefy portal (Dec 18): a glowing doorway that opens Rarefy (Kason's trivia game); Rarefy has one back ----------
// It reuses the 'classic' door kind (walk-up, travel, no collision box) with ud.portal set; casino-ui.js sends you to RAREFY_URL.
function rarefyPortal5(x, z) {
  doorway(scene, x, z, { kind: 'classic', portal: 'rarefy', label: 'Rarefy' }, 'RAREFY', 'Trivia party game · step through', '#c39bff', 'portal');
  const tex = canvasTex(256, 256, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(0.18, 'rgba(190,150,255,.9)'); r.addColorStop(0.6, 'rgba(90,60,220,.75)'); r.addColorStop(0.92, 'rgba(40,200,230,.55)'); r.addColorStop(1, 'rgba(40,200,230,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
    g.translate(w / 2, h / 2); g.lineWidth = 5; for (let k = 0; k < 5; k++) { g.strokeStyle = `rgba(255,255,255,${0.16 + k * 0.04})`; g.beginPath(); for (let a = 0; a < 7; a += 0.08) { const rr = 6 + a * 16; g.lineTo(Math.cos(a + k * 1.256) * rr, Math.sin(a + k * 1.256) * rr); } g.stroke(); }
  });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }));
  const hold = new THREE.Group(); hold.position.set(x, 2.05, z + 0.38); hold.scale.y = 1.5; hold.add(disc); scene.add(hold);   // stretch the parent so the swirl spins inside an oval
  anim.push(t => { disc.rotation.z = -t * 0.0009; disc.material.opacity = 0.82 + 0.18 * Math.sin(t * 0.0026); });
}

function signs5() {
  const wood = M.wood, CH = ceilH();
  // the only hanging board left: the bridge fascia sign pointing upstairs
  { const x = 0, z = -29.2, W = 9, Y = UP5 - 1.05, txt = 'UPSTAIRS · HIGH LIMIT · CHILL ROOMS · AXES · ARCHERY', col = '#e9c98a';
    const bar = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.9, 0.25), wood); bar.position.set(x, Y, z); add(bar);
    const t = canvasTex(Math.round(96 * W / 0.86), 96, (g, w, h) => { g.fillStyle = '#0a0d14'; g.fillRect(0, 0, w, h); let fs = 50; g.font = '700 ' + fs + 'px Inter, Arial, sans-serif'; while (g.measureText(txt).width > w - 40 && fs > 20) { fs -= 2; g.font = '700 ' + fs + 'px Inter, Arial, sans-serif'; } g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2); });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.86), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(x, Y, z + 0.13); add(f); }
  // one wooden archway with one clear name at the mouth of every section (the way big regional casinos mark their areas)
  for (const [x, z, ry, span, txt, sub, col] of ARCH5) arch5(x, z, ry, span, txt, sub, col);
  // (5.32: the ember ribbon, river5, is retired; it read as a stray orange line across the ceiling and the marble)
}
const ARCH5 = [
  [-24.5, -10, Math.PI / 2, 8.4, 'TABLE GAMES', 'Blackjack · Roulette · Craps · Lift to High Limit', '#7fe0d6'],
  [-24.5, 14, Math.PI / 2, 9, 'LUCK ROOM', 'Baccarat · Sic Bo · Money Wheel · Video Poker', '#ffb36b'],
  [24.5, -7, Math.PI / 2, 9, 'SLOTS', 'Six themes · Megapot', '#ff8a7a'],
  [24.5, 17.5, Math.PI / 2, 8.4, 'ARCADE & TURF CLUB', 'Skill games · window on the track', '#8fd0ff']
];
// a curved walnut arch on two posts, a soft amber line inside the curve, and the section name hung under it
function arch5(x, z, ry, span, txt, sub, col) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g);
  const r = span / 2, post = 4.6, woodD = M.wood;
  for (const sd of [-1, 1]) {
    const p = new THREE.Mesh(new RoundedBoxGeometry(0.55, post, 0.7, 2, 0.08), woodD); p.position.set(sd * r, post / 2, 0); g.add(p);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.95), mat5().brass); base.position.set(sd * r, 0.15, 0); g.add(base);
    const w = new THREE.Vector3(sd * r, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); solids.push({ x: x + w.x, z: z + w.z, r: 0.55 });
  }
  const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.3, 12, 64, Math.PI), woodD); arc.scale.z = 1.2; arc.position.y = post; g.add(arc);
  const glowArc = new THREE.Mesh(new THREE.TorusGeometry(r - 0.42, 0.05, 6, 64, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffb35a, toneMapped: false })); glowArc.position.y = post; g.add(glowArc);
  const W = Math.min(span - 1.4, 6.8), H = W * 0.24;
  const t = canvasTex(1024, Math.round(1024 * 0.24), (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#120e0a'); gr.addColorStop(1, '#070504'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = col; c.globalAlpha = 0.7; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16); c.globalAlpha = 1;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = col; c.shadowBlur = 18; c.fillStyle = '#fff';
    let fs = 120; c.font = '600 ' + fs + 'px Cinzel, Georgia, serif'; while (c.measureText(txt).width > w - 80 && fs > 40) { fs -= 4; c.font = '600 ' + fs + 'px Cinzel, Georgia, serif'; }
    c.fillText(txt, w / 2, h * 0.42); c.shadowBlur = 0; c.fillStyle = col; c.font = '600 34px Inter, Arial'; c.fillText(sub, w / 2, h * 0.8);
  });
  for (const sd of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set(0, post - 0.15, sd * 0.42); if (sd < 0) m.rotation.y = Math.PI; g.add(m); }
  const board = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, H + 0.16, 0.7), woodD); board.position.set(0, post - 0.15, 0); g.add(board);
  for (const sd of [-1, 1]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), mat5().brass); rod.position.set(sd * (W / 2 - 0.4), post + 0.4 + H / 2 - 0.4, 0); g.add(rod); }
  mergeStatic(g);
}
// The river: a ribbon of ember light hung under the ceiling that follows the main aisle all the way round the floor,
// with a branch from the front doors. Follow it and you pass every section. A thin amber inlay runs under it in the marble.
function river5() {
  const L = LOOP, cx0 = L.x0 + L.w / 2, cx1 = L.x1 - L.w / 2, cz0 = L.z0 + L.w / 2, cz1 = L.z1 - L.w / 2, y = 9.4;
  const pts = [], rc = 4, seg = (ax, az, bx, bz, n) => { for (let k = 0; k < n; k++) { const u = k / n, px = ax + (bx - ax) * u, pz = az + (bz - az) * u, len = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / len, nz = (bx - ax) / len, wob = Math.sin(u * len / 6) * 0.55; pts.push(new THREE.Vector3(px + nx * wob, 0, pz + nz * wob)); } };
  seg(cx0 + rc, cz1, cx1 - rc, cz1, 14); seg(cx1, cz1 - rc, cx1, cz0 + rc, 16); seg(cx1 - rc, cz0, cx0 + rc, cz0, 14); seg(cx0, cz0 + rc, cx0, cz1 - rc, 16);
  const loop = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
  const spurPts = []; for (let k = 0; k <= 6; k++) { const u = k / 6, zz = FRONT_Z - 1.5 + (cz1 - FRONT_Z + 1.5) * u; spurPts.push(new THREE.Vector3(Math.sin(u * 3) * 0.5, 0, zz)); }
  const spur = new THREE.CatmullRomCurve3(spurPts);
  const flowT = canvasTex(512, 32, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); for (let k = 0; k <= 8; k++) gr.addColorStop(k / 8, k % 2 ? '#ffcf7a' : '#ff7a1e'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff3'; for (let k = 0; k < 18; k++) c.fillRect((k * 61) % w, (k * 7) % h, 24, 3); });
  flowT.wrapS = THREE.RepeatWrapping;
  const mk = (curve, len, yy, rad, sy, op) => { const geo = new THREE.TubeGeometry(curve, Math.round(len * 2), rad, 8, curve.closed); const mt = new THREE.MeshBasicMaterial({ map: flowT.clone(), toneMapped: false, transparent: op < 1, opacity: op }); mt.map.needsUpdate = true; mt.map.wrapS = THREE.RepeatWrapping; mt.map.repeat.set(len / 6, 1); const m = new THREE.Mesh(geo, mt); m.position.y = yy; m.scale.y = sy; m.userData.dyn = true; add(m); return mt; };
  const lenL = loop.getLength(), lenS = spur.getLength();
  const mats = [mk(loop, lenL, y, 0.32, 0.22, 1), mk(spur, lenS, y, 0.32, 0.22, 1), mk(loop, lenL, 0.045, 0.09, 0.03, 0.55), mk(spur, lenS, 0.045, 0.09, 0.03, 0.55)];
  // the floor inlay copies sit just above the marble (scale y flattens the tube, so its centre height is divided back out)
  // hang the ribbon from the ceiling on thin cables
  const CH = ceilH(); for (let k = 0; k < 24; k++) { const p = loop.getPointAt(k / 24); inst('rv5cab', () => new THREE.CylinderGeometry(0.012, 0.012, 1, 5), mat5().brass, M4(p.x, (y + CH) / 2, p.z, 0, 0, 0, 1, CH - y, 1), { noShadow: true }); }
  anim.push(t => { const o = (t * 0.00006) % 1; for (const m of mats) m.map.offset.x = -o; });
}

// ---------- the whole floor ----------
function build5() {
  if (SKY5.on()) { PK5.cx = SKY5.cx; PK5.cz = SKY5.cz; PK5.R = 11; PK5.big = true; }
  shell5();
  if (SKY5.on()) skyTerrace5();
  for (const L of LAYOUT) {
    const info = { kind: 'table', game: L.game, slot: L.slot, label: L.label, num: L.num, hi: !!L.hi, y: L.y || 0, lvl: L.lvl || 0 };
    const o = L.game === 'poker' ? pokerTable(L.x, L.z, Object.assign(info, { label: (L.hi ? 'HIGH LIMIT  ·  ' : 'FELT  ·  ') + L.num })) : L.game === 'blackjack' ? bjTable(L.x, L.z, info) : L.game === 'inbetween' ? ibTable(L.x, L.z, info) : L.game === 'roulette' ? rouletteTable(L.x, L.z, info) : L.game === 'craps' ? crapsTable(L.x, L.z, info) : slotBank(L.x, L.z, 4, info, L.ry || 0);
    o.userData.label = L.label; tableObjs[L.game + L.slot] = o;
    if (o.userData.dealer) { const [dx, dz] = o.userData.dealer, w = new THREE.Vector3(dx, 0, dz).applyMatrix4(o.userData.P), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.set(w.x, w.y, w.z); d.scale.setScalar(1.05); add(d); }
    if (L.num) tableSign(o, L.num, L.game);
  }
  grandWheel(0, 11);   // 5.35: back on the center stage under the dome
  waterWall(); pokerRoom5(); bar5(BAR5.x, BAR5.z); conservatory5(); darts5(); lounge5(); mezz5(); highLimit5(); chillRooms5(); range5('axe'); range5('archery'); overlook5(); decor5(); promenade5(); signs5(); parkour5(); pitBoss5(); turfWall5(); track5(); vipOverlook5();;
  cashier(36, 31.5); inviteKiosk(8.5, 30); if (!(FRONT_Z > 80 && typeof boutiqueStore5 === 'function')) boutique(SHOP_X, 15.5);
  pitPodium(0, -21.2);
  if (XMAS5_ON) xmasDecor5(); zones5(); gardens5(); grandHall5(); cardPit5(); if (FRONT_Z > 80) hrEntrance5(); if (FRONT_Z > 80 && typeof boutiqueStore5 === 'function') boutiqueStore5();
  // jumbo5(0, -18.5);   // 5.35: retired; it competed with the Blast Off board straight ahead of the doors
  if (typeof ngFloor5 === 'function') ngFloor5();   // new games corners (src/games3d.js)
  if (typeof chessLounge5 === 'function') chessLounge5();
  if (typeof speedwayDoor5 === 'function') speedwayDoor5();   // the doors out to the FELT Speedway go-kart track (src/kart3d.js)   // chess lounge + Give Me Money Please board (src/chess3d.js)
  doorway(scene, CLASSIC_X, BACK_Z, { kind: 'classic' }, 'CLASSIC FELT', 'Casual · free chips · room codes', '#4fe08a', 'classic');
  rarefyPortal5(CLASSIC_X + 4.2, BACK_Z);   // Dec 18: portal to Rarefy, Kason's trivia game, beside the Classic FELT door
  // spotlights: pools of warm light over the pits, the poker room, the slots and the doors
  if (!lite) for (const [x, z, ang, pw] of [[-12.2, -4.5, 0.6, 700], [12.2, -4.5, 0.6, 700], [-30.2, -14, 0.75, 900], [30.5, -14, 0.75, 700], [0, 11, 0.45, 700], [0, -21.2, 0.6, 500], [SHOP_X, 15.5, 0.4, 260], [40, 16, 0.45, 260]]) {
    const sp = new THREE.SpotLight(T.pool, pw * 0.55, 0, ang, 0.6, 2); sp.position.set(x, ceilH() - 0.4, z + 1.5); sp.target.position.set(x, 0, z); scene.add(sp, sp.target);
  }
  gfxPost5();   // graphics pass: coffered ceiling, light shafts
}
function setBounds5(on) {
  if (on) { WALL_X = 48; WALL_Z = -40; FRONT_Z = 89.4; BACK_Z = -39.6; DOOR_X = [17, 20.6, 24.2]; CLASSIC_X = -34; SHOP_X = 30; LAYOUT = LAYOUT5; STAND.gifts = [7.2, -0.5]; }
  else { WALL_X = 34; WALL_Z = -17; FRONT_Z = 23.5; BACK_Z = -16.6; DOOR_X = [13.2, 16.8, 20.4]; CLASSIC_X = -27; SHOP_X = -15.5; LAYOUT = LAYOUT_OLD; STAND.gifts = [-3.4, 4.8]; }
}

/* ---------------- navigation: a walkable grid over the floor and A* paths across it ---------------- */
let NAV = null;
let NAV1 = null;
function navBuild(lv) {
  lv = lv || 0; const H = lv ? UP5 : 0;
  const cs = 0.5, x0 = -WALL_X, z0 = WALL_Z, nx = Math.ceil(WALL_X * 2 / cs), nz = Math.ceil((FRONT_Z - WALL_Z) / cs);
  const free = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * cs, z = z0 + (j + 0.5) * cs; if (G5ON && surf5(x, z, H) !== H) continue; const [rx, rz] = resolve(x, z, lv); free[j * nx + i] = Math.hypot(rx - x, rz - z) < 0.02 ? 1 : 0; }
  const N = { cs, x0, z0, nx, nz, free, cache: new Map() };
  if (lv) NAV1 = N; else NAV = N;
  return N;
}
// a path between any two points, using a staircase when they're on different floors
function navOn(lv, fn) { const keep = NAV; NAV = lv ? (NAV1 || navBuild(1)) : (keep || navBuild(0)); try { return fn(); } finally { if (lv) NAV = keep; } }
function navPath2(from, to) {
  const la = from.y > UP5 - 0.6 ? 1 : 0, lb = to.y > UP5 - 0.6 ? 1 : 0, Y = l => l ? UP5 : 0;
  const onL = (pts, l) => pts && pts.map(p => new THREE.Vector3(p.x, Y(l), p.z));
  if (la === lb && from.y > 0.6 && from.y < UP5 - 0.6) { /* on the stairs: finish the flight first */ }
  if (la === lb && !(from.y > 0.6 && from.y < UP5 - 0.6)) return onL(navOn(la, () => navPath(from, to)), la);
  let best = null, bc = 1e9;
  for (const s of STAIRS5) {
    const dir = Math.sign(s.highX - s.lowX), zc = (s.z0 + s.z1) / 2;
    const bot = new THREE.Vector3(s.lowX - dir * 0.9, 0, zc), foot = new THREE.Vector3(s.lowX + dir * 0.2, 0, zc);
    const head = new THREE.Vector3(s.highX - dir * 0.6, stairH5(s, s.highX - dir * 0.6), zc), land = new THREE.Vector3(s.highX + dir * 1.5, UP5, zc), top = new THREE.Vector3(s.highX + dir * 1.5, UP5, s.z0 - 0.9);
    const lower = la === 0 ? from : to, c = Math.hypot(lower.x - bot.x, lower.z - bot.z) + Math.hypot((la ? from : to).x - top.x, (la ? from : to).z - top.z);
    if (c < bc) { bc = c; best = { bot, foot, head, land, top }; }
  }
  const S = best; let a, b;
  if (from.y > 0.6 && from.y < UP5 - 0.6) {   // already on a staircase: go to whichever end matches where you're heading
    return lb ? [from.clone(), S.head, S.land, S.top].concat((onL(navOn(1, () => navPath(S.top, to)), 1) || [to.clone()]).slice(1))
      : [from.clone(), S.foot, S.bot].concat((onL(navOn(0, () => navPath(S.bot, to)), 0) || [to.clone()]).slice(1));
  }
  if (la === 0) { a = onL(navOn(0, () => navPath(from, S.bot)), 0); b = onL(navOn(1, () => navPath(S.top, to)), 1); if (!a || !b) return null; return a.concat([S.foot, S.head, S.land], b); }
  a = onL(navOn(1, () => navPath(from, S.top)), 1); b = onL(navOn(0, () => navPath(S.bot, to)), 0); if (!a || !b) return null; return a.concat([S.land, S.head, S.foot], b);
}
function navCell(x, z) { const N = NAV || navBuild(); return [Math.max(0, Math.min(N.nx - 1, Math.floor((x - N.x0) / N.cs))), Math.max(0, Math.min(N.nz - 1, Math.floor((z - N.z0) / N.cs)))]; }
function navNearest(i, j) {
  const N = NAV; if (N.free[j * N.nx + i]) return [i, j];
  for (let r = 1; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < N.nx && b < N.nz && N.free[b * N.nx + a]) return [a, b]; }
  return null;
}
function navLine(ax, az, bx, bz) {
  const N = NAV, d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (N.cs * 0.5));
  for (let k = 1; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, i = Math.floor((x - N.x0) / N.cs), j = Math.floor((z - N.z0) / N.cs); if (i < 0 || j < 0 || i >= N.nx || j >= N.nz || !N.free[j * N.nx + i]) return false; }
  return true;
}
function navPath(from, to) {
  const N = NAV || navBuild();
  let s = navCell(from.x, from.z), e = navCell(to.x, to.z); s = navNearest(s[0], s[1]); e = navNearest(e[0], e[1]); if (!s || !e) return null;
  const key = s[0] + ',' + s[1] + '>' + e[0] + ',' + e[1]; let cells = N.cache.get(key);
  if (!cells) {
    const nx = N.nx, total = nx * N.nz, g = new Float32Array(total).fill(1e9), came = new Int32Array(total).fill(-1), closed = new Uint8Array(total);
    const si = s[1] * nx + s[0], ei = e[1] * nx + e[0], heap = [], hp = [];
    const push = (i, f) => { heap.push(i); hp.push(f); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (hp[p] <= hp[k]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; [hp[p], hp[k]] = [hp[k], hp[p]]; k = p; } };
    const pop = () => { const top = heap[0], li = heap.pop(), lf = hp.pop(); if (heap.length) { heap[0] = li; hp[0] = lf; let k = 0; for (;;) { const l = k * 2 + 1, r = l + 1; let m = k; if (l < heap.length && hp[l] < hp[m]) m = l; if (r < heap.length && hp[r] < hp[m]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; [hp[m], hp[k]] = [hp[k], hp[m]]; k = m; } } return top; };
    const h = i => { const dx = Math.abs(i % nx - e[0]), dz = Math.abs(((i / nx) | 0) - e[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    g[si] = 0; push(si, h(si)); let found = false, it = 0;
    while (heap.length && it++ < 60000) {
      const c = pop(); if (closed[c]) continue; closed[c] = 1; if (c === ei) { found = true; break; }
      const ci = c % nx, cj = (c / nx) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const a = ci + di, b = cj + dj; if (a < 0 || b < 0 || a >= nx || b >= N.nz) continue; const n = b * nx + a; if (!N.free[n] || closed[n]) continue;
        if (di && dj && (!N.free[cj * nx + a] || !N.free[b * nx + ci])) continue;   // no corner cutting
        const ng = g[c] + (di && dj ? 1.414 : 1); if (ng < g[n]) { g[n] = ng; came[n] = c; push(n, ng + h(n)); }
      }
    }
    if (!found) return null;
    cells = []; for (let c = ei; c !== -1; c = came[c]) cells.push(c); cells.reverse();
    if (N.cache.size > 400) N.cache.clear(); N.cache.set(key, cells);
  }
  // turn cells into points and pull the string tight (straight lines wherever nothing is in the way)
  const pts = [new THREE.Vector3(from.x, 0, from.z)].concat(cells.map(c => new THREE.Vector3(N.x0 + (c % N.nx + 0.5) * N.cs, 0, N.z0 + (((c / N.nx) | 0) + 0.5) * N.cs)), [new THREE.Vector3(to.x, 0, to.z)]);
  const out = [pts[0]]; let k = 0;
  while (k < pts.length - 1) { let m = pts.length - 1; while (m > k + 1 && !navLine(pts[k].x, pts[k].z, pts[m].x, pts[m].z)) m--; out.push(pts[m]); k = m; }
  return out;
}

/* ---------------- the crowd, FELT 5 edition: lots of guests drawn cheaply (a handful of instanced meshes) ---------------- */
// Guests come to play. They walk to a free seat (a slot stool, a chair at a card table or roulette, a bar stool) or a spot
// at the craps and roulette rail, sit down and play for a few minutes with real arm and leg movement, then pick something else.
// When you sit at a table, guests walk over from the floor and take the empty chairs as the bots join your game.
let C5 = null;
const C5_MAX = 140, C5_S = 1.15;
const TAG5 = new Map();
function tag5Tex(name) {
  let t = TAG5.get(name); if (t) { TAG5.delete(name); TAG5.set(name, t); return t; }
  t = tagTex(name, '#c9c3b4'); TAG5.set(name, t);
  if (TAG5.size > 48) { const [k, old] = TAG5.entries().next().value; if (!C5 || !C5.tags.some(tg => tg.sp.material.map === old)) { old.dispose(); TAG5.delete(k); } }
  return t;
}
function crowd5Init() {
  for (const t of TAG5.values()) t.dispose(); TAG5.clear();
  const g = new THREE.Group(); g.userData.dyn = true; add(g);
  const G = RIGG(), N = C5_MAX;
  const im = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; m.castShadow = false; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(m); return m; };
  const bodyM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  const body = im(new THREE.CapsuleGeometry(0.46, 0.5, 8, 20), bodyM, N);
  const eyes = im(new THREE.SphereGeometry(0.1, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }), N * 2);
  const pups = im(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.2 }), N * 2);
  const smile = im(new THREE.TorusGeometry(0.07, 0.016, 6, 14, Math.PI), new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.3 }), N);
  const hats = im(new THREE.CylinderGeometry(0.3, 0.3, 0.46, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), N);
  const brims = im(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), N);
  const legM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.72, sheen: 0.6, sheenRoughness: 0.6 });
  const pelvis = im(G.pelvis, legM, N), thigh = im(G.thigh, legM, N * 2), shin = im(G.shin, legM, N * 2), shoe = im(G.shoe, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35, clearcoat: 0.6 }), N * 2);
  const upper = im(G.upper, bodyM, N * 2), fore = im(G.fore, bodyM, N * 2), hand = im(G.hand, bodyM, N * 2);
  // what guests are playing with: two cards face down in front of card players, a stack of chips at every table seat
  const cards = im(new RoundedBoxGeometry(0.2, 0.008, 0.28, 2, 0.003), new THREE.MeshStandardMaterial({ color: 0xffffff, map: cardBackTex5(), roughness: 0.45 }), N * 2);
  const chips = im(new THREE.CylinderGeometry(0.075, 0.075, 1, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }), N);
  window.__c5 = () => C5;   // read-only hook for the automated tests
  C5 = { g, body, eyes, pups, smile, hats, brims, pelvis, thigh, shin, shoe, upper, fore, hand, cards, chips, list: [], want: 0, acts: crowd5Acts(), tags: [], joining: new Map() };
  for (let k = 0; k < 6; k++) { const t = nameTag(g, ' ', 0, -10, 0, '#c9c3b4'); t.scale.multiplyScalar(0.55); t.visible = false; C5.tags.push({ sp: t, who: null }); }
}
function cardBackTex5() {
  return canvasTex(64, 96, (g, w, h) => { g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h); g.fillStyle = '#9b1c2c'; g.fillRect(5, 5, w - 10, h - 10); g.strokeStyle = '#e9c98a'; g.lineWidth = 2; g.strokeRect(9, 9, w - 18, h - 18);
    g.strokeStyle = 'rgba(255,255,255,.25)'; for (let k = -h; k < w + h; k += 7) { g.beginPath(); g.moveTo(k, 9); g.lineTo(k + 40, h - 9); g.stroke(); } });
}
const C5_COLS = ['#4fd1a5', '#5aa9ff', '#ff7a6b', '#ffc94a', '#9b7bff', '#dfe4ea', '#1b1d22', '#29f0ff', '#e9bd55', '#c4122f', '#ff4fa3', '#2f8a4a'];
const C5_HAT = ['#111111', '#8a5a2b', '#d62839', '#2f6df6', '#f4efe6'];
const C5_CHIP = ['#c0392b', '#1d4f9c', '#11663f', '#111111', '#e9bd55'];
const C5_NAMES = ['Ace', 'Belle', 'Chip', 'Deuce', 'Echo', 'Flo', 'Grit', 'Hex', 'Ivy', 'Jett', 'Kit', 'Lux', 'Max', 'Nova', 'Ozzy', 'Pip', 'Quinn', 'Rex', 'Sky', 'Tess', 'Uma', 'Vic', 'Wren', 'Xan', 'Yuki', 'Zed', 'Bo', 'Cy', 'Dot', 'Eli',
  'Fern', 'Gus', 'Hal', 'Iris', 'Juno', 'Kai', 'Lola', 'Milo', 'Nell', 'Otto', 'Pearl', 'Rae', 'Sol', 'Toby', 'Vera', 'Wes', 'Zara', 'Abe', 'Bea', 'Cole', 'Dina', 'Ezra', 'Faye', 'Gio', 'Hana', 'Ike', 'Jade', 'Kurt', 'Lena', 'Mack',
  'Nico', 'Opal', 'Penn', 'Remy', 'Sage', 'Tate', 'Ulla', 'Vito', 'Willa', 'Yara', 'Arlo', 'Bree', 'Cass', 'Drew', 'Elle', 'Finn', 'Gwen', 'Hugo', 'Isla', 'Jax', 'Kira', 'Leo', 'Mara', 'Ned', 'Olive', 'Pia', 'Reed', 'Suki', 'Theo', 'Uri',
  'Val', 'Wade', 'Yves', 'Zoe', 'Amos', 'Bram', 'Cleo', 'Dex', 'Edie', 'Flint', 'Greer', 'Hank', 'Ines', 'Joss', 'Knox', 'Lark', 'Moss', 'Nina', 'Orla', 'Pax', 'Rory', 'Stella', 'Tig', 'Una', 'Vince', 'Wynn', 'Yael', 'Zane', 'Ada', 'Bix',
  'Coco', 'Dash', 'Ember', 'Fitz', 'Goldie', 'Hollis', 'Ivo', 'June', 'Kip', 'Lou', 'Monty', 'Noor', 'Oz', 'Poppy', 'Ruby', 'Sid', 'Tru', 'Viv', 'Wally', 'Ziggy'];
// how each kind of spot is used: the pose, and how high the seat is (0 = standing)
const C5_POSE = { slot: ['slot', 0.98], bar: ['bar', 0.86], chair: ['cards', 0.98], join: ['cards', 0.98], play: ['rail', 0], over: ['lean', 0], watch: ['look', 0], tree: ['look', 0], water: ['look', 0], look: ['look', 0], range: ['stand', 0], stroll: ['stand', 0], hl: ['look', 0] };
// sofas in the chill rooms are lower than a chair; pool and darts spots are standing
const pose5 = a => a.kind === 'chill' ? (a.sit ? ['cards', 0.8] : ['look', 0]) : C5_POSE[a.kind] || ['stand', 0];
const SEAT_KINDS = { slot: 1, bar: 1, chair: 1, join: 1 };
function crowd5Acts() {
  // every place a guest can be, with what they do there and which way they face
  const acts = [], W = (o, x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(o.userData.game === 'slots' ? o.matrixWorld : (o.userData.P || o.matrixWorld));   // slot banks are turned after P is taken
  // slot stools: the chair in front of each machine
  for (const o of picks) if (o.userData.game === 'slots') for (let i = 0; i < 4; i++) { const lx = -(3) * 1.45 / 2 + i * 1.45, w = W(o, lx, 1.25), f = W(o, lx, 0); acts.push({ kind: 'slot', x: w.x, z: w.z, face: Math.atan2(f.x - w.x, f.z - w.z), dur: [60000, 200000], by: null, o }); }
  for (const s of barSeats5) acts.push({ kind: 'bar', x: s.x, z: s.z, face: s.ry, dur: [20000, 60000], by: null, seat: s });
  // chairs at the card tables and roulette: sit down and play
  for (const o of picks) if (o.userData.kind === 'table' && o.userData.seats && o.userData.seats.length && o.userData.game !== 'slots') {
    const rou = o.userData.game === 'roulette', cardsOn = !rou && o.userData.game !== 'craps';
    o.userData.seats.forEach(([sx, sz], i) => { const ry = rou ? Math.PI : Math.atan2(sx, sz) + Math.PI, w = W(o, sx, sz), f = W(o, sx + Math.sin(ry), sz + Math.cos(ry)), face = Math.atan2(f.x - w.x, f.z - w.z);
      const reach = o.userData.game === 'poker' ? 0.95 : 1.05, cw = W(o, sx + Math.sin(ry) * reach, sz + Math.cos(ry) * reach), chw = W(o, sx + Math.sin(ry) * (reach - 0.25) + Math.cos(ry) * 0.3, sz + Math.cos(ry) * (reach - 0.25) - Math.sin(ry) * 0.3);
      acts.push({ kind: 'chair', x: w.x, z: w.z, h: o.userData.lvl ? UP5 : 0, face, dur: [70000, 220000], by: null, o, i, cards: cardsOn ? [cw.x, cw.z] : null, chip: [chw.x, chw.z] }); });
  }
  // standing at the craps rail and round the roulette wheel, the way real players crowd those tables
  for (const o of picks) if (o.userData.kind === 'table' && (o.userData.game === 'roulette' || o.userData.game === 'craps')) {
    const P = o.matrixWorld, spots = o.userData.game === 'craps' ? [[-1.8, 1.55], [-0.6, 1.6], [0.6, 1.6], [1.8, 1.55], [-1.8, -1.55], [-0.6, -1.6], [0.6, -1.6], [1.8, -1.55]] : [[3.0, 0], [-2.2, 0.4]];
    for (const [lx, lz] of spots) { const w = new THREE.Vector3(lx, 0, lz).applyMatrix4(P), f = new THREE.Vector3(lx * 0.6, 0, 0).applyMatrix4(P); acts.push({ kind: 'play', x: w.x, z: w.z, face: Math.atan2(f.x - w.x, f.z - w.z), dur: [40000, 120000], by: null, o }); }
  }
  // watching the tables from just outside the rail
  for (const o of picks) if (o.userData.kind === 'table' && o.userData.game !== 'slots' && !o.userData.hi) { const c = new THREE.Vector3(); o.getWorldPosition(c); for (const [dx, dz] of [[-2.6, 4.6], [2.6, 4.6], [0, 5.2], [-4.4, 1.5], [4.4, 1.5]]) acts.push({ kind: 'watch', x: c.x + dx, z: c.z + dz, face: Math.atan2(-dx, -dz), dur: [8000, 22000], by: null, o }); }
  // the tree, the water wall, the wheel, the cashier, the shop window
  for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.3; acts.push({ kind: 'tree', x: TREE5.x + Math.cos(a) * 7.6, z: TREE5.z + Math.sin(a) * 7.6, face: Math.atan2(-Math.cos(a), -Math.sin(a)), dur: [6000, 16000], by: null }); }
  for (const x of [-9, -4, 0, 4, 9]) acts.push({ kind: 'water', x, z: -33, face: Math.PI, dur: [6000, 14000], by: null });
  for (const x of [-4, 0, 4]) acts.push({ kind: 'look', x, z: 17.6, face: Math.PI, dur: [5000, 12000], by: null });
  for (const x of [33, 36, 39]) acts.push({ kind: 'look', x, z: 28.6, face: 0, dur: [5000, 12000], by: null });
  // strolling points around the racetrack
  for (const [x, z] of [[-19.5, 21.5], [0, 21.5], [19.5, 21.5], [19.5, 0], [19.5, -27.5], [0, -27.5], [-19.5, -27.5], [-19.5, 0], [0, 31], [-10, -36], [10, -36], [26, 20], [-30, 24]]) acts.push({ kind: 'stroll', x, z, face: null, dur: [500, 3000], by: null, many: true });
  // upstairs: lean on the bridge rail, look down from the galleries and wings, watch the axe and archery lanes
  if (G5ON) {
    for (const x of [-14.4, -8.5, -2.2, 2.2, 8.5, 14.4]) acts.push({ kind: 'over', x, z: -30.05, face: 0, dur: [8000, 20000], by: null, h: UP5 });
    for (const x of [-33, 33]) acts.push({ kind: 'over', x, z: -34.0, face: 0, dur: [8000, 20000], by: null, h: UP5 });
    for (const sx of [-1, 1]) for (const z of [-30, -21, -8, 0.5]) acts.push({ kind: 'over', x: sx * 34.55, z, face: -sx * Math.PI / 2, dur: [8000, 20000], by: null, h: UP5 });
    // the chill rooms: lounging on the sofas, shooting pool, throwing darts; the High Limit salon: watching the big games
    for (const c of CHILL_SEATS5) acts.push({ kind: 'chill', x: c.x, z: c.z, face: c.face, sit: c.stand ? 0 : 0.42, dur: c.stand ? [10000, 30000] : [20000, 70000], by: null, h: UP5 });
    for (const c of HL_SPOTS5) acts.push({ kind: 'hl', x: c.x, z: c.z, face: c.face, dur: [10000, 30000], by: null, h: UP5 });
    for (const z of [-30, -18, -4]) acts.push({ kind: 'stroll', x: 35.5, z, face: null, dur: [500, 3000], by: null, many: true, h: UP5 }, { kind: 'stroll', x: -35.5, z, face: null, dur: [500, 3000], by: null, many: true, h: UP5 });
    for (const x of [-42.3, -39.7, -32.8, -30.2, 30.2, 32.8, 39.7, 42.3]) acts.push({ kind: 'range', x, z: -34.3, face: Math.PI, dur: [7000, 16000], by: null, h: UP5 });
    for (const [x, z] of [[0, -31.6], [-22, -37], [22, -37], [-38, -37.2], [38, -37.2]]) acts.push({ kind: 'stroll', x, z, face: null, dur: [500, 3000], by: null, many: true, h: UP5 });
  }
  // standing spots that ended up inside something get nudged out; seats stay where the seat is (guests walk up to them and sit)
  return acts.filter(a => { if (a.h || SEAT_KINDS[a.kind]) return true; const [rx, rz] = resolve(a.x, a.z); a.x = rx; a.z = rz; return true; });
}
// a table guests shouldn't sit at right now: a real game is running there, or you're seated at it
const blocked5 = a => !!(a.o && a.kind !== 'join' && (a.kind === 'chair' || a.kind === 'play') && (a.o.userData.code || (bd && bd.table === a.o)));
function setCrowd5(n) { if (!C5) return; C5.want = Math.max(0, Math.min(C5_MAX, n | 0)); }
function crowd5Color(k, col, hat) {
  const c = new THREE.Color(col); C5.body.setColorAt(k, c); for (const s of [0, 1]) { C5.upper.setColorAt(k * 2 + s, c); C5.fore.setColorAt(k * 2 + s, c); C5.hand.setColorAt(k * 2 + s, c); }
  for (const m of [C5.body, C5.upper, C5.fore, C5.hand]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
}
function crowd5Add() {
  const k = C5.list.length, h = hashStr('guest' + k);
  // new guests start already doing something, mostly playing, so the casino is lively from the first frame
  const play = C5.acts.filter(a => !a.by && !blocked5(a) && (a.kind === 'slot' || a.kind === 'chair' || a.kind === 'play' || a.kind === 'bar')), free0 = C5.acts.filter(a => !a.by && !a.many && a.kind !== 'tree' && !blocked5(a)), pk = play.filter(a => a.kind === 'chair' && a.o.userData.game === 'poker'), free = pk.length && Math.random() < 0.3 ? pk : play.length && Math.random() < 0.85 ? play : free0, start = free.length ? free[Math.floor(Math.random() * free.length)] : C5.acts[k % C5.acts.length];
  const hat = Math.random() < 0.35 ? C5_HAT[k % C5_HAT.length] : null;
  const gst = { k, name: C5_NAMES[k % C5_NAMES.length], h: start.h || 0, x: start.x, z: start.z, ry: start.face != null ? start.face : Math.random() * 6, y: 0, path: null, pk: 1, act: null, wait: 0, ph: (h % 1000) / 97, speed: 1.2 + Math.random() * 0.5, hat, chipN: 6 + (h >>> 5) % 14, P: new Float32Array(PN), from: null, bk: 1, pose: 'stand', dist: 0 };
  crowd5Color(k, C5_COLS[(k * 7 + 3) % C5_COLS.length]);
  const pc = new THREE.Color(PANTS[(h >>> 3) % PANTS.length]), sc = new THREE.Color(SHOES[(h >>> 7) % SHOES.length]);
  C5.pelvis.setColorAt(k, pc); for (const s of [0, 1]) { C5.thigh.setColorAt(k * 2 + s, pc); C5.shin.setColorAt(k * 2 + s, pc); C5.shoe.setColorAt(k * 2 + s, sc); }
  for (const m of [C5.pelvis, C5.thigh, C5.shin, C5.shoe]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
  C5.list.push(gst); crowd5Settle(gst, start);
}
// put a guest straight into a spot (no walking): used at the start and when someone has to make room
// put a few guests straight into the chairs at a table (when you sit down to play it, so it's not empty)
function crowd5FillTable(game, n) {
  if (!C5) return; let k = 0;
  const free = C5.acts.filter(a => a.kind === 'chair' && a.o && a.o.userData.game === game && !a.by);
  for (const a of free) { if (k >= n) break; const g = C5.list.find(q => !q.path && (!q.act || q.act.kind === 'stroll' || q.act.kind === 'look' || q.act.kind === 'watch') && Math.hypot(q.x - a.x, q.z - a.z) > 4);
    if (!g) break; if (!crowd5Go(g, a)) crowd5Settle(g, a); k++; }
}
function crowd5Settle(g, a) {
  if (g.act && g.act.by === g) g.act.by = null;
  g.act = a; g.path = null; g.x = a.x; g.z = a.z; g.h = a.h || 0; if (a.face != null) g.ry = a.face; if (!a.many) a.by = g;
  const ps = pose5(a); g.y = ps[1]; g.pose = ps[0]; g.bk = 1;
  g.wait = a.dur ? a.dur[0] * 0.2 + Math.random() * (a.dur[1] - a.dur[0] * 0.2) : 2000;
}
function crowd5Pick(gst) {
  // most guests are here to play: slots and the tables first, then the bar; sightseeing and strolling are the minority
  let want;
  // while you're at a table, guests drift over to watch your game
  if (bd && bd.table && Math.random() < 0.3) { const near = C5.acts.filter(a => a.kind === 'watch' && a.o === bd.table && !a.by); if (near.length) return near[Math.floor(Math.random() * near.length)]; }
  const r = Math.random(); want = r < 0.34 ? 'slot' : r < 0.58 ? 'chair' : r < 0.68 ? 'play' : r < 0.78 ? 'bar' : r < 0.82 ? 'watch' : r < 0.84 ? 'tree' : r < 0.85 ? 'water' : r < 0.86 ? 'look' : r < 0.90 ? 'over' : r < 0.92 ? 'range' : r < 0.965 ? 'chill' : r < 0.985 ? 'hl' : 'stroll';
  let opts = C5.acts.filter(a => a.kind === want && (a.many || !a.by) && !blocked5(a)); if (!opts.length) return null;
  // the poker room should always have games going: most guests looking for a chair head for a Hold'em table
  if (want === 'chair' && Math.random() < 0.6) { const pk = opts.filter(a => a.o.userData.game === 'poker'); if (pk.length) return pk[Math.floor(Math.random() * pk.length)]; }
  // prefer places not too far away so guests spread over the whole floor instead of crossing it all the time
  opts.sort((a, b) => Math.hypot(a.x - gst.x, a.z - gst.z) - Math.hypot(b.x - gst.x, b.z - gst.z));
  return opts[Math.floor(Math.pow(Math.random(), 1.6) * Math.min(opts.length, 14))];
}
// send a guest to a spot along the walkways; seats sit inside furniture, so walk to the nearest free point and step in from there
function crowd5Go(g, a) {
  const ah = a.h || 0, [ex, ez] = ah ? [a.x, a.z] : resolve(a.x, a.z), p = G5ON ? navPath2(new THREE.Vector3(g.x, g.h || 0, g.z), new THREE.Vector3(ex, ah, ez)) : navPath(new THREE.Vector3(g.x, 0, g.z), new THREE.Vector3(ex, 0, ez));
  if (!p) return false;
  if (Math.hypot(ex - a.x, ez - a.z) > 0.02) p.push(new THREE.Vector3(a.x, ah, a.z));
  if (g.act && g.act.by === g) g.act.by = null;
  g.path = p; g.pk = 1; g.act = a; if (!a.many) a.by = g; return true;
}
// the floor games play out: every so often a hand ends at each table with guests at it; the winner celebrates, the table reacts
function crowd5Hands(t) {
  const at = new Map();
  for (const g of C5.list) { const a = g.act; if (a && a.kind === 'chair' && !g.path && g.y > 0.6) { if (!at.has(a.o)) at.set(a.o, []); at.get(a.o).push(g); } }
  C5.hands = C5.hands || new Map();
  for (const [o, gs] of at) {
    let n = C5.hands.get(o); if (n == null) { C5.hands.set(o, t + 6000 + Math.random() * 20000); continue; }
    if (gs.length < 2 || t < n) continue;
    C5.hands.set(o, t + 16000 + Math.random() * 18000);
    const w = gs[Math.floor(Math.random() * gs.length)];
    w.react = { kind: 'cheer', until: t + 2400 }; w.chipN = Math.min(30, w.chipN + 5);
    for (const g of gs) if (g !== w) { g.react = { kind: Math.random() < 0.55 ? 'slump' : 'clap', until: t + 1600 + Math.random() * 900 }; g.chipN = Math.max(3, g.chipN - 2); }
  }
}
// something big happened near (x, z): guests around turn, clap and cheer
function crowd5Cheer(x, z, r, big) {
  if (!C5) return 0; const t = performance.now(); let n = 0;
  if (x == null) { const p = bd && bd.pos ? bd.pos : me ? mePos : null; if (!p) return 0; x = p.x; z = p.z; }
  for (const g of C5.list) { const d = Math.hypot(g.x - x, g.z - z); if (d > (r || 14) || g.path || Math.abs((g.h || 0) - (bd ? 0 : meY)) > 2) continue; g.react = { kind: big || Math.random() < 0.5 ? 'cheer' : 'clap', until: t + 1800 + Math.random() * 1400 + d * 60, x, z }; n++; }
  return n;
}
window.__feltCheer = function (tier) { crowd5Cheer(null, null, tier >= 3 ? 22 : 14, tier >= 2); };
// a bot just joined the table you're sitting at: the nearest guest on the floor walks over and takes that chair
function crowd5Join(name, av, seatW, face) {
  if (!C5 || !C5.list.length) return false;
  const old = C5.joining.get(name); if (old) { old.act.av = av; av.visible = false; return true; }
  let best = null, bd2 = 1e9;
  for (const g of C5.list) { if (g.act && g.act.kind === 'join') continue; if (Math.abs((g.h || 0) - 0) > 1) continue; const d = Math.hypot(g.x - seatW.x, g.z - seatW.z); if (d > 3 && d < 30 && d < bd2) { bd2 = d; best = g; } }
  if (!best) return false;
  const a = { kind: 'join', x: seatW.x, z: seatW.z, h: (seatW.y || 0) > 3 ? UP5 : 0, face, dur: [1e9, 1e9], by: null, av, name, t0: performance.now() };
  if (!crowd5Go(best, a)) return false;
  best.speed = 1.9; av.visible = false; C5.joining.set(name, best);
  // look like the person they become
  const look = av.userData.look, it = look && SHOP.BY[look.body]; if (it && it.col) crowd5Color(best.k, it.col); best.hat = null;
  return true;
}
// the guest reached the chair: the full player model takes over, and the guest slips back into the crowd somewhere far away
function crowd5Arrive(g) {
  const a = g.act; C5.joining.delete(a.name);
  if (a.av) { a.av.visible = true; if (a.av.userData.rig) { a.av.userData.rig.from = Float32Array.from(poseOf('stand', 0, 0)); a.av.userData.rig.k = 0; } }
  crowd5Color(g.k, C5_COLS[(g.k * 7 + 3) % C5_COLS.length]); g.speed = 1.2 + Math.random() * 0.5; g.act = null;
  crowd5Away(g);
}
function crowd5Away(g) {
  const far = C5.acts.filter(a => !a.by && !a.h && !blocked5(a) && (a.kind === 'slot' || a.kind === 'chair' || a.kind === 'bar') && (!cam || Math.hypot(a.x - cam.position.x, a.z - cam.position.z) > 22));
  if (far.length) crowd5Settle(g, far[Math.floor(Math.random() * far.length)]); else { g.act = null; g.path = null; g.wait = 500; }
}
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _v4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0), _p5 = new Float32Array(PN), _c5 = new THREE.Color();
function stepCrowd5(t, dt) {
  if (!C5) return;
  while (C5.list.length < C5.want) crowd5Add();
  if (C5.list.length > C5.want) { for (const g of C5.list.slice(C5.want)) { if (g.act && g.act.by === g) g.act.by = null; if (g.act && g.act.kind === 'join') { C5.joining.delete(g.act.name); if (g.act.av) g.act.av.visible = true; } } C5.list.length = C5.want; }
  const sec = Math.min(0.1, dt / 1000);   // slow machines still walk at full speed
  let paths = 0;
  for (const g of C5.list) {
    // someone sat down at the table this guest was playing at: make room
    if (g.act && !g.path && blocked5(g.act)) { const a = g.act, o = a.o; if ((bd && bd.table === o) || (a.i != null && a.i < (o.userData.taken || 0))) crowd5Away(g); else g.wait = 0; }
    if (g.path) {
      const tgt = g.path[g.pk];
      if (!tgt) {
        g.path = null;
        if (g.act && g.act.kind === 'join') { if (!g.act.av || !g.act.av.parent) { C5.joining.delete(g.act.name); g.act = null; g.wait = 500; continue; } g.x = g.act.x; g.z = g.act.z; crowd5Arrive(g); continue; }
        if (g.act) { g.x = g.act.x; g.z = g.act.z; g.h = g.act.h || 0; if (g.act.face != null) g.ry = g.act.face; }
        g.wait = g.act ? g.act.dur[0] + Math.random() * (g.act.dur[1] - g.act.dur[0]) : 2000; continue;
      }
      // a joiner that got stuck doesn't keep the player waiting
      if (g.act && g.act.kind === 'join' && t - g.act.t0 > 25000) { g.path = null; g.x = g.act.x; g.z = g.act.z; crowd5Arrive(g); continue; }
      const dx = tgt.x - g.x, dz = tgt.z - g.z, d = Math.hypot(dx, dz), sp = g.speed * sec, ty = tgt.y || 0;
      if (d < sp + 0.02) { g.x = tgt.x; g.z = tgt.z; g.h = ty; g.pk++; g.dist += d; }
      else {
        g.h += (ty - g.h) * Math.min(1, sp / d); g.x += dx / d * sp; g.z += dz / d * sp; g.dist += sp;
        // step aside for the player
        if (me && Math.abs(g.h - meY) < 1) { const ex = g.x - mePos.x, ez = g.z - mePos.z, ed = Math.hypot(ex, ez); if (ed < 0.95 && ed > 1e-3) { g.x += ex / ed * (0.95 - ed) * 0.4; g.z += ez / ed * (0.95 - ed) * 0.4; } }
        let dr = Math.atan2(dx, dz) - g.ry; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; g.ry += dr * Math.min(1, sec * 9);
      }
    } else {
      g.wait -= dt;
      if (g.act && g.act.face != null) { let dr = g.act.face - g.ry; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; g.ry += dr * Math.min(1, sec * 8); }
      if (g.wait <= 0 && paths < 3 && !(g.act && g.act.kind === 'join')) {
        paths++;
        const a = crowd5Pick(g); if (!a) { g.wait = 1500; continue; }
        if (!crowd5Go(g, a)) g.wait = 2000;
      }
    }
    // pose: walking, or what the spot is for; sitting down and getting up blend over a moment
    let ps = g.path ? ['walk', 0] : g.act ? pose5(g.act) : ['stand', 0];
    // reacting to something: a win at their table, a jackpot nearby
    if (g.react && !g.path) { if (g.react.until < t) g.react = null; else { const seat = ps[1] > 0, k = g.react.kind; ps = [k === 'slump' ? (seat ? 'slump' : 'look') : (k === 'clap' ? 'clap' : 'cheer') + (seat || k === 'slump' ? 'Sit' : ''), ps[1]];
      if (!seat && g.react.x != null) { let dr = Math.atan2(g.react.x - g.x, g.react.z - g.z) - g.ry; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; g.ry += dr * Math.min(1, sec * 6); } } }
    if (ps[0] !== g.pose) { g.from = Float32Array.from(g.P); g.bk = 0; g.pose = ps[0]; }
    g.y += (ps[1] - g.y) * Math.min(1, sec * 7);
    if (ps[0] === 'walk') { gaitStep(g, g.dist - (g.dl || 0), C5_S); g.v = g.speed; poseOf('walk', g.phase, g.ph, _p5, runOf(g.speed, C5_S)); } else poseOf(ps[0], t, g.ph, _p5);
    g.dl = g.dist;
    if (g.bk < 1) { g.bk = Math.min(1, g.bk + dt / 420); poseMix(g.from, _p5, g.bk * g.bk * (3 - 2 * g.bk), g.P); } else g.P.set(_p5);
  }
  if (t - (C5.tableT || 0) > 500) { C5.tableT = t; crowd5Hands(t); }
  // walking guests keep a little space from each other (seated ones stay put)
  const L5 = C5.list;
  for (let i = 0; i < L5.length; i++) { const a = L5[i]; if (!a.path) continue;
    const last = a.pk >= a.path.length - 1;   // the final step into a seat goes through the furniture on purpose
    for (let j = 0; j < L5.length; j++) { if (i === j) continue; const b = L5[j], dx = a.x - b.x, dz = a.z - b.z; if (Math.abs(dx) > 0.85 || Math.abs(dz) > 0.85) continue; const d = Math.hypot(dx, dz); if (Math.abs((a.h || 0) - (b.h || 0)) > 1) continue; if (d < 0.85 && d > 1e-3) { const push = (0.85 - d) * (b.path ? 0.25 : 0.5); a.x += dx / d * push; a.z += dz / d * push; } }
    if (!last) { const al = lvl5(a.h || 0); if (al !== 's') { const [rx, rz] = resolve(a.x, a.z, al); a.x = rx; a.z = rz; } } }
  // write the instances
  const n = C5.list.length; let nh = 0, nc = 0, nk = 0;
  for (let i = 0; i < n; i++) {
    const g = C5.list[i];
    // a guest standing or sitting between you and the game you're playing at the rail steps out of the shot
    const gs = typeof fvBlocks === 'function' && fvBlocks(g.x, g.z) ? 1e-4 : C5_S;
    _q4.setFromAxisAngle(_y, g.ry); _v4.set(g.x, (g.h || 0) + g.y, g.z); _s4.set(gs, gs, gs); _m4.compose(_v4, _q4, _s4);
    const up = rigInstances(_m4, g.P, i, C5);
    const put = (mesh, idx, x, y, z, sx, sy, sz, rot) => { _rr.copy(up); tr(_rr, x, y, z); if (rot) rx(_rr, rot); if (sx) _rr.multiply(_rt.makeScale(sx, sy, sz)); mesh.setMatrixAt(idx, _rr); };
    put(C5.body, i, 0, 0.72, 0, 1, 1, 0.92);
    put(C5.eyes, i * 2, -0.16, 0.98, 0.36, 1, 1, 0.6); put(C5.eyes, i * 2 + 1, 0.16, 0.98, 0.36, 1, 1, 0.6);
    put(C5.pups, i * 2, -0.16, 0.97, 0.43); put(C5.pups, i * 2 + 1, 0.16, 0.97, 0.43);
    _rr.copy(up); tr(_rr, 0, 0.84, 0.43); rz(_rr, Math.PI); C5.smile.setMatrixAt(i, _rr);
    if (g.hat) { put(C5.hats, nh, 0, 1.58, 0); put(C5.brims, nh, 0, 1.36, 0); C5.hats.setColorAt(nh, _c5.set(g.hat)); C5.brims.setColorAt(nh, _c5); nh++; }
    // cards and chips in front of seated card players
    const a = g.act;
    if (a && !g.path && (a.kind === 'chair' || a.kind === 'join') && g.y > 0.6) {
      const fy = (g.h || 0) + 1.06;
      if (a.cards) for (const s of [0, 1]) { _q4.setFromAxisAngle(_y, g.ry + (s ? 0.12 : -0.1)); _v4.set(a.cards[0] + Math.cos(g.ry) * (s ? 0.13 : -0.1), fy + s * 0.008, a.cards[1] - Math.sin(g.ry) * (s ? 0.13 : -0.1)); _s4.set(1, 1, 1); _m4.compose(_v4, _q4, _s4); C5.cards.setMatrixAt(nc++, _m4); }
      if (a.chip) { const hgt = g.chipN * 0.016; _q4.identity(); _v4.set(a.chip[0], fy + hgt / 2, a.chip[1]); _s4.set(1, hgt, 1); _m4.compose(_v4, _q4, _s4); C5.chips.setMatrixAt(nk, _m4); C5.chips.setColorAt(nk, _c5.set(C5_CHIP[g.k % C5_CHIP.length])); nk++; }
    }
  }
  C5.body.count = n; C5.smile.count = n; C5.pelvis.count = n; C5.eyes.count = C5.pups.count = n * 2; C5.hats.count = nh; C5.brims.count = nh;
  for (const m of [C5.thigh, C5.shin, C5.shoe, C5.upper, C5.fore, C5.hand]) m.count = n * 2;
  C5.cards.count = nc; C5.chips.count = nk;
  for (const m of [C5.body, C5.eyes, C5.pups, C5.smile, C5.hats, C5.brims, C5.pelvis, C5.thigh, C5.shin, C5.shoe, C5.upper, C5.fore, C5.hand, C5.cards, C5.chips]) m.instanceMatrix.needsUpdate = true;
  for (const m of [C5.hats, C5.brims, C5.chips]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
  // name tags only on the few guests nearest you (tag pictures are cached by name, so walking past people doesn't redraw them)
  if (me && roam) {
    if (t - (C5.tagT || 0) < 120) return; C5.tagT = t;   // re-sorting the crowd every frame is wasted work; 8 times a second is plenty
    const near = C5.list.map(g => [g, Math.abs((g.h || 0) - meY) < 2 ? Math.hypot(g.x - mePos.x, g.z - mePos.z) : 99]).filter(x => x[1] > 2.6 && x[1] < 9 && Math.hypot(x[0].x - cam.position.x, x[0].z - cam.position.z) > 4.5).sort((a, b) => a[1] - b[1]).slice(0, C5.tags.length);
    C5.tags.forEach((tg, k) => { const e = near[k]; if (!e) { tg.sp.visible = false; tg.who = null; return; } const g = e[0]; if (tg.who !== g) { tg.sp.material.map = tag5Tex(g.name); tg.sp.material.needsUpdate = true; tg.who = g; } tg.sp.visible = true; tg.sp.position.set(g.x, g.y + (g.h || 0) + 2.25, g.z); });
  } else C5.tags.forEach(tg => { tg.sp.visible = false; });
  needs = true;
}

/* ---------------- the tree up close: presents you click right under it ---------------- */
let treeOn = false;
function treeFocus(on) {
  on = !!on && G5ON; if (on === treeOn) return; treeOn = on;
  for (const b of giftObjs) { const i = picks.indexOf(b); if (on && i < 0) picks.push(b); if (!on && i >= 0) picks.splice(i, 1); }
  needs = true;
}
/* ---------------- the bar: take a stool, order a drink ---------------- */
let barMine = null, drink = null;
function barSeatFor(p) {
  let best = null, bd2 = 1e9;
  for (const s of barSeats5) { const taken = C5 && C5.acts.some(a => a.seat === s && a.by && a.by !== 'me'); const d = Math.hypot(s.x - p.x, s.z - p.z) + (taken ? 100 : 0); if (d < bd2) { bd2 = d; best = s; } }
  return best;
}
function barSit5(st) {
  barMine = st;
  // a guest on that stool gets up for you
  if (C5) for (const a of C5.acts) if (a.seat === st) { if (a.by && a.by !== 'me') { a.by.wait = 0; a.by.act = null; } a.by = 'me'; }
}
function barLeave() {
  if (!barMine) return; if (C5) for (const a of C5.acts) if (a.seat === barMine && a.by === 'me') a.by = null; barMine = null;
}
// ---------- golden chips: three spinning gold chips hide around the casino each day; walk into one to pick it up ----------
// (24 hiding places; the server picks today's three and pays out, so this list only has to match TREASURE_N there)
const TREASURE5 = [
  [-46.5, 33.5, 0], [-27, 33, 0], [46.5, 33.5, 0], [44, 10.5, 0], [-46.5, 4.5, 0], [-26.5, 3.5, 0], [22.5, -28.5, 0], [-22.5, -28.5, 0],
  [0, -37.6, 0], [46.8, -37.8, 6], [-46.8, -37.8, 6], [0, -33.8, 6], [-35.3, 1.2, 6], [35.3, 1.2, 6], [47, -24, 6], [47, -12.5, 6],
  [47.2, 0.8, 6], [-47.2, -32.6, 6], [-47.2, 1, 6], [-38, -19, 6], [-24, 24, 0], [10, 33.2, 0], [24.5, -1, 0], [-0.5, -14.5, 0]
];
let tr5 = null;
// =====================================================================================================
// THE TURF CLUB: a giant window in the right-hand wall looking out on a floodlit horse racing track at dusk.
// Races run on a fixed clock (same race for everyone), the jumbotron over the pit shows the call live.
// =====================================================================================================
const WIN5 = { z0: 4.5, z1: 33.5 };                      // the window opening in the right wall
const TRACK5 = { cx: 94, cz: 19, R: 27, L: 42, w: 10 };  // stadium oval: two straights along z, bends at either end
const RACE5 = { MS: 120000, POST: 30000, N: 8, horses: null, st: null };
const HORSE_NAMES5 = ['Midnight Ace', 'Royal Flush', 'Lucky Seven', 'Golden Chip', 'High Roller', 'Velvet Rope', 'Wild Card', 'Neon Dancer', 'River Queen', 'Full House', 'Silver Dealer', 'Blue Felt', 'Jackpot Jo', 'Pocket Rockets', 'Desert Storm', 'Night Owl'];
const SILKS5 = ['#d63a3a', '#ffffff', '#2f6fe0', '#f2c230', '#2fae5a', '#1a1a1a', '#ff8a1c', '#c03fd0'];
// a point on the oval, d metres from the finish line, running counter-clockwise; also the heading
function trackAt5(d, lane) {
  const { cx, cz, R, L } = TRACK5, r = R + lane, P = 4 * L + 2 * Math.PI * r; d = ((d % P) + P) % P;
  // near straight (closest to the casino, x = cx - r) runs toward -z ... finish line at its middle
  if (d < L) return { x: cx - r, z: cz - d, h: Math.PI };
  d -= L; const a1 = Math.PI * r; if (d < a1) { const a = Math.PI + d / r; return { x: cx + Math.cos(a) * r, z: cz - L + Math.sin(a) * r, h: Math.PI + d / r }; }
  d -= a1; if (d < 2 * L) return { x: cx + r, z: cz - L + d, h: 0 };
  d -= 2 * L; if (d < a1) { const a = d / r; return { x: cx + Math.cos(a) * r, z: cz + L + Math.sin(a) * r, h: d / r }; }
  d -= a1; return { x: cx - r, z: cz + L - d, h: Math.PI };
}
// the race for a moment in time: who's in it, how far each has run, the finishing order
function race5(now) {
  const n = Math.floor(now / RACE5.MS), t = now - n * RACE5.MS;
  if (!RACE5.st || RACE5.st.n !== n) {
    const rnd = rng5(n * 7919 + 13), names = HORSE_NAMES5.slice(); for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
    const P = 4 * TRACK5.L + 2 * Math.PI * (TRACK5.R + 4.5);
    const H = names.slice(0, RACE5.N).map((name, i) => ({ name, no: i + 1, vb: 15.2 + rnd() * 1.6, A: 6 + rnd() * 10, w: 0.12 + rnd() * 0.14, ph: rnd() * 6.28, lane: 1.2 + i * 1.05 }));
    // finishing time for each horse (distance is monotonic: vb - A*w > 0)
    for (const h of H) { let tt = 0; while (tt < 60 && raceD5(h, tt) < P) tt += 0.02; h.fin = tt; }
    const order = H.slice().sort((a, b) => a.fin - b.fin);
    RACE5.st = { n, H, P, order, no: 1000 + (n % 9000) };
  }
  const st = RACE5.st, rt = (t - RACE5.POST) / 1000;
  return { st, t, phase: t < RACE5.POST ? 'post' : rt < st.order[st.order.length - 1].fin + 4 ? 'race' : 'done', rt };
}

// what the track and the jumbotron show: the casino's shared race (server, g.race via games-ui's FELT_RACE) when we have it,
// otherwise a local clock race so the window is never empty. Same shape either way.
function raceView5() {
  const now = Date.now(), FR = window.FELT_RACE, GM = window.FELT_GAMES;
  // the lobby counts as watching, so races keep running while anyone is in the casino (re-said every minute: reconnects drop the room)
  const NET = window.FELT_NET;
  if (NET && now - (RACE5.asked || 0) > 60000) { RACE5.asked = now;
    const got = st => { if (st && st.field) window.FELT_RACE = Object.assign({}, window.FELT_RACE, { st, off: st.now - Date.now() }); };
    if (!RACE5.on && NET.on) { RACE5.on = true; NET.on('g.race', got); }
    if (!FR) NET.call('g.race.state', {}).then(got).catch(() => {}); NET.call('g.race.watch', { on: true }).catch(() => {}); }
  if (FR && FR.st && GM && GM.raceAt) {
    const st = FR.st, t = now + (FR.off || 0), names = st.field.map(h => h.name), silks = st.field.map(h => h.silk), N = names.length, no = st.id;
    if (st.phase === 'bet' || ((st.phase === 'run') && t < st.t0)) return { ext: true, no, N, names, silks, odds: st.field.map(h => h.odds), phase: 'post', left: st.phase === 'bet' ? Math.max(0, Math.ceil((st.t0 + st.betMs - t) / 1000)) : 0, prog: st.phase === 'bet' ? Math.min(1, (t - st.t0) / st.betMs) : 1 };
    const ms = st.phase === 'run' ? t - st.t0 : st.ms + (t - st.t0) + 800, fr = st.field.map((h, i) => GM.raceAt(st.plan[i], Math.min(ms, st.ms)));
    const over = ms - st.ms, order = st.order || fr.map((f, i) => i).sort((a, b) => fr[b] - fr[a]);
    return { ext: true, no, N, names, silks, phase: st.phase === 'run' && over < 0 ? 'race' : 'done', fr, over: Math.max(0, over) / 1000, order, nextIn: st.phase === 'end' ? Math.max(0, Math.ceil((st.t0 + st.endMs - t) / 1000)) + 30 : null };
  }
  const L = race5(now), st = L.st, names = st.H.map(h => h.name), silks = SILKS5.slice(0, st.H.length);
  if (L.phase === 'post') return { no: st.no, N: st.H.length, names, silks, phase: 'post', left: Math.ceil((RACE5.POST - L.t) / 1000), prog: L.t / RACE5.POST };
  const fr = st.H.map(h => Math.min(1, raceD5(h, Math.max(0, Math.min(L.rt, h.fin))) / st.P)), last = st.order[st.order.length - 1].fin;
  return { no: st.no, N: st.H.length, names, silks, phase: L.phase === 'race' ? 'race' : 'done', fr, over: Math.max(0, L.rt - last), order: st.order.map(h => st.H.indexOf(h)), nextIn: Math.ceil((RACE5.MS - L.t + RACE5.POST) / 1000) };
}
function raceD5(h, s) { return h.vb * s + h.A * (Math.sin(h.w * s + h.ph) - Math.sin(h.ph)); }
function horseGeo5() {
  // a racehorse (about 2.6m nose to tail) facing +z, its legs in two gallop frames (stretched out / gathered under),
  // and the jockey crouched forward over the withers
  const S = (rx, ry, rz, x, y, z, ax) => { const g = new THREE.SphereGeometry(1, 14, 10); return [g, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(ax || 0, 0, 0)), new THREE.Vector3(rx, ry, rz))]; };
  const C = (r0, r1, l, x, y, z, rx) => [new THREE.CylinderGeometry(r0, r1, l, 8), M4(x, y, z, rx || 0)];
  const body = mergeGeo5([S(0.3, 0.34, 0.82, 0, 1.45, 0), S(0.27, 0.3, 0.3, 0, 1.5, 0.55), S(0.28, 0.3, 0.32, 0, 1.47, -0.6),
    C(0.13, 0.22, 0.9, 0, 1.88, 0.9, 0.8), S(0.12, 0.14, 0.34, 0, 2.18, 1.32, 0.5), S(0.09, 0.1, 0.2, 0, 2.08, 1.58, 0.7),
    C(0.04, 0.03, 0.14, -0.07, 2.36, 1.2), C(0.04, 0.03, 0.14, 0.07, 2.36, 1.2), C(0.03, 0.13, 0.85, 0, 1.4, -1.1, -1.05)]);
  const leg = (x, z, a, k) => { const top = new THREE.Vector3(x, 1.25, z), d1 = new THREE.Vector3(0, -Math.cos(a), Math.sin(a)).multiplyScalar(0.48), knee = top.clone().add(d1), a2 = a + k, d2 = new THREE.Vector3(0, -Math.cos(a2), Math.sin(a2)).multiplyScalar(0.5), hoof = knee.clone().add(d2);
    const seg = (p, q, r0, r1) => { const m = p.clone().add(q).multiplyScalar(0.5), dir = q.clone().sub(p), len = dir.length(); const g = new THREE.CylinderGeometry(r0, r1, len, 6); return [g, new THREE.Matrix4().compose(m, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()), new THREE.Vector3(1, 1, 1))]; };
    return [seg(top, knee, 0.09, 0.065), seg(knee, hoof, 0.05, 0.045)]; };
  const frame = (fa, fb, ra, rb) => mergeGeo5([...leg(-0.16, 0.55, fa, 0.2), ...leg(0.16, 0.55, fb, -0.6), ...leg(-0.16, -0.6, ra, 0.5), ...leg(0.16, -0.6, rb, -0.2)]);
  const legsA = frame(0.75, 0.45, -0.7, -0.45), legsB = frame(-0.15, 0.1, 0.25, 0.05);
  const jockey = mergeGeo5([S(0.17, 0.22, 0.26, 0, 2.02, 0.12, 0.9), S(0.13, 0.13, 0.13, 0, 2.3, 0.42), C(0.05, 0.05, 0.42, -0.16, 1.88, 0.28, 0.4), C(0.05, 0.05, 0.42, 0.16, 1.88, 0.28, 0.4)]);
  const cap = mergeGeo5([S(0.14, 0.09, 0.15, 0, 2.38, 0.43)]);
  return { horse: body, legsA, legsB, jockey, cap };
}
// the dressing that makes the track read as a real racecourse from the window: a hedge and flower beds in the infield
// with the track's name, furlong poles, a starting gate that's wheeled away once the field breaks, the winner's circle,
// a tiered grandstand with lit boxes, and lights strung along the rail
function trackDecor5(out, bm) {
  const T5 = TRACK5, P = r => 4 * T5.L + 2 * Math.PI * (T5.R + r);
  // inner hedge just inside the rail
  { const pts = []; for (let d = 0; d <= P(-0.9) + 0.1; d += 2.5) { const p = trackAt5(d, -0.9); pts.push(new THREE.Vector3(p.x, 0, p.z)); }
    const curve = new THREE.CatmullRomCurve3(pts, true), n = 200, hg = new THREE.BoxGeometry(1, 1, 1), im = new THREE.InstancedMesh(hg, bm(0x1f4a24), n);
    for (let k = 0; k < n; k++) { const a = curve.getPointAt(k / n), b = curve.getPointAt(((k + 1) % n) / n); im.setMatrixAt(k, M4((a.x + b.x) / 2, 0.15, (a.z + b.z) / 2, 0, Math.atan2(b.x - a.x, b.z - a.z), 0, 0.8, 0.9, a.distanceTo(b) + 0.05)); }
    out.add(im); }
  // the infield garden: the track's name spelled out in flowers, facing the casino
  { const t = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#2a6030'; g.fillRect(0, 0, w, h); const r = rng5(4); for (let i = 0; i < 1600; i++) { g.fillStyle = ['#e94a6a', '#ffd24a', '#ffffff', '#c06cf0'][i % 4]; g.globalAlpha = 0.5; g.fillRect(r() * w, r() * h, 3, 3); } g.globalAlpha = 1;
      g.font = '900 150px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#1d4a22'; g.strokeText('FELT DOWNS', w / 2, h / 2 + 6); g.fillStyle = '#ffe9a8'; g.fillText('FELT DOWNS', w / 2, h / 2 + 6); });
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(36, 9), bm(0xffffff, { map: t })); bed.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); bed.position.set(T5.cx - T5.R + 6, -0.24, T5.cz); out.add(bed);
    // flower borders round the lake
    const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.35, 6, 4), bm(0xffffff), 120), r = rng5(12), cols = [0xe94a6a, 0xffd24a, 0xffffff, 0xc06cf0];
    for (let k = 0; k < 120; k++) { const a = k / 120 * Math.PI * 2; fl.setMatrixAt(k, M4(T5.cx + 3 + Math.cos(a) * 12.8, -0.1, T5.cz + 4 + Math.sin(a) * 31, 0, 0, 0, 1, 0.6 + r() * 0.4, 1)); fl.setColorAt(k, new THREE.Color(cols[k % 4])); }
    out.add(fl);
    // a fountain in the lake
    const fT = canvasTex(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(220,240,255,0)'); gr.addColorStop(0.3, 'rgba(220,240,255,0.8)'); gr.addColorStop(1, 'rgba(220,240,255,0.2)'); g.fillStyle = gr; g.beginPath(); g.moveTo(w / 2 - 4, 0); g.lineTo(w / 2 + 4, 0); g.lineTo(w, h); g.lineTo(0, h); g.fill(); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fT, transparent: true, depthWrite: false, fog: false })); sp.scale.set(3, 7, 1); sp.position.set(T5.cx + 3, 3.2, T5.cz + 4); out.add(sp); }
  // furlong poles on the inner rail, striped like the real ones
  { const n = Math.floor(P(0) / 50), im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 6), bm(0xffffff), n), cap = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.35, 0.12), bm(0xd63a3a), n);
    for (let k = 0; k < n; k++) { const p = trackAt5(k * 50, -0.45); im.setMatrixAt(k, M4(p.x, 1, p.z)); cap.setMatrixAt(k, M4(p.x, 2.35, p.z, 0, p.h, 0)); cap.setColorAt(k, new THREE.Color(k % 2 ? 0x2f6fe0 : 0xd63a3a)); }
    out.add(im, cap); }
  // lights strung along the outer rail
  { const n = 160, im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 6, 4), bm(0xffe2a0, { toneMapped: false }), n);
    for (let k = 0; k < n; k++) { const p = trackAt5(k / n * P(T5.w + 0.6), T5.w + 0.6); im.setMatrixAt(k, M4(p.x, 1.35, p.z)); } out.add(im); }
  // starting gate: eight green stalls across the track at the start, pulled clear once the race is off
  { const gate = new THREE.Group(), gm = bm(0x1f6b3a), wm = bm(0xe8e2d0), st = trackAt5(-1.2, 0);
    for (let k = 0; k <= 8; k++) { const x = k * 1.25; const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.2, 1.6), gm); post.position.set(x, 1.3, 0); gate.add(post); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.5, 1.8), gm); top.position.set(5, 3.05, 0); gate.add(top);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.4, 1.82), wm); sign.position.set(5, 2.6, 0); gate.add(sign);
    for (const sx of [-0.6, 10.6]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 12), bm(0x222222)); wh.rotation.x = Math.PI / 2; wh.position.set(sx, 0.2, 0); gate.add(wh); }
    gate.position.set(st.x + 0.4, -0.35, st.z); out.add(gate);
    anim.push(() => { const V = raceView5(); const k = V.phase === 'post' ? 0 : V.phase === 'race' ? Math.min(1, Math.max(...V.fr) * 25) : 1; gate.position.x = st.x + 0.4 - k * 16; gate.visible = k < 1; }); }
  // winner's circle by the finish, right outside the window
  { const fin = trackAt5(0, T5.w + 4); const ring = new THREE.Mesh(new THREE.RingGeometry(3, 3.4, 40), bm(0xffffff)); ring.rotation.x = -Math.PI / 2; ring.position.set(fin.x - 3, -0.2, fin.z); out.add(ring);
    const grass = new THREE.Mesh(new THREE.CircleGeometry(3, 40), bm(0x2f7a38)); grass.rotation.x = -Math.PI / 2; grass.position.set(fin.x - 3, -0.21, fin.z); out.add(grass);
    const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 6, 4), bm(0xffffff), 40); for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; fl.setMatrixAt(k, M4(fin.x - 3 + Math.cos(a) * 3.2, -0.05, fin.z + Math.sin(a) * 3.2)); fl.setColorAt(k, new THREE.Color(k % 2 ? 0xe94a6a : 0xffd24a)); } out.add(fl); }
  // the grandstand: stepped tiers of spectators, a lit club level and a cantilevered roof with lights underneath
  { const gx = T5.cx + T5.R + T5.w + 6, len = 2 * T5.L + 20, cT = canvasTex(1024, 64, (g, w, h) => { g.fillStyle = '#2a2430'; g.fillRect(0, 0, w, h); const r = rng5(31), cols = ['#e8d6c0', '#d63a3a', '#2f6fe0', '#f2c230', '#ffffff', '#2fae5a'];
      for (let x = 2; x < w; x += 6) if (r() < 0.85) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, 26 + r() * 6, 4, 22); g.fillStyle = '#e0b898'; g.fillRect(x + 0.5, 16 + r() * 6, 3, 8); } });
    cT.wrapS = THREE.RepeatWrapping; cT.repeat.set(5, 1);
    for (let k = 0; k < 9; k++) { const tier = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, len), [bm(0x3a3440), bm(0x3a3440), bm(0x4a4450), bm(0x3a3440), bm(0x3a3440), bm(0xffffff, { map: cT })]);
      // face -x toward the track: BoxGeometry material order is +x,-x,+y,-y,+z,-z; the crowd goes on -x (index 1)
      tier.material[1] = bm(0xffffff, { map: cT }); tier.material[5] = bm(0x3a3440);
      tier.position.set(gx + k * 1.6, 0.5 + k * 0.9, T5.cz); tier.scale.y = 1 + k * 0.9 / 1; tier.position.y = (1 + k * 0.9) / 2; out.add(tier); }
    const club = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.4, len), bm(0xffd98a, { toneMapped: false })); club.position.set(gx + 15, 10.8, T5.cz); out.add(club);
    const clubF = new THREE.Mesh(new THREE.BoxGeometry(2, 4, len + 2), bm(0x22202a)); clubF.position.set(gx + 16.3, 11, T5.cz); out.add(clubF);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(20, 0.5, len + 6), bm(0x1a1820)); roof.position.set(gx + 9, 15.5, T5.cz); roof.rotation.z = -0.08; out.add(roof);
    const rl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), bm(0xfff4d6, { toneMapped: false }), 30); for (let k = 0; k < 30; k++) rl.setMatrixAt(k, M4(gx + 1, 14.6, T5.cz - len / 2 + (k + 0.5) * len / 30)); out.add(rl);
    const fas = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.4, len + 6), bm(0xe8d6b0)); fas.position.set(gx - 0.8, 15.2, T5.cz); out.add(fas); }
}
// Watch from the rail: while a race is running, a button (or R) flies the camera trackside and follows the leaders
// like a TV broadcast, holds on the winner, then brings you back to the casino.
const RC5 = { on: false, el: null, end: 0, p: new THREE.Vector3(), l: new THREE.Vector3() };
function raceCamUI5() {
  if (RC5.el || typeof document === 'undefined') return;
  const b = document.createElement('button'); b.id = 'raceCamBtn'; b.type = 'button';
  b.style.cssText = 'position:fixed;left:50%;bottom:72px;transform:translateX(-50%);z-index:40;display:none;padding:10px 18px;border-radius:999px;border:1px solid #5fe6d6aa;background:#0a1a1ce6;color:#e8fffb;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 24px #0008;backdrop-filter:blur(6px)';
  b.addEventListener('click', () => raceCam5(!RC5.on)); document.body.appendChild(b); RC5.el = b;
  addEventListener('keydown', e => { if ((e.key === 'r' || e.key === 'R') && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) && (RC5.on || b.style.display !== 'none')) raceCam5(!RC5.on); });
}
function raceCam5(on) {
  if (on === RC5.on || !cam) return; RC5.on = on; RC5.end = 0;
  if (on) { if (roam) endRoam(); camAnim = null; camHeld = true; RC5.p.copy(cam.position); RC5.l.copy(lookNow); }
  else { camHeld = false; goHome(); }
}
function raceCamStep5(t) {
  const V = raceView5(), b = RC5.el, busy = !!bd || (typeof document !== 'undefined' && !!(document.querySelector('#cmodal .modal') || document.getElementById('cName')));
  if (b) { const byTrack = mePos.x > 28 || Math.hypot(mePos.x - 13.7, mePos.z - 28.7) < 8, show = RC5.on; void byTrack; void busy; b.style.display = show ? 'block' : 'none'; const txt = RC5.on ? 'Back to the casino  (R)' : V.phase === 'post' ? 'Watch the horses at the gate  (R)' : 'Watch the race from the rail  (R)'; if (b.textContent !== txt) b.textContent = txt; }
  if (!RC5.on) return;
  if (busy) { RC5.on = false; camHeld = false; return; }
  const P0 = 4 * TRACK5.L + 2 * Math.PI * (TRACK5.R + 4.5);
  let d;
  if (V.phase === 'race') { let lead = 0; V.fr.forEach((f, i) => { if (f > V.fr[lead]) lead = i; }); d = V.fr[lead] * P0; }
  else if (V.phase === 'done') { d = P0 + 4; if (!RC5.end) RC5.end = t + 6000; else if (t > RC5.end) { raceCam5(false); return; } }
  else d = -10;
  const cp = trackAt5(d + 4, 13), lp = trackAt5(d - 1, 4);
  RC5.p.lerp(new THREE.Vector3(cp.x, 2.4, cp.z), 0.08); RC5.l.lerp(new THREE.Vector3(lp.x, 1.2, lp.z), 0.14);
  cam.position.copy(RC5.p); lookNow.copy(RC5.l); cam.lookAt(lookNow); if (cam.fov !== 50) { cam.fov = 50; cam.updateProjectionMatrix(); }
}
function track5() {
  const W = WALL_X, CH = ceilH(), { brass } = mat5(), T5 = TRACK5;
  const bm = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c, fog: false }, o || {}));
  const out = new THREE.Group(); add(out); out.userData.track = true;
  // the sky: a dusk gradient with a city skyline and floodlight glow, wrapped round the far side
  const skyT = canvasTex(2048, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1230'); gr.addColorStop(0.45, '#24275a'); gr.addColorStop(0.7, '#7a3d5c'); gr.addColorStop(0.86, '#e0814a'); gr.addColorStop(1, '#f2b05a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng5(77); g.fillStyle = '#ffffff'; for (let i = 0; i < 260; i++) { g.globalAlpha = 0.2 + r() * 0.7; g.fillRect(r() * w, r() * h * 0.4, 1.5, 1.5); } g.globalAlpha = 1;
    // distant hills and a city skyline with lit windows
    g.fillStyle = '#1b1830'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * 0.86 - Math.sin(x * 0.004) * 18 - Math.sin(x * 0.013) * 9); g.lineTo(w, h); g.fill();
    for (let x = 0; x < w;) { const bw = 14 + r() * 36, bh = 20 + r() * (r() < 0.15 ? 110 : 55); g.fillStyle = '#121022'; g.fillRect(x, h * 0.9 - bh, bw, bh + 40);
      g.fillStyle = '#ffd98a'; for (let yy = h * 0.9 - bh + 5; yy < h * 0.9; yy += 7) for (let xx = x + 3; xx < x + bw - 3; xx += 6) if (r() < 0.32) { g.globalAlpha = 0.4 + r() * 0.6; g.fillRect(xx, yy, 2.5, 3); } g.globalAlpha = 1; x += bw + r() * 10; }
  });
  skyT.wrapS = THREE.RepeatWrapping;
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(175, 175, 150, 64, 1, true), bm(0xffffff, { map: skyT, side: THREE.BackSide, toneMapped: false }));
  skyT.repeat.set(2, 1); sky.position.set(T5.cx, 52, T5.cz); out.add(sky);
  // the ground: dark grass under the lights, the dirt track, the infield turf and a lake
  const grassT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1d3a1e'; g.fillRect(0, 0, w, h); const r = rng5(5); for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? '#25472a' : '#173219'; g.fillRect(r() * w, r() * h, 2, 2); } });
  grassT.wrapS = grassT.wrapT = THREE.RepeatWrapping; grassT.repeat.set(40, 40);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), bm(0xffffff, { map: grassT })); ground.rotation.x = -Math.PI / 2; ground.position.set(W + 200, -0.4, T5.cz); out.add(ground);
  const stadium = (r, y, mat, seg) => { const s = new THREE.Shape(); s.moveTo(T5.cx - r, T5.cz - T5.L); s.absarc(T5.cx, T5.cz - T5.L, r, Math.PI, 2 * Math.PI, false); s.lineTo(T5.cx + r, T5.cz + T5.L); s.absarc(T5.cx, T5.cz + T5.L, r, 0, Math.PI, false); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, seg || 40), mat); m.rotation.x = Math.PI / 2; m.position.y = y; m.scale.z = -1; out.add(m); return m; };
  // ShapeGeometry lies in x/y; rotating +90° about x maps y -> z (and flips facing, so scale.z = -1 turns it back up)
  const dirtT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7a5434'; g.fillRect(0, 0, w, h); const r = rng5(9); for (let i = 0; i < 3000; i++) { g.fillStyle = r() < 0.5 ? '#8a6240' : '#6a4529'; g.fillRect(r() * w, r() * h, 2, 1); } });
  dirtT.wrapS = dirtT.wrapT = THREE.RepeatWrapping; dirtT.repeat.set(0.08, 0.08);
  stadium(T5.R + T5.w, -0.35, bm(0xffffff, { map: dirtT, side: THREE.DoubleSide }), 48);
  const turfT = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#2f6b34' : '#2a6030'; g.fillRect(0, i * 16, w, 16); } });
  turfT.wrapS = turfT.wrapT = THREE.RepeatWrapping; turfT.repeat.set(0.05, 0.05);
  stadium(T5.R, -0.3, bm(0xffffff, { map: turfT, side: THREE.DoubleSide }), 48);
  const lake = new THREE.Mesh(new THREE.CircleGeometry(1, 40), bm(0x23466a, { side: THREE.DoubleSide })); lake.rotation.x = -Math.PI / 2; lake.scale.set(12, 30, 1); lake.position.set(T5.cx + 3, -0.27, T5.cz + 4); out.add(lake);
  // white running rails on both sides of the dirt, and the finish post
  const railM = bm(0xf4f1ea);
  const railPts = (r) => { const pts = []; const P = 4 * T5.L + 2 * Math.PI * r; for (let d = 0; d <= P + 0.1; d += 3) { const p = trackAt5(d, r - T5.R); pts.push(new THREE.Vector3(p.x, 0.75, p.z)); } return pts; };
  for (const r of [T5.R - 0.2, T5.R + T5.w + 0.2]) {
    const curve = new THREE.CatmullRomCurve3(railPts(r), true); out.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 220, 0.07, 5, true), railM));
    const posts = curve.getSpacedPoints(110); const pg = new THREE.CylinderGeometry(0.05, 0.05, 1.1, 5); const im = new THREE.InstancedMesh(pg, railM, posts.length);
    posts.forEach((p, i) => im.setMatrixAt(i, M4(p.x, 0.2, p.z))); out.add(im);
  }
  const fin = trackAt5(0, 0); { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4, 8), bm(0xffffff)); post.position.set(fin.x - 0.6, 1.6, fin.z); out.add(post);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 24), bm(0xd63a3a)); disc.rotation.z = Math.PI / 2; disc.position.set(fin.x - 0.6, 3.7, fin.z); out.add(disc); }
  // floodlight towers with glowing lamp banks, and a big glow under each
  const lampM = bm(0xfff4d6, { toneMapped: false }), glowT = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,240,200,0.9)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  for (const [x, z] of [[T5.cx - T5.R - T5.w - 6, T5.cz - T5.L - 20], [T5.cx - T5.R - T5.w - 6, T5.cz + T5.L + 20], [T5.cx + 18, T5.cz - T5.L - 34], [T5.cx + 18, T5.cz + T5.L + 34]]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 30, 6), bm(0x3a3a44)); m.position.set(x, 15, z); out.add(m);
    const bank = new THREE.Mesh(new THREE.BoxGeometry(4, 2.2, 4), lampM); bank.position.set(x, 31, z); out.add(bank);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); glow.scale.set(22, 22, 1); glow.position.set(x, 31, z); out.add(glow);
  }
  // trees around the far edge
  if (!lite) { const tg = new THREE.ConeGeometry(2.4, 7, 6), r = rng5(33), pts = []; for (let i = 0; i < 70; i++) { const a = -Math.PI / 2 + r() * Math.PI, d = 120 + r() * 30; pts.push([70 + Math.cos(a) * d, T5.cz + Math.sin(a) * d]); }
    const im = new THREE.InstancedMesh(tg, bm(0x10251a), pts.length); pts.forEach(([x, z], i) => im.setMatrixAt(i, M4(x, 3, z, 0, 0, 0, 1, 0.8 + r() * 0.6, 1))); out.add(im); }
  // the tote board in the infield faces the casino: it shows the same race call as the jumbotron
  const tote = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false })); tote.position.set(T5.cx - 12, 6, T5.cz); tote.rotation.y = -Math.PI / 2; out.add(tote);
  const toteF = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.6, 16.6), bm(0x14121a)); toteF.position.set(T5.cx - 11.6, 6, T5.cz); out.add(toteF);
  const toteLeg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3, 0.5), bm(0x14121a)); toteLeg.position.set(T5.cx - 11.6, 1, T5.cz); out.add(toteLeg);
  RACE5.tote = tote;
  raceCamUI5(); RC5.on = false; anim.push(raceCamStep5);
  trackDecor5(out, bm);
  // the horses and jockeys: one instanced mesh each (two draw calls for the whole field)
  const { horse, jockey, legsA, legsB, cap } = horseGeo5();
  const hmat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a2214, fog: false });
  const hm = new THREE.InstancedMesh(horse, hmat, RACE5.N), la = new THREE.InstancedMesh(legsA, hmat, RACE5.N), lb = new THREE.InstancedMesh(legsB, hmat, RACE5.N);
  const cm = new THREE.InstancedMesh(cap, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), RACE5.N);
  const shT = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const shm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false, fog: false }), RACE5.N);
  const jm = new THREE.InstancedMesh(jockey, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x333333, fog: false }), RACE5.N);
  const coats = [0x5a3420, 0x3a2216, 0x7a4a2a, 0x2a1a12, 0x8a5a36, 0x4a2c1a, 0x1c1410, 0x6a3c22];
  for (let i = 0; i < RACE5.N; i++) { for (const m of [hm, la, lb]) m.setColorAt(i, new THREE.Color(coats[i])); jm.setColorAt(i, new THREE.Color(SILKS5[i])); cm.setColorAt(i, new THREE.Color(SILKS5[(i + 3) % 8])); }
  hm.frustumCulled = jm.frustumCulled = la.frustumCulled = lb.frustumCulled = cm.frustumCulled = shm.frustumCulled = false; out.add(hm, jm, la, lb, cm, shm); RACE5.hm = hm; RACE5.jm = jm;
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1.45, 1.45, 1.45), sm = new THREE.Matrix4(), pv = new THREE.Vector3();
  const pv2 = new THREE.Vector3(); const P0 = 4 * TRACK5.L + 2 * Math.PI * (TRACK5.R + 4.5), zero = new THREE.Matrix4().makeScale(0, 0, 0); let silkKey = '';
  anim.push(tt => {
    const V = raceView5();
    if (V.silks.join() !== silkKey) { silkKey = V.silks.join(); V.silks.forEach((c, i) => { if (i < RACE5.N) jm.setColorAt(i, new THREE.Color(c)); }); jm.instanceColor.needsUpdate = true; }
    for (let i = 0; i < RACE5.N; i++) {
      if (i >= V.N) { for (const m of [hm, jm, la, lb, cm, shm]) m.setMatrixAt(i, zero); continue; }
      const lane = 1.4 + i * (8 / Math.max(1, V.N - 1)) * 0.95; let d, gait;
      if (V.phase === 'post') { d = -14 + V.prog * 11 - (i % 2) * 0.6; gait = 0.3; }        // walking up behind the start
      else { d = V.fr[i] * P0; gait = 1; if (V.phase === 'done') { const k = V.over; d = P0 + Math.min(k, 6) * 5 * (1 - Math.min(k, 6) / 12) + (1 - V.fr[i]) * -4; gait = Math.max(0.25, 1 - k / 4); } }
      const p = trackAt5(d, lane), bob = Math.abs(Math.sin(tt * 0.012 * (0.6 + gait) + i)) * 0.18 * gait;
      e.set(Math.sin(tt * 0.012 + i) * 0.05 * gait, p.h, 0); q.setFromEuler(e); pv.set(p.x, -0.75 + bob, p.z); mm.compose(pv, q, sc);
      hm.setMatrixAt(i, mm); jm.setMatrixAt(i, mm); cm.setMatrixAt(i, mm);
      // gallop: swap between the two leg frames; walking horses change frame slower
      const fA = Math.sin(tt * (gait > 0.5 ? 0.024 : 0.009) + i * 1.7) > 0; la.setMatrixAt(i, fA ? mm : zero); lb.setMatrixAt(i, fA ? zero : mm);
      sm.compose(pv.set(p.x, -0.28, p.z), q.setFromEuler(e.set(0, p.h, 0)), pv2.set(1.6, 1, 3.6)); shm.setMatrixAt(i, sm);
    }
    for (const m of [hm, jm, la, lb, cm, shm]) m.instanceMatrix.needsUpdate = true;
  });
}
// the right wall with the window cut in: solid pieces either side, a sill and a header, glass with brass mullions
function turfWall5() {
  const W = WALL_X, CH = ceilH(), { brass } = mat5(), Z0 = WALL_Z, Z1 = FRONT_Z + 0.6;
  const wallM = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.6 });
  const box = (x, y, z, lx, ly, lz, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(lx, ly, lz), m || wallM); b.position.set(x, y, z); add(b); return b; };
  box(W + 0.3, CH / 2, (Z0 + WIN5.z0) / 2, 0.6, CH, WIN5.z0 - Z0 + 0.6);
  box(W + 0.3, CH / 2, (WIN5.z1 + Z1) / 2, 0.6, CH, Z1 - WIN5.z1 + 0.6);
  const zl = WIN5.z1 - WIN5.z0, zc = (WIN5.z0 + WIN5.z1) / 2;
  box(W + 0.3, 0.25, zc, 0.6, 0.5, zl);                                   // sill
  box(W + 0.3, CH - 0.45, zc, 0.6, 0.9, zl);                              // header
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(zl, CH - 1.4), new THREE.MeshPhysicalMaterial({ color: 0xbfd6e8, transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0, depthWrite: false, side: THREE.DoubleSide }));
  glass.position.set(W + 0.25, 0.5 + (CH - 1.4) / 2, zc); glass.rotation.y = -Math.PI / 2; glass.renderOrder = 2; add(glass);
  for (let z = WIN5.z0; z <= WIN5.z1 + 0.01; z += zl / 8) inst('win5mul', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(W + 0.12, CH / 2, z, 0, 0, 0, 0.16, CH, 0.16), { noShadow: true });
  for (const y of [UP5 - 0.3, CH - 0.95]) inst('win5mul', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(W + 0.12, y, zc, 0, 0, 0, 0.16, 0.16, zl), { noShadow: true });
  solids.push({ x: W - 0.1, z: zc, rx: 0.3, rz: zl / 2, lvl: 2 });
  // a lit sign over the window, inside
  const s = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.6), new THREE.MeshBasicMaterial({ map: signTex('THE TURF CLUB', '#e9c98a', 'Live racing · bet at the Race Book'), transparent: true, toneMapped: false }));
  s.position.set(W - 0.2, CH - 2.2, zc); s.rotation.y = -Math.PI / 2; add(s);
}
// the VIP overlook: a balcony along the window above the track lounge, sofas facing the races, a private bar
function vipOverlook5() {
  const { brass } = mat5(), Y = UP5;
  const fab = new THREE.MeshStandardMaterial({ color: 0x2a0f18, roughness: 0.8 });
  const VIP_SEATS = [];
  for (const z of [7.5, 13, 18.5]) VIP_SEATS.push(...sofa5(null, 43.6, Y, z, Math.PI / 2, fab, 3.4));
  for (const z of [10.25, 15.75]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 28), new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: 0.2, metalness: 0.3 })); t.position.set(45.4, Y + 0.45, z); add(t);
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.42, 10), brass); lg.position.set(45.4, Y + 0.21, z); add(lg); solids.push({ x: 45.4, z, rx: 0.6, rz: 0.6, lvl: 1 }); }
  // the VIP bar at the far end, its back to the front wall
  const bar = new THREE.Mesh(new RoundedBoxGeometry(7, 1.1, 0.9, 3, 0.1), new THREE.MeshStandardMaterial({ color: 0x1a0d08, roughness: 0.35, metalness: 0.2 })); bar.position.set(42.5, Y + 0.55, 25.2); add(bar);
  const top = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 1.05), brass); top.position.set(42.5, Y + 1.13, 25.2); add(top);
  solids.push({ x: 42.5, z: 25.2, rx: 3.6, rz: 0.55, lvl: 1 });
  const shelfM = mat5().glow; inst('vipShelf', () => new THREE.BoxGeometry(1, 1, 1), shelfM, M4(42.5, Y + 2.2, 27.8, 0, 0, 0, 6.5, 0.04, 0.3), { noShadow: true });
  for (let k = 0; k < 18; k++) inst('vipBottle', () => new THREE.CylinderGeometry(0.05, 0.06, 0.34, 8), new THREE.MeshStandardMaterial({ color: [0x2f6b34, 0x6a2a1a, 0xd9b36a][k % 3], roughness: 0.15, metalness: 0.2 }), M4(39.6 + k * 0.34, Y + 2.4, 27.8), { noShadow: true });
  for (const z of [7.5, 13, 18.5, 24]) pendant5(41.5, ceilH(), z, ceilH() - Y - 3.2);
  // gold-roped entrance and a sign as you come round from the chill rooms
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.2), new THREE.MeshBasicMaterial({ map: signTex('VIP OVERLOOK', '#e9c98a', 'Watch the races'), transparent: true, toneMapped: false })); sg.position.set(35.5, Y + 3.1, 2.4); add(sg);
  const rugT = carpet5('#2a0f18', '#c8a062', '#4a1a28'); const rug = new THREE.Mesh(new THREE.PlaneGeometry(10, 22), repMat(rugT, 10, 22, 3)); rug.rotation.x = -Math.PI / 2; rug.position.set(42.5, Y + 0.03, 15); add(rug);
  for (const s of VIP_SEATS) CHILL_SEATS5.push(s);
}
// ---------- the jumbotron: a four-sided stadium screen hung over the pit, cycling who's hot, top players, what's on and the race ----------
const J5 = { faces: [], leaders: [], k: 0, at: 0 };
// ---------- the stadium jumbotron: a big four-sided screen hung over the middle of the floor. Two long main screens
// (each shows two panels side by side), two end screens, LED ribbons above and below, rows of lights round the rims ----------
function jumbo5(x, z) {
  const { brass } = mat5(), CH = ceilH(), H = 4.6, PW = H * 1024 / 560, WX = PW * 2 + 0.5, WZ = PW + 0.3, y = CH - 1.6 - H / 2;
  const g = new THREE.Group(); g.position.set(x, y, z); add(g);
  const dark = new THREE.MeshStandardMaterial({ color: 0x0b0b10, roughness: 0.45, metalness: 0.5 });
  const body = new THREE.Mesh(new RoundedBoxGeometry(WX, H + 0.5, WZ, 3, 0.12), dark); g.add(body);
  // a chamfered crown on top and a tapered skirt underneath, like an arena scoreboard
  const crown = new THREE.Mesh(new THREE.BoxGeometry(WX - 1.2, 0.6, WZ - 1.2), dark); crown.position.y = H / 2 + 0.55; g.add(crown);
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(WX - 2.2, 0.5, WZ - 2.2), dark); skirt.position.y = -H / 2 - 0.5; g.add(skirt);
  for (const dy of [H / 2 + 0.27, -H / 2 - 0.27]) { const b = new THREE.Mesh(new THREE.BoxGeometry(WX + 0.14, 0.1, WZ + 0.14), brass); b.position.y = dy; g.add(b); }
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, CH - y - H / 2, 6), brass); rod.position.set(dx * (WX / 2 - 1), (CH - y + H / 2) / 2, dz * (WZ / 2 - 1)); g.add(rod); }
  mergeStatic(g);
  // rows of small lights along the top and bottom of every face (one instanced mesh)
  { const pts = []; const per = (w, d, yy) => { for (let k = -w / 2 + 0.25; k <= w / 2 - 0.25; k += 0.5) { pts.push([x + k, y + yy, z + d / 2 + 0.03], [x + k, y + yy, z - d / 2 - 0.03]); } for (let k = -d / 2 + 0.25; k <= d / 2 - 0.25; k += 0.5) { pts.push([x + w / 2 + 0.03, y + yy, z + k], [x - w / 2 - 0.03, y + yy, z + k]); } };
    per(WX, WZ, H / 2 + 0.14); per(WX, WZ, -H / 2 - 0.14);
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe2a0, toneMapped: false }), pts.length), m4 = new THREE.Matrix4();
    pts.forEach((q, k) => { m4.makeTranslation(q[0], q[1], q[2]); im.setMatrixAt(k, m4); }); add(im); }
  J5.faces = [];
  for (let i = 0; i < 4; i++) {
    const wide = i % 2 === 0, c = document.createElement('canvas'); c.width = wide ? 2048 : 1024; c.height = 560; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const a = i * Math.PI / 2, half = wide ? WZ / 2 : WX / 2, m = new THREE.Mesh(new THREE.PlaneGeometry(wide ? WX - 0.3 : WZ - 0.3, H), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
    m.position.set(x + Math.sin(a) * (half + 0.02), y, z + Math.cos(a) * (half + 0.02)); m.rotation.y = a; add(m);
    J5.faces.push({ c, t, wide, i });
  }
  J5.off = document.createElement('canvas'); J5.off.width = 1024; J5.off.height = 560;
  marquee5(x, z, y - H / 2 - 1.25, WX - 2.2, 0.8, WZ - 2.2);
  J5.k = 0; J5.at = 0; jumboDraw5();
  anim.push(tt => { const R = raceView5(); if (tt - J5.at > (R.phase === 'race' ? 400 : 10000)) { if (tt - J5.rot > 12000 || !J5.rot) { J5.k++; J5.rot = tt; } J5.at = tt; jumboDraw5(); } });
}
const J5_PANELS = ['race', 'hot', 'top', 'tables', 'now'];
function jumboDraw5() {
  const R = raceView5(), P = J5_PANELS, n = P.length, live = R.phase === 'race';
  J5.faces.forEach((f, i) => {
    if (f.wide) {
      // left: the race while it runs (or the next panel in turn), right: something else that's going on
      const a = live ? 'race' : P[(J5.k + i) % n]; let b = P[(J5.k + i + 2) % n]; if (b === a) b = P[(J5.k + i + 3) % n];
      const g = f.c.getContext('2d');
      jumboPanel5(J5.off, a, R); g.drawImage(J5.off, 0, 0);
      jumboPanel5(J5.off, b, R); g.drawImage(J5.off, 1024, 0);
      g.fillStyle = '#e9c98a'; g.fillRect(1022, 0, 4, 560);
    } else jumboPanel5(f.c, live ? 'race' : P[(J5.k + i + 1) % n], R);
    f.t.needsUpdate = true;
  });
  if (RACE5.tote) { if (!RACE5.toteC) { RACE5.toteC = document.createElement('canvas'); RACE5.toteC.width = 1024; RACE5.toteC.height = 448; RACE5.toteT = new THREE.CanvasTexture(RACE5.toteC); RACE5.toteT.colorSpace = THREE.SRGBColorSpace; RACE5.tote.material.map = RACE5.toteT; RACE5.tote.material.needsUpdate = true; }
    jumboPanel5(RACE5.toteC, 'race', R); RACE5.toteT.needsUpdate = true; }
  needs = true;
}
function jumboPanel5(c, kind, R) {
  const g = c.getContext('2d'), W = c.width, H = c.height, gold = '#e9c98a', fmtN = n => Number(n || 0).toLocaleString('en-US');
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0d1326'); bg.addColorStop(1, '#05070d'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.textBaseline = 'middle';
  const head = (t, col) => { g.fillStyle = col || gold; g.fillRect(0, 0, W, 92); g.fillStyle = '#0a0a10'; g.font = '900 60px Inter, Arial'; g.textAlign = 'left'; g.fillText(t, 36, 50); };
  const row = (y, a, b, c2, hl) => { if (hl) { g.fillStyle = '#ffffff10'; g.fillRect(24, y - 34, W - 48, 68); } g.textAlign = 'left'; g.font = '800 44px Inter, Arial'; g.fillStyle = '#f4efe6'; g.fillText(a, 44, y);
    g.textAlign = 'right'; g.font = '800 44px Inter, Arial'; g.fillStyle = c2 || '#3ddc84'; g.fillText(b, W - 44, y); };
  if (kind === 'race') {
    const V = R; head('LIVE FROM THE TRACK', '#5fe6d6');
    g.textAlign = 'right'; g.fillStyle = '#0a0a10'; g.font = '800 40px Inter, Arial'; g.fillText('RACE ' + V.no, W - 36, 50);
    const chip = (i, x, y, s2) => { g.fillStyle = V.silks[i]; g.fillRect(x, y - s2 / 2, s2, s2); g.fillStyle = '#ffffff'; g.font = '900 ' + Math.round(s2 * 0.62) + 'px Inter'; g.textAlign = 'center'; g.strokeStyle = '#0008'; g.lineWidth = 4; g.strokeText(i + 1, x + s2 / 2, y + 2); g.fillText(i + 1, x + s2 / 2, y + 2); };
    if (V.phase === 'post') { g.textAlign = 'center'; g.fillStyle = '#ffd66b'; g.font = '900 60px Inter, Arial'; g.fillText(V.left ? 'BETS CLOSE IN 0:' + String(V.left).padStart(2, '0') : 'BETTING OPEN', W / 2, 146);
      V.names.forEach((nm, i) => { const col = i < Math.ceil(V.N / 2) ? 0 : 1, y = 222 + (i % Math.ceil(V.N / 2)) * 76, x0 = 40 + col * W / 2; chip(i, x0, y, 52);
        g.textAlign = 'left'; g.fillStyle = '#f4efe6'; g.font = '700 34px Inter, Arial'; g.fillText(nm, x0 + 68, y); if (V.odds) { g.textAlign = 'right'; g.fillStyle = '#3ddc84'; g.fillText(V.odds[i] + 'x', x0 + W / 2 - 60, y); } });
      g.textAlign = 'center'; g.fillStyle = '#8f98a8'; g.font = '600 28px Inter, Arial'; g.fillText(V.ext ? 'Bet at the Race Book · watch from the Turf Club window' : 'Watch from the Turf Club window', W / 2, H - 32); return; }
    if (V.phase === 'done') { const w = V.order[0]; g.textAlign = 'center'; g.fillStyle = '#ffd66b'; g.font = '900 66px Inter, Arial'; g.fillText('WINNER: ' + V.names[w].toUpperCase(), W / 2, 156);
      V.order.slice(0, 3).forEach((i, k) => { const y = 250 + k * 86; if (!k) { g.fillStyle = '#ffffff10'; g.fillRect(24, y - 34, W - 48, 68); } chip(i, 44, y, 50); g.textAlign = 'left'; g.fillStyle = k ? '#cfc8b8' : '#ffd66b'; g.font = '800 44px Inter, Arial'; g.fillText((k + 1) + '.  ' + V.names[i], 112, y); });
      return; }
    g.textAlign = 'center'; g.fillStyle = '#ffd66b'; g.font = '900 48px Inter, Arial'; g.fillText("AND THEY'RE OFF!", W / 2, 140);
    const ord = V.fr.map((f, i) => i).sort((a, b) => V.fr[b] - V.fr[a]);
    ord.slice(0, 6).forEach((i, k) => { const y = 205 + k * 60; chip(i, 40, y, 44); g.textAlign = 'left'; g.fillStyle = '#f4efe6'; g.font = '800 36px Inter, Arial'; g.fillText((k + 1) + '.  ' + V.names[i], 100, y);
      g.fillStyle = '#ffffff18'; g.fillRect(W * 0.6, y - 9, W * 0.36, 18); g.fillStyle = V.silks[i]; g.fillRect(W * 0.6, y - 9, W * 0.36 * Math.min(1, V.fr[i]), 18); });
    return;
  }
  if (kind === 'hot') {
    head("WHO'S HOT", '#ff6a5a');
    const LS = window.LV && LV.state, hot = LS && LS.hot;
    let y = 150; if (hot && hot.name) { g.textAlign = 'center'; g.fillStyle = '#ffd66b'; g.font = '900 54px Inter, Arial'; g.fillText('HOT SEAT: ' + String(hot.name).toUpperCase(), W / 2, y); y += 80; }
    const wins = (mq5 && mq5.wins) || [];
    if (!wins.length) { g.textAlign = 'center'; g.fillStyle = '#cfc8b8'; g.font = '700 40px Inter, Arial'; g.fillText('Hit a big one and your name goes up here', W / 2, y + 60); return; }
    wins.slice(0, hot && hot.name ? 4 : 5).forEach((w, i) => row(y + i * 74, w.name + '  ·  ' + (MQ5_NAMES[w.game] || w.game), '+' + fmtN(w.win), '#3ddc84', !i)); return;
  }
  if (kind === 'top') {
    head('TOP PLAYERS'); const L = J5.leaders.slice(0, 6);
    if (!L.length) { g.textAlign = 'center'; g.fillStyle = '#cfc8b8'; g.font = '700 40px Inter, Arial'; g.fillText('Play a hand to get on the board', W / 2, H / 2); return; }
    L.forEach((r, i) => row(140 + i * 70, (i + 1) + '.  ' + String(r.name || '').slice(0, 16), fmtN(r.total), i === 0 ? '#ffd66b' : gold, !i)); return;
  }
  if (kind === 'tables') {
    head('LIVE TABLES', '#3ddc84');
    const GN = { poker: "Hold'em", blackjack: 'Blackjack', ib: 'In-Between' };
    const T5 = ((typeof liveData !== 'undefined' && liveData && liveData.tables) || []).filter(t => t.comp && (t.people || []).length).sort((p, q) => q.people.length - p.people.length);
    if (!T5.length) { g.textAlign = 'center'; g.fillStyle = '#cfc8b8'; g.font = '700 40px Inter, Arial'; g.fillText('Tables are open. Grab a seat!', W / 2, H / 2); return; }
    T5.slice(0, 6).forEach((t, i) => { const o = picks.find(q => q.userData.kind === 'table' && q.userData.code === t.code), num = o && o.userData.num;
      row(140 + i * 70, (num ? 'Table ' + num + '  ·  ' : '') + (GN[t.game] || t.game) + (t.label ? '  ' + t.label : ''), t.people.length + (t.people.length === 1 ? ' player' : ' players'), '#3ddc84', !i); });
    return;
  }
  // what's happening right now
  head("WHAT'S ON", '#b38cff');
  const items = [];
  try { if (typeof LUCKY !== 'undefined' && LUCKY.on && Date.now() < LUCKY.endAt) items.push(['LUCKY 10 is ON', Math.max(1, Math.ceil((LUCKY.endAt - Date.now()) / 60000)) + ' min left', '#ffd66b']); else if (typeof LUCKY !== 'undefined' && LUCKY.nextAt) items.push(['Next Lucky 10', 'in ' + Math.max(1, Math.ceil((LUCKY.nextAt - Date.now()) / 60000)) + ' min', '#cfc8b8']); } catch (e) {}
  const LS = window.LV && LV.state; if (LS && LS.goal) items.push(['Community goal', fmtN(LS.goal.n) + ' / ' + fmtN(LS.goal.target), '#5fe6d6']);
  items.push(['Horse racing', R.phase === 'post' ? (R.left ? 'bets close in ' + R.left + 's' : 'betting open') : R.phase === 'race' ? 'running now' : 'next race soon', '#5fe6d6']);
  try { if (typeof CZ !== 'undefined' && CZ.online) items.push(['Players online', fmtN(CZ.online), '#3ddc84']); } catch (e) {}
  items.push(['Golden chips', '3 hidden today', '#ffd66b']);
  items.push(['High Limit', 'upstairs, left', gold]);
  items.slice(0, 6).forEach(([a, b, col], i) => row(140 + i * 70, a, b, col, false));
}
// ---------- the big-win marquee: a four-sided LED ticker hung over the pit, showing real big wins as they happen ----------
let mq5 = null;
const MQ5_NAMES = { slots: 'Slots', roulette: 'Roulette', wheel: 'Grand Wheel', poker: "Hold'em", blackjack: 'Blackjack' };
function marquee5(x, z, y, W, H, D) {
  const { brass } = mat5(), CH = ceilH(); W = W || 5.2; H = H || 1.05;
  if (D) return marqueeRect5(x, z, y, W, H, D);
  const c = document.createElement('canvas'); c.width = 2048; c.height = 104;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  // a square tube: four faces, one continuous strip wrapping round it so the text runs from face to face
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(W / Math.SQRT2, W / Math.SQRT2, H, 4, 1, true), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, side: THREE.FrontSide }));
  tube.rotation.y = Math.PI / 4; tube.position.set(x, y, z); add(tube);
  const g = new THREE.Group(); g.position.set(x, y, z); add(g);
  for (const dy of [-H / 2 - 0.07, H / 2 + 0.07]) { const ring = new THREE.Mesh(new THREE.CylinderGeometry(W / Math.SQRT2 + 0.06, W / Math.SQRT2 + 0.06, 0.14, 4, 1), brass); ring.rotation.y = Math.PI / 4; ring.position.y = dy; g.add(ring); }
  // open underneath: a dark lining inside, and a warm glow strip on the inner rim
  const lin = new THREE.Mesh(new THREE.CylinderGeometry(W / Math.SQRT2 - 0.02, W / Math.SQRT2 - 0.02, H + 0.2, 4, 1, true), new THREE.MeshBasicMaterial({ color: 0x050403, side: THREE.BackSide })); lin.rotation.y = Math.PI / 4; g.add(lin);
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, CH - y - H / 2, 6), brass); rod.position.set(dx * (W / 2 - 0.3), (CH - y + H / 2) / 2, dz * (W / 2 - 0.3)); g.add(rod); }
  mergeStatic(g);
  mq5 = { c, t, wins: [], top: 0, flash: 0 };
  marqueeDraw5();
  anim.push(tt => { t.offset.x = (tt * 0.000028) % 1; if (mq5.flash && tt > mq5.flash) { mq5.flash = 0; marqueeDraw5(); } needs = true; });
}
// a rectangular ribbon (for the long jumbotron): one strip runs round all four sides, scaled so the text keeps its shape
function marqueeRect5(x, z, y, W, H, D) {
  const { brass } = mat5();
  const c = document.createElement('canvas'); c.width = 2048; c.height = 104;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
  const per = 2 * (W + D), reps = Math.max(1, Math.round(per / (H * 2048 / 104))), P = [], U = [], I = [];
  const corners = [[-W / 2, D / 2], [W / 2, D / 2], [W / 2, -D / 2], [-W / 2, -D / 2], [-W / 2, D / 2]]; let run = 0;
  for (let k = 0; k < 4; k++) { const [ax, az] = corners[k], [bx, bz] = corners[k + 1], len = Math.hypot(bx - ax, bz - az), u0 = run / per * reps, u1 = (run + len) / per * reps, b = P.length / 3;
    P.push(ax, -H / 2, az, bx, -H / 2, bz, bx, H / 2, bz, ax, H / 2, az); U.push(u0, 0, u1, 0, u1, 1, u0, 1); I.push(b, b + 1, b + 2, b, b + 2, b + 3); run += len; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
  const tube = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); tube.position.set(x, y, z); add(tube);
  const gg = new THREE.Group(); gg.position.set(x, y, z); add(gg);
  for (const dy of [-H / 2 - 0.06, H / 2 + 0.06]) { const r = new THREE.Mesh(new THREE.BoxGeometry(W + 0.1, 0.12, D + 0.1), brass); r.position.y = dy; gg.add(r); }
  const lin = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, H, D - 0.04), new THREE.MeshBasicMaterial({ color: 0x050403 })); gg.add(lin);
  mergeStatic(gg);
  mq5 = { c, t, wins: [], top: 0, flash: 0 };
  marqueeDraw5();
  anim.push(tt => { t.offset.x = (tt * 0.000028) % 1; if (mq5.flash && tt > mq5.flash) { mq5.flash = 0; marqueeDraw5(); } needs = true; });
}
function marqueeDraw5(hot) {
  if (!mq5) return; const { c } = mq5, g = c.getContext('2d'), W = c.width, H = c.height;
  g.fillStyle = hot ? '#2a1a04' : '#07090d'; g.fillRect(0, 0, W, H);
  // LED dot texture behind the text
  g.fillStyle = hot ? '#ffcf5a14' : '#ffffff08'; for (let yy = 4; yy < H; yy += 8) for (let xx = 4; xx < W; xx += 8) g.fillRect(xx, yy, 3, 3);
  const items = mq5.wins.length ? mq5.wins.slice(0, 6).map(w => [w.name, '+' + Number(w.win || 0).toLocaleString('en-US'), (MQ5_NAMES[w.game] || w.game || '') + (w.what && w.game !== 'wheel' ? ' · ' + w.what : '')])
    : [['FELT CASINO', '', 'High Limit upstairs'], ['3 GOLDEN CHIPS', '', 'hidden on the floor every day'], ['PRESS T', '', 'to go anywhere']];
  g.textBaseline = 'middle'; let xx = 30;
  const head = hot ? 'JACKPOT!' : 'BIG WINS';
  const seg = () => { g.font = '800 58px Cinzel, Georgia, serif'; g.fillStyle = '#ffd66b'; g.fillText('★ ' + head + ' ★', xx, H / 2 + 2); xx += g.measureText('★ ' + head + ' ★').width + 50;
    for (const [a, b, d] of items) { g.font = '800 54px Inter, Arial'; g.fillStyle = '#f4efe6'; g.fillText(a, xx, H / 2); xx += g.measureText(a).width + 18;
      if (b) { g.fillStyle = '#3ddc84'; g.fillText(b, xx, H / 2); xx += g.measureText(b).width + 18; }
      g.font = '600 40px Inter, Arial'; g.fillStyle = '#e9c98a'; g.fillText(d, xx, H / 2 + 3); xx += g.measureText(d).width + 60; } };
  while (xx < W) seg();
  mq5.t.needsUpdate = true; needs = true;
}
function setWins5(list) {
  if (!mq5) return; const L = Array.isArray(list) ? list : [], top = L.length ? L[0].t || 0 : 0;
  const fresh = mq5.top && top > mq5.top; mq5.wins = L; mq5.top = top;
  if (fresh) { mq5.flash = performance.now() + 8000; marqueeDraw5(true); } else if (!mq5.flash) marqueeDraw5();
}
function setTreasure5(st) {
  if (!G5ON || !scene) return;
  if (!tr5) { tr5 = { g: new THREE.Group(), list: [], mat: new THREE.MeshStandardMaterial({ color: 0xffd24a, metalness: 1, roughness: 0.18, emissive: 0x8a5a00, emissiveIntensity: 0.6 }), rim: new THREE.MeshBasicMaterial({ color: 0xfff1b0, toneMapped: false }) }; add(tr5.g); anim.push(stepTreasure5); }
  const want = st && st.spots ? st.spots.filter(i => !(st.found || []).includes(i) && TREASURE5[i]) : [];
  const key = want.join(','); if (key === tr5.key) return; tr5.key = key;
  for (const e of tr5.list) tr5.g.remove(e.o); tr5.list = [];
  for (const i of want) {
    const [x, z, y] = TREASURE5[i], o = new THREE.Group(); o.position.set(x, y + 0.75, z);
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 40), tr5.mat); coin.rotation.x = Math.PI / 2; o.add(coin);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 8, 40), tr5.rim); o.add(ring);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.pool.map, color: 0xffd36a, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); halo.scale.set(1.6, 1.6, 1); o.add(halo);
    tr5.g.add(o); tr5.list.push({ i, o, x, z, y, busy: false });
  }
  needs = true;
}
function stepTreasure5(t) {
  if (!tr5 || !tr5.list.length) return;
  for (const e of tr5.list) {
    e.o.rotation.y = t * 0.003; e.o.position.y = e.y + 0.75 + Math.sin(t * 0.004 + e.i) * 0.12;
    // walk into it (same floor) to pick it up
    if (!e.busy && me && !bd && Math.abs(meY - e.y) < 1 && Math.hypot(mePos.x - e.x, mePos.z - e.z) < 1.1 && opts.onTreasure) { e.busy = true; opts.onTreasure(e.i); }
  }
  needs = true;
}
// the chip flies up and bursts into sparkles once the server confirms it
function treasureTaken5(i, okk) {
  if (!tr5) return; const e = tr5.list.find(x => x.i === i); if (!e) return;
  if (!okk) { e.busy = false; return; }
  const t0 = performance.now(), o = e.o; tr5.list.splice(tr5.list.indexOf(e), 1);
  anim.push(function fly(t) { const k = (t - t0) / 900; if (k >= 1) { tr5.g.remove(o); anim.splice(anim.indexOf(fly), 1); return; } o.position.y = e.y + 0.75 + k * 2.2; o.rotation.y += 0.35; o.scale.setScalar(1 + k * 0.6); o.children[2].material.opacity = 0.55 * (1 - k); needs = true; });
}
// you sat on a sofa cushion: a guest sitting there gets up for you
function sofaSit5(sp) { if (C5) for (const a of C5.acts) if (a.kind === 'chill' && Math.hypot(a.x - sp.x, a.z - sp.z) < 0.3 && a.by && a.by !== 'me') { a.by.wait = 0; a.by.act = null; a.by = null; } }
const DRINKS = { soda: { col: 0x3a1c10, name: 'Cola', glass: 'tall' }, mojito: { col: 0x9fe08a, name: 'Virgin mojito', glass: 'tall' }, martini: { col: 0xf2d27a, name: 'Sparkling cider', glass: 'cone' }, cocoa: { col: 0x6a3b1e, name: 'Hot cocoa', glass: 'mug' } };
function orderDrink(k) {
  if (!me) return null; const d = DRINKS[k] || DRINKS.soda;
  if (drink && drink.parent) drink.parent.remove(drink);
  const g = new THREE.Group(); g.position.set(0.6, 0.62, 0.3);
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.35 }), liq = new THREE.MeshStandardMaterial({ color: d.col, roughness: 0.3 });
  if (d.glass === 'cone') { g.add(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.14, 16, 1, true).rotateX(Math.PI), glassM)); const l = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.1, 16).rotateX(Math.PI), liq); l.position.y = 0.02; g.add(l); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 6), glassM); st.position.y = -0.14; g.add(st); }
  else if (d.glass === 'mug') { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.17, 16), new THREE.MeshStandardMaterial({ color: 0xc8202f, roughness: 0.4 })); g.add(m); const l = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), liq); l.rotation.x = -Math.PI / 2; l.position.y = 0.081; g.add(l); const cream = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff })); cream.position.y = 0.1; g.add(cream); }
  else { g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.22, 16, 1, true), glassM)); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.055, 0.16, 16), liq); l.position.y = -0.02; g.add(l); const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), new THREE.MeshStandardMaterial({ color: 0xff4f6a })); straw.position.set(0.02, 0.08, 0); straw.rotation.z = 0.2; g.add(straw); }
  me.add(g); drink = g;
  const t0 = performance.now(); anim.push(function sip(t) { if (drink !== g || !g.parent) return; const k = ((t - t0) % 6000) / 6000; g.rotation.z = k > 0.85 ? Math.sin((k - 0.85) / 0.15 * Math.PI) * 0.5 : 0; g.position.y = 0.62 + (k > 0.85 ? Math.sin((k - 0.85) / 0.15 * Math.PI) * 0.35 : 0); });
  return d.name;
}

/* ---------------- the second story: a gallery around the back and sides, an overlook bridge in front of the water wall,
   and two grand staircases up from the back promenade. Everything up there sits at UP5. ---------------- */
const UP5 = 6.0;
const MEZZ5 = [
  { x0: -48, x1: -12.6, z0: -40, z1: -33.5 },   // back gallery, left (axe throwing)
  { x0: 12.6, x1: 48, z0: -40, z1: -33.5 },     // back gallery, right (archery)
  { x0: -16, x1: 16, z0: -35, z1: -29.5 },      // the overlook bridge in front of the water wall
  { x0: -48, x1: -34, z0: -40, z1: 2 },         // left wing above the poker room: walkway + High Limit salon
  { x0: 34, x1: 48, z0: -40, z1: 2 },
  { x0: 34, x1: 48, z0: 2, z1: 28 },            // VIP overlook along the Turf Club window           // right wing above the slots: walkway + chill rooms
  // landings at the top of each staircase, so walking straight up carries you onto the balcony
  { x0: -31.5, x1: -28.5, z0: -33.5, z1: -30.5 },
  { x0: 28.5, x1: 31.5, z0: -33.5, z1: -30.5 }
];
// stairs run along the front of the back galleries: low end near the middle, high end out by the wings
const STAIRS5 = [
  { x0: -28.5, x1: -17, z0: -33.5, z1: -30.5, lowX: -17, highX: -28.5 },
  { x0: 17, x1: 28.5, z0: -33.5, z1: -30.5, lowX: 17, highX: 28.5 }
];
const inR = (r, x, z) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
function inMezz5(x, z) { if (!G5ON) return false; for (const m of MEZZ5) if (inR(m, x, z)) return true; return false; }
function stairAt5(x, z) { if (!G5ON) return null; for (const s of STAIRS5) if (inR(s, x, z)) return s; return null; }
function stairH5(s, x) { return UP5 * Math.max(0, Math.min(1, Math.abs(x - s.lowX) / Math.abs(s.highX - s.lowX))); }
// the floor height you can stand on at (x, z) coming from height y, or null if there's nothing within a step
function surf5(x, z, y) {
  if (!G5ON) return 0;
  let best = null, bd = 0.75;
  const s = stairAt5(x, z);
  const cands = s ? [stairH5(s, x)] : [0];
  if (inMezz5(x, z)) cands.push(UP5);
  for (const c of cands) { const d = Math.abs(c - y); if (d <= bd) { bd = d; best = c; } }
  return best;
}
const lvl5 = y => (y > UP5 - 0.6 ? 1 : y < 0.6 ? 0 : 's');
function mezz5() {
  const { brass, glass } = mat5(), CH = ceilH();
  const fasciaM = new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.45, metalness: 0.2 });
  const underM = new THREE.MeshStandardMaterial({ color: 0x1b140f, roughness: 0.9 });
  const galC = carpet5('#14263a', '#c8a062', '#24405c');
  const glow = mat5().glow;
  MEZZ5.forEach((m, mi) => {
    // the pieces overlap at the corners; nudge each one a hair so overlapping faces never flicker against each other
    const w = m.x1 - m.x0, d = m.z1 - m.z0, cx = (m.x0 + m.x1) / 2, cz = (m.z0 + m.z1) / 2, e = mi * 0.012;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5 + e, d), underM); slab.position.set(cx, UP5 - 0.27 - e / 2, cz); add(slab);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(w, d), repMat(galC, w, d, 3.0)); top.rotation.x = -Math.PI / 2; top.position.set(cx, UP5 + 0.005 + e, cz); top.receiveShadow = !lite; add(top);
    // downlights on the underside
    for (let x = m.x0 + 2; x < m.x1 - 1; x += 4) for (let z = m.z0 + 1.6; z < m.z1 - 0.8; z += 3.2) inst('dl5', () => new THREE.CircleGeometry(0.16, 16), glow, M4(x, UP5 - 0.53 - e, z, Math.PI / 2), { noShadow: true });
  });
  // open edges: wooden fascia with a brass band and a warm cove line, and a glass rail with a brass handrail on top
  const edges = [
    [-34, -31.5, -33.5, 'x'], [-28.5, -16, -33.5, 'x'], [16, 28.5, -33.5, 'x'], [31.5, 34, -33.5, 'x'],
    [-31.5, -28.5, -30.5, 'x'], [28.5, 31.5, -30.5, 'x'], [-33.5, -30.5, -31.5, 'z'], [-33.5, -30.5, 31.5, 'z'],
    [-16, 16, -29.5, 'x'], [-12.6, 12.6, -35, 'x'], [-33.5, -29.5, -16, 'z'], [-33.5, -29.5, 16, 'z'],
    [-33.5, 2, -34, 'z'], [-33.5, 28, 34, 'z'], [-37, -34, 2, 'x'], [34, 48, 28, 'x'],
    [-40, -35, -12.6, 'z'], [-40, -35, 12.6, 'z']
  ];
  RAIL5.length = 0;
  for (const [a, b, c, ax] of edges) {
    const len = b - a, mid = (a + b) / 2, X = ax === 'x' ? mid : c, Z = ax === 'x' ? c : mid, sx = ax === 'x' ? len : 0.14, sz = ax === 'x' ? 0.14 : len;
    const fas = new THREE.Mesh(new THREE.BoxGeometry(ax === 'x' ? len : 0.3, 0.62, ax === 'x' ? 0.3 : len), fasciaM); fas.position.set(X, UP5 - 0.3, Z); add(fas);
    inst('mz5band', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(X, UP5 - 0.05, Z, 0, 0, 0, ax === 'x' ? len : 0.34, 0.06, ax === 'x' ? 0.34 : len), { noShadow: true });
    inst('mz5cove', () => new THREE.BoxGeometry(1, 1, 1), glow, M4(X, UP5 - 0.62, Z, 0, 0, 0, ax === 'x' ? len : 0.08, 0.04, ax === 'x' ? 0.08 : len), { noShadow: true });
    const gl = new THREE.Mesh(new THREE.BoxGeometry(sx * (ax === 'x' ? 1 : 0.2), 1.0, sz * (ax === 'x' ? 0.2 : 1)), glass); gl.position.set(X, UP5 + 0.55, Z); add(gl);
    inst('mz5rail', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(X, UP5 + 1.08, Z, 0, 0, 0, ax === 'x' ? len : 0.1, 0.07, ax === 'x' ? 0.1 : len), { noShadow: true });
    for (let k = 0; k <= Math.floor(len / 1.6); k++) { const t = a + Math.min(len, k * 1.6); inst('mz5post', () => new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), brass, M4(ax === 'x' ? t : c, UP5 + 0.53, ax === 'x' ? c : t), { noShadow: true }); }
    solids.push({ x: X, z: Z, rx: ax === 'x' ? len / 2 : 0.06, rz: ax === 'x' ? 0.06 : len / 2, lvl: 1 });
    RAIL5.push({ a, b, c, ax });
  }
  // support columns along the front edges (they stand on the main floor and run up through the balcony)
  const colM = T.bright5 ? surfMat5(marblePro5('calacatta', 2), 1, 6, 1, { roughness: 0.3 }) : new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.45, metalness: 0.3 });   // bright floor: polished white marble columns
  for (const [x, z] of [[-34, -33.5], [34, -33.5], [-34, -14.25], [34, -14.25], [-34, 1.6], [34, 1.6], [34, 14.5], [34, 27.4], [-9, -29.5], [9, -29.5], [-9, -35], [9, -35]]) {
    inst('c5', () => new THREE.CylinderGeometry(0.55, 0.6, 1, 32), colM, M4(x, CH / 2, z, 0, 0, 0, 1, CH, 1));
    for (const y of [0.3, UP5 + 0.3, CH - 0.4]) inst('c5cap', () => new RoundedBoxGeometry(1.6, 0.6, 1.6, 3, 0.1), colM, M4(x, y, z));
    inst('c5ring', () => new THREE.TorusGeometry(0.62, 0.04, 8, 32), brass, M4(x, 2.2, z, Math.PI / 2), { noShadow: true });
    inst('c5ring', () => new THREE.TorusGeometry(0.62, 0.04, 8, 32), brass, M4(x, UP5 + 2.2, z, Math.PI / 2), { noShadow: true });
    solids.push({ x, z, rx: 0.75, rz: 0.75, lvl: 2 });
  }
  // the grand staircases: marble treads, a dark stringer, a brass-capped balustrade both sides and a carpet runner
  const mt = marble5(null, true), treadM = new THREE.MeshPhysicalMaterial({ map: mt, roughness: 0.3, clearcoat: 0.4 }), runner = new THREE.MeshStandardMaterial({ color: 0x5a1420, roughness: 0.9 });
  for (const s of STAIRS5) {
    const n = 24, len = Math.abs(s.highX - s.lowX), dir = Math.sign(s.highX - s.lowX), run = len / n, rise = UP5 / n, zc = (s.z0 + s.z1) / 2, wd = s.z1 - s.z0;
    for (let k = 0; k < n; k++) {
      const x = s.lowX + dir * (k + 0.5) * run, y = (k + 1) * rise;
      inst('st5tread', () => new THREE.BoxGeometry(1, 1, 1), treadM, M4(x, y - rise / 2, zc, 0, 0, 0, run + 0.02, rise, wd));
      inst('st5run', () => new THREE.BoxGeometry(1, 1, 1), runner, M4(x, y + 0.01, zc, 0, 0, 0, run + 0.02, 0.02, wd * 0.55), { noShadow: true });
      inst('st5nose', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(x - dir * run / 2, y + 0.012, zc, 0, 0, 0, 0.05, 0.025, wd), { noShadow: true });
    }
    // the solid body under the steps, in the same stone
    const ang = Math.atan2(UP5, len), body = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(len, UP5), 0.35, wd + 0.1), fasciaM);
    body.position.set((s.lowX + s.highX) / 2, UP5 / 2 - 0.2, zc); body.rotation.z = dir > 0 ? ang : -ang; add(body);
    // balustrades
    for (const zz of [s.z0 + 0.05, s.z1 - 0.05]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(len, UP5), 0.08, 0.12), brass); rail.position.set((s.lowX + s.highX) / 2, UP5 / 2 + 1.0, zz); rail.rotation.z = dir > 0 ? ang : -ang; add(rail);
      const gp = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(len, UP5), 0.9, 0.03), glass); gp.position.set((s.lowX + s.highX) / 2, UP5 / 2 + 0.5, zz); gp.rotation.z = dir > 0 ? ang : -ang; add(gp);
      for (let k = 0; k <= 8; k++) { const x = s.lowX + dir * len * k / 8; inst('mz5post', () => new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), brass, M4(x, UP5 * k / 8 + 0.53, zz), { noShadow: true }); }
      // a newel post with a glowing cap at the bottom
      inst('st5newel', () => new RoundedBoxGeometry(0.3, 1.3, 0.3, 2, 0.05), fasciaM, M4(s.lowX, 0.65, zz));
      inst('st5cap', () => new THREE.SphereGeometry(0.16, 16, 12), glow, M4(s.lowX, 1.42, zz), { noShadow: true });
    }
    sign(dir < 0 ? 'UPSTAIRS · HIGH LIMIT · AXES' : 'UPSTAIRS · CHILL ROOMS · ARCHERY', s.lowX + dir * 1.2, 2.6, s.z1 + 0.25, '#e9c98a', 5.2);
  }
  // the underside of the overlook gets a chandelier row, the void behind it shows off the water wall
  // (no extra point lights up here: every light costs every pixel on the Mac; the gallery is lit by the hemisphere, the cove lines and the range lamps)
}
const RAIL5 = [];

// ---------- upstairs wings: the High Limit salon (left) and three private chill rooms (right) ----------
// Each wing is a walkway along the balcony rail (|x| 34..37) with enclosed rooms behind a panelled facade (|x| 37..48).
const WING5 = { rail: 34, face: 37, outer: 48, z0: -33.5, z1: 2, roomTop: 5.2 };
const HL5 = { doors: [[-23.4, -21], [-12.9, -10.5]] };
const CHILL5 = [{ n: 1, z0: -33.5, z1: -21.5 }, { n: 2, z0: -21.5, z1: -10 }, { n: 3, z0: -10, z1: 2 }].map(r => Object.assign(r, { door: [r.z0 + (r.z1 - r.z0) / 2 - 1.2, r.z0 + (r.z1 - r.z0) / 2 + 1.2] }));
function wingShell5(sx, doors, title, sub, col, floorMat) {
  const { brass, glass, glow } = mat5(), CH = ceilH(), W = WING5, Y = UP5, top = Y + W.roomTop, X = sx * W.face, xo = sx * W.outer, xm = (X + xo) / 2, dep = W.outer - W.face;
  const clear = new THREE.MeshPhysicalMaterial({ color: 0xe8f2f4, roughness: 0.02, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide });
  const panel = new THREE.MeshPhysicalMaterial({ color: 0x2a1a10, roughness: 0.4, clearcoat: 0.6 }), dark = new THREE.MeshStandardMaterial({ color: 0x15100c, roughness: 0.7 });
  // room floor (its own carpet, a hair above the balcony carpet) and a ceiling you only see from inside
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(dep, W.z1 - W.z0), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.set(xm, Y + 0.07, (W.z0 + W.z1) / 2); fl.receiveShadow = !lite; add(fl);
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(dep, W.z1 - W.z0), new THREE.MeshStandardMaterial({ color: 0x1c140e, roughness: 0.9 })); cl.rotation.x = Math.PI / 2; cl.position.set(xm, top, (W.z0 + W.z1) / 2); cl.userData.ceil = true; add(cl);
  // the facade toward the casino: walnut piers and tall glass, doorways with brass frames, a solid band above the rooms up to the main ceiling
  const segs = []; let z = W.z0; for (const [a, b] of doors.slice().sort((p, q) => p[0] - q[0])) { segs.push([z, a]); z = b; } segs.push([z, W.z1]);
  for (const [a, b] of segs) {
    const len = b - a, cz = (a + b) / 2; if (len <= 0.05) continue;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, len), panel); base.position.set(X, Y + 0.45, cz); add(base);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.5, len), clear); gl.position.set(X, Y + 2.15, cz); gl.renderOrder = 1; add(gl);
    for (let k = 0; k <= Math.max(1, Math.round(len / 2.6)); k++) { const zz = a + len * k / Math.max(1, Math.round(len / 2.6)); inst('wg5pier', () => new THREE.BoxGeometry(1, 1, 1), panel, M4(X, Y + 1.7, zz, 0, 0, 0, 0.34, 3.4, 0.22)); }
    inst('wg5cap', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(X, Y + 0.92, cz, 0, 0, 0, 0.34, 0.05, len), { noShadow: true });
    solids.push({ x: X, z: cz, rx: 0.2, rz: len / 2, lvl: 1 });
  }
  for (const [a, b] of doors) for (const zz of [a, b]) inst('wg5door', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(X, Y + 1.7, zz, 0, 0, 0, 0.36, 3.4, 0.12), { noShadow: true });
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.4, CH - (Y + 3.4), W.z1 - W.z0), panel); band.position.set(X, (Y + 3.4 + CH) / 2, (W.z0 + W.z1) / 2); add(band);
  inst('wg5lip', () => new THREE.BoxGeometry(1, 1, 1), brass, M4(X + sx * -0.22, Y + 3.42, (W.z0 + W.z1) / 2, 0, 0, 0, 0.06, 0.08, W.z1 - W.z0), { noShadow: true });
  inst('wg5cove', () => new THREE.BoxGeometry(1, 1, 1), glow, M4(X + sx * -0.22, Y + 3.5, (W.z0 + W.z1) / 2, 0, 0, 0, 0.05, 0.04, W.z1 - W.z0), { noShadow: true });
  // the big lit name on the facade, readable from the casino floor and the far balcony
  { const sg = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: signTex(title, col, sub), transparent: true, toneMapped: false, depthWrite: false })); sg.position.set(X - sx * 0.23, Y + 5.6, (W.z0 + W.z1) / 2); sg.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2; add(sg); }
  // end walls: one against the back gallery, one at the front of the wing
  for (const zz of [W.z0, W.z1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(dep, CH - Y, 0.3), panel); e.position.set(xm, Y + (CH - Y) / 2, zz + (zz === W.z0 ? -0.15 : 0.15)); add(e); solids.push({ x: xm, z: zz, rx: dep / 2, rz: 0.2, lvl: 1 }); }
  // wainscot and picture rail inside on the outer wall
  const wain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.0, W.z1 - W.z0), panel); wain.position.set(xo - sx * 0.05, Y + 0.5, (W.z0 + W.z1) / 2); add(wain);
  return { X, xo, xm, top, panel, dark };
}
function pendant5(x, y, z, len) {
  const { brass, glow } = mat5();
  inst('pd5wire', () => new THREE.CylinderGeometry(0.012, 0.012, 1, 4), brass, M4(x, y - len / 2, z, 0, 0, 0, 1, len, 1), { noShadow: true });
  inst('pd5shade', () => new THREE.CylinderGeometry(0.16, 0.42, 0.34, 24, 1, true), brass, M4(x, y - len - 0.17, z), { noShadow: true });
  inst('pd5bulb', () => new THREE.SphereGeometry(0.13, 14, 10), glow, M4(x, y - len - 0.28, z), { noShadow: true });
}
function sofa5(parent, x, y, z, ry, fab, len) {
  // a sofa you can sit on: click it (or walk up and press E) and you take a free cushion
  const so = new THREE.Group(); so.position.set(x, y, z); so.rotation.y = ry; len = len || 3.0;
  so.userData = { kind: 'seat', label: 'SOFA', lvl: y > 1 ? 1 : 0, stand: [Math.sin(ry) * 0.95, Math.cos(ry) * 0.95] }; add(so); picks.push(so); void parent;
  const seat = new THREE.Mesh(new RoundedBoxGeometry(len, 0.45, 1.0, 3, 0.12), fab); seat.position.set(0, 0.48, 0); so.add(seat);
  const back = new THREE.Mesh(new RoundedBoxGeometry(len, 0.85, 0.28, 3, 0.12), fab); back.position.set(0, 0.92, -0.45); so.add(back);
  for (const ax of [-len / 2, len / 2]) { const arm = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.66, 1.0, 3, 0.1), fab); arm.position.set(ax, 0.66, 0); so.add(arm); }
  for (let k = 0; k < Math.round(len / 1.1); k++) { const cu = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.42, 0.14, 2, 0.06), (sofa5.cm = sofa5.cm || [0xc8a062, 0x7a2030, 0xe7dcc6].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })))[k % 3]); cu.position.set(-len / 2 + 0.55 + k * (len - 1.1) / Math.max(1, Math.round(len / 1.1) - 1), 0.88, -0.26); cu.rotation.x = -0.25; so.add(cu); }
  const base = new THREE.Mesh(new THREE.BoxGeometry(len + 0.1, 0.16, 0.9), M.wood); base.position.y = 0.18; so.add(base);
  const sn = Math.abs(Math.sin(ry)) > 0.5; solids.push(sn ? { x, z, rx: 0.6, rz: len / 2 + 0.2, lvl: 1 } : { x, z, rx: len / 2 + 0.2, rz: 0.6, lvl: 1 });
  // where a guest sits on it (world space), facing the way the sofa faces
  const spots = []; for (let k = 0; k < Math.max(2, Math.round(len / 1.1)); k++) { const lx = -len / 2 + 0.6 + k * (len - 1.2) / Math.max(1, Math.round(len / 1.1) - 1), w = new THREE.Vector3(lx, 0, 0.12).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); spots.push({ x: x + w.x, z: z + w.z, face: ry }); }
  so.userData.spots = spots; hoverRing(so, len / 2 + 0.4, 1.0); so.userData.ring.position.z = 0.4;
  return spots;
}
function poolTable5(x, y, z) {
  const { brass } = mat5(), g = new THREE.Group(); g.position.set(x, y, z); add(g);
  const cloth = new THREE.MeshStandardMaterial({ color: 0x1f5a8a, roughness: 0.95 });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 2.5), cloth); bed.position.y = 0.84; g.add(bed);
  for (const [w, d, px, pz] of [[1.56, 0.14, 0, 1.32], [1.56, 0.14, 0, -1.32], [0.14, 2.78, 0.71, 0], [0.14, 2.78, -0.71, 0]]) { const r = new THREE.Mesh(new RoundedBoxGeometry(w, 0.18, d, 2, 0.04), M.wood); r.position.set(px, 0.92, pz); g.add(r); }
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.4, 2.6, 2, 0.05), M.wood); body.position.y = 0.6; g.add(body);
  for (const [px, pz] of [[-0.55, -1.1], [0.55, -1.1], [-0.55, 1.1], [0.55, 1.1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.42, 12), M.wood); l.position.set(px, 0.21, pz); g.add(l); }
  for (const [px, pz] of [[-0.64, -1.24], [0.64, -1.24], [-0.64, 1.24], [0.64, 1.24], [-0.66, 0], [0.66, 0]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 12), M.dark); p.position.set(px, 0.9, pz); g.add(p); }
  // a racked triangle and a few loose balls
  const cols = [0xf2c230, 0x2456c8, 0xd62839, 0x6a2aa0, 0xf07a1a, 0x1f8a4a, 0x8a1a1a, 0x111111, 0xf2c230, 0x2456c8];
  let k = 0; for (let row = 0; row < 4; row++) for (let i = 0; i <= row; i++) { inst('pb5' + (k % 6), () => new THREE.SphereGeometry(0.045, 14, 10), new THREE.MeshStandardMaterial({ color: cols[k % 6], roughness: 0.2 }), M4(x + (i - row / 2) * 0.092, y + 0.935, z - 0.6 - row * 0.08), { noShadow: true }); k++; }
  inst('pbw5', () => new THREE.SphereGeometry(0.045, 14, 10), M.white, M4(x + 0.2, y + 0.935, z + 0.7), { noShadow: true });
  const cue = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 1.45, 8), M.wood); cue.rotation.z = Math.PI / 2; cue.rotation.y = 0.3; cue.position.set(0.15, 0.97, 0.3); g.add(cue);
  pendant5(x, y + WING5.roomTop, z - 0.6, 3.2); pendant5(x, y + WING5.roomTop, z + 0.6, 3.2);
  solids.push({ x, z, rx: 0.8, rz: 1.4, lvl: 1 });
  shadowy(g); mergeStatic(g); return g;
}
function dartBoard5(x, y, z, ry, sx) {
  // a cabinet board on the outer wall; click it to play darts (free, no chips)
  const { brass } = mat5(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.userData = { kind: 'darts', label: 'DARTS', lvl: 1, stand: [-sx * 2.6, 0] }; add(g); picks.push(g);
  const cab = new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.9, 0.14, 3, 0.05), M.wood); cab.position.set(0, 1.85, -0.05); g.add(cab);
  const bd = new THREE.Mesh(new THREE.CircleGeometry(0.62, 64), new THREE.MeshBasicMaterial({ map: boardTex5(), toneMapped: false })); bd.position.set(0, 1.85, 0.04); g.add(bd);
  const oche = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.02, 0.06), brass); oche.position.set(0, 0.04, 2.4); g.add(oche);
  hoverRing(g, 1.2, 1.6); g.userData.ring.position.z = 1.4;
  shadowy(g); return g;
}
function cardTable5(x, y, z, n) {
  // a round card table: sit here to start a private game with friends (room code)
  const { brass } = mat5(), g = new THREE.Group(); g.position.set(x, y, z); g.userData = { kind: 'private', label: 'CHILL ROOM ' + n, lvl: 1, stand: [0, 1.9] }; add(g); picks.push(g);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.07, 48), M.felt); top.position.y = 0.8; g.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.06, 10, 64), M.leather); rim.rotation.x = Math.PI / 2; rim.position.y = 0.83; g.add(rim);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.42, 0.78, 20), M.wood); leg.position.y = 0.39; g.add(leg);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, ch = new THREE.Group(); ch.position.set(Math.sin(a) * 1.45, 0, Math.cos(a) * 1.45); ch.rotation.y = a + Math.PI; g.add(ch);
    const s = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.12, 0.58, 2, 0.05), M.chair); s.position.y = 0.52; ch.add(s);
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.7, 0.1, 2, 0.05), M.chair); b.position.set(0, 0.9, 0.27); ch.add(b);
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), brass); p.position.y = 0.25; ch.add(p); }
  // a deck and a few chips waiting
  for (let k = 0; k < 3; k++) inst('ct5chip' + k, () => new THREE.CylinderGeometry(0.11, 0.11, 0.12, 20), M.chips[k][0], M4(x - 0.3 + k * 0.25, y + 0.9, z + 0.2), { noShadow: true });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.35), M.cardBack); deck.position.set(0.25, 0.87, -0.2); g.add(deck);
  pendant5(x, y + WING5.roomTop, z, 2.6);
  hoverRing(g, 2.0, 2.0);
  solids.push({ x, z, r: 1.15, lvl: 1 });
  shadowy(g); return g;
}
const CHILL_SEATS5 = [], HL_SPOTS5 = [];
function chillRooms5() {
  const sx = 1, fab = [new THREE.MeshStandardMaterial({ color: 0x23404a, roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: 0x4a2330, roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: 0x3a3a22, roughness: 0.85 })];
  const floorM = new THREE.MeshStandardMaterial({ map: floorTexOf((c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = ['#4a3222', '#55392a', '#3f2a1c', '#5a3e2b'][i % 4]; c.fillRect(0, i * h / 16, w, h / 16); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, i * h / 16, w, 2); c.fillRect(((i * 37) % 8) * w / 8, i * h / 16, 2, h / 16); } noise(c, w, h, 5000, 0.05); }, [3, 5]), roughness: 0.55 });
  const S = wingShell5(sx, CHILL5.map(r => r.door), 'CHILL ROOMS', 'Pool · darts · private tables', '#9fe8ff', floorM);
  const { brass, glow } = mat5(), Y = UP5, xo = S.xo;
  CHILL_SEATS5.length = 0;
  CHILL5.forEach((r, i) => {
    const zc = (r.z0 + r.z1) / 2, f = fab[i % fab.length];
    // partition between rooms
    if (i > 0) { const p = new THREE.Mesh(new THREE.BoxGeometry(xo - WING5.face, WING5.roomTop, 0.25), S.panel); p.position.set((xo + WING5.face) / 2, Y + WING5.roomTop / 2, r.z0); add(p); solids.push({ x: (xo + WING5.face) / 2, z: r.z0, rx: (xo - WING5.face) / 2, rz: 0.18, lvl: 1 }); }
    // rug
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 4.4), new THREE.MeshStandardMaterial({ color: [0x2a1f33, 0x1f2a33, 0x332a1f][i % 3], roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(45.0, Y + 0.09, r.z1 - 3.2); add(rug);
    // a TV on the outer wall showing the live Top Players board, an L of sofas and a low table facing it
    const tz = r.z1 - 3.2;
    const fr = new THREE.Mesh(new RoundedBoxGeometry(0.14, 1.75, 3.1, 2, 0.04), M.dark); fr.position.set(xo - 0.1, Y + 2.0, tz); add(fr);
    if (leadScr) { const tv = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 1.33), new THREE.MeshBasicMaterial({ map: leadScr.t, toneMapped: false })); tv.position.set(xo - 0.18, Y + 2.0, tz); tv.rotation.y = -Math.PI / 2; add(tv); }
    const cab = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.55, 2.6, 2, 0.04), M.wood); cab.position.set(xo - 0.3, Y + 0.28, tz); add(cab); solids.push({ x: xo - 0.3, z: tz, rx: 0.3, rz: 1.35, lvl: 1 });
    const g = new THREE.Group(); add(g);
    CHILL_SEATS5.push(...sofa5(g, 43.2, Y, tz, Math.PI / 2, f, 3.0).map(s => Object.assign(s, { room: r.n })));
    CHILL_SEATS5.push(...sofa5(g, 45.2, Y, r.z1 - 0.75, Math.PI, f, 2.4).map(s => Object.assign(s, { room: r.n })));
    const tb = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.36, 1.8, 2, 0.06), new THREE.MeshPhysicalMaterial({ color: 0x2b1c12, roughness: 0.3, clearcoat: 0.7 })); tb.position.set(44.9, Y + 0.18, tz); add(tb); solids.push({ x: 44.9, z: tz, rx: 0.55, rz: 0.95, lvl: 1 });
    inst('ch5cup', () => new THREE.CylinderGeometry(0.05, 0.04, 0.12, 12), M.white, M4(44.8, Y + 0.42, tz + 0.4), { noShadow: true });
    // pool table, darts and the card table
    poolTable5(43.0, Y, r.z0 + 3.3);
    dartBoard5(xo - 0.12, Y, r.z0 + 1.7, -Math.PI / 2, sx);
    cardTable5(40.4, Y, r.z1 - 2.4, r.n);
    // a glowing jukebox in the corner and a tall plant
    const jb = new THREE.Mesh(new RoundedBoxGeometry(0.8, 1.6, 0.55, 3, 0.25), new THREE.MeshStandardMaterial({ color: 0x3a1020, roughness: 0.4 })); jb.position.set(47.4, Y + 0.8, r.z0 + 4.6); jb.rotation.y = -Math.PI / 2; add(jb);
    const jg = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.9, 0.4), new THREE.MeshBasicMaterial({ color: [0xff4fa3, 0x29f0ff, 0xffc94a][i % 3], toneMapped: false })); jg.position.set(47.12, Y + 1.0, r.z0 + 4.6); add(jg);
    solids.push({ x: 47.4, z: r.z0 + 4.6, rx: 0.4, rz: 0.5, lvl: 1 });
    plant5(47.3, Y + 0.9, r.z1 - 0.7, i * 13 + 5); inst('apot', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 }), M4(47.3, Y + 0.55, r.z1 - 0.7, 0, 0, 0, 0.6, 0.8, 0.6)); solids.push({ x: 47.3, z: r.z1 - 0.7, r: 0.5, lvl: 1 });
    pendant5(44.9, Y + WING5.roomTop, tz, 2.4);
    // the room's name over its door, on the walkway side
    sign('CHILL ROOM ' + r.n, WING5.face - 0.24, Y + 3.0, (r.door[0] + r.door[1]) / 2, '#9fe8ff', 2.6, -Math.PI / 2);
    // guests: pool players, a darts player
    CHILL_SEATS5.push({ x: 41.6, z: r.z0 + 3.3, face: Math.PI / 2, stand: true, room: r.n }, { x: 44.4, z: r.z0 + 2.3, face: -Math.PI / 2, stand: true, room: r.n }, { x: 45.4, z: r.z0 + 1.7, face: Math.PI / 2, stand: true, room: r.n });
  });
}
function highLimit5() {
  const sx = -1;
  // one of one: polished black-and-gold marble instead of carpet (the Chill Rooms keep theirs)
  const hlT = canvasTex(512, 512, (g, w, h) => { const n = 4, c = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#0d0b0a' : '#1c1712'; g.fillRect(i * c, j * c, c, c); }
    g.globalAlpha = 0.18; for (let k = 0; k < 40; k++) { g.strokeStyle = k % 3 ? '#e8d6b0' : '#6a5a40'; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (Math.random() - 0.5) * 120; y += (Math.random() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); }
    g.globalAlpha = 1; g.strokeStyle = '#c9a24a'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * c, 0); g.lineTo(i * c, h); g.stroke(); g.beginPath(); g.moveTo(0, i * c); g.lineTo(w, i * c); g.stroke(); } });
  hlT.wrapS = hlT.wrapT = THREE.RepeatWrapping; hlT.repeat.set(2.75, 8.9);
  const floorM = new THREE.MeshPhysicalMaterial({ map: hlT, roughness: 0.16, metalness: 0.1, clearcoat: 0.9, clearcoatRoughness: 0.08 });
  const S = wingShell5(sx, HL5.doors, 'HIGH LIMIT', 'Blinds 2.5K/5K and 5K/10K · luck games', '#ffd66b', floorM);
  const { brass, glow } = mat5(), Y = UP5;
  // velvet ropes along the walkway, a host podium by the first door, chandeliers (glow only, no extra lights)
  const host = new THREE.Mesh(new RoundedBoxGeometry(0.7, 1.15, 1.2, 3, 0.08), M.wood); host.position.set(-35.4, Y + 0.58, -25.2); add(shadowy(host)); solids.push({ x: -35.4, z: -25.2, rx: 0.45, rz: 0.7, lvl: 1 });
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), glow); hl.position.set(-35.4, Y + 1.3, -25.2); add(hl);
  const velvet = new THREE.MeshStandardMaterial({ color: 0x7a0f1c, roughness: 0.7 });
  for (const [a, b] of HL5.doors) for (const zz of [a - 1.4, b + 1.4]) { inst('hl5stan', () => new THREE.CylinderGeometry(0.05, 0.12, 1.0, 12), brass, M4(-35.7, Y + 0.5, zz)); inst('hl5ball', () => new THREE.SphereGeometry(0.08, 12, 8), brass, M4(-35.7, Y + 1.04, zz), { noShadow: true }); }
  for (const [a, b] of HL5.doors) for (const [p, q] of [[a - 1.4, a - 0.3], [b + 0.3, b + 1.4]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, q - p, 8), velvet); r.rotation.x = Math.PI / 2; r.position.set(-35.7, Y + 0.85, (p + q) / 2); add(r); }
  for (const z of [-27.5, -17, -6.5]) {
    const x = -42.5, top = Y + WING5.roomTop;
    for (let r = 0; r < 3; r++) { const rad = 1.3 - r * 0.35, y = top - 0.6 - r * 0.35; const rg = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.035, 8, 48), brass); rg.rotation.x = Math.PI / 2; rg.position.set(x, y, z); add(rg);
      for (let k = 0; k < 16 - r * 4; k++) { const a = k / (16 - r * 4) * Math.PI * 2; inst('hl5cr', () => new THREE.OctahedronGeometry(0.06), glow, M4(x + Math.cos(a) * rad, y - 0.18, z + Math.sin(a) * rad, 0, 0, 0, 1, 2.2, 1), { noShadow: true }); } }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 8), brass); rod.position.set(x, top - 0.3, z); add(rod);
  }
  // art on the outer wall between the tables, and a quiet bar cart
  for (const z of [-22.3, -11.8, -1.2]) { const fr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.5, 2.2), brass); fr.position.set(-47.9, Y + 2.3, z); add(fr); const pc = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.3), new THREE.MeshStandardMaterial({ color: [0x1f3a5a, 0x5a1f2a, 0x2a4a2a][Math.abs(Math.round(z)) % 3], roughness: 0.8 })); pc.position.set(-47.85, Y + 2.3, z); pc.rotation.y = Math.PI / 2; add(pc); }
  // the luck corner between the two tables: a big Money Wheel on the outer wall and three high-limit game cabinets facing it
  if (window.FELT_GAMES && typeof ngSix === 'function') {
    const put = (o, ry, stand) => { o.rotation.y = ry; o.updateMatrixWorld(); o.userData.P = o.matrixWorld.clone(); o.userData.lvl = 1; o.userData.stand = stand; o.userData.label = 'HIGH LIMIT ' + (o.userData.label || ''); };
    put(ngSix({ game: 'six', x: -46.6, z: -17, y: Y, lvl: 1 }), Math.PI / 2, [2.6, 0]);
    [['crash', -44.6, -20.7, 0], ['plinko', -42.4, -20.7, 0], ['keno', -44.6, -13.3, Math.PI], ['scratch', -42.4, -13.3, Math.PI]].forEach(([gm, x, z, ry]) => put(ngCabinet({ game: gm, x, z, y: Y, lvl: 1 }), ry, [0, ry ? -2.0 : 2.0]));
    solids.push({ x: -46.8, z: -17, rx: 0.8, rz: 1.4, lvl: 1 }, { x: -43.5, z: -20.8, rx: 1.9, rz: 0.6, lvl: 1 }, { x: -43.5, z: -13.2, rx: 1.9, rz: 0.6, lvl: 1 });
  }
  hlLux5();
  // spots where guests stand and watch the high-stakes action
  HL5_SPOTS();
}
// the salon's signature pieces: a gold-leaf coffered ceiling and a lit vault case of giant gold chips at the far end
function hlLux5() {
  try {
    const { brass } = mat5(), W = WING5, Y = UP5, top = Y + W.roomTop - 0.02, x0 = -W.outer + 0.1, x1 = -W.face - 0.2, xm = (x0 + x1) / 2, dep = x1 - x0, len = W.z1 - W.z0;
    const leaf = canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#f6d993'); gr.addColorStop(1, '#a87a2c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.globalAlpha = 0.12; for (let k = 0; k < 220; k++) { g.fillStyle = k % 2 ? '#fff6d8' : '#6a4a14'; g.fillRect(Math.random() * w, Math.random() * h, 18 + Math.random() * 30, 18 + Math.random() * 30); } g.globalAlpha = 1;
      g.strokeStyle = '#3a2a12'; g.lineWidth = 22; g.strokeRect(0, 0, w, h); g.strokeStyle = '#e8c878'; g.lineWidth = 5; g.strokeRect(30, 30, w - 60, h - 60); });
    leaf.wrapS = leaf.wrapT = THREE.RepeatWrapping; leaf.repeat.set(3, Math.round(len / 3.6));
    const cl = new THREE.Mesh(new THREE.PlaneGeometry(dep, len), new THREE.MeshStandardMaterial({ map: leaf, emissiveMap: leaf, emissive: 0xffe0a0, emissiveIntensity: 0.32, roughness: 0.35, metalness: 0.5 }));
    cl.rotation.x = Math.PI / 2; cl.position.set(xm, top, (W.z0 + W.z1) / 2); cl.userData.ceil = true; add(cl);
    // the vault case against the far wall: glass box, brass frame, pyramids of giant gold and black chips, lit from inside
    const z = W.z1 - 0.75, cx = xm, cw = Math.min(6, dep - 1.4), g = new THREE.Group(); g.position.set(cx, Y, z); add(g);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.9, 1.0), new THREE.MeshPhysicalMaterial({ color: 0x0c0a09, roughness: 0.2, clearcoat: 1 })); plinth.position.y = 0.45; g.add(plinth);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.1, 1.9, 0.9), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.12, depthWrite: false })); gl.position.y = 1.9; g.add(gl);
    for (const [fx, fy, fw, fh] of [[-cw / 2, 1.9, 0.06, 1.95], [cw / 2, 1.9, 0.06, 1.95], [0, 2.87, cw, 0.06], [0, 0.93, cw, 0.06]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.95), brass); f.position.set(fx, fy, 0); g.add(f); }
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.2, 1.8), new THREE.MeshBasicMaterial({ color: 0x2a1c08, toneMapped: false })); inner.position.set(0, 1.9, -0.43); g.add(inner);
    const goldC = new THREE.MeshStandardMaterial({ color: 0xe2b64a, metalness: 1, roughness: 0.25, emissive: 0x3a2400, emissiveIntensity: 0.4 }), blackC = new THREE.MeshStandardMaterial({ color: 0x141414, metalness: 0.3, roughness: 0.35 });
    const chipG = new THREE.CylinderGeometry(0.22, 0.22, 0.07, 28);
    for (let p = 0; p < 3; p++) { const px = (p - 1) * (cw / 3.2); for (let lay = 0; lay < 4; lay++) for (let c = 0; c <= 3 - lay; c++) { const h = 3 + ((p * 7 + lay * 3 + c) % 5); for (let q = 0; q < h; q++) { const m = new THREE.Mesh(chipG, (q + p) % 3 ? goldC : blackC); m.position.set(px + (c - (3 - lay) / 2) * 0.46, 0.97 + lay * 0.0 + q * 0.072 + lay * 0.55 * 0, -0.15 + lay * 0.12 - 0.2, 0); m.position.z = -0.2 + lay * 0.14; m.position.y = 0.97 + q * 0.072 + (lay ? 0 : 0); g.add(m); } } }
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(cw * 0.7, 0.32), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('HIGH LIMIT  ·  ONE OF ONE', '#f3d58a', 1024, 120) })); plate.position.set(0, 0.6, 0.51); g.add(plate);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(cw - 0.3, 0.05), new THREE.MeshBasicMaterial({ color: 0xffd98a, toneMapped: false })); glow.position.set(0, 2.82, 0.3); glow.rotation.x = Math.PI / 2; g.add(glow);
    solids.push({ x: cx, z, rx: cw / 2 + 0.1, rz: 0.6, lvl: 1 });
  } catch (e) { console.warn('hl lux', e); }
}
function HL5_SPOTS() { HL_SPOTS5.length = 0; for (const z of [-27.5, -6.5]) for (const [dx, dz, f] of [[3.6, 2.6, -2.2], [3.6, -2.6, -0.9]]) HL_SPOTS5.push({ x: -42.5 + dx, z: z + dz, face: f }); }

// ---------- upstairs: axe throwing (left gallery) and archery (right gallery) ----------
function targetTex5(mode) {
  return canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); drawTarget5(g, w / 2, h / 2, w * 0.47, mode); });
}
// shared by the 3D boards and the 2D game: archery = 10 coloured rings, axe = painted rings on end-grain wood
function drawTarget5(g, cx, cy, R, mode) {
  if (mode === 'archery') {
    const cols = ['#f2f0ea', '#f2f0ea', '#1c1c1c', '#1c1c1c', '#2f74c8', '#2f74c8', '#d8342c', '#d8342c', '#f6c63a', '#f6c63a'];
    for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(cx, cy, R * (1 - k / 10), 0, Math.PI * 2); g.fillStyle = cols[k]; g.fill(); g.strokeStyle = k === 2 || k === 3 ? '#777' : '#2228'; g.lineWidth = Math.max(1, R / 160); g.stroke(); }
    g.beginPath(); g.moveTo(cx - R * 0.03, cy); g.lineTo(cx + R * 0.03, cy); g.moveTo(cx, cy - R * 0.03); g.lineTo(cx, cy + R * 0.03); g.strokeStyle = '#333'; g.stroke();
  } else {
    const gr = g.createRadialGradient(cx, cy, R * 0.1, cx, cy, R); gr.addColorStop(0, '#d6b07a'); gr.addColorStop(1, '#a57a45'); g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(90,55,20,.35)'; for (let k = 1; k < 24; k++) { g.lineWidth = 1 + (k % 3); g.beginPath(); g.arc(cx + Math.sin(k) * 3, cy + Math.cos(k) * 3, R * k / 24, 0, Math.PI * 2); g.stroke(); }
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + 0.3; g.strokeStyle = 'rgba(60,35,10,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * 0.3, cy + Math.sin(a) * R * 0.3); g.lineTo(cx + Math.cos(a + 0.05) * R * 0.95, cy + Math.sin(a + 0.05) * R * 0.95); g.stroke(); }
    for (const [r, c] of [[0.8, '#1d1d1d'], [0.6, '#c8202f'], [0.4, '#1d1d1d'], [0.2, '#2f74c8']]) { g.beginPath(); g.arc(cx, cy, R * r, 0, Math.PI * 2); g.strokeStyle = c; g.lineWidth = R * 0.035; g.stroke(); }
    g.beginPath(); g.arc(cx, cy, R * 0.12, 0, Math.PI * 2); g.fillStyle = '#2f74c8'; g.fill();
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.strokeStyle = '#3a2412'; g.lineWidth = R * 0.05; g.stroke();
  }
}
if (typeof window !== 'undefined') window.FELT_TARGET = drawTarget5;
function range5(mode) {
  const { brass } = mat5(), xs = mode === 'axe' ? [-41, -31.5] : [31.5, 41], cx = (xs[0] + xs[1]) / 2, Z = WALL_Z + 0.25;
  const g = new THREE.Group(); g.position.set(cx, UP5, Z); g.userData = { kind: mode, label: mode === 'axe' ? 'AXE THROWING' : 'ARCHERY', lvl: 1 }; add(g); picks.push(g);
  const tex = targetTex5(mode), metal = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.5, metalness: 0.7 });
  const plank = floorTexOf((c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#6b4a2c', '#5e3f24', '#73502f', '#664628'][i % 4]; c.fillRect(i * w / 8, 0, w / 8, h); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(i * w / 8, 0, 2, h); } noise(c, w, h, 4000, 0.06); });
  for (const x of xs) {
    const lx = x - cx;
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.2), repMat(plank, 3.6, 4.2, 2.2)); lane.rotation.x = -Math.PI / 2; lane.position.set(lx, 0.02, 2.1); g.add(lane);
    const line = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.02, 0.08), mode === 'axe' ? new THREE.MeshBasicMaterial({ color: 0xc8202f }) : brass); line.position.set(lx, 0.03, 4.4); g.add(line);
    if (mode === 'axe') {
      const back = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.4, 0.2), new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 0.9 })); back.position.set(lx, 1.9, 0.05); g.add(back);
      for (let k = 0; k < 5; k++) { const pl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.62, 0.05), new THREE.MeshStandardMaterial({ color: k % 2 ? 0x6a4a2c : 0x5c3f24, roughness: 0.9 })); pl.position.set(lx, 0.55 + k * 0.66, 0.18); g.add(pl); }
      const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.16, 48), new THREE.MeshStandardMaterial({ color: 0x8a5e32, roughness: 0.8 })); bd.rotation.x = Math.PI / 2; bd.position.set(lx, 1.75, 0.3); g.add(bd);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.88, 64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(lx, 1.75, 0.39); g.add(face);
      // a couple of axes stuck in the board
      for (const [ax, ay, rz] of [[0.25, 1.95, 0.5], [-0.35, 1.5, -0.3]]) { const hd = new THREE.Group(); hd.position.set(lx + ax, ay, 0.4); hd.rotation.z = rz; g.add(hd);
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.75, 8), new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.7 })); handle.rotation.x = Math.PI / 2; handle.position.z = 0.4; hd.add(handle);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.03), new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.9, roughness: 0.25 })); blade.position.set(0, 0.05, 0.05); hd.add(blade); }
      // cage: black posts and mesh between the lanes
      for (const sx of [-1.85, 1.85]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.4, 0.1), metal); post.position.set(lx + sx, 1.7, 4.2); g.add(post);
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), new THREE.MeshStandardMaterial({ color: 0x15171a, transparent: true, opacity: 0.45, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.6 })); mesh.rotation.y = Math.PI / 2; mesh.position.set(lx + sx, 1.7, 2.1); g.add(mesh);
        const top = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 4.3), metal); top.position.set(lx + sx, 3.35, 2.1); g.add(top);
        solids.push({ x: cx + lx + sx, z: Z + 2.1, rx: 0.08, rz: 2.15, lvl: 1 });
      }
    } else {
      // a straw boss on an easel with the target face
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.45, 40), new THREE.MeshStandardMaterial({ color: 0xc9a35a, roughness: 1 })); boss.rotation.x = Math.PI / 2; boss.position.set(lx, 1.55, 1.0); boss.rotation.z = 0; g.add(boss);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.75, 64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(lx, 1.55, 1.24); g.add(face);
      for (const sx of [-0.6, 0.6]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 0.08), new THREE.MeshStandardMaterial({ color: 0x6b4a2c })); leg.position.set(lx + sx, 1.2, 1.05); leg.rotation.x = -0.12; g.add(leg); }
      const leg3 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.08), new THREE.MeshStandardMaterial({ color: 0x6b4a2c })); leg3.position.set(lx, 1.1, 0.5); leg3.rotation.x = 0.35; g.add(leg3);
      for (const [ax, ay] of [[0.12, 1.62], [-0.2, 1.4], [0.3, 1.3]]) { const ar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.7, 6), new THREE.MeshStandardMaterial({ color: 0x2a2a2a })); ar.rotation.x = Math.PI / 2; ar.position.set(lx + ax, ay, 1.55); g.add(ar);
        const fl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.12), new THREE.MeshStandardMaterial({ color: 0xd8342c })); fl.position.set(lx + ax, ay, 1.85); g.add(fl); }
      // hay bales either side and a bow rack by the line
      for (const sx of [-1.6, 1.6]) { const hay = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.55, 1.4, 2, 0.08), new THREE.MeshStandardMaterial({ color: 0xc9a35a, roughness: 1 })); hay.position.set(lx + sx, 0.28, 0.9); g.add(hay); }
      solids.push({ x: cx + lx, z: Z + 1.0, rx: 1.9, rz: 0.9, lvl: 1 });
    }
  }
  // one lamp washes both lanes
  if (!lite) { const lamp = new THREE.SpotLight(0xffe2b0, 110, 16, 0.75, 0.55, 1.5); lamp.position.set(cx, UP5 + 4.6, Z + 5.2); lamp.target.position.set(cx, UP5 + 1.4, Z); scene.add(lamp, lamp.target); }
  sign(mode === 'axe' ? 'AXE THROWING' : 'ARCHERY', cx, UP5 + 4.6, Z + 0.1, mode === 'axe' ? '#ff9a6b' : '#7fe0d6', 4.4);
  hoverRing(g, 4.5, 1.6);
  shadowy(g); return g;
}
// the overlook: high tables and stools along the bridge rail, a pair of potted palms, a telescope-style viewer
function overlook5() {
  const { brass } = mat5(), wood = M.wood;
  for (const x of [-12.5, -4.5, 4.5, 12.5]) {
    inst('ol5top', () => new THREE.CylinderGeometry(0.55, 0.55, 0.06, 28), wood, M4(x, UP5 + 1.08, -30.4));
    inst('ol5leg', () => new THREE.CylinderGeometry(0.05, 0.05, 1.05, 10), brass, M4(x, UP5 + 0.53, -30.4), { noShadow: true });
    inst('ol5base', () => new THREE.CylinderGeometry(0.3, 0.3, 0.04, 20), brass, M4(x, UP5 + 0.02, -30.4), { noShadow: true });
    for (const dx of [-0.85, 0.85]) { inst('ol5stool', () => new THREE.CylinderGeometry(0.24, 0.22, 0.1, 20), M.leather, M4(x + dx, UP5 + 0.78, -30.6)); inst('ol5sleg', () => new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), brass, M4(x + dx, UP5 + 0.38, -30.6), { noShadow: true }); }
    solids.push({ x, z: -30.4, r: 1.15, lvl: 1 });
  }
  const pot = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.35, metalness: 0.3 }), leaf = new THREE.MeshStandardMaterial({ color: 0x2f6e45, roughness: 0.8 });
  for (const [x, z] of [[-15, -34], [15, -34], [-46, -38.6], [46, -38.6], [-20, -38.6], [20, -38.6]]) {
    inst('apot', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(x, UP5 + 0.55, z));
    plant5(x, UP5 + 1.0, z, x * 7 + z);
    solids.push({ x, z, rx: 0.8, rz: 0.8, lvl: 1 });
  }
  // framed art along the wings and benches to sit and look down on the floor
  const artCols = ['#2b4a6b', '#6b2b3a', '#2b6b55', '#6b5a2b', '#3a2b6b'];
  let k = 0;
  for (const sx of [-1, 1]) for (const z of [-30, -22, -10, -2]) {
    const x = sx * (WALL_X - 0.12), c = artCols[k++ % artCols.length];
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 2.8), brass); fr.position.set(x, UP5 + 2.4, z); add(fr);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshStandardMaterial({ map: canvasTex(256, 180, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c); gr.addColorStop(1, '#111'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(233,201,138,${0.2 + Math.random() * 0.4})`; g.lineWidth = 2 + Math.random() * 5; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 0, Math.PI * (0.5 + Math.random())); g.stroke(); } }), roughness: 0.7 }));
    art.position.set(x - sx * 0.05, UP5 + 2.4, z); art.rotation.y = -sx * Math.PI / 2; add(art);
    if (z === -22 || z === -2) { inst('bn5', () => new RoundedBoxGeometry(0.7, 0.45, 2.2, 2, 0.08), M.leather, M4(sx * (WALL_X - 2.6), UP5 + 0.45, z)); solids.push({ x: sx * (WALL_X - 2.6), z, rx: 0.45, rz: 1.2, lvl: 1 }); }
  }
}

// ---------- main-floor dressing: wall sconces, jackpot boards over the slot pods, art, velvet ropes ----------
function decor5() {
  const { brass, glow } = mat5();
  const shade = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffd9a0, emissiveIntensity: 1.4, roughness: 0.6 });
  // sconces every few metres along the walls at head height (two per bay, between the columns)
  const sc = (x, z, ry) => {
    inst('sc5plate', () => new RoundedBoxGeometry(0.34, 0.6, 0.06, 2, 0.02), brass, M4(x, 3.0, z, 0, ry, 0));
    inst('sc5arm', () => new THREE.CylinderGeometry(0.025, 0.025, 0.35, 8), brass, M4(x + Math.sin(ry) * 0.18, 3.0, z + Math.cos(ry) * 0.18, Math.PI / 2, ry, 0), { noShadow: true });
    inst('sc5shade', () => new THREE.CylinderGeometry(0.12, 0.2, 0.32, 18, 1, true), shade, M4(x + Math.sin(ry) * 0.36, 3.22, z + Math.cos(ry) * 0.36, 0, ry, 0), { noShadow: true });
  };
  for (let z = -27; z <= 33; z += 6) { if (z > -31 && z < 3) { sc(-WALL_X + 0.08, z, Math.PI / 2); } if ((z < WIN5.z0 - 0.5 || z > WIN5.z1 + 0.5) && (z < -17 || z > -7)) sc(WALL_X - 0.08, z, -Math.PI / 2); if (z > 3) sc(-WALL_X + 0.08, z, Math.PI / 2); }
  for (const x of [-42, -30, -18, 18, 30, 42]) sc(x, FRONT_Z + 0.02, Math.PI);
  // progressive jackpot boards over each slot pod: a lit two-sided sign whose number keeps climbing
  const boards = [];
  [[30.5, -21, 'FELT 777'], [41.5, -21, 'DIAMOND'], [30.5, -7, 'LUCKY 7s'], [41.5, 6.5, 'GOLD RUSH']].forEach(([x, z, nm], i) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 160; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const b = { c, t, nm, v: 25000 + i * 13750 + Math.floor(Math.random() * 4000), col: ['#ff4f6b', '#7fe0d6', '#ffd66b', '#b38cff'][i] }; boards.push(b);
    for (const ry of [Math.PI / 2, -Math.PI / 2]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.06), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(x + (ry > 0 ? 0.11 : -0.11), 4.3, z); f.rotation.y = ry; add(f); }
    const box = new THREE.Mesh(new RoundedBoxGeometry(0.2, 1.25, 3.6, 2, 0.05), M.wood); box.position.set(x, 4.3, z); add(box);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 10), brass); pole.position.set(x, 3.0, z); add(pole);
  });
  const drawB = b => { const g = b.c.getContext('2d'), w = b.c.width, h = b.c.height; g.fillStyle = '#07080c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = b.col; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = b.col; g.font = '800 34px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.nm + ' · JACKPOT', w / 2, 44);
    g.fillStyle = '#fff3c8'; g.font = '800 64px Inter, Arial'; g.shadowColor = b.col; g.shadowBlur = 16; g.fillText(b.v.toLocaleString('en-US'), w / 2, 108); g.shadowBlur = 0; b.t.needsUpdate = true; };
  boards.forEach(drawB);
  let lastB = 0; anim.push(t => { if (t - lastB < 1600) return; lastB = t; boards.forEach(b => { b.v += 3 + Math.floor(Math.random() * 40); drawB(b); }); });
  // framed art on the right wall under the wing, beside the slot pods
  const artCols = ['#3a2350', '#1f3b5a', '#5a2a1f'];
  [-25, -3].forEach((z, k) => {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.1, 3.0), brass); fr.position.set(WALL_X - 0.1, 3.4, z); add(fr);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.9), new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasTex(320, 220, (g, w, h) => { const gr = g.createRadialGradient(w * 0.4, h * 0.4, 10, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#e9c98a'); gr.addColorStop(0.35, artCols[k]); gr.addColorStop(1, '#0b0b10'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { g.strokeStyle = `rgba(255,236,200,${0.1 + Math.random() * 0.3})`; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); g.moveTo(Math.random() * w, Math.random() * h); g.bezierCurveTo(Math.random() * w, Math.random() * h, Math.random() * w, Math.random() * h, Math.random() * w, Math.random() * h); g.stroke(); } }) }));
    art.position.set(WALL_X - 0.15, 3.4, z); art.rotation.y = -Math.PI / 2; add(art);
  });
  // velvet ropes at the poker room door and in front of the Grand Wheel
  const velvet = new THREE.MeshStandardMaterial({ color: 0x7a1020, roughness: 0.7 });
  const rope = (pts) => { for (let i = 0; i < pts.length; i++) { const [x, z] = pts[i]; inst('vr5post', () => new THREE.CylinderGeometry(0.05, 0.07, 1.0, 12), brass, M4(x, 0.5, z), { noShadow: true }); inst('vr5base', () => new THREE.CylinderGeometry(0.2, 0.22, 0.05, 18), brass, M4(x, 0.03, z), { noShadow: true }); inst('vr5top', () => new THREE.SphereGeometry(0.08, 12, 8), brass, M4(x, 1.02, z), { noShadow: true });
      if (i) { const [px, pz] = pts[i - 1], mx = (x + px) / 2, mz = (z + pz) / 2, L = Math.hypot(x - px, z - pz); const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(px, 0.92, pz), new THREE.Vector3(mx, 0.6, mz), new THREE.Vector3(x, 0.92, z)); const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.035, 6, false), velvet); add(m); void L; } } };
  rope([[-24.3, -15.2], [-21.5, -15.2]]); rope([[-24.3, -4.8], [-21.5, -4.8]]);
for (const z of [-15.2, -4.8]) solids.push({ x: -22.9, z, rx: 1.45, rz: 0.12 });
}

// for tests: flood both floors' walk grids from the doors / the bridge and count what you can't get to
function navReach5() {
  const out = {};
  for (const [lv, sx, sz] of [[0, 0, 30], [1, 0, -31.5]]) {
    const N = navBuild(lv), seen = new Uint8Array(N.nx * N.nz), [i0, j0] = navCell(sx, sz); let st = navNearestIn(N, i0, j0), n = 0, tot = 0;
    if (lv === 0) NAV = N;
    const q = st ? [st[1] * N.nx + st[0]] : []; if (st) seen[q[0]] = 1;
    while (q.length) { const c = q.pop(); n++; const ci = c % N.nx, cj = (c / N.nx) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = ci + a, jj = cj + b; if (ii < 0 || jj < 0 || ii >= N.nx || jj >= N.nz) continue; const k = jj * N.nx + ii; if (N.free[k] && !seen[k]) { seen[k] = 1; q.push(k); } } }
    const isl = []; for (let k = 0; k < N.free.length; k++) if (N.free[k]) { tot++; if (!seen[k]) isl.push([+(N.x0 + (k % N.nx + 0.5) * N.cs).toFixed(1), +(N.z0 + (((k / N.nx) | 0) + 0.5) * N.cs).toFixed(1)]); }
    if (!lv) window.__navCut = isl;
    out[lv ? 'up' : 'floor'] = { free: tot, reach: n, cut: isl.length, sample: isl.slice(0, 8) };
  }
  NAV1 = null; NAV = null; return out;
}
function navNearestIn(N, i, j) { if (N.free[j * N.nx + i]) return [i, j]; for (let r = 1; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < N.nx && b < N.nz && N.free[b * N.nx + a]) return [a, b]; } return null; }

/* ---------- the pit boss (Dec 17 spec: living casino): strolls the Table Games aisle, stops to watch each game ---------- */
function pitBoss5() {
  const a = avatar({ body: 'b_tux' }, { seed: 'pitboss' }); a.scale.setScalar(1.02); add(a); a.userData.dyn = true;
  const stops = [[-35.7, -6, Math.PI / 2], [-35.7, -14, -Math.PI / 2], [-35.7, -22, Math.PI / 2], [-35.7, -14, Math.PI / 2]];   // face a table at each stop
  const S = { i: 0, wait: 2500, x: stops[0][0], z: stops[0][1] }; a.position.set(S.x, 0, S.z); rigSet(a, 'look');
  let last = performance.now();
  anim.push(t => {
    const dt = Math.min(100, t - last); last = t; const [tx, tz, face] = stops[S.i];
    if (S.wait > 0) { S.wait -= dt; a.rotation.y += ((face - a.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * 0.05; if (S.wait <= 0) S.i = (S.i + 1) % stops.length; return; }
    const dx = tx - S.x, dz = tz - S.z, d = Math.hypot(dx, dz), sp = 0.0011 * dt;
    if (d < sp) { S.x = tx; S.z = tz; S.wait = 3500 + Math.random() * 3000; rigSet(a, 'look'); }
    else { S.x += dx / d * sp; S.z += dz / d * sp; a.rotation.y = Math.atan2(dx, dz); }
    a.position.set(S.x, 0, S.z);
  });
}

// ---------- Christmas dressing (5.35): garlands with lights along the balconies, the arches and the doors, wreaths on the columns ----------
function xmasDecor5() {
  try {
    const leaf = new THREE.MeshStandardMaterial({ color: 0x1f4a2a, roughness: 0.85 }), leaf2 = new THREE.MeshStandardMaterial({ color: 0x163a20, roughness: 0.9 });
    const bow = new THREE.MeshStandardMaterial({ color: 0xb3121f, roughness: 0.45, metalness: 0.1 });
    const swagG = new THREE.Group(), bulbs = [], CH = ceilH();
    const tube = (pts, rad, m) => { const c = new THREE.CatmullRomCurve3(pts); const me = new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(8, pts.length * 4), rad, 6, false), m); swagG.add(me); return c; };
    // a run of swags from a to b at height y: each span sags in the middle, with a bulb every half metre and a bow at each hang point
    const run = (ax, az, bx, bz, y, span) => {
      const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / (span || 4)));
      for (let k = 0; k < n; k++) {
        const pts = []; for (let j = 0; j <= 8; j++) { const u = (k + j / 8) / n, sag = Math.sin(j / 8 * Math.PI) * 0.5; pts.push(new THREE.Vector3(ax + (bx - ax) * u, y - sag, az + (bz - az) * u)); }
        const c = tube(pts, 0.11, k % 2 ? leaf : leaf2), m = Math.round(L / n / 0.5);
        for (let j = 1; j < m; j++) bulbs.push(c.getPoint(j / m).add(new THREE.Vector3(0, -0.1, 0)));
        const hp = pts[0]; const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bow); b.position.copy(hp); swagG.add(b);
      }
    };
    const Y = UP5 - 0.45;
    run(-33.7, -29, -33.7, 2, Y); run(33.7, -29, 33.7, 28, Y); run(-16, -29.2, 16, -29.2, Y);
    run(-14, FRONT_Z - 0.45, 14, FRONT_Z - 0.45, 6.6, 3.5);
    // along every section archway's curve
    for (const [x, z, ry, span] of ARCH5) {
      const r = span / 2 + 0.38, pts = []; for (let j = 0; j <= 24; j++) { const a = j / 24 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * r, 4.6 + Math.sin(a) * r, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry).add(new THREE.Vector3(x, 0, z))); }
      const c = tube(pts, 0.14, leaf); for (let j = 1; j < 26; j++) bulbs.push(c.getPoint(j / 26));
    }
    add(swagG); mergeStatic(swagG);
    // the lights: four colours split over two sets that twinkle in turn
    const cols = [0xffd27a, 0xff3b3b, 0x3ddc84, 0xfff3d6], geo = new THREE.SphereGeometry(0.075, 8, 6);
    const sets = [0, 1].map(() => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), Math.ceil(bulbs.length / 2) + 1); m.count = 0; m.frustumCulled = false; add(m); return m; });
    bulbs.forEach((p, i) => { const m = sets[i % 2]; m.setMatrixAt(m.count, M4(p.x, p.y, p.z)); m.setColorAt(m.count, new THREE.Color(cols[(i >> 1) % 4])); m.count++; });
    for (const m of sets) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    anim.push(t => { const ph = Math.floor(t / 900) % 2; sets[0].material.color.setScalar(ph ? 1 : 0.45); sets[1].material.color.setScalar(ph ? 0.45 : 1); });
    // wreaths on the room's columns, facing the floor
    const ring = new THREE.TorusGeometry(0.42, 0.13, 8, 20), knot = new THREE.SphereGeometry(0.11, 8, 6), W = WALL_X;
    const spots = []; for (const z of [-6, 6, 18, 30]) spots.push([-W + 0.9, z, 1], [W - 0.9, z, -1]);
    for (const [x, z] of [[LOOP.x0 - 0.9, LOOP.z1 + 0.9], [LOOP.x1 + 0.9, LOOP.z1 + 0.9]]) spots.push([x, z, 0]);
    for (const [x, z, sd] of spots) {
      if (Math.abs(x) > 40 && z < 2) continue;
      const fx = sd ? x + sd * 0.62 : x, fz = sd ? z : z + 0.62, ry = sd ? sd * Math.PI / 2 : 0;
      inst('xwr5', () => ring, leaf, M4(fx, 4.0, fz, 0, ry, 0), { noShadow: true });
      inst('xwb5', () => knot, bow, M4(fx, 3.62, fz + (sd ? 0 : 0.08)), { noShadow: true });
    }
    void CH;
  } catch (e) { console.warn('xmasDecor5', e); }
}

// ---------- zones (5.37): each feature area sits on its own bordered rug with brass corner posts, so nothing floats loose on the carpet ----------
const ZONES5 = [
  [-19.4, -9.6, 7.4, 20.6, '#1a2b22', '#c99a52'],   // Chess Lounge (with the Give Me Money board)
  [10.6, 16.9, 27.4, 31.6, '#14261b', '#3ddc84']    // Race Book terminals by the doors (Money Row moved to the Grand Promenade; Blast Off has its own lit launch floor)
];
function zones5() {
  try {
    const { brass } = mat5();
    for (const [x0, x1, z0, z1, base, edge] of ZONES5) { if (FRONT_Z > 80 && x0 === 10.6) continue;   // the Race Book moved into the Sportsbook
      const w = x1 - x0, d = z1 - z0, px = 64;
      const t = canvasTex(Math.round(w * px / 2), Math.round(d * px / 2), (g, W, H) => {
        g.fillStyle = base; g.fillRect(0, 0, W, H);
        for (let i = 0; i < W * H / 60; i++) { g.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.035 + ')'; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
        g.strokeStyle = edge; g.lineWidth = 6; g.strokeRect(5, 5, W - 10, H - 10); g.globalAlpha = 0.45; g.lineWidth = 2; g.strokeRect(16, 16, W - 32, H - 32); g.globalAlpha = 1;
      });
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
      rug.rotation.x = -Math.PI / 2; rug.position.set((x0 + x1) / 2, 0.016, (z0 + z1) / 2); rug.receiveShadow = !lite; rug.renderOrder = 1; add(rug);
      for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
        inst('zn5post', () => new THREE.CylinderGeometry(0.06, 0.08, 1.0, 12), brass, M4(cx, 0.5, cz), { noShadow: true });
        inst('zn5base', () => new THREE.CylinderGeometry(0.2, 0.22, 0.05, 18), brass, M4(cx, 0.03, cz), { noShadow: true });
        inst('zn5top', () => new THREE.SphereGeometry(0.09, 12, 8), brass, M4(cx, 1.03, cz), { noShadow: true });
      }
    }
  } catch (e) { console.warn('zones5', e); }
}

// ---------- the entrance hall (5.40): the floor grew 12 m toward the doors; a botanical garden bed on each side of the marble walk, the way the big Vegas resorts greet you ----------
/* ---------------- the Grand Promenade (the big update): a new front hall between the doors and the casino floor ----------------
   You walk in past the gardens to a dancing fountain, with the Chip Bank's columned front straight ahead,
   the Trading Exchange on the left and the Sportsbook on the right. Aisles either side of the bank lead on to the floor. */
const PROM5 = { bank: { x: 0, z: 59, w: 26, d: 20, h: 10 }, ex: { x: -36, z: 63, w: 28, d: 24, h: 9.5 }, sb: { x: 35.5, z: 64, w: 30, d: 25, h: 10.5 }, fountain: { x: 0, z: 76.6, r: 3.4 } };
function grandHall5() {
  if (typeof bankHall5 !== 'function' || FRONT_Z < 80) return;
  try {
    const P = PROM5, { brass } = mat5();
    exchangeRoom5({ x: P.ex.x, z: P.ex.z, ry: Math.PI / 2, w: P.ex.w, d: P.ex.d, h: P.ex.h, shell: true });
    sportsRoom5({ x: P.sb.x, z: P.sb.z, ry: -Math.PI / 2, w: P.sb.w, d: P.sb.d, h: P.sb.h, shell: true });
    bankHall5({ x: P.bank.x, z: P.bank.z, ry: 0, w: P.bank.w, d: P.bank.d, h: P.bank.h, shell: true });
    const label = (txt, col, w, h, sub) => new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(txt, col, 1024, Math.round(1024 * h / w), sub) });
    // a lit marquee over a room's door, on the outside: (x, z) = door centre, ry = which way the door faces
    const marquee = (x, z, ry, txt, col, sub) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.7), label(txt, col, 9, 1.7, sub)); sg.position.set(0, 6.1, 0.22); g.add(sg);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(9.3, 2.0, 0.14), brass); fr.position.set(0, 6.1, 0.12); g.add(fr);
      for (const sx of [-1, 1]) { const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 4.6, 20), brass); pil.position.set(sx * 3.3, 2.3, 0.35); g.add(pil); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffe2a8, toneMapped: false })); lamp.position.set(sx * 3.3, 4.85, 0.35); g.add(lamp); }
      const c = Math.cos(ry), s = Math.sin(ry); for (const sx of [-1, 1]) solids.push({ x: x + sx * 3.3 * c + 0.35 * s, z: z - sx * 3.3 * s + 0.35 * c, r: 0.36 });
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), new THREE.MeshStandardMaterial({ color: col === '#7fe0a8' ? 0x0f2a1c : 0x10182a, roughness: 0.9 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.014, 1.8); g.add(rug);
    };
    marquee(P.ex.x + P.ex.d / 2, P.ex.z, Math.PI / 2, 'TRADING EXCHANGE', '#7fe0a8', 'stocks  \u00B7  live markets');
    marquee(P.sb.x - P.sb.d / 2, P.sb.z, -Math.PI / 2, 'SPORTSBOOK', '#8fb8ff', 'every game  \u00B7  live odds');
    // the Chip Bank: a temple front of tall columns, a pediment and a gold name, facing the doors
    const B = P.bank, fz = B.z + B.d / 2, marble = new THREE.MeshPhysicalMaterial({ color: 0xece5d6, roughness: 0.3, clearcoat: 0.5 });
    const colH = 9.2, nC = 8, span = B.w - 1.6;
    for (let k = 0; k < nC; k++) { if (k === 3 || k === 4) continue; const x = -span / 2 + k * span / (nC - 1);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, colH, 24), marble); shaft.position.set(x, colH / 2 + 0.3, fz + 2.2); add(shadowy(shaft));
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 1.5), marble); base.position.set(x, 0.15, fz + 2.2); add(base);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 1.5), brass); cap.position.set(x, colH + 0.45, fz + 2.2); add(cap);
      solids.push({ x, z: fz + 2.2, rx: 0.8, rz: 0.8 }); }
    const ent = new THREE.Mesh(new THREE.BoxGeometry(B.w + 0.8, 1.0, 3.2), marble); ent.position.set(0, colH + 1.1, fz + 1.6); add(ent);
    const name = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.0), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, map: canvasTex(1400, 100, (g, W, H) => { g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 74px "Cormorant Garamond", Georgia, serif'; g.shadowColor = '#ffcf6a'; g.shadowBlur = 18; g.fillStyle = '#f6d27a'; g.fillText('F E L T   C H I P   B A N K', W / 2, H / 2 + 4); }) }));
    name.position.set(0, colH + 1.1, fz + 3.22); add(name);
    const tri = new THREE.Shape(); tri.moveTo(-(B.w + 0.8) / 2, 0); tri.lineTo((B.w + 0.8) / 2, 0); tri.lineTo(0, 3.0); tri.lineTo(-(B.w + 0.8) / 2, 0);
    const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 3.2, bevelEnabled: false }), marble); ped.position.set(0, colH + 1.6, fz); add(ped);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.16, 40), [new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.8, roughness: 0.3 }), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9ae4c'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.strokeStyle = '#8a6420'; g.lineWidth = 10; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 8, k * Math.PI / 4, k * Math.PI / 4 + 0.3); g.stroke(); } g.beginPath(); g.arc(w / 2, h / 2, w * 0.32, 0, 7); g.lineWidth = 4; g.stroke(); g.fillStyle = '#5a3e10'; g.font = '900 110px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(w, 0); g.scale(-1, 1); g.fillText('F', w / 2, h / 2 + 6); }) }), brass]); disc.rotation.x = Math.PI / 2; disc.position.set(0, colH + 2.6, fz + 3.25); add(disc);
    const rate = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.2), label('YOUR CHIPS GROW HERE', '#f6d27a', 5.4, 1.2, 'deposit  \u00B7  earn interest  \u00B7  withdraw any time')); rate.position.set(0, 5.6, fz + 0.2); add(rate);
    for (let k = 0; k < 3; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(B.w + 1.6 - k * 0.8, 0.02, 4.2 - k * 1.1), marble); st.position.set(0, 0.01 + k * 0.012, fz + 2.2); add(st); }
    // the dancing fountain in front of the bank
    const F = P.fountain, pool = new THREE.Group(); pool.position.set(F.x, 0, F.z); add(pool);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(F.r, 0.22, 12, 80), marble); rim.rotation.x = Math.PI / 2; rim.position.y = 0.55; pool.add(rim);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(F.r, F.r + 0.1, 0.55, 80, 1, true), marble); wall.position.y = 0.275; pool.add(wall);
    const water = new THREE.Mesh(new THREE.CircleGeometry(F.r - 0.05, 64), new THREE.MeshPhysicalMaterial({ color: 0x1d5f7a, roughness: 0.05, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.46; pool.add(water);
    const glowM = new THREE.MeshBasicMaterial({ color: 0x8fe0ff, transparent: true, opacity: 0.25, toneMapped: false }); const glow = new THREE.Mesh(new THREE.CircleGeometry(F.r - 0.2, 48), glowM); glow.rotation.x = -Math.PI / 2; glow.position.y = 0.47; pool.add(glow);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.3, 0.5, 40), marble); bowl.position.y = 1.6; pool.add(bowl); const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.4, 20), marble); stem.position.y = 0.8; pool.add(stem);
    const NJ = 16, jetM = new THREE.MeshBasicMaterial({ color: 0xd8f4ff, transparent: true, opacity: 0.7, toneMapped: false, depthWrite: false });
    const jets = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.09, 1, 8, 1, true).translate(0, 0.5, 0), jetM, NJ + 1); jets.frustumCulled = false; pool.add(jets);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), eu = new THREE.Euler();
    anim.push(t => { const tt = t / 1000; if (!pool.visible) return;
      for (let k = 0; k < NJ; k++) { const a = k / NJ * Math.PI * 2, wave = 0.5 + 0.5 * Math.sin(tt * 1.6 - k * 0.9 + Math.sin(tt * 0.3) * 3), hgt = 0.6 + 3.4 * wave * wave;
        pos.set(Math.cos(a) * (F.r - 0.8), 0.46, Math.sin(a) * (F.r - 0.8)); eu.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18); q.setFromEuler(eu); sc.set(1, hgt, 1); m4.compose(pos, q, sc); jets.setMatrixAt(k, m4); }
      pos.set(0, 1.85, 0); q.identity(); sc.set(1.6, 2.4 + 1.6 * (0.5 + 0.5 * Math.sin(tt * 0.8)), 1.6); m4.compose(pos, q, sc); jets.setMatrixAt(NJ, m4); jets.instanceMatrix.needsUpdate = true;
      glowM.opacity = 0.18 + 0.12 * Math.sin(tt * 1.3); });
    solids.push({ x: F.x, z: F.z, r: F.r + 0.35 });
    // the Chip Cascade: a giant chandelier of glass chips spiralling down from the ceiling over the fountain (one of a kind)
    { const CH = ceilH(), NC = 420, cas = new THREE.Group(); cas.position.set(F.x, 0, F.z); add(cas);
      const cols = [0xff5a6e, 0xffc94a, 0x5fe6d6, 0x8f7bff, 0xf4f1ea, 0x47d08a];
      const chipM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.88 });
      const chips = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 20), chipM, NC); chips.frustumCulled = false; const c = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
      for (let i = 0; i < NC; i++) { const u = i / NC, y = CH - 0.6 - u * 4.2, r = 6.2 * (1 - u) ** 0.8 + 0.6, a = i * 2.39996; v.set(Math.cos(a) * r, y, Math.sin(a) * r); e.set(Math.PI / 2 + Math.sin(i) * 0.5, a, Math.cos(i * 1.7) * 0.5); q.setFromEuler(e); m4.compose(v, q, one); chips.setMatrixAt(i, m4); c.setHex(cols[i % cols.length]); chips.setColorAt(i, c); }
      cas.add(chips);
      const crown = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.16, 10, 96), brass); crown.rotation.x = Math.PI / 2; crown.position.y = CH - 0.35; cas.add(crown);
      const crown2 = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.1, 8, 64), brass); crown2.rotation.x = Math.PI / 2; crown2.position.y = CH - 0.35; cas.add(crown2);
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, sp = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.08), brass); sp.position.set(Math.cos(a) * 5, CH - 0.35, Math.sin(a) * 5); sp.rotation.y = -a; cas.add(sp); }
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe6a8, toneMapped: false })); core.position.y = CH - 4.9; cas.add(core);
      anim.push(t => { cas.rotation.y = t * 0.00006; chipM.emissiveIntensity = 0.5 + 0.12 * Math.sin(t * 0.0012); }); }
    // the promenade floor inlay and the way-finding words
    const ib = (txt, x, z, w, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 8), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(1024, 128, (g, W, H) => { g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 64px "Cormorant Garamond", Georgia, serif'; g.fillStyle = '#d9b66a'; g.fillText(txt, W / 2, H / 2 + 3); }) })); m.rotation.x = -Math.PI / 2; m.rotation.z = ry || 0; m.position.set(x, 0.02, z); add(m); };
    ib('\u25C0  TRADING EXCHANGE', -10.5, 74, 7); ib('SPORTSBOOK  \u25B6', 10.5, 74, 6); ib('\u25B2  CASINO FLOOR', -18, 60, 6, Math.PI / 2 * 0); ib('\u25B2  CASINO FLOOR', 17.5, 60, 6);
  } catch (e) { console.warn('promenade', e); }
}
// ---------- the High Roller entrance: a one-of-one private lift on the left wall, between the Luck Room and the Card Pit ----------
// Gold doors under a lit crown sign, two giant gold chip-stack columns, and a red carpet with velvet ropes. Stepping in
// takes you straight up to the High Limit salon.
const HR5 = { x: -47.72, z: 24 };   // between the wall columns at z 18 and 30
function hrEntrance5() {
  try {
    const { brass } = mat5(), g = doorway(scene, HR5.x, HR5.z, { kind: 'hrlift', label: 'High Roller lift', stand: [2.9, 0] }, 'HIGH ROLLER', 'Private lift · High Limit salon', '#ffd66b', 'classic');
    g.rotation.y = Math.PI / 2;
    const L = (lx, y, lz) => new THREE.Vector3(HR5.x + lz, y, HR5.z - lx);   // door-local -> world
    const gold = new THREE.MeshStandardMaterial({ color: 0xf2c55a, metalness: 1, roughness: 0.2, emissive: 0x3a2600, emissiveIntensity: 0.45 });
    // black lacquer doors with gold edges instead of the green ones
    g.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0x0f6b3a) o.material = new THREE.MeshPhysicalMaterial({ color: 0x0b0a09, roughness: 0.25, clearcoat: 1 }); });
    // a tall gilded surround and the crown sign
    const sur = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6.6, 5.2), new THREE.MeshPhysicalMaterial({ color: 0x14100c, roughness: 0.3, clearcoat: 0.8 })); sur.position.copy(L(0, 3.3, -0.12)); add(sur);
    for (const sd of [-1, 1]) { const pil = new THREE.Mesh(new THREE.BoxGeometry(0.36, 6.6, 0.36), gold); pil.position.copy(L(sd * 2.45, 3.3, 0.05)); add(pil); }
    const lint = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.34, 5.3), gold); lint.position.copy(L(0, 6.7, 0.05)); add(lint);
    const crown = new THREE.Group(); crown.position.copy(L(0, 7.35, 0.2)); crown.rotation.y = Math.PI / 2; add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.34, 28, 1, true), gold); crown.add(band);
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, pt = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.48, 8), gold); pt.position.set(Math.cos(a) * 0.6, 0.38, Math.sin(a) * 0.6); crown.add(pt);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075), new THREE.MeshBasicMaterial({ color: k % 2 ? 0xff3a4a : 0x4ab0ff, toneMapped: false })); gem.position.set(Math.cos(a) * 0.64, 0, Math.sin(a) * 0.64); crown.add(gem); }
    anim.push(t => { crown.rotation.y = Math.PI / 2 + t * 0.0004; });
    // two giant gold chip-stack columns
    const edge = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#d9a73a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff6dc'; for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 8, 10, 14, h - 20); x.fillStyle = '#7a5410'; x.fillRect(0, 0, w, 4); x.fillRect(0, h - 4, w, 4); });
    edge.wrapS = edge.wrapT = THREE.RepeatWrapping; edge.repeat.set(3, 12);
    const face = canvasTex(256, 256, (x, w) => { x.fillStyle = '#d9a73a'; x.beginPath(); x.arc(128, 128, 128, 0, 7); x.fill(); x.fillStyle = '#fff6dc'; for (let k = 0; k < 8; k++) { x.save(); x.translate(128, 128); x.rotate(k * Math.PI / 4); x.fillRect(-14, -128, 28, 34); x.restore(); }
      x.fillStyle = '#1a1206'; x.beginPath(); x.arc(128, 128, 72, 0, 7); x.fill(); x.fillStyle = '#ffd66b'; x.font = '700 64px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('HR', 128, 132); });
    const colM = [new THREE.MeshStandardMaterial({ map: edge, metalness: 0.75, roughness: 0.3, emissive: 0x2a1a00, emissiveIntensity: 0.4 }), new THREE.MeshStandardMaterial({ map: face, metalness: 0.6, roughness: 0.3 }), new THREE.MeshStandardMaterial({ color: 0x8a6420 })];
    for (const sd of [-1, 1]) { const w = L(sd * 3.7, 0, 1.0);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.82, 4.6, 40), colM); col.position.set(w.x, 2.3, w.z); col.rotation.y = sd; add(col); shadowy(col);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.22, 40), colM); top.position.set(w.x + 0.04, 4.72, w.z); top.rotation.set(0.05, 0.6, 0.06); add(top);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.3, 40), brass); base.position.set(w.x, 0.15, w.z); add(base);
      solids.push({ x: w.x, z: w.z, r: 1.15 }); }
    // the red carpet with gold borders, and velvet ropes on brass posts
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 2.2), new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(512, 160, (x, w, h) => { x.fillStyle = '#7a0c16'; x.fillRect(0, 0, w, h); x.globalAlpha = 0.12; for (let i = 0; i < 4000; i++) { x.fillStyle = i % 2 ? '#000' : '#ff6a6a'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } x.globalAlpha = 1; x.strokeStyle = '#e9bd55'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20); x.lineWidth = 2; x.strokeRect(22, 22, w - 44, h - 44); }) }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(HR5.x + 4.4, 0.022, HR5.z); add(rug); rug.receiveShadow = true;
    const velvet = new THREE.MeshStandardMaterial({ color: 0x9a0f1e, roughness: 0.7 });
    for (const sd of [-1, 1]) { const pts = [];
      for (let k = 0; k < 4; k++) { const w = L(sd * 1.25, 0, 2.6 + k * 1.9); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.0, 10), brass); post.position.set(w.x, 0.5, w.z); add(post);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), brass); ball.position.set(w.x, 1.04, w.z); add(ball); const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 16), brass); ft.position.set(w.x, 0.025, w.z); add(ft); pts.push(w); }
      for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], m = a.clone().add(b).multiplyScalar(0.5); const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a.x, 0.95, a.z), new THREE.Vector3(m.x, 0.62, m.z), new THREE.Vector3(b.x, 0.95, b.z));
        add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.03, 6), velvet)); } }
  } catch (e) { console.warn('hrEntrance5', e); }
}

// the Card Pit (the big update): the seven quick dealer games in two facing rows under one sign, front left of the casino
// floor. Six are real dealer tables (half-moon, leather rail, the game's own printed layout, a dealer, chairs, the right
// gear: shoe, shuffler or dice cup); Pull Tabs is a lit ticket machine. Click any of them to play.
const CARDPIT5 = { x0: -45, x1: -27, z: 40.4, gap: 6.2, R: 1.75, games: [['war', '#7a1e2a', 'CASINO WAR'], ['reddog', '#8a2a1a', 'RED DOG'], ['tcp', '#1e4f7a', 'THREE CARD POKER'], ['lir', '#2a6a3a', 'LET IT RIDE'], ['uth', '#14553f', 'ULTIMATE HOLD\u2019EM'], ['paigow', '#5a2a6a', 'PAI GOW POKER'], ['pulltab', '#8a6a1a', 'PULL TABS']] };
// printed cloth for each game: same canvas frame as the blackjack cloth (flat dealer edge along the top, seats round the arc)
function cpLayoutTex(key, col, title) {
  return canvasTex(1024, 512, (g, w, h) => {
    const c = new THREE.Color(col), gr = g.createRadialGradient(w / 2, 0, 60, w / 2, 0, w / 1.6);
    gr.addColorStop(0, '#' + c.clone().offsetHSL(0, 0.02, 0.07).getHexString()); gr.addColorStop(1, '#' + c.clone().offsetHSL(0, 0, -0.08).getHexString());
    g.fillStyle = gr; g.fillRect(0, 0, w, h); noise(g, w, h, 18000, 0.045);
    const cx = w / 2, gold = 'rgba(240,210,140,';
    const arcText = (txt, r, size, alpha) => { g.save(); g.fillStyle = gold + alpha + ')'; g.font = '700 ' + size + 'px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const n = txt.length, span = Math.min(Math.PI * 0.8, n * size * 0.6 / r); for (let k = 0; k < n; k++) { const a = Math.PI / 2 + span / 2 - (k + 0.5) * span / n; g.save(); g.translate(cx + Math.cos(a) * r, Math.sin(a) * r); g.rotate(a - Math.PI / 2); g.fillText(txt[k], 0, 0); g.restore(); } g.restore(); };
    const ring = r => { g.strokeStyle = gold + '.45)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, 0, r, 0, Math.PI); g.stroke(); };
    // a betting spot: circle (or box) with its label, rotated to face the seat
    const spot = (a, r, label, o) => { o = o || {}; const off = o.off || 0, x = cx + Math.cos(a) * r - Math.sin(a) * off, y = Math.sin(a) * r + Math.cos(a) * off, s = o.s || 30;
      g.save(); g.translate(x, y); g.rotate(a - Math.PI / 2); g.strokeStyle = gold + '.85)'; g.lineWidth = 3;
      if (o.box) { g.strokeRect(-s * 1.1, -s * 0.7, s * 2.2, s * 1.4); } else if (o.dia) { g.beginPath(); g.moveTo(0, -s); g.lineTo(s, 0); g.lineTo(0, s); g.lineTo(-s, 0); g.closePath(); g.stroke(); } else { g.beginPath(); g.arc(0, 0, s, 0, 7); g.stroke(); g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, s - 6, 0, 7); g.stroke(); }
      g.fillStyle = gold + '.9)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 ' + (label.length > 4 ? 11 : label.length > 2 ? 14 : 24) + 'px Georgia, serif'; g.fillText(label, 0, 1); g.restore(); };
    const seats = f => { for (let i = 0; i < 5; i++) f((i + 0.5) / 5 * Math.PI); };
    arcText(title, 170, 34, 0.9);
    if (key === 'war') { arcText('HIGH CARD WINS  \u00B7  WIN PAYS 1 TO 1', 228, 17, 0.6); ring(262); arcText('ON A TIE: GO TO WAR OR SURRENDER HALF', 292, 16, 0.55); seats(a => spot(a, 410, 'BET', { s: 36 })); }
    if (key === 'reddog') { arcText('SPREAD 1 PAYS 5  \u00B7  2 PAYS 4  \u00B7  3 PAYS 2  \u00B7  4 OR MORE PAYS 1', 228, 15, 0.6); ring(262); arcText('RAISE UP TO YOUR BET BEFORE THE THIRD CARD', 292, 15, 0.55); seats(a => { spot(a, 430, 'BET', { s: 32 }); spot(a, 345, 'RAISE', { s: 26 }); }); }
    if (key === 'tcp') { arcText('DEALER QUALIFIES WITH QUEEN HIGH', 226, 17, 0.6); ring(258); arcText('PAIR PLUS: PAIR 1 \u00B7 FLUSH 4 \u00B7 STRAIGHT 6 \u00B7 TRIPS 30 \u00B7 STR FLUSH 40', 288, 13, 0.55); seats(a => { spot(a, 448, 'PAIR+', { s: 27, dia: true }); spot(a, 380, 'ANTE', { s: 27 }); spot(a, 318, 'PLAY', { s: 24, box: true }); }); }
    if (key === 'lir') { arcText('TENS OR BETTER 1 \u00B7 TWO PAIR 2 \u00B7 TRIPS 3 \u00B7 STRAIGHT 5 \u00B7 FLUSH 8', 226, 14, 0.6); ring(256); arcText('FULL HOUSE 11 \u00B7 QUADS 50 \u00B7 STRAIGHT FLUSH 200 \u00B7 ROYAL 1000', 284, 13, 0.55); seats(a => { spot(a, 450, '$', { s: 26 }); spot(a, 388, '2', { s: 24 }); spot(a, 328, '1', { s: 22 }); }); }
    if (key === 'uth') { arcText('DEALER OPENS WITH A PAIR OR BETTER', 226, 17, 0.6); ring(258); arcText('BLIND PAYS ON A STRAIGHT OR BETTER \u00B7 TRIPS PAYS ON TRIPS OR BETTER', 288, 13, 0.55); seats(a => { spot(a, 452, 'TRIPS', { s: 24 }); spot(a, 388, 'ANTE', { s: 23, off: -27 }); spot(a, 388, 'BLIND', { s: 23, off: 27 }); spot(a, 322, 'PLAY', { s: 22, box: true }); }); }
    if (key === 'paigow') { arcText('HIGH HAND MUST OUTRANK LOW HAND', 226, 17, 0.6); ring(258); arcText('WIN BOTH HANDS TO WIN \u00B7 5% COMMISSION \u00B7 COPIES GO TO THE DEALER', 288, 13, 0.55);
      seats(a => { spot(a, 440, 'BET', { s: 30 }); spot(a, 360, 'HIGH', { s: 20, box: true, off: -24 }); spot(a, 360, 'LOW', { s: 14, box: true, off: 22 }); });
      g.strokeStyle = gold + '.7)'; g.lineWidth = 3; g.beginPath(); g.arc(cx, 70, 38, 0, 7); g.stroke(); g.fillStyle = gold + '.8)'; g.font = '700 16px Georgia'; g.textAlign = 'center'; g.fillText('\u2666  7 CARDS  \u2666', cx, 76); }
  });
}
function cpDealerTable(g, key, col, title) {
  const P = g.userData.P, R0 = CARDPIT5.R, wood = M.wood, dark = M.dark;
  const s = new THREE.Shape(); s.absarc(0, 0, R0, 0, Math.PI, false); s.lineTo(R0, 0);
  const fm = M.felt.clone(); fm.color = new THREE.Color(0xffffff); fm.map = cpLayoutTex(key, col, title);
  const top = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 40 }), fm); fitUV(top.geometry, R0, -R0, R0, 0); top.rotation.x = -Math.PI / 2; top.position.y = 0.92; top.rotation.z = Math.PI; g.add(top);
  const arc = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI; arc.push(new THREE.Vector3(Math.cos(a) * (R0 + 0.1), 0, Math.sin(a) * (R0 + 0.1))); }
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc), 90, 0.14, 12, false), M.leather); rail.position.y = 1.07; g.add(rail);
  const body = new THREE.Mesh(new RoundedBoxGeometry(2 * R0 + 0.26, 0.75, 1.0, 4, 0.08), wood); body.position.set(0, 0.42, 0.3); g.add(body);
  { const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * (R0 - 0.07), 0, Math.sin(a) * (R0 - 0.07))); } trimAlong(g, pts, false, [], 1.02); }
  // dealer side: chip rack, then the game's own gear
  const tray = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.08, 0.34, 3, 0.03), dark); tray.position.set(0, 1.0, -0.13); g.add(tray);
  for (let k = 0; k < 5; k++) chipStack(P, -0.44 + k * 0.22, -0.13, 6 + (k % 3), k, 1.0);
  if (key === 'war' || key === 'reddog') { const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.2, 0.5, 3, 0.04), dark); shoe.position.set(R0 - 0.45, 1.07, 0.05); shoe.rotation.y = -0.3; g.add(shoe);
    const disc = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.16, 0.36, 2, 0.03), new THREE.MeshPhysicalMaterial({ color: 0x9fb7c9, roughness: 0.05, transparent: true, opacity: 0.35 })); disc.position.set(-R0 + 0.45, 1.05, 0.05); g.add(disc); }
  if (key === 'tcp' || key === 'uth' || key === 'lir') { const sh = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.34, 0.42, 3, 0.04), dark); sh.position.set(R0 - 0.5, 0.88, -0.25); g.add(sh);
    const led = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.05), new THREE.MeshBasicMaterial({ color: 0x3ddc84, toneMapped: false })); led.position.set(R0 - 0.5, 1.0, -0.035); g.add(led); }
  if (key === 'paigow') { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.16, 20), M.metal); cup.position.set(R0 - 0.55, 1.05, 0.1); g.add(cup);
    for (let d = 0; d < 3; d++) { const die = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.06, 0.06, 2, 0.01), M.white || new THREE.MeshStandardMaterial({ color: 0xf2f2f2 })); die.position.set(R0 - 0.85 + d * 0.08, 1.0, 0.2 + (d % 2) * 0.05); die.rotation.y = d; g.add(die); } }
  if (key === 'lir') for (let i = 0; i < 2; i++) card(g, -0.12 + i * 0.24, 0.42, 0, false, 0.98);
  if (key === 'uth') for (let i = 0; i < 5; i++) card(g, -0.44 + i * 0.22, 0.5, 0, false, 0.98);
  // seats: five, with a pair of face-down cards at each
  g.userData.seats = []; g.userData.dealer = [0, -0.7];
  for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * Math.PI, cx = Math.cos(a) * (R0 + 0.8), cz = Math.sin(a) * (R0 + 0.8); chair(P, cx, cz, Math.atan2(cx, cz) + Math.PI); g.userData.seats.push([cx, cz]);
    if (i % 2 === 0) { card(g, Math.cos(a) * 1.0 - 0.06, Math.sin(a) * 0.95, a, false, 0.98); card(g, Math.cos(a) * 1.0 + 0.06, Math.sin(a) * 0.95 + 0.03, a + 0.12, false, 0.985); } }
  const top2 = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.42), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(title, '#f3d58a', 512, 112) })); top2.position.set(0, 2.7, -0.95); g.add(top2);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), M.metal); pole.position.set(0, 1.7, -1.0); g.add(pole);
  hoverRing(g, R0 + 0.85, R0 + 0.85); decal(M.contact, g.position.x, g.position.z, 5, 4);
}
// Pull Tabs: a lit ticket machine with four price bins behind glass
function cpPullTabs(g, title) {
  const cab = slotMaterials().cab, trim = slotMaterials().trim, Wd = 1.6, gold = '#f3d58a';
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(new RoundedBoxGeometry(Wd + 0.08, 0.16, 0.9, 3, 0.04), slotMaterials().well, 0, 0.08, -0.4);
  part(new RoundedBoxGeometry(Wd, 2.3, 0.8, 3, 0.06), cab, 0, 1.31, -0.42);
  const bins = ['#c0392b', '#2e86de', '#27ae60', '#8e44ad'], prices = (window.FELT_PULLTAB && window.FELT_PULLTAB.PRICES) || [10, 25, 100, 500];
  for (let i = 0; i < 4; i++) { const x = -0.54 + i * 0.36;
    part(new THREE.BoxGeometry(0.3, 0.5, 0.04), new THREE.MeshStandardMaterial({ color: bins[i], roughness: 0.45, emissive: new THREE.Color(bins[i]), emissiveIntensity: 0.3 }), x, 1.55, 0.0);
    for (let k = 0; k < 4; k++) part(new THREE.BoxGeometry(0.24, 0.012, 0.1), M.white || trim, x, 1.33 + k * 0.012, 0.04);
    part(new THREE.PlaneGeometry(0.3, 0.14), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(String(prices[i]), gold, 160, 72) }), x, 1.92, 0.0); }
  part(new THREE.PlaneGeometry(Wd - 0.14, 0.95), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, transparent: true, opacity: 0.1, depthWrite: false }), 0, 1.68, 0.02);
  part(new THREE.BoxGeometry(Wd - 0.1, 0.03, 0.04), trim, 0, 1.18, 0.0);
  part(new RoundedBoxGeometry(0.5, 0.06, 0.18, 2, 0.02), trim, 0, 1.0, 0.05);   // ticket slot
  part(new THREE.PlaneGeometry(Wd - 0.06, 0.42), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(title, gold, 512, 140, 'TEAR \u00B7 MATCH \u00B7 WIN') }), 0, 2.68, -0.01);
  for (const sx of [-1, 1]) part(new THREE.BoxGeometry(0.03, 2.4, 0.03), glowM5(gold), sx * (Wd / 2 + 0.01), 1.3, -0.01);
  g.userData.seats = []; hoverRing(g, 1.2, 1.0); decal(M.contact, g.position.x, g.position.z - 0.4, 2.2, 1.6);
}
function glowM5(c) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(c), toneMapped: false }); }
function cardPit5() {
  try {
    const C = CARDPIT5, cx = (C.x0 + C.x1) / 2;
    // the pit rug
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(C.x1 - C.x0 + 6, 12), new THREE.MeshStandardMaterial({ map: canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#2a0c10'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d1a55c'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68); g.fillStyle = '#46161c'; for (let i = 0; i < 26; i++) for (let j = 0; j < 12; j++) { g.save(); g.translate(60 + i * 36, 60 + j * 36); g.rotate(Math.PI / 4); g.fillRect(-6, -6, 12, 12); g.restore(); } }), roughness: 0.95 }));
    rug.rotation.x = -Math.PI / 2; rug.position.set(cx, 0.017, C.z); add(rug);
    const n = C.games.length, rowA = Math.ceil(n / 2);
    C.games.forEach(([key, col, title], i) => {
      const back = i >= rowA, k = back ? i - rowA : i, cnt = back ? n - rowA : rowA, span = (cnt - 1) * C.gap, x = cx - span / 2 + k * C.gap, face = back ? -1 : 1;
      const mach = key === 'pulltab', z = C.z + (back ? -3.4 : 3.4) + (mach ? 1.0 * face : 0);
      const g = tableGroup(x, z, { kind: 'cardgame', game: key, label: title }); g.rotation.y = back ? Math.PI : 0; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone();
      if (mach) { cpPullTabs(g, title); g.userData.stand = [0, 1.3 * face]; solids.push({ x, z: z - 0.42 * face, rx: 0.9, rz: 0.5 }); }
      else { cpDealerTable(g, key, col, title); g.userData.stand = [0, (C.R + 1.6) * face]; solids.push({ x, z: z + 0.55 * face, rx: C.R + 0.15, rz: 0.95 }); }
      if (g.userData.dealer) { const [dx, dz] = g.userData.dealer, w = new THREE.Vector3(dx, 0, dz).applyMatrix4(g.userData.P), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.set(w.x, 0, w.z); d.rotation.y = back ? Math.PI : 0; d.scale.setScalar(1.05); add(d); }
      shadowy(g);
    });
    // the hanging sign over the pit
    for (const sd of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.35), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('CARD PIT', '#f3d58a', 1024, 154, 'war \u00B7 red dog \u00B7 three card \u00B7 let it ride \u00B7 ultimate \u00B7 pai gow \u00B7 pull tabs') })); m.position.set(cx, 5.2, C.z + sd * 0.03); if (sd < 0) m.rotation.y = Math.PI; add(m); }
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = 5.85, y1 = ceilH(); p.scale.y = y1 - y0; p.position.set(cx + sx * 3.6, (y0 + y1) / 2, C.z); add(p); }
  } catch (e) { console.warn('card pit', e); }
}
// ---------- Card Pit with real chips (Dec 21): sit at the centre seat of a dealer table, your chips on the rail, and
// drag them onto the game's own printed spots. Spots are the cloth's canvas spots for the centre seat (canvas 1024 x 512
// over a 3.5 m half-disc, so 1 px = 3.5/1024 m; the centre seat's spots sit on the table's +z axis).
const CP_PX = 3.5 / 1024;
const CP_SPOTS = { war: [['bet', 0, 410, 36]], reddog: [['bet', 0, 430, 32]], tcp: [['ante', 0, 380, 27], ['pp', 0, 448, 27]],
  lir: [['bet', 0, 450, 26], ['b2', 0, 388, 24], ['b1', 0, 328, 22]], uth: [['ante', -27, 388, 23], ['blind', 27, 388, 23], ['trips', 0, 452, 24]], paigow: [['bet', 0, 440, 30]] };
function cpTable(game) { return picks.find(p => p.userData && (p.userData.kind === 'cardgame' || p.userData.kind === 'ng') && p.userData.game === game && p.userData.P) || null; }
function cpWorld(o, lx, ly, lz) { return new THREE.Vector3(lx, ly, lz).applyMatrix4(o.userData.P); }
// Baccarat and Sic Bo (Dec 22): the same idea on the arcade tables. Cells come from each cloth's own canvas.
// Baccarat cloth: 1024 x 560 over the 4.3 m half-moon (centre z -0.9), bands centred on the middle seat.
const BAC_PX = 4.3 / 1024, BAC_PZ = 2.15 / 560;
function bacCell(key, py0, py1, hw) { const cz = -0.9 + (py0 + py1) / 2 * BAC_PZ, hd = (py1 - py0) / 2 * BAC_PZ; return { key, x0: -hw, x1: hw, z0: cz - hd, z1: cz + hd, cx: 0, cz }; }
// Sic Bo cloth: 1024 x 512 over a 3.3 x 1.5 m plane centred at z 0.1; the top of the canvas is the dealer's side.
function sbCell(key, px, py, w, h) { const X = v => (v / 1024 - 0.5) * 3.3, Z = v => 0.1 + (v / 512 - 0.5) * 1.5; return { key, x0: X(px), x1: X(px + w), z0: Z(py), z1: Z(py + h), cx: X(px + w / 2), cz: Z(py + h / 2) }; }
function cpDef(game) {
  if (CP_SPOTS[game]) return {
    cells: CP_SPOTS[game].map(([key, px, r, s]) => { const cx = px * CP_PX, cz = r * CP_PX, h = Math.max(0.1, s * CP_PX * 1.15); return { key, x0: cx - h, x1: cx + h, z0: cz - h, z1: cz + h, cx, cz }; }),   // UTH's Ante sits left of the Blind as you face the dealer
    y: 1.052, cap: 7, dealer: [0, 1.05, -0.13], cam: [[0, 3.35, 3.55], [0, 0.95, 0.75]],
    // stacks ride the padded rail either side of your seat, leaving the spots in front of you clear
    home: { y: 1.2, at: (i) => { const b = Math.PI / 2 + (i % 2 ? 1 : -1) * (0.24 + Math.floor(i / 2) * 0.125); return { x: Math.cos(b) * 1.86, z: Math.sin(b) * 1.86 }; } } };
  if (game === 'baccarat') return {
    cells: [bacCell('tie', 256, 349, 0.5), bacCell('banker', 357, 450, 0.55), bacCell('player', 458, 545, 0.6)],
    y: 1.0, cap: 7, dealer: [0, 1.0, -0.75], cam: [[0, 3.2, 3.45], [0, 0.95, 0.35]],
    home: { y: 1.15, at: (i) => { const b = Math.PI / 2 + (i % 2 ? 1 : -1) * (0.2 + Math.floor(i / 2) * 0.1); return { x: Math.cos(b) * 2.28, z: -0.9 + Math.sin(b) * 2.28 }; } } };
  if (game === 'sicbo') {
    const cells = [sbCell('small', 20, 20, 220, 120), sbCell('anytriple', 250, 20, 524, 120), sbCell('big', 764, 20, 220, 120)];
    for (let t = 4; t <= 17; t++) cells.push(sbCell('t' + t, 20 + (t - 4) * 70.3, 155, 70.3, 90));
    for (let i = 1; i <= 6; i++) { cells.push(sbCell('d' + i, 20 + (i - 1) * 164, 260, 164, 100)); cells.push(sbCell('n' + i, 20 + (i - 1) * 164, 375, 164, 115)); }
    return { cells, y: 0.906, cap: 7, dealer: [0, 1.0, -0.8], cam: [[0, 3.1, 2.75], [0, 0.9, 0.1]],
      home: { y: 1.08, at: (i) => ({ x: (i % 2 ? 1 : -1) * (0.35 + Math.floor(i / 2) * 0.25), z: 1.02 }) } };
  }
  if (game === 'six') return {   // the Money Wheel: chips go on the seven symbols printed on its counter, the camera keeps the whole wheel in view
    cells: ['1', '2', '5', '10', '20', 'felt', 'star'].map((key, i) => { const X = v => (v / 768 - 0.5) * 2.4, x0 = X(8 + i * 108), x1 = X(108 + i * 108); return { key, x0, x1, z0: 0.62, z1: 1.08, cx: (x0 + x1) / 2, cz: 0.85 }; }),
    y: 0.992, cap: 5, dealer: [0, 1.0, 0.45], cam: [[0, 3.05, 4.7], [0, 2.1, 0.2]], tray: { w: 2.4, z0: 1.1, z1: 1.46, y: 0.99 },
    home: { y: 0.992, at: (i, n) => ({ x: (i - (n - 1) / 2) * 0.3, z: 1.28 }) } };
  if (CP_MACH[game]) {   // arcade cabinets and video poker: a chip tray slides out over the button deck
    const S = CP_MACH[game], n = S.length, w = n > 1 ? 0.2 : 0.26;
    return { cells: S.map(([key], i) => { const cx = (i - (n - 1) / 2) * 0.45; return { key, x0: cx - w, x1: cx + w, z0: 0.6, z1: 0.86, cx, cz: 0.73 }; }),
      y: 1.302, cap: 5, dealer: [0, 1.36, 0.4], cam: [[0, 2.55, 2.45], [0, 1.6, 0.35]], tray: { w: 1.46, z0: 0.54, z1: 1.16, y: 1.3, spots: S },
      home: { y: 1.302, at: (i, k) => ({ x: (i - (k - 1) / 2) * 0.228, z: 1.02 }) } };
  }
  return null;
}
const CP_MACH = { plinko: [['bet', 'BET']], hilo: [['bet', 'BET']], keno: [['bet', 'BET']], vpoker: [['bet', 'BET']],
  scratch: [['lucky', 'LUCKY SEVENS', '100', '#a8202a'], ['gold', 'GOLD RUSH', '1,000', '#b8862a'], ['diamond', 'DIAMOND', '10,000', '#2d5fb8']] };
// the chip tray: a wood ledge with a felt top, only there while you're sitting at the machine
const cpTrays = {};
function cpTray(game, D) {
  if (cpTrays[game]) return cpTrays[game];
  const Y = D.tray, d = Y.z1 - Y.z0, zc = (Y.z0 + Y.z1) / 2, g = new THREE.Group(), PX = 700, W = Math.round(Y.w * PX), H = Math.round(d * PX);
  const box = new THREE.Mesh(new RoundedBoxGeometry(Y.w + 0.06, 0.09, d + 0.06, 3, 0.03), M.wood); box.position.set(0, Y.y - 0.05, zc); g.add(box);
  const tex = canvasTex(W, H, (c, w, h) => {
    c.fillStyle = '#0f4a3a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    c.strokeStyle = '#e9bd55'; c.lineWidth = 5; c.strokeRect(8, 8, w - 16, h - 16);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (Y.spots) D.cells.forEach((q, i) => { const s = Y.spots[i], x0 = (q.x0 + Y.w / 2) * PX, y0 = (q.z0 - Y.z0) * PX, cw = (q.x1 - q.x0) * PX, ch = (q.z1 - q.z0) * PX, mx = x0 + cw / 2;
      c.fillStyle = s[3] || '#0b3a2d'; c.fillRect(x0, y0, cw, ch); c.strokeStyle = '#e9bd55'; c.lineWidth = 4; c.strokeRect(x0, y0, cw, ch); c.fillStyle = '#ffe7b0';
      if (s[2]) { c.font = '800 30px Inter, Arial'; c.fillText(s[1], mx, y0 + ch * 0.17, cw - 16); c.font = '900 44px Inter, Arial'; c.fillText(s[2], mx, y0 + ch * 0.83, cw - 16); }
      else { c.font = '700 60px Cinzel, Georgia'; c.fillText(s[1], x0 + 72, y0 + ch / 2); c.fillText(s[1], x0 + cw - 72, y0 + ch / 2); } });
  });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(Y.w, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 })); top.rotation.x = -Math.PI / 2; top.position.set(0, Y.y, zc); g.add(top);
  return (cpTrays[game] = g);
}
let cpFocusOn = null, cpObj = null;
function cpFocus(game, on, ud) {   // ud: the exact machine that was clicked, when there are several of a kind
  if (!cam) return false;
  if (!on) { if (typeof SIX3 !== 'undefined' && SIX3) SIX3.hold = false; if (cpFocusOn) { cpFocusOn = null; cpObj = null; tbClose(); focusTags(false); focusView(null); goHome(); } return true; }
  const o = (ud && picks.find(q => q.userData === ud && q.userData.P)) || cpTable(game), D = cpDef(game); if (!o || !D) return false;
  cpObj = o; const p = cpWorld(o, ...D.cam[0]), l = cpWorld(o, ...D.cam[1]);
  cpFocusOn = game; focusTags(true); if (roam) endRoam(); treeFocus(false); camHeld = true;
  focusView(p, D.cells.slice(0, 3).map(c => cpWorld(o, c.cx, 1, c.cz)));
  camAnim = { t0: performance.now(), dur: 900, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: 50, done: null };
  return true;
}
function cpChips3D(game, cb) {
  const o = cpObj && cpObj.userData.game === game ? cpObj : cpTable(game), D = cpDef(game); if (!o || !D) return false;
  if (!tbOpen(game, cb, { obj: o, y: D.y, cap: D.cap, dealer: new THREE.Vector3(...D.dealer), cells: D.cells, home: D.home })) return false;
  if (D.tray) { const t = cpTray(game, D); t.position.setFromMatrixPosition(o.userData.P); t.quaternion.setFromRotationMatrix(o.userData.P); TB.g.add(t); }
  return true;
}
/* ---------------- the Sky Run terrace (the big update): an open-air garden terrace off the left wall, through a doorway
   between the Card Pit and the Exchange. Sky Run moved out here: bigger, taller, and out of everyone's way. ---------------- */
const SKY5 = { door: 47, dw: 3.4, dh: 4.6, x0: -77, x1: -48.6, z0: 28, z1: 68, cx: -62.5, cz: 48, on: () => G5ON && FRONT_Z > 80 };
function skyTerrace5() {
  const S = SKY5, W = WALL_X, { brass } = mat5(), w = S.x1 - S.x0, d = S.z1 - S.z0, cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2;
  ANNEX.length = 0;
  ANNEX.push({ x0: -W - 2.2, x1: -W + 1.2, z0: S.door - S.dw / 2 + 0.45, z1: S.door + S.dw / 2 - 0.45 });   // the doorway
  ANNEX.push({ x0: S.x0 + 0.7, x1: S.x1 - 0.2, z0: S.z0 + 0.7, z1: S.z1 - 0.7, cam: { x0: S.x0 + 0.4, x1: S.x1 - 0.3, z0: S.z0 + 0.4, z1: S.z1 - 0.4, ceil: 40 } });
  try {
    // stone pavers with a brass inlay ring under the course
    const pav = canvasTex(512, 512, (g, ww, hh) => { g.fillStyle = '#4a4440'; g.fillRect(0, 0, ww, hh); const r = rng5(31); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = 62 + (r() * 22 | 0); g.fillStyle = 'rgb(' + v + ',' + (v - 4) + ',' + (v - 8) + ')'; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); } });
    pav.wrapS = pav.wrapT = THREE.RepeatWrapping; pav.repeat.set(w / 4, d / 4);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: pav, roughness: 0.85 })); fl.rotation.x = -Math.PI / 2; fl.position.set(cx, 0.004, cz); fl.receiveShadow = !lite; add(fl);
    const ring = new THREE.Mesh(new THREE.RingGeometry(13.1, 13.4, 96), new THREE.MeshBasicMaterial({ color: 0xd4a843 })); ring.rotation.x = -Math.PI / 2; ring.position.set(S.cx, 0.012, S.cz); add(ring);
    // the terrace edge: a stone parapet with a brass rail, lamp posts and planters
    const stone = new THREE.MeshStandardMaterial({ color: 0x8a8278, roughness: 0.8 });
    for (const [x, z, lx, lz] of [[cx, S.z0, w, 0.5], [cx, S.z1, w, 0.5], [S.x0, cz, 0.5, d]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(lx, 1.05, lz), stone); b.position.set(x, 0.52, z); add(b); const rl = new THREE.Mesh(new THREE.BoxGeometry(lx + 0.05, 0.08, lz + 0.05), brass); rl.position.set(x, 1.09, z); add(rl); }
    const lampM = new THREE.MeshBasicMaterial({ color: 0xffe2a8, toneMapped: false });
    for (let k = 0; k <= 6; k++) for (const [x, z] of [[S.x0 + 0.4, S.z0 + k * d / 6], [S.x0 + k * w / 6, S.z0 + 0.4], [S.x0 + k * w / 6, S.z1 - 0.4]]) { inst('skyLp', () => new THREE.CylinderGeometry(0.06, 0.09, 3.4, 10), M.metal, M4(x, 1.7, z)); inst('skyLb', () => new THREE.SphereGeometry(0.22, 14, 10), lampM, M4(x, 3.5, z), { noShadow: true }); }
    // string lights from the posts to a mast in the middle of the course
    const mastH = 34; { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, mastH, 12), brass); m.position.set(S.cx, mastH / 2, S.cz); add(m); solids.push({ x: S.cx, z: S.cz, r: 0.45 }); const top = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), lampM); top.position.set(S.cx, mastH + 0.3, S.cz); add(top); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, ex = S.cx + Math.sin(a) * 14.2, ez = S.cz + Math.cos(a) * 14.2; if (ex > S.x1 - 0.5 || ex < S.x0 + 0.5 || ez < S.z0 + 0.5 || ez > S.z1 - 0.5) continue;
      for (let q = 1; q < 14; q++) { const u = q / 14, x = S.cx + (ex - S.cx) * u, z = S.cz + (ez - S.cz) * u, y = mastH - (mastH - 3.6) * u - Math.sin(u * Math.PI) * 2.2; inst('skyBulb' + (q % 3), () => new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ color: [0xffd98a, 0xff9a6a, 0x9ad8ff][q % 3], toneMapped: false }), M4(x, y, z), { noShadow: true }); } }
    // the doorway: a brass frame inside and out, and signs
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, S.dh, 0.22), brass); p.position.set(-W - 0.3, S.dh / 2, S.door + sx * (S.dw / 2 + 0.1)); add(p); }
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, S.dw + 0.4), brass); top.position.set(-W - 0.3, S.dh, S.door); add(top);
    sign('SKY RUN TERRACE', -W + 0.05, S.dh + 0.9, S.door, '#5fe6d6', 4.4, Math.PI / 2);
    sign('SKY RUN  \u00B7  OPEN AIR', -W - 0.65, S.dh + 0.9, S.door, '#5fe6d6', 4.4, -Math.PI / 2);
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(3.2, S.dw), new THREE.MeshStandardMaterial({ color: 0x0f3a36, roughness: 0.9 })); mat.rotation.x = -Math.PI / 2; mat.position.set(-W + 1.2, 0.016, S.door); add(mat);
  } catch (e) { console.warn('sky terrace', e); }
}
function gardens5() {
  try {
    const wood = M.wood, { brass } = mat5(), z0 = FRONT_Z - 11, z1 = FRONT_Z - 2.2;
    const bedT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#1e3a1c'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) { g.fillStyle = ['#2f5a2a', '#24461f', '#3a6b30'][i % 3]; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 5, 0, 7); g.fill(); }
      for (let i = 0; i < 260; i++) { const x = Math.random() * w, y = Math.random() * h, c = ['#c4121f', '#e8e2d0', '#d63a4a', '#f2c94c'][i % 4]; g.fillStyle = c; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; g.beginPath(); g.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 5, 2.6, a, 0, 7); g.fill(); } } });
    for (const sd of [-1, 1]) {
      const xa = sd * 7.2, xb = sd * 21, cx = (xa + xb) / 2, w = Math.abs(xb - xa), d = z1 - z0, cz = (z0 + z1) / 2;
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, d), wood); box.position.set(cx, 0.275, cz); add(box); shadowy(box);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.06, d + 0.16), brass); cap.position.set(cx, 0.58, cz); add(cap);
      const soil = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, d - 0.3), new THREE.MeshStandardMaterial({ map: bedT, roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.set(cx, 0.62, cz); add(soil);
      solids.push({ x: cx, z: cz, rx: w / 2 + 0.2, rz: d / 2 + 0.2 });
      // three little lit Christmas trees and planters in each bed (Christmas only)
      if (XMAS5_ON) for (const [u, v, hgt] of [[0.22, 0.5, 3.2], [0.55, 0.35, 4.2], [0.82, 0.62, 2.8]]) {
        const tx = xa + (xb - xa) * u, tz = z0 + d * v;
        for (let k = 0; k < 3; k++) { const r = (1.25 - k * 0.32) * hgt / 4, hh = hgt * 0.42; inst('gtree5', () => new THREE.ConeGeometry(1, 1, 14), new THREE.MeshStandardMaterial({ color: 0x1d4a2a, roughness: 0.8 }), M4(tx, 0.6 + hgt * 0.12 + k * hgt * 0.24 + hh / 2, tz, 0, 0, 0, r, hh, r)); }
        inst('gstar5', () => new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: 0xffd76a, toneMapped: false }), M4(tx, 0.6 + hgt + 0.1, tz), { noShadow: true });
        for (let k = 0; k < 14; k++) { const a = k * 2.4, yy = 0.9 + (k / 14) * hgt * 0.8, rr = (1 - k / 14) * hgt * 0.3 + 0.12; inst('gbulb5' + (k % 3), () => new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: [0xff4a4a, 0xffd27a, 0x6af0a0][k % 3], toneMapped: false }), M4(tx + Math.cos(a) * rr, yy, tz + Math.sin(a) * rr), { noShadow: true }); }
      }
    }
  } catch (e) { console.warn('gardens5', e); }
}
// =====================================================================================================
// CHRISTMAS (5.30): soft snow drifting down inside the casino, and Santa's sleigh flying over the floor every so often,
// dropping presents. Walk into a present to open it (the server pays a few chips to whoever gets there first).
// Presents land at the golden-chip hiding spots (TREASURE5), nudged aside so they don't overlap a golden chip.
// =====================================================================================================
let XM5 = null;
// keep flakes out of a 3 m column around the camera: a flake right in front of the lens draws as a big grey blob
const xmas5Out = x => Math.abs(x) < 3 ? x + Math.sign(x || 1) * 3 : x;
function xmas5Ensure() {
  if (!G5ON || !scene) return null;
  if (XM5 && XM5.scene === scene) return XM5;
  XM5 = { scene, g: new THREE.Group(), gifts: [], sleigh: null, fly: null, snow: null, last: 0 };
  add(XM5.g);
  // snow: a box of flakes that follows you around, so it always looks like it is snowing wherever you stand
  const N = lite ? 500 : 1400, pos = new Float32Array(N * 3), sp = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = xmas5Out((Math.random() - 0.5) * 44); pos[i * 3 + 1] = Math.random() * 13; pos[i * 3 + 2] = (Math.random() - 0.5) * 44; sp[i] = 0.5 + Math.random() * 0.7; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const g2 = c.getContext('2d'), gr = g2.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(c);
  const snow = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, color: 0xffffff, size: 0.11, transparent: true, opacity: 0.85, depthWrite: false, sizeAttenuation: true }));
  snow.frustumCulled = false; snow.userData.dyn = true; snow.renderOrder = 3; XM5.g.add(snow); XM5.snow = { o: snow, sp, N };
  anim.push(xmas5Step);
  return XM5;
}
function xmas5Sleigh() {
  const g = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: 0xb3121f, roughness: 0.35, metalness: 0.2 }), gold = new THREE.MeshStandardMaterial({ color: 0xd9b35a, metalness: 1, roughness: 0.25 });
  const brown = new THREE.MeshStandardMaterial({ color: 0x6b4428, roughness: 0.7 }), white = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.8 }), skin = new THREE.MeshStandardMaterial({ color: 0xf0c8a0, roughness: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 0.9), red); body.position.y = 0.45; g.add(body);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.7, 0.9), red); back.position.set(-0.75, 0.85, 0); g.add(back);
  for (const sz of [-0.42, 0.42]) { const run = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.04, 6, 24, Math.PI * 0.55), gold); run.rotation.z = Math.PI * 1.22; run.position.set(0.15, 0.95, sz); g.add(run); }
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), brown); sack.position.set(-0.3, 0.95, 0); sack.scale.set(1, 1.1, 1); g.add(sack);
  // Santa: red coat, white beard, red hat with a white pompom
  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.6, 14), red); coat.position.set(0.35, 1.0, 0); g.add(coat);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), skin); head.position.set(0.35, 1.45, 0); g.add(head);
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), white); beard.position.set(0.45, 1.42, 0); beard.rotation.z = -0.5; g.add(beard);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.4, 14), red); hat.position.set(0.32, 1.7, 0); hat.rotation.z = 0.35; g.add(hat);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), white); pom.position.set(0.22, 1.88, 0); g.add(pom);
  // reindeer team in front: two pairs with little antlers, joined by a gold rein
  for (let r = 0; r < 2; r++) for (const sz of [-0.3, 0.3]) {
    const d = new THREE.Group(); d.position.set(1.9 + r * 1.3, 0.55, sz);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.55, 4, 10), brown); b.rotation.z = Math.PI / 2; d.add(b);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), brown); hd.position.set(0.48, 0.25, 0); d.add(hd);
    if (r === 1 && sz < 0) { const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2a2a, toneMapped: false })); nose.position.set(0.62, 0.24, 0); d.add(nose); }
    for (const az of [-0.07, 0.07]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.25, 5), gold); a.position.set(0.44, 0.45, az); a.rotation.x = az * 4; d.add(a); }
    for (const lx of [-0.22, 0.22]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 5), brown); leg.position.set(lx, -0.3, 0); leg.userData.leg = lx; d.add(leg); }
    d.userData.deer = r * 2 + (sz > 0 ? 1 : 0); g.add(d);
  }
  const rein = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.02, 0.02), gold); rein.position.set(1.9, 0.75, 0); g.add(rein);
  const glow = new THREE.PointLight(0xffd9a0, 2.2, 9, 2); glow.position.set(0.3, 1.2, 0); g.add(glow);
  g.traverse(o => { o.userData.dyn = true; });
  return g;
}
const XM5_COLS = [[0xb3121f, 0xd9b35a], [0x0d5f5b, 0xe9cf8f], [0x1d3f8a, 0xf3efe6], [0xf3efe6, 0xb3121f], [0x2e7d32, 0xd9b35a], [0x6a1b9a, 0xf3efe6]];
function xmas5Gift(k, i) {
  const [a, b] = XM5_COLS[i % XM5_COLS.length], g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.5), new THREE.MeshStandardMaterial({ color: a, roughness: 0.45 })); g.add(box);
  const rm = new THREE.MeshStandardMaterial({ color: b, roughness: 0.3, metalness: 0.4 });
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.09), rm); g.add(r1); const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, 0.52), rm); g.add(r2);
  for (const s of [-1, 1]) { const bow = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 6, 12), rm); bow.position.set(s * 0.07, 0.26, 0); bow.rotation.y = Math.PI / 2; bow.rotation.x = s * 0.6; g.add(bow); }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: M.pool.map, color: 0xfff0c0, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); halo.scale.set(1.4, 1.4, 1); g.add(halo);
  g.traverse(o => { o.userData.dyn = true; });
  return g;
}
// d = { id, drops: [{ k, i }], taken: { k: name } }   (i = golden-chip spot index)
function santa5(d) {
  const X = xmas5Ensure(); if (!X) return false;
  for (const e of X.gifts) X.g.remove(e.o); X.gifts = [];
  if (!d || !d.drops || !d.drops.length) return true;
  const fresh = d.fresh && (!X.flyId || X.flyId !== d.id);
  const spots = d.drops.filter(x => TREASURE5[x.i] && !(d.taken || {})[x.k]).map(x => { const [sx, sz, sy] = TREASURE5[x.i]; return { k: x.k, i: x.i, x: sx + 0.9, z: sz + 0.6, y: sy }; });
  if (fresh) {
    // fly across the room, high under the ceiling, dropping each present as the sleigh passes over its spot
    X.flyId = d.id; if (X.sleigh) X.g.remove(X.sleigh); X.sleigh = xmas5Sleigh(); X.sleigh.scale.setScalar(1.7); X.g.add(X.sleigh);
    const t0 = performance.now(), dur = 20000, x0 = -58, x1 = 58, h = 11.6;
    X.fly = { t0, dur, x0, x1, h, drops: spots.map(s => ({ s, dropped: false })) };
  } else for (const s of spots) xmas5Land(s, 0);
  needs = true; return true;
}
function xmas5Land(s, fromY) {
  const X = XM5; if (!X) return;
  const o = xmas5Gift(s.k, s.i | 0); const e = { k: s.k, o, x: s.x, z: s.z, y: s.y, busy: false, fall: fromY ? { y: fromY, v: 0 } : null };
  o.position.set(s.x, fromY || s.y + 0.32, s.z); X.g.add(o); X.gifts.push(e);
}
function xmas5Step(t) {
  const X = XM5; if (!X || X.scene !== scene) return;
  const dt = Math.min(0.05, (t - (X.last || t)) / 1000); X.last = t;
  // snow follows the camera
  if (X.snow) {
    const S = X.snow, p = S.o.geometry.attributes.position.array, cx = cam.position.x, cz = cam.position.z, base = meY || 0;
    S.o.position.set(cx, base, cz);
    for (let i = 0; i < S.N; i++) { p[i * 3 + 1] -= S.sp[i] * dt; p[i * 3] += Math.sin(t * 0.0006 + i) * 0.12 * dt; if (p[i * 3 + 1] < 0) { p[i * 3 + 1] = 12 + Math.random(); p[i * 3] = xmas5Out((Math.random() - 0.5) * 44); p[i * 3 + 2] = (Math.random() - 0.5) * 44; } }
    S.o.geometry.attributes.position.needsUpdate = true;
  }
  if (X.fly && X.sleigh) {
    const F = X.fly, k = (t - F.t0) / F.dur;
    if (k >= 1) { X.g.remove(X.sleigh); X.sleigh = null; for (const d of F.drops) if (!d.dropped) { d.dropped = true; xmas5Land(d.s, d.s.y + 6); } X.fly = null; }
    else {
      const x = F.x0 + (F.x1 - F.x0) * k, z = Math.sin(k * Math.PI * 2) * 14 - 4, y = F.h + Math.sin(t * 0.004) * 0.25;
      X.sleigh.position.set(x, y, z); X.sleigh.rotation.y = -Math.atan2(Math.cos(k * Math.PI * 2) * 14 * 2 * Math.PI, F.x1 - F.x0) * 0.6;
      X.sleigh.children.forEach(c => { if (c.userData.deer != null) c.children.forEach(l => { if (l.userData.leg != null) l.rotation.z = Math.sin(t * 0.012 + c.userData.deer) * 0.6; }); });
      for (const d of F.drops) if (!d.dropped && Math.abs(d.s.x - x) < 2.5) { d.dropped = true; xmas5Land(d.s, Math.min(y - 0.3, d.s.y + 9)); }
    }
  }
  for (const e of X.gifts) {
    if (e.fall) { e.fall.v += 9.8 * dt * 0.55; e.fall.y -= e.fall.v * dt; if (e.fall.y <= e.y + 0.32) { e.fall = null; e.o.position.y = e.y + 0.32; } else { e.o.position.y = e.fall.y; e.o.rotation.y += dt * 3; continue; } }
    e.o.rotation.y = t * 0.0012 + e.x; e.o.position.y = e.y + 0.32 + Math.abs(Math.sin(t * 0.003 + e.z)) * 0.08;
    if (!e.busy && me && !bd && Math.abs(meY - e.y) < 1 && Math.hypot(mePos.x - e.x, mePos.z - e.z) < 1.1 && opts.onPresent) { e.busy = true; opts.onPresent(e.k); }
  }
  needs = true;
}
// the server answered: ok = you got it, gone = someone else did (or it expired)
function presentTaken5(k, how) {
  const X = XM5; if (!X) return; const e = X.gifts.find(g => g.k === k); if (!e) return;
  if (how === 'retry') { e.busy = false; return; }
  X.gifts.splice(X.gifts.indexOf(e), 1); const o = e.o, t0 = performance.now(), y0 = o.position.y;
  anim.push(function pop(t) { const q = (t - t0) / 700; if (q >= 1 || !o.parent) { X.g.remove(o); anim.splice(anim.indexOf(pop), 1); return; } o.position.y = y0 + q * 1.6; o.scale.setScalar(1 + q * 0.8); o.rotation.y += 0.3; needs = true; });
}

/* =====================================================================================================
   SKY RUN: a parkour course that spirals up around the Grand Wheel to a summit under the glass dome.
   Three themed stretches, each one teaching a new move:
     1. CHIP TOWERS  - solid stacks of giant poker chips standing on the floor (easy hops)
     2. CARD BRIDGE  - giant cards hanging from brass cables that slide in and out (time your jump)
     3. HIGH ROLLER  - spinning roulette discs on gold spindles and floating dice that bob (they carry you)
   Space jumps (with a little forgiveness: a jump pressed just before landing or just after stepping off
   still counts). Two checkpoints; C goes back to your last one. A pulsing ring marks the next piece.
   ===================================================================================================== */
const PK5 = { list: [], cx: 0, cz: 11, cps: [], run: null, best: 0, el: null, top: [], movers: [] };
let pkVy = 0, pkAir = false, pkJump = false, pkBase = 0, pkStand = null, pkLand = 0, pkCoy = 0, pkBuf = 0;
const PK_G = 21, PK_V = 7.4, PK_STEP = 0.36;   // gravity, jump speed (about 1.3 m high), how high you can step without jumping
let PK_A0 = 2.5;   // where START sits around the launch pad (5.34: behind it on the right, clear of the doors walkway and of Money Row; 5.32 had 1.45, 5.30 had -0.42)

/* The terrace course (5.x big update): a squared spiral that hugs the parapets, winds two laps inward and climbs
   about 27 m to a summit beside the mast. Pieces are spaced along the path; each section adds a new mix. */
function pkLayoutBig() {
  const S = SKY5, E = -52.6, HOP = 3.4, L = [];
  const W = [[E, S.door], [E, 30.4], [-74.6, 30.4], [-74.6, 65.6], [E, 65.6], [E, 52.2], [-57.2, 52.2], [-57.2, 35], [-70, 35], [-70, 61], [-57.2, 61], [-57.2, 55.4], [S.cx, S.cz + 3.4]];
  L.push({ x: W[0][0], z: W[0][1], r: 1.45, top: 0.12, th: 0.12, ry: 0, kind: 'start' });
  const pts = []; let need = HOP;
  for (let k = 1; k < W.length; k++) {
    const [ax, az] = W[k - 1], [bx, bz] = W[k], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len; let d = need;
    while (d <= len + 1e-6) { pts.push({ x: ax + ux * d, z: az + uz * d, ux, uz }); d += HOP; }
    need = d - len;
  }
  const last = W[W.length - 1]; while (pts.length && Math.hypot(pts[pts.length - 1].x - last[0], pts[pts.length - 1].z - last[1]) < HOP * 0.9) pts.pop();
  const secs = [['card', 'card', 'beam', 'card', 'card', 'beam', 'card', 'die', 'stack'], ['die', 'disc', 'disc', 'die', 'beam', 'disc', 'die', 'card', 'disc'],
    ['card', 'die', 'card', 'disc', 'beam', 'die', 'card', 'disc', 'die'], ['disc', 'die', 'disc', 'beam', 'card', 'die', 'disc', 'card', 'beam'], ['beam', 'die', 'card', 'disc', 'die', 'beam', 'die', 'disc', 'card']];
  let cpn = 0, sec = -1, si = 0;
  pts.forEach((q, k) => {
    const i = k + 1, top = 0.12 + i * 0.44, ry = Math.atan2(-q.uz, q.ux); let kind;
    if (i <= 5) kind = 'stack';
    else if ((i - 6) % 10 === 0 && i < pts.length - 3) { kind = 'cp'; sec++; si = 0; }
    else { const L2 = secs[Math.max(0, sec) % secs.length]; kind = L2[si++ % L2.length]; }
    const base = { x: q.x, z: q.z, top, ry, kind, n: i };
    if (kind === 'cp') L.push(Object.assign(base, { r: 1.35, th: 0.34, cpn: ++cpn }));
    else if (kind === 'stack') L.push(Object.assign(base, { r: 1.0, th: 0.16 }));
    else if (kind === 'card') L.push(Object.assign(base, { rx: 1.0, rz: 0.85, th: 0.16, mv: { type: 'slide', dx: q.uz, dz: -q.ux, amp: 0.6, per: 3.6, ph: i * 1.3 } }));
    else if (kind === 'beam') L.push(Object.assign(base, { rx: 1.6, rz: 0.55, th: 0.26 }));
    else if (kind === 'die') L.push(Object.assign(base, { rx: 0.7, rz: 0.7, ry: 0, th: 1.36, mv: { type: 'bob', amp: 0.2, per: 2.8, ph: i * 0.9 } }));
    else L.push(Object.assign(base, { r: 1.3, th: 0.22, mv: { type: 'spin', w: (i % 2 ? 0.5 : -0.5) } }));
  });
  L.push({ x: last[0], z: last[1], r: 2.2, top: 0.12 + (pts.length + 1) * 0.44, th: 0.5, ry: 0, kind: 'summit' });
  for (const p of L) { p.bx = p.x; p.bz = p.z; p.btop = p.top; p.ang = 0; }
  return L;
}
function pkLayout() {
  if (PK5.big) return pkLayoutBig();
  const L = [], cx = PK5.cx, cz = PK5.cz, at = (th, r) => [cx + Math.sin(th) * r, cz + Math.cos(th) * r], R = PK5.R || 8.6, K = R / 8.6, ST = 0.405 / K;
  if (PK5.big) PK_A0 = Math.PI / 2;   // the terrace: START faces the doorway
  // the START pad sits on the floor beside the launch pad (PK_A0)
  { const [x, z] = at(PK_A0, R + 1.6); L.push({ x, z, r: 1.45, top: 0.12, th: 0.12, ry: 0, kind: 'start' }); }
  const plan = ['stack', 'stack', 'stack', 'stack', 'stack', 'cp', 'card', 'card', 'card', 'card', 'beam', 'die', 'cp', 'disc', 'disc', 'die', 'disc', 'disc', 'die', 'beam', 'die'];
  if (PK5.big) plan.push('cp', 'stack', 'card', 'card', 'beam', 'disc', 'die', 'card', 'disc', 'die', 'beam', 'stack', 'die');
  const N = plan.length; let cpn = 0;
  plan.forEach((kind, k) => {
    const i = k + 1, th = PK_A0 - i * ST, wob = kind === 'stack' || kind === 'card' ? [0, 0.5, -0.4, 0.3, -0.5][i % 5] : 0, [x, z] = at(th, R + wob);
    const top = 0.12 + i * 0.44, ry = -th + Math.PI / 2, base = { x, z, top, ry, kind, n: i, th0: th };
    if (kind === 'cp') L.push(Object.assign(base, { r: 1.35, th: 0.34, cpn: ++cpn }));
    else if (kind === 'stack') L.push(Object.assign(base, { r: 1.0, th: 0.16 }));
    else if (kind === 'card') L.push(Object.assign(base, { rx: 1.0, rz: 0.8, th: 0.16, mv: { type: 'slide', dx: Math.sin(th), dz: Math.cos(th), amp: 0.75, per: 3.6, ph: i * 1.3 } }));
    else if (kind === 'beam') L.push(Object.assign(base, { rx: 1.75, rz: 0.5, th: 0.26 }));
    else if (kind === 'die') L.push(Object.assign(base, { rx: 0.68, rz: 0.68, th: 1.36, mv: { type: 'bob', amp: 0.22, per: 2.8, ph: i * 0.9 } }));
    else if (kind === 'disc') L.push(Object.assign(base, { r: 1.3, th: 0.22, mv: { type: 'spin', w: (i % 2 ? 0.55 : -0.55) } }));
  });
  // the summit: a round gold stage at the back of the dome
  { const th = PK_A0 - (N + 1.25) * ST, [x, z] = at(th, R - 0.4); L.push({ x, z, r: 2.1, top: 0.12 + (N + 1) * 0.44, th: 0.5, ry: 0, kind: 'summit' }); }
  for (const p of L) { p.bx = p.x; p.bz = p.z; p.btop = p.top; p.ang = 0; }
  return L;
}
// is (x, z) on platform p (grown by m)?
function pkIn(p, x, z, m) {
  if (p.r) return Math.hypot(x - p.x, z - p.z) <= p.r + m;
  const dx = x - p.x, dz = z - p.z, c = Math.cos(p.ry), s = Math.sin(p.ry), lx = dx * c - dz * s, lz = dx * s + dz * c;
  return Math.abs(lx) <= p.rx + m && Math.abs(lz) <= p.rz + m;
}
// the highest platform top at (x, z) between lo and hi
function pkTopAt(x, z, lo, hi) { let b = null, bp = null; for (const p of PK5.all || PK5.list) if ((PK5.a > 0.5 || p.kind === 'start' || p.kind === 'lift') && p.top >= lo && p.top <= hi && pkIn(p, x, z, 0.12) && (b == null || p.top > b)) { b = p.top; bp = p; } return bp; }
// push a body at height y out of the side of any platform it would walk into
function pkBlock(nx, nz, y) {
  for (const p of PK5.all || PK5.list) {
    if (PK5.a <= 0.5 && p.kind !== 'start' && p.kind !== 'lift') continue;
    if (y >= p.top - PK_STEP || y + 1.6 <= p.top - p.th) continue;
    if (p.r) { const dx = nx - p.x, dz = nz - p.z, d = Math.hypot(dx, dz), rr = p.r + ME_R * 0.8; if (d < rr) { nx = p.x + dx / (d || 1) * rr; nz = p.z + (d ? dz / d : 1) * rr; } continue; }
    const c = Math.cos(p.ry), s = Math.sin(p.ry), dx = nx - p.x, dz = nz - p.z; let lx = dx * c - dz * s, lz = dx * s + dz * c;
    const ex = p.rx + ME_R * 0.8, ez = p.rz + ME_R * 0.8; if (Math.abs(lx) >= ex || Math.abs(lz) >= ez) continue;
    if (ex - Math.abs(lx) < ez - Math.abs(lz)) lx = Math.sign(lx || 1) * ex; else lz = Math.sign(lz || 1) * ez;
    nx = p.x + lx * c + lz * s; nz = p.z - lx * s + lz * c;
  }
  return [nx, nz];
}
// where you land coming down from `from` to `to` at (x, z): parkour tops, the balcony, the stairs or the floor
function pkLandAt(x, z, from, to) {
  let best = null, bp = null;
  const p = pkTopAt(x, z, to, from); if (p) { best = p.top; bp = p; }
  const s = stairAt5(x, z), cand = [s ? stairH5(s, x) : 0]; if (inMezz5(x, z)) cand.push(UP5);
  for (const c of cand) if (c >= to && c <= from && (best == null || c > best)) { best = c; bp = null; }
  return best == null ? null : { y: best, p: bp };
}
// one frame of vertical movement; nx, nz is where you're trying to go. Returns the allowed spot.
function pkMove(nx, nz, sec) {
  if (pkJump && (!pkAir || (pkCoy && performance.now() - pkCoy < 140))) { const was = pkStand || (pkAir ? pkCoyP : null); pkAir = true; pkVy = PK_V; pkBase = meY; pkCoy = 0; pkStand = null; if (was && was.kind === 'start') pkStart(); }
  pkJump = false;
  [nx, nz] = pkBlock(nx, nz, meY);
  if (!pkAir) {
    if (pkStand) {   // standing on a platform: stay on it, or step off and fall
      if (pkIn(pkStand, nx, nz, 0.12)) { meY = pkStand.top; return [nx, nz]; }
      const q = pkTopAt(nx, nz, meY - 0.75, meY + PK_STEP); if (q) { pkStand = q; meY = q.top; return [nx, nz]; }
      if (pkStand.kind === 'start') { pkStart(); }
      pkCoyP = pkStand; pkStand = null; if (meY > 0.13) { pkAir = true; pkVy = 0; pkBase = meY; pkCoy = performance.now(); } else meY = 0; return [nx, nz];
    }
    // on the floor, the stairs or the balcony: a parkour top within a small step counts too (the START pad)
    const q = pkTopAt(nx, nz, meY - 0.05, meY + PK_STEP); if (q) { pkStand = q; meY = q.top; pkOnPad(q); return [nx, nz]; }
    let y = surf5(nx, nz, meY);
    if (y == null) { y = surf5(nx, mePos.z, meY); if (y != null) nz = mePos.z; else { y = surf5(mePos.x, nz, meY); if (y != null) nx = mePos.x; else { nx = mePos.x; nz = mePos.z; y = meY; } } }
    meY = y; return [nx, nz];
  }
  // in the air: the side of a staircase is a wall
  const sw = (x, z) => { const st = stairAt5(x, z); return st && stairH5(st, x) > meY + PK_STEP; };
  if (sw(nx, nz)) { if (!sw(nx, mePos.z)) nz = mePos.z; else if (!sw(mePos.x, nz)) nx = mePos.x; else { nx = mePos.x; nz = mePos.z; } }
  pkVy -= PK_G * sec; let ny = meY + pkVy * sec;
  if (pkVy > 0) for (const p of PK5.all || PK5.list) { const b = p.top - p.th; if (meY + 1.6 <= b + 0.01 && ny + 1.6 > b && pkIn(p, nx, nz, -0.1)) { ny = b - 1.6; pkVy = 0; } }
  if (pkVy <= 0) {
    const l = pkLandAt(nx, nz, meY + 0.02, ny);
    if (l) { meY = l.y; pkAir = false; pkVy = 0; pkCoy = 0; pkStand = l.p; pkLand = performance.now(); if (pkBuf && pkLand - pkBuf < 160) pkJump = true; pkBuf = 0; if (l.p) pkOnPad(l.p); else pkFell(); return [nx, nz]; }
  }
  meY = Math.max(0, ny); if (meY === 0) { pkAir = false; pkVy = 0; pkStand = null; pkFell(); }
  return [nx, nz];
}
let pkCoyP = null;
function pkJumpNow() { if (!me || seated) return; if (!pkAir || (pkCoy && performance.now() - pkCoy < 140)) pkJump = true; else pkBuf = performance.now(); }
// does this frame need the jump physics? (a jump, a fall, standing on the course, or stepping onto its START pad)
function pkWant(nx, nz) { return pkJump || pkAir || !!pkStand || !!pkTopAt(nx, nz, meY - 0.05, meY + PK_STEP); }
// keep you where you are when walking starts again (unstick would otherwise drop you to the floor)
function pkHold() { if (pkStand && pkIn(pkStand, mePos.x, mePos.z, 0.12)) { meY = pkStand.top; return true; } if (pkAir) { const l = pkLandAt(mePos.x, mePos.z, meY + 0.02, -1); pkAir = false; pkVy = 0; pkStand = l && l.p; meY = l ? l.y : 0; return !!pkStand; } pkStand = null; return false; }
// walking to a table / the shop by clicking: step down off the course first
function pkDrop() { if (!pkStand && !pkAir) return; pkStand = null; pkAir = false; pkVy = 0; pkJump = false; if (PK5.run && PK5.run.done == null) PK5.run = null; pkHud();
  const s = stairAt5(mePos.x, mePos.z); meY = s ? stairH5(s, mePos.x) : inMezz5(mePos.x, mePos.z) && meY > UP5 - 0.6 ? UP5 : 0; const [x, z] = resolve(mePos.x, mePos.z, lvl5(meY)); mePos.set(x, 0, z); if (me) me.position.set(x, meY, z); }

/* ---------- the timed run ---------- */
function pkStart() { PK5.run = { t0: performance.now(), cp: null, fell: false }; pkHud(); if (opts.onParkour) opts.onParkour({ act: 'start' }); }
function pkOnPad(p) {
  const R = PK5.run;
  if (p.kind === 'start') { if (R && !R.done) { PK5.run = null; pkHud(); } return; }
  if (!R || R.done) return;
  R.fell = false; R.idx = Math.max(R.idx || 0, PK5.list.indexOf(p));
  if (p.kind === 'cp' && (!R.cp || R.cp.n < p.n)) { R.cp = p; pkToast('Checkpoint ' + p.cpn); }
  if (p.kind === 'summit') { R.done = performance.now() - R.t0; pkToast('Summit! ' + pkFmt(R.done)); if (typeof fireworks5 === 'function') fireworks5(5); if (opts.onParkour) opts.onParkour({ act: 'finish', ms: Math.round(R.done) }); setTimeout(() => { if (PK5.run === R) { PK5.run = null; pkHud(); } }, 7000); }
  pkHud();
}
function pkFell() { const R = PK5.run; if (!R || R.done) return; R.fell = true; pkHud(); }
function pkBack() {   // C: back to your last checkpoint (or the start)
  const R = PK5.run; if (!R || R.done || !me) return false;
  const p = R.cp || PK5.list[0]; meY = p.top; mePos.set(p.x, 0, p.z); pkStand = p; pkAir = false; pkVy = 0; pkCoy = 0; pkBuf = 0; R.fell = false; R.idx = PK5.list.indexOf(p);
  if (!R.cp) PK5.run = null; me.position.set(p.x, meY, p.z); pkHud(); return true;
}
const pkFmt = ms => { const s = ms / 1000, m = Math.floor(s / 60); return (m ? m + ':' + String(Math.floor(s % 60)).padStart(2, '0') : Math.floor(s)) + '.' + String(Math.floor(ms % 1000 / 10)).padStart(2, '0'); };
function pkHud() {
  if (!mounted) return;
  let el = PK5.el; if (!el || !el.isConnected) { el = PK5.el = document.createElement('div'); el.className = 'pkhud'; mounted.appendChild(el); }
  const R = PK5.run; el.style.display = R ? '' : 'none'; if (!R) return;
  const t = R.done != null ? R.done : performance.now() - R.t0;
  el.innerHTML = '<small>SKY RUN</small><b>' + pkFmt(t) + '</b>' + (PK5.best ? '<small>Best ' + pkFmt(PK5.best) + '</small>' : '') +
    (R.fell ? '<em>Fell! <kbd>C</kbd> ' + (R.cp ? 'back to checkpoint' : 'start over') + '</em>' : R.done != null ? '<em>Summit reached</em>' : '') +
    (R.done != null && PK5.top.length ? '<ol>' + PK5.top.slice(0, 5).map(x => '<li' + (x.me ? ' class="me"' : '') + '><span>' + String(x.name).replace(/[<>&"]/g, '') + '</span><i>' + pkFmt(x.ms) + '</i></li>').join('') + '</ol>' : '');
}
function pkToast(t) { if (!mounted) return; const d = document.createElement('div'); d.className = 'pktoast'; d.textContent = t; mounted.appendChild(d); setTimeout(() => d.remove(), 2200); }
// Calm floor: the course stays tucked away (only the START pad and its arch show) until you walk up to START,
// start a run, or are up on it. Then it fades in, and fades back out once you've walked away.
function pkFade(t) {
  if (!PK5.fadeObjs) {
    PK5.fadeObjs = []; PK5.fadeMats = new Set();
    for (const [k, e] of INST) if (e.mesh && k.startsWith('pk5') && !['pk5chipstart', 'pk5post', 'pk5postb'].includes(k)) PK5.fadeObjs.push(e.mesh);
    PK5.fadeObjs.push(...PK5.extra);
    for (const o of PK5.fadeObjs) o.traverse(c => { if (c.material) [].concat(c.material).forEach(m => { if (m.userData.pkBase == null) { m.userData.pkBase = m.opacity; m.userData.pkDW = m.depthWrite; } m.transparent = true; PK5.fadeMats.add(m); }); });
    PK5.at = t; PK5.apply = -1;
  }
  const P0 = PK5.list[0], near = Math.hypot(mePos.x - P0.x, mePos.z - P0.z) < 7.5 || (PK5.big && mePos.x < -WALL_X + 1.5), onIt = meY > 0.3 && (PK5.big ? mePos.x < -WALL_X : Math.hypot(mePos.x - PK5.cx, mePos.z - PK5.cz) < (PK5.R || 8.6) + 4.5);
  const want = (PK5.run && PK5.run.done == null) || near || onIt || PK5.force ? 1 : 0, dt = Math.min(0.1, (t - PK5.at) / 1000); PK5.at = t;
  PK5.a = want ? Math.min(1, PK5.a + dt * 1.6) : Math.max(0, PK5.a - dt * 0.9);
  if (Math.abs(PK5.a - PK5.apply) < 0.004) return; PK5.apply = PK5.a;
  const vis = PK5.a > 0.01; for (const o of PK5.fadeObjs) o.visible = vis;
  for (const m of PK5.fadeMats) { m.opacity = m.userData.pkBase * PK5.a; m.depthWrite = m.userData.pkDW && PK5.a > 0.6; }
}
// moving pieces: slide, bob or spin, and carry you along when you're standing on one
function pkMovers(t) {
  const s = t / 1000, dt = PK5.mt ? Math.min(0.1, s - PK5.mt) : 0; PK5.mt = s;
  for (const p of PK5.movers) {
    const m = p.mv, ox = p.x, oz = p.z;
    if (m.type === 'slide') { const o = Math.sin((s / m.per) * Math.PI * 2 + m.ph) * m.amp; p.x = p.bx + m.dx * o; p.z = p.bz + m.dz * o; }
    else if (m.type === 'bob') p.top = p.btop + Math.sin((s / m.per) * Math.PI * 2 + m.ph) * m.amp;
    else if (m.type === 'spin') p.ang += m.w * dt;
    else if (m.type === 'lift') {   // an elevator: rides up when someone stands on it at the bottom, back down when someone steps on at the top or it sits empty
      const on = pkStand === p && !pkAir, atLo = p.top <= m.lo + 0.001, atHi = p.top >= m.hi - 0.001;
      if (!on) m.fresh = false;   // a rider who just arrived has to step off before stepping on counts again
      m.wait = on && !m.fresh ? m.wait + dt : 0; m.idle = on ? 0 : (m.idle || 0) + dt;
      const call = !on && me && meY > UP5 - 0.5 && pkIn(p, mePos.x, mePos.z, 0.3);   // someone waiting upstairs calls it
      if (m.dir === 0 && atLo && ((on && m.wait > 0.5) || call)) { m.dir = 1; m.rider = on; }
      else if (m.dir === 0 && atHi && ((on && m.wait > 0.5) || m.idle > 6)) { m.dir = -1; m.rider = on; }
      if (m.dir) { m.u = Math.max(0, Math.min(1, m.u + m.dir * dt / m.dur)); const e = m.u * m.u * (3 - 2 * m.u); p.top = m.lo + (m.hi - m.lo) * e; if (m.u === 0 || m.u === 1) { m.dir = 0; m.fresh = !!m.rider; m.rider = false; m.wait = 0; } }
    }
    if (p.obj) { p.obj.position.set(p.x, p.top, p.z); if (m.type === 'spin') p.disc.rotation.y = p.ang; }
    if (pkStand === p && !pkAir && me) {
      let x = mePos.x + (p.x - ox), z = mePos.z + (p.z - oz);
      if (m.type === 'spin') { const a = m.w * dt, c = Math.cos(a), sn = Math.sin(a), dx = x - p.x, dz = z - p.z; x = p.x + dx * c + dz * sn; z = p.z - dx * sn + dz * c; }
      mePos.x = x; mePos.z = z; meY = p.top; me.position.set(x, meY, z);
    }
  }
}
// the pulsing ring over the next piece, and a puff of dust where you land
function pkFx(t) {
  const R = PK5.run, mk = PK5.mark;
  if (mk) {
    const nx = R && R.done == null ? PK5.list[(R.idx || 0) + 1] : null;
    mk.visible = !!nx && PK5.a > 0.5;
    if (mk.visible) { const k = 0.5 + 0.5 * Math.sin(t * 0.006); mk.position.set(nx.x, nx.top + 0.06, nx.z); const r = (nx.r || Math.max(nx.rx, nx.rz)) * (0.9 + k * 0.12); mk.children[0].scale.set(r, r, 1); mk.children[0].material.opacity = 0.45 + k * 0.4; mk.children[1].position.y = 1.5 + k * 0.25; mk.children[1].rotation.y = t * 0.002; }
  }
  const pf = PK5.puff;
  if (pf) {
    if (pkLand && pkLand !== PK5.lastLand) { PK5.lastLand = pkLand; if (pkStand) { pf.position.set(mePos.x, meY + 0.03, mePos.z); pf.visible = true; } }
    if (pf.visible) { const a = (performance.now() - PK5.lastLand) / 420; if (a >= 1) pf.visible = false; else { const r = 0.35 + a * 1.1; pf.scale.set(r, r, 1); pf.material.opacity = 0.55 * (1 - a); } }
  }
}
function stepPk(t) { if (PK5.spin) PK5.spin(t); if (PK5.list.length) { pkMovers(t); pkFade(t); pkFx(t); } if (PK5.run && PK5.run.done == null && PK5.el) { const b = PK5.el.querySelector('b'); if (b) b.textContent = pkFmt(performance.now() - PK5.run.t0); } }

/* ---------- building it: giant casino pieces (cards, chips, dice, gold bars) ---------- */
// a big poker-chip face: coloured disc, white edge inserts, a gold inner ring and a label
function pkChipTop(col, label, sub) {
  const t = canvasTex(512, 512, (g, w, h) => {
    const c = w / 2; g.fillStyle = col; g.beginPath(); g.arc(c, c, c, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fbf6ea'; for (let k = 0; k < 8; k++) { g.save(); g.translate(c, c); g.rotate(k / 8 * Math.PI * 2); g.fillRect(-26, -c + 4, 52, 58); g.restore(); }
    g.strokeStyle = '#fbf6ea'; g.lineWidth = 6; g.setLineDash([18, 14]); g.beginPath(); g.arc(c, c, c * 0.7, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.strokeStyle = '#e8c46a'; g.lineWidth = 8; g.beginPath(); g.arc(c, c, c * 0.6, 0, Math.PI * 2); g.stroke();
    const inner = g.createRadialGradient(c, c - 30, 10, c, c, c * 0.58); inner.addColorStop(0, '#ffffff22'); inner.addColorStop(1, '#00000033'); g.fillStyle = inner; g.beginPath(); g.arc(c, c, c * 0.58, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff8e6'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 76; g.font = '900 ' + fs + 'px Inter, Arial, sans-serif'; while (g.measureText(label).width > c * 1.02 && fs > 30) { fs -= 4; g.font = '900 ' + fs + 'px Inter, Arial, sans-serif'; }
    g.shadowColor = '#0008'; g.shadowBlur = 8; g.fillText(label, c, sub ? c - 22 : c); if (sub) { g.font = '800 34px Inter, Arial, sans-serif'; g.fillStyle = '#e8c46a'; g.fillText(sub, c, c + 44); }
  });
  return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22, roughness: 0.35 });
}
function pkChipSide(col) { const t = canvasTex(512, 32, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf6ea'; for (let k = 0; k < 12; k++) g.fillRect(k * w / 12 + 12, 0, 18, h); g.fillStyle = '#0003'; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3); }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.15, roughness: 0.4 }); }
function pkCardFace(rank, suit) {
  const t = canvasTex(256, 360, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); const red = suit === '♥' || suit === '♦', ink = red ? '#c8102e' : '#141414';
    g.strokeStyle = '#d8cfb8'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = ink; g.textAlign = 'center'; g.font = '700 58px Georgia'; g.fillText(rank, 36, 66); g.font = '46px Georgia'; g.fillText(suit, 36, 112);
    g.save(); g.translate(w, h); g.rotate(Math.PI); g.font = '700 58px Georgia'; g.fillText(rank, 36, 66); g.font = '46px Georgia'; g.fillText(suit, 36, 112); g.restore();
    g.font = '170px Georgia'; g.textBaseline = 'middle'; g.fillText(suit, w / 2, h / 2 + 6);
  });
  return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.18, roughness: 0.45 });
}
// a roulette wheel face: 37 red/black pockets, a green zero, gold frets and a FELT hub
function pkRouletteTop() {
  const t = canvasTex(512, 512, (g, w) => {
    const c = w / 2, N = 37, ord = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
    g.fillStyle = '#3a2410'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
    for (let k = 0; k < N; k++) { const a0 = k / N * Math.PI * 2 - Math.PI / 2, a1 = (k + 1) / N * Math.PI * 2 - Math.PI / 2;
      g.fillStyle = k === 0 ? '#0e7a3c' : k % 2 ? '#b3121f' : '#141414'; g.beginPath(); g.moveTo(c, c); g.arc(c, c, c * 0.97, a0, a1); g.closePath(); g.fill();
      g.save(); g.translate(c, c); g.rotate((a0 + a1) / 2 + Math.PI / 2); g.fillStyle = '#fbf6ea'; g.font = '800 22px Inter, Arial'; g.textAlign = 'center'; g.fillText(String(ord[k]), 0, -c * 0.86); g.restore(); }
    g.strokeStyle = '#e8c46a'; g.lineWidth = 3; for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2 - Math.PI / 2; g.beginPath(); g.moveTo(c + Math.cos(a) * c * 0.55, c + Math.sin(a) * c * 0.55); g.lineTo(c + Math.cos(a) * c * 0.97, c + Math.sin(a) * c * 0.97); g.stroke(); }
    const hub = g.createRadialGradient(c, c - 20, 10, c, c, c * 0.56); hub.addColorStop(0, '#6a4520'); hub.addColorStop(1, '#2a180a'); g.fillStyle = hub; g.beginPath(); g.arc(c, c, c * 0.56, 0, 7); g.fill();
    g.strokeStyle = '#e8c46a'; g.lineWidth = 8; g.beginPath(); g.arc(c, c, c * 0.56, 0, 7); g.stroke(); g.beginPath(); g.arc(c, c, c * 0.2, 0, 7); g.stroke();
    for (let k = 0; k < 4; k++) { g.save(); g.translate(c, c); g.rotate(k * Math.PI / 2); g.fillStyle = '#e8c46a'; g.fillRect(-5, -c * 0.54, 10, c * 0.34); g.restore(); }
    g.fillStyle = '#ffe9a8'; g.font = '900 40px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FELT', c, c);
  });
  return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.2, roughness: 0.3, metalness: 0.1 });
}
function parkour5() {
  PK5.list = pkLayout(); PK5.fadeObjs = null; PK5.extra = []; PK5.a = 0; pkStand = null; pkAir = false; pkVy = 0; pkJump = false; PK5.run = null;
  const CH = ceilH(), { brass } = mat5();
  const edgeM = new THREE.MeshBasicMaterial({ color: 0x5fe6d6, toneMapped: false });
  const goldM = new THREE.MeshStandardMaterial({ color: 0xf0c85a, metalness: 1, roughness: 0.2, emissive: 0x4a3000, emissiveIntensity: 0.5 });
  const cardEdge = new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.5 });
  const back = M.cardBack ? M.cardBack.clone() : cardEdge, cabM = brass.clone();
  const faces = [['A', '♠'], ['K', '♥'], ['Q', '♦'], ['J', '♣']].map(([r, su]) => pkCardFace(r, su));
  const chipSet = { start: ['#b3202c', 'START', 'SKY RUN'], cp1: ['#1d58b8', 'CHECKPOINT', '1'], cp2: ['#1d58b8', 'CHECKPOINT', '2'], summit: ['#c99a2e', 'SUMMIT', 'SKY RUN'] };
  for (let k = 1; k <= 9; k++) chipSet['cp' + k] = ['#1d58b8', 'CHECKPOINT', String(k)];
  const chipM = {}; for (const k in chipSet) { const [c, a, b] = chipSet[k], side = pkChipSide(c); chipM[k] = [side, pkChipTop(c, a, b), side]; }
  const stackM = [['#141414'], ['#6a2aa0'], ['#11663f']].map(([c]) => { const side = pkChipSide(c), top = new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }); return [side, top, top]; });
  if (!dieMats) dieMats = dieTex();
  const colM0 = new THREE.MeshStandardMaterial({ color: 0x15171d, roughness: 0.3, metalness: 0.4 });
  const dieM = [dieMats[2], dieMats[3], dieMats[4], dieMats[1], dieMats[0], dieMats[5]].map(m => m.clone());
  const discTop = pkRouletteTop(), darkM = new THREE.MeshStandardMaterial({ color: 0x1a120a, roughness: 0.5 });
  const denom = [['#b3202c', '5'], ['#1d58b8', '25'], ['#11663f', '100'], ['#141414', '500'], ['#6a2aa0', '1K']];
  const towerM = denom.map(([c, l]) => { const side = pkChipSide(c); return [side, pkChipTop(c, l, ''), side]; });
  const glowRing = new THREE.MeshBasicMaterial({ color: 0x5fe6d6, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  let cardN = 0, cpN = 0, stN = 0, rnd = 11; const rr = () => { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; };
  const cables = (g, w, len, ry) => { const c = Math.cos(ry || 0), s2 = Math.sin(ry || 0); for (const sd of [-1, 1]) { const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 6), cabM); cb.position.set(c * w * sd, len / 2, -s2 * w * sd); g.add(cb); } };
  PK5.movers = [];
  for (const p of PK5.list) {
    const y = p.top - p.th / 2, bot = p.top - p.th;
    if (p.mv) {   // moving pieces are their own little groups, origin at the middle of the top face
      const g = new THREE.Group(); g.position.set(p.x, p.top, p.z); g.userData.dyn = true; add(g); PK5.extra.push(g); p.obj = g; PK5.movers.push(p);
      if (p.kind === 'card') {   // a giant playing card on two brass cables
        const k = cardN++ % 4, body = new THREE.Group(); body.rotation.y = p.ry; g.add(body);
        const box = new THREE.Mesh(new THREE.BoxGeometry(p.rx * 2, p.th, p.rz * 2), cardEdge); box.position.y = -p.th / 2; body.add(box);
        const fc = new THREE.Mesh(new THREE.PlaneGeometry(p.rz * 2 - 0.04, p.rx * 2 - 0.04), faces[k]); fc.rotation.set(-Math.PI / 2, 0, Math.PI / 2); fc.position.y = 0.004; body.add(fc);
        const bk = new THREE.Mesh(new THREE.PlaneGeometry(p.rx * 2 - 0.04, p.rz * 2 - 0.04), back); bk.rotation.x = Math.PI / 2; bk.position.y = -p.th - 0.004; body.add(bk);
        const gl = new THREE.Mesh(new THREE.BoxGeometry(p.rx * 2 + 0.04, 0.025, p.rz * 2 + 0.04), edgeM); gl.position.y = -p.th + 0.01; body.add(gl);
        if (PK5.big) { const len = p.top - p.th, pl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, len, 10), brass); pl.position.y = -p.th - len / 2; g.add(pl); }
        else cables(g, p.rx * 0.82, CH - p.top, p.ry);
      } else if (p.kind === 'die') {   // a floating die, a ring of light under it
        const d = new THREE.Mesh(new RoundedBoxGeometry(p.rx * 2, p.th, p.rz * 2, 3, 0.12), dieM); d.position.y = -p.th / 2; d.rotation.y = p.ry; d.castShadow = !lite; g.add(d);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.035, 6, 48), glowRing); ring.rotation.x = Math.PI / 2; ring.position.y = -p.th - 0.35; g.add(ring);
        const ring2 = ring.clone(); ring2.scale.setScalar(0.6); ring2.position.y = -p.th - 0.7; g.add(ring2);
      } else if (p.kind === 'disc') {   // a spinning roulette wheel on a gold spindle
        const disc = new THREE.Group(); g.add(disc); p.disc = disc;
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r * 0.94, p.th, 64), [goldM, discTop, darkM]); cyl.position.y = -p.th / 2; disc.add(cyl);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(p.r, 0.05, 8, 64), goldM); rim.rotation.x = Math.PI / 2; rim.position.y = 0.0; disc.add(rim);
        const gl = new THREE.Mesh(new THREE.TorusGeometry(p.r * 0.96, 0.025, 4, 64), edgeM); gl.rotation.x = Math.PI / 2; gl.position.y = -p.th + 0.01; disc.add(gl);
        inst('pk5spin', () => new THREE.CylinderGeometry(0.07, 0.1, 1, 16), goldM, M4(p.x, bot / 2, p.z, 0, 0, 0, 1, bot, 1));
        inst('pk5spinb', () => new THREE.CylinderGeometry(0.42, 0.5, 0.12, 32), colM0, M4(p.x, 0.06, p.z));
        solids.push({ x: p.x, z: p.z, r: 0.5, pk: true });
      }
      continue;
    }
    if (p.kind === 'start' || p.kind === 'cp' || p.kind === 'summit') {
      const key = p.kind === 'cp' ? 'cp' + (++cpN) : p.kind;
      inst('pk5chip' + key, () => new THREE.CylinderGeometry(1, 1, 1, 64), chipM[key], M4(p.x, y, p.z, 0, p.ry || 0, 0, p.r, p.th, p.r));
      inst('pk5glowr', () => new THREE.TorusGeometry(1, 0.03, 4, 64), edgeM, M4(p.x, bot + 0.02, p.z, Math.PI / 2, 0, 0, p.r * 0.97, p.r * 0.97, 1), { noShadow: true });
      if (p.kind === 'cp') {   // a soft column of light marks each checkpoint
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.85, p.r * 0.95, 3.2, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0x5fe6d6, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
        beam.position.set(p.x, p.top + 1.6, p.z); beam.userData.dyn = true; add(beam); PK5.extra.push(beam);
      }
    } else if (p.kind === 'stack') {   // the top chip of a tower: its value printed on it
      const k = stN++ % denom.length;
      inst('pk5tower' + k, () => new THREE.CylinderGeometry(1, 1, 1, 48), towerM[k], M4(p.x, y, p.z, 0, rr() * 6.28, 0, p.r, p.th, p.r));
      inst('pk5glowr', () => new THREE.TorusGeometry(1, 0.03, 4, 64), edgeM, M4(p.x, p.top - 0.02, p.z, Math.PI / 2, 0, 0, p.r * 1.0, p.r * 1.0, 1), { noShadow: true });
    } else if (p.kind === 'beam') {   // a long gold bar
      inst('pk5bar', () => new RoundedBoxGeometry(1, 1, 1, 2, 0.06), goldM, M4(p.x, y, p.z, 0, p.ry, 0, p.rx * 2, p.th, p.rz * 2));
      inst('pk5glow', () => new THREE.BoxGeometry(1, 1, 1), edgeM, M4(p.x, bot + 0.01, p.z, 0, p.ry, 0, p.rx * 2 + 0.04, 0.025, p.rz * 2 + 0.04), { noShadow: true });
    }
    if (p.kind === 'start') continue;
    // low pieces stand on a tower of chips (a little messy, like a real stack); high ones hang from two brass cables
    if (bot < 3.2) {
      const n = Math.max(1, Math.round(bot / 0.16)), h = bot / n, R0 = (p.r || Math.min(p.rx, p.rz)) * (p.kind === 'stack' ? 0.97 : 0.75), cm = (p.n || 0) % 3;
      for (let k = 0; k < n; k++) inst('pk5stack' + ((k + cm) % 3), () => new THREE.CylinderGeometry(1, 1, 1, 32), stackM[(k + cm) % 3], M4(p.x + (rr() - 0.5) * 0.07, h * (k + 0.5), p.z + (rr() - 0.5) * 0.07, 0, rr() * 6.28, 0, R0, h * 0.96, R0));
    } else if (PK5.big) {   // open air: a slim brass pole down to a little plinth
      inst('pk5pole', () => new THREE.CylinderGeometry(0.07, 0.09, 1, 10), brass, M4(p.x, bot / 2, p.z, 0, 0, 0, p.kind === 'summit' ? 3 : 1, bot, p.kind === 'summit' ? 3 : 1));
      inst('pk5poleb', () => new THREE.CylinderGeometry(0.3, 0.36, 0.14, 20), colM0, M4(p.x, 0.07, p.z));
      solids.push({ x: p.x, z: p.z, r: p.kind === 'summit' ? 0.4 : 0.3, pk: true });
    } else {
      const c = Math.cos(p.ry || 0), s2 = Math.sin(p.ry || 0), w = (p.r || p.rx) * 0.82, len = CH - p.top;
      for (const sd of [-1, 1]) { const ox = c * w * sd, oz = -s2 * w * sd;
        inst('pk5cab', () => new THREE.CylinderGeometry(0.018, 0.018, 1, 6), cabM, M4(p.x + ox, p.top + len / 2, p.z + oz, 0, 0, 0, 1, len, 1), { noShadow: true }); }
    }
    if (bot < 3.2) solids.push({ x: p.x, z: p.z, r: (p.r || Math.max(p.rx, p.rz)) + 0.1, pk: true });
  }
  // the next-piece marker and the landing puff
  { const mk = new THREE.Group(); mk.userData.dyn = true; mk.visible = false;
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); ring.rotation.x = -Math.PI / 2; mk.add(ring);
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), new THREE.MeshBasicMaterial({ color: 0xffd34a, toneMapped: false })); arrow.rotation.x = Math.PI; mk.add(arrow);
    add(mk); PK5.mark = mk; }
  { const pf = new THREE.Mesh(new THREE.RingGeometry(0.7, 1.0, 40), new THREE.MeshBasicMaterial({ color: 0xfff3d0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); pf.rotation.x = -Math.PI / 2; pf.userData.dyn = true; pf.visible = false; add(pf); PK5.puff = pf; }
  // the summit: a spinning gold trophy and a lit sign
  const S = PK5.list[PK5.list.length - 1];
  const cup = new THREE.Group(), toC = Math.atan2(PK5.cx - S.x, PK5.cz - S.z); cup.position.set(S.x + Math.sin(toC) * 1.25, S.top, S.z + Math.cos(toC) * 1.25);   // at the edge, so you land beside it
  cup.userData.dyn = true; add(cup); PK5.extra.push(cup);
  const colM = new THREE.MeshStandardMaterial({ color: 0x15171d, roughness: 0.3, metalness: 0.4 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.3, 32), colM); base.position.y = 0.15; cup.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.6, 16), goldM); stem.position.y = 0.6; cup.add(stem);
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), goldM); bowl.rotation.x = Math.PI; bowl.position.y = 1.32; cup.add(bowl);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 40), goldM); lip.rotation.x = Math.PI / 2; lip.position.y = 1.32; cup.add(lip);
  for (const sd of [-1, 1]) { const hh = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 24, Math.PI), goldM); hh.position.set(sd * 0.44, 1.12, 0); hh.rotation.z = sd * Math.PI / 2; cup.add(hh); }
  solids.push({ x: S.x, z: S.z, r: 0.5, lvl: 9 });
  PK5.cup = cup;
  PK5.extra.push(sign('SUMMIT', S.x, S.top + 3.0, S.z, '#ffd34a', 3.2, Math.atan2(PK5.cx - S.x, PK5.cz - S.z) + Math.PI));
  // the START arch: two gold posts you walk between, the sign up high
  const P0 = PK5.list[0], face = Math.atan2(P0.x - PK5.cx, P0.z - PK5.cz);
  const ax = P0.x + Math.sin(face) * 1.75, az = P0.z + Math.cos(face) * 1.75;
  for (const sd of [-1, 1]) { const px = ax + Math.cos(face) * sd * 1.35, pz = az - Math.sin(face) * sd * 1.35;
    inst('pk5post', () => new THREE.CylinderGeometry(0.06, 0.07, 1, 12), goldM, M4(px, 1.6, pz, 0, 0, 0, 1, 3.2, 1));
    inst('pk5postb', () => new THREE.SphereGeometry(0.12, 16, 10), goldM, M4(px, 3.25, pz), { noShadow: true });
    solids.push({ x: px, z: pz, r: 0.28 }); }
  sign('SKY RUN  ·  SPACE TO JUMP', ax, 3.0, az, '#5fe6d6', 3.4, face);
  { const s3 = sign('SKY RUN  ·  SPACE TO JUMP', ax, 3.0, az, '#5fe6d6', 3.4, face + Math.PI); void s3; }
  liftHL5();
  PK5.spin = t => { if (PK5.cup) PK5.cup.rotation.y = t * 0.0006; };
}

/* ---------- the High Limit express lift: a glass elevator from the Table Games room up to the High Limit balcony ---------- */
function liftHL5() {
  const x = -35.5, z = 0.45, hw = 1.1, Y = UP5, { brass } = mat5();
  const p = { x, z, bx: x, bz: z, rx: hw, rz: hw, ry: 0, top: 0.12, btop: 0.12, th: 0.2, kind: 'lift', ang: 0, mv: { type: 'lift', lo: 0.12, hi: Y + 0.02, dur: 3.2, fresh: false, u: 0, dir: 0, wait: 0 } };
  const goldM = new THREE.MeshStandardMaterial({ color: 0xf0c85a, metalness: 1, roughness: 0.22, emissive: 0x3a2600, emissiveIntensity: 0.5 });
  const g = new THREE.Group(); g.position.set(x, p.top, z); g.userData.dyn = true; add(g); p.obj = g;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.2, hw * 2), new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.35, metalness: 0.2 })); floor.position.y = -0.1; g.add(floor);
  const inlay = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 40), new THREE.MeshBasicMaterial({ color: 0xffd66b, toneMapped: false })); inlay.rotation.x = -Math.PI / 2; inlay.position.y = 0.006; g.add(inlay);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 0.06, 0.05, hw * 2 + 0.06), goldM); trim.position.y = -0.02; g.add(trim);
  // the shaft: gold posts, glass on three sides (open toward -z), a lit crown and a sign
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdfeef2, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const H = Y + 3.2;
  for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) inst('hl5post', () => new THREE.CylinderGeometry(0.05, 0.05, 1, 10), goldM, M4(x + px * (hw + 0.08), H / 2, z + pz * (hw + 0.08), 0, 0, 0, 1, H, 1));
  for (const [ox, oz, w, ry] of [[-(hw + 0.08), 0, hw * 2, Math.PI / 2], [hw + 0.08, 0, hw * 2, Math.PI / 2], [0, hw + 0.08, hw * 2, 0]]) {
    for (const [y0, y1] of [[0, Y - 0.25], [Y + 0.15, H]]) { const pn = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.16, y1 - y0), glass); pn.position.set(x + ox, (y0 + y1) / 2, z + oz); pn.rotation.y = ry; pn.renderOrder = 1; add(pn); }
    for (const yy of [0.04, Y - 0.25, Y + 0.15, H]) inst('hl5band', () => new THREE.BoxGeometry(1, 1, 1), goldM, M4(x + ox, yy, z + oz, 0, ry, 0, w + 0.2, 0.06, 0.06), { noShadow: true });
  }
  inst('hl5crown', () => new THREE.BoxGeometry(1, 1, 1), goldM, M4(x, H, z, 0, 0, 0, hw * 2 + 0.3, 0.12, hw * 2 + 0.3), { noShadow: true });
  solids.push({ x: x - hw - 0.08, z, rx: 0.08, rz: hw + 0.1, lvl: 0 }, { x: x + hw + 0.08, z, rx: 0.08, rz: hw + 0.1, lvl: 0 }, { x, z: z + hw + 0.08, rx: hw + 0.1, rz: 0.08, lvl: 0 });
  const face = Math.PI;   // signs face -z, into the Table Games room and along the balcony
  sign('HIGH LIMIT LIFT', x, 3.1, z - hw - 0.15, '#ffd66b', 2.4, face);
  sign('STEP ON TO RIDE UP', x, 2.5, z - hw - 0.15, '#e9c98a', 2.0, face);
  sign('LIFT  ·  STEP ON TO GO DOWN', x, Y + 2.7, z - hw - 0.15, '#e9c98a', 2.2, face);
  PK5.movers.push(p); PK5.lift = p; PK5.all = PK5.list.concat([p]);
}
/* =====================================================================================================
   FELT new games on the floor (3D). Two "New Games" corners either side of the Grand Wheel:
   left: Baccarat and Sic Bo tables; right: an arcade row (Plinko, Crash, Hi-Lo, Keno, Scratch-Offs),
   a bank of Jacks-or-Better video poker machines and an upright Money Wheel (Big Six).
   Every piece is a pick with userData { kind: 'ng', game } and opens its game screen (games-ui.js).
   Move a piece by editing NG5 below: x, z are its center; everything faces the front doors (+z).
   ===================================================================================================== */
const NG5 = [
  { game: 'baccarat', x: -42.5, z: 10.5 },
  { game: 'sicbo', x: -30, z: 10.5 },
  { game: 'plinko', x: 27.15, z: 22.5 },
  { game: 'hilo', x: 28.7, z: 22.5 },
  { game: 'keno', x: 30.25, z: 22.5 },
  { game: 'scratch', x: 31.8, z: 22.5 },
  { game: 'stacker', x: 33.35, z: 22.5 }, { game: 'toss', x: 34.9, z: 22.5 },
  { game: 'vpoker', x: -37.7, z: 29.5, n: 0 }, { game: 'vpoker', x: -36.2, z: 29.5, n: 1 }, { game: 'vpoker', x: -34.7, z: 29.5, n: 2 }, { game: 'vpoker', x: -33.2, z: 29.5, n: 3 },   // moved right so the High Roller doors stand clear
  { game: 'six', x: -29.5, z: 27.5 }
];
const NG5_SIGNS = [['ARCADE  ·  SKILL GAMES', 30.25, 22.2, '#7fd6ff'], ['HORSE RACES  ·  TURF CLUB  \u25B6', 12, 24.2, '#3ddc84', 1, 'old']];   // [text, x, z, color, one-sided]
STAND.ng = [0, 2.1];
const NG_TITLE = { baccarat: 'BACCARAT', sicbo: 'SIC BO', plinko: 'PLINKO', crash: 'BLAST OFF', hilo: 'HI-LO', keno: 'KENO', scratch: 'SCRATCH-OFFS', vpoker: 'VIDEO POKER', six: 'MONEY WHEEL', vslot: 'VIDEO SLOTS', race: 'RACE BOOK', stacker: 'CHIP STACKER', toss: 'CHIP SHUFFLE' };
const NG_COL = { plinko: '#ff6b9d', crash: '#ffb02e', hilo: '#3ddc84', keno: '#5fb0ff', scratch: '#c38cff', vpoker: '#ffe46b', stacker: '#5fe6d6', toss: '#ff9f3d' };
function ngGroup(L) {
  const g = tableGroup(L.x, L.z, { kind: 'ng', game: L.game, label: NG_TITLE[L.game], y: L.y || 0, lvl: L.lvl || 0 });
  // turned pieces (L.ry): seats and the spot you walk to turn with them
  if (L.ry) { const a = L.ry, s = STAND.ng; g.rotation.y = a; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone(); g.userData.stand = [s[0] * Math.cos(a) + s[1] * Math.sin(a), -s[0] * Math.sin(a) + s[1] * Math.cos(a)]; }
  return g;
}
function ngLabel(txt, col, w, h, sub) {
  return canvasTex(w || 512, h || 128, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#15101c'); gr.addColorStop(1, '#07060a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(6, 6, W - 12, H - 12);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = col; g.shadowBlur = 22; g.fillStyle = '#fff';
    let fs = Math.round(H * (sub ? 0.4 : 0.52)); g.font = '900 ' + fs + 'px Inter, Arial'; while (g.measureText(txt).width > W - 40 && fs > 16) { fs -= 2; g.font = '900 ' + fs + 'px Inter, Arial'; }
    g.fillText(txt, W / 2, sub ? H * 0.4 : H / 2 + 2);
    if (sub) { g.shadowBlur = 0; g.fillStyle = col; g.font = '700 ' + Math.round(H * 0.17) + 'px Inter, Arial'; g.fillText(sub, W / 2, H * 0.77); }
  });
}
const glowM = c => new THREE.MeshBasicMaterial({ color: new THREE.Color(c), toneMapped: false });

// ---------- Baccarat: a classic kidney table with PLAYER / BANKER / TIE arcs, a shoe and a lit scoreboard ----------
function bacLayoutTex() {
  return canvasTex(1024, 560, (g, w, h) => {
    const base = new THREE.Color(0x0f4a3a); g.fillStyle = '#' + base.getHexString(); g.fillRect(0, 0, w, h);
    for (let i = 0; i < 7000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const cx = w / 2, cy = -h * 0.55, arc = (r, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(cx, cy, r, Math.PI * 0.16, Math.PI * 0.84); g.stroke(); };
    arc(h * 1.0, '#e9bd55', 5); arc(h * 1.18, '#e9bd55', 3); arc(h * 1.36, '#e9bd55', 5);
    const band = (r, txt, col) => { for (let k = 0; k < 3; k++) { const a = Math.PI * (0.32 + k * 0.18); g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a - Math.PI / 2); g.fillStyle = col; g.font = '700 30px Georgia'; g.fillText(txt, 0, 0); g.restore(); } };
    band(h * 1.09, 'TIE 8 TO 1', '#9ff0c0'); band(h * 1.27, 'BANKER', '#ffb0a8'); band(h * 1.45, 'PLAYER', '#a8d0ff');
    g.fillStyle = '#e9bd55'; g.font = '700 56px Cinzel, Georgia'; g.fillText('BACCARAT', cx, h * 0.3);
    g.font = '600 20px Georgia'; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('BANKER PAYS 0.95 TO 1', cx, h * 0.3 + 46);
  });
}
function ngBaccarat(L) {
  const g = ngGroup(L), P = g.userData.P, W = 4.3, D = 2.4;
  decal(M.contact, L.x, L.z, W + 2.2, D + 2.2);
  const shape = new THREE.Shape(); shape.moveTo(-W / 2, -D / 2 + 0.3); shape.lineTo(W / 2, -D / 2 + 0.3); shape.absarc(0, -D / 2 + 0.3 - 0.0, W / 2, 0, Math.PI, false);
  // a D-shaped (half-moon) top: straight dealer edge at the back, the round edge toward the players
  const top = new THREE.Shape(); top.moveTo(-W / 2, 0); top.absarc(0, 0, W / 2, Math.PI, 0, false); top.lineTo(-W / 2, 0);   // the arc runs through -y, so after the turn it faces the players (+z), where the rail is
  const geo = new THREE.ExtrudeGeometry(top, { depth: 0.08, bevelEnabled: false, curveSegments: 48 }); fitUV(geo, -W / 2, W / 2, -W / 2, 0);
  const cloth = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.95, map: bacLayoutTex() })); cloth.rotation.x = -Math.PI / 2; cloth.position.set(0, 0.92, -0.9); g.add(cloth);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(top, { depth: 0.5, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, curveSegments: 48 }), M.wood); body.rotation.x = -Math.PI / 2; body.position.set(0, 0.4, -0.9); body.scale.set(1.02, 1.02, 1); g.add(body);
  const pts = []; for (let i = 0; i <= 80; i++) { const a = Math.PI - i / 80 * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * (W / 2 + 0.04), 0, -0.9 + Math.sin(a) * (W / 2 + 0.04))); }
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.13, 12, false), M.leather); rail.position.y = 1.02; g.add(rail);
  trimAlong(g, pts.map(p => new THREE.Vector3(p.x * 0.97, 0, -0.9 + (p.z + 0.9) * 0.97)), false, [], 1.0);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 0.4, 32), M.leather); ped.position.set(0, 0.2, 0.2); g.add(ped);
  // dealer gear: chip rack, the shoe, a discard holder and cards on the PLAYER and BANKER boxes
  const rack = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.08, 0.34, 3, 0.03), M.dark); rack.position.set(0, 1.0, -0.72); g.add(rack);
  for (let k = 0; k < 6; k++) chipStack(P, -0.55 + k * 0.22, -0.72, 8, k, 1.03);
  const shoe = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.18, 0.5, 3, 0.03), new THREE.MeshPhysicalMaterial({ color: 0x1a1a1f, roughness: 0.2, clearcoat: 1 })); shoe.position.set(1.25, 1.06, -0.62); shoe.rotation.x = -0.12; g.add(shoe);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.08), M.gold); lip.position.set(1.25, 1.04, -0.35); g.add(lip);
  const disc = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.14, 0.4, 2, 0.02), new THREE.MeshPhysicalMaterial({ color: 0xdfe6ee, transmission: 0.6, roughness: 0.1, transparent: true, opacity: 0.5 })); disc.position.set(-1.25, 1.03, -0.62); g.add(disc);
  card(g, -0.55, 0.05, 0, true, 0.98); card(g, -0.25, 0.05, 0, true, 0.98); card(g, 0.25, 0.05, 0, true, 0.98); card(g, 0.55, 0.05, 0, true, 0.98); card(g, 0.85, 0.07, Math.PI / 2, false, 0.98);
  chipStack(P, -1.2, 0.75, 4, 1, 0.98); chipStack(P, 0.1, 1.05, 3, 2, 0.98); chipStack(P, 1.3, 0.7, 6, 0, 0.98);
  g.userData.seats = []; g.userData.dealer = [0, -1.75];
  for (let i = 0; i < 5; i++) { const a = Math.PI * (0.18 + i * 0.16), cx = Math.cos(a) * (W / 2 + 0.75), cz = -0.9 + Math.sin(a) * (W / 2 + 0.75); chair(P, cx, cz, Math.atan2(cx, cz + 0.9) + Math.PI); g.userData.seats.push([cx, cz]); }
  // a lit roadmap scoreboard on a brass post behind the dealer (the "big road" players watch)
  const road = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.95), new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(512, 286, (c, w, h) => {
    c.fillStyle = '#05070c'; c.fillRect(0, 0, w, h); c.fillStyle = '#e9bd55'; c.font = '800 26px Inter'; c.textAlign = 'center'; c.fillText('BACCARAT · ROADMAP', w / 2, 30);
    c.strokeStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i <= 18; i++) { c.beginPath(); c.moveTo(16 + i * 26.6, 48); c.lineTo(16 + i * 26.6, 48 + 6 * 37); c.stroke(); } for (let j = 0; j <= 6; j++) { c.beginPath(); c.moveTo(16, 48 + j * 37); c.lineTo(16 + 18 * 26.6, 48 + j * 37); c.stroke(); }
    let col = 0, row = 0, last = ''; for (let k = 0; k < 70 && col < 18; k++) { const r = Math.random(), x = r < 0.46 ? 'b' : r < 0.91 ? 'p' : 't'; if (x !== last && last && x !== 't') { col++; row = 0; } else if (last) row++; if (row > 5) { col++; row = 0; } last = x === 't' ? last : x;
      c.beginPath(); c.arc(16 + col * 26.6 + 13.3, 48 + row * 37 + 18.5, 10, 0, 7); c.lineWidth = 4; c.strokeStyle = x === 'b' ? '#ff5a4f' : x === 'p' ? '#4f9bff' : '#3ddc84'; c.stroke(); }
  }) }));
  road.position.set(0, 2.55, -1.95); g.add(road);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.05, 0.06), M.gold); frame.position.set(0, 2.55, -1.99); g.add(frame);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.1, 10), M.gold); post.position.set(0, 1.05, -2.0); g.add(post);
  hoverRing(g, W / 2 + 1.0, D / 2 + 1.2); decal(M.pool, L.x, L.z, 8, 6, 0.005);
  shadowy(g); return g;
}

// ---------- Sic Bo: a red-cloth table, a glass dice shaker that pops every few seconds, totals lit underneath ----------
function sbLayoutTex() {
  return canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#7a1f17'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.strokeStyle = '#ffd9a8'; g.lineWidth = 3; g.textAlign = 'center'; g.textBaseline = 'middle';
    const box = (x, y, bw, bh, t, f, c) => { g.strokeRect(x, y, bw, bh); g.fillStyle = c || '#fff3e0'; g.font = f || '800 30px Georgia'; g.fillText(t, x + bw / 2, y + bh / 2); };
    box(20, 20, 220, 120, 'SMALL', '900 46px Georgia'); box(w - 240, 20, 220, 120, 'BIG', '900 46px Georgia');
    box(250, 20, 524, 120, 'ANY TRIPLE  30:1', '800 38px Georgia', '#ffe08a');
    for (let t = 4; t <= 17; t++) box(20 + (t - 4) * 70.3, 155, 70.3, 90, String(t), '800 30px Georgia');
    const pip = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    for (let i = 1; i <= 6; i++) box(20 + (i - 1) * 164, 260, 164, 100, pip[i] + pip[i], '400 54px serif');
    for (let i = 1; i <= 6; i++) box(20 + (i - 1) * 164, 375, 164, 115, pip[i], '400 76px serif', '#ffe08a');
  });
}
function ngSicbo(L) {
  const g = ngGroup(L), P = g.userData.P, W = 3.6, D = 2.0;
  decal(M.contact, L.x, L.z, W + 2, D + 2);
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, 0.8, D, 4, 0.12), M.wood); body.position.y = 0.5; g.add(body);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, D - 0.5), new THREE.MeshStandardMaterial({ roughness: 0.9, map: sbLayoutTex() })); cloth.rotation.x = -Math.PI / 2; cloth.position.set(0, 0.905, 0.1); g.add(cloth);
  const pts = rrShape(W + 0.02, D + 0.02, 0.2).getSpacedPoints(100).map(p => new THREE.Vector3(p.x, 0, -p.y));
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 140, 0.1, 10, true), M.leather); rail.position.y = 0.98; g.add(rail);
  // the shaker: a brass base and a glass dome with three dice inside
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.14, 32), M.gold); base.position.set(0, 1.05, -0.62); g.add(base);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.29, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transmission: 0.9, transparent: true, opacity: 0.35, depthWrite: false })); dome.position.set(0, 1.12, -0.62); g.add(dome);
  const dm = dieTex(), dice = [0, 1, 2].map(i => { const d = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.1, 0.1, 2, 0.015), [dm[2], dm[3], dm[4], dm[1], dm[0], dm[5]]); d.position.set(-0.1 + i * 0.1, 1.17, -0.62 + (i === 1 ? 0.08 : -0.03)); d.userData.dyn = true; g.add(d); return d; });
  // a strip of lights under the totals that chases while the dice shake
  const strip = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 0.03, 0.03), glowM('#ffb46b')); strip.position.set(0, 0.92, 0.95); g.add(strip);
  let t0 = 0;
  anim.push(t => {
    const k = (t % 6000) / 6000;
    if (k < 0.18) { const s = k / 0.18; dice.forEach((d, i) => { d.position.y = 1.17 + Math.abs(Math.sin(s * Math.PI * 6 + i)) * 0.1; d.rotation.set(s * 20 + i, s * 16 + i * 2, s * 12); }); strip.material.color.setHSL(0.08, 1, 0.45 + 0.25 * Math.sin(t / 60)); }
    else if (t0 !== Math.floor(t / 6000)) { t0 = Math.floor(t / 6000); dice.forEach(d => { d.position.y = 1.17; d.rotation.set(Math.floor(Math.random() * 4) * Math.PI / 2, Math.random() * 6, Math.floor(Math.random() * 4) * Math.PI / 2); }); strip.material.color.set('#ffb46b'); }
  });
  chipStack(P, -1.2, 0.35, 5, 3, 0.92); chipStack(P, 1.0, 0.5, 3, 4, 0.92); chipStack(P, 0.2, 0.6, 4, 1, 0.92);
  g.userData.seats = []; g.userData.dealer = [0, -1.5];
  for (let i = 0; i < 4; i++) { const cx = -1.3 + i * 0.87; chair(P, cx, 1.55, Math.PI); g.userData.seats.push([cx, 1.55]); }
  hoverRing(g, W / 2 + 1.0, D / 2 + 1.2); decal(M.pool, L.x, L.z, 7, 5, 0.005);
  shadowy(g); return g;
}

// ---------- arcade cabinets: tall cabinets with a lit marquee, a live screen (or a real peg board) and LED edges ----------
function ngScreen(game, draw, fps) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  let last = -1e9; draw(c, 4200); tex.needsUpdate = true;
  if (fps && !lite) anim.push(t => { if (t - last < 1000 / fps) return; last = t; draw(c, t); tex.needsUpdate = true; });
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
function crashDraw(c, t) {
  const W = 256, H = 192, k = (t % 9000) / 9000, crash = 1.6 + 5.4 * ((Math.floor(t / 9000) * 7919 + 13) % 97) / 97;
  c.fillStyle = '#070b16'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(255,255,255,.08)'; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(0, i * H / 5); c.lineTo(W, i * H / 5); c.stroke(); }
  const ms = k * 9000, x = Math.min(crash, Math.exp(0.00022 * ms)), dead = x >= crash;
  c.beginPath(); c.moveTo(10, H - 12); for (let s = 0; s <= ms; s += 120) { const v = Math.min(crash, Math.exp(0.00022 * s)); c.lineTo(10 + s / 9000 * (W - 20), H - 12 - (v - 1) / 7 * (H - 40)); } c.strokeStyle = dead ? '#ff5a4f' : '#ffd75e'; c.lineWidth = 4; c.stroke();
  c.fillStyle = dead ? '#ff5a4f' : '#fff'; c.font = '900 40px Inter, Arial'; c.textAlign = 'center'; c.fillText(x.toFixed(2) + '×', W / 2, 62);
  c.font = '800 14px Inter, Arial'; c.fillStyle = dead ? '#ff8c84' : '#ffd75e'; c.fillText(dead ? 'CRASHED' : 'CASH OUT!', W / 2, 86);
}
function hiloDraw(c, t) {
  const W = 256, H = 192, n = Math.floor(t / 2500), r = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'][(n * 5) % 13], s = ['♠', '♥', '♦', '♣'][n % 4];
  c.fillStyle = '#0a2418'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fbf6ea'; c.beginPath(); c.roundRect(88, 28, 80, 112, 8); c.fill(); c.fillStyle = s === '♥' || s === '♦' ? '#c3101c' : '#15171b'; c.font = '900 40px Georgia'; c.textAlign = 'center'; c.fillText(r, 128, 78); c.font = '900 30px Georgia'; c.fillText(s, 128, 116);
  c.fillStyle = '#3ddc84'; c.font = '900 22px Inter'; c.fillText('▲ HIGHER', 128, 20 + 0 * H); c.fillStyle = '#ff6b5f'; c.fillText('▼ LOWER', 128, 172);
}
// attract screens for the skill cabinets
function stackDraw(c, t) {
  const W = 256, H = 192, cyc = 9000, u = (t % cyc) / cyc, n = Math.floor(u * 14), cols = ['#b3202c', '#1d58b8', '#11663f', '#c99a2e', '#6a2aa0', '#e8e1d0'];
  c.fillStyle = '#0b1424'; c.fillRect(0, 0, W, H);
  let w = 120, x = W / 2;
  for (let i = 0; i <= n; i++) { const y = H - 20 - i * 9, off = i ? ((i * 37) % 9 - 4) : 0; if (i) { w = Math.max(40, w - Math.abs(off)); x += off / 2; }
    c.fillStyle = cols[i % 6]; c.beginPath(); c.ellipse(x, y, w / 2, 8, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#fff8'; c.lineWidth = 1.5; c.stroke(); }
  const sx = W / 2 + Math.sin(t / 260) * 80; c.fillStyle = cols[(n + 1) % 6]; c.beginPath(); c.ellipse(sx, H - 44 - n * 9, w / 2, 8, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#5fe6d6'; c.font = '900 22px Inter, Arial'; c.textAlign = 'center'; c.fillText('STACK IT!', W / 2, 26); c.fillStyle = '#cfc8b8'; c.font = '700 12px Inter, Arial'; c.fillText('FREE · SKILL', W / 2, 44);
}
function tossDraw(c, t) {
  const W = 256, H = 192, u = (t % 3000) / 3000; c.fillStyle = '#2a1608'; c.fillRect(0, 0, W, H); c.fillStyle = '#0f5a43'; c.fillRect(40, 8, W - 80, H - 12);
  [['#e8e1d0', 40], ['#1d58b8', 30], ['#b3202c', 20], ['#c99a2e', 10]].forEach(([col, r]) => { c.fillStyle = col; c.beginPath(); c.arc(W / 2, 46, r, 0, 7); c.fill(); });
  const e = 1 - Math.pow(1 - Math.min(1, u * 1.4), 2), y = H - 24 - e * (H - 24 - 50), x = W / 2 + Math.sin(u * 3) * 10;
  c.fillStyle = '#6a2aa0'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#ff9f3d'; c.font = '900 20px Inter, Arial'; c.textAlign = 'center'; c.fillText('SLIDE IT!', W / 2, H - 6);
}
function kenoDraw(c, t) {
  const W = 256, H = 192, n = Math.floor(t / 400) % 24, seed = Math.floor(t / 9600);
  c.fillStyle = '#081226'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
  const lit = new Set(); let s = seed * 9301 + 49297; for (let i = 0; i < Math.min(n, 20); i++) { s = (s * 9301 + 49297) % 233280; lit.add(1 + Math.floor(s / 233280 * 80)); }
  for (let i = 0; i < 80; i++) { const x = 14 + (i % 10) * 25, y = 14 + Math.floor(i / 10) * 21.5; c.fillStyle = lit.has(i + 1) ? '#ffc93d' : '#1a2a4a'; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill(); c.fillStyle = lit.has(i + 1) ? '#1a1205' : '#7f93b8'; c.font = '800 9px Inter'; c.fillText(i + 1, x, y + 1); }
}
function vpDraw(c, t) {
  const W = 256, H = 192, n = Math.floor(t / 3000);
  c.fillStyle = '#0b1a5a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe46b'; c.font = '800 10px Inter'; c.textAlign = 'left';
  ['ROYAL FLUSH 800', 'STRAIGHT FLUSH 50', '4 OF A KIND 25', 'FULL HOUSE 9', 'FLUSH 6', 'STRAIGHT 4'].forEach((x, i) => c.fillText(x, 12 + (i % 2) * 124, 16 + Math.floor(i / 2) * 14));
  for (let i = 0; i < 5; i++) { const x = 12 + i * 47; c.fillStyle = '#fbf6ea'; c.beginPath(); c.roundRect(x, 70, 42, 62, 5); c.fill(); const r = 'AKQJT98765432'[(n * 3 + i * 7) % 13], s = '♠♥♦♣'[(n + i * 3) % 4]; c.fillStyle = s === '♥' || s === '♦' ? '#c3101c' : '#15171b'; c.font = '900 18px Georgia'; c.textAlign = 'center'; c.fillText(r === 'T' ? '10' : r, x + 21, 96); c.fillText(s, x + 21, 120); c.textAlign = 'left';
    if ((n + i) % 3 === 0) { c.fillStyle = '#ffe46b'; c.font = '900 10px Inter'; c.fillText('HELD', x + 6, 146); } }
  c.fillStyle = '#9fb3ff'; c.font = '900 14px Inter'; c.textAlign = 'center'; c.fillText('JACKS OR BETTER', W / 2, 176);
}
function ngCabinet(L) {
  const g = ngGroup(L), col = NG_COL[L.game], cab = slotMaterials().cab, trim = slotMaterials().trim, Wd = 1.36;
  decal(M.contact, L.x, L.z, 2.2, 2.0, (L.y || 0) + 0.02);
  const box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r || 0.05);
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(box(Wd + 0.06, 0.18, 1.0, 0.04), slotMaterials().well, 0, 0.09, 0);
  part(box(Wd, 1.0, 0.86), cab, 0, 0.68, -0.02);
  part(box(Wd - 0.06, 0.1, 0.42, 0.03), cab, 0, 1.22, 0.32, 0.3);                                           // button deck
  for (let i = 0; i < 3; i++) part(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), i === 1 ? glowM(col) : glowM('#ffe7b0'), -0.3 + i * 0.3, 1.29, 0.36, 0.3);
  part(box(Wd, 1.25, 0.6), cab, 0, 1.86, -0.15);                                                            // head
  const marq = part(new THREE.PlaneGeometry(Wd - 0.08, 0.4), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(NG_TITLE[L.game], col, 512, 150) }), 0, 2.72, 0.02);
  part(box(Wd, 0.5, 0.5), cab, 0, 2.72, -0.24);
  for (const sx of [-1, 1]) part(new THREE.BoxGeometry(0.03, 2.6, 0.03), glowM(col), sx * (Wd / 2 + 0.005), 1.6, 0.42);
  part(new THREE.BoxGeometry(Wd - 0.04, 0.03, 0.03), trim, 0, 1.24, 0.53);
  if (L.game === 'plinko') {
    // a real peg board behind glass with a chip bouncing down it
    const bd = part(new THREE.PlaneGeometry(Wd - 0.18, 1.12), new THREE.MeshStandardMaterial({ color: 0x101a33, roughness: 0.5 }), 0, 1.86, 0.16);
    const rows = 9, pegs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), M.white, 54); let k = 0;
    for (let r = 0; r < rows; r++) for (let j = 0; j <= r && k < 54; j++) { pegs.setMatrixAt(k++, M4((j - r / 2) * 0.11, 2.36 - r * 0.1, 0.18)); } pegs.count = k; g.add(pegs);
    const slots = ['#4ab0d2', '#c9d24a', '#f4c74a', '#ff9f3d', '#ff3d6e']; for (let j = 0; j < 9; j++) part(new THREE.BoxGeometry(0.1, 0.07, 0.02), glowM(slots[Math.abs(j - 4) > 3 ? 4 : Math.abs(j - 4)]), (j - 4) * 0.11, 1.38, 0.18);
    const chip = part(new THREE.CylinderGeometry(0.035, 0.035, 0.015, 18), M.gold, 0, 2.45, 0.2, Math.PI / 2); chip.userData.dyn = true;
    let path = [];
    anim.push(t => { const n = Math.floor(t / 3200), u = (t % 3200) / 3200 * 10; if (!path.n || path.n !== n) { path = []; path.n = n; let x = 0; for (let r = 0; r < rows; r++) { x += (((n * 31 + r * 17) % 7) < 3.5 ? -0.5 : 0.5); path.push(x); } }
      const i = Math.min(rows - 1, Math.floor(u)), f = u - i, x0 = i ? path[i - 1] : 0, x1 = path[i], yy = 2.45 - i * 0.1 - f * 0.1 + Math.sin(f * Math.PI) * 0.03;
      chip.position.set(u >= rows ? path[rows - 1] * 0.11 : (x0 + (x1 - x0) * f) * 0.11, u >= rows ? 1.43 : yy, 0.2); });
    part(new THREE.PlaneGeometry(Wd - 0.18, 1.12), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, transparent: true, opacity: 0.08, depthWrite: false }), 0, 1.86, 0.23);
  } else if (L.game === 'scratch') {
    // a ticket dispenser: rolls of three ticket designs behind glass and a lit "instant win" screen
    const cols = ['#a8202a', '#b8862a', '#2d5fb8'];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { part(new THREE.BoxGeometry(0.34, 0.24, 0.02), new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.4, emissive: new THREE.Color(cols[i]), emissiveIntensity: 0.25 }), -0.42 + i * 0.42, 2.12 - j * 0.32, 0.17); }
    part(new THREE.PlaneGeometry(Wd - 0.2, 0.3), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('INSTANT WIN', '#c38cff', 512, 110, 'up to 5,000,000') }), 0, 1.45, 0.16);
  } else {
    const draw = L.game === 'crash' ? crashDraw : L.game === 'hilo' ? hiloDraw : L.game === 'stacker' ? stackDraw : L.game === 'toss' ? tossDraw : kenoDraw;
    part(new THREE.PlaneGeometry(Wd - 0.16, 0.92), ngScreen(L.game, draw, L.game === 'crash' || L.game === 'stacker' || L.game === 'toss' ? 12 : 4), 0, 1.86, 0.16);
  }
  const stool = new THREE.Group(); stool.position.set(0, 0, 1.0); g.add(stool);
  [[new THREE.CylinderGeometry(0.26, 0.24, 0.1, 24), M.chair, 0.74], [new THREE.CylinderGeometry(0.04, 0.04, 0.68, 10), M.metal, 0.36], [new THREE.CylinderGeometry(0.22, 0.26, 0.04, 24), M.metal, 0.02]].forEach(([geo, m, y]) => { const o = new THREE.Mesh(geo, m); o.position.y = y; stool.add(o); });
  g.userData.seats = [[0, 1.0]];
  hoverRing(g, 1.2, 1.3); shadowy(g); return g;
}
// ---------- video poker: slant-top machines on a shared base, each with a live card screen ----------
let vpScreenMat = null;
function ngVideoPoker(L) {
  const g = ngGroup(L), cab = slotMaterials().cab, trim = slotMaterials().trim, Wd = 1.36;
  decal(M.contact, L.x, L.z, 1.9, 2.0);
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(new RoundedBoxGeometry(Wd + 0.06, 0.18, 1.0, 3, 0.04), slotMaterials().well, 0, 0.09, 0);
  part(new RoundedBoxGeometry(Wd, 1.0, 0.86, 3, 0.05), cab, 0, 0.68, -0.02);
  part(new RoundedBoxGeometry(Wd, 0.12, 0.6, 3, 0.04), cab, 0, 1.22, 0.1, 0.12);
  const head = new THREE.Group(); head.position.set(0, 1.6, -0.12); head.rotation.x = -0.35; g.add(head);
  const hb = new THREE.Mesh(new RoundedBoxGeometry(Wd, 0.9, 0.3, 3, 0.05), cab); head.add(hb);
  if (!vpScreenMat) vpScreenMat = ngScreen('vpoker', vpDraw, 1);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(Wd - 0.16, 0.74), vpScreenMat); sc.position.z = 0.16; head.add(sc);
  const tr = new THREE.Mesh(new THREE.BoxGeometry(Wd - 0.04, 0.03, 0.03), trim); tr.position.set(0, -0.44, 0.16); head.add(tr);
  for (let i = 0; i < 5; i++) part(new RoundedBoxGeometry(0.16, 0.05, 0.1, 2, 0.02), glowM(i === 4 ? '#ff3b4f' : '#ffe46b'), -0.44 + i * 0.22, 1.3, 0.3, 0.12);
  part(new THREE.PlaneGeometry(Wd - 0.08, 0.26), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('VIDEO POKER', '#ffe46b', 512, 110, 'JACKS OR BETTER 9/6') }), 0, 2.2, -0.08);
  const stool = new THREE.Group(); stool.position.set(0, 0, 1.0); g.add(stool);
  [[new THREE.CylinderGeometry(0.26, 0.24, 0.1, 24), M.chair, 0.74], [new THREE.CylinderGeometry(0.04, 0.04, 0.68, 10), M.metal, 0.36], [new THREE.CylinderGeometry(0.22, 0.26, 0.04, 24), M.metal, 0.02]].forEach(([geo, m, y]) => { const o = new THREE.Mesh(geo, m); o.position.y = y; stool.add(o); });
  g.userData.seats = [[0, 1.0]];
  hoverRing(g, 1.0, 1.3); shadowy(g); return g;
}
// ---------- Money Wheel: an upright Big Six wheel with the real 54-stop order, a leather clapper and chasing bulbs ----------
let SIX3 = null;   // the Money Wheel's real wheel: spin(stop, ms) lands it on the server's stop
function ngSix(L) {
  const g = ngGroup(L), R0 = 1.55, cy = 2.35, GM = window.FELT_GAMES, COL = { '1': '#e9e3d6', '2': '#f2c94c', '5': '#56b4e9', '10': '#c38cff', '20': '#3ddc84', felt: '#e9483f', star: '#1c1e24' };
  decal(M.contact, L.x, L.z, 4, 3, (L.y || 0) + 0.02);
  const base = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.5, 1.2, 4, 0.1), M.wood); base.position.y = 0.25; g.add(base);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.04, 1.26), M.gold); plinth.position.y = 0.5; g.add(plinth);
  for (const sx of [-1, 1]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, cy, 16), M.gold); leg.position.set(sx * 0.6, 0.5 + cy / 2 - 0.25, -0.25); leg.rotation.z = sx * 0.18; g.add(leg); }
  const disc = new THREE.Group(); disc.position.set(0, cy, 0); g.add(disc);
  const stops = (GM && GM.SIX.STOPS) || Array(54).fill('1');
  const face = new THREE.Mesh(new THREE.CircleGeometry(R0, 108), new THREE.MeshStandardMaterial({ roughness: 0.35, map: canvasTex(1024, 1024, (c, w) => {
    const n = 54, cx = w / 2, r = w / 2;
    for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2 - Math.PI / 2, a1 = (i + 1) / n * Math.PI * 2 - Math.PI / 2, s = stops[i];
      c.beginPath(); c.moveTo(cx, cx); c.arc(cx, cx, r, a0, a1); c.closePath(); c.fillStyle = COL[s]; c.fill(); c.strokeStyle = '#7a5a22'; c.lineWidth = 3; c.stroke();
      c.save(); c.translate(cx, cx); c.rotate((i + 0.5) / n * Math.PI * 2); c.fillStyle = s === 'star' ? '#ffd75e' : s === 'felt' ? '#fff' : '#15171b'; c.font = '900 ' + (s.length > 2 ? 30 : 40) + 'px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(s === 'felt' ? 'F' : s === 'star' ? '★' : s, 0, -r * 0.86); c.restore(); }
    c.beginPath(); c.arc(cx, cx, r * 0.62, 0, 7); c.fillStyle = '#1a1205'; c.fill(); c.lineWidth = 10; c.strokeStyle = '#e9bd55'; c.stroke();
    c.fillStyle = '#e9bd55'; c.font = '700 96px Cinzel, Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FELT', cx, cx - 20); c.font = '800 34px Inter, Arial'; c.fillStyle = '#9b7329'; c.fillText('MONEY WHEEL', cx, cx + 60);
  }) })); face.position.z = 0.09; disc.add(face);
  const back = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 0.16, 108), M.wood); back.rotation.x = Math.PI / 2; disc.add(back);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.05, 0.08, 12, 120), M.gold); disc.add(rim);
  const pegs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 6), M.gold, 54); for (let i = 0; i < 54; i++) { const a = i / 54 * Math.PI * 2 + Math.PI / 2; pegs.setMatrixAt(i, M4(Math.cos(a) * (R0 - 0.03), Math.sin(a) * (R0 - 0.03), 0.16, Math.PI / 2)); } disc.add(pegs);
  const nb = lite ? 16 : 28, bA = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), M.bulb.clone(), nb); for (let i = 0; i < nb; i++) { const a = i / nb * Math.PI * 2; bA.setMatrixAt(i, M4(Math.cos(a) * (R0 + 0.2), cy + Math.sin(a) * (R0 + 0.2), -0.02)); } g.add(bA);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.2, 0.05, 8, 96), M.wood); ring.position.set(0, cy, -0.06); g.add(ring);
  const clap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0x5a2a12, roughness: 0.6 })); clap.position.set(0, cy + R0 + 0.12, 0.24); g.add(clap);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), M.gold); cap.position.set(0, cy + R0 + 0.3, 0.24); g.add(cap);
  const marq = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.6), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, map: ngLabel('MONEY WHEEL', '#ffd75e', 640, 150, 'PAY TO SPIN · UP TO 40 TO 1') })); marq.position.set(0, cy + R0 + 0.75, 0.05); g.add(marq);
  // the wheel turns slowly, and every 12 seconds it gives a real spin that slows to a stop (the clapper flicks on each peg)
  let spin = null, lastStep = 0;
  SIX3 = { hold: false, disc, spin(stop, ms) {
    // stop i is painted clockwise from the top, so turning the wheel by its angle brings it under the clapper
    const full = Math.PI * 2, want = (stop + 0.5 + (Math.random() - 0.5) * 0.6) / 54 * full, from = disc.rotation.z, off = (((want - from) % full) + full) % full;
    SIX3.hold = true; spin = { t0: performance.now(), from, to: from + full * 5 + off, ms: ms || 5200, real: true }; needs = true; return true; } };
  anim.push(t => {
    const on = Math.floor(t / 300) % 2 === 0; bA.material.color.set(on ? 0xfff1c4 : 0xb08a40);
    const cyc = t % 12000;
    if (cyc < 30 && !spin && !SIX3.hold) spin = { t0: t, from: disc.rotation.z, to: disc.rotation.z + Math.PI * 2 * (2 + Math.random()) };
    if (spin) { if (spin.real) needs = true; const k = Math.max(0, Math.min(1, (t - spin.t0) / (spin.ms || 5000))), e = 1 - Math.pow(1 - k, 3); disc.rotation.z = spin.from + (spin.to - spin.from) * e; if (k >= 1) spin = null; }
    else if (!lite && !SIX3.hold) disc.rotation.z += 0.0006;
    const step = Math.floor(disc.rotation.z / (Math.PI * 2 / 54)); if (step !== lastStep) { lastStep = step; clap.rotation.z = 0.35; } clap.rotation.z *= 0.8;
  });
  // a betting counter in front with the seven symbols
  const ctr = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.08, 0.5, 3, 0.03), new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(768, 160, (c, w, h) => { c.fillStyle = '#0f4a3a'; c.fillRect(0, 0, w, h); const S = ['1', '2', '5', '10', '20', 'F', '★'], C = ['#e9e3d6', '#f2c94c', '#56b4e9', '#c38cff', '#3ddc84', '#e9483f', '#1c1e24']; for (let i = 0; i < 7; i++) { c.fillStyle = C[i]; c.fillRect(8 + i * 108, 20, 100, 120); c.fillStyle = i === 6 ? '#ffd75e' : '#15171b'; c.font = '900 52px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(S[i], 58 + i * 108, 82); } }) }));
  ctr.position.set(0, 0.95, 0.85); g.add(ctr);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 10), M.gold); p.position.set(sx * 1.05, 0.45, 0.85); g.add(p); }
  hoverRing(g, 1.7, 1.4); decal(M.pool, L.x, L.z, 6, 5, 0.005);
  shadowy(g); return g;
}
// ---------- MEGAPOT bank: four themed 5-reel machines by the front doors under one live casino-wide jackpot board ----------
const VS5 = { x: -22.4, z: 29.8, gap: 1.6, ry: Math.PI / 2 };   // center of the row; ry turns the bank (pi/2: along the left wall, facing the Blast Off pad)
const VS5_THEMES = [
  ['pharaoh', 'GOLDEN PHARAOH', '#f4c95d', ['☥', '▲', '☼', '✶'], '#2a1a06'],
  ['neon', 'NEON NIGHTS', '#ff4fb3', ['♛', '◆', '★', '●'], '#1a0626'],
  ['pirate', "PIRATE'S FELT", '#ffb36b', ['⚓', '✦', '⛵', '◈'], '#1a1208'],
  ['classic', 'DIAMOND CLASSIC', '#9fe7ff', ['◆', 'BAR', '♣', '♥'], '#06182a']];
function vsReelDraw(th) {
  const glyphs = th[3].concat(['7', 'A', 'K', 'Q', 'WILD']);
  return (c, t) => {
    const W = 256, H = 192, n = Math.floor(t / 4200), u = (t % 4200) / 4200;
    c.fillStyle = th[4]; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let r = 0; r < 5; r++) {
      const x = 8 + r * 48, spin = u < 0.18 + r * 0.06;
      c.fillStyle = '#05070c'; c.fillRect(x, 26, 44, 140);
      for (let w = 0; w < 3; w++) {
        const g = glyphs[(n * 7 + r * 3 + w * 5 + (spin ? Math.floor(t / 60) : 0)) % glyphs.length];
        c.globalAlpha = spin ? 0.45 : 1; c.fillStyle = g === '7' ? '#ff3b3b' : g === 'WILD' ? '#ffe39a' : th[2];
        c.font = (g.length > 2 ? '900 12px' : '900 26px') + ' Georgia'; c.fillText(g, x + 22, 50 + w * 46 + (spin ? (t / 4) % 46 - 23 : 0));
      }
      c.globalAlpha = 1;
    }
    c.fillStyle = th[2]; c.font = '900 13px Inter, Arial'; c.fillText(th[1], W / 2, 13); c.fillStyle = '#fff'; c.font = '700 11px Inter, Arial'; c.fillText('20 LINES · FREE SPINS', W / 2, 180);
  };
}
function ngVSlot(L, th) {
  const g = ngGroup(L), cab = slotMaterials().cab, trim = slotMaterials().trim, Wd = 1.36, col = th[2];
  g.userData.theme = th[0];
  decal(M.contact, L.x, L.z, 1.9, 2.0);
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(new RoundedBoxGeometry(Wd + 0.06, 0.18, 1.0, 3, 0.04), slotMaterials().well, 0, 0.09, 0);
  part(new RoundedBoxGeometry(Wd, 1.0, 0.86, 3, 0.05), cab, 0, 0.68, -0.02);
  part(new RoundedBoxGeometry(Wd - 0.06, 0.1, 0.42, 2, 0.03), cab, 0, 1.22, 0.32, 0.3);
  for (let i = 0; i < 3; i++) part(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 20), glowM(i === 2 ? col : '#ffe7b0'), -0.3 + i * 0.3, 1.29, 0.36, 0.3);
  // tall curved-look head: screen, then a topper with the theme name
  part(new RoundedBoxGeometry(Wd, 1.5, 0.6, 3, 0.06), cab, 0, 1.98, -0.15);
  part(new THREE.PlaneGeometry(Wd - 0.14, 1.0), ngScreen('vs' + th[0], vsReelDraw(th), 10), 0, 1.92, 0.16);
  part(new THREE.PlaneGeometry(Wd - 0.08, 0.36), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(th[1], col, 512, 140, 'MEGAPOT') }), 0, 2.94, 0.0);
  part(new RoundedBoxGeometry(Wd, 0.46, 0.4, 3, 0.05), cab, 0, 2.94, -0.22);
  for (const sx of [-1, 1]) part(new THREE.BoxGeometry(0.03, 2.9, 0.03), glowM(col), sx * (Wd / 2 + 0.005), 1.7, 0.42);
  part(new THREE.BoxGeometry(Wd - 0.04, 0.03, 0.03), trim, 0, 1.24, 0.53);
  const stool = new THREE.Group(); stool.position.set(0, 0, 1.0); g.add(stool);
  [[new THREE.CylinderGeometry(0.26, 0.24, 0.1, 24), M.chair, 0.74], [new THREE.CylinderGeometry(0.04, 0.04, 0.68, 10), M.metal, 0.36], [new THREE.CylinderGeometry(0.22, 0.26, 0.04, 24), M.metal, 0.02]].forEach(([geo, m, y]) => { const o = new THREE.Mesh(geo, m); o.position.y = y; stool.add(o); });
  g.userData.seats = [[0, 1.0]];
  hoverRing(g, 1.0, 1.3); shadowy(g); return g;
}
// the live board: reads window.FELT_MEGAPOT (set by games-ui.js from the server's g.megapot events)
function vsMegaBoard() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  let shown = 0, drawn = -1;
  const draw = t => {
    const tgt = window.FELT_MEGAPOT || 250000; shown = shown ? shown + (tgt - shown) * 0.08 : tgt; if (Math.abs(tgt - shown) < 1) shown = tgt;
    const v = Math.floor(shown), blink = Math.floor(t / 600) % 2; if (v === drawn && t % 1200 > 100) return false; drawn = v;
    const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#2a0838'); gr.addColorStop(1, '#0c0312'); c.fillStyle = gr; c.fillRect(0, 0, 1024, 256);
    c.strokeStyle = '#ffcf5a'; c.lineWidth = 8; c.strokeRect(8, 8, 1008, 240);
    for (let i = 0; i < 40; i++) { c.fillStyle = (i + blink) % 2 ? '#ffe9a6' : '#7a4a12'; c.beginPath(); c.arc(24 + i * 25.4, 22, 5, 0, 7); c.fill(); c.beginPath(); c.arc(24 + i * 25.4, 234, 5, 0, 7); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff4fd8'; c.shadowBlur = 24; c.fillStyle = '#ffd6f6'; c.font = '900 44px Inter, Arial'; c.fillText('M E G A P O T', 512, 66);
    c.shadowColor = '#ffb000'; c.fillStyle = '#ffe08a'; c.font = '900 104px Georgia'; c.fillText(v.toLocaleString('en-US'), 512, 160); c.shadowBlur = 0;
    c.fillStyle = '#d9b8ff'; c.font = '700 22px Inter, Arial'; c.fillText('FIVE 7s ON A LINE · ANY MACHINE BELOW', 512, 214); return true;
  };
  draw(0); tex.needsUpdate = true;
  anim.push(t => { if (draw(t)) tex.needsUpdate = true; });
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
// the slot hall (5.43): two long back-to-back rows of themed Megapot machines in the new front-right of the floor, the way big resorts line their slots up
function slotHall5() {
  if (typeof FRONT_Z !== 'number' || FRONT_Z < 45) return;
  const n = VS5_THEMES.length, zc = 40.4, x0 = 25.2, gap = 1.6, per = 8;
  for (const [dz, ry] of [[-0.8, Math.PI], [0.8, 0]]) for (let i = 0; i < per; i++) ngVSlot({ game: 'vslot', x: x0 + i * gap, z: zc + dz, ry }, VS5_THEMES[(i + (dz > 0 ? 2 : 0)) % n]);
  const cx = x0 + (per - 1) * gap / 2, spine = new THREE.Mesh(new THREE.BoxGeometry(per * gap + 0.3, 1.5, 0.3), slotMaterials().cab); spine.position.set(cx, 0.75, zc); add(spine);
  for (const sd of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.9), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('SLOT HALL  ·  MEGAPOT', '#f4c95d', 1024, 154) })); m.position.set(cx, 4.4, zc + sd * 0.03); if (sd < 0) m.rotation.y = Math.PI; add(m); }
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = 4.85, y1 = typeof ceilH === 'function' ? ceilH() : 11; p.scale.y = y1 - y0; p.position.set(cx + sx * 2.4, (y0 + y1) / 2, zc); add(p); }
}
function vsBank5() {
  const n = VS5_THEMES.length;
  const ry = VS5.ry || 0, at = (lx, lz) => [VS5.x + lx * Math.cos(ry) + lz * Math.sin(ry), VS5.z - lx * Math.sin(ry) + lz * Math.cos(ry)];
  VS5_THEMES.forEach((th, i) => { const [x, z] = at((i - (n - 1) / 2) * VS5.gap, 0); ngVSlot({ game: 'vslot', x, z, ry }, th); });
  const bw = n * VS5.gap + 0.4, board = new THREE.Mesh(new THREE.PlaneGeometry(bw, bw / 4), vsMegaBoard()); { const [bx, bz] = at(0, -0.45); board.position.set(bx, 4.25, bz); } board.rotation.y = ry; add(board);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.16, bw / 4 + 0.16, 0.12), slotMaterials().cab); { const [fx, fz] = at(0, -0.53); frame.position.set(fx, 4.25, fz); } frame.rotation.y = ry; add(frame);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = 4.25 + bw / 8, y1 = typeof ceilH === 'function' ? ceilH() : 11, [px, pz] = at(sx * bw * 0.4, -0.53); p.scale.y = y1 - y0; p.position.set(px, (y0 + y1) / 2, pz); add(p); }
}
// ---------- Race book: a big live screen showing the casino's shared horse race, with betting terminals under it ----------
const RB5 = { x: 13.7, z: 28.7 };   // center of the row; faces +z like the megapot bank across the foyer
function rbScreen() {
  const cv = document.createElement('canvas'); cv.width = 960; cv.height = 400; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  let last = -1e9;
  const draw = t => { const R = window.FELT_RACE;
    if (!R || !R.st || !window.ngRaceDraw) { c.fillStyle = '#0d2a17'; c.fillRect(0, 0, 960, 400); c.fillStyle = '#ffd86b'; c.font = '900 64px Georgia'; c.textAlign = 'center'; c.fillText('FELT DOWNS', 480, 190); c.fillStyle = '#fff'; c.font = '700 26px Inter, Arial'; c.fillText('LIVE RACING EVERY MINUTE', 480, 240); return; }
    const st = R.st, ms = st.phase === 'bet' ? 0 : st.phase === 'end' ? st.ms + 900 : Date.now() + R.off - st.t0;
    window.ngRaceDraw(c, 960, 400, st, ms);
    c.fillStyle = '#ffd86b'; c.font = '800 20px Inter, Arial'; c.textAlign = 'left'; c.fillText('FELT DOWNS · RACE ' + st.id, 14, 20);
    if (st.phase === 'bet') { c.textAlign = 'right'; c.fillStyle = '#fff'; c.fillText('BETS CLOSE IN ' + Math.max(0, Math.ceil((st.betMs - (Date.now() + R.off - st.t0)) / 1000)) + 's', 946, 20); } };
  draw(0); tex.needsUpdate = true;
  anim.push(t => { const R = window.FELT_RACE, fps = R && R.st && R.st.phase === 'run' ? (lite ? 10 : 24) : 2; if (t - last < 1000 / fps) return; last = t; draw(t); tex.needsUpdate = true; });
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
function rbTerminal(L) {
  const g = ngGroup(L), cab = slotMaterials().cab, trim = slotMaterials().trim;
  decal(M.contact, L.x, L.z, 1.2, 1.2);
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(new THREE.CylinderGeometry(0.12, 0.3, 1.0, 16), cab, 0, 0.5, 0);
  part(new RoundedBoxGeometry(0.9, 0.08, 0.6, 2, 0.03), cab, 0, 1.04, 0.05, 0.35);
  part(new THREE.PlaneGeometry(0.72, 0.44), ngScreen('race', (c, t) => { c.fillStyle = '#0d2a17'; c.fillRect(0, 0, 256, 192); c.fillStyle = '#ffd86b'; c.font = '900 30px Georgia'; c.textAlign = 'center'; c.fillText('BET HERE', 128, 80); c.fillStyle = '#fff'; c.font = '700 16px Inter, Arial'; c.fillText('FELT DOWNS', 128, 112); c.fillStyle = Math.floor(t / 700) % 2 ? '#3ddc84' : '#1a5a34'; c.fillRect(70, 136, 116, 28); c.fillStyle = '#04140a'; c.font = '900 15px Inter'; c.fillText('PICK A HORSE', 128, 155); }, 2), 0, 1.09, 0.06, -Math.PI / 2 + 0.35);
  part(new THREE.BoxGeometry(0.86, 0.02, 0.02), trim, 0, 1.0, 0.35);
  hoverRing(g, 0.7, 1.1); shadowy(g); return g;
}
function raceBook5() {
  for (const dx of [-1.6, 0, 1.6]) rbTerminal({ game: 'race', x: RB5.x + dx, z: RB5.z + 0.6 });
  const W = 6.4, H = W * 400 / 960, y = 4.0;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W, H), rbScreen()); scr.position.set(RB5.x, y, RB5.z - 0.8); add(scr);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(W + 0.24, H + 0.24, 0.16), slotMaterials().cab); fr.position.set(RB5.x, y, RB5.z - 0.89); add(fr);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.5), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('RACE BOOK', '#3ddc84', 768, 120) })); tag.position.set(RB5.x, y + H / 2 + 0.42, RB5.z - 0.8); add(tag);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = y + H / 2 + 0.6, y1 = typeof ceilH === 'function' ? ceilH() : 11; p.scale.y = y1 - y0; p.position.set(RB5.x + sx * W * 0.4, (y0 + y1) / 2, RB5.z - 0.89); add(p); }
}
function ngFloor5() {
  if (!window.FELT_GAMES) return;
  for (const L of NG5) {
    const o = L.game === 'baccarat' ? ngBaccarat(L) : L.game === 'sicbo' ? ngSicbo(L) : L.game === 'vpoker' ? ngVideoPoker(L) : L.game === 'six' ? ngSix(L) : ngCabinet(L);
    if (o.userData.dealer) { const [dx, dz] = o.userData.dealer, w = new THREE.Vector3(dx, 0, dz).applyMatrix4(o.userData.P), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.set(w.x, 0, w.z); d.scale.setScalar(1.05); add(d); }
  }
  vsBank5(); slotHall5(); if (!(typeof PROM5 === 'object' && FRONT_Z > 80)) raceBook5(); if (typeof blastOff5 === 'function') blastOff5(); if (typeof money5 === 'function' && !(typeof PROM5 === 'object' && FRONT_Z > 80)) money5();   // with the Grand Promenade the Race Book lives in the Sportsbook and Money Row is the promenade
  for (const [txt, x, z, col, one, old] of NG5_SIGNS) { if (old && FRONT_Z > 80) continue; const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.9), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(txt, col, 1024, 154) })); m.position.set(x, 4.6, z); add(m); if (one) continue; const bk = m.clone(); bk.rotation.y = Math.PI; bk.position.z -= 0.02; add(bk); }
}
/* =====================================================================================================
   Blast Off (5.22): the casino's shared crash round as a real rocket launch on the floor.
   A launch pad with a 3D rocket stands by the front doors, with five betting screens in a ring around it.
   Everyone in the casino sees the same round (server/games.js g.crash.*): the rocket rolls up out of the pad
   while bets are open, lights its engine, climbs (the multiplier on every screen climbs with it), and at the
   crash point it explodes, sometimes right on the pad. High rounds carry it up through the sky window in the
   ceiling, where the hatch keeps showing the flight. Sitting at a screen moves the camera behind your seat
   and it follows the rocket up. Reads the round from window.FELT_CRASH (games-ui.js).
   ===================================================================================================== */
const BO5 = { x: -15.2, z: 29.8, R: 3.5, ANG: [0, 60, 120, 180, 240] };   // 5.35: back by the front doors (the Grand Wheel has the center stage again);   // ring center (5.29: the center stage, straight ahead of the doors), screen radius, screen angles (deg, 0 = +x; the gap at 90 faces the entrance)
let BO = null;
const BO_RKS = 1.4;   // rocket scale (5.29: bigger now it is the centerpiece)
function boClock() { const C = window.FELT_CRASH; return C && C.st ? C : null; }
function boMs(C) { return Date.now() + (C.off || 0) - C.st.t0; }
function boMult(C) { const st = C.st, GM = window.FELT_GAMES; if (st.phase === 'end') return st.point; if (st.phase !== 'run' || !GM) return 1; return GM.crashAt(boMs(C)); }
// how high the rocket's base is above its resting spot, ms after the round starts (a slow lift-off that keeps accelerating)
let BO_CAP = 1e9;   // 5.35: the climb eases out under the ceiling so the rocket never leaves the room (it used to vanish into the hatch around 7x)
// 5.46: a slower climb, so the flight plays out on screen
function boAlt(ms) { if (ms < 700) return 0; const u = (ms - 700) / 1000, raw = 0.045 * u * u + 0.32 * u; return BO_CAP * (1 - Math.exp(-raw / BO_CAP)); }
const boFmt = n => Math.floor(n).toLocaleString('en-US');

function boScreenTex(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return { cv, c: cv.getContext('2d'), tex }; }
// the small screens on each betting stand
function boDrawTerm(c, W, H, t) {
  const C = boClock(), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0c1230'); g.addColorStop(1, '#03040c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.15 + ((i * 37) % 10) / 20) + ')'; c.fillRect((i * 97) % W, (i * 53 + t / 40) % H, 2, 2); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ff9a3c'; c.font = '900 30px Inter, Arial'; c.fillText('BLAST OFF', W / 2, 32);
  if (!C) { c.fillStyle = '#fff'; c.font = '900 62px Inter, Arial'; c.fillText('READY', W / 2, H / 2 + 6); return; }
  const st = C.st, x = boMult(C);
  if (st.phase === 'bet') {
    const left = Math.max(0, (st.betMs - boMs(C)) / 1000);
    c.fillStyle = '#9fd8ff'; c.font = '800 24px Inter, Arial'; c.fillText('LAUNCH IN', W / 2, H / 2 - 40);
    c.fillStyle = '#fff'; c.font = '900 92px Inter, Arial'; c.fillText(left.toFixed(1), W / 2, H / 2 + 20);
  } else {
    const dead = st.phase === 'end';
    c.shadowColor = dead ? '#ff3b2f' : '#ffd75e'; c.shadowBlur = 26; c.fillStyle = dead ? '#ff5a4f' : '#fff'; c.font = '900 104px Inter, Arial'; c.fillText(x.toFixed(2) + '×', W / 2, H / 2 + 14); c.shadowBlur = 0;
    c.fillStyle = dead ? '#ff8c84' : '#ffd75e'; c.font = '900 26px Inter, Arial'; c.fillText(dead ? (st.point <= 1.0001 ? 'BLEW UP ON THE PAD!' : 'BOOM!') : 'CASH OUT ANY TIME', W / 2, H / 2 - 62);
  }
  c.fillStyle = Math.floor(t / 600) % 2 ? '#3ddc84' : '#1f8a52'; c.beginPath(); c.roundRect(W / 2 - 120, H - 52, 240, 38, 19); c.fill();
  c.fillStyle = '#03140a'; c.font = '900 20px Inter, Arial'; c.fillText(st.count ? st.count + ' PLAYING · SIT DOWN' : 'SIT DOWN TO PLAY', W / 2, H - 32);
}
// the big board on the front wall: multiplier, countdown, who's in and the last rounds
function boDrawBoard(c, W, H, t) {
  const C = boClock(), g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#120a2e'); g.addColorStop(1, '#04040e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.1 + ((i * 31) % 10) / 22) + ')'; c.fillRect((i * 173) % W, (i * 89 + t / 25) % H, 2, 2); }
  c.strokeStyle = '#ff7a2e'; c.lineWidth = 6; c.strokeRect(8, 8, W - 16, H - 16);
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.shadowColor = '#ff7a2e'; c.shadowBlur = 20; c.fillStyle = '#ffd2a8'; c.font = '900 54px Inter, Arial'; c.fillText('BLAST OFF', 36, 56); c.shadowBlur = 0;
  c.fillStyle = '#c9b8ff'; c.font = '700 20px Inter, Arial'; c.fillText('Everyone rides the same rocket · cash out before it blows', 38, 98);
  const lw = W * 0.6;
  if (C) {
    const st = C.st, x = boMult(C), dead = st.phase === 'end';
    c.textAlign = 'center';
    if (st.phase === 'bet') { c.fillStyle = '#9fd8ff'; c.font = '800 34px Inter, Arial'; c.fillText('BETS OPEN · LAUNCH IN', lw / 2, 190); c.fillStyle = '#fff'; c.font = '900 150px Inter, Arial'; c.fillText(Math.max(0, (st.betMs - boMs(C)) / 1000).toFixed(1), lw / 2, 300); }
    else { c.shadowColor = dead ? '#ff3b2f' : '#ffd75e'; c.shadowBlur = 40; c.fillStyle = dead ? '#ff5a4f' : '#ffffff'; c.font = '900 168px Inter, Arial'; c.fillText(x.toFixed(2) + '×', lw / 2, 280); c.shadowBlur = 0;
      c.fillStyle = dead ? '#ff8c84' : '#ffd75e'; c.font = '900 34px Inter, Arial'; c.fillText(dead ? (st.point <= 1.0001 ? 'EXPLODED ON THE PAD' : 'BOOM at ' + st.point.toFixed(2) + '×') : 'CLIMBING…', lw / 2, 176); }
    // last rounds
    const hist = (st.hist || []).slice(0, 9); c.font = '800 22px Inter, Arial';
    hist.forEach((v, i) => { const bx = 36 + i * 64; c.fillStyle = v >= 10 ? '#6a3cff' : v >= 2 ? '#1f8a52' : '#8a2020'; c.beginPath(); c.roundRect(bx, H - 74, 58, 38, 10); c.fill(); c.fillStyle = '#fff'; c.fillText(v >= 100 ? Math.round(v) + '×' : v.toFixed(v >= 10 ? 1 : 2), bx + 29, H - 55); });
    // who's in
    c.textAlign = 'left'; c.fillStyle = '#ffd2a8'; c.font = '900 26px Inter, Arial'; c.fillText(st.count ? st.count + ' IN THIS ROUND' : 'NOBODY IN YET', lw + 10, 150);
    (st.players || []).slice(0, 8).forEach((p, i) => { const y = 192 + i * 34; c.fillStyle = p.out ? '#3ddc84' : dead ? '#ff6b5f' : '#fff'; c.font = '700 22px Inter, Arial';
      const nm = String(p.name || 'Player').slice(0, 12); c.fillText(nm, lw + 10, y); c.textAlign = 'right'; c.fillText(p.out ? p.out.toFixed(2) + '× +' + boFmt(Math.floor(p.amt * p.out) - p.amt) : dead ? 'bust' : boFmt(p.amt), W - 36, y); c.textAlign = 'left'; });
  } else { c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 120px Inter, Arial'; c.fillText('1.00×', lw / 2, 280); }
}
// the sky window in the ceiling: stars, and the rocket's flame shrinking away once it's through
function boDrawSky(c, W, H, t, s) {
  const g = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W / 2); g.addColorStop(0, s.flash > 0 ? 'rgb(' + Math.round(40 + 215 * s.flash) + ',' + Math.round(20 + 120 * s.flash) + ',40)' : '#101a4a'); g.addColorStop(1, '#02030c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 120; i++) { const a = i * 2.39996, r = (i * 7.3) % (W / 2); c.fillStyle = 'rgba(255,255,255,' + (0.3 + (i % 7) / 10) + ')'; c.fillRect(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, i % 9 ? 2 : 3, i % 9 ? 2 : 3); }
  if (s.gone > 0) { const r = Math.max(3, 40 / (1 + s.gone / 1500)); const f = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, r * 2.4); f.addColorStop(0, '#fff6d8'); f.addColorStop(0.35, '#ffb03a'); f.addColorStop(1, 'rgba(255,80,0,0)'); c.fillStyle = f; c.beginPath(); c.arc(W / 2, H / 2, r * 2.4, 0, 7); c.fill(); }
  if (s.label) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = s.flash > 0 ? '#fff' : '#ffd75e'; c.font = '900 64px Inter, Arial'; c.fillText(s.label, W / 2, H * 0.8); }
}

function boRocket() {
  const rk = new THREE.Group(), white = new THREE.MeshPhysicalMaterial({ color: 0xf4f2ee, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 }), red = new THREE.MeshPhysicalMaterial({ color: 0xd8202c, roughness: 0.35, clearcoat: 0.6 }), steel = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 1, roughness: 0.3 });
  const lathe = (pts, m) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 40), m);
  // 5.35 model: a sleeker pearl body with a long ogive nose, gold bands, three portholes and two strap-on boosters
  const gold = new THREE.MeshStandardMaterial({ color: 0xe0b45a, metalness: 1, roughness: 0.25 }), dark = new THREE.MeshStandardMaterial({ color: 0x1b1e24, metalness: 0.6, roughness: 0.4 });
  white.color.set(0xf6f4f0); red.color.set(0xc4121f);
  rk.add(lathe([[0.0, 0], [0.28, 0.02], [0.33, 0.2], [0.34, 1.2], [0.335, 1.85], [0.32, 2.05]], white));
  rk.add(lathe([[0.32, 2.05], [0.29, 2.3], [0.23, 2.55], [0.15, 2.75], [0.07, 2.9], [0.0, 2.96]], red));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 16), gold); tip.position.y = 2.98; rk.add(tip);
  for (const [y, h, m] of [[0.3, 0.06, gold], [0.62, 0.16, dark], [1.98, 0.06, gold]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.342, 0.342, h, 40), m); b.position.y = y; rk.add(b); }
  const port = new THREE.Mesh(new THREE.CircleGeometry(0.1, 28), new THREE.MeshBasicMaterial({ color: 0x9fe4ff, toneMapped: false })); port.position.set(0, 1.62, 0.343); rk.add(port);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.02, 8, 28), gold); rim.position.copy(port.position); rk.add(rim);
  for (const yy of [1.4, 1.84]) { const pp = port.clone(); pp.scale.setScalar(0.6); pp.position.y = yy; rk.add(pp); const rr = rim.clone(); rr.scale.setScalar(0.6); rr.position.y = yy; rk.add(rr); }
  for (const sx of [-1, 1]) { const bs = new THREE.Group(); bs.position.set(sx * 0.47, 0, 0); rk.add(bs);
    bs.add(lathe([[0, 0.05], [0.12, 0.07], [0.14, 0.3], [0.14, 1.15], [0.1, 1.38], [0.04, 1.5], [0, 1.53]], white));
    const bb = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.05, 24), red); bb.position.y = 1.05; bs.add(bb);
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.05), dark); strut.position.set(-sx * 0.12, 0.9, 0); bs.add(strut);
    const nz = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.14, 16, 1, true), steel); nz.position.y = -0.01; bs.add(nz); }
  const name = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.62), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: canvasTex(64, 160, (g, w, h) => { g.fillStyle = '#c3101c'; g.font = '900 34px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['F', 'E', 'L', 'T'].forEach((ch, i) => g.fillText(ch, w / 2, 22 + i * 38)); }) }));
  name.position.set(0, 0.95, 0.346); rk.add(name);
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(0.42, -0.18); fin.lineTo(0.42, 0.12); fin.lineTo(0, 0.75); fin.lineTo(0, 0);
  const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1 }); fg.translate(0, 0, -0.02);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(fg, red), a = i * Math.PI / 2 + Math.PI / 4; f.position.set(Math.cos(a) * 0.33, 0.05, Math.sin(a) * 0.33); f.rotation.y = -a; rk.add(f); }
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 0.3, 28, 1, true), steel); bell.position.y = -0.13; rk.add(bell);
  const fire = new THREE.Group(); fire.position.y = -0.28; rk.add(fire);
  const fo = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.7, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  fo.rotation.x = Math.PI; fo.position.y = -0.85; fire.add(fo);
  for (const sx of [-1, 1]) { const bf = fo.clone(); bf.scale.set(0.5, 0.6, 0.5); bf.position.set(sx * 0.47, -0.25, 0); fire.add(bf); }
  const fi = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.95, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff1c0, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  fi.rotation.x = Math.PI; fi.position.y = -0.48; fire.add(fi);
  rk.scale.setScalar(BO_RKS);
  return { rk, fire, mats: [white, red, steel] };
}

function blastOff5() {
  const X = BO5.x, Z = BO5.z, PADY = 0.44, REST = PADY + 0.32 * BO_RKS, HATCH = (typeof ceilH === 'function' ? ceilH() : 15) - 0.75;
  BO_CAP = Math.max(3, HATCH - 1.4 - REST - 2.96 * BO_RKS);
  BO = { focus: null, last: null, boom: null, smoke: [], deb: [], id: -1, phase: '' };
  const root = new THREE.Group(); root.position.set(X, 0, Z); add(root);
  // launch zone on the floor: dark concrete, a hazard ring and the name around the edge
  const zone = new THREE.Mesh(new THREE.CircleGeometry(5.4, 72), new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.1, map: canvasTex(1024, 1024, (g, w) => {
    const cx = w / 2, bg = g.createRadialGradient(cx, cx, w * 0.08, cx, cx, w * 0.5); bg.addColorStop(0, '#d9dde4'); bg.addColorStop(0.7, '#a9b0bc'); bg.addColorStop(1, '#7d8594'); g.fillStyle = bg; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 9000; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '0,0,0' : '255,255,255') + ',' + Math.random() * 0.06 + ')'; g.fillRect(Math.random() * w, Math.random() * w, 2, 2); }
    g.strokeStyle = 'rgba(40,46,58,.25)'; g.lineWidth = 2; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * w * 0.2, cx + Math.sin(a) * w * 0.2); g.lineTo(cx + Math.cos(a) * w * 0.47, cx + Math.sin(a) * w * 0.47); g.stroke(); }
    g.fillStyle = '#1d2230'; g.beginPath(); g.arc(cx, cx, w * 0.445, 0, 7); g.arc(cx, cx, w * 0.375, 0, 7, true); g.fill();
    g.lineWidth = 6; g.strokeStyle = '#ff7a2e'; g.beginPath(); g.arc(cx, cx, w * 0.485, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,122,46,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cx, w * 0.455, 0, 7); g.stroke();
    for (let i = 0; i < 48; i++) { g.save(); g.translate(cx, cx); g.rotate(i / 48 * Math.PI * 2); g.fillStyle = i % 2 ? '#111' : '#f2c21b'; g.fillRect(-20, w * 0.31, 40, 26); g.restore(); }
    g.fillStyle = '#ffb36b'; g.font = '900 46px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const word = 'BLAST OFF  ·  CASH OUT BEFORE IT BLOWS  ·  '; for (let i = 0; i < word.length; i++) { g.save(); g.translate(cx, cx); g.rotate(i / word.length * Math.PI * 2); g.fillText(word[i], 0, -w * 0.41); g.restore(); }
  }) }));
  zone.rotation.x = -Math.PI / 2; zone.position.y = 0.022; zone.renderOrder = 2; zone.receiveShadow = !lite; root.add(zone);
  // glowing rings set into the floor, and light beams sweeping up the rocket from the edge of the pad
  const glowRing = (r, c, th) => { const m = new THREE.Mesh(new THREE.RingGeometry(r - th, r, 96), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; root.add(m); return m; };
  const ringA = glowRing(5.45, 0xff7a2e, 0.09), ringB = glowRing(2.05, 0x4fd8ff, 0.06);
  const beamM = new THREE.MeshBasicMaterial({ color: 0xffd9a8, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }), beams = [];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, bm = new THREE.Mesh(new THREE.ConeGeometry(0.9, 7, 20, 1, true), beamM); bm.geometry.translate(0, -3.5, 0); const piv = new THREE.Group(); piv.position.set(Math.cos(a) * 1.75, 6.6, Math.sin(a) * 1.75); piv.add(bm); piv.lookAt(X, 0, Z); root.add(piv); beams.push(piv);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0x1b1e24, metalness: 0.7, roughness: 0.4 })); can.position.set(Math.cos(a) * 1.5, PADY + 0.11, Math.sin(a) * 1.5); root.add(can);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), new THREE.MeshBasicMaterial({ color: 0xfff1d0, toneMapped: false })); lens.rotation.x = -Math.PI / 2; lens.position.set(can.position.x, PADY + 0.225, can.position.z); root.add(lens); }
  // the pad: a stepped concrete plinth with a steel deck, the flame trench, hold-down clamps and a gantry tower
  const conc = new THREE.MeshStandardMaterial({ color: 0x484c55, roughness: 0.85 }), steel = new THREE.MeshStandardMaterial({ color: 0x5c626c, metalness: 0.9, roughness: 0.35 });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.75, 0.3, 48), conc); ped.position.y = 0.15; root.add(ped);
  const ped2 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.12, 48), steel); ped2.position.y = 0.36; root.add(ped2);
  const deck = new THREE.Mesh(new THREE.CircleGeometry(1.2, 48), new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.5, map: canvasTex(512, 512, (g, w) => { const cx = w / 2; g.fillStyle = '#3a3f48'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 24; i++) { g.save(); g.translate(cx, cx); g.rotate(i / 24 * Math.PI * 2); g.fillStyle = i % 2 ? '#141414' : '#f2c21b'; g.fillRect(-22, w * 0.4, 44, 40); g.restore(); }
    const tr = g.createRadialGradient(cx, cx, 4, cx, cx, w * 0.2); tr.addColorStop(0, '#000'); tr.addColorStop(0.8, '#120c08'); tr.addColorStop(1, '#2a2622'); g.fillStyle = tr; g.beginPath(); g.arc(cx, cx, w * 0.2, 0, 7); g.fill();
    g.strokeStyle = '#555b66'; g.lineWidth = 3; for (let k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(cx + k * 12, cx - w * 0.18); g.lineTo(cx + k * 12, cx + w * 0.18); g.stroke(); } }) }));
  deck.rotation.x = -Math.PI / 2; deck.position.y = PADY - 0.005; root.add(deck);
  const clamps = [];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, cl = new THREE.Group(); cl.position.set(Math.cos(a) * 0.75, PADY, Math.sin(a) * 0.75); cl.rotation.y = -a; root.add(cl);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.16), steel); arm.position.x = -0.12; arm.position.y = 0.08; cl.add(arm); clamps.push(cl); }
  // the rocket
  const R0 = boRocket(), rk = R0.rk; rk.position.set(0, REST, 0); root.add(rk); shadowy(rk);
  // 5.46: a big live multiplier that flies beside the rocket, always facing you
  const holo = boScreenTex(512, 256), holoS = new THREE.Sprite(new THREE.SpriteMaterial({ map: holo.tex, transparent: true, depthWrite: false, toneMapped: false })); holoS.scale.set(3.0, 1.5, 1); holoS.renderOrder = 5; root.add(holoS);
  const drawHolo = () => { const c = holo.c, C = boClock(), st = C && C.st; c.clearRect(0, 0, 512, 256); if (!st) return; c.textAlign = 'center'; c.textBaseline = 'middle';
    let big, small, col;
    if (st.phase === 'bet') { big = Math.max(0, (st.betMs - boMs(C)) / 1000).toFixed(1); small = 'LAUNCH IN'; col = '#9fd8ff'; }
    else if (st.phase === 'run') { big = boMult(C).toFixed(2) + '×'; small = 'CASH OUT ANY TIME'; col = '#ffd75e'; }
    else { big = st.point.toFixed(2) + '×'; small = st.point <= 1.0001 ? 'BLEW UP ON THE PAD' : 'BOOM!'; col = '#ff5a4f'; }
    c.fillStyle = 'rgba(6,8,20,.55)'; c.beginPath(); c.roundRect(16, 20, 480, 216, 40); c.fill(); c.strokeStyle = col; c.lineWidth = 6; c.stroke();
    c.fillStyle = col; c.font = '900 30px Inter, Arial'; c.fillText(small, 256, 62);
    c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = st.phase === 'end' ? '#ff7a70' : '#ffffff'; c.font = '900 118px Inter, Arial'; c.fillText(big, 256, 156); c.shadowBlur = 0;
    holo.tex.needsUpdate = true; };
  const camR = new THREE.Vector3(), rkW = new THREE.Vector3();
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), HATCH);
  for (const m of R0.mats) { m.clippingPlanes = [clip]; }
  rk.traverse(o => { if (o.isMesh && o.material && !o.material.clippingPlanes) { o.material.clippingPlanes = [clip]; } });
  // sky window in the ceiling the rocket flies through
  const sky = boScreenTex(512, 512); boDrawSky(sky.c, 512, 512, 0, { flash: 0, gone: 0 }); sky.tex.needsUpdate = true;
  const hatch = new THREE.Mesh(new THREE.CircleGeometry(2.1, 64), new THREE.MeshBasicMaterial({ map: sky.tex, toneMapped: false })); hatch.rotation.x = Math.PI / 2; hatch.position.set(0, HATCH, 0); hatch.userData.ceil = true; root.add(hatch);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.5, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x2a2d35, metalness: 0.7, roughness: 0.4, side: THREE.DoubleSide })); collar.position.set(0, HATCH - 0.25, 0); collar.userData.ceil = true; root.add(collar);
  const crim = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.06, 8, 72), new THREE.MeshBasicMaterial({ color: 0xff7a2e, toneMapped: false })); crim.rotation.x = Math.PI / 2; crim.position.set(0, HATCH - 0.5, 0); crim.userData.ceil = true; root.add(crim);
  // effects: smoke puffs, a fireball and debris
  const NS = lite ? 16 : 34, smoke = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 2), new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 1, transparent: true, opacity: 0.38, depthWrite: false }), NS);
  smoke.frustumCulled = false; smoke.count = 0; root.add(smoke);
  const fireball = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xff9a2a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); fireball.visible = false; root.add(fireball);
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); core.visible = false; root.add(core);
  const ND = 30, deb = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.05, 0.22), new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.5, metalness: 0.3 }), ND);
  deb.frustumCulled = false; deb.count = 0; root.add(deb);
  for (let i = 0; i < ND; i++) deb.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0xd8202c : i % 3 === 1 ? 0xf4f2ee : 0x5c626c));
  // five betting stands in a ring, each a pick that opens the Blast Off sheet; one shared live screen
  const term = boScreenTex(512, 320); boDrawTerm(term.c, 512, 320, 0); term.tex.needsUpdate = true;
  const termMat = new THREE.MeshBasicMaterial({ map: term.tex, toneMapped: false }), bezel = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.3, metalness: 0.5 }), accent = new THREE.MeshBasicMaterial({ color: 0xff7a2e, toneMapped: false });
  BO.terms = [];
  BO5.ANG.forEach((deg, i) => {
    const a = deg * Math.PI / 180, tx = X + Math.cos(a) * BO5.R, tz = Z + Math.sin(a) * BO5.R, ry = Math.atan2(Math.cos(a), Math.sin(a));
    const g = tableGroup(tx, tz, { kind: 'ng', game: 'crash', label: 'BLAST OFF', boA: a, term: i });
    g.rotation.y = ry; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone(); g.userData.stand = [Math.cos(a) * 1.75, Math.sin(a) * 1.75];
    decal(M.contact, tx, tz, 1.5, 1.5);
    const part = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
    part(new THREE.CylinderGeometry(0.3, 0.36, 0.06, 28), steel, 0, 0.03, 0);
    part(new THREE.CylinderGeometry(0.06, 0.1, 1.0, 16), bezel, 0, 0.55, 0);
    part(new THREE.TorusGeometry(0.33, 0.02, 6, 40), accent, 0, 0.065, 0).rotation.x = Math.PI / 2;
    const pad = new THREE.Group(); pad.position.set(0, 1.12, 0.04); pad.rotation.x = -0.95; g.add(pad);
    const tb = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.66, 0.05, 3, 0.03), bezel); pad.add(tb);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), termMat); sc.position.z = 0.03; pad.add(sc);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.7), accent); glow.position.z = -0.03; pad.add(glow);
    const stool = new THREE.Group(); stool.position.set(0, 0, 0.9); g.add(stool);
    [[new THREE.CylinderGeometry(0.26, 0.24, 0.1, 24), M.chair, 0.74], [new THREE.CylinderGeometry(0.04, 0.04, 0.68, 10), M.metal, 0.36], [new THREE.CylinderGeometry(0.22, 0.26, 0.04, 24), M.metal, 0.02]].forEach(([geo, m, y]) => { const o = new THREE.Mesh(geo, m); o.position.y = y; stool.add(o); });
    g.userData.seats = [[0, 0.9]];
    hoverRing(g, 0.9, 1.3); shadowy(g); BO.terms.push(g);
  });
  // the big board on the front wall
  const board = boScreenTex(1024, 480); boDrawBoard(board.c, 1024, 480, 0); board.tex.needsUpdate = true;
  const BW = 7.2, BH = BW * 480 / 1024, BY = 5.6, BZ = 36.2;   // on the front wall
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshBasicMaterial({ map: board.tex, toneMapped: false })); bm.position.set(X, BY, BZ - 0.02); bm.rotation.y = Math.PI; add(bm);
  const bf = new THREE.Mesh(new THREE.BoxGeometry(BW + 0.3, BH + 0.3, 0.14), bezel); bf.position.set(X, BY, BZ + 0.06); add(bf);
  // a hanging sign over the walkway so you can find it
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.8), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('BLAST OFF', '#ff7a2e', 1024, 158, 'RIDE THE ROCKET · CASH OUT BEFORE IT BLOWS') })); sg.position.set(X, 4.5, Z - 5.75); add(sg);
  const sb = sg.clone(); sb.rotation.y = Math.PI; sb.position.z -= 0.02; add(sb);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = 4.9, y1 = typeof ceilH === 'function' ? ceilH() : 15; p.scale.y = y1 - y0; p.position.set(X + sx * 2.1, (y0 + y1) / 2, Z - 5.76); add(p); }
  // you can't walk through the pad or the tower
  solids.push({ x: X, z: Z, r: 1.85 });

  const M4b = new THREE.Matrix4(), Qb = new THREE.Quaternion(), Sb = new THREE.Vector3(), Pb = new THREE.Vector3(), Eb = new THREE.Euler();
  const puff = (x, y, z, vx, vy, vz, life, s0) => { if (BO.smoke.length >= NS) BO.smoke.shift(); BO.smoke.push({ x, y, z, vx, vy, vz, age: 0, life, s0 }); };
  const near = () => { if (BO.focus) return true; const p = cam ? cam.position : null; return !!p && Math.hypot(p.x - X, p.z - Z) < 22; };
  const snd = k => { if (near() && typeof window.sound === 'function') try { window.sound(k); } catch (e) {} };
  function explode(y) {
    BO.boom = { t: performance.now(), y };
    fireball.visible = core.visible = true; fireball.position.set(0, y, 0); core.position.set(0, y, 0);
    BO.deb = []; for (let i = 0; i < ND; i++) { const a = Math.random() * 7, sp = 2 + Math.random() * 5; BO.deb.push({ x: 0, y, z: 0, vx: Math.cos(a) * sp, vy: 2 + Math.random() * 6, vz: Math.sin(a) * sp, rx: Math.random() * 6, ry: Math.random() * 6, w: (Math.random() - 0.5) * 14 }); }
    for (let i = 0; i < 12; i++) { const a = Math.random() * 7; puff(Math.cos(a) * 0.3, y, Math.sin(a) * 0.3, Math.cos(a) * 1.6, 0.4 + Math.random(), Math.sin(a) * 1.6, 3000 + Math.random() * 1500, 1.2); }
    snd('boom');
  }
  let lastScr = -1e9, lastSky = -1e9, lastT = 0, skyGone = 0;
  anim.push(t => {
    const dt = Math.min(0.05, lastT ? (t - lastT) / 1000 : 0.016); lastT = t;
    if (typeof R !== 'undefined' && R && !R.localClippingEnabled) R.localClippingEnabled = true;
    const C = boClock(), st = C && C.st;
    let y = REST, fireOn = 0, shake = 0, armOpen = 0, gone = false;
    if (st) {
      if (st.id !== BO.id) { BO.id = st.id; BO.landed = false; }
      if (st.phase !== BO.phase) {
        if (st.phase === 'run') { snd('launch'); }
        if (st.phase === 'end' && BO.phase === 'run') { const ms0 = window.FELT_GAMES ? window.FELT_GAMES.crashMs(st.point) : 0, alt = boAlt(ms0); if (REST + alt < HATCH - 1.0) explode(REST + alt + 1.6); else { BO.skyBoom = performance.now(); explode(HATCH - 0.6); } }
        if (st.phase === 'end' && BO.phase !== 'run' && BO.phase) BO.hidden = true;   // joined right at the end: no rocket on the pad
        if (st.phase === 'bet') { BO.hidden = false; BO.riseT = performance.now(); }
        BO.phase = st.phase;
      }
      const ms = boMs(C);
      if (st.phase === 'bet') {
        const k = BO.riseT ? Math.min(1, (performance.now() - BO.riseT) / 1600) : 1; y = REST - (1 - (1 - Math.pow(1 - k, 3))) * 3.6;
        const left = st.betMs - ms; if (left < 1200) { fireOn = Math.max(0, 1 - left / 1200) * 0.35; shake = 0.006; if (Math.random() < 0.3) puff((Math.random() - 0.5) * 0.6, PADY, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 1.5, 0.3, (Math.random() - 0.5) * 1.5, 1600, 0.5); }
      } else if (st.phase === 'run') {
        const alt = boAlt(ms); y = REST + alt; fireOn = ms < 700 ? 0.5 + ms / 1400 : 1; shake = ms < 1200 ? 0.02 : alt < 4 ? 0.008 : 0.003; armOpen = 1;
        if (alt < 3 && Math.random() < (lite ? 0.35 : 0.7)) { const a = Math.random() * 7, sp = 1.2 + Math.random() * 2.2; puff(Math.cos(a) * 0.4, PADY + 0.1, Math.sin(a) * 0.4, Math.cos(a) * sp, 0.15 + Math.random() * 0.5, Math.sin(a) * sp, 2600 + Math.random() * 1600, 0.7); }
        if (y > HATCH) { gone = true; skyGone = ms - 700 - (Math.sqrt(0.0625 + 0.56 * (HATCH - REST)) - 0.25) / 0.28 * 1000; }
      } else { armOpen = 1; BO.hidden = true; }
    }
    rk.visible = !BO.hidden && !gone;
    const hov = st && st.phase === 'run' ? Math.min(1, Math.max(0, (y - REST) / BO_CAP - 0.6) / 0.4) : 0;   // up near the ceiling it keeps "flying": a slow sway
    rk.position.set((Math.random() - 0.5) * shake + Math.sin(t / 700) * 0.12 * hov, y + Math.sin(t / 430) * 0.08 * hov, (Math.random() - 0.5) * shake + Math.cos(t / 900) * 0.12 * hov);
    rk.rotation.z = Math.sin(t / 800) * 0.04 * hov; rk.rotation.x = Math.cos(t / 950) * 0.04 * hov;
    // the multiplier rides beside the rocket, to your right
    if (cam) { camR.set(1, 0, 0).applyQuaternion(cam.quaternion); camR.y = 0; camR.normalize(); }
    const hy = rk.visible ? y + 2.96 * BO_RKS * 0.62 : BO.boom ? Math.max(2.4, BO.boom.y) : REST + 2.6;
    holoS.position.set(camR.x * 2.6, Math.min(HATCH - 1.0, hy), camR.z * 2.6); holoS.visible = !!st && !gone;
    R0.fire.visible = fireOn > 0.02 && rk.visible; if (R0.fire.visible) { const f = fireOn * (0.85 + Math.random() * 0.3); R0.fire.scale.set(0.8 + fireOn * 0.3, f, 0.8 + fireOn * 0.3); }
    clamps.forEach(cl => { cl.rotation.z += ((armOpen ? -1.1 : 0) - cl.rotation.z) * 0.12; });
    { const pulse = 0.5 + 0.5 * Math.sin(t / 260); ringB.material.color.setRGB(0.31 + pulse * 0.3, 0.85, 1); beamM.opacity = st && st.phase === 'run' ? 0.12 : 0.07; }
    // smoke
    let n = 0;
    for (let i = BO.smoke.length - 1; i >= 0; i--) { const p = BO.smoke[i]; p.age += dt * 1000; if (p.age > p.life) { BO.smoke.splice(i, 1); continue; } }
    for (const p of BO.smoke) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 0.985; p.vz *= 0.985; p.vy *= 0.99; const k = p.age / p.life, s = p.s0 * (0.6 + k * 2.2) * (1 - Math.pow(k, 3));
      M4b.compose(Pb.set(p.x, p.y, p.z), Qb.identity(), Sb.set(s, s * 0.8, s)); smoke.setMatrixAt(n++, M4b); }
    smoke.count = n; smoke.instanceMatrix.needsUpdate = true;
    // explosion
    if (BO.boom) {
      const k = (performance.now() - BO.boom.t) / 1000;
      if (k < 1.1) { const s = 0.4 + Math.min(1, k / 0.35) * 2.6; fireball.scale.setScalar(s); fireball.material.opacity = Math.max(0, 0.95 - k * 0.85); core.scale.setScalar(s * 0.55); core.material.opacity = Math.max(0, 1 - k * 2.2); }
      else { fireball.visible = core.visible = false; }
      let m = 0;
      for (const d of BO.deb) { if (d.y > 0.05) { d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.rx += d.w * dt; d.ry += d.w * 0.7 * dt; if (d.y <= 0.05) { d.y = 0.05; d.vx = d.vz = d.vy = d.w = 0; } }
        M4b.compose(Pb.set(d.x, d.y, d.z), Qb.setFromEuler(Eb.set(d.rx, d.ry, 0)), Sb.set(1, 1, 1)); deb.setMatrixAt(m++, M4b); }
      deb.count = k < 6 ? m : 0; deb.instanceMatrix.needsUpdate = true; if (deb.instanceColor) deb.instanceColor.needsUpdate = true;
      if (k >= 6) BO.boom = null;
    }
    // screens
    const live = st && (st.phase === 'run' || (st.phase === 'bet' && st.betMs - boMs(C) < 10000));
    if (t - lastScr > 1000 / (st && st.phase === 'run' ? (lite ? 8 : 15) : 4)) { lastScr = t; boDrawTerm(term.c, 512, 320, t); term.tex.needsUpdate = true; drawHolo(); boDrawBoard(board.c, 1024, 480, t); board.tex.needsUpdate = true; }
    const flash = BO.skyBoom ? Math.max(0, 1 - (performance.now() - BO.skyBoom) / 1400) : 0;
    if ((gone || flash > 0) && t - lastSky > 1000 / (lite ? 6 : 12)) { lastSky = t; boDrawSky(sky.c, 512, 512, t, { flash, gone: gone ? Math.max(1, skyGone) : 0, label: st ? boMult(C).toFixed(2) + '×' : '' }); sky.tex.needsUpdate = true; BO.skyDirty = true; }
    else if (!gone && !flash && BO.skyDirty) { BO.skyDirty = false; BO.skyBoom = 0; boDrawSky(sky.c, 512, 512, t, { flash: 0, gone: 0 }); sky.tex.needsUpdate = true; }
    // the seated camera follows the rocket up and back down
    if (BO.focus && !camAnim && camHeld && !roam && !bd) {
      const want = rk.visible ? Math.min(HATCH - 1, Math.max(2.6, y + 2.96 * BO_RKS * 0.5)) : gone ? HATCH : BO.boom ? Math.max(2.4, BO.boom.y) : 2.6;
      const k = rk.visible && st && st.phase === 'run' ? Math.min(1, (y - REST) / BO_CAP) : BO.boom ? 0.5 : 0, F = BO.focus, dx = Math.cos(F.a), dz = Math.sin(F.a), dist = BO5.R + 2.3 + k * 0.4;
      const tx = X + dx * dist, ty = 2.5 + k * 3.2, tz = Z + dz * dist;
      cam.position.x += (tx - cam.position.x) * 0.04; cam.position.y += (ty - cam.position.y) * 0.04; cam.position.z += (tz - cam.position.z) * 0.04;
      const fv = 60 + k * 14; if (Math.abs(cam.fov - fv) > 0.05) { cam.fov += (fv - cam.fov) * 0.05; cam.updateProjectionMatrix(); }
      lookNow.x += (X - lookNow.x) * 0.1; lookNow.z += (Z - lookNow.z) * 0.1; lookNow.y += (want - lookNow.y) * 0.06; cam.lookAt(lookNow);
    }
    BO.y = y; BO.gone = gone; BO.live = live;
  });
}
// sit at a Blast Off stand: the camera moves behind your seat, looking at the rocket (the sheet docks to the right)
function boFocus(on, ud) {
  if (!cam || !BO) return false; on = !!on;
  if (!on) { if (BO.focus) { BO.focus = null; focusTags(false); focusView(null); goHome(); } return true; }
  const a = ud && ud.boA != null ? ud.boA : BO5.ANG[1] * Math.PI / 180, dx = Math.cos(a), dz = Math.sin(a);
  const p = new THREE.Vector3(BO5.x + dx * (BO5.R + 2.3), 2.5, BO5.z + dz * (BO5.R + 2.3)), l = new THREE.Vector3(BO5.x, 2.6, BO5.z);
  BO.focus = { a }; focusTags(true); if (roam) endRoam(); if (typeof treeFocus === 'function') treeFocus(false); camHeld = true;
  focusView(p, [l, new THREE.Vector3(BO5.x + dx * BO5.R, 1, BO5.z + dz * BO5.R)]);
  camAnim = { t0: performance.now(), dur: 1000, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: 60, done: null };
  return true;
}
window.FELT_BO = { focus: boFocus, get on() { return !!(BO && BO.focus); }, get ready() { return !!BO && !!cam; }, get state() { return BO ? { y: +(BO.y || 0).toFixed(2), gone: !!BO.gone, phase: BO.phase, boom: !!BO.boom, hidden: !!BO.hidden, terms: BO.terms.length, focus: !!BO.focus } : null; }, get pos() { return { x: BO5.x, z: BO5.z, R: BO5.R }; } };
/* =====================================================================================================
   MONEY ROW (3D): the Sportsbook, the FELT Exchange and the Chip Bank, side by side between Blast Off and the
   east walkway, facing the walkway (+x). Big boards show the live games and prices from the server
   ('sb.peek' / 'st.peek', polled), and the terminals in front open the screens (picks { kind: 'ng', game }).
   ===================================================================================================== */
const MR5 = { x: 13.4, sports: 5.8, stocks: 11.2, bank: 16.6 };   // the boards' wall line (x) and each station's center (z)
const MR_LIVE = { sb: null, sbOff: 0, st: null, t: 0, busy: false };
function mrPoll(t) {
  const N = window.FELT_NET; if (!N || !N.call || MR_LIVE.busy) return;
  const S = MR_LIVE.sb, due = !S ? 0 : S.phase === 'bet' ? Math.min(10000, S.t0 + S.betMs - (Date.now() + MR_LIVE.sbOff) + 600) : S.phase === 'final' ? Math.min(10000, S.t0 + S.endMs - (Date.now() + MR_LIVE.sbOff) + 600) : 10000;
  if (t - MR_LIVE.t < Math.max(2500, due)) return;
  MR_LIVE.t = t; MR_LIVE.busy = true;
  Promise.all([N.call('sb.peek').catch(() => null), N.call('st.peek').catch(() => null)]).then(([sb, st]) => {
    MR_LIVE.busy = false;
    if (sb && sb.games) { MR_LIVE.sb = sb; MR_LIVE.sbOff = sb.now - Date.now(); }
    if (st && st.P) MR_LIVE.st = st;
  });
}
function mrSb() { const U = window.MK; return U && U.sb && (!MR_LIVE.sb || U.sb.id >= MR_LIVE.sb.id) ? [U.sb, U.off] : [MR_LIVE.sb, MR_LIVE.sbOff]; }
function mrSt() { const U = window.MK; return U && U.st && U.st.P ? U.st : MR_LIVE.st; }
function mrCanvas(w, h, draw, fps) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  let last = -1e9; draw(c, 0); tex.needsUpdate = true;
  anim.push(t => { const f = typeof fps === 'function' ? fps() : fps; if (t - last < 1000 / f) return; last = t; draw(c, t); tex.needsUpdate = true; });
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
const MR_ICON = { football: '🏈', hoops: '🏀', soccer: '⚽' };
function mrSportsDraw(c, t) {
  const W = 1024, H = 512, M2 = window.FELT_MARKETS, [S, off] = mrSb();
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#08131f'); g.addColorStop(1, '#03070d'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#0e2a44'; c.fillRect(0, 0, W, 74); c.fillStyle = '#5fb0ff'; c.fillRect(0, 74, W, 4);
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '900 40px Inter, Arial'; c.fillText('SPORTSBOOK', 24, 38);
  if (!S || !M2) { c.textAlign = 'center'; c.fillStyle = '#9fc9ff'; c.font = '800 34px Inter, Arial'; c.fillText('FOOTBALL · BASKETBALL · SOCCER', W / 2, 260); return; }
  const ms = Date.now() + off - S.t0; c.textAlign = 'right'; c.font = '800 26px Inter, Arial';
  if (S.phase === 'bet') { c.fillStyle = '#3ddc84'; c.fillText('BETTING OPEN · ' + Math.max(0, Math.ceil((S.betMs - ms) / 1000)) + 's', W - 24, 38); }
  else if (S.phase === 'live' || S.phase === 'settling') { c.fillStyle = Math.floor(t / 500) % 2 ? '#ff5252' : '#ff9a9a'; c.fillText('● LIVE', W - 24, 38); }
  else { c.fillStyle = '#ffd86b'; c.fillText('FINAL · NEXT GAMES IN ' + Math.max(0, Math.ceil((S.endMs - ms) / 1000)) + 's', W - 24, 38); }
  S.games.forEach((G, i) => {
    const y = 96 + i * 136, live = !!G.res; c.fillStyle = i % 2 ? '#0b1726' : '#0f1d30'; c.fillRect(16, y, W - 32, 124);
    c.textAlign = 'left'; c.fillStyle = '#7f9bb8'; c.font = '800 20px Inter, Arial'; c.fillText(MR_ICON[G.kind] + '  ' + M2.SPORTS[G.kind].league, 34, y + 24);
    c.fillStyle = '#fff'; c.font = '800 34px Inter, Arial'; c.fillText(G.home, 34, y + 66); c.fillText(G.away, 34, y + 104);
    let sh = '', sa = '', clock = '';
    if (live) {
      const f = S.phase === 'live' ? Math.min(1.2, ms / S.liveMs * (G.res.ot ? 1.1 : 1)) : 9, sc = M2.sbScoreAt(G.res, f); sh = sc.h; sa = sc.a;
      clock = f >= 9 ? 'FINAL' + (G.res.ot ? ' OT' : '') : f >= 1 ? 'OVERTIME' : G.kind === 'soccer' ? Math.floor(f * 90) + 1 + "'" : 'Q' + (Math.min(3, Math.floor(f * 4)) + 1);
      c.textAlign = 'right'; c.font = '900 46px Inter, Arial'; c.fillStyle = sh > sa ? '#ffdf8a' : '#fff'; c.fillText(String(sh), W - 190, y + 66); c.fillStyle = sa > sh ? '#ffdf8a' : '#fff'; c.fillText(String(sa), W - 190, y + 104);
      c.fillStyle = '#ffcf4a'; c.font = '800 26px Inter, Arial'; c.fillText(clock, W - 34, y + 86);
    } else {
      c.textAlign = 'right'; c.font = '900 34px Inter, Arial'; c.fillStyle = '#ffdf8a'; c.fillText(G.odds.home.toFixed(2), W - 220, y + 66); c.fillText(G.odds.away.toFixed(2), W - 220, y + 104);
      c.fillStyle = '#9fc9ff'; c.font = '800 22px Inter, Arial'; c.fillText(G.odds.draw ? 'DRAW ' + G.odds.draw.toFixed(2) : 'O/U ' + G.line, W - 34, y + 66); if (G.odds.draw) c.fillText('O/U ' + G.line, W - 34, y + 104);
    }
  });
}
function mrStocksDraw(c, t) {
  const W = 1024, H = 512, S = mrSt(), M2 = window.FELT_MARKETS;
  c.fillStyle = '#04080a'; c.fillRect(0, 0, W, H); c.fillStyle = '#0b2418'; c.fillRect(0, 0, W, 74); c.fillStyle = '#3ddc84'; c.fillRect(0, 74, W, 4);
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '900 40px Inter, Arial'; c.fillText('FELT EXCHANGE', 24, 38);
  c.textAlign = 'right'; c.fillStyle = '#7fe0a8'; c.font = '800 22px Inter, Arial'; c.fillText('PLAY CHIPS · PRICES LIVE', W - 24, 38);
  if (!S || !M2) return;
  M2.STOCKS.forEach((s, i) => {
    const col = i % 2, row = Math.floor(i / 2), x = 24 + col * 500, y = 96 + row * 84, p = S.P[s.sym], o = (S.open || {})[s.sym] || p, ch = o ? (p - o) / o * 100 : 0;
    c.fillStyle = '#0b1512'; c.fillRect(x, y, 476, 72); c.fillStyle = s.col; c.fillRect(x, y, 8, 72);
    c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '900 34px Inter, Arial'; c.fillText(s.sym, x + 22, y + 36);
    c.textAlign = 'right'; c.font = '900 34px Inter, Arial'; c.fillText(p >= 100 ? p.toFixed(0) : p.toFixed(2), x + 330, y + 36);
    c.fillStyle = ch >= 0 ? '#3ddc84' : '#ff6b6b'; c.font = '800 26px Inter, Arial'; c.fillText((ch >= 0 ? '▲ ' : '▼ ') + Math.abs(ch).toFixed(2) + '%', x + 462, y + 36);
  });
  const N = (S.news || [])[0], txt = N ? N.sym + ' ' + (N.up ? '+' : '') + N.pct + '%  ·  ' + N.text + '      ' : 'Breaking market news shows up here      ';
  c.fillStyle = '#ffcf4a'; c.fillRect(0, H - 58, W, 58); c.fillStyle = '#1a1205'; c.font = '900 28px Inter, Arial'; c.textAlign = 'left';
  const w = c.measureText(txt).width, x0 = -((t / 8) % w); for (let x = x0; x < W; x += w) c.fillText(txt, x, H - 29);
}
function mrBankDraw(c, t) {
  const W = 512, H = 256, M2 = window.FELT_MARKETS;
  c.fillStyle = '#100c04'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e9bd55'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ffbf3d'; c.shadowBlur = 18; c.fillStyle = '#ffdf8a'; c.font = '900 50px Georgia'; c.fillText('CHIP BANK', W / 2, 62); c.shadowBlur = 0;
  c.fillStyle = '#fff'; c.font = '800 30px Inter, Arial'; c.fillText('UP TO 10% A DAY', W / 2, 122);
  c.fillStyle = '#c9b48a'; c.font = '700 20px Inter, Arial'; c.fillText('Deposit chips · earn every 24 hours', W / 2, 166);
  c.fillStyle = Math.floor(t / 900) % 2 ? '#3ddc84' : '#1f7a4a'; c.fillRect(W / 2 - 110, 192, 220, 40); c.fillStyle = '#04140a'; c.font = '900 20px Inter, Arial'; c.fillText(M2 ? 'MAX ' + M2.MAX_DAILY.toLocaleString('en-US') + ' / DAY' : 'OPEN', W / 2, 213);
}
// a betting terminal (lectern with a tilted screen), turned to face the walkway
function mrTerminal(L, word, col) {
  const g = ngGroup(L), cab = slotMaterials().cab, trim = slotMaterials().trim;
  decal(M.contact, L.x, L.z, 1.2, 1.2);
  const part = (geo, mat, x, y, z, rx) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; };
  part(new THREE.CylinderGeometry(0.12, 0.3, 1.0, 16), cab, 0, 0.5, 0);
  part(new RoundedBoxGeometry(0.9, 0.08, 0.6, 2, 0.03), cab, 0, 1.04, 0.05, 0.35);
  part(new THREE.PlaneGeometry(0.72, 0.44), ngScreen('mr' + L.game, (c, t) => { c.fillStyle = '#0a1220'; c.fillRect(0, 0, 256, 192); c.fillStyle = col; c.font = '900 30px Inter, Arial'; c.textAlign = 'center'; c.fillText(word, 128, 78); c.fillStyle = '#fff'; c.font = '700 16px Inter, Arial'; c.fillText('TAP TO OPEN', 128, 112); c.fillStyle = Math.floor(t / 700) % 2 ? col : '#ffffff22'; c.fillRect(70, 136, 116, 8); }, 2), 0, 1.09, 0.06, -Math.PI / 2 + 0.35);
  part(new THREE.BoxGeometry(0.86, 0.02, 0.02), trim, 0, 1.0, 0.35);
  hoverRing(g, 0.7, 1.1); shadowy(g); return g;
}
// a board on the wall line: frame + live canvas + a name tag, hung from the ceiling
function mrBoard(z, W, mat, tag, col) {
  const H = W / 2, y = 3.3, x = MR5.x + 0.12, ry = Math.PI / 2;
  const fr = new THREE.Mesh(new THREE.BoxGeometry(0.16, H + 0.24, W + 0.24), slotMaterials().cab); fr.position.set(MR5.x, y, z); add(fr);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat); scr.position.set(x, y, z); scr.rotation.y = ry; add(scr);
  const tg = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.48), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(tag, col, 768, 120) })); tg.position.set(x, y + H / 2 + 0.42, z); tg.rotation.y = ry; add(tg);
  // the same board on the back, for everyone around the Blast Off pad
  const bk = scr.clone(); bk.position.x = MR5.x - 0.12; bk.rotation.y = -ry; add(bk);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), M.metal), y0 = y + H / 2 + 0.66, y1 = typeof ceilH === 'function' ? ceilH() : 11; p.scale.y = y1 - y0; p.position.set(MR5.x, (y0 + y1) / 2, z + s * W * 0.4); add(p); }
  // a low pedestal wall under the board so it reads as a booth and you can't walk behind into it
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.5, 1.1, W + 0.3, 2, 0.06), slotMaterials().cab); base.position.set(MR5.x - 0.1, 0.55, z); add(base); shadowy(base);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, W + 0.2), glowM(col)); strip.position.set(MR5.x + 0.16, 1.0, z); add(strip);
  solids.push({ x: MR5.x - 0.1, z, rx: 0.35, rz: (W + 0.3) / 2 });
}
// the Chip Bank: a round gold vault door in a marble surround, its handle wheel turning slowly, and a teller counter
function mrVault(z) {
  const x = MR5.x, ry = Math.PI / 2, gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.28 }), steel = new THREE.MeshStandardMaterial({ color: 0xc4c8d0, metalness: 0.85, roughness: 0.3 });
  const wall = new THREE.Mesh(new RoundedBoxGeometry(0.5, 4.6, 4.8, 2, 0.08), new THREE.MeshStandardMaterial({ color: 0xe8e1d2, roughness: 0.42, metalness: 0.05 })); wall.position.set(x - 0.15, 2.3, z); add(wall); shadowy(wall);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.14, 12, 48), gold); ring.position.set(x + 0.12, 2.35, z); ring.rotation.y = ry; add(ring);
  const door = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.22, 48), steel); door.position.set(x + 0.14, 2.35, z); door.rotation.z = Math.PI / 2; add(door);
  const hub = new THREE.Group(); hub.position.set(x + 0.3, 2.35, z); hub.rotation.y = ry; add(hub);
  hub.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 20).rotateX(Math.PI / 2), gold));
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 32), gold); hub.add(wheel);
  for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 8), gold); sp.rotation.z = k * Math.PI / 3; hub.add(sp); }
  anim.push(t => { hub.rotation.z = Math.sin(t / 2600) * 0.6; });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), mrCanvas(512, 256, mrBankDraw, lite ? 0.5 : 1)); sg.position.set(x + 0.12, 5.25, z); sg.rotation.y = ry; add(sg);
  const sb = sg.clone(); sb.position.set(x - 0.42, 3.2, z); sb.rotation.y = -ry; add(sb);   // the back of the vault wall faces the Blast Off pad
  solids.push({ x: x - 0.15, z, rx: 0.4, rz: 2.4 });
}
function money5() {
  if (!window.FELT_MARKETS) return;
  // preview of the new rooms (until the lobby places them): ?mkrooms=1 builds both far east of the floor
  if (/[?&]mkrooms=1/.test(location.search) && typeof exchangeRoom5 === 'function') { exchangeRoom5({ x: 160, z: 0, ry: 0, shell: true }); sportsRoom5({ x: 200, z: 0, ry: 0, shell: true }); bankHall5({ x: 240, z: 0, ry: 0, shell: true }); }
  anim.push(mrPoll);
  const ry = Math.PI / 2, tx = MR5.x + 1.75;
  // Sportsbook
  mrBoard(MR5.sports, 4.4, mrCanvas(1024, 512, mrSportsDraw, () => { const [S] = mrSb(); return lite ? 1 : S && S.phase === 'live' ? 6 : 1; }), 'SPORTSBOOK', '#5fb0ff');
  for (const dz of [-1.1, 1.1]) mrTerminal({ game: 'sports', x: tx, z: MR5.sports + dz, ry }, 'BET SPORTS', '#5fb0ff');
  // FELT Exchange
  mrBoard(MR5.stocks, 4.4, mrCanvas(1024, 512, mrStocksDraw, lite ? 2 : 12), 'FELT EXCHANGE', '#3ddc84');
  for (const dz of [-1.1, 1.1]) mrTerminal({ game: 'stocks', x: tx, z: MR5.stocks + dz, ry }, 'TRADE', '#3ddc84');
  // Chip Bank
  mrVault(MR5.bank);
  for (const dz of [-1.0, 1.0]) mrTerminal({ game: 'bank', x: tx, z: MR5.bank + dz, ry }, 'CHIP BANK', '#ffd86b');
  // the row's sign, readable from the walkway and from the doors
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.9), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('MONEY ROW  ·  SPORTS · STOCKS · BANK', '#ffd86b', 1024, 154) })); s.position.set(MR5.x + 1.6, 6.3, 19.4); add(s);
}
/* =====================================================================================================
   MONEY ROOMS (3D): the FELT Exchange trading floor and the Sportsbook arena, as rooms of their own.
   The lobby builds the shells (walls, doors) and calls exchangeRoom5(o) / sportsRoom5(o) with the room's
   floor rectangle: o = { x, z, ry, w, d, h, shell }. In the room's own frame the entrance is the +z wall
   and the big screens hang on the back (-z) wall. ry turns the whole room (multiples of PI/2 keep the
   walk-collision boxes exact). o.shell = true also builds simple walls/ceiling (for previews and tests).
   Live data: st.peek (prices, index, news), sb.peek (FELT League), sbr.peek (real games), polled.
   ===================================================================================================== */
const MRR = { sbr: null, t: 0, busy: false };
function mrrPoll(t) {
  const N = window.FELT_NET; if (!N || !N.call || MRR.busy || t - MRR.t < 30000) return;
  MRR.t = t; MRR.busy = true;
  N.call('sbr.peek').then(r => { MRR.busy = false; if (r && r.events) MRR.sbr = r; }).catch(() => { MRR.busy = false; });
}
// a room frame: local (lx, lz) -> world, plus helpers that add meshes/solids/picks in that frame
function mrrFrame(o) {
  const g = new THREE.Group(); g.position.set(o.x, 0, o.z); g.rotation.y = o.ry || 0; add(g);
  const c = Math.cos(o.ry || 0), s = Math.sin(o.ry || 0), q = Math.round((o.ry || 0) / (Math.PI / 2)) & 1;
  const W = (lx, lz) => ({ x: o.x + lx * c + lz * s, z: o.z - lx * s + lz * c });
  const F = {
    g, W,
    put(mesh, lx, ly, lz, ry) { mesh.position.set(lx, ly, lz); if (ry) mesh.rotation.y = ry; g.add(mesh); return mesh; },
    solid(lx, lz, rx, rz) { const p = W(lx, lz); solids.push({ x: p.x, z: p.z, rx: q ? rz : rx, rz: q ? rx : rz }); },
    // a clickable station that opens a screen (uses the shared ng picks so walking up + E works)
    station(game, lx, lz, lry, word, col) { const p = W(lx, lz); return mrTerminal({ game, x: p.x, z: p.z, ry: (o.ry || 0) + (lry || 0) }, word, col); }
  };
  return F;
}
function mrrMat(col, rough, metal) { return new THREE.MeshStandardMaterial({ color: col, roughness: rough == null ? 0.5 : rough, metalness: metal || 0 }); }
// simple shell for previews (the real one comes from the lobby)
function mrrShell(F, w, d, h, wallCol, floorMat, ceilCol, accent) {
  const wall = mrrMat(wallCol, 0.7), g = F.g;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.005; fl.receiveShadow = true; g.add(fl);
  // a finished ceiling (not a black void): its own colour, a lit cove strip round the top of the walls and rows of downlights
  const cm = mrrMat(ceilCol == null ? 0x2a2620 : ceilCol, 0.85); cm.emissive = new THREE.Color(ceilCol == null ? 0x2a2620 : ceilCol); cm.emissiveIntensity = 0.35;
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(w, d), cm); ce.rotation.x = Math.PI / 2; ce.position.y = h; g.add(ce);
  const acc = new THREE.MeshBasicMaterial({ color: accent == null ? 0xffd27a : accent, toneMapped: false });
  for (const [sx, sz, x, z] of [[w - 0.7, 0.06, 0, -d / 2 + 0.2], [w - 0.7, 0.06, 0, d / 2 - 0.2], [0.06, d - 0.7, -w / 2 + 0.2, 0], [0.06, d - 0.7, w / 2 - 0.2, 0]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.06, sz), acc); l.position.set(x, h - 0.35, z); g.add(l); }
  const nx = Math.max(2, Math.round(w / 4.5)), nz = Math.max(2, Math.round(d / 4.5)), dl = new THREE.InstancedMesh(new THREE.CircleGeometry(0.22, 16), new THREE.MeshBasicMaterial({ color: 0xfff3dc, toneMapped: false }), nx * nz), mx = new THREE.Matrix4(), rq = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), one = new THREE.Vector3(1, 1, 1);
  for (let i = 0, k = 0; i < nx; i++) for (let j = 0; j < nz; j++, k++) dl.setMatrixAt(k, mx.compose(new THREE.Vector3((i + 0.5) / nx * w - w / 2, h - 0.01, (j + 0.5) / nz * d - d / 2), rq, one));
  g.add(dl);
  // a darker wainscot band and a trim line so the walls read as panelled rooms
  const wm = mrrMat(new THREE.Color(wallCol).multiplyScalar(0.55).getHex(), 0.6);
  for (const [sx, sz, x, z] of [[w - 0.4, 0.34, 0, -d / 2 + 0.02], [0.34, d - 0.4, -w / 2 + 0.02, 0], [0.34, d - 0.4, w / 2 - 0.02, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, 1.2, sz), wm); b.position.set(x, 0.6, z); g.add(b); const t = new THREE.Mesh(new THREE.BoxGeometry(sx, 0.05, sz + 0.02), acc); t.position.set(x, 1.22, z); g.add(t); }
  const box = (sx, sy, sz, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), wall); m.position.set(x, sy / 2, z); g.add(m); };
  box(w, h, 0.3, 0, -d / 2); box(0.3, h, d, -w / 2, 0); box(0.3, h, d, w / 2, 0);
  const door = 6; box((w - door) / 2, h, 0.3, -(w + door) / 4, d / 2); box((w - door) / 2, h, 0.3, (w + door) / 4, d / 2);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(door, h - 4.2, 0.3), wall); lintel.position.set(0, 4.2 + (h - 4.2) / 2, d / 2); g.add(lintel);
  F.solid(0, -d / 2, w / 2, 0.2); F.solid(-w / 2, 0, 0.2, d / 2); F.solid(w / 2, 0, 0.2, d / 2); F.solid(-(w + door) / 4, d / 2, (w - door) / 4, 0.2); F.solid((w + door) / 4, d / 2, (w - door) / 4, 0.2);
}
function mrrFloorTex(base, line, logo, sub) {
  return canvasTex(1024, 1024, (c, W, H) => {
    c.fillStyle = base; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`; c.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    c.strokeStyle = line; c.lineWidth = 3; for (let i = 64; i < W; i += 128) { c.globalAlpha = 0.35; c.beginPath(); c.moveTo(i, 0); c.lineTo(i, H); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(W, i); c.stroke(); }
    c.globalAlpha = 1; if (!logo) return;
    c.strokeStyle = line; c.lineWidth = 10; c.beginPath(); c.arc(W / 2, H / 2, 300, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(W / 2, H / 2, 270, 0, 7); c.stroke();
    c.fillStyle = line; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 92px Georgia'; c.fillText(logo, W / 2, H / 2 - 20); c.font = '700 34px Inter, Arial'; c.fillText(sub || '', W / 2, H / 2 + 60);
  });
}

/* ============================== FELT EXCHANGE: the trading floor ============================== */
// the big curved market wall: every stock as a heat-map tile + the FELT 500 in the middle
function mrrMarketWall(c, t) {
  const W = 2048, H = 512, M2 = window.FELT_MARKETS, S = mrSt();
  c.fillStyle = '#04070c'; c.fillRect(0, 0, W, H);
  if (!S || !M2) { c.fillStyle = '#3ddc84'; c.font = '900 90px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FELT EXCHANGE', W / 2, H / 2); return; }
  const L = M2.STOCKS, cols = 8, tw = (W - 560) / cols, th = (H - 40) / 2;
  L.forEach((s, i) => {
    const side = i < 8 ? 0 : 1, k = i % 8, col = k % 4, row = Math.floor(k / 4), x = side ? 1300 + col * (tw * 0.92) : 20 + col * (tw * 0.92), y = 20 + row * th, p = S.P[s.sym], o = (S.open || {})[s.sym] || p, ch = o ? (p - o) / o : 0;
    const a = Math.min(1, Math.abs(ch) / 0.05), base = ch >= 0 ? [20 + 30 * a, 70 + 120 * a, 40 + 50 * a] : [90 + 140 * a, 20 + 20 * a, 28 + 20 * a];
    c.fillStyle = `rgb(${base.map(Math.round).join(',')})`; c.fillRect(x + 4, y + 4, tw * 0.92 - 8, th - 8);
    c.fillStyle = '#ffffff'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '900 46px Inter, Arial'; c.fillText(s.sym, x + 18, y + 62);
    c.font = '800 40px Inter, Arial'; c.fillText(p >= 100 ? p.toFixed(0) : p.toFixed(2), x + 18, y + 120);
    c.font = '800 32px Inter, Arial'; c.fillStyle = ch >= 0 ? '#c9ffd9' : '#ffd0d0'; c.fillText((ch >= 0 ? '▲ +' : '▼ ') + (ch * 100).toFixed(2) + '%', x + 18, y + 170);
    c.fillStyle = '#ffffff99'; c.font = '700 22px Inter, Arial'; c.fillText(M2.SECTORS[s.sec].name.toUpperCase(), x + 18, y + 210);
  });
  // center: the index + the latest headline
  const cx = W / 2, idx = S.idx || 0;
  c.fillStyle = '#0a1422'; c.fillRect(cx - 250, 20, 500, H - 40); c.strokeStyle = '#e9bd55'; c.lineWidth = 4; c.strokeRect(cx - 250, 20, 500, H - 40);
  c.textAlign = 'center'; c.fillStyle = '#e9bd55'; c.font = '900 40px Georgia'; c.fillText('FELT 500', cx, 84);
  c.fillStyle = '#fff'; c.font = '900 92px Inter, Arial'; c.fillText(idx.toFixed(2), cx, 190);
  const N = (S.news || [])[0];
  if (N) { const fresh = Date.now() - N.at < 120e3; c.fillStyle = fresh && Math.floor(t / 400) % 2 ? '#ff5252' : N.up ? '#3ddc84' : '#ff6b6b'; c.font = '900 30px Inter, Arial'; c.fillText(fresh ? 'BREAKING' : 'LATEST', cx, 262);
    c.fillStyle = '#fff'; c.font = '700 26px Inter, Arial'; const words = N.text.split(' '); let line = '', y = 310; for (const w of words) { if (c.measureText(line + w).width > 440) { c.fillText(line, cx, y); y += 34; line = ''; } line += w + ' '; } c.fillText(line, cx, y);
    c.fillStyle = N.up ? '#3ddc84' : '#ff6b6b'; c.font = '900 34px Inter, Arial'; c.fillText((N.sym || (N.sec ? M2.SECTORS[N.sec].name : 'MARKET')) + ' ' + (N.pct >= 0 ? '+' : '') + N.pct + '%', cx, y + 52); }
  // session clock: the hourly bell
  const left = M2.EX.SESSION - (Date.now() % M2.EX.SESSION), mm = Math.floor(left / 60e3), ss = Math.floor(left % 60e3 / 1000);
  c.fillStyle = '#ffffff88'; c.font = '700 22px Inter, Arial'; c.fillText('NEXT BELL ' + mm + ':' + String(ss).padStart(2, '0'), cx, H - 34);
}
// a ticker ribbon texture: one long strip of "SYM price ▲%" that scrolls (texture offset)
function mrrTickerTex() {
  const cv = document.createElement('canvas'); cv.width = 4096; cv.height = 64; const c = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
  let last = -1e9;
  const draw = () => {
    const M2 = window.FELT_MARKETS, S = mrSt(); c.fillStyle = '#020407'; c.fillRect(0, 0, 4096, 64); c.textBaseline = 'middle'; c.font = '800 36px Inter, Arial';
    if (!S || !M2) { c.fillStyle = '#3ddc84'; c.fillText('FELT EXCHANGE · LIVE PRICES', 30, 34); tex.needsUpdate = true; return; }
    let x = 20;
    for (let r = 0; r < 2 && x < 4096; r++) for (const s of M2.STOCKS) { const p = S.P[s.sym], o = (S.open || {})[s.sym] || p, ch = o ? (p - o) / o * 100 : 0; c.fillStyle = '#fff'; c.fillText(s.sym, x, 34); x += c.measureText(s.sym).width + 12; c.fillStyle = '#ffdf8a'; const pt = p >= 100 ? p.toFixed(1) : p.toFixed(2); c.fillText(pt, x, 34); x += c.measureText(pt).width + 10; c.fillStyle = ch >= 0 ? '#3ddc84' : '#ff6b6b'; const ct = (ch >= 0 ? '▲' : '▼') + Math.abs(ch).toFixed(2) + '%'; c.fillText(ct, x, 34); x += c.measureText(ct).width + 60; }
    tex.needsUpdate = true;
  };
  draw();
  anim.push(t => { tex.offset.x = (t / 60000) % 1; if (t - last > 5000) { last = t; draw(); } });
  return new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
}
// a sector trading post: a column with an eight-sided hood of screens (the sector's stocks), like an exchange floor post
function mrrPostDraw(sec) {
  return (c, t) => {
    const W = 512, H = 256, M2 = window.FELT_MARKETS, S = mrSt(); c.fillStyle = '#05080e'; c.fillRect(0, 0, W, H);
    if (!M2) return; const SE = M2.SECTORS[sec]; c.fillStyle = SE.col; c.fillRect(0, 0, W, 44); c.fillStyle = '#04070c'; c.font = '900 28px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(SE.name.toUpperCase(), W / 2, 23);
    const L = M2.STOCKS.filter(s => s.sec === sec); if (!S) return;
    L.slice(0, 3).forEach((s, i) => { const y = 78 + i * 62, p = S.P[s.sym], o = (S.open || {})[s.sym] || p, ch = o ? (p - o) / o * 100 : 0;
      c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '900 34px Inter, Arial'; c.fillText(s.sym, 22, y);
      c.textAlign = 'right'; c.fillStyle = '#ffdf8a'; c.fillText(p >= 100 ? p.toFixed(1) : p.toFixed(2), 330, y); c.fillStyle = ch >= 0 ? '#3ddc84' : '#ff6b6b'; c.font = '800 28px Inter, Arial'; c.fillText((ch >= 0 ? '+' : '') + ch.toFixed(2) + '%', W - 20, y); });
  };
}
function mrrPost(F, lx, lz, sec, mats) {
  const g = new THREE.Group(); F.put(g, lx, 0, lz);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 1.05, 8), mats.wood); base.position.y = 0.52; g.add(base);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.06, 8), mats.brass); top.position.y = 1.06; g.add(top);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.2, 16), mats.brass); col.position.y = 2.15; g.add(col);
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.35, 0.95, 8, 1, true), mats.dark); hood.position.y = 3.6; g.add(hood);
  const scr = mrCanvas(512, 256, mrrPostDraw(sec), lite ? 0.5 : 1);
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8, p = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.54), scr); p.position.set(Math.sin(a) * 1.45, 3.6, Math.cos(a) * 1.45); p.rotation.y = a; p.rotation.x = 0.07; g.add(p); }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.5, 0.22, 8), mats.brass); cap.position.y = 4.18; g.add(cap);
  const glow = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.025, 6, 8), glowM(window.FELT_MARKETS ? window.FELT_MARKETS.SECTORS[sec].col : '#3ddc84')); glow.rotation.x = Math.PI / 2; glow.rotation.z = Math.PI / 8; glow.position.y = 1.1; g.add(glow);
  shadowy(g); F.solid(lx, lz, 1.25, 1.25);
  return g;
}
// bronze statues: a charging bull and a bear, simple sculpted shapes (original designs)
function mrrBull(F, lx, lz, ry, mat) {
  const g = new THREE.Group(); F.put(g, lx, 0, lz, ry);
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(2.8, 0.7, 1.5, 2, 0.06), mrrMat(0x1a1b1f, 0.35, 0.2)); plinth.position.y = 0.35; g.add(plinth);
  const P = (geo, x, y, z, rx, ry2, rz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx || 0, ry2 || 0, rz || 0); g.add(m); return m; };
  const body = P(new THREE.CapsuleGeometry(0.42, 1.1, 6, 16), 0.05, 1.55, 0, 0, 0, Math.PI / 2 - 0.12); body.scale.set(1, 1, 0.9);
  P(new THREE.SphereGeometry(0.5, 16, 12), 0.45, 1.66, 0).scale.set(1, 1.05, 0.95);           // shoulders hump
  const head = P(new THREE.CapsuleGeometry(0.2, 0.32, 4, 12), 1.02, 1.28, 0, 0, 0, 1.0);
  P(new THREE.SphereGeometry(0.17, 12, 10), 1.2, 1.12, 0).scale.set(1, 0.8, 1.1);              // muzzle
  for (const s of [-1, 1]) {
    const horn = P(new THREE.ConeGeometry(0.06, 0.42, 8), 0.95, 1.6, s * 0.22, s * -0.9, 0, -0.5);
    P(new THREE.CapsuleGeometry(0.09, 0.55, 4, 8), 0.55, 0.95, s * 0.2, 0, 0, -0.5);              // front legs (charging)
    P(new THREE.CapsuleGeometry(0.1, 0.55, 4, 8), -0.45, 0.98, s * 0.22, 0, 0, 0.35);             // back legs
  }
  const tail = P(new THREE.CapsuleGeometry(0.035, 0.6, 4, 6), -0.75, 1.72, 0, 0, 0, -0.9);
  shadowy(g); F.solid(lx, lz, 1.4, 1.4); return g;
}
function mrrBear(F, lx, lz, ry, mat) {
  const g = new THREE.Group(); F.put(g, lx, 0, lz, ry);
  const plinth = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.7, 1.5, 2, 0.06), mrrMat(0x1a1b1f, 0.35, 0.2)); plinth.position.y = 0.35; g.add(plinth);
  const P = (geo, x, y, z, rz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz || 0; g.add(m); return m; };
  P(new THREE.CapsuleGeometry(0.5, 0.9, 6, 16), 0, 1.45, 0, Math.PI / 2 - 0.05).scale.set(1, 1, 0.95);
  P(new THREE.SphereGeometry(0.36, 16, 12), 0.85, 1.42, 0);
  P(new THREE.SphereGeometry(0.17, 12, 10), 1.13, 1.33, 0).scale.set(1.2, 0.85, 0.9);
  for (const s of [-1, 1]) { P(new THREE.SphereGeometry(0.1, 10, 8), 0.75, 1.75, s * 0.24); P(new THREE.CapsuleGeometry(0.15, 0.4, 4, 8), 0.5, 0.92, s * 0.25); P(new THREE.CapsuleGeometry(0.16, 0.4, 4, 8), -0.5, 0.92, s * 0.26); }
  shadowy(g); F.solid(lx, lz, 1.3, 1.3); return g;
}
// a brass armillary globe on a marble plinth, rings turning slowly, a green 'world market' core
function mrrGlobe(F, lx, lz, mats) {
  const g = new THREE.Group(); F.put(g, lx, 0, lz);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.05, 0.9, 32), new THREE.MeshPhysicalMaterial({ color: 0xe8e1d2, roughness: 0.25, clearcoat: 0.6 })); pl.position.y = 0.45; g.add(pl);
  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.04, 8, 40), mats.brass); trim.rotation.x = Math.PI / 2; trim.position.y = 0.9; g.add(trim);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.9, 12), mats.brass); stem.position.y = 1.35; g.add(stem);
  const rot = new THREE.Group(); rot.position.y = 2.6; rot.userData.dyn = true; g.add(rot);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 3), new THREE.MeshStandardMaterial({ color: 0x0f3a24, emissive: 0x1f8a4c, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.4, flatShading: true })); rot.add(core);
  const rings = [];
  for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.95 + k * 0.12, 0.035, 8, 64), mats.brass); r.rotation.set(k * 0.9, k * 0.6, 0); rot.add(r); rings.push(r); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 8, 64), mats.brass); band.rotation.x = Math.PI / 2 - 0.4; rot.add(band);
  anim.push(t => { rot.rotation.y = t / 4000; rings.forEach((r, i) => { r.rotation.x += 0.002 * (i + 1); }); });
  shadowy(g); F.solid(lx, lz, 1.0, 1.0); return g;
}
// the opening bell on its balcony: swings at the top of every hour (each trading session)
function mrrBell(F, lx, ly, lz, mats) {
  const g = new THREE.Group(); F.put(g, lx, ly, lz);
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.16), mats.wood); yoke.position.y = 0.95; g.add(yoke);
  for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8), mats.brass); post.position.set(s * 0.65, 0.45, 0); g.add(post); }
  const sw = new THREE.Group(); sw.userData.dyn = true; sw.position.y = 0.9; g.add(sw);
  const pts = []; for (let i = 0; i <= 14; i++) { const v = i / 14; pts.push(new THREE.Vector2(0.06 + 0.42 * Math.pow(v, 1.6) + (v > 0.92 ? 0.05 : 0), -v * 0.75)); }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mats.brass); sw.add(bell);
  anim.push(() => { const into = Date.now() % 3600e3; sw.rotation.z = into < 8000 ? Math.sin(into / 180) * 0.5 * (1 - into / 8000) : 0; });
  return g;
}
function mrrDeskMon(c, t, seed) {
  const W = 256, H = 160, M2 = window.FELT_MARKETS, S = mrSt(); c.fillStyle = '#05080e'; c.fillRect(0, 0, W, H);
  if (!M2 || !S) return; const s = M2.STOCKS[seed % M2.STOCKS.length], h = ((S.hist || {})[s.sym] || []).slice(-60).concat([S.P[s.sym]]);
  c.fillStyle = s.col; c.font = '900 22px Inter, Arial'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s.sym, 10, 18); c.fillStyle = '#fff'; c.textAlign = 'right'; c.fillText(S.P[s.sym].toFixed(2), W - 10, 18);
  if (h.length < 2) return; const lo = Math.min(...h), hi = Math.max(...h) + 1e-9, up = h[h.length - 1] >= h[0];
  c.strokeStyle = up ? '#3ddc84' : '#ff6b6b'; c.lineWidth = 3; c.beginPath(); h.forEach((v, i) => { const x = 8 + i * (W - 16) / (h.length - 1), y = H - 12 - (v - lo) / (hi - lo) * (H - 50); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
}
function exchangeRoom5(o) {
  o = Object.assign({ w: 28, d: 24, h: 9 }, o); const F = mrrFrame(o), w = o.w, d = o.d, h = o.h;
  anim.push(mrPoll);
  const mats = { brass: new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.25 }), wood: new THREE.MeshPhysicalMaterial({ color: 0x3a2414, roughness: 0.35, clearcoat: 0.8 }), dark: mrrMat(0x0c0f14, 0.5, 0.3), bronze: new THREE.MeshStandardMaterial({ color: 0x6e4a26, metalness: 0.9, roughness: 0.38 }) };
  const floorMat = new THREE.MeshPhysicalMaterial({ map: mrrFloorTex('#0d1a14', '#c9a24a', 'FELT', 'EXCHANGE · EST. 2026'), roughness: 0.25, clearcoat: 0.6 });
  if (o.shell) mrrShell(F, w, d, h, 0x24382e, floorMat, 0x1c2a24, 0x3ddc84);
  else { const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, d - 0.4), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.012; F.g.add(fl); }
  // the curved market wall on the back wall
  const R = w * 1.1, arc = (w - 3) / R, cz = -d / 2 + 0.6 + R, wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 4.6, 48, 1, true, Math.PI - arc / 2, arc), mrCanvas(2048, 512, mrrMarketWall, lite ? 1 : 2));
  wall.material.side = THREE.BackSide; F.put(wall, 0, 4.9, cz); wall.scale.x = -1;
  const frameTop = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.05, R - 0.05, 0.12, 48, 1, true, Math.PI - arc / 2, arc), mats.brass); frameTop.material = mats.brass; F.put(frameTop, 0, 7.25, cz);
  const wallBack = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.12, R + 0.12, 4.9, 48, 1, true, Math.PI - arc / 2, arc), mats.dark); F.put(wallBack, 0, 4.9, cz);
  const frameBot = frameTop.clone(); frameBot.position.y = 2.55; F.g.add(frameBot);
  // the bell balcony under the wall
  const bal = new THREE.Mesh(new RoundedBoxGeometry(5.2, 0.3, 2.0, 2, 0.08), mats.wood); F.put(bal, 0, 1.6, -d / 2 + 1.4);
  const balRail = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 0.08), mats.brass); F.put(balRail, 0, 2.6, -d / 2 + 2.35);
  for (let i = -5; i <= 5; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), mats.brass); F.put(b, i * 0.48, 2.12, -d / 2 + 2.35); }
  const balFront = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.9), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('FELT EXCHANGE', '#e9bd55', 1024, 200, 'OPENING BELL EVERY HOUR') })); F.put(balFront, 0, 1.0, -d / 2 + 2.42);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.5, 1.8), mats.wood); F.put(leg, s * 2.3, 0.75, -d / 2 + 1.4); }
  mrrBell(F, 0, 1.75, -d / 2 + 1.2, mats); F.solid(0, -d / 2 + 1.4, 2.7, 1.1);
  // ticker ribbons around three walls
  const tk = mrrTickerTex();
  const rib = (len, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.42), tk); F.put(m, x, h - 1.0, z, ry); };
  rib(d - 1, -w / 2 + 0.2, 0, Math.PI / 2); rib(d - 1, w / 2 - 0.2, 0, -Math.PI / 2); rib(w - 7, 0, d / 2 - 0.2, Math.PI);
  // four sector trading posts in the middle of the floor
  const posts = [['tech', -5.5, -3.2], ['space', 5.5, -3.2], ['fun', -5.5, 3.0], ['food', 5.5, 3.0]];
  for (const [sec, x, z] of posts) mrrPost(F, x, z, sec, mats);
  // a sunken trading pit in the center with a ring of terminals
  const pit = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.2, 0.25, 32), mats.dark); F.put(pit, 0, 0.12, -0.1);
  const pitRing = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.06, 8, 48), mats.brass); pitRing.rotation.x = Math.PI / 2; F.put(pitRing, 0, 0.26, -0.1);
  // four terminals around a solid brass kiosk in the pit, facing out (players stand around the pit, never inside it)
  const kiosk = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.2, 1.1, 24), mats.brass); F.put(kiosk, 0, 0.55, -0.1); F.solid(0, -0.1, 1.9, 1.9);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; F.station('stocks', Math.sin(a) * 1.75, -0.1 + Math.cos(a) * 1.75, a, 'TRADE', '#3ddc84'); }
  // trading desks with twin monitors along both side walls (decor)
  const deskGeo = new RoundedBoxGeometry(2.4, 0.08, 0.9, 2, 0.03), legGeo = new THREE.BoxGeometry(0.06, 0.74, 0.8);
  let seed = 0;
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
    const lz = -d / 2 + 5 + i * 3.6, lx = side * (w / 2 - 1.4), g = new THREE.Group(); F.put(g, lx, 0, lz, side < 0 ? Math.PI / 2 : -Math.PI / 2);
    const top = new THREE.Mesh(deskGeo, mats.wood); top.position.y = 0.76; g.add(top);
    for (const s of [-1, 1]) { const l = new THREE.Mesh(legGeo, mats.dark); l.position.set(s * 1.1, 0.37, 0); g.add(l); }
    for (const s of [-0.55, 0.55]) { const mon = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.6), mrCanvas(256, 160, (c, t) => mrrDeskMon(c, t, seed), lite ? 0.2 : 0.5)); seed += 3; mon.position.set(s, 1.22, -0.2); g.add(mon);
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.63, 0.04), mats.dark); bk.position.set(s, 1.22, -0.23); g.add(bk); }
    const chair = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.9, 0.6, 2, 0.12), mrrMat(0x15151a, 0.5)); chair.position.set(0, 0.45, 0.75); g.add(chair);
    shadowy(g); F.solid(lx, lz, side ? 0.6 : 1.3, 1.3);
  }
  // bull and bear by the entrance, and a welcome board
  mrrGlobe(F, -w / 2 + 4.0, d / 2 - 3.4, mats); mrrGlobe(F, w / 2 - 4.0, d / 2 - 3.4, mats);
  for (const s of [-1, 1]) F.station('stocks', s * 4.4, d / 2 - 1.6, 0, 'TRADE', '#3ddc84');
  // brass chandeliers (emissive rings, no extra lights)
  for (const x of [-6, 0, 6]) { const ch = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 8, 40), mats.brass); ch.rotation.x = Math.PI / 2; F.put(ch, x, h - 1.8, 1); const gl = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.03, 6, 40), glowM('#fff1c4')); gl.rotation.x = Math.PI / 2; F.put(gl, x, h - 1.85, 1); }
  if (!lite) for (const [x, z] of [[-7, 2], [7, 2], [0, -6]]) { const L2 = new THREE.PointLight(0xfff0d0, 60, 22, 1.4); F.put(L2, x, h - 1.6, z); }
  if (typeof mergeStatic === 'function') mergeStatic(F.g);   // one mesh per material for the whole room (draw calls); moving parts are marked dyn
  return F;
}

/* ============================== SPORTSBOOK: the arena ============================== */
function mrrSbrList() { const B = MRR.sbr; if (!B || !B.events) return []; const now = Date.now(); return B.events.filter(e => e.state === 'in').concat(B.events.filter(e => e.state === 'pre' && e.odds).sort((a, b) => a.t - b.t)).concat(B.events.filter(e => e.state === 'post' && now - e.t < 8 * 3600e3)); }
// the main screen: up to 8 real games as scoreboard tiles (live first)
function mrrMainWall(c, t) {
  const W = 2048, H = 1024, L = mrrSbrList(), lg = {}; ((MRR.sbr || {}).leagues || []).forEach(l => { lg[l.id] = l; });
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#071423'); g.addColorStop(1, '#02060c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#0e2a44'; c.fillRect(0, 0, W, 110); c.fillStyle = '#5fb0ff'; c.fillRect(0, 110, W, 6);
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '900 64px Inter, Arial'; c.fillText('FELT SPORTSBOOK', 40, 58);
  c.textAlign = 'right'; c.font = '800 38px Inter, Arial'; c.fillStyle = '#ffcf4a'; c.fillText(L.some(e => e.state === 'in') ? '● LIVE NOW' : 'TODAY’S GAMES', W - 40, 58);
  if (!L.length) { c.textAlign = 'center'; c.fillStyle = '#9fc9ff'; c.font = '800 54px Inter, Arial'; c.fillText('NFL · NBA · NHL · COLLEGE · SOCCER', W / 2, H / 2); c.font = '700 34px Inter, Arial'; c.fillStyle = '#ffffff99'; c.fillText('Real games, play chips. Bet at any window.', W / 2, H / 2 + 70); return; }
  L.slice(0, 8).forEach((e, i) => {
    const col = i % 2, row = Math.floor(i / 2), x = 30 + col * 1004, y = 136 + row * 220, live = e.state === 'in', fin = e.state === 'post';
    c.fillStyle = live ? '#1b0d12' : '#0c1828'; c.fillRect(x, y, 984, 204); if (live) { c.strokeStyle = Math.floor(t / 500) % 2 ? '#ff5252' : '#ff525255'; c.lineWidth = 5; c.strokeRect(x + 3, y + 3, 978, 198); }
    const L1 = lg[e.lg] || { icon: '', name: '' }; c.textAlign = 'left'; c.fillStyle = '#7f9bb8'; c.font = '800 28px Inter, Arial'; c.fillText(L1.icon + ' ' + L1.name.toUpperCase(), x + 24, y + 30);
    c.textAlign = 'right'; c.fillStyle = live ? '#ff7b7b' : fin ? '#ffd86b' : '#9fc9ff'; c.fillText(live ? '● ' + (e.detail || 'LIVE') : fin ? (e.detail || 'FINAL').toUpperCase() : new Date(e.t).toLocaleTimeString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }), x + 960, y + 30);
    [[e.away, 88], [e.home, 154]].forEach(([tm, yy], k) => {
      c.fillStyle = tm.col; c.fillRect(x + 24, y + yy - 24, 48, 48); c.fillStyle = tm.alt; c.fillRect(x + 24, y + yy + 16, 48, 8);
      c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '800 46px Inter, Arial'; c.fillText(tm.name, x + 92, y + yy);
      c.textAlign = 'right';
      if (live || fin) { const other = k ? e.away : e.home; c.fillStyle = tm.sc > other.sc ? '#ffdf8a' : '#fff'; c.font = '900 64px Inter, Arial'; c.fillText(tm.sc == null ? '' : String(tm.sc), x + 960, y + yy); }
      else if (e.odds) { const od = k ? e.odds.home : e.odds.away; c.fillStyle = '#ffdf8a'; c.font = '900 50px Inter, Arial'; if (od) c.fillText(od.toFixed(2), x + 960, y + yy); c.fillStyle = '#9fc9ff'; c.font = '700 30px Inter, Arial'; if (e.odds.spread != null) c.fillText((k ? e.odds.spread : -e.odds.spread) > 0 ? '+' + (k ? e.odds.spread : -e.odds.spread) : String(k ? e.odds.spread : -e.odds.spread), x + 800, y + yy); }
    });
  });
}
// the hanging arena cube: four faces, each the FELT League quick games (the same board as Money Row's)
function mrrCube(F, ly, lz, size) {
  const g = new THREE.Group(); g.userData.dyn = true; F.put(g, 0, ly, lz);
  const mat = mrCanvas(1024, 512, mrSportsDraw, () => { const [S] = mrSb(); return lite ? 1 : S && S.phase === 'live' ? 6 : 1; });
  const frame = new THREE.Mesh(new THREE.BoxGeometry(size + 0.2, size / 2 + 0.2, size + 0.2), mrrMat(0x0a0d12, 0.4, 0.6)); g.add(frame);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, p = new THREE.Mesh(new THREE.PlaneGeometry(size, size / 2), mat); p.position.set(Math.sin(a) * (size / 2 + 0.11), 0, Math.cos(a) * (size / 2 + 0.11)); p.rotation.y = a; g.add(p); }
  const gm = glowM('#5fb0ff'); for (const y of [-1, 1]) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, bar = new THREE.Mesh(new THREE.BoxGeometry(size + 0.3, 0.08, 0.08), gm); bar.position.set(Math.sin(a) * (size / 2 + 0.15), y * (size / 4 + 0.14), Math.cos(a) * (size / 2 + 0.15)); bar.rotation.y = a; g.add(bar); }
  const under = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mrCanvas(512, 512, (c) => { c.fillStyle = '#05080e'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#5fb0ff'; c.font = '900 92px Inter, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FELT', 256, 210); c.font = '800 46px Inter, Arial'; c.fillText('SPORTSBOOK', 256, 300); }, 0.1)); under.rotation.x = Math.PI / 2; under.position.y = -size / 4 - 0.11; g.add(under);
  for (const s of [-1, 1]) for (const r of [-1, 1]) { const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 3, 4), mrrMat(0x888888, 0.3, 1)); cab.position.set(s * size * 0.4, size / 4 + 1.5, r * size * 0.4); g.add(cab); }
  anim.push(t => { g.rotation.y = Math.sin(t / 9000) * 0.12; });
  return g;
}
// a reclining stadium seat
function mrrSeat(g, x, y, z, ry, mat, metal) {
  const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.y = ry; g.add(s);
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.45, 0.8, 2, 0.1), mat); base.position.y = 0.3; s.add(base);
  const back = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.85, 0.22, 2, 0.1), mat); back.position.set(0, 0.8, 0.36); back.rotation.x = -0.22; s.add(back);
  for (const a of [-1, 1]) { const arm = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.3, 0.78, 2, 0.05), metal); arm.position.set(a * 0.46, 0.6, 0.02); s.add(arm); }
  return s;
}
function sportsRoom5(o) {
  o = Object.assign({ w: 30, d: 26, h: 11 }, o); const F = mrrFrame(o), w = o.w, d = o.d, h = o.h;
  anim.push(mrPoll); anim.push(mrrPoll);
  const mats = { leather: new THREE.MeshPhysicalMaterial({ color: 0x6a1a20, roughness: 0.45, clearcoat: 0.5 }), metal: mrrMat(0x2a2e36, 0.35, 0.8), riser: mrrMat(0x15181f, 0.8), wood: new THREE.MeshPhysicalMaterial({ color: 0x2c1a10, roughness: 0.35, clearcoat: 0.8 }), brass: new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.25 }) };
  const floorMat = new THREE.MeshStandardMaterial({ map: mrrFloorTex('#0b1220', '#2d5b8a', 'FELT', 'SPORTSBOOK'), roughness: 0.6 });
  if (o.shell) mrrShell(F, w, d, h, 0x22304a, floorMat, 0x18223a, 0x4aa8ff);
  else { const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, d - 0.4), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.012; F.g.add(fl); }
  // the video wall: one huge center screen (real games) and two angled side screens (FELT League + odds)
  const cw = Math.min(16, w * 0.55), chh = cw / 2, wallZ = -d / 2 + 0.35;
  const main = new THREE.Mesh(new THREE.PlaneGeometry(cw, chh), mrCanvas(2048, 1024, mrrMainWall, () => lite ? 0.5 : 2)); F.put(main, 0, 1.6 + chh / 2, wallZ);
  const bez = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.4, chh + 0.4, 0.2), mrrMat(0x05070a, 0.3, 0.5)); F.put(bez, 0, 1.6 + chh / 2, wallZ - 0.12);
  const sw = (w - cw) / 2 - 1.0, sh = sw / 2, side = mrCanvas(1024, 512, mrSportsDraw, () => { const [S] = mrSb(); return lite ? 1 : S && S.phase === 'live' ? 6 : 1; });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), side); F.put(p, s * (cw / 2 + sw / 2 + 0.5), 2.6 + sh / 2, wallZ + 0.9, -s * 0.28); const b = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.3, sh + 0.3, 0.15), mrrMat(0x05070a, 0.3, 0.5)); F.put(b, s * (cw / 2 + sw / 2 + 0.5), 2.6 + sh / 2, wallZ + 0.8, -s * 0.28); }
  const glowBar = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.4, 0.06, 0.06), glowM('#5fb0ff')); F.put(glowBar, 0, 1.6 + chh + 0.35, wallZ);
  // stadium seating: four rising rows facing the wall
  const rows = 4, RW = w - 11, seatsPer = Math.floor((RW - 2) / 1.15);   // RW: riser width, leaves a wide aisle by the betting windows
  for (let r = 0; r < rows; r++) {
    const rz = -d / 2 + 9 + r * 2.1, ry0 = r * 0.42, riser = new THREE.Mesh(new THREE.BoxGeometry(RW, ry0 + 0.02, 2.1), mats.riser);
    if (r) { F.put(riser, 1.5, (ry0 + 0.02) / 2, rz); F.solid(1.5, rz, RW / 2, 1.05); }
    const strip = new THREE.Mesh(new THREE.BoxGeometry(RW, 0.03, 0.03), glowM('#5fb0ff')); F.put(strip, 1.5, ry0 + 0.03, rz - 1.04);
    for (let i = 0; i < seatsPer; i++) { const x = 1.5 - ((seatsPer - 1) * 1.15) / 2 + i * 1.15; if (Math.abs(x - 1.5) < 1.0) continue; mrrSeat(F.g, x, ry0, rz, Math.PI, mats.leather, mats.metal); }
    if (!r) F.solid(1.5, rz, RW / 2, 0.5);
  }
  // the hanging arena cube over the seats
  mrrCube(F, h - 2.4, -d / 2 + 16.5, 4.0);
  // betting windows along the left wall (tellers), kiosks by the door
  const tl = -w / 2 + 1.0, counter = new THREE.Mesh(new RoundedBoxGeometry(1.2, 1.15, d - 10, 2, 0.06), mats.wood); F.put(counter, tl, 0.58, 2.5); F.solid(tl, 2.5, 0.6, (d - 10) / 2);
  const ctop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, d - 9.8), mats.brass); F.put(ctop, tl, 1.17, 2.5);
  for (let i = 0; i < 4; i++) { const lz = -1.8 + i * 2.9; F.station('sports', tl + 1.6, lz, -Math.PI / 2, 'BET HERE', '#5fb0ff');
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.42), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel('WINDOW ' + (i + 1), '#5fb0ff', 512, 128) })); F.put(sg, tl + 0.2, 2.6, lz, Math.PI / 2);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshPhysicalMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0.15, roughness: 0.05 })); F.put(glass, tl + 0.35, 1.75, lz, Math.PI / 2); }
  // odds towers on the right wall: the FELT League board again, tall
  for (const lz of [-2, 4]) { const tw = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), side); F.put(tw, w / 2 - 0.3, 3.4, lz, -Math.PI / 2); }
  for (const s of [-1, 1]) F.station('sports', s * 4.2, d / 2 - 1.6, 0, 'BET SPORTS', '#5fb0ff');
  // a long bar rail behind the top row
  const rail = new THREE.Mesh(new RoundedBoxGeometry(RW - 2, 0.08, 0.5, 2, 0.03), mats.wood); F.put(rail, 1.5, rows * 0.42 + 1.05, -d / 2 + 9 + rows * 2.1 - 0.6);
  // pennant banners in team-ish colors (made-up)
  const cols = ['#c8102e', '#1d428a', '#00843d', '#ffb81c', '#552583', '#e31837', '#004c54', '#f26522'];
  cols.forEach((col, i) => { const p = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 3), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, side: THREE.DoubleSide })); p.rotation.z = Math.PI; p.scale.z = 0.08; F.put(p, -w / 2 + 3 + i * ((w - 6) / 7), h - 1.8, d / 2 - 1.2); });
  if (!lite) for (const [x, z] of [[-8, 4], [8, 4], [0, -5], [-11, -2]]) { const L2 = new THREE.PointLight(0xdfeaff, 70, 24, 1.4); F.put(L2, x, h - 2, z); }
  // aisle lights on the steps
  for (let r = 0; r < 4; r++) { const st = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.03, 0.05), glowM('#ffcf4a')); F.put(st, 1.5, r * 0.42 + 0.03, -d / 2 + 9 + r * 2.1 - 1.04); }
  if (typeof mergeStatic === 'function') mergeStatic(F.g);   // one mesh per material for the whole room (draw calls); moving parts are marked dyn
  return F;
}

/* ============================== CHIP BANK: the banking hall ============================== */
// o = { x, z, ry, w, d, h, shell } like the rooms above. A giant round vault door on the back wall, a long teller
// counter with windows (open the Chip Bank screen), gold bars stacked behind glass, and a big rate board.
function mrrRateDraw(c, t) {
  const W = 1024, H = 512, M2 = window.FELT_MARKETS, S = mrSt(); if (M2 && S && S.bank && M2.BANK.PLAN !== S.bank) M2.bankPlan(S.bank);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d1608'); g.addColorStop(1, '#070604'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#e9bd55'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffdf8a'; c.shadowColor = '#ffbf3d'; c.shadowBlur = 24; c.font = '900 84px Georgia'; c.fillText('CHIP BANK', W / 2, 92); c.shadowBlur = 0;
  if (!M2) return; const B = M2.BANK;
  c.fillStyle = '#fff'; c.font = '900 64px Inter, Arial'; c.fillText(B.TIERS ? 'UP TO 10% A DAY' : B.RATE >= 0.05 ? Math.round(B.RATE * 100) + '% A DAY' : '10% A WEEK', W / 2, 200);
  c.fillStyle = '#c9b48a'; c.font = '700 36px Inter, Arial'; c.fillText(B.TIERS ? 'Interest every 24 hours' : 'Compounded every day' + (B.CAP ? ' · max ' + B.CAP.toLocaleString('en-US') + '/day' : ' · no limit'), W / 2, 270);
  const ex = M2.vaultProject(100000, 30); c.fillStyle = '#3ddc84'; c.font = '900 44px Inter, Arial'; c.fillText('100,000 → ' + ex.toLocaleString('en-US') + ' IN 30 DAYS', W / 2, 360);
  c.fillStyle = Math.floor(t / 900) % 2 ? '#ffdf8a' : '#8a6a30'; c.font = '800 30px Inter, Arial'; c.fillText('DEPOSIT AT ANY WINDOW', W / 2, 440);
}
function bankHall5(o) {
  o = Object.assign({ w: 26, d: 20, h: 10 }, o); const F = mrrFrame(o), w = o.w, d = o.d, h = o.h;
  anim.push(mrPoll);
  const marble = new THREE.MeshPhysicalMaterial({ color: 0xe8e1d2, roughness: 0.22, clearcoat: 0.7 }), gold = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 1, roughness: 0.22 }), steel = new THREE.MeshStandardMaterial({ color: 0xc4c8d0, metalness: 0.9, roughness: 0.28 }), wood = new THREE.MeshPhysicalMaterial({ color: 0x3a2414, roughness: 0.35, clearcoat: 0.8 });
  const floorMat = new THREE.MeshPhysicalMaterial({ map: mrrFloorTex('#efe8d8', '#b8913a', '$', 'FELT CHIP BANK'), roughness: 0.2, clearcoat: 0.8 });
  if (o.shell) mrrShell(F, w, d, h, 0xd9d1c0, floorMat, 0xf0e6d0, 0xffd27a);
  else { const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.4, d - 0.4), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.012; F.g.add(fl); }
  // the giant vault door, slightly open, with its turning wheel
  const vz = -d / 2 + 0.4, VR = 2.7;
  const surround = new THREE.Mesh(new RoundedBoxGeometry(VR * 2 + 1.6, VR * 2 + 1.6, 0.6, 2, 0.1), marble); F.put(surround, 0, VR + 0.9, vz);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(VR + 0.25, 0.28, 16, 64), gold); F.put(ring, 0, VR + 0.9, vz + 0.35);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(VR, 64), new THREE.MeshBasicMaterial({ color: 0x050403 })); F.put(hole, 0, VR + 0.9, vz + 0.32);
  const hinge = new THREE.Group(); hinge.userData.dyn = true; F.put(hinge, VR, VR + 0.9, vz + 0.1); hinge.rotation.y = 0;
  const door = new THREE.Mesh(new THREE.CylinderGeometry(VR, VR, 0.7, 64), steel); door.rotation.x = Math.PI / 2; door.position.set(-VR, 0, 0.35); hinge.add(door);
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.9, 16), gold); bolt.rotation.z = a; bolt.position.set(-VR + Math.cos(a) * (VR - 0.35), Math.sin(a) * (VR - 0.35), 0.35); bolt.rotation.set(0, 0, a + Math.PI / 2); hinge.add(bolt); }
  const hub = new THREE.Group(); hub.position.set(-VR, 0, 0.75); hinge.add(hub);
  hub.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 24).rotateX(Math.PI / 2), gold));
  hub.add(new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.09, 10, 48), gold));
  for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 10), gold); sp.rotation.z = k * Math.PI / 3; hub.add(sp); }
  anim.push(t => { hub.rotation.z = Math.sin(t / 3000) * 0.8; });
  // gold bars inside the vault, lit
  const bar = new THREE.BoxGeometry(0.5, 0.16, 0.24), bars = new THREE.InstancedMesh(bar, new THREE.MeshStandardMaterial({ color: 0xe0b04a, metalness: 1, roughness: 0.2, emissive: 0x4a3008 }), 60), m4 = new THREE.Matrix4(); let n = 0;
  for (let l = 0; l < 4; l++) for (let i = 0; i < 6 - l; i++) for (let j = 0; j < 3 && n < 60; j++) { m4.makeTranslation(-1.4 + i * 0.55 + l * 0.27, 0.1 + l * 0.17, -0.6 + j * 0.3); bars.setMatrixAt(n++, m4); }
  bars.count = n;
  // two glass display cases of gold bars flanking the vault
  for (const sx of [-1, 1]) { const cx = sx * (VR + 3.0), cz = vz + 2.2, cs = new THREE.Group(); F.put(cs, cx, 0, cz);
    const base = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.9, 1.8, 2, 0.06), wood); base.position.y = 0.45; cs.add(base);
    const b2 = bars.clone(); b2.position.set(0.1, 0.92, 0.3); cs.add(b2);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.1, 1.7), new THREE.MeshPhysicalMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.18, roughness: 0.02, metalness: 0.1, depthWrite: false })); glass.position.y = 1.47; cs.add(glass);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 1.8), gold); lid.position.y = 2.04; cs.add(lid);
    F.solid(cx, cz, 1.7, 0.9); }
  F.solid(0, vz, VR + 0.8, 0.5);
  // the rate board above the vault and on the entrance wall
  const board = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), mrCanvas(1024, 512, mrrRateDraw, lite ? 0.5 : 1)); F.put(board, 0, h - 1.75, vz + 0.35);
  // teller counters on both side walls with windows
  for (const side of [-1, 1]) {
    const lx = side * (w / 2 - 1.2), cnt = new THREE.Mesh(new RoundedBoxGeometry(1.2, 1.2, d - 6, 2, 0.06), wood); F.put(cnt, lx, 0.6, 1); F.solid(lx, 1, 0.6, (d - 6) / 2);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.07, d - 5.8), marble); F.put(top, lx, 1.23, 1);
    for (let i = 0; i < 3; i++) { const lz = -3 + i * 4; F.station('bank', lx - side * 1.6, lz, side < 0 ? -Math.PI / 2 : Math.PI / 2, 'CHIP BANK', '#ffd86b');
      const grille = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.1), new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 1, roughness: 0.3, wireframe: true })); F.put(grille, lx, 1.85, lz, side < 0 ? Math.PI / 2 : -Math.PI / 2);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), glowM('#7fe39a')); F.put(lamp, lx, 2.55, lz); }
  }
  // marble columns
  for (const x of [-w / 2 + 3.2, w / 2 - 3.2]) for (const z of [-d / 2 + 2.5, d / 2 - 2.5]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, h, 24), marble); F.put(col, x, h / 2, z); const cap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), gold); F.put(cap, x, h - 0.15, z); const bs = cap.clone(); bs.position.y = 0.15; F.g.add(bs); F.solid(x, z, 0.55, 0.55); }
  for (const s of [-1, 1]) F.station('bank', s * 3.2, d / 2 - 2.2, 0, 'CHIP BANK', '#ffd86b');
  if (!lite) for (const [x, z] of [[-6, 2], [6, 2], [0, -3]]) { const L2 = new THREE.PointLight(0xfff2d8, 55, 20, 1.4); F.put(L2, x, h - 1.5, z); }
  if (typeof mergeStatic === 'function') mergeStatic(F.g);   // one mesh per material for the whole room (draw calls); moving parts are marked dyn
  return F;
}
/* ---------- fireworks under the glass dome over the Grand Wheel (top of the hour in the holidays, big moments) ---------- */
let fwTex = null;
function fireworks5(n) {
  if (!scene || !mounted) return false;
  if (!fwTex) fwTex = canvasTex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
  const cx = G5ON ? 0 : 0, cz = G5ON ? 11 : 0, top = ceilH(), cols = [0xffd34a, 0xff4f6b, 0x5fe6d6, 0xb38cff, 0x7dff9a, 0xffffff];
  const N = lite ? 36 : 90;
  for (let b = 0; b < (n || 8); b++) {
    setTimeout(() => {
      if (!scene) return;
      const pos = new Float32Array(N * 3), vel = [], ox = cx + (Math.random() - 0.5) * 14, oz = cz + 1 + (Math.random() - 0.3) * 8, oy = top - 4 - Math.random() * 3;
      for (let i = 0; i < N; i++) { pos[i * 3] = ox; pos[i * 3 + 1] = oy; pos[i * 3 + 2] = oz; const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u), sp = 4.2 + Math.random() * 1.6; vel.push(r * Math.cos(a) * sp, u * sp, r * Math.sin(a) * sp); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ color: cols[(Math.random() * cols.length) | 0], size: lite ? 0.6 : 0.5, map: fwTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
      const pts = new THREE.Points(geo, mat); pts.userData.dyn = true; pts.frustumCulled = false; scene.add(pts);
      const t0 = performance.now(); let last = t0;
      anim.push(function fw(t) {
        const k = (t - t0) / 1800, dt = Math.min(0.05, (t - last) / 1000); last = t;
        if (k >= 1 || !scene) { scene && scene.remove(pts); geo.dispose(); mat.dispose(); const ix = anim.indexOf(fw); if (ix >= 0) anim.splice(ix, 1); return; }
        const p = geo.attributes.position.array; for (let i = 0; i < N; i++) { vel[i * 3 + 1] -= 3.5 * dt; vel[i * 3] *= 0.985; vel[i * 3 + 2] *= 0.985; p[i * 3] += vel[i * 3] * dt; p[i * 3 + 1] += vel[i * 3 + 1] * dt; p[i * 3 + 2] += vel[i * 3 + 2] * dt; }
        geo.attributes.position.needsUpdate = true; mat.opacity = 1 - k * k;
      });
    }, b * (380 + Math.random() * 420));
  }
  return true;
}

/* =====================================================================================================
   FELT shop extras (inlined into casino.js by build.sh, so it shares the casino's scope):
   newer looks (hats, faces, extras, bodies), more props to use, trails that follow you, and pranks
   you throw at someone nearby. Every effect is harmless, short and visible to everyone close by.
   ===================================================================================================== */
let rainM = null;
function rainbowMat() { if (!rainM) rainM = new THREE.MeshStandardMaterial({ color: 0xff4fa3, roughness: 0.3, emissive: 0xff4fa3, emissiveIntensity: 0.55 }); return rainM; }
const funGlowM = (c, o) => avMat('glow' + c + (o || 1), () => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o != null && o < 1, opacity: o == null ? 1 : o }));
function starShape(r1, r2, n) { const sh = new THREE.Shape(); for (let k = 0; k < n * 2; k++) { const r = k % 2 ? r2 : r1, a = k / (n * 2) * Math.PI * 2 + Math.PI / 2; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return sh; }
function heartShape(s) { const h = new THREE.Shape(); h.moveTo(0, -0.9 * s); h.bezierCurveTo(-1.1 * s, -0.1 * s, -0.9 * s, 0.85 * s, 0, 0.35 * s); h.bezierCurveTo(0.9 * s, 0.85 * s, 1.1 * s, -0.1 * s, 0, -0.9 * s); return h; }
const funGeo = new Map(), funGeoSet = new Set(); function fg(key, make) { if (!funGeo.has(key)) { const g = make(); funGeo.set(key, g); funGeoSet.add(g); } return funGeo.get(key); }
function dropGeo(o) { o.traverse(m => { if (m.isMesh && m.geometry && !funGeoSet.has(m.geometry)) m.geometry.dispose(); }); }

/* ---------- looks ---------- */
function funLook(g, look, bodyM, H, top) {
  const fun = g.userData.fun = [];
  const gold = M.gold || std('#e9bd55', 0.2, { metalness: 1 });
  const hat = look.hat, face = look.face, ears = look.ears, ex = look.extra;
  const grp = (x, y, z) => { const o = new THREE.Group(); o.position.set(x, y, z); g.add(o); return o; };
  const A = (par, geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) m.scale.set(sx, sy || sx, sz || sx); par.add(m); return m; };
  if (hat === 'h_chef') { const w = std('#fbfbf8', 0.8); H(new THREE.CylinderGeometry(0.34, 0.36, 0.26, 24), w, 0, top + 0.0, 0); for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; H(new THREE.SphereGeometry(0.2, 14, 10), w, Math.cos(a) * 0.17, top + 0.24, Math.sin(a) * 0.17); } H(new THREE.SphereGeometry(0.22, 14, 10), w, 0, top + 0.32, 0); }
  if (hat === 'h_pirate') { const b = std('#17161a', 0.7); H(new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), b, 0, top - 0.16, 0, 0, 0, 0, 1.25, 0.75, 0.62); H(new THREE.TorusGeometry(0.5, 0.025, 6, 30, Math.PI), gold, 0, top - 0.15, 0, 0, 0, 0, 1.25, 1, 1); H(new THREE.SphereGeometry(0.07, 12, 10), std('#f4f1e8', 0.5), 0, top + 0.06, 0.3); for (const sx of [-1, 1]) H(new THREE.CapsuleGeometry(0.018, 0.14, 3, 6), std('#f4f1e8', 0.5), 0, top - 0.02, 0.31, 0, 0, sx * 0.8); }
  if (hat === 'h_prop') { H(new THREE.SphereGeometry(0.44, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#2f6df6', 0.6), 0, top - 0.21, 0); for (let k = 0; k < 4; k++) H(new THREE.SphereGeometry(0.445, 6, 10, k * Math.PI / 2, Math.PI / 4, 0, Math.PI / 2), std(k % 2 ? '#ffd23f' : '#e63946', 0.6), 0, top - 0.21, 0); H(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 6), std('#444', 0.4), 0, top + 0.27, 0); const pr = grp(0, top + 0.35, 0); for (const c of ['#e63946', '#ffd23f', '#2f6df6']) { const i = pr.children.length; A(pr, new THREE.BoxGeometry(0.34, 0.01, 0.07), std(c, 0.5), Math.cos(i * 2.09) * 0.17, 0, Math.sin(i * 2.09) * 0.17, 0, -i * 2.09, 0); } fun.push({ o: pr, k: 'spin', v: 9 }); }
  if (hat === 'h_wizard') { const nv = std('#2b2a7a', 0.7); H(new THREE.CylinderGeometry(0.62, 0.62, 0.035, 30), nv, 0, top - 0.12, 0); const c = H(new THREE.ConeGeometry(0.36, 0.9, 24), nv, 0, top + 0.32, -0.03, -0.12, 0, 0); for (let k = 0; k < 5; k++) { const a = k * 1.3, y = top + 0.05 + k * 0.13, r = 0.33 - k * 0.06; H(fg('star5', () => new THREE.ExtrudeGeometry(starShape(0.05, 0.022, 5), { depth: 0.01, bevelEnabled: false })), funGlowM('#ffd84f'), Math.sin(a) * r, y, Math.cos(a) * r - 0.03, 0, a, 0); } c.userData.x = 1; }
  if (hat === 'h_halo') { const h = H(new THREE.TorusGeometry(0.3, 0.035, 10, 40), funGlowM('#ffe27a'), 0, top + 0.32, 0, Math.PI / 2); fun.push({ o: h, k: 'bob', y: top + 0.32 }); }
  if (hat === 'h_dcrown') { const ice = avMat('diamond', () => new THREE.MeshPhysicalMaterial({ color: 0xbfefff, roughness: 0.02, metalness: 0.1, clearcoat: 1, emissive: 0x3aa0c8, emissiveIntensity: 0.35 })); H(new THREE.CylinderGeometry(0.3, 0.32, 0.18, 24, 1, true), M.gold ? std('#f2f4f8', 0.12, { metalness: 1 }) : gold, 0, top + 0.03, 0); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; H(new THREE.OctahedronGeometry(k % 2 ? 0.06 : 0.09), ice, Math.cos(a) * 0.3, top + (k % 2 ? 0.17 : 0.22), Math.sin(a) * 0.3); } H(new THREE.OctahedronGeometry(0.11), ice, 0, top + 0.12, 0.31); fun.push({ k: 'glint', y: top + 0.25 }); }
  if (ears === 'e_fox') { const o = std('#f07a2a', 0.6), w = std('#fff4ea', 0.6); for (const sx of [-1, 1]) { H(new THREE.ConeGeometry(0.15, 0.32, 4), o, sx * 0.26, top + 0.02, 0, 0, Math.PI / 4, -sx * 0.32); H(new THREE.ConeGeometry(0.08, 0.2, 4), w, sx * 0.25, top - 0.01, 0.06, 0, Math.PI / 4, -sx * 0.32); } }
  if (ears === 'e_unicorn') { const hn = H(new THREE.ConeGeometry(0.075, 0.42, 16), avMat('uni', () => new THREE.MeshStandardMaterial({ color: 0xfff1c7, roughness: 0.25, metalness: 0.4, emissive: 0xffc8f0, emissiveIntensity: 0.25 })), 0, top + 0.12, 0.2, 0.45); for (let k = 0; k < 4; k++) H(new THREE.TorusGeometry(0.06 - k * 0.012, 0.008, 4, 14), gold, 0, top - 0.0 + k * 0.08, 0.16 + k * 0.035, Math.PI / 2 + 0.45); hn.userData.x = 1; }
  if (face === 'f_clown') H(new THREE.SphereGeometry(0.085, 16, 12), std('#e8121c', 0.2, { emissive: '#600008' }), 0, 0.9, 0.47);
  if (face === 'f_heart') { const hg = fg('heart', () => new THREE.ExtrudeGeometry(heartShape(0.1), { depth: 0.03, bevelEnabled: false })), pm = std('#ff2d78', 0.25, { transparent: true, opacity: 0.92 }); for (const sx of [-0.16, 0.16]) H(hg, pm, sx, 0.99, 0.43); H(new THREE.BoxGeometry(0.1, 0.02, 0.02), pm, 0, 1.01, 0.46); }
  if (face === 'f_pixel') { const b = std('#060606', 0.2); H(new THREE.BoxGeometry(0.62, 0.05, 0.04), b, 0, 1.03, 0.45); for (const sx of [-1, 1]) for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) H(new THREE.BoxGeometry(0.05, 0.05, 0.04), b, sx * (0.06 + c * 0.05 + r * 0.025), 0.98 - r * 0.05, 0.45); H(new THREE.BoxGeometry(0.05, 0.05, 0.045), std('#ffffff', 0.2), -0.21, 0.98, 0.46); H(new THREE.BoxGeometry(0.05, 0.05, 0.045), std('#ffffff', 0.2), 0.11, 0.98, 0.46); }
  if (face === 'f_mask') { const sh = new THREE.Shape(); sh.moveTo(-0.36, 0.02); sh.quadraticCurveTo(-0.3, 0.16, -0.12, 0.1); sh.quadraticCurveTo(0, 0.05, 0.12, 0.1); sh.quadraticCurveTo(0.3, 0.16, 0.36, 0.02); sh.quadraticCurveTo(0.28, -0.12, 0.1, -0.07); sh.quadraticCurveTo(0, -0.02, -0.1, -0.07); sh.quadraticCurveTo(-0.28, -0.12, -0.36, 0.02);
    for (const sx of [-1, 1]) { const ho = new THREE.Path(); ho.absellipse(sx * 0.16, 0.02, 0.075, 0.045, 0, Math.PI * 2, true); sh.holes.push(ho); }
    H(fg('mask', () => new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false })), std('#5b1f8f', 0.25, { metalness: 0.5 }), 0, 0.98, 0.44); H(new THREE.ConeGeometry(0.03, 0.3, 6), gold, 0.36, 1.12, 0.42, 0, 0, -0.5); H(new THREE.SphereGeometry(0.03, 8, 6), gold, 0, 1.05, 0.47); }
  if (ex === 'x_lei') { const cs = ['#ff4f7b', '#ffd23f', '#ffffff', '#ff8c1a', '#c86bff']; for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; H(fg('flw', () => new THREE.SphereGeometry(0.06, 8, 6)), std(cs[k % cs.length], 0.6), Math.sin(a) * 0.4, 0.6 - Math.max(0, Math.cos(a)) * 0.08, Math.cos(a) * 0.38, 0, 0, 0, 1, 0.7, 1); } }
  if (ex === 'x_cat') { const ct = std('#f2a65a', 0.6), c = grp(-0.42, 1.12, -0.04); A(c, new THREE.CapsuleGeometry(0.09, 0.14, 4, 10), ct, 0, 0, 0, Math.PI / 2 - 0.3); A(c, new THREE.SphereGeometry(0.1, 14, 10), ct, 0, 0.1, 0.12); for (const sx of [-1, 1]) A(c, new THREE.ConeGeometry(0.035, 0.07, 4), ct, sx * 0.05, 0.2, 0.12); for (const sx of [-0.035, 0.035]) A(c, new THREE.SphereGeometry(0.016, 8, 6), std('#151515', 0.2), sx, 0.12, 0.21); const tl = A(c, new THREE.CapsuleGeometry(0.025, 0.2, 3, 6), ct, 0, 0.04, -0.2, -0.6); fun.push({ o: tl, k: 'wag' }); }
  if (ex === 'x_wings') { const wm = avMat('wing', () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, side: THREE.DoubleSide, emissive: 0xfff4d8, emissiveIntensity: 0.25 }));
    const ws = new THREE.Shape(); ws.moveTo(0, 0); ws.bezierCurveTo(0.2, 0.35, 0.55, 0.5, 0.8, 0.42); ws.bezierCurveTo(0.62, 0.3, 0.7, 0.18, 0.52, 0.12); ws.bezierCurveTo(0.6, 0.0, 0.45, -0.08, 0.36, -0.06); ws.bezierCurveTo(0.38, -0.2, 0.2, -0.22, 0, 0);
    const wg = fg('wing', () => new THREE.ExtrudeGeometry(ws, { depth: 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }));
    for (const sx of [-1, 1]) { const p = grp(sx * 0.12, 0.85, -0.38); A(p, wg, wm, 0, 0, 0, 0, 0, 0, sx, 1, 1); p.rotation.y = sx * 0.5; fun.push({ o: p, k: 'flap', s: sx }); } }
  if (ex === 'x_jetpack') { const sl = std('#c9ced6', 0.2, { metalness: 0.9 }), jp = grp(0, 0.72, -0.48); A(jp, new RoundedBoxGeometry(0.42, 0.42, 0.14, 2, 0.04), std('#30343c', 0.4, { metalness: 0.5 }), 0, 0, 0.04); for (const sx of [-1, 1]) { A(jp, new THREE.CylinderGeometry(0.1, 0.1, 0.52, 18), sl, sx * 0.14, 0, -0.07); A(jp, new THREE.ConeGeometry(0.1, 0.12, 18), gold, sx * 0.14, 0.32, -0.07); A(jp, new THREE.CylinderGeometry(0.06, 0.08, 0.08, 14), std('#222', 0.5), sx * 0.14, -0.3, -0.07); const fl = A(jp, new THREE.ConeGeometry(0.07, 0.34, 12), funGlowM('#ffb020', 0.9), sx * 0.14, -0.52, -0.07, Math.PI); fun.push({ o: fl, k: 'flame' }); } }
  if (ex === 'x_dragon') { const dm = std('#6b3cd9', 0.4, { emissive: '#1a0a40' }), dz = grp(0, 1.05, 0), d = new THREE.Group(); d.position.set(0.62, 0, 0); dz.add(d);
    A(d, new THREE.CapsuleGeometry(0.08, 0.2, 4, 10), dm, 0, 0, 0, Math.PI / 2); A(d, new THREE.SphereGeometry(0.085, 12, 10), dm, 0, 0.06, 0.17); A(d, new THREE.ConeGeometry(0.03, 0.08, 6), std('#ffd23f', 0.4), 0, 0.06, 0.27, Math.PI / 2);
    for (const sx of [-1, 1]) { A(d, new THREE.ConeGeometry(0.02, 0.08, 6), std('#ffd23f', 0.4), sx * 0.04, 0.14, 0.14, -0.4); A(d, new THREE.SphereGeometry(0.018, 8, 6), funGlowM('#ffec80'), sx * 0.04, 0.09, 0.24); const w = A(d, fg('dwing', () => new THREE.ConeGeometry(0.12, 0.2, 3)), std('#9b7bff', 0.5, { side: THREE.DoubleSide }), sx * 0.13, 0.05, 0, 0, 0, sx * Math.PI / 2, 1, 1, 0.15); fun.push({ o: w, k: 'flapw', s: sx }); }
    A(d, new THREE.ConeGeometry(0.05, 0.22, 8), dm, 0, 0, -0.2, -Math.PI / 2); fun.push({ o: dz, k: 'orbit' }); }
  if (hat === 'h_laurel') { const lf = std('#d9b343', 0.3, { metalness: 0.8 }); for (let k = 0; k < 14; k++) { const a = Math.PI * 0.15 + k / 13 * Math.PI * 1.7, sx = Math.sin(a), cz = Math.cos(a); H(fg('leaf', () => new THREE.SphereGeometry(0.07, 8, 6)), lf, sx * 0.42, top - 0.12 + Math.abs(cz) * 0.04, -cz * 0.42, 0, a, k % 2 ? 0.5 : -0.5, 0.45, 1, 1.6); } }
  if (face === 'f_goldshades') { const gs = std('#e9bd55', 0.08, { metalness: 1 }); for (const sx of [-0.16, 0.16]) H(new RoundedBoxGeometry(0.24, 0.12, 0.05, 2, 0.04), gs, sx, 0.99, 0.45); H(new THREE.BoxGeometry(0.12, 0.025, 0.03), gs, 0, 1.01, 0.46); }
  if (hat === 'h_jester') { const cs = ['#7b2ff7', '#ffd23f', '#e8121c']; H(new THREE.TorusGeometry(0.42, 0.06, 8, 28), std('#7b2ff7', 0.6), 0, top - 0.18, 0, Math.PI / 2); for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.9; const c = H(new THREE.ConeGeometry(0.13, 0.55, 14), std(cs[k], 0.6), Math.sin(a) * 0.32, top + 0.12, 0, 0, 0, -a * 0.9); c.userData.x = 1; H(new THREE.SphereGeometry(0.065, 12, 10), std('#ffd23f', 0.2, { metalness: 0.9 }), Math.sin(a) * 0.62, top + 0.3 - Math.abs(a) * 0.1, 0); } }
  if (ex === 'x_guitar') { const gt = new THREE.Group(); gt.position.set(0, 0.62, -0.5); gt.rotation.set(0, 0, 0.6); g.add(gt); const bm = std('#c8202f', 0.3, { metalness: 0.2 }); const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 24), bm); b1.rotation.x = Math.PI / 2; b1.position.y = -0.1; gt.add(b1); const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 24), bm); b2.rotation.x = Math.PI / 2; b2.position.y = 0.12; gt.add(b2); const nk = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.03), std('#5a3a1a', 0.5)); nk.position.y = 0.5; gt.add(nk); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.03), std('#111', 0.4)); hd.position.y = 0.86; gt.add(hd); const st2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.09), std('#111', 0.4)); st2.position.set(0, -0.12, 0); gt.add(st2); }
  if (look.expr) funExpr(g, look.expr, H);
  if (look.suit && SHOP.BY[look.suit]) funSuit(g, look.suit, H, top);
  if (look.trail && SHOP.BY[look.trail]) g.userData.trail = look.trail;
}

/* ---------- props: models ---------- */
function funProp(id, hand, P, gold) {
  if (id === 'p_rose') { P(new THREE.CylinderGeometry(0.008, 0.01, 0.4, 6), std('#2f7a3a', 0.6), 0, 0.2, 0.03); const b = new THREE.Group(); b.name = 'rose'; b.position.set(0, 0.42, 0.03); hand.add(b); P(new THREE.SphereGeometry(0.06, 14, 10), std('#c8102e', 0.45), 0, 0, 0, 0, 0, 0, b).scale.set(1, 1.2, 1); P(new THREE.ConeGeometry(0.05, 0.06, 10), std('#2f7a3a', 0.6), 0, -0.06, 0, Math.PI, 0, 0, b); P(new THREE.SphereGeometry(0.04, 10, 6, 0, Math.PI), std('#2f7a3a', 0.6), 0.03, 0.12, 0.03, 0, 0, -0.8).scale.set(1, 0.25, 0.6); }
  if (id === 'p_foam') { const f = new THREE.Group(); f.name = 'foam'; f.position.set(0, 0.12, 0.04); hand.add(f); const fm = std('#1f75fe', 0.85); P(new RoundedBoxGeometry(0.2, 0.22, 0.09, 2, 0.04), fm, 0, 0.05, 0, 0, 0, 0, f); P(new THREE.CapsuleGeometry(0.04, 0.24, 4, 10), fm, 0.02, 0.32, 0, 0, 0, 0, f); P(new THREE.CapsuleGeometry(0.035, 0.08, 4, 8), fm, -0.11, 0.08, 0.02, 0, 0, 0.9, f); P(new THREE.BoxGeometry(0.12, 0.08, 0.005), std('#ffd23f', 0.5), 0, 0.05, 0.048, 0, 0, 0, f); }
  if (id === 'p_chicken') { const c = new THREE.Group(); c.name = 'chick'; c.position.set(0, 0.1, 0.05); hand.add(c); const y = std('#ffd84f', 0.35); P(new THREE.CapsuleGeometry(0.06, 0.22, 4, 10), y, 0, 0.1, 0, 0, 0, 0, c); P(new THREE.CapsuleGeometry(0.03, 0.18, 4, 8), y, 0, 0.32, 0.02, 0.2, 0, 0, c); P(new THREE.SphereGeometry(0.05, 12, 10), y, 0, 0.44, 0.05, 0, 0, 0, c); P(new THREE.ConeGeometry(0.02, 0.06, 8), std('#ff8c1a', 0.4), 0, 0.43, 0.11, Math.PI / 2, 0, 0, c); P(new THREE.BoxGeometry(0.01, 0.05, 0.06), std('#e8121c', 0.4), 0, 0.5, 0.05, 0, 0, 0, c); for (const sx of [-0.02, 0.02]) P(new THREE.SphereGeometry(0.01, 6, 4), std('#111', 0.2), sx, 0.46, 0.09, 0, 0, 0, c); }
  if (id === 'p_horn') { const h = new THREE.Group(); h.name = 'horn'; h.position.set(0, 0.1, 0.04); hand.add(h); P(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 18), std('#d62839', 0.3, { metalness: 0.3 }), 0, 0.05, 0, 0, 0, 0, h); P(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10), std('#222', 0.4), 0, 0.18, 0, 0, 0, 0, h); P(new THREE.CylinderGeometry(0.1, 0.03, 0.2, 20, 1, true), std('#f4f4f4', 0.3, { side: THREE.DoubleSide }), 0, 0.28, 0.07, 0.9, 0, 0, h); }
  if (id === 'p_bubbles') { P(new THREE.CylinderGeometry(0.006, 0.006, 0.34, 6), std('#ff4fa3', 0.4), 0, 0.22, 0.04); P(new THREE.TorusGeometry(0.06, 0.008, 6, 20), std('#ff4fa3', 0.4), 0, 0.42, 0.04).name = 'loop'; P(new THREE.CircleGeometry(0.055, 20), avMat('film', () => new THREE.MeshPhysicalMaterial({ color: 0xd8f4ff, transparent: true, opacity: 0.35, roughness: 0, iridescence: 1, side: THREE.DoubleSide })), 0, 0.42, 0.04); }
  if (id === 'p_wand') { P(new THREE.CylinderGeometry(0.012, 0.014, 0.42, 8), std('#121212', 0.3), 0, 0.22, 0.04, 0.2); P(new THREE.CylinderGeometry(0.0145, 0.0145, 0.06, 8), std('#ffffff', 0.3), 0, 0.41, 0.08, 0.2); P(fg('star5', () => new THREE.ExtrudeGeometry(starShape(0.05, 0.022, 5), { depth: 0.01, bevelEnabled: false })), funGlowM('#ffe27a'), 0, 0.47, 0.09, 0.2).name = 'tip'; }
  if (id === 'p_boombox') { const b = new THREE.Group(); b.name = 'boom'; b.position.set(0, 0.16, 0.06); hand.add(b); P(new RoundedBoxGeometry(0.38, 0.22, 0.12, 2, 0.03), std('#202228', 0.45, { metalness: 0.3 }), 0, 0, 0, 0, 0, 0, b); for (const sx of [-1, 1]) { P(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), std('#8a8f99', 0.3, { metalness: 0.7 }), sx * 0.11, -0.01, 0.06, Math.PI / 2, 0, 0, b); P(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 14), std('#111', 0.5), sx * 0.11, -0.01, 0.065, Math.PI / 2, 0, 0, b); } P(new THREE.BoxGeometry(0.08, 0.04, 0.01), funGlowM('#3ddc84'), 0, 0.06, 0.062, 0, 0, 0, b); P(new THREE.TorusGeometry(0.12, 0.012, 6, 20, Math.PI), std('#8a8f99', 0.3, { metalness: 0.7 }), 0, 0.11, 0, 0, 0, 0, b); }
  if (id === 'p_rocket') { const r = new THREE.Group(); r.name = 'rocket'; r.position.set(0, 0.1, 0.04); hand.add(r); P(new THREE.CylinderGeometry(0.005, 0.005, 0.32, 4), std('#a0703a', 0.7), 0, 0.12, 0, 0, 0, 0, r); P(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 14), std('#d62839', 0.4), 0, 0.36, 0, 0, 0, 0, r); P(new THREE.ConeGeometry(0.045, 0.1, 14), gold, 0, 0.51, 0, 0, 0, 0, r); P(new THREE.CylinderGeometry(0.041, 0.041, 0.04, 14), std('#ffffff', 0.4), 0, 0.33, 0, 0, 0, 0, r); }
  if (id === 'p_moneygun') { const gn = new THREE.Group(); gn.name = 'gun'; gn.position.set(0, 0.12, 0.06); hand.add(gn); P(new RoundedBoxGeometry(0.12, 0.14, 0.3, 2, 0.03), std('#1c8f4f', 0.4), 0, 0.08, 0.02, 0, 0, 0, gn); P(new RoundedBoxGeometry(0.07, 0.16, 0.08, 2, 0.02), std('#1b1d22', 0.5), 0, -0.04, -0.06, 0.25, 0, 0, gn); P(new THREE.BoxGeometry(0.1, 0.02, 0.2), gold, 0, 0.16, 0.02, 0, 0, 0, gn); P(new THREE.BoxGeometry(0.11, 0.06, 0.04), std('#111', 0.5), 0, 0.09, 0.18, 0, 0, 0, gn); }
  if (id === 'p_confetti') { const c = new THREE.Group(); c.name = 'conf'; c.position.set(0, 0.12, 0.05); c.rotation.x = 0.5; hand.add(c); P(new THREE.CylinderGeometry(0.05, 0.035, 0.32, 16), std('#ff4fa3', 0.35), 0, 0.1, 0, 0, 0, 0, c); P(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 16), gold, 0, 0.27, 0, 0, 0, 0, c); P(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 16), std('#7af0ff', 0.35), 0, 0.02, 0, 0, 0, 0, c); }
  if (id === 'p_umbrella') { const u = new THREE.Group(); u.name = 'umb'; u.position.set(0, 0.1, 0.03); hand.add(u); P(new THREE.CylinderGeometry(0.008, 0.008, 0.7, 6), std('#2a2a2a', 0.4), 0, 0.33, 0, 0, 0, 0, u); P(new THREE.TorusGeometry(0.04, 0.01, 6, 12, Math.PI), std('#6b3a1a', 0.5), 0.04, -0.02, 0, 0, 0, Math.PI, u); const top = new THREE.Group(); top.name = 'umbtop'; top.position.y = 0.66; u.add(top); P(new THREE.ConeGeometry(0.36, 0.16, 8, 1, true), avMat('umb', () => new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide, map: canvasTex(256, 32, (g, W, H) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f4efe4' : '#d62839'; g.fillRect(i * W / 8, 0, W / 8 + 1, H); } }) })), 0, 0, 0, 0, 0, 0, top); P(new THREE.SphereGeometry(0.02, 8, 6), gold, 0, 0.09, 0, 0, 0, 0, top); }
  if (id === 'p_globe') { const gl = new THREE.Group(); gl.name = 'globe'; gl.position.set(0, 0.12, 0.05); hand.add(gl); P(new THREE.CylinderGeometry(0.09, 0.1, 0.06, 20), std('#6b3a1a', 0.4), 0, 0, 0, 0, 0, 0, gl); P(new THREE.SphereGeometry(0.11, 20, 14), avMat('globe', () => new THREE.MeshPhysicalMaterial({ color: 0xe8f6ff, roughness: 0, transparent: true, opacity: 0.3, depthWrite: false })), 0, 0.12, 0, 0, 0, 0, gl); P(new THREE.ConeGeometry(0.05, 0.11, 10), std('#2f7a3a', 0.6), 0, 0.1, 0, 0, 0, 0, gl); P(new THREE.CircleGeometry(0.09, 18), std('#ffffff', 0.7), 0, 0.045, 0, -Math.PI / 2, 0, 0, gl); }
  if (id === 'p_camera') { const c = new THREE.Group(); c.name = 'cam'; c.position.set(0, 0.16, 0.05); hand.add(c); P(new RoundedBoxGeometry(0.2, 0.13, 0.08, 2, 0.02), std('#1b1d22', 0.4), 0, 0, 0, 0, 0, 0, c); P(new THREE.CylinderGeometry(0.045, 0.05, 0.06, 18), std('#8a8f99', 0.3, { metalness: 0.7 }), 0, 0, 0.06, Math.PI / 2, 0, 0, c); P(new THREE.CircleGeometry(0.035, 18), std('#20304a', 0.05, { metalness: 0.5 }), 0, 0, 0.091, 0, 0, 0, c); const fl = P(new THREE.BoxGeometry(0.05, 0.025, 0.01), funGlowM('#fff7e0'), 0.06, 0.05, 0.042, 0, 0, 0, c); fl.name = 'flash'; }
  if (id === 'p_cake') { const k = new THREE.Group(); k.name = 'cake'; k.position.set(0, 0.1, 0.06); hand.add(k); P(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 24), std('#f4f4f4', 0.3, { metalness: 0.4 }), 0, 0, 0, 0, 0, 0, k); P(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 24), std('#ff9ec4', 0.6), 0, 0.07, 0, 0, 0, 0, k); P(new THREE.CylinderGeometry(0.145, 0.145, 0.025, 24), std('#ffffff', 0.6), 0, 0.13, 0, 0, 0, 0, k); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; P(new THREE.CylinderGeometry(0.007, 0.007, 0.06, 6), std(['#7af0ff', '#ffd84f', '#3ddc84'][i], 0.4), Math.cos(a) * 0.07, 0.17, Math.sin(a) * 0.07, 0, 0, 0, k); const f = P(new THREE.ConeGeometry(0.008, 0.025, 6), funGlowM('#ffb347'), Math.cos(a) * 0.07, 0.215, Math.sin(a) * 0.07, 0, 0, 0, k); f.name = 'flame' + i; } }
}

/* ---------- props: using them ---------- */
function sfx(type, pos) { if (!window.feltSfx) return; const d = pos && me ? pos.distanceTo(me.position) : 0; if (d < 20) window.feltSfx(type, d); }
// little canvas sprites for notes and other symbols
const symTex = new Map();
function symbolTex(ch, col) { const k = ch + col; if (symTex.has(k)) return symTex.get(k); const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = col || '#fff'; x.font = 'bold 50px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 32, 34); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; symTex.set(k, t); return t; }
function floatSprite(pos, ch, col, life, rise, size) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: symbolTex(ch, col), transparent: true, depthWrite: false, toneMapped: false })); sp.scale.setScalar(size || 0.35); sp.position.copy(pos); scene.add(sp);
  const dx = (Math.random() - 0.5) * 0.8, dz = (Math.random() - 0.5) * 0.8, p0 = pos.clone();
  pfx.push({ t0: performance.now(), dur: life, f: k => { sp.position.set(p0.x + dx * k + Math.sin(k * 9) * 0.1, p0.y + rise * k, p0.z + dz * k); sp.material.opacity = k > 0.7 ? (1 - k) / 0.3 : 1; }, end: () => { scene.remove(sp); sp.material.dispose(); } });
}
// a ring that grows and fades (air horn blast, shrink ray, poofs)
function ringPulse(pos, col, r1, life, flat) {
  const m = new THREE.Mesh(fg('ring', () => new THREE.TorusGeometry(1, 0.06, 6, 40)), new THREE.MeshBasicMaterial({ color: col, transparent: true, toneMapped: false, depthWrite: false })); m.position.copy(pos); if (flat) m.rotation.x = Math.PI / 2; else if (me) m.lookAt(cam.position); scene.add(m);
  pfx.push({ t0: performance.now(), dur: life, f: k => { m.scale.setScalar(0.1 + r1 * k); m.material.opacity = 1 - k; }, end: () => { scene.remove(m); m.material.dispose(); } });
}
function funUse(id, av, hand, run, wp, rnd) {
  const flY = av.position.y, fwd = new THREE.Vector3(Math.sin(av.rotation.y), 0, Math.cos(av.rotation.y));
  if (id === 'p_rose') {
    const b = hand.getObjectByName('rose'), p0 = wp(); sfx('whoosh', p0);
    run(900, k => { b.position.set(0, 0.42 + Math.sin(k * Math.PI) * 0.9, 0.03 + k * 2.2); b.rotation.x = k * 10; }, () => { const p = b.getWorldPosition(new THREE.Vector3()); burst(p, 26, ['#c8102e', '#e0303f', '#ff6b81'], 1.2, 1800, 1.2, 0.06, false, flY); b.position.set(0, 0.42, 0.03); b.rotation.x = 0; b.visible = false; setTimeout(() => { b.visible = true; }, 1600); });
    return 'A rose for you';
  }
  if (id === 'p_foam') { const f = hand.getObjectByName('foam'); sfx('cheer', wp()); run(1600, k => { f.position.y = 0.12 + Math.abs(Math.sin(k * Math.PI * 4)) * 0.35; f.rotation.z = Math.sin(k * Math.PI * 8) * 0.25; }, () => { f.position.y = 0.12; f.rotation.z = 0; }); return 'We’re number one!'; }
  if (id === 'p_chicken') { const c = hand.getObjectByName('chick'); sfx('squeak', wp()); run(900, k => { const s = Math.sin(k * Math.PI * 3); c.scale.set(1 + Math.max(0, s) * 0.35, 1 - Math.max(0, s) * 0.3, 1 + Math.max(0, s) * 0.35); }, () => c.scale.set(1, 1, 1)); return 'SQUEEEAK'; }
  if (id === 'p_horn') { const h = hand.getObjectByName('horn'), p = wp(); p.y += 0.3; sfx('honk', p); for (let i = 0; i < 3; i++) setTimeout(() => ringPulse(p.clone().addScaledVector(fwd, 0.3 + i * 0.25), '#ffffff', 1.8, 700), i * 130); run(700, k => { h.rotation.z = Math.sin(k * 60) * 0.08 * (1 - k); }, () => { h.rotation.z = 0; }); return 'HONK!'; }
  if (id === 'p_bubbles') {
    const loop = hand.getObjectByName('loop'); sfx('pop', wp());
    const bm = avMat('bubble', () => new THREE.MeshPhysicalMaterial({ color: 0xe8fbff, transparent: true, opacity: 0.32, roughness: 0, iridescence: 1, iridescenceIOR: 1.3, depthWrite: false }));
    run(2200, k => { if (rnd(4) === 0 && k < 0.8) { const p = loop.getWorldPosition(new THREE.Vector3()), b = new THREE.Mesh(fg('bub', () => new THREE.SphereGeometry(1, 16, 12)), bm), s = 0.06 + Math.random() * 0.1, v = fwd.clone().multiplyScalar(0.6 + Math.random() * 0.6).add(new THREE.Vector3((Math.random() - 0.5) * 0.5, 0.3 + Math.random() * 0.4, (Math.random() - 0.5) * 0.5)); b.scale.setScalar(s); b.position.copy(p); scene.add(b); const t1 = performance.now(); pfx.push({ t0: t1, dur: 2600 + Math.random() * 1400, f: (kk, dt) => { b.position.addScaledVector(v, dt); b.position.x += Math.sin(kk * 12 + s * 50) * 0.004; }, end: () => { scene.remove(b); } }); } });
    return 'Bubbles!';
  }
  if (id === 'p_wand') {
    const tip = hand.getObjectByName('tip'); sfx('magic', wp());
    run(1500, k => { hand.rotation.z = Math.sin(k * Math.PI * 4) * 0.4; const p = tip.getWorldPosition(new THREE.Vector3()); if (rnd(2) === 0) burst(p, 3, ['#ffe27a', '#c86bff', '#7af0ff', '#ffffff'], 0.8, 700, 0.2, 0.04, true, flY); if (k > 0.97 && !tip.userData.done) { tip.userData.done = 1; const c = av.position.clone(); c.y += 1.2; burst(c, 60, ['#ffe27a', '#c86bff', '#7af0ff', '#ffffff'], 2.2, 1200, 0.3, 0.05, true, flY); ringPulse(c, '#c86bff', 2.2, 800); } }, () => { hand.rotation.z = 0; tip.userData.done = 0; });
    return 'Abracadabra!';
  }
  if (id === 'p_boombox') {
    const b = hand.getObjectByName('boom'), base = av.position.y; sfx('beat', wp());
    run(3200, k => { const beat = Math.abs(Math.sin(k * Math.PI * 12)); b.scale.setScalar(1 + beat * 0.12); av.position.y = base + beat * 0.12; av.rotation.z = Math.sin(k * Math.PI * 6) * 0.08; if (rnd(9) === 0) { const p = wp(); p.y += 0.35; floatSprite(p, rnd(2) ? '♪' : '♫', ['#ffd84f', '#7af0ff', '#ff4fa3'][rnd(3)], 1600, 1.4, 0.32); } }, () => { b.scale.setScalar(1); av.position.y = base; av.rotation.z = 0; });
    return 'Drop the beat!';
  }
  if (id === 'p_rocket') {
    const r = hand.getObjectByName('rocket'), p0 = wp(), ceil = flY + (typeof UP5 !== 'undefined' && G5ON && flY < 1 ? UP5 - 0.6 : 7.5); sfx('whoosh', p0);
    run(1300, k => { const e = k * k; r.position.set(0, 0.1 + e * (ceil - p0.y) / av.scale.y, 0.04); if (rnd(2) === 0) { const p = r.getWorldPosition(new THREE.Vector3()); burst(p, 2, ['#ffd27a', '#ff8a3d'], 0.4, 400, -0.5, 0.05, true, flY); } },
      () => { const p = r.getWorldPosition(new THREE.Vector3()); r.position.set(0, 0.1, 0.04); r.visible = false; setTimeout(() => { r.visible = true; }, 1500); sfx('boom', p);
        const cs = [['#ff3b30', '#ffd84f', '#ffffff'], ['#3ddc84', '#7af0ff', '#ffffff'], ['#c86bff', '#ff4fa3', '#ffe27a']][rnd(3)]; burst(p, 90, cs, 4.2, 2200, 1.0, 0.07, true, flY); setTimeout(() => burst(p.clone().add(new THREE.Vector3(0.6, 0.4, 0)), 50, cs, 2.8, 1600, 0.9, 0.06, true, flY), 260); });
    return 'Boom!';
  }
  if (id === 'p_moneygun') {
    const gn = hand.getObjectByName('gun'); sfx('cash', wp());
    run(2600, k => { gn.rotation.x = -0.3 - Math.sin(k * 50) * 0.06; if (k < 0.9) { const p = gn.getWorldPosition(new THREE.Vector3()); p.y += 0.12; chipRain(p, fwd, flY); if (rnd(2)) chipRain(p, fwd, flY); } }, () => { gn.rotation.x = 0; });
    return 'Making it rain!';
  }
  if (id === 'p_confetti') { const c = hand.getObjectByName('conf'); sfx('pop', wp()); run(500, k => { c.rotation.x = 0.5 - Math.sin(k * Math.PI) * 0.4; }, () => { c.rotation.x = 0.5; }); setTimeout(() => { const p = c.getWorldPosition(new THREE.Vector3()); p.addScaledVector(fwd, 0.3); p.y += 0.3; burst(p, 120, ['#ff4fa3', '#ffd84f', '#7af0ff', '#3ddc84', '#c86bff', '#ffffff'], 3.4, 2600, 1.6, 0.05, false, flY); ringPulse(p, '#ffd84f', 1.4, 500); }, 180); return 'Confetti!'; }
  if (id === 'p_umbrella') { const t = hand.getObjectByName('umbtop'); sfx('magic', wp()); run(2400, k => { t.rotation.y = k * 30; if (rnd(3) === 0) { const p = t.getWorldPosition(new THREE.Vector3()); p.x += (Math.random() - 0.5) * 1.1; p.z += (Math.random() - 0.5) * 1.1; floatSprite(p, ['\u2618', '\u2605', '\u2666'][rnd(3)], ['#3ddc84', '#ffd84f', '#ff4fa3'][rnd(3)], 1400, -0.6, 0.22); } }, () => { t.rotation.y = 0; }); return 'Feeling lucky'; }
  if (id === 'p_globe') { const gl = hand.getObjectByName('globe'); sfx('magic', wp()); run(900, k => { gl.position.x = Math.sin(k * 40) * 0.05 * (1 - k); }, () => { gl.position.x = 0; const c = av.position.clone(); c.y += 3.2; burst(c, 140, ['#ffffff', '#e8f6ff', '#dfe9f5'], 2.6, 4200, -0.35, 0.06, true, flY); }); return 'Let it snow!'; }
  if (id === 'p_camera') { const fl = hand.getObjectByName('flash'), p = wp(); p.y += 0.2; sfx('pop', p); run(300, k => { fl.scale.setScalar(1 + (1 - k) * 6); }, () => fl.scale.setScalar(1)); ringPulse(p, '#ffffff', 2.6, 350); burst(p, 20, ['#ffffff', '#fff7e0'], 1.6, 400, 0, 0.06, true, flY); return 'Say chips!'; }
  if (id === 'p_cake') { const k = hand.getObjectByName('cake'), fs = [0, 1, 2].map(i => k.getObjectByName('flame' + i)); sfx('cheer', wp()); setTimeout(() => { fs.forEach(f => { f.visible = false; const p = f.getWorldPosition(new THREE.Vector3()); burst(p, 8, ['#d0d0d0', '#f0f0f0'], 0.3, 1200, 0.6, 0.04, false, flY); }); const c = av.position.clone(); c.y += 1.5; burst(c, 50, ['#ff9ec4', '#ffd84f', '#7af0ff', '#ffffff'], 2.4, 1600, 0.8, 0.05, true, flY); setTimeout(() => fs.forEach(f => { f.visible = true; }), 3000); }, 700); return 'Make a wish!'; }
  return '';
}
// money gun chips: little 3D chips that fly out, tumble and settle on the floor for a moment
const CHIP_COLS = ['#d62839', '#1f75fe', '#1b1d22', '#e9bd55', '#2fa84f'];
function chipRain(p, fwd, flY) { const v = fwd.clone().multiplyScalar(2 + Math.random() * 2.2).add(new THREE.Vector3((Math.random() - 0.5) * 1.6, 1.2 + Math.random() * 2.2, (Math.random() - 0.5) * 1.6)); trEmit('chip', p, v, CHIP_COLS[Math.floor(Math.random() * CHIP_COLS.length)], 2400, 1, flY); }

/* ---------- trails: one instanced mesh per particle look ---------- */
const TR = { pools: {}, n: 0 };
const trTexs = {};
function trTex(kind) {
  if (trTexs[kind]) return trTexs[kind];
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  if (kind === 'dot') { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.65)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
  if (kind === 'star') { x.fillStyle = '#fff'; x.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 6 : 30, a = k / 8 * Math.PI * 2; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.fill(); const gr = x.createRadialGradient(32, 32, 0, 32, 32, 14); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
  if (kind === 'heart') { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(32, 56); x.bezierCurveTo(-4, 30, 10, 4, 32, 20); x.bezierCurveTo(54, 4, 68, 30, 32, 56); x.fill(); }
  if (kind === 'ring') { x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 4; x.beginPath(); x.arc(32, 32, 26, 0, Math.PI * 2); x.stroke(); x.fillStyle = 'rgba(255,255,255,.18)'; x.fill(); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(22, 20, 7, 4, -0.7, 0, Math.PI * 2); x.fill(); }
  if (kind === 'suitS' || kind === 'suitH') { x.fillStyle = '#fff'; x.font = 'bold 56px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(kind === 'suitS' ? '♠' : '♥', 32, 36); }
  if (kind === 'puff') { for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, gr = x.createRadialGradient(32 + Math.cos(a) * 12, 32 + Math.sin(a) * 12, 0, 32 + Math.cos(a) * 12, 32 + Math.sin(a) * 12, 18); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return trTexs[kind] = t;
}
function trPool(kind) {
  let P = TR.pools[kind]; if (P && P.im.parent === scene) return P;
  if (P) { P.im.geometry.dispose(); P.im.material.dispose(); }
  const N = kind === 'chip' ? 320 : 400; let geo, mat;
  if (kind === 'chip') { geo = new THREE.CylinderGeometry(0.075, 0.075, 0.022, 16); mat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.15 }); }
  else { geo = new THREE.PlaneGeometry(1, 1); mat = new THREE.MeshBasicMaterial({ map: trTex(kind), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: !(kind === 'dot' || kind === 'star'), blending: kind === 'dot' || kind === 'star' ? THREE.AdditiveBlending : THREE.NormalBlending }); }
  const im = new THREE.InstancedMesh(geo, mat, N); im.frustumCulled = false; im.count = 0; im.userData.dyn = true; im.renderOrder = 4;
  im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); scene.add(im);
  return TR.pools[kind] = { im, list: P ? P.list : [], N };
}
// p position, v velocity, col colour, life ms, size, floor y; o = extra options {grav, drag, grow, spin, wob}
function trEmit(kind, p, v, col, life, size, flY, o) {
  if (!scene) return; const P = trPool(kind); if (P.list.length >= P.N) P.list.shift();
  P.list.push(Object.assign({ p: p.clone(), v: v.clone(), c: new THREE.Color(col), life, age: 0, size: size || 0.2, fl: (flY || 0) + 0.012, rx: Math.random() * 6, ry: Math.random() * 6, sp: (Math.random() - 0.5) * 6, grav: kind === 'chip' ? 7 : 0, drag: 0.985, grow: 0, wob: 0 }, o || {}));
}
const _tq = new THREE.Quaternion(), _tz = new THREE.Quaternion(), _te = new THREE.Euler(), _ts = new THREE.Vector3(), _tm = new THREE.Matrix4(), _zA = new THREE.Vector3(0, 0, 1);
function stepTrails(dt) {
  const sec = Math.min(0.05, dt / 1000);
  for (const kind in TR.pools) {
    const P = TR.pools[kind]; if (!P.list.length && !P.im.count) continue;
    if (P.im.parent !== scene) { P.list.length = 0; continue; }
    let n = 0; const chip = kind === 'chip';
    P.list = P.list.filter(q => { q.age += dt; return q.age < q.life; });
    for (const q of P.list) {
      q.v.y -= q.grav * sec; q.v.multiplyScalar(q.drag); q.p.addScaledVector(q.v, sec); if (q.wob) q.p.x += Math.sin(q.age * 0.006 + q.rx) * q.wob * sec;
      if (q.p.y < q.fl) { q.p.y = q.fl; if (chip) { q.v.y = Math.abs(q.v.y) * 0.3; q.v.x *= 0.6; q.v.z *= 0.6; q.sp *= 0.5; if (Math.abs(q.v.y) < 0.4) { q.v.set(0, 0, 0); q.sp = 0; q.rx = 0; q.ry = 0; } } else q.v.multiplyScalar(0.5); }
      const k = q.age / q.life, fade = k > 0.75 ? (1 - k) / 0.25 : Math.min(1, q.age / 80);
      if (chip) { q.rx += q.sp * sec; q.ry += q.sp * 0.7 * sec; _te.set(q.rx, q.ry, 0); _tq.setFromEuler(_te); _ts.setScalar(q.size * (k > 0.85 ? (1 - k) / 0.15 : 1)); }
      else { _tz.setFromAxisAngle(_zA, q.rx + q.sp * k); _tq.copy(cam.quaternion).multiply(_tz); _ts.setScalar(q.size * (1 + q.grow * k) * (kind === 'dot' || kind === 'star' ? fade : Math.min(1, fade * 1.5))); }
      _tm.compose(q.p, _tq, _ts); P.im.setMatrixAt(n, _tm); P.im.setColorAt(n, q.c); n++;
    }
    P.im.count = n; P.im.instanceMatrix.needsUpdate = true; if (P.im.instanceColor) P.im.instanceColor.needsUpdate = true;
    needs = true;
  }
}
// drop trail particles behind anyone wearing a trail who is moving
const TRAILS = {
  t_sparkle: { kind: 'star', every: 0.22, f: (p, c) => trEmit('star', p, new THREE.Vector3((Math.random() - 0.5) * 0.4, 0.4 + Math.random() * 0.6, (Math.random() - 0.5) * 0.4), c, 900, 0.16 + Math.random() * 0.1, 0, { drag: 0.95 }) },
  t_hearts: { kind: 'heart', every: 0.3, f: (p, c) => trEmit('heart', p, new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.6 + Math.random() * 0.5, (Math.random() - 0.5) * 0.3), c, 1400, 0.18 + Math.random() * 0.08, 0, { drag: 0.97, sp: 0, rx: (Math.random() - 0.5) * 0.5 }) },
  t_bubbles: { kind: 'ring', every: 0.26, f: (p, c) => trEmit('ring', p, new THREE.Vector3((Math.random() - 0.5) * 0.2, 0.45 + Math.random() * 0.4, (Math.random() - 0.5) * 0.2), c, 1900, 0.14 + Math.random() * 0.14, 0, { drag: 0.98, wob: 0.6, sp: 0 }) },
  t_fire: { kind: 'dot', every: 0.1, f: (p, c) => trEmit('dot', p, new THREE.Vector3((Math.random() - 0.5) * 0.3, 1.0 + Math.random() * 0.8, (Math.random() - 0.5) * 0.3), c, 520, 0.36 + Math.random() * 0.14, 0, { drag: 0.93, grow: -0.7 }) },
  t_chips: { kind: 'chip', every: 0.4, f: (p, c, flY) => trEmit('chip', p, new THREE.Vector3((Math.random() - 0.5) * 1.2, 1.8 + Math.random() * 1.2, (Math.random() - 0.5) * 1.2), c, 1600, 1, flY) },
  t_cards: { kind: 'suit', every: 0.3, f: (p, c) => trEmit(Math.random() < 0.5 ? 'suitS' : 'suitH', p, new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.55 + Math.random() * 0.4, (Math.random() - 0.5) * 0.3), Math.random() < 0.5 ? '#f4f4f4' : '#ff3b45', 1300, 0.2, 0, { drag: 0.97, sp: 0, rx: (Math.random() - 0.5) * 0.4 }) },
  t_rainbow: { kind: 'dot', every: 0.09, f: (p, c) => trEmit('dot', p, new THREE.Vector3(0, 0.05, 0), c, 1500, 0.34, 0, { drag: 1, sp: 0 }) }
};
function trailFor(av, dt) {
  const id = av.userData.trail, T0 = TRAILS[id]; if (!T0 || !av.visible) return;
  const u = av.userData, pos = av.position; if (!u._tl) { u._tl = pos.clone(); u._ti = 0; return; }
  const d = Math.hypot(pos.x - u._tl.x, pos.z - u._tl.z); if (d > 6) { u._tl.copy(pos); return; }
  u._acc = (u._acc || 0) + d; u._tl.copy(pos); if (u._acc < T0.every) return; u._acc = 0;
  const cols = (SHOP.BY[id] || {}).cols || ['#ffffff'], col = id === 't_rainbow' ? cols[(u._ti++) % cols.length] : cols[Math.floor(Math.random() * cols.length)];
  const p = new THREE.Vector3(pos.x + (Math.random() - 0.5) * 0.35, pos.y + (id === 't_rainbow' ? 0.35 : 0.15 + Math.random() * 0.25), pos.z + (Math.random() - 0.5) * 0.35);
  T0.f(p, col, pos.y);
}

/* ---------- animated look parts (propeller, wings, dragon, halo, jetpack flames) ---------- */
function stepLookParts(av, t) {
  const fun = av.userData.fun; if (!fun || !fun.length || !av.visible) return;
  const u = av.userData, moving = u._mv || 0;
  for (const f of fun) {
    if (f.k === 'spin') f.o.rotation.y += f.v * 0.016 * (1 + moving * 2);
    else if (f.k === 'bob') f.o.position.y = f.y + Math.sin(t * 0.003) * 0.03;
    else if (f.k === 'wag') f.o.rotation.z = Math.sin(t * 0.008) * 0.6;
    else if (f.k === 'flap') f.o.rotation.y = f.s * (0.5 + Math.sin(t * (moving ? 0.014 : 0.004)) * (moving ? 0.45 : 0.15));
    else if (f.k === 'flapw') f.o.rotation.x = Math.sin(t * 0.02) * 0.7;
    else if (f.k === 'orbit') { f.o.rotation.y = t * 0.0012; f.o.position.y = 1.05 + Math.sin(t * 0.0025) * 0.1; }
    else if (f.k === 'flame') { const s = moving ? 1 + Math.random() * 0.5 : 0.25 + Math.random() * 0.1; f.o.scale.set(1, s, 1); f.o.position.y = -0.4 - s * 0.12; }
    else if (f.k === 'zz') { f.o.position.y = 1.32 + ((t * 0.0004) % 1) * 0.3; f.o.material.opacity = 1 - ((t * 0.0004) % 1); f.o.lookAt(cam.position); }
    else if (f.k === 'glint' && Math.random() < 0.02) { const p = av.position.clone(); p.y += f.y * av.scale.y + (Math.random() - 0.5) * 0.2; p.x += (Math.random() - 0.5) * 0.6; p.z += (Math.random() - 0.5) * 0.6; trEmit('star', p, new THREE.Vector3(0, 0.1, 0), '#d8f6ff', 500, 0.14, 0, { sp: 2 }); }
  }
}

/* ---------- pranks ---------- */
// a target is you ('me'), a real player (their id) or a floor guest ({guest: name})
function tgtOf(t) {
  if (t === 'me') return me ? { av: me, me: true } : null;
  if (t && t.guest) { const g = typeof C5 !== 'undefined' && C5 && C5.list.find(x => x.name === t.guest); return g ? { g } : null; }
  const e = peers.get(t); return e ? { av: e.av } : null;
}
function tgtPos(T, out) { if (T.av) return out.copy(T.av.position); return out.set(T.g.x, (T.g.h || 0) + (T.g.y || 0), T.g.z); }
const tgtScale = T => T.av ? (T.av.userData.base || T.av.scale.x) : 1.15, tgtYaw = T => T.av ? T.av.rotation.y : T.g.ry;
const pranks = [];   // effects stuck on someone for a while
// the nearest person in front of you to throw at: real players first, then floor guests
function prankTarget() {
  if (!me || seated || bd) return null;
  const fx = Math.sin(me.rotation.y), fz = Math.cos(me.rotation.y); let best = null, bs = 1e9;
  const look = (x, y, z, cand) => { const dx = x - mePos.x, dz = z - mePos.z, d = Math.hypot(dx, dz); if (d > 9 || d < 0.3 || Math.abs(y - meY) > 1.6) return; const dot = (dx * fx + dz * fz) / d, s = d - dot * 3 + (cand.guest ? 1.5 : 0); if (s < bs) { bs = s; best = cand; } };
  for (const [id, e] of peers) if (e.av.visible) look(e.av.position.x, e.av.position.y, e.av.position.z, { to: id, name: e.name });
  if (typeof C5 !== 'undefined' && C5) for (const g of C5.list) look(g.x, g.h || 0, g.z, { guest: g.name, name: g.name });
  return best;
}
// throw: something flies from the thrower to the target, then the prank sticks on them
function prankHit(from, to, kind) {
  if (!scene) return false;
  const T = tgtOf(to); if (!T) return false;
  const F = from ? tgtOf(from) : null, it = SHOP.BY[kind] || { secs: 5 };
  const dest = () => { const p = tgtPos(T, new THREE.Vector3()); p.y += 1.05 * tgtScale(T); return p; };
  const land = () => prankStick(T, kind, it.secs * 1000);
  if (!F || !F.av) { land(); return true; }
  const start = F.av.userData.hand ? F.av.userData.hand.getWorldPosition(new THREE.Vector3()) : F.av.position.clone().add(new THREE.Vector3(0, 1.2, 0));
  if (kind === 'k_shrink') {   // a ray, not a throw
    const beam = new THREE.Mesh(fg('beam', () => new THREE.CylinderGeometry(0.03, 0.03, 1, 8, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5)), new THREE.MeshBasicMaterial({ color: 0x7af0ff, transparent: true, toneMapped: false, depthWrite: false }));
    scene.add(beam); sfx('zap', start);
    pfx.push({ t0: performance.now(), dur: 450, f: k => { const d = dest(); beam.position.copy(start); beam.lookAt(d); beam.scale.set(1 + k, 1 + k, start.distanceTo(d)); beam.material.opacity = 1 - k * 0.6; }, end: () => { scene.remove(beam); beam.material.dispose(); land(); } });
    return true;
  }
  if (kind === 'k_whoopee') {   // the cushion slides along the floor to their feet
    const cu = cushion(); const s0 = F.av.position.clone(); s0.y += 0.06; cu.position.copy(s0); scene.add(cu); sfx('whoosh', s0);
    pfx.push({ t0: performance.now(), dur: 500, f: k => { const d = tgtPos(T, new THREE.Vector3()); d.y += 0.06; cu.position.lerpVectors(s0, d, k); cu.rotation.y = k * 8; }, end: () => { scene.remove(cu); dropGeo(cu); land(); } });
    return true;
  }
  const ob = projectile(kind); ob.position.copy(start); scene.add(ob); sfx('whoosh', start);
  const d0 = dest(), dur = Math.max(380, Math.min(900, start.distanceTo(d0) * 90));
  pfx.push({ t0: performance.now(), dur, f: k => { const d = dest(); ob.position.lerpVectors(start, d, k); ob.position.y += Math.sin(k * Math.PI) * Math.min(2, start.distanceTo(d) * 0.18); ob.rotation.x = k * 9; ob.rotation.z = k * 5; }, end: () => { scene.remove(ob); dropGeo(ob); land(); } });
  return true;
}
function cushion() { const g = new THREE.Group(); const m = new THREE.Mesh(fg('cush', () => new THREE.SphereGeometry(0.28, 20, 12)), std('#ff6fa8', 0.35)); m.scale.set(1, 0.22, 1); g.add(m); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.1, 10), std('#ff6fa8', 0.35)); n.position.set(0, 0.02, 0.3); n.rotation.x = Math.PI / 2; g.add(n); return g; }
function projectile(kind) {
  const g = new THREE.Group(), add = (geo, mat, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (sx) m.scale.set(sx, sy || sx, sz || sx); g.add(m); return m; };
  if (kind === 'k_pie') { add(new THREE.CylinderGeometry(0.2, 0.16, 0.07, 22), std('#c98a45', 0.7)); add(new THREE.SphereGeometry(0.19, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std('#fffaf0', 0.6), 0, 0.03, 0, 1, 0.45, 1); add(new THREE.SphereGeometry(0.04, 10, 8), std('#d3122b', 0.3), 0, 0.12, 0); }
  else if (kind === 'k_water') { add(new THREE.SphereGeometry(0.15, 18, 14), avMat('wb', () => new THREE.MeshPhysicalMaterial({ color: 0x3aa0ff, roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.85 })), 0, 0, 0, 1, 1.15, 1); }
  else if (kind === 'k_snow') add(new THREE.IcosahedronGeometry(0.11, 1), std('#ffffff', 0.9));
  else if (kind === 'k_stink') { add(new THREE.SphereGeometry(0.09, 14, 10), avMat('stb', () => new THREE.MeshPhysicalMaterial({ color: 0x9be36b, roughness: 0.1, transparent: true, opacity: 0.8 }))); add(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 8), std('#5a3a1a', 0.7), 0, 0.1, 0); }
  else if (kind === 'k_glitter') { add(new THREE.SphereGeometry(0.12, 14, 10), std('#c86bff', 0.2, { metalness: 0.8 })); add(new THREE.TorusGeometry(0.04, 0.012, 6, 12), M.gold || std('#e9bd55', 0.2, { metalness: 1 }), 0, 0.12, 0); }
  else if (kind === 'k_clown') { const cs = ['#e8121c', '#ffd23f', '#1f75fe', '#2fa84f']; for (let k = 0; k < 5; k++) add(new THREE.SphereGeometry(0.06, 10, 8), std(cs[k % 4], 0.4), Math.cos(k) * 0.07, Math.sin(k * 2) * 0.07, Math.sin(k) * 0.07); }
  else if (kind === 'k_chicken') { add(new THREE.SphereGeometry(0.1, 14, 10), std('#fdfdf8', 0.7), 0, 0, 0, 1, 1.3, 1); }
  else if (kind === 'k_slime') add(new THREE.SphereGeometry(0.15, 14, 10), std('#4fe03a', 0.15));
  else if (kind === 'k_ink') add(new THREE.SphereGeometry(0.12, 14, 10), std('#111118', 0.2));
  else if (kind === 'k_dizzy') { add(new THREE.CylinderGeometry(0.05, 0.08, 0.2, 12), std('#c86bff', 0.1, { metalness: 0.3 })); add(new THREE.SphereGeometry(0.035, 8, 6), std('#ffe680', 0.4), 0, 0.12, 0); }
  else if (kind === 'k_party') { add(new THREE.ConeGeometry(0.09, 0.24, 12), std('#ffd23f', 0.4), 0, 0, 0, 1, 1, 1); }
  else add(new THREE.SphereGeometry(0.1, 12, 10), std('#ffffff', 0.5));
  return g;
}
// what sticks on the target. Meshes are placed in the target's own body coordinates and follow them around.
function prankStick(T, kind, ms) {
  const grp = new THREE.Group(); scene.add(grp);
  const add = (geo, mat, x, y, z, rx, ry, rz, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) m.scale.set(sx, sy || sx, sz || sx); grp.add(m); return m; };
  const at = () => { const p = tgtPos(T, new THREE.Vector3()); return p; }, head = () => { const p = at(); p.y += 1.0 * tgtScale(T); return p; }, flY = at().y;
  const e = { T, grp, kind, t0: performance.now(), ms, tick: null };
  const say = txt => { if (T.av) peerSay(T.me ? 'me' : [...peers.entries()].find(x => x[1].av === T.av)?.[0], txt); };
  if (kind === 'k_pie') {
    const cr = std('#fffaf0', 0.55); for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; add(new THREE.SphereGeometry(0.13, 12, 10), cr, Math.cos(a) * 0.17, 0.93 + Math.sin(a) * 0.14, 0.42, 0, 0, 0, 1, 1, 0.45); } add(new THREE.SphereGeometry(0.2, 16, 12), cr, 0, 0.93, 0.44, 0, 0, 0, 1, 0.9, 0.4); add(new THREE.SphereGeometry(0.045, 10, 8), std('#d3122b', 0.3), 0.05, 1.03, 0.52);
    const drips = []; for (let k = 0; k < 4; k++) drips.push(add(new THREE.CapsuleGeometry(0.025, 0.08, 3, 6), cr, -0.15 + k * 0.1, 0.72, 0.45));
    burst(head(), 30, ['#fffaf0', '#f4e6c8', '#c98a45'], 1.8, 900, 4, 0.05, false, flY); sfx('splat', head());
    e.tick = k => drips.forEach((d, i) => { d.position.y = 0.72 - ((k * 3 + i * 0.27) % 1) * 0.12; d.scale.y = 1 + ((k * 3 + i * 0.27) % 1); });
  } else if (kind === 'k_water') {
    burst(head(), 60, ['#3aa0ff', '#9fd8ff', '#ffffff'], 2.4, 1100, 5, 0.05, false, flY); sfx('splash', head());
    const wet = add(new THREE.CapsuleGeometry(0.47, 0.5, 6, 16), avMat('wet', () => new THREE.MeshPhysicalMaterial({ color: 0x6fc3ff, transparent: true, opacity: 0.22, roughness: 0, clearcoat: 1, depthWrite: false })), 0, 0.72, 0, 0, 0, 0, 1.02, 1.02, 0.94);
    e.tick = (k, dt) => { if (Math.random() < 0.25) { const p = at(), s = tgtScale(T); p.x += (Math.random() - 0.5) * 0.9 * s / 1.25; p.z += (Math.random() - 0.5) * 0.9 * s / 1.25; p.y += (0.3 + Math.random() * 0.9) * s; trEmit('dot', p, new THREE.Vector3(0, -1.5, 0), '#5ab4ff', 500, 0.06, flY, { grav: 4 }); } wet.material.opacity = 0.22 * (1 - k); };
  } else if (kind === 'k_snow') {
    burst(head(), 40, ['#ffffff', '#e8f4ff'], 1.8, 900, 3, 0.05, false, flY); sfx('puff', head());
    const sn = std('#ffffff', 0.95); for (let k = 0; k < 5; k++) add(new THREE.IcosahedronGeometry(0.06 + Math.random() * 0.04, 0), sn, (Math.random() - 0.5) * 0.4, 1.36 + Math.random() * 0.06, (Math.random() - 0.5) * 0.3);
  } else if (kind === 'k_whoopee') {
    const cu = cushion(); cu.position.set(0, 0.04, 0.05); grp.add(cu); sfx('pfft', at());
    let did = false; e.tick = k => { if (!did && k > 0.15) { did = true; cu.scale.set(1.1, 0.3, 1.1); for (let i = 0; i < 6; i++) { const p = at(); p.y += 0.3; p.x += (Math.random() - 0.5) * 0.6; p.z += (Math.random() - 0.5) * 0.6; trEmit('puff', p, new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.4, (Math.random() - 0.5) * 0.8), '#d9e6c8', 1400, 0.5, flY, { grow: 1.2, drag: 0.94 }); } } };
    say('PFFFFT!');
  } else if (kind === 'k_stink') {
    const cm = avMat('stink', () => new THREE.MeshBasicMaterial({ color: 0x8fd16a, transparent: true, opacity: 0.32, depthWrite: false })), puffs = [];
    for (let k = 0; k < 8; k++) puffs.push(add(fg('pf', () => new THREE.SphereGeometry(0.2, 12, 10)), cm, 0, 0.6, 0));
    const flies = []; for (let k = 0; k < 3; k++) flies.push(add(new THREE.SphereGeometry(0.025, 6, 4), std('#111', 0.4), 0, 1, 0));
    sfx('puff', head());
    e.tick = (k, dt, t) => { puffs.forEach((p, i) => { const a = t * 0.0012 + i * 0.8; p.position.set(Math.cos(a) * 0.55, 0.3 + (i % 4) * 0.3 + Math.sin(t * 0.002 + i) * 0.08, Math.sin(a) * 0.55); p.scale.setScalar(0.9 + Math.sin(t * 0.003 + i) * 0.25); }); flies.forEach((f, i) => { const a = t * 0.006 * (i + 1) + i * 2; f.position.set(Math.cos(a) * 0.35, 1.5 + Math.sin(a * 1.7) * 0.1, Math.sin(a) * 0.35); }); };
    say('Ew!');
  } else if (kind === 'k_glitter') {
    burst(head(), 90, ['#ff4fa3', '#ffd84f', '#7af0ff', '#c86bff', '#ffffff'], 2.6, 1600, 1.4, 0.04, true, flY); sfx('magic', head());
    e.tick = () => { if (Math.random() < 0.5) { const p = at(), s = tgtScale(T); p.x += (Math.random() - 0.5) * 1.1 * s / 1.25; p.z += (Math.random() - 0.5) * 1.1 * s / 1.25; p.y += Math.random() * 1.6 * s / 1.25; trEmit('star', p, new THREE.Vector3(0, 0.15, 0), ['#ff4fa3', '#ffd84f', '#7af0ff', '#c86bff', '#ffffff'][Math.floor(Math.random() * 5)], 600, 0.12, flY, { sp: 3 }); } };
  } else if (kind === 'k_clown') {
    poof(head(), flY); sfx('honk', head());
    add(new THREE.SphereGeometry(0.09, 16, 12), std('#e8121c', 0.2), 0, 0.9, 0.47);
    const cs = ['#e8121c', '#ffd23f', '#1f75fe', '#2fa84f', '#ff4fa3', '#ff8c1a']; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, r = k % 2 ? 0.36 : 0.44; add(fg('afro', () => new THREE.SphereGeometry(0.15, 10, 8)), std(cs[k % cs.length], 0.85), Math.cos(a) * r, 1.3 + (k % 3) * 0.07, Math.sin(a) * r * 0.8 - 0.05); }
    add(new THREE.TorusGeometry(0.1, 0.022, 6, 16, Math.PI), std('#e8121c', 0.3), 0, 0.84, 0.44, 0, 0, Math.PI, 1.4, 1, 1);
    for (const sx of [-0.16, 0.16]) add(new THREE.CircleGeometry(0.07, 14), std('#ffffff', 0.6, { transparent: true, opacity: 0.85 }), sx, 1.08, 0.42);
    say('Honk honk!');
  } else if (kind === 'k_shrink') {
    poof(head(), flY); sfx('shrink', head());
    if (T.av) { const u = T.av.userData; if (!u.base) u.base = T.av.scale.x; u.shrinkUntil = performance.now() + ms; }
    else { e.label = true; }
    say(T.av ? 'Hey! Tiny me!' : 'Hey!');
  } else if (kind === 'k_slime' || kind === 'k_ink' || kind === 'k_dizzy' || kind === 'k_party') {
    const C2 = { k_slime: ['#6dff4a', '#2fbf1a', '#b6ff9a'], k_ink: ['#111111', '#26262e', '#000000'], k_dizzy: ['#c86bff', '#7a3cff', '#ffb3ff'], k_party: ['#ff4d6d', '#ffd23f', '#3ec1ff', '#7cf06b'] }[kind];
    burst(head(), 70, C2, 2.2, 1100, 5, 0.05, false, flY); sfx(kind === 'k_party' ? 'puff' : 'splat', head());
    if (kind === 'k_slime') { const sm = std('#4fe03a', 0.15, { transparent: true, opacity: 0.85 }); for (let k = 0; k < 6; k++) add(new THREE.SphereGeometry(0.1 + Math.random() * 0.06, 10, 8), sm, (Math.random() - 0.5) * 0.6, 0.9 + Math.random() * 0.5, 0.35 + Math.random() * 0.1); }
    say({ k_slime: 'Slimed!', k_ink: 'Ink!', k_dizzy: 'Whoaaa...', k_party: 'Party!' }[kind]);
  } else if (kind === 'k_chicken') {
    poof(head(), flY); sfx('cluck', head());
    for (let i = 0; i < 20; i++) { const p = head(); trEmit('puff', p, new THREE.Vector3((Math.random() - 0.5) * 2, Math.random() * 1.5, (Math.random() - 0.5) * 2), '#ffffff', 1200, 0.16, flY, { grav: 1, sp: 4 }); }
    const r = std('#e8121c', 0.4), y = std('#ffb020', 0.4), w = std('#fdfdf8', 0.7);
    for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(0.08, 10, 8), r, 0, 1.38 + (k === 1 ? 0.06 : 0), -0.12 + k * 0.12, 0, 0, 0, 0.6, 1, 1);
    add(new THREE.ConeGeometry(0.07, 0.16, 10), y, 0, 0.86, 0.5, Math.PI / 2); add(new THREE.SphereGeometry(0.05, 10, 8), r, 0, 0.75, 0.45, 0, 0, 0, 1, 1.4, 0.8);
    const wings = []; for (const sx of [-1, 1]) wings.push(add(new THREE.SphereGeometry(0.22, 12, 10), w, sx * 0.5, 0.7, -0.02, 0, 0, 0, 0.35, 0.8, 0.9));
    for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(0.12, 10, 8), w, (k - 1) * 0.1, 0.75 + Math.abs(k - 1) * 0.05, -0.5, -0.5, 0, (k - 1) * 0.5, 0.5, 1.4, 0.5);
    for (const sx of [-1, 1]) add(new THREE.ConeGeometry(0.06, 0.1, 3), y, sx * 0.18, 0.02, 0.1, 0, 0, Math.PI);
    e.tick = (k, dt, t) => { wings.forEach((wg, i) => { wg.rotation.z = (i ? -1 : 1) * (0.3 + Math.abs(Math.sin(t * 0.02)) * 0.5); }); if (Math.random() < 0.004) say('Bawk!'); };
    say('Bawk bawk!');
  }
  pranks.push(e); needs = true;
}
function poof(p, flY) { burst(p, 40, ['#ffffff', '#f2f2f2', '#dfe4ea'], 2, 800, 0.5, 0.07, false, flY); for (let i = 0; i < 8; i++) trEmit('puff', p.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6)), new THREE.Vector3((Math.random() - 0.5) * 1.2, (Math.random() - 0.2) * 1.2, (Math.random() - 0.5) * 1.2), '#ffffff', 700, 0.5, flY, { grow: 1, drag: 0.9 }); }
function stepPranks(t, dt) {
  for (let i = pranks.length - 1; i >= 0; i--) {
    const e = pranks[i], k = (performance.now() - e.t0) / e.ms, T = e.T;
    const gone = T.av ? !T.av.parent : (typeof C5 === 'undefined' || !C5 || !C5.list.includes(T.g));
    if (k >= 1 || gone) { scene.remove(e.grp); dropGeo(e.grp); pranks.splice(i, 1); continue; }
    tgtPos(T, e.grp.position); e.grp.rotation.y = tgtYaw(T); const s = tgtScale(T) * (T.av ? T.av.scale.x / (T.av.userData.base || T.av.scale.x) : 1), rig = typeof RIG !== 'undefined' ? RIG : { up: 1, legH: 0 }; e.grp.position.y += rig.legH * s; e.grp.scale.setScalar(s * rig.up * (k > 0.92 ? Math.max(0.01, (1 - k) / 0.08) : 1));
    e.grp.visible = T.av ? T.av.visible : true;
    if (e.tick) e.tick(k, dt, t);
  }
  // shrink and hop are applied to the avatar itself
  const avs = [me, ...[...peers.values()].map(x => x.av)];
  for (const av of avs) { if (!av) continue; const u = av.userData; if (!u.base) continue; const want = u.shrinkUntil > performance.now() ? u.base * 0.45 : u.base; av.scale.setScalar(av.scale.x + (want - av.scale.x) * Math.min(1, dt / 120)); if (Math.abs(av.scale.x - u.base) < 0.002 && !(u.shrinkUntil > performance.now())) { av.scale.setScalar(u.base); u.base = 0; } }
}

function stepFun(t, dt) {
  if (rainM) { rainM.color.setHSL((t * 0.00012) % 1, 0.85, 0.55); rainM.emissive.setHSL((t * 0.00012) % 1, 0.9, 0.35); needs = true; }
  const avs = me ? [me] : []; for (const e of peers.values()) avs.push(e.av);
  for (const av of avs) {
    const u = av.userData; if (!u.fun && !u.trail) continue;
    const lp = u._lp || (u._lp = av.position.clone()), mv = Math.hypot(av.position.x - lp.x, av.position.z - lp.z) / Math.max(1, dt) * 1000; lp.copy(av.position); u._mv = mv > 0.4 ? 1 : 0;
    if (u.fun && u.fun.length) { stepLookParts(av, t); needs = true; }
    if (u.trail) trailFor(av, dt);
  }
  if (pranks.length) stepPranks(t, dt);
  stepTrails(dt);
}
function funApi() {
  return { playCele, get myCele() { return (me && me.userData.cele) || null; }, playProp, prankHit, prankTarget, get funInfo() { const pools = {}; for (const k in TR.pools) pools[k] = TR.pools[k].list.length; return { pranks: pranks.map(e => ({ kind: e.kind, me: !!e.T.me, guest: e.T.g ? e.T.g.name : null })), pools, pfx: pfx.length, shrunk: !!(me && me.userData.shrinkUntil > performance.now()), meScale: me ? +me.scale.x.toFixed(3) : 0, myTrail: me ? me.userData.trail || null : null }; } };
}

/* ---------- expressions: swap the eyes and mouth ---------- */
function funExpr(g, id, H) {
  const pups = g.children.filter(o => o.name === 'pup'), eyes = g.children.filter(o => o.name === 'eye'), smile = g.children.find(o => o.name === 'smile');
  const blk = std('#121212', 0.2), lid = n => H(new THREE.SphereGeometry(0.104, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), std('#f0c9a8', 0.6), eyes[n].position.x, 0.985, 0.37, 0.25, 0, 0, 1, 1, 0.62);
  const mouth = (geo, x, y, z, rz, sx) => { if (smile) smile.visible = false; return H(geo, blk, x, y, z, 0, 0, rz || 0, sx || 1, 1, 1); };
  if (id === 'ex_smirk') { if (smile) { smile.rotation.z = Math.PI + 0.35; smile.position.x = 0.04; smile.scale.set(0.9, 0.7, 1); } pups.forEach(p => { p.position.x += 0.02; }); }
  if (id === 'ex_cool') { [0, 1].forEach(n => { const l = lid(n); const bc = g.children[0].material.color ? '#' + g.children[0].material.color.getHexString() : '#ffffff'; l.material = std(bc, 0.4); l.rotation.x = 0.55; }); if (smile) { smile.scale.set(0.8, 0.5, 1); smile.rotation.z = Math.PI + 0.15; } }
  if (id === 'ex_sleepy') { pups.forEach(p => { p.visible = false; }); eyes.forEach(e => { e.scale.set(1, 0.18, 0.6); e.material = blk; e.position.y = 0.96; }); mouth(new THREE.TorusGeometry(0.04, 0.014, 6, 14), 0, 0.83, 0.43); const z = H(fg('zz', () => new THREE.PlaneGeometry(0.18, 0.18)), new THREE.MeshBasicMaterial({ map: symbolTex('z', '#cfe6ff'), transparent: true, depthWrite: false }), 0.32, 1.32, 0.2); g.userData.fun.push({ o: z, k: 'zz' }); }
  if (id === 'ex_wink') { const r = eyes.find(e => e.position.x > 0), rp = pups.find(p => p.position.x > 0); if (r && rp) { rp.visible = false; r.scale.set(1, 0.16, 0.6); r.material = blk; r.position.y = 0.97; } if (smile) smile.rotation.z = Math.PI + 0.2; }
  if (id === 'ex_hyped') { pups.forEach(p => p.scale.setScalar(1.3)); const m = mouth(new THREE.SphereGeometry(0.08, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0, 0.85, 0.42); m.scale.set(1.1, 1, 0.5); H(new THREE.CircleGeometry(0.035, 12), std('#ff5a6e', 0.5), 0, 0.81, 0.455); }
  if (id === 'ex_stars') { pups.forEach(p => { p.visible = false; H(fg('star5e', () => new THREE.ExtrudeGeometry(starShape(0.07, 0.03, 5), { depth: 0.01, bevelEnabled: false })), std('#ffd23f', 0.3, { emissive: '#7a5a00' }), p.position.x, 0.975, 0.43); }); if (smile) smile.scale.set(1.3, 1.3, 1); }
  if (id === 'ex_grumpy') { for (const sx of [-1, 1]) H(new THREE.BoxGeometry(0.14, 0.025, 0.02), blk, sx * 0.16, 1.1, 0.43, 0, 0, sx * 0.35); if (smile) { smile.rotation.z = 0; smile.position.y = 0.8; smile.scale.set(0.8, 0.6, 1); } }
}
/* ---------- suits: a shell that hugs the body below the face ---------- */
function bodyShell(y0, y1, k) { const pts = []; for (let i = 0; i <= 16; i++) { const y = y0 + (y1 - y0) * i / 16, r = y >= 0.47 && y <= 0.97 ? 0.46 : y < 0.47 ? Math.sqrt(Math.max(0, 0.2116 - (0.47 - y) ** 2)) : Math.sqrt(Math.max(0, 0.2116 - (y - 0.97) ** 2)); pts.push(new THREE.Vector2(r * k + 0.005, y)); } return new THREE.LatheGeometry(pts, 36); }
function funSuit(g, id, H, top) {
  const it = SHOP.BY[id], col = it.col, cm = id === 's_gold' ? std(col, 0.18, { metalness: 1 }) : std(col, id === 's_puffer' ? 0.35 : 0.75, { side: THREE.DoubleSide });
  const sh = H(fg('shell' + id, () => bodyShell(0.12, 0.79, 1.045)), cm, 0, 0, 0, 0, 0, 0, 1, 1, 0.92);
  const gold = M.gold || std('#e9bd55', 0.2, { metalness: 1 }), white = std('#f4f1e8', 0.6);
  if (id === 's_hoodie') { H(new THREE.TorusGeometry(0.4, 0.07, 10, 28, Math.PI * 1.2), cm, 0, 0.98, -0.05, Math.PI / 2 - 0.3, 0, Math.PI * 0.9 + Math.PI, 1, 1, 0.9); H(new THREE.SphereGeometry(0.44, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), cm, 0, 1.0, -0.12, -0.5, 0, 0, 1.03, 1, 1); for (const sx of [-0.06, 0.06]) H(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 5), white, sx, 0.66, 0.465); H(new THREE.BoxGeometry(0.34, 0.14, 0.03), cm, 0, 0.42, 0.44, -0.15); }
  if (id === 's_letter') { for (const sx of [-1, 1]) H(new THREE.BoxGeometry(0.05, 0.62, 0.02), white, sx * 0.03, 0.47, 0.465, 0, 0, 0); H(new THREE.TorusGeometry(0.44, 0.03, 6, 30), white, 0, 0.18, 0, Math.PI / 2, 0, 0, 1, 1, 0.9); H(fg('L', () => new THREE.ExtrudeGeometry((() => { const q = new THREE.Shape(); q.moveTo(0, 0); q.lineTo(0.12, 0); q.lineTo(0.12, 0.04); q.lineTo(0.04, 0.04); q.lineTo(0.04, 0.16); q.lineTo(0, 0.16); return q; })(), { depth: 0.01, bevelEnabled: false })), std('#ffd23f', 0.5), -0.3, 0.5, 0.39, 0, -0.5, 0); }
  if (id === 's_puffer') { for (let k = 0; k < 5; k++) H(new THREE.TorusGeometry(k === 0 ? 0.37 : 0.485, 0.04, 8, 36), cm, 0, 0.22 + k * 0.13, 0, Math.PI / 2, 0, 0, 1, 1, 0.92); H(new THREE.BoxGeometry(0.02, 0.62, 0.02), std('#222', 0.4), 0, 0.47, 0.48); }
  if (id === 's_tux' || id === 's_gold') { const lap = id === 's_tux' ? std('#2a2b31', 0.35) : std('#fff3c4', 0.25, { metalness: 0.6 }); H(new THREE.SphereGeometry(0.3, 20, 14), white, 0, 0.6, 0.27, 0, 0, 0, 0.75, 1.15, 0.55); for (const sx of [-1, 1]) H(new THREE.BoxGeometry(0.09, 0.42, 0.02), lap, sx * 0.14, 0.62, 0.43, 0, sx * -0.35, sx * 0.3); for (const y of [0.42, 0.53]) H(new THREE.SphereGeometry(0.02, 8, 6), id === 's_tux' ? gold : std('#111', 0.3), 0, y, 0.47); H(new THREE.ConeGeometry(0.07, 0.14, 4), std('#111', 0.4), -0.06, 0.76, 0.44, 0, 0, Math.PI / 2); H(new THREE.ConeGeometry(0.07, 0.14, 4), std('#111', 0.4), 0.06, 0.76, 0.44, 0, 0, -Math.PI / 2);
    if (id === 's_tux') for (const sx of [-1, 1]) H(new THREE.BoxGeometry(0.14, 0.42, 0.03), cm, sx * 0.1, 0.05, -0.43, 0.25, 0, sx * 0.12); }
  if (id === 's_robe') { H(new THREE.CylinderGeometry(0.49, 0.62, 0.55, 30, 1, true), cm, 0, 0.12, 0, 0, 0, 0, 1, 1, 0.92); H(new THREE.TorusGeometry(0.48, 0.03, 6, 30), gold, 0, 0.42, 0, Math.PI / 2, 0, 0, 1, 1, 0.92); for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3; H(fg('star5', () => new THREE.ExtrudeGeometry(starShape(0.05, 0.022, 5), { depth: 0.01, bevelEnabled: false })), funGlowM('#ffd84f'), Math.sin(a) * 0.5, 0.2 + (k % 3) * 0.16, Math.cos(a) * 0.47, 0, a, 0); } }
  return sh;
}
/* ---------- celebrations (V): everyone nearby sees them ---------- */
function playCele(who, id) {
  const av = who === 'me' ? me : (peers.get(who) || {}).av; if (!av || !av.visible || av.userData.celeOn) return null;
  const bean = av.userData.bean || av, t0 = performance.now(), flY = av.position.y, by = bean.position.y, done = () => { av.userData.celeOn = false; bean.rotation.set(0, 0, 0); bean.position.y = by; };
  av.userData.celeOn = true;
  if (id === 'c_dance') { sfx('beat', av.position); pfx.push({ t0, dur: 3200, f: k => { bean.rotation.y = Math.sin(k * Math.PI * 8) * 0.6; bean.rotation.z = Math.sin(k * Math.PI * 16) * 0.15; bean.position.y = by + Math.abs(Math.sin(k * Math.PI * 16)) * 0.12; if (Math.random() < 0.05) { const p = av.position.clone(); p.y += 2; floatSprite(p, '♪', ['#ffd84f', '#7af0ff', '#ff4fa3'][Math.floor(Math.random() * 3)], 1400, 1.2, 0.32); } }, end: done }); return 'Victory dance!'; }
  if (id === 'c_flip') { sfx('whoosh', av.position); pfx.push({ t0, dur: 1100, f: k => { const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; bean.rotation.x = -e * Math.PI * 2; bean.position.y = by + Math.sin(k * Math.PI) * 1.3; }, end: () => { done(); const p = av.position.clone(); p.y += 0.1; burst(p, 30, ['#ffffff', '#dfe4ea'], 1.4, 700, 2, 0.05, false, flY); } }); return 'Backflip!'; }
  if (id === 'c_mic') {
    const mic = new THREE.Group(); mic.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.22, 10), std('#222', 0.3))); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), std('#b8bec8', 0.25, { metalness: 0.9 })); hd.position.y = 0.13; mic.add(hd); scene.add(mic);
    const p0 = av.position.clone().add(new THREE.Vector3(Math.sin(av.rotation.y) * 0.6, 1.4, Math.cos(av.rotation.y) * 0.6));
    pfx.push({ t0, dur: 1600, f: k => { const h = k < 0.35 ? 0 : Math.min(1, (k - 0.35) / 0.35); mic.position.set(p0.x, p0.y - h * h * (p0.y - flY - 0.05), p0.z); mic.rotation.z = h * 1.5; bean.rotation.x = k < 0.35 ? -0.15 : 0; }, end: () => { sfx('boom', p0); ringPulse(new THREE.Vector3(p0.x, flY + 0.05, p0.z), '#ffd84f', 2.2, 700, true); setTimeout(() => { scene.remove(mic); dropGeo(mic); }, 1800); done(); } });
    return 'MIC DROP.';
  }
  if (id === 'c_rain') { sfx('cash', av.position); pfx.push({ t0, dur: 2600, f: k => { if (k < 0.85) for (let i = 0; i < 2; i++) { const p = av.position.clone(); p.x += (Math.random() - 0.5) * 2.4; p.z += (Math.random() - 0.5) * 2.4; p.y += 3.4; trEmit('chip', p, new THREE.Vector3(0, -1, 0), CHIP_COLS[Math.floor(Math.random() * CHIP_COLS.length)], 2200, 1, flY); } bean.rotation.y = k * Math.PI * 4; }, end: done }); return 'Chip shower!'; }
  av.userData.celeOn = false; return null;
}

// ---------- the FELT Boutique storefront (big lobby update): a landmark shop on the Grand Promenade, front-left corner ----------
// a two-window store front facing the fountain, mannequins in the windows wearing the showpieces, a lit marquee,
// striped awnings, a red carpet with velvet ropes, and a giant gold top hat turning on the roof. Click it to open the shop.
const STORE5 = { x: -42.6, z: 83, w: 11, d: 9.6, h: 6.6 };
function boutiqueStore5() {
  const S = STORE5, ry = Math.PI / 2, F = S.d / 2;   // local +z is the store front (world +x)
  const g = tableGroup(S.x, S.z, { kind: 'shop', store: true, stand: [S.d / 2 + 2.6, 0] }); g.rotation.y = ry; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone();
  const { brass } = mat5();
  const wallM = new THREE.MeshPhysicalMaterial({ color: 0x13161c, roughness: 0.35, clearcoat: 0.7 });
  const trimM = new THREE.MeshStandardMaterial({ color: 0xe9e1d0, roughness: 0.4 });
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xdff2ff, roughness: 0.03, transparent: true, opacity: 0.16, depthWrite: false });
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
  // the shell: side walls, back, roof, and the interior floor and ceiling glow
  box(0.3, S.h, S.d, wallM, -S.w / 2, S.h / 2, 0); box(0.3, S.h, S.d, wallM, S.w / 2, S.h / 2, 0); box(S.w, S.h, 0.3, wallM, 0, S.h / 2, -F);
  box(S.w + 0.6, 0.4, S.d + 0.6, trimM, 0, S.h + 0.2, 0.15);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(S.w - 0.4, S.d - 0.4), new THREE.MeshPhysicalMaterial({ color: 0xf3ece0, roughness: 0.2, clearcoat: 1 })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; g.add(fl);
  const lid = new THREE.Mesh(new THREE.PlaneGeometry(S.w - 0.4, S.d - 0.4), new THREE.MeshBasicMaterial({ color: 0xfff1d6, toneMapped: false })); lid.rotation.x = Math.PI / 2; lid.position.y = S.h - 0.05; g.add(lid);
  // back wall: lit shelves of hats and boxes
  const shelfM = new THREE.MeshBasicMaterial({ color: 0xffe3b0, toneMapped: false });
  const cols = [0xd62839, 0x1f75fe, 0xe9bd55, 0x2fa84f, 0x8f7bff, 0xff7ab8, 0xf4f1ea];
  for (let r = 0; r < 3; r++) { box(S.w - 1.2, 0.06, 0.6, shelfM, 0, 1.3 + r * 1.35, -F + 0.5);
    for (let k = 0; k < 7; k++) { const x = -4.2 + k * 1.4, c = cols[(k + r * 3) % cols.length], m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0.2 });
      if ((k + r) % 3 === 0) { const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.32, 16), m), br = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 20), m); hb.position.set(x, 1.52 + r * 1.35, -F + 0.5); br.position.set(x, 1.36 + r * 1.35, -F + 0.5); g.add(hb, br); }
      else { const bx = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.42), m); bx.position.set(x, 1.55 + r * 1.35, -F + 0.5); g.add(bx); const rb = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.44), brass); rb.position.copy(bx.position); g.add(rb); } } }
  // the facade: piers, a center doorway, two big windows, the marquee band
  const fz = F + 0.05;
  for (const x of [-S.w / 2 + 0.35, -1.45, 1.45, S.w / 2 - 0.35]) { box(0.7, S.h, 0.5, trimM, x, S.h / 2, fz); box(0.78, 0.3, 0.58, brass, x, 0.15, fz); }
  box(S.w, 1.7, 0.5, wallM, 0, S.h - 0.85, fz);
  for (const sx of [-1, 1]) { const cx = sx * (S.w / 4 + 0.36), ww = S.w / 2 - 2.2;
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(ww, 3.9), glassM); gl.position.set(cx, 2.55, fz); g.add(gl);
    box(ww, 0.6, 0.6, trimM, cx, 0.3, fz); box(ww + 0.1, 0.08, 0.1, brass, cx, 4.52, fz + 0.2); box(ww + 0.1, 0.08, 0.1, brass, cx, 0.62, fz + 0.2);
    // the window display: a stage and two mannequins on turning pedestals
    const st = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.4, 2.2), new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 0.5 })); st.position.set(cx, 0.2, F - 1.3); g.add(st);
    const looks = sx < 0 ? [{ body: 'b_gold', hat: 'h_dcrown', extra: 'x_dragon', suit: 's_tux', face: 'f_goldshades' }, { body: 'b_galaxy', hat: 'h_wizard', extra: 'x_wings', expr: 'ex_stars' }]
      : [{ body: 'b_chrome', hat: 'h_halo', extra: 'x_jetpack', suit: 's_puffer', expr: 'ex_cool' }, { body: 'b_rainbow', hat: 'h_jester', ears: 'e_unicorn', suit: 's_letter', expr: 'ex_wink' }];
    looks.forEach((lk, k) => { const px = cx + (k ? 1 : -1) * ww * 0.24, ped = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.2, 32), brass); ped.position.set(px, 0.5, F - 1.3); g.add(ped);
      let a; try { a = avatar(lk, {}); } catch (e) { return; } a.userData.dyn = true; a.position.set(px, 0.6, F - 1.3); a.scale.setScalar(1.15); g.add(a); const ph = k + sx * 2; anim.push(t => { a.rotation.y = Math.sin(t * 0.0005 + ph) * 0.9; }); });
    // the awning: a striped canopy with a scalloped edge
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(ww + 0.4, 1.5), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, transparent: true, alphaTest: 0.5, roughness: 0.8, map: canvasTex(512, 160, (c, W, H) => { c.clearRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f4efe4' : '#0f6b5a'; c.fillRect(i * W / 12, 0, W / 12 + 1, H - 34); c.beginPath(); c.arc(i * W / 12 + W / 24, H - 34, W / 24, 0, Math.PI); c.fill(); } }) }));
    aw.position.set(cx, 4.55, fz + 0.75); aw.rotation.x = -0.95; g.add(aw); }
  // the doorway: brass frame and a glowing inside, so it reads as open
  const dw = 2.2; box(dw, 4.2, 0.1, new THREE.MeshBasicMaterial({ color: 0xffe9c2, toneMapped: false }), 0, 2.1, fz - 0.3);
  box(dw + 0.3, 0.2, 0.6, brass, 0, 4.3, fz); for (const sx of [-1, 1]) box(0.16, 4.2, 0.6, brass, sx * (dw / 2 + 0.07), 2.1, fz);
  // the marquee: the name in gold, with a soft neon edge
  const nameM = new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, map: canvasTex(1400, 260, (c, W, H) => { c.clearRect(0, 0, W, H); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 150px "Cormorant Garamond", Georgia, serif'; c.shadowColor = '#ffcf6a'; c.shadowBlur = 26; c.fillStyle = '#f6d27a'; c.fillText('B O U T I Q U E', W / 2, H * 0.42); c.shadowBlur = 0; c.font = '600 46px Inter, Arial'; c.fillStyle = '#7fe0c8'; c.fillText('OUTFITS  \u00B7  PROPS  \u00B7  PRANKS  \u00B7  CELEBRATIONS', W / 2, H * 0.84); }) });
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(S.w - 1.2, (S.w - 1.2) * 260 / 1400), nameM); nm.position.set(0, S.h - 0.85, fz + 0.27); g.add(nm);
  const neonM = new THREE.MeshBasicMaterial({ color: 0x7fe0c8, toneMapped: false }); box(S.w, 0.06, 0.06, neonM, 0, S.h - 0.02, fz + 0.27); box(S.w, 0.06, 0.06, neonM, 0, S.h - 1.68, fz + 0.27);
  // the landmark: a giant gold top hat on the roof, slowly turning, with a few chips circling it
  const hat = new THREE.Group(); hat.position.set(0, S.h + 0.4, 0.6); g.add(hat);
  const blk = new THREE.MeshPhysicalMaterial({ color: 0x15161a, roughness: 0.25, clearcoat: 1 });
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 2.4, 40), blk); crown.position.y = 1.4; hat.add(crown);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.14, 48), blk); brim.position.y = 0.22; hat.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.37, 1.37, 0.45, 40), brass); band.position.y = 0.6; hat.add(band);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.06, 40), brass); top.position.y = 2.62; hat.add(top);
  hat.rotation.z = 0.12;
  const orb = new THREE.Group(); hat.add(orb);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 24), new THREE.MeshStandardMaterial({ color: cols[k], emissive: cols[k], emissiveIntensity: 0.35, roughness: 0.3 })); c.position.set(Math.cos(a) * 2.9, 1.4, Math.sin(a) * 2.9); c.rotation.x = Math.PI / 2; c.rotation.z = a; orb.add(c); }
  anim.push(t => { hat.rotation.y = t * 0.0004; orb.rotation.y = -t * 0.0011; hat.position.y = S.h + 0.4 + Math.sin(t * 0.0012) * 0.12; });
  // the red carpet and the velvet ropes
  const cz = F + 3.6, carpet = new THREE.Mesh(new THREE.PlaneGeometry(dw + 0.6, 6.4), new THREE.MeshStandardMaterial({ color: 0x8a1020, roughness: 0.9 })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.015, cz); g.add(carpet);
  const ropeM = new THREE.MeshStandardMaterial({ color: 0x9a1428, roughness: 0.6 }), posts = [];
  for (const sx of [-1, 1]) { for (let k = 0; k < 3; k++) { const lz = F + 1.4 + k * 2.2, px = sx * (dw / 2 + 0.75); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 12), brass); p.position.set(px, 0.5, lz); g.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), brass); b.position.set(px, 1.04, lz); g.add(b); const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 16), brass); ft.position.set(px, 0.03, lz); g.add(ft); posts.push([px, lz]);
      if (k) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.035, 8, 20, Math.PI), ropeM); r.rotation.set(0, Math.PI / 2, Math.PI); r.scale.set(1, 0.3, 1); r.position.set(px, 0.96, lz - 1.1); g.add(r); } } }
  // this week's drop on an easel by the door
  try { const wk = SHOP.weekly && SHOP.weekly(Date.now()), it = wk && wk.drop && SHOP.BY[wk.drop];
    const ez = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshBasicMaterial({ toneMapped: false, map: ngLabel(it ? it.name.toUpperCase() : 'NEW EVERY WEEK', '#f6d27a', 600, 400, it ? 'THIS WEEK ONLY' : 'featured shelf inside') }));
    ez.position.set(dw / 2 + 2.3, 1.45, F + 1.2); ez.rotation.y = -0.35; g.add(ez); const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.5, 8), brass); leg.position.set(dw / 2 + 2.3, 0.75, F + 1.15); g.add(leg); posts.push([dw / 2 + 2.3, F + 1.2]); } catch (e) { }
  hoverRing(g, 3.2, 3.2); g.userData.ring.position.z = F + 2.6;
  shadowy(g);
  // walls you can't walk through: the store body, the posts and the easel (local -> world: (lx, lz) -> (x + lz, z - lx))
  solids.push({ x: S.x, z: S.z, rx: S.d / 2 + 0.35, rz: S.w / 2 + 0.2 });
  for (const [lx, lz] of posts) solids.push({ x: S.x + lz, z: S.z - lx, r: 0.25 });
  return g;
}
/* ---------------- table chips you can grab: real 3D chips in front of you, dragged onto the layout ----------------
   Used by roulette (FELT 5.11). Your bank sits in front of your seat as stacks by value. Grab a chip (or tap a stack
   to pick a value, then tap a spot) and drop it on a bet: it flies over and stacks there. When the ball lands, losing
   chips get swept to the dealer, winners get paid next to the bet and everything slides back to your stacks.
   The game logic stays in casino-ui.js; this file only draws, picks and animates. */
const TB_DEN = [[10, '#1d4f9c'], [25, '#11663f'], [100, '#151515'], [500, '#6a2aa0'], [1000, '#e9bd55'], [5000, '#c0392b'], [25000, '#ff8a3d'], [100000, '#20c5c5']];
const TB = { on: false, game: null, g: null, P: null, Pi: null, cells: [], stacks: [], bets: {}, betObjs: {}, drag: null, sel: 25, avail: 0, tw: [], animRef: null, hl: null, cb: null, y: 0.915, home: null, dealer: null, busy: false };
const tbMat = {};
function tbFaceTex(v, col) {
  const lbl = v >= 1000 ? (v / 1000) + 'K' : String(v);
  return canvasTex(128, 128, (g) => {
    g.fillStyle = col; g.beginPath(); g.arc(64, 64, 64, 0, 7); g.fill();
    g.fillStyle = '#fff'; for (let k = 0; k < 8; k++) { g.save(); g.translate(64, 64); g.rotate(k * Math.PI / 4); g.fillRect(-7, -64, 14, 17); g.restore(); }
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(64, 64, 36, 0, 7); g.fill();
    g.fillStyle = col === '#e9bd55' ? '#5a3d08' : col; g.font = '800 ' + (lbl.length > 3 ? 26 : 32) + 'px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lbl, 64, 66);
  });
}
function tbMats(v) {
  if (tbMat[v]) return tbMat[v];
  const col = (TB_DEN.find(d => d[0] === v) || TB_DEN[0])[1], face = new THREE.MeshStandardMaterial({ map: tbFaceTex(v, col), roughness: 0.4 });
  return (tbMat[v] = [new THREE.MeshStandardMaterial({ map: chipSideTex(col), roughness: 0.45 }), face, face]);
}
let tbGeo = null;
const TB_H = 0.034;
function tbChip(v) { if (!tbGeo) tbGeo = new THREE.CylinderGeometry(0.105, 0.105, TB_H, 28); const m = new THREE.Mesh(tbGeo, tbMats(v)); m.castShadow = !lite; m.userData.v = v; return m; }
// split an amount into chips, biggest first (at most `max` chips; the rest is shown by the biggest ones)
function tbSplit(n, max) { const out = []; for (let i = TB_DEN.length - 1; i >= 0 && out.length < (max || 12); i--) { const v = TB_DEN[i][0]; while (n >= v && out.length < (max || 12)) { out.push(v); n -= v; } } return out; }
// table-local point -> world
function tbW(x, y, z) { return new THREE.Vector3(x, y, z).applyMatrix4(TB.P); }
// where the pointer hits the table top, in table-local coordinates
const tbRay = new THREE.Raycaster(), tbNdc = new THREE.Vector2();
function tbLocalAt(cx, cy, y) {
  const r = R.domElement.getBoundingClientRect(); tbNdc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  tbRay.setFromCamera(tbNdc, cam);
  const o = tbRay.ray.origin.clone().applyMatrix4(TB.Pi), d = tbRay.ray.direction.clone().transformDirection(TB.Pi);
  if (Math.abs(d.y) < 1e-4) return null; const k = ((y == null ? TB.y : y) - o.y) / d.y; if (k < 0) return null;
  return o.add(d.multiplyScalar(k));
}
function tbCellAt(p) { if (!p) return null; for (const c of TB.cells) if (p.x >= c.x0 && p.x <= c.x1 && p.z >= c.z0 && p.z <= c.z1) return c; return null; }
// ---- set up / tear down for a table ----
function tbOpen(game, cb, spec) {
  const o = spec && spec.obj ? spec.obj : picks.find(p => p.userData.kind === 'table' && p.userData.game === game); if (!o) return false;
  tbClose();
  TB.on = true; TB.game = game; TB.cb = cb || {}; TB.P = o.userData.P; TB.Pi = TB.P.clone().invert();
  TB.g = new THREE.Group(); TB.g.userData.dyn = true; scene.add(TB.g);
  if (game === 'roulette') {
    // the printed layout is a 1024x512 canvas on a 3.4 x 1.7 plane centred at x 0.85: map its boxes to table space
    const X = px => -0.85 + px / 1024 * 3.4, Z = py => -0.85 + py / 512 * 1.7, cell = (key, px0, py0, pw, ph) => TB.cells.push({ key, x0: X(px0), x1: X(px0 + pw), z0: Z(py0), z1: Z(py0 + ph), cx: X(px0 + pw / 2), cz: Z(py0 + ph / 2) });
    TB.cells = [];
    cell('n:0', 8, 16, 72, 348);
    for (let c = 0; c < 12; c++) for (let r = 0; r < 3; r++) cell('n:' + (c * 3 + 3 - r), 84 + c * 76, 16 + r * 118, 72, 112);
    ['low', 'even', 'red', 'black', 'odd', 'high'].forEach((k, i) => cell(k, 84 + i * 152, 380, 148, 110));
    TB.y = 0.915; TB.home = { x: -0.2, z: 1.08, dx: 0.3 }; TB.dealer = new THREE.Vector3(-1.9, 1.0, -1.0);
  }
  TB.cap = (spec && spec.cap) || 0;
  if (spec && spec.cells) { TB.cells = spec.cells; TB.y = spec.y; TB.home = spec.home; TB.dealer = spec.dealer; }
  // a soft glow that shows where a chip will land
  TB.hl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false }));
  TB.hl.rotation.x = -Math.PI / 2; TB.hl.visible = false; TB.hl.renderOrder = 3; TB.g.add(TB.hl);
  if (TB.animRef !== anim) { TB.animRef = anim; anim.push(tbTick); }
  TB.bets = {}; TB.betObjs = {};
  needs = true; return true;
}
function tbClose() {
  if (TB.g && TB.g.parent) TB.g.parent.remove(TB.g);
  TB.on = false; TB.g = null; TB.stacks = []; TB.betObjs = {}; TB.bets = {}; TB.drag = null; TB.tw = []; TB.hl = null; needs = true;
}
// ---- your chips in front of you ----
function tbStacks(avail) {
  if (!TB.on) return; TB.avail = Math.max(0, avail | 0);
  for (const s of TB.stacks) TB.g.remove(s.grp); TB.stacks = [];
  const dens = TB_DEN.filter(d => d[0] <= TB.avail).slice(-6), H = TB.home;
  if (dens.length && !dens.some(d => d[0] === TB.sel)) TB.sel = dens[Math.min(1, dens.length - 1)][0];
  dens.forEach((d, i) => {
    const v = d[0], n = Math.max(1, Math.min(TB.cap || (TB.game === "roulette" ? 9 : 14), Math.floor(TB.avail / v))), grp = new THREE.Group(), hp = H.at ? H.at(i, dens.length) : { x: H.x + i * H.dx, z: H.z }, x = hp.x;
    grp.position.copy(tbW(hp.x, H.y != null ? H.y : TB.y, hp.z)); grp.quaternion.setFromRotationMatrix(TB.P);
    for (let k = 0; k < n; k++) { const c = tbChip(v); c.position.set((Math.random() - 0.5) * 0.008, TB_H / 2 + k * TB_H, (Math.random() - 0.5) * 0.008); c.rotation.y = Math.random() * 6; grp.add(c); }
    // an invisible, easy-to-grab handle around the stack
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, Math.max(0.15, n * TB_H + 0.05), 10), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = n * TB_H / 2; hit.userData.stack = v; grp.add(hit);
    // the picked value glows underneath
    if (v === TB.sel) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.125, 0.15, 32), new THREE.MeshBasicMaterial({ color: 0xffd76e, toneMapped: false, transparent: true, opacity: 0.9, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.003; grp.add(ring); }
    TB.g.add(grp); TB.stacks.push({ v, grp, hit, x, n });
  });
  needs = true;
}
// ---- bets on the layout ----
function tbBetPos(key, k) { const c = TB.cells.find(q => q.key === key); return c ? tbW(c.cx + (k % 2 ? 0.006 : -0.004), TB.y + TB_H / 2 + k * TB_H, c.cz + (k % 3 ? 0.004 : -0.005)) : null; }
function tbSetBets(bets) {
  if (!TB.on) return; TB.bets = Object.assign({}, bets || {});
  for (const k in TB.betObjs) for (const m of TB.betObjs[k]) TB.g.remove(m);
  TB.betObjs = {};
  for (const k in TB.bets) { if (!TB.bets[k]) continue; TB.betObjs[k] = tbSplit(TB.bets[k], 10).map((v, i) => { const m = tbChip(v); m.position.copy(tbBetPos(k, i)); m.rotation.y = Math.random() * 6; m.userData.bet = k; TB.g.add(m); return m; }); }
  needs = true;
}
// ---- tweens ----
function tbFly(m, to, ms, arc, done) { TB.tw.push({ m, from: m.position.clone(), to: to.clone(), t0: performance.now(), ms, arc: arc == null ? 0.35 : arc, done }); needs = true; }
function tbTick(t) {
  if (!TB.on && !TB.tw.length) return;
  if (TB.tw.length) needs = true;
  for (let i = TB.tw.length - 1; i >= 0; i--) {
    const w = TB.tw[i], u = Math.min(1, (t - w.t0) / w.ms), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    w.m.position.lerpVectors(w.from, w.to, e); w.m.position.y += Math.sin(u * Math.PI) * w.arc; w.m.rotation.z = Math.sin(u * Math.PI) * 0.6;
    if (u >= 1) { w.m.rotation.z = 0; TB.tw.splice(i, 1); if (w.done) w.done(); }
  }
}
// ---- pointer: grab, drag, drop (returns true when the table took the event) ----
function tbHitStack(cx, cy) {
  const r = R.domElement.getBoundingClientRect(); tbNdc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); tbRay.setFromCamera(tbNdc, cam);
  const hits = tbRay.intersectObjects(TB.stacks.map(s => s.hit), false); return hits.length ? hits[0].object.userData.stack : null;
}
function tbDown(e) {
  if (!TB.on || TB.busy || e.button > 0) return false;
  const v = tbHitStack(e.clientX, e.clientY);
  if (v) { TB.sel = v; const m = tbChip(v), s = TB.stacks.find(q => q.v === v); m.position.copy(s.grp.position).add(new THREE.Vector3(0, s.n * TB_H + 0.02, 0)); TB.g.add(m); TB.drag = { m, v, x: e.clientX, y: e.clientY, moved: 0, from: m.position.clone() }; R.domElement.style.cursor = 'grabbing'; if (TB.cb.sound) TB.cb.sound('chip'); needs = true; return true; }
  // a chip already on a bet: pick it back up
  const p = tbLocalAt(e.clientX, e.clientY), c = tbCellAt(p);
  if (c && TB.bets[c.key]) { TB.drag = { take: c.key, x: e.clientX, y: e.clientY, moved: 0 }; return true; }
  if (c) { TB.drag = { tap: c.key, x: e.clientX, y: e.clientY, moved: 0 }; return true; }
  return false;
}
function tbMove(e) {
  if (!TB.on) return false;
  if (!TB.drag) { // hover: show where a chip would go, and a grab hand over your stacks
    if (e.target !== R.domElement || e.pointerType === 'touch') return false;
    const v = tbHitStack(e.clientX, e.clientY), c = v ? null : tbCellAt(tbLocalAt(e.clientX, e.clientY));
    if (down) return false;   // a drag that started off the chips turns the view (seated look-around)
    R.domElement.style.cursor = v ? 'grab' : c ? 'pointer' : 'default'; tbGlow(c); return true;
  }
  const d = TB.drag; d.moved = Math.max(d.moved, Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y));
  if (d.take && d.moved > 8 && !d.m) { const k = d.take, list = TB.betObjs[k] || [], top = list.pop(); if (top) { d.m = top; d.v = top.userData.v; d.from = null; tbBet(k, -d.v); } }
  if (d.m) { const p = tbLocalAt(e.clientX, e.clientY, TB.y + 0.16); if (p) d.m.position.copy(tbW(p.x, TB.y + 0.16, p.z)); tbGlow(tbCellAt(tbLocalAt(e.clientX, e.clientY))); needs = true; }
  return true;
}
function tbUp(e) {
  if (!TB.on || !TB.drag) return false;
  const d = TB.drag; TB.drag = null; R.domElement.style.cursor = 'default'; tbGlow(null);
  const c = tbCellAt(tbLocalAt(e.clientX, e.clientY));
  if (d.tap && d.moved < 8) { if (tbBet(d.tap, TB.sel)) { const m = tbChip(TB.sel), s = TB.stacks.find(q => q.v === TB.sel); m.position.copy(s ? s.grp.position : tbW(0, TB.y, 1)); TB.g.add(m); tbFly(m, tbBetPos(d.tap, (TB.betObjs[d.tap] || []).length), 420, 0.3, () => { TB.g.remove(m); tbSetBets(TB.bets); }); } return true; }
  if (d.take && d.moved < 8) { // a tap on a bet adds another chip of the picked value
    if (tbBet(d.take, TB.sel)) { const m = tbChip(TB.sel), s = TB.stacks.find(q => q.v === TB.sel); m.position.copy(s ? s.grp.position : tbW(0, TB.y, 1)); TB.g.add(m); tbFly(m, tbBetPos(d.take, (TB.betObjs[d.take] || []).length), 420, 0.3, () => { TB.g.remove(m); tbSetBets(TB.bets); }); }
    return true; }
  if (!d.m) return true;
  if (!d.take && d.moved < 8) { // a tap on a stack just picks that value
    const s0 = TB.stacks.find(q => q.v === d.v), to = s0 ? s0.grp.position.clone().add(new THREE.Vector3(0, s0.n * TB_H, 0)) : d.m.position;
    tbFly(d.m, to, 160, 0.02, () => { TB.g && TB.g.remove(d.m); tbStacks(TB.avail); }); return true; }
  if (c && tbBet(c.key, d.v)) { tbFly(d.m, tbBetPos(c.key, (TB.betObjs[c.key] || []).length), 220, 0.05, () => { TB.g.remove(d.m); tbSetBets(TB.bets); }); if (TB.cb.sound) TB.cb.sound('chip'); }
  else { const s = TB.stacks.find(q => q.v === d.v), to = s ? s.grp.position.clone().add(new THREE.Vector3(0, s.n * TB_H, 0)) : d.m.position; tbFly(d.m, to, 320, 0.15, () => { TB.g.remove(d.m); tbSetBets(TB.bets); }); }
  return true;
}
function tbBet(key, v) {
  if (!TB.cb.onBet || !TB.cb.onBet(key, v)) return false;
  TB.bets[key] = (TB.bets[key] || 0) + v; if (TB.bets[key] <= 0) delete TB.bets[key];
  return true;
}
function tbGlow(c) { if (!TB.hl) return; if (!c) { if (TB.hl.visible) { TB.hl.visible = false; needs = true; } return; } TB.hl.visible = true; TB.hl.position.copy(tbW(c.cx, TB.y + 0.004, c.cz)); TB.hl.scale.set(c.x1 - c.x0, c.z1 - c.z0, 1); TB.hl.quaternion.setFromRotationMatrix(TB.P).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))); needs = true; }
// ---- the result: sweep the losers, pay the winners, everything comes home ----
function tbResolve(pay, ms, only) {
  // only: leave bets that aren't named in pay where they are (craps bets that ride)
  // pay: { key: amount returned (stake + winnings), 0 for a losing bet }
  return new Promise(res => {
    if (!TB.on) return res(); TB.busy = true; const D = tbW(TB.dealer.x, TB.dealer.y, TB.dealer.z), hm = TB.home.at ? TB.home.at(2, 6) : { x: TB.home.x + 1, z: TB.home.z }, home = tbW(hm.x, (TB.home.y != null ? TB.home.y : TB.y) + 0.05, hm.z);
    let wait = 0;
    for (const k in TB.betObjs) {
      if (only && !(k in pay)) continue;
      const list = TB.betObjs[k], back = pay[k] || 0;
      if (!back) list.forEach((m, i) => setTimeout(() => tbFly(m, D.clone().add(new THREE.Vector3((Math.random() - .5) * 0.3, 0, (Math.random() - .5) * 0.3)), 650, 0.12, () => TB.g && TB.g.remove(m)), i * 30));
      else {
        // winnings fly in from the dealer and stack beside the bet, then the whole lot slides home
        const won = tbSplit(back - (TB.bets[k] || 0), 10), c = TB.cells.find(q => q.key === k); wait = Math.max(wait, 900);
        won.forEach((v, i) => { const m = tbChip(v); m.position.copy(D); TB.g.add(m); list.push(m); setTimeout(() => tbFly(m, tbW(c.cx + 0.13, TB.y + TB_H / 2 + i * TB_H, c.cz), 520, 0.3), 120 + i * 60); });
      }
    }
    setTimeout(() => {
      for (const k in TB.betObjs) if (pay[k]) TB.betObjs[k].forEach((m, i) => setTimeout(() => tbFly(m, home.clone().add(new THREE.Vector3((Math.random() - .5) * 0.5, 0, 0)), 600, 0.25, () => TB.g && TB.g.remove(m)), i * 25));
      setTimeout(() => { if (only) { for (const k in pay) { delete TB.betObjs[k]; delete TB.bets[k]; } } else { TB.betObjs = {}; TB.bets = {}; } TB.busy = false; res(); }, 900);
    }, wait + 500);
  });
}
// ---- machines (arcade cabinets, video poker): your bet goes into the machine, and a win pours back out of it ----
function tbFeed() {
  if (!TB.on) return; const g = TB.g, D = tbW(TB.dealer.x, TB.dealer.y, TB.dealer.z);
  for (const k in TB.betObjs) TB.betObjs[k].slice().reverse().forEach((m, i) => setTimeout(() => tbFly(m, D, 380, 0.16, () => g.remove(m)), i * 35));
  TB.betObjs = {}; TB.bets = {};
}
function tbPayOut(n) {
  if (!TB.on || !(n > 0)) return; const g = TB.g, D = tbW(TB.dealer.x, TB.dealer.y, TB.dealer.z);
  tbSplit(n, 12).forEach((v, i) => setTimeout(() => {
    if (TB.g !== g) return; const s = TB.stacks.find(q => q.v === v) || TB.stacks[TB.stacks.length - 1]; if (!s) return;
    const m = tbChip(v); m.position.copy(D); g.add(m); tbFly(m, s.grp.position.clone().add(new THREE.Vector3(0, s.n * TB_H, 0)), 560, 0.3, () => g.remove(m));
  }, i * 55));
}
const tbApi = { feed: tbFeed, pay: tbPayOut, open: tbOpen, close: tbClose, stacks: tbStacks, bets: tbSetBets, resolve: tbResolve, get on() { return TB.on; }, get busy() { return !!TB.busy; }, get game() { return TB.game; }, get info() { const n = {}; for (const k in TB.betObjs) n[k] = TB.betObjs[k].length; return { bets: TB.bets, objs: n, stacks: TB.stacks.length }; }, get sel() { return TB.sel; }, set sel(v) { TB.sel = v; tbStacks(TB.avail); },
  // test hook: drop a chip of value v on a cell without a mouse
  place(key, v) { if (!TB.on) return false; return tbBet(key, v || TB.sel) && (tbSetBets(TB.bets), true); },
  screenOf(key) { const c = TB.cells.find(q => q.key === key); if (!c) return null; const p = tbW(c.cx, TB.y, c.cz).project(cam), r = R.domElement.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; },
  stackScreen(v) { const s = TB.stacks.find(q => q.v === v); if (!s) return null; const p = s.grp.position.clone().add(new THREE.Vector3(0, s.n * TB_H, 0)).project(cam), r = R.domElement.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; } };

// Grab chips through anything drawn over the table (the seated card overlay covers the canvas), but never steal
// a press on real controls. Runs before the page's own handlers; a handled event is marked so the camera ignores it.
const TB_SKIP = 'button, input, select, textarea, a, label, [data-a], [data-c], [data-cz], [data-chip], #dock, .modal .box, #czSheet, #fbPanel, .chipgrab';
function tbOverControl(e) { const t = e.target; return !!(t && t.closest && t.closest(TB_SKIP)); }
addEventListener('pointerdown', e => { if (!TB.on || !R || (typeof locked === 'function' && locked()) || tbOverControl(e)) return; if (tbDown(e)) { e.__tb = true; e.preventDefault(); } }, true);
addEventListener('pointermove', e => { if (!TB.on || !R) return; if (TB.drag) { tbMove(e); e.__tb = true; return; } if (!tbOverControl(e) && tbMove(e)) e.__tb = true; }, true);
addEventListener('pointerup', e => { if (!TB.on || !R || !TB.drag) return; tbUp(e); e.__tb = true; }, true);
/* =====================================================================================================
   FELT Chess Lounge (3D) and the Give Me Money Please board. Built into casino.js by build.sh.
   The lounge sits on the open floor left of the Grand Wheel, between the bar and the front walkway:
   3-5 walnut chess tables (count from src/lounge-config.js) with Staunton pieces, brass clocks, chip trays,
   velvet captured-piece trays and a banker's lamp over each, a brass status board, and the tip board facing the walkway.
   Pieces for every board are drawn with 6 instanced meshes (one per piece shape), so 160 pieces cost 6 draw calls.
   Squares, highlights and legal-move dots are painted into each board's texture only when something changes.
   window.FELT_CL3 is the API the chess and tip-board screens (src/chess-ui.js) use.
   ===================================================================================================== */
const CL3 = { boards: new Map(), inst: null, wall: null, beg: null, focus: null, built: false, slots: [] };
const CL_SQ = 0.12, CL_TOP = 0.86;   // square size (m) and table-top height
function clLayout(n) {
  // 2 x 2 around a 4.4 m aisle; the 5th (VIP) board sits on a dais in the middle of the far side
  const L = [{ x: -16.4, z: 9.4 }, { x: -12.0, z: 9.4 }, { x: -16.4, z: 15.4 }, { x: -12.0, z: 15.4 }, { x: -14.2, z: 12.4, dais: true }];
  return L.slice(0, n);
}
// ---------- Staunton pieces: lathe profiles (radius, height) in metres, scaled so a king stands ~0.2 m ----------
function clGeoMerge(list) {
  const parts = list.map(g => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of parts) n += g.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
  for (const g of parts) { pos.set(g.attributes.position.array, o * 3); if (!g.attributes.normal) g.computeVertexNormals(); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); out.computeBoundingSphere(); return out;
}
function clPieceGeos() {
  const seg = lite ? 14 : 24, S = 0.001;   // profiles in mm
  const lathe = pts => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * S, y * S)), seg);
  const base = (r, h) => [[0, 0], [r, 0], [r, h * 0.35], [r * 0.92, h * 0.5], [r * 0.95, h * 0.7], [r * 0.8, h]];   // chamfered, felt-padded foot
  const G = {};
  G.p = lathe([...base(17, 10), [11, 16], [8, 30], [13, 33], [13, 36], [7, 38], [9, 42], [11, 48], [10, 54], [6, 58], [0, 59]]);
  G.r = clGeoMerge([lathe([...base(19, 11), [15, 18], [13, 30], [13, 46], [16, 50], [17, 53], [17, 64], [13, 64], [13, 60], [0, 60]])]
    .concat([0, 1, 2, 3, 4, 5].map(i => { const m = new THREE.BoxGeometry(0.0085, 0.006, 0.006); const a = i / 6 * Math.PI * 2; m.translate(Math.cos(a) * 0.0145, 0.067, Math.sin(a) * 0.0145); m.rotateY(0); const q = new THREE.Matrix4().makeRotationY(-a); void q; return m; })));
  G.b = lathe([...base(18, 11), [12, 18], [9, 34], [14, 38], [14, 41], [8, 43], [10, 50], [12, 58], [11, 66], [7, 74], [3, 78], [5, 80], [4, 84], [0, 85]]);
  G.q = lathe([...base(20, 12), [13, 20], [9, 48], [15, 52], [15, 55], [9, 57], [11, 64], [15, 76], [17, 80], [13, 82], [9, 86], [5, 88], [6, 91], [0, 94]]);
  G.k = clGeoMerge([lathe([...base(20, 12), [13, 20], [10, 52], [16, 56], [16, 59], [10, 61], [12, 70], [15, 82], [13, 88], [7, 92], [0, 93]]),
    (() => { const v = new THREE.BoxGeometry(0.006, 0.026, 0.006); v.translate(0, 0.104, 0); return v; })(), (() => { const h = new THREE.BoxGeometry(0.018, 0.006, 0.006); h.translate(0, 0.108, 0); return h; })()]);
  // knight: a lathe foot and collar, and an extruded, bevelled horse-head profile on top (unmistakably a knight from any side)
  const hs = new THREE.Shape();
  [[-13, 0], [13, 0], [14, 8], [10, 20], [14, 30], [20, 38], [24, 46], [22, 52], [14, 50], [8, 50], [4, 58], [2, 64], [-2, 62], [-6, 58], [-12, 54], [-16, 44], [-17, 30], [-16, 16]].forEach(([x, y], i) => i ? hs.lineTo(x * S, y * S) : hs.moveTo(x * S, y * S));
  const head = new THREE.ExtrudeGeometry(hs, { depth: 0.012, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 4 });
  head.translate(0, 0.024, -0.006); head.rotateY(Math.PI / 2);
  G.n = clGeoMerge([lathe([...base(18, 11), [13, 18], [12, 24], [0, 24]]), head]);
  const sc = 1.55;   // the lounge's tables are a little bigger than life so pieces read from across the floor
  for (const k in G) G[k].scale(sc, sc, sc);
  return G;
}
// ---------- textures ----------
function clBoardTex(th, hl) {
  return canvasTex(lite ? 512 : 1024, lite ? 512 : 1024, (g, W) => clPaintBoard(g, W, th, hl));
}
function clPaintBoard(g, W, th, hl) {
  const b = W * 0.06, s = (W - 2 * b) / 8; hl = hl || {};
  // frame: dark walnut with a brass line and engraved coordinates
  g.fillStyle = th.rail; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(255,220,170,' + (Math.random() * 0.05) + ')'; g.fillRect(Math.random() * W, Math.random() * W, 1 + Math.random() * 3, 1); }
  g.strokeStyle = th.trim; g.lineWidth = W * 0.004; g.strokeRect(b * 0.55, b * 0.55, W - b * 1.1, W - b * 1.1); g.strokeRect(b - 2, b - 2, W - 2 * b + 4, W - 2 * b + 4);
  const flip = hl.flip;   // black at the near edge
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const x = b + (flip ? 7 - f : f) * s, y = b + (flip ? r : 7 - r) * s, light = (r + f) % 2 === 1, sq = r * 8 + f;
    g.fillStyle = light ? th.light : th.dark; g.fillRect(x, y, s + 0.5, s + 0.5);
    // marble / wood figure
    g.globalAlpha = 0.08; g.strokeStyle = light ? '#8a7a60' : '#ffffff'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + s * Math.random()); g.bezierCurveTo(x + s * 0.3, y + s * Math.random(), x + s * 0.7, y + s * Math.random(), x + s, y + s * Math.random()); g.stroke(); g.globalAlpha = 1;
    if (hl.last && hl.last.includes(sq)) { g.fillStyle = 'rgba(46,170,110,.42)'; g.fillRect(x, y, s, s); }
    if (hl.sel === sq) { g.fillStyle = 'rgba(240,200,90,.5)'; g.fillRect(x, y, s, s); }
    if (hl.pre && hl.pre.includes(sq)) { g.fillStyle = 'rgba(90,120,170,.55)'; g.fillRect(x, y, s, s); }
    if (hl.check === sq) { const gr = g.createRadialGradient(x + s / 2, y + s / 2, s * 0.05, x + s / 2, y + s / 2, s * 0.7); gr.addColorStop(0, 'rgba(255,40,40,.95)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = gr; g.fillRect(x, y, s, s); }
    if (hl.dots && hl.dots.includes(sq)) { g.fillStyle = 'rgba(20,30,25,.45)'; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.16, 0, 7); g.fill(); }
    if (hl.rings && hl.rings.includes(sq)) { g.strokeStyle = 'rgba(20,30,25,.5)'; g.lineWidth = s * 0.08; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.44, 0, 7); g.stroke(); }
  }
  g.fillStyle = th.trim; g.font = '600 ' + Math.round(b * 0.45) + 'px Cinzel, Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) { const f = flip ? 7 - i : i; g.fillText('abcdefgh'[f], b + i * s + s / 2, W - b * 0.5); g.fillText(String(flip ? i + 1 : 8 - i), b * 0.5, b + i * s + s / 2); }
}
function clClockTex() { return canvasTex(256, 96, () => {}); }
function clDrawClock(B) {
  const t = B.clockTex, c = t.image, g = c.getContext('2d'), st = B.st, W = c.width, H = c.height;
  g.fillStyle = '#120c08'; g.fillRect(0, 0, W, H);
  const fmt2 = ms => { if (ms == null) return '--:--'; const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  let w = null, b = null, run = null;
  if (st && st.clock) { const k = st.phase === 'active' && st.clock.run ? Math.max(0, Date.now() - B.clockAt) : 0; w = st.clock.w - (st.clock.run === 'w' ? k : 0); b = st.clock.b - (st.clock.run === 'b' ? k : 0); run = st.phase === 'active' ? st.clock.run : null; }
  const untimed = st && st.setup && st.setup.tc === 'untimed';
  for (const [i, v, side] of [[0, w, 'w'], [1, b, 'b']]) {
    const x = i * W / 2; g.fillStyle = run === side ? '#2a1d0c' : '#0b0806'; g.fillRect(x + 6, 8, W / 2 - 12, H - 16);
    g.strokeStyle = '#c9a45c'; g.lineWidth = 2; g.strokeRect(x + 6, 8, W / 2 - 12, H - 16);
    g.fillStyle = untimed ? '#c9a45c' : (v != null && v < 10000 && run === side ? '#ffb347' : '#f4e7c6');
    g.font = untimed ? '700 20px Cinzel, Georgia' : '700 40px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(untimed ? 'NO LIMIT' : fmt2(v), x + W / 4, H / 2 + 2);
  }
  t.needsUpdate = true;
}
function clSignTex(W, H, paint) { const t = canvasTex(W, H, paint); t.userData = { paint }; return t; }
// ---------- one table ----------
function clTable(L, id, th) {
  const g = tableGroup(L.x, L.z, { kind: 'chess', board: id, label: 'CHESS · BOARD ' + id, stand: [0, 1.75] });
  g.rotation.y = Math.PI / 2; g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone();   // White sits on the +x side, Black on -x
  const y0 = L.dais ? 0.12 : 0, P = g.userData.P;
  if (L.dais) { const d = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.95, 0.12, 40), M.wood); d.position.y = 0.06; g.add(d); const r = new THREE.Mesh(new THREE.TorusGeometry(1.93, 0.015, 6, 64), M.gold); r.rotation.x = Math.PI / 2; r.position.y = 0.12; g.add(r);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.5; const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.95, 10), M.gold); post.position.set(Math.cos(a) * 2.25, 0.48, Math.sin(a) * 2.25); g.add(post); } }
  decal(M.contact, L.x, L.z, 2.6, 3.2, y0);
  // walnut pedestal table
  const topW = 8 * CL_SQ + 0.42;
  const top = new THREE.Mesh(new THREE.BoxGeometry(topW, 0.05, topW), M.wood); top.position.y = y0 + CL_TOP - 0.025; g.add(top);
  const bev = new THREE.Mesh(new THREE.BoxGeometry(topW + 0.04, 0.02, topW + 0.04), M.wood); bev.position.y = y0 + CL_TOP - 0.06; g.add(bev);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, CL_TOP - 0.1, 16), M.wood); ped.position.y = y0 + (CL_TOP - 0.1) / 2 + 0.04; g.add(ped);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.06, 24), M.wood); foot.position.y = y0 + 0.03; g.add(foot);
  // the board (a texture we repaint on change)
  const tex = clBoardTex(th, {}), bm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.32, metalness: 0.02 });
  const bw = 8 * CL_SQ / 0.88;   // the texture has a 6% frame on each side
  const board = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.02, bw), [M.wood, M.wood, bm, M.wood, M.wood, M.wood]); board.position.y = y0 + CL_TOP + 0.01; g.add(board);
  // brass corner cup holders
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 6, 18), M.gold); c.rotation.x = Math.PI / 2; c.position.set(sx * (topW / 2 - 0.08), y0 + CL_TOP + 0.003, sz * (topW / 2 - 0.08)); g.add(c); }
  // chess clock on White's right flank (local -x side of the table edge = board's h-file side for White? keep it on the side rail)
  const ck = new THREE.Group(); ck.position.set(-(topW / 2 - 0.02), y0 + CL_TOP, 0); ck.rotation.y = -Math.PI / 2; g.add(ck);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.1), M.wood); body.position.set(0, 0.06, 0); ck.add(body);
  const clockTex = clClockTex(); const face = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1), new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false })); face.position.set(0, 0.07, 0.051); ck.add(face);
  const face2 = face.clone(); face2.rotation.y = Math.PI; face2.position.z = -0.051; ck.add(face2);
  const plW = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 12), M.gold), plB = plW.clone(); plW.position.set(0.085, 0.13, 0); plB.position.set(-0.085, 0.13, 0); ck.add(plW, plB);
  // escrow chip tray beside the clock (brass) and the captured-piece velvet trays
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.14), M.gold); tray.position.set(-(topW / 2 - 0.02), y0 + CL_TOP + 0.01, 0.3); g.add(tray);
  const vel = new THREE.MeshStandardMaterial({ color: 0x3b0f1e, roughness: 0.95 });
  const trayW = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.016, 0.14), vel); trayW.position.set(0.05, y0 + CL_TOP + 0.008, topW / 2 - 0.09); g.add(trayW);
  const trayB = trayW.clone(); trayB.position.z = -(topW / 2 - 0.09); g.add(trayB);
  // two tufted leather armchairs, face to face across the board (local +z = White)
  for (const sz of [1, -1]) {
    const ch = new THREE.Group(); ch.position.set(0, y0, sz * (topW / 2 + 0.55)); if (sz < 0) ch.rotation.y = Math.PI; g.add(ch);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 0.6), M.leather); seat.position.y = 0.46; ch.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.62, 0.14), M.leather); back.position.set(0, 0.78, 0.3); back.rotation.x = -0.12; ch.add(back);
    for (const sx of [1, -1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.6), M.leather); arm.position.set(sx * 0.36, 0.6, 0.02); ch.add(arm); }
    const legM = M.wood; for (const [lx, lz] of [[0.28, 0.24], [-0.28, 0.24], [0.28, -0.24], [-0.28, -0.24]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.38, 6), legM); leg.position.set(lx, 0.19, lz); ch.add(leg); }
    for (let i = 0; i < 6; i++) { const btn = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 4), M.gold); btn.position.set(-0.22 + (i % 3) * 0.22, 0.68 + Math.floor(i / 3) * 0.2, 0.225); ch.add(btn); }
  }
  // banker's pendant lamp: emerald glass shade on a brass rod, and a soft warm pool on the board
  const rodTop = typeof ceilH === 'function' ? Math.min(ceilH(), 7) : 6;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, rodTop - 2.05, 6), M.gold); rod.position.y = y0 + (rodTop + 2.05) / 2; g.add(rod);
  if (!CL3.shadeM) CL3.shadeM = new THREE.MeshPhysicalMaterial({ color: 0x0f6a3c, roughness: 0.15, transmission: 0, clearcoat: 1, emissive: 0x0a3b20, emissiveIntensity: 0.6, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.36, 0.2, 28, 1, true), CL3.shadeM); shade.position.y = y0 + 2.05; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), M.bulb); bulb.position.y = y0 + 1.97; g.add(bulb);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), M.pool); pool.rotation.x = -Math.PI / 2; pool.position.y = y0 + CL_TOP + 0.022; g.add(pool);
  const crown = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.012, 6, 32), M.gold); crown.rotation.x = Math.PI / 2; crown.position.y = y0 + 1.95; g.add(crown);
  // escrow chips (a handful of real chip meshes, shown by pot size)
  const chips = []; for (let i = 0; i < 4; i++) { const st = new THREE.Group(); st.position.set(-(topW / 2 - 0.02) + 0, y0 + CL_TOP + 0.02, 0.24 + i * 0.04); st.position.x = -(topW / 2 - 0.02); g.add(st); chips.push(st); }
  // a name plate floating over the table (status ticker for passers-by)
  const tagTex = canvasTex(512, 96, () => {}), tag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.26), new THREE.MeshBasicMaterial({ map: tagTex, transparent: true, toneMapped: false, depthWrite: false }));
  tag.position.y = y0 + 2.45; g.add(tag); const tag2 = tag.clone(); tag2.rotation.y = Math.PI; g.add(tag2);
  const B = { id, g, P, y0, th, tex, bm, clockTex, plW, plB, chips, tagTex, st: null, pieces: [], clockAt: 0, hl: {}, flip: false, sel: null, avs: { w: null, b: null }, topW };
  return B;
}
function clTag(B) {
  const st = B.st, c = B.tagTex.image, g = c.getContext('2d'), W = c.width, H = c.height; g.clearRect(0, 0, W, H);
  const pill = (txt, col) => { g.font = '700 30px Inter, Arial'; const w = Math.min(W - 10, g.measureText(txt).width + 40); g.fillStyle = 'rgba(10,12,18,.82)'; g.beginPath(); g.roundRect((W - w) / 2, 14, w, H - 28, 30); g.fill(); g.strokeStyle = col; g.lineWidth = 3; g.stroke(); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H / 2 + 1); };
  let txt = 'BOARD ' + B.id + ' · OPEN', col = '#e9d29a';
  if (st && st.phase === 'active') { const n = st.moves.length; txt = 'BOARD ' + B.id + ' · ' + (st.pot >= 5000 ? 'HIGH STAKES · ' + st.pot.toLocaleString('en-US') + ' POT' : 'MOVE ' + (Math.floor(n / 2) + 1)) + (st.spec && st.spec.open ? ' · BETS OPEN' : ''); col = st.pot >= 5000 ? '#ffd36e' : '#9ff0c0'; }
  else if (st && st.phase === 'setup') { txt = 'BOARD ' + B.id + ' · ' + (st.seats.w && st.seats.b ? 'SETTING UP' : 'SEAT OPEN — PLAY'); col = '#9fd0ff'; }
  if (st && st.streak && st.streak.n >= 3) txt += ' · STREAK x' + st.streak.n;
  pill(txt, col); B.tagTex.needsUpdate = true;
}
// ---------- pieces: shared instanced meshes for every board ----------
const CL_T = ['p', 'n', 'b', 'r', 'q', 'k'];
function clInst(n) {
  const geos = clPieceGeos(), mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0.08 });
  const out = {}; for (const t of CL_T) { const per = (t === 'k' ? 2 : t === 'p' ? 16 : 18) * n;
    const im = new THREE.InstancedMesh(geos[t], mat, per); im.count = 0; im.castShadow = !lite; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); add(im); out[t] = im; }
  return out;
}
const _clM = new THREE.Matrix4(), _clQ = new THREE.Quaternion(), _clS = new THREE.Vector3(), _clV = new THREE.Vector3(), _clE = new THREE.Euler();
// square -> table-local position. White sits at +z, so rank 1 is near +z and the a-file is on White's left (-x).
function clSq(B, sq) { const f = sq & 7, r = sq >> 3; return new THREE.Vector3((f - 3.5) * CL_SQ, B.y0 + CL_TOP + 0.02, (3.5 - r) * CL_SQ); }
function clParse(fen) { const b = new Array(64).fill(null), rows = fen.split(' ')[0].split('/'); for (let i = 0; i < 8; i++) { let f = 0; for (const ch of rows[i]) { if (/\d/.test(ch)) f += +ch; else { b[(7 - i) * 8 + f] = ch; f++; } } } return b; }
function clSqi(n) { return 'abcdefgh'.indexOf(n[0]) + (+n[1] - 1) * 8; }
// set every board's pieces to the latest positions (moving pieces glide along a lifted arc)
function clLayoutPieces(B, st, animate) {
  const b = clParse(st.fen), prev = B.pieces, next = [];
  const used = new Set();
  // keep pieces that didn't move; match the moved one by the last move
  const mv = animate && st.last ? [clSqi(st.last[0]), clSqi(st.last[1])] : null;
  for (let sq = 0; sq < 64; sq++) {
    const p = b[sq]; if (!p) continue;
    let from = null;
    if (mv && sq === mv[1]) from = mv[0];
    if (mv && /^[Kk]$/.test(p) && Math.abs((mv[1] & 7) - (mv[0] & 7)) === 2 && sq === mv[1]) from = mv[0];
    const cast = mv && /^[Rr]$/.test(p) && prev.find(q => q.p === p && q.sq !== sq && !b[q.sq] && Math.abs((q.sq & 7) - (sq & 7)) >= 2 && (q.sq >> 3) === (sq >> 3) && !used.has(q));
    const old = prev.find(q => q.p === p && q.sq === sq && !used.has(q) && !(mv && sq === mv[1]));
    if (old && from == null) { used.add(old); next.push({ p, sq, pos: clSq(B, sq), lift: 0 }); continue; }
    const startSq = from != null ? from : cast ? cast.sq : sq;
    if (cast) used.add(cast);
    next.push({ p, sq, pos: clSq(B, startSq), to: clSq(B, sq), t0: performance.now() + (cast ? 260 : 0), dur: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 520, from: clSq(B, startSq) });
  }
  // captured pieces sit in the velvet trays at each player's side, sorted by value
  const M2 = window.FELT_CHESS ? window.FELT_CHESS.material(window.FELT_CHESS.parseFEN(st.fen)) : { tookW: [], tookB: [] };
  const trayPos = (side, i) => new THREE.Vector3(-0.18 + (i % 10) * 0.045, B.y0 + CL_TOP + 0.018, (side === 'w' ? 1 : -1) * (B.topW / 2 - 0.09 + (i >= 10 ? 0.05 : 0)));   // a second row from the 11th capture
  M2.tookW.forEach((t, i) => next.push({ p: t, sq: -1, pos: trayPos('w', i), small: true }));
  M2.tookB.forEach((t, i) => next.push({ p: t.toUpperCase(), sq: -1, pos: trayPos('b', i), small: true }));
  B.pieces = next; CL3.dirty = true;
}
function clColor(B, p) { const white = p === p.toUpperCase(); return new THREE.Color(white ? B.th.pw : B.th.pb); }
function clPaintPieces(now) {
  if (!CL3.inst) return;
  const cnt = {}; for (const t of CL_T) cnt[t] = 0; let moving = false;
  for (const B of CL3.boards.values()) {
    for (const q of B.pieces) {
      const t = q.p.toLowerCase(), im = CL3.inst[t]; if (!im || cnt[t] >= im.instanceMatrix.count) continue;
      let pos = q.pos;
      if (q.to) {
        const k = Math.max(0, Math.min(1, (now - q.t0) / q.dur)), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        pos = q.from.clone().lerp(q.to, e); pos.y += Math.sin(Math.PI * e) * 0.22 * (q.dur > 1 ? 1 : 0);
        if (k >= 1) { q.pos = q.to; q.to = null; if (window.__clThud) window.__clThud(q.p); } else moving = true;
      }
      _clV.copy(pos).applyMatrix4(B.P);
      _clE.set(0, (q.p === q.p.toUpperCase() ? Math.PI : 0) + B.g.rotation.y, 0); _clQ.setFromEuler(_clE);
      const s = q.small ? 0.55 : 1; _clS.set(s, s, s); _clM.compose(_clV, _clQ, _clS);
      const i = cnt[t]++; im.setMatrixAt(i, _clM); im.setColorAt(i, clColor(B, q.p));
    }
  }
  for (const t of CL_T) { const im = CL3.inst[t]; im.count = cnt[t]; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  CL3.dirty = moving;
}
// seated players: their own character in the armchair
function clSeat(B) {
  for (const c of ['w', 'b']) {
    const s = B.st && B.st.seats[c], key = s ? (s.bot ? 'bot:' + s.level : s.name + JSON.stringify(s.look || null)) : null;
    if (B.avs[c] && B.avs[c].key === key) continue;
    if (B.avs[c]) { B.g.remove(B.avs[c].a); B.avs[c] = null; }
    if (!s) continue;
    const a = avatar(s.bot ? { body: 'b_tux' } : s.look, { seed: s.name }); const sz = c === 'w' ? 1 : -1;
    a.position.set(0, B.y0 + 0.52, sz * (B.topW / 2 + 0.5)); a.rotation.y = sz > 0 ? Math.PI : 0; a.scale.setScalar(0.92);
    rigState(a, 'cards'); B.g.add(a); B.avs[c] = { a, key };
  }
  clMine();
}
function clChips(B) {
  const pot = (B.st && B.st.phase === 'active' && B.st.pot) || 0;
  B.chips.forEach((st, i) => { while (st.children.length) st.remove(st.children[0]); });
  if (!pot || !M.chips) return;
  const stacks = Math.min(4, 1 + Math.floor(Math.log10(pot))), per = Math.min(10, 2 + Math.floor(pot / 1500));
  const col = pot >= 10000 ? 3 : pot >= 2000 ? 5 : pot >= 500 ? 1 : 0;
  if (!CL3.chipGeo) CL3.chipGeo = new THREE.CylinderGeometry(0.019, 0.019, 0.007, 18);
  for (let s = 0; s < stacks; s++) for (let k = 0; k < per; k++) { const m = new THREE.Mesh(CL3.chipGeo, M.chips[col]); m.position.set(0, k * 0.0075, 0); m.rotation.y = k; B.chips[s].add(m); }
}
// ---------- status wall and tip board ----------
function clWall(x, z, ry) {
  const W = 3.0, H = 1.9, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g);
  const tex = canvasTex(1024, 650, () => {}), face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  face.position.set(0, 2.05, 0.06); g.add(face);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, H + 0.16, 0.1), M.wood); fr.position.set(0, 2.05, 0); g.add(fr);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, H + 0.06, 0.02), M.gold); trim.position.set(0, 2.05, 0.045); g.add(trim);
  for (const sx of [-1, 1]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.1, 10), M.gold); post.position.set(sx * W * 0.38, 0.55, 0); g.add(post); }
  const back = face.clone(); back.rotation.y = Math.PI; back.position.z = -0.06; g.add(back);
  return { g, tex };
}
function clWallPaint() {
  const w = CL3.wall; if (!w) return; const c = w.tex.image, g = c.getContext('2d'), W = c.width, H = c.height;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0d1424'); gr.addColorStop(1, '#070a12'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#c9a45c'; g.lineWidth = 4; g.strokeRect(14, 14, W - 28, H - 28);
  g.fillStyle = '#e9d29a'; g.textAlign = 'center'; g.font = '700 64px Cinzel, Georgia'; g.fillText('CHESS LOUNGE', W / 2, 92);
  g.font = '600 24px Inter, Arial'; g.fillStyle = 'rgba(233,210,154,.75)'; g.fillText('Sit down to play · walk up to watch and bet · no house cut', W / 2, 132);
  g.textAlign = 'left'; let y = 190;
  for (const B of CL3.boards.values()) {
    const st = B.st; let line = 'Open — sit down to play', col = '#9fd0ff';
    if (st && st.phase === 'active') { const tc = (window.FELT_LOUNGE.TIME_CONTROLS.find(t => t.id === st.setup.tc) || {}).label || ''; line = (st.seats.w ? st.seats.w.name : '?') + ' vs ' + (st.seats.b ? st.seats.b.name : '?') + ' · ' + tc.split(' ')[0] + ' · ' + (st.pot ? st.pot.toLocaleString('en-US') + ' pot' : 'free') + ' · move ' + (Math.floor(st.moves.length / 2) + 1); col = '#9ff0c0'; }
    else if (st && st.phase === 'setup') { line = (st.seats.w || st.seats.b || {}).name + ' is waiting for an opponent'; if (st.seats.w && st.seats.b) line = st.seats.w.name + ' vs ' + st.seats.b.name + ' · setting up'; col = '#ffd36e'; }
    else if (st && st.phase === 'over' && st.result) { line = 'Just finished: ' + ({ w: (st.seats.w || {}).name + ' won', b: (st.seats.b || {}).name + ' won', d: 'draw', refund: 'cancelled' }[st.result.result] || '') ; col = '#c8c8d0'; }
    g.fillStyle = '#c9a45c'; g.font = '700 30px Cinzel, Georgia'; g.fillText('BOARD ' + B.id + (B.id === 5 ? ' VIP' : ''), 60, y);
    g.fillStyle = col; g.font = '600 28px Inter, Arial'; let t = line; while (g.measureText(t).width > W - 330 && t.length > 4) t = t.slice(0, -2); if (t !== line) t += '…'; g.fillText(t, 270, y);
    y += 54;
  }
  const top = CL3.top || []; if (top.length) {
    g.fillStyle = '#e9d29a'; g.font = '700 26px Cinzel, Georgia'; g.fillText('CHESS TOP 10', 60, y + 20); g.font = '600 22px Inter, Arial'; g.fillStyle = 'rgba(255,255,255,.8)';
    let s = top.slice(0, 10).map((p, i) => (i + 1) + '. ' + p.name + ' ' + p.elo).join('   '); while (g.measureText(s).width > W - 120 && s.length > 4) s = s.slice(0, -2); g.fillText(s, 60, y + 58);
  }
  w.tex.needsUpdate = true;
}
const BEG_PAL = { broke: ['#f4ecd8', '#9b2c2c'], badbeat: ['#efe5c9', '#3d5a80'], saving: ['#f3eedc', '#1f7a4d'], vibes: ['#f6e9c4', '#b8892b'], dare: ['#f1e8da', '#6b3a6b'] };
function clBegBoard(x, z, ry) {
  const W = 3.4, H = 1.9, g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; add(g);
  g.userData = { kind: 'beg' }; picks.push(g);
  const slate = canvasTex(lite ? 1024 : 1600, lite ? 600 : 940, () => {}); const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: slate, roughness: 0.8 }));
  face.position.set(0, 1.75, 0.09); g.add(face);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, H + 0.5, 0.12), M.wood); fr.position.set(0, 1.85, 0); g.add(fr);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.12, H + 0.12, 0.02), M.gold); trim.position.set(0, 1.75, 0.065); g.add(trim);
  const head = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#c9a45c'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a1a0c'; c.textAlign = 'center'; c.font = '700 64px Cinzel, Georgia'; c.fillText('GIVE ME MONEY PLEASE', w / 2, 70); c.font = '600 22px Inter, Arial'; c.fillText('Free-Play Chips · Tip a Regular · Have a Laugh', w / 2, 108); });
  const hd = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.86, W * 0.86 / 8), new THREE.MeshStandardMaterial({ map: head, metalness: 0.6, roughness: 0.35 })); hd.position.set(0, 1.75 + H / 2 + 0.13, 0.085); g.add(hd);
  for (const sx of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 6), M.gold); arm.rotation.x = Math.PI / 2.6; arm.position.set(sx * W * 0.3, 1.75 + H / 2 + 0.32, 0.2); g.add(arm);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.3, 14), M.gold); lamp.rotation.z = Math.PI / 2; lamp.position.set(sx * W * 0.3, 1.75 + H / 2 + 0.42, 0.36); g.add(lamp);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.5, 0.8), M.pool); glow.position.set(sx * W * 0.25, 1.75 + H / 2 - 0.35, 0.1); g.add(glow); }
  const legs = []; for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.85, 0.12), M.wood); l.position.set(sx * (W / 2 + 0.05), 0.42, 0); g.add(l); legs.push(l); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.3, H + 0.5), M.wood); back.rotation.y = Math.PI; back.position.set(0, 1.85, -0.061); g.add(back);
  // Big Hearts plaque at the bottom corner
  const plq = canvasTex(512, 160, () => {}); const pm = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.28), new THREE.MeshStandardMaterial({ map: plq, metalness: 0.5, roughness: 0.4 })); pm.position.set(W / 2 - 0.45, 1.75 - H / 2 - 0.2, 0.085); g.add(pm);
  const cnt = canvasTex(512, 64, () => {}); const cm = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.175), new THREE.MeshBasicMaterial({ map: cnt, transparent: true, toneMapped: false })); cm.position.set(-W / 2 + 0.85, 1.75 - H / 2 - 0.2, 0.085); g.add(cm);
  return { g, slate, plq, cnt, W, H, cards: [], hearts: [], week: 0, page: 0, spot: null, sparks: [] };
}
function clBegPaint() {
  const B = CL3.beg; if (!B) return; const c = B.slate.image, g = c.getContext('2d'), W = c.width, H = c.height, t = Date.now();
  g.fillStyle = '#1c2227'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1400; i++) { g.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.035 + ')'; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  const live = B.cards.filter(x => !x.archived && !x.funded), fund = B.cards.filter(x => x.funded).sort((a, b) => b.fundedAt - a.fundedAt);
  let show = live.slice().sort((a, b) => b.at - a.at); const per = window.FELT_LOUNGE.BEG_WALL_VISIBLE_SLOTS;
  if (show.length > per) { const pages = Math.ceil(show.length / per); B.page = B.page % pages; show = show.slice(B.page * per, B.page * per + per); }
  show = show.concat(fund.slice(0, Math.max(0, per - show.length)));
  B.shown = show;
  if (!show.length) { g.fillStyle = 'rgba(255,240,210,.8)'; g.textAlign = 'center'; g.font = '600 ' + Math.round(W * 0.03) + 'px Georgia'; g.fillText('No pleas yet. Be the first to ask nicely.', W / 2, H / 2); }
  const cw = W / 4, chh = H / 2;
  show.forEach((cd, i) => {
    const col = i % 4, row = Math.floor(i / 4), x = col * cw + cw * 0.08, y = row * chh + chh * 0.1, w = cw * 0.84, h = chh * 0.82, pal = BEG_PAL[cd.tag] || BEG_PAL.broke;
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(((cd.id.charCodeAt(0) + cd.id.charCodeAt(1)) % 7 - 3) * 0.009);
    g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14; g.shadowOffsetY = 6; g.fillStyle = pal[0]; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
    if (B.spot === cd.id) { g.strokeStyle = '#ffd36e'; g.lineWidth = 8; g.strokeRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8); }
    const k = W / 1600;
    g.fillStyle = '#d4a52c'; g.beginPath(); g.arc(0, -h / 2 + 14 * k, 9 * k, 0, 7); g.fill();
    g.fillStyle = pal[1]; g.font = '800 ' + Math.round(18 * k) + 'px Inter, Arial'; g.textAlign = 'left'; g.fillText(((window.FELT_LOUNGE.BEG_TAGS.find(x => x.id === cd.tag) || {}).label || '').toUpperCase(), -w / 2 + 16 * k, -h / 2 + 40 * k);
    g.fillStyle = '#2a2116'; g.font = '700 ' + Math.round(24 * k) + 'px Georgia'; g.fillText(cd.name, -w / 2 + 16 * k, -h / 2 + 72 * k);
    g.font = '500 ' + Math.round(22 * k) + 'px Georgia'; g.fillStyle = '#3a2e20';
    const words = cd.msg.split(' '); let line = '', ly = -h / 2 + 108 * k; for (const wd of words) { const tt = line ? line + ' ' + wd : wd; if (g.measureText(tt).width > w - 32 * k) { g.fillText(line, -w / 2 + 16 * k, ly); ly += 28 * k; line = wd; } else line = tt; } if (line) g.fillText(line, -w / 2 + 16 * k, ly);
    if (cd.goal) { const bw = w - 32 * k, p = Math.min(1, cd.raised / cd.goal); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(-w / 2 + 16 * k, h / 2 - 40 * k, bw, 10 * k); g.fillStyle = '#1f8a55'; g.fillRect(-w / 2 + 16 * k, h / 2 - 40 * k, bw * p, 10 * k);
      g.fillStyle = '#3a2e20'; g.font = '700 ' + Math.round(17 * k) + 'px Inter, Arial'; g.fillText(cd.raised.toLocaleString('en-US') + ' / ' + cd.goal.toLocaleString('en-US'), -w / 2 + 16 * k, h / 2 - 50 * k); }
    else { g.fillStyle = '#3a2e20'; g.font = '700 ' + Math.round(17 * k) + 'px Inter, Arial'; g.fillText(cd.raised.toLocaleString('en-US') + ' chips tipped', -w / 2 + 16 * k, h / 2 - 22 * k); }
    if (cd.funded) { g.save(); g.rotate(-0.35); g.strokeStyle = 'rgba(25,140,80,.85)'; g.lineWidth = 6 * k; g.strokeRect(-110 * k, -34 * k, 220 * k, 68 * k); g.fillStyle = 'rgba(25,140,80,.85)'; g.font = '900 ' + Math.round(46 * k) + 'px Inter, Arial'; g.textAlign = 'center'; g.fillText('FUNDED!', 0, 16 * k); g.restore(); }
    g.restore();
  });
  B.slate.needsUpdate = true;
  { const p = B.plq.image, q = p.getContext('2d'); q.fillStyle = '#b8924a'; q.fillRect(0, 0, 512, 160); q.fillStyle = '#2a1a0c'; q.textAlign = 'center'; q.font = '700 26px Cinzel, Georgia'; q.fillText('BIG HEARTS THIS WEEK', 256, 34); q.font = '600 22px Inter, Arial';
    (B.hearts.length ? B.hearts : [{ name: 'Your name here', n: 0 }]).slice(0, 3).forEach((h, i) => q.fillText((i + 1) + '. ' + h.name + (h.n ? ' · ' + h.n.toLocaleString('en-US') + ' given' : ''), 256, 72 + i * 30)); B.plq.needsUpdate = true; }
  { const p = B.cnt.image, q = p.getContext('2d'); q.clearRect(0, 0, 512, 64); q.fillStyle = '#e9d29a'; q.textAlign = 'center'; q.font = '600 28px Georgia'; q.fillText((B.week || 0).toLocaleString('en-US') + ' chips gifted this week', 256, 42); B.cnt.needsUpdate = true; }
}
// ---------- build ----------
function chessLounge5() {
  if (!window.FELT_LOUNGE) return;
  const n = Math.max(3, Math.min(5, window.FELT_LOUNGE.CHESS_BOARDS_COUNT | 0)), LO = clLayout(n);
  CL3.boards = new Map(); CL3.focus = null;
  LO.forEach((L, i) => { const id = i + 1, th = window.FELT_LOUNGE.BOARD_THEMES[window.FELT_LOUNGE.BOARD_THEME_ORDER[i]]; CL3.boards.set(id, clTable(L, id, th)); });
  CL3.inst = clInst(n);
  // a low walnut rail with brass posts marks the lounge on the walkway side, and the status board stands at its head
  CL3.wall = clWall(-19.0, 12.4, Math.PI / 2);
  CL3.beg = clBegBoard(-14.2, 19.4, 0);
  for (const B of CL3.boards.values()) { clDrawClock(B); clTag(B); }
  clWallPaint(); clBegPaint();
  // a fresh floor: ask for the live state again
  if (window.FELT_CL3 && window.FELT_CL3.onBuilt) setTimeout(window.FELT_CL3.onBuilt, 0);
  let lastSec = 0, lastPage = 0;
  anim.push(t => {
    if (CL3.dirty) clPaintPieces(t);
    const now = Date.now();
    if (now - lastSec > 1000) { lastSec = now; for (const B of CL3.boards.values()) if (B.st && B.st.phase === 'active' && B.st.clock && B.st.clock.run) clDrawClock(B); }   // clocks tick at 1 Hz
    if (now - lastPage > 9000 && CL3.beg) { lastPage = now; CL3.beg.page++; const live = CL3.beg.cards.filter(c => !c.funded && !c.archived); if (live.length) CL3.beg.spot = live.slice().sort((a, b) => (b.goal ? b.raised / b.goal : 0) - (a.goal ? a.raised / a.goal : 0))[0].id; clBegPaint(); }
    if (CL3.press) { const P = CL3.press, k = Math.min(1, (t - P.t0) / 220); P.m.position.y = 0.13 - Math.sin(k * Math.PI) * 0.02; if (k >= 1) CL3.press = null; }
  });
  CL3.built = true;
}
// your own seated character steps out of the shot while you play (the camera sits where your head would be)
function clMine() { for (const B of CL3.boards.values()) for (const c of ['w', 'b']) if (B.avs[c]) B.avs[c].a.visible = !(CL3.focus && CL3.focus.id === B.id && CL3.focus.side === c); }
// ---------- camera ----------
const CL_VIEWS = ['table', 'tactical', 'flat'];
function clFocus(id, side, view) {
  if (!cam) return false;
  if (id == null) { if (CL3.focus) { CL3.focus = null; clMine(); focusView(null); focusTags(false); goHome(); } return true; }
  const B = CL3.boards.get(id); if (!B) return false;
  if (roam) endRoam(); camHeld = true; focusTags(true);
  const s = side === 'b' ? -1 : 1, spec = side !== 'w' && side !== 'b';
  const L = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(B.P);
  let p, l, fov;
  if (spec) { p = L(1.7, B.y0 + 2.0, 0.0); l = L(0, B.y0 + CL_TOP, 0); fov = 46; if (view === 'tactical') { p = L(0.9, B.y0 + 2.3, 0); fov = 44; } }
  else if (view === 'tactical' || view === 'flat') { p = L(0, B.y0 + 1.95, s * 0.98); l = L(0, B.y0 + CL_TOP, s * 0.08); fov = 46; }
  else { p = L(0, B.y0 + 1.72, s * 1.05); l = L(0, B.y0 + CL_TOP, -s * 0.12); fov = 50; }
  focusView(p, [L(0, 1, 0)]);
  camAnim = { t0: performance.now(), dur: 500, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: fov, done: null };
  CL3.focus = { id, side, view };
  clMine();
  return true;
}
const _clRay = new THREE.Raycaster(), _clPl = new THREE.Plane();
function clSquareAt(cx, cy) {
  const F = CL3.focus; if (!F || !R) return null; const B = CL3.boards.get(F.id); if (!B) return null;
  const r = R.domElement.getBoundingClientRect(); const nd = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  _clRay.setFromCamera(nd, cam);
  const o = new THREE.Vector3(0, B.y0 + CL_TOP + 0.02, 0).applyMatrix4(B.P); _clPl.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), o);
  const hit = new THREE.Vector3(); if (!_clRay.ray.intersectPlane(_clPl, hit)) return null;
  const loc = hit.applyMatrix4(B.P.clone().invert()); const f = Math.floor(loc.x / CL_SQ + 4), rk = Math.floor(4 - loc.z / CL_SQ);
  if (f < 0 || f > 7 || rk < 0 || rk > 7) return null; return 'abcdefgh'[f] + (rk + 1);
}
window.FELT_CL3 = {
  get ready() { return CL3.built; },
  setState(st, animate) {
    const B = CL3.boards.get(st.id); if (!B) return;
    const prev = B.st; B.st = st; B.clockAt = Date.now();
    const anim2 = animate !== false && prev && prev.moves && st.moves.length === prev.moves.length + 1 && st.fen !== prev.fen;
    if (!prev || prev.fen !== st.fen || prev.phase !== st.phase) clLayoutPieces(B, st, anim2);
    if (anim2) { const P = (st.moves.length % 2 === 1) ? B.plW : B.plB; CL3.press = { m: P, t0: performance.now() }; }
    B.hl.last = st.last ? [clSqi(st.last[0]), clSqi(st.last[1])] : null;
    B.hl.check = st.check ? clParse(st.fen).indexOf(st.check === 'w' ? 'K' : 'k') : null;
    this.paint(st.id);
    clDrawClock(B); clTag(B); clSeat(B); clChips(B); clWallPaint();
  },
  // repaint a board's squares with highlights: {sel, dots, rings, pre, flip}
  highlight(id, h) { const B = CL3.boards.get(id); if (!B) return; Object.assign(B.hl, h || {}); this.paint(id); },
  paint(id) { const B = CL3.boards.get(id); if (!B) return; const c = B.tex.image; clPaintBoard(c.getContext('2d'), c.width, B.th, B.hl); B.tex.needsUpdate = true; },
  setTop(top) { CL3.top = top || []; clWallPaint(); },
  focus: clFocus, squareAt: clSquareAt, get focused() { return CL3.focus; }, views: CL_VIEWS,
  setBeg(d) { if (!CL3.beg) return; if (d.cards) CL3.beg.cards = d.cards; if (d.hearts) CL3.beg.hearts = d.hearts; if (d.week != null) CL3.beg.week = d.week; clBegPaint(); },
  begCard(card, removed) { const B = CL3.beg; if (!B) return; if (removed) B.cards = B.cards.filter(c => c.id !== removed); if (card) { const i = B.cards.findIndex(c => c.id === card.id); if (i >= 0) B.cards[i] = card; else B.cards.unshift(card); } clBegPaint(); },
  spark(cardId) {   // a little golden chip flies up to the card that was tipped
    const B = CL3.beg; if (!B || !B.shown || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const i = B.shown.findIndex(c => c.id === cardId); if (i < 0) return;
    const col = i % 4, row = Math.floor(i / 4), lx = -B.W / 2 + (col + 0.5) * B.W / 4, ly = 1.75 + B.H / 2 - (row + 0.5) * B.H / 2;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.015, 18), M.gold); B.g.add(m); const t0 = performance.now();
    const f = t => { const k = Math.min(1, (t - t0) / 900); m.position.set(lx + (1 - k) * 0.6, ly - 0.9 * (1 - k) + Math.sin(k * Math.PI) * 0.4, 0.3 * (1 - k) + 0.1); m.rotation.x = k * 12; if (k >= 1) { B.g.remove(m); m.geometry.dispose(); const ix = anim.indexOf(f); if (ix >= 0) anim.splice(ix, 1); } };
    anim.push(f);
  },
  boardPos(id) { const B = CL3.boards.get(id); if (!B) return null; const v = new THREE.Vector3().setFromMatrixPosition(B.P); return { x: v.x, z: v.z }; },
  nearest(x, z, max) { let best = null, bd = max || 3; for (const B of CL3.boards.values()) { const v = new THREE.Vector3().setFromMatrixPosition(B.P), d = Math.hypot(v.x - x, v.z - z); if (d < bd) { bd = d; best = B.id; } } return best; },
  get pieceCount() { let n = 0; for (const t of CL_T) n += CL3.inst ? CL3.inst[t].count : 0; return n; },
  // test hook: tear down and rebuild the lounge objects (checks geometry/texture counts don't grow)
  debug() { return { boards: CL3.boards.size, focus: CL3.focus, dirty: CL3.dirty }; }
};
/* =====================================================================================================
   FELT Speedway (go-karts): an outdoor kart circuit next to the casino, in its own 3D scene.
   Walk through the SPEEDWAY doors on the casino floor and the camera crosses over to the track: a 612 m
   circuit with a grandstand, a timing tower, a lap-record board, pit garages and tyre walls, in late-afternoon sun.
   You drive your own kart (your character sits in it). Bots follow the ideal line on a drive the server already
   timed (src/karts.js simDrive), so every screen shows the same race; other players' karts arrive as positions.
   The menus and the network live in src/kart-ui.js (window.KTUI); this file is the world, the kart and the camera.
   ===================================================================================================== */
const KTR = window.FELT_KARTS;
let KT3 = null, KT_GHOST = null;   // { scene, on, ... } once the speedway has been built
function ktCanvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return { cv, c: cv.getContext('2d'), tex }; }
const ktFmt = ms => KTR.fmtTime(ms);

/* ---------------- the kart ---------------- */
const KT_GEO = {};
function ktGeo() {
  if (KT_GEO.tray) return KT_GEO;
  KT_GEO.tray = new RoundedBoxGeometry(1.25, 0.09, 2.0, 2, 0.04);
  KT_GEO.pod = new RoundedBoxGeometry(0.26, 0.22, 0.95, 3, 0.08);
  KT_GEO.nose = new RoundedBoxGeometry(1.0, 0.24, 0.42, 3, 0.1);
  KT_GEO.fairing = new RoundedBoxGeometry(0.62, 0.3, 0.5, 3, 0.12);
  KT_GEO.bumper = new THREE.CylinderGeometry(0.035, 0.035, 1.25, 8);
  KT_GEO.seat = new RoundedBoxGeometry(0.5, 0.48, 0.5, 3, 0.12);
  KT_GEO.tyreF = new THREE.CylinderGeometry(0.21, 0.21, 0.2, 20); KT_GEO.tyreF.rotateZ(Math.PI / 2);
  KT_GEO.tyreR = new THREE.CylinderGeometry(0.25, 0.25, 0.3, 20); KT_GEO.tyreR.rotateZ(Math.PI / 2);
  KT_GEO.rim = new THREE.CylinderGeometry(0.13, 0.13, 0.205, 12); KT_GEO.rim.rotateZ(Math.PI / 2);
  KT_GEO.wheel = new THREE.TorusGeometry(0.15, 0.025, 8, 20);
  KT_GEO.col = new THREE.CylinderGeometry(0.02, 0.02, 0.5, 6);
  KT_GEO.engine = new RoundedBoxGeometry(0.34, 0.3, 0.3, 2, 0.05);
  KT_GEO.pipe = new THREE.CylinderGeometry(0.045, 0.06, 0.5, 10);
  KT_GEO.plate = new THREE.PlaneGeometry(0.42, 0.3);
  KT_GEO.helmet = new THREE.SphereGeometry(0.2, 20, 14);
  KT_GEO.shadow = new THREE.PlaneGeometry(1.6, 2.4);
  return KT_GEO;
}
const KT_MAT = {};
function ktMat(k, make) { return KT_MAT[k] || (KT_MAT[k] = make()); }
function ktNumberTex(n, col) { const t = canvasTex(128, 96, (g, w, h) => { g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, 10); g.fillStyle = '#111'; g.font = '900 66px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, h / 2 + 6); }); return t; }
// a kart in `col` with an optional driver (a casino avatar) and race number
function ktKart(col, look, num, seed) {
  const G = ktGeo(), root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const paint = ktMat('paint' + col, () => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.28, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.15 }));
  const chrome = ktMat('chrome', () => new THREE.MeshStandardMaterial({ color: 0xc9ced6, roughness: 0.22, metalness: 1 }));
  const dark = ktMat('dark', () => new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.6, metalness: 0.3 }));
  const rubber = ktMat('rubber', () => new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.92 }));
  const rimM = ktMat('rim', () => new THREE.MeshStandardMaterial({ color: 0xd8dbe0, roughness: 0.3, metalness: 0.85 }));
  const m = (geo, mat, x, y, z, rx, ry, rz) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); body.add(o); return o; };
  m(G.tray, dark, 0, 0.16, 0);
  for (const sx of [-1, 1]) m(G.pod, paint, sx * 0.64, 0.26, -0.05);
  m(G.nose, paint, 0, 0.27, 1.08, 0.12);
  m(G.fairing, paint, 0, 0.36, 0.62, -0.35);
  m(G.bumper, chrome, 0, 0.2, -1.12, 0, 0, Math.PI / 2);
  m(KT_GEO.rear || (KT_GEO.rear = new RoundedBoxGeometry(1.3, 0.2, 0.22, 3, 0.08)), paint, 0, 0.28, -1.2);
  m(G.seat, dark, 0, 0.42, -0.36, -0.15);
  m(G.engine, ktMat('eng', () => new THREE.MeshStandardMaterial({ color: 0x8a8f98, roughness: 0.45, metalness: 0.8 })), 0.42, 0.36, -0.78);
  m(G.pipe, chrome, 0.62, 0.34, -1.02, Math.PI / 2 - 0.2);
  // steering column and wheel
  m(G.col, dark, 0, 0.46, 0.38, -0.9);
  const wheel = new THREE.Mesh(G.wheel, dark); wheel.position.set(0, 0.62, 0.22); wheel.rotation.x = -0.95; body.add(wheel);
  // race number on the nose
  if (num != null) { const pl = new THREE.Mesh(G.plate, new THREE.MeshBasicMaterial({ map: ktNumberTex(num, col) })); pl.position.set(0, 0.42, 1.25); pl.rotation.x = -0.55; body.add(pl); }
  // wheels: front ones steer
  const wheels = [];
  for (const [x, z, front] of [[-0.66, 0.78, 1], [0.66, 0.78, 1], [-0.7, -0.72, 0], [0.7, -0.72, 0]]) {
    const hub = new THREE.Group(); hub.position.set(x, front ? 0.21 : 0.25, z); root.add(hub);
    const spin = new THREE.Group(); hub.add(spin);
    spin.add(new THREE.Mesh(front ? G.tyreF : G.tyreR, rubber)); const rim = new THREE.Mesh(G.rim, rimM); spin.add(rim);
    wheels.push({ hub, spin, front, r: front ? 0.21 : 0.25 });
  }
  // a soft contact shadow (cheap; real shadows come from the sun on good machines)
  const sh = new THREE.Mesh(G.shadow, ktMat('ksh', () => new THREE.MeshBasicMaterial({ map: canvasTex(64, 96, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, h / 2); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false })));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; root.add(sh);
  // the driver: your casino character, sitting low with hands on the wheel
  let drv = null;
  if (typeof avatar === 'function') {
    try {
      drv = avatar(look || null, { seed: seed || col }); drv.scale.setScalar(0.62); drv.position.set(0, 0.05, -0.32); body.add(drv);
      if (typeof rigState === 'function') rigState(drv, 'sit');
    } catch (e) { drv = null; }
  }
  root.traverse(o => { if (o.isMesh && o !== sh) { o.castShadow = !lite; } });
  root.userData.kart = { body, wheels, wheel, drv, col, roll: 0, spinA: 0 };
  return root;
}
// pose the kart each frame: steering, wheel spin, body roll and pitch, a little engine shake
function ktPose(k, steer, v, dt, lean, pitch) {
  const u = k.userData.kart; if (!u) return;
  u.spinA += v * dt; for (const w of u.wheels) { w.spin.rotation.x = u.spinA / w.r; if (w.front) w.hub.rotation.y = steer * 0.42; }
  u.wheel.rotation.z = -steer * 1.4;
  u.body.rotation.z += ((lean || 0) - u.body.rotation.z) * Math.min(1, dt * 8);
  u.body.rotation.x += ((pitch || 0) - u.body.rotation.x) * Math.min(1, dt * 6);
  u.body.position.y = Math.abs(v) > 0.3 ? Math.sin(performance.now() * 0.09) * 0.006 : Math.sin(performance.now() * 0.05) * 0.003;
  if (u.drv && u.drv.userData.rig) { const r = u.drv.userData.rig; if (r.arms) { const a = steer * 0.35; r.arms[0].sh.rotation.z = -0.15 - a; r.arms[1].sh.rotation.z = 0.15 - a; } }
}

/* ---------------- the venue ---------------- */
function ktBuild() {
  const S = new THREE.Scene(), TR = KTR.TR, W = KTR.W, N = TR.N;
  S.background = new THREE.Color(0x9fc6ea); S.fog = new THREE.Fog(0xc8dcef, 180, 520);
  const K = { scene: S, on: false, karts: new Map(), bots: [], dyn: [], lights: null };
  // light: warm low sun + sky fill
  const hemi = new THREE.HemisphereLight(0xdcecff, 0x5b6b3a, 1.15); S.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.6); sun.position.set(-80, 120, 60); S.add(sun, sun.target);
  if (!lite) { sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = c.bottom = -45; c.right = c.top = 45; c.near = 20; c.far = 320; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; }
  K.sun = sun;
  // sky dome with a soft gradient and a sun glow
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: canvasTex(64, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f6fbf'); gr.addColorStop(0.35, '#6aa6e0'); gr.addColorStop(0.5, '#cfe2f2'); gr.addColorStop(0.52, '#e9e1cf'); gr.addColorStop(1, '#a9b48a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }));
  S.add(sky);
  // far desert mountains and the city skyline on a ring
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(480, 480, 120, 64, 1, true), new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, fog: false, depthWrite: false, map: canvasTex(4096, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // mountains
    for (const [col, amp, base, f] of [['#b7a7b8', 70, 150, 0.0021], ['#9c8a92', 55, 175, 0.0037], ['#7d7067', 34, 205, 0.006]]) {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, base - Math.abs(Math.sin(x * f) * amp + Math.sin(x * f * 2.7 + 1) * amp * 0.35)); g.lineTo(w, h); g.fill(); }
    // a city: towers on one side (the Strip)
    for (let i = 0; i < 70; i++) { const x = 2500 + i * 14 + Math.random() * 6, bw = 8 + Math.random() * 14, bh = 30 + Math.random() * 90 * (1 - Math.abs(i - 35) / 45); g.fillStyle = i % 3 ? '#8a90a6' : '#9aa2b8'; g.fillRect(x, 215 - bh, bw, bh); }
    g.fillStyle = '#6f7a4d'; g.fillRect(0, 214, w, h - 214);
  }) }));
  ring.position.y = 40; S.add(ring);
  // ground: mown grass stripes
  const grassT = canvasTex(512, 512, (g, w, h) => { for (let y = 0; y < h; y += 64) { g.fillStyle = (y / 64) % 2 ? '#5c8c39' : '#67983f'; g.fillRect(0, y, w, 64); } for (let i = 0; i < 6000; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '30,50,10' : '170,200,110') + ',' + Math.random() * 0.18 + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 3); } }, [60, 60]);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: grassT, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = !lite; S.add(ground);
  // the tarmac: a ribbon with the length along v
  const asphaltT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3b3e44'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const c = Math.random() < 0.5 ? 20 : 120; g.fillStyle = 'rgba(' + c + ',' + c + ',' + c + ',' + Math.random() * 0.25 + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(6, 0, 7, h); g.fillRect(w - 13, 0, 7, h);   // white edge lines
    g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(w * 0.3, 0, w * 0.4, h); });   // the darker racing line
  asphaltT.wrapS = asphaltT.wrapT = THREE.RepeatWrapping;
  const strip = (off0, off1, y, mat, vScale) => {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) { const k = i % N, lx = TR.TZ[k], lz = -TR.TX[k]; for (const [o, u] of [[off0, 0], [off1, 1]]) { pos.push(TR.X[k] + lx * o, y, TR.Z[k] + lz * o); uv.push(u, i * TR.ds * vScale); } if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    mat.side = THREE.DoubleSide; const o = new THREE.Mesh(geo, mat); o.receiveShadow = !lite; S.add(o); return o;
  };
  // (the left edge is +offset: ribbons run from left (+) to right (-) so their faces point up)
  strip(W / 2, -W / 2, 0.02, new THREE.MeshStandardMaterial({ map: asphaltT, roughness: 0.88 }), 1 / 14);
  // kerbs: red / white on both edges
  const kerbT = canvasTex(32, 128, (g, w, h) => { g.fillStyle = '#d6262b'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#f5f5f5'; g.fillRect(0, h / 2, w, h / 2); }); kerbT.wrapS = kerbT.wrapT = THREE.RepeatWrapping;
  const kerbM = new THREE.MeshStandardMaterial({ map: kerbT, roughness: 0.6 });
  strip(W / 2 + 1.1, W / 2, 0.04, kerbM, 1 / 3); strip(-W / 2, -W / 2 - 1.1, 0.04, kerbM, 1 / 3);
  // a gravel band just outside the kerbs
  const gravT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c9b48b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '90,70,40' : '255,245,220') + ',' + Math.random() * 0.35 + ')'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }); gravT.wrapS = gravT.wrapT = THREE.RepeatWrapping;
  const gravM = new THREE.MeshStandardMaterial({ map: gravT, roughness: 1 });
  for (let i = 0; i < N; i += 1) {} // (kept simple: gravel only where the corners are tight, below)
  // tyre wall / concrete barrier along the outside of the run-off on both sides, with sponsor boards
  const WB = W / 2 + KTR.RUNOFF;
  const wallT = canvasTex(1024, 64, (g, w, h) => { const words = ['FELT SPEEDWAY', 'BLAST OFF', 'GRAND WHEEL', 'FELT BANK', 'CHESS LOUNGE', 'HIGH LIMIT']; for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#0c2340' : '#b3121a'; g.fillRect(i * w / 6, 0, w / 6, h); g.fillStyle = '#fff'; g.font = '900 26px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(words[i], i * w / 6 + w / 12, h / 2 + 1); } });
  wallT.wrapS = THREE.RepeatWrapping;
  const wall = (side) => {
    const pos = [], uv = [], idx = [], o = side * WB, H = 0.95;
    for (let i = 0; i <= N; i++) { const k = i % N, lx = TR.TZ[k], lz = -TR.TX[k], x = TR.X[k] + lx * o, z = TR.Z[k] + lz * o; pos.push(x, 0, z, x, H, z); uv.push(i * TR.ds / 60, 0, i * TR.ds / 60, 1); if (i < N) { const a = i * 2; if (side > 0) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.55, side: THREE.DoubleSide })); mesh.castShadow = !lite; mesh.receiveShadow = !lite; S.add(mesh);
    // a white cap on top
    const cpos = []; const cidx = [];
    for (let i = 0; i <= N; i++) { const k = i % N, lx = TR.TZ[k], lz = -TR.TX[k]; for (const d of [-0.2, 0.2]) cpos.push(TR.X[k] + lx * (o + d), H, TR.Z[k] + lz * (o + d)); if (i < N) { const a = i * 2; cidx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cpos, 3)); cg.setIndex(cidx); cg.computeVertexNormals();
    S.add(new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5, side: THREE.DoubleSide })));
  };
  wall(1); wall(-1);
  // tyre stacks and gravel traps on the outside of the tight corners
  const tyreG = new THREE.TorusGeometry(0.36, 0.17, 8, 14); tyreG.rotateX(Math.PI / 2);
  const tyrePts = [];
  for (let i = 0; i < N; i += 2) { const k = TR.K[i]; if (Math.abs(k) < 0.03) continue; const side = k > 0 ? -1 : 1, lx = TR.TZ[i], lz = -TR.TX[i], o = side * (WB - 0.6); tyrePts.push([TR.X[i] + lx * o, TR.Z[i] + lz * o]); }
  const tyres = new THREE.InstancedMesh(tyreG, new THREE.MeshStandardMaterial({ color: 0x18191c, roughness: 0.9 }), tyrePts.length * 3);
  const mt = new THREE.Matrix4(); let ti = 0; for (const [x, z] of tyrePts) for (let h = 0; h < 3; h++) { mt.makeTranslation(x, 0.17 + h * 0.32, z); tyres.setMatrixAt(ti++, mt); }
  tyres.castShadow = !lite; S.add(tyres);
  // gravel traps: the outside of every tight corner
  for (const side of [1, -1]) {
    const pos = [], idx = []; let n = 0;
    for (let i = 0; i <= N; i++) { const k = i % N, c = TR.K[k], use = Math.abs(c) > 0.025 && (c > 0 ? -1 : 1) === side, lx = TR.TZ[k], lz = -TR.TX[k];
      const o0 = side * (W / 2 + 1.1), o1 = side * (use ? WB - 1.2 : W / 2 + 1.1); pos.push(TR.X[k] + lx * o0, 0.025, TR.Z[k] + lz * o0, TR.X[k] + lx * o1, 0.025, TR.Z[k] + lz * o1); if (i < N) { const a = i * 2; if (side > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } n++; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const uv = []; for (let i = 0; i < pos.length / 3; i++) uv.push(pos[i * 3] / 6, pos[i * 3 + 2] / 6); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const g = new THREE.Mesh(geo, gravM); g.receiveShadow = !lite; S.add(g);
  }
  // start / finish: checkered line, painted grid boxes, the gantry with the start lights
  const at0 = KTR.at(0, 0), h0 = at0.h;
  const chk = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.6), new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasTex(256, 32, (g, w, h) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#f4f4f4'; g.fillRect(x * 16, y * 16, 16, 16); } }) }));
  chk.rotation.set(-Math.PI / 2, 0, h0 + Math.PI / 2); chk.position.set(at0.x, 0.035, at0.z); S.add(chk);
  const boxM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  for (let k = 0; k < KTR.RACE.MAX_KARTS; k++) { const g = KTR.gridSlot(k), p = KTR.at(g.s, g.off), b = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.18), boxM); b.rotation.set(-Math.PI / 2, 0, p.h + Math.PI / 2); const f = KTR.at(g.s + 1.4, g.off); b.position.set(f.x, 0.04, f.z); S.add(b);
    for (const sx of [-1, 1]) { const s2 = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 1.0), boxM); const q = KTR.at(g.s + 0.9, g.off + sx); s2.rotation.set(-Math.PI / 2, 0, p.h); s2.position.set(q.x, 0.04, q.z); S.add(s2); } }
  const gantry = new THREE.Group(); gantry.position.set(at0.x, 0, at0.z); gantry.rotation.y = h0; S.add(gantry);
  const steel = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.4, metalness: 0.7 });
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6.4, 0.5), steel); p.position.set(sx * (W / 2 + 1.6), 3.2, 0); gantry.add(p); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(W + 3.7, 1.2, 0.6), steel); beam.position.y = 6.2; gantry.add(beam);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(W + 3.5, 1.0), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 72, (g, w, h) => { g.fillStyle = '#0d1320'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd24a'; g.font = '900 46px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FELT SPEEDWAY  ·  START / FINISH', w / 2, h / 2 + 2); }) }));
  banner.position.set(0, 6.2, -0.31); banner.rotation.y = Math.PI; gantry.add(banner);
  // five pairs of start lights facing the grid
  const lampOff = new THREE.MeshStandardMaterial({ color: 0x2a0606, roughness: 0.3 }), lampRed = new THREE.MeshBasicMaterial({ color: 0xff2a1a, toneMapped: false }), lampGreen = new THREE.MeshBasicMaterial({ color: 0x2bff6a, toneMapped: false });
  K.lamps = [];
  for (let i = 0; i < 5; i++) { const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.1, 0.3), steel); box.position.set((i - 2) * 0.85, 4.95, -0.2); gantry.add(box); const pair = []; for (const y of [5.18, 4.72]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.17, 18), lampOff); l.position.set((i - 2) * 0.85, y, -0.36); l.rotation.y = Math.PI; gantry.add(l); pair.push(l); } K.lamps.push(pair); }
  K.lampMats = { off: lampOff, red: lampRed, green: lampGreen };
  // grandstand on the outside of the front straight
  const gs = new THREE.Group(); S.add(gs);
  const standAt = KTR.at(20, -(WB + 2)), sh = standAt.h; gs.position.set(standAt.x, 0, standAt.z); gs.rotation.y = sh - Math.PI / 2;   // local +z points away from the track
  const conc = new THREE.MeshStandardMaterial({ color: 0xbfc3c9, roughness: 0.8 }), seatCols = [0xb3121a, 0x0c2340, 0xe9bd55];
  for (let r = 0; r < 9; r++) { const st = new THREE.Mesh(new THREE.BoxGeometry(70, 0.6, 1.3), conc); st.position.set(0, 0.3 + r * 0.6, 1.2 + r * 1.3); st.receiveShadow = !lite; st.castShadow = !lite; gs.add(st); }
  const back = new THREE.Mesh(new THREE.BoxGeometry(70, 7, 0.4), conc); back.position.set(0, 3.5, 13.4); gs.add(back);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(72, 0.3, 14), new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.4, metalness: 0.2 })); roof.position.set(0, 9.2, 7.2); roof.rotation.x = -0.06; roof.castShadow = !lite; gs.add(roof);
  for (let i = -3; i <= 3; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 9.2, 8), steel); c.position.set(i * 11, 4.6, 13.2); gs.add(c); }
  const fascia = new THREE.Mesh(new THREE.PlaneGeometry(72, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(2048, 36, (g, w, h) => { g.fillStyle = '#0c2340'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd24a'; g.font = '800 26px Inter, Arial'; g.textBaseline = 'middle'; for (let x = 10; x < w; x += 340) g.fillText('FELT SPEEDWAY  ★', x, h / 2 + 1); }) }));
  fascia.position.set(0, 9.0, 0.2); fascia.rotation.y = Math.PI; gs.add(fascia);
  // the crowd: little instanced fans in the stands who bob about
  const fanG = new THREE.CapsuleGeometry(0.22, 0.35, 3, 8), fanN = lite ? 260 : 520;
  const fans = new THREE.InstancedMesh(fanG, new THREE.MeshStandardMaterial({ roughness: 0.7 }), fanN); const fc = new THREE.Color(); const fanBase = [];
  for (let i = 0; i < fanN; i++) { const r = i % 9, x = -33 + Math.random() * 66; fanBase.push([x, 0.9 + r * 0.6 + 0.35, 1.2 + r * 1.3, Math.random() * 6]); fc.setHSL(Math.random(), 0.6, 0.35 + Math.random() * 0.3); fans.setColorAt(i, fc); }
  gs.add(fans); K.fans = { m: fans, base: fanBase, mt: new THREE.Matrix4() };
  // the pit building on the inside of the straight, with garages and the timing tower
  const pitAt = KTR.at(-28, WB + 10), pb = new THREE.Group(); pb.position.set(pitAt.x, 0, pitAt.z); pb.rotation.y = pitAt.h + Math.PI / 2; S.add(pb);
  const wallW = new THREE.MeshStandardMaterial({ color: 0xeef0f3, roughness: 0.6 }), glass = new THREE.MeshPhysicalMaterial({ color: 0x1d2a3a, roughness: 0.08, metalness: 0.2, clearcoat: 1 });
  const bld = new THREE.Mesh(new THREE.BoxGeometry(46, 5.5, 10), wallW); bld.position.set(0, 2.75, 5); bld.castShadow = bld.receiveShadow = !lite; pb.add(bld);
  const top2 = new THREE.Mesh(new THREE.BoxGeometry(46, 3, 8), glass); top2.position.set(0, 7, 5.5); pb.add(top2);
  for (let i = 0; i < 6; i++) { const door = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.5 })); door.position.set(-18.5 + i * 7.4, 2.1, -0.02); door.rotation.y = Math.PI; pb.add(door);
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.7), new THREE.MeshBasicMaterial({ map: canvasTex(512, 64, (g, w, h) => { g.fillStyle = KTR.RACE.COLORS[i]; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 34px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GARAGE ' + (i + 1), w / 2, h / 2 + 2); }) })); nm.position.set(-18.5 + i * 7.4, 4.6, -0.03); nm.rotation.y = Math.PI; pb.add(nm); }
  K.pit = pb;
  // timing tower: live order during a race (a canvas the race paints)
  K.tower = ktCanvas(256, 640);
  const tw = new THREE.Group(), twAt = KTR.at(6, WB + 3); tw.position.set(twAt.x, 0, twAt.z); tw.rotation.y = twAt.h + Math.PI / 2; S.add(tw);
  const tpost = new THREE.Mesh(new THREE.BoxGeometry(2.6, 13, 1.2), steel); tpost.position.y = 6.5; tw.add(tpost);
  const tface = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 6), new THREE.MeshBasicMaterial({ map: K.tower.tex, toneMapped: false })); tface.position.set(0, 9.4, -0.62); tface.rotation.y = Math.PI; tw.add(tface);
  // lap record board by the garages
  K.board = ktCanvas(1024, 512);
  const bdAt = KTR.at(-62, WB + 4), bdG = new THREE.Group(); bdG.position.set(bdAt.x, 0, bdAt.z); bdG.rotation.y = bdAt.h + Math.PI / 2; S.add(bdG);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7, 0.4), steel); p.position.set(sx * 5.6, 3.5, 0); bdG.add(p); }
  const bface = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), new THREE.MeshBasicMaterial({ map: K.board.tex, toneMapped: false })); bface.position.set(0, 5.2, -0.25); bface.rotation.y = Math.PI; bdG.add(bface);
  // trees and light towers around the site
  const trunkG = new THREE.CylinderGeometry(0.22, 0.3, 2.4, 6), crownG = new THREE.ConeGeometry(2.2, 6, 8);
  const trees = []; for (let i = 0; i < 260; i++) { const a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 190, x = Math.cos(a) * r, z = Math.sin(a) * r; const n = KTR.nearest(x, z); if (n.d < WB + 8) continue; if (Math.abs(x - pitAt.x) < 32 && Math.abs(z - pitAt.z) < 22) continue; trees.push([x, z, 0.7 + Math.random() * 0.8]); }
  // a few inside the infield too
  for (const [x, z] of [[-40, 5], [-55, -5], [20, 10], [35, 15], [60, 20], [70, 0], [-75, 0], [-30, -10], [5, -40], [20, -50]]) { if (KTR.nearest(x, z).d > WB + 4) trees.push([x, z, 0.9]); }
  const trunks = new THREE.InstancedMesh(trunkG, new THREE.MeshStandardMaterial({ color: 0x5a3d22, roughness: 0.9 }), trees.length), crowns = new THREE.InstancedMesh(crownG, new THREE.MeshStandardMaterial({ color: 0x2f5a2a, roughness: 0.85 }), trees.length);
  trees.forEach(([x, z, s], i) => { mt.compose(new THREE.Vector3(x, 1.2 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); trunks.setMatrixAt(i, mt); mt.compose(new THREE.Vector3(x, 5 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); crowns.setMatrixAt(i, mt); fc.setHSL(0.27 + Math.random() * 0.08, 0.45, 0.22 + Math.random() * 0.1); crowns.setColorAt(i, fc); });
  crowns.castShadow = !lite; S.add(trunks, crowns);
  // the doors back to the casino: a glass pavilion behind the garages
  const back2 = KTR.at(-28, WB + 26); K.exitAt = back2;
  // corner name boards
  for (const [s, name] of [[70, 'TURN 1 · THE SWEEPER'], [235, 'THE CHICANE'], [330, 'THE HAIRPIN'], [430, 'THE ESSES'], [540, 'THE LONG LEFT']]) {
    const p = KTR.at(s, -(WB + 1.5)); const sg = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(512, 88, (g, w, h) => { g.fillStyle = '#0d1320'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd24a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#fff'; g.font = '900 38px Inter, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, h / 2 + 2); }), side: THREE.DoubleSide }));
    sg.position.set(p.x, 2.2, p.z); sg.rotation.y = p.h + Math.PI / 2; S.add(sg);
  }
  K.parked = [];
  return K;
}

/* ---------------- tyre smoke and dust ---------------- */
function ktPuffs() {
  if (KT3.puffs) return KT3.puffs;
  const tex = canvasTex(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const list = []; for (let i = 0; i < (lite ? 24 : 48); i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; KT3.scene.add(sp); list.push({ sp, life: 0 }); }
  return (KT3.puffs = { list, i: 0 });
}
function ktPuff(x, z, col, size) { const P = ktPuffs(), p = P.list[P.i++ % P.list.length]; p.sp.position.set(x, 0.3, z); p.sp.material.color.set(col); p.sp.visible = true; p.life = 1; p.size = size || 1; p.vy = 0.6 + Math.random() * 0.5; }
function ktPuffStep(dt) { if (!KT3.puffs) return; for (const p of KT3.puffs.list) { if (p.life <= 0) continue; p.life -= dt * 0.9; p.sp.position.y += p.vy * dt; const s = p.size * (0.6 + (1 - p.life) * 2.2); p.sp.scale.set(s, s, s); p.sp.material.opacity = Math.max(0, p.life) * 0.5; if (p.life <= 0) p.sp.visible = false; } }

/* ---------------- painting the boards ---------------- */
function ktPaintBoard(top, me) {
  if (!KT3) return; const { c, cv, tex } = KT3.board, W = cv.width, H = cv.height;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#101a2e'); g.addColorStop(1, '#05080f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#ffd24a'; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12);
  c.fillStyle = '#ffd24a'; c.font = '900 50px Inter, Arial'; c.textAlign = 'center'; c.fillText('LAP RECORDS', W / 2, 64);
  c.font = '700 22px Inter, Arial'; c.fillStyle = '#9fb3d1'; c.fillText('FELT SPEEDWAY · 612 m · fastest lap per driver', W / 2, 96);
  c.textAlign = 'left'; c.font = '800 32px Inter, Arial';
  (top || []).slice(0, 8).forEach((r, i) => { const y = 148 + i * 44; c.fillStyle = i === 0 ? '#ffd24a' : '#fff'; c.fillText((i + 1) + '.', 60, y); c.fillText(String(r.name).slice(0, 18), 120, y); c.textAlign = 'right'; c.fillText(ktFmt(r.ms), W - 60, y); c.textAlign = 'left'; });
  if (!top || !top.length) { c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText('No laps yet. Set the first record!', W / 2, 260); }
  tex.needsUpdate = true;
}
function ktPaintTower(rows) {
  if (!KT3) return; const { c, cv, tex } = KT3.tower, W = cv.width, H = cv.height;
  c.fillStyle = '#05080f'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffd24a'; c.font = '900 30px Inter, Arial'; c.textAlign = 'center'; c.fillText('FELT', W / 2, 40);
  c.font = '800 26px Inter, Arial'; c.textAlign = 'left';
  (rows || []).slice(0, 8).forEach((r, i) => { const y = 92 + i * 66; c.fillStyle = '#1a2233'; c.fillRect(10, y - 34, W - 20, 54); c.fillStyle = r.color || '#888'; c.fillRect(10, y - 34, 10, 54); c.fillStyle = '#fff'; c.fillText(String(i + 1), 30, y + 2); c.fillText(String(r.name).split(' ')[0].slice(0, 10).toUpperCase(), 70, y + 2); });
  tex.needsUpdate = true;
}

/* ---------------- sound: a small synth engine ---------------- */
const KTA = { ctx: null, eng: null, sq: null };
function ktSoundOn() {
  try { if (typeof PREF !== 'undefined' && PREF && PREF.mute) return false; } catch (e) {}
  if (KTA.ctx) return true;
  try {
    const a = KTA.ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o1 = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(a.destination); o1.start(); o2.start(); KTA.eng = { o1, o2, f, g };
    // tyre squeal: filtered noise
    const n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; n.loop = true;
    const bp = a.createBiquadFilter(), sg = a.createGain(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 6; sg.gain.value = 0; n.connect(bp); bp.connect(sg); sg.connect(a.destination); n.start(); KTA.sq = sg;
    return true;
  } catch (e) { return false; }
}
function ktSound(v, thr, slide) {
  if (!KTA.ctx || !KTA.eng) return; const a = KTA.ctx, t = a.currentTime, e = KTA.eng;
  const rpm = 0.25 + Math.min(1, Math.abs(v) / KTR.KART.VTOP) * 0.75, f = 55 + rpm * 120;
  e.o1.frequency.setTargetAtTime(f, t, 0.05); e.o2.frequency.setTargetAtTime(f * 0.5, t, 0.05); e.f.frequency.setTargetAtTime(500 + rpm * 1500 + thr * 400, t, 0.08);
  e.g.gain.setTargetAtTime(KT3 && KT3.on ? 0.035 + thr * 0.03 : 0, t, 0.1);
  KTA.sq.gain.setTargetAtTime(KT3 && KT3.on ? Math.min(0.05, slide * 0.012) : 0, t, 0.06);
}
function ktBeep(f, d) { if (!KTA.ctx) return; const a = KTA.ctx, t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.02); }
function ktThud() { if (!KTA.ctx) return; const a = KTA.ctx, t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.2); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + 0.3); }

/* ---------------- driving ---------------- */
const KTK = {};   // pressed keys while at the speedway
function ktInput() {
  const t = KTK, s = KT3.touch || {};
  if (KT3.auto && KT3.drive) {   // tests: a driver that follows the ideal line at a share of its speed
    const c = KT3.drive.car, f = KT3.auto, look = 6 + Math.abs(c.v) * 0.35, p = KTR.at(c.sTot + look, KTR.botLine(c.sTot + look, 0));
    let dh = Math.atan2(p.x - c.x, p.z - c.z) - c.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    const caps = KTR.capsFor(Math.min(1, f)), i1 = Math.floor((((c.sTot + c.v * 0.6) % KTR.TR.L) + KTR.TR.L) % KTR.TR.L / KTR.TR.ds) % KTR.TR.N, want = Math.min(caps[c.i], caps[i1]);
    return { thr: c.v < want ? 1 : 0, brk: c.v > want + 1.5 ? 1 : 0, st: Math.max(-1, Math.min(1, dh * 2.6)), drift: false };
  }
  const thr = (t.w || t.arrowup || s.gas) ? 1 : 0, brk = (t.s || t.arrowdown || s.brake) ? 1 : 0;
  const st = ((t.a || t.arrowleft || s.left) ? 1 : 0) - ((t.d || t.arrowright || s.right) ? 1 : 0);
  return { thr, brk, st, drift: !!(t[' '] || t.shift || s.drift) };
}
function ktNewCar(slot) {
  const g = KTR.gridSlot(slot || 0), p = KTR.at(g.s, g.off);
  return { x: p.x, z: p.z, h: p.h, vx: 0, vz: 0, v: 0, steer: 0, i: p.i, sTot: g.s, n: 0, lapBase: 0, slide: 0, grass: false, wrong: 0, slip: 0, hit: 0, lean: 0, pitch: 0 };
}
// one physics step for my kart
function ktStep(c, inp, dt, others, frozen) {
  const KA = KTR.KART, fx = Math.sin(c.h), fz = Math.cos(c.h);
  let vf = c.vx * fx + c.vz * fz, vl = c.vx * fz - c.vz * fx;   // forward and sideways (right) speed
  const n = KTR.nearest(c.x, c.z, c.i, 24); c.i = n.i;
  const onTrack = Math.abs(n.lat) <= KTR.W / 2 + 1.1; c.grass = !onTrack;
  // slipstream: tucked in behind a kart ahead
  let slip = 0; for (const o of others) { const dx = o.x - c.x, dz = o.z - c.z, ahead = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (ahead > 2 && ahead < 16 && side < 1.8) slip = Math.max(slip, 1 - ahead / 16); }
  c.slip += (slip - c.slip) * Math.min(1, dt * 3);
  const top = onTrack ? KA.VTOP * (1 + KA.SLIP_BONUS * c.slip) : KA.GRASS_TOP;
  if (frozen) { inp = { thr: 0, brk: 1, st: inp.st, drift: false }; }
  // longitudinal
  if (inp.thr && vf >= -0.5) vf += (vf > top ? -(vf - top) * KA.GRASS_DRAG : KTR.accelAt(Math.max(0, vf), top)) * dt;
  else if (inp.brk) { if (vf > 0.4) vf -= KA.BRAKE * dt; else vf = Math.max(-KA.REV_TOP, vf - 6 * dt); }
  else { vf -= Math.sign(vf) * Math.min(Math.abs(vf), (KA.DRAG + 0.004 * vf * vf) * dt * 2); }
  if (!onTrack && Math.abs(vf) > top) vf -= Math.sign(vf) * (Math.abs(vf) - top) * KA.GRASS_DRAG * dt;
  if (frozen) vf = 0;
  // steering eases toward the stick; faster karts can't turn as sharp (tyre grip)
  c.steer += (inp.st - c.steer) * Math.min(1, dt * (inp.st ? 7 : 10));
  const drifting = inp.drift && Math.abs(vf) > 8 && Math.abs(inp.st) > 0.1;
  const lim = drifting ? KA.ALAT_DRIFT * 1.75 : (onTrack ? KA.ALAT : KA.ALAT * 0.6);
  const yawMax = Math.min(KA.YAW_MAX, lim / Math.max(2, Math.abs(vf)));
  const lowSpeed = Math.min(1, Math.abs(vf) / 3);
  c.h += c.steer * yawMax * lowSpeed * Math.sign(vf || 1) * dt;
  // sideways grip: the tyres pull the velocity back in line (much less while drifting)
  const grip = drifting ? 2.4 : onTrack ? 14 : 6;
  vl *= Math.exp(-grip * dt);
  if (drifting) vf -= vf * 0.12 * dt;   // scrubbing speed in a slide
  c.slide = Math.abs(vl) + (drifting ? 1.5 : 0);
  // back to world velocity with the new heading
  const nfx = Math.sin(c.h), nfz = Math.cos(c.h);
  c.vx = nfx * vf + nfz * vl; c.vz = nfz * vf - nfx * vl;
  c.x += c.vx * dt; c.z += c.vz * dt; c.v = vf;
  // the tyre walls
  const n2 = KTR.nearest(c.x, c.z, c.i, 12), WB = KTR.W / 2 + KTR.RUNOFF - 0.95;
  if (Math.abs(n2.lat) > WB) {
    const i = n2.i, lx = KTR.TR.TZ[i], lz = -KTR.TR.TX[i], side = Math.sign(n2.lat), over = Math.abs(n2.lat) - WB;
    c.x -= lx * side * over; c.z -= lz * side * over;
    const into = (c.vx * lx + c.vz * lz) * side;
    if (into > 0) { c.vx -= lx * side * into * 1.5; c.vz -= lz * side * into * 1.5; c.vx *= 0.82; c.vz *= 0.82; if (into > 3) { c.hit = 1; ktThud(); } }
  }
  // other karts: push me out of them
  for (const o of others) { const dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz), m = KA.R * 2; if (d < m && d > 1e-3) { const k = (m - d); c.x += dx / d * k; c.z += dz / d * k; const vin = (c.vx * dx + c.vz * dz) / d; if (vin < 0) { c.vx -= dx / d * vin * 1.3; c.vz -= dz / d * vin * 1.3; if (vin < -3) { c.hit = 0.6; ktThud(); } } } }
  // progress along the track
  const n3 = KTR.nearest(c.x, c.z, c.i, 12); let di = n3.i - c.i; if (di > KTR.TR.N / 2) di -= KTR.TR.N; if (di < -KTR.TR.N / 2) di += KTR.TR.N; c.sTot += di * KTR.TR.ds; c.i = n3.i; c.lat = n3.lat;
  // going the wrong way?
  const tdir = KTR.TR.TX[c.i] * Math.sin(c.h) + KTR.TR.TZ[c.i] * Math.cos(c.h);
  c.wrong = tdir < -0.3 && vf > 2 ? c.wrong + dt : Math.max(0, c.wrong - dt * 2);
  // body roll into corners and pitch under braking / throttle
  c.lean = -c.steer * Math.min(1, Math.abs(vf) / 20) * 0.07 + (drifting ? -Math.sign(c.steer) * 0.03 : 0);
  c.pitch = inp.brk && vf > 2 ? 0.035 : inp.thr ? -0.02 : 0;
}
// the checkpoint the car must reach next (distance from the start of lap 0)
function ktCpTarget(n) { const L = KTR.TR.L, k = n % KTR.CP_N; return Math.floor(n / KTR.CP_N) * L + KTR.TR.cps[k] * KTR.TR.ds; }

/* ---------------- entering / leaving ---------------- */
const KT_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'shift', 'r', 'c', 'escape'];
function ktKey(e) {
  if (!KT3 || !KT3.on) return;
  const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable)) return;
  const k = (e.key || '').toLowerCase(); if (!KT_KEYS.includes(k)) return;
  const down = e.type === 'keydown'; KTK[k] = down;
  if (down && !e.repeat && KT3.drive) {
    if (k === 'c') { KT3.camMode = (KT3.camMode + 1) % 3; }
    if (k === 'r') ktReset();
  }
  if (down && k === 'escape' && window.KTUI && window.KTUI.esc) window.KTUI.esc();
  e.preventDefault(); e.stopImmediatePropagation();
}
function ktBlockPointer(e) { if (KT3 && KT3.on && R && e.target === R.domElement) { e.stopImmediatePropagation(); if (KT3.drive && !KT3.orbit) return; } }
addEventListener('keydown', ktKey, true); addEventListener('keyup', ktKey, true);
addEventListener('pointerdown', ktBlockPointer, true);
addEventListener('blur', () => { for (const k in KTK) KTK[k] = false; });
// drag on the screen to look around the venue when not driving
let ktDrag = null;
addEventListener('pointerdown', e => { if (KT3 && KT3.on && R && e.target === R.domElement && !KT3.drive) ktDrag = { x: e.clientX, y: e.clientY, a: KT3.orbitA }; }, true);
addEventListener('pointermove', e => { if (ktDrag && KT3) { KT3.orbitA = ktDrag.a - (e.clientX - ktDrag.x) * 0.006; } });
addEventListener('pointerup', () => { ktDrag = null; });

function ktEnter() {
  if (!KTR || !R) return false;
  if (!KT3) { KT3 = ktBuild(); KT3.camMode = 0; KT3.orbitA = 0; KT3.ghostRec = KT_GHOST; }
  KT3.on = true; KT3.drive = null; KT3.t0 = performance.now(); KT3.freeze = false;
  try { if (typeof unlockMouse === 'function') unlockMouse(); } catch (e) {}
  if (roam) endRoam(); camAnim = null; camHeld = true;
  cam.fov = 55; cam.near = 0.2; cam.far = 1300; cam.updateProjectionMatrix();
  ktSoundOn();
  ktParkHome();
  return true;
}
function ktExit() {
  if (!KT3) return; KT3.on = false; KT3.drive = null; KT3.watch = null; KT3.race = null; for (const k in KTK) KTK[k] = false;
  ktClearKarts(); ktSound(0, 0, 0);
  cam.near = 0.25; cam.far = 260; cam.updateProjectionMatrix();
  camHeld = false;
  // back through the doors onto the casino floor
  const d = KT_DOOR, sd = Math.sign(Math.sin(d.ry)) || 1; if (me) { mePos.set(d.x + 2.2 * sd, 0, d.z); me.position.set(mePos.x, 0, mePos.z); meY = 0; roamYaw = -sd * Math.PI / 2; }
  if (typeof startRoam === 'function') { roam = null; startRoam(); }
}
// karts parked in front of the garages while you browse the menus
function ktParkHome() {
  ktClearKarts();
  const look = me && me.userData.look ? me.userData.look : null;
  KT3.mine = ktKart(KTR.RACE.COLORS[0], look, 7, 'me'); const p = KTR.at(-34, KTR.W / 2 + KTR.RUNOFF + 4.5); KT3.mine.position.set(p.x, 0, p.z); KT3.mine.rotation.y = p.h + 0.5; KT3.scene.add(KT3.mine);
  KT3.parked = []; for (let i = 1; i < 5; i++) { const q = KTR.at(-34 + i * 5.5, KTR.W / 2 + KTR.RUNOFF + 4.5), k = ktKart(KTR.RACE.COLORS[i], null, 10 + i, 'park' + i); k.position.set(q.x, 0, q.z); k.rotation.y = q.h + 0.5; KT3.scene.add(k); KT3.parked.push(k); if (k.userData.kart.drv) k.userData.kart.drv.visible = false; }
  KT3.homeAt = p;
}
function ktClearKarts() {
  if (!KT3) return;
  const rm = o => { if (o && o.parent) o.parent.remove(o); };
  rm(KT3.mine); KT3.mine = null; if (KT3.puffs) for (const p of KT3.puffs.list) { p.life = 0; p.sp.visible = false; } (KT3.parked || []).forEach(rm); KT3.parked = [];
  for (const [, e] of KT3.karts) rm(e.obj); KT3.karts.clear();
  for (const b of KT3.bots) rm(b.obj); KT3.bots = [];
  if (KT3.ghost) KT3.ghost.visible = false;
}
// the race: grid up my kart, the bots and the other players
function ktRace(st, myPid, look) {
  if (!KT3) return;
  const fresh = !KT3.race || KT3.race.id !== st.id;
  KT3.race = st;
  KT3.watch = null;
  if (fresh || !KT3.drive) {
    ktClearKarts();
    const meM = st.members.find(m => m.pid === myPid), slot = meM ? meM.slot : 0;
    KT3.mine = ktKart(meM ? meM.color : KTR.RACE.COLORS[0], look || (me && me.userData.look) || null, slot + 1, 'me'); KT3.scene.add(KT3.mine);
    KT3.drive = { car: ktNewCar(slot), slot, start: st.t0, done: null, sent: 0, laps: st.laps, lapT0: 0, cur: 0, best: 0, lastLap: 0, tt: st.mode === 'tt', msg: null, msgT: 0 };
    KT3.camMode = KT3.camMode || 0; KT3.cam = null;
    for (const b of st.botList || []) {
      const obj = ktKart(b.color, null, b.slot + 1, b.name); KT3.scene.add(obj);
      const g = KTR.gridSlot(b.slot); const sim = KTR.simDrive(b.fac, st.laps, g.s, b.react);
      KT3.bots.push({ b, obj, D: sim.D, fin: sim.t, lane0: g.off, s: g.s, lastS: g.s });
    }
  }
  // the other real players
  for (const m of st.members) {
    if (m.pid === myPid) continue;
    let e = KT3.karts.get(m.pid);
    if (!e) { const obj = ktKart(m.color, m.look, m.slot + 1, m.pid); const g = KTR.gridSlot(m.slot), p = KTR.at(g.s, g.off); obj.position.set(p.x, 0, p.z); obj.rotation.y = p.h; KT3.scene.add(obj); e = { obj, buf: [], name: m.name, x: p.x, z: p.z, h: p.h, v: 0, st: 0 }; KT3.karts.set(m.pid, e); }
    e.m = m;
  }
  for (const [pid, e] of KT3.karts) if (!st.members.some(m => m.pid === pid)) { if (e.obj.parent) e.obj.parent.remove(e.obj); KT3.karts.delete(pid); }
}
function ktPos(d) { if (!KT3) return; const e = KT3.karts.get(d.pid); if (!e) return; e.buf.push({ t: performance.now(), x: d.x, z: d.z, h: d.h, v: d.v, st: d.st, dr: d.dr }); if (e.buf.length > 30) e.buf.shift(); }
/* ---------------- watching a race from the stands ---------------- */
// TV cameras on poles around the circuit, just outside the walls
let KT_TV = null;
function ktTvCams() {
  if (KT_TV) return KT_TV; const out = [], WB = KTR.W / 2 + KTR.RUNOFF + 3;
  for (let k = 0; k < 14; k++) { const s = (k + 0.5) * KTR.TR.L / 14, i = Math.floor(s / KTR.TR.ds) % KTR.TR.N, side = KTR.TR.K[i] > 0 ? 1 : -1, p = KTR.at(s, side * WB); out.push({ x: p.x, z: p.z, y: 4.2 + (k % 3) * 1.4 }); }
  return (KT_TV = out);
}
function ktWatch(st) {
  if (!KT3) return; const fresh = !KT3.race || KT3.race.id !== st.id || !KT3.watch;
  KT3.race = st; KT3.drive = null;
  if (fresh) {
    ktClearKarts(); KT3.watch = { focus: KT3.watch && KT3.watch.focus || 0, mode: KT3.watch && KT3.watch.mode || 'tv', tv: -1, held: 0 }; KT3.cam = null;
    for (const b of st.botList || []) { const obj = ktKart(b.color, null, b.slot + 1, b.name); KT3.scene.add(obj); const g = KTR.gridSlot(b.slot), sim = KTR.simDrive(b.fac, st.laps, g.s, b.react); KT3.bots.push({ b, obj, D: sim.D, fin: sim.t, lane0: g.off, s: g.s, lastS: g.s }); }
  }
  for (const m of st.members) {
    let e = KT3.karts.get(m.pid);
    if (!e) { const obj = ktKart(m.color, m.look, m.slot + 1, m.pid); const g = KTR.gridSlot(m.slot), p = KTR.at(g.s, g.off); obj.position.set(p.x, 0, p.z); obj.rotation.y = p.h; KT3.scene.add(obj); e = { obj, buf: [], name: m.name, x: p.x, z: p.z, h: p.h, v: 0, st: 0 }; KT3.karts.set(m.pid, e); }
    e.m = m;
  }
  KT3.order = ktOrder();
}
function ktUnwatch() { if (!KT3) return; KT3.watch = null; KT3.race = null; ktParkHome(); }
function ktWatchFocus() { const o = KT3.order || [], W = KT3.watch; if (!o.length) return null; W.focus = ((W.focus % o.length) + o.length) % o.length; if (W.key) { const i = o.findIndex(r => r.key === W.key); if (i >= 0) W.focus = i; } const r = o[W.focus]; W.key = r.key; return r; }
function ktWatchCam(dt) {
  const W = KT3.watch, r = ktWatchFocus(); if (!r || r.x == null) { const P = KTR.at(0, 0); cam.position.set(P.x + 18, 9, P.z + 18); cam.lookAt(P.x, 0, P.z); return; }
  if (W.mode === 'chase') { ktCamera({ x: r.x, z: r.z, h: r.h || 0, v: r.v || 0, slip: 0, grass: false, hit: 0 }, dt); return; }
  // the TV director: the nearest camera with a clear shot, holding each shot at least 2 s
  const tv = ktTvCams(); W.held += dt; let best = W.tv, bd = W.tv >= 0 ? Math.hypot(tv[W.tv].x - r.x, tv[W.tv].z - r.z) : 1e9;
  if (W.held > 2 || W.tv < 0) for (let i = 0; i < tv.length; i++) { const d = Math.hypot(tv[i].x - r.x, tv[i].z - r.z); if (d < bd * 0.7) { bd = d; best = i; } }
  if (best !== W.tv) { W.tv = best; W.held = 0; W.lx = r.x; W.lz = r.z; }
  const c = tv[W.tv], k = Math.min(1, dt * 6); W.lx += (r.x - W.lx) * k; W.lz += (r.z - W.lz) * k;
  cam.position.set(c.x, c.y, c.z); cam.lookAt(W.lx, 0.7, W.lz);
  const fov = Math.max(14, Math.min(58, 2 * Math.atan(7 / Math.max(1, bd)) * 180 / Math.PI)); cam.fov += (fov - cam.fov) * Math.min(1, dt * 3); cam.updateProjectionMatrix();
}

/* ---------------- the ghost lap ---------------- */
function ktSavePB(tr) { try { if (!tr || !tr.pts || tr.pts.length < 30) return; const old = JSON.parse(localStorage.getItem('felt.kartPB') || 'null'); if (!old || tr.ms < old.ms) localStorage.setItem('felt.kartPB', JSON.stringify({ ms: tr.ms, pts: tr.pts, name: 'Your best' })); } catch (e) {} }
function ktGhostSrc() {
  let a = null, b = null; try { a = JSON.parse(localStorage.getItem('felt.kartPB') || 'null'); } catch (e) {}
  b = KT3.ghostRec || null; if (a && b) return a.ms <= b.ms ? a : b; return a || b;
}
function ktGhostStep(D, dt) {
  if (!D.tt || !D.lapT0 || D.done) { if (KT3.ghost) KT3.ghost.visible = false; return; }
  const G = ktGhostSrc(); if (!G || !G.pts || G.pts.length < 6) { if (KT3.ghost) KT3.ghost.visible = false; return; }
  if (!KT3.ghost) {
    const k = ktKart('#7fe8ff', null, 0, 'ghost'); k.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.32; o.material.depthWrite = false; if (o.material.emissive) { o.material.emissive.set(0x2fb8ff); o.material.emissiveIntensity = 0.6; } o.castShadow = false; } });
    if (k.userData.kart.drv) k.userData.kart.drv.visible = false; KT3.scene.add(k); KT3.ghost = k;
  }
  const f = D.cur / 100, i = Math.floor(f), n = G.pts.length / 3;
  if (i + 1 >= n || D.cur > G.ms) { KT3.ghost.visible = false; return; }
  const u = f - i, P = G.pts, a = i * 3, b = a + 3; let dh = P[b + 2] - P[a + 2]; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
  const x = P[a] + (P[b] - P[a]) * u, z = P[a + 1] + (P[b + 1] - P[a + 1]) * u; const v = Math.hypot(P[b] - P[a], P[b + 1] - P[a + 1]) * 10;
  KT3.ghost.visible = true; KT3.ghost.position.set(x, 0, z); KT3.ghost.rotation.y = P[a + 2] + dh * u; ktPose(KT3.ghost, 0, v, dt, 0, 0);
  D.ghostGap = null;
}
function ktReset() {
  const D = KT3 && KT3.drive; if (!D || D.done) return; const c = D.car;
  const p = KTR.at(c.i * KTR.TR.ds, 0); c.x = p.x; c.z = p.z; c.h = p.h; c.vx = c.vz = c.v = 0; c.steer = 0;
  D.msg = 'Back on track'; D.msgT = performance.now();
}
// the server time offset (ms): server now - local now
let ktOff = 0;

/* ---------------- each frame ---------------- */
let ktLast = 0, ktPosSent = 0, ktTowerT = 0;
function ktFrame(t) {
  if (!KT3 || !KT3.on) return;
  const dt = Math.min(0.1, ktLast ? (t - ktLast) / 1000 : 0.016); ktLast = t;   // slow devices still run in real time (the physics steps at 120 Hz)
  const now = Date.now() + ktOff, D = KT3.drive, st = KT3.race;
  // the start lights
  if (st && st.t0) { const left = st.t0 - now, lit = left > 0 ? Math.max(0, Math.min(5, Math.ceil(5 - left / (KTR.RACE.COUNT_MS / 5.25)))) : 0, go = left <= 0 && left > -3000;
    KT3.lamps.forEach((p, i) => p.forEach(l => { l.material = go ? KT3.lampMats.green : (left > 0 && i < lit) ? KT3.lampMats.red : KT3.lampMats.off; }));
    if (D && left > 0 && lit !== D.lit) { D.lit = lit; if (lit) ktBeep(440, 0.15); } if (D && go && !D.goBeep) { D.goBeep = true; ktBeep(880, 0.4); } }
  else KT3.lamps.forEach(p => p.forEach(l => { l.material = KT3.lampMats.off; }));
  // the crowd bobs
  if (KT3.fans && (++KT3.fanN || (KT3.fanN = 1)) % 3 === 0) { const F = KT3.fans, ex = D && st && st.state === 'run' ? 1 : 0.3; for (let i = 0; i < F.base.length; i++) { const b = F.base[i]; F.mt.makeTranslation(b[0], b[1] + Math.max(0, Math.sin(t * 0.006 * (1 + ex) + b[3])) * 0.12 * ex, b[2]); F.m.setMatrixAt(i, F.mt); } F.m.instanceMatrix.needsUpdate = true; }
  // bots
  for (const B of KT3.bots) {
    const ms = st ? now - st.t0 : 0; let s;
    if (ms <= 0) s = B.D[0]; else { const f = ms / KTR.SIM_DT, i = Math.floor(f); if (i + 1 < B.D.length) s = B.D[i] + (B.D[i + 1] - B.D[i]) * (f - i); else s = B.D[B.D.length - 1] + (ms - B.fin) / 1000 * 11; }
    const off = ms <= 0 ? B.lane0 : (B.lane0 + (KTR.botLine(s, B.b.lane) - B.lane0) * Math.min(1, ms / 4000)), p = KTR.at(s, off), p2 = KTR.at(s + 2, KTR.botLine(s + 2, B.b.lane));
    const v = (s - B.lastS) / Math.max(1e-3, dt); B.lastS = s; B.s = s; B.v = v;
    B.obj.position.set(p.x, 0, p.z); B.obj.rotation.y = Math.atan2(p2.x - p.x, p2.z - p.z);
    const k = KTR.TR.K[p.i]; ktPose(B.obj, Math.max(-1, Math.min(1, k * 12)), v, dt, -k * Math.min(1, v / 20) * 1.5, 0);
    B.x = p.x; B.z = p.z;
  }
  // other players: play back their positions ~120 ms late, smoothly
  const rt = performance.now() - 120;
  for (const [, e] of KT3.karts) {
    const b = e.buf; let a = null, c = null; for (let i = 0; i < b.length; i++) { if (b[i].t <= rt) a = b[i]; else { c = b[i]; break; } }
    if (a && c) { const u = (rt - a.t) / Math.max(1, c.t - a.t); e.x = a.x + (c.x - a.x) * u; e.z = a.z + (c.z - a.z) * u; let dh = c.h - a.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); e.h = a.h + dh * u; e.v = a.v; e.st = a.st; }
    else if (a) { e.x = a.x; e.z = a.z; e.h = a.h; e.v = a.v; e.st = a.st; }
    e.obj.position.set(e.x, 0, e.z); e.obj.rotation.y = e.h; ktPose(e.obj, e.st || 0, e.v || 0, dt, -(e.st || 0) * 0.05, 0);
  }
  // my kart
  if (D) {
    const c = D.car, others = KT3.bots.map(B => ({ x: B.x, z: B.z })).concat([...KT3.karts.values()].map(e => ({ x: e.x, z: e.z })));
    const frozen = !st || now < st.t0 || D.done;
    const inp = ktInput();
    // physics in small steps so it feels the same at any frame rate
    const steps = Math.ceil(dt / (1 / 120)), h = dt / steps; for (let i = 0; i < steps; i++) ktStep(c, D.done ? { thr: 0, brk: 1, st: 0 } : inp, h, others, frozen && !D.done);
    if (D.done) { c.vx *= 0.985; c.vz *= 0.985; }
    KT3.mine.position.set(c.x, 0, c.z); KT3.mine.rotation.y = c.h; ktPose(KT3.mine, c.steer, c.v, dt, c.lean, c.pitch);
    // checkpoints
    if (!frozen && !D.done && c.sTot >= ktCpTarget(c.n)) { const n = c.n++; if (n % KTR.CP_N === 0) { if (n === 0) D.lapT0 = now; else { D.lastLap = now - D.lapT0; D.lapT0 = now; if (!D.best || D.lastLap < D.best) D.best = D.lastLap; D.lastTrace = { ms: D.lastLap, pts: D.trace }; ktSavePB(D.lastTrace); } D.trace = [+c.x.toFixed(2), +c.z.toFixed(2), +c.h.toFixed(3)]; } if (window.KTUI && window.KTUI.cp) window.KTUI.cp(n % KTR.CP_N, n); }
    D.cur = D.lapT0 ? now - D.lapT0 : 0;
    // the lap as driven, every 100 ms (the record holder's lap becomes everyone's ghost)
    if (D.lapT0 && D.trace && D.trace.length < 6000 && D.cur >= (D.trace.length / 3) * 100) D.trace.push(+c.x.toFixed(2), +c.z.toFixed(2), +c.h.toFixed(3));
    ktGhostStep(D, dt);
    // tell the others where I am
    if (!frozen && t - ktPosSent > 60 && window.KTUI && window.KTUI.pos) { ktPosSent = t; window.KTUI.pos({ x: +c.x.toFixed(2), z: +c.z.toFixed(2), h: +c.h.toFixed(3), v: +c.v.toFixed(1), st: +c.steer.toFixed(2), dr: c.slide > 3 ? 1 : 0, sl: 0 }); }
    ktSound(c.v, inp.thr, frozen ? 0 : c.slide);
    // smoke from the rear tyres in a slide, dust off the track
    if (!frozen && (KT3.puffT = (KT3.puffT || 0) + dt) > 0.05) { KT3.puffT = 0; const fx = Math.sin(c.h), fz = Math.cos(c.h);
      if (c.slide > 3.2 && Math.abs(c.v) > 6) for (const sx of [-0.7, 0.7]) ktPuff(c.x - fx * 0.8 + fz * sx, c.z - fz * 0.8 - fx * sx, '#e8e8e8', 0.9);
      else if (c.grass && Math.abs(c.v) > 4) ktPuff(c.x - fx * 0.9, c.z - fz * 0.9, '#b59a6a', 1.1); }
    if (!KT3.freeze) ktCamera(c, dt);
    // timing tower: order by distance (bots and players)
    if (t - ktTowerT > 500) { ktTowerT = t; KT3.order = ktOrder(); ktPaintTower(KT3.order); }
  } else {
    if (KT3.watch) { if (!KT3.freeze) ktWatchCam(dt); if (t - ktTowerT > 500) { ktTowerT = t; KT3.order = ktOrder(); ktPaintTower(KT3.order); } ktSound(0, 0, 0); ktPuffStep(dt); if (KT3.sun) { KT3.sun.position.set(cam.position.x - 80, 120, cam.position.z + 60); KT3.sun.target.position.set(cam.position.x, 0, cam.position.z); KT3.sun.target.updateMatrixWorld(); } return; }
    // browsing: a slow orbit around the paddock, your kart in front
    const P = KT3.homeAt || KTR.at(-34, 12); KT3.orbitA += dt * 0.04; if (KT3.freeze) return;
    const a = KT3.orbitA, cx = P.x + Math.sin(a) * 11, cz = P.z + Math.cos(a) * 11;
    cam.position.set(cx, 3.6, cz); cam.lookAt(P.x, 0.8, P.z); if (Math.abs(cam.fov - 55) > 0.1) { cam.fov = 55; cam.updateProjectionMatrix(); }
    ktSound(0, 0, 0);
    if (KT3.mine) ktPose(KT3.mine, Math.sin(t * 0.001) * 0.3, 0, dt, 0, 0);
  }
  ktPuffStep(dt);
  // the sun's shadow box follows the camera
  if (KT3.sun) { KT3.sun.position.set(cam.position.x - 80, 120, cam.position.z + 60); KT3.sun.target.position.set(cam.position.x, 0, cam.position.z); KT3.sun.target.updateMatrixWorld(); }
}
// race order: every kart's distance covered
function ktOrder() {
  const st = KT3.race, D = KT3.drive, rows = [];
  if (!st) return rows;
  const now = Date.now() + ktOff;
  if (D) { const meM = (st.members || []).find(m => m.slot === D.slot); rows.push({ name: meM ? meM.name : 'You', color: meM ? meM.color : '#fff', d: D.done ? 1e9 - D.done : D.car.sTot, me: true, key: 'me', x: D.car.x, z: D.car.z, h: D.car.h, v: D.car.v }); }
  for (const B of KT3.bots) rows.push({ name: B.b.name, color: B.b.color, d: st.t0 && now - st.t0 >= B.fin ? 1e9 - B.fin : B.s || 0, key: 'b' + B.b.slot, x: B.x, z: B.z, h: B.obj.rotation.y, v: B.v || 0, bot: true });
  for (const [, e] of KT3.karts) { const m = e.m || {}; const n = KTR.nearest(e.x, e.z, e.i, 30); let di = e.i == null ? 0 : n.i - e.i; if (di > KTR.TR.N / 2) di -= KTR.TR.N; if (di < -KTR.TR.N / 2) di += KTR.TR.N; e.sTot = (e.sTot == null ? KTR.gridSlot(m.slot || 0).s : e.sTot + di * KTR.TR.ds); e.i = n.i; rows.push({ name: m.name || '?', color: m.color, d: m.fin != null ? 1e9 - m.fin : e.sTot, key: 'p' + m.pid, x: e.x, z: e.z, h: e.h, v: e.v || 0 }); }
  rows.sort((a, b) => b.d - a.d); return rows;
}
// chase camera (C cycles chase / far / bumper)
function ktCamera(c, dt) {
  const mode = KT3.camMode || 0, sp = Math.min(1, Math.abs(c.v) / KTR.KART.VTOP);
  const back = [5.4, 8.5, -0.2][mode], up = [2.15, 3.4, 0.95][mode], ahead = [5, 6, 12][mode];
  const fx = Math.sin(c.h), fz = Math.cos(c.h);
  if (!KT3.cam) KT3.cam = { yaw: c.h, x: c.x - fx * back, z: c.z - fz * back };
  let dy = c.h - KT3.cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); KT3.cam.yaw += dy * Math.min(1, dt * (mode === 2 ? 30 : 5.5));
  const yx = Math.sin(KT3.cam.yaw), yz = Math.cos(KT3.cam.yaw);
  const wx = c.x - yx * back, wz = c.z - yz * back, k = mode === 2 ? 1 : Math.min(1, dt * 12);
  KT3.cam.x += (wx - KT3.cam.x) * k; KT3.cam.z += (wz - KT3.cam.z) * k;
  const shake = (c.hit || 0) * 0.15 + (c.grass ? sp * 0.04 : 0); if (c.hit) c.hit = Math.max(0, c.hit - dt * 3);
  cam.position.set(KT3.cam.x + (Math.random() - 0.5) * shake, up + (Math.random() - 0.5) * shake, KT3.cam.z + (Math.random() - 0.5) * shake);
  cam.lookAt(c.x + yx * ahead, mode === 2 ? 0.8 : 0.9, c.z + yz * ahead);
  const fov = 60 + sp * 14 + (c.slip > 0.3 ? 3 : 0); if (Math.abs(cam.fov - fov) > 0.05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); }
}
function ktRender() {
  if (R.shadowMap.enabled) R.shadowMap.needsUpdate = true;
  R.render(KT3.scene, cam);
}

/* ---------------- the doors on the casino floor ---------------- */
// Lobby thread: move this one line when the new floor plan decides where the Speedway entrance goes.
const KT_DOOR = { x: 46.4, z: 84.2, ry: -Math.PI / 2 };   // on the right wall of the Grand Promenade, front corner by the doors, facing into the casino
function speedwayDoor5() {
  const D = KT_DOOR, sd = Math.sign(Math.sin(D.ry)) || 1, fx = Math.sin(D.ry), fz = Math.cos(D.ry);
  const g = doorway(scene, D.x, D.z, { kind: 'kart', label: 'FELT Speedway', stand: [3.2 * fx, 3.2 * fz] }, 'SPEEDWAY', 'Go-karts · race friends · lap records', '#ff4a3d', 'kart');
  g.rotation.y = D.ry;
  // world position of a point given in the gate's own frame (x along the wall, z out into the room)
  const W = (lx, lz) => ({ x: D.x + lx * Math.cos(D.ry) + lz * fx, z: D.z - lx * Math.sin(D.ry) + lz * fz });
  const dark = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.35, metalness: 0.75 });
  const red = new THREE.MeshBasicMaterial({ color: 0xff2a1f, toneMapped: false });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const checker = (w, h, n) => canvasTex(w, h, (x, W2, H) => { const c = H / n; for (let i = 0; i * c < W2; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(i * c, j * c, c, c); } });
  // two tall racing pylons with red light strips, joined by a lit gantry
  const PX = 4.6, PH = 8.6;
  for (const s of [-1, 1]) {
    add(new RoundedBoxGeometry(0.95, PH, 0.95, 2, 0.08), dark, s * PX, PH / 2, 0.6);
    add(new THREE.PlaneGeometry(0.14, PH - 1.2), red, s * PX - s * 0.2, PH / 2, 1.08);
    add(new THREE.PlaneGeometry(0.14, PH - 1.2), red, s * PX + s * 0.2, PH / 2, 1.08);
    const cap = add(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 24), red, s * PX, PH + 0.06, 0.6);
    // tyre stacks at the foot of each pylon
    for (let k = 0; k < 3; k++) { const t = add(new THREE.TorusGeometry(0.34, 0.15, 8, 18), new THREE.MeshStandardMaterial({ color: k === 1 ? 0xd6d6d6 : 0x1a1a1a, roughness: 0.9 }), s * (PX - 1.0), 0.16 + k * 0.3, 1.5); t.rotation.x = Math.PI / 2; }
    const w = W(s * PX, 0.6); solids.push({ x: w.x, z: w.z, r: 0.75 });
    const w2 = W(s * (PX - 1.0), 1.5); solids.push({ x: w2.x, z: w2.z, r: 0.55 });
  }
  add(new RoundedBoxGeometry(PX * 2 + 1.2, 0.7, 0.8, 2, 0.06), dark, 0, PH - 0.2, 0.6);
  // chaser lights along the gantry (a scrolling strip, one draw call)
  const chase = canvasTex(512, 16, (x, w, h) => { x.fillStyle = '#200402'; x.fillRect(0, 0, w, h); for (let i = 0; i < 32; i++) { x.fillStyle = i % 4 === 0 ? '#ffe6a0' : '#ff3a22'; x.beginPath(); x.arc(i * 16 + 8, 8, 5, 0, 7); x.fill(); } });
  chase.wrapS = THREE.RepeatWrapping; chase.repeat.set(2, 1);
  add(new THREE.PlaneGeometry(PX * 2 + 1.0, 0.22), new THREE.MeshBasicMaterial({ map: chase, toneMapped: false }), 0, PH - 0.42, 1.02);
  // the big lit name board under the gantry
  const sign = canvasTex(1024, 216, (x, w, h) => {
    x.fillStyle = '#0b0d12'; x.fillRect(0, 0, w, h);
    const c = 18; for (let i = 0; i * c < w; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#eee'; x.fillRect(i * c, j * c, c, c); x.fillRect(i * c, h - (2 - j) * c, c, c); }
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 italic 108px Arial Black, Arial, sans-serif';
    x.shadowColor = '#ff2a1f'; x.shadowBlur = 26; x.fillStyle = '#fff'; x.fillText('FELT SPEEDWAY', w / 2, h / 2 + 4);
    x.shadowBlur = 0; x.fillStyle = '#ff3a22'; x.fillRect(w * 0.08, h / 2 + 58, w * 0.84, 5);
  });
  add(new THREE.PlaneGeometry(9, 1.9), new THREE.MeshBasicMaterial({ map: sign, toneMapped: false }), 0, PH - 1.75, 1.03);
  add(new THREE.BoxGeometry(9.3, 2.1, 0.2), dark, 0, PH - 1.75, 0.9);
  // a checkered arch over the doors and a checkered runner out onto the floor
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.16, 10, 40, Math.PI), new THREE.MeshStandardMaterial({ roughness: 0.4, map: canvasTex(256, 16, (x, w, h) => { for (let i = 0; i < 32; i++) { x.fillStyle = i % 2 ? '#111' : '#f4f4f4'; x.fillRect(i * 8, 0, 8, h); } }) }));
  arch.position.set(0, 4.4, 0.25); g.add(arch);
  const rugT = checker(64, 256, 4); rugT.repeat.set(1, 1);
  const rug = add(new THREE.PlaneGeometry(2.6, 7), new THREE.MeshStandardMaterial({ map: rugT, roughness: 0.85 }), 0, 0.025, 4.0); rug.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const st = add(new THREE.PlaneGeometry(0.12, 7), red, s * 1.42, 0.027, 4.0); st.rotation.x = -Math.PI / 2; }
  const flags = [];
  // the live screen: who is racing right now, or the lap record board
  const scv = document.createElement('canvas'); scv.width = 512; scv.height = 292; const scx = scv.getContext('2d'), scT = new THREE.CanvasTexture(scv); scT.colorSpace = THREE.SRGBColorSpace;
  const SX = -2.95, SZ = 2.4;
  add(new THREE.BoxGeometry(0.16, 2.6, 0.16), dark, SX, 1.3, SZ - 0.1);
  add(new RoundedBoxGeometry(3.6, 2.15, 0.18, 2, 0.05), dark, SX, 3.6, SZ - 0.12);
  add(new THREE.PlaneGeometry(3.4, 1.94), new THREE.MeshBasicMaterial({ map: scT, toneMapped: false }), SX, 3.6, SZ - 0.02);
  { const w = W(SX, SZ - 0.1); solids.push({ x: w.x, z: w.z, r: 0.45 }); }
  let scLast = '';
  const paint = () => {
    const S = window.KTS || {}, live = (S.live || []).filter(r => r), top = (S.top || []).slice(0, 3);
    const key = JSON.stringify([live.map(r => [r.id, r.n, r.bots, r.laps]), top.map(r => [r.name, r.ms]), Math.floor(Date.now() / 4000) % 2]); if (key === scLast) return; scLast = key;
    const x = scx, w = 512, h = 292; const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16070a'); gr.addColorStop(1, '#05070c'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#ff2a1f'; x.fillRect(0, 0, w, 44); x.fillStyle = '#fff'; x.font = '900 italic 28px Arial, sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle';
    const showLive = live.length && Math.floor(Date.now() / 4000) % 2 === 0;
    x.fillText(showLive ? 'LIVE ON TRACK' : 'LAP RECORDS', 16, 23);
    if (showLive) { x.fillStyle = '#fff'; x.beginPath(); x.arc(w - 28, 22, 9, 0, 7); x.fill(); }
    x.font = '600 26px Arial, sans-serif';
    if (showLive) live.slice(0, 4).forEach((r, i) => { const y = 82 + i * 52; x.fillStyle = '#fff'; x.fillText((r.hostName || 'Race') + "'s race", 18, y); x.fillStyle = '#ffb3a8'; x.textAlign = 'right'; x.fillText(r.n + (r.n === 1 ? ' driver' : ' drivers') + (r.bots ? ' + ' + r.bots + ' bots' : '') + ' · ' + r.laps + (r.laps === 1 ? ' lap' : ' laps'), w - 18, y); x.textAlign = 'left'; });
    else if (top.length) top.forEach((r, i) => { const y = 88 + i * 62; x.fillStyle = ['#ffd34a', '#d9dde6', '#d79a5a'][i]; x.font = '900 34px Arial, sans-serif'; x.fillText(String(i + 1), 22, y); x.font = '600 28px Arial, sans-serif'; x.fillStyle = '#fff'; x.fillText(String(r.name).slice(0, 16), 66, y); x.textAlign = 'right'; x.fillStyle = '#9fe3ff'; x.fillText(KTR.fmtTime(r.ms), w - 20, y); x.textAlign = 'left'; });
    else { x.fillStyle = '#fff'; x.font = '700 30px Arial, sans-serif'; x.textAlign = 'center'; x.fillText('No lap record yet', w / 2, 130); x.fillStyle = '#ffb3a8'; x.font = '500 24px Arial, sans-serif'; x.fillText('Be the first: set the time', w / 2, 178); x.textAlign = 'left'; }
    x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '500 18px Arial, sans-serif'; x.fillText('Walk in to race · bots, friends, time trial', 18, h - 18);
    scT.needsUpdate = true;
  };
  // the hero kart on a turntable
  const HX = 3.3, HZ = 2.7;
  const plinth = add(new THREE.CylinderGeometry(1.9, 2.0, 0.32, 40), new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.3, metalness: 0.7 }), HX, 0.16, HZ);
  const ringL = add(new THREE.TorusGeometry(1.95, 0.04, 6, 60), red, HX, 0.33, HZ); ringL.rotation.x = Math.PI / 2;
  { const w = W(HX, HZ); solids.push({ x: w.x, z: w.z, r: 2.0 }); }
  let hero = null;
  try { hero = ktKart('#e23b3b', null, 1, 'door'); hero.scale.setScalar(1.9); hero.position.set(HX, 0.32 + 0.35 * 1.9 - 0.35, HZ); if (hero.userData.kart.drv) hero.userData.kart.drv.visible = false; g.add(hero); } catch (e) {}
  let nextPaint = 0;
  anim.push(t => {
    if (KT3 && KT3.on) return;
    if (hero) hero.rotation.y = t * 0.0004;
    chase.offset.x = (t * 0.00025) % 1;
    for (const [f, s] of flags) f.rotation.y = Math.sin(t * 0.003 + s) * 0.35 + s * 0.15;
    if (t > nextPaint && mePos && Math.hypot(mePos.x - D.x, mePos.z - D.z) < 45) { nextPaint = t + 1000; try { if (window.ktPeek) window.ktPeek(); paint(); } catch (e) {} }
  });
  try { paint(); } catch (e) {}
  g.userData._fp = null;
  return g;
}
window.FELT_KART = {
  get ready() { return !!R && !!KTR; }, get on() { return !!(KT3 && KT3.on); }, get driving() { return !!(KT3 && KT3.drive); },
  enter: ktEnter, exit: ktExit, race: ktRace, pos: ktPos, watch: ktWatch, unwatch: ktUnwatch,
  get watching() { return !!(KT3 && KT3.watch); },
  watchNext(d) { if (KT3 && KT3.watch) { const o = KT3.order || []; KT3.watch.key = null; KT3.watch.focus = (KT3.watch.focus + (d || 1) + o.length) % Math.max(1, o.length); KT3.watch.tv = -1; } },
  watchMode() { if (KT3 && KT3.watch) { KT3.watch.mode = KT3.watch.mode === 'tv' ? 'chase' : 'tv'; KT3.cam = null; KT3.watch.tv = -1; } },
  get watchInfo() { if (!KT3 || !KT3.watch) return null; const o = KT3.order || [], r = o[KT3.watch.focus]; return { name: r ? r.name : '', color: r ? r.color : '#fff', pos: KT3.watch.focus + 1, of: o.length, mode: KT3.watch.mode, order: o.slice(0, 8).map(x => ({ name: x.name, color: x.color, bot: !!x.bot })) }; },
  set ghost(g) { if (KT3) KT3.ghostRec = g && g.pts ? g : null; KT_GHOST = g && g.pts ? g : null; },
  get lastTrace() { return KT3 && KT3.drive ? KT3.drive.lastTrace || null : null; },
  get ghostOn() { return !!(KT3 && KT3.ghost && KT3.ghost.visible); }, park: ktParkHome, board: ktPaintBoard,
  set off(v) { ktOff = +v || 0; },
  finish(ms) { if (KT3 && KT3.drive) KT3.drive.done = ms || 1; },
  stopDriving() { if (KT3) { KT3.drive = null; KT3.race = null; ktParkHome(); } },
  touch(k, on) { if (KT3) { KT3.touch = KT3.touch || {}; KT3.touch[k] = !!on; } },
  camMode() { if (KT3) KT3.camMode = ((KT3.camMode || 0) + 1) % 3; },
  reset: ktReset,
  dots() { const out = []; if (!KT3) return out; for (const B of KT3.bots) if (B.x != null) out.push({ x: B.x, z: B.z, c: B.b.color }); for (const [, e] of KT3.karts) out.push({ x: e.x, z: e.z, c: (e.m && e.m.color) || '#fff' }); const D = KT3.drive; if (D) out.push({ x: D.car.x, z: D.car.z, c: (KT3.mine && KT3.mine.userData.kart.col) || '#fff', me: true }); return out; },
  get hud() { const D = KT3 && KT3.drive; if (!D) return null; const c = D.car, o = KT3.order || []; return { v: c.v, lap: Math.max(1, Math.min(D.laps, Math.floor(Math.max(0, c.n - 1) / KTR.CP_N) + 1)), laps: D.laps, n: c.n, cur: D.cur, best: D.best, last: D.lastLap, pos: Math.max(1, o.findIndex(r => r.me) + 1), of: o.length, wrong: c.wrong > 1.2, grass: c.grass, slip: c.slip > 0.35, tt: D.tt, done: D.done, order: o.slice(0, 8), x: c.x, z: c.z, h: c.h, sTot: c.sTot, lat: c.lat || 0 }; },
  // tests: a simple autopilot that drives the ideal line
  set auto(v) { if (KT3) KT3.auto = +v || 0; },
  get bots() { return KT3 ? KT3.bots.map(B => ({ name: B.b.name, s: +(B.s || 0).toFixed(1), fin: B.fin })) : []; },
  get stats() { if (!KT3 || !R) return null; R.info.autoReset = false; R.info.reset(); R.render(KT3.scene, cam); R.info.autoReset = true; return { calls: R.info.render.calls, tris: R.info.render.triangles }; },
  debugCam(p, l, f) { cam.position.set(p[0], p[1], p[2]); cam.lookAt(l[0], l[1], l[2]); cam.fov = f || 55; cam.updateProjectionMatrix(); if (KT3) KT3.freeze = true; }
};
window.FELT_CASINO = { coinShower, santa: santa5, presentTaken: presentTaken5, get xmasOn() { return !!(XM5 && XM5.scene === scene); }, get xmas() { return XM5 ? { gifts: XM5.gifts.map(g => ({ k: g.k, x: g.x, z: g.z, y: g.y, falling: !!g.fall })), flying: !!XM5.fly, sleigh: XM5.sleigh ? XM5.sleigh.position.toArray().map(v => +v.toFixed(1)) : null, snow: XM5.snow ? XM5.snow.N : 0 } : null; }, fireworks(n) { return fireworks5(n); }, pkSet(best, top) { PK5.best = best || 0; PK5.top = top || []; pkHud(); }, get pk() { return G5ON ? { list: PK5.list.map(p => ({ x: +p.x.toFixed(2), z: +p.z.toFixed(2), top: p.top, r: p.r || 0, rx: p.rx || 0, rz: p.rz || 0, ry: p.ry || 0, kind: p.kind })), stand: pkStand ? PK5.list.indexOf(pkStand) : -1, air: pkAir, y: +meY.toFixed(2), run: PK5.run ? { cp: PK5.run.cp ? PK5.run.cp.n : 0, done: PK5.run.done == null ? null : Math.round(PK5.run.done), fell: PK5.run.fell } : null, best: PK5.best } : null; }, pkForce(v) { PK5.force = !!v; }, setFriends(names) { friendNames = new Set(names || []); }, get friends() { return [...friendNames]; }, pkJump() { pkJumpNow(); if (opts.onRoam && !roam) opts.onRoam(true); }, pkBack, get lift() { const p = PK5.lift; return p ? { top: +p.top.toFixed(2), dir: p.mv.dir, u: +p.mv.u.toFixed(2), fresh: !!p.mv.fresh, wait: +p.mv.wait.toFixed(2), idle: +(p.mv.idle || 0).toFixed(1), on: pkStand === p } : null; }, get perf() { const n = PF.n || 1, r = { build: PF.build, frames: PF.n, jsMs: +(PF.js / n).toFixed(2), renderMs: +(PF.gl / n).toFixed(2) }; PF.js = PF.gl = PF.n = 0; return r; }, get _dbg() { return { R, scene, cam, THREE, Q }; }, peerSay, triDebug() { const out = {}; scene.traverse(o => { if (!o.isMesh || !o.geometry) return; let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return; let top = o; while (top.parent && top.parent !== scene) top = top.parent; const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); const k = (top.userData.kind || top.userData.inst || top.name || top.type) + '/' + (g.type) + (o.isInstancedMesh ? '*' + o.count : ''); out[k] = (out[k] || 0) + n; }); return JSON.stringify(Object.entries(out).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => [k, Math.round(v)])); }, topDebug() { const out = {}; for (const o of scene.children) { let n = 0; o.traverse(x => { if ((x.isMesh || x.isSprite) && x.visible) n++; }); const k = (picks.includes(o) ? 'pick:' + o.userData.kind : o.type + (o.userData.dyn ? ':dyn' : '') + (o.userData.statics ? ':statics' : '')) + (o.isMesh ? ':' + (o.isInstancedMesh ? 'inst' : 'mesh') : ''); out[k] = (out[k] || 0) + n; } return JSON.stringify(Object.entries(out).sort((a, b) => b[1] - a[1])); }, setPeers, get meMod() { return !!(meTag && meTag.userData.mod); }, get liveMods() { const out = []; if (liveGroup) liveGroup.traverse(o => { if (o.userData && o.userData.mod) out.push(o.position.toArray().map(v => +v.toFixed(2))); }); return out; }, get myPose() { return myPose(); }, get peers() { return [...peers.entries()].map(([id, e]) => ({ id, name: e.name, mod: !!e.mod, x: +e.av.position.x.toFixed(2), y: +e.av.position.y.toFixed(2), z: +e.av.position.z.toFixed(2), vis: e.av.visible })); }, treeFocus, orderDrink, get v5() { return G5ON; }, get atBar() { return !!barMine; }, get crowd5() { return C5 ? C5.list.map(g => ({ name: g.name, x: +g.x.toFixed(2), y: +(g.y || 0).toFixed(2), wait: Math.round(g.wait || 0), h: +(g.h || 0).toFixed(2), z: +g.z.toFixed(2), act: g.act ? g.act.kind : null, walking: !!g.path })) : []; }, setCrowd, get crowd() { return crowd.map(c => ({ name: c.name, sit: !!c.sit, x: +c.pos.x.toFixed(2), z: +c.pos.z.toFixed(2), walking: !!c.path })); }, mount, unmount, setTheme, setLive, setMe, goHome, hold, focusShop, spinWheel, snapshot, avatar, screenOf, pan: x => { panTarget = Math.max(-16, Math.min(16, x)); },
  goTo(key) {
    if (key === 'skyrun' && G5ON && me && !bd && typeof SKY5 === 'object' && SKY5.on()) { const x = -WALL_X - 6, z = SKY5.door; meY = 0; mePos.set(x, 0, z); me.position.set(x, 0, z); unstick(); roamYaw = Math.PI / 2; walk = null; shadowDirty = 2; needs = true; return true; }   // the Sky Run terrace, just through its doorway, facing the course
    if (key === 'track' && G5ON && me && !bd) { meY = 0; mePos.set(44.5, 0, 15); me.position.set(44.5, 0, 15); unstick(); roamYaw = -Math.PI / 2; walk = null; shadowDirty = 2; needs = true; return true; }   // the Turf Club window, looking out at the track
    // quick travel: step straight to a spot instead of walking across the floor
    const F = { cards: u => u.kind === 'cardgame', holdem: u => u.game === 'poker' && !u.hi, highlimit: u => u.game === 'poker' && u.hi, blackjack: u => u.game === 'blackjack' && !u.hi, inbetween: u => u.game === 'inbetween', slots: u => u.game === 'slots', roulette: u => u.game === 'roulette', craps: u => u.game === 'craps', wheel: u => u.kind === 'wheel', shop: u => u.kind === 'shop', bar: u => u.kind === 'bar', darts: u => u.kind === 'darts' && !u.lvl, chill: u => u.kind === 'private' && u.lvl, tree: u => u.kind === 'gifts', lounge: u => u.kind === 'leaders', axe: u => u.kind === 'axe', archery: u => u.kind === 'archery', race: u => u.kind === 'ng' && u.game === 'race', blastoff: u => u.kind === 'ng' && u.game === 'crash', chess: u => u.kind === 'chess' && u.board === 1, beg: u => u.kind === 'beg', arcade: u => u.kind === 'ng' && u.game === 'stacker', bank: u => u.kind === 'ng' && u.game === 'bank', stocks: u => u.kind === 'ng' && u.game === 'stocks', sports: u => u.kind === 'ng' && u.game === 'sports' }[key];
    const list = F ? picks.filter(p => F(p.userData)) : []; if (!list.length || bd || !me) return false;
    // a live table with people first, then one with a free seat, then the nearest
    const o = list.find(p => p.userData.code && (p.userData.taken || 0) < (p.userData.seats || []).length) || list.slice().sort((a, b) => a.position.distanceTo(mePos) - b.position.distanceTo(mePos))[0];
    const d = goStand(o); meY = d.y; d.y = 0; mePos.copy(d); me.position.set(d.x, meY, d.z); unstick();
    const w = new THREE.Vector3(); o.getWorldPosition(w); roamYaw = Math.atan2(-(w.x - mePos.x), -(w.z - mePos.z)); walk = null; shadowDirty = 2; needs = true; return true;
  },
  rlFocus, rlSpin: rlSpin3D, chips: tbApi, bjChips: bjChips3D, pkChips: pokerChips3D, pkCards, get pkCardsN() { return PKC.map.size; }, ibChips: ibChips3D, cpFocus: typeof cpFocus === 'function' ? cpFocus : null, cpChips: typeof cpChips3D === 'function' ? cpChips3D : null, get sixAngle() { return typeof SIX3 !== 'undefined' && SIX3 ? SIX3.disc.rotation.z : 0; }, sixSpin: (stop, ms) => typeof SIX3 !== 'undefined' && SIX3 ? SIX3.spin(stop, ms) : false, slotFocus, slotSpin: slotSpin3D, slotWin: slotWin3D, slotTheme: slotThemeOf, get slotUds() { return picks.filter(p => p.userData.slot3d && p.userData.game === 'slots').map(p => p.userData); }, get slotOn() { return !!SLF; }, leverScreen() { if (!SLF) return null; const p = SLF.g.userData.slot3d.lever(SLF.i).localToWorld(new THREE.Vector3(0, 0.5, 0)).project(cam), r = R.domElement.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; }, crFocus, crChips: crChips3D, get inBoard() { return !!bd && !!bd.table; }, rlBall() { if (!RLW || RLW.spin || RLW.rest.track) return null; const k = ((Math.round(RLW.rest.psi / RLW.step) % 37) + 37) % 37; return RLW_ORDER[k]; }, get rlUd() { const o = picks.find(q => q.userData.game === 'roulette'); return o ? o.userData : null; }, get rlReady() { return !!RLW && G5ON; },
  setWins(l) { setWins5(l); }, get wins() { return mq5 ? mq5.wins.length : -1; },
  setTreasure(st) { setTreasure5(st); }, treasureTaken(i, okk) { treasureTaken5(i, okk); }, get treasure() { return tr5 ? tr5.list.map(e => ({ i: e.i, x: e.x, y: e.y, z: e.z })) : []; },
  useProp() { const r = useProp(); if (r && opts.onProp) opts.onProp(r); return r; }, get prop() { return (me && me.userData.prop) || null; }, THEMES: Object.keys(THEMES).map(k => ({ key: k, name: THEMES[k].name })), get quality() { return { dpr: Q.dpr, bloom: Q.bloom && !!composer, shadows: !!(R && R.shadowMap.enabled), step: Q.step }; }, get roaming() { return !!roam; }, get mouseLook() { return locked(); }, get pos() { return me ? { x: +mePos.x.toFixed(2), y: +meY.toFixed(2), z: +mePos.z.toFixed(2), yaw: +roamYaw.toFixed(3), roam: !!roam, held: camHeld, bd: !!bd, walk: !!walk, anim: !!camAnim, shop: shopFocus, seated } : null; }, set yaw(v) { roamYaw = +v || 0; }, setLeaders(l) { leadersDraw(l); }, get fly() { return flyOn; }, set fly(v) { flyOn = !!v; if (!flyOn) { keys[' '] = keys.shift = false; unstick(); } }, pathDebug(kind, game) { const o = picks.find(p => p.userData.kind === kind && (!game || p.userData.game === game)); if (!o) return null; return pathTo(standPoint(o)).map(v => [+v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1)]); }, teleport(x, z, y) { meY = y || 0; mePos.set(x, 0, z); if (me) me.position.set(x, meY, z); unstick(); }, standAt(kind, game) { const o = picks.find(p => p.userData.kind === kind && (!game || p.userData.game === game)); if (!o) return null; const d = standPoint(o); meY = d.y; d.y = 0; mePos.copy(d); if (me) me.position.set(d.x, meY, d.z); unstick(); const w = new THREE.Vector3(); o.getWorldPosition(w); roamYaw = Math.atan2(-(w.x - mePos.x), -(w.z - mePos.z)); return { x: mePos.x, z: mePos.z }; }, get obstacles() { return obstacles().map(o => o.box ? { x: +o.x.toFixed(2), z: +o.z.toFixed(2), rx: +o.rx.toFixed(2), rz: +o.rz.toFixed(2), lvl: o.lvl || 0 } : { x: +o.x.toFixed(2), z: +o.z.toFixed(2), r: +o.r.toFixed(2), lvl: o.lvl || 0 }); }, navReach() { return G5ON ? navReach5() : null; }, get bounds() { return { WALL_X, WALL_Z, FRONT_Z }; }, setGifts, giftArt,  backdrop, lookAround, seatPeople, tableToScreen, tableBox, setInset, tableNum(code) { const o = code && picks.find(p => p.userData.kind === 'table' && p.userData.code === code); return o ? o.userData.num || null : null; }, get mountedOn() { return mounted; }, setStick, useNear, get meshes() { const m = {}; scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.visible) { let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return; let top = o; while (top.parent && top.parent !== scene) top = top.parent; const k = (top.userData.kind || top.userData.inst || top.type) + ":" + (o.geometry ? o.geometry.type : o.type); m[k] = (m[k] || 0) + 1; } }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 40); }, get stats() { if (R) { R.info.autoReset = false; R.info.reset(); R.render(scene, cam); R.info.autoReset = true; } return R ? { calls: R.info.render.calls, tris: R.info.render.triangles, geos: R.info.memory.geometries, tex: R.info.memory.textures, progs: R.info.programs ? R.info.programs.length : 0, lights: (() => { let n = 0; scene.traverse(o => { if (o.isLight) n++; }); return n; })(), shadowLights: (() => { let n = 0; scene.traverse(o => { if (o.isLight && o.castShadow) n++; }); return n; })() } : null; }, debugCam(p, l, f) { if (roam) endRoam(); camAnim = null; camHeld = true; cam.position.set(p[0], p[1], p[2]); lookNow.set(l[0], l[1], l[2]); cam.fov = f || 55; cam.updateProjectionMatrix(); cam.lookAt(lookNow); needs = true; }, get bdInfo() { return bd && { pos: bd.pos.toArray().map(n => +n.toFixed(2)), yaw: bd.yaw, pitch: bd.pitch, fp: bd.fp, inset: viewInset, cam: cam.position.toArray().map(n => +n.toFixed(2)), seats: (bd.table.userData.seats || []).length, tp: new THREE.Vector3().setFromMatrixPosition(bd.table.userData.P).toArray() }; }, get bdProps() { return bd && { hidden: bd.hidden.length, chips: (bd.table && bd.table.userData.chipIx || []).length, code: bd.table && bd.table.userData.code, num: bd.table && bd.table.userData.num }; }, get busy() { return !!camAnim || !!walk || !!wheelSpin; }, get theme() { return themeKey; } };
Object.defineProperties(window.FELT_CASINO, Object.getOwnPropertyDescriptors(funApi()));
window.dispatchEvent(new Event('felt-casino-ready'));
