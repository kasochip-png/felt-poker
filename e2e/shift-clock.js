// node -r ./e2e/shift-clock.js server/index.js with SHIFT_DAYS=3 runs the server three days ahead (tests only)
const D = Date, off = (+process.env.SHIFT_DAYS || 0) * 864e5, now = D.now.bind(D);
global.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(now() + off); } static now() { return now() + off; } };
