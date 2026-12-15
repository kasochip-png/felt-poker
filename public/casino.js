// FELT 3D casino lobby. Loaded on demand as an ES module; talks to the page through window.FELT_CASINO.
// Left half = casual, right half = competitive. Tap a table and the camera glides over to it.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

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
const noise = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } };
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
function cardTex(rank, suit) {
  return canvasTex(128, 180, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); const red = suit === '♥' || suit === '♦';
    g.fillStyle = red ? '#c8102e' : '#141414'; g.font = '700 40px Georgia'; g.textAlign = 'left'; g.fillText(rank, 10, 44); g.font = '34px Georgia'; g.fillText(suit, 12, 80);
    g.font = '86px Georgia'; g.textAlign = 'center'; g.fillText(suit, 74, 150);
  });
}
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
}
const add = (o, parent) => { (parent || scene).add(o); return o; };
function shadowy(o) { if (!lite) o.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; }
function decal(mat, x, z, sx, sz, y) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); m.position.set(x, (y || 0) + 0.015, z); m.renderOrder = 1; return add(m); }
// Instancing: many identical small things (chips, chair parts, bulbs) drawn in one go so phones stay fast.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function M4(x, y, z, rx, ry, rz, sx, sy, sz) { _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); return new THREE.Matrix4().compose(_v.set(x, y, z), _q, _s.set(sx || 1, sy || sx || 1, sz || sx || 1)); }
function inst(key, geo, mat, matrix, opt) {
  let e = INST.get(key); if (!e) { e = { geo: geo(), mat, list: [], opt: opt || {} }; INST.set(key, e); }
  e.list.push(matrix);
}
function flushInst() {
  for (const [k, e] of INST) {
    const im = new THREE.InstancedMesh(e.geo, e.mat, e.list.length);
    e.list.forEach((m, i) => im.setMatrixAt(i, m));
    if (!lite && !e.opt.noShadow) { im.castShadow = true; im.receiveShadow = true; }
    im.userData.inst = k; if (e.opt.ceil) im.userData.ceil = true; add(im); e.mesh = im;
  }
}
function chipStack(P, x, z, n, ci, y0) {
  for (let i = 0; i < n; i++) inst('chip' + ci, () => new THREE.CylinderGeometry(0.115, 0.115, 0.034, 24), M.chips[ci % M.chips.length],
    P.clone().multiply(M4(x + (Math.random() - .5) * 0.012, (y0 || 1.0) + 0.017 + i * 0.035, z + (Math.random() - .5) * 0.012, 0, Math.random() * 6, 0)), { noShadow: true });
}
const SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['A', 'K', 'Q', 'J', '10', '9', '7'];
function card(parent, x, z, ry, faceUp, y) {
  let mat = M.cardBack;
  if (faceUp) { const k = RANKS[Math.random() * RANKS.length | 0] + SUITS[Math.random() * 4 | 0]; if (!cardCache.has(k)) cardCache.set(k, new THREE.MeshStandardMaterial({ map: cardTex(k.slice(0, -1), k.slice(-1)), roughness: 0.5 })); mat = cardCache.get(k); }
  const c = new THREE.Mesh(M.cardGeo, [M.cardBack, M.cardBack, mat, M.cardBack, M.cardBack, M.cardBack]);
  c.position.set(x, (y || 1.0) + 0.006, z); c.rotation.y = ry; parent.add(c); return c;
}
function chair(P, x, z, ry) {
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
  const g = new THREE.Group(), it = SHOP.BY[look.body] || { col: '#5aa9ff' };
  const bodyM = it.rainbow ? rainbowMat() : it.metal ? std(it.col, 0.18, { metalness: 1 }) : it.glow ? std(it.col, 0.3, { emissive: it.col, emissiveIntensity: 0.7 }) : avMat('body' + it.col, () => new THREE.MeshPhysicalMaterial({ color: it.col, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 }));
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 0.5, 8, 20), bodyM); body.position.y = 0.72; body.scale.set(1, 1, 0.92); g.add(body);
  if (look.body === 'b_tux') { const shirt = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), std('#ffffff', 0.4)); shirt.scale.set(0.9, 1.25, 0.5); shirt.position.set(0, 0.6, 0.3); g.add(shirt); }
  const white = std('#ffffff', 0.25), black = std('#121212', 0.2);
  for (const sx of [-0.16, 0.16]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), white); eye.position.set(sx, 0.98, 0.36); eye.scale.z = 0.6; g.add(eye);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), black); pup.position.set(sx, 0.97, 0.43); g.add(pup);
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), avMat('blush', () => new THREE.MeshBasicMaterial({ color: 0xff8fa0, transparent: true, opacity: 0.55 }))); blush.position.set(sx * 1.7, 0.84, 0.41); blush.rotation.y = sx * 1.2; g.add(blush);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 16, Math.PI), black); smile.position.set(0, 0.84, 0.43); smile.rotation.z = Math.PI; g.add(smile);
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
  funLook(g, look, bodyM, H, top);   // newer shop looks live in casino-fun.js
  // a prop in a little floating hand on your right
  if (look.hand && SHOP.BY[look.hand]) { const hand = new THREE.Group(); hand.position.set(0.58, 0.5, 0.22); g.add(hand); g.userData.hand = hand; g.userData.prop = look.hand;
    hand.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), bodyM)); propModel(look.hand, hand); }
  if (opt.dealer) { H(new THREE.TorusGeometry(0.42, 0.03, 6, 28), std('#222', 0.5), 0, top - 0.25, 0, Math.PI / 2); for (const sx of [-1, 1]) H(new THREE.ConeGeometry(0.08, 0.14, 4), std('#111', 0.5), sx * 0.07, 0.6, 0.45, 0, 0, sx * Math.PI / 2); }
  shadowy(g);
  return g;
}
function nameTag(parent, text, x, y, z, col, sub) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex(text, col || '#3ddc84', sub), depthTest: false, toneMapped: false, transparent: true }));
  sp.scale.set(2.1, sub ? 0.62 : 0.46, 1); sp.position.set(x, y, z); sp.renderOrder = 5; parent.add(sp); return sp;
}

/* ---------------- tables ---------------- */
function tableGroup(x, z, info) { const g = new THREE.Group(); g.position.set(x, 0, z); g.userData = info; add(g); picks.push(g); g.updateMatrixWorld(); g.userData.P = g.matrixWorld.clone(); return g; }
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
    arcText('INSURANCE PAYS 2 TO 1', 328, 17, 0.55);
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
    card(g, Math.cos(a) * 1.45 - 0.07, Math.sin(a) * 1.3, a, true, 0.98); card(g, Math.cos(a) * 1.45 + 0.07, Math.sin(a) * 1.3 + 0.04, a + 0.1, true, 0.985); chipStack(P, Math.cos(a) * 1.85, Math.sin(a) * 1.7, 3 + i % 3, i, 0.98); }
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
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.09, 12, 64), M.wood); rim.rotation.x = Math.PI / 2; rim.position.set(-1.9, 1.05, 0); g.add(rim);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.05, 74), [new THREE.MeshStandardMaterial({ color: 0x3a2412 }), new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.2, map: canvasTex(512, 512, (gg, w, h) => {
    const n = 37; for (let k = 0; k < n; k++) { gg.beginPath(); gg.moveTo(w / 2, h / 2); gg.arc(w / 2, h / 2, w / 2, k / n * Math.PI * 2, (k + 1) / n * Math.PI * 2); gg.closePath(); gg.fillStyle = k === 0 ? '#0a8a4a' : k % 2 ? '#b3121f' : '#151515'; gg.fill(); gg.strokeStyle = '#d9b35a'; gg.lineWidth = 2; gg.stroke(); }
    gg.beginPath(); gg.arc(w / 2, h / 2, w * 0.34, 0, 7); gg.fillStyle = '#5a3216'; gg.fill(); gg.beginPath(); gg.arc(w / 2, h / 2, w * 0.3, 0, 7); gg.fillStyle = '#d9b35a'; gg.fill(); }) }), new THREE.MeshStandardMaterial({ color: 0x3a2412 })]);
  wheel.position.set(-1.9, 1.04, 0); g.add(wheel);
  const turret = new THREE.Group(); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 16), M.metal); cone.position.y = 0.15; turret.add(cone);
  for (let k = 0; k < 4; k++) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8), M.metal); arm.rotation.z = Math.PI / 2; arm.rotation.y = k * Math.PI / 2; arm.position.y = 0.16; turret.add(arm); }
  turret.position.set(-1.9, 1.07, 0); turret.userData.dyn = true; g.add(turret);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 10), M.white); ball.userData.dyn = true; g.add(ball);
  anim.push(t => { wheel.rotation.y = t * 0.0006; turret.rotation.y = t * 0.0006; const a = -t * 0.0014; ball.position.set(-1.9 + Math.cos(a) * 0.86, 1.1, Math.sin(a) * 0.86); });
  g.userData.seats = []; g.userData.dealer = [-1.9, -1.75];
  for (let i = 0; i < 5; i++) { chair(P, -0.6 + i * 0.95, 2.05, Math.PI); g.userData.seats.push([-0.6 + i * 0.95, 2.05]); }
  chipStack(P, 0.4, 0.3, 6, 0, 0.92); chipStack(P, 1.3, -0.25, 4, 3, 0.92); chipStack(P, 2.0, 0.4, 5, 1, 0.92);
  hoverRing(g, 3.9, 2.6); lamp(g, -0.4, 0, 1.6); decal(M.pool, x, z, 9, 6, 0.005);
  shadowy(g); return g;
}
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
      g.fillStyle = '#ffe08a'; g.font = 'bold 26px Georgia'; g.fillText(k < 2 ? '9 TO 1' : '7 TO 1', bx + (cw / 2 - 26) / 2, by + 138); }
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
    cab: new THREE.MeshPhysicalMaterial({ color: T.dark ? 0x1b1d22 : 0x17181c, roughness: 0.32, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.18 }),
    trim: new THREE.MeshStandardMaterial({ color: 0xc9a45a, metalness: 1, roughness: 0.28 }),
    well: new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.8 }),
    reel: new THREE.MeshStandardMaterial({ map: reel, roughness: 0.4 }),
    btn: new THREE.MeshBasicMaterial({ color: 0xffc25a, toneMapped: false }),
    btn2: new THREE.MeshBasicMaterial({ color: 0xe9483f, toneMapped: false }),
    knob: new THREE.MeshPhysicalMaterial({ color: 0x111111, roughness: 0.15, clearcoat: 1 }),
    marquee
  };
  return slotMats;
}
function slotBank(x, z, n, info, ry) {
  const g = tableGroup(x, z, info); g.rotation.y = ry || 0; g.updateMatrixWorld(); const P = g.matrixWorld.clone();
  const S = slotMaterials(), x0 = -(n - 1) * 1.45 / 2, box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r || 0.04);
  const reels = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.27, 40, 1, true), S.reel, n * 3); reels.userData.dyn = true; g.add(reels);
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
    const mq = part(new THREE.PlaneGeometry(1.06, 0.42), S.marquee[i % 4], 0, 2.62, 0.085); mq.renderOrder = 0;
    part(new THREE.BoxGeometry(1.1, 0.03, 0.03), S.btn, 0, 2.355, 0.08);  // warm light line under the marquee
    part(new THREE.CylinderGeometry(0.026, 0.026, 0.62, 10), S.trim, 0.68, 1.85, 0.05);  // lever
    part(new THREE.SphereGeometry(0.075, 18, 12), S.knob, 0.68, 2.18, 0.05);
    part(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 14), S.trim, 0.66, 1.55, 0.05);
    for (let r = 0; r < 3; r++) { const k = i * 3 + r; ang[k] = to[k] = Math.floor(Math.random() * 8) * step; setReel(k, ang[k]); }
    t0[i] = -1; next[i] = 2000 + Math.random() * 9000;
    chair(P, x0 + i * 1.45, 1.25, Math.PI);
  }
  reels.instanceMatrix.needsUpdate = true;
  // attract mode: now and then a machine spins its reels and they stop one after another
  anim.push(t => {
    let dirty = false;
    for (let i = 0; i < n; i++) {
      if (t0[i] < 0 && t > next[i]) { t0[i] = t; for (let r = 0; r < 3; r++) { const k = i * 3 + r; from[k] = ang[k]; to[k] = ang[k] + Math.PI * 2 * (3 + r) + Math.floor(Math.random() * 8) * step; } }
      if (t0[i] < 0) continue;
      let done = true;
      for (let r = 0; r < 3; r++) { const k = i * 3 + r, d = 900 + r * 380, u = Math.min(1, (t - t0[i]) / d), e = 1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * 0.015; ang[k] = from[k] + (to[k] - from[k]) * Math.min(1.004, e); setReel(k, ang[k]); if (u < 1) done = false; }
      if (done) { for (let r = 0; r < 3; r++) { const k = i * 3 + r; ang[k] = to[k] % (Math.PI * 2); setReel(k, ang[k]); } t0[i] = -1; next[i] = t + 7000 + Math.random() * 14000; }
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
function grandWheel(x, z) {
  const g = tableGroup(x, z, { kind: 'wheel' }), R0 = 3.4, cy = 5.6;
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
  const leafM = style === 'classic' ? new THREE.MeshPhysicalMaterial({ color: 0x0f6b3a, roughness: 0.4, clearcoat: 0.8 }) : new THREE.MeshPhysicalMaterial({ color: T.dark ? 0x2b2f36 : 0x3a1a0c, roughness: 0.35, clearcoat: 0.8 });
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
  inst('tsPost', () => new THREE.CylinderGeometry(0.035, 0.05, 1.7, 10), brass, M4(w.x, 0.85, w.z), { noShadow: true });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.1), new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.4 })); box.position.set(w.x, 1.9, w.z); add(box);
  const ry = Math.atan2(-(w.x - (P.elements[12])), -(w.z - (P.elements[14]))) + Math.PI;
  box.rotation.y = ry;
  for (const sd of [1, -1]) { const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); face.position.set(w.x + Math.sin(ry) * 0.052 * sd, 1.9, w.z + Math.cos(ry) * 0.052 * sd); face.rotation.y = ry + (sd < 0 ? Math.PI : 0); add(face); }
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
const STAND = { poker: [0, 3.6], blackjack: [0, 4.2], roulette: [0.4, 3.6], craps: [0, 3.0], inbetween: [0, 3.6], slots: [0, 3.0], wheel: [3.4, 4.4], shop: [0, 3.7], door: [0, 2.6], private: [0, 2.6], classic: [0, 2.6], gifts: [-3.4, 4.8], invite: [-2.3, 0], bar: [0, 6.0], darts: [-6.8, 0], leaders: [-2.6, 0], axe: [0, 5.15], archery: [0, 5.15] };
let LAYOUT = LAYOUT_OLD, DOOR_X = [13.2, 16.8, 20.4], CLASSIC_X = -27, SHOP_X = -15.5, BACK_Z = -16.6, WALL_Z = -17, WALL_X = 34, FRONT_Z = 23.5;
const AISLE = 4.8, BACKWAY = -11.2, WALK_Z = 15.6;
let tableObjs = {}, me = null, meTag = null, mePos = new THREE.Vector3(0, 0, 18), walk = null, myLook = null, myName = 'You', shopFocus = false;
let pendingLive = null, liveData = null;
function setLive(data) {
  shadowDirty = 2;
  liveData = data || {};
  if (!scene) { pendingLive = liveData; return; }
  if (liveGroup) { scene.remove(liveGroup); liveGroup.traverse(o => { if (o.material && o.material.map && o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); picks = picks.filter(p => !p.userData.live); }
  liveGroup = new THREE.Group(); add(liveGroup); if (bd) liveGroup.visible = false;
  const tables = (liveData.tables || []).filter(t => t.comp);
  const byGame = {}; tables.forEach(t => { (byGame[t.game] = byGame[t.game] || []).push(t); });
  for (const L of LAYOUT) {
    const o = tableObjs[L.game + L.slot]; if (!o) continue;
    const t = L.game === 'slots' || L.game === 'roulette' || L.game === 'craps' ? null : (byGame[L.game] || [])[L.slot] || null;
    o.userData.taken = 0; o.userData.code = t ? t.code : null; o.userData.stakes = t ? t.stakes : null; o.userData.host = t ? t.host : null;
    if (!t && (L.notag || (L.grand && (L.slot === 6 || L.slot === 8)))) continue;
    if (!t) { const pill = nameTag(liveGroup, L.num ? 'TABLE ' + L.num : L.label, L.tx != null ? L.tx : L.grand ? Math.sign(L.x) * 16.1 : L.x, L.game === 'slots' ? 4.3 : 3.4, (L.tz != null ? L.tz : L.z) - 0.3, T.sign[LAYOUT.indexOf(L) % 4] || '#e9bd55', L.num ? L.label.charAt(0) + L.label.slice(1).toLowerCase() + ' · tap to play' : 'Tap to play'); pill.scale.set(3.1, 0.92, 1); continue; }
    const people = (t.people || []).slice(0, o.userData.seats.length), P = o.userData.P; o.userData.taken = people.length;
    people.forEach((p, k) => {
      const [sx, sz] = o.userData.seats[k], a = avatar(p.look, { seed: p.name });
      const w = new THREE.Vector3(sx, 0, sz).applyMatrix4(P); a.position.set(w.x, 0.62, w.z); a.rotation.y = Math.atan2(-sx, -sz); a.scale.setScalar(0.95); liveGroup.add(a);
      nameTag(liveGroup, p.name, w.x, 2.55, w.z, '#3ddc84');
    });
    const b = nameTag(liveGroup, (L.num ? 'TABLE ' + L.num : L.label) + '  ● LIVE', L.x, 3.6, L.z - 0.3, '#3ddc84', L.label.charAt(0) + L.label.slice(1).toLowerCase() + ' · ' + (t.people || []).length + ' playing'); b.scale.set(3.5, 1.03, 1);
  }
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
function setPeers(list) {
  if (!scene) return;
  const seen = new Set();
  for (const p of list || []) {
    seen.add(p.id); let e = peers.get(p.id); const lk = JSON.stringify(p.look || null);
    if (!e || e.lk !== lk || e.name !== p.name || e.title !== (p.title || null) || e.av.parent !== scene) {
      if (e) dropPeer(e);
      const av = avatar(p.look, { seed: p.name }); av.scale.setScalar(1.25); av.position.set(p.x, p.y || 0, p.z); av.rotation.y = p.yaw || 0; av.traverse(o => { o.castShadow = false; }); scene.add(av);
      // real players stand out from the floor guests: a gold name tag that says PLAYER and a glowing ring at their feet
      if (!peerRingM) peerRingM = new THREE.MeshBasicMaterial({ color: 0xffd34a, toneMapped: false, transparent: true, opacity: 0.85 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 8, 40), peerRingM); ring.rotation.x = Math.PI / 2; ring.position.set(p.x, (p.y || 0) + 0.04, p.z); scene.add(ring);
      const tag = nameTag(scene, p.name, p.x, 2.6 + (p.y || 0), p.z, '#ffd34a', p.title ? String(p.title).toUpperCase() : 'PLAYER'); tag.scale.set(2.4, 0.7, 1);
      e = { av, tag, ring, lk, name: p.name, title: p.title || null }; peers.set(p.id, e);
    }
    e.tx = p.x; e.ty = p.y || 0; e.tz = p.z; e.tyaw = p.yaw || 0; e.sit = p.sit;
  }
  for (const [id, e] of peers) if (!seen.has(id)) { dropPeer(e); peers.delete(id); }
}
function stepPeers(dt) {
  if (!peers.size) return;
  const k = 1 - Math.exp(-dt / 120);
  for (const e of peers.values()) {
    const v = !e.sit; e.av.visible = v; e.tag.visible = v && !bd; e.ring.visible = v; if (!v) continue;
    const a = e.av.position, dx = e.tx - a.x, dz = e.tz - a.z;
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
  bubbles.push({ av: e.av, sp, t0: performance.now(), wave: !!wave });
}
function stepBubbles() {
  const now = performance.now();
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i], k = (now - b.t0) / 3500;
    if (k >= 1 || !b.av.parent) { b.sp.parent && b.sp.parent.remove(b.sp); b.sp.material.map.dispose(); bubbles.splice(i, 1); continue; }
    const p = b.av.position; b.sp.position.set(p.x, 3.25 + p.y + k * 0.3, p.z); b.sp.material.opacity = k > 0.8 ? (1 - k) / 0.2 : 1;
    if (b.wave && k < 0.5) b.av.rotation.z = Math.sin(k * 40) * 0.18 * (1 - k * 2); else if (b.wave) b.av.rotation.z = 0;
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
  meTag = nameTag(scene, myName, mePos.x, 2.5, mePos.z, '#e9bd55');
}
function setMe(look, name) { myLook = look || null; myName = name || 'You'; placeMe(); needs = true; }

/* ---------------- build / camera ---------------- */
function homePose() {
  const a = innerWidth / Math.max(1, innerHeight);
  if (shopFocus && me) { const p = me.position; return a < 0.8 ? { pos: new THREE.Vector3(p.x, 2.6, p.z + 5.6), look: new THREE.Vector3(p.x, 1.15, p.z), fov: 46 } : { pos: new THREE.Vector3(p.x - 1.0, 2.4, p.z + 4.6), look: new THREE.Vector3(p.x - 1.2, 1.2, p.z), fov: 42 }; }
  if (G5ON) return a < 0.8 ? { pos: new THREE.Vector3(panX, 10, 35), look: new THREE.Vector3(panX, 1.2, 8), fov: 72 } : { pos: new THREE.Vector3(panX * 0.6, 9.5, 35), look: new THREE.Vector3(panX * 0.6, 1.5, 6), fov: 60 };
  if (a < 0.8) return { pos: new THREE.Vector3(panX, 22, 30), look: new THREE.Vector3(panX * 1.05, 0.5, -2), fov: 72 };
  return { pos: new THREE.Vector3(panX * 0.6, 19, 33), look: new THREE.Vector3(panX * 0.6, 1.2, -2.5), fov: 58 };
}
function build() {
  G5ON = !!T.grand && v5Wanted(); setBounds5(G5ON); NAV = null; NAV1 = null; meY = 0; for (const e of peers.values()) dropPeer(e); peers.clear(); C5 = null; mat5.m = null; barSeats5 = [];
  shadowDirty = 3; ceilHidden = false; crowd = []; crowdGroup = null; obst = null; roam = null; nearObj = null; xtags = []; solids = [];
  if (scene) scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
  picks = []; anim = []; liveGroup = null; INST = new Map(); cardCache = new Map(); avMats.clear(); tableObjs = {}; me = null; meTag = null; wheelSpin = null; slotMats = null; dieMats = null; cardDS = null; pfx = [];
  scene = new THREE.Scene(); scene.background = new THREE.Color(T.bg); scene.fog = new THREE.Fog(T.fog[0], T.fog[1], T.fog[2]);
  if (!envTex) { pmrem = new THREE.PMREMGenerator(R); envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; }
  scene.environment = envTex; scene.environmentIntensity = T.env;
  R.toneMappingExposure = T.exp * 0.82;
  scene.add(new THREE.HemisphereLight(T.hemi[0], T.hemi[1], T.hemi[2] * (lite ? 1.0 : 0.72)));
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
  if (G5ON) { build5(); mePos.set(0, 0, 31); roamYaw = 0; }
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
  for (const o of picks) if (['table', 'shop', 'classic', 'bar', 'darts', 'leaders', 'axe', 'archery'].includes(o.userData.kind)) mergeStatic(o);
  // the room itself (walls, floor trim, pillars, lamps, decals) never moves: fold its loose parts into a few big meshes
  { const st = new THREE.Group(); st.userData.statics = true; const loose = scene.children.filter(o => o.isMesh && !o.isInstancedMesh && !o.userData.dyn && !o.renderOrder && o !== me && !Array.isArray(o.material) && !picks.includes(o));
    for (const o of loose) { scene.remove(o); st.add(o); } scene.add(st); mergeStatic(st); }
  home = homePose(); cam.fov = home.fov; cam.updateProjectionMatrix(); cam.position.copy(home.pos); lookNow.copy(home.look); cam.lookAt(lookNow);
  if (!lite) { composer = new EffectComposer(R); composer.addPass(new RenderPass(scene, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), T.bloom[0], T.bloom[1], T.bloom[2]); composer.addPass(bloom); composer.addPass(new OutputPass()); }
  else composer = null;
  setLive(pendingLive || liveData || {}); placeMe(); if (G5ON) { crowd5Init(); setCrowd5(crowdWant5); } else syncCrowd(); needs = true;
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
const pub = ud => { const o = {}; for (const k of ['kind', 'game', 'slot', 'code', 'stakes', 'host', 'label', 'i']) if (ud[k] !== undefined) o[k] = ud[k]; return o; };
// where your character stands to use something, and the path there (along the aisles so it doesn't walk through tables)
function standPoint(o) {
  const ud = o.userData, p = new THREE.Vector3(); o.getWorldPosition(p);
  const k = ud.kind === 'table' ? ud.game : ud.kind, s = STAND[k] || [0, 3];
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
  unlockMouse(); if (roam) endRoam();
  const ud = o.userData, dst = standPoint(o), path = pathTo(dst);
  let len = 0; for (let i = 1; i < path.length; i++) len += path[i].distanceTo(path[i - 1]);
  const dur = lite ? Math.min(1100, 400 + len * 18) : Math.min(2000, 700 + len * 28);
  const p = new THREE.Vector3(); o.getWorldPosition(p);
  const isDoor = ud.kind === 'door' || ud.kind === 'private' || ud.kind === 'classic';
  const lookAt = ud.kind === 'wheel' ? new THREE.Vector3(p.x, 5.2, p.z) : isDoor ? new THREE.Vector3(p.x, 2.4, p.z) : new THREE.Vector3(p.x, ud.kind === 'shop' ? 1.8 : 1.0, p.z + 0.2);
  const toPos = ud.kind === 'wheel' ? new THREE.Vector3(p.x, 5.0, p.z + 14) : isDoor ? new THREE.Vector3(p.x, 3.2, p.z + 8.5) : new THREE.Vector3(lookAt.x, ud.game === 'slots' ? 3.6 : 4.6, lookAt.z + (ud.game === 'slots' ? 7.5 : 7.2));
  if (G5ON && ud.kind === 'gifts') { toPos.set(TREE5.x + 10.5, 4.4, TREE5.z + 1.2); lookAt.set(TREE5.x + 2.8, 2.0, TREE5.z); }
  if (G5ON && (ud.kind === 'axe' || ud.kind === 'archery')) { const lx = p.x + (ud.kind === 'axe' ? -4.75 : 4.75); lookAt.set(lx, UP5 + 1.6, p.z); toPos.set(lx, UP5 + 2.8, p.z + 8.8); }
  if (G5ON && ud.kind === 'leaders') { lookAt.set(LOUNGE5.x - 0.2, 4.1, LOUNGE5.z); toPos.set(LOUNGE5.x - 11.5, 3.4, LOUNGE5.z); }
  if (G5ON && ud.kind === 'darts') { lookAt.set(DARTS5.x - 0.2, 1.7, DARTS5.z); toPos.set(DARTS5.x - 9.4, 3.7, DARTS5.z + 0.4); }
  if (G5ON && ud.kind === 'bar') { const st = barSeatFor(dst); if (st) { lookAt.set(BAR5.x, 1.6, BAR5.z); toPos.set(st.x + (st.x - BAR5.x) * 0.55, 2.9, st.z + (st.z - BAR5.z) * 0.55); } }
  let sit = null;
  if (G5ON && ud.kind === 'bar') { const st = barSeatFor(dst); if (st) sit = { bar: st }; }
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
  if (s.bar) { const st = s.bar; me.position.set(st.x, 0.45, st.z); me.scale.setScalar(1.1); me.rotation.y = st.ry; mePos.set(st.x, 0, st.z); if (meTag) meTag.position.set(st.x, 2.6, st.z); barSit5(st); return; }
  me.position.set(s.w.x, 0.62, s.w.z); me.scale.setScalar(0.95); me.rotation.y = Math.atan2(-s.sx, -s.sz);
  mePos.set(s.w.x, 0, s.w.z); if (meTag) meTag.position.set(s.w.x, 2.55, s.w.z);
}
function standUp() {
  if (!me || !seated) return; seated = false;
  me.scale.setScalar(1.25); me.position.y = meY;
}
/* ---------------- open-world walking (WASD / arrows / touch stick) ---------------- */
const keys = {}, stick = { x: 0, y: 0 };
let solids = [], roam = null, roamYaw = 0, roamPitch = 0, roamZoom = 1, obst = null, nearObj = null;
function obstacles() {
  // a box (or a circle for round things) per thing you can bump into, sized tight to its footprint
  if (obst) return obst; obst = [];
  const b = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
  for (const o of picks) { b.setFromObject(o); b.getCenter(c); b.getSize(sz); const k = o.userData.kind; if (k === 'door' || k === 'private' || k === 'classic') continue;
    if (k === 'gifts' || k === 'darts' || k === 'leaders' || k === 'axe' || k === 'archery') continue;
    if (k === 'bar') { obst.push({ x: c.x, z: c.z, r: BAR5.r + 1.15 }); continue; }
    if (k === 'wheel') obst.push({ x: c.x, z: c.z, r: Math.min(5.2, Math.max(sz.x, sz.z) * 0.42) + 0.2 });
    else obst.push({ x: c.x, z: c.z, rx: Math.max(0.3, sz.x / 2 - 0.15), rz: Math.max(0.3, sz.z / 2 - 0.15), box: true, lvl: o.userData.lvl || 0 }); }
  for (const b of solids) obst.push(b.r ? Object.assign({}, b) : Object.assign({ box: true }, b));
  return obst;
}
const ME_R = 0.38;
// push a point out of everything it overlaps (also gets you out if you somehow ended up inside)
function resolve(nx, nz, lv) {
  lv = lv || 0;
  for (let pass = 0; pass < 3; pass++) for (const o of obstacles()) {
    const ol = o.lvl || 0; if (lv === 's' || (ol !== lv && ol !== 2)) continue;
    if (o.box) {
      const px = Math.max(o.x - o.rx, Math.min(o.x + o.rx, nx)), pz = Math.max(o.z - o.rz, Math.min(o.z + o.rz, nz)), dx = nx - px, dz = nz - pz, dd = Math.hypot(dx, dz);
      if (dd >= ME_R) continue;
      if (dd > 1e-4) { nx = px + dx / dd * ME_R; nz = pz + dz / dd * ME_R; continue; }
      // inside the box: leave by the nearest side
      const l = nx - (o.x - o.rx), r = (o.x + o.rx) - nx, f = nz - (o.z - o.rz), bk = (o.z + o.rz) - nz, m = Math.min(l, r, f, bk);
      if (m === l) nx = o.x - o.rx - ME_R; else if (m === r) nx = o.x + o.rx + ME_R; else if (m === f) nz = o.z - o.rz - ME_R; else nz = o.z + o.rz + ME_R;
    } else { const dx = nx - o.x, dz = nz - o.z, dd = Math.hypot(dx, dz), rr = o.r + ME_R - 0.2; if (dd < rr) { nx = o.x + dx / (dd || 1) * rr; nz = o.z + (dd ? dz / dd : 1) * rr; } }
  }
  return [Math.max(-WALL_X + 1, Math.min(WALL_X - 1, nx)), Math.max(WALL_Z + 1.2, Math.min(FRONT_Z - 1, nz))];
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
  if (d.l < 0.01 && Math.abs(d.tx) < 0.01 && !roam) return false;
  if (!me || bd || shopFocus || (camAnim && !camAnim.home) || walk || wheelSpin || camHeld) return false;
  if (!roam) { roam = { cam: cam.position.clone(), look: lookNow.clone() }; if (seated) { standUp(); if (lastStand) { mePos.copy(lastStand); } } camAnim = null; unstick(); }
  const sec = Math.min(0.05, dt / 1000), sp = 7.5 * sec;
  // W / S walk, A / D step sideways, the mouse (or arrow keys) turns you
  if (Math.abs(d.tx) > 0.01) roamYaw -= d.tx * 2.4 * sec;
  if (d.l > 0.01) {
    const cy = Math.cos(roamYaw), sy = Math.sin(roamYaw);
    const vx = (d.z * sy + d.x * cy) * sp, vz = (d.z * cy - d.x * sy) * sp;
    let [nx, nz] = resolve(mePos.x + vx, mePos.z + vz, lvl5(meY));
    if (G5ON) {   // stairs and the balcony: only move where there's a floor within a step of where you are
      let y = surf5(nx, nz, meY);
      if (y == null) { y = surf5(nx, mePos.z, meY); if (y != null) nz = mePos.z; else { y = surf5(mePos.x, nz, meY); if (y != null) nx = mePos.x; else { nx = mePos.x; nz = mePos.z; y = meY; } } }
      meY = y;
    }
    mePos.set(nx, 0, nz);
    me.position.set(mePos.x, meY + Math.abs(Math.sin(t * 0.018)) * 0.16 * d.l, mePos.z);
    roam.face = d.z > 0.3 ? null : Math.atan2(vx, vz);
  } else { me.position.y = meY + (me.position.y - meY) * 0.8; roam.face = null; }
  { let dr = (roam && roam.face != null ? roam.face : roamYaw + Math.PI) - me.rotation.y; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; me.rotation.y += dr * (1 - Math.exp(-dt / 60)); }
  if (meTag) meTag.position.set(mePos.x, 2.5 + me.position.y, mePos.z);
  // follow camera: behind and above, turned by roamYaw
  // drag to orbit and tilt, scroll or pinch to zoom
  const tall = innerWidth / Math.max(1, innerHeight) < 0.8, dist = (tall ? 7.6 : 6.6) * roamZoom, fov = tall ? 70 : 60;
  const el = 0.5 + roamPitch, hgt = 1.4 + Math.sin(el) * dist, flat = Math.cos(el) * dist;
  const off = new THREE.Vector3(Math.sin(roamYaw) * flat, hgt + meY, Math.cos(roamYaw) * flat), want = mePos.clone().add(off);
  // never let the follow camera leave the room (that's how you'd see through a wall)
  want.x = Math.max(-WALL_X + 0.5, Math.min(WALL_X - 0.5, want.x)); want.z = Math.max(WALL_Z + 0.5, Math.min(FRONT_Z + 0.2, want.z)); want.y = Math.min(ceilH() - 0.5, want.y);
  if (G5ON && inMezz5(want.x, want.z)) { if (meY < UP5 - 0.6) want.y = Math.min(want.y, UP5 - 0.9); else want.y = Math.max(want.y, UP5 + 1.0); }
  const kc = 1 - Math.exp(-dt / 55);
  cam.position.lerp(want, kc); lookNow.lerp(new THREE.Vector3(mePos.x - Math.sin(roamYaw) * 4, meY + 1.6 + roamPitch * 1.5, mePos.z - Math.cos(roamYaw) * 4), kc);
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
function unstick() { if (!me) return; if (G5ON && surf5(mePos.x, mePos.z, meY) == null) meY = 0; let [x, z] = resolve(mePos.x, mePos.z, lvl5(meY)); if (G5ON && surf5(x, z, meY) == null) { meY = 0; [x, z] = resolve(mePos.x, mePos.z, 0); } if (G5ON) meY = surf5(x, z, meY) || 0; mePos.set(x, 0, z); me.position.x = x; me.position.z = z; me.position.y = meY; }
function startRoam() { if (roam || !me) return; roam = { t: performance.now() }; unstick(); me.rotation.y = roamYaw + Math.PI; if (opts.onRoam) opts.onRoam(true); }
function useNear() { if (roam && nearObj && !walk && !camAnim) { const o = nearObj; endRoam(); travel(o); return true; } return false; }
function endRoam() { unlockMouse(); const was = !!roam; roam = null; if (nearObj) { nearObj = null; if (opts.onNear) opts.onNear(null); } if (was && opts.onRoam) opts.onRoam(false); }
function onKey(e) {
  if (!mounted || !mounted.isConnected || bd) return;
  const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable)) return;
  const k = (e.key || '').toLowerCase(); const down = e.type === 'keydown';
  if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys[k] = down; if (down && opts.onRoam && !roam) opts.onRoam(true); e.preventDefault(); }
  if (down && (k === 'e' || k === 'enter' || k === ' ') && roam) { if (useNear()) e.preventDefault(); }
  if (down && k === 'f' && !e.repeat) { const r = useProp(); if (r && opts.onProp) opts.onProp(r); }
  if (down && k === 'g' && !e.repeat && opts.onPrankKey) opts.onPrankKey();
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
      if (c.sit) { if (c.wait <= 0) { c.sit.by = null; c.sit = null; c.av.position.set(c.pos.x, 0, c.pos.z); c.wait = 1500; } continue; }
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
    if (!tgt && c.bar) { const st = c.bar; c.bar = null; c.path = null; c.sit = st; c.av.position.set(st.x, 0.42, st.z); c.av.rotation.y = st.a + Math.PI; c.wait = 9000 + Math.random() * 15000; c.tag.position.set(st.x, 2.75, st.z); continue; }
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
  bdNames = null; if (!bd) return; for (const x of bd.hidden) x.visible = true; bd = null; if (cam) { cam.clearViewOffset(); cam.updateProjectionMatrix(); } if (liveGroup) liveGroup.visible = true; if (bdPeople) { scene.remove(bdPeople); bdPeople = null; } bdKey = ''; if (me) me.visible = true; if (meTag) meTag.visible = true;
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
  const pos = t ? new THREE.Vector3(fp.x, tall ? 7 : 4.4, fp.z + fp.rz + (tall ? 3 : 1.3)) : new THREE.Vector3(0, 3.6, 14.2);
  const aim = new THREE.Vector3(fp.x, 0.4, fp.z + (tall ? 0.6 : 0.45)), dir = aim.clone().sub(pos);
  const base = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
  if (liveGroup) liveGroup.visible = false;
  bd = { hidden: [], table: t, fp, pos, yaw: 0, pitch: base, ty: 0, tp: base, base, rel: 0 };
  camAnim = null; cam.position.copy(pos); cam.fov = tall ? 62 : 46; applyInset(); bdAim(1);
  // back the camera off until the whole table (chairs included) fits above the controls at the bottom
  if (t) { const back = pos.clone().sub(aim).normalize().multiplyScalar(0.2), v = new THREE.Vector3(), pts = (t.userData.seats || []).map(([sx, sz]) => { const w = new THREE.Vector3(sx, 0, sz).applyMatrix4(t.userData.P); return [w.x, w.z]; });
    // keep every seat above the controls docked at the bottom (about 300px on a desktop screen)
    const lim = tall ? 56 : Math.max(48, Math.min(64, 100 * (1 - 250 / Math.max(500, innerHeight)) - 2));
    for (let k = 0; k < 70; k++) { cam.updateMatrixWorld(); let ok = true;
      for (const [x, z] of pts) { v.set(x, 1, z).project(cam); const sx = (v.x + 1) * 50, sy = (1 - v.y) * 50; if (sx < (tall ? 1 : 6) || sx > (tall ? 99 : 94) || sy < 12 || sy > lim) ok = false; }
      if (ok) break; pos.add(back); bdAim(1); } }
  camHeld = true; shadowDirty = 2;
}
// the other players at your table, as 3D characters in the seats around you (you're the front seat)
let bdPeople = null, bdKey = '';
let bdNames = null;
function seatPeople(list) {
  const key = JSON.stringify(list || []); if (key === bdKey && bdPeople) return; bdKey = key;
  if (bdPeople) { scene.remove(bdPeople); bdPeople = null; }
  if (!bd || !bd.table || !list || !list.length) return;
  const o = bd.table, P = o.userData.P || o.matrixWorld, seats = o.userData.seats || [];
  if (list[0] && list[0].sx != null) {   // the table screen told us exactly where each player sits
    bdPeople = new THREE.Group(); add(bdPeople);
    list.forEach(p => { const a = avatar(p.look || dressFor(p.name), { seed: p.name }), w = new THREE.Vector3(p.sx, 0, p.sz).applyMatrix4(P); a.position.set(w.x, 0.62, w.z); a.rotation.y = Math.atan2(-p.sx, -p.sz) + (p.ry || 0); a.scale.setScalar(0.95); bdPeople.add(a); });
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
  pick.forEach((x, k) => { const p = list[k], a = avatar(p.look || dressFor(p.name), { seed: p.name }); a.position.set(x.v.x, 0.62, x.v.z); a.rotation.y = Math.atan2(-x.sx, -x.sz); a.scale.setScalar(0.95); bdPeople.add(a);
    // someone new at the table walks over from the casino floor and sits down, instead of popping in
    if (prev && !prev.has(p.name)) { const out = new THREE.Vector3(x.v.x - center.x, 0, x.v.z - center.z).normalize(), from = new THREE.Vector3(x.v.x + out.x * 6, 0, x.v.z + out.z * 6), to = new THREE.Vector3(x.v.x, 0.62, x.v.z), ry = a.rotation.y, t0 = performance.now(), grp = bdPeople;
      a.position.copy(from); anim.push(function walkIn(t) { if (bdPeople !== grp || t - t0 > 4000) { const ix = anim.indexOf(walkIn); if (ix >= 0) anim.splice(ix, 1); return; } const k2 = Math.min(1, (t - t0) / 2600); a.position.lerpVectors(from, to, k2); a.position.y = k2 < 1 ? Math.abs(Math.sin(t * 0.014)) * 0.12 + 0.62 * Math.max(0, (k2 - 0.85) / 0.15) : 0.62; a.rotation.y = k2 < 0.85 ? Math.atan2(to.x - from.x, to.z - from.z) : ry; needs = true; shadowDirty = 1; }); }
  });
  shadowDirty = 2; needs = true;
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
  const cp = Math.cos(bd.pitch); lookNow.set(bd.pos.x - Math.sin(bd.yaw) * cp * 10, bd.pos.y + Math.sin(bd.pitch) * 10, bd.pos.z - Math.cos(bd.yaw) * cp * 10);
  cam.position.copy(bd.pos); cam.lookAt(lookNow); needs = true;
  if (window.__feltOnCam) try { window.__feltOnCam(); } catch (e) {}
}
// keep the table centred in the part of the screen the side panel doesn't cover
let viewInset = 0;
function setInset(px) { px = Math.max(0, Math.round(px || 0)); if (px === viewInset || !cam || !R) return; viewInset = px; applyInset(); if (bd) bdAim(1); }
function applyInset() { if (!cam || !R) return; const w = R.domElement.clientWidth || innerWidth, h = R.domElement.clientHeight || innerHeight; if (bd && viewInset > 0) cam.setViewOffset(w + viewInset, h, viewInset, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
// where a point on your table (table-local coords) is on screen, in % of the view
const _tp = new THREE.Vector3();
function tableToScreen(lx, ly, lz) {
  if (!bd || !bd.table || !cam) return null;
  _tp.set(lx, ly, lz).applyMatrix4(bd.table.userData.P).project(cam);
  return { x: (_tp.x + 1) * 50, y: (1 - _tp.y) * 50, on: _tp.z < 1 };
}
function tableBox() { if (!bd || !bd.table) return null; const P = bd.table.userData.P, fp = bd.fp; const o = new THREE.Vector3().setFromMatrixPosition(P); return { cx: fp.x - o.x, cz: fp.z - o.z, rx: fp.rx, rz: fp.rz }; }
// look around from your seat (drag), or snap back to the table
function lookAround(on) { if (!bd) return; bd.look = !!on; if (!on) { bd.ty = 0; bd.tp = bd.base; unlockMouse(); } else if (R && R.domElement.requestPointerLock && matchMedia('(pointer:fine)').matches) { try { const p = R.domElement.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } }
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
function onDown(e) { if (locked()) { down = null; if (bd) { unlockMouse(); return; } if (e.button === 0) useNear(); return; } down = { x: e.clientX, y: e.clientY, pan: panTarget, yaw: roamYaw, pitch: roamPitch, by: bd ? bd.ty : 0, bp: bd ? bd.tp : 0 }; moved = 0; }
function onMove(e) {
  if (locked() && bd) { bd.ty -= (e.movementX || 0) * 0.0026; bd.tp = Math.max(-1.2, Math.min(0.6, bd.tp - (e.movementY || 0) * 0.0022)); bd.rel = 0; return; }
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
  if (!mounted.isConnected) { unmount(); return; }   // the page moved on to a table
  const dt = lastT ? t - lastT : 16; lastT = t; tune(dt);
  walkStep(t);
  if (roamStep(t, dt)) { /* the follow camera is handled in roamStep */ }
  else if (camAnim) {
    const k = Math.min(1, (t - camAnim.t0) / camAnim.dur), e = ease(k);
    cam.position.lerpVectors(camAnim.fromP, camAnim.toP, e); lookNow.lerpVectors(camAnim.fromL, camAnim.toL, e);
    cam.fov = camAnim.fromF + (camAnim.toF - camAnim.fromF) * e; cam.updateProjectionMatrix(); cam.lookAt(lookNow);
    if (k >= 1) { const d = camAnim.done; camAnim = null; d && d(); }
  } else if (bd) {
    if (!down && !bd.look && bd.rel && performance.now() - bd.rel > 2600) { bd.ty = 0; bd.tp = bd.base; bd.rel = 0; }
    if (Math.abs(bd.ty - bd.yaw) + Math.abs(bd.tp - bd.pitch) > 0.0005) bdAim(1 - Math.exp(-dt / 90));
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
  stepPeers(dt); if (bubbles.length) stepBubbles();
  for (const f of anim) f(t);
  stepProps(); stepFun(t, dt);
  fadeTags();
  if (meBlob && me) { meBlob.position.x = me.position.x; meBlob.position.z = me.position.z; meBlob.visible = me.visible; }
  if (R.shadowMap.enabled && shadowDirty > 0) { R.shadowMap.needsUpdate = true; if (shadowDirty > 0) shadowDirty--; }
  if (composer && Q.bloom) composer.render(); else R.render(scene, cam);
}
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
  for (const sp of list) { const d = sp.position.distanceTo(cam.position), a = Math.max(0, Math.min(1, (d - 9.5) / 5, roam ? (27 - d) / 4 : 1)); sp.material.opacity = sp === meTag ? Math.max(a, 0) : a; sp.visible = a > 0.02; }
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
    R.domElement.addEventListener('wheel', e => { if (!roam) return; e.preventDefault(); roamZoom = Math.max(0.5, Math.min(1.9, roamZoom * Math.exp(e.deltaY * 0.0012))); }, { passive: false });
    R.domElement.addEventListener('pointerleave', () => { if (!down) setHover(null); });
    addEventListener('resize', resize);
    R.domElement.style.touchAction = 'none'; R.domElement.className = 'c3d';
  }
  Q.dpr = Math.min(devicePixelRatio || 1, lite ? 1 : 1.5);   // 1.5x looks as sharp as 2x on a laptop with AA, at ~45% fewer pixels Q.n = 0; Q.sum = 0; Q.warm = 0; Q.done = false; Q.undo = null; R.setPixelRatio(Q.dpr);
  mounted = el; el.appendChild(R.domElement);
  backdropOff(); camAnim = null; camHeld = false; walk = null; panX = panTarget = 0; shopFocus = false; if (roam) endRoam();
  if (!scene || scene.userData.theme !== tk || scene.userData.lite !== lite) { themeKey = tk; T = THEMES[tk]; build(); scene.userData.theme = tk; scene.userData.lite = lite; }
  resize(); setHover(null);
  if (opts.thirdPerson) { roamYaw = 0; startRoam(); const off = new THREE.Vector3(0, 3.9, 6.6); cam.position.copy(mePos).add(off); lookNow.set(mePos.x, 1.9, mePos.z - 5); cam.lookAt(lookNow); }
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
const DARTS5 = { x: 47.2, z: 16 };
const PR5 = { x0: -48, x1: -24.5, z0: -30, z1: 2, door0: -14, door1: -6 };   // poker room walls and its doorway
const LAYOUT5 = [
  { kind: 'table', game: 'poker', slot: 0, num: 1, x: -41, z: -21, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 1, num: 2, x: -30.4, z: -21, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 2, num: 3, x: -41, z: -7.5, label: "HOLD'EM" },
  { kind: 'table', game: 'poker', slot: 3, num: 4, x: -30.4, z: -7.5, label: "HOLD'EM" },
  { kind: 'table', game: 'blackjack', slot: 0, num: 5, x: -12.2, z: 1, label: 'BLACKJACK' },
  { kind: 'table', game: 'blackjack', slot: 1, num: 6, x: -12.2, z: -10.5, label: 'BLACKJACK' },
  { kind: 'table', game: 'inbetween', slot: 0, num: 7, x: -8.6, z: -21.2, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'inbetween', slot: 1, num: 8, x: 8.6, z: -21.2, label: 'IN-BETWEEN' },
  { kind: 'table', game: 'craps', slot: 0, num: 9, x: 12.2, z: 1.6, label: 'CRAPS' },
  { kind: 'table', game: 'roulette', slot: 0, num: 10, x: 12.2, z: -10.5, label: 'ROULETTE' }
];
// slot pods: two banks back to back, machines facing out on both sides (how real floors cluster slots)
for (const [c, z] of [[30.5, -21], [41.5, -21], [30.5, -7], [41.5, -7]]) {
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
// a classic patterned casino carpet: a repeating medallion on a rich ground (low contrast so it doesn't shimmer)
function carpet5(base, a, b, rep) {
  return floorTexOf((g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const s = w / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const cx = i * s + s / 2, cy = j * s + s / 2;
      g.strokeStyle = a; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, s * 0.34, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, s * 0.22, 0, Math.PI * 2); g.stroke();
      g.fillStyle = b; for (let k = 0; k < 8; k++) { const an = k / 8 * Math.PI * 2; g.beginPath(); g.ellipse(cx + Math.cos(an) * s * 0.28, cy + Math.sin(an) * s * 0.28, s * 0.07, s * 0.035, an, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = a; g.beginPath(); g.arc(cx, cy, s * 0.06, 0, Math.PI * 2); g.fill();
      g.strokeStyle = b; g.lineWidth = 2; g.beginPath(); g.moveTo(i * s, j * s + s / 2); g.lineTo(i * s + s / 2, j * s); g.lineTo(i * s + s, j * s + s / 2); g.lineTo(i * s + s / 2, j * s + s); g.closePath(); g.stroke();
    }
    noise(g, w, h, 9000, 0.05);
  }, rep);
}
function marble5(rep, light) {
  return floorTexOf((g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, light ? '#d9d2c4' : '#7d7468'); gr.addColorStop(1, light ? '#c4bba9' : '#5e574d'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 50; i++) { g.strokeStyle = Math.random() < 0.3 ? `rgba(214,178,110,${0.12 + Math.random() * 0.15})` : `rgba(${light ? '120,110,96' : '230,224,210'},${0.05 + Math.random() * 0.1})`; g.lineWidth = 0.5 + Math.random() * 2; g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.4) * 90; y += (Math.random() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = light ? 'rgba(90,80,64,.35)' : 'rgba(40,34,28,.5)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
    noise(g, w, h, 8000, 0.03);
  }, rep);
}
// a flat floor piece; layers stack at clearly separate heights so nothing flickers
function slab(x, z, w, d, material, y) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = !lite; add(m); return m; }
const repMat = (tex, w, d, tile, opt) => { const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / tile, d / tile); return new THREE.MeshPhysicalMaterial(Object.assign({ map: t, roughness: 0.9 }, opt || {})); };

// ---------- the room ----------
function shell5() {
  const { brass, stone } = mat5(), CH = ceilH(), W = WALL_X, Z0 = WALL_Z, Z1 = FRONT_Z + 0.6;
  const D = Z1 - Z0, cz = (Z0 + Z1) / 2;
  // floor layers: 0 = base carpet, 0.01 = zone carpets / stone, 0.02 = marble aisles, 0.03 = brass inlays
  const baseC = carpet5('#3a0f16', '#b88a4a', '#6b1a24');
  slab(0, cz, W * 2, D, repMat(baseC, W * 2, D, 3.2), 0);
  const pitC = carpet5('#1c1a3a', '#c8a062', '#2e2a5a');
  slab(0, (LOOP.z0 + LOOP.w + LOOP.z1 - LOOP.w) / 2, (LOOP.x1 - LOOP.w) * 2, (LOOP.z1 - LOOP.z0) - LOOP.w * 2, repMat(pitC, 1, 1, 3.6 / 34), 0.01).material.map.repeat.set(34 / 3.6, 44 / 3.6);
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
  const med = new THREE.Mesh(new THREE.RingGeometry(2.6, 2.8, 96), new THREE.MeshBasicMaterial({ color: T.trim })); med.rotation.x = -Math.PI / 2; med.position.set(0, 0.03, 29.5); add(med);
  const star = new THREE.Shape(); for (let k = 0; k < 16; k++) { const r = k % 2 ? 0.6 : 2.4, a = k / 16 * Math.PI * 2; k ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const st = new THREE.Mesh(new THREE.ShapeGeometry(star), new THREE.MeshBasicMaterial({ color: T.trim, transparent: true, opacity: 0.55 })); st.rotation.x = -Math.PI / 2; st.position.set(0, 0.031, 29.5); add(st);
  // walls: walnut panels with a dark base; the front wall has the glass doors
  const wallTex = canvasTex(1024, 512, (g, ww, hh) => {
    for (let i = 0; i < 32; i++) { const x = i * 32, c = new THREE.Color(T.wall).offsetHSL(0, 0, (Math.random() - 0.5) * 0.04); g.fillStyle = '#' + c.getHexString(); g.fillRect(x, 0, 32, hh);
      for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(20,10,4,${0.08 + Math.random() * 0.1})`; g.lineWidth = 1; g.beginPath(); const xx = x + Math.random() * 30; g.moveTo(xx, 0); g.bezierCurveTo(xx + 4, hh / 3, xx - 4, 2 * hh / 3, xx + 2, hh); g.stroke(); }
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 30, 0, 2, hh); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, hh * 0.82, ww, hh * 0.18);
    g.fillStyle = '#' + new THREE.Color(T.trim).getHexString(); g.fillRect(0, hh * 0.815, ww, 4); g.globalAlpha = 0.5; g.fillRect(0, hh * 0.06, ww, 3); g.globalAlpha = 1;
  });
  const wm = (len) => { const t = wallTex.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 12, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }); };
  // walls are boxes (not planes) so the camera never sees through them, even pressed right up against one
  const wall = (x, z, lx, lz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(lx, CH, lz), wm(Math.max(lx, lz))); b.position.set(x, CH / 2, z); add(b); };
  wall(0, Z0 - 0.3, W * 2 + 1.2, 0.6); wall(-W - 0.3, cz, 0.6, D + 1.2); wall(W + 0.3, cz, 0.6, D + 1.2);
  wall(-W / 2 - 4, Z1 + 0.3, W - 8, 0.6); wall(W / 2 + 4, Z1 + 0.3, W - 8, 0.6);
  { const hd = new THREE.Mesh(new THREE.BoxGeometry(16, CH - 6.3, 0.6), wm(16)); hd.position.set(0, 6.3 + (CH - 6.3) / 2, Z1 + 0.3); add(hd); }
  entrance5(Z1);
  // ceiling: a coffered grid with downlights, taller domes over the pit and the conservatory skylight
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(W * 2 + 1, 0.2, D + 1), new THREE.MeshStandardMaterial({ color: T.ceil, roughness: 1 })); ceil.position.set(0, CH + 0.1, cz); ceil.userData.ceil = true; add(ceil);
  ceiling5(CH);
  // columns around the room and along the racetrack
  const colM = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.45, metalness: 0.3 });
  const cols = [];
  for (const z of [-30, -18, -6, 6, 18, 30]) { cols.push([-W + 0.9, z], [W - 0.9, z]); }
  for (const x of [-24, -12, 12, 24]) cols.push([x, Z0 + 0.9]);   // (±36 left out: the axe and archery ranges and their signs sit there)
  for (const [x, z] of [[LOOP.x0 - 0.9, LOOP.z1 + 0.9], [LOOP.x1 + 0.9, LOOP.z1 + 0.9]]) cols.push([x, z]);   // (the back two made way for the staircases)
  for (const [x, z] of cols) {
    inst('c5', () => new THREE.CylinderGeometry(0.55, 0.6, 1, 32), colM, M4(x, CH / 2, z, 0, 0, 0, 1, CH, 1));
    for (const y of [0.3, CH - 0.4]) inst('c5cap', () => new RoundedBoxGeometry(1.6, 0.6, 1.6, 3, 0.1), colM, M4(x, y, z));
    inst('c5ring', () => new THREE.TorusGeometry(0.62, 0.04, 8, 32), brass, M4(x, 2.2, z, Math.PI / 2), { noShadow: true });
    solids.push({ x, z, rx: 0.75, rz: 0.75, lvl: inMezz5(x, z) ? 2 : 0 });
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
  const beam = new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 0.6 }), { brass } = mat5();
  const lightM = new THREE.MeshBasicMaterial({ color: 0xffe2b5, toneMapped: false });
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
      for (let i = 0; i < 170; i++) {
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
  for (const [x, z] of [[-12.2, -4.5], [12.2, -4.5], [-35.7, -14], [0, -21]]) {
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
  sign('POKER ROOM', P.x1 + 0.25, 4.1, dz, '#7fe0d6', 5.6, Math.PI / 2);
  for (const z of [P.door0, P.door1]) inst('prPost', () => new THREE.CylinderGeometry(0.12, 0.12, 3.6, 16), brass, M4(P.x1, 1.8, z));
  // host stand outside the doorway, with a board of the live tables
  const host = new THREE.Mesh(new RoundedBoxGeometry(0.9, 1.15, 1.6, 3, 0.08), wood); host.position.set(P.x1 + 1.2, 0.58, P.door0 - 1.4); add(shadowy(host));
  const lampG = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), mat5().glow); lampG.position.set(P.x1 + 1.2, 1.3, P.door0 - 1.4); add(lampG);
  solids.push({ x: P.x1 + 1.2, z: P.door0 - 1.4, rx: 0.55, rz: 0.9 });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.2), new THREE.MeshBasicMaterial({ map: boardTex('POKER ROOM', ["TABLES 1–4 · NO-LIMIT HOLD'EM", 'Real players replace the house bots', 'Pick a table and sit down'], '#7fe0d6'), toneMapped: false }));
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
function conservatory5() {
  const { brass } = mat5(), CH = ceilH();
  // skylight: a night sky through glass panes, held by brass ribs
  const x0 = -48, x1 = -24.5, z0 = 6.5, z1 = FRONT_Z + 0.6, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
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
  bedAt(-46.5, 20, 2.2, 22, 0); bedAt(-36, 34.6, 22, 1.6, 1); bedAt(-36, 8, 22, 1.4, 2);
  // poinsettia urns along the racetrack side, with gaps to walk in
  for (const z of [9.5, 16, 26, 32.5]) { inst('cvUrn', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(-24.8, 0.55, z)); poinsettia5(-24.8, 1.05, z, z); solids.push({ x: -24.8, z, rx: 0.8, rz: 0.8 }); }
  // lantern posts
  for (const [x, z] of [[-29, 12], [-29, 29], [-43, 12], [-43, 29]]) { inst('cvLp', () => new THREE.CylinderGeometry(0.06, 0.1, 3.2, 10), brass, M4(x, 1.6, z)); inst('cvLg', () => new THREE.SphereGeometry(0.28, 16, 12), mat5().glow, M4(x, 3.35, z), { noShadow: true }); solids.push({ x, z, rx: 0.25, rz: 0.25 }); }
  sign('CONSERVATORY', -24.4, 7.4, 21, '#e9c98a', 6.4, Math.PI / 2);
  // snow drifting down through the skylight
  if (!lite) {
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
  const frame = new THREE.Mesh(new RoundedBoxGeometry(0.25, 4.6, 8.4, 3, 0.08), M.wood); frame.position.set(0.05, 4.3, 0); g.add(frame);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.75, 8.55), brass); trim.position.set(0.12, 4.3, 0); g.add(trim);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.9, 3.55), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.set(-0.09, 4.3, 0); scr.rotation.y = -Math.PI / 2; g.add(scr);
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
  sign('THE LOUNGE', x - 0.3, 7.3, z, '#e9c98a', 5.2, -Math.PI / 2);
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
  for (const [x, z] of [[-13, -33], [13, -33], [-3.4, 27], [3.4, 27], [-3.4, 33], [3.4, 33], [-17.5, 26.5], [17.5, 26.5]]) {
    inst('apot', () => new THREE.CylinderGeometry(0.75, 0.55, 1.1, 24), pot, M4(x, 0.55, z));
    inst('aring', () => new THREE.TorusGeometry(0.76, 0.04, 6, 32), brass, M4(x, 1.1, z, Math.PI / 2), { noShadow: true });
    plant5(x, 1.0, z, x * 7 + z);
    solids.push({ x, z, rx: 0.8, rz: 0.8 });
  }
  // benches facing the water wall
  for (const x of [-6, 6]) { const b = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.5, 0.9, 3, 0.12), new THREE.MeshStandardMaterial({ color: 0x1f3f44, roughness: 0.8 })); b.position.set(x, 0.4, -34.5); add(shadowy(b)); solids.push({ x, z: -34.5, rx: 1.7, rz: 0.55 }); }
}

// ---------- wayfinding signs hanging over the racetrack ----------
function signs5() {
  const wood = M.wood, { brass } = mat5(), CH = ceilH();
  for (const [x, z, txt, col, ry] of [[-19.5, 14, '← POKER ROOM · CONSERVATORY', '#7fe0d6', 0], [19.5, 14, 'SLOTS · SHOP · DARTS →', '#e9c98a', 0], [0, -29.2, 'THE OVERLOOK · AXE THROWING · ARCHERY', '#e9c98a', Math.PI]]) {
    // the back sign is fixed to the bridge fascia (no hanging rods through the overlook)
    const onBridge = z < -20, W = onBridge ? 9 : 6.4, Y = onBridge ? UP5 - 1.05 : 6.4;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.9, 0.25), wood); bar.position.set(x, Y, z); bar.rotation.y = ry; add(bar);
    if (!onBridge) for (const sx of [-1, 1]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, CH - Y - 0.4, 6), brass); rod.position.set(x + sx * (W / 2 - 0.3) * Math.cos(ry), (CH + Y + 0.4) / 2, z); add(rod); }
    const t = canvasTex(Math.round(96 * W / 0.86), 96, (g, w, h) => { g.fillStyle = '#0a0d14'; g.fillRect(0, 0, w, h); let fs = 50; g.font = '700 ' + fs + 'px Inter, Arial, sans-serif'; while (g.measureText(txt).width > w - 40 && fs > 24) { fs -= 2; g.font = '700 ' + fs + 'px Inter, Arial, sans-serif'; } g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = col; g.fillText(txt, w / 2, h / 2 + 2); });
    for (const sd of [1, -1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.86), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(x, Y, z + 0.13 * sd); if (sd < 0) f.rotation.y = Math.PI; add(f); }
  }
  // a lit SLOTS header over the slot pods
  sign('SLOTS', 36, 8.2, -27, '#ff7a6b', 7, 0);
}

// ---------- the whole floor ----------
function build5() {
  shell5();
  for (const L of LAYOUT) {
    const info = { kind: 'table', game: L.game, slot: L.slot, label: L.label, num: L.num };
    const o = L.game === 'poker' ? pokerTable(L.x, L.z, Object.assign(info, { label: 'FELT  ·  ' + L.num })) : L.game === 'blackjack' ? bjTable(L.x, L.z, info) : L.game === 'inbetween' ? ibTable(L.x, L.z, info) : L.game === 'roulette' ? rouletteTable(L.x, L.z, info) : L.game === 'craps' ? crapsTable(L.x, L.z, info) : slotBank(L.x, L.z, 4, info, L.ry || 0);
    o.userData.label = L.label; tableObjs[L.game + L.slot] = o;
    if (o.userData.dealer) { const [dx, dz] = o.userData.dealer, w = new THREE.Vector3(dx, 0, dz).applyMatrix4(o.userData.P), d = avatar({ body: 'b_tux' }, { dealer: true }); d.position.set(w.x, 0, w.z); d.scale.setScalar(1.05); add(d); }
    if (L.num) tableSign(o, L.num, L.game);
  }
  grandWheel(0, 11);
  waterWall(); pokerRoom5(); bar5(BAR5.x, BAR5.z); conservatory5(); darts5(); lounge5(); mezz5(); range5('axe'); range5('archery'); overlook5(); decor5(); promenade5(); signs5();
  cashier(36, 31.5); inviteKiosk(8.5, 30); boutique(SHOP_X, 15.5);
  pitPodium(0, -21.2);
  doorway(scene, CLASSIC_X, BACK_Z, { kind: 'classic' }, 'CLASSIC FELT', 'Casual · free chips · room codes', '#4fe08a', 'classic');
  // spotlights: pools of warm light over the pits, the poker room, the slots and the doors
  if (!lite) for (const [x, z, ang, pw] of [[-12.2, -4.5, 0.6, 700], [12.2, -4.5, 0.6, 700], [-35.7, -14, 0.75, 900], [36, -14, 0.75, 700], [0, 11, 0.45, 700], [0, -21.2, 0.6, 500], [SHOP_X, 15.5, 0.4, 260], [40, 16, 0.45, 260]]) {
    const sp = new THREE.SpotLight(T.pool, pw * 0.55, 0, ang, 0.6, 2); sp.position.set(x, ceilH() - 0.4, z + 1.5); sp.target.position.set(x, 0, z); scene.add(sp, sp.target);
  }
}
function setBounds5(on) {
  if (on) { WALL_X = 48; WALL_Z = -40; FRONT_Z = 35.4; BACK_Z = -39.6; DOOR_X = [17, 20.6, 24.2]; CLASSIC_X = -34; SHOP_X = 30; LAYOUT = LAYOUT5; STAND.gifts = [7.2, -0.5]; }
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
    const head = new THREE.Vector3(s.highX - dir * 0.6, stairH5(s, s.highX - dir * 0.6), zc), top = new THREE.Vector3(s.highX - dir * 0.6, UP5, s.z0 - 0.9);
    const lower = la === 0 ? from : to, c = Math.hypot(lower.x - bot.x, lower.z - bot.z) + Math.hypot((la ? from : to).x - top.x, (la ? from : to).z - top.z);
    if (c < bc) { bc = c; best = { bot, foot, head, top }; }
  }
  const S = best; let a, b;
  if (from.y > 0.6 && from.y < UP5 - 0.6) {   // already on a staircase: go to whichever end matches where you're heading
    return lb ? [from.clone(), S.head, S.top].concat((onL(navOn(1, () => navPath(S.top, to)), 1) || [to.clone()]).slice(1))
      : [from.clone(), S.foot, S.bot].concat((onL(navOn(0, () => navPath(S.bot, to)), 0) || [to.clone()]).slice(1));
  }
  if (la === 0) { a = onL(navOn(0, () => navPath(from, S.bot)), 0); b = onL(navOn(1, () => navPath(S.top, to)), 1); if (!a || !b) return null; return a.concat([S.foot, S.head], b); }
  a = onL(navOn(1, () => navPath(from, S.top)), 1); b = onL(navOn(0, () => navPath(S.bot, to)), 0); if (!a || !b) return null; return a.concat([S.head, S.foot], b);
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
// Guests pick something to do (play a slot, sit at the bar, watch a table, admire the tree, stroll the racetrack),
// walk there along the nav grid, do it for a while, then pick something else.
let C5 = null;
const C5_MAX = 140;
function crowd5Init() {
  const g = new THREE.Group(); g.userData.dyn = true; add(g);
  const bodyM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.46, 0.5, 6, 14), bodyM, C5_MAX); body.castShadow = false; body.count = 0;
  const eyes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }), C5_MAX * 2); eyes.count = 0;
  const pups = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.2 }), C5_MAX * 2); pups.count = 0;
  const hats = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.46, 18), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), C5_MAX); hats.count = 0;
  const brims = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 0.04, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), C5_MAX); brims.count = 0;
  for (const m of [body, eyes, pups, hats, brims]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(m); }
  C5 = { g, body, eyes, pups, hats, brims, list: [], want: 0, acts: crowd5Acts(), tags: [] };
  for (let k = 0; k < 6; k++) { const t = nameTag(g, ' ', 0, -10, 0, '#c9c3b4'); t.scale.multiplyScalar(0.55); t.visible = false; C5.tags.push({ sp: t, who: null }); }
}
const C5_COLS = ['#4fd1a5', '#5aa9ff', '#ff7a6b', '#ffc94a', '#9b7bff', '#dfe4ea', '#1b1d22', '#29f0ff', '#e9bd55', '#c4122f', '#ff4fa3', '#2f8a4a'];
const C5_HAT = ['#111111', '#8a5a2b', '#d62839', '#2f6df6', '#f4efe6'];
const C5_NAMES = ['Ace', 'Belle', 'Chip', 'Deuce', 'Echo', 'Flo', 'Grit', 'Hex', 'Ivy', 'Jett', 'Kit', 'Lux', 'Max', 'Nova', 'Ozzy', 'Pip', 'Quinn', 'Rex', 'Sky', 'Tess', 'Uma', 'Vic', 'Wren', 'Xan', 'Yuki', 'Zed', 'Bo', 'Cy', 'Dot', 'Eli',
  'Fern', 'Gus', 'Hal', 'Iris', 'Juno', 'Kai', 'Lola', 'Milo', 'Nell', 'Otto', 'Pearl', 'Rae', 'Sol', 'Toby', 'Vera', 'Wes', 'Zara', 'Abe', 'Bea', 'Cole', 'Dina', 'Ezra', 'Faye', 'Gio', 'Hana', 'Ike', 'Jade', 'Kurt', 'Lena', 'Mack',
  'Nico', 'Opal', 'Penn', 'Remy', 'Sage', 'Tate', 'Ulla', 'Vito', 'Willa', 'Yara', 'Arlo', 'Bree', 'Cass', 'Drew', 'Elle', 'Finn', 'Gwen', 'Hugo', 'Isla', 'Jax', 'Kira', 'Leo', 'Mara', 'Ned', 'Olive', 'Pia', 'Reed', 'Suki', 'Theo', 'Uri',
  'Val', 'Wade', 'Yves', 'Zoe', 'Amos', 'Bram', 'Cleo', 'Dex', 'Edie', 'Flint', 'Greer', 'Hank', 'Ines', 'Joss', 'Knox', 'Lark', 'Moss', 'Nina', 'Orla', 'Pax', 'Rory', 'Stella', 'Tig', 'Una', 'Vince', 'Wynn', 'Yael', 'Zane', 'Ada', 'Bix',
  'Coco', 'Dash', 'Ember', 'Fitz', 'Goldie', 'Hollis', 'Ivo', 'June', 'Kip', 'Lou', 'Monty', 'Noor', 'Oz', 'Poppy', 'Ruby', 'Sid', 'Tru', 'Viv', 'Wally', 'Ziggy'];
function crowd5Acts() {
  // every place a guest can be, with what they do there and which way they face
  const acts = [];
  // slot seats: 4 machines per bank, stools in front
  for (const o of picks) if (o.userData.game === 'slots') { const P = o.matrixWorld; for (let i = 0; i < 4; i++) { const lx = -(3) * 1.45 / 2 + i * 1.45, w = new THREE.Vector3(lx, 0, 1.06).applyMatrix4(P), f = new THREE.Vector3(lx, 0, 0).applyMatrix4(P); acts.push({ kind: 'slot', x: w.x, z: w.z, face: Math.atan2(f.x - w.x, f.z - w.z), sit: 0.5, dur: [50000, 160000], by: null, o }); } }
  for (const s of barSeats5) acts.push({ kind: 'bar', x: s.x, z: s.z, face: s.ry, sit: 0.42, dur: [15000, 45000], by: null, seat: s });
  // playing roulette and craps: standing at the rail around the layout, the way real players crowd those tables
  for (const o of picks) if (o.userData.kind === 'table' && (o.userData.game === 'roulette' || o.userData.game === 'craps')) {
    const P = o.matrixWorld, c = new THREE.Vector3().setFromMatrixPosition(P), spots = o.userData.game === 'craps' ? [[-1.8, 1.55], [-0.6, 1.6], [0.6, 1.6], [1.8, 1.55], [-1.8, -1.55], [-0.6, -1.6], [0.6, -1.6], [1.8, -1.55]] : [[-0.2, 1.45], [0.9, 1.5], [2.0, 1.45], [0.9, -1.5], [2.0, -1.45], [3.0, 0]];
    for (const [lx, lz] of spots) { const w = new THREE.Vector3(lx, 0, lz).applyMatrix4(P), f = new THREE.Vector3(lx * 0.6, 0, 0).applyMatrix4(P); acts.push({ kind: 'play', x: w.x, z: w.z, face: Math.atan2(f.x - w.x, f.z - w.z), dur: [40000, 120000], by: null, c }); }
  }
  // watching the tables from just outside the rail
  for (const o of picks) if (o.userData.kind === 'table' && o.userData.game !== 'slots') { const c = new THREE.Vector3(); o.getWorldPosition(c); for (const [dx, dz] of [[-2.6, 4.6], [2.6, 4.6], [0, 5.2]]) acts.push({ kind: 'watch', x: c.x + dx, z: c.z + dz, face: Math.atan2(-dx, -dz), dur: [8000, 22000], by: null }); }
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
    for (const x of [-42, -38, -31, 31, 38, 42]) acts.push({ kind: 'over', x, z: -34.0, face: 0, dur: [8000, 20000], by: null, h: UP5 });
    for (const sx of [-1, 1]) for (const z of [-28, -20, -12, -4, 1]) acts.push({ kind: 'over', x: sx * 44.55, z, face: -sx * Math.PI / 2, dur: [8000, 20000], by: null, h: UP5 });
    for (const x of [-42.3, -39.7, -32.8, -30.2, 30.2, 32.8, 39.7, 42.3]) acts.push({ kind: 'range', x, z: -34.3, face: Math.PI, dur: [7000, 16000], by: null, h: UP5 });
    for (const [x, z] of [[0, -31.6], [-22, -37], [22, -37], [-46, -16], [46, -16], [-38, -37.2], [38, -37.2]]) acts.push({ kind: 'stroll', x, z, face: null, dur: [500, 3000], by: null, many: true, h: UP5 });
  }
  return acts.filter(a => { if (a.h) return true; const [rx, rz] = resolve(a.x, a.z); if (Math.hypot(rx - a.x, rz - a.z) > 0.05) { if (a.sit) return true; a.x = rx; a.z = rz; } return true; });
}
function setCrowd5(n) { if (!C5) return; C5.want = Math.max(0, Math.min(C5_MAX, n | 0)); }
function crowd5Add() {
  const k = C5.list.length, col = new THREE.Color(C5_COLS[(k * 7 + 3) % C5_COLS.length]);
  // new guests start already doing something somewhere on the floor, so the casino is lively from the first frame
  const play = C5.acts.filter(a => !a.by && (a.kind === 'slot' || a.kind === 'play' || a.kind === 'bar')), free0 = C5.acts.filter(a => !a.by && !a.many && a.kind !== 'tree'), free = play.length && Math.random() < 0.75 ? play : free0, start = free.length ? free[Math.floor(Math.random() * free.length)] : C5.acts[k % C5.acts.length];
  const gst = { k, name: C5_NAMES[k % C5_NAMES.length], h: start.h || 0, x: start.x, z: start.z, ry: start.face != null ? start.face : Math.random() * 6, y: start.sit || 0, path: null, pk: 1, act: start.many ? null : start, wait: start.dur && !start.many ? start.dur[0] * 0.3 + Math.random() * start.dur[1] : 2000 + Math.random() * 20000, ph: Math.random() * 6, speed: 1.2 + Math.random() * 0.6, hat: Math.random() < 0.35 ? C5_HAT[k % C5_HAT.length] : null };
  C5.body.setColorAt(k, col); if (C5.body.instanceColor) C5.body.instanceColor.needsUpdate = true;
  C5.hats.setColorAt(k, new THREE.Color(gst.hat || '#000')); C5.brims.setColorAt(k, new THREE.Color(gst.hat || '#000'));
  if (gst.act) gst.act.by = gst;
  C5.list.push(gst);
}
function crowd5Pick(gst) {
  // choose something to do: mostly seats and sights that are free, sometimes just a stroll
  // most guests are here to play: slots, roulette and craps first, then the bar; sightseeing and strolling are the minority
  const r = Math.random(), want = r < 0.40 ? 'slot' : r < 0.58 ? 'play' : r < 0.70 ? 'bar' : r < 0.77 ? 'watch' : r < 0.81 ? 'tree' : r < 0.83 ? 'water' : r < 0.85 ? 'look' : r < 0.92 ? 'over' : r < 0.96 ? 'range' : 'stroll';
  const opts = C5.acts.filter(a => a.kind === want && (a.many || !a.by)); if (!opts.length) return null;
  // prefer places not too far away so guests spread over the whole floor instead of crossing it all the time
  opts.sort((a, b) => Math.hypot(a.x - gst.x, a.z - gst.z) - Math.hypot(b.x - gst.x, b.z - gst.z));
  return opts[Math.floor(Math.pow(Math.random(), 1.6) * Math.min(opts.length, 14))];
}
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _v4 = new THREE.Vector3(), _s4 = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);
function stepCrowd5(t, dt) {
  if (!C5) return;
  while (C5.list.length < C5.want) crowd5Add();
  if (C5.list.length > C5.want) { for (const g of C5.list.slice(C5.want)) if (g.act) g.act.by = null; C5.list.length = C5.want; }
  const sec = Math.min(0.1, dt / 1000);   // slow machines still walk at full speed
  let paths = 0;
  for (const g of C5.list) {
    if (g.path) {
      const tgt = g.path[g.pk];
      if (!tgt) { g.path = null; if (g.act) { g.x = g.act.x; g.z = g.act.z; g.h = g.act.h || 0; if (g.act.face != null) g.ry = g.act.face; g.y = g.act.sit || 0; } g.wait = g.act ? g.act.dur[0] + Math.random() * (g.act.dur[1] - g.act.dur[0]) : 2000; continue; }
      const dx = tgt.x - g.x, dz = tgt.z - g.z, d = Math.hypot(dx, dz), sp = g.speed * sec, ty = tgt.y || 0;
      if (d < sp + 0.02) { g.x = tgt.x; g.z = tgt.z; g.h = ty; g.pk++; }
      else {
        g.h += (ty - g.h) * Math.min(1, sp / d); g.x += dx / d * sp; g.z += dz / d * sp;
        // step aside for the player
        if (me && Math.abs(g.h - meY) < 1) { const ex = g.x - mePos.x, ez = g.z - mePos.z, ed = Math.hypot(ex, ez); if (ed < 0.95 && ed > 1e-3) { g.x += ex / ed * (0.95 - ed) * 0.4; g.z += ez / ed * (0.95 - ed) * 0.4; } }
        let dr = Math.atan2(dx, dz) - g.ry; while (dr > Math.PI) dr -= Math.PI * 2; while (dr < -Math.PI) dr += Math.PI * 2; g.ry += dr * 0.18;
      }
      g.y = Math.abs(Math.sin(t * 0.012 + g.ph)) * 0.09;
    } else {
      g.wait -= dt;
      if (g.wait <= 0 && paths < 3) {
        paths++;
        if (g.act) { g.act.by = null; g.y = 0; }
        const a = crowd5Pick(g); if (!a) { g.wait = 1500; continue; }
        // seats sit just inside a solid (a stool at a machine), so walk to the closest free spot next to it and then sit
        const ah = a.h || 0, [ex, ez] = ah ? [a.x, a.z] : resolve(a.x, a.z), p = G5ON ? navPath2(new THREE.Vector3(g.x, g.h || 0, g.z), new THREE.Vector3(ex, ah, ez)) : navPath(new THREE.Vector3(g.x, 0, g.z), new THREE.Vector3(ex, 0, ez));
        if (!p) { g.wait = 2000; continue; }
        if (Math.hypot(ex - a.x, ez - a.z) > 0.02) p.push(new THREE.Vector3(a.x, ah, a.z));
        g.path = p; g.pk = 1; g.act = a; if (!a.many) a.by = g;
      } else if (g.act && (g.act.kind === 'slot' || g.act.kind === 'play')) g.y = (g.act.sit || 0) + Math.max(0, Math.sin(t * (g.act.kind === 'play' ? 0.006 : 0.004) + g.ph)) * (g.act.kind === 'play' ? 0.06 : 0.03);
    }
  }
  // walking guests keep a little space from each other (seated ones stay put)
  const L5 = C5.list;
  for (let i = 0; i < L5.length; i++) { const a = L5[i]; if (!a.path) continue;
    for (let j = 0; j < L5.length; j++) { if (i === j) continue; const b = L5[j], dx = a.x - b.x, dz = a.z - b.z; if (Math.abs(dx) > 0.85 || Math.abs(dz) > 0.85) continue; const d = Math.hypot(dx, dz); if (Math.abs((a.h || 0) - (b.h || 0)) > 1) continue; if (d < 0.85 && d > 1e-3) { const push = (0.85 - d) * (b.path ? 0.25 : 0.5); a.x += dx / d * push; a.z += dz / d * push; } }
    const al = lvl5(a.h || 0); if (al !== 's') { const [rx, rz] = resolve(a.x, a.z, al); a.x = rx; a.z = rz; } }
  // write the instances
  const n = C5.list.length; let nh = 0;
  for (let i = 0; i < n; i++) {
    // seated guests (slot stools, bar stools) sit lower and shorter, so they read as sitting rather than standing on the chair
    const g = C5.list[i], seat = !g.path && g.act && g.act.sit, sq = seat ? 0.74 : 1, gy = (seat ? g.y - 0.06 : g.y) + (g.h || 0); _q4.setFromAxisAngle(_y, g.ry); _s4.set(1.15 * (seat ? 1.06 : 1), 1.15 * sq, 1.06 * (seat ? 1.08 : 1));
    _v4.set(g.x, gy + 0.72 * 1.15 * sq, g.z); _m4.compose(_v4, _q4, _s4); C5.body.setMatrixAt(i, _m4);
    const cs = Math.cos(g.ry), sn = Math.sin(g.ry);
    for (const [k, sx] of [[0, -0.16], [1, 0.16]]) {
      const lx = sx * 1.15, lz = 0.36 * 1.15, wx = g.x + lx * cs + lz * sn, wz = g.z - lx * sn + lz * cs;
      _v4.set(wx, gy + 0.98 * 1.15 * sq, wz); _s4.set(1.15, 1.15, 0.7); _m4.compose(_v4, _q4, _s4); C5.eyes.setMatrixAt(i * 2 + k, _m4);
      const pz = 0.43 * 1.15, px = g.x + lx * cs + pz * sn, pzz = g.z - lx * sn + pz * cs;
      _v4.set(px, gy + 0.97 * 1.15 * sq, pzz); _s4.set(1.15, 1.15, 1.15); _m4.compose(_v4, _q4, _s4); C5.pups.setMatrixAt(i * 2 + k, _m4);
    }
    if (g.hat) { _s4.set(1.15, 1.15, 1.15); _v4.set(g.x, gy + (1.36 * sq + 0.22) * 1.15, g.z); _m4.compose(_v4, _q4, _s4); C5.hats.setMatrixAt(nh, _m4); _v4.set(g.x, gy + 1.36 * 1.15 * sq, g.z); _m4.compose(_v4, _q4, _s4); C5.brims.setMatrixAt(nh, _m4); C5.hats.setColorAt(nh, new THREE.Color(g.hat)); C5.brims.setColorAt(nh, new THREE.Color(g.hat)); nh++; }
  }
  C5.body.count = n; C5.eyes.count = n * 2; C5.pups.count = n * 2; C5.hats.count = nh; C5.brims.count = nh;
  for (const m of [C5.body, C5.eyes, C5.pups, C5.hats, C5.brims]) m.instanceMatrix.needsUpdate = true;
  if (C5.hats.instanceColor) C5.hats.instanceColor.needsUpdate = true; if (C5.brims.instanceColor) C5.brims.instanceColor.needsUpdate = true;
  // name tags only on the few guests nearest you
  if (me && roam) {
    const near = C5.list.map(g => [g, Math.abs((g.h || 0) - meY) < 2 ? Math.hypot(g.x - mePos.x, g.z - mePos.z) : 99]).filter(x => x[1] > 2.6 && x[1] < 9 && Math.hypot(x[0].x - cam.position.x, x[0].z - cam.position.z) > 4.5).sort((a, b) => a[1] - b[1]).slice(0, C5.tags.length);
    C5.tags.forEach((tg, k) => { const e = near[k]; if (!e) { tg.sp.visible = false; tg.who = null; return; } const g = e[0]; if (tg.who !== g) { tg.sp.material.map.dispose(); tg.sp.material.map = tagTex(g.name, '#c9c3b4'); tg.sp.material.needsUpdate = true; tg.who = g; } tg.sp.visible = true; tg.sp.position.set(g.x, g.y + (g.h || 0) + 2.4, g.z); });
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
  { x0: -48, x1: -44, z0: -40, z1: 4 },         // left wing above the poker room
  { x0: 44, x1: 48, z0: -40, z1: 4 }            // right wing above the slots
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
  const galC = carpet5('#24122a', '#c8a062', '#3c1f46');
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
    [-44, -28.5, -33.5, 'x'], [-26.5, -16, -33.5, 'x'], [16, 26.5, -33.5, 'x'], [28.5, 44, -33.5, 'x'],
    [-16, 16, -29.5, 'x'], [-12.6, 12.6, -35, 'x'], [-33.5, -29.5, -16, 'z'], [-33.5, -29.5, 16, 'z'],
    [-33.5, 4, -44, 'z'], [-33.5, 4, 44, 'z'], [-48, -44, 4, 'x'], [44, 48, 4, 'x'],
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
  const colM = new THREE.MeshStandardMaterial({ color: 0x2a1c12, roughness: 0.45, metalness: 0.3 });
  for (const [x, z] of [[-34, -33.5], [-40, -33.5], [34, -33.5], [40, -33.5], [-9, -29.5], [9, -29.5], [-9, -35], [9, -35]]) {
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
    sign(dir < 0 ? 'UPSTAIRS · AXE THROWING' : 'UPSTAIRS · ARCHERY', s.lowX + dir * 1.2, 2.6, s.z1 + 0.25, '#e9c98a', 4.6);
  }
  // the underside of the overlook gets a chandelier row, the void behind it shows off the water wall
  // (no extra point lights up here: every light costs every pixel on the Mac; the gallery is lit by the hemisphere, the cove lines and the range lamps)
}
const RAIL5 = [];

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
  for (const [x, z] of [[-15, -34], [15, -34], [-46, 2.6], [46, 2.6], [-46, -38.6], [46, -38.6], [-20, -38.6], [20, -38.6]]) {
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
  for (let z = -27; z <= 33; z += 6) { if (z > -31 && z < 3) { sc(-WALL_X + 0.08, z, Math.PI / 2); } sc(WALL_X - 0.08, z, -Math.PI / 2); if (z > 3) sc(-WALL_X + 0.08, z, Math.PI / 2); }
  for (const x of [-42, -30, -18, 18, 30, 42]) sc(x, FRONT_Z + 0.02, Math.PI);
  // progressive jackpot boards over each slot pod: a lit two-sided sign whose number keeps climbing
  const boards = [];
  [[30.5, -21, 'FELT 777'], [41.5, -21, 'DIAMOND'], [30.5, -7, 'LUCKY 7s'], [41.5, -7, 'GOLD RUSH']].forEach(([x, z, nm], i) => {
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
  [-25, -14, -1].forEach((z, k) => {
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
    out[lv ? 'up' : 'floor'] = { free: tot, reach: n, cut: isl.length, sample: isl.slice(0, 8) };
  }
  NAV1 = null; NAV = null; return out;
}
function navNearestIn(N, i, j) { if (N.free[j * N.nx + i]) return [i, j]; for (let r = 1; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < N.nx && b < N.nz && N.free[b * N.nx + a]) return [a, b]; } return null; }

/* =====================================================================================================
   FELT shop extras (inlined into casino.js by build.sh, so it shares the casino's scope):
   newer looks (hats, faces, extras, bodies), more props to use, trails that follow you, and pranks
   you throw at someone nearby. Every effect is harmless, short and visible to everyone close by.
   ===================================================================================================== */
let rainM = null;
function rainbowMat() { if (!rainM) rainM = new THREE.MeshStandardMaterial({ color: 0xff4fa3, roughness: 0.3, emissive: 0xff4fa3, emissiveIntensity: 0.55 }); return rainM; }
const glowM = (c, o) => avMat('glow' + c + (o || 1), () => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o != null && o < 1, opacity: o == null ? 1 : o }));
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
  if (hat === 'h_wizard') { const nv = std('#2b2a7a', 0.7); H(new THREE.CylinderGeometry(0.62, 0.62, 0.035, 30), nv, 0, top - 0.12, 0); const c = H(new THREE.ConeGeometry(0.36, 0.9, 24), nv, 0, top + 0.32, -0.03, -0.12, 0, 0); for (let k = 0; k < 5; k++) { const a = k * 1.3, y = top + 0.05 + k * 0.13, r = 0.33 - k * 0.06; H(fg('star5', () => new THREE.ExtrudeGeometry(starShape(0.05, 0.022, 5), { depth: 0.01, bevelEnabled: false })), glowM('#ffd84f'), Math.sin(a) * r, y, Math.cos(a) * r - 0.03, 0, a, 0); } c.userData.x = 1; }
  if (hat === 'h_halo') { const h = H(new THREE.TorusGeometry(0.3, 0.035, 10, 40), glowM('#ffe27a'), 0, top + 0.32, 0, Math.PI / 2); fun.push({ o: h, k: 'bob', y: top + 0.32 }); }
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
  if (ex === 'x_jetpack') { const sl = std('#c9ced6', 0.2, { metalness: 0.9 }), jp = grp(0, 0.72, -0.48); A(jp, new RoundedBoxGeometry(0.42, 0.42, 0.14, 2, 0.04), std('#30343c', 0.4, { metalness: 0.5 }), 0, 0, 0.04); for (const sx of [-1, 1]) { A(jp, new THREE.CylinderGeometry(0.1, 0.1, 0.52, 18), sl, sx * 0.14, 0, -0.07); A(jp, new THREE.ConeGeometry(0.1, 0.12, 18), gold, sx * 0.14, 0.32, -0.07); A(jp, new THREE.CylinderGeometry(0.06, 0.08, 0.08, 14), std('#222', 0.5), sx * 0.14, -0.3, -0.07); const fl = A(jp, new THREE.ConeGeometry(0.07, 0.34, 12), glowM('#ffb020', 0.9), sx * 0.14, -0.52, -0.07, Math.PI); fun.push({ o: fl, k: 'flame' }); } }
  if (ex === 'x_dragon') { const dm = std('#6b3cd9', 0.4, { emissive: '#1a0a40' }), dz = grp(0, 1.05, 0), d = new THREE.Group(); d.position.set(0.62, 0, 0); dz.add(d);
    A(d, new THREE.CapsuleGeometry(0.08, 0.2, 4, 10), dm, 0, 0, 0, Math.PI / 2); A(d, new THREE.SphereGeometry(0.085, 12, 10), dm, 0, 0.06, 0.17); A(d, new THREE.ConeGeometry(0.03, 0.08, 6), std('#ffd23f', 0.4), 0, 0.06, 0.27, Math.PI / 2);
    for (const sx of [-1, 1]) { A(d, new THREE.ConeGeometry(0.02, 0.08, 6), std('#ffd23f', 0.4), sx * 0.04, 0.14, 0.14, -0.4); A(d, new THREE.SphereGeometry(0.018, 8, 6), glowM('#ffec80'), sx * 0.04, 0.09, 0.24); const w = A(d, fg('dwing', () => new THREE.ConeGeometry(0.12, 0.2, 3)), std('#9b7bff', 0.5, { side: THREE.DoubleSide }), sx * 0.13, 0.05, 0, 0, 0, sx * Math.PI / 2, 1, 1, 0.15); fun.push({ o: w, k: 'flapw', s: sx }); }
    A(d, new THREE.ConeGeometry(0.05, 0.22, 8), dm, 0, 0, -0.2, -Math.PI / 2); fun.push({ o: dz, k: 'orbit' }); }
  if (hat === 'h_laurel') { const lf = std('#d9b343', 0.3, { metalness: 0.8 }); for (let k = 0; k < 14; k++) { const a = Math.PI * 0.15 + k / 13 * Math.PI * 1.7, sx = Math.sin(a), cz = Math.cos(a); H(fg('leaf', () => new THREE.SphereGeometry(0.07, 8, 6)), lf, sx * 0.42, top - 0.12 + Math.abs(cz) * 0.04, -cz * 0.42, 0, a, k % 2 ? 0.5 : -0.5, 0.45, 1, 1.6); } }
  if (face === 'f_goldshades') { const gs = std('#e9bd55', 0.08, { metalness: 1 }); for (const sx of [-0.16, 0.16]) H(new RoundedBoxGeometry(0.24, 0.12, 0.05, 2, 0.04), gs, sx, 0.99, 0.45); H(new THREE.BoxGeometry(0.12, 0.025, 0.03), gs, 0, 1.01, 0.46); }
  if (hat === 'h_jester') { const cs = ['#7b2ff7', '#ffd23f', '#e8121c']; H(new THREE.TorusGeometry(0.42, 0.06, 8, 28), std('#7b2ff7', 0.6), 0, top - 0.18, 0, Math.PI / 2); for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.9; const c = H(new THREE.ConeGeometry(0.13, 0.55, 14), std(cs[k], 0.6), Math.sin(a) * 0.32, top + 0.12, 0, 0, 0, -a * 0.9); c.userData.x = 1; H(new THREE.SphereGeometry(0.065, 12, 10), std('#ffd23f', 0.2, { metalness: 0.9 }), Math.sin(a) * 0.62, top + 0.3 - Math.abs(a) * 0.1, 0); } }
  if (ex === 'x_guitar') { const gt = new THREE.Group(); gt.position.set(0, 0.62, -0.5); gt.rotation.set(0, 0, 0.6); g.add(gt); const bm = std('#c8202f', 0.3, { metalness: 0.2 }); const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 24), bm); b1.rotation.x = Math.PI / 2; b1.position.y = -0.1; gt.add(b1); const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 24), bm); b2.rotation.x = Math.PI / 2; b2.position.y = 0.12; gt.add(b2); const nk = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.03), std('#5a3a1a', 0.5)); nk.position.y = 0.5; gt.add(nk); const hd = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.03), std('#111', 0.4)); hd.position.y = 0.86; gt.add(hd); const st2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.09), std('#111', 0.4)); st2.position.set(0, -0.12, 0); gt.add(st2); }
  if (look.trail && SHOP.BY[look.trail]) g.userData.trail = look.trail;
}

/* ---------- props: models ---------- */
function funProp(id, hand, P, gold) {
  if (id === 'p_rose') { P(new THREE.CylinderGeometry(0.008, 0.01, 0.4, 6), std('#2f7a3a', 0.6), 0, 0.2, 0.03); const b = new THREE.Group(); b.name = 'rose'; b.position.set(0, 0.42, 0.03); hand.add(b); P(new THREE.SphereGeometry(0.06, 14, 10), std('#c8102e', 0.45), 0, 0, 0, 0, 0, 0, b).scale.set(1, 1.2, 1); P(new THREE.ConeGeometry(0.05, 0.06, 10), std('#2f7a3a', 0.6), 0, -0.06, 0, Math.PI, 0, 0, b); P(new THREE.SphereGeometry(0.04, 10, 6, 0, Math.PI), std('#2f7a3a', 0.6), 0.03, 0.12, 0.03, 0, 0, -0.8).scale.set(1, 0.25, 0.6); }
  if (id === 'p_foam') { const f = new THREE.Group(); f.name = 'foam'; f.position.set(0, 0.12, 0.04); hand.add(f); const fm = std('#1f75fe', 0.85); P(new RoundedBoxGeometry(0.2, 0.22, 0.09, 2, 0.04), fm, 0, 0.05, 0, 0, 0, 0, f); P(new THREE.CapsuleGeometry(0.04, 0.24, 4, 10), fm, 0.02, 0.32, 0, 0, 0, 0, f); P(new THREE.CapsuleGeometry(0.035, 0.08, 4, 8), fm, -0.11, 0.08, 0.02, 0, 0, 0.9, f); P(new THREE.BoxGeometry(0.12, 0.08, 0.005), std('#ffd23f', 0.5), 0, 0.05, 0.048, 0, 0, 0, f); }
  if (id === 'p_chicken') { const c = new THREE.Group(); c.name = 'chick'; c.position.set(0, 0.1, 0.05); hand.add(c); const y = std('#ffd84f', 0.35); P(new THREE.CapsuleGeometry(0.06, 0.22, 4, 10), y, 0, 0.1, 0, 0, 0, 0, c); P(new THREE.CapsuleGeometry(0.03, 0.18, 4, 8), y, 0, 0.32, 0.02, 0.2, 0, 0, c); P(new THREE.SphereGeometry(0.05, 12, 10), y, 0, 0.44, 0.05, 0, 0, 0, c); P(new THREE.ConeGeometry(0.02, 0.06, 8), std('#ff8c1a', 0.4), 0, 0.43, 0.11, Math.PI / 2, 0, 0, c); P(new THREE.BoxGeometry(0.01, 0.05, 0.06), std('#e8121c', 0.4), 0, 0.5, 0.05, 0, 0, 0, c); for (const sx of [-0.02, 0.02]) P(new THREE.SphereGeometry(0.01, 6, 4), std('#111', 0.2), sx, 0.46, 0.09, 0, 0, 0, c); }
  if (id === 'p_horn') { const h = new THREE.Group(); h.name = 'horn'; h.position.set(0, 0.1, 0.04); hand.add(h); P(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 18), std('#d62839', 0.3, { metalness: 0.3 }), 0, 0.05, 0, 0, 0, 0, h); P(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 10), std('#222', 0.4), 0, 0.18, 0, 0, 0, 0, h); P(new THREE.CylinderGeometry(0.1, 0.03, 0.2, 20, 1, true), std('#f4f4f4', 0.3, { side: THREE.DoubleSide }), 0, 0.28, 0.07, 0.9, 0, 0, h); }
  if (id === 'p_bubbles') { P(new THREE.CylinderGeometry(0.006, 0.006, 0.34, 6), std('#ff4fa3', 0.4), 0, 0.22, 0.04); P(new THREE.TorusGeometry(0.06, 0.008, 6, 20), std('#ff4fa3', 0.4), 0, 0.42, 0.04).name = 'loop'; P(new THREE.CircleGeometry(0.055, 20), avMat('film', () => new THREE.MeshPhysicalMaterial({ color: 0xd8f4ff, transparent: true, opacity: 0.35, roughness: 0, iridescence: 1, side: THREE.DoubleSide })), 0, 0.42, 0.04); }
  if (id === 'p_wand') { P(new THREE.CylinderGeometry(0.012, 0.014, 0.42, 8), std('#121212', 0.3), 0, 0.22, 0.04, 0.2); P(new THREE.CylinderGeometry(0.0145, 0.0145, 0.06, 8), std('#ffffff', 0.3), 0, 0.41, 0.08, 0.2); P(fg('star5', () => new THREE.ExtrudeGeometry(starShape(0.05, 0.022, 5), { depth: 0.01, bevelEnabled: false })), glowM('#ffe27a'), 0, 0.47, 0.09, 0.2).name = 'tip'; }
  if (id === 'p_boombox') { const b = new THREE.Group(); b.name = 'boom'; b.position.set(0, 0.16, 0.06); hand.add(b); P(new RoundedBoxGeometry(0.38, 0.22, 0.12, 2, 0.03), std('#202228', 0.45, { metalness: 0.3 }), 0, 0, 0, 0, 0, 0, b); for (const sx of [-1, 1]) { P(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), std('#8a8f99', 0.3, { metalness: 0.7 }), sx * 0.11, -0.01, 0.06, Math.PI / 2, 0, 0, b); P(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 14), std('#111', 0.5), sx * 0.11, -0.01, 0.065, Math.PI / 2, 0, 0, b); } P(new THREE.BoxGeometry(0.08, 0.04, 0.01), glowM('#3ddc84'), 0, 0.06, 0.062, 0, 0, 0, b); P(new THREE.TorusGeometry(0.12, 0.012, 6, 20, Math.PI), std('#8a8f99', 0.3, { metalness: 0.7 }), 0, 0.11, 0, 0, 0, 0, b); }
  if (id === 'p_rocket') { const r = new THREE.Group(); r.name = 'rocket'; r.position.set(0, 0.1, 0.04); hand.add(r); P(new THREE.CylinderGeometry(0.005, 0.005, 0.32, 4), std('#a0703a', 0.7), 0, 0.12, 0, 0, 0, 0, r); P(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 14), std('#d62839', 0.4), 0, 0.36, 0, 0, 0, 0, r); P(new THREE.ConeGeometry(0.045, 0.1, 14), gold, 0, 0.51, 0, 0, 0, 0, r); P(new THREE.CylinderGeometry(0.041, 0.041, 0.04, 14), std('#ffffff', 0.4), 0, 0.33, 0, 0, 0, 0, r); }
  if (id === 'p_moneygun') { const gn = new THREE.Group(); gn.name = 'gun'; gn.position.set(0, 0.12, 0.06); hand.add(gn); P(new RoundedBoxGeometry(0.12, 0.14, 0.3, 2, 0.03), std('#1c8f4f', 0.4), 0, 0.08, 0.02, 0, 0, 0, gn); P(new RoundedBoxGeometry(0.07, 0.16, 0.08, 2, 0.02), std('#1b1d22', 0.5), 0, -0.04, -0.06, 0.25, 0, 0, gn); P(new THREE.BoxGeometry(0.1, 0.02, 0.2), gold, 0, 0.16, 0.02, 0, 0, 0, gn); P(new THREE.BoxGeometry(0.11, 0.06, 0.04), std('#111', 0.5), 0, 0.09, 0.18, 0, 0, 0, gn); }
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
    tgtPos(T, e.grp.position); e.grp.rotation.y = tgtYaw(T); const s = tgtScale(T) * (T.av ? T.av.scale.x / (T.av.userData.base || T.av.scale.x) : 1); e.grp.scale.setScalar(s * (k > 0.92 ? Math.max(0.01, (1 - k) / 0.08) : 1));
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
  return { playProp, prankHit, prankTarget, get funInfo() { const pools = {}; for (const k in TR.pools) pools[k] = TR.pools[k].list.length; return { pranks: pranks.map(e => ({ kind: e.kind, me: !!e.T.me, guest: e.T.g ? e.T.g.name : null })), pools, pfx: pfx.length, shrunk: !!(me && me.userData.shrinkUntil > performance.now()), meScale: me ? +me.scale.x.toFixed(3) : 0, myTrail: me ? me.userData.trail || null : null }; } };
}
window.FELT_CASINO = { peerSay, topDebug() { const out = {}; for (const o of scene.children) { let n = 0; o.traverse(x => { if ((x.isMesh || x.isSprite) && x.visible) n++; }); const k = (picks.includes(o) ? 'pick:' + o.userData.kind : o.type + (o.userData.dyn ? ':dyn' : '') + (o.userData.statics ? ':statics' : '')) + (o.isMesh ? ':' + (o.isInstancedMesh ? 'inst' : 'mesh') : ''); out[k] = (out[k] || 0) + n; } return JSON.stringify(Object.entries(out).sort((a, b) => b[1] - a[1])); }, setPeers, get myPose() { return myPose(); }, get peers() { return [...peers.entries()].map(([id, e]) => ({ id, name: e.name, x: +e.av.position.x.toFixed(2), y: +e.av.position.y.toFixed(2), z: +e.av.position.z.toFixed(2), vis: e.av.visible })); }, treeFocus, orderDrink, get v5() { return G5ON; }, get atBar() { return !!barMine; }, get crowd5() { return C5 ? C5.list.map(g => ({ name: g.name, x: +g.x.toFixed(2), y: +(g.y || 0).toFixed(2), wait: Math.round(g.wait || 0), h: +(g.h || 0).toFixed(2), z: +g.z.toFixed(2), act: g.act ? g.act.kind : null, walking: !!g.path })) : []; }, setCrowd, get crowd() { return crowd.map(c => ({ name: c.name, sit: !!c.sit, x: +c.pos.x.toFixed(2), z: +c.pos.z.toFixed(2), walking: !!c.path })); }, mount, unmount, setTheme, setLive, setMe, goHome, hold, focusShop, spinWheel, snapshot, avatar, screenOf, pan: x => { panTarget = Math.max(-16, Math.min(16, x)); },
  useProp() { const r = useProp(); if (r && opts.onProp) opts.onProp(r); return r; }, get prop() { return (me && me.userData.prop) || null; }, THEMES: Object.keys(THEMES).map(k => ({ key: k, name: THEMES[k].name })), get quality() { return { dpr: Q.dpr, bloom: Q.bloom && !!composer, shadows: !!(R && R.shadowMap.enabled), step: Q.step }; }, get roaming() { return !!roam; }, get mouseLook() { return locked(); }, get pos() { return me ? { x: +mePos.x.toFixed(2), y: +meY.toFixed(2), z: +mePos.z.toFixed(2), yaw: +roamYaw.toFixed(3), roam: !!roam, held: camHeld, bd: !!bd, walk: !!walk, anim: !!camAnim, shop: shopFocus, seated } : null; }, set yaw(v) { roamYaw = +v || 0; }, setLeaders(l) { leadersDraw(l); }, pathDebug(kind, game) { const o = picks.find(p => p.userData.kind === kind && (!game || p.userData.game === game)); if (!o) return null; return pathTo(standPoint(o)).map(v => [+v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1)]); }, teleport(x, z, y) { meY = y || 0; mePos.set(x, 0, z); if (me) me.position.set(x, meY, z); unstick(); }, standAt(kind, game) { const o = picks.find(p => p.userData.kind === kind && (!game || p.userData.game === game)); if (!o) return null; const d = standPoint(o); meY = d.y; d.y = 0; mePos.copy(d); if (me) me.position.set(d.x, meY, d.z); unstick(); const w = new THREE.Vector3(); o.getWorldPosition(w); roamYaw = Math.atan2(-(w.x - mePos.x), -(w.z - mePos.z)); return { x: mePos.x, z: mePos.z }; }, get obstacles() { return obstacles().map(o => o.box ? { x: +o.x.toFixed(2), z: +o.z.toFixed(2), rx: +o.rx.toFixed(2), rz: +o.rz.toFixed(2), lvl: o.lvl || 0 } : { x: +o.x.toFixed(2), z: +o.z.toFixed(2), r: +o.r.toFixed(2), lvl: o.lvl || 0 }); }, navReach() { return G5ON ? navReach5() : null; }, get bounds() { return { WALL_X, WALL_Z, FRONT_Z }; }, setGifts, giftArt,  backdrop, lookAround, seatPeople, tableToScreen, tableBox, setInset, tableNum(code) { const o = code && picks.find(p => p.userData.kind === 'table' && p.userData.code === code); return o ? o.userData.num || null : null; }, get mountedOn() { return mounted; }, setStick, useNear, get meshes() { const m = {}; scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.visible) { let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return; let top = o; while (top.parent && top.parent !== scene) top = top.parent; const k = (top.userData.kind || top.userData.inst || top.type) + ":" + (o.geometry ? o.geometry.type : o.type); m[k] = (m[k] || 0) + 1; } }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 40); }, get stats() { if (R) { R.info.autoReset = false; R.info.reset(); R.render(scene, cam); R.info.autoReset = true; } return R ? { calls: R.info.render.calls, tris: R.info.render.triangles, geos: R.info.memory.geometries, tex: R.info.memory.textures, progs: R.info.programs ? R.info.programs.length : 0, lights: (() => { let n = 0; scene.traverse(o => { if (o.isLight) n++; }); return n; })(), shadowLights: (() => { let n = 0; scene.traverse(o => { if (o.isLight && o.castShadow) n++; }); return n; })() } : null; }, debugCam(p, l, f) { if (roam) endRoam(); camAnim = null; camHeld = true; cam.position.set(p[0], p[1], p[2]); lookNow.set(l[0], l[1], l[2]); cam.fov = f || 55; cam.updateProjectionMatrix(); cam.lookAt(lookNow); needs = true; }, get bdInfo() { return bd && { pos: bd.pos.toArray().map(n => +n.toFixed(2)), yaw: bd.yaw, pitch: bd.pitch, fp: bd.fp, inset: viewInset, cam: cam.position.toArray().map(n => +n.toFixed(2)), seats: (bd.table.userData.seats || []).length, tp: new THREE.Vector3().setFromMatrixPosition(bd.table.userData.P).toArray() }; }, get busy() { return !!camAnim || !!walk || !!wheelSpin; }, get theme() { return themeKey; } };
Object.defineProperties(window.FELT_CASINO, Object.getOwnPropertyDescriptors(funApi()));
window.dispatchEvent(new Event('felt-casino-ready'));
