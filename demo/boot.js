/* First visit: a ready-made guest with chips to play, and the house regulars (bots) on the leaderboard. */
(function(){
  try { if(FELT_SHIM.fs.existsSync('/bank.json') && localStorage.getItem('felt.compToken')) return; } catch(e){ return; }
  var now = Date.now(), D = { players: {}, tokens: {}, escrow: {}, kv: {} }, id = function(){ return 'p_' + FELT_SHIM.crypto.randomBytes(9).toString('base64url'); };
  var put = function(name, bank, look){ var i = id(); D.players[i] = { id: i, name: name, name_key: name.toLowerCase(), pin_hash: 'x:y', bank: bank, created_at: now, last_spin: 0, stats: Object.assign({ stimulus: true, v6: 1, econ5: now, econ10: now }, look || {}) }; return i; };
  [['Bot Mason', 1840000], ['Bot Dealer Dot', 1215000], ['Bot Lucky Lou', 864000], ['Bot Arthur', 612000], ['Bot Neon Nia', 431000], ['Bot River Rae', 298000], ['Bot Chip', 187000], ['Bot Queenie', 121000], ['Bot Ace', 64000]].forEach(function(b){ put(b[0], b[1]); });
  var guest = put('Guest ' + (100 + FELT_SHIM.crypto.randomInt(900)), 100000), tok = FELT_SHIM.crypto.randomBytes(24).toString('base64url');
  D.tokens[tok] = guest; FELT_SHIM.fs.writeFileSync('/bank.json', JSON.stringify(D)); localStorage.setItem('felt.compToken', tok);
})();
