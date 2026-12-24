/* =====================================================================================================
   FELT TV: the big screens around the casino that can show ads.
   What plays comes from public/ads.json (a plain file, no server needed), so an ad goes up by adding a line:
     { "id": "acme-jan", "name": "Acme", "img": "/ads/acme.jpg", "secs": 12 }        a picture (16:9, 1280x720 or bigger)
     { "id": "acme-vid", "name": "Acme", "video": "/ads/acme.mp4", "secs": 20 }      a video, always muted
     { "id": "sample", "draw": "fizz", "secs": 14 }                                  one of the built-in animated spots below
   Add "from" and "to" ("2027-01-15") and a paid spot starts and ends by itself. ADTV.seen counts the seconds each one was on a
   screen in view and close enough to read, for a sponsor who asks (totals only, nobody's name).
   Every paid spot carries a small "AD" mark. The screens share two channels (A and B), so a wall of TVs costs two textures.
   Add or move a screen in ADTV5 (x, y, z = centre of the screen, ry = the way it faces, w = width in metres; height is 9/16 of it).
   ===================================================================================================== */
const ADTV5 = [
  // hung high either side of the way into the round hall, double-sided
  { x: -16.5, y: 17.8, z: 94, ry: 0.22, w: 10.4, ch: 0, hang: 1 }, { x: 16.5, y: 17.8, z: 94, ry: -0.22, w: 10.4, ch: 1, hang: 1 },
  // the video wall on the back of the bank, facing the casino floor
  { x: 0, y: 5.0, z: -4.38, ry: Math.PI, w: 10.6, ch: 0, wall: 1, vy: 8.2 },
  // the promenade: two on the Exchange wall, two on the Sportsbook wall
  { x: -23.62, y: 5.0, z: 106.1, ry: Math.PI / 2, w: 7.4, ch: 1 }, { x: -23.62, y: 5.0, z: 87.1, ry: Math.PI / 2, w: 7.4, ch: 0 },
  { x: 22.78, y: 5.2, z: 107.2, ry: -Math.PI / 2, w: 7.4, ch: 0 }, { x: 22.78, y: 5.2, z: 87, ry: -Math.PI / 2, w: 7.4, ch: 1, vd: 5.8 }
];
const AD_PLACE = ['Over the main hall, left', 'Over the main hall, right', 'The video wall behind the Chip Bank', 'The Exchange wall, by the front doors', 'The Exchange wall, by the round hall', 'The Sportsbook wall, by the front doors', 'The Sportsbook wall, by the round hall'];
const ADW = 1280, ADH = 720;
let ADTV = null, adList5 = null;
const AD_HOUSE = window.FELT_SOLO ? [{ id: 'house-felt', name: 'FELT', draw: 'felt', secs: 12, house: 1 }] : [{ id: 'sample-fizz', name: 'Glimmerfizz (sample)', draw: 'fizz', secs: 14 }, { id: 'house-felt', name: 'FELT', draw: 'felt', secs: 8, house: 1 }, { id: 'house-space', name: 'Your ad here', draw: 'space', secs: 8, house: 1 }];

// ---------- built-in spots ----------
const adFont = (g, wt, px, fam) => { g.font = wt + ' ' + px + 'px ' + (fam || 'Inter, Arial, sans-serif'); };
function adFit(g, txt, wt, px, max, fam) { adFont(g, wt, px, fam); while (g.measureText(txt).width > max && px > 12) { px -= 4; adFont(g, wt, px, fam); } return px; }
// the sample ad: a sparkling drink that doesn't exist, drawn with moving bubbles, light rays and a cold can
let adCan = null;
function adCanPic() {
  if (adCan) return adCan;
  const c = document.createElement('canvas'), W = c.width = 420, H = c.height = 760, g = c.getContext('2d'), x0 = 60, x1 = 360, R = 34;
  const body = () => { g.beginPath(); g.moveTo(x0 + 26, 64); g.lineTo(x1 - 26, 64); g.quadraticCurveTo(x1, 96, x1, 134); g.lineTo(x1, 640); g.quadraticCurveTo(x1, 684, x1 - 30, 706); g.lineTo(x0 + 30, 706); g.quadraticCurveTo(x0, 684, x0, 640); g.lineTo(x0, 134); g.quadraticCurveTo(x0, 96, x0 + 26, 64); g.closePath(); };
  body(); g.save(); g.clip();
  const f = g.createLinearGradient(0, 60, 0, 710); f.addColorStop(0, '#ffb23e'); f.addColorStop(0.45, '#ff3f7f'); f.addColorStop(1, '#7a1fd0'); g.fillStyle = f; g.fillRect(0, 0, W, H);
  // sliced citrus wheels and swooshes on the label
  const slice = (x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#ffd95a'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(0, 0, r * 0.88, 0, 7); g.fill(); g.fillStyle = '#ff9f1c'; for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.beginPath(); g.moveTo(r * 0.08, 0); g.arc(0, 0, r * 0.8, 0.07, Math.PI / 4 - 0.07); g.closePath(); g.fill(); g.restore(); } g.restore(); };
  slice(330, 560, 112, 0.3); slice(86, 236, 78, 0.9);
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, 520); g.bezierCurveTo(150, 420, 270, 480, 390, 330); g.stroke();
  g.save(); g.translate(210, 408); g.rotate(-0.16); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  adFit(g, 'Glimmer', 'italic 900', 88, 270, 'Georgia, serif'); g.lineWidth = 16; g.strokeStyle = '#5a0f8a'; g.strokeText('Glimmer', 0, -36); g.fillStyle = '#fff'; g.fillText('Glimmer', 0, -36);
  adFont(g, '900', 104); g.lineWidth = 18; g.strokeText('FIZZ', 0, 54); g.fillStyle = '#ffe14a'; g.fillText('FIZZ', 0, 54); g.restore();
  g.fillStyle = '#fff'; adFont(g, '800', 21); g.textAlign = 'center'; g.fillText('CITRUS  SUNSET', 210, 628); adFont(g, '600', 15); g.fillText('SPARKLING  ·  ZERO SUGAR', 210, 656);
  // round shading: dark edges, a hot strip and a soft one
  const sh = g.createLinearGradient(x0, 0, x1, 0); [[0, 'rgba(20,0,40,.62)'], [0.12, 'rgba(20,0,40,.1)'], [0.2, 'rgba(255,255,255,.55)'], [0.27, 'rgba(255,255,255,.12)'], [0.5, 'rgba(255,255,255,0)'], [0.78, 'rgba(20,0,40,.16)'], [0.88, 'rgba(255,255,255,.16)'], [1, 'rgba(20,0,40,.7)']].forEach(s => sh.addColorStop(s[0], s[1])); g.fillStyle = sh; g.fillRect(0, 0, W, H);
  // cold drops
  for (let i = 0; i < 190; i++) { const x = x0 + Math.random() * (x1 - x0), y = 110 + Math.random() * 580, r = 1.5 + Math.random() ** 3 * 8; g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(x, y, r, r * 1.2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(40,0,60,.28)'; g.beginPath(); g.ellipse(x + r * .2, y + r * .4, r * .7, r * .7, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x - r * .3, y - r * .45, r * .3, 0, 7); g.fill(); }
  g.restore();
  // the lid, tab and base
  const lid = g.createLinearGradient(x0, 0, x1, 0); [[0, '#7d828c'], [0.2, '#f7f9fc'], [0.5, '#aeb4be'], [0.8, '#eef1f5'], [1, '#6d727c']].forEach(s => lid.addColorStop(s[0], s[1]));
  g.fillStyle = lid; g.beginPath(); g.ellipse(210, 62, 126, 20, 0, 0, 7); g.fill(); g.strokeStyle = '#5d626b'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#8b919b'; g.beginPath(); g.ellipse(210, 60, 108, 14, 0, 0, 7); g.fill(); g.fillStyle = '#e8ebf0'; g.beginPath(); g.ellipse(218, 56, 36, 7, 0, 0, 7); g.fill();
  g.fillStyle = lid; g.beginPath(); g.ellipse(210, 708, 120, 13, 0, 0, Math.PI); g.fill(); void R;
  return (adCan = c);
}
const AD_BUB = Array.from({ length: 70 }, (_, i) => ({ x: (i * 0.618) % 1, s: 0.3 + ((i * 0.37) % 1) * 0.9, r: 3 + ((i * 0.71) % 1) ** 2 * 20, o: (i * 0.193) % 1 }));
const AD_DRAW = {
  fizz(g, t) {
    const W = ADW, H = ADH, bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#ff9a2b'); bg.addColorStop(0.45, '#ff3d78'); bg.addColorStop(1, '#5a18c9'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // light rays turning behind the can
    g.save(); g.translate(930, 370); g.rotate(t * 0.00012); for (let i = 0; i < 18; i++) { g.rotate(Math.PI / 9); g.fillStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(255,226,120,.13)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(1100, -95); g.lineTo(1100, 95); g.fill(); } g.restore();
    const gl = g.createRadialGradient(930, 370, 30, 930, 370, 430); gl.addColorStop(0, 'rgba(255,244,190,.9)'); gl.addColorStop(0.5, 'rgba(255,190,110,.35)'); gl.addColorStop(1, 'rgba(255,120,120,0)'); g.fillStyle = gl; g.fillRect(400, 0, W - 400, H);
    for (const b of AD_BUB) { const u = (t * 0.00007 * b.s + b.o) % 1, x = b.x * W + Math.sin(t * 0.001 * b.s + b.o * 9) * 18, y = H + 30 - u * (H + 60); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(x, y, b.r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x - b.r * .35, y - b.r * .35, b.r * .2, 0, 7); g.fill(); }
    // the can, bobbing
    const c = adCanPic(); g.save(); g.translate(930, 372 + Math.sin(t * 0.0013) * 9); g.rotate(0.13 + Math.sin(t * 0.0009) * 0.025); g.shadowColor = 'rgba(40,0,60,.55)'; g.shadowBlur = 40; g.shadowOffsetX = 18; g.shadowOffsetY = 26; g.drawImage(c, -195, -352, 390, 705); g.restore();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(60,0,80,.45)'; g.shadowBlur = 18; g.shadowOffsetY = 5;
    g.fillStyle = '#fff'; adFit(g, 'Sip the', 'italic 700', 86, 560, 'Georgia, serif'); g.fillText('Sip the', 74, 226);
    g.fillStyle = '#ffe75c'; adFit(g, 'SUNSET', '900', 176, 610); g.fillText('SUNSET', 66, 382);
    g.shadowBlur = 0; g.shadowOffsetY = 0; g.fillStyle = '#fff'; adFont(g, '700', 35); g.fillText('New citrus sparkle. Zero sugar.', 74, 450);
    g.fillStyle = '#fff'; g.beginPath(); if (g.roundRect) g.roundRect(74, 500, 330, 76, 38); else g.rect(74, 500, 330, 76); g.fill(); g.fillStyle = '#c4205e'; adFont(g, '900', 34); g.textAlign = 'center'; g.fillText('GLIMMERFIZZ', 239, 550);
  },
  felt(g, t) {
    const W = ADW, H = ADH, bg = g.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H / 2, 820); bg.addColorStop(0, '#1d6b50'); bg.addColorStop(1, '#041a13'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.09; g.fillStyle = '#ffe2a0'; g.textAlign = 'center'; g.textBaseline = 'middle'; adFont(g, '400', 150); for (let i = 0; i < 24; i++) g.fillText('♠♥♣♦'[i % 4], ((i * 223 + t * 0.012) % (W + 200)) - 100, 80 + (i % 4) * 190); g.globalAlpha = 1;
    g.strokeStyle = '#e9bd55'; g.lineWidth = 6; g.strokeRect(28, 28, W - 56, H - 56); g.lineWidth = 2; g.strokeRect(42, 42, W - 84, H - 84);
    const gg = g.createLinearGradient(0, 220, 0, 430); gg.addColorStop(0, '#fff3c8'); gg.addColorStop(0.5, '#eec15a'); gg.addColorStop(1, '#a86f1c'); g.fillStyle = gg; g.shadowColor = 'rgba(255,200,90,.6)'; g.shadowBlur = 40; adFont(g, '700', 250, 'Cinzel, Georgia, serif'); g.fillText('FELT', W / 2, 320); g.shadowBlur = 0;
    g.fillStyle = '#f5ecd6'; adFont(g, '600', 48, 'Georgia, serif'); g.fillText(window.FELT_SOLO ? 'Four floors. Every game free.' : 'The free casino. Bring your friends.', W / 2, 500); g.fillStyle = '#e9bd55'; adFont(g, '800', 28); g.fillText('FREE CHIPS   ·   NOTHING TO BUY   ·   JUST FOR FUN', W / 2, 580);
  },
  // ---- open spots, for showing advertisers where they could be. Each is still, so it is painted once and costs nothing after that.
  spaceInk(g) {
    const W = ADW, H = ADH; g.fillStyle = '#101a3c'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f4d58a'; g.lineWidth = 7;
    for (const [x, y, a, b] of [[60, 60, 1, 1], [W - 60, 60, -1, 1], [60, H - 60, 1, -1], [W - 60, H - 60, -1, -1]]) { g.beginPath(); g.moveTo(x + 110 * a, y); g.lineTo(x, y); g.lineTo(x, y + 110 * b); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fffaf0'; adFit(g, 'Your ad here', '700', 230, W - 200, '"Cormorant Garamond", Georgia, serif'); g.fillText('Your ad here', W / 2, 390);
    g.fillStyle = '#f4d58a'; adFont(g, '600', 46); g.fillText('A picture or a video, on the big screens', W / 2, 500);
  },
  spaceSun(g) {
    const W = ADW, H = ADH; g.fillStyle = '#ffc931'; g.fillRect(0, 0, W, H); g.fillStyle = '#ff5a36'; g.beginPath(); g.arc(1090, 610, 330, 0, 7); g.fill(); g.fillStyle = '#1b1712'; g.beginPath(); g.arc(1090, 610, 150, 0, 7); g.fill();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#1b1712'; adFont(g, '900', 212); g.fillText('YOUR', 74, 262); g.fillText('AD HERE', 74, 458, 980); adFont(g, '700', 44); g.fillText('Players walk right past this wall.', 80, 590);
  },
  spaceMint(g) {
    const W = ADW, H = ADH; g.fillStyle = '#0c6b58'; g.fillRect(0, 0, W, H); g.fillStyle = '#f6efdf'; g.fillRect(80, 80, 470, H - 160);
    // an empty picture frame: hills and a sun, the way a missing picture is drawn
    g.save(); g.beginPath(); g.rect(80, 80, 470, H - 160); g.clip(); g.fillStyle = '#ffc46b'; g.beginPath(); g.arc(420, 230, 62, 0, 7); g.fill(); g.fillStyle = '#e8745a'; g.beginPath(); g.moveTo(60, 660); g.lineTo(250, 350); g.lineTo(440, 660); g.fill(); g.fillStyle = '#1f9a7d'; g.beginPath(); g.moveTo(270, 660); g.lineTo(440, 440); g.lineTo(620, 660); g.fill(); g.restore();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff8e8'; adFont(g, '900', 132); g.fillText('Your', 620, 270); g.fillText('ad here', 620, 410); g.fillStyle = '#ffd98a'; adFont(g, '600', 42); g.fillText('Your picture, your colors,', 624, 510); g.fillText('part of the room.', 624, 566);
  },
  space(g, t) {
    const W = ADW, H = ADH; g.fillStyle = '#0a0d16'; g.fillRect(0, 0, W, H);
    const u = (t * 0.00025) % 1; for (let i = 0; i < 9; i++) { const k = (i / 9 + u) % 1; g.strokeStyle = 'hsla(' + (200 + k * 130) + ',90%,65%,' + (0.5 * (1 - k)) + ')'; g.lineWidth = 5; const w = 260 + k * 1200, h = w * 9 / 16; g.strokeRect(W / 2 - w / 2, H / 2 - h / 2, w, h); }
    const v = g.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 560); v.addColorStop(0, 'rgba(10,13,22,.96)'); v.addColorStop(1, 'rgba(10,13,22,0)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.shadowColor = '#5fd0ff'; g.shadowBlur = 34; adFont(g, '900', 150); g.fillText('YOUR AD HERE', W / 2, 330, W - 120); g.shadowBlur = 0; g.fillStyle = '#9fdcff'; adFont(g, '700', 42); g.fillText('On every big screen in the casino', W / 2, 460);
  }
};
// ---------- the two channels ----------
const adDir5 = new THREE.Vector3();
function adPlay(c, now) {   // which spot a channel shows right now (clock based, so everyone sees the same one)
  const day = Date.now(), run = ADTV.list.filter(x => !(x.from && day < Date.parse(x.from)) && !(x.to && day >= Date.parse(x.to))), L = run.length ? run : AD_HOUSE, tot = L.reduce((a, x) => a + (x.secs || 10), 0); let u = (Date.now() / 1000 + c.i * tot * 0.5) % tot, k = 0;
  while (u >= (L[k].secs || 10)) { u -= L[k].secs || 10; k++; }
  void now; return { ad: L[k], at: u };
}
function adDraw5(c, t) {
  if (ADTV.source) { const m = ADTV.source(c.i, t); if (m) { c.g.setTransform(1, 0, 0, 1, 0, 0); c.g.drawImage(m, 0, 0, c.cv.width, c.cv.height); c.tex.needsUpdate = true; needs = true; c.cur = null; return; } }   // an in-game ad network can draw a screen itself: return an image, video or canvas
  const P = ADTV.force || ADTV.take ? { ad: ADTV.force || ADTV.take, at: 5 } : adPlay(c, t), ad = P.ad, g = c.g; if (!ad) return;
  const moving = ad.draw && !/^space./.test(ad.draw) || ad.video, fresh = c.cur !== ad.id; if (!moving && !fresh && !c.dirty) return; c.cur = ad.id; c.dirty = false;
  g.save(); g.setTransform(c.cv.width / ADW, 0, 0, c.cv.height / ADH, 0, 0); g.globalAlpha = 1;
  if (ad.draw && AD_DRAW[ad.draw]) AD_DRAW[ad.draw](g, t);
  else {
    g.fillStyle = '#000'; g.fillRect(0, 0, ADW, ADH); let m = ad._m;
    if (!m && ad.img) { m = ad._m = new Image(); m.crossOrigin = 'anonymous'; m.onload = () => { m._ok = 1; ADTV && ADTV.chs.forEach(q => { q.dirty = true; }); }; m.onerror = () => { ad._bad = 1; }; m.src = ad.img; }
    if (!m && ad.video) { m = ad._m = document.createElement('video'); m.crossOrigin = 'anonymous'; m.muted = true; m.loop = true; m.playsInline = true; m.oncanplay = () => { m._ok = 1; }; m.onerror = () => { ad._bad = 1; }; m.src = ad.video; }
    if (ad._bad) AD_DRAW.felt(g, t);
    else if (m && m._ok) { if (ad.video && m.paused) m.play().catch(() => {}); const w = m.videoWidth || m.naturalWidth || ADW, h = m.videoHeight || m.naturalHeight || ADH, k = Math.max(ADW / w, ADH / h); g.drawImage(m, (ADW - w * k) / 2, (ADH - h * k) / 2, w * k, h * k); }
  }
  g.setTransform(c.cv.width / ADW, 0, 0, c.cv.height / ADH, 0, 0); g.shadowBlur = 0; g.shadowOffsetX = g.shadowOffsetY = 0;
  if (ad.sample) { g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(ADW - 236, ADH - 62, 216, 44); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; adFont(g, '800', 28); g.fillText('SAMPLE AD', ADW - 128, ADH - 39); }
  else if (!ad.house) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(ADW - 74, ADH - 44, 58, 28); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; adFont(g, '800', 18); g.fillText('AD', ADW - 45, ADH - 29); }
  g.restore(); c.tex.needsUpdate = true; needs = true;
}
// ---------- the screens ----------
function adTVs5() {
  try {
    const CH = ceilH(), { brass } = mat5(), black = new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 0.35, metalness: 0.6 }), edge = new THREE.MeshBasicMaterial({ color: 0xffd58a, toneMapped: false });
    ADTV = { list: adList5 || AD_HOUSE, chs: [], seen: (ADTV && ADTV.seen) || {}, source: ADTV && ADTV.source, force: ADTV && ADTV.force, take: ADTV && ADTV.take, spots: ADTV5 };
    for (let i = 0; i < 2; i++) { const cv = document.createElement('canvas'), k = lite ? 0.5 : 0.75; cv.width = ADW * k; cv.height = ADH * k; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = lite ? 2 : 8;
      ADTV.chs.push({ i, cv, g: cv.getContext('2d'), tex, mat: new THREE.MeshBasicMaterial({ map: tex, color: 0xe8e8e8, toneMapped: false }), last: -1e9 }); }
    const halo = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0.4, toneMapped: false, map: canvasTex(128, 128, (g, w, h) => { const q = g.createRadialGradient(64, 64, 26, 64, 64, 64); q.addColorStop(0, 'rgba(255,205,150,1)'); q.addColorStop(1, 'rgba(255,205,150,0)'); g.clearRect(0, 0, w, h); g.fillStyle = q; g.fillRect(0, 0, w, h); }) });
    for (const S of ADTV5) {
      const w = S.w, h = w * 9 / 16, g = new THREE.Group(); g.position.set(S.x, S.y, S.z); g.rotation.y = S.ry; add(g);
      const dp = S.hang ? 0.5 : 0.24, body = new THREE.Mesh(new RoundedBoxGeometry(w + 0.36, h + 0.36, dp, 3, 0.08), black); g.add(shadowy(body));
      const faces = S.hang ? [1, -1] : [1];
      for (const f of faces) {
        const sc = new THREE.Mesh(new THREE.PlaneGeometry(w, h), ADTV.chs[f > 0 ? S.ch : 1 - S.ch].mat); sc.position.z = f * (dp / 2 + 0.012); if (f < 0) sc.rotation.y = Math.PI; sc.userData.dyn = true; g.add(sc);
        for (const [sx, sy, x, y] of [[w + 0.12, 0.035, 0, h / 2 + 0.05], [w + 0.12, 0.035, 0, -h / 2 - 0.05], [0.035, h + 0.12, w / 2 + 0.05, 0], [0.035, h + 0.12, -w / 2 - 0.05, 0]]) { const e = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, 0.03), edge); e.position.set(x, y, f * (dp / 2 + 0.01)); g.add(e); }
      }
      if (S.hang) { const len = CH - S.y - h / 2; for (const sx of [-1, 1]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 10), brass); rod.position.set(sx * w * 0.34, h / 2 + len / 2, 0); g.add(rod); } }
      else { const hl = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.35, h * 1.55), halo); hl.position.z = -dp / 2 + 0.03; hl.userData.dyn = true; g.add(hl); }
      if (window.FELT_DEMO && !window.FELT_SOLO) {   // the advertiser preview numbers each screen on a small brass plate
        const n = ADTV5.indexOf(S) + 1, pl = new THREE.MeshBasicMaterial({ toneMapped: false, map: canvasTex(512, 96, (c, pw, ph) => { c.fillStyle = '#e4c069'; c.fillRect(0, 0, pw, ph); c.strokeStyle = '#6d4c12'; c.lineWidth = 5; c.strokeRect(7, 7, pw - 14, ph - 14); c.fillStyle = '#2a1c06'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 50px Inter, Arial'; c.fillText('AD SPOT ' + n, pw / 2, ph / 2 + 3); }) });
        for (const f of faces) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.3, w * 0.3 * 96 / 512), pl); q.position.set(0, -h / 2 - 0.2 - w * 0.03, f * (dp / 2 + 0.02)); if (f < 0) q.rotation.y = Math.PI; g.add(q); }
      }
      mergeStatic(g);
    }
    ADTV.chs.forEach(c => adDraw5(c, 6000));
    const wp = new THREE.Vector3(); anim.push(t => {
      // redraw only the channels somebody can see, at TV speed
      if (!ADTV) return; const rate = lite ? 1000 : 1000 / 10;   // ten pictures a second looks like TV and keeps the graphics card free for the room
      for (const c of ADTV.chs) { if (t - c.last < rate) continue; let near = false, far = 1e9;
        for (const S of ADTV5) { if (!S.hang && S.ch !== c.i) continue; wp.set(S.x, S.y, S.z).sub(cam.position); const l = wp.length(); if (l < 62 && wp.dot(cam.getWorldDirection(adDir5)) > -4) { near = true; far = Math.min(far, l - S.w); } }
        if (near && t - c.last < rate * (far < 16 ? 1 : far < 30 ? 2 : 4) * (Q.near > 1 ? 1.5 : 1) - 8) continue;   // full motion when you stand near it, a calmer picture from across the hall
        if (near) { const gone = Math.min(1, (t - c.last) / 1000); c.last = t; adDraw5(c, t); if (c.cur && !document.hidden) ADTV.seen[c.cur] = (ADTV.seen[c.cur] || 0) + gone; } } });
    if (!adList5) { adList5 = AD_HOUSE; fetch('/ads.json').then(r => r.ok ? r.json() : null).then(L => { L = (L && L.ads || []).filter(a => a && a.id && (a.img || a.video || AD_DRAW[a.draw])); if (L.length) { adList5 = L; if (ADTV) ADTV.list = L; } }).catch(() => {}); }
  } catch (e) { console.warn('adTVs5', e); }
}

// the ad spot tour (demo): glide to a spot in front of screen i; adTour(null) goes back to walking
function adTour(i) {
  if (!cam || !me) return 0; if (i == null) { me.visible = true; if (meTag) meTag.visible = true; goHome(); return 0; }
  const S = ADTV5[i], f = Math.tan(cam.fov * Math.PI / 360), asp = Math.min(cam.aspect, 1.5), d = asp > 1.2 && S.vd || S.w / 2 / f / asp / 0.62, n = new THREE.Vector3(Math.sin(S.ry), 0, Math.cos(S.ry)), l = new THREE.Vector3(S.x, S.y - (S.hang ? 0.6 : 0.2), S.z);
  const p = l.clone().addScaledVector(n, d); p.y = S.vy ? S.vy : S.hang ? S.y - 5 : Math.max(2.2, S.y - 1.6); if (roam) endRoam(); camHeld = true; me.visible = false; if (meTag) meTag.visible = false;
  camAnim = { t0: performance.now(), dur: 1500, fromP: cam.position.clone(), toP: p, fromL: lookNow.clone(), toL: l, fromF: cam.fov, toF: cam.fov, done: null }; needs = true; return ADTV5.length;
}
