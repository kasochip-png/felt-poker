// Words for each game's front page. Facts come from the games' own listings.
// Who online Rarefy is for: 'adults' (the full question set) or 'all' (the clean set, strict word filter). Its twin is ON in rarefy server/allages.js;
// online.mjs refuses to build when the two differ.
export const RAREFY_ONLINE = process.env.RAREFY_ONLINE || 'all';

export default {
  felt: {
    name: 'FELT', site: 'playfelt', genre: 'Casino',
    title: 'FELT: free 3D casino game in your browser, no real money', desc: 'Walk around a free 3D casino and play poker, blackjack, roulette, darts and go-karts. Free chips only: no real money, nothing to buy, no download.', button: 'Enter the casino', aboutTitle: 'A whole casino to walk around', adSlot: '4051181093',
    online: 'Play with friends', onlinePrivacy: 'Our game server keeps your player name, your PIN in scrambled form, your chips and what you own. To keep play fair it also keeps a random code for your browser and your internet address. Other players see your name and what you do in the casino.',
    line: 'Walk into a free 3D casino and pick a game.', ages: 'Ages 13 and up. Chips are free and have no real value: nothing to buy, nothing to cash out, no prizes.',
    about: ['Step through the doors, pass the fountains and pick a game. Every one is a real 3D table or machine on the floor.',
      'You start with free chips, and there are free ways to earn more every day. Your progress is saved in your browser.',
      'Beat nine bosses at nine different games and the casino puts up a gold statue of you. Ride the lift to the rooftop for the pool and the city view.'],
    how: ['Poker and blackjack: sit down and play against the house players. There is Texas Hold’em, Omaha and a six-player tournament.', 'Roulette: drag your chips onto the table and watch the ball drop.', 'Blast Off: cash out before the rocket blows.', 'More to do: race go-karts, throw darts and axes, play chess or shoot hoops.', 'Spend winnings on pets, cars, statues and your own penthouse.'],
    controls: 'W and S walk, A and D turn, drag to look around. Walk up to a game and press E, or click it. On a phone, use the on-screen stick and tap.',
    faq: [['Is FELT real gambling?', 'No. You play with free chips that have no value. You can’t buy chips, cash out or win prizes.'],
      ['Do I need an account or a download?', 'No. It opens in your browser on a computer or a phone.'],
      ['Am I playing against real people here?', 'Play with friends is online with real people. Enter the casino is just you, and the computer runs the other players.'],
      ['What if I run out of chips?', 'Spin the free wheel and keep playing.']] },
  rarefy: {
    name: 'Rarefy', site: 'playrarefy', genre: 'Trivia',
    title: 'Rarefy: free trivia game where rare answers win', desc: 'Name something that fits, and make it rare. A free daily trivia game in your browser: seven new questions every day, an endless mode and no download.', button: 'Start digging', aboutTitle: 'Say what nobody else says', adSlot: '7444786144',
    line: 'Trivia where rare answers win.', ages: RAREFY_ONLINE === 'all' ? 'A general trivia game that is fine for all ages. Free, with nothing to buy.' : 'Solo is a general trivia game that is fine for all ages. Playing online with friends is made for adults. Free, with nothing to buy.',
    online: 'Play with friends', onlinePrivacy: 'Our game server keeps the name you pick, your scores, your answers and a random code for your browser. Other players see your name, your answers after a round and what you type in the Hideout. More is on the <a href="online/privacy.html">online game\'s privacy page</a>.',
    about: ['Each question asks you to name something that fits, like an animal, a sport or something that melts. Anything right counts, but the less obvious your answer, the deeper your little robot digs and the better the gem it finds.',
      'Your gems open crates in the Hideout, a 3D block world with your own plot to build on.'],
    how: ["Today's Seven: seven questions, the same for everyone each day.", 'Endless: three lives. See how deep you get.', 'Battle room: play four computer players. The last one standing wins.', 'Think past the first answer that comes to mind. Rare answers dig deeper.'],
    controls: 'Type an answer and press Enter. In the Hideout, use WASD to walk, the mouse to look and Space to jump. On a phone, use the on-screen stick and buttons.',
    faq: [['How does scoring work?', 'Every right answer counts. An answer few people think of digs deeper and finds a rarer gem than the first one that comes to mind.'],
      ['Is there a new game every day?', 'Yes. Today’s Seven has seven new questions each day, and everyone gets the same ones.'],
      ['Can I challenge a friend?', 'Yes. After a game, press “Challenge a friend” and send the link. They get the same questions and your score to beat.'],
      ['Do I need an account or a download?', 'No. It opens in your browser on a computer or a phone. Questions and answers are in English.']] },
  sunlap: {
    name: 'Sunlap', site: 'playsunlap', genre: 'Racing',
    title: 'Sunlap: free 3D racing game with a new track every day', desc: 'A free browser racing game with one new 3D track every day, the same for everyone. Win gold, unlock cars and challenge a friend. No download.', button: 'Race today’s track', aboutTitle: 'A minute a race. A new road every day.', adSlot: '6075864152',
    line: 'One new track every day. Go for gold.', ages: 'For everyone. Free, with no chat and nothing to buy.',
    about: ['Sunlap is a free 3D racing game with one new track every day, the same one for everyone. A race takes a little over a minute, so you can learn the road and find a faster line.',
      'You race the bronze, silver and gold cars and your own earlier tries, all at once, with your place on screen the whole way.',
      'Every weekday has its own place: a harbor at sunset, a red desert, a pine coast, a city at night, a snow pass, a canyon and autumn hills.'],
    how: ['Slide through the corners, splash through water and fly over jumps.', 'A short first road teaches you to steer and slide.', 'Chase the bronze, silver and gold medals. Nearly every track also hides a dirt path that saves a couple of seconds.', 'Keep racing to unlock five more cars. Finish a race on a new day for a new paint, 21 in all. They only change how you look.', 'Missing a day costs nothing.'],
    controls: 'Arrow keys or A and D steer, Space slides, Down or S brakes. The gas is automatic. F restarts, R goes back to the last checkpoint and C changes the camera. On a phone, use the buttons on the screen.',
    faq: [['When does the new track come out?', 'Every day at midnight New York time. The last six days stay open to race again.'],
      ['Can I race a friend?', 'Yes. Send a challenge link after a race, and your friend races your ghost on the same track.'],
      ['Do I need an account or a download?', 'No. It opens in your browser on a computer or a phone.']] },
};
