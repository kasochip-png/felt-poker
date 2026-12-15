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
    { id: 'b_royal', slot: 'body', name: 'Royal flush', price: 0, gift: true, pass: 50, col: '#ffcf4a', glow: true, metal: true }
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
  var PASS = { per: 500, bonusPer: 1000, tiers: [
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
    { id: 'wheel', kind: 'wheel', n: 1, xp: 100, text: 'Spin the Grand Wheel' }
  ];
  var WEEKLY = [
    { id: 'w_any', kind: 'any', n: 100, xp: 1500, text: 'Play 100 hands or rounds at any table' },
    { id: 'w_pwin', kind: 'pwin', n: 25, xp: 1500, text: 'Win 25 Hold’em pots' },
    { id: 'w_skill', kind: 'skill', n: 15, xp: 1200, text: 'Play 15 rounds of darts, axes or archery' }
  ];
  function seedPick(seed, list, k, skip) {
    var h = 0, s = String(seed); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    var pool = list.filter(function (m) { return !skip || skip.indexOf(m.id) < 0; }), out = [];
    while (out.length < k && pool.length) { h = (h * 1103515245 + 12345) >>> 0; out.push(pool.splice(h % pool.length, 1)[0].id); }
    return out;
  }
  function passLevel(xp) { return Math.min(PASS.tiers.length, Math.floor((xp || 0) / PASS.per)); }
  // bonus boxes earned past the last tier
  function passBonus(xp) { return Math.max(0, Math.floor(((xp || 0) - PASS.tiers.length * PASS.per) / PASS.bonusPer)); }
  var SLOTS = [
    { key: 'body', name: 'Color' }, { key: 'hat', name: 'Hats' }, { key: 'ears', name: 'Ears' },
    { key: 'face', name: 'Face' }, { key: 'extra', name: 'Extras' }, { key: 'hand', name: 'Props' }
  ];
  var BY = {}; ITEMS.forEach(function (it) { BY[it.id] = it; });
  var BODIES = ITEMS.filter(function (it) { return it.slot === 'body' && !it.price && !it.gift; });
  // a free look picked from the player's id, so new players don't all look the same
  function defaultLook(seed) {
    var h = 0, s = String(seed || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return { body: BODIES[h % BODIES.length].id, hat: null, ears: null, face: null, extra: null, hand: null };
  }
  // keep only items the player owns (free ones always count) in the right slots
  function cleanLook(look, owned, seed) {
    var out = defaultLook(seed), has = {};
    (owned || []).forEach(function (id) { has[id] = 1; });
    if (look) SLOTS.forEach(function (sl) {
      var id = look[sl.key]; if (id == null) { if (sl.key !== 'body') out[sl.key] = null; return; }
      var it = BY[id]; if (it && it.slot === sl.key && ((!it.price && !it.gift) || has[id])) out[sl.key] = id;
    });
    return out;
  }
  var api = { PASS: PASS, passLevel: passLevel, passBonus: passBonus, MISSIONS: MISSIONS, WEEKLY: WEEKLY, seedPick: seedPick, ITEMS: ITEMS, SLOTS: SLOTS, BY: BY, GIFTS: GIFTS, REF_MILES: REF_MILES, defaultLook: defaultLook, cleanLook: cleanLook };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_SHOP = api;
})(this);
