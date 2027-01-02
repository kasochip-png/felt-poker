// Records a short clip of a few bots walking and playing in the LOCAL lobby. Local only.
// Usage: FELT_AUDIT_TARGET=http://127.0.0.1:3100 node audit/lobby_bots_clip.mjs OUTDIR [bots=4] [seconds=40]
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { io } = require('socket.io-client');
const T = (process.env.FELT_AUDIT_TARGET || '').replace(/\/$/, '');
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(T)) { console.error('ABORT: FELT_AUDIT_TARGET must be http://127.0.0.1:* or http://localhost:*'); process.exit(2); }
const OUT = process.argv[2] || 'audit/reports/phase0/clip'; fs.mkdirSync(OUT, { recursive: true });
const NB = +(process.argv[3] || 4), SECS = +(process.argv[4] || 40);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const call = (s, ev, m) => new Promise(r => s.emit(ev, m, r));
const run = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + String.fromCharCode(97 + Math.floor(Math.random() * 26));
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

// camera player
const b = await chromium.launch({ args: GL });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: OUT, size: { width: 1280, height: 720 } } });
const p = await ctx.newPage();
await p.goto(T + '/'); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' }); await sleep(2000);
await p.fill('#cName', 'Cam' + run); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(3000);
for (let i = 0; i < 4; i++) { const c = await p.$('#cmodal [data-c="close"], #czSheet [data-cz="back"], #czSheet [data-cz="close"]'); if (!c || !(await c.isVisible())) break; await c.click().catch(() => {}); await sleep(800); }
const me = await p.evaluate(() => FELT_CASINO.myPose);
console.log('camera pose', me);
const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw);   // forward on the floor

// bots
const NAMES = ['Ruby', 'Milo', 'Juno', 'Ozzy', 'Pip'];
const bots = [];
for (let i = 0; i < NB; i++) {
  const s = io(T, { transports: ['websocket'], forceNew: true });
  await new Promise(r => s.on('connect', r));
  const name = NAMES[i % 5] + 'Bot' + run;
  await call(s, 'hello', { id: 'bot' + run + i + 'xxxx', name });
  const r = await call(s, 'comp.signup', { name, pin: '1234' });
  if (r && r.error) console.log('signup', name, r.error);
  await call(s, 'test.grant', { chips: 5000 });
  bots.push({ s, name, i, played: 0, won: 0 });
}
const t0 = Date.now(); let stop = false;
const loops = bots.map(async bt => {
  const R = 3 + bt.i * 1.2, cx = me.x + fx * 9, cz = me.z + fz * 9, w = (bt.i % 2 ? -1 : 1) * (0.35 + bt.i * 0.05);
  let lastAct = 0, lastBet = 0;
  while (!stop) {
    const t = (Date.now() - t0) / 1000, a = w * t + bt.i * 1.7;
    const x = cx + Math.cos(a) * R, z = cz + Math.sin(a) * R, yaw = Math.atan2(-Math.sin(a) * w, Math.cos(a) * w) + Math.PI;
    bt.s.emit('lobby.pos', { x, y: 0, z, yaw: -a - (w > 0 ? 0 : Math.PI), sit: null });
    if (Date.now() - lastAct > 4000 + bt.i * 900) { lastAct = Date.now(); bt.s.emit('lobby.act', Math.random() < 0.4 ? { kind: 'wave' } : { kind: 'say', say: ['hi', 'gl', 'nice', 'gg', 'join'][Math.floor(Math.random() * 5)] }, () => {}); }
    if (Date.now() - lastBet > 2500) { lastBet = Date.now(); call(bt.s, 'comp.roulette', { bets: [{ k: ['red', 'black', 'odd', 'even'][bt.i % 4], amt: 50 }] }).then(r => { if (r && !r.error) { bt.played++; if (r.win > 0) bt.won++; } }); }
    await sleep(100);
  }
});
await sleep(SECS * 1000);
stop = true; await Promise.all(loops);
const peers = await p.evaluate(() => FELT_CASINO.peers.length);
await p.screenshot({ path: OUT + '/last-frame.png' });
const vid = await p.video().path(); await ctx.close(); await b.close();
bots.forEach(bt => bt.s.close());
console.log(JSON.stringify({ video: vid, peersSeenByCamera: peers, bots: bots.map(b => ({ name: b.name, roulette: b.played, wins: b.won })) }));
