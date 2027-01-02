// FELT character shop: looks and props players buy with chips they won (chips only, nothing costs real money).
// Shared by the server (checks prices and ownership) and the browser (shop screen and the 3D casino).
(function (root) {
  var ITEMS = [
    // body colours: the first six are free
    { id: 'b_mint', slot: 'body', name: 'Mint', price: 0, col: '#4fd1a5' },
    { id: 'b_sky', slot: 'body', name: 'Sky', price: 0, col: '#5aa9ff' },
    { id: 'b_coral', slot: 'body', name: 'Coral', price: 0, col: '#ff7a6b' },
    { id: 'b_sun', slot: 'body', name: 'Sunny', price: 0, col: '#ffc94a' },
    { id: 'b_grape', slot: 'body', name: 'Grape', price: 0, col: '#9b7bff' },
    { id: 'b_snow', slot: 'body', name: 'Snow', price: 0, col: '#dfe4ea' },
    { id: 'b_tux', slot: 'body', name: 'Tuxedo', price: 4000, col: '#1b1d22', trim: '#ffffff' },
    { id: 'b_neon', slot: 'body', name: 'Neon', price: 9000, col: '#29f0ff', glow: true },
    { id: 'b_gold', slot: 'body', name: 'Solid gold', price: 40000, col: '#e9bd55', metal: true },
    // ears & horns
    { id: 'e_bear', slot: 'ears', name: 'Bear ears', price: 1500 },
    { id: 'e_cat', slot: 'ears', name: 'Cat ears', price: 1500 },
    { id: 'e_bunny', slot: 'ears', name: 'Bunny ears', price: 2500 },
    { id: 'e_antenna', slot: 'ears', name: 'Antenna', price: 3000 },
    { id: 'e_horns', slot: 'ears', name: 'Little horns', price: 5000 },
    // hats
    { id: 'h_cap', slot: 'hat', name: 'Ball cap', price: 800 },
    { id: 'h_beanie', slot: 'hat', name: 'Beanie', price: 1200 },
    { id: 'h_party', slot: 'hat', name: 'Party hat', price: 2000 },
    { id: 'h_cowboy', slot: 'hat', name: 'Cowboy hat', price: 4500 },
    { id: 'h_visor', slot: 'hat', name: 'Dealer visor', price: 3500 },
    { id: 'h_top', slot: 'hat', name: 'Top hat', price: 8000 },
    { id: 'h_viking', slot: 'hat', name: 'Viking helmet', price: 12000 },
    { id: 'h_crown', slot: 'hat', name: 'Crown', price: 50000 },
    // face
    { id: 'f_shades', slot: 'face', name: 'Shades', price: 2500 },
    { id: 'f_stache', slot: 'face', name: 'Mustache', price: 3000 },
    { id: 'f_star', slot: 'face', name: 'Star glasses', price: 6000 },
    { id: 'f_monocle', slot: 'face', name: 'Monocle', price: 7500 },
    // extras
    { id: 'x_bow', slot: 'extra', name: 'Bow tie', price: 1500 },
    { id: 'x_scarf', slot: 'extra', name: 'Scarf', price: 2500 },
    { id: 'x_chain', slot: 'extra', name: 'Gold chain', price: 15000 },
    { id: 'x_cape', slot: 'extra', name: 'Hero cape', price: 20000 },
    { id: 'x_duck', slot: 'extra', name: 'Pool duck', price: 9000 },
    { id: 'x_parrot', slot: 'extra', name: 'Parrot buddy', price: 30000 },
    // props you hold in your hand and can use (F in the casino, or the spark button at a table)
    { id: 'p_coin', slot: 'hand', name: 'Lucky coin', price: 1500, verb: 'Flip the coin' },
    { id: 'p_dice', slot: 'hand', name: 'Pocket dice', price: 2500, verb: 'Roll the dice' },
    { id: 'p_balloon', slot: 'hand', name: 'Balloon', price: 3000, verb: 'Pop the balloon' },
    { id: 'p_popper', slot: 'hand', name: 'Party popper', price: 4000, verb: 'Pop it' },
    { id: 'p_fan', slot: 'hand', name: 'Card fan', price: 5000, verb: 'Fan the cards' },
    { id: 'p_sparkler', slot: 'hand', name: 'Sparkler', price: 6000, verb: 'Light it' },
    { id: 'p_trophy', slot: 'hand', name: 'Mini trophy', price: 25000, verb: 'Raise the trophy' },
    { id: 'p_rose', slot: 'hand', name: 'Red rose', price: 2000, verb: 'Toss the rose' },
    { id: 'p_foam', slot: 'hand', name: 'Foam finger', price: 3000, verb: 'We’re number one' },
    { id: 'p_chicken', slot: 'hand', name: 'Rubber chicken', price: 3500, verb: 'Squeeze it' },
    { id: 'p_horn', slot: 'hand', name: 'Air horn', price: 5000, verb: 'Honk' },
    { id: 'p_bubbles', slot: 'hand', name: 'Bubble wand', price: 6500, verb: 'Blow bubbles' },
    { id: 'p_wand', slot: 'hand', name: 'Magic wand', price: 18000, verb: 'Cast a spell' },
    { id: 'p_boombox', slot: 'hand', name: 'Boombox', price: 24000, verb: 'Drop the beat' },
    { id: 'p_rocket', slot: 'hand', name: 'Firework', price: 35000, verb: 'Launch it' },
    { id: 'p_moneygun', slot: 'hand', name: 'Money gun', price: 150000, verb: 'Make it rain' },
    { id: 'p_confetti', slot: 'hand', name: 'Confetti cannon', price: 6000, verb: 'Fire the confetti' },
    { id: 'p_umbrella', slot: 'hand', name: 'Lucky umbrella', price: 8000, verb: 'Twirl the umbrella' },
    { id: 'p_globe', slot: 'hand', name: 'Snow globe', price: 9000, verb: 'Shake the snow globe' },
    { id: 'p_camera', slot: 'hand', name: 'Selfie camera', price: 12000, verb: 'Snap a selfie' },
    { id: 'p_cake', slot: 'hand', name: 'Party cake', price: 15000, verb: 'Blow out the candles' },
    // more looks
    { id: 'b_lava', slot: 'body', name: 'Lava', price: 18000, col: '#ff5a1f', glow: true },
    { id: 'b_chrome', slot: 'body', name: 'Chrome', price: 60000, col: '#dfe5ee', metal: true },
    { id: 'b_galaxy', slot: 'body', name: 'Galaxy', price: 120000, col: '#6a3cff', glow: true },
    { id: 'b_rainbow', slot: 'body', name: 'Rainbow', price: 250000, col: '#ff4fa3', glow: true, rainbow: true },
    { id: 'h_chef', slot: 'hat', name: 'Chef hat', price: 5000 },
    { id: 'h_pirate', slot: 'hat', name: 'Pirate hat', price: 9000 },
    { id: 'h_prop', slot: 'hat', name: 'Propeller cap', price: 11000 },
    { id: 'h_wizard', slot: 'hat', name: 'Wizard hat', price: 16000 },
    { id: 'h_halo', slot: 'hat', name: 'Halo', price: 35000 },
    { id: 'h_dcrown', slot: 'hat', name: 'Diamond crown', price: 300000 },
    { id: 'e_fox', slot: 'ears', name: 'Fox ears', price: 3500 },
    { id: 'e_unicorn', slot: 'ears', name: 'Unicorn horn', price: 22000 },
    { id: 'f_clown', slot: 'face', name: 'Clown nose', price: 1000 },
    { id: 'f_heart', slot: 'face', name: 'Heart glasses', price: 4500 },
    { id: 'f_pixel', slot: 'face', name: 'Pixel shades', price: 14000 },
    { id: 'f_mask', slot: 'face', name: 'Masquerade mask', price: 20000 },
    { id: 'x_lei', slot: 'extra', name: 'Flower lei', price: 3500 },
    { id: 'x_cat', slot: 'extra', name: 'Cat buddy', price: 28000 },
    { id: 'x_wings', slot: 'extra', name: 'Angel wings', price: 45000 },
    { id: 'x_jetpack', slot: 'extra', name: 'Jetpack', price: 90000 },
    { id: 'x_dragon', slot: 'extra', name: 'Baby dragon', price: 180000 },
    // trails: a little effect that follows you while you walk
    { id: 't_sparkle', slot: 'trail', name: 'Sparkles', price: 7500, cols: ['#fff3c4', '#ffd27a', '#ffffff'] },
    { id: 't_hearts', slot: 'trail', name: 'Hearts', price: 12000, cols: ['#ff4f7b', '#ff8fa0', '#ff2d55'] },
    { id: 't_bubbles', slot: 'trail', name: 'Bubbles', price: 15000, cols: ['#bfefff', '#e8fbff', '#9fe8ff'] },
    { id: 't_fire', slot: 'trail', name: 'Fire', price: 45000, cols: ['#ffb020', '#ff5a1f', '#ffe08a'] },
    { id: 't_chips', slot: 'trail', name: 'Chip trail', price: 100000, cols: ['#e9bd55', '#d62839', '#1f75fe', '#1b1d22'] },
    { id: 't_rainbow', slot: 'trail', name: 'Rainbow', price: 200000, cols: ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#007aff', '#af52de'] },
    // expressions: change your eyes and mouth
    { id: 'ex_smirk', slot: 'expr', name: 'Smirk', price: 1500 },
    { id: 'ex_cool', slot: 'expr', name: 'Cool', price: 3000 },
    { id: 'ex_sleepy', slot: 'expr', name: 'Sleepy', price: 3000 },
    { id: 'ex_wink', slot: 'expr', name: 'Wink', price: 4000 },
    { id: 'ex_hyped', slot: 'expr', name: 'Hyped', price: 6000 },
    { id: 'ex_stars', slot: 'expr', name: 'Starstruck', price: 12000 },
    { id: 'ex_grumpy', slot: 'expr', name: 'Grumpy', price: 5000 },
    // suits: real jackets and robes over your body
    { id: 's_hoodie', slot: 'suit', name: 'Hoodie', price: 6000, col: '#3b4a6b' },
    { id: 's_letter', slot: 'suit', name: 'Letterman jacket', price: 15000, col: '#9b1b30' },
    { id: 's_puffer', slot: 'suit', name: 'Puffer jacket', price: 18000, col: '#ff8a1a' },
    { id: 's_tux', slot: 'suit', name: 'Tux with tails', price: 40000, col: '#15161a' },
    { id: 's_robe', slot: 'suit', name: 'Wizard robe', price: 55000, col: '#33206b' },
    { id: 's_gold', slot: 'suit', name: 'Gold suit', price: 150000, col: '#e9bd55' },
    // celebrations: press V on the floor and everyone nearby sees it
    { id: 'c_dance', slot: 'cele', name: 'Victory dance', price: 5000, verb: 'Dance' },
    { id: 'c_flip', slot: 'cele', name: 'Backflip', price: 12000, verb: 'Backflip' },
    { id: 'c_mic', slot: 'cele', name: 'Mic drop', price: 20000, verb: 'Mic drop' },
    { id: 'c_rain', slot: 'cele', name: 'Chip shower', price: 60000, verb: 'Chip shower' },
    // prestige gear: can't be bought, only earned by playing (unlocked automatically)
    { id: 'h_laurel', slot: 'hat', name: 'Laurel wreath', price: 0, gift: true, ach: { k: 'hands', n: 500, label: 'Play 500 hands' } },
    { id: 't_cards', slot: 'trail', name: 'Card suits', price: 0, gift: true, ach: { k: 'hands', n: 250, label: 'Play 250 hands' }, cols: ['#f4f4f4', '#e0303f'] },
    { id: 'b_holo', slot: 'body', name: 'Hologram', price: 0, gift: true, ach: { k: 'pranks', n: 50, label: 'Pull 50 pranks' }, col: '#5ff2ff', glow: true },
    { id: 'f_goldshades', slot: 'face', name: 'Gold shades', price: 0, gift: true, ach: { k: 'owned', n: 30, label: 'Own 30 items' } },
    // limited drops: only on the Featured shelf the week they rotate in
    { id: 'h_jester', slot: 'hat', name: 'Jester hat', price: 14000, drop: true },
    { id: 'x_guitar', slot: 'extra', name: 'Rock guitar', price: 26000, drop: true },
    // pranks: harmless fun you throw at someone nearby (G in the casino). Sold in packs; they get used up.
    { id: 'k_snow', slot: 'prank', name: 'Snowballs', price: 1000, pack: 10, secs: 4, verb: 'threw a snowball at {n}' },
    { id: 'k_water', slot: 'prank', name: 'Water balloons', price: 1500, pack: 5, secs: 7, verb: 'soaked {n} with a water balloon' },
    { id: 'k_pie', slot: 'prank', name: 'Cream pies', price: 2500, pack: 5, secs: 12, verb: 'hit {n} with a cream pie' },
    { id: 'k_whoopee', slot: 'prank', name: 'Whoopee cushions', price: 2500, pack: 5, secs: 4, verb: 'slid a whoopee cushion under {n}' },
    { id: 'k_stink', slot: 'prank', name: 'Stink bombs', price: 3000, pack: 3, secs: 12, verb: 'stink-bombed {n}' },
    { id: 'k_glitter', slot: 'prank', name: 'Glitter bombs', price: 4000, pack: 3, secs: 25, verb: 'glitter-bombed {n}' },
    { id: 'k_clown', slot: 'prank', name: 'Clown makeover', price: 6000, pack: 3, secs: 40, verb: 'turned {n} into a clown' },
    { id: 'k_shrink', slot: 'prank', name: 'Shrink ray', price: 8000, pack: 3, secs: 20, verb: 'shrank {n}' },
    { id: 'k_chicken', slot: 'prank', name: 'Chicken suit', price: 10000, pack: 2, secs: 30, verb: 'put {n} in a chicken suit' },
    // these hit the other player's SCREEN, not just their character
    { id: 'k_slime', slot: 'prank', name: 'Slime bucket', price: 5000, pack: 3, secs: 6, screen: 'slime', verb: 'slimed {n}' },
    { id: 'k_ink', slot: 'prank', name: 'Ink splat', price: 4000, pack: 3, secs: 5, screen: 'ink', verb: 'splatted ink on {n}' },
    { id: 'k_dizzy', slot: 'prank', name: 'Dizzy potion', price: 7500, pack: 2, secs: 6, screen: 'dizzy', verb: 'made {n} dizzy' },
    { id: 'k_party', slot: 'prank', name: 'Confetti cannon', price: 3000, pack: 5, secs: 5, screen: 'party', verb: 'blasted {n} with confetti' },
    // holiday gifts: only from the presents under the tree, never sold
    { id: 'b_frost', slot: 'body', name: 'Frosty', price: 0, gift: true, col: '#cdeeff' },
    { id: 'b_ruby', slot: 'body', name: 'Ruby', price: 0, gift: true, ref: 3, col: '#c4122f', metal: true },
    { id: 'b_plat', slot: 'body', name: 'Platinum', price: 0, gift: true, ref: 5, col: '#d9dee6', metal: true },
    { id: 'b_diamond', slot: 'body', name: 'Diamond', price: 0, gift: true, ref: 10, col: '#9fe8ff', glow: true },
    { id: 'h_santa', slot: 'hat', name: 'Santa hat', price: 0, gift: true },
    { id: 'h_elf', slot: 'hat', name: 'Elf hat', price: 0, gift: true },
    { id: 'e_antlers', slot: 'ears', name: 'Reindeer antlers', price: 0, gift: true },
    { id: 'x_xscarf', slot: 'extra', name: 'Candy cane scarf', price: 0, gift: true },
    { id: 'x_penguin', slot: 'extra', name: 'Penguin pal', price: 0, gift: true },
    // FELT Pass rewards: only from the pass, never sold
    { id: 'b_emerald', slot: 'body', name: 'Emerald', price: 0, gift: true, pass: 10, col: '#1f9d55', metal: true },
    { id: 'b_sunset', slot: 'body', name: 'Sunset', price: 0, gift: true, pass: 20, col: '#ff8a3d', glow: true },
    { id: 'b_onyx', slot: 'body', name: 'Onyx', price: 0, gift: true, pass: 30, col: '#2a2d34', metal: true },
    { id: 'b_sapphire', slot: 'body', name: 'Sapphire', price: 0, gift: true, pass: 35, col: '#2f5fd0', metal: true },
    { id: 'b_rose', slot: 'body', name: 'Rose gold', price: 0, gift: true, pass: 40, col: '#e8a38f', metal: true },
    { id: 'b_aurora', slot: 'body', name: 'Aurora', price: 0, gift: true, pass: 45, col: '#7af5d2', glow: true },
    { id: 'b_royal', slot: 'body', name: 'Royal flush', price: 0, gift: true, pass: 50, col: '#ffcf4a', glow: true, metal: true },
    // Season 2 (High Roller) pass looks: one every 10 tiers, only from the Season 2 pass
    { id: 'b_frost2', slot: 'body', name: 'Frostbite', price: 0, gift: true, pass: 10, s2: true, col: '#bfe8ff', metal: true },
    { id: 'b_jade', slot: 'body', name: 'Jade', price: 0, gift: true, pass: 20, s2: true, col: '#2fa36b', metal: true },
    { id: 'b_ember', slot: 'body', name: 'Ember', price: 0, gift: true, pass: 30, s2: true, col: '#ff6a2a', glow: true },
    { id: 'b_amethyst', slot: 'body', name: 'Amethyst', price: 0, gift: true, pass: 40, s2: true, col: '#9b5cff', metal: true },
    { id: 'b_midnight', slot: 'body', name: 'Midnight', price: 0, gift: true, pass: 50, s2: true, col: '#1b2440', metal: true },
    { id: 'b_neon2', slot: 'body', name: 'Neon lime', price: 0, gift: true, pass: 60, s2: true, col: '#39ff88', glow: true },
    { id: 'b_reef', slot: 'body', name: 'Coral reef', price: 0, gift: true, pass: 70, s2: true, col: '#ff7f6a', glow: true },
    { id: 'b_titan', slot: 'body', name: 'Titanium', price: 0, gift: true, pass: 80, s2: true, col: '#c9ced6', metal: true },
    { id: 'b_galaxy2', slot: 'body', name: 'Deep galaxy', price: 0, gift: true, pass: 90, s2: true, col: '#5b3cff', glow: true, metal: true },
    { id: 'b_prism', slot: 'body', name: 'Prism', price: 0, gift: true, pass: 100, s2: true, col: '#e8f7ff', glow: true, metal: true }
  ];
  // the nine presents under the tree: the same nine for everyone, opened one a day in any order
  // rewards for bringing friends: chips plus a body you can only get this way
  var REF_MILES = [ { n: 1, chips: 0 }, { n: 3, chips: 5000, item: 'b_ruby' }, { n: 5, chips: 10000, item: 'b_plat' }, { n: 10, chips: 25000, item: 'b_diamond' } ];
  var GIFTS = [
    { item: 'h_santa' }, { chips: 2500 }, { item: 'e_antlers' }, { item: 'b_frost' }, { chips: 5000 },
    { item: 'x_penguin' }, { item: 'x_xscarf' }, { item: 'h_elf' }, { chips: 10000 }
  ];
  // FELT Pass: XP from playing fills tiers; each tier has a reward. 500 XP a tier, 50 tiers a season,
  // then a bonus lucky box every 1,000 XP after that so XP never goes to waste.
  // r: chips | spin (free Grand Wheel spins) | box (lucky boxes) | item (+ also)
  var PASS = { name: 'Season 1 · Grand Update', base: 500, step: 0, big: 5, daily: 3, weeks: 1, per: 500, bonusPer: 1000, tiers: [
    { chips: 1000 }, { spin: 1 }, { box: 1 }, { item: 'h_cap' }, { chips: 2500 },
    { box: 1 }, { item: 'f_shades' }, { spin: 1 }, { chips: 3000 }, { item: 'b_emerald' },
    { box: 1 }, { item: 'x_bow' }, { spin: 1 }, { chips: 5000 }, { item: 'h_cowboy' },
    { box: 2 }, { item: 'e_horns' }, { spin: 1 }, { chips: 7500 }, { item: 'b_sunset' },
    { box: 1 }, { item: 'p_sparkler' }, { spin: 2 }, { chips: 10000 }, { item: 'h_top' },
    { box: 2 }, { item: 'x_chain' }, { spin: 2 }, { chips: 12500 }, { item: 'b_onyx' },
    { box: 2 }, { item: 'f_monocle' }, { spin: 2 }, { chips: 15000 }, { item: 'b_sapphire' },
    { box: 2 }, { item: 'x_cape' }, { spin: 3 }, { chips: 20000 }, { item: 'b_rose' },
    { box: 3 }, { item: 'p_trophy' }, { spin: 3 }, { chips: 25000 }, { item: 'b_aurora' },
    { box: 3 }, { item: 'x_parrot' }, { spin: 5 }, { chips: 50000 }, { item: 'h_crown', also: 'b_royal' }
  ], xp: { hand: 15, win: 15, round: 10, slot: 3, spin: 5, roll: 5, daily: 150, gift: 50, darts: 1, wheel: 20 } };
  // Season 2 · High Roller: starts at midnight Jan 1 2027 Central and runs to Mar 1. 100 tiers that get longer as you go
  // (600 XP for tier 1, +20 each tier, 159,000 XP in all). A big reward every 5 tiers and a new Season 2 look every 10.
  // Fast XP (slots, quick games) counts in full up to `cap` a day, then at a quarter; missions, the daily login and
  // challenges always count in full, so playing every day beats grinding one day.
  var S2_LOOKS = ['b_frost2', 'b_jade', 'b_ember', 'b_amethyst', 'b_midnight', 'b_neon2', 'b_reef', 'b_titan', 'b_galaxy2', 'b_prism'];
  var S2_FILL = ['h_cap', 'f_shades', 'x_bow', 'h_cowboy', 'e_horns', 'p_sparkler', 'h_top', 'x_chain', 'f_monocle', 'x_cape', 'p_trophy', 'x_parrot', 'h_crown', 'b_emerald', 'b_sunset', 'b_onyx', 'b_sapphire', 'b_rose', 'b_aurora', 'b_royal'];
  var PASS2 = { id: 's2', name: 'Season 2 · High Roller', start: Date.UTC(2027, 0, 1, 6), end: Date.UTC(2027, 2, 1, 6), base: 600, step: 20, big: 5, daily: 4, weeks: 3,
    cap: 2500, slow: 0.25, sweepXP: 250, sweepStep: 50, bonusPer: 2500, xp: PASS.xp, tiers: [] };
  for (var t = 1; t <= 100; t++) {
    PASS2.tiers.push(t % 10 === 0 ? { item: S2_LOOKS[t / 10 - 1], chips: t * 250, spin: t >= 50 ? 2 : 1 }
      : t % 5 === 0 ? { chips: 2000 + t * 150, box: t >= 50 ? 2 : 1 }
      : t % 5 === 1 ? { chips: 500 + t * 40 }
      : t % 5 === 2 ? { box: t > 50 ? 2 : 1 }
      : t % 5 === 3 ? { item: S2_FILL[Math.floor(t / 5) % S2_FILL.length] }
      : { spin: t > 60 ? 2 : 1 });
  }
  // which pass is running at time t (the server can move Season 2's start for tests)
  function passFor(t) { return (t || Date.now()) >= PASS2.start ? PASS2 : PASS; }
  function passDef(id) { return id === PASS2.id ? PASS2 : PASS; }
  // XP needed to reach tier k (tier costs grow by `step` each tier)
  function tierStart(D, k) { D = D || PASS; return k * D.base + D.step * k * (k - 1) / 2; }
  // Missions: three a day (one can be swapped) and one a week. Finishing one pays its XP right away.
  var MISSIONS = [
    { id: 'hands', kind: 'hand', n: 10, xp: 200, text: 'Play 10 hands of Hold’em' },
    { id: 'pwin', kind: 'pwin', n: 3, xp: 250, text: 'Win 3 Hold’em pots' },
    { id: 'bj', kind: 'bj', n: 8, xp: 200, text: 'Play 8 rounds of blackjack' },
    { id: 'ib', kind: 'ib', n: 6, xp: 200, text: 'Play 6 rounds of In-Between' },
    { id: 'slot', kind: 'slot', n: 15, xp: 150, text: 'Spin the slots 15 times' },
    { id: 'rl', kind: 'rl', n: 5, xp: 150, text: 'Play 5 spins of roulette' },
    { id: 'cr', kind: 'cr', n: 8, xp: 150, text: 'Roll the craps dice 8 times' },
    { id: 'skill', kind: 'skill', n: 3, xp: 200, text: 'Play 3 rounds of darts, axes or archery' },
    { id: 'wheel', kind: 'wheel', n: 1, xp: 100, text: 'Spin the Grand Wheel' },
    { id: 'game', kind: 'game', n: 10, xp: 200, s2: true, text: 'Play 10 rounds of any arcade game (baccarat, keno, plinko, crash…)' },
    { id: 'sky', kind: 'sky', n: 1, xp: 300, s2: true, text: 'Finish the Sky Run' },
    { id: 'gold', kind: 'gold', n: 1, xp: 250, s2: true, text: 'Find a golden chip hidden on the floor' },
    { id: 'chess', kind: 'chess', n: 1, xp: 250, s2: true, text: 'Finish a rated game of chess' },
    { id: 'pwin5', kind: 'pwin', n: 6, xp: 350, s2: true, text: 'Win 6 Hold’em pots' },
    { id: 'hands25', kind: 'hand', n: 25, xp: 350, s2: true, text: 'Play 25 hands of Hold’em' }
  ];
  var WEEKLY = [
    { id: 'w_any', kind: 'any', n: 100, xp: 1500, text: 'Play 100 hands or rounds at any table' },
    { id: 'w_pwin', kind: 'pwin', n: 25, xp: 1500, text: 'Win 25 Hold’em pots' },
    { id: 'w_skill', kind: 'skill', n: 15, xp: 1200, text: 'Play 15 rounds of darts, axes or archery' },
    { id: 'w_game', kind: 'game', n: 60, xp: 1500, s2: true, text: 'Play 60 rounds of arcade games' },
    { id: 'w_sky', kind: 'sky', n: 5, xp: 2000, s2: true, text: 'Finish the Sky Run 5 times' },
    { id: 'w_gold', kind: 'gold', n: 6, xp: 1800, s2: true, text: 'Find 6 golden chips' },
    { id: 'w_bj', kind: 'bj', n: 60, xp: 1500, s2: true, text: 'Play 60 rounds of blackjack' },
    { id: 'w_hands', kind: 'hand', n: 150, xp: 2000, s2: true, text: 'Play 150 hands of Hold’em' }
  ];
  // Daily challenges: the same three for everyone each day (one skill game, one table game, one big one), paid in
  // chips the moment you finish. Clear all three for a bonus. Scores are checked on the server.
  var CHALLENGES = [
    { id: 'c_darts', g: 0, kind: 'darts', min: 75, n: 1, chips: 6000, text: 'Score 75+ in one round of darts' },
    { id: 'c_axe', g: 0, kind: 'axe', min: 18, n: 1, chips: 6000, text: 'Score 18+ in one round of axe throwing' },
    { id: 'c_arch', g: 0, kind: 'archery', min: 18, n: 1, chips: 6000, text: 'Score 18+ in one round of archery' },
    { id: 'c_skill', g: 0, kind: 'skill', n: 5, chips: 6000, text: 'Play 5 rounds of darts, axes or archery' },
    { id: 'c_pwin', g: 1, kind: 'pwin', n: 5, chips: 7500, text: 'Win 5 Hold’em pots' },
    { id: 'c_hands', g: 1, kind: 'hand', n: 25, chips: 7500, text: 'Play 25 hands of Hold’em' },
    { id: 'c_bj', g: 1, kind: 'bj', n: 15, chips: 7500, text: 'Play 15 rounds of blackjack' },
    { id: 'c_ib', g: 1, kind: 'ib', n: 10, chips: 7500, text: 'Play 10 rounds of In-Between' },
    { id: 'c_sky', g: 2, kind: 'sky', n: 1, chips: 10000, text: 'Finish the Sky Run (the parkour course)' },
    { id: 'c_skyfast', g: 2, kind: 'sky', max: 180000, n: 1, chips: 10000, text: 'Finish the Sky Run in under 3 minutes' },
    { id: 'c_sky2', g: 2, kind: 'sky', n: 2, chips: 10000, text: 'Finish the Sky Run twice' },
    { id: 'c_gold', g: 2, kind: 'gold', n: 2, chips: 10000, text: 'Find 2 golden chips hidden on the floor' }
  ], CH_SWEEP = 5000;
  function challengesFor(day) {
    // step through each list by the day (every fourth day two of them skip ahead): no slot repeats yesterday's, and a set of three comes round every 16 days
    var out = []; for (var g = 0; g < 3; g++) { var L = CHALLENGES.filter(function (c) { return c.g === g; }); out.push(L[(day + g * Math.floor(day / 4)) % L.length]); }
    return out;
  }
  function seedPick(seed, list, k, skip) {
    var h = 0, s = String(seed); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    var pool = list.filter(function (m) { return !skip || skip.indexOf(m.id) < 0; }), out = [];
    while (out.length < k && pool.length) { h = (h * 1103515245 + 12345) >>> 0; out.push(pool.splice(h % pool.length, 1)[0].id); }
    return out;
  }
  // the Featured shelf: a new set every Monday (UTC), 30% off, plus one limited drop
  var WEEK0 = Date.UTC(2026, 11, 14), WEEK = 604800000;
  function weekNo(t) { return Math.floor(((t || Date.now()) - WEEK0) / WEEK); }
  function weekly(t) {
    var w = weekNo(t), pool = ITEMS.filter(function (it) { return it.price >= 2000 && !it.gift && !it.pack && !it.drop; }).map(function (it) { return it.id; });
    var seed = (w * 2654435761 + 12345) >>> 0, rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = pool[i]; pool[i] = pool[j]; pool[j] = x; }
    var drops = ITEMS.filter(function (it) { return it.drop; });
    return { week: w, ends: WEEK0 + (w + 1) * WEEK, sale: pool.slice(0, 5), drop: drops.length ? drops[((w % drops.length) + drops.length) % drops.length].id : null, off: 30 };
  }
  function priceOf(it, t) { if (!it) return 0; var wk = weekly(t); return wk.sale.indexOf(it.id) >= 0 ? Math.round(it.price * (100 - wk.off) / 100 / 100) * 100 : it.price; }
  function forSale(it, t) { return !!it && it.price > 0 && !it.gift && (!it.drop || weekly(t).drop === it.id); }
  // titles shown under your name, earned from what you've done
  var TITLES = [
    { id: 'rookie', name: 'Rookie', k: 'hands', n: 0 }, { id: 'regular', name: 'Regular', k: 'hands', n: 100 }, { id: 'grinder', name: 'Grinder', k: 'hands', n: 1000 },
    { id: 'prankster', name: 'Prankster', k: 'pranks', n: 25 }, { id: 'fashion', name: 'Fashionista', k: 'owned', n: 20 }, { id: 'vault', name: 'Vault Keeper', k: 'owned', n: 50 },
    { id: 'spender', name: 'Big Spender', k: 'spent', n: 250000 }, { id: 'recruiter', name: 'Recruiter', k: 'refCount', n: 3 }, { id: 'streak', name: 'Daily Devotee', k: 'streak', n: 7 },
    { id: 'early', name: 'Early Player', k: 'early', n: 1 }, { id: 'collector', name: 'Completionist', k: 'owned', n: 90 },
    { id: 's2_high', name: 'High Roller', k: 'top_s2', n: 50 }, { id: 's2_legend', name: 'Season 2 Legend', k: 'top_s2', n: 100 }
  ];
  function statOf(st, k) { st = st || {}; return k === 'owned' ? (st.owned || []).length : k === 'pranks' ? st.pranks || 0 : st[k] || 0; }
  function titlesOf(st) { return TITLES.filter(function (x) { return statOf(st, x.k) >= x.n; }).map(function (x) { return x.id; }); }
  function achDue(st) { var own = (st && st.owned) || []; return ITEMS.filter(function (it) { return it.ach && own.indexOf(it.id) < 0 && statOf(st, it.ach.k) >= it.ach.n; }).map(function (it) { return it.id; }); }
  function passLevel(xp, D) { D = D || PASS; var k = 0, N = D.tiers.length; xp = xp || 0; while (k < N && tierStart(D, k + 1) <= xp) k++; return k; }
  // bonus boxes earned past the last tier
  function passBonus(xp, D) { D = D || PASS; return Math.max(0, Math.floor(((xp || 0) - tierStart(D, D.tiers.length)) / D.bonusPer)); }
  // progress inside the current tier (or toward the next bonus box once every tier is done)
  function passProg(xp, D) {
    D = D || PASS; xp = xp || 0; var lv = passLevel(xp, D), N = D.tiers.length;
    if (lv >= N) { var e = (xp - tierStart(D, N)) % D.bonusPer; return { lv: lv, into: e, need: D.bonusPer, pct: Math.round(e / D.bonusPer * 100), max: true }; }
    var a = tierStart(D, lv), b = tierStart(D, lv + 1); return { lv: lv, into: xp - a, need: b - a, pct: Math.round((xp - a) / (b - a) * 100), max: false };
  }
  var SLOTS = [
    { key: 'body', name: 'Color' }, { key: 'hat', name: 'Hats' }, { key: 'ears', name: 'Ears' },
    { key: 'face', name: 'Face' }, { key: 'extra', name: 'Extras' }, { key: 'expr', name: 'Expressions' }, { key: 'suit', name: 'Suits' }, { key: 'trail', name: 'Trails' }, { key: 'hand', name: 'Props' }, { key: 'cele', name: 'Celebrate' }
  ];
  // everyone starts with a few free snowballs so they find out pranks exist
  var START_AMMO = { k_snow: 5 };
  function ammoOf(st) { return (st && st.ammo) || Object.assign({}, START_AMMO); }
  var BY = {}; ITEMS.forEach(function (it) { if (BY[it.id]) throw new Error('two shop items share the id ' + it.id); BY[it.id] = it; });
  var BODIES = ITEMS.filter(function (it) { return it.slot === 'body' && !it.price && !it.gift; });
  // a free look picked from the player's id, so new players don't all look the same
  function defaultLook(seed) {
    var h = 0, s = String(seed || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return { body: BODIES[h % BODIES.length].id, hat: null, ears: null, face: null, extra: null, trail: null, hand: null, expr: null, suit: null, cele: null };
  }
  // Character creator (free for everyone): body color, shape, hair, brows, eyes, top, pants and shoes. Stored as
  // look.cc = small numbers that index these lists, so a look stays tiny on the wire. Paid finishes (gold, neon...)
  // and suits still come from the Boutique and sit on top of this.
  var CC = {
    colors: ['#f2c8a0', '#e0a77e', '#c68655', '#9a6440', '#6e4630', '#4a2f22', '#ffb3c1', '#ff7a6b', '#ffc94a', '#4fd1a5', '#5aa9ff', '#9b7bff', '#dfe4ea', '#7ed957', '#ff9f43', '#3ec1d3', '#e85d9b', '#8d99ae'],
    shapes: ['Regular', 'Tall', 'Short', 'Round', 'Broad'],
    hair: ['None', 'Short', 'Spiky', 'Long', 'Curly', 'Mohawk', 'Bun', 'Swoop', 'Buzz'],
    hairCol: ['#1b1510', '#3b2414', '#6b4423', '#a8743a', '#e3c27a', '#f0e6d2', '#b83a2a', '#e8559c', '#4a7bff', '#7ad36b'],
    brows: ['None', 'Soft', 'Bold', 'Angry', 'Worried'],
    eyes: ['Round', 'Big', 'Small', 'Lashes', 'Sleepy'],
    tops: ['None', 'T-shirt', 'Long sleeve', 'Tank top', 'Sweater', 'Polo'],
    topCol: ['#f4f4f4', '#1d1e23', '#c8202f', '#2f6df6', '#1f9d55', '#ffd23f', '#ff8a3d', '#8e44ad', '#ff7ab6', '#5f6b7a', '#7a5232', '#20c5c5'],
    pants: ['#26324a', '#1d1e23', '#3d3126', '#bfa77c', '#34443a', '#545a66', '#6b2e2e', '#d9d9d9', '#3a6ea5', '#7a5c99'],
    shoes: ['#121212', '#eeeeee', '#3a2416', '#c8202f', '#2f6df6', '#ffd23f', '#5b3a22', '#1f9d55']
  };
  var CC_KEYS = { c: 'colors', s: 'shapes', hr: 'hair', hc: 'hairCol', br: 'brows', ey: 'eyes', tp: 'tops', tc: 'topCol', p: 'pants', sh: 'shoes' };
  function cleanCC(cc) {
    if (!cc || typeof cc !== 'object') return null; var out = {}, any = false;
    for (var k in CC_KEYS) { var v = cc[k]; if (typeof v === 'number' && v >= 0 && v < CC[CC_KEYS[k]].length && Math.floor(v) === v) { out[k] = v; any = true; } }
    return any ? out : null;
  }
  // keep only items the player owns (free ones always count) in the right slots
  function cleanLook(look, owned, seed) {
    var out = defaultLook(seed), has = {};
    (owned || []).forEach(function (id) { has[id] = 1; });
    if (look) SLOTS.forEach(function (sl) {
      var id = look[sl.key]; if (id == null) { if (sl.key !== 'body') out[sl.key] = null; return; }
      var it = BY[id]; if (it && it.slot === sl.key && ((!it.price && !it.gift) || has[id])) out[sl.key] = id;
    });
    var cc = look && cleanCC(look.cc); if (cc) out.cc = cc;
    return out;
  }
  var api = { CC: CC, CC_KEYS: CC_KEYS, cleanCC: cleanCC, CHALLENGES: CHALLENGES, CH_SWEEP: CH_SWEEP, challengesFor: challengesFor, weekly: weekly, priceOf: priceOf, forSale: forSale, TITLES: TITLES, titlesOf: titlesOf, achDue: achDue, statOf: statOf, ammoOf: ammoOf, START_AMMO: START_AMMO, PASS: PASS, PASS2: PASS2, passFor: passFor, passDef: passDef, tierStart: tierStart, passProg: passProg, passLevel: passLevel, passBonus: passBonus, MISSIONS: MISSIONS, WEEKLY: WEEKLY, seedPick: seedPick, ITEMS: ITEMS, SLOTS: SLOTS, BY: BY, GIFTS: GIFTS, REF_MILES: REF_MILES, defaultLook: defaultLook, cleanLook: cleanLook };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_SHOP = api;
})(this);
