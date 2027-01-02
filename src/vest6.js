/* ---------------- The house waistcoat: what every free character wears ----------------
   One painted picture on the body instead of extra shapes, so it costs nothing to draw: a darker vest with a white shirt front, a gold bow tie,
   buttons, a belt and a gold chip on the back (the side you look at all day). Paid bodies, suits and tops from the character creator keep their own look. */
const VEST_SLEEVE6 = new THREE.Color('#f4f0e6'); let bodyGeoV6 = null; const vestT6 = new Map();
function bodyGeo6() {   // the same capsule for everyone, with the picture spread by height instead of by row
  if (bodyGeoV6) return bodyGeoV6; const g = bodyGeoV6 = new THREE.CapsuleGeometry(0.46, 0.5, 8, 24), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, (p.getY(i) + 0.71) / 1.42); return g;
}
function vestTex6(col) {   // col null = shades of grey for the crowd, whose colour comes from each guest
  const k = col || 'grey'; if (vestT6.has(k)) return vestT6.get(k);
  const W = 1024, H = 512, base = new THREE.Color(col || '#ffffff'), mix = (c, a) => '#' + base.clone().lerp(new THREE.Color(c), a).getHexString(), lum = base.r * 0.3 + base.g * 0.59 + base.b * 0.11, dk = !col ? 0.6 : lum > 0.45 ? 0.84 : 0.68, gold = col ? '#f0c04e' : '#ffffff', vest = mix('#0b0d16', dk), vest2 = mix('#0b0d16', Math.min(0.93, dk + 0.1)), X = m => m / 2.89 * W, Y = h => H * (1 - h / 1.42);
  const t = canvasTex(W, H, c => {
    c.fillStyle = col || '#ffffff'; c.fillRect(0, 0, W, H); const q = c.createLinearGradient(0, Y(0.86), 0, Y(0.6)); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = q; c.fillRect(0, Y(0.86), W, H);
    // the vest: high at the back, scooped under the arms, open in a V at the front (the front is where the picture's two ends meet)
    const top = x => { const f = Math.min(x, W - x), b = Math.abs(x - W / 2); return Y(f < 150 ? 0.34 + 0.38 * Math.pow(f / 150, 0.8) : b < 150 ? 0.74 : 0.72 - 0.17 * Math.pow(Math.sin(Math.PI * (Math.min(f, 362) - 150) / 212), 2)); };
    c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 4) c.lineTo(x, top(x)); c.lineTo(W, H); c.closePath(); c.save(); c.fillStyle = vest; c.fill(); c.clip();
    c.strokeStyle = vest2; c.lineWidth = 3; for (let x = 8; x < W; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    const s = c.createLinearGradient(0, Y(0.4), 0, H); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = s; c.fillRect(0, 0, W, H); c.restore();
    for (const o of [0, W]) { c.save(); c.translate(o, 0);   // shirt, buttons, bow tie: drawn at both ends
      c.fillStyle = col ? '#fbf8f0' : '#ffffff'; c.beginPath(); c.moveTo(0, Y(0.33)); for (let x = -130; x <= 130; x += 5) { if (x === -130) c.moveTo(x, Y(0.7)); } c.quadraticCurveTo(0, Y(0.76), 130, Y(0.7)); c.lineTo(104, Y(0.6)); c.lineTo(0, Y(0.34)); c.lineTo(-104, Y(0.6)); c.closePath(); c.fill();
      c.fillStyle = gold; for (const h of [0.3, 0.23, 0.16]) { c.beginPath(); c.arc(0, Y(h), 7, 0, 7); c.fill(); } c.strokeStyle = vest2; c.lineWidth = 3; c.beginPath(); c.moveTo(12, Y(0.33)); c.lineTo(12, H); c.stroke();
      c.fillStyle = col ? '#b8182c' : '#777777'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, Y(0.645)); c.lineTo(d * 52, Y(0.7)); c.quadraticCurveTo(d * 60, Y(0.645), d * 52, Y(0.59)); c.closePath(); c.fill(); } c.beginPath(); c.arc(0, Y(0.645), 12, 0, 7); c.fill(); c.restore(); }
    c.strokeStyle = gold; c.lineWidth = 7; c.beginPath(); for (let x = 0; x <= W; x += 4) x ? c.lineTo(x, top(x)) : c.moveTo(x, top(x)); c.stroke();
    // the gold chip on the back
    if (col) { const cx = W / 2, cy = Y(0.47), r = X(0.18); c.fillStyle = gold; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.fillStyle = vest; for (let i = 0; i < 8; i++) { c.save(); c.translate(cx, cy); c.rotate(i * Math.PI / 4); c.fillRect(-7, -r, 14, 13); c.restore(); } c.beginPath(); c.arc(cx, cy, r * 0.7, 0, 7); c.fill(); c.strokeStyle = gold; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, r * 0.58, 0, 7); c.stroke(); c.fillStyle = gold; c.font = '700 ' + Math.round(r * 0.95) + 'px "Cormorant Garamond", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('F', cx, cy + 3); }
  }); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; vestT6.set(k, t); return t;
}
const vestFor6 = (look, it, cc) => !(it.price || it.gift || it.metal || it.glow || look.suit || look.extra === 'x_cape' || (cc && cc.tp != null));
