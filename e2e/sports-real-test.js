// Real-games sportsbook: parse ESPN-style events (old and new odds formats), odds math, grading. Usage: node e2e/sports-real-test.js
const SR = require('../server/sports-real.js');
let f = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) f++; };
const NFL = SR.LEAGUES.find(l => l.id === 'nfl'), EPL = SR.LEAGUES.find(l => l.id === 'epl'), NBA = SR.LEAGUES.find(l => l.id === 'nba');
const comp = (h, a, odds, extra) => Object.assign({ id: '401', date: '2026-12-21T18:00Z', shortName: 'DAL @ PHI', status: { type: { state: 'pre', completed: false, name: 'STATUS_SCHEDULED', shortDetail: '12/21 - 1:00 PM EST' } },
  competitions: [{ competitors: [{ homeAway: 'home', score: h, team: { displayName: 'Philadelphia Eagles', shortDisplayName: 'Eagles', abbreviation: 'PHI', color: '004c54' } }, { homeAway: 'away', score: a, team: { displayName: 'Dallas Cowboys', shortDisplayName: 'Cowboys', abbreviation: 'DAL', color: '002a5c' } }], odds: odds ? [odds] : [] }] }, extra || {});
// old format
let e = SR.parseEvent(comp('0', '0', { provider: { name: 'ESPN BET' }, details: 'PHI -3.5', overUnder: 45.5, homeTeamOdds: { moneyLine: -175 }, awayTeamOdds: { moneyLine: 150 } }), NFL);
ok(e && e.home.name === 'Philadelphia Eagles' && e.home.col === '#004c54', 'parsed teams and colors');
ok(e.odds.spread === -3.5 && e.odds.total === 45.5, 'home spread -3.5, total 45.5');
const ph = (175 / 275) / (175 / 275 + 100 / 250); ok(Math.abs(e.odds.home - Math.floor(0.94 / ph * 100) / 100) < 1e-9, 'home moneyline odds ' + e.odds.home + ' (fair ' + (1 / ph).toFixed(2) + ')');
ok(e.odds.away > 2 && e.odds.sh === 1.88 && e.odds.over === 1.88, 'away ' + e.odds.away + ', spread/total 1.88');
// away favorite in details
e = SR.parseEvent(comp('0', '0', { details: 'DAL -2', overUnder: 40 }), NFL); ok(e.odds.spread === 2 && e.odds.home && e.odds.home > e.odds.away, 'away favored: home spread +2, home odds ' + e.odds.home + ' > away ' + e.odds.away + ' (from spread)');
// new format (moneyline/pointSpread/total blocks)
e = SR.parseEvent(comp('0', '0', { provider: { name: 'DraftKings' }, moneyline: { home: { close: { odds: '-120' } }, away: { close: { odds: '+100' } } }, pointSpread: { home: { close: { line: '-1.5' } } }, total: { over: { close: { line: 'o47.5' } } } }), NFL);
ok(e.odds.home && e.odds.spread === -1.5 && e.odds.total === 47.5, 'new odds format parsed: ' + JSON.stringify(e.odds));
// soccer 3-way
e = SR.parseEvent(comp('0', '0', { details: 'EVEN', overUnder: 2.5, homeTeamOdds: { moneyLine: 120 }, awayTeamOdds: { moneyLine: 210 }, drawOdds: { moneyLine: 240 } }), EPL);
ok(e.odds.draw > 1 && e.odds.home > 1 && e.odds.away > 1, 'soccer 3-way ' + e.odds.home + '/' + e.odds.draw + '/' + e.odds.away);
const rtp = (1 / e.odds.home + 1 / e.odds.draw + 1 / e.odds.away); ok(rtp > 1.05 && rtp < 1.08, 'book margin about 6% (sum of 1/odds ' + rtp.toFixed(3) + ')');
// no odds at all: shown, not bettable
e = SR.parseEvent(comp('0', '0', null), NBA); ok(e && e.odds === null, 'no line: odds null');
// grading
const fin = (h, a, nm) => SR.parseEvent(comp(String(h), String(a), { details: 'PHI -3', overUnder: 44 }, { status: { type: { state: 'post', completed: true, name: nm || 'STATUS_FINAL' } } }), NFL);
let g = fin(24, 21); ok(SR.grade({ pick: 'home' }, g) === 'win' && SR.grade({ pick: 'away' }, g) === 'lose', 'moneyline graded');
ok(SR.grade({ pick: 'sh', line: -3 }, g) === 'push' && SR.grade({ pick: 'sa', line: -3 }, g) === 'push', 'won by exactly 3 on -3: push');
g = fin(27, 21); ok(SR.grade({ pick: 'sh', line: -3 }, g) === 'win' && SR.grade({ pick: 'sa', line: -3 }, g) === 'lose', 'covered the spread');
ok(SR.grade({ pick: 'over', line: 44 }, g) === 'win' && SR.grade({ pick: 'under', line: 44 }, g) === 'lose', 'over 44 with 48');
g = fin(21, 23); ok(SR.grade({ pick: 'over', line: 44 }, g) === 'push', 'total exactly 44: push');
g = fin(0, 0, 'STATUS_POSTPONED'); g.done = false; g.cancel = true; ok(SR.grade({ pick: 'home' }, g) === 'push', 'postponed: refund');
process.exit(f ? 1 : 0);
