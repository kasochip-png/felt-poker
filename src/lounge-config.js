/* FELT Chess Lounge + Give Me Money Please board: every tunable number in one place (shared by server and browser).
   Change a value here, rebuild, redeploy. The server enforces all of them. See docs/CHESS_AND_BOARD.md. */
(function (root, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else root.FELT_LOUNGE = f(); })(this, function () {
  return {
    CHESS_BOARDS_COUNT: 4,            // 3 to 5 (board 5 is the VIP gold-and-ebony board)
    CHESS_DEFAULT_TIME: 'blitz_5',
    CHESS_SPEC_LOCK_MOVE: 5,          // spectator side bets close once White has played move 5 ...
    CHESS_SPEC_LOCK_UNTIMED_SEC: 60,  // ... or 60 s after the first move on an untimed game, whichever comes first
    CHESS_MOVE1_ABORT_SEC: 20,        // a timed game that nobody starts is cancelled with a full refund
    CHESS_UNTIMED_ABANDON_MIN: 15,    // untimed: silent this long and the opponent may claim the game ...
    CHESS_ABANDON_GRACE_SEC: 60,      // ... after a 60 s warning
    CHESS_MAX_WAGER_STANDARD: 50000,
    CHESS_MAX_WAGER_VIP: 250000,
    CHESS_ELO_START: 1200,
    CHESS_DAILY_SAME_PAIR_CAP: 50000, // most chips two accounts can wager against each other per day
    CHESS_MAX_SPEC_BET: 50000,
    CHESS_LAG_MS: 250,                // forgiven network delay per move
    CHESS_DRAW_OFFER_COOLDOWN_SEC: 30,
    CHESS_RATED_XP: 15,
    BEG_MAX_MSG_LEN: 80,
    BEG_MIN_GOAL: 100,
    BEG_MAX_GOAL: 5000,
    BEG_CARD_TTL_HOURS: 24,
    BEG_POST_COOLDOWN_HOURS: 2,
    BEG_MIN_TIP: 10,
    BEG_MAX_TIP: 5000,
    BEG_DAILY_RECEIVE_CAP: 10000,
    BEG_DAILY_GIFT_CAP: 50000,
    BEG_WALL_VISIBLE_SLOTS: 8,
    BEG_FUNDED_ARCHIVE_MIN: 15,
    BEG_REPORTS_TO_HIDE: 3,
    TIME_CONTROLS: [
      { id: 'bullet_1', label: '1+0 Bullet', baseSec: 60, incSec: 0 },
      { id: 'blitz_3', label: '3+0 Blitz', baseSec: 180, incSec: 0 },
      { id: 'blitz_3_2', label: '3+2 Blitz', baseSec: 180, incSec: 2 },
      { id: 'blitz_5', label: '5+0 Blitz', baseSec: 300, incSec: 0 },
      { id: 'rapid_10', label: '10+0 Rapid', baseSec: 600, incSec: 0 },
      { id: 'rapid_15_10', label: '15+10 Rapid', baseSec: 900, incSec: 10 },
      { id: 'untimed', label: 'No Time Limit', baseSec: null, incSec: 0 }
    ],
    WAGER_PRESETS: [0, 100, 500, 1000, 2500, 5000, 10000],
    BOARD_THEMES: {
      marble_classic: { name: 'Cream & Obsidian Marble', light: '#e9e1cf', dark: '#2a3040', rail: '#3b2416', trim: '#c9a45c', pw: '#efe9da', pb: '#141a28' },
      walnut_maple: { name: 'Walnut & Maple', light: '#e2c595', dark: '#7a4a2a', rail: '#3a2213', trim: '#c9a45c', pw: '#f1e6cf', pb: '#2a1a12' },
      emerald_ivory: { name: 'Emerald Malachite & Ivory', light: '#ece6d4', dark: '#1f6b52', rail: '#2e1d12', trim: '#d4b26a', pw: '#f3eddc', pb: '#10261e' },
      slate_brass: { name: 'Midnight Slate & Champagne Brass', light: '#d8cfb8', dark: '#3a4558', rail: '#24170f', trim: '#e0c584', pw: '#e8d9b0', pb: '#151b26' },
      vip_gold_ebony: { name: 'VIP Gold & Ebony', light: '#d9b45a', dark: '#1a1410', rail: '#120c08', trim: '#f0cf78', pw: '#e7c66c', pb: '#0d0b0a' }
    },
    BOARD_THEME_ORDER: ['marble_classic', 'walnut_maple', 'emerald_ivory', 'slate_brass', 'vip_gold_ebony'],
    BOT_LEVELS: [{ id: 'easy', label: 'Easy', elo: 800 }, { id: 'club', label: 'Club', elo: 1200 }, { id: 'sharp', label: 'Sharp', elo: 1600 }, { id: 'master', label: 'Master', elo: 2000 }],
    BEG_TAGS: [{ id: 'broke', label: 'Broke Lol' }, { id: 'badbeat', label: 'Bad Beat' }, { id: 'saving', label: 'Saving Up' }, { id: 'vibes', label: 'Good Vibes' }, { id: 'dare', label: 'Dare Me' }],
    EMOTES: ['Nice move!', 'Good luck', 'Oops!', 'Thinking…', 'GG!', 'Respect 🤝']
  };
});
