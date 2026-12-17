/* =====================================================================================================
   Themed slot machines (5.22). Every bank of 3-reel slots has a theme: its own reel art, symbol names,
   cabinet colours, marquee and win sound. Only the look changes: every theme draws the same six reel
   symbols the server pays on (7, B, S, H, D, C in server/comp.js), so the odds and payouts are identical.
   Shared by the 3D casino (reel strips, marquees) and the slots sheet (symbol pictures, win names).
   ===================================================================================================== */
(function () {
  // sym: [glyph, name, plural]. Glyph '7' and 'BAR' are drawn by hand; anything else is a picture (emoji).
  // red = all three from H/D (pays 2x), black = all three from S/C (pays 2x).
  var THEMES = [
    { key: 'vegas', title: 'Vegas Classic', name: 'VEGAS CLASSIC', sub: 'Real Las Vegas reels', cab: 0xb9bdc6, trim: 0xd8202c, glow: 0xffd040, bg: ['#7a0a10', '#2a0306'], ink: '#fff4c8', art: 'bulbs', reel: ['#fffdf6', '#e8e0cc'], dark: false,
      seven: { fill: ['#ff5a4d', '#d0121e', '#7a0610'], edge: '#1f4fd0' }, bar: { plates: 3, fill: '#15171b', ink: '#ffffff' },
      sym: { '7': ['7', 'Red 7', 'Red 7s'], B: ['BAR', 'Triple BAR', 'Triple BARs'], S: ['🔔', 'Bell', 'Bells'], C: ['🍋', 'Lemon', 'Lemons'], H: ['🍒', 'Cherries', 'Cherries'], D: ['🍉', 'Watermelon', 'Watermelons'] },
      red: 'Cherries and melons', black: 'Bells and lemons', win: 'bells' },
    { key: 'galaxy', title: 'Galaxy', name: 'GALAXY', sub: 'Spin among the stars', cab: 0x15103a, trim: 0x9fb4ff, glow: 0x8a6cff, bg: ['#1c1458', '#04031a'], ink: '#efe8ff', art: 'galaxy', reel: ['#1b1650', '#06041c'], dark: true,
      seven: { fill: ['#bff6ff', '#4fd0ff', '#6a3cff'], edge: '#ffffff', glow: '#7fd8ff' }, bar: null,
      sym: { '7': ['7', 'Supernova 7', 'Supernova 7s'], B: ['🪐', 'Ringed Planet', 'Ringed Planets'], S: ['🚀', 'Rocket', 'Rockets'], C: ['🛸', 'UFO', 'UFOs'], H: ['☄️', 'Comet', 'Comets'], D: ['🌙', 'Moon', 'Moons'] },
      red: 'Comets and moons', black: 'Rockets and UFOs', win: 'sweep' },
    { key: 'rainbow', title: 'Rainbow Riches', name: 'RAINBOW RICHES', sub: 'Gold at the end of the rainbow', cab: 0x0f5a32, trim: 0xffd040, glow: 0xff7ad9, bg: ['#0f6a3a', '#03200f'], ink: '#fff6c8', art: 'rainbow', reel: ['#fffdf2', '#f1ead2'], dark: false,
      seven: { emoji: '💰', halo: '#ffd040' }, bar: null,
      sym: { '7': ['💰', 'Pot of Gold', 'Pots of Gold'], B: ['🌈', 'Rainbow', 'Rainbows'], S: ['🍀', 'Clover', 'Clovers'], C: ['💵', 'Cash Stack', 'Cash Stacks'], H: ['🪙', 'Gold Coin', 'Gold Coins'], D: ['💎', 'Gem', 'Gems'] },
      red: 'Coins and gems', black: 'Clovers and cash', win: 'chime' },
    { key: 'sevens', title: 'Lucky Sevens', name: 'LUCKY SEVENS', sub: 'Hot 7s pay 200x', cab: 0x6a0810, trim: 0xe9e9f0, glow: 0xff3a48, bg: ['#5a0610', '#160204'], ink: '#ffeeb8', art: 'sevens', reel: ['#fffaf0', '#ecdfc4'], dark: false,
      seven: { fill: ['#ffe27a', '#ff9a1f', '#d0121e'], edge: '#7a0610', flame: true }, bar: { plates: 1, fill: '#c99a2e', ink: '#2a1a04', label: '777' },
      sym: { '7': ['7', 'Blazing 7', 'Blazing 7s'], B: ['BAR', 'Gold 777 BAR', 'Gold 777 BARs'], S: ['⭐', 'Star', 'Stars'], C: ['🔔', 'Bell', 'Bells'], H: ['🍒', 'Cherries', 'Cherries'], D: ['🍀', 'Clover', 'Clovers'] },
      red: 'Cherries and clovers', black: 'Stars and bells', win: 'bells' },
    { key: 'neon', title: 'Neon Nights', name: 'NEON NIGHTS', sub: 'The party never stops', cab: 0x2a0a3a, trim: 0x4fe8ff, glow: 0xff4fd8, bg: ['#2a0a4a', '#0a0420'], ink: '#ffffff', art: 'neon', reel: ['#1e0a36', '#090312'], dark: true,
      seven: { fill: ['#ffd0f4', '#ff4fd8', '#a01880'], edge: '#4fe8ff', glow: '#ff4fd8' }, bar: null,
      sym: { '7': ['7', 'Neon 7', 'Neon 7s'], B: ['👑', 'Crown', 'Crowns'], S: ['🎵', 'Note', 'Notes'], C: ['🍸', 'Cocktail', 'Cocktails'], H: ['💖', 'Heart', 'Hearts'], D: ['💎', 'Diamond', 'Diamonds'] },
      red: 'Hearts and diamonds', black: 'Notes and cocktails', win: 'arcade' },
    { key: 'ocean', title: 'Ocean Treasure', name: 'OCEAN TREASURE', sub: 'Sunken gold', cab: 0x0a3a4a, trim: 0xc0d6e0, glow: 0x3fe0ff, bg: ['#0c4a6a', '#031a2a'], ink: '#d8fbff', art: 'waves', reel: ['#e9fbff', '#bfe6f0'], dark: false,
      seven: { fill: ['#fff2a8', '#f2b520', '#8a5a08'], edge: '#0a3a4a' }, bar: null,
      sym: { '7': ['7', 'Treasure 7', 'Treasure 7s'], B: ['⚓', 'Anchor', 'Anchors'], S: ['🐬', 'Dolphin', 'Dolphins'], C: ['🐠', 'Fish', 'Fish'], H: ['🦀', 'Crab', 'Crabs'], D: ['🐙', 'Octopus', 'Octopuses'] },
      red: 'Crabs and octopuses', black: 'Dolphins and fish', win: 'bubbles' }
  ];
  var BY = {}; THEMES.forEach(function (t, i) { t.i = i; BY[t.key] = t; });
  var EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Segoe UI Symbol",sans-serif';
  // does this device draw colour emoji? (if not, pictures fall back to a coloured badge with the symbol's name)
  var emojiOK = null;
  function canEmoji() {
    if (emojiOK !== null) return emojiOK;
    try { var c = document.createElement('canvas'); c.width = c.height = 32; var g = c.getContext('2d'); g.font = '24px ' + EMOJI; g.textBaseline = 'middle'; g.fillText('🍒', 2, 16);
      var d = g.getImageData(0, 0, 32, 32).data; emojiOK = false; for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 100 && Math.abs(d[i] - d[i + 1]) > 40) { emojiOK = true; break; }
    } catch (e) { emojiOK = false; }
    return emojiOK;
  }
  function theme(k) { if (k && typeof k === 'object' && k.sym) return k; return typeof k === 'number' ? THEMES[((k % THEMES.length) + THEMES.length) % THEMES.length] : (BY[k] || THEMES[0]); }
  var BADGE = { S: '#4f7cff', C: '#3ddc84', H: '#ff4f6a', D: '#ffb02e', B: '#c38cff', '7': '#ff3b3b' };
  // draw symbol s of theme th centred at (x, y) in a cell of size z (canvas 2D)
  function draw(g, th, s, x, y, z) {
    th = theme(th); var sp = th.sym[s] || th.sym.S, gl = sp[0];
    g.save(); g.translate(x, y); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (gl === '7') {
      var S7 = th.seven, f = Math.round(z * 0.86);
      if (S7.glow) { g.shadowColor = S7.glow; g.shadowBlur = z * 0.22; }
      if (S7.flame) { var fl = g.createRadialGradient(0, z * 0.2, z * 0.05, 0, 0, z * 0.55); fl.addColorStop(0, 'rgba(255,190,60,.75)'); fl.addColorStop(1, 'rgba(255,90,0,0)'); g.fillStyle = fl; g.beginPath(); g.ellipse(0, 0, z * 0.42, z * 0.5, 0, 0, 7); g.fill(); }
      g.font = '900 ' + f + 'px Georgia, "Times New Roman", serif';
      var gr = g.createLinearGradient(0, -f / 2, 0, f / 2); gr.addColorStop(0, S7.fill[0]); gr.addColorStop(0.55, S7.fill[1]); gr.addColorStop(1, S7.fill[2]);
      g.lineJoin = 'round'; g.lineWidth = Math.max(2, z * 0.075); g.strokeStyle = S7.edge; g.strokeText('7', 0, z * 0.04); g.shadowBlur = 0; g.fillStyle = gr; g.fillText('7', 0, z * 0.04);
    } else if (gl === 'BAR' && th.bar) {
      var B = th.bar, n = B.plates, w = z * 0.84, h = n === 1 ? z * 0.4 : z * 0.2, gap = z * 0.05, y0 = -(n * h + (n - 1) * gap) / 2;
      for (var k = 0; k < n; k++) { var yy = y0 + k * (h + gap), bg = g.createLinearGradient(0, yy, 0, yy + h); bg.addColorStop(0, B.fill === '#15171b' ? '#4b4f57' : '#ffe08a'); bg.addColorStop(0.5, B.fill); bg.addColorStop(1, B.fill === '#15171b' ? '#2c2f35' : '#8a6420');
        g.fillStyle = bg; g.beginPath(); if (g.roundRect) g.roundRect(-w / 2, yy, w, h, h * 0.22); else g.rect(-w / 2, yy, w, h); g.fill(); g.lineWidth = Math.max(1, z * 0.02); g.strokeStyle = '#000'; g.stroke();
        g.fillStyle = B.ink; g.font = '900 ' + Math.round(h * 0.7) + 'px Inter, Arial, sans-serif'; g.fillText(B.label || 'BAR', 0, yy + h / 2 + h * 0.04); }
    } else {
      if (th.dark || (s === '7' && th.seven.halo)) { var hc = s === '7' && th.seven.halo ? th.seven.halo : '#' + th.glow.toString(16).padStart(6, '0'), hg = g.createRadialGradient(0, 0, z * 0.05, 0, 0, z * 0.5); hg.addColorStop(0, hc + '88'); hg.addColorStop(1, hc + '00'); g.fillStyle = hg; g.beginPath(); g.arc(0, 0, z * 0.5, 0, 7); g.fill(); }
      if (canEmoji()) { g.globalAlpha = 1; g.fillStyle = '#000'; g.font = Math.round(z * 0.7) + 'px ' + EMOJI; g.fillText(gl, 0, z * 0.05); }
      else { var bc = BADGE[s] || '#888'; g.fillStyle = bc; g.beginPath(); g.arc(0, 0, z * 0.36, 0, 7); g.fill(); g.lineWidth = z * 0.04; g.strokeStyle = '#fff'; g.stroke();
        g.fillStyle = '#fff'; g.font = '900 ' + Math.round(z * 0.15) + 'px Inter, Arial'; var nm = sp[1].toUpperCase(); g.fillText(nm.length > 8 ? nm.split(' ').pop().slice(0, 8) : nm, 0, z * 0.02); }
    }
    g.restore();
  }
  // a picture of one symbol for the slots sheet (cached data URL)
  var pics = {};
  function pic(th, s, px) {
    th = theme(th); px = px || 96; var k = th.key + s + px; if (pics[k]) return pics[k];
    var c = document.createElement('canvas'); c.width = c.height = px; var g = c.getContext('2d');
    if (th.dark) { var gr = g.createRadialGradient(px / 2, px / 2, 2, px / 2, px / 2, px * 0.7); gr.addColorStop(0, th.reel[0]); gr.addColorStop(1, th.reel[1]); g.fillStyle = gr; g.beginPath(); if (g.roundRect) g.roundRect(0, 0, px, px, px * 0.18); else g.rect(0, 0, px, px); g.fill(); }
    draw(g, th, s, px / 2, px / 2, px * 0.92); pics[k] = c.toDataURL(); return pics[k];
  }
  function img(th, s, cls) { return '<img class="sy ' + (cls || '') + '" alt="' + theme(th).sym[s][1] + '" src="' + pic(th, s) + '">'; }
  // the theme's own name for a result (same rules and order as slotPay on the server)
  function winName(th, a, mult) {
    th = theme(th); var S = th.sym, n7 = a.filter(function (x) { return x === '7'; }).length, nB = a.filter(function (x) { return x === 'B'; }).length;
    if (!mult) return '';
    if (n7 === 3) return 'Three ' + S['7'][2]; if (nB === 3) return 'Three ' + S.B[2]; if (n7 === 2) return 'Two ' + S['7'][2];
    if (a[0] === a[1] && a[1] === a[2]) return 'Three ' + S[a[0]][2];
    if (a.every(function (x) { return x === 'H' || x === 'D'; })) return th.red;
    if (a.every(function (x) { return x === 'S' || x === 'C'; })) return th.black;
    if (nB === 2) return 'Two ' + S.B[2]; if (n7 === 1) return 'One ' + S['7'][1];
    return '';
  }
  // which theme a bank of machines on the casino floor has (G5 floors theme per pod of two back-to-back banks)
  function bankTheme(slot, pods) { return theme(pods ? Math.floor((slot || 0) / 2) : (slot || 0)); }
  window.FELT_SLOTSKINS = { THEMES: THEMES, BY: BY, theme: theme, draw: draw, pic: pic, img: img, winName: winName, bankTheme: bankTheme, canEmoji: canEmoji };
})();
