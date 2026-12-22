// Chip Bank interest, fair stock prices and Sportsbook payout rates. Usage: node src/markets-test.js
const M = require('./markets.js'), crypto = require('crypto'), rnd = n => crypto.randomInt(n);
let f = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) f++; };
const T0 = 1.7e12;
M.bankPlan('tiered');
ok(M.interestOn(10000) === 1000, 'interest 10k = 1000'); ok(M.interestOn(50000) === 3000, '50k = 3000'); ok(M.MAX_DAILY === 7500, 'max daily 7500');
let v = M.vaultDeposit({}, 10000, T0); v = M.vaultDeposit(v, 5000, T0+1000); let r = M.vaultAccrue(v, T0+M.BANK.DAY + 5);
ok(r.paid === 1000, 'top-up mid-day does not earn day 1: ' + r.paid);
r = M.vaultAccrue(r.v, T0+2 * M.BANK.DAY + 5); ok(r.paid === M.interestOn(16000), 'day 2 earns on 16000: ' + r.paid);
v = M.vaultWithdraw(r.v, 16000); r = M.vaultAccrue(v, T0+3 * M.BANK.DAY + 10); ok(r.paid === M.interestOn(1300), "withdrawal lowers what earns: " + r.paid);
v = M.vaultDeposit({}, 10000, T0); r = M.vaultAccrue(v, T0+10 * M.BANK.DAY); ok(r.days === 3, 'keeps only 3 missed days: ' + r.days + ' paid ' + r.paid);
// compounding plans
M.bankPlan('week10'); { let v = M.vaultDeposit({}, 100000, T0), r = M.vaultAccrue(v, T0 + 7 * M.BANK.DAY + 5); ok(Math.abs(r.v.bal - 110000) < 10, 'week10: 100K -> ' + r.v.bal + ' after a week'); }
M.bankPlan('day10'); { let v = M.vaultDeposit({}, 1000, T0), r = M.vaultAccrue(v, T0 + 2 * M.BANK.DAY + 5); ok(r.v.bal === 1210, 'day10 compounds: 1000 -> ' + r.v.bal); }
M.bankPlan('day10cap'); ok(M.interestOn(1e7) === 25000, 'day10cap caps at 25K'); M.bankPlan('week10');
// day10month (Kason, Dec 22): 10% a day, but at most 2,000,000 earned in a calendar month (Central time)
M.bankPlan('day10month'); {
  const J1 = Date.UTC(2027, 0, 1, 7);   // Jan 1 2027, 1 AM Central
  let v = M.vaultDeposit({}, 1000, J1), r = M.vaultAccrue(v, J1 + 2 * M.BANK.DAY + 5); ok(r.v.bal === 1210, 'day10month compounds like day10 under the limit: ' + r.v.bal);
  v = M.vaultDeposit({}, 10000000, J1); r = M.vaultAccrue(v, J1 + 1 * M.BANK.DAY + 5); ok(r.paid === 1000000, 'day 1 on 10M pays 1M: ' + r.paid);
  r = M.vaultAccrue(r.v, J1 + 3 * M.BANK.DAY + 5); ok(r.paid === 1000000 && r.v.moPaid === 2000000, 'then only 1M more: the month is capped at 2M (' + r.paid + ', month ' + r.v.moPaid + ')');
  ok(M.monthLeft(r.v, J1 + 4 * M.BANK.DAY) === 0, 'nothing left this month');
  const F1 = Date.UTC(2027, 1, 1, 7); r = M.vaultAccrue(r.v, F1 + 5); ok(r.v.mo === '2027-02' && r.paid > 0 && r.paid <= 2000000, 'a new month earns again: ' + r.paid + ' in ' + r.v.mo);
  ok(M.vaultProject(10000000, 30) === 12000000, 'the 30-day forecast respects the limit: ' + M.vaultProject(10000000, 30));
  ok(M.vaultProject(100000, 30) === Math.round(M.vaultProject(100000, 30)) && M.vaultProject(100000, 30) < 2100000, '100K forecast ' + M.vaultProject(100000, 30));
  ok(M.monthOf(Date.UTC(2027, 0, 1, 5)) === '2026-12', '11 PM Central on Dec 31 still counts as December');
}
M.bankPlan('week10');
// the whole market stays fair (martingale) over an hour
{ const S0 = M.exInit(null, T0, rnd); let sum = 0, N = 150; for (let i = 0; i < N; i++) { const S = M.exInit(null, T0, rnd); let t = T0; for (let k = 0; k < 720; k++) { t += 5000; M.exStep(S, rnd, t); } sum += M.exIndex(S) / M.EX.INDEX0; } ok(Math.abs(sum / N - 1) < 0.01, 'FELT 500 fair over an hour: ' + (sum / N).toFixed(4)); }
// stocks fair
{ const s = M.BY_SYM.MOON; let tot = 0, N = 20000; for (let i = 0; i < N; i++) { let p = 100; for (let k = 0; k < 50; k++) p = M.stockStep(p, s, rnd); tot += p; } ok(Math.abs(tot / N - 100) < 1.5, 'MOON martingale: avg after 50 ticks ' + (tot / N).toFixed(2)); }
ok(M.buyCost(100, 10) === 1005 && M.sellBack(100, 10) === 995, 'fees 0.5%');
// sportsbook RTP
for (const k of M.SB.KINDS) { let st = 0, back = 0; for (let n = 0; n < 150; n++) { const g = M.sbGame(k, rnd), res = M.playGame(k, g.rh, g.ra, rnd); const fin = M.sbScoreAt(res, 9); if (fin.h !== res.h || fin.a !== res.a) { ok(false, 'events sum'); break; } for (const p of M.sbPicks(g)) { st += 100; if (M.sbWins(p, g, res)) back += Math.floor(100 * g.odds[p]); } if (k !== 'soccer' && res.h === res.a) ok(false, 'tie in ' + k); }
  console.log('     ' + k + ' RTP ' + (back / st).toFixed(3)); ok(back / st > 0.85 && back / st < 1.0, k + ' RTP in range'); }
process.exit(f ? 1 : 0);
