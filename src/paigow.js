// FELT Pai Gow Poker (idea #78), shared by the server (real bank), the page and the odds audit.
// 53 cards: one deck plus a joker. The joker counts as an Ace, or fills a straight, flush or straight flush.
// You and the dealer each get seven cards and split them into a five-card High hand and a two-card Low hand.
// The High hand has to outrank the Low hand. Win both: paid 1 to 1 less 5%. Win one: push. Lose both: lose.
// Ties ("copies") go to the dealer. The dealer always sets by the house way; you can too, with one tap.
// Straights: A-2-3-4-5 is the lowest straight here. Five Aces (four Aces and the joker) is the top hand.
(function (root) {
  var BETS = [20, 40, 100, 200, 500, 1000];   // multiples of 20, so the 5% commission is always a whole chip
  var COMMISSION = 0.05;
  var NAMES = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush', 'Royal flush', 'Five Aces'];
  var B = 15, B5 = B * B * B * B * B;
  var SUITS = 'shdc';
  function isJ(c) { return c && c.r === 0; }
  // plain five cards, no joker -> score (higher is better)
  function plain5(c) {
    var r = c.map(function (x) { return x.r; }).sort(function (a, b) { return b - a; });
    var fl = c.every(function (x) { return x.s === c[0].s; });
    var cnt = {}; r.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; });
    var groups = Object.keys(cnt).map(Number).sort(function (a, b) { return cnt[b] - cnt[a] || b - a; });
    var shape = groups.map(function (g) { return cnt[g]; }).join('');
    var top = 0;
    if (groups.length === 5) {
      if (r[0] - r[4] === 4) top = r[0];
      else if (r[0] === 14 && r[1] === 5 && r[4] === 2) top = 5;
    }
    var cls, keys;
    if (top && fl) { cls = top === 14 ? 9 : 8; keys = [top]; }
    else if (shape === '41') { cls = 7; keys = groups; }
    else if (shape === '32') { cls = 6; keys = groups; }
    else if (fl) { cls = 5; keys = r; }
    else if (top) { cls = 4; keys = [top]; }
    else if (shape === '311') { cls = 3; keys = groups; }
    else if (shape === '221') { cls = 2; keys = groups; }
    else if (shape === '2111') { cls = 1; keys = groups; }
    else { cls = 0; keys = r; }
    var v = 0; for (var i = 0; i < 5; i++) v = v * B + (keys[i] || 0);
    return cls * B5 + v;
  }
  // five cards that may hold the joker
  function eval5(c) {
    var j = -1; for (var i = 0; i < 5; i++) if (isJ(c[i])) j = i;
    if (j < 0) return plain5(c);
    var rest = c.filter(function (x, k) { return k !== j; });
    if (rest.every(function (x) { return x.r === 14; })) return 10 * B5 + 14;   // Five Aces
    var best = -1, have = {}; rest.forEach(function (x) { have[x.r + x.s] = 1; });
    for (var si = 0; si < 4; si++) for (var r = 2; r <= 14; r++) {
      var s = SUITS[si]; if (have[r + s]) continue;
      var v = plain5(rest.concat([{ r: r, s: s }])), cls = Math.floor(v / B5);
      // the joker is an Ace, or the card that makes a straight, flush or straight flush
      if (r === 14 || cls === 4 || cls === 5 || cls === 8 || cls === 9) { if (v > best) best = v; }
    }
    if (best < 0) { // every Ace already out (four Aces in hand would be Five Aces above), so use it as the best plain Ace-high
      best = plain5(rest.concat([{ r: 14, s: 'x' }]));
    }
    return best;
  }
  // two cards: the joker is an Ace
  function eval2(c) {
    var a = isJ(c[0]) ? 14 : c[0].r, b = isJ(c[1]) ? 14 : c[1].r;
    if (a === b) return 1000 + a;
    return Math.max(a, b) * B + Math.min(a, b);
  }
  function name5(v) { return NAMES[Math.floor(v / B5)]; }
  function name2(v) { if (v >= 1000) return 'Pair of ' + RN(v - 1000) + 's'; return RN(Math.floor(v / B)) + ' high'; }
  function RN(r) { return { 14: 'Ace', 13: 'King', 12: 'Queen', 11: 'Jack', 10: 'Ten' }[r] || String(r); }
  // the five-card hand has to outrank the two-card hand
  function legal(hv, lv) {
    var cls = Math.floor(hv / B5), rest = hv % B5;
    var k1 = Math.floor(rest / (B * B * B * B)), k2 = Math.floor(rest / (B * B * B)) % B;
    if (lv >= 1000) { var p = lv - 1000; if (cls >= 2) return true; if (cls === 1) return k1 >= p; return false; }
    if (cls >= 1) return true;
    var h = Math.floor(lv / B), l = lv % B;
    return k1 > h || (k1 === h && k2 >= l);
  }
  // all 21 ways to pick the two Low cards; low = [i, j] indexes into the seven
  function split(seven, low) {
    var lo = [seven[low[0]], seven[low[1]]], hi = seven.filter(function (x, k) { return k !== low[0] && k !== low[1]; });
    var hv = eval5(hi), lv = eval2(lo);
    return { hi: hi, lo: lo, hv: hv, lv: lv, ok: legal(hv, lv), low: low.slice() };
  }
  function splits(seven) {
    var out = [];
    for (var i = 0; i < 7; i++) for (var j = i + 1; j < 7; j++) out.push(split(seven, [i, j]));
    return out;
  }
  // House way: pick the legal split with the best estimated result against a dealer who sets the same way.
  // QH / QL are the dealer's High and Low distributions (built by scripts/paigow-tables.js and pasted below).
  var QH = null, QL = null;
  function below(q, v) { // share of dealer hands strictly below v
    if (!q) return 0.5;
    var lo = 0, hi = q.length; while (lo < hi) { var m = (lo + hi) >> 1; if (q[m] < v) lo = m + 1; else hi = m; }
    return lo / q.length;
  }
  function score(s) {
    var ph = below(QH, s.hv), pl = below(QL, s.lv);
    return ph * pl * (1 - COMMISSION) - (1 - ph) * (1 - pl);
  }
  function houseWay(seven) {
    var best = null, bs = -1e9;
    splits(seven).forEach(function (s) {
      if (!s.ok) return;
      var v = QH ? score(s) : Math.floor(s.hv / B5) * 1e6 + s.lv;   // before the tables exist: keep the best High class, then the best Low
      if (v > bs + 1e-12 || (Math.abs(v - bs) <= 1e-12 && best && s.hv > best.hv)) { bs = v; best = s; }
    });
    return best;
  }
  function deck() { var d = []; for (var si = 0; si < 4; si++) for (var r = 2; r <= 14; r++) d.push({ r: r, s: SUITS[si] }); d.push({ r: 0, s: 'j' }); return d; }
  // rnd(n) -> integer 0..n-1
  function deal(rnd) {
    var d = deck();
    for (var i = 0; i < 14; i++) { var j = i + rnd(d.length - i), t = d[i]; d[i] = d[j]; d[j] = t; }
    return { you: d.slice(0, 7), dealer: d.slice(7, 14) };
  }
  // you and dealer are split() results; bet is the stake. back includes the stake.
  function settle(you, dealer, bet) {
    var wh = you.hv > dealer.hv, wl = you.lv > dealer.lv;
    var outcome = wh && wl ? 'win' : (!wh && !wl ? 'lose' : 'push');
    var back = outcome === 'win' ? bet + Math.floor(bet * (1 - COMMISSION)) : outcome === 'push' ? bet : 0;
    return { outcome: outcome, back: back, high: wh ? 'you' : 'dealer', low: wl ? 'you' : 'dealer' };
  }
  function setTables(qh, ql) { QH = qh; QL = ql; }
  var api = { BETS: BETS, COMMISSION: COMMISSION, NAMES: NAMES, B5: B5, eval5: eval5, eval2: eval2, name5: name5, name2: name2, legal: legal, split: split, splits: splits,
    houseWay: houseWay, deal: deal, deck: deck, settle: settle, setTables: setTables, below: below };
  // dealer distributions for the house way, from scripts/paigow-tables.js (40,000 hands, 3 passes)
  setTables([527687,578297,581687,581913,625322,628938,632297,632522,632552,635672,635912,636137,636169,675947,682922,683162,683177,686072,686313,686538,686553,686762,686777,686778,686793,689447,689672,689688,689927,690138,690347,690393,693047,693722,730172,733803,737178,737417,740312,740553,740762,740777,740792,740795,740988,741003,741017,741018,741032,741035,743672,743688,743897,743912,743927,743928,743929,744122,744137,744152,744153,744154,744167,744169,744347,744362,744377,744392,744395,744408,744411,744604,744634,746822,747062,747063,747288,747303,747497,747527,747543,747767,748007,881820,885195,885435,885660,888570,889020,889245,889275,892185,892620,892890,895785,896265,896520,899640,902550,929055,932655,936030,936255,936300,939435,939675,939885,942780,943050,943275,943515,946410,946860,947100,950010,950685,954075,983280,986205,986880,989580,990255,990300,990525,993420,993870,994095,996795,997455,997725,1000620,1001100,1003545,1004730,1033455,1036830,1037070,1037520,1040430,1040895,1041120,1043580,1044285,1044540,1044780,1047855,1048140,1048365,1051245,1051770,1054395,1055370,1077330,1080945,1087680,1087905,1087935,1091070,1091295,1091745,1094430,1094685,1095150,1095405,1098480,1098750,1099005,1101885,1102530,1105245,1106010,1109835,1131555,1134705,1134945,1135170,1141455,1141905,1142145,1144830,1145295,1145535,1145985,1148445,1148910,1149390,1151805,1152720,1153020,1155675,1156770,1159770,1178580,1182195,1185570,1185795,1188705,1189155,1189185,1189395,1195455,1195920,1196160,1196385,1199280,1199550,1200180,1202430,1203150,1203780,1206255,1207230,1209885,1211040,1232805,1236180,1236420,1239555,1239780,1239810,1240020,1242705,1243155,1243380,1243425,1243635,1249905,1250160,1250415,1252830,1253550,1254000,1256430,1257375,1258035,1261155,1263180,1279830,1286580,1287045,1290180,1290420,1290630,1290660,1293330,1293780,1293810,1294035,1294245,1296705,1297170,1297425,1297830,1303905,1304370,1304805,1307280,1308015,1308675,1311150,1312110,1314060,1315425,1334070,1337445,1337685,1341030,1341255,1341285,1343955,1344405,1344435,1344645,1344855,1344900,1347555,1348005,1348245,1348470,1350930,1351425,1351875,1357455,1358400,1358865,1360830,1362000,1362885,1364880,1365390,1365870,1384455,1388055,1388295,1391205,1391655,1391880,1391910,1394580,1395030,1395060,1395270,1395480,1395510,1397955,1398405,1398645,1398885,1399125,1401795,1402245,1402530,1404945,1405635,1406085,1411680,1412625,1413090,1415070,1415970,1416420,1416750,1435080,1438680,1438920,1442055,1442295,1442505,1442535,1445430,1445655,1445685,1445895,1445925,1446135,1448580,1449030,1449270,1449510,1449750,1452405,1452855,1453125,1455330,1456260,1456710,1456980,1459650,1460310,1465905,1466415,1466865,1467255,1467525,1485705,1489080,1489320,1489560,1492680,1492905,1492935,1493145,1493175,1496070,1496280,1496310,1496505,1496535,1496730,1496745,1496775,1499205,1499445,1499670,1499685,1499895,1499910,1500105,1500135,1500330,1500375,1502805,1503255,1503480,1503540,1503750,1503975,1506180,1506645,1506885,1507140,1507365,1507620,1509810,1510275,1510680,1510935,1511160,1512945,1513620,1513905,1514310,1514520,1514760,1678500,1728675,1731825,1779300,1782450,1786050,1831050,1835325,1840050,1882800,1887750,1892925,1932075,1938825,1944900,1982025,1986300,1994400,2004075,2040075,2049750,2087325,2104200,2152800,2396925,2407050,2417175,2450700,2458575,2476125,2504925,2518200,2545200,2559150,2576925,2605950,2616075,2631825,2653425,2666700,2693700,2704500,2718450,2744325,2755125,2778075,2801925,2809125,2830275,2855700,2866050,2899575,2910375,2923650,2960775,2997450,3018600,3032325,3290625,3290625,3290625,3341250,3341250,3341250,3341250,3391875,3391875,3391875,3391875,3442500,3442500,3442500,3442500,3493125,3493125,3493125,3543750,3543750,3543750,3543750,3594375,3594375,3594375,3645000,3645000,3645000,3695625,3695625,3695625,3695625,3746250,3746250,4335378,4389572,4440003,4443619,4487267,4494020,4497618,4534262,4541013,4544597,4547312,4548501,4551410,4552052,4552323,5474250],
    [47,62,77,78,79,92,93,93,95,107,108,109,109,111,123,123,126,127,137,139,139,140,140,141,141,141,142,143,143,152,152,153,154,154,155,155,155,155,156,158,158,158,159,159,159,159,159,159,159,159,159,167,167,168,168,168,168,169,169,170,170,171,171,172,173,173,173,173,173,174,174,174,174,174,174,174,174,174,174,175,175,175,175,175,175,175,175,175,175,175,175,175,175,175,175,182,183,183,184,184,184,184,184,185,186,186,187,187,188,188,188,188,188,188,188,189,189,189,189,189,189,189,189,189,189,190,190,190,190,190,190,190,190,190,190,190,190,190,190,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,191,197,198,198,199,199,199,199,200,201,202,202,202,202,202,203,203,203,203,203,204,204,204,204,204,204,204,204,204,205,205,205,205,205,205,205,205,205,205,205,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,206,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,207,212,213,213,214,215,215,216,216,217,217,217,218,218,218,219,219,219,219,219,219,219,219,220,220,220,220,220,220,220,220,220,220,220,220,220,220,220,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,221,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,222,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,223,1002,1002,1002,1002,1002,1002,1002,1002,1002,1002,1002,1002,1002,1002,1003,1003,1003,1003,1003,1003,1003,1003,1003,1003,1003,1003,1003,1003,1004,1004,1004,1004,1004,1004,1004,1004,1004,1004,1004,1004,1004,1005,1005,1005,1005,1005,1005,1005,1005,1005,1005,1005,1006,1006,1006,1006,1006,1006,1006,1006,1006,1006,1006,1006,1007,1007,1007,1007,1007,1007,1007,1007,1007,1007,1007,1008,1008,1008,1008,1008,1008,1008,1008,1008,1008,1008,1009,1009,1009,1009,1009,1009,1009,1009,1009,1009,1010,1010,1010,1010,1010,1010,1010,1010,1011,1011,1011,1011,1011,1011,1011,1012,1012,1012,1012,1012,1012,1013,1013,1013,1013,1013,1013,1014,1014,1014,1014,1014]);
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FELT_PAIGOW = api;
})(typeof window !== 'undefined' ? window : this);
