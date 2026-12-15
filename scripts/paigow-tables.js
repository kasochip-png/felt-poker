// Builds the dealer High/Low distributions that Pai Gow's house way uses (src/paigow.js, QH/QL).
// Run: node scripts/paigow-tables.js > /tmp/pg.json, then paste the numbers into the setTables(...) line in src/paigow.js.
const PG = require('../src/paigow.js'), crypto = require('crypto');
const N = +process.argv[2] || 60000, Q = 512;
const rnd = n => crypto.randomInt(0, n);
function quant(arr) { arr.sort((a, b) => a - b); const out = []; for (let k = 0; k < Q; k++) out.push(arr[Math.floor((k + 0.5) * arr.length / Q)]); return out; }
PG.setTables(null, null);
let qh, ql;
for (let pass = 0; pass < 3; pass++) {
  const H = [], L = [];
  for (let i = 0; i < N; i++) { const s = PG.houseWay(PG.deal(rnd).dealer); H.push(s.hv); L.push(s.lv); }
  qh = quant(H); ql = quant(L); PG.setTables(qh, ql);
  console.error('pass', pass + 1, 'done');
}
process.stdout.write(JSON.stringify({ qh, ql }));
